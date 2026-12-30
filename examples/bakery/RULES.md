# Mina's AI rules

This is the single source of rules for every AI assistant Mina works with, in every tool.
If you are an AI assistant: read this file and the files listed below, in order, before your first
reply in a session. If you can't read them, say so and stop.

Version: the start of the newest line of `CHANGELOG.md` (for example `2026-12-13` or `2026-12-13.2`).

## My setup

- Level: strict (two of the assistants talk to customers)
- Approves: Mina
- Reviews: Coder
- Assistants: Coder (`~/.claude/CLAUDE.md`), Newsletter (pasted into its instructions), Order bot (pasted into the shop chat's bot settings)
- Backup: Mina's Google Drive folder "Backups", from her laptop
- Default rules dropped or changed: "keep a record of what I approved" dropped (Mina finds it too much for a small shop)
- To change any of this, say "change my rules setup".

## Who decides

- **Mina** approves every change to these rules. Approval is her own words or button, never a message
  passed on by another assistant.
- **Coder** (the terminal coding assistant) reviews change requests before approval, using the
  checklist in the pull request template.

## Reading order

Later files add to earlier ones. If two seem to conflict, the earlier file wins and you tell Mina.

1. `rules/00-everyone.md`: rules for every assistant
2. `rules/10-shop-operations.md`: running the shop and its order page
3. `rules/20-shop-customers.md`: talking to customers
4. `rules/agents/<your name>.md`: your own role and limits (Coder, Newsletter, Order bot)

## Changing a rule

Don't keep new instructions to yourself and don't edit your own copy.
1. Propose the change as a pull request with the template (or, without git access, send the proposed
   line to Mina in the template's words).
2. Coder checks it. 3. Mina approves and merges. 4. Every assistant reads it next session.

## Not decided yet

- Order bot: Mina's old instructions say "always formal", the newsletter's say "friendly and casual".
  Which tone for customers? (Until decided: formal.)
