THE CASTLE INTERIOR: make the inside of the castle keep (the "Wilderland Winter Kingdom" building in Camp Cocoa, today the one-room Throne Hall) MASSIVE. Read HANDOFF.md, specs/interiors.md and specs/camp-cocoa-big.md first. Repo: PhoenixOfTheSpoon/wilderland-arcade (branch main). Big build: send me a short plan with a floor map sketch (a screenshot of a simple top-down layout of every floor), then wait for my "go".

═══ 0. ANOTHER CHAT IS WORKING IN THIS REPO AT THE SAME TIME ═══
- The other chat is doing room decoration (snow-decor.js, 19d "Camp Cocoa rooms fill up as they level") and other work. DON'T edit snow-decor.js, the other 19 room interiors, or anything it's in the middle of.
- Build the castle in NEW files (e.g. snow-castle-inside.js + snow-castle-inside-data.js). Hook it into snow-interiors.js / snow-world.js / the loader with as few lines as possible, and say exactly which lines in the plan.
- git pull before every commit, small commits, on a conflict rebase onto the latest main and re-run the tests. Never force-push, never undo the other chat's work. Check HANDOFF.md for what it's doing before each part, and add your own line there so it knows what you're doing.

═══ 1. A HUGE CASTLE ═══
- Entering the keep's door (E) takes you into a real palace that grows with the base level (1–12, and leaves room for the castle going to level 111 later):
  - low levels: an entrance hall + the Throne Room + a few rooms;
  - level 12: a MASSIVE castle, at least 6 floors (cellars → ground → upper floors → towers) and 40+ rooms, wings and corridors, much bigger inside than the outside.
- Rooms that are locked by your base level show a closed door with "Opens at castle level X".
- Ideas for rooms (use them, add more):
  - The Grand Entrance Hall with a double staircase.
  - The Throne Room: Lord Emperor Bau Bau's throne, Royal Guard Mau Mau beside it, a banner for every base level. Keep the current station 'Throne' → the castle/fort panel working exactly as now.
  - The Banquet Hall: long tables, a feast on payday.
  - The Royal Library: lore books that retell the story so far (Dumpling saga, the Gecko God, The Burning Winter, The Unmapped), only the chapters the player has reached; Archivist Pell visits.
  - The Gallery of Your Journey: framed paintings in house style of every boss you've beaten, empty frames with "???" for the rest.
  - Bau Bau's royal nap room, Mau Mau's private snack vault ("SHIELD BELLY!" if you go for the good snacks).
  - A winter garden courtyard inside the walls.
  - An observatory at the top of the highest tower (aurora at night).
  - The music room (plays the area's own music variations; never Hex Pup Hustle).
  - The ballroom, the royal guard quarters, the bell tower, the war council chamber (a view of the War Table, not a second one).
  - The cellars and catacombs: secret passages, a hidden door puzzle or two, a castle treasure hunt with collectibles.
- Don't duplicate rooms that already have their own building in Camp Cocoa (Forge, Kitchen, Armory, Vault, Map Room, War Room, etc.). The castle can have a doorway/balcony that LOOKS toward them, but their stations stay in their own buildings.

═══ 2. ALIVE ═══
- People everywhere, more as the level goes up: royal guards patrolling, servants carrying things, cooks, librarians, gardeners. Reuse the workers system from snow-workers.js (custom art, no emojis, house style, talk with E, paid from the castle's own takings, night shift).
- Bau Bau and Mau Mau use the existing rules for where they can appear (Bau Bau only when freed and not in your party, as today).
- Small things to do: sit on the throne when Bau Bau is away (deadpan reaction if he comes back), ring the bell tower, eat at the banquet (small short buff, propose the number in the plan), read books, find secrets, pet the castle cat.

═══ 3. GETTING AROUND ═══
- Stairs between floors, a fast "Castle map" (press M inside the castle): every floor, your position, tap a room to walk-trail or jump to its door, rooms you haven't visited greyed.
- Doors and corridors are clear and wide. Nothing overlaps: furniture, people, name tags, E-prompts (one prompt at a time, the thing you face).

═══ 4. THE OUTSIDE OF THE KEEP (from my screenshot) ═══
- Outside, guards, Mau Mau and the name tag stand ON the castle drawing, covering it and the door. Give them proper spots in front of/around the keep, never over the building, its door or its sign.
- Make the level-12 keep look as grand as the inside: bigger, real towers, walls, windows and a big door, not rounded shapes. Do this in your new file (the keep drawing in snow-castle.js may be called from there), coordinating with the other chat if it touches snow-castle.js.

═══ 5. MY RULES (always) ═══
- NEVER reset or delete progress. Old saves load; a player saved inside the old Throne Hall lands in the new Throne Room.
- Lore exact:
  - Bau Bau is a TABBY cat;
  - Mau Mau is a chubby orange tabby, loves food, "SHIELD BELLY!";
  - Minccino is only at the Driveway Shrine and never tells how he died;
  - Chao Chao "The Fallen" is never redeemed (no friendly portrait);
  - Little Mow is NOT Bau Bau's brother;
  - Oswald is Nell the Baker's cat.
- No emojis for characters/pets/enemies/bosses. House art style:
  - bold even black outlines with rounded ends;
  - flat muted warm colours with 1–2 accents;
  - one light source + one flat shade;
  - simple round characters with dot eyes;
  - 3/4 perspective with wood grain and scuffs;
  - pose-to-pose animation.
- FAST on school Chromebooks and phones: only the current floor is drawn, each room's background pre-rendered to a cache (redo only when the level changes), cap animated people per screen (~12), Low effects mode simpler.
- Area music keeps playing (the softer indoor version). Kingdom upgrades cost Frost Crystals; the castle gives no new paid currencies, no real money, no ads.
- Each game only its own admin controls.

═══ 6. ADMIN & TESTS ═══
- Snow Kingdom admin: enter the castle at any base level 1–12, jump to any floor/room, show door/stair/station/people boxes (red where two overlap), unlock all rooms (test only, doesn't change the save).
- dev-tests/castle-inside.js: every floor reachable from the entrance at every level; locked rooms locked until their level; no overlaps at levels 1, 6, 12; the Throne station still opens the castle panel; old save inside the Throne Hall loads into the Throne Room; reload on an upper floor keeps you there; fps OK at 1366×768; screenshots of every floor at levels 1, 6 and 12 (phone + 1366×768) in dev-tests/art/castle-*.png.
- Run the old tests (interiors, camp-layout, camp-full, tutorial, keeps, guide-early, lick).
- What's New entry with a NEW title. Update HANDOFF.md, full spec in specs/castle-inside.md.

Plan (keep it short): e.g. 1 the castle engine (floors, stairs, castle map) + entrance hall + Throne Room, publish → 2 ground floor wings → 3 upper floors + towers + observatory → 4 cellars, catacombs, secrets, treasure hunt → 5 people + things to do → 6 the outside keep + spacing → 7 tests + screenshots. Then wait for my "go".