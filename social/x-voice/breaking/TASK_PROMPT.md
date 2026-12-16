# Prompt for the hourly scheduled task "Hotcoin X BREAKING check"

Created only after Alex approves. Fresh session per run, Publer connector only, cron `0 * * * *` (hourly).

---
Hourly BREAKING check for Hotcoin's main X account.

1. In the sandbox repo, run `git fetch origin claude/project-thread-cz0p38 && git checkout claude/project-thread-cz0p38`
   (until the branch is merged; after that use the default branch).
2. Read CLAUDE.md, social/x-voice/IDENTITY.md and social/x-voice/breaking/RUNBOOK.md, then follow the runbook
   exactly, using social/x-voice/breaking/config.json for mode and caps.
3. Most runs end with "skip". That is the expected result. Never post anything that fails a single rule in the runbook.
4. If you post or save a draft, or skip a candidate scoring 7 or more, add the row to log.md, commit and push to the
   same branch. Finish with one line: what you posted (with the X link) or why you skipped.
