# Frontier balance: what was measured (queue item B7, Dec 2)

This is a measurement and a report. **No game number was changed.** Nothing here touches the fixed numbers (knockout rule, Fury x2.5, Threat tiers, Forge Max, Abyssal Descent, group raids, Arena).

Re-run any time: `node dev-tests/fq-balance.js` (quest data) and `node dev-tests/balance-sim.js` (the Part 1 player model).

## 1. Frontier quest rewards, all 8 realms

| quest slot | aurora | badlands | fjords | glacier | oldk | reaches | starfall | tundra |
|---|---|---|---|---|---|---|---|---|
| chain1 (frost / flakes / xp) | 90 / 8000 / 300 | 90 / 8000 / 300 | 90 / 8000 / 300 | 90 / 8000 / 300 | 90 / 8000 / 300 | 90 / 8000 / 300 | 90 / 8000 / 300 | 90 / 8000 / 300 |
| chain2 (frost / flakes / xp) | 120 / 12000 / 420 | 120 / 12000 / 420 | 120 / 12000 / 420 | 120 / 12000 / 420 | 120 / 12000 / 420 | 120 / 12000 / 420 | 120 / 12000 / 420 | 120 / 12000 / 420 |
| chain3 (frost / flakes / xp) | 220 / 25000 / 700 | 220 / 25000 / 700 | 220 / 25000 / 700 | 220 / 25000 / 700 | 220 / 25000 / 700 | 220 / 25000 / 700 | 220 / 25000 / 700 | 220 / 25000 / 700 |
| hidden (frost / flakes / xp) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) | 210 / 16000 / 700 (2 quests) |
| region0 (frost / flakes / xp) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) | 100 / 8000 / 300 (2 quests) |
| region1 (frost / flakes / xp) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) | 105 / 9000 / 320 (2 quests) |
| region2 (frost / flakes / xp) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) | 160 / 12000 / 520 (2 quests) |
| region3 (frost / flakes / xp) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) | 160 / 13000 / 540 (2 quests) |
| region4 (frost / flakes / xp) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) | 220 / 18000 / 800 (2 quests) |
| region5 (frost / flakes / xp) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) | 220 / 19000 / 840 (2 quests) |
| wander (frost / flakes / xp) | 105 / 8500 / 310 (2 quests) | 105 / 8500 / 310 (2 quests) | 105 / 8500 / 310 (2 quests) | 130 / 10500 / 420 (2 quests) | 105 / 8500 / 310 (2 quests) | 105 / 8500 / 310 (2 quests) | 105 / 8500 / 310 (2 quests) | 105 / 8500 / 310 (2 quests) |

| realm | quests | total frost | total flakes | total xp | boss hp | wave sizes | timers (c course, t timed, d defend) |
|---|---|---|---|---|---|---|---|
| aurora | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |
| badlands | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |
| fjords | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |
| glacier | 19 | 1735 | 150500 | 5860 | 4, 7, 8 | 2+4 | c35 t25 d30 c45 d35 t30 d25 |
| oldk | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |
| reaches | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |
| starfall | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |
| tundra | 19 | 1710 | 148500 | 5750 | 7, 11 | 2+3+3; 3+4 | c40 t25 d30 t30 d35 d25 |

| realm | quest foes used (count) |
|---|---|
| aurora | wisp 11, stormling 9, hound 3, bat 4, golem 2, pup 1 |
| badlands | imp 12, goon 12, golem 3, hound 3 |
| fjords | wisp 10, bat 8, hound 7, goon 3, golem 2 |
| glacier | bat 8, yeti 2, stormling 3, hound 4, pup 2, golem 2 |
| oldk | imp 12, wisp 11, shade 4, golem 3 |
| reaches | shade 9, wisp 4, hound 8, bat 2, golem 2, pup 3, goon 2 |
| starfall | wisp 12, stormling 8, golem 3, imp 7 |
| tundra | hound 12, pup 14, golem 4 |

