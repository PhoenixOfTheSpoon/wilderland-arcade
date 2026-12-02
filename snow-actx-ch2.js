// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 2 "The Great Snow Kingdom Food Drive" (snow-actx-ch2.js) — A.snowActXCh2(api)
// Load BEFORE snow-actx.js, which calls this once it is bound and hands over when W.um.ax2.ch == 2. Chapter 1 done (ch 1, s 2) → talk to Bau Bau at the
// Great Cauldron → ch 2.  s1 THE DRIVE (a stage is 150 units of your own food now) → the bar fills, target ×100 → s2 THE CARAVAN RACE from Pinecrest
// Village to the south gate of Camp Cocoa: 8 markers, 120 s, Dumpling's fullness runs down as the clock does; in time = the caravan fills the bar;
// too slow = he takes a bite (a record, as always), nobody is hurt, and you start the race again → target ×100 → s3 done, title 'Food Drive Hero'.
// NEW FOOD in this chapter (all of it goes in the same basket):
//  - FISHING: three ice-fishing holes (Pinecrest, Emberford, south of Camp Cocoa). A fish is worth 8. Each hole needs 20 s between bites.
//  - BAKING: Nell sends a loaf (10) to the Great Cauldron every 90 s if you ask; jobs pay in loaves too.
//  - COOKING: Fisherman's Pie = fish + potato + cabbage (16) ×3 = 48. Village kitchens: each village has its own cauldron, same recipes.
//  - DONATIONS: each village has a donation crate; every 120 s it gives 10 units of loaves, +1 loaf for every 50 units that village has had from you (max +4).
//  - GROUP FEAST: once per stage, with 60+ units in the basket, the whole camp cooks with you: the basket counts ×1.5.
//  - FOOD JOBS (the board in the cauldron panel): catch 3 fish · cook 2 pies · collect from both villages. Paid once each.
// VILLAGE FOOD LEADERBOARD: in-game only (no Firestore). Feeding at a village's cauldron credits that village; the villages also gather on their own.
// Save: W.um.ax2.c2 {rep:{camp, pine, ember}, cnt:{fish, pie, dp, de}, jobs:{}, feast (stage it was used in), t (seconds played in ch 2), race}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const NP = 8, RACE = 120, NEED = 150, HOLE_CD = 20, LOAF_CD = 90, DON_CD = 120;
const VN = {camp:'Camp Cocoa', pine:'Pinecrest Village', ember:'Emberford'}, RATE = {camp:.25, pine:.35, ember:.3};
A.snowActXCh2 = api => { const {FOOD, S, units, big, jump, P, biteNow, potArt, X} = api; FOOD.f = ['Ice fish', 8, '#8fb8d8']; FOOD.l = ['Nell’s loaf', 10, '#d8a860']; FOOD.pie = ['Fisherman’s Pie', 48, '#c98a4a'];
  const C2 = () => { const s = S(); s.c2 = s.c2 || {rep:{}, cnt:{}, jobs:{}, feast:-1, t:0}; s.c2.rep = s.c2.rep || {}; s.c2.cnt = s.c2.cnt || {}; s.c2.jobs = s.c2.jobs || {}; return s.c2; };
  const x = () => X(), on = () => S().ch == 2, drive = () => on() && S().s == 1;
  let R = null, cd = {}, clock = 0, PO = null; const pc = {};
  const good = (tx, ty) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!x().C.open(tx + a, ty + b)) return false; return true; };
  const spot = (tx, ty) => { const k = tx + ',' + ty; if (pc[k]) return pc[k]; const TS = x().TS; for (let r = 0; r <= 14; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(tx + a, ty + b)) return pc[k] = {x:(tx + a + .5)*TS, y:(ty + b + .5)*TS, tx:tx + a, ty:ty + b}; } return pc[k] = {x:(tx + .5)*TS, y:(ty + .5)*TS, tx, ty}; };
  const V = () => (A.snowExp && A.snowExp.VIL) || {pinev:{x:35, y:172}, emberford:{x:175, y:172}}, vp = k => k == 'pine' ? V().pinev : V().emberford;
  const potAt = k => k == 'camp' ? P([47.5, 88.6]) : spot(vp(k).x + 4, vp(k).y + 5), crateAt = k => spot(vp(k).x - 5, vp(k).y + 5);
  const holes = () => [spot(vp('pine').x + 9, vp('pine').y - 6), spot(vp('ember').x - 9, vp('ember').y - 6), spot(45, 117)];
  const start = () => spot(vp('pine').x + 2, vp('pine').y - 9), end = () => spot(45, 113);
  const posts = () => { if (PO) return PO; const a = start(), e = end(), TS = x().TS, GW = 90, GH = 110, ox = Math.round((a.tx + e.tx)/2) - 45, oy = Math.round((a.ty + e.ty)/2) - 55, seen = new Uint8Array(GW*GH), sx = a.tx - ox, sy = a.ty - oy, q = [[sx, sy]]; seen[sy*GW + sx] = 1;
    for (let h = 0; h < q.length; h++) { const [qx, qy] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || seen[ny*GW + nx] || !x().C.open(nx + ox, ny + oy)) continue; seen[ny*GW + nx] = 1; q.push([nx, ny]); } }
    const firm = (fx, fy) => { for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const xx = fx + c, yy = fy + b; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH || !seen[yy*GW + xx]) return false; } return true; };
    const L = []; for (let i = 0; i < NP; i++) { const f = (i + 1)/NP, w = i == NP - 1 ? 0 : [2, -2, 1, -2, 2, -1, 1, 0][i], gx = sx + (e.tx - a.tx)*f + w, gy = sy + (e.ty - a.ty)*f; let best = null, bd = 1e9;
      for (const [qx, qy] of q) { const d = Math.hypot(qx - gx, qy - gy); if (d < bd && firm(qx, qy) && L.every(o => Math.hypot(o.tx - qx - ox, o.ty - qy - oy) >= 4)) { bd = d; best = [qx, qy]; } }
      const t = best || [Math.round(gx), Math.round(gy)]; L.push({x:(t[0] + ox + .5)*TS, y:(t[1] + oy + .5)*TS, tx:t[0] + ox, ty:t[1] + oy}); }
    return PO = L; };
  const add = (k, n) => { const i = S().inv; i[k] = (i[k] | 0) + n; };
  const ready = (k, sec) => !(cd[k] > clock), wait = (k, sec) => { cd[k] = clock + sec; };
  const fish = i => { if (!ready('h' + i)) return; add('f', 1); C2().cnt.fish = (C2().cnt.fish | 0) + 1; wait('h' + i, HOLE_CD); A.sfx && A.sfx('coin'); x().C.say('A fat ice fish! +1 (worth 8). The hole needs a moment before the next one', 2.4); x().C.save(); };
  const loaf = () => { if (!ready('loaf')) return false; add('l', 1); wait('loaf', LOAF_CD); A.sfx && A.sfx('coin'); x().C.say('Nell sends over a loaf, still warm. +1 (worth 10)', 2.4); x().C.save(); return true; };
  const donN = k => 1 + Math.min(4, Math.floor((C2().rep[k] | 0)/50));
  const donate = k => { if (!ready('d' + k)) return 0; const n = donN(k); add('l', n); C2().cnt[k == 'pine' ? 'dp' : 'de'] = 1; wait('d' + k, DON_CD); A.sfx && A.sfx('coin'); x().C.say(VN[k] + ' gives ' + n + ' loa' + (n == 1 ? 'f' : 'ves') + '. The more of your food goes into their cauldron, the more they give', 3.4); x().C.save(); return n; };
  const pie = () => { const i = S().inv; if (!(i.f > 0 && i.p > 0 && i.c > 0)) return false; i.f--; i.p--; i.c--; add('pie', 1); C2().cnt.pie = (C2().cnt.pie | 0) + 1; S().rec = S().rec || {}; S().rec.pie = 1; A.sfx && A.sfx('coin'); x().C.say('Fisherman’s Pie! Fish, potato and cabbage are worth 16 apart and 48 together', 2.6); x().C.save(); return true; };
  const JOBS = [['fish', 'Catch 3 ice fish', () => [C2().cnt.fish | 0, 3], '2 loaves', () => add('l', 2)], ['pie', 'Cook 2 Fisherman’s Pies', () => [C2().cnt.pie | 0, 2], '400 Frost Crystals', () => x().C.give({frost:400})], ['don', 'Collect a donation from both villages', () => [(C2().cnt.dp | 0) + (C2().cnt.de | 0), 2], '400 Frost Crystals and 2 loaves', () => { x().C.give({frost:400}); add('l', 2); }]];
  const claim = j => { const pr = j[2](); if (C2().jobs[j[0]] || pr[0] < pr[1]) return false; C2().jobs[j[0]] = 1; j[4](); A.sfx && A.sfx('coin'); x().C.say('Food job done: ' + j[1] + ' · ' + j[3], 3); x().C.save(); return true; };
  const board = () => { const c = C2(), per = S().target/NEED; return Object.keys(VN).map(k => ({k, n:VN[k], v:(c.t*RATE[k] + (c.rep[k] | 0)*3)*per})).sort((a, b) => b.v - a.v); };
  // feeding: the basket goes into the cauldron you are standing at; that village gets the credit
  const fed = (u, k) => { C2().rep[k] = (C2().rep[k] | 0) + u; };
  const feast = () => { const s = S(), u = units(); if (C2().feast == s.stage || u < 60 || !drive() || s.s != 1) return 0; C2().feast = s.stage; x().C.say('A GROUP FEAST: the whole camp cooks with you. The basket counts one and a half times', 3.4); return 1.5; };
  const intro = () => x().scene([
    [...x().BAU, 'A hundred times more. So be it. Every village in the kingdom: Pinecrest, Emberford, Camp Cocoa. Whoever feeds him the most shall have... the honour of having fed him the most.', ''],
    [...['Royal Guard Mau Mau', 'mau'], 'And a trophy. There ought to be a trophy. An edible one.', ''],
    [...x().NAR, 'CHAPTER 2: “The Great Snow Kingdom Food Drive”. New: ice-fishing holes, loaves from Nell, donation crates and cauldrons in the villages, the Fisherman’s Pie, food jobs and one group feast. The food leaderboard is in the cauldron panel.', '']],
    () => { const s = S(); s.ch = 2; s.s = 1; s.sat = Math.max(s.sat, 70); C2(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P([47.5, 88.6]));
  const full = () => { const s = S(); if (s.s == 1) x().scene([
      [...x().NAR, 'Three villages’ worth of supper goes in. Dumpling does not even sit up.', ''],
      [...['Dumpling', 'dump'], 'Appetizer.', ''], [...['Dumpling', 'dump'], 'Still need a hundred times more.', ''],
      [...x().BAU, 'Then Pinecrest must send everything it has, all at once. A caravan. Keeper, go and lead it in. He is getting hungrier by the minute.', '']],
      () => { jump(100); s.s = 2; s.sat = 80; x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P([47.5, 88.6]));
    else x().scene([
      [...x().NAR, 'The Pinecrest caravan rolls up to the south gate: forty sleds, nose to tail. Dumpling opens one eye. Then his mouth.', ''],
      [...['Dumpling', 'dump'], 'Snack.', ''], [...['Dumpling', 'dump'], 'Still need a hundred times more.', ''],
      [...x().BAU, '...Then the Heartland is not enough. We shall have to ask the eight realms.', ''],
      [...x().NAR, 'CHAPTER 2 is done. New title: Food Drive Hero. Chapter 3, Feeding Frenzy Across the Realms, arrives in a coming update. Dumpling is chewing, for now.', '']],
      () => { jump(100); s.s = 3; s.sat = 100; C2().race = 1; x().W.titles = x().W.titles || {}; x().W.titles['Food Drive Hero'] = 1; x().C.give({frost:2500, xp:2500}); x().C.save(); A.sfx && A.sfx('win'); }, end()); };
  const go = () => { const a = start(); R = {t:0, i:0}; x().p.x = a.x; x().p.y = a.y + 30; S().sat = 100; A.sfx && A.sfx('bad'); x().C.say('THE CARAVAN RACE: 8 markers to the south gate of Camp Cocoa. He gets hungrier every second', 5); };
  const late = () => { const a = start(); R = null; biteNow(); x().p.x = a.x; x().p.y = a.y + 40; x().C.say('Too slow: he could not wait and took a bite out of something. Nobody is hurt. The caravan turns round to try again', 6); };
  const arrive = () => { R = null; const s = S(); s.fed = s.target; fed(NEED, 'pine'); A.sfx && A.sfx('win'); full(); };
  const goal = () => { const s = S(); return s.s == 1 ? 'THE GREAT FOOD DRIVE: fish, bake, cook and collect; feed him at any cauldron (' + big(s.fed) + ' / ' + big(s.target) + ')' : s.s == 2 ? (R ? 'THE CARAVAN RACE: marker ' + (R.i + 1) + ' of ' + NP + ' · ' + Math.max(0, Math.ceil(RACE - R.t)) + ' s' : 'Lead the Pinecrest caravan: go to Pinecrest Village') : ''; };
  const potRows = k => { const s = S(), c = C2(), i = s.inv, lb = board(); return [
    {e:'◆', n:'Cook a Fisherman’s Pie', d:'1 fish + 1 potato + 1 cabbage (16) become one pie (48)', btn:'Cook', ok:i.f > 0 && i.p > 0 && i.c > 0, fn:() => { pie(); }},
    ...(k == 'camp' ? [{e:'·', n:'Ask Nell for a loaf', d:ready('loaf') ? 'Fresh from the bakery (worth 10)' : 'The next batch is in the oven', btn:'Ask', ok:ready('loaf'), fn:() => { loaf(); }}] : []),
    ...(k == 'camp' && s.s == 1 ? [{e:'◇', n:'Hold a group feast (once per stage)', d:c.feast == s.stage ? 'Held already this stage' : 'Needs 60 food in the basket; then everything in it counts ×1.5 when you feed him', btn:'Feast', ok:c.feast != s.stage && units() >= 60, fn:() => { api.feastNext(feast()); }}] : []),
    ...JOBS.map(j => { const pr = j[2](), g = !!c.jobs[j[0]]; return {e:g ? '■' : '□', n:'Food job: ' + j[1], d:g ? 'Done and paid' : Math.min(pr[0], pr[1]) + ' / ' + pr[1] + ' · pays ' + j[3], btn:g ? '' : 'Claim', ok:!g && pr[0] >= pr[1], fn:() => { claim(j); }}; }),
    {e:'·', n:'VILLAGE FOOD LEADERBOARD', d:lb.map((q, n) => (n + 1) + '. ' + q.n + ' ' + big(q.v)).join('  ·  ')}]; };
  const things = (L, openPot) => { if (!on()) return; const s = S();
    if (drive() && !R) { for (const k of ['pine', 'ember']) { const a = potAt(k); L.push({x:a.x, y:a.y + 30, n:VN[k] + ' cauldron', f:() => openPot(k)}); const c = crateAt(k); if (ready('d' + k)) L.push({x:c.x, y:c.y + 20, n:'Donation crate', f:() => donate(k)}); }
      holes().forEach((h, i) => { if (ready('h' + i)) L.push({x:h.x, y:h.y + 22, n:'Fish here', f:() => fish(i)}); }); }
    if (s.s == 2 && !R) { const a = start(); L.push({x:a.x, y:a.y, n:'❕ Lead the caravan', f:go}); } };
  const target = () => { const s = S(), T = a => ({x:a.x, y:a.y, n:'📜'}); if (s.s == 2) return R ? T(posts()[R.i]) : T(start()); if (s.s == 1) return units() >= 40 ? T(potAt('camp')) : T(holes()[2]); return null; };
  const tick = (dt, busy) => { if (!on()) return; if (drive() && !busy) C2().t += Math.min(dt, .1); if (!R) return; R.t += Math.min(dt, .1); S().sat = Math.max(1, 100*(1 - R.t/RACE)); const q = posts()[R.i], p = x().p; if (Math.hypot(p.x - q.x, p.y - q.y) < 60) { R.i++; A.sfx && A.sfx('coin'); if (R.i >= NP) { arrive(); return; } x().C.say('Marker ' + R.i + ' of ' + NP + ' · ' + Math.ceil(RACE - R.t) + ' s left', 1.6); } if (R && R.t >= RACE) late(); };
  const dot = (g, px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  const sled = (g, n) => { for (let i = 0; i < n; i++) { g.save(); g.translate(-i*46, i*4); g.fillStyle = '#6b4a2a'; g.fillRect(-18, 6, 36, 4); g.fillStyle = '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(-14, -10, 28, 16); g.fill(); g.stroke(); g.fillStyle = '#d8a860'; dot(g, -5, -12, 6); g.fillStyle = '#c0392b'; dot(g, 6, -12, 5); g.restore(); } };
  const drawWorld = (g, t) => { if (!on()) return; clock = t; const C = x().C, s = S();
    if (drive()) { for (const k of ['pine', 'ember']) { const a = potAt(k); if (C.onScreen(a.x, a.y, 120)) { g.save(); g.translate(a.x, a.y); g.scale(.8, .8); potArt(g, t); g.restore(); } const c = crateAt(k); if (C.onScreen(c.x, c.y, 80)) { g.save(); g.translate(c.x, c.y); g.globalAlpha = ready('d' + k) ? 1 : .45; g.fillStyle = '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(-18, -16, 36, 26); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-18, -3); g.lineTo(18, -3); g.stroke(); g.fillStyle = '#d8a860'; dot(g, -6, -20, 7); dot(g, 7, -19, 6); g.restore(); } }
      holes().forEach((h, i) => { if (!C.onScreen(h.x, h.y, 80)) return; g.save(); g.translate(h.x, h.y); g.fillStyle = '#dfeaf2'; g.beginPath(); g.ellipse(0, 0, 26, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#2a5a8a'; g.beginPath(); g.ellipse(0, 0, 18, 8, 0, 0, TAU); g.fill(); g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 6); g.lineTo(6, -30); g.stroke(); g.strokeStyle = '#eee'; g.lineWidth = 1; g.beginPath(); g.moveTo(6, -30); g.lineTo(2, -2 + Math.sin(t*3 + i)*2); g.stroke(); if (ready('h' + i)) { g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4 + i)) + ')'; dot(g, 0, -40, 4); } g.restore(); }); }
    if (s.s == 2) { const a = start(), P8 = posts(); if (!R && C.onScreen(a.x, a.y, 260)) { g.save(); g.translate(a.x - 30, a.y - 10); sled(g, 4); g.restore(); }
      for (let i = 0; i < NP; i++) { const q = P8[i]; if (!C.onScreen(q.x, q.y, 80)) continue; g.fillStyle = '#6b4a2a'; g.fillRect(q.x - 3, q.y - 34, 6, 38); g.fillStyle = R && R.i == i ? '#F9BF01' : i == NP - 1 ? '#7fe08a' : '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x + 3, q.y - 34); g.lineTo(q.x + 30, q.y - 26); g.lineTo(q.x + 3, q.y - 18); g.closePath(); g.fill(); g.stroke(); }
      if (R) { const p = x().p; g.save(); g.translate(p.x - 40, p.y + 6); sled(g, 3); g.restore(); } } };
  return {on, drive, need:() => NEED, intro, full, fed, goal, potRows, things, target, tick, drawWorld, live:() => on() && S().s < 3, done:() => on() && S().s >= 3, running:() => !!R, startName:'❕ Bau Bau: every village', startGoal:'Bau Bau is calling every village to the Great Cauldron. Talk to him there',
    row:() => { const s = S(); return {e:'▶', n:'ACT X · THE BIG BITE', d:s.s >= 3 ? 'Chapter 2 of 8 done · chapter 3 is still being cooked' : 'Chapter 2 of 8 · “The Great Snow Kingdom Food Drive” · ' + (s.s == 2 ? 'the caravan race' : 'fed ' + big(s.fed) + ' / ' + big(s.target))}; },
    adm:{state:() => ({...C2(), rep:{...C2().rep}, cnt:{...C2().cnt}, jobs:{...C2().jobs}, run:R && {t:R.t, i:R.i}, board:board().map(q => [q.k, big(q.v)])}), pts:() => ({holes:holes(), pots:{pine:potAt('pine'), ember:potAt('ember')}, crates:{pine:crateAt('pine'), ember:crateAt('ember')}, start:start(), end:end(), posts:posts().slice()}), go:() => { go(); return true; }, time:n => { if (R) R.t = n; return R && R.t; }, ready:() => { cd = {}; return true; }, fish:i => { fish(i | 0); return S().inv.f | 0; }, donate:k => donate(k ? 'ember' : 'pine'), pie:() => pie(), claim:id => { const j = JOBS[id | 0]; return j ? claim(j) : null; }}}; };
})();
