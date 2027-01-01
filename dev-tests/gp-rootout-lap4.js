// Games Polish, lap 4: Root Out the Corruption (45u). Medals for the tallest tower and the best Field Check round (read from the records, no new field),
// the Crown base, the Medals page of the card, the next-medal pill and the perfect dots in a tower, old records, the save after a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rootout, g = h.gp(), SP = window.Arcade.ROOT_SPECIES, NAT = SP.findIndex(s => !s.inv), INV = SP.findIndex(s => s.inv); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent) && !q.dataset.gp); if (x) { x.click(); return true; } return false; }); if (!hasRes) break; await q.waitForTimeout(400); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('rootout')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ro-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ro-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ro-ok]').getBoundingClientRect(), a = document.activeElement, tm = c.querySelector('[data-gp=ro-tmed]'), qm = c.querySelector('[data-gp=ro-qmed]'), cr = c.querySelector('[data-sk=crown]'), bh = c.querySelector('[data-gp=ro-baseh]');
   const got = e => e ? e.dataset.medal + ':' + [...e.children].map(x => x.dataset.got).join('') : null, inside = e => { const x = e.getBoundingClientRect(); return x.left >= r.left - 1 && x.right <= r.right + 1 && x.bottom <= r.bottom + 1; };
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.bottom <= r.bottom + 1, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), tm:got(tm), qm:got(qm), crown:cr ? cr.dataset.open + cr.textContent : null, crIn:cr ? inside(cr) : null, medIn:tm && qm ? inside(tm) && inside(qm) : null,
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), baseh:bh ? bh.textContent : null, live:c.querySelectorAll('[data-live]').length,
     foc:a && c.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.gp || (a.dataset.sk ? 'sk-' + a.dataset.sk : a.dataset.sp ? 'sp' : '?')) : null, ring:a && c.contains(a) ? /solid/.test(a.style.outline) : false}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ro-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['rootout'] || null)`);
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-root-rec'));
 const tix = (q, a) => q.evaluate(`[${a}.P.tickets, ${a}.P.earned, (${a}.P.hi||{}).rootout || 0, JSON.stringify(${a}.P.stats||{})]`).then(v => v.join('|'));
 const pic = async (q, B, n) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 const ans = (HH, right) => HH('const k = h.gp(); if (k.qs == "shown") { h.set({qT:0}); h.next(); } const k2 = h.gp(); const s = k2.qList[k2.qi]; h.pick(' + (right ? 's.inv ? 1 : 0' : 's.inv ? 0 : 1') + '); return s.n');
 const plant = async n => { for (let i = 0; i < n; i++) { await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + 6}); h.land(); return 1'); await p.waitForTimeout(90); } };
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf("A.register('rootout'"));
 ok('no emoji or symbol characters in the Root Out code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // ---- records from before this build: silver by the old tallest tower, bronze by the old best round ----
 const OLD = JSON.stringify({g:6, bh:20, bs:900, qb:9, qg:2, pk:'log', seen:{}, miss:{}});
 await p.evaluate(v => localStorage.setItem('wl-root-rec', v), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten', (await lsRaw(p)) == OLD && r.rec.bh == 20 && r.rec.qb == 9 && r.skin == 'log' && !r.recBad, r.rec);
 ok('old records already hold medals: silver for the tower, bronze for Field Check, no Crown', r.medT == 2 && r.medQ == 1 && !r.crown && r.TMED.join() == '8,18,32' && r.QMED.join() == '8,10,12', [r.medT, r.medQ]);
 ok('the start screen names the medal and the next one', r.view[1].includes('Silver medal. Gold at height 32.') && r.view[2] == 2 && r.view[1].length == 4, r.view);
 await pic(p, B, 1);
 // ---- the Medals page ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H opens the card on the tower page: three tabs, five bases as before, it still fits', r && r.tabs == '100' && r.sks == 'soil1,log1,stone0,gold0,book0' && r.baseh == 'Your base (a taller tallest tower earns more)' && r.sh <= r.ch + 1 && r.okVis, r);
 for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); if ((await card(p)).foc == 'tab2') break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('Tab and Enter reach the Medals page; the ring stays on its tab', r && r.tabs == '001' && r.foc == 'tab2' && r.ring, r);
 ok('the page shows both medal rows with the earned ones lit, fits, and has no symbol characters', r.tm == '2:110' && r.qm == '1:100' && r.medIn && r.sh <= r.ch + 1 && r.okVis && !r.emoji && /Height 8/.test(r.txt) && /Height 32/.test(r.txt) && /12 of 12/.test(r.txt) && /five earn a weed puller/.test(r.txt), r);
 ok('the Crown base is shut and Tab skips it', r.crown == '0Needs both golds' && r.crIn && r.live == 4, r);
 await pic(p, B, 2);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card', !(await hasCard(p)));
 // ---- a tower: the pill, the dots, a medal in play ----
 const tix0 = await tix(p, app);
 await H('h.set({rec:{bh:6, pk:"soil"}}); return 1'); r = await H('return g'); ok('with a tallest tower of 6 there is no medal yet', r.medT == 0 && r.medLineT == 'Next: Bronze medal at height 8.', r.medLineT);
 await p.keyboard.press(' '); await p.waitForTimeout(200); await plant(6); r = await H('return g');
 ok('six plants: height 6, no medal, no banner about one', r.H == 6 && r.medT == 0 && r.newMed == 0 && !(r.banner && /MEDAL/.test(r.banner[0])), r.banner);
 await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x}); h.land(); return 1'); await p.waitForTimeout(90);
 await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x}); h.land(); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('height 8 earns the bronze medal with a banner; two perfect drops are counted', r.H == 8 && r.medT == 1 && r.newMed == 1 && r.banner && r.banner[0] == 'BRONZE MEDAL' && r.banner[1] == 'Silver at height 18' && r.perfects == 2 && r.rec.bh == 8, r);
 await pic(p, B, 3);
 const px = await p.evaluate(() => { const c = document.querySelector('[data-gp=ro-wrap] canvas'), k = c.width/480, q = c.getContext('2d'), a = (x, y) => [...q.getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data].slice(0, 3); return {d1:a(480-58, 420-25), d3:a(480-58+21, 420-25), med:a(60, 420-21.5)}; });
 ok('the perfect dots are drawn (the first is gold, the third is not) and the next medal is the silver one', px.d1[0] > 200 && px.d1[2] < 120 && !(px.d3[0] > 200 && px.d3[2] < 120) && Math.abs(px.med[0] - px.med[2]) < 30 && px.med[0] > 150, px);
 ok('the game was scored as before (six plants at level 1: 60; two perfect drops at level 2: 2 x 45)', r.score == 150, r.score);
 await H('h.set({rec:{bh:17}}); return 1'); await plant(10); r = await H('return g');
 ok('height 18 earns silver', r.H == 18 && r.medT == 2 && r.newMed == 2 && r.rec.bh == 18, [r.H, r.medT, r.banner]);
 // ---- save, reload ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = JSON.parse(await saved(p, app));
 ok('the save has the old fields only', sv && sv.layers.length == 19 && sv.perfects == 2 && Object.keys(sv).sort().join() == 'boss,health,layers,perfects,pulls,rooted,score,seeds,seen', sv && Object.keys(sv));
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(700); r = await H('return g');
 ok('after a reload the tower, the perfect count and the medal are back', r.state == 'ready' && r.view[0][0] == 'SAVED TOWER' && r.H == 18 && r.perfects == 2 && r.medT == 2 && r.rec.bh == 18 && r.view[2] == null, r.view);
 const keys = Object.keys(JSON.parse(await lsRaw(p))).filter(k => k != 'pr').sort().join(); ok('the record file gained no field (but lap 6\'s best perfect run)', keys == 'bh,bs,g,miss,p,pk,qb,qg,seen', keys);
 // ---- the end screen ----
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({health:1}); return 1'); await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + 400}); h.land(); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the end screen names the medal and the next one and stays above the buttons', r.state == 'dead' && r.view[1].includes('Silver medal. Gold at height 32.') && r.view[2] == 2 && 188 + (r.view[1].length - 1) * (r.view[1].length > 5 ? 20 : 23) <= r.HB.y - 6, r.view);
 await pic(p, B, 4);
 // ---- Field Check: gold there, then the Crown from the tower ----
 await H('h.set({overT:0, rec:{bh:31}}); return 1'); ok('into Field Check', (await H('return h.swap("q")')) === true);
 r = await H('return g'); ok('its start screen names its medal', r.view[1].includes('Bronze medal. Silver at 10 of 12 right.') && r.view[2] == 1, r.view);
 const tix1 = await tix(p, app);
 await p.keyboard.press(' '); await p.waitForTimeout(150); for (let i = 0; i < 12; i++) await ans(H, true); await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('12 of 12: gold, the Field Notebook as before, no Crown yet', r.qs == 'done' && r.medQ == 3 && r.qMed == 3 && r.view[1].includes('New: Gold medal!') && r.view[1].includes('New base earned: Field Notebook') && r.skin == 'book' && !r.crown, r.view);
 await pic(p, B, 5);
 ok('Field Check paid nothing', (await tix(p, app)) == tix1, [tix1]);
 await H('h.set({overT:0}); return 1'); ok('back to the tower', (await H('return h.swap("c")')) === true);
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('const L = [g.layers[0]]; for (let i = 0; i < 31; i++) L.push({x:g.layers[0].x, w:g.layers[0].w, sp:NAT, inf:0}); h.set({layers:L}); return 1'); await plant(1); await p.waitForTimeout(150); r = await H('return g');
 ok('height 32 with the Field Check gold: gold medal, the Crown base is earned and put on', r.H == 32 && r.medT == 3 && r.crown && r.skin == 'crown' && r.newSk == 'Crown' && r.banner && r.banner[0] == 'GOLD MEDAL' && /Crown/.test(r.banner[1]), r);
 await p.waitForTimeout(400); await pic(p, B, 6);
 await H('h.set({health:1}); return 1'); await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + 400}); h.land(); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the end screen with a new medal and a new base still fits above the buttons', r.view[1].some(x => /^New: Gold medal!/.test(x)) && r.view[1].includes('New base earned: Crown') && r.view[1].length == 6 && 188 + 5*20 <= r.HB.y - 6, r.view);
 await pic(p, B, 7);
 await H('h.set({overT:0}); return 1'); await H('h.help(2); return 1'); await p.waitForTimeout(250); r = await card(p);
 ok('the Medals page: all six lit, the Crown is on and can be reached', r.tm == '3:111' && r.qm == '3:111' && r.crown == '1Crown: on' && r.live == 6 && r.sh <= r.ch + 1 && r.okVis && r.crIn, r);
 await pic(p, B, 8);
 await H('h.help(0); return 1'); await p.evaluate(() => document.querySelector('[data-tab="0"]').click()); await p.waitForTimeout(250); r = await card(p);
 ok('the tower page says where the Crown is; the five bases are all open and it fits', r.tabs == '100' && /Crown/.test(r.baseh) && r.sks == 'soil1,log1,stone1,gold0,book1' && r.sh <= r.ch + 1 && r.okVis, r);
 await p.evaluate(() => document.querySelector('[data-sk=log]').click()); await p.waitForTimeout(200); ok('another base can still be picked', (await H('return g.skin')) == 'log');
 await p.evaluate(() => document.querySelector('[data-tab="2"]').click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-sk=crown]').click()); await p.waitForTimeout(200);
 ok('and the Crown picked again on the Medals page', (await H('return g.skin')) == 'crown' && (await card(p)).crown == '1Crown: on');
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await H('return g.state')));
 await p.keyboard.press(' '); await p.waitForTimeout(400); await pic(p, B, 9); r = await H('return g'); ok('a new tower starts on the Crown base, with no next-medal pill left to earn', r.state == 'play' && r.skin == 'crown' && r.medT == 3 && r.newMed == 0, r.skin);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-root-rec', JSON.stringify({g:5, bh:33, qb:10, seen:{}})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: the game fits; gold for the tower and silver for Field Check from the records', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.medT == 3 && r.medQ == 2 && r.view[1].includes('Gold medal held.'), {B, v:r.view});
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300);
 { const t = await q.evaluate(() => { const e = document.querySelector('[data-tab="2"]').getBoundingClientRect(); return [e.left + e.width/2, e.top + e.height/2]; }); await q.touchscreen.tap(t[0], t[1]); await q.waitForTimeout(300); }
 r = await card(q); ok('phone: a tap on the Medals tab opens the page and it fits', r && r.tabs == '001' && r.tm == '3:111' && r.qm == '2:110' && r.medIn && r.crIn && r.sh <= r.ch + 1 && r.okVis && !/Tab walks|H opens/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
