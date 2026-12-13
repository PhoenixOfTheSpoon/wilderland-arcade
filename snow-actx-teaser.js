// Wilderland Arcade · Snow Kingdom · ACT X "THE BIG BITE" · THE TEASER (snow-actx-teaser.js) — A.snowActX
// Spec: specs/act-x-big-bite.md. Load BEFORE snow-um-ending.js (which binds it). Unlocks when The Unmapped is finished (W.um.fin.s >= 8), any ending.
// Save: W.um.ax {s, c:{0..2}, frame, crumb}.  s0 Quilla at Camp Cocoa ("The Blank doesn't CHEW") → s1 three clues in the Silent Tundra (a giant
// footprint, a slimy trail, crumbs of land; the eye-lick sound echoes at the last one) → s2 Mau Mau tastes a crumb ("I UNDERSTAND him") → s3/s4 THE CHASE:
// 7 markers along the road while the road behind you is bitten away; three markers sit inside a bitten gap (draw a Quill bridge). Caught = back to the
// start, never a knockout; no boss fight → s5 THE REVEAL on the cliff (a huge silhouette of Dumpling, side view, lying flat: licks his eyeball, bites a
// mountain, "…Crunchy.") → s6 done: the world map opens with bite marks round its edges, a tongue flicks across, "ACT X · THE BIG BITE · COMING SOON".
// Rewards: title 'Taste Tester', the Bitten Map frame (ax.frame), the Crumb trinket (ax.crumb: a saved flag, it does nothing yet).
// BITES ARE VISUAL ONLY: nothing here removes a region, a map, a chest, a waystone or a keep. Nobody is shown eaten: only land, a mountain, a road, a ball.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const NP = 7, GAP = 7, ISL = [2, 4, 5], HEAD = 5, SPEED = 66, DARK = '#1a1420';
let X = null, R = null, ST = null, cliffT = -99, clock = 0;   // X {U, C, W, TS, p, scene, NAR, QUILLA, fin}; R = the run {t, i}
const S = () => { const U = X.U; U.ax = U.ax || {s:0, c:{}}; U.ax.c = U.ax.c || {}; return U.ax; };
const on = () => !!(X && X.fin && X.fin.s >= 8);
const MAU = ['Royal Guard Mau Mau', 'mau'], DUMP = ['Dumpling', 'dump'];
const mark = () => X.C.FR.MARKS.find(q => q.id == 'f_tundra0'), pc = {};
const good = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!X.C.open(x + a, y + b)) return false; return true; };
const spot = (dx, dy) => { const k = dx + ',' + dy; if (pc[k]) return pc[k]; const m = mark(), x0 = m.x + dx, y0 = m.y + dy, TS = X.TS; for (let r = 0; r <= 16; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(x0 + a, y0 + b)) return pc[k] = {x:(x0 + a + .5)*TS, y:(y0 + b + .5)*TS, tx:x0 + a, ty:y0 + b}; } const s = X.C.snap(x0, y0); return pc[k] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS, tx:s.x, ty:s.y}; };
const CL = [[-9, 7, 'A giant footprint', 'A footprint, pressed deep into the tundra. It has five soft toes, each the size of a sled. Whatever made it was in no hurry at all.'], [-14, -3, 'A slimy trail', 'A wide, shiny trail runs across the snow, as if something very large had dragged its belly along and enjoyed every moment of it.'], [-6, -11, 'Crumbs of land', 'Crumbs. Not bread: LAND. A chip of hillside, a corner of a field, half a signpost. Then, from far across the tundra, a sound: a long, wet, careful lick. You have heard it before.']];
const clue = i => spot(CL[i][0], CL[i][1]), start = () => spot(-18, 4);
const dir = () => { const m = mark(), d = Math.hypot(m.x, m.y) || 1; return [m.x/d, m.y/d]; };
const posts = () => { if (ST) return ST; const a = start(), u = dir(), TS = X.TS, GW = 150, H = 75, ox = Math.round(a.tx + u[0]*(NP + 1)*GAP/2) - H, oy = Math.round(a.ty + u[1]*(NP + 1)*GAP/2) - H, seen = new Uint8Array(GW*GW), sx = a.tx - ox, sy = a.ty - oy, q = [[sx, sy]]; seen[sy*GW + sx] = 1;
  for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GW || seen[ny*GW + nx] || !X.C.open(nx + ox, ny + oy)) continue; seen[ny*GW + nx] = 1; q.push([nx, ny]); } }
  const firm = (x, y) => { for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const xx = x + c, yy = y + b; if (xx < 0 || yy < 0 || xx >= GW || yy >= GW || !seen[yy*GW + xx]) return false; } return true; };
  const L = []; for (let i = 0; i < NP; i++) { const w = [1, -2, 2, -1, 2, -2, 0][i], gx = sx + u[0]*(i + 1)*GAP - u[1]*w, gy = sy + u[1]*(i + 1)*GAP + u[0]*w; let best = null, bd = 1e9;
    for (const [x, y] of q) { const d = Math.hypot(x - gx, y - gy); if (d < bd && firm(x, y) && Math.hypot(x - sx, y - sy) >= 5 && L.every(o => Math.hypot(o.tx - x - ox, o.ty - y - oy) >= 5)) { bd = d; best = [x, y]; } }
    const t = best || [Math.round(gx), Math.round(gy)]; L.push({x:(t[0] + ox + .5)*TS, y:(t[1] + oy + .5)*TS, tx:t[0] + ox, ty:t[1] + oy}); }
  return ST = L; };
