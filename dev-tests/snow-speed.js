// 24x: the Snow Kingdom speed slider (snow-speed.js)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 let r = await p.evaluate(() => ({box:!!document.querySelector('input[aria-label="Snow Kingdom speed"]'), gs:window.Arcade.gameSpeed || 1})); ok('on the arcade floor there is no slider and the speed is untouched', !r.box && r.gs == 1, r);
 await p.evaluate(app + `.setP({speed:'fast'})`); await world(); await p.waitForTimeout(800);
 r = await p.evaluate(() => { const i = document.querySelector('input[aria-label="Snow Kingdom speed"]'); const bx = i && i.parentElement.getBoundingClientRect(); return {v:i && i.value, txt:i && i.parentElement.textContent, total:Math.round(window.Arcade.speed*window.Arcade.gameSpeed*100)/100, left:bx && Math.round(bx.left), bottom:bx && Math.round(innerHeight - bx.bottom), w:bx && Math.round(bx.width)}; });
 ok('in the Kingdom a small slider sits at the bottom left; it starts at your arcade speed (Fast = 1.4x)', r.v == '1.4' && /Speed 1\.4x/.test(r.txt) && r.total == 1.4 && r.left <= 10 && r.bottom <= 10 && r.w < 230, r);
 await p.evaluate(() => { const i = document.querySelector('input[aria-label="Snow Kingdom speed"]'); i.value = '0.7'; i.dispatchEvent(new Event('input', {bubbles:true})); }); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({total:Math.round(window.Arcade.speed*window.Arcade.gameSpeed*100)/100, txt:document.querySelector('input[aria-label="Snow Kingdom speed"]').parentElement.textContent, ls:localStorage.getItem('wl-king-speed'), arcade:window.Arcade.speed}));
 ok('moving it to 0.7: the Kingdom runs at 0.7x, the arcade speed setting itself is not changed, and it is saved', r.total == .7 && /0\.7x/.test(r.txt) && r.ls == '0.7' && r.arcade == 1.4, r);
 const x0 = await D('return d.p ? d.p().x : null').catch(() => null);
 await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(1300);
 r = await p.evaluate(() => ({box:!!document.querySelector('input[aria-label="Snow Kingdom speed"]'), gs:window.Arcade.gameSpeed})); ok('leaving the Kingdom removes the slider and other games run at the arcade speed again', !r.box && r.gs == 1, r);
 await world(); await p.waitForTimeout(800); r = await p.evaluate(() => document.querySelector('input[aria-label="Snow Kingdom speed"]').value); ok('coming back: it remembers 0.7', r == '0.7', r);
 r = await p.evaluate(() => { const bx = document.querySelector('input[aria-label="Snow Kingdom speed"]').parentElement.getBoundingClientRect(); return {l:Math.round(bx.left), w:Math.round(bx.width)}; }); ok('it is narrow enough for a 390 px wide phone (left edge + width under 390)', r.l + r.w < 390, r);
 const bad = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
