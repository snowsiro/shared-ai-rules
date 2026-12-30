---
name: shared-ai-rules
description: Sets up one source of rules that every AI assistant a person uses reads, whatever tool it runs in (Claude Code, Codex, Cursor, Gemini, ChatGPT, chat-room bots), as strict or as light as they want. Use when someone says their AIs follow different rules, wants "one place for all my AI rules", wants new AIs to read the rules before speaking, wants rule changes from any assistant to land in one place with a backup, or wants to change that setup later ("change my rules setup", "add a new assistant").
license: MIT
compatibility: Works with any agent that reads SKILL.md. Assumes git and a GitHub account. The check and sync scripts need Node 20 or newer.
---

# Shared AI rules

The person works with several AI assistants. Each one was told things in a different place: a
`CLAUDE.md` here, a project instruction there, a message in a chat room. The instructions drift apart,
and a newly added assistant knows none of them. You fix this by setting up:

1. **One source**: a GitHub repository of plain Markdown rule files, with history and undo.
2. **Branches of rules** inside it: rules for all of the person's assistants, and, only if needed, rules for
   running a particular service and for helping that service's end users. Read in that order.
3. **A door for every tool**: a short line or message per tool that makes it read the source.
4. **One way to change a rule**, as light or as strict as the person picks. No assistant edits its own
   private copy.
5. **A backup elsewhere**, copied one way and automatically, with a restore test.

**The person's own rules and way of working win** over every default here: they choose the level and which
starter rules they keep, and can change it later (`references/choices.md`, read it first). Keep the reason next
to every rule: a rule without a reason gets dropped or misapplied by the next assistant. Write the rule files in
the person's language.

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

Look before asking: if `RULES.md` (or `~/ai-rules/RULES.md`) exists, go to "On an existing source". Read the
instruction files you can reach: `~/.claude/CLAUDE.md`, `CLAUDE.md`, `AGENTS.md`, `~/.codex/AGENTS.md`,
`.cursor/rules`, `GEMINI.md`. Then ask at most four questions in one message, in plain words, each with a
recommended answer. Letter the questions, so that numbers always mean rules from the list:
- **A. Which assistants do you use, and where?** Name the ones you already found. For web chat apps and chat
   rooms, ask them to paste the instructions those have now (without keys or private links).
- **B. How strict should changing a rule be?** Light, standard or strict, one line each, and which you recommend
   (`references/choices.md`)
- **C. Where should the backup go?** Recommend the drive whose app they already have on this computer
- **D. Which starter rules to drop or change?** The numbered list from `references/choices.md`

End with: "If it all looks good, just answer 'as recommended'." That answer must be enough to finish.

Assume, and say so in one line: they approve changes themselves, and the repository is private. Ask only if
it matters: who reviews (strict level); whether a service's operating rules belong here (they mentioned one),
and whether its users keep instructions for their own assistants (then see `references/user-rules.md`).

List every rule you found with where it came from. Mark the ones that contradict each other; don't pick a
winner yourself: show each pair and ask, or put it under "Not decided yet". Most people's rules come without a
reason: propose one for each and say which reasons are your guess, so they can correct them in one go (in the
file it is just "Why: …").
If you don't know the person's name, ask for it with the questions; it stands in the files.

### 2. Create the source

The person needs a private GitHub repository. If you can run commands and `gh` is signed in, offer to run
`gh repo create <name> --private --clone` after their yes; otherwise tell them: github.com → + → New
repository → Private → Create. Clone it to `~/ai-rules` (`references/doors.md`), then copy from `templates/`
and fill it in. If git doesn't know who they are yet, set their name and GitHub's no-reply
address for this repository:

| File | Level | Holds |
|---|---|---|
| `RULES.md` | all | Entry point: what this is, "My setup", who approves, reading order, one line per rule file. The person may name it `AGENTS.md` instead, so tools that read that file on their own pick it up when the source is open; use one name, not both |
| `rules/00-everyone.md` | all | Rules every assistant follows: the person's own from step 1 first, then the starter rules they kept, deduplicated, each with its reason |
| `rules/10-<service>-operations.md` | if needed | Rules for running one service |
| `rules/20-<service>-users.md` | if needed | Rules for helping that service's end users |
| `rules/agents/<assistant>.md` | if needed | What applies to one assistant only (its role, its limits) |
| `CHANGELOG.md` | all | One line per change: version, what, who asked, who approved |
| `scripts/check-rules.mjs`, `scripts/sync.mjs` | all | Checks the files; gets the newest rules and makes the backup |
| `.github/pull_request_template.md` | standard, strict | The change request form (from `templates/github/`) |
| `.github/workflows/check-rules.yml` | standard, strict | Runs the check on every change (from `templates/github/workflows/`) |

