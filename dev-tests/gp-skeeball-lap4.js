// Games Polish, lap 4: Carnival Toss (45c). Beat the Bell (lock, card page, the clock, +3 s on a 100, the last rolling ball counts, the bell at zero while aiming,
// rosettes, records, no points / tickets / save), the keys H / L / C / B, Tab walks the card in a ring, four tabs, a reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.skee, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('skeeball')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sk-ok]').getBoundingClientRect(), tb = [0, 1, 2, 3].map(i => c.querySelector('[data-gp=sk-tab'+i+']')).filter(Boolean).map(e => e.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, tabs:tb.length, oneLine:tb.every(t => Math.abs(t.top - tb[0].top) < 2 && t.height < 30) && tb.every(t => t.right <= r.right - 8 && t.left >= r.left + 8),
   ros:[...c.querySelectorAll('[data-ros]')].map(e => e.dataset.ros + e.dataset.won).join(','), trec:[...c.querySelectorAll('[data-trec]')].map(e => e.textContent).join(','), lock:!!c.querySelector('[data-gp=sk-tlock]'), wait:!!c.querySelector('[data-gp=sk-twait]'), go:!!c.querySelector('[data-gp=sk-tgo]'), live:c.querySelectorAll('button[data-live="1"]').length, btns:c.querySelectorAll('button').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sk-card]'));
 const settle = async (q, HH) => { let r; for (let i = 0; i < 70; i++) { await q.waitForTimeout(80); r = await HH('return g'); if (r.phase != 'roll') break; } return r; };
 const rollRing = async (q, HH, pts) => { const sent = await HH(`const a = h.aimRing(${pts}); return a ? h.roll(a.pw, a.a) : 'none'`); const r = await settle(q, HH); r.sent = sent; return r; };
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['skeeball'] || null)`), live = () => p.evaluate(app+'.state.liveScore||0');
 const mid = (B, r) => at(B, r.x + r.w/2, r.y + r.h/2);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 // ---- locked, and the keys on the start screen ----
 ok('a new player: Beat the Bell is locked, its button is the fourth on the start screen, inside the board', r.st == 'ready' && r.mode == 'c' && !r.bellOpen && r.cbShown && r.keys && r.TB.y >= r.CB.y + r.CB.h && r.TB.y + r.TB.h < 590, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...mid(B, r.TB)); await p.waitForTimeout(250); r = await H('return g');
 ok('the locked button says why and starts nothing', r.tbNote && !r.mbNote && !r.cbNote && r.st == 'ready' && r.mode == 'c' && !(await hasCard(p)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 ok('the hook cannot start a locked game', (await H('return h.bell()')) === false && (await H('return g.mode')) == 'c');
 await p.keyboard.press('l'); await p.waitForTimeout(120); r = await H('return g'); ok('L presses the locked Moving Lights button (its note, nothing starts)', r.mbNote && !r.tbNote && r.st == 'ready', r);
 await p.keyboard.press('c'); await p.waitForTimeout(120); r = await H('return g'); ok('C presses the locked Ring Caller button', r.cbNote && !r.mbNote && r.st == 'ready', r);
 await p.keyboard.press('B'); await p.waitForTimeout(120); r = await H('return g'); ok('B (capital too) presses the locked Beat the Bell button', r.tbNote && !r.cbNote && r.st == 'ready', r);
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H opens the card: four tabs on one line, page 1 fits, names its keys', r && r.tabs == 4 && r.oneLine && r.sh <= r.ch + 1 && r.okVis && /Keys\./.test(r.txt) && /higher number counts/.test(r.txt), r && [r.tabs, r.oneLine, r.sh, r.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // Tab walks the open buttons in a ring
 const liveN = r.live; const seen = [];
 for (let i = 0; i < liveN + 1; i++) { await p.keyboard.press('Tab'); seen.push(await H('return g.foc')); }
 ok('Tab walks the card\'s own open buttons in a ring (locked balls are skipped) and comes round again', liveN == 7 && seen[0] == 'sk-tab0*' && seen[liveN] == 'sk-tab0*' && new Set(seen.slice(0, liveN)).size == liveN && seen.every(s => /\*$/.test(s)) && seen.includes('sk-ok*') && seen.includes('sk:plain*') && !seen.includes('sk:stripe*'), [liveN, seen]);
 await p.keyboard.press('Shift+Tab'); ok('Shift+Tab goes back round to Got it', (await H('return g.foc')) == 'sk-ok*', await H('return g.foc'));
 ok('the focus never left the card', await p.evaluate(() => document.querySelector('[data-gp=sk-card]').contains(document.activeElement)));
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); ok('Tab reaches the Beat the Bell tab', (await H('return g.foc')) == 'sk-tab3*', await H('return g.foc'));
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p); const f3 = await H('return g.foc');
 ok('Enter opens its page and the ring stays on the tab', r && f3 == 'sk-tab3*' && (await H('return g.helpPage')) == 3, [f3, r && r.txt.slice(0, 80)]);
 ok('the Beat the Bell page: rules, three rosettes not won, records, says how it opens, fits, no emoji', r && /60 seconds/.test(r.txt) && /3 seconds back/.test(r.txt) && /no tickets/.test(r.txt) && r.ros == 'red0,blue0,gold0' && r.lock && !r.go && r.trec == '0,0,0' && r.tabs == 4 && r.oneLine && r.sh <= r.ch + 1 && r.okVis && !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(r.txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 for (const i of [1, 2]) { await p.evaluate(i => document.querySelector('[data-gp=sk-tab'+i+']').click(), i); await p.waitForTimeout(200); r = await card(p); ok('page '+(i + 1)+' still fits with four tabs', r && r.tabs == 4 && r.oneLine && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.oneLine]); }
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card again, the game stays on its start screen', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // H does nothing during play
 await p.keyboard.press(' '); await p.waitForTimeout(250); await p.keyboard.press('h'); await p.keyboard.press('l'); await p.waitForTimeout(200); r = await H('return g');
 ok('during a game H and L do nothing (B pauses since 46s: gp-skeeball-lap5.js)', r.st == 'play' && r.mode == 'c' && r.phase == 'aim' && !(await hasCard(p)), r);
 await H('h.set({balls:1}); return 1'); r = await rollRing(p, H, 50); await p.waitForTimeout(900); r = await H('return g');
 ok('the normal game ends as before (50 points)', r.st == 'over' && r.score == 50 && r.rec.bs == 50 && !r.bellOpen, r);
 // ---- unlock at a best score of 400 ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(() => localStorage.setItem('wl-skee-rec', JSON.stringify({bs:400, n:30, g:3, h:1, mb:120, kb:5, kg:2, km:1, sk:'stripe'})));
 await open(p, app); B = await box(p); r = await H('return g'); const t1 = await tix(), sv0 = await saved();
 ok('a best score of 400 opens it', r.bellOpen && r.cbShown && r.ros == 'red0,blue0,gold0', r);
 await H('h.help(3); return 1'); await p.waitForTimeout(200); r = await card(p); ok('the page now has a Play button', r && r.go && !r.lock && r.sh <= r.ch + 1, r); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.keyboard.press('b'); await p.waitForTimeout(300); r = await H('return g');
 ok('B starts Beat the Bell: 60 seconds, nothing rolled, the aim is not locked', r.st == 'play' && r.mode == 't' && r.tLeft > 59 && r.tLeft <= 60 && r.tScore == 0 && r.tN == 0 && !r.marks.length && r.phase == 'aim' && r.bans.join().includes('60 SECONDS'), r);
 const c0 = r.tLeft; await p.waitForTimeout(600); r = await H('return g'); ok('the clock runs', r.tLeft < c0 - .4 && r.tLeft > c0 - 1.2, [c0, r.tLeft]);
 await p.mouse.click(...at(B, r.PAUSE_AT.x, r.PAUSE_AT.y)); await p.waitForTimeout(150); r = await H('return g'); const c1 = r.tLeft; await p.waitForTimeout(600); r = await H('return g');
 ok('the pause stops the clock', r.paused && r.tLeft == c1 && r.phase == 'aim', [c1, r.tLeft]);
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space goes on and locks nothing', !r.paused && r.phase == 'aim', r);
 await H('h.set({tLeft:40}); return 1'); r = await rollRing(p, H, 100);
 ok('a 100 scores 100 and puts 3 seconds back on the clock', r.sent === true && r.tScore == 100 && r.tN == 1 && r.tH == 1 && r.tLeft > 40 && r.tLeft < 43 && r.pops.includes('+100') && r.pops.includes('+3 s') && r.shT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.set({tLeft:40}); return 1'); r = await rollRing(p, H, 50); ok('a 50 scores 50 and adds no time', r.tScore == 150 && r.tN == 2 && r.tLeft < 40 && r.tLeft > 36, r);
 r = await H('const a = h.aimFor(60, 300); h.roll(a.pw, a.a); return 1'); r = await settle(p, H); ok('the gutter scores nothing', r.tScore == 150 && r.tN == 3 && r.pops.includes('Gutter!'), r);
 ok('Beat the Bell gives no save', (await H('return h.snapNow()')) === null);
 await H('h.help(3); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 r = await rollRing(p, H, 100); r = await rollRing(p, H, 100);
 ok('350 points: the Red Rosette is won (banner) and pinned on the counter', r.tScore == 350 && r.ros == 'red1,blue0,gold0' && r.tRos == 'Red Rosette' && r.rec.tb == 350, r);
 await H('h.set({tLeft:8.4}); return 1'); await p.waitForTimeout(700); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // a ball that is rolling when the time runs out still counts
 await H('const a = h.aimRing(100); h.roll(a.pw, a.a); h.set({tLeft:.25}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('at zero a rolling ball is allowed to stop first', r.st == 'play' && r.phase == 'roll' && r.tLeft == 0, r);
 r = await settle(p, H); await p.waitForTimeout(150); r = await H('return g');
 ok('it counts (450), adds no time, and then the bell rings: records', r.st == 'over' && r.mode == 't' && r.tScore == 450 && r.tN == 6 && r.tH == 4 && r.tLeft == 0 && r.tNew && r.rec.tb == 450 && r.rec.tg == 1 && r.rec.tn == 6, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('no arcade score, no tickets, no save, the other records untouched', (await live()) == 0 && (await tix()) == t1 && (await saved()) == sv0 && r.rec.bs == 400 && r.rec.n == 30 && r.rec.g == 3 && r.rec.h == 1 && r.rec.mb == 120 && r.rec.kb == 5 && r.rec.km == 1 && r.rec.sk == 'stripe', {l:await live(), t:await tix(), t1, rec:r.rec});
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('the end screen holds for 0.7 s', (await H('return g.st')) == 'over');
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('then Space starts another Beat the Bell game with a full clock', r.st == 'play' && r.mode == 't' && r.tScore == 0 && r.tLeft > 59 && !r.marks.length, r);
 // the bell rings while aiming; a worse game lowers nothing
 r = await rollRing(p, H, 20); await H('h.set({tLeft:.2}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('with no ball rolling the bell rings at zero; a worse game lowers nothing', r.st == 'over' && r.tScore == 20 && !r.tNew && r.rec.tb == 450 && r.rec.tg == 2 && r.rec.tn == 7 && r.ros == 'red1,blue0,gold0', r);
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('H after a Beat the Bell game opens its page: one rosette won, records, fits', r && r.ros == 'red1,blue0,gold0' && r.trec == '450,7,2' && r.go && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if ((await H('return g.foc')) == 'sk-tgo*') break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter on the focused Play button starts a game from the card', !(await hasCard(p)) && r.st == 'play' && r.mode == 't' && r.tN == 0, r);
 await H('h.set({tLeft:.1}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ok('an empty game ends too', r.st == 'over' && r.tScore == 0 && r.rec.tg == 3 && r.rec.tb == 450, r);
 await p.keyboard.press('l'); await p.waitForTimeout(250); r = await H('return g'); ok('L goes back to the rings: the normal start screen with all four buttons', r.mode == 'c' && r.st == 'ready' && r.mbShown && r.cbShown, r);
 // ---- a normal game is saved and survives a reload; Beat the Bell cannot start over it ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await rollRing(p, H, 100);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const sv = await saved(); ok('a normal game is saved with its old fields only', /"score":100/.test(sv) && /"balls":8/.test(sv) && /"v":1/.test(sv) && Object.keys(JSON.parse(sv)).sort().join() == 'balls,gut,hund,marks,rolled,score,strk,v', sv);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the saved game, the records and the rosette are back', r.st == 'ready' && r.skip && r.score == 100 && r.balls == 8 && r.rec.tb == 450 && r.rec.tg == 3 && r.ros == 'red1,blue0,gold0' && r.rec.sk == 'stripe', r);
 await p.keyboard.press('b'); await p.waitForTimeout(200); r = await H('return g'); ok('no Beat the Bell over a waiting saved game (B and the hook)', !r.cbShown && r.mode == 'c' && r.st == 'ready' && (await H('return h.bell()')) === false, r);
 await H('h.help(3); return 1'); await p.waitForTimeout(200); r = await card(p); ok('its page says to finish the saved game first', r && r.wait && !r.go, r); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('opened and closed without playing: the save is unchanged', (await saved()) == sv, await saved());
 await open(p, app); await resume(p); await p.waitForTimeout(900); B = await box(p); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await rollRing(p, H, 100); ok('the saved game plays on', r.score == 200 && r.balls == 7, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an old record without the new fields, and a broken one ----
 { const M = await L.start({ctx:{viewport:{width:1366,height:800}}}); const q = M.p, HM = mk(q);
   await q.evaluate(() => localStorage.setItem('wl-skee-rec', '{broken'));
   await open(q, M.app); r = await HM('return g'); ok('a record that cannot be read is not used and not overwritten', r.recBad && !r.bellOpen && r.st == 'ready', r);
   await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500); ok('it is still there afterwards', (await q.evaluate(() => localStorage.getItem('wl-skee-rec'))) == '{broken');
   ok('no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4)); await M.b.close(); }
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-skee-rec', JSON.stringify({bs:520, mb:120, km:1, kb:5, kg:2, tb:520, tg:4, tn:50})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen, the four buttons are inside it, no key names', r.touch && !r.keys && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1 && r.mbShown && r.cbShown && r.bellOpen && r.ros == 'red1,blue1,gold0', [B, r.ros]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: page 1 fits, four tabs on one line, no Keys line', r && r.tabs == 4 && r.oneLine && r.sh <= r.ch + 1 && !/Keys\./.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1, r && [r.sh, r.ch, r.oneLine, r.l, r.r]);
 await q.evaluate(() => document.querySelector('[data-gp=sk-tab3]').click()); await q.waitForTimeout(250); r = await card(q);
 ok('phone: the Beat the Bell page fits and sits inside the screen', r && r.l >= -1 && r.r <= r.iw + 1 && r.sh <= r.ch + 1 && r.ros == 'red1,blue1,gold0' && r.oneLine && r.go, r && [r.sh, r.ch, r.l, r.r, r.iw, r.ros, r.oneLine]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.evaluate(() => document.querySelector('[data-gp=sk-ok]').click()); await q.waitForTimeout(200); r = await HM('return g');
 await q.touchscreen.tap(...mid(B, r.TB)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap on Beat the Bell starts it and does not lock the aim', r.st == 'play' && r.mode == 't' && r.phase == 'aim' && r.tLeft > 58, r);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: two taps roll a ball', r.phase == 'roll' && !!r.ball, r);
 r = await settle(q, HM); ok('phone: the ball stops and is counted', r.phase == 'aim' && r.tN == 1 && r.marks.length == 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
