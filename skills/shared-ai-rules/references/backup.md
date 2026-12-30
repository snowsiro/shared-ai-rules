# Backup

The source has history in git, but history lives in the same account as the source. If the account is
lost, locked or a repository is deleted, the history goes with it. The backup is a copy somewhere else.

## Rules

- **One direction.** The source is copied to the backup. Nothing is ever copied back automatically and
  nobody edits the backup. Two places that both get edited become two sources.
- **Somewhere else.** A different provider from the source (source on GitHub, backup in a cloud drive or
  on a disk). A second repository in the same account is not a backup.
- **Keep every copy.** Each backup is a dated archive. Old archives are never overwritten or deleted by
  the automation. Rule files are small; years of copies fit in a few megabytes. If the person
  wants pruning, they do it by hand.
- **Automatic.** A backup that depends on someone remembering will be missed.
- **No keys if it can be avoided.** The default below needs none.
- **Restore test.** A backup nobody has restored is a guess.

## Default: a folder your drive app already syncs

Works with Google Drive, iCloud Drive, OneDrive, Dropbox or an external disk, on macOS, Windows and Linux.
There is nothing to sign in to and no key to store: the drive's own app uploads the folder.

1. The person's drive app is installed and signed in on the computer that has `~/ai-rules`. If not, they
   install it from the drive's own website.
2. Pick or create a folder in the drive, for example "Backups". Find its path together:

   | Drive | Usually at |
   |---|---|
   | Google Drive, macOS | `~/Library/CloudStorage/GoogleDrive-<account>/My Drive/…` ("My Drive" is translated) |
   | Google Drive, Windows | `G:\My Drive\…` |
   | iCloud Drive, macOS | `~/Library/Mobile Documents/com~apple~CloudDocs/…` |
   | OneDrive, Windows | `C:\Users\<name>\OneDrive\…` |
   | Dropbox | `~/Dropbox/…` or `~/Library/CloudStorage/Dropbox/…` |

3. Run once: `node ~/ai-rules/scripts/sync.mjs --backup "<that folder>"`. It remembers the folder on this
   computer. macOS may ask once whether the terminal may access the folder; the person allows it.
4. Open the drive in a browser and check that `ai-rules-backup/rules-<version>-<id>.zip` is there.

From then on, every run of `sync.mjs` makes a new archive if the rules changed. The doors tell each assistant
to run it at the start of a session, so it happens by itself on any day the person works with one. It also
refreshes `ai-rules-backup/latest/`, the current files unpacked, for assistants that can read a drive but not
the repository (`doors.md`). `latest/` is a view, not a backup: it is replaced. The archives are never touched.

If the folder isn't reachable, the script says "Backup NOT made" and fails, so the assistant reports it.
Say this honestly: with this method nothing is backed up while the computer is off. The rules
usually change while someone is working on it, so that is rarely a problem.

## Without a computer that is on: GitHub Actions to Google Drive

Only if no computer of theirs runs an assistant regularly. It takes about 20 minutes in Google's developer
console, and is not for everyone: say so before starting.

[rclone](https://rclone.org/drive/) is retiring the shared Google connection that made this easy, so the
person needs their own:
1. Follow "Making your own client_id" on rclone's Drive page. Two things people miss: choose **Desktop app** as
   the client type, and **publish** the app. In "testing" mode the sign-in stops working after a week.
2. On their own computer: `rclone authorize "drive" "<client id>" "<client secret>" --drive-scope drive.file`.
   A browser opens; they sign in and allow access. The terminal prints a token in braces `{...}`. With
   `drive.file`, rclone sees only the files it created, not the rest of the Drive.
3. In the repository on GitHub: Settings → Secrets and variables → Actions → New repository secret, three
   times: `RCLONE_CLIENT_ID`, `RCLONE_CLIENT_SECRET`, `RCLONE_DRIVE_TOKEN` (the whole `{...}`). They paste the
   values there directly, not into any chat.
4. Copy `templates/github/optional/backup-drive.yml` to `.github/workflows/`. Optional variable
   `BACKUP_FOLDER`; default `ai-rules-backup`.
5. Run it once by hand (Actions → backup → Run workflow) and check that the archive appears in Drive.

**Set up before with rclone's shared connection?** It works until Google or rclone switches it off, then the
workflow fails. Move to the default above, or add your own client ID as described. A new client ID can't see the
old one's files, so use a new `BACKUP_FOLDER`; the old archives stay in Drive.

## Restore test

Do it once right after setup, then every few months (put a reminder in the person's calendar or a scheduled
task, if they agree).

1. Take the newest archive from the backup and unpack it into a new, empty folder.
2. In that folder run `node scripts/check-rules.mjs`. It must pass: every listed file is there.
3. The newest `CHANGELOG.md` line matches the source's newest line.
4. Write one line under "Restore tests" in `CHANGELOG.md`: `<date>: passed (archive <name>)`, or what failed.
   Save it like any change and run `sync.mjs` once more, so the backup has this line too.
