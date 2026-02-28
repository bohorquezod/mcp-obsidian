import { existsSync } from "node:fs";
import { resolve } from "node:path";

let vaultPath: string | undefined;

export function initVaultPath(pathArg: string): void {
  const resolved = resolve(pathArg);
  if (!existsSync(resolved)) {
    throw new Error(`Vault directory does not exist: ${resolved}`);
  }
  vaultPath = resolved;
}

export function getVaultPath(): string {
  if (!vaultPath) {
    throw new Error(
      "Vault path not initialized. Pass the vault path as a CLI argument.",
    );
  }
  return vaultPath;
}
