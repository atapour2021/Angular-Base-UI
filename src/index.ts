#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Logger } from "./core/logger.js";
import { createAngularMcpServer } from "./server.js";

async function main(): Promise<void> {
  const logger = new Logger("angular-22-mcp:main");
  const workspaceArg = process.argv[2];

  const { server, context } = createAngularMcpServer(
    workspaceArg ? { defaultWorkspaceRoot: workspaceArg } : {},
    { logger }
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info("Angular 22 MCP Server started on stdio", {
    defaultWorkspaceRoot: context.config.defaultWorkspaceRoot,
    allowedRoots: context.config.allowedRoots,
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Received ${signal}, shutting down Angular 22 MCP Server`);
    await server.close();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  process.stderr.write(`Fatal startup error: ${message}\n`);
  process.exit(1);
});
