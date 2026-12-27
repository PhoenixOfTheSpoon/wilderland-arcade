// Games Polish, lap 3: Timber Stack (44l). The game's own key repeat, the step up when turning on the ground, H / Tab / Enter on the card,
// three buttons under the start screen, Sawmill Sprint (own records, no points, tickets or saves, opens after 5 games), the Cedar timber,
// and that Timber Stack itself scores and saves as before. (46d, lap 4: the card has a fourth tab, Medals: the tab strings and the Tab walk below count it.)
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (t, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.stack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('stack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ts-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ts-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), a = document.activeElement, tb = [...c.querySelectorAll('[data-tab]')].map(t => t.getBoundingClientRect().top);
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(t => t.dataset.on).join(''), oneRow:tb.every(v => Math.abs(v - tb[0]) < 1),
   slock:!!c.querySelector('[data-gp=ts-slock]'), go:(c.querySelector('[data-gp=ts-sgo]') || {}).textContent || '', srec:[...c.querySelectorAll('[data-srec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(','),
   skRow:new Set([...c.querySelectorAll('[data-sk]')].map(e => Math.round(e.getBoundingClientRect().top))).size, foc:a && a.dataset ? a.dataset.fid || '' : '', ring:a && a.style ? a.style.outline : '', live:c.querySelectorAll('[data-live]').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ts-card]'));
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, (${app}.P.saves||{})['stack'] || null])`);
 const OLD = {bs:1200, bl:17, lv:2, ln:44, f4:1, em:3, sw:2, g:4, jg:1, jb:500, jt:2, sk:'birch'};
 await p.evaluate(o => localStorage.setItem('wl-stack-rec', JSON.stringify(o)), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('a record file from before this build loads unchanged', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'birch', r.rec);
 ok('three buttons in a row inside the board: How to play, Log Jam (open), Sprint (locked at 4 games)', r.showMB && r.jOpen && !r.sOpen && r.NEED_S == 5 && r.SN == 20 && r.HB.x >= 8 && Math.abs(r.MB.x - r.HB.x - r.HB.w - 12) < 1 && Math.abs(r.SB.x - r.MB.x - r.MB.w - 12) < 1 && r.SB.x + r.SB.w <= 472, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card by keyboard ----
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('H opens the card on the rules: three tabs on one line, six kinds of timber on one line, it fits', c && c.tabs == '1000' && c.oneRow && c.sks == 'pine1,birch1,moss0,gold0,drift0,cedar0' && c.skRow == 1 && /3 sprints/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, c);
 ok('nothing is in the ring until Tab is pressed', c.foc == '' && !(await H('return g.kbFoc')), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('H'); await p.waitForTimeout(150); ok('capital H closes it again', !(await hasCard(p)));
 await p.keyboard.press('h'); await p.waitForTimeout(150);
 await p.keyboard.press('Tab'); c = await card(p); ok('Tab puts a ring on the first tab', c.foc == 't0' && /3px/.test(c.ring), c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('Tab twice more: the Sprint tab', c.foc == 't2' && /3px/.test(c.ring), c);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('Enter opens the Sprint page and the keyboard stays on its tab', c && c.tabs == '0010' && c.foc == 't2' && /3px/.test(c.ring) && r.helpPage == 2 && r.kbFoc, c);
 ok('the Sprint page: locked, says how to open it, pays nothing, fits', c.slock && !c.go && /Opens after 5 games of Timber Stack. You have played 4\./.test(c.txt) && /Clear 20 lines as fast as you can/.test(c.txt) && /pays no points and no tickets/.test(c.txt) && /never saved/.test(c.txt) && c.srec == 'none yet|0|0' && /Finish 3 sprints to earn the Cedar timber/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press(' '); await p.waitForTimeout(200); c = await card(p);
 ok('Shift+Tab goes back, Space presses: the rules page', c && c.tabs == '1000' && c.foc == 't0', c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('after the tabs come the kinds of timber you own', c.foc == 'kpine', c);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('Enter picks that timber, the card stays and the ring too', c && c.foc == 'kpine' && r.skin == 'pine' && r.rec.sk == 'pine', [c, r.skin]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('locked timber is skipped: birch, then Got it', c.foc == 'ok' && c.live == 7, c);
 await p.keyboard.press('Tab'); c = await card(p); ok('Tab goes round to the first tab', c.foc == 't0', c);
 await p.mouse.click(...at(B, 240, 262)); await p.waitForTimeout(100); r = await H('return g'); ok('a mouse press on the card takes the ring away', !r.kbFoc && (await hasCard(p)), r.kbFoc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'stack');
 await H(`h.set({rec:{sk:'birch'}}); return 1`);
 // the locked Sprint button
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.SB))); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the locked Sprint button opens its page and starts nothing', c && c.tabs == '0010' && c.slock && r.mode == 'c' && r.st == 'ready', c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 ok('swap is refused while locked', (await H(`return h.swap('s')`)) === false && (await H('return g.mode')) == 'c');
 // ---- own key repeat and the step up ----
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await p.keyboard.press('h'); await p.waitForTimeout(100); ok('H does nothing during play', !(await hasCard(p)) && (await H('return g.st')) == 'play');
 await H(`h.set({rows:[], piece:'T', x:4, y:2}); return 1`);
 await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g'); ok('a press moves one step at once', r.cur.x == 3 && r.rep == 'ArrowLeft', r.cur);
 await p.waitForTimeout(500); r = await H('return g'); ok('a held key goes on by itself to the wall (no keyboard repeat is sent)', r.cur.x == 0, r.cur);
 await p.keyboard.up('ArrowLeft'); r = await H('return g'); ok('letting go stops it', r.rep == '', r.rep);
 await p.keyboard.down('d'); await p.waitForTimeout(90); await p.keyboard.up('d'); await p.waitForTimeout(250); r = await H('return g'); ok('a short press of D is exactly one step', r.cur.x == 1, r.cur);
 await p.evaluate(() => { for (let i = 0; i < 5; i++) window.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', repeat:true, bubbles:true, cancelable:true})); }); r = await H('return g');
 ok("the keyboard's own repeats are ignored", r.cur.x == 1, r.cur);
 await p.keyboard.down('ArrowRight'); await p.waitForTimeout(40); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(40); await p.keyboard.up('ArrowRight'); r = await H('return g');
 ok('a second key takes over and letting go of the first does not stop it', r.rep == 'ArrowLeft', r.rep); await p.keyboard.up('ArrowLeft');
 let s0 = (await H('return g')).score; await p.keyboard.down('ArrowDown'); await p.waitForTimeout(420); await p.keyboard.up('ArrowDown'); r = await H('return g');
 ok('holding Down lowers row after row, 1 point a row as before', r.cur.y >= 6 && r.score - s0 == r.cur.y - 2, [r.cur.y, r.score - s0]);
 await H('h.pause(); return 1'); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(450); await p.keyboard.press(' '); await p.waitForTimeout(900); r = await H('return g'); await p.keyboard.up('ArrowLeft');
 ok('a key held through a pause does not run on after it', r.st == 'play' && r.rep == '', r);
 await H(`h.set({rows:[], piece:'I', x:3, y:19}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 ok('a long log lying on the ground can turn now: it steps up', r.cur.m.length == 4 && r.cur.y == 16, r.cur);
 await H(`h.set({rows:[], piece:'T', x:3, y:18}); return 1`); await p.keyboard.press('z'); r = await H('return g');
 ok('a T on the ground turns back with one step up', r.cur.m.length == 3 && r.cur.y == 17, r.cur);
 await H(`h.set({rows:[], piece:'T', x:3, y:5}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 ok('in the air a turn is as before (no step up)', r.cur.m.length == 3 && r.cur.y == 5, r.cur);
 // ---- Timber Stack scores as before; the fifth game opens the sprint ----
 await H(`h.set({rows:['IIII.IIIII'], piece:'I', x:4, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('a line is 100 and a dropped row 2, as before', r.lines == 1 && r.score == 100 + 16*2 && r.mode == 'c', r);
 await H(`h.set({rows:[${Array(19).fill("'I.I.I.I.I.'").join(',')}]}); h.hold(0); return 1`); await p.keyboard.press(' '); await p.waitForTimeout(1900); r = await H('return g');
 ok('the game ends as before and is the fifth game: the sprint is open', r.st == 'dead' && r.rec.g == 5 && r.sOpen && r.showMB, r.rec);
 const m0 = await money();
 await p.waitForTimeout(400); await p.mouse.click(...at(B, ...mid(r.SB))); await p.waitForTimeout(250); r = await H('return g');
 ok('the Sprint button opens Sawmill Sprint: an empty board, 20 lines left, no saws', r.mode == 's' && r.st == 'ready' && r.left == 20 && r.saws == 0 && r.grid.every(s => s == '..........'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 ok('a sprint is never the saved game', (await H('return h.snapNow()')) === null);
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(900);
 await H(`h.set({rows:['JJJ..LOOSS','IIII.IIIII'], piece:'I', x:4, y:0, lines:4}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g');
 ok('a cleared line counts down and says how many are left, no points', r.lines == 5 && r.left == 15 && r.score == 0 && r.pops.includes('15 lines left') && r.said.includes('5 OF 20') && r.st == 'play', r);
 await p.keyboard.press('x'); r = await H('return g'); ok('X: no saws in a sprint', r.pops.includes('No saws in a sprint') && r.saws == 0, r.pops);
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); }
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); ok('Enter pauses the sprint', r.st == 'ready' && r.pausedF && r.mode == 's', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(800);
 const fin = async (t) => { await H(`h.hold(1); h.set({rows:['IIII.IIIII','IIII.IIIII'], piece:'I', x:4, y:0, lines:18, jT:${t}}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); await p.waitForTimeout(60); return H('return g'); };
 r = await fin(83.4);
 ok('the twentieth line ends the sprint: the time is the record', r.st == 'dead' && r.jWon && r.jNew && r.rec.sb >= 834 && r.rec.sb <= 836 && r.rec.sg == 1 && r.rec.sr == 1 && r.score == 0 && r.said.includes('BEST TIME'), r.rec);
 const sb1 = r.rec.sb;
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await fin(120);
 ok('a slower sprint leaves the best time alone', r.st == 'dead' && r.jWon && !r.jNew && r.rec.sb == sb1 && r.rec.sg == 2 && r.skin == 'iron' /* 46d: the first sprint's gold medal was the fifth medal point, so Ironwood is on */, r.rec);
 await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await fin(60);
 ok('the third finished sprint earns the Cedar timber and a faster one is the new best', r.jNew && r.rec.sb >= 600 && r.rec.sb <= 602 && r.rec.sg == 3 && r.skin == 'cedar' && r.newSk == 'Cedar' && r.rec.sk == 'cedar', r.rec);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:[${Array(19).fill("'I.I.I.I.I.'").join(',')}]}); h.hold(0); return 1`); await p.keyboard.press(' '); await p.waitForTimeout(1900); r = await H('return g');
 ok('timber at the top ends a sprint without a time', r.st == 'dead' && !r.jWon && r.rec.sr == 4 && r.rec.sg == 3 && r.rec.sb >= 600 && r.rec.sb <= 602, r.rec);
 ok('four sprints: no tickets, no saved game', (await money()) == m0, [m0, await money()]);
 ok('the Timber Stack and Log Jam records did not move', r.rec.bs == 1200 && r.rec.bl == 17 && r.rec.g == 5 && r.rec.jg == 1 && r.rec.jb == 500 && r.rec.jt == 2 && r.rec.ln == 45, r.rec);
 await p.waitForTimeout(400); await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('in a sprint H opens its page with the records and the way back', c && c.tabs == '0010' && c.go == 'Back to Timber Stack' && /^1:00\.\d\|3\|4$/.test(c.srec) && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p); ok('Cedar is on in the card and the page still fits', c.sks == 'pine1,birch1,moss0,gold0,drift0,cedar1' && c.skRow == 1 && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); r = await H('return g'); ok('from a sprint the middle button goes to Log Jam', r.mode == 'j' && r.jLeft == 6, r.mode);
 await p.mouse.click(...at(B, ...mid(r.SB))); await p.waitForTimeout(200); r = await H('return g'); ok('from Log Jam the third button goes to the sprint', r.mode == 's' && r.left == 20, r.mode);
 await p.mouse.click(...at(B, ...mid(r.SB))); await p.waitForTimeout(200); r = await H('return g'); ok('and back to Timber Stack', r.mode == 'c' && r.saws >= 1, r.mode);
 // a Timber Stack game with Cedar on, saved and back after a reload
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['JJJ.LLOOSS','ZZTTT.SSII'], piece:'L', x:3, y:4, score:777, lines:6}); return 1`);
 if (shot) { await p.waitForTimeout(100); await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)}); }
 const sn = await H('return h.snapNow()'); ok('the Timber Stack save has the same fields as before', sn && Object.keys(sn).sort().join() == 'can,ch,cur,grid,hold,level,lines,next,re,rf,rs,saws,score', sn && Object.keys(sn));
 await H('h.pause(); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); r = await H('return g');
 ok('after a reload: the saved game, the sprint records and the Cedar timber are all there', r.st == 'ready' && r.resumed && r.score == 777 && r.cur.k == 'L' && r.cur.y == 4 && r.mode == 'c' && r.rec.sg == 3 && r.rec.sr == 4 && r.rec.sb >= 600 && r.rec.sb <= 602 && r.skin == 'cedar' && r.rec.bs == 1200, r);
 ok('no errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs);
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-stack-rec', JSON.stringify({bs:4200, bl:22, lv:3, ln:60, g:7, sk:'birch'})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: the game fits, three buttons, the sprint is open for an old record with 7 games', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.touch && r.showMB && r.sOpen && r.rec.bs == 4200, [B, r.rec]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.SB))); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap on Sprint opens it', r.mode == 's' && r.st == 'ready', r.mode);
 await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(900); r = await HM('h.hold(1); return g'); ok('phone: a tap starts the sprint', r.st == 'play', r.st);
 await HM(`h.set({rows:[], piece:'T', x:4, y:3}); return 1`);
 await q.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowLeft', bubbles:true, cancelable:true}))); await q.waitForTimeout(450); r = await HM('return g');
 ok('phone: a held arrow button (key down, no key up yet) keeps moving', r.cur.x == 0, r.cur);
 await q.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', {key:'ArrowLeft', bubbles:true, cancelable:true}))); ok('phone: letting go stops it', (await HM('return g.rep')) == '');
 await q.evaluate(() => { window.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true, cancelable:true})); window.dispatchEvent(new KeyboardEvent('keyup', {key:'ArrowRight', bubbles:true, cancelable:true})); }); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a swipe (key down and up at once) is one step', r.cur.x == 1, r.cur);
 await HM('h.pause(); return 1'); await q.waitForTimeout(450);
 for (const pg of [0, 1, 2]) { await HM(`h.help(${pg}); return 1`); await q.waitForTimeout(250); c = await card(q); ok('phone: card page ' + (pg + 1) + ' fits the screen', c && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.oneRow, c); if (shot && pg != 1) await q.screenshot({path:shot.replace('.png','-1' + (3 + pg) + '.png')}); await q.evaluate(() => document.querySelector('[data-gp=ts-ok]').click()); await q.waitForTimeout(120); }
 ok('phone: no errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
