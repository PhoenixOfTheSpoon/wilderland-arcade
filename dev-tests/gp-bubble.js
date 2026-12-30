// Games Polish, lap 1: Bubble Pop (38u). A press no longer starts AND shoots, drawn pond and bubbles, How to play card, pops and drops, the ceiling, records, bubble looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bubble, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('bubble')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bp-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bp-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bp-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), marks:[...c.querySelectorAll('[data-mark]')].map(e => e.dataset.mark).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bp-card]'));
 // a small board: two reds at the top left with a blue and a purple hanging under them, and one green far away that keeps the board from being cleared
 const SMALL = `h.board([[0,0,null,null,null,null,null,null,null,null,2],[3],[4]]);`;
 const shoot = async (q, HH, r, c, col) => { await HH(`const p = h.cell(${r},${c}); h.set({cur:${col}}); h.aimAt(p.x, p.y); h.fire(); return 1`); await q.waitForTimeout(1100); };
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain bubbles', r.st == 'ready' && !r.rec.bs && r.skin == 'plain' && !r.recBad && r.left == 75, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, six marks, records, looks, no emoji', r && /How to play/.test(r.txt) && /10 points each/.test(r.txt) && /25 points each/.test(r.txt) && /red rope/.test(r.txt) && /1,000 points/.test(r.txt) && r.marks == 'Ring,Star,Leaf,Drop,Gem,Flower' && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,berry0,marble0,lantern0,dew0,buoy0,shell0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=lantern]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'bubble', r);
 // THE BUG: one click used to start the game and shoot the first bubble
 await p.mouse.click(...at(B, 210, 300)); await p.waitForTimeout(900); r = await H('return g');
 ok('the click that starts the game does not also shoot', r.st == 'play' && !r.shot && r.left == 75 && r.score == 0 && r.shotsToDrop == r.max, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 await p.mouse.move(...at(B, 60, 300)); await p.waitForTimeout(100); const a1 = (await H('return g')).aim; await p.mouse.move(...at(B, 360, 300)); await p.waitForTimeout(100); const a2 = (await H('return g')).aim;
 ok('the mouse aims', a1 < -Math.PI/2 && a2 > -Math.PI/2, {a1, a2});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // swap by a click on the lily pad: swaps, does not shoot
 r = await H('h.set({cur:0, next:1}); return 1'); await p.mouse.click(...at(B, 270, 560)); await p.waitForTimeout(250); r = await H('return g');
 ok('a click on the lily pad swaps the two bubbles and does not shoot', r.cur == 1 && r.next == 0 && !r.shot && r.left == 75, r);
 await p.keyboard.press('x'); r = await H('return g'); ok('X swaps them back', r.cur == 0 && r.next == 1, r);
 // a click on the field shoots
 await p.mouse.click(...at(B, 210, 300)); await p.waitForTimeout(60); r = await H('return g'); ok('a click on the field shoots', !!r.shot || r.left != 75 || r.score > 0, r); await p.waitForTimeout(900);
 // pop three and cut two loose
 await H(SMALL + ' h.set({score:0, shots:g.max}); return 1'); await shoot(p, H, 0, 2, 0); r = await H('return g');
 ok('three of a kind pop (10 each) and the two left hanging fall (25 each)', r.score == 80 && r.left == 1 && r.txts.includes('+30') && r.txts.includes('DROP +50') && r.run[0] >= 3 && r.run[1] == 2 && r.rec.bp >= 3 && r.rec.bf == 2 && r.shotsToDrop == r.max, r);
 await H(SMALL + ' return 1'); await H(`const p = h.cell(0,2); h.set({cur:0}); h.aimAt(p.x, p.y); h.fire(); return 1`); await p.waitForTimeout(800); r = await H('return g');
 ok('a pop throws sparks when Animations are on', r.sparks > 0 && r.pops > 0, r); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); await p.waitForTimeout(800);
 // a miss, then the ceiling
 await H(SMALL + ' h.set({shots:2}); return 1'); await shoot(p, H, 0, 6, 1); r = await H('return g');
 ok('a shot that pops nothing is a miss', r.shotsToDrop == 1 && r.drop == 0 && r.left == 6, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H(`const p = h.cell(0,8); h.set({cur:3}); h.aimAt(p.x, p.y); h.fire(); return 1`); await p.waitForTimeout(950); r = await H('return g');
 ok('the last miss drops the ceiling one row, says so, and the misses are refilled', r.drop == 1 && r.shotsToDrop == r.max && r.txts.includes('THE CEILING DROPS'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); await p.waitForTimeout(600);
 // Animations off: no sparks, no shake
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await H(SMALL + ' h.set({shots:1, drop:0}); return 1');
 await H(`const p = h.cell(0,2); h.set({cur:0}); h.aimAt(p.x, p.y); h.fire(); return 1`); await p.waitForTimeout(800); r = await H('return g'); const sp0 = r.sparks + (r.pops > 0 ? 0 : 99); await p.waitForTimeout(700);
 await shoot(p, H, 0, 6, 1); r = await H('return g');
 ok('with Animations off: the same pop and ceiling drop, no sparks, no shake', sp0 == 0 && r.drop == 1 && r.shT == 0, {sp0, r});
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // keyboard
 await H('h.set({aim:-Math.PI/2}); return 1'); await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('a tap on the left arrow nudges the aim as before', Math.abs(r.aim - (-Math.PI/2 - .06)) < .001, r.aim);
 await p.keyboard.down('ArrowRight'); await p.waitForTimeout(600); await p.keyboard.up('ArrowRight'); r = await H('return g'); const ah = r.aim; await p.waitForTimeout(200);
 ok('holding the right arrow turns smoothly and stops when let go', ah > -Math.PI/2 + .3 && Math.abs((await H('return g')).aim - ah) < .001, ah);
 await p.keyboard.press(' '); await p.waitForTimeout(50); ok('Space shoots', !!(await H('return g')).shot); await p.waitForTimeout(1000);
 // clear the board: +1,000, a fresh board, the Berries look at 800
 await H('h.board([[0,0]]); h.set({score:0, drop:0}); return 1'); await shoot(p, H, 0, 2, 0); r = await H('return g');
 ok('clearing the board: 1,000 points, a fresh board, the score carries on', r.score == 1030 && r.left == 75 && r.run[2] == 1 && r.rec.cl == 1 && (r.ban + r.banQ.join()).includes('BOARD CLEARED'), r);
 ok('800 points: the Berries look is earned, put on and written to this device', r.skin == 'berry' && r.rec.sk == 'berry' && r.newSk == 'Berries' && (r.ban + r.banQ.join()).includes('NEW BUBBLES: BERRIES') && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-bubble-rec'))).bs == 1030, r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // save and reload in the middle
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['bubble'])`); console.log('   saved snapshot:', String(snap).slice(0, 140));
 ok('the snapshot is still v:1 with the old fields (three counters added)', (() => { try { const o = JSON.parse(snap); return o.v == 1 && ['grid','drop','score','shotsToDrop','cur','next'].every(k => k in o) && o.rc == 1; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.bubble));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (board, score, misses), the records and the look too', r.st == 'ready' && r.resumed && r.score == mid.score && r.rows.join('/') == mid.rows.join('/') && r.shotsToDrop == mid.shotsToDrop && r.skin == 'berry' && r.rec.cl == 1 && r.run[2] == 1, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 210, 300)); await p.waitForTimeout(500); r = await H('return g'); ok('a click continues the saved game without shooting', r.st == 'play' && !r.shot && r.left == mid.left && r.score == mid.score, r);
 // an old save (no counters) loads
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const oldOk = await p.evaluate(`(()=>{ const P = ${app}.P; if (!P.saves || !P.saves.bubble) return false; const o = P.saves.bubble; delete o.rp; delete o.rf; delete o.rc; return true; })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('a save from before this build (no counters) loads unchanged', oldOk && r.resumed && r.score == mid.score && r.rows.join('/') == mid.rows.join('/') && r.run.join() == '0,0,0', {oldOk, r});
 await p.keyboard.press(' '); await p.waitForTimeout(300);
 // game over, the end screen guard
 await H(SMALL + ' h.set({drop:17, shots:3}); return 1'); await shoot(p, H, 0, 6, 1); r = await H('return g');
 ok('bubbles under the rope: game over, the game counted, best score kept', r.st == 'over' && r.rec.g == 1 && r.rec.bs >= r.score, r);
 await H('h.set({overT:.7}); return 1'); await p.keyboard.press(' '); await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(60); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(500); r = await H('return g'); ok('a click starts a new game: score 0, a full board, nothing shot', r.st == 'play' && r.score == 0 && r.left == 75 && !r.shot && r.run.join() == '0,0,0', r);
 const rec1 = await p.evaluate(() => localStorage.getItem('wl-bubble-rec'));
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-bubble-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.board([[0,0]]); return 1'); await shoot(p, H, 0, 2, 0); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.left == 75 && (await p.evaluate(() => localStorage.getItem('wl-bubble-rec'))) == '{broken', {r:r.recBad, l:r2.left});
 await p.evaluate(v => localStorage.setItem('wl-bubble-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone: drag to aim, let go to shoot
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of fingers, fits', r && r.l >= -1 && r.r <= r.iw + 1 && /Drag a finger/.test(r.txt) && /Tap the small bubble/.test(r.txt) && r.sh <= r.ch + 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.evaluate(() => document.querySelector('[data-gp=bp-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(700); r = await HM('return g'); ok('phone: a tap starts the game and shoots nothing', r.st == 'play' && !r.shot && r.left == 75 && r.score == 0, r);
 const cdp = await M.ctx.newCDPSession(q), tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type == 'touchEnd' ? [] : [{x, y}]});
 let [x1, y1] = at(B, 210, 400), [x2] = at(B, 80, 400); await tp('touchStart', x1, y1); await q.waitForTimeout(60); for (let i = 1; i <= 6; i++) { await tp('touchMove', x1 + (x2 - x1)*i/6, y1); await q.waitForTimeout(30); } r = await HM('return g'); const noShot = !r.shot, am = r.aim; await tp('touchEnd'); await q.waitForTimeout(60); r = await HM('return g');
 ok('phone: dragging a finger aims, letting go shoots', noShot && am < -Math.PI/2 - .3 && (!!r.shot || r.left != 75), {noShot, am, r});
 await q.waitForTimeout(900); await HM('h.set({cur:0, next:1}); return 1'); await q.touchscreen.tap(...at(B, 270, 560)); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a tap on the lily pad swaps and does not shoot', r.cur == 1 && r.next == 0 && !r.shot, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
