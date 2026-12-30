#!/usr/bin/env node
// Checks the rules source before a change is merged. No dependencies; Node 20 or newer.
// Run from the source's root: node scripts/check-rules.mjs
// Exit code 1 if anything must be fixed.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();

// Words that start a reason ("Why: …"). If your language's word is missing, name it in RULES.md in a comment:
// <!-- reason-word: Neden -->
const REASON_WORDS = ["Why", "Because", "Reason", "이유", "왜", "Warum", "Weil", "Grund", "Pourquoi", "Raison", "Por qué", "Porque", "Razón", "Motivo",
  "Perché", "Por quê", "Razão", "Waarom", "Reden", "Neden", "Sebep", "Lý do", "Vì sao", "理由", "なぜ", "原因", "为什么", "為什麼", "Miért", "Indok",
  "Proč", "Důvod", "Dlaczego", "Powód", "Varför", "Hvorfor", "Miksi", "Почему", "Причина", "Чому", "Alasan", "เหตุผล", "السبب", "क्यों"];

const SECRET_PATTERNS = [
  [/\bsk-[A-Za-z0-9_-]{20,}/, "looks like an API key (sk-…)"],
  [/\b[sr]k_live_[A-Za-z0-9]{10,}/, "looks like a payment key"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "looks like a GitHub token"],
  [/github_pat_[A-Za-z0-9_]{30,}/, "looks like a GitHub token"],
  [/\bglpat-[A-Za-z0-9_-]{15,}/, "looks like a GitLab token"],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, "looks like a Slack token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "looks like a cloud access key"],
  [/\bAIza[A-Za-z0-9_-]{30,}/, "looks like a Google API key"],
  [/\b(ya29\.|GOCSPX-)[A-Za-z0-9_-]{10,}/, "looks like a Google token or client secret"],
  [/["']?(access_token|refresh_token|client_secret)["']?\s*[:=]\s*["']?[A-Za-z0-9._/-]{8,}/i, "token value"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}/, "looks like a signed token"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/[?&](k|key|token|secret|sig)=[A-Za-z0-9_-]{8,}/i, "link with a key in it"],
  [/\bBearer\s+[A-Za-z0-9._-]{20,}/, "bearer token"],
  [/\b(password|passwd|pwd|passwort|비밀번호)\s*[:=]\s*\S{4,}/i, "password value"],
];

