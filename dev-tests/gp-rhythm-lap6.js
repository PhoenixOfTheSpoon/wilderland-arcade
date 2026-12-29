// Games Polish, lap 6: Beat Hopper (48p). A paused written song can be left (asked twice, L or the pill), the practice speed for the written
// songs (three quarter speed, nothing recorded, no stars), the count-in tick, the medal points on the start screen,
// old records load unchanged, a full-speed song still records, nothing reaches the arcade, the save is as before.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rhythm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const wn = q => q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play!$/.test(e.textContent.trim())); if (x) x.click(); });
 const open = async (q, a) => { await wn(q); await q.evaluate(a+`.open('rhythm')`); await q.waitForTimeout(1500); await wn(q); await q.waitForTimeout(200); };
 const reopen = async () => { await open(p, app); for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) await W(700); if (await p.evaluate(() => !!(window.Arcade._dbg.rhythm && document.querySelector('[data-gp=bh-wrap]')))) break; await W(400); } };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bh-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const bookCard = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bh-book]'); if (!c) return null; const k = c.firstChild, fe = document.activeElement, cr = k.getBoundingClientRect(), pb = k.querySelector('[data-gp=bh-prac]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), prac:pb ? pb.dataset.on + ':' + pb.textContent : null, plays:[...k.querySelectorAll('[data-bk]')].map(x => x.textContent).join(),
     live:[...k.querySelectorAll('[data-live]')].map(x => x.dataset.fid || (x.dataset.bk != null ? 'bk-' + x.dataset.bk : x.dataset.gp)).join(), foc:c.contains(fe) ? (fe.dataset.fid || (fe.dataset.bk != null ? 'bk-' + fe.dataset.bk : fe.dataset.gp) || '?') : '', kb:[...k.querySelectorAll('[data-kb]')].length,
     inside:[...k.querySelectorAll('button')].every(x => { const r = x.getBoundingClientRect(); return r.left >= cr.left - 1 && r.right <= cr.right + 1; })}; });
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.P.tickets, a.P.earned, (a.P.high||{}).rhythm, (a.P.plays||{}).rhythm]); })()');
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['rhythm'] || null)`);
 const lsRaw = () => p.evaluate(() => localStorage.getItem('wl-rhythm-rec'));
 // an old record file (lap 5 fields): Songs 1 and 2 open with stars, 4 stars in all
 const OLD = JSON.stringify({sg:3, bc:22, bp:9, bt:41, n:200, pn:80, sh:'leaf', sb:{1:{s:2, p:9000}, 2:{s:2, p:8000}, 3:{s:1, p:700}}, bd:6, ht:'straw', hd:11, pd:0});
 await p.evaluate(v => localStorage.setItem('wl-rhythm-rec', v), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged and is not rewritten; practice is off', (await lsRaw()) === OLD && r.rec.bc == 22 && r.stars == 5 && r.slow === false && r.bkSlow === false && r.SLOWK == .75 && r.mpts == 1, r.rec);
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip:clip(B)});
 const sh0 = await shell();
 // the Song Book: the Practice button
 await p.keyboard.press('b'); await W(250); c = await bookCard(p);
 ok('the Song Book fits and has the Practice button (off) before Endless song', c && c.prac == '0:Practice: off' && /Practice plays a song slower, for no stars\./.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.inside && !c.emoji && /bk-1,bk-2,bk-3,bk-4,prac,bk-0,/.test(c.live) && /^Play,Play,Play,Play,Play,/.test(c.plays), c && [c.prac, c.sh, c.ch, c.sw, c.cw, c.inside, c.emoji, c.live, c.plays]);
 await p.click('[data-gp=bh-prac]'); await W(250); c = await bookCard(p); r = await H('return g');
 ok('a click turns Practice on: the Play buttons say Practise, the card still fits, no ring, nothing written', c && c.prac == '1:Practice: on' && /Practice is on: slower songs, no stars\./.test(c.txt) && /^Practise,Practise,/.test(c.plays) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.inside && c.kb == 0 && r.slow === true && (await lsRaw()) === OLD, c && [c.prac, c.sh, c.ch, c.sw, c.cw, c.inside, c.kb, c.live, c.plays, r.slow]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); await W(60); } c = await bookCard(p); ok('Tab reaches the Practice button after the four open songs', c.foc == 'prac' && c.kb == 1, c);
 await p.keyboard.press('Enter'); await W(250); c = await bookCard(p); ok('Enter on it turns Practice off and the ring stays', c && c.prac == '0:Practice: off' && c.foc == 'prac' && (await H('return g.slow')) === false, c);
 await p.keyboard.press(' '); await W(250); c = await bookCard(p); ok('Space turns it on again', c && c.prac == '1:Practice: on' && c.foc == 'prac', c);
 // a practice song
 await p.click('[data-bk="1"]'); await W(350); r = await H('return g');
 ok('Song 1 starts at three quarter speed with the PRACTICE banner', r.st == 'play' && r.book == 1 && r.bkSlow === true && Math.abs(r.bpm - 69) < .01 && /^PRACTICE/.test(r.banTxt) && r.bkTotal == 60 && r.bkEnd > 60, {bpm:r.bpm, ban:r.banTxt, end:r.bkEnd});
 await W(900); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await H('let n = 0; while (h.hitNext()) n++; return n'); await W(3200); r = await H('return g');
 ok('every note hit in practice: PRACTICE DONE, worth 3 stars, and NOTHING is recorded', r.st == 'over' && r.book == 1 && r.bkSlow === true && r.bkStars == 3 && r.bkFull === false && r.best == 60 && r.rec.bc == 22 && r.rec.n == 200 && r.rec.bd == 6 && r.rec.fc === undefined && r.rec.sb[1].s == 2 && r.rec.sb[1].p == 9000 && r.stars == 5 && r.shape == 'leaf' && !r.newMd && r.mpts == 1 && (await lsRaw()) === OLD, {rec:r.rec, st:r.st, raw:await lsRaw()});
 ok('a practice song moves nothing in the arcade', (await shell()) == sh0, {now:await shell(), sh0});
 await W(1000); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // practise again, pause, leave with L (asked twice, the 3 s rule)
 await p.keyboard.press(' '); await W(300); r = await H('return g'); ok('Space practises the same song again', r.st == 'play' && r.book == 1 && r.bkSlow === true, r.st);
 await H('h.hitNext(); h.hitNext(); return 1'); await p.keyboard.press('l'); await W(80); r = await H('return g'); ok('L does nothing while the song plays', r.st == 'play' && !r.paused && r.sureT == 0, r);
 await p.keyboard.press('Enter'); await W(120); await p.keyboard.press('l'); await W(120); r = await H('return g');
 ok('paused: the first L only asks', r.st == 'play' && r.paused && r.book == 1 && r.sureT > 2 && r.sureT <= 3, {st:r.st, sure:r.sureT});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await W(3200); r = await H('return g'); ok('after 3 s the question is gone', r.sureT == 0 && r.paused && r.st == 'play', r.sureT);
 await p.keyboard.press('l'); await W(100); await p.keyboard.press(' '); await W(100); r = await H('return g'); ok('L then Space goes on with the song (count-in 3) and forgets the question', r.st == 'play' && !r.paused && r.cntT > 1 && r.sureT == 0 && r.cntN == 3, {cnt:r.cntT, n:r.cntN});
 await W(1800); r = await H('return g'); ok('the count-in ran out (3, 2, 1, go)', r.cntT == 0 && r.cntN == 0 && r.st == 'play', {cnt:r.cntT, n:r.cntN});
 await p.keyboard.press('Enter'); await W(120); await p.keyboard.press('L'); await W(120); await p.keyboard.press('l'); await W(200); r = await H('return g');
 ok('L twice leaves the song: the start screen, nothing recorded', r.st == 'ready' && r.book == 0 && r.left === true && !r.paused && r.score == 0 && r.slow === true && (await lsRaw()) === OLD && (await shell()) == sh0, {st:r.st, book:r.book});
 // a full-speed song, the pill by mouse
 await p.keyboard.press('b'); await W(250); await p.click('[data-gp=bh-prac]'); await W(250); c = await bookCard(p); ok('Practice off again in the book', c && c.prac == '0:Practice: off' && /^Play,Play,/.test(c.plays), c && [c.prac, c.plays]);
 await p.click('[data-bk="2"]'); await W(350); r = await H('return g'); ok('Song 2 at full speed', r.st == 'play' && r.book == 2 && r.bkSlow === false && r.bpm == 108 && /^SONG 2/.test(r.banTxt), {bpm:r.bpm});
 await H('for (let i = 0; i < 12; i++) h.hitNext(); return 1'); await W(100); const pb = (await H('return g')).PB, lb = (await H('return g')).LB;
 await p.mouse.click(B.x + pb.x*B.k, B.y + pb.y*B.k); await W(150); r = await H('return g'); ok('the round button pauses', r.paused && r.st == 'play', r.paused);
 await p.mouse.click(B.x + (lb.x + lb.w/2)*B.k, B.y + (lb.y + lb.h/2)*B.k); await W(150); r = await H('return g'); ok('a click on Leave this song only asks', r.paused && r.st == 'play' && r.sureT > 2, r.sureT);
 await p.mouse.click(B.x + 60*B.k, B.y + 120*B.k); await W(150); r = await H('return g'); ok('a click anywhere else goes on with the song', !r.paused && r.st == 'play' && r.sureT == 0 && r.cntT > 1, r);
 await W(1700); await p.keyboard.press('Enter'); await W(120);
 await p.mouse.click(B.x + (lb.x + lb.w/2)*B.k, B.y + (lb.y + lb.h/2)*B.k); await W(200); await p.mouse.click(B.x + (lb.x + lb.w/2)*B.k, B.y + (lb.y + lb.h/2)*B.k); await W(200); r = await H('return g');
 const R1 = JSON.parse(await lsRaw());
 ok('two clicks leave: the start screen; the 12 hits are kept as notes hit, the song itself records nothing', r.st == 'ready' && r.book == 0 && R1.n >= 210 && R1.n <= 212 && R1.bd == 6 && R1.sb[2].s == 2 && R1.sb[2].p == 8000 && R1.bc == 22, R1);
 // a full-speed song still records as before
 await H('h.book(3); return 1'); await W(300); await H('let n = 0; while (h.hitNext()) n++; return n'); await W(3200); r = await H('return g');
 ok('Song 3 with every note at full speed: 3 stars, FULL COMBO, recorded', r.st == 'over' && r.bkStars == 3 && r.bkFull && r.rec.sb[3].s == 3 && r.rec.sb[3].f === 1 && r.rec.fc == 1 && r.rec.bd == 7 && r.rec.bc == 138 && r.stars == 7, r.rec);
 ok('written songs still move nothing in the arcade', (await shell()) == sh0, {now:await shell(), sh0});
 // the endless song: no Leave, the save as before
 await W(1000); await p.keyboard.press('b'); await W(250); await p.click('[data-bk="0"]'); await W(400); await H('h.clear(); return 1');
 for (let i = 0; i < 3; i++) { await H('h.put('+i+', 0); return 1'); await p.keyboard.press(['ArrowLeft','ArrowDown','ArrowUp'][i]); await W(40); }
 await p.keyboard.press('Enter'); await W(120); await p.keyboard.press('l'); await p.keyboard.press('l'); await W(120); r = await H('return {g, lv:h.leave()}');
 ok('the paused endless song cannot be left with L (it is saved by the arcade instead)', r.g.st == 'play' && r.g.paused && r.g.book == 0 && r.g.sureT == 0 && r.lv === false && r.g.score == 300, r.g.st);
 await p.mouse.click(B.x + (lb.x + lb.w/2)*B.k, B.y + (lb.y + lb.h/2)*B.k); await W(150); r = await H('return g'); ok('a click where the pill would be just goes on', !r.paused && r.st == 'play', r.paused);
 await W(1700); await p.keyboard.press('Enter'); await W(100); await p.evaluate(app+'.closeAll()'); await W(700); const s1 = await saved();
 ok('a paused endless song is saved with its old fields only', s1 && /"score":300/.test(s1) && /"v":1/.test(s1) && !/slow|bkSlow|sureT|left|cntN/.test(s1), String(s1).slice(0, 200));
 await p.reload(); await W(5000); await reopen(); r = await H('return g');
 ok('after a reload the saved song and the records are there; practice is off', r.st == 'ready' && r.score == 300 && r.pend && r.rec.sb[3].s == 3 && r.rec.fc == 1 && r.slow === false && r.mpts >= 3, {st:r.st, rec:r.rec});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('b'); await W(250); c = await bookCard(p); ok('with a saved song waiting the book has no Practice button and still fits', c && c.prac === null && /Continue your saved song first/.test(c.txt) && c.sh <= c.ch + 1, c);
 await p.keyboard.press('Escape'); await W(200);
 // phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await q.evaluate(v => localStorage.setItem('wl-rhythm-rec', v), OLD);
   await open(q, ph.app); const HQ = mk(q); let P = await box(q), t = await HQ('return g');
   await q.touchscreen.tap(P.x + (t.SBB.x + t.SBB.w/2)*P.k, P.y + (t.SBB.y + t.SBB.h/2)*P.k); await q.waitForTimeout(300); let k = await bookCard(q);
   ok('phone: the Song Book fits with the Practice button', k && k.prac == '0:Practice: off' && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside, k);
   await q.tap('[data-gp=bh-prac]'); await q.waitForTimeout(300); k = await bookCard(q); ok('phone: a tap turns it on and the card still fits', k && k.prac == '1:Practice: on' && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside && k.kb == 0, k);
   if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
   await q.tap('[data-bk="1"]'); await q.waitForTimeout(400); t = await HQ('return g'); ok('phone: the practice song starts', t.st == 'play' && t.bkSlow === true && t.book == 1, t.st);
   await q.touchscreen.tap(P.x + t.PB.x*P.k, P.y + t.PB.y*P.k); await q.waitForTimeout(200); t = await HQ('return g'); ok('phone: the round button pauses', t.paused, t.paused);
   await q.touchscreen.tap(P.x + (t.LB.x + t.LB.w/2)*P.k, P.y + (t.LB.y + t.LB.h/2)*P.k); await q.waitForTimeout(200); t = await HQ('return g'); ok('phone: a tap on the pill asks', t.paused && t.sureT > 2, t.sureT);
   if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await q.touchscreen.tap(P.x + (t.LB.x + t.LB.w/2)*P.k, P.y + (t.LB.y + t.LB.h/2)*P.k); await q.waitForTimeout(250); t = await HQ('return g'); ok('phone: the second tap leaves; nothing was written', t.st == 'ready' && t.book == 0 && (await q.evaluate(() => localStorage.getItem('wl-rhythm-rec'))) === OLD, t.st);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
})();
