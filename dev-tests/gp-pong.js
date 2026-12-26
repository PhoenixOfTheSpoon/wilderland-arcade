// Games Polish, lap 1: Pong (39s). Drawn table and paddles, finger play, serve pause, point banner, How to play card, records, paddles, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pong, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('pong')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pg-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pg-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pg-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pg-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pong'] || null)`);
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-pong-rec'));
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pong'"));
 ok('no emoji or symbol characters in the Pong code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain paddle', r.st == 'ready' && !r.rec.w && r.skin == 'plain' && !r.recBad && !r.resumed, r);
 ok('the table is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, paddles, no emoji', r && /How to play/.test(r.txt) && /first to 5 points wins/.test(r.txt) && /adds 300/.test(r.txt) && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,log0,moss0,gold0,birch0,crown0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 ok('opening the card did not start a match', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked paddle cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.pk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no match starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'pong', r);
 // playing
 await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g');
 ok('Space starts the match; the ball waits in its ring first', r.st == 'play' && r.serveT > 0 && r.ball.x == 240, r);
 await H('h.help(); return 1'); ok('the card cannot open during a match', !(await hasCard(p)));
 await p.waitForTimeout(900); r = await H('return g'); ok('then the ball is live', r.serveT <= 0 && r.ball.x != 240, r);
 await H('h.set({serveT:5, py:240}); return 1');
 await p.keyboard.down('W'); await p.waitForTimeout(250); await p.keyboard.up('W'); r = await H('return g'); ok('a capital W moves the paddle up (Caps Lock), and it stops on key up', r.py < 200 && !r.up, r);
 await p.keyboard.down('ArrowDown'); await p.waitForTimeout(250); await p.keyboard.up('ArrowDown'); const r1 = await H('return g'); ok('the down arrow moves it down', r1.py > r.py + 50, [r.py, r1.py]);
 await p.keyboard.down('s'); await p.waitForTimeout(60); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); r = await H('return g'); await p.keyboard.up('s'); await H('h.set({padT:0}); h.resume(); h.set({serveT:5}); return 1'); /* 41y: losing focus also pauses now */ ok('a key does not stick when the window loses focus', !r.dn, r);
 await p.mouse.move(...at(B, 300, 150)); await p.waitForTimeout(80); r = await H('return g'); ok('the paddle follows the mouse', Math.abs(r.py - 150) < 3, r.py);
 // a paddle hit
 await H('h.set({serveT:0, rally:0, ball:{x:60, y:150, vx:-300, vy:0}}); return 1'); await p.waitForTimeout(260); r = await H('return g');
 ok('a paddle hit sends the ball back 6% faster, counts the rally, throws sparks', Math.abs(r.ball.vx - 318) < .5 && r.rally == 1 && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.set({serveT:0, rally:9, py:150, ball:{x:60, y:150, vx:-300, vy:0}}); return 1'); await p.waitForTimeout(260); r = await H('return g'); ok('the 10th hit of a rally gets a RALLY 10! pop', r.rally == 10 && r.pops.includes('RALLY 10!'), r);
 // slow computer: big time steps, the fastest ball must not jump through a paddle
 await p.evaluate(() => { window.Arcade.speed = 3; }); let thru = 0;
 for (let i = 0; i < 8; i++) { await H('h.set({serveT:0, me:0, ai:0, py:240, ball:{x:'+(150 + i*7)+', y:240, vx:-500, vy:0}}); return 1'); await p.waitForTimeout(260); r = await H('return g'); if (!(r.ball.vx > 0) || r.ai) thru++; }
 await p.evaluate(() => { window.Arcade.speed = 1; });
 ok('with 3x time steps the fastest ball never jumps through the paddle (8 tries)', thru == 0, thru);
 // a point for you
 await H('h.set({serveT:0, me:0, ai:0, ay:60, ball:{x:470, y:400, vx:400, vy:0}}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('a point for you: 100 points, POINT! banner, +100 pop, the next serve waits', r.me == 1 && r.ai == 0 && /POINT!\|You 1, CPU 0/.test(r.ban) && r.pops.includes('+100') && r.serveT > 0 && (await p.evaluate(app+'.state.liveScore')) == 100, r);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 // a point for the CPU
 await p.mouse.move(...at(B, 300, 100)); await H('h.set({serveT:0, py:100, ball:{x:8, y:400, vx:-300, vy:0}}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a point for the CPU: banner, a small shake, the serve waits', r.ai == 1 && r.me == 1 && /CPU SCORES\|CPU 1, you 1/.test(r.ban) && r.shT > 0 && r.serveT > 0, r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(400);
 await H('h.set({serveT:0, py:100, ball:{x:8, y:400, vx:-300, vy:0}}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('with Animations off: the point counts, no shake, no sparks', r.ai == 2 && r.shT <= 0 && r.parts == 0, r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // Learning on: a right answer blocks the point (the old rule, with a banner now)
 await p.evaluate(() => { window.Arcade.edu = Object.assign({}, window.Arcade.edu, {on:true}); });
 await H('h.set({serveT:0, py:100, ball:{x:8, y:400, vx:-300, vy:0}}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 const qb = () => p.evaluate(() => { const w = document.querySelector('[data-gp=pg-wrap]'); const bs = [...w.parentElement.querySelectorAll('button')].filter(x => !w.contains(x) && !x.disabled); if (bs[0]) bs[0].click(); return bs.length; });
 const nq = await p.evaluate(() => { const w = document.querySelector('[data-gp=pg-wrap]'); return [...w.parentElement.querySelectorAll('button')].filter(x => !w.contains(x)).length; });
 ok('Learning on: the ball past you asks a question, the match waits, no point yet', r.quizzing && r.ai == 2 && r.st == 'play' && nq >= 2, {q:r.quizzing, ai:r.ai, nq});
 for (let i = 0; i < 5 && (await H('return g.quizzing')); i++) { await qb(); await p.waitForTimeout(2600); }
 r = await H('return g'); ok('after the answer: either BLOCKED (no point) or CPU SCORES (one point), and play goes on', !r.quizzing && r.st == 'play' && ((r.ai == 2) || (r.ai == 3)), {q:r.quizzing, ai:r.ai, ban:r.ban});
 console.log('   quiz outcome: ai', r.ai);
 await p.evaluate(() => { window.Arcade.edu = Object.assign({}, window.Arcade.edu, {on:false}); });
 await H('h.set({me:4, ai:2, serveT:5}); return 1'); await p.waitForTimeout(1500); r = await H('return g'); ok('at match point the lamps come on', r.mpT > .9 && r.st == 'play', r.mpT);
 if (shot) await p.screenshot({path:shot.replace('.png','-4b.png'), clip:clip(B)});
 await H('h.set({me:3, ai:2}); return 1'); await p.waitForTimeout(1500); r = await H('return g'); ok('and go off again when it is no longer match point', r.mpT < .1, r.mpT);
 // save and reload in the middle
 await H('h.set({me:3, ai:2}); return 1'); await p.waitForTimeout(100);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 let snap = await saved(p, app); ok('the snapshot is the old one plus mr (41y): {me, ai, mr}', /^\{"me":3,"ai":2,"mr":\d+\}$/.test(snap), snap);
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.pong));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the match comes back (3 to 2) on a saved-game screen', r.st == 'ready' && r.resumed && r.me == 3 && r.ai == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); snap = await saved(p, app); ok('a loaded match that is closed again without playing is still saved', /^\{"me":3,"ai":2,"mr":\d+\}$/.test(snap), snap);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p);
 await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(150); r = await H('return g'); ok('a click continues the saved match', r.st == 'play' && r.me == 3 && r.ai == 2, r);
 // win 5 to 0: records, the Log paddle, the end screen guard
 await H('h.set({serveT:0, me:4, ai:0, ay:60, ball:{x:470, y:400, vx:400, vy:0}}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the 5th point wins: counted on this device, 5 to 0 counted, the Log paddle is earned and put on', r.st == 'dead' && r.me == 5 && r.rec.w == 1 && r.rec.s == 1 && r.rec.bs == 1 && r.rec.so == 1 && r.rec.g == 1 && r.skin == 'log' && r.newSk == 'Log' && r.overT > 0 && JSON.parse(await lsRec(p)).w == 1, r);
 ok('a finished match is not kept as a saved game', (await p.evaluate(`(${app}.snapFn && ${app}.snapFn()) || null`)) == null);
 await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(80); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'dead');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.evaluate(() => { for (let i = 0; i < 3; i++) window.dispatchEvent(new KeyboardEvent('keydown', {key:' ', repeat:true, bubbles:true, cancelable:true})); }); await p.waitForTimeout(100);
 ok('a held Space does not start the rematch', (await H('return g.st')) == 'dead');
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('a fresh Space starts the rematch at 0 to 0', r.st == 'play' && r.me == 0 && r.ai == 0, r);
 // lose
 await p.mouse.move(...at(B, 300, 100)); await H('h.set({serveT:0, me:2, ai:4, py:100, rally:30, ball:{x:8, y:400, vx:-300, vy:0}}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the CPU wins: a loss is counted, the running streak ends, the best streak and the rally stay', r.st == 'dead' && r.ai == 5 && r.rec.l == 1 && r.rec.s == 0 && r.rec.bs == 1 && r.rec.w == 1 && r.rec.br == 30 && r.mRally == 30 && r.rec.g == 2, r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // the card: records and paddles
 await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the records and the earned paddle', r && r.sks == 'plain1,log1,moss0,gold0,birch0,crown0' && r.recs == '1,1,0,1,30,1', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('picking a paddle puts it on and keeps it', (await H('return g.skin')) == 'plain' && JSON.parse(await lsRec(p)).pk == 'plain' && (await hasCard(p)));
 await p.click('[data-sk=log]'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'dead');
 const rec1 = await lsRec(p);
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-pong-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await p.keyboard.press(' '); await H('h.set({serveT:0, me:4, ai:1, ay:60, ball:{x:470, y:400, vx:400, vy:0}}); return 1'); await p.waitForTimeout(250); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.st == 'dead' && r2.me == 5 && (await lsRec(p)) == '{broken', {bad:r.recBad, st:r2.st});
 await p.evaluate(v => localStorage.setItem('wl-pong-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, with a saved match from before this build
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{pong:{me:2, ai:1}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.resumed && r.me == 2 && r.ai == 1, r);
 ok('phone: the table fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of fingers', r && r.l >= -1 && r.r <= r.iw + 1 && /Slide a finger/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=pg-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap continues the match', r.st == 'play' && r.me == 2, r);
 await HM('h.set({serveT:9}); return 1');
 const fing = (type, x, y) => q.evaluate(([type, x, y]) => { const c = document.querySelector('[data-gp=pg-wrap] canvas'); c.dispatchEvent(new PointerEvent(type, {pointerId:7, pointerType:'touch', clientX:x, clientY:y, bubbles:true, cancelable:true, isPrimary:true})); }, [type, x, y]);
 await fing('pointerdown', ...at(B, 300, 120)); await q.waitForTimeout(60); r = await HM('return g'); const y1 = r.py;
 await fing('pointermove', ...at(B, 320, 330)); await q.waitForTimeout(60); r = await HM('return g'); const y2 = r.py; await fing('pointerup', ...at(B, 320, 330));
 await fing('pointermove', ...at(B, 320, 200)); await q.waitForTimeout(60); r = await HM('return g');
 ok('phone: the paddle follows a sliding finger and stays put after it lifts', Math.abs(y1 - 120) < 3 && Math.abs(y2 - 330) < 3 && Math.abs(r.py - 330) < 3, [y1, y2, r.py]);
 await q.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowUp', bubbles:true, cancelable:true}))); await q.waitForTimeout(200); await q.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', {key:'ArrowUp', bubbles:true, cancelable:true}))); const r3 = await HM('return g');
 ok('phone: the arcade arrow buttons (key events) still move the paddle', r3.py < 300, r3.py);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 // a saved match that cannot be read is left in the save untouched
 const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{pong:{me:'x', ai:9}}}}); const HX = mk(X.p);
 await open(X.p, X.app); await resume(X.p); await X.p.waitForTimeout(800); r = await HX('return g');
 await X.p.evaluate(X.app+'.closeAll()'); await X.p.waitForTimeout(800); snap = await saved(X.p, X.app);
 ok('a saved match that cannot be read: a fresh start screen, and the save is left as it was', r.st == 'ready' && !r.resumed && r.bad && r.me == 0 && snap == '{"me":"x","ai":9}', {r, snap});
 await X.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
