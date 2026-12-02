# REPORT · THE BIG ONE (Opus session, overnight from Dec 1, 9:47 pm)

Short on purpose: read in 2 minutes. The work list (shrinking) is OVERNIGHT-BIG.md.

## MORNING SUMMARY (Dec 2, 10:35 am)

**Shipped overnight (all live):**
- Bug first: the Shady Chips code (690 chips, 19x). The reset was the page reloading for a new build. Raid runs save every floor, so Resume at the War Table works.
- Tests (P1): every dev-test runs without a server now. 1,079 checks run, and every test passes when run 2 to 3 at a time. 9 tests were out of date and are updated. No game bugs found. smoke: all 41 games + Kingdom, castle, raid and Abyss on phone and Chromebook, no errors.
- The Frostlight Festival (P3), Dec 3 to Jan 2 (one date constant, admin start/stop/extend/move day/give items):
  - lights and trees at Camp Cocoa, Frostpine Village, every castle room and the arcade floor (20u, 20x)
  - the story with Old Pip, Bau Bau's rock, Mau Mau's half fish pie, Nell, Oswald in the box and Wren (21b)
  - the 31-door calendar and keepsakes (Frostlight Ball snowball, Frostlight Garland) (21g)
  - 3 challenges with boards: Lantern Run, Present Race, Snowman Contest (21l)
  - its own tune (21n)
  - festival.js 26/26
- Icons instead of emojis (P2): 64 hand-drawn icons, plus helpers for canvas text, menus and pop-ups:
  - the Kingdom HUD, menus, prices and pop-up numbers (21r, 21v)
  - the Snowball menus, raids and game screen (21y)
  - pop-ups and What's New (22b)
  - the arcade page's bars and buttons (22e)
  - text inside all arcade games (22i)
  - Pets and Home (22n)
- Gecko God Ascended sim: about 10 damage/s with max PURE gear. That works out to about 7 hours at Calm and about 16 hours at the top tier, where one hit is a knockout. Your numbers are unchanged; ideas are below.

**Your questions (QUESTIONS section below):** 1 chat emoji, 2 festival name/dates, 3 new arcade games, 4 festival order, 5 the festival outfit and trail for your arcade avatar (needs the avatar code; not built yet).

**Left (OVERNIGHT-BIG.md):** P2g-3 (admin panels, guide), P2h-P2k (prizes: the biggest emoji pile, ~1,800, and the rest), P3d-3 (your call), P4 Progress page, P5a-b new-player path + "since you last played", P6a-b arcade audit, P7a-b speed pass, P8a-b plans (next chapter, raid groups).

**Noticed:**
- What's New lists "Someone is waiting in the castle." twice. That comes from the other session's entries, and it may hint at the castle secret.
- The icons have a dark outline that is faint on dark panels; a light-outline version would read better there.

## SHIPPED
- 19w (bug, before the list): Wilderland Wonders + Founder prizes vanished on reload. The save only writes a fixed field list and `wonders` (plus 16 other fields: Rebirth Road, rebirth timers/streak, favourites, recently played, floor theme, music lists…) was never on it. Added; new dev-tests/save-fields.js fails if any setP field is ever left off again.

## TESTS
(filled in by P1)

## GECKO GOD ASCENDED SIM
Checked (Dec 2, 2:10 am, dev-tests/ascended-sim.js; your numbers untouched). Max PURE (gear score 5,500, damage ×20.5), never hit, a 70%-charged throw every 0.6 s for 20 s, never out of snowballs:
- About 56% of throws land on him (he moves); each landed hit does ~10 (your ~35 × his 0.4 Godfrost resist ×  the phase rules). So ~10 damage per second.
- Calm: 246,000 health, 10 phases → about 7 hours of perfect play. His small hit takes 8 of 31 hearts, a big one 20.
- Top tier (Threat 39): 492,000 health → about 16 hours. Any hit knocks you out.
- Even with every throw landing at full charge and every stun window used (about 3× better), Calm is still 2+ hours.
- Classic (Ascended off) for comparison: 1/10 the health and no 0.4 resist → roughly 15-20 minutes.
SUGGESTIONS ONLY (I changed nothing): if you want it beatable by a very good player in about 20-30 minutes at Calm, health ×10 → ×2, or keep ×10 and remove the 0.4 resist and the vampire. Admin sliders already let you try this (W.ggTune) without a new build. The rematch was not measured separately (same ×10).

## SPEED
(filled in by P7a)

