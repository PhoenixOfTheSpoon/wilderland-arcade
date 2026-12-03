# Rebirths to 1000 and the MASSIVE milestone (build 24n)

## Cost (prizes2.js W.rebirthNeed)
- Rebirth 0-97: 1e7 x 1000^n (unchanged). 98-250: 1e300 (unchanged). 251+: 1e300 x 10^((n-250) x 0.0093), so 500 ~ 2.1e302, 1000 ~ 9.4e306. Capped at 1e307. Never Infinity.
- live-events.js still wraps it (half price during a Rebirth event).

## Rebirth Road (rebirth-road.js)
- R.miles always includes 1000. R.size(1000) = 'massive' (100 and every 100 from 300 stay 'huge').
- T[1000] = access, title "Thousandfold", theme prism1000 (Prism Floor 8), mult x25, keep +5, quick +1.
- R.access(P) = the 1000 reward is reached. Catch-up for old saves is the normal R.pending / R.claimAll path (one celebration, nothing reset).
- massive(): its own celebration (.wlr-massive, .wlr-massive-bg, .wlr-m-ring, .wlr-m-num). Respects prefers-reduced-motion and the Rebirth notifications setting (rbPopOff).

## Access (rebirth-1000.js, in CORE after goals.js)
- window.Arcade.allAccess() = WLR.access(live profile). The shell sets Arcade._rbP.
- Gates that OR it in (access only, never a saved story step):
  - snow-world.js: shrine gate, castle gate, spirit veil (tile passability only, plus the "gate is sealed" message), the Expedition Gate.
  - snow-saga.js: unlocked(id) (every land).
  - snow-lit.js: canUnlock (the Burning Winter starts at chapter 1).
  - snow-unmapped.js: unlocked() (starts at the first step).
  - snow-thronecut.js: A.snowThroneCut.open.
  - snow-castle-inside.js: the sealed door to the Long Stair (no errand marked done) + A.rb1000Lift (rebirth-1000.js): "The old lift" in the Long Stair, one stop per deeper layer that exists, down to the Lowest Stair (vkdoor). The lift is a jump, so it does not count as walking the stairs for the Long Carry.
- Player text never names a hidden place.

## Tests
dev-tests/rebirth-1000.js, dev-tests/rebirth-open-game.js (24m), dev-tests/chimney-climb.js.
