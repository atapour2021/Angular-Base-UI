import path from "node:path";
import { SafeFsService } from "../core/fs-service.js";
import { PathGuard } from "../core/path-guard.js";

export interface ModernizationItem {
  file: string;
  rule: string;
  count: number;
  description: string;
}

export interface ModernizationReport {
  workspaceRoot: string;
  items: ModernizationItem[];
  totalOpportunities: number;
}

export interface ModernizeResult {
  file: string;
  dryRun: boolean;
  changed: boolean;
  appliedTransforms: string[];
  preview?: string;
}

export class MigrationService {
  private readonly fs: SafeFsService;
  private readonly pathGuard: PathGuard;

  constructor(fs: SafeFsService, pathGuard: PathGuard) {
    this.fs = fs;
    this.pathGuard = pathGuard;
  }

  public async scanModernization(projectPath: string): Promise<ModernizationReport> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const files = await this.fs.findFiles(root, { extensions: [".ts", ".html"], maxFiles: 1000 });
    const items: ModernizationItem[] = [];

    for (const file of files) {
      if (file.endsWith(".spec.ts")) continue;
      const content = await this.fs.readText(file);
      const rel = path.relative(root, file);

      if (file.endsWith(".ts")) {
        const legacyInputs = (content.match(/@Input\s*\(/g) ?? []).length;
        if (legacyInputs > 0) {
          items.push({
            file: rel,
            rule: "signal-inputs",
            count: legacyInputs,
            description: "Replace @Input() decorator with signal input() / input.required().",
          });
        }

        const legacyOutputs = (content.match(/@Output\s*\(/g) ?? []).length;
        if (legacyOutputs > 0) {
          items.push({
            file: rel,
            rule: "signal-outputs",
            count: legacyOutputs,
            description: "Replace @Output() EventEmitter with output().",
          });
        }

        const hostDecorators = (content.match(/@Host(Binding|Listener)\s*\(/g) ?? []).length;
        if (hostDecorators > 0) {
          items.push({
            file: rel,
            rule: "host-metadata",
            count: hostDecorators,
            description: "Move @HostBinding/@HostListener into @Component/@Directive `host` metadata.",
          });
        }

        const standaloneFalse = (content.match(/standalone\s*:\s*false/g) ?? []).length;
        if (standaloneFalse > 0) {
          items.push({
            file: rel,
            rule: "standalone-components",
            count: standaloneFalse,
            description: "Migrate standalone: false component/directive/pipe to standalone.",
          });
        }
      }

      const ngIfMatches = (content.match(/\*ngIf\s*=/g) ?? []).length;
      if (ngIfMatches > 0) {
        items.push({
          file: rel,
          rule: "control-flow-if",
          count: ngIfMatches,
          description: "Migrate *ngIf structural directive to built-in @if control flow.",
        });
      }

      const ngForMatches = (content.match(/\*ngFor\s*=/g) ?? []).length;
      if (ngForMatches > 0) {
        items.push({
          file: rel,
          rule: "control-flow-for",
          count: ngForMatches,
          description: "Migrate *ngFor structural directive to built-in @for (...; track ...) control flow.",
        });
      }
    }

    const totalOpportunities = items.reduce((sum, item) => sum + item.count, 0);
    return { workspaceRoot: root, items, totalOpportunities };
  }

  public async modernizeFile(
    filePath: string,
    options: { dryRun?: boolean } = {}
  ): Promise<ModernizeResult> {
    const dryRun = options.dryRun ?? true;
    const original = await this.fs.readText(filePath);
    let updated = original;
    const appliedTransforms: string[] = [];

    // Safe transform 1: remove redundant `standalone: true,` (default since Angular 19+)
    if (/^\s*standalone\s*:\s*true\s*,?\r?\n/m.test(updated)) {
      updated = updated.replace(/^\s*standalone\s*:\s*true\s*,?\r?\n/gm, "");
      appliedTransforms.push("remove-redundant-standalone-true");
    }

    // Safe transform 2: simple *ngIf="expr" on self-contained element -> @if (expr) { ... }
    const simpleNgIf = /<([a-zA-Z0-9-]+)([^>]*?)\s+\*ngIf="([^"]+)"([^>]*)>([\s\S]*?)<\/\1>/g;
    if (simpleNgIf.test(updated)) {
      updated = updated.replace(
        /<([a-zA-Z0-9-]+)([^>]*?)\s+\*ngIf="([^"]+)"([^>]*)>([\s\S]*?)<\/\1>/g,
        (_m, tag: string, before: string, expr: string, after: string, inner: string) =>
          `@if (${expr}) {\n  <${tag}${before}${after}>${inner}</${tag}>\n}`
      );
      appliedTransforms.push("migrate-simple-ngIf-to-at-if");
    }

    const changed = updated !== original;
    if (changed && !dryRun) {
      await this.fs.writeText(filePath, updated, { overwrite: true, dryRun: false });
    }

    return {
      file: filePath,
      dryRun,
      changed,
      appliedTransforms,
      ...(dryRun && changed ? { preview: updated } : {}),
    };
  }
}
