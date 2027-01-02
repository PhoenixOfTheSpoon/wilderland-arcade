// Games Polish, lap 3: Tic-Tac-Toe (44k). Two Players (two people at one screen on the picked board; pays nothing, never saved,
// own counts, opens after 3 rounds), the side panels (whose turn; marks in hand in Three Stones), the Leaves marks,
// H / Tab / Shift+Tab / Enter / Space on the card, a reload, a phone.
const L = require('./lib.js');
(async()=>{ const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{tictactoe:{misere:1, big4:1, big5:1}}};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:SAVE});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = (s, q) => (q || p).evaluate('(()=>{ const g = window.Arcade._dbg.ttt(); ' + s + ' })()');
 const shot = process.argv[2], clip = {x:300,y:40,width:770,height:760};
 const openIt = async (q, a) => { await q.evaluate(a+`.open('tictactoe')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(250); } await q.waitForTimeout(600); };
 const cell = (i, q) => (q || p).evaluate(i => { const r = document.querySelectorAll('[data-gp=ttt-cell]')[i].getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; }, i);
 const click = async i => { const c = await cell(i); await p.mouse.click(c.x, c.y); };
 const steady = q => (q || p).evaluate(() => { Math._r = Math._r || Math.random; Math.random = () => .99; });
 const fitQ = () => { const bd = document.querySelector('[data-gp=ttt-wrap]').firstChild, B = bd.getBoundingClientRect(), gr = document.querySelector('[data-gp=ttt-grid]').getBoundingClientRect();
   const bad = [...bd.querySelectorAll('button, [data-gp=ttt-rec], [data-gp=ttt-rule], [data-gp=ttt-info], [data-gp=ttt-grid], [data-gp=ttt-side]')].filter(x => !x.closest('[data-gp=ttt-card]')).map(x => { const q = x.getBoundingClientRect(); return q.width && (q.left < B.left - .5 || q.right > B.right + .5 || q.bottom > B.bottom + .5 || x.scrollWidth > x.clientWidth + 1) ? x.textContent.slice(0, 40) : null; }).filter(Boolean);
   const sides = [...bd.querySelectorAll('[data-gp=ttt-side]')].map(x => { const q = x.getBoundingClientRect(); return {p:x.dataset.p, on:x.dataset.on, hand:x.dataset.hand, txt:x.textContent, svg:x.querySelectorAll('svg').length, clear:q.right < gr.left - 1 || q.left > gr.right + 1, sw:x.scrollWidth, cw:x.clientWidth}; });
   const tops = [...bd.querySelectorAll('[data-gp=ttt-rec], [data-gp=ttt-help], [data-gp=ttt-mode], [data-gp=ttt-duo]')].map(x => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2));
   return {bad, sides, oneRow:Math.max(...tops) - Math.min(...tops) < 4, n:tops.length, txt:bd.textContent, vw:innerWidth, right:B.right, left:B.left}; };
 const cardQ = () => { const c = document.querySelector('[data-gp=ttt-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), hd = c.querySelector('[data-gp=ttt-hd]'); const ht = [...hd.children].map(x => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2));
   return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, rt:r.right, vw:innerWidth, hdRow:Math.max(...ht) - Math.min(...ht) < 4 && hd.scrollWidth <= hd.clientWidth + 1, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.tab + x.dataset.on).join(), lock:!!c.querySelector('[data-gp=ttt-dlock]'), go:(c.querySelector('[data-gp=ttt-dgo]') || {}).textContent, pics:c.querySelectorAll('[data-gp=ttt-dpic] svg').length,
     looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have + x.dataset.on).join(), lookFit:[...c.querySelectorAll('[data-look]')].every(x => x.scrollWidth <= x.clientWidth + 1), foc:[...c.querySelectorAll('[data-foc="1"]')].map(x => x.dataset.live).join(), live:[...c.querySelectorAll('[data-live]')].map(x => x.dataset.live).join()}; };
 const clean = t => !/[\u2190-\u21FF\u2460-\u27BF\u00D7\u2026\u2014]/.test(t) && !/\p{Extended_Pictographic}/u.test(t);
 const REC = () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-ttt-rec')));
 const money = () => p.evaluate(`[${app}.P.tickets, ${app}.P.earned, (${app}.P.hi||{}).tictactoe || 0, JSON.stringify(${app}.P.stats||{}), JSON.stringify(${app}.P.plays||{})]`).then(v => v.join('|'));
 const card = () => p.evaluate(cardQ);

 // an older record file (lap 2 fields only), 2 rounds played: Two Players is still locked
 const OLD = {w:1, l:1, d:0, g:2, bs:1, v:{classic:{w:1, l:1}}, lk:'twig', sw:0};
 await p.evaluate(o => { localStorage.setItem('wl-ttt-rec', JSON.stringify(o)); localStorage.removeItem('wl-ttt-var'); }, OLD);
 await openIt(p, app); await steady();
 let r = await G('return g'), d, t, f;
 ok('opens as Tic-Tac-Toe, the old record file read unchanged, Two Players locked', r.mode == 'c' && r.vid == 'classic' && !r.dOpen && r.NEED_D == 3 && r.rec.w == 1 && r.rec.g == 2 && r.rec.dg === undefined && JSON.stringify(await REC()) == JSON.stringify(OLD), r);
 f = await p.evaluate(fitQ);
 ok('the pill and the three buttons under the board sit on one line and fit; no side panels in Tic-Tac-Toe', f.bad.length == 0 && f.oneRow && f.n == 4 && f.sides.length == 0 && /Two Players/.test(f.txt) && /Three Stones/.test(f.txt), f);
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip});
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-duo]').dataset.locked);
 await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(250);
 r = await G('return g'); t = await card();
 ok('locked: the button opens the Two Players page, which says when it opens', d == '1' && r.mode == 'c' && r.help && r.helpPage == 3 && t.lock && !t.go && /Opens after 3 rounds of Tic-Tac-Toe on this device \(2 so far\)/.test(t.txt) && t.tabs == '10,20,31,40,50', {d, t});
 ok('the page fits, title and three tabs on one line, two drawn badges, plain text', t.sh <= t.ch + 1 && t.hdRow && t.pics == 2 && clean(t.txt) && /no points, no tickets/.test(t.txt) && /Finish 5 rounds for two players/.test(t.txt), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 // keyboard on the card
 await p.keyboard.press('Tab'); t = await card(); const f1 = t.foc;
 await p.keyboard.press('Tab'); t = await card(); const f2 = t.foc;
 await p.keyboard.press('Shift+Tab'); t = await card();
 ok('Tab and Shift+Tab walk the live buttons with a ring', f1 == 'tab1' && f2 == 'tab2' && t.foc == 'tab1' && t.live == 'tab1,tab2,tab3,tab4,tab5,ok', {f1, f2, t});
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); t = await card(); r = await G('return g');
 ok('Enter on the Tic-Tac-Toe tab opens that page and the ring stays on the tab', t.tabs == '11,20,30,40,50' && t.foc == 'tab1' && r.kbFoc && r.help, t);
 ok('six mark sets on one line, Leaves locked and not live, the page fits', t.looks == 'twig11,oar00,arrow00,star00,stone00,leaf00' && t.lookFit && t.sh <= t.ch + 1 && t.live == 'tab1,tab2,tab3,tab4,tab5,look-twig,ok' && /5 duo rounds/.test(t.txt), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await p.keyboard.press('Shift+Tab'); t = await card();
 ok('Shift+Tab from the first button goes round to Got it', t.foc == 'ok', t.foc);
 await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await G('return g');
 ok('Space on Got it closes the card', !r.help && !r.kbFoc, r);
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await G('return g'); t = await card();
 ok('H opens the card on the Tic-Tac-Toe page with no ring', r.help && r.helpPage == 1 && t.foc == '', {h:r.help, t});
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await G('return g');
 ok('Enter with nothing in the ring closes the card as before; the board got no mark', !r.help && r.s.every(v => !v), r);
 await p.keyboard.press('H'); await p.waitForTimeout(150); const h1 = (await G('return g')).help;
 await p.keyboard.press('Tab'); await p.click('[data-tab="2"]'); await p.waitForTimeout(200); t = await card(); const afterClick = t.foc + '|' + t.tabs;
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await G('return g');
 ok('capital H opens it too, a mouse press takes the ring away, H closes the card', h1 && afterClick == '|10,21,30,40,50' && !r.help, {h1, afterClick, r});
 await p.keyboard.press('h'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 r = await G('return g').catch(() => null); ok('Escape leaves the card first and the game stays open', r && !r.help, r);

 // the third round opens Two Players
 const m0 = await money();
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(1500);
 r = await G('return g'); ok('a third round of Tic-Tac-Toe (a win, as before: streak 1)', r.over && r.end && r.rec.g == 3 && r.rec.w == 2 && r.wins == 1 && r.dOpen, r);
 await p.keyboard.press('h'); await p.waitForTimeout(200); t = await card(); ok('H works over the end card', !!t && t.tabs == '11,20,30,40,50', t); await p.keyboard.press('h'); await p.waitForTimeout(100);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 const m1 = await money();
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-duo]').dataset.locked);
 await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(300);
 r = await G('return g'); f = await p.evaluate(fitQ);
 ok('open: from an empty board the button starts Two Players and the streak of 1 is kept', d == '0' && r.mode == 'd' && r.turn == 'X' && r.wins == 1 && r.s.every(v => !v) && !r.busy, r);
 ok('two side panels clear of the board, X has the gold edge, the buttons fit', f.bad.length == 0 && f.oneRow && f.sides.length == 2 && f.sides.every(s => s.clear && s.svg == 1 && s.sw <= s.cw + 1) && f.sides[0].on == '1' && f.sides[1].on == '0' && /One Player/.test(f.txt) && /MATCH · X 0 · O 0/.test(f.txt) && /Two players, one screen/.test(f.txt), f);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 // a round by mouse: X 0, O 3, X 1, O 4, X 2 wins
 await click(0); await p.waitForTimeout(120); r = await G('return g'); f = await p.evaluate(fitQ);
 ok('X puts a mark, then it is O to move and no CPU answers', r.s[0] == 'X' && r.turn == 'O' && !r.busy && r.s.filter(Boolean).length == 1 && f.sides[1].on == '1' && /O to move/.test(f.txt), r);
 await p.waitForTimeout(700); r = await G('return g'); ok('still one mark after a wait', r.s.filter(Boolean).length == 1 && r.turn == 'O');
 await click(0); await p.waitForTimeout(100); r = await G('return g'); ok('a taken square does nothing', r.s[0] == 'X' && r.turn == 'O');
 d = await cell(5); await p.mouse.move(d.x, d.y); await p.waitForTimeout(100);
 d = await p.evaluate(() => { const m = document.querySelectorAll('[data-gp=ttt-mark]')[5]; return {g:m.dataset.ghost, circ:m.querySelectorAll('circle').length}; });
 ok('the pale mark under the mouse is an O on O\'s turn', d.g == '1' && d.circ >= 1, d);
 await click(3); await click(1); await click(4); await p.waitForTimeout(100);
 await p.keyboard.press('h'); await p.waitForTimeout(150); t = await card(); ok('in Two Players H opens its own page, with a way back', t.tabs == '10,20,31,40,50' && /Back to one player/.test(t.go) && t.sh <= t.ch + 1 && !t.lock, t); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 await click(2); await p.waitForTimeout(1400);
 r = await G('return g'); d = await p.evaluate(() => (document.querySelector('[data-gp=ttt-end]') || {}).textContent); const m2 = await money();
 ok('X wins the round: the end card names X, the match, who goes first next', r.over && r.end && r.dX == 1 && r.dO == 0 && /X WINS/.test(d) && /This match: X 1 · O 0\. O goes first next\./.test(d) && /pays no points/.test(d), {r, d});
 ok('own counts only: no Tic-Tac-Toe round, win or streak; no tickets, score, plays or stats', r.rec.dg == 1 && r.rec.dx == 1 && r.rec.g == 3 && r.rec.w == 2 && r.wins == 1 && r.rec.bs == 1 && m2 == m1 && /^\d/.test(m1) && m1 != m0, {rec:r.rec, m0, m1, m2});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 r = await G('return g'); ok('next round: O goes first', r.mode == 'd' && r.turn == 'O' && r.dFirst == 'O' && r.s.every(v => !v), r);
 // by keyboard: O at the centre, X left of it ... a draw set up, then O wins a later round
 await p.keyboard.press('Space'); await p.waitForTimeout(100); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
 r = await G('return g'); ok('keys are shared: Space puts O in the middle, arrow and Enter put X beside it', r.s[4] == 'O' && r.s[3] == 'X' && r.turn == 'O', r);
 await G("g.set(['X','O','X','X','O','O','O','X',null], null, {turn:'X'})"); await click(8); await p.waitForTimeout(1400);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent);
 ok('a full board is a draw, counted as a draw', r.over && /DRAW/.test(d) && r.rec.dg == 2 && r.rec.dd == 1 && r.dX == 1 && r.dO == 0, {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(400);
 // Misere for two: the one who makes the row loses
 await p.click('[data-var=misere]'); await p.waitForTimeout(200); r = await G('return g'); const asked = r.vid == 'classic' && r.mode == 'd';
 f = await p.evaluate(fitQ);
 await p.click('[data-var=misere]'); await p.waitForTimeout(300); r = await G('return g');
 ok('another board asks twice (the streak of 1 would start over), then Two Players goes on on Misere with X first', asked && /again: your streak of 1 starts over/.test(f.txt) && r.vid == 'misere' && r.mode == 'd' && r.wins == 0 && r.turn == 'X', r);
 await G("g.set(['X','X',null,'O',null,null,null,null,'O'], null, {turn:'X'})"); await click(2); await p.waitForTimeout(1400);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent);
 ok('Misere: X made the row, so O wins', /O WINS/.test(d) && /X made 3 in a row/.test(d) && r.dO == 1 && r.rec.do == 1 && r.rec.dg == 3, {d, r});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300); await p.click('[data-var=classic]'); await p.waitForTimeout(300);
 // two more rounds earn the Leaves
 await G("g.set(['O','O',null,'X','X',null,null,null,null], null, {turn:'O'})"); await click(2); await p.waitForTimeout(1400); await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 await G("g.set(['X','X',null,'O','O',null,null,null,null], null, {turn:'X'})"); await click(2); await p.waitForTimeout(1400);
 r = await G('return g'); d = await p.evaluate(() => ({news:[...document.querySelectorAll('[data-gp=ttt-news]')].map(x => x.textContent).join('|'), leaf:document.querySelectorAll('[data-gp=ttt-mark]')[0].innerHTML.includes('M0 -19')}));
 ok('five finished rounds earn the Leaves marks, shown on the board at once', r.rec.dg == 5 && r.look == 'leaf' && /New marks: Leaves/.test(d.news) && d.leaf, {r, d});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 await p.keyboard.press('h'); await p.click('[data-tab="1"]'); await p.waitForTimeout(200); t = await card();
 ok('the Leaves are in the row of marks, in use, pickable by Tab and Enter', t.looks == 'twig10,oar00,arrow00,star00,stone00,leaf11' && t.live == 'tab1,tab2,tab3,tab4,tab5,look-twig,look-leaf,ok' && t.lookFit && t.sh <= t.ch + 1, t);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip});
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); t = await card(); r = await G('return g');
 ok('Tab to Twigs and Enter picks them; the card stays open with the ring on Twigs', t.looks.startsWith('twig11') && t.foc == 'look-twig' && r.look == 'twig' && r.help, t);
 await p.keyboard.press('Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await G('return g'); ok('and back to the Leaves with Space', r.look == 'leaf' && r.help, r.look);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // into Three Stones from a live Two Players round: no asking, the streak untouched; the tray
 await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-ttt-rec')); o.g = 6; localStorage.setItem('wl-ttt-rec', JSON.stringify(o)); }); await G('g.recPut({g:6})');
 await click(0); await p.waitForTimeout(100); await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(300);
 r = await G('return g'); ok('One Player leaves the match for Tic-Tac-Toe (nothing to lose, so no asking)', r.mode == 'c' && r.s.every(v => !v) && r.wins == 0, r);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(1300); r = await G('return g'); f = await p.evaluate(fitQ);
 ok('Three Stones has the tray: marks in hand on each side, fits', r.mode == 's' && f.sides.length == 2 && f.bad.length == 0 && f.sides.every(s => s.clear) && /YOU/.test(f.sides[0].txt) && /CPU/.test(f.sides[1].txt) && (+f.sides[0].hand) + (+f.sides[1].hand) == 6 - r.s.filter(Boolean).length, {f, s:r.s});
 await G("g.set(['X','X',null,'O','O',null,null,null,'X'], null, {turns:5})"); f = await p.evaluate(fitQ);
 ok('with all three down the tray is empty and says so', f.sides[0].hand == '0' && /MOVE\s*ONE/.test(f.sides[0].txt) && f.sides[0].svg == 0 && f.sides[1].hand == '1' && f.sides[1].svg == 1, f.sides);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip});
 await click(8); await p.waitForTimeout(80); await click(2); await p.waitForTimeout(40);
 d = await p.evaluate(() => { const m = document.querySelectorAll('[data-gp=ttt-mark]'); return {slid:m[2].dataset.slid, tr:m[2].style.transition, z:document.querySelectorAll('[data-gp=ttt-cell]')[2].style.zIndex, old:m[8].innerHTML}; });
 await p.waitForTimeout(1500); r = await G('return g');
 d.after = await p.evaluate(() => { const m = document.querySelectorAll('[data-gp=ttt-mark]')[2], a = m.getBoundingClientRect(), c = m.parentNode.getBoundingClientRect(); return Math.abs(a.left + a.width / 2 - c.left - c.width / 2) < 1.5 && Math.abs(a.top + a.height / 2 - c.top - c.height / 2) < 1.5; });
 ok('a moved mark slides to its new square and ends up in the middle of it; the move still wins', d.slid == '1' && /transform/.test(d.tr) && d.z == '2' && d.old == '' && d.after && r.over && r.s[2] == 'X' && !r.s[8] && r.rec.sw == 1, {d, s:r.s});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(1300);
 await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(300); r = await G('return g');
 ok('from Three Stones the button goes to Two Players', r.mode == 'd' && r.turn == 'X' && r.dX == 0 && r.dO == 0, r);
 await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(300);
 // from the middle of a Tic-Tac-Toe round with a streak: asks twice, drops the streak
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 await click(4); await p.waitForTimeout(900); await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(200);
 r = await G('return g'); f = await p.evaluate(fitQ); const once = r.mode == 'c' && r.wins == 1 && /Press again: your streak of 1 starts over/.test(f.txt);
 await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(300); r = await G('return g');
 ok('from the middle of a round the button asks twice, then the round and the streak are dropped', once && r.mode == 'd' && r.wins == 0, {once, r});
 // a live Two Players round is never saved; the record file survives a reload
 await click(0); await click(4); await p.waitForTimeout(150);
 const before = await REC();
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app); await steady();
 r = await G('return g');
 ok('after a reload: Tic-Tac-Toe, an empty board; the two-player round was not saved', r.mode == 'c' && r.s.every(v => !v) && !r.over, r);
 ok('the record file is the same, old and new fields, the marks picked last still in use, Two Players open', JSON.stringify(r.rec) == JSON.stringify(before) && r.rec.dg == 5 && r.rec.w == 3 && r.look == 'oar' && r.dOpen, {rec:r.rec, before});
 // a saved Tic-Tac-Toe round with a streak still comes back after the changes
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 await click(4); await p.waitForTimeout(900); const live = (await G('return g')).s;
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await openIt(p, app);
 r = await G('return g'); ok('a saved Tic-Tac-Toe round with its streak loads as before', r.mode == 'c' && r.wins == 1 && JSON.stringify(r.s) == JSON.stringify(live), {s:r.s, live, w:r.wins});
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}, save:SAVE}); const q = ph.p;
   await q.evaluate(() => localStorage.setItem('wl-ttt-rec', JSON.stringify({w:12, l:3, d:4, g:19, bs:12, v:{}, lk:'twig'})));
   await openIt(q, ph.app); await steady(q);
   let f2 = await q.evaluate(fitQ);
   ok('phone: the pill and three buttons fit on one line with two-digit records', f2.bad.length == 0 && f2.oneRow && /WINS 12 · STREAK 0 · BEST 12/.test(f2.txt) && f2.left >= -1 && f2.right <= f2.vw + 1, f2);
   await q.tap('[data-gp=ttt-duo]'); await q.waitForTimeout(400);
   f2 = await q.evaluate(fitQ); let g = await G('return g', q);
   ok('phone: a tap opens Two Players, panels and buttons fit', g.mode == 'd' && f2.bad.length == 0 && f2.sides.length == 2 && f2.sides.every(s => s.clear), f2);
   for (const i of [0, 3, 1, 4, 2]) { const c = await cell(i, q); await q.touchscreen.tap(c.x, c.y); await q.waitForTimeout(150); }
   await q.waitForTimeout(1300); g = await G('return g', q);
   ok('phone: five taps play a round for two, X wins', g.over && g.end && g.dX == 1 && g.rec.dg == 1 && g.rec.g == 19, g);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.tap('[data-gp=ttt-next]'); await q.waitForTimeout(500);
   await q.tap('[data-gp=ttt-help]'); await q.waitForTimeout(300);
   const t2 = await q.evaluate(cardQ);
   ok('phone: the Two Players page says tap and fits', /Both players tap/.test(t2.txt) && !/W A S D/.test(t2.txt) && t2.sh <= t2.ch + 1 && t2.hdRow && t2.l >= 0 && t2.rt <= t2.vw + 1, t2);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   await q.tap('[data-tab="1"]'); await q.waitForTimeout(300); const t3 = await q.evaluate(cardQ);
   ok('phone: the Tic-Tac-Toe page with six mark sets fits', t3.sh <= t3.ch + 1 && t3.lookFit && t3.looks.split(',').length == 6, t3);
   await q.tap('[data-gp=ttt-ok]'); await q.waitForTimeout(200);
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
