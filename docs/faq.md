# FAQ

## Why not just use `git worktree` directly?

You can. This project is not trying to replace `git worktree`.

It adds a routing model on top:

- keep the primary task in the main workspace
- send parallel work into side worktrees
- promote a side task back when priorities change

That decision layer is what many teams are missing.

## Is this only for AI agents?

No.

The workflow is useful for humans even without an agent runtime. The skill exists because agent tools also need the same routing policy.

## Why is the CLI written in Bash instead of Node?

Because the job is small and already depends on `git`.

A Node rewrite would add packaging weight without improving the core workflow yet.

## Does this work on Windows?

It works best in environments that provide `bash` and `git`, such as WSL or Git Bash. It is not currently targeted at pure PowerShell environments.

If your machine has multiple Bash executables, set `WORKSPACE_ROUTING_BASH` before running `npm run verify`.

## Can I change the `.worktrees` location?

Yes.

Set `WORKSPACE_ROUTING_WORKTREE_ROOT` to a different directory.

## Can I point the tool at a repository from somewhere else?

Yes.

Set `WORKSPACE_ROUTING_REPO_ROOT` before running the command.

## What should go into `shared_dirs`?

Use `shared_dirs` only for shared context such as `OpenSPEC`, notes, task tracking, or local planning artifacts.

Do not use it for normal implementation code, dependencies, or build output. Only configured directories are shared; everything else stays isolated per worktree.

## What happens if main and side shared directory contents differ?

`create` will refuse to guess.

Rerun with either:

```bash
scripts/task-worktree create feature/your-branch --adopt=main
```

or:

```bash
scripts/task-worktree create feature/your-branch --adopt=side
```

## What if a shared directory gets detached later?

Run:

```bash
scripts/task-worktree repair
```

If multiple workspaces now disagree on contents, rerun with `--adopt=main` or `--adopt=side`.
