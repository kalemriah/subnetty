# Subnetty

**Daily subnetting and network puzzles.** Free, no account, works on phone and desktop.

▶ **Play: [subnetty.kalemriah.com](https://subnetty.kalemriah.com)**

A new set of puzzles every day, the same for everyone, getting harder through the week. Each one takes a few minutes. Wrong answers explain what went wrong instead of just marking it red.

## Modes

| Mode | What you do |
|---|---|
| **Full Stack** | One address, step by step: mask, network, broadcast, usable hosts, first and last host |
| **Boundaries** | Tap the network, first host, last host, broadcast and next network on a grid of addresses |
| **Fit** | Split a /24 and fit each team into a block big enough for it (VLSM) |
| **Wire It** | Give every LAN and router link a subnet, set the gateway, then watch the packet travel |
| **Name That Topology** | Ten quick questions on network topologies and data-center terms (practice mode) |

Stuck? Tap the 💡 for a hint. Hints teach the method with a worked example on different numbers, so they never just hand you the answer.

## Settings

- **Themes:** six colour themes, including dark, light and high contrast
- **Fonts:** classic, monospace, mono numbers or your system font
- **Address range:** practise any prefix, or focus on /24–/30, /16–/23 or /8–/15
- **Hints, vibration** and **/31 router links** (RFC 3021) can each be switched on or off

## Keyboard (desktop)

- **Typing modes:** digits, `.`, `/`, Enter, Backspace. `H` shows a hint.
- **Topology quiz:** `1`–`4` to answer, Enter for the next question.
- **Fit:** `U` to undo, Enter to check.
- **Esc** closes a panel or goes back home.

## Privacy

There are no accounts, no tracking and no ads. Your streak, settings and play history are stored only in your browser.

- **Settings → Save progress** off: nothing is stored, and anything already saved is wiped.
- **Settings → Clear saved progress:** a fresh start that keeps your settings.
- **Settings → Play log → Copy:** puts your recent guesses on the clipboard as JSON, handy for spotting your weak areas with a tutor or study tool. It's never sent anywhere.

## Install it

Subnetty works as an app. On a phone, open it in your browser and choose **Add to Home Screen**. After the first visit it also works offline.

## Under the hood

Plain HTML, CSS and JavaScript, with no framework, build step or backend. Daily puzzles are generated in the browser from the date using a seeded random number generator, which is how everyone gets the same puzzle with no server.

To run it locally, serve the folder with any static server:

```
python3 -m http.server 8080
```

Then open http://localhost:8080.

Release notes are in [CHANGELOG.md](CHANGELOG.md).

## Feedback

Found a wrong answer or a bug? [Open an issue](https://github.com/kalemriah/subnetty/issues).

---
Made by [Kalem Riah](https://kalemriah.com).
