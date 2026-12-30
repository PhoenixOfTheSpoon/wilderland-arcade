// Games Polish, lap 3: Bubble Pop (43a). Pond Rush (75 s, the clock starts with the first shot, no ceiling, no misses, own records, no tickets, never saved), medals,
// the Floats look, the third card page, the pause (button, window, hidden page), the landing ripple, Enter on a focused card button, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bubble, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('bubble')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bp-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bp-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bp-ok]').getBoundingClientRect(); const T = e => e ? e.textContent : '';
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, bt:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.tab).join(), tabTops:new Set([...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top))).size,
     meds:[...c.querySelectorAll('[data-med]')].map(e => e.dataset.got).join(''), rrec:[...c.querySelectorAll('[data-rrec]')].map(e => e.textContent).join('|'), go:T(c.querySelector('[data-gp=bp-rgo]')), lock:T(c.querySelector('[data-gp=bp-rlock]')), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), skTops:new Set([...c.querySelectorAll('[data-sk]')].map(e => Math.round(e.getBoundingClientRect().top))).size, classic:!!c.querySelector('[data-gp=bp-classic]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bp-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), earned = () => p.evaluate(app+'.P.earned'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['bubble'] || null)`);
 const rbXY = B => at(B, 210, 450), pbXY = B => at(B, 210, 406);
 let B; const S = async n => { if (shot) await p.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 const E = Array(13).fill(null), row = (n, o) => { const a = Array(n).fill(null); Object.keys(o).forEach(k => a[+k] = o[k]); return a; };
 await open(p, app); B = await box(p); let r = await H('return g');
 // ---- locked ----
 ok('a new player: Pond Rush is locked and its button sits inside the board', r.st == 'ready' && !r.rushOn && !r.rush && r.RB.y >= r.PB.y + r.PB.h && r.RB.y + r.RB.h + 24 <= 600, r);
 await p.mouse.click(...rbXY(B)); await p.waitForTimeout(250); r = await H('return g');
 ok('the locked button says why, opens no card and starts nothing', r.rNote == 2 && r.st == 'ready' && !(await hasCard(p)), r);
 await S(1);
 ok('the hook cannot start a locked rush', (await H('return h.rush()')) === false && !(await H('return g.rush')));
 ok('medal marks: 34 none, 35 Bronze, 70 Silver, 110 Gold', JSON.stringify(await H('return [34,35,69,70,109,110].map(h.medOf)')) == '[0,1,1,2,2,3]');
 // ---- open it with a best score of 600 ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 await p.evaluate(() => localStorage.setItem('wl-bubble-rec', JSON.stringify({bs:600, n:40, g:3, sk:'berry'})));
 await open(p, app); B = await box(p); r = await H('return g');
 ok('a best score of 600 opens the rush (and the old record file is read as before)', r.rushOn && r.pzOn && r.rec.bs == 600 && r.rec.n == 40 && r.skin == 'plain', r);
 const t0 = await tix(), e0 = await earned();
 await p.mouse.click(...rbXY(B)); await p.waitForTimeout(300); r = await card(p);
 ok('the Pond Rush button opens its page: rules, three medals not earned, records, Play, no emoji', r && r.tabs == 'help,pz,rush,ln,med' && /75 seconds/.test(r.txt) && /first shot/.test(r.txt) && /no tickets/.test(r.txt) && /not saved when you leave/.test(r.txt) && /lose 5 seconds/.test(r.txt) && /Floats/.test(r.txt) && r.meds == '000' && r.rrec == '0|0|0' && r.go == 'Play' && !r.lock && !r.classic && !r.emoji, r);
 ok('three tabs on one line and the page fits without scrolling', r && r.tabTops == 1 && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the page started nothing', (await H('return g.st')) == 'ready' && !(await H('return g.rush')));
 await S(2);
 // ---- Enter presses a focused card button ----
 await p.keyboard.press('Tab'); await p.focus('[data-tab=help]'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('Enter on a focused tab opens that tab (it used to close the card)', r && /Aim\./.test(r.txt) && r.sks == 'plain1,berry0,marble0,lantern0,dew0,buoy0,shell0' && r.skTops == 1 && r.sh <= r.ch + 1, r);
 await S(3);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);   // 45b: the ring now stays on the tab after Enter, so Escape closes the card here
 ok('Escape closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.mouse.click(...rbXY(B)); await p.waitForTimeout(300);
 await p.keyboard.press('Tab'); await p.focus('[data-gp=bp-rgo]'); await p.keyboard.press('Enter'); await p.waitForTimeout(350); r = await H('return g');
 ok('Enter on the focused Play button starts a rush and shoots nothing', r.rush && r.st == 'play' && !r.shot && !r.rGo && r.rT == 75 && r.left == 75 && r.rec.tg == 1 && !(await hasCard(p)), r);
 ok('a rush board has four colours only', r.rows.join('').split('').every(c => '0123'.includes(c)) && r.cur < 4 && r.next < 4, r.rows);
 await p.waitForTimeout(700); r = await H('return g');
 ok('the clock waits for the first shot', r.rT == 75 && !r.rGo, r);
 await S(4);
 // ---- shots ----
 const idle = async () => { for (let i = 0; i < 80; i++) { if (!(await H('return g.shot'))) return; await p.waitForTimeout(50); } };   // a banked shot can fly for more than a second
 for (let i = 0; i < 6; i++) { await H('const b = h.best(); h.set({aim:b.a}); h.fire(); return 1'); await p.waitForTimeout(700); await idle(); }
 r = await H('return g');
 ok('six aimed shots: the clock runs, bubbles and rush points count', r.rGo && r.rT < 75 && r.rT > 60 && r.rBub >= 3 && r.rScore >= r.rBub*10, r);
 ok('the rush moved nothing in the normal game: score, records, misses, ceiling, tickets', r.score == 0 && r.rec.bs == 600 && r.rec.n == 40 && r.rec.g == 3 && !r.rec.bp && r.drop == 0 && r.shotsToDrop == r.max && (await tix()) == t0 && (await earned()) == e0, r);
 // a shot that pops nothing: a ripple, no miss counted
 await H(`h.board([${JSON.stringify(row(13, {0:0, 1:1, 2:0, 3:1, 12:1}))}]); h.set({cur:2, next:2}); const c = h.cell(0, 7); h.aimAt(c.x, c.y); h.fire(); return 1`);
 let rip = 0; for (let i = 0; i < 60 && !rip; i++) { await p.waitForTimeout(30); rip = await H('return g.rips'); }
 r = await H('return g'); ok('a bubble that only sticks leaves a ripple and costs no miss', rip >= 1 && r.left == 6 && r.shotsToDrop == r.max && r.drop == 0, r);
 // ---- the pause ----
 let [px, py] = at(B, r.PAUSE_AT.x, r.PAUSE_AT.y); await p.mouse.click(px, py); await p.waitForTimeout(120); r = await H('return g'); const tP = r.rT;
 ok('the round button pauses and shoots nothing', r.paused && !r.shot && r.left == 6, r);
 ok('going on is refused for a moment (the guard)', (await H('h.pause(); return h.resume()')) === false || r.padT <= 0);
 await p.waitForTimeout(600); r = await H('return g'); ok('the clock stands still while paused', r.paused && r.rT == tP, [tP, r.rT]);
 await H('h.fire(); return 1'); ok('nothing can be shot while paused', !(await H('return g.shot')));
 await S(5);
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space goes on and shoots nothing', !r.paused && !r.shot && r.left == 6, r);
 await H('h.blur(); return 1'); r = await H('return g'); ok('leaving the window pauses', r.paused, r);
 await p.waitForTimeout(450); await p.mouse.click(...at(B, 210, 300)); await p.waitForTimeout(150); r = await H('return g'); ok('a click goes on and shoots nothing', !r.paused && !r.shot && r.left == 6, r);
 await H('h.vis(); return 1'); ok('a page that is not hidden does not pause', !(await H('return g.paused')));
 await p.evaluate(() => Object.defineProperty(document, 'hidden', {configurable:true, get:() => true})); await H('h.vis(); return 1'); r = await H('return g'); ok('a hidden page pauses', r.paused, r);
 await p.evaluate(() => { delete document.hidden; }); await p.waitForTimeout(450); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter goes on', !(await H('return g.paused')) && !(await H('return g.shot')));
 // ---- more time: 5 cut loose with one shot ----
 await H(`h.board(${JSON.stringify([row(13, {5:0, 6:0, 12:1}), row(12, {5:1, 6:2, 7:1, 8:2, 9:1})])}); h.set({cur:0, next:1, rT:40, rBub:0}); const c = h.cell(0, 4); h.aimAt(c.x, c.y); h.fire(); return 1`);
 let seen2 = false; for (let i = 0; i < 50 && !seen2; i++) { await p.waitForTimeout(40); seen2 = await H(`return g.txts.includes('+2 SECONDS')`); }
 r = await H('return g'); ok('3 popped and 5 cut loose: 8 bubbles, +2 seconds, the rest of the board stays', seen2 && r.rBub == 8 && r.rT > 40 && r.rT <= 42 && r.left == 1 && r.rClr == 0, r);
 // ---- a cleared board: 8 seconds and a fresh board ----
 await p.waitForTimeout(500);
 await H(`h.board([${JSON.stringify(row(13, {0:0, 1:0}))}]); h.set({cur:0, next:1, rT:40}); const c = h.cell(0, 2); h.aimAt(c.x, c.y); h.fire(); return 1`); await p.waitForTimeout(1300); r = await H('return g');
 ok('a cleared board gives 8 seconds and a fresh board', r.rClr == 1 && r.left == 75 && r.rT > 46 && r.rT <= 48 && r.rBub == 11 && /BOARD CLEARED/.test(r.ban + r.banQ.join()), r);
 // ---- too low: a fresh board, 5 seconds, nothing else ----
 { const rows = []; for (let i = 0; i < 18; i++) rows.push(row(13 - (i % 2), {0:1 + (i % 2)})); await H(`h.board(${JSON.stringify(rows)}); h.set({cur:3, next:3, rT:40}); h.aimAt(210, 0); h.fire(); return 1`); await p.waitForTimeout(1300); r = await H('return g'); }
 ok('bubbles under the rope: a fresh board and 5 seconds less, the rush goes on', r.st == 'play' && r.rush && r.left == 75 && r.rT > 32.5 && r.rT < 35 && r.rBub == 11 && /FRESH BOARD/.test(r.ban + r.banQ.join()), r);
 await S(6);
 // ---- the end: Silver, the Floats look, own records, no tickets ----
 await H('h.set({rT:.25, rBub:85}); return 1'); await p.waitForTimeout(700); r = await H('return g');
 ok('time is up: Silver for 85 bubbles, records written, the Floats look earned', r.st == 'over' && r.rush && r.rMed == 2 && r.rec.tb == 85 && r.rec.tm == 2 && r.rec.ts == r.rScore && r.skin == 'buoy' && r.newSk == 'Floats' && !r.rNewB, r);
 ok('the rush paid nothing and left the normal game alone', (await tix()) == t0 && (await earned()) == e0 && r.rec.bs == 600 && r.rec.g == 3 && r.rec.n == 40 && r.score == 0 && (await saved()) == 'null', r);
 await p.waitForTimeout(500); await S(7);
 await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('Space starts the next rush', r.rush && r.st == 'play' && r.rT == 75 && r.rBub == 0 && r.rec.tg == 2 && !r.shot, r);
 await S(8);
 // a rush is never saved
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('a rush that is closed is not saved', (await saved()) == 'null');
 await open(p, app); B = await box(p); r = await H('return g'); ok('after reopening: the normal start screen, the records are still there', r.st == 'ready' && !r.rush && !r.resumed && r.rec.tb == 85 && r.rec.tm == 2 && r.skin == 'buoy', r);
 await H('h.rush(); return 1'); await H('h.set({rGo:true, rT:.2, rBub:10}); return 1'); await p.waitForTimeout(700); r = await H('return g');
 ok('a worse rush lowers nothing', r.st == 'over' && r.rMed == 0 && r.rec.tb == 85 && r.rec.tm == 2 && r.rec.tg == 3 && r.skin == 'buoy', r);
 await p.waitForTimeout(800); await p.mouse.click(...rbXY(B)); await p.waitForTimeout(300); r = await card(p);
 ok('the page after a rush: two medals earned, records, Rush again, Classic game, still fits', r && r.meds == '110' && /^85\|/.test(r.rrec) && /\|3$/.test(r.rrec) && r.go == 'Rush again' && r.classic && /Silver earned/.test(r.txt) && r.sh <= r.ch + 1 && r.okVis, r);
 await S(9);
 await p.click('[data-tab=help]'); await p.waitForTimeout(200); r = await card(p); ok('the Floats look is open and picked, six looks on one line, the page fits', r && r.sks == 'plain1,berry0,marble0,lantern0,dew0,buoy1,shell0' && r.skTops == 1 && r.sh <= r.ch + 1, r);
 await S(10);
 await p.click('[data-tab=rush]'); await p.waitForTimeout(200); await p.click('[data-gp=bp-classic]'); await p.waitForTimeout(300); r = await H('return g');
 ok('Classic game leaves the rush: the normal start screen', r.st == 'ready' && !r.rush && r.pz == -1 && !(await hasCard(p)), r);
 // ---- the normal game afterwards plays and saves as before ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H(`h.board([${JSON.stringify(row(13, {0:0, 1:1, 2:0, 3:1}))}]); h.set({cur:2, next:2}); const c = h.cell(0, 8); h.aimAt(c.x, c.y); h.fire(); return 1`); await p.waitForTimeout(1200); r = await H('return g');
 ok('the normal game: a miss counts as before, no clock, no pause button', r.st == 'play' && !r.rush && r.shotsToDrop == r.max - 1 && r.left == 5 && !(await H('return h.pause()')), r);
 await H('h.blur(); return 1'); ok('the normal game does not pause on a window switch (nothing moves in it)', !(await H('return g.paused')));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); let sv = JSON.parse(await saved());
 ok('the saved normal game has its ten old fields', sv && Object.keys(sv).sort().join() == 'cur,drop,grid,next,rc,rf,rp,score,shotsToDrop,v' && sv.v == 1, sv);
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(600); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, and the rush records and the look are still there', r.st == 'ready' && r.resumed && r.left == 5 && r.rec.tb == 85 && r.rec.tm == 2 && r.rec.tg == 3 && r.skin == 'buoy', r);
 ok('no rush over a waiting saved game', (await H('return h.rush()')) === false);
 await p.mouse.click(...rbXY(B)); await p.waitForTimeout(250); r = await H('return g'); ok('the button says to finish the saved game first', r.rNote == 1 && r.st == 'ready' && !(await hasCard(p)), r);
 await S(11);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('the waiting saved game is handed back unchanged', (await saved()) == JSON.stringify(sv));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.bubble));
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-bubble-rec', JSON.stringify({bs:900, pz:[2]})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen and an old record file opens the rush', r.touch && r.rushOn && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-20.png')});
 await q.touchscreen.tap(...rbXY(B)); await q.waitForTimeout(350); r = await card(q);
 ok('phone: a tap on Pond Rush opens its page inside the screen, and it fits', r && r.l >= -1 && r.r <= r.iw + 1 && r.go == 'Play' && r.tabTops == 1 && r.sh <= r.ch + 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-21.png')});
 const mid = await q.evaluate(() => { const e = document.querySelector('[data-gp=bp-rgo]').getBoundingClientRect(); return [e.left + e.width/2, e.top + e.height/2]; });
 await q.touchscreen.tap(mid[0], mid[1]); await q.waitForTimeout(500); r = await HM('return g');
 ok('phone: a tap on Play starts the rush and shoots nothing', r.rush && r.st == 'play' && !r.shot && !r.rGo, r);
 await q.touchscreen.tap(...at(B, r.PAUSE_AT.x, r.PAUSE_AT.y)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on the round button pauses and shoots nothing', r.paused && !r.shot && !r.rGo, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-22.png')});
 await q.waitForTimeout(400); await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap goes on and shoots nothing', !r.paused && !r.shot && !r.rGo, r);
 const cdp = await M.ctx.newCDPSession(q), tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type == 'touchEnd' ? [] : [{x, y}]});
 let [x1, y1] = at(B, 210, 400), [x2] = at(B, 300, 400); await tp('touchStart', x1, y1); await q.waitForTimeout(60); for (let i = 1; i <= 5; i++) { await tp('touchMove', x1 + (x2 - x1)*i/5, y1); await q.waitForTimeout(30); } await tp('touchEnd'); await q.waitForTimeout(80); r = await HM('return g');
 ok('phone: drag and let go shoots and starts the clock', r.rGo && (r.shot || r.left != 75), r); await q.waitForTimeout(900);
 if (shot) await q.screenshot({path:shot.replace('.png','-23.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
