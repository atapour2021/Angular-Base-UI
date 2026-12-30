import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SafeFsService } from "../src/core/fs-service.js";
import { PathGuard } from "../src/core/path-guard.js";
import { ArchitectureAnalyzer } from "../src/services/architecture-analyzer.js";
import { CodeGenerator } from "../src/services/code-generator.js";
import { MaterialAdvisor } from "../src/services/material-advisor.js";
import { MigrationService } from "../src/services/migration-service.js";
import { QualityAnalyzer } from "../src/services/quality-analyzer.js";
import { ReactivityAdvisor } from "../src/services/reactivity-advisor.js";
import { WorkspaceAnalyzer } from "../src/services/workspace-analyzer.js";

describe("Angular 22 Services", () => {
  let workspace: string;
  let pathGuard: PathGuard;
  let safeFs: SafeFsService;

  beforeEach(async () => {
    workspace = await fs.mkdtemp(path.join(os.tmpdir(), "ng22-proj-"));
    pathGuard = new PathGuard([workspace]);
    safeFs = new SafeFsService(pathGuard);

    await safeFs.writeText(
      path.join(workspace, "package.json"),
      JSON.stringify(
        {
          name: "demo-ng22-app",
          dependencies: {
            "@angular/core": "^22.0.0",
            "@angular/material": "^22.0.0",
            "@angular/cdk": "^22.0.0",
            rxjs: "^7.8.1",
          },
          devDependencies: {
            "@angular/cli": "^22.0.0",
            typescript: "^6.0.0",
          },
        },
        null,
        2
      )
    );

    await safeFs.writeText(
      path.join(workspace, "angular.json"),
      JSON.stringify(
        {
          version: 1,
          projects: {
            "demo-app": {
              projectType: "application",
              sourceRoot: "src",
              prefix: "app",
              architect: {
                build: { builder: "@angular/build:application" },
                test: { builder: "@angular/build:unit-test" },
              },
            },
          },
        },
        null,
        2
      )
    );

    await safeFs.writeText(
      path.join(workspace, "src/main.ts"),
      `import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';
bootstrapApplication(AppComponent, { providers: [provideZonelessChangeDetection()] });`
    );

    await safeFs.writeText(
      path.join(workspace, "src/app/app.routes.ts"),
      `import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: 'users', loadComponent: () => import('./users.component').then(m => m.UsersComponent) },
];`
    );

    await safeFs.writeText(
      path.join(workspace, "src/app/legacy.component.ts"),
      `import { Component, Input } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Component({
  selector: 'app-legacy',
  standalone: true,
  template: '<div *ngIf="visible">Hi</div>',
})
export class LegacyComponent {
  @Input() visible = true;
  state$ = new BehaviorSubject(0);
}`
    );

    await safeFs.writeText(
      path.join(workspace, "src/styles.scss"),
      `@use '@angular/material' as mat;
html { @include mat.theme((color: mat.$azure-palette)); }`
    );
  });

  afterEach(async () => {
    await fs.rm(workspace, { recursive: true, force: true });
  });

  it("analyzes Angular 22 workspace and config", async () => {
    const analyzer = new WorkspaceAnalyzer(safeFs, pathGuard);
    const analysis = await analyzer.analyzeProject(workspace);

    expect(analysis.isAngular22OrNewer).toBe(true);
    expect(analysis.hasMaterial).toBe(true);
    expect(analysis.architecture.standaloneBootstrap).toBe(true);
    expect(analysis.architecture.zonelessConfigured).toBe(true);
    expect(analysis.projects).toHaveLength(1);

    const cfg = await analyzer.inspectConfig(workspace, "demo-app");
    expect(cfg.angularJsonVersion).toBe(1);
  });

  it("generates Angular 22 component, service, directive, and pipe", async () => {
    const generator = new CodeGenerator(safeFs);

    const comp = await generator.generateComponent({
      projectPath: workspace,
      targetDir: "src/app/components",
      name: "user-card",
      inputs: [{ name: "userId", type: "string", required: true }],
      outputs: [{ name: "selected", type: "string" }],
      dryRun: false,
    });
    expect(comp.files).toHaveLength(4);
    const compCode = await safeFs.readText(
      path.join(workspace, "src/app/components/user-card/user-card.component.ts")
    );
    expect(compCode).toContain("input.required<string>()");
    expect(compCode).toContain("ChangeDetectionStrategy.OnPush");

    const svc = await generator.generateService({
      projectPath: workspace,
      targetDir: "src/app/services",
      name: "users-api",
      useServiceDecorator: true,
      withHttpResource: true,
      endpointUrl: "/api/users",
      dryRun: true,
    });
    expect(svc.files[0].written).toBe(false);
    expect(svc.files[0].preview).toContain("@Service()");
    expect(svc.files[0].preview).toContain("httpResource");

    const dir = await generator.generateDirective({
      projectPath: workspace,
      targetDir: "src/app/directives",
      name: "highlight",
      dryRun: true,
    });
    expect(dir.files[0].preview).toContain("host:");

    const pipe = await generator.generatePipe({
      projectPath: workspace,
      targetDir: "src/app/pipes",
      name: "truncate-text",
      dryRun: true,
    });
    expect(pipe.files[0].preview).toContain("name: 'truncateText'");
  });

  it("analyzes reactivity, routing, DI, material, migration, and quality", async () => {
    const reactivity = new ReactivityAdvisor(safeFs, pathGuard);
    const reactReport = await reactivity.analyzeReactivity(workspace);
    expect(reactReport.metrics.behaviorSubjects).toBe(1);

    const signalForm = reactivity.scaffoldForm({
      name: "profile",
      mode: "signal-form",
      fields: [{ name: "email", type: "string", required: true }],
    });
    expect(signalForm.typescriptCode).toContain("@angular/forms/signals");

    const arch = new ArchitectureAnalyzer(safeFs, pathGuard);
    const routing = await arch.analyzeRoutingAndLazyLoading(workspace);
    expect(routing.summary.lazyLoadComponentCount).toBe(1);

    const migration = new MigrationService(safeFs, pathGuard);
    const modReport = await migration.scanModernization(workspace);
    expect(modReport.totalOpportunities).toBeGreaterThanOrEqual(2);

    const modPreview = await migration.modernizeFile(
      path.join(workspace, "src/app/legacy.component.ts"),
      { dryRun: true }
    );
    expect(modPreview.changed).toBe(true);
    expect(modPreview.preview).toContain("@if (visible)");

    const material = new MaterialAdvisor(safeFs, pathGuard);
    const matReport = await material.analyzeMaterialSetup(workspace);
    expect(matReport.m3ThemeDetected).toBe(true);

    const quality = new QualityAnalyzer(safeFs, pathGuard);
    const qualReport = await quality.analyzeQualityAndPerformance(workspace);
    expect(qualReport.filesScanned).toBeGreaterThan(0);
  });
});
