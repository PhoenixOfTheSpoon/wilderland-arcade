// Games Polish, lap 6: Minesweeper (49y). The Stone Path look for 12 medal points, a red ring on a number with too many flags, End this field asks twice, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 // 11 medal points: g 1, bw 3, bs 1, op 1, mf 3, dc 2
 const OLD = {g:14,gd:{'10':14},bt:{'10':80},bs:{'10':1040},op:2300,bo:2,pl:20,sv:0,ws:1,bw:7,sk:'leaf',mc:2,mf:170,mb:1500,mp:3,dc:5,dd:'2026-12-20',ds:1,db:3,dt:{k:'2026-12-20',t:100},df:100,dbs:1300,dp:8,fm:1};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:base});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.mines, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r, s;
 const open = async (q, a) => { await q.evaluate(a+`.open('mines')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove())); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ms-screen]'); return s ? s.textContent : null; });
 const fit = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), s = document.querySelector('[data-gp=ms-screen]'); if (!s) return null; const all = [...s.querySelectorAll('div,button')].filter(e => e.textContent && !e.querySelector('div,button'));
   const e1 = s.querySelector('[data-bi="1"]');
   return {inside:all.every(e => { const q = e.getBoundingClientRect(); return q.left >= w.left + 8 && q.right <= w.right - 8 && q.top >= w.top + 8 && q.bottom <= w.bottom - 8; }), btns:[...s.querySelectorAll('[data-bi]')].map(e => e.textContent).join('|'), arm:e1 ? (e1.dataset.arm || '0') : null, bg:e1 ? e1.style.background : null}; });
 const xy = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i);
 const click = async (i, btn) => { const c = await xy(p, i); await p.mouse.click(c[0], c[1], {button:btn || 'left'}); await p.waitForTimeout(40); };
 const cell = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]'); return {s:c.dataset.s, d:c.dataset.d || '0', st:c.dataset.st || '0', fl:c.dataset.fl || '0', col:c.style.color, bg:c.style.backgroundColor, ring:c.style.boxShadow, img:/svg/.test(c.style.backgroundImage), t:c.textContent}; }, i);
 const tix = () => p.evaluate(app+'.state.tickets'), saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['mines'] || null)`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-mines-rec'));
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, a = document.activeElement, kr = k.getBoundingClientRect(), sw = n => { const e = k.querySelector('[data-gp='+n+']'); return e ? {open:e.dataset.open, on:e.dataset.on, t:e.textContent, in:e.getBoundingClientRect().right <= kr.right - 8} : null; }, tabs = [...k.querySelectorAll('[data-tab]')];
   return {txt:k.textContent, page:k.dataset.page, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, tabTop:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length,
     pts:(k.querySelector('[data-gp=ms-mpts]')||{dataset:{}}).dataset.pts, fpic:!!k.querySelector('[data-gp=ms-fpic]'), spic:!!k.querySelector('[data-gp=ms-spic]'), flow:sw('ms-flow'), stone:sw('ms-stone'),
     foc:a && k.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.gp || a.tagName) : null}; });
 const wshot = async (n, q) => { if (shot) { const w = await (q || p).$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-'+n+'.png')}); } };
 const A2 = [30,31,32,33,34,35,36,37,38,0,2,20,22,24];   // 10 by 10: a click on 55 opens rows 4 to 9 (60 tiles); 39 is safe and stays covered; 49 says 1, 48 says 2
 const BIG = [...Array(34)].map((_, i) => i < 14 ? i : i < 28 ? 70 + i - 14 : i);
 const clearAll = q => q.evaluate(() => { const h = window.Arcade._dbg.mines; for (let i = 0; i < 400; i++) { const g = h.gp(); if (g.st != 'play' || i >= g.bits.length) break; if (!(g.bits[i] & 3)) h.act(i); } });
 const src = fs.readFileSync(__dirname + '/../games-skill.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('mines'"), src.indexOf("\n}});", src.indexOf("A.register('mines'")));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk));
 // an old record file with 11 points
 await p.evaluate(o => localStorage.setItem('wl-mines-rec', JSON.stringify(o)), OLD);
 await open(p, app); await H('h.set({day:"2026-12-25"})'); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten; 11 points, the Stone Path shut, the flowers on as before', (await recLS(p)) == JSON.stringify(OLD) && r.md.join() == '1,3,1,1,3,2' && r.mpts == 11 && r.P_NEED == 12 && !r.spOpen && !r.spOn && r.flOn, {md:r.md, p:r.mpts, o:r.spOpen});
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await card(p); ok('How to play still fits', r && r.page == 'how' && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await card(p);
 ok('the Medals page fits with two switches and two pictures on one row', r && r.page == 'medals' && r.pts == '11' && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.fpic && r.spic && r.flow && r.stone && r.flow.in && r.stone.in && r.tabTop == 1, r && {sh:r.sh, ch:r.ch, sw:r.sw, cw:r.cw, f:r.flow, s:r.stone});
 ok('the Stone Path switch is shut and says what opens it; the flower switch is as before; the page names the ring and the second press', r && r.stone.open == '0' && /Opens at 12 points/.test(r.stone.t) && r.flow.open == '1' && /Flowers: ON/.test(r.flow.t) && /Red ring: too many flags/.test(r.txt) && /It asks once more/.test(r.txt), r && {s:r.stone, f:r.flow});
 await wshot('0');
 await p.click('[data-gp=ms-stone]'); await p.waitForTimeout(100); r = await H('return g'); ok('a click on the shut switch does nothing', !r.spOn && r.rec.sp === undefined && (await recLS(p)) == JSON.stringify(OLD), r.rec);
 const seq = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round: four tabs, the flower switch, Got it (the shut switch is skipped), and round again', seq.join() == 'tab0,tab1,tab2,tab3,ms-flow,gotit,tab0', seq);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card', !(await card(p)));
 // play: the red ring
 const t0 = await tix();
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A2) + ')'); await click(55); r = await H('return g');
 const c0 = await cell(p, 49), c48 = await cell(p, 48);
 ok('a field starts as before (60 tiles open, 300 points), sand under the numbers, no ring', r.st == 'play' && r.opened == 60 && (await p.evaluate(app+'.state.liveScore||0')) == 300 && r.stN == 0 && r.overN == 0 && c0.t == '1' && c48.t == '2' && c0.st == '0' && /rgb\(2(26|36), 2(05|19), 1(56|77)\)/.test(c0.bg), {o:r.opened, c0, c48});
 await click(38, 'right'); const c1 = await cell(p, 49); await click(39, 'right'); r = await H('return g'); const c2 = await cell(p, 49), c3 = await cell(p, 48);
 ok('one flag: the 1 turns pale; a second flag beside it: a red number in a red ring; the 2 beside it has both its flags and is pale', c1.d == '1' && c1.ring == 'none' && c2.d == '2' && /inset/.test(c2.ring) && c2.col == 'rgb(179, 38, 30)' && c3.d == '1' && r.overN == 1 && r.dimN >= 1, {c1, c2, c3, o:r.overN});
 await wshot('1');
 s = JSON.parse(await H('return JSON.stringify(h.snap())')); ok('the saved field has its old eight fields', Object.keys(s).join() == 'N,M,t,hard,cells,sh,sc,cl', Object.keys(s));
 await click(39, 'right'); r = await H('return g'); const c4 = await cell(p, 49);
 ok('take the wrong flag away: the ring goes and the 1 is pale again; nothing was opened or scored by it', r.overN == 0 && c4.d == '1' && c4.ring == 'none' && c4.col == c1.col && r.opened == 60, {c4, o:r.overN});
 await click(38, 'right'); const c5 = await cell(p, 49); ok('no flags: the number has its own colour back', c5.d == '0' && c5.col == c0.col, c5);
 // a win that brings the twelfth point
 await H('h.set({t:60})'); await clearAll(p); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove())); r = await H('return g'); s = await scr(p); const f1 = await fit(p);
 ok('the field is cleared and pays as before (430 + 700)', /FIELD CLEARED/.test(s) && r.rec.g == 15 && r.rec.bs['10'] == 1130 && (await p.evaluate(app+'.state.liveScore||0')) == 1130 && (await tix()) > t0, {s, bs:r.rec.bs});
 ok('the twelfth point puts the Stone Path on and says so; everything is inside the board', /New look: the Stone Path/.test(s) && !/Flower Meadow/.test(s) && r.mpts == 13 && r.spOpen && r.spOn && r.spNew && r.rec.sp === 1 && f1.inside, {s, p:r.mpts, f1});
 s = JSON.parse(await recLS(p)); ok('the record file gained only sp', Object.keys(s).join() == Object.keys(OLD).concat('sp').join(), Object.keys(s));
 await wshot('2');
 // the stones
 await p.waitForTimeout(800); await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A2) + ')'); await click(55); r = await H('return g');
 const e0 = await cell(p, 49), imgs = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-cell][data-st]')].filter(c => /svg/.test(c.style.backgroundImage)).length);
 ok('the next field: every opened tile is a paving stone, some with a drawn crack, pebbles or moss; covered tiles keep grass and flowers', r.st == 'play' && r.opened == 60 && r.stN == 60 && !r.spNew && /rgb\(2(18|07), (211|199), 1(96|82)\)/.test(e0.bg) && e0.st == '1' && imgs >= 15 && imgs <= 50 && r.flN > 0 && (await cell(p, 5)).st == '0', {n:r.stN, e0, imgs, fl:r.flN});
 ok('the numbers keep their colours on the stones, and points are as before', e0.t == '1' && e0.col == c0.col && (await p.evaluate(app+'.state.liveScore||0')) == 300, e0);
 await click(38, 'right'); await click(39, 'right'); r = await cell(p, 49); s = await cell(p, 48); ok('pale numbers and the red ring work on the stones', r.d == '2' && /inset/.test(r.ring) && s.d == '1' && r.st == '1', {r, s});
 await wshot('3');
 // the switch
 await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await card(p);
 ok('in a pause the Medals page shows 13 points and the open switch, and still fits', r && r.pts == '13' && r.stone.open == '1' && r.stone.on == '1' && /Stones: ON/.test(r.stone.t) && r.sh <= r.ch + 1 && r.sw <= r.cw + 1, r && {s:r.stone, sh:r.sh, ch:r.ch});
 await wshot('4');
 await p.click('[data-gp=ms-stone]'); await p.waitForTimeout(120); r = await H('return g'); s = await card(p); const e1 = await cell(p, 49);
 ok('a click switches the stones off, on the paused field too, and writes it; the ring and the flowers stay', !r.spOn && r.stN == 0 && r.rec.sp === 0 && s.stone.on == '0' && /Stones: off/.test(s.stone.t) && JSON.parse(await recLS(p)).sp === 0 && e1.d == '2' && /inset/.test(e1.ring) && e1.bg == c0.bg && r.flOn && r.flN > 0 && r.overN == 1, {n:r.stN, s:s.stone, e1});
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); r = await card(p); const fo = r.foc; await p.keyboard.press('Enter'); await p.waitForTimeout(120); r = await card(p); s = await H('return g');
 ok('Tab reaches the open switch and Enter switches them on again; the card and the focus stay', fo == 'ms-stone' && r && r.stone.on == '1' && r.foc == 'ms-stone' && s.spOn && s.stN == 60 && s.rec.sp === 1 && s.overN == 1, {fo, r:r && r.stone, n:s.stN});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(80); r = await H('return g'); s = await fit(p);
 ok('a paused Minesweeper field still has no End this field, and G does nothing', r.paused && r.st == 'play' && !r.arm && s.btns == 'Go on', {b:s.btns, a:r.arm});
 await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await H('return g'); ok('Space goes on', r.st == 'play' && !r.paused, r.st);
 // the save and a reload
 const snap0 = await H('return JSON.stringify(h.snap())'); ok('the saved field still has its old eight fields with the stones on', Object.keys(JSON.parse(snap0)).join() == 'N,M,t,hard,cells,sh,sc,cl', snap0.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g'); s = await scr(p);
 ok('after a reload: WELCOME BACK, the points and both looks are there, nothing is announced again', r.st == 'ready' && r.keep && /WELCOME BACK/.test(s) && /60 of 86 safe tiles open/.test(s) && r.mpts == 13 && r.spOn && r.flOn && !r.spNew && r.rec.sp === 1 && r.rec.g == 15, {st:r.st, s, rec:r.rec});
 const noT = j => { const o = JSON.parse(j); delete o.t; return JSON.stringify(o); }; s = await H('return JSON.stringify(h.snap())');
 ok('the waiting save is handed back with the same tiles, flags and fields (only the clock ran on before the reload)', noT(s) == noT(snap0) && Object.keys(JSON.parse(s)).join() == 'N,M,t,hard,cells,sh,sc,cl', s.slice(0, 120));
 await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); s = await cell(p, 49);
 ok('Resume: the saved field comes back on stones with its flags, the pale number and the ring', r.st == 'play' && r.opened == 60 && r.stN == 60 && r.flags == 2 && r.overN == 1 && s.d == '2' && s.st == '1', {o:r.opened, n:r.stN, f:r.flags, ov:r.overN});
 // End this field asks twice: the Big Meadow
 await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('Space'); await p.waitForTimeout(100); await H('h.set({t:60})'); await clearAll(p); await p.waitForTimeout(2300); await p.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove()));
 const rec1 = (await H('return g')).rec, t1 = await tix();
 await H('h.meadow()'); await p.waitForTimeout(200); await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.act(190)'); r = await H('return g');
 ok('a Big Meadow starts on stones', r.big && r.st == 'play' && r.opened > 50 && r.stN == r.opened, {o:r.opened, n:r.stN});
 await wshot('5');
 await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(120); r = await H('return g'); s = await fit(p);
 ok('the first G only asks: the button turns red and says Sure? Press G again; still paused, inside the board', r.paused && r.st == 'play' && !r.gave && r.arm == 1 && s.btns == 'Go on|Sure? Press G again' && s.arm == '1' && /200, 80, 60/.test(s.bg) && s.inside, {st:r.st, s});
 await wshot('6');
 await p.waitForTimeout(3150); r = await H('return g'); s = await fit(p);
 ok('3 seconds later the question is forgotten and the button is as before', r.paused && r.st == 'play' && !r.arm && s.btns == 'Go on|End this field' && s.arm == '0', {a:r.arm, s});
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('Space'); await p.waitForTimeout(150); await p.keyboard.press('q'); await p.waitForTimeout(450); r = await H('return g'); s = await fit(p);
 ok('going on and pausing again forgets the question too', r.paused && !r.arm && s.btns == 'Go on|End this field', {a:r.arm, b:s.btns});
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.down('g'); await p.keyboard.down('g'); await p.waitForTimeout(60); r = await H('return g');
 ok('a second G ends it: FIELD LEFT, nothing counted, nothing saved', r.st == 'over' && r.gave && !r.paused && /FIELD LEFT/.test(await scr(p)) && r.rec.mp == rec1.mp && (r.rec.mc||0) == (rec1.mc||0) && (await saved(p)) == 'null', {st:r.st, rec:r.rec});
 await p.keyboard.up('g');
 await p.waitForTimeout(800); await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(BIG) + ')'); await H('h.act(190)');
 await p.click('[data-gp=ms-pause]'); await p.waitForTimeout(450); await p.click('[data-bi="1"]'); await p.waitForTimeout(120); r = await H('return g'); s = await fit(p);
 ok('a click on End this field asks first', r.paused && r.st == 'play' && r.arm == 1 && s.arm == '1', {st:r.st, s});
 await p.click('[data-bi="1"]'); await p.waitForTimeout(200); r = await H('return g'); ok('and a second click ends it', r.st == 'over' && r.gave && r.rec.mp == rec1.mp, r.st);
 // the Daily Field
 await p.waitForTimeout(750); await H('h.back()'); await p.waitForTimeout(150); await H('h.daily()'); await p.waitForTimeout(200); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g');
 ok('a Daily Field starts with its open patch on stones', r.daily && r.st == 'play' && r.opened > 0 && r.stN == r.opened, {o:r.opened, n:r.stN});
 await wshot('7');
 await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('G'); await p.waitForTimeout(100); r = await H('return g'); await p.keyboard.press('G'); await p.waitForTimeout(200); s = await H('return g');
 ok('capital G asks, a second one ends the Daily Field: nothing counted', r.st == 'play' && r.arm == 1 && s.st == 'over' && s.gave && s.rec.dp == rec1.dp && s.rec.dc == rec1.dc, {a:r.arm, st:s.st});
 ok('no tickets from the side fields, and the record file did not change', (await tix()) == t1 && JSON.stringify(s.rec) == JSON.stringify(rec1), s.rec);
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const q = M.p, HM = mk(q);
 const OLD3 = {g:40,gd:{'12':40},bt:{'12':70},bs:{'12':1300},op:10000,bo:2,pl:60,sv:0,ws:1,bw:7,sk:'leaf',mc:3,mf:170,mb:1500,mp:4,dc:12,dd:'2026-12-20',ds:1,db:3,dt:{k:'2026-12-20',t:100},df:100,dbs:1300,dp:14};
 await q.evaluate(o => localStorage.setItem('wl-mines-rec', JSON.stringify(o)), OLD3); await open(q, M.app); r = await HM('return g');
 ok('phone: old records with 18 points open the Stone Path but leave it off; the file is not rewritten', r.mpts == 18 && r.spOpen && !r.spOn && !r.spNew && (await recLS(q)) == JSON.stringify(OLD3), {p:r.mpts, o:r.spOpen, on:r.spOn});
 await q.tap('[data-gp=help]'); await q.waitForTimeout(450); await q.tap('[data-tab="3"]'); await q.waitForTimeout(200); r = await card(q);
 ok('phone: the Medals page fits with both switches open and off, and names no key', r && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.stone.open == '1' && r.stone.on == '0' && /Stones: off/.test(r.stone.t) && /Flowers: off/.test(r.flow.t) && r.stone.in && !/or G/.test(r.txt), r && {sh:r.sh, ch:r.ch, s:r.stone, f:r.flow});
 await q.tap('[data-gp=ms-stone]'); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap switches the stones on', r.spOn && r.rec.sp === 1 && !r.flOn, r.rec.sp);
 await wshot('8', q);
 await q.tap('[data-gp=gotit]'); await q.waitForTimeout(250); await q.tap('[data-gp=ms-mode]'); await q.waitForTimeout(300); await q.tap('[data-bi="0"]'); await q.waitForTimeout(300); await HM('return h.lay(' + JSON.stringify(BIG) + ')'); await HM('h.act(190)'); r = await HM('return g');
 ok('phone: a Big Meadow on stones', r.big && r.st == 'play' && r.stN == r.opened && r.opened > 50, r.stN);
 await wshot('9', q);
 await q.tap('[data-gp=ms-pause]'); await q.waitForTimeout(450); await q.tap('[data-bi="1"]'); await q.waitForTimeout(150); r = await fit(q); const g1 = await HM('return g');
 ok('phone: the first tap on End this field asks (Sure? Tap again), inside the board', g1.st == 'play' && g1.paused && g1.arm == 1 && r.btns == 'Go on|Sure? Tap again' && r.inside, {st:g1.st, r});
 await wshot('10', q);
 await q.tap('[data-bi="0"]'); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: Go on plays on, nothing ended', r.st == 'play' && !r.paused && !r.arm && !r.gave, r.st);
 await q.tap('[data-gp=ms-pause]'); await q.waitForTimeout(450); await q.tap('[data-bi="1"]'); await q.waitForTimeout(150); await q.tap('[data-bi="1"]'); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: two taps end the meadow uncounted', r.st == 'over' && r.gave && r.rec.mp == 4, {st:r.st, mp:r.rec.mp});
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
