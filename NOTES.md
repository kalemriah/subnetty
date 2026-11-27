# Project notes

## Status (updated Nov 27, 2026, v1.0.1, live at subnetty.kalemriah.com)

Name: **Subnetty** (decided Nov 27; see `docs/decisions.md`). Ready for Vercel, not deployed yet.

### Modes
- **Full Stack:** one host from /8 to /30. You answer the mask, network, broadcast, usable hosts, first host and last host. Higher/lower arrows guide you, 4 tries each, and optional hints teach the method.
- **Boundaries:** tap the network, first host, last host, broadcast and next network on a grid of addresses. Works for any prefix.
- **Fit:** split a /24 and place teams on blocks (VLSM). Scored on waste. Reserved ranges appear on hard days.
- **Wire It:** subnet every LAN and router link, set a gateway, then watch the packet.
- **Name That Topology:** 10 questions mixing diagrams and facts.

### Built so far
- Daily puzzles generated from the date, getting harder through the week.
- Streak, countdown, unlimited random practice, prefix-range picker, starter sets.
- Six themes built from the kalemriah.com palette, four font options, hints switch, vibration switch.
- "Save progress on this device" switch: off wipes everything. Play log can be copied as JSON for review.
- Desktop: two-column layouts for Fit and Wire It, keyboard controls, hover states.
- Installable as an app and works offline (manifest + service worker).
- All Cisco/CompTIA cert names removed.

## Log
- **Nov 26:** first project build (0.1.0, was 1.0.0-beta).
- **Nov 27:** mobile playtest (`docs/playtests/2026-11-27-mobile.md`), then Sprint 1 fixed all 7 issues it found (`docs/sprints/sprint-1.md`, `CHANGELOG.md`). Renamed to Subnetty (0.3.0). GitHub repo, Vercel deploy and subdomain set up; first public release 1.0.1.

## Next session
1. Playtest 1.0.1 on mobile, especially the Wire It map and coach box. Copy the play log from Settings.
2. ~~Check the name~~ Done 2026-11-27: clean on USPTO, web and DNS. Using subnetty.kalemriah.com for now.
3. ~~Push to GitHub, Vercel, subdomain~~ Done 2026-11-27 (see docs/maintaining.md).

## Backlog
- **Octet:** new mode. Flip 8 bits to match a number (192 = 11000000) and build mask octets fast. Targets the mask weak spot.
- **Fix the Ticket:** troubleshooting mode (wrong mask, gateway, overlap, DHCP).
- **Route Wins:** visual longest-prefix match.
- **Summarize It:** route summarization on the Fit board.
- **IPv6** versions of Full Stack and Boundaries.
- **Weak-spot practice** driven by the play log.
- **Class codes / instructor mode.**
- **Accessibility pass:** screen reader on grids and tiles, contrast check per theme.
