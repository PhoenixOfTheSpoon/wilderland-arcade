SNOW KINGDOM: BUILDINGS + KEEPS ART OVERHAUL, AND KEEP WALLS REBUILD WHEN CAPTURED (publish to PhoenixOfTheSpoon/wilderland-arcade, bump BUILD)

═══ 1. WHY EVERYTHING IS PURPLE BRICKS ═══
Every wall in the Snow Kingdom is drawn with the same WALL tile (snow-world.js tile drawing: fill '#3e2c62' with dark brick lines), so keeps, citadels, dungeons and buildings all look like the same weird purple bricks. Each keep in snow-keeps.js already has its own color (KD … col), but the walls ignore it.

Fix: walls and buildings get MATERIALS and STYLES based on who built them and where:
- Bau Bau's kingdom / Camp Cocoa / your outposts: pale stone and timber, blue and gold banners, warm windows.
- Villages: wooden houses with snowy roofs, chimneys with smoke, fences, lanterns, market stalls. Each village has its own look (Frostpine pine wood, Mirrormere stilt houses, Ember Springs bathhouses).
- Dumpling's army keeps: dark slate and black ice, spikes, gecko banners. Each keep uses its own color from KD.
- Scorched Keeps (the Kindled): charred stone, glowing cracks, embers, smoke.
- Ancient ruins / shrines: mossy old stone, carvings, broken pillars.
- Raid dungeons / temples: each with its own material (ice crystal, sunken stone, clockwork brass…).
- Dumpling's Citadel: keep its dark theme, but with real detail, not flat bricks.

═══ 2. MAKE BUILDINGS NOT BORING ═══
- Draw walls with depth: a top face and a front face (pseudo-3D), crenellations on castle walls, varied stone sizes, snow piled on tops, icicles hanging, moss/cracks/variation so no two wall stretches look the same.
- Real buildings, not just wall blocks:
  - roofs (different shapes per style), doors, windows that glow at night, chimneys, balconies, signs, banners that flap;
  - towers with pointed or flat roofs, gatehouses with portcullises;
  - courtyards with wells, carts, barrels, training dummies.
- Damage states: walls show cracks, missing stones and rubble as they take damage; fire scorches walls in fire events.
- Keep everything readable from the top-down view, and in low-effects mode use simpler versions.
- No emojis drawn in the world for buildings or characters; custom art.

═══ 3. KEEP WALLS REBUILD WHEN YOU TAKE THE KEEP ═══
Right now, once a keep is captured, the gate stays open forever (open(): gOpen = s.g || s.cap) and smashed cracked walls stay broken.

Fix:
- When you capture a keep, your garrison REBUILDS it: a short rebuild animation (scaffolding, workers, snow-bricks), then the gate and walls come back.
  - The walls switch to YOUR outpost style (pale stone, your banners).
  - The gate becomes YOUR gate: it opens automatically for you and your teammates, and closes for enemies.
- Walls and the gate have health in counterattacks:
  - They regenerate between counterattacks (faster with the Walls outpost upgrade).
  - If broken during a counterattack, they rebuild automatically after the fight is won.
- The Walls outpost upgrade visibly changes the walls each level (wooden palisade → stone → reinforced stone with towers → crystal-ice fortress).
- If a keep is retaken by enemies, its walls switch back to the enemy style and the assault works as before (break the gate or cracked wall).
- Old saves: keeps already captured rebuild their walls and gate the first time you visit after this update.

═══ TEST ═══
- No more identical purple brick walls anywhere; each keep, village and dungeon has its own look.
- Walls have depth, snow and detail.
- Capturing a keep rebuilds its gate and walls in your style; the gate opens for you.
- Walls regenerate between counterattacks and after a won defense.
- Already-captured keeps in old saves rebuild on first visit.
- Smooth on a phone and a Chromebook; saves after a reload.
- Admin (Snow Kingdom only): rebuild or break any keep's walls, trigger a counterattack.

ALWAYS:
- Never reset or delete progress; migrate old saves.
- The Snow Kingdom has NO heart cap.
- Snow Kingdom upgrades cost Frost Crystals; the Workshop only has ticket boosters for it.
- No emojis for characters or bosses.
- No real money, no ads.
- Each game shows only its own admin controls.