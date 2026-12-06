# Contributing

These are the rules and conventions for Calico Corner repository. Keep changes focused, stay consistent with the Figma design system, and run `bun run typescript` and `bun run bun:test` before opening a pull request (also `bun run playwright:test` for UI/E2E changes). The conventions below keep the history readable and the project easy to maintain.

## Commits

Every commit message uses one of these prefixes:

| Prefix | Use for |
| --- | --- |
| `(feature)` | A new capability or user-facing addition |
| `(chore)` | Maintenance, tooling, configuration, dependencies, or documentation |
| `(refactor)` | Code restructuring with no behavior change |
| `(fix)` | A bug fix |
| `(ui)` | Visual, layout, or brand asset changes

### Rules

- Use the exact lowercase prefix from the list above, followed by a space and a short imperative summary: `(feature) ...`.
- Write the summary in the imperative mood: "Add", "Fix", "Update".
- Keep each commit focused on one logical change. Stage files deliberately with `git add <path>` instead of `git add .`.
- If a body is needed, separate it from the subject with a blank line. Explain the why, not the what.
- Never commit `.env`, tokens, credentials, or generated/ignored files. `.env` is the single source of truth for secrets and stays local.

## Documentations

Use this structure for project documentation so files stay consistent and easy to scan.

```mermaid
flowchart TD
  Heading["# Heading"] --> Summary["Short summary / description"]
  Summary --> Content["Main content"]
```

### Conventions

| Format | Use when | Rule |
| --- | --- | --- |
| Tree | Listing files or directories | Show only the necessary paths; do not list every file or subdirectory at once. |
| Table | Showing key-value pairs or mappings | Use a table layout for options, scripts, environment variables, and similar mappings. |
| Mermaid | Showing flowcharts or diagrams | Use Mermaid syntax for flows, architecture, and other diagrams. |

## Formatting

Use consistent file formatting across the repository.

| Rule | Value |
| --- | --- |
| Indentation | 2 spaces |
| Trailing whitespace | Trim |
| Final newline | Insert |
| Line endings | LF |

## Comments

Add clear comments where they help explain intent, configuration, or non-obvious behavior.

| Area | Rule |
| --- | --- |
| Configs and code | Always include comments, including in configuration files and source code |
| JavaScript | Add JSDoc for functions/modules and inline comments for non-obvious logic |
| JSON | Expand objects for readability; keep empty objects empty (`{}`) |
