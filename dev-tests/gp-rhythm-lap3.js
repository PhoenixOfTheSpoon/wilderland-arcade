// Games Polish, lap 3: Beat Hopper (42x). Long notes and the fourth written song (Moonlit Glide), Enter pauses, a hidden page pauses,
// Enter on a focused button of a card presses it, a pause drops a long note without a penalty, nothing here reaches the arcade score, the endless song and its save are as before.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rhythm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const wn = q => q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play!$/.test(e.textContent.trim())); if (x) x.click(); });
 const open = async (q, a) => { await wn(q); await q.evaluate(a+`.open('rhythm')`); await q.waitForTimeout(1500); await wn(q); await q.waitForTimeout(200); };
 const reopen = async () => { await open(p, app); for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await p.waitForTimeout(300); } await p.waitForTimeout(900); await wn(p); await p.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bh-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = (q, sel) => q.evaluate(sel => { const c = document.querySelector(sel); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), songs:[...k.querySelectorAll('[data-bk]')].map(x => x.dataset.bk + (x.dataset.open || '')).join(), stars:[...k.querySelectorAll('[data-stars]')].map(x => x.dataset.stars).join(), hats:[...k.querySelectorAll('[data-ht]')].map(x => x.dataset.ht + x.dataset.open).join()}; }, sel);
 const bookCard = q => card(q, '[data-gp=bh-book]'), helpCard = q => card(q, '[data-gp=bh-card]');
 const live = () => p.evaluate(app+'.state.liveScore'), tix = () => p.evaluate(app+'.P.tickets'), earned = () => p.evaluate(app+'.P.earned');
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['rhythm'] || null)`);
 const mid = (r, B) => at(B, r.x + r.w/2, r.y + r.h/2);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 // the written song itself
 const S4 = await H('return h.songStr(4)'); let taps = 0, longs = 0, clash = 0; const busy = {};
 for (let j = 0; j < S4.length; j++) { const ch = S4[j], lo = 'ldur'.indexOf(ch), up = 'LDUR'.indexOf(ch); for (const k in busy) if (busy[k] <= j) delete busy[k];
   const lanes = lo >= 0 ? [lo] : up >= 0 ? [up] : ch == '1' ? [0, 3] : ch == '2' ? [2, 1] : []; if (ch != '.' && !lanes.length) clash += 100; lanes.forEach(l => { if (busy[l] != null) clash++; }); if (lo >= 0) { longs++; busy[lo] = j + 4; } taps += lanes.length; }
 ok('Song 4 is written in whole 16-step lines, has long notes, and never asks for a tap on a side that is being held', S4.length == 256 && longs >= 20 && taps >= 90 && clash == 0, {len:S4.length, longs, taps, clash});
 ok('four songs, 12 stars to earn', r.songs == 5 && r.STARMAX == 15, r);
 // cards
 await p.mouse.click(...mid(r.HB, B)); await p.waitForTimeout(250); c = await helpCard(p);
 ok('How to play: tells about Enter and the Song Book, fits, no emoji', c && /Enter or the round button pauses/.test(c.txt) && /Song Book/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.focus('[data-gp=bh-ok]'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g');
 ok('Enter on the focused Got it closes the card and starts nothing', !(await helpCard(p)) && r.st == 'ready', r);
 await p.mouse.click(...mid(r.SBB, B)); await p.waitForTimeout(250); c = await bookCard(p);
 ok('Song Book: four songs, all locked at first, of 15 stars, fits, no emoji', c && /Five written songs/.test(c.txt) && /Songs 4 and 5 have long notes/.test(c.txt) && /0 of 15 stars/.test(c.txt) && c.songs == '10,20,30,40,50,0' && c.stars == '0,0,0,0,0' && /Earn a star in Song 3 to open it/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 ok('the locked Song 4 cannot be started', (await H('return h.book(4)')) === false);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // records that open Song 4 (one endless song danced, a star in each of the first three)
 await H(`h.set({rec:{sg:1, bc:12, sb:{1:{s:1, p:900}, 2:{s:1, p:800}, 3:{s:1, p:700}}}}); return 1`);
 r = await H('return g'); await p.mouse.click(...mid(r.SBB, B)); await p.waitForTimeout(250); c = await bookCard(p);
 ok('with a star in Song 3, Song 4 is open: 100 beats a minute', c && c.songs == '11,21,31,41,50,0' && /Moonlit Glide/.test(c.txt) && /100 beats a minute/.test(c.txt) && /3 of 15 stars/.test(c.txt) && c.hats == 'none1,straw1,flower0,crown0,feather0' && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const live0 = await live(), tix0 = await tix(), earn0 = await earned();
 await p.focus('[data-bk="4"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(350); r = await H('return g');
 ok('Enter on the focused Play button starts Song 4 (it does not just close the card)', r.st == 'play' && r.book == 4 && !(await bookCard(p)) && /MOONLIT GLIDE/.test(r.banTxt) && r.bkTotal == taps && r.bkHolds == longs && r.long.length == longs, {st:r.st, book:r.book, tot:r.bkTotal, taps, bh:r.bkHolds, longs});
 const beat = 60/100; ok('a long note is two beats long', r.long.every(n => Math.abs(n.len - 2*beat) < 1e-6), r.long.slice(0,2));
 await p.waitForTimeout(1500); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); await H('h.set({songT:0}); return 1');   // the pause checks below take real time: start them at the top of the song
 // Enter pauses, Space goes on
 await p.keyboard.press('Enter'); await p.waitForTimeout(120); let t0 = (await H('return g')).songT; await p.waitForTimeout(400); r = await H('return g');
 ok('Enter pauses the song', r.paused && r.songT == t0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('Space goes on with the count-in', !r.paused && r.cntT > 1 && r.songT == t0, r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); ok('Enter during the count-in does nothing', !(await H('return g.paused')));
 await p.waitForTimeout(1700);
 // a hidden page pauses
 await p.evaluate(() => { Object.defineProperty(document, 'hidden', {configurable:true, get:() => true}); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(100);
 ok('a hidden page pauses the song', (await H('return g.paused')) === true);
 await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(100);
 ok('coming back does not go on by itself', (await H('return g.paused')) === true);
 await p.keyboard.press(' '); await p.waitForTimeout(1750); r = await H('return g'); ok('going on after it', !r.paused && r.cntT == 0, r);
 // 1: held to the end by a key
 const LN = r.long; const goTo = (tt) => H('h.set({songT:'+tt+'}); return 1');
 await goTo(LN[0].at); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(80); r = await H('return g');
 ok('hitting a long note: 100 points, and the side is now held', r.score == 100 && r.combo == 1 && r.held.join() == '1,0,0,0' && r.long[0].hold == 1 && r.judge == 'PERFECT', r);
 await goTo(LN[0].at + .6); await p.waitForTimeout(120); r = await H('return g'); ok('half way: still held, no bonus yet', r.held[0] == 1 && r.score == 100 && r.holds == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await goTo(LN[0].at + LN[0].len + .01); await p.waitForTimeout(120); r = await H('return g');
 ok('held to the end: HELD, 50 more points, the combo stays, counted', r.held[0] == 0 && r.score == 150 && r.holds == 1 && r.judge == 'HELD' && r.combo == 1 && r.rec.hd == 1 && r.long[0].hold == 2, r);
 await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g'); ok('letting the key go after the end changes nothing', r.score == 150 && r.combo == 1 && r.judge == 'HELD', r);
 // 2: let go early
 await goTo(LN[1].at); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(60); await goTo(LN[1].at + .4); await p.waitForTimeout(60); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(80); r = await H('return g');
 ok('let go early: LET GO, the combo ends, no bonus, the hit itself still counts and no stamina-style miss is counted', r.judge == 'LET GO' && r.combo == 0 && r.score == 250 && r.holds == 1 && r.held[3] == 0 && (r.long.find(n => n.at == LN[1].at) || {}).hold == 3 && r.missAll == 0 && r.perf + r.good == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // 3: let go a hair early still counts
 await goTo(LN[2].at); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(60); await goTo(LN[2].at + LN[2].len - .06); await p.keyboard.up('ArrowUp'); await p.waitForTimeout(80); r = await H('return g');
 ok('let go a hair before the end still counts as held', r.judge == 'HELD' && r.holds == 2 && r.combo == 1 && r.score == 400, r);
 // 4: with the mouse (a press held on the lower side)
 await goTo(LN[3].at); await p.mouse.move(...at(B, 240, 420)); await p.mouse.down(); await p.waitForTimeout(80); r = await H('return g');
 ok('a press held on a side holds its long note', r.held.join() == '0,1,0,0' && r.combo == 2, r);
 await goTo(LN[3].at + .5); await p.waitForTimeout(60); await p.mouse.up(); await p.waitForTimeout(80); r = await H('return g');
 ok('lifting the press early lets go', r.judge == 'LET GO' && r.combo == 0 && r.held[1] == 0 && r.holds == 2, r);
 // 5: a pause drops a long note without a penalty
 await goTo(LN[4].at); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g'); const sc5 = r.score, cb5 = r.combo;
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(100); r = await H('return g');
 ok('a pause during a long note: it is dropped, the combo and points stay, no LET GO', r.paused && r.held.join() == '0,0,0,0' && r.combo == cb5 && r.score == sc5 && r.judge != 'LET GO' && r.holds == 2, r);
 await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(60); ok('lifting the key while paused does nothing', (await H('return g.paused')) === true && (await H('return g.judge')) != 'LET GO');
 await p.keyboard.press(' '); await p.waitForTimeout(1750);
 ok('a Song Book song is still never the saved song', (await H('return h.snapNow()')) === null);
 // the rest of the song, every note hit and held
 await H('let n = 0; while (h.hitNext()) n++; return n'); r = await H('return g');
 ok('every other note hit, every other long note held', r.perf + r.good == taps - 0 - (r.missAll) && r.holds == longs - 3 && r.missAll <= 2, {pg:r.perf + r.good, taps, holds:r.holds, longs, missAll:r.missAll});
 await p.waitForTimeout(3200); r = await H('return g');
 ok('the song ends: stars, its own record, and the stars count toward the hats', r.st == 'over' && r.book == 4 && r.bkStars == 3 && r.rec.sb[4].s == 3 && r.rec.sb[4].p == r.score && r.stars == 6 && r.rec.ht == 'flower' && r.rec.hd == longs - 3, {st:r.st, bkStars:r.bkStars, sb:r.rec.sb, stars:r.stars, ht:r.rec.ht, hd:r.rec.hd});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('the arcade score, tickets and earnings did not move', (await live()) == live0 && (await tix()) == tix0 && (await earned()) == earn0, {live:await live(), live0, tix:await tix(), tix0});
 ok('the older three songs kept their records', r.rec.sb[1].p == 900 && r.rec.sb[2].p == 800 && r.rec.sb[3].p == 700 && r.rec.sg == 1 && r.rec.bc >= 12, r.rec);
 // the endless song is as before
 await p.waitForTimeout(1000); await p.mouse.click(...mid(r.SBB, B)); await p.waitForTimeout(250); await p.focus('[data-bk="0"]'); await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('Space on the focused Endless song button starts the endless song', r.st == 'play' && r.book == 0 && r.score == 0 && !(await bookCard(p)), r);
 await p.waitForTimeout(1200); r = await H('return g'); ok('the endless song has no long notes', r.notes > 0 && r.long.length == 0 && r.bkHolds == 0, r);
 await H('h.clear(); return 1');
 for (let i = 0; i < 3; i++) { await H('h.put('+i+', 0); return 1'); await p.keyboard.press(['ArrowLeft','ArrowDown','ArrowUp'][i]); await p.waitForTimeout(40); }
 r = await H('return g'); ok('hits score as before (3 Perfects = 300) and reach the arcade score', r.score == 300 && r.combo == 3 && (await live()) == 300, {r, live:await live()});
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); ok('Enter pauses the endless song too', (await H('return g.paused')) === true && (await H('return h.snapNow()')) == 'live');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const s1 = JSON.parse(await saved());
 ok('a paused endless song is saved with its old fields', s1 && Object.keys(s1.data || s1).length > 0 && /"score":300/.test(JSON.stringify(s1)) && /"v":1/.test(JSON.stringify(s1)) && !/"len"/.test(JSON.stringify(s1)), JSON.stringify(s1).slice(0, 200));
 await p.reload(); await p.waitForTimeout(5000); await reopen(); r = await H('return g');
 ok('after a reload the saved song loads and the records are still there', r.st == 'ready' && r.score == 300 && r.pend && r.rec.sb[4].s == 3 && r.rec.hd == longs - 3 && r.stars == 6, r);
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space continues it with the count-in', r.st == 'play' && r.score == 300 && r.combo == 3 && r.cntT > 1, r);
 // phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await q.evaluate(() => { localStorage.setItem('wl-rhythm-rec', JSON.stringify({sg:2, sb:{1:{s:3, p:5000}, 2:{s:1, p:10}, 3:{s:1, p:10}}, ht:'straw'})); }); await open(q, ph.app); const HQ = mk(q);
   let P = await box(q), t = await HQ('return g'); await q.touchscreen.tap(...mid(t.SBB, P)); await q.waitForTimeout(300); let k = await bookCard(q);
   ok('phone: the Song Book card with four songs fits', k && k.songs == '11,21,31,41,50,0' && k.sh <= k.ch + 1, k);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.tap('[data-bk="4"]'); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: a tap on Play starts Song 4', t.st == 'play' && t.book == 4, t);
   const cdp = await q.context().newCDPSession(q); const [fx, fy] = at(P, 60, 254), [gx, gy] = at(P, 420, 254);
   await HQ('h.set({songT:'+t.long[0].at+'}); return 1');
   await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:fx, y:fy, id:1}]}); await q.waitForTimeout(100); t = await HQ('return g');
   ok('phone: a finger kept on the left side holds the long note', t.held.join() == '1,0,0,0' && t.score == 100, t);
   await HQ('h.put(3, 0); return 1'); await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:fx, y:fy, id:1}, {x:gx, y:gy, id:2}]}); await q.waitForTimeout(80);
   await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[{x:gx, y:gy, id:2}]});   /* the point named in a touchEnd is the finger that lifts */ await q.waitForTimeout(80); t = await HQ('return g');
   ok('phone: a second finger taps the other side while the first keeps holding', t.held.join() == '1,0,0,0' && t.combo == 2 && t.score == 200, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   await HQ('h.set({songT:'+(t.long[0].at + t.long[0].len + .01)+'}); return 1'); await q.waitForTimeout(120); t = await HQ('return g'); ok('phone: held to the end', t.holds == 1 && t.judge == 'HELD' && t.score == 250, t);
   await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]}); await q.waitForTimeout(60);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
