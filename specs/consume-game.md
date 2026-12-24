# THE CONSUME GAME (consume.js), a Developed Game

Jonah: an idle 3D game "sucking treasure out of vaults" (idle / upgrade, 3D like Dogmageddon, lasers + alarms and guard robots, hose and vacuum
upgrades). Dec 20, 2026: "developed and call it The Consume Game" (the working name was Vault Vac). The plan: 5 vaults, away earnings up to 8 h,
first playable with one vault.

## Done
- 38o FIRST PLAYABLE: The Copper Vault. A card in the Developed Games zone (opens with a tap), its own overlay, its own save gdata.consume, no tickets.
  Hold on the floor (or Space) to suck; treasure flies up the hose into the tank; Empty tank (or E) turns it into loot. Laser alarm and guard robot only
  pause the hose, never while a card is open, never while away. Six upgrades. Auto-Vac earns while away (8 h at most, a card on return).

## Numbers (ALL FIRST GUESSES, 38o)
- Treasure: coin 1 loot (70% of pieces), gem 5 (22%), gold bar 12 (8%). At most 70 pieces (40 low-detail). Refill 1.2 to 3.7 pieces a second (faster when emptier).
- Reach 1.3 + 0.22 x Suction level m; pull speed 2.2 + 0.5 x level. Hose: 3 + 1.5 x Wider Hose level pieces a second. Tank: 40 x 1.5^level.
- Auto-Vac: 0.5 x L x 1.25^(L-1) loot a second (L 1 = 0.5, L 10 = about 37). From L 1 it also empties a full tank.
- Laser sweeps the floor every 9 s; alarm pause 4 s x 0.82^Muffler level. Robot notices within 1.6 - 0.08 x Disguise level m (at least 0.7);
  pause 3 s x 0.82^level. 1.5 s of calm after each pause.
- Prices: base x 1.7^level, levels 0-10. Bases: Suction 15, Wider Hose 20, Bigger Tank 25, Auto-Vac 40, Muffler 30, Disguise 30.

