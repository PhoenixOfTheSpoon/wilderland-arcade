// Games Polish, lap 4: Sprout Farm (45y). Bronze, silver and gold medals read from the records players already have (no new field),
// the Medals page of the card (Tab stays inside), the Sunflower look for 5 medal points, the pace ring of your best list on the Greenhouse top line,
// the next medal named when a day or a list starts, and that the day, its save and its records are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.farm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('farm')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fm-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length, a = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     med:[...c.querySelectorAll('[data-med]')].map(e => e.dataset.n).join(), ncrops:c.querySelectorAll('[data-gp=fm-ncrops] > *').length, live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(), foc:a && a.dataset ? a.dataset.live || '' : '', inCard:!!(a && c.contains(a)), ring:a && a.dataset && a.dataset.live ? a.style.outline : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=fm-card]'));
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('farm'"), src.indexOf("A.register('cardbattle'"));
 ok('the Sprout Farm code is plain ASCII', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 // a record from before this build: its bests already earn medals
 const OLD = {g:4, bs:1600, pk:'log', gb:900, gg:2, mb:1300, mg:1, o:5, cp:9, bo:2, bp:140}, KEYS = Object.keys(OLD).sort().join();
 await p.evaluate(o => localStorage.setItem('wl-farm-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c2;
 ok('an old record loads unchanged', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'log', r.rec);
 ok('medals are read from the old bests: bronze day (1,600), silver Greenhouse (90.0 s), bronze Moon Garden (130.0 s) = 4 points', r.med.join() == '1,2,1' && r.medPts == 4 && r.SUN == 5 && r.DMED.join() == '1000,2500,4000' && r.GMED.join() == '150,110,80' && r.MMED.join() == '170,125,90', [r.med, r.medPts]);
 ok('the start screen names the next medal', r.next == 'Next medal: Silver at 2,500 points', r.next);
 await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the card: a third page
 await p.keyboard.press('h'); await p.waitForTimeout(200); c2 = await card(p);
 ok('H opens the card: three tabs, How to play first, and it still fits', c2 && c2.tabs == '1,0,0' && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, c2 && [c2.tabs, c2.sh, c2.ch]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); c2 = await card(p);
 ok('Tab to the Medals tab and Enter turns the page; the ring stays on it', c2 && c2.tabs == '0,0,1' && c2.foc == 't2' && /solid/.test(c2.ring), c2 && [c2.tabs, c2.foc]);
 ok('the Medals page: three rows with 1, 2, 1 medals, the locked Sunflower (4 of 5 points), five night crops', c2.med == '1,2,1' && c2.sks == 'sun0' && /4 of 5 points/.test(c2.txt) && /You have 4 of 9/.test(c2.txt) && c2.ncrops == 5 && /Eggplant/.test(c2.txt) && /Your best: 90.0 s/.test(c2.txt) && /Your best: 1,600/.test(c2.txt) && c2.live == 't0,t1,t2,ok', c2);
 ok('the Medals page fits and is plain text', c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, [c2.sh, c2.ch, c2.wide]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 let inside = true, seen = []; for (let i = 0; i < 9; i++) { await p.keyboard.press(i % 3 == 2 ? 'Shift+Tab' : 'Tab'); c2 = await card(p); seen.push(c2.foc); if (!c2.inCard || !c2.foc) inside = false; }
 ok('Tab and Shift+Tab never leave the card', inside && new Set(seen).size >= 3, seen);
 await p.click('[data-sk="sun"]', {force:true}); await p.waitForTimeout(100); r = await H('return g'); ok('the locked Sunflower cannot be picked', r.skin == 'log' && r.rec.pk == 'log');
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'farm' && (await H('return g.st')) == 'ready');
 // a day: the next medal is named, the medal is handed out the moment the score passes it
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); const P = r.px;
 ok('a day starts and names the next medal', r.st == 'play' && (r.ban + '|' + r.bq.join('|')).includes('NEXT MEDAL: SILVER AT 2,500 POINTS'), [r.ban, r.bq]);
 await H('h.set({hold:true, score:2400, inv:{corn:2}, orders:[{need:{corn:2}, t:40},{need:{pumpkin:2}, t:40}]}); return 1');
 await p.mouse.click(...at(B, 84, 90)); r = await H('return g');
 ok('a sale of 140 takes the day to 2,540: silver medal, said in a banner', r.score == 2540 && r.med[0] == 2 && r.newMed == 'Silver' && (r.ban + '|' + r.bq.join('|')).includes('SILVER MEDAL: 2,500 POINTS'), [r.score, r.med, r.ban, r.bq]);
 ok('that is the fifth medal point: the Sunflower beds open and are put on', r.medPts == 5 && r.skin == 'sun' && r.rec.pk == 'sun' && r.newSk == 'Sunflower', [r.medPts, r.skin]);
 ok('the record gained no field', Object.keys(r.rec).sort().join() == KEYS && r.rec.bs == 2540 && r.rec.gb == 900 && r.rec.mb == 1300, r.rec);
 await H('h.set({plots:[{i:0,c:"tomato",g:.6},{i:1,c:"pumpkin",g:1},{i:5,c:"corn",g:.9}]}); return 1'); await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...P[1])); r = await H('return g'); ok('a pick is 5 points as before', r.score == 2545 && r.pops.includes('+5'), r.score);
 // save and reload in the middle of the day
 await H('h.set({hold:false}); return 1'); await p.waitForTimeout(300); await H('h.set({hold:true}); return 1'); r = await H('return g'); const sv = r.score, tl = r.timeLeft;
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved day is back, with the medal, the Sunflower beds and the record', r.st == 'ready' && r.resumed && r.score == sv && Math.abs(r.timeLeft - tl) < 2 && r.plots[0].c == 'tomato' && r.med.join() == '2,2,1' && r.skin == 'sun' && r.rec.bs == 2545, [r.st, r.resumed, r.score, sv, r.med, r.skin]);
 await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('the saved day goes on and names the gold medal', r.st == 'play' && (r.ban + '|' + r.bq.join('|')).includes('NEXT MEDAL: GOLD AT 4,000 POINTS'), [r.st, r.ban, r.bq]);
 await H('h.set({timeLeft:.04, hold:false}); return 1'); await p.waitForTimeout(600); r = await H('return g');
 ok('the day ends as before: days +1, best day kept', r.st == 'over' && r.rec.g == 5 && r.rec.bs == 2545 && r.newMed == '', [r.st, r.rec]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // the Greenhouse: the pace ring and a gold time
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('a Greenhouse list starts and names its next medal', r.mode == 'r' && r.gv == 0 && r.st == 'play' && (r.ban + '|' + r.bq.join('|')).includes('NEXT MEDAL: GOLD IN 80 SECONDS OR LESS'), [r.mode, r.st, r.ban, r.bq]);
 await H('h.set({hold:true, gT:45, gDone:5}); return 1'); await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const list = async (T) => { await H('h.set({hold:true, gT:'+T+', gDone:9, inv:{corn:2}, orders:[{need:{corn:2}}]}); return 1'); await H('h.act("o", 0); return 1'); return H('return g'); };
 r = await list(70); ok('a list in 70.0 seconds is a gold medal and the best time', r.st == 'over' && r.rec.gb == 700 && r.rec.gg == 3 && r.med[1] == 3 && r.newMed == 'Gold' && r.medPts == 6, [r.st, r.rec, r.med, r.newMed]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('with all three medals no next medal is named', r.st == 'play' && !(r.ban + '|' + r.bq.join('|')).includes('MEDAL'), [r.ban, r.bq]);
 r = await list(200); ok('a slower list keeps the best time and the medal, and hands out none', r.st == 'over' && r.rec.gb == 700 && r.rec.gg == 4 && r.med[1] == 3 && r.newMed == '', [r.rec, r.newMed]);
 ok('still no new field in the record', Object.keys(r.rec).sort().join() == KEYS, Object.keys(r.rec));
 await p.waitForTimeout(900); await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c2 = await card(p);
 ok('the Medals page now shows 2, 3, 1 and the open Sunflower as a stop for Tab', c2 && c2.med == '2,3,1' && c2.sks == 'sun1' && c2.live == 't0,t1,t2,ksun,ok' && /You have 6 of 9/.test(c2.txt) && c2.sh <= c2.ch + 1, c2 && [c2.med, c2.sks, c2.live]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await p.waitForTimeout(600); r = await H('return g');
 ok('after a reload every record, the medals and the look are kept', r.mode == 'c' && r.st == 'ready' && !r.resumed && r.rec.gb == 700 && r.rec.gg == 4 && r.rec.bs == 2545 && r.rec.mb == 1300 && r.rec.g == 5 && r.med.join() == '2,3,1' && r.skin == 'glass', r.rec);   /* the third list put the Glass Frame on, as before */
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone and a new player: no record at all
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await q.waitForTimeout(600); let MBx = await box(q); r = await HM('return g');
 ok('phone: a new player has no medals and the board fits the screen', r.med.join() == '0,0,0' && r.medPts == 0 && r.skin == 'plain' && r.next == 'Next medal: Bronze at 1,000 points' && MBx.x >= -1 && MBx.x + MBx.w <= MBx.iw + 1 && r.touch, [r.med, MBx]);
 await q.touchscreen.tap(...at(MBx, ...mid(r.HB))); await q.waitForTimeout(450); await q.tap('[data-tab="2"]'); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the Medals page fits the width, no medal, nothing earned yet', c2 && c2.tabs == '0,0,1' && c2.l >= -1 && c2.r <= c2.iw + 1 && !c2.wide && c2.med == '0,0,0' && /none yet/.test(c2.txt) && /0 of 5 points/.test(c2.txt) && c2.okVis, c2 && [c2.tabs, c2.l, c2.r, c2.iw, c2.wide, c2.med]);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-gp=fm-ok]'); await q.waitForTimeout(300); ok('phone: Got it closes the card', !(await hasCard(q)));
 await q.touchscreen.tap(...at(MBx, 240, 200)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap starts the day', r.st == 'play');
 await HM('h.set({hold:true, score:990, inv:{carrot:1}, orders:[{need:{carrot:1}, t:40}]}); return 1'); await q.touchscreen.tap(...at(MBx, 84, 90)); r = await HM('return g');
 ok('phone: a tap sells and the first bronze medal is earned (1,030 points)', r.score == 1030 && r.med[0] == 1 && r.newMed == 'Bronze' && r.rec.bs == 1030 && r.skin == 'plain', [r.score, r.med, r.rec]);
 await q.waitForTimeout(300); if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
