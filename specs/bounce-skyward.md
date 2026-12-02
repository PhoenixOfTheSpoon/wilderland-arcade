# BOUNCE UP: SKYWARD: build spec (G0)

Jonah's request is `specs/bounce-skyward-request.md` (Dec 2, 1:39 pm: "don't wait just go", 1:50 pm: "d the bounce up").
This file is the plan, the numbers and the story. EVERY number and name marked (P) is my proposal: change freely, nothing depends on it being exactly this.

## 0. What exists today (read from games-more.js, lines 12-68)

- Classic Bounce Up is one `A.register('bounce', {mount(host, api)})` block, canvas 480 x 560.
- Physics: gravity 1300, jump -580, spring jump -980 (both x (1 + 0.05 x Workshop spring)), side accel 2200 (keys) / 2600 (drag), drag 0.02^dt, max side speed 420, wraps left/right.
- Score: floor(height / 10) + coins x 25. `api.score(score)` live, `api.over(score)` at the end, `stat('bounceBest', score, 'max')`.
- Chutes = Workshop 'life' upgrade; Workshop 'magnet' widens coin pickup.
- Learn quiz revive: `learn2(host, api, 'YOU FELL! ANSWER TO BOUNCE BACK UP', yes, no)`.
- Save/resume: `api.snap(() => ({v:1, p, plats, camY, score, coins, chutes, jumpN, jumpS}))`, `api.resume` with `v == 1`.
- Arcade page gives every game: `api.gdata()` / `api.setGdata(obj)` (per-game data inside the profile, cloud-synced with it), `api.stat`, `api.setWide(px)`, `api.edu`, `api.flush()`.
- Tickets: `baseTix(game, score, minutes)`: performance = sqrt(score / target), clamped 0.25 .. 2.5; game row is `rate 0.03, target 3000`.
- Admin controls per game: `A.admins.<gameId> = [{label, run, num, min, max}]`.
- House art toolkit: `A.HS` (art-house.js): part(), eyes(), mouth(), breath(), sprite cache.
- Music: `WLMusic` SONGS format (music.js / music-areas.js), `addArea`.

## 1. How Classic stays exactly as it is

- The Classic code block is NOT edited, except ONE added line at the top of `mount`: `if (A.bounceMode && A.bounceMode(host, api)) return A.bounceMode.off;` (the mode picker). If bounce-rpg.js failed to load, or the player picks Classic, the old code runs untouched.
- Skyward never calls `stat('bounceBest')`, never calls `api.over` with a Classic-style score into the Classic best (see tickets below), never writes `api.snap` data with `v == 1`.
- Skyward snap data uses `{v:'sky1', slot}` so a Classic resume and a Skyward resume can never be mistaken for each other. A saved Classic run still resumes into Classic.
- The Classic HUD coin emoji: the request says "replace the coin emoji in the HUD too". That is a 1-token change in the Classic draw line (emoji to a drawn coin). I do it in G1 because it was asked for by name; it does not change physics, score or saves.
- Test `dev-tests/bounce-rpg.js` part 1 plays Classic with a fixed random seed before and after and compares height, score, coins, snap data and the bounceBest stat.

## 2. Files

| file | what |
|---|---|
| bounce-rpg.js | mode picker, save slots, game loop, camera, input (keys, drag, on-screen buttons), HUD, pause menu shell, admin rows |
| bounce-rpg-core.js | RPG rules: XP curve, stats, classes, skills, damage, hearts, tickets: pure functions, no drawing (easy to test) |
| bounce-rpg-world.js | chunk streaming, platform types, nests, balloon stations, map and fog |
| bounce-rpg-zones.js | the 10 zones as data (palette, platforms, enemies, people, music name) |
| bounce-rpg-combat.js | enemies, stomps, abilities, statuses, bosses |
| bounce-rpg-items.js | gear, loot rolls, inventory, crafting, shops |
| bounce-rpg-story.js | chapters, side quests, dialogue with choices, companions, endings |
| bounce-rpg-art.js | hero, enemies, people, platforms in the house style, pre-rendered |
| music-bounce.js | one written track per zone + boss + Puffton |

