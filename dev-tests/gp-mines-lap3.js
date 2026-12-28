// Games Polish, lap 3: Minesweeper (43x). The Daily Field (one seeded 12 by 12 field a day, its own records), the Sun Flag, the card's third tab, H / Q / Tab keys, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:base});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.mines, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r, s;
 const open = async (q, a) => { await q.evaluate(a+`.open('mines')`); await q.waitForTimeout(1500); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ms-screen]'); return s ? s.textContent : null; });
 const xy = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i);
 const click = async i => { const c = await xy(p, i); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(40); };
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['mines'] || null)`);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, a = document.activeElement; return {txt:k.textContent, page:k.dataset.page, sh:k.scrollHeight, ch:k.clientHeight, tabs:[...k.querySelectorAll('[data-tab]')].map(e => e.dataset.tab).join(), lock:!!k.querySelector('[data-gp=ms-dlock]'), go:!!k.querySelector('[data-gp=ms-dgo]'), pic:k.querySelectorAll('[data-gp=ms-dpic] rect').length, day:(k.querySelector('[data-gp=ms-dpic] text')||{}).textContent, rec:(k.querySelector('[data-gp=ms-drec]')||{}).textContent, sks:[...k.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join(), foc:a && k.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk-' + a.dataset.sk : a.dataset.gp || a.tagName) : null}; });
 const wshot = async n => { if (shot) { const w = await p.$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-'+n+'.png')}); } };
 const A3 = [0,1,2,3,4,5,6,7,8,9,90,91,92,93];           // 10 by 10: one click on 55 clears it
 const A1 = [30,31,32,33,34,35,36,37,38,39,0,2,20,22];   // 10 by 10: a click on 55 opens 60 tiles
 const clearAll = q => q.evaluate(() => { const h = window.Arcade._dbg.mines; for (let i = 0; i < 400; i++) { const g = h.gp(); if (g.st != 'play' || i >= g.bits.length) break; if (!(g.bits[i] & 3)) h.act(i); } });
 const mineSet = g => g.bits.map((v, i) => v & 1 ? i : -1).filter(i => i >= 0).join();
 const again = async () => { await p.waitForTimeout(1900); await p.keyboard.press('Space'); await p.waitForTimeout(300); };
 // the code itself
 const src = fs.readFileSync(__dirname + '/../games-skill.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('mines'"), src.indexOf("\n}});", src.indexOf("A.register('mines'")));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk));
 await open(p, app); await H('h.set({day:"2026-12-25"})');
 // locked
 r = await p.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), bs = ['help','ms-mode','ms-daily'].map(k => document.querySelector('[data-gp='+k+']')), rs = bs.map(e => e.getBoundingClientRect()), d = bs[2]; return {t:d.textContent, open:d.dataset.open, lock:!!d.querySelector('svg rect'), row:rs.every(q => Math.abs(q.top - rs[0].top) < 2), inside:rs[0].left > w.left + 12 && rs[2].right < w.right - 12}; });
 ok('the start screen has a Daily Field button with a drawn padlock; the three buttons sit on one line inside the board', r.t == 'Daily Field' && r.open == '0' && r.lock && r.row && r.inside, r);
 await wshot('0');
 await p.click('[data-gp=ms-daily]'); await p.waitForTimeout(200); r = await card(p);
 ok('locked, the button opens the Daily Field page: it says why, shows a drawn field with the day, has no play button', r && r.page == 'daily' && r.lock && !r.go && r.pic > 140 && r.day == '25' && r.tabs == '0,1,2,3' && /cleared 3 Minesweeper fields\. You have cleared 0/.test(r.txt) && /12 by 12 tiles with 22 mines/.test(r.txt) && /field of December 25/.test(r.txt) && /nothing to your arcade score or tickets/.test(r.txt) && /today not cleared yet · days cleared 0/.test(r.rec) && (await H('return g')).st == 'ready', r);
 ok('the Daily Field page fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 await wshot('1');
 await p.click('[data-tab="0"]'); await p.waitForTimeout(150); r = await card(p);
 const sk = await p.evaluate(() => [...document.querySelectorAll('[data-sk]')].map(e => { const q = e.getBoundingClientRect(); return {w:Math.round(q.width), h:Math.round(q.height), over:e.scrollWidth > e.clientWidth + 1}; }));
 ok('the How to play page: the Keys line names Q and H, six flags of one size on one line each, and it still fits', r && /F flags, H opens this card\./.test(r.txt) && /The round button or Q stops the clock/.test(r.txt) && r.sks == 'plain1,leaf0,camp0,star0,flower0,sun0,crown0' && /3 Daily Fields/.test(r.txt) && r.sh <= r.ch + 1 && sk.length == 7 && sk.every(q => Math.abs(q.w - sk[0].w) < 5 && q.h == sk[0].h && !q.over), {sh:r.sh, ch:r.ch, sk});
 await wshot('2');
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, the game stays open', !(await card(p)) && (await H('return g')).st == 'ready');
 // keys on the card
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await card(p); ok('H opens How to play on the start screen', r && r.page == 'how' && (await H('return g')).kbFoc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter straight after H closes the card and starts nothing', !(await card(p)) && (await H('return g')).st == 'ready');
 await p.keyboard.press('H'); await p.waitForTimeout(150); await p.keyboard.press('Tab'); r = await card(p); ok('capital H opens it too; Tab goes to the first tab', r && r.foc == 'tab0', r && r.foc);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await card(p);
 ok('Tab, Tab, Enter turns to the Daily Field page and the focus stays on its tab', r && r.page == 'daily' && r.foc == 'tab2', r && {p:r.page, f:r.foc});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await card(p);
 ok('Shift+Tab and Space turn to the Big Meadow page', r && r.page == 'meadow' && r.foc == 'tab1', r && {p:r.page, f:r.foc});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); r = await card(p); ok('Shift+Tab wraps round to Got it (locked things are skipped)', r && r.foc == 'gotit', r && r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter on Got it closes the card', !(await card(p)) && (await H('return g')).st == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(100); await p.click('[data-tab="1"]'); await p.waitForTimeout(100); await p.keyboard.press('Space'); await p.waitForTimeout(150);
 ok('after a mouse click on a tab, Space closes the card as before', !(await card(p)) && (await H('return g')).st == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(100); await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes an open card', !(await card(p)));
 // keys in play
 const t0 = await tix();
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H does nothing during play', !(await card(p)) && (await H('return g')).st == 'play');
 await p.keyboard.press('q'); await p.waitForTimeout(100); r = await H('return g'); ok('Q pauses: the field is covered', r.paused && /PAUSED/.test(await scr(p)));
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await card(p); ok('H opens the card in a pause; the Daily Field page has no play button there', r && r.page == 'how'); await p.click('[data-tab="2"]'); await p.waitForTimeout(100); r = await card(p); ok('no play button on the Daily Field page in a pause', r && r.page == 'daily' && !r.go);
 await p.keyboard.press('Escape'); await p.waitForTimeout(100); await H('h.set({padT:0})'); await p.keyboard.press('Q'); await p.waitForTimeout(100); r = await H('return g'); ok('Q goes on from the pause', !r.paused && r.st == 'play' && r.opened == 60, {p:r.paused});
 await click(30); await p.waitForTimeout(1500); ok('that field ends on a mine (BOOM)', /BOOM/.test(await scr(p)));
 // the lock chain: three cleared fields
 for (let n = 1; n <= 3; n++) { await again(); await H('return h.lay(' + JSON.stringify(A3) + ')'); await click(55); await p.waitForTimeout(1500); s = await scr(p);
  if (n == 2) ok('the second cleared field opens the Big Meadow only', /The Big Meadow is open!/.test(s) && !/Daily Field is open/.test(s) && (await p.evaluate(() => document.querySelector('[data-gp=ms-daily]').dataset.open)) == '0', s);
  if (n == 3) ok('the third cleared field says The Daily Field is open!', /FIELD CLEARED/.test(s) && /The Daily Field is open!/.test(s) && (await H('return g')).dOpen, s); }
 await wshot('3');
 const rec0 = (await H('return g')).rec, t2 = await tix(), l2 = await live(), sv2 = await saved();
 ok('Minesweeper itself paid as before (three cleared fields, tickets went up)', rec0.g == 3 && t2 > t0 && !rec0.dc && !rec0.dp, {g:rec0.g, t0, t2});
 await p.waitForTimeout(750); await p.click('[data-gp=ms-daily]'); await p.waitForTimeout(250); r = await H('return g'); s = await scr(p);
 ok('open, the button leads to the DAILY FIELD screen with the date', r.st == 'ready' && r.daily && r.big && /DAILY FIELD/.test(s) && /The field of December 25/.test(s) && /12 by 12 tiles · 22 mines/.test(s) && /MINES 22/.test(await p.evaluate(() => document.querySelector('[data-gp=ms-left]').textContent)) && (await p.evaluate(() => document.querySelector('[data-gp=ms-mode]').textContent)) == 'Minesweeper' && !(await p.$('[data-gp=ms-daily]')), {s, st:r.st});
 await wshot('4');
 await p.keyboard.press('Space'); await p.waitForTimeout(600); r = await H('return g');
 const fit = await p.evaluate(() => { const g = document.querySelector('[data-gp=ms-grid]'), cs = [...document.querySelectorAll('[data-gp=ms-cell]')], cov = cs.find(c => c.dataset.s == 'c'); return {n:cs.length, mode:g.dataset.mode, col:getComputedStyle(cov).backgroundColor}; });
 ok('a 12 by 12 field with 22 mines, the first patch already open, morning-green tiles, the clock ready', r.st == 'play' && r.N == 12 && r.M == 22 && r.daily && !r.first && r.opened >= 9 && r.bits.filter(v => v & 1).length == 22 && r.bits.every(v => (v & 3) != 3) && fit.n == 144 && fit.mode == 'd' && /^rgb\((143, 178, 87|157, 191, 98)\)$/.test(fit.col), {o:r.opened, fit, m:r.bits.filter(v => v & 1).length});
 const day1 = mineSet(r), op1 = r.opened;
 ok('the Daily Field is never the saved game, and the arcade score, tickets and saved slot do not move', (await H('return h.snap()')) == null && (await tix()) == t2 && (await live()) == l2 && (await saved()) == sv2, {t:await tix(), t2, l:await live(), l2});
 await p.waitForTimeout(400); await wshot('5');
 await p.keyboard.press('q'); await p.waitForTimeout(100); ok('Q pauses the Daily Field', (await H('return g')).paused); await H('h.set({padT:0})'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
 // a mine: nothing cleared
 const mine = +day1.split(',')[0]; await click(mine); await p.waitForTimeout(1600); r = await H('return g'); s = await scr(p);
 ok('a mine ends it: BOOM, played 1, no day cleared; the end screen offers the same field again', r.st == 'over' && /BOOM/.test(s) && /Same field again/.test(s) && r.rec.dp == 1 && !r.rec.dc && r.rec.g == 3 && r.rec.pl == rec0.pl && r.rec.bo == rec0.bo, {s, rec:r.rec});
 await p.waitForTimeout(750); await p.keyboard.press('Space'); await p.waitForTimeout(600); r = await H('return g');
 ok('Same field again: the very same mines and the same open patch', r.st == 'play' && r.daily && mineSet(r) == day1 && r.opened == op1, {o:r.opened, op1});
 await H('h.set({t:80})'); await clearAll(p); await p.waitForTimeout(1600); r = await H('return g'); s = await scr(p);
 ok('cleared: DAILY FIELD CLEARED, the day counts, its own records', r.st == 'over' && /DAILY FIELD CLEARED/.test(s) && /1:20 on the clock · score 1210/.test(s) && /Best time today: 1:20/.test(s) && /Daily Fields cleared: 1/.test(s) && !/in a row/.test(s) && r.rec.dc == 1 && r.rec.ds == 1 && r.rec.db == 1 && r.rec.dd == '2026-12-25' && r.rec.dt.t == 80 && r.rec.df == 80 && r.rec.dbs == 1210 && r.rec.dp == 2 && r.dToday == 80, {s, rec:r.rec});
 await wshot('6');
 await p.waitForTimeout(750); await p.keyboard.press('Space'); await p.waitForTimeout(600); await H('h.set({t:60})'); await clearAll(p); await p.waitForTimeout(1600); r = await H('return g'); s = await scr(p);
 ok('the same day again, faster: a new best time for today, the day is not counted twice', /A new best time for today!/.test(s) && r.rec.dc == 1 && r.rec.ds == 1 && r.rec.dt.t == 60 && r.rec.df == 60 && r.rec.dp == 3, {s, rec:r.rec});
 await p.waitForTimeout(750); await p.keyboard.press('Space'); await p.waitForTimeout(600); await H('h.set({t:200})'); await clearAll(p); await p.waitForTimeout(1600); r = await H('return g');
 ok('a slower clear keeps the best time', r.rec.dt.t == 60 && r.rec.df == 60 && r.rec.dc == 1 && /Best time today: 1:00/.test(await scr(p)), r.rec);
 // the next day
 await p.waitForTimeout(750); await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(200); await H('h.set({day:"2026-12-26"})'); await p.click('[data-gp=ms-daily]'); await p.waitForTimeout(250); s = await scr(p);
 ok('the next day: a new date on the screen and yesterday is not today', /The field of December 26/.test(s) && /Its own records/.test(s) && (await H('return g')).dToday == null && (await H('return g')).dRun == 1, s);
 await p.keyboard.press('Space'); await p.waitForTimeout(600); r = await H('return g'); ok('a different field on a different day', mineSet(r) != day1 && r.bits.filter(v => v & 1).length == 22);
 await H('h.set({t:90})'); await clearAll(p); await p.waitForTimeout(1600); r = await H('return g'); s = await scr(p);
 ok('two days running: 2 days in a row, no flag yet', /Daily Fields cleared: 2 · 2 days in a row/.test(s) && r.rec.dc == 2 && r.rec.ds == 2 && r.rec.db == 2 && r.rec.df == 60 && r.look != 'sun', {s, rec:r.rec});
 // a skipped day
 await p.waitForTimeout(750); await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(200); await H('h.set({day:"2026-12-28"})'); r = await H('return g'); ok('after a skipped day the row shows 0, the most stays 2', r.dRun == 0 && r.rec.db == 2);
 await p.click('[data-gp=ms-daily]'); await p.waitForTimeout(250); await p.keyboard.press('Space'); await p.waitForTimeout(600); await H('h.set({t:100})'); await clearAll(p); await p.waitForTimeout(1600); r = await H('return g'); s = await scr(p);
 ok('the third day cleared earns the Sun Flag and puts it on; the row starts again at 1', /New flag: Sun Flag!/.test(s) && /Daily Fields cleared: 3/.test(s) && !/in a row/.test(s) && r.rec.dc == 3 && r.rec.ds == 1 && r.rec.db == 2 && r.look == 'sun', {s, rec:r.rec, look:r.look});
 ok('Minesweeper records, the arcade score, tickets and the saved slot still have not moved', r.rec.g == 3 && r.rec.pl == rec0.pl && r.rec.op == rec0.op && JSON.stringify(r.rec.gd) == JSON.stringify(rec0.gd) && JSON.stringify(r.rec.bt) == JSON.stringify(rec0.bt) && JSON.stringify(r.rec.bs) == JSON.stringify(rec0.bs) && r.rec.bw == rec0.bw && r.rec.ws == rec0.ws && !r.rec.mp && (await tix()) == t2 && (await live()) == l2 && (await saved()) == sv2, {rec:r.rec, t:await tix(), t2});
 await p.waitForTimeout(750); await p.keyboard.press('h'); await p.waitForTimeout(200); r = await card(p);
 ok('H on a Daily Field end screen opens its page with the records', r && r.page == 'daily' && /today cleared in 1:40 · days cleared 3 · days in a row 1 \(most 2\) · fastest ever 1:00/.test(r.rec) && !r.go && r.sh <= r.ch + 1, r && r.rec);
 await wshot('7');
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await card(p);   /* 47j: one more tab (Medals) */
 ok('on the How to play page Tab reaches the earned flags, and the page still fits with real records', r && r.page == 'how' && r.foc == 'sk-plain' && r.sh <= r.ch + 1 && r.sks == 'plain1,leaf1,camp0,star0,flower0,sun1,crown0', r && {f:r.foc, s:r.sks});
 await p.evaluate(() => document.querySelector('[data-sk=leaf]').focus()); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await card(p); ok('Enter on a flag picks it and the focus stays on it', (await H('return g')).look == 'leaf' && r.foc == 'sk-leaf', r.foc);
 await p.evaluate(() => document.querySelector('[data-sk=sun]').focus()); await p.keyboard.press('Space'); await p.waitForTimeout(150); ok('Space picks the Sun Flag again', (await H('return g')).look == 'sun');
 await wshot('8');
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // back to Minesweeper
 await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(250); r = await H('return g'); s = await scr(p);
 ok('the button leads back to the Minesweeper start screen', r.st == 'ready' && !r.big && !r.daily && /MINESWEEPER/.test(s) && /10 by 10 tiles · 14 mines/.test(s), {s});
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); r = await H('return g');
 const fl = await p.evaluate(() => { window.Arcade._dbg.mines.alt(30); return document.querySelector('[data-gp=ms-cell][data-i="30"]').innerHTML.includes('#8FC3D8'); });
 ok('Minesweeper plays as before (10 by 10, score to the arcade, a save) and plants the Sun Flag', r.N == 10 && r.opened == 60 && !r.big && (await live()) == 300 && !!(await H('return h.snap()')) && fl, {N:r.N, l:await live(), fl});
 await p.waitForTimeout(400); await wshot('9');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g');
 ok('after a reload the daily records, the flag and the saved Minesweeper field are all there', r.rec.dc == 3 && r.rec.db == 2 && r.rec.df == 60 && r.rec.dp == 6 && r.rec.g == 3 && r.look == 'sun' && r.keep && /WELCOME BACK/.test(await scr(p)) && !(await p.$('[data-gp=ms-daily]')), r.rec);
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 await b.close();
 // an old record file (lap 1 and lap 2 fields only) and a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-mines-rec', JSON.stringify({g:5, gd:{'10':5}, bt:{'10':33}, bs:{'10':1265}, op:900, bo:4, pl:9, sv:1, ws:2, bw:3, sk:'leaf', mc:1, mf:99, mb:1300, mp:2})));
 await open(q, M.app); r = await HM('return g');
 ok('phone: an old record file loads unchanged and the Daily Field is open', r.rec.g == 5 && r.rec.bt['10'] == 33 && r.rec.mc == 1 && r.rec.mf == 99 && r.look == 'leaf' && r.dOpen && !r.rec.dc, r.rec);
 r = await q.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), rs = ['help','ms-mode','ms-daily'].map(k => document.querySelector('[data-gp='+k+']').getBoundingClientRect()); return {row:rs.every(z => Math.abs(z.top - rs[0].top) < 2), inside:rs[0].left >= w.left && rs[2].right <= w.right, h:Math.round(rs[2].height * (w.width / 480))}; });
 ok('phone: the three buttons sit on one line inside the board', r.row && r.inside, r);
 await q.tap('[data-gp=ms-daily]'); await q.waitForTimeout(300); s = await scr(q); ok('phone: a tap opens the DAILY FIELD screen', /DAILY FIELD/.test(s) && /The field of /.test(s), s);
 await q.tap('[data-gp=help]'); await q.waitForTimeout(250); r = await card(q); ok('phone: How to play opens from the DAILY FIELD screen', !!r); await q.tap('[data-tab="2"]'); await q.waitForTimeout(200); r = await card(q);
 ok('phone: the Daily Field page fits without scrolling', r && r.page == 'daily' && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 if (shot) { const w = await q.$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-m1.png')}); }
 await q.tap('[data-gp=gotit]'); await q.waitForTimeout(200);
 await q.evaluate(() => [...document.querySelectorAll('[data-gp=ms-screen] button')].find(x => x.textContent == 'Start').click()); await q.waitForTimeout(600); r = await HM('return g');
 ok('phone: Start gives the 12 by 12 field with its open patch', r.st == 'play' && r.daily && r.N == 12 && r.opened >= 9, {st:r.st, o:r.opened});
 const cv = await q.evaluate(() => { const c = [...document.querySelectorAll('[data-gp=ms-cell]')].find(c => c.dataset.s == 'c'), z = c.getBoundingClientRect(); return {i:+c.dataset.i, x:z.left + z.width/2, y:z.top + z.height/2, w:z.width}; });
 await q.evaluate(() => { const h = window.Arcade._dbg.mines, g = h.gp(); window.__safe = g.bits.findIndex(v => !(v & 3)); });
 const si = await q.evaluate(() => window.__safe), c2 = await xy(q, si), o0 = r.opened; await q.touchscreen.tap(c2[0], c2[1]); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap opens a tile of the Daily Field', r.opened > o0 && r.st == 'play', {o:r.opened, o0, w:cv.w});
 if (shot) { const w = await q.$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-m2.png')}); }
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
