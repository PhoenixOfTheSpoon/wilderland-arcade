# OVERNIGHT · THE BIG ONE (Jonah, Tue Dec 1, 9:47 pm Denver)

Jonah: "work overnight with a huge updatelist and make it so it slowly erases and the task says create this task like 15 min later but remove anything you've just done".
The list is THE BIG ONE spec (his message, same time). This file belongs to the Opus session (session_01BjHCf8JVeUXXCXBTfsyuLT). The Fable session runs its own
OVERNIGHT-QUEUE.md in the same repo: never edit its file, never undo its work, fetch + rebase before every push, never force-push.

HOW THIS RUNS: every wake-up (about 15 minutes apart) takes the FIRST line below, does it as one small piece, deletes the line from this file
(Jonah: "slowly erases"), adds one line to REPORT.md, commits, pushes, publishes if players can see it, sends Jonah one short message, then
schedules the next wake-up 15 minutes later whose message lists only what is left. Too big for one run: ship a complete smaller piece and put the rest
back at the top. Fails twice: move it to "STUCK" at the bottom with the reason.

RULES: everything in HANDOFF.md section 0 + THE BIG ONE's ground rules. The Underground, the throne, the phrase, the Dealer and the Radiant Fort stay
secret (no What's New, Progress, guide or festival line may hint at them). No emojis in anything new. Never reset progress. Jonah's fixed numbers unchanged.
Lore exact. Every publish: BUILD bump (twice), WN.v + one What's New item with a NEW title, HANDOFF note. Things that need Jonah's word: write them under
"QUESTIONS" in REPORT.md with a suggested default, don't build them (new arcade games, the next story chapter, raid groups).

## THE LIST (first line = next)
- P1d Fix the failures (the game, not the test, unless the test is wrong), one per run.
  Known so far: gecko.js crashes ("Cannot set properties of null (setting 'open')"); phases.js "knock an icicle onto it → stun"; lick.js "menacing lick warns before every ring attack ≥0.6 s" (got 3437?).
  From P1c part 1: ability-aim (Q with auto-target off), camp-dir/camp-full/camp-layout/interiors (still expect 19 rooms; now 21 with the bakery + museum: update the tests), castle-inside (Well fed 1.37x, want ~1.15), forgemax (no-Forge-Max case), fways (Travel rows changed by the map picker: update the test), maps (6: pin drop/select/track), massforge (Phoenix +12 cap check), live-check (null dbg). Perf checks (enemies-art, expanse, frontier) ran 6 at a time: re-run alone before calling them failures.
  From P1c part 2: pure (9×+12 → PURE maxed), raid-save (leave = second E press), saga-at (old save in a land beyond reopens), snow-menu (Kingdom Quest with a saved game), space-god (click / Enter advance dialogue), threat-bosses (3: health ×3.6, knockout return, Brutal+ second form), thronecut (end state), touch-ipad (joystick), unmapped (cutscene letterbox). offline.js can't run under disk-serve (service worker blocked, unpkg React needs internet): skip it.
- P1e Gecko God Ascended sim: max PURE, perfect dodging; fight length + knockouts at Threat 1 and the top tier, story + rematch, into REPORT.md (suggest, don't change his numbers).
- P1f Smoke test 390x844 + 1366x768: arcade floor, every game ~10 s, Kingdom, castle, a raid, the Abyss. No console errors.
- P2a Icon system: icons.js + icons-data.js (house style, canvas paths, cached per size, canvas + HTML use, one name per icon) + dev-tests/no-emoji.js (counts per file; old-save item check).
- P2b Emoji batch 1: the PLAYER marker (the fox next to the player), characters, pets, enemies, bosses.
- P3a Festival core: "The Frostlight Festival", Dec 3 to Jan 2 (one constant), on/off by date + admin start/stop/extend; decorations in Camp Cocoa, the villages, the castle, the arcade floor.
- P3b Festival story quests: Bau Bau (tabby), Mau Mau (chubby orange tabby), Old Pip, Nell the Baker, Oswald, Wren the Frozen Bard; the gift exchange (deadpan Bau Bau gift, Mau Mau eats half).
- P3c Festival calendar: one door a day (existing calendar), small rewards.
- P3d Festival items kept forever: snowball types (Arsenal), outfits, trails, titles, castle decorations; admin give items, jump calendar.
- P3e Festival challenges with leaderboards: snowman-building contest, lantern-lighting run, present delivery race.
- P3f Festival music (original, credited; area music still plays) + What's New "The Frostlight Festival".
- P2c Emoji batch 2: currencies + HUD (tickets, snowflakes, Frost Crystals, Golden Stars, Shady Chips, hearts, stamina).
- P2d Emoji batch 3a: buttons, panels, toasts in snow-world.js.
- P2e Emoji batch 3b: games-more3.js, snow-raids.js.
- P2f Emoji batch 3c: qol.js (What's New old entries too), Wilderland Arcade.dc.html, live-events.js, achievements.js.
- P2g Emoji batch 3d: help, the guide, admin panels, pets.js, games-more2.js.
- P2h Emoji batch 4a: prize parts system (base shapes + parts + palettes) + old-emoji-id -> icon-name map for saves.
- P2i Emoji batch 4b: hand-drawn icons for the ~200 most-seen prizes (split into runs of ~25).
- P2j Emoji batch 4c: prizes2.js + prizes-more.js switched to icons (names, rarities, values unchanged).
- P2k Emoji batch 5: everything else, until no-emoji.js passes.
- P4  Kingdom Progress page (free key + touch button; % bars, "what next" + show me; secrets "???"; Underground/Dealer/Fort rows only once found; cached).
- P5a New-player path (new saves only; one thing at a time; Skip the guide).
- P5b "Since you last played" (2+ days away; What's New since last visit + best next steps; once per entry).
- P6a Arcade floor audit: every game on phone + Chromebook (controls, phone, saves, fun, bugs) into REPORT.md; the "no saved run" list checked.
- P6b Fix the weakest arcade games (one per run).
- P7a Speed pass: measure (CPU x4, 1366x768, slow network): first screen, Kingdom load, memory after 15 min, fps in a fight / castle / Underground.
- P7b Lazy-load castle rooms, Underground layers, festival, Arsenal data, prize art; free caches; perf budget dev-test; the service worker never serves an old build forever.
- P8a PLAN ONLY: the next story chapter (the sealed door) in REPORT.md.
- P8b PLAN ONLY: multiplayer raid groups (ghost connection layer) + exactly what Jonah must do first.

## STUCK
(none yet)
