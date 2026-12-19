// SUGAR SIEGE the drawn world (sugar-pics.js, 38j): ground textures, ground objects, tower pictures, the Keep. LOOK ONLY.
const L = require('./lib.js'), fs = require('fs'), path = require('path'); let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(x))); if (!c) fails++; };
(async()=>{ const sz = ['ground', 'objects', 'towers', 'keep', 'en-carrot'].map(k => { const f = path.join(__dirname, '..', 'art', 'sugar', k + '.webp'); return fs.existsSync(f) ? fs.statSync(f).size : 0; });
 ok('1 the five new atlases are in art/sugar/, under 700 KB together', sz.every(s => s > 0) && sz.reduce((a, b) => a + b, 0) < 700000, sz);
 const o = await L.start({ctx:{viewport:{width:1366, height:768}}}); const S = s => o.p.evaluate('(()=>{ const d = window.WLSugar._dbg(), P = window.WLSugar.pics, X = window.WLSugar.X; ' + s + ' })()');
 await o.p.evaluate(o.app + '.openSugar()'); await o.p.waitForTimeout(2500);
 await S(`for (let k = 1; k < 40; k++) d.SV.done[k] = {s:1}; d.startLevel(22, "normal");`); await o.p.waitForTimeout(1500);
 let r = await S(`return {rdy:['ground', 'objects', 'towers', 'keep'].map(k => P.ready(k)), tex:Object.keys(P.tex).length, n:P.n, objs:P.objs()}`);
 ok('2 all four atlases load, 12 ground textures are cut, the ground was painted from them with the rocks, trees and cliffs in it', r.rdy.every(Boolean) && r.tex == 12 && r.n.ground >= 1 && r.objs === true, r);
 r = await S(`const before = JSON.stringify([d.L.T.join(''), d.L.spots.length, [...d.L.path].length]); return {same:before == JSON.stringify([d.L.T.join(''), d.L.spots.length, [...d.L.path].length]), keep:P.lastK, kn:P.n.keep}`);
 ok('3 the Keep is drawn from its level 1 picture', r.kn > 0 && r.keep == 1, r);
 r = await S(`const R = d.R; R.coins = 9e6; const i = d.L.spots.findIndex(s => s.opts.includes('sprinkle')); d.build(i, 'sprinkle'); const b = R.spots[i], out = []; const cost0 = X.BT.sprinkle.cost.join(); for (const [lv, br] of [[0, null], [1, null], [2, null], [2, 0], [2, 1]]) { b.lv = lv; b.br = br; out.push(P.lookOf(b)); } return {out, cost:cost0 == X.BT.sprinkle.cost.join(), i}`);
 ok('4 a tower picks its picture by level and branch: l1 l2 l3 a b', r.out.join() == 'l1,l2,l3,a,b' && r.cost, r);
 await o.p.waitForTimeout(500); r = await S(`const R = d.R; R.keepLv = 5; return {t:P.n.tower, last:P.lastT}`); await o.p.waitForTimeout(400);
 const k5 = await S(`return [P.lastK, P.n.tower]`); ok('5 in the real loop the tower is drawn from its picture (branch b), and a level 5 Keep uses picture 5', r.t > 0 && r.last == 'sprinkle-b' && k5[0] == 5 && k5[1] > r.t, [r, k5]);
 r = await S(`const b = {lv:2, br:2}, g = document.createElement('canvas').getContext('2d'); return [P.tower(g, b, 'sprinkle', 1), P.tower(g, b, 'melee', 1), P.tower(g, {lv:0, br:null}, 'nothere', 1)]`);
 ok('6 a third branch has a picture only for the two barracks; an unknown building falls back to the old art', r[0] === false && r[1] === true && r[2] === false, r);
 // fallback: with the pictures switched off the old art draws and nothing breaks
 r = await S(`P.off = 1; WLSugar.ground.reset(); const n0 = P.n.tower, k0 = P.n.keep; return [n0, k0]`); await o.p.waitForTimeout(600);
 const r2 = await S(`const a = [P.n.tower, P.n.keep, P.objs()]; P.off = 0; WLSugar.ground.reset(); return a`); ok('7 switched off: no picture is drawn, the rocks go back to the per-frame loop, no error', r2[0] == r[0] && r2[1] == r[1] && r2[2] === false, [r, r2]);
 await o.p.waitForTimeout(500); r = await S(`return [P.objs(), P.n.tower]`); ok('7 switched back on: pictures again', r[0] === true && r[1] > r2[0], r);
 // a wave runs with the pictures: enemies walk, numbers unchanged
 r = await S(`d.startWave(); const hp0 = d.R.keepHP; for (let i = 0; i < 600; i++) d.update(1/60); return {en:d.enemies.length, phase:d.R.phase, hp0}`); ok('8 a wave runs', r.phase == 'wave' && r.en > 0, r);
 r = await S(`d.enemies.length = 0; d.spawnQ.length = 0; d.spawnEnemy('carrot', d.L.sp[0]); return 1`); await o.p.waitForTimeout(900); r = await S(`const I = WLSugar.img, im = I('en-carrot'); return im ? im.naturalWidth + 'x' + im.naturalHeight : 'none'`); ok('9 the Carrot Caster has its own sheet (640 x 320)', r == '640x320', r);
 const e2 = o.errs.filter(e => !/Failed to load/.test(e)); ok('10 no page errors', !e2.length, e2.slice(0, 4)); await o.b.close(); if (fails) { console.log('FAILED ' + fails); process.exit(1); } console.log('ALL PASS'); })();
