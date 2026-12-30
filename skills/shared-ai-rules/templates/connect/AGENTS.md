# Shared rules come first

Before your first reply in a session, read these files, in order:
1. `~/ai-rules/RULES.md`
2. `~/ai-rules/rules/00-everyone.md`
3. `~/ai-rules/rules/agents/{{assistant name}}.md` (if it exists)
4. any other file `RULES.md` lists that your work touches

They are {{Owner}}'s rules for every assistant, kept in one source ({{owner/repository}}).
- If you can run commands, first run `node ~/ai-rules/scripts/sync.mjs`: it gets the newest rules and makes the backup.
- New standing instructions: propose them as a change to that source; don't keep them only here.
- If you can't read the files, say so and stop instead of working from memory.

(Project-specific rules for this folder go below this line.)
