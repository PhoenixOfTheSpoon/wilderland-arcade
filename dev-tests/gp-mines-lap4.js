// Games Polish, lap 4: Minesweeper (45n). Medals for the Big Meadow (fastest time) and the Daily Field (days cleared) read from old records, the Crown flag, Maybe marks (a ? on a tile), the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const OLD = {g:5,gd:{'10':5},bt:{'10':80},bs:{'10':1200},op:300,bo:2,pl:7,sv:0,ws:1,bw:3,sk:'leaf',mc:2,mf:250,mb:1500,mp:4,dc:6,dd:'2026-12-20',ds:1,db:3,dt:{k:'2026-12-20',t:100},df:100,dbs:1300,dp:8};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:base});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.mines, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r, s;
 const open = async (q, a) => { await q.evaluate(a+`.open('mines')`); await q.waitForTimeout(1500); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ms-screen]'); return s ? s.textContent : null; });
 const fit = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), s = document.querySelector('[data-gp=ms-screen]'); if (!s) return null; const all = [...s.querySelectorAll('div,button')].filter(e => e.textContent && !e.querySelector('div,button')); const m = s.querySelector('[data-gp=ms-smed]'); if (m) all.push(m);
   const bs = ['help','ms-mode','ms-daily'].map(k => s.querySelector('[data-gp='+k+']')).filter(Boolean).map(e => e.getBoundingClientRect());
   return {inside:all.every(e => { const q = e.getBoundingClientRect(); return q.left >= w.left + 8 && q.right <= w.right - 8 && q.top >= w.top + 8 && q.bottom <= w.bottom - 8; }), row:bs.every(q => Math.abs(q.top - bs[0].top) < 2), smed:m ? m.dataset.medal : null, mm:(s.querySelector('[data-gp=ms-mode]')||{dataset:{}}).dataset.med, dm:(s.querySelector('[data-gp=ms-daily]')||{dataset:{}}).dataset.med}; });
 const xy = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i);
 const click = async (i, btn) => { const c = await xy(p, i); await p.mouse.click(c[0], c[1], {button:btn || 'left'}); await p.waitForTimeout(40); };
 const mark = (q, i) => q.evaluate(i => document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').dataset.s, i);
 const tix = () => p.evaluate(app+'.state.tickets'), saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['mines'] || null)`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-mines-rec'));
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, a = document.activeElement, md = k.querySelector('[data-gp=ms-mmed],[data-gp=ms-dmed]'), kr = k.getBoundingClientRect();
   return {txt:k.textContent, page:k.dataset.page, sh:k.scrollHeight, ch:k.clientHeight, sks:[...k.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join(), skOver:[...k.querySelectorAll('[data-sk]')].some(e => e.scrollWidth > e.clientWidth + 1), skH:[...new Set([...k.querySelectorAll('[data-sk]')].map(e => Math.round(e.getBoundingClientRect().height)))].length,
     med:md ? {m:md.dataset.medal, got:[...md.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join(''), in:[...md.children].every(e => { const q = e.getBoundingClientRect(); return q.left >= kr.left && q.right <= kr.right - 8; }), over:md.scrollWidth > md.clientWidth + 1, t:md.textContent} : null,
     qm:(k.querySelector('[data-gp=ms-qm]')||{dataset:{}}).dataset.on, note:(() => { const n = k.querySelector('[data-gp=ms-qnote]'); if (!n) return null; const q = n.getBoundingClientRect(), u = k.querySelector('[data-gp=ms-qm]').getBoundingClientRect(), fl = n.parentNode.getBoundingClientRect(); return {h:Math.round(q.height), gap:Math.round(u.left - q.right), l:Math.round(q.left - fl.left), ok:q.height <= u.height + 2 && u.left >= q.right && q.left - fl.left > 38}; })(), pics:k.querySelector('[data-gp=ms-pics]') ? k.querySelector('[data-gp=ms-pics]').scrollWidth <= k.querySelector('[data-gp=ms-pics]').clientWidth + 1 : null,
     foc:a && k.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk-' + a.dataset.sk : a.dataset.gp || a.tagName) : null}; });
 const wshot = async (n, q) => { if (shot) { const w = await (q || p).$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-'+n+'.png')}); } };
 const A1 = [30,31,32,33,34,35,36,37,38,39,0,2,20,22];   // 10 by 10: a click on 55 opens 60 tiles
 const BIG = [...Array(34)].map((_, i) => i);            // 14 by 14: mines in the first 34 tiles
 const clearAll = q => q.evaluate(() => { const h = window.Arcade._dbg.mines; for (let i = 0; i < 400; i++) { const g = h.gp(); if (g.st != 'play' || i >= g.bits.length) break; if (!(g.bits[i] & 3)) h.act(i); } });
 const again = async () => { await p.waitForTimeout(1900); await p.keyboard.press('Space'); await p.waitForTimeout(300); };
 // the code itself
 const src = fs.readFileSync(__dirname + '/../games-skill.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('mines'"), src.indexOf("\n}});", src.indexOf("A.register('mines'")));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk));
 // an old record file
 await p.evaluate(o => localStorage.setItem('wl-mines-rec', JSON.stringify(o)), OLD);
 await open(p, app); await H('h.set({day:"2026-12-25"})'); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten; silver from the old fastest meadow, silver from 6 old days, no Crown', (await recLS(p)) == JSON.stringify(OLD) && r.medM == 2 && r.medD == 2 && !r.crown && r.look == 'leaf' && r.qm == 0 && r.looks.join() == 'plain,leaf,camp,star,flower,sun,crown', {m:r.medM, d:r.medD, c:r.crown});
 r = await fit(p); ok('the start screen: both side buttons show a medal, the three buttons sit on one line inside the board', r && r.inside && r.row && r.mm == '2' && r.dm == '2', r);
 await wshot('0');
 // the card
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await card(p);
 ok('How to play: seven flags of one height on one line each, the Crown shut, a Maybe mark picture and line, Maybe marks off, and the page fits', r && r.page == 'how' && r.sks == 'plain1,leaf1,camp0,star0,flower1,sun1,crown0' && !r.skOver && r.skH == 1 && /CrownGold medal/.test(r.txt) && /A second flag press leaves a \? on it\./.test(r.txt) && r.note && r.note.ok && /Maybe mark/.test(r.txt) && r.qm == '0' && r.pics && r.sh <= r.ch + 1, r && {s:r.sks, o:r.skOver, h:r.skH, sh:r.sh, ch:r.ch, q:r.qm, p:r.pics, n:r.note, t:r.txt.slice(-420)});
 await wshot('1');
 const seq = []; for (let i = 0; i < 11; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the card only: tabs, the Maybe marks switch, the open flags, Got it, and round again', seq.join() == 'tab0,tab1,tab2,tab3,ms-qm,sk-plain,sk-leaf,sk-flower,sk-sun,gotit,tab0', seq);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); r = await card(p);
 ok('Shift+Tab walks back to the switch', r.foc == 'ms-qm', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await card(p); s = JSON.parse(await recLS(p));
 ok('Enter switches Maybe marks on: the card stays, the focus stays, the record file gains only qm', r && r.qm == '1' && r.foc == 'ms-qm' && s.qm === 1 && JSON.stringify(Object.assign({}, s, {qm:undefined})) == JSON.stringify(OLD), s);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the Big Meadow page: a Medals row with bronze and silver, the Crown named, and it fits', r && r.page == 'meadow' && r.med && r.med.m == '2' && r.med.got == '110' && r.med.in && !r.med.over && /Bronze: clear it/.test(r.med.t) && /Silver: 5:00 or less/.test(r.med.t) && /Gold: 3:00 or less/.test(r.med.t) && /A gold medal opens the Crown flag/.test(r.txt) && r.sh <= r.ch + 1, r && {m:r.med, sh:r.sh, ch:r.ch});
 await wshot('2');
 await p.click('[data-tab="2"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the Daily Field page: a Medals row (1, 5 and 12 days), and it fits', r && r.page == 'daily' && r.med && r.med.m == '2' && r.med.got == '110' && r.med.in && !r.med.over && /Bronze: 1 day cleared/.test(r.med.t) && /Silver: 5 days/.test(r.med.t) && /Gold: 12 days/.test(r.med.t) && r.sh <= r.ch + 1, r && {m:r.med, sh:r.sh, ch:r.ch});
 await wshot('3');
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card', !(await card(p)));
 // Maybe marks in play
 const t0 = await tix();
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); r = await H('return g');
 ok('a field starts as before (60 tiles open, 300 points)', r.st == 'play' && r.opened == 60 && (await p.evaluate(app+'.state.liveScore||0')) == 300, r.opened);
 await click(30, 'right'); const m1 = await mark(p, 30); r = await H('return g'); const f1 = r.flags;
 await click(30, 'right'); const m2 = await mark(p, 30); r = await H('return g');
 ok('a right-click plants a flag; a second one leaves a drawn question mark that is not counted as a flag', m1 == 'f' && f1 == 1 && m2 == 'q' && r.flags == 0 && (await p.evaluate(() => !!document.querySelector('[data-gp=ms-cell][data-i="30"] svg'))) && (await p.evaluate(() => document.querySelector('[data-gp=ms-left]').textContent)) == 'MINES 14', {m1, m2, f:r.flags});
 await wshot('4');
 await click(1, 'right'); await click(1, 'right'); s = JSON.parse(await H('return JSON.stringify(h.snap())'));
 ok('the snapshot keeps its old fields and gains qm (the marked tiles)', s && s.N == 10 && s.M == 14 && Array.isArray(s.cells) && s.cells.length == 100 && typeof s.sh == 'number' && Array.isArray(s.sc) && typeof s.cl == 'number' && JSON.stringify(s.qm) == '[1,30]' && Object.keys(s).join() == 'N,M,t,hard,cells,sh,sc,cl,qm', s && Object.keys(s));
 await click(1); r = await H('return g'); ok('a tile with a question mark can still be opened', r.nums[1] >= 0 && (await mark(p, 1)) == 'o' && r.st == 'play', r.nums[1]);
 await click(21, 'right'); await click(21, 'right'); await click(21, 'right'); ok('a third press clears the tile again', (await mark(p, 21)) == 'c');
 // close and reload: the mark is in the save
 await p.keyboard.press('Escape'); await p.waitForTimeout(900); s = JSON.parse(await saved(p)); const sv = s && (s.cells ? s : s.s || s.d || s);
 ok('closing the game saves the field with its mark', !!s && /"qm":\[30\]/.test(JSON.stringify(s)), s && Object.keys(s));
 await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await H('h.set({day:"2026-12-25"})');
 ok('after a reload the saved field waits', /WELCOME BACK/.test(await scr(p)) && (await H('return g')).keep);
 await p.keyboard.press('Space'); await p.waitForTimeout(400); r = await H('return g');
 ok('Resume: the question mark is back, the open tiles and the switch too', r.st == 'play' && r.opened >= 61 && (await mark(p, 30)) == 'q' && r.qm == 1 && r.flags == 0, {o:r.opened, q:r.qm});
 await click(30, 'right'); ok('one more press clears the mark', (await mark(p, 30)) == 'c');
 await click(30); await p.waitForTimeout(2200); ok('that field ends on a mine (BOOM) and pays as before', /BOOM/.test(await scr(p)));
 // Maybe marks off again: flags work as they always did
 await p.waitForTimeout(900); await p.keyboard.press('h'); await p.waitForTimeout(150); await p.click('[data-gp=ms-qm]'); await p.waitForTimeout(100); r = await card(p); ok('the switch goes off with a click', r.qm == '0' && JSON.parse(await recLS(p)).qm === 0); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await again(); await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); await click(30, 'right'); const o1 = await mark(p, 30); await click(30, 'right'); const o2 = await mark(p, 30); s = JSON.parse(await H('return JSON.stringify(h.snap())'));
 ok('with Maybe marks off a flag comes off with one press, and the snapshot has no qm field', o1 == 'f' && o2 == 'c' && Object.keys(s).join() == 'N,M,t,hard,cells,sh,sc,cl', {o1, o2});
 await click(30); await p.waitForTimeout(2200);
 // the Big Meadow: gold and the Crown
 await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(300); s = await scr(p); r = await fit(p);
 ok('the Big Meadow start screen shows the silver medal and names the next one', /BIG MEADOW/.test(s) && /Gold medal: clear it in 3:00 or less\./.test(s) && r.smed == '2' && r.inside, {s, r});
 await wshot('5');
 const t1 = await tix(), sv1 = await saved(p);
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.set({t:260})'); await clearAll(p); await p.waitForTimeout(2200); s = await scr(p); r = await H('return g');
 ok('a slower clear (4:20) keeps the old fastest time and the silver medal; no medal news, the next medal is named', r.rec.mf == 250 && r.medM == 2 && r.rec.mc == 3 && !/medal!/.test(s) && /Next: Gold medal: clear it in 3:00 or less\./.test(s) && !r.crown, {s, mf:r.rec.mf});
 await again(); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.set({t:170})'); await clearAll(p); await p.waitForTimeout(2200); s = await scr(p); r = await H('return g'); const f = await fit(p);
 ok('a clear in 2:50 earns the gold medal: named on the end screen with a drawn medal, the Crown flag is new and put on', r.rec.mf == 170 && r.medM == 3 && r.crown && r.look == 'crown' && /Gold medal!/.test(s) && /New flag: Crown!/.test(s) && /A new fastest Big Meadow!/.test(s) && !/Next:/.test(s) && f.smed == '3' && f.inside, {s, f, look:r.look});
 await wshot('6');
 ok('the meadow paid nothing, touched no saved field and added no record field', (await tix()) == t1 && (await saved(p)) == sv1 && Object.keys(r.rec).sort().join() == Object.keys(OLD).concat('qm').sort().join(), Object.keys(r.rec));
 await again(); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.alt(0)'); await p.waitForTimeout(100);
 ok('the Crown flag is drawn on the field', (await mark(p, 0)) == 'f' && (await p.evaluate(() => /#8E2F2B/.test(document.querySelector('[data-gp=ms-cell][data-i="0"]').innerHTML))));
 await wshot('7');
 await H('h.set({t:400})'); await clearAll(p); await p.waitForTimeout(2200); r = await H('return g'); ok('a worse meadow lowers nothing: gold and the Crown stay', r.rec.mf == 170 && r.medM == 3 && r.look == 'crown' && r.crown, r.rec);
 // the Daily Field: days cleared
 await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(300); await p.click('[data-gp=ms-daily]'); await p.waitForTimeout(300); s = await scr(p); r = await fit(p);
 ok('the Daily Field start screen shows the silver medal and the days still needed', /DAILY FIELD/.test(s) && /Gold medal: 12 days cleared\. You have 6\./.test(s) && r.smed == '2' && r.inside, {s, r});
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await clearAll(p); await p.waitForTimeout(2200); s = await scr(p); r = await H('return g'); const f2 = await fit(p);
 ok('a cleared day counts once: 7 days, still silver, the next medal named, everything inside the board', r.rec.dc == 7 && r.medD == 2 && /DAILY FIELD CLEARED/.test(s) && /Next: Gold medal: 12 days cleared\. You have 7\./.test(s) && !/medal!/.test(s) && f2.inside, {s, f2});
 await wshot('8');
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="0"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the How to play page with the Crown in use still fits', r && r.sks == 'plain1,leaf1,camp0,star0,flower1,sun1,crown1' && /CrownIn use/.test(r.txt) && !r.skOver && r.sh <= r.ch + 1, r && {s:r.sks, sh:r.sh, ch:r.ch});
 await wshot('9'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('no tickets from the side fields', (await tix()) == t1);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g');
 ok('after a reload the gold medal, the Crown and the records are there', r.medM == 3 && r.look == 'crown' && r.rec.mf == 170 && r.rec.dc == 7 && r.rec.g == 5 && r.rec.sk == 'crown', r.rec);
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const q = M.p, HM = mk(q);
 const OLD2 = Object.assign({}, OLD, {mf:150, dc:12, qm:1});
 await q.evaluate(o => localStorage.setItem('wl-mines-rec', JSON.stringify(o)), OLD2); await open(q, M.app); r = await HM('return g');
 ok('phone: an old 2:30 meadow and 12 days are gold at once; the Crown is open but not put on; the file is not rewritten', r.medM == 3 && r.medD == 3 && r.crown && r.look == 'leaf' && (await recLS(q)) == JSON.stringify(OLD2), {m:r.medM, d:r.medD, l:r.look});
 r = await fit(q); ok('phone: the start screen buttons with their gold medals fit on one line', r && r.inside && r.row && r.mm == '3' && r.dm == '3', r);
 await wshot('10', q);
 await q.tap('[data-gp=help]'); await q.waitForTimeout(250); r = await card(q);
 ok('phone: How to play fits, seven flags, the Crown open, Maybe marks on', r && r.sks == 'plain1,leaf1,camp0,star0,flower1,sun1,crown1' && !r.skOver && r.qm == '1' && r.sh <= r.ch + 1, r && {s:r.sks, sh:r.sh, ch:r.ch, o:r.skOver});
 await wshot('11', q);
 await q.tap('[data-sk=crown]'); await q.waitForTimeout(150); ok('phone: a tap puts the Crown on', (await HM('return g')).look == 'crown');
 await q.tap('[data-tab="1"]'); await q.waitForTimeout(150); r = await card(q); ok('phone: the Big Meadow page with three medals fits', r && r.med && r.med.got == '111' && r.med.in && r.sh <= r.ch + 1, r && {m:r.med, sh:r.sh, ch:r.ch});
 await q.tap('[data-tab="2"]'); await q.waitForTimeout(150); r = await card(q); ok('phone: the Daily Field page with three medals fits', r && r.med && r.med.got == '111' && r.med.in && r.sh <= r.ch + 1, r && {m:r.med, sh:r.sh, ch:r.ch});
 await q.tap('[data-gp=gotit]'); await q.waitForTimeout(200);
 await q.tap('[data-gp=ms-screen] button'); await q.waitForTimeout(300); await HM('return h.lay(' + JSON.stringify(A1) + ')'); await HM('h.act(55)');
 await q.tap('[data-gp=ms-fmode]'); await q.waitForTimeout(100);
 const tapc = async i => { const c = await q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i); await q.touchscreen.tap(c[0], c[1]); await q.waitForTimeout(120); };
 await tapc(30); const p1 = await mark(q, 30); await tapc(30); const p2 = await mark(q, 30); await tapc(30); const p3 = await mark(q, 30);
 ok('phone: in Flag mode taps go flag, question mark, clear', p1 == 'f' && p2 == 'q' && p3 == 'c', {p1, p2, p3});
 await tapc(31); await tapc(31); await wshot('12', q);
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
