# Calendar guard: shadow-week hook for each posting routine

Alex approved plan A with a **shadow week first** (Dec 17, 2026). During the shadow week every routine runs the
guard before it schedules or publishes, **logs the verdict, and then posts exactly as it does today.**
A `SHADOW BLOCK` or `MOVE` line changes nothing: no skipping, no new time, no extra wait.
Enforcement (acting on BLOCK / MOVE) starts only after Alex reviews the shadow log and says so.

## The hook (same for every routine)

Run this once per post, right before the first `submit_publer_posts` call or `publish.py` run for that post.
If any step fails, log the error line and post anyway.

**A. Fetch the shared files** (works from any branch, before and after the calendar PRs merge):
```bash
for f in calendar_guard.py slots.json shadow_check.py; do
  for b in claude/pexels-pixabay-api-access-7iwjqa claude/project-thread-irlorv claude/project-thread-plevpw; do
    git fetch -q origin "$b" 2>/dev/null && git show "FETCH_HEAD:calendar/$f" > "/tmp/$f" 2>/dev/null && break
  done
done
```
The fetch does not touch the routine's own branch or working tree.

**B. Save a Publer listing** to `/tmp/publer.json`: `list_publer_posts` with states published, scheduled and failed,
from yesterday to the day after tomorrow, limit 200 (write the tool result to the file as it is).

**C. Run the check** with the planned time in **UTC+8** (the container clock is UTC):
```bash
python3 /tmp/shadow_check.py --pipeline <pipeline> --accounts <a,b,c> --at <YYYY-MM-DDTHH:MM> --story "<2-3 key words>"
```
Add `--priority P1` for listings, delistings and campaign launch or last-day posts, `--priority P0` for security notices.
It always exits 0 and prints one `[guard-shadow]` line per account.

**D. Log it**: append the printed lines to the routine's `guard-shadow.log` (table below) and commit it with the
routine's usual commit. One file per routine keeps the lines out of the existing JSON logs, and
`git grep -h "guard-shadow" origin/<branch> -- '*guard-shadow.log'` collects the week for review.

## Where each routine adds it

| Routine | Scheduled task | Playbook (branch) | `--pipeline` | `--accounts` | Log file |
|---|---|---|---|---|---|
| IG news desk | Hotcoin IG news desk (07:40, 15:40) | `ig-news/PLAYBOOK.md` §8 and every §7 Publer step (claude/ig-news-automation) | `ig-news` | the accounts of that post, e.g. `instagram,facebook,tiktok,x_research` | `ig-news/state/guard-shadow.log` |
| Story reel | Hotcoin finance story reel (00:10 Tue/Wed/Fri/Sat) | `daily-reel/RUNBOOK.md` §6 (default branch) | `daily-reel` | `instagram,tiktok,facebook` | `daily-reel/guard-shadow.log` |
| News-clip reel | Hotcoin news-clip reel (11:37 Sun/Mon/Wed/Fri/Sat) | `news-clip/RUNBOOK.md` §4 (default branch) | `news-clip` | `instagram,tiktok,facebook` | `news-clip/guard-shadow.log` |
| GM | none in the cloud; see note | `social/gm/STRATEGY.md` "How to run" (claude/beautiful-noether-8uelys) | `gm` | `x_main` | `social/gm/guard-shadow.log` |
| Events carousel | Daily events carousel (13:21) | `social/events-daily/README.md` (claude/beautiful-noether-8uelys) | `events` | `x_main,facebook,telegram` | `social/events-daily/guard-shadow.log` |
| Data post | Daily industry-data post (16:07) | `social/viral-tests/README.md` (claude/beautiful-noether-8uelys) | `data-post` | `x_main,facebook,linkedin,telegram` | `social/viral-tests/guard-shadow.log` |

Notes
- Story reel and news-clip post with `publish.py` (Publer API), not `submit_publer_posts`. Use the time publish.py will
  post at: now in UTC+8, or the `--at` time. The Publer listing in step B still comes from the connector.
- Telegram posts that go out 2 minutes after X/FB are checked at the X/FB time; the guard treats them as one post.
- **GM** has no cloud scheduled task. Its daily commits land on claude/beautiful-noether-8uelys, so it is either a
  local scheduled task on Alex's Mac or run by hand. If the Mac task's prompt holds the posting steps, the hook has to
  be added to that prompt on the Mac; the playbook line alone may not reach it.
- Expect many `SHADOW BLOCK` lines from routines that post at a random time around their lane (events 13:40 to
  14:25, data post 16:50 to 17:10, reels whenever publish.py finds a gap): the guard matches exact lane times.
  That is what the shadow week is for; decide at the review whether lanes get a window or routines hit the lane time.
