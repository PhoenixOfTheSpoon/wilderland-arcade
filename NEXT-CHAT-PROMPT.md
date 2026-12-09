# WILDERLAND ARCADE: PROMPT TO PASS THIS WORK TO A NEW CHAT (written Dec 8, 2026, live build 2026-12-27h)

You are continuing work on the Wilderland Arcade for Jonah (the admin and owner, jonah@wilderland.academy). Read this whole prompt, then HANDOFF.md (the entries from "DEC 8 · BUILD 26c" to the end), the top of MORNING-REPORT.md, and the spec for whatever you touch. Specs are in Jonah's own words; follow them.

## What it is and where it lives
- A big kid-friendly arcade for Wilderland Academy. It is a Claude artifact AND a repo. It is NOT files on Jonah's computer: never search his computer or ask for folders.
- Repo: PhoenixOfTheSpoon/wilderland-arcade, branch main. Served at arcade.wilderland.academy from the repo.
- Artifact: https://claude.ai/artifact/B1X4oZchACQBN16Q9TQcrR (slug 510dea48-1eb1-4d98-b9c8-3a2bb1d72796, title "Arcade creation planning").
- Main page: "Wilderland Arcade.dc.html". Everything else is standalone .js files hooked in with a few lines.
- Never mention hero@wilderland.academy.

## Every publish, in this order
1. `git pull --rebase` (other chats work in the repo: small commits, never force-push, never stash, never undo their work).
2. Bump the build. It appears TWICE in "Wilderland Arcade.dc.html" (`var B = '...'` and `const BUILD = '...'`). After z comes the next number + a (27z -> 28a). The live build is 2026-12-27h, so the next is 27i.
3. Add a What's New entry at the front of `WN.items` in qol.js (`['◆', title, text]`, a NEW title each time) and set `WN.v` to the build. Admin-only changes need no entry.
4. Add an entry to HANDOFF.md; put questions in MORNING-REPORT.md (they are numbered; the last is 170).
5. Test with Playwright tests in dev-tests/ (lib.js; start `python3 -m http.server 8770` in the repo in the same command; at most two browser tests at once). Before committing, restore any changed .png in dev-tests and remove dev-tests/dev-tests.
6. Commit (end the message with the two attribution lines your session gives you), `git fetch`, `python3 dev-tests/rebase-mine.py` (prints "BUILD ... conflicts []"), push.
7. Publish the changed files to the artifact with publish_files: call get_artifact first for the version, shared_live "org", mode "patch", files as `project/<filename>`, artifact_title "Arcade creation planning". If it is refused because outside guests can open it, send the same call once more.
8. Run `node dev-tests/live-check.js <build>` in the background and wait for "LIVE OK".
9. End every stop with: what is done, what is tested, what is waiting on Jonah.

## Jonah's standing rules
- Token rules: no full-file rewrites, anchor comments, be concise, stay scoped, new work in new files. If a request needs more than about 150 lines, give a 3-bullet plan and wait for "go" (he often says "go", "continue", or schedules check-ins as a standing go).
- Bug reports jump the queue.
- NOTHING RESETS: never reset or delete progress; migrate old saves by only adding fields; never treat a failed save read as an empty save. (He may ask for a specific fix to his own save; do exactly that and nothing wider.)
- No real money, no ads. Each game shows only its own admin controls.
- No emojis for characters, pets, bosses, or in new text and icons: custom drawn art or plain glyphs like ◆ only. Art: thin lines, boxes before ovals, nothing floats without a reason, bosses are figures.
- Must work on phones and school Chromebooks and survive a reload. Esc always means Save and leave (inside the Learn Arcade it goes back to the Learn lobby).
- Typed text is never saved or sent (exceptions made on purpose: calendar event titles; a username typed by the owner to hire staff).
- FIXED CHOICES, do not change, report instead: Abyss numbers; group raids x3/x4/x5; no hit over 40% of max hearts outside the Abyss; Phoenix +10 to +12 fusing-only; the Vampire boss modifier stays removed; leaderboard caps; never lower the Mega Boulder's damage without asking.
- SECRETS: never show or write the OG code or the admin PURE code (only their hashes are in the repo). The castle's Dealer / Underground work stays secret from players: its only What's New lines are exactly "Someone is waiting in the castle." and "Something knocked back." Never name or hint at the Underground, the Shadiest Dealer, the Radiant Fort, the Warm Below, the Stillness or the Seventh Keeper in any player-facing text.
- PREPARE ONLY, never deploy: bans, ghosts/multiplayer, online leaderboards, and anything that needs Firestore rules. firestore.rules in the repo is for Jonah to publish by hand in the Firebase console.
- Facts in learning games must be checked against reliable sources with a row in specs/learn-arcade-facts.md. No invented facts, nothing medical or scary. (Reading web pages needs his approval; search results from USGS / NPS / USDA were used so far.)
- The Wilds is a separate world: nothing and no names from Wilderland, no tickets. The Learn Arcade has NO rewards.

