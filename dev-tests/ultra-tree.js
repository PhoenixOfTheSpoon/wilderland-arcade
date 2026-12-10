// 29k: the ULTRA TREE (ultra.js): 4 branches x 5 nodes bought with Ultra Stars; cheaper Rebirths, ticket multiplier, head start, more Diamond Stars.
const L = require('./lib.js');
(async()=>{ for (const mode of ['desk', 'phone']) {
 const ctx = mode == 'phone' ? {viewport:{width:390, height:844}, hasTouch:true, isMobile:true} : {viewport:{width:1366, height:768}};
 const {b,p,errs,app} = await L.start({ctx, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:1000, rbPopOff:true, autoRb:false}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + mode + ': ' + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', tap = async q => { if (mode == 'phone') await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await W(250); };
 const clean = () => E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await clean(); await E(app + '.setState({admin:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(1000); await clean();
 await clean(); if (mode == 'phone') await p.locator('.wlu-open-ultra').tap(); else await p.locator('.wlu-open-ultra').click(); await W(400); await clean();
 ok('Open the Ultra Tree opens it, showing 10 Ultra Stars', await E('!!document.querySelector(".wlu-ov") && /10 Ultra Stars to spend/.test(document.querySelector(".wlu-free").textContent)'));
 const g0 = await E('WLP.globalMultLog(' + P + ')'), n0 = await E('WLP.needLog(' + P + ')'), h0 = await E('WLR.head(' + P + ', {}, {}).tickets');
 const buyVia = async id => { await tap(await E('WLU._dbg.pos("' + id + '")')); const t = await E('document.querySelector(".wlu-buy").textContent'); const q = await E('(()=>{ const r = document.querySelector(".wlu-buy").getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + r.height/2}; })()'); await tap(q); return t; };
 let t = await buyVia('u_tix1'); ok('tapping Ticket Press shows its card, Buy buys it', /Buy for 1 Ultra Star$/.test(t) && await E(P + '.utree.u_tix1 === true && ' + P + '.uSpent == 1'), t);
 ok('the ticket multiplier is ×2 more', Math.abs(await E('WLP.globalMultLog(' + P + ')') - g0 - Math.log10(2)) < 1e-9);
 await tap(await E('WLU._dbg.pos("u_tix3")')); t = await E('document.querySelector(".wlu-buy").textContent'); ok('a node further along says which to buy first', t == 'Buy Double Press first', t);
 await buyVia('u_cut1'); ok('Shortcut: every Rebirth needs 10% fewer tickets', Math.abs(await E('WLP.needLog(' + P + ')') - (n0 - .0458)) < 1e-9);
 await buyVia('u_hs1'); const h1 = await E('WLR.head(' + P + ', {}, {}).tickets'); ok('Warm Up: the Rebirth head start grows', h1 > h0, {h0, h1});
 await buyVia('u_d1'); ok('Glint bought; 6 Ultra Stars left', await E('WLU.ultraFree(' + P + ')') == 6 && await E('/6 Ultra Stars to spend/.test(document.querySelector(".wlu-free").textContent)'));
 if (mode == 'desk') { await p.screenshot({path:'/tmp/ultra-tree-desk.png'}); } else { await p.screenshot({path:'/tmp/ultra-tree-phone.png'}); }
 await p.keyboard.press('Escape'); await W(300); ok('Escape closes the tree and leaves the shop open', await E('!document.querySelector(".wlu-ov") && ' + app + '.state.prizesOpen'));
 // Glint: the next Prestige gives 1 more Diamond Star
 await E(app + '.closeAll && ' + app + '.closeAll()'); await W(200);
 await E(app + '.setP({rebirths:9, rbBonus:0, diaExtra:0, rbFast:0, rbStr:{}, rbAt:Date.now() - 50000})'); await E(app + '.setP({tickets:WLP.rebirthNeed(' + P + ') * 2})'); await E(app + '.checkRebirth(true)'); await W(1200);
 ok('with Glint a Prestige gives 1 extra Diamond Star', await E(P + '.rebirths') == 10 && await E(P + '.diaExtra') == 1, await E('({rb:' + P + '.rebirths, ex:' + P + '.diaExtra})'));
 // Rich Seam counts Ultra Prestige already owned
 await E(app + '.setP({rebirths:3000, utree:{..' + '.' + P + '.utree, u_d2:true, u_d3:true}})'); const d0 = await E('WLE.diamonds(' + P + ')'); await E(app + '.setP({utree:{...' + P + '.utree, u_d4:true}})');
 ok('Rich Seam: each Ultra Prestige gives 25 instead of 10, counting the ones you have', await E('WLE.diamonds(' + P + ')') - d0 == 15 * 30, {d0});
 await W(1200); await p.reload(); await W(5000); ok('after a reload the tree is still owned', await E(P + '.utree.u_tix1 === true && ' + P + '.utree.u_d4 === true && ' + P + '.uSpent == 4'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); } })();
