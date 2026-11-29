# Decision log

Short records of product and technical decisions: what was decided, why, and what else was considered. (Lightweight "ADR" style, as many dev teams use.)

## 2026-11-27 — Name: Subnetty
- **Decision:** the game is called **Subnetty**. A planned binary mode will be called **Octet**, matching the one-word mode names (Full Stack, Boundaries, Fit, Wire It).
- **Why:** catchy and easy to say, and it reads as a subnetting game straight away. It avoids the Wordle-style "-le" ending and is clearly different from the existing "Subnetle".
- **Considered:** Blockwise (didn't stick), NOCLE (hard to pronounce, "-le"), NETTY (clashes with the Netty Java framework), CABLE (generic, unsearchable), LINKY (existing brand), Octetle (the "-le" ending), Octetty (vaguer, easy to misspell), Hopcount (runner-up).
- **Caveat:** the game covers more than subnetting (topologies, addressing a network), so the tagline is "daily subnetting and network puzzles".
- **Name check (2026-11-27):** clean. No USPTO marks on tmsearch.uspto.gov, no games or apps called Subnetty in a web search, and subnetty.com has no DNS (likely unregistered).
- **Domain:** use `subnetty.kalemriah.com` for now, which costs nothing extra. Buying subnetty.com (~$11/yr) can wait until a wider launch.
- **Subdomain over `kalemriah.com/subnetty`:** a subdomain gives Subnetty its own repo, Vercel project and CI, so the two sites deploy independently. Saved progress and the offline cache stay separate from the main site, and it's easy to move to subnetty.com later. A link from kalemriah.com covers most of the search benefit a path would give.

## 2026-11-27 — /31 router links are opt-in
- **Decision:** /30 stays the default for point-to-point links. **Settings → Allow /31 router links** turns on RFC 3021 /31s, for links only.
- **Why:** exams teach usable = 2ⁿ − 2 and expect /30 for links, and the player is still drilling the −2 rule. A /31 is the real-world exception, worth learning once the rule sticks.

## 2026-11-26 — Remove certification names
- **Decision:** no Cisco/CompTIA cert names or trademark disclaimer anywhere in the game, metadata or share image. It won't be advertised as cert prep.

## 2026-11-26 — Colours from kalemriah.com
- **Decision:** all themes use the kalemriah.com palette (greens, teals, slates, navy, charcoal). Red #d32f2f is reserved for errors. High contrast keeps a brighter blue for readability.
- **Why:** ties the game to Kalem's site and avoids Wordle's green/yellow/grey trade dress.

## 2026-11-28 — Squash merge by default
- **Decision:** merge pull requests with **Squash and merge**, then delete the branch.
- **Why:** one clean commit per change on `main`, each tagged with its PR number, so `git log` reads as a list of shipped changes.

## 2026-11-28 — LF line endings for the repo
- **Decision:** `.gitattributes` makes LF the line ending for all text files and marks images as binary.
- **Why:** development is on Windows (CRLF) but the site builds and deploys on Linux (LF). A repo-level rule keeps diffs clean whichever computer edits a file.

## 2026-11-29 — Learning pass before CI
- **Decision:** insert a "Learning pass" sprint (Basics page, worked solutions, cheat sheet, binary view, walkthroughs, Fit labels) as Sprint 3. CI moves to Sprint 4, TypeScript to 5, Octet to 6.
- **Why:** first-time players got stuck on unexplained terms, and the game exists to teach. CI is worth more once there's more code to protect, and the new features give the tests something real to cover.

## 2026-11-29 — Teach the real notation, don't hide it
- **Decision:** keep technical terms (/24, prefix, block size) as the primary labels and explain them (subtitles, tappable definitions, Basics page) rather than replacing them with plain-English labels.
- **Why:** exams and real networks use the notation. Seeing "/24" next to "256 addresses" every game builds the connection; hiding it would make the game easier but teach less.

## 2026-11-29 — Puzzles resume by default
- **Decision:** in-progress puzzles resume automatically (not a setting).
- **Why:** convenience on mobile, and fairness: restarting a daily currently restores all tries, which would also make W/L stats meaningless.
