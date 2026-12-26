// Games Polish, lap 2: Root Out the Corruption (42a). Pause (Enter, the round button, leaving the window), Field Check (a practice mode:
// no score, no tickets, own records, never a save), the mode button and its lock, the two-page card, the Field Notebook base, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rootout, g = h.gp(), SP = window.Arcade.ROOT_SPECIES, NAT = SP.findIndex(s => !s.inv), INV = SP.findIndex(s => s.inv); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent) && !q.dataset.gp); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('rootout')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ro-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ro-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ro-ok]').getBoundingClientRect(), go = c.querySelector('[data-gp=ro-qgo]'), lk = c.querySelector('[data-gp=ro-qlock]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.bottom <= r.bottom + 1, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), go:go ? go.dataset.open + go.textContent : null, lock:lk ? lk.textContent : null,
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), qrec:[...c.querySelectorAll('[data-qrec]')].map(e => e.textContent).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ro-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['rootout'] || null)`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-root-rec') || '{}'));
 const tix = (q, a) => q.evaluate(`[${a}.P.tickets, ${a}.P.earned, (${a}.P.hi||{}).rootout || 0, JSON.stringify(${a}.P.stats||{})]`).then(v => v.join('|'));
 const pic = async (q, B, n) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 const plant = async (HH, sp, dx) => { await HH('const tp = g.layers[g.layers.length-1]; h.set({sp:'+sp+', x:tp.x+('+(dx||0)+')}); h.land(); return 1'); await p.waitForTimeout(120); };
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf("A.register('rootout'"));
 ok('no emoji or symbol characters in the Root Out code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('start screen: the tower, the Field Check button is there and locked', r.state == 'ready' && r.mode == 'c' && r.showMB && !r.qOpen && !r.paused, r);
 await pic(p, B, 1);
 ok('a locked Field Check cannot be opened', (await H('return h.swap("q")')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(250); r = await card(p);
 ok('the locked button opens the Field Check page, which says how to open it', r && r.tabs == '010' && /Locked\. Field Check opens after 2 tower games: 0 of 2 played/.test(r.lock) && r.go == '0Play Field Check' && r.qrec == '0 of 12,0,0' && /no score and no tickets/.test(r.txt) && !r.emoji, r);
 ok('the Field Check page fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 await pic(p, B, 2);
 await p.click('[data-gp=ro-qgo]', {force:true}); await p.waitForTimeout(150); ok('the locked Play button does nothing', (await hasCard(p)) && (await H('return g.mode')) == 'c');
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); r = await card(p);
 ok('the first tab is the old card, with a Pause line and five bases', r && r.tabs == '100' && /Pause\. Press Enter or the round button/.test(r.txt) && r.sks == 'soil1,log0,stone0,gold0,book0' && r.sh <= r.ch + 1 && r.okVis && !r.emoji, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await H('return g.state')));
 // ---- pause ----
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space starts the tower', r.state == 'play' && !r.paused && !r.showMB, r);
 const tix0 = await tix(p, app);
 await H('h.set({speed:60}); return 1'); await p.waitForTimeout(400);
 await p.keyboard.press('Enter'); await p.waitForTimeout(60); r = await H('return g');
 ok('Enter pauses: a PAUSED screen with height, score and health, the button says Go on', r.paused && r.state == 'play' && r.view[0][0] == 'PAUSED' && /Height 0/.test(r.view[1][0]) && /health left/.test(r.view[1][1]) && /^Go on/.test(r.btns[0]), r);
 await p.keyboard.press(' '); await p.waitForTimeout(40); ok('a press in the first 0.35 s does not go on', (await H('return g.paused')) === true);
 const x1 = (await H('return g.cur.x')); await p.waitForTimeout(600); const x2 = (await H('return g.cur.x'));
 ok('nothing moves in a pause', x1 === x2, [x1, x2]);
 await pic(p, B, 3);
 await p.keyboard.press('r'); await p.keyboard.press('w'); await p.waitForTimeout(80); r = await H('return g'); ok('Root out and the weed puller do nothing in a pause', r.paused && r.rooted == 0 && r.health >= 1 && r.pulls == 1 && r.H == 0, r);
 r = await H('return h.snapNow()'); ok('a paused tower is a save like a running one', r && r.layers.length == 1 && r.health > 0, r);
 r = await H('return g'); await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); ok('the card opens in a pause', (await hasCard(p)) && (await H('return g.paused')));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter closes the card, the game stays paused', !(await hasCard(p)) && (await H('return g.paused')));
 await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g');
 ok('Space goes on, the block slides in again from the side and nothing was dropped', !r.paused && r.state == 'play' && !r.cur.fall && r.H == 0 && (r.cur.x <= -r.cur.w + 40 || r.cur.x >= 440) && /^Plant/.test(r.btns[0]), r);
 await p.mouse.click(...at(B, r.PB.x, r.PB.y)); await p.waitForTimeout(80); r = await H('return g'); ok('the round button pauses (and does not drop the block)', r.paused && !r.cur.fall && r.H == 0, r);
 await H('h.set({padT:0}); return 1'); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(80); ok('a click on the board goes on', (await H('return g.paused')) === false && (await H('return g.H')) == 0);
 await H('h.blur(); return 1'); await p.waitForTimeout(60); ok('leaving the window pauses', (await H('return g.paused')) === true);
 await H('h.set({padT:0}); return 1'); await p.keyboard.press('Enter'); await p.waitForTimeout(80); ok('Enter goes on', (await H('return g.paused')) === false);
 // the HEIGHT banner (it said LEVEL every 10 layers while the level goes up every 8)
 for (let i = 0; i < 10; i++) await plant(H, 'NAT', 0);
 r = await H('return g'); ok('ten layers: the banner names the height, +1 weed puller as before', r.H == 10 && r.banner && r.banner[0] == 'HEIGHT 10' && /weed puller/.test(r.banner[1]) && r.level == 2, r);
 ok('Field Check cannot be opened during a tower game', (await H('return h.swap("q")')) === false && (await H('return g.mode')) == 'c');
 // end game 1 and game 2 (miss the tower until the health is gone)
 const lose = async () => { for (let i = 0; i < 8 && (await H('return g.state')) == 'play'; i++) { await H('h.set({x:-400, speed:0}); h.land(); return 1'); await p.waitForTimeout(120); } };
 await lose(); r = await H('return g'); ok('game 1 over, Field Check still locked (1 of 2)', r.state == 'dead' && r.rec.g == 1 && !r.qOpen && r.showMB, r);
 await pic(p, B, 4);
 await H('h.set({overT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150); await lose(); r = await H('return g');
 ok('game 2 over: Field Check is open', r.state == 'dead' && r.rec.g == 2 && r.qOpen && r.showMB, r);
 ok('not in the 0.7 s of the end screen', (await H('return h.swap("q")')) === false);
 await H('h.set({overT:0}); return 1'); await p.waitForTimeout(60);
 const tix1 = await tix(p, app), rec1 = await lsRec(p), sv1 = await saved(p, app);
 await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(200); r = await H('return g');
 ok('the button opens Field Check: its own start screen and buttons', r.mode == 'q' && r.qs == 'ready' && r.view[0][0] == 'FIELD CHECK' && /^Start/.test(r.btns[0]) && /^Invasive/.test(r.btns[1]) && r.btns[2] == '12 names' && r.state == 'dead' && /Practice for the tower/.test(r.factTxt), r);
 await pic(p, B, 5);
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g');
 const nInv = r.qList.filter(x => x.inv).length;
 ok('Space starts a round: 12 different names, 4 to 8 of them invasive', r.qs == 'ask' && r.qList.length == 12 && new Set(r.qList.map(x => x.i)).size == 12 && nInv >= 4 && nInv <= 8 && /^Native/.test(r.btns[0]) && r.btns[2] == '1 of 12', r);
 await pic(p, B, 6);
 ok('Field Check is never a save', (await H('return h.snapNow()')) === null);
 // name 1: right, by key
 await p.keyboard.press(r.qList[0].inv ? 'r' : ' '); await p.waitForTimeout(120); r = await H('return g');
 ok('a right answer by key: counted, the fact is shown, the button says Next', r.qs == 'shown' && r.qRight == 1 && r.qMarks.join() == '1' && r.qAns.ok && /Right/.test(r.factTxt) && r.factTxt.includes(r.qList[0].n) && /^Next/.test(r.btns[0]), r);
 await pic(p, B, 7);
 await p.keyboard.press(' '); await p.waitForTimeout(40); ok('a second press in the first 0.35 s does not skip the fact', (await H('return g.qs')) == 'shown');
 await p.waitForTimeout(450); await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('Space goes to the next name', r.qs == 'ask' && r.qi == 1 && r.btns[2] == '2 of 12', r);
 // name 2: wrong, by click on the big answer
 { const wrong = r.qList[1].inv ? r.QA : r.QB; await p.mouse.click(...at(B, wrong.x + wrong.w/2, wrong.y + wrong.h/2)); await p.waitForTimeout(120); r = await H('return g'); }
 ok('a wrong answer by click: not counted, nothing lost, the fact is shown', r.qs == 'shown' && r.qRight == 1 && r.qMarks.join() == '1,0' && !r.qAns.ok && /Not this time/.test(r.factTxt) && r.health <= 0, r);
 await pic(p, B, 8);
 await H('h.set({qT:0}); return 1'); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(100); r = await H('return g'); ok('a click goes to the next name', r.qs == 'ask' && r.qi == 2, r);
 await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(100); ok('a click beside the two answers picks nothing', (await H('return g.qs')) == 'ask' && (await H('return g.qMarks.length')) == 2);
 ok('the card and the way back are shut during a round', (await H('h.help(1); return 1')) && !(await hasCard(p)) && (await H('return h.swap("c")')) === false);
 // name 3 by the buttons under the board, the rest right
 r = await H('return g'); await p.click(r.qList[2].inv ? '[data-gp=ro-root]' : '[data-gp=ro-plant]'); await p.waitForTimeout(120); r = await H('return g');
 ok('the Native and Invasive buttons under the board answer too', r.qs == 'shown' && r.qRight == 2, r);
 for (let i = 3; i < 12; i++) { await H('h.set({qT:0}); h.next(); const k = h.gp(); h.pick(k.qList[k.qi].inv ? 1 : 0); return 1'); await p.waitForTimeout(40); }
 r = await H('return g'); ok('the last name says Finish', r.qi == 11 && r.qs == 'shown' && r.qRight == 11 && /^Finish/.test(r.btns[0]), r);
 await H('h.set({qT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); let rec = await lsRec(p);
 ok('the round ends: 11 of 12, records kept, no base yet', r.qs == 'done' && r.view[0][0] == 'FIELD CHECK DONE' && r.view[1][0] == 'You knew 11 of 12' && rec.qb == 11 && rec.qg == 1 && !rec.qp && r.skin != 'book' && r.showMB, r);
 await pic(p, B, 9);
 ok('Field Check paid nothing: tickets, earnings, the high score and every stat are as they were', (await tix(p, app)) == tix1, [tix1, await tix(p, app)]);
 ok('the tower records did not move', ['bh','bs','r','k','g','p'].every(k => rec[k] === rec1[k]), [rec, rec1]);
 ok('the saved slot did not move', (await saved(p, app)) == sv1);
 // a perfect round earns the Field Notebook
 await H('h.set({overT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(120);
 for (let i = 0; i < 12; i++) { await H('const k = h.gp(); if (k.qs == "shown") { h.set({qT:0}); h.next(); } const k2 = h.gp(); h.pick(k2.qList[k2.qi].inv ? 1 : 0); return 1'); await p.waitForTimeout(30); }
 await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(120); r = await H('return g'); rec = await lsRec(p);
 ok('12 of 12: ALL 12 RIGHT, the Field Notebook base is earned and put on', r.qs == 'done' && r.view[0][0] == 'ALL 12 RIGHT' && rec.qb == 12 && rec.qg == 2 && rec.qp == 1 && rec.pk == 'book' && r.skin == 'book' && r.view[1].includes('New base earned: Field Notebook'), r);
 // a worse round does not lower the best
 await H('h.set({overT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(120);
 for (let i = 0; i < 12; i++) { await H('const k = h.gp(); if (k.qs == "shown") { h.set({qT:0}); h.next(); } const k2 = h.gp(); h.pick(k2.qList[k2.qi].inv ? 0 : 1); return 1'); await p.waitForTimeout(30); }
 await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(120); rec = await lsRec(p); r = await H('return g');
 ok('a round with nothing right does not lower the best', r.qRight == 0 && rec.qb == 12 && rec.qg == 3 && rec.qp == 1 && r.skin == 'book', rec);
 await H('h.set({overT:0}); return 1'); await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); r = await card(p);
 ok('the card in Field Check opens on its page: records and the way back', r && r.tabs == '010' && r.qrec == '12 of 12,3,1' && r.go == '1Back to the tower' && r.sh <= r.ch + 1, r);
 await pic(p, B, 10);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); r = await card(p); ok('the bases: the Field Notebook is open and on, the card still fits', r && r.sks == 'soil1,log0,stone0,gold0,book1' && r.sh <= r.ch + 1 && r.okVis, r);
 await pic(p, B, 11);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); await p.click('[data-gp=ro-qgo]'); await p.waitForTimeout(200); r = await H('return g');
 ok('Back to the tower: the tower end screen is back', r.mode == 'c' && r.state == 'dead' && !(await hasCard(p)) && /^Play again/.test(r.btns[0]) && /^Root out/.test(r.btns[1]) && /^Weed puller/.test(r.btns[2]), r);
 await p.keyboard.press(' '); await p.waitForTimeout(200); await plant(H, 'NAT', 0); r = await H('return g');
 ok('a tower game after it plays as before, on the Field Notebook base', r.state == 'play' && r.H == 1 && r.score > 0 && r.skin == 'book', r);
 await pic(p, B, 12);
 // close in a pause, reload, the tower comes back
 await p.keyboard.press('Enter'); await p.waitForTimeout(80); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = JSON.parse(await saved(p, app));
 ok('closing in a pause saves the tower', sv && sv.layers.length == 2 && sv.score == r.score, sv);
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(700); r = await H('return g');
 ok('after a reload the tower, the records and the base are back, not paused', r.state == 'ready' && r.view[0][0] == 'SAVED TOWER' && r.H == 1 && !r.paused && r.rec.qb == 12 && r.skin == 'book' && r.mode == 'c', r);
 ok('a waiting saved tower hides the Field Check button and blocks the switch', !r.showMB && (await H('return h.swap("q")')) === false);
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); await p.click('[data-tab="1"]'); await p.waitForTimeout(200); r = await card(p);
 ok('its page says to finish the tower first', r && r.go == '0Play Field Check' && /Finish the tower you have going first/.test(r.lock), r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-root-rec', JSON.stringify({g:5, bh:8, seen:{}})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: records from before this build load, Field Check is open, the game fits', r.rec.g == 5 && r.rec.bh == 8 && r.qOpen && r.showMB && B.x >= -1 && B.x + B.w <= B.iw + 1, {B, rec:r.rec});
 await q.touchscreen.tap(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a tap on the button opens Field Check, the buttons name no keys', r.mode == 'q' && r.btns.join() == 'Start,Invasive,12 names', r);
 await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap starts the round', r.qs == 'ask', r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 { const right = r.qList[0].inv ? r.QB : r.QA; await q.touchscreen.tap(...at(B, right.x + right.w/2, right.y + right.h/2)); await q.waitForTimeout(200); r = await HM('return g'); }
 ok('phone: a tap on the right answer counts', r.qs == 'shown' && r.qRight == 1 && r.btns[0] == 'Next', r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.waitForTimeout(450); await q.tap('[data-gp=ro-plant]'); await q.waitForTimeout(150); ok('phone: the Next button goes on', (await HM('return g.qi')) == 1);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
