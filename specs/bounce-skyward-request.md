BOUNCE UP: SKYWARD, a giant open-world RPG expansion for the arcade game Bounce Up (games-more.js, id 'bounce'). Read HANDOFF.md first. Repo: PhoenixOfTheSpoon/wilderland-arcade (branch main). This is the ARCADE game Bounce Up, NOT the Snow Kingdom. GIANT build: send me a short plan (parts + a sketch of the world map + the RPG numbers), then wait for my "go".

=== 0. GROUND RULES ===
- Other chats work in this repo. Build the expansion in NEW files (e.g. bounce-rpg.js, bounce-rpg-world.js, bounce-rpg-zones.js, bounce-rpg-combat.js, bounce-rpg-items.js, bounce-rpg-story.js, bounce-rpg-art.js) and keep games-more.js changes small (a mode picker that loads the new files). git pull before every commit, small commits, rebase on conflicts, re-run tests, never force-push, never undo other chats' work. Add a line to HANDOFF.md.
- KEEP CLASSIC BOUNCE UP EXACTLY AS IT IS: same physics, same scoring, same leaderboard, same Learn quiz revive, same save/resume. Players' BEST scores and the bounceBest stat are never touched. Classic becomes "Classic" on a mode picker, and the new RPG is "Skyward".
- NEVER reset or delete progress. Everything in Skyward saves and survives a reload (position, level, stats, gear, inventory, party, quests, choices), using the existing api.snap / resume system plus the normal profile save. Up to 3 Skyward save slots.
- My arcade rules:
  - hearts/lives cap at 20 (chutes from the Workshop "life" upgrade count as lives);
  - the Workshop upgrades (spring, magnet, life) still apply in both modes;
  - tickets at the game's normal rate (rate 0.03, target 3000), with a cap so Skyward can't be farmed (propose it, in line with The Great Balance);
  - no real money, no ads;
  - this game shows ONLY its own admin controls;
  - works on phones (drag/tilt + tap + on-screen buttons) and school Chromebooks (arrows / A D, Space, a few letter keys);
  - music original or properly credited, and each zone's music always plays;
  - stories can be dark and sad, never gory.
  - Boss rules:
    - telegraphs at least 0.6 s, safe gaps, 2 s breathers;
    - a projectile cap;
    - every phase different, each with its own way to stagger it;
    - a variety bonus against spamming one attack;
    - no single hit over 40% of max hearts.
- NO EMOJIS: replace the coin emoji in the HUD too. Custom art only, in the house style:
  - bold even black outlines with rounded ends;
  - flat muted warm colours with 1-2 strong accents;
  - one light source + one flat darker shade;
  - simple round characters with small black dot eyes and a tiny flat line mouth;
  - pose-to-pose animation with holds, blinks and idle breathing;
  - pre-rendered to caches.
  The hero stays the round green hopper with the yellow belly (propose a name for him).

=== 1. THE RPG CORE ===
- LEVELS AND XP: the hero levels up from 1 to 50 by beating enemies, finishing quests, finding secrets and exploring new places. Each level up: +stat points and a skill point. A clear level-up moment (a big bounce, a chime, deadpan "Ding.").
- STATS (propose exact formulas in the plan):
  - BOUNCE (jump height and stomp damage);
  - AGILITY (air control, dash, dodge);
  - HEART (max hearts, up to the 20 cap);
  - LUCK (crits, loot, coins);
  - FOCUS (ability energy).
- CLASSES: choose one in Puffton after the first boss (you can change later at a cost):
  - the STOMPER (heavy hits, ground pound, tanky);
  - the SKYDANCER (speed, combos, dashes);
  - the WINDCALLER (gusts, ranged wind blasts, crowd control);
  - the TINKERER (gadgets: spring traps, balloon bombs, a little helper drone).
