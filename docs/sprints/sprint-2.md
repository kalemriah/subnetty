# Sprint 2: Polish and links

**Started:** Nov 28, 2026 · **Release target:** 1.1.0 · **Plan:** `docs/roadmap.md`

First sprint run with the full team workflow: each change gets a GitHub Issue, its own branch, a pull request with a Vercel preview link, then a merge into `main`, which deploys.

## Progress

| Item | Issue | PR | Status |
|---|---|---|---|
| Playtest 1.0.1 | — | — | ✅ Nov 28 (`docs/playtests/2026-11-28-mobile.md`) |
| Home screen: tappable things look tappable | #1 | #2 (merge commit) | ✅ Nov 28 |
| `.gitattributes` for line endings | #3 | #4 (squash) | ✅ Nov 28 |
| Wire It: better hints after wrong answers | | | Next (session B) |
| Wire It fits on a phone screen | | | Next (session B) |
| Settings section headers | | | Next (session B) |
| First-visit welcome card | | | Session C |
| W/L and accuracy stats | | | Session C |
| Resume in-progress puzzles | | | Session C |
| Weak-spots card + readable export | | | Session D |
| Cross-links with kalemriah.com | | | Session E |
| Puzzle numbering from launch (optional) | | | Later |

## Session A notes (Nov 28)

**Home screen pass (#1 → #2).** Started as "starter sets don't look tappable" and widened after a look at the code: the `<summary>` arrow was hidden by `display:flex`, "Unlimited practice" used the same row style as a real button, and the range chips had no visible label. One rule now: tappable = border, fill or arrow; everything else is plain text.

**`.gitattributes` (#3 → #4).** Windows stores line endings as CRLF, Linux/Mac/Vercel as LF. Two lines (`* text=auto eol=lf`, `*.png binary`) make LF the repo rule. `git ls-files --eol` confirmed all 28 text files are LF in the index.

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
