// Games Polish, lap 3: Root Out the Corruption (44d). Second Look (the names Field Check got wrong are kept and asked again: no score, no tickets,
// own counts), N IN A ROW, the drawn picture in the field guide, the H key, Tab and Enter on the card, records from before this build, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rootout, g = h.gp(), SP = window.Arcade.ROOT_SPECIES, NAT = SP.findIndex(s => !s.inv), INV = SP.findIndex(s => s.inv); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent) && !q.dataset.gp); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('rootout')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ro-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ro-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ro-ok]').getBoundingClientRect(), a = document.activeElement, go = c.querySelector('[data-gp=ro-qgo]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.bottom <= r.bottom + 1, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), go:go ? go.dataset.open + go.textContent : null,
     qrec:[...c.querySelectorAll('[data-qrec]')].map(e => e.textContent).join(), xrec:[...c.querySelectorAll('[data-xrec]')].map(e => e.textContent).join(), live:c.querySelectorAll('[data-live]').length,
     foc:a && c.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.gp || (a.dataset.sk ? 'sk-' + a.dataset.sk : a.dataset.sp ? 'sp' : '?')) : null, ring:a && c.contains(a) ? /solid/.test(a.style.outline) : false, pict:!!c.querySelector('[data-gp=ro-pict]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ro-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['rootout'] || null)`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-root-rec') || '{}'));
 const tix = (q, a) => q.evaluate(`[${a}.P.tickets, ${a}.P.earned, (${a}.P.hi||{}).rootout || 0, JSON.stringify(${a}.P.stats||{})]`).then(v => v.join('|'));
 const pic = async (q, B, n) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 const ans = (HH, right) => HH('const k = h.gp(); if (k.qs == "shown") { h.set({qT:0}); h.next(); } const k2 = h.gp(); const s = k2.qList[k2.qi]; h.pick(' + (right ? 's.inv ? 1 : 0' : 's.inv ? 0 : 1') + '); return s.n');
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf("A.register('rootout'"));
 ok('no emoji or symbol characters in the Root Out code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // records from before this build (no miss list)
 await p.evaluate(() => localStorage.setItem('wl-root-rec', JSON.stringify({g:3, bh:13, bs:400, qb:9, qg:2, pk:'log', seen:{}})));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('records from before this build load unchanged, nothing on the list', r.rec.g == 3 && r.rec.bh == 13 && r.rec.qb == 9 && r.rec.qg == 2 && r.skin == 'log' && r.miss.length == 0 && !r.recBad, r.rec);
 // ---- H, Tab and Enter on the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H opens the card on the tower page; it names H and Tab and still fits', r && r.tabs == '100' && /H opens this card, Tab walks it/.test(r.txt) && r.sh <= r.ch + 1 && r.okVis && !r.emoji && r.foc == null, r);
 await pic(p, B, 1);
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); r = await card(p); ok('Tab rings the first tab', r.foc == 'tab0' && r.ring, r);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); r = await card(p); ok('Shift+Tab goes round to Got it', r.foc == 'ro-ok' && r.ring, r);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(80); r = await card(p); ok('Tab again: the Field Check tab', r.foc == 'tab1' && r.ring, r);
 await pic(p, B, 2);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('Enter presses the ringed tab: the Field Check page, the ring stays on its tab', r && r.tabs == '010' && r.foc == 'tab1' && r.ring, r);
 ok('the page has Second Look and Keys, the old three records and two new ones, and fits', /Second Look\. A name you get wrong goes on a list/.test(r.txt) && /or the L key/.test(r.txt) && /Keys\. H opens and closes this card/.test(r.txt) && r.qrec == '9 of 12,2,0' && r.xrec == '0,0' && r.sh <= r.ch + 1 && r.okVis && !r.emoji, r);
 await pic(p, B, 3);
 await p.mouse.click(B.x + B.w/2, B.y + 150); await p.waitForTimeout(100); r = await card(p); ok('a mouse press on the card turns the ring off, the card stays', r && !r.ring && r.foc == null, r);
 for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); if ((await card(p)).foc == 'ro-qgo') break; }
 r = await card(p); ok('Tab reaches Play Field Check', r.foc == 'ro-qgo' && r.ring && r.go == '1Play Field Check', r);
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('Space presses it: Field Check, no Second Look button with an empty list', !(await hasCard(p)) && r.mode == 'q' && r.qs == 'ready' && !r.showXB, r);
 ok('L does nothing with an empty list', (await p.keyboard.press('l'), await p.waitForTimeout(80), await H('return g.qs')) == 'ready');
 // ---- a round: three in a row, two misses ----
 const tix0 = await tix(p, app), sv0 = await saved(p, app);
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 await ans(H, true); await ans(H, true); r = await H('return g'); ok('two right: no pop yet', r.qRun == 2 && !r.pops.length, r.pops);
 await ans(H, true); await p.waitForTimeout(60); r = await H('return g'); ok('three right: 3 IN A ROW', r.qRun == 3 && r.pops.includes('3 IN A ROW'), r.pops);
 await pic(p, B, 4);
 const m1 = await ans(H, false); r = await H('return g'); ok('a miss ends the row and puts the name on the list', r.qRun == 0 && r.miss.join() == m1 && (await lsRec(p)).miss[m1] == 1, r.miss);
 const m2 = await ans(H, false); for (let i = 5; i < 12; i++) await ans(H, true);
 await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(150); r = await H('return g'); let rec = await lsRec(p);
 ok('the round ends 10 of 12 with two names on the list and a Second Look button', r.qs == 'done' && r.qRight == 10 && r.view[1][0] == 'You knew 10 of 12' && r.miss.length == 2 && r.miss.includes(m1) && r.miss.includes(m2) && r.showXB && rec.qb == 10 && rec.qg == 3, r);
 ok('not in the 0.7 s of the end screen', (await H('return h.xb()')) === false && (await H('return g.qs')) == 'done');
 await pic(p, B, 5);
 // ---- Second Look ----
 await H('h.set({overT:0}); return 1'); await p.mouse.click(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on the button starts Second Look: just the two names', r.qKind == 'x' && r.qs == 'ask' && r.qLen == 2 && r.qList.map(x => x.n).sort().join() == [m1, m2].sort().join() && r.btns[2] == '1 of 2' && /Second Look/.test(r.factTxt) && r.view == null, r);
 await pic(p, B, 6);
 ok('Second Look is never a save', (await H('return h.snapNow()')) === null);
 const first = await ans(H, true); r = await H('return g'); ok('a right answer takes the name off the list', r.miss.length == 1 && !r.miss.includes(first) && r.qRight == 1, r.miss);
 await ans(H, false); r = await H('return g'); ok('a wrong answer leaves it there; the last name says Finish', r.miss.length == 1 && /^Finish/.test(r.btns[0]), r);
 await H('h.set({qT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); rec = await lsRec(p);
 ok('Second Look ends with its own screen and counts; the Field Check records did not move', r.qs == 'done' && r.view[0][0] == 'SECOND LOOK DONE' && r.view[1][0] == 'You knew 1 of 2 this time' && r.view[1][1] == 'Still on your list: 1' && rec.xg == 1 && rec.xr == 1 && rec.qb == 10 && rec.qg == 3 && !rec.qp && r.showXB, {v:r.view, rec});
 await pic(p, B, 7);
 await H('h.set({overT:0}); return 1'); await p.keyboard.press('l'); await p.waitForTimeout(150); r = await H('return g'); ok('L starts Second Look again: one name', r.qKind == 'x' && r.qs == 'ask' && r.qLen == 1, r);
 ok('H does nothing in a round', (await p.keyboard.press('h'), await p.waitForTimeout(100), !(await hasCard(p))));
 await ans(H, true); await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(150); r = await H('return g'); rec = await lsRec(p);
 ok('all put right: the list is empty and the button is gone', r.view[0][0] == 'ALL PUT RIGHT' && r.view[1][1] == 'Your list is empty' && r.miss.length == 0 && !r.showXB && rec.xg == 2 && rec.xr == 2 && Object.keys(rec.miss).length == 0, {v:r.view, rec});
 ok('Field Check and Second Look paid nothing: tickets, earnings, the high score, every stat and the saved slot are as they were', (await tix(p, app)) == tix0 && (await saved(p, app)) == sv0, [tix0, await tix(p, app)]);
 ok('the tower records did not move', rec.g == 3 && rec.bh == 13 && rec.bs == 400 && rec.pk == 'log', rec);
 await H('h.set({overT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space after Second Look starts a normal round of 12', r.qKind == 'n' && r.qLen == 12 && r.qList.length == 12 && r.qs == 'ask', r);
 for (let i = 0; i < 12; i++) await ans(H, i != 4); await H('h.set({qT:0}); h.next(); h.set({overT:0}); return 1'); await p.waitForTimeout(120);
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H in Field Check opens its page: one name on the list, two put right', r && r.tabs == '010' && r.xrec == '1,2' && r.sh <= r.ch + 1, r);
 await pic(p, B, 8);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card', !(await hasCard(p)) && (await H('return g.mode')) == 'q');
 // ---- the field guide picture ----
 ok('back to the tower', (await H('return h.swap("c")')) === true);
 await H('const seen = {}; SP.forEach(s => seen[s.n] = 1); h.set({rec:{seen}}); return 1'); await p.keyboard.press('h'); await p.waitForTimeout(250);
 const fit = await p.evaluate(() => { const c = document.querySelector('[data-gp=ro-card]'), bx = c.querySelector('[data-gp=ro-read]'), bad = []; let n = 0; c.querySelectorAll('[data-sp]').forEach(bt => { bt.click(); n++; if (bx.scrollHeight > bx.clientHeight + 1 || !bx.querySelector('[data-gp=ro-pict]')) bad.push(bt.textContent + ' ' + bx.scrollHeight + '/' + bx.clientHeight); }); return {n, bad}; });
 ok('every one of the 24 field guide entries shows its drawn picture and its whole fact', fit.n == 24 && !fit.bad.length, fit);
 r = await card(p); ok('the tower page still fits with a picture up', r.pict && r.sh <= r.ch + 1 && r.okVis, r);
 await pic(p, B, 9);
 for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); if ((await card(p)).foc == 'sk-soil') break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('Tab and Enter pick a base; the ring stays on it', r && r.foc == 'sk-soil' && r.ring && (await H('return g.skin')) == 'soil', r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await H('return g.state')));
 // ---- the tower plays as before; pause, save, reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x}); h.land(); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a tower game plays as before', r.state == 'play' && r.H == 1 && r.score > 0, r);
 ok('H does nothing in a running tower', (await p.keyboard.press('h'), await p.waitForTimeout(100), !(await hasCard(p))) && (await H('return g.state')) == 'play' && !(await H('return g.paused')));
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); await p.keyboard.press('h'); await p.waitForTimeout(200);
 ok('H opens the card in a pause and closes it again, still paused', (await hasCard(p)) && (await p.keyboard.press('h'), await p.waitForTimeout(150), !(await hasCard(p))) && (await H('return g.paused')));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = JSON.parse(await saved(p, app));
 ok('closing in a pause saves the tower', sv && sv.layers.length == 2 && sv.score == r.score, sv);
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(700); r = await H('return g');
 ok('after a reload the tower, the records, the list and the counts are back', r.state == 'ready' && r.view[0][0] == 'SAVED TOWER' && r.H == 1 && r.rec.qb == 11 && r.rec.xg == 2 && r.rec.xr == 2 && r.miss.length == 1 && r.rec.bh == 13, r.rec);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => { const SP = window.Arcade.ROOT_SPECIES, miss = {}; miss[SP[0].n] = 1; miss[SP[SP.length-1].n] = 1; miss[SP[5].n] = 1; localStorage.setItem('wl-root-rec', JSON.stringify({g:5, bh:8, seen:{}, miss})); });
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: the list loads, the game fits', r.miss.length == 3 && r.qOpen && B.x >= -1 && B.x + B.w <= B.iw + 1, {B, rec:r.rec});
 await q.touchscreen.tap(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: Field Check shows the Second Look button', r.mode == 'q' && r.showXB && r.XB.y + r.XB.h < 418, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a tap on it starts Second Look with the three names', r.qKind == 'x' && r.qs == 'ask' && r.qLen == 3 && r.btns.join() == 'Native,Invasive,1 of 3', r);
 { const right = r.qList[0].inv ? r.QB : r.QA; await q.touchscreen.tap(...at(B, right.x + right.w/2, right.y + right.h/2)); await q.waitForTimeout(200); r = await HM('return g'); }
 ok('phone: a tap on the right answer takes the name off', r.qs == 'shown' && r.qRight == 1 && r.miss.length == 2, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await HM('h.set({qT:0}); h.next(); h.pick(0); h.set({qT:0}); h.next(); h.pick(0); h.set({qT:0}); h.next(); h.set({overT:0}); return 1'); await q.waitForTimeout(150);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the Field Check page names no keys and fits', r && r.tabs == '010' && !/L key|Keys\.|Tab walks/.test(r.txt) && /Second Look button asks/.test(r.txt) && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
