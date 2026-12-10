// 31q BUG FIX (Jonah: "I put iron plates into storage chest and it doesn't count them"): selling a Storage Chest now counts as sold (contracts, goals, stats).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500);
 const r = await E(`(()=>{ const CX = window.WLCogX, G = CX.K.G, k = Object.keys(CX.K.IT).find(q => /plate/.test(q)) || Object.keys(CX.K.IT)[0];
   G.sold = G.sold || {}; G.ct = G.ct || {}; G.ct.active = {id:'t1', k, n:20, base:G.sold[k] || 0, until:Date.now() + 3600e3, pay:100, rp:1, kind:'offer'};
   const ch = {t:'chest', x:3, y:3, d:0, st:{[k]:25}, items:[], inb:{}, out:[]}; G.b['3,3'] = ch; const before = CX.ctProgress().got;
   const card = document.createElement('div'); document.body.append(card); CX.cardMore(ch, card); const btn = card.querySelector('[data-sell-chest]'); if (btn) btn.click();
   return {k, before, after:CX.ctProgress() ? CX.ctProgress().got : 'done', sold:G.sold[k], left:Object.keys(ch.st || {}).length, btn:!!btn}; })()`);
 ok('25 iron plates sold from a chest count for the contract (20 needed) and in the sold totals', r.btn && r.before == 0 && (r.after == 20 || r.after == 'done') && r.sold >= 25 && r.left == 0, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
