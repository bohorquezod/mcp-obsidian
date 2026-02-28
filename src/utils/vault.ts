import { resolve, relative, normalize } from "node:path";
import { readdir } from "node:fs/promises";
import { getVaultPath } from "@/constants/vault";

export function resolveVaultPath(relativePath: string): string {
  const vault = getVaultPath();
  const resolved = resolve(vault, normalize(relativePath));

  if (!resolved.startsWith(vault)) {
    throw new Error(`Path traversal detected: ${relativePath}`);
  }

  return resolved;
}

export function toRelativePath(absolutePath: string): string {
  return relative(getVaultPath(), absolutePath);
}

export async function* walkVaultFiles(
  subdir?: string,
): AsyncGenerator<string> {
  const root = subdir ? resolveVaultPath(subdir) : getVaultPath();

  async function* walk(dir: string): AsyncGenerator<string> {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = resolve(dir, entry.name);
      if (entry.isDirectory()) {
        yield* walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        yield relative(getVaultPath(), full);
      }
    }
  }

  yield* walk(root);
}
