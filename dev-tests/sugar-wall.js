// 24w: Taffy Gates are solid walls: the army walks round a standing gate when there is another way, and chews it only when it is the only way in
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), TS = 32; ' + s + ' })()');
 // a 36 x 22 field cut in two by a rock wall at column 20 with two doors (rows 5 and 16); the Broccoli Field is on the right at row 6, so the top door is the short way
 let r = await S(`let t = ''; for (let y = 0; y < 22; y++) for (let x = 0; x < 36; x++) t += (x == 20 && y != 5 && y != 16) ? '1' : '0'; const cm = {name:'My map 1', w:36, h:22, t, sp:[{x:35, y:6}], n:10};
   d.startLevel(10, 'normal', null, cm); const gi = d.L.spots.findIndex(s => s.gate && s.x == 20 && s.y == 5); window._gi = gi; return {gi, gates:d.L.spots.filter(s => s.gate).map(s => [s.x, s.y])};`);
 ok('the short door has a Taffy Gate spot', r.gi >= 0, r);
 const run = `d.startWave(); d.spawnQ.length = 0; d.enemies.length = 0; d.hero.x = 3.5*TS; d.hero.y = 2.5*TS; d.hero.max = d.hero.hp = 99; d.spawnEnemy('foot', {x:34, y:6}); const e = d.enemies[d.enemies.length - 1]; e.hp = e.max = 1e6; e.sp = 120; e.bully = false; let top = 0, bot = 0;
   for (let k = 0; k < 500; k++) { d.hero.inv = 9; d.update(0.05); const tx = Math.floor(e.x/TS), ty = Math.floor(e.y/TS); if (tx == 20 && ty == 5) top = 1; if (tx == 20 && ty == 16) bot = 1; if (tx < 18) break; }
   const g = d.R.spots[window._gi]; const out = {top, bot, gateHp:g ? Math.round(g.hp) : null, gateMax:g ? Math.round(d.bMaxHP(g)) : null, x:Math.floor(e.x/TS)}; d.endWave(); return out;`;
 r = await S(run); ok('no gate: the army takes the short door', r.top == 1 && r.bot == 0, r);
 r = await S(`d.R.coins = 9999; d.build(window._gi, 'taffy'); return !!d.R.spots[window._gi]`); ok('a Taffy Gate is built in the short door', r, r);
 r = await S(run); ok('gate standing: the army walks round through the other door and never touches the gate', r.top == 0 && r.bot == 1 && r.gateHp == r.gateMax && r.x < 18, r);
 r = await S(`d.L.T[16*36 + 20] = 1; d.dirty(); return 1`); r = await S(run); ok('with the other door bricked up the gate is the only way in: they chew it', r.bot == 0 && r.gateHp < r.gateMax, r);
 const bad = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
