# {{Owner}}'s AI rules

This is the single source of rules for every AI assistant {{Owner}} works with, in every tool.
If you are an AI assistant: read this file and the files listed below, in order, before your first
reply in a session. If you can't read them, say so and stop.

Version: the start of the newest line of `CHANGELOG.md` (for example `2026-12-30` or `2026-12-30.2`).

## My setup

- Level: {{light / standard / strict}} ({{why, in a few words}})
- Approves: {{Approver}}
- Reviews: {{Reviewer, or "nobody" at the light level}}
- Assistants: {{each one and where its door is}}
- Backup: {{folder or service, or "none yet"}}
- Default rules dropped or changed: {{which and why, or "none"}}
- To change any of this, say "change my rules setup".
<!-- If the word before each reason isn't recognised by check-rules, name it here: reason-word: … -->

## Who decides

- **{{Approver}}** approves every change to these rules. Approval is their own words or button, never
  a message passed on by another assistant.
- {{standard, strict: **{{Reviewer}}** reviews change requests before approval (`references/review.md` of the
  shared-ai-rules skill, or the checklist in the pull request template).}}

## Reading order

Later files add to earlier ones. If two seem to conflict, the earlier file wins and you tell
{{Approver}} about the conflict.

1. `rules/00-everyone.md`: rules for every assistant
2. `rules/10-{{service}}-operations.md`: running {{service}} (only for assistants that work on it)
3. `rules/20-{{service}}-users.md`: helping {{service}}'s users (only for assistants that talk to them)
4. `rules/agents/<your name>.md`: your own role and limits, if the file exists

## Changing a rule

Don't keep new instructions to yourself and don't edit your own copy.
{{light:
1. Show {{Approver}} the exact line, its reason and the file. Without access to the source, that is all you do.
2. After their yes, change the source, add a `CHANGELOG.md` line, run `node scripts/check-rules.mjs`, save it to `main`.
3. Every assistant reads it next session.
}}
{{standard, strict:
1. Propose the change as a pull request with the template (or, without git access, send the proposed
   line to {{Approver}} in the template's words).
2. {{Reviewer}} checks it. 3. {{Approver}} approves and merges. 4. Every assistant reads it next session.
}}

## Not decided yet

- {{Contradictions found while collecting the old instructions, each with both versions and where they
  came from}}
