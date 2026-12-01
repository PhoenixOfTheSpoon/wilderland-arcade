# WILDERLAND ARCADE — HANDOFF PROMPT FOR A NEW CHAT

Paste this whole file into a new chat (or attach it) and say "continue the queue".

## 0. Who I am and how to work with me
- I'm building **Wilderland Arcade**, a big kid-friendly multi-game web hub for Wilderland Academy. I'm the admin: **jonah@wilderland.academy**.
- **NOTHING RESETS.** Every save, item, ticket, prize, pet, star, home, quest, boss reward and setting must survive every update. If a system changes, migrate old saves; never wipe them. Hearts have no cap. No real money, no ads.
- Always keep working: Learn mode, parent controls, the auto-rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the admin tools. Each game shows only its own admin controls.
- My token-efficiency rules (verbatim):
  1. **No Full-File Rewrites:** Never output entire files unless explicitly asked. Output ONLY the specific functions, CSS rules, or HTML blocks that need to be added or changed.
  2. **Use Anchor Comments:** When showing code edits, include 2–3 lines of surrounding context with `// ... existing code ...` markers so I know exactly where to paste the changes.
  3. **Be Concise:** Skip conversational filler, introductions, and summaries of what you are about to do. Give direct answers and code immediately.
  4. **Stay Scoped:** Do not refactor, reformat, or suggest changes to unrelated games, styles, or systems outside the exact bug or feature I asked about.
  5. **Modular Mindset:** When I ask to build a new mini-game or major feature, structure it as a standalone, self-contained module (separate `.js` or `.css` snippet) rather than coupling it tightly to the main file.
  6. **Ask Before Large Generations:** If a request requires generating more than ~150 lines of code, outline a brief 3-bullet plan first and wait for my confirmation before writing the code.
- Bug reports from me jump the queue ("prioritize X ASAP"). Fix, test, publish, then continue the queue.
- Keep chat replies short. You edit the files yourself, then commit, push and publish (section 2).
- **FAMILY (user, Nov 29): Minccino is MAU MAU's big brother. Chao Chao was BAU BAU's brother. Little Mow is nobody's brother.**
- **ART (user): prefer RECTANGLES over ovals/circles (boxy heads, hats, coats); thin lines; nothing may float off a body (Bau Bau's cape-trim dots read as floating hands → now an ermine band).**
- Characters to remember: **Lord Emperor Bau Bau is a TABBY CAT.** Royal Guard **Mau Mau** is a cat (the tank, eats treats, "SHIELD BELLY!"). **Loki** is a golden retriever sorcerer who can't resist sticks and balls. **Dumpling** is a leopard gecko, the "Little King": always drawn SIDE VIEW, lying flat like a real gecko, never standing. **Hex Guard Maverick** (was Rufus; named after the user's real dog) guards Howling Pass. Teammates: Maya, Leo, Ava and Sam. **Old Pip** is the penguin at Camp Cocoa. **Oswald** is Nell's missing cat.

## 1. Repo, publishing, builds
- GitHub: **PhoenixOfTheSpoon/wilderland-arcade**. Clone it and work there. Commit, then push after every change.
- Live page = a claude.ai Artifact: **https://claude.ai/code/artifact/510dea48-1eb1-4d98-b9c8-3a2bb1d72796**
  - Publish with the Artifact tool, using that `url`, `root` = the repo folder, and `files` keyed `"project/<file name>"`. The HTML must also be listed as `"project/Wilderland Arcade.dc.html"`.
  - Only send the files you changed; the others are kept.
  - If a publish is refused because a file wasn't read as published, read it with action "read", diff it against git, then publish.
- **BUILD string:** it appears twice in `Wilderland Arcade.dc.html` (the head boot script and `const BUILD`). Bump it on every publish, e.g. `sed -i "s/2026-12-14c/2026-12-14d/g" "Wilderland Arcade.dc.html"`. The current value is **2026-12-17i**.
- **What's New:** `WN = {v:'2026-12-14c', items:[[emoji, title, text], ...]}` in `qol.js`. Add an entry for each big update and bump `v`.
- Local test server: `python3 -m http.server 8770` in the repo, run in the background. Playwright and Chromium are preinstalled (`require('playwright')`).
- `firestore.rules` exists but **is still not published to Firebase**. Publishing it needs a browser, signed in to the Firebase console as the admin. Admin-only events must be enforced by Firestore rules tied to the admin's Google account; players can only read events.

## 2. Architecture (the important parts)
- `Wilderland Arcade.dc.html` holds the shell (React component), the loader, saves, the floor and the cabinets.
  - The head boot script preloads files, runs the CORE files right away, then runs the GAMES files in order.
  - A game mounts when `window.Arcade.games[id]` exists.
  - **CORE:** arcade-core, prizes-more, prizes2, economy, achievements, avatar, pets, rebirth-road, wonders, qol.
  - **GAMES:** music, live-events, moderation, calendar, games-board, games-edu, games-action, games-skill, games-extra, games-new, games-td (Trailhead Defense), games-space, games-idle (Deep Mines), games-secrets, games-more, games-more2, games-more3 (Snowball Showdown), snow-cast, snow-world, snow-saga, snow-saga-story, snow-saga-post, snow-raids-art, snow-raids, snow-castle.
  - **To add a file:** append it to the GAMES list in the head script.
- Save safety net is in the HTML: `snapSave` keeps 6 snapshots in IndexedDB, and Settings has a "Your save" panel to export, import and restore.
  - `window.WLOnCrash` closes a crashed game safely, and `A.loop` is crash-safe.
- **Snowball Showdown** (`games-more3.js`):
  - Arcade modes, plus a Loadout with gear in 5 slots (gloves, boots, hat, scarf, pack).
  - Rarities live in `GRAR`: Common, Uncommon, Rare, Epic, Legendary, Mythic, Snow. `makeGear(minR, slot)` creates gear.
  - The Forge and Fuse ("Fuse ALL the way up") are here. Special balls are in `BALLS`.
  - Admin entries are in the admin list near "Kingdom:" and "Raids:".
  - `openWorld()` starts the Snow Kingdom with an X API (`PERM`, `makeGear`, `gStat`, `maxHp`, `armM`, `spd`, `mates`, `learn2`, `stat`, …). `PERM.frost` = Frost Crystals 🔷 and `PERM.bank` = snowflakes ❄.
- **Snow Kingdom engine** (`snow-world.js`):
  - The world is 140×140 tiles of 48 px. Camp Cocoa is around tile (50, 86).
  - Its save is `W = PERM.ow`, holding `W.base` (castle tier and rooms), `W.saga`, `W.rs` (raids), `W.titles`, `W.outfits`, `W.treats` and more.
  - It builds a context **S** (getters and setters for its internals) and passes it to the modules.
  - The hook object **SG** is built in a chain: `SG = A.snowSaga(S)`, then `SG = A.snowRaids(S, SG)`. The raid module wraps the saga hooks.
  - When a hook returns true, the module handled it. The hooks are: things, goal, update, move, tile, drawTiles, drawWorld, ents, drawScreen, drawTop, drawMini, key, down, respawn, bossAI, hurtBoss, bossDown, drawBoss, drawFoe, drawBar, mauSpot, mateSpot, raidMods, warTable.
  - Bosses flagged `saga:1, brain:1, draw:1, bar:1` are run by the modules.
  - Realm space (saga regions and raid floors) is tile x ≥ RZ = 4000 (since 16r; the Frontier surrounds the Heartland). Raid floors RZ..RZ+40, Saga from RZ+40. The saga keeps one region in memory at a time.
- `snow-saga.js`: 11 regions, climbing, gliding (needs the Snow Cloak), swimming, stamina, Ice Shrines with puzzles, waystones, cooking.
  - The Aurora Statue gives blessings for 4 emblems each, capped at 8 hearts and 8 stamina.
  - Anti-stuck: you can always walk out of an edge, and pushing a direction for 1.5 s without moving sends you to `lastSafe`.
- `snow-saga-story.js`: the 9-chapter Dumpling Saga with 8 region bosses and Dumpling fights 1–6.
  - Fight 6 has 10 phases. **Being knocked out resets him to full health and phase 1; leaving keeps his health** (`W.bhp.dump6`).
  - `SAGA.drawGecko` is exported for other modules.
- `snow-saga-post.js`: post-game "Cat Gone Missing", 3 god fights and the Gecko God (50 layered bars), with the rematch leaderboard `snowgod`.
- `snow-raids.js` + `snow-raids-art.js`: **Raid Season**.
  - 10 raids with floors coded c/r/b/l/k/g/m/G/B. Difficulty and modifier lists are `DIFF` and `MODS`.
  - A mechanics library `MECH`: slam, charge, breath, ring, orbs (reflectable), volley, adds:shield/heal/bomb, int (interrupt), stack, spread, pz (puzzle), dive, wind, mirror, crawl, tail, camo, bh (black hole), bloat. Each boss's kit is in `KIT`.
  - Also: stagger, weak windows, enrage timer, the tank (Mau Mau), checkpoints, War Table panels, the Quartermaster, relics, leaderboards (`WLCloud.postScore`/`top`) and admin (`SG.raidAdm`). Saves are in `W.rs`.
- `snow-castle.js`: the base is a castle walled around all of Camp Cocoa (tiles 38–62 × 76–96). 12 base levels (`W.base.tier` 0–11, shown as Level tier+1 / 12); wall looks per level in `WL`; `keep()` draws the main castle; `SPOTS` places 18 room buildings; levels 5–12 add `dress()` decorations.
  - Base logic is in snow-world.js (`TIER_N`, `TIER_COST` ×2.5 per level, `ROOMS` with `at:` unlock level, `roomCost`, `buyRoom`, `tierUp`, `upgradeAll`, `MILE` one-time rewards, Frost Crystal Mine `mineHas/mineTake` with `W.mineAt`, Map Room flags `W.mflags`, Infirmary gold hearts `p.over`).
  - Snow Friends Lodge (`rooms.lodge`) gives teammates in every Snowball game (games-more3 `lodgeN/lodgeUp`).
  - Gates are made in snow-world `genMap`. Walls look different at each of the 4 tiers.
  - There's one building per room, growing at levels 1–4. Pressing E at a building opens `roomPanel`.
- `music.js` (`window.WLMusic`):
  - Chiptune moods via `WLMusic.mood(name)`: one per region, saga moods (dump1–3, godchoir) and raid moods (r_library … r_void).
  - Also a "playlist" of 8 written songs in `SONGS` (one is **"Hex Pup Hustle"**), a "player" track mode, and Kevin MacLeod mp3 files in `assets/music`.
  - **Known issue:** the player hears "Hex Pup Hustle" everywhere. This is likely because when the music setting is on playlist/player, `mood()` changes are ignored. See queue item A6.
- **Debug from Playwright:**
  - `window.Arcade._dbg.snow().openWorld()`, then `const d = window.Arcade._dbg.snow().wm().dbg()`. It gives `d.p`, `d.W`, `d.SG()`, `d.bossNow()`, `d.foes()`, `d.hurtBoss`, `d.dlg()`/`d.nextLine()`, `d.tileAt`, `d.M()`, `d.chests`, `d.p3.panel()`.
  - Saga admin: `window.Arcade.SAGA.story.adm.*`. Raids admin: `d.SG().raidAdm.*`.
  - App logic is on the React fiber of `header` (`stateNode.logic`), e.g. `.open("snowball")`.
- `dev-tests/`: Playwright scripts I used (smoke = all games open, saga1–3, raid1/3/4, wtclick, castle, sky3 stuck-scan, edge, reach = chests reachable, loadtime). They expect the server on port 8770.
  - Set `localStorage 'wl-wn' = '2099'` in tests so the What's New popup doesn't block clicks.

