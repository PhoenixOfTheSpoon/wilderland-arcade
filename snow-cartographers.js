// Wilderland Arcade · Snow Kingdom · FRONTIER PART 3b: THE CARTOGRAPHERS' GUILD (snow-cartographers.js)
// A cartographer camps by the region stone of each of the 48 Frontier regions. Do their jobs, then BUY the region's real map
// (Frost Crystals + snowflakes, dearer the further out; the Map Room makes it cheaper). Near regions need 1 job, middle 2, far 3.
// Jobs (picked per region from the fixed seed, so they're the same for everyone): survey 3 flag posts · find the lost apprentice ·
// win back a lost map page from monsters · sketch from the viewpoint · read the ruin stones in the right order.
// Every region also has a VIEWPOINT cairn anyone can climb (E): it sketches a wide circle of the map around it.
// Save: W.fr.cq {region:{i:job index, s:progress, done:1}}, W.fr.vp {region:1}. Prices live in snow-balance.js (A.SB.maps).
// snow-world calls A.snowCarto(C) → {things, tick, draw, target, adm}. Loaded after snow-maps.js.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const FIRST = ['Wynn', 'Odile', 'Bram', 'Sefa', 'Tolly', 'Ines', 'Kaito', 'Marda', 'Pell', 'Rook', 'Anya', 'Dov', 'Lumi', 'Corin', 'Hesper', 'Jory'], COL = ['#7a5a3a', '#3a6a7a', '#6a4a7a', '#4a7a4a', '#8a4a3a', '#3a4a8a'];
const JOBS = ['survey', 'apprentice', 'page', 'view', 'ruins'];
A.snowCarto = C => { const {W, FR, TS, p, MAPS} = C, F = W.fr = W.fr || {v:1}; F.cq = F.cq || {}; F.vp = F.vp || {};
  const SB = (A.SB && A.SB.maps) || {frost:[150, 400, 900], flakes:[20000, 60000, 150000], roomCut:.03, roomMax:.3, quest:{frost:[40, 70, 110], xp:[150, 260, 400]}};
  const hash = (a, b, s) => { let h = (a*374761393 + b*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const px = q => ({x:(q.x + .5)*TS, y:(q.y + .5)*TS}), open = (x, y) => { const v = C.tileAt(x, y); return !C.SOLID[v] && v != C.T.WATER && v != C.T.HOLE; };
  const snap = (x, y) => { x = Math.round(x); y = Math.round(y); for (let r = 0; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) != r) continue; if (open(x + dx, y + dy) && FR.regionAt(x + dx, y + dy) != 'f_edge') return {x:x + dx, y:y + dy}; } return {x, y}; };
  // everything about one region's camp, worked out the first time you come near (and the same for every player)
  const cache = {}; const camp = m => { if (cache[m.id]) return cache[m.id]; const i = FR.MARKS.indexOf(m), band = (+m.id.slice(-1)) >> 1, at = snap(m.x + 2, m.y + 1), rnd = k => hash(i, k, 91);
    const spot = (k, d) => { const a = rnd(k)*TAU, q = snap(m.x + Math.cos(a)*d, m.y + Math.sin(a)*d); return q; };
    const first = Math.floor(rnd(1)*JOBS.length), jobs = []; for (let j = 0; j <= band; j++) jobs.push(JOBS[(first + j*2) % JOBS.length]);
    const pool = (FR.REG[m.id] || {}).pool || ['pup'];
    return cache[m.id] = {m, i, band, at, name:'Cartographer ' + FIRST[i % FIRST.length], col:COL[i % COL.length], jobs, view:spot(20, 34), pool,
      pts:{survey:[spot(31, 20), spot(32, 30), spot(33, 26)], apprentice:[spot(41, 46)], page:[spot(51, 40)], view:[spot(20, 34)], ruins:[spot(61, 28)]}, order:[0, 1, 2].sort((a, b) => rnd(70 + a) - rnd(70 + b))}; };
  const near = () => { const tx = p.x/TS, ty = p.y/TS; return FR.MARKS.filter(m => Math.abs(m.x - tx) < 90 && Math.abs(m.y - ty) < 90).map(camp); };
  const st = c => F.cq[c.m.id] || (F.cq[c.m.id] = {i:0, s:0}), job = c => { const s = st(c); return s.done ? null : c.jobs[s.i] || null; };
  const price = c => { const cut = Math.min(SB.roomMax, SB.roomCut*C.mapRoom()); return {frost:Math.round(SB.frost[c.band]*(1 - cut)), flakes:Math.round(SB.flakes[c.band]*(1 - cut))}; };
  const WHO = c => [c.name, 'kid:' + c.name], NAR = ['', 'snow'];
  const RUNE = ['the short stone', 'the tall stone', 'the cracked stone'];
  const ASK = {survey:c => 'Three survey flags need planting around here and my knees are not what they were. Walk to each flag post and press E.', apprentice:c => 'My apprentice went to measure a hill two days ago. They have my good pencil. Please find them.',
    page:c => 'The wind took a page of my map and some monsters are sitting on it. Rudely. Would you get it back?', view:c => 'Climb the viewpoint cairn for me and take a good long look. What you see, I can draw.',
    ruins:c => 'There are three old stones in the ruin: read them in this order: ' + c.order.map(k => RUNE[k]).join(', then ') + '. Wrong order and they go quiet, so start again.'};
  const DONE = {survey:'Three clean sightlines! Now I can measure properly.', apprentice:'There you are! …You sharpened my good pencil down to a stub.', page:'My page! A bit chewed. I’ll draw around the tooth marks.', view:'Hills there, a river there… yes. YES. I can draw that.', ruins:'They sang for you? The old makers put the roads right there in the song.'};
  let hunt = null, follow = null, runeAt = 0;
  const finishJob = c => { const s = st(c), b = c.band; C.talk([[...WHO(c), DONE[c.jobs[s.i]], 'happy']], () => { s.i++; s.s = 0; C.give({frost:SB.quest.frost[b], xp:SB.quest.xp[b]}); follow = null; hunt = null; runeAt = 0; C.save(); A.sfx && A.sfx('win');
      if (C.onJob) C.onJob(c); C.say(s.i >= c.jobs.length ? '🗺 ' + c.name + ' can now sell you the map of ' + c.m.n : '📜 Job done! ' + c.name + ' has one more job for you', 3.2); }); };
  const buy = c => { const s = st(c), pr = price(c); if (!C.canPay(pr)) { C.say('The map of ' + c.m.n + ' costs ' + C.costTxt(pr), 2.6); A.sfx && A.sfx('bad'); return; } C.pay(pr); s.done = 1; MAPS.give(c.m.id); C.stat('snowMaps', Object.keys(F.maps || {}).length, 'max'); C.save(); A.sfx && A.sfx('win');
    C.talk([[...WHO(c), 'One map of ' + c.m.n + ', inked and dried. Roads, rivers and every hill. The treasure you’ll have to find yourself.', 'happy'], [...NAR, '🗺 You bought the map of ' + c.m.n + '! Open the world map to see it in full colour.', '']]); };
  const talkTo = c => { const s = st(c), j = job(c); if (s.done) return C.talk([[...WHO(c), 'How is my map holding up? Mind the edges, they smudge.', 'happy']]);
    if (!j) { const pr = price(c); return C.openPanel(() => ({title:'🗺 ' + c.name, sub:'The real map of ' + c.m.n + ': terrain, roads and landmarks in full colour. (Chests and secrets are never on it.)', rows:[{e:'🗺', n:'Map of ' + c.m.n, d:C.mapRoom() ? 'Map Room discount applied' : 'A Map Room in camp makes maps cheaper', btn:C.costTxt(pr), ok:C.canPay(pr), fn:() => { C.closePanel(); buy(c); }}]})); }
    if (!s.s && !s.i && C.gate) { const gt = C.gate(c.m.id); if (gt) return C.talk([[...WHO(c), gt, '']]); }
    if (!s.s) return C.talk([[...WHO(c), (s.i ? 'One more thing before I can finish this map. ' : 'A hero! I’m mapping ' + c.m.n + ', and I could use a hand. ') + ASK[j](c), '']], () => { s.s = 1; C.save(); C.say('📜 ' + c.name + ': ' + GOAL[j], 3); });
    C.talk([[...WHO(c), ASK[j](c), '']]); };
  const GOAL = {survey:'plant the 3 survey flags', apprentice:'find the lost apprentice', page:'win back the map page', view:'climb the viewpoint cairn', ruins:'read the ruin stones in order'};
  const climb = c => { const q = px(c.view); C.reveal(q.x, q.y, 14); if (!F.vp[c.m.id]) { F.vp[c.m.id] = 1; C.give({xp:60}); } C.save(); A.sfx && A.sfx('win'); C.say('🔭 From up here you sketch a wide stretch of ' + c.m.n, 3); };
  // ---------- things you can press E on ----------
  const things = L => { for (const c of near()) { const a = px(c.at), s = st(c), j = job(c); L.push({x:a.x, y:a.y, n:s.done ? c.name : j ? (s.s ? c.name : '❕ ' + c.name) : '🗺 Buy the map', f:() => { if (j && s.s >= 100) finishJob(c); else talkTo(c); }});
      const v = px(c.view); L.push({x:v.x, y:v.y, n:'Climb the viewpoint', f:() => { climb(c); if (j == 'view' && s.s == 1) { s.s = 100; C.save(); C.say('📜 Tell ' + c.name + ' what you saw', 2.6); } }});
      if (!j || !s.s || s.s >= 100) continue;
      if (j == 'survey') c.pts.survey.forEach((q, k) => { if (s.s & (2 << k)) return; const w = px(q); L.push({x:w.x, y:w.y, n:'Plant a survey flag', f:() => { s.s |= 2 << k; A.sfx && A.sfx('coin'); C.splat(w.x, w.y - 10, 10, '#F9BF01'); if ((s.s & 14) == 14) { s.s = 100; C.say('📜 All 3 flags planted! Go back to ' + c.name, 2.6); } C.save(); }}); });
      if (j == 'apprentice' && !follow) { const w = px(c.pts.apprentice[0]); L.push({x:w.x, y:w.y, n:'Wake the apprentice', f:() => C.talk([['Apprentice', 'kid:Apprentice', 'I wasn’t lost. I was… being thorough. Is it supper yet? I’ll follow you.', 'surprised']], () => { follow = {c, x:w.x, y:w.y}; s.s = 2; C.save(); }) }); }
      if (j == 'page') { const w = px(c.pts.page[0]); if (!hunt) L.push({x:w.x, y:w.y, n:'Grab the map page', f:() => { hunt = {c, foes:[]}; for (let k = 0; k < 3; k++) { C.spawn(c.pool[k % c.pool.length], w.x + Math.cos(k*2.1)*90, w.y + Math.sin(k*2.1)*90); const fs = C.foes(); hunt.foes.push(fs[fs.length - 1]); } C.say('⚔ They want the page too! Knock them out', 2.4); }}); }
      if (j == 'ruins') { const w = px(c.pts.ruins[0]); [0, 1, 2].forEach(k => L.push({x:w.x + (k - 1)*58, y:w.y, n:'Read ' + RUNE[k], f:() => { if (c.order[runeAt] == k) { runeAt++; A.sfx && A.sfx('coin'); C.splat(w.x + (k - 1)*58, w.y - 20, 10, '#9fe8ff'); if (runeAt >= 3) { runeAt = 0; s.s = 100; C.save(); C.say('📜 The stones hum a road-song. Go back to ' + c.name, 2.8); } } else { runeAt = 0; A.sfx && A.sfx('bad'); C.say('The stones go quiet. Start again: ' + c.order.map(q => RUNE[q]).join(' → '), 3); } }})); } } };
  const tick = dt => { if (hunt) { if (hunt.foes.every(f => !f || f.dead || f.hp <= 0 || !C.foes().includes(f))) { const s = st(hunt.c); s.s = 100; C.save(); C.say('📜 You got the page back! Bring it to ' + hunt.c.name, 2.8); A.sfx && A.sfx('coin'); hunt = null; } }
    if (follow) { const d = Math.hypot(p.x - follow.x, p.y - follow.y); if (d > 70) { const k = Math.min(1, dt*230/d); follow.x += (p.x - follow.x)*k; follow.y += (p.y - follow.y)*k; } const a = px(follow.c.at); if (Math.hypot(follow.x - a.x, follow.y - a.y) < 150) { const s = st(follow.c); s.s = 100; C.save(); follow = null; C.say('📜 The apprentice is home! Talk to the cartographer', 2.6); } } };
  // where the compass should point while a job is on
  const target = () => { let best = null, bd = 1e9; for (const c of near()) { const s = st(c), j = job(c); if (!j || !s.s) continue; let q = c.at; if (s.s < 100) { if (j == 'survey') { const k = [0, 1, 2].find(k2 => !(s.s & (2 << k2))); q = c.pts.survey[k == null ? 0 : k]; } else if (j == 'apprentice') q = follow ? c.at : c.pts.apprentice[0]; else q = c.pts[j][0]; }
      const w = px(q), d = Math.hypot(w.x - p.x, w.y - p.y); if (d < bd) { bd = d; best = {x:w.x, y:w.y, n:'📜'}; } } return best; };
  // ---------- art: tent + map table, the cartographer, cairns, flag posts, the page, the ruin stones (all custom-drawn) ----------
  const prop = (g, key, box, x, y, draw) => { if (A.HS && A.HS.prop) A.HS.prop(g, key, box, x, y, draw); else { g.save(); g.translate(x, y); draw(g); g.restore(); } };
  const tent = (q, col) => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(-34, 22, 40, 8, 0, 0, TAU); q.fill(); q.fillStyle = '#d8c8a0'; q.beginPath(); q.moveTo(-74, 22); q.lineTo(-36, -34); q.lineTo(2, 22); q.fill(); q.fillStyle = col; q.beginPath(); q.moveTo(-46, 22); q.lineTo(-36, -8); q.lineTo(-26, 22); q.fill(); q.fillStyle = '#8a6a3a'; q.fillRect(-37, -44, 2.5, 12); q.fillStyle = col; q.beginPath(); q.moveTo(-34.5, -44); q.lineTo(-20, -40); q.lineTo(-34.5, -36); q.fill();
    q.fillStyle = '#8a6a3a'; q.fillRect(10, 2, 34, 4); q.fillRect(13, 6, 3, 14); q.fillRect(38, 6, 3, 14); q.fillStyle = '#eadfc4'; q.fillRect(14, -2, 22, 5); q.fillStyle = '#4a3d2e'; q.fillRect(17, -1, 9, 1); q.fillRect(19, 1, 12, 1); };
  const cairn = q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 14, 22, 6, 0, 0, TAU); q.fill(); [[-14, 2, 28, 12, '#8a8e9a'], [-10, -8, 20, 11, '#9a9eaa'], [-6, -17, 12, 10, '#a6aab6']].forEach(([x, y, w, h, c2]) => { q.fillStyle = c2; q.beginPath(); if (q.roundRect) q.roundRect(x, y, w, h, 3); else q.rect(x, y, w, h); q.fill(); }); q.fillStyle = '#8a6a3a'; q.fillRect(-1, -34, 2.5, 18); q.fillStyle = '#F9BF01'; q.beginPath(); q.moveTo(1.5, -34); q.lineTo(15, -30); q.lineTo(1.5, -26); q.fill(); };
  const post = (q, on) => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 10, 9, 3, 0, 0, TAU); q.fill(); q.fillStyle = '#8a6a3a'; q.fillRect(-1.5, -26, 3, 36); if (on) { q.fillStyle = '#c8102e'; q.beginPath(); q.moveTo(1.5, -26); q.lineTo(18, -21); q.lineTo(1.5, -16); q.fill(); } };
  const stone = (q, k) => { const h = [16, 34, 24][k]; q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 10, 13, 4, 0, 0, TAU); q.fill(); q.fillStyle = '#8f93a0'; q.beginPath(); if (q.roundRect) q.roundRect(-10, 10 - h, 20, h, 4); else q.rect(-10, 10 - h, 20, h); q.fill(); q.fillStyle = '#a9adba'; q.fillRect(-7, 13 - h, 5, h - 6); if (k == 2) { q.strokeStyle = '#3a3a44'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(-4, 10 - h); q.lineTo(2, -4); q.lineTo(-2, 6); q.stroke(); } q.fillStyle = '#9fe8ff'; q.fillRect(-3, 2 - h/2, 6, 2); };
  const draw = (g, t) => { for (const c of near()) { const a = px(c.at), s = st(c), j = job(c); if (C.onScreen(a.x, a.y, 140)) { prop(g, 'ctent:' + c.col, [-80, -48, 130, 76], a.x, a.y - 6, q => tent(q, c.col)); C.kid(a.x + 30, a.y + 34, c.col);
        if (!s.done && !(j && s.s && s.s < 100)) { g.fillStyle = '#F9BF01'; g.font = '900 20px ' + A.font; g.textAlign = 'center'; g.fillText(j ? (s.s >= 100 ? '?' : '!') : '🗺', a.x + 30, a.y - 4 + Math.sin(t*5)*3); } }
      const v = px(c.view); if (C.onScreen(v.x, v.y, 60)) prop(g, 'ccairn', [-24, -38, 48, 58], v.x, v.y, cairn);
      if (!j || !s.s || s.s >= 100) continue;
      if (j == 'survey') c.pts.survey.forEach((q2, k) => { const w = px(q2); if (C.onScreen(w.x, w.y, 40)) prop(g, 'cpost' + ((s.s & (2 << k)) ? 1 : 0), [-12, -30, 34, 44], w.x, w.y, q => post(q, !!(s.s & (2 << k)))); });
      if (j == 'apprentice') { const w = follow ? follow : px(c.pts.apprentice[0]); if (C.onScreen(w.x, w.y, 60)) C.kid(w.x, w.y, '#c8961a'); }
      if (j == 'page') { const w = px(c.pts.page[0]); if (C.onScreen(w.x, w.y, 40)) prop(g, 'cpage', [-12, -12, 24, 22], w.x, w.y, q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 6, 9, 3, 0, 0, TAU); q.fill(); q.save(); q.rotate(-.2); q.fillStyle = '#eadfc4'; q.fillRect(-8, -8, 16, 12); q.fillStyle = '#4a3d2e'; q.fillRect(-5, -5, 8, 1); q.fillRect(-5, -2, 10, 1); q.fillRect(-5, 1, 6, 1); q.restore(); }); }
      if (j == 'ruins') { const w = px(c.pts.ruins[0]); [0, 1, 2].forEach(k => { const x = w.x + (k - 1)*58; if (C.onScreen(x, w.y, 40)) prop(g, 'crune' + k, [-16, -30, 32, 46], x, w.y, q => stone(q, k)); }); } } };
  return {snap, campIf:id => cache[id] || null, things, tick, draw, target, camp:id => camp(FR.MARKS.find(m => m.id == id)), price, adm:{state:id => ({...st(camp(FR.MARKS.find(m => m.id == id))), jobs:camp(FR.MARKS.find(m => m.id == id)).jobs, band:camp(FR.MARKS.find(m => m.id == id)).band}),
    order:id => camp(FR.MARKS.find(m => m.id == id)).order, price:id => price(camp(FR.MARKS.find(m => m.id == id))),
    tp:id => { const c = camp(FR.MARKS.find(m => m.id == id)); p.x = (c.at.x + .5)*TS; p.y = (c.at.y + 1.8)*TS; return c; }, skip:id => { const c = camp(FR.MARKS.find(m => m.id == id)), s = st(c); s.i = c.jobs.length; s.s = 0; C.save(); return s; }, hunt:() => hunt, follow:() => follow}}; };
})();
