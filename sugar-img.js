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
// frames a second, loops]. A sheet WITHOUT turn (the radish) faces the player and is NEVER rotated (it would lie on its side): it is mirrored
// when it walks left. A sheet WITH turn (the cauliflower, drawn from above) is rotated to face the way it walks: see below.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {};
const SHEETS = {   // 37j: the Radish Rogue's first set faced the player (no turn: cell 128, body 105/128, ax .5, ay .9375); Jonah replaced it the same day with a set drawn from above
  'boss-radish':{f:'art/sugar/boss-radish.webp', cell:128, cols:8, turn:1, wide:2.4, body:78/128, ax:.5, ay:.5, up:.35,
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37g TURNING SHEETS (Jonah, Dec 18: "make sure it turns"): turn:1 = drawn from above, walking DOWN the picture, anchored at its middle. The whole
  // figure is rotated to face the way it walks (it swings round at TURN radians a second, so a corner of the road is a quick turn, not a snap);
  // wide = how many radii across it is drawn; body = the share of a cell's WIDTH the figure fills; up = how far above the boss's y its middle sits.
  // on = which animation a warning plays, by the warning's kind ('z' = the red-circle extra attack); default: z special, everything else attack.
  'boss-cauli':{f:'art/sugar/boss-cauli.webp', cell:128, cols:8, turn:1, wide:2.7, body:98/128, ax:.5, ay:.5, up:.35, on:{pound:'special', z:'attack'},
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 8, 1], attack:[12, 8, 10, 0], special:[20, 8, 10, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37h the Beetroot Baron: its puddle warning plays ATTACK (it tips its goblet), its Beet Juice Wave (red circles) plays SPECIAL (the pink wave): the defaults
  'boss-beet':{f:'art/sugar/boss-beet.webp', cell:128, cols:8, turn:1, wide:2.5, body:84/128, ax:.5, ay:.5, up:.35,
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37i the Eggplant Warlock: its warp warning plays SPECIAL (the staff raised, purple swirl), its Hex Mark (red circles) plays ATTACK (the orb thrust forward)
  'boss-eggplant':{f:'art/sugar/boss-eggplant.webp', cell:128, cols:8, turn:1, wide:2.5, body:79/128, ax:.5, ay:.5, up:.35, on:{warp:'special', z:'attack'},
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37j the Pumpkin Juggernaut: its roll warning plays SPECIAL (it crouches to charge), its Seed Spit (red circles) plays ATTACK (the stomp)
  'boss-pumpkin':{f:'art/sugar/boss-pumpkin.webp', cell:128, cols:8, turn:1, wide:2.7, body:100/128, ax:.5, ay:.5, up:.35, on:{roll:'special', z:'attack'},
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 8, 1], attack:[12, 8, 10, 0], special:[20, 8, 10, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37k the Cabbage Queen: her Leaf Storm (red circles) plays SPECIAL (leaves and stars), the default; calling her Kale guards has no warning, so no animation
  'boss-cabbage':{f:'art/sugar/boss-cabbage.webp', cell:128, cols:8, turn:1, wide:2.6, body:87/128, ax:.5, ay:.5, up:.35,
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37l the Artichoke Knight: its dash warning plays ATTACK (the lance thrust, facing the target), its Thorn Ring (red circles) plays SPECIAL (shield up): the defaults
  'boss-artichoke':{f:'art/sugar/boss-artichoke.webp', cell:128, cols:8, turn:1, wide:2.6, body:86/128, ax:.5, ay:.5, up:.35,
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}},
  // 37m THE BROCCOLI KING: his Royal Decree (red circles) plays SPECIAL (the sceptre's golden ring), any other warning plays ATTACK (the sceptre slam): the defaults
  'boss-king':{f:'art/sugar/boss-king.webp', cell:128, cols:8, turn:1, wide:2.6, body:86/128, ax:.5, ay:.5, up:.35,
  anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]}}};
// 37o MINI-BOSSES (Jonah Dec 18: sugar-mini-bosses-m1-m4.zip and m5-m8.zip, the same six animations each, drawn from above). A mini-boss's key is
// 'boss-' + its k from sugar-minis.js. All eight share one shape: the figure is 86 of 128 px tall and is drawn 2.8 radii long. on = the warning map;
// the default is: its own special attack (red circles) plays SPECIAL, any other warning plays ATTACK.
const MINI_ANIMS = () => ({idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], special:[20, 8, 12, 0], hurt:[28, 4, 10, 0], defeat:[32, 6, 7, 0]});
[['foot', 54], ['celery', 58], ['kale', 56], ['spinach', 60], ['lettuce', 54], ['bomber', 54], ['drill', 60], ['avocado', 60], ['shroom', 52], ['mini', 42], ['carrot', 56] /* 38j: the Carrot Caster's own set */]   /* [k, the figure's longer side in an 80 px cell] */
  .forEach(([k, px]) => { SHEETS['en-' + k] = {f:'art/sugar/en-' + k + '.webp', cell:80, cols:8, turn:1, wide:3.2, body:px/80, ax:.5, ay:.5, up:.6, anims:{idle:[0, 4, 5, 1], walk:[4, 8, 10, 1], attack:[12, 8, 12, 0], hurt:[20, 4, 10, 0], defeat:[24, 6, 7, 0]}}; });
[['pea'], ['corn', {z:'attack'}] /* Kernel Pop: the attack frames drop kernels */, ['onion'], ['leek'] /* dash = the lance thrust */, ['cucumber'], ['potato'], ['mushroom', {warp:'special', z:'attack'}] /* warp = the purple swirl, Spore Burst = the wand */, ['zucchini', {z:'attack'}] /* Barrage = the slingshot */, ['pepper'], ['bean'], ['garlic'], ['turnip'] /* 37o: m9 to m12, all on the default map */, ['parsnip'], ['iceberg'], ['asparagus'], ['chard'] /* 37p: m13 to m16, the last four; EVERY boss and mini-boss now has a sheet */]
  .forEach(([k, on]) => { SHEETS['boss-' + k] = {f:'art/sugar/boss-' + k + '.webp', cell:128, cols:8, turn:1, wide:2.8, body:86/128, ax:.5, ay:.5, up:.35, on, anims:MINI_ANIMS()}; });
const got = {}, failed = {}, st = new WeakMap();   // st: per-boss animation state, kept OFF the boss object (snapshots and saves copy that object)
const img = key => { const S = SHEETS[key]; if (!S) return null; if (got[key]) return got[key] === 1 ? null : got[key]; if (failed[key] && Date.now() - failed[key] < 20000) return null;
  got[key] = 1; const im = new Image(); im.onload = () => { got[key] = im.naturalWidth ? im : (failed[key] = Date.now(), 0); }; im.onerror = () => { got[key] = 0; failed[key] = Date.now(); };   /* a failed fetch is tried again after 20 s */
  im.src = S.f + '?v=' + (window.WL_BUILD || ''); return null; };
const cellOf = (S, a, n) => { const A = S.anims[a], i = A[0] + Math.max(0, Math.min(A[1] - 1, n)); return [(i % S.cols)*S.cell, Math.floor(i/S.cols)*S.cell]; };
const put = (g, im, S, a, n, x, y, r, flip, rot) => { const [sx, sy] = cellOf(S, a, n), d = r*(S.turn ? S.wide : TALL)/S.body; g.save(); g.translate(x, y + (S.turn ? -r*S.up : r*FEET)); if (S.turn) g.rotate(rot || 0); else if (flip) g.scale(-1, 1); g.drawImage(im, sx, sy, S.cell, S.cell, -d*S.ax, -d*S.ay, d, d); g.restore(); };
const TURN = 7, wrap = a => { a = (a + Math.PI) % (Math.PI*2); return (a < 0 ? a + Math.PI*2 : a) - Math.PI; };   // radians a second; wrap keeps an angle between -pi and pi
const TALL = 3, FEET = .6;   // the figure stands 3 radii tall (the brief said about 2.6; the old code radish was 2.9 with its leaves, and at 2.6 the boss looked small);   // the feet stand this many radii under the boss's y, on its shadow
const drawOne = (g, B, key, x, y, r, t) => { const S = SHEETS[key]; if (!S) return false; const im = img(key); if (!im) return false;
  let q = st.get(B); if (!q) st.set(B, q = {x, y, still:0, t, flip:0, hurt:-9, hurtCd:-9, rot:0, want:0});
  const dt = Math.max(0, Math.min(.1, t - q.t)), dx = x - q.x, moved = Math.abs(dx) + Math.abs(y - q.y) > .01; q.t = t; q.still = moved ? 0 : q.still + dt; if (Math.abs(dx) > .05) q.flip = dx < 0 ? 1 : 0; if (moved) q.want = Math.atan2(y - q.y, dx) - Math.PI/2;   /* the picture walks down (+y), so walking down is angle 0 */ q.x = x; q.y = y;
  if (B.flash > 0 && t > q.hurtCd) { q.hurt = t; q.hurtCd = t + 3; }   /* towers hit many times a second: flinch at most once every 3 s, or it would never walk */
  let a = 'walk', n; const T2 = B.tell, A = S.anims;
  if (T2) { a = (S.on && S.on[T2.z ? 'z' : T2.k]) || (T2.z ? 'special' : 'attack'); if (T2.k == 'dash' && T2.x != null) q.want = Math.atan2(T2.y - y, T2.x - x) - Math.PI/2;   /* it faces where it is about to dash */ const max = T2.max || (T2.k == 'dash' ? .9 : 1.1); n = Math.floor((1 - Math.max(0, T2.t)/max)*A[a][1]); }   /* the wind-up plays once across the red warning and ends as the hit lands */
  else if (t - q.hurt < A.hurt[1]/A.hurt[2]) { a = 'hurt'; n = Math.floor((t - q.hurt)*A.hurt[2]); }
  else if (B.freeze > 0 || q.still > .3) {   /* 37j (Jonah, with a picture of the Colossus standing at the keep: "it not be doing anything"): a boss that has stopped is FIGHTING (the keep, a troop, a gate, the hero), and its hit lands when its cd timer reaches 0: the attack frames wind up over the last part of that timer, so the swing lands with the damage; frozen, or between swings: idle */
    const dur = A.attack[1]/A.attack[2], K = SS.X && SS.X.KEEP && SS.X.KEEP(), atK = !!K && Math.hypot(K.x - x, K.y - y) < 75; if (atK) q.want = Math.atan2(K.y - y, K.x - x) - Math.PI/2;   /* at the keep it faces the keep */
    const cd = atK && B.kcd != null ? B.kcd : B.cd;   /* 37m: keep hits run on their own clock (kcd) */
    if (!(B.freeze > 0) && !(B.root > 0) && cd != null && cd < dur) { a = 'attack'; n = Math.floor((1 - Math.max(0, cd)/dur)*A.attack[1]); } else { a = 'idle'; n = Math.floor(t*A.idle[2]) % A.idle[1]; } }
  else if (B.root > 0) { a = 'idle'; n = Math.floor(t*A.idle[2]) % A.idle[1]; }
  else n = Math.floor(t*A.walk[2]) % A.walk[1];
  if (S.turn) { const df = wrap(q.want - q.rot), mx = TURN*dt; q.rot = wrap(q.rot + Math.max(-mx, Math.min(mx, df))); }
  put(g, im, S, a, n, x, y, r, q.flip, q.rot); img.last = {key, a, n:Math.max(0, Math.min(A[a][1] - 1, n)), flip:q.flip, rot:q.rot}; return true; };
img.boss = (g, B, x, y, r, t) => { const okk = drawOne(g, B, 'boss-' + B.bk, x, y, r, t); if (okk) img.lastB = img.last;   /* for tests: the last BOSS frame drawn (img.last is also set by ordinary enemies) */ return okk; };
// 37r ORDINARY ENEMIES (Jonah Dec 18: sugar-regular-enemies-e1-e10.zip; idle, walk, attack, hurt, defeat: no special). key 'en-' + the enemy's k. `src` is the
// real enemy when sugar-siege.js draws a COPY of it (a Floret is drawn as a shrunk copy), so its animation state stays with the real one.
// The Carrot Caster has always been drawn as a Spinach Brute (23t): it uses the spinach sheet.
const EN_AS = {}, enKey = e => 'en-' + (EN_AS[e.k] || e.k);
img.enemy = (g, e, x, y, r, t, src) => drawOne(g, src || e, enKey(e), x, y, r, t);
img.enemies = levelNo => { try { const EN = SS.X && SS.X.EN; Object.keys(EN || {}).forEach(k => { if ((EN[k].from || 0) <= levelNo || k == 'mini') img(enKey({k})); }); } catch (e) {} };   /* asked when a level starts: only the kinds that can come in that level are fetched */
img.fallE = e => fallOf(e, enKey(e));
img.fall = B => fallOf(B, 'boss-' + B.bk);
const fallOf = (B, key) => { const S = SHEETS[key]; if (!S || !img(key)) return null; const q = st.get(B), A = S.anims.defeat; return {x:B.x, y:B.y, r:B.r, spr:key, flip:q ? q.flip : 0, rot:q ? q.rot : 0, t:A[1]/A[2] + .7, t0:A[1]/A[2] + .7}; };
img.drawFall = (g, f) => { const S = SHEETS[f.spr], im = S && img(f.spr); if (!im) return; const A = S.anims.defeat; g.save(); g.globalAlpha = Math.max(0, Math.min(1, f.t*2)); put(g, im, S, 'defeat', Math.floor((f.t0 - f.t)*A[2]), f.x, f.y, f.r, f.flip, f.rot); g.restore(); };
img.has = key => !!SHEETS[key]; img.SHEETS = SHEETS; img.state = () => Object.keys(SHEETS).reduce((o, k) => { o[k] = got[k] === 1 ? 'loading' : got[k] ? 'loaded' : failed[k] ? 'failed' : 'not asked'; return o; }, {});
SS.img = img;
})();
