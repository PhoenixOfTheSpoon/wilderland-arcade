// Games Polish, lap 1: Snake (39z). Drawn meadow, rocks, food and snake, a dazed moment after a bump, banners away from the snake, How to play card, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.snake, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('snake')`); await q.waitForTimeout(1500); await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sn-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sn-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sn-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), food:c.querySelectorAll('[data-gp=sn-food] canvas').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sn-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['snake'] || null)`);
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-snake-rec'));
 const key = (q, k, rep) => q.evaluate(([k, rep]) => window.dispatchEvent(new KeyboardEvent('keydown', {key:k, repeat:!!rep, bubbles:true, cancelable:true})), [k, rep]);
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('snake'"), src.indexOf("A.register('breakout'"));
 ok('no emoji or symbol characters in the Snake code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain snake', r.st == 'ready' && !r.rec.bs && r.skin == 'plain' && !r.recBad && !r.resumed && r.level == 1 && r.lives == 3, r);
 ok('the board is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, four food pictures, records, looks, plain characters only', r && /How to play/.test(r.txt) && /Every apple is 1 point/.test(r.txt) && /Golden apple/.test(r.txt) && /Portals/.test(r.txt) && r.food == 4 && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,stripe0,ring0,gold0,blossom0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.pk')));
 await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100); ok('an arrow under the card starts nothing', (await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'snake', r);
 await key(p, ' ', true); await p.waitForTimeout(80); ok('a held Space does not start a game', (await H('return g.st')) == 'ready');
 // playing
 await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g');
 ok('Space starts: READY first, a short snake at the start, one apple', r.st == 'play' && r.readyT > 0 && r.snake.length == 4 && r.snake[0].join() == '6,9' && r.items.length == 1 && r.items[0].t == 'apple', r);
 await H('h.help(); return 1'); ok('the card cannot open during a game', !(await hasCard(p)));
 await H('h.set({hold:true, readyT:0}); return 1');
 await p.keyboard.press('W'); await H('h.step(); return 1'); r = await H('return g'); ok('a capital W turns the snake up (Caps Lock)', r.dir.y == -1 && r.snake[0].join() == '6,8', r);
 await p.keyboard.press('ArrowDown'); await H('h.step(); return 1'); r = await H('return g'); ok('the snake cannot turn straight back', r.dir.y == -1 && r.snake[0].join() == '6,7', r);
 await p.mouse.click(...at(B, 400, 24 + 7*24 + 12)); await H('h.step(); return 1'); r = await H('return g'); ok('a mouse click turns the snake toward the click', r.dir.x == 1 && r.snake[0].join() == '7,7', r);
 // an apple
 await H('h.set({snake:[[5,5],[4,5],[3,5],[2,5]], dir:[1,0], items:[{t:"apple",x:6,y:5}], eaten:0, score:0}); h.step(); return 1'); r = await H('return g');
 ok('an apple: 1 point, one step on the bar, the snake grows, a +1 pop, a new apple', r.score == 1 && r.eaten == 1 && r.snake.length == 5 && r.pops.includes('+1') && r.items.some(i => i.t == 'apple') && r.ap == 1 && r.rec.ap == 1 && (await p.evaluate(app+'.state.liveScore')) == 1, r);
 ok('sparks fly with Animations on', r.parts > 0, r.parts);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a golden apple, and the banner away from the head
 await H('h.set({snake:[[5,3],[4,3],[3,3],[2,3]], dir:[1,0], items:[{t:"gold",x:6,y:3},{t:"apple",x:15,y:15}], eaten:0, score:0}); h.step(); return 1'); r = await H('return g');
 ok('a golden apple: 3 points and 3 steps, a banner at the bottom while the snake is at the top', r.score == 3 && r.eaten == 3 && /^GOLDEN APPLE \+3\|.*\|bottom$/.test(r.ban) && r.gd == 1, r);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 // a golden apple does not run out while the game is paused
 await H('h.set({hold:false, snake:[[5,16],[4,16],[3,16],[2,16]], dir:[1,0], items:[{t:"gold",x:1,y:1,age:6.5},{t:"apple",x:15,y:1}]}); return 1');
 await p.keyboard.press('p'); await p.waitForTimeout(900); r = await H('return g'); ok('P pauses, and a golden apple does not run out during the pause', r.st == 'paused' && r.items.some(i => i.t == 'gold'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4b.png'), clip:clip(B)});
 await p.keyboard.press('p'); await p.waitForTimeout(1600); /* 42f: going on has a 0.6 s READY */ r = await H('return g'); ok('P goes on, and then the golden apple runs out after its 7 seconds', r.st == 'play' && !r.items.some(i => i.t == 'gold'), r);
 await H('h.set({hold:true}); return 1');
 // mushroom and blueberries
 await H('h.set({snake:[[5,5],[4,5],[3,5],[2,5]], dir:[1,0], items:[{t:"shroom",x:6,y:5},{t:"apple",x:15,y:15}], score:0, eaten:0}); h.step(); return 1'); r = await H('return g'); const st1 = r.stepTime;
 ok('a mushroom: 1 point, slow time for 6 seconds, no growing', r.score == 1 && r.slowT == 6 && r.snake.length == 4 && /^SLOW TIME/.test(r.ban), r);
 await H('h.set({slowT:0}); return 1'); r = await H('return g'); ok('slow time makes a step 1.7 times as long', Math.abs(st1 / r.stepTime - 1.7) < .01, [st1, r.stepTime]);
 await H('h.set({snake:[[5,5],[4,5],[3,5],[2,5],[1,5],[1,6],[1,7],[1,8],[1,9],[1,10]], dir:[1,0], items:[{t:"berry",x:6,y:5},{t:"apple",x:15,y:15}], score:0}); h.step(); return 1'); r = await H('return g');
 ok('blueberries: 1 point and the snake is 4 shorter', r.score == 1 && r.snake.length == 7 && /^SHORTER BY 4/.test(r.ban), r);
 // wrap on the Meadow
 await H('h.set({snake:[[19,2],[18,2],[17,2],[16,2]], dir:[1,0], items:[{t:"apple",x:15,y:15}]}); h.step(); return 1'); r = await H('return g'); ok('Meadow: the dashed edge lets the snake through to the other side', r.wrap && r.snake[0].join() == '0,2' && r.lives == 3, r);
 // a bump: dazed first, then back to the start
 await H('h.set({snake:[[5,5],[5,4],[6,4],[6,5],[6,6],[5,6],[4,6]], dir:[0,1], eaten:2}); h.step(); return 1'); r = await H('return g');
 ok('biting the tail costs a life: the snake stays where it is, dazed, with a small shake', r.lives == 2 && r.dazeT > 0 && r.snake[0].join() == '5,5' && r.shT > 0 && r.pops.includes('OUCH!') && r.st == 'play', r);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); }
 await p.waitForTimeout(900); r = await H('return g');
 ok('0.7 s later it is back at the start, short, the bar keeps what was eaten, a banner counts the lives and says why', r.dazeT <= 0 && r.snake.length == 4 && r.snake[0].join() == '6,9' && r.eaten == 2 && /^2 LIVES LEFT\|You bit your own tail\|top$/.test(r.ban), r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(700);
 await H('h.set({readyT:0, lives:3, snake:[[5,5],[5,4],[6,4],[6,5],[6,6],[5,6],[4,6]], dir:[0,1]}); h.step(); return 1'); r = await H('return g');
 ok('with Animations off: the life is lost, no shake, no sparks', r.lives == 2 && r.shT <= 0 && r.parts == 0, r);
 await p.evaluate(() => { window.Arcade.lowFx = false; }); await p.waitForTimeout(900);
 // level up: the old rule (5 + 2 per level apples, +5 points), the banner at the top
 await H('h.set({readyT:0, lives:3, snake:[[5,5],[4,5],[3,5],[2,5]], dir:[1,0], items:[{t:"apple",x:6,y:5}], eaten:6, score:6}); h.step(); return 1'); r = await H('return g');
 ok('the 7th apple clears level 1: +1 +5 points, level 2 with a solid fence and rocks, banner at the top', r.level == 2 && r.score == 12 && r.eaten == 0 && r.need == 9 && !r.wrap && r.walls > 0 && /^LEVEL 2: FENCE POSTS\|The fence is solid: stay inside\|top$/.test(r.ban) && r.rec.bl == 2 && r.rec.lv == 1 && r.rec.bs == 12, r);
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); }
 await H('h.set({readyT:0, snake:[[19,2],[18,2],[17,2],[16,2]], dir:[1,0]}); h.step(); return 1'); r = await H('return g'); ok('level 2: the fence costs a life', r.lives == 2 && r.dazeT > 0 && r.whyEnd == 'You hit the fence', r);
 await p.waitForTimeout(900);
 // a look is earned at 15 points
 await H('h.set({readyT:0, snake:[[5,2],[4,2],[3,2],[2,2]], dir:[1,0], items:[{t:"gold",x:6,y:2},{t:"apple",x:15,y:16}], score:13}); h.step(); return 1'); r = await H('return g');
 ok('a best score of 15 earns the Striped look and puts it on', r.score == 16 && r.skin == 'stripe' && r.newSk == 'Striped' && r.bq.includes('NEW LOOK: STRIPED') && JSON.parse(await lsRec(p)).pk == 'stripe', r);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 // portals (level 6) and the second pair (level 8)
 await H('h.set({level:6, readyT:0, snake:[[2,3],[1,3],[0,3]], dir:[1,0], items:[{t:"apple",x:1,y:17}]}); h.step(); return 1'); r = await H('return g');
 ok('level 6: into one ring, out beside the other', r.portals == 2 && r.snake[0].join() == '17,15' && r.lives == 2, r);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 if (shot) { for (const lv of [3, 4, 5, 7, 8]) { await H('h.set({level:'+lv+', snake:[[6,9],[5,9],[4,9],[3,9]], dir:[1,0], items:[{t:"apple",x:12,y:9},{t:"shroom",x:14,y:9},{t:"berry",x:16,y:9},{t:"gold",x:18,y:9}]}); return 1'); await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-lv'+lv+'.png'), clip:clip(B)}); } }
 // save and reload in the middle
 await H('h.set({level:2, score:16, eaten:4, lives:2, snake:[[6,9],[5,9],[4,9],[3,9]], dir:[1,0], items:[{t:"apple",x:12,y:9}]}); return 1'); await p.waitForTimeout(100);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 let snap = await saved(p, app), sj = JSON.parse(snap || '{}'); ok('the snapshot is the old one (v 2: level, score, lives, eaten) with three counters added', sj.v == 2 && sj.level == 2 && sj.score == 16 && sj.lives == 2 && sj.eaten == 4 && sj.ap >= 1 && sj.gd >= 1 && sj.mx >= 4, snap);
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.snake));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back on a saved-game screen with the look still on', r.st == 'ready' && r.resumed && r.level == 2 && r.score == 16 && r.lives == 2 && r.eaten == 4 && r.skin == 'stripe', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap2 = await saved(p, app); ok('a loaded game that is closed again without playing is still saved', snap2 == snap, snap2);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p);
 await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(150); r = await H('return g'); ok('a click continues the saved game', r.st == 'play' && r.level == 2 && r.score == 16, r);
 // the last life
 await H('h.set({hold:true, readyT:0, lives:1, snake:[[19,2],[18,2],[17,2],[16,2],[15,2]], dir:[1,0]}); return 1'); await p.keyboard.down('ArrowRight'); await H('h.step(); return 1'); r = await H('return g');
 ok('the last life: game over, counted on this device, the end screen waits', r.st == 'dead' && r.lives == 0 && r.overT > 0 && r.rec.g == 1 && r.rec.bs == 16 && r.rec.ln >= 5 && r.whyEnd == 'You hit the fence', r);
 ok('a finished game is not kept as a saved game', (await p.evaluate(`(${app}.snapFn && ${app}.snapFn()) || null`)) == null);
 await p.keyboard.up('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(80); ok('an arrow or click in the first moment does not skip the end screen', (await H('return g.st')) == 'dead');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await key(p, 'ArrowUp', true); await key(p, ' ', true); await p.waitForTimeout(100); ok('a held key does not start the next game', (await H('return g.st')) == 'dead');
 // the card: records and looks
 await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the records and the earned look', r && r.sks == 'plain1,stripe1,ring0,gold0,blossom0' && /^16,2,\d+,\d+,\d+,1$/.test(r.recs), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('picking a look puts it on and keeps it', (await H('return g.skin')) == 'plain' && JSON.parse(await lsRec(p)).pk == 'plain' && (await hasCard(p)));
 await p.click('[data-sk=stripe]'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'dead');
 await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g'); ok('a fresh arrow starts a new game at level 1 with 0 points', r.st == 'play' && r.level == 1 && r.score == 0 && r.lives == 3, r);
 // a new best score is said once
 await H('h.set({hold:true, readyT:0, snake:[[5,2],[4,2],[3,2],[2,2]], dir:[1,0], items:[{t:"apple",x:6,y:2}], score:16, eaten:0}); h.step(); return 1'); r = await H('return g');
 ok('beating the old best says NEW BEST SCORE and keeps it', r.score == 17 && r.rec.bs == 17 && r.bq.concat([r.ban]).join().includes('NEW BEST SCORE'), r);
 const rec1 = await lsRec(p);
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-snake-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await p.keyboard.press(' '); await H('h.set({hold:true, readyT:0, snake:[[5,5],[4,5],[3,5],[2,5]], dir:[1,0], items:[{t:"apple",x:6,y:5}]}); h.step(); return 1'); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.st == 'play' && r2.snake.length == 5 && (await lsRec(p)) == '{broken', {bad:r.recBad, st:r2.st});
 await p.evaluate(v => localStorage.setItem('wl-snake-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, with a saved game from before this build
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{snake:{v:2, level:3, score:30, lives:2, eaten:5}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.resumed && r.level == 3 && r.score == 30 && r.lives == 2 && r.eaten == 5 && r.name == 'Crossroads', r);
 ok('phone: the board fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of swiping', r && r.l >= -1 && r.r <= r.iw + 1 && /Swipe on the board/.test(r.txt) && !/P pauses/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.evaluate(() => document.querySelector('[data-gp=sn-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap continues the game', r.st == 'play' && r.level == 3, r);
 await HM('h.set({hold:true, readyT:0}); return 1');
 await q.touchscreen.tap(...at(B, 240, 60)); await HM('h.step(); return 1'); r = await HM('return g'); ok('phone: a tap during play does not turn the snake (fingers swipe)', r.dir.x == 1 && r.snake[0].join() == '7,9', r);
 const sw = (x0, y0, x1, y1) => q.evaluate(([x0, y0, x1, y1]) => { const el = document.querySelector('[data-gp=sn-wrap] canvas'); const T = (x, y) => new Touch({identifier:3, target:el, clientX:x, clientY:y}); el.dispatchEvent(new TouchEvent('touchstart', {touches:[T(x0,y0)], changedTouches:[T(x0,y0)], bubbles:true})); el.dispatchEvent(new TouchEvent('touchmove', {touches:[T(x1,y1)], changedTouches:[T(x1,y1)], bubbles:true})); el.dispatchEvent(new TouchEvent('touchend', {touches:[], changedTouches:[T(x1,y1)], bubbles:true})); }, [x0, y0, x1, y1]);
 await sw(...at(B, 240, 300), ...at(B, 240, 120)); await q.waitForTimeout(100); await HM('h.step(); return 1'); r = await HM('return g'); ok('phone: a swipe up still turns the snake (the arcade swipe)', r.dir.y == -1, r);
 await q.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowLeft', bubbles:true, cancelable:true}))); await HM('h.step(); return 1'); r = await HM('return g');
 ok('phone: the arcade arrow buttons (key events) still turn the snake', r.dir.x == -1, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 // a saved game that cannot be read is left in the save untouched; so is a save from the Learning version
 for (const [nm, sv] of [['cannot be read', {v:2, level:'x', score:-4, lives:2}], ['is from the Learning version', {edu:1, snake:[{x:8,y:9},{x:7,y:9}], dir:{x:1,y:0}, score:3, lives:2, p:null, apples:[]}]]) {
  const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{snake:sv}}}); const HX = mk(X.p);
  await open(X.p, X.app); await resume(X.p); await X.p.waitForTimeout(800); r = await HX('return g');
  await X.p.evaluate(X.app+'.closeAll()'); await X.p.waitForTimeout(800); snap = await saved(X.p, X.app);
  ok('a saved game that ' + nm + ': a fresh start screen, and the save is left as it was', r.st == 'ready' && !r.resumed && r.bad && r.level == 1 && snap == JSON.stringify(sv), {r, snap});
  await X.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
