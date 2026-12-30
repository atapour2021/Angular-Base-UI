import path from "node:path";
import { SafeFsService } from "../core/fs-service.js";
import { PathGuard } from "../core/path-guard.js";
import { toPascalCase, validateKebabName } from "./code-generator.js";

export interface ReactivityFinding {
  file: string;
  category: "signals" | "rxjs" | "forms" | "resource";
  severity: "info" | "warning";
  message: string;
  recommendation: string;
}

export interface ReactivityReport {
  workspaceRoot: string;
  metrics: {
    signalUsages: number;
    computedUsages: number;
    effectUsages: number;
    resourceUsages: number;
    subscribeCalls: number;
    behaviorSubjects: number;
    toSignalUsages: number;
  };
  findings: ReactivityFinding[];
}

export interface ScaffoldFormInput {
  name: string;
  mode: "signal-form" | "reactive-form";
  fields: Array<{
    name: string;
    type: "string" | "number" | "boolean";
    required?: boolean;
    minLength?: number;
  }>;
}

export class ReactivityAdvisor {
  private readonly fs: SafeFsService;
  private readonly pathGuard: PathGuard;

  constructor(fs: SafeFsService, pathGuard: PathGuard) {
    this.fs = fs;
    this.pathGuard = pathGuard;
  }

  public async analyzeReactivity(projectPath: string): Promise<ReactivityReport> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const tsFiles = await this.fs.findFiles(root, { extensions: [".ts"], maxFiles: 800 });

    const metrics = {
      signalUsages: 0,
      computedUsages: 0,
      effectUsages: 0,
      resourceUsages: 0,
      subscribeCalls: 0,
      behaviorSubjects: 0,
      toSignalUsages: 0,
    };
    const findings: ReactivityFinding[] = [];

