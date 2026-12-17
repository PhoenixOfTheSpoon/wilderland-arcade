// 35m (Jonah Dec 16): cobalt, salt, kelp, sulfur and skymetal deposits can be bought once their level is open; chests count as the dock store
// (CX.haveAll / CX.takeAll: projects, the Clockwork Heart, Freight Yards).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await W(120); } await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 const list = () => E(`(()=>{ const X = WLCogX; X.depPanel ? X.depPanel() : null; return X.DEP.filter(d => !d[2] || X.lv.isOpen(d[2])).map(d => d[0]); })()`);
 let r = await E(`(()=>{ const X = WLCogX; return {dep:X.DEP.map(d => d.join(':')), open:['cold','sunk','ember','mesa'].map(id => X.lv.isOpen(id))}; })()`);
 ok('all five level-only patches are in the deposit list, each tied to its level', ['salt:150000:sunk','kelp:150000:sunk','cobalt_ore:300000:cold','sulfur:350000:ember','skymetal:600000:mesa'].every(x => r.dep.includes(x)), r);
 r = await list(); ok('a fresh save (no level open) cannot buy them', !r.includes('salt') && !r.includes('cobalt_ore') && r.includes('iron_ore'), r);
 await E(`(()=>{ const G = WLCogX.K.G; G.lv = G.lv || {}; G.lv.open = Object.assign(G.lv.open || {}, {cold:1, sunk:1}); })()`);
 r = await list(); ok('with Coldiron Pass and The Sunken Works open: cobalt, salt and kelp, but not sulfur or skymetal', r.includes('cobalt_ore') && r.includes('salt') && r.includes('kelp') && !r.includes('sulfur') && !r.includes('skymetal'), r);
 // the panel shows the button
 r = await E(`(()=>{ const btn = [...document.querySelectorAll('button')].find(x => /^Deposits/.test(x.textContent)); if (btn) btn.click(); return !!btn; })()`); await W(300);
 r = await E(`[...document.querySelectorAll('[data-dep]')].map(x => x.dataset.dep)`); ok('the Deposits card lists cobalt, salt and kelp now', r.includes('cobalt_ore') && r.includes('salt') && !r.includes('sulfur'), r);
 await p.keyboard.press('Escape'); await W(200);
 r = await E(`(()=>{ const X = WLCogX, G = {store:{gear:3}, b:{a:{t:'chest', st:{gear:5, wire:2}}, c:{t:'chest', st:{gear:4}}, d:{t:'belt'}}}; const h0 = X.haveAll(G, 'gear'), t = X.takeAll(G, 'gear', 10), h1 = X.haveAll(G, 'gear'), t2 = X.takeAll(G, 'gear', 10); return {h0, t, h1, t2, store:G.store.gear, a:G.b.a.st, c:G.b.c.st}; })()`);
 ok('haveAll counts dock store and chests; takeAll uses the store first, then chests, never more than there is', r.h0 == 12 && r.t == 10 && r.h1 == 2 && r.t2 == 2 && r.store == 0 && JSON.stringify(r.a) == '{"wire":2}' && JSON.stringify(r.c) == '{}', r);
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();
