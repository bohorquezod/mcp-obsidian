import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { readFileContent } from "@/utils/file-io";
import { walkVaultFiles } from "@/utils/vault";
import { parseFrontmatter, extractTags, extractTitle } from "@/utils/frontmatter";
import { extractInternalLinks, extractExternalLinks } from "@/utils/links";
import { successResponse, errorResponse } from "@/utils/response";

async function handleList(path?: string) {
  const files: string[] = [];
  for await (const file of walkVaultFiles(path)) {
    files.push(file);
  }
  return successResponse(files);
}

async function handleRead(path: string) {
  const raw = await readFileContent(path);
  const { data, content } = parseFrontmatter(raw);

  return successResponse({
    content: raw,
    title: extractTitle(data, content),
    tags: extractTags(content, data),
    internalLinks: extractInternalLinks(content),
    externalLinks: extractExternalLinks(content),
  });
}

async function handleSearch(by: string, query: string) {
  const results: Array<{ path: string; title?: string; tags?: string[] }> = [];
  const lowerQuery = query.toLowerCase();

  for await (const filePath of walkVaultFiles()) {
    if (by === "filename") {
      if (filePath.toLowerCase().includes(lowerQuery)) {
        results.push({ path: filePath });
      }
      continue;
    }

    const raw = await readFileContent(filePath);
    const { data, content } = parseFrontmatter(raw);

    if (by === "title") {
      const title = extractTitle(data, content);
      if (title.toLowerCase().includes(lowerQuery)) {
        results.push({ path: filePath, title });
      }
    } else if (by === "tags") {
      const queryTags = query.split(",").map((t) => t.trim().toLowerCase());
      const fileTags = extractTags(content, data).map((t) => t.toLowerCase());
      if (queryTags.some((qt) => fileTags.includes(qt))) {
        results.push({
          path: filePath,
          tags: extractTags(content, data),
        });
      }
    } else if (by === "content") {
      if (content.toLowerCase().includes(lowerQuery)) {
        results.push({
          path: filePath,
          title: extractTitle(data, content),
        });
      }
    }
  }

  return successResponse(results);
}

export function registerReadVaultTool(server: McpServer): void {
  server.registerTool(
    "read_vault",
    {
      description:
        "Read operations on the Obsidian vault: list files, read a note (with metadata and links), or search by filename/title/tags/content.",
      inputSchema: {
        action: z
          .enum(["list", "read", "search"])
          .describe("Operation to perform"),
        path: z
          .string()
          .optional()
          .describe(
            "For list: optional subdirectory. For read: file path (required). Not used for search.",
          ),
        by: z
          .enum(["filename", "title", "tags", "content"])
          .optional()
          .describe(
            "Search mode (required when action=search). For tags: query is a comma-separated list.",
          ),
        query: z
          .string()
          .optional()
          .describe("Search term (required when action=search)"),
      },
    },
    async ({ action, path, by, query }) => {
      try {
        if (action === "list") {
          return await handleList(path);
        }

        if (action === "read") {
          if (!path) return errorResponse("path is required for action=read");
          return await handleRead(path);
        }

        if (action === "search") {
          if (!by) return errorResponse("by is required for action=search");
          if (!query)
            return errorResponse("query is required for action=search");
          return await handleSearch(by, query);
        }

        return errorResponse(`Unknown action: ${action}`);
      } catch (error) {
        return errorResponse(error);
      }
    },
  );
}
