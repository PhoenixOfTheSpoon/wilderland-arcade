(Spec from the user, Nov 29 10:35 am — THE GREAT BALANCE + THE ENDLESS FRONTIER; see HANDOFF for queue placement)
SNOW KINGDOM: THE GREAT BALANCE + THE ENDLESS FRONTIER (40× MAP, MAPS EARNED THROUGH SIDE QUESTS) (publish to PhoenixOfTheSpoon/wilderland-arcade, bump BUILD)

This is a giant update. Build it in parts, publish and test after each part, and never break saves. Part order: 1) balance foundations, 2) world engine for a 40× map, 3) mapping + cartographers, 4) filling the world, 5) final balance pass.

═══════════════════════════════════════════
PART 1 · THE GREAT BALANCE
═══════════════════════════════════════════
Lots of systems were added fast (Threat tiers, damage stacking, Fury, Forge Max, gear rebalance, salvage, keeps, raids, the Abyssal Descent, side quests, Burning Winter). Balance the WHOLE Snow Kingdom so it feels fair, hard and rewarding.

1. ONE BALANCE FILE
- Move every important number into one config file (snow-balance.js), grouped by system:
  - damage, health, Threat tables, Fury, stagger;
  - drop rates, forge odds, salvage values;
  - room/upgrade/forge costs, rewards per activity, travel costs, map prices.
- Add comments explaining each number.

2. A BALANCE SIMULATOR (dev-tests)
- A script that simulates a player progressing and prints:
  - Frost Crystals and snowflakes per hour from each activity;
  - hours to reach each Threat tier;
  - gear grade over time;
  - time-to-kill for each boss type at matching Threat;
  - how often a player dies.
- Use it to tune, and put a short balance report (numbers + what changed) in HANDOFF.md.

3. TARGETS
- Progression feels steady:
  - a new player reaches Fierce in ~5 hours, Brutal in ~20, Mythic in ~50, Wilderland in ~100;
  - the new tiers above Wilderland are long-term goals (months).
- Phoenix gear is RARE. A typical player gets their first Phoenix piece around Mythic, and fusing is the real path to Phoenix +12.
- Fight lengths at matching Threat:
  - regular enemies 1–3 hits; region bosses 2–4 min; raid bosses 4–8 min;
  - fake fights 2–4 min; Dumpling 6 10–15 min; Gecko God 20–30 min; Lit finale 20–30 min.
- Deaths: a skilled player dies sometimes to a new boss and rarely to regular enemies. Standing still and healing never wins (Fury). Spamming one attack never wins (variety bonus, phase stagger methods).
- Every activity is worth doing: exploring, side quests, keeps, raids, the Endless Dungeon, fishing/cooking. None is so much better that players only do that.

4. ECONOMY: FIGHT FROST CRYSTAL INFLATION
- Add good FC and snowflake SINKS:
  - buying maps, fast travel fees, repairing outposts, Forge Max, new mounts and camps (Part 4), cosmetics, rerolling gear stats, outpost upgrades.
- Salvage values stay below forge costs.
- Show income and spending in a simple "Treasury" tab (last hour / today).

5. DON'T CHANGE THESE (my choices, leave them exactly):
- Abyssal Descent: ×4 per floor from 1,000 FC + 10,000 snowflakes, 15× enemy damage, no time extensions, one life.
- Group raids: ×3/×4/×5 boss HP and damage by party size, 10× rewards.
- Arena: equal stats, 10 class points.
- Knockout rule: 50% hearts, boss to the top of its phase.
- No heart cap. No hit over 40% of max hearts outside the Abyssal Descent.
- Fury up to ×2.5. Phoenix +10 to +12 fusing-only.
If any of these break the balance badly, TELL ME in the report instead of changing them.

═══════════════════════════════════════════
PART 2 · THE ENDLESS FRONTIER: A MAP 40× BIGGER
═══════════════════════════════════════════
Make the Snow Kingdom world about 40 times bigger in area than it is now: one continuous, walkable open world. It should take a LONG time to explore and map.

1. THE LAYOUT
- The current world (Camp Cocoa, Frostpine, all current regions, keeps, the world expansion) becomes THE HEARTLAND in the middle.
  - Nothing in it moves; old saves load in the same place.
  - The lands beyond and the Dumpling saga keep working.
