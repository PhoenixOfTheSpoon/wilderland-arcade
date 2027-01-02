// Games Polish, lap 6: Trail Runner. The medal line of the start and end screens is a button (Medals, or the Daily Trail page on the daily trail),
// the Daily Trail counts days in a row (`yk`, `yx`), three new layouts from 3 January 2027 on (a hedgehog, mud, a hedgehog then a hanging log;
// older dates keep their eight), the Dawn coat for 3 three-star days, and that old records, old rules and the money are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && x.HUNT_T) x = {st:x.st, mode:x.mode, paused:x.paused, score:x.score, acorns:x.acorns, yN:x.yN, yHits:x.yHits, yStars:x.yStars, yCoat:x.yCoat, yRow:x.yRow, yBest:x.yBest, yDay:x.yDay, rec:x.rec, coat:x.coat, ML:x.ML, pops:x.pops, dist:x.dist, speed:x.speed, help:x.help, tab:x.tab}; if (x && typeof x.txt == 'string') x = Object.assign({}, x, {txt:x.txt.slice(0, 400)}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? '' : x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.runner(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('runner')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tr-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=tr-ok]').getBoundingClientRect(), a = document.activeElement, yr = c.querySelector('[data-gp=tr-yrow]'), dw = c.querySelector('[data-sk=dawn]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk).join(), row:yr ? yr.dataset.row : null, best:yr ? yr.dataset.best : null, dawn:dw ? dw.dataset.open : null, dawnTxt:dw ? dw.textContent : null, dawnIn:dw ? dw.getBoundingClientRect().bottom <= r.bottom - 2 : null,
     lock:!!c.querySelector('[data-gp=tr-ylock]'), go:!!c.querySelector('[data-gp=tr-ygo]'), foc:a && c.contains(a) ? (a.dataset.tab || a.dataset.sk || a.dataset.gp || a.textContent) : null}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-runner-rec'));
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, ${app}.P.earned])`);
 const kinds = () => H('return g.obs.map(o => ({k:o.k, x:o.x, w:o.w, vx:o.vx || 0}))');
 const finish = async (H, acorns) => { await H('h.set({acorns:' + acorns + ', dDist:9990, readyT:0}); return 1'); await W(700); return H('return g'); };
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('runner'"), src.indexOf('\n}});\n', src.indexOf("A.register('runner'")));
 ok('no emoji or symbol characters in the Trail Runner code', !/[^\x00-\x7F]/.test(blk));
 const OLD = {g:7, bs:5200, bd:400, ba:9, ac:30, td:6000, sk:'moss', hb:90, hg:3, ha:120, db:4600, dg:1, df:3, yd:20261230, ys:3, ya:80, yn:2, y3:2, yg:5};
 await p.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c; const m0 = await money();
 ok('a record file from before this build loads unchanged and is not rewritten', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await lsRec(p)) == JSON.stringify(OLD) && r.coat == 'moss' && r.med.join() == '2,1,1', r.rec);
 // ---- the medal line is a button ----
 await W(300); r = await H('return g');
 ok('start screen: the medal line has a button shape under the four buttons, inside the board', r.st == 'ready' && r.ML && r.ML.y >= r.HB.y + r.HB.h + 2 && r.ML.y + r.ML.h <= 319 && r.ML.x >= 8 && r.ML.x + r.ML.w <= 552 && /Next: the gold medal, 12,000 points\./.test(r.mline), {ML:r.ML, HB:r.HB, m:r.mline});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.ML))); await W(500); c = await card(p); r = await H('return g');
 ok('a click on it opens the Medals page (no run started), and the card stays open', c && c.tabs == '00010' && r.st == 'ready' && r.help, c);
 await p.keyboard.press('Escape'); await W(250); ok('Escape leaves the card, the game stays', !(await card(p)) && (await H('return g.st')) == 'ready');
 await p.mouse.click(...at(B, 280, 120)); await W(300); r = await H('return g'); ok('a click anywhere else still starts a run', r.st == 'play' && r.mode == 'run' && r.ML == null, r);
 await H('h.set({clear:1, lives:1, ob:{x:140}}); return 1'); await W(900); r = await H('return g');
 if (r.st == 'quiz') { await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(q => /skip|give up|no thanks|end/i.test(q.textContent)); if (bs[0]) bs[0].click(); }); await W(500); r = await H('return g'); }
 ok('the run ends as before', r.st == 'over' && r.rec.g == 8, r); const m1 = await money();
 await W(900); r = await H('return g'); ok('end screen: the line is a button again', r.ML && r.ML.y + r.ML.h <= 319, r.ML);
 await p.mouse.click(...at(B, ...mid(r.ML))); await W(500); c = await card(p); ok('and it opens the Medals page from the end screen', c && c.tabs == '00010', c);
 await p.keyboard.press('Escape'); await W(250);
 // ---- the day before, days in a row ----
 ok('the day before a date: over a month, a year and a leap day', (await H('return [h.dayBefore(20270102), h.dayBefore(20270101), h.dayBefore(20270301), h.dayBefore(20280301)].join()')) == '20270101,20261231,20270228,20280229');
 await H('h.set({day:20261231}); return 1'); r = await H('return g'); ok('yesterday was run (an old record without the new field): one day in a row counts', r.yRow == 1 && r.yBest == 1, r);
 await H('h.day(); return 1'); await W(200); let ks = await kinds();
 ok('a date before 3 January 2027 keeps the eight old layouts (no hedgehog, no mud)', ks.length >= 8 && ks.every(o => ['log', 'rock', 'branch', 'bird', 'creek'].includes(o.k)), ks.map(o => o.k));
 r = await finish(H, 3);
 ok('a trail finished the day after: two days in a row, the longest is two, only new fields added', r.st == 'over' && r.rec.yk == 2 && r.rec.yx == 2 && r.rec.yn == 3 && r.rec.yd == 20261231 && r.rec.y3 == 2 && r.rec.sk == 'moss' && !r.yCoat, r);
 await W(800); r = await H('return g'); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.ML))); await W(500); c = await card(p);
 ok('on the daily trail the line opens the Daily Trail page: days in a row, the longest, the Dawn coat still shut, it fits', c && c.tabs == '00001' && c.row == '2' && c.best == '2' && /Days in a row: 2\. Longest: 2\. The Dawn coat: 3 three-star days\. You have 2\./.test(c.txt) && c.dawn == '0' && /3 three-star days/.test(c.dawnTxt) && c.go && c.sh <= c.ch + 1 && c.okVis && c.dawnIn && !c.bad && /mud and hedgehogs/.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('Tab skips the shut Dawn coat', c.foc == 'tr-ygo', c.foc);
 await p.keyboard.press('Escape'); await W(250);
 await H('h.day(); return 1'); await W(200); r = await finish(H, 2); ok('a second trail the same day changes no count of days', r.rec.yk == 2 && r.rec.yx == 2 && r.rec.yn == 3 && r.rec.yg == 7, r.rec);
 await W(800); await H('h.set({day:20270101}); h.day(); return 1'); await W(200); r = await finish(H, 2); ok('the next day (over the new year): three in a row', r.rec.yk == 3 && r.rec.yx == 3 && r.rec.yn == 4 && r.yRow == 3, r.rec);
 await W(800); await H('h.set({day:20270102}); return 1'); r = await H('return g'); ok('a day not run yet still counts yesterday', r.yRow == 3 && r.yToday == 0, r);
 await H('h.set({day:20270104}); return 1'); r = await H('return g'); ok('after a missed day nothing counts, the longest stays', r.yRow == 0 && r.yBest == 3 && r.rec.yk == 3, r);
 // ---- the new layouts ----
 const seen = {}; let lastOk = true, hogOk = true, n10 = 0;
 for (let d = 20270103; d <= 20270114; d++) { await H('h.set({day:' + d + '}); h.day(); return 1'); ks = await kinds(); ks.forEach(o => { seen[o.k] = (seen[o.k] || 0) + 1; const x = o.k == 'hog' ? (o.x + 13 + 40*90/340)/(1 + 40/340) : o.x; if (x > 90 + 10000 - 300) lastOk = false; if (o.k == 'hog' && o.vx != 40) hogOk = false; if (o.k != 'hog' && o.vx) hogOk = false; }); if (ks.length < 8) lastOk = false;
   await H('h.pause(); h.set({pauseT:0}); h.quit(); h.quit(); return 1'); }
 r = await H('return g');
 ok('from 3 January 2027 on the trails also have hedgehogs and mud, a hedgehog walks, and nothing sits in the last stretch', seen.hog > 0 && seen.mud > 0 && seen.log > 0 && seen.creek > 0 && lastOk && hogOk && Object.keys(seen).every(k => ['log', 'rock', 'branch', 'bird', 'creek', 'hog', 'mud'].includes(k)), seen);
 ok('leaving those trails counted nothing', r.st == 'ready' && r.mode == 'run' && r.rec.yn == 4 && r.rec.yg == 8, r);
 await H('h.set({day:20270104}); h.day(); return 1'); const sg1 = JSON.stringify(await kinds()); await H('h.pause(); h.set({pauseT:0}); h.quit(); h.quit(); h.day(); return 1'); ok('the same day lays out the same trail again', sg1 == JSON.stringify(await kinds()));
 // mud and a hedgehog on the daily trail
 await W(1000); await H('h.set({clear:1, ob:{x:150, w:110, h:8, k:"mud"}}); return 1'); await W(600); r = await H('return g'); ok('mud you run into is one stumble: MUD!, the trail slows to 45%', r.yHits == 1 && r.pops.includes('MUD!') && r.speed == 153 && r.st == 'play', r);
 await W(1600); r = await H('return g'); ok('one puddle is one stumble', r.yHits == 1 && r.speed == 340, r);
 await H('h.set({clear:1, ob:{x:400, w:26, h:20, k:"hog", vx:40}}); return 1'); await W(200); const hx = await H('return g.obs[0].x'); ok('a hedgehog comes at you faster than the trail', hx < 400 - 340*.2 - 3 && hx > 400 - 380*.2 - 40, hx);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await W(900); r = await H('return g'); ok('a hedgehog you run into is a stumble: OOPS!', r.yHits == 2 && r.pops.includes('OOPS!') && r.st == 'play' && r.lives == 1, r);
 await W(1200); await H('h.set({clear:1, dDist:5000}); return 1'); await W(150); r = await H('return g'); ok('half way after a stumble: HALF WAY, said once', r.yHalf && (r.ban + '|' + r.banQ.join('|')).split('HALF WAY').length == 2 && !/PERFECT/.test(r.ban + r.banQ.join()), [r.ban, r.banQ]);
 await H('h.pause(); h.set({pauseT:0}); h.quit(); h.quit(); h.day(); h.set({readyT:0, dDist:5000}); return 1'); await W(150); r = await H('return g'); ok('half way with no stumble and no acorn left behind: PERFECT SO FAR', r.yHalf && /HALF WAY: PERFECT SO FAR/.test(r.ban + '|' + r.banQ.join('|')), [r.ban, r.banQ]);
 await H('h.pause(); h.set({pauseT:0}); h.quit(); h.quit(); return 1');
 // ---- a bot runs two of the new trails clean; the third three-star day brings the Dawn coat ----
 const bot = async day => { await H('h.set({day:' + day + '}); h.day(); return 1');
   await p.evaluate(() => { const h = () => window.Arcade._dbg.runner(); window.__bot = setInterval(() => { const x = h(), g = x.gp(); if (g.st != 'play' || g.mode != 'day') return; if (/HALF WAY/.test(g.ban || '')) window.__half = g.ban; const J = 340*2*560/1500; let duck = false;
     for (const o of g.obs) { const hang = o.k == 'branch' || o.k == 'bird'; if (hang) { if (o.x - 90 < 46 && o.x + o.w - 90 > -24) duck = true; } else { const cx = o.x + o.w/2 - 90, jj = J/2*(340 + (o.vx || 0))/340; if (cx <= jj && cx > jj - 24 && g.p.y >= 270) x.jump(); } }
     x.set({duck}); }, 8); });
   await W(31800); await p.evaluate(() => { clearInterval(window.__bot); window.Arcade._dbg.runner().set({duck:false}); }); return H('return g'); };
 const pick = []; for (let d = 20270105; d <= 20270130 && pick.length < 2; d++) { await H('h.set({day:' + d + '}); h.day(); return 1'); ks = await kinds(); const hg = ks.filter(o => o.k == 'hog').length, md = ks.filter(o => o.k == 'mud').length; await H('h.pause(); h.set({pauseT:0}); h.quit(); h.quit(); return 1'); if (hg >= 2 && md >= 1 && (!pick.length || d > pick[0] + 1)) pick.push(d); }
 ok('two dates with hedgehogs and mud to run', pick.length == 2, pick);
 r = await bot(pick[0]); await W(800);
 ok('a clean run by a bot over hedgehogs and mud gets EVERY acorn with no stumble (' + pick[0] + ')', r.st == 'over' && r.yStars == 3 && r.yHits == 0 && r.acorns == r.yN && (await p.evaluate(() => window.__half)) == 'HALF WAY: PERFECT SO FAR', [r, await p.evaluate(() => window.__half)]);
 ok('it is the third three-star day: the Dawn coat is earned and put on, a new run of days starts', r.rec.y3 == 3 && r.yCoat && r.rec.sk == 'dawn' && r.coat == 'dawn' && r.rec.yk == 1 && r.rec.yx == 3 && r.DAWN_NEED == 3, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.ML))); await W(500); c = await card(p);
 ok('the Daily Trail page shows the Dawn coat open and on, and it fits', c && c.tabs == '00001' && c.dawn == '1' && c.dawnTxt == 'Dawn' && /You have the Dawn coat on\./.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && c.dawnIn, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.click('[data-tab=help]'); await W(600); c = await card(p); ok('How to play keeps its six coats, and it fits', c.sks == 'rust,moss,dusk,gold,frost,river' && c.sh <= c.ch + 1, c);
 await p.click('[data-sk=moss]'); await W(600); r = await H('return g'); ok('another coat can be put on', r.coat == 'moss' && r.rec.sk == 'moss', r.rec);
 await p.click('[data-tab=day]'); await W(600); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('Tab reaches the open Dawn coat', c.foc == 'dawn', c.foc);
 await p.keyboard.press('Enter'); await W(300); c = await card(p); r = await H('return g'); ok('Enter puts it on, the card stays on the page with the ring on the coat', c && c.tabs == '00001' && c.foc == 'dawn' && r.coat == 'dawn' && r.rec.sk == 'dawn', [c, r.rec]);
 await p.keyboard.press('Escape'); await W(250);
 r = await bot(pick[1]); await W(800);
 ok('a second new trail is clean for the bot too (' + pick[1] + ')', r.st == 'over' && r.yStars == 3 && r.yHits == 0 && r.acorns == r.yN && r.rec.y3 == 4 && !r.yCoat, r);
 // the fox in its Dawn coat on the trail
 await H('h.set({day:20270104}); h.day(); return 1'); await W(1500); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); await H('h.pause(); h.set({pauseT:0}); h.quit(); h.quit(); return 1');
 r = await H('return g');
 ok('nothing old in the record file changed but the run and the coat', Object.keys(OLD).every(k => ['g', 'td', 'sk', 'yd', 'ys', 'ya', 'yn', 'y3', 'yg'].includes(k) || r.rec[k] === OLD[k]) && Object.keys(r.rec).filter(k => !(k in OLD)).sort().join() == 'yk,yx' && r.med.join() == '2,1,1', r.rec);
 ok('the daily trails paid no tickets and saved no game', (await money()) == m1 && (await p.evaluate(`JSON.stringify((${app}.P.saves||{})['runner'] || null)`)) == 'null', [m1, await money()]);
 // ---- a reload ----
 const before = await lsRec(p); await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g');
 ok('after a reload the records, the days in a row and the coat are there, and the file is not rewritten', (await lsRec(p)) == before && r.coat == 'dawn' && r.rec.yx == 3 && r.rec.y3 == 4, r.rec);
 // a shut daily trail: the page still fits
 await p.evaluate(() => localStorage.setItem('wl-runner-rec', JSON.stringify({g:1, bs:200})));
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); B = await box(p);
 await H('h.help("day"); return 1'); await W(500); c = await card(p);
 ok('a shut Daily Trail: the page fits with the lock line and the shut coat', c && c.lock && !c.go && c.dawn == '0' && c.row == '0' && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(250);
 // an unreadable record file
 await p.evaluate(() => localStorage.setItem('wl-runner-rec', '{oops'));
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); await W(300); r = await H('return g');
 ok('a record file that cannot be read: no line, no button, the plain coat, the file left alone', r.recBad && r.ML == null && r.coat == 'rust' && (await lsRec(p)) == '{oops', r);
 await p.mouse.click(...at(B, 280, 307)); await W(300); r = await H('return g'); ok('a click where the line would be just starts a run', r.st == 'play' && !r.help, r);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 5));
 // ---- a phone ----
 const ctx2 = await b.newContext({...devices['iPhone 12']}); await ctx2.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await ctx2.newPage(); const errs2 = []; q.on('pageerror', e => errs2.push(e.message));
 await q.addInitScript(o => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-runner-rec', JSON.stringify(o)); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); localStorage.setItem('wl-neon-told', '1'); }, Object.assign({}, OLD, {y3:3, yd:20270104, yk:2, yx:4}));
 await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await quiet(q); await open(q, app); await quiet(q);
 const H2 = mk(q); let B2 = await box(q); await H2('h.set({day:20270105}); return 1'); await q.waitForTimeout(300); r = await H2('return g');
 ok('phone: the line is there with room for a finger', r.ML && r.ML.h*B2.k + 10*B2.k >= 14 && r.touch, [r.ML, B2.k]);
 await q.touchscreen.tap(...at(B2, ...mid(r.ML))); await q.waitForTimeout(700); c = await card(q); r = await H2('return g');
 ok('phone: a tap on it opens the Medals page and the card stays open', c && c.tabs == '00010' && r.help && r.st == 'ready', c);
 await q.tap('[data-tab=day]'); await q.waitForTimeout(400); c = await card(q);
 ok('phone: the Daily Trail page fits, the Dawn coat is open, yesterday counts', c && c.tabs == '00001' && c.dawn == '1' && c.row == '2' && c.best == '4' && c.sh <= c.ch + 1 && c.l >= 0 && c.r <= c.iw + 1 && !/D or the fourth/.test(c.txt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-sk=dawn]'); await q.waitForTimeout(400); r = await H2('return g'); ok('phone: a tap puts the Dawn coat on', r.coat == 'dawn', r.rec);
 ok('no page errors on the phone', errs2.length == 0, errs2.slice(0, 5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
