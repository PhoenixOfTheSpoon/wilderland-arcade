// 29l: the MEGA TREE (ultra.js): Echo (each Rebirth counts as 2/3/5 toward Prestige, Ultra, Mega), Mega Press, Long Stride, Diamond Heart. Stacks with the Ultra Tree.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:3000, rbPopOff:true, autoRb:false}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', clean = () => E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await clean(); await E(app + '.setState({admin:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(1000); await clean();
 await p.locator('.wlu-open-mega').click(); await W(400); await clean();
 ok('Open the Mega Tree: 3 Mega Stars (3,000 Rebirths)', await E('!!document.querySelector(".wlu-ov") && /3 Mega Stars to spend/.test(document.querySelector(".wlu-free").textContent)'));
 const buyVia = async id => { await p.mouse.click(...Object.values(await E('WLU._dbg.pos("' + id + '")'))); await W(250); const t = await E('document.querySelector(".wlu-buy").textContent'); await p.locator('.wlu-buy').click(); await W(250); return t; };
 const g0 = await E('WLP.globalMultLog(' + P + ')'), d0 = await E('WLE.diamonds(' + P + ')');
 let t = await buyVia('m_rb1'); ok('Echo bought with a real tap', /Buy for 1 Mega Star$/.test(t) && await E(P + '.mtree.m_rb1 === true && ' + P + '.mSpent == 1'), t);
 await buyVia('m_d1'); ok('Heartstone: each Mega Prestige gives 250 instead of 100, counting the 3 you have', await E('WLE.diamonds(' + P + ')') - d0 == 150 * 3, await E('WLE.diamonds(' + P + ')') - d0);
 await p.mouse.click(...Object.values(await E('WLU._dbg.pos("m_tix1")'))); await W(250); await buyVia('m_tix1'); await p.mouse.click(...Object.values(await E('WLU._dbg.pos("m_tix2")'))); await W(250);
 t = await E('document.querySelector(".wlu-buy").textContent'); ok('out of Mega Stars, the next node says how many more', t == 'Needs 2 Mega Stars (2 more)' && await E('document.querySelector(".wlu-buy").disabled'), t);
 await p.keyboard.press('Escape'); await W(300); ok('Escape closes it', await E('!document.querySelector(".wlu-ov")'));
 // effects, set directly
 await E(app + '.setP({mtree:{...' + P + '.mtree, m_tix1:true}, utree:{u_tix1:true}})'); ok('Mega Press stacks with Ticket Press: ×2 × 1,000,000', Math.abs(await E('WLP.globalMultLog(' + P + ')') - g0 - 6 - Math.log10(2)) < 1e-6);
 await E(app + '.setP({rebirths:2, rbBonus:0, utree:{}, mtree:{m_cut1:true}})'); ok('Long Stride: the goal is 100 times smaller, never below the first Rebirth (1e7)', await E('WLP.needLog(' + P + ')') == Math.max(7, (await E('WLP.needLog({...' + P + ', mtree:{}})')) - 2) && await E('WLP.needLog({...' + P + ', rebirths:0})') == 7);
 // Echo on a real Rebirth: 9 → 10 counts as 2, so Prestige 1 → rbBonus 1
 await E(app + '.closeAll && ' + app + '.closeAll()'); await E(app + '.setP({rebirths:8, rbBonus:0, diaExtra:0, mtree:{m_rb2:true}, rbFast:0, rbStr:{}, rbAt:Date.now() - 50000})'); await E(app + '.setP({tickets:WLP.rebirthNeed(' + P + ') * 2})'); await E(app + '.checkRebirth(true)'); await W(1200);
 let r = await E('({rb:' + P + '.rebirths, bo:' + P + '.rbBonus, pr:WLE.prestige(' + P + '), toNext:WLE.toNextDia(' + P + ')})');
 ok('Double Echo: one Rebirth counts as 3 toward Prestige, and the Rebirth cost still follows real Rebirths', r.rb == 9 && r.bo == 2 && r.pr == 1 && r.toNext == 9 && await E('WLP.needLog(' + P + ') == WLP.needLog({...' + P + ', rbBonus:0})'), r);
 await W(1200); await p.reload(); await W(5000); ok('after a reload the Mega Tree and Echo Rebirths are kept', await E(P + '.mtree.m_rb2 === true && ' + P + '.rbBonus == 2'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
