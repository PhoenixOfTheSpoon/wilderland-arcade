// Games Polish, lap 1: Breakout (38t). Drawn wall, paddle and power-ups, finger control, How to play card, hit feel, records, paddles, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.breakout, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('breakout')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bk-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bk-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), pws:[...c.querySelectorAll('[data-pw]')].map(e => e.dataset.pw).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bk-card]'));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain paddle', r.st == 'ready' && !r.rec.bl && r.skin == 'plain' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, eight power-ups, records, paddles, no emoji', r && /How to play/.test(r.txt) && /only shrink your paddle/.test(r.txt) && /gold edge always drops/.test(r.txt) && r.pws == 'wide,multi,life,slow,fire,laser,bomb,catch' && r.recs == '1,0,0,0,0,0' && r.sks == 'plain1,log0,stone0,gold0,pine0,ember0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked paddle cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'breakout', r);
 await p.keyboard.press(' '); await p.waitForTimeout(200);
 r = await H('return g'); ok('Space starts the game and launches the ball', r.st == 'play' && !r.balls[0].stuck && r.balls[0].vy < 0, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 // mouse still moves the paddle
 await p.mouse.move(...at(B, 300, 300)); await p.waitForTimeout(120); r = await H('return g'); ok('the mouse moves the paddle', Math.abs(r.px - 300) < 3, r.px);
 // a brick: points pop, counted
 let s0 = (await H('return g')).score; r = await H('const k = h.hit(); const n = h.gp(); return {k, score:n.score, pops:n.pops, br:n.rec.br, run:n.run, parts:n.parts}');
 ok('a broken brick: points, a "+points" pop, particles, counted', r.k && r.score > s0 && r.pops.some(t => /^\+\d/.test(t)) && r.br == 1 && r.run[0] == 1 && r.parts >= 4, r);
 // the paddle bounce
 await H('h.pad(); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('the ball bounces off the paddle as before (angle from where it lands) with sparks and a trail', r.balls[0].vy < 0 && r.balls[0].vx > 0 && r.trail > 0, r);
 // power-ups
 const l0 = (await H('return g')).lives; for (const k of ['wide','slow','life','fire','laser','bomb','catch','multi']) await H('h.drop("'+k+'"); return 1');
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(400); r = await H('return g');
 ok('all eight power-ups still work when caught (wide, slow, life, fire, laser, bomb, magnet, multiball) and are counted', r.wideN == 1 && r.slowT > 8 && r.lives == l0 + 1 && r.fireT > 6 && r.laserT > 8 && r.bombN >= 0 && r.catchT > 10 && r.balls.length >= 3 && r.rec.pw == 8 && r.run[1] == 8 && r.pops.includes('SLOW') && r.pops.includes('+1 LIFE') && r.pops.includes('MULTIBALL'), r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // Animations off: no trail, no sparks from the paddle, same bounce
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(400);
 r = await H('return g'); ok('with Animations off there is no ball trail', r.trail == 0, r.trail);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // clear levels: level 2, then the Log at level 3
 await H('h.clear(); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('clearing the wall: level 2 with the clear bonus, best level kept', r.level == 2 && /LEVEL 2/.test(r.banTxt) && r.rec.bl == 2 && r.skin == 'plain', r);
 await H('h.clear(); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('level 3: the Log paddle is earned, put on, named, and written to this device', r.level == 3 && r.skin == 'log' && r.rec.sk == 'log' && /NEW PADDLE: LOG/.test(r.banTxt) && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-breakout-rec'))).bl == 3, r);
 await p.keyboard.press(' '); await p.waitForTimeout(700); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // a boss level draws without errors
 await H('h.clear(); return 1'); await p.waitForTimeout(150); await H('h.clear(); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('level 5 is still a boss level', r.level == 5 && /BIG BRICK/.test(r.boss || ''), r);
 await p.keyboard.press(' '); await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.clear(); return 1'); await p.waitForTimeout(300); r = await H('return g'); ok('the next level comes after the boss', r.level == 6 && r.skin == 'stone', r);
 // lose a ball
 const lv = (await H('return g')).lives; await H('h.lose(); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('a lost ball costs one life and the ball is served again', r.lives == lv - 1 && r.st == 'play' && r.balls.length == 1 && r.balls[0].stuck, r);
 // save and reload in the middle
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['breakout'])`); console.log('   saved snapshot:', String(snap).slice(0, 140));
 ok('the snapshot format is unchanged (level, score, lives, bricks)', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'bricks,level,lives,score'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.breakout));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (level, score, lives), the records and the paddle too', r.st == 'ready' && r.resumed && r.level == 6 && r.score == mid.score && r.lives == mid.lives && r.skin == 'stone' && r.rec.bl == 6 && r.rec.pw == 8, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(200); ok('a click continues the saved game', (await H('return g.st')) == 'play');
 // game over, the end screen guard, records
 await H('h.set({lives:1}); h.lose(); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('the last life: game over, the game counted, best score kept', r.st == 'dead' && r.rec.g == 1 && r.rec.bs == r.score && r.overT > 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(80); ok('a key in the first moment does not skip the end screen', (await H('return g.st')) == 'dead');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 const rec1 = await p.evaluate(() => localStorage.getItem('wl-breakout-rec'));
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-breakout-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.hit(); h.clear(); return 1'); await p.waitForTimeout(300); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && (await p.evaluate(() => localStorage.getItem('wl-breakout-rec'))) == '{broken', r.recBad);
 await p.evaluate(v => localStorage.setItem('wl-breakout-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone: a finger slides the paddle
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of fingers', r && r.l >= -1 && r.r <= r.iw + 1 && /Slide a finger/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=bk-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap starts the game', r.st == 'play' && !r.balls[0].stuck, r);
 const cdp = await M.ctx.newCDPSession(q), tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type == 'touchEnd' ? [] : [{x, y}]});
 let [x1, y1] = at(B, 120, 400), [x2] = at(B, 360, 400); await tp('touchStart', x1, y1); await q.waitForTimeout(60); for (let i = 1; i <= 6; i++) { await tp('touchMove', x1 + (x2 - x1)*i/6, y1); await q.waitForTimeout(30); } r = await HM('return g'); await tp('touchEnd');
 ok('phone: sliding a finger moves the paddle to the finger', Math.abs(r.px - 360) < 6, r.px);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
