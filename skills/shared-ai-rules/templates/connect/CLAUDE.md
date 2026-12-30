# Shared rules come first

@~/ai-rules/RULES.md
@~/ai-rules/rules/00-everyone.md
@~/ai-rules/rules/agents/{{assistant name}}.md

These are {{Owner}}'s rules for every assistant, kept in one source ({{owner/repository}}).
- At the start of a session, run `node ~/ai-rules/scripts/sync.mjs`: it gets the newest rules and makes the backup. If it shows a newer version than the one you loaded, read the files again.
- Also read the other files `RULES.md` lists when your work touches them.
- New standing instructions: propose them as a change to that source; don't keep them only here.
- If the files above didn't load, say so and stop instead of working from memory.

(Project-specific rules for this folder go below this line.)
