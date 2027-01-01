// Games Polish, lap 6: Snake (50j). A Medals button on the start, saved-game and end screens, End this game on Snake's own pause screen (G or the button, asks twice), the Ladybird that rides on the tail for 8 medal points (a switch on the Medals page), the save after a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.snake, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('snake')`); await q.waitForTimeout(1500); await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sn-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sn-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sn-ok]').getBoundingClientRect(), s = c.querySelector('[data-gp=sn-ladyrow]'), mp = c.querySelector('[data-gp=sn-mp]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(),
     tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), fit:[...c.querySelectorAll('[data-med],[data-gp=sn-star],[data-gp=sn-ladyrow]')].every(e => e.scrollWidth <= e.clientWidth + 1), mp:mp ? mp.textContent : '', lady:s ? s.dataset.open + s.dataset.on : '', ladyb:(c.querySelector('[data-gp=sn-lady]') || {}).textContent || ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sn-card]'));
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-snake-rec') || '{}'));
 const at = (B, R) => [B.x + (R.x + R.w/2)*B.k, B.y + (R.y + R.h/2)*B.k];
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('snake'"), src.indexOf("A.register('breakout'"));
 ok('no emoji or symbol characters in the Snake code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record with 7 medal points: silver in Snake (30), silver in two orchards, bronze in the third
 const OLD = {bs:30, g:4, bl:3, ln:11, ap:30, gd:2, rb:20, rg:2, rl:9, pb:20, pg:3, po:1, hb:10, hg:1, pk:'plain'};
 await p.evaluate(o => localStorage.setItem('wl-snake-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c, t0 = await tix(p, app);
 ok('an old record loads unchanged and is not rewritten', JSON.stringify(r.rec) == JSON.stringify(OLD) && JSON.stringify(await lsRec(p)) == JSON.stringify(OLD), r.rec);
 ok('7 medal points: the Ladybird is shut', r.mp == 7 && r.LADY_NEED == 8 && !r.ladyOpen && !r.ladyOn, [r.mp, r.ladyOpen, r.ladyOn]);
 ok('the Medals button sits under How to play, inside the board', r.XB.y >= r.HB.y + r.HB.h && r.XB.y + r.XB.h < 480 && r.XB.x >= 0 && r.XB.x + r.XB.w <= 480, r.XB);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.XB)); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click on Medals opens the card on the Medals page and starts no game', c && c.tabs == '001' && r.st == 'ready' && r.helpPage == 2, c && [c.tabs, r.st]);
 ok('the Ladybird row: shut, no button, says what it needs', c.lady == '00' && c.ladyb == '' && /comes at 8 medal points \(7 so far\)/.test(c.txt), [c.lady, c.ladyb]);
 ok('the page fits with the new row: nothing scrolls, nothing is cut, plain characters only', c.sh <= c.ch + 1 && c.fit && c.okVis && !c.emoji, [c.sh, c.ch, c.fit, c.okVis, c.emoji]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape closes the card, not the game', !(await hasCard(p)) && !!(await p.$('[data-gp=sn-wrap]')), 0);
 // play: the gold medal in Snake is the eighth point
 await p.keyboard.press(' '); await p.waitForTimeout(1300);
 await H('h.set({hold:true, readyT:0, score:59, snake:[[5,1],[4,1],[3,1],[2,1]], dir:[1,0], items:[{t:"apple",x:6,y:1}]}); h.step(); return 1'); r = await H('return g');
 ok('60 points: gold, the eighth medal point, the Ladybird is earned and rides at once', r.score == 60 && r.mp == 8 && r.rec.lb === 1 && r.ladyOn && r.ladyNew && r.bq.concat([r.ban.split('|')[0]]).includes('A LADYBIRD RIDES ALONG'), [r.score, r.mp, r.rec.lb, r.bq, r.ban]);
 ok('it hops when the snake eats', r.hopT > 0 && r.hopT <= .35, r.hopT);
 ok('the record file gained only lb', Object.keys(await lsRec(p)).filter(k => !(k in OLD)).join() == 'lb' && Object.keys(OLD).every(k => k in r.rec), Object.keys(await lsRec(p)));
 await H('h.set({snake:[[9,4],[8,4],[7,4],[6,4],[5,4],[4,4],[3,4]], dir:[1,0], items:[]}); return 1'); await p.waitForTimeout(500);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await H('h.set({hold:false}); return 1');
 // End this game on the pause screen
 await p.keyboard.press('p'); await p.waitForTimeout(120); await p.keyboard.press('g'); r = await H('return g');
 ok('G in the first 0.35 s of a pause does nothing', r.st == 'paused' && !(r.endT > 0), [r.st, r.endT]);
 await p.waitForTimeout(500); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
 ok('the first G only asks', r.st == 'paused' && r.endT > 2 && r.rec.g == 4, [r.st, r.endT]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(3200); r = await H('return g'); ok('the question is forgotten after 3 s', r.st == 'paused' && !(r.endT > 0), r.endT);
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('p'); await p.waitForTimeout(100); r = await H('return g');
 ok('going on forgets the question too', r.st == 'play' && !(r.endT > 0), [r.st, r.endT]);
 await p.waitForTimeout(700); await H('h.set({hold:true}); return 1'); await p.keyboard.press('p'); await p.waitForTimeout(500); r = await H('return g');
 const sn = await H('return h.snapNow()'); ok('a paused game is still a saved game of eight fields', sn && Object.keys(sn).sort().join() == 'ap,eaten,gd,level,lives,mx,score,v' && sn.score == 60, sn);
 await p.mouse.click(...at(B, r.LB)); await p.waitForTimeout(150); r = await H('return g'); ok('a click on End this game asks first', r.st == 'paused' && r.endT > 2, [r.st, r.endT]);
 await p.mouse.click(...at(B, r.LB)); await p.waitForTimeout(300); r = await H('return g');
 ok('the second click ends the game: counted, the points kept, said on the end screen', r.st == 'dead' && r.whyEnd == 'You ended the game' && r.rec.g == 5 && r.rec.bs == 60 && r.score == 60, [r.st, r.whyEnd, r.rec.g, r.rec.bs]);
 ok('an ended game is no saved game and was paid like any game over', (await H('return h.snapNow()')) === null && (await tix(p, app)) >= t0, [await tix(p, app), t0]);
 await p.waitForTimeout(900); B = await box(p); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // the Medals page from the end screen: the switch
 r = await H('return g'); await p.mouse.click(...at(B, r.XB)); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Medals on the end screen opens the page; the Ladybird is open and riding', c && c.tabs == '001' && r.st == 'dead' && c.lady == '11' && c.ladyb == 'Riding: send home' && /lady/.test(c.live) && c.sh <= c.ch + 1 && c.fit, c && [c.tabs, c.lady, c.ladyb, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=sn-lady]'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('a click sends it home', c.lady == '10' && c.ladyb == 'Call it' && !r.ladyOn && r.rec.lb === 0 && (await lsRec(p)).lb === 0, [c.lady, c.ladyb, r.rec.lb]);
 for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if ((await H('return g.foc')) == 'lady') break; } await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('Tab and Enter call it back, and the ring stays on the button', c.lady == '11' && r.ladyOn && r.foc == 'lady' && (await lsRec(p)).lb === 1, [c.lady, r.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // a new game, saved over a reload
 await p.keyboard.press(' '); await p.waitForTimeout(1300); await H('h.set({hold:true, readyT:0, snake:[[5,1],[4,1],[3,1],[2,1]], dir:[1,0], items:[{t:"apple",x:6,y:1},{t:"apple",x:7,y:1}]}); h.step(); h.step(); h.set({hold:false}); return 1'); r = await H('return g');
 ok('a new game scores as before', r.score == 2 && r.st == 'play' && !r.ladyNew, [r.score, r.st]);
 await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); B = await box(p);
 ok('after a reload the saved game comes back, the Ladybird still rides', r.resumed && r.score >= 2 && r.ladyOn && r.rec.lb === 1 && r.rec.bs == 60, [r.resumed, r.score, r.ladyOn]);
 await p.mouse.click(...at(B, r.XB)); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the saved-game screen has the Medals button too, and it does not start the game', c && c.tabs == '001' && r.st == 'ready' && r.resumed, c && [c.tabs, r.st]);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an old record that already has 12 points: open, but off until it is called; and a record that cannot be read
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const HX = mk(X.p), FULL = {bs:60, g:9, rb:30, pb:30, hb:30, pk:'star'};
  await X.p.evaluate(o => localStorage.setItem('wl-snake-rec', JSON.stringify(o)), FULL); await open(X.p, X.app); r = await HX('return g');
  ok('old records with 12 points: the switch is open but off, nothing rewritten', r.mp == 12 && r.ladyOpen && !r.ladyOn && JSON.stringify(await lsRec(X.p)) == JSON.stringify(FULL), [r.mp, r.ladyOpen, r.ladyOn]);
  await HX('h.help(2); return 1'); await X.p.waitForTimeout(250); c = await card(X.p); ok('its page fits and the button says Call it', c.lady == '10' && c.ladyb == 'Call it' && c.sh <= c.ch + 1 && c.fit, [c.lady, c.ladyb, c.sh, c.ch]);
  await X.p.evaluate(() => localStorage.setItem('wl-snake-rec', '{broken')); await X.p.reload(); await X.p.waitForTimeout(5000); await open(X.p, X.app); await HX('h.help(2); return 1'); await X.p.waitForTimeout(250); c = await card(X.p); r = await HX('return g');
  ok('a record file that cannot be read: no Ladybird, the file is left alone', r.recBad && !r.ladyOpen && c.lady == '00' && (await X.p.evaluate(() => localStorage.getItem('wl-snake-rec'))) == '{broken', [r.recBad, c.lady]);
  ok('no page errors there', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4)); await X.b.close(); }
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-snake-rec', JSON.stringify({g:3, rb:30, pb:20, bs:60, lb:1})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 if (shot) await q.screenshot({path:shot.replace('.png','-phone1.png')});
 await q.touchscreen.tap(...at(B, r.XB)); await q.waitForTimeout(300); c = await card(q); r = await HM('return g');
 ok('phone: a tap on Medals opens the page, inside the screen, nothing cut or scrolling', c && c.tabs == '001' && r.st == 'ready' && c.l >= -1 && c.r <= c.iw + 1 && c.fit && c.sh <= c.ch + 1 && c.lady == '11', c && [c.tabs, c.l, c.r, c.iw, c.fit, c.sh, c.ch, c.lady]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone2.png')});
 await q.tap('[data-gp=sn-lady]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap sends the Ladybird home', !r.ladyOn && r.helpOpen, r.ladyOn);
 await q.tap('[data-gp=sn-lady]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: and calls it back', r.ladyOn, r.ladyOn);
 await q.tap('[data-gp=sn-ok]'); await q.waitForTimeout(200); await q.touchscreen.tap(B.x + 240*B.k, B.y + 150*B.k); await q.waitForTimeout(1300); r = await HM('return g'); ok('phone: a tap starts the game', r.st == 'play' && r.mode == 'c', r.st);
 await HM('h.set({hold:true}); return 1'); await q.touchscreen.tap(B.x + r.PB.x*B.k, B.y + r.PB.y*B.k); await q.waitForTimeout(600); r = await HM('return g'); ok('phone: the round button pauses', r.st == 'paused', r.st);
 await q.touchscreen.tap(...at(B, r.LB)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on End this game asks first', r.st == 'paused' && r.endT > 2, [r.st, r.endT]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone3.png')});
 await q.touchscreen.tap(...at(B, r.LB)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: the second tap ends it', r.st == 'dead' && r.rec.g == 4, [r.st, r.rec.g]);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
