// Games Polish, lap 2: Word Woods (42u). The pause that hides the page (round button, leaving the window), the Clue Trail (12 clues, a stopwatch,
// hints, own records, pays nothing, never saved, opens after 3 finished timed games), the card's two pages, the Lantern marker, saves after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.words(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('words')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ww-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/460}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const cell = (B, r, x, y) => at(B, r.OX + (x + .5)*r.S, r.OY + (y + .5)*r.S), mid = (B, bt) => at(B, bt.x + bt.w/2, bt.y + bt.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ww-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=ww-ok]').getBoundingClientRect(), g = s => !!c.querySelector('[data-gp=' + s + ']');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), trec:[...c.querySelectorAll('[data-trec]')].map(e => e.dataset.trec).join(), lock:g('ww-tlock'), busy:g('ww-tbusy'), go:g('ww-tgo'), pic:g('ww-tpic')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ww-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['words'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned, (${a}.P.hi||{}).words || 0])`);
 const end = x => ({x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)});
 const pic = async (q, B, n) => { if (shot) { await q.waitForTimeout(150); await q.screenshot({path:shot.replace('.png', '-' + n + '.png'), clip:clip(B)}); } };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('words'"), src.indexOf("A.register('pipes'"));
 ok('no emoji or symbol characters in the Word Woods code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g'), x, z, sc, snap, t0;
 ok('the start screen has a Clue trail button in a second row', r.st == 'ready' && r.btns.map(q => q.k).join() == 'calm,help,trail,hunt,day' && !r.trailOpen && r.btns[2].y > r.btns[0].y + r.btns[0].h, r.btns);
 ok('every one of the 62 words has a clue that does not give the word away and fits the sign', r.clues == 62 && r.clueBad.length == 0, [r.clues, r.clueBad]);
 await p.mouse.click(...mid(B, r.btns[2])); r = await H('return g');
 ok('the Clue trail button is locked at first and says why', r.st == 'ready' && !r.trail && r.lockT > 0 && /3 finished timed games\. You have 0/.test(r.lockM), r.lockM);
 await pic(p, B, 1);
 await p.mouse.click(...mid(B, r.btns[0])); r = await H('return g'); ok('the Quiet walk button still says its own reason', /quiet walk opens after 3 cleared pages/.test(r.lockM) && !r.calm, r.lockM);
 // the card
 await p.mouse.click(...mid(B, r.HB)); await p.waitForTimeout(250); r = await card(p);
 ok('the card opens on How to play with two tabs, a Pause line and five markers', r && r.tabs == '1,0,0,0,0' && /Pause\. The round button by the points/.test(r.txt) && r.sks == 'leaf1,berry0,lake0,gold0,lantern0,fern0' && /3 trails/.test(r.txt) && r.ascii, r);
 ok('page 1 of the card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 await pic(p, B, 2);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); r = await card(p);
 ok('the Clue trail tab: rules, a picture, records, the lock line', r && r.tabs == '0,1,0,0,0' && /one clue at a time/.test(r.txt) && /adds 10 seconds/.test(r.txt) && /pays no points and no tickets/.test(r.txt) && /Lantern marker/.test(r.txt) && r.pic && r.trec == '0,0,0,0' && r.lock && !r.go && /You have 0/.test(r.txt) && r.ascii, r);
 ok('page 2 of the card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 await pic(p, B, 3);
 await p.focus('[data-tab="0"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await card(p);
 ok('Enter on a focused tab turns the page and does not close the card', r && r.tabs == '1,0,0,0,0', r && r.tabs);
 await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'words' && (await H('return g.st')) == 'ready');
 // the pause in a timed game
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space starts a timed game as before', r.st == 'play' && !r.trail && !r.calm && r.words.length == 6 && r.timeLeft > 118, r);
 x = r.words[0]; await p.mouse.click(...cell(B, r, x.x0, x.y0)); await p.mouse.click(...cell(B, r, end(x).x, end(x).y)); r = await H('return g'); sc = r.score;
 ok('a word scores as before (20 a letter plus the seconds left)', r.found.join() == x.wd && sc >= x.wd.length*20 + 110 && sc <= x.wd.length*20 + 120, r.score);
 await pic(p, B, 4);
 await p.mouse.click(...at(B, 333, 21)); r = await H('return g'); t0 = r.timeLeft;
 ok('the round button pauses', r.paused && r.st == 'play' && r.padT > 0, r);
 await p.mouse.click(...at(B, 230, 300)); ok('a click in the first 0.35 s does not go on', (await H('return g.paused')));
 await p.waitForTimeout(900); r = await H('return g'); ok('the clock waits in a pause', r.paused && Math.abs(r.timeLeft - t0) < .01, [t0, r.timeLeft]);
 await pic(p, B, 5);
 { const px = await p.evaluate(() => { const c = document.querySelector('[data-gp=ww-wrap] canvas'), q = c.getContext('2d'), k = c.width/460, d = q.getImageData(Math.round(60*k), Math.round(200*k), 1, 1).data, e = q.getImageData(Math.round(100*k), Math.round(516*k), 1, 1).data; return [[...d].join(), [...e].join()]; });
   ok('the PAUSED screen is solid over the page and the word list', px[0] == '1,74,56,255' && px[1] == '1,74,56,255', px); }
 snap = await H('return h.snapNow()'); ok('a paused game is saved like a running one (the old fields)', snap && Object.keys(snap).sort().join() == 'N,found,grid,round,score,timeLeft,v,wf,words' && snap.v == 1 && snap.score == sc, snap && Object.keys(snap));
 x = r.words.find(q => !q.f); await p.mouse.click(...cell(B, r, x.x0, x.y0)); r = await H('return g');
 ok('a click goes on and marks nothing', !r.paused && !r.anchor && r.found.length == 1 && r.score == sc && Math.abs(r.timeLeft - t0) < .3, r);
 await H('h.blur(); return 1'); r = await H('return g'); ok('leaving the window pauses', r.paused);
 await H('h.set({padT:0}); return 1'); await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true, cancelable:true}))); ok('an arrow key does not go on', (await H('return g.paused')));
 await p.keyboard.press(' '); r = await H('return g'); ok('Space goes on and marks nothing', !r.paused && !r.anchor && r.found.length == 1, r);
 // a paused game closed and loaded again
 await H('h.blur(); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); snap = JSON.parse(await saved(p, app));
 ok('closing a paused game saves it', snap && snap.v == 1 && snap.score == sc && snap.found.length == 1, snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload it waits on the saved screen, with no Clue trail button over it', r.st == 'ready' && r.resumed && r.score == sc && r.btns.map(q => q.k).join() == 'new,help', r.btns);
 await H('h.set({rec:{g:3}}); return 1'); await H('h.help(1); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card says a saved game is waiting and has no Walk button', r && r.busy && !r.go && !r.lock, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await H('h.go(false, true); return 1'); r = await H('return g');
 ok('the saved game goes on as a timed game', r.st == 'play' && !r.trail && r.score == sc && r.found.length == 1, r);
 // finish this timed game: the third game opens the trail
 await H('h.set({rec:{g:2}, timeLeft:.05}); return 1'); await p.waitForTimeout(1500); r = await H('return g');
 if (r.quiz) { await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await p.waitForTimeout(500); r = await H('return g'); }
 ok('the game ends as before and is the third finished game', r.st == 'over' && !r.trail && r.rec.g == 3 && r.trailOpen && r.btns.map(q => q.k).join() == 'see,calm,help,trail,hunt,day', [r.st, r.rec, r.btns]);
 const recK = o => JSON.stringify(Object.entries({...o, j:0, tb:0, tg:0, tn:0, tw:0, pk:0}).sort()); const m0 = await money(p, app), rec0 = recK(r.rec);
 await p.waitForTimeout(800); await pic(p, B, 6);
 // the clue trail
 await p.mouse.click(...mid(B, r.btns[3])); await p.waitForTimeout(150); r = await H('return g');
 ok('the Clue trail button starts a trail: 6 words, clue 1, a stopwatch from zero', r.st == 'play' && r.trail && !r.calm && r.words.length == 6 && r.tDone == 0 && r.tT < 1 && r.cur && r.cur.wd == r.words[0].wd && r.hl == 0, r);
 await pic(p, B, 7);
 x = r.words[1]; await p.mouse.click(...cell(B, r, x.x0, x.y0)); await p.mouse.click(...cell(B, r, end(x).x, end(x).y)); r = await H('return g');
 ok('a listed word that is not this clue\'s word is not marked and the line says so', r.found.length == 0 && r.tDone == 0 && r.wrong && /This clue asks for another word/.test(r.msg), r.msg);
 x = r.cur; await p.mouse.click(...cell(B, r, x.x0, x.y0)); await p.mouse.click(...cell(B, r, end(x).x, end(x).y)); r = await H('return g');
 ok('the clue\'s word is marked: clue 2 comes, the journal counts it, no points', r.found.join() == x.wd && r.tDone == 1 && r.cur.wd == r.words[1].wd && r.score == 0 && r.rec.tw == 1 && r.journal.includes(x.wd) && r.pops.includes('Found!'), r);
 t0 = r.tT; await p.keyboard.press('h'); r = await H('return g'); ok('H: a ring on the first letter and 10 seconds more', r.hl == 1 && r.tHints == 1 && r.tT >= t0 + 10 && r.tT < t0 + 10.5 && /gold ring/.test(r.msg), r);
 await pic(p, B, 8);
 await p.mouse.click(...at(B, 402, 498)); r = await H('return g'); ok('the Hint button again: the word on the sign and 20 seconds more', r.hl == 2 && r.tHints == 2 && r.tT >= t0 + 30 && r.tT < t0 + 31, r);
 await p.keyboard.press('h'); ok('no third hint', (await H('return g.tHints')) == 2);
 await pic(p, B, 9);
 await p.mouse.click(...at(B, 333, 21)); r = await H('return g'); t0 = r.tT; await p.waitForTimeout(700); r = await H('return g');
 ok('the pause stops the stopwatch of a trail', r.paused && r.tT == t0, [t0, r.tT]);
 ok('a trail is never the saved game', (await H('return h.snapNow()')) == null);
 await pic(p, B, 10);
 await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter goes on', !r.paused && r.trail);
 x = r.cur; await H(`h.hit({x:${x.x0}, y:${x.y0}}, {x:${end(x).x}, y:${end(x).y}}); return 1`); r = await H('return g'); ok('the next clue starts with no hint', r.tDone == 2 && r.hl == 0, r);
 for (let i = 0; i < 4; i++) { r = await H('return g'); x = r.cur; await H(`h.hit({x:${x.x0}, y:${x.y0}}, {x:${end(x).x}, y:${end(x).y}}); return 1`); }
 r = await H('return g'); ok('six clues clear the page: a banner, the page stays for a moment', r.tDone == 6 && r.nextT > 0 && r.st == 'play' && r.bq.concat([r.ban]).some(q => /PAGE CLEARED: 6 CLUES TO GO/.test(q)), r);
 const g1 = r.grid.join(); await p.waitForTimeout(1300); r = await H('return g'); ok('then the second page comes with six new words', r.nextT == 0 && r.words.length == 6 && r.found.length == 0 && r.grid.join() != g1 && r.cur, r);
 await H('h.set({tT:95.44}); return 1');
 for (let i = 0; i < 6; i++) { r = await H('return g'); x = r.cur; await H(`h.hit({x:${x.x0}, y:${x.y0}}, {x:${end(x).x}, y:${end(x).y}}); return 1`); }
 r = await H('return g');
 ok('twelve clues finish the trail: its own records, the time in tenths', r.st == 'over' && r.trail && r.tWon && r.tDone == 12 && r.tV >= 954 && r.tV <= 960 && r.rec.tb == r.tV && r.rec.tg == 1 && !r.rec.tn && r.rec.tw == 12 && !r.tNew, r);
 ok('no tickets, earnings, high score, timed record or save moved', (await money(p, app)) == m0 && recK(r.rec) == rec0 && (await saved(p, app)) == 'null' && r.score == 0, [await money(p, app), m0]);
 ok('the end screen offers See the page, Timed game, How to play and Quiet walk', r.btns.map(q => q.k).join() == 'see,timed,help,calm,hunt,day', r.btns);
 await p.waitForTimeout(900); await pic(p, B, 11);
 // again, faster and with no hint: a new best; the third trail earns the Lantern
 await p.keyboard.press(' '); r = await H('return g'); ok('Space walks a new trail', r.st == 'play' && r.trail && r.tDone == 0 && r.tHints == 0, r);
 await H('h.set({rec:{tg:2}}); return 1');
 for (let i = 0; i < 12; i++) { r = await H('return g'); if (!r.cur) { await H('h.sim(1); return 1'); r = await H('return g'); } x = r.cur; await H(`h.hit({x:${x.x0}, y:${x.y0}}, {x:${end(x).x}, y:${end(x).y}}); return 1`); }
 r = await H('return g');
 ok('a faster trail with no hint: NEW BEST TIME, the no-hint count, the Lantern marker put on', r.st == 'over' && r.tWon && r.tNew && r.rec.tb == r.tV && r.tV < 954 && r.rec.tg == 3 && r.rec.tn == 1 && r.tSk == 'Lantern' && r.look == 'lantern' && r.rec.pk == 'lantern', r);
 await p.waitForTimeout(900); await pic(p, B, 12);
 await H('h.help(0); return 1'); await p.waitForTimeout(200); r = await card(p); ok('the card shows the Lantern open and still fits', r && r.sks.endsWith('lantern1,fern0') && r.sh <= r.ch + 1, r); await pic(p, B, 13);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); r = await card(p); ok('the Clue trail page shows the records and a Walk button', r && r.go && !r.lock && r.trec.split(',').slice(1).join() == '3,1,24' && r.sh <= r.ch + 1, r);
 await p.click('[data-gp=ww-tgo]'); await p.waitForTimeout(200); r = await H('return g'); ok('the Walk button starts a trail', r.st == 'play' && r.trail && !(await hasCard(p)), r);
 x = r.cur; await H(`h.hit({x:${x.x0}, y:${x.y0}}, {x:${end(x).x}, y:${end(x).y}}); return 1`); await pic(p, B, 14);
 await p.mouse.click(...at(B, 402, 21)); r = await H('return g'); ok('End trail ends it with no record', r.st == 'over' && r.trail && !r.tWon && r.rec.tg == 3 && r.tDone == 1, r);
 await p.waitForTimeout(900); await pic(p, B, 15);
 r = await H('return g'); await p.mouse.click(...mid(B, r.btns[1])); r = await H('return g'); ok('Timed game starts a timed game from nothing', r.st == 'play' && !r.trail && r.score == 0 && r.timeLeft > 119, r);
 x = r.words[0]; await H(`h.hit({x:${x.x0}, y:${x.y0}}, {x:${end(x).x}, y:${end(x).y}}); return 1`); r = await H('return g'); ok('and it scores as before', r.score >= x.wd.length*20 + 110 && r.found.length == 1 && r.rec.w >= 2, r.score);
 await pic(p, B, 16);
 // close in a trail, reload
 await H('h.set({timeLeft:.05}); return 1'); await p.waitForTimeout(1500); if (await H('return g.quiz')) { await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await p.waitForTimeout(500); }
 await p.waitForTimeout(900); r = await H('return g'); await p.mouse.click(...mid(B, r.btns.find(q => q.k == 'trail'))); r = await H('return g'); ok('a trail from the timed end screen', r.st == 'play' && r.trail, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('closing in a trail saves nothing', (await saved(p, app)) == 'null');
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await p.waitForTimeout(600); r = await H('return g');
 ok('after a reload the records and the Lantern are still there', r.st == 'ready' && !r.resumed && r.rec.tg == 3 && r.rec.tn == 1 && r.look == 'lantern' && r.trailOpen, r.rec);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone, an old save and an old record file
 const old = {v:1, N:8, grid:['FOXABCDE','OWLFGHIJ','ABCDEFGH','IJKLMNOP','RSTUWYAB','CDEFGHIJ','KLMNOPRS','TUWYABCD'].map(s => s.split('')), words:[{wd:'FOX', x0:0, y0:0, dx:1, dy:0}, {wd:'OWL', x0:0, y0:1, dx:1, dy:0}], found:['FOX'], score:170, round:1, timeLeft:88};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{words:old}}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-words-rec', JSON.stringify({bs:900, br:2, w:41, rc:4, g:5, j:['FOX','OWL'], pk:'berry'})));
 await open(q, M.app); await resume(q); await q.waitForTimeout(1200); B = await box(q); r = await HM('return g');
 ok('phone: an old save and an old record file load unchanged', r.st == 'ready' && r.resumed && r.score == 170 && r.found.join() == 'FOX' && r.rec.bs == 900 && r.rec.w == 41 && r.look == 'berry' && r.trailOpen && B.w <= 391, [r.st, r.rec, B.w]);
 await q.touchscreen.tap(...at(B, 230, 200)); r = await HM('return g'); ok('phone: a tap goes on with the saved game', r.st == 'play' && !r.resumed && r.timeLeft > 87, r);
 await q.touchscreen.tap(...at(B, 333, 21)); r = await HM('return g'); ok('phone: a tap on the round button pauses', r.paused);
 await q.waitForTimeout(500); if (shot) await q.screenshot({path:shot.replace('.png', '-p1.png'), clip:clip(B)});
 await q.touchscreen.tap(...at(B, 230, 300)); r = await HM('return g'); ok('phone: a tap goes on and marks nothing', !r.paused && !r.anchor && r.found.length == 1, r);
 await HM('h.hit({x:0, y:1}, {x:2, y:1}); return 1'); await q.waitForTimeout(1300); r = await HM('return g'); ok('phone: the old page clears and page 2 comes', r.round == 2 && r.found.length == 0 && r.score > 170, r);
 await HM('h.set({timeLeft:.05}); return 1'); await q.waitForTimeout(1500); if (await HM('return g.quiz')) { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await q.waitForTimeout(500); }
 await q.waitForTimeout(900); r = await HM('return g'); await q.touchscreen.tap(...mid(B, r.btns.find(z2 => z2.k == 'trail'))); await q.waitForTimeout(150); r = await HM('return g');
 ok('phone: a tap on Clue trail starts a trail', r.st == 'play' && r.trail && r.cur, [r.st, r.btns]);
 await q.touchscreen.tap(...at(B, 402, 498)); r = await HM('return g'); ok('phone: a tap on the Hint button gives the hint', r.hl == 1 && r.tHints == 1, r);
 x = r.cur; await q.touchscreen.tap(...cell(B, r, x.x0, x.y0)); await q.touchscreen.tap(...cell(B, r, end(x).x, end(x).y)); r = await HM('return g'); ok('phone: first letter, then last letter marks the clue\'s word', r.tDone == 1 && r.found.length == 1, r);
 if (shot) { await q.waitForTimeout(200); await q.screenshot({path:shot.replace('.png', '-p2.png'), clip:clip(B)}); }
 await q.touchscreen.tap(...at(B, 402, 21)); await q.waitForTimeout(900); await HM('h.help(1); return 1'); await q.waitForTimeout(250); r = await card(q);
 ok('phone: the Clue trail page of the card fits and says nothing about keys', r && r.sh <= r.ch + 1 && r.okVis && !/\(or H\)/.test(r.txt), r && [r.sh, r.ch, r.okVis]);
 if (shot) await q.screenshot({path:shot.replace('.png', '-p3.png'), clip:clip(B)});
 await q.evaluate(() => document.querySelector('[data-tab="0"]').click()); await q.waitForTimeout(250); r = await card(q); ok('phone: page 1 of the card fits', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 // a record file that cannot be read is left alone and the trail stays closed
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); await X.p.evaluate(() => localStorage.setItem('wl-words-rec', '[1,2')); await open(X.p, X.app); const HX = mk(X.p); r = await HX('return g');
   ok('an unreadable record file: the trail stays closed and the file is left as it was', r.recBad && !r.trailOpen && (await X.p.evaluate(() => localStorage.getItem('wl-words-rec'))) == '[1,2', r.rec);
   await X.p.evaluate(X.app+'.closeAll()'); await X.p.waitForTimeout(500); ok('  also after closing the game', (await X.p.evaluate(() => localStorage.getItem('wl-words-rec'))) == '[1,2'); await X.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
