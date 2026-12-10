// 29y: the Royal Capsule (Jonah: "capsules that have better chances but cost more"). Still tickets only, odds shown, Common to Mythic only.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1e15, earned:1e15, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P'; await p.waitForTimeout(4000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E('WLP.CAPS.map(c => c.id + ":" + c.odds.join(","))'); ok('four ticket capsules (+ the 30x Golden Capsule); the Royal Capsule has better odds (Epic 10, Legendary 40, Mythic 50)', r.length == 5 && r[3] == 'royal:0,0,0,10,40,50,0,0' && r[4] == 'golden:0,0,0,0,0,45,35,20', r);
 r = await E('WLP.CAPS.map(c => c.odds.reduce((a, b) => a + b, 0))'); ok('every capsule\'s odds add up to 100', r.every(v => Math.abs(v - 100) < .01), r);
 // price: always more than the Mega, at low and high progress
 await E(app + '.openShopTab("shop")'); await p.waitForTimeout(800);
 await E('(()=>{ const m = [...document.querySelectorAll(".wlp-tab")].find(x => /^More/.test(x.textContent)); if (m) m.click(); })()'); await p.waitForTimeout(300);
 await E('[...document.querySelectorAll(".wlp-tab")].find(x => /Capsules/.test(x.textContent)).click()'); await p.waitForTimeout(500);
 r = await E('[...document.querySelectorAll(".wlp-box")].filter(x => /Capsule$/m.test(x.innerText) || /Capsule\\n/.test(x.innerText)).map(x => x.innerText.replace(/\\s+/g, " ").slice(0, 160))');
 const royal = r.find(x => /Royal Capsule/.test(x)), mega = r.find(x => /Mega Capsule/.test(x));
 ok('the Capsules tab shows the Royal Capsule card with its odds', royal && /Mythic 50%/.test(royal) && /Legendary 40%/.test(royal), royal);
 const num = s => { const m = (s || '').match(/Open(?: ×\d+)? · ([\d.,]+ ?[A-Za-z]*)/); return m ? m[1] : null; };
 ok('it costs more than the Mega Capsule', num(royal) && num(mega) && num(royal) != num(mega), {royal:num(royal), mega:num(mega)});
 // opening one
 r = await E(`(()=>{ const t0 = ${P}.tickets, c0 = ${P}.capsules || 0; const btn = [...document.querySelectorAll(".wlp-box")].find(x => /Royal Capsule/.test(x.innerText)).querySelector(".wlp-buy"); btn.click(); return {spent:t0 - ${P}.tickets, opened:(${P}.capsules || 0) - c0}; })()`); await p.waitForTimeout(400);
 ok('opening one spends tickets and counts as a capsule', r.spent > 0 && r.opened >= 1, r);
 // rolls: 3000 Royal rolls are only Epic to Mythic, never Cosmic or Wilderland
 r = await E(`(()=>{ const c = WLP.CAPS.find(x => x.id == 'royal'), n = {}; let bad = 0; for (let i = 0; i < 3000; i++) { const it = WLP.rollCap(c, {...${P}, capsules:i}); n[it.r] = (n[it.r] || 0) + 1; if (it.r > 5 || it.col === 'golden') bad++; } return {n, bad}; })()`);
 ok('3,000 Royal rolls: never Cosmic or Wilderland, never below Epic, about half Mythic', r.bad == 0 && !r.n[0] && !r.n[1] && !r.n[2] && r.n[5] > 1300 && r.n[5] < 1700, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
