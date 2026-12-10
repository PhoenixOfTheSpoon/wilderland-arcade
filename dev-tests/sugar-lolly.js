// 29m: Sugar Siege lollipop helpers (sugar-lolly.js): hired in the Keep panel, they follow the hero and zap, scoop candies, and mend. Picture: sugar-lolly.png.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), Lo = window.WLSugar.lolly, P = window.WLSugar.pw, X = window.WLSugar.X; ' + s + ' })()');
 ok('the helper file loaded with the game', await S('return !!(Lo && Lo.tick && Lo.rows)'));
 await S(`d.startLevel(1, 'normal'); X.R.coins = 5000;`); await p.waitForTimeout(400);
 // the Keep panel
 await p.keyboard.press('k'); await p.waitForTimeout(500);
 let r = await p.evaluate(() => [...document.querySelectorAll('.ss-row')].map(x => x.innerText.split('\n')[0]).filter(t => /Pop/.test(t)));
 ok('the Keep panel (K) lists the three lollipop helpers', r.join() == 'Zappy Pop,Scoop Pop,Mendy Pop', r);
 const hire = n => p.evaluate(n => { const row = [...document.querySelectorAll('.ss-row')].find(x => x.innerText.startsWith(n)); const bt = row && row.querySelector('button'); if (bt) bt.click(); return bt ? bt.innerText : null; }, n);
 r = await hire('Zappy Pop'); await p.waitForTimeout(200); let st = await S('return {l:X.R.lolly, c:X.R.coins}'); ok('Hire costs 150 Chocolate Coins and Zappy Pop joins', r && /150/.test(r) && st.l.zap == 1 && st.c == 4850, {r, st});
 await hire('Zappy Pop'); await p.waitForTimeout(150); await hire('Zappy Pop'); await p.waitForTimeout(150); st = await S('return {l:X.R.lolly.zap, c:X.R.coins}'); r = await p.evaluate(() => { const row = [...document.querySelectorAll('.ss-row')].find(x => x.innerText.startsWith('Zappy Pop')); return {txt:row.innerText, btn:!!row.querySelector('button')}; });
 ok('it upgrades to level 3 (300, then 600), then says max with no button', st.l == 3 && st.c == 3950 && /max/.test(r.txt) && !r.btn, {st, r});
 r = await S('X.R.coins = 100; return Lo.buy("scoop", X) ? "bought" : X.R.lolly.scoop | 0;'); ok('not enough coins: nothing is bought', r === 0, r);
 await S('X.R.coins = 5000; Lo.buy("scoop", X); Lo.buy("mend", X);'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 // they work in a wave
 await S(`d.startWave(); d.enemies.length = 0;`);
 r = await S(`d.spawnEnemy('avocado', d.L.sp[0]); const e = d.enemies[0]; e.freeze = 99; e.x = X.hero.x + 80; e.y = X.hero.y; const h = e.hp; for (let i = 0; i < 50; i++) d.update(.05); return {h, now:e.hp, wand:X.wandStats().dmg};`);
 ok('Zappy Pop zaps a nearby enemy (2.5 s at level 3: about 2 zaps of full wand damage)', r.h - r.now >= r.wand*1.5, r);
 r = await S(`d.enemies.length = 0; P._dbg.reset(); P._dbg.put(X, X.hero.x + 150, X.hero.y, 'coins'); const c0 = X.R.coins; for (let i = 0; i < 30; i++) d.update(.05); return {left:P.drops.length, got:X.R.coins - c0};`);
 ok('Scoop Pop brings a candy 150 away to you (Scoop level 1: 160)', r.left == 0 && r.got > 0, r);
 r = await S(`P._dbg.reset(); P._dbg.put(X, X.hero.x + 250, X.hero.y, 'coins'); for (let i = 0; i < 30; i++) d.update(.05); return P.drops.length;`); ok('but not one 250 away at level 1', r == 1, r);
 r = await S(`P._dbg.reset(); Lo._dbg.st().mend.mend = 0; const H = X.hero; H.hp = 1; d.enemies.length = 0; d.spawnEnemy('avocado', d.L.sp[0]); const e = d.enemies[0]; for (let i = 0; i < 520; i++) { e.freeze = 99; e.x = H.x + 100; e.y = H.y; e.hp = e.max; H.inv = 9; d.update(.05); if (H.hp > 1) return {t:i*.05, hp:H.hp}; } return {t:-1};   /* an enemy close by keeps the game's own slow regen off */`);
 ok('Mendy Pop gives a heart back after 25 s at level 1', r.t > 24 && r.t < 26.5, r);
 r = await S(`X.R.coins = 9999; Lo.buy('mend', X); Lo.buy('mend', X); X.R.lolly.mend = 3; Lo._dbg.st().mend.mend = 0; const mx = X.keepMax(); X.R.keepHP = mx - 200; const H = X.hero; H.hp = 1; d.enemies.length = 0; d.spawnEnemy('avocado', d.L.sp[0]); const e = d.enemies[0]; for (let i = 0; i < 260; i++) { e.freeze = 99; e.x = H.x + 100; e.y = H.y; e.hp = e.max; H.inv = 9; d.update(.05); } return {hp:H.hp, keep:X.R.keepHP - (mx - 200), mx};   /* no wave enemies in this check (they made it flaky) */`);
 ok('at level 3 every 12 s: a heart and a little Keep mending', r.hp > 1 && r.keep >= Math.round(r.mx*.03), r);
 r = await S('return Lo.owned(X.R).map(k => { const s = Lo._dbg.st()[k]; return Math.round(Math.hypot(s.x - X.hero.x, s.y - X.hero.y)); });'); ok('all three float close behind the hero', r.length == 3 && r.every(v => v < 50), r);
 r = await S(`const sv = JSON.parse(JSON.stringify({...X.R, snap:null})); return sv.lolly;`); ok('they are part of the run save', r && r.zap == 3 && r.scoop == 1 && r.mend == 3, r);
 r = await S(`d.startLevel(2, 'normal'); for (let i = 0; i < 3; i++) d.update(.05); return Lo.owned(X.R).length;`); ok('a new level starts with no helpers (like Hero power)', r == 0, r);
 // picture: the three helpers big
 await p.evaluate(() => { const SS = window.WLSugar, X = SS.X, cv = document.createElement('canvas'), Z = 5; cv.id = 'lp'; cv.width = 120*Z; cv.height = 44*Z; const g = cv.getContext('2d'); g.fillStyle = '#e4f4d0'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Z, Z); ['zap', 'scoop', 'mend'].forEach((k, i) => SS.lolly.pop(g, X, k, 22 + i*38, 34, 1, false)); document.body.append(cv); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; });
 await p.locator('#lp').screenshot({path:__dirname + '/sugar-lolly.png'}); await p.evaluate('document.getElementById("lp").remove()');
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
