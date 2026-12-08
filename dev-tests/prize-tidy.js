// 26y: the Prize Counter shows five tabs + More, and folds the prize filters away.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openShopTab("shop")'); await W(1200);
 let r = await E('({tabs:document.querySelectorAll(".wlp-tab").length, chips:document.querySelectorAll(".wlp-chip").length, hint:!!document.querySelector(".wlp-hint")})'); ok('five tabs + More, few chips, a hint line', r.tabs == 6 && r.chips < 12 && r.hint, r); await p.screenshot({path:'/tmp/pz2.png'});
 await E('document.querySelector(".wlp-more").click()'); await W(300); r = await E('document.querySelectorAll(".wlp-tab").length'); ok('More shows all twelve tabs', r == 13, r);
 await E('[...document.querySelectorAll(".wlp-tab")].find(x => /Trophy Room/.test(x.textContent)).click()'); await W(400); await E('document.querySelector(".wlp-more").click()'); await W(300); r = await E('[...document.querySelectorAll(".wlp-tab")].map(x => x.textContent).join("|")'); ok('with More closed, the open tab (Trophy Room) still shows', /Trophy Room/.test(r), r);
 await E('[...document.querySelectorAll(".wlp-tab")].find(x => /Prizes/.test(x.textContent)).click()'); await W(400); await E('document.querySelector(".wlp-filt").click()'); await W(300); r = await E('document.querySelectorAll(".wlp-chip").length'); ok('Filters opens the theme and rarity buttons', r > 20, r);
 const before = await E(app + '.P.tickets'); await E('(()=>{ const c = [...document.querySelectorAll("button")].find(x => /^\\s*35\\b/.test(x.textContent)); if (c) c.click(); })()'); await W(500); ok('buying a prize still works', (await E(app + '.P.tickets')) < before);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
