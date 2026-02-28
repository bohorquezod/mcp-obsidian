import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerCreateNoteTool } from "@/tools/create-note";
import { registerReadVaultTool } from "@/tools/read-vault";
import { registerUpdateNoteTool } from "@/tools/update-note";
import { registerDeleteNoteTool } from "@/tools/delete-note";

export function registerTools(server: McpServer): void {
  registerCreateNoteTool(server);
  registerReadVaultTool(server);
  registerUpdateNoteTool(server);
  registerDeleteNoteTool(server);
}
