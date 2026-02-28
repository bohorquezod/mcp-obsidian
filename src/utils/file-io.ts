import { readFile, writeFile, unlink, access, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { resolveVaultPath } from "@/utils/vault";

export async function readFileContent(relativePath: string): Promise<string> {
  const absolute = resolveVaultPath(relativePath);
  return readFile(absolute, "utf-8");
}

export async function writeFileContent(
  relativePath: string,
  content: string,
): Promise<void> {
  const absolute = resolveVaultPath(relativePath);
  await mkdir(dirname(absolute), { recursive: true });
  await writeFile(absolute, content, "utf-8");
}

export async function deleteVaultFile(relativePath: string): Promise<void> {
  const absolute = resolveVaultPath(relativePath);
  await access(absolute);
  await unlink(absolute);
}

export async function fileExists(relativePath: string): Promise<boolean> {
  try {
    const absolute = resolveVaultPath(relativePath);
    await access(absolute);
    return true;
  } catch {
    return false;
  }
}
