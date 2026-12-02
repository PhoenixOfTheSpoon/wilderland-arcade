# OVERNIGHT QUEUE (Jonah, Tue Dec 1, 9:39 pm Denver)

Jonah: "You have a lot of updates to do so list them all out and then do them overnight with each one telling the remaining updates and slowly
going down the list (scheduled tasks) in a way that you can get all the work done up to even act X and catch up to everything. Okay?"

HOW THIS RUNS: every wake-up reads this file + HANDOFF.md (top to the newest build line), takes the FIRST unticked item, builds it as one build,
tests, publishes, live-checks, ticks it here ([x] + build number), then tells Jonah what was done and lists EVERYTHING still unticked, then
schedules ONE wake-up 2 minutes out for the next item. If an item is too big for one run, ship a complete smaller piece, split the rest into
a new line right below it, and carry on. If an item fails twice, mark it [!] with the reason and move to the next one.

RULES (all of HANDOFF's still apply): fetch + rebase before every push, never force-push, never undo the other chat's work · EVERY publish bumps
BUILD (twice in the .dc.html; the offline cache depends on it) + WN.v + a What's New item (the Underground stays secret: no item) · never reset
progress · never change Jonah's fixed numbers (knockout rule, Fury x2.5, Threat tiers, Forge Max, Abyssal Descent, group raids, Arena) · boss
rules (telegraphs >= 0.6 s, safe gaps, 2 s breathers, projectile cap, every phase different, no hit over 40% of max hearts) · lore exact · no
emojis for characters/pets/enemies/bosses · house art style · phones + school Chromebooks · area music always plays, never Hex Pup Hustle as
area music · nothing in Firebase, DNS, GitHub settings or live rules · castle level = W.base.tier + 1 (never set tier 12 in a test) · one
dialogue line = one string · every E-thing 56 px from the next · tests run REAL frames and check for console errors · new numbers = conservative
and listed as a question in MORNING-REPORT.md · revert commit right away if a build breaks.
ALSO (Jonah's ground rule from THE BIG ONE, 9:47 pm): NO EMOJIS IN ANYTHING NEW (plain text or a drawn icon; the functional story markers that acts 1-3
already use stay until the other chat's icon pass replaces them). The other chat (Opus session) runs OVERNIGHT-BIG.md at the same time: tests, icons,
the Frostlight Festival, Kingdom Progress, speed. Never edit its file; expect build-number collisions (re-read BUILD after every rebase).
BUILD COLLISIONS: commit locally with the next build letter, then run `python3 dev-tests/rebase-mine.py` (rebases my one commit on origin/main; if the shared
files conflict it takes theirs, re-applies my loader entries / What's New items / HANDOFF lines and picks the next free build letter), re-run one test, push at once.

## A. THE STORY, UP TO ACT X (specs/the-unmapped.md, specs/act-x-big-bite.md, specs/act-x-full.md)

## B. THE FRONTIER (specs/great-balance-frontier.md) + BURNING WINTER leftovers
- [ ] B7b Frontier balance TUNING (needs Jonah's answers to MORNING-REPORT 71-73 first; then update dev-tests/balance-sim.js for the 152 quests, The Unmapped and Act X, and look at map and travel prices)
- [ ] B8b Burning Winter graphics, what is still missing from the spec: sled trails, trees that sway, the fireball in the sky growing by chapter, ice with reflections (each is its own run; the fireball touches the Burning Winter story, ask Jonah first)

## C. CASTLE + UNDERGROUND
- [ ] C2b Castle inside leftovers: find what draws the northern lights over the screen while indoors at level 12 and stop it indoors; gallery wall decor; phone-size pictures (needs a real phone viewport)
- [ ] C3b Underground leftovers for ALL six layers: own area music per layer, admin menu rows (unlock + jump per layer), an Underground map on M, the Dealer's 'debts' in the market, and whether any layer should have fights (ask Jonah)
- [ ] C7b The Dealer's "no gear" rule: PARKED, needs Jonah's answer to MORNING-REPORT 83 (which gear: raid gear only, or loadout + pets + castle rooms too)
- [ ] C8b THE DEAL + the Radiant Fort, the build: PARKED until Jonah answers MORNING-REPORT 85-88 (level-13 perk, the price, the rare item, the requirements)
- [ ] F2  NEW IDEAS: build the parts Jonah picks with "go <numbers>" (WAITS for his go; parts 20-21 and any new leaderboard also need the helper chat's rules review and stay OFF until then; part 5 needs his approval of the four backstories first)

## D. OLDER QUEUE
- [ ] D1e Music: 20 action cabinets share 'Go Go Go' and 14 share the puzzle tune. WAITS for Jonah's answer to MORNING-REPORT 96 (which games should get their own)
- [ ] D2c2 Music: (waits for Jonah's ears, MORNING-REPORT 98) roll the instrument colours out to more tracks, better drums (toms, shakers, timpani for bosses), a soft reverb
- [ ] D3b Dumpling fight 6 rework: PARKED until Jonah answers MORNING-REPORT 100-101 (the spec text is not in the repo; today it already has 10 phases and per-phase checkpoints; missing: black-ice dome, Give up, reload = inside + knockout, and whether the 10 phases are to be replaced)
- [ ] D4b Per-boss mechanics (3+ each) + raid Threat extras: PARKED until Jonah answers MORNING-REPORT 102 (no spec text in the repo; every mechanic is new boss design)
- [ ] G BOUNCE UP: SKYWARD (Jonah, Dec 2 1:39 pm, with the full request in specs/bounce-skyward-request.md: "don't wait just go" = build it WITHOUT waiting for a go; still write the plan, the story, the endings and the RPG numbers down in specs/bounce-skyward.md so he can change them). Arcade game Bounce Up (games-more.js, id 'bounce'), NOT the Snow Kingdom. New files only (bounce-rpg*.js), games-more.js gets only a small mode picker; Classic stays exactly as it is. DO THIS BEFORE the rest of D (it is his newest ask). One part per wake-up, each split further if it is too big for one:
  - [x] G0 plan, numbers, story and endings written: specs/bounce-skyward.md (no game change)
  - [x] G1a mode picker + lazy load + Classic-unchanged test + drawn coin · build 2026-12-23g (the picker is hidden behind the Bounce Up admin control 'Skyward preview' until Skyward is playable)
  - [x] G1b Skyward engine: 3 save slots, chunked sky, Classic feel, two-way camera, nests, pause menu, reload goes back into Skyward · build 2026-12-23i (still hidden: LIVE = false)
  - [x] G1c RPG core (levels, 5 stats, hearts cap 20 with chutes, ticket-cap helpers), coins, XP, level-up "Ding.", HUD, Character page · build 2026-12-23j
  - [x] G1d + G2a: phone-size touch run, nest rest, hero blink; enemies (Leaf Beetle, Meadow Gnat, Thorn Burr), stomp + crit + combo, hurt + invulnerability, out-of-hearts rule, dodge, HP bars, damage numbers toggle · build 2026-12-23k (ticket payout still BLOCKED on MORNING-REPORT 112; no music yet)
  - [x] G2b zones by height (10 zones, banner, first-visit XP, zone enemy levels, Puffton safe), the Meadows look (trees, leaf platforms, bouncy mushrooms, birds), sky colour per zone · build 2026-12-23l
  - [x] G2b2 music: music-bounce.js ('Treetop Hop' = sky_meadows, 'Puffton Afternoon' = sky_puffton), switched by zone, handed back on Classic / slot screen · build 2026-12-23m (NOT heard by anyone yet: MORNING-REPORT 113)
  - [x] G2c Puffton: the street at 850 m, five people, talking with choices (no typed text), the inn, the four classes with their effects and change cost · build 2026-12-23n (class is offered at once until the Big Crow exists; the shop and library only talk)
  - [x] G2d1 skill trees (80 skills: 20 per class, branches 7/7/6), passives wired into the rules, respec, class-change refund, 3 free points with the first class, energy + bar, the Skills page, one enemy-damage function COMBAT.hit · build 2026-12-23o
  - [x] G2d2 the 12 abilities (J K L + three round touch buttons, energy cost, cooldown sweep) · build 2026-12-23p
  - [x] G2e the Big Crow (boss runner + rules), his arena at 630 m, Double Jump, the class hall waits for him, Corvus in Puffton · build 2026-12-23q
  - [x] G2f SKYWARD IS PUBLIC: LIVE = true, first-time hint screen, a ceiling at 1,500 m until the zones above exist, real What's New, tests for the public picker (bounce-public.js) · build 2026-12-23r
  - [ ] G3a items: bounce-rpg-items.js data + loot rolls (5 Skyward-only rarities, fixed stat ranges, never arcade prize rarities), drops from enemies, pay the Epic owed for the crow (S.owed), feathers currency
  - [ ] G3b inventory page (sort, filter, compare, favourite lock, sell junk), equip 6 slots, gear effects through CORE.BN-style bonus, hats and capes drawn on the hero
  - [ ] G3c the shop at Dabble's: buy, sell, buy back (coins and feathers only)
  - [ ] G3d crafting at the Puffton workshop: materials, +1..+10 upgrades, reroll one stat; named Legendaries and 3-piece sets
  - [ ] G4 Windy Heights + Rainbow Rapids + their dungeons and bosses + movement unlocks + balloon stations + map screen
  - [ ] G5 companions (6, party of 2), dialogue choices, side quests, day and night
  - [ ] G6 Thunder Peaks, the Kite Kingdom, Aurora Fields + dungeons + bosses
  - [ ] G7 the Starfall Belt, the Moon, the Moon Keeper, the endings and epilogue, Beyond the Moon teaser
  - [ ] G8 endgame: Endless Sky Tower, New Game+, bounties, hard bosses, Skyward leaderboards (leaderboards need Firestore rules: PREPARE ONLY, helper-chat review, stay off), achievements, Learn owl
  - [ ] G9 admin controls (Bounce Up only), full tests, speed pass, screenshots
- [ ] D5b Side quests: the last 2 named quests (snow-fq-heart.js): Rocco's Shady Deals, The Chao Chao Sightings
- [ ] D5c Side quests: polish the 6 old chains (one new step type each, clearer journal entry, a short epilogue)
- [ ] D5d Side quests: village boards with 3 daily jobs (overlaps NEW IDEAS part 13: wait for Jonah), village reputation (overlaps part 25: wait), NPC schedules, companion banter
- [ ] D5e Room cap 111: PARKED until Jonah answers MORNING-REPORT 103 (no numbers anywhere)
- [ ] D6  Deep Mines mega update (specs/deep-mines.md; nothing resets)
- [ ] D7  Sprout Farm: seeds as a progression system (the plan sent Dec 1)
- [ ] D8  Dumpling Saga re-theme (Ice Shrines / Aurora Statue / stamina wheel / heart reward), per the plan in HANDOFF
- [ ] Z1 LAST (Jonah, Dec 2 1:05 pm: "when you finish everything I want a prompt to transfer this chat"): when every unparked item above is ticked, bring NEXT-CHAT-PROMPT.md fully up to date and send it to Jonah in the chat as the transfer prompt (text in the reply, ready to paste)
- [-] D9  Test catch-up: NOT MINE ANY MORE: the other chat's overnight list (OVERNIGHT-BIG.md, P1a-P1d) runs and fixes every dev-test. Do not duplicate.

## E. CANNOT BE FINISHED WITHOUT JONAH (prepare only; do not deploy)
- [ ] E1  Bans (branch bans-wip): needs his "go" + 3 answers + the helper chat's review of firestore.rules
- [ ] E2  Ghost Players go-live + Multiplayer: he must create the Realtime Database and have database.rules.json reviewed
- [ ] E3  Online leaderboards (Weekly Deal, gauntlets, Unmapped / Hunger rematch): need a Firestore rule through the helper chat. Prepare the rule text + emulator test only.
- [ ] E4  The Dealer's "mirror" rule: he must say what a boss copies
- [ ] E5  MORNING-REPORT questions 1-28

## DONE TONIGHT
- [x] A1  THE UNMAPPED · ACT IV "The Drowned Fjords" · build 2026-12-19y
- [x] A2  THE UNMAPPED · ACT V "The Oldest Tree" (+ the act kit snow-um-kit.js for acts VI-VIII) · build 2026-12-19z
- [x] A3  THE UNMAPPED · ACT VI "The Long Silence" (kit option run.ahead) · build 2026-12-20a
- [x] A4  THE UNMAPPED · ACT VII "The Fallen Empire" (kit options run.chaser + art.dark) · build 2026-12-20b
- [x] A5  THE UNMAPPED · ACT VIII "Starfall" (kit option run.loop) = all 8 acts built · build 2026-12-20c
- [x] A6  THE UNMAPPED · FINALE part 1 (war council, the walk on 8 stones, THE UNDRAWN phases 1-5, checkpoint) · build 2026-12-20d
- [x] A7  THE UNMAPPED · FINALE part 2a (THE UNDRAWN · SECOND PAGE: 5 more phases, the arena un-drawn ring by ring and redrawn on a stagger, checkpoint 2) · build 2026-12-20e
- [x] A7a2 FINALE: SKETCH-FORM (second page phase 3) + THE MAP as the battlefield (phase 5) · build 2026-12-20f
- [x] A7b  THE UNMAPPED · the 3 endings, the epilogue, title Keeper of the Map, Little Mow + Minccino visits = the main story can be finished · build 2026-12-20g
- [x] A7b2 The Keeper's Statue at Camp Cocoa (3 versions) + the Keeper's Quill colour · build 2026-12-20h
- [x] A7b3 Old friends in the 8 realms (choice-based visits, title Friend of Eight Realms) + the Keeper's map frame per ending · build 2026-12-20i
- [x] A7c Restore the World (10 jobs, title World Restorer) + the rematch THE UNDRAWN · LAST DRAFT (local best time) · build 2026-12-20j
- [x] A8  ACT X teaser "The Big Bite" (Quilla, clues, Mau Mau, the chase, the reveal, the bitten map) · build 2026-12-20k
- [x] A9  ACT X: the Hunger bar, crops + cooking combo, moods, bites (records), CHAPTER 1 "Nowhere Else to Feed Him" · build 2026-12-20l
- [x] A9b ACT X chapter 2 "The Great Snow Kingdom Food Drive" (fishing, loaves, donations, pies, feast, jobs, village leaderboard, the caravan race; title Food Drive Hero) · build 2026-12-20m
- [x] A10 (part 1) ACT X chapter 3 "Feeding Frenzy Across the Realms" (8 realm caravans: road + raiders, ice-boat, fire; realm cauldrons; Feast Sled flag) · build 2026-12-20n
- [x] A10b ACT X chapter 4 "The Cooking Contest of the Century" (Nell's Great Kitchen, the order game, judges, 3 legendary recipe notes; title Chef of the Century) · build 2026-12-20o
- [x] A11 ACT X chapter 5 "Mau Mau's Secret Stash" (4 clues, the stash, the saved choice give/keep, the walk, the brave moment) · build 2026-12-20p
- [x] A11b ACT X chapter 6 "Why Is He So Hungry?" (Pell's investigation, the emptiness, Loki's ball, Little Mow, the plan) · build 2026-12-20q
- [x] A12 ACT X chapter 7 "Into the Belly" (the swallow, the cave, tagging, acid tide, rumbles, food-blobs, the rope, the edge of the Hunger; title Belly Explorer) · build 2026-12-20r
- [x] A12b ACT X chapter 8 "The Big Nap": THE HUNGER (2 forms, 10 phases), the feast, every bite restored, '…Snack later.' = ACT X CAN BE FINISHED · build 2026-12-20s
- [x] A12c After Act X: sleeping Dumpling, the Sleeping King statue, the rematch THE HUNGER · SECOND HELPING (local best), admin jump-to-chapter · build 2026-12-20t
- [x] A9c Act X art + sound: coloured Dumpling with 4 mood faces, coloured sleeper, bites labelled on the map screen, the chomp theme · build 2026-12-20v
- [x] A9d Act X: the belly's own opaque floor and walls (snow-actx-belly.js) · build 2026-12-20w
- [x] A7d part 1: the Blank reads as torn map paper on snow (snow-um-art.js) · build 2026-12-20y
- [x] A7d2 THE UNDRAWN's three forms drawn properly + the Second Page band as torn paper · build 2026-12-20z
- [x] A7d3 portraits and world figures for the eight old friends · build 2026-12-21a
- [x] A9e Act X: the five landmarks stand in the world and show a real bite (snow-actx-bites.js); window.Arcade fix for the 20w-21a art modules · build 2026-12-21c
- [x] B1 Frontier quests for the Aurora Highlands (snow-fq-aurora.js, 19 quests) · build 2026-12-21d
- [x] B2 Frontier quests for the Frostfire Badlands (snow-fq-badlands.js, 19 quests) · build 2026-12-21e
- [x] B3 Frontier quests for the Drowned Fjords (snow-fq-fjords.js, 19 quests) · build 2026-12-21f
- [x] B4 Frontier quests for the Silent Tundra (snow-fq-tundra.js, 19 quests) · build 2026-12-21h
- [x] B5 Frontier quests for the Old Kingdoms (snow-fq-oldk.js, 19 quests) · build 2026-12-21i
- [x] B6 Frontier quests for the Starfall Wastes (snow-fq-starfall.js, 19 quests); all 8 realms now have quests · build 2026-12-21j
- [x] B7 Frontier balance measured and written up (FRONTIER-BALANCE.md, dev-tests/fq-balance.js); nothing tuned · no build
- [x] B8 Burning Winter graphics checked against the spec; the player's footprints in snow built (snow-tracks.js) · build 2026-12-21k
- [x] C1 Castle part 6: the level-12 keep's own outside drawing (snow-castle-keep12.js) · build 2026-12-21m
- [x] C2 Castle part 7: every room photographed at levels 1, 6, 12 and checked (dev-tests/castle-floors.js); nothing broken · no build
- [x] C3 Underground part 6a: the Undercroft (snow-under-croft.js): four rooms, waystone, Tallow, three errands · build 2026-12-21o
- [x] C4 Underground part 6b: the Frozen Catacombs (snow-under-cata.js): lantern puzzle, glass floor, the lights and their bell · build 2026-12-21p
- [x] C5 Underground part 6c: the Sunken Market (snow-under-market.js): Ladle, Pinny, Folio and the swap · build 2026-12-21q
- [x] C6 Underground part 6d: the Echo Mines (snow-under-mines.js): the echo puzzle, the mine cart, the seam · build 2026-12-21s
- [x] C6b Underground part 6e: the Lightless Lake (snow-under-lake.js): the crossing by listening and leaning, the far shore · build 2026-12-21t
- [x] C6c Underground part 6f: the Vault + the sealed bottom door (snow-under-vault.js); every layer in the spec now exists; W.ug.all · build 2026-12-21u
- [x] C7 Dealer story contracts (snow-dealer-story.js): the four first-story bosses come back heavier for chips; 3 hooks in the boss core · build 2026-12-21w
- [x] C8 step 1: the real castle 11->12 numbers and the level-13 / DEAL proposal written into MORNING-REPORT (questions 85-88); nothing built · no build change
- [x] F1 NEW IDEAS plan: all 28 parts rated in NEW-IDEAS-PLAN.md (questions 89-93); nothing built · no build change
- [x] D1a Music: written tracks can replace the generated loops (music.js addArea) + the first four (Camp Cocoa, Meadows, Forest, Lake) · build 2026-12-21x
- [x] D1b batch 2: Crystal Caves, Howling Pass, Loki's Shadow Lands, Aurora Fields · build 2026-12-21z
- [x] D1b batch 3: Coast, Ruins, Yeti Mountains, Hall of Paws · build 2026-12-22a
- [x] D1b batch 4: Spirit Hollow, the Old Road, the Driveway Shrine, Storm Peak (+ haunted places may have their own tune) · build 2026-12-22c
- [x] D1b batch 5: Frostpine Village, Pinecrest Village, Emberford, Pinecrest Hollow · build 2026-12-22d
- [x] D1b batch 6: Mirrormere, Northwatch Cliffs, Ravenwatch Woods, Ember Springs · build 2026-12-22f
- [x] D1b batch 7: Starlight Tundra, Old Mill Marsh, Shiverstone Quarry, the Abyss · build 2026-12-22g
- [x] D1b batch 8: raids 1 (Library, Catacombs, Labyrinth, Citadel) · build 2026-12-22h
- [x] D1b batch 9: raids 2 (Vault, Nightmare Kitchen, Ice Temple, Gecko's Hollow) · build 2026-12-22j
- [x] D1b batch 10: Clockwork Glacier, Void Rift, the boss tune 'Showdown', the last-life tune 'Last Heart' · build 2026-12-22k
- [x] D1b batch 11: Dumpling's theme (3 intensities) + the Gecko God · build 2026-12-22l
- [x] D1b batch 12: Sugar Siege (build, battle, boss) + the story tune · build 2026-12-22m
- [x] D1b batch 13: the arcade floor, action, puzzle and space tunes · build 2026-12-22o
- [x] D1b Music overhaul part 2: written tracks for every region, village, raid, zone, boss, last life, Dumpling, Sugar Siege (56 tracks) · last batch build 2026-12-22p
- [x] D1c part 2: Aurora Highlands, Frostfire Badlands, Evergreen Reaches · build 2026-12-22q
- [x] D1c Music: all 8 Frontier realms have their own tune (last: Silent Tundra, the Old Kingdoms, Starfall Wastes) · build 2026-12-22r
- [x] D1d Music: boss families (Loki and Chao Chao have their own boss tunes; Dumpling's and the Gecko God's themes hold through their fights) · build 2026-12-22s
- [x] D2a Music: 'Now playing' note + its Settings switch (separate Music / Sound effects sliders already existed) · build 2026-12-22t
- [x] D2b Music: 1.5 s crossfade between written area tracks + a track you return to within 30 s carries on · build 2026-12-22u
- [x] D2c Music: five instrument colours (bell, pad, pluck, flute, sub) and eight tracks that use them · build 2026-12-22v
- [x] D2d Music: adaptive layer (drums drop out when calm in the Kingdom, return when foes are near) + Settings switch · build 2026-12-22w
- [x] D2e Music: admin 'Music test' for the Kingdom (list + play by number) · build 2026-12-22x
- [x] D2f Music: lazy-load checked and NOT done on purpose (the track file is about 12 KB gzipped); tab-hidden pause already existed
- [x] D3 / D4 investigated: what exists, what is missing, questions 100-102 written; nothing built · no build change
- [x] D5 investigated and split (the 12 new step types already exist in the Frontier engine; 15 named quests are missing) · no build change
- [x] D5a Side quests: Heartland quests can use the Frontier quest engine (snow-fq-heart.js) + Minccino's Lanterns · build 2026-12-22y
- [x] D5b part 1: Nell's Bakery Rush + The Snowman Who Moved · build 2026-12-22z
- [x] D5b part 2: Bau Bau's Royal Portrait + Leo's Lost Sled · build 2026-12-23a
- [x] D5b part 3: The Frozen Letters + Maya's Map · build 2026-12-23c (Maya's Map pays the normal reward; the spec's "map upgrade" is question 105)
- [x] D5b part 4: Oswald's Nine Lives + Mau Mau's Diet · build 2026-12-23d
- [x] D5b part 5: Ava's Snowball League + Echoes in the Glacier · build 2026-12-23e
- [x] D5b part 6: Sam's Night Watch + The Whisperwood Watcher · build 2026-12-23f
