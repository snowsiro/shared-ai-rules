# Running {{service}}

For assistants that build, operate or support {{service}}. Read after `00-everyone.md`.
Rename this file to `10-<service>-operations.md` and list it in `RULES.md`. One file per service.

- Where the code and its own rules are: {{repository}}. Its `AGENTS.md`/`CLAUDE.md` holds the project
  rules; this file holds only what applies across all work on {{service}}. Why: project rules belong
  next to the code; this file shouldn't repeat them.
- Who approves merges and deploys for {{service}}: {{name}}. Why: {{reason}}.
- {{Rule}}. Why: {{reason}}.
