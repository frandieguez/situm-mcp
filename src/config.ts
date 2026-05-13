import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const CONFIG_PATH = join(homedir(), ".config", "situm-mcp", "config.json");

interface Config {
  apiKey?: string;
}

export async function loadApiKey(): Promise<string | undefined> {
  try {
    const raw = await readFile(CONFIG_PATH, "utf-8");
    const config = JSON.parse(raw) as Config;
    return config.apiKey || undefined;
  } catch {
    return undefined;
  }
}

export async function saveApiKey(apiKey: string): Promise<void> {
  await mkdir(dirname(CONFIG_PATH), { recursive: true });
  await writeFile(CONFIG_PATH, JSON.stringify({ apiKey }, null, 2), "utf-8");
}
