# Changelog

All notable changes to this project. Versions follow [Semantic Versioning](https://semver.org/): MAJOR.MINOR.PATCH.

## [1.1.1-beta] — 2026-11-27

### Changed
- **Renamed the game to Subnetty** (from the working name "Blockwise"). Updated the page title, share image, app name, default address (`subnetty.kalemriah.com`) and storage key. Progress saved under the old name doesn't carry over (pre-launch, testing only).
- Tagline widened to "daily subnetting and network puzzles", since the game covers more than subnetting.

## [1.1.0-beta] — 2026-11-27 (Sprint 1)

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

## [1.0.0-beta] — 2026-11-26

### Added
- First project build: Full Stack, Boundaries, Fit, Wire It and Name That Topology.
- Daily puzzles, streak, unlimited practice, prefix-range picker, starter sets.
- Six themes from the kalemriah.com palette, four font options, hints, vibration and save-progress switches, a local play log with copy.
- Desktop layouts and keyboard controls, offline support and install-as-an-app.
