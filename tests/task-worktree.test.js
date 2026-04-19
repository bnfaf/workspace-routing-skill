const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const projectRoot = path.resolve(__dirname, "..");
const scriptPath = path.join(projectRoot, "scripts", "task-worktree");
const gitBin = process.platform === "win32" ? "git.exe" : "git";
const bashBin = resolveBash();

function resolveBash() {
  if (process.platform !== "win32") {
    return process.env.BASH || "bash";
  }

  const candidates = [
    process.env.WORKSPACE_ROUTING_BASH,
    process.env.GIT_BASH,
    "D:\\software\\Git\\bin\\bash.exe",
    "D:\\software\\Git\\usr\\bin\\bash.exe",
    "C:\\Program Files\\Git\\bin\\bash.exe",
    "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
    "bash.exe",
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      execFileSync(candidate, ["--version"], { stdio: "ignore" });
      return candidate;
    } catch {
      // Try the next candidate.
    }
  }

  throw new Error("Could not locate a working bash executable for tests.");
}

function runGit(cwd, args, options = {}) {
  return execFileSync(gitBin, args, {
    cwd,
    encoding: "utf8",
    ...options,
  });
}

function initRepo() {
  const repoRoot = fs.mkdtempSync(path.join(os.tmpdir(), "task-worktree-"));
  runGit(repoRoot, ["init", "-b", "main"]);
  runGit(repoRoot, ["config", "user.name", "Test User"]);
  runGit(repoRoot, ["config", "user.email", "test@example.com"]);
  fs.writeFileSync(path.join(repoRoot, "README.md"), "# temp repo\n");
  runGit(repoRoot, ["add", "README.md"]);
  runGit(repoRoot, ["commit", "-m", "Initial commit"]);
  return repoRoot;
}

function runScript(repoRoot, args, options = {}) {
  const worktreeRoot = path.join(repoRoot, ".worktrees");
  const env = {
    ...process.env,
    WORKSPACE_ROUTING_REPO_ROOT: repoRoot,
    WORKSPACE_ROUTING_WORKTREE_ROOT: worktreeRoot,
    ...(options.env || {}),
  };

  return execFileSync(bashBin, [scriptPath, ...args], {
    cwd: repoRoot,
    encoding: "utf8",
    env,
    ...options,
  });
}

function runCase(name, fn) {
  try {
    fn();
    process.stdout.write(`PASS ${name}\n`);
  } catch (error) {
    process.stderr.write(`FAIL ${name}\n`);
    process.stderr.write(`${error.stack}\n`);
    process.exitCode = 1;
  }
}

function normalizeCliPath(value) {
  return path.normalize(value.trim());
}

function writeConfig(repoRoot, content) {
  const routingDir = path.join(repoRoot, ".workspace-routing");
  fs.mkdirSync(routingDir, { recursive: true });
  fs.writeFileSync(path.join(routingDir, "config"), content);
}

runCase("create/path/list/remove manage a side worktree under the configured root", () => {
  const repoRoot = initRepo();
  const worktreePath = path.join(repoRoot, ".worktrees", "feature", "alpha");

  const createdPath = normalizeCliPath(runScript(repoRoot, ["create", "feature/alpha"]));
  assert.equal(createdPath, path.normalize(worktreePath));
  assert.equal(
    normalizeCliPath(runScript(repoRoot, ["path", "feature/alpha"])),
    path.normalize(worktreePath),
  );

  const listed = runScript(repoRoot, ["list"]);
  assert.match(listed, /feature\/alpha/);

  const status = runScript(repoRoot, ["status"]);
  assert.match(status, /Main workspace:/);
  assert.match(status, /Tracked worktrees:/);
  assert.match(status, /feature\/alpha/);

  const removed = runScript(repoRoot, ["remove", "feature/alpha"]);
  assert.match(removed, /Removed /);
  assert.equal(fs.existsSync(worktreePath), false);
});

