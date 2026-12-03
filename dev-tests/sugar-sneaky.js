// Sugar Siege · the Carrot Caster is gone (23t): its slot is a Spinach Brute look-alike that throws leaves and bursts into RED leaves.
// 23u: range 140 (was 230), the leaves are visible; and 10% / 12.5% / 15% of Celery Spearmen are super fast (3.5x speed, 5x health, 3x damage).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 const r = await S(`for (let k = 1; k < 8; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(8, 'normal'); d.startWave(); d.enemies.length = 0;
   d.spawnEnemy('carrot', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1], h = d.hero; e.hp = e.max = 1e5; h.x = e.x - 120; h.y = e.y; if (!d.L.T) return null; h.hp = 2; h.inv = 0;
   let sawShot = 0, kinds = new Set(); for (let k = 0; k < 60; k++) { h.x = e.x - 120; h.y = e.y; d.update(0.05); d.shots.forEach(o => { if (o.from == 'enemy') kinds.add(o.kind); }); } return {name:window.WLSugar.X.EN.carrot.n, hurt:h.hp < 2 || !!h.dead, kinds:[...kinds]};`);
 ok('it is called Spinach Brute', r && r.name == 'Spinach Brute', r);
 ok('it hurts the hero from 120 px away', r && r.hurt, r);
 ok('its shots are visible leaves', r && r.kinds.length && r.kinds.every(k => k == 'leaf'), r);
 const far = await S(`const e = d.enemies.find(o => o.k == 'carrot' && !o.dead), h = d.hero; h.hp = 2; h.dead = false; d.shots.length = 0; let n = 0; for (let k = 0; k < 60; k++) { h.inv = 0; h.x = e.x - 180; h.y = e.y; d.update(0.05); n += d.shots.filter(o => o.from == 'enemy').length; } return {n, hp:h.hp};`);
 ok('it no longer reaches the hero from 180 px away', far.n == 0 && far.hp == 2, far);
 ok('no Carrot Caster left in the game', !(await p.evaluate(() => JSON.stringify(window.WLSugar.X.EN).includes('Carrot'))));
 const red = await S(`d.hero.hp = 99; const e = d.enemies.find(o => o.k == 'carrot' && !o.dead); e.hp = 1; d.fx.length = 0; d.killE(e, 'hero'); const cols = new Set(d.fx.filter(f => f.leaf).map(f => f.col)); return [...cols];`);
 ok('its leaves burst RED, not green', red.length == 1 && red[0] == '#e8283c', red);
 const z = await S(`const out = {}; for (const df of ['easy', 'normal', 'hard']) { d.startLevel(3, df); d.startWave(); let n = 0, fast = 0, ok2 = 1; for (let k = 0; k < 40; k++) { d.enemies.length = 0; for (let j = 0; j < 80; j++) d.spawnEnemy('celery', d.L.sp[0]); for (const e of d.enemies) { n++; if (e.zoom) { fast++; if (e.dmgX != 3 || e.max < 4*d.X ? 0 : 0) {} } } } out[df] = +(fast/n*100).toFixed(1); }
   d.enemies.length = 0; let f = null, nrm = null; while (!f || !nrm) { d.spawnEnemy('celery', d.L.sp[0]); const e = d.enemies.pop(); if (e.zoom) f = f || e; else nrm = nrm || e; } out.hpX = +(f.max/nrm.max).toFixed(1); out.dmgX = f.dmgX; out.spX = +(f.sp/nrm.sp).toFixed(1); return out;`);
 ok('super-fast Celery Spearmen (23x): about 5% / 7.5% / 10% on easy / normal / hard', Math.abs(z.easy - 5) < 1.5 && Math.abs(z.normal - 7.5) < 1.5 && Math.abs(z.hard - 10) < 1.5, z);
 ok('they have 5x health, 3x damage and are only about 2x faster (23x)', z.hpX == 5 && z.dmgX == 3 && z.spX > 1.6 && z.spX < 2.3, z);
 const zs = await S(`d.startLevel(3, 'hard'); d.startWave(); let mx = 0; for (let j = 0; j < 4000; j++) { d.enemies.length = 0; d.spawnEnemy('celery', d.L.sp[0]); const e = d.enemies[0]; if (e.zoom) mx = Math.max(mx, e.sp); } return mx;`);
 ok('a super-fast Celery Spearman is never as fast as the Sugar Sorcerer (150), even as an elite', zs > 100 && zs < 150, zs);
 const sp = await S(`d.startLevel(3, 'normal'); d.startWave(); const R0 = Math.random; let splits = 0, florets = 0, again = 0; for (let j = 0; j < 2000; j++) { d.enemies.length = 0; d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[0]; d.killE(e); const kids = d.enemies.filter(q => !q.dead && q !== e); if (kids.length) { splits++; florets += kids.length; if (kids.some(q => q.max >= e.max)) again = -99; for (const q of kids) { d.killE(q); if (d.enemies.filter(z => !z.dead && z !== e && !kids.includes(z)).length) again++; } } } return {pct:splits/20, per:florets/Math.max(1, splits), again};`);
 ok('a Broccoli Footsoldier splits into two half-health florets 10% of the time, and florets never split again (23x)', Math.abs(sp.pct - 10) < 2 && sp.per == 2 && sp.again == 0, sp);
 const mu = await S(`d.startLevel(5, 'normal'); d.startWave(); d.enemies.length = 0; d.spawnEnemy('shroom', d.L.sp[0]); const m = d.enemies[0]; const out = {pops:0}; for (let i = 0; i < 6 && !m.dead; i++) { m.hp = 1; d.killE(m); if (!m.dead) { out.pops++; out['hp' + i] = m.hp == m.max; } } out.dead = !!m.dead; const minis = d.enemies.filter(q => q.k == 'mini'); out.minis = minis.length;
   const mi = minis[0]; d.killE(mi); out.miniUp = !mi.dead; const before = d.enemies.length; d.killE(mi); out.miniDead = !!mi.dead; out.miniNoSpawn = d.enemies.length == before; out.miniX = mi.dmgX; out.miniBomb = !!d.FN && 1; return out;`);
 ok('a Mushroom gets back up at full health 4 times, dropping a Little Mushroom each time, and stays down the 5th time (23y)', mu.pops == 4 && mu.hp0 && mu.hp3 && mu.dead && mu.minis == 4, mu);
 ok('a Little Mushroom gets back up once (dies twice) and never drops more; it hits 1.25x a Bomber (tier 2.5)', mu.miniUp && mu.miniDead && mu.miniNoSpawn && mu.miniX == 1.25, mu);
 const tr = await S(`const B = window.WLSugar._dbg(); return 1;`);
 const t3 = await p.evaluate(async () => { const t = await (await fetch('sugar-siege.js')).text(); return {m:/Peppermint Paladins/.test(t) && /\{n:'Peppermint Paladin', hp:140/.test(t), r:/Jellybean Jugglers/.test(t) && /\{n:'Jellybean Juggler', hp:40/.test(t)}; });
 ok('each barracks has a third level-4 troop: Peppermint Paladins (melee) and Jellybean Jugglers (ranged)', t3.m && t3.r, t3);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
