#!/usr/bin/env node
import { parseArgs, parseEnv } from 'node:util';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// src/main.js -> project root
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);

const argv = process.argv.slice(2);

const { tokens } = parseArgs({
  args: argv,
  options: {},
  allowPositionals: true,
  strict: false,
  tokens: true,
});

// Everything from the first positional on belongs to the child command.
const firstPositional = tokens.find((token) => token.kind === 'positional');
const commandIndex = firstPositional ? firstPositional.index : argv.length;
const [command, ...commandArgs] = argv.slice(commandIndex);

if (!command) process.exit(1);

const env = {
  ...parseEnv(readFileSync(join(root, '.env'), 'utf8')),
  ...process.env,
};

// Conditionally inject Shopify theme flags from env (keeps scripts free of env definitions).
const isShopifyThemeDev =
  (command.endsWith("shopify") || commandArgs.includes("@shopify/cli")) &&
  commandArgs.some((arg, i) => arg === "theme" && commandArgs[i + 1] === "dev");

const extraArgs = [];
if (isShopifyThemeDev) {
  const hasFlag = (flag) =>
    commandArgs.some((arg) => arg === flag || arg.startsWith(`${flag}=`));
  if (env.SHOPIFY_STORE_DOMAIN && !hasFlag("--store"))
    extraArgs.push("--store", env.SHOPIFY_STORE_DOMAIN);
  if (env.SHOPIFY_STORE_PASSWORD && !hasFlag("--store-password"))
    extraArgs.push("--store-password", env.SHOPIFY_STORE_PASSWORD);
}

const result = spawnSync(command, [...commandArgs, ...extraArgs], {
  stdio: 'inherit',
  env,
  cwd: root,
});

// Re-raise the child's terminating signal so the parent dies the same way.
if (result.signal) process.kill(process.pid, result.signal);

process.exit(result.status ?? 1);
