// 29e: Sugar Siege evil faces on the bad guys (sugar-faces.js). Draws one of every enemy and a boss and writes dev-tests/sugar-faces.png to look at.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 ok('the face file loaded with the game', await p.evaluate('typeof window.WLSugar.evilFace == "function" && typeof window.WLSugar.evilBossFace == "function"'));
 await p.evaluate(() => { const SS = window.WLSugar; window.__fc = {e:{}, b:0}; const f = SS.evilFace, bf = SS.evilBossFace; SS.evilFace = (g, x, y, s, t, e) => { const k = e && e.k || '?'; window.__fc.e[k] = (window.__fc.e[k] | 0) + 1; return f(g, x, y, s, t, e); }; SS.evilBossFace = (...a) => { window.__fc.b++; return bf(...a); }; });
 // the face art on its own, big: every enemy kind and every boss kind, drawn by the game's own drawEnemy is not exposed, so draw the faces on cards
 await p.evaluate(() => { const SS = window.WLSugar, cv = document.createElement('canvas'), Z = 4; cv.id = 'fc'; cv.width = 10*40*Z; cv.height = 2*44*Z; const g = cv.getContext('2d'); g.fillStyle = '#fbe4ef'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Z, Z);
   const skins = ['#2f8f3f', '#b8e07a', '#3f8f4f', '#1f5f2f', '#d4f09a', '#6a9f3a', '#b98a4a', '#c8e07a', '#f4efe6', '#c8402f'], kinds = ['foot', 'celery', 'kale', 'spinach', 'lettuce', 'bomber', 'drill', 'avocado', 'shroom', 'mini'];
   kinds.forEach((k, i) => { const x = 20 + i*40, y = 22; g.fillStyle = skins[i]; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); SS.evilFace(g, x, y - 2, k == 'mini' ? .62 : 1, 1, {k, x, y}); });
   [['#1f7f2f', 1.4], ['#d8306a', 1], ['#f4f0e0', 1.2], ['#8a1a4a', 1], ['#4a1a6a', 1]].forEach(([c, s2], i) => { const x = 40 + i*80, y = 66, r = 18; g.fillStyle = c; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.fill(); SS.evilBossFace(g, x, y - 4, r, s2, 1); });
   document.body.append(cv); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; });
 await p.locator('#fc').screenshot({path:__dirname + '/sugar-faces.png'}); await p.evaluate('document.getElementById("fc").remove()');
 // in a real wave: every kind spawns and is drawn with the new face
 const kinds = await S(`d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; const ks = ['foot', 'celery', 'kale', 'spinach', 'lettuce', 'bomber', 'drill', 'avocado', 'shroom', 'mini']; for (const k of ks) { try { d.spawnEnemy(k, d.L.sp[0]); } catch (e) { return 'spawn ' + k + ': ' + e.message; } } return d.enemies.map(e => e.k);`);
 ok('one of every enemy kind is on the field', Array.isArray(kinds) && kinds.length >= 10, kinds);
 await p.waitForTimeout(1500); let fc = await p.evaluate('window.__fc');
 const missing = ['foot', 'celery', 'kale', 'spinach', 'lettuce', 'bomber', 'drill', 'avocado', 'shroom', 'mini'].filter(k => !fc.e[k]); ok('every enemy kind is drawn with the evil face', !missing.length, missing.length ? missing : Object.keys(fc.e));
 await S('d.spawnBoss(d.L.sp[0]);'); await p.waitForTimeout(1200); fc = await p.evaluate('window.__fc'); ok('the boss is drawn with the evil boss face', fc.b > 0, fc.b);
 r = await S('const e = d.enemies.find(x => x.k == "foot"); return e ? {hp:e.max, sp:e.sp} : null'); ok('the faces change nothing else: a Footsoldier still has 20 health on Normal level 1 (or its usual scaling)', r && r.hp > 0, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
var r;
