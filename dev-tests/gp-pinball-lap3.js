// Games Polish, lap 3: Pine Pinball (43z). Sunset Rush (90 seconds, own records, never saved, pays nothing), the nudge in a rush, the Ember ball,
// H and Tab on the card, the third tab, six balls on one line, drawn thumb pads on touch, old records load, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pinball, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { for (let i = 0; i < 12; i++) { try { await q.evaluate(a+'.state.game'); break; } catch(e) { await q.waitForTimeout(1000); } }
  await q.evaluate(a+`.open('pinball')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pb-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pb-ok]').getBoundingClientRect(), G = s => c.querySelector('[data-gp=' + s + ']'), T = s => G(s) ? G(s).textContent : null;
  const sk = [...c.querySelectorAll('[data-sk]')], tb = [0,1,2].map(i => G('pb-tab' + i)).filter(Boolean), ae = document.activeElement;
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight + 1, note:T('pb-qnote'), go:G('pb-qgo') ? G('pb-qgo').dataset.open + G('pb-qgo').textContent : null,
   qrec:[...c.querySelectorAll('[data-qrec]')].map(e => e.textContent).join('|'), sks:sk.map(e => e.dataset.sk + e.dataset.open).join(','), skTops:[...new Set(sk.map(e => Math.round(e.getBoundingClientRect().top)))].length, skIn:sk.every(e => e.getBoundingClientRect().right <= r.right + .5 && e.scrollWidth <= e.clientWidth + 1),
   tabs:tb.map(e => e.textContent).join('|'), tabTops:[...new Set(tb.map(e => Math.round(e.getBoundingClientRect().top)))].length, tabH:Math.max(0, ...tb.map(e => e.getBoundingClientRect().height)), live:c.querySelectorAll('[data-live]').length,
   foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || 'card') : '', ring:ae && c.contains(ae) ? ae.style.outline : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pb-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-pinball-rec') || '{}'));
 const tixOf = (q, a) => q.evaluate(a+'.state.tickets'), liveOf = (q, a) => q.evaluate(a+'.state.liveScore||0'), savedOf = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pinball'] || null)`);
 const park = `h.set({ball:{inLane:true, played:false, vx:0, vy:0}});`, bans = r => r.ban + '|' + r.banQ.join('|');
 const px = (q, x, y) => q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=pb-wrap] canvas'), k = c.width/420, d = c.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data; return [d[0], d[1], d[2]]; }, [x, y]);
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pinball'"), src.indexOf('\n}});\n', src.indexOf("A.register('pinball'")));
 ok('no emoji or symbol characters in the Pine Pinball code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/pinball:"The left and right arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line is plain words and names Sunset Rush and H', /Sunset Rush/.test(tip) && /H opens/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // an old record from before this build: no rush fields
 await quiet(p); for (let i = 0; i < 12; i++) { try { await p.evaluate(app+'.state.game'); break; } catch(e) { await p.waitForTimeout(1000); } }
 const OLD = {bs:6000, bm:40, tg:11, ts:2, mb:1, g:4, sk:'steel', nb:300, ns:5, nk:2, ng:1};
 await p.evaluate(o => localStorage.setItem('wl-pinball-rec', JSON.stringify(o)), OLD);
 await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g');
 ok('an old record loads unchanged; Sunset Rush is locked at 2 sets, the Moonlight Table is open', r.st == 'ready' && r.mode == 'c' && r.showMB && !r.rushOpen && r.moonOpen && Object.keys(OLD).every(k => r.rec[k] === OLD[k]) && r.looks == 'steel1,marble0,acorn0,gold0,moon0,ember0,crown0', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const rbAt = () => at(B, r.RB.x + r.RB.w/2, r.RB.y + r.RB.h/2), mbAt = () => at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2), nbAt = () => at(B, r.NB.x, r.NB.y);
 ok('three buttons, one under the other, inside the board', r.HB.y + r.HB.h < r.MB.y && r.MB.y + r.MB.h < r.RB.y && r.RB.y + r.RB.h < 600 && r.RB.x == r.MB.x, [r.HB, r.MB, r.RB]);
 await p.mouse.click(...rbAt()); await p.waitForTimeout(450); let c = await card(p); r = await H('return g');
 ok('the locked button opens the card on its Sunset Rush page, which says what is missing', c && r.helpPage == 2 && r.mode == 'c' && /Locked\. You have 2 of 3 full sets of targets in Pine Pinball\. 1 more opens this mode\./.test(c.note) && c.go == '0Play Sunset Rush' && c.qrec == '0|0|0|0' && /Nudge/.test(c.txt) && /Ember ball/.test(c.txt) && /pays no tickets/.test(c.txt), c);
 ok('the Sunset Rush page fits, three tabs on one line', c && c.sh <= c.ch + 1 && c.okVis && c.tabs == 'How to play|Moonlight Table|Sunset Rush' && c.tabTops == 1 && c.tabH < 40, c && {sh:c.sh, ch:c.ch, okVis:c.okVis, tabs:c.tabs, tt:c.tabTops, th:c.tabH});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=pb-qgo]', {force:true}); await p.waitForTimeout(150); ok('the locked Play button does nothing', (await hasCard(p)) && (await H('return g.mode')) == 'c');
 await H('h.rush(); return 1'); ok('the hook cannot open a locked rush either', (await H('return g.mode')) == 'c');
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'pinball');
 // ---- the keyboard on the card ----
 await p.mouse.move(5, 5);   /* 45p: with seven balls the resting mouse sat on a ball button, and the shell lifts a hovered button by a pixel */
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p); r = await H('return g');
 ok('H opens How to play', c && r.helpPage == 0 && c.foc == 'card' && /H opens this card/.test(c.txt), c);
 ok('the How to play page fits; six balls on one line inside the card', c && c.sh <= c.ch + 1 && c.okVis && c.sks == 'steel1,marble0,acorn0,gold0,moon0,ember0,crown0' && c.skTops == 1 && c.skIn, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 ok('locked balls are skipped: tabs, Steel and Got it are the stops', c.live == 6, c.live);   /* 47l: a fourth tab, Medals */
 await p.keyboard.press('Tab'); c = await card(p); ok('Tab goes to the first tab and shows a ring', c.foc == 'pb-tab0' && /solid/.test(c.ring), c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); c = await card(p); r = await H('return g');
 ok('Enter on the second tab turns the page and keeps the place', c && r.helpPage == 1 && c.foc == 'pb-tab1' && r.kbFoc && /solid/.test(c.ring), {c, hp:r.helpPage});
 await p.keyboard.press('Tab'); await p.keyboard.press(' '); await p.waitForTimeout(150); c = await card(p); r = await H('return g');
 ok('Space on the third tab works the same', c && r.helpPage == 2 && c.foc == 'pb-tab2', {c, hp:r.helpPage});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); c = await card(p);
 ok('Shift+Tab walks back and round to Got it (the locked Play button is skipped)', c.foc == 'pb-ok', c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p);
 ok('on How to play the stop after the tabs is the Steel ball', c.foc == 'steel', c);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); c = await card(p); ok('Enter picks it, the card stays and the place is kept', c && c.foc == 'steel' && (await lsRec(p)).sk == 'steel', c);
 await p.mouse.click(...at(B, 210, 300)); await p.waitForTimeout(100); await p.keyboard.press(' '); await p.waitForTimeout(200); ok('after a mouse press on the card, Space closes it as before', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('H'); await p.waitForTimeout(450); ok('capital H opens it too', await hasCard(p));
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok('Enter with nothing in focus closes it, and does not start a game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card again', !(await hasCard(p)));
 // ---- the third set of targets opens the rush ----
 const tix0 = await tixOf(p, app);
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts Pine Pinball as before', r.st == 'play' && r.mode == 'c' && !r.showMB, r);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H does nothing in play', !(await hasCard(p)));
 await H(`h.set({ball:{inLane:false, played:true, x:210, y:330, vx:0, vy:0}}); return 1`); await p.waitForTimeout(40); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(40); r = await H('const r = h.gp(); ' + park + ' return r');
 ok('no nudge in Pine Pinball: the up arrow does nothing there', r.nudT == 0 && r.balls[0].vy > 0, r.balls);
 const tgt = async i => { await H(`h.set({ball:{inLane:false, played:true, x:${150 + i*40}, y:113, vx:0, vy:-150}}); return 1`); await p.waitForTimeout(50); return H(park + ' return h.gp()'); };
 await tgt(0); await tgt(1); await tgt(2); r = await tgt(3);
 ok('the third full set opens Sunset Rush (a banner says so); Pine Pinball scores as before', r.rec.ts == 3 && r.rushOpen && /NEW MODE: SUNSET RUSH/.test(bans(r)) && r.mult == 2 && r.targets == '1110' && r.score == 1000 + 1000*2 + 250*2, r);
 await H('h.rush(); return 1'); ok('no change of mode during a game', (await H('return g.mode')) == 'c');
 await H('h.set({ballsLeft:1, kill:1}); return 1'); await p.waitForTimeout(1100); r = await H('return g');
 ok('the game ends as before', r.st == 'over' && r.showMB && r.canSwap && r.rec.g == 5, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const recC = await lsRec(p), tix1 = await tixOf(p, app), live1 = await liveOf(p, app), sav1 = await savedOf(p, app);
 // ---- Sunset Rush ----
 await p.mouse.click(...rbAt()); await p.waitForTimeout(200); r = await H('return g');
 ok('the button puts up Sunset Rush: the five Pine bumpers, its own start screen, nothing to save', r.mode == 'r' && r.st == 'ready' && r.bumps == 5 && r.score == 0 && r.lights == 0 && (await H('return h.snapNow()')) == null, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(600); r = await H('return g');
 ok('Enter starts a rush; the clock waits for the first launch', r.st == 'play' && r.mode == 'r' && r.rushT == 90 && !r.rushGo && r.balls[0].inLane, r);
 await p.keyboard.down(' '); await p.waitForTimeout(700); await p.keyboard.up(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('the launch starts the clock', r.rushGo && r.rushT < 90 && r.rushT > 88.5 && !r.balls[0].inLane, r);
 const felt = await px(p, 200, 500); ok('the felt is sunset coloured', felt[0] > felt[1] + 30 && felt[0] > 100, felt);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H(park + ' return 1'); await p.waitForTimeout(80); await H('h.set({score:0}); return 1');
 ok('with the ball on the plunger there is nothing to nudge', (await H('return h.nudge()')) === false && (await H('return g.nudT')) == 0);
 await H(`h.set({ball:{inLane:false, played:true, x:150, y:330, vx:0, vy:0}}); return 1`); await p.waitForTimeout(30); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(30); r = await H('return g');
 ok('the up arrow nudges: the ball jumps up and towards the middle, then the nudge rests', r.balls[0].vy < -120 && r.balls[0].vx > 20 && r.nudT > 3.5, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H(`h.set({ball:{inLane:false, played:true, x:150, y:330, vx:0, vy:0}}); return 1`); await p.waitForTimeout(30); await p.keyboard.press('w'); await p.waitForTimeout(30); r = await H('return g');
 ok('a resting nudge does nothing', r.balls[0].vy > 0 && r.nudT > 3, r);
 await H(`h.set({nudT:0, ball:{inLane:false, played:true, x:150, y:330, vx:0, vy:0}}); return 1`); await p.waitForTimeout(30); await p.keyboard.press('W'); await p.waitForTimeout(30); r = await H('return g');
 ok('W nudges too (capital as well)', r.balls[0].vy < -120 && r.nudT > 3.5, r);
 await H(`h.set({nudT:0, ball:{inLane:false, played:true, x:260, y:330, vx:0, vy:0}}); return 1`); await p.waitForTimeout(30); await p.mouse.click(...nbAt()); await p.waitForTimeout(30); r = await H('const r = h.gp(); ' + park + ' return r');
 ok('the round button nudges, and that press is not a flipper', r.balls[0].vy < -120 && r.balls[0].vx < -20 && r.nudT > 3.5 && r.fingers == 0 && !r.rUp, r);
 await H('h.set({score:0}); return 1'); await tgt(0); await tgt(1); await tgt(2); r = await tgt(3);
 ok('all 4 targets in a rush: x2, a set counted, and the fresh set is NOT hit by the same ball', r.targets == '1111' && r.mult == 2 && r.runSet == 1 && r.score == 1000 + 2000 && r.rec.qt == 4 && r.rec.qs == 1 && /ALL 4 TARGETS: x2/.test(bans(r)), r);
 await H(`h.set({ball:{inLane:false, played:true, x:140, y:210, vx:0, vy:-120}}); return 1`); await p.waitForTimeout(50); r = await H(park + ' return h.gp()');
 ok('a bumper pays 100 times the multiplier', r.score == 3000 + 200, r);
 await H('h.set({kill:1}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('a lost ball comes back on the plunger without a question, and the multiplier is gone', r.st == 'play' && !r.quiz && r.balls.length == 1 && r.balls[0].inLane && r.mult == 1 && /BALL LOST: THE MULTIPLIER IS GONE/.test(bans(r)), r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g'); const t1 = r.rushT; await p.waitForTimeout(500); r = await H('return g');
 ok('Enter pauses and the clock stands still; still nothing to save', r.paused && r.rushT == t1 && (await H('return h.snapNow()')) == null, {t1, t2:r.rushT});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p); r = await H('return g');
 ok('H in a pause opens the card on the Sunset Rush page, with the way back offered but not now', c && r.helpPage == 2 && r.paused && /^0/.test(c.go), c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(900); r = await H('return g'); ok('Enter goes on and the clock runs again', !r.paused && r.rushT < t1, r);
 await H(`h.set({score:9950, ball:{inLane:false, played:true, x:140, y:210, vx:0, vy:-120}}); return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('10,000 points in a rush earn the Ember ball', r.score >= 10000 && r.skin == 'ember' && r.rec.sk == 'ember' && /NEW BALL: EMBER/.test(bans(r)) && r.rec.qb >= 10000, r);
 await H('h.set({rushT:12}); return 1'); await p.waitForTimeout(250); const pill = await px(p, 420 - 20, 9); ok('the clock pill is red in the last 15 seconds', pill[0] > 190 && pill[1] < 130, pill);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 r = await H('return g');
 ok('the arcade score, the tickets, the saved slot and the Pine Pinball records did not move', (await liveOf(p, app)) == live1 && (await tixOf(p, app)) == tix1 && (await savedOf(p, app)) == sav1 && ['bs','bm','tg','ts','mb','g','nb','ns','nk','ng'].every(k => (r.rec[k] || 0) == (recC[k] || 0)), {live:await liveOf(p, app), live1, rec:r.rec, recC});
 await H('h.set({rushT:.3}); return 1'); await p.waitForTimeout(1300); r = await H('return g');
 ok('time up ends the rush: counted in its own records only, no tickets, the game stays open', r.st == 'over' && r.mode == 'r' && r.rec.qg == 1 && r.rec.qb == r.score && r.rec.g == recC.g && r.rec.bs == recC.bs && (await tixOf(p, app)) == tix1 && (await liveOf(p, app)) == live1 && (await savedOf(p, app)) == sav1 && (await p.evaluate(app+'.state.game')) == 'pinball', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await H('h.helpK(2); return 1'); await p.waitForTimeout(450); c = await card(p); let rk = await lsRec(p);
 ok('the Sunset Rush page shows its records and offers the way back; it fits', c && c.qrec == [rk.qb, rk.qs, rk.qt, rk.qg].map(v => (v || 0).toLocaleString('en-US')).join('|') && c.go == '1Back to Pine Pinball' && c.note === '' && c.sh <= c.ch + 1 && c.okVis, {c, rk});
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-gp=pb-tab0]'); await p.waitForTimeout(200); c = await card(p); ok('the ball list has the Ember open and picked; six on one line; the page fits', c && c.sks == 'steel1,marble0,acorn0,gold0,moon0,ember1,crown0' && c.skTops == 1 && c.skIn && c.sh <= c.ch + 1 && c.live == 7, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space after a rush plays another rush with a full clock', r.st == 'play' && r.mode == 'r' && r.score == 0 && r.rushT == 90 && !r.rushGo && r.runSet == 0, r);
 await H('h.set({rushT:.2}); return 1'); await p.waitForTimeout(400); r = await H('return g'); ok('the clock does not run down before the first launch', r.st == 'play' && r.rushT == .2, r);
 await p.keyboard.down(' '); await p.waitForTimeout(500); await p.keyboard.up(' '); await p.waitForTimeout(1500); r = await H('return g'); ok('a rush with no points ends too and never lowers the best', r.st == 'over' && r.rec.qg == 2 && r.rec.qb == rk.qb, r);
 r = await H('return g'); await p.mouse.click(...rbAt()); await p.waitForTimeout(200); r = await H('return g');
 ok('on the rush end screen the lower button goes to the Moonlight Table', r.mode == 'm' && r.st == 'ready' && r.bumps == 4, r);
 await p.mouse.click(...rbAt()); await p.waitForTimeout(200); ok('from there the lower button goes to Sunset Rush', (await H('return g.mode')) == 'r');
 await p.mouse.click(...mbAt()); await p.waitForTimeout(200); r = await H('return g'); ok('the upper button goes back to Pine Pinball', r.mode == 'c' && r.st == 'ready' && r.showMB, r);
 // ---- Pine Pinball after it, and the save ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); await H(`h.set({ball:{inLane:false, played:true, x:140, y:210, vx:0, vy:-120}}); return 1`); await p.waitForTimeout(50); r = await H(park + ' return h.gp()');
 ok('Pine Pinball plays and scores as before, with the Ember ball', r.mode == 'c' && r.score == 100 && r.rec.bm == (recC.bm || 0) + 1 && (await liveOf(p, app)) == 100 && r.skin == 'ember', r);
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); let snap = await savedOf(p, app);
 ok('the snapshot has the same fields as before this build', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'balls,ballsLeft,lights,mult,multT,rb,rm,rt,score,targets,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); B = await box(p);
 r = await H('return g'); ok('after a reload the game waits, the rush records and the Ember ball are there, and no mode change over a waiting game', r.st == 'ready' && r.skip && r.score == mid.score && r.skin == 'ember' && r.rec.qb == rk.qb && r.rec.qg == 2 && r.rec.ts == 3 && !r.showMB && !r.canSwap, r);
 await H('h.rush(); return 1'); await p.mouse.click(...rbAt()); await p.waitForTimeout(150); r = await H('return g'); ok('neither the hook nor a press where the button was changes the mode over a waiting game (the press continues it)', r.mode == 'c' && r.st == 'play' && r.score == mid.score, r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:devices['iPhone 12']}); const H2 = mk(q);
  await quiet(q); for (let i = 0; i < 12; i++) { try { await q.evaluate(a2+'.state.game'); break; } catch(e) { await q.waitForTimeout(1000); } }
  await q.evaluate(o => localStorage.setItem('wl-pinball-rec', JSON.stringify(o)), {bs:12000, ts:7, g:3, qb:11000, qg:2, sk:'ember'});
  await open(q, a2); await quiet(q); const B2 = await box(q); let r = await H2('return g');
  ok('phone: the board fits the screen and both mode buttons are there', B2.x >= 0 && B2.x + B2.w <= B2.iw + 1 && r.showMB && r.rushOpen && r.sawTouch && r.skin == 'ember', {B2, r});
  if (shot) await q.screenshot({path:shot.replace('.png','-p1.png'), clip:clip(B2)});
  await H2('h.help(0); return 1'); await q.waitForTimeout(450); let c = await card(q);
  ok('phone: How to play fits, six balls on one line', c && c.sh <= c.ch + 1 && c.skTops == 1 && c.skIn && c.tabTops == 1 && c.l >= -1 && c.r <= c.iw + 1, c);
  if (shot) await q.screenshot({path:shot.replace('.png','-p2.png'), clip:clip(B2)});
  await q.evaluate(() => document.querySelector('[data-gp=pb-tab2]').click()); await q.waitForTimeout(200); c = await card(q);
  ok('phone: the Sunset Rush page fits and names the round button for the nudge', c && c.sh <= c.ch + 1 && /The round button at the top right bumps/.test(c.txt) && c.go == '1Play Sunset Rush', c);
  if (shot) await q.screenshot({path:shot.replace('.png','-p3.png'), clip:clip(B2)});
  await q.evaluate(() => document.querySelector('[data-gp=pb-qgo]').click()); await q.waitForTimeout(250); r = await H2('return g'); ok('phone: the Play button on the card puts up Sunset Rush', r.mode == 'r' && r.st == 'ready' && !r.helpOpen, r);
  await q.touchscreen.tap(...at(B2, 210, 300)); await q.waitForTimeout(300); r = await H2('return g'); ok('phone: a tap starts the rush', r.st == 'play' && r.mode == 'r', r);
  await H2(`h.set({ball:{inLane:false, played:true, x:210, y:60, vx:0, vy:0}}); return 1`); await q.waitForTimeout(120);
  const pad = await px(q, 50, 607), pad2 = await px(q, 340, 607); ok('phone: two drawn thumb pads sit in the bottom corners', pad[0] > 190 && pad[1] > 185 && pad2[0] > 190 && pad2[1] > 185, {pad, pad2});
  if (shot) await q.screenshot({path:shot.replace('.png','-p4.png'), clip:clip(B2)});
  await H2(`h.set({ball:{inLane:false, played:true, x:210, y:300, vx:0, vy:0}}); return 1`); await q.waitForTimeout(30); await q.touchscreen.tap(...at(B2, 396, 50)); await q.waitForTimeout(40); r = await H2('return g');
  ok('phone: a tap on the round button nudges', r.nudT > 3.4 && r.fingers == 0, r);
  ok('no page errors on the phone', !e2.filter(e => !/Failed to load resource/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL ' + n + ' PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
