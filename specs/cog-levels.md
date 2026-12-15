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
3. DONE (33w, cog-lv-sunken.js): The Sunken Works. EVERY NUMBER BELOW IS A FIRST GUESS (MORNING-REPORT question 12).
   - Opening: by itself and free the moment the Great Hearth is finished (`G.lv.done.cold`); until then the Hollow Map says "Opens by itself, free, when Coldiron Pass's big project is finished." (`LV.sunk.soon` is now a getter: 2 while waiting, 0 after; `soon: 1` still means "not built yet".)
   - Land: five bodies of water (a tide pool in the first plot, a creek, a lagoon, a small pool, the sea in one corner), each ringed with LOW SAND (ground type 5, the game's existing sand, on which machines already work at 0.9x). About 165 low tiles and 150 of water on the 44 x 26 map. Plots: Tide Yard 0, Creek Bank 25,000, The Lagoon 75,000, Breakwater 200,000. Patches: the usual ores plus SALT and KELP in every plot.
   - The tide: out for 180 s (the last 30 s are the warning), in for 45 s, round and round. While it is in, a BELT on a low tile that is not kept dry stops (CX.beltSp 0); machines, Move pieces and pipes do not stop; nothing is lost. It only moves while you are in the level with the game open, starts "out" every time you arrive or load, and is not saved. No tide inside a Factory Box you are editing or in a measuring run (those use Home's rules).
   - SEA WALL (Move tab, 40 coins): keeps its own tile and the 8 round it dry. TIDE PUMP (Move tab, 300 coins, 6 power; the spec's "Pump", renamed so it is not mixed up with the pipe Pump of 33v): keeps everything within 3 tiles dry. Both tools only show in The Sunken Works.
   - What you see: a clock at the top ("Tide out 2:10" / "Tide comes in 0:25" / "High tide 0:40"; a tap says how many low tiles are kept dry), a message at each change, the low sand pulsing blue in the warning and under water at high tide, tiles kept dry outlined in green, and the low sand outlined while you hold either tool. A belt on low sand says so on its card.
   - New things: salt (worth 3), kelp (worth 3), rope (worth 14) = 2 kelp in a Wire Mill (2 s). Drawn item art for all three.
   - Quests from Nerys Tidewell, the harbour keeper (original; `G.lv.q.sunk`): a Sea Wall that keeps low sand dry (500), 8 low tiles dry at once (1,000), sell 30 salt (2,500), make 20 rope (5,000), 1,000 coins a minute (10,000), sell 150 rope (20,000). The same pay as Hesper's six.
   - Project THE LIGHTHOUSE (cog-project.js, `PROJ.sunk`, with its own finished picture through the new `PROJ[id].draw(g, t, f)`): The Rock Footing 200 brick + 150 salt; The Tower 200 steel + 100 rope; The Lamp Room 150 glass + 200 gear + 200 rope; Lighting the Lamp 100 blue steel + 150 clockwork + 300 rope. Finish: 50 research points and docks pay 5% more in every level (CX.sell). Opening The Ember Vents on finishing comes with that level.
   - API: window.WLCogX.sunk = {Q, OUT, WARN, IN, WALL_R, PUMP_R, PUMP_PW, low(x, y), isDry(x, y), flooded(x, y), state(), _set(seconds) (tests), picture(type, size)}. DOM: data-b=tide (data-tide=out|warn|in), data-tool=seawall|tpump, data-tide-card, data-tide-covers.
4. DONE (33x, cog-lv-ember.js): The Ember Vents. EVERY NUMBER BELOW IS A FIRST GUESS (MORNING-REPORT question 13).
   - Opening: by itself and free the moment the Lighthouse is finished (`G.lv.done.sunk`); `LV.ember.soon` is a getter like The Sunken Works'.
   - Land: black ground with more rock and hills in the three plots for sale, and TWELVE STEAM VENTS at fixed tiles (three a plot; CX.ember.VENTS). Plots: Cinder Flat 0, Sulfur Terraces 25,000, Glass Field 75,000, The Caldera 200,000. Patches: the usual ores plus SULFUR in every plot.
   - VENT CAP (Factory tab, 250 coins): only goes on a vent, and nothing else can be built on one (CX.landWhy). Each gives 40 power for nothing (CX.pwAdd), for as long as you are in the level.
   - The surge: calm for 150 s (the last 20 s are the warning), then a 30 s surge, round and round. While it surges, if ANY capped vent has no Pressure Valve next to it, every working machine in the level wears 20 times as fast (CX.wearMul; wear is the game's old rule: after enough work a machine runs at 75% until you tap it; Repair Bots research still fixes it). If every cap has a valve, or no vent is capped, a surge does nothing. Only while you are in the level with the game open; starts calm on every arrival and load; not saved.
   - PRESSURE VALVE (Factory tab, 400 coins): on any of the 8 tiles round a Vent Cap it holds that cap's surges. Both tools only show in The Ember Vents.
   - What you see: open vents as cracks with fire far down and drifting steam, a clock at the top ("Vents calm 2:10" / "Surge in 0:15" / "Surge! 0:25"; a tap says how many vents are capped and how many are bare), a message at each change, bare caps outlined amber when calm and flashing red in a surge, valved caps green.
   - New things: sulfur (worth 3); obsidian (worth 16) = 1 sand + 1 sulfur in a Glassworks (3 s). Drawn item art for both.
   - Quests from Maren Ashdown, the vent warden (original; `G.lv.q.ember`): cap a vent (500), a Pressure Valve by every cap (1,000), sell 30 sulfur (2,500), make 20 obsidian (5,000), 1,000 coins a minute (10,000), sell 100 obsidian (20,000).
   - Project THE FORGE CROWN (`PROJ.ember`, own picture): The Anvil Ring 250 steel + 100 obsidian; The Bellows 150 rope + 200 sulfur; The Crown Frame 150 blue steel + 200 obsidian; Firing the Crown 300 obsidian + 150 clockwork + 300 sulfur. Finish: 50 research points and 25% more free power in every level (a quarter of the level's free supply, G.pwBase, added through CX.pwAdd). Opening Cloudshelf Mesa on finishing comes with that level.
   - API: window.WLCogX.ember = {Q, VENTS, CALM, WARN, SURGE, SURGE_WEAR, VENT_PW, BONUS, ventAt(x, y), valved(cap), hot(), state(), _set(seconds) (tests), picture(type, size)}. DOM: data-b=surge (data-surge=calm|warn|surge), data-tool=vcap|pvalve, data-vent-card, data-vent-safe, data-vent-holds.
5. DONE (33y, cog-lv-mesa.js): Cloudshelf Mesa. EVERY NUMBER BELOW IS A FIRST GUESS (MORNING-REPORT question 14).
   - Opening: by itself and free the moment the Forge Crown is finished (`G.lv.done.ember`); `LV.mesa.soon` is a getter like the two levels before.
   - Two heights: four shelves of HIGH ground (CX.mesa.SHELF, about a fifth of the map; drawn paler with a dark cliff edge below and to the right and a light rim above and to the left through a CX.floor wrap) over the low plain. The heights are part of the map (a fixed table), not of the save.
   - The rule (a CX.accept wrap, only in this level): nothing is handed between a tile on one height and a tile on the other. A belt, a machine, a Gatherer, a Picker Arm, a Storage Network Port or a Pipe Tap next to the cliff simply waits; nothing is lost. A belt that points over the cliff at something gets an amber bar and a line on its card. A belt Tunnel cannot be built in line with a Tunnel on the other height (it would carry things across by itself). A pipe feeding a machine is not held by it, and the Storage Network and Teleport Pads carry things wherever their pieces stand (a belt into a Network Chest still has to be on the chest's height).
   - LIFT (Move tab, 120 coins, holds 4): takes anything from belts and machines on either height and hands it to belts that lead away from it, docks, Move pieces and machines next to it, on either height, taking turns between its sides.
   - WIND TURBINE (Factory tab, 300 coins): only on high ground (CX.landWhy); 15 power, always, while you are in the level. Both tools only show on Cloudshelf Mesa. There is no hazard and no clock here.
   - New things: SKYMETAL (worth 4; patches only on the shelves, so every skymetal line needs a Lift or a dock up there), PROPELLER (worth 40) = 2 skymetal + 1 gear in an Assembler (3 s), SAILCLOTH (worth 36) = 2 rope in a Wire Mill (2.5 s). Rope has to come from The Sunken Works (Teleport Pad): there is no kelp here. Drawn item art for all three.
   - Quests from Isolde Farthing, the airwright (original; `G.lv.q.mesa`): send something through a Lift (500), a Wind Turbine (1,000), sell 30 skymetal (2,500), make 20 propellers (5,000), 1,000 coins a minute (10,000), make 30 sailcloth (20,000).
   - Project THE AIRSHIP (`PROJ.mesa`, own picture): The Keel 300 plank + 200 skymetal; The Envelope 150 sailcloth + 150 rope; The Engines 100 propeller + 200 steel; Casting Off 150 propeller + 200 sailcloth + 100 obsidian. Finish: 50 research points and machines 10% faster in every level (CX.spd, Gatherers and every machine with a recipe). Opening The Clockwork Heart on finishing comes with that level.
   - API: window.WLCogX.mesa = {Q, SHELF, TURB_PW, LIFT_HOLD, FAST, hi(x, y), cliff(belt), state() ({lifted, turbs, blocked, q}), picture(type, size)}. DOM: data-tool=lift|wturb, data-mesa-card=belt|lift|wturb.
6. The Clockwork Heart and its endless tiers.

## Tests
dev-tests/cog-levels.js (browser), dev-tests/cog-levels-size.js (node). The Sunken Works: dev-tests/cog-sunken.js (browser, 21 checks). The Ember Vents: dev-tests/cog-ember.js (browser, 21 checks). Cloudshelf Mesa: dev-tests/cog-mesa.js (browser, 17 checks).
