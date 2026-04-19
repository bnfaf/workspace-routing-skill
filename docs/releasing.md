# Releasing

## Local verification

Run the local verification bundle before publishing:

```bash
npm run verify
npm pack --dry-run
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
npm login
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
