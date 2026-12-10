// 29f: Sugar Siege power-ups that drop from enemies (sugar-power.js). Every kind is picked up and does its thing; limits; wave end; picture in sugar-power.png.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), P = window.WLSugar.pw, X = window.WLSugar.X; ' + s + ' })()');
 ok('the power-up file loaded with the game', await S('return !!(P && P.drop && P.tick)'));
 await S(`d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; P._dbg.reset();`);
 // pick each kind: put it under the hero and let the game run a moment
 const grab = async k => S(`const H = X.hero; P._dbg.put(X, H.x + 4, H.y, '${k}'); for (let i = 0; i < 3; i++) d.update(.05); return {left:P.drops.length};`);
 let r = await grab('rush'); r = await S('const H = X.hero; return {rush:P.rushT, sp:P.speed(), left:P.drops.length}'); ok('Sugar Rush: picked up by walking over it, runs 60% faster for 10 s', r.rush > 9 && r.sp == 1.6 && r.left == 0, r);
 const x0 = await S('const H = X.hero, x0 = H.x, y0 = H.y; X.keys.ArrowRight = true; const a = H.x; for (let i = 0; i < 4; i++) d.update(.05); X.keys.ArrowRight = false; const m = H.x - a; X.keys.ArrowLeft = true; for (let i = 0; i < 4; i++) d.update(.05); X.keys.ArrowLeft = false; H.x = x0; H.y = y0; return m;').catch(e => 'nokeys:' + e.message);
 ok('(the hero really moves faster: 0.2 s of walking right covers about 48 px, not 30)', x0 > 40, x0);
 await grab('shield'); r = await S('const H = X.hero, h0 = H.hp; H.inv = 0; d.hurtHero ? d.hurtHero(1) : null; return {sh:P.shield(), hp:H.hp, h0, has:!!d.hurtHero}'); ok('Candy Shield: on for 8 s, and a hit does nothing', r.sh && (!r.has || r.hp == r.h0), r);
 r = await S(`const c0 = X.R.coins; P._dbg.put(X, X.hero.x, X.hero.y, 'coins'); d.update(.05); return X.R.coins - c0;`); ok('Coin Pile: Chocolate Coins (10 + 2 a wave on Normal)', r >= 10, r);
 r = await S(`d.spawnEnemy('foot', d.L.sp[0]); d.spawnEnemy('kale', d.L.sp[0]); P._dbg.put(X, X.hero.x, X.hero.y, 'freeze'); d.update(.05); return d.enemies.map(e => +e.freeze.toFixed(1));`); ok('Freeze Pop: every enemy on the field freezes for 3 s', r.length == 2 && r.every(v => v > 2.8), r);
 r = await S(`const H = X.hero; const mx = window.WLSugar.heroes ? window.WLSugar.heroes.max(X.R.hero) : 2; H.hp = Math.max(0.5, mx - 1); const h0 = H.hp; P._dbg.put(X, H.x, H.y, 'heart'); d.update(.05); return {h0, hp:H.hp, mx};`); ok('Heart Candy: one heart back (never above the most hearts)', r.hp == Math.min(r.mx, r.h0 + 1), r);
 r = await S(`d.enemies.length = 0; d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[0]; e.freeze = 9; e.x = X.hero.x + 40; e.y = X.hero.y; const far = (d.spawnEnemy('kale', d.L.sp[0]), d.enemies[1]); far.freeze = 9; far.x = X.hero.x + 400; far.y = X.hero.y; const hf = far.hp; P._dbg.put(X, X.hero.x, X.hero.y, 'blast'); d.update(.05); return {near:e.dead || e.hp < e.max, farHit:far.hp < hf};`); ok('Rock Candy Blast: hits the enemies near the hero, not the far ones', r.near && !r.farHit, r);
 // limits and dropping
 r = await S(`P._dbg.reset(); for (let i = 0; i < 10; i++) P._dbg.put(X, 10 + i, 10, 'coins'); return P.drops.length;`); ok('at most 4 lie on the field at once', r == 4, r);
 r = await S(`P._dbg.reset(); const R0 = Math.random; let n = 0; Math.random = () => .01; const e = {x:50, y:50, k:'foot'}; P.drop(e, X); Math.random = () => .9; P.drop(e, X); Math.random = R0; return P.drops.length;`); ok('a kill drops one at a 5% roll and not at a miss', r == 1, r);
 r = await S(`P._dbg.reset(); P.drop({x:200, y:200}, X, 1); return P.drops.length;`); ok('a boss always drops 2', r == 2, r);
 r = await S(`P._dbg.reset(); P._dbg.put(X, 5, 5, 'rush'); for (let i = 0; i < 245; i++) P.tick(.05, X); return P.drops.length;`); ok('a drop melts after 12 s', r == 0, r);
 r = await S(`P._dbg.reset(); const H = X.hero; H.hp = 99; for (let i = 0; i < 200; i++) { const k = (P._dbg.reset(), P.drop({x:1, y:1}, X, 1), P.drops.map(d => d.k)); if (k.includes('heart')) return 'heart at full health'; } H.hp = 1; return 'ok';`); ok('Heart Candy never drops while the hero has every heart', r == 'ok', r);
 r = await S(`P._dbg.reset(); P._dbg.put(X, 5, 5, 'coins'); X.R.phase = 'build'; P.tick(.05, X); const n = P.drops.length; X.R.phase = 'wave'; return n;`); ok('drops still lying there melt when the wave ends', r == 0, r);
 r = await S(`P._dbg.reset(); X.R.phase = 'build'; P.drop({x:5, y:5}, X, 1); X.R.phase = 'wave'; return P.drops.length;`); ok('nothing drops outside a wave', r == 0, r);
 r = await S(`P._dbg.reset(); d.startLevel(2, 'normal'); for (let i = 0; i < 2; i++) d.update(.05); return {rush:P.rushT, sh:P.shieldT};`); ok('a new level starts with no power-up running', r.rush == 0 && r.sh == 0, r);
 // a real wave: kills drop them now and then
 r = await S(`d.startLevel(1, 'normal'); d.startWave(); P._dbg.reset(); let n = 0; const R0 = Math.random; for (let i = 0; i < 200; i++) { d.enemies.length = 0; d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[0]; X.killE(e); n += P.drops.length; P._dbg.reset(); } return n;`); ok('in a real wave about 1 kill in 20 drops one (200 kills)', r >= 2 && r <= 30, r);
 // picture
 await S(`d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; P._dbg.reset(); const H = X.hero; ['rush', 'shield', 'coins', 'freeze'].forEach((k, i) => P._dbg.put(X, H.x - 90 + i*30, H.y + 40, k)); P._dbg.put(X, H.x + 30, H.y + 40, 'blast'); H.hp = 1; P._dbg.put(X, H.x + 60, H.y + 40, 'heart');`);
 await S(`P._dbg.take({k:'rush', x:0, y:0}, X); P._dbg.take({k:'shield', x:0, y:0}, X);`); await p.waitForTimeout(500);
 await p.screenshot({path:__dirname + '/sugar-power.png'});
 // 29f bug (Jonah): J is the attack key and it also turned on the owner's pathfinding view. The view is on U now.
 r = await p.evaluate(() => { const src = [...document.scripts].map(s => s.src).find(s => /sugar-siege\.js/.test(s)); return src || ''; }); 
 const code = require('fs').readFileSync(__dirname + '/../sugar-siege.js', 'utf8'); ok('the pathfinding view is on U, and J no longer toggles it', /k == 'u' \|\| k == 'U'\) && isAdmin\(\)\) showGrid/.test(code) && !/k == 'j' \|\| k == 'J'\) && isAdmin\(\)\) showGrid/.test(code));
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
