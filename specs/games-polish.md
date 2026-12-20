# GAMES POLISH: the scheduled builder for the games outside Developed Games

Jonah, Dec 19, 2026: "please make games that are not developed better", "use scheduled requests for infinite loops".
His picks: better means ALL of new drawn art, more content, game feel, and fixing rough spots; ONE game per run, A to Z;
the finished Prestige Tree builder's hourly slot (:16) is reused; it NEVER stops: after the last game it starts again at the first (lap 2, lap 3 ...).

LOCK: before starting, add `GP IN PROGRESS: <game id> since <UTC time>` as the LAST line of this file and push it (docs-only commit).
If such a line is already there and less than 100 minutes old, another run is working: stop and change nothing. Remove the line in the build's commit.

## The games (A to Z, the floor's own order)
Developed Games (snowball, fishing, td, idle), Cog Hollow, Dogmageddon, The Wilds, Sugar Siege, Monty's Mountains, Snow Kingdom and the Learn Arcade are NOT on this list: never touch them.

| # | id | title | zone |
|---|----|-------|------|
| 1 | 2048 | 2048 | Puzzle Plaza |
| 2 | airhockey | Air Hockey | Classic Corner |
| 3 | rhythm | Beat Hopper | Action Alley |
| 4 | bounce | Bounce Up | Action Alley (the arcade game only; its RPG files bounce-rpg-*.js are out of bounds) |
| 5 | breakout | Breakout | Classic Corner |
| 6 | bubble | Bubble Pop | Puzzle Plaza |
| 7 | skeeball | Carnival Toss | Action Alley |
| 8 | comets | Comet Dash | Classic Corner |
| 9 | connect4 | Connect 4 | Puzzle Plaza |
| 10 | sokoban | Crate Camp | Puzzle Plaza |
| 11 | cardbattle | Critter Cards | Strategy Summit |
| 12 | crossing | Critter Crossing | Action Alley |
| 13 | flappy | Flapper | Classic Corner |
| 14 | gems | Gem Match | Puzzle Plaza |
| 15 | lumber | Lumber Jump | Action Alley |
| 16 | maze | Maze Muncher | Classic Corner |
| 17 | memory | Memory Match | Puzzle Plaza |
| 18 | mines | Minesweeper | Puzzle Plaza |
| 19 | platformer | Mossy Leap | Action Alley |
| 20 | pinball | Pine Pinball | Action Alley |
| 21 | racing | Pinecone Rally | Action Alley |
| 22 | pong | Pong | Classic Corner |
| 23 | reaction | Reaction Test | Action Alley |
| 24 | rootout | Root Out the Corruption | Strategy Summit |
| 25 | secrets | Secrets | Puzzle Plaza (never mention the arcade-wide SECRETS list in it) |
| 26 | simon | Simon Says | Puzzle Plaza |
| 27 | snake | Snake | Classic Corner |
| 28 | farm | Sprout Farm | Wilderland Commons |
| 29 | space | Star Ranger | Classic Corner |
| 30 | pipes | Stream Fixer | Puzzle Plaza |
| 31 | tictactoe | Tic-Tac-Toe | Puzzle Plaza |
| 32 | stack | Timber Stack | Strategy Summit |
| 33 | trace | Trace & Write | Learning Library |
| 34 | runner | Trail Runner | Action Alley |
| 35 | typing | Typing Race | Learning Library |
| 36 | whack | Whack-a-Gopher | Action Alley |
| 37 | words | Word Woods | Learning Library |

If a game is added to or removed from the floor later, follow the floor (ZONES in "Wilderland Arcade.dc.html", A to Z by title, without the dev zone) and fix this table.

## What one run does to its game
Pick the game: the first row of the table with fewer laps in the Log than the current lap (lap = the highest lap in the Log; when every game has it, the lap goes up by one and row 1 is next).
Play it in a test page first and write down what feels thin or wrong. Then, in about 40 minutes, do as much of this as fits, in this order:
1. ROUGH SPOTS: bugs, unclear rules, no help card, broken touch or small-screen layout, anything that fails after a reload.
2. GAME FEEL: smoother controls (keyboard, mouse AND touch), hit feedback, short sounds through the arcade's own sound helpers, screen shake or particles only when Animations are on (LOWFX off).
3. NEW DRAWN ART: house style (icons.js / icons-data.js: bold even dark outlines, flat muted warm colours, 1-2 accents). Backgrounds, pieces, effects. No copied or licensed art, no emojis.
4. MORE CONTENT: a new level set, mode, power-up or harder stage that unlocks by playing. Every new thing gets a short card or line in the game's help.
Later laps must not redo an earlier lap's work: read this game's Log lines first and pick what is still thinnest.

