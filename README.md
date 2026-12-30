# shared-ai-rules

**One source of rules for all your AI assistants, whatever tool each one runs in.**

[한국어](README.ko.md)

You work with a coding assistant in the terminal, a chat assistant in a web app, a bot in a team chat
room. Each was told things in a different place. The instructions drift apart, two assistants follow
different rules, and every new assistant starts knowing none of them.

This [Agent Skill](https://agentskills.io) (Claude Code, Codex, Cursor, Gemini CLI and others that read
`SKILL.md`) sets up:

1. **One source**: a git repository of plain Markdown rule files, with history and undo.
2. **Branches of rules**: rules for every assistant, rules for running a service, rules for helping that
   service's users. Read in that order; each rule carries its reason.
3. **A door for every tool**: a short line or message that makes each assistant read the source, in
   `CLAUDE.md`, `AGENTS.md`, a web app's instructions, or a chat room's entry message. New assistants
   confirm `Rules read: <version>` before they speak.
4. **One way to change a rule**, as strict as you like:

   | | Light | Standard | Strict |
   |---|---|---|---|
   | Fits | one person, a few assistants | customers or a team notice what they do | several people, or assistants that send, pay or handle private data |
   | A rule changes when | you say yes in the chat | you merge the pull request | the named approver approves, after a separate reviewer |

   At every level: no secrets written down, a go-ahead before anything that can't be undone, approval only
   from a person, other people's private details stay private.
5. **A backup elsewhere**: a dated copy in your Google Drive, iCloud, OneDrive or Dropbox folder whenever the
   rules changed. One direction only, no keys to store, with a restore test.

It doesn't depend on any one tool or chat service. A chat room is just one more door.

If you run a service whose users keep instructions for their own assistants, it also lays out how to
handle theirs: one source per user inside the service, saved only when they agree, and an optional
one-way export to their own git or drive.

## Install

You need a GitHub account, git, and [Node](https://nodejs.org) 20 or newer. Works on macOS, Windows and Linux.

```sh
npx skills add snowsiro/shared-ai-rules
```

Or copy the folder yourself. For Claude Code:

```sh
git clone https://github.com/snowsiro/shared-ai-rules
cp -r shared-ai-rules/skills/shared-ai-rules ~/.claude/skills/
```

For other tools, put `skills/shared-ai-rules/` wherever your tool loads skills from.

## Use

Tell your assistant something like:

> My AIs all follow different rules. I want one place for the rules that every one of them reads, and a
> backup on Google Drive.

It asks four questions, each with a recommended answer: which assistants, how strict, where the backup goes, and
which starter rules to drop or change. Answering "as recommended" is enough. Then it collects your existing
instructions, shows you where they contradict each other, and builds the source. **Your own rules come first**; the
starter rules only fill the gaps. You do the steps that need your accounts; it tells you exactly where to click.

**Changed your mind?** Say "change my rules setup" ("make it lighter", "I have a new assistant"). It shows which
lines would change, and leaves the rules you wrote alone.

Starting a new app or website too? [project-foundations](https://github.com/snowsiro/project-foundations) sets up its
design, security and workflow rules, and points here instead of repeating yours.

See [`examples/bakery`](examples/bakery) for a finished source.

## What's inside

```
skills/shared-ai-rules/
  SKILL.md                  the steps the assistant follows
  references/choices.md     levels, starter rules to pick from, changing your setup later
  references/doors.md       how each kind of tool reads the source
  references/review.md      the change review checklist
  references/backup.md      backup rules, drive folder setup, restore test
  references/user-rules.md  your service's users' own rules
  templates/                RULES.md, rule files, changelog, doors, PR template,
                            rules check, sync and backup script
examples/bakery/            a filled-in source that passes the check
tests/                      npm test: the check, the sync and backup script, the example
```

## Safety

- The skill never asks for keys. You put them in your repository's secret settings yourself.
- `check-rules` blocks changes that contain things that look like keys, links with keys, email
  addresses or phone numbers, and rules without a reason. Something public on purpose goes on a short list of
  exceptions, with a reason.
- The backup writes only into its own folder and never changes or deletes an old copy.

## License

[MIT](LICENSE)