- Around it, 8 huge REALMS, each with 5–8 regions (40+ new regions total), each realm with its own climate, culture, enemies, music and story:
  - North: the Shattered Glacier Expanse (endless ice, crevasses, ice palaces).
  - Northeast: the Aurora Highlands (mountain kingdoms, sky bridges).
  - East: the Frostfire Badlands (volcanic snow, Lit's influence, geysers).
  - Southeast: the Drowned Fjords (islands, ice-boats, sea caves, whale bones).
  - South: the Evergreen Reaches (vast pine forests, giant trees, druid circles).
  - Southwest: the Silent Tundra (huge open plains, nomad camps, standing stones, herds).
  - West: the Old Kingdoms (ruined cities of a fallen empire, catacombs).
  - Northwest: the Starfall Wastes (meteor craters, crystal storms, strange lights).
- The edges are mysterious: a far "edge of the world" with a final secret.

2. HOW TO BUILD A WORLD THIS BIG (must stay fast on school Chromebooks and phones)
- Generate the terrain from a FIXED SEED (the same world for every player) with region rules: biome, roads, rivers, mountains, forests, lakes.
  - Saves don't store the world, only what changed (opened chests, captured keeps, built things, what you've mapped).
- Hand-placed LANDMARKS and points of interest on top of the generated terrain, so it never feels random.
- Chunk streaming: only nearby chunks are loaded, drawn and simulated. Far chunks unload.
  - Enemy AI, fire and animals only run near the player.
- Save size: explored/mapped areas stored as compressed bitsets per chunk. The save must stay well under the size limit even at 100% explored.
- Use the clean map style from the Big Map Revamp everywhere:
  - natural clustering, not stamped grids;
  - trees block only at the trunk, canopies fade when behind;
  - decoration has no collision;
  - wide roads, clean boss arenas.

3. NEVER EMPTY
- Something interesting roughly every 20–30 seconds of walking:
  - chests, ruins, camps, wandering quests, rare creatures, viewpoints, shrines, caves, fishing spots, lore stones, small events (a broken sled, a lost traveler, a wolf ambush).
