import path from "node:path";
import { NotFoundError } from "../core/errors.js";
import { SafeFsService } from "../core/fs-service.js";
import { PathGuard } from "../core/path-guard.js";

export interface PackageJsonShape {
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
}

export interface AngularJsonShape {
  version?: number;
  defaultProject?: string;
  projects?: Record<
    string,
    {
      projectType?: string;
      root?: string;
      sourceRoot?: string;
      prefix?: string;
      architect?: Record<
        string,
        {
          builder?: string;
          options?: Record<string, unknown>;
          configurations?: Record<string, unknown>;
        }
      >;
    }
  >;
}

export interface ProjectAnalysis {
  workspaceRoot: string;
  packageName: string | null;
  angularCoreVersion: string | null;
  angularCliVersion: string | null;
  isAngular22OrNewer: boolean;
  hasMaterial: boolean;
  materialVersion: string | null;
  typescriptVersion: string | null;
  rxjsVersion: string | null;
  zoneJsPresent: boolean;
  architecture: {
    standaloneBootstrap: boolean;
    ngModuleCount: number;
    zonelessConfigured: boolean;
    ssrConfigured: boolean;
  };
  projects: Array<{
    name: string;
    projectType: string;
    sourceRoot: string;
    prefix: string;
    targets: string[];
  }>;
  fileSummary: {
    tsFiles: number;
    htmlFiles: number;
    styleFiles: number;
    specFiles: number;
  };
  recommendations: string[];
}

export class WorkspaceAnalyzer {
  private readonly fs: SafeFsService;
  private readonly pathGuard: PathGuard;

  constructor(fs: SafeFsService, pathGuard: PathGuard) {
    this.fs = fs;
    this.pathGuard = pathGuard;
  }

  public async analyzeProject(projectPath: string): Promise<ProjectAnalysis> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const pkgPath = path.join(root, "package.json");
    const angularJsonPath = path.join(root, "angular.json");

    if (!(await this.fs.exists(pkgPath)) && !(await this.fs.exists(angularJsonPath))) {
      throw new NotFoundError(
        "No package.json or angular.json found in target directory.",
        { root }
      );
    }

    const pkg = (await this.fs.exists(pkgPath))
      ? await this.fs.readJson<PackageJsonShape>(pkgPath)
      : {};
    const angularJson = (await this.fs.exists(angularJsonPath))
      ? await this.fs.readJson<AngularJsonShape>(angularJsonPath)
      : {};

    const allDeps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    const angularCoreVersion = allDeps["@angular/core"] ?? null;
    const angularCliVersion = allDeps["@angular/cli"] ?? null;
    const materialVersion = allDeps["@angular/material"] ?? null;
    const typescriptVersion = allDeps["typescript"] ?? null;
    const rxjsVersion = allDeps["rxjs"] ?? null;
    const zoneJsPresent = "zone.js" in allDeps;

    const majorMatch = angularCoreVersion?.match(/(\d+)/);
    const majorVersion = majorMatch ? Number.parseInt(majorMatch[1], 10) : 0;
    const isAngular22OrNewer = majorVersion >= 22;

    const allFiles = await this.fs.findFiles(root, {
      extensions: [".ts", ".html", ".scss", ".css"],
      maxFiles: 1500,
    });

    const tsFiles = allFiles.filter((f) => f.endsWith(".ts"));
    const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));
    const styleFiles = allFiles.filter((f) => f.endsWith(".scss") || f.endsWith(".css"));
    const specFiles = tsFiles.filter((f) => f.endsWith(".spec.ts"));

    let standaloneBootstrap = false;
    let zonelessConfigured = false;
    let ssrConfigured = false;
    let ngModuleCount = 0;

    for (const file of tsFiles.slice(0, 200)) {
      const content = await this.fs.readText(file);
      if (content.includes("bootstrapApplication(")) standaloneBootstrap = true;
      if (
        content.includes("provideZonelessChangeDetection") ||
        content.includes("provideExperimentalZonelessChangeDetection")
      ) {
        zonelessConfigured = true;
      }
      if (content.includes("provideClientHydration")) ssrConfigured = true;
      if (content.includes("@NgModule(")) ngModuleCount++;
    }

    const projects = Object.entries(angularJson.projects ?? {}).map(([name, cfg]) => ({
      name,
      projectType: cfg.projectType ?? "application",
      sourceRoot: cfg.sourceRoot ?? "src",
      prefix: cfg.prefix ?? "app",
      targets: Object.keys(cfg.architect ?? {}),
    }));

    const recommendations: string[] = [];
    if (angularCoreVersion && !isAngular22OrNewer) {
      recommendations.push(
        `Detected Angular ${angularCoreVersion}. Consider upgrading to Angular 22 for default OnPush change detection, stable Signal Forms, and Resource APIs.`
      );
    }
    if (zoneJsPresent && !zonelessConfigured) {
      recommendations.push(
        "zone.js is still in dependencies. Evaluate migrating to zoneless change detection for smaller bundles and faster rendering."
      );
    }
    if (ngModuleCount > 0) {
      recommendations.push(
        `Found ${ngModuleCount} @NgModule declaration(s). Migrate to standalone components and functional providers.`
      );
    }
    if (!standaloneBootstrap && tsFiles.length > 0) {
      recommendations.push("Use bootstrapApplication() in main.ts for modern standalone bootstrapping.");
    }

    return {
      workspaceRoot: root,
      packageName: pkg.name ?? null,
      angularCoreVersion,
      angularCliVersion,
      isAngular22OrNewer,
      hasMaterial: Boolean(materialVersion),
      materialVersion,
      typescriptVersion,
      rxjsVersion,
      zoneJsPresent,
      architecture: {
        standaloneBootstrap,
        ngModuleCount,
        zonelessConfigured,
        ssrConfigured,
      },
      projects,
      fileSummary: {
        tsFiles: tsFiles.length,
        htmlFiles: htmlFiles.length,
        styleFiles: styleFiles.length,
        specFiles: specFiles.length,
      },
      recommendations,
    };
  }

  public async inspectConfig(
    projectPath: string,
    projectName?: string
  ): Promise<Record<string, unknown>> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const angularJsonPath = path.join(root, "angular.json");
    const tsconfigPath = path.join(root, "tsconfig.json");
    const tsconfigAppPath = path.join(root, "tsconfig.app.json");

    const angularJson = (await this.fs.exists(angularJsonPath))
      ? await this.fs.readJson<AngularJsonShape>(angularJsonPath)
      : null;

    const tsconfig = (await this.fs.exists(tsconfigPath))
      ? await this.fs.readJson<Record<string, unknown>>(tsconfigPath)
      : null;

    const tsconfigApp = (await this.fs.exists(tsconfigAppPath))
      ? await this.fs.readJson<Record<string, unknown>>(tsconfigAppPath)
      : null;

    if (!angularJson && !tsconfig) {
      throw new NotFoundError("Neither angular.json nor tsconfig.json found.", { root });
    }

    const projects = angularJson?.projects ?? {};
    const selectedProjects = projectName
      ? projects[projectName]
        ? { [projectName]: projects[projectName] }
        : {}
      : projects;

    if (projectName && Object.keys(selectedProjects).length === 0) {
      throw new NotFoundError(`Project '${projectName}' not found in angular.json.`, {
        availableProjects: Object.keys(projects),
      });
    }

    return {
      workspaceRoot: root,
      angularJsonVersion: angularJson?.version ?? null,
      projects: selectedProjects,
      tsconfig,
      tsconfigApp,
    };
  }
}
