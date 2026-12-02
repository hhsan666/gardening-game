# gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hhsan666/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hhsan666/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Underloam** is a cozy gardening game where soil, weather and neighbouring crops shape every harvest — and you can see all of it, because the garden is drawn side-on as a cross-section: crops above the ground, three layers of soil below.

- **Water sinks one layer a night.** What you pour lands on the topsoil (0–12 cm); overnight it sinks to the subsoil (12–30 cm), and the night after to the deep clay (30–60 cm). The sun only dries the top.
- **Roots drink only where they reach.** A seedling sips the topsoil; a tomato at 45 cm drinks the clay; the Loamberry fruits on root tips down in the deep layer. Shallow crops want a little every morning, deep ones a soak the evening before a hot day.
- **Neighbours matter.** Peas and beans feed the plots beside them, marigolds keep aphids off, basil helps tomatoes, tall sweetcorn and sunflowers shade sun-lovers but keep the topsoil damp, deep roots share the clay, and flowers bring bees that set one more fruit on crops within two plots.
- **The soil remembers.** A hungry crop sown after peas or beans finds their nitrogen (+12% growth); the same family twice running finds tired soil (−15%). Each stake shows the crop's stage and the nights until it is ripe, so quick radishes and slow pumpkins pay off on different schedules.
- **27 crops, 5 visible stages, 4 seasons, 16 village orders.** Weather is forecast on the season's calendar; frosts, storms and heatwaves ask for a choice before bed (on a frost evening a snowflake marks each crop the frost would kill); slugs follow a wet topsoil, chafer grubs live in the subsoil; prices fall when you glut the stall. The almanac tints every crop by whether it can be sown today.
- **Every season ends with a reckoning:** the harvest by crop and by day, what died and why (with the numbers), how to fix it next time, and one upgrade to carry forward.

Original game: idea, art (all drawn in code on a canvas), sounds and music (synthesised with Web Audio) and names. No libraries, no network, no build step.

## Play

Keyboard and mouse. Click a plot to sow the selected packet, water, pick, clear or brush off pests; right-click to pull a plant up. `A`/`D` walk, `Space` pours on the plot in front, `R` refills the can at the rain butt, `1`–`8`/`Tab` choose seed, `C` compost, `V` straw mulch, `F` fleece, `M` the stall, `B` the almanac, `Enter` (or the End the day button) ends the day, `=`/`-` fast-forward and back, `H` help. Events are also announced to screen readers through a polite live region.

## Run it

```sh
node serve.ts    # then open http://localhost:8080 in desktop Chrome
```

`node tools/rules-check.mjs` checks the gardening rules the simulation must keep (dry soil grows nothing, water sinks one layer a night, shallow roots cannot reach deep water, fleece beats frost, bees add a fruit, the soil remembers its last crop, the same seed grows the same garden). `node tools/capture.cjs` plays a spring, a summer and an autumn with ordinary input in headless Chromium and takes the screenshots, checking each for overlapping text first; `node tools/screens-tour.cjs` checks every screen and panel the same way, and `node tools/fuzz.cjs` hammers the game with random keys and clicks.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
