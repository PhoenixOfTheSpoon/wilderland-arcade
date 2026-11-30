I'm Jonah (admin: jonah@wilderland.academy). Continue building my Wilderland Arcade. Pick up exactly where the last chat stopped.

=== WHERE IT LIVES ===
- GitHub repo: PhoenixOfTheSpoon/wilderland-arcade. Add it with add_repo (push access), clone it, and work in the clone.
- The live game is a Claude artifact: https://claude.ai/artifact/B1X4oZchACQBN16Q9TQcrR
  - slug 510dea48-1eb1-4d98-b9c8-3a2bb1d72796
  - publish with publish_files: shared_live "org", mode "patch", every file goes under project/<filename>
  - last published version: 1796060504-fafb (call get_artifact first to get the current one)
- "The Wilderland Arcade is a Claude artifact, NOT files on my computer. Do not search my computer or ask for folders."
- Never reference hero@wilderland.academy.

=== READ FIRST ===
1. HANDOFF.md, top to bottom. It has the architecture, every build note (latest is 16k), the balance report, lore and the queue.
2. The spec file for whatever you're working on (specs/). The specs are my own words: follow them exactly.

=== EVERY PUBLISH ===
- Bump BUILD. It appears TWICE in "Wilderland Arcade.dc.html". Latest is 2026-12-16k, so next is 2026-12-16l.
- Add a What's New entry in qol.js (WN.v + items). Every item needs a NEW title, because the popup only shows unseen titles. Never show the OG code (originalgato).
- Update HANDOFF.md.
- Commit and push. End every commit message with:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01BjHCf6GFQQdkVyVFV9xz3P
- Publish.
- Test with the Playwright tests in dev-tests/ (lib.js; server: python3 -m http.server 8770; restart it if a test can't load the page). Tell me what you tested.
- Known pre-existing flaky or failing tests:
  - phases.js "Reflect" check
  - raid-save.js "leaving needs a second E press"
  - gecko.js raid step

=== MY RULES (word for word) ===
Token rules:
1. "No Full-File Rewrites: Never output entire files unless explicitly asked. Output ONLY the specific functions, CSS rules, or HTML blocks that need to be added or changed."
2. "Use Anchor Comments: When showing code edits, include 2–3 lines of surrounding context with // ... existing code ... markers so I know exactly where to paste the changes."
3. "Be Concise: Skip conversational filler, introductions, and summaries of what you are about to do. Give direct answers and code immediately."
4. "Stay Scoped: Do not refactor, reformat, or suggest changes to unrelated games, styles, or systems outside the exact bug or feature I asked about."
5. "Modular Mindset: When I ask to build a new mini-game or major feature, structure it as a standalone, self-contained module (separate .js or .css snippet) rather than coupling it tightly to the main file."
6. "Ask Before Large Generations: If a request requires generating more than ~150 lines of code, outline a brief 3-bullet plan first and wait for my confirmation before writing the code." (I approve with "continue".)

Everything else:
- Bug reports jump the queue: fix, test, publish, then continue.
- NOTHING RESETS: never reset or delete progress; migrate old saves.
- No real money, no ads.
- The Snow Kingdom has no heart cap. Snow Kingdom upgrades cost Frost Crystals.
- Each game shows only its own admin controls.
- No emojis for characters, pets or bosses (custom art only).
- Original music, not Hex Pup Hustle.
- Must work on phones and Chromebooks, and survive a reload.

=== FIXED CHOICES: DON'T CHANGE THEM, REPORT INSTEAD ===
- Abyss: ×4 per floor from 1,000 Frost Crystals + 10,000 snowflakes; 15× damage; no time extensions; one life.
- Group raids ×3/×4/×5. Arena: equal stats. The knockout rule stays.
- No hit over 40% of max hearts outside the Abyss. Fury up to ×2.5.
- Phoenix +10 to +12 are fusing-only.
- The Vampire boss modifier is REMOVED: "remove vampire its broken / REMOVE IT". Never add it back.
- Leaderboard caps I was offered: Abyss 1000; The Unmapped rematch and Hunger rematch 1,000,000.

=== LORE (exact) ===
- "minccino is mau maus brother (chao chaos was bau baus brother)". Little Mow is NOT anyone's brother.
- Chao Chao is never redeemed. Minccino never tells how he died.
- Lord Emperor Bau Bau is a tabby cat.
- Royal Guard Mau Mau is a chubby orange tabby who loves food ("SHIELD BELLY!").
- Loki is a golden retriever sorcerer who can't resist a ball.
- Dumpling is a leopard gecko, drawn side view lying flat, never standing. His eye lick is his signature move and is already built (dump-lick.js).
- Lit's identity: the Mirrormere lighthouse flame (as written in Burning Winter).

=== ART DIRECTION (my words) ===
- "Lines are too thick"
- "you cut off the bottom half and made it a little lifeless I wanted the animation aspect and maybe 20 to 40 percent of the style aspect"
  → keep the ORIGINAL drawings, add animation + about 30% house style.
- "The hero looks a little bulbous so maybe make it more rectangle rather then oval or circle"
- "some people's hands float of the bodies (bau bau)"
- "stop using ovals more than rectangles"

=== WHAT'S DONE (don't redo) ===
- Art 1A–1C: cast, Dumpling + eye lick, enemies and bosses.
- Art 2–4: props, terrain, UI/portraits.
- Shady Dude: 25% blessing / 75% curse; only curses can be removed, at 3× the price; max 3 blessings, which don't stack; curses stack up to 50%.
- Great Balance + Frontier Part 1, the Abyss, Fury, the Supply Post, side quests 7A, Burning Winter parts 1–6.
- Full details are in HANDOFF.md.

