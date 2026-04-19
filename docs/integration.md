# Integration Guide

## What You Need

This project assumes:

- a git repository
- `git worktree` available locally
- one main workspace used for the current primary task
- optional planning/spec artifacts that should not drift across workspaces

You do not need OpenSpec specifically. Any shared planning source of truth works.

## Recommended Repository Layout

```text
your-repo/
├── .worktrees/
├── scripts/
│   └── task-worktree
└── skills/
    └── workspace-routing/
        └── SKILL.md
```

## Installation

### Option 1: Copy into an existing repository

Copy these paths into your repo:

- `scripts/task-worktree`
- `skills/workspace-routing/SKILL.md`

Optionally copy:

- `docs/worktree-workflow.md`
- `docs/examples.md`

Also ensure `.worktrees/` is ignored in your repo-level `.gitignore`.

### Option 2: Use as a reference project

Keep this repository separate and adapt:

- naming conventions for branches
- your planning/spec system terminology
- any repository-specific safety checks

## Suggested Team Convention

Use a small shared state note if your team often changes primary task ownership:

- current primary branch
- current primary task
- active side tasks
- corresponding planning/spec identifiers

This can be kept in a local note, a planning file, or another project-specific tracking surface.

## Safety Notes

- `promote` is designed for the common case where the side task should become the new primary task.
- If the main workspace already has unrelated uncommitted changes, review the workspace before promotion.
- If your repository has stricter rules for branch switching, wrap `task-worktree` with your own policy checks.
