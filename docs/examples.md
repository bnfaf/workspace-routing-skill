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

## Example 2: Side task becomes the new primary task

Task B was developed in a side worktree and is now the highest-priority task.

Recommended flow:

```bash
scripts/task-worktree status
scripts/task-worktree promote feature/task-b
```

Result:

- task B moves into the main workspace
- local worktree changes are preserved through the promote flow

## Example 3: Shared planning artifact

Task B already has a design/spec/tracking artifact created while working in a side worktree.

Correct behavior:

- continue using the same artifact after promotion
- do not create a second conflicting version in the main workspace

Wrong behavior:

- keep one copy in the side worktree and another edited version in the main workspace with different status
