// Sugar Siege · Taffy Gates hold (23s): an enemy chasing the hero across a gate must chew the gate down first, never walk past it.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1200);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 // find a level with a gate spot whose two sides (along the route) are open ground
 const setup = await S(`for (let k = 1; k < 24; k++) d.SV.done[k] = {s:1, d:'normal'};
   for (let n = 4; n <= 24; n++) { d.startLevel(n, 'normal'); const L = d.L, T = L.T, GW = 36, open = (x, y) => [0, 3, 6].includes(T[y*GW + x]);
     for (const s of L.spots) { if (!s.gate) continue; const v = open(s.x, s.y - 1) && open(s.x, s.y + 1) && open(s.x, s.y - 2) && open(s.x, s.y + 2) && !open(s.x - 1, s.y) && !open(s.x + 1, s.y);
       const h = open(s.x - 1, s.y) && open(s.x + 1, s.y) && open(s.x - 2, s.y) && open(s.x + 2, s.y) && !open(s.x, s.y - 1) && !open(s.x, s.y + 1);
       if (v || h) return {n, i:s.i, x:s.x, y:s.y, dx:h ? 1 : 0, dy:v ? 1 : 0}; } } return null;`);
 ok('found a level with a gate in a gap', !!setup, setup);
 const gate = await S(`const s = ${JSON.stringify(setup)}; d.startLevel(s.n, 'normal'); d.R.coins = 9999; d.build(s.i, 'taffy'); d.startWave(); d.enemies.length = 0;
   const TS = 32, h = d.hero; h.x = (s.x + .5 + 1.2*s.dx)*TS; h.y = (s.y + .5 + 1.2*s.dy)*TS; h.hp = 99; h.max = 99;
   d.spawnEnemy('foot', {x:s.x, y:s.y}); const e = d.enemies[d.enemies.length - 1]; e.x = (s.x + .5 - 1.2*s.dx)*TS; e.y = (s.y + .5 - 1.2*s.dy)*TS; e.hp = e.max = 1e6; window._e = e; window._s = s;
   return {hp:d.R.spots[s.i].hp, max:d.bMaxHP(d.R.spots[s.i])};`);
 ok('a level-1 Taffy Gate has 160 health (was 90)', gate.max == 160, gate);
 // run 3 s: the footsoldier must stay on its own side and the gate must lose health
 const r = await S(`const s = window._s, e = window._e, TS = 32, side = () => ((e.x/TS - (s.x + .5))*s.dx + (e.y/TS - (s.y + .5))*s.dy);
   let crossed = 0; for (let k = 0; k < 60; k++) { d.hero.inv = 9; d.update(0.05); if (side() > -.45) crossed = 1; } return {crossed, dead:e.dead, side:side(), gateHp:d.R.spots[s.i].hp, chasing:e.chasing};`);
 ok('chasing enemy does not walk past the standing gate', !r.crossed && !r.dead, r);
 ok('it chews the gate instead', r.gateHp < gate.max, r);
 // once the gate is down, it may pass
 const r2 = await S(`const s = window._s, e = window._e, TS = 32; d.breakB(s.i); e.hp = e.max = 1e6; let k = 0; for (; k < 80; k++) { d.hero.inv = 9; d.update(0.05); if (((e.x/TS - (s.x + .5))*s.dx + (e.y/TS - (s.y + .5))*s.dy) > -.2) break; } return {k, ex:e.x/TS, ey:e.y/TS, hx:d.hero.x/TS, hy:d.hero.y/TS, dead:e.dead, rub:d.R.spots[s.i].rub, blk:!!e.block};`);
 ok('after the gate breaks the enemy gets through', r2.k < 80, r2);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
