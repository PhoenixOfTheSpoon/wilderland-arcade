// Games Polish, lap 3: Stream Fixer (44j). The keyboard on the start screens and the card (H, D, B, Q, Tab and Enter), the DAILY BOARD (one board a day,
// turns against par, stamps, turns kept on this device, opens after 3 fixed streams, no points, no tickets, never in the save), the Birch pipes, a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pipes(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('pipes')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(600); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sf-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const mid = (B, bt) => at(B, bt.x + bt.w/2, bt.y + bt.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sf-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sf-ok]').getBoundingClientRect(), d = s => c.querySelector('[data-gp=' + s + ']'), fe = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), trec:[...c.querySelectorAll('[data-trec]')].map(e => e.dataset.trec).join(), stamps:d('sf-stamps') ? d('sf-stamps').dataset.v : null, lock:d('sf-tlock') ? d('sf-tlock').textContent : null, go:d('sf-tgo') ? d('sf-tgo').textContent : null,
     foc:fe && c.contains(fe) ? (fe.dataset.tab != null ? 'tab' + fe.dataset.tab : fe.dataset.sk ? 'sk-' + fe.dataset.sk : fe.dataset.gp || 'other') : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sf-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pipes'] || null)`);
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const rot = m => ((m << 1) | (m >> 3)) & 15;
 const relEnd = async Hq => { for (let i = 0; i < 40; i++) { if (!(await Hq('return g.rel'))) break; await Hq('h.sim(.05); return 1'); } };
 const plan = r => { const a = []; let need = 0; for (let y = 0; y < r.N; y++) for (let x = 0; x < r.N; x++) { const T = r.tiles[y][x]; if (T.k == 'valve') { if (!T.open) { a.push([x, y, 0]); need++; } continue; } let k = 0, m = T.m; while (m != T.sol && k < 4) { m = rot(m); k++; } if (k == 3) { a.push([x, y, 1]); need++; } else { for (let i = 0; i < k; i++) a.push([x, y, 0]); need += k; } } return {a, need}; };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pipes'"), src.indexOf("A.register('snowball'"));
 ok('no emoji or symbol characters in the Stream Fixer code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 await open(p, app);
 let B = await box(p), r = await H('return g'), c, pl;
 const tk0 = await tix(p, app);
 ok('start screen: two locked buttons under the old ones, all inside the board', r.st == 'ready' && r.mode == 'c' && r.showMB && !r.dOpen && !r.tOpen && r.MB2.y >= r.MB.y + r.MB.h && r.MB2.y + r.MB2.h < 600 && r.btns.map(q => q.k).join() == 'sp,help', [r.MB, r.MB2]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the keyboard
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('H opens How to play on its first page, with three tabs and six pipe looks', c && c.tabs == '1,0,0,0,0' && c.sks == 'clay1,bamboo0,copper0,gold0,stone0,birch0' && /Daily: 3 days/.test(c.txt) && /so does Q/.test(c.txt), c && [c.tabs, c.sks]);
 ok('the first page still fits without scrolling', c && c.sh <= c.ch + 1 && c.okVis && c.l >= 0 && c.r <= c.iw, c && [c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p);
 ok('Tab walks the card: the third stop is the Daily Board tab', c && c.foc == 'tab2', c && c.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('Enter presses the tab the keyboard is on: the Daily Board page, the card stays, the focus follows', c && c.tabs == '0,0,1,0,0' && r.helpOpen && r.helpPage == 2 && c.foc == 'tab2' && r.st == 'ready', c && [c.tabs, c.foc]);
 ok('locked: the page says what opens it, shows 7 empty stamps and fits', c && /Fix 3 streams/.test(c.lock) && /0 of 3/.test(c.lock) && !c.go && c.stamps == '0000000' && c.trec == '0,0,0' && c.sh <= c.ch + 1 && c.okVis && /no tickets/.test(c.txt) && /same for everyone/.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(200); c = await card(p);
 ok('Shift+Tab and Space press the Dry Season tab', c && c.tabs == '0,1,0,0,0' && c.foc == 'tab1', c && [c.tabs, c.foc]);
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await H('return g');
 ok('H closes the card again, nothing started', !(await hasCard(p)) && r.st == 'ready' && r.mode == 'c');
 await p.keyboard.press('b'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('B while locked opens the Daily Board page', c && c.tabs == '0,0,1,0,0' && r.mode == 'c', c && c.tabs);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('d'); await p.waitForTimeout(200); c = await card(p); ok('D while locked opens the Dry Season page', c && c.tabs == '0,1,0,0,0', c && c.tabs);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); ok('Enter with no card button in focus closes the card and starts nothing', !r.helpOpen && r.st == 'ready');
 ok('the Daily Board cannot be started while it is locked', (await H('return [h.swap("t"), h.startT()].join()')) == 'false,false' && (await H('return g.mode')) == 'c');
 // ---- Q stops the Speedrun clock
 await p.keyboard.press('s'); await p.waitForTimeout(150); await p.keyboard.press('q'); r = await H('return g');
 ok('Q pauses a Speedrun', r.st == 'play' && r.speed && r.paused, [r.st, r.paused]);
 await H('h.set({padT:0}); return 1'); await p.keyboard.press('q'); r = await H('return g'); ok('Q goes on again', !r.paused && r.moves == 0);
 await p.keyboard.press('b'); r = await H('return g'); ok('B does nothing during play (46b: H now opens the card in a game, see gp-pipes-lap4.js)', !r.helpOpen && r.st == 'play' && r.mode == 'c');
 // ---- three fixed streams open the Daily Board
 const sc = []; for (let i = 0; i < 3; i++) { await H('h.solve(); h.release(); return 1'); await relEnd(H); sc.push(await H('return g.score')); await H('h.sim(1.2); return 1'); }
 r = await H('return g'); ok('three streams fixed (points as before) open the Daily Board, not Dry Season', r.rec.lv == 3 && r.tOpen && !r.dOpen && r.level == 4 && sc[2] > sc[1] && sc[1] > sc[0] && sc[0] > 0, [r.rec, sc]);
 await H('h.set({hearts:1}); h.release(); return 1'); await relEnd(H); await p.waitForTimeout(300);
 // the Learning question may be up at no hearts: end the game through the hook instead
 r = await H('return g'); if (r.st == 'play') { await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g'); if (r.resumed) { await p.keyboard.press('n'); await p.waitForTimeout(100); await p.keyboard.press('n'); await p.waitForTimeout(150); } }
 await H('h.sim(1); return 1'); r = await H('return g'); const sv1 = JSON.stringify(await H('return h.snapNow()'));
 ok('back on a start or end screen with both buttons showing', r.st != 'play' && r.showMB && !r.resumed, [r.st, r.showMB, r.resumed]);
 let score0 = r.score;
 await p.keyboard.press('b'); await p.waitForTimeout(150); r = await H('return g');
 ok('B chooses the Daily Board (its own start screen, one button, a way back)', r.mode == 't' && r.st == 'ready' && r.btns.map(q => q.k).join() == 'help' && r.showMB, [r.mode, r.st]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('s'); await p.keyboard.press('1'); r = await H('return g'); ok('S and 1 start nothing on the Daily Board screen', r.st == 'ready' && r.mode == 't');
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); ok('H on this screen opens the Daily Board page with a chosen note', c && c.tabs == '0,0,1,0,0' && /is chosen/.test(c.go), c && [c.tabs, c.go]); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press('b'); await p.waitForTimeout(100); r = await H('return g'); ok('B again goes back to Stream Fixer', r.mode == 'c' && r.st == 'ready');
 await p.mouse.click(...mid(B, r.MB2)); await p.waitForTimeout(150); r = await H('return g'); ok('a click on the second button chooses the Daily Board too', r.mode == 't' && r.st == 'ready');
 const tk1 = await tix(p, app);
 await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await H('return g'); pl = plan(r); const first = JSON.stringify(r.tiles.map(q => q.map(T => [T.k, T.sol])));
 ok('Space starts today: par is the turns its answer needs, 0 turns, no clock, says so', r.st == 'play' && r.mode == 't' && r.moves == 0 && pl.need > 0 && r.tNeed == pl.need && r.tDay == r.today && !r.speed && /par is \d+ turns/.test(r.msg) && r.N >= 6, [r.tNeed, pl.need, r.msg, r.N]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); r = await H('return g'); ok('releasing too early costs nothing and says what is missing', !r.rel && r.moves == 0 && /Not yet: .*costs nothing/.test(r.msg), r.msg);
 // two turns, then leave and come back
 const two = pl.a.slice(0, 2); for (const [x, y, ccw] of two) await H(`h.tap(${x}, ${y}, ${ccw}); return 1`); r = await H('return g'); const mid1 = JSON.stringify(r.tiles.map(q => q.map(T => T.m)));
 ok('every turn is kept in the records on this device', r.moves == 2 && r.rec.yp && r.rec.yp.d == r.today && r.rec.yp.mv == 2 && r.rec.yp.m.length == r.N * r.N, r.rec.yp);
 ok('the Daily Board is never in the save', JSON.stringify(await H('return h.snapNow()')) == sv1, sv1);
 await H('for (let i = 0; i < 30; i++) h.tap(two[0] ? 0 : 0, 0); return 1'.replace('two[0] ? 0 : 0', '0')); r = await H('return g');
 ok('no beaver, rock, frost or sludge ever comes here', r.tiles.flat().filter(T => T.beaver || T.rock || T.frozen || T.dirty).length == 0 && r.events == 0, r.events);
 await H('h.restart(); return 1'); r = await H('return g'); ok('Start over asks twice', r.askRe > 0 && r.moves >= 2 && /Start over again/.test(r.msg), r.msg);
 await H('h.restart(); return 1'); r = await H('return g'); ok('  the second press puts every pipe back: 0 turns, the same board', r.moves == 0 && r.st == 'play' && JSON.stringify(r.tiles.map(q => q.map(T => [T.k, T.sol]))) == first && r.rec.yp.mv == 0);
 for (const [x, y, ccw] of two) await H(`h.tap(${x}, ${y}, ${ccw}); return 1`);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 if (r.resumed) { await p.keyboard.press('n'); await p.waitForTimeout(100); await p.keyboard.press('n'); await p.waitForTimeout(150); }
 await p.keyboard.press('b'); await p.waitForTimeout(100); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g');
 score0 = r.score;
 ok('after a reload today comes back as it was left: the same pipes, 2 turns', r.st == 'play' && r.mode == 't' && r.moves == 2 && JSON.stringify(r.tiles.map(q => q.map(T => T.m))) == mid1 && /as you left it: 2 turns/.test(r.msg), [r.st, r.mode, r.moves, r.msg]);
 pl = plan(r); for (const [x, y, ccw] of pl.a) await H(`h.tap(${x}, ${y}, ${ccw}); return 1`); r = await H('return g');
 ok('the answer takes exactly par', r.done && r.moves == r.tNeed, [r.done, r.moves, r.tNeed]);
 await p.keyboard.press('Enter'); await relEnd(H); await p.waitForTimeout(150); r = await H('return g');
 ok('fixed at par: a day, a gold stamp, the fewest turns, no points, the kept turns are cleared', r.st == 'over' && r.tPar && r.tNew && r.rec.yd == 1 && r.rec.yg == 1 && r.tb == r.tNeed && r.yh.join() == String(r.today) && r.yq.join() == String(r.today) && !r.rec.yp && r.score == score0 && r.overT > 0 && r.rec.lv == 3, [r.st, r.rec, r.tb]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('Space'); r = await H('return g'); ok('the end screen waits 0.7 s before a key counts', r.st == 'over');
 await H('h.sim(.8); return 1'); await p.keyboard.press('Space'); await p.waitForTimeout(120); r = await H('return g');
 ok('Space plays today again: the same board, fresh', r.st == 'play' && r.moves == 0 && JSON.stringify(r.tiles.map(q => q.map(T => [T.k, T.sol]))) == first);
 pl = plan(r); const spare = pl.a[0]; await H(`h.tap(${spare[0]}, ${spare[1]}); h.tap(${spare[0]}, ${spare[1]}); h.tap(${spare[0]}, ${spare[1]}); h.tap(${spare[0]}, ${spare[1]}); return 1`);
 for (const [x, y, ccw] of pl.a) await H(`h.tap(${x}, ${y}, ${ccw}); return 1`); await H('h.release(); return 1'); await relEnd(H); r = await H('return g');
 ok('a second fix the same day over par: still 1 day, 1 gold stamp, the fewest turns stay', r.st == 'over' && !r.tPar && !r.tNew && r.rec.yd == 1 && r.rec.yg == 1 && r.tb == r.tNeed && r.moves == r.tNeed + 4 && r.yh.length == 1, [r.rec, r.tb, r.moves]);
 // the next two days (the test moves the calendar)
 await H('h.sim(.8); h.set({dayOff:1}); return 1'); await p.keyboard.press('Space'); await p.waitForTimeout(120); r = await H('return g'); const d0 = r.today - 1;
 ok('the next day is another board', r.st == 'play' && r.tDay == d0 + 1 && JSON.stringify(r.tiles.map(q => q.map(T => [T.k, T.sol]))) != first && r.moves == 0 && r.tb == 0, [r.tDay, d0]);
 pl = plan(r); await H(`h.tap(${pl.a[0][0]}, ${pl.a[0][1]}); h.tap(${pl.a[0][0]}, ${pl.a[0][1]}); h.tap(${pl.a[0][0]}, ${pl.a[0][1]}); h.tap(${pl.a[0][0]}, ${pl.a[0][1]}); return 1`);
 for (const [x, y, ccw] of pl.a) await H(`h.tap(${x}, ${y}, ${ccw}); return 1`); await H('h.release(); return 1'); await relEnd(H); r = await H('return g');
 ok('fixed over par: a blue stamp (a day, no gold)', r.rec.yd == 2 && r.rec.yg == 1 && !r.tPar && r.tNew && r.yh.length == 2 && r.yq.length == 1 && r.skin != 'birch', r.rec);
 await H('h.sim(.8); h.set({dayOff:2}); return 1'); await p.keyboard.press('Space'); await p.waitForTimeout(120); r = await H('return g'); pl = plan(r);
 for (const [x, y, ccw] of pl.a) await H(`h.tap(${x}, ${y}, ${ccw}); return 1`); await H('h.release(); return 1'); await relEnd(H); await p.waitForTimeout(150); r = await H('return g');
 ok('the third day fixed earns the Birch pipes', r.rec.yd == 3 && r.rec.yg == 2 && r.skin == 'birch' && r.newSk == 'Birch' && r.rec.pk == 'birch', r.rec);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('no tickets and no points came from the Daily Board', (await tix(p, app)) == tk1 && r.score == score0, [await tix(p, app), tk1]);
 await H('h.sim(.8); return 1'); await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('the page shows three stamps (gold, blue, gold today), the records, and fits', c && c.stamps == '0000212' && c.trec == '3,2,' + r.tNeed && c.sh <= c.ch + 1 && c.okVis, c && [c.stamps, c.trec, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-tab="0"]').click()); await p.waitForTimeout(200); c = await card(p);
 ok('the first page shows the Birch pipes open and still fits', c && /birch1/.test(c.sks) && c.sh <= c.ch + 1 && c.okVis, c && [c.sks, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await H('h.restart(); h.restart(); return 1');
 // a spoiled keep is not used
 await H('g.rec.yp = {d:g.today, mv:5, m:[99]}; return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g');
 if (r.resumed) { await p.keyboard.press('n'); await p.waitForTimeout(100); await p.keyboard.press('n'); await p.waitForTimeout(150); }
 await H('h.set({dayOff:2}); h.swap("t"); h.startT(); return 1'); r = await H('return g'); ok('kept turns that do not fit the board are not used: a fresh board', r.st == 'play' && r.moves == 0 && r.mode == 't', [r.st, r.moves]);
 await H('h.restart(); h.restart(); return 1');
 // back to Stream Fixer: plays as before
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g');
 if (r.resumed) { await p.keyboard.press('n'); await p.waitForTimeout(100); await p.keyboard.press('n'); await p.waitForTimeout(150); }
 await p.keyboard.press('Space'); await p.waitForTimeout(120); r = await H('return g');
 ok('Stream Fixer plays as before: hearts, points from 0, the unlocked level', r.st == 'play' && r.mode == 'c' && r.level == r.unl && r.hearts == 3 && r.score == 0, [r.level, r.hearts, r.score]);
 await H('h.solve(); h.release(); return 1'); await relEnd(H); r = await H('return g'); ok('  and a fixed level still pays points', r.score > 0 && r.rec.lv == 4, [r.score, r.rec.lv]);
 await H('h.sim(1.2); return 1'); const before = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = JSON.parse(await saved(p, app));
 ok('closing saves the Stream Fixer game with the old fields only', snap && snap.v == 2 && snap.level == before.level && snap.score == before.score && Object.keys(snap).sort().join() == 'N,T,events,hearts,level,moves,rf,rl,runT,score,speed,srcs,v', snap && Object.keys(snap));
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload: the saved game waits, the stamps, records and Birch pipes are kept', r.st == 'ready' && r.resumed && r.level == before.level && r.score == before.score && r.rec.yd == 3 && r.rec.yg == 2 && r.yh.length == 3 && r.skin == 'birch' && r.rec.lv == 4 && JSON.stringify(r.tiles) == JSON.stringify(before.tiles), [r.st, r.resumed, r.rec, r.skin]);
 ok('over a waiting saved game there is no way into the Daily Board', !r.showMB && (await H('return [h.swap("t"), h.startT()].join()')) == 'false,false');
 const bad = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 await b.close();
 // ---- a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); let MBx = await box(q); await HM('h.set({rec:{lv:3}}); return 1'); r = await HM('return g');
 ok('phone: the board fits, the Daily Board button is open and has no key in its words', MBx.x >= -1 && MBx.x + MBx.w <= MBx.iw + 1 && r.touch && r.tOpen && r.showMB && !/\(H\)/.test(r.btns.map(q => q.tx).join()), MBx);
 await q.touchscreen.tap(...mid(MBx, r.MB2)); await q.waitForTimeout(150); if (shot) await q.screenshot({path:shot.replace('.png','-11.png'), clip:clip(MBx)});
 await q.touchscreen.tap(...at(MBx, 240, 560)); await q.waitForTimeout(150); r = await HM('return g');
 ok('phone: two taps start today', r.st == 'play' && r.mode == 't' && /par is/.test(r.msg), [r.st, r.mode, r.msg]);
 pl = plan(r); const t0 = pl.a[0]; await q.touchscreen.tap(...at(MBx, r.OX + (t0[0] + .5)*r.S, r.OY + (t0[1] + .5)*r.S)); r = await HM('return g');
 ok('phone: a tap turns a pipe and it is kept', r.moves == 1 && r.rec.yp && r.rec.yp.mv == 1, [r.moves, r.rec.yp && r.rec.yp.mv]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png'), clip:clip(MBx)});
 await HM('h.restart(); h.restart(); return 1'); pl = plan(await HM('return g')); for (const [x, y, ccw] of pl.a) await HM(`h.tap(${x}, ${y}, ${ccw}); return 1`); await HM('h.release(); return 1'); await relEnd(HM); await HM('h.sim(.8); h.help(2); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Daily Board page fits and speaks of a finger', c && c.sh <= c.ch + 1 && c.okVis && c.l >= -1 && c.r <= c.iw + 1 && /Hold a pipe/.test(c.txt) && c.stamps == '0000002', c && [c.sh, c.ch, c.l, c.r, c.stamps]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png'), clip:clip(MBx)});
 await q.evaluate(() => document.querySelector('[data-tab="0"]').click()); await q.waitForTimeout(200); c = await card(q); ok('phone: the first page fits', c && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 const badM = M.errs.filter(e => !/Failed to load/.test(e)); ok('phone: no page errors', badM.length == 0, badM.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
