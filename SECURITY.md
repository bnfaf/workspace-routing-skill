# Security Policy

## Scope

This project is a local workflow helper. It does not ship a network service.

The main risk areas are:

- accidental branch/worktree switching with uncommitted changes
- destructive local git operations
- repository-specific assumptions encoded as generic workflow rules

## Reporting

If you find a risky behavior in the script or workflow:

1. describe the repository state
2. describe the command sequence
3. describe the unsafe outcome
4. suggest the expected safe behavior

## Principles

- prefer conservative failure over unsafe automation
- avoid destructive defaults
- keep migration steps explicit
