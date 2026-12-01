BUILDING INTERIORS: walk into real buildings with E, bigger insides, workers working. Read HANDOFF.md first (Camp Cocoa Big 17s–17w is done; build on it). I want this ASAP: send a SHORT plan, and make part 1 small so it ships fast. Wait for my "go".

THE PROBLEM
Every building is just a flat drawing of shapes you stand next to. Low-level rooms aren't even buildings (Barracks lv 1 is a red triangle tent, Forge lv 1 is an anvil). I want real buildings you can WALK INTO.

═══ 1. ENTERING ═══
- Walk up to a building's door and press E (touch: the Use chip) → a quick fade → you're inside. Walk out the door (or press E at the door) → back outside at the doorstep.
- Which buildings:
  - every Camp Cocoa room building;
  - the castle keep (a throne hall where Lord Emperor Bau Bau sits);
  - village buildings with a door (shops, inns, homes, bakery etc. in Pinecrest, Emberford and any Frontier villages);
  - the main hall of outposts/keeps you've CAPTURED.
  NOT enemy keeps (fights stay outside).
- ONLY REAL BUILDINGS: if a room's current look isn't an actual building yet (level 0 plot, a tent, an open-air anvil/stand, a snowman, a sign), you CAN'T enter. E opens its panel like now and shows "Upgrade to Level X to build a real [Forge] you can walk into." For every room, define the first level whose look is a real building with walls, a roof and a door. Its outside drawing must have a clear door from that level up.
- Can't enter during a boss arena, siege, keep counterattack, raid or Abyssal Descent. Enemies never follow you in. Inside is always safe (no damage, no spawns).
- Nothing gets slower: holding E (long-press on touch) at the door, or the camp directory, still opens the room's panel straight away without walking in.

═══ 2. BIGGER INSIDES ═══
- Insides are much bigger than the outside looks (that's fine and fun), and grow with the room level: low levels = one cosy room; high levels = big halls with several rooms, back rooms and upstairs (stairs = change floor).
- Each building's function moves INSIDE as a station you walk to and press E (anvil → Forge panel, counter → shop, War Table → raids, map table → Map Room, beds → Infirmary, etc.). The station opens the same panel as now.
- House style art, extra detail indoors:
  - bold even black outlines with rounded ends, flat muted warm colours, 1–2 accents, one light source + one flat shade;
  - slight 3/4 perspective, wood grain and tiny scuff marks;
  - lamps glowing at night, snow on the windows, frost on the glass.
  Pre-render each interior background to a cache (redo only when the level changes) so it's fast on Chromebooks and phones. Interiors fit the screen on a phone.
- Area music keeps playing: a softer "indoors" version of the area's own music (original). Never "Hex Pup Hustle".

═══ 3. WORKERS ═══
- Every real building has workers doing their job, more as the level goes up (about 1 at the first real level, up to ~6–10 at level 12; cap what's animated at ~12 per screen):
  - smiths hammering in time at the Forge;
  - cooks stirring cocoa in the Kitchen;
  - guards drilling in the Barracks;
  - miners pushing carts in the Mine;
  - clerks counting in the Vault;
  - shopkeepers, innkeepers, bakers in the villages, and so on.
- Custom art only (no emojis), house style: simple round characters, small black dot eyes, tiny flat line mouth, no nose, noodle limbs, deadpan; pose-to-pose with holds, blinks, idle breathing. Each building's workers wear a uniform in its colour.
- PAY: workers get paid from whatever the building is servicing (the Forge from forging fees, the Kitchen from cocoa, the Inn from rooms, shops from sales, the Mine from ore). Their wages come ONLY out of the building's own takings, NEVER out of the player's snowflakes, Frost Crystals or tickets, and nothing the player gets now goes down.
  - A ledger board in each building shows today's takings, wages paid and the building's mood.
  - Payday at dusk each in-game day: workers line up at the pay chest and cheer.
- Talk to workers (E): short lines about their job, the Kingdom and the story so far (they react to what you've done, e.g. after the Gecko God or Lit).
- Day/night: most workers go home at night. A night shift keeps the Forge and the Beacon going.

═══ 4. COOL STUFF INSIDE (ideas, include them) ═══
- Throne hall: Lord Emperor Bau Bau (a TABBY) on his throne, Royal Guard Mau Mau beside him, banners for every base level.
- Mau Mau's Pantry: Mau Mau's snack stash. Sometimes he's inside "checking the stock" (eating). Get too close to the good shelf → "SHIELD BELLY!".
- Trophy Hall: REAL trophies from your save: Dumpling saga, the Gecko God, Lit / The Burning Winter, Unmapped acts, best Abyssal Descent floor plaque, raid clears, achievements. Empty pedestals with "???" for ones you don't have yet.
- Armory: a mannequin wearing your equipped gear (PURE glow if you have it), racks with your best gear and snowball collection.
- Map Room: Archivist Pell (owl) at a big table map that shows your real explored regions and Unmapped progress.
- War Room: the War Table with little raid figurines.
- Barracks: bunks for Maya, Leo, Ava and Sam with their own stuff. They rest here when they're not with you.
- Infirmary: lying in a bed heals you to full.
- Vault: coin and crystal piles that grow with your real bank (log scale).
- Mine: a lift that goes down to a deeper mine room.
- Inns: rest; sometimes Wren the Frozen Bard performs.
- Secrets: a hidden collectible in every interior (a "Found it" book in the Lodge), a cat napping spot, and things you can use: sit in chairs, ring a bell, warm up at a fireplace.
- Keep lore exact. Minccino is only at the Driveway Shrine (not the Spirit Shrine). Chao Chao doesn't appear indoors. Old Pip stays by the campfire.

═══ 5. DON'T BREAK ANYTHING ═══
- NEVER reset progress. Room levels, base level, everything stays exactly as is.
- Save where you are: reloading inside puts you back inside (or at that door if the interior changed).
- Every existing E-interaction, quest step, guide step and tutorial step that pointed at a building still works (move it to the inside station, and keep the outside quick-open).
- Arcade lives cap / Kingdom heart rules untouched. Admin controls only in the Snow Kingdom admin.

═══ 6. ADMIN & TESTS ═══
- Admin: enter any interior at any level, show door / station / worker boxes, set workers, trigger payday, "can enter" override for testing.
- dev-tests/interiors.js: every building enters/exits with E; not-yet-real levels refuse with the upgrade message; stations open the right panels; the long-press quick-open works; no entering during boss/siege/raid/Abyss; reload inside works; wages never touch player currencies; old saves load with every level kept; screenshots of each interior at its first real level and at level 12, phone size and 1366×768.
- Run the old tests (camp-layout, tutorial, keeps, guide-early, lick, fury, abyss).
- What's New entry with a NEW title. Update HANDOFF.md, full spec in specs/interiors.md.

Plan (keep it short): e.g. 1 enter/exit system + "real building" levels + one interior (Forge) as a sample, publish → 2 all Camp Cocoa rooms + throne hall → 3 workers + pay + ledger → 4 village buildings + captured outposts → 5 trophies/secrets/extras + tests. Then wait for my "go".