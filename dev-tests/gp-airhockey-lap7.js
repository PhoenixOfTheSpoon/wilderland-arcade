// Games Polish, lap 7: Air Hockey. The Pond table for 12 medal points (`th` may be 2), the Medals line on the start and end screens as a button to the
// Medals page, HAT TRICK for three goals in a row, a range no longer names a table look it did not bring; old records and the saved match load.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mkH = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(), g = h.gp(); ' + s + ' })()');
 const H = mkH(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('airhockey')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ah-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/400}; });
 const clip = B => ({x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8});
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['airhockey'] || null)`);
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.state.liveScore, a.P.tickets, a.P.earned]); })()');
 const cardOf = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && getComputedStyle(e).display != 'none', qs = s => k.querySelector(s), kr = k.getBoundingClientRect(), bt = s => { const e = qs(s); if (!e) return null; const r = e.getBoundingClientRect(); return {on:e.dataset.on, open:e.dataset.open, live:e.dataset.live || '', tx:e.textContent, fit:e.scrollWidth <= e.clientWidth + 1, in:r.left >= kr.left && r.right <= kr.right, h:r.height}; };
   return {sh:k.scrollHeight, ch:k.clientHeight, p:[0,1,2,3,4,5].map(i => vis(qs('[data-gp=ah-pg'+i+']'))), emoji:/\p{Extended_Pictographic}/u.test(k.textContent), lock:qs('[data-gp=ah-dusklock]') ? qs('[data-gp=ah-dusklock]').textContent : '', pic:!!qs('[data-gp=ah-kpic]'), dusk:bt('[data-gp=ah-dusk]'), pond:bt('[data-gp=ah-pond]'), look:(qs('[data-gp=ah-looks]')||{dataset:{}}).dataset.look, pts:(qs('[data-gp=ah-mpts]')||{dataset:{}}).dataset.n, foc:document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.gp || '' : ''}; });
 const card = () => cardOf(p);
 const past = async () => { for (let i = 0; i < 40; i++) { if ((await H('return g.overT')) <= 0) break; await W(100); } await W(100); };
 const wn = () => p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /^Let.s play/.test(z.textContent.trim())); if (x) x.click(); });
 const lsRec = () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-hockey-rec') || '{}'));
 const mid = (q, r) => [q.x + (r.x + r.w/2)*q.k, q.y + (r.y + r.h/2)*q.k];
 const OLD = {w:4, l:2, s:1, bs:2, br:7, em:'leaf', tn:1, tb:500, tm:1, tk:12, th:0};

 await p.evaluate(o => localStorage.setItem('wl-hockey-rec', JSON.stringify(o)), OLD);
 await open(p, app); await wn(); let B = await box(p), r = await H('return g');
 ok('start: the old records load, 4 medal points, no look, the Pond table is shut at 12', r.st == 'ready' && r.rec.w == 4 && r.mdPts == 4 && r.look == 0 && !r.pondOpen && r.POND_NEED == 12 && r.rec.th === 0, r);
 ok('opening the game does not rewrite the record file', JSON.stringify(await lsRec()) == JSON.stringify(OLD), await lsRec());
 ok('the Medals line is on the start screen, above the title and clear of the buttons', r.ML && r.ML.y >= 8 && r.ML.y + r.ML.h <= 200 && r.ML.x >= 8 && r.ML.x + r.ML.w <= 392 && r.ML.y + r.ML.h < r.HB.y, r.ML);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const sh0 = await shell();
 await p.mouse.click(...mid(B, r.ML)); await W(300); let c = await card(); if (!c) { await W(3000); await wn(); await p.mouse.click(...mid(B, r.ML)); await W(300); c = await card(); } r = await H('return g');
 ok('a click on the Medals line opens the Medals page and starts nothing', c && c.p.join() == 'false,false,false,false,true,false' && r.st == 'ready' && r.helpOpen, {c, st:r.st});
 ok('under 6 points: one line names both looks, the picture is there, the page fits', c.pic && /Dusk at 6 medal points, Pond at 12/.test(c.lock) && !c.dusk && !c.pond && c.sh <= c.ch + 1 && !c.emoji && c.pts == '4', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(200); ok('Escape leaves the card first', !(await card()) && (await p.evaluate(app+'.state.game')) == 'airhockey');
 r = await H('return g'); await p.mouse.click(B.x + 200*B.k, B.y + 130*B.k); await W(300); r = await H('return g'); ok('a click beside the line still starts a match', r.st == 'play' && !r.sideOn, r);
 await p.mouse.move(B.x - 80, B.y + 300);
 // HAT TRICK
 for (let i = 0; i < 2; i++) { await H('h.set({serveT:0, rally:0}); s.puck.vx = 0; s.puck.vy = 0; h.goal(true); return 1'); await W(150); }
 r = await H('return g'); ok('two goals in a row: no pop yet', r.meRun == 2 && !r.pops.includes('HAT TRICK!') && r.score == 200, r);
 await H('h.set({serveT:0, rally:0}); h.goal(true); return 1'); await W(150); r = await H('return g');
 ok('the third goal in a row pops HAT TRICK and pays the usual 100', r.meRun == 3 && r.pops.includes('HAT TRICK!') && r.score == 300 && r.sMe == 3 && JSON.parse(await shell())[0] == 300, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await W(1000); await H('h.set({serveT:0, rally:0}); h.goal(true); return 1'); await W(150); r = await H('return g'); ok('the fourth in a row pops nothing new', r.meRun == 4 && !r.pops.includes('HAT TRICK!'), r.pops);
 await H('h.set({serveT:0, rally:0}); h.goal(false); return 1'); await W(150); r = await H('return g'); ok('a CPU goal ends the row', r.meRun == 0 && r.sAi == 1, r);
 await H('h.set({serveT:0, rally:0}); h.goal(true); h.set({serveT:0}); h.goal(true); return 1'); await W(150); r = await H('return g'); ok('two more are not a hat trick', r.meRun == 2 && !r.pops.includes('HAT TRICK!') && r.sMe == 6, r);
 await H('h.set({serveT:0, rally:0}); h.goal(true); return 1'); await W(300); await wn(); r = await H('return g');
 ok('the match is won as before: 5 wins, Silver for Match Wins, 5 points, no look named', r.st == 'over' && r.rec.w == 5 && r.score == 1700 && r.newMd == 'Silver medal: Match Wins' && r.mdPts == 5 && r.lookNote == '' && r.look == 0 && r.ML, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await past(); await p.mouse.click(...mid(B, r.ML)); await W(300); c = await card(); ok('the Medals line on the end screen opens the Medals page too', c && c.p[4] && c.pts == '5', c);
 await p.keyboard.press('Escape'); await W(200);
 // a range that brings a medal but no look
 r = await H('return h.begin("drift")'); await W(300);
 for (let i = 0; i < 12; i++) { await W(330); await H('const q = g.tg.find(z => z.up); if (q) { h.set({serveT:0}); s.puck.x = q.x; s.puck.y = q.y + 6; s.puck.vx = 0; s.puck.vy = -60; } return 1'); await W(120); }
 await W(200); r = await H('return g');
 ok('a first medal on the Drift Range: past 6 points the screen names the Dusk table; it was turned off before (th 0) and stays off', r.st == 'over' && r.rWon && r.rec.um >= 1 && r.mdPts >= 6 && r.newDusk && r.lookNote == 'Dusk' && r.look == 0 && r.rec.th === 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await past(); r = await H('return h.begin("range")'); await W(300);
 for (let i = 0; i < 12; i++) { await W(330); await H('const q = g.tg.find(z => z.up); if (q) { h.set({serveT:0, rT:20}); s.puck.x = q.x; s.puck.y = q.y + 6; s.puck.vx = 0; s.puck.vy = -60; } return 1'); await W(120); }
 await W(200); r = await H('return g');
 ok('a better medal on the Bullseye Range names NO table look (it used to say Dusk)', r.st == 'over' && r.rWon && r.rec.tm > 1 && !!r.newMd && r.lookNote == '' && !r.newPond, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // 11 points: the Pond button is shut
 await past(); await H('h.set({rec:{w:14, bs:5, br:12, tm:3, um:0, cw:0, th:0}}); return 1'); r = await H('return g');
 ok('11 points with the Dusk table turned off: no look, Pond shut', r.mdPts == 11 && !r.pondOpen && r.look == 0, r);
 await p.mouse.click(...mid(B, r.ML)); await W(300); c = await card();
 ok('the Medals page: Dusk off, Pond shut with its price, both on one row inside the card, it fits', c && c.dusk && c.dusk.on == '0' && c.dusk.open == '1' && c.pond && c.pond.open == '0' && c.pond.live == '' && c.pond.tx == 'Pond table: 12 points' && c.dusk.fit && c.pond.fit && c.dusk.in && c.pond.in && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.click('[data-gp=ah-pond]', {force:true}); await W(200); r = await H('return g'); ok('a click on the shut Pond button does nothing', r.rec.th === 0 && r.look == 0, r);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); for (let i = 0; i < 12; i++) { c = await card(); if (c.foc == 'ah-dusk') break; await p.keyboard.press('Tab'); await W(60); }
 await p.keyboard.press('Tab'); await W(100); c = await card(); ok('Tab reaches Dusk and skips the shut Pond', c.foc == 'ah-ok', c.foc);
 await p.keyboard.press('Escape'); await W(200);
 // the 15th win: Gold, 12 points, the Pond table
 await p.keyboard.press(' '); await W(400); await H('h.set({sMe:6, sAi:2, serveT:0}); h.goal(true); return 1'); await W(300); await wn(); r = await H('return g');
 ok('the 15th win: Gold for Match Wins, 12 points open the Pond table and put it on', r.st == 'over' && r.rec.w == 15 && r.newMd == 'Gold medal: Match Wins' && r.mdPts == 12 && r.newPond && r.lookNote == 'Pond' && r.pondOpen && r.rec.th === 2 && r.look == 2 && !r.duskOn, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await past(); await p.keyboard.press(' '); await W(1500); r = await H('return g'); ok('the next normal match is on the Pond table; the notes are gone', r.st == 'play' && r.look == 2 && !r.newPond && !r.newMd, r);
 await p.mouse.move(B.x - 80, B.y + 300); await W(200); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await H('h.set({sMe:1, rally:0, serveT:0}); return 1');
 // reload with the match saved
 await p.evaluate(app+'.closeAll()'); await W(700); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500); await p.reload(); await W(5500); await open(p, app);
 for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(400); } await W(1000); await wn(); B = await box(p);
 r = await H('return g'); ok('after a reload: the saved match waits with its old fields, the records and the Pond table are kept', r.st == 'ready' && r.skip && r.sMe == 1 && r.rec.w == 15 && r.rec.th === 2 && r.look == 2 && r.mdPts == 12 && JSON.stringify(Object.keys(r.pend).sort()) == '["sAi","sMe","score","v"]', r);
 await p.mouse.click(...mid(B, r.ML)); await W(300); c = await card(); r = await H('return g');
 ok('over a saved match the line opens the Medals page: Pond on, Dusk off', c && c.p[4] && c.pond.on == '1' && c.pond.open == '1' && c.pond.tx == 'Pond table: on' && c.dusk.on == '0' && c.look == '2' && c.sh <= c.ch + 1 && r.skip, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-gp=ah-dusk]'); await W(200); c = await card(); r = await H('return g'); ok('a click on Dusk switches to it (th = 1)', r.rec.th === 1 && r.look == 1 && c.dusk.on == '1' && c.pond.on == '0' && c.pond.tx == 'Pond table: off', {c, th:r.rec.th});
 await p.click('[data-gp=ah-pond]'); await W(200); r = await H('return g'); ok('a click on Pond switches back (th = 2)', r.rec.th === 2 && r.look == 2, r.rec);
 await p.click('[data-gp=ah-pond]'); await W(200); c = await card(); r = await H('return g'); ok('a second click turns the look off (th = 0), the card stays', c && r.rec.th === 0 && r.look == 0 && c.pond.on == '0' && c.dusk.on == '0', r.rec);
 await p.focus('[data-gp=ah-pond]'); await p.keyboard.press('Enter'); await W(200); c = await card(); r = await H('return g'); ok('Enter on Pond turns it on again and keeps the card', c && r.rec.th === 2 && r.look == 2, r.rec);
 await p.keyboard.press('Escape'); await W(200); await p.keyboard.press('c'); await W(300); r = await H('return g'); ok('a waiting saved match still refuses the Champion match', r.st == 'ready' && !r.champ && r.skip, r);
 await p.keyboard.press(' '); await W(400); r = await H('return g'); ok('Space goes on with the saved match', r.st == 'play' && r.sMe == 1 && !r.skip, r);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 const init = () => (s => { if (!sessionStorage.getItem('wl-test-init')) { sessionStorage.setItem('wl-test-init', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s.s)); localStorage.setItem('wl-hockey-rec', s.rec); } localStorage.setItem('wl-wn','2099-01-01a'); localStorage.setItem('wl-road-welcomed','1'); });
 const SV = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 // a record file that cannot be read
 { const c3 = await b.newContext({viewport:{width:1366,height:800}}); await c3.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c3.newPage(); const e3 = []; q.on('pageerror', e => e3.push(e.message));
   await q.addInitScript(init(), {s:SV, rec:'not json {'}); await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await open(q, app); const HQ = mkH(q), Q = await box(q);
   let u = await HQ('return g'); ok('unreadable records: no Medals line, no look', u.recBad && u.ML === null && u.look == 0 && !u.pondOpen, u);
   await q.waitForTimeout(3000); await q.mouse.click(Q.x + 200*Q.k, Q.y + 86*Q.k); await q.waitForTimeout(300); u = await HQ('return g'); ok('a click where the line would be starts a match; the file is left as it was', u.st == 'play' && !u.helpOpen && (await q.evaluate(() => localStorage.getItem('wl-hockey-rec'))) == 'not json {' && e3.length == 0, {u, e3}); await c3.close(); }
 // phone
 { const { devices } = require('playwright'); const c2 = await b.newContext({...devices['iPhone 12']}); await c2.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
   await q.addInitScript(init(), {s:SV, rec:JSON.stringify({w:15, l:3, bs:5, br:12, tn:1, tb:290, tm:3, cw:1, th:2})});
   await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await open(q, app); const P = await box(q), HP = mkH(q), t = await HP('return g'), iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: 13 points, the Pond table is on, the Medals line is on screen and at least 26 px high', t.mdPts == 13 && t.look == 2 && t.ML && P.y + t.ML.y*P.k >= 0 && P.x + t.ML.x*P.k >= 0 && P.x + (t.ML.x + t.ML.w)*P.k <= iw + 1 && t.ML.h*P.k >= 26, {ML:t.ML, P});
   if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
   await q.touchscreen.tap(...mid(P, t.ML)); await q.waitForTimeout(400); const cc = await cardOf(q), bb = await q.evaluate(() => [...document.querySelectorAll('[data-gp=ah-dusk],[data-gp=ah-pond]')].map(e => { e.scrollIntoView({block:'nearest'}); const r = e.getBoundingClientRect(); return {l:r.left, r:r.right, t:r.top, b:r.bottom}; }));
   ok('phone: a tap on the line opens the Medals page; both look buttons are on screen and not cut off', cc && cc.p[4] && cc.pond.on == '1' && cc.pond.fit && cc.dusk.fit && bb.length == 2 && bb.every(z => z.l >= -1 && z.r <= iw + 1 && z.t >= -1 && z.b <= ih + 1), {cc, bb, iw, ih});
   if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
   await q.tap('[data-gp=ah-dusk]'); await q.waitForTimeout(300); let u = await HP('return g'); ok('phone: a tap on Dusk switches the look', u.rec.th === 1 && u.look == 1, u.rec);
   await q.tap('[data-gp=ah-ok]'); await q.waitForTimeout(300); await q.touchscreen.tap(P.x + 200*P.k, P.y + 260*P.k); await q.waitForTimeout(400); u = await HP('return g'); ok('phone: a tap on the table starts a match', u.st == 'play', u);
   ok('phone: no page errors', e2.length == 0, e2); await c2.close(); }
 console.log(fails ? 'FAILED '+fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