const cliff = () => { const l = posts()[NP - 1], u = dir(); return {x:l.x + u[0]*5*X.TS, y:l.y + u[1]*5*X.TS - 60}; };
const ringAt = (q, tx, ty) => Math.max(Math.abs(tx - q.tx), Math.abs(ty - q.ty)) == 2;
const erased = (tx, ty) => { if (!on()) return false; const s = S().s; if (s != 3 && s != 4) return false; for (const i of ISL) if (ringAt(posts()[i], tx, ty)) return true; return false; };
const front = () => R ? Math.max(0, (R.t - HEAD)*SPEED) : 0;
const set = n => { S().s = n; X.C.save(); X.C.say('Act X: ' + goal(), 3.6); };
const goal = () => ['Guild Master Quilla has found something wrong with the new maps. Talk to Quilla at Camp Cocoa', 'Something has been at the edges of the map. Find 3 clues in the Silent Tundra (' + Object.keys(S().c).length + '/3)', 'Royal Guard Mau Mau wants a closer look at those crumbs', 'Follow the trail down the old tundra road', 'RUN: the road is being bitten away behind you', 'Look up at the cliff', ''][S().s] || '';
const sting = () => { if (!A.tone) return; [[0, 98], [.22, 98], [.44, 131], [.8, 92], [1.02, 92], [1.24, 123], [1.7, 65]].forEach(([d, f], i) => setTimeout(() => { try { A.tone(f, i == 6 ? .5 : .14, 'square', .06); } catch (e) {} }, d*1000)); };   /* the chomp rhythm: two bites and a gulp */
const lick = () => { try { if (A.DL && A.DL.sound) A.DL.sound('std', {vol:.8}); } catch (e) {} };
const s0 = () => X.scene([
  [...X.QUILLA, 'Keeper. Come and look at this. These are the newest maps in the Guild. You drew half of them yourself.', ''],
  [...X.QUILLA, 'Here. And here. The edges. There are pieces missing. Round pieces. In rows.', ''],
  [...X.NAR, 'She holds a map up to the firelight. Along its edge runs a neat line of curved notches, each one the same size, like the edge of a biscuit somebody has been working their way round.', ''],
  [...X.QUILLA, 'That is not the Blank. I know the Blank. The Blank rubs things out. The Blank does not CHEW.', ''],
  [...X.QUILLA, 'The worst of it is out in the Silent Tundra. Go and look. And, Keeper... take somebody who is not easily frightened.', '']], () => set(1), X.C.quillaAt());
