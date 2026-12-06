/**
 * @fileoverview Tests for the env-aware CLI launcher in src/main.ts.
 * Env assertions compare lengths only and never print secret values.
 */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { describe, expect, test } from "bun:test";

// Resolve the repository root and load expected env values from .env.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { GITHUB_TOKEN = "" } = parseEnv(readFileSync(join(root, ".env"), "utf-8"));

/**
 * Run src/main.ts with the provided arguments.
 *
 * @param args - Arguments forwarded to the launcher.
 * @param extraEnv - Extra host env vars for the child process.
 * @returns Spawn result.
 */
const run = (args: string[], extraEnv: Record<string, string> = {}) =>
  spawnSync("bun", ["./src/main.ts", ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...extraEnv },
  });

describe("src/main.ts", () => {
  test("parseArgs preserves flags in command and args", () => {
    // Flags should be forwarded to the spawned command unchanged.
    const result = run(["node", "-p", "process.version"]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toMatch(/^v\d+/);
  });

  test("GITHUB_TOKEN from .env reaches the spawned command", () => {
    // Assert by length only so the token value is never printed.
    const result = run(["node", "-p", "process.env.GITHUB_TOKEN?.length ?? 0"]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(String(GITHUB_TOKEN.length));
  });

  test(".env overrides a host GITHUB_TOKEN", () => {
    // .env values should take precedence over host environment variables.
    const result = run(["node", "-p", "process.env.GITHUB_TOKEN?.length ?? 0"], {
      GITHUB_TOKEN: "host",
    });
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(String(GITHUB_TOKEN.length));
  });

  test("bun passthrough script forwards arguments", () => {
    // The package script should forward arguments through the launcher.
    const result = spawnSync("bun", ["run", "bun", "--", "--version"], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/^1\./);
  });

  test("propagates spawned command exit code", () => {
    // Non-zero child exit codes should be surfaced by the launcher.
    const result = run(["node", "-e", "process.exit(7)"]);
    expect(result.status).toBe(7);
  });
});