Don't copy `templates/connect/` (doors go to the tools) or `templates/github/optional/` into the source. Parts
marked `{{light: …}}` or `{{standard, strict: …}}` stay only for that level, without the marker.

If the service's end users keep their own rules, set that up from `references/user-rules.md`: their
rules are theirs and never go into this source.

Keep `rules/00-everyone.md` short: under about 40 rules. Long files get skimmed.

### 3. Open a door for every tool

For each assistant from step 1, produce its door from `references/doors.md` and the files in
`templates/connect/`. Place the ones you can reach yourself after the person's yes (add to an existing file,
never replace it); for the others, show exactly what to paste where. Then clear the old copies, or the assistant keeps
following both: list every place whose old instructions have moved into the source (rule files, the instruction
field of a chat app) and, after the person's yes, remove them there, or tell them which text to delete.
Every door says the same three things:
1. Read `RULES.md` and the files it lists, in order, before your first reply in a session.
2. When someone gives you a new standing instruction, don't keep it to yourself: propose it as a
   change to the source (step 4).
3. If the source can't be read, say so and stop instead of working from memory.

For chat rooms, the door is an entry message plus an acknowledgement: a new assistant answers
"Rules read: <version>" before anything else (`templates/connect/room-entry.md`).

Have the person test each door with the question in `references/doors.md`. A door nobody tested is a guess.

### 4. Set up the one way to change a rule

The path depends on the level, never on who starts it:

1. **Propose.** The assistant that received the instruction writes the exact line, its reason, who asked and
   which file. Light: in the chat. Standard and strict: as a pull request with the template. An assistant
   without git access posts it to the person instead, in the template's words.
2. **Check.** `check-rules` runs (light: the assistant runs it; otherwise GitHub does). Then
   `references/review.md`: conflicts, duplicates, one-assistant rules placed in the shared file, private
   data, vague wording. At strict, someone other than the writer does this.
3. **Approve.** Light: the approver's yes to the exact line; then the assistant saves it to `main`
   (commit and push) and runs `scripts/sync.mjs`, so the backup has it at once. Standard and
   strict: only the approver merges. The first time, give the link and say what to look at ("Files changed") and
   which button merges it. An approval relayed by another assistant is not an approval.
4. **Spread.** Doors read the source, so the change applies from each assistant's next session. Pasted
   copies (web chat apps) need re-pasting: say which.
5. **Record.** The line in `CHANGELOG.md` is part of the same change. A second change on one day is
   version `<date>.2`.

When a rule changes, rewrite the old line. Don't append a second version below it.

### 5. Set up the backup

Follow `references/backup.md`. The default needs no keys: `sync.mjs` puts a dated archive into a folder the
person's drive app already syncs. Rules:
- Copy one way only, from the source to the backup. Nobody edits the backup.
- Keep every dated copy. Never overwrite or delete old ones automatically.
- Do the first restore test together right after setup.

If they don't want one now, write "none yet" under "My setup" and add it to "Not decided yet"; don't block on it.

### 6. Check and hand over

Before you finish:
- Run `node scripts/check-rules.mjs` in the source and fix what it reports. If it stops something that is public
  on purpose (a shop's address), add it to `scripts/check-allow.txt` as `<exact text>  # why`, after the person agrees.
- "My setup" says what the person chose, and nothing they dropped came back.
- No secrets, keys, room links or real people's private details anywhere.
- Each door was placed or shown to the person with where to paste it, and tested.
- Tell the person, in four lines or fewer: where the source is, how a rule gets changed, whether the backup
  worked, and that "change my rules setup" changes any of this later.

## On an existing source

If `RULES.md` already exists, don't recreate it. If the person wants something else than before, follow
"Changing it later" in `references/choices.md`. Otherwise read it, run the check, and propose only what is
missing (a door for a new assistant, "My setup", the backup), changed the way their level says. A source that
still has `scripts/sync.sh` or a Drive backup workflow without its own client ID was made by an older version
of this skill: propose `sync.mjs` and the new backup (`references/backup.md`), and update the doors that name the old script.
