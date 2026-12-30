import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerProjectTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "analyze_angular_project",
    {
      description:
        "Analyze an Angular 22 workspace: inspects package.json, angular.json, standalone/zoneless/SSR setup, file counts, and modernization recommendations.",
      inputSchema: {
        projectPath: z
          .string()
          .optional()
          .describe("Path to the Angular workspace root (defaults to configured workspace root)."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_angular_project", async ({ projectPath }) => {
      const target = projectPath ?? ctx.config.defaultWorkspaceRoot;
      return ctx.workspaceAnalyzer.analyzeProject(target);
    })
  );

  server.registerTool(
    "inspect_angular_config",
    {
      description:
        "Inspect angular.json build/serve/test/lint targets and TypeScript compiler configurations (tsconfig.json, tsconfig.app.json).",
      inputSchema: {
        projectPath: z
          .string()
          .optional()
          .describe("Path to the Angular workspace root (defaults to configured workspace root)."),
        projectName: z
          .string()
          .optional()
          .describe("Optional specific project name inside angular.json."),
      },
    },
    withErrorBoundary(ctx.logger, "inspect_angular_config", async ({ projectPath, projectName }) => {
      const target = projectPath ?? ctx.config.defaultWorkspaceRoot;
      return ctx.workspaceAnalyzer.inspectConfig(target, projectName);
    })
  );
}
