import path from "node:path";
import { SafeFsService } from "../core/fs-service.js";
import { PathGuard } from "../core/path-guard.js";

export interface RoutingAnalysis {
  workspaceRoot: string;
  routeFiles: string[];
  summary: {
    totalRouteDefinitions: number;
    lazyLoadComponentCount: number;
    lazyLoadChildrenCount: number;
    eagerComponentCount: number;
    deferBlockCount: number;
    functionalGuardsOrResolvers: number;
  };
  findings: Array<{
    file: string;
    severity: "info" | "warning";
    message: string;
    recommendation: string;
  }>;
}

export interface DependencyInjectionAnalysis {
  workspaceRoot: string;
  summary: {
    injectCalls: number;
    constructorInjections: number;
    providedInRootCount: number;
    serviceDecoratorCount: number;
    injectionTokenCount: number;
    ngModuleProvidersCount: number;
  };
  findings: Array<{
    file: string;
    severity: "info" | "warning";
    message: string;
    recommendation: string;
  }>;
}

export class ArchitectureAnalyzer {
  private readonly fs: SafeFsService;
  private readonly pathGuard: PathGuard;

  constructor(fs: SafeFsService, pathGuard: PathGuard) {
    this.fs = fs;
    this.pathGuard = pathGuard;
  }

  public async analyzeRoutingAndLazyLoading(projectPath: string): Promise<RoutingAnalysis> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const tsFiles = await this.fs.findFiles(root, { extensions: [".ts"], maxFiles: 800 });
    const htmlFiles = await this.fs.findFiles(root, { extensions: [".html"], maxFiles: 800 });

    const routeFiles: string[] = [];
    const findings: RoutingAnalysis["findings"] = [];
    const summary = {
      totalRouteDefinitions: 0,
      lazyLoadComponentCount: 0,
      lazyLoadChildrenCount: 0,
      eagerComponentCount: 0,
      deferBlockCount: 0,
      functionalGuardsOrResolvers: 0,
    };

    for (const file of tsFiles) {
      if (file.endsWith(".spec.ts")) continue;
      const content = await this.fs.readText(file);
      const rel = path.relative(root, file);

      if (content.includes("Routes") || file.includes("routes")) {
        routeFiles.push(rel);
        const loadComp = (content.match(/\bloadComponent\s*:/g) ?? []).length;
        const loadChild = (content.match(/\bloadChildren\s*:/g) ?? []).length;
        const eagerComp = (content.match(/\bcomponent\s*:\s*[A-Z]\w+/g) ?? []).length;
        const fnGuards = (content.match(/\b(CanActivateFn|ResolveFn|CanDeactivateFn)\b/g) ?? []).length;

        summary.lazyLoadComponentCount += loadComp;
        summary.lazyLoadChildrenCount += loadChild;
        summary.eagerComponentCount += eagerComp;
        summary.functionalGuardsOrResolvers += fnGuards;
        summary.totalRouteDefinitions += loadComp + loadChild + eagerComp;

        if (eagerComp > 2) {
          findings.push({
            file: rel,
            severity: "warning",
            message: `${eagerComp} eagerly loaded route component(s) detected.`,
            recommendation:
              "Convert feature routes to loadComponent: () => import('...').then(m => m.MyComponent) to reduce initial bundle size.",
          });
        }
      }

      summary.deferBlockCount += (content.match(/@defer\b/g) ?? []).length;
    }

    for (const html of htmlFiles) {
      const content = await this.fs.readText(html);
      summary.deferBlockCount += (content.match(/@defer\b/g) ?? []).length;
    }

    if (summary.deferBlockCount === 0 && htmlFiles.length > 0) {
      findings.push({
        file: "(workspace)",
        severity: "info",
        message: "No @defer blocks detected in templates.",
        recommendation:
          "Use @defer (on viewport) or @defer (on interaction) for heavy below-the-fold standalone components.",
      });
    }

    return { workspaceRoot: root, routeFiles, summary, findings };
  }

  public async analyzeDependencyInjection(projectPath: string): Promise<DependencyInjectionAnalysis> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const tsFiles = await this.fs.findFiles(root, { extensions: [".ts"], maxFiles: 800 });

    const summary = {
      injectCalls: 0,
      constructorInjections: 0,
      providedInRootCount: 0,
      serviceDecoratorCount: 0,
      injectionTokenCount: 0,
      ngModuleProvidersCount: 0,
    };
    const findings: DependencyInjectionAnalysis["findings"] = [];

    for (const file of tsFiles) {
      if (file.endsWith(".spec.ts")) continue;
      const content = await this.fs.readText(file);
      const rel = path.relative(root, file);

      summary.injectCalls += (content.match(/\binject\s*\(/g) ?? []).length;
      summary.providedInRootCount += (content.match(/providedIn\s*:\s*['"]root['"]/g) ?? []).length;
      summary.serviceDecoratorCount += (content.match(/@Service\s*\(/g) ?? []).length;
      summary.injectionTokenCount += (content.match(/\bnew\s+InjectionToken\b/g) ?? []).length;

      const ctorMatches = content.match(/constructor\s*\([^)]*(?:private|public|readonly)\s+\w+\s*:/g) ?? [];
      summary.constructorInjections += ctorMatches.length;

      if (ctorMatches.length > 0) {
        findings.push({
          file: rel,
          severity: "info",
          message: `Constructor-based DI detected (${ctorMatches.length} parameter(s)).`,
          recommendation:
            "Prefer inject() field initializers for cleaner inheritance, functional composition, and Angular 22 standards.",
        });
      }

      if (content.includes("@NgModule") && content.includes("providers:")) {
        summary.ngModuleProvidersCount++;
        findings.push({
          file: rel,
          severity: "warning",
          message: "NgModule providers array detected.",
          recommendation:
            "Prefer providedIn: 'root' or route-level providers / ApplicationConfig providers.",
        });
      }
    }

    return { workspaceRoot: root, summary, findings };
  }
}
