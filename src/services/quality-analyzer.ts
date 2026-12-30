import path from "node:path";
import { SafeFsService } from "../core/fs-service.js";
import { PathGuard } from "../core/path-guard.js";

export interface QualityIssue {
  file: string;
  severity: "info" | "warning" | "error";
  rule: string;
  message: string;
}

export interface QualityReport {
  workspaceRoot: string;
  filesScanned: number;
  score: number;
  issues: QualityIssue[];
}

export class QualityAnalyzer {
  private readonly fs: SafeFsService;
  private readonly pathGuard: PathGuard;

  constructor(fs: SafeFsService, pathGuard: PathGuard) {
    this.fs = fs;
    this.pathGuard = pathGuard;
  }

  public async analyzeQualityAndPerformance(projectPath: string): Promise<QualityReport> {
    const root = await this.pathGuard.resolveSafe(projectPath);
    const files = await this.fs.findFiles(root, { extensions: [".ts", ".html"], maxFiles: 1000 });
    const issues: QualityIssue[] = [];
    let filesScanned = 0;

    for (const file of files) {
      if (file.endsWith(".spec.ts")) continue;
      filesScanned++;
      const content = await this.fs.readText(file);
      const rel = path.relative(root, file);

      if (file.endsWith(".ts")) {
        if (content.includes("ChangeDetectionStrategy.Default") || content.includes("ChangeDetectionStrategy.Eager")) {
          issues.push({
            file: rel,
            severity: "warning",
            rule: "prefer-onpush-cd",
            message: "Explicit Default/Eager change detection found; Angular 22 recommends OnPush + Signals.",
          });
        }

        if (content.includes("as any") || content.includes(": any")) {
          issues.push({
            file: rel,
            severity: "warning",
            rule: "avoid-any",
            message: "Usage of `any` type weakens strict Angular template & signal type checking.",
          });
        }

        if (content.includes("nativeElement") && !content.includes("afterNextRender")) {
          issues.push({
            file: rel,
            severity: "info",
            rule: "ssr-safe-dom-access",
            message: "Direct `nativeElement` usage without `afterNextRender` may not be SSR/hydration safe.",
          });
        }
      }

      if (file.endsWith(".html") || file.endsWith(".ts")) {
        const forBlocks = content.match(/@for\s*\([^)]+\)/g) ?? [];
        for (const block of forBlocks) {
          if (!block.includes("track ")) {
            issues.push({
              file: rel,
              severity: "error",
              rule: "for-missing-track",
              message: "@for block is missing a `track` expression.",
            });
          }
        }
      }
    }

    const penalty = issues.reduce(
      (acc, i) => acc + (i.severity === "error" ? 15 : i.severity === "warning" ? 5 : 1),
      0
    );
    const score = Math.max(0, 100 - penalty);

    return {
      workspaceRoot: root,
      filesScanned,
      score,
      issues,
    };
  }
}
