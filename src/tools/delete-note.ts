import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { deleteVaultFile } from "@/utils/file-io";
import { successResponse, errorResponse } from "@/utils/response";

export function registerDeleteNoteTool(server: McpServer): void {
  server.registerTool(
    "delete_note",
    {
      description:
        "Delete a file from the Obsidian vault. The file must exist.",
      inputSchema: {
        path: z
          .string()
          .describe("Relative path to the file to delete in the vault"),
      },
    },
    async ({ path }) => {
      try {
        await deleteVaultFile(path);
        return successResponse({ deleted: path });
      } catch (error) {
        return errorResponse(error);
      }
    },
  );
}
