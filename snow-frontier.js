// Wilderland Arcade · Snow Kingdom · THE ENDLESS FRONTIER, part 2: the world engine (snow-frontier.js)
// The kingdom (280×280 tiles, now called THE HEARTLAND) stays exactly where it is. Around it lies a world about 41× its area:
// 1792×1792 tiles from (-756, -756) to (1036, 1036), split into 8 realms × 6 regions + the World's Edge.
// Nothing about the world is saved: every tile comes from a FIXED SEED, so every player walks the same land. Tiles are made
// in 32×32 chunks only when something near you asks for them, and far chunks are forgotten (LRU). Saves only keep what you
// explored, as one bit per 4×4 tiles per chunk (fully explored chunks shrink to a single bit).
// Loaded before snow-world.js. snow-world calls A.snowFront.init(C) once per visit and asks it for tiles, regions, the minimap
// and the explored map. Raid floors and Saga regions moved out to x ≥ RZ (they used to start right at the kingdom's east edge).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const HN = 280, CS = 32, CW = 56, X0 = 140 - CW*CS/2, X1 = X0 + CW*CS, RZ = 4000, CXH = 140, CYH = 140, EDGE = 740, SEED = 40961;
// ---------- noise (deterministic: same world for everyone) ----------
const hash = (x, y, s) => { let h = (x*374761393 + y*668265263 + (s + SEED)*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = t => t*t*(3 - 2*t);
const vn = (x, y, sc, s) => { const fx = x/sc, fy = y/sc, ix = Math.floor(fx), iy = Math.floor(fy), ax = sm(fx - ix), ay = sm(fy - iy);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s); return a + (b - a)*ax + (c - a)*ay + (a - b - c + d)*ax*ay; };
const fbm = (x, y, sc, s) => vn(x, y, sc, s)*.62 + vn(x, y, sc/2.3, s + 7)*.28 + vn(x, y, sc/5.1, s + 13)*.1;
// ---------- realms (clockwise from the north) ----------
// like = the existing scenery set the realm's trees and ground decorations borrow until Part 4 gives every realm its own art
const RL = [
  {id:'glacier', ang:-Math.PI/2, n:'Shattered Glacier Expanse', tint:'#e8f0fa', tree:'#2a4a5a', like:'peak', mood:'fr_glacier', wx:'wind', pool:['yeti', 'golem', 'bat', 'stormling'],
    subs:['Crevasse Fields', 'The Blue Teeth', 'Hollowfrost Shelf', 'The Ice Palaces', 'Whitewind Steppe', 'The Shattered Crown']},
  {id:'aurora', ang:-Math.PI/4, n:'Aurora Highlands', tint:'#eef0fb', tree:'#2a5a6a', like:'aurora', mood:'fr_aurora', wx:'aurora', pool:['wisp', 'stormling', 'golem', 'hound'],
    subs:['Lantern Foothills', 'Skybridge Pass', 'The High Courts', 'Vale of Ribbons', 'Thunderhorn Peaks', 'The Last Summit']},
  {id:'badlands', ang:0, n:'Frostfire Badlands', tint:'#f1e8e2', tree:'#4a3a30', like:'ember', mood:'fr_badlands', wx:'steam', pool:['imp', 'golem', 'goon', 'hound'],
    subs:['Cinder Flats', 'The Geyser Fields', 'Ashfall Canyons', 'Smoulder Mesa', 'The Glass Desert', 'Emberheart Caldera']},
  {id:'fjords', ang:Math.PI/4, n:'Drowned Fjords', tint:'#e4eef4', tree:'#2a4a4a', like:'coast', mood:'fr_fjords', wx:'fog', pool:['goon', 'bat', 'wisp', 'hound'],
    subs:['Whalebone Shore', 'The Sunken Isles', 'Grey Sound', 'Saltglass Coves', 'The Drowned Bells', 'Leviathan Deep']},
  {id:'reaches', ang:Math.PI/2, n:'Evergreen Reaches', tint:'#e6efe6', tree:'#1e4a2e', like:'forest', mood:'fr_reaches', wx:'snow', pool:['pup', 'hound', 'goon', 'shade'],
    subs:['Needlewood', 'The Giant Pines', 'Mossmere', 'Druid Circles', 'The Green Dark', 'Eldertree Heart']},
  {id:'tundra', ang:Math.PI*3/4, n:'Silent Tundra', tint:'#eceef2', tree:'#3a4a44', like:'tundra', mood:'reg_tundra', wx:'calm', pool:['hound', 'yeti', 'pup', 'golem'],
    subs:['Nomad Plains', 'The Standing Stones', 'Herdlands', 'Whispering Flats', 'The Long Quiet', 'Stonewatch Rise']},
  {id:'oldk', ang:Math.PI, n:'The Old Kingdoms', tint:'#e8e6e8', tree:'#3a3438', like:'ruins', mood:'reg_raven', wx:'dark', pool:['shade', 'golem', 'imp', 'wisp'],
    subs:['Fallen Gate', 'The Empty Streets', 'Catacomb Hills', 'The Broken Aqueduct', 'Throneless City', 'The Crownless Keep']},
  {id:'starfall', ang:-Math.PI*3/4, n:'Starfall Wastes', tint:'#ece8f6', tree:'#3a2a5a', like:'caves', mood:'reg_quarry', wx:'aurora', pool:['wisp', 'stormling', 'imp', 'golem'],
    subs:['Cinderstar Craters', 'The Glimmering', 'Crystal Storm Flats', 'Fallen Light', 'The Humming Waste', 'Heart of the Fall']}];
const RIX = Object.fromEntries(RL.map((r, i) => [r.id, i]));
// one REG entry per region (snow-world merges these into its REG): 'f_<realm><0..5>' + the World's Edge
const REG = {f_edge:{n:'The World’s Edge', tier:6, pool:['shade', 'wisp', 'stormling'], mood:'abyss', tint:'#dcdfe8', tree:'#2a2a3a', wx:'fog', like:'castle', front:1}};
RL.forEach((r, i) => r.subs.forEach((nm, j) => { REG['f_' + r.id + j] = {n:nm + ' · ' + r.n, short:nm, realm:r.id, tier:4 + (j >> 1), pool:r.pool, mood:r.mood, tint:r.tint, tree:r.tree, wx:r.wx, like:r.like, front:1}; }));
// ---------- where things are ----------
const inHeart = (x, y) => x >= 0 && y >= 0 && x < HN && y < HN;
const cheb = (x, y) => Math.max(Math.abs(x + .5 - CXH), Math.abs(y + .5 - CYH)) - 140;   // distance from the Heartland's edge, in tiles
const realmIx = (x, y) => { const w = (vn(x, y, 60, 3) - .5)*.5; let a = Math.atan2(y - CYH, x - CXH) + w; a = ((a + Math.PI/2) % TAU + TAU) % TAU;   // 0 = north, clockwise
  return Math.round(a/(Math.PI/4)) % 8; };
const subIx = (x, y, ri) => { const d = cheb(x, y) + (vn(x, y, 50, 5) - .5)*40, band = d < 200 ? 0 : d < 460 ? 1 : 2;
  const a = Math.atan2(y - CYH, x - CXH), side = Math.sin(a - RL[ri].ang) > 0 ? 1 : 0; return band*2 + side; };
const regionAt = (x, y) => { if (cheb(x, y) > EDGE - 30) return 'f_edge'; const ri = realmIx(x, y); return 'f_' + RL[ri].id + subIx(x, y, ri); };
const realmAt = (x, y) => { const r = regionAt(x, y); return r == 'f_edge' ? null : RL[RIX[REG[r].realm]]; };
// ---------- roads: rings around the Heartland, 8 spokes out to each realm's heart, and the 4 gates out of the Heartland ----------
const RINGS = [24, 300, 620];
let OPEN = [];   // [{x, y, dx, dy, len}] set in init from the Heartland map (the same for everyone: the map is generated)
const spoke = (x, y) => { const d = cheb(x, y); if (d < RINGS[0] - 1 || d > EDGE - 40) return false; const vx = x + .5 - CXH, vy = y + .5 - CYH;
  for (let k = 0; k < 8; k++) { const a = RL[k].ang, ux = Math.cos(a), uy = Math.sin(a), along = vx*ux + vy*uy; if (along < 0) continue;
    const perp = -vx*uy + vy*ux - (vn(along, k*97, 46, 31) - .5)*26; if (Math.abs(perp) < 1.15) return true; } return false; };
const ring = (x, y) => { const d = cheb(x, y); for (const R of RINGS) { const w = (vn(x, y, 70, 37) - .5)*10; if (Math.abs(d - R - w) < 1.1) return true; } return false; };
const approach = (x, y) => { for (const o of OPEN) { if (o.dx) { if (Math.abs(y - o.y) <= 1 && (o.dx > 0 ? x >= HN && x <= HN + RINGS[0] + 6 : x < 0 && x >= -RINGS[0] - 6)) return true; }
    else if (Math.abs(x - o.x) <= 1 && (o.dy > 0 ? y >= HN && y <= HN + RINGS[0] + 6 : y < 0 && y >= -RINGS[0] - 6)) return true; } return false; };
const roadAt = (x, y) => approach(x, y) || ring(x, y) || spoke(x, y);
// ---------- tiles ----------
let T = null;   // tile ids from snow-world
const gen1 = (x, y) => { const {SNOW, PATH, TREE, ROCK, ICE, DEEP, HOLE, CAVE, DEAD, WATER} = T, d = cheb(x, y);
  if (d >= EDGE) return ROCK; const rg = regionAt(x, y), road = roadAt(x, y);
  if (rg == 'f_edge') { const m = fbm(x, y, 20, 91); if (road) return PATH; if (d > EDGE - 4) return ROCK; return m > .62 ? HOLE : m > .55 ? ICE : hash(x, y, 92) < .02 ? DEAD : SNOW; }
  const ri = RIX[REG[rg].realm], n1 = fbm(x, y, 34, 11 + ri), n2 = fbm(x, y, 13, 21 + ri), n3 = fbm(x, y, 55, 41 + ri), h = hash(x, y, 51), riv = Math.abs(fbm(x, y, 120, 77) - .5) < .011;
  const wet = RL[ri].id == 'fjords' || RL[ri].id == 'badlands';
  if (road) return riv && wet ? ICE : PATH;
  if (Math.abs(d - RINGS[0]) < 3 || roadNear(x, y)) return h < .3 ? DEEP : SNOW;   // keep a clear verge beside roads
  if (riv) return wet ? WATER : ICE;
  switch (RL[ri].id) {
    case 'glacier': return n1 > .64 ? (h < .03 ? HOLE : ICE) : n3 > .7 ? ROCK : Math.abs(n2 - .5) < .012 ? HOLE : h < .015 ? TREE : n2 > .72 ? DEEP : SNOW;
    case 'aurora': return n1 > .66 ? ROCK : n2 > .62 ? TREE : n3 > .74 ? ICE : h < .02 ? TREE : n2 < .3 ? DEEP : SNOW;
    case 'badlands': return n1 > .68 ? ROCK : n3 > .76 ? WATER : n2 > .66 ? DEAD : h < .012 ? CAVE : SNOW;
    case 'fjords': return n3 > .6 ? (n3 > .64 ? WATER : ICE) : n1 > .7 ? ROCK : n2 > .6 ? TREE : SNOW;
    case 'reaches': return n1 > .44 || h < .06 ? (n2 > .82 ? DEAD : TREE) : n2 < .28 ? DEEP : SNOW;
    case 'tundra': return h < .005 ? ROCK : n2 > .74 ? DEEP : n1 > .78 ? TREE : SNOW;
    case 'oldk': { const rx = ((x % 13) + 13) % 13, ry = ((y % 11) + 11) % 11, ruin = n3 > .58 && (rx == 0 || ry == 0) && hash(Math.floor(x/13), Math.floor(y/11), 61) < .7 && hash(x, y, 62) > .2;
      return ruin ? ROCK : n2 > .7 ? DEAD : n1 > .76 ? ROCK : SNOW; }
    case 'starfall': { const cx = Math.floor(x/40), cy = Math.floor(y/40), mx = cx*40 + 8 + hash(cx, cy, 71)*24, my = cy*40 + 8 + hash(cx, cy, 72)*24, rr = 3 + hash(cx, cy, 73)*6, dd = Math.hypot(x - mx, y - my);
      if (hash(cx, cy, 74) < .55 && dd < rr) return dd < rr - 1.6 ? HOLE : ROCK; return n2 > .74 ? CAVE : n1 > .74 ? ROCK : h < .01 ? DEAD : SNOW; } }
  return SNOW; };
const roadNear = (x, y) => roadAt(x + 1, y) || roadAt(x - 1, y) || roadAt(x, y + 1) || roadAt(x, y - 1);
// chunk cache (LRU): only chunks near something that looks get made; far ones are dropped
const CH = new Map(), MAXC = 160; let made = 0;
const chunk = (cx, cy) => { const k = cy*CW + cx; let c = CH.get(k); if (c) { CH.delete(k); CH.set(k, c); return c; }
  c = new Uint8Array(CS*CS); const bx = X0 + cx*CS, by = X0 + cy*CS; for (let j = 0; j < CS; j++) for (let i = 0; i < CS; i++) { const x = bx + i, y = by + j; c[j*CS + i] = inHeart(x, y) ? T.ROCK : gen1(x, y); }
  CH.set(k, c); made++; if (CH.size > MAXC) CH.delete(CH.keys().next().value); return c; };
const tile = (x, y) => { if (x < X0 || y < X0 || x >= X1 || y >= X1) return T.ROCK; const cx = Math.floor((x - X0)/CS), cy = Math.floor((y - X0)/CS); return chunk(cx, cy)[(y - X0 - cy*CS)*CS + (x - X0 - cx*CS)]; };
// ---------- explored: 1 bit per 4×4 tiles (8×8 per chunk); a fully explored chunk is one bit in FULL ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const enc = u => { let s = ''; for (let i = 0; i < u.length; i += 3) { const n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0); s += B64[n >> 18 & 63] + B64[n >> 12 & 63] + B64[n >> 6 & 63] + B64[n & 63]; } return s; };
const dec = (s, len) => { const u = new Uint8Array(len); let o = 0; for (let i = 0; i + 3 < s.length + 3 && o < len; i += 4) { const n = (B64.indexOf(s[i]) << 18) | (B64.indexOf(s[i + 1]) << 12) | (B64.indexOf(s[i + 2]) << 6) | B64.indexOf(s[i + 3]);
    for (const b of [n >> 16 & 255, n >> 8 & 255, n & 255]) if (o < len) u[o++] = b; } return u; };
let onMark = null, C = null, EX = null, FULL = null, PART = null, nSeen = 0, dirty = false, bigC = null, bigG = null, miniC = null, miniAt = null;
const BPC = 64, NB = CW*CW*BPC;   // blocks per chunk, blocks in the world
const blkOf = (x, y) => { const cx = Math.floor((x - X0)/CS), cy = Math.floor((y - X0)/CS), bx = Math.floor((x - X0 - cx*CS)/4), by = Math.floor((y - X0 - cy*CS)/4); return {ci:cy*CW + cx, b:by*8 + bx}; };
const seen = (x, y) => { if (x < X0 || y < X0 || x >= X1 || y >= X1) return false; const q = blkOf(x, y); if (FULL[q.ci >> 3] & (1 << (q.ci & 7))) return true; const P = PART.get(q.ci); return !!P && !!(P[q.b >> 3] & (1 << (q.b & 7))); };
const mark = (x, y) => { if (x < X0 || y < X0 || x >= X1 || y >= X1 || inHeart(x, y)) return false; const q = blkOf(x, y); if (FULL[q.ci >> 3] & (1 << (q.ci & 7))) return false;
  let P = PART.get(q.ci); if (!P) { P = new Uint8Array(8); PART.set(q.ci, P); } if (P[q.b >> 3] & (1 << (q.b & 7))) return false; P[q.b >> 3] |= 1 << (q.b & 7); nSeen++; dirty = true; if (onMark) onMark(Math.floor((x - X0)/4), Math.floor((y - X0)/4));
  if (P.every(v => v == 255)) { FULL[q.ci >> 3] |= 1 << (q.ci & 7); PART.delete(q.ci); } paintBig(x, y); return true; };
const load = W => { const F = W.fr || (W.fr = {v:1}); FULL = F.full ? dec(F.full, Math.ceil(CW*CW/8)) : new Uint8Array(Math.ceil(CW*CW/8)); PART = new Map(); nSeen = 0;
  for (const k in (F.part || {})) PART.set(+k, dec(F.part[k], 8)); for (let ci = 0; ci < CW*CW; ci++) if (FULL[ci >> 3] & (1 << (ci & 7))) nSeen += BPC; for (const P of PART.values()) for (const v of P) for (let b = 0; b < 8; b++) if (v & (1 << b)) nSeen++; };
const store = () => { if (!C || !dirty) return; const F = C.W.fr || (C.W.fr = {v:1}); F.full = enc(FULL).replace(/A+$/, ''); F.part = {}; for (const [k, P] of PART) F.part[k] = enc(P); dirty = false; };
const reveal = (px, py, R = 9) => { const tx = Math.floor(px/C.TS), ty = Math.floor(py/C.TS); let ch = 0; for (let y = ty - R; y <= ty + R; y += 2) for (let x = tx - R; x <= tx + R; x += 2) if (Math.hypot(x - tx, y - ty) <= R + .5 && mark(x, y)) ch++; return ch; };
// the explored-world picture (1 px per 4×4 tiles), painted block by block as you explore
const tileCol = v => (C && C.MINI && C.MINI[v]) || '#eef5fc';
const cached = (x, y) => CH.has(Math.floor((y - X0)/CS)*CW + Math.floor((x - X0)/CS));
const paintBig = (x, y) => { if (!bigG) return; const bx = Math.floor((x - X0)/4), by = Math.floor((y - X0)/4), tx = X0 + bx*4 + 2, ty = X0 + by*4 + 2, r = regionAt(tx, ty), v = cached(tx, ty) ? tile(tx, ty) : T.SNOW;   // never makes chunks just to paint the map
  bigG.fillStyle = v == T.SNOW || v == T.DEEP ? (REG[r] || REG.f_edge).tint : tileCol(v); bigG.fillRect(bx, by, 1, 1); };
const buildBig = () => { bigC = document.createElement('canvas'); bigC.width = bigC.height = CW*CS/4; bigG = bigC.getContext('2d'); bigG.fillStyle = '#0a1024'; bigG.fillRect(0, 0, bigC.width, bigC.height);
  const hx = (0 - X0)/4, hw = HN/4; if (C.mini) { bigG.imageSmoothingEnabled = true; bigG.drawImage(C.mini, hx, hx, hw, hw); }   // the Heartland, from the kingdom's own map
  for (let ci = 0; ci < CW*CW; ci++) { const full = FULL[ci >> 3] & (1 << (ci & 7)), P = PART.get(ci); if (!full && !P) continue; const cx = ci % CW, cy = (ci - cx)/CW;
    for (let b = 0; b < BPC; b++) if (full || (P[b >> 3] & (1 << (b & 7)))) paintBig(X0 + cx*CS + (b % 8)*4, X0 + cy*CS + Math.floor(b/8)*4); } };
// ---------- the Heartland's four gates out (worked out once from the generated map, so they're the same for everyone) ----------
const findOpenings = (get, SOLID) => { const NO = new Set([T.WALL, T.GATE, T.VEIL, T.HOUSE, T.CAMP, T.FLOOR, 16]), out = [];
  const walk = v => !SOLID[v] && v != T.WATER && v != T.HOLE;
  for (const [side, pref] of [['n', 120], ['e', 120], ['s', 120], ['w', 120]]) { let best = null;
    for (let o = 0; o <= 40 && !best; o++) for (const sg of [1, -1]) { const c = pref + o*sg; if (c < 6 || c > HN - 7) continue; let len = 0, ok = false;
      for (let dpt = 0; dpt < 18; dpt++) { const [x, y] = side == 'n' ? [c, dpt] : side == 's' ? [c, HN - 1 - dpt] : side == 'w' ? [dpt, c] : [HN - 1 - dpt, c]; const v = get(x, y);
        if (NO.has(v)) break; if (dpt >= 2 && walk(v) && walk(get(x + (side == 'w' ? 1 : side == 'e' ? -1 : 0), y + (side == 'n' ? 1 : side == 's' ? -1 : 0)))) { len = dpt; ok = true; break; } }
      if (ok) { best = {side, c, len}; break; } }
    if (best) { const c = best.c; out.push(side == 'n' ? {x:c, y:0, dx:0, dy:-1, len:best.len} : side == 's' ? {x:c, y:HN - 1, dx:0, dy:1, len:best.len} : side == 'w' ? {x:0, y:c, dx:-1, dy:0, len:best.len} : {x:HN - 1, y:c, dx:1, dy:0, len:best.len}); } }
  return out; };
// ---------- per visit ----------
const init = o => { C = o; T = o.T; load(o.W); OPEN = findOpenings((x, y) => o.M0[y*HN + x], o.SOLID); CH.clear(); bigC = null; bigG = null; miniC = null;
  for (const op of OPEN) for (let dpt = 0; dpt <= op.len; dpt++) { const x = op.dx ? (op.dx < 0 ? dpt : HN - 1 - dpt) : op.x, y = op.dy ? (op.dy < 0 ? dpt : HN - 1 - dpt) : op.y;   // carve the gate road (this visit's map copy only)
    for (const w of [-1, 0, 1]) { const xx = x + (op.dx ? 0 : w), yy = y + (op.dx ? w : 0), i = yy*HN + xx, v = o.M[i]; if (v == T.WATER || v == T.HOLE) o.M[i] = T.ICE; else if (!(v == T.WALL || v == T.GATE || v == T.VEIL || v == T.HOUSE || v == T.CAMP || v == T.FLOOR)) o.M[i] = T.PATH; } }
  return FR; };
// small minimap around you while you're out in the Frontier (explored blocks only)
const drawMini = (g, MX, MY, MMS, px, py) => { const R = 60, tx = Math.floor(px/C.TS), ty = Math.floor(py/C.TS), now = performance.now();
  if (!miniC) { miniC = document.createElement('canvas'); miniC.width = miniC.height = R*2; }
  if (!miniAt || Math.abs(miniAt.x - tx) > 6 || Math.abs(miniAt.y - ty) > 6 || now - miniAt.t > 1500) { const q = miniC.getContext('2d'); q.fillStyle = '#0a1024'; q.fillRect(0, 0, R*2, R*2);
    for (let y = 0; y < R*2; y++) for (let x = 0; x < R*2; x++) { const wx = tx - R + x, wy = ty - R + y; if (inHeart(wx, wy)) { if (C.heartSeen(wx, wy)) { q.fillStyle = tileCol(C.tileAt(wx, wy)); q.fillRect(x, y, 1, 1); } continue; }
      if (!seen(wx, wy)) continue; const v = tile(wx, wy); q.fillStyle = v == T.SNOW || v == T.DEEP ? (REG[regionAt(wx, wy)] || REG.f_edge).tint : tileCol(v); q.fillRect(x, y, 1, 1); } miniAt = {x:tx, y:ty, t:now}; }
  g.imageSmoothingEnabled = false; g.drawImage(miniC, MX, MY, MMS, MMS); g.imageSmoothingEnabled = true; const s = MMS/(R*2);
  g.fillStyle = '#FF4539'; g.beginPath(); g.arc(MX + (px/C.TS - (miniAt.x - R))*s, MY + (py/C.TS - (miniAt.y - R))*s, 3, 0, TAU); g.fill(); };
// the big explored-world map (M), with the Heartland in the middle
const drawBig = (g, X, Y, S, px, py) => { if (!bigC) buildBig(); g.imageSmoothingEnabled = false; g.drawImage(bigC, X, Y, S, S); g.imageSmoothingEnabled = true; const k = S/(CW*CS);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(X + (0 - X0)*k, Y + (0 - X0)*k, HN*k, HN*k);
  g.fillStyle = '#FF4539'; g.beginPath(); g.arc(X + (px/C.TS - X0)*k, Y + (py/C.TS - X0)*k, 4, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); };
// a weathered stone with each region's name stands near the middle of every region (hand-made places come in Part 4)
const MARKS = (() => { const L = []; RL.forEach((r, i) => r.subs.forEach((nm, j) => { const band = j >> 1, side = j & 1, d = band == 0 ? 110 : band == 1 ? 330 : 640, a = r.ang + (side ? 1 : -1)*.2;
  L.push({id:'f_' + r.id + j, n:nm, x:Math.round(CXH + Math.cos(a)*(140 + d)), y:Math.round(CYH + Math.sin(a)*(140 + d))}); })); return L; })();
const drawMarks = (g, t, onScreen) => { for (const m of MARKS) { const x = (m.x + .5)*C.TS, y = (m.y + .5)*C.TS; if (!onScreen(x, y, 120)) continue;
  const key = 'fstone:' + (REG[m.id] || {}).realm, draw = q => { q.fillStyle = 'rgba(0,0,0,.18)'; q.beginPath(); q.ellipse(0, 18, 20, 6, 0, 0, TAU); q.fill(); q.fillStyle = '#8a8e9a'; q.beginPath(); q.moveTo(-14, 18); q.lineTo(-11, -20); q.lineTo(0, -28); q.lineTo(11, -20); q.lineTo(14, 18); q.closePath(); q.fill(); q.fillStyle = '#a6aab6'; q.fillRect(-9, -16, 6, 30); q.fillStyle = (RL[RIX[(REG[m.id] || {}).realm]] || {}).tree || '#3a4a5a'; q.fillRect(-6, -8, 12, 3); q.fillRect(-6, -2, 12, 3); };
  if (A.HS && A.HS.prop) A.HS.prop(g, key, [-24, -32, 48, 58], x, y, draw); else { g.save(); g.translate(x, y); draw(g); g.restore(); } } };
const nearMark = (px, py) => MARKS.find(m => Math.hypot((m.x + .5)*C.TS - px, (m.y + .5)*C.TS - py) < 110);
// admin: teleport into a realm (k = 0..7 or id), or to the Edge
const spot = (ri, band) => { const r = RL[ri], d = band == null ? 200 : [110, 330, 640][band]; return {x:Math.round(CXH + Math.cos(r.ang)*(140 + d)), y:Math.round(CYH + Math.sin(r.ang)*(140 + d))}; };
// for snow-maps.js: one sample tile per 4×4 block (no chunk is made or kept), block-level explored test, and a call-back for newly explored blocks
const sample = (x, y) => inHeart(x, y) ? T.SNOW : gen1(x, y);
const blockSeen = (bx, by) => seen(X0 + bx*4 + 1, X0 + by*4 + 1);
const FR = {sample, blockSeen, roadAt, setOnMark:f => { onMark = f; }, NBX:CW*CS/4, EDGE,
  X0, X1, CS, CW, RZ, HN, RL, REG, inHeart, inside:(x, y) => x >= X0 && y >= X0 && x < X1 && y < X1, regionAt, realmAt, tile, reveal, seen, store, drawMini, drawBig, drawMarks, nearMark, MARKS, spot,
  openings:() => OPEN, stats:() => ({chunks:CH.size, made, seen:nSeen, total:NB - (HN/4)*(HN/4), pct:nSeen/(NB - (HN/4)*(HN/4)), saveLen:JSON.stringify((C && C.W.fr) || {}).length}),
  like:r => (REG[r] || {}).like, front:r => !!(REG[r] && REG[r].front),
  adm:{fill:() => { for (let ci = 0; ci < CW*CW; ci++) FULL[ci >> 3] |= 1 << (ci & 7); PART.clear(); nSeen = NB - (HN/4)*(HN/4); dirty = true; bigC = null; store(); return FR.stats(); },
    clear:() => { FULL.fill(0); PART.clear(); nSeen = 0; dirty = true; bigC = null; store(); return FR.stats(); }}};
A.snowFront = {X0, X1, RZ, HN, REG, regionAt, init, FR, inside:FR.inside, inHeart};
})();
