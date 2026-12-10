// 31e (Jonah: "auto super prestige", a free switch): with Auto Super Prestige ON it happens by itself as soon as it is ready; OFF (the default) nothing changes.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const P = app + '.P', W = 'window.WLP', E = s => p.evaluate(s);
 await E('localStorage.setItem("wl-wn", WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.setState({admin:false}); ' + app + '.setP({rbPopOff:true, autoRb:false, rebirths:74400, tickets:3.42e294, cur:{}, stars:1e200, mult:{global:40}})'); await p.waitForTimeout(2200);
 let r = await E('({can:' + W + '.sp.can(' + P + '), sp:' + P + '.sp || null, pill:!!document.getElementById("wl-sp-pill")})'); ok('switch OFF (the default): ready, but nothing happens by itself', r.can && !r.sp && r.pill, r);
 await E('document.getElementById("wl-sp-pill").click()'); await p.waitForTimeout(300); ok('the Super Prestige card has the Auto switch, OFF', /OFF/.test(await E('document.getElementById("wl-sp-auto").textContent')));
 await E('document.getElementById("wl-sp-auto").click()'); await p.waitForTimeout(2200);
 r = await E('({auto:' + P + '.spAuto, k:(' + P + '.sp||{}).k, unit:' + W + '.sp.unit(' + P + '), card:!!document.querySelector("#wl-sp-auto")})'); ok('switched ON: Super Prestige happened by itself, no pop-up left', r.auto === true && r.k >= 1 && r.unit != 'tickets' && !r.card, r);
 await E(app + '.persist(true)'); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(4500); ok('the switch is kept after a reload', (await E(P + '.spAuto')) === true);
 await E(app + '._pzTab = "rebirth"; ' + app + '.setState({prizesOpen:true})'); await p.waitForTimeout(900); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const tab = await E('!!document.getElementById("wlp-sp-auto")'); if (tab) { await E('document.getElementById("wlp-sp-auto").click()'); await p.waitForTimeout(400); }
 ok('the Rebirth tab has the switch too, and it turns it OFF', tab && (await E(P + '.spAuto')) === false, tab);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
