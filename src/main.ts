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

  // Merge host and .env values; .env wins for child processes.
  const childEnv = { ...env, ...envVars };

  // Parse CLI arguments while preserving flags and positionals for forwarding.
  const rawArgs = argv.slice(2);
  const { tokens } = parseArgs({
    args: rawArgs,
    allowPositionals: true,
    strict: false,
    tokens: true,
  });
  // Forward the original argument text: parseArgs splits short groups like `-mcp`
  // into `-m`, `-c`, `-p`, but each group shares one index, so dedupe by index.
  const seen = new Set<number>();
  const [command = "", ...args] = tokens.flatMap((token) => {
    if (token.kind === "option-terminator" || seen.has(token.index)) return [];
    seen.add(token.index);
    return [rawArgs[token.index] ?? ""];
  });

  // expo start takes its port as a flag, so supply it from .env when omitted.
  if (args.includes("expo") && args.includes("start") && !args.includes("--port") && childEnv.URL_PORT) {
    args.push("--port", childEnv.URL_PORT);
  }

  // local-ssl-proxy takes its ports as flags, so supply them from .env when omitted.
  if (args.includes("local-ssl-proxy")) {
    if (!args.includes("--source") && childEnv.URL_PORT_PROXY) args.push("--source", childEnv.URL_PORT_PROXY);
    if (!args.includes("--target") && childEnv.URL_PORT) args.push("--target", childEnv.URL_PORT);
  }

  // Spawn the requested command with repo env values taking precedence.
  const result = command
    ? spawnSync(command, args, {
        stdio: "inherit",
        cwd: root,
        env: childEnv,
      })
    : null;

  // Propagate the child process exit status.
  process.exitCode = result?.status ?? 1;
})();
