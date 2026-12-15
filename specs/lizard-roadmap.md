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
L6. (The next build label after 35a is 35b.) Balance pass (use dev-tests/lizard-win.js, a greedy win search; CHECK FIRST: boom() and the gravity and magnet forces pass a WORLD position as the
    second value of applyImpulse / applyForce, where cannon-es 0.20 may expect a point relative to the piece: if so, blasts add a large spin): play every level in the test harness with its bag; no level should be winnable with one lizard unless it is a teaching level,
    and every level must be winnable. Report the numbers.

## Done
- Stages 1-3 and the Dec 15 tidy-up: builds 34n to 34v (see specs/lizard-game.md).
- L1. More materials and houses: build 34w. Straw, brick, rubber; rooms, roofs, bridges, a hanging weight on a rope; world 4 The Old Farm (4-1 to 4-10).
- L2. Swinging weights: build 34x. swing() on a fixed iron frame, world 5 The Fairground with five levels (5-1 to 5-5). Only swinging weights were built: no spinner or cart. World 5 has room for five more levels.
- L3. The upgrade sidebars: build 34y. Cannon power, aim guide, reload, bigger bag, three levels for each lizard kind, saved in gdata.liz.up; every win pays coins; admin controls in the sidebar.
- L4. Boss dogs: build 34z. A boss in 1-10, 2-10, 3-10 and 4-10 under Jonah's boss rules (hearts, telegraph rings, three phases). World 5 has five levels and no boss yet: when it gets five more, give 5-10 a boss (add a name to BOSS).
- L5. Sound, replay, low-detail check, Star board: build 35a. lizard-sound.js (an original tune, 13 sounds, a Sound switch in the Levels card), "Watch the replay" on the end card after a big collapse, a Star board (total stars, board name 'liz', NO Firestore rules change needed: MORNING-REPORT question 26), low-detail mode tested (dev-tests/lizard8.js).
