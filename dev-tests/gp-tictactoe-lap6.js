// Games Polish, lap 6: Tic-Tac-Toe (50o). The cup shelf (bronze, silver, gold cups for 1, 5 and 12 cups won, read from `tw`; no new record field),
// the Feathers marks for 5 cups, CUP POINT (banner and status line), Press instead of Tap on a computer, the card's Three Stones / Two Players
// buttons asking twice while a match runs, an old record file, a reload, an unreadable record file, a phone.
const L = require('./lib.js');
(async()=>{ const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{tictactoe:{misere:1, big4:1, big5:1}}};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:SAVE});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = (s, q) => (q || p).evaluate('(()=>{ const g = window.Arcade._dbg.ttt(); ' + s + ' })()');
 const shot = process.argv[2];
 const clipOf = q => (q || p).evaluate(() => { const r = document.querySelector('[data-gp=ttt-wrap]').getBoundingClientRect(); return {x:Math.max(0, r.left - 8), y:Math.max(0, r.top - 8), width:r.width + 16, height:r.height + 16}; });
 const snap = async (n, q) => { if (shot) await (q || p).screenshot({path:shot.replace('.png', '-' + n + '.png'), clip:await clipOf(q)}); };
 const openIt = async (q, a) => { await q.evaluate(a+`.open('tictactoe')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(250); } await q.waitForTimeout(600); };
 const cell = (i, q) => (q || p).evaluate(i => { const r = document.querySelectorAll('[data-gp=ttt-cell]')[i].getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; }, i);
 const click = async i => { const c = await cell(i); await p.mouse.click(c.x, c.y); };
 const steady = q => (q || p).evaluate(() => { Math._r = Math._r || Math.random; Math.random = () => .99; });
 const clean = t => !/[\u2190-\u21FF\u2460-\u27BF\u00D7\u2026\u2014]/.test(t) && !/\p{Extended_Pictographic}/u.test(t);
 const REC = q => (q || p).evaluate(() => localStorage.getItem('wl-ttt-rec'));
 const money = () => p.evaluate(`[${app}.P.tickets, ${app}.P.earned, (${app}.P.hi||{}).tictactoe || 0, JSON.stringify(${app}.P.stats||{}), JSON.stringify(${app}.P.plays||{})]`).then(v => v.join('|'));
 const info = q => (q || p).evaluate(() => document.querySelector('[data-gp=ttt-info]').textContent);
 const card = q => (q || p).evaluate(() => { const c = document.querySelector('[data-gp=ttt-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), sh = c.querySelector('[data-gp=ttt-shelf]'), B = c.parentNode.getBoundingClientRect(), bt = g => { const x = c.querySelector('[data-gp=' + g + ']'); return x ? x.dataset.have + x.dataset.on + (x.scrollWidth <= x.clientWidth + 1 ? '' : ' wide') : ''; }, go = c.querySelector('[data-gp=ttt-sgo], [data-gp=ttt-dgo], [data-gp=ttt-tgo]');
   return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, inside:r.left >= B.left && r.right <= B.right && r.top >= B.top && r.bottom <= B.bottom, shelf:sh ? sh.dataset.tier + ':' + [...sh.querySelectorAll('[data-cup]')].map(x => x.dataset.got + (x.querySelector('svg') ? '' : '!')).join('') : '', shelfFit:sh ? sh.scrollWidth <= sh.clientWidth + 1 : null,
     ribbon:bt('ttt-ribbon'), feather:bt('ttt-feather'), live:[...c.querySelectorAll('[data-live]')].map(x => x.dataset.live).join(), foc:[...c.querySelectorAll('[data-foc="1"]')].map(x => x.dataset.live).join(), go:go ? go.textContent : '', ask:go ? go.dataset.ask || '' : '', lock:(c.querySelector('[data-gp=ttt-tlock]') || {}).textContent || ''}; });
 const endQ = q => (q || p).evaluate(() => { const e = document.querySelector('[data-gp=ttt-end]'); if (!e) return null; const k = e.firstChild, B = document.querySelector('[data-gp=ttt-wrap]').getBoundingClientRect(), r = k.getBoundingClientRect();
   return {txt:e.textContent, news:[...e.querySelectorAll('[data-gp=ttt-news]')].map(x => x.textContent).join('|'), line:(e.querySelector('[data-gp=ttt-medline]') || {}).textContent, fit:r.top >= B.top && r.bottom <= B.bottom && k.firstChild.scrollWidth <= k.firstChild.clientWidth + 1, top:Math.round(r.top - B.top)}; });
 const plq = q => (q || p).evaluate(() => { const x = document.querySelector('[data-gp=ttt-plq]'); return {cups:x.dataset.cups, shelf:x.dataset.shelf, svg:x.querySelectorAll('svg').length, html:x.innerHTML}; });
 const marks = q => (q || p).evaluate(() => [...document.querySelectorAll('[data-gp=ttt-mark]')].map(m => m.dataset.p ? m.dataset.p + (/M0 -22 Q7\.5/.test(m.innerHTML) ? 'f' : /#B98A52/.test(m.innerHTML) ? 'n' : '?') : '').join(','));
 const WINB = "['X','X',null,'O','O',null,null,null,null]";
 const winRound = async () => { await click(2); await p.waitForTimeout(1500); };

 // a record file from before this build: the Trophy Match open, no cup yet, the Oars in use
 const OLD = {w:6, l:1, d:1, g:8, bs:2, v:{classic:{w:6, l:1, d:1}}, lk:'oar', sw:1, sl:1, sd:0, sg:2, sb:1, dg:1, dx:1, do:0, dd:0, tg:1, tw:0, tl:1, td:0};
 await p.evaluate(o => { localStorage.setItem('wl-ttt-rec', JSON.stringify(o)); localStorage.removeItem('wl-ttt-var'); }, OLD);
 await openIt(p, app); await steady();
 let r = await G('return g'), t, d, s, f;
 ok('an old record file loads unchanged and is not rewritten; no cup on the shelf; Press on a computer', r.mode == 'c' && (await REC()) == JSON.stringify(OLD) && r.cupT === 0 && r.CUPS.join() == '1,5,12' && r.TAPW == 'Press' && r.look == 'oar', r);
 await G('g.openHelp(5)'); await p.waitForTimeout(250); t = await card();
 ok('Trophy page: an empty shelf with three drawn cup places, the page fits inside the board, plain text', t && t.shelf == '0:000' && t.shelfFit && t.sh <= t.ch + 1 && t.inside && clean(t.txt) && /Cup shelf\. A bronze cup for 1 cup won, a silver one for 5, a gold one for 12\. Next: bronze at 1\./.test(t.txt), t);
 ok('Trophy page: Ribbons and Feathers both shut, neither is a Tab stop, the text names both', t.ribbon == '00' && t.feather == '00' && !/look-/.test(t.live) && /Win 2 cups to earn the Ribbons marks\. 5 cups earn the Feathers\./.test(t.txt), t);
 await snap(0);
 await p.click('[data-gp=ttt-feather]'); await p.waitForTimeout(120); r = await G('return g'); ok('the shut Feathers stay shut', r.look == 'oar' && r.help, r.look);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);

 // a match: the first cup puts the bronze cup on the shelf; nothing is paid
 const m0 = await money();
 await G('g.swapT()'); await p.waitForTimeout(400);
 r = await G('return g'); d = await plq();
 ok('a match starts; the CUPS card shows the empty place', r.mode == 't' && d.cups == '0' && d.shelf == '0' && d.svg == 1 && !(await p.$('[data-gp=ttt-cpban]')), {r:r.mode, d});
 await G("g.set(" + WINB + ", null, {tY:1, tC:0, tR:1})"); await winRound();
 r = await G('return g'); d = await endQ();
 ok('2 to 0: the round ends, no cup yet', r.tY == 2 && !r.tDone && d && d.news == '' && d.line == 'Cups won on this device: 0. Bronze cup at 1.' && d.fit, {r:[r.tY, r.tC, r.tR], d});
 await p.keyboard.press('Enter'); await p.waitForTimeout(250);
 f = await p.evaluate(() => { const x = document.querySelector('[data-gp=ttt-cpban]'); if (!x) return null; const q = x.getBoundingClientRect(), B = document.querySelector('[data-gp=ttt-wrap]').getBoundingClientRect(); return {txt:x.textContent, inside:q.left >= B.left && q.right <= B.right && q.top >= B.top}; });
 r = await G('return g');
 ok('the next round opens with a CUP POINT banner inside the board', f && f.txt == 'CUP POINT' && f.inside && r.tPoint == 'you' && r.tR == 2, {f, tp:r.tPoint});
 await snap(1);
 await p.waitForTimeout(1900); s = await info(); r = await G('return g');
 ok('the banner leaves; after the CPU opened the status line says whose cup point it is', !(await p.$('[data-gp=ttt-cpban]')) && s == 'Your move \u00b7 cup point for you' && r.s.filter(Boolean).length == 1, {s, b:r.s});

 // the card's Three Stones button asks twice while a match runs
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="2"]'); await p.waitForTimeout(200);
 await p.click('[data-gp=ttt-sgo]'); await p.waitForTimeout(150); t = await card(); r = await G('return g');
 ok('card, Play Three Stones in a running match: asks first, the card stays, the match goes on', t && t.go == 'Press again: the match is dropped' && t.ask == '1' && r.mode == 't' && r.help && t.sh <= t.ch + 1, {t, m:r.mode});
 await p.waitForTimeout(4200); t = await card(); r = await G('return g');
 ok('the question is gone after 4 seconds', t.go == 'Play Three Stones' && t.ask == '0' && r.mode == 't' && r.armed == null, {go:t.go, a:r.armed});
 await p.click('[data-tab="3"]'); await p.waitForTimeout(200); await p.click('[data-gp=ttt-dgo]'); await p.waitForTimeout(150); t = await card(); r = await G('return g');
 ok('card, Play with two players: asks first too', t.go == 'Press again: the match is dropped' && r.mode == 't', t.go);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); r = await G('return g');
 ok('Escape leaves the card, the match is still there with its score', r.mode == 't' && r.tY == 2 && !r.help, [r.mode, r.tY]);
 // win the cup
 await G("g.set(" + WINB + ", null, {})"); await winRound();
 r = await G('return g'); d = await endQ(); f = await plq();
 ok('the first cup: YOU TAKE THE CUP, the bronze cup goes on the shelf, the end card fits', r.tDone && r.rec.tw == 1 && r.cupT == 1 && d && d.news == 'Bronze cup on the shelf: 1 cup won' && d.line == 'Cups won on this device: 1. Silver cup at 5.' && d.fit && /YOU TAKE THE CUP/.test(d.txt), {d, rec:r.rec});
 ok('the CUPS card shows a bronze cup', f.cups == '1' && f.shelf == '1' && /#C98A4B/.test(f.html), f.html);
 ok('no new record field, nothing paid', Object.keys(JSON.parse(await REC())).sort().join() == Object.keys(OLD).sort().join() && (await money()) == m0, [await REC(), await money(), m0]);
 await snap(2);
 await p.keyboard.press('Enter'); await p.waitForTimeout(400); r = await G('return g');
 ok('a new match starts at 0 to 0 with no cup point', r.mode == 't' && r.tY == 0 && r.tC == 0 && r.tPoint == '' && !(await p.$('[data-gp=ttt-cpban]')), [r.tY, r.tC, r.tPoint]);
 // the card's button now really leaves (two presses), into Three Stones
 await G("g.set(['X',null,null,null,'O',null,null,null,null], null, {})");
 await G('g.openHelp(2)'); await p.waitForTimeout(200); await p.click('[data-gp=ttt-sgo]'); await p.waitForTimeout(150); await p.click('[data-gp=ttt-sgo]'); await p.waitForTimeout(400); r = await G('return g');
 ok('a second press leaves the match for Three Stones; the unfinished match is not counted', r.mode == 's' && !r.help && r.rec.tg == 2 && r.rec.tw == 1, [r.mode, r.rec]);
 await G('g.swap()'); await p.waitForTimeout(400);
 // outside a match the card's buttons go at once
 await G('g.openHelp(3)'); await p.waitForTimeout(200); await p.click('[data-gp=ttt-dgo]'); await p.waitForTimeout(400); r = await G('return g');
 ok('with no match running the card button goes at once (Two Players)', r.mode == 'd' && !r.help, r.mode);
 await G('g.swapD()'); await p.waitForTimeout(400);

 // the fifth cup: silver cup, the Feathers
 await G('g.recPut({tw:4, tg:5})'); await G('g.swapT()'); await p.waitForTimeout(400);
 await G("g.set(" + WINB + ", null, {tY:2, tC:2, tR:4})"); s = await info();
 ok('2 to 2: cup point for both', s == 'Your move \u00b7 cup point for both', s);
 await winRound(); r = await G('return g'); d = await endQ(); s = await marks();
 ok('the fifth cup: silver cup on the shelf and the Feathers, both named; the end card fits', r.rec.tw == 5 && r.cupT == 2 && d.news == 'Silver cup on the shelf: 5 cups won|New marks: Feathers' && d.line == 'Cups won on this device: 5. Gold cup at 12.' && d.fit && r.look == 'feather' && r.rec.lk == 'feather', {d, look:r.look});
 ok('the marks on the board are the Feathers at once (X crossed feathers, O a nest)', s == 'Xf,Xf,Xf,On,On,,,,', s);
 await snap(3);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300);
 await G('g.openHelp(5)'); await p.waitForTimeout(250); t = await card();
 ok('Trophy page with 5 cups: two cups on the shelf, Feathers in use, Ribbons earned, both Tab stops, the page fits', t.shelf == '2:110' && t.feather == '11' && t.ribbon == '10' && /look-ribbon,look-feather/.test(t.live) && t.sh <= t.ch + 1 && t.inside && /Next: gold at 12\./.test(t.txt) && /The Feathers are yours too\./.test(t.txt) && clean(t.txt), t);
 await snap(4);
 await p.click('[data-gp=ttt-ribbon]'); await p.waitForTimeout(250); t = await card(); r = await G('return g');
 ok('a click picks the Ribbons', r.look == 'ribbon' && t.ribbon == '11' && t.feather == '10', [r.look, t.ribbon, t.feather]);
 for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); if ((await card()).foc == 'look-feather') break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); t = await card(); r = await G('return g');
 ok('Tab and Enter pick the Feathers again; the ring stays', r.look == 'feather' && t.feather == '11' && t.foc == 'look-feather', [r.look, t]);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); f = await p.evaluate(() => { const c = document.querySelector('[data-gp=ttt-card]'), k = c.firstChild; return {looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look).join(), fit:k.scrollHeight <= k.clientHeight + 1}; });
 ok('the Tic-Tac-Toe page keeps its six mark sets and fits', f.looks == 'twig,oar,arrow,star,stone,leaf' && f.fit, f);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ask-twice wording on the board
 await G("g.set(['X',null,null,null,'O',null,null,null,null], null, {})"); await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(150); s = await info();
 ok('Leave match says Press on a computer', s == 'Press again: this match is dropped', s);

 // a reload: Tic-Tac-Toe again, the record and the look are kept
 const recB = await REC();
 await p.reload(); await p.waitForTimeout(5000); await openIt(p, app); await steady();
 r = await G('return g');
 ok('after a reload: Tic-Tac-Toe, the record as it was, the Feathers in use, the silver cup', r.mode == 'c' && (await REC()) == recB && r.look == 'feather' && r.cupT == 2 && r.rec.tw == 5, r.rec);
 await G('g.recPut({tw:12})'); await G('g.openHelp(5)'); await p.waitForTimeout(250); t = await card();
 ok('12 cups: the shelf is full, three cups, the page fits', t.shelf == '3:111' && /Your shelf is full\./.test(t.txt) && t.sh <= t.ch + 1, t);
 await snap(5);
 await p.keyboard.press('Escape');
 // 4 by 4 with the Feathers
 await p.click('[data-var=big4]'); await p.waitForTimeout(400); await G("g.set(['X','O',null,null,null,'X',null,null,null,null,'O',null,null,null,null,null], null, {})"); await p.waitForTimeout(200); await snap(6);
 r = await G('return g'); ok('the Feathers on 4 by 4', r.n == 4 && r.look == 'feather' && (await marks()).startsWith('Xf,On'), await marks());

 // a record file that cannot be read is left alone
 await p.evaluate(() => localStorage.setItem('wl-ttt-rec', '{oops'));
 await p.reload(); await p.waitForTimeout(5000); await openIt(p, app);
 await G('g.openHelp(5)'); await p.waitForTimeout(250); t = await card();
 ok('an unreadable record file: the page opens with an empty shelf and the file is left alone', t && t.shelf == '0:000' && (await REC()) == '{oops', [t && t.shelf, await REC()]);
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e1.length == 0, e1.slice(0, 4));
 await b.close();

 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}, save:SAVE}); const q = ph.p;
   await q.evaluate(o => { localStorage.setItem('wl-ttt-rec', JSON.stringify(o)); localStorage.removeItem('wl-ttt-var'); }, Object.assign({}, OLD, {tw:5, tg:6, g:12, lk:'ribbon'}));
   await openIt(q, ph.app); await steady(q);
   let g = await G('return g', q);
   ok('phone: the record loads, Tap on a phone', g.TAPW == 'Tap' && g.cupT == 2 && g.look == 'ribbon', [g.TAPW, g.cupT, g.look]);
   await G('g.openHelp(5)', q); await q.waitForTimeout(300); let t2 = await card(q);
   ok('phone: the Trophy page fits with the shelf and both mark buttons', t2 && t2.shelf == '2:110' && t2.shelfFit && t2.sh <= t2.ch + 1 && t2.inside && t2.ribbon == '11' && t2.feather == '10', t2);
   await snap(7, q);
   await q.tap('[data-gp=ttt-feather]'); await q.waitForTimeout(300); g = await G('return g', q); t2 = await card(q);
   ok('phone: a tap picks the Feathers', g.look == 'feather' && t2.feather == '11', [g.look, t2 && t2.feather]);
   await q.tap('[data-gp=ttt-tgo]'); await q.waitForTimeout(500); g = await G('return g', q);
   ok('phone: Play a Trophy Match starts a match', g.mode == 't' && !g.help, g.mode);
   await G("g.set(['X',null,null,null,'O',null,null,null,null], null, {tY:2, tC:1, tR:3})", q); await q.waitForTimeout(150); await snap(8, q);
   ok('phone: the status line with the cup point fits', await q.evaluate(() => { const i = document.querySelector('[data-gp=ttt-info]'); return i.textContent == 'Your move \u00b7 cup point for you' && i.scrollWidth <= i.clientWidth + 1; }), await info(q));
   await G('g.openHelp(2)', q); await q.waitForTimeout(250); await q.tap('[data-gp=ttt-sgo]'); await q.waitForTimeout(200); t2 = await card(q); g = await G('return g', q);
   ok('phone: the card button asks with Tap and fits on one line', t2 && t2.go == 'Tap again: the match is dropped' && g.mode == 't' && t2.sh <= t2.ch + 1 && await q.evaluate(() => { const x = document.querySelector('[data-gp=ttt-sgo]'); return x.getBoundingClientRect().height < 40; }), t2);
   await q.tap('[data-gp=ttt-sgo]'); await q.waitForTimeout(450); g = await G('return g', q);
   ok('phone: the second tap leaves for Three Stones', g.mode == 's', g.mode);
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
