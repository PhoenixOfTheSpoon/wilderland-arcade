# The lizard cannon game (working name: TAILSPIN BATTERY)

Jonah's brief of Dec 15, 2026 is in specs/lizard-brief-dec15.md (read it first: its RULES section always applies). He said "go" to the builder chat's
plan on Dec 15 13:35 without choosing a name: "Tailspin Battery" is used until he picks (the other two offered: "Lizard Lob", "The Basking Barrage").
STAGE 1 IS BUILT (34n). Game id / save key: `liz` (this.P.gdata.liz). Files: lizard.js (core), lizard-levels.js, lizard-lizards.js, vendor/.

## Decisions (his "go" accepted these)
- Libraries, COPIES IN THE REPO under vendor/ with their licence files, loaded only when the game opens: three.js (MIT) and cannon-es (MIT).
  (Rapier was turned down: a 1.5 MB+ WebAssembly file some school filters block.) Get them with npm, record the exact sizes here.
- Performance: at most 60 physics pieces a level (40 in low-detail mode, which follows the arcade's lowFx / LOWFX); pieces sleep when still; boxes,
  cylinders and balls only; target 30 frames a second on a school Chromebook; low-detail = no shadows, lower pixel ratio. No WebGL: a clear message
  card with a Close button, never a crash.
- Controls: drag back from the cannon to aim and set power, release to fire; tap / click in mid-air for the lizard's power; two-finger drag or
  right-drag orbits, pinch or wheel zooms; the camera follows the shot and replays big collapses. Keys: arrows aim, Space fires and triggers the
  power, 1-9 pick a lizard, Q / E orbit, Z / X zoom, Escape leaves a panel before the game. Retry is a BUTTON (R is arcade-wide). CHECK EVERY KEY
  HANDLER before using a key (arcade-wide: Y, M, R, U, P, T, ?, Escape, F8, F9).
- Lizards (12): Normal, Split, Explode, Huge, Small, Chain Reaction, Gravity Swap, Bounce (his) + Sticky, Drill, Freeze, Magnet (ours). Each an
  original character with a name and a deadpan personality. NOT Dumpling or any Wilderland gecko.
- Materials: glass (shatters, light), ice (brittle, slippery, medium), wood (medium, light), stone (strong, heavy), metal (very strong, very heavy).
  Weak points are DRAWN: cracked joints, thin props, rope ties; they break at a fraction of the normal force.
- Dogs (original, named; no dog is Loki): knocked out by a direct hit, a falling piece or a long fall; they go dizzy, poof into a cloud or trot home.
  No gore. One BOSS dog at the end of each world throws tennis balls at the cannon, under Jonah's boss rules (telegraphs of 0.6 s or more, safe gaps,
  2 s breathers, a projectile cap, every phase different with its own stagger method, a variety bonus, no hit over 40% of max hearts).
- First version: 3 worlds x 10 levels, 3 stars a level (dogs out, lizards left, damage). World 1 unlocks Normal, Split, Explode, Small; world 2
  Huge, Bounce, Sticky, Drill; world 3 Chain Reaction, Gravity Swap, Freeze, Magnet.
- Upgrades in 2D SIDEBARS over the 3D view: cannon power, aim guide, reload, lizard slots, three levels for each lizard kind; 50 to 5,000 coins.
- Rewards: the game's OWN coins, no arcade tickets. Leaderboard by total stars: check firestore.rules at stage 4; if it needs a change, do NOT
  publish: put the WHOLE file in specs/ and write a numbered question in MORNING-REPORT.md.
- Save: gdata.liz = {v, coins, stars:{level:n}, up:{...}, unlocked, settings}; only ever ADD fields. Admin controls (skip level, give coins, unlock
  all) show only inside this game.
- It must not look like Angry Birds: a cannon, our own lizards and dogs, our own look. Original music; never "Hex Pup Hustle".

## Stages (each playable, tested, pushed and live-checked with its own build number)
1. The 3D scene, cannon, aiming, the Normal lizard, one structure with physics, one dog, win / lose, save. Opening like openCog (event lock, kickUntil,
   downPassOK, full screen, its own cloud save); events-admin.js all() must list the game; onBlocks / onDown close it; the shutdown screen covers it.
2. Materials and weak points, more structures, the first world of levels with stars.
3. The lizard kinds.
4. The 2D upgrade sidebars and the cabinet in the Developed Games row (ZONES / XTRA cards, a 96 x 64 drawn cabinet scene).
5. More worlds, bosses, polish, music, replays.
Tests (dev-tests/, lib.js): open and close, a shot that knocks a dog out, each lizard's power, save + reload, the event lock and shutdown closing it,
low-detail mode, touch aiming. The test Chrome may have no GPU: make it run on software WebGL and say if a test had to be skipped.

