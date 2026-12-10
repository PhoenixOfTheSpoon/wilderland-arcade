// 31s BUG FIX (Jonah: belt upgrade "always says store 0 and I have 120" in a Storage Chest): upgrades count and use Storage Chest contents.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500);
 const r = await E(`(()=>{ const CX = window.WLCogX, G = CX.K.G; G.coins = 1000; G.store = {}; G.keep = {};
   G.b['2,2'] = {t:'chest', x:2, y:2, d:0, st:{iron_plate:120}, items:[], inb:{}, out:[]}; const belt = {t:'belt', x:4, y:4, d:0, items:[], inb:{}, out:[]}; G.b['4,4'] = belt;
   const cost = CX.cost(belt), seen = CX.avail('iron_plate'), res = CX.upgrade(belt, false); return {cost, seen, res, mk:CX.mkOf(belt), left:G.b['2,2'].st.iron_plate}; })()`);
 ok('the 120 plates in a chest are seen', r.seen == 120, r);
 ok('a belt upgrade takes its plate from the chest', r.mk >= 2 && r.left == 120 - ((r.cost.m || {}).iron_plate || 0), r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
