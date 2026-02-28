import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerObsidianPrompt } from "@/prompts/obsidian";

export function registerPrompts(server: McpServer): void {
  registerObsidianPrompt(server);
}
