# MORNING REPORT (overnight Mon Nov 30 → Tue Dec 1)

Scheduling: working. I wake myself every ~30 minutes and stop at 11 am Denver or when you write.

## Built and published
- **17x** · The Unmapped, Act III "Ashes and Ink" (was already built and passing when the overnight list arrived, so it shipped first).

- **17y** · Building Interiors part 1: walk into the Forge (enter/exit system, real-building levels for all 19 rooms, hold-E quick-open, reload inside, softer indoor music).
- **17z** · Building Interiors part 2: all 19 Camp Cocoa rooms and the keep (Throne Hall) can be walked into; Pantry, Training Yard and Snow Well get a small house from level 3.
- **18a** · Building Interiors part 3: workers in every building (talk to them), ledger board, payday at dusk, night shifts. Wages come only from each building's own till.
- **18b** · Building Interiors part 4: Shop and Inn in Pinecrest and Emberford, and the main hall of every captured outpost. Also fixed: fast travel while inside a building now puts you where you travelled.
- **18c** · Building Interiors part 5 (the feature is complete): hidden finds, real trophies, Archivist Pell, Infirmary beds, Mine lift, bunks, vault piles, Wren at the inns, cat, bell, Mau Mau's good shelf.
- **18d** · Snowball Arsenal part 1: engine, save migration, 6-slot belt (R / Z / tap), Snowball Codex (N), first 30 types in 3 families, Frostbite / FROZEN / SHATTER and armour break.
- **18e** · Snowball Arsenal part 2: 206 types in 21 families, with 20 more behaviour pieces (chain, seekers, mines, walls, healing, fetch, burn, echo, pull…).
- **18f** · Snowball Arsenal part 3: 15 upgrade tracks (25 levels each, Frost Crystals + snowflakes, before → after shown), milestones that change behaviour, mastery stars.
- **18g** · Snowball Arsenal part 4: enemy and boss drops, story unlocks, duplicates → grades (Common to Phoenix +12) with Fuse all and locks, the Snowball Workbench in Camp Cocoa with 32 recipes.
- **18h** · Snowball Arsenal part 5: enemy traits with icons and matching bonuses, pierce breaks shields, boss variety bonus counts snowball types, teammates throw from their own belts.
- **18i** · Snowball Arsenal part 6 (the feature is complete as scoped): Codex filters / sort / compare, belt presets, the Training dummy with traits and a damage breakdown, admin tools, balance table.
- **18j** · Ghost Players, offline parts only. Built and tested, and **OFF on the live site** (nothing connects, nothing is sent). See "GHOST PLAYERS: WHAT YOU NEED TO DO" below.

## Tests
- 17x: um-act3 18/18, unmapped 30/30, um-act1 23/23, um-act2 16/16, camp-layout 15, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7. No failures.

