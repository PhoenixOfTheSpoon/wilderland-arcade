// Games Polish, lap 2: Lumber Jump (41r). Golden Grove (a second tree with its own records, never the arcade score), golden logs, birds, the Autumn Plaid look,
// the pause button and the pause on blur, the hop, the checked save, the card's two pages and its 0.35 s guard.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.lumber, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], Z = '[0,0,0,0,0,0,0,0,0]';
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('lumber')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=lj-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=lj-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=lj-ok]').getBoundingClientRect(), st = c.querySelector('[data-gp=lj-gstart]'), nn = c.querySelector('[data-gp=lj-gnote]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     open:st ? st.dataset.open : null, stTxt:st ? st.textContent : '', note:nn ? nn.textContent : '', grec:[...c.querySelectorAll('[data-grec]')].map(e => e.textContent).join(), pic:!!c.querySelector('[data-gp=lj-gpic]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=lj-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'] || null)`);
 const recLS = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-lumber-rec') || '{}'));
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('lumber'"));
 ok('no emoji or symbol characters in the Lumber Jump code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('start screen: Lumber Jump, the Golden Grove button is there and locked', r.st == 'ready' && r.mode == 'c' && r.showGB && !r.open, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 ok('locked: Golden Grove cannot be started', (await H('return h.grove()')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, r.GB.x + r.GB.w/2, r.GB.y + r.GB.h/2)); await p.waitForTimeout(120);
 let c = await card(p);
 ok('the locked button opens the Golden Grove page: rules, records, the lock note, no emoji', c && /golden log/.test(c.txt) && /5 points/.test(c.txt) && /gives no tickets/.test(c.txt) && /Locked\. Chop 40 logs/.test(c.note) && c.open == '0' && c.grec == '0,0,0,0' && c.pic && !c.emoji && (await H('return g.helpPage')) == 1, c);
 ok('the Golden Grove page fits without scrolling', c && c.sh <= c.ch + 1 && c.okVis, c);
 ok('opening the page did not start a game', (await H('return g.st')) == 'ready');
 await p.evaluate(() => document.querySelector('[data-gp=lj-ok]').click()); ok('the card ignores presses in its first 0.35 s', await hasCard(p));
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=lj-gstart]', {force:true}); await p.waitForTimeout(150); ok('the locked start button does nothing', (await hasCard(p)) && (await H('return g.mode')) == 'c');
 await p.click('[data-gp=lj-tab0]'); await p.waitForTimeout(150); c = await card(p);
 ok('the How to play tab shows the old page with five looks and the pause line, and it fits', c && /switch sides in time/.test(c.txt) && /pauses the game/.test(c.txt) && c.sks == 'plain1,green0,hat0,gold0,fall0,night0,crown0' && /Grove 60/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && (await H('return g.helpPage')) == 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'lumber');
 // Lumber Jump itself: the hop, the pause button, the pause on blur
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.press('ArrowRight'); r = await H('return g');
 ok('a chop from the other side: one log, and the lumberjack hops across', r.score == 1 && r.side == 1 && r.hopT > 0 && r.mode == 'c', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(200); ok('the hop is over at once', (await H('return g.hopT')) == 0);
 await p.keyboard.press('ArrowRight'); r = await H('return g'); ok('a chop from the same side does not hop', r.score == 2 && r.hopT == 0, r);
 ok('the arcade score follows Lumber Jump', (await live()) == 2, await live());
 await p.mouse.click(...at(B, r.PB.x, r.PB.y)); await p.waitForTimeout(80); r = await H('return g');
 ok('the pause button pauses: the PAUSED screen, no chop spent, no Golden Grove button', r.st == 'ready' && r.resumed && r.paused && r.score == 2 && !r.showGB, r);
 ok('a paused game is a save', await H('const s = h.snapNow(); return !!s && s.score === 2 && s.v === 1 && Array.isArray(s.logs) && s.logs.length == 9'));
 ok('paused: Golden Grove cannot be started', (await H('return h.grove()')) === false);
 await p.keyboard.press(' '); await p.waitForTimeout(60); ok('a press in the first 0.35 s does not go on', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g');
 ok('the next press goes on with the same game, no chop', r.st == 'play' && r.score == 2 && !r.resumed && !r.paused, r);
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(60); r = await H('return g');
 ok('the game pauses by itself when the window loses focus', r.st == 'ready' && r.paused && r.score == 2, r);
 await p.waitForTimeout(400); await p.mouse.click(...at(B, 60, 300)); await p.waitForTimeout(80);
 // unlock: 40 logs in one game
 await H(`h.set({logs:${Z}, score:39}); return 1`); await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('40 logs in one game opens Golden Grove', r.score == 40 && r.open && r.rec.bs == 40, r);
 await H('h.set({logs:[0,-1,0,0,0,0,0,0,0], hats:0}); return 1'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(900); r = await H('return g');
 ok('the game ends as before', r.st == 'over' && r.rec.g == 1 && r.showGB, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const t0 = await tix(), l0 = await live(), rec0 = await recLS(p);
 // Golden Grove from the end screen
 await p.mouse.click(...at(B, r.GB.x + r.GB.w/2, r.GB.y + r.GB.h/2)); await p.waitForTimeout(120); r = await H('return g');
 ok('the button on the end screen goes to the Golden Grove start screen', r.mode == 'g' && r.st == 'ready' && !r.resumed && r.gPts == 0 && r.exs.length == 9 && r.logs.length == 9, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('Golden Grove is never the saved game', (await H('return h.snapNow()')) == null);
 await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g'); ok('Space starts a grove game', r.st == 'play' && r.mode == 'g' && r.gPts == 0 && r.score == 0, r);
 ok('a grove game in play is not a save either', (await H('return h.snapNow()')) == null);
 // the tree made by the game itself: bare logs only carry extras, the log above a bird is bare
 const gen = await H(`const bad = []; let kinds = 0, golds = 0, lefts = 0, rights = 0; const A0 = window.Arcade, im = A0.immortal; A0.immortal = true; for (let n = 0; n < 60; n++) { h.set({logs:${Z}, exs:${Z}}); for (let i = 0; i < 8; i++) { const k = new KeyboardEvent('keydown', {key:'ArrowLeft', bubbles:true}); window.dispatchEvent(k); } const q = h.gp(); if (q.st != 'play') { bad.push('ended'); break; } q.exs.forEach((x, i) => { if (x) kinds++; if (x == 1) golds++; if (x == 2) lefts++; if (x == 3) rights++; if (x && q.logs[i]) bad.push('extra on a branch'); if (x >= 2 && i + 1 < 9 && (q.logs[i+1] || q.exs[i+1] >= 2)) bad.push('branch or bird above a bird'); }); if (q.exs.length != 9 || q.logs.length != 9) bad.push('len'); } A0.immortal = im; const q = h.gp(); return {bad, n:q.score, pts:q.gPts, kinds, golds, lefts, rights, gb:q.rec.gb || 0};`);
 ok('the grove tree follows its rules over 480 logs (extras only on bare logs, a bare log above every bird)', gen.bad.length == 0 && gen.n == 480 && gen.pts >= 480 && gen.kinds > 20 && gen.golds > 5 && gen.lefts > 3 && gen.rights > 3 && gen.gb == 0, gen);
 // a plain log, a golden log, a bird from both sides
 await H(`h.set({logs:${Z}, exs:[0,1,2,2,3,0,0,0,0], gPts:0, time:.3, side:-1}); return 1`); await p.waitForTimeout(150);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 const rg0 = await recLS(p);
 await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('a plain log is 1 point', r.gPts == 1, r.gPts);
 await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('a golden log is 3 points and fills the timer', r.gPts == 4 && r.time > .99 && r.gGold == 1 && r.pops.some(t => /GOLDEN LOG \+3/.test(t)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('a bird on your side: 1 point, it flies off', r.gPts == 5 && r.gNest == 0 && r.pops.some(t => /flew off/.test(t)) && r.birds == 1, r);
 await p.keyboard.press('ArrowRight'); r = await H('return g'); ok('a bird on the left chopped from the right: 5 points', r.gPts == 10 && r.gNest == 1 && r.pops.some(t => /BIRD SAFE \+5/.test(t)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('a bird on the right chopped from the left: 5 points', r.gPts == 15 && r.gNest == 2 && r.score >= 5, r);
 ok('the arcade score and the tickets did not move', (await live()) == l0 && (await tix()) == t0, [await live(), l0, await tix(), t0]);
 r = await H('return g.rec'); ok('own records: grove best, golden logs, birds; the Lumber Jump records are untouched', r.gb == 15 && r.gd >= 1 && r.gs >= 2 && r.bs == rec0.bs && r.lg == rec0.lg && r.g == rec0.g, r);
 // pause in the grove is not a save
 await p.mouse.click(...at(B, 390, 62)); await p.waitForTimeout(80); r = await H('return g');
 ok('the pause button works in the grove, and a paused grove game is not a save', r.st == 'ready' && r.paused && r.mode == 'g' && (await H('return h.snapNow()')) == null, r);
 await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(80);
 // the look
 await H(`h.set({logs:${Z}, exs:[2,0,0,0,0,0,0,0,0], gPts:56, side:1}); return 1`); await p.keyboard.press('ArrowRight'); r = await H('return g');
 ok('60 grove points earn the Autumn Plaid look', r.gPts == 61 && r.skin == 'fall' && r.rec.sk == 'fall' && /AUTUMN PLAID/.test(r.ban + r.banQ.join()), r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 // a hard hat and the end
 await H('h.set({logs:[0,-1,0,0,0,0,0,0,0], exs:[0,0,0,0,0,0,0,0,0], hats:1, side:-1}); return 1'); await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('a hard hat saves a bonk in the grove too', r.st == 'play' && r.hats == 0 && r.logs[0] == 0, r);
 await H('h.set({logs:[0,-1,0,0,0,0,0,0,0], exs:[0,0,0,0,0,0,0,0,0], side:-1}); return 1'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g');
 ok('a branch ends the grove game: its own count, no arcade game over', r.st == 'over' && r.mode == 'g' && r.rec.gg == 1 && r.rec.g == rec0.g && r.overT > 0, r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 ok('still no arcade score, tickets or save', (await live()) == l0 && (await tix()) == t0 && (await saved()) == 'null' && (await H('return h.snapNow()')) == null, [await live(), await tix(), await saved()]);
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('Space plays the grove again from zero', r.st == 'play' && r.mode == 'g' && r.gPts == 0, r);
 await H('h.hold(0); h.set({time:.02}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ok('the timer ends a grove game too', r.st == 'over' && r.why == 'The timer ran out' && r.rec.gg == 2, r);
 // back, by the page
 await H('h.help(1); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('in the grove the page offers the way back and shows the grove records', c && c.stTxt == 'Back to Lumber Jump' && c.open == '1' && /^63,/.test(c.grec) && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 await p.click('[data-gp=lj-gstart]'); await p.waitForTimeout(150); r = await H('return g');
 ok('Back to Lumber Jump: the classic start screen', !(await hasCard(p)) && r.mode == 'c' && r.st == 'ready' && r.showGB && r.open, r);
 await H('h.help(1); return 1'); await p.waitForTimeout(450); c = await card(p); ok('unlocked, the page has a Play button', c && c.stTxt == 'Play Golden Grove' && c.open == '1' && /Open/.test(c.note), c);
 await p.click('[data-gp=lj-gstart]'); await p.waitForTimeout(150); ok('Play Golden Grove on the page starts the grove', (await H('return g.mode')) == 'g' && !(await hasCard(p)));
 await p.mouse.click(...at(B, 210, 451)); await p.waitForTimeout(150); ok('the Back button on the screen leads back', (await H('return g.mode')) == 'c');
 // classic after it scores as before
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('Lumber Jump after the grove: one log one point, to the arcade score', r.mode == 'c' && r.score == 1 && (await live()) == 1 && r.exs.every(x => !x), r);
 // Animations off
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(600); await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.press('ArrowRight'); r = await H('return g');
 ok('with Animations off there is no hop', r.score == 2 && r.hopT == 0 && r.parts == 0, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save, reload, a waiting game blocks the grove
 await H('h.set({logs:[0,0,1,0,-1,0,0,1,0], score:12, hats:1, time:.8, side:1}); return 1'); await p.waitForTimeout(100);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await saved(); ok('the snapshot has the same fields as before', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'hats,logs,score,side,sv,time,v'; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the game waits (score, tree, hat), the grove records and the look are kept', r.st == 'ready' && r.resumed && r.score == 12 && r.hats == 1 && r.logs.join() == '0,0,1,0,-1,0,0,1,0' && r.rec.gb == 63 && r.skin == 'fall' && !r.showGB, r);
 ok('no Golden Grove over a waiting game', (await H('return h.grove()')) === false && (await H('return g.mode')) == 'c');
 await H('h.help(1); return 1'); await p.waitForTimeout(450); c = await card(p); ok('the page says to finish the waiting game first', c && /waiting game first/.test(c.note) && c.open == '0', c); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('closing keeps the waiting game', (() => { try { return JSON.parse(snap).score == 12; } catch(e) { return false; } })() && JSON.parse(await saved()).score == 12);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a save that fails the check is handed back as it was and replaced only by a new game
 for (const [nm, bad] of [['a wild score', {v:1, logs:[0,0,0,1,0,-1,0,0,1], score:'lots', time:.8, side:1, hats:0, keep:'me'}], ['a broken tree', {v:1, logs:[0,5,0], score:3, time:.5, side:1, hats:0, keep:'me'}], ['another version', {v:7, tree:'x', keep:'me'}]]) {
   const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{lumber:bad}}}); const x = X.p, HX = mk(x);
   await open(x, X.app); await resume(x); await x.waitForTimeout(800); let q = await HX('return g');
   ok(nm + ': not played, a fresh start screen, kept aside', q.st == 'ready' && !q.resumed && q.bad && q.score == 0, q);
   ok(nm + ': handed back exactly as it was', JSON.stringify(await HX('return h.snapNow()')) == JSON.stringify(bad));
   await x.evaluate(X.app+'.closeAll()'); await x.waitForTimeout(700);
   ok(nm + ': still in the save file after closing', (await x.evaluate(`JSON.stringify((${X.app}.P.saves||{})['lumber'] || null)`)) == JSON.stringify(bad));
   await open(x, X.app); await resume(x); await x.waitForTimeout(800); await HX('h.hold(1); return 1'); await x.keyboard.press(' '); await x.waitForTimeout(150); q = await HX('return g');
   ok(nm + ': a new game replaces it', q.st == 'play' && !q.bad && (await HX('return h.snapNow().v')) === 1, q);
   await X.b.close(); }
 // an OLD snapshot (no sv) and a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{lumber:{v:1, logs:[0,0,0,1,0,-1,0,0,1], score:7, time:.8, side:1, hats:0}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: an old snapshot loads unchanged', r.st == 'ready' && r.resumed && r.score == 7 && r.logs.join() == '0,0,0,1,0,-1,0,0,1' && r.side == 1 && Math.abs(r.time - .8) < .001, r);
 await HM('h.hold(1); return 1'); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap on the pause button pauses', r.st == 'ready' && r.paused && r.score == 7, r);
 await q.waitForTimeout(400); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(150);
 await HM('h.set({rec:{bs:45}, logs:[0,-1,0,0,0,0,0,0,0], hats:0, side:-1}); return 1'); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(1000); r = await HM('return g');
 ok('phone: the game is over and the grove button shows', r.st == 'over' && r.showGB && r.open, r);
 await q.touchscreen.tap(...at(B, r.GB.x + r.GB.w/2, r.GB.y + r.GB.h/2)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap on the button goes to Golden Grove', r.mode == 'g' && r.st == 'ready', r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(100); await q.touchscreen.tap(...at(B, 105, 12)); await q.waitForTimeout(450);
 c = await card(q); ok('phone: the card opens, and a second tap right away does not switch its page', c && c.l >= -1 && c.r <= c.iw + 1 && (await HM('return g.helpPage')) == 0, c);
 await q.tap('[data-gp=lj-tab1]'); await q.waitForTimeout(250); c = await card(q); ok('phone: the Golden Grove page fits the screen', c && c.l >= -1 && c.r <= c.iw + 1 && /Back to Lumber Jump/.test(c.stTxt) && (await HM('return g.helpPage')) == 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.evaluate(() => document.querySelector('[data-gp=lj-ok]').click()); await q.waitForTimeout(450); await q.evaluate(() => { const e = document.querySelector('[data-gp=lj-ok]'); e && e.click(); }); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(200); await HM(`h.set({logs:${Z}, exs:[3,0,0,0,0,0,0,0,0], side:1}); return 1`); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(150); r = await HM('return g');
 ok('phone: a tap on the left half saves the bird on the right: 5 points', r.mode == 'g' && r.gPts == 5 && r.side == -1, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
