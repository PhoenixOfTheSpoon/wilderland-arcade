MEGAPROMPT: NEW IDEAS FOR WILDERLAND ARCADE. Read HANDOFF.md first. Repo: PhoenixOfTheSpoon/wilderland-arcade (branch main). This is a menu of new features. Do NOT build everything. Send me a short plan that rates each part (how big, how fun, any problems with my rules or the existing game), then wait. I will answer "go" with the part numbers I want built (for example "go 1, 4, 7"). Before rating a part, check the repo: if the game already has it (or part of it), say so and suggest how to extend what exists instead of building it twice.

PART INDEX
1. Kingdom weather events (blizzards, whiteouts, aurora nights, thaw days, meteor showers)
2. Ice fishing + lake skating (fish log, castle aquarium, skating time trials)
3. Archivist Pell's Bestiary (every enemy and boss, research ranks)
4. Photo mode (poses, frames, saves to the device only)
5. Teammate stories (personal arcs for Maya, Leo, Ava and Sam)
6. The Frostpine Gazette (a weekly in-game newspaper)
7. Story card album (illustrated cards of big story moments)
8. The Scholar's Tower (Learn mode practice gives small Kingdom bonuses)
9. Ghost races (race your own best run, local only)
10. Soundscape pass (footsteps, ambience, UI sounds)
11. My Year in Wilderland (personal recap, Dec 31 to Jan 7)
12. Accessibility extras (colour-blind safe telegraphs, one-handed controls)
13. Daily Camp Board (3 small daily tasks, missing days never costs anything)
14. The Winter Greenhouse (grow frost plants for recipes and buffs)
15. Village puzzle rooms (20+ hand-made puzzles with medals)
16. Lost pets of the Kingdom (find villagers' pets and bring them home)
17. Time capsule (seal your stats, open them 30 days later)
18. Camp sculpture garden (permanent snow sculptures from parts)
19. Game of the Day (arcade floor spotlight with a daily leaderboard)
20. The House Cup (4 houses, weekly standings, no chat)
21. Kudos (preset cheers between players, no typing)
22. Two players, one device (local 2-player arcade modes)
23. Arcade level maker (build levels, share as codes)
24. Nemesis enemies (an enemy that beat you comes back stronger)
25. Village reputation + growing villages
26. Heirlooms (story keepsakes for maxed players, not a gear grade)
27. Class mastery trials (for class level 60)
28. Parent weekly summary (behind the parent PIN, nothing sent anywhere)

=== 0. GROUND RULES FOR EVERY PART ===
- Other chats may be working in this repo. git pull before every commit, small commits, rebase on conflicts, re-run tests, never force-push, never undo other chats' work. Add a line to HANDOFF.md saying what you're on. Build new features in NEW files where possible and hook in with as few lines as possible.
- NEVER reset or delete player progress. Migrate old saves. Everything saves and survives a reload.
- My rules always:
  - no real money, no ads;
  - Golden Stars buy Wilderland items only, capsules never contain Cosmic or Wilderland items;
  - each game shows only its own admin controls;
  - arcade lives cap 20, Snow Kingdom no heart cap;
  - Kingdom upgrades cost Frost Crystals, the Workshop only has ticket boosters for the Kingdom;
  - stories can be dark and sad, no gore;
  - area music always plays, original or properly licensed and credited, never "Hex Pup Hustle" as area music;
  - works on phones and school Chromebooks;
  - boss rules (telegraphs at least 0.6 s, safe gaps, 2 s breathers, projectile cap, every phase different with its own stagger method, variety bonus, no hit over 40% of max hearts except the Abyssal Descent and the Gecko God Ascended);
  - my fixed numbers unchanged (knockout rule, Fury up to x2.5, Threat tiers, Forge Max, Abyssal Descent, group raids, Arena, Gecko God Ascended).
- NO EMOJIS anywhere: custom-drawn icons and art only, in the house style:
  - bold, clean, even-thickness black outlines with rounded ends;
  - flat muted warm colours with 1-2 strong accents;
  - one light source + one flat darker shade;
  - simple round characters with small black dot eyes and a tiny flat line mouth;
  - pose-to-pose animation;
  - everything pre-rendered to caches.
- LORE EXACT:
  - Lord Emperor Bau Bau is a TABBY cat;
  - Royal Guard Mau Mau is a chubby orange tabby who loves food ("SHIELD BELLY!");
  - Minccino stays at the Driveway Shrine and never tells how he died;
  - Chao Chao "The Fallen" is never redeemed;
  - Little Mow is NOT Bau Bau's brother;
  - Oswald is Nell the Baker's cat;
  - Dumpling is always drawn side view lying flat.
- KEEP THE UNDERGROUND SECRET: no part may mention or hint at the Underground, the throne, the phrase, the Dealer or the Radiant Fort to players who haven't found them.
- SCHOOL SAFETY: nothing a player types or creates is shared with other players unless the part says so and it goes through the existing moderation. Pictures stay on the device.
- Each part: its own dev-test(s) + the old tests it touches, screenshots at 390x844 and 1366x768, a What's New entry with a NEW title (no emojis), HANDOFF.md updated. Admin controls only inside the game they belong to.

=== PART 1. KINGDOM WEATHER EVENTS ===
- Today weather in the Snow Kingdom is only a picture. Make it matter. Events that roll in by region every so often (propose how often), announced a little early by Old Pip ("Feels like a whiteout coming."):
  - BLIZZARD: less visibility, enemies tougher, snowball range shorter, better drops;
  - WHITEOUT: the screen fades to white at the edges, hidden things easier to find;
  - AURORA NIGHT: calm, rare spirit enemies, Frost Crystal bonus;
  - THAW DAY: snow is wet (slush snowballs stronger, packed ones weaker), puddles;
  - METEOR SHOWER: shooting stars drop Frost Crystal shards you have to run to.
- A forecast board at Camp Cocoa. Clear icons on the HUD for the current weather and what it changes.
- Never during boss fights, raids or story cutscenes unless that fight already has weather. Reduce motion and Low effects respected.

=== PART 2. ICE FISHING + SKATING ===
- Ice fishing holes on frozen lakes across the Kingdom: a calm timing mini-game (house style, not a copy of the arcade fishing game), many fish per region with custom art, rare night and weather-only fish.
- A fish log (collection with silhouettes for unknown ones) and an aquarium room in the castle that fills with the fish you've caught.
- Skating: frozen lake paths where you slide fast (fun movement, careful steering), with a few skating time-trial courses and a leaderboard.
- Rewards: snowflakes, Frost Crystals, cosmetics, a fishing title. Old Pip loves fish and reacts to your catches.

=== PART 3. ARCHIVIST PELL'S BESTIARY ===
- A bestiary in the castle library run by Archivist Pell (owl): every enemy and boss gets an entry when first beaten: custom art, a short lore note in Pell's voice, its traits and weaknesses (from the Snowball Arsenal trait system), where it lives, how many you've beaten, and your best time against bosses.
- Research ranks per entry (beat 10 / 50 / 200 of them) unlock more lore lines and small damage bonuses against that enemy only (propose numbers, small).
- Pell gives research requests ("Bring me proof of a Thaw Day slime") as small quests.
- Hidden or secret enemies show as "???" and Underground enemies are not listed until found.

=== PART 4. PHOTO MODE ===
- A photo mode (pick a free key, check every key handler; plus a touch button): freezes the game, hides the HUD, free camera within a small range, zoom.
- Poses for the player and anyone in your party (wave, sit, cheer, deadpan stare), and teammates, pets, Bau Bau and Mau Mau can be placed in the shot.
- Frames, stickers (custom art, no emojis), simple filters (warm, cold, night, old photo), depth-of-field blur.
- "Save picture" downloads a PNG to the device. Pictures are NEVER uploaded or shared online. Works on Chromebooks and phones.

=== PART 5. TEAMMATE STORIES ===
- Maya, Leo, Ava and Sam each get a personal quest arc (4-6 quests each): who they are, why they came to Camp Cocoa, something they're afraid of, something they want. Can be sad, never gory.
- Each arc ends with a new teammate ability, a bunk upgrade in the Barracks and a short scene at the campfire with Old Pip.
- Their backstories are NEW lore: write the four proposals in the plan for my approval first. They must not contradict anything that exists.

=== PART 6. THE FROSTPINE GAZETTE ===
- A weekly in-game newspaper (a page you open from the Camp Cocoa notice board), drawn like a real paper in the house style:
  - front page: YOUR biggest deeds of the week (bosses, finds, records);
  - the Kingdom leaderboards' top players of the week (usernames only, nothing else about them);
  - Mau Mau's food column (deadpan reviews of snacks);
  - Old Pip's weather (ties to Part 1 if built);
  - a word search or crossword (Learn mode friendly);
  - a joke and a "lost and found" with a hidden item to go find for a small reward.
- Built from the player's own save + the existing public leaderboards only. No player-written text.

=== PART 7. STORY CARD ALBUM ===
- Collectible illustrated cards for the big story moments (Dumpling saga, the Gecko God, The Burning Winter, The Unmapped, Act X and more), unlocked by reaching those moments.
- Each card is a proper illustration in the house style with depth-of-field blur, a title and one line. An album in the Snow Friends Lodge with empty slots ("???") for the ones you haven't reached.
- Shiny versions for hard achievements (Ascended win, Abyssal Descent records). Secret moments stay hidden until reached.

=== PART 8. THE SCHOLAR'S TOWER (Learn mode tie-in) ===
- A tower room in the castle where Learn mode practice gives small Kingdom bonuses (a daily "Studied" buff, a few snowflakes, a scholar outfit at milestones). Propose small numbers so it never beats playing.
- It respects the existing parent controls and time limits completely.
- Archivist Pell runs it. Questions come from the existing Learn mode content only.

=== PART 9. GHOST RACES (local only) ===
- Record your own best run (Gecko God rematch, Abyssal Descent floors, skating courses if Part 2 is built, Dealer gauntlets if they exist) and race a see-through replay of it next time.
- Stored on the device only (small, compressed inputs/positions), nothing uploaded. Never affects the fight (purely visual, like Ghost Players).

=== PART 10. SOUNDSCAPE PASS ===
- Footstep sounds by surface (snow, packed snow, ice, wood, stone, carpet), soft ambient loops per region and inside buildings (wind, fire crackle, distant bells), consistent UI sounds.
- All synthesized or original, properly credited, quiet by default, with their own volume slider. Area music still always plays.

=== PART 11. MY YEAR IN WILDERLAND (Dec 31 to Jan 7) ===
- A personal end-of-year recap: tickets earned, games played most, bosses beaten, rebirths, snowballs found, castle rooms explored, festival moments, your first big wins with dates. Shown as a few animated cards in the house style.
- From the player's own save only. A "Save as picture" button that downloads a PNG to the device. Never uploaded.

=== PART 12. ACCESSIBILITY EXTRAS ===
- Colour-blind safe options for every telegraph and danger colour (patterns or outlines, not only colour), tested with simulated colour-blindness screenshots.
- A one-handed control scheme for the Snow Kingdom (everything reachable from one side of the keyboard, and a matching touch layout).
- Hold-or-toggle options for every hold action (charge throw, pump, glide).

=== PART 13. DAILY CAMP BOARD ===
- A board at Camp Cocoa with 3 small daily tasks ("beat 20 slimes in the Pinewood", "find 1 Snow Cache", "throw 5 different snowball types") and a gentle weekly reward track.
- Missing days NEVER loses anything (no streaks that punish). Small rewards in snowflakes, Frost Crystals and cosmetics.

=== PART 14. THE WINTER GREENHOUSE ===
- A glass greenhouse building in Camp Cocoa (a real building you can walk into, using the interiors system) where you grow frost plants: snowbloom, ember-pepper (warm, useful against the cold in Lit's areas), glowcap, crystal berries, and more.
- Seeds drop from enemies, chests and weather events (Part 1) in different regions. Plants grow in real time (minutes to a few hours), need watering from the Camp Cocoa well, and look different at every stage.
- Harvests are ingredients: the Kitchen cooks them into short buffs (propose small numbers), the Snowball Workbench uses some in recipes, and Mau Mau tries to eat the crystal berries.
- A gardener worker (custom art) who gives tips. Plants never die if you're away (they just wait). Saves after a reload.

=== PART 15. VILLAGE PUZZLE ROOMS ===
- Hand-made puzzle rooms hidden in villages and ruins above ground (separate from anything else): ice-slide floors, lever doors, light-beam mirrors, pressure plates, snowball-target switches, push-the-block.
- 20+ rooms, from easy to very hard, each with a par time and a medal (bronze/silver/gold), a hint system (3 hints, the 3rd basically solves it), and a reset button.
- Rewards: Frost Crystals, a puzzle title, cosmetics; a leaderboard for best total time.
- Works with touch controls on phones. Admin: open any room, skip a room.

=== PART 16. LOST PETS OF THE KINGDOM ===
- A "Lost pets" board in each village: villagers' pets have wandered off (cats, a goat that thinks it's a dog, a very small penguin, a hamster in a scarf). Each has clues (a description, where it was last seen, its favourite snack).
- Find them out in the world (custom art, little wandering animations, some hide in odd places, some only appear in certain weather), coax them with the right snack, and walk them home. Reunions are short, sweet scenes.
- Rewards: snowflakes, Frost Crystals, a "Pet Finder" title. Returned pets visit Camp Cocoa sometimes.
- Lore: Oswald is already home (Nell the Baker's cat) and is NOT lost again. These are new villagers' pets.

=== PART 17. TIME CAPSULE ===
- At the Camp Cocoa campfire you can seal a time capsule: it takes a snapshot of your stats (tickets, rebirths, castle level, bosses, snowballs found) and lets you pick a few preset lines for "future you" (no typed text), plus one item you choose to bury (you get it back, doubled if it's a currency, propose a cap).
- It opens 30 days later with a scene: Old Pip digs it up, and a card shows "then vs now" for every stat.
- One capsule at a time. Saved on the device and in the cloud save like everything else.

=== PART 18. CAMP SCULPTURE GARDEN ===
- The festival already has a Snowman Contest (snow-festival-games.js). This is the PERMANENT version, open all year: reuse the contest's parts and art where it makes sense.
- A permanent sculpture garden plot at Camp Cocoa where you build snow sculptures from parts (bodies, heads, hats, scarves, poses, ice details), unlocked by playing (bosses beaten unlock sculptures of them, in the house style, never gory).
- Up to 6 sculptures on display. Bau Bau walks by and "judges" them with deadpan scores. They melt a little on Thaw Days (Part 1) and you can repair them.
- Local only: other players don't see your sculptures (unless a later approved feature shares them through moderation).

=== PART 19. GAME OF THE DAY (arcade floor) ===
- Every day one arcade game is the spotlight: its card glows on the arcade floor, it pays x1.5 tickets for that day (propose the number; must not break The Great Balance), and it has its own daily leaderboard that resets at midnight Denver time.
- The pick rotates fairly through all 41+ games (no repeats until every game has had a turn) and favours games players haven't tried yet in their own "for you" hint.
- Admin (arcade admin only): pick or skip today's game.

=== PART 20. THE HOUSE CUP ===
- Every signed-in player is sorted into one of 4 houses with original names, colours and crests (custom art), e.g. Frost, Ember, Pine and Star. A short sorting scene the first time (fun questions, no real data).
- Ticket wins, boss wins and achievements earn small house points. A weekly House Cup standings board on the arcade floor; the winning house gets a cosmetic banner and a small ticket bonus for the next week (propose numbers).
- Team spirit without chatting: no house chat. Houses show only totals and the top contributors' usernames.
- Players can change house once per season. Admin can rebalance houses and reset weekly standings.
- School-safe: never shows anything but usernames and points.

=== PART 21. KUDOS (school-safe cheering) ===
- On the leaderboards and the ghost/online lists, players can send a KUDOS to another player: preset only ("Great run!", "Nice one!", "Legend!", "GG"), no typing at all.
- Limits: 10 kudos a day per player, one per person per day. The receiver sees a small counter and the preset lines (who sent them), plus a "Most cheered" title at milestones.
- Can be turned off in Settings (both sending and receiving) and by parent controls. Banned/muted players can't send or receive.
- Firestore: a kudos collection with tight rules (only presets, rate-limited, owner can read their own). Bring the rules to my helper chat for review before I publish; the feature stays OFF until then.

=== PART 22. TWO PLAYERS, ONE DEVICE ===
- Local 2-player modes for a handful of arcade games that suit it (propose 4-6: e.g. a versus snowball duel, co-op tower defence, a racing game), on one Chromebook (two halves of the keyboard) or one phone/tablet (split touch zones).
- Player 2 is a guest: tickets go to the signed-in player only (normal rates), player 2's results are shown but not saved to leaderboards.
- Arcade lives cap 20 still applies. Each game only its own admin controls.

=== PART 23. ARCADE LEVEL MAKER ===
- A level maker for 1-2 arcade games that are built from tiles (propose which), with a simple drag-and-drop editor that works on Chromebooks and touch.
- Play your own levels anytime. Share a level as a short CODE (level data only, no text fields at all) that a friend types in to play it. No online level browser.
- Admin (that game's admin only): "Featured levels": the admin can feature a level code on the arcade floor for everyone, after playing it.
- Levels made in the editor never give more tickets than the normal game (propose a cap) so they can't be farmed.

=== PART 24. NEMESIS ENEMIES ===
- When a normal (non-boss) enemy knocks you out, it may become your NEMESIS: it gets a generated name and title from a word list (e.g. "Grubb the Unmelting"), a scar or hat (custom art), and it levels up and remembers you.
- It shows up again later in its region, stronger, with one new trick it learned from how it beat you (e.g. dodges your favourite snowball type). It taunts you in deadpan lines. Beat it for a big reward and its trophy in the Trophy Hall.
- Up to 3 nemeses at a time; a Nemesis page shows them. Never in story cutscenes, raids or boss fights. My boss rules apply to nemeses too.
- Opt out in Settings for players who don't want it.

=== PART 25. VILLAGE REPUTATION + GROWING VILLAGES ===
- Each village (Pinecrest, Emberford, the Frontier villages) gets a reputation level from helping it: its side quests, lost pets (Part 16), clearing nearby threats, buying from its shops.
- Villages GROW with reputation: new houses get built over time, more villagers, new stalls and a village fair at the top level. Villagers greet you by your title. A few village-only items and recipes unlock at high reputation.
- The growth is shown in the world (real buildings appear, using the interiors system for any you can enter). Never takes anything away; reputation never goes down.

=== PART 26. HEIRLOOMS (endgame for maxed players) ===
- Heirlooms are a separate collection, NOT a gear grade (nothing above PURE): story-linked keepsakes like "Old Pip's first fishing hook", "the Driveway Shrine bell" (no story about how Minccino died, ever), "a scale from the Little King's bed".
- Each heirloom is earned by a long, hard feat (e.g. beat the Gecko God Ascended at the highest Threat, clear the Abyssal Descent to floor X, finish every side quest).
- Each heirloom levels up with deeds tied to its story and gives one small, capped perk (propose numbers that never break The Great Balance) and a cosmetic effect. A display case in the castle.
- Lore exact: Dumpling is the "Little King", always drawn side view lying flat.

=== PART 27. CLASS MASTERY TRIALS ===
- For players at class level 60: a trial for every class and subclass in an arena built for it. Each trial tests that class's real skills (abilities, positioning, the class's best snowball types) in 3 rounds, with par times.
- Rewards: a class-mastery outfit and title per class, and a small class-only perk (propose numbers).
- Fair and readable: my boss rules apply. Leaderboards per class.

=== PART 28. PARENT WEEKLY SUMMARY (teacher/parent-friendly) ===
- Inside the existing parent controls (behind their PIN), a simple weekly summary: time played per day, which games/areas, Learn mode practice done and how it went, achievements earned this week.
- Built only from the player's own save; shown on the device. Nothing is emailed or sent anywhere.
- Plain, calm design, readable by adults who don't play. A "print this page" button.

=== ADMIN, TESTS, PLAN ===
- For each part built: admin controls only in the game it belongs to (force a weather event, give fish, unlock bestiary entries, reset the photo mode tutorial, etc.).
- Tests for each part, old tests re-run, a no-emoji check on every new file.
- Plan first: rate each part (size, fun, risks), say which parts depend on each other, then wait for my "go" with part numbers.