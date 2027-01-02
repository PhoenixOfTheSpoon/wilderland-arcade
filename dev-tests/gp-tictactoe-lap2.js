// Games Polish, lap 2: Tic-Tac-Toe (42o). Three Stones (3 marks each, then move one; pays nothing, own records, opens after
// 5 rounds), the Pebbles marks, card tabs, new marks showing at once, the CPU search on a copy, a reload, a phone.
const L = require('./lib.js');
(async()=>{ const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{tictactoe:{misere:1, big4:1, big5:1}}};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:SAVE});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = (s, q) => (q || p).evaluate('(()=>{ const g = window.Arcade._dbg.ttt(); ' + s + ' })()');
 const shot = process.argv[2], clip = {x:300,y:40,width:770,height:760};
 const openIt = async (q, a) => { await q.evaluate(a+`.open('tictactoe')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(250); } await q.waitForTimeout(600); };
 const cell = (i, q) => (q || p).evaluate(i => { const r = document.querySelectorAll('[data-gp=ttt-cell]')[i].getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; }, i);
 const click = async i => { const c = await cell(i); await p.mouse.click(c.x, c.y); };
 const steady = q => (q || p).evaluate(() => { Math._r = Math._r || Math.random; Math.random = () => .99; });   // the CPU never plays its random move
 const fitQ = () => { const bd = document.querySelector('[data-gp=ttt-wrap]').firstChild, B = bd.getBoundingClientRect(); const bad = [...bd.querySelectorAll('button, [data-gp=ttt-rec], [data-gp=ttt-rule], [data-gp=ttt-info], [data-gp=ttt-grid]')].filter(x => !x.closest('[data-gp=ttt-card]')).map(x => { const q = x.getBoundingClientRect(); return q.width && (q.left < B.left - .5 || q.right > B.right + .5 || q.bottom > B.bottom + .5 || x.scrollWidth > x.clientWidth + 1) ? x.textContent.slice(0, 40) : null; }).filter(Boolean); return {bad, txt:bd.textContent, vw:innerWidth, right:B.right, left:B.left}; };
 const cardQ = () => { const c = document.querySelector('[data-gp=ttt-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(); return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, rt:r.right, vw:innerWidth, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.tab + x.dataset.on).join(), lock:!!c.querySelector('[data-gp=ttt-slock]'), go:(c.querySelector('[data-gp=ttt-sgo]') || {}).textContent, pics:c.querySelectorAll('[data-gp=ttt-spic] svg').length, looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have + x.dataset.on).join()}; };
 const clean = t => !/[\u2190-\u21FF\u2460-\u27BF\u00D7\u2026\u2014]/.test(t) && !/\p{Extended_Pictographic}/u.test(t);
 const score = () => p.evaluate(() => (document.body.textContent.match(/Score\s*([\d,]+)/) || [])[1]);
 const REC = () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-ttt-rec')));

 // an older record file (lap 1 fields only), 4 rounds played: Three Stones is still locked
 await p.evaluate(() => { localStorage.setItem('wl-ttt-rec', JSON.stringify({w:2, l:1, d:1, g:4, bs:1, v:{classic:{w:2, l:1, d:1}}, lk:'twig'})); localStorage.removeItem('wl-ttt-var'); });
 await openIt(p, app); await steady();
 let r = await G('return g'), d, t;
 ok('opens as Tic-Tac-Toe, the lap 1 record file read, Three Stones locked', r.mode == 'c' && r.vid == 'classic' && !r.sOpen && r.NEED_S == 5 && r.rec.w == 2 && r.rec.g == 4, r);
 t = await p.evaluate(fitQ);
 ok('the three buttons under the board fit and are not cut off', t.bad.length == 0 && /Three Stones/.test(t.txt) && /WINS 2 · STREAK 0 · BEST 1/.test(t.txt), t.bad);
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-mode]').dataset.locked);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(250);
 r = await G('return g'); t = await p.evaluate(cardQ);
 ok('locked: the button opens the Three Stones page of the card, which says when it opens', d == '1' && r.mode == 'c' && r.help && r.helpPage == 2 && t && t.lock && !t.go && /Opens after 5 rounds of Tic-Tac-Toe on this device \(4 so far\)/.test(t.txt) && t.tabs == '10,21,30,40,50', {d, t});
 ok('the Three Stones page fits the card, has its two drawn boards, plain text only', t.sh <= t.ch + 1 && t.pics >= 8 && clean(t.txt) && /pays no points and no tickets/.test(t.txt), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); t = await p.evaluate(cardQ);
 ok('the Tic-Tac-Toe tab: the old page, five mark sets, Pebbles not earned, still fits', t.tabs == '11,20,30,40,50' && t.looks == 'twig11,oar00,arrow00,star00,stone00,leaf00' && t.sh <= t.ch + 1 && /3 Stones wins/.test(t.txt) && /Goal\./.test(t.txt), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 r = await G('return g'); ok('Escape leaves the card, the game is still open', !r.help && r.mode == 'c', r);

 // round 5 of Tic-Tac-Toe opens it
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(1500);
 const sc0 = await score();
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(400);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-mode]').dataset.locked);
 ok('after the fifth round Three Stones is open; that win earned the Oars as before (3 wins)', r.sOpen && d == '0' && r.rec.g == 5 && r.rec.w == 3 && r.wins == 1 && r.look == 'oar', r);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(300);
 r = await G('return g'); t = await p.evaluate(fitQ);
 d = await p.evaluate(() => ({bg:getComputedStyle(document.querySelector('[data-gp=ttt-grid]')).backgroundColor, mb:document.querySelector('[data-gp=ttt-mode]').textContent, on:[...document.querySelectorAll('[data-var]')].filter(x => x.style.color == 'rgb(255, 255, 255)').length}));
 ok('from an empty board one press goes in: Three Stones, you go first, the Tic-Tac-Toe streak is kept', r.mode == 's' && r.wins == 1 && r.sFirst == 'X' && r.s.every(v => !v) && !r.busy && r.turns == 0, r);
 ok('its own board colour, own lines, the button now says Tic-Tac-Toe, everything fits', d.bg == 'rgb(94, 127, 130)' && d.mb == 'Tic-Tac-Toe' && d.on == 0 && t.bad.length == 0 && /WINS 0 · STREAK 0 · BEST 0/.test(t.txt) && /put down a mark \(3 left\)/.test(t.txt) && clean(t.txt), {d, bad:t.bad, txt:t.txt.slice(0, 200)});
 // putting marks down
 await click(0); await p.waitForTimeout(1000);
 r = await G('return g');
 ok('a click puts one X down, the CPU puts one O down', r.s[0] == 'X' && r.s.filter(v => v == 'X').length == 1 && r.s.filter(v => v == 'O').length == 1 && r.turns == 2 && !r.busy, r.s);
 await click(r.s.indexOf('O')); await p.waitForTimeout(200);
 ok('a taken square is not taken again', (await G('return g.turns')) == 2);
 // moving: pick, let go, pick, move, win
 await G("g.set(['X','X',null,'O','O',null,'O',null,'X'], null, {turns:6})"); await p.waitForTimeout(100);
 await click(2); await p.waitForTimeout(150);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent);
 ok('with all three down, an empty square alone does nothing and the line says to pick a mark', r.turns == 6 && !r.s[2] && r.sel == -1 && /Pick one of your marks first/.test(d), {d});
 await click(8); await p.waitForTimeout(150);
 r = await G('return g'); d = await p.evaluate(() => ({sh:document.querySelectorAll('[data-gp=ttt-cell]')[8].style.boxShadow, info:document.querySelector('[data-gp=ttt-info]').textContent}));
 ok('a click on your own mark picks it up (gold edge)', r.sel == 8 && /inset/.test(d.sh) && /pick an empty square/.test(d.info), d);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 await click(8); await p.waitForTimeout(150); ok('a second click lets go of it', (await G('return g.sel')) == -1);
 await click(3); await p.waitForTimeout(150); ok('a CPU mark cannot be picked', (await G('return g.sel')) == -1 && (await G('return g.turns')) == 6);
 await click(8); await p.waitForTimeout(120); await click(2); await p.waitForTimeout(500);
 r = await G('return g');
 d = await p.evaluate(() => ({lines:document.querySelectorAll('[data-gp=ttt-line] line').length, win:document.querySelectorAll('[data-win]').length, rec:document.querySelector('[data-gp=ttt-rec]').textContent, marks:[...document.querySelectorAll('[data-gp=ttt-mark]')].filter(m => m.querySelector('svg')).length}));
 ok('the mark moves (still 3 of each on the board), three in a row wins, the line is struck', r.over && !r.s[8] && r.s[2] == 'X' && r.s.filter(v => v == 'X').length == 3 && r.s.filter(v => v == 'O').length == 3 && d.marks == 6 && d.lines == 2 && d.win == 3, {r:r.s, d});
 ok('the win goes to the Three Stones record only: no Tic-Tac-Toe win, round or streak', r.sWins == 1 && r.rec.sw == 1 && r.rec.sg == 1 && r.rec.sb == 1 && r.rec.w == 3 && r.rec.g == 5 && r.rec.bs == 1 && r.wins == 1 && /WINS 1 · STREAK 1 · BEST 1/.test(d.rec), {rec:r.rec, d});
 await p.waitForTimeout(1100);
 d = await p.evaluate(() => (document.querySelector('[data-gp=ttt-end]') || {}).textContent);
 ok('the end card says it pays no points, and the score did not move', /YOU WIN/.test(d) && /Three Stones streak: 1/.test(d) && /pays no points/.test(d) && (await score()) == sc0, {d, sc0, now:await score()});
 await p.keyboard.press('Enter'); await p.waitForTimeout(1300);
 r = await G('return g');
 ok('next round (Enter): the CPU goes first this time', r.mode == 's' && r.sFirst == 'O' && !r.over && r.s.filter(v => v == 'O').length == 1 && r.s.filter(v => v == 'X').length == 0 && !r.busy, r);
 // keys
 await G("g.set([null,null,null,null,'O',null,null,null,null], null, {turns:1})");
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('W'); await p.keyboard.press(' '); await p.waitForTimeout(1000);
 r = await G('return g'); ok('keys: the frame moves and Space puts a mark down', r.s[0] == 'X' && r.s.filter(v => v == 'O').length == 2, r.s);
 await G("g.set(['X','X',null,'O','O',null,'O',null,'X'], null, {turns:6})");
 await p.keyboard.press('S'); await p.keyboard.press('S'); await p.keyboard.press('D'); await p.keyboard.press('D'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
 r = await G('return g'); const selK = r.sel;
 await p.keyboard.press('W'); await p.keyboard.press('W'); await p.keyboard.press(' '); await p.waitForTimeout(1600);
 r = await G('return g'); ok('keys: Enter picks a mark up, Space puts it down (a win)', selK == 8 && r.over && r.s[2] == 'X' && r.sWins == 2 && r.rec.sw == 2 && r.rec.sb == 2, {selK, r});
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent); ok('a new best streak is named', /New best streak: 2/.test(d), d);
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(1300);
 // the CPU moves a mark to win
 await G("g.set(['X','X',null,'O','O',null,null,'X','O'], null, {turns:6})");
 await click(7); await p.waitForTimeout(100); await click(6); await p.waitForTimeout(1900);
 r = await G('return g'); d = await p.evaluate(() => (document.querySelector('[data-gp=ttt-end]') || {}).textContent);
 ok('the CPU moves one of its marks into its three: a loss, the Stones streak ends, nothing is lowered', r.over && r.s[5] == 'O' && r.s.filter(v => v == 'O').length == 3 && r.sWins == 0 && r.rec.sl == 1 && r.rec.sw == 2 && r.rec.sb == 2 && r.rec.l == 1 && /CPU WINS/.test(d) && /streak of 2 is over/.test(d), {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(1300);
 // a draw at the turn limit
 await G("g.set(['X','X',null,'O','O',null,'O',null,'X'], null, {turns:29})");
 await click(8); await p.waitForTimeout(100); await click(5); await p.waitForTimeout(1500);
 r = await G('return g'); d = await p.evaluate(() => (document.querySelector('[data-gp=ttt-end]') || {}).textContent);
 ok('30 turns with no three in a row is a draw', r.over && r.turns == 30 && r.rec.sd == 1 && r.rec.d == 1 && /DRAW/.test(d) && /Nobody made 3 in a row in 30 turns/.test(d), {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(1300);
 // the third win earns the Pebbles, and they are on the board at once
 await G("g.set(['X','X',null,'O','O',null,'O',null,'X'], null, {turns:6})");
 await click(8); await p.waitForTimeout(100); await click(2); await p.waitForTimeout(1500);
 r = await G('return g');
 d = await p.evaluate(() => ({end:document.querySelector('[data-gp=ttt-end]').textContent, peb:[...document.querySelectorAll('[data-gp=ttt-mark]')].filter(m => m.querySelectorAll('svg ellipse').length >= 5).length}));
 ok('three Stones wins earn the Pebbles marks; all six marks on the board are redrawn as pebbles at once', r.rec.sw == 3 && r.look == 'stone' && r.rec.lk == 'stone' && /New marks: Pebbles/.test(d.end) && d.peb == 6, {d, look:r.look});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(1300);
 await p.click('[data-gp=ttt-help]'); await p.waitForTimeout(250); t = await p.evaluate(cardQ);
 ok('in Three Stones the card opens on its page: records, Pebbles earned, a way back, fits', t.tabs == '10,21,30,40,50' && /wins 3 · draws 1 · losses 1 · rounds 5 · best streak 2/.test(t.txt) && /You have earned the Pebbles/.test(t.txt) && t.go == 'Back to Tic-Tac-Toe' && !t.lock && t.sh <= t.ch + 1, t);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); t = await p.evaluate(cardQ);
 ok('the marks row: Pebbles in use, Twigs and Oars earned', t.looks == 'twig10,oar10,arrow00,star00,stone11,leaf00' && t.sh <= t.ch + 1, t);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip});
 await p.click('[data-gp=ttt-ok]'); await p.waitForTimeout(200);
 // out by a board pill with a streak: asks twice; out by the button: streak kept
 await p.click('[data-var=misere]'); await p.waitForTimeout(200);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent);
 ok('another board from Three Stones would end the Tic-Tac-Toe streak, so it asks twice', r.mode == 's' && /Press Mis.re again: your streak of 1 starts over/.test(d), d);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(300);
 r = await G('return g'); ok('the button goes back to Tic-Tac-Toe on the same board with the streak', r.mode == 'c' && r.vid == 'classic' && r.wins == 1 && r.s.every(v => !v) && r.n == 3, r);
 // in from the middle of a round: asks twice, the streak starts over
 await click(4); await p.waitForTimeout(900); await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(200);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent);
 ok('in the middle of a Tic-Tac-Toe round the button asks first', r.mode == 'c' && r.wins == 1 && /Press again: your streak of 1 starts over/.test(d), d);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(300);
 r = await G('return g'); ok('the second press goes in and the streak starts over', r.mode == 's' && r.wins == 0, r);
 await p.click('[data-var=classic]'); await p.waitForTimeout(300);
 r = await G('return g'); ok('the Classic pill leaves Three Stones', r.mode == 'c' && r.vid == 'classic', r);
 // 5 by 5: the CPU search leaves nothing behind on the real board
 await p.click('[data-var=big5]'); await p.waitForTimeout(300); await click(12); await p.waitForTimeout(1500);
 r = await G('return g'); d = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ttt-mark]')].filter(m => m.dataset.p && m.querySelector('svg')).length);
 ok('5 by 5: after the CPU thinks there are exactly two marks, in the data and on the board', r.vid == 'big5' && r.s.length == 25 && r.s.filter(Boolean).length == 2 && d == 2 && !r.busy, {n:r.s.filter(Boolean).length, d});
 t = await p.evaluate(fitQ); ok('5 by 5 fits', t.bad.length == 0, t.bad);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip});
 await p.click('[data-var=classic]'); await p.waitForTimeout(200); await p.click('[data-var=classic]'); await p.waitForTimeout(300);
 // a Tic-Tac-Toe streak, then Three Stones mid-round, then a reload: the streak comes back, the Stones round does not
 await G("g.set([null,null,null,null,null,null,null,null,null], 2)"); await p.waitForTimeout(100);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(1300); await click(0); await p.waitForTimeout(1000);
 r = await G('return g'); ok('Three Stones again, a round under way, Tic-Tac-Toe streak 2 kept', r.mode == 's' && r.wins == 2 && r.s.some(Boolean), r);
 const before = await REC();
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return g');
 ok('after a reload: Tic-Tac-Toe with the streak of 2 and an empty board; the Stones round was not saved', r.mode == 'c' && r.vid == 'classic' && r.wins == 2 && r.s.every(v => !v) && !r.over, r);
 ok('the record file is the same after the reload, old and new fields, Pebbles still in use', JSON.stringify(r.rec) == JSON.stringify(before) && r.rec.w == 3 && r.rec.sw == 3 && r.look == 'stone' && r.sOpen, {rec:r.rec, before});
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 await p.evaluate(() => localStorage.setItem('wl-ttt-rec', '{broken'));
 await openIt(p, app); await steady();
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(600);
 ok('a record file that cannot be read is not written over', (await p.evaluate(() => localStorage.getItem('wl-ttt-rec'))) == '{broken');
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}, save:SAVE}); const q = ph.p;
   await q.evaluate(() => localStorage.setItem('wl-ttt-rec', JSON.stringify({w:12, l:3, d:4, g:19, bs:12, v:{}, lk:'twig'})));
   await openIt(q, ph.app); await steady(q);
   let f = await q.evaluate(fitQ);
   ok('phone: the three buttons fit with two-digit records', f.bad.length == 0 && /WINS 12 · STREAK 0 · BEST 12/.test(f.txt) && f.left >= -1 && f.right <= f.vw + 1, f);
   await q.tap('[data-gp=ttt-mode]'); await q.waitForTimeout(400);
   f = await q.evaluate(fitQ); let g = await G('return g', q);
   ok('phone: a tap opens Three Stones, everything fits', g.mode == 's' && f.bad.length == 0, f.bad);
   await G("g.set(['X','X',null,'O','O',null,'O',null,'X'], null, {turns:6})", q);
   let c = await cell(8, q); await q.touchscreen.tap(c.x, c.y); await q.waitForTimeout(200);
   const sel = await G('return g.sel', q);
   c = await cell(2, q); await q.touchscreen.tap(c.x, c.y); await q.waitForTimeout(600);
   g = await G('return g', q); ok('phone: tap a mark, tap a square: it moves and wins', sel == 8 && g.over && g.s[2] == 'X' && !g.s[8] && g.rec.sw == 1, g);
   await q.waitForTimeout(1100); if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await q.tap('[data-gp=ttt-next]'); await q.waitForTimeout(1300);
   await q.tap('[data-gp=ttt-help]'); await q.waitForTimeout(300);
   const t2 = await q.evaluate(cardQ);
   ok('phone: the Three Stones page says tap and fits', /Tap one of your marks/.test(t2.txt) && !/W A S D/.test(t2.txt) && t2.sh <= t2.ch + 1 && t2.l >= 0 && t2.rt <= t2.vw + 1, t2);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.tap('[data-gp=ttt-ok]'); await q.waitForTimeout(200);
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