## Done
- Stage 1: build 2026-12-34n (lizard.js; vendor/three.module.min.js 670,681 bytes, vendor/cannon-es.min.js 125,069 bytes, licences beside them; test dev-tests/lizard.js, 13 checks, ran on software WebGL). openLiz() in the dc.html (modelled on openCog), a card in the XTRA row, events-admin.js all(), onBlocks and onDown close it. Three levels (1-1 to 1-3), the Normal lizard (Pim), wood and stone, dogs knocked out by a hard hit or a fall of more than 1.1, stars (3 if 60% of the lizards are left, 2 if any, else 1), 10 coins a new star. Cannon speed 8 + 9 x power, angle 0.25 + 0.55 x power radians (first guess). NOT in stage 1: mid-air powers, weak points, sidebars, music, replays, bosses, admin controls, a leaderboard. Not tested: low-detail mode, the shutdown screen closing it, a real phone or Chromebook.
- Stage 2: build 2026-12-34o. Materials (hp = strength; a knock = impact speed x sqrt(other weight, at most 8)): glass 8, ice 14 (slippery), wood 26, stone 46, metal unbreakable; a weak piece has 30% and is drawn with a red rope tie and cracks. Broken pieces puff away and everything wakes. World 1 "The Backyard": ten levels (1-1 to 1-10, built with tbl()), a Levels card (a level opens when the one before has a star). KEYS CHANGED at Jonah's request: arrows move the camera; A / D turn the cannon, W / S power. Test dev-tests/lizard2.js (8): every level stands for 8 s untouched. All numbers are first guesses.
- Stage 3: build 2026-12-34t. KINDS in lizard.js: normal Pim, split The Triplets (tap: three), explode Fizz (tap or hit: blast radius 3.6), small Dot (r 0.18, speed x1.3), huge Boulder (r 0.62, weight 26), bounce Boing (restitution 0.88, lives 9 s), sticky Gum (LockConstraints between up to 4 pieces within 1.9 of the hit), drill Auger (breaks the first non-metal piece and keeps its speed), chain Domino (the touched piece pops after 0.35 s and sets off neighbours within 1.9, at most 7 deep), gravity Upsy (pieces within 5 get an upward pull for 3 s), freeze Brr (pieces within 2.6 become ice), magnet Clink (tap: stone and metal within 7 pulled toward it for 2.5 s). Unlock: 2 total stars a kind (0, 2, 4 ... 22), NOT by world as first planned, because only world 1 exists. Picker at the bottom left (data-lz-kind). Also since stage 2: the cannon slides left / right (34r), arrows move the camera (34o). Test dev-tests/lizard3.js (13). All numbers are first guesses.
- Build 2026-12-34v (Jonah's Dec 15 feedback): 30 levels in 3 worlds (LEVELS; builders tbl, wall, pyr, tnt, pad, saw); each level has a BAG (lz letters > L.q > S.bag) and the player picks the order (the picker shows only that level's kinds with counts; this REPLACES unlocking kinds by stars); a card for each new kind (S.sv.seen); barrels (burst radius 2.6), bouncy pads and pivots are fixed parts; dog kinds h (hard hat, two knocks), t (tiny), w (big, weight 6); Close moved into the Levels card; HUD shows level and dogs only; cannon speed 8 + 13 x power; Explode radius 2.5 force 6; Gravity Swap 1.2 s, reach 3, pull 12.5. Tests: lizard.js 13, lizard2.js 9, lizard3.js 14. The queue for what comes next is specs/lizard-roadmap.md.
- L1, build 2026-12-34w (scheduled builder, Dec 15): MATERIALS straw (hp 4, weight .5, yellow with twine bands), brick (hp 36, weight 2.4, red-brown with mortar bands), rubber (never breaks, weight 2, bounce .85 against everything else, .3 against rubber; teal). HANGING WEIGHT (material 'weight'): a ball, radius .45, mass about 5.8, never breaks, hangs from the piece before it in the level list by a rope (a distance constraint that only pulls, drawn as a thin cylinder; S.ropes). The rope is cut when a lizard comes within its radius + .1 of the rope line, or when either end is gone; the weight has damping .35 so it stops swinging; a falling weight sends a dog home at 60% of the usual hit speed. BUILDERS room (four posts .4 x 1.5 and a 2.6 x .3 x 2.6 slab), roof (two stepped slabs), bridge (two piers 1 x 2 x 1 at z -2.4 and +2.4, a .4 middle prop, a deck in two halves at height 2.15), hang (two posts .6 thick, a wood beam 3.8 long, the weight), dogIn (a dog inside a room). WORLD 4 "The Old Farm", levels 4-1 to 4-10 with bags: nn, nnh, nnn, nsn, mn, nen, bnn, mns, nnseh, nnsedh; most pieces + dogs in a level: 31. A card for each new part (MAT[m].d; shown once; sv.seenM is the only new save field). dev-tests/lizard-win.js (a tool, not a test) found a win for all ten with their bags; 4-1 can be won with one lizard (a teaching level), the others took 2 to 4 shots in its search. Tests: lizard.js 13, lizard2.js 9 (all 40 levels stand 8 s), lizard3.js 14, lizard4.js 11 (new). NOT done or tested: cards for the OLDER parts (glass, ice, barrels, pads); low-detail mode; real devices; whether world 4 is too easy (the search won several levels at low power). All numbers are first guesses.
