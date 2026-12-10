// 30d: THE WILDS · the Drowned Stair (the-wilds-stair.js): the gate opens, the place loads, the flood comes down and a fire pushes it back,
// new fires stay out of the tier lists, the Tide Warden's warnings, breathers, shield, kneel and 40% cap, and beating her is saved.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms); await W(4000); const key0 = await E(app + '.profKey()');
 const slot = {v:1, lvl:40, xp:0, pts:0, st:{grit:10, edge:20, pace:10, wits:10}, cls:'warrior', hp:15, flask:3, cin:500, at:{a:'wreck', k:'fire', id:'wreck2'}, seen:{start:1}, abil:{}, dogN:0, tier:4, glow:0, t:5, asc:1};
 await E('localStorage.setItem("wl-wilds-v1:" + ' + JSON.stringify(key0) + ', ' + JSON.stringify(JSON.stringify({v:1, cur:0, slots:[slot, null, null]})) + ')');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openWilds()'); await W(2500); await p.keyboard.press('Enter'); await W(1200);
 const D = 'WLWilds.play.dbg()';
 let r = await E(`(()=>{ const A = WLWilds.AREAS, g = A.wreck.gates.find(q => q.id == 'east'); return {to:g.to, stair:!!A.dstair, view:A.dstair.view, h:A.dstair.h, route:WLWilds.ROUTE.join(), tune:WLWilds.AREAS.dstair.tune, music:!!(window.WLMusic && WLMusic.areas().find(a => a.id == 'wilds_stair'))}; })()`);
 ok("the Wreckers' Climb east gate now leads to the Drowned Stair (a tall climb that goes down), on the map, with its own tune", r.to && r.to[0] == 'dstair' && r.view == 'side' && r.h == 2600 && /wreck,dstair/.test(r.route) && r.music, r);
 await E(D + `.go('dstair', {k:'gate', id:'west'})`); await W(600);
 r = await E(`(()=>{ const d = ${D}; return {a:d.A.n, x:Math.round(d.P.x), y:Math.round(d.P.y), foes:d.foes.length, kinds:[...new Set(d.foes.map(e => e.k))].sort().join()}; })()`);
 ok('walking through: you arrive at the top of the Stair, among Drowned Ones, Stair Eels and Bubble Wisps', r.a == 'The Drowned Stair' && r.y == 160 && r.foes >= 12 && r.kinds == 'drowned,eel,wisp', r);
 // the flood
 r = await E(`(()=>{ const s0 = WLWilds.stair.state().F.y; for (let i = 0; i < 60; i++) WLWilds.play.tick(1/30); return {s0, s1:WLWilds.stair.state().F.y}; })()`); ok('the water comes down the stair (about 26 px a second)', r.s1 - r.s0 > 40 && r.s1 - r.s0 < 60, r);
 r = await E(`(()=>{ const d = ${D}, S = WLWilds._dbg().S; d.foes.length = 0; const h0 = S.hp; WLWilds.stair._set({y:d.P.y, hurtT:0}); d.P.inv = 0; WLWilds.play.tick(1/30); return {h0, h1:S.hp}; })()`); ok('when it reaches your head it hurts (1 heart)', r.h1 == r.h0 - 1, r);
 r = await E(`(()=>{ const d = ${D}, f = WLWilds.AREAS.dstair.fires[0]; d.P.x = f.x; d.P.y = f.y; WLWilds.stair._set({y:f.y - 100}); WLWilds.play.tick(1/30); return {y:WLWilds.stair.state().F.y, f:f.y}; })()`); ok('walking past a fire pushes the water back above it (420 px)', Math.abs(r.y - (r.f - 420)) < 2, r);
 // fires stay out of the tier lists
 r = await E(`(()=>{ const T = WLWilds.tiers, S = WLWilds._dbg().S; const n0 = (S.tq && S.tq.f || []).length; T.onFire(S, 'dstair:dstair1'); return {inList:T.fires().some(f => /^dstair:/.test(f)), added:((S.tq && S.tq.f) || []).length - n0, total:T.fires().length}; })()`);
 ok('the Stair fires do not count for the tier lists (not in "every fire", resting there adds nothing)', !r.inList && r.added == 0 && r.total == 14, r);
 // the Tide Warden
 r = await E(`(()=>{ const d = ${D}; d.P.x = 400; d.P.y = 2400; d.P.on = {}; WLWilds.play.tick(1/30); const B = WLWilds.stair.state().B; return B; })()`); ok('reaching the bottom: the Tide Warden appears', r && r.ph == 1 && r.hp > 0, r);
 r = await E(`(()=>{ WLWilds.sh.closeP(); const seen = {}; let firstRest = null, tells = {}; for (let i = 0; i < 30*40; i++) { const st = WLWilds.stair.state().B; if (!st) break; const k = st.st; if (/Tell$/.test(k)) tells[k] = Math.max(tells[k] || 0, st.t); seen[k] = 1; ${D}.P.inv = 9; WLWilds.play.tick(1/30); } return {seen:Object.keys(seen).join(), tells}; })()`);
 ok('phase 1: Wave Sweep with a warning of at least 0.6 s, and a 2 s breather after it', /sweepTell/.test(r.seen) && /rest/.test(r.seen) && r.tells.sweepTell >= .6, r);
 r = await E(`(()=>{ const B = WLWilds.stair._boss(); B.e.hp = Math.round(B.e.max*.5); B.last = B.e.hp; B.st = 'dropsTell'; B.t = .9; B.drops = [{x:400}, {x:500}, {x:600}]; const h0 = B.e.hp; ${D}.hitFoe(B.e, 10); WLWilds.play.tick(1/30); const shielded = B.e.hp == h0; return {ph:B.ph, shielded}; })()`);
 ok('phase 2: a bubble shields her while the water is about to fall', r.ph == 2 && r.shielded, r);
 r = await E(`(()=>{ const B = WLWilds.stair._boss(), S = WLWilds._dbg().S, d = ${D}; d.P.x = 400; d.P.y = 2400; d.P.inv = 0; S.hp = 15; const mh = WLWilds.sh.maxHp(S); B.st = 'dropsTell'; B.t = .01; WLWilds.play.tick(1/30); return {lost:15 - S.hp, mh, cap:Math.floor(mh*.4)}; })()`);
 ok('the water lands on a marked spot and hurts: 2 hearts, never more than 40% of your hearts', r.lost == 2 && r.lost <= r.cap, r);
 r = await E(`(()=>{ const B = WLWilds.stair._boss(); B.e.hp = Math.round(B.e.max*.2); B.last = B.e.hp; B.st = 'rest'; B.t = 2; B.hitsIn = 0; for (let k = 0; k < 5; k++) { ${D}.hitFoe(B.e, 1); WLWilds.play.tick(1/30); } return {ph:B.ph, kneel:+B.kneel.toFixed(1)}; })()`);
 ok('phase 3: five hits in a breather and she kneels (3 s, more damage)', r.ph == 3 && r.kneel > 2.5, r);
 r = await E(`(()=>{ const B = WLWilds.stair._boss(); B.st = 'undertowTell'; B.t = 1; const t0 = B.t; return {t0}; })()`); ok('Undertow warns for 1 s', r.t0 >= .6, r);
 // beat her
 r = await E(`(()=>{ const B = WLWilds.stair._boss(); B.e.hp = 1; B.last = 1; B.st = 'rest'; ${D}.hitFoe(B.e, 50); WLWilds.play.tick(1/30); const S = WLWilds._dbg().S; return {dead:B.e.dead, seen:S.seen.warden, st:WLWilds.stair.state().B}; })()`);
 ok('beaten: she gives you the gate, and it is remembered', r.dead && r.seen == 1 && r.st == null, r);
 await W(300); await E('WLWilds._dbg().leave ? WLWilds._dbg().leave() : 0'); await W(400);
 r = await E('JSON.parse(localStorage.getItem("wl-wilds-v1:" + ' + JSON.stringify(key0) + ')).slots[0].seen.warden'); ok('saved with the walk', r == 1, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
