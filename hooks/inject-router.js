#!/usr/bin/env node
// yusufcirak-skills SessionStart hook.
// Detects the project stack from the session cwd and injects the matching entry-point
// instruction so the right skill is invoked WITHOUT a manual block in the user's CLAUDE.md:
//   C# / .NET detected            -> csharp.md + backend.md
//   other server stack detected   -> backend.md
//   nothing detected              -> no stack file
// working-rules.md is added in every case. All texts live in
// hooks/instructions/*.md.
// Claude Code reads the nested hookSpecificOutput.additionalContext shape; a top-level
// additionalContext is ignored. Never throws: any failure degrades to "nothing detected".

const fs = require("fs");
const path = require("path");

const CSHARP = "csharp";

// marker file name (exact, or a prefix when it ends with "*") -> stack
const MARKERS = [
  [".sln", CSHARP, "suffix"],
  [".slnx", CSHARP, "suffix"],
  [".csproj", CSHARP, "suffix"],
  ["Directory.Build.props", CSHARP],
  ["global.json", CSHARP],
  ["go.mod", "go"],
  ["Cargo.toml", "rust"],
  ["package.json", "typescript"],
  ["package.json", "web"],
  ["index.html", "web"],
  ["vite.config", "web", "prefix"],
  ["next.config", "web", "prefix"],
  ["pyproject.toml", "python"],
  ["requirements.txt", "python"],
  ["pom.xml", "java"],
  ["build.gradle", "java", "prefix"],
];

const SKIP_DIRS = new Set(["node_modules", ".git", "bin", "obj"]);
const PARENT_LEVELS = 3;
const MAX_CHILD_DIRS = 200;

// Instruction text lives in hooks/instructions/*.md so it can be edited without touching code.
// A missing or unreadable file is skipped: the hook must never fail the session start.
const INSTRUCTIONS_DIR = path.join(__dirname, "instructions");

function instruction(name) {
  try {
    return fs.readFileSync(path.join(INSTRUCTIONS_DIR, name + ".md"), "utf8").trim();
  } catch {
    return "";
  }
}

function stacksIn(dir, found) {
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    for (const [marker, stack, mode] of MARKERS) {
      const hit =
        mode === "suffix" ? name.endsWith(marker) : mode === "prefix" ? name.startsWith(marker) : name === marker;
      if (hit) found.add(stack);
    }
  }
}

function childDirs(dir) {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith(".") && !SKIP_DIRS.has(d.name))
      .slice(0, MAX_CHILD_DIRS)
      .map((d) => path.join(dir, d.name));
  } catch {
    return [];
  }
}

function detect(cwd) {
  const found = new Set();
  const dirs = [cwd];
  let dir = cwd;
  for (let i = 0; i < PARENT_LEVELS; i++) {
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dirs.push(parent);
    dir = parent;
  }
  dirs.push(...childDirs(cwd));
  for (const d of dirs) stacksIn(d, found);
  return found;
}

function readCwd() {
  try {
    const input = JSON.parse(fs.readFileSync(0, "utf8"));
    if (typeof input.cwd === "string" && input.cwd) return input.cwd;
  } catch {
    // no or malformed stdin: fall back to the process cwd
  }
  return process.cwd();
}

function main() {
  const stacks = detect(readCwd());
  const stackNames = stacks.has(CSHARP) ? ["csharp", "backend"] : stacks.size ? ["backend"] : [];
  const banner = [...stackNames, ...(stacks.has("web") ? ["web"] : []), "working-rules"]
    .map(instruction)
    .filter(Boolean)
    .join("\n\n");
  if (!banner) return;
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: banner,
      },
    }),
  );
}

try {
  main();
} catch {
  // never fail the session start
}
process.exitCode = 0;
