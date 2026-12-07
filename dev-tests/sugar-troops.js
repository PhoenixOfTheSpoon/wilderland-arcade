// Sugar Siege · troops (23t): G = follow the hero / hold here, melee gang up, ranged focus what melee holds, ranged buff.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1200);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 await S(`for (let k = 1; k < 6; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(5, 'normal'); d.R.coins = 9999;
   const m = d.L.spots.findIndex(s => s.opts.includes('melee')), r = d.L.spots.findIndex((s, j) => j != m && s.opts.includes('ranged')); d.build(m, 'melee'); d.build(r, 'ranged'); d.upgrade(r); window._m = m; window._r = r;
   d.startWave(); d.enemies.length = 0; for (let k = 0; k < 40; k++) d.update(0.05); d.enemies.length = 0;`);
 ok('ranged troop level 2 does 8 damage (was 5)', (await S('return d.troops.find(q => q.home == window._r).ty.dmg')) == 8);
 // G: follow
 await p.keyboard.press('g'); ok('G turns follow on', await S('return !!d.R.follow'));
 const far = await S(`const h = d.hero; h.x = (3 + 6.5)*32; h.y = (d.KY + .5)*32; for (let k = 0; k < 400; k++) { d.enemies.length = 0; d.update(0.05); } return Math.max(...d.troops.filter(q => !q.dead).map(q => Math.hypot(q.x - h.x, q.y - h.y)));`);
 ok('every troop gathers round the hero', far < 70, Math.round(far));
 await p.keyboard.press('g'); ok('G again turns follow off', !(await S('return !!d.R.follow')));
 const held = await S(`const h = d.hero, at = d.troops.map(q => [q.x, q.y]); h.x = (3 + 2.5)*32; for (let k = 0; k < 80; k++) { d.enemies.length = 0; d.update(0.05); } return Math.max(...d.troops.map((q, k) => Math.hypot(q.x - at[k][0], q.y - at[k][1])));`);
 ok('then they hold where they are when the hero walks away', held < 30, Math.round(held));
 // gang up + focus: one tough enemy walks into them
 const t = await S(`const q0 = d.troops.find(q => q.ty.rng < 40); d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; e.hp = e.max = 1e5; e.x = q0.x + 30; e.y = q0.y; e.sp = 0;
   let shotsAt = 0, shotsAll = 0; for (let k = 0; k < 60; k++) { d.update(0.05); } const mel = d.troops.filter(q => q.ty.rng < 40 && q.foe === e).length; const rng = d.troops.filter(q => q.ty.rng > 40);
   d.spawnEnemy('foot', d.L.sp[0]); const e2 = d.enemies[d.enemies.length - 1]; e2.hp = e2.max = 1e5; e2.sp = 0; e2.x = rng[0].x + 40; e2.y = rng[0].y + 40;
   return {mel, held:!!e.block, pick:rng.map(q => d.focusIn(q.x, q.y, q.ty.rng) === e)};`);
 ok('more than one melee troop fights the same enemy', t.mel >= 2, t);
 ok('ranged troops pick the enemy the melee troops hold (if in range)', t.pick.every(x => x), t);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
