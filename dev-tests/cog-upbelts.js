// 32i: "Upgrade belts" button at the top of Cog Hollow.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?'); await p.waitForTimeout(200);
 ok('an Upgrade belts button at the top', await E('!!document.querySelector("[data-b=upbelts]")'));
 await E(`(()=>{ const K = WLCogX.K, G = K.G; for (let x = 3; x < 13; x++) G.b[K.key(x, 7)] = {t:'belt', x, y:7, d:0, items:[], inb:{}, out:[], p:0}; G.coins = 12; G.store = {iron_plate:50}; })()`);
 await E('document.querySelector("[data-b=upbelts]").click()'); await p.waitForTimeout(200); await E('document.querySelector("[data-ub=go]").click()'); await p.waitForTimeout(300);
 let r = await E(`(()=>{ const G = WLCogX.K.G, bs = Object.values(G.b).filter(b => b.t == 'belt'); return {mk2:bs.filter(b => b.mk == 2).length, coins:G.coins, plates:G.store.iron_plate, msg:document.querySelector("[data-ub=msg]").textContent}; })()`);
 ok('with 12 coins only 6 of 10 belts go up (2 coins and 1 plate each), and it says so', r.mk2 == 6 && r.coins == 0 && r.plates == 44 && /6 belts upgraded/.test(r.msg) && /4 left/.test(r.msg), r);
 await E('WLCogX.K.G.coins = 1000'); await E('document.querySelector("[data-ub=go]").click()'); await p.waitForTimeout(300);
 r = await E(`(()=>{ const bs = Object.values(WLCogX.K.G.b).filter(b => b.t == 'belt'); return bs.map(b => b.mk || 1).sort().join(''); })()`); ok('the next press lifts the slowest belts first', r == '2222222222', r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
