// Games Polish, lap 6: Carnival Toss (49j). Daily Calls (today's list from the date, stars, its own records, nothing of Ring Caller touched, nothing paid or saved),
// the fifth start button and D, the Daily Calls card page, Give up asking twice with the 3 s rule, the save, a reload, the next day, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1200))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.skee, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('skeeball')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = (B, r) => at(B, r.x + r.w/2, r.y + r.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sk-ok]').getBoundingClientRect(), gx = s => c.querySelector('[data-gp='+s+']'), td = gx('sk-dtoday');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight && o.left >= 0 && o.right <= innerWidth,
   today:!!gx('sk-today'), list:gx('sk-dlist') ? gx('sk-dlist').dataset.l : null, cells:gx('sk-dlist') ? gx('sk-dlist').children.length : 0, td:td ? td.dataset.s + '/' + td.dataset.b : null, pic:gx('sk-dpic') ? gx('sk-dpic').dataset.n : null,
   drec:[...c.querySelectorAll('[data-drec]')].map(e => e.dataset.drec + e.textContent).join(','), go:!!gx('sk-dgo'), lock:!!gx('sk-dlock'), wait:!!gx('sk-dwait'), back:!!gx('sk-dback'), tomed:!!gx('sk-tomed'), live:c.querySelectorAll('button[data-live="1"]').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sk-card]'));
 const settle = async (q, HH) => { let r; for (let i = 0; i < 70; i++) { await q.waitForTimeout(80); r = await HH('return g'); if (r.phase != 'roll') break; } return r; };
 const rollRing = async (q, HH, pts) => { await HH(`const a = h.aimRing(${pts}); return a ? h.roll(a.pw, a.a) : 'none'`); return settle(q, HH); };
 const hitCall = async (q, HH) => rollRing(q, HH, await HH('return g.call'));
 const missCall = async (q, HH) => { const c = await HH('return g.call'); return rollRing(q, HH, c == 50 ? 30 : 50); };
 const raw = q => q.evaluate(() => localStorage.getItem('wl-skee-rec'));
 const tix = () => p.evaluate(app+'.P.tickets');
 const DAY = 20270105;
 const OLD = JSON.stringify({bs:520, bh:2, n:90, g:10, h:5, ls:6, mb:210, mh:20, mg:3, mn:36, kb:7, kh:20, kg:3, kn:36, km:2, sk:'stripe', tb:320, tg:2, tn:30, aw:1});
 await p.evaluate(s => localStorage.setItem('wl-skee-rec', s), OLD);
 await open(p, app); await H(`h.set({day:${DAY}}); return 1`);
 let B = await box(p), r = await H('return g');
 ok('an old record file loads as it was and Daily Calls is open (3 finished Ring Caller games)', (await raw(p)) === OLD && r.dayOpen && r.DAY_NEED == 1 && r.dayNo == DAY && r.dToday.s == 0 && r.bans.join('') == '', [await raw(p), r.dayOpen]);
 { const bs = [r.HB2, r.MB, r.CB, r.TB, r.DB]; ok('five start buttons: none overlap, all inside the booth, all at least 36 high', bs.every((q, i) => q.h >= 36 && q.y + q.h <= 590 && (!i || q.y >= bs[i - 1].y + bs[i - 1].h + 3)), bs); }
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the list ----
 const chk = await H(`const bad = []; let same = 0; for (let d = 0; d < 300; d++) { const k = 20270101 + d, a = h.dayCalls(k), b2 = h.dayCalls(k); if (a.length != g.CN || a.join() != b2.join() || a.some((v, i) => g.DCALL.indexOf(v) < 0 || (i && v == a[i - 1]))) bad.push(k); if (d && a.join() == h.dayCalls(k - 1).join()) same++; } return {bad, same, l:h.dayCalls(${DAY}).join(','), reach:h.reach().join(',')}`);
 ok('300 dates: twelve calls each, only 20 / 30 / 40 / 50 / 100, never twice in a row, the same list when asked again, a different list the next day', !chk.bad.length && chk.same == 0 && chk.reach == '20,30,40,50,100', chk);
 // ---- the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('page 1 still fits and names D', r && r.sh <= r.ch + 1 && r.okVis && /L, C, B, D: the side games/.test(r.txt), r && [r.sh, r.ch]);
 await p.click('[data-gp=sk-tab2]'); await p.waitForTimeout(200); r = await card(p);
 ok('the Ring Caller page still fits and has the Daily Calls button', r && r.sh <= r.ch + 1 && r.okVis && r.today, r && [r.sh, r.ch, r.today]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=sk-today]'); await p.waitForTimeout(250); r = await card(p);
 ok('it opens the Daily Calls page: today\'s list, the leaf with the day, not played, three records at 0, a Play button', r && r.list == chk.l && r.cells == 12 && r.pic == '5' && r.td == '0/0' && r.drec == 'dg0,dt0,d30' && r.go && !r.lock && r.back && r.tomed && (await H('return g.helpPage')) == 5, r);
 ok('the page fits, says what it is and has no emoji', r && r.sh <= r.ch + 1 && r.okVis && /same list for everyone/.test(r.txt) && /no arcade points, tickets or medals/.test(r.txt) && /Not played today/.test(r.txt) && !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(r.txt), r && [r.sh, r.ch, r.txt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 { const seen = []; for (let i = 0; i < r.live + 1; i++) { await p.keyboard.press('Tab'); seen.push(await H('return g.foc')); }
   ok('Tab walks the page in a ring and stays in the card', seen[0] == seen[r.live] && new Set(seen.slice(0, r.live)).size == r.live && seen.includes('sk-dgo*') && seen.includes('sk-dback*') && seen.includes('sk-ok*'), seen); }
 await p.click('[data-gp=sk-dback]'); await p.waitForTimeout(200); ok('Ring Caller goes back to its page', (await H('return g.helpPage')) == 2);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // ---- D starts it ----
 const t0 = await tix();
 await p.keyboard.press('d'); await p.waitForTimeout(250); r = await H('return g');
 ok('D starts Daily Calls with today\'s list', r.st == 'play' && r.mode == 'k' && r.daily && r.dKey == DAY && r.kCalls.join(',') == chk.l && r.bans.includes("TODAY'S CALLS"), [r.st, r.mode, r.daily, r.kCalls, r.bans]);
 for (let i = 0; i < 4; i++) r = await hitCall(p, H);
 ok('four called rings: ONE STAR, and Ring Caller\'s own counters are not touched', r.kHits == 4 && r.kI == 4 && r.bans.includes('ONE STAR') && r.rec.kh === 20 && r.rec.kn === 36 && r.rec.kb === 7 && (await raw(p)) === OLD, [r.kHits, r.bans, r.rec, r.kRun]);
 ok('called rings in a row are counted for the rising note', r.kRun == 4, r.kRun);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // ---- give up asks twice ----
 await p.keyboard.press('b'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(120); r = await H('return g');
 ok('the first G only asks', r.paused && r.st == 'play' && !r.gave && r.arm > 2 && r.arm <= 3, [r.paused, r.st, r.arm]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H('h.set({arm:.15}); return 1'); await p.waitForTimeout(400); r = await H('return g'); ok('the question goes away by itself (3 s)', r.arm == 0 && r.paused, r.arm);
 await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g'); ok('a G after that asks again', r.arm > 0 && r.st == 'play');
 await p.keyboard.press('b'); await p.waitForTimeout(100); r = await H('return g'); ok('going on takes the question away', !r.paused && r.arm == 0 && r.st == 'play' && r.phase == 'aim', r);
 await p.keyboard.press('b'); await p.waitForTimeout(450); r = await H('return g'); await p.mouse.click(...mid(B, r.GB)); await p.waitForTimeout(120); r = await H('return g');
 ok('a click on the pill asks too', r.paused && r.arm > 0 && r.st == 'play', r);
 await p.mouse.click(...mid(B, r.GB)); await p.waitForTimeout(150); r = await H('return g');
 ok('the second press gives up: nothing counted, nothing written, nothing paid', r.st == 'over' && r.gave && r.daily && (await raw(p)) === OLD && (await tix()) === t0 && (await H('return h.snapNow()')) === null, [r.st, r.gave, await raw(p)]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // ---- a whole day: 7 of 12 ----
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('Space plays today again (the same list)', r.st == 'play' && r.daily && r.kCalls.join(',') == chk.l && r.kI == 0 && r.kHits == 0, r);
 for (let i = 0; i < 7; i++) r = await hitCall(p, H); for (let i = 0; i < 5; i++) r = await missCall(p, H);
 ok('7 of 12: two stars, the day is written', r.st == 'over' && !r.gave && r.dStars == 2 && r.dNewS && r.rec.dd === DAY && r.rec.ds === 2 && r.rec.db === 7 && r.rec.dg === 1 && r.rec.dt === 2 && r.rec.d3 === undefined && r.dToday.s == 2, [r.st, r.dStars, r.rec]);
 ok('Ring Caller, the medals and the arcade are as they were', r.rec.kg === 3 && r.rec.kb === 7 && r.rec.kh === 20 && r.rec.kn === 36 && r.rec.km === 2 && r.rec.bs === 520 && r.md.join('') == '22221' && !r.newMd && (await tix()) === t0 && (await H('return h.snapNow()')) === null, [r.rec, r.md]);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(400); await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H on its end screen opens the Daily Calls page with today\'s stars', r && r.td == '2/7' && r.drec == 'dg1,dt2,d30' && /Best today: 7 of 12/.test(r.txt) && r.sh <= r.ch + 1, r && [r.td, r.drec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=sk-dgo]'); await p.waitForTimeout(250); r = await H('return g'); ok('Play today\'s calls starts another try', r.st == 'play' && r.daily && r.kI == 0, r);
 // ---- a better try: 10 of 12 ----
 for (let i = 0; i < 10; i++) r = await hitCall(p, H); for (let i = 0; i < 2; i++) r = await missCall(p, H);
 ok('10 of 12: three stars; the day is counted once, the stars go up by one', r.st == 'over' && r.dStars == 3 && r.rec.ds === 3 && r.rec.db === 10 && r.rec.dg === 1 && r.rec.dt === 3 && r.rec.d3 === 1 && r.bans.concat(r.ban).join('|').length >= 0, r.rec);
 // ---- a worse try lowers nothing ----
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(250); for (let i = 0; i < 4; i++) r = await hitCall(p, H); for (let i = 0; i < 8; i++) r = await missCall(p, H);
 ok('a worse try (4 of 12) lowers nothing', r.st == 'over' && r.dStars == 1 && !r.dNewS && r.rec.ds === 3 && r.rec.db === 10 && r.rec.dg === 1 && r.rec.dt === 3 && r.rec.d3 === 1, r.rec);
 if (shot) { await p.waitForTimeout(400); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 // ---- the next day ----
 await p.waitForTimeout(800); await p.keyboard.press('l'); await p.waitForTimeout(200); r = await H(`h.set({day:${DAY + 1}}); return h.gp()`);
 ok('L goes back to the rings; the next day nothing is played yet', r.mode == 'c' && r.st == 'ready' && !r.daily && r.dToday.s == 0 && r.dToday.b == 0 && r.rec.ds === 3, [r.mode, r.dToday]);
 r = await H('return g'); await p.mouse.click(...mid(B, r.DB)); await p.waitForTimeout(250); r = await H('return g');
 ok('a click on the Daily Calls button starts the new day\'s list', r.st == 'play' && r.daily && r.dKey == DAY + 1 && r.kCalls.join(',') != chk.l, [r.st, r.dKey, r.kCalls]);
 for (let i = 0; i < 4; i++) r = await hitCall(p, H); for (let i = 0; i < 8; i++) r = await missCall(p, H);
 ok('the new day: one star, two days played, four stars in all', r.st == 'over' && r.rec.dd === DAY + 1 && r.rec.ds === 1 && r.rec.db === 4 && r.rec.dg === 2 && r.rec.dt === 4 && r.rec.d3 === 1, r.rec);
 // ---- the save and a reload ----
 await p.waitForTimeout(800); await H('h.back(); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await rollRing(p, H, 50); const snap = await H('return h.snapNow()');
 ok('a Carnival Toss game still saves its eight fields', snap && Object.keys(snap).sort().join(',') == 'balls,gut,hund,marks,rolled,score,strk,v' && snap.score == 50, snap);
 await p.waitForTimeout(400); const before = await raw(p);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H(`h.set({day:${DAY + 1}}); return h.gp()`);
 ok('after a reload: the saved game and the daily records are back, the file is unchanged', r.st == 'ready' && r.skip && r.score == 50 && r.rec.dg === 2 && r.rec.dt === 4 && r.dToday.s == 1 && (await raw(p)) === before, [r.st, r.skip, r.score, r.rec]);
 await p.keyboard.press('d'); await p.waitForTimeout(250); r = await H('return g'); ok('D cannot start over a waiting saved game', r.mode == 'c' && r.st == 'ready' && r.skip && !r.daily, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs);
 await b.close();
 // ---- the phone: shut, then open ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const P0 = JSON.stringify({bs:320, kb:2, kn:5}); await q.evaluate(s => localStorage.setItem('wl-skee-rec', s), P0);
 await open(q, M.app); let B2 = await box(q), r2 = await HM('return g');
 ok('phone: Daily Calls is shut before one finished Ring Caller game', !r2.dayOpen && r2.touch && r2.callOpen, r2.rec);
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.touchscreen.tap(...mid(B2, r2.DB)); await q.waitForTimeout(300); let c2 = await card(q);
 ok('phone: a tap on the shut button opens its page, which says how it opens, and fits', c2 && c2.lock && !c2.go && c2.cells == 12 && c2.sh <= c2.ch + 1 && c2.okVis && c2.l >= 0 && c2.r <= c2.iw + 1 && (await HM('return g.st')) == 'ready', c2);
 if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 ok('phone: nothing was written', (await raw(q)) === P0);
 await q.tap('[data-gp=sk-ok]'); await q.waitForTimeout(200);
 await q.evaluate(() => localStorage.setItem('wl-skee-rec', JSON.stringify({bs:320, kb:2, kn:12, kg:1})));
 await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B2 = await box(q); r2 = await HM('return g');
 await q.touchscreen.tap(...mid(B2, r2.DB)); await q.waitForTimeout(300); r2 = await HM('return g');
 ok('phone: with one finished game a tap starts today\'s calls', r2.st == 'play' && r2.daily && r2.kCalls.length == 12, [r2.st, r2.daily]);
 r2 = await hitCall(q, HM); await q.waitForTimeout(300); if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 await q.touchscreen.tap(...at(B2, r2.PAUSE_AT.x, r2.PAUSE_AT.y)); await q.waitForTimeout(500); r2 = await HM('return g'); ok('phone: the round button pauses', r2.paused);
 await q.touchscreen.tap(...mid(B2, r2.GB)); await q.waitForTimeout(200); r2 = await HM('return g'); ok('phone: the first tap on Give up asks', r2.paused && r2.arm > 0 && r2.st == 'play', r2);
 if (shot) await q.screenshot({path:shot.replace('.png','-p4.png')});
 await q.touchscreen.tap(...mid(B2, r2.GB)); await q.waitForTimeout(200); r2 = await HM('return g'); ok('phone: the second ends it, no day is counted', r2.st == 'over' && r2.gave && r2.rec.dg === undefined && r2.rec.dd === undefined, r2.rec);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'all ' + n + ' passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
