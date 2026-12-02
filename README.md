<img align="right" src="./.figma/calico-corner_logo_1024x1024.svg" alt="Calico Corner" width="64" height="64"/>

# Calico Corner

[![CI](https://img.shields.io/github/actions/workflow/status/yuriusuonly/calico-corner/ci.yml?label=CI)](https://github.com/yuriusuonly/calico-corner/actions/workflows/ci.yml)

Calico Corner is a café app designed for cat and coffee lovers ❤️

From idea to full design, implementation, and automation. Inspired by a Calico cat with the tricolor branding from the cat's furr coating; Orange, Black, and White. Those three shades carry the brand from the interface to the cup, keeping every touchpoint warm, playful, and unmistakably Calico.

<table>
  <tr>
    <td rowspan="2" width="33%" align="center" valign="middle">
      <img src="./.figma/calico-corner_prototype_1.png" width="100%" alt="Left Main Image" />
    </td>
    <td width="50%" align="center" valign="bottom">
      <img src="./.figma/calico-corner_prototype_2.png" width="100%" alt="Right Top Image" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="./.figma/calico-corner_prototype_3.png" width="100%" alt="Right Bottom Image" />
    </td>
  </tr>
</table>

## Setup

Get the local environment ready to run project scripts, tests, and OpenCode integrations.


### Prerequisites

| Requirement | Notes |
| --- | --- |
| [Bun](https://bun.sh) | Runtime and package runner used by project scripts |
| [OpenCode](https://opencode.ai) | Used for MCP integrations and agent workflows |
| `.env` | Local-only file; never commit secrets |

### Environment variables

Create a local `.env` file with the required keys. It is the single source of truth and overrides host environment variables when commands run through `src/main.js`.

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | GitHub MCP authentication |
| `GITHUB_REPOSITORY` | Repository identifier for GitHub workflows |

### Scripts

| Command | Purpose |
| --- | --- |
| `bun run bun -- <args>` | Run Bun commands through the env-aware wrapper |
| `bun run bun:test` | Run tests through the env-aware wrapper |
| `bun run gh -- <args>` | Run GitHub CLI commands through the env-aware wrapper |
| `bun run gh:secret:set` | Upload `.env` to GitHub repository secret `ENV` |
| `bun run git -- <args>` | Run Git commands through the env-aware wrapper |
| `bun run opencode` | Launch OpenCode through the env-aware wrapper |
| `bun run opencode:mcp:figma` | Authenticate the Figma MCP server with OpenCode |
| `bun run skills` | Run the skills CLI |

## Architecture

The repository keeps a small env-aware wrapper around Bun/OpenCode commands and stores MCP and skill configuration alongside project docs.


### Project layout

```text
.
├── .agents/skills/      # Installed Figma and GitHub workflow skills
├── .figma/              # Figma design prototypes and exports
├── .github/
│   └── workflows/
│       └── ci.yml       # CI workflow; runs bun run bun:test
├── src/
│   └── main.js          # Env-aware CLI launcher
├── test/
│   └── main.test.js     # Wrapper and script tests
├── .env                 # Local environment variables (ignored)
├── bunfig.toml          # Bun config; disables auto .env loading
├── CONTRIBUTING.md      # Contribution and documentation conventions
├── opencode.json        # OpenCode MCP configuration
├── package.json         # Project scripts
└── skills-lock.json     # Installed skill lockfile
```

## Flow

Commands run through `src/main.js`, which loads `.env`, applies it to the child process, and forwards arguments to the requested command.


```mermaid
flowchart LR
    A[Developer runs package script] --> B[src/main.js]
    B --> C[Load .env with parseEnv]
    C --> D[Parse CLI args]
    D --> E[Spawn command with merged env]
    E --> F[Bun / OpenCode / Skills CLI]
    F --> G[GitHub or Figma MCP when configured]
```

## Roadmap

Track planned work from design through implementation and operations.


- [x] Design prototype
  - Branding foundation
    - Color scheme
    - Typography
    - Responsive layout
- [ ] Code implementation
  - Platform support
    - Web
    - Android
    - iOS
- [ ] Automation & maintenance
  - DevOps
    - CI tests
    - Production deployment
    - Analytics monitoring
    - Data backup & restore

## Documentations

Project guides and conventions for working in this repository.

| Document | Purpose |
| --- | --- |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Contribution rules, commit conventions, documentation format, and formatting |
| [AGENTS.md](./AGENTS.md) | Compact agent guidance for commands, environment, testing, and MCP quirks |

## License

Licensed under the [Apache License 2.0](./LICENSE).

## References

External sources that informed the brand direction.


- Logo inspirations
  - Calico cat geometric logo — https://pin.it/iUno1B0WC
  - Japanese Kitsune mask — https://www.google.com/search?q=kitsune+mask