runCase("promote restores side-worktree changes into the main workspace", () => {
  const repoRoot = initRepo();
  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/promote"]));
  const sideFile = path.join(worktreePath, "feature.txt");

  fs.writeFileSync(sideFile, "from side worktree\n");

  const output = runScript(repoRoot, ["promote", "feature/promote"]);
  assert.match(output, /Promoted feature\/promote into main workspace/);
  assert.equal(runGit(repoRoot, ["branch", "--show-current"]).trim(), "feature/promote");
  assert.equal(
    fs.readFileSync(path.join(repoRoot, "feature.txt"), "utf8").replace(/\r\n/g, "\n"),
    "from side worktree\n",
  );
  assert.equal(fs.existsSync(worktreePath), false);
});

runCase("promote refuses to switch when the main workspace has uncommitted changes", () => {
  const repoRoot = initRepo();
  runScript(repoRoot, ["create", "feature/blocked"]);
  fs.writeFileSync(path.join(repoRoot, "main-only.txt"), "dirty main workspace\n");

  assert.throws(
    () => runScript(repoRoot, ["promote", "feature/blocked"], { stdio: "pipe" }),
    (error) => {
      const stderr = error.stderr || "";
      assert.match(stderr, /main workspace has uncommitted changes/i);
      return true;
    },
  );
});

runCase("create attaches configured shared directories to a single shared source", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");

  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/shared"]));
  const sharedSource = path.join(repoRoot, ".workspace-routing", "shared", "OpenSPEC");
  const mainSpec = path.join(repoRoot, "OpenSPEC", "spec.md");
  const sideSpec = path.join(worktreePath, "OpenSPEC", "spec.md");

  assert.equal(fs.readFileSync(path.join(sharedSource, "spec.md"), "utf8"), "shared spec\n");
  assert.equal(fs.readFileSync(mainSpec, "utf8"), "shared spec\n");
  assert.equal(fs.readFileSync(sideSpec, "utf8"), "shared spec\n");

  fs.writeFileSync(mainSpec, "updated from main\n");
  assert.equal(fs.readFileSync(sideSpec, "utf8"), "updated from main\n");

  fs.writeFileSync(sideSpec, "updated from side\n");
  assert.equal(fs.readFileSync(mainSpec, "utf8"), "updated from side\n");
});

runCase("status reports configured shared directories and their shared source", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");
  runScript(repoRoot, ["create", "feature/status-shared"]);

  const status = runScript(repoRoot, ["status"]);
  assert.match(status, /Shared directories:/);
  assert.match(status, /OpenSPEC/);
  assert.match(status, /\.workspace-routing[\/\\]shared[\/\\]OpenSPEC/);
  assert.match(status, /shared/);
});

runCase("create requires --adopt when main and side shared directory contents differ", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "from commit\n");
  runGit(repoRoot, ["add", "OpenSPEC/spec.md"]);
  runGit(repoRoot, ["commit", "-m", "Add OpenSPEC seed"]);
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "from main working tree\n");

  assert.throws(
    () => runScript(repoRoot, ["create", "feature/adopt-conflict"], { stdio: "pipe" }),
    (error) => {
      const stderr = error.stderr || "";
      assert.match(stderr, /--adopt=main or --adopt=side/);
      return true;
    },
  );

  const worktreePath = normalizeCliPath(
    runScript(repoRoot, ["create", "feature/adopt-conflict", "--adopt=main"]),
  );
  const mainSpec = path.join(repoRoot, "OpenSPEC", "spec.md");
  const sideSpec = path.join(worktreePath, "OpenSPEC", "spec.md");

  assert.equal(fs.readFileSync(mainSpec, "utf8"), "from main working tree\n");
  assert.equal(fs.readFileSync(sideSpec, "utf8"), "from main working tree\n");
});

runCase("remove refuses when a configured shared directory is detached in the worktree", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");
  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/detached-remove"]));
  const detachedDir = path.join(worktreePath, "OpenSPEC");

  fs.rmSync(detachedDir, { recursive: true, force: true });
  fs.mkdirSync(detachedDir, { recursive: true });
  fs.writeFileSync(path.join(detachedDir, "local-only.md"), "detached\n");

  assert.throws(
    () => runScript(repoRoot, ["remove", "feature/detached-remove"], { stdio: "pipe" }),
    (error) => {
      const stderr = error.stderr || "";
      assert.match(stderr, /shared directory 'OpenSPEC' is detached/i);
      return true;
    },
  );
});

