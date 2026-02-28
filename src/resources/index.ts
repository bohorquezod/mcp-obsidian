import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerVaultInfoResource } from "@/resources/vault-info";

export function registerResources(server: McpServer): void {
  registerVaultInfoResource(server);
}
