// Games Polish, lap 5: Word Woods (48m). The Daily Page (one page of 8 words laid out from the date, a stopwatch, three stars, own records), its
// button, D and its card page, a bottom-strip line that is not said twice, the best score banked at every word, saves after a reload.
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
 const finish = (q, keep) => mk(q)(`let n = 0; for (const x of g.words) { if (x.f) continue; if (${keep || 0} && g.words.filter(y => !y.f).length - n <= ${keep || 0}) break; h.hit({x:x.x0, y:x.y0}, {x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)}); n++; } return n`);
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('words'"), src.indexOf("A.register('pipes'"));
 ok('no emoji or symbol characters in the Word Woods code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record file: the daily page is shut
 const OLD = JSON.stringify({bs:1400, br:2, w:45, rc:3, g:3, tg:1, tb:5000, j:['FOX'], pk:'berry'});
 await p.evaluate(s => localStorage.setItem('wl-words-rec', s), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), x, z, m0, s0;
 ok('a record file from before this build loads unchanged and is not rewritten on opening', r.rec.bs == 1400 && r.look == 'berry' && (await raw(p)) == OLD && !r.dayOpen, r.rec);
 ok('the start screen has a fifth button, Daily page (D), inside the board, under the other four', r.btns.length == 5 && r.btns[4].k == 'day' && r.btns[4].tx == 'Daily page (D)' && r.btns.every(bt => bt.x >= 0 && bt.x + bt.w <= 460 && bt.y + bt.h <= 580) && r.btns[4].y >= r.btns[3].y + r.btns[3].h, r.btns);
 await pic(p, B, 1);
 await p.keyboard.press('d'); await p.waitForTimeout(250); z = await card(p); r = await H('return g');
 ok('while shut, D opens the Daily page of the card: the lock line, no Play button, it fits, plain letters', z && z.tabs == '0,0,0,0,1' && z.tabY == 1 && z.tabFit && z.lock && !z.go && z.ascii && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && z.okVis && /Opens after 1 finished hidden list\. You have 0\./.test(z.txt) && /3:00 or less, three for 1:30 or less/.test(z.txt) && r.st == 'ready', z && [z.tabs, z.tabY, z.tabFit, z.lock, z.sh, z.ch, z.sw, z.cw]);
 await pic(p, B, 2);
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); z = await card(p); ok('Tab walks the five tabs and reaches Got it', z.ring == 'ok', z.ring);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'words');
 r = await H('return g'); x = r.btns[4]; await p.mouse.click(...at(B, x.x + x.w/2, x.y + x.h/2)); await p.waitForTimeout(250); z = await card(p); ok('while shut, the button opens the same page', z && z.tabs == '0,0,0,0,1' && z.lock);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('nothing was written by looking', (await raw(p)) == OLD);
 await H('h.help(1); return 1'); await p.waitForTimeout(200); z = await card(p); ok('the Clue trail page of the card no longer runs past the side of the card', z && z.tabs == '0,1,0,0,0' && z.sw <= z.cw + 1 && z.sh <= z.ch + 1, z && [z.sw, z.cw, z.sh, z.ch]); await pic(p, B, 12); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // banners are not said twice
 x = await H(`h.go(false); h.later('PAGE TEST'); h.later('PAGE TEST'); h.later('OTHER'); h.sim(.1); h.later('PAGE TEST'); const g2 = h.gp(); return [g2.ban, g2.bq.join('|')]`);
 ok('a line that is showing or waiting is not said twice', x[0] == 'PAGE TEST' && x[1] == 'OTHER', x);
 // the best score is banked at every word
 m0 = JSON.parse(await money(p, app)); x = await H(`h.set({score:1450}); const w0 = g.words.find(q => !q.f); h.hit({x:w0.x0, y:w0.y0}, {x:w0.x0 + w0.dx*(w0.wd.length-1), y:w0.y0 + w0.dy*(w0.wd.length-1)}); const g2 = h.gp(); return {bs:g2.rec.bs, score:g2.score, med:g2.med[0], bq:g2.bq.join('|') + '|' + g2.ban, found:g2.found.length, st:g2.st}`);
 ok('a word that takes the score past 1,500 banks the best score and says the bronze medal inside the page', x.st == 'play' && x.found == 1 && x.score > 1500 && x.bs == x.score && x.med == 1 && /BRONZE MEDAL: TIMED GAME/.test(x.bq) && /NEW BEST SCORE/.test(x.bq), x);
 x = JSON.parse(await raw(p)); ok('the timed game wrote only its own fields (no daily field)', x.bs > 1500 && x.w == 46 && x.dd === undefined && x.dn === undefined, x);
 // open the daily page: a finished hidden list
 await H(`h.set({timeLeft:.05}); return 1`); await p.waitForTimeout(1500); if (await H('return g.quiz')) { await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (e) e.click(); }); await p.waitForTimeout(600); }
 r = await H('return g'); ok('the timed game ends as before', r.st == 'over' && !r.day, [r.st, r.quiz]);
 await H(`h.set({overT:0, rec:{hg:1, hb0:900, hw:6}}); return 1`); r = await H('return g'); ok('one finished hidden list opens the daily page', r.dayOpen && r.DAY_NEED == 1);
 // the plan
 x = await H(`const a = h.plan(20261229), b2 = h.plan(20261229), c = h.plan(20261230); const fits = pl => pl.words.every(q => { for (let i = 0; i < q.wd.length; i++) if (pl.grid[q.y0 + q.dy*i][q.x0 + q.dx*i] != q.wd[i]) return false; return q.dx >= 0 && (q.dx || q.dy) && [[1,0],[0,1],[1,1],[1,-1]].some(d => d[0] == q.dx && d[1] == q.dy); });
   let all = true, n8 = true; for (let k = 0; k < 400; k++) { const pl = h.plan(20270101 + k); if (!fits(pl)) all = false; if (pl.words.length != 8 || new Set(pl.words.map(q => q.wd)).size != 8 || pl.grid.length != 9 || pl.grid.some(rw => rw.length != 9 || rw.some(ch => !/^[A-Z]$/.test(ch))) || pl.words.some(q => !g.bank.includes(q.wd))) n8 = false; }
   return {same:JSON.stringify(a) == JSON.stringify(b2), diff:JSON.stringify(a) != JSON.stringify(c), wa:a.words.map(q => q.wd).join(), wc:c.words.map(q => q.wd).join(), fits:fits(a) && all, n8}`);
 ok('the same date gives the same page, another date another page', x.same && x.diff && x.wa != x.wc, x);
 ok('400 dates: always 8 different bank words on a full 9 by 9 board, each really in the letters, never backwards', x.fits && x.n8, x);
 // play it
 m0 = await money(p, app); s0 = await saved(p, app);
 await H(`h.set({day:20261229}); return 1`); await p.keyboard.press('d'); await p.waitForTimeout(200); r = await H('return g');
 ok('D starts the daily page: 9 by 9, 8 words, the plan of the date, a stopwatch at zero', r.st == 'play' && r.day && r.N == 9 && r.words.length == 8 && r.dKey == 20261229 && r.tT < 1 && r.words.map(q => q.wd).join() == x.wa && /THREE STARS: 1:30 OR LESS/.test(r.ban + r.bq.join()), [r.st, r.day, r.N, r.ban]);
 B = await box(p); await pic(p, B, 3);
 x = r.words[0]; { const a = at(B, r.OX + (x.x0 + .5)*r.S, r.OY + (x.y0 + .5)*r.S), e = at(B, r.OX + (x.x0 + x.dx*(x.wd.length-1) + .5)*r.S, r.OY + (x.y0 + x.dy*(x.wd.length-1) + .5)*r.S); await p.mouse.click(...a); await p.waitForTimeout(80); await p.mouse.click(...e); await p.waitForTimeout(150); }
 r = await H('return g'); ok('two clicks mark a word of the daily page', r.found.length == 1 && r.found[0] == x.wd && r.rec.dw == 1 && /1 of 8 found/.test(r.msg), [r.found, r.msg, r.rec.dw]);
 await p.keyboard.press('b'); r = await H('return g'); ok('B pauses the stopwatch', r.paused); x = r.tT; await H('h.sim(2); return 1'); r = await H('return g'); ok('the stopwatch waits in a pause', r.paused && Math.abs(r.tT - x) < .01, [x, r.tT]);
 await pic(p, B, 4); await H('h.set({padT:0}); return 1'); await p.keyboard.press('b'); r = await H('return g'); ok('B goes on', !r.paused && r.st == 'play');
 ok('the daily page is never the saved game', JSON.stringify(await H('return h.snapNow()')) == 'null');
 // end it unfinished
 await p.keyboard.press('f'); await p.waitForTimeout(100); r = await H('return g'); ok('F ends the page with no star and no record', r.st == 'over' && r.day && !r.tWon && r.dStars == 0 && r.rec.dd === undefined && r.rec.dn === undefined, [r.st, r.rec]);
 await pic(p, B, 5);
 // a slow finish: one star
 await H('h.set({overT:0}); return 1'); await p.keyboard.press(' '); r = await H('return g'); ok('Space plays the daily page again, the same page', r.st == 'play' && r.day && r.found.length == 0 && r.words[0].wd == x0w(r), r.st); function x0w(g) { return g.words[0].wd; }
 await H('h.set({tT:200}); return 1'); await finish(p); r = await H('return g');
 ok('finished in 3:20: one star, the day and the totals are written', r.st == 'over' && r.tWon && r.dStars == 1 && r.dNewS == 1 && r.rec.dd == 20261229 && r.rec.ds == 1 && r.rec.db >= 2000 && r.rec.dg == 1 && r.rec.dt == 1 && !r.rec.d3 && r.rec.dn == 1 && r.rec.dh == r.rec.db && r.dToday.s == 1, r.rec);
 await pic(p, B, 6);
 // faster: two stars, then three
 await H('h.set({overT:0}); h.dayGo(); h.set({tT:120}); return 1'); await finish(p); r = await H('return g');
 ok('finished in 2:00: two stars, one more star in all, a new best time, the day is not counted twice', r.dStars == 2 && r.dNewS == 1 && r.tNew && r.rec.ds == 2 && r.rec.dt == 2 && r.rec.dg == 1 && r.rec.dn == 2 && r.rec.db >= 1200 && r.rec.db < 1300 && r.rec.dh == r.rec.db, r.rec);
 await H('h.set({overT:0}); h.dayGo(); h.set({tT:60}); return 1'); await finish(p); r = await H('return g');
 ok('finished in 1:00: three stars and a three-star day', r.dStars == 3 && r.rec.ds == 3 && r.rec.dt == 3 && r.rec.d3 == 1 && r.rec.dg == 1 && r.rec.dn == 3, r.rec);
 await pic(p, B, 7);
 await H('h.set({overT:0}); h.dayGo(); h.set({tT:250}); return 1'); await finish(p); r = await H('return g');
 ok('a slower page afterwards lowers nothing', r.dStars == 1 && r.dNewS == 0 && !r.tNew && r.rec.ds == 3 && r.rec.dt == 3 && r.rec.d3 == 1 && r.rec.db < 700 && r.rec.dh < 700 && r.rec.dn == 4, r.rec);
 ok('the daily page paid nothing, counted no play and no stat, and left the save alone', (await money(p, app)) == m0 && (await saved(p, app)) == s0, [m0, await money(p, app)]);
 ok('the medals were not moved by the daily page', r.med.join() == '1,0,0,1', r.med);
 // the card page with records
 await H('h.set({overT:0}); return 1'); await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="4"]'); await p.waitForTimeout(200); z = await card(p);
 ok('the Daily page of the card: three stars today, the four records, a Play button, it fits', z && z.tabs == '0,0,0,0,1' && z.pic == '3' && /^3\//.test(z.today) && z.drec.split(',').slice(0, 3).join() == '1,3,1' && z.go && !z.lock && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && z.okVis && z.ascii, z && [z.tabs, z.pic, z.today, z.drec, z.go, z.sh, z.ch]);
 await pic(p, B, 8);
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); z = await card(p); ok('Tab reaches the Play button after the five tabs', z.ring == 'dgo', z.ring);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); ok('Enter on it starts the page', r.st == 'play' && r.day && !(await hasCard(p)), r.st);
 await p.keyboard.press('f'); await p.waitForTimeout(100);
 // the next day
 await H('h.set({overT:0, day:20261230}); h.dayGo(); h.set({tT:100}); return 1'); r = await H('return g'); x = r.dToday;
 ok('the next day: another page, today has no star yet', r.dKey == 20261230 && x.s == 0 && x.b == 0, x);
 await finish(p); r = await H('return g'); ok('the next day: two stars, a second day done, the totals went up, the best time ever stayed', r.dStars == 2 && r.rec.dd == 20261230 && r.rec.ds == 2 && r.rec.dg == 2 && r.rec.dt == 5 && r.rec.d3 == 1 && r.rec.dh < 700 && r.rec.db >= 1000, r.rec);
 // a timed game is saved and loads after a reload; the records load
 await H('h.set({overT:0}); h.go(false); return 1'); await finish(p, 3); r = await H('return g'); x = {score:r.score, found:r.found.length, round:r.round};
 const recNow = await raw(p);
 await p.evaluate(app + '.closeGame && ' + app + '.closeGame()').catch(() => {}); await p.waitForTimeout(600);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(600);
 r = await H('return g'); ok('after a reload the records load unchanged', (await raw(p)) == recNow && r.rec.dg == 2 && r.rec.dt == 5 && r.dayOpen, [r.rec.dg, r.rec.dt]);
 ok('after a reload the saved timed game waits with its score, and the daily button is not offered over it', !r.resumed || (r.score == x.score && r.found.length == x.found && !r.btns.some(bt => bt.k == 'day')), [r.resumed, r.score, x]);
 console.log('saved game waiting after reload: ' + r.resumed);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(s => localStorage.setItem('wl-words-rec', s), JSON.stringify({bs:1400, br:2, w:45, rc:3, g:3, tg:1, tb:5000, hg:1, hb0:900, j:['FOX'], pk:'berry'}));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: five buttons on the board, the fifth names no key', r.st == 'ready' && r.touch && r.btns.length == 5 && r.btns[4].tx == 'Daily page' && r.dayOpen && B.w <= 391, [r.btns.map(e => e.tx), B.w]);
 await pic(q, B, 9); await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); z = await card(q);
 ok('phone: five tabs on one line, each fits its button', z && z.tabs == '1,0,0,0,0' && z.tabY == 1 && z.tabFit && z.sw <= z.cw + 1, z && [z.tabs, z.tabY, z.tabFit]);
 await q.tap('[data-tab="4"]'); await q.waitForTimeout(300); z = await card(q); ok('phone: the Daily page fits and has its Play button', z && z.tabs == '0,0,0,0,1' && z.go && z.sw <= z.cw + 1 && z.sh <= z.ch + 1, z && [z.go, z.sw, z.cw, z.sh, z.ch]);
 await pic(q, B, 10); await q.tap('[data-gp=ww-dgo]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on Play starts the daily page', r.st == 'play' && r.day && r.N == 9);
 x = r.words[1]; await q.touchscreen.tap(...at(B, r.OX + (x.x0 + .5)*r.S, r.OY + (x.y0 + .5)*r.S)); await q.waitForTimeout(120); await q.touchscreen.tap(...at(B, r.OX + (x.x0 + x.dx*(x.wd.length-1) + .5)*r.S, r.OY + (x.y0 + x.dy*(x.wd.length-1) + .5)*r.S)); await q.waitForTimeout(200);
 r = await HM('return g'); ok('phone: two taps mark a word', r.found.length == 1 && r.found[0] == x.wd, r.found); await pic(q, B, 11);
 await q.touchscreen.tap(...at(B, 400, 21)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: End page ends it', r.st == 'over' && r.day && !r.tWon);
 await HM('h.set({overT:0}); return 1'); x = r.btns[r.btns.length - 1]; await q.touchscreen.tap(...at(B, x.x + x.w/2, x.y + x.h/2)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: the Daily page button on the end screen starts it again', r.st == 'play' && r.day, [r.st, x]);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
