# MCP Obsidian Server

## Project Overview

MCP server for Obsidian vault integration, built with TypeScript and stdio transport. It exposes CRUD operations on markdown notes, vault search, and a knowledge-graph exploration prompt via the Model Context Protocol.

## Runtime Contract

The server requires a positional CLI argument:

```
node dist/index.js <vault-path>
```

`<vault-path>` must be an existing directory. The server validates this at startup and exits with an error if missing or invalid.

## Architecture

- **Entry point**: `src/index.ts` — parses `vault-path`, creates the McpServer, and connects stdio transport.
- **Registration layer**: `src/server/register.ts` orchestrates registration of all features by delegating to domain-specific index files.
- **Domain folders**: `src/tools/`, `src/resources/`, `src/prompts/` — each has an `index.ts` that registers all modules in that domain.
- **Constants**: `src/constants/` — `server.ts` (name/version from package.json), `vault.ts` (vault path singleton).
- **Utilities**: `src/utils/` — shared helpers for filesystem, frontmatter parsing, link extraction, response formatting, and TOON serialization.

## Tech Stack

- TypeScript (strict mode)
- `@modelcontextprotocol/sdk` for MCP server primitives
- `zod` for schema validation
- `gray-matter` for YAML frontmatter parsing
- `@toon-format/toon` for structured data serialization
- `tsup` (esbuild) for bundling, `tsc` for type-checking
- `vitest` for unit testing
- `@/` path aliases via tsconfig paths + tsup alias resolution
- ESLint + Prettier for code quality

## MCP Feature Inventory

### Tools

| Name | Description |
|------|-------------|
| `create_note` | Create a new `.md` file in the vault (auto-creates directories) |
| `read_vault` | List files, read a note with metadata/links, or search by filename/title/tags/content |
| `update_note` | Replace full content (`action=replace`) or patch a substring (`action=patch`) |
| `delete_note` | Delete a file from the vault |

### Resources

| Name | URI | Description |
|------|-----|-------------|
| `vault-info` | `obsidian://vault-info` | Vault overview: path, total `.md` file count, top-level folders |

### Prompts

| Name | Description |
|------|-------------|
| `obsidian` | Knowledge-graph explorer: searches vault, follows internal links recursively, synthesizes an expert answer |

## Conventions

- Every tool, resource, or prompt is a standalone file exporting a `registerX(server: McpServer): void` function.
- Domain index files (`tools/index.ts`, etc.) aggregate registrations — the entry point never imports individual features directly.
- Use `@/` aliases for all internal imports. No `.js` extensions.
- Constants that come from `package.json` or environment live in `src/constants/`.
- Prefer explicit types over inference for public function signatures.
- Do not add comments that merely narrate what the code does.

## Security and IO Boundaries

- **Path traversal protection**: `resolveVaultPath()` in `src/utils/vault.ts` normalizes and validates that resolved paths stay within the vault root. Any escape attempt throws.
- **File scope**: only `.md` files are walked/listed by `walkVaultFiles()`.
- **Write operations** (`create_note`, `update_note`, `delete_note`) go through `src/utils/file-io.ts`, which always calls `resolveVaultPath` before touching the filesystem.
- **Patch mode caveat**: `update_note` with `action=patch` uses `String.replace()`, which replaces only the first occurrence of `oldString`.

## Testing

- **Framework**: Vitest with `@/` alias resolution via `vitest.config.ts`.
- **Test location**: co-located `*.test.ts` files next to the module they test.
- **Filesystem tests**: use `mkdtemp` + `initVaultPath` for isolated temp vaults, cleaned up in `afterEach`.
- **Run**: `npm test` (single run), `npm run test:watch` (watch mode).
- When adding or modifying a tool or utility, add or update the corresponding test file.
- Pure functions (frontmatter, links, response) should be tested without mocks.
- IO-dependent modules (vault, file-io) use real temp directories, not mocks.