## Done: 39g THE FOUR NEW VAULTS + Jonah's art (all numbers first guesses)
- Drill in with loot, in order; loot and upgrades stay; Vaults card (V) moves between open vaults (the tank is emptied into loot first).
| vault | door | worth | new treasure (before the mult) | hazards | new upgrade (base price) |
|---|---|---|---|---|---|
| Copper | free | x1 | - | 1 laser, 1 robot | - |
| Silver | 2,000 | x4 | pearl 25 | 2 lasers, 1 robot | Lucky Finds (800): bars and the special kind +25% weight a level |
| Gold | 25,000 | x15 | crown 30 | 1 laser, 2 robots | Turbo Hose (8,000): flight 0.5 s x 0.88^level, refill +12% a level |
| Crystal | 300,000 | x60 | crystal 35 | 1 laser, 1 robot, camera | Camera Jammer (80,000): spot 1.25 - 0.05 x level m, pause 3.5 s x 0.82^level |
| Star | 4,000,000 | x250 | star shard 40 | 1 laser, 1 robot, camera, 6 plates | Light Feet (1,000,000): plate pause 2.5 s x 0.82^level |
- The special kind has weight 0.06 beside coin 0.70, gem 0.22, bar 0.08. The mult also counts for the tank and the Auto-Vac (the vault you are IN, away too).
- Plates: red 3 s, dark 3 s. Jonah, Dec 21: LASERS cover half of the room only (7 m of 14; the second 5.7 m), swap sides at each end of the sweep, off for a moment while they swap.
- Jonah, Dec 21 ("clicking upgrades makes you invincible"): an open card FREEZES the vault (hazards, pause timers, nozzle, treasure). Only the Auto-Vac goes on. (Replaces "never while a card is open".)
- Save: + open (1-5), vault 0-4, up.luck / turbo / jam / feet. Art: art/consume/*.webp (26 pictures from consume-game-complete-art.zip); XTRA cards may now have `img`.
- BALANCE NOTE: at Auto-Vac level 10 one 8-hour night in Copper pays about 1 million loot, enough for the Silver, Gold and Crystal doors at once.

## Done: 42b 25 VAULTS IN FIVE WORLDS (Jonah, Dec 22-23: "way way way more vault", "25 vaults and prompt for assets"; all numbers first guesses)
- Worlds: Metal (the first five), Deep Sea, Candy, Haunted, Space; five vaults each. The table is WORLDS in consume.js (name, picture, treasure, colours, hazards); scenery is DECO, treasure shapes SH.
- Hazards: Sea whirlpool W (drags the nozzle within 2.6 m, its middle pauses 2.6 s), Candy syrup Y (nozzle speed 9 -> 1.6 m/s, never pauses), Haunted ghosts G (1.25 m/s after the nozzle, 3 s), Space meteors M (red ring 1.7 s before, radius 1.3 m, 2.8 s). Later vaults mix them with lasers, robots, cameras, plates.
- Upgrades, two a world: Heavy Anchor, Treasure Map (+10% worth a level), Slick Nozzle, Sweet Tooth (gems +25%), Ghost Lamp, Ghost Helpers (Auto-Vac +10%), Meteor Shield, Treasure Rain (6 + level special pieces every 48 - 3 x level s). Base price = 1 or 2 minutes of a level 10 Auto-Vac in the vault they open with.
- PACE: worth x3 a vault; door = 2 h (rising by 0.9 h a vault to 19 h) of a level 10 Auto-Vac in the vault before it. Unopened old doors went up: Gold 25,000 -> 60,000, Crystal 300,000 -> 1,500,000, Star 4 M -> 10 M (one maxed night in Copper opened three doors). Open doors stay open. Worked out, not played: two hours of play and 8 h away a day opens vault 25 on about day 27.
- Save: + top (the most vaults ever open), because a tab with the older game cuts `open` to 5.
- ART (42j): all 58 pictures of consume-art-2.zip are in art/consume/ (83 files in all; the test checks that every one is used). World banners: banner() in the Vaults card and the new-world card. His new cabinet picture is title.webp (opening screen, help card), because the floor uses the matching painted covers in art/new/ from his Dec 22 pack.

## Done: 43g VACUUMING PAYS (Jonah, Dec 24: "we need better system cause I barely get any loot from regular vaccum I just wait for auto vac")
- Measured before: level 10 in Silver, a perfect bot by hand 106 loot/s, the Auto-Vac 149. The vault only made about 3.5 pieces a second, so hose levels did nothing. His picks: more treasure, combo, golden rush, big treasures, about 5 times the Auto-Vac, Auto-Vac left as it is.
- Refill: 2.6 + 0.75 x Wider Hose + 0.15 x Suction pieces a second, x (1 + 3% x Turbo Hose), less when the floor is full. Tank base 40 -> 120.
- Combo x1 to x5: +0.1 a second while pieces go in, -1 for a hit, fades 0.4 a second after 3 s without a piece. It multiplies pieces and the chest.
- Golden Rush: after 45 s of real vacuuming, 10 s: hazards gone, refill and hose x1.6, 35% bars, 5% special. A full tank empties itself.
- Big chest: every 40 s of play; hold the nozzle on it for 2.4 s: (100 + 20 x Suction level) coins x combo, straight into loot.
- MEASURED AFTER (dev-tests/consume-pace.js, a clumsy bot that gets hit a lot, combo about 1.7): level 10 Silver 3.2 x the Auto-Vac, Crystal 4.6, Midnight 6.4, Black Hole 7.2; low levels 10 x and more. Holding a combo of 3 or 4 about doubles that.
- The doors were priced on the Auto-Vac alone, so an active player now gets through them roughly twice as fast. Not changed.

## Next (waiting for Jonah)
- Which cabinet picture he wants on the floor; a Clockwork world; a leaderboard; music.
