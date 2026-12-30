export class McpDomainError extends Error {
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.details = details;
  }
}

export class SecurityError extends McpDomainError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("SECURITY_ERROR", message, details);
  }
}

export class ValidationError extends McpDomainError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("VALIDATION_ERROR", message, details);
  }
}

export class NotFoundError extends McpDomainError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("NOT_FOUND", message, details);
  }
}

export class CommandExecutionError extends McpDomainError {
  constructor(message: string, details?: Record<string, unknown>) {
    super("COMMAND_ERROR", message, details);
  }
}

export interface McpToolResult {
  [key: string]: unknown;
  isError?: boolean;
  content: Array<{ type: "text"; text: string }>;
}

export function formatToolSuccess(data: unknown): McpToolResult {
  const text = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  return {
    content: [{ type: "text", text }],
  };
}

export function formatToolError(error: unknown): McpToolResult {
  if (error instanceof McpDomainError) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              error: error.code,
              message: error.message,
              ...(error.details ? { details: error.details } : {}),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  const message = error instanceof Error ? error.message : String(error);
  return {
    isError: true,
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            error: "INTERNAL_ERROR",
            message,
          },
          null,
          2
        ),
      },
    ],
  };
}
