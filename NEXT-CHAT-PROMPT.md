I'm Jonah (admin: jonah@wilderland.academy). Continue building my Wilderland Arcade. Pick up exactly where the last chat stopped.

=== WHERE IT LIVES ===
- GitHub repo: PhoenixOfTheSpoon/wilderland-arcade. Add it with add_repo (push access), clone it, and work in the clone.
- The live game is a Claude artifact: https://claude.ai/artifact/B1X4oZchACQBN16Q9TQcrR
  - slug 510dea48-1eb1-4d98-b9c8-3a2bb1d72796
  - publish with publish_files: shared_live "org", mode "patch", every file goes under project/<filename>
  - always call get_artifact first for the current version; artifact_title is "Arcade creation planning"; if a publish is refused because of outside guests, send the same call once more
- It is also served at arcade.wilderland.academy from the repo.
- "The Wilderland Arcade is a Claude artifact, NOT files on my computer. Do not search my computer or ask for folders."
- Never reference hero@wilderland.academy.

=== READ FIRST ===
1. HANDOFF.md (search it for the part you are working on; it is long), OVERNIGHT-QUEUE.md (the to-do list, in order) and MORNING-REPORT.md (what was built + my open questions, numbered to 115).
2. The spec file for whatever you're working on (specs/). The specs are my own words: follow them exactly.

=== EVERY PUBLISH ===
- Bump BUILD. It appears TWICE in "Wilderland Arcade.dc.html" (`var B = '...'` and `BUILD = '...'`). ALWAYS `git pull --rebase` and read the current `var B` first: other chats push builds too (it was 2026-12-24s on Dec 4). After z comes the next number + a.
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

=== OTHER CHATS WORK IN THIS REPO AT THE SAME TIME ===
- git pull --rebase before every commit; small commits; never force-push, never stash, never undo their work, never publish their files (snow-festival*, snow-warm*, pets.js, icons*, blocks.js, moderation.js, sugar-*, the Rebirth / currency-ladder files).
- After committing: git fetch, then python3 dev-tests/rebase-mine.py (it moves my build letter up if another chat took it), check there are no <<<<<<< markers and both BUILD strings match, then push.
- After publishing: sleep 75, git pull --rebase, read `var B`, run `timeout 110 node dev-tests/live-check.js <that build>`.

=== HOW THE LAST CHAT WORKED (keep doing it if I say "continue the queue") ===
- It took the next unticked, unparked item in OVERNIGHT-QUEUE.md, built it, tested it, published it, ticked it, told me what was built and what was honestly not done or not checked, then scheduled ONE wake-up for itself 2 minutes later (send_later) to do the next item.
- A wake-up is never my approval for anything new. Parked items wait for my answers in MORNING-REPORT.md.
- The 28 new ideas (specs/new-ideas-28.md, plan in NEW-IDEAS-PLAN.md): build NOTHING from it until I send "go" with part numbers.

=== WHERE THE LAST CHAT STOPPED (Dec 2, build 2026-12-23r) ===
BOUNCE UP: SKYWARD (my request: specs/bounce-skyward-request.md; the plan and all numbers: specs/bounce-skyward.md). I said "don't wait just go": build it without waiting for a go.
- It is PUBLIC since 23r: opening Bounce Up shows a Classic / Skyward picker (bounce-mode.js, LIVE = true; set LIVE = false to hide it again).
- Classic Bounce Up must stay exactly as it is: dev-tests/bounce-rpg.js holds a sha256 of the Classic code. Skyward must NEVER call api.over (it would overwrite the Classic best score and leaderboard), so Skyward pays no tickets yet (my question 112).
- Built: 3 save slots, a chunked sky 24 screens wide, Classic's jump feel, nests, levels 1-50, 5 stats, hearts (20 cap with chutes), coins, enemies and stomp combat, dodge, 10 zones by height (only Treetop Meadows and Puffton have their own look), two written music tracks (nobody has heard them: question 113), Puffton with 5 people and talking by choices, 4 classes, 80 skills, 12 abilities on J K L, the Big Crow boss (all boss rules tested), Double Jump, a first-time hint, a ceiling at 1,500 m until the zones above are built.
- Files: bounce-mode.js (in the loader), then lazy-loaded in this order: music-bounce.js, bounce-rpg-core.js, bounce-rpg-skills.js, bounce-rpg-zones.js, bounce-rpg-story.js, bounce-rpg-combat.js, bounce-rpg-abil.js, bounce-rpg-boss.js, bounce-rpg.js. Tests: dev-tests/bounce-rpg.js, bounce-rpg2..7.js, bounce-public.js (all passing at 23r). HANDOFF lines "23g" to "23r" explain every part and the test lessons.
- NOT VERIFIED: the live check for build 23r itself did not finish in that chat (later builds from other chats are live). Run the bounce tests once before building on.
- NEXT for Skyward (queue G3a onward): items and loot (5 Skyward-only rarities, never arcade prize rarities; pay the Epic owed for the crow in S.owed), inventory and equip, the shop, crafting; then G4 Windy Heights + Rainbow Rapids, G5 companions and side quests, G6-G7 the upper zones and the endings, G8 endgame (leaderboards are PREPARE ONLY: Firestore rules go to my helper chat), G9 admin and tests.
- Skyward rules: new files only; hero damage only through COMBAT.hitDmg / hurtBy (40% rule); enemy damage only through COMBAT.hit; boss damage only through BOSS.hit; hearts cap 20; no typed text; no emojis; never Escape; phones and Chromebooks; nothing resets (migrate forward only).

SNOW KINGDOM, still on the queue after Skyward: D5b the last 2 named side quests (Rocco's Shady Deals, The Chao Chao Sightings; method in HANDOFF "D5b part 1..6"; 13 of 15 are done in snow-fq-heart.js), D5c polish the 6 old quest chains, D6 Deep Mines (specs/deep-mines.md), D7 Sprout Farm seeds, D8 Dumpling Saga re-theme.

PARKED until I answer (MORNING-REPORT.md): B7b, B8b, C2b, C3b, C7b, C8b, D1e, D2c2, D3b, D4b, D5d, D5e, F2. PREPARE ONLY, never deploy (needs my helper chat or my go): E1 bans, E2 ghosts / multiplayer, E3 online leaderboards, anything touching Firebase rules.

SECRETS (never break): never show the OG code or the admin PURE code; the castle's Dealer / Underground work stays secret from players (its only What's New note is exactly "Someone is waiting in the castle." and its commit message is "Castle part: more rooms"); typed text is never saved or sent.

Start by reading OVERNIGHT-QUEUE.md and the last HANDOFF lines, run the bounce tests, tell me in a few lines where things stand, then ask me: continue Skyward (G3a), or something else first?
