// Games Polish, lap 2: Timber Stack (42p). The pause (Enter, the round button, leaving the window; a paused game is the saved game),
// Log Jam (own records, no points, tickets or saves, opens after 3 games), card tabs, the Driftwood timber, and that Timber Stack itself is as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.stack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('stack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ts-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ts-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ts-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(t => t.dataset.on).join(''), lock:!!c.querySelector('[data-gp=ts-jlock]'), go:(c.querySelector('[data-gp=ts-jgo]') || {}).textContent || '', busy:!!c.querySelector('[data-gp=ts-jbusy]'), jrec:[...c.querySelectorAll('[data-jrec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(',')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ts-card]'));
 const snapOf = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['stack'] || null)`);
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('stack'"));
 ok('no emoji or symbol characters in the Timber Stack code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.indexOf('\n}});'))));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens in Timber Stack on the start screen with two buttons, Log Jam locked', r.st == 'ready' && r.mode == 'c' && r.showMB && !r.jOpen && r.NEED_J == 3 && r.JR == 6 && Math.abs(r.MB.x - r.HB.x - r.HB.w - 12) < 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the locked button opens the Log Jam page
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(250); let c = await card(p); r = await H('return g');
 ok('the locked Log Jam button opens its card page and starts nothing', c && c.tabs == '010' && c.lock && !c.go && /Opens after 3 games of Timber Stack. You have played 0\./.test(c.txt) && /pays no points and no tickets/.test(c.txt) && /never saved/.test(c.txt) && r.st == 'ready' && r.mode == 'c' && r.helpPage == 1, c);
 ok('the Log Jam page fits without scrolling, no symbol characters', c.sh <= c.ch + 1 && c.okVis && !c.emoji && c.jrec == 'none yet|0|0', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the first tab shows the rules with the pause line and six kinds of timber; it fits', c && c.tabs == '100' && /Pause\. Enter or the round button pauses/.test(c.txt) && c.sks == 'pine1,birch0,moss0,gold0,drift0,cedar0' && /3 jams/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c);
 await p.focus('[data-tab="1"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p);
 ok('Enter on a tab opens that tab', c && c.tabs == '010', c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'stack');
 ok('swap is refused while locked', (await H(`return h.swap('j')`)) === false && (await H('return g.mode')) == 'c');
 // ---- the pause in Timber Stack ----
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['IIII.IIIII','.OOOOOOOOO'], piece:'T', x:3, y:2, score:340, lines:3}); return 1`);
 r = await H('return g'); ok('playing: the mode button is gone', r.st == 'play' && !r.showMB, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(80); r = await H('return g');
 ok('Enter pauses: the game waits as a paused game, no mode button', r.st == 'ready' && r.pausedF && r.resumed && !r.showMB && r.cur.k == 'T' && r.cur.y == 2 && r.overT > 0, r);
 await p.keyboard.press(' '); r = await H('return g'); ok('a key in the first 0.35 s does not go on', r.st == 'ready' && r.pausedF, r);
 let snap = await H('return h.snapNow()');
 ok('the paused game is the saved game, with its falling piece', snap && snap.score == 340 && snap.lines == 3 && snap.cur && snap.cur.k == 'T' && snap.cur.y == 2 && snap.grid[19].join('') == '0OOOOOOOOO', snap);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.help(1); return 1'); await p.waitForTimeout(150); c = await card(p); ok('the card opens in a pause, and Log Jam cannot be started over the paused game', c && c.tabs == '010' && !c.go, c); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g');
 ok('Space goes on with a short READY: nothing is dropped', r.st == 'play' && !r.pausedF && r.readyT > 0 && r.cur.k == 'T' && r.cur.y == 2 && r.score == 340, r);
 await p.waitForTimeout(800); r = await H('return g'); ok('READY ends', r.readyT <= 0 && r.st == 'play', r.readyT);
 // the round button
 await p.mouse.click(...at(B, r.PB.x, r.PB.y)); await p.waitForTimeout(80); r = await H('return g'); ok('the round button pauses', r.st == 'ready' && r.pausedF, r);
 await p.waitForTimeout(450); await p.mouse.click(...at(B, 130, 200)); await p.waitForTimeout(60); r = await H('return g'); ok('a click goes on', r.st == 'play' && r.cur.y == 2 && r.score == 340, r);
 await p.waitForTimeout(700);
 await H('h.blur(); return 1'); r = await H('return g'); ok('leaving the window pauses', r.st == 'ready' && r.pausedF, r);
 await p.waitForTimeout(450); await p.keyboard.press('Enter'); await p.waitForTimeout(60); r = await H('return g'); ok('Enter goes on', r.st == 'play', r);
 await p.waitForTimeout(700);
 // a paused game survives closing and a reload
 await H('h.pause(); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); snap = JSON.parse(await snapOf());
 ok('a paused game that is closed is saved', snap && snap.score == 340 && snap.cur && snap.cur.k == 'T', snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, with one How to play button and no Log Jam button over it', r.st == 'ready' && r.resumed && !r.showMB && r.score == 340 && r.cur.k == 'T' && r.cur.y == 2 && Math.abs(r.HB.x + r.HB.w/2 - 240) < 1, r);
 ok('swap is refused over a waiting saved game', (await H(`h.set({rec:{g:5}}); return h.swap('j')`)) === false && (await H('return g.mode')) == 'c');
 // finish that game: Timber Stack scores and pays as before
 const tkA = await p.evaluate(app+'.P.tickets');
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['IIII.IIIII'], piece:'I', x:4, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 { const col = r.cur.x + r.cur.m[0].length - 1; await H(`h.set({rows:['${'IIIIIIIIII'.split('').map((ch, i) => i == col ? '.' : ch).join('')}']}); return 1`); }
 await p.keyboard.press(' '); r = await H('return g');
 ok('Timber Stack scores as before: a line is 100 and 2 a dropped row', r.lines == 1 && r.score == 100 + 16*2, r);
 await p.keyboard.press('ArrowDown'); r = await H('return g'); ok('a lowered row is 1 point', r.score == 133, r.score);
 await H(`h.set({rows:[${Array(19).fill("'I.I.I.I.I.'").join(',')}]}); h.hold(0); return 1`); await p.keyboard.press(' '); await p.waitForTimeout(1900); r = await H('return g');
 ok('the stack reaches the top: the game is over as before', r.st == 'dead' && r.mode == 'c', r.st);
 const tk0 = await p.evaluate(app+'.P.tickets'), stat0 = await p.evaluate(`JSON.stringify(${app}.P.stats || null)`); let rec0 = JSON.stringify(r.rec);
 ok('that game paid tickets as always', tk0 >= tkA, [tkA, tk0]);
 ok('with 3 games played the Log Jam button is open on the end screen', r.jOpen && r.showMB, r.rec);
 // ---- Log Jam ----
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); r = await H('return g');
 ok('the button opens Log Jam: six jammed rows with one gap each, no saws, the start screen', r.mode == 'j' && r.st == 'ready' && r.jLeft == 6 && r.saws == 0 && r.grid.slice(14).every(s => /^[G.]{10}$/.test(s) && s.replace(/G/g, '').length == 1) && r.grid.slice(0, 14).every(s => s == '..........') && r.showMB, r.grid);
 ok('the gap is never in the same column twice in a row', r.grid.slice(14).every((s, i, a) => !i || s.indexOf('.') != a[i-1].indexOf('.')), r.grid.slice(14));
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('nothing is saved in Log Jam', (await H('return h.snapNow()')) === null);
 await H('h.jam([0,0,0,0,0,0]); h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('Space starts the round and the stopwatch runs', r.st == 'play' && r.jT > 0.1 && r.jLeft == 6, r);
 await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 ok('still nothing saved while playing', (await H('return h.snapNow()')) === null);
 await p.keyboard.press('x'); r = await H('return g'); ok('X does nothing in Log Jam but say so', r.jLeft == 6 && r.pops.includes('No saws in a Log Jam') && r.saws == 0, r.pops);
 // an upright I into column 0 clears four jam rows
 await H(`h.set({piece:'I', x:0, y:0}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 for (let i = 0; i < 6 && r.cur.x + r.cur.m[0].length - 1 > 0; i++) { await p.keyboard.press('ArrowLeft'); r = await H('return g'); }
 for (let i = 0; i < 4 && r.cur.m[0].length > 1; i++) { await p.keyboard.press('ArrowLeft'); r = await H('return g'); }
 await p.keyboard.press(' '); r = await H('return g');
 ok('an upright log into the gaps floats four rows away: 2 left, no points', r.jLeft == 2 && r.lines == 4 && r.score == 0 && r.st == 'play' && r.pops.includes('2 jam rows left'), r);
 // pause hides the board; the stopwatch stops
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g'); const t1 = r.jT;
 ok('Enter pauses a Log Jam round too', r.st == 'ready' && r.pausedF && !r.showMB, r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 r = await H('return g'); ok('the stopwatch waits in the pause, and the paused round is not a save', r.jT == t1 && (await H('return h.snapNow()')) === null, [t1, r.jT]);
 await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g'); ok('going on: READY, the stopwatch still waits', r.st == 'play' && r.readyT > 0 && r.jT == t1, r);
 await p.waitForTimeout(800);
 // the last two rows: an O does not fit a one-wide gap, so use an upright I again (it clears both)
 await H(`h.set({piece:'I', x:0, y:0, jT:83.4}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 for (let i = 0; i < 6 && r.cur.x + r.cur.m[0].length - 1 > 0; i++) { await p.keyboard.press('ArrowLeft'); r = await H('return g'); }
 for (let i = 0; i < 4 && r.cur.m[0].length > 1; i++) { await p.keyboard.press('ArrowLeft'); r = await H('return g'); }
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g');
 ok('the last jammed log gone: the round is won, the time is the record', r.st == 'dead' && r.jWon && r.jNew && r.jLeft == 0 && r.rec.jg == 1 && r.rec.jt == 1 && r.rec.jb >= 834 && r.rec.jb <= 850 && r.jEnd == r.rec.jb && r.said.includes('BEST TIME'), r);
 await p.keyboard.press(' '); r = await H('return g'); ok('a key in the first 0.7 s does not start the next round', r.st == 'dead', r.st);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 { const tk1 = await p.evaluate(app+'.P.tickets'), stat1 = await p.evaluate(`JSON.stringify(${app}.P.stats || null)`), a = JSON.parse(rec0), z = r.rec;
   ok('the jam gave no tickets, touched no stat, no saved slot and no Timber Stack record', tk1 == tk0 && stat1 == stat0 && (await snapOf()) == 'null' && ['bs','bl','lv','ln','f4','em','sw','g','sk'].every(k => a[k] === z[k]), [tk0, tk1, a, z]); }
 // a slower round does not replace the best time; a lost round counts as a round only
 const best = r.rec.jb;
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.jam([0,0,0,0,0,0]); h.hold(1); return 1');
 for (const n of [0, 1]) { await H(`h.set({piece:'I', x:0, y:0, jT:${n ? 200 : 5}}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
   for (let i = 0; i < 6 && r.cur.x + r.cur.m[0].length - 1 > 0; i++) { await p.keyboard.press('ArrowLeft'); r = await H('return g'); }
   await p.keyboard.press(' '); await p.waitForTimeout(60); }
 r = await H('return g');
 ok('a slower jam: counted, the best time stays', r.st == 'dead' && r.jWon && !r.jNew && r.rec.jb == best && r.rec.jg == 2 && r.rec.jt == 2 && r.said.includes('JAM CLEARED'), r.rec);
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(200);
 await H(`h.set({rows:[${Array(19).fill("'G.G.G.G.G.'").join(',')}]}); h.hold(0); return 1`); await p.waitForTimeout(1900); r = await H('return g');
 ok('the timber reaches the top: the round is lost, a round is counted, nothing else', r.st == 'dead' && !r.jWon && r.rec.jt == 3 && r.rec.jg == 2 && r.rec.jb == best && r.skin == 'pine', r.rec);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // the third cleared jam earns the Driftwood
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.jam([0,0,0,0,0,0]); h.hold(1); return 1');
 for (const n of [0, 1]) { await H(`h.set({piece:'I', x:0, y:0, jT:300}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
   for (let i = 0; i < 6 && r.cur.x + r.cur.m[0].length - 1 > 0; i++) { await p.keyboard.press('ArrowLeft'); r = await H('return g'); }
   await p.keyboard.press(' '); await p.waitForTimeout(60); }
 r = await H('return g');
 ok('three cleared jams earn the Driftwood timber, put on at once', r.rec.jg == 3 && r.skin == 'drift' && r.newSk == 'Driftwood' && r.rec.sk == 'drift', r.rec);
 await p.waitForTimeout(900);
 await H('h.help(); return 1'); await p.waitForTimeout(200); c = await card(p);
 ok('in Log Jam the card opens on its page with the records and the way back', c && c.tabs == '010' && c.go == 'Back to Timber Stack' && c.jrec.split('|')[1] == '3' && c.jrec.split('|')[2] == '4' && /^1:2\d\.\d$/.test(c.jrec.split('|')[0]) && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p); ok('the Driftwood is open in the timber row, and the page still fits', /drift1/.test(c.sks) && /Driftwood/.test(c.txt) && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); await p.click('[data-gp=ts-jgo]'); await p.waitForTimeout(250); r = await H('return g');
 ok('Back to Timber Stack: the start screen of the old game, an empty board, a saw', r.mode == 'c' && r.st == 'ready' && !r.helpOpen && r.saws == 1 && r.grid.every(s => s == '..........') && r.showMB, r);
 // Timber Stack again in Driftwood: scoring unchanged
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['IIIIIIIII.','OOOOOOOOO.','TTTTTTTTT.','SSSSSSSSS.'], piece:'I', x:6, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 for (let i = 0; i < 8 && r.cur.x + r.cur.m[0].length - 1 < 9; i++) { await p.keyboard.press('ArrowRight'); r = await H('return g'); }
 await p.keyboard.press(' '); r = await H('return g');
 ok('four at once is still 800 and 2 a dropped row', r.lines == 4 && r.score == 800 + 2*(r.score - 800)/2 && r.score >= 800 + 24 && r.score <= 800 + 34 && r.said.includes('TIMBER!'), r);
 if (shot) { await p.waitForTimeout(500); await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)}); }
 await H('h.pause(); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload: the saved Timber Stack game waits and every record is kept', r.mode == 'c' && r.st == 'ready' && r.resumed && r.lines == 4 && r.rec.jb == best && r.rec.jg == 3 && r.rec.jt == 4 && r.skin == 'drift', r.rec);
 { const ee = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', !ee.length, ee.slice(0, 4)); }
 await b.close();
 // ---- an old record file, an unreadable save, a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-stack-rec', JSON.stringify({bs:4200, bl:22, lv:3, ln:60, f4:1, em:5, sw:4, g:7, sk:'birch'})));
 await q.evaluate(`(()=>{ const a = ${M.app}; a.P.saves = a.P.saves || {}; a.P.saves.stack = {grid:[[1,2],[3]], score:55}; })()`);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: an old record file loads unchanged (Birch on, Log Jam open), an unreadable save is refused', r.rec.bs == 4200 && r.rec.bl == 22 && r.skin == 'birch' && r.jOpen && r.bad && r.touch && r.showMB, r.rec);
 ok('phone: the game fits the screen', B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 await q.touchscreen.tap(...at(B, ...mid(r.MB))); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a tap on the button opens Log Jam', r.mode == 'j' && r.st == 'ready' && r.jLeft == 6, r);
 let sn = await HM('return h.snapNow()'); ok('phone: the unreadable save is still handed back untouched in Log Jam', sn && sn.score == 55 && JSON.stringify(sn.grid) == '[[1,2],[3]]', sn);
 await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(300); r = await HM('h.hold(1); return g'); ok('phone: a tap starts the round', r.st == 'play', r.st);
 sn = await HM('return h.snapNow()'); ok('phone: ... and it is still kept while a jam is played', sn && sn.score == 55, sn);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 r = await HM('return g'); await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(120); r = await HM('return g'); ok('phone: a tap on the round button pauses', r.st == 'ready' && r.pausedF, r);
 await q.waitForTimeout(450); await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(100); r = await HM('return g'); ok('phone: a tap goes on', r.st == 'play', r.st);
 await q.waitForTimeout(700); await HM('h.pause(); return 1'); await q.waitForTimeout(450);
 await HM('h.help(1); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Log Jam page fits the screen', c && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(800);
 ok('phone: after closing from Log Jam the unreadable save is left in the save untouched', await q.evaluate(`(()=>{ const s = (${M.app}.P.saves||{})['stack']; return !!s && s.score == 55 && JSON.stringify(s.grid) == '[[1,2],[3]]'; })()`));
 { const ee = M.errs.filter(e => !/Failed to load resource|stack resume failed/.test(e)); ok('phone: no page errors', !ee.length, ee.slice(0, 4)); }
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
