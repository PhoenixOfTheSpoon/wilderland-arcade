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
 ok('super-fast Celery Spearmen: about 10% / 12.5% / 15% on easy / normal / hard', Math.abs(z.easy - 10) < 1.5 && Math.abs(z.normal - 12.5) < 1.5 && Math.abs(z.hard - 15) < 1.5, z);
 ok('they have 5x health, 3x damage and are about 3.5x faster', z.hpX == 5 && z.dmgX == 3 && z.spX > 2.9 && z.spX < 4.2, z);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
