# NEW IDEAS: the plan (28 parts)

Written Dec 2 from `specs/new-ideas-28.md`. NOTHING here is built. Answer with `go` and part numbers (for example `go 1, 4, 7`).

How to read it:
- SIZE: S = one wake-up, M = 2 to 3, L = 4 to 8, XL = more than 8 (a project of its own).
- FUN: my guess at how much a player would feel it, 1 to 5.
- "Checked" means I searched the code for it. I did not play-test anything for this plan.

## The short table

| # | Part | Size | Fun | Already in the game? | Needs before building |
|---|------|------|-----|----------------------|-----------------------|
| 1 | Weather events | L | 5 | Partly: a timed blizzard and drawn weather exist | your OK on how often + numbers |
| 2 | Ice fishing + skating | L | 4 | Partly: a fishing side quest and Act X fishing holes | helper chat for the skating leaderboard |
| 3 | Pell's Bestiary | L | 4 | No (nothing counts kills per enemy today) | your OK on the bonus numbers |
| 4 | Photo mode | M | 4 | No | nothing |
| 5 | Teammate stories | XL | 5 | No backstories exist at all | your approval of the 4 backstories below |
| 6 | Frostpine Gazette | M | 3 | No | nothing (uses existing boards only) |
| 7 | Story card album | L | 4 | No | nothing; lots of art |
| 8 | Scholar's Tower | M | 3 | Learn mode exists in the arcade | I could not find parent controls in the code (see notes) |
| 9 | Ghost races | M | 3 | Ghost Players exist (online, off); no local replay | nothing |
| 10 | Soundscape | M | 3 | No footsteps or ambience | nothing; fits with the music overhaul (D1-D2) |
| 11 | My Year in Wilderland | M | 3 | No; many dates were never saved | decide what to show for stats with no history |
| 12 | Accessibility extras | L | 2 (5 for the players who need it) | Reduce-motion exists in places | nothing |
| 13 | Daily Camp Board | S-M | 4 | The Snowball arcade has a Daily Challenge; the Kingdom has none | your OK on reward numbers |
| 14 | Winter Greenhouse | L | 4 | Close cousin: Sprout Farm seeds (queue D7) | decide: one system or two |
| 15 | Village puzzle rooms | XL | 5 | No | helper chat for the leaderboard |
| 16 | Lost pets | M-L | 4 | A duckling side quest is similar | nothing |
| 17 | Time capsule | S-M | 3 | No | your OK on the doubling cap |
| 18 | Sculpture garden | M | 3 | Festival Snowman Contest (the other chat's file) | coordinate with the other chat |
| 19 | Game of the Day | M | 4 | No | helper chat (daily leaderboard); your OK on x1.5 |
| 20 | House Cup | L | 4 | No | helper chat (new shared data) |
| 21 | Kudos | M | 3 | No | helper chat; stays OFF until reviewed |
| 22 | Two players, one device | L | 5 | No | pick the 4 to 6 games |
| 23 | Arcade level maker | XL | 4 | No editor exists | pick the 1 to 2 games |
| 24 | Nemesis enemies | L | 5 | No | your OK on the numbers |
| 25 | Village reputation | XL | 4 | Keeps have a kind of standing; villages do not | best after 16 |
| 26 | Heirlooms | L | 3 | No | your OK on every perk number |
| 27 | Class mastery trials | XL | 4 | Class level 60 exists | helper chat (leaderboards per class) |
| 28 | Parent weekly summary | M | 1 for kids, high for adults | Parent controls not found in the code | tell me where the parent PIN lives |

## What I would build first (my pick, you decide)

Small and safe, no helper chat needed: **13, 4, 17, 6**.
Biggest fun for the work: **1, 24, 16**.
Good to do together: **1 then 14** (weather drops seeds), **16 then 25** (pets feed reputation), **10 with the music overhaul**, **2 then 9** (skating ghosts).
Wait on the helper chat: **19, 20, 21**, and the leaderboards inside 2, 15 and 27 (those parts can ship first with a local best-time board only).

## Problems I found while checking

1. **Parent controls (parts 8, 21, 28).** HANDOFF says the arcade has parent controls, but the only thing I found in the code is one "Locked off by a parent or teacher" switch for Ghost Players. I found no parent PIN screen and no saved play time per day. Either it lives somewhere I did not search well, or parts 8 and 28 need a parent PIN and a play-time counter built first (size M, and it only counts from the day it ships).
2. **Teammate names (part 5).** Maya, Leo, Ava and Sam are the first four names of a list of ten in the Snowball arcade game. In the Kingdom, two side-quest villagers are ALSO called Ava (her dad went hunting in Ravenwatch) and Sam (the warm cabin window). So either teammate Ava and Sam ARE those villagers (nice, and then their stories already started), or they are different people who share a name and I must not mix them up. You choose.
3. **Weather (part 1).** The Kingdom already rolls a blizzard on a timer and one saga boss calls one. Part 1 should grow that one system, not add a second. "Enemies tougher" and "snowball range shorter" touch balance, so I will propose small numbers and keep them out of bosses and raids as you wrote.
4. **Fishing (part 2).** There is an "Ice-Fishing Championship" side quest and Act X has three fishing holes. Part 2 should reuse those spots and keep the side quest working.
5. **Greenhouse (part 14) and Sprout Farm seeds (queue D7).** Both are "seeds, grow, harvest". I suggest one growing system with two places, or you tell me they are separate on purpose.
6. **Sculptures (part 18).** The Snowman Contest file belongs to the other chat. I would read its parts list and reuse it without editing its file.
7. **Kingdom per-enemy kill counts (parts 3, 24).** Nothing counts how many of each enemy you have beaten. The bestiary starts counting from the day it ships (old kills cannot be recovered).
8. **My Year (part 11).** The save has totals (tickets, rebirths, bosses) but almost no dates. The first recap can show totals and "firsts" only for things that happen after it ships.
9. **Online parts.** 19, 20 and 21 need new shared data, so new Firestore rules. I only prepare the rules file and the feature stays switched off until your helper chat has reviewed it and you publish.
10. **Secret.** Parts 3, 6, 7, 9, 11 and 26 list or record things. Each one must skip anything from the Underground for players who have not found it. Part 9 names "Dealer gauntlets": those ghosts would only appear inside the Den.

## Each part in a few lines

**1. Weather events (L, fun 5).** Grow the existing blizzard timer into five event types per region, Old Pip's warning line, a forecast board at Camp Cocoa and a HUD icon. Proposal: one event about every 20 minutes of play in the region you are in, lasting 3 to 4 minutes, never in boss fights, raids, cutscenes or indoors. Numbers to approve: blizzard enemies +15% health and +25% drops; aurora night +20% Frost Crystals; thaw day slush +15% / packed -15%; meteor shards 2 to 5 Frost Crystals each. Risk: balance, and Low effects must turn the whiteout into a plain icon.

**2. Ice fishing + skating (L, fun 4).** A calm timing game at fishing holes (reuse the existing hole spots), about 30 fish with drawn art, a fish log, an aquarium room in the castle. Skating: 3 courses on frozen lakes with slide movement. Risk: the slide movement is new physics and needs careful phone testing. The leaderboard waits for the helper chat; a local best time works at once.

**3. Bestiary (L, fun 4).** A book at Pell in the castle library. Entries unlock on first defeat. Research ranks at 10 / 50 / 200. Proposed bonus: +1% / +2% / +3% damage against that enemy only, never bosses. Size is mostly the writing (one note per enemy and boss) and reusing each enemy's existing drawing.

**4. Photo mode (M, fun 4).** Freeze, hide HUD, small free camera, zoom, 4 poses, 6 frames, 4 filters, save PNG to the device. Works offline, nothing uploaded. Risk: finding a free key (I check every handler) and blur on school Chromebooks (blur off under Low effects). Placing Bau Bau and Mau Mau in the shot is the hard half; I would ship player + party first.

**5. Teammate stories (XL, fun 5).** Four arcs of 4 to 6 quests, each ending in a new ability, a bunk upgrade and a campfire scene. Needs your approval of the backstories below and your answer about the two villagers called Ava and Sam. New teammate abilities are new numbers: I propose them per arc before building.

**6. Gazette (M, fun 3).** One page from the notice board, rebuilt each Monday from your own save and the public boards that already exist. Mau Mau's column and the jokes are written lines (I would write about 20 of each so weeks do not repeat soon). Word search uses Learn mode words.

**7. Story card album (L, fun 4).** About 40 cards. The work is the art: one drawn scene per card. I would do it in batches of 8. Lives in the Snow Friends Lodge. Secret moments show as "???".

**8. Scholar's Tower (M, fun 3).** A castle room with Pell. Proposal: answer 10 Learn questions in a day for "Studied": +5% snowflakes for 30 minutes of play, once a day, plus 200 snowflakes. Outfit at 10 / 30 / 100 study days. Needs the parent-controls answer above.

**9. Ghost races (M, fun 3).** Record positions twice a second, store the best run per course on the device, draw it see-through. First for the Gecko God rematch and Abyssal floors. Purely visual.

**10. Soundscape (M, fun 3).** Synthesised footsteps for 6 surfaces, 5 ambient loops, one UI sound set, own slider, quiet by default. Best done with the music overhaul so the volume settings are built once.

**11. My Year (M, fun 3).** 6 cards, Dec 31 to Jan 7, save as PNG. See problem 8: the first one is thinner than later ones. If you want it for THIS Dec 31, it must be picked soon.

**12. Accessibility (L, fun 2, matters a lot to some).** Pattern + outline on every telegraph, a one-handed key layout with a matching touch layout, hold-or-toggle for each hold action. The slow part is checking every boss telegraph one by one.

**13. Daily Camp Board (S-M, fun 4).** 3 tasks a day from a list of about 25, a weekly track of 5 steps that never resets as a punishment. Proposal: each task 150 snowflakes + 3 Frost Crystals; weekly steps give a cosmetic at step 5. Cheap, and it gives a reason to log in.

**14. Greenhouse (L, fun 4).** A walk-in building at Camp Cocoa, 8 plots, 6 plants, real-time growth that pauses kindly, Kitchen buffs. Proposal for buffs: +5% of one thing for 10 minutes, one at a time. See problem 5.

**15. Puzzle rooms (XL, fun 5).** 20 hand-made rooms with six mechanics is the biggest content job on the list: each room must be designed, solved and timed by hand. I would do 5 rooms per batch and ship the first 5 as their own update.

**16. Lost pets (M-L, fun 4).** 12 pets, a board per village, clues, the right snack, walking them home, a short reunion. Oswald stays home. Weather-only pets need part 1.

**17. Time capsule (S-M, fun 3).** Snapshot, 6 preset lines, one buried item, opens after 30 days. Proposed cap: a buried currency comes back doubled up to +5,000 Frost Crystals or +500,000 snowflakes. Never tickets, never Golden Stars.

**18. Sculpture garden (M, fun 3).** 6 display spots, parts unlocked by play, Bau Bau's deadpan score. See problem 6.

**19. Game of the Day (M, fun 4).** A fair rotation through all arcade games and a glowing card. The x1.5 tickets touches The Great Balance: I would measure it first and may propose x1.25. Daily leaderboard waits for the helper chat.

**20. House Cup (L, fun 4).** Four houses, a sorting scene, weekly standings. All online data, so it waits for the helper chat. Risk: house sizes drift apart; needs auto-balancing of new players.

**21. Kudos (M, fun 3).** Presets only, 10 a day. Stays OFF until the rules are reviewed. Also depends on bans (queue E1) so banned players cannot send.

**22. Two players, one device (L, fun 5).** Each game needs its own second-player controls. I would start with 2 games and add more. Player 2 earns nothing and is not saved, as you wrote.

**23. Level maker (XL, fun 4).** An editor, a code format with a checksum, validation that a level can be finished, and a ticket cap. I found no tile-based arcade game ready for it, so step one is picking the game.

**24. Nemesis (L, fun 5).** Up to 3, generated names from a word list I write (school-safe), one learned trick, a trophy. Proposal: a nemesis has +50% health and +1 level per time it beats you (max 5), reward 25 Frost Crystals x its level. Opt-out in Settings.

**25. Village reputation (XL, fun 4).** New buildings that appear in the world mean new map art and collision for each village, with care for old saves and for the plots other systems already use. Best after 16.

**26. Heirlooms (L, fun 3, only for maxed players).** 8 keepsakes, a display case, one small capped perk each. Every perk is a new number, so I propose them all in one table first. Nothing about how Minccino died.

**27. Class mastery (XL, fun 4).** One 3-round trial per class and subclass, each hand-tuned. I would count the classes and subclasses first and give you the real number of trials before starting.

**28. Parent summary (M).** Needs a parent PIN and per-day play time that I could not find. Shown on the device only, with a print button.

## Part 5: the four backstory proposals (for your approval, nothing is in the game)

These are NEW lore. They do not touch Bau Bau, Mau Mau, Minccino, Chao Chao, Little Mow, Loki, Dumpling, Old Pip's past or the dragon.

- **Maya.** Grew up at the lighthouse on Mirrormere. Her grandmother kept the lamp and taught her to throw by skipping stones. The lamp went dark the winter Loki's storms came and her grandmother sent her to Camp Cocoa "until it is lit again". Afraid of: the dark over open water. Wants: to light the lamp herself. Sad note: her grandmother's letters stop arriving. (She is alive, just snowed in. The arc ends with the lamp lit and a letter.)
- **Leo.** The youngest of a family of sled makers in Pinecrest. He broke the family's best sled showing off and ran to Camp Cocoa rather than say so. Loud, funny, never serious. Afraid of: going home. Wants: to build one sled good enough to bring back. Ends with him pulling it home himself.
- **Ava.** If she is the villager from the side quest: her dad is the hunter who went missing in Ravenwatch, and her arc is what happened after he came home, quieter than before. Afraid of: people not coming back. Wants: to be the one who goes and finds them. If she is NOT that villager, I write a different one.
- **Sam.** If he is the villager with the warm cabin window: he chops wood for everyone because being useful is how he stays. He came to Camp Cocoa alone and has never said from where. Afraid of: being asked to leave. Wants: a bunk with his name on it. His arc never tells where he came from. It ends with Old Pip carving his name on the bunk without being asked.

Questions for you:
- 89. Are teammate Ava and Sam the same people as the two villagers with those names?
- 90. Are the four backstories OK, or do you want to change any?
- 91. Where are the parent controls and the parent PIN? I could not find them in the code.
- 92. Greenhouse and Sprout Farm seeds: one growing system or two?
- 93. Which parts do I build? Answer `go` with the numbers.
