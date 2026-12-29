// Games Polish, lap 6: Air Hockey. The Pine Cup (three short rounds against three rivals; own records kp / kw / kr; the Laurel puck), Leave on a paused
// side game (the cup, the Champion match, both ranges), CLOSE CALL for a CPU shot beside your goal, the card's sixth page; old records and the saved match load.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mkH = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(), g = h.gp(); ' + s + ' })()');
 const H = mkH(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('airhockey')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ah-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/400}; });
 const clip = B => ({x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8});
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['airhockey'] || null)`);
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.state.liveScore, a.P.tickets, a.P.earned, (a.P.high||{}).airhockey, (a.P.plays||{}).airhockey]); })()');
 const cardOf = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && getComputedStyle(e).display != 'none', qs = s => k.querySelector(s), hd = k.firstChild.getBoundingClientRect(), last = k.firstChild.lastChild.getBoundingClientRect(), kr = k.getBoundingClientRect();
   return {full:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, p:[0,1,2,3,4,5].map(i => vis(qs('[data-gp=ah-pg'+i+']'))), emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:[...k.querySelectorAll('[data-gp^=ah-tab]')].map(e => e.textContent).join(','), headH:hd.height, tabIn:last.right <= kr.right - 8,
     krec:[...k.querySelectorAll('[data-krec]')].map(e => e.dataset.krec+':'+e.textContent).join('|'), pic:!!qs('[data-gp=ah-cpic]'), go:!!qs('[data-gp=ah-kgo]'), lock:qs('[data-gp=ah-klock]') ? qs('[data-gp=ah-klock]').textContent : '', busy:!!qs('[data-gp=ah-kbusy]'), kin:!!qs('[data-gp=ah-kin]'),
     pks:[...k.querySelectorAll('[data-pk]')].map(e => e.dataset.pk+':'+e.dataset.open+':'+e.textContent).join('|'), pkW:[...k.querySelectorAll('[data-pk]')].every(e => e.scrollWidth <= e.clientWidth + 1)}; });
 const card = () => cardOf(p);
 const past = async () => { for (let i = 0; i < 40; i++) { if ((await H('return g.overT')) <= 0) break; await W(100); } await W(100); };
 const wn = () => p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /^Let.s play/.test(z.textContent.trim())); if (x) x.click(); });
 const lsRec = () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-hockey-rec') || '{}'));
 const OLD = {w:4, l:2, s:1, bs:2, br:7, em:'leaf', tn:1, tb:500, tm:1, tk:12, th:0};

 await p.evaluate(o => localStorage.setItem('wl-hockey-rec', JSON.stringify(o)), OLD);
 await open(p, app); await wn(); let B = await box(p), r = await H('return g');
 ok('start: the old records load, the cup is open at 4 wins, nothing of the cup is in the records', r.st == 'ready' && r.rec.w == 4 && r.cupOpen && r.CUP_NEED == 4 && r.CUPTO == 3 && r.cup == 0 && r.rec.kp === undefined && r.RIV.length == 3, r);
 ok('opening the game does not rewrite the record file', JSON.stringify(await lsRec()) == JSON.stringify(OLD), await lsRec());
 ok('five buttons, none over another, all on the table', r.HB.y + r.HB.h <= r.CB.y && r.CB.y + r.CB.h <= r.TB.y && r.TB.y + r.TB.h <= r.DB.y && r.DB.y + r.DB.h <= r.KB.y && r.KB.y + r.KB.h <= 596, [r.HB, r.CB, r.TB, r.DB, r.KB]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the card: six tabs on one line, every page fits
 await p.keyboard.press('h'); await W(250); r = await card();
 ok('H opens the card: six tabs on one line inside the card', r && r.tabs == 'Rules,Records,Range,Drift,Medals,Cup' && r.headH < 40 && r.tabIn && r.p.join() == 'true,false,false,false,false,false' && r.sh <= r.ch + 1, {...r, full:0});
 for (const i of [1, 2, 3, 4, 5]) { await p.click('[data-gp=ah-tab'+i+']'); await W(200); r = await card(); ok('page '+i+' fits', r && r.p[i] && r.sh <= r.ch + 1 && r.headH < 40 && r.tabIn && !r.emoji, {sh:r.sh, ch:r.ch, p:r.p});
   if (i == 1) { ok('Records: five pucks, the Laurel shut and named, no label cut off', /laurel:0:Win a cup$/.test(r.pks) && r.pks.split('|').length == 5 && r.pkW, r.pks); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)}); } }
 ok('the Cup page: a picture, three record cells at 0, the rules, a button', r.pic && r.krec == 'kw:0|kp:0|kr:0 of 3' && r.go && !r.lock && /first to 3 goals/.test(r.full) && /Laurel puck/.test(r.full) && /Leave twice/.test(r.full), {...r, full:r.full.slice(-600)});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const sh0 = await shell();
 await p.click('[data-gp=ah-kgo]'); await W(300); r = await H('return g'); ok('the button on the Cup page starts round 1', r.st == 'play' && r.cup == 1 && !r.champ && !r.range && !r.helpOpen && r.sideOn, r);
 await p.mouse.move(B.x - 80, B.y + 300); await W(1300); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // CLOSE CALL
 await H('h.set({serveT:0, lastHit:"me"}); s.me.x = 60; s.me.y = 400; s.ai.x = 60; s.ai.y = 100; s.puck.x = 275; s.puck.y = 560; s.puck.vx = 0; s.puck.vy = 500; return 1'); await W(120); r = await H('return g');
 ok('your own puck beside your goal is not a CLOSE CALL', !r.pops.includes('CLOSE CALL!'), r.pops);
 await W(700); await H('h.set({serveT:0, lastHit:"ai"}); s.me.x = 60; s.me.y = 400; s.ai.x = 60; s.ai.y = 100; s.puck.x = 275; s.puck.y = 560; s.puck.vx = 0; s.puck.vy = 500; return 1'); await W(120); r = await H('return g');
 ok('a hard CPU shot just beside your goal pops CLOSE CALL and scores nothing', r.pops.includes('CLOSE CALL!') && r.sMe == 0 && r.sAi == 0 && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // Leave by key
 await p.keyboard.press(' '); await W(150); r = await H('return g'); ok('Space pauses the cup', r.paused && r.st == 'play');
 await p.keyboard.press('l'); await W(150); r = await H('return g'); ok('L asks first', r.paused && r.st == 'play' && r.sureT > 2 && r.cup == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.set({sureT:0}); return 1'); await p.keyboard.press('l'); await W(150); r = await H('return g'); ok('after the 3 seconds L asks again', r.paused && r.st == 'play' && r.sureT > 2, r);
 await p.keyboard.press('l'); await W(150); r = await H('return g'); ok('the second L leaves: the start screen, no cup counted', r.st == 'ready' && r.left && r.cup == 0 && !r.paused && r.rec.kp === undefined && JSON.stringify(await lsRec()) == JSON.stringify(OLD), r);
 // by click: the cup button on the table, the Leave pill
 await p.mouse.click(B.x + (r.KB.x + r.KB.w/2)*B.k, B.y + (r.KB.y + r.KB.h/2)*B.k); await W(250); r = await H('return g'); ok('a click on the Pine Cup button starts a cup', r.st == 'play' && r.cup == 1 && !r.left, r);
 await p.mouse.move(B.x - 80, B.y + 300); await H('h.pause(true); return 1'); await W(100); r = await H('return g');
 await p.mouse.click(B.x + (r.LB.x + r.LB.w/2)*B.k, B.y + (r.LB.y + r.LB.h/2)*B.k); await W(150); r = await H('return g'); ok('a click on Leave asks first and does not go on', r.paused && r.sureT > 2 && r.st == 'play', r);
 await p.mouse.click(B.x + (r.LB.x + r.LB.w/2)*B.k, B.y + (r.LB.y + r.LB.h/2)*B.k); await W(150); r = await H('return g'); ok('the second click leaves', r.st == 'ready' && r.left && r.cup == 0, r);
 // a whole cup
 await p.mouse.move(B.x - 80, B.y + 300); await p.keyboard.press('k'); await W(250); r = await H('return g'); ok('K starts a cup', r.st == 'play' && r.cup == 1, r);
 await H('h.set({sMe:1, serveT:0}); h.goal(true); return 1'); await W(200); r = await H('return g'); ok('a goal in the cup: 2 to 0, no points, the match goes on', r.st == 'play' && r.sMe == 2 && r.score == 0, r);
 await H('h.set({serveT:0}); h.goal(true); return 1'); await W(200); r = await H('return g'); ok('the third goal wins round 1; the cup is not counted yet', r.st == 'over' && r.cup == 1 && r.cupEnd == 'next' && r.cupWins == 1 && r.rec.kp === undefined, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await past(); await p.keyboard.press('c'); await p.keyboard.press('b'); await W(150); r = await H('return g'); ok('between rounds C and B start nothing', r.st == 'over' && r.cup == 1 && !r.champ && !r.range, r);
 await p.mouse.click(B.x + (r.CB.x + r.CB.w/2)*B.k, B.y + (r.CB.y + r.CB.h/2)*B.k); await W(250); r = await H('return g'); ok('a click where the Champion button was goes to round 2', r.st == 'play' && r.cup == 2 && r.sMe == 0 && r.sAi == 0 && !r.champ, r);
 await p.mouse.move(B.x - 80, B.y + 300); await H('h.set({sMe:2, sAi:2, serveT:0}); h.goal(true); return 1'); await W(200); await past(); await p.keyboard.press(' '); await W(1300); r = await H('return g'); ok('Space goes to the final', r.st == 'play' && r.cup == 3, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await H('h.set({sMe:2, sAi:1, serveT:0}); h.goal(true); return 1'); await W(300); await wn(); r = await H('return g');
 ok('the final won: one cup played and won, best run 3, the Laurel puck is put on and named', r.st == 'over' && r.cupEnd == 'won' && r.rec.kp == 1 && r.rec.kw == 1 && r.rec.kr == 3 && r.pk == 'laurel' && r.newPk == 'Laurel' && r.rec.w == 4 && r.rec.l == 2 && r.rec.s == 1, r);
 ok('the cup paid nothing, sent no score and saved no match', (await shell()) == sh0 && (await saved()) == 'null', [sh0, await shell()]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // a normal match plays and pays as before
 await past(); await p.keyboard.press(' '); await W(900); r = await H('return g'); ok('Space starts a normal match on the usual table', r.st == 'play' && r.cup == 0 && !r.range && !r.champ && !r.sideOn, r);
 if (shot) { await W(500); await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)}); }
 await H('h.set({rally:2, serveT:0}); s.puck.vx = 0; s.puck.vy = 0; h.goal(true); return 1'); await W(200); r = await H('return g'); ok('a goal still scores 100 + 10 a rally hit', r.sMe == 1 && r.score == 120 && JSON.parse(await shell())[0] == 120, r);
 await H('h.pause(true); return 1'); await p.keyboard.press('l'); await p.keyboard.press('l'); await W(150); r = await H('return g'); ok('a paused normal match has no Leave: L does nothing', r.st == 'play' && r.paused && r.sMe == 1 && !r.left && r.sureT <= 0, r);
 await p.keyboard.press(' '); await W(700);
 const mid = {sMe:1, score:120}; await p.evaluate(app+'.closeAll()'); await W(700); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500); await p.reload(); await W(5500); await open(p, app);
 for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(400); } await W(1000); await wn(); B = await box(p);
 r = await H('return g'); ok('after a reload: the saved match waits with its old fields, the cup records and the Laurel puck are kept', r.st == 'ready' && r.skip && r.sMe == mid.sMe && r.score == mid.score && r.rec.kw == 1 && r.rec.kp == 1 && r.rec.kr == 3 && r.pk == 'laurel' && JSON.stringify(Object.keys(r.pend).sort()) == '["sAi","sMe","score","v"]', r);
 await p.keyboard.press('k'); await W(200); r = await H('return g'); ok('K is refused over a waiting saved match', r.st == 'ready' && r.cup == 0 && r.skip, r);
 await p.keyboard.press('h'); await W(250); await p.click('[data-gp=ah-tab5]'); await W(200); r = await card(); ok('the Cup page says to finish the saved match and shows the records', r && r.busy && !r.go && r.krec == 'kw:1|kp:1|kr:3 of 3' && r.sh <= r.ch + 1, {...r, full:0});
 await p.keyboard.press('Escape'); await W(200); ok('Escape leaves the card first', !(await card()) && (await p.evaluate(app+'.state.game')) == 'airhockey');
 r = await H('return g'); await p.mouse.click(B.x + (r.KB.x + r.KB.w/2)*B.k, B.y + (r.KB.y + r.KB.h/2)*B.k); await W(300); r = await H('return g'); ok('a click where the cup button would be goes on with the saved match', r.st == 'play' && r.cup == 0 && r.sMe == mid.sMe, r);
 await p.mouse.move(B.x - 80, B.y + 300); await H('h.set({sMe:0, sAi:6, serveT:0}); h.goal(false); return 1'); await W(300); await wn(); await past(); r = await H('return g'); ok('the match ends as before (a loss is counted)', r.st == 'over' && r.rec.l == 3 && r.rec.w == 4, r);
 // a lost cup lowers nothing
 await p.keyboard.press('k'); await W(250); await H('h.set({sAi:2, serveT:0}); h.goal(false); return 1'); await W(300); r = await H('return g');
 ok('a cup lost in round 1: two played, still one won, the best run stays 3', r.st == 'over' && r.cupEnd == 'out' && r.rec.kp == 2 && r.rec.kw == 1 && r.rec.kr == 3 && r.rec.l == 3, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 // Leave in the Champion match and in a range
 await past(); await p.keyboard.press('c'); await W(250); r = await H('return g'); ok('C starts the Champion match', r.st == 'play' && r.champ && r.cup == 0, r);
 await H('h.pause(true); return 1'); await p.keyboard.press('l'); await p.keyboard.press('l'); await W(150); r = await H('return g'); ok('L twice leaves a paused Champion match: no win or loss counted', r.st == 'ready' && r.left && !r.champ && r.rec.cw === undefined && r.rec.cl === undefined, r);
 await p.keyboard.press('b'); await W(250); await H('const q = g.tg.find(z => z.up); s.puck.x = q.x; s.puck.y = q.y + 20; s.puck.vx = 0; s.puck.vy = -100; h.set({serveT:0}); return 1'); await W(330); r = await H('return g'); ok('B starts the range and a target falls', r.st == 'play' && r.range && r.tDone == 1, r);
 await H('h.pause(true); return 1'); await p.keyboard.press('l'); await p.keyboard.press('l'); await W(150); r = await H('return g'); const ls = await lsRec();
 ok('L twice leaves a paused range: no range counted, the target hit is kept', r.st == 'ready' && r.left && !r.range && ls.tn == 1 && ls.tb == 500 && ls.tk == 13, {r, ls});
 await p.keyboard.press(' '); await W(300); r = await H('return g'); ok('Space on the start screen starts a normal match again', r.st == 'play' && !r.sideOn && !r.left, r);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 const init = () => (s => { if (!sessionStorage.getItem('wl-test-init')) { sessionStorage.setItem('wl-test-init', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s.s)); localStorage.setItem('wl-hockey-rec', s.rec); } localStorage.setItem('wl-wn','2099-01-01a'); localStorage.setItem('wl-road-welcomed','1'); });
 const SV = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 // a record file that cannot be read: no cup, nothing written
 { const c3 = await b.newContext({viewport:{width:1366,height:800}}); await c3.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c3.newPage(); const e3 = []; q.on('pageerror', e => e3.push(e.message));
   await q.addInitScript(init(), {s:SV, rec:'not json {'}); await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await open(q, app); const HQ = mkH(q);
   let u = await HQ('return {g:g, b:h.begin("cup")}'); ok('unreadable records: the cup is shut and the file is left as it was', u.g.recBad && !u.g.cupOpen && u.b === false && (await q.evaluate(() => localStorage.getItem('wl-hockey-rec'))) == 'not json {' && e3.length == 0, {u, e3});
   await q.keyboard.press('h'); await q.waitForTimeout(250); await q.click('[data-gp=ah-tab5]'); await q.waitForTimeout(200); const cq = await cardOf(q); ok('the shut Cup page says what opens it and fits', cq && /Opens after 4 match wins\. You have 0\./.test(cq.lock) && !cq.go && cq.sh <= cq.ch + 1, {...cq, full:0}); await c3.close(); }
 // phone
 { const { devices } = require('playwright'); const c2 = await b.newContext({...devices['iPhone 12']}); await c2.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
   await q.addInitScript(init(), {s:SV, rec:JSON.stringify({w:6, l:3, bs:2, br:7, tn:1, tb:400, tm:1, kw:1, kp:2, kr:3, pk:'laurel'})});
   await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await open(q, app); const P = await box(q), HP = mkH(q), t = await HP('return g'), iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: the cup button is on the table and on screen', t.cupOpen && P.y + (t.KB.y + t.KB.h)*P.k <= P.y + P.h && P.y + (t.KB.y + t.KB.h)*P.k <= ih + 1, {t:t.KB, P, ih});
   if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
   await q.touchscreen.tap(P.x + (t.HB.x + t.HB.w/2)*P.k, P.y + (t.HB.y + t.HB.h/2)*P.k); await q.waitForTimeout(400); await q.tap('[data-gp=ah-tab5]'); await q.waitForTimeout(400); const cc = await cardOf(q);
   ok('phone: six tabs on one line, the Cup page with its records and button', cc && cc.headH < 40*P.k + 4 && cc.tabIn && cc.p[5] && cc.krec == 'kw:1|kp:2|kr:3 of 3' && cc.go, {...cc, full:0});
   if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
   await q.tap('[data-gp=ah-ok]'); await q.waitForTimeout(300);
   await q.touchscreen.tap(P.x + (t.KB.x + t.KB.w/2)*P.k, P.y + (t.KB.y + t.KB.h/2)*P.k); await q.waitForTimeout(400); let u = await HP('return g'); ok('phone: a tap on the cup button starts round 1 with the Laurel puck', u.st == 'play' && u.cup == 1 && u.pk == 'laurel', u);
   await q.waitForTimeout(1200); if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
   await q.touchscreen.tap(P.x + u.PB.x*P.k, P.y + u.PB.y*P.k); await q.waitForTimeout(300); u = await HP('return g'); ok('phone: a tap on the round button pauses', u.paused, u);
   await q.touchscreen.tap(P.x + (u.LB.x + u.LB.w/2)*P.k, P.y + (u.LB.y + u.LB.h/2)*P.k); await q.waitForTimeout(300); u = await HP('return g'); ok('phone: a tap on Leave asks first', u.paused && u.sureT > 2, u);
   if (shot) await q.screenshot({path:shot.replace('.png','-p4.png')});
   await q.touchscreen.tap(P.x + (u.LB.x + u.LB.w/2)*P.k, P.y + (u.LB.y + u.LB.h/2)*P.k); await q.waitForTimeout(300); u = await HP('return g'); ok('phone: the second tap leaves, nothing counted', u.st == 'ready' && u.left && u.rec.kp == 2, u);
   ok('phone: no page errors', e2.length == 0, e2); await c2.close(); }
 console.log(fails ? 'FAILED '+fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
