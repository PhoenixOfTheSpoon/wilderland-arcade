// 19b: Root Out the Corruption shows the invasives list + the Weed puller key; Sprout Farm's order board fills faster
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await p.evaluate(app + '.open("rootout")'); await p.waitForTimeout(1500); await p.keyboard.press(' '); await p.waitForTimeout(600);
 const btn = await p.evaluate(() => [...document.querySelectorAll('button')].map(q => q.textContent).filter(q => /Weed puller|Root out|Plant/.test(q))); ok('Root Out: all three buttons show their key (Space, R, W)', btn.some(q => /Space/.test(q)) && btn.some(q => /\(R\)/.test(q)) && btn.some(q => /Weed puller ×\d+\s+\(W\)/.test(q)), btn);
 await p.screenshot({path:'dev-tests/rootout-list.png'}); const l0 = await p.evaluate(() => localStorage.getItem('wl-root-list')); await p.keyboard.press('l'); await p.waitForTimeout(200); const l1 = await p.evaluate(() => localStorage.getItem('wl-root-list')); await p.keyboard.press('l'); await p.waitForTimeout(200); const l2 = await p.evaluate(() => localStorage.getItem('wl-root-list'));
 ok('Root Out: the invasives list is on by default and L hides / shows it (remembered)', l0 !== '0' && l1 === '0' && l2 === '1', [l0, l1, l2]);
 await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(500); await p.evaluate(app + '.open("farm")'); await p.waitForTimeout(1500); await p.keyboard.press(' '); await p.waitForTimeout(9000);
 // the order cards are drawn on the canvas at y 40..132, x 10 + i*155: a card is cream (#fff8e8) and the field behind is green
 const cards = await p.evaluate(() => { const c = [...document.querySelectorAll('canvas')].filter(q => q.width >= 480 && q.getBoundingClientRect().top > 10).sort((a, b2) => b2.height - a.height)[0], g = c.getContext('2d'), sc = c.width/480; let n = 0; for (let i = 0; i < 3; i++) { const d = g.getImageData(Math.round((10 + i*155 + 74)*sc), Math.round(126*sc), 1, 1).data; if (d[0] > 230 && d[1] > 230) n++; } return n; });
 ok('Sprout Farm: 9 seconds into a game the order board is full (3 orders)', cards == 3, cards); await p.screenshot({path:'dev-tests/farm-orders.png'});
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();
