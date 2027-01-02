// Games Polish, lap 6: Word Woods (50w). Days in a row on the Daily page (dk, dx), the Sunrise marker for 3 three-star days (picked on the Daily
// page of the card), the half-way note, the medal line of the start and end screens as a button, old records, saves after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.words(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('words')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(400); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ww-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/460}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ww-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=ww-ok]').getBoundingClientRect(), dt = c.querySelector('[data-gp=ww-dtoday]'), dp = c.querySelector('[data-gp=ww-dpic]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), tabY:new Set([...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top))).size,
     tabFit:[...c.querySelectorAll('[data-tab]')].every(e => e.scrollWidth <= e.clientWidth + 1), today:dt ? dt.dataset.s + '/' + dt.dataset.b : null, pic:dp ? dp.dataset.s : null, drec:[...c.querySelectorAll('[data-drec]')].map(e => e.dataset.drec).join(), lock:!!c.querySelector('[data-gp=ww-dlock]'), busy:!!c.querySelector('[data-gp=ww-dbusy]'), go:!!c.querySelector('[data-gp=ww-dgo]'), ring:(c.querySelector('[data-kb="1"]') || {dataset:{}}).dataset.fid || ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ww-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['words'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned, (${a}.P.hi||{}).words || 0, ((${a}.P.stats||{}).wordsFound) || 0, ((${a}.P.plays||{}).words) || 0])`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-words-rec'));
 const pic = async (q, B, n) => { if (shot) { await q.waitForTimeout(150); await q.screenshot({path:shot.replace('.png', '-' + n + '.png'), clip:clip(B)}); } };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('words'"), src.indexOf("A.register('pipes'"));
 const finish = (q, keep) => mk(q)(`let n = 0; for (const x of g.words) { if (x.f) continue; if (${keep || 0} && g.words.filter(y => !y.f).length - n <= ${keep || 0}) break; h.hit({x:x.x0, y:x.y0}, {x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)}); n++; } return n`);
 const zc = (B, z) => at(B, z.x + z.w/2, z.y + z.h - 14);
 const endTimed = async q => { await mk(q)(`h.set({timeLeft:.05}); return 1`); await q.waitForTimeout(1500); if (await mk(q)('return g.quiz')) { await q.evaluate(() => { const e = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (e) e.click(); }); await q.waitForTimeout(600); } };
 ok('no emoji or symbol characters in the Word Woods code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record file (no dk, no dx), last daily page finished on 4 January with two three-star days so far
 const OLD = JSON.stringify({bs:1400, br:2, w:45, rc:3, g:3, tg:1, tb:5000, hg:1, hb0:900, hw:6, j:['FOX'], pk:'berry', dd:20270104, ds:3, db:600, dg:2, dt:5, d3:2, dn:3, dw:20, dh:600});
 await p.evaluate(s => localStorage.setItem('wl-words-rec', s), OLD);
 await open(p, app);
 let B = await box(p), r, x, z, m0, s0;
 await H('h.set({day:20270105}); return 1'); r = await H('return g');
 ok('a record file from before this build loads unchanged and is not rewritten on opening', r.rec.bs == 1400 && r.look == 'berry' && (await raw(p)) == OLD && r.rec.dk === undefined && r.rec.dx === undefined, r.rec);
 ok('an old record that finished yesterday counts as a row of one day', r.dayRow == 1 && r.dayLong == 1 && r.SUN_NEED == 3, [r.dayRow, r.dayLong]);
 x = await H('return [h.dayBefore(20270301), h.dayBefore(20280301), h.dayBefore(20270101), h.dayBefore(20270105)]');
 ok('the day before: over a month, a leap day and a year', x.join() == '20270228,20280229,20261231,20270104', x);
 // the medal line is a button
 ok('the start screen has a press zone over the medal and its line, above the title, clear of the buttons', r.ML && r.ML.pg == 3 && r.ML.y >= 0 && r.ML.y + r.ML.h < 290 - 96 - 30 + 2 && r.btns.every(bt => bt.y > r.ML.y + r.ML.h), r.ML);
 await pic(p, B, 1);
 await p.mouse.click(...zc(B, r.ML)); await p.waitForTimeout(250); z = await card(p); r = await H('return g');
 ok('a click on the medal line opens the Medals page and starts no game', z && z.tabs == '0,0,0,1,0' && r.st == 'ready', z && z.tabs);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.mouse.click(...at(B, 230, 330)); await p.waitForTimeout(200); r = await H('return g'); ok('a click anywhere else still starts the timed game', r.st == 'play' && !r.day && !(await hasCard(p)), r.st);
 ok('in play there is no press zone', r.ML === null, r.ML);
 await endTimed(p); r = await H('return g'); ok('the timed game ends as before', r.st == 'over' && !r.day, [r.st, r.quiz]);
 await H('h.set({overT:.6}); return 1'); r = await H('return g'); await p.mouse.click(...zc(B, r.ML)); await p.waitForTimeout(100); r = await H('return g');
 ok('in the first moment of an end screen the line does nothing', !(await hasCard(p)) && r.st == 'over', r.st);
 await H('h.set({overT:0}); return 1'); await p.mouse.click(...zc(B, r.ML)); await p.waitForTimeout(250); z = await card(p); r = await H('return g');
 ok('on the end screen a click on the line opens the Medals page', z && z.tabs == '0,0,0,1,0' && r.st == 'over' && z.sh <= z.ch + 1, z && [z.tabs, z.sh, z.ch]);
 await pic(p, B, 2);
 // the Daily page of the card: six cells, the shut Sunrise marker
 await p.click('[data-tab="4"]'); await p.waitForTimeout(200); z = await card(p);
 const foot = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ww-card]'); if (!c) return null; const f = c.querySelector('[data-gp=ww-dfoot]'), s = c.querySelector('[data-sun]'), k = c.firstChild.getBoundingClientRect(); if (!f || !s) return null; const sr = s.getBoundingClientRect(), fr = f.getBoundingClientRect(); return {sun:s.dataset.sun, on:s.dataset.on, live:s.dataset.live || '', txt:s.textContent, drow:[...c.querySelectorAll('[data-drow]')].map(e => e.dataset.drow).join(), cells:c.querySelector('[data-gp=ww-drec]').children.length, inCard:sr.left >= k.left && sr.right <= k.right && fr.right <= k.right + 1, kids:f.children.length, sk:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk).join()}; });
 x = await foot(p);
 ok('the Daily page has six cells (two new: the row and the longest row) and fits', z && z.tabs == '0,0,0,0,1' && x && x.cells == 6 && x.drow == '1,1' && z.drec.split(',').length == 4 && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && z.okVis && z.ascii, [x, z && [z.sh, z.ch, z.sw, z.cw, z.drec]]);
 ok('the Sunrise marker is shut at two three-star days and says so, next to Play', x && x.sun == '0' && x.on == '0' && !x.live && /Sunrise: 2 of 3 three-star days/.test(x.txt) && x.kids == 2 && z.go && x.inCard && /3 three-star days earn the Sunrise marker/.test(z.txt) && /a missed day starts the row again/.test(z.txt), x);
 await pic(p, B, 3);
 await p.click('[data-sun]'); await p.waitForTimeout(150); r = await H('return g'); ok('a click on the shut marker picks nothing', r.look == 'berry' && r.rec.pk == 'berry');
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); z = await card(p); ok('Tab skips the shut marker and reaches Play', z.ring == 'dgo', z.ring);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); x = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ww-card] [data-sk]')].map(e => e.dataset.sk).join());
 ok('How to play keeps its six markers', x == 'leaf,berry,lake,gold,lantern,fern', x);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('nothing was written by looking', JSON.parse(await raw(p)).dk === undefined && JSON.parse(await raw(p)).pk == 'berry');
 // a daily page: the half-way note, the row, the Sunrise marker
 m0 = await money(p, app); s0 = await saved(p, app);
 await H('h.dayGo(); h.set({tT:20}); return 1'); r = await H('return g'); ok('the daily page starts', r.st == 'play' && r.day && r.dKey == 20270105 && !r.dHalf, r.st);
 await finish(p, 5); r = await H('return g'); ok('three of eight found: no half-way note yet', r.found.length == 3 && !r.dHalf && !/HALF WAY/.test(r.ban + r.bq.join()), [r.found.length, r.ban, r.bq]);
 await finish(p, 4); r = await H('return g'); ok('the fourth word says HALF WAY with three stars still in reach', r.found.length == 4 && r.dHalf && /HALF WAY: THREE STARS STILL IN REACH/.test(r.ban + '|' + r.bq.join('|')), [r.found.length, r.ban, r.bq]);
 await H('h.sim(2.5); return 1'); await pic(p, B, 4); await H('h.sim(4); return 1'); await finish(p, 3); r = await H('return g'); ok('it is said once a page', r.found.length == 5 && !/HALF WAY/.test(r.ban + r.bq.join()), [r.ban, r.bq]);
 await finish(p); r = await H('return g');
 ok('finished with three stars the day after the last one: a row of 2, longest 2', r.st == 'over' && r.tWon && r.dStars == 3 && r.rec.dd == 20270105 && r.rec.dk == 2 && r.rec.dx == 2 && r.dayRow == 2 && r.dayLong == 2 && r.rec.dg == 3, r.rec);
 ok('the third three-star day earns the Sunrise marker, which is not put on by itself', r.rec.d3 == 3 && r.tSk == 'Sunrise' && r.look == 'berry' && r.rec.pk == 'berry', [r.rec.d3, r.tSk, r.look]);
 ok('after a daily page the press zone leads to the Daily page', r.ML && r.ML.pg == 4, r.ML);
 await pic(p, B, 5);
 await H('h.set({overT:0}); return 1'); await p.mouse.click(...zc(B, r.ML)); await p.waitForTimeout(250); z = await card(p); x = await foot(p);
 ok('a click on the stars line opens the Daily page: the row is 2 and 2, the marker is open', z && z.tabs == '0,0,0,0,1' && x && x.drow == '2,2' && x.sun == '1' && x.on == '0' && x.live == '1' && /Put on the Sunrise marker/.test(x.txt) && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && x.inCard, [x, z && [z.tabs, z.sh, z.ch]]);
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); z = await card(p); ok('Tab reaches the open marker after the five tabs', z.ring == 'sun', z.ring);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); x = await foot(p); r = await H('return g'); z = await card(p);
 ok('Enter puts the Sunrise marker on, it is saved, the card stays open on the Daily page', x && x.on == '1' && /Sunrise marker \(on\)/.test(x.txt) && r.look == 'sun' && JSON.parse(await raw(p)).pk == 'sun' && z.tabs == '0,0,0,0,1' && z.ring == 'sun', [x, r.look]);
 await pic(p, B, 6);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // the same day again, the next day, a missed day
 await H('h.dayGo(); h.set({tT:30}); return 1'); await finish(p); r = await H('return g'); ok('a second page the same day does not move the row', r.rec.dk == 2 && r.rec.dx == 2 && r.rec.dn == 5 && r.rec.d3 == 3 && r.tSk == '', r.rec);
 await pic(p, B, 7);
 await H('h.set({overT:0, day:20270106}); h.dayGo(); h.set({tT:200}); return 1'); await finish(p, 4); r = await H('return g');
 ok('a slow page says HALF WAY with the words to go', /HALF WAY: 4 WORDS TO GO/.test(r.ban + '|' + r.bq.join('|')), [r.ban, r.bq]);
 await finish(p); r = await H('return g'); ok('the next day: a row of 3, longest 3', r.dStars == 1 && r.rec.dk == 3 && r.rec.dx == 3 && r.dayRow == 3, r.rec);
 await H('h.set({overT:0, day:20270107}); return 1'); r = await H('return g'); ok('the day after, before playing, the row still counts', r.dayRow == 3 && r.dayLong == 3);
 await H('h.set({day:20270108}); return 1'); r = await H('return g'); ok('after a missed day the row shows 0 and the longest row stays', r.dayRow == 0 && r.dayLong == 3, [r.dayRow, r.dayLong]);
 await H('h.dayGo(); h.set({tT:100}); return 1'); await finish(p); r = await H('return g'); ok('a page after a missed day starts a row of 1; the longest row is not lowered', r.rec.dk == 1 && r.rec.dx == 3 && r.rec.dg == 5 && r.look == 'sun', r.rec);
 ok('the daily pages paid nothing, counted no play and no stat, and left the save alone', (await money(p, app)) == m0 && (await saved(p, app)) == s0, [m0, await money(p, app)]);
 ok('the medals were not moved', r.med.join() == '0,0,0,1' && r.mPts == 1, r.med);
 // the Sunrise marker on a page of the timed game; save and reload
 await H('h.set({overT:0}); h.go(false); return 1'); await finish(p, 3); r = await H('return g'); x = {score:r.score, found:r.found.length, round:r.round};
 ok('the timed game plays with the Sunrise marker and scores as before', r.st == 'play' && r.look == 'sun' && r.score > 0 && r.found.length >= 2, [r.st, r.look, r.score]);
 await pic(p, B, 8);
 s0 = JSON.parse(await H('return JSON.stringify(h.snapNow())')); ok('the saved game has its nine old fields and no new one', Object.keys(s0).sort().join() == 'N,found,grid,round,score,timeLeft,v,wf,words', Object.keys(s0));
 const recNow = await raw(p);
 await p.evaluate(app + '.closeGame && ' + app + '.closeGame()').catch(() => {}); await p.waitForTimeout(600);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(600);
 r = await H('return g'); ok('after a reload the records load unchanged, the marker is still on', (await raw(p)) == recNow && r.rec.dk == 1 && r.rec.dx == 3 && r.look == 'sun', [r.rec.dk, r.rec.dx, r.look]);
 ok('after a reload the saved timed game waits with its score', !r.resumed || (r.score == x.score && r.found.length == x.found), [r.resumed, r.score, x]);
 console.log('saved game waiting after reload: ' + r.resumed);
 if (r.resumed) { B = await box(p); await p.mouse.click(...zc(B, r.ML)); await p.waitForTimeout(250); z = await card(p); r = await H('return g'); ok('over a waiting saved game the line opens the Medals page and the save still waits', z && z.tabs == '0,0,0,1,0' && r.resumed && r.st == 'ready', z && z.tabs); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
 // an unreadable record file
 await p.evaluate(app + '.closeGame && ' + app + '.closeGame()').catch(() => {}); await p.waitForTimeout(600);
 await p.evaluate(() => localStorage.setItem('wl-words-rec', '[1,2'));
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g');
 ok('an unreadable record file: no press zone, no row, the marker shut, the file left alone', r.recBad && r.ML === null && r.dayRow == 0 && r.look == 'leaf' && (await raw(p)) == '[1,2', [r.recBad, r.ML, r.look, await raw(p)]);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load|not readable/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(s => localStorage.setItem('wl-words-rec', s), JSON.stringify({bs:1400, br:2, w:45, rc:3, g:3, tg:1, tb:5000, hg:1, hb0:900, j:['FOX'], pk:'berry', dd:20270104, ds:3, db:600, dg:2, dt:6, d3:3, dn:3, dw:20, dh:600, dk:4, dx:9}));
 await open(q, M.app); B = await box(q); await HM('h.set({day:20270105}); return 1'); r = await HM('return g');
 ok('phone: the start screen has the press zone; a saved row of 4 and a longest row of 9 are read', r.st == 'ready' && r.touch && r.ML && r.ML.pg == 3 && r.dayRow == 4 && r.dayLong == 9 && B.w <= 391, [r.ML, r.dayRow, r.dayLong, B.w]);
 await pic(q, B, 9); await q.touchscreen.tap(...zc(B, r.ML)); await q.waitForTimeout(300); z = await card(q); r = await HM('return g');
 ok('phone: a tap on the medal line opens the Medals page', z && z.tabs == '0,0,0,1,0' && r.st == 'ready' && z.sw <= z.cw + 1, z && z.tabs);
 await q.tap('[data-tab="4"]'); await q.waitForTimeout(300); z = await card(q); x = await foot(q);
 ok('phone: the Daily page fits with six cells and the open marker beside Play', z && z.tabs == '0,0,0,0,1' && z.go && z.sw <= z.cw + 1 && z.sh <= z.ch + 1 && x && x.cells == 6 && x.drow == '4,9' && x.sun == '1' && x.inCard, [x, z && [z.sw, z.cw, z.sh, z.ch]]);
 await pic(q, B, 10); await q.tap('[data-sun]'); await q.waitForTimeout(300); x = await foot(q); r = await HM('return g'); ok('phone: a tap puts the Sunrise marker on', x && x.on == '1' && r.look == 'sun', [x, r.look]);
 await q.tap('[data-gp=ww-dgo]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on Play starts the daily page', r.st == 'play' && r.day && r.N == 9);
 x = r.words[1]; await q.touchscreen.tap(...at(B, r.OX + (x.x0 + .5)*r.S, r.OY + (x.y0 + .5)*r.S)); await q.waitForTimeout(120); await q.touchscreen.tap(...at(B, r.OX + (x.x0 + x.dx*(x.wd.length-1) + .5)*r.S, r.OY + (x.y0 + x.dy*(x.wd.length-1) + .5)*r.S)); await q.waitForTimeout(200);
 r = await HM('return g'); ok('phone: two taps mark a word with the Sunrise marker', r.found.length == 1 && r.found[0] == x.wd && r.look == 'sun', r.found); await pic(q, B, 11);
 await HM('h.set({tT:100}); return 1'); await finish(q); r = await HM('return g'); ok('phone: the page finished the day after makes the row 5 (the longest stays 9)', r.st == 'over' && r.rec.dk == 5 && r.rec.dx == 9 && r.ML && r.ML.pg == 4, r.rec);
 await HM('h.set({overT:0}); return 1'); await pic(q, B, 12); await q.touchscreen.tap(...zc(B, r.ML)); await q.waitForTimeout(300); z = await card(q); x = await foot(q);
 ok('phone: a tap on the stars line opens the Daily page with the new row', z && z.tabs == '0,0,0,0,1' && x && x.drow == '5,9', [z && z.tabs, x]);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
