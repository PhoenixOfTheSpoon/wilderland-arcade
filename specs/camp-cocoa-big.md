(Spec from the user, Nov 30 6:46 pm — CAMP COCOA BIG; plan + layout sketch first, wait for his "go")
CAMP COCOA: MAKE IT WAY BIGGER + BIGGER BUILDINGS + NOTHING OVERLAPS. Read HANDOFF.md first. Big build: send me a short plan with a sketch of the new layout (a simple top-down map of where every building goes, as a screenshot) and wait for my "go".

THE PROBLEM
Camp Cocoa is far too small. The castle is only 24×20 tiles (snow-castle.js X0 38–62, Y0 76–96; snow-world clear(50, 86, 7, CAMP) and the CAMP/wall stamp). The 19 room buildings (SPOTS: barracks, guard, forge, kitchen, pantry, trophy, shrine, yard, well, lodge, armory, maproom, infirmary, beacon, mine, warroom, hall, vault, forgemax) grow with their room level and pile on top of each other. Add the campfire, Old Pip, the throne, the Arcade Tent, Mau Mau, teammates, signs, name tags and E-prompts, and you can't see or click anything.

═══ 1. A MUCH BIGGER CAMP ═══
- Make the castle at LEAST 2.5× wider and 2.5× taller (around 60×50 tiles or more; propose the exact size in the plan). It should feel like a real winter castle town, not a crowded yard.
- Clear layout with districts and wide paths, e.g.:
  - Centre: the campfire square (Old Pip, the throne of Lord Emperor Bau Bau, Mau Mau);
  - Crafting: Forge, Forge Max, Snowball Workbench, Armory;
  - Home: Kitchen, Mau Mau's Pantry, Snow Friends Lodge, Infirmary, Well;
  - Military: Barracks, Royal Guard Post, Training Yard, War Room (War Table), Map Room, Beacon;
  - Treasure: Vault, Trophy Hall, Mine;
  - Spirit: Spirit Shrine;
  - Fun: the Arcade Tent;
  - Gates on every side.
- Leave EMPTY marked plots (with a sign "Coming soon") for future rooms (the castle goes to level 111 later), so new rooms never squeeze in again.
- Walls, towers, gates, banners, lights and sky effects still grow with the 12 base levels exactly as now, just at the new size.
- If it can't fit in the open world without breaking things around it, move what's in the way (roads re-run with snow-roads, waystones, chests, notes, views, landmarks, spawn zones), and check every region stays reachable (BFS). Explain in the plan what you'll move. Don't touch keeps, villages, saga/realm areas or the Frontier.

═══ 2. BIGGER BUILDINGS ═══
- Every room building about 2× bigger than now, each on its OWN plot with a fence/edge, a clear front door, and a gap of at least 2 tiles between buildings at max level (level 12).
- Each building looks clearly different (shape, roof, colour accent, a big readable sign with the room name and level), so you can tell what it is from far away.
- Level 0 = empty plot with a sign, like now.
- Bigger interiors are NOT needed now. Just the outside.
- House style art (bold even black outlines with rounded ends, flat muted warm colours, 1–2 accents, one light source + one flat shade, wood grain and tiny scuffs), pre-rendered to caches with HS.prop / HS.live so it stays fast on Chromebooks.

═══ 3. MAKE EVERYTHING CLEAR (no overlapping anywhere in camp) ═══
- Nothing overlaps: buildings, NPCs, teammates, pets, signs, the throne, the fire, the tent, interactables.
- Every interactable has its own clear spot. The E-prompt / touch "Use" chip shows ONE thing: the one you're facing or closest to, with its name. No stacked prompts.
- Name tags: only show for what's near you; fade others; never stack on top of each other (push them apart).
- Teammates and Mau Mau idle in their own spots, not on top of doors or each other.
- HUD, chips and the action bar never cover the thing you're talking to.
- Also fix any overlapping I'd see on a phone (small screen) and on a school Chromebook (1366×768).

═══ 4. GETTING AROUND A BIG CAMP ═══
- Faster walking on camp paths (a bit faster than now).
- A camp directory: a signpost by the fire + a "Camp" tab in the map (M) where you tap a building to walk-path (gold trail arrow) or instantly jump to its door (inside the camp walls only).
- The minimap shows building icons inside camp.

═══ 5. DON'T BREAK ANYTHING (very important) ═══
- NEVER reset progress. Room levels, base level, everything stays exactly as is. Only positions and drawings change.
- Update every place that uses the old camp positions: grep for FIRE, CAMPX, PIP, TENT, THRONE, SPOTS, X0/X1/Y0/Y1, clear(50, 86, …), region 'camp', and anything else that measures distance from the campfire. Examples:
  - the tutorial (safe zone within 14 tiles of the fire, practice snowmen);
  - the Shady Dude (never within 10 tiles of the fire);
  - Lit's spots (FIRE offsets);
  - Replant;
  - the Arcade Tent (key 6);
  - saga / Unmapped / Act X camp scenes;
  - respawn "Back at Camp Cocoa";
  - spawn-safety checks;
  - quests and guide steps that point to buildings.
  Scale those safe radii to the new size.
- Old saves standing somewhere that's now a wall or building get moved to the nearest open spot.
- Story lore and characters exactly as they are (Bau Bau a TABBY on his throne, Mau Mau the chubby orange tabby, Old Pip the penguin).
- Area music keeps playing.

═══ 6. ADMIN & TESTS ═══
- Snow Kingdom admin: "Camp layout" view (outlines every building plot, interact spot and name tag box in a colour, red where two overlap), "set all rooms to level 12" preview (temporary, doesn't change my save), teleport to any building.
- dev-tests/camp-layout.js: at every base level 0–12 and every room level 0–12, no two building plots, interact spots or NPC idle spots overlap; every building door is reachable from the fire; every region of the world still reachable; old saves load with all room levels kept; player saved inside a new wall is moved out; tutorial, Shady Dude, Lit and respawn still work. Screenshots at phone size and 1366×768 (before and after) in dev-tests/art/.
- Run the old tests (tutorial, keeps, roads, lit, fury, abyss, lick, guide-early).
- Add a What's New entry with a NEW title. Update HANDOFF.md, full spec in specs/camp-cocoa-big.md.

Plan first: the layout sketch, the new size, what has to move, and the parts (e.g. 1 new walls/map stamp + migration, 2 building plots + bigger art, 3 clarity pass (prompts/tags/NPC spots), 4 camp directory + minimap, 5 tests + screenshots), then wait for my "go".