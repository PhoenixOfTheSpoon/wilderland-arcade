// 28j: Potato Drills never hit a tower (they used to take the "bully" turn, and a pack of them broke a tower in seconds).
const L = require('./lib.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:1366,height:768}}});
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(3000);
 const r = await p.evaluate(`(()=>{ const d = window.WLSugar._dbg(), out = [];
  for (const lv of [9, 14, 20]) { try { d.startLevel(lv, 'normal'); if (d.R.phase != 'wave') d.startWave(); d.boss && (d.boss.dead = 1); d.enemies.length = 0; d.spawnQ.length = 0; d.R.coins = 1e6;
   const types = Object.keys(d.X().BT).filter(t => !d.X().BT[t].gate); d.L.spots.forEach((s, i) => { if (s.gate) return; try { d.build(i, types[i % types.length]); } catch (e) {} });
   const built = d.R.spots.map((b, i) => b && !b.rub ? i : -1).filter(i => i >= 0);
   for (let k = 0; k < 8; k++) d.spawnEnemy('drill', d.L.sp[k % d.L.sp.length]); d.enemies.forEach(e => { e.hp = e.max = 1e7; });
   const log = []; let prev = d.R.spots.map(b => b ? b.hp : 0);
   for (let k = 0; k < 2400; k++) { d.hero.inv = 9; d.update(0.05); d.R.spots.forEach((b, i) => { if (!b) return; if (b.hp < prev[i] - 0.01) { const s = d.L.spots[i]; const near = d.enemies.map(e => [e.k, Math.round(Math.hypot(e.x - s.px, e.y - s.py)), !!e.bully]).sort((a, c) => a[1] - c[1])[0]; if (log.length < 12) log.push({t:Math.round(k*.05), i, type:b.t, from:Math.round(prev[i]), to:Math.round(b.hp), max:Math.round(d.bMaxHP(b)), rub:b.rub, near}); } prev[i] = b.hp; }); }
   out.push({lv, built:built.length, types:types.slice(0, 8), log, left:d.enemies.length}); } catch (e) { out.push({lv, err:String(e)}); } }
  return out; })()`);
 const bad = r.filter(x => x.err || x.log.length || x.built < 5); if (bad.length) process.exitCode = 1; console.log((bad.length ? 'FAIL' : 'PASS') + ' 8 Potato Drills walk past 25+ towers on levels 9, 14 and 20 for two minutes and no tower loses health → ' + JSON.stringify(bad).slice(0, 300)); await b.close(); })();
