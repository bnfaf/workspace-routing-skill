const fs = require("node:fs");
const path = require("node:path");

const [, , command, ...args] = process.argv;

try {
  switch (command) {
    case "resolve-mode":
      process.stdout.write(`${resolveMode(args[0] || "auto")}\n`);
      break;
    case "exists":
      process.stdout.write(fs.existsSync(args[0]) ? "yes\n" : "no\n");
      break;
    case "is-empty":
      process.stdout.write(isEmpty(args[0]) ? "yes\n" : "no\n");
      break;
    case "compare":
      process.stdout.write(compareDirectories(args[0], args[1]) ? "same\n" : "different\n");
      break;
    case "replace-dir":
      replaceDirectory(args[0], args[1]);
      break;
    case "ensure-link":
      ensureLink(args[0], args[1], args[2]);
      break;
    case "inspect":
      inspectPath(args[0]);
      break;
    default:
      throw new Error(`unknown command: ${command}`);
  }
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
}

function resolveMode(requested) {
  if (requested === "auto") {
    return process.platform === "win32" ? "junction" : "symlink";
  }

  if (requested !== "junction" && requested !== "symlink") {
    throw new Error(`unsupported link_mode: ${requested}`);
  }

  if (process.platform !== "win32" && requested === "junction") {
    throw new Error("junction link_mode is only supported on Windows");
  }

  return requested;
}

function isEmpty(targetPath) {
  if (!fs.existsSync(targetPath)) {
    return true;
  }

  return fs.readdirSync(targetPath).length === 0;
}

function compareDirectories(leftPath, rightPath) {
  const leftExists = fs.existsSync(leftPath);
  const rightExists = fs.existsSync(rightPath);

  if (!leftExists || !rightExists) {
    return leftExists === rightExists;
  }

  const leftEntries = listEntries(leftPath);
  const rightEntries = listEntries(rightPath);
  if (leftEntries.length !== rightEntries.length) {
    return false;
  }

  for (let index = 0; index < leftEntries.length; index += 1) {
    if (leftEntries[index] !== rightEntries[index]) {
      return false;
    }
  }

  for (const relativePath of leftEntries) {
    const leftEntryPath = path.join(leftPath, relativePath);
    const rightEntryPath = path.join(rightPath, relativePath);
    const leftStat = fs.lstatSync(leftEntryPath);
    const rightStat = fs.lstatSync(rightEntryPath);

    if (leftStat.isDirectory() && rightStat.isDirectory()) {
      continue;
    }

    if (leftStat.isDirectory() || rightStat.isDirectory()) {
      return false;
    }

    if (leftStat.size !== rightStat.size) {
      return false;
    }

    const leftContents = fs.readFileSync(leftEntryPath);
    const rightContents = fs.readFileSync(rightEntryPath);
    if (!leftContents.equals(rightContents)) {
      return false;
    }
  }

  return true;
}

function listEntries(rootPath) {
  const entries = [];
  visit(rootPath, "");
  return entries.sort();

  function visit(currentPath, relativePath) {
    const stat = fs.lstatSync(currentPath);
    if (relativePath) {
      entries.push(relativePath.replace(/\\/g, "/"));
    }

    if (!stat.isDirectory()) {
      return;
    }

    for (const childName of fs.readdirSync(currentPath).sort()) {
      const childPath = path.join(currentPath, childName);
      const childRelative = relativePath ? path.join(relativePath, childName) : childName;
      visit(childPath, childRelative);
    }
  }
}

function ensureLink(requestedMode, targetPath, linkPath) {
  const mode = resolveMode(requestedMode || "auto");
  const parentDir = path.dirname(linkPath);
  fs.mkdirSync(parentDir, { recursive: true });
  fs.rmSync(linkPath, { recursive: true, force: true });

  if (mode === "junction") {
    fs.symlinkSync(targetPath, linkPath, "junction");
    return;
  }

  const linkType = process.platform === "win32" ? "dir" : "dir";
  fs.symlinkSync(targetPath, linkPath, linkType);
}

function inspectPath(targetPath) {
  const result = {
    exists: false,
    kind: "missing",
    target: "",
  };

  let stat;
  try {
    stat = fs.lstatSync(targetPath);
  } catch (error) {
    if (error && error.code !== "ENOENT") {
      throw error;
    }
    printInspect(result);
    return;
  }

  result.exists = true;
  if (stat.isSymbolicLink()) {
    result.kind = "link";
    result.target = normalizePath(path.resolve(path.dirname(targetPath), fs.readlinkSync(targetPath)));
    printInspect(result);
    return;
  }

  if (stat.isDirectory()) {
    result.kind = "directory";
    printInspect(result);
    return;
  }

  result.kind = "file";
  printInspect(result);
}

function printInspect(result) {
  process.stdout.write(`exists=${result.exists ? "yes" : "no"}\n`);
  process.stdout.write(`kind=${result.kind}\n`);
  process.stdout.write(`target=${result.target}\n`);
}

function replaceDirectory(sourcePath, destinationPath) {
  fs.rmSync(destinationPath, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(destinationPath), { recursive: true });

  if (!fs.existsSync(sourcePath)) {
    fs.mkdirSync(destinationPath, { recursive: true });
    return;
  }

  fs.cpSync(sourcePath, destinationPath, { recursive: true });
}

function normalizePath(targetPath) {
  let normalized = targetPath;
  if (process.platform === "win32" && normalized.startsWith("\\\\?\\")) {
    normalized = normalized.slice(4);
  }

  return path.normalize(normalized).replace(/\\/g, "/");
}