const take = i => X.scene([[...X.NAR, CL[i][3], '']], () => { if (i == 2) lick(); S().c[i] = 1; A.sfx && A.sfx('coin'); if (Object.keys(S().c).length >= 3) set(2); else { X.C.save(); X.C.say('Clues: ' + Object.keys(S().c).length + ' / 3', 2.4); } }, clue(i));
const s2 = () => X.scene([
  [...MAU, 'I am not frightened. A Royal Guard is never frightened. I am simply standing very close to you. For your safety.', ''],
  [...X.NAR, 'Mau Mau sniffs one of the crumbs of land. He sniffs it again. Then, before you can stop him, he bites it.', ''],
  [...MAU, '...Cocoa biscuits. It tastes like cocoa biscuits. The whole hillside. Still warm.', ''],
  [...MAU, 'Oh no. Oh no. I UNDERSTAND him.', ''],
  [...X.NAR, 'The slimy trail leads away down the old tundra road. Further along it, something goes CRUNCH.', '']], () => set(3), clue(2));
const go = () => { const a = start(); R = {t:0, i:0}; S().s = 4; X.p.x = a.x; X.p.y = a.y + 30; X.C.say('RUN! The road is being bitten away behind you. Draw Quill bridges over the gaps (9)', 6); A.sfx && A.sfx('bad'); sting(); };
const back = () => { const a = start(); R = null; S().s = 3; X.p.x = a.x; X.p.y = a.y + 40; X.C.say('The road went out from under you. You climb out, dusty, back at the start. Nobody is hurt. Try again', 5); A.sfx && A.sfx('bad'); };
const won = () => { R = null; S().s = 5; X.C.save(); A.sfx && A.sfx('win'); reveal(); };
const reveal = () => { cliffT = clock; sting(); lick(); X.scene([
  [...X.NAR, 'The road ends at the foot of a cliff. On top of the cliff lies something the size of the cliff.', ''],
  [...X.NAR, 'It is lying flat on its belly with its chin on the edge, the way a very small gecko lies on a warm rock. It is not very small any more.', ''],
  [...X.NAR, 'Slowly, thoughtfully, it licks its own eyeball.', ''],
  [...X.NAR, 'Then it leans over and takes a long, satisfied bite out of the mountain next door. It chews.', ''],
  [...DUMP, '…Crunchy.', ''],
  [...X.NAR, 'It swallows the rest of the mountain with a gulp. From far behind you a ball sails up in a hopeful arc. It eats the ball too. Somewhere, a golden retriever howls.', ''],
  [...MAU, 'He is not angry. That is the terrible part. He is just... having a lovely time.', '']],
  () => { const s = S(); s.s = 6; s.frame = 1; s.crumb = 1; X.W.titles = X.W.titles || {}; X.W.titles['Taste Tester'] = 1; X.C.give({frost:1500, xp:1500}); X.C.save(); A.sfx && A.sfx('win'); cliffT = clock; lick(); if (X.C.worldMap) { try { X.C.worldMap(); } catch (e) {} } X.C.say('ACT X · THE BIG BITE · COMING SOON. New title: Taste Tester. Your map has bite marks now (nothing is really gone)', 7); }, cliff()); };
// ---- art ----
const bite = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const gap = (g, q, t) => { const TS = X.TS; g.fillStyle = '#2a2018'; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) == 2) g.fillRect((q.tx + dx)*TS - .5, (q.ty + dy)*TS - .5, TS + 1, TS + 1);
  g.fillStyle = '#efe6d2'; for (let k = 0; k < 20; k++) { const a = k/20*TAU, rr = 2.5*TS + 8; bite(g, (q.tx + .5)*TS + Math.cos(a)*rr*1.08, (q.ty + .5)*TS + Math.sin(a)*rr*1.08, 9); } };   /* a bitten gap: dark, with a scalloped edge */
