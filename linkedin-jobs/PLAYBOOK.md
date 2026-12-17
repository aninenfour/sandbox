# LinkedIn careers posts: Hotcoin Careers (Hotcoin roles only)

**Owner rule (Alex, Dec 17, 2026): we post Hotcoin's own jobs as we find them on Moledao, not all Moledao jobs.**
The all-jobs "Web3 Jobs Weekly" idea below (Dec 15) is dropped; ignore the rival/confidential and HIRE parts.

## Weekly run (Monday)
1. python3 linkedin-jobs/hotcoin_scan.py --issue N
   - pulls every live Hotcoin listing (Moledao API, Hotcoin org id), merges duplicate listings,
   - prints NEW / CLOSED / PAY changes against the last data/hotcoin-*.json,
   - writes a draft issues/<date>-hotcoin.json: up to 12 roles with pay, highest first, titles shortened,
     pay strings and currency taken from the data (never typed by hand).
2. No NEW or CLOSED roles: skip the post that week. Otherwise review the draft (titles, cover lines).
3. PW_PATH=$(npm root -g)/playwright node linkedin-jobs/render.mjs issues/<date>-hotcoin.json, open every page.
4. Copy: hook = new roles + top pay; 4 arrow lines; "Comment the code"; link only in the first comment:
   https://moledao.io/companies/hotcoin/jobs/ (opens Hotcoin's role list, checked Dec 17).
5. Draft in Publer only after Alex's OK. Someone (Moledao recruiter or page admin) answers code comments the same day.

---
# (Superseded) LinkedIn lead generation: Web3 Jobs Weekly (proposal, Dec 15, 2026)

Owner brief (Alex, Dec 15): stop the "how to interview" posts; post web3 jobs from Moledao (our recruiting agency) on the
Hotcoin page as lead generation, and work in documents.

## Why this works
- Careers is the only LinkedIn format that travels for us: roles carousels reached 318 (Nov 26) and 384 (Dec 7, 316
  clicks). "Hiring, then and now" episodes reached 12 to 78, most 30 or less. Everything else 6 to 41.
- LinkedIn's free Page lead gen forms are gone (LinkedIn Help a599807), so leads come from comments and Moledao's own
  "Apply and chat" flow. A comment with a code is a named, qualified lead and also the strongest ranking signal.
- Document posts (PDF carousels) carry the highest engagement rate for pages (Socialinsider 2026, 7.0%).

## What is stopped
- "Hiring, then and now" (ep 1 to 7). Ep 7 (Dec 15 21:00) moved back to draft in Publer on Dec 15, not deleted.
  The daily LinkedIn run must not make ep 8 (Fri Dec 18).

## The format
| Post | Day / time (Beijing) | Format | Lead it captures |
|---|---|---|---|
| Web3 Jobs Weekly | Mon 13:00 | Document, 5 pages, white data style (render.mjs) | Code comments (candidates), HIRE comments (employers), UTM clicks to moledao.io/jobs |
| Role spotlight | Thu 21:00 | Single image, one high-pay role | Code comment |
| Hiring with Moledao | every 2nd Wed 21:00 | Single or document | HIRE comments (employers) |
- Hotcoin's own roles go into the weekly issue as rows (Hotcoin named); no separate Hotcoin carousel unless 5+ new roles.
- Rival exchanges and brokers are never named (CLAUDE.md). Their roles read "Global exchange (confidential)", carry no
  public link and are answered privately. List of rivals: scan.py RIVALS.
- Every role shows pay. Roles with hidden pay (***) are skipped. Data date on the cover.
- Codes J01 to J12 restart each issue; the issue JSON maps each code to the Moledao shortCode.

## Weekly run
1. python3 linkedin-jobs/scan.py  (live agency roles + board totals)
2. Pick 12: highest pay first, mix of regions, remote, levels; max 2 Hotcoin rows; at least 6 non-rival.
   Write linkedin-jobs/issues/<date>.json. Never reuse last week's hero role.
3. PW_PATH=$(npm root -g)/playwright node linkedin-jobs/render.mjs issues/<date>.json, open every page.
4. Copy in posts-<date>.md (template: posts-2026-12-15.md). Link only in the first comment, with UTM.
5. Schedule only after Alex's OK (first issues). Log codes commented, HIRE comments and clicks in the tracker.

## KPIs (weekly)
- Candidate leads: comments with a code + Moledao applications tagged utm_campaign=jobs_weekly_NN.
- Employer leads: HIRE comments and DMs.
- Reach and followers (follower count from reach / reach_rate, see LOG.md Dec 15).
Target after 4 issues: 25+ candidate leads and 2+ employer leads per issue. Drop or change if an issue gets under 10.

## Open items for Alex
- Who answers comments within the day (a Moledao recruiter account is best: they can DM, a Page cannot start DMs).
- Can Moledao see utm_source=linkedin in its analytics, or should we use a dedicated landing link?
