const path = require("node:path");
const { execFileSync } = require("node:child_process");

const projectRoot = path.resolve(__dirname, "..");
const scriptPath = path.join(projectRoot, "scripts", "task-worktree");
const bashBin = resolveBash();

run([bashBin, "--version"]);
run([bashBin, "-n", scriptPath]);
run([bashBin, scriptPath, "help"], { stdio: "ignore" });

function resolveBash() {
  const preferred = process.env.WORKSPACE_ROUTING_BASH;
  const candidates =
    process.platform === "win32"
      ? [
          preferred,
          process.env.GIT_BASH,
          "D:\\software\\Git\\bin\\bash.exe",
          "D:\\software\\Git\\usr\\bin\\bash.exe",
          "C:\\Program Files\\Git\\bin\\bash.exe",
          "C:\\Program Files\\Git\\usr\\bin\\bash.exe",
          "bash",
        ]
      : [preferred, "bash"];

  for (const candidate of candidates.filter(Boolean)) {
    try {
      run([candidate, "--version"], { stdio: "ignore" });
      return candidate;
    } catch {
      // Keep scanning for a working Bash executable.
    }
  }

  throw new Error(
    "Could not find a working bash executable. Set WORKSPACE_ROUTING_BASH or install Git Bash/WSL-compatible bash.",
  );
}

function run(command, options = {}) {
  const [file, ...args] = command;
  return execFileSync(file, args, {
    cwd: projectRoot,
    stdio: "inherit",
    ...options,
  });
}
