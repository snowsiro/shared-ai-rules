// The rules check against the example and changed copies, the sync and backup script, and the skill's own files.
// No dependencies; Node 20 or newer. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));
const skill = join(repo, "skills", "shared-ai-rules");
const templates = join(skill, "templates");
const example = join(repo, "examples", "bakery");
const read = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const temp = () => mkdtempSync(join(tmpdir(), "rules-"));

function check(change = () => {}) {
  const dir = temp();
  cpSync(example, dir, { recursive: true });
  change(dir);
  const r = spawnSync("node", [join(templates, "scripts", "check-rules.mjs")], { cwd: dir, encoding: "utf8" });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
}
const add = (text, f = "rules/00-everyone.md") => (d) => appendFileSync(join(d, f), `\n${text}\n`);

test("the example carries the template's files", () => {
  for (const [a, b] of [["scripts/check-rules.mjs", "scripts/check-rules.mjs"], ["scripts/sync.mjs", "scripts/sync.mjs"],
    ["github/workflows/check-rules.yml", ".github/workflows/check-rules.yml"], ["github/pull_request_template.md", ".github/pull_request_template.md"]])
    assert.equal(read(join(example, b)), read(join(templates, a)), b);
});

for (const [what, change] of [
  ["the example", () => {}],
  ["AGENTS.md as the entry point", (d) => renameSync(join(d, "RULES.md"), join(d, "AGENTS.md"))],
  ["Korean reason", add("- 반말을 쓰지 않아요. 이유: 손님이 불편해해요.")],
  ["French reason", add("- Toujours vouvoyer. Raison : le client le préfère.")],
  ["Turkish reason", add("- Müşteriye siz de. Neden: böyle bekliyorlar.")],
  ["Japanese reason", add("- 常に敬語を使う。理由：お客様のため。")],
  ["reason in italics", add("- No emoji. *Why: they look different everywhere.*")],
  ["a language named in RULES.md", (d) => { add("- Bruk du-form. Fordi: vi er en liten butikk.")(d); add("<!-- reason-word: Fordi -->", "RULES.md")(d); }],
  ["big numbers and prices", add("- The budget is 100000000 won. Order numbers look like 20261234567, prices like 1200 5000. Why: the shop's system.")],
  ["a second version on one day", (d) => { const f = join(d, "CHANGELOG.md"); writeFileSync(f, read(f).replace("- 2026-12-13 ·", "- 2026-12-13.2 · A rule · asked by Mina · approved by Mina\n- 2026-12-13 ·")); }],
  ["a public address that is allowed", (d) => { add("- Write from shop@mybakery.com. Why: customers know it.")(d); add("shop@mybakery.com  # on the shop's website", "scripts/check-allow.txt")(d); }],
  ["Windows line endings", (d) => { for (const f of ["RULES.md", "CHANGELOG.md", "rules/00-everyone.md"]) writeFileSync(join(d, f), read(join(d, f)).replace(/\n/g, "\r\n")); }],
]) test(`passes: ${what}`, () => { const r = check(change); assert.ok(r.ok, r.out); });

