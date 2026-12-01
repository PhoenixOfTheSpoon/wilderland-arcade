// Wilderland Arcade · Snow Kingdom · HEIGHTS (snow-heights.js): jumping and raised structures you jump onto.
// PLAN (Jonah, Dec 1: "add some sort of 3d aspect to the game (like structures and stuff) not the player and jump to get up there"):
//   part 1 (18n): JUMP. The / key or the Jump chip in the bar. A short hop with a shadow.
//   part 2 (this build): HEIGHT LEVELS. Snow shelves (level 1) and tall blocks (level 2) stand in open snow all over the kingdom. They are drawn with a front
//           face and a top you can stand on. Jump to get up ONE level at a time; walk off an edge to drop down (no fall damage). Enemies can't climb them.
//   part 3 (18s): LOOKOUTS + SNOW CACHES. Near every waystone stands a bigger hand-placed LOOKOUT (a 4×3 shelf with a 2×2 block on it). On the highest top of
//           every shelf and lookout sits a SNOW CACHE: step on it for Frost Crystals (10 on a shelf, 25 on a tall block, 40 on a lookout). Each refills at midnight.
//           Save: W.ht {c:{id:dayNumber}}.     part 4: high ground in fights.
// HOW IT WORKS: a shelf is a rectangle of tiles {tx, ty, w, h, lv}. To everything else in the world it is a WALL (snow-world.js solidAt asks wall()).
// The player alone moves by the rule in block(): a tile of a higher level stops you unless you are in the air and high enough (z ≥ one STEP).
// plv = the level you stand on. Your sprite is drawn lifted by plv·STEP + z. Nothing here is saved: after a reload you are put back on whatever is under you.
// Shelves are made from a fixed hash (same for everyone, every time), one try per 14×14-tile cell of the MAIN kingdom map, only on plain open snow away from
// every landmark, building, waystone and quest spot. Not in raids, saga realms, the Frontier or indoors.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, V0 = 330, GRAV = 1100, STEP = 26, CELL = 14;   // jump apex ≈ 50 px, about 0.6 s in the air
A.snowHeights = C => { const {p, TS, W} = C, S = W.ht = W.ht || {c:{}}; S.c = S.c || {}; const day = () => Math.floor((Date.now() - new Date().getTimezoneOffset()*6e4)/864e5); let z = 0, vz = 0, air = false, jumps = 0, plv = 0, pass = 0, told = 0; const cells = new Map(), extra = [];
  const hash = (a, b) => { let h = (a*374761393 + b*668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  let av = null, avT = -9; const avoid = () => { const n = C.now(); if (!av || n - avT > 6) { av = C.avoid(); avT = n; } return av; };
  // LOOKOUTS: one near each waystone, at the first clear 4×3 patch of open snow found by walking outwards in a square spiral (same spot every time)
  let fixedDone = false; const clear = (tx, ty, w, h) => { for (let y = ty - 1; y <= ty + h; y++) for (let x = tx - 1; x <= tx + w; x++) if (!C.snow(x, y)) return false; const mx = (tx + w/2)*TS, my = (ty + h/2)*TS; for (const q of avoid()) if (Math.abs(q.x - mx) < (w/2 + 3)*TS && Math.abs(q.y - my) < (h/2 + 3)*TS) return false; return true; };
  const fixed = () => { fixedDone = true; for (const [k, q] of C.spots()) { let done = false; for (let r = 5; r <= 11 && !done; r++) for (let i = -r; i <= r && !done; i++) for (const [dx, dy] of [[i, -r], [r, i], [-i, r], [-r, -i]]) { const tx = q.x + dx - 2, ty = q.y + dy - 1; if (extra.some(e => Math.abs(e.tx - tx) < 8 && Math.abs(e.ty - ty) < 7)) continue; if (clear(tx, ty, 4, 3)) { extra.push({tx, ty, w:4, h:3, lv:1, look:k}, {tx:tx + 1, ty, w:2, h:2, lv:2, look:k}); done = true; break; } } } };
  // one cell → 0 or 1 shelf (+ maybe a tall block on it)
  const gen = (cx, cy) => { const L = []; if (hash(cx, cy) < .45) { cells.set(cx*4096 + cy, L); return L; } const w = 2 + (hash(cx, cy + 7) < .5 ? 1 : 0), h = 2, tx = cx*CELL + 2 + Math.floor(hash(cx + 3, cy)*(CELL - w - 4)), ty = cy*CELL + 2 + Math.floor(hash(cx, cy + 3)*(CELL - h - 4));
    let ok = true; for (let y = ty - 1; y <= ty + h && ok; y++) for (let x = tx - 1; x <= tx + w; x++) if (!C.snow(x, y)) { ok = false; break; }
    if (ok) { const mx = (tx + w/2)*TS, my = (ty + h/2)*TS; for (const q of avoid()) if (Math.abs(q.x - mx) < 4.5*TS && Math.abs(q.y - my) < 4.5*TS) { ok = false; break; } }
    if (ok && extra.some(e => tx < e.tx + e.w + 2 && tx + w + 2 > e.tx && ty < e.ty + e.h + 2 && ty + h + 2 > e.ty)) ok = false;   /* never on top of a lookout */
    if (ok) { L.push({tx, ty, w, h, lv:1}); if (w == 3 && hash(cx + 9, cy + 9) < .5) L.push({tx:tx + (hash(cx, cy + 11) < .5 ? 0 : 2), ty, w:1, h:1, lv:2}); }
    cells.set(cx*4096 + cy, L); return L; };
  const cell = (cx, cy) => cells.get(cx*4096 + cy) || gen(cx, cy);
  const lvT = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= C.N || ty >= C.N) return 0; if (!fixedDone) fixed(); let lv = 0; for (const s of cell(Math.floor(tx/CELL), Math.floor(ty/CELL))) if (tx >= s.tx && tx < s.tx + s.w && ty >= s.ty && ty < s.ty + s.h && s.lv > lv) lv = s.lv; for (const s of extra) if (tx >= s.tx && tx < s.tx + s.w && ty >= s.ty && ty < s.ty + s.h && s.lv > lv) lv = s.lv; return lv; };
  const lvAt = (x, y) => C.off() ? 0 : lvT(Math.floor(x/TS), Math.floor(y/TS));
  // for everything except the player's own feet: a shelf is a wall. (While you stand on one, the spot under you is not, so nothing treats you as stuck in a wall.)
  const wall = (x, y) => { if (pass || C.off()) return false; const lv = lvT(Math.floor(x/TS), Math.floor(y/TS)); if (!lv) return false; if (plv > 0 && Math.abs(x - p.x) < 17 && Math.abs(y - p.y) < 17) return false; return true; };
  const free = fn => { pass++; try { return fn(); } finally { pass--; } };
  // the player's rule: you may step onto a tile no higher than your level, or one level higher while you are in the air and high enough
  const reach = () => plv + (air && z >= STEP - 5 ? 1 : 0);
  const block = (x, y, r) => { if (C.off()) return false; const m = Math.max(lvAt(x - r, y - r), lvAt(x + r, y - r), lvAt(x - r, y + r), lvAt(x + r, y + r)); if (m > reach()) { if (!air && m == plv + 1 && C.now() - told > 6) { told = C.now(); C.say('⤴ Jump (/) to get up there', 1.8); } return true; } return false; };
  // SNOW CACHES: on the highest top of each structure. cacheOf(s) = the cache standing on shelf s (null when a taller block stands on it)
  const cid = s => s.tx + '_' + s.ty + '_' + s.lv, topOf = (s, list) => !list.some(q => q.lv == s.lv + 1 && q.tx >= s.tx && q.tx < s.tx + s.w && q.ty >= s.ty && q.ty < s.ty + s.h);
  const cachePos = s => ({x:(s.tx + s.w/2)*TS, y:(s.ty + s.h/2)*TS}), cacheHas = s => S.c[cid(s)] != day(), cacheVal = s => s.look ? 40 : s.lv > 1 ? 25 : 10;
  const collect = () => { if (air || !plv) return; for (const s of shelvesNear(p.x, p.y, 200)) { if (s.lv != plv || !cacheHas(s) || !topOf(s, shelvesNear(p.x, p.y, 400))) continue; const c = cachePos(s); if (Math.abs(p.x - c.x) < 22 && Math.abs(p.y - c.y) < 22) { S.c[cid(s)] = day(); const v = cacheVal(s); C.give({frost:v}); C.say('🧊 Snow cache! +' + v + ' 🔷' + (s.look ? ' · the lookout cache' : '') + ' · it refills tomorrow', 2.4); C.tone(880, .12, 'triangle', .05); C.tone(1320, .14, 'triangle', .04); C.save(); return; } } };
  const can = () => !air && !(p.roll > 0) && !C.busy();
  const jump = () => { if (!can()) return false; air = true; vz = V0; jumps++; C.tone(420, .07, 'triangle', .035); return true; };
  const tick = dt => { collect(); const L = lvAt(p.x, p.y); if (L > plv) { z = Math.max(0, z - (L - plv)*STEP); plv = L; } else if (L < plv) { z += (plv - L)*STEP; plv = L; air = true; vz = Math.min(vz, 0); }   /* stepped up onto a top / walked off an edge: you drop, no damage */
    if (!air) return; z += vz*dt; vz -= GRAV*dt; if (z <= 0) { z = 0; vz = 0; air = false; C.splat(p.x, p.y + 12 - plv*STEP, 3, '#ffffff'); C.tone(180, .05, 'sine', .03); } };
  const key = k => { if (k == '/') { jump(); return true; } return false; };
  // ---------- drawing ----------
  const shelfArt = (g, s) => { const x0 = s.tx*TS, x1 = (s.tx + s.w)*TS, y0 = s.ty*TS, y1 = (s.ty + s.h)*TS, base = (s.lv - 1)*STEP, H = STEP, yb = y1 - base, yt = y0 - base - H;   /* a level-2 block sits on a level-1 top */
    g.fillStyle = 'rgba(40,60,90,.16)'; g.beginPath(); g.ellipse((x0 + x1)/2, yb + 3, (x1 - x0)/2 + 6, 9, 0, 0, TAU); g.fill();
    g.fillStyle = s.lv > 1 ? '#7f97b0' : '#8fa6bd'; g.fillRect(x0, yb - H, x1 - x0, H); g.fillStyle = s.lv > 1 ? '#6c859e' : '#7b93ab'; g.fillRect(x0, yb - 7, x1 - x0, 7); g.strokeStyle = 'rgba(60,80,105,.35)'; g.lineWidth = 1; for (let x = x0 + 16; x < x1 - 4; x += 22) { g.beginPath(); g.moveTo(x, yb - H + 4); g.lineTo(x - 3, yb - 3); g.stroke(); }
    g.fillStyle = s.lv > 1 ? '#e3eef8' : '#f4f9fd'; g.fillRect(x0, yt, x1 - x0, y1 - y0); g.fillStyle = '#ffffff'; g.fillRect(x0 + 3, yt + 3, x1 - x0 - 6, 5); g.strokeStyle = '#b3c8da'; g.lineWidth = 2; g.strokeRect(x0 + 1, yt + 1, x1 - x0 - 2, y1 - y0 - 2 + H); g.strokeStyle = '#c9d9e6'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + 2, yb - H); g.lineTo(x1 - 2, yb - H); g.stroke(); };
  const cacheArt = (g, s) => { const c = cachePos(s), x = c.x, y = c.y - s.lv*STEP, t = C.now(), b = Math.sin(t*3 + s.tx)*2;   /* a small ice-blue chest with a glint (house style: flat shapes, soft outline) */
    g.fillStyle = 'rgba(40,60,90,.2)'; g.beginPath(); g.ellipse(x, y + 9, 13, 4, 0, 0, TAU); g.fill(); g.fillStyle = s.look ? '#F9BF01' : '#64CDF5'; g.strokeStyle = '#1f4f73'; g.lineWidth = 2; g.beginPath(); g.rect(x - 11, y - 6 + b*.3, 22, 14); g.fill(); g.stroke(); g.fillStyle = s.look ? '#ffe27a' : '#b9ecff'; g.beginPath(); g.rect(x - 12, y - 12 + b*.3, 24, 7); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - 4 + b*.3, 4, 5);
    g.globalAlpha = .5 + .5*Math.sin(t*5 + s.ty); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + 9, y - 22 + b); g.lineTo(x + 11, y - 17 + b); g.lineTo(x + 16, y - 15 + b); g.lineTo(x + 11, y - 13 + b); g.lineTo(x + 9, y - 8 + b); g.lineTo(x + 7, y - 13 + b); g.lineTo(x + 2, y - 15 + b); g.lineTo(x + 7, y - 17 + b); g.closePath(); g.fill(); g.globalAlpha = 1; };
  const flagArt = (g, s) => { const x = (s.tx + s.w)*TS - 8, y = s.ty*TS - s.lv*STEP + 10, t = C.now(); g.strokeStyle = '#5a4630'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 40); g.stroke(); g.fillStyle = '#00B451'; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + 20 + Math.sin(t*4)*2, y - 34); g.lineTo(x, y - 27); g.closePath(); g.fill(); };
  const shelvesNear = (x, y, r) => { const L = [], c0 = Math.floor((x - r)/TS/CELL), c1 = Math.floor((x + r)/TS/CELL), d0 = Math.floor((y - r)/TS/CELL), d1 = Math.floor((y + r)/TS/CELL); for (let cy = d0; cy <= d1; cy++) for (let cx = c0; cx <= c1; cx++) { if (cx < 0 || cy < 0 || cx*CELL >= C.N || cy*CELL >= C.N) continue; for (const s of cell(cx, cy)) L.push(s); } for (const s of extra) L.push(s); return L; };
  // add the shelves to the y-sorted draw list, and lift the player's own entry (marked me:1)
  const wrap = (ents, g) => { if (C.off()) return; const me = ents.find(q => q.me); let onS = null;
    const near = shelvesNear(p.x, p.y, 1100), sortY = s => { if (s.lv > 1) { const u = near.find(q => q.lv == s.lv - 1 && s.tx >= q.tx && s.tx < q.tx + q.w && s.ty >= q.ty && s.ty < q.ty + q.h); if (u) return sortY(u) + .2; } return (s.ty + s.h)*TS; };   /* a block standing on a shelf is drawn right after that shelf */
    for (const s of near) { const yb = (s.ty + s.h)*TS; if (!C.onScreen((s.tx + s.w/2)*TS, (s.ty + s.h/2)*TS, 160)) continue; const cache = topOf(s, near) && cacheHas(s); ents.push({y:sortY(s), d:() => { shelfArt(g, s); if (s.look && s.lv == 2) flagArt(g, s); if (cache) cacheArt(g, s); }}); if (plv && p.x >= s.tx*TS && p.x < (s.tx + s.w)*TS && p.y >= s.ty*TS && p.y < yb && (!onS || s.lv > onS.lv)) onS = s; }
    if (!me || (!air && !plv)) return; const d0 = me.d, lift = plv*STEP; if (onS) me.y = sortY(onS) + .5;   /* standing on a top: draw after the shelf */
    me.d = () => { if (air) { const k = 1 - Math.min(.5, z/110); g.fillStyle = 'rgba(40,60,90,.28)'; g.beginPath(); g.ellipse(p.x, p.y + 16 - lift, 20*k, 7*k, 0, 0, TAU); g.fill(); } g.save(); g.translate(0, -(z + lift)); try { d0(); } finally { g.restore(); } }; };
  return {jump, tick, key, wrap, wall, free, block, up:() => plv > 0, lv:() => plv, z:() => z, air:() => air, lift:() => plv*STEP + z, reset:() => { z = 0; vz = 0; air = false; plv = 0; },
    adm:{wall:(x, y) => wall(x, y), block:(x, y, r) => block(x, y, r || 12), STEP, state:() => ({z:+z.toFixed(1), air, jumps, lv:plv, can:can(), reach:reach(), cells:cells.size}), jump:() => jump(), lvAt:(x, y) => lvAt(x, y), near:(r) => shelvesNear(p.x, p.y, r || 1500).map(s => ({...s})), lookouts:() => { if (!fixedDone) fixed(); return extra.filter(e => e.look).map(e => ({...e})); }, caches:() => ({day:day(), got:{...S.c}}), cacheReset:() => { S.c = {}; return true; }, add:(tx, ty, w, h, lv) => { extra.push({tx, ty, w:w || 2, h:h || 2, lv:lv || 1}); return extra.length; }, clear:() => { for (let i = extra.length - 1; i >= 0; i--) if (!extra[i].look) extra.splice(i, 1); return true; },
      all:() => { const L = []; for (let cy = 0; cy*CELL < C.N; cy++) for (let cx = 0; cx*CELL < C.N; cx++) for (const s of cell(cx, cy)) L.push(s); return L.concat(extra); }}}; };
})();
