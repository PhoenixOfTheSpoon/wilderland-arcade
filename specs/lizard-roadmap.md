# Tailspin Battery roadmap (queue for the scheduled "Lizard game builder" runs)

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

## Queue (one stage per build; each with tests in dev-tests/lizard*.js, all levels must pass the "stands for 8 s untouched" test)
L6b. (The next build label after 35d is 35e.) THE ONE-SHOTS. WORLDS 1 AND 2 ARE DONE (35c, 35d, see Done). STILL TO DO: worlds 3, 4 and 5 (level
    indexes 20 to 28, 30 to 38, 40 to 44), one world a build (world 2 took 25 minutes from lock to tests passing), then the boss levels (c).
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
    WORLD 3, FIRST NUMBERS (measured Dec 16 02:26 to 02:34 UTC after 35d shipped; NOTHING below is built; level indexes 20 to 28).
    TODAY (aimed, 200 tries; "plain" = the lined-up search wins with its first shot): 3-1 10% plain, 3-2 11% plain, 3-3 9.5% plain, 3-4 3% and
    2 shots, 3-5 20.5% plain, 3-6 15.5% plain, 3-7 25.5% plain, 3-8 1% plain, 3-9 1% plain.
    WITH ONE MORE PLAIN GROUND DOG at the place given (wins of 250 aimed tries, ONE seed; every one not named needed 2 search shots, not plain):
    3-1 Thin Ice: (16, -2.6) 1 win: CANDIDATE. (16, 2.6), (17, -3), (15, 3): 0.
    3-2 Snow Heap: (17, 2.6), (17, -2.8), (18, 2.4), (16.5, 3): all 0. Try nearer the heap (z 1.8 to 2.2) or a second small pile.
    3-3 Cold Snap: (19, 2.2) 1 win: CANDIDATE. (18, 2.6), (18, -2.6), (17.5, 3): 0.
    3-4 Slide: (19.5, 2), (19.5, -1.8), (20.5, -1.4): 0; (20, 2.4): 0 and 3 search shots (too many). It is 3% and not plain with no extra dog: try a
        tougher table (wood for ice) instead of a dog, as the stone pane did for 2-6.
    3-5 Big Fellows: (17.5, -3.8) 1 win: CANDIDATE. (18, 3.6), (17, 4), (18, -3.4): 0.
    3-6 Chain Gang: (19, 4) 1 win, 2 shots: CANDIDATE. (19, 3.6) and (18.5, -3.8): 1 win each but PLAIN. (19, -3.4): 0.
    3-7 Magnet Mine: (17, 2.6) 3 wins, (16.5, 3) 3 wins: usable but near the limit (the kept test allows 5 of 300); (17, -2.6) 6 and (18, 2.4) 5: too easy.
        Try further out: (17, 3.2), (16.5, 3.6).
    3-8 Upside Down: (18, 2.6), (18, -2.4), (17.5, 2.2), (18.5, -2): all 0, 2 shots. Try nearer (z 1.6 to 2) or a dog behind at x 18, z 1.
    3-9 Glass Palace: (19, 2.6), (19, -2.4), (19.5, 2): 0 and STILL plain (the search's first shot wins); (20, -2): 0, 2 shots. Not solved: the extra
        dog is hit by the plain shot's debris or missed by everything. Try a dog on the ground between the front tables at (13, 0), or a hard hat on one dog.
    Each candidate still needs step 3 (500 tries with another seed, search run twice) before it goes into lizard.js.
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

## Done
- L6b part 2. A very hard one-shot in each of 2-1 to 2-9: build 35d. Six levels got a dog off to the side, 2-6's pane is stone, 2-7's ground dog moved closer, 2-8 got a barrel; dev-tests/lizard10.js covers 18 levels. Worlds 3 to 5 and the bosses are still L6b in the Queue.
- L6b part 1. A very hard one-shot in each of 1-1 to 1-9: build 35c. Seven levels got a dog off to the side, 1-3 and 1-8 were rearranged; aimed mode and variants in dev-tests/lizard-oneshot.js; kept test dev-tests/lizard10.js with dev-tests/lizard-oneshots.json. Worlds 2 to 5 and the bosses are still L6b in the Queue.
- L6 part 1. Spin fix, retune, three stars in every level: build 35b. PUSH 1.6 on every blast; PAR and need3; twelve bags got one more Normal; dev-tests/lizard9.js proves 3 stars for the 41 levels without a boss. The one-shot half is L6b in the Queue.
- Stages 1-3 and the Dec 15 tidy-up: builds 34n to 34v (see specs/lizard-game.md).
- L1. More materials and houses: build 34w. Straw, brick, rubber; rooms, roofs, bridges, a hanging weight on a rope; world 4 The Old Farm (4-1 to 4-10).
- L2. Swinging weights: build 34x. swing() on a fixed iron frame, world 5 The Fairground with five levels (5-1 to 5-5). Only swinging weights were built: no spinner or cart. World 5 has room for five more levels.
- L3. The upgrade sidebars: build 34y. Cannon power, aim guide, reload, bigger bag, three levels for each lizard kind, saved in gdata.liz.up; every win pays coins; admin controls in the sidebar.
- L4. Boss dogs: build 34z. A boss in 1-10, 2-10, 3-10 and 4-10 under Jonah's boss rules (hearts, telegraph rings, three phases). World 5 has five levels and no boss yet: when it gets five more, give 5-10 a boss (add a name to BOSS).
- L5. Sound, replay, low-detail check, Star board: build 35a. lizard-sound.js (an original tune, 13 sounds, a Sound switch in the Levels card), "Watch the replay" on the end card after a big collapse, a Star board (total stars, board name 'liz', NO Firestore rules change needed: MORNING-REPORT question 26), low-detail mode tested (dev-tests/lizard8.js).
