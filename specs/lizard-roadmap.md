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

## Queue (one stage per build; each with tests in dev-tests/lizard*.js, all levels must pass the "stands for 8 s untouched" test)
L2. Swinging weights and other moving parts (drawn rope, never a floating ball), in 5 or more levels.
    Notes from L1 (34w): the rope and the hanging weight exist (rope(), runRopes(), hang() in lizard.js); a weight has damping .35 so it comes to rest.
    check() waits for every piece to be still before it calls a level lost, so a part that swings for ever must be left out of that `moving` test.
L3. The 2D upgrade SIDEBARS (stage 4 of the brief): cannon power, aim guide length, reload, bigger bags, three levels for each lizard kind; prices
    50 to 5,000 coins; saved in gdata.liz.up; admin controls (skip level, give coins, unlock all) only inside this game.
L4. A boss dog at the end of each world, under Jonah's boss rules in the brief.
L5. Original music and sounds (never "Hex Pup Hustle"), a replay of big collapses, low-detail mode checked, a total-stars leaderboard
    (Firestore rules: do NOT publish; put the whole file in specs/ and ask in MORNING-REPORT.md).
L6. Balance pass: play every level in the test harness with its bag; no level should be winnable with one lizard unless it is a teaching level,
    and every level must be winnable. Report the numbers.

## Done
- Stages 1-3 and the Dec 15 tidy-up: builds 34n to 34v (see specs/lizard-game.md).
- L1. More materials and houses: build 34w. Straw, brick, rubber; rooms, roofs, bridges, a hanging weight on a rope; world 4 The Old Farm (4-1 to 4-10).
