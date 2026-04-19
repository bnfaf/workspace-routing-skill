# Workspace Routing Skill

`workspace-routing-skill` is a small open-source project for teams that use:

- one main workspace for the current primary task
- side git worktrees for parallel implementation tasks
- a shared planning/spec artifact that must not drift across workspaces

The project provides:

- a high-level workflow skill: `skills/workspace-routing/SKILL.md`
- a lightweight helper script: `scripts/task-worktree`
- an npm-installable CLI entrypoint
- reference docs for the workflow and common scenarios
- an integration guide for adapting the workflow to another repository

## Why

Many teams know how to use `git worktree`, but still lack a practical routing model for real development:

- when should a task stay in the main workspace?
- when should a new task move into a side worktree?
- when should a side task be promoted back into the main workspace?
- how do you prevent planning files from drifting across workspaces?

This project answers those questions with a simple operating model:

- main workspace = current primary task
- side worktrees = parallel implementation tasks
- shared planning artifacts = one source of truth across workspaces

## Install

### npm

Global install:

```bash
npm install -g workspace-routing-skill
```

Then use either command:

```bash
task-worktree status
workspace-routing-skill status
```

One-off use with `npx`:

```bash
npx workspace-routing-skill status
```

### Source checkout

If you prefer to use the script directly from source:

```bash
git clone git@github.com:bnfaf/workspace-routing-skill.git
cd workspace-routing-skill
scripts/task-worktree status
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

### 4. Read the workflow and integration docs

- [docs/worktree-workflow.md](./docs/worktree-workflow.md)
- [docs/integration.md](./docs/integration.md)

## Commands

```bash
task-worktree create <branch> [base]
task-worktree list
task-worktree status
task-worktree path <branch>
task-worktree promote <branch>
task-worktree remove <branch>
```

When installed via npm, `workspace-routing-skill` is available as an alias of `task-worktree`.

## Workflow Summary

1. Keep the current primary task in the main workspace.
2. Put parallel implementation work into side worktrees.
3. Resume existing side work in place instead of creating duplicate worktrees.
4. Promote a side task into the main workspace when it becomes the new primary task.
5. Keep planning/spec artifacts aligned across workspaces.

See [docs/worktree-workflow.md](./docs/worktree-workflow.md) for the full workflow.
See [docs/integration.md](./docs/integration.md) for repository integration guidance.

## Project Structure

```text
workspace-routing-skill/
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── SECURITY.md
├── package.json
├── docs/
│   ├── examples.md
│   ├── integration.md
│   └── worktree-workflow.md
├── scripts/
│   └── task-worktree
└── skills/
    └── workspace-routing/
        ├── agents/
        │   └── openai.yaml
        └── SKILL.md
```

## Skill Usage

The included skill lives at:

- [skills/workspace-routing/SKILL.md](./skills/workspace-routing/SKILL.md)
- [skills/workspace-routing/agents/openai.yaml](./skills/workspace-routing/agents/openai.yaml)

It is a high-level workflow skill. It does not replace `git worktree`; it decides where work should live and then uses the helper script to execute that decision.

## Notes

- The helper script assumes a project-local `.worktrees/` directory.
- The helper script depends on `git` and `bash` being available on the machine.
- The npm package is a thin wrapper around the shell script; it does not add a Node runtime dependency beyond what npm already requires.
- If your team uses a different planning system, replace “shared planning artifact” with your equivalent source of truth.

## Publish To npm

Suggested release flow:

```bash
npm login
npm version patch
npm publish
```

Before publishing, verify the package contents locally:

```bash
npm pack --dry-run
```
