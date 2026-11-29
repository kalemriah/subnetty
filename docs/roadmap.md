# Roadmap

Planned work in order. Each sprint is a few sessions. Each item becomes a GitHub Issue, worked on a branch and merged through a pull request (Vercel builds a preview link for every PR).

## ✅ Done: Launch (Nov 26–27, 2026)
- Five modes playable, six themes, fonts, settings, play log
- Sprint 1: seven playtest fixes (Wire It map, smarter errors, −2 trap, /31 option)
- Named Subnetty; name check clean (USPTO, web, DNS)
- GitHub repo, Vercel deploy, live at subnetty.kalemriah.com
- Player-facing README, `docs/maintaining.md`, `.gitignore`, release 1.0.1
- Commit identity fixed (kalemriah noreply email); history re-authored on both repos

## Sprint 2: Polish and links (next)
1. ✅ **Playtest 1.0.1** (done Nov 28, see `docs/playtests/2026-11-28-mobile.md`).
2. **Settings visual pass.** Real section headers instead of tiny "Theme"/"Font" labels, grouped into Appearance, Progress and Gameplay.
3. **Stats under the streak.** Total puzzles won/lost (W/L) and answer accuracy (correct vs missed, as a %). Keep running totals in saved state rather than counting the play log, which only keeps the last 1,500 events. Stats follow the Save progress toggle.
4. **Readable weak spots.** The raw play log JSON means nothing to a person. Add a **"Your weak spots"** card that breaks accuracy down by skill (mask, network, broadcast, usable hosts, first/last host, block alignment, the −2 rule, topology terms) and names the most common mistake (wrong block size, next network, off by one), using the mix-up labels the game already detects. **Copy** exports a plain-English summary first, then the data, so pasting it into any AI or showing a tutor works. Starts with no answers (opened, not played) are skipped. Reword the Settings line to match.
5. **First-visit welcome card.** A short, dismissible intro on the home screen the first time someone visits: new puzzles every day, come back to build a streak; your progress is saved in this browser by default so the game can track what you're learning; nothing is sent anywhere; turn it off anytime in Settings → Save progress. Shown once, then remembered (if saving is off, it stays dismissed for that visit only). Add a "Privacy" line in the how-to sheet for anyone who skipped it.
6. **Cross-links.** Subnetty footer → kalemriah.com; kalemriah.com home page and art gallery → Subnetty (art-portfolio repo, its own PR).
7. ✅ **Home screen pass: tappable things look tappable** (Issue #1, PR #2). Starter sets open by default with a visible ▾; "Unlimited practice" restyled as a heading; range chips labelled "Prefix range · Full Stack & Boundaries". Rule: tappable = border, fill or arrow; everything else is plain text.
8. ✅ **`.gitattributes`** to stop the LF/CRLF warnings (Issue #3, PR #4).
9. **Wire It: better hints after wrong answers** (from the Nov 28 playtest: 7 tries on R1–R2, guesses /24–/27, never a /30). After 2 misses on a segment, the note should point to the prefix first ("needs 2 hosts → 4 addresses → /30") and then to valid starts. Alignment errors should say the rule: the start must be a multiple of the block size.
10. *(Optional)* **Puzzle numbering from launch.** Move `EPOCH` in `js/core.js` to Nov 27, 2026 so launch day is #1 (it counts from the first build, Nov 26). Changes only the label, not the puzzles.
11. **Wire It fits on a phone screen** (Nov 28 night playtest: needs scrolling on mobile). Pin the input and keypad to the bottom, shrink the diagram on phones, compact segment list, hide the coach box after the first segment.
12. **Resume in-progress puzzles.** Leaving mid-puzzle currently restarts it, which also lets you restart a daily to get tries back. Save the in-progress state of each daily (answers, tries, hints) and one practice puzzle per mode; home card shows "In progress"; "New puzzle" button for practice. Follows the Save progress toggle (memory only when off).
- Workflow goal: first Issues, branches, PRs and preview deploys.

### Sprint 2 order and estimates
About 6–8 hours in total. Estimates include Issue → branch → PR → preview → merge, which is slower the first few times.

| Session | Items | Time |
|---|---|---|
| ✅ **A: Sat Nov 28, morning** | Home screen pass (PR #2) · `.gitattributes` (PR #4). Puzzle numbering moved later | ~45 min actual |
| **B: Sun Nov 29, morning** | Wire It better hints + phone layout · Settings section headers | ~2 hr |
| **C: Mon Nov 30 (day off)** | Welcome card · W/L and accuracy stats · resume in-progress puzzles | ~3 hr |
| **D: Tue Dec 1 (day off)** | Weak-spots card + readable export (builds on the stats) | ~2 hr |
| **E: Wed Dec 2 (day off)** | Cross-links (two repos, two PRs) · release **1.1.0** + changelog | ~1 hr |

Order logic: quick wins first to learn the workflow, then fixes that help daily practice now, then stats before the weak-spots card that depends on them, and the release last.

## Sprint 3: Learning pass
From the Nov 28 night playtests, including two first-time players. Principle: keep the real technical terms front and centre, and make sure each one is explained. Never dumb the content down.
1. **Basics page + tappable terms.** Reached from the ? button: prefix, mask, block size, network, broadcast, usable hosts, the −2 rule, each with a one-line example. Key words in hints are tappable for a one-line definition.
2. **Worked solution after each puzzle.** The full method for that address (mask → block size → interesting octet → network → broadcast → hosts), shown when you finish or run out of tries.
3. **Cheat-sheet table.** /24–/30 → block size, usable hosts, mask.
4. **Binary view toggle.** Address in binary with network and host bits coloured differently.
5. **Gentler start.** First-time players default to /24–/30; suggest moving up once accuracy is good.
6. **One-time walkthrough per mode.** A guided example the first time you open each mode.
7. **One name per idea.** Audit wording so each concept has one term (block size, not sometimes "magic number").
8. **Fit labels.** Keep "/24" as the main label with "256 addresses" underneath; no green highlight on labels (new players read a green "/24" as "split it 24 times"); add "Tap a block to split it in half."

## Sprint 4: Dev workflow and CI
- GitHub Issues with labels (bug, feature, polish) and a Project board
- GitHub Actions: lint and format checks (ESLint, Prettier) on every push and PR
- Unit tests for the IP math and puzzle generators (Vitest), including generating the next 365 days of dailies on every push so a future date can never break
- Lighthouse check for performance and accessibility
- Branch protection on `main`: changes go in through PRs with passing checks

## Sprint 5: TypeScript
- Add a small build step and convert `core.js` and `puzzles.js` first (the math is where types help most), then the modes

## Sprint 6: Octet mode
- Flip 8 bits to match a number (192 = 11000000) and build mask octets fast

## Later (backlog)
- **Weak-spot practice:** uses the new stats and play log to serve more of what you miss
- **Accessibility pass:** screen-reader labels, focus order, colour-blind check on result colours
- **Fix the Ticket:** troubleshooting mode (wrong mask, gateway, overlap, DHCP)
- **Route Wins:** longest-prefix match
- **Summarize It:** route summarization
- **IPv6** basics
- Class codes for study groups

## Separate tracks
- **Keep kalemriah.com renewed:** auto-renew on in Porkbun (the only thing that could take the site down)
- **GitHub/portfolio cleanup** (its own project): repo READMEs, pinned repos, profile
- **Account housekeeping:** backup email on GitHub, 2FA on GitHub (done on Vercel)