All are loaded only when Skyward is picked (same lazy script pattern the arcade uses for sugar-siege.js), so Classic and the arcade start-up cost nothing extra. games-more.js is in the main loader already; the new files are NOT added to the loader arrays.

## 3. The hero

Name (P): **Pip** is taken (Old Pip the penguin). Proposals, pick one: **Boing**, **Sprig**, **Hopper Green**. I build with **Sprig** until told otherwise (one constant).
Looks: the same round green hopper with the yellow belly, redrawn in the house style (bold outline, dot eyes, flat line mouth), with hat and cape slots drawn on him.

## 4. RPG numbers (all P)

- Levels 1..50. XP to go from level L to L+1: `40 + 22 x L + 3 x L^2` (level 2 needs 65 XP, level 50 needs about 8,600; total about 150,000).
- Each level: +3 stat points, +1 skill point. Level-up moment: one big free bounce, a chime, the word "Ding." over the hero.
- Stats start at 1 each, max 50 each:
  - BOUNCE: jump height x (1 + 0.006 x BOUNCE), stomp damage = 8 + 2.2 x BOUNCE.
  - AGILITY: air control x (1 + 0.008 x AGILITY), dodge cooldown = 2.2 s - 0.02 x AGILITY (min 1.2 s), dash distance +1% each.
  - HEART: max hearts = 3 + floor(HEART / 3), hard cap 20 (chutes count toward the 20: hearts + chutes never above 20).
  - LUCK: crit chance = 3% + 0.5% x LUCK (cap 30%), crit x 1.75, coin and loot find +1% each.
  - FOCUS: energy max = 50 + 4 x FOCUS, energy regen 4/s + 0.1 x FOCUS.
