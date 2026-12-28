// Games Polish, lap 4: Snake (45x). The Hedgehog Orchard (a third orchard for Apple Rush: three slow hedgehogs on fixed paths that turn round when the snake is in the way and only daze), its own best, the end screen saying when an orchard opens, the card, the save after a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.snake, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('snake')`); await q.waitForTimeout(1500); await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sn-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sn-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sn-ok]').getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(),
     orch:[...c.querySelectorAll('[data-orch]')].map(e => e.dataset.orch + e.dataset.open + e.dataset.on + ':' + e.textContent).join('|'), fit:[...c.querySelectorAll('[data-orch]')].every(e => e.scrollWidth <= e.clientWidth + 1), oneRow:new Set([...c.querySelectorAll('[data-orch]')].map(e => Math.round(e.getBoundingClientRect().top))).size == 1}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sn-card]'));
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-snake-rec') || '{}'));
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('snake'"), src.indexOf("A.register('breakout'"));
 ok('no emoji or symbol characters in the Snake code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record (made before this build): the Pond Orchard picked, a pond best of 14
 const OLD = {bs:20, g:4, bl:3, ln:11, ap:30, gd:2, rb:16, rg:2, rl:9, pb:14, pg:3, po:1, pk:'stripe'};
 await p.evaluate(o => localStorage.setItem('wl-snake-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c, t0 = await tix(p, app);
 ok('an old record loads unchanged and is not rewritten; the Hedgehog Orchard is shut at a pond best of 14', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.orch == 1 && r.pOpen && !r.hOpen && r.NEED_H == 15 && JSON.stringify(await lsRec(p)) == JSON.stringify(OLD), r.rec);
 await H('h.help(1); return 1'); await p.waitForTimeout(200); c = await card(p);
 ok('the Apple Rush page: three orchards on one row, the third shut and saying how it opens; the page fits', c && /^010:Old Orchardbushes, best 16\|111:Pond Orchardponds, own best 14\|200:Hedgehog Orchard15 in the Pond Orchard$/.test(c.orch) && c.fit && c.oneRow && c.sh <= c.ch + 1 && c.okVis && /Hedgehogs keep to the worn paths/.test(c.txt) && !c.emoji, c && [c.orch, c.fit, c.oneRow, c.sh, c.ch]);
 ok('the keyboard skips the shut orchard', c.live == 'tab0,tab1,tab2,orch0,orch1,go,ok', c.live);
 await p.click('[data-orch="2"]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('a press on the shut orchard does nothing', r.orch == 1 && r.helpOpen && r.rec.po == 1, r.orch);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // 15 in the Pond Orchard opens it, and the end screen says so
 await p.click('[data-gp=sn-rgo]'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(1300); r = await H('return g');
 ok('a Pond Orchard rush runs, with no hedgehogs in it', r.mode == 'r' && r.st == 'play' && r.name == 'Pond Orchard' && r.hogs.length == 0, [r.mode, r.st, r.name, r.hogs]);
 await H('h.set({rSc:15, rT:.05, freeT:false, readyT:0}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('15 in the Pond Orchard opens the Hedgehog Orchard; only pb and pg moved', r.st == 'dead' && r.hOpen && r.rec.pb == 15 && r.rec.pg == 4 && r.rec.rb == 16 && r.rec.rg == 2 && r.rec.hb === undefined && /Hedgehog Orchard is open/.test(r.rOpenMsg) && r.orch == 1, [r.rec, r.rOpenMsg]);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // pick it with the keyboard
 await p.keyboard.press('h'); await p.waitForTimeout(200); for (let i=0;i<6;i++) await p.keyboard.press('Tab'); r = await H('return g'); ok('six Tabs (47s added the Medals tab) reach the Hedgehog Orchard button', r.foc == 'orch2' && r.helpPage == 1, r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('Enter picks it (saved as po 2): a start screen with 4 bushes, open edges and three hedgehogs', r.orch == 2 && r.rec.po == 2 && (await lsRec(p)).po == 2 && r.st == 'ready' && r.mode == 'r' && r.name == 'Hedgehog Orchard' && r.walls == 4 && r.wrap && r.hogs.length == 3 && /\|211:Hedgehog Orchardbest 0$/.test(c.orch) && r.foc == 'orch2', [r.orch, r.name, r.walls, r.hogs, c.orch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const h0 = JSON.stringify((await H('return g')).hogs);
 await p.waitForTimeout(700); ok('the hedgehogs wait on the start screen', JSON.stringify((await H('return g')).hogs) == h0);
 await p.keyboard.press(' '); await p.waitForTimeout(300); ok('and through READY', JSON.stringify((await H('return g')).hogs) == h0 && (await H('return g.readyT')) > 0);
 await p.waitForTimeout(2200); r = await H('return g');
 ok('then they walk their paths, about one square in 0.42 s', r.st == 'play' && r.hogs[0].y == 4 && r.hogs[0].x >= 4 && r.hogs[0].x <= 7 && r.hogs[1].y == 14 && r.hogs[1].x <= 15 && r.hogs[1].f == -1 && r.hogs[2].x == 15, r.hogs);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // running into a hedgehog only dazes
 await H('h.set({hold:true, readyT:0, hogs:[[10,4,1]], snake:[[9,4],[9,5],[9,6],[9,7]], dir:[1,0], items:[{t:"apple",x:1,y:1},{t:"apple",x:2,y:1},{t:"apple",x:3,y:1}]}); h.step(); return 1'); r = await H('return g');
 ok('running into a hedgehog only dazes: no life, no points lost, the hedgehog is still there', r.dazeT > 0 && r.whyEnd == 'You bumped into a hedgehog' && r.rBumps == 1 && r.st == 'play' && r.lives == 3 && r.hogs[0].x == 10 && r.snake[0][0] == 9, [r.dazeT, r.whyEnd, r.hogs[0], r.snake[0]]);
 await H('h.hogWalk(g.HSTEP); h.hogWalk(g.HSTEP); return 1'); r = await H('return g'); ok('the bumped hedgehog curls up and stays where it is for a moment', r.hogs[0].c > 0 && r.hogs[0].x == 10, r.hogs[0]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('for (let i=0;i<4;i++) h.hogWalk(g.HSTEP); return 1'); r = await H('return g'); ok('then it walks on', r.hogs[0].c <= 0 && r.hogs[0].x != 10, r.hogs[0]);
 await H('h.set({hold:false}); return 1'); await p.waitForTimeout(1000); r = await H('return g');
 ok('then the snake is back on the left, short, and the banner says why', r.dazeT <= 0 && r.snake.length == 4 && r.snake[0][1] == 9 && /BACK TO THE START\|You bumped into a hedgehog/.test(r.ban) && r.hogs.length == 3, [r.snake, r.ban]);
 // a hedgehog never walks into the snake
 await H('h.set({hold:true, readyT:0, hogs:[[6,4,1]], snake:[[7,3],[7,4],[7,5],[7,6]], dir:[0,-1]}); h.hogWalk(g.HSTEP); return 1'); r = await H('return g');
 ok('a hedgehog with the snake in its way turns round instead of walking into it', r.hogs[0].x == 5 && r.hogs[0].dx == -1 && r.hogs[0].f == -1 && r.dazeT <= 0 && r.rBumps == 1 && r.snake.length == 4, [r.hogs[0], r.dazeT]);
 await H('h.set({hogs:[[2,4,-1]], snake:[[3,3],[3,4],[3,5],[3,6]], dir:[0,-1]}); h.hogWalk(g.HSTEP); return 1'); r = await H('return g');
 ok('at the end of its path with the snake behind it, it waits', r.hogs[0].x == 2 && r.dazeT <= 0, r.hogs[0]);
 await H('h.set({hogs:[[17,4,1]], snake:[[3,9],[2,9],[1,9],[0,9]], dir:[1,0]}); h.hogWalk(g.HSTEP); return 1'); r = await H('return g');
 ok('at the end of its path it turns back', r.hogs[0].x == 16 && r.hogs[0].dx == -1, r.hogs[0]);
 await H('h.set({hogs:[[5,4,1],[12,14,-1],[15,6,1]]}); for (let i=0;i<60;i++) h.hogWalk(g.HSTEP); return 1'); r = await H('return g');
 ok('after 60 steps all three are still on their own paths', r.hogs[0].y == 4 && r.hogs[0].x >= 2 && r.hogs[0].x <= 17 && r.hogs[1].y == 14 && r.hogs[1].x >= 2 && r.hogs[1].x <= 17 && r.hogs[2].x == 15 && r.hogs[2].y >= 6 && r.hogs[2].y <= 12, r.hogs);
 // an apple under a hedgehog is not lost; apples score as in the other orchards
 await H('h.set({hogs:[[5,1,1],[12,14,-1],[15,6,1]], snake:[[5,2],[4,2],[3,2],[2,2]], dir:[1,0], items:[{t:"apple",x:6,y:2},{t:"apple",x:7,y:2},{t:"gold",x:8,y:2}]}); h.step(); h.step(); h.step(); return 1'); r = await H('return g');
 ok('apples and a golden apple score as in the other orchards (1 + 1 + 3), no arcade score', r.rSc == 5 && r.score == 0 && r.items.filter(i => i.t == 'apple').length == 3, [r.rSc, r.score, r.items.length]);
 ok('no new apple was put on a hedgehog', r.items.every(i => !r.hogs.some(o => o.x == i.x && o.y == i.y)), [r.items, r.hogs]);
 await H('h.set({hold:false}); return 1'); await p.keyboard.press('p'); await p.waitForTimeout(150); r = await H('return g'); const hp = JSON.stringify(r.hogs);
 await p.waitForTimeout(700); ok('P pauses the hedgehogs too', r.st == 'paused' && JSON.stringify((await H('return g')).hogs) == hp, r.st);
 await p.keyboard.press('p'); await p.waitForTimeout(200);
 await H('h.set({rT:.05, freeT:false, readyT:0}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('time is up: its own best (hb) and count (hg); the other orchards and Snake are as they were', r.st == 'dead' && r.rec.hb == 5 && r.rec.hg == 1 && r.rec.pb == 15 && r.rec.pg == 4 && r.rec.rb == 16 && r.rec.rg == 2 && r.rec.g == 4 && r.rec.bs == 20 && r.rec.pk == 'stripe' && r.rOpenMsg == '', r.rec);
 ok('no tickets and no saved game from the Hedgehog Orchard', (await tix(p, app)) == t0 && (await H('return h.snapNow()')) === null, [await tix(p, app), t0]);
 const keys = Object.keys((await lsRec(p))).sort().join();
 ok('the record file only gained hb and hg', keys == Object.keys(OLD).concat(['hb','hg']).sort().join(), keys);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // Snake itself is as before: a game, a save, a reload
 await H('h.mb(); return 1'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(1300); r = await H('return g');
 ok('Back to Snake: level 1, no hedgehogs, 3 lives', r.mode == 'c' && r.st == 'play' && r.level == 1 && r.hogs.length == 0 && r.name == 'Meadow', [r.mode, r.st, r.hogs.length]);
 await H('h.set({hold:true, readyT:0, snake:[[5,1],[4,1],[3,1],[2,1]], dir:[1,0], items:[{t:"apple",x:6,y:1}]}); h.step(); h.set({hold:false}); return 1'); r = await H('return g');
 ok('an apple is 1 point and 1 step on the bar, as before', r.score == 1 && r.eaten == 1 && r.need == 7, [r.score, r.eaten, r.need]);
 const snap = await H('return h.snapNow()'); ok('the saved game has the old fields only', JSON.stringify(Object.keys(snap)) == '["v","level","score","lives","eaten","ap","gd","mx"]' && snap.v == 2, snap);
 await p.evaluate(`${app}.save && ${app}.save()`); await p.waitForTimeout(1500);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload: the records, the hedgehog best and the picked orchard are kept', r.orch == 2 && r.hOpen && r.rec.hb == 5 && r.rec.hg == 1 && r.rec.pb == 15 && r.rec.rb == 16 && r.rec.bs == 20 && r.skin == 'stripe', r.rec);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a po of 2 without the pond best: the old orchard is used and nothing is rewritten
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const HX = mk(X.p); const O2 = {g:3, rb:20, pb:9, po:2};
  await X.p.evaluate(o => localStorage.setItem('wl-snake-rec', JSON.stringify(o)), O2); await open(X.p, X.app); r = await HX('return g');
  ok('po 2 with a pond best of 9: the Hedgehog Orchard stays shut, the old orchard is used, the file is untouched', !r.hOpen && r.orch == 0 && JSON.stringify(await lsRec(X.p)) == JSON.stringify(O2), [r.hOpen, r.orch]);
  await X.p.evaluate(() => localStorage.setItem('wl-snake-rec', '{broken')); await X.p.reload(); await X.p.waitForTimeout(5000); await open(X.p, X.app); r = await HX('return g');
  ok('a record file that cannot be read is left alone', r.recBad && (await X.p.evaluate(() => localStorage.getItem('wl-snake-rec'))) == '{broken', r.recBad);
  await X.b.close(); }
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-snake-rec', JSON.stringify({g:3, rb:20, pb:18, bs:40})));
 await open(q, M.app); B = await box(q); await HM('h.help(1); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Apple Rush page with three orchards sits inside the screen, on one row, nothing cut', c && c.l >= -1 && c.r <= c.iw + 1 && c.fit && c.oneRow && c.sh <= c.ch + 1 && /210:Hedgehog Orchardbest 0$/.test(c.orch), c && [c.l, c.r, c.iw, c.fit, c.oneRow, c.sh, c.ch, c.orch]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone1.png')});
 await q.tap('[data-orch="2"]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap picks the Hedgehog Orchard', r.orch == 2 && r.helpOpen, r.orch);
 await q.tap('[data-gp=sn-rgo]'); await q.waitForTimeout(300); await q.touchscreen.tap(B.x + 240*B.k, B.y + 150*B.k); await q.waitForTimeout(2200); r = await HM('return g');
 ok('phone: Play Apple Rush and a tap start it, and the hedgehogs walk', r.mode == 'r' && r.st == 'play' && r.name == 'Hedgehog Orchard' && r.hogs[0].x > 2, [r.mode, r.st, r.name, r.hogs]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone2.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
