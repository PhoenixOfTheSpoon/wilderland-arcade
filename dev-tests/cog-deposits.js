// 32r: buy and place deposits (50,000 to 250,000 coins); a Gatherer digs them; they survive reopening.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 ok('a Deposits button at the top', await E('!!document.querySelector("[data-b=deps]")'));
 await E('WLCogX.K.G.coins = 100000'); await E('document.querySelector("[data-b=deps]").click()'); await W(200);
 let r = await E(`({n:document.querySelectorAll('[data-dep]').length, txt:[...document.querySelectorAll('[data-dep]')].map(x => x.textContent).join(' | ')})`);
 ok('every raw material is for sale, from 50,000 to 250,000', r.n == 32 && /Celestium · 10,000,000/.test(r.txt) && /Bauxite · 600,000/.test(r.txt) && /Gemstone · 1,200,000/.test(r.txt) && /Meteorite · 2,000,000/.test(r.txt) && /Ignonite Ore · 2,500,000/.test(r.txt) && /Water · 50,000/.test(r.txt) && /Silver Ore · 250,000/.test(r.txt) && /Oil · 250,000/.test(r.txt), r);
 await E('document.querySelector("[data-dep=silver_ore]").click()'); await W(100); r = await E('WLCogX.K.tool'); ok('a deposit you cannot afford is not picked', r != 'dep', r);
 await E('WLCogX.K.G.coins = 300000; document.querySelector("[data-b=deps]").click()'); await W(150); await E('document.querySelector("[data-dep=silver_ore]").click()'); await W(150);
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G; let x = 4, y = 7; while (G.b[K.key(x, y)] || WLCog._dbg && K.NODES.some(n => n[0] == x && n[1] == y)) x++; const tool = K.tool, ok1 = WLCog._dbg.place(K.tool, x, y, 0), coins = G.coins, on = K.NODES.find(n => n[0] == x && n[1] == y), ok2 = WLCog._dbg.place('gath', x, y, 0); for (let i = 0; i < 400; i++) WLCog._dbg.step(1/30); const g = G.b[K.key(x, y)]; return {tool, ok1, coins, on, ok2, dug:g && (g.out.length + (G.made.silver_ore || 0)), x, y, dep:G.dep}; })()`);
 ok('placing it costs 250,000, makes a silver patch, and a Gatherer digs it', r.tool == 'dep' && r.ok1 && r.coins == 50000 && r.on && r.on[2] == 'silver_ore' && r.ok2 && r.dug > 0, r);
 const at = [r.x, r.y]; await E('WLCog.close()'); await W(300); await E('WLCogX.K.NODES.splice(0)'); await E(app + '.openCog()'); await W(1500);
 r = await E(`(()=>{ const K = WLCogX.K; return {node:K.NODES.find(n => n[0] == ${at[0]} && n[1] == ${at[1]}), saved:${app}.P.gdata.cog.dep}; })()`);
 ok('it is saved and comes back after reopening', r.node && r.node[2] == 'silver_ore' && r.saved && r.saved.length == 1, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