- 17y: interiors 18/18, camp-layout 15, camp-clear 9, camp-dir 11, camp-full 6, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7, forgemax 8, base12-migrate 15. No failures.
- Note: dev-tests/phases.js has one FLAKY check ("Reflect: charged throws bounce back"): it counts enemy projectiles and fails about 2 runs in 3. I measured the same rate on the build from before tonight's snowball work, so it is the test's timing, not a new bug. All its other checks pass every time.
- Note: dev-tests/massforge.js has 4 failing checks that were already failing BEFORE tonight (checked on the untouched code): the test expects old Forge prices. Not caused by tonight's work; I left it alone.
- 17z: interiors 21/21 (floods all 20 interiors at 4 levels = 120 floors), camp-layout 15, camp-clear 9, camp-dir 11, camp-full 6, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7, forgemax 8, base12-migrate 15. No failures.
- 18a: interiors 28/28 (includes: your snowflakes, crystals and tickets are identical after 10 paydays) + the old set, see below.
- 18b: interiors 32/32, keeps 23/23 + the old set (see the commit).
- 18c: interiors 40/40, keeps 23 + the old set, no failures. Screenshots of all 20 interiors at two levels and two screen sizes are in dev-tests/art/int-*.png.
- 18d: balls 11/11 (old save migrates, Mega Boulder exactly 3× for 3 ammo on its old code, all 30 types throw, pieces work, belt, Codex, cap ≤ 260, reload, arcade untouched) + the old set.
- 18e: balls 12/12 (all 206 types throw; 24 behaviour pieces checked one by one) + the old set incl. phases.
- 18f: balls 17/17 (every type has 3-6 tracks and 2+ milestones; all 206 still throw with every track at 25) + the old set.
- 18g: balls 22/22 + camp tests (the new Workbench does not overlap anything) + the old set.
- 18h: balls 25/25 + phases, fury, abyss, lick, keeps, tutorial, ability-aim, guide-early, interiors.
- 18i: balls 30/30 + camp tests + the old set.
- 18j: ghosts 27/27 (browser, local test bus: appear / glide / fade on fast travel / vanish, ghost snowballs = message only with ×N stacking, every setting, guests and muted players never broadcast, 20 shown max, admin hide + kill switch, save untouched, and "live site = off"), ghost-rules 47/47 (database.rules.json against the Realtime Database EMULATOR: other people's uid, bad fields, too-fast writes, unknown snowball types, non-admin hide/kill all refused) + the old set, see the commit.

## Reverted
- Nothing.

## QUESTIONS FOR JONAH
1. Quill tutorial: you asked for it "after camp update". It is not on the overnight list, so it is waiting. Build it next after the overnight list? (Default: yes.)

2. Outside art: the Pantry (crates), Training Yard (targets) and Snow Well never look like buildings at any level. I gave each a small house with a door from level 3 (pantry shed, drill hall behind the targets, well house); below level 3 they look as before. Keep it? (Default: keep. Easy to change the level or the look.)
3. The Royal Guard Post is a tower at every level; I set it enterable from level 2. Change? (Default: level 2.)

4. Building takings are a made-up number ("snowpennies": 100 × level × workers bonus per day, +5% per visit) because there is no real per-building income to tie them to yet. Want takings tied to real activity (forging fees, cocoa sold, mine ore)? That would need new counters. (Default: keep the simple version.)

5. Village homes and a bakery: the villages only have a Shop, an Inn and a Quest board to interact with. Homes are just map tiles with no door spot, and there are no Frontier villages yet. Should I add door spots to a few homes (and a bakery) so they can be entered? (Default: not built; it is new content, not on tonight's list.)

6. Interiors, left out on purpose (each needs a decision or data I could not find safely): (a) the Armory mannequin wearing your REAL equipped gear with a PURE glow; (b) Maya, Leo, Ava and Sam actually resting in their bunks when not with you (the bunks have their name plates); (c) sitting in chairs. Want these next? (Default: after the overnight list.)
7. Wren the Frozen Bard did not exist in the game yet, so I drew a frosty-blue bard with a lute and a pointed hat and wrote three deadpan lines. Tell me if Wren should look or talk differently. (Default: keep.)

8. Snowball upgrades: the original six (incl. the Mega Boulder) have NO upgrade tracks, mastery or grades, because any upgrade would make the Mega Boulder even further ahead. Should the original six get tracks too? (Default: no; they stay exactly as they were.)

9. Snowball fusing lives in the new Snowball Workbench panel, not inside the gear Fusion Forge screen (that screen is built around gear slots). Same ladder and names, with Fuse all and favourite locks. Move it into the Forge screen? (Default: keep it at the Workbench.)
10. Snowballs come from: the Codex shop (first 8 families), enemy drops, boss kills, 32 recipes and 18 story unlocks. NOT hooked up yet: chests, side quests, keep captures, raid loot, Threat tier milestones, achievements, Act X. Want those too? (Default: add later; nothing is locked forever, drops cover every non-story type.)

11. THE MEGA BOULDER (you asked to be told): I did not touch it; a test checks it is still exactly 3× a snowball for 3 ammo on its old code. Where it stands now:
   - With NO upgrades it is still among the best single-target throws: 3.0 per throw. Only the 4-ammo heavies beat it per throw (Iceberg 4.2, Zenith 4.0, Abyssal Core 4.0), and per snowball spent it is 1.00 against 0.17-1.45 for the new types.
   - It does not get trait bonuses, and it cannot be upgraded. A new type with Harder 25, five mastery stars and a high grade does several times its damage, so late on the Mega Boulder falls BEHIND rather than beating everything.
   - Options: (a) leave it as the strong starter it is (default); (b) give the original six their own upgrade tracks, mastery and grades; (c) make the Mega Boulder count as a Heavy ball for traits (it already SHATTERS frozen enemies).
12. Not built from the Arsenal spec (each is a real chunk of work or a design call): boss phases that REQUIRE a specific snowball property, more than 6 belt slots, a touch wheel (phones tap the belt slots), per-family hit sounds (each family has its own pitch only), Pell's Ink Ball revealing Dumpling's camouflage, Firefighting balls inside the snow-fire melt rules, upgrades for the original six. Which of these do you want? (Default: none until you say.)

13. GHOSTS, guests: your spec says both "reads: signed-in users only" (rules) and "Guests can SEE ghosts". Those can't both be true. I followed the rules line: guests see no ghosts and are never shown. To let guests see ghosts the rules would need public reads (anyone on the internet could then read usernames + positions). (Default: signed-in only. Safer for a school site.)
14. GHOSTS, usernames: the Realtime Database cannot look inside Firestore, so its rules cannot prove the username a player sends is really theirs. The rules limit it to 16 safe characters, and you can hide any ghost instantly, but a cheater with dev tools could broadcast under another name. Fix options: (a) accept it (default); (b) a small Cloud Function that copies usernames into the Realtime Database (needs the paid Blaze plan); (c) show no names, only ghosts.
15. GHOSTS, not built yet (each needs the live database or a decision): the arcade-floor "Ghosts here" area with the players-online count (the "floor" zone is already in the rules); the parent-controls switch inside the Learning Desk (the lock itself works and is tested; it only needs a button there); roll / glide / ability poses on ghosts (they walk and throw); admin BUTTONS in the admin panels (everything works from wm.adm.ghosts(...) today). Want these in the go-live build? (Default: yes, in the build that switches ghosts on.)
16. GHOSTS, where: inside buildings, raids and saga realms you broadcast into that place's own zone, but ghosts are only DRAWN in the open world for now. The Abyssal Descent, Endless Dungeon and arena are not keyed yet, so there you would show in the open-world cell you entered from. I will key them in the go-live build. (Default: fix at go-live.)

## GHOST PLAYERS: WHAT YOU NEED TO DO (nothing is live until all of this is done)
Ghosts stay OFF until: (1) the database exists, (2) your helper chat has reviewed `database.rules.json` and you have published it, (3) you tell me, and I ship a build with the databaseURL and the LIVE switch on. Please do NOT publish the rules before the review.

Create the database (Firebase console, project **arcade-14b1a**):
1. Go to https://console.firebase.google.com and open **arcade-14b1a**.
2. Left menu: **Build → Realtime Database** (NOT "Firestore Database").
3. Click **Create Database**.
4. Location: **United States (us-central1)**. It cannot be changed later. (Pick us-central1 unless your helper chat says otherwise; it is the standard one for the free plan.)
5. Security rules: choose **Start in locked mode**. Click **Enable**. Locked mode = nobody can read or write, which is what we want until the reviewed rules go in.
6. On the **Data** tab, copy the address at the top. It looks like `https://arcade-14b1a-default-rtdb.firebaseio.com` (us-central1) and is the **databaseURL**.
7. Send me that address. I add one line to `firebaseConfig` in `firebase-sync.js`: `databaseURL: "https://arcade-14b1a-default-rtdb.firebaseio.com",` (do not type it yourself; I will also flip the LIVE switch in the same build).

Rules (only after your helper chat says OK):
8. Give your helper chat the file `database.rules.json` from the repo (and `dev-tests/ghost-rules.js`, which shows the 47 things the rules were tested against).
9. When it is approved: Realtime Database → **Rules** tab → paste the whole file → **Publish**.
10. Tell me. I then ship the go-live build, and you can switch ghosts off for everyone at any time with the kill switch.

Good to know: the free plan allows 100 players connected at once and 10 GB of download a month. The game only connects inside the Snow Kingdom with the tab visible, and drops the connection after 60 s hidden. If the database is full or missing, ghosts just quietly don't show.

## What's next
- The overnight list is FINISHED (Interiors, Arsenal, Ghost Players offline parts). I have stopped waking myself up.
- Waiting on you: questions 1-16 above, and the Ghost Players steps.
- Suggestions only (not built, not on the list): the Quill tutorial, The Unmapped Act IV, the left-out items in questions 5, 6, 10, 12 and 15.
- One thing to know: to test the database rules I downloaded Google's official Realtime Database emulator into my own cloud workspace (not your computer, not the repo).

## WHILE YOU WERE AWAY (Tue Dec 1, from 8:23 am)
Already live from this morning: 18k Undo bar moved, 18l snowball keys (0 = Codex, [ ] = belt), 18m the Blank can be hit, 18n jump + class ranks to 10, 18q subclasses + paths + class level 60 (merged with your other chat's 18o / 18p).
Working on, in order: Heights part 2 (height levels), part 3 (first structures), part 4 (high ground in fights).
- **18r** · Heights part 2: raised snow shelves all over the main kingdom (32 of them, 9 with a taller block). Jump up one level at a time, walk off to drop, enemies can't climb. Tests: heights 14/14 + tutorial, balls, keeps, camp-layout, camp-full, guide-early, lick, fury, abyss, ability-aim, interiors, unmapped all green.
- **18s** · Heights part 3: a Lookout near every waystone, and a Snow Cache on the highest top of every shelf and lookout (10 / 25 / 40 Frost Crystals, refills daily). Tests: heights 18/18 + all camp tests, tutorial, keeps, guide-early, balls, fury, abyss, lick, ability-aim, unmapped green.
- **18t** · Heights part 4: high ground in fights (your throws fly 25% further from a top; walking enemies can't hit you up there; flyers, shooters and bosses still can). Tests: heights 20/20 + tutorial, keeps, fury, abyss, lick, ability-aim, balls, guide-early, camp tests, unmapped, interiors green.
- **The away list is finished.** Nothing was reverted. I have stopped waking myself up.
- Numbers that are mine and you may want to change: class ranks 4-10, subclass bonuses and paths, cache rewards (10 / 25 / 40 Frost Crystals a day each), +25% reach on high ground.
- Not built (your call): shelves in the Frontier, realms and raids; teammates walking around shelves (they can clip through one today); shelves on the minimap; a hand-made castle wall walk; new abilities per subclass.

## Tue Dec 1, afternoon
- **18u** · Admin fixes that give back (restore best save / set rebirths + stars to at least N, with receipts in the activity feed). Built for W01ST.
- **18w** · The Quill lesson (question 1 above: done). Tests: quill-tut 16/16 + unmapped, Acts I-III, tutorial, heights, balls, keeps, guide-early, fquests.
- **19a** · Bug hunt and tidy-ups (2-3 pm): achievement pop-ups moved to the top (they covered the button bar); shelves and lookouts on the minimap; "caches left today"; teammates walk around shelves; phone ink bar no longer on top of the quest box. Hotkey audit: no clashes left. Bans: plan sent, waiting for your go (work parked on branch bans-wip, main untouched).
- Test suite run (about 80 of 111 test files): no new game bugs. One stale test fixed (the inn check). Needs a look: `gecko` test crashes before it checks anything (not investigated yet); `fways` (2 fails) and `geckogod-ascended` (crashes) are from your other chat's work. Still not run: the last ~30 files.
- The live arcade was in maintenance mode around 2:20 pm, so my automatic live check could only confirm the page loads with no errors, not that a game opens. 19a's own tests passed locally.


## Underground, build 19n (Dec 2): questions for Jonah
17. The Dealer's contract pay is my number: 10 / 20 / 35 / 60 Shady Chips for Normal / Heroic / Mythic / Nightmare, +50% per extra rule (so 15 to 270 a win). OK, or change?
18. The Shady Chips shop only sells three titles so far (50, 150 and 400 chips). What should the bigger things cost (outfits, trails, Underground snowballs, pets, castle decorations)?
19. Contracts are raids-with-extra-rules for now. The spec's own rules (one heart, no healing, x10 / x100 boss HP, mirror, darkness, NO CAP and so on) and contracts on story bosses need changes inside the boss code. OK to make those?
20. In builds 19l and 19m the phrase could never work for a real level-12 castle (my bug: I compared against 12 where the game stores 11). Fixed in 19n.


## Dealer update, build 19r (Dec 1 evening)
21. The Weekly Deal should have a leaderboard (spec). An online board needs a new Firestore rule, which has to go through your helper chat. Until then it only shows your own best time. Want me to write the rule for review?
22. Bonus per Dealer rule is my number: +50% each, but One heart / x10 boss health / Fury maxed / NO CAP are +100% and x100 boss health is +300%. Daily Deal pays double, Weekly Deal triple. OK?
23. The time-limit rule is 8 minutes (my number).
24. Gauntlet pay is my number: 40 / 90 / 250 Shady Chips for 3 / 5 / 10 raid bosses in a row on Normal. New shop prices: Den decorations 120 / 200 / 300, titles 800 and 1,500. OK?
25. The Dealer's Table unlocks after 10 contracts won; first win pays 150 Shady Chips and the title 'Beat the House', later wins 25. My numbers. OK?
26. Staggered bosses: I stopped the Fury system from dropping NEW zones while a boss is staggered or stunned (zones already on the ground still finish). If you also want those cleared the moment the stagger starts, say so.
27. The Dealer's errands pay 20/20/10/40/40/30/10/60/100 Shady Chips (330 in all) plus one title and one Den decoration. My numbers. OK?
28. Four Dealer things are NOT built because each needs your call or a change to core code: (a) the 'no gear' rule (needs one hook inside the damage / health formulas), (b) the 'mirror' rule (what exactly should a boss copy: throws, rolls, the ability?), (c) contracts on story bosses and areas (needs a rematch entry + two hooks in the boss code), (d) original music for the Den and the Table (boss fights always play the shared boss tune and indoors plays the softened area tune; changing that touches how music is picked for every boss). Say which you want.


## Overnight queue (Dec 1 → 2)
29. Act IV numbers are mine, in line with Act III: the Undertow has 620 base health and 4 phases; the act pays 900 Frost Crystals and 1,500 xp; the ice-boat is 50% faster than walking. The Landlord's Scale is a keepsake with no effect yet (kept for the finale). OK?
30. Act V numbers are mine: the Rootless has 680 base health and 4 phases; the act pays 1,000 Frost Crystals and 1,700 xp. OK?
31. Act VI numbers are mine: the Stillness has 740 base health and 4 phases; the act pays 1,100 Frost Crystals and 1,900 xp. OK?
32. Act VII: the Crownless has 800 base health; the act pays 1,200 Frost Crystals and 2,100 xp; Chao Chao's ghost moves at 92 px a second (slower than you) and is held for 1.8 s by each seal. My numbers. Also a lore check for you: I added a SECOND hand to the mystery (someone small and careful drew the fallen empire back and apologised). If that is not where you want the story to go, say so before the finale is built.
33. Act VIII: the Last Hour has 860 base health; the act pays 1,300 Frost Crystals and 2,300 xp; the repeating hour lasts 120 s. My numbers. THE BIG ONE before the finale: the acts now say the one who drew the world fell asleep on it, and a small careful second hand is awake and cannot hold it all (so the Blank may be that hand losing its grip, not an enemy). The finale has to say who the small hand is. If you have an answer, tell me; otherwise I will keep it unnamed and let the three endings turn on what you do about it.
- 20d · A6 Finale part 1 is live: war council → last signpost → the walk on 8 stones → THE UNDRAWN (5 phases) → checkpoint. The Finale is NOT finished: after the checkpoint the game says the rest comes in a later update.
  34. I made each of the 8 choices give a page: the "people" side (give Pip the log, save the people, the homes, keep the peace, the boughs, the winter camp, let the empire rest, open the hour) = Warmth (heals); the "record" side = Ink (longer Quill outlines). Neither is "the good one". OK, or do you want the choices to do something else in the last fight?
  35. The last boss's first form is called THE UNDRAWN (a paper cut-out with no face: "everything that has not been drawn yet"). It is not either of the two hands. Keep, or rename?
- 20e · A7 Finale part 2a is live: the Undrawn's second page (5 more phases; it rubs out the arena ring by ring, a stagger draws it back). Second checkpoint. Still no ending: the game says so.
  36. At the end of the second page the player sees 'a small, careful line' drawing the next ring, and never sees who draws it. That keeps the small hand unshown. If you answer questions 32-33 (who the small hand is), the endings in A7b will use your answer; if not, I will keep it unnamed and unshown in all three endings.
- 20f · A7a2: the second page's phase 3 is now SKETCH-FORM and phase 5 is THE MAP (the floor is the eight realms; it rubs out one at a time).
  37. My reading of 'fight in sketch-form' was: you become a pencil sketch, the white cannot block you and the Quill never runs dry for that phase. If you meant something else (for example you fight AS a drawing with different attacks), tell me and I will rebuild that phase.
- 20g · A7b: THE UNMAPPED CAN NOW BE FINISHED. Three endings (The Finished Map / The Open Map / The Shared Pen) decided by the eight choices, an epilogue at Old Pip's fire, the title Keeper of the Map, and two quiet visits (Little Mow, Minccino).
  38. The ending is decided by the pages (6+ Ink, 6+ Warmth, or mixed), not by a last-minute pick. Do you want the player to CHOOSE the ending at the edge instead?
  39. The statue and the Quill skin are saved as flags only (no drawing yet). Tell me what the statue should be for each ending, or I will propose three in A7b2.
  40. In The Shared Pen, 'something takes the other end of the Quill; you do not see what'. That is as close as I let the small hand get. Say if that is too close.
- 20h · A7b2: the Keeper's Statue stands at Camp Cocoa after the ending (three versions, with a plaque), and the Quill's lines take the ending's colour. This answers my own question 39 with a first proposal: change any of the three statues if you like.
- 20i · A7b3: after the ending an old friend waits in each of the 8 realms (their line depends on your choice there), and the world map gets a frame for your ending. I did not know the names of the Aurora Highlands characters, so that visit is 'a bridge-keeper'. In the Fjords 'tell' line the islanders name the missing person 'Wren' (their own made-up name for someone forgotten): say if you would rather they stay nameless.
- 20j · A7c: Restore the World board (10 jobs) + the rematch 'THE UNDRAWN · LAST DRAFT' with a best time kept on the save. NO online leaderboard: that needs a Firestore rule, which goes through your helper chat. Proposal only, nothing deployed and nothing in firestore.rules:
  41. Rematch leaderboard, PROPOSED (for the helper chat to review): one new stat field `snowUndrawnBest` = best time in whole seconds, LOWER is better. Suggested cap in the rule: an integer from 90 to 3600 (a win under 90 s is not possible with 2,000 boss health and five phase breathers; over an hour is not worth listing). The game would only ever write a smaller number than the one stored. You asked for the 'max score for the Firestore cap': for this board it is a time, so the cap is the 90..3600 range above. Tell me if you would rather it be a score.
- 20k · A8: the ACT X teaser 'The Big Bite' is live (needs The Unmapped finished). I did the teaser before the art pass (A7d moved below Act X) because you asked for the story up to Act X.
  42. The 'Crumb' trinket is a saved flag only: I found no trinket system to plug it into. Tell me what a trinket should do (or where trinkets live) and I will wire it.
  43. The spec says Loki 'maybe throws a ball': I put it in the narration (the ball sails up, Dumpling eats it, a golden retriever howls far away) and did not draw Loki. OK?
  44. The reveal uses a new dark silhouette drawing of Dumpling (side view, lying flat), not the saga sprite, because it is a silhouette. The eye-lick SOUND is the shared one.
- 20l · A9: ACT X full act has started: the Hunger bar + CHAPTER 1 are live (needs the teaser done). Chapters 2-8 are NOT built. Chapter 1 takes about 10 minutes, not the hour the spec asks for: the hour needs the other food sources (chapter 2 work).
  45. Numbers I had to choose (the spec gives only ×1000 then ×100): first target 50 (the pantry); the bar jumps at 95% full; your food counts as target/60 per unit, so each stage is about 60 units of your own picking however big the number is; crops berries 1 / cabbage 3 / potato 5; stew = ×3; fullness drops 1 per 6 s (10 minutes from full to a bite); a bite puts him back to 45. Change any of these.
  46. A bite today is a named, empty landmark in a list ('the old watchtower on the north road'...). Nothing is removed from the world or the map yet, so nothing can be lost. Drawing real bitten chunks and moving things out of them is queue line A9c. Is the list of five landmarks OK, or do you want real places from the map?
  47. Dumpling lies east of the Camp Cocoa walls (tile 92, 91) using the dark silhouette from the teaser. He needs proper coloured art with mood faces (A9c).
- 20m · A9b: ACT X chapter 2 is live (the food drive + the caravan race). Chapters 3-8 not built.
  48. The Heartland only has two villages besides Camp Cocoa (Pinecrest, Emberford), so the 'every village' leaderboard has three entries. The other villages on it would come with the realms in chapter 3.
  49. Fishing is one tap per hole with a 20 s rest (no fishing mini-game). 'Baking' is Nell handing over a loaf every 90 s. Cooking contests are left for chapter 4, which is all about cooking. Say if you want any of these deeper now.
  50. The caravan race has a clock but no enemies (the spec puts raiders in chapter 3). 120 seconds for 8 markers from Pinecrest to the south gate.
- 20n · A10 part 1: ACT X chapter 3 is live (8 realm caravans). Chapters 4-8 not built. I moved the 'draw the bites / Dumpling art / music' item below the chapters, story first.
  51. The raiders are existing Snow Goons with a joke line ('We are NOT with Rocco. We have never heard of Rocco. Rocco says hi.'). There is no raccoon enemy in the game to use, and I did not decide whether Rocco is behind it. Want real raccoon raiders drawn?
  52. Only the Fjords (ice-boat) and the Badlands (fire) escorts are special. The Glacier escort is a normal road escort: the spec mentions glaciers but not what is different about them.
  53. The 'Feast Sled' food-themed mount skin is a saved flag only (I have not touched the mount drawing).
- 20o · A10b: ACT X chapter 4 is live (the cooking contest). Chapters 5-8 not built.
  54. The cooking game is a panel with buttons (it works with taps and the mouse; I did not add keyboard shortcuts for the six ingredients). A heat is 8 orders, the clock goes from 11 s down to 4 s. Tell me if it should be faster, longer, or a full-screen game instead of a panel.
  55. The three judges are Quilla (counts plates), Bau Bau (always 7) and Mau Mau (always 10). You only named Mau Mau: swap the other two if you like.
  56. The three legendary recipes are my own (Glacier-Glazed Fish, Old Pip's Expedition Stew, Nell's Thousand-Layer Pie) on three notes I placed. The spec says 'found in lore notes across the world': if you meant the existing lore notes, tell me which ones.
- 20p · A11: ACT X chapter 5 is live (Mau Mau's stash + the choice). Chapters 6-8 not built.
  57. I wrote Mau Mau's reason for the stash: he has never eaten a crumb of it; it is 'for AFTER', for the day everyone has given everything and somebody small is still hungry. I kept Minccino out of it completely so nothing could hint at how he died. Change the reason if you had another in mind.
  58. Both choices end with the bar filled (give: the stash fills it; keep: Mau Mau guards the kingdom all night while every oven cooks). The difference is saved for the epilogue. Should 'keep' be harder for the player than 'give'?
- 20q · A11b: ACT X chapter 6 is live (why he is hungry). Chapters 7-8 not built.
  59. The old record only says his 'borrowed godhood was taken out of him and sealed away for good' at the end of the Gecko God saga. I did not open that saga's files to quote it, so if the saga words it differently, tell me the right wording.
  60. Dumpling speaks three short lines to Little Mow ('…You too?', '…It is not the food. Is it.'). Little Mow only says 'Mow.' If Dumpling should stay wordless in that scene, say so.
- 20r · A12: ACT X chapter 7 is live (into the belly). Only chapter 8 (the Hunger boss + the finale) is left of the act.
  61. The belly is a round area of the normal open world a long way south of the Heartland (in the Evergreen Reaches on my test save), under a pink overlay. It PLAYS as a cave (stomach wall, acid, rumbles) but it LOOKS like a pink forest: trees, a frozen path and even a snowman show through. It needs its own floor and walls (queue A9d). Tell me if you would rather it be a real separate room like the castle interiors: that is a bigger job.
  62. The acid and the rumbles never do damage (they only move you). Only the food-blobs can hurt. Too gentle for a dungeon?
- 20s · A12b: ACT X CAN NOW BE PLAYED FROM THE TEASER TO THE END (8 chapters). The story part of your overnight list (the Unmapped finale + Act X) is done. What is left of Act X is polish and extras (queue A12c, A9c, A9d).
  63. THE HUNGER has 10 phases in two forms, using the same boss engine as the Undrawn (each phase gets its own stagger from the engine). The spec's four special moments are in: legendary dish, Quill lid, SHIELD BELLY against the slurp, Loki's ball. The slurp is a pull, not damage. Tell me if the Hunger should hit harder or have more of its own attacks.
  64. Hunger rematch leaderboard, PROPOSED only (nothing deployed): a field `snowHungerBest` = best time in whole seconds, lower is better, allowed range 120..3600. Same idea as question 41.
  65. 'Bottomless Lunchbox: cooked food buffs last much longer': I could not find cooked-food buffs in the game, so it is a saved flag. Where do food buffs live, or should I invent a small one?
  66. Whole-act honesty note: every chapter is much shorter than 'about 1 hour each'. Played straight through, Act X is roughly an hour in total. The systems are there to stretch (more stages per chapter, more caravans, longer heats) if you want the length.
- 20t · A12c: after Act X there is a sleeping Dumpling, a statue with a plaque, and a rematch (best time kept on the save). Admin can jump to any Act X chapter.
  67. Still waiting on you for Act X extras I did not want to invent: what the Bottomless Lunchbox does (question 65), whether legendary recipes and 'cooking gear' should be real items, and a drawing for the Feast Sled. The rematch has none of the chapter-8 special moments (no slurp, dish or ball): say if it should.
- 20v · A9c: Dumpling is drawn in colour now (his saga palette) with four mood faces, and Act X has a chomp theme near him. Please look at him: he is the star of the act and I drew him from the palette, not from a reference picture. (Build 20u was the other chat's Frostlight Festival.)
  68. The chomp theme only plays near Dumpling (within 45 tiles) or during an Act X set piece, so it does not replace area music across the whole world. Want it everywhere while Act X is running?
- 20w · A9d: Dumpling's belly has its own pink floor and dark walls now; the open world no longer shows through. World NPCs or enemies that happen to stand in that spot of the real map are still drawn on top (not hidden); I saw none in the test pictures.
- 20y · A7d part 1: the Blank (erased ground) is now warm torn paper with an inked edge instead of near-white on snow. The hidden shapes inside the roaming Blank are still meant to be hard to see; on the warmer paper they may be a little easier or harder than before, I only looked at one picture.
- 20z · A7d2: THE UNDRAWN has three different drawings now (hooded sheet with a rubber / map-sheet wings and a compass face / the scribbled Last Draft). I kept it faceless and handless on purpose. Tell me if you pictured it differently.
- 21a · A7d3: the eight old friends have their own drawings and portraits. I invented how each one looks (hair, skin, hat, what they carry) because the story only gives names and jobs. Change any you like.
- 21c · A9e: the five bite landmarks stand in the world now (watchtower north of the wall, bridge in the west, pines and milestone south, hut north-east). I chose the places; say if any should move. HONEST NOTE: in build 21a the old friends' portraits did not actually show in dialogue (I registered them on the wrong global object and my test checked the same wrong object). Fixed in 21c.
- 21d · B1: 19 Frontier quests for the Aurora Highlands (story: The Missing Colour). The quests use the same activities and the same spot layout as the Evergreen Reaches set with new people and stories, so they play the same way underneath. The older two realm files still use emoji as quest marks; the new one uses a plain diamond.
  69. Should I swap the emoji quest marks in the two older realm files (Glacier, Reaches) for plain marks or drawn icons too?
- 21e · B2: 19 Frontier quests for the Frostfire Badlands (story: The Cold Forge). Same activities and layout as the other realm sets, new people and stories. I kept them away from the Burning Winter story on purpose. I also renamed the Aurora lamp-maker from Odo to Barnaby, because the Glacier already has a Page Odo.
- 21f · B3: 19 Frontier quests for the Drowned Fjords (story: The Borrowed Tide). Same activities and layout as the other realm sets, new people and stories; kept away from The Unmapped's Fjords chapter on purpose.
- 21h · B4: 19 Frontier quests for the Silent Tundra (story: The Wind That Went Quiet). Same activities and layout as the other realm sets; kept away from The Unmapped's Tundra chapter and from Dumpling.
- 21i · B5: 19 Frontier quests for the Old Kingdoms (story: The Dry Fountain). I kept this realm's quests very gentle and away from your lore on purpose: no ghosts, crowns, thrones or tombs, nothing about who built the ruins, and nothing near Chao Chao or The Unmapped's chapter there.
- 21j · B6: 19 Frontier quests for the Starfall Wastes (story: The Lost Note). Every Frontier realm now has 19 quests (152 in all). HONEST NOTE on the six sets I wrote tonight (Aurora, Badlands, Fjords, Tundra, Old Kingdoms, Starfall): they share one template. Each has its own people, jokes and story, but the activities come in the same order at the same spots in every realm, and each realm's story is "something that keeps the realm running was carried off by a big sleepy creature". A player doing all eight will notice.
  70. Do you want me to vary the six new realm sets (different activities per region, different story shapes), or is one shared shape fine for now?
- B7 (no new build): I measured the Frontier balance and wrote it up in FRONTIER-BALANCE.md. I changed NO numbers. All eight realms pay the same for their quests; the old player model is out of date now that there are 152 Frontier quests; and it says players reach the Wilderland tier at about 82 hours against your target of about 100.
  71. The Glacier's two wandering quests pay a little more than every other realm's (130 Frost Crystals against 105). Bring them down to match, bring the others up, or leave it?
  72. Questing now pays about as well as raids while the quests last (my estimate, not measured). Is that what you want, or should Frontier quests pay less Frost Crystals?
  73. Wilderland tier at about 82 hours instead of about 100: should I slow the late game down to hit 100, or is 82 fine?
- 21k · B8: I checked the Burning Winter graphics list against the game. Most of it exists. Missing were: your own footprints (built now), sled trails, swaying trees, the fireball in the sky that grows each chapter, and ice with reflections. The footprints are quite faint on purpose.
  74. The fireball in the sky growing chapter by chapter is part of the Burning Winter story. Do you still want it, and should it be visible from everywhere or only in the new lands?
- 21m · C1: the level-12 castle keep has its own grander drawing now (see it with the admin 'Preview level 12'). I kept it the same size as before so it covers nothing.
  75. My queue note for this item said 'guards, Mau Mau, name tag off the building'. I took that to mean 'make sure they are not covered by the bigger castle', and added no new characters. If you meant 'add guards and Mau Mau standing outside the keep', tell me and I will.
- C2 (no new build): I photographed every castle room at levels 1, 6 and 12 (75 pictures) and checked each one opens, has a way out and has something to do. Nothing is broken. Two things I noticed and did not change: at castle level 12 the northern lights are drawn across the top of the screen even when you are inside a room; and on a school-Chromebook-size screen most rooms are quite small, with a lot of dark space round them.
  76. Should castle rooms be drawn bigger (zoomed in) so they fill more of the screen?
- 21o · C3 (secret; the public note says only 'Someone is waiting in the castle.'): the first layer below the Den is built. It opens when all nine of the Dealer's errands are done. Four cellar rooms, a waystone back to the Den, and a new character I invented: Tallow, an old cellar mouse with a candle on his hat, who gives three small errands and pays in Frost Crystals and Shady Chips. No fights, no bones, a little eerie.
  77. Is Tallow all right as a new character, or do you want someone else keeping the cellars?
  78. Should the cellars have enemies to fight (the plan says each layer has its own), or stay a quiet place?
- 21p · C4 (secret; public note unchanged): the second layer down is built. Four frozen rooms: a lantern puzzle (light four lanterns in the order carved on the wall), a sheet of ice where a wrong step slides you harmlessly back to the door, and small drifting lights that have lost a brass bell. Bring it back and they pay you. No graves, no bones, no fights. Through the ice at the bottom you can see a market, which is the next layer.
- 21q · C5 (secret; public note unchanged): the third layer down is built: a small market under the ice of a frozen lake. Three new characters I invented, none of them anyone from your stories: Ladle (a toad with one enormous soup pot), Pinny (a hedgehog who gives out buttons one at a time) and Folio (a mole who only draws maps of the room he is sitting in). You help them with a chain of swaps. Nothing is bought or sold and there are no games of chance.
  79. Are Ladle, Pinny and Folio all right, or do you want different stall-keepers? (The plan also mentions settling the Dealer's 'debts' with people in the market; I did not build that part.)
- 21s · C6 (secret; public note unchanged): the fourth layer down is built: an old mine with an echo that answers back a little wrong. A memory puzzle on three echo stones (3, then 4, then 5 notes; the pattern is also written in words so it does not depend on sound or colour), a mine cart to push through a rock fall, and a crystal seam as the reward. The echo has no name and is nobody from your stories. Next down is dark water and a boat with no oars.
- 21t · C6b (secret; public note unchanged): the fifth layer down is built: a calm black lake and a boat with no oars. You cross four stretches by listening for a clue (your bell from the Catacombs, the market's lamps, the mine's hum, a shoal of glowing fish) and leaning the right way. A wrong lean only drifts you back one stretch. On the far shore: a reward, and a great shut door with a row of small crowns on it. One thing that looks a bit odd: your character stands in the middle of the water room while the boat is drawn above them.
- 21u · C6c (secret; public note unchanged): the last layer is built, so every layer in your plan now exists, one opening the next: cellars, frozen tunnels, market, mines, lake, vault. The vault is a gallery of six small things somebody kept (a mended mitten, a cracked cup, a child's drawing of a cat, a snowball that never melted, a worn wooden spoon, a pair of spectacles) and a seventh niche that is empty and has no dust in it. Below that is the sealed door. It is warm, something knocks back once, and it does not open. I did NOT answer who ruled before Bau Bau, named no king and showed none, and wrote nothing about any of your characters.
  80. The sealed door at the very bottom: do you already know what is behind it? If you tell me, I can make the three teasing lines point the right way. If not, they are vague enough to fit anything.
  81. All six layers are quiet places with puzzles and errands and no fights. Your plan says each layer has its own enemies. Do you want fights added, and in which layers?
- 21w · C7 (secret; public note unchanged): the Dealer now sells "story contracts". Pick a story boss you already beat (Grumblebark, Captain Icefang, the Crystal Golem or Hex Guard Maverick), pick a weight, and that boss comes back at its old lair with more health. Winning pays Shady Chips. No rune, no story scene and no Frost Crystal reward is given a second time. Loki is not on the list because he already has his own rematch.
  82. Story contract numbers are MY guess, please confirm or change: Heavy = health ×1.5 for 8 chips, Heavier = ×2 for 14, Heaviest = ×3 for 24. (A Normal raid contract pays 10 plus bonuses.) They do not count toward the contracts needed for the Dealer's Table.
  83. The "no gear" rule is NOT built. "Gear" in the game is four things: raid gear (mittens, boots, helm, scarf, pack), the arcade loadout, pets, and castle room bonuses. Which of these should the rule switch off? Raid gear only is the small, safe version. All four means touching the damage and health formulas where your numbers live, so I will not do that without your yes.
  84. At Threat 13 and above, every open-world boss kill has your 10% chance of a top-grade gear drop. A story contract kill gets that roll too (same as a Loki rematch). Keep it, or no gear roll on contract kills?
- DEC 2 · C8 step 1 (numbers only, nothing built, no build change): THE DEAL and the Radiant Fort. You asked to see the numbers before level 13 exists.
  WHAT 11 -> 12 REALLY IS IN THE GAME TODAY: price 463,000 Frost Crystals + 38,300,000 snowflakes (every level from 5 up costs about x2.5 the one before). What it gives: every castle room may grow one level higher (room cap 11 -> 12), the grander outside, and the one-time reward of 10,000 Frost Crystals + the Winter Kingdom Crown hat. There is no flat "+X% damage" for a castle level: the power comes from the rooms being allowed one more level.
  MY PROPOSAL FOR 13 (same shape as 11 -> 12, nothing new invented):
    a. Perk: room cap 12 -> 13 (each room may be bought one level higher, at the normal room prices). No other power.
    b. One-time gift: the title "Lord of the Radiant Fort", a Radiant outfit + light trail (looks only), the name tag "The Radiant Fort · Lv 13". No Frost Crystal gift (the price below is the point).
    c. THE DEAL price: 1,160,000 Frost Crystals + 95,800,000 snowflakes (exactly the next x2.5 step) + 1,000 Shady Chips + one rare item.
    d. To be offered THE DEAL you need: castle level 12, all 9 errands done, the Dealer's Table beaten, and the plain wooden box in the vault opened (every layer walked).
    e. The castle panel keeps saying 12 / 12 and shows nothing about 13 until the deal is signed.
    f. If the castle later goes past 12 the normal way (the level-111 plan): the Radiant Fort stays its own switch (`W.base.radiant`), not a number in the normal ladder. It would give its one extra room level on top of whatever the normal cap is, and the gold look would sit over any level.
  85. Is "room cap 12 -> 13 and nothing else" the right perk for level 13? (yes / you want a different one)
  86. THE DEAL price: 1.16M Frost Crystals + 95.8M snowflakes + 1,000 Shady Chips. OK, or other numbers? (All contracts and errands together pay a few hundred chips so far, so 1,000 means a lot of contracts.)
  87. "One rare item" in the price: which one? Options: (1) one PURE gear piece you pick, (2) one Mythic gear piece you pick, (3) nothing is taken and he just asks for the small crown you already used on the great door ("you do not have it? Pity. Sign anyway."). I lean to 3 because your spec says the deal must not take away anything the player owns by surprise.
  88. Requirements in (d): OK?
  When you answer 85-88 I build THE DEAL, the cutscene, the Radiant outside and the radiant rooms.
- DEC 2 · F1: the plan for your 28 new ideas is in NEW-IDEAS-PLAN.md (a table, the problems I found, a few lines per part, and the four teammate backstory proposals). Nothing is built.
  89. Are teammate Ava and Sam the same people as the two side-quest villagers called Ava (her dad went hunting) and Sam (the warm cabin window)?
  90. The four teammate backstories in the plan: OK or change?
  91. Where are the parent controls and the parent PIN? I only found a "locked by a parent or teacher" switch for Ghost Players.
  92. Greenhouse (part 14) and Sprout Farm seeds (queue D7): one growing system or two?
  93. Which parts do I build? Answer "go" with the numbers.
- 21x · D1a music: "Hex Pup Hustle everywhere" was already fixed in 14p and I re-tested it (still fixed). The other half of your complaint, "it all sounds the same", had a simple cause: almost every old region had no tune of its own and fell back to one shared short loop. Camp Cocoa, the Snowy Meadows, Frostpine Forest and Glimmer Lake now each have a written 52-bar tune. I CANNOT HEAR SOUND, so please listen and tell me.
  94. Do the four new tunes sound right (Camp Cocoa cosy, Meadows bright, Forest mysterious, Lake a gentle waltz)? If one is wrong, say which and how (faster, sadder, quieter...).
- 21z · D1b music batch 2: Crystal Caves, Howling Pass, Loki's Shadow Lands and Aurora Fields have written tunes (8 places now). Still not heard by me: question 94 covers these four too.
- 22a · D1b music batch 3: the Coast (a shanty), the Ruins (slow and heavy), the Yeti Mountains (a stomp) and the Hall of Paws (gentle). 12 places now. Question 94 covers these too.
- 22c · D1b music batch 4: the four haunted places (Spirit Hollow, the Old Road, the Driveway Shrine, Storm Peak) each have their own quiet tune instead of sharing one. 16 places now. Question 94 covers these too; the Shrine one is the one I would most like you to listen to.
- 22d · D1b music batch 5: the three villages each have their own tune (they shared one) and Pinecrest Hollow has a written one. 20 places now. Question 94 covers these too.
- 22f · D1b music batch 6: Mirrormere, Northwatch Cliffs, Ravenwatch Woods and Ember Springs have written tunes. 24 places now. Question 94 covers these too.
- 22g · D1b music batch 7: the Tundra, the Marsh, the Quarry and the Abyss. Every Kingdom region now has a written tune (28). The 8 Frontier realms borrow tunes from the outer regions (that is how they were set up); giving each its own is on the list as D1c.
- 22h · D1b music batch 8: the first four raids have written tunes on their normal floors (32 tracks now). Question 94 covers these too.
- 22j · D1b music batch 9: four more raids have written tunes (36 tracks now). Question 94 covers these too.
- 22k · D1b music batch 10: all ten raids now have written tunes, and there is a written boss tune ("Showdown") and last-life tune ("Last Heart"). These two play in EVERY arcade game that has a boss or a last life, not only the Kingdom, so they are the two I most need you to listen to.
  95. Boss music "Showdown" and last-life music "Last Heart": keep, or change (too fast, too harsh, too long)?
- 22l · D1b music batch 11: Dumpling's theme is written out (one tune, three speeds) and the Gecko God has a slow tune. 44 tracks. Question 94 covers these too.
- 22m · D1b music batch 12: Sugar Siege has three written tunes and the shared story tune is written out. 48 tracks. Question 94 covers these too.
- 22o · D1b music batch 13: the arcade floor ("Wilderland Arcade"), the action games, the puzzle games and the space games have written tunes. 52 tracks. The floor tune is the first thing every player hears, so please listen to that one.
  96. The arcade floor tune "Wilderland Arcade": keep or change? And 20 action games share one tune ("Go Go Go"): is that fine, or do you want some games (which?) to have their own?
- 22p · D1b FINISHED: every place and game zone has a written tune (56 tracks). Left as they were on purpose: Wren's six bard songs, the festival tune, and the Unmapped / Act X music, which were each made for their job. Two Frontier realms (Glacier, Fjords) now have their own tunes; six still borrow.
- 22q · D1c: three more Frontier realms have their own tunes (Aurora Highlands, Frostfire Badlands, Evergreen Reaches). 59 tracks. Three realms left.
- 22r · D1c FINISHED: all eight Frontier realms have their own tunes (62 tracks). Next is boss families: today one line of code turns on the same boss tune for every Kingdom boss, so Dumpling's own theme and the Gecko God's tune are drowned out by "Showdown" during their fights. The plan (in HANDOFF) lets a fight name its own tune; Loki and Chao Chao get new ones.
- 22s · D1d boss families: Loki and Chao Chao have their own boss tunes, and Dumpling's theme / the Gecko God's tune now keep playing through their fights (the general boss tune used to cover them). 64 tracks.
  97. In The Unmapped and Act X, the special music made for them is covered by the general boss tune "Showdown" during their boss fights. Should their own music hold through those fights too? (It is a one-line change.)
- 22t · D2a: a small "Now playing: <tune name>" line appears in the top right corner for a few seconds when the music changes (Settings can switch it off). The separate Music and Sound effects volume sliders your music spec asks for were already in Settings, so I left them alone.
- 22u · D2b: area tunes now blend into each other over about a second and a half, and stepping back across a border carries the first tune on. Boss music still cuts in at once. I cannot hear it: if the blend sounds muddy (two tunes in different keys at once), say so and I will shorten it.
- 22v · D2c: the music engine can now play bells, pads, plucked strings, a flute and a deep bass. I used them in only EIGHT tunes so you can compare old and new sound: Mirrormere, Crystal Caves, the Driveway Shrine, Silent Tundra, the Void Rift, the Gecko God, Loki's Sunken Library, the Abyss.
  98. Do the new instruments sound better than the beeps in those eight? If yes I roll them out to the other tunes; if one sounds bad (which?), I change or remove it.
- 22w · D2d: in the Snow Kingdom the drums now drop out when no enemy is near and come back when one gets within about 9 tiles (your music spec asks for this). Boss music is always full. There is a Settings switch to turn it off. I cannot hear it.
  99. Does the calm version (no drums, softer bass) sound good, or too thin? I can keep a quiet drum going instead of none.
- 22x · D2e: for you as admin, the Snowball Showdown admin list has two new rows: "Kingdom: Music test: list the tracks" and "Kingdom: Music test: play track number (0 = back to normal)". This is the easy way to listen to all the new tunes without walking to each place. The arcade-wide tunes (floor, action, puzzle, space, mines, calm, Sugar Siege) are not in it, because they are not the Kingdom's: open a game of that kind to hear them.
- DEC 2 · D3 and D4 (boss overhaul leftovers): I looked and did NOT build, because the full text of that boss overhaul was given in an older chat and is not saved in the project. All I have is one line: "Dumpling fight 6 rework (black-ice dome, 10 new phases, Give up, reload = inside + knockout)" and "per-boss mechanics (3+ each) in batches + raid Threat extras".
  WHAT FIGHT 6 IS TODAY: 4,200 health, 10 phases (Frost Strikes, Wall Crawler, Tail Decoys, Camouflage, Blizzard Throne, Shatter Floor, Echoes, Giant Dumpling, Desperation, Final Stand). Knocked out = you wake up in the arena with full hearts and he refills to the top of the phase he was in (phases you beat stay beaten). Walking out keeps his health. There is no dome, no Give up button, and a reload puts you outside.
  100. The dome, Give up and reload: I would build them like this, tell me if it is right. (a) When fight 6 starts, a black-ice dome closes the arena: you cannot walk out. (b) A "Give up" button appears: it lets you out, he keeps his health at the top of his current phase, nothing is lost. (c) If you reload or close the game during the fight, you come back INSIDE the dome and it counts as one knockout (he refills to the top of his current phase). Yes / change what?
  101. "10 new phases": he already has 10. Do you want them replaced with new ones (then please paste the phase list or the old spec), or kept, with only phase 6 (Shatter Floor) made less endless?
  102. "Per-boss mechanics (3+ each)": which bosses, and do you have the list of mechanics? If you paste the old boss overhaul message I can save it into the project and build from it. Without it I would be inventing boss attacks and numbers, which your rules say I must not do.
- DEC 2 · D5 (room cap 111 + side quest overhaul): investigated, nothing built yet.
  A CORRECTION FIRST: in the plan for your 28 ideas I wrote that two villagers are called Ava and Sam. That was wrong. The side quest file only uses Ava's and Sam's PICTURES for villagers with other names. There is no clash. I fixed the plan and withdrew question 89.
  SIDE QUESTS: your side quest spec was written before the world got bigger. Since then all 12 of its new step types (escort, stealth, defend, puzzle, timed delivery, investigate, choice, track, photo, fish/cook, follow, talk-around) were built, but for the Frontier, where 152 quests use them. The old map has the 6 first chains plus 20 quests from The Burning Winter. What is still missing is 15 of the quests you named (Minccino's Lanterns, Nell's Bakery Rush, The Snowman Who Moved, Bau Bau's Royal Portrait, The Frozen Letters, Ava's Snowball League, Leo's Lost Sled, Sam's Night Watch, Maya's Map, Rocco's Shady Deals, Oswald's Nine Lives, The Chao Chao Sightings, Echoes in the Glacier, The Whisperwood Watcher, Mau Mau's Diet), the polish of the 6 old chains, daily village boards and village reputation. I will build the named quests next, a few per wake-up, with rewards the same size as existing side quests. Daily boards and reputation overlap with parts 13 and 25 of your new ideas, so they wait for your "go".
  103. "Room cap 111": I cannot find what this means in numbers. Today a castle room can grow to level 12 (the castle level). Should rooms be able to go to level 111? Then I need: does the castle level also go to 111, what each level costs (keep the same formula?), and whether each level keeps giving the same bonus (for example the Trophy Hall gives +10% snowflakes per level, which would be +1,110% at 111).
- 22y · D5a: the first of your named side quests is in: "Minccino's Lanterns" at the Driveway Shrine (opens after the shrine chapter). A new minor villager, Candlemaker Brisa, gives it. Minccino appears for one moment, says thank you and one line for Mau Mau, and is gone. Nobody asks how he died and nothing answers it. Reward: 60 Frost Crystals, like other small side quests.
  104. Is that the right tone for Minccino, and is it OK that he speaks one line in a side quest ("Tell Mau Mau to eat something")? If you would rather he stay silent, I change it to a look.
  105. "Maya's Map" in your list "rewards a map upgrade". I gave it the normal side-quest reward for now, because a map upgrade changes the map screens and you did not say what it should do. What should the upgrade be (for example: show chests on the map, show hidden spots, a bigger minimap)?
- 22z · D5b: two more of your named side quests: "Nell's Bakery Rush" (Frostpine Village; Nell's delivery boy asks, Nell stays at her bakery) and "The Snowman Who Moved" (Aurora Fields; the answer is a family of snow hares who use him as a door). 3 of 15 named quests done.
- 23a · D5b: two more named side quests: "Bau Bau's Royal Portrait" (the rise north of Camp Cocoa; only after Bau Bau is back on his throne; he is quoted, he does not move) and "Leo's Lost Sled" (Howling Pass; a Pass Warden asks for Leo, and nothing is said about where Leo is from). 5 of 15 named quests done.
- 23c · D5b: two more named side quests: "The Frozen Letters" (Glimmer Lake; gentle and sad, with a choice at the end) and "Maya's Map" (Frostpine Forest; a surveyor asks for Maya, nothing is said about where she is from). 7 of 15 named quests done.
- 23d · D5b: two more named side quests: "Oswald's Nine Lives" (Frostpine Village; only after Cat Gone Missing is finished and Oswald is home) and "Mau Mau's Diet" (south gate of Camp Cocoa; only after Mau Mau is free; he is quoted through notes and stays at his post). 9 of 15 named quests done.
