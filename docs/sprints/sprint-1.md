# Sprint 1: playtest fixes (Nov 27, 2026)

**Goal:** fix everything the Nov 27 mobile playtest turned up (see `docs/playtests/2026-11-27-mobile.md`).
**Release:** 0.2.0 (labelled 1.1.0-beta at the time)

| # | Type | Issue | Fix | Files | Status |
|---|---|---|---|---|---|
| 1 | UX | Wire It: no way to see which ranges are taken, so links took 15 and 8 tries | Added an **address map** of the /24 under the diagram. Assigned segments appear as labelled blocks, a "free" counter shows what's left, and while you type, a dashed preview shows where your block would land (red if it overlaps or is misaligned). | `js/modes/wire.js`, `css/base.css` | Done |
| 2 | UX | Errors didn't say where to go next | Overlap errors now list free starts for that prefix ("Free /30 starts: .32, .36, .40, .44…"). Alignment errors give the nearest valid starts. Too-small errors name the smallest prefix that fits. Practice mode only. | `js/modes/wire.js` | Done |
| 3 | Content | Full-mesh diagram looked like a star | Redrawn as a 6-node mesh (15 links, no centre node), so it's clearly different from star and partial mesh | `js/modes/topology.js` | Done |
| 4 | Learning | Broadcast guesses used the wrong block or the next network | New broadcast hint: "network + block size − 1, same block as the network" with a worked example. Wrong answers now get named mix-ups: next network, last host, network address, or the wrong block size (×2 or ÷2). The same targeted feedback applies to first host, last host and network. | `js/puzzles.js`, `js/modes/fullstack.js` | Done |
| 5 | Learning | The −2 trap (7–8 hosts on a /29, 16 on a /28) | A shared `minusTwoNote()` explains "a /28 is 16 addresses, but only 14 are usable". Used in Fit and Wire It. | `js/core.js`, `js/modes/fit.js`, `js/modes/wire.js` | Done |
| 6 | Decide | /31 router links | **Decision:** /30 stays the default because that's what exams test. Added **Settings → Allow /31 router links** (advanced, off by default). With it off, typing a /31 explains RFC 3021. With it on, /31 is accepted on links only and scored as correct. | `js/modes/wire.js`, `js/ui.js`, `js/main.js`, `js/core.js` | Done |
| 7 | UX | First Wire It attempt abandoned | A one-time **coach box** on your first Wire It (practice mode): it explains how to pick the prefix for the selected segment and shows an example entry. It disappears after your first correct assignment and never comes back. | `js/modes/wire.js`, `js/core.js` | Done |

## How it was tested
- A headless browser run (jsdom) played a full Wire It daily:
  - coach box shown, then gone after the first correct entry
  - map preview turned red for a misaligned entry
  - alignment message gave .0 and .128 as the nearest starts
  - the −2 note appeared for 16 hosts on a /28
  - overlap message listed free /30 starts
  - /31 explained when off and accepted when on
  - all five segments assigned, then the gateway step
- Full Stack /29 (10.10.10.10): broadcast .16 returned "That's the next network"; broadcast .23 returned "Check your block size (8 in the 4th octet)".
- The topology diagrams were rendered to images and compared: full mesh vs star vs partial mesh.
- The earlier regression run (settings, themes, keyboard, layouts) still passes with no errors.

## Not done yet / follow-ups
- Play-test these on a real phone and check the map labels are readable on small blocks (/30s show no label, by design).
- Consider adding the map's "free space" idea to Fit's results screen.