What this shows:

- **The eight realms pay the same.** Every realm gives 1,710 Frost Crystals, 148,500 snowflakes and 5,750 XP for its 19 quests (the Glacier gives 1,735 / 150,500 / 5,860). All realms sit at the same distance and use the same region tiers (4, 4, 5, 5, 6, 6), so equal pay is consistent.
- **One small difference:** the Glacier's two wandering quests pay 130 / 10,500 / 420 together; every other realm pays 105 / 8,500 / 310. Not changed (see question 71).
- **The Glacier fights differently:** three boss steps (4, 7 and 8 hearts) and one wave fight, where every other realm has two boss steps (7 and 11) and two wave fights. It is the only realm whose quests use yetis.
- **All 152 quests together:** 13,705 Frost Crystals, 1,190,000 snowflakes, 46,110 XP, plus 8 gear pieces and 8 titles from the chain endings.
- Rewards rise by region the same way everywhere: about 50 Frost Crystals a quest in regions 0-1, 80 in 2-3, 110 in 4-5; chain parts 90 / 120 / 220.

## 2. The player model (Frontier Part 1 simulator), re-run today

```
HOURS TO EACH THREAT TIER (targets: Fierce ~5 · Brutal ~20 · Mythic ~50 · Wilderland ~100)
  Calm        0.0 h
  Rising      0.9 h
  Fierce      4.1 h
  Savage      11.8 h
  Brutal      17.6 h
  Dire        36.9 h
  Mythic      49.3 h
  Wilderland  82.5 h
  Abyssal     95.5 h
  Eclipse     168.0 h
  Cataclysm   285.0 h

FIRST PHOENIX PIECE: 61.9 h (target: around Mythic)

FROST CRYSTALS / SNOWFLAKES PER HOUR, by activity (averaged over the run)
  raids                          1073 🔷/h      3528 ❄/h
  fighting (kills, elites)        768 🔷/h      5513 ❄/h
  village jobs                    401 🔷/h      1800 ❄/h
  Endless Dungeon                 370 🔷/h         0 ❄/h
  exploring (chests)               27 🔷/h       121 ❄/h
  side quests                      15 🔷/h       450 ❄/h
  bosses + keeps (first wins)       5 🔷/h       300 ❄/h
  other arcade games (snowflakes)      0 🔷/h     60000 ❄/h
```

Against the targets in the spec (Fierce about 5 h, Brutal about 20 h, Mythic about 50 h, Wilderland about 100 h): Fierce 4.1 h, Brutal 17.6 h, Mythic 49.3 h are close; **Wilderland arrives at 82.5 h, about 17 h early.**

## 3. Where the model is out of date

- The model still assumes **60 side quests in the whole game at 70 Frost Crystals each**, which it turns into about 15 Frost Crystals an hour. The Frontier alone now has 152 quests averaging 90. If a quest takes 5 to 8 minutes (my guess, not measured), questing pays roughly 700 to 1,100 Frost Crystals an hour while quests last, which is about the same as raids (1,073) and more than fighting (768).
- So in a real save, a player who does the Frontier quests gets about 13,700 extra Frost Crystals that the model does not count. That pushes the later tiers earlier still.
- The model does not include The Unmapped, Act X, the Frostlight Festival calendar or the Dealer at all.

## 4. What Part 5 of the spec asked for, and what was not done

| Spec item | Status |
|---|---|
| Re-run the simulator with the full world | Re-run, but the model itself was not updated for the 152 quests, The Unmapped or Act X |
| Tune rewards from exploring vs fighting vs questing | Measured only. Exploring (chests) is by far the lowest at 27 Frost Crystals an hour |
| Tune map and travel prices | Not looked at |
| Threat progression across realms | Not touched: Threat tiers are a fixed number |
| Update the balance report in HANDOFF.md | Pointer added to this file |

Nothing was play-tested. Every time figure above comes from the model or from my guess of minutes per quest.
