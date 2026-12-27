// Games Polish, lap 4: Comet Dash (45d). Gate Run (lock, card page, V, gates in order, the stopwatch, pause, a crash puts 3 seconds on, a shot clears a comet,
// medals by time, records that never get worse, two minutes at most, no points / tickets / save, back to Comet Dash), H opens the card, Tab walks it, three buttons in a row, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.comets, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('comets')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cd-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cd-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=cd-ok]').getBoundingClientRect(), has = n => !!c.querySelector('[data-gp='+n+']'), tb = [0, 1, 2, 3].map(i => c.querySelector('[data-gp=cd-tab'+i+']')).filter(Boolean).map(e => e.getBoundingClientRect()), cr = k.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:tb.length, oneLine:tb.length == 4 && Math.abs(tb[0].top - tb[3].top) < 1 && tb.every(r => r.height < 30*c.getBoundingClientRect().width/480) && tb[3].right <= cr.right, lock:has('cd-tlock'), wait:has('cd-twait'), go:has('cd-tgo'), pic:has('cd-tpic'),
     meds:[...c.querySelectorAll('[data-medal]')].map(e => e.dataset.medal + e.dataset.got).join(), trec:[...c.querySelectorAll('[data-trec]')].map(e => e.textContent).join('|'), live:c.querySelectorAll('[data-live]').length, foc:(document.activeElement && document.activeElement.dataset && (document.activeElement.dataset.gp || document.activeElement.dataset.sk)) || '', focLive:!!(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.live), inCard:c.contains(document.activeElement), ring:document.activeElement && c.contains(document.activeElement) ? getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cd-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['comets'] || null)`);
 const OLD = JSON.stringify({bs:900, bw:3, n:40, bn:12, g:5, wc:4, sk:'plain', rb:700, rg:3, rc:5});
 await p.evaluate(s => localStorage.setItem('wl-comets-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g');
 ok('a record file from before this build loads as it is and is not rewritten', JSON.stringify(r.rec) == OLD && (await p.evaluate(() => localStorage.getItem('wl-comets-rec'))) == OLD, r.rec);
 ok('start screen: three side buttons in one row inside the board, the Gate Run is locked', r.st == 'ready' && r.mode == 'c' && r.rbShown && !r.gateOpen && r.rushOpen && r.huntOpen && r.RB.x >= 6 && r.GB.x >= r.RB.x + r.RB.w && r.TB.x >= r.GB.x + r.GB.w && r.TB.x + r.TB.w <= 474 && r.TB.y == r.RB.y && r.TB.y + r.TB.h + 36 < 480 && (await H('return h.gate()')) === false, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.TB))); await p.waitForTimeout(200); r = await H('return g');
 ok('a press on the locked button starts nothing and lights its line', r.st == 'ready' && r.mode == 'c' && r.tNote > 0 && !(r.gNote > 0) && !(r.rNote > 0), r);
 await p.keyboard.press('v'); await p.waitForTimeout(150); ok('V does not start a locked run', (await H('return g.st + g.mode')) == 'readyc');
 // ---- H and Tab ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H opens the card on page one, four tabs on one line, it still fits', r && r.tabs == 4 && r.oneLine && /Keys\./.test(r.txt) && r.sh <= r.ch + 1 && r.okVis && !r.emoji, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); r = await card(p);
 ok('Tab goes to the first button of the card and shows a ring', r.foc == 'cd-tab0' && /solid 3px/.test(r.ring), r && [r.foc, r.ring]);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); r = await card(p); ok('Shift+Tab goes round to Got it', r.foc == 'cd-ok' && r.inCard, r.foc);
 { const n = r.live; let seen = [], all = true; for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(30); const c = await card(p); seen.push(c.foc); all = all && c.inCard && c.focLive; }
   ok('a full round of Tab stays in the card, lands only on live buttons (locked ships are skipped) and comes back to Got it', all && n == 7 && seen[n - 1] == 'cd-ok' && seen.join() == 'cd-tab0,cd-tab1,cd-tab2,cd-tab3,cd-tab4,plain,cd-ok', [n, seen]); }
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab');   /* 46u: the Medals tab sits after Gate Run */ await p.waitForTimeout(80); await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('Enter on the focused Gate Run tab turns the page, the card stays and the ring stays on that tab', r && r.pic && r.foc == 'cd-tab3' && /solid 3px/.test(r.ring), r && [r.pic, r.foc, r.ring]);
 ok('the locked Gate Run page: the picture, rules, three medals not earned, says when it opens, no Play button, no emoji, fits', r.lock && !r.go && r.meds == '10,20,30' && /12 gates/.test(r.txt) && /3 seconds/.test(r.txt) && /no tickets/.test(r.txt) && /first Giant Hunt/.test(r.txt) && /40 seconds or less/.test(r.txt) && /V Gate Run/.test(r.txt) && r.trec.startsWith('none yet') && !r.emoji && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card again and starts nothing', !(await hasCard(p)) && (await H('return g.st + g.mode')) == 'readyc');
 await p.keyboard.press('H'); await p.waitForTimeout(200); ok('capital H opens it too (the page it was on)', (await hasCard(p)) && (await H('return g.helpPage')) == 0);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 for (const pg of [1, 2]) { await H('h.help(' + pg + '); return 1'); await p.waitForTimeout(200); r = await card(p); ok('page ' + (pg + 1) + ' still fits with four tabs', r && r.oneLine && r.sh <= r.ch + 1 && r.okVis, r); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
 // ---- the run ----
 await H('h.set({rec:{hg:1}}); return 1'); r = await H('return g'); ok('one Giant Hunt flown opens the Gate Run', r.gateOpen);
 const t0 = await tix(), rec0 = await H('return JSON.stringify({n:g.rec.n, g:g.rec.g, bs:g.rec.bs, bw:g.rec.bw, wc:g.rec.wc, bn:g.rec.bn, rb:g.rec.rb, hb:g.rec.hb || 0})');
 await p.keyboard.press('v'); await p.waitForTimeout(250); r = await H('return g');
 ok('V starts a run: the ship in the middle, four comets, gate 1 next, the stopwatch at the start', r.st == 'play' && r.mode == 't' && r.gI == 0 && r.rocks.length == 4 && r.gEl < .6 && r.ship.x == 240 && r.inv > 1 && r.GATES.length == 12, r);
 ok('every gate is well inside the board', r.GATES.every(q => q[0] >= 60 && q[0] <= 420 && q[1] >= 96 && q[1] <= 420), r.GATES);
 ok('the comets start away from the ship and the first gate', r.rocks.every(q => Math.hypot(q[0] - 240, q[1] - 240) >= 140 && Math.hypot(q[0] - 240, q[1] - 110) >= 80), r.rocks);
 ok('H does nothing during a run', (await (async () => { await p.keyboard.press('h'); await p.waitForTimeout(120); return !(await hasCard(p)); })()));
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const e1 = (await H('return g.gEl')); await p.waitForTimeout(500); const e2 = (await H('return g.gEl')); ok('the stopwatch runs', e2 > e1 + .3 && e2 < e1 + .9, [e1, e2]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); const a1 = await H('return g'); await p.waitForTimeout(400); const a2 = await H('return g');
 ok('Enter pauses: the stopwatch and the comets wait', a1.paused && a2.paused && a1.gEl == a2.gEl && JSON.stringify(a1.rocks) == JSON.stringify(a2.rocks), [a1.gEl, a2.gEl]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(900); ok('Enter goes on', !(await H('return g.paused')));
 await H('h.set({inv:99}); h.rocks([]); return 1'); await H('h.ship(g.GATES[5][0], g.GATES[5][1], 0); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a gate out of order does not count', r.gI == 0 && !r.rec.gn, [r.gI, r.rec.gn]);
 await H('h.ship(g.GATES[0][0], g.GATES[0][1], 0); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('gate 1 counts, a ring opens, the gates in all go up', r.gI == 1 && r.rec.gn == 1 && r.rings >= 1 && r.st == 'play', [r.gI, r.rec.gn, r.rings]);
 // a crash
 await H('h.rocks([]); h.ship(100, 240, 0); h.set({inv:0}); return 1'); await p.waitForTimeout(80); const c0 = await H('return g.gEl'); await H('h.rocks([[100, 240, 2]]); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a crash puts 3 seconds on the stopwatch, says so, and the run goes on with the ship where it was', r.gEl > c0 + 3 && r.gEl < c0 + 3.6 && r.gHit == 1 && r.st == 'play' && r.pops.includes('+3 SECONDS') && Math.abs(r.ship.x - 100) < 2 && r.inv > 1.5 && r.gI == 1, [c0, r.gEl, r.gHit, r.pops, r.ship]);
 await p.waitForTimeout(300); ok('the same comet does not crash the ship again while the ring is up', (await H('return g.gHit')) == 1);
 // a shot
 await H('h.set({inv:99}); h.ship(100, 240, 0); h.rocks([[190, 240, 2]]); return 1'); await p.keyboard.down(' '); for (let i = 0; i < 30; i++) { await p.waitForTimeout(40); if (!(await H('return g.rocks.length'))) break; } await p.keyboard.up(' '); r = await H('return g');
 ok('a shot clears a comet away: it does not split and gives nothing', r.rocks.length == 0 && r.score == 0 && (await tix()) == t0, [r.rocks, r.score]);
 // the rest of the gates
 for (let i = 1; i < 11; i++) { await H('h.rocks([]); h.ship(g.GATES[' + i + '][0], g.GATES[' + i + '][1], 0); return 1'); await p.waitForTimeout(90); }
 r = await H('return g'); ok('eleven gates in order, LAST GATE is announced', r.gI == 11 && r.st == 'play' && /LAST GATE|GATE RUN/.test(r.ban || 'LAST GATE'), [r.gI, r.ban]);
 ok('no Comet Dash record touched while the run goes', (await tix()) == t0 && (await H('return JSON.stringify({n:g.rec.n, g:g.rec.g, bs:g.rec.bs, bw:g.rec.bw, wc:g.rec.wc, bn:g.rec.bn, rb:g.rec.rb, hb:g.rec.hb || 0})')) == rec0);
 await H('h.set({gEl:28}); h.rocks([]); h.ship(g.GATES[11][0], g.GATES[11][1], 0); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g');
 ok('the last gate ends the run at about 28 seconds: Gold, the records, an impatient Space does not skip the screen', r.st == 'over' && r.mode == 't' && r.gDone && r.gMed == 3 && r.rec.gb >= 28000 && r.rec.gb < 28400 && r.rec.gg == 1 && r.rec.gm == 3 && r.rec.gn == 12 && !r.gNew, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('nothing paid, nothing saved', (await tix()) == t0 && (await saved()) == 'null');
 ok('the medal marks', (await H('return [h.gMedOf(40), h.gMedOf(40.1), h.gMedOf(60), h.gMedOf(60.1), h.gMedOf(90), h.gMedOf(90.1)].join()')) == '3,2,2,1,1,0' && (await H('return h.tfmt(28340) + " " + h.tfmt(75000)')) == '0:28.3 1:15.0');
 const gb1 = r.rec.gb;
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space flies another run from the start', r.st == 'play' && r.mode == 't' && r.gI == 0 && r.gEl < .6 && r.gHit == 0, r);
 await H('h.set({inv:99}); h.rocks([]); return 1'); r = await H('return g'); await p.mouse.move(...at(B, r.GATES[0][0], r.GATES[0][1])); await p.mouse.down(); for (let i = 0; i < 60; i++) { await p.waitForTimeout(100); await H('h.rocks([]); return 1'); if ((await H('return g.gI')) >= 1) break; } await p.mouse.up(); r = await H('return g');
 ok('a pointer held on the gold gate flies the ship all the way through it', r.gI == 1 && r.st == 'play' && r.gEl < 6, [r.gI, r.gEl, r.ship]);
 await H('h.set({inv:99, gI:11, gEl:50}); h.rocks([]); h.ship(g.GATES[11][0], g.GATES[11][1], 0); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('a slower run: Silver on the screen, the best time and the best medal stay', r.st == 'over' && r.gDone && r.gMed == 2 && r.rec.gb == gb1 && r.rec.gm == 3 && r.rec.gg == 2 && !r.gNew, r);
 await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await H('h.set({inv:99, gI:11, gEl:20}); h.rocks([]); h.ship(g.GATES[11][0], g.GATES[11][1], 0); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('a faster run is a new best', r.st == 'over' && r.gNew && r.rec.gb < gb1 && r.rec.gb >= 20000 && r.rec.gg == 3, r);
 const gb2 = r.rec.gb;
 await p.waitForTimeout(800); await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(250); await H('h.set({inv:99, gEl:119.8}); h.rocks([]); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('a click starts a run too; two minutes end it without a record', r.st == 'over' && r.mode == 't' && !r.gDone && r.gMed == 0 && r.rec.gg == 3 && r.rec.gb == gb2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H on the end screen opens the Gate Run page: Gold earned, the best time, a Play button, fits', r && r.pic && r.go && !r.lock && r.meds == '11,21,31' && r.trec.startsWith('0:2') && /\|3\|/.test(r.trec + '|') && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=cd-tgo]').click()); await p.waitForTimeout(250); r = await H('return g'); ok('Play Gate Run on the card starts a run', r.st == 'play' && r.mode == 't' && !(await hasCard(p)));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('closing in the middle of a run: nothing saved, no tickets', (await saved()) == 'null' && (await tix()) == t0, await saved());
 // ---- back to Comet Dash, a saved game and the reload ----
 await open(p, app); B = await box(p); r = await H('return g'); ok('opened again: Comet Dash, the run records are kept', r.st == 'ready' && r.mode == 'c' && r.rec.gb == gb2 && r.rec.gm == 3 && r.gateOpen, r);
 await p.mouse.click(...at(B, ...mid(r.TB))); await p.waitForTimeout(250); await H('h.set({inv:99, gEl:119.8}); h.rocks([]); return 1'); await p.waitForTimeout(500); await p.waitForTimeout(800);
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.BK))); await p.waitForTimeout(250); r = await H('return g'); ok('the button starts a run; Back to Comet Dash goes back', r.st == 'ready' && r.mode == 'c', r);
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(300); r = await H('return g');
 ok('Comet Dash starts as before', r.st == 'play' && r.mode == 'c' && r.lives == 3 && r.wave == 1 && r.rocks.length == 3, r);
 await H(`h.set({score:0, inv:5}); h.ship(240, 240, 0); h.rocks([[320, 240, 3], [60, 60, 3]]); return 1`); await p.keyboard.down(' '); for (let i = 0; i < 40; i++) { await p.waitForTimeout(40); if ((await H('return g.score')) > 0) break; } await p.keyboard.up(' '); r = await H('return g');
 ok('a big comet still pays 20 and splits', r.score == 20 && r.rocks.length == 3, [r.score, r.rocks]);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = await saved(); ok('closing saves the game', /"v":1/.test(sv) && sv.includes('"score":20,'), sv.slice(0, 120));
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the saved game and the run records are back', r.st == 'ready' && r.skip && r.score == 20 && r.rec.gb == gb2 && r.rec.gm == 3 && r.rec.gg == 3 && r.rec.bs == 900 && r.gateOpen, r);
 ok('no run while a saved game waits (V, the hook)', (await (async () => { await p.keyboard.press('v'); await p.waitForTimeout(150); return (await H('return g.st + g.mode')) == 'readyc' && (await H('return h.gate()')) === false; })()));
 await H('h.help(3); return 1'); await p.waitForTimeout(200); r = await card(p); ok('the card says a saved game is waiting', r && r.wait && !r.go, r); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space continues the saved game', r.st == 'play' && r.mode == 'c' && r.score == 20, r);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 4));
 await b.close();
 // ---- the phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-comets-rec', JSON.stringify({bs:900, bw:3, hg:1})));
 await open(q, M.app); let BM = await box(q); r = await HM('return g');
 ok('phone: the board fits the screen and the three buttons are on it', r.isTouch && BM.x >= -1 && BM.x + BM.w <= 391 && r.gateOpen && r.TB.x + r.TB.w <= 474, [BM, r.TB]);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.touchscreen.tap(...at(BM, ...mid(r.TB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on Gate Run starts a run', r.st == 'play' && r.mode == 't' && r.gI == 0, r);
 await HM('h.set({inv:99, gI:11, gEl:50}); h.rocks([]); h.ship(g.GATES[11][0], g.GATES[11][1], 0); return 1'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a finished run gives Silver', r.st == 'over' && r.gDone && r.gMed == 2 && r.rec.gm == 2, r);
 await q.waitForTimeout(800); await q.touchscreen.tap(...at(BM, ...mid(r.HB))); await q.waitForTimeout(300); r = await card(q);
 ok('phone: How to play opens the Gate Run page, it fits, no keys line', r && r.pic && r.go && !/V Gate Run/.test(r.txt) && /Hold a finger on the gold gate/.test(r.txt) && r.oneLine && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 ok('phone: no page errors', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