const gecko = (g, t, k) => { g.fillStyle = DARK; g.strokeStyle = DARK; g.lineJoin = 'round'; const br = Math.sin(t*1.6)*1.5;
  g.beginPath(); g.moveTo(150, 6); g.quadraticCurveTo(250, 4, 300, -22 + Math.sin(t*1.1)*5); g.quadraticCurveTo(262, 24, 150, 22); g.closePath(); g.fill();                    // fat tail
  g.beginPath(); g.ellipse(60, 4 - br*.3, 104, 26 + br, 0, 0, TAU); g.fill();                                                                             // body, flat on its belly
  g.beginPath(); g.moveTo(-30, -18); g.quadraticCurveTo(-78, -30, -118, -8); g.quadraticCurveTo(-128, 8, -110, 16); g.quadraticCurveTo(-70, 26, -30, 24); g.closePath(); g.fill();   // head, chin on the edge
  for (const [lx, d] of [[-8, -1], [120, 1]]) { g.beginPath(); g.moveTo(lx, 18); g.lineTo(lx + d*26, 34); g.lineTo(lx + d*44, 30); g.lineTo(lx + d*40, 38); g.lineTo(lx + d*8, 40); g.closePath(); g.fill(); }   // legs, splayed flat
  g.fillStyle = '#3a2c44'; for (const [sx, sy, r] of [[20, -6, 7], [58, 2, 9], [96, -8, 6], [130, 4, 7], [190, 6, 5]]) bite(g, sx, sy, r);                // leopard spots, barely lighter
  const u = (t % 7)/7, licking = u > .1 && u < .3, chew = u > .5 && u < .9;
  g.fillStyle = '#f2d24a'; g.beginPath(); g.ellipse(-88, -8, 9, licking ? 3 : 8, 0, 0, TAU); g.fill(); g.fillStyle = DARK; g.fillRect(-89.5, -15, 3, 14);                              // the eye
  if (licking) { const w = Math.sin((u - .1)/.2*Math.PI); g.strokeStyle = '#e88aa0'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-116, 6); g.quadraticCurveTo(-130, -20*w, -92 - 4*w, -10*w); g.stroke(); }   // the eye lick
  if (chew) { g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(-112, 10 + Math.sin(t*14)*2, 12, 4, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#8f8a9a'; g.strokeStyle = '#3a3428'; g.lineWidth = 3; const mh = Math.max(0, 1 - k);                                                    // the mountain next door, getting smaller
  if (mh > .02) { g.beginPath(); g.moveTo(-330, 46); g.lineTo(-240, 46 - 190*mh); g.lineTo(-150, 46); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#efe6d2'; for (let i = 0; i < 5; i++) bite(g, -196 + i*9 - 60*(1 - mh), 46 - (150 - i*34)*mh, 15); } };
const ridge = g => { g.fillStyle = '#6f6a7c'; g.strokeStyle = '#3a3428'; g.lineWidth = 3; g.beginPath(); g.moveTo(-380, 120); g.lineTo(-360, 44); g.lineTo(330, 40); g.lineTo(360, 120); g.closePath(); g.fill(); g.stroke(); };
const drawWorld = (g, t) => { if (!on()) return; clock = t; const s = S().s, C = X.C, TS = X.TS;
  if (s == 1 || s == 2) for (let i = 0; i < 3; i++) { const q = clue(i); if (!C.onScreen(q.x, q.y, 120)) continue; g.save(); g.translate(q.x, q.y);
    if (i == 0) { g.fillStyle = 'rgba(58,42,26,.35)'; g.beginPath(); g.ellipse(0, 0, 30, 22, 0, 0, TAU); g.fill(); for (let k = 0; k < 5; k++) bite(g, -28 + k*14, -26 - Math.sin(k/4*Math.PI)*10, 8); }
    else if (i == 1) { g.strokeStyle = 'rgba(150,220,170,.55)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-50, 10); g.quadraticCurveTo(-10, -14, 20, 4); g.quadraticCurveTo(40, 14, 56, -6); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, 4); g.quadraticCurveTo(-10, -16, 14, 0); g.stroke(); }
    else { g.fillStyle = '#8a6a3a'; for (const [cx, cy, r] of [[-14, 2, 7], [4, -6, 5], [12, 6, 6], [-4, 10, 4], [22, -2, 3]]) bite(g, cx, cy, r); g.fillStyle = '#5a8a4a'; bite(g, -14, -1, 4); bite(g, 12, 3, 3); }
    if (!S().c[i]) { g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4 + i)) + ')'; g.beginPath(); g.arc(0, -30, 5, 0, TAU); g.fill(); } g.restore(); }
  if (s == 2) { const q = clue(2); if (C.onScreen(q.x, q.y, 160) && C.kid) C.kid(q.x + 44, q.y + 6, '#e8943a'); }
  if (s == 3 || s == 4) { const a = start(), P = posts(); for (let i = 0; i < NP; i++) { const q = P[i]; if (!C.onScreen(q.x, q.y, 4*TS)) continue; if (ISL.includes(i)) gap(g, q, t); g.fillStyle = '#6b4a2a'; g.fillRect(q.x - 3, q.y - 30, 6, 34); g.fillStyle = R && R.i == i ? '#F9BF01' : '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(q.x - 16, q.y - 44, 32, 16); g.fill(); g.stroke(); }
    if (R) { const fr = front(); if (fr > 0) { g.fillStyle = '#2a2018'; g.beginPath(); g.arc(a.x, a.y, fr, 0, TAU); g.fill(); g.fillStyle = '#efe6d2'; const n = Math.max(8, Math.round(fr*TAU/26)); for (let k = 0; k < n; k++) { const an = k/n*TAU; bite(g, a.x + Math.cos(an)*(fr + 6), a.y + Math.sin(an)*(fr + 6), 11); } } } }   /* everything behind you has been eaten: a dark hole with a bitten edge */
  if (s >= 5) { const c = cliff(); if (C.onScreen(c.x, c.y, 520)) { const k = s >= 6 ? 1 : Math.min(1, Math.max(0, (t - cliffT - 6)/10)); g.save(); g.translate(c.x, c.y); ridge(g); if (s == 5) { g.save(); g.translate(40, 10); g.scale(1.15, 1.15); gecko(g, t, k); g.restore(); } else { g.fillStyle = 'rgba(150,220,170,.5)'; g.beginPath(); g.ellipse(40, 36, 150, 10, 0, 0, TAU); g.fill(); } g.restore(); } } };   /* after the teaser he has gone: only the slime on the ridge, and no mountain */
// the world map: bite marks round the edges (visual only), and the cliffhanger title
const mapFrame = (g, VW, TY) => { if (!on() || S().s < 1) return; const s = S().s, Sz = Math.min(VW - 40, 640 - TY - 96), x = VW/2 - Sz/2, y = TY + 70, n = s >= 6 ? 22 : 6 + s*2; g.save(); g.fillStyle = '#0d1630';
  for (let i = 0; i < n; i++) { const h = Math.sin(i*127.1 + 3.3)*43758.5453, f = h - Math.floor(h), side = i % 4, u = .06 + f*.88, r = 10 + ((i*7) % 5)*2, bx = side == 0 ? x + u*Sz : side == 1 ? x + Sz : side == 2 ? x + u*Sz : x, by = side == 0 ? y : side == 1 ? y + u*Sz : side == 2 ? y + Sz : y + u*Sz; for (let k = -1; k <= 1; k++) bite(g, bx + (side % 2 ? 0 : k*r*.8), by + (side % 2 ? k*r*.8 : 0), r*.62); }
  const dt = clock - cliffT; if (s >= 6 && dt >= 0 && dt < 9) { if (dt < 1.4) { const u = dt/1.4, tx = -200 + u*(VW + 400); g.strokeStyle = '#e88aa0'; g.lineWidth = 70; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx - 260, y + Sz*.62); g.quadraticCurveTo(tx - 100, y + Sz*.3, tx, y + Sz*.5); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 10; g.beginPath(); g.moveTo(tx - 240, y + Sz*.56); g.quadraticCurveTo(tx - 100, y + Sz*.26, tx - 10, y + Sz*.44); g.stroke(); }
    else { g.textAlign = 'center'; g.font = '900 30px ' + (A.font || 'sans-serif'); const a = Math.min(1, (dt - 1.4)/.6); g.globalAlpha = a; g.fillStyle = 'rgba(13,22,48,.85)'; g.fillRect(x, y + Sz/2 - 46, Sz, 92); g.fillStyle = '#F9BF01'; g.fillText('ACT X · THE BIG BITE', VW/2, y + Sz/2 - 4); g.font = '800 16px ' + (A.font || 'sans-serif'); g.fillStyle = '#fff'; g.fillText('COMING SOON', VW/2, y + Sz/2 + 26); g.globalAlpha = 1; g.textAlign = 'left'; } }
  g.restore(); };
const tick = dt => { if (!on()) return; const s = S(); if (s.s == 4 && !R) s.s = 3;   // a reload mid-chase puts you back at the start of it
  if (s.s != 4 || !R) return; R.t += dt; const a = start(), q = posts()[R.i], p = X.p; if (Math.hypot(p.x - q.x, p.y - q.y) < 58) { R.i++; A.sfx && A.sfx('coin'); if (R.i >= NP) { won(); return; } X.C.say('Marker ' + R.i + ' of ' + NP + (ISL.includes(R.i) ? ' · the next one has been bitten off: draw a bridge' : ''), 1.8); }
  if (Math.hypot(p.x - a.x, p.y - a.y) < front() - 24) back(); };
const things = L => { if (!on()) return; const s = S().s;
  if (s == 0) { const q = X.C.quillaAt(); L.push({x:q.x + 40, y:q.y + 30, n:'❕ Quilla: the bitten maps', f:s0}); }
  if (s == 1) for (let i = 0; i < 3; i++) { if (S().c[i]) continue; const q = clue(i); L.push({x:q.x, y:q.y + 26, n:CL[i][2], f:() => take(i)}); }
  if (s == 2) { const q = clue(2); L.push({x:q.x + 44, y:q.y + 36, n:'❕ Royal Guard Mau Mau', f:s2}); }
  if (s == 3) { const q = start(); L.push({x:q.x, y:q.y, n:'❕ Follow the trail', f:go}); }
  if (s == 5) { const q = posts()[NP - 1]; L.push({x:q.x, y:q.y, n:'❕ Look up at the cliff', f:reveal}); } };
const target = () => { if (!on()) return null; const s = S().s, T = a => ({x:a.x, y:a.y, n:'📜'}); if (s == 0) return T(X.C.quillaAt()); if (s == 1) { for (let i = 0; i < 3; i++) if (!S().c[i]) return T(clue(i)); } if (s == 2) return T(clue(2)); if (s == 3) return T(start()); if (s == 4 && R) return T(posts()[R.i]); if (s == 5) return T(posts()[NP - 1]); return null; };
A.snowActX = {gecko, bind:ctx => { X = ctx; }, on, live:() => on() && S().s < 6, busy:() => !!R, goal:() => on() ? goal() : '', things, target, tick, erased, drawWorld, mapFrame,
  row:() => { if (!on()) return null; const s = S().s; return {e:s >= 6 ? '■' : '▶', n:'ACT X · THE BIG BITE (Teaser)', d:s >= 6 ? 'Done · coming soon: the full act' : 'In progress · ' + ['the bitten maps', 'the clues', 'the crumb', 'the trail', 'the chase', 'the cliff'][s]}; },
  adm:{state:() => on() ? {...S(), run:R && {t:R.t, i:R.i, front:front()}, goal:goal(), title:!!(X.W.titles || {})['Taste Tester']} : null, step:n => { S().s = n | 0; R = null; return S().s; }, replay:() => { const s = S(); s.s = 0; s.c = {}; R = null; X.C.save(); return s.s; }, cliffhanger:() => { cliffT = clock; return true; }, pts:() => ({clues:[0, 1, 2].map(clue), start:start(), posts:posts().slice(), cliff:cliff()}), erased:(x, y) => erased(x, y), go:() => { go(); return R; }, time:n => { if (R) R.t = n; return R && {t:R.t, i:R.i, front:front()}; }}};
})();
