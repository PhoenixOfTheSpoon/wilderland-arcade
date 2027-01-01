// Games Polish, lap 6: Comet Dash (49l). Buttons on the sky for touch (turn left, turn right, engine, fire): off on a computer until switched on, on by default on a phone,
// each button by mouse, by finger and two fingers at once, a slide from one button to the other, a finger on the sky still flies the ship, the keys still work,
// the switch on the start, pause and end screens, the record file only gains `cb`, the help line, the saved game and the reload, the three side games.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.comets, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('comets')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cd-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cd-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=cd-ok]').getBoundingClientRect(), pl = c.querySelector('[data-gp=cd-padline]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), pad:pl ? pl.textContent : ''}; });
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['comets'] || null)`), ls = q => q.evaluate(() => localStorage.getItem('wl-comets-rec'));
 const OLD = JSON.stringify({bs:2500, bw:4, n:40, bn:12, g:5, wc:4, sk:'plain', rb:700, rg:3, rc:5, hg:2, hb:4, hn:6, hm:1, gg:1, gb:55000, gn:12, gm:2, ss:0});
 const btn = (r, k) => r.PADB.find(e => e.k == k);
 await p.evaluate(s => localStorage.setItem('wl-comets-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g');
 // ---- a computer: nothing new until it is switched on ----
 ok('a record file from before this build loads as it is and is not rewritten', JSON.stringify(r.rec) == OLD && (await ls(p)) == OLD, r.rec);
 ok('on a computer with a mouse the buttons are off and the switch is not shown', !r.padOn && !r.cbShown && !r.isTouch && !r.coarse && r.PADB.length == 4, [r.padOn, r.cbShown, r.isTouch]);
 await p.keyboard.press('h'); await p.waitForTimeout(250); let cd = await card(p); ok('the card has no Buttons line there and page one fits as before', cd && !cd.pad && cd.sh <= cd.ch + 1 && cd.okVis, cd); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('a click where the switch would be just starts the game, as before', r.st == 'play' && !r.padOn && (await ls(p)) == OLD, [r.st, r.padOn]);
 await H(`h.set({inv:99}); h.rocks([[60, 60, 3]]); h.ship(240, 240, 0); return 1`);
 { const f = btn(r, 'f'); await p.mouse.move(...at(B, f.x, f.y)); await p.mouse.down(); await p.waitForTimeout(250); r = await H('return g'); await p.mouse.up();
   ok('with the buttons off the mouse held there flies the ship to it, as before', r.pad == '' && r.finger && Math.abs(r.finger.x - f.x) < 2, [r.pad, r.finger]); }
 // ---- switched on ----
 await p.waitForTimeout(100); await H('h.pad(true); return 1'); r = await H('return g');
 ok('switching on writes cb 1 and nothing else', r.padOn && r.cbShown && r.rec.cb === 1 && JSON.stringify({...JSON.parse(await ls(p)), cb:undefined}) == OLD, await ls(p));
 const hold = async (k, ms, x, y) => { const e = k ? btn(r, k) : {x, y}; await H(`h.ship(240, 240, 0); return 1`); await p.mouse.move(...at(B, e.x, e.y)); await p.mouse.down(); await p.waitForTimeout(ms || 300); const v = await H('return g'); await p.mouse.up(); await p.waitForTimeout(60); return v; };
 let v = await hold('l'); ok('turn left: the ship turns left, no finger on the sky, no engine, no shot', v.pad == 'l' && v.ship.a < -.5 && !v.finger && !v.thrust && v.shots == 0 && Math.abs(v.ship.x - 240) < 1, [v.pad, v.ship, v.shots]);
 v = await hold('r'); ok('turn right: the ship turns right', v.pad == 'r' && v.ship.a > .5 && !v.finger && !v.thrust && v.shots == 0, [v.pad, v.ship]);
 v = await hold('t'); ok('engine: the ship speeds up along its nose and does not turn or shoot', v.pad == 't' && v.thrust && v.ship.vx > 30 && Math.abs(v.ship.a) < .001 && v.shots == 0, [v.pad, v.ship, v.shots]);
 v = await hold('f'); ok('fire: shots fly, the ship stays where it is', v.pad == 'f' && v.shots >= 1 && !v.thrust && Math.abs(v.ship.a) < .001 && Math.abs(v.ship.x - 240) < 1, [v.pad, v.shots, v.ship]);
 { const t = btn(r, 't'), f = btn(r, 'f'); v = await hold('', 300, (t.x + f.x)/2, t.y); ok('between engine and fire one press does both', v.pad == 'tf' && v.thrust && v.shots >= 1, [v.pad, v.shots]); }
 r = await H('return g'); ok('after letting go nothing is pressed', r.pad == '' && !r.finger, r.pad);
 if (shot) { const f = btn(r, 'f'); await H(`h.ship(240, 240, -1.2); return 1`); await p.mouse.move(...at(B, f.x, f.y)); await p.mouse.down(); await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)}); await p.mouse.up(); }
 // a slide from left to right, then off the buttons
 { const l = btn(r, 'l'), rt = btn(r, 'r'); await H(`h.ship(240, 240, 0); return 1`); await p.mouse.move(...at(B, l.x, l.y)); await p.mouse.down(); await p.waitForTimeout(80); const a = (await H('return g')).pad; await p.mouse.move(...at(B, rt.x + 6, rt.y), {steps:4}); await p.waitForTimeout(80); const c2 = (await H('return g')).pad;
   await p.mouse.move(...at(B, 240, 200), {steps:4}); await p.waitForTimeout(120); const d = await H('return g'); await p.mouse.up(); await p.waitForTimeout(60);
   ok('a press that slides from left to right changes button; slid off the buttons it presses nothing and does not fly the ship', a == 'l' && c2 == 'r' && d.pad == '' && !d.finger, [a, c2, d.pad, d.finger]); }
 v = await hold('', 300, 380, 120); ok('with the buttons on, a press on the sky still turns the ship to it and shoots', v.pad == '' && v.finger && v.shots >= 1 && v.ship.a < -.3, [v.finger, v.ship, v.shots]);
 await H(`h.ship(240, 240, 0); return 1`); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(250); v = await H('return g'); await p.keyboard.up('ArrowRight'); ok('the keys still work with the buttons on', v.ship.a > .5, v.ship);
 // the pause button is still its own button
 await p.mouse.click(...at(B, r.PB.x, r.PB.y)); await p.waitForTimeout(150); r = await H('return g'); ok('the pause button beside Fire still pauses', r.paused && r.pad == '', [r.paused, r.pad]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.waitForTimeout(500); await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(150); r = await H('return g');
 ok('the switch on the pause screen turns them off, the game stays paused, cb 0 is written', r.paused && !r.padOn && r.cbShown === false && JSON.parse(await ls(p)).cb === 0, [r.paused, r.padOn, await ls(p)]);
 await H('h.pad(true); return 1'); await p.waitForTimeout(100);
 await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(150); r = await H('return g'); ok('and off again by the switch (it is shown while they are on)', r.paused && !r.padOn, r.padOn);
 await H('h.pad(true); return 1'); await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(900); r = await H('return g'); ok('a click beside the switch goes on', r.st == 'play' && !r.paused && r.padOn, [r.st, r.paused]);
 // a held button does not survive a pause
 { const f = btn(r, 'f'); await p.mouse.move(...at(B, f.x, f.y)); await p.mouse.down(); await p.waitForTimeout(100); await p.keyboard.press('Enter'); await p.waitForTimeout(100); const d = await H('return g'); await p.mouse.up(); await p.keyboard.press('Enter'); await p.waitForTimeout(900); const e2 = await H('return g');
   ok('a pause lets go of a held button', d.paused && d.pad == '' && e2.st == 'play' && !e2.paused && e2.pad == '', [d.pad, e2.pad]); }
 // ---- a comet broken with the Fire button pays as always ----
 const t0 = await tix(); await H(`h.set({score:0, inv:99}); h.ship(240, 240, 0); h.rocks([[300, 240, 1], [60, 60, 3]]); return 1`);
 { const f = btn(r, 'f'); await p.mouse.move(...at(B, f.x, f.y)); await p.mouse.down(); for (let i = 0; i < 40; i++) { await p.waitForTimeout(40); if ((await H('return g.score')) > 0) break; } await p.mouse.up(); } r = await H('return g');
 ok('a small comet broken with the Fire button gives 100 points', r.score == 100, r.score);
 // ---- the saved game and the reload ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = await saved(); ok('closing saves the game as before (no new field in it)', /"v":1/.test(sv) && /"score":100/.test(sv) && Object.keys(JSON.parse(sv)).sort().join() == 'brk,inv,lives,lost,rocks,score,ship,shots,v,wave', Object.keys(JSON.parse(sv)).sort().join());
 const before = await ls(p); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, the buttons are still on, the records are as they were', r.skip && r.st == 'ready' && r.score == 100 && r.padOn && r.cbShown && (await ls(p)) == before && JSON.parse(before).cb === 1 && JSON.parse(before).bs == 2500, [r.skip, r.score, r.padOn, before]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(200); r = await H('return g'); ok('the switch on the saved-game screen switches and does not start the game', r.st == 'ready' && r.skip && !r.padOn, [r.st, r.padOn]);
 await H('h.pad(true); return 1');   /* on a computer without a touch screen the switch is only shown while the buttons are on */
 await p.keyboard.press('h'); await p.waitForTimeout(250); cd = await card(p); ok('with the buttons on the card has a Buttons line and page one still fits', cd && /Touch buttons/.test(cd.pad) && cd.sh <= cd.ch + 1 && cd.okVis && !cd.emoji, cd);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('the saved game goes on with its score', r.st == 'play' && r.score == 100 && r.padOn, [r.st, r.score]);
 await H(`h.set({lives:1, inv:0}); h.ship(240, 240, 0); return 1`); await H(`h.rocks([[240, 240, 3], [60, 60, 3]]); return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('the game ends and pays as before', r.st == 'over' && (await tix()) > t0, [r.st, t0]);
 await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await p.waitForTimeout(900);
 await p.mouse.click(...at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await p.waitForTimeout(200); r = await H('return g'); ok('the switch on the end screen switches and does not start a game', r.st == 'over' && !r.padOn, [r.st, r.padOn]);
 await H('h.pad(true); return 1');
 // ---- the side games use the same buttons ----
 for (const [fn, md, nm] of [['rush', 'r', 'Star Shower'], ['hunt', 'g', 'Giant Hunt'], ['gate', 't', 'Gate Run']]) { await H(`h.set({overT:0}); h.back(); h.${fn}(); return 1`); await p.waitForTimeout(200); await H(`h.set({inv:99}); h.rocks([]); return 1`); r = await H('return g');
   const a = await hold('r', 250), t2 = await hold('t', 250), f2 = await hold('f', 250);
   ok(nm + ': turn, engine and fire work', r.mode == md && r.st == 'play' && a.pad == 'r' && a.ship.a > .4 && t2.thrust && t2.ship.vx > 20 && f2.shots >= 1, [r.mode, a.ship, t2.ship, f2.shots]);
   if (shot && md == 't') await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
   await p.keyboard.press('Enter'); await p.waitForTimeout(600); r = await H('return g'); const gv = r.GV, cb = r.CB; ok(nm + ': the switch does not cover Give up on the pause screen', r.paused && cb.y + cb.h < gv.y, [cb, gv]);
   await p.keyboard.press('g'); await p.waitForTimeout(900); }
 // ---- the second Gate Run course, the Moon Loop ----
 const crs = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cd-card]'); if (!c) return null; const k = c.firstChild, e = n => c.querySelector('[data-gp=cd-c' + n + ']'), go = c.querySelector('[data-gp=cd-tgo]'), o = c.querySelector('[data-gp=cd-ok]').getBoundingClientRect(); return {sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, c:c.querySelector('[data-gp=cd-crs]').dataset.c, b:[0, 1].map(n => e(n).dataset.open + e(n).dataset.on + (e(n).dataset.live ? 'L' : '-')).join(), t:[0, 1].map(n => e(n).textContent).join(' | '), go:go ? go.textContent : '', lock:!!c.querySelector('[data-gp=cd-tlock]'), emoji:/\p{Extended_Pictographic}/u.test(k.textContent)}; });
 await p.waitForTimeout(800); await H('h.set({overT:0}); h.back(); return 1'); await p.waitForTimeout(150); r = await H('return g'); const rec0 = JSON.parse(await ls(p));
 ok('the Moon Loop is open after one finished run; the first course is still the picked one', r.st == 'ready' && r.mode == 'c' && r.c2Open && r.gC == 0 && r.GATES2.length == 12 && r.GATES.length == 12 && rec0.gc == null && rec0.gb == 55000, [r.st, r.c2Open, r.gC, rec0]);
 { const far = r.GATES2.every(e => e[0] >= 60 && e[0] <= 420 && e[1] >= 90 && e[1] <= 400 && r.PADB.every(b2 => Math.hypot(e[0] - b2.x, e[1] - b2.y) > b2.r + 12 + 24)); ok('every Moon Loop gate is on the sky and clear of the touch buttons', far, r.GATES2); }
 await H('h.help(3); return 1'); await p.waitForTimeout(250); let cr = await crs(p);
 ok('the Gate Run page has two course buttons, both open, course 1 picked with its best time, and still fits', cr && cr.b == '11L,10L' && cr.c == '0' && /Course 1: Dawn Ring \(best 0:55\.0\)/.test(cr.t) && /Course 2: Moon Loop \(best none yet\)/.test(cr.t) && cr.go == 'Play Gate Run' && cr.sh <= cr.ch + 1 && cr.okVis && !cr.emoji, cr);
 await p.evaluate(() => document.querySelector('[data-gp=cd-c1]').click()); await p.waitForTimeout(250); cr = await crs(p); r = await H('return g');
 ok('a click picks the Moon Loop: the card stays, the pick is written, the button says Play Moon Loop', cr && cr.b == '10L,11L' && cr.go == 'Play Moon Loop' && r.gC == 1 && JSON.parse(await ls(p)).gc === 1 && cr.sh <= cr.ch + 1, [cr, r.gC]);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=cd-tgo]').click()); await p.waitForTimeout(250); r = await H('return g');
 ok('Play starts the Moon Loop with its own gates', r.st == 'play' && r.mode == 't' && r.gC == 1 && JSON.stringify(r.GS) == JSON.stringify(r.GATES2) && /MOON LOOP: 12 GATES/.test([r.ban].concat(r.banQ).join()), [r.st, r.mode, r.ban]);
 await H(`h.set({inv:99}); h.rocks([]); h.ship(${r.GATES[0][0]}, ${r.GATES[0][1]}, 0); return 1`); await p.waitForTimeout(150); r = await H('return g'); ok('the first gate of the other course does not count', r.gI == 0, r.gI);
 await H(`h.ship(${r.GATES2[0][0]}, ${r.GATES2[0][1]}, 0); return 1`); await p.waitForTimeout(150); r = await H('return g'); ok('its own first gate does', r.gI == 1, r.gI);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await H(`h.rocks([]); h.set({gI:11, gEl:50}); h.ship(${r.GATES2[11][0]}, ${r.GATES2[11][1]}, 0); return 1`); await p.waitForTimeout(250); r = await H('return g'); let rc = JSON.parse(await ls(p));
 ok('a finished Moon Loop in about 50 s: silver, its own best, run and medal are written', r.st == 'over' && r.gDone && r.gMed == 2 && rc.g2b >= 50000 && rc.g2b < 51000 && rc.g2g === 1 && rc.g2m === 2, [r.st, r.gMed, rc]);
 ok('and nothing of the first course, the medals or the ships changed', rc.gb == 55000 && rc.gg == 1 && rc.gm == 2 && rc.gn == rec0.gn + 2 && r.md == (await H('return g.md')) && rc.bs == rec0.bs && rc.hm == rec0.hm && !r.c2New, rc);
 await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 const mdB = r.md; await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(250); await H(`h.rocks([]); h.set({gI:11, gEl:80, inv:99}); h.ship(${r.GATES2[11][0]}, ${r.GATES2[11][1]}, 0); return 1`); await p.waitForTimeout(250); r = await H('return g'); rc = JSON.parse(await ls(p));
 ok('Space flies the Moon Loop again; a slower run lowers nothing', r.st == 'over' && r.gC == 1 && r.gMed == 1 && rc.g2b < 51000 && rc.g2g === 2 && rc.g2m === 2 && r.md == mdB, [r.gMed, rc]);
 await p.waitForTimeout(800); await H('h.set({overT:0}); h.back(); return 1'); await p.waitForTimeout(150); await H('h.help(3); return 1'); await p.waitForTimeout(250); cr = await crs(p);
 ok('the page shows the Moon Loop best; course 1 keeps its own', cr && /Dawn Ring \(best 0:55\.0\)/.test(cr.t) && /Moon Loop \(best 0:50\.\d\)/.test(cr.t) && cr.sh <= cr.ch + 1, cr);
 { let seen = []; for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(30); seen.push(await p.evaluate(() => (document.activeElement.dataset || {}).gp || '')); } ok('Tab walks the tabs, the two courses, Play and Got it', seen.join() == 'cd-tab0,cd-tab1,cd-tab2,cd-tab3,cd-tab4,cd-c0,cd-c1,cd-tgo,cd-ok', seen); }
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); cr = await crs(p); r = await H('return g');
 ok('Enter on Course 1 picks it again, the focus stays on it', cr && cr.b == '11L,10L' && r.gC == 0 && r.foc == 'cd-c0' && JSON.parse(await ls(p)).gc === 0, [cr, r.gC, r.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('v'); await p.waitForTimeout(250); r = await H('return g');
 await H(`h.rocks([]); h.set({gI:11, gEl:45, inv:99}); h.ship(${r.GATES[11][0]}, ${r.GATES[11][1]}, 0); return 1`); await p.waitForTimeout(250); r = await H('return g'); rc = JSON.parse(await ls(p));
 ok('the first course still runs and records as before', r.st == 'over' && r.gC == 0 && r.gDone && rc.gb >= 45000 && rc.gb < 46000 && rc.gg == 2 && rc.g2g === 2 && rc.g2b >= 50000, [r.st, rc]);
 await p.waitForTimeout(800); await H('h.set({overT:0}); h.back(); h.course(1); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); await open(p, app); await resume(p); await p.waitForTimeout(500); r = await H('return g');
 ok('closed and opened again: the Moon Loop is still the picked course and the start button names it', r.gC == 1 && r.st == 'ready' && r.padOn, [r.gC, r.st]);
 B = await box(p); if (shot) await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 4));
 await b.close();
 // ---- a phone: on by default, real fingers ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); const BM = await box(q); r = await HM('return g');
 ok('phone: the buttons are on by default, the switch shows, nothing is written yet', r.padOn && r.cbShown && r.coarse && (await ls(q)) == null, [r.padOn, r.coarse, await ls(q)]);
 ok('phone: the sky fits the screen', BM.x >= 0 && BM.x + BM.w <= 391, BM);
 { const sizes = r.PADB.map(e => 2*(e.r + 12)*BM.k); ok('phone: every button is at least 44 px across for a finger', sizes.every(s => s >= 44), sizes); }
 if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
 await q.touchscreen.tap(...at(BM, 240, 300)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap starts the game', r.st == 'play', r.st);
 await HM(`h.set({inv:99}); h.rocks([[60, 60, 3]]); h.ship(240, 240, 0); return 1`);
 const cdp = await q.context().newCDPSession(q);   /* in a touchEnd the listed points are the ones lifted; an empty list lifts all */ const tp = (id, k) => { const e = btn(r, k), [x, y] = at(BM, e.x, e.y); return {x, y, id}; };
 await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[tp(1, 'l')]}); await q.waitForTimeout(150);
 await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[tp(1, 'l'), tp(2, 'f')]}); await q.waitForTimeout(300); v = await HM('return g');
 ok('phone: two fingers, turn left and fire together', v.pad == 'lf' && v.ship.a < -.5 && v.shots >= 1 && !v.finger, [v.pad, v.ship, v.shots, v.finger]);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[tp(1, 'l')]}); await q.waitForTimeout(150); v = await HM('return g'); ok('phone: lifting the first finger keeps the other button down', v.pad == 'f', v.pad);
 await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]}); await q.waitForTimeout(150); v = await HM('return g'); ok('phone: both lifted, nothing pressed', v.pad == '' && !v.finger, v.pad);
 // one finger on a button, one on the sky: lifting the button finger keeps the sky finger
 { const [sx, sy] = at(BM, 380, 120); await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:sx, y:sy, id:3}]}); await q.waitForTimeout(100); await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:sx, y:sy, id:3}, tp(4, 't')]}); await q.waitForTimeout(150); const a = await HM('return g');
   await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[tp(4, 't')]}); await q.waitForTimeout(150); const c2 = await HM('return g'); await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]}); await q.waitForTimeout(150); const d = await HM('return g');
   ok('phone: a finger on the sky and one on a button; lifting the button finger leaves the sky finger flying', a.pad == 't' && !!a.finger && c2.pad == '' && !!c2.finger && !d.finger, [a.pad, a.finger, c2.pad, c2.finger, d.finger]); }
 await q.touchscreen.tap(...at(BM, r.PB.x, r.PB.y)); await q.waitForTimeout(600); r = await HM('return g'); ok('phone: the pause button pauses', r.paused, r.paused);
 await q.touchscreen.tap(...at(BM, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap on the switch turns the buttons off and writes cb 0', r.paused && !r.padOn && r.cbShown && JSON.parse(await ls(q)).cb === 0, [r.padOn, await ls(q)]);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.touchscreen.tap(...at(BM, 240, 150)); await q.waitForTimeout(900); { const f = btn(r, 'f'); await HM(`h.ship(240, 240, 0); return 1`); const [x, y] = at(BM, f.x, f.y); await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x, y, id:5}]}); await q.waitForTimeout(250); v = await HM('return g'); await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]}); await q.waitForTimeout(100);
   ok('phone: with the buttons off a finger there flies the ship as before', v.st == 'play' && v.pad == '' && !!v.finger, [v.st, v.pad, v.finger]); }
 await HM('h.pause(true); return 1'); await q.waitForTimeout(500); await HM('h.help(0); return 1'); // the card cannot open during play: close the game state first
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(800); await open(q, M.app); await resume(q); await q.waitForTimeout(600); r = await HM('return g'); ok('phone: reopened, the choice is kept (off)', !r.padOn && r.cbShown, [r.padOn, r.cbShown]);
 await HM('h.help(0); return 1'); await q.waitForTimeout(300); cd = await card(q); ok('phone: page one of the card has the Buttons line and still fits', cd && /Touch buttons/.test(cd.pad) && cd.sh <= cd.ch + 1 && cd.okVis && !cd.emoji, cd);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 // a first finished run opens the Moon Loop and says so
 const crsM = () => q.evaluate(() => { const c = document.querySelector('[data-gp=cd-card]'); if (!c) return null; const k = c.firstChild, e = n => c.querySelector('[data-gp=cd-c' + n + ']'); return {sh:k.scrollHeight, ch:k.clientHeight, b:[0, 1].map(n => e(n).dataset.open + e(n).dataset.on + (e(n).dataset.live ? 'L' : '-')).join(), t:e(1).textContent}; });
 await q.keyboard.press('Escape'); await q.waitForTimeout(200); await q.keyboard.press(' '); await q.waitForTimeout(300); await HM(`h.set({lives:1, inv:0}); h.ship(240, 240, 0); return 1`); await HM(`h.rocks([[240, 240, 3], [60, 60, 3]]); return 1`); await q.waitForTimeout(500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.waitForTimeout(900);   /* the saved game is finished first */
 await HM('h.set({rec:{hg:1}}); h.help(3); return 1'); await q.waitForTimeout(300); { const c3 = await crsM(); r = await HM('return g'); ok('phone: before the first finished run the Moon Loop is shut and its button is dead; the page fits', c3 && c3.b == '11L,00-' && /finish one run/.test(c3.t) && c3.sh <= c3.ch + 1 && !r.c2Open, c3);
   await q.evaluate(() => document.querySelector('[data-gp=cd-c1]').click()); await q.waitForTimeout(150); ok('phone: a tap on the shut course changes nothing', (await HM('return g.gC')) == 0 && JSON.parse(await ls(q)).gc == null); }
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.keyboard.press('Escape'); await q.waitForTimeout(200); await HM('h.gate(); return 1'); await q.waitForTimeout(200); r = await HM('return g'); await HM(`h.rocks([]); h.set({gI:11, gEl:70, inv:99}); h.ship(${r.GATES[11][0]}, ${r.GATES[11][1]}, 0); return 1`); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: the first finished run opens the Moon Loop and the end screen says so once', r.st == 'over' && r.gDone && r.c2New && r.c2Open && r.gC == 0, [r.st, r.c2New, r.c2Open]);
 await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 ok('phone: no page errors', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
