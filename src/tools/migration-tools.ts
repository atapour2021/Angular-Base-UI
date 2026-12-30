import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ToolContext, withErrorBoundary } from "./context.js";

export function registerMigrationTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "analyze_modernization_opportunities",
    {
      description:
        "Scan an Angular codebase for legacy patterns (@Input/@Output, *ngIf/*ngFor, @HostBinding/@HostListener, standalone: false) and report Angular 22 upgrade steps.",
      inputSchema: {
        projectPath: z.string().optional().describe("Workspace root path."),
      },
    },
    withErrorBoundary(ctx.logger, "analyze_modernization_opportunities", async ({ projectPath }) => {
      return ctx.migrationService.scanModernization(
        projectPath ?? ctx.config.defaultWorkspaceRoot
      );
    })
  );

  server.registerTool(
    "modernize_angular_code",
    {
      description:
        "Apply or preview (dryRun=true by default) safe Angular 22 modernizations on a target file (e.g. removing redundant standalone: true, migrating simple *ngIf to @if).",
      inputSchema: {
        filePath: z.string().describe("Path to the .ts or .html file to modernize."),
        dryRun: z
          .boolean()
          .default(true)
          .describe("When true, returns a preview without modifying the file."),
      },
    },
    withErrorBoundary(ctx.logger, "modernize_angular_code", async ({ filePath, dryRun }) => {
      return ctx.migrationService.modernizeFile(filePath, { dryRun });
    })
  );
}
