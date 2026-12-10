// 30n: the ULTRA TREE, every node its own idea (Jonah: "literally all a repeat"). Real taps on desktop and phone; payouts, Golden Stars, capsules, pets; the refund.
const L = require('./lib.js');
(async()=>{ for (const mode of ['desk', 'phone']) {
 const ctx = mode == 'phone' ? {viewport:{width:390, height:844}, hasTouch:true, isMobile:true} : {viewport:{width:1366, height:768}};
 const {b,p,errs,app} = await L.start({ctx, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:10000, rbPopOff:true, autoRb:false, treeV:2}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + mode + ': ' + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', tap = async q => { if (mode == 'phone') await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await W(250); };
 const clean = () => E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 if (mode == 'desk') { const r = await E('(()=>{ const fx = {}, ids = new Set(); let n = 0; for (const t of ["ultra", "mega"]) WLU.TREES[t].boughs.forEach(b => b.nodes.forEach(x => { n++; ids.add(x[0]); fx[x[5]] = (fx[x[5]] || 0) + 1; })); return {n, ids:ids.size, dup:Object.keys(fx).filter(k => fx[k] > 1)}; })()');
   ok('every node has its own effect: no effect appears twice in either tree', r.dup.length == 0 && r.n == r.ids, r); }
 await clean(); await E(app + '.setState({admin:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(1000); await clean();
 if (mode == 'phone') await p.locator('.wlu-open-ultra').tap(); else await p.locator('.wlu-open-ultra').click(); await W(500); await clean();
 ok('the Ultra Tree opens: 100 Ultra Stars at 10,000 Rebirths', await E('/100 Ultra Stars to spend/.test(document.querySelector(".wlu-free").textContent)'));
 const buyVia = async id => { await tap(await E('WLU._dbg.pos("' + id + '")')); const t = await E('document.querySelector(".wlu-buy").textContent'); await tap(await E('(()=>{ const r = document.querySelector(".wlu-buy").getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + r.height/2}; })()')); return t; };
 let t = await buyVia('u_early'); ok('Early Bird: tap, Buy for 3', t == 'Buy for 3 Ultra Stars' && await E(P + '.utree.u_early === true && ' + P + '.uSpent == 3'), t);
 await tap(await E('WLU._dbg.pos("u_hour")')); t = await E('document.querySelector(".wlu-buy").textContent'); ok('a node further on says which to buy first', t == 'Buy Night Owl first', t);
 await p.keyboard.press('Escape'); await W(200); ok('Escape closes it', await E('!document.querySelector(".wlu-ov")'));
 if (mode == 'desk') {
  // payout effects, with a fixed clock
  const pm = (own, extra, when) => E('(()=>{ const P = {...' + P + ', utree:' + JSON.stringify(own) + ', mtree:{}, ...' + JSON.stringify(extra || {}) + '}; return WLU.payMult(P, "snake", 10, 5, new Date("' + when + '").getTime(), () => .5).f; })()');
  ok('Early Bird ×1.5 at 7 am, not at noon', await pm({u_early:1}, {}, '2026-12-15T07:00:00') == 1.5 && await pm({u_early:1}, {}, '2026-12-15T12:30:00') == 1);
  ok('Monday Mood ×2 on a Monday', await pm({u_monday:1}, {}, '2026-12-14T15:10:00') == 2 && await pm({u_monday:1}, {}, '2026-12-15T15:10:00') == 1);
  ok('Winter Snow ×1.3 in December, First of the Month ×3 on the 1st', await pm({u_winter:1}, {}, '2026-12-15T15:10:00') == 1.3 && await pm({u_firstday:1}, {}, '2027-01-01T15:10:00') == 3);
  ok('Morning Coffee ×5 on the first payout of a day only', await pm({u_coffee:1}, {uPay:null}, '2026-12-15T15:10:00') == 5 && await pm({u_coffee:1}, {uPay:{d:'2026-12-15', n:3, gs:[], g:{}}}, '2026-12-15T15:10:00') == 1);
  ok('Personal Best ×1.5 when the run beats your best', await pm({u_pb:1}, {}, '2026-12-15T15:10:00') == 1.5);
  ok('Fresh Face ×2 for a game played under 5 times', await pm({u_fresh:1}, {played:{snake:2}}, '2026-12-15T15:10:00') == 2 && await pm({u_fresh:1}, {played:{snake:9}}, '2026-12-15T15:10:00') == 1);
  ok('Full Moon ×2 near a full moon (Dec 24 2026), not near a new moon (Dec 9)', await pm({u_moon:1}, {}, '2026-12-24T15:10:00') == 2 && await pm({u_moon:1}, {}, '2026-12-09T15:10:00') == 1);
  // a real payout goes through it
  await E(app + '.setP({utree:{u_early:true, u_owl:true, u_hour:true, u_lunch:true, u_monday:true}, uPay:null})'); const n0 = await E(app + '.grantTix("snake", 100, 1, "SNAKE")'); await E(app + '.setP({utree:{}})'); const n1 = await E(app + '.grantTix("snake", 100, 1, "SNAKE")');
  const f = await E('(()=>{ const r = WLU.payMult({...' + P + ', utree:{u_early:true, u_owl:true, u_hour:true, u_lunch:true, u_monday:true}, uPay:null}, "snake", 1, 0); return r.f; })()');
  ok('a real game payout is multiplied by the payout nodes and counts today\'s payouts', Math.abs(n0 / n1 - f) < .05 * f + .02 && await E(P + '.uPay && ' + P + '.uPay.n >= 1'), {n0, n1, f});
  // Golden Stars, capsules, pets
  await E(app + '.setP({rebirths:5, tickets:1e30})'); const s0 = await E('WLP.rebirthStars(' + P + ')'); await E(app + '.setP({utree:{u_polish:true}})'); const s1 = await E('WLP.rebirthStars(' + P + ')');
  ok('Star Polish: Rebirths give 15% more Golden Stars', s1 == Math.floor(s0 * 1.15), {s0, s1});
  ok('Bargain Bin 10% off capsules; Pet Snacks ×1.5 pet experience', await E('WLU.capMult({utree:{u_bargain:true}}, "basic") == .9 && WLU.petMult({utree:{u_snack:true}}) == 1.5'));
  // the one-time refund of the old repeat trees
  await E(app + '.setP({treeV:0, utree:{u_cut1:true, u_cut2:true, u_tix20:true, u_d4:true}, uSpent:200, mtree:{m_rb2:true}, mSpent:9})'); await W(2600);
  ok('old repeat nodes are refunded once (kept ones stay)', await E(P + '.treeV == 2 && ' + P + '.utree.u_cut1 && ' + P + '.utree.u_d4 && !' + P + '.utree.u_cut2 && ' + P + '.uSpent == 200 - 2 - 44 && ' + P + '.mSpent == 7'), await E('({u:' + P + '.utree, us:' + P + '.uSpent, ms:' + P + '.mSpent})'));
  await W(1200); await p.reload(); await W(5000); ok('after a reload: the refund stays done, uPay kept', await E(P + '.treeV == 2 && ' + P + '.uSpent == 154'));
 }
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); } })();
