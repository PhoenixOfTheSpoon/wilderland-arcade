# Dogmageddon roadmap (was Tailspin Battery; queue for the scheduled "Lizard game builder" runs)

Read specs/lizard-game.md (decisions, what is built) and specs/lizard-brief-dec15.md (Jonah's brief; its RULES always apply) first.
LOCK: this game shares ONE lock with Cog Hollow: the `IN PROGRESS: ... since <UTC time>` line in specs/cog-roadmap.md. If that line exists and is under
100 minutes old, stop and change nothing. Otherwise add `IN PROGRESS: lizard <stage> since <UTC time>` there, push it, and remove it when you finish.

## Jonah's feedback so far (Dec 15), all still in force
- Each level gives a LIMITED number of each lizard kind (a bag); the player chooses the order. No free picking.
- "We need more variety and new levels": new tower shapes, new houses, new materials, new kinds of dog, moving and special parts.
- "Some stuff is so overpowered" (Explode, Gravity Swap: both toned down in 34u / 34v; never let one lizard clear a whole map).
- "Complaint about complexity": few buttons on screen, few lizard buttons, a clear card for every new thing.
- "Cannon power is sad": raised to 8 + 13 x power in 34v; check it feels strong.
- Controls he asked for: arrow keys move the camera; the cannon itself slides left / right (A / D, Move buttons); the barrel tilts with power.
- Nothing may float: anything that loses its support falls (34p).
- The aim dots must match the real flight (Jonah, Dec 15 16:15: "cannon dots are inaccurate"; fixed by the builder chat in lizard.js aimCannon without a build label, to stay out of the scheduled run's way: the dots now use the next lizard's own speed and take the physics' own 1/60 s steps with its drag). Keep them matching whenever speed, drag, gravity or the launch point changes. Check: dev-tests/lizard-dots.js.
- ONE-SHOT AND THREE STARS (Jonah, Dec 15 16:11: "make sure every single level it is possible to get a one shot but its incredibly hard and make sure
  every level you can get 3 stars in some way"). This OVERRIDES the older line in L6 that said no level should be winnable with one lizard. For EVERY
  level, boss levels included as far as the boss rules allow:
  (a) a ONE-SHOT WIN must exist: one lizard from the level's own bag, fired once, sends every dog home. It must be INCREDIBLY HARD: only a narrow
      window of cannon position, turn, power (and tap moment) does it. Aim for a window that a search finds in well under 2% of tries; an ordinary
      first shot must NOT do it. If a level has no one-shot, change the level (a weak point, a barrel, a domino line of pieces) until one exists.
  (b) THREE STARS must be reachable with the level's bag by a player who does NOT find the one-shot: check the star rule (lizards left over) against
      the bag size and fix the bag or the level where three stars cannot be had.
  Prove both with the search in dev-tests (lizard-win.js or a new lizard-oneshot.js): for each level record in specs/lizard-game.md one winning
  one-shot (cannon position, turn, power, kind, tap time), how many tries in how many found it, and a three-star line. Keep these as a test so a
  later level change cannot quietly break them. Tell Jonah which levels had to be changed.

## Jonah, Dec 16 (OVERRIDES older lines where they clash)
- The game is called DOGMAGEDDON (renamed in 35k). Never show "Tailspin Battery" to players.
- Only five lizards: Normal, Split, Explode, Dot (key 'small', now as big as Normal and the fastest) and Huge. NO boss dogs. Never add lizard kinds
  or bosses back without asking him. (Their old code is still in lizard.js, unused; dev-tests/lizard7.js is retired.)
- "levels are much boring and lame": he wants BIGGER, TALLER FORTS that collapse in chains; EVERY LEVEL DIFFERENT (each with its own trick, not the
  same towers moved around); FEWER, BETTER levels (about 25 hand-made, 5 worlds of 5); MORE MOVING THINGS (swinging weights, rolling barrels, things
  that topple each other); MORE DOGS per level (dogs never fight back).
- "graphics suck": all four: ground and sky (a background for each world), blocks and materials (wood grain, stone, glass, metal), dogs and lizards
  (faces, ears, tails, not plain shapes), effects (breaks, dust, explosions, lighting). Low-detail mode keeps a simple, smooth look for Chromebooks.
  House style for anything drawn: bold even dark outlines where it fits, flat muted warm colours. No copied art, nothing that looks like Angry Birds.
- The one-shot rule (Dec 15) still stands but comes AFTER the new levels exist: do not spend a run on one-shots until stage D5 is done.

## Jonah, Dec 17 13:15-13:28 (OVERRIDES older lines)
- NO LONE DOGS: "get rid of stupid random dogs standing off to the side". Never add a dog on open ground away from the fort to stop a one-shot; put
  it IN, ON or UNDER a piece of the fort (or behind a wall that is part of it). 36j removed ten such dogs (1.1 moved under a back table; 1.4, 2.2,
  2.5, 3.1, 3.2, 3.4, 4.1-old, 4.2, 5.3 removed).
- NO OVERLAPS: a piece or dog must never start inside another (dev-tests/lizard-fix36i.js checks every level). 36j moved 1.3 front tables to z +-1.25,
  3.1 second pyramid to z 3.4, 4.2 weights to 4.6 high, 5.5 dominoes to z -3.1.
- STRAIGHT FIRE (36j): sv.flat, the Arc / Straight button; pitchOf(). Same power as arc (Jonah).
- Barrels: any barrel in a blast goes off 0.15 s later (q.fuse), so lines chain.
- Jonah also said "upgrades are boring and getting coins are slow": NOT built, the builder chat asks him first.
- RE-CHECK THE ONE-SHOTS after 36j: DONE in 36o for the covered levels (1.1, 1.3, 1.4, 2.2, 3.2, 3.4 pass unchanged; 3.1 got a dog on an ice block behind its table). 2.5, 4.2, 5.3, 5.5 are not covered yet: measure them fresh when their turn comes.

## Jonah, Dec 18 evening (37n, builder chat): UPGRADES, ROUND TWO (this settles the Dec 17 "upgrades are boring and getting coins are slow" line)
- Asked first; he picked ALL of: new upgrades that change play, 5 times the coins, more levels for each upgrade, a better upgrade screen; and all four ideas.
- COINX = 5 on every win's pay (after 36n's about 4x). Prices of the old levels unchanged.
- Tops: Cannon power, Aim guide, Reload, Lucky Dogs 5; Bigger Blasts 4; Bigger bag 3 (unchanged: more would be overpowered); each lizard kind 5.
- New, on the Tricks page: Bouncy lizards (bounce, 3 levels), Second chance (again, 1 level), Trick shots (trick, 3 levels: One lizard, Two dogs with one lizard, Barrel chain = 3 barrels from one lizard, Long flight = 2.5 s in the air; 100 / 200 / 300 coins a trick).
- Looks page (sv.looks = {own, cannon, trail}): five cannon paints, four trails. Looks only.
- The screen is ONE right-hand panel with four pages (S.upTab). Tests: dev-tests/lizard6.js (old checks, updated), lizard16.js (new), lizard-econ36n.js (5x).
- ONE-SHOT AND THREE-STAR TUNING IS MEASURED WITH NO UPGRADES (a fresh save), as before. Bouncy lizards and level 4 to 5 power make levels easier for a player who has them: that is what upgrades are for; do not retune levels against them without asking Jonah.

## Jonah, Dec 18 (37e, builder chat): PAINTED MATERIAL TEXTURES
- Jonah made nine textures (wood, stone, brick, metal, glass, ice, straw, rubber, barrel). They are art/dog/*.webp (256 px, about 40 KB together) and
  REPLACE the drawn 35n textures whenever they load; the drawn ones stay in lizard.js as the fallback. Code: IMG / IMGF / skin() / boxUV() / loadArt()
  in lizard.js; test dev-tests/lizard15.js. LOOK ONLY. Do not swap, recolour or redraw these pictures without asking him.
- A box shows its picture at one size whatever its shape (2 world units a copy; straw 1.6; a barrel shows the whole picture once a face). A NEW
  material needs a line in IMGF (and IMGC, its average colour) and a picture; a new piece SHAPE that is not a box keeps its flat colour.
- No level uses 'rubber' today, so its picture is loaded but not seen. Glass keeps its teal tint over the picture.

## Queue (one stage per build; each with tests in dev-tests/lizard*.js, all levels must pass the "stands for 8 s untouched" test)
QUEUE EMPTY (scheduled builder, Dec 20 00:57 UTC; checked again Dec 20 01:57, 02:57, 03:57, 04:57, 05:57, 06:57, 07:57, 08:57, 09:57, 10:57, 11:57, 12:57, 13:57, 14:57, 15:57, 16:57, 17:57, 18:57, 19:57, 20:57, 21:57, 22:57, 23:57 and Dec 21 00:57, 01:57, 02:57, 03:57, 04:57, 05:57, 06:57, 07:57, 08:57, 09:57, 10:57, 11:57, 12:57, 13:57, 14:57, 15:57, 16:57, 17:57, 18:57, 19:57, 20:57, 21:57, 22:57, 23:57 and Dec 22 00:57, 01:57, 02:57, 03:57, 04:57, 05:57, 06:57, 07:57, 08:57, 09:57, 10:57, 11:57, 12:57, 13:57, 14:57, 15:57, 16:57, 17:57, 18:57, 19:57, 20:57, 21:57, 22:57, 23:57 and Dec 23 00:57, 01:57, 02:57, 03:57, 04:57, 05:57, 06:57, 07:57, 08:57, 09:57, 10:57, 11:57, 12:57, 13:57, 14:57, 15:57, 16:57, 17:57, 18:57, 19:57, 20:57, 21:57, 22:57, 23:57 and Dec 24 00:57, 01:57 UTC): every stage below is shipped and under Done; this run found nothing to build and changed no game code. Jonah: add new stages here, or delete the scheduled task.
Order: D0 is DONE (35p: shipped D1 to D5 and G1 to G4 together). D0b done (35u, 35v). Next: the one-shots for the new levels. D1 to G4 below are kept for what they asked; all are shipped. Read origin's build label first: other chats push too.
NEXT (first now): the one-shots for the new levels (Jonah's Dec 15 rule, see above; dev-tests/lizard-oneshot.js and lizard10.js need the new level ids first).
    PART 1 DONE (35w): 1.1 and 1.2. PART 2 DONE (35x): 1.3. PART 3 DONE (35y): 1.4. PART 4 DONE (35z): 2.2. PART 5 DONE (36a): 2.4. PART 6 DONE (36b): 2.3. PART 7 DONE (36c): 2.1. PART 8 DONE (36d): 3.2 (see Done). PART 9 DONE (36e): 3.1. PART 10 DONE (36f): 3.3. PART 11 DONE (36g): 3.4. PART 12 DONE (36h): 3.5. PART 13 DONE (36i): 4.1. PART 14 DONE (36p): 4.2. PART 15 DONE (36r): 4.3 (no change needed). PART 16 DONE (36s): 4.4 (no change needed).
    PART 18 DONE (36u): 5.1. PART 19 DONE (36v): 5.3. PART 20 DONE (36w): 5.2. PART 21 DONE (36x): 5.4. PART 22 DONE (36y): 1.5. PART 23 DONE (36z): 2.5. PART 24 DONE (37a): 5.5. THE ONE-SHOTS STAGE IS DONE: all 25 levels are covered by dev-tests/lizard14.js.
    Run Dec 18 04:35 lesson (5.5, DONE in 37a): back table nearer (x 21.6) + the holdout dogs moved onto pieces (hat off, the big dog onto the table's first floor) gave best 2 left, a grid 2 of 315. A win found in a pset/set variant page moved a little in the real level (0.9 / -0.03 / 0.47 lost there; 0.75 / -0.01 / 0.48 won): always re-grid the REAL level before writing the line. A background tool started in the same shell call as a `timeout` test was killed with it: start long tools with nohup setsid.
    Run Dec 18 03:59 lesson (2.5, DONE in 36z): the old V9 layout done IN PLACE (scratch tool: 'pset' / 'set' keep the real piece order) replayed in the real level at once (5 of 315 grid). The removed tiny dog had been what stopped PLAIN wins: without it a plain Huge won 2 of 1,254. A hard hat on the right dog (the +z upper-room dog, the one the one-shot clears late) killed the plain wins and kept 1 of 315. Plain checks are noisy (a page's history changes them): judge a variant only by the full lizard-vtry.js plain grid. lizard14.js 9 took about 7 minutes (its search was quick with 6 dogs).
    Run Dec 18 03:14 lesson (1.5, DONE in 36y): 1.5 is built like 4.5, so 4.5's fix was the start (rooms closer, big dog on the wall top); what made it was moving the two ground-room dogs ONTO THE TOWER (top and first floor), which the good Huge shots already clear: best 1 left, then a 315 grid 7 wins. The old 3-star line stopped winning: lizard-fsearch2.js 4 full gave a new one that replays. About 25 minutes.
    5.5 GRAND FINALE baseline (200 aimed, seed 1, this run): best leaves 4 dogs (6 of 200), nearly always dogs 5 (hat dog in the +z upper room) and 7 (the big dog under the back table) with 3 / 6 (the +z room roof, the back table top): the +z rooms and the back table hold out. IDEA: the trick that worked in 1.5 and 4.5 (move holdout dogs onto the part the good shots already clear).
    Run Dec 18 02:59 lesson (5.4, DONE in 36x): the room dogs held out; the room moved BEHIND the two glass towers (x 20.2) and the towers pulled in to z -+1.4 gave best 1 left at once, and the 315 grids found 5 to 6 wins that replayed in the real level. About 12 minutes; lizard14.js 23 took 4.5 minutes.
    Run Dec 18 02:32 lesson (5.2, DONE in 36w): rows closer (z 0 / -1.3) and the back table nearer gave best 1 left (always the dog on the second row's
    first pin); moving that dog along its row to the fifth pin gave 1 win of 315, which replayed in the real level at once. About 10 minutes, lizard14.js 21 about 3.
    5.2 DOMINOES baseline (run of Dec 18 02:19; 200 aimed, seed 1, lizard-left.js 21): best leaves 3 dogs (1 of 200: normal 0.25 / -0.03 / 0.42 leaves 3, 4, 6);
    the two domino rows (z 0 and z -2.6) split the shots (4-left shots leave one whole row: 0 1 2 or 3 4 5) and dog 6 on the back table (23, 0). IDEA: the
    rows closer (z -+0.7, like 5.3's seesaws), dog 6's table nearer the rows' ends.
    Run Dec 18 02:19 lesson (5.3, DONE in 36v): the holdouts were two dogs on low seesaws at the sides near the cannon; arcing shots fly OVER them.
    Moving them sideways (z -+1.3) changed nothing; moving them FORWARD to just in front of the tables (x 15.2, z -+0.7) gave best 1 left, then grids won. About 25 minutes. (1.5 and 2.5 each took a whole run without finishing, see below; the others first is fine).
    Run Dec 18 01:58 lesson (5.1, DONE in 36u): the 23:57 notes were right; the 4-shot fine-search line did NOT replay in lizard13.js (it had no waits:
    5.1 has a swinging weight, so the search also tries waits of 0 / .9 / 1.8 / 2.7 s before a shot and the line must keep them). search(20) gave a
    2-shot line with a 1.8 s wait that replays exactly. lizard14.js 20 took about 17 minutes beside one other tool.
    (OLD) 5.1 WRECKING BALL, measured in the run of Dec 17 23:57 (NOT finished, no game code shipped). Dogs by index: 0 glass-table top (17.4, 0), 1 its lower
    floor, 2 under it, 3 / 4 on the -z / +z straw-room roofs (4 hard hat). As it is: 0 of 200 aimed, plain grid 0 of 247, BUT a NEAR-PLAIN middle Normal
    wins: grid round normal 0 / 0 / 0.42 (r=.2,.05,.02,.01,.03,.01) 36 of 315 (cannon -0.2 to 0.2, turn -0.02 to 0.02, power .40 to .45; the plain grid
    misses it only because its powers step .28, .32 ... .44). Too easy. Variants (var=, same grid + 200 aimed): hard hat on dog 0: 51 of 315, worse;
    a SIXTH DOG INSIDE THE -z STRAW ROOM (dogIn(20.4, -2.2, 0), appended last): grid 2 of 315 (normal -0.15 / 0.01 / 0.42 and 0.1 / 0.01 / 0.42),
    0 of 300 aimed, plain 0 of 247. On a FRESH page only -0.15 / 0.01 / 0.42 replays (3 stars); 0.1 / 0.01 / 0.42 leaves the new dog.
    lizard14.js 20 with that dog and line ["normal",-0.15,0.01,0.42,-1]: run 1 (line 0.1, did not replay) checks 2 and 3 PASSED (search won with 3 stars
    in 2); run 2 (line -0.15): line replays, 0 of 300 aimed, plain grid 0 of 247, but the search did NOT win with 3 stars (coarse search lost; fine
    search won in 4 shots, 2 stars: normal 0 .44, -0.5 .36, 3 .44, -2.5 .28). So PAR 2 is too tight with the room dog: set PAR '5.1' to 4 (need3 then
    2 of 6, a win in 4 shots), rewrite 5.1's line in dev-tests/lizard-dlines.json (lizard-fsearch2.js 20 and 20 full both FAILED to win in 6 with the room dog:
    use the fine-search line above and check it with lizard13.js 5.1), then lizard14.js 20 ALONE. lizard14.js 20 took 5 min in run 1 but 31 min in run 2
    (its fine-search fallback is slow on 6 dogs): start it early, run nothing beside it. lizard2.js / fix36i / lizard3.js NOT run with the room dog.
    Run 22:57 lesson (4.5, DONE in 36t): two holdouts (the -z ground-room dog 0 and the dog under the straw table, 5) split the near-wins; a weak
    front-inner post in the -z ground room (more 1-left shots, no win) and dog 0 moved ON TOP of the hanging weight's frame beam (20.8, 5.75, 0) gave 2 wins in
    a 315 grid round huge 0.05 / 0.05 / 0.45; both replayed at once on a FRESH page in the real level (scratch replay = lizard14.js step 1). Variants made
    with set / pset in place replay; check a candidate on a fresh page before the slow lizard14.js.
    (OLD) 4.5 FARMYARD FORTRESS, measured in the run of Dec 17 22:17 (NOT finished, no game code shipped). Dogs by index: 0 / 1 ground-floor rooms (16.6, -+1.5),
    2 / 3 upper rooms (3 hard hat), 4 on the straw table (20.8, 0), 5 under it (hanging weight above), 6 the 'w' dog on the ground at (14.4, 0) between the
    brick wall (x 13) and the rooms. Baseline 200 aimed (seed 1): best leaves 2 (huge 0 / -0.03 / 0.44 leaves 5, 6). Grids of 315 round huge 0 / -0.03 / 0.44 and
    0.05 / 0.01 / 0.47: best 1 left, ALWAYS dog 6. Variants (200 aimed, 'set' in place): dog 6 at (15, 0.4, 0) best 3 left; dog 6 ON THE WALL TOP (13, 2.2, 0):
    best 3 aimed, but a 315 grid round huge 0.05 / 0.01 / 0.47 found 1 WIN (huge 0.2 / 0.05 / 0.44) and 10 leave 1 (dogs 0, 1 or 5). With that in lizard.js:
    lizard2.js PASS (stands 8 s), lizard-fix36i.js PASS (no overlap), lizard3.js PASS, screenshot fine; lizard14.js 19 (about 25 minutes!): the line did NOT replay
    and the 1,500-try fallback found none (FAIL), 0 of 300 aimed, search 2+ shots with 3 stars PASS, plain 0 of 1,729. Taken out again (the run passed 45 minutes).
    NEXT: keep dog 6 on the wall top, grid round huge 0.2 / 0.05 / 0.44 in the REAL level (r=.2,.05,.04,.02,.03,.01) to find a less knife-edge win, check it on a
    fresh page, then lizard14.js 19 ALONE early in the run (it is slow: bag 9, 7 dogs).
    Run 21:58 lesson (4.3, DONE in 36r): check first whether the level ALREADY has a one-shot: 200 aimed gave best 1 left, a 315 grid round it 3 wins, then the line went straight into lizard-oneshots2.json and lizard14.js 17 passed (6 minutes). No level change.
    Run 21:30 lesson (4.2, DONE in 36p): measured fresh after 36j (best 2 left: hat dog under the brick table + room dog); the room against the table (x 20.75) with its dog on the roof plate and the hat taken off gave best 1 left, then two 315 grids found 6 and 16 wins. About 10 minutes.
    (OLD) 4.2 HANGING WEIGHTS, measured in the run of Dec 17 20:36 (NOT finished, no game code changed; MEASURED BEFORE 36j, which removed the tiny dog 5 and raised
    the weights to 4.6, and Jonah's Dec 17 'no lone dogs' rule now forbids a ground dog off to the side: measure again first). Dogs by index: 0 on the straw table (15, 0), 1 under it,
    2 on the brick table (19, 0), 3 under it (hard hat), 4 in the brick room (22.2, 0; brick posts, wood plate), 5 the tiny dog at (17, 2.6). Pieces: 0-3 hang(15),
    4-6 tbl(15), 7-10 hang(19), 11-13 tbl(19), 14-18 the room. Baseline 200 aimed (seed 1): best leaves 2 (4 of 200), always dogs 4 and 5. Variants (200 aimed
    each): tiny dog on the room's plate (22.2, 2.2): best 2 (4 + 5, or 3 + 4, or 1 + 3); tiny dog at (17, 1.2): best 2 (4 + 5); room posts wood + dog 3 without
    the hat + tiny on the room: best 2 (26 of 200; 4 + 5 nearly always); room at x 21.2 (brick) + tiny on it: best 1 left (normal 0.55 / -0.1 / 0.47 leaves dog 4).
    The back room is the holdout: no shot reaches dog 4. NEXT: from the x 21.2 variant, a 315 grid round normal 0.55 / -0.1 / 0.47; or the room at x 20.6 against
    the brick table; or dog 4 moved onto the room's plate too (both room dogs on top, like 4.1's roof dog).
    Run 19:57 lesson (4.1, DONE in 36i): side houses pulled in (x 14.8, z -+1.4) still left one side dog every time; putting ONE holdout dog on its house's ROOF gave
    best 1 left, then a 315 grid found wins (both side dogs on roofs: 11 of 315, too easy). A dog placed on a roof() top must start at y 2.85 (top of the
    lower roof tier): 3.25 sinks 0.41 and fails lizard2.js, and the move changed the physics enough that the first recorded line stopped winning: re-grid the
    REAL level after any height fix, then run lizard14.js. About 35 minutes.
    Run 15:46 lesson (3.2): a level that ALREADY wins too easily (3.2: 16 of 175 grid, plain Split) is the quick kind: one plain dog on the ground 2.6 to the side of
    the back table, then grid round the old winner (3 of 175). Check stars with lizard14.js: the search needed 3 shots, so par went 2 -> 3. In a var= run, do NOT edit
    lizard.js while the tool is opening the page (it loads lizard.js from disk: the var dog was then added twice). 3.1 Ice Steps baseline (200 aimed, seed 1): best
    leaves 2 dogs (8 of 200), nearly always dogs 0 and 1, the side-pyramid tops at z -+2.2 (IDEA: side pyramids nearer, z -+1.6, like 1.3).
    Run 18:57 lesson (3.5, DONE in 36h): when two side rooms cannot come closer (their plates would overlap the middle table), move them BEHIND the
    table side by side (x 19.8, z -+1.4): 200 aimed best 1 left at once, then a 315 grid found 1 win that replayed in the real level (pset/set variant).
    The kept test (lizard14.js 14) is slow on 3.5 (bag 7, 8 dogs): about 14 minutes alone; run it alone, in the background, early.
    (OLD) 3.5 THE SNOW CASTLE, measured in the run of Dec 17 18:24 (NOT finished, no game code changed). Dogs by index: 0 on the 3-storey middle table's top,
    1 on its lower floor, 2 under it, 3 / 4 the z -3.2 rooms (ground, upper), 5 / 6 the z +3.2 rooms (5 has the hard hat), 7 the tiny dog at (14, 0) behind
    the ice wall. Baseline 200 aimed (seed 1): best leaves 4 dogs (3 of 200; the far rooms nearly always hold out). PLAIN GRID as it is: NOT measured (the tool's page closed
    mid-run). VARIANT rooms at z -+2 (were -+3.2; edited in lizard.js on disk only while the tool opened the page, then put back):
    best 3 left (4 of 200), holdouts the rooms and dog 7. Same with dog 7 moved to (15.6, 0): best 2 left (huge 0.55 / -0.06 / 0.44 leaves 5, 6);
    to (19.6, 0) behind the table: best 2 left (2 of 200: huge 0.35 / -0.01 / 0.49 leaves 3, 5; split 1.6 / -0.04 / 0.43 tapped 0.5 leaves 5, 6).
    So it is the SLOW kind: the two rooms still split the good shots. IDEAS not tried: rooms at z -+1.6 (just clear of the table's legs) with dog 7 at
    (19.6, 0); the hard hat off dog 5; a fine grid round huge 0.35 / -0.01 / 0.49 in the (19.6, 0) variant. Then lizard14.js (and check search(i) and
    search(i, true) for 3 stars, par 6, bag nsenhmn).
    Run 17:57 lesson (3.4, DONE in 36g): the notes' next step worked (grid of 315 round the old near-plain winner with a sixth side dog: (18.2, 2.6) 3 wins,
    (21.4, 1.8) 1 win; both 0 of 300 aimed and 0 of 304 plain). But lizard14.js's coarse search (powers by .08) LOST with (18.2, 2.6); the search with powers by
    .04 won in 3 (3 stars), so lizard14.js now falls back to the finer search. Check the search (search(i) and search(i, true)) on a candidate BEFORE the kept test.
    (OLD) 3.4 ICICLE HALL, measured in the run of Dec 17 17:41 (NOT finished, no game code changed). It is the QUICK KIND: it already has a one-shot that
    is nearly plain: a 315 grid round huge 0.2 / -0.01 / 0.51 gave 5 wins, all huge, cannon 0 to 0.15, turn -+0.01, power 0.48 (39 more leave 1 dog,
    dog 0). Baseline 200 aimed (seed 1): best leaves 1 (huge -0.5 / -0.04 / 0.22 leaves dog 2). A sixth plain dog on the ground at (18.2, 2.6),
    (21.4, 1.8), (16.8, -2.6) or (21, -2.4) gave 0 of 300 aimed each (vtry). NEXT: a fine grid round huge 0.1 / 0 / 0.48 for (21.4, 1.8) and
    (18.2, 2.6) with the DEFAULT r (315 shots; r=.3,.05,.08,.02 made 819 shots and ran past 8 minutes, stopped), then the plain checks
    (vtry and lizard12.js) and lizard14.js 13.
    Run 17:29 lesson (3.3, DONE in 36f): 'pull the two sides together' worked first try (tables z -+2.6 -> -+1.3, pyramid 21.8 -> 20.6): 200 aimed
    best 1 left, then a 315 grid round a 1-left shot found 1 win. Variants made with "pset" / "set" (pieces and dogs replaced IN PLACE, same order as
    the real level) replayed in the real level at once. About 10 minutes.
    Run 16:57 lesson (3.1, DONE in 36e): the notes' first untried idea worked (one side pyramid moved INTO the middle line, the other side dog onto the
    table's lower floor): 3 of 300 aimed in the real level, but a plain straight Normal won; then a sixth dog behind the table, 0.9 to the side, kept 6 of 315
    in a grid. lizard12.js's plain check (cannon 0, six powers incl. .46) catches plain wins vtry's .04 power steps miss: run lizard12.js early. 3.1 still
    has about 1 plain win in 300 (cannon -0.5, power .48); four placements of the sixth dog all gave the same. 3.3 Frozen Bridge baseline (200 aimed,
    seed 1): best leaves 3 dogs (5 of 200, normal 0.15 / -0.03 / 0.29 and similar low shots), always dogs 3, 4, 5 (the two glass-table tops at z -+2.6
    and the back pyramid top): the low shots clear the bridge and nothing behind it.
    (OLD) 3.1 measured further in the run of Dec 17 16:14 (NOT finished, no game code changed for it). Dogs by index: 0 / 1 side-pyramid tops (13, -+2.2), 2 middle
    pyramid top (16.6, 0), 3 on the two-storey ice table (19.8, 0), 4 under it. Pieces: 0-5 pyramid z -2.2, 6-11 pyramid z +2.2, 12-17 middle pyramid, 18-23 table.
    200 aimed each (seed 1, lizard-left.js), best result always 2 dogs left: side pyramids at z -+1.7 (6 to 7 shots leave 2); same at x 14; z -+1.7 without the
    top block, dogs one row lower (2.42); z -+2.2 the same way; dogs 0 / 1 moved to the ground at (17.8, -+1.3) or (18.6, -+2.2). The SAME shots (normal 0.8 /
    -0.02 / 0.47, -1.25 / 0.1 / 0.4, 0.9 / -0.06 / 0.48, -0.6 / 0.07 / 0.49) leave dogs 0 and 1 in every variant, wherever they stand: those shots clear the
    middle line (2, 3, 4) and nothing beside it. A Normal-only bag (nnnnn) has no wide hit. IDEAS not tried: one side pyramid moved INTO the middle line (in
    front of the middle one, z 0, x 13) with the other dog on the table's lower floor; a Split or Explode in the bag (nnnsn) so a wide shot exists; dogs 0 / 1
    on the table's lower floor ends (19.8, 2.25, -+0.8).
    2.5 JUNK KING'S YARD, measured in the run of Dec 17 14:01 (NOT finished, no game code changed for it). Dogs by index: 0 / 1 ground-floor rooms
    (15, -+2.2), 2 / 3 upper rooms, 4 on the pyramid top (19.4, 0), 5 behind the stone wall (23, 0), 6 the tiny dog at (17.4, 2.6). Baseline 200 aimed
    (seed 1, lizard-left.js): best leaves 5 dogs. VARIANT V9 (in a var= page) WON: rooms at x 16, z -+1.35 (room dogs with them), dog 1 on the roof of
    the +z upper room (16, 4.0, 1.35), dog 5 on the stone wall's top (21.8, 2.2, 0.6), tiny dog at (17.4, -0.95): 1 of 200 aimed (huge -0.05 / -0.05 /
    0.44), 1 of 175 grid, PLAIN GRID 0 of 1,368 (vtry). Steps on the way (each 200 aimed): rooms z -+1.35 alone best 3 left; + dog 5 on the wall top
    (z 0) best 2; wall dog at z 0.6 best 1 (dog 1); a weak leg in the +z ground room changed nothing; dog 1 on the +z upper roof best 1 (tiny dog);
    tiny dog to z -0.95 won. Its stands-8-s test (lizard2.js) PASSED with it in lizard.js.
    BUT IN THE REAL LEVEL (written into lizard.js; the var= page appends the rooms at the END of the piece list, the real level has them first, and
    piece order changes the physics) the V9 shot did not replay: 300 aimed best 3 left; a fine grid of 325 round huge -0.05 / -0.05 / 0.44 (cannon
    +-0.3 by .05) found 2 wins (huge -0.35 / 0.03 / 0.48 and 0.15 / -0.05 / 0.44), but neither replayed in lizard14.js on a fresh page (twice; nor did
    its 1,500-try fallback). So the change was taken out again. NEXT: put V9 into lizard.js FIRST and search the real level (aimed + grid, then check
    the winner on a fresh page with `lizard14.js 9` before trusting it); look for a less knife-edge win (a barrel beside the tiny dog or the wall dog).
    WITH V9, three stars were still there: lizard-fsearch2.js 9 full won in 4 shots, 3 stars (normal -1.5 .46, normal 1.5 .38, split 0 .3, explode
    -1.5 .3; lizard13.js replayed it with the last power +.02). The plain fsearch2 (not full) needed 6 shots (2 stars).
    THE KEPT TEST IS TOO SLOW FOR 2.5: lizard14.js's greedy search() ran 15+ minutes on it (bag of 10, 7 dogs) and was stopped. A tried fix (not kept,
    as the stage did not ship): a BIG list in lizard14.js (['2.5']) that skips search() and fails instead when any shot of the plain grid wins (2.5:
    0 of 1,254), with three stars proven by lizard13.js / lizard-dlines.json (whose 2.5 line must be rewritten when 2.5 changes). With it lizard14.js 9
    took about 7 minutes. Run lizard.js ALONE: it failed twice on 1.1 (untouched) while a long tool ran beside it.
    Run 12:57 lesson (2.4): it HAD a one-shot already (fine grid round the aimed run's best 1-left shots) plus a PLAIN low Explode win (cannon 0,
    power .28); a dog BEHIND the wall at (21.8, 0) killed the plain win and kept the Huge one-shot. Side dogs 3 away were never reached at all.
    2.3 Chain Blast baseline (200 aimed, seed 1): best leaves 3 dogs (2 of 200: normal 2.75 / 0.01 / 0.39 leaves dogs 0, 2, 5); a 315-shot grid
    round it: 3 left at best (96 of 315), always 0, 2, 5 (dog 0 on the table at (14, -2.2), dog 2 on the upper table at (18, -2.2), dog 5 the
    hard-hat dog under it). The z -2.2 side is never reached by the shots that clear z +2.2. DONE in 36b: tables at z -+1, the hat dog plain
    (z -+1.4 was not enough; with the hat kept the hat dog always held out). Pattern so far: pull the two sides together, then soften the last holdout.
    Run 11:57 lesson (2.2): NEW DEV TOOL dev-tests/lizard-left.js (the 'dogs left' tool, kept now: aimed shots or a fine grid, names the dogs left,
    takes level variants with var='{...}'). 2.2 as it was HAD a one-shot (14 of 315 in a fine grid round huge 1.35 / -0.04 / 0.48) but a PLAIN
    Huge won it (cannon 0, -0.5 or 1, turn 0, power .48 / .52: 3 of 494 plain shots). An extra side dog fixed that: (18.5, 3.2), (21, 2) and
    (20.8, 0) all gave 0 plain wins and 1 to 2 one-shots in a 175-shot grid (cannon +-0.3 by .1, turn +-0.08 by .04, power +-0.04 by .02); (18, -3)
    gave none. A hard hat on a top dog or the hat dog at 19.9 kept the one-shot too (5 to 6 of 175) but was not plain-checked. About 25 minutes.
    2.1 Powder Room baseline (200 aimed, seed 1): best shot leaves 3 dogs (9 of 200), always dog 4 (the ground dog at (19, 0) under the metal
    table) plus two others (room dogs or the metal-table top dog). IDEAS: the metal table and its dogs nearer the rooms (x 17.5), or the barrel at (19, 2.3) beside dog 4.
    2.1 measured further in the same run (NOT finished, no game code changed for it). Dogs by index: 0 ground-floor room z +1.5, 1 upper room z -1.5,
    2 upper room z +1.5, 3 on the metal table (19, 0), 4 under it. Pieces by index: 0-4 room (15, -1.5) ground floor, 5 its barrel, 6-10 room +1.5
    ground, 11-15 room -1.5 upper, 16-20 room +1.5 upper, 21-23 the metal table, 24 the barrel at (19, 2.3). 200 aimed each (seed 1, dev-tests/lizard-left.js):
    barrel 24 moved to (18.1, 0), in front of dog 4: best leaves 1 dog (dog 1) and several leave 2; barrel at (19.9, 0): best 2; barrel at (19, 1.45):
    best 3; metal table, its dogs and barrel 24 moved to x 17.5: best 3. With the barrel at (18.1, 0), fine grid of 175 round normal 0.55 / 0.07 / 0.35
    (cannon +-0.3 by .1, turn +-0.08 by .04, power +-0.04 by .02): 6 shots leave only dog 1, none win; those shots never reach the z -1.5 side (dog 1
    moved onto that room's roof, or a weak post under it, gave the very same numbers). IDEAS not tried: the barrel at (18.1, 0) AND the two room stacks
    closer (z -+1.1) so the shot that clears the +1.5 side also shakes the -1.5 side; or dog 1 moved to the +1.5 side (on that room's roof).
    Run 10:57 lesson (1.4): the scratch 'dogs left' tool (count and name the dogs left after each aimed shot; then a fine grid of 315 shots,
    cannon +-0.2 by .05, turn +-0.04 by .02, power +-0.03 by .01, round a 1-left shot) found it in two rounds: the holdouts were the side-table dogs,
    so the tables were brought in front of the keep's corners (x 14.5, z +-1.8). Writing the fine grid's winner straight into lizard-oneshots2.json
    and running `lizard14.js <index>` replayed it at once (no 3,000-try `write` needed). About 25 minutes for one level, tests included.
    1.5 THE BIG FORT, measured in the run of Dec 17 10:57 (NOT finished, no game code changed for it). Dogs by index: 0 / 1 ground-floor rooms
    (17, -+2), 2 / 3 upper rooms (3 has the hard hat), 4 on top of the 3-storey tower (20.6, 0), 5 on the ground under it, 6 the 'w' dog at (15, 0).
    Baseline 200 aimed (seed 1): best shot leaves 3 dogs (2 of 200), e.g. huge 0.95 / -0.03 / 0.56 leaves 0, 2, 6. Fine grid of 315 round it: 3 left
    at best (18 of 315), always 0 or 1 + 2 or 3 + dog 6. Without dog 6 (variant only): 200 aimed, best leaves 2 (the two ground-floor room dogs).
    So the holdouts are the ground-floor room dogs and the 'w' dog between the wall and the rooms. IDEAS not tried: the rooms closer (z -+1.4) so one
    Huge through the middle reaches both; the 'w' dog moved up against a room leg or onto the wall's top; the ground-floor dogs one row up (on the
    first-floor planks). Changing 1.5 also needs its 3-star line proven again (par 7: dev-tests/lizard-fsearch2.js, lizard13.js, lizard-dlines.json).
    Expect a whole run for this level; it may be quicker to do 2.1 to 2.4 first and come back.
    Run 09:57 lesson (1.3): a scratch tool that counts DOGS LEFT after each aimed shot and names the dog(s) left in 1-left / 2-left shots
    shows which dog holds out (1.3: always the pyramid dogs); then a fine grid round a 1-left shot (cannon +-0.1, turn +-0.02, power +-0.02)
    found the win once the holdout was made easier (pyramid top block removed, dog one row lower). A line found in a variant page may not
    replay in the real level: write the line the kept test's fallback finds, then run lizard14.js again to see it replay. 1.4 baseline (200
    aimed, seed 1): best shot leaves 2 dogs (3 of 200). KEPT TEST: dev-tests/lizard14.js with dev-tests/lizard-oneshots2.json (add a level: put it in lizard.js,
    `lizard14.js write <index>`, add its id to COVER in lizard14.js, run `lizard14.js <index>`). STILL TO DO, in this order: 1.3, 1.4, 1.5, then worlds 2 to 5.
    Run 08:57 lesson: check every candidate with `lizard-vtry.js aim=300` (aimed + plain grid in one go); at most TWO tool processes at once (four made
    each take 10+ minutes). A dog straight BEHIND the back tables (1.1: x 19.7, same z as the gap) gave a one-shot with no plain win; 0.3 nearer (19.4)
    a plain shot won, 0.1 further (19.8) nothing. Try "a dog just behind the back of the fort, on the line between two towers" first on each level.
    NOTES FROM THE RUN OF DEC 17 07:57 UTC (NOT finished, NO game code changed, nothing shipped to players; only these notes and a dev tool):
    - dev-tests/lizard-oneshot.js already works with the new levels by INDEX (0 = 1.1 ... 24 = 5.5). About 45 s for 150 aimed tries a level.
    - NEW DEV TOOL dev-tests/lizard-vtry.js: aim=N aimed tries (seed 1) and then a PLAIN first-shot check (every kind of the bag, cannon at every
      dog / piece z and dog z +-0.5, turn 0, power .28 to 1 by .04, tap kinds also tapped at .6 s). Use it on every candidate: dev-tests/lizard12.js's
      "no plain shot" check only tries the FIRST lizard at the middle with six powers, which misses the plain Split win in 1.2 (below).
    - BASELINE, aimed (seed 0): 1.1 0 of 200, 1.2 2 of 200, 1.3 0, 1.4 0, 1.5 0 of 150, 2.1 0, 2.2 1 of 150 (huge -0.2 0.03 .52), 2.3 0, 2.4 0,
      2.5 0, 3.1 0, 3.2 0, 3.3 0, 3.4 0, 3.5 0, 4.1 0, 4.3 0 (150 each). NOT measured: 4.2, 4.4, 4.5, 5.1 to 5.5. So the new levels (5 to 8 dogs)
      almost all have NO one-shot: this stage is mostly ADDING them, which the old notes say is the slow kind. Expect 1 to 3 levels a run.
    - 1.2 Three Storeys: 4 of 500 aimed (seed 1, split tapped .35 to .62 s), BUT a PLAIN Split wins it (cannon 0 / -0.5 / 0.5, power .36 to .48,
      tapped .6 s; 9 of 741 plain tries). A sixth dog on the ground killed the one-shot every time (0 of 250 or 300 each) at (18, 1.8), (18.5, -2),
      (17.5, 4.8), (12.8, 1.6), (18, 0), (19, 1.2), (16.8, 0), (16.6, 1.6), (15, 4.7), (16.5, -1.8), (16.2, 0.9), (13.6, 1.2), (17.2, -0.8).
      IDEAS not tried: a hard hat on one dog instead of a new dog; the side towers 0.5 closer (z +-2.7); a weak leg in a side tower.
    - 1.1 Knock Knock: its fifth dog (16, 3.2) leaves no one-shot. Moved to (19.4, 0): 1 of 200 and 1 of 500, but a PLAIN shot wins (normal,
      cannon 0, power .36). 0 of 200 or 250 at (16, 2.6), (16.5, 2.4), (17.5, 2.9), (18.8, 2.4), (19.2, 1.6), (15.6, 2.2), (18.6, -2.6), (20.2, 0),
      (19.6, 0.9), (19.4, -0.9). IDEAS not tried: the two side tables at z +-1.2 with the dog at (16, 3.2); a pin row (ROW) from the tables to that dog.
    - 2.2 Rolling Thunder: 1 of 150 (seed 0) but 0 of 400 (seed 1): too rare as it is; plain check not run.
    - 1.3 Glass Garden variants were written (pyramids at z +-1.8 or x 20 z +-1.6, front tables at z +-1.4 / +-1.2) but NOT run.
    - A kept test like the old lizard10.js is still to be written for the new ids (a new file, e.g. dev-tests/lizard-oneshots2.json + lizard14.js).
    D0b IS DONE (35u, 35v). Notes kept from it: the greedy search's state after the same shots can differ between runs, so check a line with
    dev-tests/lizard13.js on a fresh page; run ONE search a process; a level's dogs can be tried without editing lizard.js by setting
    WLLiz._dbg.LEVELS[i].dogs in the page before the search (35v did this). Barrels are weak in the new levels (2.3 Chain Blast's barrels, 2 apart,
    do not chain; a burst breaks another only within 1.3). Low-detail cap counts building pieces only (36 at most); dogs not counted.
D1. NEW WORLD 1 (5 levels) REPLACES old 1-1 to 1-10. Five hand-made levels, each with ONE clear trick of its own, taller forts (2 to 4 storeys,
    20 to 50 pieces), 4 to 8 dogs, bags of 4 to 7 from the five kinds. Level 1 teaches the cannon, the last is the biggest fort of the world.
    STARS AND SAVES: level ids change, so before removing old levels add a field sv.oldStars = the sum of stars on level ids that no longer exist
    (set once, only ever added to) and count it in the Levels total and the Star board, so nobody's star total goes down. Unlocking: the new
    first world is open; each later world opens when the one before has a win in its last level, OR when the player had any star in that old world.
    Prove every new level: stands 8 s untouched, the search wins it, 3 stars reachable with its bag (fix the bag or level until true), no single
    ordinary shot clears it. Name each level after its trick.
D2. NEW WORLD 2 (5 levels) replaces old world 2: theme rolling things (barrels that roll down ramps, logs, wheels) and blasts.
D3. NEW WORLD 3 (5 levels) replaces old world 3: ice and glass, big fragile palaces that chain-collapse.
D4. NEW WORLD 4 (5 levels) replaces old world 4: the farm; ropes, hanging weights, bridges, straw and brick.
D5. NEW WORLD 5 (5 levels) replaces old world 5: the fairground; swinging weights and things that topple each other (domino lines, seesaws).
G1. GROUND AND SKY: a sky gradient and a far background (hills, trees or a skyline) drawn for each world, textured ground (grass, gravel, snow,
    dirt, boards), flat dark shadow discs under pieces and dogs (no real shadow maps: the run rules forbid shadows for speed). Measure frames a second before and after on software WebGL and keep low-detail mode cheap.
G2. MATERIALS: canvas-drawn textures for wood (grain, plank ends), stone (blocks), glass (tint, shine), ice, metal (rivets), straw, brick, rubber;
    cracks drawn on damaged pieces.
G3. DOGS AND LIZARDS: rebuild both from several shapes: dogs with a head, snout, ears, eyes, collar, tail and a sleepy face when sent home;
    lizards with a head, eyes, legs and a tail, each kind its own colour and shape (Huge bulky, Dot sleek, Split marked, Explode with a fuse mark).
G4. EFFECTS: splinters and chunks by material, dust clouds, an explosion flash and ring, a short camera shake on big hits, a nicer cannon.

DROPPED Dec 16 (35k): L6b, the one-shots for the old 45 levels (they are being replaced). What it learned is in Done and specs/lizard-game.md.

## Done
- One-shots part 24, build 37a (scheduled builder, Dec 18 04:35 UTC): a very hard one-shot in 5.5 The Grand Finale (back table at x 21.6; hard hat off the +z upper-room dog; the big dog under the back table is now a plain dog on its first floor). dev-tests/lizard14.js covers all 25 levels; new 3-star line for 5.5. The one-shots stage is finished.
- One-shots part 23, build 36z (scheduled builder, Dec 18 03:59 UTC): a very hard one-shot in 2.5 Junk King's Yard (rooms at x 16, z -+1.35; a dog on the +z upper roof; a hard hat on the +z upper-room dog; the dog behind the wall now on its top). dev-tests/lizard14.js covers 2.5; new 3-star line for 2.5. Only 5.5 still in the Queue.
- One-shots part 22, build 36y (scheduled builder, Dec 18 03:14 UTC): a very hard one-shot in 1.5 The Big Fort (rooms at z -+1.5, the big dog on the wall top, the two ground-room dogs on the tower). dev-tests/lizard14.js covers 1.5; new 3-star line for 1.5. 2.5 and 5.5 still in the Queue.
- One-shots part 21, build 36x (scheduled builder, Dec 18 02:59 UTC): a very hard one-shot in 5.4 Twin Swings (the two glass towers at z -+1.4, the wooden room behind them at x 20.2). dev-tests/lizard14.js covers 5.4. 1.5, 2.5, 5.5 still in the Queue.
- One-shots part 20, build 36w (scheduled builder, Dec 18 02:32 UTC): a very hard one-shot in 5.2 Dominoes (second domino row at z -1.3, its first dog on the fifth pin, the back table at x 22.1). dev-tests/lizard14.js covers 5.2. 1.5, 2.5, 5.4, 5.5 still in the Queue.
- One-shots part 19, build 36v (scheduled builder, Dec 18 02:19 UTC): a very hard one-shot in 5.3 Seesaw Circus (both seesaws moved in front of the tables, side by side at x 15.2, z -+0.7). dev-tests/lizard14.js covers 5.3. 1.5, 2.5, 5.2, 5.4, 5.5 still in the Queue.
- One-shots part 18, build 36u (scheduled builder, Dec 18 01:58 UTC): a very hard one-shot in 5.1 Wrecking Ball (a sixth dog inside the -z straw room; par 4, was 2). dev-tests/lizard14.js covers 5.1; new 3-star line for 5.1 in dev-tests/lizard-dlines.json. 1.5, 2.5 and 5.2 to 5.5 still in the Queue.
- One-shots part 17, build 36t (scheduled builder, Dec 17 22:57 UTC): a very hard one-shot in 4.5 Farmyard Fortress (big dog on the brick wall top, dog 0 on top of the hanging weight's frame beam, a weak front post in the -z ground room). dev-tests/lizard14.js covers 4.5. 1.5, 2.5 and world 5 still in the Queue.
- One-shots part 16, build 36s (scheduled builder, Dec 17 22:15 UTC): 4.4 Rope Bridge already had a very hard one-shot (normal 1.75 / -0.08 / 0.42); no level change. dev-tests/lizard14.js covers 4.4. 1.5, 2.5, 4.5 onward still in the Queue.
- One-shots part 15, build 36r (scheduled builder, Dec 17 21:58 UTC): 4.3 The Barn already had a very hard one-shot (huge 1.9 / -0.09 / 0.46); no level change. dev-tests/lizard14.js covers 4.3. 1.5, 2.5, 4.4 onward still in the Queue.
- One-shots part 14, build 36p (scheduled builder, Dec 17 21:30 UTC): a very hard one-shot in 4.2 Hanging Weights (the brick room against the brick table at x 20.75, its dog on the roof plate, the dog under the brick table without its hard hat). dev-tests/lizard14.js covers 4.2 too. 1.5, 2.5, 4.3 onward still in the Queue.
- One-shots re-check, build 36o (scheduled builder, Dec 17 20:58 UTC): lizard14.js re-run on 1.1, 1.3, 1.4, 2.2, 3.1, 3.2, 3.4 after 36j. Only 3.1 failed (a plain Normal won it); fixed with a sixth dog on an ice block against the back of the ice table. 1.5, 2.5, 4.2 onward still in the Queue.
- One-shots part 13, build 36i (scheduled builder, Dec 17 19:57 UTC): a very hard one-shot in 4.1 Straw Village (side houses at x 14.8, z -+1.4; dog 0 on the -z roof; the tiny dog behind the middle house at (19.8, 0)). dev-tests/lizard14.js covers 1.1 to 1.4, 2.1 to 2.4, 3.1 to 3.5 and 4.1. 1.5, 2.5, 4.2 onward still in the Queue.
- One-shots part 12, build 36h (scheduled builder, Dec 17 18:57 UTC): a very hard one-shot in 3.5 The Snow Castle (its two glass rooms moved behind the tall table, side by side at x 19.8, z -+1.4). dev-tests/lizard14.js covers 1.1 to 1.4, 2.1 to 2.4 and 3.1 to 3.5. 1.5, 2.5 and worlds 4 and 5 still in the Queue.
- One-shots part 11, build 36g (scheduled builder, Dec 17 17:57 UTC): a very hard one-shot in 3.4 Icicle Hall (a seventh dog on the ground at (18.2, 2.6); a near-plain Huge cleared it before). dev-tests/lizard14.js covers 1.1 to 1.4, 2.1 to 2.4 and 3.1 to 3.4, and falls back to the finer search for the 3-star check. 1.5, 2.5, 3.5 onward still in the Queue.
- One-shots part 10, build 36f (scheduled builder, Dec 17 17:29 UTC): a very hard one-shot in 3.3 Frozen Bridge (its two tables at z -+1.3, the pyramid at x 20.6). dev-tests/lizard14.js covers 1.1 to 1.4, 2.1 to 2.4 and 3.1 to 3.3. 1.5, 2.5, 3.4 onward still in the Queue.
- One-shots part 9, build 36e (scheduled builder, Dec 17 16:57 UTC): a very hard one-shot in 3.1 Ice Steps (the left pyramid moved into the middle line at (13, 0), the right pyramid's dog onto the table's lower floor, a sixth dog on the ground behind the table at (21.3, 0.9)). dev-tests/lizard14.js covers 1.1 to 1.4, 2.1 to 2.4, 3.1 and 3.2. 1.5, 2.5, 3.3 onward still in the Queue.
- One-shots part 8, build 36d (scheduled builder, Dec 17 15:46 UTC): a very hard one-shot in 3.2 Glass Palace (a seventh dog on the ground at (20.5, 2.6); par 3, was 2). dev-tests/lizard14.js covers 1.1 to 1.4, 2.1 to 2.4 and 3.2. 1.5, 2.5, 3.1, 3.3 onward still in the Queue.
- One-shots part 7, build 36c (scheduled builder, Dec 17 14:01 UTC): a very hard one-shot in 2.1 Powder Room (outside barrel moved to (18.1, 0) in front of the metal table; the upper-room dog at z -1.5 now stands on the roof of the upper room at z +1.5). dev-tests/lizard14.js covers 1.1 to 1.4 and 2.1 to 2.4. 1.5, 2.5 onward still in the Queue.
    Run 14:01 lesson (2.1): the notes' 'move the holdout dog to the side the good shots already clear' idea worked first try (1 of 200 aimed, 5 of 175 grid, plain 0 of 570). About 10 minutes.
- One-shots part 6, build 36b (scheduled builder, Dec 17 13:35 UTC): a very hard one-shot in 2.3 Chain Blast (its six tables at z -+1 beside the barrel line, the dog under the back table no longer wears a hard hat). dev-tests/lizard14.js covers 1.1 to 1.4 and 2.2 to 2.4. 1.5, 2.1, 2.5 onward still in the Queue.
- One-shots part 5, build 36a (scheduled builder, Dec 17 12:57 UTC): a very hard one-shot in 2.4 Scrap Tower (a sixth dog on the ground behind the wall at (21.8, 0); before, a plain low Explode cleared it). dev-tests/lizard14.js covers 1.1 to 1.4, 2.2 and 2.4. 1.5, 2.1, 2.3, 2.5 onward still in the Queue.
- One-shots part 4, build 35z (scheduled builder, Dec 17 11:57 UTC): a very hard one-shot in 2.2 Rolling Thunder (a seventh dog on the ground at (18.5, 3.2); before, a plain Huge shot cleared it). dev-tests/lizard14.js covers 1.1 to 1.4 and 2.2. New dev tool dev-tests/lizard-left.js. 1.5, 2.1, 2.3 onward still in the Queue.
- One-shots part 3, build 35y (scheduled builder, Dec 17 10:57 UTC): a very hard one-shot in 1.4 Stone Keep (its two side tables moved to x 14.5, z +-1.8, just in front of the keep). dev-tests/lizard14.js covers 1.1 to 1.4. 1.5 onward still in the Queue.
- One-shots part 2, build 35x (scheduled builder, Dec 17 09:57 UTC): a very hard one-shot in 1.3 Glass Garden (front tables z +-1, middle table all glass, pyramids at x 19 z +-1.65 without their top block, their dogs one row lower). dev-tests/lizard14.js covers 1.1 to 1.3. 1.4 onward still in the Queue.
- One-shots part 1, build 35w (scheduled builder, Dec 17 08:57 UTC): a very hard one-shot in 1.1 (its fifth dog moved behind the tables, to (19.7, 0)) and 1.2 (unchanged, already had one). New kept test dev-tests/lizard14.js with dev-tests/lizard-oneshots2.json. MORNING-REPORT question on 1.2's plain Split. 1.3 onward still in the Queue.
- D0b part 2, build 35v (scheduled builder, Dec 17 06:57 UTC): three stars proven in 5.5 The Grand Finale (par 6, keep 4 of 10). Its two ground-floor room dogs now stand on the roofs of the upper rooms. Line in dev-tests/lizard-dlines.json, replayed by lizard13.js. Stage D0b is done.
- D0b part 1, build 35u (scheduled builder, Dec 17 05:57 UTC): three stars proven in 1.5 (par 7), 2.5 (par 5; its dog behind the stone wall is a plain dog now, was big), 4.5 (par 8) and 5.1 (par 2); new tools dev-tests/lizard-fsearch2.js and dev-tests/lizard13.js with dev-tests/lizard-dlines.json. 5.5 NOT done (stays first in the Queue). Low-detail cap: it counts building pieces only (36 at most), dogs not counted; left as is.
- D0, build 35p (scheduled builder, Dec 17 02:57 UTC): branch dogma-wip shipped to main (D1 to D5: 25 levels 1.1 to 5.5; G1 to G4: world skies, ground, scenery, material textures, new dogs and lizards, shadow discs, chunks, flash, shake; old stars carried as sv.oldStars / sv.oldW). Pars from the search for 20 levels, bags +1 or +2 Normals in 12, 1.1 got a fifth dog (a plain shot cleared it), 5.1's room dogs on the roofs, the Star board cap 210. 1.5, 2.5, 4.5, 5.1, 5.5 NOT proven: D0b. Old tests updated; lizard4, 5, 9, 10 retired; lizard12.js new. The branch dogma-wip was not deleted.
- 35k (builder chat). Renamed to Dogmageddon; five lizards; no boss dogs; Dot as big as Normal; one-time refund (sv.refK). See HANDOFF 35k.
- OLD QUEUE TEXT (L6b, dropped), kept for its numbers:
    L6b. (Read origin's build label first: other chats push too.) THE ONE-SHOTS. WORLDS 1, 2 AND 3 AND 4-3, 4-6, 4-7 ARE DONE (35c, 35d, 35f, 35h, see Done).
        STILL TO DO, in this order: 4-1, 4-2, 4-4, 4-5 (indexes 30, 31, 33, 34: each has a measured start below), 4-8, 4-9 (37, 38: nothing found yet),
        then world 5 (40 to 44), then the boss levels (c). Three or four levels a run is realistic for these.
        WHAT WORLD 4 ADDED TO THE METHOD (35h), READ THIS FIRST:
        - World 4 mostly had NO one-shot at all. Finding one for six levels took 25 minutes; then three of the six failed the kept test and were
          taken out again, because of the next point.
        - THE SEARCH VERDICTS DEPEND ON WHAT THE PAGE PLAYED BEFORE. `lizard-oneshot.js ... search` runs the search AFTER 500 tries; the kept test
          runs it after 300 others; a fresh page can differ. A place is good only if the search gives "2 shots, 3 stars, not plain" on a FRESH page
          three times AND after the aimed tries. A 25-line script does that in about a minute a place: open the game, set Lv.dogs / Lv.pcs, call
          search(i) three times, then aimed(i, 300, 2), then search(i) again (dev-tests/lizard-search.js has both).
        - 4-1 Straw House (16.5% today, a plain shot wins). Third dog on the ground at: (16.5, 2.6) 0 of 250; (16, -2.8) 0; (17.5, 2) 2 of 250 and
          4 of 500 but plain; (17, -2.2) 1 of 250, 2 of 500, plain on a fresh page 3 times of 3; (17.5, -2.7) 0 of 300 with the search at 2, 2, 2.
          NOT tried: (18, -2.3), (17.2, -2.6), (18, -2.8), wooden legs under the straw.
        - 4-2 Brick House (no one-shot today). Tiny dog at (17, 0.5): 2 of 250, 4 of 500, search 3 shots; (17.1, 0.5): 3 of 500, search 2 shots
          twice and 3 shots (1 star) in the kept test; (17.2, 0.4): 5 of 500, search 2 shots (not run again); (16.8, 0): 4 of 250; (17, -0.5):
          2 of 500, search 3; (16.9, 0.7), (17, 0.9), (17.4, 1.2): 0. The bag is nnh with par 2: a fourth lizard (nnnh, par 3) would end the
          3-star trouble, since every place needs 2 or 3 shots.
        - 4-4 The Bridge (no one-shot today, and the search did not always win it with 4 lizards). The block with a dog WITHOUT a hard hat at
          (18, -0.4): 3 of 400, 3 of 300, 1 of 300, search 2 shots in 5 runs and a plain win (normal, cannon 0, power 0.44) in 2; at (18, 0),
          (18, 0.3), (18.3, 0.5), (18.5, 0.3): about 1% but plain; at (18, -0.7): 0 of 500. With the hard hat kept, block at (17, 1.2): 1 of 250,
          0 of 500; at (18, 0), (17.5, 0), (18, -1), (17, 0.8): 0. NOT tried: (18.2, -0.6), (18, -0.55).
        - 4-5 The Weight, unchanged: 3 of 250, 4 of 500, then 6 of 300 in the kept test (limit 5), search 2 shots, never plain. It only needs to be
          a little rarer: try the dog on the beam 0.2 further along, or a taller frame.
        - 4-8 Drop Zone (bag mns), tried: as built 0 of 200; both frames closer (z -1.5 / 1.5 and -0.8 / 0.8) 0; both in ONE line at z 0 with the
          tiny dog on the second beam: 2 of 250 (split, tapped at 0.67 and 0.9 s), then 0 of 500, and 0 of 400 with the second frame at x 17.4; in
          one line with the tiny dog on the ground at (16, 0): 1 of 400 but the search needs 3 shots (no 3 stars with a bag of 3). IDEAS not tried:
          a fourth lizard in the bag with the ground dog; the tiny dog UNDER the second weight; a barrel by the tiny dog's post.
        - 4-9 Straw, Wood, Brick (bag nnseh), 0 wins of 250 in every one of 18 variants: houses at z -1.2 / 0 / 1.2, at -2 / 0 / 2, all at z 0,
          all at z 0 and 2.8 apart (x 13, 15.8, 18.6), each with and without the hard hat; barrels between the houses; a barrel behind; the third
          dog on the brick roof; the second and third on roofs; the third on the ground between the houses. With fewer dogs (houses in a line
          2.8 apart): straw + wood dogs only 1%, wood + brick 0.5%, the brick-house dog alone 3%. A blast sends a dog home only within 40% of its
          radius (about 1 from a barrel), so barrels between houses 4 apart do nothing to the dogs. IDEAS not tried: a barrel INSIDE two of the
          houses beside the dog; a hanging weight over the brick house; two houses and the third dog on the ground.
        - WHAT WORKED: a dog moved 0.5 to 1.5 so that one bounce or one roll reaches it (4-3: off the rubber board; 4-6: the hard-hat dog beside
          the house, where the falling loft gives the second knock); weak legs under a stone table plus a ground dog behind it (4-7).
        - This machine has 2 processors. Five tools at once made the long tests take 21 minutes instead of 9. Stop every tool before starting
          lizard9.js and lizard10.js, start them by minute 22, and run nothing beside them but the short tests.
        WHAT WORLD 3 ADDED TO THE METHOD (35f): the notes' candidates were right for 7 of 9 levels, so measure once with seed 0, write the candidates down, and
        confirm with `500 aimed search seed=2`. A place with 1 win in 250 and 0 in the next 500 can be TOO rare: `lizard10.js write` records a shot, then the
        kept test cannot replay it or find another in 1,500 tries (3-5 at (17.5, -3.8)); pick places with 2 to 4 wins in 500. A level of several glass houses
        (3-9) is cleared by the plain Split shot whatever dog is added beside or behind it; a dog on the ground IN FRONT of the back tower, between the front
        houses (15, 0), stopped that and left a one-shot of about 1 in 700. The search's `plainOneShot` verdict flips between runs for dogs near a tower: trust
        a place only when two runs agree. Five-dog levels measure slowly (700 tries: 2.5 minutes with three processes running). The full lizard10.js takes about
        9 minutes for 27 levels and lizard9.js about 8 when run side by side: start them by minute 28.
        WHAT WORLD 2 ADDED TO THE METHOD (35d): run three tool processes side by side, it still takes about 15 s per 250 tries; `only:1` in a variant
        replaces the level's dogs; a level with a one-shot of 3% and no plain win (2-5, 2-6) is narrowed by a side dog FAR out (2-5: x 20.5) or by a
        tougher cover piece (2-6: stone pane), a side dog near it made the search need too many shots; a level with none (2-7, 2-8) got one by moving a
        dog 0.6 closer to the tower or by a barrel between two dogs. Older tests that start levels 20+ and count dogs will need their numbers changed.
        THE METHOD THAT WORKED FOR WORLD 1 (35c), about 3 minutes a level:
        1. `dev-tests/lizard-oneshot.js 200 aimed <indexes>` gives today's aimed rate (it is fast: 200 tries take about 12 s, not 25; two can run side by side).
        2. Write a small JSON file of VARIANTS (the tool's `var=file.json`: extra dogs, extra pieces, pieces left out; no need to edit lizard.js) and run
           `250 aimed var=...`. For a level a plain shot wins: one more plain dog on the ground 2 to 3.5 away from the tower and 1.6 to 3 to the SIDE
           (z) nearly always lands between 0.2% and 1%; a dog straight BEHIND the tower (same z) stays at 2 to 7%, too easy. For a level with no one-shot:
           bring its houses closer or into one line (1-3: z -1.2 / 1.2; 1-8: all at z 0, 3 apart; 2.2 apart was 5%, too easy; barrels did not help).
        3. Take the candidates with 1 or 2 wins and run them again with `500 aimed search seed=1 var=...`: keep one with wins > 0, under 1%, and
           `plainOneShot:false` and `shots` no more than the bag allows for 3 stars. A dog on the ground NEARER than x 13 can be out of the search's reach
           (its lowest power is 0.28): avoid, or the 3-star proof fails.
        4. Put it in lizard.js, then `dev-tests/lizard10.js write <indexes>` (records a one-shot each), `dev-tests/lizard9.js <indexes> write` (new 3-star
           lines), add the ids to the "covers" check in lizard10.js, and run every lizard test: older tests that open a changed level and count its
           dogs need their numbers changed (35c had to touch lizard.js, lizard2.js, lizard6.js, lizard8.js in dev-tests).
        The old text of this stage follows; (a)'s world-1 levels and (b)'s aimed mode are done.
        THE ONE-SHOTS, the half of L6 that is NOT built. Part 1 of L6 shipped as 35b (see Done): the spin fix, the
        retune, the three-star rule and its proof. STILL TO DO, from Jonah's ONE-SHOT rule above:
        (a) 21 levels are won by an ORDINARY first shot (the greedy search's first lizard, cannon lined up, turn 0): 1-1, 1-2, 1-4, 1-5, 1-6, 1-7, 1-9,
            2-1, 2-2, 2-3, 2-4, 2-9, 3-1, 3-2, 3-3, 3-5, 3-6, 3-7, 3-8, 3-9, 4-1. Each needs its one-shot made NARROW (a second dog out of the plain
            line of fire, a sturdier first floor, a dog behind cover) without losing it. The other 20 levels without a boss have NO one-shot found yet
            and need one ADDED (a weak point, a barrel, a domino line). After changing a level set its PAR again (lizard.js PAR; the search's shot
            count, never under 2), rewrite its line (`dev-tests/lizard9.js <index> write`) and run lizard2.js.
        (b) MEASURE with dev-tests/lizard-oneshot.js (new in 35b; about 25 s for 200 tries a level on its own, do not run it beside other tests). Its
            tries are spread over the WHOLE aim range (cannon -6 to 6, turn -0.45 to 0.45, power 0.15 to 1), so even the easiest level scores low:
            1-1 10 of 200 (5%), 1-2 5 (2.5%), 1-3 0, 1-4 3 (1.5%), 1-5 3, 1-6 4 (2%), 1-7 3. Only these seven were measured. For Jonah's "well under 2%"
            the tries should be AIMED ones (the cannon within 1 of a dog or piece, turn within 0.1): add that mode first, or the rule is met on paper only.
        (c) BOSS LEVELS (1-10, 2-10, 3-10, 4-10): the search now has a boss mode (cannon safe, waits of 0, 1.2, 2.4, 3.6 s) but is still too slow: two
            levels did not finish in 8 minutes. Their pars (6, 5, 5, 6) are GUESSES and 3 stars there is NOT proven. Cut the tries (fewer cannon places)
            or search one dog at a time. A boss needs 3 knocks, so a one-shot is impossible there under the boss rules: say so to Jonah.
        (d) KNOWN ODDITY: the same shots do not always give the same result when other levels were played first in the same page (2-2 and 4-4 needed a
            fresh search inside the full test run; alone they replay). Not traced. Hard-hat dogs are in both.
        (e) Keep a one-shot line per level in dev-tests (like lizard-lines.json) and test it with a small window round it.
        THE OLD L6 TEXT AND NOTES, kept for reference:
        Balance pass (use dev-tests/lizard-win.js, a greedy win search; CHECK FIRST: boom() and the gravity and magnet forces pass a WORLD position as the
        second value of applyImpulse / applyForce, where cannon-es 0.20 may expect a point relative to the piece: if so, blasts add a large spin): play every level in the test harness with its bag; no level should be winnable with one lizard unless it is a teaching level,
        and every level must be winnable. Report the numbers.
        NOTES FROM THE RUN OF DEC 15 22:57 UTC (L6 was started and NOT finished; no game code was changed for it; nothing below is shipped):
        1. THE SPIN BUG IS REAL. cannon-es 0.20: applyImpulse(impulse, point) and applyForce(force, point) take a point RELATIVE to the piece's middle
           (the twist is point x impulse). boom(), the Gravity Swap pull and the Magnet pull pass the piece's WORLD position (x about 12 to 20), so every
           blast adds a very large spin. THE FIX is three places in lizard.js: drop the second value (or pass a zero point) in boom()'s applyImpulse and
           in the two applyForce calls in runFx().
        2. BUT THE FIX MAKES BLASTS WEAKER, so it was NOT shipped: with it, dev-tests/lizard3.js fails its "a barrel bursts and takes pieces with it"
           check (the barrel breaks, the dog beside it stays). The spin was doing part of the work. So ship the fix TOGETHER with a retune: raise the push
           in boom() (barrel 6, Explode 6, chain pop 5 are today's numbers; try about 9 to 10 first), then run every test and the search again.
        3. THE SEARCH (dev-tests/lizard-win.js) WITH THE FIX AND TODAY'S NUMBERS won 40 of the 41 levels that have no boss; 5-5 did not finish. Shots it
           needed (a star marks a win with the FIRST lizard of the bag alone): 1-1 1*, 1-2 1*, 1-3 2, 1-4 1*, 1-5 1*, 1-6 1*, 1-7 1*, 1-8 2, 1-9 1*,
           2-1 1*, 2-2 1*, 2-3 1*, 2-4 1*, 2-5 2, 2-6 3, 2-7 2, 2-8 3, 2-9 1*, 3-1 1*, 3-2 1*, 3-3 1*, 3-4 2, 3-5 1*, 3-6 1*, 3-7 1*, 3-8 1*, 3-9 1*,
           4-1 1*, 4-2 2, 4-3 2, 4-4 2, 4-5 2, 4-6 3, 4-7 3, 4-8 2, 4-9 3, 5-1 2, 5-2 3, 5-3 2, 5-4 3. So 22 levels already HAVE a one-shot, and the
           search found it among roughly 100 to 150 plain tries (the cannon lined up with a dog or a piece, ten powers), which is far from "incredibly
           hard": those levels need their one-shot made NARROWER, not added. How rare each is was not measured.
        4. THE SEARCH IS TOO SLOW FOR BOSS LEVELS: 1-10, 2-10, 3-10 and 4-10 did not finish in 15 minutes (2 processors, bags of 8 to 10, every try plays
           the whole fight again). Give the tool a boss mode first: S.god = 1, time each shot for the boss's open moment, far fewer tries a shot.
        5. A RECORDED WIN DOES NOT ALWAYS REPLAY. Firing the search's own shots again in a fresh page won 39 of 40; 4-8 (two hanging weights) ended with
           one dog left. The physics depends a little on what was played before. So the kept test must not replay one exact line: let it search a small
           window round the recorded shot (a few powers and positions) and pass if any wins.
        6. THREE STARS, THE ARITHMETIC. Today 3 stars need lizards left over >= 60% of the level's bag, rounded up (the Bigger bag upgrade adds lizards
           but not to that count). So a bag of 2 can NEVER give 3 stars without that upgrade, not even with a one-shot (1 left, 2 needed): 2-1, 2-7, 3-1,
           3-3, 3-6, 3-8, 4-1, 4-5. Bags of 3 and 4 give 3 stars only for a one-shot. A bag of 5 or 6 allows 2 shots, 8 or 9 allows 3, 10 allows 4 (a boss
           alone needs 3 knocks). By the search's shot counts, 3 stars WITHOUT a one-shot is out of reach today in: all eight bag-of-2 levels, 2-5, 2-6,
           2-8, 3-4, 4-2, 4-3, 4-4, 4-6, 4-7, 4-8, 4-9, 5-1, 5-2, 5-3, 5-4, and very likely the four boss levels. Jonah's rule says fix the bag or the
           level; the smallest fix that keeps bags small would be a new star rule (for example 3 stars for winning within a "par" number of shots set
           for each level from the search, 2 stars for par + 1): that is a rule change, so ask him in MORNING-REPORT.md or do it as a first guess and say so.
    
    - L6b part 4. A very hard one-shot in 4-3, 4-6 and 4-7: build 35h. 4-3 a dog moved, 4-6 the hard-hat dog by the house, 4-7 weak table legs and the tyre dog on the ground behind the table; dev-tests/lizard10.js covers 30 levels. 4-1, 4-2, 4-4, 4-5, 4-8, 4-9, world 5 and the bosses are still L6b in the Queue.
- L6b part 3. A very hard one-shot in each of 3-1 to 3-9: build 35f. Eight levels got one more dog on the ground (3-9's stands between the front tables and the tower), 3-4's table top is stone; dev-tests/lizard10.js covers 27 levels. Worlds 4 and 5 and the bosses are still L6b in the Queue.
- L6b part 2. A very hard one-shot in each of 2-1 to 2-9: build 35d. Six levels got a dog off to the side, 2-6's pane is stone, 2-7's ground dog moved closer, 2-8 got a barrel; dev-tests/lizard10.js covers 18 levels. Worlds 3 to 5 and the bosses are still L6b in the Queue.
- L6b part 1. A very hard one-shot in each of 1-1 to 1-9: build 35c. Seven levels got a dog off to the side, 1-3 and 1-8 were rearranged; aimed mode and variants in dev-tests/lizard-oneshot.js; kept test dev-tests/lizard10.js with dev-tests/lizard-oneshots.json. Worlds 2 to 5 and the bosses are still L6b in the Queue.
- L6 part 1. Spin fix, retune, three stars in every level: build 35b. PUSH 1.6 on every blast; PAR and need3; twelve bags got one more Normal; dev-tests/lizard9.js proves 3 stars for the 41 levels without a boss. The one-shot half is L6b in the Queue.
- Stages 1-3 and the Dec 15 tidy-up: builds 34n to 34v (see specs/lizard-game.md).
- L1. More materials and houses: build 34w. Straw, brick, rubber; rooms, roofs, bridges, a hanging weight on a rope; world 4 The Old Farm (4-1 to 4-10).
- L2. Swinging weights: build 34x. swing() on a fixed iron frame, world 5 The Fairground with five levels (5-1 to 5-5). Only swinging weights were built: no spinner or cart. World 5 has room for five more levels.
- L3. The upgrade sidebars: build 34y. Cannon power, aim guide, reload, bigger bag, three levels for each lizard kind, saved in gdata.liz.up; every win pays coins; admin controls in the sidebar.
- L4. Boss dogs: build 34z. A boss in 1-10, 2-10, 3-10 and 4-10 under Jonah's boss rules (hearts, telegraph rings, three phases). World 5 has five levels and no boss yet: when it gets five more, give 5-10 a boss (add a name to BOSS).
- L5. Sound, replay, low-detail check, Star board: build 35a. lizard-sound.js (an original tune, 13 sounds, a Sound switch in the Levels card), "Watch the replay" on the end card after a big collapse, a Star board (total stars, board name 'liz', NO Firestore rules change needed: MORNING-REPORT question 26), low-detail mode tested (dev-tests/lizard8.js).
