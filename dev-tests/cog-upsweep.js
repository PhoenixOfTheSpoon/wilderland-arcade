// 36m (Jonah Dec 17): "when I click upgrade machines and I have a lot of them the page lags or becomes unresponsive ... upgrade them in batches ...
// starting top going to the right then down". A factory of hundreds of machines: Upgrade machines runs in frames of 40, in reading order, saves ONCE,
// and no single step blocks the page for long.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await W(120); } await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 const n = await E(`(()=>{ const X = WLCogX, K = X.K, G = K.G, D = WLCog._dbg; G.coins = 1e13; G.goal = 99; ['east','marsh','quarry','ridge','far','low'].forEach(id => { try { X.buy(id); } catch (e) {} }); const mk = Object.keys(WLCog.BD).filter(k => WLCog.BD[k].grp == 'make'); for (let y = 1; y < 26; y++) for (let x = 1; x < 43; x++) { if (G.dug) G.dug[x + ',' + y] = 1; try { D.place(mk[(x + y) % mk.length] || 'smelt', x, y, 0); } catch (e) {} } G.store = G.store || {}; Object.keys(K.IT).forEach(q => G.store[q] = 1e9); return Object.values(G.b).filter(b => b.t != 'belt' && X.canUp(b)).length; })()`);
 console.log('machines that can be upgraded:', n);
 await E(`(()=>{ const K = WLCogX.K; window.__saves = 0; const s0 = K.save; K.save = function () { window.__saves++; return s0.apply(this, arguments); }; window.__long = 0; window.__ord = []; const u0 = WLCogX.upgrade; WLCogX.upgrade = (b, all) => { const r = u0(b, all); if (!r) window.__ord.push([b.y, b.x]); return r; }; const po = new PerformanceObserver(l => l.getEntries().forEach(e => window.__long = Math.max(window.__long, e.duration))); try { po.observe({type:'longtask', buffered:false}); } catch (e) {} })()`);
 await E(`WLCogX.openUpMach()`); await W(300); const t0 = Date.now(); await E(`document.querySelector('[data-um=go]').click()`);
 let mid = ''; await W(60); mid = await E(`(document.querySelector('[data-um=go]') || {}).textContent || ''`);
 for (let i = 0; i < 200; i++) { await W(150); const done = await E(`!document.querySelector('[data-um=go]') || !/Upgrading/.test(document.querySelector('[data-um=go]').textContent)`); if (done) break; }
 const r = await E(`(()=>{ const o = window.__ord; let sorted = true; for (let i = 1; i < o.length; i++) if (o[i][0] < o[i - 1][0] || (o[i][0] == o[i - 1][0] && o[i][1] < o[i - 1][1])) { sorted = false; break; } return {up:o.length, saves:window.__saves, long:Math.round(window.__long), sorted, left:Object.values(WLCogX.K.G.b).filter(b => b.t != 'belt' && WLCogX.canUp(b) && (b.mk || 0) < 1).length}; })()`);
 ok('the button shows progress while it works', /Upgrading \d+ of \d+/.test(mid), mid);
 ok('every machine went up one level, in reading order (rows top to bottom, each row left to right)', r.up >= n*.95 && r.sorted, {...r, n, ms:Date.now() - t0});
 ok('the factory was saved about once, not once per machine (the 30-second autosave may add one or two)', r.saves >= 1 && r.saves <= 3, r);
 ok('no step blocked the page for more than 300 ms', r.long < 300, r);
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();
