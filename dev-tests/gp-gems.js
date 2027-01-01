// Games Polish, lap 1: Gem Match (39i). Drawn gems and tray, keys, drag, swap feel, hint, How to play card, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.gems, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('gems')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=gm-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const cell = (B, x, y) => at(B, 24 + x*54 + 27, 70 + y*54 + 27);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=gm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=gm-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent) || /[^\x00-\x7F]/.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), sp:c.querySelectorAll('[data-gp=gm-sp] canvas').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=gm-card]'));
 const settle = async (q, HH) => { for (let i=0;i<40;i++) { await q.waitForTimeout(150); if ((await HH('return g.anim')) <= 0) break; } await q.waitForTimeout(80); };
 // a board with no three in a row anywhere: k = (x + 2y) % 5
 const base = () => [...Array(8)].map((_, y) => [...Array(8)].map((_, x) => (x + 2*y) % 5));
 const three = () => { const m = base(); m[7][1] = 4; return m; };                 // swapping (2,6) with (2,7) lines up three 4s in the bottom row
 const four = () => { const m = three(); m[7][3] = 4; return m; };                // the same swap lines up four
 const setB = (HH, m, extra) => HH('h.set(' + JSON.stringify(Object.assign({k:m, target:1e9}, extra || {})) + '); return 1');
 // the block itself has no symbol characters or emoji
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('gems'"), src.indexOf("A.register('maze'") - 300);
 ok('no emoji or symbol characters in the Gem Match code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain gems', r.st == 'ready' && !r.rec.bs && r.skin == 'plain' && !r.recBad && !r.skip, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, three special pictures, records, looks, no emoji', r && /How to play/.test(r.txt) && /lines up 3 or more/.test(r.txt) && /rainbow ring/.test(r.txt) && /arrows or W A S D/.test(r.txt) && r.sp == 3 && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,frost0,carved0,gold0,facet0,crown0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'gems', r);
 // start by key
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('Space starts a game: 30 moves, a full tray with no three in a row', r.st == 'play' && r.moves == 30 && r.score == 0 && r.hits == 0 && r.k.every(q => q.every(v => v >= 0 && v < 5)), r);
 await H('h.help(); return 1'); ok('the card cannot open during a game', !(await hasCard(p)));
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a swap by two clicks
 await setB(H, three()); ok('the test board starts with nothing lined up', (await H('return g.hits')) == 0);
 await p.mouse.click(...cell(B, 2, 6)); r = await H('return g'); ok('a click picks a gem up', r.sel && r.sel.join() == '2,6' && r.moves == 30, r.sel);
 await p.mouse.click(...cell(B, 2, 7)); r = await H('return g');
 ok('a click on the gem below swaps them: a move is used and the gems slide first', r.moves == 29 && r.run.sw == 1 && r.off && r.anim > 0 && !r.sel, {m:r.moves, off:r.off, anim:r.anim});
 await settle(p, H); r = await H('return g');
 ok('three in a row clear and score, with a "+points" pop and sparks', r.score >= 60 && r.rec.gm >= 3 && r.rec.bs == r.score && r.run.bc >= 1 && r.st == 'play', {s:r.score, rec:r.rec, t:r.txts});
 // a swap that lines nothing up
 await setB(H, base()); const m0 = (await H('return g.moves'));
 await p.mouse.click(...cell(B, 0, 0)); await p.mouse.click(...cell(B, 1, 0)); r = await H('return g');
 ok('a swap that lines nothing up costs no move and the two gems shake back', r.moves == m0 && r.bad && r.k[0][0] == 0 && r.k[0][1] == 1, {m:r.moves, bad:r.bad});
 await p.waitForTimeout(350);
 // drag
 await setB(H, three()); let [cx, cy] = cell(B, 2, 6); await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 2, cy + 14*B.k, {steps:2}); r = await H('return g');
 ok('a short drag does not swap yet', r.moves == m0 && r.sel && r.sel.join() == '2,6', r.moves);
 await p.mouse.move(cx + 3, cy + 30*B.k, {steps:3}); r = await H('return g'); await p.mouse.up();
 ok('dragging a gem toward the one below swaps them', r.moves == m0 - 1 && r.run.sw == 2, {m:r.moves, sw:r.run.sw});
 await settle(p, H);
 // keys
 await setB(H, three()); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowRight'); r = await H('return g'); for (let i = r.cur[0]; i > 2; i--) await p.keyboard.press('ArrowLeft'); for (let i = r.cur[0]; i < 2; i++) await p.keyboard.press('d'); r = await H('return g'); for (let i = r.cur[1]; i < 6; i++) await p.keyboard.press('ArrowDown'); for (let i = r.cur[1]; i > 6; i--) await p.keyboard.press('w');
 r = await H('return g'); ok('arrows and W A S D move the frame', r.cur.join() == '2,6' && r.kbd && !r.sel, r.cur);
 await p.keyboard.press('A'); r = await H('return g.cur'); await p.keyboard.press('D'); ok('capital letters work too (Caps Lock)', r.join() == '1,6' && (await H('return g.cur')).join() == '2,6', r);
 await p.keyboard.down(' '); for (let i = 0; i < 3; i++) await p.keyboard.down(' '); await p.keyboard.up(' '); r = await H('return g');
 ok('a held Space picks the gem up once (it does not flicker)', r.sel && r.sel.join() == '2,6', r.sel);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const m1 = r.moves; await p.keyboard.press('ArrowDown'); r = await H('return g'); ok('an arrow then swaps the picked gem that way', r.moves == m1 - 1 && r.cur.join() == '2,7' && !r.sel, {m:r.moves, cur:r.cur});
 await settle(p, H);
 // four in a row: a striped gem
 await setB(H, four()); await H('h.swap([2,6],[2,7]); return 1'); await settle(p, H); r = await H('return g');
 ok('four in a row make a striped gem (counted, named)', r.rec.sp >= 1 && r.run.sp >= 1 && r.score > 0, {rec:r.rec, t:r.txts});
 // a striped gem clears its whole row
 { const m = three(), s = m.map(q => q.map(() => 0)); s[6][2] = 1; const s0 = await H('return g.score'); await H('h.set(' + JSON.stringify({k:m, sp:s, target:1e9}) + '); return 1'); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
   await H('h.swap([2,6],[2,7]); return 1'); await settle(p, H); r = await H('return g'); ok('a striped gem in a match clears its whole row (8 gems or more scored)', r.score - s0 >= 160, r.score - s0); }
 // rainbow ring
 { const m = base(), s = m.map(q => q.map(() => 0)); s[0][0] = 3; const n1 = m.flat().filter(v => v == 1).length; const s0 = await H('return g.score'), mv = await H('return g.moves'); await H('h.set(' + JSON.stringify({k:m, sp:s, target:1e9}) + '); return 1'); await p.waitForTimeout(120); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
   await p.mouse.click(...cell(B, 0, 0)); await p.mouse.click(...cell(B, 1, 0)); r = await H('return g');
   ok('swapping a rainbow ring clears every gem of that kind: 40 each, a move, a pop, a shake', r.score - s0 >= (n1 + 1)*40 && r.moves == mv - 1 && r.txts.some(t => /^RAINBOW! \+/.test(t)) && r.shT > 0, {d:r.score - s0, n1, t:r.txts}); await settle(p, H); }
 // level up
 await setB(H, three(), {score:2490, target:2500, moves:10}); await H('h.swap([2,6],[2,7]); return 1'); await settle(p, H); await p.waitForTimeout(300); r = await H('return g');
 ok('reaching the level score: level 2, 20 more moves, a banner', r.level == 2 && r.moves == 29 && r.target == 5500 && /LEVEL 2: \+20 MOVES/.test(r.ban + r.banQ.join()) && r.rec.bl == 2, {l:r.level, m:r.moves, ban:r.ban, q:r.banQ});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // a look earned by score
 await setB(H, three(), {score:2990}); await H('h.swap([2,6],[2,7]); return 1'); await settle(p, H); r = await H('return g');
 ok('3,000 points: the Frosted look is earned, put on and written to this device', r.skin == 'frost' && r.rec.sk == 'frost' && r.newSk == 'Frosted' && /NEW LOOK: FROSTED/.test(r.ban + r.banQ.join()) && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-gems-rec'))).bs >= 3000, {skin:r.skin, ban:r.ban, q:r.banQ});
 await p.waitForTimeout(600); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // hint
 await setB(H, three()); await H('h.set({idle:6.9}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('after 7 quiet seconds two gems that can be swapped nod', r.hint && r.hint.length == 2 && Math.abs(r.hint[0][0]-r.hint[1][0]) + Math.abs(r.hint[0][1]-r.hint[1][1]) == 1, r.hint);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('ArrowUp'); ok('any key or click ends the hint', !(await H('return g.hint')));
 // no swap possible: fresh gems
 await H('h.set({k:[...Array(8)].map((_, y) => [...Array(8)].map((_, x) => x + 8*y)), anim:.01}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('a tray with no possible swap is filled fresh and says so', r.k.every(q => q.every(v => v < 6)) && /FRESH GEMS/.test(r.ban + r.banQ.join()) && r.hits == 0, {ban:r.ban, q:r.banQ});
 // Animations off
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(500);
 await setB(H, three()); await H('h.swap([2,6],[2,7]); return 1'); r = await H('return g'); const lf1 = {off:r.off, parts:r.parts}; await settle(p, H); r = await H('return g');
 await setB(H, base()); await H('h.swap([0,0],[1,0]); return 1'); const lf2 = await H('return g');
 ok('with Animations off: no slide, no sparks, no shake, no shake-back; the swap still scores', !lf1.off && r.parts == 0 && r.shT == 0 && !lf2.bad && r.score > 2990, {lf1, parts:r.parts, sh:r.shT, bad:lf2.bad});
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save and reload in the middle
 await setB(H, three(), {score:4321, moves:17, level:2, target:5500}); await p.waitForTimeout(150);
 const snap0 = await H('return h.snap()');
 ok('the snapshot keeps its old fields (v, B, score, moves, level, target) and gains sw, bc, spn, gm', Object.keys(snap0).sort().join() == 'B,bc,gm,level,moves,score,spn,sw,target,v' && snap0.B[7][1].k == 4 && Object.keys(snap0.B[0][0]).sort().join() == 'dy,k,sp', Object.keys(snap0));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.gems));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (tray, score, moves, level), the records and the look too', r.st == 'ready' && r.skip && r.score == 4321 && r.moves == 17 && r.level == 2 && r.target == 5500 && JSON.stringify(r.k) == JSON.stringify(three()) && r.skin == 'frost' && r.rec.bs >= 3000, {st:r.st, skip:r.skip, s:r.score, m:r.moves});
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('a loaded game that has not been continued yet is still saved', !!(await H('const s = h.snap(); return s && s.score == 4321')));
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(250); r = await H('return g');
 ok('ONE click continues the saved game (it used to need two, and the second threw the game away)', r.st == 'play' && r.score == 4321 && r.moves == 17 && JSON.stringify(r.k) == JSON.stringify(three()), {st:r.st, s:r.score});
 await p.keyboard.press('Enter'); await p.mouse.click(...at(B, 240, 30)); await p.waitForTimeout(150); r = await H('return g'); ok('more keys and clicks do not restart it', r.score == 4321 && r.moves == 17, r.score);
 // out of moves: the end screen guard, records
 await setB(H, three(), {moves:1}); await H('h.swap([2,6],[2,7]); return 1'); await settle(p, H); await p.waitForTimeout(250); r = await H('return g');
 ok('the last move ends the game: counted, the end screen waits', r.st == 'over' && r.rec.g == 1 && r.moves == 0 && r.rec.bs >= 4381, {st:r.st, rec:r.rec, overT:r.overT});
 const endScore = r.score;
 await H('h.set({overT:.7}); return 1'); await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(60); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.down(' '); for (let i = 0; i < 3; i++) await p.keyboard.down(' '); await p.keyboard.up(' '); await p.waitForTimeout(150); r = await H('return g');
 ok('Space starts a new game: score 0, 30 moves, the best score stays', r.st == 'play' && r.score == 0 && r.moves == 30 && r.level == 1 && r.rec.bs == endScore && r.run.sw == 0, {st:r.st, s:r.score, m:r.moves});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // pick a look in the card
 await open(p, app); await resume(p); await p.waitForTimeout(500); await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the records and the earned looks', r && r.sks == 'plain1,frost1,carved0,gold0,facet0,crown0' && r.recs.startsWith(endScore.toLocaleString('en-US') + ',2,'), r && [r.sks, r.recs]);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.waitForTimeout(250);   /* 49u: the card ignores presses for its first 0.35 s; this click came right at that edge and failed once in four runs */
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('picking a look puts it on and keeps it', (await H('return g.skin')) == 'plain' && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-gems-rec'))).sk == 'plain' && (await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150);
 const rec1 = await p.evaluate(() => localStorage.getItem('wl-gems-rec'));
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-gems-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); if (r.st != 'play') await p.keyboard.press(' '); await p.waitForTimeout(150); await setB(H, three()); await H('h.swap([2,6],[2,7]); return 1'); await settle(p, H); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.score >= 60 && (await p.evaluate(() => localStorage.getItem('wl-gems-rec'))) == '{broken', {bad:r.recBad, score:r2.score});
 await p.evaluate(v => localStorage.setItem('wl-gems-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an OLD snapshot (cells still falling, no counters) and a phone
 const oldB = three().map(q => q.map(k => ({k, sp:0, dy:0}))); oldB[0][0].dy = 54;
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{gems:{v:1, B:oldB, score:700, moves:12, level:1, target:2500}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.skip && r.score == 700 && r.moves == 12 && JSON.stringify(r.k) == JSON.stringify(three()) && r.run.sw == 0, {st:r.st, skip:r.skip, s:r.score});
 ok('phone: the game fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); r = await card(q);   /* 41q: the card ignores presses for its first 0.35 s */
 ok('phone: the card opens by tap, sits inside the screen, speaks of taps and slides', r && r.l >= -1 && r.r <= r.iw + 1 && /Tap a gem, then a gem beside it\. Or slide/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.evaluate(() => document.querySelector('[data-gp=gm-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: one tap continues the saved game and picks nothing up', r.st == 'play' && r.score == 700 && r.moves == 12 && !r.sel, {st:r.st, sel:r.sel});
 await q.touchscreen.tap(...cell(B, 2, 6)); await q.waitForTimeout(120); await q.touchscreen.tap(...cell(B, 2, 7)); await q.waitForTimeout(100); r = await HM('return g');
 ok('phone: tap a gem, tap the one below: swapped', r.moves == 11 && r.run.sw == 1, {m:r.moves, sw:r.run.sw}); await settle(q, HM);
 // a finger slide (synthetic pointer events)
 await HM('h.set(' + JSON.stringify({k:three(), target:1e9}) + '); return 1');
 await q.evaluate(([x, y, k]) => { const c = document.querySelector('[data-gp=gm-wrap] canvas'), ev = (t, dy) => c.dispatchEvent(new PointerEvent(t, {bubbles:true, pointerId:7, pointerType:'touch', clientX:x, clientY:y + dy})); ev('pointerdown', 0); ev('pointermove', 8*k); ev('pointermove', 20*k); ev('pointermove', 34*k); ev('pointerup', 34*k); }, [...cell(B, 2, 6), B.k]); r = await HM('return g');
 ok('phone: sliding a gem down swaps it', r.moves == 10 && r.run.sw == 2, {m:r.moves, sw:r.run.sw}); await settle(q, HM);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
