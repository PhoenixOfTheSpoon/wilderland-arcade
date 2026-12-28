// Games Polish, lap 3: Pong (44b). The Champion Match (spin, own records, never a save, no arcade score), the Pinecone and Acorn balls, H key, Tab and Enter on the card.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pong, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('pong')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pg-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pg-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=pg-ok]').getBoundingClientRect(), bk = [...c.querySelectorAll('[data-bk]')], sk = [...c.querySelectorAll('[data-sk]')], go = c.querySelector('[data-gp=pg-xgo]'); const tops = a => [...new Set(a.map(e => Math.round(e.getBoundingClientRect().top)))].length;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), lock:!!c.querySelector('[data-gp=pg-xlock]'), go:go ? go.textContent : '', xrecs:[...c.querySelectorAll('[data-xrec]')].map(e => e.textContent).join(), bks:bk.map(e => e.dataset.bk + e.dataset.open).join(), sks:sk.map(e => e.dataset.sk + e.dataset.open).join(), bkTops:tops(bk), skTops:tops(sk), tabTops:tops([...c.querySelectorAll('[data-tab]')]), tabs:c.querySelectorAll('[data-tab]').length,
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : e.dataset.bk ? 'bk-' + e.dataset.bk : 'tab-' + e.dataset.tab)).join(), ring:(a => a && c.contains(a) ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth : '')(document.activeElement)}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pg-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-pong-rec') || '{}'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['pong'] || null)`);
 const tix = q => q.evaluate(`${app}.P.tickets`);
 const px = (q, B, x, y) => q.evaluate(([X, Y]) => { const c = document.querySelector('[data-gp=pg-wrap] canvas'), r = c.getBoundingClientRect(), d = c.getContext('2d').getImageData(Math.round(X*c.width/r.width), Math.round(Y*c.height/r.height), 1, 1).data; return [d[0], d[1], d[2]]; }, [x, y]);
 const src = fs.readFileSync('games-action.js', 'utf8'), a0 = src.indexOf("A.register('pong'"), blk = src.slice(a0, src.indexOf('\n}});', a0));
 ok('no emoji or symbol characters in the Pong code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN, it = W.items.find(i => /Champion/.test(i[1])) || ['', '', '']; return {v:W.v, t:it[1], x:it[2], b:window.WL_BUILD}; });   // 47n: looks its own item up (it asked for the newest one and had failed on every build since 44b)
 ok("What's New: an item for the Champion Match, plain characters, its label is the build's", /Champion/.test(wn.t) && !/[^\x00-\x7F]/.test(wn.t + wn.x) && wn.v == wn.b, wn);
 // an old record from before lap 3: 2 wins, no champion fields
 const old = {g:4, w:2, l:2, s:1, bs:2, br:9, so:0, wb:12, wg:3, wl:4, pk:'log'};
 await p.evaluate(o => localStorage.setItem('wl-pong-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged: Log paddle, plain ball, the Champion button locked at 2 wins', r.st == 'ready' && r.mode == 'c' && r.skin == 'log' && r.bk == 'plain' && !r.xOpen && r.wOpen && r.balls == 'plain1,cone0,acorn0' && JSON.stringify(await lsRec(p)) == JSON.stringify(old), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the locked button opens the Champion page with the lock note and no play button, and starts nothing', c && c.lock && !c.go && /win 3 Pong matches/.test(c.txt) && /2 of 3/.test(c.txt) && c.xrecs == '0,0,0' && c.tabs == 4 && c.tabTops == 1 && !c.emoji && r.mode == 'c' && r.st == 'ready' && r.helpPage == 2, c);
 ok('the Champion page fits, three balls on one line, the locked balls are not Tab stops', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.bkTops == 1 && c.bks == 'plain1,cone0,acorn0' && c.live == 'tab-0,tab-1,tab-2,tab-3,bk-plain,pg-ok', c && {sh:c.sh, ch:c.ch, live:c.live});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card and the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.mouse.move(5, 5);   // a resting mouse must not hover a button (the arcade lifts a hovered button a little)
 // ---- the keyboard on the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('H opens How to play on the Pong page, and the page still fits with five paddles on one line', c && r.helpPage == 0 && /H opens this card and Tab walks it/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.skTops == 1 && !r.kbFoc, c && {sh:c.sh, ch:c.ch, t:c.skTops, sw:c.sw, cw:c.cw, ok:c.okVis, kb:r.kbFoc, pg:r.helpPage, tx:/H opens this card and Tab walks it/.test(c.txt)});
 ok('the stops for Tab: three tabs, the open paddles, Got it', c && c.live == 'tab-0,tab-1,tab-2,tab-3,sk-plain,sk-log,pg-ok', c && c.live);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes it again', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('H'); await p.waitForTimeout(150); ok('capital H opens it too', await hasCard(p));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); ok('Enter with nothing in focus closes the card and starts no match', !(await hasCard(p)) && r.st == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(150);
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); r = await H('return g'); c = await card(p);
 ok('Tab goes to the first tab and shows a ring', r.foc == 'tab-0' && r.kbFoc && /solid 3px/.test(c.ring), {f:r.foc, ring:c.ring});
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); r = await H('return g'); ok('Shift+Tab wraps to Got it', r.foc == 'pg-ok', r.foc);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); r = await H('return g'); ok('and back to the Log paddle', r.foc == 'sk-log', r.foc);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('Enter on the Plain paddle picks it, the card stays open and the ring stays on it', r.skin == 'plain' && r.foc == 'sk-plain' && r.kbFoc && c && /solid 3px/.test(c.ring) && (await lsRec(p)).pk == 'plain', {s:r.skin, f:r.foc});
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('Space on the Log paddle picks it back', r.skin == 'log' && r.foc == 'sk-log' && r.st == 'ready', {s:r.skin, f:r.foc});
 for (let i = 0; i < 4; i++) { await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(60); } r = await H('return g');
 ok('Shift+Tab walks back to the Wall Rally tab', r.foc == 'tab-1', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ok('Enter on a tab turns the page and keeps the place', r.helpPage == 1 && r.foc == 'tab-1' && r.kbFoc, {pg:r.helpPage, f:r.foc});
 await p.click('[data-tab="2"]'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g');
 ok('Space after a mouse click closes the card as before and starts nothing', !(await hasCard(p)) && r.st == 'ready' && !r.kbFoc, r.st);
 // ---- H never opens in play, works in a pause ----
 await p.keyboard.press(' '); await p.waitForTimeout(200); await p.keyboard.press('h'); await p.waitForTimeout(150); r = await H('return g');
 ok('H does nothing during play', r.st == 'play' && !(await hasCard(p)) && !r.paused, r.st);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.keyboard.press('h'); await p.waitForTimeout(200); r = await H('return g');
 ok('H opens the card in a pause', r.paused && (await hasCard(p)) && r.helpPage == 0, {pa:r.paused});
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await H('return g'); ok('and closes it, still paused', r.paused && !(await hasCard(p)));
 await p.waitForTimeout(400); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
 // finish this Pong match with a win (the third): the Champion opens
 const t0 = await tix(p);
 await H('h.set({me:4, ai:1, serveT:0, ball:{x:470, y:240, vx:400, vy:0}, ay:60}); return 1'); await p.waitForTimeout(1200); r = await H('return g');
 ok('a third Pong win ends the match as before and opens the Champion', r.st == 'dead' && r.me == 5 && r.rec.w == 3 && r.rec.g == 5 && r.xOpen && r.skin == 'moss', {st:r.st, rec:r.rec});
 const t1 = await tix(p);
 await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(300); r = await H('return g');
 ok('the Champion button now opens the Champion Match start screen', r.mode == 'x' && r.st == 'ready' && !(await hasCard(p)) && (await saved(p)) == 'null', {m:r.mode, st:r.st});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('H in the Champion Match opens its own page, with a Back to Pong button, and it fits', c && r.helpPage == 2 && c.go == 'Back to Pong' && !c.lock && c.sh <= c.ch + 1 && c.okVis && c.live == 'tab-0,tab-1,tab-2,tab-3,bk-plain,pg-xgo,pg-ok', c && {go:c.go, live:c.live, sh:c.sh, ch:c.ch});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts the Champion Match', r.st == 'play' && r.mode == 'x' && r.me == 0 && r.ai == 0, r.st);
 // spin from the Champ: the ball curves
 await H('h.set({serveT:0, py:120, ay:300, ball:{x:440, y:300, vx:300, vy:0}}); return 1'); await p.waitForTimeout(140); r = await H('return g');
 ok('the Champ returns the ball with spin, away from your paddle', r.ball.vx < 0 && r.sp > 60 && r.rally == 1, {vx:r.ball.vx, sp:r.sp});
 const vy0 = r.ball.vy; await p.waitForTimeout(250); r = await H('return g');
 ok('a spinning ball curves (its vy grows) and the spin fades', r.ball.vy > vy0 + 10 && r.sp > 0, {vy0, vy:r.ball.vy, sp:r.sp});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // spin from the player: a moving paddle
 await H('h.set({py:240, pvy:400, ball:{x:34, y:240, vx:-300, vy:0, sp:0}}); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a moving paddle spins the ball back and says SPIN!', r.ball.vx > 0 && r.sp > 100 && r.pops.includes('SPIN!'), {vx:r.ball.vx, sp:r.sp, pops:r.pops});
 await H('h.set({py:240, pvy:0, ball:{x:34, y:240, vx:-300, vy:0, sp:0}}); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a still paddle gives no spin', r.ball.vx > 0 && Math.abs(r.sp) < 30, {sp:r.sp});
 // the Champ is faster than the CPU
 await H('h.set({ay:60, serveT:.5, ball:{x:240, y:420, vx:0.001, vy:0}}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('the Champ paddle moves faster than the Pong CPU (250 a second on Normal)', (r.ay - 60) / .3 > 260, r.ay);
 // a point for the Champ: no quiz, no arcade score
 await H('h.set({serveT:0, py:60, ball:{x:6, y:400, vx:-400, vy:0, sp:0}}); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('the Champ scores: banner, no question', r.ai == 1 && /CHAMP SCORES/.test(r.ban) && !r.quizzing, r.ban);
 await H('h.set({serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0, sp:0}}); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('a point for you: banner, no +100', r.me == 1 && /POINT!/.test(r.ban) && !r.pops.includes('+100'), {ban:r.ban, pops:r.pops});
 ok('a Champion Match is never a saved game', (await H('return JSON.stringify(h.snapNow())')) == 'null');
 // pause works
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); ok('Enter pauses a Champion Match', r.paused);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); ok('and goes on', !r.paused && r.st == 'play');
 // win it
 await H('h.set({me:4, serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0, sp:0}}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); let ls = await lsRec(p);
 ok('beating the Champ: own counts go up, the Pinecone ball is earned and put on, Pong records untouched', r.st == 'dead' && r.mode == 'x' && ls.cw == 1 && ls.cg == 1 && !ls.cl && ls.bk == 'cone' && r.bk == 'cone' && r.xNew == 'Pinecone' && ls.w == 3 && ls.g == 5 && ls.l == 2 && ls.s == 2 && ls.br == 9 && r.balls == 'plain1,cone1,acorn0', {ls, xNew:r.xNew});
 ok('no tickets, no arcade score and no save from a Champion Match', (await tix(p)) == t1 && (await saved(p)) == 'null', {t1, now:await tix(p)});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // lose one
 await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({ai:4, serveT:0, py:60, ball:{x:6, y:400, vx:-400, vy:0, sp:0}}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ls = await lsRec(p);
 ok('losing to the Champ: a loss in its own counts, nothing taken away', r.st == 'dead' && ls.cw == 1 && ls.cl == 1 && ls.cg == 2 && ls.bk == 'cone' && ls.w == 3 && ls.l == 2 && ls.s == 2, ls);
 // two more wins: Acorn
 for (let i = 0; i < 2; i++) { await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({me:4, serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0, sp:0}}); return 1'); await p.waitForTimeout(1300); }
 r = await H('return g'); ls = await lsRec(p);
 ok('the third Champion win earns the Acorn ball', ls.cw == 3 && r.bk == 'acorn' && r.xNew == 'Acorn' && r.balls == 'plain1,cone1,acorn1', {ls, bk:r.bk});
 // the ball picker
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('the card shows the Champion records and three open balls', c && c.xrecs == '3,1,4' && c.bks == 'plain1,cone1,acorn1' && c.sh <= c.ch + 1 && c.bkTops == 1, c && {x:c.xrecs, b:c.bks, sh:c.sh, ch:c.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.click('[data-bk="cone"]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click picks the Pinecone ball and the card stays open', r.bk == 'cone' && (await hasCard(p)) && (await lsRec(p)).bk == 'cone', r.bk);
 await p.click('[data-gp=pg-xgo]'); await p.waitForTimeout(250); r = await H('return g'); ok('Back to Pong on the card goes back to Pong', r.mode == 'c' && r.st == 'ready' && !(await hasCard(p)), r.mode);
 // Pong itself is as before: a point is 100 and the picked ball is used
 await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0}}); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('Pong plays as before: +100 pop, no spin, the CPU name in the banner', r.me == 1 && r.pops.includes('+100') && r.sp == 0 && /You 1, CPU 0/.test(r.ban), {ban:r.ban, pops:r.pops});
 await H('h.set({serveT:0, py:120, ay:300, ball:{x:440, y:300, vx:300, vy:0}}); return 1'); await p.waitForTimeout(140); r = await H('return g');
 ok('the Pong CPU puts no spin on the ball', r.ball.vx < 0 && r.sp == 0, r.sp);
 await H('h.set({serveT:5, ball:{x:240, y:240, vx:200, vy:0}}); return 1'); await p.waitForTimeout(700);
 const snap = await H('return JSON.stringify(h.snapNow())'); ok('a Pong match in progress is still a save with the old fields only', /^\{"me":1,"ai":0,"mr":\d+\}$/.test(snap), snap);
 // reload: the save and the records load
 await p.keyboard.press('Escape'); await p.waitForTimeout(900);
 const sv = await saved(p); await p.reload(); await p.waitForTimeout(5000); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(700); await quiet(p); r = await H('return g');
 ok('after a reload the saved Pong match and the records are back, the Pinecone ball still picked', r.me == 1 && r.ai == 0 && r.resumed && r.bk == 'cone' && r.rec.cw == 3 && r.rec.w == 3 && r.xOpen, {sv, me:r.me, res:r.resumed, bk:r.bk});
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-pong-rec', JSON.stringify({g:6, w:4, l:2, s:1, bs:2, cw:1, cg:1, bk:'cone'})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: three buttons inside the table', r.touch && r.CB.y + r.CB.h < 480 && r.xOpen && B.w <= 480 + 1, {CB:r.CB, w:B.w});
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.touchscreen.tap(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap on Champion opens the Champion Match', r.mode == 'x' && r.st == 'ready', r.mode);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); await q.evaluate(() => document.querySelector('[data-tab="2"]').click()); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Champion page fits, tabs and balls on one line', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.bkTops == 1 && c.tabTops == 1 && c.bks == 'plain1,cone1,acorn0', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.evaluate(() => document.querySelector('[data-tab="0"]').click()); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the How to play page still fits', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.skTops == 1, c && {sh:c.sh, ch:c.ch});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED ' + fails + ' of ' + n : 'ALL ' + n + ' PASS'); process.exit(fails ? 1 : 0);
})();
