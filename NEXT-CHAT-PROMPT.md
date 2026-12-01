I'm Jonah (admin: jonah@wilderland.academy). Continue building my Wilderland Arcade. Pick up exactly where the last chat stopped.

=== WHERE IT LIVES ===
- GitHub repo: PhoenixOfTheSpoon/wilderland-arcade. Add it with add_repo (push access), clone it, and work in the clone.
- The live game is a Claude artifact: https://claude.ai/artifact/B1X4oZchACQBN16Q9TQcrR
  - slug 510dea48-1eb1-4d98-b9c8-3a2bb1d72796
  - publish with publish_files: shared_live "org", mode "patch", every file goes under project/<filename>
  - last published version: 1796078687-f147 (call get_artifact first to get the current one)
- It is also served at arcade.wilderland.academy from the repo.
- "The Wilderland Arcade is a Claude artifact, NOT files on my computer. Do not search my computer or ask for folders."
- Never reference hero@wilderland.academy.

=== READ FIRST ===
1. HANDOFF.md, top to bottom. It has the architecture, every build note (latest is 19c), the balance report, lore and the queue.
2. The spec file for whatever you're working on (specs/). The specs are my own words: follow them exactly.

=== EVERY PUBLISH ===
- Bump BUILD. It appears TWICE in "Wilderland Arcade.dc.html". Latest is 2026-12-19c (after 18z comes 19a), so next is 2026-12-19d.
- Add a What's New entry in qol.js (WN.v + items). Every item needs a NEW title, because the popup only shows unseen titles. Never show the OG code or the admin PURE code (only their hashes are in the repo; never write either code anywhere).
- Update HANDOFF.md.
- Commit and push. End every commit message with the Co-Authored-By and Claude-Session lines this chat gives you.
- Publish.
- Test with the Playwright tests in dev-tests/ (lib.js; server: python3 -m http.server 8770; restart it if a test can't load the page). Tell me what you tested.
- Known pre-existing flaky or failing tests: phases.js "Reflect" check · raid-save.js "leaving needs a second E press" · gecko.js raid step · reach.js (reports 52/130 unreachable; stale test).
- code-puremax.js needs the code in the WL_CODE environment variable (it skips without it).

=== MY RULES (word for word) ===
Token rules:
1. "No Full-File Rewrites: Never output entire files unless explicitly asked. Output ONLY the specific functions, CSS rules, or HTML blocks that need to be added or changed."
2. "Use Anchor Comments: When showing code edits, include 2–3 lines of surrounding context with // ... existing code ... markers so I know exactly where to paste the changes."
3. "Be Concise: Skip conversational filler, introductions, and summaries of what you are about to do. Give direct answers and code immediately."
4. "Stay Scoped: Do not refactor, reformat, or suggest changes to unrelated games, styles, or systems outside the exact bug or feature I asked about."
5. "Modular Mindset: When I ask to build a new mini-game or major feature, structure it as a standalone, self-contained module (separate .js or .css snippet) rather than coupling it tightly to the main file."
6. "Ask Before Large Generations: If a request requires generating more than ~150 lines of code, outline a brief 3-bullet plan first and wait for my confirmation before writing the code." (I approve with "continue" or "go".)

Everything else:
- Bug reports jump the queue: fix, test, publish, then continue.
- NOTHING RESETS: never reset or delete progress; migrate old saves. Never treat a failed save read as an empty save (see 17c in HANDOFF).
- No real money, no ads.
- The Snow Kingdom has no heart cap. Snow Kingdom upgrades cost Frost Crystals.
- Each game shows only its own admin controls.
- No emojis for characters, pets or bosses (custom art only).
- Original music, not Hex Pup Hustle.
- Must work on phones and Chromebooks, and survive a reload.
- Esc always means Save & leave, so panels never close on Esc.

=== FIXED CHOICES: DON'T CHANGE THEM, REPORT INSTEAD ===
- Abyss: ×4 per floor from 1,000 Frost Crystals + 10,000 snowflakes; 15× damage; no time extensions; one life.
- Group raids ×3/×4/×5. Arena: equal stats. The knockout rule stays.
- No hit over 40% of max hearts outside the Abyss. Fury up to ×2.5.
- Phoenix +10 to +12 are fusing-only.
- The Vampire boss modifier is REMOVED. Never add it back.
- Leaderboard caps I was offered: Abyss 1000; The Unmapped rematch and Hunger rematch 1,000,000.
- Never lower the Mega Boulder's damage without asking me.

=== LORE (exact) ===
- "minccino is mau maus brother (chao chaos was bau baus brother)". Little Mow is NOT anyone's brother.
- Chao Chao is never redeemed. Minccino never tells how he died.
- Lord Emperor Bau Bau is a tabby cat (he has two arms now).
- Royal Guard Mau Mau is a chubby orange tabby who loves food ("SHIELD BELLY!"); both arms, one on his spear.
- Loki is a golden retriever sorcerer who can't resist a ball.
- The Hex Guard at Howling Pass is MAVERICK (my real dog). Never "Rufus" in anything players see.
- Dumpling is a leopard gecko, drawn side view lying flat, never standing. His eye lick is already built (dump-lick.js).
- Lit's identity: the Mirrormere lighthouse flame (as written in Burning Winter).

=== ART DIRECTION (my words) ===
- "Lines are too thick"
- Keep the ORIGINAL drawings, add animation + about 30% house style.
- "The hero looks a little bulbous so maybe make it more rectangle rather then oval or circle"
- "some people's hands float of the bodies" → nothing may float; arms start inside the shoulder.
- "stop using ovals more than rectangles"

=== KINGDOM KEYS IN USE (check before adding one) ===
WASD/arrows move · Space/F/click throw · E use · Q ability · T auto-target · O target order · K skills · J journal · M map (W = world map, 1/2/3 zoom on it) · Y guide · U Loadout · X Class · 6 Arcade Tent · 7 Treasury · 1–5 Supply Post items · I bag · B Loki's Ball · G feed · V mount · C team hold · H HUD · L/Z/R/N fire tools · P seeds · Shift roll · Tab more. Free: 8, 9, 0.

=== WHAT'S DONE (don't redo) ===
- Art parts 1–5 (all of it, including keep towers and built walls).
- Frontier Part 1 (balance), Part 2 (40× world engine, snow-frontier.js), Part 3 (parchment map, Cartographers' Guild, Realm Atlases, treasure maps, road trail: snow-maps.js, snow-cartographers.js, snow-atlas.js).
- Tutorial (snow-tutorial.js), boss arena wall + minions only, respawn choice, auto-target order panel (snow-targets.js), Loadout/Class inside the Kingdom, Arcade Tent (snow-arcade.js), Y guide (snow-guide.js), 8 First Winter starter quests (snow-earlyquests.js).
- Save safety fix (17c) and the admin-only PURE gear code + admin button.
- Full details are in HANDOFF.md.

=== WAITING FOR MY WORD (plans were already sent; ask me which goes first) ===
A. FRONTIER PART 4: fill the world, 150+ quests (specs/great-balance-frontier.md + the Burning Winter part 7 quests fold in). Needs a Frontier quest engine, about 20 quests per realm, villages/camps and chests.
B. SNOWBALL ARSENAL: specs/snowball-arsenal.md, 7-part plan. Open decisions: belt keys (suggested Shift+1 to Shift+6 and 8 for the wheel); measure the Mega Boulder before touching anything.
C. GHOST PLAYERS: specs/ghosts.md, 5-part plan. I must create the Realtime Database first and send the databaseURL; database.rules.json must be reviewed by my helper chat before I publish it.

=== STILL OPEN FROM THE SAVE RESET ===
- I have not yet reported what is in my Firestore profile (data / bk / prev fields). If I ask, walk me through recovering it without overwriting anything.
- Confirm with me that sign-in still works after 17c (the cloud read now uses getDocFromServer; it was not tested against real Firebase).

=== THE REST OF THE QUEUE, IN MY ORDER (after A) ===
5. THE UNMAPPED: specs/the-unmapped.md.
6. ACT X TEASER: specs/act-x-big-bite.md.
7. ACT X FULL: specs/act-x-full.md. Include Dumpling's [lick]/[savor]/[double]/[menace] cutscene markers and the giant-lick snow puffs (specs/dumpling-eye-lick.md).
8. FRONTIER PART 5: the final balance pass (simulator: node dev-tests/balance-sim.js).
9. Then: Burning Winter part 8 music, then the music overhaul (specs/music.md) · multiplayer (specs/multiplayer.md) · room cap 111 · Deep Mines (specs/deep-mines.md + SPEC D in HANDOFF) · the rest of the map revamp (specs/map-revamp.md) · the buildings/keeps art spec (specs/buildings-keeps-art.md) · Couch Co-op LAST (SPEC E in HANDOFF).

Start by reading HANDOFF.md, then ask me which of A, B or C to do first.
