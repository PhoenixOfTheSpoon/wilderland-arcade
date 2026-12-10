// 30e: THE WILDS · the Sunken Crossing and the Runners' Shafts (the-wilds-shafts.js): the gate after the Warden, the doors, the map,
// the parkour moves with the real physics (jump height, sprint jumps, wall-jumps up a chimney, ledge grabs, slides under beams, crumbles, falls to the fire),
// every ledge reachable (a check from the real jump numbers), timed runs and the run board, Edda's warnings, breathers, staggers, 40% cap and the end,
// saved after a reload, and the phone size with its touch buttons.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms); await W(4000); const key0 = await E(app + '.profKey()');
 const slot = {v:1, lvl:40, xp:0, pts:0, st:{grit:10, edge:20, pace:10, wits:10}, cls:'warrior', hp:15, flask:3, cin:500, at:{a:'dstair', k:'fire', id:'dstair2'}, seen:{start:1}, abil:{}, dogN:0, tier:4, glow:0, t:5, asc:1};
 await E('localStorage.setItem("wl-wilds-v1:" + ' + JSON.stringify(key0) + ', ' + JSON.stringify(JSON.stringify({v:1, cur:0, slots:[slot, null, null]})) + ')');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openWilds()'); await W(2500); await p.keyboard.press('Enter'); await W(1200);
 // helpers in the page: hold the game's own clock (an empty panel) and step it by hand
 await E(`window.__k = { d:() => WLWilds.play.dbg(), S:() => WLWilds.sh.S(), K:WLWilds.sh.keys, hold:() => WLWilds.sh.openP({k:'hold'}),
   step:(n, f) => { for (let i = 0; i < n; i++) { if (f && f(i) === false) return i; WLWilds.play.tick(1/60); } return n; },
   clear:() => { for (const k in WLWilds.sh.keys) WLWilds.sh.keys[k] = false; },
   at:(a, x, y) => { const d = WLWilds.play.dbg(); d.go(a, {k:'spawn'}); d.foes.length = 0; WLWilds.play.tick(1/60); const P = d.P; P.x = x; P.y = y; P.vx = P.vy = 0; P.on = null; P.inv = 0; WLWilds.play.tick(1/60); return P; } }; 1`);
 const K = '__k';
 let r = await E(`(()=>{ const A = WLWilds.AREAS, S = __k.S(); return {areas:['crossing', 'shaft1', 'shaft2', 'shaft3', 'shaft4'].every(a => A[a] && A[a].view == 'side' && A[a].noTier), route:WLWilds.ROUTE.filter(a => /^(crossing|shaft)/.test(a)).join(), hidden:!A.crossing.mapIf(S) && !A.shaft1.mapIf(S), tiers:WLWilds.tiers.fires().filter(f => /^(crossing|shaft)/.test(f)).length, music:!!(window.WLMusic && WLMusic.areas().find(a => a.id == 'wilds_shafts'))}; })()`);
 ok('five new places (the Crossing and four Shaft areas), all on the map list but hidden until you have been there, their fires not in the tier lists, their own tune', r.areas && r.route == 'crossing,shaft1,shaft2,shaft3,shaft4' && r.hidden && r.tiers == 0 && r.music, r);
 // the gate after the Warden
 r = await E(`(()=>{ __k.hold(); const d = __k.d(), S = __k.S(); d.go('dstair', {k:'fire', id:'dstair2'}); d.foes.length = 0; S.seen.warden = 0; __k.step(2); const g = WLWilds.AREAS.dstair.gates.find(q => q.id == 'east'), before = {to:g.to, shut:g.shut}; S.seen.warden = 1; __k.step(2); const after = g.to && g.to.join(); d.P.x = 1392; d.P.y = 2400; __k.step(3); return {before, after, now:d.id, map:WLWilds.AREAS.crossing.mapIf(S)}; })()`);
 ok('before the Tide Warden falls the east gate is shut ("The water still holds this gate shut."); after, it leads to the Sunken Crossing, which then shows on the map', r.before.to == null && /water still holds/.test(r.before.shut) && r.after == 'crossing,west' && r.now == 'crossing' && r.map, r);
 r = await E(`(()=>{ const d = __k.d(); d.P.x = 742; d.P.y = 340;   /* 30f: the Pit door opens now; the Crooked Court is still under water */ __k.step(2); WLWilds.play.press('use'); __k.step(1); const a1 = d.id; d.go('crossing', {k:'fire', id:'crossing1'}); __k.step(1); d.P.x = 262; d.P.y = 340; __k.step(2); WLWilds.play.press('use'); __k.step(1); return {a1, a2:d.id, seen:__k.S().pk.seen.shaft1, map:WLWilds.AREAS.shaft1.mapIf(__k.S())}; })()`);
 ok("the Crossing's doors (30h: all four open now): the Crooked Court door leads to the Court; the Runners' Shafts door takes you to the Rope Walk, which goes on the map", r.a1 == 'court1' && r.a2 == 'shaft1' && r.seen && r.map, r);
 // ---- the real moves, with Pace 0 (the slowest a walk can be) ----
 r = await E(`(()=>{ const S = __k.S(); S.st.pace = 0; __k.clear(); const P = __k.at('shaft4', 600, 380); __k.step(20); const y0 = P.y; __k.K.jump = true; WLWilds.play.press('jump'); let top = y0; __k.step(60, () => { top = Math.min(top, P.y); }); __k.K.jump = false; const apex = Math.round(y0 - top);
   // a plain run jump and a sprint jump on the long floor of the Long Gutter's end
   const jumpFrom = (x0, runT) => { const Q = __k.at('shaft3', x0, 520); __k.step(10); __k.K.right = true; __k.step(Math.round(runT*60)); const xs = Q.x; __k.K.jump = true; WLWilds.play.press('jump'); let landed = null; __k.step(90, i => { if (i > 3 && Q.on) { landed = Q.x; return false; } }); __k.clear(); return Math.round(landed - xs); };
   const plain = jumpFrom(2590, .25), sprint = jumpFrom(2590, 1.0); S.st.pace = 10; return {apex, plain, sprint}; })()`);
 ok('jump height at least 80 px; a running jump at least 95 px; after a second of running (speed builds) at least 135 px: the numbers the ledge check below uses', r.apex >= 80 && r.plain >= 95 && r.sprint >= 135, r);
 r = await E(`(()=>{ const S = __k.S(); S.st.pace = 0; __k.clear(); __k.K.jump = true; const P = __k.at('shaft1', 1330, 460); __k.step(5); let dir = -1, jumps = 0; WLWilds.play.press('jump');
   const n = __k.step(60*10, i => { if (P.on && P.y <= 151) return false; __k.K.left = dir < 0; __k.K.right = dir > 0; __k.K.up = !!P.hang; if (!P.on && !P.hang && P.wallT > 0 && P.wallDir == dir && P.vy > -60) { WLWilds.play.press('jump'); jumps++; dir = -dir; } });
   __k.clear(); S.st.pace = 10; return {y:Math.round(P.y), on:!!P.on, jumps, sec:+(n/60).toFixed(1)}; })()`);
 ok('wall-jumps: bouncing between the two walls climbs the Rope Walk chimney (310 px) to the top', r.on && r.y <= 151 && r.jumps >= 3, r);
 r = await E(`(()=>{ __k.clear(); const P = __k.at('shaft2', 462, 1424); P.vy = 60; __k.K.right = true; __k.step(3); const hang = !!P.hang; __k.K.right = false; __k.K.up = true; __k.step(3); __k.clear(); return {hang, y:Math.round(P.y), x:Math.round(P.x), on:!!P.on}; })()`);
 ok('ledge grab: falling past a ledge while holding toward it, you catch it; Up climbs on top', r.hang && r.on && r.y == 1400 && r.x >= 470, r);
 r = await E(`(()=>{ __k.clear(); let P = __k.at('shaft1', 600, 460); __k.K.right = true; __k.step(60*3); const blocked = Math.round(P.x); P = __k.at('shaft1', 600, 460); __k.K.right = true; let slid = 0; __k.step(60*3, () => { if (P.x > 830) return false; if (P.x > 655 && !slid) { __k.K.down = true; slid = 1; } else if (slid == 1) { __k.K.down = false; slid = 2; } }); const x2 = Math.round(P.x); __k.clear(); return {blocked, x2, slideLeft:+P.slide.toFixed(2)}; })()`);
 ok('slide: you cannot walk under the low beam (stopped at its edge); running and pressing Down slides you under it and out the other side', r.blocked < 700 && r.x2 > 825, r);
 r = await E(`(()=>{ __k.clear(); const d = __k.d(), S = __k.S(); let P = __k.at('shaft1', 1180, 460); __k.step(5); P.x = 1650; P.y = 150; P.vy = 0; __k.step(2); const V = WLWilds.shafts.V(), c = V.cr[0]; const s1 = c.st; __k.step(Math.round(.6*60)); const s2 = c.st, hp0 = S.hp; __k.step(90); const fell = {x:Math.round(P.x), y:Math.round(P.y), hp:S.hp, hp0}; __k.step(Math.round(3*60)); return {s1, s2, s3:c.st, fell}; })()`);
 ok('crumbling planks shake when you land, fall after 0.5 s and come back 3 s later; falling costs no heart and puts you back at the last fire you passed', r.s1 == 'shake' && r.s2 == 'gone' && r.s3 == 'ok' && r.fell.x == 1202 && r.fell.y == 460 && r.fell.hp == r.fell.hp0, r);
 // ---- every ledge reachable: a graph of every place you can stand, joined by what the moves above can do ----
 r = await E(`(()=>{ const A = WLWilds.AREAS, out = {};
   for (const id of ['crossing', 'shaft1', 'shaft2', 'shaft3', 'shaft4']) { const a = A[id], s = [];
     for (const b of a.solids) s.push({x0:b[0], x1:b[0] + b[2], y:b[1], solid:1}); for (const q of a.planks || []) s.push({x0:q[0], x1:q[0] + q[2], y:q[1]}); for (const c of a.crumble || []) s.push({x0:c[0], x1:c[0] + c[2], y:c[1]});
     const beam = q => q.solid && a.solids.some(b => { const qb = a.solids.find(c => c[0] == q.x0 && c[1] == q.y); return qb && b !== qb && b[1] - (qb[1] + qb[3]) >= 10 && b[1] - (qb[1] + qb[3]) <= 20 && b[0] < q.x1 && b[0] + b[2] > q.x0; });   // a low beam: you slide under it, nobody stands on it
     const open = s.filter(q => !beam(q) && !a.solids.some(b => b[1] < q.y && b[1] + b[3] >= q.y && b[0] <= q.x0 && b[0] + b[2] >= q.x1));   // a top with a block on it is not a place to stand
     const link = (u, w) => { const dy = u.y - w.y, gap = Math.max(0, w.x0 - u.x1, u.x0 - w.x1); if (dy <= 0) return gap <= 90 || (gap <= 135 && u.x1 - u.x0 >= 140); if (dy <= 72) return gap <= 60; if (dy <= 96 && w.solid) return gap <= 30; return (a.chim || []).some(c => [u, w].every(q => q.x1 >= c.x0 - 45 && q.x0 <= c.x1 + 45 && q.y >= c.y0 - 2 && q.y <= c.y1 + 2)); };
     const sp = a.spawn, start = open.find(q => sp.x >= q.x0 && sp.x <= q.x1 && Math.abs(q.y - sp.y) < 2), seen = new Set([start]), todo = [start];
     while (todo.length) { const u = todo.pop(); for (const w of open) if (!seen.has(w) && link(u, w)) { seen.add(w); todo.push(w); } }
     const end = a.run ? open.find(q => q.x1 >= a.run.end.x && q.x0 <= a.run.end.x + a.run.end.w && q.y >= a.run.end.y && q.y <= a.run.end.y + a.run.end.h) : null;
     out[id] = {all:open.length, reached:seen.size, end:a.run ? seen.has(end) : true, miss:open.filter(q => !seen.has(q)).map(q => q.x0 + ',' + q.y)}; }
   return out; })()`);
 ok('every place to stand in the Crossing and the Shafts can be reached from where you come in, and every run finish can be reached', Object.values(r).every(o => o.reached == o.all && o.end), r);
 // ---- timed runs and the run board ----
 r = await E(`(()=>{ __k.clear(); const S = __k.S(), P = __k.at('shaft1', 160, 460); const c0 = S.cin; __k.step(5); P.x = 400; __k.step(60); const on = WLWilds.shafts.V().run.on, t1 = WLWilds.shafts.V().run.t; P.x = 2262; P.y = 460; __k.step(2); const V = WLWilds.shafts.V();
   let lines = null; const l0 = WLWilds.sh.lines; WLWilds.sh.lines = (who, arr) => { lines = arr; }; const SV = WLWilds._dbg().SV; SV.slots[1] = {pk:{best:{shaft1:.5}}}; WLWilds.shafts.board(); WLWilds.sh.lines = l0; SV.slots[1] = null; __k.hold();
   return {on, t1:+t1.toFixed(2), best:S.pk.best.shaft1, last:S.pk.last.shaft1, got:S.cin - c0, msg:V.run.msg, lines}; })()`);
 ok('a run: the clock starts at the start line, stops at the finish, keeps your best and last times, first run +40 cinders and faster than Edda +60', r.on && r.t1 > .9 && r.best > .9 && r.best < 1.2 && r.last.length == 1 && r.got == 100 && /NEW BEST/.test(r.msg) && /EDDA/.test(r.msg), r);
 ok("the run board (talk to it) lists each run: this walk's best, the best of all your walks (with which walk) and Edda's time", r.lines && r.lines.length == 4 && /The Rope Walk\. This walk: 0:01\.\d\. Best of your walks: 0:00\.5 \(walk 2\)\. Edda's time: 0:20\.0/.test(r.lines[1]) && /Chimney\. This walk: not run yet/.test(r.lines[2]), r.lines);
 // ---- Edda the Bellrunner ----
 r = await E(`(()=>{ __k.clear(); const S = __k.S(), d = __k.d(); S.seen.edda = 0; const P = __k.at('shaft4', 300, 380); __k.step(2); const B = WLWilds.shafts.B(); WLWilds.sh.closeP(); __k.hold(); const sc = WLWilds.stair.scale(S);
   const o = {ph:B && B.ph, hp:B && B.e.hp, want:Math.round(160*sc), inFoes:d.foes.includes(B.e)}; B.st = 'rest'; B.t = .01; __k.step(1); o.first = B.st; let tell = 0; __k.step(60*6, () => { if (B.st == 'ringTell') { tell = Math.max(tell, B.t); } if (B.st == 'rest' && tell) return false; }); o.tell = +tell.toFixed(2); o.waves = B.waves.length; o.rest = +B.t.toFixed(1);
   B.st = 'run'; B.t = 3; const h0 = B.e.hp; P.cd = 0; d.hitFoe(B.e, 5); o.runHit = h0 - B.e.hp; return o; })()`);
 ok('Edda waits on the Bell Roof (160 health, grown like the Warden); she runs to a bell, warns for 0.8 s (at least 0.6), sends two waves (never more), then rests 2 s', r.ph == 1 && r.hp == r.want && r.inFoes && r.first == 'run' && r.tell >= .6 && r.waves == 2 && r.rest >= 1.9, r);
 ok('while she runs she is too quick to hit', r.runHit == 0, r);
 r = await E(`(()=>{ const S = __k.S(), d = __k.d(), B = WLWilds.shafts.B(), P = d.P, mh = WLWilds.sh.maxHp(S); B.waves = []; B.st = 'rest'; B.t = 2; B.hitsIn = 0; B.lastMv = ''; P.on = {solid:1}; for (let i = 0; i < 3; i++) { P.cd = 0; d.hitFoe(B.e, 2); } const dz = B.st;
   S.hp = mh; P.inv = 0; P.x = 500; P.y = 380; B.st = 'rest'; B.t = 9; B.waves = [{x:500, dir:1, hit:0}]; __k.step(1); const lost = mh - S.hp; return {dz, lost, cap:Math.floor(mh*.4)}; })()`);
 ok('phase 1: three hits while she rests and she stumbles (3 s); a wave costs 2 hearts, never more than 40% of yours', r.dz == 'dazed' && r.lost >= 1 && r.lost <= Math.max(1, r.cap), r);
 r = await E(`(()=>{ const S = __k.S(), d = __k.d(), B = WLWilds.shafts.B(), P = d.P, e = B.e; e.hp = Math.round(e.max*.5); B.st = 'rest'; B.t = .01; P.inv = 9; __k.step(2); const o = {ph:B.ph}; __k.step(60*2, () => { if (B.st == 'climb' || e.y < 300) {} }); o.y = e.y;
   B.st = 'rest'; B.t = 2; const h0 = e.hp; d.hitFoe(e, 5); o.tooHigh = h0 - e.hp; B.st = 'rest'; B.t = .01; __k.step(2); o.tell = B.st == 'slatesTell' ? +B.t.toFixed(2) : B.st; o.slates = B.slates.length;
   B.st = 'rest'; B.t = 9; B.slates = []; P.x = 115; P.y = 245; P.on = {solid:1}; P.cd = 0; P.atk = 0; __k.step(1); WLWilds.play.press('hit'); __k.step(2); P.x = 845; P.y = 245; P.cd = 0; P.atk = 0; __k.step(2); WLWilds.play.press('hit'); __k.step(2); o.dazed = B.st; o.ey = e.y;
   B.lastMv = 'ground'; const h1 = e.hp; d.hitFoe(e, 4); o.dazedHit = h1 - e.hp; return o; })()`);
 ok('phase 2: she climbs to the middle bell and is too high to hit; up to 3 falling slates, warned 0.8 s; ring both side bells and she falls down dazed, where hits count more', r.ph == 2 && r.y == 245 && r.tooHigh == 0 && r.tell >= .6 && r.slates <= 3 && r.slates >= 1 && r.dazed == 'dazed' && r.ey == 380 && r.dazedHit > 0, r);
 r = await E(`(()=>{ const S = __k.S(), d = __k.d(), B = WLWilds.shafts.B(), P = d.P, e = B.e; e.hp = Math.round(e.max*.2); B.st = 'rest'; B.t = .01; P.inv = 9; __k.step(2); const o = {ph:B.ph}; B.cyc = 0; B.st = 'rest'; B.t = .01; __k.step(2); o.tell = B.st == 'chargeTell' ? +B.t.toFixed(2) : B.st;
   e.x = 300; B.st = 'charge'; B.t = 1.6; B.cdir = 1; P.x = 330; P.y = 380; P.on = {solid:1}; P.slide = .4; P.inv = 0; __k.step(8); o.trip = B.st; return o; })()`);
 ok('phase 3: she comes down to race you: a charge warned 0.8 s; slide under her and she trips', r.ph == 3 && r.tell >= .6 && r.trip == 'dazed', r);
 r = await E(`(()=>{ const S = __k.S(), d = __k.d(), B = WLWilds.shafts.B(), P = d.P, e = B.e; B.st = 'rest'; B.t = 9; B.lastMv = 'ground'; P.on = null; P.mv = ''; P.slide = 0; P.hang = null; const h0 = e.hp; d.hitFoe(e, 4); const air = h0 - e.hp; B.lastMv = 'air'; const h1 = e.hp; d.hitFoe(e, 4); const same = h1 - e.hp; return {air, same}; })()`);
 ok('a different move from your last hit (ground, air, wall-jump, slide) does half again as much: no prize for one attack over and over', r.air > r.same, r);
 r = await E(`(()=>{ const S = __k.S(), d = __k.d(), B = WLWilds.shafts.B(), e = B.e, c0 = S.cin; e.hp = 1; B.st = 'rest'; d.hitFoe(e, 50); __k.step(2); return {seen:S.seen.edda, B:!!WLWilds.shafts.B(), panel:WLWilds._dbg().panel && WLWilds._dbg().panel.who, cin:S.cin - c0}; })()`);
 ok('beating her: she rings her bell one last time and rests; it is saved, and she pays cinders', r.seen == 1 && !r.B && r.panel == 'Edda the Bellrunner' && r.cin >= 250, r);
 // ---- the warnings everywhere else are unchanged ----
 r = await E(`(()=>{ const d = __k.d(); d.go('mill', {k:'spawn'}); return {move:!!d.A.move, crossingMove:!!WLWilds.AREAS.crossing.move}; })()`);
 ok('only the Shafts move the new way: other side-view places (the Mill, the Crossing) keep the old moves', !r.move && !r.crossingMove, r);
 // ---- saved after a reload ----
 await E('WLWilds.sh.closeP(); WLWilds.sh.save()'); await W(300); await p.reload(); await W(4000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openWilds()'); await W(2500);
 r = await E(`(()=>{ const s = WLWilds._dbg().SV.slots[0]; return {best:s.pk && s.pk.best.shaft1, seen:s.pk && s.pk.seen.shaft4, edda:s.seen.edda, warden:s.seen.warden}; })()`);
 ok('after a reload the walk still has its run times, the places seen and Edda beaten', r.best > .9 && r.seen == 1 && r.edda == 1 && r.warden == 1, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close();
 // ---- a phone ----
 const ph = await L.start({ctx:{viewport:{width:390, height:844}, hasTouch:true, isMobile:true}}); const q = ph.p; await q.waitForTimeout(4000); const k2 = await q.evaluate(ph.app + '.profKey()');
 const s2 = Object.assign({}, slot, {at:{a:'shaft1', k:'fire', id:'shaft1a'}, seen:{start:1, warden:1}});
 await q.evaluate('localStorage.setItem("wl-wilds-v1:" + ' + JSON.stringify(k2) + ', ' + JSON.stringify(JSON.stringify({v:1, cur:0, slots:[s2, null, null]})) + ')');
 await q.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await q.evaluate(ph.app + '.openWilds()'); await q.waitForTimeout(2500); await q.keyboard.press('Enter'); await q.waitForTimeout(1500);
 r = await q.evaluate(`(()=>{ const btn = t => [...document.querySelectorAll('#wl-wilds div')].some(b => b.textContent.trim() == t); return {area:WLWilds.play.dbg().id, up:btn('Up'), down:btn('Down'), left:btn('<'), right:btn('>'), cv:(r => r.width > 300)(document.querySelector('#wl-wilds canvas').getBoundingClientRect())}; })()`);
 await q.screenshot({path:'dev-tests/art/wilds-shafts-phone.png'});
 ok('on a phone the Rope Walk opens with the touch buttons it needs (left, right, Up, Down: slide and ledges use them)', r.area == 'shaft1' && r.up && r.down && r.left && r.right && r.cv, r);
 const e3 = ph.errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors on the phone', e3.length == 0, e3.slice(0, 3));
 await ph.b.close(); })();
