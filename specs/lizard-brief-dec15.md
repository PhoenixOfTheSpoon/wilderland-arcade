NEW DEVELOPED GAME: A 3D LIZARD CANNON GAME. PLAN FIRST, THEN WAIT FOR MY "go".

You are the builder chat for Wilderland Arcade (repo PhoenixOfTheSpoon/wilderland-arcade, branch main). Other chats (Cog Hollow runs, Sugar Siege, overnight chains) push to the same repo. Pull first and read the real code before planning.

WHAT I WANT
A brand-new Developed Game. You have a CANNON, and you fire LIZARDS at STRUCTURES. The structures are built from pieces with different materials and WEAK POINTS. They use real GRAVITY, so they wobble, crack, topple and fall down. DOGS are the enemies, hiding in and on the structures: knock them out by hitting them or by dropping the structure on them.
- The world and the action are full 3D. The upgrade screens are 2D SIDEBARS (panels at the sides of the screen) over the 3D view.
- Each kind of lizard does something different. My list: NORMAL, SPLIT (breaks into several lizards in mid-air), EXPLODE, HUGE (very big and heavy), SMALL (tiny, fast, gets through gaps), CHAIN REACTION (sets off things it touches, which set off the next), GRAVITY SWAP (flips or changes gravity around where it lands, so pieces fall the wrong way), BOUNCE (bounces around off everything). Add a few more of your own ideas in the plan (for example sticky, drill, freeze, magnet) and I'll pick.
- Structure pieces: several materials (for example wood, stone, glass, ice, metal), each with its own strength and weight. Weak points (joints, cracks, thin supports) are drawn so a player can learn to spot them. Hitting the right one should bring a lot down.
- Levels with stars (for example by dogs knocked out, lizards left over and damage done), worlds of levels, and upgrades bought in the sidebars: cannon power, aim guide, reload, more lizard slots, upgrades for each lizard kind.
- Give the game an ORIGINAL name (suggest 3 in the plan). The lizards and dogs are original characters with names and personalities.

