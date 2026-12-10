// 30x (Jonah, Dec 10): a Golden Capsule paid with Golden Stars that can roll Mythic, Cosmic and Wilderland prizes. Ticket capsules still never do.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1e15, earned:1e15, founderChk:1, rebirths:2, autoRb:false, stars:100, starsSpent:0}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P'; await p.waitForTimeout(4000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E('(()=>{ const c = WLP.CAPS.find(x => x.gold), n = {}; for (let i = 0; i < 3000; i++) { const it = WLP.rollGold(c); n[it.r] = (n[it.r]||0) + 1; if (it.col == "golden" || it.repeat) n.bad = 1; } return n; })()');
 ok('the Golden Capsule rolls only Mythic, Cosmic and Wilderland (about 45 / 35 / 20 %), never the Golden Hall or the Monument', !r.bad && Object.keys(r).every(k => ['5','6','7'].includes(k)) && Math.abs(r[5]/3000 - .45) < .05 && Math.abs(r[6]/3000 - .35) < .05 && Math.abs(r[7]/3000 - .2) < .04, r);
 r = await E('(()=>{ const n = {}; WLP.CAPS.filter(c => !c.gold).forEach(c => { for (let i = 0; i < 600; i++) { const it = WLP.rollCap(c, ' + P + '); n[it.r] = (n[it.r]||0) + 1; } }); return n; })()');
 ok('ticket capsules still never give Cosmic or Wilderland', !r[6] && !r[7], r);
 await E(app + '.openShopTab("shop")'); await p.waitForTimeout(800);
 await E('(()=>{ const m = [...document.querySelectorAll(".wlp-tab")].find(x => /^More/.test(x.textContent)); if (m) m.click(); })()'); await p.waitForTimeout(300);
 await E('[...document.querySelectorAll(".wlp-tab")].find(x => /Capsules/.test(x.textContent)).click()'); await p.waitForTimeout(500);
 const t0 = await E(P + '.tickets'); await E('document.querySelector(".wlp-goldcap").click()'); await p.waitForTimeout(600);
 r = await E('({spent:' + P + '.starsSpent, t:' + P + '.tickets, n:' + P + '.goldCaps, prizes:Object.keys(' + P + '.prizes||{}).length})');
 ok('opening one costs 40 Golden Stars and no tickets, and gives a prize', r.spent == 40 && r.t >= t0 && r.n == 1 && r.prizes >= 1, r);
 await E('document.querySelectorAll(".wlp-reveal, .wlp-ov").forEach(e=>e.remove())'); await E('document.querySelector(".wlp-goldcap") && document.querySelector(".wlp-goldcap").click()'); await p.waitForTimeout(500);
 await E('document.querySelectorAll(".wlp-reveal, .wlp-ov").forEach(e=>e.remove())'); r = await E('({spent:' + P + '.starsSpent, dis:document.querySelector(".wlp-goldcap") && document.querySelector(".wlp-goldcap").disabled})');
 ok('with 20 stars left the button is off and nothing more is taken', r.spent == 80 && r.dis === true, r);
 await E('WLP._openGold && WLP._openGold()'); r = await E(P + '.starsSpent'); ok('a third one cannot be bought (20 stars left)', r == 80, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
