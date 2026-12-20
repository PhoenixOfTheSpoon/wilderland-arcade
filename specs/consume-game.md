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

## Next (waiting for Jonah)
- Vaults 2 to 5 (names, look, hazards), what unlocks them, whether loot carries over; a leaderboard; music.
