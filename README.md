# mirror-garden

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hisamaker/mirror-garden/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hisamaker/mirror-garden/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Mirror Garden is a spot the difference game with six hand-drawn picture pairs - a sunny orchard, a harbor morning, a cozy bakery, a night observatory, a rainy market and a snowy village festival. Each pair hides 5 to 10 quiet changes of colour, shape, count or presence. Click a change on either picture (or move the ring with the arrow keys and press Enter), watch the differences-left counter fall, spend hints to ring one change, and beat the clock before your mistakes run out. Combos, stars, level unlocks and synthesized sound round out the hunt. Everything is drawn in code on canvas: no image files, no network requests, fully offline.

## Run it

```sh
node serve.ts
# then open the printed local address in a desktop browser
```

To rebuild the hand-in dossier instead:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests (data integrity, boundary and decision tables, state transitions, full-campaign play-throughs):

```sh
node --test tests/game.test.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
