import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerReactivityTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "analyze_reactivity_patterns",
    {
      description:
        "Analyze Angular Signals, Resource APIs (resource/httpResource), and RxJS patterns across the project, flagging uncleaned subscriptions and modernization opportunities.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_reactivity_patterns", async ({ projectPath }) => {
      return ctx.reactivityAdvisor.analyzeReactivity(
        projectPath ?? ctx.config.defaultWorkspaceRoot
      );
    })
  );

  server.registerTool(
    "scaffold_reactive_form",
    {
      description:
        "Scaffold an Angular 22 Signal Form (@angular/forms/signals) or Typed Reactive Form (NonNullableFormBuilder) with validation and template markup.",
      inputSchema: {
        name: z.string().describe("Form name in kebab-case (e.g. 'user-profile')."),
        mode: z
          .enum(["signal-form", "reactive-form"])
          .default("signal-form")
          .describe("Form paradigm to scaffold."),
        fields: z
          .array(
            z.object({
              name: z.string(),
              type: z.enum(["string", "number", "boolean"]),
              required: z.boolean().optional(),
              minLength: z.number().int().positive().optional(),
            })
          )
          .min(1)
          .describe("Form fields and validation constraints."),
      },
    },
    withErrorBoundary(ctx.logger, "scaffold_reactive_form", async (args) => {
      return ctx.reactivityAdvisor.scaffoldForm(args);
    })
  );
}
