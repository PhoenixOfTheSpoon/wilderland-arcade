// Sugar Siege · tower art gallery (23t): every building at lv1, lv2, lv3 and both level-4 branches, drawn by sugar-art.js / sugar-art2.js.
// Writes dev-tests/sugar-art-gallery.png (look at it; don't commit the churn). Also checks every combination draws without falling back.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const r = await p.evaluate((lowFx) => { const SS = window.WLSugar, X = Object.create(SS.X); if (lowFx) X.lowFx = () => true; const T = ['sprinkle', 'gumball', 'syrup', 'rock', 'ginger', 'taffy', 'melee', 'ranged'], C = [[1, null], [2, null], [3, null], [3, 0], [3, 1]];
   const cv = document.createElement('canvas'), Z = 2, cw = 90, ch = 100; cv.width = C.length*cw*Z; cv.height = T.length*ch*Z; const g = cv.getContext('2d'); g.fillStyle = '#bfe8a0'; g.fillRect(0, 0, cv.width, cv.height); const th = {wall:'#f7d9e6', roof:'#e4588f', trim:'#ffffff', glow:'255,150,200'}; let drawn = 0;
   T.forEach((ty, r2) => C.forEach(([lv, br], c) => { const bld = {t:ty, lv, br, hp:1, aim:-.4}; bld.hp = SS.X.bMaxHP(bld)*.7; g.save(); g.scale(Z, Z); g.translate(c*cw + cw/2, r2*ch + ch - 18); if (SS.art(g, bld, ty, th, 1.3, X)) drawn++; g.restore(); }));
   document.body.append(cv); cv.id = 'gal'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + (cv.width/2) + 'px'; return {drawn, all:T.length*C.length}; }, false);
 ok('every building, level and branch draws with the new art', r.drawn == r.all, r);
 await p.locator('#gal').screenshot({path:__dirname + '/sugar-art-gallery.png'});
 const r2 = await p.evaluate(() => { document.getElementById('gal').remove(); const SS = window.WLSugar, X = Object.create(SS.X); X.lowFx = () => true; const g = document.createElement('canvas').getContext('2d'); let n = 0; for (const ty of ['sprinkle', 'gumball', 'syrup', 'rock', 'ginger', 'taffy', 'melee', 'ranged']) for (const br of [null, 0, 1]) if (SS.art(g, {t:ty, lv:3, br, hp:50}, ty, {wall:'#fff', roof:'#f00', trim:'#fff'}, 2, X)) n++; return n; });
 ok('Performance mode draws them too', r2 == 24, r2);
 // in the real game: a level-6 field with built and upgraded buildings draws without errors
 await p.evaluate(() => { const d = window.WLSugar._dbg(); for (let k = 1; k < 7; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(6, 'normal'); d.R.coins = 99999; d.L.spots.forEach((s, i) => { d.build(i, s.opts[0]); d.upgrade(i); d.upgrade(i); d.upgrade(i, i % 2); }); });
 await p.waitForTimeout(800); await p.screenshot({path:__dirname + '/sugar-art-field.png'});
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
