// Games Polish, lap 2: Bubble Pop (41i). Pond Puzzles (lock, card, play, stars, stones, fail, next, leaving, no points / tickets / save), the Dewdrops look,
// a saved game that is handed back until it is continued, a save that cannot be read, Caps Lock keys, the launcher kick, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bubble, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('bubble')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bp-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bp-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bp-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, bt:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.tab).join(), pz:[...c.querySelectorAll('[data-pz]')].map(e => e.dataset.open + e.dataset.stars).join(), names:[...c.querySelectorAll('[data-pz]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), classic:!!c.querySelector('[data-gp=bp-classic]'), tot:(c.querySelector('[data-gp=bp-pztot]') || {}).textContent}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bp-card]'));
 const shoot = async (q, HH, r, c, col, ms) => { await HH(`const p = h.cell(${r},${c}); h.set({cur:${col}}); h.aimAt(p.x, p.y); h.fire(); return 1`); await q.waitForTimeout(ms || 1200); };
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['bubble'] || null)`);
 const pbXY = B => at(B, 210, 406);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 // ---- locked ----
 ok('a new player: the puzzles are locked', r.st == 'ready' && !r.pzOn && r.pz == -1, r);
 await p.mouse.click(...pbXY(B)); await p.waitForTimeout(250); r = await H('return g');
 ok('the locked Pond Puzzles button says why and neither opens a card nor starts a game', r.pzNote == 2 && r.st == 'ready' && !(await hasCard(p)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 ok('the hook cannot start a locked puzzle', (await H('return h.pz(0)')) === false && (await H('return g.pz')) == -1);
 // every board is sound: fits the grid, nothing floats, there is something to pop, the star steps make sense
 r = await H('return h.pzInfo()');
 const sound = r.map(P => { const G = P.rows, key = (a, b) => a + ',' + b, nb = (a, q) => (a % 2 ? [[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]] : [[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]]).map(([da, dq]) => [a + da, q + dq]).filter(([x, y]) => x >= 0 && y >= 0 && G[x] && y < G[x].length && G[x][y] != null);
   const seen = new Set(), st = []; G[0].forEach((v, q) => { if (v != null) { seen.add(key(0, q)); st.push([0, q]); } }); while (st.length) { const [a, q] = st.pop(); for (const [x, y] of nb(a, q)) if (!seen.has(key(x, y))) { seen.add(key(x, y)); st.push([x, y]); } }
   let n = 0, col = 0, bad = 0; G.forEach((row, a) => { if (row.length != 13 - (a % 2)) bad++; row.forEach((v, q) => { if (v == null) return; n++; if (v != 9) { col++; if (!(v >= 0 && v <= 5)) bad++; } }); });
   return n == seen.size && !bad && col >= 3 && P.a <= P.b && P.b < P.s && G.length <= 8; });
 ok('ten puzzles, every board fits the grid, hangs from the top and has star steps in order', r.length == 10 && sound.every(Boolean), sound);
 // ---- Caps Lock keys and the launcher kick (classic) ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({aim:-Math.PI/2, cur:0, next:1}); return 1');
 await p.keyboard.press('D'); r = await H('return g'); const capD = Math.abs(r.aim - (-Math.PI/2 + .06)) < .001; await p.keyboard.press('A'); await p.keyboard.press('A'); r = await H('return g'); const capA = Math.abs(r.aim - (-Math.PI/2 - .06)) < .001;
 await p.keyboard.press('X'); r = await H('return g');
 ok('capital A, D and X work (Caps Lock)', capD && capA && r.cur == 1 && r.next == 0, {capD, capA, r});
 await p.keyboard.press(' '); await p.waitForTimeout(30); r = await H('return g'); ok('the launcher kicks back when it shoots (Animations on)', r.kick > 0 && !!r.shot, r); await p.waitForTimeout(1100);
 // ---- unlock at 300 points ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(app+`.P.saves && delete ${app}.P.saves.bubble`).catch(()=>{});
 await p.evaluate(() => localStorage.setItem('wl-bubble-rec', JSON.stringify({bs:300, n:40, g:2})));
 await open(p, app); await resume(p); await p.waitForTimeout(500); B = await box(p); r = await H('return g');
 if (r.st == 'play' || r.skipW) { /* a leftover save from the classic part: finish with it so the puzzles can open */ await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(`(()=>{ const P = ${app}.P; if (P.saves) delete P.saves.bubble; })()`); await open(p, app); await p.waitForTimeout(500); r = await H('return g'); }
 ok('a best score of 300 opens the puzzles', r.pzOn && r.st == 'ready' && !r.skipW, r);
 const t0 = await tix();
 await p.mouse.click(...pbXY(B)); await p.waitForTimeout(300); r = await card(p);
 ok('the Pond Puzzles button opens the puzzle page: two tabs, rules, ten puzzles, only the first open, no emoji', r && r.tabs == 'help,pz,rush,ln,med' && /Pond Puzzles/.test(r.txt) && /Stones/.test(r.txt) && /no points and no tickets/.test(r.txt) && r.pz == '10,00,00,00,00,00,00,00,00,00' && /1\. Two Bunches/.test(r.names) && /Solve 1 first/.test(r.names) && /Stars: 0 of 30/.test(r.tot) && !r.classic && !r.emoji, r);
 ok('the puzzle page fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-pz="1"]', {force:true}); await p.waitForTimeout(200); ok('a locked puzzle cannot be picked', (await H('return g.pz')) == -1 && (await hasCard(p)));
 await p.click('[data-tab=help]'); await p.waitForTimeout(200); r = await card(p);
 ok('the How to play tab still fits and shows five looks (Dewdrops locked)', r && /How to play/.test(r.txt) && r.sks == 'plain1,berry0,marble0,lantern0,dew0,buoy0,shell0' && /All puzzles/.test(r.txt) && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'bubble');
 // ---- play puzzle 1 with real shots ----
 await p.mouse.click(...pbXY(B)); await p.waitForTimeout(250); r = await card(p); ok('the card remembers the tab', r && /Clear every coloured bubble/.test(r.txt));
 await p.click('[data-pz="0"]'); await p.waitForTimeout(400); r = await H('return g'); const rec0 = r.rec;
 ok('picking puzzle 1 starts it: its board, 6 shots, no card, nothing shot', r.st == 'play' && r.pz == 0 && r.pzLeft == 6 && r.rows.join('/') == '..000...111../..22....33../...2....3....' && !r.shot && !(await hasCard(p)) && r.rec.pg == 1 && [0,1,2,3].includes(r.cur), r);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await shoot(p, H, 0, 5, 0); r = await H('return g');
 ok('a pop and a drop in a puzzle: bubbles go, a shot is used, no points, no misses, the classic records stay', r.left == 6 && r.pzLeft == 5 && r.pzUsed == 1 && r.score == 0 && r.shotsToDrop == r.max && (r.rec.n || 0) == (rec0.n || 0) && !r.rec.bp && r.rec.bs == 300 && r.run.join() == '0,0,0' && ![0, 2].includes(r.cur) && ![0, 2].includes(r.next), r);
 await H('h.help(); return 1'); ok('the card cannot open during a puzzle', !(await hasCard(p)));
 await shoot(p, H, 0, 7, 1); r = await H('return g');
 ok('the board is cleared in 2 shots: PUZZLE SOLVED with three stars, written to this device', r.st == 'over' && r.pzWon && r.pzStars == 3 && r.pzUsed == 2 && r.rec.pz[0] == 3 && r.rec.bs == 300 && r.score == 0 && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-bubble-rec'))).pz[0] == 3, r);
 ok('a puzzle pays no tickets', (await tix()) == t0, [t0, await tix()]);
 await p.keyboard.press(' '); await p.waitForTimeout(60); ok('a key in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('Space goes on to puzzle 2 (it is open now)', r.st == 'play' && r.pz == 1 && r.pzLeft == 6 && r.pzUsed == 0 && r.rows[0] == '..9.......9..', r);
 // ---- out of shots ----
 await H('h.set({pzLeft:1}); return 1'); await shoot(p, H, 0, 6, 3); r = await H('return g');
 ok('the last shot pops nothing: OUT OF SHOTS, no stars, nothing lost', r.st == 'over' && !r.pzWon && r.pzLeft == 0 && !r.rec.pz[1] && r.rec.pz[0] == 3, r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 210, 150)); await p.waitForTimeout(400); r = await H('return g');
 ok('a click tries the same puzzle again with all its shots, and does not shoot', r.st == 'play' && r.pz == 1 && r.pzLeft == 6 && !r.shot, r);
 // ---- stones: they stay, and the puzzle is still solved; a slower solve gets fewer stars and never lowers a better result ----
 await H('h.board([[9,null,null,null,null,null,null,null,null,null,null,null,null],[0,0]]); h.set({pzUsed:4, pzLeft:2}); return 1'); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await shoot(p, H, 1, 2, 0); r = await H('return g');
 ok('only a stone is left: solved (stones do not have to go); 5 shots used on puzzle 2 is one star', r.st == 'over' && r.pzWon && r.rows[0][0] == '9' && r.pzUsed == 5 && r.pzStars == 1 && r.rec.pz[1] == 1, r);
 await p.waitForTimeout(800); await H('h.pz(0); h.board([[0,0]]); h.set({pzUsed:4}); return 1'); await shoot(p, H, 0, 2, 0); r = await H('return g');
 ok('a worse result never lowers the stars already earned', r.pzWon && r.pzStars == 1 && r.rec.pz[0] == 3, r);
 // ---- under the rope ----
 await p.waitForTimeout(800); await H('h.pz(0); return 1'); await H('const G = []; for (let i = 0; i < 18; i++) G.push([i % 2 ? 2 : 3]); h.board(G); h.set({pzLeft:5}); return 1'); await shoot(p, H, 0, 6, 1); r = await H('return g');
 ok('bubbles under the rope end a puzzle too', r.st == 'over' && !r.pzWon && r.pzLeft == 4, r);
 // ---- the end screen: the puzzle page, back to the classic game ----
 await p.waitForTimeout(800); await p.mouse.click(...pbXY(B)); await p.waitForTimeout(300); r = await card(p);
 ok('the puzzle page on the end screen: stars shown, puzzle 3 open, a Classic game button', r && r.pz.startsWith('13,11,10,00') && /Stars: 4 of 30/.test(r.tot) && /Solved: 2 of 10/.test(r.tot) && r.classic && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=bp-classic]'); await p.waitForTimeout(300); r = await H('return g');
 ok('Classic game: back on the start screen with a fresh classic board', r.pz == -1 && r.st == 'ready' && r.left == 75 && r.score == 0 && !(await hasCard(p)), r);
 // ---- leaving in the middle of a puzzle saves nothing ----
 await H('h.pz(2); return 1'); await p.waitForTimeout(200); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 ok('a puzzle is never saved', (await saved()) == 'null', await saved());
 // ---- the classic game is as it was, and a saved game is handed back until it is continued ----
 await open(p, app); await p.waitForTimeout(300); await p.keyboard.press(' '); await p.waitForTimeout(300);
 await H('h.board([[0,0,null,null,null,null,null,null,null,null,2],[3],[4]]); h.set({score:0, shots:g.max}); return 1'); await shoot(p, H, 0, 2, 0); r = await H('return g');
 ok('classic after the puzzles: 3 pop and 2 fall for 80 points, the records count again', r.pz == -1 && r.score == 80 && r.left == 1 && r.txts.includes('+30') && r.txts.includes('DROP +50') && r.rec.n == 45 && r.rec.bp == 3 && r.rec.bf == 2, r);
 const mid = r; await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const S1 = await saved();
 ok('the classic snapshot is still v:1 with the old fields', (() => { try { const o = JSON.parse(S1); return o.v == 1 && ['grid','drop','score','shotsToDrop','cur','next','rp','rf','rc'].every(k => k in o) && o.score == 80; } catch(e) { return false; } })(), S1);
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('the saved game is offered', r.st == 'ready' && r.resumed && r.skipW && r.score == 80 && r.rows.join('/') == mid.rows.join('/'), r);
 await p.mouse.click(...pbXY(B)); await p.waitForTimeout(250); r = await H('return g');
 ok('with a saved game waiting the puzzles ask you to finish it first', r.pzNote == 1 && r.pz == -1 && r.st == 'ready' && !(await hasCard(p)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const S2 = await saved();
 ok('THE BUG: a saved game that was loaded and closed again without playing is still saved, unchanged', S2 == S1 && S1 != 'null', {S1, S2});
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload: the saved game, the stars and the records are all there', r.st == 'ready' && r.resumed && r.score == 80 && r.rows.join('/') == mid.rows.join('/') && r.rec.pz[0] == 3 && r.rec.pz[1] == 1 && r.rec.bs == 300 && r.pzOn, r);
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('Space continues it without shooting', r.st == 'play' && !r.shot && r.score == 80 && r.left == mid.left && !r.skipW, r);
 // ---- a save that cannot be read ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const BAD = '{"v":1,"grid":"oops","drop":0,"score":"lots","shotsToDrop":null,"cur":77,"next":0}';
 await p.evaluate(`(()=>{ const P = ${app}.P; P.saves = P.saves || {}; P.saves.bubble = JSON.parse(${JSON.stringify(BAD)}); })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('a save that cannot be read is refused whole: a clean start screen, a full board, score 0', r.st == 'ready' && !r.resumed && r.hasBad && !r.skipW && r.left == 75 && r.score == 0, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('... and it is handed back untouched', (await saved()) == BAD, await saved());
 await open(p, app); await resume(p); await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); const playing = r.st == 'play' && !r.hasBad;
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); r = await saved();
 ok('... until a new classic game is being played, which is then saved as usual', playing && (() => { try { const o = JSON.parse(r); return Array.isArray(o.grid) && o.score == 0 && o.v == 1; } catch(e) { return false; } })(), r);
 await p.evaluate(`(()=>{ const P = ${app}.P; if (P.saves) delete P.saves.bubble; })()`);
 // ---- all ten solved: the Dewdrops look ----
 await p.evaluate(() => localStorage.setItem('wl-bubble-rec', JSON.stringify({bs:300, pz:[3,3,2,1,3,3,3,3,3,0]})));
 await open(p, app); await p.waitForTimeout(500); B = await box(p);
 await H('h.pz(9); return 1'); await p.waitForTimeout(2200); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await H('h.board([[0,0]]); return 1'); await shoot(p, H, 0, 2, 0); r = await H('return g');
 ok('solving the tenth puzzle earns the Dewdrops look and puts it on', r.pzWon && r.skin == 'dew' && r.newSk == 'Dewdrops' && r.rec.sk == 'dew' && r.rec.pz[9] == 3, r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(350); r = await card(p);
 ok('after the last puzzle Space opens the puzzle page instead of a next puzzle', r && /You solved them all/.test(r.txt) && /Solved: 10 of 10/.test(r.tot), r);
 await p.click('[data-tab=help]'); await p.waitForTimeout(200); r = await card(p); ok('Dewdrops is open in the looks and the page still fits', r && r.sks == 'plain1,berry0,marble0,lantern0,dew1,buoy0,shell0' && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('another look can still be picked', (await H('return g.skin')) == 'plain'); await p.click('[data-sk=dew]'); await p.waitForTimeout(200);
 await p.click('[data-gp=bp-ok]'); await p.waitForTimeout(200); await p.mouse.click(...pbXY(B)); await p.waitForTimeout(250); await p.click('[data-gp=bp-classic]'); await p.waitForTimeout(250); await p.keyboard.press(' '); await p.waitForTimeout(700);
 r = await H('return g'); ok('a classic game in the Dewdrops look', r.st == 'play' && r.pz == -1 && r.skin == 'dew' && r.left == 75, r); if (shot) await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 // Animations off: no kick
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.keyboard.press(' '); await p.waitForTimeout(40); if (shot) await p.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)}); await p.evaluate(() => { window.Arcade.lowFx = false; }); await p.waitForTimeout(900);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.bubble));
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-bubble-rec', JSON.stringify({bs:900, pz:[2]})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen and the puzzles are open', r.touch && r.pzOn && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.touchscreen.tap(...pbXY(B)); await q.waitForTimeout(350); r = await card(q);
 ok('phone: a tap on Pond Puzzles opens the page inside the screen, and it fits', r && r.l >= -1 && r.r <= r.iw + 1 && /Pond Puzzles/.test(r.txt) && r.pz.startsWith('12,10,00') && r.sh <= r.ch + 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
 await q.evaluate(() => { const e = document.querySelector('[data-pz="1"]'), r = e.getBoundingClientRect(); window.__pt = [r.left + r.width/2, r.top + r.height/2]; }); const pt2 = await q.evaluate(() => window.__pt);
 await q.touchscreen.tap(pt2[0], pt2[1]); await q.waitForTimeout(500); r = await HM('return g');
 ok('phone: a tap on puzzle 2 starts it and shoots nothing', r.st == 'play' && r.pz == 1 && r.pzLeft == 6 && !r.shot, r);
 const cdp = await M.ctx.newCDPSession(q), tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type == 'touchEnd' ? [] : [{x, y}]});
 let [x1, y1] = at(B, 210, 400), [x2] = at(B, 300, 400); await tp('touchStart', x1, y1); await q.waitForTimeout(60); for (let i = 1; i <= 5; i++) { await tp('touchMove', x1 + (x2 - x1)*i/5, y1); await q.waitForTimeout(30); } await tp('touchEnd'); await q.waitForTimeout(80); r = await HM('return g');
 ok('phone: drag and let go shoots in a puzzle and uses one shot', r.pzLeft == 5 && r.pzUsed == 1, r); await q.waitForTimeout(900);
 if (shot) await q.screenshot({path:shot.replace('.png','-17.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
