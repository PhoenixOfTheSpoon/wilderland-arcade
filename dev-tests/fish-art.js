// FISHING HOLE painted fish (fish-art.js, 39t): look only; one sheet per water, loaded when needed; code drawings stay as the fallback.
const fs = require('fs'), L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const got = []; p.on('request', r => { if (/art\/fish\//.test(r.url())) got.push(r.url().replace(/.*fish\//, '').replace(/\?.*/, '')); });
 ok('no fish sheet is fetched on the arcade floor', !got.length); ok('the art file is loaded', await p.evaluate(() => !!window.WLFish));
 const w = await p.evaluate(() => ({n:Object.keys(WLFish.AT).length, w:WLFish.waters})); ok('every sheet is in the repo', w.w.every(x => fs.existsSync(__dirname + '/../art/fish/' + x + '.webp')), w);
 await p.evaluate(app + '.open("fishing")'); await p.waitForTimeout(2500); await p.screenshot({path:'/tmp/w/fish1.png'});
 const real = await p.evaluate(() => { const e = window.Arcade._dbg.fish.encyclo(); return JSON.stringify(e).length; }); ok('the fish book still paints', real > 1000);
 await p.waitForTimeout(1500); await p.evaluate(() => { const D = window.Arcade._dbg.fishDeep; D.deep(400, 30); }); await p.waitForTimeout(2500); await p.screenshot({path:'/tmp/w/fish2.png'});
 ok('only the sheets that were asked for were fetched, each once', new Set(got).size == got.length, got);
 const ms = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); WLFish.ask('lake'); const f = {k:'minnow', look:{shape:'fish'}}; const t0 = performance.now(); let y = 0; for (let i = 0; i < 2000; i++) y += WLFish.draw(g, f, 30, i, false, false, i/60) ? 1 : 0; return {ms:(performance.now() - t0)/2000, y}; });
 ok('a swimming fish costs under 0.08 ms', ms.y == 2000 && ms.ms < .08, ms);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.filter(x => !x.includes('Failed to load')).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
