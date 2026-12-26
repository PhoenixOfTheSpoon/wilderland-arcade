// Games Polish, lap 1: Air Hockey (38q). Drawn table, start screen that fits, How to play card, goal moment, hit sparks, records, mallet badges, the save after a reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const H = s => p.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(), g = h.gp(); ' + s + ' })()');
 const shot = process.argv[2];
 const open = async (q, a) => { await q.evaluate(a+`.open('airhockey')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ah-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/400, hx:hr.left, hw:hr.width}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k];
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty', r.st == 'ready' && !r.rec.w && r.em == 'plain' && !r.recBad, r);
 ok('the table is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8}});
 // the How to play card
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), ems:[...k.querySelectorAll('[data-em]')].map(x => x.dataset.em + x.dataset.open), recs:[...k.querySelectorAll('[data-rec]')].map(x => x.textContent).join(',')}; });
 ok('the How to play button opens the card with rules, records and badges', r && /How to play/.test(r.txt) && /first to 7 goals/i.test(r.txt) && /100 points/.test(r.txt) && r.recs == '0,0,0,0,0,0' && r.ems.join() == 'plain1,leaf0,pine0,star0,bull0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r);
 ok('opening the card did not start a match', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8}});
 await p.click('[data-gp=ah-tab1]'); await p.waitForTimeout(150);   /* 40z: records and gear are the card's second page */
 await p.click('[data-em=star]', {force:true}); await p.waitForTimeout(150);
 ok('a locked badge cannot be picked', (await H('return g.em')) == 'plain' && !(await H('return g.rec.em')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 r = {card:await p.evaluate(() => !!document.querySelector('[data-gp=ah-card]')), st:await H('return g.st')};
 ok('Space under the card closes the card and does not start', !r.card && r.st == 'ready', r);
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await p.evaluate(() => !!document.querySelector('[data-gp=ah-card]')), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'airhockey', r);
 // start by clicking the table; the mallet follows the mouse
 await p.mouse.click(...at(B, 200, 150)); await p.waitForTimeout(900);
 ok('a click on the table starts the match', (await H('return g.st')) == 'play');
 await p.mouse.move(...at(B, 120, 480), {steps:6}); await p.waitForTimeout(500);
 r = await H('return {x:s.me.x, y:s.me.y}'); ok('the mallet follows the mouse', Math.abs(r.x - 120) < 8 && Math.abs(r.y - 480) < 8, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8}});
 // a hit: rally counts, sparks fly (Animations on)
 await p.mouse.move(...at(B, 200, 520), {steps:4}); await p.waitForTimeout(400);
 await H('s.puck.x = 200; s.puck.y = 400; s.puck.vx = 0; s.puck.vy = 500; h.set({serveT:0, rally:0}); return 1'); await p.waitForTimeout(260);
 r = await H('return {rally:g.rally, parts:g.parts, vy:s.puck.vy, low:window.Arcade.lowFx}');
 ok('the puck bounces off the mallet, the rally counts, sparks show', r.rally >= 1 && r.vy < 0 && (r.low || r.parts > 0), r);
 // a goal for you: the old score rule, the banner, a longer serve
 await p.mouse.move(...at(B, 60, 560), {steps:3}); await p.waitForTimeout(200);
 await H('s.puck.vx = 0; s.puck.vy = 0; s.puck.x = 300; s.puck.y = 200; h.set({rally:4}); return 1'); const sc0 = await H('return g.score');
 await H('h.goal(true); return 1'); await p.waitForTimeout(200);
 r = await H('return g'); ok('your goal: 100 + 10 per rally hit, banner, longer serve, rally record', r.sMe == 1 && r.score - sc0 == 140 && r.gT > .5 && r.gMine && r.gPts == 140 && r.serveT > .7 && r.rec.br == 4 && r.st == 'play' && (await H('return s.puck.y')) == 260, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8}});
 await p.waitForTimeout(1300); r = await H('return {gT:g.gT, serveT:g.serveT}'); ok('the banner goes away and the puck is live again', r.gT <= 0 && r.serveT <= 0, r);
 // a goal against (Learning is off in this save): no points, score pip
 await H('s.puck.vx = 0; s.puck.vy = 0; h.goal(false); return 1'); await p.waitForTimeout(150);
 r = await H('return g'); ok('a CPU goal: its score goes up, yours and the points do not', r.sAi == 1 && r.sMe == 1 && r.score - sc0 == 140 && !r.gMine && r.gT > .5, r);
 // Animations off: banner still, no particles
 await p.waitForTimeout(1300); await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(900);
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({rally:0}); h.goal(true); return 1'); await p.waitForTimeout(100);
 r = await H('return g'); ok('with Animations off there are no particles, the banner still shows', r.parts == 0 && r.gT > .5 && r.sMe == 2, r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save and reload in the middle of a match
 await p.waitForTimeout(1300); const mid = await H('return {sMe:g.sMe, sAi:g.sAi, score:g.score}');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 console.log('   saved snapshot:', await p.evaluate(`JSON.stringify((${app}.P.saves||{})['airhockey'])`));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app);
 for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await p.waitForTimeout(300); }
 await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the match comes back (2 to 1, same points) and the records too', r.sMe == mid.sMe && r.sAi == mid.sAi && r.score == mid.score && r.st == 'ready' && r.rec.br == 4, {r, mid});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('Space continues the saved match', r.st == 'play' && r.sMe == mid.sMe && r.sAi == mid.sAi, r);
 // win the match: +1000, records, the Leaf badge
 await p.waitForTimeout(800); await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sMe:6, rally:0}); h.goal(true); return 1'); await p.waitForTimeout(400);
 r = await H('return g'); ok('winning: +100 +1000, a win and a streak recorded, the Leaf badge is earned and worn', r.st == 'over' && r.score - mid.score == 1100 && r.rec.w == 1 && r.rec.s == 1 && r.rec.bs == 1 && !r.rec.so && r.em == 'leaf' && r.newEm == 'Leaf', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:{x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8}});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await p.evaluate(() => { const k = document.querySelector('[data-gp=ah-card]'); return k && {w:k.querySelector('[data-rec=w]').textContent, ems:[...k.querySelectorAll('[data-em]')].map(x => x.dataset.em + x.dataset.open).join()}; });
 ok('the card on the end screen shows 1 win and the Leaf badge open', r && r.w == '1' && r.ems == 'plain1,leaf1,pine0,star0,bull0', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:{x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8}});
 await p.click('[data-gp=ah-tab1]'); await p.waitForTimeout(150);
 await p.click('[data-em=plain]'); await p.waitForTimeout(200); ok('an earned badge can be swapped (back to Plain), the card stays', (await H('return g.em')) == 'plain' && await p.evaluate(() => !!document.querySelector('[data-gp=ah-card]')));
 await p.click('[data-em=leaf]'); await p.waitForTimeout(150); await p.click('[data-gp=ah-ok]'); await p.waitForTimeout(200);
 ok('Got it closes the card; the end screen is still there', !(await p.evaluate(() => document.querySelector('[data-gp=ah-card]'))) && (await H('return g.st')) == 'over' && (await H('return g.em')) == 'leaf');
 // a rematch and a loss: the streak ends, nothing else goes down
 await p.keyboard.press('Enter'); await p.waitForTimeout(900); r = await H('return g'); ok('Enter starts a rematch from 0 to 0', r.st == 'play' && r.sMe == 0 && r.sAi == 0 && r.score == 0, r);
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sAi:6}); h.goal(false); return 1'); await p.waitForTimeout(300);
 r = await H('return g'); ok('losing: a loss is recorded, the streak ends, wins / best streak / badge stay', r.st == 'over' && r.rec.l == 1 && r.rec.s == 0 && r.rec.w == 1 && r.rec.bs == 1 && r.em == 'leaf', r);
 // an unreadable record file is never written over
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => { localStorage.setItem('wl-hockey-rec', '{not json'); });
 await open(p, app); await H('h.start(); return 1'); await p.waitForTimeout(800); await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sMe:6, rally:9}); h.goal(true); return 1'); await p.waitForTimeout(300);
 r = await H('return g'); ok('an unreadable record file is left alone and the match still ends normally', r.st == 'over' && r.recBad && await p.evaluate(() => localStorage.getItem('wl-hockey-rec')) == '{not json', r);
 await p.evaluate(() => { localStorage.removeItem('wl-hockey-rec'); }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app);
   const HQ = s2 => q.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(), g = h.gp(); ' + s2 + ' })()');
   const P = await box(q); let t = await HQ('return g');
   ok('phone: the whole table is on screen', P.x >= -1 && P.x + P.w <= (await q.evaluate(() => innerWidth)) + 1 && P.y + P.h <= (await q.evaluate(() => innerHeight)) + 1, P);
   if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await q.touchscreen.tap(...at(P, t.HB.x + t.HB.w/2, t.HB.y + t.HB.h/2)); await q.waitForTimeout(300);
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const r = c.firstChild.getBoundingClientRect(), k = c.querySelector('[data-gp=ah-ok]').getBoundingClientRect(); return {l:r.left, r:r.right, w:innerWidth, okVis:k.bottom <= innerHeight && k.top >= 0, sh:c.firstChild.scrollHeight, ch:c.firstChild.clientHeight, txt:c.textContent}; });
   ok('phone: a tap on How to play opens the card, it fits, it talks about a finger', t && t.l >= -1 && t.r <= t.w + 1 && t.okVis && t.sh <= t.ch + 1 && /Drag your green mallet with a finger/.test(t.txt), t);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.tap('[data-gp=ah-ok]'); await q.waitForTimeout(250); ok('phone: Got it closes the card, no match started', !(await q.evaluate(() => document.querySelector('[data-gp=ah-card]'))) && (await HQ('return g.st')) == 'ready');
   await q.touchscreen.tap(...at(P, 200, 140)); await q.waitForTimeout(900); ok('phone: a tap on the table starts the match', (await HQ('return g.st')) == 'play');
   { const [cx, cy] = at(P, 300, 500); await q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=ah-wrap] canvas'); c.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, pointerType:'touch', pointerId:7, clientX:x, clientY:y})); c.dispatchEvent(new PointerEvent('pointermove', {bubbles:true, pointerType:'touch', pointerId:7, clientX:x, clientY:y})); }, [cx, cy]); await q.waitForTimeout(500); } t = await HQ('return {x:s.me.x, y:s.me.y}'); ok('phone: the mallet goes to a held finger', Math.abs(t.x - 300) < 10 && Math.abs(t.y - 500) < 10, t);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
