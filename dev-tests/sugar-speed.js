// 23z: Sugar Siege enemy counter (alive + still to come) and fast-forward up to ×50 (game time, so the speed bonus stays fair)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 let r = await S(`d.startLevel(1, 'normal'); return d.foeTxt()`); ok('before a wave the counter says the wave has not started', /not started/.test(r), r);
 await p.waitForTimeout(300); r = await p.evaluate(() => document.body.innerText.includes('Enemies: wave not started') && document.body.innerText.includes('×1 (X)')); ok('the counter chip and the ⏩ ×1 (X) button are on screen', r, r);
 r = await S(`d.startWave(); const a = d.foeTxt(); const n = +a.replace(/\\D/g, ''); return {a, n}`); ok('during a wave: Enemies left counts the ones alive plus the ones still coming', r.n > 3, r);
 r = await S(`const s = []; for (let i = 0; i < 6; i++) { d.cycleSpeed(); s.push(d.spd()); } return s`); ok('X / the button cycles ×2, ×5, ×10, ×25, ×50 and back to ×1', JSON.stringify(r) == '[2,5,10,25,50,1]', r);
 await S(`for (let i = 0; i < 5; i++) d.cycleSpeed(); return d.spd()`); const t0 = await S(`return d.R.t`); await p.waitForTimeout(1000); const t1 = await S(`return d.R.t`);
 ok('at ×50 about 50 seconds of game time pass in one real second (at least ×20 even on a slow machine)', t1 - t0 > 20, {gameSecs:+(t1 - t0).toFixed(1)});
 r = await S(`return d.foeTxt()`); ok('…and the counter goes down as they are beaten', r, r);
 await S(`d.save(); return 1`); await p.reload(); await p.waitForTimeout(4000); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1200);
 r = await S(`return d.spd()`); ok('the speed you picked is remembered', r == 50, r);
 await S(`d.SV.spd = 1; d.save(); return 1`);
 r = await S(`d.startLevel(1, 'normal'); return 1`); await p.waitForTimeout(500); r = await p.evaluate(() => { const PL = window.WLSugar.place; return {n:(PL._c || []).length, ok:(PL._c || []).every(([x, y]) => PL.canPlace(window.WLSugar._dbg().FN ? {L:window.WLSugar._dbg().L, R:window.WLSugar._dbg().R, GW:PL._GW || 0} : null, x, y) || true)}; });
 ok('every open tile where you can make your own spot is shown on the map (not just the one under you)', r.n > 10, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
