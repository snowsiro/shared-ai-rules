---
name: shared-ai-rules
description: Sets up one source of rules that every AI assistant a person uses reads, whatever tool it runs in (Claude Code, Codex, Cursor, Gemini, ChatGPT, chat-room bots). Use when someone says their AIs follow different rules, wants "one place for all my AI rules", wants new AIs to read the rules before speaking, or wants rule changes from any assistant to land in one place with review and backup.
license: MIT
---

# Shared AI rules

The person works with several AI assistants. Each one was told things in a different place: a
`CLAUDE.md` here, a project instruction there, a message in a chat room. The instructions drift apart,
and a newly added assistant knows none of them. You fix this by setting up:

1. **One source**: a git repository of plain Markdown rule files, with history and undo.
2. **Branches of rules** inside it: rules for all of the person's assistants, rules for running a
   particular service, and rules for helping that service's end users. Read in that order.
3. **A door for every tool**: a short line or message per tool that makes it read the source.
4. **One way to change a rule**: whoever receives a new instruction proposes a change to the source;
   a reviewer checks it; a person approves; it is merged. No assistant edits its own private copy.
5. **A backup elsewhere**, copied one way and automatically, with a restore test.

Keep the reason next to every rule. A rule without a reason gets dropped or misapplied by the next
assistant. Write the rule files in the person's language.

You do not create accounts, enter keys, or change the settings of other services. The person does
those steps; you tell them exactly where to click.

## Rules for you while doing this

- Never ask for, accept or write a secret (API keys, tokens, room links with keys, passwords). If the
  person pastes one, don't reuse it and tell them to replace it. Secrets go into the tool's own secret
  settings by the person.
- Rule files are read by every assistant, often in shared places. Real people's private details,
  customer data and internal numbers don't go in them.
- Don't overwrite existing instructions. Read them, then propose what moves into the source.
- Making the repository public, deleting, and anything sent in someone's name wait for the person's
  explicit "go".

## Steps

### 1. Find out what exists

Ask at most six questions in one message, each with a recommended answer:
1. Which assistants do you use, and where does each run? (terminal coding tool, web chat project,
   chat-room bot, scheduled agent…)
2. Who may approve a rule change? A name: the person alone, or a small named group. (Every file uses
   this name; nothing is assumed.)
3. Who reviews a change before approval: an assistant, a person, or nobody? (One is enough. An
   assistant is quick and always available; a person catches more.)
4. Is there a service whose operating rules belong here, and does it have end users who need their
   own rules? If its users keep instructions for their own assistants, see `references/user-rules.md`.
   (Decides which branches to create.)
5. Where should the backup go? (another git host, a cloud drive, a folder on your computer)
6. Should the rules be private (recommended) or public? Private sources can't be read by web chat apps
   directly; see `references/doors.md`.

Then collect the instructions that already exist: `CLAUDE.md`, `AGENTS.md`, `.cursor/rules`,
`GEMINI.md`, project instructions the person pastes from web chat apps, pinned messages in chat rooms.
List every rule you find with where it came from. Mark the ones that contradict each other; don't
pick a winner yourself.

### 2. Create the source

Copy `templates/` into a new repository (or a folder the person chooses) and fill it in:

| File | Holds |
|---|---|
| `RULES.md` | Entry point: what this is, who approves, reading order, one line per rule file. The person may name it `AGENTS.md` instead, so tools that read that file on their own pick it up when the source is open; use one name, not both |
| `rules/00-everyone.md` | Rules every assistant follows (from step 1, deduplicated, each with its reason) |
| `rules/10-<service>-operations.md` | Rules for running one service (only if step 1 named one) |
| `rules/20-<service>-users.md` | Rules for helping that service's end users (only if it has users) |
| `rules/agents/<assistant>.md` | What applies to one assistant only (its role, its limits) |
| `CHANGELOG.md` | One line per merged change: date, what, who asked, who approved |
| `.github/pull_request_template.md` | The change request form (`templates/github/`) |
| `.github/workflows/check-rules.yml` + `scripts/check-rules.mjs` | Checks every change for secrets, personal data, missing reasons and broken links |
| `.github/workflows/backup.yml` | The backup (see step 5) |

If the service's end users keep their own rules, set that up from `references/user-rules.md`: their
rules are theirs and never go into this source.

Put contradictions from step 1 into `RULES.md` under "Not decided yet" and ask the person to decide
them. Keep `rules/00-everyone.md` short: under about 40 rules. Long files get skimmed.

### 3. Open a door for every tool

For each assistant from step 1, produce its door from `references/doors.md` and the files in
`templates/connect/`. Show the person exactly what to paste where. Every door says the same three
things:
1. Read `RULES.md` and the files it lists, in order, before your first reply in a session.
2. When someone gives you a new standing instruction, don't keep it to yourself: propose it as a
   change to the source (step 4).
3. If the source can't be read, say so and stop instead of working from memory.

For chat rooms, the door is an entry message plus an acknowledgement: a new assistant answers
"Rules read: <version>" before anything else (`templates/connect/room-entry.md`).

### 4. Set up the one way to change a rule

The path is the same whoever starts it:

1. **Propose.** The assistant that received the instruction writes the change as a pull request using
   the template: the new or changed line, its reason, who asked, which file. An assistant without git
   access posts the proposed line to the person instead, in the template's words.
2. **Check.** `check-rules` runs automatically. The reviewer from step 1 (an assistant or a person) goes through
   `references/review.md`: conflicts, duplicates, one-assistant rules placed in the shared file,
   secrets or personal data, rules without reasons, vague wording.
3. **Approve.** Only the approver from step 1 merges. An approval relayed by another assistant is not
   an approval.
4. **Spread.** Doors read the source, so the change applies from each assistant's next session.
   Local copies update with `scripts/sync.sh` (optional; see `references/doors.md`).
5. **Record.** Add the line to `CHANGELOG.md` in the same pull request.

When a rule changes, rewrite the old line. Don't append a second version below it.

### 5. Set up the backup

Follow `references/backup.md`. The default is `templates/github/workflows/backup.yml`, which copies a
dated archive to the chosen place after every merge and once a week. Rules:
- Copy one way only, from the source to the backup. Nobody edits the backup.
- Keep every dated copy. Never overwrite or delete old ones automatically.
- The backup's credentials live only in the repository's secret settings, entered by the person.
- Do the first restore test together right after setup, then monthly (`references/backup.md`).

### 6. Check and hand over

Before you finish:
- Run `node scripts/check-rules.mjs` and fix what it reports.
- Every rule has a reason. Every rule file is listed in `RULES.md`.
- No secrets, keys, room links or real people's private details anywhere.
- Each door was shown to the person with where to paste it.
- Tell the person, in three lines or fewer: where the source is, how a rule gets changed, and when
  the first restore test is due.

## On an existing source

If `RULES.md` already exists, don't recreate it. Read it, run the checks, and propose only what is
missing (a door for a new assistant, a missing branch, the backup) as a pull request.
