# Contributing

## Scope

This project is intentionally small.

Contributions should preserve that goal:

- keep the workflow high-level and practical
- keep the helper script conservative
- avoid binding the project to a single planning system
- prefer documentation clarity over framework complexity

## Good Contributions

- improve the workflow docs
- improve the safety of `scripts/task-worktree`
- add portable examples
- improve skill wording and trigger conditions
- fix bugs in the helper script

## Avoid

- adding repository-specific assumptions
- coupling the project to one internal workflow framework
- turning the helper script into a large orchestration system
- adding features that require a database, daemon, or external service

## Change Guidelines

1. Keep diffs small and reviewable.
2. Update docs when workflow behavior changes.
3. Keep the skill and script aligned.
4. Preserve the distinction between:
   - routing logic
   - git/worktree mechanics
   - planning-state conventions

## Verification

Before opening a PR, run:

```bash
bash -n scripts/task-worktree
scripts/task-worktree help
```
