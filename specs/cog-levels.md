# Cog Hollow · The Deep Hollows (levels)

Jonah's brief of Dec 13, 2026 ("go" 12:53, with the builder chat's picks on all six questions). Built by the builder chat in stages.

## Jonah's choices (his "go" took the proposed picks)
1. Coldiron Pass opens when you own all four Home plots and pay 250,000 coins.
2. Later levels open free when the previous level's big project is finished.
3. Each level's three extra plots cost 25,000 / 75,000 / 200,000.
4. Levels you are not in earn at their measured rate: in full while Cog Hollow is open, by the away rule (half, 2 hours at most, all levels together) while it is closed.
5. The Board ranks all levels added together (NOT built yet: stage 2).
6. The dock store is per level, so freight matters.

## Levels
| id | Name | Rule | New things | Project | Bonus everywhere |
|---|---|---|---|---|---|
| cold | Coldiron Pass | Machines outside a Heater's warmth (burns coal) run at half speed | cobalt ore, cobalt plate, blue steel | The Great Hearth | belts 10% faster |
| sunk | The Sunken Works | Tide floods low tiles every few minutes, 30 s warning; Pumps and Sea Walls; flooded belts pause | salt, kelp, rope | The Lighthouse | docks pay 5% more |
| ember | The Ember Vents | Vents give big free power but surge; a Pressure Valve stops wear | sulfur, obsidian | The Forge Crown | 25% more free power |
| mesa | Cloudshelf Mesa | Two heights; Lifts; wind turbines | skymetal, propellers, sailcloth | The Airship | machines 10% faster |
| heart | The Clockwork Heart | Its project needs goods from every level | none | The Heart, then endless tiers | 1% sell price a tier |

Hazards only slow or pause things, never destroy, and never happen while the player is away. One new original character per level; no Wilderland characters.

## Save design (cog-levels.js)
- In memory G holds the level you are in. Per-level fields (PM): b, plots, dug, dugN, dep, store, keep, pw, pwBase, rate. Everything else is shared (coins, research, contracts, skins, codes, made / sold, achievements, blueprints, Home's quest index).
- Other levels wait in `G.lv.maps[id]` (each also has `mr`, its measured coins a second). `G.lv = {cur, maps, open}`.
- ON DISK the top of the save is ALWAYS Home (`CX.pack`, called from save() in cog-hollow.js): the arcade's cogSame / cogBest / "Other factory" read `save.b`, and an older build opens Home untouched and carries `lv` along.
- Every level uses the same 44 x 26 grid, the same four plot ids (home / east / marsh / quarry, renamed and repriced per level) and the same dock tile, so cards, jam finder, blueprints, skins, deposits, contracts and stats work on whatever is in memory. Travel (`CX.lv.travel`) closes cards and drags, swaps the PM fields, refills K.NODES and CX.PLOTS in place and rebuilds the ground (`CX.lvTer` hook in cog-land.js build()).
- Save size: dev-tests/cog-levels-size.js (worst case six full maps: about 325,000 of 900,000 characters; with a six-level spare factory about 650,000).

## Stages
1. DONE (33e): Levels button, Hollow Map, unlock, travel, save design, background earning, Coldiron Pass as bare land.
2. Coldiron Pass in full (Heater, cold rule, cobalt chain, 6-8 quests, the Great Hearth project and its bonus), freight (Depot / Yard, 30 s, 60 a minute, upgradable), Board = all levels, level art and Recipe Book / Worth entries.
3. The Sunken Works. 4. The Ember Vents. 5. Cloudshelf Mesa. 6. The Clockwork Heart and its endless tiers.

## Tests
dev-tests/cog-levels.js (browser), dev-tests/cog-levels-size.js (node).
