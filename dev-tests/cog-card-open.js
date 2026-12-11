// 31u (Jonah: "make it so I can still do stuff while I have the look tab open"): with a machine card open you can still build on the map and use tool keys.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?'); await p.waitForTimeout(300);   // the first-time help covers the map
 await E(`(()=>{ const G = WLCogX.K.G; G.coins = 5000; const dock = Object.values(G.b).find(b => b.t == 'dock'); })()`); await p.keyboard.press('i'); await p.waitForTimeout(150); await E('WLCogX.card(Object.values(WLCogX.K.G.b).find(b => b.t == "dock"))'); await p.waitForTimeout(300);
 ok('a card is open', await E('WLCogX.cardOpen()'));
 await p.keyboard.press('1'); await p.waitForTimeout(200);
 const r = await E(`(()=>{ const k = WLCogX.K, cv = k.cv, R = cv.getBoundingClientRect(); const dk = Object.values(k.G.b).find(b => b.t == 'dock'); let cx = dk.x - 10, cy = dk.y; while (k.G.b[cx + ',' + cy] && cx > 0) cx--; return {x:R.left + k.ox + (cx + .5)*k.ts, y:R.top + k.oy + (cy + .5)*k.ts, n:Object.keys(k.G.b).length}; })()`);
 await p.mouse.click(r.x, r.y); await p.waitForTimeout(400); const n2 = await E('Object.keys(WLCogX.K.G.b).length');
 ok('with the card open, key 1 picks Belt and a tap on the map builds one', n2 == r.n + 1, {before:r.n, after:n2});
 ok('picking another tool (Belt) closes the Look card and switches to it', !(await E('WLCogX.cardOpen()')));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
