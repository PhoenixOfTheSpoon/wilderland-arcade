// Games Polish, lap 5: Air Hockey. Medals in six places (worked out from the old records, no new record field), the card's fifth page Medals,
// the Dusk table for 6 medal points (`th`), the Drift Range button on the table, OFF THE POST, hit rings; old records and the saved match load.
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
 const cardOf = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && getComputedStyle(e).display != 'none', qs = s => k.querySelector(s), fe = document.activeElement, hd = k.firstChild.getBoundingClientRect(), last = k.firstChild.lastChild.getBoundingClientRect(), kr = k.getBoundingClientRect();
   return {full:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, p:[0,1,2,3,4].map(i => vis(qs('[data-gp=ah-pg'+i+']'))), emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:[...k.querySelectorAll('[data-gp^=ah-tab]')].map(e => e.textContent).join(','), headH:hd.height, tabIn:last.right <= kr.right - 8,
     md:[...k.querySelectorAll('[data-md]')].map(e => e.dataset.md+':'+e.dataset.m).join('|'), rows:[...k.querySelectorAll('[data-md]')].map(e => e.textContent).join('|'), pts:(qs('[data-gp=ah-mpts]')||{dataset:{}}).dataset.n, lock:!!qs('[data-gp=ah-dusklock]'), dusk:qs('[data-gp=ah-dusk]') ? qs('[data-gp=ah-dusk]').dataset.on : null, pic:!!qs('[data-gp=ah-kpic]'),
     foc:c.contains(fe) ? (fe.dataset.gp || fe.dataset.em || fe.dataset.pk || '?') : '', ring:c.contains(fe) ? fe.style.outline : ''}; });
 const card = () => cardOf(p);
 const knock = async () => { await H('const q = g.tg.find(z => z.up); if (!q) return 0; s.puck.x = q.x; s.puck.y = q.y + 20; s.puck.vx = 0; s.puck.vy = -100; h.set({serveT:0}); return 1'); await W(330); };
 const past = async () => { for (let i = 0; i < 40; i++) { if ((await H('return g.overT')) <= 0) break; await W(100); } await W(100); };
 const wn = () => p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /^Let.s play/.test(z.textContent.trim())); if (x) x.click(); });
 const clearAll = async (lastT) => { for (let i = 0; i < 40; i++) { const r = await H('return {d:g.tDone, st:g.st}'); if (r.st != 'play') break; if (r.d >= 11 && lastT != null) await H('h.set({rT:'+lastT+'}); return 1'); await knock(); } };
 const lsRec = () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-hockey-rec') || '{}'));
 const OLD = {w:4, l:2, s:1, bs:2, br:7, em:'leaf', tn:1, tb:500, tm:1, tk:12};

 // an old record file (lap 4 fields only) gives medals at once and is not rewritten
 await p.evaluate(o => localStorage.setItem('wl-hockey-rec', JSON.stringify(o)), OLD);
 await open(p, app); await wn(); let B = await box(p), r = await H('return g');
 ok('start: the old records load and already give 4 medal points; the Dusk table is closed', r.st == 'ready' && r.rec.w == 4 && r.md.join() == '1,1,1,0,1,0' && r.mdPts == 4 && !r.duskOpen && !r.duskOn && r.DUSK_NEED == 6 && r.driftOpen, r);
 ok('opening the game does not rewrite the record file', JSON.stringify(await lsRec()) == JSON.stringify(OLD), await lsRec());
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the card: five tabs on one line, every page fits
 await p.keyboard.press('h'); await W(250); r = await card();
 ok('H opens the card: five tabs on one line inside the card', r && r.tabs == 'Rules,Records,Range,Drift,Medals,Cup' && r.headH < 40 && r.tabIn && r.p.join() == 'true,false,false,false,false', {...r, full:0});
 ok('the Rules page names OFF THE POST and still fits', /OFF THE POST/.test(r.full) && r.sh <= r.ch + 1 && !r.emoji, {sh:r.sh, ch:r.ch});
 for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); await W(80); r = await card(); ok('five Tabs reach the Medals tab with a ring', r.foc == 'ah-tab4' && /solid/.test(r.ring), r.foc+' '+r.ring);
 await p.keyboard.press('Enter'); await W(250); r = await card();
 ok('Enter opens the Medals page: six rows, 4 points, the Dusk table locked, a picture, it fits, the ring keeps its place', r && r.p.join() == 'false,false,false,false,true' && r.md == 'w:1|bs:1|br:1|cw:0|tm:1|um:0' && r.pts == '4' && r.lock && r.dusk == null && r.pic && r.foc == 'ah-tab4' && !r.emoji && r.sh <= r.ch + 1, {...r, full:0});
 ok('the rows say the limits and your numbers', /Match Wins1 \/ 5 \/ 15 winsBronze . you: 4/.test(r.rows) && /Champion1 \/ 2 \/ 4 winsyou: 0/.test(r.rows) && /Drift RangeThe medal you hold on that tableNone yet/.test(r.rows), r.rows);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 for (const i of [1, 2, 3]) { await H('h.help('+i+'); return 1'); await p.click('[data-gp=ah-tab'+i+']'); await W(200); r = await card(); ok('page '+i+' still fits', r && r.p[i] && r.sh <= r.ch + 1 && r.headH < 40, {sh:r.sh, ch:r.ch, p:r.p}); }
 ok('the Drift page names the new button', /Drift Range button on the start screen/.test(r.full));
 await p.keyboard.press('Escape'); await W(250); ok('Escape leaves the card first', !(await card()) && (await p.evaluate(app+'.state.game')) == 'airhockey');
 // the Drift Range button on the table
 const sh0 = await shell(); r = await H('return g'); await p.mouse.click(B.x + (r.DB.x + r.DB.w/2)*B.k, B.y + (r.DB.y + r.DB.h/2)*B.k); await W(250); r = await H('return g');
 ok('a click on the Drift Range button starts the drift', r.st == 'play' && r.range && r.drift && r.tg.length == 3, r);
 await clearAll(70); await past(); await wn(); r = await H('return g');
 ok('a Bronze drift: 5 medal points, no Dusk table yet, the range names no match medal', r.st == 'over' && r.rWon && r.rec.um == 1 && r.md.join() == '1,1,1,0,1,1' && r.mdPts == 5 && !r.duskOpen && !r.newDusk && r.rec.th === undefined, r);
 ok('the drift paid nothing and saved no match', (await shell()) == sh0 && (await saved()) == 'null');
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a normal match: OFF THE POST and the hit ring
 await p.mouse.move(B.x - 80, B.y + 300); await p.keyboard.press(' '); await W(900); r = await H('return g'); ok('Space starts a normal match on the usual table', r.st == 'play' && !r.range && !r.champ && !r.duskOn, r);
 await H('h.set({serveT:0, lastHit:"ai"}); s.ai.x = 60; s.ai.y = 200; s.puck.x = 275; s.puck.y = 40; s.puck.vx = 0; s.puck.vy = -500; return 1'); await W(120); r = await H('return g');
 ok('a CPU puck beside the goal is not OFF THE POST', !r.pops.includes('OFF THE POST!'), r.pops);
 await H('h.set({serveT:0, lastHit:"me"}); s.ai.x = 60; s.ai.y = 200; s.puck.x = 275; s.puck.y = 40; s.puck.vx = 0; s.puck.vy = -500; return 1'); await W(120); r = await H('return g');
 ok('your hard shot just beside the goal pops OFF THE POST and scores nothing', r.pops.includes('OFF THE POST!') && r.sMe == 0 && r.sAi == 0 && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await W(700); await H('h.set({serveT:0, lastHit:"me"}); s.ai.x = 60; s.ai.y = 200; s.puck.x = 275; s.puck.y = 40; s.puck.vx = 0; s.puck.vy = -120; return 1'); await W(150); r = await H('return g');
 ok('a soft one does not', r.pops.filter(x => x == 'OFF THE POST!').length <= 1, r.pops);
 const mx = await p.evaluate(() => new Promise(res => { const h = window.Arcade._dbg.hockey, s = h.s(); h.set({serveT:0}); s.ai.x = 60; s.ai.y = 100; s.puck.x = s.me.x; s.puck.y = s.me.y - 70; s.puck.vx = 0; s.puck.vy = 700; let m = 0, n = 0; const f = () => { m = Math.max(m, h.gp().rings); if (++n < 20) requestAnimationFrame(f); else res(m); }; f(); }));
 ok('a hard hit on your mallet draws a ring (Animations on)', mx >= 1, mx);
 // the fifth win: a Silver medal, 6 points, the Dusk table opens and is put on
 await H('h.set({sMe:6, rally:0, serveT:0}); s.puck.vx = 0; s.puck.vy = 0; h.goal(true); return 1'); await W(300); await wn(); r = await H('return g');
 ok('the 5th win: Silver for Match Wins is named, 6 points open the Dusk table and put it on', r.st == 'over' && r.sMe == 7 && r.rec.w == 5 && r.newMd == 'Silver medal: Match Wins' && r.newMdT == 2 && r.md.join() == '2,1,1,0,1,1' && r.mdPts == 6 && r.newDusk && r.duskOpen && r.duskOn && r.rec.th === 1, r);
 ok('the win paid as before (score 1,100 sent, tickets paid)', r.score == 1100 && JSON.parse(await shell())[0] == 1100 && JSON.parse(await shell())[1] > JSON.parse(sh0)[1], [sh0, await shell()]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await past(); await p.keyboard.press(' '); await W(1400); r = await H('return g'); ok('the next normal match is on the Dusk table; the notes are gone', r.st == 'play' && r.duskOn && !r.newMd && !r.newDusk, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.set({rally:2}); s.puck.vx = 0; s.puck.vy = 0; h.goal(true); return 1'); await W(200); r = await H('return g'); ok('a goal still scores 100 + 10 a rally hit', r.sMe == 1 && r.score == 120, r);
 const mid = {sMe:r.sMe, score:r.score}; await p.evaluate(app+'.closeAll()'); await W(700); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500); await p.reload(); await W(5500); await open(p, app);
 for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(400); } await W(1000); await wn(); B = await box(p);
 r = await H('return g'); ok('after a reload: the saved match waits, the records, the medals and the Dusk table are kept', r.st == 'ready' && r.skip && r.sMe == mid.sMe && r.score == mid.score && r.rec.w == 5 && r.rec.um == 1 && r.rec.th === 1 && r.mdPts == 6 && r.duskOn, r);
 await p.mouse.click(B.x + (r.DB.x + r.DB.w/2)*B.k, B.y + (r.DB.y + r.DB.h/2)*B.k); await W(300); r = await H('return g'); ok('with a saved match waiting there is no Drift button: the click goes on with the match', r.st == 'play' && !r.range && r.sMe == mid.sMe, r);
 await H('h.set({sMe:0, sAi:6, serveT:0}); h.goal(false); return 1'); await W(300); await wn(); r = await H('return g'); ok('a lost match names no medal and lowers nothing', r.st == 'over' && !r.newMd && !r.newDusk && r.mdPts == 6 && r.rec.w == 5 && r.rec.bs == 2 && r.rec.l == 3, r);
 // the switch on the Medals page
 await past(); await H('h.help(4); return 1'); await W(250); r = await card(); ok('the Medals page shows 6 points and the Dusk switch on; it fits', r && r.pts == '6' && r.dusk == '1' && !r.lock && /^w:2/.test(r.md) && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.click('[data-gp=ah-dusk]'); await W(250); r = {c:await card(), g:await H('return g')}; ok('a click turns the Dusk table off (th = 0), the card stays', r.c && r.c.dusk == '0' && r.g.rec.th === 0 && !r.g.duskOn && r.g.duskOpen, r.g);
 await p.focus('[data-gp=ah-dusk]'); await p.keyboard.press('Enter'); await W(250); r = {c:await card(), g:await H('return g')}; ok('Enter on it turns it on again', r.c && r.c.dusk == '1' && r.g.rec.th === 1 && r.g.duskOn, r.g);
 await p.keyboard.press('Escape'); await W(200);
 r = await H('return h.begin(true)'); await W(200); r = await H('return g'); ok('the Champion match keeps its own table', r.st == 'play' && r.champ, r); if (shot) { await W(900); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 const init = rec => (s => { if (!sessionStorage.getItem('wl-test-init')) { sessionStorage.setItem('wl-test-init', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s.s)); localStorage.setItem('wl-hockey-rec', s.rec); } localStorage.setItem('wl-wn','2099-01-01a'); localStorage.setItem('wl-road-welcomed','1'); });
 const SV = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 // a record file that cannot be read: no medals, nothing is written
 { const c3 = await b.newContext({viewport:{width:1366,height:800}}); await c3.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c3.newPage(); const e3 = []; q.on('pageerror', e => e3.push(e.message));
   await q.addInitScript(init(), {s:SV, rec:'not json {'}); await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await open(q, app); const HQ = mkH(q);
   let u = await HQ('return g'); ok('unreadable records: no medals, no Dusk table', u.recBad && u.mdPts == 0 && !u.duskOpen, u);
   await HQ('h.start(); h.set({sMe:6, serveT:0}); h.goal(true); return 1'); await q.waitForTimeout(300); u = await HQ('return g');
   ok('unreadable records: a win still ends the match and the file is left as it was', u.st == 'over' && (await q.evaluate(() => localStorage.getItem('wl-hockey-rec'))) == 'not json {' && e3.length == 0, {u, e3}); await c3.close(); }
 // phone, with every medal
 { const { devices } = require('playwright'); const c2 = await b.newContext({...devices['iPhone 12']}); await c2.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
   await q.addInitScript(init(), {s:SV, rec:JSON.stringify({w:15, l:3, bs:5, br:12, cw:4, tm:3, um:3, tn:2, un:1, tb:290, ub:390, th:1})});
   await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await open(q, app); const P = await box(q), HP = mkH(q), t = await HP('return g'), iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: 18 medal points, the Dusk table is on', t.mdPts == 18 && t.duskOn && t.md.join() == '3,3,3,3,3,3', t);
   await q.touchscreen.tap(P.x + (t.HB.x + t.HB.w/2)*P.k, P.y + (t.HB.y + t.HB.h/2)*P.k); await q.waitForTimeout(400); await q.tap('[data-gp=ah-tab4]'); await q.waitForTimeout(400); const cc = await cardOf(q);
   const bb = await q.evaluate(() => { const e = document.querySelector('[data-gp=ah-dusk]'); if (!e) return null; e.scrollIntoView({block:'nearest'}); const r = e.getBoundingClientRect(); return {l:r.left, r:r.right, t:r.top, b:r.bottom}; });
   ok('phone: the Medals page has five tabs on one line, six Gold rows and the switch on screen', cc && cc.headH < 40*P.k + 4 && cc.tabIn && cc.md == 'w:3|bs:3|br:3|cw:3|tm:3|um:3' && cc.pts == '18' && bb && bb.l >= -1 && bb.r <= iw + 1 && bb.t >= -1 && bb.b <= ih + 1, {cc:{...cc, full:0}, bb, iw, ih});
   if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
   await q.tap('[data-gp=ah-ok]'); await q.waitForTimeout(300); if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
   const dy = P.y + (t.DB.y + t.DB.h/2)*P.k; ok('phone: the Drift Range button is on screen', dy < ih && P.y + (t.DB.y + t.DB.h)*P.k <= P.y + P.h, {dy, ih, P});
   await q.touchscreen.tap(P.x + (t.DB.x + t.DB.w/2)*P.k, dy); await q.waitForTimeout(400); const u = await HP('return g'); ok('phone: a tap on it starts the Drift Range', u.st == 'play' && u.drift && u.tg.length == 3, u);
   ok('phone: no page errors', e2.length == 0, e2); await c2.close(); }
 console.log(fails ? 'FAILED '+fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