=== WHAT'S REMAINING, IN MY ORDER ===
1. ART PART 5, the other arcade games (specs/art-overhaul.md).
   - Done so far: flappy, crossing, runner, platformer, space.
   - Do the rest, a few games per build: whack (moles), farm, td, fishing (many fish/boat types: cache each type with A.HS.prop), snake (head only), racing, pinball, bubble, cardbattle, airhockey, skeeball, sokoban, words, pipes, snowball arcade, bounce, gems, maze, comets, lumber, rhythm, breakout, pong, stack, the board/edu/skill games where there's a character.
   - HOW: wrap the character drawing in A.charAnim(g, x, y, {box, feet, seed, walk, flash}, t, g => { g.translate(-x, -y); ...original drawing... }).
     - The arrow's parameter must be named g, so it shadows the game's own g.
     - Use translate(-x, -y) when the original draws in absolute coordinates.
     - Static props: A.HS.prop(g, key, box, x, y, draw). Animated props: A.HS.live(...).
     - No gameplay or layout changes. Emoji stay emoji unless I say otherwise.
   - Test: node dev-tests/art5-games.js after <ids>, then look at the screenshots. Achievement popups can cover the screen, so wait about 6 s before screenshotting.
   - Also still to style: keeps and player-built walls/floors (snow-build.js drawWall/drawFloor, snow-keeps.js).
2. FRONTIER PART 2: the 40× bigger world engine ("the bigger kingdom") — specs/great-balance-frontier.md.
3. FRONTIER PART 3: mapping and cartographers (same spec).
4. FRONTIER PART 4: 150+ quests; the remaining Burning Winter part 7 quests fold in here (same spec + specs/burning-winter.md).
5. THE UNMAPPED — specs/the-unmapped.md.
6. ACT X TEASER — specs/act-x-big-bite.md.
7. ACT X FULL — specs/act-x-full.md. Include Dumpling's [lick]/[savor]/[double]/[menace] cutscene markers and the giant-lick snow puffs (specs/dumpling-eye-lick.md).
8. FRONTIER PART 5: the final balance pass (great-balance-frontier spec; simulator: node dev-tests/balance-sim.js).
9. Then:
   - Burning Winter part 8 music, then the music overhaul (specs/burning-winter.md, specs/music.md)
   - multiplayer (specs/multiplayer.md)
   - room cap 111
   - Deep Mines (specs/deep-mines.md + SPEC D in HANDOFF)
   - the rest of the map revamp (specs/map-revamp.md; only part 1 is done)
   - the buildings/keeps art spec (specs/buildings-keeps-art.md)
   - Couch Co-op LAST (SPEC E in HANDOFF)

Start with item 1: tell me which games you'll do in the first batch, then do them.