for (const [what, change, expected] of [
  ["API key", add("- Use key sk-abcdefghijklmnopqrstuvwxyz123456. Why: test it."), /secret/],
  ["Google key", add("- Key AIzaSyA1234567890abcdefghijklmnopqrstuv. Why: test it."), /secret/],
  ["drive token", add('- Token {"access_token":"ya29.a0AfB_byC1234567890"}. Why: test it.'), /secret/],
  ["link with a key", add("Room: https://chat.example.com/r?k=AbCdEfGh1234", "RULES.md"), /link with a key/],
  ["invite link", add("- Meet at https://chat.example.com/a/AbCdEf123456. Why: the team is there."), /invite link/],
  ["a secret can't be allowed", (d) => { add("- Use sk-abcdefghijklmnopqrstuvwxyz123456. Why: test it.")(d); add("sk-abcdefghijklmnopqrstuvwxyz123456  # fine", "scripts/check-allow.txt")(d); }, /secret/],
  ["an exception without a reason", add("shop@mybakery.com", "scripts/check-allow.txt"), /exception without a reason/],
  ["rule without a reason", add("- Always use emoji."), /without a reason/],
  ["rule with * and no reason", add("* Always use emoji."), /without a reason/],
  ["numbered rule and no reason", add("1. Always use emoji."), /without a reason/],
  ["empty reason", add("- Always use emoji. Why:"), /without a reason/],
  ["email", add("- Write to mina.real@gmail.com. Why: test it."), /email/],
  ["Austrian phone number", add("- Call +43 660 1234567. Why: test it."), /phone/],
  ["Korean phone number", add("- Call 010-1234-5678. Why: test it."), /phone/],
  ["phone number without spaces", add("- Call 01012345678. Why: test it."), /phone/],
  ["US phone number", add("- Call (415) 555-0123. Why: test it."), /phone/],
  ["unlisted rule file", (d) => writeFileSync(join(d, "rules/30-extra.md"), "# Extra\n\n- A rule. Why: test it.\n"), /doesn't list rules\/30-extra\.md/],
  ["listed missing file", (d) => rmSync(join(d, "rules/20-shop-customers.md")), /which doesn't exist/],
  ["placeholder", add("- {{Rule}}. Why: {{reason}}."), /placeholder/],
  ["the same version twice", (d) => { const f = join(d, "CHANGELOG.md"); writeFileSync(f, read(f).replace("- 2026-12-13 ·", "- 2026-12-13 · Again · asked by Mina · approved by Mina\n- 2026-12-13 ·")); }, /used twice.*2026-12-13\.2/],
]) test(`caught: ${what}`, () => { const r = check(change); assert.equal(r.ok, false, r.out); assert.match(r.out, expected); });

// ---- sync.mjs: a source, a clone of it, and a backup folder.
const git = (dir, ...a) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { encoding: "utf8" });
function setup() {
  const base = temp();
  const [source, clone, drive] = ["source", "clone", "My Drive"].map((n) => join(base, n));
  cpSync(example, source, { recursive: true });
  execFileSync("git", ["init", "-q", "-b", "main", source]);
  git(source, "add", "-A"); git(source, "commit", "-qm", "rules");
  execFileSync("git", ["clone", "-q", source, clone]);
  mkdirSync(drive);
  return { source, clone, drive, sync: (...a) => { const r = spawnSync("node", [join(clone, "scripts/sync.mjs"), ...a], { encoding: "utf8" }); return { status: r.status, out: r.stdout + r.stderr }; } };
}
const zips = (drive) => readdirSync(join(drive, "ai-rules-backup")).filter((f) => f.endsWith(".zip"));
function changeSource(source) {
  const f = join(source, "CHANGELOG.md");
  writeFileSync(f, read(f).replace("- 2026-12-13 ·", "- 2026-12-14 · Something · asked by Mina · approved by Mina\n- 2026-12-13 ·"));
  git(source, "commit", "-qam", "change");
}

test("sync gets the newest rules and says their version", () => {
  const { source, sync } = setup();
  assert.match(sync().out, /Rules version: 2026-12-13\n/);
  changeSource(source);
  assert.match(sync().out, /Rules version: 2026-12-14\n/);
});
test("sync backs up once per change, keeps old archives, and remembers the folder", () => {
  const { source, drive, sync } = setup();
  assert.equal(sync("--backup", drive).status, 0);
  assert.match(sync().out, /up to date/);
  assert.equal(zips(drive).length, 1);
  changeSource(source);
  assert.match(sync().out, /made rules-2026-12-14-/);
  assert.equal(zips(drive).length, 2);
  assert.match(read(join(drive, "ai-rules-backup/latest/CHANGELOG.md")), /2026-12-14/);
  assert.equal(existsSync(join(drive, "ai-rules-backup/latest/.git")), false);
});
test("sync fails loudly when the backup folder is gone, missing or inside the source", () => {
  const { clone, drive, sync } = setup();
  sync("--backup", drive);
  rmSync(drive, { recursive: true });
  const r = sync();
  assert.equal(r.status, 1);
  assert.match(r.out, /Backup NOT made/);
  assert.equal(sync("--backup", join(clone, "nope")).status, 1);
  assert.match(sync("--backup", clone).out, /can't be inside/);
});
test("sync never overwrites local edits, and says so", () => {
  const { source, clone, sync } = setup();
  appendFileSync(join(clone, "RULES.md"), "\nmy edit\n");
  changeSource(source);
  const r = sync();
  assert.equal(r.status, 1);
  assert.match(r.out, /edits that aren't saved/);
  assert.match(read(join(clone, "RULES.md")), /my edit/);
});

// ---- The skill's own files.
test("SKILL.md fits the Agent Skills limits, and every file the skill names exists", () => {
  const md = read(join(skill, "SKILL.md"));
  const field = (n) => md.match(new RegExp(`^${n}: (.*)$`, "m"))[1];
  assert.equal(field("name"), "shared-ai-rules");
  assert.ok(field("description").length <= 1024, `${field("description").length}`);
  assert.ok(field("compatibility").length <= 500);
  for (const f of ["SKILL.md", ...readdirSync(join(skill, "references")).map((n) => `references/${n}`)])
    for (const [, p] of read(join(skill, f)).matchAll(/`((?:references|templates)\/[\w/.-]+)`/g)) assert.ok(existsSync(join(skill, p)), `${f} names ${p}`);
});