## TOMORROW MORNING (Dec 9): Jonah's 15 to 20 minute event
He needs his helpers and moderators working. Staff ranks stages 1 and 2 are built (builds 27a to 27g). What he must do first is at the top of MORNING-REPORT.md:
1. Publish firestore.rules from the repo in the Firebase console (diff in specs/staff-ranks.md section 3).
2. Menu > ADMIN > Staff: hire and manage: hire each helper and moderator by arcade username.
3. One helper opens Menu > ADMIN > Permission Powers and should see buttons, not "Waiting for the owner to publish the new rules."
4. Keep F8 (Moderation) open during the event.
If the rules are not published, staff can still flag messages to him, and he mutes from F8.
NOT VERIFIED: the rules were never run on a Firestore emulator, and nobody has confirmed the live rules match the repo. Expect bug reports here first.

## What was built on Dec 8 (builds 26c to 27h)
- Learn Arcade (learn-arcade.js): a separate arcade; leaving needs the parent code; Calendar and Field Notes inside.
- Monty's Mountains (montys-mountains.js, monty-facts.js): four mountains, forging, 21 checked facts shown once each in a 3 second lesson, an admin row.
- The Wilds: attacks in any direction, the Salt Trader, fall fix, a different list per tier, two new areas (the-wilds-areas2.js), path-finding on step levels, stats x1.01 a point past 20, spend xN, saves that wait for the account.
- Sticky save keys for Sugar Siege, The Wilds and Monty's Mountains (a late sign-in can no longer overwrite an account save).
- Bounce Up Skyward: Parachute cap 5, hearts fix, a red arrow to the boss, sky to 5,600 m (bounce-rpg-high.js), no single-cloud rows.
- Home screen: a Start Here row. Prize Counter: five tabs + More, folded filters.
- Full screen for the extras.
- Staff: staff.js (ladder, hire / promote / demote / fire, Permission Powers by rank, tasks), WLCloud.staffX in firebase-sync.js, the staff log in F8.

## Half done (built, but not finished or not proven)
- Staff stage 2: built and tested against a model of the rules only. The rules are in the repo, unpublished, never run on an emulator.
- Bounce Up Skyward above 2,500 m: open, with enemies, but no zone rules, no boss, no story. "Skills don't work" has not been looked at.
- The Wilds: the Wreckers' Climb ends at a closed gate (the Drowned Stair is not built). Neither new area has been played by hand.
- Home screen and Prize Counter: first small steps only; Jonah has not reacted yet.
- Monty's Mountains: 21 facts; "more learning" was asked for and only three facts were added since.
- Sugar Siege: its late sign-in fix was not tested on its own.
- Deep Mines auto cash out while not playing: not started (question 169).

