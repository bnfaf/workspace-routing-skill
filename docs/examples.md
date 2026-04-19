# Examples

## Example 1: Main task is active, new task arrives

The team is actively building feature A in the main workspace. A new implementation task B appears.

Recommended flow:

```bash
scripts/task-worktree status
scripts/task-worktree create feature/task-b
cd "$(scripts/task-worktree path feature/task-b)"
```

Result:

- feature A stays stable in the main workspace
- task B gets isolated implementation context

## Example 2: Primary task is waiting, use the idle time

The main workspace task is waiting on review or agent execution. Another implementation task is ready.

Recommended flow:

```bash
scripts/task-worktree status
scripts/task-worktree create feature/task-c
cd "$(scripts/task-worktree path feature/task-c)"
```

Result:

- the waiting primary task keeps its current workspace intact
- the new task gets its own isolated implementation context

## Example 3: Side task becomes the new primary task

Task B was developed in a side worktree and is now the highest-priority task.

Recommended flow:

```bash
scripts/task-worktree status
scripts/task-worktree promote feature/task-b
```

Result:

- task B moves into the main workspace
- local worktree changes are preserved through the promote flow

## Example 4: Shared planning artifact

Task B already has a design/spec/tracking artifact created while working in a side worktree.

Correct behavior:

- continue using the same artifact after promotion
- do not create a second conflicting version in the main workspace

Wrong behavior:

- keep one copy in the side worktree and another edited version in the main workspace with different status

## Example 5: Shared `OpenSPEC` directory

The repository keeps `OpenSPEC/` shared across all task worktrees:

```text
link_mode=auto

[shared_dirs]
- OpenSPEC
```

Recommended flow:

```bash
scripts/task-worktree create feature/task-d
```

Result:

- `OpenSPEC/` in the main workspace and the new worktree both point to `.workspace-routing/shared/OpenSPEC`
- edits to `OpenSPEC/` are visible immediately from either workspace
- regular implementation code still stays isolated per worktree

## Example 6: Repair a detached shared directory

Someone replaced a shared directory with a normal directory inside a side worktree.

Recommended flow:

```bash
scripts/task-worktree repair --adopt=main
```

Result:

- the detached directory is reattached to the shared source
- if conflicting contents exist, the chosen side becomes the source of truth
- switching commands can continue safely afterward
