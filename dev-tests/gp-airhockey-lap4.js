// Games Polish, lap 4: Air Hockey. H opens and closes the card, Tab stays inside it with a ring that keeps its place, the Drift Range
// (sliding targets, own records ub / un / um, pays nothing, never the saved match), the Bullseye mallet badge for a Gold medal, old saves and records load.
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
 const card = () => p.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && getComputedStyle(e).display != 'none', q = s => k.querySelector(s), fe = document.activeElement;
   return {full:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, p:[0,1,2,3].map(i => vis(q('[data-gp=ah-pg'+i+']'))), emoji:/\p{Extended_Pictographic}/u.test(k.textContent), dlock:!!q('[data-gp=ah-dlock]'), dbusy:!!q('[data-gp=ah-dbusy]'), dpic:!!q('[data-gp=ah-dpic]'), tabs:[...k.querySelectorAll('[data-gp^=ah-tab]')].map(e => e.textContent).join(','), headH:k.firstChild.getBoundingClientRect().height, dgo:!!q('[data-gp=ah-dgo]'), go:!!q('[data-gp=ah-tgo]'),
     drec:[...k.querySelectorAll('[data-drec]')].map(e => e.textContent).join('|'), trec:[...k.querySelectorAll('[data-trec]')].map(e => e.textContent).join('|'), em:[...k.querySelectorAll('[data-em]')].map(e => e.dataset.em+':'+e.dataset.open+':'+e.textContent).join('|'),
     foc:c.contains(fe) ? (fe.dataset.gp || fe.dataset.em || fe.dataset.pk || '?') : '', ring:c.contains(fe) ? fe.style.outline : ''}; });
 const knock = async () => { await H('const q = g.tg.find(z => z.up); if (!q) return 0; s.puck.x = q.x; s.puck.y = q.y + 20; s.puck.vx = 0; s.puck.vy = -100; h.set({serveT:0}); return 1'); await W(330); };
 const past = async () => { for (let i = 0; i < 40; i++) { if ((await H('return g.overT')) <= 0) break; await W(100); } await W(100); };
 const wn = () => p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /^Let.s play/.test(z.textContent.trim())); if (x) x.click(); });
 const clearAll = async (lastT) => { for (let i = 0; i < 40; i++) { const r = await H('return {d:g.tDone, st:g.st}'); if (r.st != 'play') break; if (r.d >= 11 && lastT != null) await H('h.set({rT:'+lastT+'}); return 1'); await knock(); } };
 const lsRec = () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-hockey-rec') || '{}'));

 // an old record file (lap 3 fields only) loads unchanged
 await p.evaluate(() => localStorage.setItem('wl-hockey-rec', JSON.stringify({w:2, l:1, s:1, bs:2, br:4, em:'leaf', tk:5})));
 await open(p, app); await wn(); let B = await box(p), r = await H('return g');
 ok('start: old records load, the drift is locked, numbers as planned', r.st == 'ready' && r.rec.w == 2 && r.rec.br == 4 && r.em == 'leaf' && !r.drift && !r.driftOpen && r.DRIFT_NEED == 1 && r.GOLD2 == 40 && r.SILVER2 == 60, r);
 ok('opening the game does not rewrite the record file', JSON.stringify(await lsRec()) == JSON.stringify({w:2, l:1, s:1, bs:2, br:4, em:'leaf', tk:5}), await lsRec());
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // H and Tab
 await p.keyboard.press('h'); await W(250); r = await card(); ok('H opens the card on the start screen', r && r.p.join() == 'true,false,false,false' && r.tabs == 'Rules,Records,Range,Drift,Medals,Cup' && r.headH < 40 && !r.emoji && r.sh <= r.ch + 1, {...r, full:0});
 await p.keyboard.press('Tab'); await W(80); r = await card(); ok('Tab goes to the first tab with a ring', r.foc == 'ah-tab0' && /solid/.test(r.ring), r.foc+' '+r.ring);
 await p.keyboard.press('Shift+Tab'); await W(80); r = await card(); ok('Shift+Tab wraps to Got it (the ring stays in the card)', r.foc == 'ah-ok', r.foc);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await W(80); r = await card(); await p.keyboard.press('Tab'); await W(80); r = await card(); ok('four Tabs reach the Drift tab', r.foc == 'ah-tab3', r.foc);
 await p.keyboard.press('Enter'); await W(250); r = await card();
 ok('Enter opens the Drift page and the ring keeps its place; the drift is locked there; picture; it fits', r && r.p.join() == 'false,false,false,true' && r.foc == 'ah-tab3' && /solid/.test(r.ring) && r.dlock && !r.dgo && r.dpic && r.drec == 'None yet|0|None yet' && /Drift Range\./.test(r.full) && !r.emoji && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press(' '); await W(250); r = await card();
 ok('Space on the Records tab opens page 2: five badges, Bullseye locked behind a Gold medal, it fits', r && r.p.join() == 'false,true,false,false' && r.foc == 'ah-tab1' && /bull:0:Gold medal$/.test(r.em) && r.em.split('|').length == 5 && /^plain:1:Plain\|leaf:1:Leaf\|pine:0:3 wins\|star:0:7 wins/.test(r.em) && r.sh <= r.ch + 1, {...r, full:0});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await W(80); r = await card(); ok('Tab walks on to the open badges and skips nothing open', r.foc == 'plain', r.foc);
 await p.keyboard.press('Enter'); await W(250); r = {c:await card(), em:await H('return g.em')}; ok('Enter on a badge puts it on and the card stays', r.c && r.em == 'plain' && r.c.foc == 'plain', {em:r.em, foc:r.c && r.c.foc});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('h'); await W(250); r = {c:await card(), st:await H('return g.st')}; ok('H closes the card again and does not open it twice', !r.c && r.st == 'ready', r);
 r = await H('return h.begin("drift")'); ok('the locked Drift Range cannot start', r === false && (await H('return g.st')) == 'ready');
 // clear the Bullseye Range once: the drift opens
 const sh0 = await shell(); await p.keyboard.press('b'); await W(200); await clearAll(50); await past(); await wn(); r = await H('return g');
 ok('one Bullseye Range cleared (Bronze): the Drift Range opens, no badge yet', r.st == 'over' && r.rWon && !r.drift && r.rMedal == 1 && r.rec.tn == 1 && r.driftOpen && r.driftNew && r.em == 'plain' && !r.newEm, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.help(3); return 1'); await W(250); r = await card(); ok('the Drift page has the Play button now and still fits', r && r.dgo && !r.dlock && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.focus('[data-gp=ah-dgo]'); await p.keyboard.press('Enter'); await W(200); r = {card:await card(), g:await H('return g'), sv:await H('return h.snapNow()')};
 ok('Enter on it starts the Drift Range: 3 targets with a speed, no rival, never the saved match', !r.card && r.g.st == 'play' && r.g.range && r.g.drift && r.g.tg.length == 3 && r.g.tg.every(q => q.up && Math.abs(q.vx) >= 44) && r.sv === null, r);
 const x0 = r.g.tg.map(q => q.x); await p.mouse.move(B.x - 80, B.y + 300); await W(1500); r = await H('return g'); const x1 = r.tg.map(q => q.x);
 ok('the targets slide once the puck is live and stay on the table', x1.every((x, i) => Math.abs(x - x0[i]) > 8 && x >= 44 && x <= 356), {x0, x1});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await W(150); const xp = (await H('return g')).tg.map(q => q.x); await W(500); r = await H('return g'); ok('Space pauses the drift: the targets wait', r.paused && r.tg.every((q, i) => q.x == xp[i]), {xp, tg:r.tg});
 await p.keyboard.press(' '); await W(700);
 await knock(); r = await H('return g'); ok('a sliding target can be knocked over', r.tDone == 1 && r.pops.includes('1 of 12'), r);
 await clearAll(38.2); await past(); await wn(); r = await H('return g');
 ok('12 down in 38 s: DRIFT CLEARED, Gold, its own records, the Bullseye badge is put on', r.st == 'over' && r.drift && r.rWon && r.rMedal == 3 && r.rNewBest && r.rec.ub >= 382 && r.rec.ub <= 395 && r.rec.un == 1 && r.rec.um == 3 && r.rec.tn == 1 && r.rec.tm == 1 && r.rec.tb >= 500 && r.em == 'bull' && r.newEm == 'Bullseye' && !r.driftNew, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 r = {sh:await shell(), sv:await saved(), rec:await lsRec()};
 ok('the ranges paid nothing, saved no match, and the match records are as they were', r.sh == sh0 && r.sv == 'null' && r.rec.w == 2 && r.rec.l == 1 && r.rec.s == 1 && r.rec.bs == 2 && r.rec.br == 4 && r.rec.tk == 5 + 24, {...r, sh0});
 await H('h.help(1); return 1'); await W(250); r = await card(); ok('the card shows the Bullseye badge open', r && /bull:1:Bullseye$/.test(r.em) && r.sh <= r.ch + 1, r && r.em);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(250); ok('Escape leaves the card first', !(await card()) && (await p.evaluate(app+'.state.game')) == 'airhockey');
 // a slower second drift keeps the best
 await H('h.begin("drift"); return 1'); await W(150); await clearAll(70); await past(); r = await H('return g');
 ok('a slower drift (Bronze) lowers nothing', r.rWon && r.rMedal == 1 && !r.rNewBest && r.rec.ub <= 395 && r.rec.um == 3 && r.rec.un == 2, r);
 // the normal match still plays, with the badge on the mallet, and is the saved match
 await p.keyboard.press(' '); await W(300); r = await H('return g'); ok('Space starts a normal match after a range', r.st == 'play' && !r.range && !r.drift && !r.champ && r.em == 'bull', r);
 await W(1300); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('h'); await W(200); ok('H does nothing during play', !(await card()) && (await H('return g.st')) == 'play');
 await H('h.set({rally:2}); s.puck.vx = 0; s.puck.vy = 0; h.goal(true); return 1'); await W(200); r = await H('return g'); ok('a goal still scores 100 + 10 a rally hit', r.sMe == 1 && r.score == 120, r);
 const mid = {sMe:r.sMe, score:r.score}; await p.evaluate(app+'.closeAll()'); await W(700); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500); await p.reload(); await W(5500); await open(p, app);
 for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(400); } await W(1000); await wn(); B = await box(p);
 r = await H('return g'); ok('after a reload: the saved match waits, the drift records and the badge are kept', r.st == 'ready' && r.skip && r.sMe == mid.sMe && r.score == mid.score && r.rec.ub <= 395 && r.rec.un == 2 && r.rec.um == 3 && r.em == 'bull' && r.driftOpen, r);
 ok('no drift over a waiting saved match', (await H('return h.begin("drift")')) === false && (await H('return g.st')) == 'ready');
 await H('h.help(3); return 1'); await W(250); r = await card(); ok('the Drift page after the reload: drift best, 2 cleared, Gold, finish your saved match first', r && !r.dgo && r.dbusy && /^3\d\.\d s\|2\|Gold$/.test(r.drec) && r.sh <= r.ch + 1, {...r, full:0});
 await p.keyboard.press('Escape'); await W(200);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 // phone
 { const { devices } = require('playwright'); const c2 = await b.newContext({...devices['iPhone 12']}); await c2.route(/gstatic\.com|googleapis\.com/, r => r.abort()); const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
   await q.addInitScript(s => { if (!sessionStorage.getItem('wl-test-init')) { sessionStorage.setItem('wl-test-init', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s)); localStorage.setItem('wl-hockey-rec', JSON.stringify({w:2, l:1, tn:1, tb:500, tm:1})); } localStorage.setItem('wl-wn','2099-01-01a'); localStorage.setItem('wl-road-welcomed','1'); }, {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1});
   await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await q.evaluate(() => { localStorage.setItem('wl-wn', (window.Q && Q.WN && Q.WN.v) || '2099'); }); await open(q, app); const P = await box(q), HP = mkH(q), t = await HP('return g'), iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   await q.touchscreen.tap(P.x + (t.HB.x + t.HB.w/2)*P.k, P.y + (t.HB.y + t.HB.h/2)*P.k); await q.waitForTimeout(400); await q.tap('[data-gp=ah-tab3]'); await q.waitForTimeout(400);
   const bb = await q.evaluate(() => { const e = document.querySelector('[data-gp=ah-dgo]'); if (!e) return null; e.scrollIntoView({block:'nearest'}); const r = e.getBoundingClientRect(); return {l:r.left, r:r.right, t:r.top, b:r.bottom}; });
   ok('phone: the Drift Play button is on the card and on screen', bb && bb.l >= -1 && bb.r <= iw + 1 && bb.t >= -1 && bb.b <= ih + 1, {bb, iw, ih});
   if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
   await q.tap('[data-gp=ah-dgo]'); await q.waitForTimeout(400); const u = await HP('return g'); ok('phone: a tap starts the Drift Range', u.st == 'play' && u.drift && u.tg.length == 3, u);
   await q.waitForTimeout(1500); if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
   ok('phone: no page errors', e2.length == 0, e2); await c2.close(); }
 console.log(fails ? 'FAILED '+fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
