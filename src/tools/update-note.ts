import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { readFileContent, writeFileContent, fileExists } from "@/utils/file-io";
import { successResponse, errorResponse } from "@/utils/response";

export function registerUpdateNoteTool(server: McpServer): void {
  server.registerTool(
    "update_note",
    {
      description:
        "Update an existing note in the Obsidian vault. Use action=replace for full content replacement, or action=patch for targeted string replacement.",
      inputSchema: {
        action: z
          .enum(["replace", "patch"])
          .describe("replace: overwrite entire content. patch: string replacement."),
        path: z.string().describe("Relative path to the file in the vault"),
        content: z
          .string()
          .optional()
          .describe("New full content (required for action=replace)"),
        oldString: z
          .string()
          .optional()
          .describe("Text to find in the file (required for action=patch)"),
        newString: z
          .string()
          .optional()
          .describe("Replacement text (required for action=patch)"),
      },
    },
    async ({ action, path, content, oldString, newString }) => {
      try {
        if (!(await fileExists(path))) {
          return errorResponse(`File not found: ${path}`);
        }

        if (action === "replace") {
          if (content === undefined)
            return errorResponse("content is required for action=replace");
          await writeFileContent(path, content);
          return successResponse({ updated: path, action: "replace" });
        }

        if (action === "patch") {
          if (oldString === undefined)
            return errorResponse("oldString is required for action=patch");
          if (newString === undefined)
            return errorResponse("newString is required for action=patch");

          const current = await readFileContent(path);
          if (!current.includes(oldString)) {
            return errorResponse(
              `oldString not found in ${path}. Make sure it matches exactly.`,
            );
          }

          const patched = current.replace(oldString, newString);
          await writeFileContent(path, patched);
          return successResponse({ updated: path, action: "patch" });
        }

        return errorResponse(`Unknown action: ${action}`);
      } catch (error) {
        return errorResponse(error);
      }
    },
  );
}
