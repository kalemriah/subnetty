# Decision log

Short records of product and technical decisions: what was decided, why, and what else was considered. (Lightweight "ADR" style, as many dev teams use.)

## 2026-11-27 — Name: Subnetty
- **Decision:** the game is called **Subnetty**. A planned binary mode will be called **Octet**, matching the one-word mode names (Full Stack, Boundaries, Fit, Wire It).
- **Why:** catchy and easy to say, and it reads as a subnetting game straight away. It avoids the Wordle-style "-le" ending and is clearly different from the existing "Subnetle".
- **Considered:** Blockwise (didn't stick), NOCLE (hard to pronounce, "-le"), NETTY (clashes with the Netty Java framework), CABLE (generic, unsearchable), LINKY (existing brand), Octetle (the "-le" ending), Octetty (vaguer, easy to misspell), Hopcount (runner-up).
- **Caveat:** the game covers more than subnetting (topologies, addressing a network), so the tagline is "daily subnetting and network puzzles".
- **Name check (2026-11-27):** clean. No USPTO marks on tmsearch.uspto.gov, no games or apps called Subnetty in a web search, and subnetty.com has no DNS (likely unregistered).
- **Domain:** use `subnetty.kalemriah.com` for now, which costs nothing extra. Buying subnetty.com (~$11/yr) can wait until a wider launch.

## 2026-11-27 — /31 router links are opt-in
- **Decision:** /30 stays the default for point-to-point links. **Settings → Allow /31 router links** turns on RFC 3021 /31s, for links only.
- **Why:** exams teach usable = 2ⁿ − 2 and expect /30 for links, and the player is still drilling the −2 rule. A /31 is the real-world exception, worth learning once the rule sticks.

## 2026-11-26 — Remove certification names
- **Decision:** no Cisco/CompTIA cert names or trademark disclaimer anywhere in the game, metadata or share image. It won't be advertised as cert prep.

## 2026-11-26 — Colours from kalemriah.com
- **Decision:** all themes use the kalemriah.com palette (greens, teals, slates, navy, charcoal). Red #d32f2f is reserved for errors. High contrast keeps a brighter blue for readability.
- **Why:** ties the game to Kalem's site and avoids Wordle's green/yellow/grey trade dress.