## Rules for every run
- Stay inside the game's own code (find it with grep for its id in games-*.js and the shell). The shell gets at most a few hook lines.
- Do not change the game's ticket rate, target, the economy, the Prestige Tree or any other game. Scores stay comparable: a new mode or level set keeps its OWN high score key, and the old mode plays as before.
- Saves only ever GAIN fields. Never reset or lower a player's progress, scores or unlocks.
- No new arcade-wide keys (in use: Y M R U P T ? Escape F8 F9). Escape leaves a card before it closes the game.
- Learning games: facts checked, nothing made easier to cheat, no medical claims.
- Fast on school Chromebooks and phones; nothing heavy when the game is closed.
- Firestore rules: never publish or change them. If something truly needs them, leave it out and add a numbered question to MORNING-REPORT.md.

## Log (newest last: `- lap N · <id> · <build> · what changed · what is NOT tested`)
- lap 1 · 2048 · 38p · ROUGH: the key line sat on top of the board (board 400 -> 388, own bottom strip, says SWIPE on touch), 4-digit numbers touched the tile edges, there was no help: new How to play card (Escape/Enter/Got it leave it first). FEEL: merge sound rises with the tile, "+points" popups and goal sparks (Animations on only), a GOAL TILE banner + fanfare the first time the goal tile is made (nothing happened before). ART: a drawn growth badge on every tile (seed, sprout, two leaves, sapling, pine, tall pine, golden pine at the goal). CONTENT: best tile per board (16 boards = 4 sizes x 4 bases) kept in localStorage `wl-2048-rec`, shown under the board and as a grid in the card. Score rule, ticket rate, snapshot format unchanged. · NOT tested: a real phone or Chromebook (only emulated iPhone 12), sound by ear, the game-over splash after these changes (code untouched), Learning-on quiz path, records are per device (not in the cloud save). IDEAS LEFT for lap 2: a timed or move-limit mode with its own score key, mouse drag to swipe, a drawn board background.
- lap 1 · airhockey · 38q · ROUGH: the start screen text ran off both sides of the table (now four short lines), the table sat 40px left of centre (now centred in a wrapper), there was no help: a How to play button on the start and end screens opens a card (Escape/Enter/Space/Got it leave it first; it cannot open during play). FEEL: GOAL! / CPU SCORES banner with the points, a 1.15 s serve with a gold ring (was 0.6 s, nothing shown), hit sound rises with puck speed, hit sparks, puck trail, goal confetti and a small shake (Animations on only), RALLY counter, MATCH POINT line, 7 score pips per side. ART: redrawn rink (ice streaks, creases, face-off dots, pine at centre, wooden goal posts, ink rim), outlined mallets and puck with shadows. CONTENT: records on this device in localStorage `wl-hockey-rec` (wins, losses, streak, best streak, longest rally, 7 to 0 wins) and three mallet badges earned by wins (Leaf 1, Pine 3, Star 7), picked in the card. Physics, CPU, score rule (100 + 10 per rally hit, +1000 for a win), ticket rate, upgrades and the snapshot format are unchanged. · NOT tested: a real phone or Chromebook (only emulated iPhone 12), sound by ear, the Learning-on quiz after a CPU goal (its two edited lines were not run), a real finger drag (only synthetic pointer events), records are per device (not in the cloud save; the cloud stat hockeyWins is not read). IDEAS LEFT for lap 2: a harder CPU or best-of mode with its own score key, pause button, a puck choice.
- lap 1 · rhythm · 38r · ROUGH: the start screen text ran off both sides (now four short lines, own start and end screens), the stage sat left of centre on wide screens (now centred in a wrapper), there was no help and no way to see how many misses were left: a How to play button on the start and end screens opens a card (Escape/Enter/Space/Got it leave it first; it cannot open during a song), a STAMINA bar counts the misses left, and the end screen now waits 0.9 s so the last arrow of a song cannot skip it. FEEL: PERFECT / GOOD / MISS pops beside the side it happened on with the points, hit rings and sparks (Animations on only), a combo banner every 10 hits with the bonus it pays, "x1.5 points" / "N more for a bonus" under the combo, a low sound for a missed note and a soft one for an empty tap, a song summary (Perfect, Good, Missed, on-the-beat percent, song length). ART: a drawn dusk stage (thumping rings, twinkling stars, ink-edged tracks, ink frame), a lily pad with the Hopper (a drawn frog that hops toward the side you hit, bobs with the beat, frowns at a missed note), outlined notes in muted colours. CONTENT: records on this device in localStorage `wl-rhythm-rec` (best combo, most Perfects in a song, longest song, notes hit, Perfects, songs danced) and three note shapes earned by best combo (Leaf 15, Acorn 40, Star 80), picked in the card. Note pattern, timing window, score rule, stamina rule, speed-up, upgrades, ticket rate and the snapshot (v:1, three fields added: perf, good, missAll) are unchanged. · NOT tested: a real phone or Chromebook (only emulated iPhone 12), sound by ear, the Learning-on quiz when stamina runs out (same call as before, not run), Easy and Hard difficulty, Acorn and Star on the stage (only seen in the card), records are per device (not in the cloud save). IDEAS LEFT for lap 2: a second song pattern or a hold note in its own mode with its own score key, a pause button, a costume for the Hopper.
- lap 1 · bounce · 38s · CLASSIC mode only (the picker and Skyward untouched). ROUGH: the start line used arrow characters and one long sentence (now four short lines, own start and end screens, says finger on touch), nothing showed how many Parachutes were left (drawn parachutes at the top right), there was no help: a How to play button on the start and end screens opens a card (Escape/Enter/Space/Got it leave it first; it cannot open during a run), and the end screen waits 0.7 s so the last key or tap cannot skip it. FEEL: platforms dip when landed on, springs squash, a cracked plank falls apart in two halves, coins pop "+25" with sparks (halves and sparks only with Animations on), a drawn parachute opens over the hopper with "PARACHUTE! N left", banners wait their turn (sky names, NEW BEST HEIGHT, new costume), height marks every 100 at the left edge, a gold dashed line at your best height, a run summary (points, height, coins, springs). ART: a meadow with two pines at the start, a sky that turns from day to sunset to a starry night with a moon (it used to jump to night at 1,000), puffy background clouds, outlined platforms (cloud, spring with a coil, glider with wings, cracked plank), outlined coins, ink frame, score pill. CONTENT: records on this device in localStorage `wl-bounce-rec` (best score, best height, most coins in a run, coins, springs, parachute saves, runs) and three costumes earned by best score (Scarf 500, Acorn Cap 1,500, Star Cape 3,000), picked in the card. Steering, gravity, landing, the platform mix, coins, score rule, Parachute and Springy Shoes upgrades, the Learning quiz, the `bounceBest` stat, ticket rate and the snapshot (v:1, three fields added: top, springs, saves) are unchanged. · NOT tested: a real phone or Chromebook (only emulated iPhone 12), sound by ear, the Learning-on quiz after a fall (same call as before, not run), the Acorn Cap and Star Cape in play (only seen in the card), the starry sky above 1,600 was looked at once but is not in the test, records are per device (not in the cloud save). IDEAS LEFT for lap 2: a timed climb or a daily sky with its own score key, a pause button, a trail choice.
- lap 1 · breakout · 38t · ROUGH: a finger could not move the paddle (mouse events only; now pointer events: slide to move, tap to launch), the power-ups were bare letters with no explanation and there was no help: a How to play button on the start and end screens opens a card (rules, numbered / TNT / gold-edge bricks, bosses only shrink the paddle, all eight power-ups with a picture and what they do; Escape/Enter/Space/Got it leave it first; it cannot open during play), own start and end screens with short lines (they say tap on touch), the end screen waits 0.7 s so the last key or tap cannot skip it. FEEL: "+points" pops on broken bricks, a pop for Slow / +1 Life / Multiball (they had no message), the paddle dips with a rising tone, paddle sparks, a ball trail and a small shake on a lost ball or a beaten boss (sparks, trail and shake with Animations on only). ART: a dusk sky with stars over two pine ridges (was a dark grid), outlined bricks in muted colours, drawn power-up capsules (arrows, three balls, heart, hourglass, flame, two bolts, bomb, magnet), outlined paddle and ball, lives as ball pips, ink frame. CONTENT: records on this device in localStorage `wl-breakout-rec` (best level, best score, best combo, bricks, bosses, power-ups, games) and three paddles earned by the highest level reached (Log 3, Mossy Stone 6, Gold Star 11), picked in the card. Ball physics, brick layouts, bosses, power-up effects and drop chances, score rule, combo, upgrades, the Learning quiz, the `brkLevel` / `bossKills` stats, ticket rate and the snapshot format are unchanged. · NOT tested: a real phone or Chromebook (only emulated iPhone 12 with synthetic touches), sound by ear, the Learning-on quiz after a lost ball (same call as before, not run), bosses 2 to 10 on the new background (only Big Brick was looked at), the Mossy Stone and Gold Star paddles in play (Stone was on in the test, Gold only seen in the card), the end screen's brick and power-up counts start again after a reload, records are per device (not in the cloud save). IDEAS LEFT for lap 2: a set of hand-made puzzle walls or a timed mode with its own score key, a pause button, drawn boss shots, a ball choice.
GP IN PROGRESS: bubble since 2026-12-20T23:16Z
