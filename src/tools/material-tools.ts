import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerMaterialTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "analyze_material_setup",
    {
      description:
        "Inspect @angular/material and @angular/cdk installation, Material 3 theming (`mat.theme`), and component module usage.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_material_setup", async ({ projectPath }) => {
      return ctx.materialAdvisor.analyzeMaterialSetup(
        projectPath ?? ctx.config.defaultWorkspaceRoot
      );
    })
  );

  server.registerTool(
    "generate_material_component",
    {
      description:
        "Scaffold a standalone Angular Material 3 component pattern (dialog, table, form-field, or sidenav) using OnPush and inject().",
      inputSchema: {
        name: z.string().describe("Component name in kebab-case."),
        pattern: z
          .enum(["dialog", "table", "form-field", "sidenav"])
          .describe("Angular Material UI pattern to scaffold."),
      },
    },
    withErrorBoundary(ctx.logger, "generate_material_component", async ({ name, pattern }) => {
      return ctx.materialAdvisor.generateMaterialPattern(name, pattern);
    })
  );
}
