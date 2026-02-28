import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { fileExists, writeFileContent } from "@/utils/file-io";
import { successResponse, errorResponse } from "@/utils/response";

export function registerCreateNoteTool(server: McpServer): void {
  server.registerTool(
    "create_note",
    {
      description:
        "Create a new markdown file in the Obsidian vault. Creates intermediate directories if needed.",
      inputSchema: {
        path: z
          .string()
          .describe(
            "Relative path for the new file (e.g. notes/my-note.md). Must end in .md",
          ),
        content: z
          .string()
          .describe(
            "Full markdown content for the file, may include YAML frontmatter",
          ),
      },
    },
    async ({ path, content }) => {
      try {
        if (await fileExists(path)) {
          return errorResponse(`File already exists: ${path}`);
        }
        await writeFileContent(path, content);
        return successResponse({ created: path });
      } catch (error) {
        return errorResponse(error);
      }
    },
  );
}
