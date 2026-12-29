// Games Polish, lap 2: Air Hockey (40z). Saved match kept until continued, unreadable save handed back, end-screen wait, pause, Caps Lock, own-finger drag,
// SAVE! pop, puck choice, the two-page card, the Champion match (own records, never the saved match).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mkH = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(), g = h.gp(); ' + s + ' })()');
 const H = mkH(p), shot = process.argv[2];
 const open = async (q, a) => { await q.evaluate(a+`.open('airhockey')`); await q.waitForTimeout(1500); };
 const resume = async q => { for (let i=0;i<4;i++){ const has = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await q.waitForTimeout(400); } await q.waitForTimeout(1000); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ah-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/400}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k];
 const clip = B => ({x:B.x-8,y:B.y-4,width:B.w+16,height:B.h+8});
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['airhockey'] || null)`);
 const card = () => p.evaluate(() => { const c = document.querySelector('[data-gp=ah-card]'); if (!c) return null; const k = c.firstChild, vis = e => e && getComputedStyle(e).display != 'none'; return {txt:k.textContent.slice(0, 40), full:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, p0:vis(k.querySelector('[data-gp=ah-pg0]')), p1:vis(k.querySelector('[data-gp=ah-pg1]')), emoji:/\p{Extended_Pictographic}/u.test(k.textContent), pks:[...k.querySelectorAll('[data-pk]')].map(x => x.dataset.pk + x.dataset.open).join(), crec:[...k.querySelectorAll('[data-crec]')].map(x => x.textContent).join()}; });
 await open(p, app); let B = await box(p), r = await H('return g');
 const CBm = [r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2], PBm = [r.PB.x, r.PB.y], HBm = [r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2];
 ok('start screen, Classic puck, nothing saved', r.st == 'ready' && r.pk == 'classic' && !r.champ && !r.skip && !r.pend, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...CBm)); await p.waitForTimeout(200); await p.keyboard.press('c'); await p.waitForTimeout(200);
 r = await H('return g'); ok('the locked Champion button and C do nothing before 3 wins', r.st == 'ready' && !r.champ, r);
 // the card: two pages
 await p.mouse.click(...at(B, ...HBm)); await p.waitForTimeout(250); r = await card();
 ok('card page 1: rules with Pause, Pucks and Champion, no emoji, fits', r && r.p0 && !r.p1 && /Pause\./.test(r.full) && /Champion match\./.test(r.full) && /Pucks\./.test(r.full) && !r.emoji && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=ah-tab1]'); await p.waitForTimeout(200); r = await card();
 ok('card page 2: records, Champion records, badges, pucks (only Classic open), fits', r && !r.p0 && r.p1 && r.pks == 'classic1,acorn0,snow0,sun0,laurel0' && r.crec == '0,0,0' && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.click('[data-pk=sun]', {force:true}); await p.waitForTimeout(150); ok('a locked puck cannot be picked', (await H('return g.pk')) == 'classic' && !(await H('return g.rec.pk')));
 await p.keyboard.press('c'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await card(), game:await p.evaluate(app+'.state.game'), st:await H('return g.st')}; ok('Escape leaves the card first; nothing started under it', !r.card && r.game == 'airhockey' && r.st == 'ready', r);
 // play, pause
 await p.keyboard.press(' '); await p.waitForTimeout(900); ok('Space starts', (await H('return g.st')) == 'play');
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H('s.puck.vx = 0; s.puck.vy = -200; h.set({serveT:0}); return 1'); const y0 = await H('return s.puck.y'); await p.waitForTimeout(400);
 r = await H('return {paused:g.paused, y:s.puck.y}'); ok('Space pauses: the puck stands still', r.paused && r.y == y0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 console.log('   saved while paused:', await p.evaluate(`(()=>{ const a = ${app}; return 1; })()`));
 await p.mouse.click(...at(B, 200, 450)); await p.waitForTimeout(150); r = await H('return g'); ok('a click goes on, with a short breath before the puck is live', !r.paused && r.serveT > 0 && r.st == 'play', r);
 await p.waitForTimeout(700); await p.mouse.click(...at(B, ...PBm)); await p.waitForTimeout(150); ok('the round button pauses', (await H('return g.paused')) === true);
 await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.up(' '); await p.waitForTimeout(150); ok('a held Space is one press (it goes on once)', (await H('return g.paused')) === false);
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(150); ok('looking away pauses the match', (await H('return g.paused')) === true); await H('h.pause(false); return 1'); await p.waitForTimeout(700);
 // Caps Lock letters
 await p.mouse.move(B.x - 60, B.y + 300); await p.waitForTimeout(200); await H('s.puck.x = 60; s.puck.y = 120; s.puck.vx = 0; s.puck.vy = 0; return 1');
 let x0 = await H('return s.me.x'); await p.keyboard.down('A'); await p.waitForTimeout(250); await p.keyboard.up('A'); r = await H('return s.me.x'); ok('capital A moves the mallet (Caps Lock)', r < x0 - 30, {x0, r});
 x0 = await H('return s.me.y'); await p.keyboard.down('S'); await p.waitForTimeout(200); await p.keyboard.up('S'); r = await H('return s.me.y'); ok('capital S moves the mallet', r > x0 + 20, {x0, r});
 // SAVE! pop
 await p.mouse.move(...at(B, 200, 540), {steps:4}); await p.waitForTimeout(500);
 await H('s.puck.x = 200; s.puck.y = 430; s.puck.vx = 0; s.puck.vy = 620; h.set({serveT:0, rally:0}); return 1'); await p.waitForTimeout(220);
 r = await H('return {pops:g.pops, vy:s.puck.vy}'); ok('blocking a fast shot in front of your goal pops SAVE!', r.pops.includes('SAVE!') && r.vy < 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // a second finger does not take the mallet
 await H('s.puck.x = 60; s.puck.y = 120; s.puck.vx = 0; s.puck.vy = 0; return 1'); await p.mouse.move(B.x - 60, B.y + 300); await p.waitForTimeout(200);
 const ev = (type, id, x, y) => p.evaluate(([type, id, cx, cy]) => { const c = document.querySelector('[data-gp=ah-wrap] canvas'); c.dispatchEvent(new PointerEvent(type, {pointerId:id, pointerType:'touch', clientX:cx, clientY:cy, bubbles:true})); }, [type, id, ...at(B, x, y)]);
 await ev('pointerdown', 11, 100, 500); await ev('pointerdown', 12, 330, 380); await ev('pointermove', 12, 340, 390); await p.waitForTimeout(450);
 r = await H('return {pid:g.pid, x:s.me.x, y:s.me.y}'); ok('finger 1 keeps the mallet while finger 2 lands and moves', r.pid == 11 && Math.abs(r.x - 100) < 12 && Math.abs(r.y - 500) < 12, r);
 await ev('pointerup', 12, 340, 390); await ev('pointermove', 11, 160, 520); await p.waitForTimeout(450);
 r = await H('return {pid:g.pid, x:s.me.x, y:s.me.y}'); ok('lifting finger 2 does not let go: finger 1 still drags', r.pid == 11 && Math.abs(r.x - 160) < 12 && Math.abs(r.y - 520) < 12, r);
 await ev('pointerup', 11, 160, 520); await p.waitForTimeout(100); ok('lifting finger 1 lets go', (await H('return g.pid')) == null);
 // a saved match is kept until it is continued
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({rally:2}); h.goal(true); return 1'); await p.waitForTimeout(1400); const mid = await H('return {sMe:g.sMe, sAi:g.sAi, score:g.score}');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const sv1 = await saved(); console.log('   saved:', sv1);
 await open(p, app); await resume(p); r = await H('return g'); ok('reopened: SAVED GAME screen with the same match', r.st == 'ready' && r.skip && r.sMe == mid.sMe && r.score == mid.score, r);
 await p.keyboard.press('c'); await p.waitForTimeout(150); ok('no Champion match while a saved match waits', (await H('return g.st')) == 'ready' && !(await H('return g.champ')));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); r = await saved(); ok('closed again without playing: the saved match is still there, unchanged', r == sv1 && r != 'null', {r, sv1});
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); B = await box(p);
 r = await H('return g'); ok('after a reload it is still there', r.st == 'ready' && r.skip && r.sMe == mid.sMe && r.sAi == mid.sAi && r.score == mid.score, r);
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space continues it', r.st == 'play' && !r.skip && r.sMe == mid.sMe && r.score == mid.score && !r.champ, r);
 // end screen wait
 await p.waitForTimeout(700); await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sMe:6, rally:6}); h.goal(true); return 1'); await p.keyboard.press(' '); await p.mouse.click(...at(B, 200, 150)); await p.waitForTimeout(120);
 r = await H('return g'); ok('a win; a key and a click in the first moment do not skip the end screen; a rally of 6 earned the Acorn puck', r.st == 'over' && r.rec.w == 1 && r.newPk == 'Acorn' && r.pk == 'acorn' && r.rec.br == 6, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.waitForTimeout(800); r = await saved(); ok('a finished match leaves no saved match', r == 'null', r);
 // the Champion match
 const live = () => p.evaluate(`(()=>{ const a = ${app}; return a.state.score != null ? a.state.score : (a.state.liveScore != null ? a.state.liveScore : null); })()`);
 await H('h.set({rec:{w:3}}); return 1'); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 const live0 = await live(); await p.mouse.click(...at(B, ...CBm)); await p.waitForTimeout(900);
 r = await H('return g'); ok('with 3 wins the gold button starts the Champion match from 0 to 0', r.st == 'play' && r.champ && r.sMe == 0 && r.sAi == 0 && r.score == 0, r);
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({rally:2}); h.goal(true); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('Champion goal: same points rule (100 + 10 per hit), kept in its own score', r.score == 120 && r.sMe == 1 && r.gPts == 120, r);
 const live1 = await live(); ok('the arcade score line is not touched by the Champion match', live0 === live1, {live0, live1});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // the Champion is quicker than the normal CPU and leads the puck
 await p.waitForTimeout(1300); await p.mouse.move(B.x - 60, B.y + 300); await H('s.puck.x = 330; s.puck.y = 250; s.puck.vx = 0; s.puck.vy = 0; s.ai.x = 60; s.ai.y = 80; return 1'); await p.waitForTimeout(250); const cx = await H('return s.ai.x - 60');
 r = await saved(); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); r = await saved(); ok('a Champion match is never the saved match', r == 'null', r);
 await open(p, app); await p.waitForTimeout(300); r = await H('return g'); ok('reopened after it: plain start screen, records kept', r.st == 'ready' && !r.skip && !r.champ && r.rec.w == 3, r);
 await H('h.start(); return 1'); await p.mouse.move(B.x - 60, B.y + 300); await H('s.puck.x = 330; s.puck.y = 250; s.puck.vx = 0; s.puck.vy = 0; s.ai.x = 60; s.ai.y = 80; h.set({serveT:5}); return 1'); await p.waitForTimeout(250); const nx = await H('return s.ai.x - 60');
 ok('the Champion mallet is faster than the normal CPU', cx > nx * 1.15 && nx > 10, {cx, nx});
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sAi:6, serveT:0}); h.goal(false); return 1'); await p.waitForTimeout(900);   // end the normal match (a loss)
 r = await H('return g'); const wl = {w:r.rec.w, l:r.rec.l};
 await p.keyboard.press('C'); await p.waitForTimeout(600); ok('capital C starts the Champion match from the end screen', (await H('return g.champ')) && (await H('return g.st')) == 'play');
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sMe:6, rally:0}); h.goal(true); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 r = await H('return g'); ok('beating the Champion: its own win and best score, the Sun puck, normal wins and losses untouched, the end screen waits', r.st == 'over' && r.champ && r.rec.cw == 1 && r.rec.cb == 1100 && r.score == 1100 && r.newBest && r.newPk == 'Sun' && r.pk == 'sun' && r.rec.w == wl.w && r.rec.l == wl.l, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.waitForTimeout(800); await p.mouse.click(...at(B, ...CBm)); await p.waitForTimeout(600); await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sAi:6}); h.goal(false); return 1'); await p.waitForTimeout(900);
 r = await H('return g'); ok('losing to the Champion: a Champion loss, the best score is not lowered', r.st == 'over' && r.rec.cl == 1 && r.rec.cb == 1100 && r.rec.cw == 1 && !r.newBest && r.rec.l == wl.l, r);
 await p.mouse.click(...at(B, ...HBm)); await p.waitForTimeout(250); await p.click('[data-gp=ah-tab1]'); await p.waitForTimeout(200); r = await card();
 ok('the card shows the Champion records and the earned pucks, and still fits', r && r.crec == '1,1,1,100' && r.pks == 'classic1,acorn1,snow0,sun1,laurel0' && r.sh <= r.ch + 1, {...r, full:0});
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-pk=classic]'); await p.waitForTimeout(200); ok('an earned puck can be swapped, the card stays on its page', (await H('return g.pk')) == 'classic' && (await card()).p1);
 await p.click('[data-pk=sun]'); await p.waitForTimeout(150); await p.click('[data-gp=ah-ok]'); await p.waitForTimeout(200);
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space on the Champion end screen starts a normal match', r.st == 'play' && !r.champ && r.score == 0 && r.pk == 'sun', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 // a save that cannot be read is handed back untouched
 await H('s.puck.vx = 0; s.puck.vy = 0; h.set({sAi:6, serveT:0}); h.goal(false); return 1'); await p.waitForTimeout(900); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(`(()=>{ const a = ${app}; a.P.saves = a.P.saves || {}; a.P.saves.airhockey = {v:1, sMe:'x', sAi:99, score:5, keep:'me'}; })()`); const bad = await saved();
 await open(p, app); await resume(p); r = await H('return g'); ok('a broken save is refused: plain start screen', r.st == 'ready' && !r.skip && !!r.badSnap, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); r = await saved(); ok('... and is still in the save, untouched', r == bad, {r, bad});
 await p.evaluate(`(()=>{ const a = ${app}; delete a.P.saves.airhockey; })()`);
 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app); const HQ = mkH(q), P = await box(q); let t = await HQ('return g');
   const iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: the Champion button and the pause button are on screen', P.x + (t.CB.x + t.CB.w)*P.k <= iw + 1 && P.x + t.CB.x*P.k >= -1 && P.y + (t.CB.y + t.CB.h)*P.k <= ih + 1 && P.x + (t.PB.x + t.PB.r)*P.k <= iw + 1, {P, iw, ih});
   await q.touchscreen.tap(P.x + 200*P.k, P.y + 150*P.k); await q.waitForTimeout(800); ok('phone: a tap starts', (await HQ('return g.st')) == 'play');
   await q.touchscreen.tap(P.x + t.PB.x*P.k, P.y + t.PB.y*P.k); await q.waitForTimeout(200); ok('phone: a tap on the round button pauses', (await HQ('return g.paused')) === true);
   if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
   await q.touchscreen.tap(P.x + 200*P.k, P.y + 450*P.k); await q.waitForTimeout(200); ok('phone: a tap goes on', (await HQ('return g.paused')) === false);
   ok('phone: no page errors', !ph.errs.filter(e => !/Failed to load resource/.test(e)).length, ph.errs); await ph.b.close(); }
 const src = require('fs').readFileSync(__dirname + '/../games-more3.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('airhockey'"), src.indexOf('// CARNIVAL TOSS'));
 ok('nothing new in the block is an emoji', !/\p{Extended_Pictographic}/u.test(blk));
 const real = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', !real.length, real);
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