WHAT THE CODE SAYS TODAY (verify it yourself, it may have moved)
- Build is 2026-12-34j (line 10 of "Wilderland Arcade.dc.html" + const BUILD). Bump both for every build; add a HANDOFF.md entry and a What's New line in qol.js.
- NOTHING in the repo uses WebGL, three.js or a physics engine yet. All games so far draw in 2D canvas. The main file loads support.js with a script tag; the big games load their own files when opened (Cog Hollow: ADDONS in cog-hollow.js).
- How a Developed Game opens: Cog Hollow is the model. openCog() in "Wilderland Arcade.dc.html" (~line 2619) checks the event lock (window.Arcade.blocks.game('cog')), kickUntil and downPassOK(), closes other games, goes full screen (xFs), and gives the game an api: cloud get/set into its OWN save (this.P.gdata.cog), liveKey/profKey/rebind, admin, lowFx (LOWFX), user, closed. Cog Hollow has no tickets. openSugar() and openWilds() are other overlay games to look at.
- Opening by tap: the launcher map near line 3180 (cog: () => this.openCog(), sugar, wilds, monty). The Developed Games zone is ZONES ~line 1100 (k:'dev', ids ['snowball','fishing','td','idle']) plus the XTRA cards (~line 1219: Sugar Siege, The Wilds, Monty's Mountains, Cog Hollow) with 96x64 drawn cabinet scenes (~line 1165). Lantern Watch and Dice and Deep were planned and never started; this game takes the next free slot in that row.
- Events (32m lesson): events-admin.js all() must list the new game, or LOCK EVERY GAME skips it. onBlocks / onDown must close it, and the shutdown screen must cover it.
- Cloud saves are gzip-compressed (32c) and must stay under the 900,000-character rule. A save only ever ADDS fields.

PLAN QUESTIONS (give your pick for each, I'll choose)
1. Libraries: suggest a 3D library (for example three.js, MIT licence) and a physics engine (for example cannon-es, MIT, or Rapier, Apache 2.0). Keep COPIES IN THE REPO (no CDN; school networks block them). Credit them with their licence files. Say how big they are and how they load (only when the game opens).
2. Performance on school Chromebooks and phones: maximum number of physics pieces per level, sleeping pieces, simple shapes, low-poly models, a low-detail mode (follow lowFx / LOWFX), a frame-rate target. Say what happens if WebGL is not available (a clear message, no crash).
3. Controls: touch and mouse: drag to aim and set power, release to fire; tap or click in mid-air to use a lizard's power (split, explode, gravity swap...). Camera: orbit, zoom, follow the shot, a replay of big collapses. Keyboard: list every key you want and CHECK EVERY KEY HANDLER for clashes. Arcade-wide keys are Y full screen, M music, R Rebirth Road, U Workshop, P Prize Counter, T chat, ? help, Escape menus, F8 Moderation, F9 Admin Abuse. Escape must leave a panel before it closes the game.
4. Rewards: should it pay arcade tickets, or have only its own coins like Cog Hollow? (Developed Games so far are their own worlds.) Leaderboard per level or total stars?
5. How many worlds and levels for the first version, and which lizard kinds unlock where.
6. Do dogs ever fight back (for example a big dog boss that throws things at the cannon)? If yes, my boss rules apply: telegraphs at least 0.6 s, safe gaps, 2 s breathers, a projectile cap, every phase different with its own stagger method, a variety bonus against spamming one attack, no hit over 40% of max hearts.

RULES (always)
- This is its OWN world: no Wilderland characters at all. The lizards are NOT Dumpling or any gecko from the Wilderland story, and no dog is Loki. No licensed characters or copied art. It must NOT look like Angry Birds or copy its names, art, slingshot or level layouts: a cannon, our own lizards and dogs, our own look.
- No gore. Dogs that are knocked out go dizzy, poof into a little cloud or run off home. No blood, no injuries shown. Funny, not mean.
- No emojis anywhere. Original art in the house style, carried into 3D: bold clean dark outlines (an outline or toon shader), flat muted warm colours (tan, sage, warm brown, soft grey) with only 1-2 strong accents per scene, one light source with one flat darker shade, simple round characters with small solid black dot eyes set apart, a tiny flat line mouth, no nose, thin noodle limbs, deadpan expressions. Pose-to-pose animation with holds, blinks and idle breathing; deadpan comic timing. The 2D sidebars use the same style.
- Music: original (or properly licensed and credited). The game has its own tune, and area music always plays inside it. Never use "Hex Pup Hustle".
- Must work on phones, school Chromebooks and touch screens, and save after a reload. No real money, no ads.
- Never reset or delete player progress; old saves load unchanged.
- The game's admin controls (skip level, give coins, unlock all) show only inside this game.
- If anything needs a Firestore rules change (for example a leaderboard), say so and send me the WHOLE firestore.rules file. I publish rules by hand.

HOW TO WORK
- FIRST send me a SHORT PLAN: 3 name ideas, the libraries and their sizes, the performance budget, controls, the lizard list (mine + your extras), materials and weak points, how dogs are knocked out, worlds and levels, upgrades and prices, rewards, save design, the build order in stages, and your answers to the plan questions. Then STOP and wait for my "go".
- After "go", build in stages, each one playable, tested, pushed and live-checked with its own build number: 1) the 3D scene, cannon, aiming, normal lizard, one structure with physics, one dog, win/lose, save; 2) materials and weak points, more structures, the first world of levels with stars; 3) the lizard kinds; 4) the 2D upgrade sidebars and the cabinet in the Developed Games row; 5) more worlds, polish, music, replays. Stop and ask only for things that need my approval.
- Build in NEW files (for example <game>.js, <game>-levels.js, <game>-lizards.js, vendor/ for the libraries) and hook into "Wilderland Arcade.dc.html" with as few lines as you can, the way openCog does. git pull before every commit, rebase, never force-push, never undo other chats' work.
- Tests: Playwright tests in dev-tests/ (lib.js; Chrome at /usr/bin/google-chrome). Cover opening and closing the game, a shot that knocks a dog out, each lizard's power, save + reload, the event lock and shutdown closing it, the low-detail mode, and touch aiming. Note that the test Chrome may not have a GPU: make sure the game still runs with software WebGL and say if a test had to be skipped.
- Write specs/<game>.md and leave a HANDOFF.md entry for each stage. Copy changed files to the arcade artifact as usual.