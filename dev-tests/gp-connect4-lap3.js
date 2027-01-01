// Games Polish, lap 3: Connect 4 (43e). Two players on one device (no score, no tickets, never the saved game, own tally), Take back (button and Z),
// a game against the rival is kept across the Mode buttons, the drawn backdrop, the card's third page, Enter / Space on a focused card button, the drawn crown, reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s + ' })()');
 const shot = process.argv[2];
 const noPop = q => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(x => x.remove()));
 const openIt = async (q, a) => { await q.evaluate(a+`.open('connect4')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(300); } await q.waitForTimeout(900); await noPop(q); };
 const hitQ = q => q.evaluate(() => { const z = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:z.left, y:z.top, w:z.width, h:z.height}; });
 const drop = async (c, k) => { const h = await hitQ(p); await p.mouse.click(h.x + h.w * (c + .5) / (k || 7), h.y + h.h / 2); await p.waitForTimeout(1000); };
 const tick = () => p.evaluate(app+'.P.tickets'), saveOf = () => p.evaluate(app+'.P.saves && '+app+'.P.saves.connect4 || null');
 const fitQ = () => { const bd = document.querySelector('[data-gp=hit]').parentElement, B = bd.getBoundingClientRect(); const bad = [...bd.querySelectorAll('button, select, [data-gp=rec], [data-gp=line], [data-gp=backdrop]')].filter(x => !x.closest('[data-gp=card]')).map(x => { const q = x.getBoundingClientRect(); return q.width && (q.left < B.left - 1 || q.right > B.right + 1 || q.bottom > B.bottom + 1) ? x.textContent.slice(0, 20) || x.dataset.gp : null; }).filter(Boolean);
   // nothing in the two control rows may sit on top of its neighbour
   const rows = [...bd.querySelectorAll('[data-gp=vrow]')].concat([...bd.children].filter(x => x.querySelector && x.querySelector('select, [data-gp=undo]') || /^Mode/.test(x.textContent))); const over = [];
   rows.forEach(rw => { const ks = [...rw.children].map(x => x.getBoundingClientRect()).filter(z => z.width); for (let i = 1; i < ks.length; i++) if (ks[i].left < ks[i-1].right - 1) over.push(rw.textContent.slice(0, 16)); });
   return {bad, over, txt:bd.textContent}; };
 const modeBtn = async (q, t) => { await q.evaluate(t => { [...document.querySelectorAll('[data-gp=hit]')][0].parentElement.querySelectorAll('button').forEach(x => { if (x.textContent == t) x.click(); }); }, t); await q.waitForTimeout(500); };
 const cardQ = () => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, tabs:[0,1,2].map(i => (c.querySelector('[data-gp=c4-tab'+i+']')||{dataset:{}}).dataset.on).join(''), two:[...c.querySelectorAll('[data-two]')].map(x => x.dataset.two + '=' + x.lastChild.textContent).join(' '), go:(c.querySelector('[data-gp=c4-twogo]')||{}).textContent || '', emoji:/\p{Extended_Pictographic}/u.test(c.textContent), tabTop:[0,1,2].map(i => Math.round(c.querySelector('[data-gp=c4-tab'+i+']').getBoundingClientRect().top))}; };

 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:3, w4:3, l:1, bs:2, g:4, look:'acorn'})); localStorage.removeItem('wl-c4-var'); localStorage.removeItem('wl-c4-mode'); });
 await openIt(p, app);
 // ---- the backdrop and the three Mode buttons
 let r = await p.evaluate(() => { const x = document.querySelector('[data-gp=backdrop]'); if (!x) return null; const s = getComputedStyle(x), q = x.getBoundingClientRect(), st = document.querySelector('[data-gp=stand]').getBoundingClientRect(), ln = document.querySelector('[data-gp=line]').getBoundingClientRect(); return {pe:s.pointerEvents, z:s.zIndex, svg:x.querySelectorAll('svg path').length, top:q.top, bottom:q.bottom, stB:st.bottom, lnB:ln.bottom, emoji:/\p{Extended_Pictographic}/u.test(x.textContent)}; });
 ok('a drawn backdrop sits behind the board: a picture only, under the text lines, around the stand', r && r.pe == 'none' && r.svg >= 8 && r.top >= r.lnB - 1 && r.bottom >= r.stB && !r.emoji, r);
 r = await p.evaluate(fitQ);
 ok('Play: the Mode buttons (four since 49n), everything inside the board, nothing on top of its neighbour', r.bad.length == 0 && r.over.length == 0 && /PlayPractice2 playersWatch AIs/.test(r.txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:380,y:40,width:610,height:760}});
 // ---- a game against the rival, then over to two players: it must wait
 await drop(1); await p.waitForTimeout(1800);
 const live = await G('return {g:g.g, moves:g.moves, snap:g.snapNow()}');
 ok('a game against the rival is running (one disc each)', live.moves == 1 && live.g.flat().filter(Boolean).length == 2 && live.snap && live.snap.moves == 1, live);
 const t0 = await tick(), sc0 = await p.evaluate(app+'.state.liveScore'), rec0 = await G('return JSON.stringify({w:g.rec.w, l:g.rec.l, g:g.rec.g, bs:g.rec.bs, w4:g.rec.w4})');
 await modeBtn(p, '2 players');
 r = await G('return {mode:g.mode, g:g.g.flat().filter(Boolean).length, turn:g.turn, pend:g.pend, snap:g.snapNow(), hist:g.hist}');
 ok('2 players: an empty board, lime to move, and the game you left waits as the save', r.mode == 'two' && r.g == 0 && r.turn == 1 && r.pend && JSON.stringify(r.snap) == JSON.stringify(live.snap), r);
 r = await p.evaluate(fitQ);
 ok('2 players: the status says whose turn it is, a Take back button, the tally line, all inside', r.bad.length == 0 && r.over.length == 0 && /Lime to move/.test(r.txt) && /Take back/.test(r.txt) && /LIME 0 · PINK 0 · NO SCORE/.test(r.txt), r);
 ok('Take back is dim while there is nothing to take back', (await p.evaluate(() => document.querySelector('[data-gp=undo]').dataset.on)) == '0' && (await G('return g.undo()')) === false);
 // ---- take turns
 await drop(3); await p.waitForTimeout(900);
 r = await G('return {g:g.g, turn:g.turn, moves:g.moves}');
 ok('lime drops, then it is pink: nobody moves by itself', r.g[5][3] == 1 && r.turn == 2 && r.moves == 1 && r.g.flat().filter(Boolean).length == 1 && /Pink to move/.test((await p.evaluate(fitQ)).txt), r);
 r = await p.evaluate(() => { const l = document.querySelector('[data-gp=land]'), g = document.querySelector('[data-gp=ghost]'); return {l:getComputedStyle(l).backgroundColor, g:getComputedStyle(g).backgroundColor, o:+getComputedStyle(l).opacity}; });
 ok('the pale landing disc is pink on pink\'s turn', r.l == r.g && r.o > 0, r);
 await drop(3);
 r = await G('return {g:g.g, turn:g.turn, moves:g.moves, hist:g.hist}');
 ok('pink drops on top, lime again', r.g[4][3] == 2 && r.turn == 1 && r.moves == 2 && r.hist.join() == '3,3', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:380,y:40,width:610,height:760}});
 // ---- Take back by button and by Z
 await p.click('[data-gp=undo]'); await p.waitForTimeout(300);
 r = await G('return {g:g.g, turn:g.turn, moves:g.moves}'); const discs = () => p.evaluate(() => document.querySelectorAll('[data-rc][data-p]').length);
 ok('Take back lifts pink\'s disc out, pink moves again', r.g[4][3] == 0 && r.g[5][3] == 1 && r.turn == 2 && r.moves == 1 && (await discs()) == 1, r);
 await p.keyboard.press('z'); await p.waitForTimeout(300);
 r = await G('return {n:g.g.flat().filter(Boolean).length, turn:g.turn, moves:g.moves}');
 ok('Z takes back too: the board is empty and lime starts over', r.n == 0 && r.turn == 1 && r.moves == 0 && (await discs()) == 0, r);
 await p.keyboard.press('Z'); await p.waitForTimeout(200);
 ok('nothing more to take back: nothing changes', (await G('return g.moves')) == 0 && (await G('return g.turn')) == 1);
 // ---- a lime win
 for (const c of [0,0,1,1,2,2]) await drop(c);
 r = await G('return {turn:g.turn, moves:g.moves}'); ok('six discs later it is lime\'s move', r.turn == 1 && r.moves == 6, r);
 await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100);
 await G('0'); await p.evaluate(() => {}); 
 await drop(3); await p.waitForTimeout(2400);
 r = await p.evaluate(() => { const o = [...document.querySelectorAll('[data-ov]')].pop(); return o ? o.textContent : ''; });
 ok('four in a row: LIME WINS, no score in this mode, Play again', /LIME WINS/.test(r) && /No score in this mode/.test(r) && /Play again/.test(r) && !/\p{Extended_Pictographic}/u.test(r), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:380,y:40,width:610,height:760}});
 r = await G('return {two:g.two, tp:g.rec.tp, done:g.done, rec:JSON.stringify({w:g.rec.w, l:g.rec.l, g:g.rec.g, bs:g.rec.bs, w4:g.rec.w4}), snap:g.snapNow()}');
 ok('the tally: lime 1; the two-player record gained a round; wins, losses and streaks are untouched', r.two.join() == '1,0,0' && r.tp && r.tp.g == 1 && r.tp.a == 1 && r.tp.fast == 7 && r.rec == rec0, r);
 ok('no tickets, no score, and the save is still the game against the rival', (await tick()) == t0 && (await p.evaluate(app+'.state.liveScore')) == sc0 && JSON.stringify(r.snap) == JSON.stringify(live.snap), {t:await tick(), t0});
 ok('Take back rests after the round is over', (await G('return g.undo()')) === false);
 await p.evaluate(() => { [...document.querySelectorAll('[data-ov] button')].pop().click(); }); await p.waitForTimeout(500);
 r = await G('return {turn:g.turn, n:g.g.flat().filter(Boolean).length}');
 ok('Play again: pink starts the second round', r.turn == 2 && r.n == 0 && /LIME 1 · PINK 0/.test((await p.evaluate(fitQ)).txt), r);
 // ---- the card: third page, keys
 await p.click('[data-gp=help]'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ);
 ok('the card has three tabs on one line and page 1 still fits', r && r.tabs == '100' && r.tabTop[0] == r.tabTop[2] && r.sh <= r.ch + 1 && /2 players: two people/.test(r.txt), r && {sh:r.sh, ch:r.ch, tabs:r.tabs});
 await p.evaluate(() => document.querySelector('[data-gp=c4-tab0]').focus()); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ);
 ok('Enter on the Puzzles tab (reached with Tab) opens that page: the card stays', r && r.tabs == '010', r && r.tabs);
 await p.keyboard.press('Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ);
 ok('Space on the Two players tab opens the third page', r && r.tabs == '001', r && r.tabs);
 ok('the Two players page: the rules, the tally, a button, no symbols, it fits', r && /take turns/.test(r.txt) && /Take back/.test(r.txt) && /no score and no tickets/.test(r.txt) && /a=1 b=0 d=0 g=1 ab=1 \/ 0 fast=7/.test(r.two) && r.go == 'Back to one player' && /5 finished rounds earn the Clover disc \(1 so far\)/.test(r.txt) && !r.emoji && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card first, the game stays open', !(await p.evaluate(() => !!document.querySelector('[data-gp=card]'))) && (await p.evaluate(app+'.state.game')) == 'connect4');
 await p.click('[data-gp=help]'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
 ok('Enter with no card button in focus still closes the card', !(await p.evaluate(() => !!document.querySelector('[data-gp=card]'))) && (await G('return g.g.flat().filter(Boolean).length')) == 0);
 // ---- back to Play: the game against the rival is on the board again
 await p.evaluate(() => { window.Arcade._dbg.c4().helpPg(2); }); await p.waitForTimeout(200);
 await p.click('[data-gp=c4-twogo]'); await p.waitForTimeout(900);
 r = await G('return {mode:g.mode, g:g.g, moves:g.moves, turn:g.turn, pend:g.pend}');
 ok('Back to one player: the game you left is on the board again, your move', r.mode == 'play' && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && r.turn == 1 && !r.pend, r);
 // ---- Watch AIs also keeps it now, and its row fits
 await modeBtn(p, 'Watch AIs');
 r = await p.evaluate(fitQ); const w = await G('return {mode:g.mode, snap:g.snapNow()}');
 ok('Watch AIs: the game you left waits there too, and the row with the Lime picker fits', w.mode == 'watch' && JSON.stringify(w.snap) == JSON.stringify(live.snap) && r.bad.length == 0 && r.over.length == 0, {w, r:r.bad, o:r.over});
 // ---- 10 x 10 in two players: fits, a drop lands, Take back works
 await modeBtn(p, '2 players'); await modeBtn(p, '10×10');
 r = await p.evaluate(fitQ); const big = await G('return {K:g.K, R:g.R, mode:g.mode, snap:g.snapNow()}');
 ok('10 x 10 with 2 players: everything inside, the waiting game is still the save', big.K == 10 && big.mode == 'two' && r.bad.length == 0 && r.over.length == 0 && JSON.stringify(big.snap) == JSON.stringify(live.snap), {big, r:r.bad, o:r.over});
 await drop(9, 10); await p.waitForTimeout(900); r = await G('return {v:g.g[9][9], turn:g.turn}'); ok('10 x 10: a disc lands in the last column', r.v && r.turn != r.v, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:{x:380,y:40,width:610,height:800}});
 await p.click('[data-gp=undo]'); await p.waitForTimeout(300); ok('10 x 10: Take back', (await G('return g.g.flat().filter(Boolean).length')) == 0);
 await modeBtn(p, '7×6');
 // ---- the drawn crown on the emperor's screen
 await G('g.splash("royal")'); await p.waitForTimeout(700);
 r = await p.evaluate(() => { const o = [...document.querySelectorAll('[data-ov]')].pop(), k = o && o.querySelector('[data-gp=crown]'); return o && {crown:!!(k && k.querySelector('svg path')), w:k ? k.getBoundingClientRect().width : 0, txt:o.textContent}; });
 ok('the emperor\'s screen has a drawn crown (no symbol character)', r && r.crown && r.w > 40 && /CONQUERED BY/.test(r.txt) && !/[\u2654-\u265F]/.test(r.txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.waitForTimeout(1500); await p.evaluate(() => { [...document.querySelectorAll('[data-ov] button')].pop().click(); }); await p.waitForTimeout(400);
 // ---- close in two players, reload
 await drop(2);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 r = await saveOf(); ok('closing in 2 players stores the game against the rival, not the shared round', r && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1, r);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return {mode:g.mode, n:g.g.flat().filter(Boolean).length, tp:g.rec.tp, two:g.two, w:g.rec.w, look:g.look, snap:g.snapNow()}');
 ok('after a reload: it opens in 2 players with a fresh tally, the record and the old records are kept, the saved game still waits', r.mode == 'two' && r.n == 0 && r.tp && r.tp.g == 1 && r.tp.a == 1 && r.two.join() == '0,0,0' && r.w == 3 && r.look == 'acorn' && r.snap && JSON.stringify(r.snap.g) == JSON.stringify(live.g), r);
 await modeBtn(p, 'Play');
 r = await G('return {g:g.g, moves:g.moves, turn:g.turn}');
 ok('and Play puts it back on the board', JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && r.turn == 1, r);
 // the old game still plays: a win against the rival counts as before
 await G('g.set([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[2,2,2,0,0,0,0],[1,1,1,0,0,0,1]], 3)'); await p.waitForTimeout(200);
 await drop(3); await p.waitForTimeout(2400);
 r = await G('return {w:g.rec.w, streak:g.streak, tp:g.rec.tp.g}'); const sc = await p.evaluate(app+'.state.liveScore');
 ok('a win against the rival still counts and scores as before', r.w == 4 && r.streak >= 1 && r.tp == 1 && sc > 0, {r, sc});
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e1.length == 0, e1.slice(0, 4));
 await b.close();

 // ---- phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p;
   await q.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:4, w4:4, tp:{g:4, a:2, b:2, fast:9}})); localStorage.setItem('wl-c4-mode', 'two'); });
   await openIt(q, ph.app);
   const GQ = s2 => q.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s2 + ' })()');
   const tapEl = async sel => { await q.evaluate(s => document.querySelector(s).scrollIntoView({block:'center'}), sel); await q.waitForTimeout(200); const z = await q.evaluate(s => { const x = document.querySelector(s).getBoundingClientRect(); return {x:x.left + x.width / 2, y:x.top + x.height / 2}; }, sel); await q.touchscreen.tap(z.x, z.y); await q.waitForTimeout(350); };
   let t = await q.evaluate(fitQ); ok('phone: 2 players opens from the stored choice and its rows fit', (await GQ('return g.mode')) == 'two' && t.bad.length == 0 && t.over.length == 0, t);
   await q.evaluate(() => document.querySelector('[data-gp=hit]').scrollIntoView({block:'center'})); await q.waitForTimeout(200);
   let hq = await hitQ(q); await q.touchscreen.tap(hq.x + hq.w * 4.5 / 7, hq.y + hq.h * .6); await q.waitForTimeout(1200);
   await q.touchscreen.tap(hq.x + hq.w * 1.5 / 7, hq.y + hq.h * .6); await q.waitForTimeout(1200);
   t = await GQ('return {g:g.g, turn:g.turn, moves:g.moves}'); ok('phone: two taps are a lime disc and a pink disc', t.g[5][4] == 1 && t.g[5][1] == 2 && t.turn == 1 && t.moves == 2, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await tapEl('[data-gp=undo]');
   t = await GQ('return {g:g.g, turn:g.turn, moves:g.moves}'); ok('phone: a tap on Take back lifts the pink disc out', t.g[5][1] == 0 && t.g[5][4] == 1 && t.turn == 2 && t.moves == 1, t);
   await tapEl('[data-gp=help]'); await tapEl('[data-gp=c4-tab2]');
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, kr = k.getBoundingClientRect(); return {pg:k.dataset.gp, sh:k.scrollHeight, ch:k.clientHeight, in:kr.left >= -1 && kr.right <= innerWidth + 1}; });
   ok('phone: the Two players page opens by tap and fits', t && t.pg == 'c4-pg2' && t.sh <= t.ch + 1 && t.in, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   // the fifth shared round earns the Clover disc
   await q.evaluate(() => document.querySelector('[data-gp=ok]').click()); await q.waitForTimeout(200);
   await q.evaluate(() => document.querySelector('[data-gp=hit]').scrollIntoView({block:'center'})); await q.waitForTimeout(200); hq = await hitQ(q);
   for (const c of [0,4,0,4,0,4]) { await q.touchscreen.tap(hq.x + hq.w * (c + .5) / 7, hq.y + hq.h * .6); await q.waitForTimeout(1200); }
   await q.waitForTimeout(1600);
   t = await q.evaluate(() => { const o = [...document.querySelectorAll('[data-ov]')].pop(); return o ? o.textContent : ''; });
   const cv = await GQ('return {g:g.rec.tp.g, a:g.rec.tp.a, fast:g.rec.tp.fast, twoG:g.twoG, look:g.look}');
   ok('phone: the fifth shared round says New disc: Clover; a slower win does not lower the fewest-discs record', /LIME WINS/.test(t) && /New disc: Clover/.test(t) && cv.g == 5 && cv.a == 3 && cv.fast == 7 && cv.twoG == 5, {t, cv});
   await q.evaluate(() => { [...document.querySelectorAll('[data-ov] button')].pop().click(); }); await q.waitForTimeout(400);
   await tapEl('[data-gp=help]'); await tapEl('[data-gp=c4-tab0]');
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild; return {looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have).join(), sh:k.scrollHeight, ch:k.clientHeight, tall:[...c.querySelectorAll('[data-look]')].map(x => Math.round(x.getBoundingClientRect().height))}; });
   ok('phone: seven discs in the card since 46v, the Clover can be picked, the page still fits', t.looks == 'leaf1,acorn1,pine0,star0,shroom0,clover1,ribbon0' && t.sh <= t.ch + 1, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   await tapEl('[data-look=clover]'); await q.evaluate(() => document.querySelector('[data-gp=ok]').click()); await q.waitForTimeout(200);
   t = await q.evaluate(() => ({look:window.Arcade._dbg.c4().look, saved:JSON.parse(localStorage.getItem('wl-c4-rec')).look, ghost:document.querySelector('[data-gp=ghost] [data-gp=mark]').dataset.mark, turn:window.Arcade._dbg.c4().turn}));
   ok('phone: the Clover is on and stored', t.look == 'clover' && t.saved == 'clover' && (t.turn == 2 || t.ghost == 'clover'), t);
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
