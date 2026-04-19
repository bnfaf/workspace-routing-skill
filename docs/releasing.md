# Releasing

## Current state

The project is package-ready but **not published yet**.

## Local verification

Run the local baseline verification first:

```bash
npm run verify
```

Then run the release-oriented package check:

```bash
npm run verify:release
```

If your machine has multiple Bash installations, set `WORKSPACE_ROUTING_BASH` so verification uses the correct one.

## Registry

Make sure you are targeting the public npm registry, not a company-internal mirror:

```bash
npm config get registry
npm config set registry https://registry.npmjs.org/
```

## Authentication

This machine must be logged in to npm before publishing:

```bash
npm whoami
npm login
```

## Versioning

Use standard npm versioning:

```bash
npm version patch
npm version minor
npm version major
```

## Publish

```bash
npm publish
```

## Post-publish smoke check

After publish, verify the public install path:

```bash
npx workspace-routing-skill help
```

Or install globally on a clean machine:

```bash
npm install -g workspace-routing-skill
task-worktree help
```
