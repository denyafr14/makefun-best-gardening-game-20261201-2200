[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/denyafr14/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/denyafr14/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# EMBERLEAF — a season of growing

An original 2D canvas gardening game for make.fun's
`best-gardening-game-20261201-2200`: tend 24 garden beds through a
10-day season (Spring 5 days, then Summer 5 days), plant 6 crops with
different growth times and season affinities, water with a 10-unit can
(refill at the well), harvest into your basket, sell for coins, buy
seeds in the shop, and deliver market orders for bonuses. Weeds choke
beds, pests nibble growth from day 4, and crops wither after 2 dry
days. Earn 300 coins by the end of day 10 to win.

## How to play

- **Mouse:** click a bed to plant / water / harvest; click the shop,
  well, and orders.
- **Keyboard:** 1–6 select seeds, Q water, Space ends the day, P
  pauses, R restarts, M mutes.
- **Goal:** 300 coins by the end of day 10.

## Play it

Serve `game/` with any static server — `node serve.ts` opens it at
http://localhost:8080 — and open `game/index.html` in a desktop
browser. No network requests, no external assets; sounds are
synthesized with WebAudio. `?seed=N` picks a seeded garden (default 7).

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only).
- `game/` — the playable game as static files.
- `screenshots/` — 4 real renders of the game.
- `vendor/makefun-game.ts` — byte-identical copy of the kit's library.
- `LICENSE` — MIT.

[Competition page](https://make.fun/bounty/best-gardening-game-20261201-2200)
