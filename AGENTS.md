# Agents

Compact, repo-specific guidance for working in Calico Corner.

## Commands

- `bun run bun -- <args>` - Run Bun through `src/main.ts`, the env-aware wrapper.
- `bun run bun:install` - Install dependencies from `bun.lock` (`--frozen-lockfile`).
- `bun run bun:test` - Run Bun unit tests through the wrapper (`bunfig.toml`: root `test/`, ignores `**/*.spec.*`).
- `bun run playwright:test` - Run Playwright E2E tests (`test/app/*.spec.ts`, HTTPS via `URL_PORT_PROXY`).
- `bun run playwright:install:chromium` - Install Chromium for Playwright (with system deps).
- `bun run playwright:show-report` - Open the Playwright HTML report from `.playwright/reports`.
- `bun run playwright -- <args>` - Run Playwright CLI through the wrapper.
- `bun run typescript` - Type-check with `tsc` from `node_modules` using `tsconfig.json`.
- `bun run gh -- <args>` / `bun run git -- <args>` - Run GitHub CLI / Git through the wrapper.
- `bun run expo:install -- <packages>` - Install Expo-compatible packages.
- `bun run expo:start` / `bun run expo:export:web` / `bun run expo:serve:web` - Expo dev server on `URL_PORT`, web export, and web preview.
- `bun run eas -- <args>` - EAS CLI; local Android builds via `eas:build:local:android:{development,production}`, web deploy via `eas:deploy:web:production`.
- `bun run local-ssl-proxy` - HTTPS proxy on `URL_PORT_PROXY` targeting `URL_PORT`.
- `bun run gh:secret:set` - Upload `.env` as GitHub repository secret `ENV`.
- `bun run opencode` / `bun run opencode:mcp:figma` - Launch OpenCode / authenticate Figma MCP.
- `bun run opencode:mcp:lunacy` / `bun run opencode:mcp:playwright` - Start local Lunacy / Playwright MCP servers.
- `bun run skills` - Manage installed skills.

Bun is the package manager (`bun.lock`); there is no npm or yarn setup.

## Environment and wrapper

- `src/main.ts` is the CLI wrapper used by package scripts: it loads `.env` with `node:util` `parseEnv`, then `spawnSync`es the requested command from the repo root.
- The app entry is `expo-router/entry` (`package.json` `main`); all screens live directly in `src/app/` as self-contained files (hard-coded styles/data, no shared app layers yet).
- `.env` wins over host env vars for child processes, and a missing `.env` is tolerated. Never commit `.env` or secrets.
- Bun auto `.env` loading is disabled (`bunfig.toml` `[env] file = false`); route env-dependent scripts through the wrapper.
- GitHub rejects secret names starting with `GITHUB_`, so `gh:secret:set` stores the whole `.env` file as one secret named `ENV`.
- Expo Metro inlines `EXPO_PUBLIC_*` values from the single `.env` into the client bundle; no Babel plugin is needed. Screens swap implementations inline with Metro's `__DEV__` flag.

## Testing and CI

- Repo sources are TypeScript (`src/`). Unit tests are Bun tests (`test/main.test.ts`, `*.test.*`); E2E tests are Playwright (`test/app/*.spec.ts`, `*.spec.*`, config `playwright.config.ts`).
- `test/main.test.ts` reads the real `.env` at module load and asserts `GITHUB_TOKEN` by length only; never print secret values.
- Playwright runs over HTTPS (`https://localhost:${URL_PORT_PROXY}`) and reuses/starts Expo + `local-ssl-proxy`; generated output goes to `.playwright/` (ignored).
- `.env` must exist locally with `GITHUB_TOKEN`; CI restores it from the `ENV` repository secret.
- `.github/workflows/ci.yml` runs on pushes to `main`, in order: `bun:install` -> `typescript` -> `bun:test` -> `playwright:install:chromium` -> `playwright:test`.

## OpenCode / MCP

- `opencode.json`: `github` MCP uses `Authorization: Bearer {env:GITHUB_TOKEN}` (`oauth: false`); `figma` uses remote OAuth (no token header); `expo` uses `Authorization: Bearer {env:EXPO_TOKEN}` (`oauth: false`); `lunacy` and `playwright` are local stdio servers started via `bun run opencode:mcp:lunacy` / `bun run opencode:mcp:playwright`.
- Start OpenCode via `bun run opencode` so `{env:GITHUB_TOKEN}` / `{env:EXPO_TOKEN}` resolve; `opencode reload` does not refresh the service process environment.
- `.opencode/agents/` holds `00_orchestrator` (primary) plus `01_researcher` through `05_reviewer` subagents.

## Before committing

- Always run `bun run typescript` and `bun run bun:test`, and verify they pass.
- Update documentation (`README.md`, `AGENTS.md`, `DESIGN.md`, `CONTRIBUTING.md`) when code/config changes make them stale.
- Review the staged diff (`git diff --cached`) before committing.

## Conventions

- Follow `CONTRIBUTING.md` and `DESIGN.md` (loaded via `opencode.json` `instructions`): commit prefixes, documentation format, design tokens, 2-space indentation, LF endings.
- `.agents/skills/` is third-party installed content tracked by `skills-lock.json`; do not rename or reformat its files.