- SKILL TREES: each class has a tree of about 20 skills in 3 branches (active abilities + passives), with a respec option.
- COMBAT (action, platformer style, not turn-based):
  - stomp enemies by bouncing on them (the core attack, like Bounce Up's feel);
  - class abilities on 2-3 buttons with cooldowns;
  - a dodge, enemy HP bars, damage numbers (toggle);
  - crits, combos for chaining stomps without touching a cloud;
  - status effects (soaked, zapped, dizzy, sticky).
- HEARTS: you have hearts (max 20). Falling off the world or losing all hearts sends you back to the last bird-nest checkpoint with a small coin loss and no item loss, never a reset. Chutes still let you glide back up once per chute.
- ENEMIES have levels, families and weaknesses (wind beats flyers, stomps beat shelled ones, etc.), and the zones have recommended levels (but you can go anywhere you can reach).

=== 2. LOOT + GEAR ===
- Gear slots: hat, cape, boots, belly charm, two trinkets.
- Rarities: Common, Uncommon, Rare, Epic, Legendary for Bounce Up loot. Keep this separate from the arcade prize-counter rarities: don't change those, and nothing here touches Cosmic or Wilderland prizes, Golden Stars or capsules.
- Random stat rolls within fixed ranges, a few named Legendary items with special effects (e.g. "Boots of the Last Kite: your third jump in the air is free"), and set bonuses for 3-piece sets.
- Gear changes how the hero LOOKS (hats and capes are drawn on him).
- INVENTORY with sorting/filters, compare-before-equip, "sell junk" and favourite locks.
- CRAFTING at the Puffton workshop: materials from enemies and zones; upgrade gear (+1 to +10) and reroll one stat.
- SHOPS: buy, sell and buy back. In-game coins and feathers only.

=== 3. PARTY + PEOPLE ===
- Recruit up to 2 companions (from about 6) who follow you and fight with simple AI. Each has a personality, a personal quest, and their own small gear and level:
  - a grumpy crow who used to be a boss;
  - a kite who's lost her string;
  - a cloud-baker with a rolling pin;
  - a retired lightning bolt;
  - a moth from the Aurora Fields;
  - a tiny robot from the Moon.
  All custom art, house style.
- Companions chat with each other while you explore (short deadpan lines), react to your choices and have a friendship level that unlocks their best ability.
- DIALOGUE with choices: talk to people (E or tap) and pick replies. Some choices change quests, who joins you, prices, and parts of the ending (propose 3-4 endings). No typed text anywhere.

=== 4. THE SKYWARD WORLD ===
- One big connected world that goes UP and SIDEWAYS: about 20+ screens wide and thousands of metres high, hand-designed zones (plus some seeded filler). Explore left and right, find side areas, go back down, and climb up again.
- Zones, bottom to top, each with its own look, music, enemies, people, dungeon, boss and secrets (recommended levels in the plan):
  1. Treetop Meadows: the start; leaves, bouncy mushrooms, friendly birds.
  2. Puffton, the Cloud Village: the HUB; shops, the class hall, crafting, the inn, your nest home.
  3. Windy Heights: gusts that push you (with visible wind lines), kites to ride.
  4. Rainbow Rapids: rainbow slides, conveyor clouds, waterfall updrafts.
  5. Thunder Peaks: storm clouds, lightning (always telegraphed at least 0.6 s), slippery wet clouds.
  6. The Kite Kingdom: a whole kingdom of kites and strings, the Kite King's castle, a second town.
  7. Aurora Fields: night, glowing clouds that only appear while the aurora flickers.
  8. The Starfall Belt: falling stars to ride, star shards.
  9. The Moon: low gravity, craters, a strange quiet, a moon base.
  10. Beyond the Moon: a teaser for a future update.
- DUNGEONS: one per zone (a cloud cave, a storm tower, a kite labyrinth, a moon crater), each a hand-made level with puzzles, a mini-boss, a treasure room and a shortcut back.
- New platform types across the zones: bounce mushrooms, ice clouds (slide), rain clouds (slippery), conveyor clouds, balloon lifts, trampolines, crumbling clouds that rebuild, cloud bridges, teleport rings, gravity-flip zones, wind tunnels, sticky honey clouds, moving cloud trains.
- MOVEMENT UNLOCKS that open the world: Double Jump, Umbrella Glide, Ground Pound (smash cracked clouds), Wall Bounce, Air Dash, Balloon Grapple, Moon Hop. Each one opens areas you couldn't reach before, and each has a short tutorial room. They work on touch and keyboard.
- BALLOON STATIONS for fast travel; BIRD NESTS as checkpoints and save points.
- A MAP screen: fog of war, nests, stations, dungeon entrances, quest markers, % explored per zone.
- Day and night cycle (some enemies, people and quests only at night).

=== 5. STORY: "THE LAST KITE" ===
- Something at the top of the sky is pulling every kite string loose, and the sky islands are drifting apart. Climb zone by zone, help each place, meet the Kite King, find out what's waiting on the Moon.
- About 10 main chapters + 60 side quests across the zones (find, deliver, race, rescue, solve, protect, choose). Funny and deadpan, with real sad moments, never gory.
- Choices matter (section 3). There are 3-4 endings, and an epilogue that shows how Puffton and your companions ended up.
- Write the story outline and the endings in the plan for my OK before building the scenes.

=== 6. BOSSES ===
- One boss per main zone, plus dungeon mini-bosses:
  - the Big Crow;
  - the Gust Giant;
  - the Rainbow Serpent;
  - the Thunderhead;
  - the Kite King's tangled champion;
  - the Aurora Moth Queen;
  - the Star Eater;
  - the Moon Keeper (final).
- Every boss follows my boss rules: telegraphs at least 0.6 s, safe gaps, 2 s breathers, a projectile cap, every phase different with its own way to stagger it (stomp its head, ground-pound a weak spot, reflect something back with wind), a variety bonus, and no hit over 40% of max hearts.
- Boss rewards: XP, a guaranteed Epic+, a movement unlock or key item, and the next zone opens.
- After the story: HARD versions of every boss (rematch board with times) and an endgame tower.

=== 7. ENDGAME ===
- THE ENDLESS SKY TOWER: floor after floor of seeded challenge rooms, harder each floor, with a leaderboard for the deepest floor.
- New Game+ on a save slot: keep level and gear, enemies stronger, new Legendary items.
- Bounty board in Puffton: hunt named elite enemies.
- Leaderboards for Skyward: highest Sky Tower floor, fastest story, highest level. They're separate from the CLASSIC leaderboard, which stays exactly as it is.
- Achievements for both modes.

=== 8. LEARN MODE ===
- Classic keeps its "answer to bounce back up" quiz exactly as now.
- Skyward: the Puffton library owl gives Learn questions that unlock small bonuses (bonus XP, a free chute, a crafting material). It respects parent controls and time limits completely.

=== 9. TECH + UI ===
- Stream the world in chunks: only nearby chunks are loaded and drawn; free what you leave behind.
- A smooth camera in both directions with look-ahead when falling or flying.
- Keep Bounce Up's feel: the same snappy jumps and squash/stretch.
- Clean RPG menus that work on a phone: character (stats, level, class), skills, gear, inventory, party, quests (journal with tracking), map, settings. One pause menu opens them all.
- Performance budget: a steady 50+ fps at 1366x768 on a school Chromebook with a boss and the party on screen. Low effects mode simpler (fewer particles, no parallax).

=== 10. ADMIN (Bounce Up admin ONLY) ===
- Teleport to any zone; set level/XP/stats; give items of any rarity, coins, feathers or chutes (up to the 20 cap); unlock all moves, stations, companions and classes; start any boss at any phase; set the day/night time; show chunk loading and fps.
- Classic scores can't be edited from here.

=== 11. TESTS ===
- dev-tests/bounce-rpg.js:
  - Classic is unchanged (same physics, scoring, leaderboard, bounceBest, quiz, save/resume);
  - Skyward saves and reloads level, stats, gear, inventory, party, quests and choices in all 3 slots;
  - XP and level-ups work, stats apply, skill trees and respec work;
  - all 4 classes play;
  - loot rolls stay in range and never touch arcade prize rarities;
  - crafting upgrades and rerolls work;
  - companions follow and fight;
  - dialogue choices change the right quests and endings;
  - hearts never go over 20 and falling never loses items;
  - every zone and dungeon is reachable with the right moves;
  - every boss follows the boss rules;
  - ticket earnings respect the cap;
  - no emoji anywhere in the new files;
  - fps budget holds;
  - screenshots in dev-tests/art/bounce-*.png at 390x844 and 1366x768.
- Run the old arcade tests too.
- What's New entry with a NEW title (e.g. "Bounce Up: Skyward").
- Update HANDOFF.md and write the full spec in specs/bounce-skyward.md.

Plan (short): e.g. 1 the mode picker + Skyward engine (chunks, camera, checkpoints) + the RPG core (levels, stats, hearts) → 2 Treetop Meadows + Puffton + combat + the first boss + classes → 3 loot, gear, inventory, crafting, shops → 4 Windy Heights + Rainbow Rapids + their dungeons and bosses + movement unlocks → 5 companions, dialogue choices, side quests → 6 Thunder Peaks, the Kite Kingdom, Aurora Fields + dungeons + bosses → 7 the Starfall Belt, the Moon, the final boss, the endings → 8 endgame (Sky Tower, New Game+, bounties, hard bosses, leaderboards) → 9 tests, speed pass, screenshots. Then wait for my "go" (and my OK on the story, the endings and the RPG numbers).