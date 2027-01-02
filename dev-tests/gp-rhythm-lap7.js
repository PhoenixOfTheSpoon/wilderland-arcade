// Games Polish, lap 7: Beat Hopper (50z). The Medals pill on the start and end screens (a press opens the Medals card), a card opened by a
// finger takes no press until that finger has lifted (a tap on How to play used to pick the note shape under it), COMBO OF N ENDED,
// the low stamina warning, the Toadstool pad for 12 medal points; old records load unchanged, points and the save are as before.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rhythm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const wn = q => q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play!$/.test(e.textContent.trim())); if (x) x.click(); document.querySelectorAll('.wla-pop,.wlq-ov').forEach(e => e.remove()); });
 const open = async (q, a) => { await wn(q); await q.evaluate(a+`.open('rhythm')`); await q.waitForTimeout(1500); await wn(q); await q.waitForTimeout(200); };
 const reopen = async () => { await open(p, app); for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) await W(700); if (await p.evaluate(() => !!(window.Arcade._dbg.rhythm && document.querySelector('[data-gp=bh-wrap]')))) break; await W(400); } };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bh-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bh-med],[data-gp=bh-card],[data-gp=bh-book]'); if (!c) return null; const k = c.firstChild, cr = k.getBoundingClientRect(), fe = document.activeElement;
   return {gp:c.dataset.gp, guard:c.dataset.guard || '', pe:c.style.pointerEvents, txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     pads:[...k.querySelectorAll('[data-pd]')].map(x => x.dataset.pd + ':' + x.dataset.open + ':' + x.dataset.on + ':' + x.textContent).join('|'), live:[...k.querySelectorAll('[data-live]')].map(x => x.dataset.fid || x.dataset.gp).join(), foc:c.contains(fe) ? (fe.dataset.fid || fe.dataset.gp || '?') : '',
     inside:[...k.querySelectorAll('button')].every(x => { const r = x.getBoundingClientRect(); return r.left >= cr.left - 1 && r.right <= cr.right + 1; })}; });
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.P.tickets, (a.P.high||{}).rhythm]); })()');
 const lsRaw = q => (q || p).evaluate(() => localStorage.getItem('wl-rhythm-rec'));
 // an old record file (lap 6 fields): 11 medal points (combo gold 3, Perfects gold 3, a long dance bronze 1, 14 stars gold 3, one full combo bronze 1), the Lily pad on
 const OLD = JSON.stringify({sg:9, bc:130, bp:101, bt:100, n:900, pn:400, sh:'tile', sb:{1:{s:3, p:9000, f:1}, 2:{s:3, p:8000}, 3:{s:3, p:700}, 4:{s:3, p:600}, 5:{s:2, p:500}}, bd:12, ht:'straw', hd:11, fc:1, pd:1});
 await p.evaluate(v => localStorage.setItem('wl-rhythm-rec', v), OLD);
 await open(p, app); let B = await box(p), t = await H('return g');
 const at = (x, y) => [B.x + x*B.k, B.y + y*B.k], mid = r => at(r.x + r.w/2, r.y + r.h/2);
 ok('an old record loads unchanged and is not rewritten by opening the game', (await lsRaw()) === OLD, await lsRaw());
 ok('11 medal points, the Lily pad on, no Toadstool yet', t.mpts == 11 && t.padK == 1 && t.padOn === true && t.TOAD_NEED == 12, [t.mpts, t.padK]);
 ok('the start screen has the Medals pill under the two buttons', t.st == 'ready' && t.ML && t.ML.y >= t.HB.y + t.HB.h && t.ML.y + t.ML.h <= 478 && t.ML.x >= 0 && t.ML.x + t.ML.w <= 480, t.ML);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...mid(t.ML)); await W(250); let k = await card(p); t = await H('return g');
 ok('a click on the pill opens the Medals card and starts nothing', k && k.gp == 'bh-med' && t.st == 'ready', k && k.gp);
 ok('the card shows both pad looks: the Lily pad open and on, the Toadstool shut at 12 medal points', k && /^1:1:1:Lily pad: on\|2:0:0:12 medal points$/.test(k.pads) && /Toadstool opens at 12 medal points/.test(k.txt), k && k.pads);
 ok('the Medals card fits, nothing sticks out, no emoji', k && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside && !k.emoji, k && [k.sh, k.ch, k.sw, k.cw]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await W(800); k = await card(p); ok('a card opened by a mouse click takes presses again', k && k.guard === '' && k.pe === '', k && [k.guard, k.pe]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); k = await card(p); ok('Tab skips the shut Toadstool', k && k.live == 'pd,tohelp,bh-ok' && k.foc == 'tohelp', k && [k.live, k.foc]);
 await p.keyboard.press('Escape'); await W(150); ok('Escape leaves the card', (await card(p)) == null);
 // a song: the points are the old ones, a broken combo is said from 10 up, low stamina is said once
 const sh0 = await shell();
 await p.mouse.click(...at(240, 250)); await W(300); t = await H('h.clear(); return g'); ok('a click beside the pill and the buttons starts a song', t.st == 'play' && t.book == 0, t.st);
 await H('h.clear(); h.put(0, 0); h.tap(0)'); t = await H('return g'); ok('a Perfect still pays 100 points', t.score == 100 && t.combo == 1, [t.score, t.combo]);
 await H('h.set({combo:5}); h.tap(2)'); t = await H('return g'); ok('a combo under 10 ends without a word', t.combo == 0 && t.lostN == 0 && !/ENDED/.test(t.banTxt), [t.combo, t.lostN, t.banTxt]);
 await W(500); await H('h.set({combo:23}); h.tap(2)'); t = await H('return g'); ok('a combo of 23 that ends is said', t.combo == 0 && t.lostN == 23 && t.lostT > 0 && t.banTxt == 'COMBO OF 23 ENDED' && t.banT > 1, [t.lostN, t.banTxt, t.banT]);
 if (shot) { await W(120); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 t = await H('return g'); await H('h.clear(); h.set({miss:' + (t.maxMiss - 4) + '}); h.put(1, -1)'); await W(200); t = await H('return g'); ok('3 stamina left: no warning yet', t.miss == t.maxMiss - 3 && !t.lowSaid, [t.miss, t.maxMiss, t.lowSaid]);
 await H('h.put(1, -1)'); await W(200); t = await H('return g'); ok('2 stamina left: LOW STAMINA is said', t.miss == t.maxMiss - 2 && t.lowSaid && t.banTxt == 'LOW STAMINA: 2 LEFT', [t.miss, t.banTxt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await W(1600); await H('h.put(1, -1)'); await W(200); t = await H('return g'); ok('it is said once', t.miss == t.maxMiss - 1 && t.banT <= 0.05, [t.miss, t.banT, t.banTxt]);
 // the song is long enough for the silver Long Dance medal: the 12th medal point brings the Toadstool
 await H('h.set({songT:125}); h.clear(); h.put(1, -1)'); await W(300); t = await H('return g');
 ok('the song ends; the 12th medal point puts the Toadstool on', t.st == 'over' && t.mpts == 12 && t.rec.pd === 2 && t.toadNew && t.padK == 2 && /Silver medal: Long Dance\. It brings the Toadstool!/.test(t.mline), [t.st, t.mpts, t.rec.pd, t.mline]);
 ok('nothing new in the record file but the old fields', Object.keys(JSON.parse(await lsRaw())).sort().join() == Object.keys(JSON.parse(OLD)).sort().join(), Object.keys(JSON.parse(await lsRaw())).join());
 const sh1 = JSON.parse(await shell()); ok('the song was handed in and paid as before', sh1[0] > JSON.parse(sh0)[0], [sh0, sh1]);
 t = await H('return g'); await p.mouse.click(...mid(t.ML)); await W(150); t = await H('return g'); ok('the pill takes no press in the first moment of an end screen', t.overT > 0 ? (!t.helpOpen && t.st == 'over') : true, [t.overT, t.helpOpen]);
 await W(1100); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 t = await H('return g'); if (t.st != 'over') ok('still on the end screen', false, t.st);
 await p.mouse.click(...mid(t.ML)); await W(250); k = await card(p); ok('on the end screen the pill opens the Medals card', k && k.gp == 'bh-med', k && k.gp);
 ok('both looks are open, the Toadstool is on, the card fits', k && /^1:1:0:Lily pad: off\|2:1:1:Toadstool: on$/.test(k.pads) && k.sh <= k.ch + 1 && k.inside && /Two more looks/.test(k.txt), k && [k.pads, k.sh, k.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await W(800); await p.click('[data-pd="1"]'); await W(200); t = await H('return g'); ok('a click on the Lily pad puts it on: one look at a time', t.rec.pd === 1 && t.padK == 1, [t.rec.pd, t.padK]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); k = await card(p); ok('Tab reaches the open Toadstool', k && k.foc == 'pd2', k && [k.live, k.foc]);
 await p.keyboard.press('Enter'); await W(200); t = await H('return g'); k = await card(p); ok('Enter puts it on and the keyboard stays on it', t.rec.pd === 2 && t.padK == 2 && k && k.foc == 'pd2', [t.rec.pd, k && k.foc]);
 await p.keyboard.press('Enter'); await W(200); t = await H('return g'); ok('a second press takes it off: the plain pad', t.rec.pd === 0 && t.padK == 0, [t.rec.pd, t.padK]);
 await p.keyboard.press('Enter'); await W(200); await p.keyboard.press('Escape'); await W(150);
 await p.keyboard.press('Space'); await W(400); t = await H('h.clear(); return g'); ok('the next song plays on the Toadstool', t.st == 'play' && t.padK == 2, [t.st, t.padK]);
 await W(300); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 const px = await p.evaluate(() => { const c = document.querySelector('[data-gp=bh-wrap] canvas'), q = c.getContext('2d'), k = c.width/480, d = q.getImageData(Math.round((240 - 27)*k), Math.round((254 + 0)*k), 1, 1).data; return [d[0], d[1], d[2]]; });
 ok('the pad in the middle is the red-brown cap', px[0] > 150 && px[1] < 120 && px[2] < 100, px);
 // a reload keeps the look and the saved song
 await H('h.put(0, 0); h.tap(0)'); await W(300); await p.evaluate(app + '.closeGame ? ' + app + '.closeGame() : 0').catch(() => {}); await W(300);
 await p.reload(); await W(5000); await reopen(); t = await H('return g'); ok('after a reload the Toadstool is still on', t.rec.pd === 2 && t.padK == 2 && t.mpts == 12, [t.rec.pd, t.padK, t.mpts]);
 // a record file that cannot be read: no pill, no medals, the file is left alone
 await p.evaluate(() => localStorage.setItem('wl-rhythm-rec', '[1,2]')); await p.reload(); await W(5000); await reopen(); t = await H('return g');
 ok('an unreadable record file: no pill, the plain pad, the file untouched', t.recBad && t.ML == null && t.padK == 0 && (await lsRaw()) === '[1,2]', [t.recBad, t.ML, t.padK]);
 // phone: the tap that opens a card presses nothing on it
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p, HQ = mk(q);
   await q.evaluate(() => localStorage.setItem('wl-rhythm-rec', JSON.stringify({sg:3, bc:130, bp:101, bt:190, n:200, pn:80, sh:'tile', sb:{1:{s:3, p:9}, 2:{s:3, p:8}, 3:{s:3, p:7}, 4:{s:3, p:6}, 5:{s:2, p:5}}, fc:1, pd:2})));
   await open(q, ph.app); const P = await box(q); t = await HQ('return g');
   ok('phone: the pill is on the start screen and at least 24 px tall', t.ML && t.ML.h*P.k >= 24 && t.padK == 2, [t.ML, P.k]);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.touchscreen.tap(P.x + (t.HB.x + t.HB.w/2)*P.k, P.y + (t.HB.y + t.HB.h/2)*P.k); await q.waitForTimeout(150); k = await card(q);
   ok('phone: a tap on How to play opens the card, which takes no press yet', k && k.gp == 'bh-card', k && [k.gp, k.guard]);
   await q.waitForTimeout(800); t = await HQ('return g'); k = await card(q); ok('phone: that tap picked no note shape (it used to pick the one under the finger)', t.shape == 'tile' && t.rec.sh == 'tile' && k && k.gp == 'bh-card' && k.guard === '', [t.shape, t.rec.sh]);
   await q.tap('[data-sh="leaf"]'); await q.waitForTimeout(250); t = await HQ('return g'); ok('phone: a later tap on a note shape picks it', t.shape == 'leaf', t.shape);
   await q.tap('[data-gp=bh-ok]'); await q.waitForTimeout(200);
   await q.touchscreen.tap(P.x + (t.ML.x + t.ML.w/2)*P.k, P.y + (t.ML.y + t.ML.h/2)*P.k); await q.waitForTimeout(900); k = await card(q);
   ok('phone: a tap on the pill opens the Medals card and it stays', k && k.gp == 'bh-med' && k.guard === '', k && [k.gp, k.guard]);
   ok('phone: the Medals card fits with both looks', k && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside && /2:1:1:Toadstool: on$/.test(k.pads), k && [k.sh, k.ch, k.pads]);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   await q.tap('[data-pd="1"]'); await q.waitForTimeout(250); t = await HQ('return g'); ok('phone: a tap on the Lily pad puts it on', t.rec.pd === 1 && t.padK == 1, t.rec.pd);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
})();
