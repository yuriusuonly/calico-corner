/**
 * @fileoverview Tests for the env-aware CLI launcher in src/main.js.
 * Tests avoid relying on repository .env secret values.
 */

import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "bun:test";

// Resolve the repository root for spawning the launcher.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Run src/main.js with the provided arguments.
 *
 * @param {string[]} args - Arguments forwarded to the launcher.
 * @returns {import("node:child_process").SpawnSyncReturns<string>} Spawn result.
 */
const run = (args) =>
  spawnSync("bun", ["./src/main.js", ...args], {
    cwd: root,
    encoding: "utf8",
  });

describe("src/main.js", () => {
  test("parseArgs preserves flags in command and args", () => {
    // Flags should be forwarded to the spawned command unchanged.
    const result = run(["node", "-p", "process.version"]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toMatch(/^v\d+/);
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
