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
 // ---- 29j: the 11 new kinds (Jonah picked all 8 offered and asked for more) ----
 const fresh = `d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; P._dbg.reset(); X.hero.hp = 1;`;
 const foe = (k, dx, dy) => `(d.spawnEnemy('${k}', d.L.sp[0]), (() => { const e = d.enemies[d.enemies.length - 1]; e.x = X.hero.x + ${dx}; e.y = X.hero.y + ${dy}; e.freeze = 99; return e; })())`;
 ok('17 kinds in all', await S('return Object.keys(P.KINDS).length') == 17);
 r = await S(fresh + `P._dbg.put(X, X.hero.x + 200, X.hero.y, 'coins'); P._dbg.put(X, X.hero.x - 4, X.hero.y, 'magnet'); d.update(.05); d.update(.05); const a = Math.hypot(P.drops[0].x - X.hero.x, P.drops[0].y - X.hero.y); for (let i = 0; i < 20; i++) d.update(.05); return {a, left:P.drops.length, on:P._dbg.on('magnet')};`);
 ok('Gumball Magnet: candies on the field fly to the hero and get taken', r.on && r.left == 0 && r.a < 200, r);
 r = await S(fresh + `const e = ${foe('foot', 30, 0)}, far = ${foe('foot', 300, 0)}; P._dbg.put(X, X.hero.x, X.hero.y, 'taffy'); d.update(.05); d.update(.05); return {zones:P.zones.length, near:e.stacks, far:far.stacks | 0};`);
 ok('Taffy Trap: a sticky pool where the hero stood slows the enemies in it, not others', r.zones == 1 && r.near == 3 && !r.far, r);
 r = await S(fresh + `const a = X.wandStats().rate; P._dbg.put(X, X.hero.x, X.hero.y, 'boost'); d.update(.05); return {a, b:X.wandStats().rate};`);
 ok('Sugar Boost: towers and the wand fire 50% faster', Math.abs(r.b/r.a - 1.5) < .01, r);
 r = await S(fresh + `const mx = X.keepMax(); X.R.keepHP = Math.round(mx/2); P._dbg.put(X, X.hero.x, X.hero.y, 'cake'); d.update(.05); return {mx, hp:X.R.keepHP};`);
 ok('Keep Repair Cake: the Keep gets back 10% of its health', r.hp == Math.round(r.mx/2) + Math.round(r.mx*.1), r);
 r = await S(fresh + `const e1 = ${foe('foot', 300, 0)}; let c0 = X.R.coins; X.killE(e1); const one = X.R.coins - c0; P._dbg.put(X, X.hero.x, X.hero.y, 'coins2'); d.update(.05); const e2 = ${foe('foot', 300, 40)}; c0 = X.R.coins; X.killE(e2); return {one, two:X.R.coins - c0};`);
 ok('Double Coins: every enemy pays twice', r.two == r.one*2, r);
 r = await S(fresh + `const e = ${foe('avocado', 300, 0)}; const h = e.hp; P._dbg.put(X, X.hero.x, X.hero.y, 'storm'); for (let i = 0; i < 20; i++) d.update(.05); return {h, now:e.hp};`);
 ok('Sprinkle Storm: sprinkles keep hitting enemies anywhere on the field', r.now < r.h - 30, r);
 r = await S(fresh + `const e = ${foe('avocado', 60, 0)}; const h = e.hp; P._dbg.put(X, X.hero.x, X.hero.y, 'mini'); for (let i = 0; i < 30; i++) d.update(.05); return {h, now:e.hp, on:P._dbg.on('mini')};`);
 ok('Mini Me: a little hero fights by your side', r.on && r.now < r.h, r);
 r = await S(fresh + `const e = ${foe('avocado', 400, 0)}; const a = e.hp; X.hurtE(e, 10, true, 'hero'); const one = a - e.hp; P._dbg.put(X, X.hero.x, X.hero.y, 'big'); d.update(.05); const b = e.hp; X.hurtE(e, 10, true, 'hero'); const tower = (() => { const c = e.hp; X.hurtE(e, 10, true, 'tower'); return c - e.hp; })(); return {one, big:b - (e.hp + tower), tower};`);
 ok('Big Hit Candy: the hero\'s hits do triple damage (towers stay the same)', Math.abs(r.big - 3*r.one) < .01 && Math.abs(r.tower - r.one) < .01, r);
 r = await S(fresh + `const e = ${foe('foot', 300, 0)}, f = ${foe('kale', -300, 0)}; P._dbg.put(X, X.hero.x, X.hero.y, 'cloud'); d.update(.05); d.update(.05); return [e.stacks, f.stacks];`);
 ok('Cotton Candy Cloud: every enemy on the field is slowed', r[0] >= 2 && r[1] >= 2, r);
 r = await S(fresh + `const e = ${foe('avocado', 40, 0)}, far = ${foe('avocado', 300, 0)}; const h = e.hp; P._dbg.put(X, X.hero.x, X.hero.y, 'fire'); d.update(.05); return {hit:e.hp < h, burn:e.burn > 0, far:far.burn | 0};`);
 ok('Peppermint Fire: enemies near the hero are hit and burn, far ones are not', r.hit && r.burn && !r.far, r);
 r = await S(fresh + `const hx = X.hero.x, hy = X.hero.y; const e = ${foe('foot', 0, 0)}; e.freeze = 0; X.hero.x = X.KEEP().x + 500; X.hero.y = X.KEEP().y; e.x = X.KEEP().x + 20; e.y = X.KEEP().y; e.cd = 0; const k0 = X.R.keepHP; for (let i = 0; i < 30; i++) { e.x = X.KEEP().x + 20; e.y = X.KEEP().y; d.update(.05); } const hurt = k0 - X.R.keepHP; X.R.keepHP = k0; P._dbg.put(X, X.hero.x, X.hero.y, 'guard'); d.update(.05); for (let i = 0; i < 30; i++) { e.x = X.KEEP().x + 20; e.y = X.KEEP().y; e.hp = e.max; d.update(.05); } const g = k0 - X.R.keepHP; X.hero.x = hx; X.hero.y = hy; return {hurt, guarded:g};`);
 ok('Gingerbread Guard: an enemy at the Keep does nothing while it lasts', r.hurt > 0 && r.guarded == 0, r);
 r = await S(`const seen = new Set(); X.hero.hp = 1; X.R.keepHP = 10; for (let i = 0; i < 3000; i++) { P._dbg.reset(); P.drop({x:1, y:1}, X, 1); P.drops.forEach(d => seen.add(d.k)); } X.R.keepHP = X.keepMax(); return [...seen].length;`);
 ok('all 17 kinds can drop (when the hero and the Keep are hurt)', r == 17, r);
 r = await S(`const seen = new Set(); X.hero.hp = 99; X.R.keepHP = X.keepMax(); for (let i = 0; i < 2000; i++) { P._dbg.reset(); P.drop({x:1, y:1}, X, 1); P.drops.forEach(d => seen.add(d.k)); } X.hero.hp = 1; return {cake:seen.has('cake'), heart:seen.has('heart')};`);
 ok('Keep Repair Cake only drops when the Keep is hurt, Heart Candy only when the hero is', !r.cake && !r.heart, r);
 // picture
 await S(`d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; P._dbg.reset(); const H = X.hero; H.hp = 1; P.drawGround0 = 1;`);
 await S(`P._dbg.take({k:'rush', x:0, y:0}, X); P._dbg.take({k:'shield', x:0, y:0}, X); P._dbg.take({k:'mini', x:0, y:0}, X);`); await p.waitForTimeout(500);
 await p.screenshot({path:__dirname + '/sugar-power.png'});
 await p.evaluate(() => { const SS = window.WLSugar, X = SS.X, ks = Object.keys(SS.pw.KINDS), cv = document.createElement('canvas'), Z = 4; cv.id = 'pg'; cv.width = ks.length*30*Z; cv.height = 34*Z; const g = cv.getContext('2d'); g.fillStyle = '#e4f4d0'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Z, Z); ks.forEach((k, i) => SS.pw.icon(g, k, 15 + i*30, 17, X)); document.body.append(cv); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; });
 await p.locator('#pg').screenshot({path:__dirname + '/sugar-power-kinds.png'}); await p.evaluate('document.getElementById("pg").remove()');
 // 29f bug (Jonah): J is the attack key and it also turned on the owner's pathfinding view. The view is on U now.
 r = await p.evaluate(() => { const src = [...document.scripts].map(s => s.src).find(s => /sugar-siege\.js/.test(s)); return src || ''; }); 
 const code = require('fs').readFileSync(__dirname + '/../sugar-siege.js', 'utf8'); ok('the pathfinding view is on U, and J no longer toggles it', /k == 'u' \|\| k == 'U'\) && isAdmin\(\)\) showGrid/.test(code) && !/k == 'j' \|\| k == 'J'\) && isAdmin\(\)\) showGrid/.test(code));
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
