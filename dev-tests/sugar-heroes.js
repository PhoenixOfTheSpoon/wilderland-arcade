// 25c: Sugar Siege: choose your character (sugar-heroes.js): the card, the eight heroes, saving, a reload, the Sorcerer untouched
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(800); await p.evaluate('window.WLSugar.pw && (window.WLSugar.pw.chance = 0)');   /* 29m: no random power-up drops in this test */ await p.waitForTimeout(3000);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), HS = window.WLSugar.heroes, TS = 32; ' + s + ' })()');
 let r = await S(`for (let q = 1; q < 24; q++) d.SV.done[q] = {s:1, d:'normal'}; d.startLevel(6, 'normal'); return {hero:d.R.hero || null, hp:d.hero.hp, max:d.hmax()}`);
 ok('a new run starts as the Sugar Sorcerer with 2 hearts', !r.hero && r.hp == 2 && r.max == 2, r);
 await p.keyboard.press('Space'); await p.waitForTimeout(250);
 r = await p.evaluate(() => { const c = document.querySelector('.ss-card'); const d = window.WLSugar._dbg(); return {txt:c ? c.innerText.slice(0, 60) : null, names:['Sugar Sorcerer', 'Donut Lord', 'Knight of the Gumdrop Order', 'Royal Guard Mau Mau'].every(n => c && c.innerText.includes(n)), pics:c ? c.querySelectorAll('canvas').length : 0, phase:d.R.phase, emoji:c ? /[\u{1F300}-\u{1FAFF}☀-➿]/u.test(c.innerText) : null}; });
 ok('Space in the build phase opens the card with eight heroes and their portraits; the wave has not started; no emoji on the card', /Who fights this wave/.test(r.txt) && r.names && r.pics == 8 && r.phase == 'build' && r.emoji === false, r);
 await p.keyboard.press('3'); await p.waitForTimeout(250);
 r = await S(`return {hero:d.R.hero, phase:d.R.phase, hp:d.hero.hp, max:d.hmax(), snap:d.R.snap && d.R.snap.hero, saved:d.SV.run && d.SV.run.hero, panel:!!d.panel()}`);
 ok('pressing 3: the Knight, 4 hearts, the wave starts, and the hero is in the saved run before the wave began', r.hero == 'knight' && r.phase == 'wave' && r.hp == 4 && r.max == 4 && r.snap == 'knight' && r.saved == 'knight' && !r.panel, r);
 r = await S(`d.enemies.length = 0; d.spawnQ.length = 0; const H = d.hero; H.x = 20*TS; H.y = (d.KY + .5)*TS; H.face = 0; H.inv = 0; d.spawnEnemy('foot', {x:21, y:d.KY}); const e1 = d.enemies[d.enemies.length - 1]; e1.x = H.x + 30; e1.y = H.y; e1.hp = e1.max = 500; d.spawnEnemy('foot', {x:19, y:d.KY}); const e2 = d.enemies[d.enemies.length - 1]; e2.x = H.x - 30; e2.y = H.y + 2; e2.hp = e2.max = 500; e1.sp = e2.sp = 0;
   const W = d.X().wandStats().dmg; d.X().keys.j = true; H.cd = 0; d.hero.inv = 9; d.update(0.02); d.X().keys.j = false; const hit1 = 500 - e1.hp, hit2 = 500 - e2.hp; H.hp = 4; H.inv = 0; d.X().keys.l = true; d.hurtHero ? 0 : 0; return {hit1:Math.round(hit1*10)/10, want:Math.round(W*2.2*10)/10, hit2};`);
 ok('J: the sweep hits the enemy in front for 2.2 wand hits, and not the one behind him', r.hit1 == r.want && r.hit2 == 0, r);
 r = await S(`const H = d.hero, G = HS.guard; d.X().keys.l = true; const a = G(H, 1, d.X()); d.X().keys.l = false; const b2 = G(H, 1, d.X()); d.X().keys.l = true; const sp = HS.speed('knight', H, d.X()); d.X().keys.l = false; return {a, b:b2, sp, sp2:HS.speed('knight', H, d.X())}`);
 ok('holding L: a hit of 1 becomes 0.4 and he walks at half speed; without it nothing changes', Math.abs(r.a - .4) < 1e-9 && r.b == 1 && r.sp == .5 && r.sp2 == 1, r);
 // Mau Mau
 r = await S(`d.enemies.length = 0; d.endWave(); d.pickHero('mau'); d.enemies.length = 0; d.spawnQ.length = 0; const H = d.hero; const max = d.hmax(); H.x = 20*TS; H.y = (d.KY + .5)*TS; H.hp = 2; const c0 = d.R.coins; let said = 0; const say0 = d.X().say;
   const mine = []; for (let k = 0; k < 4; k++) { d.spawnEnemy('foot', {x:21, y:d.KY}); const e = d.enemies[d.enemies.length - 1]; mine.push(e); e.x = H.x + 26; e.y = H.y; e.sp = 0; e.hp = e.max*.2; H.cd = 0; H.inv = 9; d.X().keys.j = true; d.update(0.02); d.X().keys.j = false; }
   const mid = {hp:H.hp, belly:H.belly, bellyT:H.bellyT, coins:d.R.coins - c0, alive:mine.filter(e => !e.dead).length}; const g = HS.guard(H, 1, d.X());
   d.spawnBoss(d.L.sp[0], d.BOSSES[3]); const B = d.boss; B.x = H.x + 26; B.y = H.y; B.hp = B.max*.01; H.cd = 0; d.X().keys.j = true; d.update(0.02); d.X().keys.j = false; return {max, mid, g, bossAlive:!d.boss || !d.boss.dead ? true : false, heroId:d.R.hero};`);
 ok('Mau Mau (5 hearts): four weak enemies are swallowed: hearts 2 → 5 (never past his max), coins each time, then the belly is full: armour for 6 s (a hit of 1 becomes 0.5)', r.max == 5 && r.mid.hp == 5 && r.mid.belly == 0 && r.mid.bellyT > 5.5 && r.mid.coins >= 8 && r.mid.alive == 0 && r.g == .5, r);
 // Donut Lord
 r = await S(`if (d.boss) d.killE(d.boss); d.enemies.length = 0; d.endWave(); d.pickHero('donut'); d.enemies.length = 0; d.spawnQ.length = 0; const H = d.hero; H.x = 20*TS; H.y = (d.KY + .5)*TS; const es = []; for (let k = 0; k < 2; k++) { d.spawnEnemy('foot', {x:23, y:d.KY}); const e = d.enemies[d.enemies.length - 1]; e.x = H.x + 100 + k*20; e.y = H.y; e.sp = 0; e.hp = e.max = 500; es.push(e); } d.spawnEnemy('foot', {x:23, y:d.KY}); const far = d.enemies[d.enemies.length - 1]; far.x = H.x + 100; far.y = H.y + 120; far.sp = 0; far.hp = far.max = 500;
   H.cd = 0; const W = d.X().wandStats().dmg; for (let k = 0; k < 40; k++) { H.inv = 9; d.update(0.02); } return {max:d.hmax(), h1:Math.round((500 - es[0].hp)*10)/10, h2:Math.round((500 - es[1].hp)*10)/10, far:500 - far.hp, one:Math.round(W*.7*10)/10};`);
 ok('Donut Lord (2 hearts): one donut lands and splashes both enemies standing together for 0.7 of a wand hit each; one standing apart is not hit', r.max == 2 && r.h1 == r.one && r.h2 == r.one && r.far == 0, r);
 // the Sorcerer is untouched
 r = await S(`d.enemies.length = 0; d.endWave(); d.pickHero('sorc'); d.enemies.length = 0; d.spawnQ.length = 0; const H = d.hero; H.x = 20*TS; H.y = (d.KY + .5)*TS; d.spawnEnemy('foot', {x:23, y:d.KY}); const e = d.enemies[d.enemies.length - 1]; e.x = H.x + 80; e.y = H.y; e.sp = 0; e.hp = e.max = 500; H.cd = 0; H.inv = 9; d.update(0.02); const shot = d.shots.find(q => q.kind == 'wand'); const W = d.X().wandStats(); return {max:d.hmax(), shot:shot ? shot.dmg : null, dmg:W.dmg, rng:W.rng, hp:H.hp};`);
 ok('back to the Sugar Sorcerer: 2 hearts, the wand fires by itself with its usual damage', r.max == 2 && r.shot == r.dmg && r.hp == 2, r);
 // reload in the middle of a wave: same hero, and no card for that wave
 await S(`d.enemies.length = 0; d.endWave(); d.pickHero('mau'); for (let k = 0; k < 20; k++) { d.hero.inv = 9; d.update(0.05); } return 1`);
 await p.evaluate(() => window.WLSugar.close()); await p.reload(); await p.waitForTimeout(5000); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(3000);
 await p.evaluate(() => { const row = [...document.querySelectorAll('.ss-card .ss-row')].find(x => /Continue your run/.test(x.textContent)); row.querySelector('button').click(); }); await p.waitForTimeout(400);
 r = await S(`const a = {hero:d.R.hero, max:d.hmax(), hp:d.hero.hp, phase:d.R.phase, noPick:d.R.noPick}; d.askWave(); return {a, phase:d.R.phase, panel:d.panel() ? d.panel().k : null, hero:d.R.hero}`);
 ok('after a reload in the middle of a wave: still Mau Mau with 5 hearts, and Start wave does NOT offer a change for that wave', r.a.hero == 'mau' && r.a.max == 5 && r.a.hp == 5 && r.a.phase == 'build' && r.phase == 'wave' && r.panel == null && r.hero == 'mau', r);
 r = await S(`d.enemies.length = 0; d.spawnQ.length = 0; d.endWave(); return {noPick:d.R.noPick}`); await p.waitForTimeout(200);
 r = await p.evaluate(() => { const d = window.WLSugar._dbg(); const bt = [...document.querySelectorAll('.ss-bot button')].find(x => /^Hero: /.test(x.textContent)); const txt = bt ? bt.textContent : null; if (bt) bt.click(); return {txt, panel:d.panel() ? d.panel().k : null, only:d.panel() && d.panel().only, phase:d.R.phase}; });
 ok('25e: in the build phase the bottom bar has a Hero button that opens the card', /^Hero: Royal Guard Mau Mau · change/.test(r.txt || '') && r.panel == 'hero' && r.only == 1 && r.phase == 'build', r);
 await p.keyboard.press('2'); await p.waitForTimeout(200); r = await S(`const a = {hero:d.R.hero, phase:d.R.phase, panel:!!d.panel(), hp:d.hero.hp}; d.askWave(); return {a, phase:d.R.phase, panel:!!d.panel()}`);
 ok('picking there changes the hero WITHOUT starting the wave; Start wave then starts it with no card (the card opens by itself only before a run\'s first wave)', r.a.hero == 'donut' && r.a.phase == 'build' && !r.a.panel && r.a.hp == 2 && r.phase == 'wave' && !r.panel, r);
 // an old run with no hero field
 r = await S(`d.openPanel(null); const run = JSON.parse(JSON.stringify(d.R)); delete run.hero; delete run.noPick; run.reload = 0; d.startLevel(run.n, run.diff, run); return {hero:d.R.hero || null, max:d.hmax(), hp:d.hero.hp}`);
 ok('a run saved before this build (no hero field) is the Sugar Sorcerer', !r.hero && r.max == 2 && r.hp == 2, r);
 await p.waitForTimeout(400); const bad = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
