export type LogLevel = "debug" | "info" | "warn" | "error";

const LOG_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export class Logger {
  private readonly level: LogLevel;
  private readonly context: string;

  constructor(context = "angular-22-mcp", level?: LogLevel) {
    this.context = context;
    const envLevel = process.env.ANGULAR_MCP_LOG_LEVEL?.toLowerCase() as LogLevel | undefined;
    this.level = level ?? (envLevel && envLevel in LOG_PRIORITY ? envLevel : "info");
  }

  public child(subContext: string): Logger {
    return new Logger(`${this.context}:${subContext}`, this.level);
  }

  public debug(message: string, meta?: Record<string, unknown>): void {
    this.write("debug", message, meta);
  }

  public info(message: string, meta?: Record<string, unknown>): void {
    this.write("info", message, meta);
  }

  public warn(message: string, meta?: Record<string, unknown>): void {
    this.write("warn", message, meta);
  }

  public error(message: string, meta?: Record<string, unknown>): void {
    this.write("error", message, meta);
  }

  private write(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    if (LOG_PRIORITY[level] < LOG_PRIORITY[this.level]) {
      return;
    }

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      context: this.context,
      message,
      ...(meta ? { meta } : {}),
    };

    // Always log to stderr; stdout is reserved for MCP JSON-RPC frames.
    process.stderr.write(`${JSON.stringify(entry)}\n`);
  }
}
