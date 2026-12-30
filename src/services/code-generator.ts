import path from "node:path";
import { ValidationError } from "../core/errors.js";
import { SafeFsService, WriteResult } from "../core/fs-service.js";

const VALID_NAME_REGEX = /^[a-z][a-z0-9-]*$/;

export function toPascalCase(kebab: string): string {
  return kebab
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function validateKebabName(name: string, kind: string): string {
  const normalized = name.trim().toLowerCase();
  if (!VALID_NAME_REGEX.test(normalized)) {
    throw new ValidationError(
      `Invalid ${kind} name '${name}'. Use kebab-case starting with a lowercase letter (e.g. 'user-profile').`
    );
  }
  return normalized;
}

export interface GenerateComponentInput {
  projectPath: string;
  targetDir: string;
  name: string;
  prefix?: string;
  inlineTemplate?: boolean;
  inlineStyle?: boolean;
  inputs?: Array<{ name: string; type: string; required?: boolean; defaultValue?: string }>;
  outputs?: Array<{ name: string; type?: string }>;
  withSpec?: boolean;
  dryRun?: boolean;
  overwrite?: boolean;
}

export interface GenerateServiceInput {
  projectPath: string;
  targetDir: string;
  name: string;
  providedIn?: "root" | "any" | "none";
  useServiceDecorator?: boolean;
  withHttpResource?: boolean;
  endpointUrl?: string;
  dryRun?: boolean;
  overwrite?: boolean;
}

export interface GenerateDirectiveInput {
  projectPath: string;
  targetDir: string;
  name: string;
  prefix?: string;
  dryRun?: boolean;
  overwrite?: boolean;
}

export interface GeneratePipeInput {
  projectPath: string;
  targetDir: string;
  name: string;
  pure?: boolean;
  dryRun?: boolean;
  overwrite?: boolean;
}

export class CodeGenerator {
  private readonly fs: SafeFsService;

  constructor(fs: SafeFsService) {
    this.fs = fs;
  }

  public async generateComponent(input: GenerateComponentInput): Promise<{ files: WriteResult[] }> {
    const kebab = validateKebabName(input.name, "component");
    const className = `${toPascalCase(kebab)}Component`;
    const prefix = input.prefix ?? "app";
    const selector = `${prefix}-${kebab}`;
    const baseDir = path.join(input.projectPath, input.targetDir, kebab);

    const coreImports = ["ChangeDetectionStrategy", "Component"];
    const hasInputs = (input.inputs?.length ?? 0) > 0;
    const hasOutputs = (input.outputs?.length ?? 0) > 0;
    if (hasInputs) coreImports.push("input");
    if (hasOutputs) coreImports.push("output");

    const inputLines = (input.inputs ?? []).map((item) => {
      if (item.required) {
        return `  readonly ${item.name} = input.required<${item.type}>();`;
      }
      const def = item.defaultValue ?? (item.type === "string" ? "''" : "undefined");
      return `  readonly ${item.name} = input<${item.type}${item.defaultValue ? "" : " | undefined"}>(${def});`;
    });

    const outputLines = (input.outputs ?? []).map((item) => {
      const typeArg = item.type ? `<${item.type}>` : "<void>";
      return `  readonly ${item.name} = output${typeArg}();`;
    });

    const templateMeta = input.inlineTemplate
      ? `  template: \`\n    <section class="${kebab}">\n      <p>${kebab} works!</p>\n    </section>\n  \`,`
      : `  templateUrl: './${kebab}.component.html',`;

    const styleMeta = input.inlineStyle
      ? `  styles: [\`:host { display: block; }\`],`
      : `  styleUrl: './${kebab}.component.scss',`;

    const tsContent = `import { ${coreImports.sort().join(", ")} } from '@angular/core';

@Component({
  selector: '${selector}',
  imports: [],
${templateMeta}
${styleMeta}
  // Angular 22 defaults to OnPush; kept explicit for clarity across mixed workspaces.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${className} {
${[...inputLines, ...outputLines].join("\n")}
}
`;

    const results: WriteResult[] = [];
    results.push(
      await this.fs.writeText(path.join(baseDir, `${kebab}.component.ts`), tsContent, {
        dryRun: input.dryRun,
        overwrite: input.overwrite,
      })
    );

    if (!input.inlineTemplate) {
      const htmlContent = `<section class="${kebab}">\n  <p>${kebab} works!</p>\n</section>\n`;
      results.push(
        await this.fs.writeText(path.join(baseDir, `${kebab}.component.html`), htmlContent, {
          dryRun: input.dryRun,
          overwrite: input.overwrite,
        })
      );
    }

    if (!input.inlineStyle) {
      const scssContent = `:host {\n  display: block;\n}\n`;
      results.push(
        await this.fs.writeText(path.join(baseDir, `${kebab}.component.scss`), scssContent, {
          dryRun: input.dryRun,
          overwrite: input.overwrite,
        })
      );
    }

    if (input.withSpec ?? true) {
      const specContent = `import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ${className} } from './${kebab}.component';

describe('${className}', () => {
  let component: ${className};
  let fixture: ComponentFixture<${className}>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [${className}],
    }).compileComponents();

    fixture = TestBed.createComponent(${className});
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
`;
      results.push(
        await this.fs.writeText(path.join(baseDir, `${kebab}.component.spec.ts`), specContent, {
          dryRun: input.dryRun,
          overwrite: input.overwrite,
        })
      );
    }

    return { files: results };
  }

  public async generateService(input: GenerateServiceInput): Promise<{ files: WriteResult[] }> {
    const kebab = validateKebabName(input.name, "service");
    const className = `${toPascalCase(kebab)}Service`;
    const baseDir = path.join(input.projectPath, input.targetDir);

    const decorator = input.useServiceDecorator
      ? `@Service()`
      : input.providedIn === "none"
        ? `@Injectable()`
        : `@Injectable({ providedIn: '${input.providedIn ?? "root"}' })`;

    const decoratorImport = input.useServiceDecorator ? "Service" : "Injectable";
    const httpImports = input.withHttpResource
      ? `import { httpResource } from '@angular/common/http';\n`
      : "";
    const endpoint = input.endpointUrl ?? "/api/items";

    const bodyLines = input.withHttpResource
      ? `  readonly itemsResource = httpResource<unknown[]>(() => '${endpoint}');
  readonly isLoading = computed(() => this.itemsResource.isLoading());`
      : `  private readonly _loading = signal(false);
  readonly loading = this._loading.asReadonly();
  readonly hasActiveWork = computed(() => this._loading());`;

    const coreImports = [decoratorImport, "computed", ...(input.withHttpResource ? [] : ["signal"])];

    const tsContent = `import { ${coreImports.sort().join(", ")} } from '@angular/core';
${httpImports}
${decorator}
export class ${className} {
${bodyLines}
}
`;

    const file = await this.fs.writeText(path.join(baseDir, `${kebab}.service.ts`), tsContent, {
      dryRun: input.dryRun,
      overwrite: input.overwrite,
    });

    return { files: [file] };
  }

  public async generateDirective(input: GenerateDirectiveInput): Promise<{ files: WriteResult[] }> {
    const kebab = validateKebabName(input.name, "directive");
    const className = `${toPascalCase(kebab)}Directive`;
    const prefix = input.prefix ?? "app";
    const selectorCamel = `${prefix}${toPascalCase(kebab)}`;
    const baseDir = path.join(input.projectPath, input.targetDir);

    const tsContent = `import { Directive, ElementRef, inject, input } from '@angular/core';

@Directive({
  selector: '[${selectorCamel}]',
  host: {
    '[attr.data-active]': '${selectorCamel}()',
  },
})
export class ${className} {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly ${selectorCamel} = input<boolean>(false);
}
`;

    const file = await this.fs.writeText(path.join(baseDir, `${kebab}.directive.ts`), tsContent, {
      dryRun: input.dryRun,
      overwrite: input.overwrite,
    });

    return { files: [file] };
  }

  public async generatePipe(input: GeneratePipeInput): Promise<{ files: WriteResult[] }> {
    const kebab = validateKebabName(input.name, "pipe");
    const className = `${toPascalCase(kebab)}Pipe`;
    const pipeName = kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    const baseDir = path.join(input.projectPath, input.targetDir);

    const tsContent = `import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: '${pipeName}',
  pure: ${input.pure ?? true},
})
export class ${className} implements PipeTransform {
  transform<T>(value: T): T {
    return value;
  }
}
`;

    const file = await this.fs.writeText(path.join(baseDir, `${kebab}.pipe.ts`), tsContent, {
      dryRun: input.dryRun,
      overwrite: input.overwrite,
    });

    return { files: [file] };
  }
}
