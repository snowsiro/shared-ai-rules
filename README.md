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
4. **One way to change a rule**: whoever is told something new proposes it as a change; a reviewer
   (an assistant or a person) checks it for conflicts, duplicates, secrets and missing reasons; only
   the approver you name approves. An approval passed on by another assistant doesn't count.
   Anything that goes out under your name (posts, newsletters, messages) is shown as a draft first.
5. **A backup elsewhere**: a dated copy to Google Drive after every change, one direction only, with a
   restore test.

It doesn't depend on any one tool or chat service. A chat room is just one more door.

If you run a service whose users keep instructions for their own assistants, it also lays out how to
handle theirs: one source per user inside the service, saved only when they agree, and an optional
one-way export to their own git or drive.

## Install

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

It asks at most six questions (which assistants, who approves, who reviews, which branches, where the
backup goes, private or public), collects your existing instructions, shows you where they contradict
each other, and builds the source. You do the steps that need your accounts: creating the repository,
signing in for the backup, pasting each door where it belongs. It tells you exactly where.

See [`examples/bakery`](examples/bakery) for a finished source.

## What's inside

```
skills/shared-ai-rules/
  SKILL.md                  the steps the assistant follows
  references/doors.md       how each kind of tool reads the source
  references/review.md      the change review checklist
  references/backup.md      backup rules, Google Drive setup, restore test
  references/user-rules.md  your service's users' own rules
  templates/                RULES.md, rule files, changelog, doors, PR template,
                            check and backup workflows, sync script
examples/bakery/            a filled-in source that passes the check
tests/                      npm test: the check against the example and broken copies
```

## Safety

- The skill never asks for keys. You put them in your repository's secret settings yourself.
- `check-rules` blocks changes that contain things that look like keys, links with keys, email
  addresses or phone numbers, and rules without a reason.
- The backup can only see the files it created in your Drive.

## License

[MIT](LICENSE)