    for (const file of tsFiles) {
      if (file.endsWith(".spec.ts")) continue;
      const content = await this.fs.readText(file);
      const rel = path.relative(root, file);

      metrics.signalUsages += (content.match(/\bsignal\s*[<(]/g) ?? []).length;
      metrics.computedUsages += (content.match(/\bcomputed\s*\(/g) ?? []).length;
      metrics.effectUsages += (content.match(/\beffect\s*\(/g) ?? []).length;
      metrics.resourceUsages += (content.match(/\b(httpResource|resource)\s*[<(]/g) ?? []).length;
      metrics.subscribeCalls += (content.match(/\.subscribe\s*\(/g) ?? []).length;
      metrics.behaviorSubjects += (content.match(/\bnew\s+BehaviorSubject\b/g) ?? []).length;
      metrics.toSignalUsages += (content.match(/\btoSignal\s*\(/g) ?? []).length;

      if (
        content.includes(".subscribe(") &&
        !content.includes("takeUntilDestroyed") &&
        !content.includes("DestroyRef")
      ) {
        findings.push({
          file: rel,
          category: "rxjs",
          severity: "warning",
          message: "Manual .subscribe() detected without takeUntilDestroyed() or DestroyRef cleanup.",
          recommendation:
            "Use takeUntilDestroyed() from @angular/core/rxjs-interop or convert the stream with toSignal().",
        });
      }

      if (content.includes("BehaviorSubject")) {
        findings.push({
          file: rel,
          category: "signals",
          severity: "info",
          message: "BehaviorSubject detected for local/service state.",
          recommendation:
            "Evaluate replacing BehaviorSubject with signal() + asReadonly() and computed() for synchronous fine-grained reactivity.",
        });
      }

      if (content.includes("HttpClient") && !content.includes("httpResource")) {
        findings.push({
          file: rel,
          category: "resource",
          severity: "info",
          message: "HttpClient usage detected without Angular 22 httpResource().",
          recommendation:
            "For declarative GET/read queries, consider httpResource() which manages loading, error, and reactive parameter tracking.",
        });
      }
    }

    return {
      workspaceRoot: root,
      metrics,
      findings,
    };
  }

  public scaffoldForm(input: ScaffoldFormInput): {
    mode: string;
    typescriptCode: string;
    templateSnippet: string;
    notes: string[];
  } {
    const kebab = validateKebabName(input.name, "form");
    const pascal = toPascalCase(kebab);

    if (input.mode === "signal-form") {
      const modelDefaults = input.fields
        .map((f) => {
          const def = f.type === "number" ? "0" : f.type === "boolean" ? "false" : "''";
          return `    ${f.name}: ${def},`;
        })
        .join("\n");

      const schemaRules = input.fields
        .filter((f) => f.required || f.minLength)
        .map((f) => {
          const rules: string[] = [];
          if (f.required) rules.push(`    required(path.${f.name}, { message: '${f.name} is required' });`);
          if (f.minLength) {
            rules.push(
              `    minLength(path.${f.name}, ${f.minLength}, { message: 'Minimum ${f.minLength} characters' });`
            );
          }
          return rules.join("\n");
        })
        .join("\n");

      const tsCode = `import { Component, signal } from '@angular/core';
import { Field, form, minLength, required } from '@angular/forms/signals';

export interface ${pascal}Model {
${input.fields.map((f) => `  ${f.name}: ${f.type};`).join("\n")}
}

@Component({
  selector: 'app-${kebab}-form',
  imports: [Field],
  templateUrl: './${kebab}-form.component.html',
})
export class ${pascal}FormComponent {
  readonly model = signal<${pascal}Model>({
${modelDefaults}
  });

  readonly ${kebab}Form = form(this.model, (path) => {
${schemaRules || "    // Add signal form validation rules here"}
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.${kebab}Form().valid()) {
      console.log('Submitted:', this.model());
    }
  }
}
`;

      const templateSnippet = `<form (submit)="onSubmit($event)">
${input.fields
  .map(
    (f) => `  <label>
    ${f.name}
    <input [field]="${kebab}Form.${f.name}" type="${f.type === "number" ? "number" : f.type === "boolean" ? "checkbox" : "text"}" />
  </label>`
  )
  .join("\n")}
  <button type="submit" [disabled]="${kebab}Form().invalid()">Submit</button>
</form>
`;

      return {
        mode: "signal-form",
        typescriptCode: tsCode,
        templateSnippet,
        notes: [
          "Uses Angular 22 stable Signal Forms (@angular/forms/signals) with schema-based validation.",
        ],
      };
    }

    const controls = input.fields
      .map((f) => {
        const def = f.type === "number" ? "0" : f.type === "boolean" ? "false" : "''";
        const validators: string[] = [];
        if (f.required) validators.push("Validators.required");
        if (f.minLength) validators.push(`Validators.minLength(${f.minLength})`);
        const valArg = validators.length > 0 ? `, [${validators.join(", ")}]` : "";
        return `    ${f.name}: [${def}${valArg}],`;
      })
      .join("\n");

    const tsCode = `import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-${kebab}-form',
  imports: [ReactiveFormsModule],
  templateUrl: './${kebab}-form.component.html',
})
export class ${pascal}FormComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
${controls}
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.form.getRawValue();
    console.log('Submitted:', payload);
  }
}
`;

    const templateSnippet = `<form [formGroup]="form" (ngSubmit)="onSubmit()">
${input.fields
  .map(
    (f) => `  <div>
    <label for="${f.name}">${f.name}</label>
    <input id="${f.name}" formControlName="${f.name}" type="${f.type === "number" ? "number" : f.type === "boolean" ? "checkbox" : "text"}" />
    @if (form.controls.${f.name}.invalid && form.controls.${f.name}.touched) {
      <span class="error">${f.name} is invalid</span>
    }
  </div>`
  )
  .join("\n")}
  <button type="submit" [disabled]="form.invalid">Submit</button>
</form>
`;

    return {
      mode: "reactive-form",
      typescriptCode: tsCode,
      templateSnippet,
      notes: [
        "Uses NonNullableFormBuilder with inject() and Angular @if control flow.",
      ],
    };
  }
}
