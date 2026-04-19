# Main Workspace And Side Worktree Workflow

## Goal

Use the main workspace for the current primary task and side worktrees for parallel implementation work.

This reduces branch-switching churn while preserving a stable home for the task that matters most right now.

## Core Model

- Main workspace = current primary task
- Side worktrees = parallel implementation tasks
- Shared planning artifact = one source of truth across workspaces

## Decision Guide

| Situation | Recommended location | Reason |
| --- | --- | --- |
| No active primary task and a task is ready for implementation | Main workspace | Lowest switching cost |
| Main workspace already has an active primary task | Side worktree | Protect main-task context |
| Main workspace is waiting on review, CI, agent execution, dependency, or rollout | Side worktree | Use waiting time without disturbing the primary task |
| Need to continue an existing parallel task | Existing side worktree | Reuse existing context |
| A side task becomes the new primary task | Promote back to main workspace | Re-center the main workspace |
| Task is read-only or just review/exploration | Current correct workspace | No migration needed |

## Standard Flows

### A. Start a new primary task

Use the main workspace when it is not already occupied by another active primary task.

### B. Start a side task

```bash
scripts/task-worktree status
scripts/task-worktree create <branch>
cd "$(scripts/task-worktree path <branch>)"
```

### C. Resume an existing side task

```bash
scripts/task-worktree status
cd "$(scripts/task-worktree path <branch>)"
```

### D. Promote a side task into the main workspace

```bash
scripts/task-worktree status
scripts/task-worktree promote <branch>
```

`promote` handles the common sequence:

1. stash side-worktree changes if needed
2. remove the side worktree
3. checkout the branch in the main workspace
4. restore stashed changes if needed

### E. Remove a finished side task

```bash
scripts/task-worktree remove <branch>
```

## Shared Planning Artifact Rule

Do not maintain conflicting versions of the same planning/spec artifact across multiple workspaces.

Rules:

- one task should keep one planning identity
- moving between main workspace and side worktree must not fork planning state
- update planning status to match implementation reality before claiming completion

When a directory is configured under `.workspace-routing/config` as a shared directory, it is physically shared across worktrees and should be treated as shared context rather than isolated implementation code.

## Operational Principles

- Do not interrupt the main workspace for every new task.
- Do not create a new worktree when an existing one already holds the task.
- Do not manually run a fragile migration sequence if `promote` already covers the standard case.
- Do not remove a side worktree before confirming its changes are safe.
- Do not add normal source-code directories to `shared_dirs`; only share context directories.
- If a shared directory becomes detached, repair it before running `promote` or `remove`.
