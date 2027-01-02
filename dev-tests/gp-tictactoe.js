// Games Polish, lap 1: Tic-Tac-Toe (40d). Drawn marks, the struck line, keys, the end card, records, marks to earn,
// the How to play card, the board picker asking twice, a saved round after a reload (and the CPU's owed move), a phone.
const L = require('./lib.js');
(async()=>{ const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{tictactoe:{misere:1, big4:1}}};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:SAVE});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = (s, q) => (q || p).evaluate('(()=>{ const g = window.Arcade._dbg.ttt(); ' + s + ' })()');
 const shot = process.argv[2], clip = {x:300,y:40,width:770,height:760};
 const openIt = async (q, a) => { await q.evaluate(a+`.open('tictactoe')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(250); } await q.waitForTimeout(600); };
 const cell = (i, q) => (q || p).evaluate(i => { const r = document.querySelectorAll('[data-gp=ttt-cell]')[i].getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; }, i);
 const click = async i => { const c = await cell(i); await p.mouse.click(c.x, c.y); };
 const steady = q => (q || p).evaluate(() => { Math._r = Math._r || Math.random; Math.random = () => .99; });   // the CPU never plays its random move
 const N = null;
 // an older record file with only some fields: nothing in it may be lost
 await p.evaluate(() => { localStorage.setItem('wl-ttt-rec', JSON.stringify({w:2, bs:1})); localStorage.removeItem('wl-ttt-var'); });
 await openIt(p, app); await steady();
 let r = await G('return g');
 ok('opens as Classic 3 x 3, your move, the old record file read', r.vid == 'classic' && r.n == 3 && r.s.every(v => !v) && !r.busy && !r.over && r.rec.w == 2 && r.rec.bs == 1 && r.look == 'twig', r);
 const fitQ = () => { const bd = document.querySelector('[data-gp=ttt-wrap]').firstChild, B = bd.getBoundingClientRect(); const bad = [...bd.querySelectorAll('button, [data-gp=ttt-rec], [data-gp=ttt-rule], [data-gp=ttt-info], [data-gp=ttt-grid]')].filter(x => !x.closest('[data-gp=ttt-card]')).map(x => { const q = x.getBoundingClientRect(); return q.width && (q.left < B.left - .5 || q.right > B.right + .5 || q.bottom > B.bottom + .5 || x.scrollWidth > x.clientWidth + 1) ? x.textContent.slice(0, 40) : null; }).filter(Boolean); return {bad, txt:bd.textContent, vw:innerWidth, right:B.right, left:B.left}; };
 r = await p.evaluate(fitQ);
 ok('every button and line is inside the board and not cut off', r.bad.length == 0, r.bad);
 const clean = t => !/[\u2190-\u21FF\u2460-\u27BF\u00D7\u2026\u2014]/.test(t) && !/\p{Extended_Pictographic}/u.test(t);
 ok('no emojis, arrows or symbol characters in the game text', clean(r.txt), r.txt.slice(0, 300));
 let d = await p.evaluate(() => [...document.querySelectorAll('[data-var]')].map(x => x.dataset.var + x.dataset.locked + (x.querySelector('svg') ? 'L' : '')));
 ok('the board picker: 5 by 5 is locked with a drawn padlock, the others are open', d.join() == 'classic0,misere0,big40,big51L', d);
 // hover preview, a click, the CPU answers
 let c4 = await cell(4); await p.mouse.move(c4.x, c4.y); await p.waitForTimeout(150);
 d = await p.evaluate(() => { const m = document.querySelectorAll('[data-gp=ttt-mark]')[4]; return {ghost:m.dataset.ghost, op:m.style.opacity, svg:!!m.querySelector('svg')}; });
 ok('hovering an empty square shows a pale X', d.ghost == '1' && +d.op < .5 && d.svg, d);
 await click(4); await p.waitForTimeout(900);
 r = await G('return g');
 d = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ttt-mark]')].map(m => (m.dataset.p || '') + (m.querySelector('svg path, svg circle') ? '+' : '') + m.style.opacity).filter(x => x.length > 1));
 ok('a click places one drawn X, the CPU answers with one drawn O', r.s[4] == 'X' && r.s.filter(v => v == 'X').length == 1 && r.s.filter(v => v == 'O').length == 1 && !r.busy && d.sort().join() == 'O+1,X+1', {r, d});
 d = await p.evaluate(i => document.querySelectorAll('[data-gp=ttt-cell]')[i].style.boxShadow, r.lastO);
 ok('a gold edge marks where the CPU just moved', r.lastO >= 0 && /inset/.test(d), d);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 // keys: Caps Lock letters, a held Space is one move
 await G('g.set([null,null,null,null,null,null,null,null,null], 0)'); await p.waitForTimeout(100);
 await p.keyboard.press('ArrowLeft'); const k0 = (await G('return g')).kc; await p.keyboard.press('D'); await p.keyboard.press('W');
 r = await G('return g'); ok('arrows and capital W A S D move the gold frame', k0 == 3 && r.kc == 1 && r.kb, {k0, kc:r.kc});
 await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.waitForTimeout(900); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.up(' '); await p.waitForTimeout(700);
 r = await G('return g'); ok('holding Space places one X, not one after every CPU move', r.s[1] == 'X' && r.s.filter(v => v == 'X').length == 1 && r.s.filter(v => v == 'O').length == 1, r.s);
 // a win: the line, the score rule, records, the third win earns the Oars
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(450);
 r = await G('return g');
 d = await p.evaluate(() => ({lines:document.querySelectorAll('[data-gp=ttt-line] line').length, win:document.querySelectorAll('[data-win]').length, info:document.querySelector('[data-gp=ttt-info]').textContent, rec:document.querySelector('[data-gp=ttt-rec]').textContent, end:!!document.querySelector('[data-gp=ttt-end]'), score:document.body.textContent.match(/Score\s*([\d,]+)/)}));
 ok('three in a row: a struck line over three squares, the record counts it and keeps the old fields', r.over && d.lines == 2 && d.win == 3 && r.wins == 1 && r.rec.w == 3 && r.rec.bs == 1 && r.rec.g == 1 && r.rec.v.classic.w == 1 && /WINS 3 · STREAK 1 · BEST 1/.test(d.rec) && /\+100 points/.test(d.info), {r, d});
 ok('the end card waits (it is not up 0.45 s after the last move)', !d.end);
 await p.keyboard.down(' '); await p.waitForTimeout(900); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.waitForTimeout(300);
 d = await p.evaluate(() => { const o = document.querySelector('[data-gp=ttt-end]'); return o && o.textContent; });
 ok('the end card: YOU WIN, streak 1, +100 (the old rule), the new marks named; a held Space does not skip it', /YOU WIN/.test(d || '') && /Streak 1 · \+100 points/.test(d) && /New marks: Oars/.test(d) && clean(d), d);
 ok('the struck line stays on top of the square the gold frame was on', await p.evaluate(() => [...document.querySelectorAll('[data-gp=ttt-cell]')].every(c => c.style.zIndex != '1') && document.querySelector('[data-gp=ttt-line]').style.zIndex == '2'));
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await p.waitForTimeout(700); ok('sparks clean themselves up', await p.evaluate(() => document.querySelectorAll('[data-gp=ttt-spark]').length) == 0);
 await p.keyboard.up(' '); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
 r = await G('return g'); ok('a fresh Enter starts the next round: clean board, the streak kept, the Oars in use', !r.over && !r.end && r.s.every(v => !v) && r.wins == 1 && r.look == 'oar', r);
 // a second win pays 200
 await G("g.set(['X',null,null,'O','X',null,'O',null,null])"); await click(8); await p.waitForTimeout(1500);
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent);
 ok('the second win in a row pays 200 and is a new best streak', /Streak 2 · \+200 points/.test(d) && /New best streak: 2/.test(d), d);
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 // a loss: the CPU takes its three
 await G("g.set(['O','O',null,'X','X',null,null,null,null])"); await click(8); await p.waitForTimeout(1800);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent);
 ok('the CPU takes its three: a loss is counted, the streak ends, wins and best streak are not lowered', r.over && r.s[2] == 'O' && r.wins == 0 && r.rec.l == 1 && r.rec.w == 4 && r.rec.bs == 2 && /CPU WINS/.test(d) && /Your streak of 2 is over/.test(d), {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 // a draw
 await G("g.set(['X','O','X','X','O','O','O','X',null], 1)"); await click(8); await p.waitForTimeout(1500);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent);
 ok('a full board is a draw: +50, the streak is kept', r.over && r.wins == 1 && r.rec.d == 1 && /DRAW/.test(d) && /pays 50 and keeps your streak of 1/.test(d), {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 // the card
 await click(0); await p.waitForTimeout(800);
 await p.click('[data-gp=ttt-help]'); await p.waitForTimeout(250);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=ttt-card]'); if (!c) return null; const k = c.firstChild; return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, recs:c.querySelector('[data-gp=ttt-recs]').textContent, cw:c.querySelector('[data-rec=classic-w]').textContent, looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have + x.dataset.on), svgs:c.querySelectorAll('[data-look] svg').length}; });
 ok('How to play opens with the rules, the records and five mark sets (Twigs and Oars earned, Oars in use)', r && /How to play/.test(r.txt) && /Goal\./.test(r.txt) && /wins 4 · draws 1 · losses 1 · rounds 4 · best streak 2/.test(r.recs) && r.cw == '2' && r.looks.join() == 'twig10,oar11,arrow00,star00,stone00,leaf00' && r.svgs == 12 && clean(r.txt), r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 const before = await G('return g'); await p.keyboard.press('ArrowRight'); await p.keyboard.press(' '); await p.waitForTimeout(500);
 r = await G('return g'); ok('keys do nothing to the board under the card (Space only closes it)', r.kc == before.kc && JSON.stringify(r.s) == JSON.stringify(before.s) && !r.help, r);
 await p.click('[data-gp=ttt-help]'); await p.waitForTimeout(200); await p.click('[data-look=arrow]'); await p.waitForTimeout(100);
 ok('a mark set that is not earned cannot be picked', (await G('return g.look')) == 'oar');
 await p.click('[data-look=twig]'); await p.waitForTimeout(150);
 d = await p.evaluate(() => document.querySelectorAll('[data-gp=ttt-mark]')[0].innerHTML.includes('#A9713F'));
 ok('picking Twigs changes the marks on the board at once', (await G('return g.look')) == 'twig' && d);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({card:!!document.querySelector('[data-gp=ttt-card]'), game:!!document.querySelector('[data-gp=ttt-grid]')}));
 ok('Escape leaves the card first, the game stays open', !r.card && r.game, r);
 // the board picker asks twice, the locked board says where to unlock
 await p.click('[data-var=big5]'); await p.waitForTimeout(100);
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent); ok('a locked board names the Upgrade Workshop', /Unlock 5 by 5 in the Upgrade Workshop/.test(d) && (await G('return g.vid')) == 'classic', d);
 await p.click('[data-var=big4]'); await p.waitForTimeout(100);
 d = await p.evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent); r = await G('return g');
 ok('changing the board with a streak asks first', r.vid == 'classic' && r.wins == 1 && /Press 4 by 4 again: your streak of 1 starts over/.test(d), d);
 await p.click('[data-var=big4]'); await p.waitForTimeout(300); await steady();
 r = await G('return g'); const f4 = await p.evaluate(fitQ);
 ok('the second tap opens the 4 by 4 board (16 squares, 4 in a row), everything still fits', r.vid == 'big4' && r.n == 4 && r.k == 4 && r.s.length == 16 && r.wins == 0 && f4.bad.length == 0 && /Get 4 in a row/.test(f4.txt), {r, bad:f4.bad});
 await G("g.set(['X','X','X',null, 'O','O','O',null, null,null,null,null, null,null,null,null], 0)"); await click(3); await p.waitForTimeout(1500);
 d = await p.evaluate(() => ({t:document.querySelector('[data-gp=ttt-end]').textContent, win:document.querySelectorAll('[data-win]').length}));
 ok('4 by 4: four in a row wins and pays x2 (200)', d.win == 4 && /Streak 1 · \+200 points/.test(d.t), d);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 // Misere: making three loses
 await p.click('[data-var=misere]'); await p.waitForTimeout(100); await p.click('[data-var=misere]'); await p.waitForTimeout(300); await steady();
 await G("g.set(['X','X',null,'O',null,null,null,'O',null], 0)"); await click(2); await p.waitForTimeout(1500);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-end]').textContent);
 ok('Misere: making three in a row loses, and the card says why', r.vid == 'misere' && r.over && r.rec.v.misere.l == 1 && /CPU WINS/.test(d) && /You made 3 in a row/.test(d), {d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 await p.click('[data-var=classic]'); await p.waitForTimeout(300); await p.click('[data-var=classic]'); await p.waitForTimeout(300);
 // save and reload: a round in play, with a streak
 await steady(); await G("g.set(['X',null,null,null,'O',null,null,null,null], 3)"); await click(8); await p.waitForTimeout(900);
 const sv = await G('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return g');
 d = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ttt-mark]')].filter(m => m.dataset.p && m.querySelector('svg')).length);
 ok('after a reload the round comes back with its drawn marks and the streak', JSON.stringify(r.s) == JSON.stringify(sv.s) && r.wins == 3 && d == 4 && !r.busy && !r.over, {r, sv:sv.s, d});
 ok('after a reload the records and the chosen marks are still there', r.rec.w == 5 && r.rec.l == 2 && r.rec.d == 1 && r.rec.bs == 2 && r.look == 'twig', r.rec);
 // a saved round where the CPU still owed its move: it moves, and if that ends the round the round really ends (it used to hang)
 await steady(); await G("g.set(['O','O',null,'X','X',null,null,null,'X'], 3)");
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await p.addInitScript(() => {}); await p.evaluate(() => { Math.random = () => .99; });
 await openIt(p, app); await p.waitForTimeout(1800);
 r = await G('return g');
 ok('a saved round where the CPU owed a move: it moves, and its winning three ends the round with the end card', r.s[2] == 'O' && r.over && r.end && r.wins == 0 && r.rec.l == 3, r);
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(300);
 r = await G('return g'); ok('the next round starts clean after it', !r.over && r.s.every(v => !v), r);
 // Learning on: a question before a square; wrong gives the CPU the turn, right places the X
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await openIt(p, app);
 await p.evaluate(() => { const A = window.Arcade; A.edu.on = true; const o = A.problem; A._p0 = o; A.problem = function(){ const q = o.apply(this, arguments); window._lastP = q; return q; }; });
 await p.click('[data-var=big4]'); await p.waitForTimeout(300); await steady(); await click(4); await p.waitForTimeout(250);
 r = await G('return g'); d = await p.evaluate(() => { const q = document.querySelector('[data-gp=ttt-quiz]'); return q && {n:q.querySelectorAll('button').length, t:q.textContent}; });
 ok('Learning on: a click asks a question first, nothing is placed yet', d && d.n >= 2 && /ANSWER TO CLAIM THE SQUARE/.test(d.t) && r.quiz && r.s.every(v => !v), {d, s:r.s});
 await p.keyboard.press(' '); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100);
 r = await G('return g'); ok('keys do nothing to the board while the question is up', r.quiz && r.s.every(v => !v) && r.kc == 4, r);
 await p.evaluate(() => { const a = String(window._lastP.a); [...document.querySelectorAll('[data-gp=ttt-quiz] button')].find(x => x.textContent != a).click(); }); await p.waitForTimeout(900);
 r = await G('return g'); d = await p.evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent);
 ok('a wrong answer: no X, the CPU takes its turn', !r.quiz && r.s.filter(v => v == 'X').length == 0 && r.s.filter(v => v == 'O').length == 1 && !r.busy, {s:r.s, d});
 const free = r.s.findIndex(v => !v); await click(free); await p.waitForTimeout(250);
 await p.evaluate(() => { const a = String(window._lastP.a); [...document.querySelectorAll('[data-gp=ttt-quiz] button')].find(x => x.textContent == a).click(); }); await p.waitForTimeout(900);
 r = await G('return g'); ok('a right answer places the X and the CPU answers', r.s[free] == 'X' && r.s.filter(v => v == 'O').length == 2 && !r.quiz && !r.busy, r.s);
 await p.evaluate(() => { const A = window.Arcade; A.edu.on = false; A.problem = A._p0; });
 await p.click('[data-var=classic]'); await p.waitForTimeout(150); await p.click('[data-var=classic]'); await p.waitForTimeout(300);
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(() => localStorage.setItem('wl-ttt-rec', '{broken'));
 await openIt(p, app); await steady(); await G("g.set(['X','X',null,'O','O',null,null,null,null], 0)"); await click(2); await p.waitForTimeout(1500);
 d = await p.evaluate(() => localStorage.getItem('wl-ttt-rec'));
 ok('a record file that cannot be read is not overwritten', d == '{broken', d);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}, save:SAVE}); const q = ph.p;
   await openIt(q, ph.app); await steady(q);
   let t = await q.evaluate(fitQ);
   ok('phone: the line says tap, everything is inside the board and the board is on screen', /Tap a square/.test(t.txt) && !/W A S D/.test(t.txt) && t.bad.length == 0 && t.left >= -1 && t.right <= t.vw + 1, t);
   const c = await cell(4, q); await q.touchscreen.tap(c.x, c.y); await q.waitForTimeout(900);
   let g = await G('return g', q); ok('phone: a tap places one X and the CPU answers', g.s[4] == 'X' && g.s.filter(Boolean).length == 2, g.s);
   await q.tap('[data-gp=ttt-help]'); await q.waitForTimeout(300);
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=ttt-card]'); const k = c.firstChild, r = k.getBoundingClientRect(); return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, rt:r.right, vw:innerWidth}; });
   ok('phone: the card opens, says tap, fits', /Tap an empty square/.test(t.txt) && t.sh <= t.ch + 1 && t.l >= 0 && t.rt <= t.vw + 1, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
   await q.tap('[data-gp=ttt-ok]'); await q.waitForTimeout(200);
   ok('phone: Got it closes the card', !(await G('return g.help', q)));
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