## 3. Recently finished (don't redo)
- **Sugar Siege** (Dec 14c): `sugar-siege.js`, an EXTRA game (not a cabinet), lazy-loaded by `openSugar()` from ☰ Menu → Extras. No tickets/prizes/Workshop. Own save `localStorage 'wl-sugar-v1:'+profKey`, own achievements, leaderboard game id `sugarsiege` (score cap `SCORE_MAX` = 490,500). 24 generated levels (`genLevel(n)`, seeded), flow fields (`field`, Dijkstra, Float64!), hero wand, 8 enemy types, 8 bosses, 8 building types to lv3 + 2 branches, troops, keep lv1–5 with 12 specializations, Easy/Normal/Hard, mid-wave reload restarts the wave. Music moods `ss_build/ss_battle/ss_boss` in music.js. Debug: `window.WLSugar._dbg()`.
- Base to Level 12 (Dec 14): 12 tiers, rooms to 12, 9 new rooms (Lodge, Armory, Map Room, Infirmary, Beacon, Mine, War Room, Royal Hall, Spirit Vault), milestone rewards, Upgrade all + red dot, Level 12 celebration + Castle Builder diamond + Winter Kingdom Crown (Wilderland hat), admin set base/room levels.
- Snowball Workshop is ticket-only (+2%/level, `tix:1` in UPG_RAW). Old power kept in `P.snowLeg` until the next rebirth.
- Boss knockout rule (first part of the Boss + Difficulty overhaul): knocked out or leaving = boss refills to the top of its current phase (`spawnBoss`; Dumpling 6 too). Old mid-fight saves kept exact health once (`W.bhpExact`).
- Touch controls in the Snow Kingdom: floating joystick (left), THROW button with auto-aim (right), new bottom bar.
- Raid Season: War Table, 10 raids, bosses with tells and counters, Normal–Nightmare, weekly modifiers, keys, sets, relics, tokens, Quartermaster, lockouts, trophies, achievements, titles, leaderboards.
  - Also: objective arrows, hotbar spacing (icons only when it doesn't fit), spread-out teammates, no night sky indoors.
  - The bug where War Table buttons were disabled is fixed.
- Castle base around camp with gates; buildings that grow; E opens a room's upgrade.
- Aurora Statue blessing caps (8 hearts / 8 stamina).
- Stuck-at-edge fix; every chest reachable; Dumpling drawn side-on.
- Snowballs fly over gaps (Dumpling phase 6 throwing while gliding works). Snowball range doubled, charged throws go further, teammates' range is longer.
- Fight 6: being knocked out resets him to full health; leaving keeps it.

## 4. THE QUEUE (in this order)
**USER ORDER (Nov 27, 4:34 pm):** 1) DONE 14s mass forge (`forgeMany`, `fuseAllCore`, PERM.fq/faf) + top grade Phoenix +12 (`GMAX = 20`). 2) THE BURNING WINTER (`specs/burning-winter.md`, approved to build in 8 parts). Part 1 DONE 14t: map N 140→280 (`N1 = 140`; old map = `genMap140` unchanged, new lands from `snow-expanse.js` `A.snowExp`: regions, villages pinev/emberford with shop/inn/board (`W.inn`, `W.jobs`), NOTES (`W.notes`), VIEWS (`W.views`), GATES → `SG.expedition`, weather `drawWeather`, region moods reg_* in music.js; fog v3; saga `SV.at.rx` shift). Part 2 DONE 14u: `snow-fire.js` `A.snowFire` (fires/spread/ash `W.ash`, heat `heatAt`/`heatSrc` for Lit+Kindled, ball melt, tools in `W.fx` flags frost/lantern/bomb/pump/heart — unlocked by story later; `PERM.ffb` Frostforged crafted in Loadout Forge; keys L/Z/hold R/N + touch buttons; admin fireHere/fireOut/fireTools). Shatter-in-chill bonus waits for the damage overhaul (Frostbite/Shatter not built yet). Part 3 DONE 14v: `snow-kindled.js` `A.snowKindled` (FOE k_* Kindled — story-only spawns; w_* wild creatures in new-region pools, rare flag; hooks: ai in foe loop, hurt(f,dmg,src) in hurtFoe, draw in drawFoe, died in killFoe, smoke drawOver; admin kindled/wild). Part 4 DONE 14w: `snow-lit.js` `A.snowLit(S, SG)` wraps SG between saga and raids (like raids do). Save `W.lit` {on, ch, st, heat (World Heat = ch−1, max 5), sc/rs/rd (Scorched regions, heal meter 30, healed), cl (clues), sight/sT/seen}. Unlock = `SV.flags.godDown && SV.flags.oswaldHome` (old saves unlock on entry); before that only a smoke-column teaser at tile (196,198) that fades as you approach. CH[1..5] step types talk/go/fires/kill/clues/boss (polled, no extra hooks: story fires via `S.fire()` = fx2, tagged foes `f.litq`). Tools given by steps: pump, lantern, frost, bomb, heart. Lit bosses `lit1..3` (BOSS.lit, saga/brain/draw; HP 80k/95k/110k ≥ Gecko God 75k, Threat-scaled; escapes at 35%; bolts, telegraphed circles, fire walls (2+), summons, blink (ph2+), ember rain (3)). Sightings from end of Ch3 (every ~5 min, 60 s). Ch6 = to-be-continued (keeps). Admin: Unlock Lit story, jump chapter, finish step, World Heat, sighting (`wm.adm.lit`). Test `dev-tests/lit.js` (32 checks). Also 14w: FIX big map crash (`mrBig` used TY that was not in scope → Map Room lv 4+ crashed on M). 14x: loader retries failed game-file downloads 3× (`addS` in the mount loader, `window.WL_LOADFAIL`), and a game that never registers shows a Reload button instead of endless "Loading game…" (user saw every game stuck right after the 14w publish; test `dev-tests/load-retry.js`). Part 5 DONE 14y: `snow-keeps.js` `A.snowKeeps(S, SG)` (wrapper between lit and raids). 8 keeps KD (thorn, glass, cliff, black, cinder, fang, mire, iron), placed deterministically by `fits()` (avoids chests, waystones, notes, views, gates, villages, Lit spots; 13×13 WALL ring stamped into M, FLOOR inside, PATH ring outside; `keepAdm('reach')` BFS check). Save `W.kp` {k:{id:{g, wb[2], t[4], pr[3], fo, cap, dmg, up{w,t,c,g}, s}}, atkT, won}; `ST()` must return the SAME object (bug fixed). Structures hit via new world hook `SG.ballWall(b)` (ball hits a solid tile). Lords `kl_<id>` (300+120·tier, Threat-scaled) and for sc keeps `ks_<id>` (Kindled Lord 30000, heat). Outposts: `S.WAYS['kp_<id>']` + `W.ways` (fast travel), rest, upgrade panel, defences `defTick`. Counterattacks every ~10–14 min of play (`atkTick`); off-screen result by defence levels; lost → `dmg` until cleared. Scorched: when Lit ch ≥ 6, sc keeps are seized (`seize`, upgrades kept) and need retaking (`s = 2`). New S fields: WAYS, chests, M, tm, regionAt, repaint. Admin: keeps list/go/ready/capture/reset/attack. Test `dev-tests/keeps.js` (22 checks). Also: Lit now counts only `k_*` foes as Kindled (wild creatures share the kx flag). 14z: What's New pops up only UNSEEN items (by title, `wl-wn-seen` in localStorage; old saves count all but the newest as seen; max 6 in the popup; menu button shows the last 12). Every new WN item needs a NEW title. Test `dev-tests/whatsnew.js`. Next: part 6 Lit chapters 6–10, finale, reveal, world healing. 3) Rest of the music overhaul (`specs/music.md` parts 2–4). 4) Multiplayer (`specs/multiplayer.md`). 5) Castle + room cap to level 111: once a level costs more than 100M snowflakes or 100K Frost Crystals it also needs side quests from the side quest overhaul (`specs/side-quests.md`, 40 quests, new step types) — do these together. 6) Deep Mines overhaul (`specs/deep-mines.md`).
**USER ORDER (Nov 28, 9:15 am): FIRST `specs/forge-phases.md` (Forge Max room + every boss phase plays differently), THEN Boss Fury + Threat tiers, THEN resume Burning Winter part 6 → 7 → 8, then music, multiplayer, room cap 111 + side quests, Deep Mines.**
Boss phases DONE 15b: `snow-phases.js` `A.snowPhases(C)` (C = Object.create(S) + stgNeed/stunB/isRB/addStg), `PH` in snow-world: `PH.hit` in hurtBoss (stagger per phase + variety ×0.78^rep, min .25; plain hits count every 6), `PH.preAI` at the start of bossAI (lure/eat, charge dash, burrow), `PH.tick` before thrTick, draws (`drawWorld`, `drawScreen`, `drawHud(TY)` under the bar). Plan per boss = hash(k): stg[0] classic, rest distinct from pool (reflect weak counter brk env team status speed parry lure; ≥1 reflect/speed), arena per phase (crack walls dark wind flood), and for non-brain bosses move (teleport charge burrow fly zig) + atk (ring spiral rain cross adds). 3 s stagger resist after a stun. Raid bosses (isRB) keep their own action mechanics. Admin: jump boss phase, show stagger method + variety. Test `dev-tests/phases.js` (18).
PURE DONE 15c (user ask 9:23 am): grade `PURE = 21` in games-more3 (`gr`, `gGlow`, `gIcon`, name 'PURE … of the First Snow', `gpow` base 13), `slotPure(sl)`; nine grade-20 (+12) of one slot → PURE at lv 10 (Loadout button + `fuseAllCore`); a PURE slot can't forge/fuse any more. Test `dev-tests/pure.js`.
**NEW SPEC (Nov 28, 9:37 am): BIG MAP REVAMP** — `specs/map-revamp.md` (natural scenery, 6–10 unique pieces + 3–5 landmarks per region, roads with speed boost, trunk-only tree collision + canopy fade, slide along obstacles, clean boss arenas, decluttered HUD/action bar, teammate formation, bigger/smaller minimap, replace the fox emoji with art, saves safe, performance). User (9:48 am): MAP REVAMP RIGHT NOW, then Boss Fury + Threat tiers, then Burning Winter part 6.
MAP REVAMP part 1 DONE 15d: `snow-scenery.js` `A.snowScenery` (init from snow-world before the saga block; SETS per region: tall/odd/deco pieces, colours, grove density; `piece()` cached per tile: grove noise thins TREE/DEAD tiles (thinned = open ground, no collision); `trunk()` = trunk circle used by solidAt for TREE/DEAD; `drawGround` drifts/patches/deco for SNOW/DEEP (old identical mounds skipped when SCN); 48 landmarks LMK (3 per outdoor region) drawn + `mapMarks` on minimap/big map). Player slides around corners (movement nudge), saved-inside-solid players moved out, DEEP slow .88. Test shots `dev-tests/scenery-shots.js`. MAP part 2 DONE 15e: `snow-roads.js` `A.snowRoads` (A* with consistent heuristic + closed set; spanning tree of ≤75-tile links between camp, non-spirit/non-outpost WAYS, VIL, keep gates, landmarks; carve 2 wide to PATH; ROCK/WATER only in new lands (cut / ICE bridge); never WALL/GATE/VEIL/HOUSE/HOLE/CAMP/16), trail marker (`RD2.setTrail` from a big-map click, redrawn, clears on arrival), minimap size toggle `W.mmBig` (+/− button, `mmT`). Test `dev-tests/roads.js`. Also 15e BUG FIX (user 10:17 am): raid floor objects snapped to reachable open floor (`setupObj` local `wp`), test `dev-tests/raid-objs.js`. 15f: MAP part 3 DONE (SCN.setArena during open-world non-raid bosses r 430: trunk null + fade; mates spread around boss; tags only when hurt/busy/near; action bar MAIN throw/ab/use/roll + More (Tab, `W.barMore`), fades after 5 s idle (`lastInT`); snow-fire HUD only when hot/near fire/lantern/spray (`hudT`); economy.js golden critters are SVG). BUG FIX: world takes a COPY of the cached map (`M0` pristine, `M` per visit) — reopening used to stamp keeps/roads twice. Replant: `FX.replant(pred)` (only where `M0` had trees) via Camp Thing and Lit region heal. Rocks: `SCN.drawRock` (cliff masses with rounded corners, boulders for lone rocks). Snow Cloak glides over WATER/HOLE in the Kingdom (`glideOK`, `blockedG`, `glideTick`, 4 s meter). Tests: declutter, reopen, cloak-rocks. 15j: MAP REVAMP COMPLETE — part 4 admin: `wm.adm.colShow()` (red solid tiles + trunk circles + your box), `chunkShow()` (16-tile grid), `lmList()`, `lmTp(n)` (47 landmarks placed). Test `dev-tests/map-admin.js`. NEXT: Boss Fury + Threat tiers (`specs/boss-fury.md`, `specs/threat-tiers.md`), then Burning Winter part 6; Abyssal Descent: user chose AFTER Fury + Threat (then Burning Winter part 6).
15k: BOSS FURY + THREAT TIERS DONE: `snow-fury.js` — `A.snowThreatExtend(THR, TM)` (Abyssal…Infinite, Infinite II+ ×1.3) and `A.snowFury(C)` (FU in snow-world): Fury from healing > FAIR .35 max hearts / 10 s (builds only when last-3 s rate also > FAIR; decays 7/s), ×(1+1.5·fury/100) damage, per-boss anti-heal (hash of B.k), >50% Fury extra hazards, standing still (60 px / 2.5 s) at Fury > 30 → aimed strikes every 1.6 s, 40% per-hit cap unless `opt.noCap` (`p.noCap`, for Abyssal Descent). Threat extras: Eclipse <25% HP, Cataclysm hazards, Godfrost resist ×.55, Eternal totem + revives, Infinite mods. Admin `furyShow/furySet/furyOff/furyState`, threat to max tier. Test `dev-tests/fury.js` (all pass). `d.p3.deadQ()` = [dead, quiz] for tests.
15l (user ASAP Nov 28 7:49 pm) DONE part: Snow Cloak glides over GLIDE_T tiles (water, hole, wall, rock, tree, dead, house; not gate/veil/edge) in the Kingdom using Saga stamina (`SG.stam()/setStam`, max `W.saga.stam`, drain 13/s or 6.5 with starCloak, refill 40/s on land); unreachable fog blocks (>5 tiles from anything reachable from camp 44,92, passing gates/veils/water/holes) auto-filled on load (`W.unreach`). Tests: cloak-rocks (stamina + walls), unreach.
15m DONE: SUPPLY POST `snow-shop.js` `A.snowShop(C)` (SH in snow-world, made just before update): stall at an open camp spot near (50,84) clear of SPOTS; save `W.shop {drone, bLv, sLv, inv:{flask, flare, grap, beacon}}` (cap 20 each); keys 1 drone, 2 flask, 3 flare, 4 grapple, 5 beacon, I bag; touch 🎒/🛸 at BAR-128; chip '🎒 Items' in More. Drone: battery 20+6·bLv s (recharge 2/s), speed 300+45·sLv, `SH.steer` freezes the player, `SH.camAt` moves the camera, `reveal(x, y, R)` now takes a position; flies home when you're hit/boss/raid. Grapple: up to 6 tiles along p.face, lands past the first wall, never through gates/veils/raid doors (`hardAt`). Beacon: not in boss fights or with foes within 260 px. Admin `wm.adm.shop(state|give|tp|open|bag)` + 3 admin menu entries. Test `dev-tests/shop.js`.
15n ABYSSAL DESCENT DONE: `snow-abyss.js` `A.snowAbyss` (pay n = 1000·4^(n−1) / 10000·4^(n−1) paid straight into PERM.frost/bank with `safe()` cap 1e300; `fmt` K/M/B/T then e-notation; `lim` 95−2(n−1) min 50 s; MODS noheal/elite2/shields/shrink/dark, `modsAt(n, seed)` one more every 10 floors; `enter/exit(p)` set p.abyss/dmgX 15/noCap/oneLife/tele; `genTweak` (floor names, dark, shrink), `foeTweak` (elites + shields HP); TITLES at 5…30; LB_CAP 1000). snow-raids: `startRun(..., endless, abyss)` with `run.abyss`, `endGen2`, `eLim/ePay/eFmt/ePre`, `abyNext` (titles, `W.outfits.abyss` at 20, stat snowAbyss), `abyTick`, no hourglasses, respawn → endOver (one life), leaderboard 'abyss'; War Table row (locked until RS.endBest ≥ 10 or RS.abyOpen) → `abyPanel`. snow-world: hurtMe ×p.dmgX, p.oneLife skips the get-up quiz, Abyss melee wind-up `f.wind` .65 s with red ring, music mood 'abyss' (music.js, original), outfit 'abyss'. achievements.js `snowAbyss`. Admin `wm.adm.abyss(abyss|abyGod|abyNextPay|abyOpen|abyState|abyClear)` + 4 menu entries. Test `dev-tests/abyss.js` (14 pass). Known older failure: raid-save 'leaving needs a second E press' (fails before 15n too).
15o BURNING WINTER PART 6 DONE (snow-lit.js): CH 6 The Scorched Keeps (step k:'keeps' c — counts W.kp.k[id].s == 2 over SKP thorn/cliff/black/cinder/fang), 7 Allies of Winter (clues with `lab` at loki/tower/square, Emberford kill wave, Oswald), 8 The Keeper’s Light (cottage + wreck clues, lit4 125k at the lighthouse, escapes), 9 Every Light at Once (beacon fires at tower + shaft, keeps c:4), 10 The Last Light (peak, lit5 150k, 5 phases, no escape; beams + falling sun pieces). REVEAL: Lit is the Mirrormere lighthouse flame, kept burning 40 years by Keeper Marit for her son Tobin's boat the SNOWGOOSE (wrecked in the lake ice); after Marit died nobody told it to stop; Tobin's letter 'Let the light rest' ends it; Lit returns to the lamp as a small kind light (glow drawn at SP.light). `ending()` (L.end, heat 0, all regions healed, fires out, +1500 🔷 +150k ❄, title Keeper of the Light) + `healTick` replants 28-row bands every 20 s of play (L.hb 0..10). Heat now 0–9. Sky fireball (VW·.7, grows with heat), huge during lit5 with clouds. Admin lit('end'), ch up to 11, heat wraps at 9. Test dev-tests/lit2.js (22 pass); lit.js Ch5 check updated.
15p BUG FIX (user: huge regen + full refills beat furious bosses and the Abyss): snow-fury — Fury cuts healing (claw-back `cutAcc`, −90% at 100), big refills count (only prevHp ≤ 0 revives are skipped), OUT-HEAL rule (10 s: healed ≥ 2 hearts AND ≥ 80% of damage taken AND above half hearts → Fury +12/s; `dlog`), stand-still strikes after 4 s even without Fury (2.2 s; 1.6 s at Fury > 30; not raid bosses). Abyss: healing −80% (`ab.cut` in abyTick), every hit ≥ 20% of max hearts (hurtMe). Village Hot Cocoa disabled during boss fights. Tests fury.js (+2), abyss.js (+2).
15q BUG FIX (user: pylons spammed, barely any damage, auto-target ignores them, no health bar): snow-phases — pylons no longer reset after a stun (once per phase), shield damage ×.5 (was .3), health bar + PYLON label, `PH.targets()` → world `autoTarget` aims at the nearest live pylon first; `d.p3.autoTarget`, `d.p3.PH`. phases.js +2 tests.
15r BUG FIX (user screenshot: Lit 4 at 61% in phase 3/4, 'now he's healing?'): Infinite 'vampire' mod healed to B.max; now +0.3% max per hit, capped at the top of the current phase, purple '🧛 Vampire +n' number. fury.js +1 test. (Only boss heal in the Kingdom besides Dumpling's crystal mechanic.)
15s BUG FIX (user: 'it WENT BACK A PHASE WHEN I RELOADED' — Lit 4 phase 3 → 2 after vampire overheal): save `W.bph[k]` (highest phase reached; set on every hit + knockout, cleared on defeat/admin reset); spawnBoss uses max(phOf(saved hp), W.bph[k]) for both refill and B.ph. snow-phases admin 'phase' also saves bhp/bph. phases.js +1 test (end of file). Note: Reflect check in phases.js is occasionally flaky.
15t BUG FIX (user: Vampire broken, 'would take an hour' at Infinite): spawnBoss hp = B.rd ? hpT : max(hpT/TM.bhp[thr], min(hpT, X.armM()·BOSS_HITS 650)) — Threat can't push a boss past ~650 normal hits, never below its Calm HP. VAMPIRE REMOVED entirely (user: 'REMOVE IT') — gone from MODS and FU.hurt; never add it back. fury.js: cap test only.
15u PURE CLEANUP DONE (games-more3): `purgePure()` keeps one PURE per slot (equipped), removes the rest with `payRefund(fuseRefund(...))`; runs on load (`pureNote`), after PURE fuse, after Fuse ALL, and on every Loadout render. `makeGear` random slots skip PURE slots; a piece for a PURE slot gets `gone` and isn't kept (snow-world give() turns it into 10·(rar+1) 🔷). pure.js +4 tests.
15v BURNING WINTER PART 7A DONE: `snow-sidequests.js` `A.snowSideQ(C)` → `SQX` in snow-world (made right before `SQK`; `Object.assign(SQ, SQX.quests)`); hooks: SQX.things in the sq things loop, SQX.tick (update), SQX.draw (start of sqDraw), SQX.at in sqAt. New step kinds: hunt {at, foes}, fires {at, c}, escort {at, to, who, col, slow}, fish {at, n, fast}, sneak {from, at, watch, r}, pay {at, cost, act}. 20 quests: warmwin, fish1-3, sled1-3, hunt1-4, ash1-3, ghost, pip1-3, cocoa, ducks (chains via avail done(prev)). Titles: Champion Angler, Cliff Racer, Friend of Ravenwatch, Bathhouse Builder, Pip’s Apprentice. W.sqx.lore counts lore notes. Test dev-tests/sidequests.js (9 pass).
**NEW BIG SPEC (user Nov 29 10:35 am): `specs/great-balance-frontier.md` — THE GREAT BALANCE + THE ENDLESS FRONTIER (40× map, maps earned via cartographer side quests).** User chose: finish 7A (done), THEN the Frontier, in its 5 parts: 1) balance foundations (snow-balance.js + simulator + Treasury), 2) world engine for a 40× map (chunk streaming, seeded realms), 3) mapping + cartographers, 4) filling the world (150+ quests — the rest of Burning Winter part 7's side quests fold into this), 5) final balance pass. NOTE for Part 1: the 15t boss HP cap (650 hits) conflicts with the spec's fight-length targets (Gecko God / Lit finale 20–30 min) — tune it in the balance pass, and report. Don't change the user's fixed choices listed in the spec.
**NEW STORY SPEC (user Nov 29 10:41 am): `specs/the-unmapped.md` — THE UNMAPPED (Frontier main story: the Blank erases the world's edges, the Cartographer's Quill drawing mechanic, prologue + 8 acts + finale with 10+ phases, 3+ endings).** It needs the Frontier realms (Part 2) and the mapping/cartographers (Part 3). Planned order: Frontier 1 → 2 → 3 → 4 → THE UNMAPPED (prologue, then one act per publish) → Frontier 5 final balance (so it covers the story too). Hard-mode final-boss rematch leaderboard: suggested Firestore cap 1,000,000 (score = 1,000,000 − 100 × seconds, floor 1).
**NEW TEASER SPEC (user Nov 29 11:26 am): `specs/act-x-big-bite.md` — ACT X 'THE BIG BITE' post-game teaser (giant Dumpling eating the world; bites visual only).** Goes right after THE UNMAPPED finale (it unlocks after it).
**FULL ACT X SPEC (user Nov 29 11:34 am): `specs/act-x-full.md` — 8 chapters: the Hunger bar (zigzag 3 rows, targets ×1000 then ×100…), food from all sources, bites that move things to safe spots (always restored), belly dungeon, The Hunger boss (10+ phases).** Goes right after the Act X teaser. Hard-mode Hunger rematch leaderboard: suggested Firestore cap 1,000,000 (same formula as The Unmapped rematch).
15w FRONTIER PART 1 · THE GREAT BALANCE DONE. See the BALANCE REPORT below.
**Specs added Nov 29 (queued):** `specs/art-overhaul.md` (ART + ANIMATION house style — supersedes the graphics half of Burning Winter part 8; placement to be asked), `specs/dumpling-eye-lick.md` (user: "most important" → NEXT).
15x ART PART 1A DONE: `art-house.js` (A.HS toolkit: palette P, mute/shadeOf, sprite cache keyed by effective screen scale (zoomOf from the canvas transform → outlines always 3 screen px), part() = fill + crescent shade (fill shifted toward the upper-left light) + INK outline, eyes() dot eyes + random 2-frame blinks + half-lids for smug/sleepy/content + brows for angry/sad + sweat drop for frightened, mouth() tiny deadpan lines, breath() 1 px / 2 s bob, noodle() limbs, blob() paws/feet, shadow()). `cast-house.js` replaces A.snowCast.hcat/mau/loki and adds kid + pip with the same signatures (bodies/heads cached; eyes, mouths, limbs, tails, props live). snow-world kid() and penguin() delegate when A.HS exists. Loader: snow-cast.js → art-house.js → cast-house.js. Before/after screenshots: `node dev-tests/art-shots.js before|after` → dev-tests/art/{before,after}-{camp,village,ravenwatch,keep,boss,cutscene}.png (before = build 15w).
15y (user: 'Lines are too thick'): outline width is ONE setting, `H.LW` = 1.8 screen px (was 3, overriding the spec's ~3 px). Use H.LW everywhere, never a literal.
**NEW BIG SPEC (user Nov 30 1:46 pm): `specs/snowball-arsenal.md` — SNOWBALL ARSENAL (~200 snowball types in ~20 families, upgrade tracks, milestones, mastery, grades, Workbench recipes, 6-slot belt, Codex, enemy traits, DPS dummy). 7-part plan sent; WAITING for the user's "go". Arcade modes keep the original 6 balls; never nerf the Mega Boulder without asking.**
17q (user 6:56 pm: 'I can’t delete pins on the map'): snow-maps.js pins: tapping a pin sets `sel` and draws Track / Rename / Remove pin / Done buttons on the sheet (ids pt, pn, pd, pc in `btns`); a tap elsewhere only deselects; the hidden 3-tap cycle (`pn.s`) is gone. `MAPS.ui()` / `wm.adm.maps('ui')` for tests. USER ORDER (6:56–6:58 pm): Camp Cocoa = OPTION 1 (two wards), do it right after the pins, THEN Act III, then the Quill tutorial after the camp update.
APPROVED · CAMP COCOA BIG (specs/camp-cocoa-big.md, Nov 30 6:46 pm). Plan + sketch sent (dev-tests/art/camp-plan-option1.png). Finding: NO 60×50 rectangle fits around the camp without moving a story region (x5–65,y54–104 swallows Frostpine Forest's waystone (22,66), Grumblebark's lair (16,62), the raccoon hideout (19,61) and 9 chests; a centred one hits Glimmer Lake and Frostpine Village; south-east hits Aurora Fields and the Ice Giant Ruins). OPTION 1 (recommended, sketched): two wards, 58×50 overall, about 5× the floor area: MAIN WARD x26–62 × y58–108, EAST WARD x62–84 × y80–108, campfire/Pip/throne stay at (50,86)/(46,84)/(50,82); moves only 6 chests ((42,67),(62,74),(29,88),(33,62),(47,103),(36,100)), the First Winter quest spots at the old gates, the gates and roads. OPTION 2: the full rectangle x5–65 × y54–104 with the forest pieces moved north-west. Parts: 1 walls/map stamp + migration, 2 plots + bigger building art, 3 clarity pass, 4 camp directory + minimap icons, 5 tests + screenshots. ALSO QUEUED by the user (6:47 pm): a QUILL TUTORIAL (add it to the tutorial) AFTER the camp update.
17p (THE UNMAPPED · ACT II 'The Sky Bridges', complete): **snow-um-act2.js**, save `W.um.a2 {s, br}`, choice `W.um.ch.a2` = 'people' | 'library' (Highcourt; later acts/endings must read it). New act hooks: `floor(tx, ty)` (tiles that are always walkable: the airship deck; `solidAt` asks `UM.floor`), `busy()` (a set piece is running: Blank patches hide), `hud()` (short HUD line, REQUIRED for every step). Steps 0 Quilla · 1 Castellan ORIEL VANTRY (new, Lantern Foothills) · 2 three bridge anchors at Skybridge Pass, each inside a 2-tile erased band (needs a 2-tile bridge; 2–4 enemies arrive; +15 ink each) · 3 report at the High Courts · 4 the KESTREL airship battle (11×5 deck found by `rect()`, everything else within 16 tiles is 'sky' = erased; wave w rubs out plank column STRIP[w], reach the lantern at the far end ×3; leaving/KO resets the battle, nothing lost) · 5 the choice · 6 boss THE UNBINDER `um_unbind` (a great loose book; 4 phases, quillPhase 2; lair Thunderhorn Peaks) · 7 done. Rewards: `U.relics.a2` (Kestrel's Ink-Horn: 5 ink per tile instead of 6, in snow-quill plan()), `U.q.lv = 2` (150 ink), title Bridgewright, mount skin `kestrel` (#e8743a), +700 🔷. Clues: oldest (the Blank erases in the order things were made: it is PROOF-READING), margin ('Too many mountains. Bored. Add bridges.' in a huge looping hand), scale (a shield-sized warm scale used as a bookmark). NEXT: Act III 'Ashes and Ink' (Frostfire Badlands; Lit's scars remain; set piece = an eruption outrun on a dog-sled team; twist left ambiguous per Burning Winter; music um_a3) as snow-um-act3.js. Test dev-tests/um-act2.js (16).
17o (ACT I chapter 5, the realm boss): REALM BOSSES for The Unmapped = normal world bosses with key prefix `um_`: an act exposes `boss:{k, def (BOSS entry with `ai`, phases), at(), quillPhase, draw(g, B, t)}` + `bossReady()` + `bossDown()`; UM registers it through `C.addBoss` (BOSS[k], LAIR[k]); snow-world hooks: `storyReady`/`storyDone` ask `UM.bossReady`, the death branch calls `UM.bossDown`, `hurtBoss` returns early while `UM.bossImmune(B, t)` (the QUILL phase: boss at ~12% alpha, a stroke within 130 px sets `B.out` for 9 s, +4 s with the Act I relic), `drawBossRaw` → `UM.drawBoss`. Everything else (phases, stagger methods, arena, Fury, Threat health, knockout refill) is the existing boss system. **THE WHITEWARDEN** `um_white` (4 phases, quillPhase 3, lair `firm('f_glacier5', 7, -6)`), ending scene differs by `U.ch.a1`. Rewards: `U.relics.a1` (Whitewarden's Lantern), `U.q.lv = 1` (+25 ink), title Whiteout Walker, mount skin `blank` ('Parchment', #f7f1e3), +600 🔷, `a1.done()` → true (S.s 9). Act I is COMPLETE. NEXT: Act II 'The Sky Bridges' (Aurora Highlands; bridges the Blank erases one by one, redraw them under fire; set piece = airship battle; choice = save the capital's people or its library of maps; music um_a2) as snow-um-act2.js, pushed to A.snowUmActs AFTER act 1 in the loader. Test dev-tests/um-act1.js (23).
17n (THE UNMAPPED · ACT I 'Whiteout', chapters 1–4): acts plug into snow-unmapped.js through `A.snowUmActs` (load the act file BEFORE snow-unmapped.js); an act = `{id, n, done(), goal(), target(), things(L), tick(dt), drawWorld(g, t), mood(), erased(tx, ty), pip(), wantsPip(), progress(), recap(), adm}`; UM delegates to the first act that isn't done once `U.s >= 7`. **snow-um-act1.js**: save `W.um.a1 {s, f, ch}`, choice also in `W.um.ch.a1` ('pip' | 'guild': who got the expedition log; later acts/endings must read it). Steps 0 council (Bau Bau, Mau Mau, Quilla at the throne) · 1–3 the Rope Camp at f_glacier0 (new character ILSA MARROW, last rope of Pip's expedition; 3 relics) · 4–5 the set piece on f_glacier2: 6 rope posts, the Blank is a disc growing from the start at 88 px/s after a 6 s head start (caught = back to the first post, nothing lost; a reload mid-run also returns to the start), posts 2 and 4 sit inside a 1-tile erased ring → draw bridges; posts are placed by `firm()` (3×3 open) and the test checks reachability + that a level-1 walker has time to spare · 6 twist (Pip's log: 'We go to find the edge of the world. Tell no one.') + the choice · 7 deliver → +200 🔷, ink refilled · 8 = waiting for chapter 5. Clues added: north, edge, claw (four ruler-straight grooves in the ice: the dragon's idle claw marks). NEXT BUILD: chapter 5 = realm boss THE WHITEWARDEN at the Shattered Crown (multi-phase, every phase different, ONE phase uses the Quill, boss rules/Threat/Fury/knockout), then rewards (realm relic, Quill level 1, title, mount skin) and `done()` → Act II. Admin: 'Kingdom: The Unmapped · Act I jump to step'. Test dev-tests/um-act1.js (18).
17m (THE UNMAPPED part 2; user 'continue' 5:50 pm, and 'it doesn’t show main story yet where'): WHERE THE STORY SHOWS: HUD goal line = `UM.goal()` whenever the old story has no goal (step 0 says to talk to Old Pip), compass via `UM.target()` (Pip at step 0), a one-time banner when the world opens, Journal (J) main tab row → `UM.open()`. **Cutscenes** = snow-world `cutscene(lines, done, {cam})` (normal dialogue + letterbox + camera on `cam` + Skip button / Backspace → `cutSkip()` runs `done`); UM's `scene()` adds a 'Previously on' line after 18 h away (`U.last`). **Clue board**: `U.clues`, table `CLUES` in snow-unmapped.js (6 prologue clues, incl. the curled-tail doodle = the dragon's first trace); panel `UM.open()` lists Prologue + Acts I–VIII + Finale, recap, Blank status, clues. **snow-blank.js** `A.snowBlank(C)` → `BLK`: after step 7, one patch (r 6 tiles, 15 tiles from the stone) per UNMAPPED Frontier region; entering wakes 3–5 shapes (`f.bl = regionId`), drawn at ~10% alpha; `hurtFoe` returns early while `BLK.immune(f)`; any Quill stroke within 96 px (`QL` `onDraw(pl)` → `BLK.onStroke`) sets `f.out = t + 12`; clearing → `U.z[region] = day`, +25/50/75 🔷, +20 ink, stat `snowBlank`; mapped region = no patch ever. HUD flicker + 'um_blank' music inside. NOT done from the spec's Blank list: 'snowballs leave no trail' and the minimap flicker (only HUD slivers). NEXT: Act I 'Whiteout' (Glacier; set piece = chase across a collapsing glacier with the Blank behind you; twist = Pip's lost expedition was trying to reach the edge; realm boss multi-phase with one Quill phase; music um_a1; relic, Quill upgrade, title, mount skin). Test dev-tests/unmapped.js (30).
17l (THE UNMAPPED part 1; user said 'continue' to the act plan at 5:29 pm): **snow-quill.js** `A.snowQuill(C)` → `QL` (key 9 / ✒ chip; drag = stroke, max 5 tiles; across a gap [WATER, HOLE, erased ground] = BRIDGE over the gap tiles, on open ground = WALL; 6 ink per tile, drawings last 20 s; ink 100 + 25/level, refills 10/s near Quilla or any region stone/cartographer, +10 per map bought, trickles back to 12 when empty so a faded bridge can't strand you; numbers in `A.SB.quill`). `solidAt` asks `QL.at(tx, ty)` (1 bridge → walkable, 2 wall → solid) and `UM.erased`. Pointer hooks: QL.down/move/up are first in the world's down/move/up while the Quill is out. **snow-unmapped.js** `A.snowUnmapped(C)` → `UM`: Prologue "The Missing Page", steps 0–7 in `W.um.s` (gate: `W.lit.end` or admin `force`); the vanished village "Hush Hollow" = a 9×9 blank at `W.um.at` (first 11×11 plain-snow square near the Heartland's south edge, saved once), ring erased, 5×5 middle firm; Old Pip's thing is intercepted by `UM.pip()` at steps 0 and 6; Quilla's step is a separate thing beside her table. Reward: title Guild Cartographer, +300 🔷, stat `snowUnmapped`. NOT built yet (next parts, per the plan sent): Blank zones + outline fighting + cutscenes with letterbox + Main Story journal tab + clue board (part 2), then one act per build, finale. OPEN QUESTION for the user: who drew the world (spec: not an existing character; propose with part 2). Quill upgrades (levels, rope line, ramp) come with the acts. Admin: three 'Kingdom: The Unmapped' entries; `wm.adm.um('state'|'unlock'|'step'|'tp')`, `wm.adm.quill('state'|'give'|'ink'|'plan'|'draw'|'age'|'toggle')`. Test dev-tests/unmapped.js (20).
USER DECISIONS for The Unmapped (Nov 30, 5:41 pm, his words: 'An ancient dragon was bored he wrote the world and sure music it ASAP'): THE ONE WHO DREW THE WORLD = an ancient dragon who was bored and WROTE the world. Seed clues in every act; reveal in the final act. Music: do it now, not with the Burning Winter pass → music.js has `um_main`, `um_blank`, `um_a1`…`um_a8`, `um_final` (17l); the prologue already uses um_blank near the hole and um_main while carrying news (`UM.mood()` → snow-world `umMood`). Each act uses its `um_aN`.
17k (URGENT, user 5:13 pm 'I was 100% reset'): **ROOT CAUSE FOUND AND REPRODUCED** (dev-tests/save-race.js; on the old code the real Kingdom save goes to 0 Frost / 0 gear). After a reload the shell boots as a GUEST (`this.P` = guest profile) while `cloudLogin` awaits the cloud read (17c made that await longer: server read + retries). `cloudLogin` only closed a running game BEFORE the await. A game opened during the await ran on the guest's data; then `this.P = cloudP` was swapped in under it, and the game's next `api.setGdata({sb:PERM})` merged the GUEST `gdata.snowball` into the cloud profile (everything else in the profile stayed, which is why tickets/best were fine). Each publish made him reload → both resets. FIX: (1) `cloudLogin` and `cloudReset` call `closeAll()` right before the profile changes; (2) `this._mountPk = this.profKey()` at mount, and `setGdata` / `store` / `saveGame` refuse when the profile key changed. RULE: never swap `this.P` to another profile while a game is mounted. Evidence from the user's browser (Claude in Chrome on arcade.wilderland.academy, read without booting the game): guest profile `wl-arcade-v1` had snowball frost 2 / bank 72 since Nov 27 = exactly the 'reset' state; cloud `data`, `bk` and `prev` all held the guest Kingdom; IndexedDB `wl-arcade-bk` → `wl-prev:…cloud…` #0 (4:19:17 pm 'when you opened the arcade') still had the real Kingdom (frost 20,686,560, 5 PURE +10, all rooms 12, saga ch 9, Lit ended). A rescue copy of that snapshot is stored in his IndexedDB under key `wl-rescue:2026-11-30-1619`. Also 17k: waystones on the parchment map (FW.extra), far-band cartographers' Unmapped teaser line. NOTE: specs/the-unmapped.md IS the Frontier main story (prologue + 8 acts + finale, the Quill); do not invent another one.
17j: **snow-fq-glacier.js** = Shattered Glacier Expanse, 19 quests (prefix gl_, chain 'The Crown in the Ice' → title Crownfinder of the Glacier; gl_c3 also needs gl_marek). dev-tests/fquests.js now checks every realm file (19 each: 12 region, 3 chain, 2 hidden, 2 wandering) and plays them all. Realms left: aurora, badlands, fjords, tundra, oldk, starfall. USER PRIORITY (Nov 30, 5:06 pm): 'I need the main story of the frontier soon and mapping so prioritize that part' → NEXT BUILD = the Frontier MAIN STORY (spec Part 2 §3: a Cartographer's journey to find the edge of the world, a chapter per realm, dark and mysterious, no gore, does not touch the Dumpling saga or Lit's story) built on the FQ engine, then mapping gaps (waystones on bought maps, viewpoints, Map Room unopened chests), THEN the other 6 realm files.
17i (Frontier PART 4 begins + 2 user bug reports): **snow-fquests.js** = Frontier quest engine (`A.snowFQ.add(realm, [quests])` from data files, `A.snowFQ.init(C)` → `FQ` in snow-world next to ATL). 19 step kinds (go, items, chase, boss, waves, course, escort, stealth, defend, puzzle, timed, investigate, choice, track, photo, fish, cook, follow, talk). Spots are `[dx, dy]` tiles from the region stone; a whole region is resolved at once in ORDER order: flood fill (53×53) from the stone → every spot on walkable, reachable ground, 2+ tiles apart (never put two things on one tile: the giver would swallow the E press). Timers stretch with real distance (`need()`), never below the written time. Save `W.fr.q {id:{s, d, c}}`, `W.fr.qt` tracked; step runtime is NOT saved (reload restarts the step). Journal = key 8 / More chip (realm filter, to do / in progress / finished, search via prompt, 3 recommended next, Track → compass via MAPS quest getter). Quest flags: `chain:1` (realm chain, not counted for the gate), `hidden:1` (only shows within 300 px), `wander:[…]` (giver moves daily), `need:[ids]`. Cartographer gate: `C.gate(regionId)` in snow-cartographers talkTo → needs 2 finished non-chain quests in that region IF the region has 2+ quests (regions without quests are not gated). **snow-fq-reaches.js** = Evergreen Reaches, 19 quests (12 region, chain "The Green Whisper" I–III → title Friend of the Evergreen, 2 hidden, 2 wandering). NEXT: 7 more realm files `snow-fq-<realm>.js` (same shape, add to the loader after snow-fquests.js), achievements for `snowFQ` stat, villages/quest boards/chests per region. Admin/test: `wm.adm.fq('ids'|'count'|'start'|'step'|'tp'|'tpGiver'|'state'|'rt'|'pt'|'pts'|'gate'|'open')`; test dev-tests/fquests.js (36) plays all 19 start to finish.
Shady Dude (user: 'cap on how much it costs… add more or at least make it max out'): `A.SB.shady.capX = 64` (price stops at ×64), `maxBless` 3 → 5 (all), deal row closes when every blessing is owned (no payment), a curse roll when every curse is at its limit becomes a blessing instead of a wasted payment. Ice holes (user: 'holes are ugly'): HOLE tiles join with neighbours into one pool (drawTiles), white rim only on outside edges.
Frontier waystones (user: 'we need waystones in the frontier'): **snow-fways.js** `A.snowFWays(C)` → `FW`; one beside every region stone (`snap(m.x - 2, m.y)`), save `W.fr.ws {regionId:1}`, panel lists Heartland map + touched Frontier stones (nearest first), `C.go` charges `payTravel` and refuses during a boss; Heartland waystones open the same panel once any Frontier stone is touched. Stat `snowWays`. Test dev-tests/fways.js (6). `wm.adm.fways('touch'|'tp'|'list'|'open')`.
Wonders (user: 'I can’t turn off the notifications and where is buy all'): wonders.js `WW.planAll(P)` / `WW.buyAll(a)` (cheapest next level first, one setP, one Undo, never the pin, founder prizes only when unlocked) + hero button; the reveal pop-up `show()` only when `localStorage wl-notif` is 'all' (FEW/OFF → toast). Test dev-tests/wonders-buyall.js (9).
WAITING FOR USER 'go': re-theme of the Dumpling Saga's Ice Shrines / Aurora Statue / stamina wheel / heart reward (user: 'feels a little too copyrighted from botw/totk'); plan sent, nothing changed yet.
17h (user: 'pay 5k snowflakes at the supply shop to spawn the shady dealer beside the shop'): Supply Post panel row 'Call the Shady Dude' → `SDY.summonAt(spot.x + 86, spot.y + 14)` (allowed inside camp for this; not during bosses/off-world; refuses while he is already around), price `A.SB.shady.summon` = 5,000 ❄, usual 90 s stay, deal prices unchanged. shady.js +3 tests (19 pass). USER (4:27 pm): start FRONTIER PART 4 in this chat next.
17g FRONTIER 3 GAP CLOSED · ROAD TRAIL: snow-maps — `RB` (road bitmap per 4×4 block, built 5,000 blocks a frame only once something is tracked; Heartland blocks count as passable), `field(targetBlock)` = one bucket-queue pass from the target (road step 1, open country 8) → `path()` just walks downhill, so the trail never needs recomputing as you move; recomputed only when the tracked block changes. `MAPS.drawTrail` (14 gold dots ahead of you in the world) + dotted red route on the sheet. Target = tracked pin, else the cartographer / atlas job. maps.js 13 pass.
17f FRONTIER PART 3c · ATLASES + TREASURE MAPS (PART 3 DONE): `snow-atlas.js` `A.snowAtlas(C)` → `ATL` (made right after CART; loader: after snow-cartographers.js). GUILD MASTER QUILLA's table at Camp Cocoa (tile 43,90): panel = 8 realm rows + treasure maps. Realm chain once all 6 region maps are owned: `W.fr.at[realm].s` 0 → 1 (take a bearing at the realm's far stone, region `…4`) → 2 (climb 3 viewpoints in the realm, `W.fr.vp`) → 3 (hand over) → done: +500 🔷 +100K ❄ +600 XP, title 'Atlas-Keeper of the <realm>', mount skin `atlas` ('Cartographer', gold), gold banner on the world sheet (`MAPS` calls `C.extra` → `ATL.extra`). TREASURE MAPS `W.fr.tm [{r, n, q}]` (max 5; 1.5% from Frontier kills via `ATL.kill` in killFoe, 25% from a finished cartographer job via `C.onJob`): riddle row (paces + direction from the region stone), ✗ on the region-zoom sheet and in the world near it, 'Dig here' → 300/600/900 🔷 + 40K/80K/120K ❄ + gear rarity 4–6. `W.fr.edge` when you first stand in f_edge. Stats/achievements (achievements.js): snowMaps, snowAtlas, snowFrontier (% explored), snowEdge, snowTreasure. Map Room level 2+: viewpoints shown on mapped regions (realm/region zoom); price cut was 3b. NOT POSSIBLE YET: 'unopened chests on mapped regions' (the Frontier has no chests until Part 4). Admin `wm.adm.atlas('open'|'state'|'tm'|'spot'|'step'|'far'|'tp')`. Test dev-tests/atlas.js (13 pass). NEXT in the user's queue: FRONTIER PART 4 (fill the world, 150+ quests) — plan posted, needs the user's own word.
17e FRONTIER PART 3b · CARTOGRAPHERS' GUILD: `snow-cartographers.js` `A.snowCarto(C)` → `CART` (made right after MAPS; loader: after snow-maps.js). One camp per Frontier region next to its region stone (`camp(m)`: spot snapped to open ground, name, colour, jobs, job spots — all from a fixed hash, same for everyone; worked out only for marks within 90 tiles). Jobs = 1 + band (near 1, middle 2, far 3) from JOBS survey / apprentice / page / view / ruins: survey (3 flag posts, bits in s), apprentice (wake, follows you home), page (3 foes from the region pool spawn; beat them), view (climb the cairn), ruins (3 stones in a hashed order; wrong = start again). Save `W.fr.cq {region:{i, s, done}}` (s 1 = taken, 100 = report back), `W.fr.vp`. After the jobs: buy panel → `MAPS.give(region)`; prices in snow-balance `A.SB.maps` (150/400/900 🔷 + 20k/60k/150k ❄ by band; Map Room −3% per level, max 30%; job reward 40/70/110 🔷 + XP). Viewpoint cairn in every region (E: reveal radius 14 blocks; +60 XP first time). Compass points at the current job (`CART.target()`) when no pin is tracked. Own small job engine (the SQ engine's `spot()` only works inside the Heartland). Admin `wm.adm.carto('state'|'tp'|'skip'|'order'|'price', regionId)`. Test dev-tests/carto.js (13 pass). NEXT: 3c Realm Atlases (Guild master chain), treasure maps, mapping achievements, Map Room shows unopened chests on mapped regions.
17d FRONTIER PART 3a · PARCHMENT MAP (user 'continue' Nov 30 3:04 pm; check-ins every 10 min until ~6:05 pm): `snow-maps.js` `A.snowMaps(C)` → `MAPS` (made right before ARENA_R; loader: after snow-frontier.js). Sheet = 448×448 canvas (1 px per 4×4 tiles): blank parchment (unexplored) / SKETCH (walked: faint wash + ink marks for roads, water, rock, some trees) / FULL COLOUR for regions in `W.fr.maps[region]` (set by Part 3b's cartographers; `MAPS.give(r)`), Heartland drawn from `mini`. `FR.sample` (one gen1 per block, no chunks), `FR.blockSeen`, `FR.setOnMark` (paints new blocks live). Zoom 0/1/2 = world / realm (760 tiles around you) / region (240) — keys 1 2 3 or buttons; pins `W.fr.pins [{x, y, k, t}]` (max 30; 5 kinds; tap a pin: track → note via prompt, 18 safe chars → remove), `W.fr.track`. HUD compass left of the minimap (needle to the tracked pin, or to Camp Cocoa while in the Frontier, with distance in tiles). % explored / mapped per region, realm, world (`MAPS.pct()`, cached). From the Heartland map: 'World map' button or W (`wmap`). Admin `wm.adm.maps('pct'|'world'|'zoom'|'pins'|'give'|'giveAll'|'clear'|'pin')`. (Road trail added in 17g; viewpoints in 17e.) Test dev-tests/maps.js (10 pass). NEXT: 3b Cartographers' Guild → 3c atlases, treasure maps, achievements, Map Room.
17c **SAVE RESET (URGENT, user Nov 30 2:05 pm: admin save reset, PURE gear gone)** — CAUSE FOUND (reproduced in dev-tests/save-safety.js): `cloudLogin` did `try { rec = await loadProfile(uid) } catch(e){}`, so a FAILED cloud read (offline for a moment right after a reload — every publish reloads open pages) looked the same as "this account has no save". With no copy on the device (artifact storage can come back empty) the game made a fresh profile and `persist(true)` UPLOADED it over the real one (data AND bk). With a stale device copy it rolled back and uploaded that. FIX (Wilderland Arcade.dc.html + firebase-sync.js): `cloudRead` retries 3×; while unread `this._cloudRO` = no uploads + toast + `cloudRetry` every 8 s (then pickBest with the current P, real save comes back); `loadProfile` uses `getDocFromServer` (never an empty cache); persist refuses to upload a save whose lifeTix is below what the cloud had (`_cloudLife`) unless wipeAt is newer (deliberate reset); the first upload of a session stores the previous cloud save in the doc as `prev` / `prevLife` / `prevAt` (one step of history, only while it fits; only replaced by a save that isn't behind it). `api.flush()` = persist + flushCloud. RULE: never treat a failed read as an empty save. ADMIN CODE: a new admin-only entry in games-more3 CODES (hash only; `admin:1, pure:1`; non-admins get the normal wrong-code text) → `givePure()` (PURE piece via makeGear exactly like pureFuse in every non-PURE slot, all equipped, purgePure, savePerm, api.flush); same thing as a Snowball admin entry 'Kingdom: Give me max PURE gear' (only when `WLLive.isAdmin()`). NEVER write the plain code anywhere. Tests: save-safety.js (9 pass; crashes on the old build because the fake cloud save gets overwritten), code-puremax.js (11 pass; needs WL_CODE in the environment, skips without it).
**NEW SPEC (user Nov 30 1:57 pm): `specs/ghosts.md` — GHOST PLAYERS (see other online players as harmless see-through ghosts in the Kingdom + on the arcade floor; Firebase REALTIME DATABASE, which the user must create first; database.rules.json must be reviewed by the user's helper chat before publishing). 5-part plan sent; WAITING for "go".**
17b BUG FIX (ghosts spec Part 1): snow-world `aimPt()` = `W.autoT ? autoAim() : toWorld(aim)`; used by useAbility (Q + touch ⭐; only the slinger's Snowstorm is aimed) and Loki's Ball (B). Throws, F, Space and the fire tools (`aimW`) already followed auto-target. No target → facing. Admin `wm.adm.aimPt()`. Test dev-tests/ability-aim.js (7 pass).
17a ART FIX (user: 'Lord Emperor Bau Bau has no arms and mau mau is only seen with one holding the spear'): snow-cast.js — hcat `o.arms` (LOOK.bau.arms = 1): two arms from inside the shoulders to cream paws on the belly (dark under-stroke, stripe); C.mau: `arm()` helper, right arm ends exactly at the spear paw in stand/march/salute/charge, left arm at his side with a paw (salute keeps its raised arm). Nothing floats. Render check: dev-tests/art/cast-arms.png. BUILD names continue 17a, 17b… after 16z.
16z (user: 'in the o menu there is no option for the closest monster'): snow-targets `W.tgt.mode` 'order' | 'near'; top row of the O panel + key 6 in the panel; 'near' = nearest of ALL candidates (boss, pylons, foes), order + tie-break rows greyed out. targets.js 16 pass.
16y GUIDE + STARTER QUESTS + RESPAWN CHOICE: `snow-guide.js` `A.snowGuide(C)` → `GDE`: Y opens 'How to get stronger' (NEXT row, 13 self-ticking steps from the save, respawn setting row, rules; read-only; `GDE.key` closes on Y). **Treasury moved Y → 7.** `snow-earlyquests.js` `A.snowEarlyQ(H)`: 8 'First Winter' quests fw_wood, fw_targets, fw_mittens, fw_pups, fw_cocoa (open once W.met), fw_tracks (after fw_wood), fw_goons (after fw_pups), fw_ready (after fw_targets + fw_goons; title Camp Champion) — merged into snow-sidequests' Q (so hunt steps work); rewards 30–80 🔷 + gear rarity 0–3 + XP. Loader order: snow-earlyquests.js before snow-sidequests.js; snow-guide.js after snow-arcade.js. RESPAWN CHOICE (user 1:41 pm: 'you respawn in the boss arena, add an option to respawn at camp cocoa or the boss arena otherwise new players could get stuck'): open-world boss knockout → `respPanel` (Arena / Camp Cocoa / always arena / always camp); `W.respAt` 'arena'|'camp'|unset = ask; camp = boss refills to its phase top (knockout rule unchanged), boss despawns, you wake at camp with full hearts. Changeable in the Y guide. Admin `wm.adm.koNow()`, `wm.adm.guide('open'|'next'|'steps')`. Tests: dev-tests/guide-early.js (14 pass); fury.js sets W.respAt = 'arena' first.
16x ARCADE TENT (user: 'move all of snowball showdown into snowball kingdom so you can always access it'): `snow-arcade.js` `A.snowArcadeTent(C)` → `ARC` (made right before ARENA_R). The red camp tent (TENT) is a thing 'Arcade Tent' (E), key 6, chip '🎪 Arcade · 6'. World panel: Endless / Boss Rush / Daily (or 'Continue your saved game' when the arcade has one — never starts over a save), Upgrades (sub-panel listing PUPS, bought with PERM.cr via `X.arc.buy`), Loadout, Class. Play = save → close() → X.exit() → `X.arc.start(k)` (games-more3 startGame). Not during bosses/raids/realms. The outside menu is unchanged. X API `arc {best, cr, saved, modes, ups, buy, start}`. Test dev-tests/arcade-tent.js (7 pass). 
16w AUTO-TARGET ORDER + LOADOUT KEYS + MAVERICK: `snow-targets.js` `A.snowTargets(C)` → `TGT` (declared with TUT, made right before ARENA_R). Save `W.tgt {o:[pylon,boss,elite,foe in your order], tie:'strong'|'near'|'weak'}`. `autoTarget()` = `TGT.pick()` (kind order → tie-break → distance; boss/pylons within 680, foes within 600, decoys skipped). O opens the panel (world panel rows with Move up buttons; keys 1–4 move up, 5 tie-break, 0 reset, O/E close via `TGT.key` hooked at the top of the panel key branch); chip '🎯 Targets · O' in More; touch: 🎯 button under the minimap (`TGT.drawTouch`/`TGT.down`). Admin `wm.adm.targets('state'|'pick'|'open'|'up'|'tie'|'reset')`. LOADOUT/CLASS IN THE KINGDOM: X API `openTab(tab)` (games-more3 openPanel, centred when wm); keys U = Loadout, X = Class (+ chips); while the DOM panel is open the world only paints (`wm.paint()`), then `wm.refresh()` (refreshMax); U/X close it. NOTE: Esc always = Save & leave (shell), so panels never use Esc. USER (1:31 pm): Hex Guard Rufus → **Hex Guard MAVERICK** (the user's real dog); display names only, internal ids stay `rufus` (W.down.rufus etc. — saves untouched). Test dev-tests/targets.js (13 pass). 
16v BOSS ARENA (user: 'physical boundary to prevent leaving the boss arena, only spawn boss minions'): snow-world `ARENA_R = 600`, `arenaB()` = open-world boss (not raid, not realm, not isRB, alive player). In update: player clamped to 600 px from boss.hx/hy (only if within 860, so fast travel/respawn isn't dragged back); foes carry `bt` (spawn time, set in spawnFoe); foes older than the fight (`bt < boss.arT0`, not f.tut) within 680 px are despawned (f.dead = 1, no rewards). Random spawns were already off during bosses. Ice-post ring drawn after TUT.drawWorld. NOTE: you can no longer walk away from an open-world boss (knockout rule unchanged: knocked out = refill to the phase top). Raid + Saga-realm bosses keep their own rooms. Test dev-tests/arena.js (6 pass). APPROVED NEXT (user 1:22 pm), one build each: auto-target order panel on O (+ touch button) + Loadout hotkeys → all of Snowball Showdown inside the Kingdom (outside menu stays) → progression guide on Y (Treasury moves key) + ~8 early side quests. Then Frontier Part 3 (needs the user's 'continue').
16u TUTORIAL (user: friend 'can't do anything, too hard'): `snow-tutorial.js` `A.snowTutorial(C)` → `TUT` in snow-world (declared with SDY, made right before update; loader: after snow-sidequests.js). Save `W.tut {i, done, skip, replay}`; saves with W.met get {done:1} (never shown). 8 STEPS, each waits for the action: move (160 px) → throw → aim (3 practice snowmen near the fire, hit by your own balls) → charge (big snowman needs b.chg > .45) → roll (p.rollCd) → fight (one 3-hp 'pup' via spawnFoe, f.tut) → talk (W.met; arrow over Pip) → map (mapSeen set from drawScreen because update pauses while the map is open). `TUT.safe()` in hurtMe = no damage while active AND within 14 tiles of the campfire AND no boss. Prompt card (keys or touch text), Skip button (`TUT.down` in world down()). Replay: button on Snowball's How to play screen sets PERM.ow.tut = {i:0, replay:1} and opens the world. Admin `wm.adm.tutorial('state'|'step'|'restart'|'skip'|'next')`. Arcade modes: 3 first-game hints (move/throw/duck) in games-more3 draw, `PERM.tutA` 0..3 (players with PERM.best > 0 or a Kingdom save start at 3). Test dev-tests/tutorial.js (17 pass).
16t BUG FIX (user: 'the menu only appears when you cash out and open the game'): Snowball Showdown's saved-game screen (`__skip`) hid MENU. Now the menu draws there too; world/guide/up/class/loadout work and keep the saved game; the saved mode's button reads '▶ Continue saved game'; any mode button, a tap elsewhere or Space continues the save (never starts over). Test dev-tests/snow-menu.js. 
16s BUG FIX (user: 'can't glide over anything in the frontier'): snow-world `gapAt` still used the old Heartland bounds (tx 2..N-3) → now `FRT.inside` ± 2 tiles (only the world's outer rim blocks). frontier.js +1 test (13 pass); cloak-rocks 8 pass.
16r FRONTIER PART 2 · WORLD ENGINE DONE: `snow-frontier.js` (`A.snowFront`, loaded right after snow-expanse). World = 1792×1792 tiles from (-756,-756) to (1036,1036) (41× the Heartland's area); the Heartland (old 280×280 map, coords unchanged) sits in the middle. 8 realms by angle from (140,140) (RL: glacier N, aurora NE, badlands E, fjords SE, reaches S, tundra SW, oldk W, starfall NW), 6 regions each by distance band (<200 / <460 / beyond) × side = REG ids `f_<realm><0..5>` (tier 4–6, pools from existing foes, `like` = borrowed scenery set) + `f_edge` (cheb > 710; ROCK beyond EDGE 740). Tiles: fixed-seed value noise per realm biome (`gen1`), rivers, roads = 3 rings (24/300/620 tiles out) + 8 spokes + 4 approach roads from the Heartland gates. Chunks 32×32, LRU 160 (`CH`), nothing stored. Gates: `findOpenings` picks deterministic spots from M0 near 120 on each side (n 120,0 · e 279,120 · s 120,279 · w 0,120) and carves PATH into each visit's M copy. Explored: 1 bit per 4×4 tiles, 64 bits per chunk; fully explored chunks → `FULL` bitset; save `W.fr {v, full, part{ci:b64}}` (100% explored = ~550 chars). Minimap outside the Heartland = `FRT.drawMini` (120-tile window, explored only); M map outside = `FRT.drawBig` (1 px per 4×4, region tints, Heartland from `mini`); region stones (`MARKS`, HS.prop) near each region's middle. **RZ = 4000**: raid floors (`RM`, rpx, raidTile) and Saga regions (`S.RX = RZ + 40`) moved out of the way (were at x ≥ 280 / 320); Saga's saved `SV.at.rx` shift handles old saves; positions inside raids are never saved. snow-world: `tileAt` asks FRT outside the Heartland, `regionAt` too (module-level), camera/drawTiles bounds use FRT.X0/X1, foe spawn bounds use FRT.inside + tileAt, `reveal` also explores the Frontier, `FOUT()` = out there now. snow-scenery `setOf` falls back to the region's `like` set. Admin `wm.adm.frontier('tp', 0..8 | 'home' | 'stats' | 'say' | 'openings' | 'fill' | 'clear')` + 3 Snowball admin entries. NOT YET: Supply Post drone stays inside the Heartland; fire/keeps/roads modules are Heartland-only; no chests/villages/dungeons out there (Part 4); maps + cartographers = Part 3. Test `dev-tests/frontier.js` (12 pass: gates reachable, all realms, ≤160 chunks, 54 fps headless, 8 chunks in 42 ms, save 550 chars at 100%, reload keeps position + explored). dev-tests/raid-objs.js now uses RZ + 40 (was a hard-coded 320). reach.js reports 52/130 unreachable both before and after (stale test, not a regression).
16q ART 5 DONE · keeps + built walls: snow-build drawWall ends with a soft ink stroke (rgba(34,30,31,.42), 1.2 screen px via HS.zoomOf) on EXPOSED edges only (left/right/bottom; top only when no crenellations/logs/spikes), not in low effects; floors unchanged. snow-keeps drawKeep towers → `tw(g)` drawn through `A.HS.live(g, 'ktower:'+(m|s|e)+':'+material+':'+banner, [-32,-74,64,106], q.x, q.y, …)` (window glow/fire stay live, below the outline threshold). Broken-stump towers and the gate unchanged. Tests keeps 22, buildings 9 pass; screens dev-tests/bld-*.png. NEXT (queue item 2): FRONTIER PART 2 (40× world engine) — needs the 3-bullet plan first (rule 6).
16p ART 5 batch 8: Deep Mines `drawMiner` (games-idle; arrow param named gx; first 14 per frame styled, mT/mN) + Flapper Math bird (games-edu A.flapMath, inside its rotate). No characters: memory, 2048, tictactoe, connect4, reaction, typing, simon, mines, trace, rootout (square snake, no face), secrets (painted scenes). ART 5 GAMES COMPLETE. Left for Art 5: keeps + player-built walls/floors (snow-build drawWall/drawFloor, snow-keeps).
16o ART 5 batch 7: Snowball Showdown arcade `kid()` (games-more3, body inside its translate; drop shadow stays outside; first 10 kids per frame get the outline, rest plain; kT/kN counter) + Comet Dash ship (games-more.js, inside its rotate). No characters: words, pipes, gems, breakout, pong, stack, rhythm. Done so far: flappy, crossing, runner, platformer, space, whack, snake, td, fishing, racing, sokoban, maze, lumber, bounce, snowball, comets. Next: board/edu/skill games with a character, then keeps + player-built walls/floors (snow-build drawWall/drawFloor, snow-keeps).
16n ART 5 batch 6: sokoban pusher (games-more3), maze muncher + each ghost, lumberjack (body + axe; inside its flip), bounce hero (inside its squash) (games-more.js) — all A.charAnim. No characters (nothing to do): cardbattle (emoji critters), airhockey, skeeball, pinball, bubble, farm. Done so far: flappy, crossing, runner, platformer, space, whack, snake, td, fishing, racing, sokoban, maze, lumber, bounce. Next: words, pipes, snowball arcade, gems, comets, rhythm, breakout, pong, stack, board/edu/skill games with a character.
16m ART 5 batch 5: Fishing Hole (games-more2): `styl(s, glow, fn)` wraps drawLook / drawBird / predator drawLook in A.charAnim (swaps the module's `let g` to the buffer; first 12 per frame styled, rest + low effects plain; glowing rare fish noOutline and keep their glow). drawBoat split: still parts → `A.HS.live(g, 'fboat:'+tier, ...)` (outline cached once per boat type), moving parts (main sail, tier-7 sails, yacht radar, flag, gold sparkles) drawn live with no outline, fisher → A.charAnim, rod drawn plain so the line's tip position is unchanged. NOTE: fish use charAnim, not HS.prop as first planned, because a baked prop would freeze their swimming tails. Pinecone Rally cars → `A.HS.prop(g, 'rcar:'+colour)` (static). Pinball and Bubble have no characters → nothing to do. Done so far: flappy, crossing, runner, platformer, space, whack, snake, td, fishing, racing. Next batch: cardbattle, airhockey, skeeball, sokoban.
16l ART 5 batch 4: whack gophers (games-new, DOM not canvas → CSS class `wl-gopher`: breathing via the `scale` property from the bottom, 1 px ink outline at 42%, saturate .9; `.wl-blink` on the face only for eye glyphs •/$/» and not Learn labels; style tag id `wl-art5-whack`), snake head only (games-action draw, charAnim at the head), Trailhead Defense critters (games-td drawEnemy body; shadow, shields, poison dot, slow ring and hp bar stay outside; only the first STY = 14 enemies per frame get the outline buffer, the rest + Perf mode draw `plain`; ghosts/phantoms noOutline). Farm has no characters (emoji crops) → nothing to do. Done so far: flappy, crossing, runner, platformer, space, whack, snake, td. Next batch: fishing (HS.prop per fish/boat type), racing, pinball, bubble.
16k ART 5 batch 3: space ship (games-space drawShip body, flame left outside). Fishing (many fish/boat drawers in games-more2 ~416–500) and snake (segmented body) need a different approach (cache per fish/boat type with HS.prop; snake head only) — not done yet. Done so far: flappy, crossing, runner, platformer, space.
16j ART 5 batch 2: runner hero (games-more2 ~line 71, anchor (90, p.y) feet) + platformer (Mossy Leap) hero (anchor p.x+10, p.y+26; walk when |vx| > 5) via A.charAnim. art5-games.js runner,platformer pass. Next batch: space, fishing, snake, farm, td, racing cars, bubble, pinball, cardbattle, whack moles (many → consider HS.prop per mole type).
16i ART PART 5 (other games) STARTED: art-house `A.charAnim(g, x, y, {box, feet, seed, walk, flash}, t, g2 => draw at 0,0)` (uses A.snowCast.anim when loaded; plain translate otherwise). Survey: ~40 games in games-*.js, all canvas shapes (few emoji). Done: flappy bird (games-action, wrapped inside its translate/rotate), crossing frog (games-new; callback translates (-px, -y) so the original absolute-coord drawing works). Test dev-tests/art5-games.js [tag] [ids] (opens, plays, screenshots, no errors). TO DO, one batch per build: runner, platformer, whack, space, fishing, farm, snake, td, racing, pinball, bubble, cardbattle, snowball arcade… (characters only; no gameplay/layout changes; emoji stays unless the user says).
16h ART PART 4 (UI/portraits/cutscenes) DONE (first pass, Snow Kingdom): snow-world `uiShadow(x, y, w, h, r)` + `uiInk(..., a)` helpers. Dialogue box: shadow + ink outline; portrait frame = vertical gradient + white hairline + floor shadow; portrait pops 6% for .18 s on each new line (dlg.at), clipped to the dialogue box; key-chip row hidden while dlg (desktop). Panels: shadow + faint row outlines. "Cutscene depth" = a second vignette pass while a dialogue is open (no blur: too slow on Chromebooks). Layout unchanged on phone + desktop (screens dev-tests/art/part4-ui.png). Tests sidequests 9, shady 16, lick 11 pass. NEXT: art part 5 (other games), + keeps/built walls still to style.
16g ART PART 3 (terrain) DONE (first pass): snow-world drawTiles — outline pass strokes the same blob shapes (circle + connecting rects, ink .30, 2.4 px) BEFORE the fill pass so only the outer 1.2 px survives (paths, ice/holes, water, cave floor; not deep snow or camp ground); pebbles on some PATH tiles, a 2-stroke shine on some ICE/HOLE tiles. snow-scenery drawRock — lone boulders get an ellipse outline; rock masses get an outline only on exposed sides (clip rect grows 2 px on exposed sides, shrinks .9 px on joined sides so seams never show) + an occasional hairline crack (h > .82). snow-shop Supply Post stall → HS.prop('supplypost') (drone/flare/grapple still live). Camp tent triangle stroked. Speed headless 58 → 54 fps. Tests enemies-art 4, keeps 22, shop 10 pass. Screens dev-tests/art/part3-terrain-before-after.png. STILL TO STYLE: keeps + player-built walls/floors (snow-build drawWall/drawFloor, snow-keeps), ground decorations (drifts/tufts) are left as they are. NEXT: art part 4 (UI/portraits/cutscenes).
16f ART PART 2 (props/buildings) DONE (first pass): art-house `HS.prop(g, key, box, x, y, draw)` bakes a static prop ONCE (original + 10% mute + outline from a THRESHOLDED silhouette, so shadows/glows get no ring; LRU 400, per zoom) and `HS.moves(key, box, drawAt(g2, t))` checks once whether a time-driven drawing animates (then it's drawn live, no outline). `HS.live(g, key, box, x, y, draw(ctx, x, y))` = animated props: outline worked out once per key from solid parts (alpha > 200), original drawn live on top each frame. Wired: snow-scenery drawTree (key kind:setId|s .1|k quarter) + drawLandmarks (key lm:name); snow-world village houses (BLD.drawHouse via HS.live, key house:tx,ty); screen vignette (cached canvas, .13 at edges, not in low fx / map). Speed unchanged (headless 47–48 fps). NOT yet styled: rocks (tile-joined → terrain part 3), Supply Post, camp tent/fire, keeps + player-built walls (snow-build/snow-keeps), ground decorations; no extra wood-grain/scuff marks added (houses already have planks). Screens: dev-tests/art/part2-*.png. Tests: enemies-art 4, shady 16, keeps 22 pass. NEXT: art part 3 (terrain).
16e ART 1C DONE (enemies + bosses): snow-world `g` is now `let` so `styled(x, y, o, raw)` can point drawing at SC.anim's buffer while an original absolute-coord drawing runs (b.translate(-x, -y)). drawFoe → styled(drawFoeRaw) + foeOver (hp bar, stun, slow ring drawn after, unanimated); drawBoss → styled(drawBossRaw) + bossOver (talk bubble). Gecko/raid foes (SG.drawFoe) and keep knights (KN) unchanged (Dumpling already styled). Only the 8 foes nearest you get the outline buffer (STYLED_MAX, styledSet), the rest animate `plain`; foes use `fast` (4 outline passes). GLOWY (chao, wraith, echo, fog, wisp, r_lantern) → noOutline (outline ringed their glows). Crouch = windUp(timers < .45 s: f.wind/f.cd, B.ring/B.cd/B.castT) → C.anim `crouch`. cast-house C.anim: new o.crouch/o.plain/o.fast/o.noOutline + nesting guard (depth: a character drawn inside an enemy draws plain). Speed (headless, 40 foes): 34 fps styled vs 46 unstyled; low effects = full speed. Test dev-tests/enemies-art.js (4 pass); screenshots dev-tests/art/after-enemies*.png, after-boss-*.png. Regression: fury 15, abyss 16, keeps 22, raid-endless 6, shady 16, lick 11 all pass; phases Reflect flaky as before. NEXT: art part 2 (props/buildings).
16d ART 1B + DUMPLING'S EYE LICK DONE (specs/dumpling-eye-lick.md): `dump-lick.js` → `A.DL` {VAR, dur, pose, draw, sound, play, busy, idle, at, variants}. Variants std .9 / portrait .9 / quick .5 / savor 1.6 (half lids) / double 1.3 / menace 1.0 / giant 1.35 (×1.5 slower). A lick state is any object; DL.play(st, v, now, snd|false) then DL.pose(st, now) → {tilt, mouth, ext, sw, sq, sheen, spark, lid, smear, giant}. Sound: WebAudio noise "shlrrp" + pop (A.actx() shared ctx, added in arcade-core), pan/vol from DL.at(x, y, px, py), respects mute + sfxVol. snow-saga-story: drawGecko is now a wrapper (shadow drawn outside, SC.anim breathing/lean/outline, `o.noStyle` skips) around drawGeckoRaw(g, x, y, o) which takes o.lk (head tilt, eye squash, savor lids, DL.draw tongue/sheen/sparkle; o.tongue/o.tongueDk colours). Boss: B.lk idle (quick 6–15 s, savor ~1/min, not while camo/giant), B.lkReq set by AI: taunt lines → double; MENACE TELL 1 s before the ring (fights 4–5 and dump6 ring()) and before the wall-crawl spray (fights 2–3) — one attack type per phase; double on player knockout. Camouflage: camoLick(B, dt) plays the quick lick sound every 3–5 s from his real position + faint shimmer ring (B.shimT). Leaving cutscene: savor. Portraits: PS / PSG states play 'portrait' on smug lines. Gecko God (snow-saga-post drawBoss/drawGod/postPortrait) licks in purple; copies, minions and statues don't. Admin: wm.adm.lickPanel() (size .72/1.25/2/4, facing, sound, 7 variants) / wm.adm.lickTest(v, s, flip, snd); SAGA.lickStage draws it next to you; giant lick shakes the screen (not in low effects). NOT YET: [lick]/[savor]/[double]/[menace] script markers + giant hill snow-puffs (do with Act X); no frame pre-render (vector tongue is cheap). Test dev-tests/lick.js (11 pass); dump-mech + saga2 still clean; gecko.js fails at its raid step BEFORE and after (pre-existing, raid admin returns null).
16c Shady Dude: blessings max 3 (SB.shady.maxBless), never stack; a lucky roll at the max gives nothing (still paid). Curses stack: W.shady.boons[curse] = {n, paid:[...]} (old saves migrated); similar curses on one stat multiply, capped at 50% per stat (SB.shady.curseCap; hurt ≤ ×1.5, others ≥ ×.5, fizzle ≤ 50%); capped kinds leave the curse pool; all capped → nothing happens. New similar curses: numb spd .92, thin hurt 1.15, wet dmg .9, holes frost .9. Remove takes one stack (3× that stack's price). Test shady.js 16 pass.
16b Shady Dude: ONLY CURSES can be removed (user's pick, 3× paid); blessings have no remove button and remove() refuses them. Opposite pairs are separate boons, never merged: hold both, remove the curse, keep the full blessing. Next publish base: 1795991031-d8ae → see publish result.
16a SHADY DUDE + fixes: `snow-shady.js` `A.snowShady(C)` → `SDY` in snow-world (made right after SH; `let SDY` + `SDm(k)` declared with SG/PH so hooks are TDZ-safe). Spawns every 8–12 min of play for 90 s, 170–300 px from you, never in camp (10 tiles from FIRE), raids, realms or boss fights. Deal = A.SB.shady price (50K 🔷 + 5M ❄, ×2 per deal): 25% blessing (heart hp×1.25, rich frost×1.3, swift spd×1.15, might dmg×1.25, lungs stam×1.4) / 75% curse (butter 10% fizzle, poor frost×.8, slow spd×.88, glass hurt×1.25, tired stam×.7, weak dmg×.85); no duplicates. Remove = 3× the price paid for that one, only at the dude. Save W.shady {n, next, boons{k:{paid}}}. Hooks: X.maxHp, X.spd, give frost, hurtMe, throwAt (dmg + fizzle), stMax. Admin: wm.adm.shady(summon|panel|state|add|remove|clear|deal|keys) + 3 admin-panel entries. Test dev-tests/shady.js (11 pass). Also: kidRaw boxy (rr head/hat/helmets, coat radius 2.5); Bau Bau cape trim band (snow-cast.js); family lore fixed in snow-world (shrine, ending) and snow-saga-post (God fight moment).
15z **USER DIRECTION (Nov 29, 3:06 pm): 'you cut off the bottom half and made it a little lifeless — I wanted the ANIMATION aspect and maybe 20 to 40 percent of the STYLE aspect.'** So the art overhaul = KEEP the original drawings + add animation + ~30% style. `cast-house.js` v2: `C.anim(g, x, y, o, t, draw)` draws the original into a roomy buffer (no cropping), calms colours 10%, adds a soft 1 px outline at 42% (STYLE in cast-house.js), then places it with breathing squash/stretch from the feet, walk bounce + lean, hit flash; idle actions (Mau Mau sniff every ~13 s, cats groom ~17 s, Loki wag ~11 s). World `kid` / `penguin` wrap `kidRaw` / `penguinRaw` with C.anim. The full house-style redraw (A.HS sprite parts) is NOT used for characters any more; art-house.js stays as a toolkit. Apply this same approach to Dumpling, enemies and bosses.
NEXT: art part 5 other games (+ keeps/built walls still to style) → 4 UI/portraits/cutscenes → 5 other games. (1A cast, 1B Dumpling + eye lick, 1C enemies/bosses DONE.)
USER ORDER (Nov 29, 12:00 pm): ART OVERHAUL FIRST (`specs/art-overhaul.md`) — part 1 characters (sprite cache + house style, cast, Dumpling, enemies/bosses) → then DUMPLING'S EYE LICK (`specs/dumpling-eye-lick.md`) on the new Dumpling → art parts 2–5 (props/buildings, terrain, UI/portraits/cutscenes, other games) → Frontier Part 2 (40× world engine) → 3 → 4 → THE UNMAPPED → Act X teaser → Act X full → Frontier 5.

### BALANCE REPORT (Frontier Part 1, build 15w)
- **One balance file:** `snow-balance.js` (`A.SB`) — Threat tables + beyond tiers, Gear Score, fight lengths, Fury, hit cap, gear/forge/level costs, rooms, rewards, sinks, and the user's FIXED choices (reference only). Wired into snow-world (THR/TM, gearScore, roomCost, jobPay, chests, kill flakes, region boss reward, boss health, travel fee, Treasury), snow-fury (beyond tiers, every Fury constant, 40% cap), games-more3 (forge prices, + level costs), snow-raids (raid boss health, Endless pay), snow-keeps (keep rewards, paid repairs).
- **Simulator:** `node dev-tests/balance-sim.js [section.key=value …]` (overrides for tuning). It models a typical player (assumptions printed at the top; arcade-wide snowflakes ~60K/h because snowflakes come from every game, so Frost Crystals are the real limit; half of FC to rooms, half to gear).
- **BEFORE (old numbers):** Fierce 1.1 h · Brutal 3.1 h · Mythic 7.4 h · Wilderland 11.6 h · first Phoenix 20 h. Endless Dungeon earned ~5,900 🔷/h (+30%/floor) — 10× anything else. Region bosses died in seconds (base HP 60–500); Lit 80k–150k fixed HP made Infinite fights ~1 h.
- **CHANGED:** forge 25 → 180 🔷 (Forge Max ×2.2/grade on top: Phoenix at max = ~1,900 🔷); + level n costs n×(r+1)×30 🔷 (was ×1) and ×250 ❄ (was ×40); rooms frostBase 8 → 30, flakesBase 400 → 900; Endless ×1.3 → ×1.12 per floor; chest 🔷 1–3 → 3–8 per tier.
- **BOSS HEALTH = fight lengths (replaces 15t's 650-hit cap):** health = your hit strength when you reached the current Threat tier (`W.armT[tier]`, recorded on reaching it; old saves record it on first spawn) × 1.6 hits/s × target seconds (± difficulty): region 180 s, keep lord 200, side-quest boss 150, fake fights 180, Dumpling 1–5 240, Dumpling 6 750, Gecko God 1500, Lit 1–4 360 (they escape at 35% ≈ 4 min), Lit finale 1500, Scorched Lords 300, raid 360 × min(1.6, difficulty) (raid minis 150). Calm Threat fights are half length (new players). Better gear inside a tier → shorter fights; the next tier re-anchors.
- **AFTER (sim):** Fierce ~4 h · Brutal ~18 h · Mythic ~49 h · Wilderland ~83 h · Abyssal ~95 h · Eclipse ~170 h · Cataclysm ~285 h (months). First Phoenix ~66 h (between Mythic and Wilderland). Fight lengths: region 3.0 min on reaching a tier → ~1.2–2.7 min before the next; raids 6 → 2.4–5.3; Dumpling 6 12.5 → 5–11; Gecko God / Lit finale 25 → 10–22 min. Income per hour (averaged): raids ~1,000 🔷, open-world fighting ~750, village jobs ~400, Endless ~370; side quests / chests / first boss wins are one-time (big while you do them, small averaged).
- **SINKS added:** fast travel fee (60 ❄ + 6 ❄/tile, + 0.02 🔷/tile; flags and waystones), outpost repairs cost 40 🔷 × tier + 3,000 ❄ × tier (were free + 30 🔷 reward). Gear has no random stats, so "reroll stats" doesn't apply yet; maps / mounts / camps sinks come in Frontier Parts 2–4. Salvage doesn't exist (if added: ≤ 20% of forge price, in SB.gear.salvage).
- **TREASURY:** 🏦 in the More bar or key Y: Frost Crystals and snowflakes in/out for the last hour and today (sampled every second while playing; `W.tre`).
- **FIXED choices: unchanged and not causing problems:** Abyss (×4/floor from 1,000 + 10,000, 15×, no time ext., one life), knockout rule, no heart cap, 40% cap outside the Abyss, Fury ×2.5, Phoenix +10–12 fusing-only. Group raids ×3/4/5 and the Arena don't exist yet (multiplayer).
- **Worth flagging:** (1) The old story rule "Lit's HP ≥ the Gecko God's" is replaced by fight lengths (Lit 1–4 ≈ 4 min, finale ≈ 25 min). (2) Prices went up a lot for NEW progress (forge ×7, + levels ×30); players with big stockpiles are fine, nothing already owned changes. (3) Raids are the best FC/hour but take setup; left as is.
- Tests: dev-tests/balance.js (7 pass), fury.js fight-length check, forgemax/keeps/lit/lit2/raid-endless updated for the new numbers.
SIM OUTPUT (15w):
```
ASSUMPTIONS (per hour of play): {"kpm":5,"minFight":28,"chestPerH":5,"chestsTotal":340,"arcadeFlakesPerH":60000,"jobsPerH":3,"raidPerH":1.2,"raidFrost":90,"endlessMinPerH":8,"sideQ":60,"sideFrost":70,"bossOnce":30,"bossFrostAvg":45,"rate":1.6}

HOURS TO EACH THREAT TIER (targets: Fierce ~5 · Brutal ~20 · Mythic ~50 · Wilderland ~100)
  Calm        0.0 h
  Rising      0.9 h
  Fierce      4.1 h
  Savage      11.8 h
  Brutal      17.6 h
  Dire        36.9 h
  Mythic      49.3 h
  Wilderland  82.5 h
  Abyssal     95.5 h
  Eclipse     168.0 h
  Cataclysm   285.0 h

FIRST PHOENIX PIECE: 61.9 h (target: around Mythic)

FROST CRYSTALS / SNOWFLAKES PER HOUR, by activity (averaged over the run)
  raids                          1073 🔷/h      3528 ❄/h
  fighting (kills, elites)        768 🔷/h      5513 ❄/h
  village jobs                    401 🔷/h      1800 ❄/h
  Endless Dungeon                 370 🔷/h         0 ❄/h
  exploring (chests)               27 🔷/h       121 ❄/h
  side quests                      15 🔷/h       450 ❄/h
  bosses + keeps (first wins)       5 🔷/h       300 ❄/h
  other arcade games (snowflakes)      0 🔷/h     60000 ❄/h

GEAR OVER TIME (grade+level per slot; 5 Legendary, 8 Phoenix, 9..20 Phoenix +1..+12)
  1h    GS   146 Rising      0+1 0+1 2+0 0+0 0+0 · forge 1 · forge max 0
  5h    GS   292 Fierce      2+0 2+0 2+0 2+0 1+2 · forge 3 · forge max 0
  10h   GS   376 Fierce      2+1 2+1 2+1 2+1 4+0 · forge 5 · forge max 0
  20h   GS   590 Brutal      5+0 5+0 5+0 4+1 4+1 · forge 6 · forge max 0
  35h   GS   696 Brutal      6+0 6+0 6+0 5+1 5+1 · forge 8 · forge max 1
  50h   GS   944 Mythic      7+2 7+1 7+1 7+1 7+1 · forge 8 · forge max 3
  75h   GS  1114 Mythic      8+2 8+2 8+2 8+0 7+3 · forge 9 · forge max 3
  100h  GS  1602 Abyssal     8+6 8+5 8+5 8+5 8+5 · forge 10 · forge max 3
  150h  GS  1829 Abyssal     9+6 9+6 9+6 9+4 8+7 · forge 11 · forge max 4
  200h  GS  2500 Eclipse     9+10 9+10 9+10 9+10 9+10 · forge 12 · forge max 4

FIGHT LENGTHS at matching Threat (target seconds; first fight in a tier → just before the next tier)
  region      3.0 min when you reach a tier → 1.3–2.5 min just before the next
  raid        6.0 min when you reach a tier → 2.6–5.0 min just before the next
  fake        3.0 min when you reach a tier → 1.3–2.5 min just before the next
  dump6       12.5 min when you reach a tier → 5.5–10.4 min just before the next
  Gecko God   25.0 min when you reach a tier → 10.9–20.7 min just before the next
  Lit finale  25.0 min when you reach a tier → 10.9–20.7 min just before the next

KNOCKOUTS: with every attack telegraphed (≥0.6 s) and the 40% cap, a player who dodges 85% of boss attacks takes about 4 hits per minute; at 2 hearts per hit that is a knockout every ~2.5 min at 20 hearts without healing (Fury stops healing from out-pacing it).
``` After the Frontier: Burning Winter part 8 (graphics + music), then music overhaul, multiplayer, room cap 111, Deep Mines, other queued items.
15i: village houses `BLD.drawHouse` styles pine/stilt/bath/cottage by region (night windows, smoke/steam, fence/lantern/stall by hash), keep courtyard props `BLD.prop` (well, barrels, cart, dummy, rack), wall scorch near fires (`matAt` adds sc when FX.heatAt > .2). Buildings spec DONE. NEXT: map part 4 admin (collision, chunk borders, tp landmark) → Boss Fury + Threat tiers → Burning Winter 6.
15h (user ASAP 4:27 pm): Snowbloom Seeds tool `W.fx.seed` (snow-fire `sow()`: key P / touch 🌱, replant within 5.5 tiles, prompt when ash within 5 tiles); snow-lit gives it to everyone with the Lit story on (delivery dialogue when past Ch1 step 0). Test `dev-tests/seeds.js`.
15g: buildings/keeps art part A DONE: `snow-build.js` `A.snowBuild` (MAT kingdom/palisade/reinforced/crystal/slate/charred/shadow/ruin/ice/stone; `drawWall` pseudo-3D with front face, crenellations/spikes/logs, snow, icicles, banners, damage cracks; `drawFloor` flagstones; `drawScaffold`), world `matAt` (SG.keepMat first, else region) for WALL tiles + FLOOR in pass 1 (tx < N only; raids/saga keep their own art). Keeps: `keepMat`, `s.rb` rebuild flag (`rebuildTick` 4.5 s scaffolding after capture / old saves on first visit, wb reset), `gateKeep` pushes hostile foes back at your gate, new tower/gate art, admin rebuild/break. Test `dev-tests/buildings.js`. STILL TO DO from the buildings spec: village houses per style (Frostpine pine wood, Mirrormere stilt houses, Ember bathhouses: chimneys + smoke, night windows, fences, lanterns, stalls), courtyard props (wells, carts, barrels, dummies), fire scorch on walls. Then map part 4 admin. Old: NEXT: map part 5 buildings/keeps art FIRST (user called purple walls ugly), then part 4 admin. Old: Remaining map parts: 3 clean boss arenas + teammates + HUD declutter + critter art; 4 admin/tests; 5 buildings/keeps art + keep walls rebuild (`specs/buildings-keeps-art.md`). OLD NOTE — NEXT map parts: 2 roads (speed boost, connect villages/camps/waystones/keeps/quest givers/landmarks, A* clearing, never through VEIL/GATE/WALL) + map auto-path trail + minimap size toggle; 3 clean boss arenas (fade decoration in radius), teammate formation + spread, HUD declutter (heat panel only when hot, action bar Throw/Use/Roll/ability + More menu, fade), teammate labels fade, golden critters: replace emoji (economy.js CRITTERS) with custom art; 4 admin (collision, chunk borders, tp landmark) + tests.
**NEW SPEC (Nov 28, 10:03 am): BUILDINGS + KEEPS ART OVERHAUL + KEEP WALLS REBUILD WHEN CAPTURED** — `specs/buildings-keeps-art.md` (materials per builder, pseudo-3D walls, real buildings, damage states; captured keeps rebuild walls/gate in your style, gate opens for you, wall HP in counterattacks, Walls upgrade visuals). Plan: build it as map revamp part 5 (same graphics work).
**NEW SPEC (Nov 28, 9:50 am): THE ABYSSAL DESCENT** — `specs/abyssal-descent.md` (15× damage endless dungeon, ×4 rewards per floor). Placement not given yet: ask after the map revamp. Leaderboard cap suggestion: 'abyss' ≤ 1000.
Forge Max DONE 15a: room `forgemax` (at:8, ROOM_MUL 3 × 2^(lv+1)), `fmMax(lv) = 5 + lv` (lv12 = grade 17 = Phoenix +9), building `NEW.forgemax` at SPOTS [57.2, 86.2]; Loadout forge modes `PERM.fmode` std/rand/max, cost `cG(r) = 25·2.2^(r−5)`, rand = 35%; `forgeMany(..., roll)`. Admin "Set Forge Max level". Test `dev-tests/forgemax.js`. NEXT: boss phases part (stagger methods per phase, variety bonus, phase-change feel).
**NEW SPEC (Nov 28, 9:05 am): BOSS REVAMP vs FAST HEALING** — full text `specs/boss-fury.md` (Fury 0–100% from healing per 10 s as a share of max hearts, ×2.5 damage cap, 40% max-hearts per-hit cap, anti-heal mechanics per boss family, all boss fights incl. raids/keeps/Lit, not Arena; admin + tests). Plan offered; waiting for the user to say where it goes in the queue.
**NEW SPEC (Nov 28, 9:05 am): THREAT TIERS 9–15 + endless Infinite N** — `specs/threat-tiers.md`. Same: waiting for queue placement.
**NOW (approved "go", Nov 27):** raid update in 4 parts — ALL DONE. 4) DONE 14q `snow-dump-mech.js` (plates, pillars, shield, beam, zone; fights 1–5 lists in dumpAI, fight 6 phases 3/7/9, god1–3 in godAI). 2) DONE 14n underwater temple (`run.uw`, air `airMax/airDrain`, vents `F.vents`, `RS.mask`). 3) DONE 14o Endless Dungeon (`startEndless`, `endGen`, `endNext`, `endOver`, `RS.endBest`, leaderboard `endless` cap 100000) + raid door/leave fix. 1) DONE Dec 14m: raids change every run (`buildPlan`, `run.plan`, room `shapeRoom`, extra floors E/M by difficulty, twists dark/ice/shrink, Heroic traps, Nightmare final boss +1 phase). 2) Underwater raid (temple from The Flooded Steps: enemies ×2, rewards ×2, air meter from stamina, Breathing Mask for Frost Crystals). 3) Endless Dungeons (timed floors, 10 🔷 + 250 ❄ doubling per floor). 4) Dumpling raid-style mechanics.
**MUSIC OVERHAUL** — full text `specs/music.md`. Part 1 DONE 14p (area music wins in games: `gm` setting, `tk()` in music.js, reset once via `wl-music-gmv`, Settings → Game music). Parts 2–4 (composed 32–64-bar tracks for every area, adaptive layers, better synth, separate volumes, Now playing toast, lazy-load, admin Music test) need plan + go.
**ALSO QUEUED: MULTIPLAYER** (arena with equal stats/classes + raid groups 3–5, Firebase Realtime Database) — full text in `specs/multiplayer.md`; needs plan + user "go" and the user must enable RTDB.
**NEXT BIG SPEC: "THE BURNING WINTER"** — full text in `specs/burning-winter.md` (4× world, Lit story after the Gecko God, fire vs frost, Kindled, 60+ side quests, keeps/outposts, graphics, music). Needs a phased plan + user "go" before building.
**NEXT: Snow Kingdom Boss + Difficulty Overhaul** — stage 2 DONE (Dec 14b): THREAT section in snow-world.js (`THR`, `TM` multipliers, `gearScore()` best piece per slot + Power Arm, `W.gsMax`, `thr()`, `W.forceThreat`), boss shots go through `bossShot` (≥0.6 s wind-up `TELL()`, patterns cut at 2.4 s + 2 s breather, ring gap `inGap`, cap 22/14 boss balls), stagger `addStg`/`stunB` (stun = ×2 player damage, uncharged ×0.5, hearts drop), Threat extras `exUpdate` (Fierce Frost Guards `tguard`, Brutal second form + slam `haz`, Mythic icicles), elites (`f.elite`), knockout = revive in arena at `W.koPct`% (respawn), boss health saved as a share (`W.bhm`). Raid bosses (`BOSS[k].rd`) skip all of it; Gecko God (`post`) gets anti-spam but no extras.
  Remaining: 3) Dumpling fight 6 rework (black-ice dome, 10 new phases, Give up, reload = inside + knockout); 4) per-boss mechanics (3+ each) in batches + raid Threat extras.
- **Snow Kingdom damage overhaul** (user spec in chat, Nov 27): gear raises damage (all multiplicative), Frostbite stacks, combo ×3, Shatter, remove the spam ×0.5, Frost Guards 70%, stun ×3, bosses pressure the player, fight-length targets per Threat tier, damage breakdown, admin DPS meter, big-number popups. DO THIS NEXT.
- **Class skill trees need more upgrades** (user: "not enough upgrades", Slinger Lv 21 has 11 unspent points; 3 branches × 3 ranks). User said do it LAST.

**A. Snow Kingdom Update** (full spec below). Still to do:
1. Infinite fusing through 10 grades to PHOENIX, then Phoenix +1, +2… forever.
   - Fusion Forge in Frostpine Village and at the castle, with preview, "Fuse all duplicates", Auto-fuse, a lock on favorite items, and Frost Crystal cost.
   - Map the old rarities (Common…Mythic, Snow) onto the new grades without losing any item. The current rule is "fuse 3"; the spec says 2.
2. ALL Snow Kingdom upgrades cost Frost Crystals only. Remove Snow Kingdom upgrades from the arcade Upgrade Workshop (keep only ticket boosters).
   - Convert Workshop levels people already bought into the matching Frost Crystal upgrades, and refund any tickets that can't be converted.
   - Add more Frost Crystal sources.
3. Range: Frost Crystal range upgrades with no cap, range on gear and fused items, a faint aiming line/arc showing max range, and lobbed throws that arc over walls. Base range is already doubled.
4. Rebalance phase 6 of fight 6 so it's hard but not endless. Throwing while gliding is already fixed.
5. NO EMOJIS for any boss, enemy or important character.
   - Custom drawn art with unique silhouettes, shading, and animations (idle, wind-up, hit, phase change). Raid bosses already have canvas art in `snow-raids-art.js`; push them further.
   - Check every game for emoji characters, e.g. the rabbit and other critters, and emoji enemies in other modes.
   - Emojis are OK only in small UI labels.
6. ORIGINAL MUSIC: real melodies, harmony, bass and drums per region, village, dungeon, raid, combat, each boss and the Dumpling fights, with smooth looping and crossfades.
   - Fix "Hex Pup Hustle" playing for everything.
7. Admin: add Frost Crystals, give an item of any grade, reset the Dumpling fight.

**B. Boss Overhaul** (full spec below). Applies to every game with bosses: Snow Kingdom, raids, sieges, Dumpling, Trailhead Defense, Deep Mines, the space shooter and Snowball waves.
- Raids already follow most of the rules. Still needed: the Boss Journal, mid-fight teammate hints (raids have them; add elsewhere), Practice on beaten bosses, medals (No hit / Perfect interrupts / Speed kill), mastery tiers bronze→diamond, Loki's ball-chase on the Snow Kingdom Loki fight, and an admin "Skip to boss phase / Toggle boss hints" in every game.

**C. Defenders of the Trail** (Trailhead Defense mega update, full spec below).

**D. Deep Mines mega update** (full spec below). Part of it may already be done: check `games-idle.js` first, then do the rest.

**E. Couch Co-op — LAST** (full spec below). Online and couch co-op raids also come with this.

**Also pending:**
- A bug pass on every game. The save check showed no saved run for memory, tictactoe, trace, reaction, typing, simon, mines, td, idle, secrets, lumber and fishing; check which of these are real bugs.
- A **"Developed Games"** section at the bottom of the arcade floor (Fishing Hole, Snowball Showdown, Trailhead Defense, Deep Mines, …).
- Publish `firestore.rules`.

---
## SPEC A — Snow Kingdom Update
SNOW KINGDOM UPDATE for SNOWBALL SHOWDOWN. Keep every save, item, quest, boss reward and setting — NOTHING resets.

═══ 1. INFINITE FUSING — UP TO PHOENIX GRADE ═══
- Gear, special snowballs and weapons can be fused: combine two items of the same grade to make one item of the next grade.
- 10 grades, each with its own color, glow and name: 1 Common → 2 Sturdy → 3 Fine → 4 Rare → 5 Epic → 6 Heroic → 7 Legendary → 8 Mythic → 9 Celestial → 10 PHOENIX GRADE.
- Phoenix Grade items look incredible: fiery orange-gold glow, ember particles, a flickering flame trail on snowballs, and a rising-phoenix animation when fused.
- Infinite fusing: after Phoenix Grade, fusing keeps going forever as Phoenix +1, +2, +3… with no limit, each level increasing the item's power.
- A Fusion Forge in Frostpine Village (and at your base) with a big satisfying fusing animation, a preview of the result, "Fuse all duplicates" and "Auto-fuse" buttons, and a lock button so favorite items aren't fused by accident.
- Fusing costs Frost Crystals.

═══ 2. ALL SNOW KINGDOM UPGRADES USE FROST CRYSTALS ═══
- Every upgrade that affects the Snow Kingdom (hearts, damage, snowball range, throw speed, stamina, teammates, gear, base, fusing) is bought with Frost Crystals only.
- Remove all Snow Kingdom upgrades from the arcade Upgrade Workshop. The only Workshop upgrades that affect Snowball Showdown are ticket boosters (more tickets when you cash out).
- Players who bought Snow Kingdom upgrades in the Workshop keep the same power: convert those levels into the matching Frost Crystal upgrades, and refund any tickets that can't be converted.
- More ways to earn Frost Crystals: bosses, raids, shrines, quests, chests, and dailies.

═══ 3. SNOWBALL RANGE ═══
- Snowball range is far too short. Increase base throwing range a lot (at least double), so you can hit enemies from a comfortable distance.
- Add Frost Crystal range upgrades with no cap, plus gear and fused items that add range.
- Charged throws go even further, and lobbed throws arc over walls to a target spot.
- Show a faint aiming line/arc with the max range so players know what they can hit.

═══ 4. DUMPLING FIGHT FIXES ═══
- PHASE 6 BUG: You can't throw snowballs while gliding in Phase 6 (Shatter Floor), which makes the phase drag on forever. Allow throwing while gliding (aerial throws) everywhere, including Phase 6, and rebalance Phase 6 so it's hard but not endlessly long.
- THE 6TH FIGHT (end of the main story, not the Gecko God saga): if the player DIES, Dumpling's health completely resets to full and the fight restarts from Phase 1, with no checkpoints. If the player LEAVES the fight (Save & leave or quits), his health and phase are kept exactly where they were and the fight resumes there next time.

═══ 5. MORE CREATIVE BOSSES (NO EMOJIS) ═══
- Bosses and enemies are using emojis instead of real art. Replace every emoji boss, enemy and important character with a custom-drawn character: unique silhouettes, detailed shading, animations (idle, attack wind-ups, hit reactions, phase transformations) and personality.
- Make boss designs creative and memorable, e.g.: the Living Encyclopedia (a giant book golem with flapping pages and ink tendrils), the Crypt Warden (a towering ice knight with a lantern heart), the Thunderhawk (a storm bird made of clouds and lightning), the Glacier Leviathan (a whale-serpent of cracked ice), the Frost Engine (a clockwork machine with steam and gears), the Mega Meatloaf (a wobbling meatloaf monster with a gravy cape).
- Emojis are only allowed in small UI labels, never for characters, bosses or enemies.

═══ 6. ORIGINAL MUSIC ═══
- Stop playing the same track ("Hex Pup Hustle") everywhere. Give the Snow Kingdom original, good-sounding music: different tracks for each region, villages, dungeons, raids, combat, each boss, and the Dumpling fights, with real melodies, harmony, bass and drums, smooth looping, and smooth crossfades between areas.

═══ RULES ═══
- No real money, no ads. NOTHING resets. Hearts have no cap.
- Keep Learn mode, parent controls, the auto rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the jonah@wilderland.academy admin working.
- Each game shows only its own admin controls (add: Add Frost Crystals, Give item of any grade, Reset Dumpling fight).
- Everything saves and loads after a reload, including Dumpling's health when you leave the 6th fight.

Test: fusing works through all 10 grades and keeps going past Phoenix; Snow Kingdom upgrades cost Frost Crystals and old Workshop upgrades were converted; base snowball range is much longer and range upgrades work; you can throw while gliding in Phase 6; dying in the 6th Dumpling fight resets his health to full, leaving keeps it; no bosses or enemies use emojis; each area has its own original music; everything saves after a reload.

---
## SPEC B — Boss Overhaul
BOSS OVERHAUL for Wilderland Arcade: every boss should be a puzzle you learn, not a bullet-spam endurance test. Applies to every game with bosses, especially Snowball Showdown (Snow Kingdom, raids, sieges, the Dumpling saga), Trailhead Defense, Deep Mines, the space shooter and Snowball waves. Keep every save, boss reward and achievement — NOTHING resets.

═══ 1. THE NEW RULES FOR ALL BOSSES ═══
- LESS SPAM: Cut random bullet spam way down. Bosses fire fewer projectiles, and each attack has a purpose and a pattern. Big screen-filling barrages are rare "ultimate" moves with long warnings, not the default.
- TELLS: Every attack has a clear, consistent wind-up (pose, sound, glow, floor marker) so players can learn and react. The same tell always means the same attack.
- COUNTERPLAY: Every attack can be avoided or countered by doing the right thing: dodge-roll through it, duck behind a wall, jump, stand in a safe zone, interrupt it, reflect it, or use the environment.
- WEAK POINTS & STAGGER: Bosses take low damage most of the time and big damage when you exploit their mechanic. Each boss has a stagger/break meter; filling it (by hitting weak points, interrupting, or using the arena) knocks the boss down for a damage window.
- PHASES CHANGE THE RULES: Each new phase adds a new mechanic or changes the arena, not just "same attacks but faster".
- LEARNABLE: A boss should be beatable with skill at any gear level on Normal. Dying should teach you something.
- FAIR: No unavoidable damage, no attacks from off-screen without warning, and checkpoints between phases on long fights.

═══ 2. MECHANICS TO USE (mix several per boss) ═══
- Weak points that open briefly (glowing spots on the back, under the belly, on the tail).
- Interrupts: hit the boss with a charged snowball while it channels a spell to cancel it.
- Reflect/parry: knock certain projectiles back at the boss with a well-timed throw.
- Environment: lure the boss into hazards (icicles you shoot down, ice it slips on, campfires that melt its armor, walls it crashes into).
- Stack and spread: share a big hit together, or spread out to avoid chain attacks.
- Adds with a job: minions that shield the boss, heal it, or carry bombs you can throw back.
- Puzzles mid-fight: light braziers, rotate mirrors, ring bells in order to open a vulnerability.
- Positioning: safe zones that move, rising floors, conveyor belts, arena pieces that fall away.
- Tug-of-war / button mash moments for dramatic clashes.
- Team mechanics: one player draws aggro while others hit the weak spot (teammates do this automatically in solo).
- Personality mechanics that fit the character (see Part 3).

═══ 3. REDESIGN THESE BOSSES ═══
- LOKI (golden retriever sorcerer): He can't resist a thrown stick or ball: throw Loki's Ball to make him chase it, exposing his back. His spells are interruptible. In his last phase he summons mirror copies; only the real Loki wags his tail.
- YETI KING: Charges in straight lines; dodge so he crashes into walls and gets stunned. Ground-pound shockwaves you jump over. Lure him under icicles and shoot them down.
- SNOWPLOW BOT: Plows forward; build a wall to stop it and expose its engine. Its engine overheats if hit 3 times in a row.
- BLIZZARD WITCH: Makes whiteouts; follow the sound of her bells to find her. Break her 4 ice crystals to stop her healing.
- FROST DRAGON: Breath attacks telegraphed by a glowing throat; hide behind pillars. Flies up and dive-bombs where its shadow is. Hit its wings to ground it.
- GHOST BOSS (Trailhead Defense): Turns invisible; Lanterns reveal it, and only revealed it can be hit. Possesses towers temporarily; protect key towers.
- CHAO CHAO: Erratic teleports with a flicker tell; his shadow copies don't cast shadows, so you can spot the real one. Calms briefly when Bau Bau is near (use him to open damage windows).
- DUMPLING: Wall-crawler: knock him off walls with charged snowballs to stun him. Tail decoy attacks: hit the tail to make him drop it, giving a weak-point window. Camouflage: footprints and his eyeball-licking sound give him away. Gecko God form: each of his god powers has a counter (stop time with interrupts, reverse gravity by flipping switches, black holes closed by throwing light orbs).
- MEGA MEATLOAF (Mau Mau's raid): Mau Mau can eat pieces of it for buffs; feeding Mau Mau at the right moment shrinks the boss.
- RAID BOSSES: give every raid boss at least 3 unique mechanics from Part 2 that aren't just projectiles.
- Other games' bosses (Deep Mines layer bosses, Trailhead Defense bosses, space shooter bosses, Snowball wave bosses): give each one a clear mechanic and weak point too.

═══ 4. HELP PLAYERS LEARN ═══
- A Boss Journal: after you meet a boss, its page fills in with its attacks, tells and weaknesses as you discover them (some hints unlock after a failed attempt).
- Optional hints from teammates mid-fight ("Its back is open after it slams!"), toggleable.
- A "Practice" button on beaten bosses to replay any phase.

═══ 5. REWARDS ═══
- Bonus rewards for fighting well: "No hit", "Perfect interrupts", "Speed kill" medals on each boss.
- Boss mastery tiers (bronze → diamond) with titles and cosmetics.

═══ RULES ═══
- No real money, no ads. NOTHING resets. Hearts have no cap.
- Keep boss bars, phases, layered bars (Gecko God), checkpoints and all existing boss rewards.
- Keep Learn mode, parent controls, the auto rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the jonah@wilderland.academy admin working.
- Each game shows only its own admin controls (add: Skip to boss phase, Toggle boss hints).
- Performance: fewer projectiles also means smoother fights on low-end computers; keep effects light in Performance mode.
- Everything saves and loads after a reload.

Test: each boss's attacks have consistent tells and can be avoided or countered; bosses use their listed mechanics; random bullet spam is gone and big barrages are rare and well warned; stagger/weak-point windows work; Loki chases the ball; the Boss Journal fills in; every boss is beatable on Normal with skill; everything saves after a reload.

---
## SPEC C — Defenders of the Trail
HUGE UPDATE for TRAILHEAD DEFENSE: "Defenders of the Trail". Build on everything already there (bigger maps, more towers, Ghost Boss, Performance mode, upgraded tower visuals, uncapped Gold Pans). Keep every save, high score, unlock, upgrade and achievement — NOTHING resets. Keep the rest of the arcade working, and play-test every map and mode.

═══ 1. GAME SPEED UP TO 1000× ═══
- Speed options: 0.5× / 1× / 2× / 3× / 5× / 10× / 25× / 50× / 100× / 250× / 500× / 1000×, plus a custom speed slider and Auto-start next wave.
- High speeds must stay accurate and smooth: run the game logic in fixed small steps (many steps per frame at high speed) so nothing skips through towers or breaks, and at very high speeds simplify the drawing (fewer effects, no particles, only update what's visible) so the screen keeps up. Enemies, gold, lives and wave counts must be exactly the same at 1000× as at 1×, just faster.
- Show the current speed clearly, with hotkeys (number keys or +/−).

═══ 2. FREEZE STACKS ═══
- Freeze and slow effects from different towers and repeated hits now stack: each freeze hit adds a stack, making the enemy slower and the freeze last longer, up to a full freeze (enemy completely stopped).
- Show freeze stacks on enemies (a frost meter or snowflake count above them), and enemies visibly ice over more as stacks build.
- Ice towers' upgrade paths can add more stacks per hit, longer stack duration, and "Shatter" (bonus damage when a fully frozen enemy is hit).
- Bosses can be frozen too, with stacks building more slowly and a short "thaw" immunity after a full freeze so fights stay fair.

═══ 3. GOLD PANS = MORE GOLD PER MONSTER ═══
- Gold Pans now increase the amount of gold every monster gives when defeated (e.g. +X% gold per kill per level), on top of anything else they already do.
- No level cap: every level keeps increasing gold per kill, with costs rising exponentially.
- Show the current gold-per-kill bonus and the bonus at the next level in the upgrade card, and show gold popping out of defeated monsters.

═══ 4. CAMPAIGN: "THE LONG TRAIL" ═══
- A campaign map (like a hiking trail map) with 6 regions and 60 levels: Pinewood Forest, Misty Marsh, Canyon Pass, Frozen Summit, Ember Badlands, and The Shadow Peak.
- Each level has 1–3 stars (win, lose no lives, finish under a wave/time goal) and optional bonus challenges ("Only use 3 tower types", "No selling").
- Each region has its own enemies, terrain, weather and a region boss with phases and a boss bar. Short story scenes between regions.
- Hard and Expert versions of every level unlock after beating it.

═══ 5. HEROES ═══
- Place one Hero on the map who walks, fights and levels up during the match, with 3 abilities on cooldowns. Heroes: Ranger Rook (archer), Mau Mau the Royal Guard (tank, blocks paths), Sprout the Druid (heals towers, roots enemies), Blaze the Fire Fox (area damage), Frostbite the Owl (adds freeze stacks), Captain Gopher (summons diggers).
- Heroes have permanent levels, skins and a talent tree outside matches.

═══ 6. TOWERS 2.0 ═══
- Keep all current towers and add more, at least 20 tower types total (e.g. Pinecone Catapult, Beehive, Lightning Rod, Mushroom Spore, Waterfall Cannon, Mortar Badger, Sniper Owl, Bank/Gold Mine, Lantern (reveals invisible enemies), Ice Spire, Root Trap, Wind Chime (knockback), Support Totem (buffs nearby towers)).
- Branching upgrade paths: each tower has 2–3 paths with 5+ tiers; picking a path changes how it looks and plays. Top tiers look epic (giant, glowing, animated).
- Tower synergies: certain towers placed near each other combo (e.g. Ice + Lightning = shatter damage, Beehive + Mushroom = poison swarm). Show a synergy line between them.
- Targeting options per tower: First, Last, Strongest, Weakest, Closest, Flying first.
- Tower stats panel: damage dealt this game, kills, DPS, with a sell/upgrade button and upgrade previews.

═══ 7. ENEMIES & BOSSES ═══
- Many more enemy types with clear looks and counters: armored, flying, invisible (needs Lantern), shielded, healers, splitters, tunnelers, speedsters, swarms, and enemies that disable towers.
- Enemy info book: tap an enemy to see its weaknesses; unlocked enemies go into a bestiary.
- Bosses with phases and boss bars: keep the Ghost Boss and add the Bear King, the Stone Golem, the Swamp Hydra (grows heads), the Wildfire Phoenix (revives once), the Avalanche Giant, and the final boss, Loki the golden retriever sorcerer.

═══ 8. MODES ═══
- Endless Mode with rising difficulty, mutators every 10 waves, and a leaderboard.
- Daily Challenge (same map, seed and rules for everyone) and Weekly Challenge with special modifiers.
- Sandbox: unlimited gold, spawn any enemy, test builds.
- Maze Mode: open fields where players build the path by placing towers (but can never fully block it).
- Boss Rush: back-to-back bosses.
- Co-op (uses the existing Firebase setup): 2 real players share one map, each with their own gold and towers.

═══ 9. META PROGRESSION ═══
- Research Tree (permanent): upgrades for starting gold, tower damage, tower range, hero power, more lives, cheaper upgrades, freeze strength, new tower unlocks. No caps on levels that keep giving value.
- Tower Mastery: using a tower earns its XP, unlocking skins and small bonuses.
- Map Editor: build custom maps (path, terrain, decorations) and share them with a code.

═══ 10. QUALITY OF LIFE ═══
- Pause and place towers while paused.
- Range circles when placing and selecting, and a placement preview showing valid spots.
- Wave preview: shows which enemies are coming next.
- Upgrade hotkeys, quick sell, undo the last placement within 3 seconds.
- Save mid-match and resume later.
- End-of-game stats screen (top tower, damage chart, gold earned).
- Big maps scroll and zoom smoothly (mouse wheel/drag, pinch on phones), with a mini-map.

═══ 11. GRAPHICS & PERFORMANCE ═══
- Detailed, textured maps with layered terrain, water, trees and animated details; weather (rain, snow, fog, fireflies at night) that sometimes affects gameplay.
- Animated enemies (walk, hit, death puffs), projectile trails, impact effects, and towers that animate when firing.
- Must run smoothly on low-end computers on the biggest maps with hundreds of enemies: draw everything on one canvas, reuse objects, limit particles, and simplify effects in Performance mode and at high speeds.
- Full screen with Y or the Full screen button; works on phones with tap-to-place and big buttons.

═══ 12. REWARDS ═══
- Tickets balanced with other games, plus Trail Badges (a Defense-only currency) for research and skins.
- New prize sets: Trail Towers, Trail Bosses, Hero Collection.
- Achievements for stars, bosses, endless waves, synergies, heroes, research and playing at 1000× (bronze → diamond tiers).
- Avatar items and titles (e.g. "Trail Warden", "Tower Tactician").

═══ RULES ═══
- No real money, no ads. NOTHING resets.
- Keep uncapped Gold Pans and all existing upgrades.
- Keep Learn mode (questions between waves for bonus gold; skip them automatically above 10× speed), parent controls, the auto rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the jonah@wilderland.academy admin working.
- Each game shows only its own admin controls. Defense admin tools: Go to wave, Add gold, Add lives, Spawn enemy, Spawn boss, Set any speed, Unlock all towers (admin only).
- Everything saves and loads after a reload, including mid-match saves.

Test: 1000× speed gives the same results as 1× and stays smooth; freeze stacks build up to a full freeze and bosses have thaw immunity; Gold Pans increase gold per monster with no cap; every campaign level is beatable on Normal; heroes, towers, branching paths and synergies work; every enemy has a counter; every boss is beatable; all modes work including co-op on two devices; mid-match save works; everything works on phones.

---
## SPEC D — Deep Mines
MEGA UPDATE for DEEP MINES. Keep every save, layer, miner, upgrade, code, gem, pet, star and setting — NOTHING resets. Keep the rest of the arcade working.

═══ 1. FIXES ═══
- BEST SCORE: The header shows "Score 2.40e110 · Best 100.0M". Best must update to the highest score reached and use the same number format. Remove any cap on Best for Deep Mines.
- NUMBERS CUT OFF: Miner tiles in the right column clip their rate ("2.23e108/" is cut off) and floating text like "+16.2K ORE" covers the tiles. Every number must fit inside its tile (shrink or wrap), and floating text must appear above the grid, fade quickly and never block taps.
- HIRING BREAKS MERGING: "Hire miner ×Max" now hires miners at level 608, so the whole grid is identical level-608 miners and merging does nothing. Fix it: hired miners start at a level based on your Better Hires/Starting Crew upgrades but always below your best miner, so merging always matters. Merging two of the highest-level miners must always create a new, higher level (no level cap).
- WASTED SPACE: The game is a narrow column in the middle of the screen with empty space on both sides. Use the whole screen (see Part 2).

═══ 2. NEW LAYOUT (FULL SCREEN) ═══
On desktop, use three areas side by side:
- LEFT: the mine scene, much bigger, with your pet beside your miners.
- CENTER: the merge grid.
- RIGHT: a tabbed panel — Upgrades · Gear · Codes · Museum · Stats — always visible so you don't have to open a popup.
Top bar: ore, ore/s, gems, layer name and number, progress to next layer, active event, Options and Save & leave. Bottom bar: Hire, Buy Max, Auto-merge toggle, Cash Out.
On phones: mine scene on top, grid below, the panel as a bottom sheet. Full screen with Y or the Full screen button.

═══ 3. MINERS THAT EVOLVE ═══
- Miners change appearance as they level up, with a new look and name at milestones, e.g. Lv 1 Rookie Digger → 10 Tunnel Rat → 25 Rock Breaker → 50 Gem Seeker → 100 Deep Delver → 250 Crystal Knight → 500 Magma Walker → 1,000 Void Miner → 2,500 Star Forger → 5,000+ Legendary Earthshaker (keep adding tiers). Each tier gets new gear, colors and glow.
- MINER TYPES: unlock special miners that can be placed on the grid and merged with their own type:
  • Driller (fast, steady ore), Dynamiter (big bursts every few seconds), Gem Hunter (finds gems), Cart Pusher (boosts nearby miners), Lantern Bearer (boosts miners in its row), Golem (huge, takes 2 tiles).
  Show each miner's type icon on its tile.
- Merge animations: miners jump together, flash, and the new tier pops out with sparkles. Show a "New tier unlocked!" banner the first time.
- Auto-merge toggle (uses the Foreman) and a "Merge all" button.
- Bigger grid upgrades: more slots unlocked with ore (6×6 → 8×8 → 10×10). Miners that don't fit (like "+22") go to a Barracks list where you can swap them in.

═══ 4. THE MINE SCENE, ALIVE ═══
- Show miners actually digging in the scene: swinging picks, pushing carts on tracks, lighting dynamite, carrying gems.
- Each layer's biome gets detailed, layered backgrounds (parallax), lighting, and lots of themed props (for Lollipop Palace: gumdrop rocks, caramel rivers, sugar crystals, licorice beams). No flat backgrounds.
- Tap the rock to dig: cracks appear, chunks fly off, and it shatters into ore when broken. Rare rocks (golden, crystal, rainbow) give big rewards.
- Treasure chests, gem veins, fossils and lost relics appear and can be tapped to collect.
- Smooth "drop down" transition with a depth counter when you reach a new layer.

═══ 5. LAYERS, BIOMES & BOSSES ═══
- Keep all current layers. Group them into named biomes with a biome title card when you enter one (e.g. Candy Caverns, Crystal Depths, Frozen Core, Magma Rift, Ancient Ruins, Cosmic Void).
- A boss every 25 layers with a boss bar (e.g. Gummy Golem, Crystal Wyrm, Magma King, Void Leviathan). Miners damage the boss; beating it gives big rewards and a trophy. Keep the existing final layer and boss as the grand finale.
- A Layer Map (the 🗺 button) showing every layer and biome, your current depth, bosses beaten, and treasures found per layer.

═══ 6. EVENTS & GOALS ═══
- Keep "Gold Fever" and add more mine events: Gem Storm (gems everywhere), Cave-In Rush (tap falling rocks for bonus ore), Lucky Lantern (rare rocks more common), Midnight Shift (miners work double speed).
- Mine quests: "Merge to Lv 700", "Reach layer 150", "Beat the Crystal Wyrm", "Find 10 fossils".
- Mine Museum: a collection of every gem, fossil and relic found, with sets that give permanent bonuses.
- Stats tab: highest miner level, total merges, layers cleared, bosses beaten, gems found, time played.

═══ 7. UPGRADES PANEL ═══
- Group upgrades into clear sections: Crew (Starting Crew, Better Hires, Foreman, Night Shift), Treasure (Gem Sense, Gold Pans, luck), Digging (pick power, tap power), Grid (slots, Barracks), each showing current level, effect now, effect at next level, cost, and buy ×1 / ×10 / Max.
- Move Codes into its own tab, with redeemed codes listed.
- No upgrade levels that do nothing: every level keeps increasing its effect.

═══ 8. CASH OUT ═══
- Cash Out still sells all ore for tickets. Show a preview of exactly how many tickets you'll get before confirming, and keep the rule that you can't cash out with zero miners.
- Add "Cash out half" for players who want to keep some ore for upgrades.

═══ RULES ═══
- No real money, no ads. NOTHING resets.
- Keep Learn mode (a question before opening treasure chests gives bonus loot), parent controls, the auto rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the jonah@wilderland.academy admin working.
- Each game shows only its own admin controls. Deep Mines admin tools: Go to layer, Add ore, Add gems, Spawn boss, Give miner of level X.
- Performance: the scene and grid stay smooth with a full 10×10 grid and auto-merge on, even on low-end computers (respect Performance mode).
- Everything saves and loads after a reload.

Test: Best updates past 100.0M; no numbers are cut off; hired miners are always below your best so merging always works and creates new levels; miners look different at each tier; the three-area layout fills the screen on desktop and works on phones; bosses appear every 25 layers with boss bars; Cash Out shows a preview and is blocked with zero miners; everything saves after a reload.

---
## SPEC E — Couch Co-op (do LAST)
COUCH CO-OP UPDATE for Wilderland Arcade: two players on the SAME device, playing together or against each other. Keep everything that works and every save — NOTHING resets.

═══ 1. HOW 2-PLAYER WORKS ═══
- A "2 Players" button on the arcade floor and on every cabinet that supports it (with a 👥 badge on those cabinets).
- CONTROLS — support all of these:
  • Shared keyboard: Player 1 uses WASD + Space/F, Player 2 uses Arrow keys + Enter/L. Show a control card before each game.
  • Game controllers: support up to 2 gamepads (Xbox/PlayStation/Switch-style controllers through the browser), with auto-detect, "Press any button to join", and a controller icon for each player.
  • Tablets/touch screens: split the screen into two halves with on-screen controls for each player (one at each end of the screen for face-to-face games).
- PLAYER 2 PROFILE: Player 2 can sign in to their own account, pick an existing local profile, or play as a Guest with a chosen name, color and avatar. Each player earns their own tickets, achievements and stats (guests get a summary at the end and can claim rewards by signing in).
- Player colors and name tags so it's always clear who is who.
- Pause works for both players, and either player can quit back to the arcade.

═══ 2. TWO-PLAYER VERSIONS OF EXISTING GAMES ═══
VERSUS:
- Pong & Air Hockey: classic head-to-head, first to 7 or 11.
- Snake Battle: two snakes on one board; crash into the other and you lose.
- Connect 4, Tic-Tac-Toe, Memory Match, Critter Cards: pass-and-play turns on one screen.
- Snowball Duel: 1v1 snowball fight with walls and power-ups, best of 3 rounds.
- Pinecone Rally: split-screen race (top/bottom or left/right).
- Typing Race & Reaction Test: side-by-side races.
- Carnival Toss & Pine Pinball: take turns, highest score wins.
- Bubble Pop & Gem Match: split screen; clearing combos sends junk to the other player.

CO-OP:
- Breakout Co-op: two paddles, one shared wall of bricks.
- Maze Muncher Co-op: two players clear the maze together.
- Trailhead Defense Co-op: one shared map, each player with their own gold, cursor and towers (the second player uses a gamepad, arrows, or their half of the touch screen).
- Deep Mines Co-op: both players tap and merge on a shared grid.
- Snow Kingdom Co-op: Player 2 joins as a teammate (any unlocked character) in the open world, with a shared camera that zooms out to fit both players, or split-screen when they move far apart. Story progress saves to Player 1; Player 2 earns loot and XP.
- Comet Dash & Star Ranger: two ships on screen together.

═══ 3. NEW PARTY GAMES ═══
Add a "Party Pavilion" cabinet with at least 12 quick 2-player mini-games (30 seconds to 2 minutes each), with original names and art:
- Light Trails (leave a trail; don't crash into either trail)
- Sumo Snowmen (push the other off a frozen platform)
- Tug of War (mash buttons)
- Hot Potato Pinecone (pass it before it pops)
- Fishing Frenzy (who catches more in 60 seconds)
- Gopher Bonk Battle (whack your own color only)
- Paint the Floor (cover the most ground in your color)
- Balloon Pop Duel
- Quick Draw (press first when the signal appears, but not too early)
- Bomb Tag
- Stack Race (stack blocks higher without toppling)
- Ice Hockey Mini
- Math Duel (Learn mode: first to answer correctly scores)
- Spelling Bee Battle (Learn mode)
Plus a "Party Night" mode: play 5 random mini-games in a row with a running scoreboard and a winner's podium at the end.

═══ 4. CONTROLLER SUPPORT FOR SINGLE PLAYER TOO ═══
While adding gamepads, let one player use a controller in every game and on the arcade floor (walk with the stick, A to play, B to go back), with controller prompts on screen.

═══ 5. REWARDS & STATS ═══
- Tickets for both players, balanced with single-player.
- Head-to-head records between profiles ("Jonah vs Ashton: 12–9").
- 2-player achievements: "Best Buds" (win 10 co-op games), "Rivalry" (play 25 versus matches against the same player), "Party Animal" (finish a Party Night), and more (bronze → diamond).
- A Couch Co-op prize set and titles like "Co-op Champion".

═══ RULES ═══
- No real money, no ads. NOTHING resets.
- Each game shows only its own admin controls.
- Keep Learn mode (Learn questions can appear for both players), parent controls, the auto rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the jonah@wilderland.academy admin working.
- Performance: 2-player and split-screen games stay smooth on low-end computers and tablets (respect Performance mode).
- Everything saves and loads after a reload, for both players.

Test: shared keyboard, two gamepads and split touch controls all work; Player 2 can sign in, pick a profile or play as guest; every 👥 game works in 2-player mode; co-op Trailhead Defense, Deep Mines and Snow Kingdom work with two players; all Party Pavilion mini-games and Party Night work; both players get their own tickets and achievements; head-to-head records save; controllers work in single-player and on the arcade floor.

---
## Raid Season spec (done except online/couch raids — for reference)
HUGE RAID UPDATE for SNOWBALL SHOWDOWN: "Raid Season". Turn raids into a big, replayable endgame. Keep everything in the Snow Kingdom (Loki, Mau Mau the Royal Guard, Dumpling, Spirits of the Snow, side stories, sieges, base, existing raids like Loki's Sunken Library) and every save — NOTHING resets.

═══ 1. FIXES ═══
- OBJECTIVE NOT VISIBLE: In Loki's Sunken Library Floor 2, the quest says "defeat the guardian" but there's no guardian on screen and nothing points to it. Every raid objective must have a waypoint arrow, a marker on the minimap, and a short banner when you enter a floor ("The Guardian awaits in the Reading Hall").
- HOTBAR OVERLAP: The bottom buttons overlap (Journal and Skills run into each other). Space the hotbar evenly so no buttons overlap at any screen size; let it shrink to icons-only on small screens.
- TEAM BUNCHING: Teammates still stack on top of each other (Maya, Mau Mau and Ava). Keep them in a spread-out formation, and push them apart if they overlap.
- EMPTY ROOMS: Raid rooms look empty and don't match their theme. Every raid room must be fully decorated to match its raid (see Part 3).

═══ 2. RAID HUB: "THE WAR TABLE" ═══
- A new hub in Frostpine Castle where you choose raids, difficulty and party, see weekly modifiers and lockouts, check the raid leaderboard, and spend raid currency at the Raid Quartermaster.
- Party setup: up to 4 players. Play with AI teammates (Mau Mau, Bau Bau, Sam, Ava, Leo, Maya and others), with real players online (using the existing Firebase setup, with matchmaking and invite codes), or with a couch co-op partner.
- Party roles shown clearly: Tank (Mau Mau's specialty), Healer, Damage, Support. AI teammates fill missing roles automatically.

═══ 3. RAIDS (at least 10, each 5–8 floors with a raid boss at the end) ═══
Every raid has its own theme, full room decoration, enemies, puzzles, mini-bosses and a final boss with phases and a boss bar:
1. Loki's Sunken Library (keep and expand to 6 floors): flooded bookshelves, floating books, glowing runes, ink puddles, a frozen reading hall. Guardian: the Living Encyclopedia. Final boss: an empowered Loki the golden retriever sorcerer.
2. The Frozen Catacombs: icy tombs, candles, rattling bone-ice skeletons. Boss: the Crypt Warden.
3. The Spirit Labyrinth: shifting walls, glowing paths, spirit traps. Boss: the Maze Mind.
4. Storm Peak Citadel: lightning towers, wind bridges. Boss: the Thunderhawk.
5. The Yeti King's Vault: gold piles, trapped treasure. Boss: the Yeti King and his Twin Guards.
6. Mau Mau's Nightmare Kitchen (funny raid): giant food enemies, jelly floors, a cake that fights back. Boss: the Mega Meatloaf.
7. The Sunken Ice Temple: underwater halls, air bubbles, tide puzzles. Boss: the Glacier Leviathan.
8. Gecko's Hollow: swampy frozen lair full of Dumpling's minions. Boss: Dumpling's Shadow.
9. The Clockwork Glacier: gears, timed traps, ice robots. Boss: the Frost Engine.
10. The Void Rift (hardest): floating platforms in space, gravity flips. Boss: the Void Herald.
Add more raids later in the same style.

═══ 4. REAL RAID BOSS MECHANICS ═══
Bosses should feel like real raid fights, not just big enemies:
- Telegraphed attacks: red zones on the floor before big hits, giving time to dodge.
- Phases at health thresholds, with arena changes.
- Adds (minion waves) that must be handled.
- Tank mechanics: the boss targets the tank; if the tank goes down, it hits everyone.
- Stack and spread mechanics: "stack together to share the hit" and "spread out or chain freeze".
- Interrupts: certain spells must be stopped by hitting the boss with a charged snowball in time.
- Puzzles mid-fight: light the four braziers, flip runes in the right order.
- Enrage timer: if the fight takes too long, the boss gets much stronger.
- Boss bars with phase markers, and layered bars for the hardest raids.

═══ 5. DIFFICULTIES & WEEKLY MODIFIERS ═══
- Difficulties: Normal, Heroic, Mythic, and Nightmare (Nightmare unlocks after beating Mythic). Higher difficulties add new mechanics, not just more health, and give better loot.
- Weekly modifiers (keep "Treasure Week" and "Speedy Snowballs" and add more): Blizzard (low visibility), Explosive (enemies burst when defeated), Bolstering (enemies get stronger when allies fall), Frozen Floor (slippery), Glass Snowballs (double damage dealt and taken), Mau Mau's Hungry (feeding Mau Mau gives huge buffs).
- Raid Keys: after a run you get a key for a higher level; each key level adds difficulty and better rewards (no limit on levels).

═══ 6. LOOT & PROGRESSION ═══
- Raid loot: gear sets with set bonuses (e.g. Royal Guard Set, Librarian's Set, Stormcaller Set), legendary snowball weapons with special effects, rare pets, mounts, cosmetics and titles.
- Gear Score shown on your character; raids recommend a Gear Score.
- Raid Tokens (currency) from every run, spent at the Raid Quartermaster for guaranteed items so bad luck doesn't block progress.
- Weekly lockout: bosses give their best loot once per week per difficulty, with a weekly chest of rewards.
- Boss trophies for your base's trophy hall.

═══ 7. COMPETITION ═══
- Raid leaderboards: fastest clear for each raid and difficulty, highest key level, and a "World First" banner for the first player or team to clear a new raid on Mythic.
- Raid achievements (bronze → diamond): no-death clears, every boss on every difficulty, all set pieces, highest key levels.
- Titles like "Raid Leader", "Library Champion", "Nightmare Conqueror".

═══ 8. LOOK & FEEL ═══
- Every raid has its own music, lighting and particle effects (dripping water, floating pages, lightning, falling ash).
- Boss intros with a short cutscene and name card.
- Big hit effects, screen shake, and a dramatic victory screen with loot reveal.
- Clear UI: party health frames on the left, boss bar at the top, cooldowns on the hotbar, a raid timer, and floor progress.

═══ RULES ═══
- No real money, no ads. NOTHING resets.
- Hearts have no cap.
- Keep Learn mode (optional question chests on each floor), parent controls, the auto rebirth on/off toggle, prestige, stars, pets, homes, the calendar, business mode, Seasons, maintenance mode and the jonah@wilderland.academy admin working.
- Each game shows only its own admin controls. Raid admin tools: Teleport to raid floor, Spawn raid boss, Skip phase, Give gear, Set key level, Reset weekly lockout.
- Performance: raids with 4 players, adds and effects stay smooth on low-end computers (respect Performance mode).
- Everything saves and loads after a reload, including raid progress, keys and lockouts.

Test: raid objectives always have a waypoint; no hotbar buttons overlap; teammates don't stack; every raid room is decorated to its theme; all 10 raids are beatable on Normal; boss mechanics work (telegraphs, adds, interrupts, stack/spread, enrage); difficulties, weekly modifiers and raid keys work; loot, tokens and lockouts save; 4-player raids work with AI, online players and couch co-op; leaderboards update.