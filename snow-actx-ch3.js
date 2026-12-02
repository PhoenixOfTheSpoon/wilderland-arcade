// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 3 "Feeding Frenzy Across the Realms" (snow-actx-ch3.js) — A.snowActXCh3(api)
// Load BEFORE snow-actx.js. Chapter 2 done → Bau Bau at the Great Cauldron → ch 3. Eight caravans, one from each Frontier realm, each a short ESCORT
// of 5 markers starting near the realm's first region stone (mark f_<realm>0, +12, -10) and heading east. Three kinds:
//  - 'raid' (six realms): 100 s; RIVAL RAIDERS jump the caravan at markers 2 and 4 (Snow Goons in bandit masks; whether they work for Rocco is a joke
//    the game never settles). Your usual hearts and knockout rule apply to the fight. Out of time = one bite (a record), then try again.
//  - 'boat' (the Drowned Fjords): by ice-boat. You move 60% faster and there are no raiders, but only 40 s.
//  - 'fire' (the Frostfire Badlands): no clock; a line of fire follows the caravan from the start (5 s head start). Caught = back to the start, no damage.
// Each caravan brought in puts 11.875% of the target on the bar (8 caravans = 95% = full); your own food still counts too (a stage is 400 units here).
// Every realm also has a REALM CAULDRON by its caravan (the same kitchen as Camp Cocoa's). Full bar → "Still need a hundred times more." → ch 3 done:
// +3000 Frost Crystals and the Feast Sled mount skin (W.um.ax2.c3.sled = 1: a saved flag, no drawing yet).
// Save: W.um.ax2.c3 {done:{realm:1}, sled}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const RL = [['glacier', 'Shattered Glacier', 'raid'], ['aurora', 'Aurora Highlands', 'raid'], ['badlands', 'Frostfire Badlands', 'fire'], ['fjords', 'Drowned Fjords', 'boat'], ['reaches', 'Evergreen Reaches', 'raid'], ['tundra', 'Silent Tundra', 'raid'], ['oldk', 'The Old Kingdoms', 'raid'], ['starfall', 'Starfall Wastes', 'raid']];
const NP = 5, GAP = 6, T_RAID = 100, T_BOAT = 40, HEAD = 5, FIRE = 62, SHARE = .11875, NEED = 400;
A.snowActXCh3 = api => { const {S, units, big, jump, P, biteNow, potArt, X} = api; const x = () => X();
  const C3 = () => { const s = S(); s.c3 = s.c3 || {done:{}}; s.c3.done = s.c3.done || {}; return s.c3; };
  const on = () => S().ch == 3, drive = () => on() && S().s == 1, nDone = () => Object.keys(C3().done).length;
  let R = null, joked = false; const pc = {}, PO = {};
  const good = (tx, ty) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!x().C.open(tx + a, ty + b)) return false; return true; };
  const spot = (tx, ty) => { const k = tx + ',' + ty; if (pc[k]) return pc[k]; const TS = x().TS; for (let r = 0; r <= 14; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(tx + a, ty + b)) return pc[k] = {x:(tx + a + .5)*TS, y:(ty + b + .5)*TS, tx:tx + a, ty:ty + b}; } return pc[k] = {x:(tx + .5)*TS, y:(ty + .5)*TS, tx, ty}; };
  const mark = k => x().C.FR.MARKS.find(q => q.id == 'f_' + RL[k][0] + '0');
  const start = k => { const m = mark(k); return spot(m.x + 12, m.y - 10); }, potAt = k => { const m = mark(k); return spot(m.x + 7, m.y - 13); };
  const posts = k => { if (PO[k]) return PO[k]; const a = start(k), TS = x().TS, GW = 70, GH = 50, ox = a.tx - 12, oy = a.ty - 25, seen = new Uint8Array(GW*GH), sx = 12, sy = 25, q = [[sx, sy]]; seen[sy*GW + sx] = 1;
    for (let h = 0; h < q.length; h++) { const [qx, qy] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || seen[ny*GW + nx] || !x().C.open(nx + ox, ny + oy)) continue; seen[ny*GW + nx] = 1; q.push([nx, ny]); } }
    const firm = (fx, fy) => { for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const xx = fx + c, yy = fy + b; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH || !seen[yy*GW + xx]) return false; } return true; };
    const L = []; for (let i = 0; i < NP; i++) { const gx = sx + (i + 1)*GAP, gy = sy + [2, -2, 1, -2, 0][i]; let best = null, bd = 1e9; for (const [qx, qy] of q) { const d = Math.hypot(qx - gx, qy - gy); if (d < bd && firm(qx, qy) && Math.hypot(qx - sx, qy - sy) >= 4 && L.every(o => Math.hypot(o.tx - qx - ox, o.ty - qy - oy) >= 4)) { bd = d; best = [qx, qy]; } }
      const t = best || [gx, gy]; L.push({x:(t[0] + ox + .5)*TS, y:(t[1] + oy + .5)*TS, tx:t[0] + ox, ty:t[1] + oy}); }
    return PO[k] = L; };
  const limit = k => RL[k][2] == 'boat' ? T_BOAT : RL[k][2] == 'raid' ? T_RAID : 0, front = () => R && RL[R.k][2] == 'fire' ? Math.max(0, (R.t - HEAD)*FIRE) : 0;
  const raid = k => { const q = posts(k)[Math.min(NP - 1, R.i)]; for (let n = 0; n < 2; n++) x().C.spawn('goon', q.x + (n ? 70 : -70), q.y - 60); A.sfx && A.sfx('bad');
    if (!joked) { joked = true; x().C.say('RAIDERS! Bandit masks, striped tails. “We are NOT with Rocco. We have never heard of Rocco. Rocco says hi.”', 6); } else x().C.say('Raiders on the caravan!', 2.4); };
  const go = k => { const a = start(k), m = RL[k][2]; R = {k, t:0, i:0}; x().p.x = a.x; x().p.y = a.y + 30; A.sfx && A.sfx('bad'); x().C.say(m == 'boat' ? 'BY ICE-BOAT: 5 markers in ' + T_BOAT + ' s. The boat is fast: hold on' : m == 'fire' ? 'THROUGH THE FIRE: 5 markers. The fire is following the sleds. Do not let it catch you' : 'ESCORT: 5 markers in ' + T_RAID + ' s. Somebody else wants this food', 5); };
  const again = msg => { const a = start(R.k); R = null; x().p.x = a.x; x().p.y = a.y + 40; x().C.say(msg, 6); A.sfx && A.sfx('bad'); };
  const arrive = () => { const k = R.k, s = S(); R = null; C3().done[k] = 1; s.fed = Math.min(s.target, s.fed + s.target*SHARE); s.sat = Math.min(100, s.sat + 30); A.sfx && A.sfx('win'); x().C.give({frost:300, xp:300}); x().C.say('The ' + RL[k][1] + ' caravan is through! ' + nDone() + ' / 8 · ' + big(s.fed) + ' / ' + big(s.target), 4); if (s.fed >= s.target*.95) full(); else x().C.save(); };
  const intro = () => x().scene([
    [...x().BAU, 'The Heartland is eaten out. So: the eight realms. Each of them owes this kingdom a caravan, and tonight I am collecting.', ''],
    [...['Royal Guard Mau Mau', 'mau'], 'I shall guard the route, my lord. From here. Next to the cauldron. It is the most dangerous part of the route.', ''],
    [...x().NAR, 'CHAPTER 3: “Feeding Frenzy Across the Realms”. A caravan is waiting in every Frontier realm, near its first region stone. Six go by road (watch for raiders), the Fjords go by ice-boat, and the Badlands go through fire.', '']],
    () => { const s = S(); s.ch = 3; s.s = 1; s.sat = Math.max(s.sat, 70); C3(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P([47.5, 88.6]));
  const full = () => x().scene([
    [...x().NAR, 'Eight realms’ worth of caravans draw up in a line that reaches the horizon. Dumpling looks along it, slowly, the way you look along a shelf.', ''],
    [...['Dumpling', 'dump'], 'Canapés.', ''], [...['Dumpling', 'dump'], 'Still need a hundred times more.', ''],
    [...x().BAU, '...Nell. Somebody fetch Nell. We do not need more food. We need BETTER food.', ''],
    [...x().NAR, 'CHAPTER 3 is done. You earned the Feast Sled. Chapter 4, The Cooking Contest of the Century, arrives in a coming update.', '']],
    () => { const s = S(); jump(100); s.s = 2; s.sat = 100; C3().sled = 1; x().C.give({frost:3000, xp:3000}); x().C.save(); A.sfx && A.sfx('win'); }, P([47.5, 88.6]));
  const goal = () => { const s = S(); if (s.s != 1) return ''; if (R) { const m = RL[R.k][2]; return 'CARAVAN (' + RL[R.k][1] + '): marker ' + (R.i + 1) + ' of ' + NP + (m == 'fire' ? ' · stay ahead of the fire' : ' · ' + Math.max(0, Math.ceil(limit(R.k) - R.t)) + ' s'); } return 'FEEDING FRENZY: bring in the caravans of the eight realms (' + nDone() + ' / 8) · ' + big(s.fed) + ' / ' + big(s.target); };
  const things = (L, openPot) => { if (!drive() || R) return; for (let k = 0; k < RL.length; k++) { if (!mark(k)) continue; const c = potAt(k); L.push({x:c.x, y:c.y + 30, n:RL[k][1] + ' cauldron', f:() => openPot('r' + k)}); if (!C3().done[k]) { const a = start(k); L.push({x:a.x, y:a.y, n:'❕ Escort the caravan', f:() => go(k)}); } } };
  const target = () => { const T = a => ({x:a.x, y:a.y, n:'📜'}); if (S().s != 1) return null; if (R) return T(posts(R.k)[R.i]); const p = x().p; let best = null, bd = 1e12; for (let k = 0; k < RL.length; k++) { if (C3().done[k] || !mark(k)) continue; const a = start(k), d = Math.hypot(a.x - p.x, a.y - p.y); if (d < bd) { bd = d; best = a; } } return best ? T(best) : T(P([47.5, 88.6])); };
  const tick = (dt, busy) => { if (!on() || !R) return; const d = Math.min(dt, .1), p = x().p, m = RL[R.k][2]; R.t += d;
    if (m == 'boat') { const nx = p.x + p.vx*.6*d, ny = p.y + p.vy*.6*d; if (x().C.open(Math.floor(nx/x().TS), Math.floor(ny/x().TS))) { p.x = nx; p.y = ny; } }
    const q = posts(R.k)[R.i]; if (Math.hypot(p.x - q.x, p.y - q.y) < 58) { R.i++; A.sfx && A.sfx('coin'); if (R.i >= NP) { arrive(); return; } if (m == 'raid' && (R.i == 1 || R.i == 3)) raid(R.k); else x().C.say('Marker ' + R.i + ' of ' + NP, 1.4); }
    if (m == 'fire') { const a = start(R.k); if (Math.hypot(p.x - a.x, p.y - a.y) < front() - 24) again('The fire got round the sleds. Everybody jumps clear, a bit singed and very cross. Nobody is hurt: start again'); }
    else if (R.t >= limit(R.k)) { biteNow(); again('Too slow: he could not wait and took a bite out of something. Nobody is hurt. The caravan lines up again'); } };
  const dot = (g, px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  const sled = (g, n) => { for (let i = 0; i < n; i++) { g.save(); g.translate(-i*46, i*4); g.fillStyle = '#6b4a2a'; g.fillRect(-18, 6, 36, 4); g.fillStyle = '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(-14, -10, 28, 16); g.fill(); g.stroke(); g.fillStyle = '#d8a860'; dot(g, -5, -12, 6); g.fillStyle = '#8fd6c0'; dot(g, 6, -12, 5); g.restore(); } };
  const boat = g => { g.fillStyle = '#7a5a3a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-40, 8); g.lineTo(34, 8); g.lineTo(48, -2); g.lineTo(-34, -2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f2ead8'; g.beginPath(); g.moveTo(-4, -4); g.lineTo(-4, -54); g.lineTo(30, -8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c0d8e8'; g.fillRect(-38, 10, 80, 3); };
  const drawWorld = (g, t) => { if (!drive()) return; const C = x().C;
    for (let k = 0; k < RL.length; k++) { if (!mark(k)) continue; const c = potAt(k); if (C.onScreen(c.x, c.y, 120)) { g.save(); g.translate(c.x, c.y); g.scale(.8, .8); potArt(g, t); g.restore(); }
      if (!C3().done[k] && !(R && R.k == k)) { const a = start(k); if (C.onScreen(a.x, a.y, 240)) { g.save(); g.translate(a.x - 34, a.y - 12); if (RL[k][2] == 'boat') boat(g); else sled(g, 3); g.restore(); } } }
    if (R) { const k = R.k, P5 = posts(k), a = start(k), m = RL[k][2], fr = front();
      if (fr > 0) { g.fillStyle = 'rgba(40,24,16,.85)'; g.beginPath(); g.arc(a.x, a.y, fr, 0, TAU); g.fill(); const n = Math.max(8, Math.round(fr*TAU/30)); for (let i = 0; i < n; i++) { const an = i/n*TAU, fl = 10 + Math.sin(t*9 + i*1.7)*5; g.fillStyle = i % 2 ? '#f29a2e' : '#e8663a'; g.beginPath(); g.moveTo(a.x + Math.cos(an)*(fr - 8), a.y + Math.sin(an)*(fr - 8)); g.lineTo(a.x + Math.cos(an + .5/n*TAU)*(fr + fl), a.y + Math.sin(an + .5/n*TAU)*(fr + fl)); g.lineTo(a.x + Math.cos(an + 1/n*TAU)*(fr - 8), a.y + Math.sin(an + 1/n*TAU)*(fr - 8)); g.closePath(); g.fill(); } }
      for (let i = 0; i < NP; i++) { const q = P5[i]; if (!C.onScreen(q.x, q.y, 80)) continue; g.fillStyle = '#6b4a2a'; g.fillRect(q.x - 3, q.y - 34, 6, 38); g.fillStyle = R.i == i ? '#F9BF01' : i == NP - 1 ? '#7fe08a' : '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x + 3, q.y - 34); g.lineTo(q.x + 30, q.y - 26); g.lineTo(q.x + 3, q.y - 18); g.closePath(); g.fill(); g.stroke(); }
      const p = x().p; g.save(); if (m == 'boat') { g.translate(p.x, p.y + 12); boat(g); } else { g.translate(p.x - 40, p.y + 6); sled(g, 2); } g.restore(); } };
  return {on, drive, need:() => NEED, intro, full, fed:() => {}, goal, potRows:() => [{e:'·', n:'CARAVANS IN', d:RL.map((r, k) => r[1] + (C3().done[k] ? ' (in)' : ' (waiting)')).join('  ·  ')}], things, target, tick, drawWorld, live:() => on() && S().s < 2, done:() => on() && S().s >= 2, running:() => !!R,
    startName:'❕ Bau Bau: the eight realms', startGoal:'The Heartland is eaten out. Bau Bau has a plan: talk to him at the Great Cauldron',
    row:() => { const s = S(); return {e:'▶', n:'ACT X · THE BIG BITE', d:s.s >= 2 ? 'Chapter 3 of 8 done · chapter 4 is still being cooked' : 'Chapter 3 of 8 · “Feeding Frenzy Across the Realms” · caravans ' + nDone() + ' / 8'}; },
    adm:{state:() => ({done:{...C3().done}, n:nDone(), sled:C3().sled, run:R && {k:R.k, t:R.t, i:R.i, front:front(), kind:RL[R.k][2]}}), pts:k => ({start:start(k | 0), pot:potAt(k | 0), posts:posts(k | 0).slice(), kind:RL[k | 0][2]}), go:k => { go(k | 0); return true; }, time:n => { if (R) R.t = n; return R && R.t; }, win:() => { if (R) arrive(); return nDone(); }, realms:() => RL.map(r => r[0])}}; };
})();
