# THE WARM BELOW (build 23f)

The chapter behind the sealed door at the bottom of the Underground. SECRET: What's New says only "Something knocked back." Nothing appears in help, the guide, Progress or achievements, and nothing is visible before the player reaches the Lowest Stair. The `W.wb` save is not even created until then. The Keeper snowball family only joins the Arsenal for players who have been there.

## Files

New files only. Load order (GAMES list, after snow-dealer-table.js): data, art, rooms, scenes, ui, key, the main file, boss.

| File | What it does |
|---|---|
| snow-below-data.js | Every word of the chapter (the note, five acts, the epilogue, the Dealer, the niche), the districts, the Keeper ball rows, recipes, rounds, drawings, thimbles, decor, `PAY` |
| snow-below-art.js | Keepers and Tansy, the generated six-sided flake, the jar, the kettle, the hearth, houses, grey frost, chill-mites, the Stillness (drawn into being), portraits |
| snow-below-rooms.js | The hearth cavern, the six districts and the house. The still picture is painted once into the engine's room cache; cold or restored is a live overlay |
| snow-below-scenes.js | Cutscene pictures (pose to pose, holds, DOF blur on the far and near layers, none in Reduce motion) |
| snow-below-ui.js | One overlay at a time: cutscenes, the flake catch, six district puzzles (each has a short version for the rounds), the push-back fight, the Snowflake Designer, the Chimney Climb, cooking. Takes keys and taps on the game canvas while open. Esc is never taken, and the player can't be hurt |
| snow-below-key.js | The Long Carry and the world side: the jar spot on Storm Peak, melt/cracks/walk, the HUD, grey-frost patches, your own falling flake, the trail and apron |
| snow-below.js | Rooms, acts, stations, the seventh niche, rounds, kitchen, Foundry, house, wardrobe, book, boards, music, admin |
| snow-below-boss.js | The Stillness as a hidden one-floor raid on the raid engine (like the Dealer's Table), plus its own floor theme and Great Balance entry |

### Hooks (no edits to other chats' files)

- `A.snowUnderVault.place` is wrapped: the vault's rooms go in first, then the chapter's rooms. It also wraps the door, the box, the six gallery things, the empty niche, the Dealer and the throne-room kettle.
- `A.snowDealer.tick` and `.draw` are wrapped (`A.snowBelowHooks`), and so is `A.snowDealer.onWin` (the boss win).
- `A.snowFestival.things` is wrapped for the Storm Peak jar spot.
- `A.snowArsenal` is wrapped to add the Keeper family when it is allowed.
- One line in games-more3.js adds the admin rows.

The vault file's header still says the door never opens. Editing that file was refused (it belongs to the other chat), so this note stands in for it.

## The key: the Long Carry

1. Look at the door 4 times. The extra line plays and Tansy's note slides under the door.
2. The box in the Round Treasury now holds the cold jar.
3. Go to Storm Peak during a heavy snowfall (heavy 95 s out of every 150 s) and use "Hold up the jar". Only one flake is perfect, and each one is a new pattern. Cork the jar while the perfect flake is in its mouth.
4. Carry it down. Melt per second (100 = melted):
   - +3 at Camp Cocoa
   - +8 × the fire/Lit heat (`W.fx.heat`)
   - warm rooms: Boiler 4.2, Cocoa Cellar 3, Laundry 2, Banquet 1.6, the Market 1.2–1.5, the Den 1.2, Throne 1
   - other buildings +1.5
   - open snow −0.8, Cold Store −3
   - teammates within 110 px: ×0.6 (two or more: ×0.45)
   - each crack: ×(1 + 0.15 per crack)
   - Long-Carry Broth: ×0.5
   - a hit: +1 crack (max 6) and +6 melt
5. Fast travel between the Kingdom's waystones is allowed. Inside the Underground, any jump between rooms that aren't neighbours wipes the walk.
6. The door opens only when the flake has been through Camp Cocoa AND every room from the Den down to the Lowest Stair was walked in one go. If it melts, only the flake is lost. Everything saves and survives a reload.

## Story

Tansy is the Last Keeper (she).

- **Act I:** the opening, then cocoa, then the truth (the Keepers make the snow, and the crowns were for the job).
- **Act II:** the districts unlock one at a time. Each one goes: look → chill-mites → puzzle → restored (pay, a recipe, and its Keepers come home).
- **Act III:** the Stillness. Grey frost appears at 9 places in the Kingdom. Push it back in all six districts.
- **Act IV:** carry the six kept things from the gallery to their districts. The descriptions stay word for word, and the test checks them against the vault file. Each one gives a help in the fight.
- **Act V:** the fight, then snow everywhere and the grey frost is gone. Tansy sits down.
- **Epilogue:** Bau Bau ("...I have ruled here for years.", the cocoa), Mau Mau ("SHIELD BELLY!"), the Guy's last line (no reveal), and the Dealer's reaction in the Den. He stays a mystery unless Jonah picks an option.
- **The seventh niche:** choose from the jar, up to 3 titles, the snowball in hand, an equipped gear piece, your own flake, or Mau Mau's fur. A copy is kept and nothing is taken.

## The Stillness

8 phases, each with its own stagger:

1. braziers
2. bells (dark)
3. orbs
4. runes
5. charge
6. interrupt + safe circles (dark)
7. rods
8. shield adds + interrupt

The raid engine handles telegraphs, the projectile cap, breathers, the 40% cap, knockout, Fury and Threat. The fight length is `A.SB.fight.sec.still = 960` (new; no existing number changed). The highest phase reached is saved (`W.wb.ph`), and leaving or reloading starts again at that phase. Music: The Long Quiet (sparse) in phases 1–7, then The Kettle Waltz returns for phase 8.

**Sim** (dev-tests/stillness-sim.js; max PURE, perfect dodging, 1.6 throws/s):

| Threat | Damage time | Plus puzzles, breathers and casts |
|---|---|---|
| Calm | 4.4 min | about 2 min |
| Threat 14 (matching the gear) | 17.0 min | about 2 min |
| Top tier | 17.5 min | about 2 min |

**Rematch:** pays once a day; board `wbStillness`.

## Rewards (proposed; all in `PAY`)

| What | Frost Crystals | Shady Chips | Snowflakes | Also |
|---|---|---|---|---|
| Act I | 2,000 | 50 | | |
| Each district | 1,500 | 40 | 8,000 | |
| Act III | 4,000 | 100 | | |
| Each kept thing returned | 500 | | | |
| Act IV | 2,500 | 60 | | |
| The Stillness (first win) | 15,000 | 400 | 50,000 | title Keeper of the Warm Below, apron, kettle-steam trail, throne-room kettle |
| Rematch (once a day) | 2,000 | 50 | | |
| The seventh niche | 2,000 | | | title The Seventh Keeper |
| Each round job | 300 | | 2,000 | a material |
| Chimney Climb (daily) | 500 | | 3,000 | |
| Your own flake | | | 150 | up to 10 a day |
| All drawings | 1,500 | | | |
| All thimbles | 1,500 | | | |

Opening the door also gives the title Long Carrier. Keeper balls cost 3,000–8,000 Frost Crystals plus materials. House decor costs 1,500–5,000 Frost Crystals. No new gear grade and no real money.

## After the story

- **Snowflake Designer** (one wedge, mirrored, local only). Your flake falls in your Kingdom every 2.5–4.5 min; catch it.
- **Foundry:** 10 Keeper types, balanced like the other families.
- **Kettle Kitchen:** 8 recipes. A dish lasts 30 min and only affects this chapter's own activities.
- **Keeper's Rounds:** 3 jobs a day. Missing days loses nothing.
- **Chimney Climb:** fixed ledges, board `wbChimney`.
- **Collections:** 12 drawings, 10 thimbles.
- **Your Keeper house and wardrobe.**

## Admin and tests

**Admin** (Snow Kingdom only):

- give a flake
- skip the carry
- open the door
- jump to an act
- restore a district
- return a kept thing
- start the Stillness at any phase
- toggle the grey frost
- unlock the Designer and the Foundry
- niche test (nothing saved)
- go to the hearth

**Tests:**

- dev-tests/warm-below.js: 31 checks
- dev-tests/stillness-sim.js
- screenshots: dev-tests/art/below-*.png
