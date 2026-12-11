// Wilderland Arcade · SUGAR SIEGE maps, layout version 3 (sugar-maps3.js, 31r, stage 4 of specs/sugar-terrain.md).
// The 24 levels keep their version-2 shape (sugar-maps.js: the lake, the ring, the spiral ...) and get the NEW GROUND on their open grass, chosen to
// fit each name (Beetroot Bog gets caramel bog, Peppermint Peaks snow and hills, Toffee Thicket and Last Lollipop the Lollipop Forest ...).
// Only grass is painted, never the keep area, the spawn corners, rivers or bridges, and never candy crystal next to a bridge; genLevel's reach check
// then makes sure every Broccoli Field still has a way in. Runs saved before this keep layout 2 (R.gv), so nothing moves under a run in progress.
// Uses its own random numbers (seeded by level), so spawn points and build spots are drawn the same way as before.
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, M3 = SS.maps3 = {};
  const G = 0, BRG = 3, GROVE = 8, BOG = 9, SNOW = 10, HILL = 11, CHOC = 12, SAND = 13, BRAM = 14, CRYS = 15;
  // per level: [kind, how many blobs, size] ... ; 'forest' = groves (count, width, height); 'stream' = chocolate streams
  const PLAN = {
    1:[[HILL, 4, 1], [SAND, 1, 1]], 2:[['stream', 1], [GROVE, 2, 1]], 3:[[HILL, 6, 1], [BRAM, 2, 1]], 4:[[BOG, 3, 1], [HILL, 3, 1]],
    5:[[BRAM, 4, 1], ['stream', 1]], 6:[[CRYS, 4, 1], [HILL, 4, 1]], 7:[[SAND, 5, 2], [SNOW, 2, 1]], 8:[['stream', 2], [BOG, 3, 1]],
    9:[[BOG, 7, 2], [BRAM, 3, 1]], 10:[[SNOW, 6, 2], [BOG, 2, 1]], 11:[['forest', 3, 9, 6], [BRAM, 2, 1]], 12:[[CRYS, 5, 1], [BRAM, 3, 1]],
    13:[[SNOW, 6, 2], [HILL, 5, 1]], 14:[[SAND, 6, 1], [HILL, 4, 1]], 15:[['forest', 2, 9, 7], [BOG, 3, 1]], 16:[[BOG, 5, 1], [CRYS, 5, 1]],
    17:[[CRYS, 9, 1], [SAND, 2, 1]], 18:[['forest', 2, 8, 6], [SAND, 3, 1]], 19:[['stream', 2], [HILL, 5, 1]], 20:[[SNOW, 7, 2], [HILL, 4, 1], [CRYS, 3, 1]],
    21:[[BRAM, 6, 1], [CRYS, 4, 1]], 22:[[HILL, 4, 1], [SAND, 3, 1], [BOG, 3, 1]], 23:[['forest', 4, 10, 8], [HILL, 2, 1]], 25:[['forest', 7, 13, 10], [BRAM, 3, 1], [HILL, 3, 1]], 24:[[HILL, 3, 1], [BOG, 2, 1], [SNOW, 2, 1], [SAND, 2, 1], [CRYS, 2, 1]]};
  const rng = seed => { let s = (seed % 2147483646) + 1; return () => (s = (s*16807) % 2147483647)/2147483647; };
  M3.PLAN = PLAN;
  M3.paint = (n, ctx, out) => { const {set, at, W, H, KX, KY} = ctx, R = rng(n*31337 + 7), plan = PLAN[n]; if (!plan) return;
    const bridges = (out && out.bridges) || [], nearBridge = (x, y) => { for (const b of bridges) { const w = b.w || 1, bx1 = b.x + (b.dir == 'h' ? w - 1 : 0), by1 = b.y + (b.dir == 'h' ? 0 : w - 1);   /* {x, y, w (length), dir 'h' | 'v'} as in sugar-maps.js */ if (x >= b.x - 2 && x <= bx1 + 2 && y >= b.y - 2 && y <= by1 + 2) return true; } for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (at(x + dx, y + dy) == BRG) return true; return false; };
    const okAt = (x, y, v) => x >= 9 && x < W - 3 && y >= 1 && y < H - 1 && at(x, y) == G && !(Math.abs(x - KX) <= 6 && Math.abs(y - KY) <= 5) && !(v == CRYS && nearBridge(x, y));
    const put = (x, y, v) => { if (okAt(x, y, v)) set(x, y, v); };
    const blob = (v, r) => { const cx = 9 + Math.floor(R()*(W - 13)), cy = 1 + Math.floor(R()*(H - 2)); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx)*(x - cx) + (y - cy)*(y - cy) <= r*r + R()*1.5) put(x, y, v); };
    for (const step of plan) { const [k, a, b, c] = step;
      if (k == 'stream') { for (let s = 0; s < a; s++) { let x = 12 + Math.floor(R()*(W - 18)); const y0 = R() < .5 ? 0 : Math.floor(H/2), y1 = y0 == 0 ? Math.floor(H*.55) : H - 1; for (let y = y0; y <= y1; y++) { if (R() < .3) x = Math.max(10, Math.min(W - 4, x + (R() < .5 ? -1 : 1))); put(x, y, CHOC); } } }
      else if (k == 'forest') { if (!SS.forest) continue; for (let f = 0; f < a; f++) { const w = b, h = c, x0 = 10 + Math.floor(R()*Math.max(1, W - 14 - w)), y0 = 1 + Math.floor(R()*Math.max(1, H - 2 - h));
          // a grove only over grass (paint it through a filter so rivers, rocks and bridges stay)
          const ctx2 = {set:(x, y, v) => { if (okAt(x, y, v) || (at(x, y) == GROVE && v != GROVE)) set(x, y, v); }, at:(x, y) => at(x, y) == G || at(x, y) == GROVE ? G : -1}; SS.forest.grove(ctx2, x0, y0, x0 + w - 1, y0 + h - 1, n*977 + f*131, {paths:2, dens:.38}); } }
      else for (let i = 0; i < a; i++) blob(k, b); } };
})();
