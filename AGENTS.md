# Agents

Compact, repo-specific guidance for working in Calico Corner.

## Commands

- `bun run bun -- <args>` - Run Bun commands through `src/main.js` (env-aware wrapper).
- `bun run bun:test` - Run tests through the wrapper (`bunfig.toml`: `test/root = "./test"`, ignores `**/*.spec.js`).
- `bun run gh -- <args>` - Run GitHub CLI through the wrapper.
- `bun run gh:secret:set` - Upload `.env` to GitHub repository secret `ENV` through the wrapper.
- `bun run git -- <args>` - Run Git through the wrapper.
- `bun run opencode` - Launch OpenCode through the wrapper so `.env` is loaded.
- `bun run opencode:mcp:figma` - Authenticate Figma MCP via OpenCode OAuth flow.
- `bun run skills` - Run the skills CLI.

## Environment and wrapper

- `src/main.js` loads `.env` with `node:util` `parseEnv`, resolves from repo root, and spawns commands with `spawnSync`.
- `.env` is the single source of truth: its values override host env vars in the spawned child environment. Do not commit `.env` or secrets.
- Bun auto `.env` loading is disabled (`bunfig.toml` `env = false`); rely on `src/main.js` for env injection.
- Package scripts that need repo env should route through `src/main.js`.

## Testing

- `test/main.test.js` verifies wrapper behavior (arg forwarding, script passthrough, exit code propagation) without depending on repository `.env` secret values.
- CI restores `.env` from the `ENV` repository secret before running `bun run bun:test`; the wrapper also tolerates a missing `.env`.

## OpenCode / MCP

- `opencode.json` configures remote MCP servers: `github` uses `Authorization: Bearer {env:GITHUB_TOKEN}` (`oauth: false`); `figma` uses remote OAuth (no token header).
- Start/restart OpenCode with `bun run opencode` (or another wrapper-launched process with `.env` loaded) so `{env:GITHUB_TOKEN}` resolves. `opencode reload` does not refresh the service process environment.
- Figma MCP auth is browser-based/manual once; after auth, OpenCode can reuse stored credentials.

## Conventions

- Follow `CONTRIBUTING.md` (included via `opencode.json` `instructions`) for commit prefixes, documentation format, and repo rules.
