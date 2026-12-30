import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { ServerConfig } from "./config.js";
import { CommandExecutionError, SecurityError } from "./errors.js";
import { PathGuard } from "./path-guard.js";

export type AllowedBinary = "ng" | "tsc" | "eslint" | "vitest";

export interface CommandResult {
  command: string;
  args: string[];
  cwd: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
}

export interface CommandExecutor {
  run(binary: AllowedBinary, args: string[], cwd: string): Promise<CommandResult>;
}

const BINARY_ENTRYPOINTS: Record<AllowedBinary, string[]> = {
  ng: ["@angular/cli/bin/ng.js"],
  tsc: ["typescript/bin/tsc"],
  eslint: ["eslint/bin/eslint.js"],
  vitest: ["vitest/vitest.mjs"],
};

const DANGEROUS_ARG_PATTERN = /[;&|`$><\r\n]/;

export class SafeCommandRunner implements CommandExecutor {
  private readonly config: ServerConfig;
  private readonly pathGuard: PathGuard;

  constructor(config: ServerConfig, pathGuard: PathGuard) {
    this.config = config;
    this.pathGuard = pathGuard;
  }

  public async run(binary: AllowedBinary, args: string[], cwd: string): Promise<CommandResult> {
    if (!this.config.allowShellCommands) {
      throw new SecurityError("Command execution is disabled by server configuration.");
    }

    if (!(binary in BINARY_ENTRYPOINTS)) {
      throw new SecurityError(`Binary '${binary}' is not allowlisted.`);
    }

    for (const arg of args) {
      if (DANGEROUS_ARG_PATTERN.test(arg)) {
        throw new SecurityError("Command argument contains disallowed characters.", { arg });
      }
    }

    const safeCwd = await this.pathGuard.resolveSafe(cwd);
    const entryScript = await this.resolveBinaryScript(binary, safeCwd);
    const start = Date.now();

    return new Promise<CommandResult>((resolve, reject) => {
      const child = spawn(process.execPath, [entryScript, ...args], {
        cwd: safeCwd,
        shell: false,
        env: {
          ...process.env,
          CI: "true",
          NG_CLI_ANALYTICS: "false",
          FORCE_COLOR: "0",
        },
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";
      let timedOut = false;
      const maxBuffer = 2 * 1024 * 1024;

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill("SIGTERM");
      }, this.config.commandTimeoutMs);

      child.stdout.on("data", (chunk: Buffer) => {
        if (stdout.length < maxBuffer) {
          stdout += chunk.toString("utf8");
        }
      });

      child.stderr.on("data", (chunk: Buffer) => {
        if (stderr.length < maxBuffer) {
          stderr += chunk.toString("utf8");
        }
      });

      child.on("error", (err) => {
        clearTimeout(timer);
        reject(
          new CommandExecutionError(`Failed to spawn '${binary}': ${err.message}`, {
            binary,
            cwd: safeCwd,
          })
        );
      });

      child.on("close", (code) => {
        clearTimeout(timer);
        resolve({
          command: binary,
          args,
          cwd: safeCwd,
          exitCode: code ?? (timedOut ? 124 : 1),
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          durationMs: Date.now() - start,
          timedOut,
        });
      });
    });
  }

  private async resolveBinaryScript(binary: AllowedBinary, cwd: string): Promise<string> {
    const candidates = BINARY_ENTRYPOINTS[binary];
    for (const relScript of candidates) {
      const localPath = path.join(cwd, "node_modules", relScript);
      try {
        await fs.access(localPath);
        return localPath;
      } catch {
        // continue searching
      }
    }

    throw new CommandExecutionError(
      `Could not locate '${binary}' in ${path.join(cwd, "node_modules")}. Ensure dependencies are installed.`,
      { binary, cwd }
    );
  }
}
