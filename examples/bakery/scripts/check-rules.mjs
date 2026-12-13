#!/usr/bin/env node
// Checks the rules source before a change is merged. No dependencies; Node 20 or newer.
// Run from the source's root: node scripts/check-rules.mjs
// Exit code 1 if anything must be fixed.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();

// Words that start a reason. Add your language's word if it's missing.
const REASON_MARKERS = ["Why", "Because", "Reason", "이유", "왜", "Warum", "Grund", "Pourquoi", "Por qué", "Perché", "理由", "原因"];

const SECRET_PATTERNS = [
  [/sk-[A-Za-z0-9_-]{20,}/, "looks like an API key (sk-…)"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "looks like a GitHub token"],
  [/github_pat_[A-Za-z0-9_]{30,}/, "looks like a GitHub token"],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, "looks like a Slack token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "looks like a cloud access key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/[?&](k|key|token|secret|sig)=[A-Za-z0-9_-]{8,}/i, "link with a key in it"],
  [/\bBearer\s+[A-Za-z0-9._-]{20,}/, "bearer token"],
  [/\b(password|passwd|pwd|비밀번호)\s*[:=]\s*\S{4,}/i, "password value"],
];

const PERSONAL_PATTERNS = [
  [/[A-Za-z0-9._%+-]+@(?!example\.(com|org|net)\b)(?!users\.noreply\.github\.com\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, "email address"],
  [/(?<![\w.-])(\+\d{1,3}[ -]?)?\(?\d{2,4}\)?[ -]?\d{3,4}[ -]?\d{4}(?![\w-]|\.\d)/, "phone-like number"],
  [/\b\d{6}-[1-4]\d{6}\b/, "national ID number"],
];

const errors = [];
const report = (file, line, msg) => errors.push(`${relative(root, file)}${line ? ":" + line : ""}  ${msg}`);

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const textFiles = walk(root).filter((f) => /\.(md|txt|ya?ml|json|sh|mjs|js)$/i.test(f));
const isThisScript = (f) => relative(root, f) === join("scripts", "check-rules.mjs");

// 1. Secrets and personal data, in every text file.
for (const file of textFiles) {
  if (isThisScript(file)) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((text, i) => {
    for (const [re, what] of SECRET_PATTERNS) if (re.test(text)) report(file, i + 1, `secret: ${what}. Remove it and replace the secret.`);
    if (!/\.md$/i.test(file)) return;
    const noDates = text.replace(/\d{4}-\d{2}-\d{2}/g, "");
    for (const [re, what] of PERSONAL_PATTERNS) if (re.test(noDates)) report(file, i + 1, `personal data? ${what}. Remove it, or use an obviously invented one.`);
  });
}

// 2. Unfilled placeholders and missing reasons, in rule files.
const ruleFiles = walk(join(root, "rules")).filter((f) => f.endsWith(".md"));
const reasonRe = new RegExp(`(${REASON_MARKERS.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\s*[:：]`, "i");
// The entry point is RULES.md, or AGENTS.md if the person chose that name.
const entryName = ["RULES.md", "AGENTS.md"].find((n) => existsSync(join(root, n))) || "RULES.md";
const rulesIndex = join(root, entryName);

for (const file of [rulesIndex, ...ruleFiles]) {
  if (!existsSync(file)) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  const isAgentFile = relative(root, file).startsWith(join("rules", "agents"));
  let bullet = null; // [startLine, text]
  const flush = () => {
    if (bullet && !isAgentFile && file !== rulesIndex && !reasonRe.test(bullet[1])) {
      report(file, bullet[0], `rule without a reason. Add "Why: …".`);
    }
    bullet = null;
  };
  lines.forEach((text, i) => {
    if (text.includes("{{")) report(file, i + 1, "unfilled placeholder {{…}}");
    if (/^- /.test(text)) { flush(); bullet = [i + 1, text]; }
    else if (bullet && /^\s{2,}\S/.test(text)) bullet[1] += " " + text.trim();
    else flush();
  });
  flush();
}

// 3. The entry point lists every rule file, and every file it names exists.
if (!existsSync(rulesIndex)) {
  report(rulesIndex, 0, "missing. Every source needs RULES.md (or AGENTS.md) as its entry point.");
} else {
  const index = readFileSync(rulesIndex, "utf8");
  for (const file of ruleFiles) {
    const rel = relative(root, file).split("\\").join("/");
    if (rel.startsWith("rules/agents/")) continue; // read by the assistant it names
    if (!index.includes(rel)) report(rulesIndex, 0, `doesn't list ${rel}`);
  }
  for (const m of index.matchAll(/`(rules\/[^`<>{}*]+\.md)`/g)) {
    if (!existsSync(join(root, m[1]))) report(rulesIndex, 0, `lists ${m[1]}, which doesn't exist`);
  }
}

// 4. CHANGELOG.md has at least one dated line.
const changelog = join(root, "CHANGELOG.md");
if (!existsSync(changelog) || !/^- \d{4}-\d{2}-\d{2}/m.test(readFileSync(changelog, "utf8"))) {
  report(changelog, 0, "needs at least one line starting with a date (- YYYY-MM-DD …)");
}

if (errors.length) {
  console.log(errors.join("\n"));
  console.log(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`Rules check passed (${ruleFiles.length} rule file(s)).`);
