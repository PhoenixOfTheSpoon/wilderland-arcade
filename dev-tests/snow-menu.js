// 16t: Snowball Showdown's menu is there when you come back to a saved game (it used to need a cash out)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const S = () => p.evaluate(() => window.Arcade._dbg.snow());
 await p.evaluate(app + '.open("snowball")'); await p.waitForTimeout(1500); await p.keyboard.press('Space'); await p.waitForTimeout(1500);
 await p.keyboard.press('Escape'); await p.waitForTimeout(1200);   // Save & leave
 await p.evaluate(app + '.open("snowball")'); await p.waitForTimeout(1800); await p.screenshot({path:__dirname + '/snow-menu.png'});
 await p.waitForTimeout(6500);   // let achievement popups go
 const tapBtn = async i => { const cv = await p.evaluate(() => [...document.querySelectorAll('canvas')].map(c => c.getBoundingClientRect()).filter(r => r.width > 300 && r.height > 300).map(r => ({x:r.x, y:r.y, w:r.width, h:r.height}))); const r = cv[0]; await p.mouse.click(r.x + r.w/2, r.y + (210 + i*54 + 24)*r.w/600); return cv; };
 console.log(JSON.stringify(await tapBtn(0))); await p.waitForTimeout(1800); const inWorld = await p.evaluate(() => !!window.Arcade._dbg.snow().wm());
 ok('with a saved game, the Kingdom Quest button opens the world (no cash out needed)', inWorld);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();