## The queue, in order
1. Bug reports from the event.
2. Bounce Up: the world-wide quest (online, everybody: prepare + rules diff), a look at "skills don't work", zone rules and a boss above 2,500 m.
3. Deep Mines auto cash out while not playing (waiting on his answer, question 169).
4. Monty's Mountains: more learning (he asked; pictures per fact or a quiz were offered), more facts.
5. The Wilds: the Drowned Stair, a new kind of view, class abilities, gear.
6. Second passes on the home screen and the Prize Counter after he reacts.
7. Staff after the event: small time ranks, a chat badge, game blocks for the admin line.
8. Older: Sugar Siege art (heroes, enemies, towers), ticket leaderboard fix, Trailhead Defense graphics, tutorials.

## Open questions for Jonah (MORNING-REPORT numbers)
138, 141, 143, 144 (older); 152 to 155 (Learn Arcade); 156 (approve page reads for fact checks); 157 to 159 (Monty names and feel); 160 (menus full screen?); 161 (refund Parachute levels above 5?); 162 (stat curve; answered: x1.01); 163 (answered: walk put back to level 250); 164 to 168 (staff; 166 and 167 answered yes); 169 (Deep Mines auto cash out); 170 (staff tasks and amounts).

## How Jonah works
He writes fast and short, often several messages while you work. Read each one literally first; if a word looks like a typo that flips the meaning, say which way you read it. He reacts to what he sees, so ship small and tell him plainly what is not tested. When he is unhappy he says so in one word; fix the thing, do not argue.

## ADDED BY THE NIGHT CHAT (Dec 8 evening to Dec 9; live build 2026-12-27z, so the next build is 28a)
Read HANDOFF.md from "DEC 8 · BUILD 27i" to the end, and the top of MORNING-REPORT.md.
- EVENTS (Jonah's brief "EVENT CREATOR + HOW TO PLAY", "go" given): stage 1 and chaos-in-games are live (events-core.js, events-admin.js, events-chaos.js, welcome-card.js). Data = config/control.evj (JSON text, NOT a map: ctrlSet merges and a merge never removes a key in a map). Not built: forced races, trivia bank (every fact needs a source row), run sheet and templates, How to play cards per game. The real cloud save was never tested.
- PRESTIGE TREE (his brief "GIANT PRESTIGE TREE", "go" given; whole tree = 1,000,000 Diamond Stars; no either/or forks): specs/prestige-tree.md has the cost table and every built node. Files: prestige-tree-data.js (nodes), prestige-tree.js (logic, WLE.ptHas / ptVal), prestige-tree-fx.js (one hook per effect), prestige-tree-art.js (the screen). 14 of 204 planned new nodes are built. A node is added only with a working effect and a test. Boughs with no new node yet: Rebirth and Stars, Pets and Home, Learning, Crown.
- EXTRAS ON THE FLOOR: XTRA cards in dc.html (Sugar Siege, The Wilds, Monty quarter-size). The three new Developed games go in that row.
- WAITING FOR JONAH'S "go" (plans are in the chat, not built): THREE NEW DEVELOPED GAMES (Cog Hollow, Lantern Watch, Dice and Deep; build one at a time), EMOJI REBUILD of every prize picture and emblem (558 different emojis in prizes-more.js / prizes2.js; he said "later"), Fishing Hole Pearl Dive numbers (MORNING-REPORT 176).
- LESSONS FROM THE NIGHT: (1) look at every new screen in a picture, tests alone missed a wrong font and a double card; (2) anything appended to <body> must set its own font-family; (3) the test page may auto-Rebirth on load, so pass your own numbers to WLP.doRebirth; (4) HANDOFF.md is not all "## " sections: only append at the end; (5) dev-tests/rebase-mine.py sets WN.v to the build by itself; (6) start `python3 -m http.server 8770` in the same command as the test, it does not survive between commands; (7) publishing to the artifact was blocked for this chat (outside guests can open it): the repo and the live site are current, the artifact copy is at 27h.
- Open questions now go up to 178.

