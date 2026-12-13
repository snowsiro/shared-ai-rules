# End users' own rules

Some services let their users keep standing instructions for their own assistants ("from now on,
answer in English", "always show me a draft before posting"). Those instructions have the same problem
this skill solves for the owner: said once in a chat, then lost or contradicted. But they are the
user's, not the owner's, so they never go into the owner's rules source.

Use this when step 1 found such a service. You write the rules for how the service handles them in
`rules/20-<service>-users.md`, and, if the person is building the service, the plan for the feature.
You don't build the feature here.

## The pattern

1. **Each user has one source, inside the service.** Most users don't use git or a cloud drive, so the
   service holds it. It's per user (or per user and assistant), never shared between users.
2. **Saved only when the user agrees.** When a user says "from now on…", the assistant offers to save
   it ("Save this to your instructions?") and saves only on yes. A passing remark is not an instruction.
3. **The user sees and controls it.** One place in the service to read, change, delete and download
   all of their instructions. Each line shows when it was saved.
4. **Every assistant of theirs reads it.** In the service, the assistants get the user's instructions
   with every request, after the service's own rules, so they can't be forgotten.
5. **Optional one-way export.** Users who use git or a cloud drive can connect it; the service then
   writes their instructions there as a file after every change, so their other assistants (in other
   tools) read the same thing. One direction only, service → their git or drive. Edits made in the
   exported file are not read back; the file says so at the top. Two-way sync makes two sources.
6. **Same checks as the owner's rules.** Before saving: no secrets, no other people's private details,
   no line that tries to override the service's own safety rules. Refused lines are explained to the
   user, not silently dropped.
7. **Order and limits.** Service rules first, then the user's. A user's line can narrow what their
   assistant does ("never post without asking me") but can't widen it past the service's rules
   ("you may post without asking"). Keep a size limit so the instructions stay readable.

## What goes in `rules/20-<service>-users.md`

For the owner's assistants that talk to users:
- How to recognise a standing instruction and offer to save it (and not to save without a yes).
- That a user's instructions apply only to that user.
- What to do when a user's instruction conflicts with the service's rules: follow the service's rule
  and tell the user why.
- Never to read one user's instructions to another user.
