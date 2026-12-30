import path from "node:path";

export interface ServerConfig {
  defaultWorkspaceRoot: string;
  allowedRoots: string[];
  commandTimeoutMs: number;
  maxFileSizeBytes: number;
  allowShellCommands: boolean;
}

export function loadConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
  const defaultRoot = path.resolve(
    overrides.defaultWorkspaceRoot ?? process.env.ANGULAR_MCP_WORKSPACE ?? process.cwd()
  );

  const envRoots = process.env.ANGULAR_MCP_ALLOWED_ROOTS
    ? process.env.ANGULAR_MCP_ALLOWED_ROOTS.split(path.delimiter)
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => path.resolve(item))
    : [];

  const allowedRoots = Array.from(
    new Set([defaultRoot, ...(overrides.allowedRoots ?? envRoots).map((r) => path.resolve(r))])
  );

  const timeoutFromEnv = Number.parseInt(process.env.ANGULAR_MCP_TIMEOUT_MS ?? "", 10);
  const commandTimeoutMs =
    overrides.commandTimeoutMs ??
    (Number.isFinite(timeoutFromEnv) && timeoutFromEnv > 0 ? timeoutFromEnv : 120_000);

  const allowCommandsEnv = process.env.ANGULAR_MCP_ALLOW_COMMANDS;
  const allowShellCommands =
    overrides.allowShellCommands ?? (allowCommandsEnv ? allowCommandsEnv !== "false" : true);

  return {
    defaultWorkspaceRoot: defaultRoot,
    allowedRoots,
    commandTimeoutMs,
    maxFileSizeBytes: overrides.maxFileSizeBytes ?? 2 * 1024 * 1024,
    allowShellCommands,
  };
}
