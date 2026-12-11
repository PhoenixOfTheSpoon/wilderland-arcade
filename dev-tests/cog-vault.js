// 32k: Endless Chests is a research (50 points): once done, every Storage Chest has no limit. (32j's one-off Endless Chest tool is gone; chests built with it keep working.)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?'); await p.waitForTimeout(200);
 let r = await E(`(()=>{ const K = WLCogX.K, G = K.G, fill = c => { let n = 0; for (let i = 0; i < 1000; i++) if (WLCog._dbg.accept(c, 'iron_plate')) n++; return n; }; G.coins = 1000; WLCog._dbg.place('chest', 9, 4, 0); const c = G.b[K.key(9, 4)]; const before = fill(c);
   G.rp = 49; const no = WLCogX.research('endless'); G.rp = 60; const yes = WLCogX.research('endless'); const after = fill(c); const old = {t:'chest', x:9, y:5, d:0, items:[], inb:{}, out:[], p:0, inf:1}; G.b[K.key(9, 5)] = old; const rp1 = G.rp; WLCog._dbg.remove(9, 5);
   return {tool:K.TOOLS.includes('vault'), before, no, yes, after, rp1, rp2:G.rp, inList:WLCogX.RES.some(q => q.id == 'endless' && q.rp == 50)}; })()`);
 ok('a chest stops at 200; the Endless Chests research needs 50 points; after it the same chest takes 1000 more', !r.tool && r.inList && r.before == 200 && /50/.test(r.no) && r.yes === '' && r.after == 1000 && r.rp1 == 10, r);
 ok('an Endless Chest built in 32j still gives its 50 points back when removed', r.rp2 == 60, r);
 await E('document.querySelector("[data-b=research]") && document.querySelector("[data-b=research]").click()'); await p.waitForTimeout(300); const txt = await E('document.body.innerText'); ok('Endless Chests shows in the Research panel', /Endless Chests/.test(txt));
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