runCase("promote refuses when a configured shared directory is detached in the worktree", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");
  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/detached-promote"]));
  const detachedDir = path.join(worktreePath, "OpenSPEC");

  fs.rmSync(detachedDir, { recursive: true, force: true });
  fs.mkdirSync(detachedDir, { recursive: true });
  fs.writeFileSync(path.join(detachedDir, "local-only.md"), "detached\n");

  assert.throws(
    () => runScript(repoRoot, ["promote", "feature/detached-promote"], { stdio: "pipe" }),
    (error) => {
      const stderr = error.stderr || "";
      assert.match(stderr, /shared directory 'OpenSPEC' is detached/i);
      return true;
    },
  );
});

runCase("create attaches multiple shared directories to shared sources", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    [
      "link_mode=auto",
      "",
      "[shared_dirs]",
      "- OpenSPEC",
      "- .workspace-routing/shared-notes",
      "",
    ].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.mkdirSync(path.join(repoRoot, ".workspace-routing", "shared-notes"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");
  fs.writeFileSync(
    path.join(repoRoot, ".workspace-routing", "shared-notes", "notes.md"),
    "shared notes\n",
  );

  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/multi-shared"]));
  const sideSpec = path.join(worktreePath, "OpenSPEC", "spec.md");
  const sideNotes = path.join(worktreePath, ".workspace-routing", "shared-notes", "notes.md");

  assert.equal(fs.readFileSync(sideSpec, "utf8"), "shared spec\n");
  assert.equal(fs.readFileSync(sideNotes, "utf8"), "shared notes\n");

  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "main update\n");
  fs.writeFileSync(path.join(repoRoot, ".workspace-routing", "shared-notes", "notes.md"), "main notes\n");
  assert.equal(fs.readFileSync(sideSpec, "utf8"), "main update\n");
  assert.equal(fs.readFileSync(sideNotes, "utf8"), "main notes\n");
});

runCase("repair restores a detached shared directory from the main workspace", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");
  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/repair-main"]));
  const detachedDir = path.join(worktreePath, "OpenSPEC");

  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "main repair source\n");
  fs.rmSync(detachedDir, { recursive: true, force: true });
  fs.mkdirSync(detachedDir, { recursive: true });
  fs.writeFileSync(path.join(detachedDir, "local-only.md"), "detached\n");

  const repairOutput = runScript(repoRoot, ["repair", "--adopt=main"]);
  assert.match(repairOutput, /Repaired shared directories/);
  assert.equal(fs.readFileSync(path.join(detachedDir, "spec.md"), "utf8"), "main repair source\n");
  assert.equal(fs.existsSync(path.join(detachedDir, "local-only.md")), false);
});

runCase("repair refuses conflicting detached shared directories without --adopt", () => {
  const repoRoot = initRepo();
  writeConfig(
    repoRoot,
    ["link_mode=auto", "", "[shared_dirs]", "- OpenSPEC", ""].join("\n"),
  );

  fs.mkdirSync(path.join(repoRoot, "OpenSPEC"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "shared spec\n");
  const worktreePath = normalizeCliPath(runScript(repoRoot, ["create", "feature/repair-conflict"]));
  const detachedDir = path.join(worktreePath, "OpenSPEC");

  fs.writeFileSync(path.join(repoRoot, "OpenSPEC", "spec.md"), "main change\n");
  fs.rmSync(detachedDir, { recursive: true, force: true });
  fs.mkdirSync(detachedDir, { recursive: true });
  fs.writeFileSync(path.join(detachedDir, "spec.md"), "side change\n");

  assert.throws(
    () => runScript(repoRoot, ["repair"], { stdio: "pipe" }),
    (error) => {
      const stderr = error.stderr || "";
      assert.match(stderr, /--adopt=main or --adopt=side/);
      return true;
    },
  );
});
