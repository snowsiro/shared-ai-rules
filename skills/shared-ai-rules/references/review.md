# Reviewing a rule change

The reviewer goes through this list for every change request and writes the result as a comment on it. At the
*standard* level that is the assistant that wrote the change; at *strict*, a second assistant or person. At
*light* the assistant checks points 1 to 6 itself before showing the line. The reviewer doesn't merge. If anything fails, the
comment proposes the fixed wording so the approver can accept it in one step.

## Checklist

1. **Conflict.** Does the new line contradict any rule in any file the same assistants read? Search
   for the subject, not just the words ("informal tone" vs "always formal"). A conflict is listed with
   both lines and both files; the approver decides, the reviewer doesn't.
2. **Duplicate.** Does the same rule already exist, maybe worded differently, here or in another file?
   Then the change edits the existing line instead of adding one.
3. **Right file.** A rule for one assistant goes in `rules/agents/<assistant>.md`, not in
   `00-everyone.md`. A rule for one service goes in that service's file. Rules for end users never go
   in the operating rules, and the other way round.
4. **Reason.** The line says why. "Because the owner said so" is a weak reason; the reason behind it
   is usually known (what went wrong, what it protects).
5. **Clear and checkable.** Someone else could tell whether the rule was followed. "Be careful with
   money" fails; "Prices, refunds and payments are decided by the owner. Ask." passes.
6. **No secrets or private data.** No keys, tokens, passwords, links with keys, real customer data,
   phone numbers, home addresses, health details. The automatic check catches patterns; the reviewer
   catches the rest (a name next to a private fact).
7. **Old line rewritten.** If it replaces a rule, the old line is changed or removed, not left above
   the new one.
8. **Changelog.** `CHANGELOG.md` has one new line at the top: version, what changed, who asked, who approves. A
   second change on the same day gets `.2` after the date.
9. **Send-without-draft lists.** A new line in an assistant's "Approved to send without a draft"
   names what, where and the limits, and who approved it when. "Anything about X" is too wide.
10. **Doors.** If the change affects pasted copies (web chat apps), the comment says "re-paste needed"
   and lists them.

## Result

End the comment with one of:
- `Review: ready to approve`
- `Review: ready after the fixes above` (each fix as exact wording)
- `Review: needs the approver's decision` (a conflict or a question only the approver can answer)

## Who can ask for a change

Anyone the approver works with may ask; asking changes nothing by itself. A change request written by
an assistant on behalf of someone names that someone. An approval passed on by another assistant is
not an approval.
