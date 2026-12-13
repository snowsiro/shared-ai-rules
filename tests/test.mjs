// Tests the rules check against the example (must pass) and against broken copies (must fail).
// No dependencies; Node 20 or newer. Run: npm test
import { readFileSync, renameSync, cpSync, mkdtempSync, writeFileSync, appendFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const repo = new URL("..", import.meta.url).pathname;
const example = join(repo, "examples", "bakery");
const script = join(repo, "skills", "shared-ai-rules", "templates", "scripts", "check-rules.mjs");

function check(dir) {
  try {
    return { ok: true, out: execFileSync("node", [script], { cwd: dir, encoding: "utf8" }) };
  } catch (e) {
    return { ok: false, out: e.stdout };
  }
}

function brokenCopy(change) {
  const dir = mkdtempSync(join(tmpdir(), "rules-"));
  cpSync(example, dir, { recursive: true });
  change(dir);
  return dir;
}

const cases = [
  ["example passes", () => example, true, /passed/],
  ["secret is caught", (d) => appendFileSync(join(d, "rules/00-everyone.md"), "\n- Use key sk-abcdefghijklmnopqrstuvwxyz123456. Why: test.\n"), false, /secret/],
  ["link with key is caught", (d) => appendFileSync(join(d, "RULES.md"), "\nRoom: https://chat.example.com/r?k=AbCdEfGh1234\n"), false, /link with a key/],
  ["rule without reason is caught", (d) => appendFileSync(join(d, "rules/00-everyone.md"), "\n- Always use emoji.\n"), false, /without a reason/],
  ["email is caught", (d) => appendFileSync(join(d, "rules/10-shop-operations.md"), "\n- Write to mina.real@gmail.com. Why: test.\n"), false, /email/],
  ["phone number is caught", (d) => appendFileSync(join(d, "rules/20-shop-customers.md"), "\n- Call +43 660 1234567. Why: test.\n"), false, /phone/],
  ["unlisted rule file is caught", (d) => writeFileSync(join(d, "rules/30-extra.md"), "# Extra\n\n- A rule. Why: test.\n"), false, /doesn't list rules\/30-extra\.md/],
  ["listed missing file is caught", (d) => rmSync(join(d, "rules/20-shop-customers.md")), false, /which doesn't exist/],
  ["placeholder is caught", (d) => appendFileSync(join(d, "rules/00-everyone.md"), "\n- {{Rule}}. Why: {{reason}}.\n"), false, /placeholder/],
  ["AGENTS.md as the entry point is accepted", (d) => renameSync(join(d, "RULES.md"), join(d, "AGENTS.md")), true, /passed/],
  ["Korean reason marker is accepted", (d) => appendFileSync(join(d, "rules/00-everyone.md"), "\n- 반말을 쓰지 않아요. 이유: 손님이 불편해해요.\n"), true, /passed/],
];

let failed = 0;

// The example carries a copy of the template's files; they must match.
for (const [a, b] of [
  ["skills/shared-ai-rules/templates/scripts/check-rules.mjs", "examples/bakery/scripts/check-rules.mjs"],
  ["skills/shared-ai-rules/templates/scripts/sync.sh", "examples/bakery/scripts/sync.sh"],
  ["skills/shared-ai-rules/templates/github/workflows/backup.yml", "examples/bakery/.github/workflows/backup.yml"],
  ["skills/shared-ai-rules/templates/github/workflows/check-rules.yml", "examples/bakery/.github/workflows/check-rules.yml"],
  ["skills/shared-ai-rules/templates/github/pull_request_template.md", "examples/bakery/.github/pull_request_template.md"],
]) {
  if (readFileSync(join(repo, a), "utf8") === readFileSync(join(repo, b), "utf8")) console.log(`ok   ${b} matches the template`);
  else { failed++; console.log(`FAIL ${b} differs from ${a}`); }
}

for (const [name, setup, expectOk, expectOut] of cases) {
  const dir = name === "example passes" ? example : brokenCopy(setup);
  const { ok, out } = check(dir);
  try {
    assert.equal(ok, expectOk, `exit code: expected ${expectOk ? "pass" : "fail"}`);
    assert.match(out, expectOut);
    console.log(`ok   ${name}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${name}: ${e.message}\n${out}`);
  } finally {
    if (dir !== example) rmSync(dir, { recursive: true, force: true });
  }
}
console.log(failed ? `\n${failed} failed` : `\nall passed`);
process.exit(failed ? 1 : 0);
