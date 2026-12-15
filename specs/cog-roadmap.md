# Cog Hollow roadmap (Jonah's brief of Dec 14, 2026; his "go" with the builder chat's picks, Dec 14 17:30)

This file is the queue for the hourly scheduled builder runs. Since Dec 14 19:45 (Jonah's choice) a run builds SEVERAL stages one after another for about
45 minutes, each with its own build number, and starts no new stage after that. For each stage: take the first stage below that is not DONE, build it, test it,
push it, confirm it is live, mark it DONE here (with the build number), and write the HANDOFF.md entry. The full brief is in specs/cog-brief-dec14.md.

LOCK: before starting, add a line `IN PROGRESS: <stage> since <UTC time>` right under this paragraph and push it (docs-only commit). If such a line already
exists and is less than 100 minutes old, another run is working: stop without changing anything. Remove the line when the stage is pushed.
IN PROGRESS: C1. The Sunken Works since 2026-12-15 05:46 UTC

## Jonah's decisions (do not ask again)
- Factory Box price: the full cost of everything inside; half back on Remove; no limit per level.
- Edit changes EVERY box of that design, plus a "Make this one separate" button. Boxes keep Mk levels. Boxes inside boxes: up to 3 deep.
- Power: a box draws its inside's measured power from the level it stands in.
- Only things that come OUT of a box and are sold at a real dock count for contracts, quests and the Board.
- Custom designs: a cap of 12 to start. Save size is the real limit (900,000 characters after gzip + base64; see dev-tests/cog-levels-size.js): add a
  size test with 12 full designs plus all levels BEFORE building further, and write a numbered question in MORNING-REPORT.md if it does not fit.
- Storage Network = Network Chest + Network Port (not drones). The Long Line and The Tiny Workshop keep the 44 x 26 grid and are shaped with ground
  that cannot be built on (a 44 x 6 strip; a 10 x 8 yard). The eight Part D worlds use smaller maps (about half the grid buildable).
- Cog Prestige keeps research, Custom designs, skins, codes, achievements, finished projects' bonuses and Brass Gears; it resets maps and coins. +2% speed
  a Brass Gear. Never automatic; a confirm screen that lists exactly what is kept.
- IGNONITE (Jonah Dec 14 15:18): a super expensive deposit, 2,500,000 coins. Four Ignonite-ONLY machines (Crusher, Crucible, Drawing Mill, Core Forge)
  in a complicated chain that ends in an IGNONITE CORE worth 20,000 coins. Suggested chain (numbers are a first guess, say so to Jonah):
  ignonite ore (only from the bought deposit) > Ignonite Crusher: 2 ore = 1 dust > Ignonite Crucible: 3 dust = 1 ingot (slow, power hungry) >
  Ignonite Drawing Mill: 1 ingot = 2 filament > Ignonite Core Forge: 4 ingots + 8 filament = 1 core. The machines accept nothing but Ignonite things.
  Custom drawn item art, Recipe Book and Worth entries, a deposit entry in cog-crafts.js DEP (and it must be removable like the others, 33h).
- Only the Weekly Map needs a Firestore rules change: when you reach it, do NOT publish rules; put the WHOLE firestore.rules file in the repo at
  specs/firestore-rules-for-weekly-map.txt and write a numbered question for Jonah in MORNING-REPORT.md, then skip to the next stage.
- No new keys anywhere: buttons only. Escape leaves a subfactory or tool before it closes the game.

## Queue
0. Ignonite (new file cog-ignonite.js).
A1. "Copy all" + "Save to Custom" + the Custom tab (list with a drawn picture, name, rename, delete; G.cust = {id:{n, w, h, cells, ground, nodes, rate}}). New file cog-custom.js. Write specs/cog-custom.md. DONE, see below: the buildings are stored PACKED in `c`, not as `cells`; read them with CX.cust.cells(id).
A2. Measuring a design (run it alone in the background, about 10 simulated minutes, a slice a frame: what reached its dock a minute, what came in from outside, power, jams) and placing a FACTORY BOX (1 x 1, type 'box', stores only its design id, Mk and a small buffer; produces at the measured rate, limited by inputs and power; output sides like 31x). Drawn crate-like factory with a chimney and a turning gear.
A3. The box's Look card (outputs, inputs, power, Mk, jam note), EDIT into the subfactory (swap maps the way cog-levels.js travel does; "Home > Custom 1" path and a Back button; CX.pack must still put HOME on top), re-measure on Back. New file cog-subfactory.js.
A4. Boxes inside boxes, up to 3 deep. Then the full Part A test list from the brief, and the save-size test.
B1. Area labels and colours. B2. Overview mode (money, jams, power heat map). B3. Storage Network. B4. Pipes for water and oil.
C1. The Sunken Works. C2. The Ember Vents. C3. Cloudshelf Mesa. C4. The Clockwork Heart (all as specs/cog-levels.md says; finishing a project opens the next level).
D1. Scrapheap Hollow. D2. Gloomcap Caverns. D3. Magnet Moor. D4. The Long Line. D5. Island Chain. D6. The Tiny Workshop. D7. Beehive Meadow. D8. The Rootworks.
E1. Puzzle Benches. E2. Rush Levels. E3. Restoration Level. E4. Hollow Town. E5. Rival Factory. E6. Weekly Map (rules: see above).
F1. The story arc (a piece with each level's project). F2. Cog Prestige ("Rebuild the Hollow").
Also open, lower priority: how-to steps and pictures for quests 11-50 (cog-quest-help.js HELP has 0-9); a Yard that puts teleported things back on belts.

## Done
- 0. Ignonite: build 2026-12-33n (cog-ignonite.js, spec specs/cog-ignonite.md, test dev-tests/cog-ignonite.js). The machine prices, seconds, power and the worth of ore / dust / ingot / filament are a first guess.
- A1. Copy all + Save to Custom + the Custom tab: build 2026-12-33o (cog-custom.js, spec specs/cog-custom.md, tests dev-tests/cog-custom.js and cog-custom-size.js). For A2: a design is G.cust[id] = {n, w, h, c, ground, nodes, all, from, at}; `c` is a packed string, so use CX.cust.cells(id) / CX.cust.enc(cells, w); a placed box should be {t:'box', cu:id} (CX.cust.used counts those; Delete is refused while any stand). The size test with 12 full designs plus all levels is done and passes (worst case 848,036 of 900,000 with a full "Other factory" that has 12 full designs of its own). Copy all needs the Blueprint Table research (builder's call: MORNING-REPORT question 3). The Custom pill opens a panel, not yet a tool group.
- A2. Measuring a design + the Factory Box: build 2026-12-33p (cog-box.js, spec in specs/cog-custom.md, test dev-tests/cog-box.js). d.rate = {o, i, pw, j, jw, u, at}; a box is {t:'box', cu, spent}. For A3: the Look card section already exists (CX.cardMore in cog-box.js: add EDIT there); re-measure with CX.box.measure(id) after `delete design.rate`; boxes are left out of Copy / Paste (CX.bpCopy wrap in cog-box.js) until pasting them is built. For A4: designs already keep `cu`, CX.box.depth / price follow boxes inside, placing past 3 deep is refused; what is missing is the tests and refusing to SAVE a design that is too deep. Builder's calls for Jonah: MORNING-REPORT question 4 (patches in the price; a part's inputs).
- A3. Edit, inside a box: build 2026-12-33q (cog-subfactory.js, spec in specs/cog-custom.md, test dev-tests/cog-subfactory.js). Being inside is never saved (CX.pack writes the real level); building inside is free and the price is settled on Back for every box of the design. For A4: CX.sub.enter refuses when already inside, and cog-box.js startPlace refuses inside (both say 'a later update'): to nest, SUB has to become a stack, quote() has to follow the price up through outer designs (boxes of a design that CONTAINS the edited one are not re-priced today), and saving a design deeper than 3 should be refused. Builder's calls for Jonah: MORNING-REPORT question 6.
- A4. Boxes inside boxes (3 deep), copy and paste of boxes, the Part A tests and the save-size test with boxes: build 2026-12-33r (cog-box.js, cog-subfactory.js; tests dev-tests/cog-nest.js and cog-custom-size.js). PART A IS DONE. SAVE SIZE: the worst case of everything at once plus about 1,370 boxes is over the limit (926,904 of 900,000; about 550 boxes fit): MORNING-REPORT question 7 is waiting for Jonah. Part B adds little to a save, so the next run may go on with B1, but must re-run `node dev-tests/cog-custom-size.js` and must not add per-building fields without measuring.
- B1. Area labels and colours: build 2026-12-33s (cog-areas.js, spec specs/cog-areas.md, test dev-tests/cog-areas.js). G.ar = {level id:[[x, y, w, h, colour, name]]}, kept beside the levels (NOT in PM). 12 areas a level and 20 letters a name are the builder's numbers (MORNING-REPORT question 8). Worst case adds 5,664 characters to the cloud save. For B2: an overview can read CX.areas.list() to sum by area.
- B2. Overview mode: build 2026-12-33t (cog-overview.js, spec in specs/cog-areas.md, test dev-tests/cog-overview.js). Money / Jams / Power, measured from the running factory (b.made noted every 2 s; a dock's coins from the game's own sale count). Nothing is saved. "Money made" is read as coins a minute per machine at list price plus each dock's real coins: the builder's reading of the brief (MORNING-REPORT question 9).
- B3. Storage Network: build 2026-12-33u (cog-network.js, spec in specs/cog-areas.md, test dev-tests/cog-network.js). Research `net` (30 rp), Network Chest (400 coins), Network Port (250 coins): ALL THREE NUMBERS ARE A FIRST GUESS (MORNING-REPORT question 10). Everything is kept inside the buildings (`st` on a chest, `f` on a Port): no per-level or top-level save field. For B4 (pipes): the same pattern works (a new type in BD + TOOLS, CX.accept / CX.step wraps, state inside G.b so measuring runs and boxes sandbox themselves); existing water and oil belts must keep working.
- B4. Pipes for water and oil: build 2026-12-33v (cog-pipes.js, spec in specs/cog-areas.md, test dev-tests/cog-pipes.js). PART B IS DONE. Pump 60 (holds 8), Pipe 2, Pipe Tunnel 30 (reach 6), Pipe Tap 40: ALL A FIRST GUESS (MORNING-REPORT question 11, which also asks about the builder's calls: the Pump stands next to a Gatherer, not on the patch; pipes join on every side so there is no Junction piece; a Pipe Tap was added). Nothing new is saved (ordinary buildings; `out`, `f`, `ni`, `rr`). For Part C: a level that adds a machine or a liquid for pipes wraps CX.pipeUses(building, liquid) and adds the liquid to CX.pipes.LIQ.
