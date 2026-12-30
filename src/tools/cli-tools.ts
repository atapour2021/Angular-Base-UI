import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerCliTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "run_angular_build",
    {
      description: "Execute `ng build` safely inside the Angular workspace with optional project and configuration flags.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        project: z.string().optional().describe("Optional Angular project name."),
        configuration: z
          .string()
          .default("production")
          .describe("Build configuration (e.g. 'production', 'development')."),
      },
    },
    withErrorBoundary(ctx.logger, "run_angular_build", async ({ projectPath, project, configuration }) => {
      const cwd = projectPath ?? ctx.config.defaultWorkspaceRoot;
      const args = ["build"];
      if (project) args.push(project);
      if (configuration) args.push("--configuration", configuration);
      return ctx.commandRunner.run("ng", args, cwd);
    })
  );

  server.registerTool(
    "run_angular_tests",
    {
      description: "Execute Angular unit tests non-interactively using `ng test` or `vitest`.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        runner: z.enum(["ng", "vitest"]).default("ng").describe("Test runner to invoke."),
        project: z.string().optional().describe("Optional Angular project name (for ng test)."),
      },
    },
    withErrorBoundary(ctx.logger, "run_angular_tests", async ({ projectPath, runner, project }) => {
      const cwd = projectPath ?? ctx.config.defaultWorkspaceRoot;
      if (runner === "vitest") {
        return ctx.commandRunner.run("vitest", ["run"], cwd);
      }
      const args = ["test", "--watch=false"];
      if (project) args.push(project);
      return ctx.commandRunner.run("ng", args, cwd);
    })
  );

  server.registerTool(
    "run_angular_lint",
    {
      description: "Execute `ng lint` or `eslint` inside the Angular workspace.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        runner: z.enum(["ng", "eslint"]).default("ng").describe("Linter to invoke."),
        project: z.string().optional().describe("Optional Angular project name (for ng lint)."),
      },
    },
    withErrorBoundary(ctx.logger, "run_angular_lint", async ({ projectPath, runner, project }) => {
      const cwd = projectPath ?? ctx.config.defaultWorkspaceRoot;
      if (runner === "eslint") {
        return ctx.commandRunner.run("eslint", ["."], cwd);
      }
      const args = ["lint"];
      if (project) args.push(project);
      return ctx.commandRunner.run("ng", args, cwd);
    })
  );

  server.registerTool(
    "run_angular_diagnostics",
    {
      description: "Run TypeScript type-checking (`tsc --noEmit`) to surface compiler diagnostics.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        tsconfig: z.string().optional().describe("Optional path to tsconfig file (relative to workspace)."),
      },
    },
    withErrorBoundary(ctx.logger, "run_angular_diagnostics", async ({ projectPath, tsconfig }) => {
      const cwd = projectPath ?? ctx.config.defaultWorkspaceRoot;
      const args = ["--noEmit"];
      if (tsconfig) args.push("-p", tsconfig);
      return ctx.commandRunner.run("tsc", args, cwd);
    })
  );
}