- Enemy HP at level L: `20 + 9 x L`; contact damage is in hearts: 1 below level 15, 2 below level 35, 3 above; never more than 40% of max hearts (rounded down, minimum 1).
- XP per kill: `6 + 2 x enemyLevel`, halved when the enemy is 6+ levels below you. Quests: 4..10 kills' worth. New place found: 15 x zone number.
- Falling off or 0 hearts: back to the last nest, lose 5% of carried coins (max 200), keep every item.
- Classes: Stomper (stomp x 1.3, +2 hearts), Skydancer (combo window +50%, dodge has 2 charges), Windcaller (ranged gust, flyers take x 1.5), Tinkerer (gadgets, drone). Change class at the hall for 500 coins x times changed (cap 5,000).
- Skill trees: 20 skills per class in 3 branches (7 + 7 + 6); respec costs 200 coins x level / 10.
- Gear: slots hat, cape, boots, belly charm, trinket x 2. Rarities Common / Uncommon / Rare / Epic / Legendary = 1 / 2 / 3 / 4 / 4 stat lines, roll ranges scale with item level; upgrades +1..+10 each +6% to rolled stats. These rarities are Skyward-only words and never touch arcade prize rarities.
- Tickets (in line with The Great Balance: no farming):
  - Skyward pays through the same `api.over(score)` path so the normal formula, difficulty multipliers and caps apply.
  - Session score = XP earned this session / 2, capped at 3,000 (the game's own target, so performance tops out at 1.0, not 2.5).
  - Paid only when a session ends at a nest ("Rest and bank"), at most once per 10 minutes of real play, and a daily Skyward cap of 6 payouts. Classic keeps its own rules untouched.
  - Admin play pays nothing (the arcade already does that).

## 5. The world (sketch)

World units: 1 screen = 480 wide x 560 high; "metres" = pixels / 10 as in Classic. The world is 24 screens wide (11,520 px) and about 9,000 m tall, in chunks of 480 x 560, only the 9 around the camera live.

```
 m      zone (recommended level)            width   notes
9000  10 Beyond the Moon (teaser)            4 scr   a door that does not open yet
8000   9 The Moon (44-50)                    24 scr  low gravity, moon base, the Moon Keeper
6800   8 The Starfall Belt (38-44)           20 scr  ride falling stars, the Star Eater
5600   7 Aurora Fields (32-38)               24 scr  night only platforms, the Aurora Moth Queen
4500   6 The Kite Kingdom (26-32)            24 scr  second town, castle, the Tangled Champion
3500   5 Thunder Peaks (20-26)               20 scr  telegraphed lightning, the Thunderhead
2500   4 Rainbow Rapids (14-20)              22 scr  slides, conveyors, the Rainbow Serpent
1500   3 Windy Heights (8-14)                20 scr  gusts with wind lines, the Gust Giant
 700   2 Puffton, the Cloud Village (hub)    10 scr  shops, class hall, workshop, inn, your nest
   0   1 Treetop Meadows (1-8)               16 scr  the start, the Big Crow
```

Each zone: 1 dungeon (hand-made rooms), 1 boss, 1 balloon station, 3-5 nests, 6 side quests, 4 secrets. Movement unlocks in order: Double Jump (Big Crow), Umbrella Glide (Windy Heights dungeon), Ground Pound (Gust Giant), Wall Bounce (Rainbow dungeon), Air Dash (Rainbow Serpent), Balloon Grapple (Kite Kingdom), Moon Hop (Star Eater).

Controls: left/right = arrows or A D or drag; jump-related abilities: Space = dodge/dash, J K L = abilities 1 2 3, E = talk, M = map, Esc/P = pause. Touch: drag to steer, three round buttons bottom right, one bottom left (dodge), tap a person to talk. No typed text anywhere.

## 6. Story: "The Last Kite" (outline, P)

Tone: funny and deadpan with real sad moments, never gory.

1. **Treetop Meadows.** Every kite in the meadow snaps its string on the same morning and drifts up. Sprig's own kite, the one his nest-mate left him, goes with them. The Big Crow has been collecting the fallen strings and will not say why.
2. **Puffton.** The village is tied to its neighbours by kite string. The strings are fraying. The mayor (a cloud in a hat) hires you because you are "the only one who goes up on purpose". Pick a class.
3. **Windy Heights.** The wind has started blowing only upward. The Gust Giant is holding an island down with both hands and is very tired. Beating him means helping him let go safely.
4. **Rainbow Rapids.** The Rainbow Serpent is hoarding colour because she thinks the sky is ending. CHOICE: make her share it, or let her keep one colour (changes Puffton's look and a later price).
5. **Thunder Peaks.** A retired lightning bolt tells you the pull comes from the Moon, and that it started the night the last kite-maker stopped making kites.
6. **The Kite Kingdom.** The Kite King is a kite who has never been flown. His champion is every lost string, tangled into one knight. CHOICE: cut the champion loose (the strings go home) or tie him to the King (the Kingdom holds together a little longer).
7. **Aurora Fields.** The Moth Queen keeps the lights on so the lost kites can find a way back. She is nearly out of light. CHOICE: give her your lantern (you lose a trinket slot's worth of power for a chapter) or not.
8. **The Starfall Belt.** The Star Eater is eating the stars the kites steer by. He is not evil; he is hungry and nobody told him.
9. **The Moon.** The Moon Keeper is the last kite-maker. She went up to fetch one kite that got away, long ago, and could not get down. She has been pulling strings toward her ever since, one at a time, hoping one of them is a way home. She does not know it is tearing the sky apart.
10. **The Last Kite.** Sprig's own kite is the one she went up to fetch.

Endings (decided by the three CHOICES and by how many companion quests you finished):
- **A. Everyone comes down.** (2+ kind choices, 3+ companion quests.) You fly her home on the last kite. The sky is retied. Sad and warm.
- **B. She stays.** (Mixed.) She lets go of the strings and stays on the Moon to keep the light on. The kites come home without her. Sprig visits.
- **C. The long string.** (Mostly hard choices.) The islands hold only because the Kite King's knot holds them. Nobody is lost, nothing is fixed. An open, quiet ending.
- **D. (secret) Sprig stays too.** (All companion quests, gave the lantern, and you choose it at the end.) He keeps the Moon Keeper company and sends kites down with letters. The epilogue is his companions reading them.

Epilogue: one card per companion and one for Puffton, changed by the choices.

Companions (party of 2 from 6): Grumble? NO: that name is a Snow Kingdom boss. Names (P): **Corvus** the crow (after you beat him), **Tassel** the kite, **Crumb**? taken in the Kingdom; **Dollop** the cloud-baker, **Old Flash** the retired lightning bolt, **Mote** the moth, **Bolt-7** the Moon robot.

## 7. Bosses and the boss rules

Every boss: telegraph >= 0.6 s on every attack, a safe gap in every pattern, a 2 s breather after each pattern, at most 14 projectiles alive (10 in low effects), every phase a different pattern with its own stagger, +15% damage for 4 s when you stagger it with a different move than last time (variety bonus), and no hit above 40% of max hearts.

| boss | phases (stagger) |
|---|---|
| The Big Crow | swoops (stomp his head) / drops string nets (bounce a net back up) |
| The Gust Giant | pushes gusts (stomp his hands) / inhales (ground-pound the cloud under him) / claps (dodge through, stomp head) |
| The Rainbow Serpent | colour lanes (stomp the matching segment) / dives through slides (wall-bounce onto her back) / coils (air-dash out, stomp the knot) |
| The Thunderhead | telegraphed bolts (lead a bolt onto him) / rain (stomp the dark core) / static rings (wind-reflect or pound) |
| The Tangled Champion | string lashes (stomp the hilt) / pulls platforms (cut 3 knots) / unravels (grapple the loose end) |
| The Aurora Moth Queen | light and dark platforms (stomp when she lands) / dust (glide above it) / mirror moths (hit the real one) |
| The Star Eater | bites (feed him a falling star) / spits shards (reflect) / dark sky (ride a star into him) |
| The Moon Keeper (final) | 5 phases: strings, kites, low gravity, the pull, the last kite (the last phase cannot hurt you: you only have to climb to her) |

## 8. Needs database rules (PREPARE ONLY, stays off)

Skyward leaderboards (highest Sky Tower floor, fastest story, highest level) need new Firestore rules. I write the rules text into the repo for the helper chat to review and leave the boards switched off until Jonah says they are published. Nothing in Firebase is touched. Everything else in Skyward lives in the normal profile save (`api.setGdata`) and needs no rule change.

## 9. Save layout

`gdata.bounce.sky = {v:1, cur:slot, slots:[{name, lvl, xp, st:{b,a,h,l,f}, pts, cls, sk:{}, gear:{}, inv:[], coins, feathers, party:[], comp:{}, q:{}, ch:{}, pos:{x,y,nest}, moves:{}, seen:{}, tix:{day,n}, t}, x3]}`
- Written at every nest, every level-up, every quest step, and on pause/leave; `api.flush()` on leave.
- Old data is only ever migrated forward (v bumps add fields); nothing is deleted.

## 10. Parts (queue G1..G9)

G1 is split: G1a mode picker + lazy load + Classic-unchanged test + Classic coin icon; G1b engine (chunks, camera both ways, nests, slots, save); G1c RPG core + hero art + level-up + HUD.
G2..G9 as listed in OVERNIGHT-QUEUE.md; each will be split the same way when reached.

## 11. Open questions (asked in MORNING-REPORT, NOT waited on)

107 hero name; 108 ticket cap numbers; 109 story and endings OK?; 110 companion names; 111 is replacing the Classic HUD coin emoji with a drawn coin OK (it is the only visible Classic change).
