// Games Polish, lap 5: Snake (47s). Medals read from the records players already have (Snake and each orchard), medal points, the Medals page of the card, the Starlight look for 5 medal points, leaving a paused rush (Q or the button), the orchard's name on the rush start screen, a banner queue of eight, the save after a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.snake, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('snake')`); await q.waitForTimeout(1500); await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sn-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sn-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sn-ok]').getBoundingClientRect(), s = c.querySelector('[data-gp=sn-star]'), mp = c.querySelector('[data-gp=sn-mp]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(),
     tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.textContent + e.dataset.on).join('|'), med:[...c.querySelectorAll('[data-med]')].map(e => e.dataset.med + e.dataset.got).join(), rows:[...c.querySelectorAll('[data-med]')].map(e => e.firstChild.textContent),
     fit:[...c.querySelectorAll('[data-med],[data-gp=sn-star]')].every(e => e.scrollWidth <= e.clientWidth + 1), mp:mp ? mp.textContent : '', star:s ? s.dataset.open + s.dataset.on : '', starb:(c.querySelector('[data-gp=sn-starb]') || {}).textContent || '', sk:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sn-card]'));
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-snake-rec') || '{}'));
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('snake'"), src.indexOf("A.register('breakout'"));
 ok('no emoji or symbol characters in the Snake code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record (made before this build): bronze in Snake (12), silver in the old orchard (22), bronze in the Pond Orchard (14)
 const OLD = {bs:12, g:4, bl:3, ln:11, ap:30, gd:2, rb:22, rg:2, rl:9, pb:14, pg:3, po:1, pk:'plain'};
 await p.evaluate(o => localStorage.setItem('wl-snake-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c, t0 = await tix(p, app);
 ok('an old record loads unchanged and is not rewritten', JSON.stringify(r.rec) == JSON.stringify(OLD) && JSON.stringify(await lsRec(p)) == JSON.stringify(OLD), r.rec);
 ok('medals are read from the old record at once: bronze, silver, bronze, none = 4 medal points', r.med.join() == '1,2,1,0' && r.mp == 4 && r.skin == 'plain', [r.med, r.mp]);
 // the Medals page
 await H('h.help(2); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the card has three tabs and Medals is the open one', c && c.tabs == 'How to play0|Apple Rush0|Medals1', c && c.tabs);
 ok('the Medals page: points, four rows with the right medals', c.mp == 'Medal points: 4 of 12' && c.med == 'bs1,rb2,pb1,hb0', [c.mp, c.med]);
 ok('each row says the best and the next medal; the shut orchard says how it opens', /Best 12\. Next: silver at 30 points in one game\./.test(c.rows[0]) && /Best 22\. Next: gold at 30 points in one rush\./.test(c.rows[1]) && /Best 14\. Next: silver at 20/.test(c.rows[2]) && /Opens at 15 in the Pond Orchard/.test(c.rows[3]), c.rows);
 ok('Starlight is shut at 4 points and has no button', c.star == '00' && c.starb == '' && /comes at 5 medal points \(4 so far\)/.test(c.txt), [c.star, c.starb]);
 ok('the page fits: nothing scrolls, nothing is cut, Got it is on the screen, plain characters only', c.sh <= c.ch + 1 && c.fit && c.okVis && !c.emoji, [c.sh, c.ch, c.fit, c.okVis, c.emoji]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab reaches the Medals tab', r.foc == 'tab2' && r.kbFoc, r.foc);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ok('Enter on the Apple Rush tab turns the page and the ring stays', r.helpPage == 1 && r.foc == 'tab1', [r.helpPage, r.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape closes the card, not the game', !(await hasCard(p)) && !!(await p.$('[data-gp=sn-wrap]')), 0);
 // Apple Rush in the Pond Orchard: the title, a pause, leaving the rush
 await H('h.mb(); return 1'); await p.waitForTimeout(250); r = await H('return g'); ok('Apple Rush opens on the picked Pond Orchard', r.mode == 'r' && r.st == 'ready' && r.orch == 1 && r.name == 'Pond Orchard', [r.mode, r.st, r.orch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(900); await H('h.set({hold:true, readyT:0, snake:[[5,1],[4,1],[3,1],[2,1]], dir:[1,0], items:[{t:"apple",x:6,y:1},{t:"apple",x:7,y:1}]}); h.step(); h.step(); h.set({hold:false}); return 1');
 await p.keyboard.press('p'); await p.waitForTimeout(120); await p.keyboard.press('q'); r = await H('return g');
 ok('Q in the first 0.35 s of a pause does nothing (a slip does not end the rush)', r.st == 'paused' && r.rSc == 2, [r.st, r.rSc]);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('q'); await p.waitForTimeout(150); r = await H('return g');
 ok('Q leaves the paused rush: its start screen, nothing counted', r.st == 'ready' && r.mode == 'r' && r.rSc == 0 && r.rec.pg == 3 && r.rec.pb == 14 && Math.round(r.rT) == 60, [r.st, r.rSc, r.rec.pg, r.rT]);
 await p.keyboard.press('q'); await p.waitForTimeout(100); r = await H('return g'); ok('Q on the start screen does nothing', r.st == 'ready' && r.mode == 'r', r.st);
 await p.waitForTimeout(500); await p.mouse.click(B.x + 240*B.k, B.y + 150*B.k); await p.waitForTimeout(800); r = await H('return g'); ok('a click starts the rush again', r.st == 'play', r.st);
 await p.keyboard.press('p'); await p.waitForTimeout(500); await p.mouse.click(B.x + (r.LB.x + r.LB.w/2)*B.k, B.y + (r.LB.y + r.LB.h/2)*B.k); await p.waitForTimeout(150); r = await H('return g');
 ok('the Leave this rush button does the same', r.st == 'ready' && r.mode == 'r' && r.rec.pg == 3, [r.st, r.rec.pg]);
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(800); await p.keyboard.press('p'); await p.waitForTimeout(500); await p.mouse.click(B.x + 240*B.k, B.y + 150*B.k); await p.waitForTimeout(150); r = await H('return g');
 ok('a click anywhere else on the pause screen goes on, as before', r.st == 'play', r.st);
 // a rush of 20: the silver medal, the fifth medal point, Starlight
 await H('h.set({rSc:20, rT:.05, freeT:false, readyT:0}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('time is up at 20 in the Pond Orchard: silver, said on the end screen', r.st == 'dead' && r.rec.pb == 20 && r.rec.pg == 4 && r.rMed == 'Silver medal for 20 points!' && r.med.join() == '1,2,2,0', [r.st, r.rec, r.rMed, r.med]);
 ok('the fifth medal point brings the Starlight look and puts it on', r.mp == 5 && r.rSk == 'Starlight' && r.skin == 'star' && r.rec.pk == 'star', [r.mp, r.rSk, r.skin]);
 ok('no tickets and no saved game from the rush', (await tix(p, app)) == t0 && (await H('return h.snapNow()')) === null, [await tix(p, app), t0]);
 ok('the record file gained no field at all', Object.keys(await lsRec(p)).sort().join() == Object.keys(OLD).sort().join(), Object.keys(await lsRec(p)));
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.help(2); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page now: 5 of 12, Starlight open and worn, a button', c.mp == 'Medal points: 5 of 12' && c.star == '11' && c.starb == 'Wearing it: take off' && /star/.test(c.live) && c.sh <= c.ch + 1 && c.fit, [c.mp, c.star, c.starb, c.live, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=sn-starb]'); await p.waitForTimeout(200); c = await card(p); r = await H('return g'); ok('the button takes it off (plain)', c.star == '10' && c.starb == 'Wear it' && r.skin == 'plain' && r.helpPage == 2, [c.star, r.skin]);
 for (let i=0;i<4;i++) await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab reaches the Starlight button', r.foc == 'star', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ok('Enter puts it on again and the ring stays on the button', r.skin == 'star' && r.foc == 'star' && r.helpOpen, [r.skin, r.foc]);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p);
 ok('How to play still shows the five older looks and fits', c.sk == 'plain,stripe,ring,gold,blossom' && c.sh <= c.ch + 1, [c.sk, c.sh, c.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // Snake itself: a medal in play, the banner queue, a save, a reload
 await H('h.mb(); return 1'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(1300); r = await H('return g');
 ok('Back to Snake: level 1, 3 lives, wearing Starlight', r.mode == 'c' && r.st == 'play' && r.level == 1 && r.name == 'Meadow' && r.skin == 'star', [r.mode, r.st, r.skin]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const q8 = await H('h.set({hold:true, readyT:0}); for (let i=0;i<10;i++) h.later("B"+i,"",.05); h.later("B9","",.05); h.later("B5","",.05); return h.gp().bq');
 ok('the banner queue holds eight and never takes the same words twice', q8.join() == 'B2,B3,B4,B5,B6,B7,B8,B9', q8);
 await H('h.set({hold:false}); return 1'); await p.waitForTimeout(1500);
 await H('h.set({hold:true, readyT:0, score:29, snake:[[5,1],[4,1],[3,1],[2,1]], dir:[1,0], items:[{t:"apple",x:6,y:1}]}); h.step(); return 1'); r = await H('return g');
 ok('30 points with an old best of 12: an apple is still 1 point and 1 step', r.score == 30 && r.eaten == 1 && r.need == 7, [r.score, r.eaten]);
 ok('the silver medal is banked and said, with the new best and the Striped look', r.rec.bs == 30 && r.newMed == 'Silver' && r.med[0] == 2 && r.mp == 6 && ['NEW BEST SCORE','NEW LOOK: STRIPED','SILVER MEDAL'].every(t => r.bq.concat([r.ban.split('|')[0]]).includes(t)), [r.rec.bs, r.newMed, r.bq, r.ban]);
 await H('h.set({hold:false}); return 1');
 const snap = await H('return h.snapNow()'); ok('the saved game has the old fields only', JSON.stringify(Object.keys(snap)) == '["v","level","score","lives","eaten","ap","gd","mx"]' && snap.v == 2, snap);
 await H('h.pause(); return 1'); await p.evaluate(`${app}.save && ${app}.save()`); await p.waitForTimeout(1500);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload: the saved game, the records and the medals are kept', r.resumed && r.score == 30 && r.rec.bs == 30 && r.rec.pb == 20 && r.rec.rb == 22 && r.med.join() == '2,2,2,0' && r.mp == 6, [r.resumed, r.score, r.rec, r.med]);
 await p.keyboard.press(' '); await p.waitForTimeout(1300);
 await H('h.set({hold:true, readyT:0, lives:1, snake:[[5,5],[5,6],[6,6],[6,5],[7,5]], dir:[1,0], items:[]}); h.step(); h.set({hold:false}); return 1'); r = await H('return g');
 ok('the last life ends the game as before (own tail), games counted', r.st == 'dead' && r.whyEnd == 'You bit your own tail' && r.rec.g == 5, [r.st, r.whyEnd, r.rec.g]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a new player, and a record file that cannot be read
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const HX = mk(X.p);
  await open(X.p, X.app); await HX('h.help(2); return 1'); await X.p.waitForTimeout(250); c = await card(X.p);
  ok('a new player: 0 of 12, the orchards say how they open, the page fits', c.mp == 'Medal points: 0 of 12' && c.med == 'bs0,rb0,pb0,hb0' && /Best 0\. Next: bronze at 10/.test(c.rows[0]) && /Opens after 3 Snake games/.test(c.rows[1]) && /Opens after 3 Snake games/.test(c.rows[3]) && c.star == '00' && c.sh <= c.ch + 1 && c.fit, [c.mp, c.med, c.rows, c.sh, c.ch]);
  ok('looking at the page writes nothing', (await X.p.evaluate(() => localStorage.getItem('wl-snake-rec'))) === null, 0);
  await X.p.evaluate(() => localStorage.setItem('wl-snake-rec', '{broken')); await X.p.reload(); await X.p.waitForTimeout(5000); await open(X.p, X.app); await HX('h.help(2); return 1'); await X.p.waitForTimeout(250); c = await card(X.p); r = await HX('return g');
  ok('a record file that cannot be read: the page opens with 0 points and the file is left alone', r.recBad && c.mp == 'Medal points: 0 of 12' && (await X.p.evaluate(() => localStorage.getItem('wl-snake-rec'))) == '{broken', [r.recBad, c.mp]);
  ok('no page errors there', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4)); await X.b.close(); }
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-snake-rec', JSON.stringify({g:3, rb:20, pb:18, bs:60})));
 await open(q, M.app); B = await box(q); await HM('h.help(2); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Medals page sits inside the screen, nothing cut or scrolling', c && c.l >= -1 && c.r <= c.iw + 1 && c.fit && c.sh <= c.ch + 1 && c.mp == 'Medal points: 6 of 12' && c.med == 'bs3,rb2,pb1,hb0', c && [c.l, c.r, c.iw, c.fit, c.sh, c.ch, c.mp, c.med]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone1.png')});
 await q.tap('[data-gp=sn-starb]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap wears Starlight', r.skin == 'star' && r.helpOpen, r.skin);
 await q.tap('[data-gp=sn-ok]'); await q.waitForTimeout(200); await HM('h.mb(); return 1'); await q.waitForTimeout(300); await q.touchscreen.tap(B.x + 240*B.k, B.y + 150*B.k); await q.waitForTimeout(1200); r = await HM('return g');
 ok('phone: a tap starts the rush', r.mode == 'r' && r.st == 'play', [r.mode, r.st]);
 await q.touchscreen.tap(B.x + r.PB.x*B.k, B.y + r.PB.y*B.k); await q.waitForTimeout(600); r = await HM('return g'); ok('phone: the round button pauses', r.st == 'paused', r.st);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone2.png')});
 await q.touchscreen.tap(B.x + (r.LB.x + r.LB.w/2)*B.k, B.y + (r.LB.y + r.LB.h/2)*B.k); await q.waitForTimeout(200); r = await HM('return g');
 ok('phone: a tap on Leave this rush goes back to its start screen, nothing counted', r.st == 'ready' && r.mode == 'r' && !r.rec.rg, [r.st, r.rec]);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
