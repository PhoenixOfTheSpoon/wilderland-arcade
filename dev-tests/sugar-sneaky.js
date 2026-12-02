// Sugar Siege · the Carrot Caster is gone (23t): its slot is a Spinach Brute look-alike that hits from far away with invisible shots and bursts into RED leaves.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 const r = await S(`for (let k = 1; k < 8; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(8, 'normal'); d.startWave(); d.enemies.length = 0;
   d.spawnEnemy('carrot', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1], h = d.hero; e.hp = e.max = 1e5; h.x = e.x - 180; h.y = e.y; if (!d.L.T) return null; h.hp = 2; h.inv = 0;
   let sawShot = 0, kinds = new Set(); for (let k = 0; k < 60; k++) { h.x = e.x - 180; h.y = e.y; d.update(0.05); d.shots.forEach(o => { if (o.from == 'enemy') kinds.add(o.kind); }); } return {name:window.WLSugar.X.EN.carrot.n, hurt:h.hp < 2 || !!h.dead, kinds:[...kinds]};`);
 ok('it is called Spinach Brute', r && r.name == 'Spinach Brute', r);
 ok('it hurts the hero from 180 px away', r && r.hurt, r);
 ok('its shots are the invisible kind (never drawn)', r && r.kinds.length && r.kinds.every(k => k == 'unseen'), r);
 ok('no Carrot Caster left in the game', !(await p.evaluate(() => JSON.stringify(window.WLSugar.X.EN).includes('Carrot'))));
 const red = await S(`d.hero.hp = 99; const e = d.enemies.find(o => o.k == 'carrot' && !o.dead); e.hp = 1; d.fx.length = 0; d.killE(e, 'hero'); const cols = new Set(d.fx.filter(f => f.leaf).map(f => f.col)); return [...cols];`);
 ok('its leaves burst RED, not green', red.length == 1 && red[0] == '#e8283c', red);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
