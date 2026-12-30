import fs from "node:fs/promises";
import path from "node:path";
import { SecurityError } from "./errors.js";

const PROTECTED_SEGMENTS = new Set([".git", "node_modules"]);

export class PathGuard {
  private readonly allowedRoots: string[];

  constructor(allowedRoots: string[]) {
    if (allowedRoots.length === 0) {
      throw new SecurityError("At least one allowed workspace root must be configured.");
    }
    this.allowedRoots = allowedRoots.map((root) => path.resolve(root));
  }

  public getDefaultRoot(): string {
    return this.allowedRoots[0];
  }

  public getAllowedRoots(): readonly string[] {
    return this.allowedRoots;
  }

  /**
   * Resolves a target path safely within one of the configured allowed roots,
   * blocking null bytes, path traversal, and symlink escapes.
   */
  public async resolveSafe(
    targetPath: string,
    options: { baseDir?: string; forWrite?: boolean } = {}
  ): Promise<string> {
    if (!targetPath || targetPath.includes("\0")) {
      throw new SecurityError("Invalid path: empty or contains null byte.");
    }

    const base = options.baseDir ? path.resolve(options.baseDir) : this.allowedRoots[0];
    if (!this.isWithinAnyRoot(base)) {
      throw new SecurityError("Base directory is outside allowed workspace roots.", { base });
    }

    const resolved = path.resolve(base, targetPath);
    if (!this.isWithinAnyRoot(resolved)) {
      throw new SecurityError("Path escapes allowed workspace roots.", {
        targetPath,
        resolved,
      });
    }

    if (options.forWrite && this.containsProtectedSegment(resolved)) {
      throw new SecurityError("Writing inside protected directory (.git or node_modules) is forbidden.", {
        resolved,
      });
    }

    await this.verifyRealPathBoundary(resolved);
    return resolved;
  }

  private isWithinAnyRoot(candidate: string): boolean {
    return this.allowedRoots.some((root) => this.isSubPath(root, candidate));
  }

  private isSubPath(root: string, candidate: string): boolean {
    const normalizedRoot = process.platform === "win32" ? root.toLowerCase() : root;
    const normalizedCandidate = process.platform === "win32" ? candidate.toLowerCase() : candidate;
    const relative = path.relative(normalizedRoot, normalizedCandidate);
    return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
  }

  private containsProtectedSegment(resolved: string): boolean {
    const segments = resolved.split(path.sep);
    return segments.some((seg) => PROTECTED_SEGMENTS.has(seg));
  }

  private async verifyRealPathBoundary(resolved: string): Promise<void> {
    const existingAncestor = await this.findNearestExistingAncestor(resolved);
    if (!existingAncestor) {
      return;
    }

    const realAncestor = await fs.realpath(existingAncestor);
    const realRoots = await Promise.all(
      this.allowedRoots.map(async (root) => {
        try {
          return await fs.realpath(root);
        } catch {
          return root;
        }
      })
    );

    const insideRealRoot = realRoots.some((realRoot) => this.isSubPath(realRoot, realAncestor));
    if (!insideRealRoot) {
      throw new SecurityError("Symlink target resolves outside allowed workspace roots.", {
        resolved,
        realAncestor,
      });
    }
  }

  private async findNearestExistingAncestor(target: string): Promise<string | null> {
    let current = target;
    while (true) {
      try {
        await fs.lstat(current);
        return current;
      } catch {
        const parent = path.dirname(current);
        if (parent === current) {
          return null;
        }
        current = parent;
      }
    }
  }
}
