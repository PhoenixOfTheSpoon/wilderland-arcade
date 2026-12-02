// Wilderland Arcade · Snow Kingdom · FRONTIER PART 4: THE FRONTIER QUEST ENGINE (snow-fquests.js)
// Side quests for the lands outside the Heartland (the old side-story engine only knows Heartland tiles). Quests are DATA, added
// by the realm files (snow-fq-*.js) with A.snowFQ.add(realmId, [quests]). Every spot is an offset in tiles from the quest's
// region stone, snapped to open ground, so it's the same for every player.
// 19 step kinds: go · items · chase · boss · waves · course · escort · stealth · defend · puzzle · timed · investigate · choice ·
// track · photo · fish · cook · follow · talk.
// Quest: {id, r:region, n, e, who, col, at:[dx,dy], tone, need:[ids], hidden, wander:[[dx,dy]…], intro:[lines], steps:[…], done:[lines],
//         rw:{frost, flakes, xp, gear, title}}  (a line is 'text' or ['text', mood]; the giver says it)
// Save: W.fr.q {id:{s:step, d:1 done, c:choice}}, W.fr.qt (tracked id). Runtime progress inside a step is not saved (a reload restarts the step).
// snow-world calls A.snowFQ.init(C) → {things, tick, draw, target, open, key, regionDone, count}. Loaded after snow-atlas.js; realm files after this.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const QS = {}, ORDER = [], REALM = {};
const add = (realm, list) => { for (const q of list) { if (QS[q.id]) continue; q.realm = realm; QS[q.id] = q; ORDER.push(q.id); (REALM[realm] = REALM[realm] || []).push(q.id); } };
const TONE = {funny:'😄', warm:'💛', spooky:'👻', sad:'💧', brave:'⚔', mystery:'🔎'};
const init = C => { const {W, FR, TS, p} = C, F = W.fr = W.fr || {v:1}; F.q = F.q || {};
  const hash = (a, b, s) => { let h = (a*374761393 + b*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  /* HEARTLAND quests (snow-fq-heart.js): the same engine, anchored to fixed Heartland tiles instead of Frontier region stones */
  const HM = A.snowFQHeart ? A.snowFQHeart.marks : [], HREG = {}; HM.forEach(m => { HREG[m.id] = {n:m.n}; }); const RG = r => FR.REG[r] || HREG[r] || {}, MK = r => FR.MARKS.find(m => m.id == r) || HM.find(m => m.id == r);
  const mark = q => MK(q.r), pc = {};
  const offs = q => { const Lo = []; (q.wander || [q.at]).forEach(o => Lo.push(o)); q.steps.forEach(S => { ['at', 'to', 'from'].forEach(k => { if (S[k]) Lo.push(S[k]); }); (S.pts || []).forEach(o => Lo.push(o)); }); return Lo; };
  // every spot of a region is worked out together, in a fixed order, and kept 2+ tiles apart (and off the region stone and the cartographer), so two things never sit on top of each other
  // …and only on ground you can WALK to from the region stone (a flood fill of the 53×53 tiles around it), so nothing hides in a pocket of trees
  const regDone = {}, BX = 26;
  const resolve = r => { if (regDone[r]) return; regDone[r] = 1; const m = MK(r); if (!m) return; const N2 = BX*2 + 1, reach = new Uint8Array(N2*N2), ix = (x, y) => (y - m.y + BX)*N2 + (x - m.x + BX), inB = (x, y) => Math.abs(x - m.x) <= BX && Math.abs(y - m.y) <= BX;
    const s0 = C.snap(m.x, m.y + 1), qu = [[s0.x, s0.y]]; if (inB(s0.x, s0.y)) reach[ix(s0.x, s0.y)] = 1; for (let h = 0; h < qu.length; h++) { const [x, y] = qu[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (!inB(xx, yy) || reach[ix(xx, yy)] || !C.open(xx, yy)) continue; reach[ix(xx, yy)] = 1; qu.push([xx, yy]); } }
    const used = [{x:m.x, y:m.y}, C.snap(m.x + 2, m.y + 1), C.snap(m.x - 2, m.y)],   /* the stone, the cartographer, the waystone */ free = (x, y) => used.every(u => Math.max(Math.abs(u.x - x), Math.abs(u.y - y)) >= 2);
    const place = (x, y) => { for (let pass = 0; pass < 2; pass++) for (let rr = 0; rr <= 22; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) != rr) continue; const xx = x + dx, yy = y + dy; if (!free(xx, yy)) continue; if (pass == 0 ? inB(xx, yy) && reach[ix(xx, yy)] : C.open(xx, yy)) return {x:xx, y:yy}; } return C.snap(x, y); };
    for (const id of ORDER) { const q = QS[id]; if (q.r != r) continue; for (const o of offs(q)) { const k = id + ':' + o[0] + ',' + o[1]; if (pc[k]) continue; const s = place(m.x + o[0], m.y + o[1]); used.push(s); pc[k] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS}; } } };
  const pt = (q, o) => { resolve(q.r); const k = q.id + ':' + o[0] + ',' + o[1]; if (pc[k]) return pc[k]; const m = mark(q), s = C.snap(m.x + o[0], m.y + o[1]); return pc[k] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS}; };
  const st = q => F.q[q.id], done = id => !!(F.q[id] && F.q[id].d), cur = q => { const s = st(q); return s && !s.d ? q.steps[s.s] : null; };
  const avail = q => !st(q) && (q.need || []).every(done) && (!q.when || !!q.when(W));
  const day = () => Math.floor(Date.now()/864e5), giverAt = q => pt(q, q.wander ? q.wander[(day() + q.id.length) % q.wander.length] : q.at);
  const WHO = q => [q.who, q.face || 'kid:' + q.who], L = (q, x) => Array.isArray(x) ? [...WHO(q), x[0], x[1] || ''] : [...WHO(q), x, ''], NAR = ['', 'snow'];
  // timers stretch to fit the real walk (spots get nudged onto open ground, so a fixed number could be unfair): never less than the written time
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), need = (q, S) => Math.ceil(Math.max(S.t, (S.k == 'course' ? S.pts.reduce((n, o, i) => i ? n + dist(pt(q, S.pts[i - 1]), pt(q, o)) : 0, 0) : dist(pt(q, S.at), pt(q, S.to)))/110));
  const R = {};   // runtime per quest id (this step only)
  const rt = q => R[q.id] || (R[q.id] = {});
  const near = (a, d) => Math.hypot(p.x - a.x, p.y - a.y) < d;
  const closeBy = q => { const m = mark(q); return m && Math.abs(m.x - p.x/TS) < 110 && Math.abs(m.y - p.y/TS) < 110; };
  const active = () => ORDER.map(id => QS[id]).filter(q => (FR.REG[q.r] || HREG[q.r]) && closeBy(q));
  const advance = q => { const s = st(q); delete R[q.id]; s.s++; A.sfx && A.sfx('coin'); if (s.s >= q.steps.length) { C.say('📗 ' + q.n + ': go back to ' + q.who, 2.8); } else C.say('📗 ' + q.steps[s.s].g, 3); C.save(); };
  const finish = q => { const s = st(q), rw = q.rw || {}; C.talk((q.done || ['Thank you!']).map(x => L(q, x)), () => { s.d = 1; delete s.s; const it = C.give({frost:rw.frost || 60, flakes:rw.flakes || 4000, xp:rw.xp || 150, gear:rw.gear});
      if (rw.title) { W.titles = W.titles || {}; W.titles[rw.title] = 1; } if (F.qt == q.id) { F.qt = null; F.pin = 0; } C.stat('snowFQ', count().done, 'max'); C.save(); A.sfx && A.sfx('win');
      C.say('✅ ' + q.n + ' · +' + (rw.frost || 60) + ' 🔷' + (it && !it.gone ? ' · ' + it.name : '') + (rw.title ? ' · title “' + rw.title + '”' : ''), 4); }); };
  const start = q => C.talk(q.intro.map(x => L(q, x)), () => { F.q[q.id] = {s:0}; F.qt = q.id; F.pin = 1; C.save(); A.sfx && A.sfx('win'); C.say('📗 Tracking: ' + q.n + ' · ' + q.steps[0].g + ' (J or 8 to change)', 3.6); });   /* 18o: a quest you take from its giver goes straight onto your arrow, compass and HUD */
  const foesAt = (q, list, a, hpX) => { const out = []; list.forEach((k, i) => { C.spawn(k, a.x + Math.cos(i*2.4)*110, a.y + Math.sin(i*2.4)*90); const f = C.foes()[C.foes().length - 1]; if (f) { f.fq = q.id; if (hpX) { f.hp = f.max = Math.ceil(f.max*hpX); f.fqBoss = 1; } out.push(f); } }); return out; };
  const alive = fs => fs.some(f => f && !f.dead && f.hp > 0 && C.foes().includes(f));
  // ---------- E things ----------
  const things = Lz => { for (const q of active()) { const s = st(q); if (s && s.d) continue;
      if (!s) { if (!avail(q)) continue; const a = giverAt(q); if (q.hidden && !near(a, 300)) continue; Lz.push({x:a.x, y:a.y, n:(q.hidden ? '❔ ' : '❕ ') + q.n, f:() => start(q)}); continue; }
      const a0 = giverAt(q); if (s.s >= q.steps.length) { Lz.push({x:a0.x, y:a0.y, n:'✔ ' + q.who, f:() => finish(q)}); continue; }
      const i0 = Lz.length;
      const S = q.steps[s.s], r = rt(q), P = S.at ? pt(q, S.at) : null, T = (x, n, f) => Lz.push({x:x.x, y:x.y, n, f});
      if (S.k == 'go') T(P, S.act || 'Look', () => { if (S.say) C.talk(S.say.map(x => [...NAR, x, '']), () => advance(q)); else advance(q); });
      else if (S.k == 'items' || S.k == 'investigate' || S.k == 'talk') S.pts.forEach((o, i) => { if (r['i' + i]) return; const a = pt(q, o); T(a, S.k == 'talk' ? 'Talk to ' + o[2] : S.k == 'investigate' ? 'Examine' : S.act || 'Pick up', () => { const go = () => { r['i' + i] = 1; A.sfx && A.sfx('coin'); C.splat(a.x, a.y - 10, 8, '#F9BF01'); if (S.pts.every((_, j) => r['i' + j])) advance(q); };
          if (S.k == 'talk') C.talk([[o[2], 'kid:' + o[2], o[3], '']], go); else if (o[2]) C.talk([[...NAR, o[2], '']], go); else go(); }); });
      else if (S.k == 'boss' || S.k == 'waves' || S.k == 'defend') { if (!r.on) T(P, S.k == 'boss' ? 'Face ' + S.n : S.k == 'defend' ? 'Start guarding' : 'Stand your ground', () => { r.on = 1; r.w = 0; r.t = S.t || 0; r.sp = 0; r.f = S.k == 'boss' ? foesAt(q, [S.foe], P, S.hp || 6) : S.k == 'waves' ? foesAt(q, S.waves[0], P) : []; C.say(S.k == 'boss' ? '⚔ ' + S.n + '!' : S.k == 'defend' ? '🛡 Stay close and hold on for ' + S.t + ' s' : '⚔ Wave 1 of ' + S.waves.length, 2.4); }); }
      else if (S.k == 'escort') { if (!r.on) T(P, 'Walk with ' + S.who, () => { r.on = 1; r.x = P.x; r.y = P.y; C.say('👣 ' + S.who + ' follows you. Don’t run too far ahead', 2.6); }); }
      else if (S.k == 'timed') { if (!r.on) T(P, S.act || 'Take it', () => { r.on = 1; r.t = need(q, S); C.say('⏱ ' + r.t + ' s! Go!', 2); }); }
      else if (S.k == 'puzzle') [0, 1, 2].forEach(k => T({x:P.x + (k - 1)*58, y:P.y}, 'Touch ' + (S.names || ['the left one', 'the middle one', 'the right one'])[k], () => { r.n = r.n | 0; if (S.order[r.n] == k) { r.n++; A.sfx && A.sfx('coin'); if (r.n >= S.order.length) advance(q); } else { r.n = 0; A.sfx && A.sfx('bad'); C.say('That’s not it. ' + (S.hint || 'Start again'), 3); } }));
      else if (S.k == 'choice') T(P, S.act || 'Decide', () => C.openPanel(() => ({title:q.e + ' ' + q.n, sub:S.q, rows:S.opts.map((o, i) => ({e:['🅰', '🅱', '🅲'][i], n:o[0], d:'', btn:'Choose', ok:true, fn:() => { C.closePanel(); s.c = i; C.talk([L(q, o[1])], () => advance(q)); }}))})));
      else if (S.k == 'track') { const i = r.n | 0, a = pt(q, S.pts[i]); T(a, i == S.pts.length - 1 ? S.act || 'Look closer' : 'Follow the tracks', () => { r.n = i + 1; A.sfx && A.sfx('coin'); if (r.n >= S.pts.length) advance(q); else C.say('👣 The tracks lead on…', 1.6); }); }
      else if (S.k == 'fish') T(P, r.bite > 0 ? '🎣 PULL!' : r.wait > 0 ? 'Wait for a bite…' : 'Cast your line', () => { if (r.bite > 0) { r.n = (r.n | 0) + 1; r.bite = 0; r.wait = 0; A.sfx && A.sfx('coin'); C.splat(P.x, P.y, 10, '#9fe8ff'); if (r.n >= (S.n || 3)) advance(q); else C.say('🎣 ' + r.n + ' / ' + (S.n || 3), 1.4); } else if (r.wait > 0) { r.wait = 0; C.say('Too early! It got away', 1.6); A.sfx && A.sfx('bad'); } else r.wait = 1 + Math.random()*2.2; });
      else if (S.k == 'cook') T(P, 'Cook', () => { r.n = 0; C.openPanel(() => ({title:'🍲 ' + (S.dish || 'Cooking'), sub:'Recipe: ' + S.recipe.join(' → ') + '. Add them in that order (' + (r.n | 0) + ' / ' + S.recipe.length + ')', rows:S.opts.map(o => ({e:'🥄', n:o, d:'', btn:'Add', ok:true, fn:() => { if (S.recipe[r.n | 0] == o) { r.n = (r.n | 0) + 1; A.sfx && A.sfx('coin'); if (r.n >= S.recipe.length) { C.closePanel(); advance(q); } } else { r.n = 0; A.sfx && A.sfx('bad'); C.say('Ugh! That ruined it. Start again', 2); } }}))})); });
      else if (S.k == 'follow') { if (!r.on) T(pt(q, S.pts[0]), 'Follow ' + S.who, () => { const a = pt(q, S.pts[0]); r.on = 1; r.i = 1; r.x = a.x; r.y = a.y; C.say('👣 Stay close to ' + S.who, 2.2); }); }
      if (!Lz.slice(i0).some(o => Math.hypot(o.x - a0.x, o.y - a0.y) < 70)) Lz.push({x:a0.x, y:a0.y, n:q.who, f:() => C.talk([L(q, q.steps[s.s].g + '.')])}); } };
  // ---------- per-frame: the step kinds that move ----------
  const tick = dt => { for (const q of active()) { const s = st(q); if (!s || s.d || s.s >= q.steps.length) continue; const S = q.steps[s.s], r = rt(q), P = S.at ? pt(q, S.at) : null;
      if (S.k == 'boss' && r.on && !alive(r.f)) advance(q);
      else if (S.k == 'waves' && r.on && !alive(r.f)) { r.w++; if (r.w >= S.waves.length) advance(q); else { r.f = foesAt(q, S.waves[r.w], P); C.say('⚔ Wave ' + (r.w + 1) + ' of ' + S.waves.length, 2); } }
      else if (S.k == 'defend' && r.on) { if (near(P, 300)) { r.t -= dt; r.sp -= dt; if (r.sp <= 0) { r.sp = 7; foesAt(q, S.foes, P); } if (r.t <= 0) { C.foes().forEach(f => { if (f.fq == q.id) f.dead = 1; }); advance(q); } } else if (!r.warn || r.warn < 0) { r.warn = 3; C.say('🛡 Come back! The timer only runs while you’re close', 2.2); } else r.warn -= dt; }
      else if (S.k == 'chase') { if (!r.x) { r.x = P.x; r.y = P.y; r.n = 0; r.rest = 0; } r.rest -= dt; const d = Math.hypot(p.x - r.x, p.y - r.y); if (d < 36) { r.n++; A.sfx && A.sfx('coin'); C.splat(r.x, r.y, 10, '#fff'); if (r.n >= (S.n || 3)) { advance(q); continue; } C.say('Got it! …and it wriggled free (' + r.n + ' / ' + (S.n || 3) + ')', 1.6); const a = Math.random()*TAU; r.x = P.x + Math.cos(a)*260; r.y = P.y + Math.sin(a)*220; r.rest = 1; }
        else if (d < 170 && r.rest <= 0) { const a = Math.atan2(r.y - p.y, r.x - p.x) + Math.sin(C.t()*3)*.6, nx = r.x + Math.cos(a)*200*dt, ny = r.y + Math.sin(a)*200*dt; if (Math.hypot(nx - P.x, ny - P.y) < 420 && !C.blocked(nx, ny, 8)) { r.x = nx; r.y = ny; } r.run = (r.run || 0) + dt; if (r.run > 1.6) { r.run = 0; r.rest = 1.1; } } }
      else if (S.k == 'course') { if (r.i == null) { r.i = 0; r.t = 0; } const a = pt(q, S.pts[r.i]); if (r.i > 0) { r.t -= dt; if (r.t <= 0) { r.i = 0; C.say('⏱ Too slow! Back to the first flag', 2.2); A.sfx && A.sfx('bad'); continue; } } if (near(a, 64)) { if (r.i == 0) { r.t = need(q, S); C.say('⏱ ' + r.t + ' s for all ' + S.pts.length + ' flags. Go!', 2); } r.i++; A.sfx && A.sfx('coin'); if (r.i >= S.pts.length) advance(q); } }
      else if (S.k == 'escort' && r.on) { const d = Math.hypot(p.x - r.x, p.y - r.y); if (d > 64 && d < 520) { const k = Math.min(1, dt*170/d); r.x += (p.x - r.x)*k; r.y += (p.y - r.y)*k; } const to = pt(q, S.to); if (!r.amb && S.foes && Math.hypot(r.x - to.x, r.y - to.y) < Math.hypot(P.x - to.x, P.y - to.y)*.5) { r.amb = 1; foesAt(q, S.foes, {x:r.x, y:r.y}); C.say('⚔ Ambush! Protect ' + S.who, 2.2); } if (Math.hypot(r.x - to.x, r.y - to.y) < 130) advance(q); }
      else if (S.k == 'stealth') { const a = pt(q, S.at), from = pt(q, S.from); if (near(a, 60)) { advance(q); continue; } for (const gd of S.guards) { const gp = pt(q, gd), ph = C.t()*.7 + gd[0], gx = gp.x + Math.cos(ph)*(gd[3] || 60), gy = gp.y + Math.sin(ph)*(gd[3] || 60); if (Math.hypot(p.x - gx, p.y - gy) < (gd[2] || 120)) { p.x = from.x; p.y = from.y; p.vx = p.vy = 0; C.say('👀 Spotted! Back to the start. Keep out of the circles', 2.6); A.sfx && A.sfx('bad'); break; } } }
      else if (S.k == 'timed' && r.on) { r.t -= dt; if (near(pt(q, S.to), 72)) advance(q); else if (r.t <= 0) { r.on = 0; C.say('⏱ Too late! Pick it up again', 2.4); A.sfx && A.sfx('bad'); } }
      else if (S.k == 'photo') { if (near(P, 70) && Math.hypot(p.x - (r.px || 0), p.y - (r.py || 0)) < .6) { r.t = (r.t || 0) + dt; if (r.t >= (S.t || 2.5)) advance(q); } else r.t = 0; r.px = p.x; r.py = p.y; }
      else if (S.k == 'fish') { if (r.wait > 0) { r.wait -= dt; if (r.wait <= 0) { r.bite = .95; A.sfx && A.sfx('blip'); } } else if (r.bite > 0) { r.bite -= dt; if (r.bite <= 0) C.say('It got away! Cast again', 1.4); } }
      else if (S.k == 'follow' && r.on) { const a = pt(q, S.pts[r.i]), d = Math.hypot(a.x - r.x, a.y - r.y); if (near({x:r.x, y:r.y}, 240)) { if (d < 12) { r.i++; if (r.i >= S.pts.length) advance(q); } else { r.x += (a.x - r.x)/d*150*dt; r.y += (a.y - r.y)/d*150*dt; } } } } };
  // ---------- drawing (custom art, cached) ----------
  const prop = (g, key, box, x, y, draw) => { if (A.HS && A.HS.prop) A.HS.prop(g, key, box, x, y, draw); else { g.save(); g.translate(x, y); draw(g); g.restore(); } };
  const ART = {item:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 8, 9, 3, 0, 0, TAU); q.fill(); q.fillStyle = '#c8961a'; q.beginPath(); if (q.roundRect) q.roundRect(-8, -8, 16, 14, 3); else q.rect(-8, -8, 16, 14); q.fill(); q.fillStyle = '#F9BF01'; q.fillRect(-8, -3, 16, 3); },
    clue:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 8, 8, 3, 0, 0, TAU); q.fill(); q.strokeStyle = '#3a2a1a'; q.lineWidth = 2.4; q.beginPath(); q.arc(-1, -3, 6, 0, TAU); q.stroke(); q.beginPath(); q.moveTo(3.5, 1.5); q.lineTo(9, 7); q.stroke(); },
    post:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 10, 9, 3, 0, 0, TAU); q.fill(); q.fillStyle = '#8a6a3a'; q.fillRect(-1.5, -26, 3, 36); q.fillStyle = '#2f8ad8'; q.beginPath(); q.moveTo(1.5, -26); q.lineTo(18, -21); q.lineTo(1.5, -16); q.fill(); },
    prints:q => { q.fillStyle = 'rgba(90,70,50,.55)'; [[-7, -4], [5, -8], [-4, 6], [8, 3]].forEach(([x, y]) => { q.beginPath(); if (q.roundRect) q.roundRect(x - 3, y - 4.5, 6, 9, 3); else q.rect(x - 3, y - 4.5, 6, 9); q.fill(); }); },
    hole:q => { q.fillStyle = '#1f4f7a'; q.beginPath(); q.ellipse(0, 0, 20, 12, 0, 0, TAU); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 3; q.stroke(); },
    pot:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 12, 16, 5, 0, 0, TAU); q.fill(); q.fillStyle = '#3a3a44'; q.beginPath(); if (q.roundRect) q.roundRect(-13, -6, 26, 18, 6); else q.rect(-13, -6, 26, 18); q.fill(); q.fillStyle = '#5a5a66'; q.fillRect(-15, -8, 30, 4); q.fillStyle = '#ff8a3c'; q.beginPath(); q.moveTo(-8, 16); q.lineTo(0, 9); q.lineTo(8, 16); q.fill(); },
    stone:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 10, 13, 4, 0, 0, TAU); q.fill(); q.fillStyle = '#8f93a0'; q.beginPath(); if (q.roundRect) q.roundRect(-10, -16, 20, 26, 4); else q.rect(-10, -16, 20, 26); q.fill(); q.fillStyle = '#9fe8ff'; q.fillRect(-3, -6, 6, 2); },
    critter:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 8, 10, 3, 0, 0, TAU); q.fill(); q.fillStyle = '#f4f0e8'; q.beginPath(); if (q.roundRect) q.roundRect(-9, -4, 18, 12, 5); else q.rect(-9, -4, 18, 12); q.fill(); q.fillRect(3, -13, 3, 10); q.fillRect(7, -12, 3, 9); q.fillStyle = '#221e1f'; q.fillRect(6, -1, 2, 2); },
    thing:q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 10, 12, 4, 0, 0, TAU); q.fill(); q.fillStyle = '#7a5a34'; q.beginPath(); if (q.roundRect) q.roundRect(-11, -10, 22, 20, 4); else q.rect(-11, -10, 22, 20); q.fill(); q.fillStyle = '#c8a04a'; q.fillRect(-11, -2, 22, 3); }};
  const B = {item:[-12, -12, 24, 26], clue:[-12, -12, 26, 24], post:[-12, -30, 34, 44], prints:[-14, -14, 28, 28], hole:[-24, -16, 48, 32], pot:[-18, -12, 36, 32], stone:[-16, -20, 32, 36], critter:[-14, -16, 28, 28], thing:[-16, -14, 32, 30]};
  const P2 = (g, k, a) => { if (C.onScreen(a.x, a.y, 50)) prop(g, 'fq:' + k, B[k], a.x, a.y, ART[k]); };
  const bang = (g, a, ch, t) => { g.fillStyle = '#F9BF01'; g.font = '900 20px ' + A.font; g.textAlign = 'center'; g.fillText(ch, a.x, a.y - 52 + Math.sin(t*5)*3); };
  const draw = (g, t) => { for (const q of active()) { const s = st(q), a0 = giverAt(q); if (s && s.d) { if (!q.hidden && !q.wander && C.onScreen(a0.x, a0.y, 60)) C.kid(a0.x, a0.y, q.col || '#7a5a3a'); continue; }
      if (!s && !avail(q)) continue; if (q.hidden && !s && !near(a0, 300)) continue; if (C.onScreen(a0.x, a0.y, 70)) { C.kid(a0.x, a0.y, q.col || '#7a5a3a'); if (!s) bang(g, a0, q.hidden ? '?' : '!', t); else if (s.s >= q.steps.length) bang(g, a0, '✔', t); }
      if (!s || s.s >= q.steps.length) continue; const S = q.steps[s.s], r = rt(q), P = S.at ? pt(q, S.at) : null;
      if (S.k == 'go' || S.k == 'choice' || S.k == 'timed') { if (!(S.k == 'timed' && r.on)) P2(g, 'thing', P); if (S.k == 'timed') P2(g, 'post', pt(q, S.to)); }
      else if (S.k == 'items') S.pts.forEach((o, i) => { if (!r['i' + i]) P2(g, 'item', pt(q, o)); });
      else if (S.k == 'investigate') S.pts.forEach((o, i) => { if (!r['i' + i]) P2(g, 'clue', pt(q, o)); });
      else if (S.k == 'talk') S.pts.forEach((o, i) => { const a = pt(q, o); if (C.onScreen(a.x, a.y, 60)) { C.kid(a.x, a.y, ['#3a6a7a', '#8a4a3a', '#4a7a4a', '#6a4a7a'][i % 4]); if (!r['i' + i]) bang(g, a, '…', t); } });
      else if (S.k == 'boss' || S.k == 'waves' || S.k == 'defend') { if (!r.on) P2(g, 'post', P); else if (S.k == 'defend' && C.onScreen(P.x, P.y, 320)) { P2(g, 'thing', P); g.strokeStyle = 'rgba(47,138,216,.5)'; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.arc(P.x, P.y, 300, 0, TAU); g.stroke(); g.setLineDash([]); } }
      else if (S.k == 'chase' && r.x) P2(g, 'critter', {x:r.x, y:r.y + Math.abs(Math.sin(t*9))*-4});
      else if (S.k == 'course') S.pts.forEach((o, i) => { if (i >= (r.i | 0)) P2(g, 'post', pt(q, o)); });
      else if (S.k == 'escort') { const a = r.on ? r : P; if (C.onScreen(a.x, a.y, 60)) C.kid(a.x, a.y, S.col || '#c8961a'); P2(g, 'post', pt(q, S.to)); }
      else if (S.k == 'stealth') { P2(g, 'thing', pt(q, S.at)); for (const gd of S.guards) { const gp = pt(q, gd), ph = t*.7 + gd[0], gx = gp.x + Math.cos(ph)*(gd[3] || 60), gy = gp.y + Math.sin(ph)*(gd[3] || 60); if (!C.onScreen(gx, gy, 160)) continue; g.fillStyle = 'rgba(255,69,57,.12)'; g.strokeStyle = 'rgba(255,69,57,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(gx, gy, gd[2] || 120, 0, TAU); g.fill(); g.stroke(); C.kid(gx, gy, '#3a3a44'); } }
      else if (S.k == 'puzzle') [0, 1, 2].forEach(k => P2(g, 'stone', {x:P.x + (k - 1)*58, y:P.y}));
      else if (S.k == 'track') P2(g, 'prints', pt(q, S.pts[r.n | 0]));
      else if (S.k == 'photo') { P2(g, 'post', P); if (r.t > 0 && C.onScreen(P.x, P.y, 80)) { g.strokeStyle = '#F9BF01'; g.lineWidth = 5; g.beginPath(); g.arc(p.x, p.y - 60, 14, -Math.PI/2, -Math.PI/2 + TAU*Math.min(1, r.t/(S.t || 2.5))); g.stroke(); } }
      else if (S.k == 'fish') { P2(g, 'hole', P); if (r.bite > 0 && C.onScreen(P.x, P.y, 60)) bang(g, {x:P.x, y:P.y + 30}, '!', t*3); }
      else if (S.k == 'cook') P2(g, 'pot', P);
      else if (S.k == 'follow') { const a = r.on ? r : pt(q, S.pts[0]); if (C.onScreen(a.x, a.y, 60)) C.kid(a.x, a.y, S.col || '#c8961a'); } }
    // big name tags over quest champions
    for (const f of C.foes()) if (f.fqBoss && !f.dead && C.onScreen(f.x, f.y, 40)) { const q = QS[f.fq], S = q && cur(q); g.font = '800 11px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#FF4539'; g.fillText((S && S.n) || 'Champion', f.x, f.y - 44); }
    const h = hud(); if (h) { g.font = '900 15px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#221e1f'; g.fillText(h, p.x + 1, p.y - 77); g.fillStyle = '#F9BF01'; g.fillText(h, p.x, p.y - 78); } };
  // HUD line for timers
  const hud = () => { for (const q of active()) { const s = st(q); if (!s || s.d || s.s >= q.steps.length) continue; const S = q.steps[s.s], r = rt(q); if ((S.k == 'timed' || S.k == 'defend') && r.on) return '⏱ ' + Math.ceil(r.t) + ' s'; if (S.k == 'course' && r.i > 0) return '⏱ ' + Math.ceil(r.t) + ' s · flag ' + r.i + ' / ' + S.pts.length; } return ''; };
  // ---------- compass target + journal ----------
  const stepAt = q => { const s = st(q); if (!s || s.d) return giverAt(q); if (s.s >= q.steps.length) return giverAt(q); const S = q.steps[s.s], r = rt(q); const o = S.k == 'escort' && r.on ? S.to : S.k == 'timed' && r.on ? S.to : S.k == 'course' ? S.pts[Math.min(S.pts.length - 1, r.i | 0)] : S.k == 'track' ? S.pts[r.n | 0] : S.k == 'follow' ? S.pts[Math.min(S.pts.length - 1, r.i | 0)] : S.pts ? S.pts[Math.max(0, S.pts.findIndex((_, i) => !r['i' + i]))] : S.at; return pt(q, o); };
  const target = () => { const q = F.qt && QS[F.qt]; if (!q || done(q.id) || (!st(q) && !F.pin)) return null;   /* 18p: not started + tracked → points at the giver */ const a = stepAt(q); return {x:a.x, y:a.y, n:'📗'}; };
  // 18m: Frontier quests in the J journal + a pinned track (F.pin) that wins over the main story until you pick something else
  const goalOf = q => { const s = st(q); return !s || s.d ? '' : s.s >= q.steps.length ? 'Go back to ' + q.who : q.steps[s.s].g; };
  const pinned = () => F.pin ? target() : null, pinGoal = () => { const q = F.pin && F.qt && QS[F.qt]; return q && !done(q.id) ? q.n + ': ' + (st(q) ? goalOf(q) : 'talk to ' + q.who + ' to start it') : ''; };
  const brief = () => ORDER.map(id => QS[id]).filter(q => st(q) && !done(q.id)).map(q => ({id:q.id, n:q.n, who:q.who, e:TONE[q.tone] || q.e || '📗', where:RG(q.r).n || '', g:goalOf(q), tracked:F.qt == q.id && !!F.pin}));
  const track = id => { if (QS[id] && st(QS[id]) && !done(id)) { F.qt = id; F.pin = 1; C.save(); return true; } return false; }, unpin = () => { F.pin = 0; };
  const count = () => { let d = 0, on = 0; for (const id of ORDER) { const s = F.q[id]; if (s && s.d) d++; else if (s) on++; } return {done:d, active:on, total:ORDER.length}; };
  const regionDone = r => ORDER.filter(id => QS[id].r == r && !QS[id].chain && done(id)).length, regionHas = r => ORDER.filter(id => QS[id].r == r && !QS[id].chain && !QS[id].hidden).length;
  let filt = 0, show = 0, find = ''; const RLs = () => ['all', ...(REALM.heart ? ['heart'] : []), ...FR.RL.filter(r => REALM[r.id]).map(r => r.id)];
  const recommended = () => ORDER.map(id => QS[id]).filter(q => avail(q) && !q.hidden).map(q => ({q, d:Math.hypot(mark(q).x - p.x/TS, mark(q).y - p.y/TS)})).sort((a, b) => a.d - b.d).slice(0, 3);
  const open = () => C.openPanel(() => { const rl = RLs()[filt % RLs().length], c = count(), nm = id => id == 'heart' ? 'The Heartland' : (FR.RL.find(r => r.id == id) || {}).n;
    const list = ORDER.map(id => QS[id]).filter(q => (rl == 'all' || q.realm == rl) && (!q.hidden || st(q)) && (show == 0 ? !done(q.id) : show == 1 ? st(q) && !done(q.id) : done(q.id)) && (!find || (q.n + ' ' + q.who + ' ' + RG(q.r).n).toLowerCase().includes(find)));
    return {title:'📗 Frontier journal', sub:c.done + ' / ' + c.total + ' done · ' + c.active + ' in progress. Keys: 8 closes.',
      rows:[{e:'🌍', n:'Realm: ' + (rl == 'all' ? 'All realms' : nm(rl)), d:'', btn:'Next', ok:true, fn:() => { filt++; }}, {e:'🔖', n:'Showing: ' + ['to do', 'in progress', 'finished'][show], d:find ? 'Search: “' + find + '”' : '', btn:'Change', ok:true, fn:() => { show = (show + 1) % 3; }},
        {e:'🔎', n:find ? 'Search: ' + find : 'Search by name', d:'', btn:find ? 'Clear' : 'Search', ok:true, fn:() => { if (find) { find = ''; return; } let t = null; try { t = window.prompt('Search quests (name, person or region):', ''); } catch (e) {} find = String(t || '').toLowerCase().replace(/[^a-z0-9 ']/g, '').slice(0, 20); }},
        ...(show == 0 && !find ? recommended().map(o => ({e:'⭐', n:'Recommended next: ' + o.q.n, d:RG(o.q.r).n + ' · about ' + Math.round(o.d) + ' tiles away', btn:'Track', ok:true, fn:() => { F.qt = o.q.id; F.pin = 1; C.save(); }})) : []),
        ...list.map(q => { const s = st(q), on = s && !s.d; return {e:done(q.id) ? '✅' : (TONE[q.tone] || q.e || '📗'), n:(F.qt == q.id ? '📍 ' : '') + q.n + ' · ' + q.who, d:RG(q.r).n + (on ? ' · ' + (s.s >= q.steps.length ? 'go back to ' + q.who : q.steps[s.s].g) : done(q.id) ? '' : avail(q) ? ' · not started' : ' · locked: finish ' + (q.need || []).filter(i => !done(i)).map(i => '“' + QS[i].n + '”').join(', ')), btn:done(q.id) ? '' : F.qt == q.id ? 'Tracked' : 'Track', ok:!done(q.id) && (F.qt != q.id || !F.pin), fn:() => { F.qt = q.id; F.pin = 1; C.save(); }}; })]}; });
  const key = k => { if (k == '8') { if (C.panelOpen()) C.closePanel(); else open(); return true; } return false; };
  return {things, tick, draw, hud, target, pinned, pinGoal, brief, track, unpin, open, key, regionDone, regionHas, count, QS, ORDER, done,
    adm:{start:id => { F.q[id] = {s:0}; F.qt = id; return QS[id]; }, step:id => { const q = QS[id]; if (!F.q[id]) F.q[id] = {s:0}; advance(q); return F.q[id]; }, finishNow:id => { const q = QS[id]; F.q[id] = {d:1}; return true; }, tp:id => { const q = QS[id], a = stepAt(q); p.x = a.x; p.y = a.y + 34; return a; }, tpGiver:id => { const a = giverAt(QS[id]); p.x = a.x; p.y = a.y + 34; return a; }, snap:(x, y) => C.snap(x, y), rt:id => R[id], pt:(id, o) => pt(QS[id], o), gate:r => [regionHas(r), regionDone(r)], state:id => F.q[id], pts:id => { const q = QS[id], out = [giverAt(q)]; q.steps.forEach(S => { ['at', 'to', 'from'].forEach(k => { if (S[k]) out.push(pt(q, S[k])); }); (S.pts || []).forEach(o => out.push(pt(q, o))); (S.guards || []).forEach(o => out.push(pt(q, o))); }); return out; }}}; };
A.snowFQ = {add, init, QS, ORDER, REALM};
})();
