import fs from "node:fs/promises";
import path from "node:path";
import { NotFoundError, ValidationError } from "./errors.js";
import { PathGuard } from "./path-guard.js";

export interface WriteResult {
  path: string;
  written: boolean;
  bytes: number;
  dryRun: boolean;
  preview?: string;
}

export interface WalkOptions {
  extensions?: string[];
  ignoreDirs?: string[];
  maxFiles?: number;
}

const DEFAULT_IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  ".angular",
  "coverage",
  ".nx",
]);

export class SafeFsService {
  private readonly pathGuard: PathGuard;
  private readonly maxFileSizeBytes: number;

  constructor(pathGuard: PathGuard, maxFileSizeBytes = 2 * 1024 * 1024) {
    this.pathGuard = pathGuard;
    this.maxFileSizeBytes = maxFileSizeBytes;
  }

  public async exists(targetPath: string, baseDir?: string): Promise<boolean> {
    const safePath = await this.pathGuard.resolveSafe(targetPath, { baseDir });
    try {
      await fs.access(safePath);
      return true;
    } catch {
      return false;
    }
  }

  public async readText(targetPath: string, baseDir?: string): Promise<string> {
    const safePath = await this.pathGuard.resolveSafe(targetPath, { baseDir });
    let stat;
    try {
      stat = await fs.stat(safePath);
    } catch {
      throw new NotFoundError(`File not found: ${targetPath}`, { path: safePath });
    }

    if (!stat.isFile()) {
      throw new ValidationError(`Path is not a file: ${targetPath}`, { path: safePath });
    }

    if (stat.size > this.maxFileSizeBytes) {
      throw new ValidationError(
        `File exceeds maximum readable size (${this.maxFileSizeBytes} bytes): ${targetPath}`,
        { path: safePath, size: stat.size }
      );
    }

    return fs.readFile(safePath, "utf8");
  }

  public async readJson<T>(targetPath: string, baseDir?: string): Promise<T> {
    const raw = await this.readText(targetPath, baseDir);
    try {
      return JSON.parse(raw) as T;
    } catch (err) {
      throw new ValidationError(`Invalid JSON in ${targetPath}: ${(err as Error).message}`);
    }
  }

  public async writeText(
    targetPath: string,
    content: string,
    options: { overwrite?: boolean; dryRun?: boolean; baseDir?: string } = {}
  ): Promise<WriteResult> {
    const safePath = await this.pathGuard.resolveSafe(targetPath, {
      baseDir: options.baseDir,
      forWrite: true,
    });

    const bytes = Buffer.byteLength(content, "utf8");
    if (options.dryRun) {
      return {
        path: safePath,
        written: false,
        bytes,
        dryRun: true,
        preview: content,
      };
    }

    const alreadyExists = await this.exists(safePath);
    if (alreadyExists && !options.overwrite) {
      throw new ValidationError(
        `Target file already exists and overwrite is false: ${safePath}`,
        { path: safePath }
      );
    }

    await fs.mkdir(path.dirname(safePath), { recursive: true });
    await fs.writeFile(safePath, content, "utf8");

    return {
      path: safePath,
      written: true,
      bytes,
      dryRun: false,
    };
  }

  public async findFiles(rootDir: string, options: WalkOptions = {}): Promise<string[]> {
    const safeRoot = await this.pathGuard.resolveSafe(rootDir);
    const ignoreDirs = new Set([...DEFAULT_IGNORE_DIRS, ...(options.ignoreDirs ?? [])]);
    const extensions = options.extensions?.map((ext) => (ext.startsWith(".") ? ext : `.${ext}`));
    const maxFiles = options.maxFiles ?? 1500;
    const results: string[] = [];

    const walk = async (dir: string): Promise<void> => {
      if (results.length >= maxFiles) {
        return;
      }

      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (results.length >= maxFiles) {
          break;
        }
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (!ignoreDirs.has(entry.name)) {
            await walk(fullPath);
          }
        } else if (entry.isFile()) {
          if (!extensions || extensions.some((ext) => entry.name.endsWith(ext))) {
            results.push(fullPath);
          }
        }
      }
    };

    await walk(safeRoot);
    return results;
  }
}
