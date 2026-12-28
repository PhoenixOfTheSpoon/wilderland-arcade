// Games Polish, lap 3: Snake (44g). H opens the card, Tab / Shift+Tab / Enter / Space in the card, stumps, logs and a hedge instead of rocks in some places, the Pond Orchard (a second orchard for Apple Rush with its own best), the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.snake, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('snake')`); await q.waitForTimeout(1500); await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sn-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sn-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sn-ok]').getBoundingClientRect(), a = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(), orch:[...c.querySelectorAll('[data-orch]')].map(e => e.dataset.orch + e.dataset.open + e.dataset.on + ':' + e.textContent).join('|'), ring:c.contains(a) ? a.style.outline : '', orow:(()=>{ const e = c.querySelector('[data-gp=sn-orch]'); if (!e) return null; const rr = e.getBoundingClientRect(); return [rr.left >= r.left, rr.right <= r.right]; })()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sn-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['snake'] || null)`);
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-snake-rec') || '{}'));
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('snake'"), src.indexOf("A.register('breakout'"));
 ok('no emoji or symbol characters in the Snake code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record (made before this build) loads unchanged
 const OLD = {bs:20, g:4, bl:3, ln:11, ap:30, gd:2, rb:16, rg:2, rl:9, pk:'stripe'};
 await p.evaluate(o => localStorage.setItem('wl-snake-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c, t0 = await tix(p, app);
 ok('an old record loads unchanged: same numbers, same look, the old orchard, the Pond Orchard open at 16', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'stripe' && r.orch == 0 && r.pOpen && r.NEED_P == 15 && JSON.stringify(await lsRec(p)) == JSON.stringify(OLD), r.rec);
 // H and the keyboard in the card
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('H opens How to play on the start screen', c && r.helpOpen && r.helpPage == 0 && r.st == 'ready' && /H opens this card/.test(c.txt) && /A rock, stump, log, hedge, wooden fence/.test(c.txt) && !c.emoji, c);
 ok('the How to play page still fits without scrolling', c && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 ok('the live buttons: two tabs, the open looks (locked ones left out), Got it', c && c.live == 'tab0,tab1,tab2,sk-plain,sk-stripe,ok', c && c.live);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); r = await H('return g'); c = await card(p); ok('Tab goes to the first tab with a red ring', r.foc == 'tab0' && r.kbFoc && /rgb\(200, 85, 61\)/.test(c.ring), [r.foc, c.ring]);
 await p.keyboard.press('Shift+Tab'); ok('Shift+Tab walks back round to Got it', (await H('return g.foc')) == 'ok');
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); ok('four Tabs (47s added the Medals tab): the Plain look', (await H('return g.foc')) == 'sk-plain');
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); ok('Enter picks the look and the keyboard stays on it', r.skin == 'plain' && r.helpOpen && r.foc == 'sk-plain' && r.kbFoc && r.st == 'ready', [r.skin, r.foc, r.st]);
 await p.keyboard.press('Tab'); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space picks the Striped look again', r.skin == 'stripe' && r.foc == 'sk-stripe' && r.helpOpen, [r.skin, r.foc]);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); c = await card(p);
 ok('Enter on the Apple Rush tab turns the page and stays on the tab', r.helpPage == 1 && r.foc == 'tab1' && c.live == 'tab0,tab1,tab2,orch0,orch1,go,ok', [r.helpPage, r.foc, c.live]);
 ok('the Apple Rush page: two orchards, the old one picked, and it fits', c && /^011:Old Orchardbushes, best 16\|110:Pond Orchardponds, own best 0\|200:Hedgehog Orchard15 in the Pond Orchard$/.test(c.orch) && /A bush, a pond, a hedgehog or your own tail/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && c.orow && c.orow[0] && c.orow[1] && !c.emoji, c && [c.orch, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); c = await card(p);
 ok('Space on Pond Orchard picks it (saved as po), nothing starts', r.orch == 1 && r.rec.po == 1 && (await lsRec(p)).po == 1 && r.foc == 'orch1' && r.mode == 'c' && r.st == 'ready' && /^010:.*\|111:/.test(c.orch), [r.orch, r.foc, c.orch]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g');
 ok('Enter on Play Apple Rush opens the Pond Orchard: 18 pond squares, open edges', r.mode == 'r' && r.st == 'ready' && !r.helpOpen && r.name == 'Pond Orchard' && r.walls == 18 && r.wrap && !r.kbFoc, [r.mode, r.name, r.walls]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(1300); r = await H('return g'); ok('Space starts the rush', r.st == 'play' && r.rT > 59, [r.st, r.rT]);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H does nothing while a game runs', !(await hasCard(p)) && (await H('return g.st')) == 'play');
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.set({readyT:0, snake:[[8,3],[7,3],[6,3],[5,3]], dir:[1,0], items:[{t:"apple",x:1,y:1},{t:"apple",x:2,y:1},{t:"apple",x:3,y:1}]}); h.step(); return 1'); r = await H('return g');
 ok('a pond only dazes: no life lost, the clock runs on', r.dazeT > 0 && r.whyEnd == 'You splashed into a pond' && r.rBumps == 1 && r.st == 'play' && r.lives == 3, [r.dazeT, r.whyEnd, r.rBumps]);
 await p.waitForTimeout(900); r = await H('return g'); ok('then the snake is back on the left, short', r.dazeT <= 0 && r.snake.length == 4 && r.snake[0][0] == 6 && r.snake[0][1] == 9 && /BACK TO THE START\|You splashed into a pond/.test(r.ban), [r.snake, r.ban]);
 await H('h.set({readyT:0, hold:true, snake:[[5,1],[4,1],[3,1],[2,1]], dir:[1,0], items:[{t:"apple",x:6,y:1},{t:"apple",x:7,y:1},{t:"gold",x:8,y:1}]}); h.step(); h.step(); h.step(); return 1'); r = await H('return g');
 ok('apples and a golden apple score as in the old orchard (1 + 1 + 3)', r.rSc == 5 && r.rGd == 1 && r.score == 0, [r.rSc, r.rGd, r.score]);
 await H('h.set({hold:false, rSc:7, rT:.05, freeT:false, readyT:0}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('time is up: the pond has its own best and count, the old orchard numbers are as they were', r.st == 'dead' && r.rec.pb == 7 && r.rec.pg == 1 && r.rec.rb == 16 && r.rec.rg == 2 && r.rec.g == 4 && r.rec.bs == 20, r.rec);
 ok('no tickets, no saved game from the Pond Orchard', (await tix(p, app)) == t0 && (await H('return h.snapNow()')) === null, [await tix(p, app), t0]);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('H'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('capital H on the end screen opens the Apple Rush page, with the pond best', c && r.helpPage == 1 && /111:Pond Orchardponds, own best 7/.test(c.orch) && r.st == 'dead', c && c.orch);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter with nothing in focus closes the card as before', !(await hasCard(p)) && (await H('return g.st')) == 'dead');
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card again and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'dead');
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('Tab'); await p.click('[data-orch="0"]'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('a mouse press on Old Orchard: back to the bushes on a start screen, ring off', r.orch == 0 && r.rec.po == 0 && r.mode == 'r' && r.st == 'ready' && r.name == 'Orchard' && r.walls == 10 && !r.kbFoc && r.helpOpen && /^011:/.test(c.orch), [r.orch, r.name, r.walls, r.kbFoc]);
 await p.keyboard.press(' '); await p.waitForTimeout(150); ok('Space after a mouse press closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.swap("c"); return 1'); r = await H('return g'); ok('Back to Snake: the start screen, level 1', r.mode == 'c' && r.st == 'ready' && r.level == 1 && r.ob == 'rock', [r.mode, r.st]);
 // stumps, logs and a hedge
 await p.keyboard.press(' '); await p.waitForTimeout(1300);
 for (const [lv, ob, why, sn] of [[2,'stump','You hit a stump',[[3,4],[2,4],[1,4],[1,5]]],[3,'log','You hit a log',[[2,4],[1,4],[0,4],[0,5]]],[7,'hedge','You ran into the hedge',[[1,5],[0,5],[0,6],[0,7]]],[4,'rock','You hit a rock',[[2,3],[1,3],[1,4],[1,5]]]]) {
  await H('h.set({level:'+lv+', lives:9, dazeT:0, readyT:0, hold:true, snake:[[1,9],[0,9],[0,10],[0,11]], dir:[1,0], items:[{t:"apple",x:18,y:17}]}); return 1'); await p.waitForTimeout(250);
  if (shot) await p.screenshot({path:shot.replace('.png','-lv'+lv+'.png'), clip:clip(B)});
  await H('h.set({snake:'+JSON.stringify(sn)+', dir:[1,0]}); h.step(); return 1'); r = await H('return g');
  ok('level '+lv+': '+ob+', a bump costs one life and says so', r.ob == ob && r.whyEnd == why && r.lives == 8 && r.dazeT > 0, [r.ob, r.whyEnd, r.lives]);
  await H('h.set({dazeT:0}); return 1'); }
 const snap = await H('return JSON.stringify(h.snapNow())'); ok('the Snake save has the same fields as before', /^\{"v":2,"level":4,"score":\d+,"lives":8,"eaten":\d+,"ap":\d+,"gd":\d+,"mx":\d+\}$/.test(snap), snap);
 // the save and the records over a reload
 await H('h.set({hold:false}); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const sv1 = await saved(p, app); ok('closing saves the Snake game (v 2)', /^\{"v":2,"level":4,/.test(sv1), sv1);
 await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-snake-rec')); o.po = 1; localStorage.setItem('wl-snake-rec', JSON.stringify(o)); });
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload: the saved game waits, records, the pond best and the picked orchard are kept', r.resumed && r.level == 4 && r.lives == 8 && r.orch == 1 && r.rec.pb == 7 && r.rec.pg == 1 && r.rec.rb == 16 && r.rec.bs == 20 && r.skin == 'stripe', r);
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); ok('H works on the saved-game screen too (no play button over a waiting save)', c && c.live == 'tab0,tab1,tab2,sk-plain,sk-stripe,ok', c && c.live);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'snake');
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // the Pond Orchard stays locked under 15, also when po says 1
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const HX = mk(X.p);
  await X.p.evaluate(() => localStorage.setItem('wl-snake-rec', JSON.stringify({g:3, rb:14, po:1, pb:0})));
  await open(X.p, X.app); r = await HX('return g'); ok('locked at a best rush of 14: the old orchard is used', !r.pOpen && r.orch == 0 && r.rOpen, [r.pOpen, r.orch]);
  await HX('h.help(1); return 1'); await X.p.waitForTimeout(200); c = await card(X.p);
  ok('the locked Pond Orchard says how it opens and the keyboard skips it', c && /100:Pond Orchardopens at 15 in one rush/.test(c.orch) && c.live == 'tab0,tab1,tab2,orch0,go,ok', c && [c.orch, c.live]);
  await X.p.click('[data-orch="1"]', {force:true}); await X.p.waitForTimeout(150); r = await HX('return g'); ok('a press on the locked orchard does nothing', r.orch == 0 && r.helpOpen, r.orch);
  await X.p.keyboard.press('Escape'); await X.p.waitForTimeout(150); await HX('h.swap("r"); return 1'); await X.p.keyboard.press(' '); await X.p.waitForTimeout(1300);
  await HX('h.set({readyT:0, rSc:15, rT:.05, freeT:false}); return 1'); await X.p.waitForTimeout(400); r = await HX('return g');
  ok('15 in the old orchard opens the Pond Orchard; po and the old best only went up', r.st == 'dead' && r.rec.rb == 15 && r.pOpen && r.name == 'Orchard', r.rec);
  ok('no page errors (locked page)', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4));
  await X.b.close(); }
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-snake-rec', JSON.stringify({g:3, rb:20, bs:40})));
 await open(q, M.app); B = await box(q); await HM('h.help(1); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Apple Rush page with both orchards sits inside the screen', c && c.l >= -1 && c.r <= c.iw + 1 && c.orow && c.orow[0] && c.orow[1] && /Pond Orchard/.test(c.txt), c && [c.l, c.r, c.iw, c.orow]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone1.png')});
 await q.tap('[data-orch="1"]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap picks the Pond Orchard', r.orch == 1 && r.helpOpen, r.orch);
 await q.tap('[data-gp=sn-rgo]'); await q.waitForTimeout(300); await q.touchscreen.tap(B.x + 240*B.k, B.y + 150*B.k); await q.waitForTimeout(1300); r = await HM('return g');
 ok('phone: Play Apple Rush and a tap start the Pond Orchard', r.mode == 'r' && r.st == 'play' && r.name == 'Pond Orchard', [r.mode, r.st, r.name]);
 if (shot) await q.screenshot({path:shot.replace('.png','-phone2.png')});
 await HM('h.help(0); return 1'); ok('phone: the card cannot open during play', !(await hasCard(q)));
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
