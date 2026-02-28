import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { initVaultPath } from "@/constants/vault";
import {
  readFileContent,
  writeFileContent,
  deleteVaultFile,
  fileExists,
} from "./file-io";

let vaultDir: string;

beforeEach(async () => {
  vaultDir = await mkdtemp(join(tmpdir(), "fileio-test-"));
  initVaultPath(vaultDir);
});

afterEach(async () => {
  await rm(vaultDir, { recursive: true, force: true });
});

describe("readFileContent", () => {
  it("reads file content as utf-8", async () => {
    await writeFile(join(vaultDir, "note.md"), "Hello world");
    const content = await readFileContent("note.md");
    expect(content).toBe("Hello world");
  });

  it("throws on non-existent file", async () => {
    await expect(readFileContent("missing.md")).rejects.toThrow();
  });
});

describe("writeFileContent", () => {
  it("creates file and intermediate directories", async () => {
    await writeFileContent("deep/nested/note.md", "content");
    const content = await readFileContent("deep/nested/note.md");
    expect(content).toBe("content");
  });

  it("overwrites existing file", async () => {
    await writeFileContent("note.md", "first");
    await writeFileContent("note.md", "second");
    expect(await readFileContent("note.md")).toBe("second");
  });
});

describe("deleteVaultFile", () => {
  it("deletes an existing file", async () => {
    await writeFile(join(vaultDir, "doomed.md"), "bye");
    await deleteVaultFile("doomed.md");
    expect(existsSync(join(vaultDir, "doomed.md"))).toBe(false);
  });

  it("throws when file does not exist", async () => {
    await expect(deleteVaultFile("nope.md")).rejects.toThrow();
  });
});

describe("fileExists", () => {
  it("returns true for existing file", async () => {
    await writeFile(join(vaultDir, "exists.md"), "");
    expect(await fileExists("exists.md")).toBe(true);
  });

  it("returns false for missing file", async () => {
    expect(await fileExists("ghost.md")).toBe(false);
  });
});
