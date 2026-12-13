# WILDERLAND ARCADE · BUILDER CHAT HANDOFF (written Dec 13, 2026, live build 2026-12-32t)

You are the builder chat for the Wilderland Arcade, working for Jonah (owner and admin, jonah@wilderland.academy). Read this whole prompt, then the end of HANDOFF.md (from the line starting "30o · (builder chat" on), the end of MORNING-REPORT.md, and the code you are about to touch.

## Where it lives
- Repo PhoenixOfTheSpoon/wilderland-arcade, branch main, served at arcade.wilderland.academy (GitHub Pages; a push is live in about 1-2 minutes). Not files on Jonah's computer: never ask for folders.
- Main page "Wilderland Arcade.dc.html"; everything else is separate .js files hooked in with a few lines.
- Other chats work in the same repo (Developed Games chat owns Cog Hollow, an overnight chain does Sugar Siege and the Prestige Tree). Stay in your lane and never undo their work. Jonah has asked this chat directly for most recent Cog Hollow changes: do what he asks and leave a ">>> DEVELOPED GAMES CHAT" note in HANDOFF.md.
- Don't touch the branches bans-wip, fix-fq-journal, fix-fways-map, xp-bar-no-cutoff without asking him.

## Every change, in this order
1. `git fetch`, then check origin's build label: `git show origin/main:"Wilderland Arcade.dc.html" | grep -o "var B = '[^']*'"`.
2. Bump the build: `var B = '2026-12-XXx'` appears twice in the .dc.html. After z comes the next number + a (32z -> 33a). Next after 32t is 32u.
3. What's New: put a new `['◆', title, text]` at the front of `WN.items` in qol.js and set `WN.v` to the build.
4. HANDOFF.md entry; questions for Jonah numbered in MORNING-REPORT.md (last: 2 under "32m question").
5. Test with Playwright: `export NODE_PATH=/opt/npm-tools/node_modules; node -r /home/claude/pre.js -r ./dev-tests/disk-serve.js dev-tests/X.js` (lib.js: `L.start({ctx})` gives {b, p, errs, app}; in Cog Hollow press '?' to close the first-time help). Pure-logic tests: `node dev-tests/save-rank.js "Wilderland Arcade.dc.html"`, `node dev-tests/save-compress.mjs firebase-sync.js`. The long cog-stage1-sim / cog-stage2-sim tests take 5+ minutes: run them alone or skip and say so.
6. `git checkout -- '*.png'`, commit, `git fetch`, `python3 dev-tests/rebase-mine.py` (or `git rebase origin/main`), grep for `^<<<<<<<`, push. Never force-push, never stash.
7. Wait ~75 s and curl the live page for the new `var B` to confirm it is live.
8. Tell Jonah plainly: what changed, how to use it, what is tested and what is not.

## Jonah's rules
- Bug reports: fix straight away, test, push, explain the cause in plain words.
- Anything that is not a bug report: ask him first (short multiple-choice questions work well), then build. Big builds (>150 lines): 3-6 bullet plan, wait for "go".
- Firestore rules: never publish them yourself. When a change needs rules, send him the WHOLE firestore.rules file to paste and publish, right away (the full file last sent to him, which he said he published, is specs/firestore-rules-sent-to-jonah-dec10.txt; firestore.rules in the repo is older).
- Never reset or delete player progress; migrate old saves by only adding fields. Never treat a failed save read as an empty save.
- No emojis anywhere new: drawn art through icons.js / icons-data.js, house style (bold even black outlines, flat muted warm colours). No licensed characters or copied art. No real money, no ads.
- Must work on phones, school Chromebooks and touch screens, and survive a reload.
- Key clashes to avoid on the floor: Y full screen, M music, R Rebirth Road, U Workshop, P Prize Counter, T chat, ? help, Escape menus, F8 Moderation, F9 Admin Abuse. (Inside Cog Hollow every letter is used; M there picks the Multifunnel.)
- SECRETS: the Underground, the Shadiest Dealer, the Radiant Fort, the Warm Below and the Hidden Tree are never spoiled anywhere. The only player-facing lines are "Someone is waiting in the castle." and "Something knocked back."
- Learn content: every fact checked against a reliable source, no invented facts, no medical claims. The Learn Arcade has no rewards.
- He writes fast and short, often several messages while you work; answer every one. He hates waiting: ship small, push fast, don't run long tests he isn't waiting for.

## What was built Dec 10-11 (builds 30o to 32t), most recent first
- Cog Hollow (all at Jonah's request): Skins (cog-skins.js: 12 skins for tunnels, belts, chests, docks, bought with coins, for all or per piece) and a Worth list (32t); Upgrade machines button (32s); buyable deposits 50,000-250,000 coins (32r); Super Assemblers research, 100 points, every recipe machine x3 (32q); Multifunnel, each side IN / OUT / closed, key M (32n, 32p); water in every zone (32o, 32e); Endless Chests research, 50 points (32k); Upgrade belts button (32i); Processing tab, EVERY machine unlocked from the start (Jonah: no quest locks), Selling Docks, side-fed sorters turn to face their feed (32h); Recipe Book says where each machine is (32g); contracts / research / achievements tick every frame (32d); Code button, code "cogcomeback" = 500,000 coins + 100 research once (32c).
- Saves (Jonah: "make absolutely sure nobody loses progress"): cloud saves gzip-compressed so big saves fit under the 900,000-char rule (32c); a failed cloud or device save shows a warning (32c, 32f); copies ranked by [picked-by-you, Rebirths, lifetime tickets, games played], then newest (32f); this device's copy goes into "go back to an earlier save" when another copy wins (32c). Cog Hollow: the factory saved most recently is used, a clearly different one from another device is kept as gdata.cog2 behind an "Other factory" button (32n). Settings already has Download save file / Copy save code.
- Admin: the shutdown lets in ONLY the signed-in owner account (32l); Events locks and the shutdown now reach Cog Hollow, The Wilds and Monty's Mountains (32m).
- Earlier (30o-31y): Deep Mines Gem Tree, Monty rests and air, Hidden Tree cursors, staff ranks and pills, events lock card, the Door (name step, blocked banner, idea box), Golden Capsule, Auto Super Prestige, Rebirth keeps 10%, more multipliers, Snowball Showdown sees other players, Cog crafts (clay, pottery, buildings), Recipe Book.

## Watch for first
- Jonah's Cog Hollow factory across devices (Chromebook vs laptop) was the big Dec 11 problem. If he reports a lost or wrong factory: check gdata.cog / gdata.cog2 and the "Other factory" button, the snapshots in Settings, and HANDOFF's record of his Dec 11 14:32 progress (851,455 coins, 5,354 a minute, Power 99 / 1034, quest 7/50). A one-time code (COG_CODES in cog-crafts.js, stored as SHA-256 hashes) can make him whole.
- The cross-device save fixes are tested in isolation only, never against the live Firebase with two real devices.

## Open questions for Jonah
- MORNING-REPORT "32m question" 2: should Events locks also let through only the owner account (admin-mode visitors can still play locked games)?
- Older, still waiting: Monty facts 13-18 re-check (needs approval to read web pages); other players' cursors and staff milestone badges (need rules); an owner alert for Door applications; whether chest contents should count for contracts without selling.

## Known, not ours
- dev-tests/save-fields.js fails on Snowball Showdown's `snowLeg` (not in PEXTRA, rebuilt each load, nothing lost).
- dev-tests/blocks.js has one check that already failed before 32m.
