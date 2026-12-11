// 32b (Jonah, Dec 10): clay patches, Potter's Wheel / Kiln / Sawmill / Stonecutter / Builder's Yard, the big builds, the Recipe Book,
// Splitter "front and sides" version, Boiler and Water Wheel upgrades.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?'); await p.waitForTimeout(200);
 let r = await E(`(()=>{ const K = WLCogX.K; return {clay:K.NODES.filter(n => n[2] == 'clay').length, mach:['potter', 'kiln', 'sawmill', 'cutter', 'yard'].every(t => K.TOOLS.includes(t) && K.BD[t].rec), items:['clay', 'pot', 'vase', 'tile', 'beam', 'stone_block', 'cottage', 'well', 'house', 'clock_tower'].every(q => K.IT[q]), crafts:!!document.querySelector('[data-grp="craft"]') || [...document.querySelectorAll('button')].some(x => x.textContent == 'Crafts')}; })()`);
 ok('clay patches, five new machines in a Crafts group, ten new things', r.clay >= 3 && r.mach && r.items && r.crafts, r);
 // every new thing can really be made, back to things you can dig
 r = await E(`(()=>{ const K = WLCogX.K, raw = q => K.NODES.some(n => n[2] == q), bad = [];
   const can = (q, d) => raw(q) || (d < 9 && WLCogX.makers(q).some(m => Object.keys(m.r.in).every(i => can(i, d + 1))));
   for (const q of Object.keys(WLCogX.IT2)) if (!can(q, 0)) bad.push(q); return bad; })()`);
 ok('every new thing (House, Clock Tower...) can be made from patches you can dig', r.length == 0, r);
 // a machine really works: a Potter's Wheel turns clay into pots
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G; G.b = {}; const pw = {t:'potter', x:5, y:5, d:0, items:[], inb:{}, out:[]}; G.b[K.key(5, 5)] = pw; pw.rc = 0;
   for (let i = 0; i < 6; i++) WLCogX.K.accept ? WLCogX.K.accept(pw, 'clay') : WLCog._dbg.accept(pw, 'clay'); for (let t = 0; t < 300; t++) WLCog._dbg.step(1/30); return {out:pw.out, made:pw.made || 0}; })()`);
 ok("a Potter's Wheel turns clay into pots", (r.out.filter(q => q == 'pot').length + r.made) >= 1, r);
 // the Recipe Book
 const btn = await E('!!document.querySelector("[data-b=recipes]")'); ok('a Recipes button at the top', btn);
 await E('document.querySelector("[data-b=recipes]").click()'); await p.waitForTimeout(300); await E('document.querySelector("[data-rb=house]").click()'); await p.waitForTimeout(300);
 const txt = await E('document.querySelector("[data-rb=back]").parentElement.innerText'); ok("the Recipe Book shows how to make a House, all the way back to the clay patch", /House/.test(txt) && /Builder's Yard/.test(txt) && /Kiln/.test(txt) && /clay patch/.test(txt), txt.slice(0, 300));
 await p.screenshot({path:'/tmp/cog-recipes.png'}); await E('WLCogX.cardClose()');
 // Splitter "front and sides"
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G, D = K.DIRS, dir = (x, y) => D.findIndex(d => d[0] == x && d[1] == y), mk = (t, x, y, d, o) => { const b = Object.assign({t, x, y, d, items:[], inb:{}, out:[]}, o || {}); G.b[K.key(x, y)] = b; return b; };
   G.b = {}; const left = dir(-1, 0); const src = mk('belt', 6, 5, left); const sp = mk('split', 5, 5, left, {sv:3}); const cs = [mk('chest', 4, 5, 0, {st:{}}), mk('chest', 5, 4, 0, {st:{}}), mk('chest', 5, 6, 0, {st:{}})];
   for (let t = 0; t < 900; t++) { WLCogX.accept(sp, 'iron_plate', src); WLCog._dbg.step(1/30); } return cs.map(c => Object.values(c.st).reduce((a, v) => a + v, 0)); })()`);
 ok('a Splitter set to "front and sides" (arrow left) sends things left, up AND down', r.every(n => n > 2), r);
 // Boiler and Water Wheel upgrades
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G; G.b = {}; G.coins = 1e6; const bo = {t:'boiler', x:5, y:5, d:0, items:[], inb:{coal:6, water:6}, out:[]}; G.b[K.key(5, 5)] = bo;
   const pow = () => { WLCog._dbg.step(1/30); return G.pw ? G.pw.s : 0; }; const s1 = pow(); const c1 = WLCogX.cost(bo); bo.mk = 3; bo.fuel = 0; const s3 = pow(); return {s1, s3, cost:c1, txt:WLCogX.nowTxt ? WLCogX.nowTxt(bo) : ''}; })()`);
 ok('a Boiler can be upgraded and a Mk III gives more power (and burns faster)', r.cost && r.cost.c > 0 && r.s3 - r.s1 >= 30*1.2 - 1, r);
 // Gatherers: pick the side their ore comes out
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G; G.b = {}; const n = K.NODES.find(q => q[2] == 'iron_ore'); const ga = {t:'gath', x:n[0], y:n[1], d:0, items:[], inb:{}, out:[]}; G.b[K.key(n[0], n[1])] = ga; WLCogX.card(ga);
   const btns = [...document.querySelectorAll('[data-os]')].map(x => x.dataset.os); const right = document.querySelector('[data-os="iron_ore:0"]'); if (right) right.click(); return {btns, os:ga.os}; })()`);
 ok('a Gatherer card has the side buttons, and picking one sets where its ore comes out', r.btns.length == 5 && r.os && JSON.stringify(r.os.iron_ore) == '[0]', r); await E('WLCogX.cardClose()');
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
