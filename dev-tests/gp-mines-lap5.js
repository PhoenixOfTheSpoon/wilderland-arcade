// Games Polish, lap 5: Minesweeper (47j). Six medals read from old records, the Medals page, the Flower Meadow look for 6 medal points, pale numbers, End this field on the pause screen of the Big Meadow and the Daily Field, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const OLD = {g:14,gd:{'10':14},bt:{'10':80},bs:{'10':1040},op:480,bo:2,pl:20,sv:0,ws:1,bw:3,sk:'leaf',mc:0,mp:1,dc:6,dd:'2026-12-20',ds:1,db:3,dt:{k:'2026-12-20',t:100},df:100,dbs:1300,dp:8};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:base});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.mines, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r, s;
 const open = async (q, a) => { await q.evaluate(a+`.open('mines')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove())); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ms-screen]'); return s ? s.textContent : null; });
 const fit = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), s = document.querySelector('[data-gp=ms-screen]'); if (!s) return null; const all = [...s.querySelectorAll('div,button')].filter(e => e.textContent && !e.querySelector('div,button'));
   return {inside:all.every(e => { const q = e.getBoundingClientRect(); return q.left >= w.left + 8 && q.right <= w.right - 8 && q.top >= w.top + 8 && q.bottom <= w.bottom - 8; }), btns:[...s.querySelectorAll('[data-bi]')].map(e => e.textContent).join('|'), pts:(s.querySelector('[data-gp=ms-pts]')||{}).textContent || null}; });
 const xy = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i);
 const click = async (i, btn) => { const c = await xy(p, i); await p.mouse.click(c[0], c[1], {button:btn || 'left'}); await p.waitForTimeout(40); };
 const cell = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]'); return {s:c.dataset.s, d:c.dataset.d || '0', fl:c.dataset.fl || '0', col:c.style.color, img:/svg/.test(c.style.backgroundImage)}; }, i);
 const tix = () => p.evaluate(app+'.state.tickets'), saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['mines'] || null)`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-mines-rec'));
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, a = document.activeElement, kr = k.getBoundingClientRect(), fw = k.querySelector('[data-gp=ms-flow]'), tabs = [...k.querySelectorAll('[data-tab]')];
   return {txt:k.textContent, page:k.dataset.page, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, tabs:tabs.map(e => e.dataset.tab).join(), tabTop:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length, tabIn:tabs.every(e => e.getBoundingClientRect().right <= kr.right - 8),
     rows:[...k.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('')).join(' '), vals:[...k.querySelectorAll('[data-md]')].map(e => e.dataset.v).join('|'),
     rowIn:[...k.querySelectorAll('[data-md]')].every(e => e.scrollWidth <= e.clientWidth + 1 && [...e.children].every(x => x.getBoundingClientRect().right <= e.getBoundingClientRect().right)),
     pts:(k.querySelector('[data-gp=ms-mpts]')||{dataset:{}}).dataset.pts, bad:!!k.querySelector('[data-gp=ms-mbad]'), fpic:!!k.querySelector('[data-gp=ms-fpic]'), give:!!k.querySelector('[data-gp=ms-give-line]'),
     flow:fw ? {open:fw.dataset.open, on:fw.dataset.on, t:fw.textContent} : null,
     foc:a && k.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk-' + a.dataset.sk : a.dataset.gp || a.tagName) : null}; });
 const wshot = async (n, q) => { if (shot) { const w = await (q || p).$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-'+n+'.png')}); } };
 const A1 = [30,31,32,33,34,35,36,37,38,39,0,2,20,22];   // 10 by 10: a click on 55 opens 60 tiles
 const BIG = [...Array(34)].map((_, i) => i < 14 ? i : i < 28 ? 70 + i - 14 : i);   // 14 by 14: mines in row 0, row 5 and six of row 1, so a click on 190 opens rows 6 to 13 only
 const clearAll = q => q.evaluate(() => { const h = window.Arcade._dbg.mines; for (let i = 0; i < 400; i++) { const g = h.gp(); if (g.st != 'play' || i >= g.bits.length) break; if (!(g.bits[i] & 3)) h.act(i); } });
 // the code itself
 const src = fs.readFileSync(__dirname + '/../games-skill.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('mines'"), src.indexOf("\n}});", src.indexOf("A.register('mines'")));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk));
 // an old record file
 await p.evaluate(o => localStorage.setItem('wl-mines-rec', JSON.stringify(o)), OLD);
 await open(p, app); await H('h.set({day:"2026-12-25"})'); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten; 5 medal points from old records, the Flower Meadow shut', (await recLS(p)) == JSON.stringify(OLD) && r.md.join() == '1,1,1,0,0,2' && r.mpts == 5 && !r.flOpen && !r.flOn && r.F_NEED == 6, {md:r.md, p:r.mpts});
 ok('the limits', r.MDS.map(e => e.k + (e.lim ? e.lim.join('/') : '')).join() == 'g3/15/40,bw2/4/7,bs800/1050/1250,op500/2500/10000,mf,dc' && r.MMED.join() == '0,300,180' && r.DMED.join() == '1,5,12', r.MDS);
 r = await fit(p); ok('the start screen names the medal points and everything is inside the board', r && r.inside && /Medal points: 5 of 18/.test(r.pts), r);
 await wshot('0');
 // the card
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await card(p);
 ok('How to play still fits with four tabs on one line', r && r.page == 'how' && r.tabs == '0,1,2,3' && r.tabTop == 1 && r.tabIn && r.sh <= r.ch + 1, r && {t:r.tabs, top:r.tabTop, i:r.tabIn, sh:r.sh, ch:r.ch});
 for (const [t, pg] of [[1,'meadow'],[2,'daily']]) { await p.click('[data-tab="'+t+'"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await card(p); ok('the ' + pg + ' page still fits', r && r.page == pg && r.sh <= r.ch + 1 && r.tabTop == 1, r && {p:r.page, sh:r.sh, ch:r.ch}); }
 await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await card(p);
 ok('the Medals page: six rows with the steps held, the values, the points, a picture of the flowers, the End this field line', r && r.page == 'medals' && r.rows == 'g1:100 bw1:100 bs1:100 op0:000 mf0:000 dc2:110' && r.vals == '14|3|1,040|480|none yet|6' && r.pts == '5' && r.fpic && r.give && !r.bad, r && {rows:r.rows, v:r.vals, p:r.pts});
 ok('the Medals page fits and no row runs over', r && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.rowIn && r.tabTop == 1, r && {sh:r.sh, ch:r.ch, sw:r.sw, cw:r.cw, ri:r.rowIn});
 ok('the switch is shut and says what opens it', r && r.flow && r.flow.open == '0' && /Opens at 6 points/.test(r.flow.t), r && r.flow);
 await wshot('1');
 await p.click('[data-gp=ms-flow]'); await p.waitForTimeout(100); r = await H('return g'); ok('a click on the shut switch does nothing', !r.flOn && r.rec.fm === undefined && (await recLS(p)) == JSON.stringify(OLD), r.rec);
 const seq = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the Medals page: four tabs, Got it (the shut switch is skipped), and round again', seq.join() == 'tab0,tab1,tab2,tab3,gotit,tab0', seq);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card', !(await card(p)));
 // play: pale numbers
 const t0 = await tix();
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); r = await H('return g');
 ok('a field starts as before (60 tiles open, 300 points), no flowers, no pale number', r.st == 'play' && r.opened == 60 && (await p.evaluate(app+'.state.liveScore||0')) == 300 && r.flN == 0 && r.dimN == 0, {o:r.opened, f:r.flN, d:r.dimN});
 const c0 = await cell(p, 40); await click(30, 'right'); r = await H('return g'); const d1 = r.dimN; await click(31, 'right'); r = await H('return g'); const c1 = await cell(p, 40), c2 = await cell(p, 41);
 ok('with one of its two flags a number keeps its colour; with both it turns pale; its neighbour (3 mines, 2 flags) does not', d1 == 0 && r.dimN == 1 && c1.d == '1' && c1.col != c0.col && c2.d == '0', {d1, n:r.dimN, c0, c1, c2});
 await wshot('2');
 await click(31, 'right'); r = await H('return g'); const c3 = await cell(p, 40); ok('take a flag away and the number has its colour back', r.dimN == 0 && c3.d == '0' && c3.col == c0.col, {n:r.dimN, c3});
 // no End this field in Minesweeper itself
 await p.keyboard.press('q'); await p.waitForTimeout(450); r = await fit(p); await p.keyboard.press('g'); await p.waitForTimeout(100); await H('h.give()'); s = await H('return g');
 ok('a paused Minesweeper field has no End this field button, and G does nothing', r && r.btns == 'Go on' && s.paused && s.st == 'play' && !s.gave, {b:r && r.btns, s:s.st});
 s = JSON.parse(await H('return JSON.stringify(h.snap())')); ok('the saved field has its old eight fields', Object.keys(s).join() == 'N,M,t,hard,cells,sh,sc,cl', Object.keys(s));
 await p.keyboard.press('Space'); await p.waitForTimeout(150);
 // a win that brings three medals and the sixth point
 await H('h.set({t:60})'); await clearAll(p); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove())); r = await H('return g'); s = await scr(p); const f1 = await fit(p);
 ok('the field is cleared and pays as before (430 + 700)', /FIELD CLEARED/.test(s) && r.rec.g == 15 && r.rec.bs['10'] == 1130 && (await p.evaluate(app+'.state.liveScore||0')) == 1130 && (await tix()) > t0, {s, bs:r.rec.bs});
 ok('three medals are named on one line, old medals are not', /New medals: Silver Field Clearer, Silver Sharp Eye, Bronze Tile Turner/.test(s) && !/Winning Row|Daily Regular/.test(s) && r.newMd.join() == 'g,bs,op' && r.md.join() == '2,1,2,1,0,2' && r.mpts == 8, {s, md:r.md});
 ok('the sixth point puts the Flower Meadow on and says so; everything is inside the board', /New look: the Flower Meadow/.test(s) && r.flOn && r.flNew && r.rec.fm === 1 && f1.inside, {s, f1});
 s = JSON.parse(await recLS(p)); ok('the record file gained only fm', Object.keys(s).join() == Object.keys(OLD).concat('fm').join(), Object.keys(s));
 await wshot('3');
 // the flowers
 await p.waitForTimeout(800); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g');
 ok('the next field has flowers on some covered tiles (about one in seven)', r.st == 'play' && r.flN >= 8 && r.flN <= 25 && !r.flNew, r.flN);
 await wshot('4');
 const fi = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-cell][data-fl]')].map(e => +e.dataset.i));
 await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); r = await H('return g'); const upper = fi.filter(i => i < 40 && !A1.includes(i)), onMine = fi.filter(i => A1.includes(i));
 ok('opened tiles lose their flower; flowers stand on mines and safe tiles alike', r.opened == 60 && (await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-cell][data-fl]')].every(e => e.dataset.s == 'c'))) && r.flN == fi.filter(i => i < 40).length, {n:r.flN, fi, onMine, upper});
 const ff = fi.find(i => i < 40); await click(ff, 'right'); r = await cell(p, ff); ok('a flagged tile shows the flag, not the flower', r.s == 'f' && r.fl == '0' && !r.img, r); await click(ff, 'right'); r = await cell(p, ff); ok('and gets it back when the flag goes', r.s == 'c' && r.fl == '1' && r.img, r);
 await wshot('5');
 // the switch
 await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await card(p);
 ok('in a pause the Medals page shows 8 points and the open switch, and still fits', r && r.pts == '8' && r.rows == 'g2:110 bw1:100 bs2:110 op1:100 mf0:000 dc2:110' && r.flow.open == '1' && r.flow.on == '1' && /Flowers: ON/.test(r.flow.t) && r.sh <= r.ch + 1, r && {rows:r.rows, f:r.flow, sh:r.sh, ch:r.ch});
 await wshot('6');
 await p.click('[data-gp=ms-flow]'); await p.waitForTimeout(120); r = await H('return g'); s = await card(p);
 ok('a click switches the flowers off, on the paused field too, and writes it', !r.flOn && r.flN == 0 && r.rec.fm === 0 && s.flow.on == '0' && /Flowers: off/.test(s.flow.t) && JSON.parse(await recLS(p)).fm === 0, {f:r.flN, s:s.flow});
 for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await card(p); const fo = r.foc; await p.keyboard.press('Enter'); await p.waitForTimeout(120); r = await card(p); s = await H('return g');
 ok('Tab reaches the open switch and Enter switches them on again; the card and the focus stay', fo == 'ms-flow' && r && r.flow.on == '1' && r.foc == 'ms-flow' && s.flOn && s.flN > 0 && s.rec.fm === 1, {fo, r:r && r.flow, n:s.flN});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await H('return g'); ok('Escape leaves the card, Space goes on', r.st == 'play' && !r.paused && !r.help, r.st);
 const mine = A1[0]; await H('h.act(' + mine + ')'); await p.waitForTimeout(1500); s = await scr(p); r = await H('return g');
 ok('a mine ends the field (BOOM) with no medal news', /BOOM/.test(s) && !/New:|New medals|New look/.test(s) && r.rec.ws == 0 && r.rec.bo == 3, s);
 // End this field: the Big Meadow
 const t1 = await tix(), rec1 = await H('return g.rec');
 await p.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove()));
 await p.waitForTimeout(600); await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(250); await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.act(190)'); r = await H('return g');
 ok('a Big Meadow starts (14 by 14) with flowers', r.big && r.N == 14 && r.st == 'play' && r.opened > 50 && r.flN > 0, {o:r.opened, f:r.flN});
 await p.keyboard.press('q'); await p.waitForTimeout(60); const f2 = await fit(p); s = await scr(p); await p.keyboard.press('g'); await p.waitForTimeout(60); r = await H('return g');
 ok('its pause screen has End this field and says what it does; inside the first moment G is refused', f2 && f2.btns == 'Go on|End this field' && f2.inside && /End this field \(or G\) leaves it\. It is not counted\./.test(s) && r.paused && r.st == 'play' && !r.gave, {f2, s, st:r.st});
 await wshot('7');
 await p.waitForTimeout(400); await p.keyboard.press('g'); await p.waitForTimeout(120); await p.keyboard.press('g'); /* 49y: it asks twice */ await p.waitForTimeout(200); r = await H('return g'); s = await scr(p); const f3 = await fit(p);
 ok('G ends the meadow: FIELD LEFT, nothing counted, nothing saved', r.st == 'over' && r.gave && !r.paused && /FIELD LEFT/.test(s) && /It is not counted/.test(s) && r.rec.mp == rec1.mp && (r.rec.mc||0) == (rec1.mc||0) && r.rec.pl == rec1.pl && (await saved(p)) == 'null' && f3.inside, {st:r.st, s, rec:r.rec});
 await wshot('8');
 await p.keyboard.press('Space'); await p.waitForTimeout(200); r = await H('return g'); ok('a held or early Space does not start the next one', r.st == 'over', r.st);
 await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.act(190)'); r = await H('return g');
 ok('Space then starts a new meadow', r.st == 'play' && r.big && !r.gave && r.opened > 50, r.st);
 await p.click('[data-gp=ms-pause]'); await p.waitForTimeout(450); await p.click('[data-bi="1"]'); await p.waitForTimeout(120); await p.click('[data-bi="1"]'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on End this field ends it too', r.st == 'over' && r.gave && r.rec.mp == rec1.mp, r.st);
 // End this field: the Daily Field
 await p.waitForTimeout(750); await H('h.back()'); await p.waitForTimeout(150); await H('h.daily()'); await p.waitForTimeout(200); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g');
 ok('a Daily Field starts with its open patch', r.daily && r.st == 'play' && r.opened > 0, r.opened);
 await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('G'); await p.waitForTimeout(120); await p.keyboard.press('G'); await p.waitForTimeout(200); r = await H('return g'); s = await scr(p);
 ok('capital G ends the Daily Field: nothing counted', r.st == 'over' && r.gave && /You ended this Daily Field/.test(s) && /Same field again/.test(s) && r.rec.dp == rec1.dp && r.rec.dc == rec1.dc && JSON.stringify(r.rec.dt) == JSON.stringify(rec1.dt), {s, rec:r.rec});
 ok('no tickets from the side fields, and the record file did not change', (await tix()) == t1 && JSON.stringify(r.rec) == JSON.stringify(rec1), r.rec);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g');
 ok('after a reload the medals, the points and the flowers are there, and nothing is announced again', r.mpts == 8 && r.flOn && r.rec.fm === 1 && r.rec.g == 15 && r.newMd.length == 0 && !r.flNew && /Medal points: 8 of 18/.test((await fit(p)).pts), r.rec);
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-mines-rec', '{bad')); await open(q, M.app); r = await HM('return g');
 ok('phone: a record file that cannot be read gives no medals and is left alone', r.recBad && r.mpts == 0 && !r.flOpen && (await recLS(q)) == '{bad', {b:r.recBad, p:r.mpts});
 await q.tap('[data-gp=help]'); await q.waitForTimeout(450); await q.tap('[data-tab="3"]'); await q.waitForTimeout(200); r = await card(q);
 ok('phone: the Medals page says so, shows six empty rows and fits', r && r.bad && r.rows == 'g0:000 bw0:000 bs0:000 op0:000 mf0:000 dc0:000' && r.sh <= r.ch + 1 && r.rowIn, r && {rows:r.rows, sh:r.sh, ch:r.ch, b:r.bad});
 await wshot('9', q);
 const OLD3 = {g:40,gd:{'12':40},bt:{'12':70},bs:{'12':1300},op:10000,bo:2,pl:60,sv:0,ws:1,bw:7,sk:'leaf',mc:3,mf:170,mb:1500,mp:4,dc:12,dd:'2026-12-20',ds:1,db:3,dt:{k:'2026-12-20',t:100},df:100,dbs:1300,dp:14};
 await q.evaluate(o => localStorage.setItem('wl-mines-rec', JSON.stringify(o)), OLD3); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); r = await HM('return g');
 ok('phone: old records with 18 points open the Flower Meadow but leave it off; the file is not rewritten', r.mpts == 18 && r.flOpen && !r.flOn && (await recLS(q)) == JSON.stringify(OLD3), {p:r.mpts, o:r.flOpen, on:r.flOn});
 r = await fit(q); ok('phone: the start screen with its points line is inside the board', r && r.inside && /18 of 18/.test(r.pts), r);
 await q.tap('[data-gp=help]'); await q.waitForTimeout(450); await q.tap('[data-tab="3"]'); await q.waitForTimeout(200); r = await card(q);
 ok('phone: the Medals page with six gold medals fits, four tabs on one line', r && r.rows == 'g3:111 bw3:111 bs3:111 op3:111 mf3:111 dc3:111' && r.vals == '40|7|1,300|10,000|2:50|12' && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.rowIn && r.tabTop == 1 && r.tabIn, r && {rows:r.rows, v:r.vals, sh:r.sh, ch:r.ch, sw:r.sw, cw:r.cw, ri:r.rowIn, tt:r.tabTop, ti:r.tabIn});
 await wshot('10', q);
 await q.tap('[data-gp=ms-flow]'); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap switches the flowers on', r.flOn && r.rec.fm === 1, r.rec.fm);
 await q.tap('[data-gp=gotit]'); await q.waitForTimeout(250); await q.tap('[data-gp=ms-mode]'); await q.waitForTimeout(300); await q.tap('[data-bi="0"]'); await q.waitForTimeout(300); await HM('return h.lay(' + JSON.stringify(BIG) + ')'); await HM('h.act(190)'); r = await HM('return g');
 ok('phone: a Big Meadow with flowers', r.big && r.st == 'play' && r.flN > 0, r.flN);
 await wshot('11', q);
 await q.tap('[data-gp=ms-pause]'); await q.waitForTimeout(450); s = await scr(q); r = await fit(q); await q.tap('[data-bi="1"]'); await q.waitForTimeout(150); await q.tap('[data-bi="1"]'); await q.waitForTimeout(250); const g2 = await HM('return g');
 ok('phone: the pause screen names End this field without a key, and a tap ends the meadow uncounted', /End this field leaves it\./.test(s) && !/or G/.test(s) && r.inside && g2.st == 'over' && g2.gave && g2.rec.mp == 4, {s, st:g2.st});
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
