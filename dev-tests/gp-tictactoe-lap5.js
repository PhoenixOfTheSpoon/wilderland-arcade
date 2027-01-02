// Games Polish, lap 5: Tic-Tac-Toe (48f). The Trophy Match (a match against the CPU, first to 3 round wins, taking turns going first; pays nothing, never saved),
// its card beside the board, its page in the How to play card, the drawn cup, the Ribbons marks for 2 cups, the ask-twice line that leaves again after 4 seconds,
// an old record file, a reload, a phone.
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
 // where a thing sits: inside the board, and what else it touches
 const boxQ = sel => { const bd = document.querySelector('[data-gp=ttt-wrap]').firstChild, B = bd.getBoundingClientRect(), hit = (a, c) => !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom);
   return [...bd.querySelectorAll(sel)].filter(x => x.offsetParent).map(x => { const q = x.getBoundingClientRect(); return {txt:x.textContent, svg:x.querySelectorAll('svg').length, locked:x.dataset.locked, wins:x.dataset.wins, on:x.dataset.on, cups:x.dataset.cups, inside:q.left >= B.left && q.right <= B.right && q.top >= B.top && q.bottom <= B.bottom, fit:x.scrollWidth <= x.clientWidth + 1,
     others:[...bd.querySelectorAll('[data-gp=ttt-grid], [data-gp=ttt-side], [data-gp=ttt-bar], [data-gp=ttt-info], [data-gp=ttt-rule], [data-gp=ttt-rec], [data-gp=ttt-plq], [data-gp=ttt-tro], [data-gp=ttt-help], [data-gp=ttt-mode], [data-gp=ttt-duo]')].filter(o => o != x && o.offsetParent && hit(q, o.getBoundingClientRect())).map(o => o.dataset.gp)}; }); };
 const box = (sel, q) => (q || p).evaluate(boxQ, sel);
 const scr = q => (q || p).evaluate(() => { const bd = document.querySelector('[data-gp=ttt-wrap]').firstChild, t = s => (bd.querySelector(s) || {}).textContent, i = bd.querySelector('[data-gp=ttt-info]'), ru = bd.querySelector('[data-gp=ttt-rule]'), du = bd.querySelector('[data-gp=ttt-duo]');
   return {info:t('[data-gp=ttt-info]'), infoFit:i.scrollWidth <= i.clientWidth + 1, rule:ru.textContent, ruleFit:ru.scrollWidth <= ru.clientWidth + 1, rec:t('[data-gp=ttt-rec]'), mode:t('[data-gp=ttt-mode]'), duo:!!du.offsetParent, grid:bd.querySelector('[data-gp=ttt-grid]').style.background, vw:innerWidth, l:bd.getBoundingClientRect().left, r:bd.getBoundingClientRect().right}; });
 const cardQ = () => { const c = document.querySelector('[data-gp=ttt-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), hd = c.querySelector('[data-gp=ttt-hd]'); const ht = [...hd.children].map(x => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2)); const rb = c.querySelector('[data-gp=ttt-ribbon]'), go = c.querySelector('[data-gp=ttt-tgo]');
   return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, rt:r.right, vw:innerWidth, hdRow:Math.max(...ht) - Math.min(...ht) < 4 && hd.scrollWidth <= hd.clientWidth + 1, hdW:hd.scrollWidth + '/' + hd.clientWidth, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.tab + x.dataset.on).join(),
     ribbon:rb ? rb.dataset.have + rb.dataset.on : '', rbFit:rb ? rb.scrollWidth <= rb.clientWidth + 1 : null, pic:c.querySelectorAll('[data-gp=ttt-tpic] svg').length, lock:(c.querySelector('[data-gp=ttt-tlock]') || {}).textContent, go:go ? go.textContent : '', trec:(c.querySelector('[data-gp=ttt-trec]') || {}).textContent,
     looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have + x.dataset.on).join(), foc:[...c.querySelectorAll('[data-foc="1"]')].map(x => x.dataset.live).join(), live:[...c.querySelectorAll('[data-live]')].map(x => x.dataset.live).join()}; };
 const clean = t => !/[\u2190-\u21FF\u2460-\u27BF\u00D7\u2026\u2014]/.test(t) && !/\p{Extended_Pictographic}/u.test(t);
 const REC = q => (q || p).evaluate(() => localStorage.getItem('wl-ttt-rec'));
 const money = () => p.evaluate(`[${app}.P.tickets, ${app}.P.earned, (${app}.P.hi||{}).tictactoe || 0, JSON.stringify(${app}.P.stats||{}), JSON.stringify(${app}.P.plays||{})]`).then(v => v.join('|'));
 const card = q => (q || p).evaluate(cardQ);
 const endQ = q => (q || p).evaluate(() => { const e = document.querySelector('[data-gp=ttt-end]'); return e ? {txt:e.textContent, title:e.firstChild.firstChild.firstChild.textContent, news:[...e.querySelectorAll('[data-gp=ttt-news]')].map(x => x.textContent).join('|'), line:(e.querySelector('[data-gp=ttt-medline]') || {}).textContent, next:e.querySelector('[data-gp=ttt-next]').textContent, ban:(document.querySelector('[data-gp=ttt-cupban]') || {}).textContent, banSvg:document.querySelectorAll('[data-gp=ttt-cupban] svg').length, medban:!!document.querySelector('[data-gp=ttt-medban]'),
   fit:(() => { const k = e.firstChild, B = document.querySelector('[data-gp=ttt-wrap]').getBoundingClientRect(), r = k.getBoundingClientRect(); return r.top >= B.top && r.bottom <= B.bottom && k.firstChild.scrollWidth <= k.firstChild.clientWidth + 1; })()} : null; });
 const WINB = "['X','X',null,'O','O',null,null,null,null]";

 // a record file from before this build: 7 rounds of Tic-Tac-Toe (the Trophy Match opens at 8), a streak record, the Oars in use
 const OLD = {w:5, l:1, d:1, g:7, bs:2, v:{classic:{w:5, l:1, d:1}}, lk:'oar', sw:1, sl:1, sd:0, sg:2, sb:1, dg:1, dx:1, do:0, dd:0};
 await p.evaluate(o => { localStorage.setItem('wl-ttt-rec', JSON.stringify(o)); localStorage.removeItem('wl-ttt-var'); }, OLD);
 await openIt(p, app); await steady();
 let r = await G('return g'), d, t, f, s;
 ok('an old record file loads unchanged and is not rewritten; the Trophy Match is shut at 7 rounds', r.mode == 'c' && (await REC()) == JSON.stringify(OLD) && !r.tOpen && r.NEED_T == 8 && r.TWIN == 3 && r.TMAXR == 7 && r.look == 'oar', r);
 f = (await box('[data-gp=ttt-tro]'))[0];
 ok('the Trophy card right of the board: shut, a drawn cup, what opens it, inside the board, clear of everything', f && f.locked == '1' && /TROPHY/.test(f.txt) && /AFTER 8\s*ROUNDS/.test(f.txt) && f.svg == 1 && f.inside && f.others.length == 0 && f.fit, f);
 f = (await box('[data-gp=ttt-plq]'))[0]; ok('the medal card is where it was and clear', f && f.inside && f.others.length == 0, f);
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip});
 await p.click('[data-gp=ttt-tro]'); await p.waitForTimeout(250);
 r = await G('return g'); t = await card();
 ok('shut, a press opens its page: five tabs on one line, the page fits, plain text', r.mode == 'c' && r.help && r.helpPage == 5 && t.tabs == '10,20,30,40,51' && t.hdRow && t.sh <= t.ch + 1 && clean(t.txt), t);
 ok('the page: a drawn cup, the rules, the lock line with the count, no play button, the Ribbons shut and not a Tab stop', t.pic == 1 && /first to win 3 rounds takes the cup/.test(t.txt) && /After 7 rounds/.test(t.txt) && /no points, no tickets/.test(t.txt) && /Opens after 8 rounds of Tic-Tac-Toe on this device \(7 so far\)/.test(t.lock) && !t.go && t.ribbon == '00' && t.rbFit && /Win 2 cups to earn the Ribbons marks/.test(t.txt) && t.live == 'tab1,tab2,tab3,tab4,tab5,ok' && /matches 0 · cups won 0 · lost 0 · drawn 0/.test(t.trec), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await p.click('[data-gp=ttt-ribbon]'); await p.waitForTimeout(120); r = await G('return g'); ok('the shut Ribbons stay shut', r.look == 'oar' && r.help, r.look);
 const fits = []; for (const n of [1, 2, 3, 4]) { await p.click('[data-tab="' + n + '"]'); await p.waitForTimeout(200); t = await card(); fits.push(t.sh <= t.ch + 1 && t.hdRow ? 1 : t.sh + '/' + t.ch + ' ' + t.hdW); if (n == 1) s = t.looks; }
 ok('the four older pages still fit with five tabs; the Tic-Tac-Toe page keeps its six mark sets', fits.join() == '1,1,1,1' && s == 'twig10,oar11,arrow00,star00,stone00,leaf00', {fits, s});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);

 // the eighth round opens it
 await G("g.set(" + WINB + ", 1)"); await click(2); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 r = await G('return g'); f = (await box('[data-gp=ttt-tro]'))[0];
 ok('the eighth round of Tic-Tac-Toe opens the Trophy Match (streak 2 kept)', r.rec.g == 8 && r.tOpen && r.wins == 2 && f.locked == '0' && /PLAY A\s*MATCH/.test(f.txt) && f.others.length == 0 && f.inside && f.fit, {r:r.rec, f});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 const m0 = await money(), rec0 = await REC();
 await p.click('[data-gp=ttt-tro]'); await p.waitForTimeout(350);
 r = await G('return g'); s = await scr(); f = await box('[data-gp=ttt-side]'); const pq = (await box('[data-gp=ttt-plq]'))[0];
 ok('a press from an empty board starts a match: round 1, you go first, the streak waits', r.mode == 't' && r.wins == 2 && r.tFirst == 'X' && r.tY == 0 && r.tC == 0 && r.tR == 0 && !r.busy && /Trophy Match · round 1 · you go first/.test(s.info) && s.infoFit && s.ruleFit && /first to 3 round wins/.test(s.rule), {r, s});
 ok('two side panels with the marks and three empty places, a CUPS card, Leave match under the board, all inside and clear', f.length == 2 && f.every(x => x.inside && x.others.length == 0 && x.wins == '0' && x.svg == 1) && f[0].on == '1' && /YOU/.test(f[0].txt) && /CPU/.test(f[1].txt) && pq.cups == '0' && /CUPS/.test(pq.txt) && /0 WON/.test(pq.txt) && pq.inside && pq.others.length == 0 && s.mode == 'Leave match' && !s.duo && /MATCH · YOU 0 · CPU 0 · ROUND 1/.test(s.rec) && (await box('[data-gp=ttt-tro]')).length == 0 && (await box('[data-gp=ttt-rec]'))[0].others.length == 0, {f, pq, s});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 // round 1: a win
 await G("g.set(" + WINB + ", null)"); await click(2); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ(); f = await box('[data-gp=ttt-side]');
 ok('a round won: one gold place, YOU WIN, the match line, nothing paid and no Tic-Tac-Toe record touched', r.over && r.tY == 1 && r.tC == 0 && r.tR == 1 && !r.tDone && r.wins == 2 && d.title == 'YOU WIN' && /Match: you 1 · CPU 0\. First to 3\. The CPU goes first next\./.test(d.txt) && /pays no points/.test(d.txt) && d.next == 'Next round' && d.line == 'Cups won on this device: 0. Bronze cup at 1.' && !d.ban && !d.medban && d.fit && f[0].wins == '1' && (await money()) == m0 && (await REC()) == rec0, {r, d});
 await p.keyboard.press('Enter'); await p.waitForTimeout(900);
 r = await G('return g'); s = await scr();
 ok('round 2: the CPU goes first and has put down one mark', r.tFirst == 'O' && r.s.filter(x => x == 'O').length == 1 && r.s.filter(x => x == 'X').length == 0 && !r.busy && !r.over && s.info == 'Your move' && /ROUND 2/.test(s.rec), {r, s});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 // round 2: a loss (the CPU finishes its row)
 await G("g.set(['O','O',null,'X','X',null,null,null,null], null)"); await click(8); await p.waitForTimeout(2200);
 r = await G('return g'); d = await endQ();
 ok('a round lost: CPU WINS, 1 to 1, you go first next', r.over && r.tY == 1 && r.tC == 1 && r.tR == 2 && d.title == 'CPU WINS' && /Match: you 1 · CPU 1\. First to 3\. You go first next\./.test(d.txt) && r.wins == 2, {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(500);
 // round 3: a draw is a round for nobody
 await G("g.set(['X','O','X','X','O','O','O','X',null], null)"); await click(8); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ();
 ok('a draw: a round for nobody', r.over && r.tY == 1 && r.tC == 1 && r.tR == 3 && d.title == 'DRAW' && /Match: you 1 · CPU 1/.test(d.txt), {r, d});
 await p.keyboard.press('Enter'); await p.waitForTimeout(900);
 await G("g.set(" + WINB + ", null)"); await click(2); await p.waitForTimeout(1500); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 r = await G('return g'); ok('round 5 after a second win: 2 to 1, you go first', r.tY == 2 && r.tC == 1 && r.tR == 4 && r.tFirst == 'X' && !r.over, r);
 // the third win takes the cup
 await G("g.set(" + WINB + ", null)"); await click(2); await p.waitForTimeout(1600);
 r = await G('return g'); d = await endQ(); f = await box('[data-gp=ttt-side]'); const pq2 = (await box('[data-gp=ttt-plq]'))[0];
 ok('the third win takes the cup: banner with a drawn cup, YOU TAKE THE CUP, the result, New match', r.over && r.tDone && r.tY == 3 && r.tR == 5 && /YOU TAKE THE CUP/.test(d.ban) && d.banSvg == 1 && d.title == 'YOU TAKE THE CUP' && /The match ends 3 to 1 after 5 rounds\./.test(d.txt) && d.next == 'New match' && d.line == 'Cups won on this device: 1. Silver cup at 5.' && d.fit && f[0].wins == '3' && pq2.cups == '1' && /1 WON/.test(pq2.txt), {r, d});
 const rec1 = JSON.parse(await REC()), newKeys = Object.keys(rec1).filter(k => !(k in OLD)).sort().join();
 ok('the record file gained only tg and tw; rounds, wins and streak of Tic-Tac-Toe are as they were; nothing was paid', newKeys == 'tg,tw' && rec1.tg == 1 && rec1.tw == 1 && rec1.g == 8 && rec1.w == 6 && rec1.bs == 2 && r.wins == 2 && (await money()) == m0, {newKeys, rec1});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip});
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 r = await G('return g'); s = await scr();
 ok('New match: 0 to 0, round 1, you go first', r.mode == 't' && r.tY == 0 && r.tC == 0 && r.tR == 0 && !r.tDone && r.tFirst == 'X' && /round 1 · you go first/.test(s.info), {r, s});
 // Leave match asks twice once the match has begun, and the question leaves the status line again
 await click(4); await p.waitForTimeout(900);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(150); r = await G('return g'); s = await scr();
 ok('Leave match in a running match asks first', r.mode == 't' && r.armed == 'L' && s.info == 'Press again: this match is dropped', s);
 await p.waitForTimeout(4300); r = await G('return g'); s = await scr();
 ok('after 4 seconds the question is gone and the status line is back', r.mode == 't' && r.armed == null && s.info == 'Your move', s);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(150); await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(350);
 r = await G('return g'); s = await scr();
 ok('two presses leave: back in Tic-Tac-Toe with the streak, no match counted', r.mode == 'c' && r.wins == 2 && r.rec.tg == 1 && /streak 2/.test(s.info) && s.duo && s.mode == 'Three Stones' && (await box('[data-gp=ttt-tro]')).length == 1, {r, s});
 // a second cup earns the Ribbons
 await G('g.swapT()'); await p.waitForTimeout(300); await G("g.set(" + WINB + ", null, {tY:2, tC:2, tR:5})"); await click(2); await p.waitForTimeout(1600);
 r = await G('return g'); d = await endQ(); d.mark = await p.evaluate(() => document.querySelectorAll('[data-gp=ttt-mark]')[0].innerHTML.includes('#4F7F86'));
 ok('a second cup: New marks: Ribbons, on the board at once', r.rec.tw == 2 && r.rec.tg == 2 && /New marks: Ribbons/.test(d.news) && r.look == 'ribbon' && d.mark && /3 to 2 after 6 rounds/.test(d.txt) && d.fit, {r, d});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip});
 await p.keyboard.press('h'); await p.waitForTimeout(200); t = await card(); r = await G('return g');
 ok('H over the end card opens the Trophy page: Ribbons earned and in use, in the Tab walk, Leave the match, the counts', r.help && r.helpPage == 5 && t.tabs == '10,20,30,40,51' && t.ribbon == '11' && t.live == 'tab1,tab2,tab3,tab4,tab5,look-ribbon,go,ok' && t.go == 'Leave the match' && /matches 2 · cups won 2 · lost 0 · drawn 0/.test(t.trec) && t.sh <= t.ch + 1 && t.hdRow && /You have earned the Ribbons marks/.test(t.txt), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); await p.click('[data-look=twig]'); await p.waitForTimeout(150); const tw = (await G('return g')).look; t = await card(); const six = t.looks;
 await p.click('[data-tab="5"]'); await p.waitForTimeout(200); t = await card(); const off = t.ribbon;
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); t = await card(); r = await G('return g');
 ok('other marks picked on the first page (still six sets), then the Ribbons again by Tab and Enter', tw == 'twig' && six.split(',').length == 6 && !/ribbon/.test(six) && off == '10' && r.look == 'ribbon' && r.helpPage == 5 && t.ribbon == '11' && t.foc == 'look-ribbon', {tw, six, off, t});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 // a lost match and a drawn match
 await G("g.set(['O','O',null,'X','X',null,null,null,null], null, {tY:0, tC:2, tR:2})"); await click(8); await p.waitForTimeout(2200);
 r = await G('return g'); d = await endQ();
 ok('a lost match: THE CPU TAKES IT, counted as lost', r.tDone && r.rec.tl == 1 && r.rec.tg == 3 && d.title == 'THE CPU TAKES IT' && /The match ends 0 to 3 after 3 rounds/.test(d.txt) && !d.ban && d.next == 'New match', {r, d});
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 await G("g.set(['X','O','X','X','O','O','O','X',null], null, {tY:1, tC:1, tR:6})"); await click(8); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ();
 ok('seven rounds and even: MATCH DRAWN, counted as drawn', r.tDone && r.rec.td == 1 && r.rec.tg == 4 && d.title == 'MATCH DRAWN' && /1 to 1 after 7 rounds/.test(d.txt) && !d.ban, {r, d});
 ok('all of that paid nothing and left the streak alone', (await money()) == m0 && r.wins == 2 && r.rec.g == 8, {m0});
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 // another board pill leaves the match (asked twice: the streak starts over on a new board, as always)
 await p.click('[data-var=classic]'); await p.waitForTimeout(150); r = await G('return g'); const same = r.mode;
 await p.click('[data-var=misere]'); await p.waitForTimeout(150); s = await scr(); r = await G('return g');
 ok('the pill of the board you are on does nothing; another board asks first', same == 't' && r.mode == 't' && /Press Mis.re again: your streak of 2 starts over/.test(s.info), s);
 await p.click('[data-var=misere]'); await p.waitForTimeout(350); r = await G('return g');
 ok('the second press goes to Tic-Tac-Toe on that board with the streak started over (the old rule)', r.mode == 'c' && r.vid == 'misere' && r.wins == 0, r);
 // a Misere match
 await p.click('[data-gp=ttt-tro]'); await p.waitForTimeout(350); s = await scr();
 await G("g.set(" + WINB + ", null)"); await click(2); await p.waitForTimeout(1500); r = await G('return g'); d = await endQ();
 ok('a match on Misere: the rule line says so, and making the row loses the round', r.mode == 't' && /LOSES the round/.test(s.rule) && s.ruleFit && r.tC == 1 && r.tY == 0 && d.title == 'CPU WINS' && /You made 3 in a row/.test(d.txt), {s, r, d});
 await p.keyboard.press('Enter'); await p.waitForTimeout(900);
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(120); await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(300);
 await p.click('[data-var=classic]'); await p.waitForTimeout(300); r = await G('return g');
 // the ask-twice line in Tic-Tac-Toe also leaves again
 await click(0); await p.waitForTimeout(800); await p.click('[data-var=big4]'); await p.waitForTimeout(120); s = await scr(); const asked = s.info;
 await p.waitForTimeout(4300); s = await scr(); r = await G('return g');
 ok('Tic-Tac-Toe: the board question is gone after 4 seconds and the round goes on', /Press 4 by 4 again: this round is dropped/.test(asked) && /Your move · streak 0/.test(s.info) && r.vid == 'classic' && r.s.filter(Boolean).length == 2, {asked, s});
 // into a match from the middle of a round: asked twice, the round is dropped
 await p.click('[data-gp=ttt-tro]'); await p.waitForTimeout(150); r = await G('return g'); s = await scr();
 const a1 = r.mode == 'c' && /Press again: this round is dropped/.test(s.info);
 await p.click('[data-gp=ttt-tro]'); await p.waitForTimeout(350); r = await G('return g');
 ok('from the middle of a round the Trophy card asks twice, then the match starts on an empty board', a1 && r.mode == 't' && r.s.every(x => !x) && r.tR == 0, {a1, r});
 // a reload in the middle of a match: back in Tic-Tac-Toe, nothing of the match saved, the records kept
 await click(4); await p.waitForTimeout(900); const before = await REC();
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await openIt(p, app);
 r = await G('return g'); f = (await box('[data-gp=ttt-tro]'))[0];
 ok('after a reload: Tic-Tac-Toe on an empty board, the same record file, the Trophy card open, the Ribbons in use', r.mode == 'c' && r.s.every(x => !x) && (await REC()) == before && r.tOpen && f && f.locked == '0' && r.look == 'ribbon' && r.rec.tw == 2, {r, f});
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}, save:SAVE}); const q = ph.p;
   await openIt(q, ph.app); await steady(q);
   let g = await G('return g', q), f2 = (await box('[data-gp=ttt-tro]', q))[0];
   ok('phone, a new player: the Trophy card is shut, inside the board and clear', !g.tOpen && f2 && f2.locked == '1' && f2.inside && f2.others.length == 0 && f2.fit, f2);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.tap('[data-gp=ttt-tro]'); await q.waitForTimeout(400); let t2 = await card(q);
   ok('phone: a tap opens the Trophy page, it fits, five tabs on one line', t2 && t2.tabs == '10,20,30,40,51' && t2.sh <= t2.ch + 1 && t2.hdRow && t2.l >= 0 && t2.rt <= t2.vw + 1 && /0 so far/.test(t2.lock) && /Tap an empty square/.test(t2.txt), t2);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   const pf = []; for (const n of [1, 2, 3, 4]) { await q.tap('[data-tab="' + n + '"]'); await q.waitForTimeout(300); t2 = await card(q); pf.push(t2.sh <= t2.ch + 1 && t2.hdRow ? 1 : t2.sh + '/' + t2.ch + ' ' + t2.hdW); }
   ok('phone: the other four pages still fit', pf.join() == '1,1,1,1', pf);
   await q.tap('[data-gp=ttt-ok]'); await q.waitForTimeout(200);
   await q.evaluate(ph.app+'.closeAll()'); await q.waitForTimeout(600);
   await q.evaluate(() => localStorage.setItem('wl-ttt-rec', JSON.stringify({w:6, l:1, d:1, g:8, bs:2, v:{}, lk:'twig'})));
   await openIt(q, ph.app); await steady(q);
   await q.tap('[data-gp=ttt-tro]'); await q.waitForTimeout(400); g = await G('return g', q); const sd = await box('[data-gp=ttt-side]', q), s2 = await scr(q);
   ok('phone: a tap starts a match; the panels are inside the board and clear, the lines fit', g.mode == 't' && sd.length == 2 && sd.every(x => x.inside && x.others.length == 0) && s2.infoFit && s2.ruleFit && s2.l >= -1 && s2.r <= s2.vw + 1, {sd, s2});
   { const c = await cell(4, q); await q.touchscreen.tap(c.x, c.y); } await q.waitForTimeout(900); g = await G('return g', q);
   ok('phone: a tap puts a mark down and the CPU answers', g.s[4] == 'X' && g.s.filter(x => x == 'O').length == 1 && !g.busy, g.s);
   await G("g.set(" + WINB + ", null, {tY:2, tC:0, tR:2})", q); { const c = await cell(2, q); await q.touchscreen.tap(c.x, c.y); } await q.waitForTimeout(1600);
   g = await G('return g', q); const e = await endQ(q);
   ok('phone: the cup is won and the end card fits', g.tDone && g.rec.tw == 1 && /YOU TAKE THE CUP/.test(e.ban) && e.title == 'YOU TAKE THE CUP' && e.fit, {g:g.rec, e});
   if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   // a record file that cannot be read is left alone
   await q.evaluate(ph.app+'.closeAll()'); await q.waitForTimeout(600);
   await q.evaluate(() => localStorage.setItem('wl-ttt-rec', 'not a record {'));
   await openIt(q, ph.app); await steady(q); g = await G('return g', q);
   ok('phone: an unreadable record file is left alone (the Trophy Match stays shut, the file untouched)', !g.tOpen && (await REC(q)) == 'not a record {', g.rec);
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
