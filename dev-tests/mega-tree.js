// 30n: the MEGA TREE, every node its own idea: Echo, Snowball, Mega Press, Hat Trick, Long Stride, Crowd Pleaser, Diamond Heart, Fortune, Royal.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:3000, rbPopOff:true, autoRb:false, treeV:2}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', clean = () => E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await clean(); await E(app + '.setState({admin:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(1000); await clean();
 await p.locator('.wlu-open-mega').click(); await W(400); await clean();
 ok('Open the Mega Tree: 3 Mega Stars (3,000 Rebirths)', await E('/3 Mega Stars to spend/.test(document.querySelector(".wlu-free").textContent)'));
 const buyVia = async id => { await p.mouse.click(...Object.values(await E('WLU._dbg.pos("' + id + '")'))); await W(250); const t = await E('document.querySelector(".wlu-buy").textContent'); await p.locator('.wlu-buy').click(); await W(250); return t; };
 const d0 = await E('WLE.diamonds(' + P + ')'); let t = await buyVia('m_d1'); ok('Heartstone bought with a real tap; each Mega Prestige 250 instead of 100 (3 owned)', t == 'Buy for 2 Mega Stars' && await E('WLE.diamonds(' + P + ')') - d0 == 450, t);
 await p.mouse.click(...Object.values(await E('WLU._dbg.pos("m_tix1")'))); await W(250); t = await E('document.querySelector(".wlu-buy").textContent'); ok('out of Mega Stars, the next node says how many more', t == 'Needs 3 Mega Stars (2 more)', t);
 await p.keyboard.press('Escape'); await W(200);
 const g0 = await E('WLP.globalMultLog({...' + P + ', utree:{}, mtree:{}})'); await E(app + '.setP({mtree:{m_tix1:true}, utree:{u_tix1:true}})'); ok('Mega Press ×100 stacks with Ticket Press ×2', Math.abs(await E('WLP.globalMultLog(' + P + ')') - g0 - 2 - Math.log10(2)) < 1e-6);
 await E(app + '.setP({rebirths:2, rbBonus:0, utree:{}, mtree:{m_cut1:true}})'); ok('Long Stride: the goal is 10 times smaller, never below the first Rebirth (1e7)', await E('WLP.needLog(' + P + ')') == Math.max(7, (await E('WLP.needLog({...' + P + ', mtree:{}})')) - 1) && await E('WLP.needLog({...' + P + ', rebirths:0})') == 7);
 const pm = (own, extra, when, rnd) => E('(()=>{ const P = {...' + P + ', utree:{}, mtree:' + JSON.stringify(own) + ', ...' + JSON.stringify(extra || {}) + '}; return WLU.payMult(P, "snake", 1, 5, new Date("' + when + '").getTime(), () => ' + (rnd == null ? .5 : rnd) + ').f; })()');
 const now = '2026-12-15T15:10:00', t0 = new Date(now).getTime();
 ok('Snowball: +×0.1 for each payout within 2 minutes of the last', await pm({m_snowball:1}, {uPay:{d:'2026-12-15', n:4, gs:[], g:{}, lt:t0 - 60000, ch:4}}, now) == 1.5);
 ok('Hat Trick: the third payout in a row from one game ×3', await pm({m_hattrick:1}, {uPay:{d:'2026-12-15', n:2, gs:['snake'], g:{}, lg:'snake', ls:2}}, now) == 3);
 ok('Crowd Pleaser: ×2 after 10 different games today', await pm({m_crowd:1}, {uPay:{d:'2026-12-15', n:12, gs:['a','b','c','d','e','f','g','h','i'], g:{}}}, now) == 2);
 ok('Jackpot: 1 payout in 100 ×50', await pm({m_jackpot:1}, {}, now, .005) == 50 && await pm({m_jackpot:1}, {}, now, .5) == 1);
 ok('Marathon: from the 20th payout of the day ×2', await pm({m_marathon:1}, {uPay:{d:'2026-12-15', n:19, gs:[], g:{}}}, now) == 2);
 const gh = await E('(()=>{ let n = 0; for (let h = 0; h < 24; h++) { const d = new Date("2026-12-15T00:30:00"); d.setHours(h); if (WLU.payMult({utree:{}, mtree:{m_golden:true}}, "snake", 1, 5, d.getTime(), () => .5).f == 10) n++; } return n; })()');
 ok('Golden Hour: exactly one hour a day pays ×10', gh == 1, gh);
 ok('Twin Stars +50% Golden Stars; Royal Treatment 25% off Mega and Royal capsules; Pet Feast ×2 pet experience', await E('WLU.goldBonus({mtree:{m_twin:true}}) == .5 && WLU.capMult({mtree:{m_royal:true}}, "royal") == .75 && WLU.capMult({mtree:{m_royal:true}}, "basic") == 1 && WLU.petMult({mtree:{m_feast:true}}) == 2'));
 ok('Starlight: +1 Ultra Star for every 5 Ultra Prestige (counted)', await E('WLU.ultraStars({rebirths:3000, mtree:{m_light:true}}) == 30 + 6'));
 // Echo on a real Rebirth
 await E(app + '.closeAll && ' + app + '.closeAll()'); await E(app + '.setP({rebirths:8, rbBonus:0, diaExtra:0, mtree:{m_rb1:true}, rbFast:0, rbStr:{}, rbAt:Date.now() - 50000})'); await E(app + '.setP({tickets:WLP.rebirthNeed(' + P + ') * 2})'); await E(app + '.checkRebirth(true)'); await W(1200);
 const r = await E('({rb:' + P + '.rebirths, bo:' + P + '.rbBonus, pr:WLE.prestige(' + P + ')})'); ok('Echo: one Rebirth counts as 2 toward Prestige; the cost still follows real Rebirths', r.rb == 9 && r.bo == 1 && r.pr == 1 && await E('WLP.needLog(' + P + ') == WLP.needLog({...' + P + ', rbBonus:0})'), r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
