import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CommandExecutor } from "../core/command-runner.js";
import { ServerConfig } from "../core/config.js";
import { formatToolError, formatToolSuccess, McpToolResult } from "../core/errors.js";
import { SafeFsService } from "../core/fs-service.js";
import { Logger } from "../core/logger.js";
import { PathGuard } from "../core/path-guard.js";
import { ArchitectureAnalyzer } from "../services/architecture-analyzer.js";
import { CodeGenerator } from "../services/code-generator.js";
import { MaterialAdvisor } from "../services/material-advisor.js";
import { MigrationService } from "../services/migration-service.js";
import { QualityAnalyzer } from "../services/quality-analyzer.js";
import { ReactivityAdvisor } from "../services/reactivity-advisor.js";
import { WorkspaceAnalyzer } from "../services/workspace-analyzer.js";

export interface ToolContext {
  config: ServerConfig;
  logger: Logger;
  pathGuard: PathGuard;
  fs: SafeFsService;
  commandRunner: CommandExecutor;
  workspaceAnalyzer: WorkspaceAnalyzer;
  codeGenerator: CodeGenerator;
  reactivityAdvisor: ReactivityAdvisor;
  architectureAnalyzer: ArchitectureAnalyzer;
  materialAdvisor: MaterialAdvisor;
  migrationService: MigrationService;
  qualityAnalyzer: QualityAnalyzer;
}

export function withErrorBoundary<TArgs>(
  logger: Logger,
  toolName: string,
  handler: (args: TArgs) => Promise<unknown>
): (args: TArgs) => Promise<McpToolResult> {
  return async (args: TArgs): Promise<McpToolResult> => {
    try {
      logger.debug(`Executing tool: ${toolName}`);
      const result = await handler(args);
      return formatToolSuccess(result);
    } catch (error) {
      logger.warn(`Tool failed: ${toolName}`, {
        error: error instanceof Error ? error.message : String(error),
      });
      return formatToolError(error);
    }
  };
}

export type ToolRegistrar = (server: McpServer, ctx: ToolContext) => void;
