// 31y: Sugar Siege terrain stage 7: Sugar Cubes (start with 3), the bounty list (kills on real levels count, Creative maps do not; a finished list pays
// and a new one comes), the CAKE TANK (8 cubes, one a level, rolls to the battle, frosting cannon with splash, sprinkle gun, slices for the keep, kept in
// the saved run) and castle levels 6-10 paid with Sugar Cubes (Jonah's question 200 answer). Cubes merge from the cloud when the cloud is newer.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:820}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), X = window.WLSugar.X, CK = window.WLSugar.cake; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r = await S(`const SV = d.SV; delete SV.cubes; delete SV.bounty; SV.done = {}; for (let k = 1; k <= 8; k++) SV.done[k] = {s:1, d:'normal'}; return {c:CK.cubes(), list:SV.bounty.list.map(q => q.k + ':' + q.n), pay:SV.bounty.pay, from:SV.bounty.list.every(q => X.EN[q.k].from <= 9)};`);
 ok('everyone starts with 3 Sugar Cubes and a bounty list of 3 kinds of enemy you have met', r.c == 3 && r.list.length == 3 && r.from && r.pay >= 3, r);
 r = await S(`const SV = d.SV; SV.bounty = {list:[{k:'foot', n:3, got:0}, {k:'kale', n:1, got:0}, {k:'celery', n:1, got:0}], pay:3, n:1}; SV.cubes = 3; d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; d.spawnQ.forEach(q => q.at = 1e9);
   const kill = k => { d.spawnEnemy(k, d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; e.floret = 1; d.killE(e); }; kill('foot'); kill('foot'); const mid = SV.bounty.list[0].got; kill('foot'); kill('kale'); const c0 = SV.cubes; kill('celery'); return {mid, cubes:SV.cubes, c0, fresh:SV.bounty.list.every(q => q.got == 0), n:SV.bounty.n};`);
 ok('kills count on the bounty list; finishing it pays its Sugar Cubes and brings a new list', r.mid == 2 && r.c0 == 3 && r.cubes == 6 && r.fresh && r.n == 2, r);
 r = await S(`const SV = d.SV; SV.bounty = {list:[{k:'foot', n:5, got:0}, {k:'kale', n:5, got:0}, {k:'celery', n:5, got:0}], pay:3, n:1}; const m = {name:'t', w:36, h:22, t:'0'.repeat(36*22), sp:[{x:35, y:11}], n:3}; d.startLevel(3, 'normal', null, m); d.startWave(); d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; e.floret = 1; d.killE(e); return SV.bounty.list[0].got;`);
 ok('kills on a Creative map do not count', r == 0, r);
 // the Cake Tank
 r = await S(`const SV = d.SV; SV.cubes = 5; d.startLevel(6, 'normal'); const w1 = CK.build(X), c1 = SV.cubes; SV.cubes = 9; const w2 = CK.build(X), c2 = SV.cubes, w3 = CK.build(X); return {w1, c1, w2, c2, w3, has:!!d.R.cake};`);
 ok('the Cake Tank costs 8 Sugar Cubes (not enough: refused, nothing spent), one per level', /8 Sugar Cubes/.test(r.w1) && r.c1 == 5 && r.w2 == '' && r.c2 == 1 && /already/.test(r.w3) && r.has, r);
 r = await S(`d.startWave(); d.enemies.length = 0; d.spawnQ.forEach(q => q.at = 1e9); const es = []; for (let k = 0; k < 6; k++) { d.spawnEnemy('kale', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; e.hp = e.max = 5000; e.sp = 0; e.root = 999; es.push(e); }
   d.R.keepHP = d.keepMax()*.5; const h0 = d.R.keepHP; for (let i = 0; i < 60; i++) d.update(.05); const p0 = CK.pos(), d0 = Math.hypot(p0.x - es[0].x, p0.y - es[0].y); for (let i = 0; i < 500; i++) d.update(.05); const p1 = CK.pos(), d1 = Math.hypot(p1.x - es[0].x, p1.y - es[0].y);
   const hurt = es.filter(e => e.hp < 5000).length, sticky = es.some(e => e.stacks > 0); return {d0:Math.round(d0), d1:Math.round(d1), hurt, sticky, healed:+(d.R.keepHP - h0).toFixed(1), max:d.keepMax()};`);
 ok('in a wave it rolls toward the Broccoli Army', r.d1 < r.d0, r);
 ok('its frosting cannon splashes several enemies at once (and is sticky)', r.hurt >= 3 && r.sticky, r);
 ok('and it serves the keep slices: the keep is repaired over time', r.healed >= r.max*.02*4 - 1, r);
 r = await S(`const run = JSON.parse(JSON.stringify(d.R)); d.startLevel(6, 'normal', run); return !!d.R.cake && CK.has(X);`); ok('a saved run keeps its Cake Tank', r);
 await S(`for (let i = 0; i < 5; i++) d.update(.05); return 1;`); await p.waitForTimeout(300); await p.screenshot({path:'dev-tests/art/sugar-cake.png'});
 // castle levels 6-10 with cubes
 r = await S(`const SV = d.SV; d.startLevel(6, 'normal'); d.R.keepLv = 5; d.R.coins = 99999; SV.cubes = 1; d.openPanel({k:'keep'}); const btn = () => [...document.querySelectorAll('.ss-card button')].find(x => /Grow/.test(x.textContent)); const txt = btn().textContent; btn().click(); const lv1 = d.R.keepLv;
   SV.cubes = 5; d.openPanel({k:'keep'}); btn().click(); return {txt, lv1, lv2:d.R.keepLv, cubes:SV.cubes, coins:d.R.coins};`);
 ok('castle level 6 costs 2 Sugar Cubes (not coins): refused with 1, bought with 5 (3 left, coins untouched)', /2 Sugar Cubes/.test(r.txt) && r.lv1 == 5 && r.lv2 == 6 && r.cubes == 3 && r.coins == 99999, r);
 r = await S(`const SV = d.SV; SV.cubes = 4; SV.cubesT = 100; CK.merge(SV, {cubes:20, cubesT:200, bounty:{list:[{k:'foot', n:9, got:4}], pay:3, n:7}}); const a = SV.cubes; CK.merge(SV, {cubes:1, cubesT:50}); return {a, b:SV.cubes, n:SV.bounty.n};`);
 ok('cubes from another device are taken only when that save is newer', r.a == 20 && r.b == 20 && r.n == 7, r);
 r = await S(`d.setScr('map'); return /Sugar Cubes: \\d+ · bounty list/.test(document.querySelector('.ss-card').innerText);`); ok('the Sugar Map shows your Sugar Cubes and the bounty list', r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); })();
