// Games Polish, lap 6: Stream Fixer (50n). A Medals pill on every start, saved-game and end screen, a board picker on the Mill Stream page (any fixed
// board and the next one), the Dragonfly for 6 medal points (record `df`, a switch on the Medals page, follows the turns and visits the ponds as the
// water arrives), pop-up words kept off the end screens, a tap that opens a card does not press a card button. Old records, the save, a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pipes(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('pipes')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(700); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sf-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = (B, o) => at(B, o.x + o.w/2, o.y + o.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sf-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sf-ok]').getBoundingClientRect(), fl = c.querySelector('[data-gp=sf-fly]'), pk = [...c.querySelectorAll('[data-wb]')], pr = pk.map(e => e.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), wide:[...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length,
     fly:fl ? fl.dataset.open + fl.dataset.on : null, flyTxt:fl ? fl.textContent : '', flyPic:fl ? fl.querySelectorAll('canvas').length : 0, pk:pk.map(e => e.dataset.s[0] + e.dataset.open + e.dataset.sel).join(), pkLine:pr.length == 12 && pr.every(q => Math.abs(q.top - pr[0].top) < 1.5 && q.right <= r.right)}; });
 const ls = q => q.evaluate(() => localStorage.getItem('wl-pipes-rec'));
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const relEnd = async Hq => { for (let i = 0; i < 60; i++) { if (!(await Hq('return g.rel'))) break; await Hq('h.sim(.05); return 1'); } };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pipes'"), src.indexOf("A.register('snowball'"));
 ok('no emoji or symbol characters in the Stream Fixer code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 let r, B, c;
 // ---- an old record file with 6 medal points: nothing rewritten, the pill, the switch open but off
 const REC0 = JSON.stringify({tl:12, bs:9000, lv:30, cl:6, pd:50, tr:20, g:4, pk:'bamboo', db:4, dg:5, dt:9, yd:1, yg:1, wt:5, wq:[1,3], wf:6});
 await p.evaluate(s => localStorage.setItem('wl-pipes-rec', s), REC0); await open(p, app); B = await box(p); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten; 6 points open the Dragonfly, switched off', (await ls(p)) === REC0 && r.st == 'ready' && r.skin == 'bamboo' && r.medPts == 6 && r.DF_NEED == 6 && r.dfOpen === true && r.dfOn === false, [await ls(p), r.medPts, r.dfOpen, r.dfOn]);
 ok('the Medals pill is inside the board and clear of the buttons and the title', r.XB.x >= 0 && r.XB.x + r.XB.w <= 480 && r.XB.y >= 0 && r.XB.y + r.XB.h < 60 && r.btns.every(q => q.y > r.XB.y + r.XB.h), r.XB);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...mid(B, r.XB)); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('a click on Medals opens the Medals page and starts no game', c && c.tabs == '0,0,0,1,0' && r.st == 'ready' && r.helpPage == 3, c && c.tabs);
 ok('the Medals page fits with the Dragonfly row; plain letters only', c && c.sh <= c.ch + 1 && c.okVis && c.wide == 0 && c.ascii, c && [c.sh, c.ch, c.wide]);
 ok('the Dragonfly row: open, off, a picture, it says how to call it', c && c.fly == '10' && c.flyPic == 1 && /is at home/.test(c.flyTxt), c && [c.fly, c.flyTxt]);
 await p.click('[data-gp=sf-fly]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click calls it: on, the page stays, the record gained only `df`', c && c.fly == '11' && /is with you/.test(c.flyTxt) && r.dfOn && r.rec.df === 1 && Object.keys(JSON.parse(await ls(p))).filter(k => !(k in JSON.parse(REC0))).join() == 'df', [c && c.fly, await ls(p)]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => document.activeElement && document.activeElement.dataset.gp == 'sf-fly')) break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Tab and Enter send it home; the focus stays on the switch', c && c.fly == '10' && !r.dfOn && r.rec.df === 0 && (await p.evaluate(() => document.activeElement && document.activeElement.dataset.gp == 'sf-fly')), c && c.fly);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); ok('Enter again calls it back', c && c.fly == '11', c && c.fly);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, not the game', !(await card(p)) && (await H('return g.st')) == 'ready');
 // ---- in play: the Dragonfly follows the turn; the score line is the old one
 const tk0 = await tix(p, app);
 r = await H('h.start(2,false); return h.gp()'); await p.waitForTimeout(500); r = await H('return g'); B = await box(p);
 const near = (d, x, y, s) => Math.abs(d.x - ((r.OX + (x + .5)*s) + s*.3)) < 3 && Math.abs(d.y - (r.OY + (y + .5)*s - s*.32)) < 3;
 ok('in a game it hovers by the gold frame\'s pipe', r.st == 'play' && r.dfOn && near(r.df, r.cx, r.cy, r.S), [r.df, r.cx, r.cy, r.S, r.OX]);
 const tgt = (() => { for (let y = r.N - 1; y >= 0; y--) for (let x = r.N - 1; x >= 0; x--) { const Ti = r.tiles[y][x]; if (Ti.k == 'pipe' && Ti.m != 15 && (x != r.cx || y != r.cy)) return {x, y}; } })();
 await p.mouse.click(...at(B, r.OX + (tgt.x + .5)*r.S, r.OY + (tgt.y + .5)*r.S)); await p.waitForTimeout(120); const mid1 = await H('return g.df'); await p.waitForTimeout(900); r = await H('return g');
 ok('a click turns that pipe (one move) and the Dragonfly flies over to it', r.moves == 1 && near(r.df, tgt.x, tgt.y, r.S) && !near(mid1, tgt.x, tgt.y, r.S), [mid1, r.df, tgt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const px = await p.evaluate(({x, y}) => { const cv = document.querySelector('[data-gp=sf-wrap] canvas'), k = cv.width/480, d = cv.getContext('2d').getImageData(Math.round((x - 18)*k), Math.round((y - 18)*k), Math.round(36*k), Math.round(36*k)).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 235 && d[i+1] > 230 && d[i+2] > 215) n++; return n; }, r.df);
 ok('its pale wings are on the canvas there', px > 40, px);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await H('h.set({cx:0, cy:0}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('with Animations off it sits by the pipe at once', near(r.df, 0, 0, r.S), r.df); await p.evaluate(() => { window.Arcade.lowFx = false; });
 r = await H('h.solve(); return h.gp()'); const trees = r.tiles.flat().filter(Ti => Ti.k == 'tree').length, want = Math.round(400 + 100*r.level + trees*60 + Math.max(0, r.N*r.N - r.moves)*8), sc0 = r.score;
 await H('h.release(); return 1'); await p.waitForTimeout(700); r = await H('return g'); const goal = r.tiles.flatMap((row, y) => row.map((Ti, x) => ({Ti, x, y}))).filter(o => o.Ti.k == 'pond' || o.Ti.k == 'tree');
 ok('while the water runs it is over a pond or tree', r.rel ? goal.some(o => Math.abs(r.df.x - (r.OX + (o.x + .5)*r.S)) < r.S*.8 && Math.abs(r.df.y - (r.OY + (o.y + .5)*r.S - r.S*.3)) < r.S*.8) : true, [r.rel, r.df]);
 await relEnd(H); r = await H('return g');
 ok('the fixed level pays the old score line and no more', r.score - sc0 == want && r.level == 3, [r.score - sc0, want]);
 await H('h.sim(1.2); return 1'); const snap = await H('return h.snapNow()');
 ok('the saved game has its old fields only', Object.keys(snap).join() == 'v,level,score,hearts,moves,events,N,T,srcs,speed,runT,rl,rf', Object.keys(snap));
 const saved = await H('return {level:g.level, score:g.score, tiles:JSON.stringify(g.tiles)}');
 // ---- a reload: the save waits, the Dragonfly is still called, the pill works on the saved-game screen
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g'); B = await box(p);
 ok('after a reload the saved game waits unchanged and the Dragonfly is still called', r.st == 'ready' && r.resumed && r.level == saved.level && r.score == saved.score && JSON.stringify(r.tiles) == saved.tiles && r.dfOn, [r.st, r.resumed, r.level, r.dfOn]);
 await p.mouse.click(...mid(B, r.XB)); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the pill on the saved-game screen opens the Medals page; the saved game still waits', c && c.tabs == '0,0,0,1,0' && r.resumed && r.st == 'ready', c && c.tabs);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press('n'); await p.waitForTimeout(100); await p.keyboard.press('n'); await p.waitForTimeout(250);
 // ---- Mill Stream: the board picker
 await p.keyboard.press('l'); await p.waitForTimeout(200); await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the Mill Stream page shows twelve boards on one line: par, fixed, the next one, locked', c && c.tabs == '0,0,0,0,1' && c.pkLine && c.pk == 'p10,f10,p10,f10,f10,n11,l00,l00,l00,l00,l00,l00', c && [c.pk, c.pkLine]);
 ok('the Mill Stream page still fits', c && c.sh <= c.ch + 1 && c.okVis && c.wide == 0 && /play it again/.test(c.txt), c && [c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-wb="9"]', {force:true}).catch(() => {}); await p.waitForTimeout(200); r = await H('return g');
 ok('a locked board cannot be picked', r.wPick == 0 && r.helpOpen && r.wSt == 6, [r.wPick, r.wSt]);
 await p.click('[data-wb="3"]'); await p.waitForTimeout(250); r = await H('return g');
 ok('a click on board 3 picks it and shuts the card; the start screen is Mill Stream', !r.helpOpen && r.mode == 'w' && r.st == 'ready' && r.wPick == 3 && r.wSt == 3, [r.helpOpen, r.mode, r.wPick]);
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); ok('the page marks board 3', c && c.pk.split(',')[2] == 'p11' && c.pk.split(',')[5] == 'n10', c && c.pk); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 const rec1 = JSON.parse(await ls(p));
 await p.keyboard.press('Space'); await p.waitForTimeout(250); r = await H('return g');
 ok('Space starts board 3', r.st == 'play' && r.mode == 'w' && r.wN == 3 && r.wPick == 0 && r.moves == 0, [r.st, r.wN]);
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); ok('in a game no board can be picked', c && c.pk.split(',').every(q => q[1] == '0'), c && c.pk); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await H('h.solve(); h.release(); return 1'); await relEnd(H); r = await H('return g');
 ok('board 3 fixed again: counted as a fix, the highest board is not lowered, board 4 comes', r.rec.wt == 5 && r.rec.wf == rec1.wf + 1 && r.wN == 4 && r.wDone == 1, [r.rec.wt, r.rec.wf, r.wN]);
 await H('h.sim(1.2); return 1'); await p.keyboard.press('z'); await p.waitForTimeout(100); await p.keyboard.press('z'); await p.waitForTimeout(200); r = await H('h.sim(.8); return h.gp()');
 ok('End round (asked twice): the next round starts at the first board not fixed, as before', r.st == 'over' && r.wSt == 6 && r.wNext == 6, [r.st, r.wSt]);
 B = await box(p); await p.waitForTimeout(800); await p.mouse.click(...mid(B, r.XB)); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the pill on the end screen opens the Medals page', c && c.tabs == '0,0,0,1,0' && r.st == 'over', c && c.tabs); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('no ticket was paid by any of this', (await tix(p, app)) >= tk0);
 await b.close();
 // ---- the sixth medal point earned in play
 const S2 = await L.start({ctx:{viewport:{width:1366,height:800}}}); const p2 = S2.p, H2 = mk(p2);
 const REC5 = {tl:11, bs:9000, lv:30, cl:6, pd:50, tr:20, g:4, pk:'copper', db:4, dg:5, dt:9, yd:1, yg:1};
 await p2.evaluate(s => localStorage.setItem('wl-pipes-rec', s), JSON.stringify(REC5)); await open(p2, S2.app); B = await box(p2); r = await H2('return g');
 ok('5 points: the Dragonfly row is shut and says what it takes', r.medPts == 5 && !r.dfOpen && !r.dfOn, r.medPts);
 await H2('h.help(3); return 1'); await p2.waitForTimeout(200); c = await card(p2); ok('the shut row cannot be pressed', c && c.fly == '00' && /earn 6 medal points/.test(c.flyTxt) && c.sh <= c.ch + 1, c && [c.fly, c.flyTxt]);
 await p2.click('[data-gp=sf-fly]', {force:true}).catch(() => {}); await p2.waitForTimeout(150); ok('a click on it changes nothing', (await ls(p2)) === JSON.stringify(REC5)); await p2.keyboard.press('Escape'); await p2.waitForTimeout(150);
 r = await H2('h.start(12,false); h.solve(); h.release(); return 1'); await relEnd(H2); r = await H2('return g');
 ok('level 12 fixed: the gold medal is the sixth point, the Dragonfly comes and is on', r.medPts == 6 && r.rec.df === 1 && r.dfOn && r.dfNew && r.newMed == 3 && r.skin == 'copper', [r.medPts, r.rec.df, r.dfNew, r.skin]);
 ok('its line waits in the banners', r.bq.concat([r.msg]).some(x => /DRAGONFLY/.test(x)), [r.msg, r.bq]);
 ok('the record gained only `df`', Object.keys(JSON.parse(await ls(p2))).filter(k => !(k in REC5)).join() == 'df', await ls(p2));
 await H2('h.sim(1.2); return 1'); await p2.waitForTimeout(500); B = await box(p2); if (shot) await p2.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await S2.b.close();
 // ---- earned in Dry Season: the end screen says so
 const S5 = await L.start({ctx:{viewport:{width:1366,height:800}}}); const p5 = S5.p, H5 = mk(p5);
 await p5.evaluate(() => localStorage.setItem('wl-pipes-rec', JSON.stringify({tl:8, lv:30, db:3, dg:5, dt:9, yd:4, pk:'clay'}))); await open(p5, S5.app); r = await H5('return g');
 ok('Dry Season: 5 points before the round', r.medPts == 5 && !r.dfOpen, r.medPts);
 await H5('h.swap("d"); h.startD(); return 1'); for (let i = 0; i < 4; i++) { await H5('h.solve(); h.release(); return 1'); await relEnd(H5); await H5('h.sim(1.2); return 1'); }
 r = await H5('return g'); ok('four boards in a row: silver is the sixth point and the Dragonfly comes', r.dDone == 4 && r.medPts == 6 && r.rec.df === 1 && r.dfNew && r.dfOn, [r.dDone, r.medPts, r.rec.df]);
 await p5.keyboard.press('z'); await p5.waitForTimeout(100); await p5.keyboard.press('z'); await p5.waitForTimeout(300); r = await H5('return g'); B = await box(p5);
 ok('the end screen names it under the buttons', r.st == 'over' && /A dragonfly came!/.test(r.medLine), r.medLine);
 if (shot) await p5.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await H5('h.sim(.8); h.startD(); return 1'); r = await H5('return g'); ok('the next round no longer says it; the Dragonfly stays', !r.dfNew && r.dfOn && !/dragonfly/.test(r.medLine), r.medLine);
 await S5.b.close();
 // ---- an unreadable record file is left alone
 const S3 = await L.start({ctx:{viewport:{width:1366,height:800}}}); const p3 = S3.p, H3 = mk(p3);
 await p3.evaluate(() => localStorage.setItem('wl-pipes-rec', '[1,2')); await open(p3, S3.app); B = await box(p3); r = await H3('return g');
 await p3.mouse.click(...mid(B, r.XB)); await p3.waitForTimeout(300); c = await card(p3);
 ok('an unreadable record file: the pill still opens the Medals page, the Dragonfly is shut', c && c.tabs == '0,0,0,1,0' && c.fly == '00' && r.recBad, c && [c.tabs, c.fly]);
 await p3.keyboard.press('Escape'); await p3.waitForTimeout(150); await H3('h.start(1,false); h.solve(); h.release(); return 1'); await relEnd(H3);
 ok('and the file is left as it was', (await p3.evaluate(() => localStorage.getItem('wl-pipes-rec'))) === '[1,2');
 await S3.b.close();
 // ---- a phone
 const S4 = await L.start({ctx:{...devices['iPhone 12']}}); const p4 = S4.p, H4 = mk(p4);
 await p4.evaluate(s => localStorage.setItem('wl-pipes-rec', s), REC0); await open(p4, S4.app); B = await box(p4); r = await H4('return g');
 ok('phone: the board and the pill are inside the screen', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.touch && r.XB.x + r.XB.w <= 480, [B.x, B.w, B.iw]);
 await p4.touchscreen.tap(...mid(B, r.XB)); await p4.waitForTimeout(500); c = await card(p4); r = await H4('return g');
 ok('phone: a tap on Medals opens the Medals page and presses nothing on it', c && c.tabs == '0,0,0,1,0' && c.fly == '10' && r.helpPage == 3 && r.st == 'ready', c && [c.tabs, c.fly]);
 ok('phone: the page fits', c && c.sh <= c.ch + 1 && c.wide == 0, c && [c.sh, c.ch, c.wide]);
 const tapEl = async sel => { const q = await p4.evaluate(s => { const e = document.querySelector(s), r2 = e.getBoundingClientRect(); return [r2.left + r2.width/2, r2.top + r2.height/2]; }, sel); await p4.touchscreen.tap(q[0], q[1]); await p4.waitForTimeout(350); };
 await tapEl('[data-gp=sf-fly]'); c = await card(p4); ok('phone: a tap calls the Dragonfly', c && c.fly == '11' && /Tap to send it home/.test(c.flyTxt), c && [c.fly, c.flyTxt]);
 if (shot) await p4.screenshot({path:shot.replace('.png','-7.png')});
 await tapEl('[data-tab="4"]'); c = await card(p4); ok('phone: the Mill Stream page fits with its twelve boards on one line', c && c.tabs == '0,0,0,0,1' && c.pkLine && c.sh <= c.ch + 1 && c.wide == 0, c && [c.sh, c.ch, c.pkLine]);
 if (shot) await p4.screenshot({path:shot.replace('.png','-8.png')});
 await tapEl('[data-wb="2"]'); r = await H4('return g'); ok('phone: a tap on board 2 picks it', !r.helpOpen && r.mode == 'w' && r.wPick == 2 && r.st == 'ready', [r.helpOpen, r.wPick]);
 await p4.waitForTimeout(400); await p4.touchscreen.tap(...at(B, 240, 250)); await p4.waitForTimeout(400); r = await H4('return g');
 ok('phone: a tap starts board 2 with the Dragonfly', r.st == 'play' && r.wN == 2 && r.dfOn, [r.st, r.wN]);
 const t2 = r.twins[0][0]; await p4.touchscreen.tap(...at(B, r.OX + (t2.x + .5)*r.S, r.OY + (t2.y + .5)*r.S)); await p4.waitForTimeout(900); r = await H4('return g');
 ok('phone: a tap turns the twin pair for one turn and the Dragonfly is by it', r.moves == 1 && Math.abs(r.df.x - (r.OX + (t2.x + .8)*r.S)) < 3, [r.moves, r.df]);
 if (shot) await p4.screenshot({path:shot.replace('.png','-9.png')});
 await S4.b.close();
 const bad = errs.concat(S2.errs, S3.errs, S4.errs, S5.errs).filter(e => !/Failed to load resource|favicon|firestore|net::ERR/i.test(e));
 ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
