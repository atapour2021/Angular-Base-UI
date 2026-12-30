import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerQualityTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "analyze_code_quality_and_performance",
    {
      description:
        "Audit Angular 22 code quality and performance: checks ChangeDetectionStrategy, `any` usage, SSR-safe DOM access (`afterNextRender`), and `@for` `track` expressions.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_code_quality_and_performance", async ({ projectPath }) => {
      return ctx.qualityAnalyzer.analyzeQualityAndPerformance(
        projectPath ?? ctx.config.defaultWorkspaceRoot
      );
    })
  );
}
