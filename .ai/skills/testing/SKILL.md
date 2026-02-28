---
name: testing
description: How to write and run unit tests for tools, utilities, and other modules in this project.
version: 1.0.0
license: MIT
compatibility:
  - Claude Code
  - Cursor
  - Codex
allowed-tools: Read Write Bash(npm:*)
---

# Testing

## Framework

This project uses **Vitest** with `@/` path alias resolution configured in `vitest.config.ts`.

## Running Tests

```bash
npm test            # single run
npm run test:watch  # watch mode
npm run test:coverage  # with coverage report
```

## Test Location

Tests are co-located next to the module they test:

```
src/utils/vault.ts        -> src/utils/vault.test.ts
src/tools/create-note.ts  -> src/tools/create-note.test.ts
```

## How to Write a Test

### Pure functions (utils without IO)

For modules like `frontmatter.ts`, `links.ts`, or `response.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { extractTags } from "./frontmatter";

describe("extractTags", () => {
  it("extracts tags from frontmatter array", () => {
    const tags = extractTags("", { tags: ["foo", "bar"] });
    expect(tags).toEqual(["foo", "bar"]);
  });
});
```

### Filesystem-dependent modules

For modules like `vault.ts` and `file-io.ts`, use real temp directories:

```typescript
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initVaultPath } from "@/constants/vault";

let vaultDir: string;

beforeEach(async () => {
  vaultDir = await mkdtemp(join(tmpdir(), "vault-test-"));
  initVaultPath(vaultDir);
});

afterEach(async () => {
  await rm(vaultDir, { recursive: true, force: true });
});
```

This pattern ensures each test gets an isolated vault directory that is cleaned up automatically.

### Mocking dependencies

Use `vi.mock()` when you need to isolate a module from its dependencies:

```typescript
import { vi } from "vitest";

vi.mock("@/utils/toon", () => ({
  toToon: (data: unknown) => JSON.stringify(data),
}));
```

Prefer real implementations over mocks when feasible. Only mock external serializers or services that are not under test.

## Critical Edge Cases to Cover

When writing tests, prioritize these scenarios:

- **Path traversal**: Ensure `resolveVaultPath()` rejects `../`, absolute paths, and sibling-prefix attacks.
- **Frontmatter parsing**: Test with no frontmatter, empty frontmatter, tags as string vs array, missing title.
- **Link extraction**: Test wiki-links with aliases (`[[target|alias]]`), anchors (`[[page#section]]`), and deduplication.
- **Patch mode**: `update_note` with `action=patch` only replaces the first occurrence (uses `String.replace`). Test with multiple matches.
- **File existence guards**: `create_note` rejects if file exists; `update_note` and `delete_note` reject if file is missing.

## Checklist for Adding Tests

- [ ] Test file is co-located: `module.test.ts` next to `module.ts`.
- [ ] Imports use `@/` aliases.
- [ ] Filesystem tests use `mkdtemp` + `initVaultPath`, not hardcoded paths.
- [ ] Temp directories are cleaned up in `afterEach`.
- [ ] Covers at least: happy path, invalid input, edge case.
- [ ] `npm test` passes.
