// Wilderland Arcade · SUGAR SIEGE pictures (sugar-img.js, 37f). Jonah, Dec 18: his own art (made with ChatGPT) goes into the game, starting with the
// Radish Rogue's ANIMATION SET (idle, walk, attack, special, hurt, defeat: 38 frames). LOOK ONLY: no health, speed, damage or rule is touched.
// A picture is fetched the first time something asks for it (the boss of a level when that level starts), never before the game opens, and nothing
// ever waits for it: until it has arrived, and for ever if it never does, sugar-siege.js draws the old code body. Kept by dev-tests/sugar-img.js.
//   SS.img(key)                      a loaded picture or null (asking starts the fetch)
//   SS.img.boss(g, B, x, y, r, t)    draws boss B's current frame and returns true, or returns false (no sheet, not loaded): the caller draws by code
//   SS.img.fall(B)                   an entry for the fx list that plays the boss's defeat frames where it fell (or null)
//   SS.img.drawFall(g, f)            draws that entry
// SHEETS: one atlas per animated character, cells left to right then down. cell = cell size in the file; body = the share of a cell's height the
// standing figure fills (so it is drawn TALL x radius tall); ax / ay = where the feet are in a cell; anims = [first cell, frames,
// frames a second, loops]. The sprites face the player, so they are NEVER rotated: the figure is mirrored when it walks left, that is all.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {};
const SHEETS = {'boss-radish':{f:'art/sugar/boss-radish.webp', cell:128, cols:8, body:105/128, ax:.5, ay:.9375,
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}}};
const got = {}, failed = {}, st = new WeakMap();   // st: per-boss animation state, kept OFF the boss object (snapshots and saves copy that object)
const img = key => { const S = SHEETS[key]; if (!S) return null; if (got[key]) return got[key] === 1 ? null : got[key]; if (failed[key] && Date.now() - failed[key] < 20000) return null;
  got[key] = 1; const im = new Image(); im.onload = () => { got[key] = im.naturalWidth ? im : (failed[key] = Date.now(), 0); }; im.onerror = () => { got[key] = 0; failed[key] = Date.now(); };   /* a failed fetch is tried again after 20 s */
  im.src = S.f + '?v=' + (window.WL_BUILD || ''); return null; };
const cellOf = (S, a, n) => { const A = S.anims[a], i = A[0] + Math.max(0, Math.min(A[1] - 1, n)); return [(i % S.cols)*S.cell, Math.floor(i/S.cols)*S.cell]; };
const put = (g, im, S, a, n, x, feet, r, flip) => { const [sx, sy] = cellOf(S, a, n), d = r*TALL/S.body; g.save(); g.translate(x, feet); if (flip) g.scale(-1, 1); g.drawImage(im, sx, sy, S.cell, S.cell, -d*S.ax, -d*S.ay, d, d); g.restore(); };
const TALL = 3, FEET = .6;   // the figure stands 3 radii tall (the brief said about 2.6; the old code radish was 2.9 with its leaves, and at 2.6 the boss looked small);   // the feet stand this many radii under the boss's y, on its shadow
img.boss = (g, B, x, y, r, t) => { const key = 'boss-' + B.bk, S = SHEETS[key]; if (!S) return false; const im = img(key); if (!im) return false;
  let q = st.get(B); if (!q) st.set(B, q = {x, y, still:0, t, flip:0, hurt:-9, hurtCd:-9});
  const dt = Math.max(0, Math.min(.1, t - q.t)), dx = x - q.x, moved = Math.abs(dx) + Math.abs(y - q.y) > .01; q.t = t; q.still = moved ? 0 : q.still + dt; if (Math.abs(dx) > .05) q.flip = dx < 0 ? 1 : 0; q.x = x; q.y = y;
  if (B.flash > 0 && t > q.hurtCd) { q.hurt = t; q.hurtCd = t + 3; }   /* towers hit many times a second: flinch at most once every 3 s, or it would never walk */
  let a = 'walk', n; const T2 = B.tell, A = S.anims;
  if (T2) { a = T2.z ? 'special' : 'attack'; const max = T2.max || (T2.k == 'dash' ? .9 : 1.1); n = Math.floor((1 - Math.max(0, T2.t)/max)*A[a][1]); }   /* the wind-up plays once across the red warning and ends as the hit lands */
  else if (t - q.hurt < A.hurt[1]/A.hurt[2]) { a = 'hurt'; n = Math.floor((t - q.hurt)*A.hurt[2]); }
  else if (B.freeze > 0 || B.root > 0 || q.still > .3) { a = 'idle'; n = Math.floor(t*A.idle[2]) % A.idle[1]; }
  else n = Math.floor(t*A.walk[2]) % A.walk[1];
  put(g, im, S, a, n, x, y + r*FEET, r, q.flip); img.last = {key, a, n:Math.max(0, Math.min(A[a][1] - 1, n)), flip:q.flip}; return true; };
img.fall = B => { const key = 'boss-' + B.bk, S = SHEETS[key]; if (!S || !img(key)) return null; const q = st.get(B), A = S.anims.defeat; return {x:B.x, y:B.y, r:B.r, spr:key, flip:q ? q.flip : 0, t:A[1]/A[2] + .7, t0:A[1]/A[2] + .7}; };
img.drawFall = (g, f) => { const S = SHEETS[f.spr], im = S && img(f.spr); if (!im) return; const A = S.anims.defeat; g.save(); g.globalAlpha = Math.max(0, Math.min(1, f.t*2)); put(g, im, S, 'defeat', Math.floor((f.t0 - f.t)*A[2]), f.x, f.y + f.r*FEET, f.r, f.flip); g.restore(); };
img.has = key => !!SHEETS[key]; img.SHEETS = SHEETS; img.state = () => Object.keys(SHEETS).reduce((o, k) => { o[k] = got[k] === 1 ? 'loading' : got[k] ? 'loaded' : failed[k] ? 'failed' : 'not asked'; return o; }, {});
SS.img = img;
})();
