import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerArchitectureTools } from "./architecture-tools.js";
import { registerCliTools } from "./cli-tools.js";
import { ToolContext } from "./context.js";
import { registerGeneratorTools } from "./generator-tools.js";
import { registerMaterialTools } from "./material-tools.js";
import { registerMigrationTools } from "./migration-tools.js";
import { registerProjectTools } from "./project-tools.js";
import { registerQualityTools } from "./quality-tools.js";
import { registerReactivityTools } from "./reactivity-tools.js";

export function registerAllTools(server: McpServer, ctx: ToolContext): void {
  registerProjectTools(server, ctx);
  registerGeneratorTools(server, ctx);
  registerReactivityTools(server, ctx);
  registerArchitectureTools(server, ctx);
  registerMaterialTools(server, ctx);
  registerCliTools(server, ctx);
  registerMigrationTools(server, ctx);
  registerQualityTools(server, ctx);
}
