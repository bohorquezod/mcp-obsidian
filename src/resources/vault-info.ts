import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readdir } from "node:fs/promises";
import { getVaultPath } from "@/constants/vault";
import { walkVaultFiles } from "@/utils/vault";
import { toToon } from "@/utils/toon";

export function registerVaultInfoResource(server: McpServer): void {
  server.registerResource(
    "vault-info",
    "obsidian://vault-info",
    {
      description:
        "Vault overview: path, total file count, and top-level folder names",
      mimeType: "text/toon",
    },
    async () => {
      const vault = getVaultPath();

      let totalFiles = 0;
      for await (const _ of walkVaultFiles()) {
        void _;
        totalFiles++;
      }

      const entries = await readdir(vault, { withFileTypes: true });
      const folders = entries
        .filter((e) => e.isDirectory() && !e.name.startsWith("."))
        .map((e) => e.name);

      return {
        contents: [
          {
            uri: "obsidian://vault-info",
            text: toToon({ vaultPath: vault, totalFiles, folders }),
          },
        ],
      };
    },
  );
}
