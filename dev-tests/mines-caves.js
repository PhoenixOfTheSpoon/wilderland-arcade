// 28w: Deep Mines · the Endless Deep: 2,000,000 caves past the Armageddon Core.
const L = require('./lib.js');
const G = [200,200,200,200,200,200,200,200,200,200,200,200];
const idle = extra => Object.assign({v:1, ore:1e40, life:9.6e299, grid:G.slice(), hires:40, up:{}, last:Date.now(), tix:{d:'',n:0}, gems:0, geodes:0, best:200, chests:{299:1}, gtree:{}, gemBank:0, fixLife:1, core300:Date.now() - 1000, coreCleared:Date.now() - 1000}, extra || {});
(async()=>{ let fails = 0; const ok = (n, c, v) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 // ---- the maths (no page needed beyond loading the file) ----
 { const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, idle:idle()}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   let r = await E('(()=>{ const C = WLCaves; return {N:C.N, s1:C.secs(1), sN:C.secs(C.N), all:Math.round(C.cum(C.N)), f10:C.fit(C.cum(10)), f10b:C.fit(C.cum(10) - 1e-6), fN:C.fit(1e30), f0:C.fit(0)}; })()');
   ok('2,000,000 caves; cave 1 needs 6 s of work, the last 806 s; about 812 million s in all; the cave finder is exact', r.N == 2000000 && r.s1 == 6.0004 && Math.round(r.sN) == 806 && Math.abs(r.all - 812000400) < 1000 && r.f10 == 10 && r.f10b == 9 && r.fN == 2000000 && r.f0 == 0, r);
   r = await E('(()=>{ const C = WLCaves, S = {}; const a = C.dig(S, 6.0004*1e10, 1e10, 0, true), s1 = {...S}; const b2 = C.dig(S, 3*1e10, 1e10, 0, true), s2 = {...S}; const z = C.dig(S, 1e40, 1, 0, true), s3 = {...S}; const off = C.dig({}, 1e20, 1e10, 0, false); const lamp = (() => { const T = {}; C.dig(T, 60e10, 1e10, 10, true); return T.cave; })(); return {a, s1, b2, s2, z, s3, off, lamp, plain:(() => { const T = {}; C.dig(T, 60e10, 1e10, 0, true); return T.cave; })()}; })()');
   ok('one cave of work digs exactly one cave; half a cave shows as half', r.a == 1 && r.s1.cave == 1 && r.s1.cdig < 1e-6 && r.b2 == 0 && Math.abs(r.s2.cdig - 3/6.0008) < 1e-6, r);
   ok('a tiny dig rate (selling miners, a Rebirth) never makes caves cheaper: the best rate is kept', r.s3.cref == 1e10 && r.s3.cave < 1e30, r.s3);
   ok('no digging counts before you stand at the calmed Core', r.off === 0, r);
   ok('Cave Lamps Lv 10 dig twice as fast', r.lamp == 2*r.plain || Math.abs(r.lamp - 2*r.plain) <= 1, {lamp:r.lamp, plain:r.plain});
   // ---- in the game ----
   await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.open("idle")'); await W(2500); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
   r = await E('Arcade._mines.get()'); ok('at the calmed Core the Endless Deep is on: cave 1 in the first region (ice), with a name', r.caveOn && r.cave == 0 && r.caveBiome == 'ice' && !!r.caveName && r.depth == 299, {caveOn:r.caveOn, cave:r.cave, biome:r.caveBiome, name:r.caveName, depth:r.depth});
   for (let i = 0; i < 8; i++) { await E('Arcade.lastAct = Date.now()'); await W(500); } r = await E('Arcade._mines.get()'); ok('steady mining digs: after about 4 s of play the first cave is part dug (or dug)', r.cave > 0 || r.cdig > .3, {cave:r.cave, cdig:r.cdig});
   const shot = await E('document.querySelector("canvas") ? 1 : 0'); if (shot) await p.screenshot({path:'/tmp/caves.png'});
   ok('no page errors', !errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)).length, errs.slice(0, 3)); await b.close(); }
 // ---- time away digs caves; a Rebirth keeps them ----
 { const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, idle:idle({last:Date.now() - 2*3600e3, cave:500, cdig:.25, cref:1})}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.open("idle")'); await W(2500);
   let r = await E('Arcade._mines.get()'); ok('two hours away: caves were dug while away, and the old 500 are kept', r.cave > 500, {cave:r.cave, cref:r.cref});
   await W(1200); r = await E('document.body.innerText'); 
   r = await E('(()=>{ const P = ' + app + '.P, q = WLP.doRebirth({...P, tickets:1e30, earned:1e30, rebirths:3, idle:{...P.idle, cave:777, cdig:.5, cref:5}}); return q && q.patch.idle && [q.patch.idle.cave, q.patch.idle.cdig, q.patch.idle.cref, q.patch.idle.core300 > 0]; })()'); ok('a Rebirth keeps every cave dug (and the Core stays calmed)', r && r[0] == 777 && r[1] == .5 && r[2] == 5 && r[3], r);
   ok('no page errors', !errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)).length, errs.slice(0, 3)); await b.close(); }
 // ---- before the Core is calmed nothing changes ----
 { const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, idle:idle({core300:0, coreCleared:0})}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.open("idle")'); await W(2000); for (let i = 0; i < 4; i++) { await E('Arcade.lastAct = Date.now()'); await W(400); }
   const r = await E('Arcade._mines.get()'); ok('before the Core is calmed: no caves, the last layer looks as before', !r.caveOn && r.cave == 0 && r.caveBiome == 'armageddon', {caveOn:r.caveOn, cave:r.cave, biome:r.caveBiome});
   ok('no page errors', !errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)).length, errs.slice(0, 3)); await b.close(); }
})();