// These may be fine on purpose (a public address, an open invite). Allow one in scripts/check-allow.txt.
const PERSONAL_PATTERNS = [
  [/[A-Za-z0-9._%+-]+@(?!example\.(com|org|net)\b)(?!users\.noreply\.github\.com\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, "email address"],
  // A phone number starts with + or 0, has an area code in brackets, or is three groups joined by - or .
  [/(?<![\w.,-])(\+\d{1,3}[ .-]?\(?\d{1,4}\)?([ .-]?\d{2,4}){2,4}|0\d{1,3}[ ./-]?\d{3,4}[ .-]?\d{3,4}|\(\d{2,4}\) ?\d{3,4}[ .-]?\d{4}|\d{3}[.-]\d{3,4}[.-]\d{4})(?![\w-]|[.,]\d)/, "phone-like number"],
  [/\b\d{6}-[1-4]\d{6}\b/, "national ID number"],
  [/https?:\/\/(discord\.gg|t\.me\/\+|chat\.whatsapp\.com)\S*|https?:\/\/[^\s)]*\/(a|i|r|join|invite|room)\/(?=[A-Za-z_-]*\d)[A-Za-z0-9_-]{8,}/i, "invite link: anyone who has it can enter"],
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
const isOwnFile = (f) => ["check-rules.mjs", "check-allow.txt"].some((n) => relative(root, f) === join("scripts", n));
const read = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");

// Exceptions the person approved: one exact text per line, then "# why". Never for secrets.
const allowFile = join(root, "scripts", "check-allow.txt");
const allowed = [];
if (existsSync(allowFile)) read(allowFile).split("\n").forEach((line, i) => {
  if (!line.trim() || line.startsWith("#")) return;
  const [text, why] = line.split(/\s+#\s*/);
  if (!why?.trim()) report(allowFile, i + 1, 'exception without a reason. Write: <exact text>  # why it is fine');
  allowed.push(text.trim());
});

// 1. Secrets and personal data, in every text file.
for (const file of textFiles) {
  if (isOwnFile(file)) continue;
  const lines = read(file).split("\n");
  lines.forEach((text, i) => {
    for (const [re, what] of SECRET_PATTERNS) if (re.test(text)) report(file, i + 1, `secret: ${what}. Remove it and replace the secret.`);
    if (!/\.md$/i.test(file)) return;
    let rest = text.replace(/\d{4}-\d{2}-\d{2}/g, "");
    for (const a of allowed) rest = rest.split(a).join(" ");
    for (const [re, what] of PERSONAL_PATTERNS) if (re.test(rest)) report(file, i + 1, `personal data? ${what}. Remove it, or if it's meant to be public, add it to scripts/check-allow.txt with a reason.`);
  });
}

// 2. Unfilled placeholders and missing reasons, in rule files.
const ruleFiles = walk(join(root, "rules")).filter((f) => f.endsWith(".md"));
// The entry point is RULES.md, or AGENTS.md if the person chose that name.
const entryName = ["RULES.md", "AGENTS.md"].find((n) => existsSync(join(root, n))) || "RULES.md";
const rulesIndex = join(root, entryName);
const ownWord = existsSync(rulesIndex) ? read(rulesIndex).match(/<!--\s*reason-word:\s*([^…]+?)\s*-->/)?.[1] : null;
const words = [...REASON_WORDS, ...(ownWord ? [ownWord] : [])].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
// The word, a colon, and an actual reason after it.
const reasonRe = new RegExp(`(${words.join("|")})\\s*[:：][\\s*_]*[^\\s*_]\\S*(\\s+\\S+|\\S{2,})`, "i");

for (const file of [rulesIndex, ...ruleFiles]) {
  if (!existsSync(file)) continue;
  const lines = read(file).split("\n");
  const isAgentFile = relative(root, file).startsWith(join("rules", "agents"));
  let bullet = null; // [startLine, text]
  const flush = () => {
    if (bullet && !isAgentFile && file !== rulesIndex && !reasonRe.test(bullet[1])) {
      report(file, bullet[0], `rule without a reason. End it with "Why: …" (or your language's word).`);
    }
    bullet = null;
  };
  lines.forEach((text, i) => {
    if (text.includes("{{")) report(file, i + 1, "unfilled placeholder {{…}}");
    if (/^([-*+]|\d+[.)]) /.test(text)) { flush(); bullet = [i + 1, text]; }
    else if (bullet && /^\s{2,}\S/.test(text)) bullet[1] += " " + text.trim();
    else flush();
  });
  flush();
}

// 3. The entry point lists every rule file, and every file it names exists.
if (!existsSync(rulesIndex)) {
  report(rulesIndex, 0, "missing. Every source needs RULES.md (or AGENTS.md) as its entry point.");
} else {
  const index = read(rulesIndex);
  for (const file of ruleFiles) {
    const rel = relative(root, file).split("\\").join("/");
    if (rel.startsWith("rules/agents/")) continue; // read by the assistant it names
    if (!index.includes(rel)) report(rulesIndex, 0, `doesn't list ${rel}`);
  }
  for (const m of index.matchAll(/`(rules\/[^`<>{}*]+\.md)`/g)) {
    if (!existsSync(join(root, m[1]))) report(rulesIndex, 0, `lists ${m[1]}, which doesn't exist`);
  }
}

// 4. CHANGELOG.md starts with a version, and no version is used twice (a second change on a day is .2).
const changelog = join(root, "CHANGELOG.md");
const versions = existsSync(changelog) ? [...read(changelog).split(/^## /m)[0].matchAll(/^- (\d{4}-\d{2}-\d{2}(?:\.\d+)?)(?=\s)/gm)].map((m) => m[1]) : [];
if (!versions.length) report(changelog, 0, "needs at least one line starting with a version (- YYYY-MM-DD · …)");
for (const v of new Set(versions.filter((x, i) => versions.indexOf(x) !== i)))
  report(changelog, 0, `version ${v} is used twice. Number the later change ${v.split(".")[0]}.${versions.filter((x) => x.startsWith(v.split(".")[0])).length}, so old copies can be told apart.`);

if (errors.length) {
  console.log(errors.join("\n"));
  console.log(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`Rules check passed (${ruleFiles.length} rule file(s)).`);
