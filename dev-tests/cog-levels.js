// 33e: Cog Hollow levels, stage 1 (cog-levels.js): the Hollow Map, unlocking and travelling, each level keeps its own factory, the saved copy always has
// Home on top (so cogSame / cogBest / "Other factory" keep comparing Home), levels you are not in keep earning, and it all survives a reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 340) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 const saved = `(${app}.P.gdata.cog)`;
 // a small Home factory
 await E(`(()=>{ const K = WLCogX.K, G = K.G; G.coins = 100000; for (let x = 6; x < 14; x++) WLCog._dbg.place('belt', x, 6, 0); WLCog._dbg.place('smelt', 14, 6, 0); G.plots = ['home', 'east', 'marsh', 'quarry']; WLCogX.lv._rate(50); K.save(); })()`);
 ok('a Levels button at the top', await E('!!document.querySelector("[data-levels]") && /Home/.test(document.querySelector("[data-levels]").textContent)'));
 await E('document.querySelector("[data-levels]").click()'); await W(200);
 let r = await E(`({map:!!document.querySelector('[data-hollow-map]'), cv:document.querySelector('[data-hollow-map] canvas').width > 100, here:document.querySelector('[data-lv-state]').textContent})`); ok('the Hollow Map opens on the level you are in', r.map && r.cv && /You are here/.test(r.here), r);
 await E('WLCogX.lv.pick("sunk")'); await W(100); r = await E(`({st:document.querySelector('[data-lv-state]').textContent, go:!!document.querySelector('[data-lv-go]')})`); ok('a later level is locked and says what opens it', /Locked/.test(r.st) && /Coldiron Pass/.test(r.st) && !r.go, r);
 await E('WLCogX.lv.pick("cold")'); await W(100); await E('document.querySelector("[data-lv-open]").click()'); await W(100);
 r = await E(`({open:WLCogX.lv.isOpen('cold'), coins:WLCogX.K.G.coins})`); ok('Coldiron Pass cannot be opened with too few coins', !r.open && r.coins > 99000, r);
 await E('WLCogX.K.G.coins = 300000; WLCogX.lv.pick("cold")'); await W(100); await E('document.querySelector("[data-lv-open]").click()'); await W(150);
 r = await E(`({open:WLCogX.lv.isOpen('cold'), coins:Math.round(WLCogX.K.G.coins), go:!!document.querySelector('[data-lv-go=cold]')})`); ok('with 250,000 coins it opens, and a Travel button appears', r.open && r.coins == 50000 && r.go, r);
 const homeN = await E('Object.keys(WLCogX.K.G.b).length');
 await E('document.querySelector("[data-lv-go=cold]").click()'); await W(400);
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G; return {cur:WLCogX.lv.cur(), n:Object.keys(G.b).length, dock:!!Object.values(G.b).find(b => b.t == 'dock'), plots:G.plots, p0:WLCogX.PLOTS[1].n, price:WLCogX.PLOTS[1].price, nodes:K.NODES.length, iron:K.nodeAt(3, 2), homeIron:K.nodeAt(2, 3), lake:WLCogX.ground(10, 19), btn:document.querySelector('[data-levels]').textContent, map:!!document.querySelector('[data-hollow-map]')}; })()`);
 ok('travel: a fresh map with only a dock, its own plots, patches and ground', r.cur == 'cold' && r.n == 1 && r.dock && r.plots.length == 1 && r.p0 == 'Frozen Ridge' && r.price == 25000 && r.iron == 'iron_ore' && r.homeIron == null && r.lake == 3 && /Coldiron/.test(r.btn) && !r.map, r);
 // build in the level, then check what is SAVED: Home on top, the level inside lv.maps
 await E(`(()=>{ const K = WLCogX.K; WLCog._dbg.place('gath', 3, 2, 0); for (let x = 4; x < 9; x++) WLCog._dbg.place('belt', x, 3, 0); K.save(); })()`); await W(200);
 r = await E(`(()=>{ const s = ${saved}; return {top:Object.keys(s.b).length, cur:s.lv.cur, lvN:Object.keys(s.lv.maps.cold.b).length, noHomeInMaps:!s.lv.maps.home, plots:s.plots.length, rate:s.rate, topHasSmelter:Object.values(s.b).some(b => b.t == 'smelt')}; })()`);
 ok('while standing in Coldiron Pass the saved copy still has HOME on top', r.top == homeN && r.topHasSmelter && r.cur == 'cold' && r.lvN == 7 && r.noHomeInMaps && r.plots == 4 && r.rate == 50, r);
 // the arcade's same-factory check must see Home, not the level
 const fn = require('fs').readFileSync(require('path').join(__dirname, '..', 'Wilderland Arcade.dc.html'), 'utf8').match(/const cogSame = [^\n]+/)[0];
 r = await E(`(()=>{ ${fn}; const s = ${saved}; const homeOnly = JSON.parse(JSON.stringify(s)); delete homeOnly.lv; return {same:cogSame(s, homeOnly), diff:cogSame({b:s.lv.maps.cold.b}, homeOnly)}; })()`);
 ok('cogSame: a save made inside a level counts as the same factory as its Home (and the level map alone would not)', r.same === true && r.diff === false, r);
 // levels you are not in keep earning (Home was making 50 a second)
 r = await E(`(()=>{ const G = WLCogX.K.G, c0 = G.coins; return new Promise(res => setTimeout(() => res({gain:G.coins - c0, parked:WLCogX.lv.parkedRate()}), 2000)); })()`); ok('Home keeps earning at its measured rate while you are in the level', r.parked == 50 && r.gain > 70 && r.gain < 140, r);
 // reload: you come back in the level, with both factories
 await E('WLCog.close()'); await W(300); await E(app + '.openCog()'); await W(1500);
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G; return {cur:WLCogX.lv.cur(), n:Object.keys(G.b).length, homeN:Object.keys(G.lv.maps.home.b).length, iron:K.nodeAt(3, 2), nodes:K.NODES.length, p0:WLCogX.PLOTS[1].n}; })()`); const nodesCold = r.nodes;
 ok('closing and opening again: still in Coldiron Pass, both factories whole', r.cur == 'cold' && r.n == 7 && r.homeN == homeN && r.iron == 'iron_ore' && r.p0 == 'Frozen Ridge', r);
 await E('WLCogX.lv.travel("home")'); await W(300);
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G, s = ${saved}; return {cur:WLCogX.lv.cur(), n:Object.keys(G.b).length, smelt:!!G.b[K.key(14, 6)], plots:G.plots.length, p0:WLCogX.PLOTS[1].n, price:WLCogX.PLOTS[1].price, homeIron:K.nodeAt(2, 3), coldIron:K.nodeAt(3, 2), ground:WLCogX.ground(10, 19), savedTop:Object.keys(s.b).length, savedCold:Object.keys(s.lv.maps.cold.b).length}; })()`);
 ok('back Home: the factory, plots, patches and ground are exactly Home’s again', r.cur == 'home' && r.n == homeN && r.smelt && r.plots == 4 && r.p0 == 'East Ridge' && r.price == 3000 && r.homeIron == 'iron_ore' && r.coldIron == null && r.ground != 3 && r.savedTop == homeN && r.savedCold == 7, r);
 await E('WLCog.close()'); await W(200); await E(app + '.openCog()'); await W(1200); await E('WLCogX.lv.travel("cold")'); await W(200); r = await E('({n:WLCogX.K.NODES.length})'); ok('patches do not pile up after opening the game several times', r.n == nodesCold, {n:r.n, nodesCold});
 await p.keyboard.press('Escape'); await W(100); await E('WLCogX.lv.openMap()'); await W(100); await p.keyboard.press('Escape'); await W(150); r = await E(`({map:!!document.querySelector('[data-hollow-map]'), game:!!document.querySelector('[data-levels]')})`); ok('Escape closes the Hollow Map, not the game', !r.map && r.game, r);
 await E('WLCogX.lv.openMap()'); await W(200); await p.screenshot({path:'/home/claude/scratch/map.png'}); await E('WLCogX.lv.closeMap()'); await W(200); await p.screenshot({path:'/home/claude/scratch/cold.png'});
 // a phone
 { const S = await L.start({ctx:{viewport:{width:390, height:740}, hasTouch:true, isMobile:true}}); const q = S.p; await q.waitForTimeout(3000); await q.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await q.evaluate(S.app + '.openCog()'); await q.waitForTimeout(2500); await q.evaluate('document.querySelector("[data-ok]") && document.querySelector("[data-ok]").click()'); await q.evaluate('document.querySelector("[data-levels]").click()'); await q.waitForTimeout(300);
   const r2 = await q.evaluate(`(()=>{ const c = document.querySelector('[data-hollow-map] canvas').getBoundingClientRect(), g = document.querySelector('[data-lv-state]').getBoundingClientRect(), bt = document.querySelector('[data-levels]').getBoundingClientRect(); return {w:Math.round(c.width), right:Math.round(c.right), inView:g.bottom <= innerHeight, vw:innerWidth, btn:bt.right <= innerWidth}; })()`); ok('on a phone the map fits the screen', r2.w > 250 && r2.right <= r2.vw && r2.inView, r2); await q.screenshot({path:'/home/claude/scratch/map-phone.png'}); await S.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
