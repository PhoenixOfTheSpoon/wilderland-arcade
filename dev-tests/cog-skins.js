// 32t: skins (bought with coins; for all of a kind, or one piece on its Look card) and the Worth list.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 ok('Skins and Worth buttons at the top', await E('!!document.querySelector("[data-b=skins]") && !!document.querySelector("[data-b=worth]")'));
 // a tunnel pair, a chest, belts
 await E(`(()=>{ const K = WLCogX.K, G = K.G; const keep = Object.values(G.b).filter(b => b.t == 'dock'); G.b = {}; keep.forEach(b => G.b[K.key(b.x, b.y)] = b); K.NODES.splice(0, K.NODES.length, ...K.NODES.filter(n => !(n[1] >= 5 && n[1] <= 9 && n[0] >= 4 && n[0] <= 9))); G.coins = 1e6; WLCog._dbg.place('tunnel', 5, 6, 0); WLCog._dbg.place('tunnel', 8, 6, 0); WLCog._dbg.place('chest', 5, 8, 0); for (let x = 5; x < 9; x++) WLCog._dbg.place('belt', x, 9, 0); G.coins = 60000; })()`);
 await E('document.querySelector("[data-b=skins]").click()'); await W(200);
 let r = await E(`({n:document.querySelectorAll('[data-sk]').length, portal:document.querySelector('[data-sk=portal]').textContent})`); ok('12 skins for sale (3 each for tunnels, belts, chests, docks)', r.n == 12 && /50,000/.test(r.portal), r);
 await E('document.querySelector("[data-sk=neon]").click()'); await W(150); r = await E('({coins:WLCogX.K.G.coins, own:!!(WLCogX.K.G.sk && WLCogX.K.G.sk.own.neon)})'); ok('a skin you cannot afford is not bought', r.coins == 60000 && !r.own, r);
 await E('document.querySelector("[data-sk=portal]").click()'); await W(150);
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G, t = G.b[K.key(5, 6)], t2 = G.b[K.key(8, 6)]; return {coins:G.coins, a:WLCogX.skinOf(t), b:WLCogX.skinOf(t2), msg:(document.querySelector('[data-sk-msg]') || {}).textContent}; })()`);
 ok('buying Portal costs 50,000 and turns every tunnel into a portal', r.coins == 10000 && r.a == 'portal' && r.b == 'portal' && /bought/.test(r.msg || ''), r);
 r = await E(`(()=>{ const K = WLCogX.K, G = K.G, t = G.b[K.key(8, 6)]; WLCogX.card(t); const one = document.querySelector('[data-sk-one=base]'); one.click(); return {one:WLCogX.skinOf(G.b[K.key(8, 6)]), other:WLCogX.skinOf(G.b[K.key(5, 6)])}; })()`);
 ok('on one tunnel’s Look card it can be set back to plain, and the other stays a portal', r.one == null && r.other == 'portal', r);
 // every skin draws without errors
 r = await E(`(async()=>{ const K = WLCogX.K, G = K.G, S = G.sk; WLCogX.SKINS.forEach(s => S.own[s.id] = 1); const out = []; for (const kd of ['tunnel', 'belt', 'chest', 'dock']) for (const s of WLCogX.SKINS.filter(s => s.k == kd)) { S.def[kd] = s.id; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); out.push(s.id); } return out.length; })()`);
 ok('all 12 skins draw', r == 12, r);
 await E('WLCogX.cardClose && WLCogX.cardClose(); document.querySelector("[data-b=worth]").click()'); await W(200);
 r = await E(`(()=>{ const rows = [...document.querySelectorAll('[data-worth]')], K = WLCogX.K, v = q => K.IT[q].v*(WLCogX.sell ? WLCogX.sell(q) : 1), vals = rows.map(x => v(x.dataset.worth)); return {n:rows.length, all:Object.keys(K.IT).length, sorted:vals.every((x, i) => !i || vals[i - 1] >= x), top:rows[0] && rows[0].textContent, bottom:rows[rows.length - 1] && rows[rows.length - 1].textContent}; })()`);
 ok('Worth lists every item, most worth at the top, least at the bottom', r.n == r.all && r.sorted, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await p.screenshot({path:'/tmp/skins.png'}); await b.close(); })();
