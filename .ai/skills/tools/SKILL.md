---
name: tools
description: How to create, register, and test MCP tools in this project.
version: 1.0.0
license: MIT
compatibility:
  - Claude Code
  - Cursor
  - Codex
allowed-tools: Read Write Bash(npm:*)
---

# Tools

## What is a Tool?

A tool is a function that an MCP client (e.g., Claude, Cursor) can invoke. Tools receive validated input and return structured content.

## How to Create a Tool

1. Create a file in `src/tools/` named after the tool (e.g., `my-tool.ts`).
2. Export a `registerXTool(server: McpServer): void` function.
3. Use `server.registerTool(name, config, handler)` from `@modelcontextprotocol/sdk`.
4. Define `inputSchema` using `zod` schemas with `.describe()` on each field.
5. Return results via `successResponse()` or `errorResponse()` from `@/utils/response`.
6. Register the function in `src/tools/index.ts` inside `registerTools()`.
7. Create a co-located test file `src/tools/my-tool.test.ts` (see Testing skill).

## Example

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { successResponse, errorResponse } from "@/utils/response";

export function registerGreetTool(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      description: "Return a greeting for the given name",
      inputSchema: { name: z.string().describe("Name to greet") },
    },
    async ({ name }) => {
      try {
        return successResponse({ greeting: `Hello, ${name}!` });
      } catch (error) {
        return errorResponse(error);
      }
    },
  );
}
```

## Existing Tools

- `create_note` — create a new `.md` file in the vault (auto-creates directories).
- `read_vault` — list files, read a note with metadata and links, or search by filename/title/tags/content.
- `update_note` — replace full content (`action=replace`) or patch a substring (`action=patch`).
- `delete_note` — delete a file from the vault.

## Checklist

- [ ] Input validated with `zod` schemas, every field has `.describe()`.
- [ ] Handler wrapped in try/catch returning `errorResponse(error)`.
- [ ] Registered in `src/tools/index.ts`.
- [ ] Co-located `*.test.ts` file covers happy path and error cases.
- [ ] `npm test` passes.
