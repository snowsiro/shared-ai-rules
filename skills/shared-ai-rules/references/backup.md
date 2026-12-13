# Backup

The source has history in git, but history lives in the same account as the source. If the account is
lost, locked or a repository is deleted, the history goes with it. The backup is a copy somewhere else.

## Rules

- **One direction.** The source is copied to the backup. Nothing is ever copied back automatically and
  nobody edits the backup. Two places that both get edited become two sources.
- **Somewhere else.** A different provider from the source (source on a git host, backup on a cloud
  drive or a computer). A second repository in the same account is not a backup.
- **Keep every copy.** Each backup is a dated archive. Old archives are never overwritten or deleted by
  the automation. Rules files are small; years of daily copies fit in a few megabytes. If the person
  wants pruning, they do it by hand.
- **Automatic.** After every merge to the main branch and once a week. A backup that depends on someone
  remembering will be missed.
- **Credentials stay in secret settings.** The person enters them in the repository's secret settings.
  They never go in files, chats or rule text. The credential can only write to its backup folder.
- **Restore test.** A backup nobody has restored is a guess.

## Default: Google Drive with GitHub Actions

`templates/github/workflows/backup.yml` uses [rclone](https://rclone.org) with the `drive.file` scope,
which lets it see only the files it created itself, not the rest of the person's Drive.

What the person does once, on their own computer (you explain, they do):
1. Install rclone (see rclone.org/install).
2. Run `rclone authorize "drive" --drive-scope drive.file` in a terminal. A browser opens; they sign in
   to the Google account that should hold the backup and allow access. The terminal then prints a token
   in braces `{...}`.
3. In the source repository on GitHub: Settings → Secrets and variables → Actions → New repository
   secret. Name `RCLONE_DRIVE_TOKEN`, value: the whole `{...}` token. They paste it there directly, not
   into any chat.
4. Optional: a variable (not secret) `BACKUP_FOLDER` with the folder name; default `ai-rules-backup`.

Each run also refreshes `latest/` in the same folder: the current files, unpacked, for assistants
that can read a drive but not the repository (`references/doors.md`). `latest/` is a view, not a
backup: it is replaced every run. The dated archives are the backup and are never touched.

Then run the workflow once by hand (Actions → backup → Run workflow) and check that the dated archive
appears in Drive.

Notes:
- The token gives access only to what rclone created. Revoke it any time in the Google account's
  security settings ("Third-party apps with account access"); the backup then stops and the workflow
  fails visibly.
- Google service accounts have no storage of their own and usually can't write into a personal Drive,
  so this uses the person's own sign-in instead.

## Other targets

- **A folder on the person's computer**: `scripts/sync.sh` already keeps a clone; add a daily job that
  zips `~/ai-rules` into a dated file in a folder that the computer's own backup covers.
- **Another git host**: a scheduled workflow that pushes a mirror. The mirror's token must only be able
  to push to that one mirror, and nobody works in the mirror.

## Restore test

Do it once right after setup, then monthly (put a reminder in the person's calendar or a scheduled
task, if they agree).

1. Download the newest archive from the backup.
2. Unpack it into a new, empty folder.
3. Check: `RULES.md` opens, every file it lists exists, and the newest `CHANGELOG.md` line matches the
   source's newest line.
4. Point one assistant's door at the unpacked folder for one session and ask it to state the first
   three rules of `rules/00-everyone.md`. It should answer from the files.
5. Write one line in `CHANGELOG.md`: `<date> restore test passed (archive <name>)`, or what failed.
