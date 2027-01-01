// Games Polish, lap 6: Sprout Farm (50l). A paused Greenhouse list can be left (pill or G, asks twice, nothing counted), the Ready! chime when the basket
// covers an order, the scarecrow and its crow (10 finished days, read from the record `g`; a switch on the Medals page, `sc`), and that the day, its save and its records are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.farm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('farm')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(700); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fm-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length, a = document.activeElement, cs = c.querySelector('[data-gp=fm-scsw]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(),
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(), foc:a && a.dataset ? a.dataset.live || '' : '', sc:cs ? {tag:cs.tagName, open:cs.dataset.open, on:cs.dataset.on, txt:cs.textContent, h:cs.getBoundingClientRect().height} : null}; });
 // how much of a colour is on the canvas inside a box (game units)
 const pix = (q, x, y, ww, hh, rgb) => q.evaluate(([x, y, ww, hh, rgb]) => { const c = document.querySelector('[data-gp=fm-wrap] canvas'), k = c.width/480, d = c.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), Math.round(ww*k), Math.round(hh*k)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i]-rgb[0]) < 14 && Math.abs(d[i+1]-rgb[1]) < 14 && Math.abs(d[i+2]-rgb[2]) < 14) n++; return n; }, [x, y, ww, hh, rgb]);
 const RED = [200,85,61], CROW = [74,71,84];
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('farm'"), src.indexOf("A.register('cardbattle'"));
 ok('the Sprout Farm code is plain ASCII', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 // a record from before this build: nine days, three lists (the Greenhouse is open)
 const OLD = {g:9, bs:1600, pk:'log', gb:900, gg:3, mb:1300, mg:1, o:12, cp:60, bo:9, bp:210}, KEYS = Object.keys(OLD).sort().join();
 await p.evaluate(o => localStorage.setItem('wl-farm-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c2;
 ok('an old record loads unchanged; with 9 days there is no scarecrow', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.SC_NEED == 10 && !r.scOpen && !r.scOn && r.skin == 'log', [r.rec, r.scOpen]);
 ok('the record file was not rewritten', (await p.evaluate(() => localStorage.getItem('wl-farm-rec'))) == JSON.stringify(OLD));
 await H('h.help(2); return 1'); await p.waitForTimeout(200); c2 = await card(p);
 ok('Medals page: the scarecrow picture is shut (9 of 10 days), not a button and not a Tab stop', c2 && c2.sc && c2.sc.tag == 'DIV' && c2.sc.open == '0' && /9 of 10 days/.test(c2.sc.txt) && !/scr/.test(c2.live) && /The scarecrow\./.test(c2.txt) && /you have 9/.test(c2.txt), c2 && [c2.sc, c2.live]);
 ok('the Medals page still fits and is plain text', c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, [c2.sh, c2.ch, c2.wide]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-gp=fm-scsw]', {force:true}); await p.waitForTimeout(100); r = await H('return g'); ok('a click on the shut picture does nothing', r.rec.sc === undefined && !r.scOn, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // a day: the Ready! chime
 await p.keyboard.press(' '); await p.waitForTimeout(400); await H('h.set({hold:true}); return 1'); r = await H('return g'); const P = r.px;
 ok('no scarecrow is drawn before it is earned', (await pix(p, 454, 170, 26, 60, RED)) == 0);
 await H('h.set({score:100, inv:{}, orders:[{need:{corn:2}, t:40},{need:{pumpkin:1}, t:40}]}); return 1'); await p.waitForTimeout(200); r = await H('return g'); const n0 = r.readyN;
 await H('h.set({inv:{corn:1}}); return 1'); await p.waitForTimeout(150); r = await H('return g'); const n1 = r.readyN;
 await H('h.set({inv:{corn:2}}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('Ready! pops once, the moment the basket covers an order', n1 == n0 && r.readyN == n0 + 1 && r.pops.includes('Ready!') && r.orders[0].can, [n0, n1, r.readyN, r.pops]);
 await p.waitForTimeout(500); r = await H('return g'); ok('it is not said again while the order waits', r.readyN == n0 + 1, r.readyN);
 await p.mouse.click(...at(B, 84, 90)); r = await H('return g');
 ok('the sale pays as before (2 corn = 140), no crow flies without a scarecrow', r.score == 240 && r.rec.o == 13 && r.crowT <= 0, [r.score, r.rec.o, r.crowT]);
 // the tenth day ends: the scarecrow
 await H('h.set({timeLeft:.04, hold:false}); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('the tenth finished day brings the scarecrow; the record gained no field', r.st == 'over' && r.rec.g == 10 && r.scOpen && r.scOn && r.scNew && Object.keys(r.rec).sort().join() == KEYS, [r.st, r.rec, r.scNew]);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(500); await H('h.set({hold:true}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 const red = await pix(p, 454, 170, 26, 60, RED), crow = await pix(p, 452, 160, 28, 20, CROW);
 ok('the next day: the scarecrow stands right of the beds with its crow on the hat, and is not announced again', r.st == 'play' && !r.scNew && red > 40 && crow > 10 && r.SC[0] > 456 && r.SC[0] < 478, [r.st, r.scNew, red, crow, r.SC]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.set({score:50, inv:{carrot:2}, orders:[{need:{carrot:2}, t:40}]}); return 1'); await p.waitForTimeout(150); await p.mouse.click(...at(B, 84, 90)); r = await H('return g'); const c1 = r.crowT;
 await p.waitForTimeout(700); const crowUp = await pix(p, 400, 110, 70, 50, CROW); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(1300); r = await H('return g');
 ok('a sale sends the crow up and it comes back; 2 carrots = 80', c1 > 1.4 && crowUp > 6 && r.crowT <= 0 && r.score == 130 && (await pix(p, 452, 160, 28, 20, CROW)) > 10, [c1, crowUp, r.crowT, r.score]);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await H('h.set({inv:{corn:3}, orders:[{need:{corn:3}, t:40}]}); return 1'); await p.waitForTimeout(150); await p.mouse.click(...at(B, 84, 90)); r = await H('return g');
 ok('Animations off: the crow stays put', r.crowT <= 0 && r.score == 340, [r.crowT, r.score]); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // a pause of the day has no Leave: G does nothing, a click goes on
 await H('h.pause(); h.set({padT:0}); return 1'); await p.keyboard.press('g'); r = await H('return g'); const dayG = r.paused && r.arm <= 0 && r.st == 'play';
 await p.mouse.click(...at(B, ...mid(r.LB))); r = await H('return g');
 ok('the day itself cannot be left: G does nothing in its pause and a click where the pill would be goes on', dayG && !r.paused && r.st == 'play' && r.score == 340, [dayG, r.paused, r.st]);
 // the saved day: same fields as before
 await H('h.set({hold:true, padT:0, plots:[{i:0,c:"tomato",g:.6},{i:7,c:"pumpkin",g:1}]}); return 1'); await p.waitForTimeout(300); r = await H('return g'); const tl = r.timeLeft;
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const sv = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('wl-arcade-v1')); const f = o => { if (!o || typeof o != 'object') return null; if (o.v == 1 && Array.isArray(o.plots) && o.plots.length == 12 && o.orders) return o; for (const k in o) { const x = f(o[k]); if (x) return x; } return null; }; return f(s); });
 ok('the saved day has its old fields, and its orders hold only need, t and s', sv && Object.keys(sv).sort().join() == 'inv,orders,pk,plots,score,so,timeLeft,v,wl' && sv.orders.every(o => Object.keys(o).sort().join() == 'need,s,t'), sv && [Object.keys(sv), sv.orders]);
 const recNow = await p.evaluate(() => localStorage.getItem('wl-farm-rec'));
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved day, the records and the scarecrow are back', r.st == 'ready' && r.resumed && r.score == 340 && Math.abs(r.timeLeft - tl) < 2 && r.plots[0].c == 'tomato' && r.plots[7].g == 1 && r.scOn && r.rec.g == 10 && JSON.stringify(r.rec) == recNow, [r.st, r.resumed, r.score, r.rec]);
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({timeLeft:.04}); return 1'); await p.waitForTimeout(1800); r = await H('return g');
 ok('that day ends as before: eleven days, and no scarecrow news', r.st == 'over' && r.rec.g == 11 && !r.scNew, [r.st, r.rec.g, r.scNew]);
 // the switch on the Medals page
 await H('h.help(2); return 1'); await p.waitForTimeout(200); c2 = await card(p);
 ok('Medals page: the switch is a button now (Here: take down), a Tab stop, and the page fits', c2.sc.tag == 'BUTTON' && c2.sc.open == '1' && c2.sc.on == '1' && /Here: take down/.test(c2.sc.txt) && /scr,ok$/.test(c2.live) && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, [c2.sc, c2.live, c2.sh, c2.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=fm-scsw]'); await p.waitForTimeout(200); r = await H('return g'); c2 = await card(p);
 ok('a click takes it down: only `sc` is added to the record', r.rec.sc === 0 && !r.scOn && r.scOpen && Object.keys(r.rec).sort().join() == Object.keys({...OLD, sc:0}).sort().join() && /Away: put up/.test(c2.sc.txt) && c2.tabs == '0,0,1', [r.rec, c2.sc]);
 let fc = ''; for (let i = 0; i < 8 && fc != 'scr'; i++) { await p.keyboard.press('Tab'); fc = (await card(p)).foc; } await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c2 = await card(p);
 ok('Tab to the switch and Enter puts it up again; the ring stays on it', fc == 'scr' && r.rec.sc === 1 && r.scOn && c2.foc == 'scr' && /Here: take down/.test(c2.sc.txt), [fc, r.rec.sc, c2.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first, the game stays open', !(await card(p)) && (await p.evaluate(app+'.state.game')) == 'farm');
 // the Greenhouse: leave a paused list
 await p.waitForTimeout(500); r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('the Greenhouse opens and starts; no scarecrow in there', r.mode == 'r' && r.st == 'play' && (await pix(p, 454, 170, 26, 60, RED)) == 0, [r.mode, r.st]);
 const rec0 = JSON.stringify(r.rec); const need = r.orders[0].need, sl = r.orders[0].s; await H('h.set({hold:true, inv:' + JSON.stringify(need) + '}); return 1'); await p.waitForTimeout(150); r = await H('return g'); const rdy = r.pops.includes('Ready!');
 await H('h.act("o", ' + sl + '); return 1'); r = await H('return g'); ok('Greenhouse: Ready! pops there too, and the sale is 1 of 10', rdy && r.gDone == 1, [rdy, r.gDone]);
 await H('h.pause(); return 1'); await p.keyboard.press('g'); r = await H('return g'); ok('G in the first 0.35 s of a pause does nothing', r.paused && r.arm <= 0, r.arm);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('g'); r = await H('return g'); ok('the first G only asks', r.paused && r.st == 'play' && r.arm > 2.5 && r.gDone == 1, [r.paused, r.arm]);
 await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(3000); r = await H('return g'); ok('after 3 seconds the question is forgotten', r.arm <= 0 && r.paused && r.st == 'play', r.arm);
 await p.keyboard.press('g'); await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('going on with the list forgets the question too', !r.paused && r.arm <= 0 && r.st == 'play' && r.gDone == 1, [r.paused, r.arm]);
 await p.waitForTimeout(350); await H('h.pause(); h.set({padT:0}); return 1'); await p.mouse.click(...at(B, ...mid(r.LB))); r = await H('return g'); const ask2 = r.arm > 2.5 && r.paused;
 await p.mouse.click(...at(B, 240, 200)); r = await H('return g'); const went = !r.paused && r.st == 'play';
 await p.waitForTimeout(350); await H('h.pause(); h.set({padT:0}); return 1'); await p.mouse.click(...at(B, ...mid(r.LB))); await p.waitForTimeout(120); await p.mouse.click(...at(B, ...mid(r.LB))); r = await H('return g');
 ok('a click on the pill asks, a click beside it goes on, two clicks on it leave the list', ask2 && went && r.st == 'ready' && r.left && r.mode == 'r' && !r.paused && r.plots == null, [ask2, went, r.st, r.left]);
 ok('nothing was counted: the record is as it was', JSON.stringify(r.rec) == rec0 && (await p.evaluate(() => localStorage.getItem('wl-farm-rec'))) == rec0, r.rec);
 await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space starts a fresh list: 0 of 10, the stopwatch at the start', r.st == 'play' && r.gDone == 0 && r.gT < 1 && !r.left, [r.st, r.gDone, r.gT]);
 // a list played to its end still counts as before
 await H('h.set({hold:true, gDone:9, gT:200}); const o = g.orders[0]; h.set({inv:o.need}); h.act("o", o.s); return 1'); r = await H('return g');
 ok('a finished list counts as before (lists 3 -> 4)', r.st == 'over' && r.rec.gg == 4 && r.rec.gb == 900, [r.st, r.rec.gg, r.rec.gb]);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone: an old record that already has 12 days
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q); const OLD2 = {g:12, bs:900, o:10, cp:90, bo:8, bp:210, gg:3, gb:1200};
 await q.evaluate(o => localStorage.setItem('wl-farm-rec', JSON.stringify(o)), OLD2);
 await open(q, M.app); await q.waitForTimeout(600); let MBx = await box(q); r = await HM('return g');
 ok('phone: an old record with 12 days has the scarecrow at once, and nothing is written', r.scOpen && r.scOn && !r.scNew && JSON.stringify(r.rec) == JSON.stringify(OLD2) && (await q.evaluate(() => localStorage.getItem('wl-farm-rec'))) == JSON.stringify(OLD2) && MBx.x >= -1 && MBx.x + MBx.w <= MBx.iw + 1 && r.touch, [r.scOpen, r.rec, MBx]);
 await q.touchscreen.tap(...at(MBx, ...mid(r.HB))); await q.waitForTimeout(450); await q.tap('[data-tab="2"]'); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the Medals page fits the width and the height, the switch is finger sized', c2 && c2.tabs == '0,0,1' && c2.l >= -1 && c2.r <= c2.iw + 1 && !c2.wide && c2.okVis && c2.sc.open == '1' && c2.sc.h >= 40, c2 && [c2.l, c2.r, c2.iw, c2.wide, c2.okVis, c2.sc, c2.sh, c2.ch]);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-gp=fm-ok]'); await q.waitForTimeout(400); await q.touchscreen.tap(...at(MBx, 240, 300)); await q.waitForTimeout(500); r = await HM('return g');
 ok('phone: a tap starts the day with the scarecrow in it', r.st == 'play' && (await pix(q, 454, 170, 26, 60, RED)) > 40, r.st);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await HM('h.set({timeLeft:.04}); return 1'); await q.waitForTimeout(1800); r = await HM('return g'); await q.touchscreen.tap(...at(MBx, ...mid(r.MB))); await q.waitForTimeout(300); await q.touchscreen.tap(...at(MBx, 240, 300)); await q.waitForTimeout(500); r = await HM('return g');
 ok('phone: the Greenhouse starts', r.mode == 'r' && r.st == 'play', [r.mode, r.st]); const recM = JSON.stringify(r.rec);
 await q.touchscreen.tap(...at(MBx, r.PB.x, r.PB.y)); await q.waitForTimeout(500); r = await HM('return g'); const pz = r.paused;
 await q.touchscreen.tap(...at(MBx, ...mid(r.LB))); await q.waitForTimeout(150); r = await HM('return g'); const ak = r.arm > 2 && r.paused; if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(MBx, ...mid(r.LB))); await q.waitForTimeout(150); r = await HM('return g');
 ok('phone: the round button pauses, a tap on Leave this list asks, a second tap leaves; nothing counted', pz && ak && r.st == 'ready' && r.left && JSON.stringify(r.rec) == recM, [pz, ak, r.st, r.left]);
 await q.waitForTimeout(100); await q.touchscreen.tap(...at(MBx, 240, 300)); await q.waitForTimeout(100); r = await HM('return g'); const early = r.st;
 await q.waitForTimeout(600); await q.touchscreen.tap(...at(MBx, 240, 300)); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap right after leaving starts nothing, a later tap starts a new list', early == 'ready' && r.st == 'play' && r.gDone == 0, [early, r.st]);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
