# Workspace Routing Skill

[![CI](https://github.com/bnfaf/workspace-routing-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/bnfaf/workspace-routing-skill/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

`workspace-routing-skill` is a small open-source project for teams that use:

- one main workspace for the current primary task
- side git worktrees for parallel implementation tasks
- a shared planning/spec artifact that must not drift across workspaces

The project provides:

- a human-facing CLI: `task-worktree`
- a planned npm entrypoint: `workspace-routing-skill`
- a high-level agent workflow skill: `skills/workspace-routing/SKILL.md`
- reference docs, examples, and integration guidance
- optional shared context directories that stay in one physical location across worktrees

## Why This Exists

A lot of `git worktree` advice stops at mechanics. Real teams still need answers to:

- when should work stay in the main workspace?
- when should a task move into a side worktree?
- when should a side task be promoted back into the main workspace?
- how do you keep planning files from drifting across workspaces?

This project packages a practical routing model instead of another low-level worktree cheatsheet.

It is especially useful when the current primary task is blocked on review, CI, agent execution, dependency wait, or external confirmation and you want to use that time to advance another implementation task safely.

## Operating Model

- main workspace = current primary task
- side worktrees = parallel implementation tasks
- shared planning artifacts = one source of truth across workspaces

## Install

### From source today

```bash
git clone git@github.com:bnfaf/workspace-routing-skill.git
cd workspace-routing-skill
./scripts/task-worktree status
```

### From npm after publish

The package metadata is ready, but the package is **not published yet**.

Once published, the install flow will be:

```bash
npm install -g workspace-routing-skill
```

Then use either command:

```bash
task-worktree status
workspace-routing-skill status
```

One-off use with `npx` will also work after publish:

```bash
npx workspace-routing-skill status
```

## Quick Start

### 1. Inspect current routing

```bash
task-worktree status
```

### 2. Start a side task

```bash
task-worktree create feature/your-branch
cd "$(task-worktree path feature/your-branch)"
```

### 3. Promote a side task back into the main workspace

```bash
task-worktree promote feature/your-branch
```

### 4. Remove a completed side worktree

```bash
task-worktree remove feature/your-branch
```

## CLI vs Skill

Use the CLI when a human is routing workspaces directly from the terminal.

Use the included skill when an agent needs to decide:

- whether work belongs in the main workspace or a side worktree
- whether an existing worktree should be resumed instead of duplicated
- whether a side task should be promoted back into the main workspace

The CLI executes the routing actions. The skill provides the decision policy.

## Commands

```bash
task-worktree create <branch> [base]
task-worktree list
task-worktree status
task-worktree path <branch>
task-worktree repair [--dir <path>] [--adopt=main|side]
task-worktree promote <branch>
task-worktree remove <branch>
```

## Configuration

The CLI supports lightweight configuration through environment variables:

```bash
export WORKSPACE_ROUTING_REPO_ROOT=/path/to/repo
export WORKSPACE_ROUTING_WORKTREE_ROOT=/path/to/repo/.worktrees
```

This keeps the default behavior simple while allowing repositories with custom directory layouts to adopt the tool.

To share context directories such as `OpenSPEC/` across the main workspace and side worktrees, add `.workspace-routing/config`:

```text
link_mode=auto

[shared_dirs]
- OpenSPEC
- .workspace-routing/shared-notes
```

Rules:

- only configured `shared_dirs` are shared
- all other code and implementation files remain isolated per worktree
- if main and side contents differ during first attach, rerun `create` with `--adopt=main` or `--adopt=side`
- shared directories are physically stored under `.workspace-routing/shared/`
- if a shared directory is detached or broken later, use `task-worktree repair`

## Cross-Platform Support

Current support target:

- macOS
- Linux
- WSL / Git Bash style environments with `bash` and `git`

The CLI is a Bash script, so it is not designed for a pure PowerShell-only environment.

If you need to point verification at a specific Bash executable, set `WORKSPACE_ROUTING_BASH`.

Shared directory link strategy defaults to:

- macOS / Linux: `symlink`
- Windows: `junction`

Override it in `.workspace-routing/config` with `link_mode=symlink` or `link_mode=junction`.

## Documentation

- [Workflow guide](./docs/worktree-workflow.md)
- [Integration guide](./docs/integration.md)
- [Examples](./docs/examples.md)
- [FAQ](./docs/faq.md)
- [Release guide](./docs/releasing.md)

## Project Structure

```text
workspace-routing-skill/
├── .github/
│   └── workflows/
│       └── ci.yml
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── SECURITY.md
├── package.json
├── docs/
│   ├── examples.md
│   ├── faq.md
│   ├── integration.md
│   ├── releasing.md
│   └── worktree-workflow.md
├── scripts/
│   └── task-worktree
└── skills/
    └── workspace-routing/
        ├── agents/
        │   └── openai.yaml
        └── SKILL.md
```

The repository also includes `scripts/verify-cli.js` for explicit Bash verification and `tests/task-worktree.test.js` for end-to-end CLI behavior checks.

## Publish To npm

The package is not published yet.

When you are ready to publish, follow [docs/releasing.md](./docs/releasing.md). The short version is:

```bash
npm run verify
npm run verify:release
npm config set registry https://registry.npmjs.org/
npm login
npm publish
```

## Notes

- The npm package is intentionally a thin wrapper around the shell script.
- The project does not require a private planning system; replace “shared planning artifact” with your own source of truth.
- If cross-platform requirements become stricter later, that is the point to consider a Node rewrite. Not before.
