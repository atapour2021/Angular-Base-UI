import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CommandExecutor, SafeCommandRunner } from "./core/command-runner.js";
import { loadConfig, ServerConfig } from "./core/config.js";
import { SafeFsService } from "./core/fs-service.js";
import { Logger } from "./core/logger.js";
import { PathGuard } from "./core/path-guard.js";
import { registerResources } from "./resources/register-resources.js";
import { ArchitectureAnalyzer } from "./services/architecture-analyzer.js";
import { CodeGenerator } from "./services/code-generator.js";
import { MaterialAdvisor } from "./services/material-advisor.js";
import { MigrationService } from "./services/migration-service.js";
import { QualityAnalyzer } from "./services/quality-analyzer.js";
import { ReactivityAdvisor } from "./services/reactivity-advisor.js";
import { WorkspaceAnalyzer } from "./services/workspace-analyzer.js";
import { ToolContext } from "./tools/context.js";
import { registerAllTools } from "./tools/register-all.js";

export interface ServerDependencies {
  commandRunner?: CommandExecutor;
  logger?: Logger;
}

export function createAngularMcpServer(
  configOverrides: Partial<ServerConfig> = {},
  deps: ServerDependencies = {}
): { server: McpServer; context: ToolContext } {
  const config = loadConfig(configOverrides);
  const logger = deps.logger ?? new Logger("angular-22-mcp");
  const pathGuard = new PathGuard(config.allowedRoots);
  const fs = new SafeFsService(pathGuard, config.maxFileSizeBytes);
  const commandRunner = deps.commandRunner ?? new SafeCommandRunner(config, pathGuard);

  const context: ToolContext = {
    config,
    logger,
    pathGuard,
    fs,
    commandRunner,
    workspaceAnalyzer: new WorkspaceAnalyzer(fs, pathGuard),
    codeGenerator: new CodeGenerator(fs),
    reactivityAdvisor: new ReactivityAdvisor(fs, pathGuard),
    architectureAnalyzer: new ArchitectureAnalyzer(fs, pathGuard),
    materialAdvisor: new MaterialAdvisor(fs, pathGuard),
    migrationService: new MigrationService(fs, pathGuard),
    qualityAnalyzer: new QualityAnalyzer(fs, pathGuard),
  };

  const server = new McpServer({
    name: "angular-22-mcp-server",
    version: "1.0.0",
  });

  registerAllTools(server, context);
  registerResources(server);

  return { server, context };
}
