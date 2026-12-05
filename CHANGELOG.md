# Changelog

All notable changes to this project. Versions follow [Semantic Versioning](https://semver.org/): MAJOR.MINOR.PATCH.

Builds before 1.0.1 were private pre-release builds. They were first labelled 1.0.0-beta, 1.1.0-beta and 1.1.1-beta, and were relabelled 0.1.0–0.3.0 at launch so the public release reads as 1.x.

## [Unreleased] (Sprint 2, ships as 1.1.0)

### Added
- **Ports & Protocols** (under More games): 10-question rounds on the Network+ N10-009 ports (objective 1.4): port to protocol, protocol to port, TCP or UDP, and real firewall problems. Every answer explains why. Ports you miss come back first next round until you get them right (follows the Save progress switch). First cut of Sprint 7; the timed match game and daily set come later.
- **Learn the ports** (home screen, and after a Ports round): the ports grouped by job (web, email, remote access, files, directory, network basics, monitoring, database and voice), the unsafe → secure pairs, a TCP handshake vs UDP diagram, and a firewall diagram showing how the scenario questions think.

### Changed
- **Name That Topology:** Star and Hub-and-spoke no longer look alike. Star is now PCs around a switch inside one LAN; Hub-and-spoke is an HQ in the middle with Branch sites in the corners on dashed WAN links.
- **Switches are labelled** in the topology drawings ("Switch" in Star, "SW" elsewhere).
- **Ports & Protocols:** every answer now shows the full card: protocol and full name, port, TCP/UDP, what it's used for, and the area of work you'll meet it in.

### Changed
- **Home screen:** tappable things now look tappable. Starter sets start open with a ▾ arrow; "Unlimited practice" is a section heading instead of a fake button; the range chips are labelled "Prefix range · Full Stack & Boundaries". (#1, #2)

- **Wire It hints:** wrong starts now explain the rule (a block starts on a multiple of its size), and after two misses with the wrong prefix the message says how to size the segment and lists free starts. (#5, #6)
- **Wire It on phones:** the question, input, feedback and keypad stay pinned to the bottom of the screen; segments show in two columns and the diagram is smaller, so the screen fits without scrolling. (#7, #8)
- **Settings:** "Theme" and "Font" are now section titles, and the toggles are grouped under "Gameplay" and "Progress and data". (#9, #10)

### Chore
- Added `.gitattributes` so text files always use LF line endings and images are treated as binary. Stops the CRLF warnings on Windows. (#3, #4)

## [1.0.1] — 2026-11-27 (first public release)

### Added
- Live at **subnetty.kalemriah.com**, deployed on Vercel from the `main` branch of the GitHub repo.
- `docs/maintaining.md`: project layout, release steps, hosting and renaming notes.

### Changed
- README rewritten for players: modes, settings, keyboard, privacy and install steps.
- `.gitignore` now also covers Windows clutter, `.env` secrets, logs and editor folders.

## [0.3.0] — 2026-11-27 (was 1.1.1-beta)

### Changed
- **Renamed the game to Subnetty** (from the working name "Blockwise"). Updated the page title, share image, app name, default address (`subnetty.kalemriah.com`) and storage key. Progress saved under the old name doesn't carry over (pre-launch, testing only).
- Tagline widened to "daily subnetting and network puzzles", since the game covers more than subnetting.

## [0.2.0] — 2026-11-27 (Sprint 1, was 1.1.0-beta)

### Added
- **Wire It address map:** shows which parts of the /24 are taken, how much is free, and a live preview of the block you're typing.
- **Smarter Wire It errors** (practice mode): free starting points after an overlap, the nearest valid starts after an alignment mistake, and the smallest prefix that fits when a block is too small.
- **"−2 trap" message** in Fit and Wire It when a block has exactly enough addresses but not enough usable hosts.
- **Targeted Full Stack feedback** that names the mix-up: next network, last host, network address, or the wrong block size.
- **Settings → Allow /31 router links** (advanced, off by default).
- **One-time coach box** the first time you play Wire It.

### Changed
- Broadcast hint now teaches "network + block size − 1" with a worked example.
- Full-mesh diagram redrawn with 6 nodes so it no longer looks like a star.

### Docs
- `docs/playtests/2026-11-27-mobile.md`: playtest results.
- `docs/sprints/sprint-1.md`: issues, fixes and testing.

## [0.1.0] — 2026-11-26 (was 1.0.0-beta)

### Added
- First project build: Full Stack, Boundaries, Fit, Wire It and Name That Topology.
- Daily puzzles, streak, unlimited practice, prefix-range picker, starter sets.
- Six themes from the kalemriah.com palette, four font options, hints, vibration and save-progress switches, a local play log with copy.
- Desktop layouts and keyboard controls, offline support and install-as-an-app.
