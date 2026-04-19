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

## Can I change the `.worktrees` location?

Yes.

Set `WORKSPACE_ROUTING_WORKTREE_ROOT` to a different directory.

## Can I point the tool at a repository from somewhere else?

Yes.

Set `WORKSPACE_ROUTING_REPO_ROOT` before running the command.
