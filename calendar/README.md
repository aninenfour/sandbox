# Shared content calendar and posting guard

Approved by Alex on Dec 17, 2026: **plan A, shadow week first.**
Live view: "Hotcoin content calendar" artifact (https://claude.ai/artifact/1YwwEJJ1zDCLHGTiY3aVqB). All times UTC+8.

- `slots.json`: every time lane, its one owner pipeline, and the daily cap and min gap for each Publer account.
- `calendar_guard.py`: run it right before any `submit_publer_posts` or `publish.py`. No dependencies, and it never writes to Publer.

## Shadow mode (now until Alex approves enforcement)
Every routine adds one step before it schedules a post, and **still posts as it does today**:

1. `git fetch origin claude/pexels-pixabay-api-access-7iwjqa` and `git show FETCH_HEAD:calendar/slots.json > /tmp/slots.json`
   (and the same for `calendar_guard.py`), so routines on other branches read the same file.
2. Save a Publer listing to `/tmp/publer.json`: `list_publer_posts` with states published, scheduled and failed,
   from yesterday to the day after tomorrow, limit 200.
3. `python3 /tmp/calendar_guard.py --slots /tmp/slots.json --publer /tmp/publer.json --pipeline <name> --account <key> --at <YYYY-MM-DDTHH:MM> --story "<2-3 key words>" --shadow`
4. Copy the printed line (`OK`, `SHADOW BLOCK`, `MOVE`) into the routine's own log for that post.

Pipeline names and account keys are in `slots.json` (`pipelines`, `accounts`). Use `--priority P1` for listings,
delistings and campaign launch or last-day posts, and `--priority P0` for security notices.

## Enforcement (later, only after Alex OKs it)
Drop `--shadow`. Exit code 2 means do not post: log the reason, and use the `MOVE` time if one is printed.
Never move or delete a post that is already scheduled.

## Changes
- Dec 17: Top 5 Gainers stopped (Alex). A new daily 18:30 trader-data lane on X main and Telegram replaces it. Its owner is not assigned yet.
- Lane changes go through a PR that Alex approves.
