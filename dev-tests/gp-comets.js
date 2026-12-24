// Games Polish, lap 1: Comet Dash (38z). Drawn sky, comets and ship, safety ring, pops, wave banner, How to play card, records, ship looks, a held Space at game over, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.comets, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('comets')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cd-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cd-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cd-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), rocks:[...c.querySelectorAll('[data-rock]')].map(e => e.dataset.rock).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cd-card]'));
 const FAR = '[60,60,3]';
 // put the ship in the middle facing right with one comet of this size in front of it, hold Space until it breaks
 const shoot = async (HH, q, s) => { await HH(`h.ship(240, 240, 0); h.rocks([[320, 240, ${s}], ${FAR}]); return 1`); const s0 = await HH('return g.score'); await q.keyboard.down(' '); let r; for (let i = 0; i < 40; i++) { await q.waitForTimeout(50); r = await HH('return g'); if (r.score != s0) break; } await q.keyboard.up(' '); r.s0 = s0; return r; };
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain ship', r.st == 'ready' && !r.rec.bs && r.look == 'plain' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, three comets, records, ships, no emoji', r && /How to play/.test(r.txt) && /250 times the wave number/.test(r.txt) && /dotted ring/.test(r.txt) && /start with 3 ships/.test(r.txt) && /other side/.test(r.txt) && r.rocks == '20,50,100' && r.recs == '0|0|0|0|0|0' && r.sks == 'plain1,pine0,tail0,star0,rider0,ice0' && !r.emoji, r);
 ok('the card fits without scrolling and its button is on screen', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 ok('the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.comets)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(200);
 ok('Space on the card closes it and does not start a game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // start
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(300); r = await H('return g');
 ok('a click starts the game: 3 ships, wave 1, 3 big comets, the safety ring is on', r.st == 'play' && r.lives == 3 && r.wave == 1 && r.rocks.length == 3 && r.rocks.every(q => q[2] == 3) && r.inv > 0 && r.score == 0 && r.rec.bw == 1, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // keys
 await H(`h.rocks([${FAR}]); h.ship(240, 240, 0); return 1`);
 await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(250); await p.keyboard.up('ArrowLeft'); r = await H('return g'); ok('Left turns the ship', r.ship.a < -.3, r.ship);
 await H('h.ship(240, 240, 0); return 1'); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(300); r = await H('return g'); await p.keyboard.up('ArrowUp'); ok('Up fires the engine (the flame is on)', r.thrust && r.ship.vx > 20, r.ship);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(120); ok('letting go stops the engine', !(await H('return g.thrust')));
 await H('h.ship(240, 240, 0); return 1'); await p.keyboard.down('Shift'); await p.keyboard.down('W'); await p.waitForTimeout(250); r = await H('return g'); await p.keyboard.up('W'); await p.keyboard.up('Shift'); ok('a capital W (Caps Lock) also fires the engine', r.thrust && r.ship.vx > 15, r.ship);
 await p.waitForTimeout(100); ok('and letting go of it stops', !(await H('return g.thrust')));
 // shooting
 await H('h.set({score:0}); return 1');
 r = await shoot(H, p, 3);
 ok('a big comet: +20, a pop, sparks, it splits in two middle ones, counted', r.score == 20 && r.pops.includes('+20') && r.parts > 0 && r.rocks.filter(q => q[2] == 2).length == 2 && r.brk == 1 && r.rec.n == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 r = await shoot(H, p, 1);
 ok('a small comet: +100, it does not split', r.score == 120 && r.pops.includes('+100') && r.rocks.length == 1 && r.brk == 2, r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(900);
 r = await shoot(H, p, 2);
 ok('Animations off: points and the pop still show, only a few sparks', r.score == 170 && r.pops.includes('+50') && r.parts <= 4 && r.rocks.filter(q => q[2] == 1).length == 2, r);
 await H(`h.rocks([${FAR}]); h.set({inv:0}); h.ship(240, 240, 0); return 1`); await H(`h.rocks([[240, 240, 3], ${FAR}]); return 1`); await p.waitForTimeout(120); r = await H('return g');
 ok('Animations off: a crash costs a ship without a shake', r.lives == 2 && r.lost == 1 && r.shT <= 0 && r.inv > 2, r);
 await p.evaluate(() => { window.Arcade.lowFx = false; }); await H(`h.rocks([${FAR}]); return 1`);
 // a crash
 await H(`h.set({inv:0}); h.ship(300, 300, 1); return 1`); await H(`h.rocks([[300, 300, 3], ${FAR}]); return 1`); await p.waitForTimeout(120); r = await H('return g'); await H(`h.rocks([${FAR}]); return 1`);
 ok('touching a comet costs a ship: back in the middle, safety ring on, a line says how many are left, a shake', r.lives == 1 && r.lost == 2 && Math.abs(r.ship.x - 240) < 2 && Math.abs(r.ship.y - 240) < 2 && r.inv > 2 && r.pops.includes('1 SHIP LEFT') && r.shT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.set({lives:3}); return 1');
 // wave cleared
 const sW = await H('return g.score'); await H('h.rocks([]); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('breaking every comet clears the wave: bonus 250, banner, wave 2 with 4 big comets, counted', r.wave == 2 && r.score == sW + 250 && r.ban == 'WAVE 1 CLEARED  +250' && r.rocks.length == 4 && r.rec.wc == 1 && r.rec.bw == 2 && r.inv > 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(1900);
 // a ship look
 await H('h.set({score:1990}); return 1'); r = await shoot(H, p, 1);
 ok('passing 2,000 as best score earns the Pine Dart, put on at once', r.score == 2090 && r.look == 'pine' && r.newSk == 'Pine Dart' && r.rec.sk == 'pine' && r.rec.bs == 2090 && r.ban == 'NEW SHIP: PINE DART', r);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 // mouse: hold a button where to fly
 await H(`h.rocks([${FAR}]); h.ship(240, 240, 0); return 1`); await p.mouse.move(...at(B, 240, 420)); await p.mouse.down(); await p.waitForTimeout(500); r = await H('return g');
 ok('holding the mouse far away turns the ship toward it, flies and shoots', r.finger && r.ship.a > .8 && r.thrust && r.shots > 0, r);
 await p.mouse.up(); await p.waitForTimeout(150); r = await H('return g'); ok('letting go stops it', !r.finger && !r.thrust, r);
 // save and reload in the middle
 await H(`h.ship(240, 240, 0); h.rocks([[100, 100, 3], [400, 100, 2], [400, 400, 1]]); return 1`); await p.waitForTimeout(100);
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['comets'])`); console.log('   saved snapshot:', String(snap).slice(0, 160));
 ok('the snapshot is still v:1 with ship, comets, score, ships, wave (two counters added)', (() => { try { const o = JSON.parse(snap); return o.v == 1 && o.score == mid.score && o.lives == mid.lives && o.wave == mid.wave && o.rocks.length == 3 && !!o.ship && o.brk == mid.brk && o.lost == mid.lost; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.comets));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (score, ships, wave, comets), the records and the ship look too', r.st == 'ready' && r.resumed && r.score == mid.score && r.lives == mid.lives && r.wave == mid.wave && r.rocks.map(q => q[2]).join() == '3,2,1' && r.look == 'pine' && r.rec.bs == 2090 && r.brk == mid.brk && r.lost == mid.lost, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(300); r = await H('return g'); ok('a click continues the saved game', r.st == 'play' && r.score == mid.score && r.lives == mid.lives && r.wave == mid.wave && r.rocks.length == 3, r);
 // an old save (no counters) loads
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const oldOk = await p.evaluate(`(()=>{ const P = ${app}.P; if (!P.saves || !P.saves.comets) return false; const o = P.saves.comets; delete o.brk; delete o.lost; return true; })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('a save from before this build (no counters) loads unchanged', oldOk && r.resumed && r.score == mid.score && r.lives == mid.lives && r.wave == mid.wave && r.rocks.length == 3 && r.brk == 0 && r.lost == 0, {oldOk, r});
 await p.keyboard.press('Enter'); await p.waitForTimeout(300);
 // the last ship with Space held down: the end screen must stay
 await H(`h.rocks([${FAR}]); h.ship(240, 240, 0); h.set({lives:1, inv:0}); return 1`); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.down(' '); await p.waitForTimeout(100); await H(`h.rocks([[240, 240, 3], ${FAR}]); return 1`); await p.waitForTimeout(200); r = await H('return g'); const endScore = r.score;
 ok('the last ship ends the game: counted, best score kept', r.st == 'over' && r.rec.g == 1 && r.rec.bs >= r.score && r.lives == 0, r);
 await p.waitForTimeout(900); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.waitForTimeout(150);
 ok('Space still held from shooting does not start the next game', (await H('return g.st')) == 'over');
 await p.keyboard.up(' ');
 await H('h.set({overT:.7}); return 1'); await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(60); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('a fresh press starts a new game: score 0, 3 ships, wave 1, records kept', r.st == 'play' && r.score == 0 && r.lives == 3 && r.wave == 1 && r.brk == 0 && r.rec.bs == 2090 && r.rec.bw == 2 && r.look == 'pine', r);
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); const rec1 = await p.evaluate(() => localStorage.getItem('wl-comets-rec')); await p.evaluate(() => localStorage.setItem('wl-comets-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await shoot(H, p, 1);
 ok('an unreadable record file: the game still plays and the file is not overwritten', r.recBad && r.pops.includes('+100') && (await p.evaluate(() => localStorage.getItem('wl-comets-rec'))) == '{broken', r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('still not overwritten after closing', (await p.evaluate(() => localStorage.getItem('wl-comets-rec'))) == '{broken');
 await p.evaluate(s => localStorage.setItem('wl-comets-rec', s), rec1);
 await open(p, app); await resume(p); await p.waitForTimeout(500); r = await H('return g');
 if (r.st != 'ready') { await H(`h.rocks([${FAR}]); h.ship(240,240,0); h.set({lives:1, inv:0}); return 1`); await H(`h.rocks([[240, 240, 3]]); return 1`); await p.waitForTimeout(1100); }
 await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the records and the open ships', r && r.recs.split('|')[0] == '2,090' && r.recs.split('|')[1] == '2' && r.sks == 'plain1,pine1,tail0,star0,rider0,ice0', r);
 await p.evaluate(() => document.querySelector('[data-sk=plain]').click()); await p.waitForTimeout(200); r = await H('return g'); ok('a ship picked in the card is put on and kept', r.look == 'plain' && r.rec.sk == 'plain' && r.rec.bs == 2090, r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.isTouch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, fits', r && r.l >= -1 && r.r <= r.iw + 1 && /Hold a finger/.test(r.txt) && r.sh <= r.ch + 1, r && [r.sh, r.ch, r.l, r.r, r.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.evaluate(() => document.querySelector('[data-gp=cd-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap starts the game and the ship does not fly off', r.st == 'play' && !r.finger && r.lives == 3, r);
 await HM(`h.rocks([[60,60,3]]); h.ship(240, 240, 0); return 1`);
 const fire = (type, x, y) => q.evaluate(([type, x, y]) => { const c = document.querySelector('[data-gp=cd-wrap] canvas'); c.dispatchEvent(new PointerEvent(type, {pointerId:7, pointerType:'touch', isPrimary:true, bubbles:true, clientX:x, clientY:y})); }, [type, ...at(B, x, y)]);
 await fire('pointerdown', 240, 300); await q.waitForTimeout(450); r = await HM('return g');
 ok('phone: a finger held near the ship turns it and shoots, the engine stays off', r.finger && r.ship.a > .8 && !r.thrust && r.shots > 0, r);
 await fire('pointermove', 240, 440); await q.waitForTimeout(350); r = await HM('return g'); ok('phone: sliding the finger far away fires the engine', r.thrust && r.ship.vy > 10, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await fire('pointerup', 240, 440); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: lifting the finger stops it', !r.finger && !r.thrust, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
