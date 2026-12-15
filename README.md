# the-missing-minute-spot-the-difference-kuzu-deka-v1
[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dekakz/the-missing-minute-spot-the-difference-kuzu-deka-v1/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dekakz/the-missing-minute-spot-the-difference-kuzu-deka-v1/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**THE MISSING MINUTE — Spot What Changed Between Two Moments.** A spot-the-difference campaign where every pair of pictures is the same place exactly one minute apart: the ferry sign flips from WAIT to SAIL, a cat arrives, a balloon escapes, the clock ticks. Find every story beat before the minute runs out.

- **12 scenes, 113 differences, 3 chapters** — Morning (harbour dawn, bakery street, the 7:01 platform, market square), Afternoon (garden party, lighthouse rocks, observatory hill, rainy bookshop), Night (festival fair, snowy cabin, desert oasis camp, midnight clocktower). Differences grow from 7 to 12 a scene, shrink, and the timer tightens from 150s to 100s.
- **Systems:** a huge remaining counter, found rings mirrored on both pictures, 3 hints with a pulsing ring, 3 hearts for wrong clicks, streak bonuses, score, stars per scene, a campaign map, pause/restart, and a scored end screen listing what changed.
- **Controls:** click a difference on either picture; `H` hint, `P` pause, `R` restart, `M` map.
- Plain canvas and ES modules, no framework, no network, no assets — every scene is painted procedurally from a seed, so both panels are identical except the differences.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand in the entry (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best spot the difference game" bounty. Join make.fun and build your own entry: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400
