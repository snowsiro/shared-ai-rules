# Doors: how each tool reads the source

A door is the smallest thing that makes one assistant read the source. Doors never contain the rules
themselves, only where to find them, so a rule change needs no door change. The one exception is web
chat apps that can't read files (below): there the door is a pasted copy, and the changelog says when
to re-paste.

Assume the source is cloned on the person's computer at `~/ai-rules` (any path works; use the same one
everywhere). Clone it once with `gh repo clone <owner/repository> ~/ai-rules`: [GitHub's command-line
tool](https://cli.github.com) signs in through the browser (`gh auth login`), which a private repository needs.
Without it, `git clone https://github.com/<owner/repository> ~/ai-rules` works where git is already signed in.
On Windows, `~` is `C:\Users\<name>`, and not every shell there understands `~`. Write the full path into the doors,
in quotes and with forward slashes, which works in PowerShell, cmd and Git Bash alike:
`node "C:/Users/<name>/ai-rules/scripts/sync.mjs"`.

**Test every door.** After placing it, start a new session in that tool and ask: "Which rules version did you
read, and what is the first rule?" A wrong or missing answer means the door doesn't work, whatever the tool's
settings look like.

## Coding tools on the person's computer

| Tool | Where the door goes | What it says |
|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md` (all projects) | `templates/connect/CLAUDE.md`: imports with `@~/ai-rules/RULES.md` and the files it lists |
| Codex CLI | `~/.codex/AGENTS.md` (all projects) or a project's `AGENTS.md` | `templates/connect/AGENTS.md` |
| Cursor, all projects | Customize → Rules → User Rules | the text of `templates/connect/AGENTS.md` |
| Cursor, one project | `.cursor/rules/shared-rules.mdc` | `templates/connect/cursor.mdc`. The file must end in `.mdc` and start with `alwaysApply: true`; a plain `.md` file there is ignored |
| Claude desktop app, web and phone (chats) | Settings → Your Claude → Instructions, or a project's instructions | a pasted copy, see "Web chat apps". Only its coding sessions read `~/.claude/CLAUDE.md` |
| Gemini CLI | `~/.gemini/GEMINI.md` or a project's `GEMINI.md` | the text of `templates/connect/AGENTS.md` |
| Other tools that read a project file | that file | the text of `templates/connect/AGENTS.md` |

Prefer the all-projects location: one door covers every project. A project's own file then holds only
that project's rules and starts with a line saying the shared rules come first.

**Claude Code: don't put the imports in a project's `CLAUDE.md`.** Files outside the project need the person's
approval the first time, in a dialog that appears once; if it's declined, the rules silently never load, and
cloud sessions don't have the files at all. In `~/.claude/CLAUDE.md` they load without a dialog. If it has to
be the project's file, use the text of `templates/connect/AGENTS.md`, and test the door.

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
   app's instructions, with the first line `Rules version: <start of the newest CHANGELOG line>`. When the
   changelog has a new line about one of those files, re-paste; other lines don't matter to this app, so its
   version may be older than the newest. `templates/connect/chat-app-instructions.md` is the wrapper.
   - **Replace the old instructions**, don't paste below them: what's left there keeps counting.
   - **Mind the length.** The field for all chats can be short (ChatGPT's custom instructions: reportedly
     about 1,500 characters), and text over a limit gets cut or refused. Put the copy where there is room: a
     ChatGPT project, a Gemini Gem, a Claude project. The person then writes in that project or Gem. Check that the last line arrived.
   - Gemini's "Instructions for Gemini" expire after 18 months; note the date under "My setup" if you use them.
2. **Public read-only copy.** Only if the rules contain nothing private: publish the files (for
   example as a public repository or page) and give the app the address. Making anything public waits
   for the person's "go".
3. **The backup as a read-only copy.** If the app can read the cloud drive the backup goes to
   (`references/backup.md`), point it at `ai-rules-backup/latest/` there. It holds the files from the last
   run of `sync.mjs` and is never edited; changes still go to the source.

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

`node ~/ai-rules/scripts/sync.mjs` gets the newest rules, prints their version and makes the backup if one is
set up. It needs [Node](https://nodejs.org) 20 or newer and works on macOS, Windows and Linux.

The doors for tools that can run commands tell the assistant to run it at the start of a session. The first
time, the tool asks the person whether the command may run; choosing "always allow" for exactly this command
keeps it from asking each time. A session-start hook does the same where a tool has one.

It never pushes and never edits rules. If the copy has edits that aren't in the source, it doesn't update and
says so.
