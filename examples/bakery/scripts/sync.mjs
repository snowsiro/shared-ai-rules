#!/usr/bin/env node
// Keeps this computer's copy of the rules current, and backs it up. Works on macOS, Windows and Linux.
//   node ~/ai-rules/scripts/sync.mjs                      get the newest rules (and back up, if set up)
//   node ~/ai-rules/scripts/sync.mjs --backup "<folder>"  also keep dated copies in this folder from now on
//   node ~/ai-rules/scripts/sync.mjs --no-backup          stop backing up from this computer
// It never pushes and never edits rules. Old backups are never changed or deleted.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const dir = process.env.AI_RULES_DIR ? resolve(process.env.AI_RULES_DIR) : resolve(dirname(fileURLToPath(import.meta.url)), "..");
const git = (...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const tryGit = (...args) => { try { return git(...args); } catch { return ""; } };
const stop = (msg) => { console.error(msg); process.exit(1); };

if (!existsSync(join(dir, ".git"))) stop(`${dir} is not a clone of your rules repository. Clone it first: gh repo clone <owner/repository> "${dir}"`);

// 1. Get the newest rules.
let warning = "";
if (git("status", "--porcelain")) warning = `Not updated: the copy at ${dir} has edits that aren't saved to the source yet. Save them as a rule change, or undo them.`;
else if (tryGit("remote")) {
  try { git("pull", "--quiet", "--ff-only"); }
  catch (e) { warning = `Not updated (offline, not signed in, or the copy differs from the source): ${String(e.stderr || e.message).trim().split("\n").pop()}`; }
}
const changelog = existsSync(join(dir, "CHANGELOG.md")) ? readFileSync(join(dir, "CHANGELOG.md"), "utf8") : "";
const version = changelog.match(/^- (\d{4}-\d{2}-\d{2}(?:\.\d+)?)/m)?.[1] ?? "unknown";
console.log(`Rules version: ${version}`);

// 2. Back up what is saved in the source (never unsaved edits).
const at = process.argv.indexOf("--backup");
if (process.argv.includes("--no-backup")) { tryGit("config", "--local", "--unset", "airules.backup"); console.log("Backup from this computer is off."); }
else if (at > 0) {
  const folder = process.argv[at + 1] && resolve(process.argv[at + 1]);
  if (!folder || !existsSync(folder) || !statSync(folder).isDirectory()) stop(`Backup folder not found: ${folder ?? "(none given)"}. Create it first, or check the path.`);
  if ((folder + sep).startsWith(dir + sep)) stop("The backup folder can't be inside the rules folder: it has to be somewhere else.");
  git("config", "--local", "airules.backup", folder);
}
const target = tryGit("config", "--local", "airules.backup");
if (target) {
  if (!existsSync(target)) stop(`Backup NOT made: ${target} isn't there (drive app not running, or the folder was moved).`);
  const out = join(target, "ai-rules-backup");
  const sha = git("rev-parse", "--short=10", "HEAD");
  mkdirSync(out, { recursive: true });
  if (readdirSync(out).some((f) => f.endsWith(`-${sha}.zip`))) console.log(`Backup: up to date in ${out}`);
  else {
    const file = `rules-${version}-${sha}.zip`;
    git("archive", "--format=zip", "-o", join(out, file), "HEAD");
    // latest/ is a readable copy for assistants that can open the drive but not the repository. It is replaced each time.
    if (!git("status", "--porcelain")) {
      rmSync(join(out, "latest"), { recursive: true, force: true });
      git("checkout-index", "--all", "--force", `--prefix=${join(out, "latest").split("\\").join("/")}/`);
    }
    console.log(`Backup: made ${file} in ${out}`);
  }
}
if (warning) stop(warning);
