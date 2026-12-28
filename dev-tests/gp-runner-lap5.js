// Games Polish, lap 5: Trail Runner (48j). THE DAILY TRAIL (a fourth game laid out from the date, three stars, its own record fields, nothing paid,
// never saved), Q pauses, L or the button leaves a paused hunt / dash / daily trail (asked twice, nothing counted), I opens the card, the banner
// line holds eight without repeats, a fifth tab and a fourth button, and that the old records, the old rules and a saved run are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && x.HUNT_T) x = {st:x.st, mode:x.mode, paused:x.paused, sureT:x.sureT, score:x.score, acorns:x.acorns, yN:x.yN, yHits:x.yHits, yStars:x.yStars, yNewS:x.yNewS, yDay:x.yDay, yToday:x.yToday, rec:x.rec, ban:x.ban, banQ:x.banQ, pops:x.pops, dist:x.dist, speed:x.speed, nobs:x.nobs, nitems:x.nitems, help:x.help, tab:x.tab}; if (x && typeof x.txt == 'string') x = Object.assign({}, x, {txt:x.txt.slice(0, 300)}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? '' : x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.runner(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('runner')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tr-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=tr-ok]').getBoundingClientRect(), a = document.activeElement, yp = c.querySelector('[data-gp=tr-ypics]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), tabR:[...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top)).join(','), tabIn:[...c.querySelectorAll('[data-tab]')].every(e => e.getBoundingClientRect().right <= r.right - 3),
     stars:yp ? [...yp.querySelectorAll('[data-star]')].map(e => e.dataset.on).join('') : null, today:yp ? yp.dataset.today : null, yrec:yp ? [...yp.querySelectorAll('[data-yrec]')].map(e => e.dataset.yrec + '=' + e.textContent).join(' ') : null,
     lock:!!c.querySelector('[data-gp=tr-ylock]'), go:!!c.querySelector('[data-gp=tr-ygo]'), foc:a && c.contains(a) ? (a.dataset.tab || a.dataset.sk || a.dataset.gp || a.textContent) : null}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-runner-rec'));
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, ${app}.P.earned])`);
 const sig = () => H('return g.obs.map(o => o.k + Math.round(o.x + g.dist)).join() + "|" + g.items.length');
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('runner'"), src.indexOf('\n}});\n', src.indexOf("A.register('runner'")));
 ok('no emoji or symbol characters in the Trail Runner code', !/[^\x00-\x7F]/.test(blk));
 const OLD = {g:7, bs:5200, bd:400, ba:9, ac:30, td:6000, sk:'moss', hb:90, hg:3, ha:120, db:4600, dg:1, df:3};
 await p.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c; const m0 = await money();
 ok('a record file from before this build loads unchanged and is not rewritten', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await lsRec(p)) == JSON.stringify(OLD) && r.coat == 'moss' && r.med.join() == '2,1,1', r.rec);
 await W(300); r = await H('return g');
 ok('start screen: four buttons in one row inside the board, none over another, the Daily Trail open after one dash', r.st == 'ready' && r.yOpen && r.DAY_NEED == 1 && r.HB.x >= 8 && r.HN.x >= r.HB.x + r.HB.w + 5 && r.HD.x >= r.HN.x + r.HN.w + 5 && r.HY.x >= r.HD.x + r.HD.w + 5 && r.HY.x + r.HY.w <= 552 && r.HY.y == r.HB.y, {HB:r.HB, HN:r.HN, HD:r.HD, HY:r.HY});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card: I opens it, five tabs, the Daily Trail page ----
 await p.keyboard.press('i'); await W(500); c = await card(p);
 ok('I opens How to play: five tabs on one line inside the card, it still fits, the pause line names Q', c && c.tabs == '10000' && new Set(c.tabR.split(',')).size == 1 && c.tabIn && c.sh <= c.ch + 1 && /Pause\. The round button next to the score, or Q\./.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-tab=day]'); await W(300); c = await card(p);
 ok('the Daily Trail page: the rules, no star yet, the records, a start button, it fits, no symbol characters', c && c.tabs == '00001' && /1,000 metres at dawn/.test(c.txt) && /Three with every acorn and not one stumble/.test(c.txt) && /pays no points or tickets and is not saved/.test(c.txt) && /D or the fourth button/.test(c.txt) && c.stars == '000' && c.today == '0' && c.yrec == 'ya=none yet yn=0 y3=0' && c.go && !c.lock && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(250); ok('Escape leaves the card, the game stays', !(await card(p)) && (await H('return g.st')) == 'ready');
 // ---- the daily trail ----
 await H('h.set({day:20261228}); return 1'); await p.keyboard.press('d'); await W(300); r = await H('return g'); const s1 = await sig();
 ok('D starts the Daily Trail: one fixed speed, the whole trail laid out, the acorns counted, a banner', r.st == 'play' && r.mode == 'day' && r.yDay == 20261228 && r.yN >= 30 && r.nitems == r.yN && r.nobs >= 8 && r.readyT > 0 && /TODAY: \d+ ACORNS/.test(r.ban + r.banQ.join()), r);
 ok('everything on it is a log, a rock, a hanging log, a bird or a creek, and nothing sits in the last stretch', r.obs.every(o => ['log', 'rock', 'branch', 'bird', 'creek'].includes(o.k) && o.x < 90 + 10000 - 400), r.obs.map(o => o.k + Math.round(o.x)));
 await W(1500); r = await H('return g'); ok('it runs at 340 after READY', r.speed == 340 && r.DAY_S == 340 && r.dist > 100, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // Q pauses; L leaves (asked twice, not in the first 0.35 s)
 await p.keyboard.press('q'); await W(60); await p.keyboard.press('l'); r = await H('return g'); ok('Q pauses; L in the first moment does nothing', r.paused && r.st == 'play' && r.sureT == 0, r);
 await W(500); const d0 = (await H('return g.dist')); await p.keyboard.press('l'); await W(100); r = await H('return g'); ok('L asks first: still paused, nothing moved', r.paused && r.sureT > 0 && r.mode == 'day' && r.dist == d0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('l'); await W(200); r = await H('return g'); ok('L again leaves: back on the start screen, nothing counted, the record file untouched', r.st == 'ready' && r.mode == 'run' && !r.paused && (await lsRec(p)) == JSON.stringify(OLD), r);
 await p.keyboard.press('d'); await W(300); const s2 = await sig(); ok('the same day lays out the same trail again', s1 == s2 && s1.length > 50, [s1.slice(0, 80), s2.slice(0, 80)]);
 await p.keyboard.press('q'); await W(500); await p.keyboard.press(' '); await W(200); r = await H('return g'); ok('Space goes on after a pause, with READY', !r.paused && r.readyT > 0 && r.mode == 'day', r);
 // a bump is a stumble that only slows; a creek is one splash
 await W(900); await H('h.set({clear:1, ob:{x:140}}); return 1'); await W(500); r = await H('return g'); ok('a log is a stumble: OOPS, the trail slows to 45%, nothing ends', r.st == 'play' && r.yHits == 1 && r.speed == 153 && r.pops.includes('OOPS!') && r.lives == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await W(1300); await H('h.set({ob:{x:150, w:84, h:8, k:"creek"}}); return 1'); await W(900); r = await H('return g'); ok('a creek is one splash', r.yHits == 2 && r.pops.includes('SPLASH!'), r);
 await W(1200); await H('h.set({acorns:g.yN, dDist:9990}); return 1'); await W(600); r = await H('return g');
 ok('the gate ends it: two stumbles are one star even with every acorn; the day is written with new fields only', r.st == 'over' && r.yStars == 1 && r.yNewS && r.rec.yd == 20261228 && r.rec.ys == 1 && r.rec.ya == r.yN && r.rec.yn == 1 && r.rec.yg == 1 && !r.rec.y3 && Object.keys(OLD).every(k => r.rec[k] === OLD[k]), r);
 await W(800); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // one stumble: two stars
 await p.keyboard.press(' '); await W(1200); r = await H('return g'); ok('Space runs it again', r.st == 'play' && r.mode == 'day' && r.yHits == 0 && r.acorns == 0, r);
 await H('h.set({clear:1, ob:{x:140}}); return 1'); await W(1700); await H('h.set({acorns:3, dDist:9990}); return 1'); await W(600); r = await H('return g');
 ok('one stumble is two stars; the best acorns of the day stay', r.st == 'over' && r.yStars == 2 && r.rec.ys == 2 && r.rec.ya == r.yN && r.rec.yn == 1 && r.rec.yg == 2 && !r.rec.y3, r);
 // a bot runs the whole trail: jump when a thing on the ground is half a jump away, duck under what hangs
 await W(800); await p.keyboard.press(' '); await W(300);
 await p.evaluate(() => { const h = () => window.Arcade._dbg.runner(); window.__bot = setInterval(() => { const x = h(), g = x.gp(); if (g.st != 'play' || g.mode != 'day') return; const J = 340*2*560/1500; let duck = false;
   for (const o of g.obs) { const hang = o.k == 'branch' || o.k == 'bird'; if (hang) { if (o.x - 90 < 46 && o.x + o.w - 90 > -24) duck = true; } else if (!o.__j) { const cx = o.x + o.w/2 - 90; if (cx <= J/2 && cx > J/2 - 24 && g.p.y >= 270) x.jump(); } }
   x.set({duck}); }, 8); });
 await W(31500); await p.evaluate(() => { clearInterval(window.__bot); window.Arcade._dbg.runner().set({duck:false}); }); r = await H('return g');
 ok('a clean run by a bot gets EVERY acorn with no stumble: three stars (the layout can be done)', r.st == 'over' && r.yStars == 3 && r.yHits == 0 && r.acorns == r.yN && r.rec.ys == 3 && r.rec.y3 == 1 && r.rec.yn == 1 && r.rec.yg == 3, r);
 await W(800); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('the daily trail paid no tickets and saved no game', (await money()) == m0 && (await p.evaluate(`JSON.stringify((${app}.P.saves||{})['runner'] || null)`)) == 'null', [m0, await money()]);
 // a worse run later the same day lowers nothing
 await p.keyboard.press(' '); await W(1200); await H('h.set({clear:1, acorns:1, dDist:9990}); return 1'); await W(600); r = await H('return g');
 ok('a later run with fewer acorns lowers nothing: still three stars today, one three-star day', r.st == 'over' && r.yStars == 2 && !r.yNewS && r.rec.ys == 3 && r.rec.ya == r.yN && r.rec.y3 == 1 && r.yToday == 3, r);
 await W(800); await H('h.hy(); return 1'); await W(200); r = await H('return g'); ok('the fourth button on the end screen goes back to Trail Runner', r.st == 'ready' && r.mode == 'run', r);
 await H('h.help("day"); return 1'); await W(300); c = await card(p); ok('the page shows the three stars of today', c && c.stars == '111' && c.today == '3' && /yn=1 y3=1/.test(c.yrec), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(250);
 // the next day
 await H('h.set({day:20261229}); return 1'); r = await H('return g'); ok('a new day starts at no stars (the counts stay)', r.yToday == 0 && r.rec.yn == 1 && r.rec.y3 == 1, r);
 await p.keyboard.press('d'); await W(300); const s3 = await sig(); ok('and has another trail', s3 != s1);
 await W(1000); await H('h.set({clear:1, acorns:2, dDist:9990}); return 1'); await W(600); r = await H('return g');
 ok('finishing it counts a second day', r.st == 'over' && r.rec.yd == 20261229 && r.rec.ys == 2 && r.rec.ya == 2 && r.rec.yn == 2 && r.rec.y3 == 1 && r.rec.yg == 5, r);
 await W(800); await H('h.hy(); return 1'); await W(200);
 // ---- leaving a paused hunt with the button; a paused run of Trail Runner has no such button ----
 await p.keyboard.press('h'); await W(400); await p.keyboard.press('q'); await W(500); r = await H('return g'); const recH = await lsRec(p);
 ok('Q pauses a hunt', r.mode == 'hunt' && r.paused, r);
 await p.mouse.click(...at(B, ...mid(r.LB))); await W(150); r = await H('return g'); ok('the Leave button asks first', r.paused && r.sureT > 0 && r.mode == 'hunt', r);
 await p.mouse.click(...at(B, ...mid(r.LB))); await W(200); r = await H('return g'); ok('pressed again it leaves the hunt: no hunt counted', r.st == 'ready' && r.mode == 'run' && (await lsRec(p)) == recH && r.rec.hg == 3, r);
 await p.keyboard.press('c'); await W(1200); await p.keyboard.press('q'); await W(500); await p.keyboard.press('l'); await W(100); await p.mouse.click(...at(B, 280, 100)); await W(900); r = await H('return g');
 ok('a click elsewhere goes on with the dash instead', r.mode == 'dash' && !r.paused && r.sureT == 0 && r.st == 'play', r);
 await p.keyboard.press('q'); await W(500); await p.keyboard.press('l'); await W(100); await p.keyboard.press('l'); await W(200); r = await H('return g'); ok('L twice leaves a dash: no dash counted', r.st == 'ready' && r.mode == 'run' && r.rec.dg == 1, r);
 // ---- the banner line ----
 await p.keyboard.press(' '); await W(400); await H('h.set({clear:1}); return 1'); r = await H('["A1","A2","A3","A4","A5","A3","A1"].forEach(s => h.say(s)); return h.gp()');
 ok('five banners at once all wait, none twice', ['A1', 'A2', 'A3', 'A4', 'A5'].every(s => r.ban == s || r.banQ.includes(s)) && r.banQ.filter(s => s == 'A3').length <= 1 && r.banQ.length <= 5, {ban:r.ban, banQ:r.banQ});
 // ---- Trail Runner itself: Q pauses, L does nothing, the saved run is as before ----
 await W(600); await p.keyboard.press('q'); await W(500); r = await H('return g'); ok('Q pauses a run of Trail Runner', r.mode == 'run' && r.paused && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press('l'); await W(100); await p.keyboard.press('l'); await W(100); await p.keyboard.press('d'); await W(100); await p.keyboard.press('i'); await W(200); r = await H('return g'); ok('L, D and I do nothing to a paused run', r.mode == 'run' && r.paused && r.st == 'play' && !r.help, r);
 await p.keyboard.press(' '); await W(900); r = await H('return g'); ok('Space goes on; the score is still 1 a metre and 20 an acorn', r.st == 'play' && !r.paused && r.score == Math.floor(r.dist/10) + r.acorns*20, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await p.evaluate(`JSON.stringify((${app}.P.saves||{})['runner'] || null)`)); ok('a run of Trail Runner is still saved with the old fields only', sv && Object.keys(sv).sort().join() == 'acorns,dist,items,lives,nextAt,obs,p,score,speed,v', sv && Object.keys(sv));
 // ---- a reload ----
 const before = await lsRec(p); await p.reload(); await W(5000); await quiet(p); await open(p, app); await resume(p); await W(500); await quiet(p); B = await box(p); r = await H('return g');
 ok('after a reload the records are as they were and the saved run waits', (await lsRec(p)) == before && r.st == 'ready' && r.skip && r.rec.yn == 2 && r.rec.y3 == 1 && Math.abs(r.score - sv.score) <= 1, r);
 await p.keyboard.press('d'); await W(200); r = await H('return g'); ok('D does not start a daily trail over a waiting saved run', r.st == 'ready' && r.skip && r.mode == 'run', r);
 await p.keyboard.press(' '); await W(600); r = await H('return g'); ok('the saved run goes on', r.st == 'play' && r.mode == 'run' && !r.skip && r.score >= sv.score, r);
 await p.evaluate(app+'.closeAll()'); await W(600);
 // ---- locked, and an unreadable record file ----
 await p.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), Object.assign({}, OLD, {dg:0})); await p.evaluate(`(${app}.P.saves||{})['runner'] = null`);
 await open(p, app); await resume(p); await W(500); await quiet(p); r = await H('return g');
 if (r.skip) { await p.keyboard.press(' '); await W(300); await H('h.set({lives:1, inv:0, ob:{x:100}}); return 1'); await W(1500); r = await H('return g'); }
 ok('with no finished dash the Daily Trail is shut', !r.yOpen, r);
 if (r.st == 'ready' && !r.skip) { await p.keyboard.press('d'); await W(400); c = await card(p); r = await H('return g'); ok('D while it is shut opens its page and starts nothing', c && c.tabs == '00001' && c.lock && !c.go && /Opens after 1 finished Creek Dash\. You have finished 0\./.test(c.txt) && r.mode == 'run' && r.st == 'ready', c);
   if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)}); await p.keyboard.press('Escape'); await W(250); }
 else ok('the start screen was reached for the locked check', false, r);
 await p.evaluate(app+'.closeAll()'); await W(600);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), OLD);
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: four buttons inside the board', r.st == 'ready' && r.HY.x + r.HY.w <= 552 && B.x >= -1 && B.x + B.w <= B.iw + 1, {B});
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.HB))); await q.waitForTimeout(500); await q.tap('[data-tab=day]'); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Daily Trail page sits inside the screen, five tabs on one line, it speaks of the button and not of D', c && c.l >= -1 && c.r <= c.iw + 1 && c.okVis && c.tabs == '00001' && new Set(c.tabR.split(',')).size == 1 && c.tabIn && /The fourth button on the start/.test(c.txt) && !/D or the/.test(c.txt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
 await q.tap('[data-gp=tr-ygo]'); await q.waitForTimeout(1500); r = await HM('return g'); ok('phone: the start button on the page starts the trail', r.st == 'play' && r.mode == 'day', r);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the round button pauses it', r.paused, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-17.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.LB))); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, ...mid(r.LB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: two taps on Leave go back to the start screen', r.st == 'ready' && r.mode == 'run' && !r.rec.yg, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
