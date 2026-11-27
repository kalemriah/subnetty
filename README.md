# Subnetty

A free daily subnetting and network puzzle game. Plain HTML, CSS and JavaScript: no build step, no backend, no accounts. Progress and the play log stay in the player's browser.

> Daily subnetting and network puzzles. Named Nov 27, 2026 (see `docs/decisions.md`).

## Modes

| Mode | What you do | Daily |
|---|---|---|
| Full Stack | Mask, network, broadcast, usable hosts, first and last host for one address (/8–/30) | Yes |
| Boundaries | Tap the network, first, last, broadcast and next network on a grid of addresses | Yes |
| Fit | Split a /24 and place teams on blocks big enough for them (VLSM) | Yes |
| Wire It | Give every LAN and router link a subnet, set a gateway, watch the packet | Yes |
| Name That Topology | 10 quick questions on topologies and data-center terms | Practice |

Daily puzzles are generated in the browser from the date, so everyone gets the same puzzle and there is no server to run. Difficulty rises through the week.

## Project layout

```
index.html              page shell, meta tags, theme set before first paint
manifest.webmanifest    install-as-an-app details
sw.js                   offline support (bump VERSION on every deploy)
vercel.json             headers for Vercel
og.png                  link-preview image (1200×630)
icons/                  favicon, app icons, maskable icon
css/themes.css          the six colour themes (edit colours here)
css/base.css            layout, components, animation
css/desktop.css         wide-screen layout, hover states, settings sheet
js/config.js            name, version, storage key, site URL, theme list
js/core.js              storage, toast, IP math, dates, seeded random, play log
js/puzzles.js           daily/random generators and starter sets
js/modes/*.js           one file per game mode (logic + screens)
js/ui.js                home screen, top bar, how-to sheet, settings, share
js/main.js              clicks, keyboard shortcuts, boot
```

Scripts are plain (non-module) files loaded in order by `index.html`, so they share top-level names. Load order matters: `config` → `core` → `puzzles` → `modes/*` → `ui` → `main`.

## Run it locally

Any static server works, for example:

```
python3 -m http.server 8080
```

then open http://localhost:8080. (Offline mode only switches on over https, so you'll see it after deploying.)

## Deploy on Vercel + Porkbun (subdomain of kalemriah.com)

1. Push this folder to a new GitHub repo.
2. In Vercel: **Add New → Project**, import the repo. Framework preset: **Other**. No build command, output directory is the repo root. Deploy.
3. In the Vercel project: **Settings → Domains → Add** `subnetty.kalemriah.com`. Vercel shows the DNS record it wants (a CNAME for a subdomain).
4. In Porkbun: **Domain Management → kalemriah.com → DNS**. Add the record exactly as Vercel shows it (type CNAME, host `subnetty`, answer = the value Vercel gives you). Save.
5. Wait for Vercel to show the domain as valid; https is issued automatically.
6. Every `git push` to the main branch now redeploys. Bump `VERSION` in `sw.js` each time so installed copies pick up the update.

Hosting note: Vercel's free Hobby plan is for non-commercial use. If you add paid features, ads or other income from the game, move to a paid plan or another host.

## Renaming

Change the name in all of these:

- `js/config.js` → `name`, `siteUrl` (and `storageKey` only before launch, since changing it resets everyone's progress)
- `index.html` → `<title>`, the meta descriptions, `og:` tags, the noscript line
- `manifest.webmanifest` → `name`, `short_name`
- `og.png` → regenerate with the new name
- `index.html` theme script reads `localStorage['subnetty']`; keep it in sync with `storageKey`

Before launch, check the name on Porkbun, a web search, and the USPTO trademark search.

## Themes

Six themes live in `css/themes.css`: Kalemriah Night (default dark), Kalemriah Day (default light), Paper, Midnight, Terminal and High contrast. Each sets the same variables, so adding a theme means copying a block, changing the colours and adding a line to `SKINS` in `js/config.js`.

Result colours: `--g` first try, `--y` second try, `--o` third or later, `--x` missed. The share grid uses 🟩 🟦 🟧 ⬛ to match. (The game deliberately avoids Wordle's green/yellow/grey tile palette.)

## Keyboard (desktop)

- Typing modes: digits, `.`, `/`, Enter, Backspace. `H` shows a hint in Full Stack.
- Name That Topology: `1`–`4` to answer, Enter for next.
- Fit: `U` undo, Enter check, Esc drops the selected team.
- Esc closes sheets or goes back home.

## Play log

Every guess, hint and move is stored in the browser (last 1,500 events). **Settings → Play log → Copy** puts it on the clipboard as JSON, ready to paste to a tutor or an AI for a weak-spot review. Nothing is sent anywhere.

