# Workspace Routing Skill

`workspace-routing-skill` is a small open-source project for teams that use:

- one main workspace for the current primary task
- side git worktrees for parallel implementation tasks
- a shared planning/spec artifact that must not drift across workspaces

The project provides:

- a high-level workflow skill: `skills/workspace-routing/SKILL.md`
- a lightweight helper script: `scripts/task-worktree`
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

## Project Structure

```text
workspace-routing-skill/
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── SECURITY.md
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

## Quick Start

### 1. Inspect current routing

```bash
scripts/task-worktree status
```

### 2. Start a side task

```bash
scripts/task-worktree create feature/your-branch
cd "$(scripts/task-worktree path feature/your-branch)"
```

### 3. Promote a side task back into the main workspace

```bash
scripts/task-worktree promote feature/your-branch
```

### 4. Read the workflow and integration docs

- [docs/worktree-workflow.md](./docs/worktree-workflow.md)
- [docs/integration.md](./docs/integration.md)

## Commands

```bash
scripts/task-worktree create <branch> [base]
scripts/task-worktree list
scripts/task-worktree status
scripts/task-worktree path <branch>
scripts/task-worktree promote <branch>
scripts/task-worktree remove <branch>
```

## Workflow Summary

1. Keep the current primary task in the main workspace.
2. Put parallel implementation work into side worktrees.
3. Resume existing side work in place instead of creating duplicate worktrees.
4. Promote a side task into the main workspace when it becomes the new primary task.
5. Keep planning/spec artifacts aligned across workspaces.

See [docs/worktree-workflow.md](./docs/worktree-workflow.md) for the full workflow.
See [docs/integration.md](./docs/integration.md) for repository integration guidance.

## Skill Usage

The included skill lives at:

- [skills/workspace-routing/SKILL.md](./skills/workspace-routing/SKILL.md)
- [skills/workspace-routing/agents/openai.yaml](./skills/workspace-routing/agents/openai.yaml)

It is a high-level workflow skill. It does not replace `git worktree`; it decides where work should live and then uses the helper script to execute that decision.

## Notes

- The helper script assumes a project-local `.worktrees/` directory.
- The script is intentionally small and conservative.
- If your team uses a different planning system, replace “shared planning artifact” with your equivalent source of truth.

## Publishing To GitHub

The directory already contains the minimum pieces expected from a standalone public repository:

- `README.md`
- `LICENSE`
- `.gitignore`
- `CONTRIBUTING.md`
- `SECURITY.md`
- reusable script
- reusable skill
- basic skill UI metadata
- usage and integration docs

To publish it as its own repository:

1. copy or move `workspace-routing-skill/` into a standalone directory
2. initialize a git repository there
3. create the first commit
4. push to a new GitHub repository

Example:

```bash
cd workspace-routing-skill
git init
git add .
git commit -m "Introduce workspace routing skill and helper script"
```
