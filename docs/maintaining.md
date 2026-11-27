# Maintaining Subnetty

Notes for working on the project itself: layout, deploying, renaming and adding themes. The player-facing overview is in the root `README.md`.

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
docs/                   decisions, sprints, playtests, these notes
```

Scripts are plain (non-module) files loaded in order by `index.html`, so they share top-level names. Load order matters: `config` → `core` → `puzzles` → `modes/*` → `ui` → `main`.

## Releasing a change

1. Bump `version` in `js/config.js` and `VERSION` in `sw.js`. The service-worker bump is what makes installed copies pick up the update.
2. Add an entry to `CHANGELOG.md`.
3. Commit and `git push`. Vercel redeploys `main` automatically.

## Hosting (Vercel + Porkbun)

- Vercel project imported from this repo. Framework preset **Other**, no build command, output directory is the repo root.
- Domain `subnetty.kalemriah.com`: added under Vercel **Settings → Domains**, with a matching CNAME (host `subnetty`) in Porkbun DNS for kalemriah.com. Vercel issues https automatically.
- Vercel's free Hobby plan is for non-commercial use. If the game ever earns money (paid features, ads), move to a paid plan or another host.

## Renaming

Change the name in all of these:

- `js/config.js` → `name`, `siteUrl` (and `storageKey` only before launch, since changing it resets everyone's progress)
- `index.html` → `<title>`, the meta descriptions, `og:` tags, the noscript line, and the theme script's `localStorage['subnetty']` key (keep in sync with `storageKey`)
- `manifest.webmanifest` → `name`, `short_name`
- `og.png` → regenerate with the new name
- `README.md`

## Themes

Six themes live in `css/themes.css`. Each sets the same CSS variables, so adding one means copying a block, changing the colours and adding a line to `SKINS` in `js/config.js`. Stick to the kalemriah.com palette (see `docs/decisions.md`).

Result colours: `--g` first try, `--y` second try, `--o` third or later, `--x` missed. The game deliberately avoids Wordle's green/yellow/grey tile palette.
