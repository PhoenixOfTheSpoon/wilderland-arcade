// Games Polish, lap 6: Trace & Write (50r). The BEST / MEDALS pill on the page opens the Medals page, Undo brings back what Clear took away,
// the green dot pops when the line reaches it, the Fern pen (12 letter pairs traced for 2 or 3 stars, record pw), eight more Trail words, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.trace, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('trace')`); await q.waitForTimeout(1500); await noWN(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const cvOf = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return {x:c.left, y:c.top, k:c.width/480}; });
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-card]'); if (!c) return null; const k = c.querySelector('div'), o = c.querySelector('[data-gp=tw-ok]').getBoundingClientRect(), tb = [...c.querySelectorAll('[data-tab]')], f = c.querySelector('[data-gp=tw-fern]'), cr = k.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, sym:/[^\x00-\x7F]/.test(k.textContent), tabs:tb.map(e => e.textContent + e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     fern:f ? {n:f.dataset.n, txt:f.textContent} : null, live:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + (e.dataset.live || '0')).join(), inCard:[...c.querySelectorAll('[data-sk]')].every(e => { const r = e.getBoundingClientRect(); return r.left >= cr.left && r.right <= cr.right; }), wide:[...c.querySelectorAll('[data-sk]')].filter(e => e.lastChild.scrollWidth > e.lastChild.clientWidth + 1).map(e => e.dataset.sk)}; });
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf('// ================= TRACE & WRITE'), src.indexOf('// ================= ROOT OUT'));
 ok('no emoji or symbol characters in the Trace & Write code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));

 // ---- a new player: the pill says MEDALS and opens the Medals page ----
 await open(p, app); let B = await box(p), cv = await cvOf(p), r, t; const PX = v => cv.x + v*cv.k, PY = v => cv.y + v*cv.k;
 r = await H('return g'); ok('with no best round the page has a pill at the top right, under the strip and above the shape', r.XB && r.XB.x > 330 && r.XB.x + r.XB.w <= 481 && r.XB.y >= 50 && r.XB.y + r.XB.h <= 90 && r.box.y >= r.XB.y + r.XB.h && !r.rec.bs, {XB:r.XB, box:r.box});
 ok('no record file is written by opening the game', await p.evaluate(() => localStorage.getItem('wl-trace-rec')) == null);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(PX(r.XB.x + r.XB.w/2), PY(r.XB.y + r.XB.h/2)); await p.waitForTimeout(500); r = await H('return g'); t = await card(p);
 ok('a click on the pill opens the Medals page, and is not a line on the page', r.helpOpen && r.helpPage == 3 && r.strokes == 0 && t && t.tabs == 'How to play0,From Memory0,Days0,Medals1', {hp:r.helpPage, st:r.strokes, tabs:t && t.tabs});
 ok('the Medals page shows Plum and the new Fern pen, both shut, says what Fern costs, in plain text, and still fits', t && t.sks == 'plum0,fern0' && t.live == 'plum0,fern0' && t.fern && t.fern.n == '0' && /Fern pen is for 12 letter pairs \(Aa\) traced for 2 or 3 stars\. Yours: 0\./.test(t.txt) && !t.sym && t.sh <= t.ch + 1 && t.sw <= t.cw + 1 && t.okVis && t.inCard && !t.wide.length, t && {sks:t.sks, sh:t.sh, ch:t.ch, sw:t.sw, cw:t.cw, fern:t.fern, wide:t.wide});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.mouse.click(PX(240), PY(8)); await p.waitForTimeout(100);   // the card's own body: nothing
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); r = await H('return g'); ok('Escape leaves the card and the game is still open', !r.helpOpen && r.set == 'upper' && r.idx == 0, r.helpOpen);
 await p.keyboard.press('h'); await p.waitForTimeout(450); t = await card(p); ok('page one still has its five pens and no Fern', t && t.sks == 'pine1,berry0,lake0,gold0,ink0' && t.sh <= t.ch + 1, t && t.sks); await p.keyboard.press('Escape'); await p.waitForTimeout(120);

 // ---- Undo brings back what Clear took away ----
 await H(`h.set({adv:60000, round:['L','L','L','L']}); return 1`); await p.waitForTimeout(150); r = await H('return g'); const bx = r.box, d0 = r.dots[0];
 const line = async (x0, y0, x1, y1) => { await p.mouse.move(PX(x0), PY(y0)); await p.mouse.down(); await p.mouse.move(PX(x1), PY(y1), {steps:8}); await p.mouse.up(); };
 await line(bx.x + bx.w*.8, bx.y + bx.h*.4, bx.x + bx.w*.9, bx.y + bx.h*.6); await line(bx.x + bx.w*.6, bx.y + bx.h*.4, bx.x + bx.w*.7, bx.y + bx.h*.6);
 r = await H('return g'); const nPts = r.pts; ok('two lines are on the page and the dot is still waiting', r.strokes == 2 && r.wiped == 0 && !r.dots[0].hit && r.pops[0] == 0, {s:r.strokes, d:r.dots});
 await p.keyboard.press('c'); await p.waitForTimeout(80); r = await H('return g'); ok('C clears the page and says Undo brings the lines back', r.strokes == 0 && r.wiped == 2 && r.note == 'Cleared. Undo brings your lines back', {s:r.strokes, w:r.wiped, n:r.note});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('z'); await p.waitForTimeout(80); r = await H('return g'); ok('Z then puts both lines back, point for point', r.strokes == 2 && r.pts == nPts && r.wiped == 0 && r.note == '', {s:r.strokes, pts:r.pts, nPts});
 await p.keyboard.press('z'); await p.waitForTimeout(60); r = await H('return g'); ok('the next Z is the old Undo: one line less', r.strokes == 1 && r.wiped == 0, r.strokes);
 await p.click('[data-gp=tw-clear]'); await p.waitForTimeout(60); await p.click('[data-gp=tw-undo]'); await p.waitForTimeout(60); r = await H('return g'); ok('the Clear and Undo buttons do the same', r.strokes == 1 && r.wiped == 0, {s:r.strokes, w:r.wiped});
 await p.click('[data-gp=tw-clear]'); await p.waitForTimeout(60); await line(bx.x + bx.w*.6, bx.y + bx.h*.1, bx.x + bx.w*.7, bx.y + bx.h*.2); r = await H('return g'); ok('a new line after Clear forgets the cleared lines', r.strokes == 1 && r.wiped == 0, {s:r.strokes, w:r.wiped});
 await p.keyboard.press('z'); await p.keyboard.press('z'); await p.waitForTimeout(60); r = await H('return g'); ok('so Undo then only takes the new line away', r.strokes == 0 && r.wiped == 0, {s:r.strokes, w:r.wiped});
 await p.keyboard.press('c'); await p.waitForTimeout(60); r = await H('return g'); ok('Clear on an empty page keeps nothing', r.strokes == 0 && r.wiped == 0 && r.note == '', {w:r.wiped, n:r.note});
 await line(bx.x + bx.w*.8, bx.y + bx.h*.4, bx.x + bx.w*.9, bx.y + bx.h*.6); await p.keyboard.press('c'); await p.keyboard.press('s'); await p.waitForTimeout(100); r = await H('return g'); ok('the cleared lines do not follow to the next shape', r.idx == 1 && r.wiped == 0, {i:r.idx, w:r.wiped}); await p.keyboard.press('z'); await p.waitForTimeout(60); r = await H('return g'); ok('and Undo on the fresh shape does nothing', r.strokes == 0, r.strokes);

 // ---- the green dot pops when the line reaches it ----
 r = await H('return g'); const d1 = r.dots[0]; await p.mouse.move(PX(d1.x + 3), PY(d1.y - 2)); await p.mouse.down(); await p.mouse.move(PX(d1.x + 3), PY(d1.y + 40), {steps:6}); await p.waitForTimeout(90);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); await p.mouse.up(); await p.waitForTimeout(60);
 r = await H('return g'); ok('a line through the green dot takes it and pops it once', r.dots[0].hit && r.pops[0] == 1, {d:r.dots[0], pops:r.pops});
 await p.waitForTimeout(400); r = await H('return g'); ok('it is still one pop a moment later', r.pops[0] == 1, r.pops);
 await p.keyboard.press('z'); await p.waitForTimeout(80); r = await H('return g'); ok('Undo gives the dot back', !r.dots[0].hit && r.strokes == 0, r.dots[0]);
 // a letter traced in ABC does not count for the Fern pen
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(300); r = await H('return g'); const ptsL = r.fb && r.fb.pts;
 ok('a three-star L in ABC is paid as always and is no letter pair', r.fb && r.fb.s == 3 && ptsL >= 300 && ptsL <= 350 && r.rec.pw === undefined && r.rec.st == 3, {fb:r.fb, rec:r.rec});
 ok('with a best round of 0 the pill is still there while the stars show', !!r.XB, r.XB);

 // ---- an old record file (no pw) loads unchanged; the pill shows the best round and the medal ----
 await p.evaluate(app + '.closeGame ? ' + app + '.closeGame() : 0').catch(() => {}); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
 const OLD = {n:50, st:45, p3:12, rd:4, bs:1800, pr:0, pk:'berry', ms:5, mb:7, mg:1};
 await p.evaluate(o => localStorage.setItem('wl-trace-rec', JSON.stringify(o)), OLD); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(600); B = await box(p); cv = await cvOf(p);
 r = await H('return g'); ok('an old record file loads with every number as it was, the pen it had, the silver medal', r.rec.st == 45 && r.rec.bs == 1800 && r.rec.p3 == 12 && r.rec.mb == 7 && !r.recBad && r.pen == 'berry' && r.medals.join() == '2,1,1' && r.rec.pw === undefined, r.rec);
 ok('the stored file itself is untouched by opening the game', await p.evaluate(() => localStorage.getItem('wl-trace-rec')) == JSON.stringify(OLD));
 ok('the pill is wider now (BEST 1,800 with its medal) and still inside the page', r.XB && r.XB.x > 300 && r.XB.x + r.XB.w <= 481, r.XB);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // ---- eight more Trail words ----
 const TR0 = ['camp','tent','trail','creek','ridge','cabin','river','acorn','maple','otter','stone','cedar','brook','hawk','deer','frog'], TR1 = ['trout','birch','heron','moose','canoe','lodge','robin','berry'], seen = new Set(); let badR = [];
 await p.keyboard.press('5'); await p.waitForTimeout(60); await p.keyboard.press('5'); await p.waitForTimeout(100); await p.keyboard.press('1'); await p.waitForTimeout(80);   // the saved round had a star: the first press only asks
 for (let i = 0; i < 14; i++) { await p.keyboard.press('5'); await p.waitForTimeout(90); r = await H('return g'); if (r.set != 'trail' || r.round.length != 8 || new Set(r.round).size != 8 || !r.round.every(x => TR0.concat(TR1).includes(x))) badR.push(r.round); r.round.forEach(x => seen.add(x)); await p.keyboard.press('1'); await p.waitForTimeout(60); }
 ok('a Trail round is still 8 different words, all from the 24', !badR.length, badR.slice(0, 2)); ok('the new words are dealt (at least four of the eight in 14 deals)', TR1.filter(x => seen.has(x)).length >= 4, [...seen]);
 let bad = []; for (const wd of TR1) { r = await p.evaluate(c => { const h = window.Arcade._dbg.trace; h.set({round:[c]}); const g = h.gp(); return {t:g.t, n:g.dots.length, on:g.dots.every(d => d.on), x0:g.box.x, x1:g.box.x + g.box.w, y0:g.box.y, y1:g.box.y + g.box.h, fs:g.fs}; }, wd); if (!(r.n == wd.length && r.on && r.x0 >= 8 && r.x1 <= 472 && r.y0 >= 90 && r.y1 <= 366 && /^[a-z]{4,5}$/.test(wd))) bad.push(r); }
 ok('every new word fits on the page under the strip with a green dot on each letter', !bad.length, bad.slice(0, 3));
 await H(`h.set({round:['heron','moose']}); return 1`); await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});

 // ---- the Fern pen: letter pairs traced for 2 or 3 stars ----
 await p.keyboard.press('7'); await p.waitForTimeout(150); await p.keyboard.press('7'); await p.waitForTimeout(150); r = await H('return g'); ok('the letter pairs are open at 45 stars', r.set == 'pairs' && r.FERN_NEED == 12, r.set);
 await H(`h.set({adv:60000, rec:{pw:10}, round:['Aa','Bb','Cc','Dd','Ee']}); return 1`); await p.waitForTimeout(150); r = await H('return g'); const b2 = r.box;
 await line(b2.x + 20, b2.y + b2.h*.5, b2.x + 60, b2.y + b2.h*.5); await H('h.check(); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('a pair with a short line on it (no stars or one) does not count for the pen', r.fb && r.fb.s < 2 && r.rec.pw == 10 && r.pen == 'berry', {fb:r.fb, pw:r.rec.pw});
 await p.waitForTimeout(460); await H('h.goOn(); return 1'); await p.waitForTimeout(120); const st0 = (await H('return g')).rec.st;
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('a three-star pair counts one (11 of 12), is paid like every shape, and the pen stays', r.fb && r.fb.s == 3 && r.fb.pts >= 300 && r.fb.pts <= 350 && Math.abs(r.fb.pts - ptsL) <= 50 && r.rec.pw == 11 && r.rec.st == st0 + 3 && r.pen == 'berry' && !r.said.includes('NEW PEN: FERN'), {fb:r.fb, pw:r.rec.pw, pen:r.pen});
 await p.waitForTimeout(460); await H('h.goOn(); return 1'); await p.waitForTimeout(120); await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('the twelfth pair gives the Fern pen: put on at once, with a banner, and saved', r.rec.pw == 12 && r.pen == 'fern' && r.said.includes('NEW PEN: FERN') && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-trace-rec'))).pk == 'fern', {pw:r.rec.pw, pen:r.pen, said:r.said});
 const keys = Object.keys(JSON.parse(await p.evaluate(() => localStorage.getItem('wl-trace-rec')))).sort().join(); ok('the record file gained pw and nothing else; nothing was renamed or removed', keys == Object.keys(OLD).concat('pw').sort().join(), keys);
 await p.waitForTimeout(1300); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(300); await H('h.goOn(); return 1'); await p.waitForTimeout(2200);
 r = await H('return g'); ok('the pill is back once the banner has gone', !!r.XB && !r.ban, {XB:r.XB, ban:r.ban});
 // draw with it, then look at the Medals page
 r = await H('return g'); await line(r.box.x + 10, r.box.y + 20, r.box.x + r.box.w - 10, r.box.y + r.box.h - 20); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); await p.keyboard.press('c');
 await p.mouse.click(PX(r.XB.x + r.XB.w/2), PY(r.XB.y + r.XB.h/2)); await p.waitForTimeout(500); t = await card(p);
 ok('the Medals page: Fern is open and a button now, the count says 12, the page fits', t && /fern1/.test(t.sks) && /fern1/.test(t.live) && t.fern.n == '12' && t.sh <= t.ch + 1 && t.sw <= t.cw + 1 && t.okVis && t.inCard && !t.wide.length, t && {sks:t.sks, live:t.live, fern:t.fern, sh:t.sh, ch:t.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(60); const foc = await p.evaluate(() => document.activeElement && (document.activeElement.dataset.sk || document.activeElement.dataset.gp || ''));
 ok('Tab reaches the Fern button (the last one before Got it)', foc == 'fern', foc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(120); await p.keyboard.press('h'); await p.waitForTimeout(450); await p.click('[data-sk=pine]'); await p.waitForTimeout(200); r = await H('return g'); ok('Pine green can be put back on', r.pen == 'pine', r.pen);
 await p.click('[data-tab="3"]'); await p.waitForTimeout(450); await p.click('[data-sk=fern]'); await p.waitForTimeout(200); r = await H('return g'); ok('and a click on Fern puts Fern on again', r.pen == 'fern' && r.helpOpen && r.helpPage == 3, r.pen);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);

 // ---- the save after a reload ----
 const before = await H('return g'); ok('a pairs round is in the middle', before.set == 'pairs' && before.idx == 3 && before.stars.length == 3 && !before.helpOpen, {i:before.idx, st:before.stars});
 const snap = await H('return h.snapNow()'); ok('the saved round has its five old fields and no new one', snap && Object.keys(snap).sort().join() == 'idx,round,score,set,stars', snap && Object.keys(snap));
 await p.evaluate(app + '.closeGame ? ' + app + '.closeGame() : 0').catch(() => {}); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p);
 r = await H('return g'); ok('after a reload the round comes back with its place, score and stars, and the Fern pen and the count are kept', r.set == 'pairs' && r.round.join() == before.round.join() && r.idx == 3 && r.score == before.score && r.stars.join() == before.stars.join() && r.rec.pw == 12 && r.pen == 'fern' && r.rec.st == before.rec.st && r.rec.bs == 1800, {set:r.set, idx:r.idx, sc:r.score, pw:r.rec.pw, pen:r.pen});

 // ---- From Memory: the pill shows its own best and opens the same page ----
 await p.keyboard.press('s'); await p.keyboard.press('s'); await p.waitForTimeout(300); r = await H('return g');   // end the round so From Memory can start cleanly
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok('From Memory opens', (await H(`return h.swap('m')`)) === true); await H('h.set({look:60000}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('From Memory has the pill too, while the shape is shown', r.mode == 'm' && r.looking && !!r.XB, {m:r.mode, XB:r.XB}); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 cv = await cvOf(p); await p.mouse.click(PX(r.XB.x + r.XB.w/2), PY(r.XB.y + r.XB.h/2)); await p.waitForTimeout(450); r = await H('return g'); ok('a click on it opens the Medals page and the look is held behind the card', r.helpOpen && r.helpPage == 3 && r.held > 50000, {hp:r.helpPage, held:r.held});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); r = await H('return g'); ok('and goes on when the card closes', !r.helpOpen && r.looking && r.held == 0 && r.lookLeft > 50000, {l:r.lookLeft});

 // ---- phone ----
 const ctx2 = await b.newContext({...devices['iPhone 12']}); await ctx2.route(/gstatic\.com|googleapis\.com/, q=>q.abort()); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
 await p2.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i','1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-trace-rec', JSON.stringify({st:45, rd:3, bs:1100, pk:'berry', pw:12})); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); });
 await p2.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p2.waitForTimeout(5000); await open(p2, app); const H2 = mk(p2); let B2 = await box(p2), cv2 = await cvOf(p2);
 r = await H2('return g'); ok('phone: a player who already has 12 pairs finds Fern open but keeps the pen they had on', r.pen == 'berry' && r.rec.pw == 12 && !!r.XB, {pen:r.pen, XB:r.XB});
 ok('phone: the pill is at least 26 px tall under the finger', r.XB.h * cv2.k >= 26 && r.XB.w * cv2.k >= 60, {h:r.XB.h * cv2.k, w:r.XB.w * cv2.k});
 if (shot) await p2.screenshot({path:shot.replace('.png','-11.png')});
 await p2.touchscreen.tap(cv2.x + (r.XB.x + r.XB.w/2)*cv2.k, cv2.y + (r.XB.y + r.XB.h/2)*cv2.k); await p2.waitForTimeout(700); r = await H2('return g'); t = await card(p2);
 ok('phone: a tap on the pill opens the Medals page and it stays open; the tap pressed nothing on the card and drew nothing', r.helpOpen && r.helpPage == 3 && r.strokes == 0 && r.pen == 'berry', {hp:r.helpPage, open:r.helpOpen, pen:r.pen});
 ok('phone: the Medals page fits with both pens', t && t.sks == 'plum0,fern1' && t.sh <= t.ch + 1 && t.sw <= t.cw + 1 && t.okVis && t.inCard && !t.wide.length, t && {sks:t.sks, sh:t.sh, ch:t.ch, sw:t.sw, cw:t.cw, wide:t.wide});
 if (shot) await p2.screenshot({path:shot.replace('.png','-12.png')});
 await p2.tap('[data-sk=fern]'); await p2.waitForTimeout(250); r = await H2('return g'); ok('phone: a tap on Fern puts it on', r.pen == 'fern', r.pen);
 await p2.tap('[data-gp=tw-ok]'); await p2.waitForTimeout(200); r = await H2('return g'); ok('phone: Got it closes the card', !r.helpOpen, r.helpOpen);
 const bb = r.box, TX = v => cv2.x + v*cv2.k, TY = v => cv2.y + v*cv2.k;
 await p2.touchscreen.tap(TX(bb.x + bb.w/2), TY(bb.y + bb.h/2)); await p2.waitForTimeout(120); r = await H2('return g'); ok('phone: a tap on the shape is still ink', r.strokes == 1 && !r.helpOpen, r.strokes);
 await p2.tap('[data-gp=tw-clear]'); await p2.waitForTimeout(100); r = await H2('return g'); ok('phone: Clear keeps the line for Undo', r.strokes == 0 && r.wiped == 1, {s:r.strokes, w:r.wiped});
 await p2.tap('[data-gp=tw-undo]'); await p2.waitForTimeout(100); r = await H2('return g'); ok('phone: Undo brings it back', r.strokes == 1 && r.wiped == 0, {s:r.strokes, w:r.wiped});
 const e1 = errs.concat(errs2).filter(e => !/Failed to load resource/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 4));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
