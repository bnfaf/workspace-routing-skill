---
name: workspace-routing
description: Use when deciding whether a task should stay in the main workspace, move into a side worktree, resume from an existing worktree, or be promoted back into the main workspace while keeping shared planning state aligned.
---

# Workspace Routing

## Overview

Use this skill to route real development work between the main workspace and side worktrees.

This is a workflow skill, not a low-level git skill. It decides where the task should live now and then uses the helper script to execute that decision.

Core model:

- main workspace = current primary task
- side worktrees = parallel implementation tasks
- shared planning state = one source of truth across workspaces
- shared context directories = explicit whitelist only; implementation code remains isolated

## When to Use

Use this skill when:

- a new implementation task arrives while the main workspace already has an active task
- the current main task is waiting on review, CI, dependency, rollout, agent execution, or external confirmation
- you need to continue a previously created side task
- you need to move a side-task branch back into the main workspace
- you need to decide where a shared planning/spec artifact should continue

Do not use this skill for:

- simple read-only questions that do not enter implementation
- one-off git questions unrelated to task routing
- branch cleanup after a task is already fully finished

## Decision Flow

Always start with:

```bash
scripts/task-worktree status
```

Then apply this order:

1. If the main workspace has no active primary task and the current task is ready for implementation, use the main workspace.
2. If the main workspace has an active primary task and a new implementation task appears, create or reuse a side worktree.
3. If the user wants to continue an existing side task, go to that worktree instead of creating a new one.
4. If the user wants a side task to become the new primary task, promote it back into the main workspace.
5. If a task is done, remove its worktree only when the directory is no longer needed.

## Standard Actions

### Start a side task

```bash
scripts/task-worktree create <branch>
cd "$(scripts/task-worktree path <branch>)"
```

### Resume an existing side task

```bash
scripts/task-worktree path <branch>
```

### Promote a side task into the main workspace

```bash
scripts/task-worktree promote <branch>
```

### Remove a finished side task

```bash
scripts/task-worktree remove <branch>
```

### Repair detached shared directories

```bash
scripts/task-worktree repair [--adopt=main|side]
```

## Shared Planning Rule

Keep one planning identity per task.

- do not create conflicting versions across workspaces
- continue the same planning artifact after promotion
- update planning state to match implementation reality
- only whitelist explicit shared context directories; do not treat normal code directories as shared state

## Output Contract

When using this skill, report:

1. which task is currently primary
2. where the current task should live now
3. which command was used or should be used next
4. whether shared planning state is already aligned

## Common Mistakes

- treating every new task as a new worktree, even when the main workspace is free
- interrupting the main workspace for a second implementation task instead of opening a side worktree
- manually doing `stash -> remove -> checkout -> pop` when `promote` already covers the standard case
- letting shared planning state drift across multiple workspaces
- removing a worktree before confirming its local changes are safe
