COG HOLLOW: FACTORY IN A BOX ("CUSTOM" TAB) + THE NEXT BIG ROUND OF IDEAS. ONE PLAN FOR ALL OF IT, THEN WAIT FOR MY "go".

You are the chat working on Cog Hollow in PhoenixOfTheSpoon/wilderland-arcade (branch main). Other chats push to the same repo. Pull first and read the real code before planning.

WHY
My factory fills the whole map and is hard to read. I want to pack a working factory into ONE small square, so I get my space back and can stack factories inside factories. After that I want a lot more to do: new worlds, new kinds of goals, tools that keep big factories tidy, and long-term reasons to play.

WHAT THE CODE SAYS TODAY (verify it yourself, it may have moved)
- Build is 2026-12-33m (line 10 of "Wilderland Arcade.dc.html" + const BUILD). Bump both for every build; add a HANDOFF.md entry and a What's New line in qol.js.
- ADDONS (cog-hollow.js ~line 182): cog-machines, cog-belts, cog-items, cog-crafts, cog-power, cog-land, cog-quests, cog-business, cog-blueprint, cog-skins, cog-levels, cog-lv-coldiron, cog-quest-help, cog-research2, cog-project, cog-freight. They share window.WLCogX (CX) and window.WLCog (K = CX.K).
- Blueprints (cog-blueprint.js, needs the research "Blueprint Table"): Copy (C) drags a box; CX.bpCopy keeps t, d and KEEP = ['f','s','rc','os','pm','io','sk'] for each building, SKIPS the dock, does NOT keep Mk (stamped buildings start at Mk I). Only ONE copy is saved: G.bp = {w, h, cells:[{dx,dy,t,d,...}]}. Paste (V) stamps at normal prices (CX.bpStamp, skips blocked tiles and ones you can't afford). Escape leaves Copy/Paste. Buttons come from CX.barExtra. There is NO "Copy all" and no saved list of designs.
- Tool groups GRPS (cog-hollow.js): make / proc (Processing) / adv (Factory) / craft (Crafts) / move. Remove, Look and Turn are always there. Inside Cog Hollow every letter key is used (M = Multifunnel, C copy, V paste...).
- Machine output: pushOut(b) in cog-hollow.js ~line 67, round robin over output sides (b.os[item] can be an array, 31x). Look cards: cog-machines.js; add-ons add sections through CX.cardMore(b, card) (~line 110).
- Levels (specs/cog-levels.md, cog-levels.js): per-level fields PM = ['b','plots','dug','dugN','dep','store','keep','pw','pwBase','rate']. Other levels wait in G.lv.maps[id] with mr (measured coins a second); G.lv = {cur, maps, open, ...}. CX.lv.travel swaps maps; CX.pack(G) keeps HOME on top of the saved copy (so cogSame / cogBest / "Other factory" still compare Home). Every level uses the same 44 x 26 grid, the same four plot ids and the same dock tile. Levels you are not in earn at their measured rate. "If you add a new PER-MAP field to G, add it to PM."
- Done: stage 1 (Hollow Map, travel, background earning), 2a Coldiron Pass (Heater, cobalt, blue steel, Hesper Kettlewick's quests), 2b the Great Hearth project (cog-project.js, delivered from the dock store), 2c freight, now the TELEPORT PAD (cog-freight.js, BD.depot, instant, no limit). Also Home supply (33i), the big research update (cog-research2.js, 24 repeatable entries, 158 levels), quest help (33h).
- Not built yet (in the spec): The Sunken Works, The Ember Vents, Cloudshelf Mesa, The Clockwork Heart.
- Save size: dev-tests/cog-levels-size.js says six full maps take about 325,000 of the 900,000 characters, and about 650,000 with a six-level spare factory (gdata.cog2). Boxes and new worlds must fit in what is left.

PART A (FIRST AND MOST IMPORTANT): FACTORY IN A BOX, THE "CUSTOM" TAB
1. A "Copy all" button next to Copy / Paste copies the WHOLE factory of the level I'm in (every building, belt, setting and Mk, plus the ground and resource patches under it) and saves it as a design in a new tool group tab called "Custom". I name it when I save it (default "Custom 1", "Custom 2", ...). Also add "Save to Custom" after a normal Copy, so part of a factory can become a design too.
2. The Custom tab lists my designs: a small drawn picture, the name, what it puts out each minute, what it needs fed in (if anything), the power it uses, and the price. I can rename and delete designs (a design that is still placed somewhere can't be deleted).
3. Placing a design builds a FACTORY BOX: ONE 1x1 square that does the work of the whole copied factory. Things come OUT of it onto belts like any machine's output (output sides on its card, "Any" or picked sides, like 31x). Whatever the original factory sent to its dock comes out of the box instead. If the copied factory had belts coming in from outside, the box takes those items in on its input sides.
4. To edit it: tap the box with Look (I). Its card shows outputs per minute, inputs, power and Mk, plus an EDIT button. Edit takes me INSIDE the box as a subfactory: its own map that I can change like a level, with a clear "Back to <level>" button and a path shown at the top (for example "Home > Custom 1"). When I come back, the box measures its outputs again.
5. Outputs are worked out by MEASURING, not by simulating every box every frame: when a design is saved or edited, run its subfactory quickly in the background and record outputs/inputs per minute. Then the box just produces at that rate (limited by its inputs and power). This keeps phones and Chromebooks fast. If the inside has a jam, the card says so.
6. Questions to answer in your plan (give your pick, I'll choose):
   - Price of placing a box (I suggest the full cost of everything inside, so it can't print money), and whether there is a limit per level.
   - Does Edit change EVERY box of that design, or only this one? (I suggest every box, plus a "Make this one separate" button.)
   - Do boxes keep the Mk levels of the copied machines? (I suggest yes, since it copies a working factory.)
   - Can a box go inside another box? (I suggest yes, up to 3 deep.)
   - Power: does the box use its inside's power from the level, or bring its own?
   - Does selling inside a box count for contracts, quests and the Board? (Things that come out of a box and get sold normally should count.)
7. It must work with: Upgrade machines, Upgrade belts, jam finder (Jams J), skins, Worth, Stats, Remove (refund like other buildings), blueprints (a box can be copied and pasted), Teleport Pads, projects, levels and background earning, saves, "Other factory".
8. Saving: designs are stored once (for example G.cust = {id:{n, cells, ground, rate}}); a placed box only stores its design id and its own small state. If boxes are per level, add the new per-map field to PM. Test the save size with many designs and boxes.

PART B: KEEP BIG FACTORIES TIDY
- PIPES for water and oil: liquids flow through pipes instead of taking belt space (pumps, junctions, a pipe tunnel). Existing water and oil belts keep working.
- STORAGE NETWORK: chests linked without belts (a Network Chest and a Network Port, research-unlocked), or small drones that carry between linked chests. Pick one in the plan.
- AREA LABELS AND COLOURS: drag over part of the map to name and tint it ("steel line"). Labels show when zoomed out.
- OVERVIEW MODE: a button that shows the map as a heat map of money made, jams and power use.

PART C: FINISH THE LEVELS ALREADY IN THE SPEC
The Sunken Works, The Ember Vents, Cloudshelf Mesa and The Clockwork Heart, as specs/cog-levels.md says (rules, items, projects, bonuses, one original character each). Don't change what's in the spec; ask me if something doesn't fit.

PART D: NEW WORLDS (more levels after the spec's five; each has ONE twist; Cog Hollow is its own world, so no Wilderland characters; one new original character each)
- Scrapheap Hollow: no ore patches. Salvage piles give random mixed junk, so everything has to be sorted.
- Gloomcap Caverns: dark. Machines only work inside lamp light; lamps use power. New: glowing mushrooms.
- Magnet Moor: magnetic ground pulls metal off open belts unless they're shielded. A clever player can use the pull for sorting.
- The Long Line: a long thin world built around a railway; trains carry goods from end to end.
- Island Chain: small islands; ferries or rope lifts carry items across the water.
- The Tiny Workshop: a very small map with very expensive tiles, where machines upgrade much further. It's all about packing tight.
- Beehive Meadow: bees need flowers nearby to make honey and wax; too many machines on the flowers and they leave.
- The Rootworks: giant roots slowly grow across tiles, so belts keep being rerouted. Cutting roots gives sap, which hardens into amber.
NOTE: every level uses the same 44 x 26 grid today. For The Long Line and The Tiny Workshop, propose how to make the shape without changing the grid (for example ground that can't be built on) or explain what a different size would need.

PART E: NEW KINDS OF GOALS
- RESTORATION LEVEL: arrive at an old broken factory (jams, worn machines, wrong turns) and fix it up, step by step.
- HOLLOW TOWN: the Cottages, Wells, Houses and Clock Towers I craft get placed in a town that grows; each new building asks for new goods.
- RUSH LEVELS: reach a target per minute before a timer runs out, for bronze, silver or gold.
- PUZZLE BENCHES: small fixed maps with a limited set of parts, 1-3 stars, good for a few minutes on a phone.
- RIVAL FACTORY: a computer-run factory goes after the same contracts; beat its delivery times.
- WEEKLY MAP: the same map for everyone each week, with its own leaderboard. If that needs a Firestore rules change, say so and send me the WHOLE firestore.rules file; I publish rules by hand.

PART F: LONG-TERM
- COG PRESTIGE ("Rebuild the Hollow"): an OPTIONAL reset of the maps for permanent Brass Gears that speed everything up. Separate from the arcade's Rebirth. Never automatic; a clear confirm screen that says exactly what is kept (coins? research? designs in Custom? skins?). Propose what is kept.
- A STORY ARC: something old is buried under the hollow, and each level's project uncovers a piece of it, told by Tilda, Marlo, Quill and the level characters. It can be mysterious and a bit sad; no gore; no Wilderland characters.

RULES (always)
- Never reset or lose player progress. Old saves load unchanged: only add fields. Cog Prestige is only the player's own choice.
- No emojis anywhere. Original art only, house style: bold even-thickness black outlines with rounded ends, flat muted warm colours with only 1-2 accents, one light source with one flat darker shade, slight 3/4 view, small details. The Factory Box gets its own drawn look (a small crate-like factory with a tiny chimney and moving gear) and should change a bit as it gets more powerful. Sprites pre-rendered to caches.
- Keys: no letters are free inside Cog Hollow. Use buttons, or tell me the key you want and check EVERY key handler (Cog Hollow's and the arcade-wide Y, M, R, U, P, T, ?, Escape, F8, F9) for clashes. Escape must leave the subfactory or tool before it closes the game.
- Must work on phones, school Chromebooks and touch screens, and save after a reload. Measure, don't simulate everything.
- No real money, no ads. Hazards only slow or pause things, never destroy, and never hit while I'm away.

HOW TO WORK
- FIRST send me ONE SHORT PLAN covering all of Parts A-F: the build order in stages, the save design (especially Factory Boxes and nested subfactories), how box outputs are measured, the answers you suggest for the Part A questions, prices and numbers, and anything that needs a rules change. Then STOP and wait for my "go".
- Build order after "go": Part A first (Factory in a Box, in small stages: Copy all + Custom tab > placing boxes with measured outputs > Look > Edit into the subfactory > nesting), then B, then C, then D, E, F. Each stage gets its own build number, tests, push and live check. Stop and ask me only for things that need my approval (balance changes beyond what I picked, rules changes, anything that could touch saves in a risky way).
- Build in NEW files (for example cog-custom.js, cog-subfactory.js, cog-pipes.js, cog-lv-<name>.js), add them to ADDONS and hook in with as few lines as you can. git pull before every commit, rebase, never force-push, never undo other chats' work.
- Tests: new dev-tests for Copy all, saving/renaming/deleting designs, placing and removing boxes, box output vs. the original factory's measured output, input-limited boxes, Edit > change > Back > re-measure, nesting, a box inside a level and in the background, save + reload, the Home-on-top check (CX.pack, cogSame), and save size with many designs. Re-run cog-levels.js, cog-levels-size.js, cog-hollow.js, cog-32n.js, cog-deposits.js, cog-skins.js, cog-research2.js and save-compress.mjs. The long cog-stage1/2-sim tests take 5+ minutes: run them alone or say you skipped them.
- Write specs/cog-custom.md (Factory in a Box) and add the new worlds and goal types to specs/cog-levels.md. Leave a >>> DEVELOPED GAMES CHAT note in HANDOFF.md for each stage.