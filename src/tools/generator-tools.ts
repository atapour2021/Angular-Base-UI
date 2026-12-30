import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerGeneratorTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "generate_component",
    {
      description:
        "Generate an Angular 22 standalone component with signal input()/output(), OnPush change detection, and optional spec/template/style files.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        targetDir: z.string().default("src/app/components").describe("Relative target directory."),
        name: z.string().describe("Component name in kebab-case (e.g. 'user-card')."),
        prefix: z.string().default("app").describe("Selector prefix."),
        inlineTemplate: z.boolean().default(false).describe("Use inline template instead of .html."),
        inlineStyle: z.boolean().default(false).describe("Use inline styles instead of .scss."),
        inputs: z
          .array(
            z.object({
              name: z.string(),
              type: z.string(),
              required: z.boolean().optional(),
              defaultValue: z.string().optional(),
            })
          )
          .optional()
          .describe("Signal inputs to scaffold."),
        outputs: z
          .array(
            z.object({
              name: z.string(),
              type: z.string().optional(),
            })
          )
          .optional()
          .describe("Signal outputs to scaffold."),
        withSpec: z.boolean().default(true).describe("Generate .spec.ts unit test file."),
        dryRun: z.boolean().default(false).describe("Preview generated files without writing."),
        overwrite: z.boolean().default(false).describe("Overwrite existing files if present."),
      },
    },
    withErrorBoundary(ctx.logger, "generate_component", async (args) => {
      return ctx.codeGenerator.generateComponent({
        ...args,
        projectPath: args.projectPath ?? ctx.config.defaultWorkspaceRoot,
      });
    })
  );

  server.registerTool(
    "generate_service",
    {
      description:
        "Generate an Angular 22 service with signal state or httpResource() integration, supporting @Injectable or @Service() syntax.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        targetDir: z.string().default("src/app/services").describe("Relative target directory."),
        name: z.string().describe("Service name in kebab-case (e.g. 'user-store')."),
        providedIn: z.enum(["root", "any", "none"]).default("root").describe("DI scope."),
        useServiceDecorator: z
          .boolean()
          .default(false)
          .describe("Use Angular 22 @Service() decorator instead of @Injectable({ providedIn: 'root' })."),
        withHttpResource: z
          .boolean()
          .default(false)
          .describe("Include Angular 22 httpResource() reactive data fetching."),
        endpointUrl: z.string().optional().describe("API endpoint URL for httpResource()."),
        dryRun: z.boolean().default(false).describe("Preview generated file without writing."),
        overwrite: z.boolean().default(false).describe("Overwrite existing file if present."),
      },
    },
    withErrorBoundary(ctx.logger, "generate_service", async (args) => {
      return ctx.codeGenerator.generateService({
        ...args,
        projectPath: args.projectPath ?? ctx.config.defaultWorkspaceRoot,
      });
    })
  );

  server.registerTool(
    "generate_directive",
    {
      description:
        "Generate an Angular 22 standalone directive using inject() and host metadata instead of @HostBinding/@HostListener.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        targetDir: z.string().default("src/app/directives").describe("Relative target directory."),
        name: z.string().describe("Directive name in kebab-case."),
        prefix: z.string().default("app").describe("Selector prefix."),
        dryRun: z.boolean().default(false).describe("Preview generated file without writing."),
        overwrite: z.boolean().default(false).describe("Overwrite existing file if present."),
      },
    },
    withErrorBoundary(ctx.logger, "generate_directive", async (args) => {
      return ctx.codeGenerator.generateDirective({
        ...args,
        projectPath: args.projectPath ?? ctx.config.defaultWorkspaceRoot,
      });
    })
  );

  server.registerTool(
    "generate_pipe",
    {
      description: "Generate a strongly-typed standalone Angular 22 pure pipe.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
        targetDir: z.string().default("src/app/pipes").describe("Relative target directory."),
        name: z.string().describe("Pipe name in kebab-case."),
        pure: z.boolean().default(true).describe("Whether the pipe is pure."),
        dryRun: z.boolean().default(false).describe("Preview generated file without writing."),
        overwrite: z.boolean().default(false).describe("Overwrite existing file if present."),
      },
    },
    withErrorBoundary(ctx.logger, "generate_pipe", async (args) => {
      return ctx.codeGenerator.generatePipe({
        ...args,
        projectPath: args.projectPath ?? ctx.config.defaultWorkspaceRoot,
      });
    })
  );
}
