---
name: resources
description: How to create and register MCP resources that expose read-only data endpoints.
version: 1.0.0
license: MIT
compatibility:
  - Claude Code
  - Cursor
  - Codex
allowed-tools: Read Write Bash(npm:*)
---

# Resources

## What is a Resource?

A resource is a read-only data endpoint exposed by the MCP server. Clients can list and read resources by their URI.

## How to Create a Resource

1. Create a file in `src/resources/` named after the resource (e.g., `my-resource.ts`).
2. Export a `registerXResource(server: McpServer): void` function.
3. Use `server.registerResource(name, uri, config, handler)` from `@modelcontextprotocol/sdk`.
4. Provide a fixed URI string (e.g., `obsidian://my-resource`) and a `mimeType`.
5. Return `{ contents: [{ uri, text }] }` from the handler. Use `toToon()` from `@/utils/toon` for structured data.
6. Register the function in `src/resources/index.ts` inside `registerResources()`.

## Example

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { toToon } from "@/utils/toon";

export function registerConfigResource(server: McpServer): void {
  server.registerResource(
    "config",
    "obsidian://config",
    {
      description: "Current server configuration",
      mimeType: "text/toon",
    },
    async () => ({
      contents: [
        {
          uri: "obsidian://config",
          text: toToon({ debug: false, maxRetries: 3 }),
        },
      ],
    }),
  );
}
```

## Existing Resources

- `vault-info` (`obsidian://vault-info`) — vault overview: path, total `.md` file count, and top-level folder names.

## Checklist

- [ ] URI follows project convention (`obsidian://resource-name`).
- [ ] Uses `text/toon` mimeType for structured data.
- [ ] Registered in `src/resources/index.ts`.
- [ ] `npm test` passes after changes.
