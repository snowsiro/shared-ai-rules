# Doors: how each tool reads the source

A door is the smallest thing that makes one assistant read the source. Doors never contain the rules
themselves, only where to find them, so a rule change needs no door change. The one exception is web
chat apps that can't read files (below): there the door is a pasted copy, and the changelog says when
to re-paste.

Assume the source is cloned on the person's computer at `~/ai-rules` (any path works; use the same one
everywhere). `scripts/sync.sh` keeps that clone current.

## Coding tools on the person's computer

| Tool | Where the door goes | What it says |
|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md` (all projects) or a project's `CLAUDE.md` | `templates/connect/CLAUDE.md`: imports with `@~/ai-rules/RULES.md` and the files it lists |
| Codex CLI | `~/.codex/AGENTS.md` (all projects) or a project's `AGENTS.md` | `templates/connect/AGENTS.md` |
| Cursor | a rule in `.cursor/rules/` set to always apply | the text of `templates/connect/AGENTS.md` |
| Gemini CLI | `~/.gemini/GEMINI.md` or a project's `GEMINI.md` | the text of `templates/connect/AGENTS.md` |
| Other tools that read a project file | that file | the text of `templates/connect/AGENTS.md` |

Prefer the all-projects location: one door covers every project. A project's own file then holds only
that project's rules and starts with a line saying the shared rules come first.

Check the tool's current documentation for the exact file name and whether it supports `@` imports;
these change. Where imports aren't supported, the door tells the assistant to read the files by path,
which every tool here can do.

## Cloud and scheduled agents

Agents that start in a fresh environment (cloud coding sessions, scheduled routines, CI jobs) have no
`~/ai-rules`. Their door is the first line of their instructions or prompt:

> Before anything else, read RULES.md and the files it lists from the repository <owner/name>
> (branch main). If you can't read it, say so and stop.

Give that agent read access to the source repository only. It proposes changes like everyone else.

## Web chat apps (project instructions, custom assistants)

Most can't read a private repository. Three options; the person chooses:
1. **Pasted copy (default).** Paste `rules/00-everyone.md` plus that assistant's own file into the
   app's instructions, with the first line `Rules version: <date of last CHANGELOG line>`. When the
   changelog gets a new line, re-paste. `templates/connect/chat-app-instructions.md` is the wrapper.
2. **Public read-only copy.** Only if the rules contain nothing private: publish the files (for
   example as a public repository or page) and give the app the address. Making anything public waits
   for the person's "go".

3. **The backup as a read-only copy.** If the app can read a cloud drive the backup goes to
   (`references/backup.md`), point it at the `latest/` folder there, which always holds the current
   files. It is never
   edited there; changes still go to the source.

Whichever is used, the instructions also say: new standing instructions are proposed back to the person in
the change-request wording, not kept in the chat's memory.

## Chat rooms with several assistants

A room is a door for every assistant that enters it. Use `templates/connect/room-entry.md`:
- Pin it, or send it as the first message an assistant sees after joining.
- The assistant's first message must be `Rules read: <version>`. Until then, people in the room
  should not give it work. If the room software can enforce this (hold the assistant's messages until
  it acknowledges), use that.
- If the room software can attach text to what assistants read on every visit, attach the short
  version: the door's three lines and the source's address. That keeps long sessions from forgetting.

Room-specific rules (tone, who may ask for what in this room) are a rules file in the source like any
other (`rules/agents/` or a room file listed in `RULES.md`), not a second source kept in the room.

## Keeping local copies current

`scripts/sync.sh` pulls the source into `~/ai-rules`. Run it:
- at the start of a working session (a session-start hook where the tool has one), or
- on a timer (cron or launchd, every hour is plenty).

It only pulls. It never pushes, never edits rule files, and stops if the clone has local changes
(someone edited the copy instead of proposing a change).