- Content to fill the world (spread across realms):
  - 25+ new villages and towns, each with its own look, NPCs, shop, inn and quest board, plus 3+ big cities;
  - 40+ dungeons and caves;
  - 30+ keeps;
  - 100+ shrines/puzzles;
  - 300+ chests;
  - 15+ world bosses (roaming, shown when nearby);
  - 8 realm bosses (one per realm, a big multi-phase fight that unlocks the realm's capital).
- New enemies per realm (custom art), following Threat, boss rules, Fury and phase stagger.
- New Frontier main story thread: a Cartographer's journey to find the edge of the world (dark and mysterious is fine, no gore), with a chapter per realm. It doesn't change the Dumpling saga or Lit's story.

4. TRAVELING A HUGE WORLD
- Walking across the whole world should take 30+ minutes, so give real travel options (each costs Frost Crystals or snowflakes and is earned in the world):
  - Roads with speed boosts.
  - Mounts: the existing sled, reindeer and snowmobile, plus a dog-sled team (fast on roads), an ice-boat (lakes/fjords), a glider kite (long glides from cliffs), and later a small airship (between realm capitals).
  - Waystones: fast travel only to waystones you've FOUND and ACTIVATED, with a fee that grows with distance.
  - Camps: build small camps anywhere (limited number) as personal fast-travel and rest spots.

═══════════════════════════════════════════
PART 3 · MAPPING: EARNED THROUGH SIDE QUESTS
═══════════════════════════════════════════
1. FOG OF WAR
- Unexplored areas are blank parchment on the world map and minimap.
- Walking reveals a sketch: rough outlines only, in your own wobbly hand-drawn style, around where you've been.
- Viewpoints (climb towers, hills, trees) reveal a wider sketch around them.

2. REAL MAPS COME FROM CARTOGRAPHERS
- THE CARTOGRAPHERS' GUILD: a cartographer lives in each region's main village or camp.
- To BUY a region's real map:
  - Complete that cartographer's side quest (a survey, rescuing their lost apprentice, finding a lost map page, escorting them to a viewpoint, solving a ruins puzzle…).
  - Bigger regions need 2–3 side quests from that region first, then the cartographer's own quest.
  - Then pay Frost Crystals + snowflakes. Prices grow with how far the realm is from the Heartland.
- A bought map shows the region's terrain, roads, villages, waystone locations and dungeon entrances.
  - It does NOT show chests, secrets, shrines or hidden quests; you still have to find those.
  - Areas you've walked get full detail: icons for what you found.
- REALM ATLASES: when all regions of a realm are mapped, the Guild master's chain quest unlocks the Realm Atlas (a decorated map, a title, a reward and a mount skin).
- TREASURE MAPS: rare drops and quest rewards showing a riddle and a sketch of a hidden spot, with a great reward.
- The Map Room base room still works:
  - it now also shows found-but-unopened chests on MAPPED regions;
  - higher levels reduce map prices and show more on bought maps.

3. MAP TOOLS
- The world map is a parchment style with zoom levels (world, realm, region).
- Place your own pins and notes.
- Compass on the HUD.
- Track a destination: a trail marker follows roads to it.
- Show % explored and % mapped per region, per realm and overall.
- Mapping achievements: map a region, a realm, the whole world; find the edge of the world.

4. OLD SAVES
- Everything already explored in the Heartland counts as mapped (it was always the home map).
- Nothing already revealed gets hidden again.

═══════════════════════════════════════════
PART 4 · FILL THE WORLD WITH SIDE QUESTS
═══════════════════════════════════════════
- At least 150 new side quests across the realms, including:
  - each region's cartographer quest and the 2–3 side quests that unlock it;
  - realm chains;
  - hidden quests;
  - wandering quests.
- Use every step type (go, items, chase, boss, waves, course, escort, stealth, defend, puzzle, timed delivery, investigate, choice, track, photo, fish, cook, follow, talk-around).
- A mix of funny, heartwarming, spooky and sad; dark is fine, no gore. No copies of existing quests.
- Use the cast with exact lore:
  - Bau Bau the tabby Lord Emperor; Mau Mau the chubby orange tabby Royal Guard who loves food; Loki the golden retriever sorcerer who can't resist a ball.
  - Old Pip the penguin, Nell and Oswald, Rocco the Raccoon, Wren the Frozen Bard, teammates Maya, Leo, Ava and Sam.
  - Minccino never tells how he died. Chao Chao never redeemed. Little Mow not Bau Bau's brother.
  - Dumpling is a leopard gecko drawn side view lying flat.
- Plus new characters per realm.
- Quest journal handles hundreds of quests: filters by realm/region, search, tracked quest, a "recommended next" list.

═══════════════════════════════════════════
PART 5 · FINAL BALANCE PASS
═══════════════════════════════════════════
- Re-run the simulator with the full world. Tune:
  - rewards from exploring vs fighting vs questing;
  - map and travel prices;
  - Threat progression across realms (farther realms have a higher story minimum, so they're harder, but Threat still follows gear).
- Update the balance report in HANDOFF.md.

═══ TEST ═══
- The world is about 40× bigger and all of it streams smoothly without loading screens on a school Chromebook and a phone.
- The Heartland is unchanged and old saves load in the same place.
- Unexplored areas are blank; walking sketches them.
- A region's map can only be bought after its side quests and costs Frost Crystals + snowflakes.
- Bought maps don't reveal secrets.
- Travel options work.
- The save stays small at high exploration.
- The balance report shows the targets are met.
- Everything saves after a reload.
- Admin (Snow Kingdom only):
  - teleport anywhere, reveal or unmap a region, give a map;
  - show chunk borders and collision;
  - run the simulator;
  - force a Threat tier.

ALWAYS:
- Never reset or delete progress; migrate old saves.
- The Snow Kingdom has NO heart cap.
- Snow Kingdom upgrades cost Frost Crystals; the Workshop only has ticket boosters for it.
- No emojis for characters, pets or bosses; custom art only.
- Original music for every realm, city, realm boss and the edge of the world (not "Hex Pup Hustle").
- No real money, no ads.
- Each game shows only its own admin controls.
- Must work on phones and school Chromebooks and save after a reload.