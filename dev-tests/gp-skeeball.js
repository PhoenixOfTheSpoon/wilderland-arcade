// Games Polish, lap 1: Carnival Toss (38w). Drawn booth, ring numbers, balls that stay on the board, pops, How to play card, records, ball looks, a held key, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.skee, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('skeeball')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sk-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sk-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), rings:[...c.querySelectorAll('[data-ring]')].map(e => e.dataset.ring).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sk-card]'));
 // roll a ball so that it stops at (x, y) on the board, wait until it has stopped; returns the state a moment after it lands
 const roll = async (q, HH, x, y) => { const sent = await HH(`const a = h.aimFor(${x}, ${y}); return h.roll(a.pw, a.a)`); let r; for (let i = 0; i < 60; i++) { await q.waitForTimeout(80); r = await HH('return g'); if (r.phase != 'roll') break; } r.sent = sent; return r; };
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain ball', r.st == 'ready' && !r.rec.bs && r.look == 'plain' && !r.recBad && !r.marks.length, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, six rings, records, balls, no emoji', r && /Carnival Toss/.test(r.txt) && /higher number counts/.test(r.txt) && /about 85%/.test(r.txt) && /gutter/.test(r.txt) && /9 balls/.test(r.txt) && r.rings == '10,20,30,40,50,100' && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,stripe0,cone0,star0,dot0' && !r.emoji, r);
 ok('the card fits without scrolling and its button is on screen', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 ok('the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.skee)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(200);
 ok('Space on the card closes it and does not start a game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // start
 await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(300); r = await H('return g');
 ok('a click starts the game and does not lock the aim', r.st == 'play' && r.phase == 'aim' && r.balls == 9 && r.score == 0, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const a0 = r.ang; await p.waitForTimeout(300); r = await H('return g'); ok('the arrow swings', r.ang != a0, r);
 // a held key is one press
 await p.keyboard.down(' '); await p.waitForTimeout(80); r = await H('return g'); const ph1 = r.phase; await p.keyboard.down(' '); await p.keyboard.down(' '); await p.waitForTimeout(120); r = await H('return g');
 ok('Space locks the aim; holding it down does not also roll the ball', ph1 == 'power' && r.phase == 'power' && !r.ball && r.balls == 9, {ph1, r}); await p.keyboard.up(' ');
 if (shot) { await p.waitForTimeout(500); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('a second press rolls the ball', r.phase == 'roll' && !!r.ball && r.lastPow >= 0, r);
 for (let i = 0; i < 50; i++) { await p.waitForTimeout(80); if ((await H('return g.phase')) != 'roll') break; } r = await H('return g');
 ok('the ball stops, stays on the board and one ball is used', r.phase == 'aim' && r.balls == 8 && r.marks.length == 1 && r.rolled == 1 && r.pops.length == 1 && r.rec.n == 1, r);
 // rings
 await H('h.set({score:0}); return 1'); const s0 = (await H('return g.score'));
 r = await roll(p, H, 210, 190);
 ok('a ball that stops in the 50 ring: +50, a pop, sparks, the ring lights up, the last power is marked', r.sent && r.score == s0 + 50 && r.pops.includes('+50') && r.parts > 0 && r.flI == 3 && Math.abs(r.lastPow - .647) < .01 && r.marks.some(m => m[2] == 50), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 r = await roll(p, H, 90, 120);
 ok('a corner 100: +100, counted in this game and in the records', r.score == s0 + 150 && r.pops.includes('+100') && r.hund == 1 && r.rec.h == 1 && r.rec.bh == 1 && r.flI == 1, r);
 const strkB = r.strk, gutB = r.gut; r = await roll(p, H, 385, 250);
 ok('a ball outside every ring is a gutter: no points, the streak ends', r.score == s0 + 150 && r.pops.includes('Gutter!') && r.gut == gutB + 1 && r.strk == 0 && strkB >= 2, {r, strkB});
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(900);
 r = await roll(p, H, 210, 120);
 ok('Animations off: points and the pop still show, no sparks and no shake', r.score == s0 + 250 && r.pops.includes('+100') && r.parts == 0 && r.shT <= 0, r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 r = await roll(p, H, 330, 120);
 ok('passing 300 as best score earns the Striped ball, put on at once', r.score == s0 + 350 && r.look == 'stripe' && r.newSk == 'Striped' && r.rec.sk == 'stripe' && r.rec.bs == r.score && r.ban == 'NEW BALL: STRIPED', r);
 if (shot) { await p.waitForTimeout(250); await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); }
 r = await roll(p, H, 210, 300);
 ok('three scoring balls in a row are counted', r.strk == 3 && r.rec.ls >= 3 && r.score == s0 + 380, r);
 let bn = ''; for (let i = 0; i < 20 && bn != '3 IN A ROW'; i++) { await p.waitForTimeout(120); bn = await H('return g.ban'); } ok('the banners take turns (new ball, then 3 in a row)', bn == '3 IN A ROW', bn); await p.waitForTimeout(1900);
 // save and reload in the middle
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['skeeball'])`); console.log('   saved snapshot:', String(snap).slice(0, 160));
 ok('the snapshot is still v:1 with balls and score (stopped balls and counters added)', (() => { try { const o = JSON.parse(snap); return o.v == 1 && o.balls == mid.balls && o.score == mid.score && o.marks.length == mid.marks.length && o.hund == 3; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.skee));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (score, balls, stopped balls), the records and the ball too', r.st == 'ready' && r.resumed && r.score == mid.score && r.balls == mid.balls && r.marks.join('/') == mid.marks.join('/') && r.look == 'stripe' && r.rec.h == 3 && r.hund == 3 && r.gut == mid.gut, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(400); r = await H('return g'); ok('a click continues the saved game', r.st == 'play' && r.phase == 'aim' && r.score == mid.score && r.balls == mid.balls && r.marks.length == mid.marks.length, r);
 // an old save (no stopped balls, no counters) loads
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const oldOk = await p.evaluate(`(()=>{ const P = ${app}.P; if (!P.saves || !P.saves.skeeball) return false; const o = P.saves.skeeball; delete o.marks; delete o.hund; delete o.gut; delete o.rolled; delete o.strk; return true; })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('a save from before this build (only balls and score) loads unchanged', oldOk && r.resumed && r.score == mid.score && r.balls == mid.balls && !r.marks.length && r.hund == 0, {oldOk, r});
 await p.keyboard.press(' '); await p.waitForTimeout(300);
 // last ball, game over, the end screen guard
 await H('h.set({balls:1}); return 1'); await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 r = await roll(p, H, 210, 400); const endScore = r.score;
 ok('the last ball ends the game: counted, best score kept', r.st == 'over' && r.rec.g == 1 && r.rec.bs >= r.score && r.score == mid.score + 20, r);
 await H('h.set({overT:.7}); return 1'); await p.keyboard.press(' '); await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(60); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(500); r = await H('return g'); ok('a click starts a new game: score 0, 9 balls, an empty board, records kept', r.st == 'play' && r.score == 0 && r.balls == 9 && !r.marks.length && r.hund == 0 && r.rec.bs == endScore && r.look == 'stripe', r);
 const rec1 = await p.evaluate(() => localStorage.getItem('wl-skee-rec'));
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-skee-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await roll(p, H, 210, 120);
 ok('an unreadable record file: the game still plays and the file is not overwritten', r.recBad && r.pops.includes('+100') && (await p.evaluate(() => localStorage.getItem('wl-skee-rec'))) == '{broken', r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('still not overwritten after closing', (await p.evaluate(() => localStorage.getItem('wl-skee-rec'))) == '{broken');
 await p.evaluate(v => localStorage.setItem('wl-skee-rec', v), rec1);
 await open(p, app); await resume(p); await p.waitForTimeout(500); await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the records and the open balls', r && /^380|^\d/.test(r.recs) && r.recs.split(',')[0] == String(endScore) && r.sks == 'plain1,stripe1,cone0,star0,dot0', r);
 await p.evaluate(() => document.querySelector('[data-sk=plain]').click()); await p.waitForTimeout(200); r = await H('return g'); ok('a ball picked in the card is put on and kept', r.look == 'plain' && r.rec.sk == 'plain' && r.rec.bs == endScore, r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of taps, fits', r && r.l >= -1 && r.r <= r.iw + 1 && /Tap to lock it/.test(r.txt) && /Tap again to roll/.test(r.txt) && r.sh <= r.ch + 1, r && [r.sh, r.ch, r.l, r.r, r.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.evaluate(() => document.querySelector('[data-gp=sk-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap starts the game', r.st == 'play' && r.phase == 'aim', r);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap locks the aim', r.phase == 'power', r);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a second tap rolls', r.phase == 'roll' && !!r.ball, r);
 for (let i = 0; i < 50; i++) { await q.waitForTimeout(80); if ((await HM('return g.phase')) != 'roll') break; } r = await HM('return g'); ok('phone: the ball stops and is counted', r.phase == 'aim' && r.balls == 8 && r.marks.length == 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
