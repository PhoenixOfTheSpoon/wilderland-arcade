// 24v: Sugar Siege enemies walk round corners to reach the Sorcerer, ignore him when they cannot reach him, give up on a kiting hero, and leave pockets
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), TS = 32, GW = d.GW, GH = d.GH; const T = () => d.L.T; const set = (x, y, v) => { T()[y*GW + x] = v; }; const C = x => (x + .5)*TS; ' + s + ' })()');
 // an open field: columns 12..30, rows 3..18 cleared
 const prep = `d.startLevel(1, 'normal'); d.startWave(); d.R.phase = 'wave'; d.enemies.length = 0; for (let y = 2; y <= 19; y++) for (let x = 10; x <= 32; x++) set(x, y, 0); d.dirty(); d.hero.max = d.hero.hp = 99;`;
 // A: the Sorcerer camps inside a ring of rock
 let r = await S(prep + `for (let y = 8; y <= 12; y++) for (let x = 18; x <= 22; x++) if (x == 18 || x == 22 || y == 8 || y == 12) set(x, y, 1); d.dirty(); d.hero.x = C(20); d.hero.y = C(10);
   d.spawnEnemy('foot', {x:24, y:10}); const e = d.enemies[d.enemies.length - 1]; e.x = C(24); e.y = C(10); e.hp = e.max = 1e6; d.update(0.05); const f0 = d.FN()[10*GW + 24]; let chased = 0;
   for (let k = 0; k < 100; k++) { d.hero.inv = 9; d.update(0.05); if (e.chasing) chased++; } const [tx, ty] = [Math.floor(e.x/TS), Math.floor(e.y/TS)]; return {chased, f0, f1:d.FN()[ty*GW + tx], hd:Math.hypot(e.x - d.hero.x, e.y - d.hero.y)};`);
 ok('camping behind walls: the enemy 2 tiles away never chases, it walks on toward the keep', r.chased == 0 && r.f1 < r.f0 - 2, r);
 // B: round a corner. A wall between them, the gap 2 tiles up
 r = await S(prep + `for (let y = 9; y <= 16; y++) set(21, y, 1); d.dirty(); d.hero.x = C(20); d.hero.y = C(10); d.spawnEnemy('foot', {x:22, y:10}); const e = d.enemies[d.enemies.length - 1]; e.x = C(22); e.y = C(10); e.hp = e.max = 1e6;
   let k = 0, hit = 0; const hp0 = d.hero.hp; for (; k < 160; k++) { d.hero.inv = 0; d.update(0.05); if (d.hero.hp < hp0) { hit = 1; break; } } return {hit, secs:k*.05, hd:Math.round(Math.hypot(e.x - d.hero.x, e.y - d.hero.y))};`);
 ok('a wall in the way: the enemy walks round the end of it and hits the Sorcerer (it used to push at the wall forever)', r.hit == 1 && r.secs < 8, r);
 // C: kiting. The Sorcerer stays 70 px ahead; after 7 s the enemy gives up
 r = await S(prep + `d.hero.x = C(20); d.hero.y = C(10); d.spawnEnemy('foot', {x:22, y:10}); const e = d.enemies[d.enemies.length - 1]; e.x = C(22); e.y = C(10); e.hp = e.max = 1e6; let gave = -1, chased = 0;
   for (let k = 0; k < 200; k++) { d.hero.inv = 9; d.hero.x = e.x - 70; d.hero.y = e.y; d.update(0.05); if (e.chasing) chased++; if (e.noChase > 0 && gave < 0) gave = k*.05; } return {gave, chased, chasingNow:e.chasing};`);
 ok('kiting: it chases for about 7 seconds, then leaves him alone and goes for the keep', r.gave > 6 && r.gave < 8.5 && !r.chasingNow, r);
 // D: an enemy in a pocket with no way to the keep walks out
 r = await S(prep + `for (let y = 8; y <= 12; y++) for (let x = 18; x <= 22; x++) if (x == 18 || x == 22 || y == 8 || y == 12) set(x, y, 1); d.dirty(); d.hero.x = C(4); d.hero.y = C(4); d.update(0.05);
   d.spawnEnemy('foot', {x:20, y:10}); const e = d.enemies[d.enemies.length - 1]; e.x = C(20); e.y = C(10); e.hp = e.max = 1e6; const in0 = d.FN()[10*GW + 20] >= 1e8; for (let k = 0; k < 160; k++) { d.hero.inv = 9; d.update(0.05); }
   const tx = Math.floor(e.x/TS), ty = Math.floor(e.y/TS); return {in0, out:d.FN()[ty*GW + tx] < 1e8, tx, ty};`);
 ok('an enemy shut in a pocket gets out and carries on', r.in0 && r.out, r);
 // E: the boss follows the same rules
 r = await S(prep + `for (let y = 9; y <= 16; y++) set(21, y, 1); d.dirty(); d.hero.x = C(20); d.hero.y = C(10); d.spawnBoss({x:22, y:10}, d.BOSSES[3]); const B = d.boss; B.x = C(22); B.y = C(10); B.exCd = 99; B.cd = 99;
   let best = 1e9; for (let k = 0; k < 160; k++) { d.hero.inv = 9; d.update(0.05); best = Math.min(best, Math.hypot(B.x - d.hero.x, B.y - d.hero.y)); } return {best:Math.round(best)};`);
 ok('a boss gets round the wall too', r.best < 30, r);
 const bad = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
