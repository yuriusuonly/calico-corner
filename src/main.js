#!/usr/bin/env bun

/**
 * @fileoverview Env-aware CLI launcher for Calico Corner.
 * Loads .env from the repository root, merges it over the host environment,
 * and forwards CLI arguments to the requested command.
 */

import { chdir, argv, env } from "node:process";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, parseEnv } from "node:util";

(async () => {
  // Resolve the repository root relative to this file.
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  chdir(root);

  // Read .env explicitly when present; bunfig.toml disables Bun's automatic env loading.
  const envPath = join(root, ".env");
  const envVars = existsSync(envPath) ? parseEnv(readFileSync(envPath, "utf-8")) : {};

  // Parse CLI arguments while preserving flags and positionals for forwarding.
  const { tokens } = parseArgs({
    args: argv.slice(2),
    allowPositionals: true,
    strict: false,
    tokens: true,
  });
  const [command, ...args] = tokens.map((token) => token.kind === "positional" ? token.value : token.rawName);

  // Spawn the requested command with repo env values taking precedence.
  const result = spawnSync(command, args, {
    stdio: "inherit",
    cwd: root,
    env: {
      ...env,
      ...envVars
    }
  });

  // Propagate the child process exit status.
  process.exitCode = result.status ?? 1;
})();
