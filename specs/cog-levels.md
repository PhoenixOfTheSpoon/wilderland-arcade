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
2a. DONE (33g, cog-lv-coldiron.js): the cold (machines more than 4 tiles from a burning Heater at half speed; Heater 150 coins, holds 12 coal, burns 1 every 20 s), cobalt ore (v 3) > cobalt plate (v 10, Smelter) > blue steel (v 45, Furnace: cobalt plate + steel + coal), six quests from Hesper Kettlewick (500 / 1,000 / 2,500 / 5,000 / 10,000 / 20,000 coins; G.lv.q.cold), Board = all levels.
2a+ DONE (33h): cold research (Jonah's picks): cold1 Wool Lagging 20 rp (cold machines 0.75x), cold2 Frostproof Bearings 40 rp (1x, Heaters not needed), cold3 Coldforged Engines 80 rp (EVERY machine in Coldiron Pass 2x, Heater or not).
2b. DONE (33k, cog-project.js): the Great Hearth. Four stages delivered from the level's DOCK STORE (not a belt-fed site: belts to the dock with "Make the dock save these", Home supply, and later freight all feed it): Foundations 150 brick + 300 iron plate; Firebox 200 steel + 150 cobalt plate; Chimney 120 blue steel + 200 gear; Lighting 300 blue steel + 100 clock. Finish: scene, 50 research points, belts 10% faster everywhere (G.lv.done.cold). Opening The Sunken Works on finishing comes with that level.
2a++ DONE (33i / 33j): Home supply (G.lv.link, G.lv.hsr) and the repeatable research (cog-research2.js).
2c. CHANGED in 33m at Jonah's request: the Depot is the TELEPORT PAD, instant and with no limit a minute. Was (33l, cog-freight.js): Freight Depot (Move tab, 500 coins) sends what belts bring to the destination level's DOCK STORE after 30 s, 60 a minute for a whole level; destination per level on the Hollow Map (G.lv.fto), on the way in G.lv.fr. No separate Yard building (things land in the dock store) and no upgrades yet; Depots only run in the level you are in.
3. The Sunken Works. 4. The Ember Vents. 5. Cloudshelf Mesa. 6. The Clockwork Heart and its endless tiers.

## Tests
dev-tests/cog-levels.js (browser), dev-tests/cog-levels-size.js (node).
