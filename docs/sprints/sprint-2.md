# Sprint 2: Polish and links

**Started:** Nov 28, 2026 · **Release target:** 1.1.0 · **Plan:** `docs/roadmap.md`

First sprint run with the full team workflow: each change gets a GitHub Issue, its own branch, a pull request with a Vercel preview link, then a merge into `main`, which deploys.

## Progress

| Item | Issue | PR | Status |
|---|---|---|---|
| Playtest 1.0.1 | — | — | ✅ Nov 28 (`docs/playtests/2026-11-28-mobile.md`) |
| Home screen: tappable things look tappable | #1 | #2 (merge commit) | ✅ Nov 28 |
| `.gitattributes` for line endings | #3 | #4 (squash) | ✅ Nov 28 |
| Wire It: better hints after wrong answers | #5 | #6 | ✅ Nov 29 |
| Wire It fits on a phone screen | #7 | #8 | ✅ Nov 29 |
| Settings: Theme and Font section titles | #9 | #10 | ✅ Nov 29 |
| First-visit welcome card | | | Next |
| W/L and accuracy stats | | | Next |
| Resume in-progress puzzles | | | Next |
| Weak-spots card + readable export | | | Planned |
| Cross-links with kalemriah.com | | | Planned |
| Puzzle numbering from launch (optional) | | | Later |

## Session A notes (Nov 28)

**Home screen pass (#1 → #2).** Started as "starter sets don't look tappable" and widened after a look at the code: the `<summary>` arrow was hidden by `display:flex`, "Unlimited practice" used the same row style as a real button, and the range chips had no visible label. One rule now: tappable = border, fill or arrow; everything else is plain text.

**`.gitattributes` (#3 → #4).** Windows stores line endings as CRLF, Linux/Mac/Vercel as LF. Two lines (`* text=auto eol=lf`, `*.png binary`) make LF the repo rule. `git ls-files --eol` confirmed all 28 text files are LF in the index.

## Session B notes (Nov 29)

**Wire It: better hints (#5 → #6).** Alignment errors now state the rule ("A /26 is 64 addresses, so it has to start on a multiple of 64: .0, .64, .128, .192"). After two misses on the same segment with the wrong prefix, the message adds how to size it ("needs 2 hosts, add 2 for network and broadcast = 4 addresses, so a /30") and lists free starts. Tested by replaying the Nov 28 guesses.

**Wire It phone layout (#7 → #8).** At 390×844 the screen was 1,042 px tall. The question, input, feedback and keypad are now pinned to the bottom on phones; segments are in two columns; the diagram is smaller; the first-time "How to answer" box sits in the pinned area. The screen now fits in 844 px. Checked on a real phone after merging.

**Settings section titles (#9 → #10).** "Theme" and "Font" are now full section titles, and the toggles are grouped under "Gameplay" and "Progress and data".

**Results since:** `docs/playtests/2026-11-30-mobile.md`. Router links went from 7 tries to first-try /30s.

## Added Nov 28 (night playtests)
- Wire It needs scrolling on a phone → phone layout item (session B).
- Puzzles restart if you leave → resume in-progress item (session C).
- "Prefix" is used in hints but never explained, and first-time players misread Fit's green "/24" → new **Sprint 3: Learning pass** (see roadmap). CI, TypeScript and Octet move to Sprints 4–6.

## Lessons

- **An empty PR means nothing was committed.** The first push of `fix/home-tap-targets` pointed at the same commit as `main` ("Ahead 0"), so GitHub had nothing to compare. The edits had never reached the working tree. Fix: always run `git status` and `git diff --stat` before committing, and check the PR's *Files changed* tab before merging.
- **Verify edits on disk.** Edits made by a helper tool were reported as written but weren't there (twice). Now every edit is checked with `git status` in the repo before it's called ready.
- **`Closes #N` closes the issue on merge.** If it's missing from the PR description, close the issue by hand with a "Fixed in #N" comment.
- **Issues and PRs share one number sequence**, which is why the first PR was #2.
- **Squash vs merge commit.** Squash puts one clean commit on `main` per change (`... (#4)`); a merge commit adds an extra "Merge pull request" commit. Squash is the default from now on.
- **"1 behind / 1 ahead" after a squash is normal.** The branch keeps its original commit while `main` has a squashed copy with a new ID. Delete the branch right after merging.
- **`git fetch --prune`** removes local references to branches already deleted on GitHub (plain `git fetch` keeps them).
- **An Issue isn't saved until you click Create.** On Nov 29 the settings Issue form was left unsubmitted, so there was no Issue to close.
- **An empty branch means the commit didn't happen.** Pushing a branch before committing sends nothing. Check that `git commit` says "N files changed" before pushing.
- **`Closes #N` goes in the PR description box,** using the Issue's number (shown at the top of the Issue page), not the PR's number.
