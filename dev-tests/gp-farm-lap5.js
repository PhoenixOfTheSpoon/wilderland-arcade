// Games Polish, lap 5: Sprout Farm (48b). The farm cat (moves in at 30 orders sold in all, read from the record `o`; walks to the plant that needs you most,
// hops at a sale, sleeps in a pause; a switch on the Medals page, `ct`), the banner queue that no longer drops banners, and that the day, its save and its records are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.farm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('farm')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(700); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fm-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length, a = document.activeElement, cs = c.querySelector('[data-gp=fm-catsw]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(),
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(), foc:a && a.dataset ? a.dataset.live || '' : '', cat:cs ? {tag:cs.tagName, open:cs.dataset.open, on:cs.dataset.on, txt:cs.textContent, h:cs.getBoundingClientRect().height} : null}; });
 const near = (c, x, y) => c && Math.abs(c.x - x) < 1.5 && Math.abs(c.y - y) < 1.5;
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('farm'"), src.indexOf("A.register('cardbattle'"));
 ok('the Sprout Farm code is plain ASCII', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 // a record from before this build, one order short of the cat
 const OLD = {g:4, bs:1600, pk:'log', gb:900, gg:2, mb:1300, mg:1, o:29, cp:60, bo:9, bp:210}, KEYS = Object.keys(OLD).sort().join();
 await p.evaluate(o => localStorage.setItem('wl-farm-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c2;
 ok('an old record loads unchanged; with 29 orders there is no cat', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'log' && r.CAT_NEED == 30 && !r.catOpen && !r.catOn && r.cat == null, [r.rec, r.catOpen, r.cat]);
 ok('the record file was not rewritten', (await p.evaluate(() => localStorage.getItem('wl-farm-rec'))) == JSON.stringify(OLD));
 await H('h.help(2); return 1'); await p.waitForTimeout(200); c2 = await card(p);
 ok('Medals page: the cat picture is shut (29 of 30 orders), not a button and not a Tab stop', c2 && c2.cat && c2.cat.tag == 'DIV' && c2.cat.open == '0' && c2.cat.on == '0' && /29 of 30 orders/.test(c2.cat.txt) && c2.live == 't0,t1,t2,ok' && /The farm cat\./.test(c2.txt) && /you have 29/.test(c2.txt), c2 && [c2.cat, c2.live]);
 ok('the Medals page still fits and is plain text', c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, [c2.sh, c2.ch, c2.wide]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-gp=fm-catsw]', {force:true}); await p.waitForTimeout(100); r = await H('return g'); ok('a click on the shut picture does nothing', r.rec.ct === undefined && !r.catOn, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // a day: five banners at once are all shown
 await p.keyboard.press(' '); await p.waitForTimeout(400); await H('h.set({hold:true}); return 1'); r = await H('return g'); const P = r.px;
 await H('["ONE","TWO","THREE","FOUR","FIVE","TWO"].forEach(x => h.later("TEST "+x, .3)); return 1'); r = await H('return g');
 const seen = new Set(); for (let i = 0; i < 60; i++) { const bn = await H('return g.ban'); if (/^TEST/.test(bn)) seen.add(bn); await p.waitForTimeout(60); }
 ok('five banners queued at once are all shown, a double is not queued twice', seen.size == 5 && r.bq.filter(x => /^TEST/.test(x)).length == 5, [[...seen], r.bq]);
 // the thirtieth order
 await H('h.set({score:100, inv:{corn:2}, orders:[{need:{corn:2}, t:40},{need:{pumpkin:2}, t:40}]}); return 1');
 await p.mouse.click(...at(B, 84, 90)); r = await H('return g');
 ok('the 30th order pays as before (2 corn = 140) and brings the cat, said in a banner', r.score == 240 && r.rec.o == 30 && r.catOpen && r.catOn && r.catNew && (r.ban + '|' + r.bq.join('|')).includes('THE FARM CAT HAS MOVED IN'), [r.score, r.rec.o, r.ban, r.bq]);
 ok('the record gained no field for it', Object.keys(r.rec).sort().join() == KEYS, Object.keys(r.rec));
 await p.waitForTimeout(250); r = await H('return g');
 ok('the cat sits in its corner of the grass, left of the banner and inside the board', r.cat && near(r.cat, r.cat.home[0], r.cat.home[1]) && r.cat.i == -1 && r.cat.home[0] < 38 && r.cat.home[1] > 140 && r.cat.home[1] < 168, r.cat);
 // a ripe crop: the cat walks there
 await H('h.set({plots:[{i:5,c:"corn",g:1}]}); return 1'); await p.waitForTimeout(120); r = await H('return g'); const walking = r.cat.mv && r.cat.i == 5;
 await p.waitForTimeout(1900); r = await H('return g');
 ok('a ripe crop: the cat walks to that bed and sits on its top left corner', walking && r.catWant == 5 && r.cat.i == 5 && !r.cat.mv && near(r.cat, P[5][0] - 33, P[5][1] - 24), [walking, r.cat, P[5]]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // a dry plant comes first
 await H('h.set({plots:[{i:10,c:"tomato",g:.4,water:0,wilt:1},{i:2,c:"carrot",g:.3,water:0,wilt:3}]}); return 1'); await p.waitForTimeout(2600); r = await H('return g');
 ok('a dry plant comes before a ripe one, and the driest first', r.catWant == 2 && r.cat.i == 2 && near(r.cat, P[2][0] - 33, P[2][1] - 24), [r.catWant, r.cat]);
 await p.mouse.click(...at(B, P[2][0] - 30, P[2][1] - 30)); r = await H('return g'); ok('a click on the corner the cat sits on still waters the bed', r.plots[2].water == 1, r.plots[2]);
 await p.waitForTimeout(2600); r = await H('return g'); ok('watered: the cat goes on to the next dry plant', r.cat.i == 10 && near(r.cat, P[10][0] - 33, P[10][1] - 24), r.cat);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a pause: the cat stays and sleeps; nothing moves
 await H('h.pause(); return 1'); await H('h.set({plots:[{i:10,c:"tomato",g:.4,water:1}]}); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('in a pause the cat stays where it is', r.paused && r.cat.i == 10 && near(r.cat, P[10][0] - 33, P[10][1] - 24), r.cat);
 await H('h.set({padT:0}); h.resume(); h.set({padT:0}); return 1'); await p.waitForTimeout(2400); r = await H('return g');
 ok('after the pause it walks back to the ripe corn', !r.paused && r.cat.i == 5 && near(r.cat, P[5][0] - 33, P[5][1] - 24), r.cat);
 await p.mouse.click(...at(B, ...P[5])); r = await H('return g'); ok('a pick is 5 points as before', r.score == 245 && r.inv.corn == 1, [r.score, r.inv]);
 await p.waitForTimeout(3200); r = await H('return g'); ok('nothing to do: the cat goes home', r.catWant == -1 && r.cat.i == -1 && near(r.cat, r.cat.home[0], r.cat.home[1]), r.cat);
 await H('h.set({inv:{pumpkin:2}}); return 1'); await p.mouse.click(...at(B, 84 + 155, 90)); r = await H('return g');
 ok('a sale makes the cat hop; 31 orders, 2 pumpkins = 280', r.cat.hop > 0 && r.rec.o == 31 && r.score == 525, [r.cat, r.rec.o, r.score]);
 // the keyboard reaches the pause button: up from an order
 await p.keyboard.press('ArrowDown'); let z1 = ''; for (let i = 0; i < 5 && z1 != 'o'; i++) { await p.keyboard.press('ArrowUp'); z1 = (await H('return g')).cur.z; }
 await p.keyboard.press('ArrowUp'); r = await H('return g'); const z2 = r.cur.z; await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press(' '); r = await H('return g');
 ok('keys: up from the beds is an order, up again is the pause button, Space pauses', z1 == 'o' && z2 == 'b' && r.paused && r.st == 'play', [z1, z2, r.paused]);
 await p.waitForTimeout(500); await p.keyboard.press(' '); r = await H('return g'); const un = !r.paused; await p.waitForTimeout(300); await p.keyboard.press('ArrowLeft'); r = await H('return g'); const zl = r.cur.z; await p.keyboard.press('ArrowDown'); r = await H('return g');
 ok('Space goes on; left and right do nothing on the button, down goes back to the first order', un && zl == 'b' && r.cur.z == 'o' && r.cur.i == 0 && r.score == 525 && r.rec.o == 31, [un, zl, r.cur, r.score]);
 // Animations off: the cat does not walk, it is simply there
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await H('h.set({plots:[{i:11,c:"carrot",g:1}]}); return 1'); await p.waitForTimeout(700); r = await H('return g'); const lf = await p.evaluate(() => window.Arcade.lowFx);
 ok('Animations off: the cat is at the ripe carrot without a walk', lf === true && r.cat.i == 11 && !r.cat.mv && near(r.cat, P[11][0] - 33, P[11][1] - 24), [lf, r.cat]);
 await p.evaluate(() => { window.Arcade.lowFx = false; }); await p.mouse.click(...at(B, ...P[11])); r = await H('return g'); const sc2 = r.score;
 // the end of the day
 await H('h.set({timeLeft:.04, hold:false}); return 1'); await p.waitForTimeout(700); r = await H('return g');
 ok('the day ends as before: days +1, the score is the best day only if higher', sc2 == 530 && r.st == 'over' && r.rec.g == 5 && r.rec.bs == 1600 && r.catNew, [r.st, r.rec]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // the switch on the Medals page
 await H('h.help(2); return 1'); await p.waitForTimeout(200); c2 = await card(p);
 ok('Medals page: the switch is a button now (Here: send home), a Tab stop, and the page fits', c2.cat.tag == 'BUTTON' && c2.cat.open == '1' && c2.cat.on == '1' && /Here: send home/.test(c2.cat.txt) && c2.live == 't0,t1,t2,cat,ok' && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, [c2.cat, c2.live, c2.sh, c2.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=fm-catsw]'); await p.waitForTimeout(200); r = await H('return g'); c2 = await card(p);
 ok('a click sends the cat home: only `ct` is added to the record', r.rec.ct === 0 && !r.catOn && r.catOpen && r.cat == null && Object.keys(r.rec).sort().join() == Object.keys({...OLD, ct:0}).sort().join() && /Away: call back/.test(c2.cat.txt) && c2.cat.on == '0' && c2.tabs == '0,0,1', [r.rec, c2.cat]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); c2 = await card(p); const fc = c2.foc; await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c2 = await card(p);
 ok('Tab to the switch and Enter calls it back; the ring stays on it', fc == 'cat' && r.rec.ct === 1 && r.catOn && c2.foc == 'cat' && /Here: send home/.test(c2.cat.txt), [fc, r.rec.ct, c2.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first, the game stays open', !(await card(p)) && (await p.evaluate(app+'.state.game')) == 'farm');
 // a new day, saved in the middle and loaded again
 await p.waitForTimeout(300); await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('a new day starts; the cat is not announced again', r.st == 'play' && !r.catNew && !(r.ban + '|' + r.bq.join('|')).includes('FARM CAT') && r.cat, [r.st, r.ban, r.bq]);
 await H('h.set({hold:true, score:300, plots:[{i:0,c:"tomato",g:.6},{i:7,c:"pumpkin",g:1}]}); return 1'); await p.waitForTimeout(400); r = await H('return g'); const tl = r.timeLeft;
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const recNow = await p.evaluate(() => localStorage.getItem('wl-farm-rec'));
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved day is back with its beds, the records and the cat', r.st == 'ready' && r.resumed && r.score == 300 && Math.abs(r.timeLeft - tl) < 2 && r.plots[0].c == 'tomato' && r.plots[7].g == 1 && r.catOn && r.rec.o == 31 && r.rec.ct === 1 && JSON.stringify(r.rec) == recNow, [r.st, r.resumed, r.score, r.rec]);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({hold:true}); return 1'); await p.waitForTimeout(2200); r = await H('return g');
 ok('the saved day goes on and the cat walks to the ripe pumpkin', r.st == 'play' && r.cat.i == 7 && near(r.cat, P[7][0] - 33, P[7][1] - 24), [r.st, r.cat]);
 await H('h.set({timeLeft:.04, hold:false}); return 1'); await p.waitForTimeout(1800); r = await H('return g'); ok('that day ends: six days', r.st == 'over' && r.rec.g == 6, [r.st, r.rec.g]);
 // the Greenhouse: the cat helps there too, a list sale is not an order of the day
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('the Greenhouse opens and starts', r.mode == 'r' && r.st == 'play' && r.cat, [r.mode, r.st]);
 await H('h.set({hold:true, plots:[{i:9,c:"carrot",g:.5,water:0}]}); return 1'); await p.waitForTimeout(2400); r = await H('return g');
 ok('Greenhouse: the cat goes to the dry plant', r.cat.i == 9 && near(r.cat, P[9][0] - 33, P[9][1] - 24), r.cat);
 const need = r.orders[0].need, sl = r.orders[0].s; await H('h.set({inv:' + JSON.stringify(need) + '}); h.act("o", ' + sl + '); return 1'); r = await H('return g');
 ok('Greenhouse: a list sale hops the cat and does not count as an order of the day', r.gDone == 1 && r.cat.hop > 0 && r.rec.o == 31, [r.gDone, r.rec.o]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone: an old record that already has 40 orders
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q); const OLD2 = {g:6, bs:900, o:40, cp:90, bo:8, bp:210};
 await q.evaluate(o => localStorage.setItem('wl-farm-rec', JSON.stringify(o)), OLD2);
 await open(q, M.app); await q.waitForTimeout(600); let MBx = await box(q); r = await HM('return g');
 ok('phone: an old record with 40 orders has the cat at once, and nothing is written', r.catOpen && r.catOn && !r.catNew && r.cat && JSON.stringify(r.rec) == JSON.stringify(OLD2) && (await q.evaluate(() => localStorage.getItem('wl-farm-rec'))) == JSON.stringify(OLD2) && MBx.x >= -1 && MBx.x + MBx.w <= MBx.iw + 1 && r.touch, [r.catOpen, r.rec, MBx]);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(MBx, ...mid(r.HB))); await q.waitForTimeout(450); await q.tap('[data-tab="2"]'); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the Medals page fits the width and the height, the switch is finger sized', c2 && c2.tabs == '0,0,1' && c2.l >= -1 && c2.r <= c2.iw + 1 && !c2.wide && c2.okVis && c2.cat.open == '1' && c2.cat.h * 1 >= 40, c2 && [c2.l, c2.r, c2.iw, c2.wide, c2.okVis, c2.cat, c2.sh, c2.ch]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=fm-ok]'); await q.waitForTimeout(400); await q.touchscreen.tap(...at(MBx, 240, 300)); await q.waitForTimeout(500); r = await HM('return g'); const PM = r.px;
 ok('phone: a tap starts the day', r.st == 'play', r.st);
 await HM('h.set({hold:true, plots:[{i:4,c:"berry",g:1}]}); return 1'); await q.waitForTimeout(2200); r = await HM('return g');
 ok('phone: the cat walks to the ripe strawberry', r.cat.i == 4 && near(r.cat, PM[4][0] - 33, PM[4][1] - 24), r.cat);
 await q.touchscreen.tap(...at(MBx, PM[4][0] - 30, PM[4][1] - 28)); await q.waitForTimeout(100); r = await HM('return g');
 ok('phone: a tap on the cat picks the crop under it', r.inv.berry == 1 && r.plots[4].c == null && r.score == 5, [r.inv, r.score]);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
