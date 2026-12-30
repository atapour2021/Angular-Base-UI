import path from "node:path";
import { SafeFsService } from "../core/fs-service.js";
import { PathGuard } from "../core/path-guard.js";
import { toPascalCase, validateKebabName } from "./code-generator.js";
import { PackageJsonShape } from "./workspace-analyzer.js";

export interface MaterialSetupReport {
  workspaceRoot: string;
  materialInstalled: boolean;
  materialVersion: string | null;
  cdkVersion: string | null;
  m3ThemeDetected: boolean;
  usedMaterialModules: string[];
  recommendations: string[];
}

export type MaterialPattern = "dialog" | "table" | "form-field" | "sidenav";

export class MaterialAdvisor {
  private readonly fs: SafeFsService;
  private readonly pathGuard: PathGuard;

  constructor(fs: SafeFsService, pathGuard: PathGuard) {
    this.fs = fs;
    this.pathGuard = pathGuard;
  }

  public async analyzeMaterialSetup(projectPath: string): Promise<MaterialSetupReport> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const pkgPath = path.join(root, "package.json");
    const pkg = (await this.fs.exists(pkgPath))
      ? await this.fs.readJson<PackageJsonShape>(pkgPath)
      : {};

    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    const materialVersion = deps["@angular/material"] ?? null;
    const cdkVersion = deps["@angular/cdk"] ?? null;

    const styleFiles = await this.fs.findFiles(root, {
      extensions: [".scss", ".css"],
      maxFiles: 300,
    });
    const tsFiles = await this.fs.findFiles(root, { extensions: [".ts"], maxFiles: 500 });

    let m3ThemeDetected = false;
    for (const style of styleFiles) {
      const content = await this.fs.readText(style);
      if (content.includes("mat.theme(") || content.includes("mat.define-theme(")) {
        m3ThemeDetected = true;
        break;
      }
    }

    const usedSet = new Set<string>();
    for (const file of tsFiles) {
      const content = await this.fs.readText(file);
      const matches = content.match(/@angular\/material\/[a-z-]+/g) ?? [];
      for (const m of matches) usedSet.add(m);
    }

    const recommendations: string[] = [];
    if (!materialVersion) {
      recommendations.push(
        "Install Angular Material with `ng add @angular/material` to configure Material 3 theming and typography."
      );
    } else if (!m3ThemeDetected) {
      recommendations.push(
        "Use Material 3 `@include mat.theme(...)` SCSS API with CSS custom properties for dynamic light/dark theming."
      );
    }
    recommendations.push(
      "Import individual standalone Material components (e.g. MatButtonModule, MatFormFieldModule) directly in component `imports`."
    );

    return {
      workspaceRoot: root,
      materialInstalled: Boolean(materialVersion),
      materialVersion,
      cdkVersion,
      m3ThemeDetected,
      usedMaterialModules: Array.from(usedSet).sort(),
      recommendations,
    };
  }

  public generateMaterialPattern(
    name: string,
    pattern: MaterialPattern
  ): { componentCode: string; notes: string[] } {
    const kebab = validateKebabName(name, "material-component");
    const className = `${toPascalCase(kebab)}Component`;

    switch (pattern) {
      case "dialog":
        return {
          componentCode: `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

export interface ${toPascalCase(kebab)}DialogData {
  title: string;
  message: string;
}

@Component({
  selector: 'app-${kebab}',
  imports: [MatDialogModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button (click)="confirm()">Confirm</button>
    </mat-dialog-actions>
  \`,
})
export class ${className} {
  private readonly dialogRef = inject(MatDialogRef<${className}>);
  readonly data = inject<${toPascalCase(kebab)}DialogData>(MAT_DIALOG_DATA);

  confirm(): void {
    this.dialogRef.close(true);
  }
}
`,
          notes: ["Uses MAT_DIALOG_DATA with inject() and Material 3 mat-flat-button."],
        };

      case "table":
        return {
          componentCode: `import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-${kebab}',
  imports: [MatTableModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <table mat-table [dataSource]="rows()" class="mat-elevation-z1">
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef>Name</th>
        <td mat-cell *matCellDef="let row">{{ row.name }}</td>
      </ng-container>

      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
    </table>
  \`,
})
export class ${className} {
  readonly rows = input<Array<{ name: string }>>([]);
  readonly displayedColumns = ['name'];
}
`,
          notes: ["Uses signal input() for reactive dataSource binding with MatTableModule."],
        };

      case "form-field":
        return {
          componentCode: `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-${kebab}',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="outline">
        <mat-label>Label</mat-label>
        <input matInput formControlName="label" />
        @if (form.controls.label.hasError('required')) {
          <mat-error>Label is required</mat-error>
        }
      </mat-form-field>
      <button mat-flat-button type="submit" [disabled]="form.invalid">Save</button>
    </form>
  \`,
})
export class ${className} {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly form = this.fb.group({
    label: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.valid) {
      console.log(this.form.getRawValue());
    }
  }
}
`,
          notes: ["Uses Material 3 outline appearance and @if for accessible mat-error rendering."],
        };

      case "sidenav":
        return {
          componentCode: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-${kebab}',
  imports: [MatSidenavModule, MatToolbarModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <mat-sidenav-container class="shell">
      <mat-sidenav [opened]="opened()" mode="side">
        <nav aria-label="Primary navigation">Sidebar</nav>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar>
          <button mat-icon-button aria-label="Toggle menu" (click)="opened.set(!opened())">
            <mat-icon>menu</mat-icon>
          </button>
          <span>Application</span>
        </mat-toolbar>
        <main><ng-content /></main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  \`,
})
export class ${className} {
  readonly opened = signal(true);
}
`,
          notes: ["Uses a signal() to toggle MatSidenav state with accessible aria-label attributes."],
        };
    }
  }
}
