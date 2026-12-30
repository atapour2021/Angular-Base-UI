import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerArchitectureTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "analyze_routing_and_lazy_loading",
    {
      description:
        "Analyze Angular routing configuration, loadComponent/loadChildren lazy loading, functional guards, and @defer block usage.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_routing_and_lazy_loading", async ({ projectPath }) => {
      return ctx.architectureAnalyzer.analyzeRoutingAndLazyLoading(
        projectPath ?? ctx.config.defaultWorkspaceRoot
      );
    })
  );

  server.registerTool(
    "analyze_dependency_injection",
    {
      description:
        "Analyze Angular dependency injection patterns: inject() vs constructor injection, @Service(), providedIn scopes, InjectionTokens, and NgModule providers.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_dependency_injection", async ({ projectPath }) => {
      return ctx.architectureAnalyzer.analyzeDependencyInjection(
        projectPath ?? ctx.config.defaultWorkspaceRoot
      );
    })
  );
}
