// 32n: Multifunnel (each of 4 sides IN / OUT / closed) and the "Other factory" spare swap.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 const PRE = `const K = WLCogX.K, G = K.G, D = K.DIRS, dir = (x, y) => D.findIndex(d => d[0] == x && d[1] == y), mk = (t, x, y, d, o) => { const b = Object.assign({t, x, y, d, items:[], inb:{}, out:[], p:0}, o || {}); G.b[K.key(x, y)] = b; return b; }; const keep = Object.values(G.b).filter(b => b.t == 'dock'); G.b = {}; keep.forEach(b => G.b[K.key(b.x, b.y)] = b); const R = dir(1, 0), Dn = dir(0, 1), Lf = dir(-1, 0), Up = dir(0, -1);`;
 // Jonah's example: IN left and right, OUT up and down
 let r = await E(`(()=>{ ${PRE} G.coins = 1000; const okP = WLCog._dbg.place('funnel', 6, 6, R); const f = G.b[K.key(6, 6)]; f.io = []; f.io[Lf] = 'i'; f.io[R] = 'i'; f.io[Up] = 'o'; f.io[Dn] = 'o';
   const a = mk('belt', 5, 6, R), c = mk('belt', 7, 6, Lf), up = mk('chest', 6, 5, 0, {st:{}}), dn = mk('chest', 6, 7, 0, {st:{}});
   for (let t = 0; t < 900; t++) { if (t % 20 == 0) { WLCog._dbg.accept(a, 'iron_ore'); WLCog._dbg.accept(c, 'stone'); } WLCog._dbg.step(1/30); } return {okP, t:f.t, up:up.st, dn:dn.st, inTool:K.TOOLS.includes('funnel'), grp:K.BD.funnel.grp}; })()`);
 const tot = o => (o.iron_ore || 0) + (o.stone || 0);
 ok('IN left and right, OUT up and down: both lines come in and leave up and down in turn', r.okP && r.t == 'funnel' && r.inTool && r.grp == 'move' && tot(r.up) > 15 && tot(r.dn) > 15 && Math.abs(tot(r.up) - tot(r.dn)) <= 2, r);
 r = await E(`(()=>{ ${PRE} const f = mk('funnel', 6, 6, R); f.io = []; f.io[Lf] = 'i'; f.io[R] = 'x'; f.io[Up] = 'o'; f.io[Dn] = 'o'; const a = mk('belt', 5, 6, R), c = mk('belt', 7, 6, Lf), up = mk('chest', 6, 5, 0, {st:{}, f:['stone']}), dn = mk('chest', 6, 7, 0, {st:{}});
   for (let t = 0; t < 600; t++) { if (t % 20 == 0) { WLCog._dbg.accept(a, 'iron_ore'); WLCog._dbg.accept(c, 'stone'); } WLCog._dbg.step(1/30); } return {up:up.st, dn:dn.st, waiting:c.items.length}; })()`);
 ok('a closed side takes nothing, and an OUT side that will not take the item is skipped', !r.up.iron_ore && !r.dn.stone && r.dn.iron_ore > 20 && r.waiting >= 1, r);
 // the Look card flips a side
 r = await E(`(()=>{ ${PRE} const f = mk('funnel', 6, 6, R); WLCogX.card(f); const bt = document.querySelector('[data-io="' + R + '"]'); const t0 = bt.textContent; bt.click(); const t1 = document.querySelector('[data-io="' + R + '"]').textContent; return {t0, t1, io:f.io.join('')}; })()`);
 ok('new ones send out the way they face; tapping a side on the Look card changes it', /RIGHT: OUT/.test(r.t0) && /RIGHT: closed/.test(r.t1), r);
 // the spare factory
 r = await E(`(async()=>{ const A = ${app}; const none = !document.querySelector('[data-b=spare]'); const gd = {...A.P.gdata}; gd.cog2 = {v:1, coins:777, earned:9, goal:8, b:{'4,4':{t:'belt', x:4, y:4, d:0, items:[], inb:{}, out:[], p:0}}, at:5}; A.setP({gdata:gd}); WLCog.close(); A.openCog(); await new Promise(r => setTimeout(r, 1500)); const btn = document.querySelector('[data-b=spare]'); if (!btn) return {none, btn:false}; btn.click(); await new Promise(r => setTimeout(r, 200)); const txt = document.body.innerText; document.querySelector('[data-spare=go]').click(); await new Promise(r => setTimeout(r, 1800));
   return {none, btn:true, said:/777 coins/.test(txt), coinsNow:WLCogX.K.G.coins, spareNow:Object.keys((A.P.gdata.cog2 || {}).b || {}).length, still:!!document.querySelector('[data-b=spare]')}; })()`);
 ok('no spare = no button; with a spare, "Other factory" switches to it and keeps the old one as the spare', r.none && r.btn && r.said && r.coinsNow == 777 && r.spareNow > 1 && r.still, r);
 // 32p: the M key picks the Multifunnel and does not reach the arcade's music key
 r = await E(`(()=>{ const A = ${app}; return {m:!!(window.WLMusic && WLMusic.on && WLMusic.on()), menu:A.state.menuOpen}; })()`); await p.keyboard.press('m'); await W(200); const r2 = await E(`(()=>{ const A = ${app}; const sel = [...document.querySelectorAll('[data-tool]')].find(x => x.dataset.tool == 'funnel'); return {m:!!(window.WLMusic && WLMusic.on && WLMusic.on()), has:!!sel, label:sel && sel.textContent}; })()`);
 ok('M shows the Move tab with the Multifunnel picked, and the music does not change', r2.has && /\(M\)/.test(r2.label || '') && r.m === r2.m, {r, r2});
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