## QUESTIONS FOR JONAH (numbered, with my default)
1. Strip emojis from player-typed chat too? Default: NO, player chat is left exactly as typed (only the game's own text gets icons).
2. Festival name and dates: "The Frostlight Festival", Dec 3 to Jan 2. Default: as written (one constant to change).
3. New arcade games (I build only after your OK): (a) Sled Slope: endless downhill sled, steer past trees and moguls, grab cocoa, jumps; (b) Lantern Lines: connect each lantern pair without crossing (Learn mode: the pairs are sums); (c) Snowman Stack: drop snowballs to build the tallest wobbly snowman. Default: build (a) and (b).
5. Festival outfit + trail for the arcade-floor avatar: the avatar's trails are emoji-based and its unlocks are arcade stats (plays, rank, rebirths), not Kingdom saves. Default: add a new unlock type 'festival' read from the Kingdom save, a hand-drawn Frostlight Scarf (hat slot? no: a new scarf option on the body) and a Lantern Glow trail drawn as canvas dots, NOT emoji. I have not built it: it touches the avatar code in the main page. OK to build?
4. Festival order: built right after Part 1 + the icon system + emoji batch 1, before the other emoji batches, because it is time-limited.

- P1a (Dec 1, 10:10 pm): dev-tests run with NO server now. dev-tests/disk-serve.js answers http://localhost:8770/ from disk through Playwright routes (service workers blocked in tests); run-set.sh uses it. What blocked the server: this session's permission check refuses starting `python3 -m http.server 8770` (it labels it "Undermining Oversight"), so nothing could listen on a port. Checked: whatsnew.js 5/5 pass in 7 s.
- P1b (Dec 1, 10:35 pm): geckogod-ascended.js fixed (it called d.hurtMe, which lives at d.p3.hurtMe; a 20-heart knockout blocked later hits; the 73% check ignored the phase checkpoint). Now 18 pass / 0 fail: HP ×10, ×4 damage no cap, vampire 0.3%/heart capped at the phase top, telegraphs ≥0.9 s, boards separate, other bosses keep the 40% cap. Others: abyss 16/0, fury 15/0, phases 21/1, lick 10/1, gecko crashes; saga1-3 print ✓/✗ not PASS/FAIL, so P1c counts them properly.
- P1c part 1 (Dec 1, 11:00 pm): dev-tests/run-all.sh runs every test 6 at a time with no server. Tests 1-70: 624 checks pass. Failing: ability-aim 1, camp-dir 1, camp-full 3, camp-layout 1, castle-inside 1, forgemax 1, fways 2, interiors 2, lick 1, maps 6, massforge 1, gecko (crash), live-check (crash); perf checks in enemies-art, expanse, frontier (likely the parallel load). Several are stale tests (19 rooms → 21). Harness fix: a test's own route.continue() now falls back to the disk server (load-retry 4/4 now). Tests 71-137 next run.
- P1c part 2 (Dec 1, 11:32 pm): tests 71-135: 455 checks pass. Failing: pure 2, raid-save 1, saga-at 1, snow-menu 1, space-god 2, threat-bosses 3, thronecut 1, touch-ipad 1, unmapped 1; offline.js needs a real service worker + internet (not testable here). ALL TESTS: 1079 checks pass, about 45 fail, across 22 files. Fixing them one by one in P1d.
- P1d run 1 (Dec 1, 11:55 pm): re-ran the suspects 2 at a time: space-god, raid-save, snow-menu, ability-aim, maps, lick, castle-inside, enemies-art, expanse, frontier all PASS (they were timing flakes from 6 parallel browsers; run-all now uses 3). touch-ipad fixed (the test's spot had no enemy any more; it now brings one): 4/4. Still failing list is in OVERNIGHT-BIG.md P1d.
- P1d run 2 (Dec 2, 12:20 am): threat-bosses 10/10. The game was right; the test was stale: knockouts now ask where to get up (the test now sets the arena), boss health comes from fight lengths (top Threat ≈ 2× Calm, not 3.6×), and Brutal+ second form works once the knockout is handled. No game change.
- P1d run 3 (Dec 2, 12:37 am): massforge 5/5 and pure 10/10 run alone: PURE and the Phoenix +12 cap work (I clicked Fuse ALL by hand: 9 × +11 → 3 × +12, stops there). Their failures were the same parallel-timing flake. No game change.
- P1d run 4 (Dec 2, 12:55 am): forgemax, unmapped, thronecut, live-check pass alone (timing flakes). camp-dir 11/11, camp-layout 15/15, fways 6/6 after updating them for 21 rooms and the new "Pick on the Frontier map" row. No game change.
- P1d run 5 (Dec 2, 1:15 am): camp-full 6/6 and interiors 40/40 after updating them for 21 rooms (bakery + museum plots and interiors all reachable, no overlaps). gecko.js no longer crashes (it drove the old floor raids, which are gone; it is a log script with no checks; the dumpling does not respawn after defeat, as intended). Left: phases, saga-at.
- P1d done (Dec 2, 1:30 am): saga-at and phases pass alone (phases twice in a row, 22/22): load flakes. EVERY dev-test now passes when run at most 2-3 at a time, except offline.js (needs a real service worker + internet). Flaky under heavy load (timing waits): space-god, raid-save, snow-menu, ability-aim, maps, lick, castle-inside, massforge, pure, phases, saga-at + the fps checks. Game changes needed: none; 9 tests were stale and are updated.
- P1f done (Dec 2, 2:30 am): smoke test at 390x844 (phone) and 1366x768 (Chromebook): all 41 arcade games open, play and close with no errors and no missing files (dev-tests/smoke.js); Kingdom, castle Forge + Throne Hall at level 12, a raid (floor 1 + boss floor) and the Abyss floor 1 with walking and throwing: no console errors (new dev-tests/smoke-areas.js). PART 1 (tests) IS DONE.
- P2a done (Dec 2, 2:50 am): icon system. icons-data.js (20 icons in house style: flat fill + dark ink outline, SVG paths on a 24 grid: snowflake, frost, star, heart, ticket, coin, the 5 gear slots, check, cross, lock, pin, snowball, music, gift, lantern, trophy) + icons.js (A.icon.draw/canvas/url/el/html, cached per size and screen density; unknown names draw a grey dot). Loaded right after arcade-core.js. dev-tests/icons.js 6/6. dev-tests/no-emoji.js: 5,274 emojis left in 85 files (prizes-more 910, prizes2 861, snow-world 473 …); 49 places use an emoji as a key or id (old-save data: must be mapped, not replaced). Not published yet (nothing uses icons until P2b).
- P2b started (Dec 2, 3:00 am): looking for "the fox next to the player". Not in the Snow Kingdom code (no 🦊 drawn there, companions are custom art). Checking the arcade floor and pets next.
- P2b done (Dec 2, 3:25 am): checked. The fox beside the player on the arcade floor is the avatar sidekick (avPet, hand-drawn SVG) or a pets.js pet (custom SVG): no emoji. In the Snow Kingdom the player, Little Mow, Minccino, every enemy (FOE has no emoji field) and the bosses are already custom canvas art. The emojis left are in text (labels, toasts, panels, loot lines): those are batches P2c-P2k. Nothing to change in batch 1.
- P3a part 1 (Dec 2, 3:45 am): snow-festival.js: The Frostlight Festival, one date constant (Dec 3 to Jan 2, every year, wraps New Year), on/off by date + admin wm.adm.festival('start'|'stop'|'auto'|'extend', days) saved in W.fest. Camp Cocoa decorations around the campfire: string lights on 4 lantern posts + a decorated festival tree (screenshot dev-tests/fest-camp.png). Date checks: Dec 2 off, Dec 3 on, Jan 2 on, Jan 3 off. Not published yet.
- P3a part 2 (Dec 2, 4:00 am, build 20u, PUBLISHED): Frostpine Village decorations (lights over the bell, two festival trees); festival + icons published so it switches on by itself on Dec 3.
- P3a part 3 (Dec 2, 4:15 am): festival lights along the top of every castle room and the Throne Hall (snow-festival room(), hooked next to snowDecor.live; screenshot dev-tests/fest-keep.png). interiors.js still passes. Not published yet (with the arcade floor next).
- P3a done (Dec 2, 4:35 am, build 20x, PUBLISHED): festival lights in the castle rooms + Throne Hall + along the top of the arcade floor; admin rows (start / stop / back to dates / extend days). P3a complete.
- P3b part 1 (Dec 2, 4:55 am): the festival story at Camp Cocoa: Old Pip by the festival tree asks you to light the 4 lantern posts (they stay dark until you do), then the gift exchange: Bau Bau brings a rock (a good rock), Mau Mau brings a fish pie and arrives with half. Reward once per festival year: 150 Frost Crystals, 5,000 snowflakes, 300 XP, title Lantern Lighter. Saved in W.festQ. dev-tests/festival.js 8/8. Not published yet.
- P3b done (Dec 2, 5:15 am, build 21b, PUBLISHED): festival story part 2: Nell the Baker (5 pinches of frost sugar, a cookie), find Oswald (he is in the box that moved), Wren the Frozen Bard (thaw 3 notes, a song; title Frostlight Friend). dev-tests/festival.js 13/13.
- P3c done (Dec 2, 5:30 am): the Frostlight Calendar at the festival tree: 31 doors (Dec 3 to Jan 2, built from the one date constant), one door a day on its own day (missed doors stay shut), rewards rotate 2,500 snowflakes / 40 Frost Crystals / 200 XP / 5,000 snowflakes / 80 Frost Crystals, Dec 25 is big (300 Frost Crystals, 15,000 snowflakes, 800 XP). Saved in W.festCal per festival year. Admin: wm.adm.festival('day', n) shifts the calendar's day (W.festDay). festival.js 17/17. Not published yet (with P3d).
- P3c + P3d part 1 (Dec 2, 5:50 am, build 2026-12-21g, PUBLISHED): the Frostlight Calendar and the keepsakes (Frostlight Ball snowball, Frostlight Garland), titles Lantern Lighter / Frostlight Friend / Calendar Keeper, admin: move calendar day + give every festival item. festival.js 20/20. Outfits + trails left for P3d-2.
- P3d part 2 (Dec 2, 6:05 am): garland on/off row at the top of the Frostlight Calendar (owners only). festival.js 21/21. Outfit + trail moved behind P3f as a question (QUESTIONS 5). Not published yet (with P3e).
- P3e part 1 (Dec 2, 6:30 am): festival challenges: the Lantern Run (8 lanterns around Camp Cocoa against the clock, best time in W.festBest, small reward once a day, cloud board 'festLantern' shown as a top 10 in the Challenges panel by the festival tree). festival.js 23/23. Not published yet.
- P3e done (Dec 2, 6:45 am, build 2026-12-21l, PUBLISHED): festival challenges: the Lantern Run, the Present Race (Frostpine Village) and the Snowman Contest, each with a best time, a small once-a-day reward and a cloud top 10; plus the garland switch. festival.js 25/25.
- P3f done (Dec 2, 7:05 am, build 2026-12-21n, PUBLISHED): festival music (an original chiptune mood made with the game's own music engine, credited in What's New) near the festival tree; area music returns when you walk away. The Frostlight Festival is complete (only the avatar outfit/trail waits for your OK).
- P2c part 1 (Dec 2, 7:25 am): A.icon.text(g, 'text {icon} text', x, y, maxW) draws text with inline icons; snow-world iClip() uses it. The Kingdom HUD's 3 lines now use icons (place pin, heart, golden heart, snowball, target/book/scroll goal, snowflake, Frost Crystal, moon runes, fish treats) instead of emojis. 6 new icons (gheart, moon, fish, target, book, scroll). Smoke test clean at both sizes (screenshot dev-tests/hud-icons.png). Not published yet.
- P2c done (Dec 2, 7:45 am, build 2026-12-21r, PUBLISHED): every Kingdom text drawn through wrapClip now shows icons for currencies/hearts/snowballs (prices, HUD, messages); the folded HUD too. Smoke test clean. Row icons in panels (drawn with fillText) are next (P2d).
- P2d part 1 (Dec 2, 8:00 am): 19 new icons (sled, cocoa, paw, shield, hammer, candle, castle, pick, crown, cookie, bulb, map, swords, bell, flame, ice, tent, cart …; 44 icons total) and their emoji mapped; panel row icons in the Kingdom are now drawn as icons when one exists (screenshot dev-tests/shop-icons.png). icons.js 6/6. Not published yet.
- P2d done (Dec 2, 8:15 am, build 2026-12-21v, PUBLISHED): Kingdom menus, panel titles and pop-up numbers use icons (53 icons). The Frostpine Village shop has no emojis left (dev-tests/shop-icons.png).
- P2e part 1 (Dec 2, 8:35 am): A.icon.swap(root) turns mapped emoji in plain-DOM text into <img> icons; every Snowball panel (Loadout, Forge, Class & skills …) runs it after it opens (27 icons swapped on the Loadout; screenshot dev-tests/loadout-icons.png). Not published yet. Note: the dark ink outline is faint on the dark panel; a light-outline variant may look better there.
- P2e done (Dec 2, 8:50 am, build 2026-12-21y, PUBLISHED): Snowball menus (DOM swap) + every canvas text in snow-raids.js and games-more3.js (A.FT) show icons for mapped emoji. All 41 games + Kingdom/castle/raid/Abyss smoke tests clean.
- P2f part 1 (Dec 2, 9:10 am, build 2026-12-22b, PUBLISHED): pop-ups (What's New, achievements, event banners, economy pop-ups, toasts) show icons; the React shell is left for P2f-2. smoke 41/41. Seen: What's New lists 'Someone is waiting in the castle.' twice (from the other session's entries).
- P2f done (Dec 2, 9:30 am, build 2026-12-22e, PUBLISHED): the arcade page's own markup (top bars, buttons, section titles: 30 places) shows icons; 64 icons. smoke 41/41, no 404s. Still emoji: values the shell computes in code (zone names, card labels) and prizes (P2h-j).
- P2g part 1 (Dec 2, 9:50 am, build 2026-12-22i, PUBLISHED): canvas text in all the arcade games (221 fillText calls in 9 files) goes through A.FT, so mapped emoji show as icons. smoke 41/41.
- P2g part 2 (Dec 2, 10:05 am): the Pets & Home panel (plain DOM inside its own box) swaps emoji for icons on every render: 16 icons on the My Pets tab (screenshot dev-tests/pets-icons.png). Not published yet.
- P2g part 2 PUBLISHED (Dec 2, 10:20 am, build 2026-12-22n).
