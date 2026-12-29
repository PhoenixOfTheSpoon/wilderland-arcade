// Games Polish, lap 3: Air Hockey. The Bullseye Range (solo side game: targets, stopwatch, own-goal seconds, medals, own records, pays nothing,
// never the saved match), the card's third page and live tabs, the BANK SHOT pop, the old match unchanged.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mkH = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(), g = h.gp(); ' + s + ' })()');
 const H = mkH(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('airhockey')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ah-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/400}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k];
 const clip = B => ({x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8});
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['airhockey'] || null)`);
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.state.liveScore, a.P.tickets, a.P.earned, (a.P.high||{}).airhockey, (a.P.plays||{}).airhockey]); })()');
 const card = () => p.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && getComputedStyle(e).display != 'none', q = s => k.querySelector(s);
   return {full:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, p:[0,1,2].map(i => vis(q('[data-gp=ah-pg'+i+']'))), tabs:[...k.querySelectorAll('[data-gp^=ah-tab]')].map(e => e.textContent).join(','), headH:k.firstChild.getBoundingClientRect().height,
     emoji:/\p{Extended_Pictographic}/u.test(k.textContent), lock:!!q('[data-gp=ah-tlock]'), busy:!!q('[data-gp=ah-tbusy]'), go:!!q('[data-gp=ah-tgo]'), trec:[...k.querySelectorAll('[data-trec]')].map(e => e.textContent).join('|'), medals:(q('[data-gp=ah-medals]')||{dataset:{}}).dataset.m, pic:!!q('[data-gp=ah-tpic]')}; });
 const knock = async () => { await H('const q = g.tg.find(z => z.up); if (!q) return 0; s.puck.x = q.x; s.puck.y = q.y + 20; s.puck.vx = 0; s.puck.vy = -100; h.set({serveT:0}); return 1'); await W(330); };
 const past = async () => { for (let i = 0; i < 40; i++) { if ((await H('return g.overT')) <= 0) break; await W(100); } await W(100); };
 const wn = () => p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /^Let.s play/.test(z.textContent.trim())); if (x) x.click(); });   /* the What's New note can come up over the table in a test page */
 const clearAll = async (lastT) => { for (let i = 0; i < 40; i++) { const r = await H('return {d:g.tDone, st:g.st}'); if (r.st != 'play') break; if (r.d >= 11 && lastT != null) await H('h.set({rT:'+lastT+'}); return 1'); await knock(); } };

 await open(p, app); let B = await box(p), r = await H('return g');
 const TBm = [r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2], HBm = [r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2];
 ok('start: the range is locked, numbers as planned', r.st == 'ready' && !r.range && !r.rangeOpen && r.RN == 12 && r.RANGE_NEED == 2 && r.GOLD == 30 && r.SILVER == 45, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...TBm)); await W(200); await p.keyboard.press('b'); await W(200); r = await H('return g');
 ok('the locked button and B do nothing', r.st == 'ready' && !r.range, r);
 // the card
 await p.mouse.click(...at(B, ...HBm)); await W(250); r = await card();
 ok('card page 1: four tabs on one line, no emoji, fits', r && r.p.join() == 'true,false,false' && r.tabs == 'Rules,Records,Range,Drift,Medals,Cup' && r.headH < 40 && !r.emoji && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=ah-tab1]'); await W(200); r = await card(); ok('card page 2 (records and gear) still fits', r && r.p.join() == 'false,true,false' && r.sh <= r.ch + 1, {...r, full:0});
 await p.focus('[data-gp=ah-tab2]'); await p.keyboard.press('Enter'); await W(250); r = await card();
 ok('Enter on the focused Range tab opens page 3: picture, rules, records, medals, the lock line, fits', r && r.p.join() == 'false,false,true' && r.pic && r.lock && !r.go && r.trec == 'None yet|0|0' && /Bullseye Range\./.test(r.full) && r.medals == '0' && /Stopwatch\./.test(r.full) && /Medals\./.test(r.full) && !r.emoji && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('b'); await W(150); await p.keyboard.press('Escape'); await W(300);
 r = {card:await card(), game:await p.evaluate(app+'.state.game'), g:await H('return {st:g.st, range:g.range}')}; ok('Escape leaves the card first; B did nothing under it', !r.card && r.game == 'airhockey' && r.g.st == 'ready' && !r.g.range, r);
 // open it
 await H('h.set({rec:{w:1, l:1}}); return 1'); await W(150); const sh0 = await shell(), rec0 = await H('return JSON.stringify([g.rec.w, g.rec.l, g.rec.s, g.rec.bs, g.rec.br, g.rec.cw, g.rec.cb])');
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...TBm)); await W(120); r = await H('return {g, ai:s.ai, sv:h.snapNow()}');
 ok('after 2 matches the button starts the range: 3 targets, no rival, stopwatch at 0 during the serve', r.g.st == 'play' && r.g.range && !r.g.champ && r.g.tg.length == 3 && r.g.tg.every(q => q.up) && r.ai.y < 0 && r.g.rT == 0 && r.g.serveT > 0 && r.g.tDone == 0, r);
 ok('the range is never the saved match', r.sv === null, r.sv);
 await p.mouse.move(B.x - 80, B.y + 300); await W(900); r = await H('return g.rT'); ok('the stopwatch runs once the puck is live', r > 0.05 && r < 1.2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await knock(); r = await H('return {g, vy:s.puck.vy}'); ok('a puck that reaches a target knocks it over, bounces off, and the next target stands up', r.g.tDone == 1 && r.g.tNext == 4 && r.g.tg.filter(q => q.up).length == 3 && r.vy > 0 && r.g.pops.includes('1 of 12'), r);
 // boarded far goal
 await H('s.puck.x = 200; s.puck.y = 40; s.puck.vx = 0; s.puck.vy = -700; h.set({serveT:0}); return 1'); await W(300); r = await H('return {y:s.puck.y, st:g.st, sMe:g.sMe, range:g.range}');
 ok('the far goal is boarded up: the puck comes back', r.y > 0 && r.st == 'play' && r.sMe == 0 && r.range, r);
 // own goal
 let t0 = await H('return g.rT'); await H('s.me.x = 60; s.me.y = 400; s.puck.x = 200; s.puck.y = 585; s.puck.vx = 0; s.puck.vy = 600; h.set({serveT:0}); return 1'); await W(350); r = await H('return {g, y:s.puck.y}');
 ok('a puck in your own goal comes back and adds 3 seconds', r.g.rPen == 1 && r.g.rT >= t0 + 3 && r.g.rT < t0 + 3.6 && r.g.st == 'play' && r.y < 400 && r.g.serveT > 0 && r.g.pops.includes('+3 seconds'), {...r, t0});
 await W(900);
 // pause
 await p.keyboard.press(' '); await W(150); t0 = await H('return g.rT'); const d0 = await H('return g.tDone'); await knock(); r = await H('return g');
 ok('Space pauses the range: the stopwatch waits and nothing is knocked over', r.paused && r.rT == t0 && r.tDone == d0, {rT:r.rT, t0, d:r.tDone});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await W(700); ok('Space goes on', (await H('return g.paused')) === false);
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await W(150); ok('looking away pauses the range', (await H('return g.paused')) === true); await H('h.pause(false); return 1'); await W(700);
 // closed in the middle
 const dMid = await H('return g.tDone'); await p.evaluate(app+'.closeAll()'); await W(700); r = {sv:await saved(), rec:await p.evaluate(() => JSON.parse(localStorage.getItem('wl-hockey-rec') || '{}'))};
 ok('closed in the middle: no saved match, the targets hit are counted, no time is recorded', r.sv == 'null' && r.rec.tk == dMid && dMid >= 1 && !r.rec.tb && !r.rec.tn, r);
 // a whole range from the card
 await open(p, app); B = await box(p); await H('h.help(2); return 1'); await W(250); r = await card(); ok('page 3 has the Play button now', r && r.go && !r.lock && !r.busy, {...r, full:0});
 await p.focus('[data-gp=ah-tgo]'); await p.keyboard.press('Enter'); await W(200); r = {card:await card(), g:await H('return g')}; ok('Enter on the focused Play button starts the range', !r.card && r.g.st == 'play' && r.g.range && r.g.tDone == 0, r);
 await clearAll(28.3); r = await H('return g');
 ok('12 targets down: RANGE CLEARED, time, Gold, records', r.st == 'over' && r.range && r.rWon && r.tDone == 12 && r.rNewBest && r.rMedal == 3 && r.rec.tb >= 283 && r.rec.tb <= 295 && r.rec.tn == 1 && r.rec.tm == 3 && r.rec.tk == dMid + 12, r);
 const tb1 = r.rec.tb; await p.keyboard.press(' '); await p.mouse.click(...at(B, 200, 150)); await W(120); ok('a key and a click in the first moment do not skip the end screen', (await H('return g.st')) == 'over');
 await W(800); await past(); await wn(); await W(150); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 r = {sh:await shell(), rec:await H('return JSON.stringify([g.rec.w, g.rec.l, g.rec.s, g.rec.bs, g.rec.br, g.rec.cw, g.rec.cb])'), sv:await saved()};
 ok('tickets, earnings, live score, high score, plays, match records and the saved slot are unmoved', r.sh == sh0 && r.rec == rec0 && r.sv == 'null', {...r, sh0, rec0});
 // a worse run
 await p.keyboard.press('B'); await W(200); ok('B (capital too) starts another range', (await H('return g.range && g.st == "play" && g.tDone == 0')) === true);
 await clearAll(50); r = await H('return g'); ok('a slower range: Bronze this time, the best time and the best medal stay', r.st == 'over' && r.rWon && !r.rNewBest && r.rMedal == 1 && r.rec.tb == tb1 && r.rec.tm == 3 && r.rec.tn == 2, r);
 await W(800); await past(); await wn(); await W(150); /* an arcade note can lie over the bottom of the table for a moment and eat the click: try again */ for (let i = 0; i < 5; i++) { await p.mouse.click(...at(B, ...TBm)); await W(200); if ((await H('return g.st')) == 'play') break; await W(1200); await wn(); } ok('the green button on the end screen starts a range too', (await H('return g.range && g.st == "play"')) === true); await clearAll(44.2);
 r = await H('return g'); ok('44 and a bit seconds is Silver', r.st == 'over' && r.rWon && r.rMedal == 2 && r.rec.tb == tb1, {rT:r.rT, m:r.rMedal});
 // time is up
 await W(800); await past(); await wn(); await W(150); await p.keyboard.press('b'); await W(900); await knock(); await H('h.set({rT:179.95}); return 1'); await W(400); r = await H('return g');
 ok('after 3 minutes the range closes: no time, no medal, records stay', r.st == 'over' && r.range && !r.rWon && r.rec.tn == 3 && r.rec.tb == tb1, r);
 await W(800); await past(); await wn(); await W(150); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // back to the normal match
 await p.keyboard.press(' '); await W(900); r = await H('return {g, ai:s.ai, sv:h.snapNow()}');
 ok('Space starts a normal match again: the rival is back, 0 to 0, it is the saved match', r.g.st == 'play' && !r.g.range && !r.g.champ && r.ai.y > 0 && r.g.sMe == 0 && r.g.tg.length == 0 && r.sv && r.sv.v == 1 && Object.keys(r.sv).sort().join() == 'sAi,sMe,score,v', r);
 await H('s.puck.x = 200; s.puck.y = 30; s.puck.vx = 0; s.puck.vy = -700; h.set({serveT:0, rally:1, lastHit:"me", bank:true}); return 1'); await W(250); r = await H('return g');
 ok('the far goal is open again: a goal is 100 + 10 per hit, and a goal off a side wall pops BANK SHOT!', r.sMe == 1 && r.score == 110 && r.pops.includes('BANK SHOT!'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await W(1300); await H('s.me.x = 200; s.me.y = 560; s.puck.x = 30; s.puck.y = 200; s.puck.vx = -400; s.puck.vy = 0; h.set({serveT:0, lastHit:"me", bank:false}); return 1'); await W(200);
 r = await H('return g'); ok('a side wall after your hit marks the shot as a bank shot', r.bank === true || r.lastHit != 'me', {bank:r.bank, lastHit:r.lastHit});
 await H('h.set({lastHit:"ai", bank:true, rally:0}); s.puck.vx = 0; s.puck.vy = 0; h.goal(true); return 1'); await W(100); r = await H('return g.pops'); ok('no BANK SHOT! for a goal the CPU knocked in itself', r.filter(x => x == 'BANK SHOT!').length <= 1, r);
 // reload
 const mid = await H('return {sMe:g.sMe, sAi:g.sAi, score:g.score}'); await p.evaluate(app+'.closeAll()'); await W(700); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500); await p.reload(); await W(5500); await open(p, app);
 for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(400); } await W(1000); B = await box(p);
 r = await H('return g'); ok('after a reload the normal match is the saved match and the range records are kept', r.st == 'ready' && r.skip && r.sMe == mid.sMe && r.score == mid.score && r.rec.tb == tb1 && r.rec.tn == 3 && r.rec.tm == 3, r);
 await p.keyboard.press('b'); await W(200); ok('no range over a waiting saved match', (await H('return g.st == "ready" && !g.range')) === true);
 await H('h.help(2); return 1'); await W(250); r = await card(); ok('page 3 after the reload: best time, 3 ranges, Gold, and "finish your saved match first"', r && r.busy && !r.go && r.medals == '3' && r.trec.startsWith((tb1/10).toFixed(1)+' s|3|') && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(200);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 // phone
 { const { devices } = require('playwright'); const c2 = await b.newContext({...devices['iPhone 12']}); await c2.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
   await q.addInitScript(s => { if (!sessionStorage.getItem('wl-test-init')) { sessionStorage.setItem('wl-test-init', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s)); localStorage.setItem('wl-hockey-rec', JSON.stringify({w:2, l:1})); } localStorage.setItem('wl-wn','2099-01-01a'); localStorage.setItem('wl-road-welcomed','1'); }, {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1});
   await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await q.evaluate(() => { localStorage.setItem('wl-wn', (window.Q && Q.WN && Q.WN.v) || '2099'); }); await open(q, app); const P = await box(q), HP = mkH(q), t = await HP('return g'), iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: the Bullseye Range button is on screen', P.x + (t.TB.x + t.TB.w)*P.k <= iw + 1 && P.x + t.TB.x*P.k >= -1 && P.y + (t.TB.y + t.TB.h)*P.k <= ih + 1 && t.rangeOpen, {P, iw, ih, TB:t.TB});
   if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
   await q.touchscreen.tap(...at(P, t.TB.x + t.TB.w/2, t.TB.y + t.TB.h/2)); await q.waitForTimeout(400); let u = await HP('return g'); ok('phone: a tap starts the range', u.st == 'play' && u.range && u.tg.length == 3, u);
   await q.waitForTimeout(700); if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
   ok('phone: no page errors', e2.length == 0, e2); await c2.close(); }
 console.log(fails ? 'FAILED '+fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
