import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtemp, writeFile, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initVaultPath } from "@/constants/vault";
import { resolveVaultPath, toRelativePath, walkVaultFiles } from "./vault";

let vaultDir: string;

beforeEach(async () => {
  vaultDir = await mkdtemp(join(tmpdir(), "vault-test-"));
  initVaultPath(vaultDir);
});

afterEach(async () => {
  await rm(vaultDir, { recursive: true, force: true });
});

describe("resolveVaultPath", () => {
  it("resolves a relative path within the vault", () => {
    const resolved = resolveVaultPath("notes/hello.md");
    expect(resolved).toBe(join(vaultDir, "notes/hello.md"));
  });

  it("throws on path traversal attempt", () => {
    expect(() => resolveVaultPath("../../etc/passwd")).toThrow(
      "Path traversal detected",
    );
  });

  it("throws on absolute path outside vault", () => {
    expect(() => resolveVaultPath("/tmp/evil.md")).toThrow(
      "Path traversal detected",
    );
  });
});

describe("toRelativePath", () => {
  it("converts absolute vault path to relative", () => {
    const abs = join(vaultDir, "sub/file.md");
    expect(toRelativePath(abs)).toBe("sub/file.md");
  });
});

describe("walkVaultFiles", () => {
  it("yields only .md files recursively", async () => {
    await mkdir(join(vaultDir, "sub"), { recursive: true });
    await writeFile(join(vaultDir, "root.md"), "# Root");
    await writeFile(join(vaultDir, "ignore.txt"), "text");
    await writeFile(join(vaultDir, "sub/nested.md"), "# Nested");

    const files: string[] = [];
    for await (const f of walkVaultFiles()) files.push(f);

    expect(files).toContain("root.md");
    expect(files).toContain(join("sub", "nested.md"));
    expect(files).not.toContain("ignore.txt");
  });

  it("scopes to subdirectory when provided", async () => {
    await mkdir(join(vaultDir, "a"), { recursive: true });
    await mkdir(join(vaultDir, "b"), { recursive: true });
    await writeFile(join(vaultDir, "a/one.md"), "");
    await writeFile(join(vaultDir, "b/two.md"), "");

    const files: string[] = [];
    for await (const f of walkVaultFiles("a")) files.push(f);

    expect(files).toContain(join("a", "one.md"));
    expect(files).not.toContain(join("b", "two.md"));
  });

  it("returns empty for empty directory", async () => {
    const files: string[] = [];
    for await (const f of walkVaultFiles()) files.push(f);
    expect(files).toEqual([]);
  });
});
