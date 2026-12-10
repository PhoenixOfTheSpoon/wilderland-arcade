// 30m: THE TRUFFLE FARM (truffle-farm.js): staff pay is Truffles; pigs dig hidden upgrades that are yours at once.
const L = require('./lib.js');
(async()=>{ let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1100, height:800}}, save:{tickets:1000, earned:1e6, played:{snake:3}}});
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 await E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-trial':{r:'th', n:'Tri'}}), staffLog:() => [], myUid:() => 'u-trial', setStaff:async () => {}, chatListen:cb => { cb([]); return () => {}; }, staffX:{probe:async () => { throw new Error('no'); }}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false}); })()`);
 ok('pay converts at 1 Truffle per 20 tickets (at least 1)', await E('WLTF.conv(25, {}) == 1 && WLTF.conv(300, {}) == 15 && WLTF.conv(500, {}) == 25 && WLTF.conv(5, {}) == 1'));
 const toasts = []; await p.exposeFunction('__t', s => toasts.push(s)); await E('(()=>{ const a = ' + app + ', o = a.toast.bind(a); a.toast = (s, f) => { window.__t(String(s)); return o(s, f); }; })()');
 await E(app + '.openStaff("tasks")'); await W(3000);
 ok('a staff check-in now pays Truffles, not tickets', await E(P + '.truffles') >= 1 && toasts.some(t => /STAFF CHECK-IN · \+\d+ TRUFFLES?/.test(t)) && !toasts.some(t => /CHECK-IN · \+\d+ TICKETS/.test(t)), {tr:await E(P + '.truffles'), toasts});
 ok('the task list shows Truffles', await E('/Truffle/.test(document.querySelector(".wls-ov").innerText) && !/\\d+ tickets/.test(document.querySelector(".wls-ov").innerText)'));
 await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "farm").click()'); await W(600);
 ok('the Truffle Farm tab opens with the farm drawn', await E('!!document.querySelector(".tf-cv") && /THE TRUFFLE FARM/i.test(document.querySelector(".wls-ov").innerText)'));
 await E(app + '.setP({truffles:200, tfSpent:0, tfarm:{}})'); await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "farm").click()'); await W(400);
 await p.mouse.click(...Object.values(await E('WLTF._dbg.pos(0)'))); await W(250); let t = await E('document.querySelector(".tf-dig") && document.querySelector(".tf-dig").textContent');
 ok('tapping the mound under the barn offers a dig', t == 'Pay the pigs: dig for 3', t);
 await p.locator('.tf-dig').click(); await W(2000); const up0 = await E('WLTF.upAt(0)');
 ok('the pigs dig it up and it is yours at once', await E(P + '.tfarm[0] == "' + up0 + '" && ' + P + '.tfSpent == 3') && toasts.some(x => /THE PIGS UNEARTHED/.test(x)), {up0, toasts:toasts.slice(-2)});
 await p.mouse.click(...Object.values(await E('WLTF._dbg.pos(13)'))); await W(250); ok('a spot deep in a tunnel cannot be dug yet', /can’t reach/.test(await E('document.querySelector(".tf-info").textContent')));
 ok('what is under an undug spot is never shown', !/Truffle Hunter|Golden Trough|Lucky Acorn/.test(await E('document.querySelector(".wls-ov").innerText')) || await E('["map", "trough", "acorn"].includes(WLTF.upAt(0))'));
 // dig everything the cheap way and check the effects
 const g0 = await E('WLP.globalMultLog({...' + P + ', tfarm:{}})');
 await E('(()=>{ let p = {...' + app + '.P, truffles:1e6}; for (let r = 0; r < 60; r++) for (let i = 0; i < WLTF.spots.length; i++) { const x = WLTF.dig(p, i, () => 1); if (x) p = {...p, ...x.patch}; } ' + app + '.setP({truffles:1e6, tfarm:p.tfarm, tfSpent:p.tfSpent}); })()');
 const r = await E('({n:Object.keys(' + P + '.tfarm).length, mult:WLTF.mult(' + P + '), cheap:WLTF.cheap(' + P + '), titles:WLTF.titles(' + P + ').length, conv:WLTF.conv(300, ' + P + ')})');
 ok('all 40 spots can be dug; the tickets bonus joins the arcade multiplier', r.n == 40 && Math.abs((await E('WLP.globalMultLog(' + P + ')')) - g0 - Math.log10(r.mult)) < 1e-6 && r.mult > 2.5, r);
 ok('farm bonuses: cheaper digs, 8 titles, more Truffles per task', r.cheap == .3 && r.titles == 8 && r.conv == Math.round(15*1.7) + 2, r);
 await W(1200); await p.reload(); await W(5000); ok('after a reload the farm is kept', await E('Object.keys(' + P + '.tfarm).length == 40 && ' + P + '.truffles == 1e6'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await p.screenshot({path:'/tmp/tf.png'}); if (fails) process.exitCode = 1; await b.close(); })();
