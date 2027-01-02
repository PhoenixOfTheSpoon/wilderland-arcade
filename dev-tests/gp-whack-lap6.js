// Games Polish, lap 6: Whack-a-Gopher (50v). The line under the buttons of a start or end screen is a button (Medals page; on a dig the Daily page),
// days in a row for the Daily Dig (REC.dk, REC.dx), a HALF WAY note in a dig, the Lantern mallet for 3 three-star days (picked on the Daily page),
// '1 point' on the pause of a patch, and that the old record file, the points and the saved game are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.whack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('whack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=wk-card]'); if (!c) return null; const k = c.firstChild, ae = document.activeElement, tb = [...c.querySelectorAll('[data-tab]')], lan = c.querySelector('[data-mal=lantern]'), kr = k.getBoundingClientRect();
   const lr = lan && lan.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:tb.map(e => e.dataset.on).join(''),
     drec:[...c.querySelectorAll('[data-drec]')].map(e => e.dataset.drec + '=' + e.textContent).join(), drow:[...c.querySelectorAll('[data-drow]')].map(e => e.dataset.drow + '=' + e.textContent).join(),
     lan:lan ? {open:lan.dataset.open, on:lan.dataset.on, txt:lan.textContent, svg:!!lan.querySelector('svg circle[fill="#fff6d0"]'), in:lr.left >= kr.left && lr.right <= kr.right && lr.bottom <= kr.bottom} : null,
     mals:[...c.querySelectorAll('[data-mal]')].map(e => e.dataset.mal).join(), go:!!c.querySelector('[data-gp=wk-dgo]'),
     foc:ae && c.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.gp || ae.dataset.mal || '?') : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['whack'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned])`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-whack-rec'));
 const scrn = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]').getBoundingClientRect(), s = document.querySelector('[data-gp=wk-scr]'); if (!s) return null; const ml = s.querySelector('[data-gp=wk-medline]');
   const inb = x => { const r = x.getBoundingClientRect(); return r.left >= w.left - .5 && r.right <= w.right + .5 && r.top >= w.top - .5 && r.bottom <= w.bottom + .5; };
   return {txt:s.textContent, n:s.querySelectorAll('button').length, in:[...s.querySelectorAll('button')].every(inb) && [...s.children].every(inb), bad:/[^\x00-\x7F\u00b7]/.test(s.textContent),
     ml:ml ? {txt:ml.textContent, pg:ml.dataset.pg, role:ml.getAttribute('role'), h:ml.getBoundingClientRect().height, in:inb(ml)} : null}; });
 const day = off => p.evaluate(o => { const d = new Date(); d.setDate(d.getDate() + o); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }, off);
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('whack'"), src.indexOf('\n}});\n', src.indexOf("A.register('whack'")));
 ok('no emoji or symbol characters in the Whack-a-Gopher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 ok('the Daily Dig code still never calls the score, over, stat or edu hooks', (() => { const a = blk.indexOf('const DN = '), z = blk.indexOf('let inRush = '), a2 = blk.indexOf('const digOpen = '), z2 = blk.indexOf('const offK = '); return a > 0 && z > a && a2 > 0 && z2 > a2 && !/api\.|stat\(/.test(blk.slice(a, z) + blk.slice(a2, z2)); })());
 // ---- an old record file (lap 5 fields only; it dug yesterday with three stars) loads unchanged ----
 const YD = await day(-1), TD = await day(0);
 const OLD = {g:5,lv:6,sc:900,cb:12,k:1,t:2,mal:'gold',rb:300,rg:2,pb:31,pg:3,pc:1,qb:16,qg:2,qw:4,dd:YD,ds:3,db:60,dg:4,dt:9,d3:2,dh:62,dn:6};
 await quiet(p); await p.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), OLD);
 await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c, s = await scrn(p), z;
 ok('an old record file loads unchanged and is not rewritten on opening', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await recLS(p)) == JSON.stringify(OLD) && !r.recBad, r.rec);
 ok('an old record that dug yesterday counts as one day in a row; the Lantern needs 3 three-star days', r.digRow == 1 && r.digLong == 1 && r.LANTERN_NEED == 3 && r.yday == YD && r.dayKey == TD, {row:r.digRow, long:r.digLong, y:r.yday});
 ok('the medals are still of 12 and the mallet in the hand is the old one', r.MED.length == 4 && r.mal == 'gold' && r.mpts == 4, {m:r.mal, p:r.mpts});
 // ---- the medal line is a button ----
 ok('start screen: still six buttons; the medal line is a button inside the board', s && s.n == 6 && s.in && !s.bad && s.ml && s.ml.role == 'button' && s.ml.pg == '3' && /^Next medal: Silver at level 7\.$/.test(s.ml.txt) && s.ml.in && s.ml.h >= 20, s);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-gp=wk-medline]'); await W(250); c = await card(p); r = await H('return g');
 ok('a click on the medal line opens the Medals page; no game started', c && c.tabs == '00010' && !r.run && r.scr, c && c.tabs);
 await p.keyboard.press('Escape'); await W(200); r = await H('return g'); ok('Escape leaves the card first; the screen is still there', !r.card && r.scr && !r.run);
 await p.keyboard.press('Enter'); await W(300); r = await H('return g'); ok('Enter then starts the game as before (the line keeps no focus)', r.run && r.mode == 'normal' && !r.card, {run:r.run, m:r.mode, card:r.card});
 z = await p.evaluate(() => !!document.querySelector('[data-gp=wk-medline]')); ok('the line is gone in play', !z);
 await p.evaluate(app+'.closeAll()'); await W(600); await p.evaluate(app + '.P.saves && delete ' + app + '.P.saves.whack'); await open(p, app); await quiet(p);
 // ---- the Daily page: days in a row, the Lantern mallet ----
 await p.keyboard.press('h'); await W(250); c = await card(p);
 ok('How to play keeps its five mallets', c && c.mals == 'wood,pine,gold,carrot,party' && c.sh <= c.ch + 1, c && c.mals);
 await p.click('[data-tab="4"]'); await W(250); c = await card(p);
 ok('the Daily page: the four old records, then Days in a row 1 and Longest row 1', c && c.tabs == '00001' && c.drec == 'db=0,dh=62,dg=4,dt=9' && c.drow == 'dk=1,dx=1' && /Days in a row/.test(c.txt) && /Longest row/.test(c.txt), c && {drec:c.drec, drow:c.drow});
 ok('the Lantern mallet is drawn, locked, and says 2 of 3', c.lan && c.lan.open == '0' && c.lan.on == '0' && c.lan.svg && /Lantern mallet/.test(c.lan.txt) && /three-star days: 2 of 3/.test(c.lan.txt) && c.lan.in && c.mals == 'lantern', c.lan);
 ok('the Daily page fits, plain text, names the row and the mallet, still has Play', c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.bad && c.go && /Dig on days in a row/.test(c.txt) && /Three stars on 3 days earn the Lantern mallet\./.test(c.txt), {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-mal=lantern]'); await W(150); r = await H('return g'); ok('a locked Lantern cannot be picked', r.mal == 'gold' && r.rec.mal == 'gold' && (await recLS(p)) == JSON.stringify(OLD), r.rec.mal);
 let walk = []; for (let n = 0; n < 8; n++) { await p.keyboard.press('Tab'); walk.push((await card(p)).foc); }
 ok('Tab skips the locked Lantern', [...new Set(walk)].sort().join() == 'tab0,tab1,tab2,tab3,tab4,wk-dgo,wk-ok', walk);
 await p.keyboard.press('Escape'); await W(200);
 // ---- a dig: HALF WAY, then three stars on the third day ----
 const m0 = await money(p, app);
 await p.keyboard.press('d'); await W(350); r = await H('return g'); const plan = r.plan;
 ok('D starts the dig; no half-way note yet', r.run && r.mode == 'daily' && r.dHalf == 0 && plan.length == 45, {m:r.mode, d:r.dHalf});
 await H('h.set({dT:' + (plan[21].t + .001) + '}); return 1'); await W(120); r = await H('return g'); ok('22 visitors: not yet', r.dHalf == 0 && r.dI == 22, {d:r.dHalf, i:r.dI});
 await H('h.set({dT:' + (plan[22].t + .001) + '}); return 1'); await W(120); r = await H('return g');
 ok('visitor 23: HALF WAY, and NO BUNNY BUMPED while none was', r.dHalf == 1 && [...r.said, ...r.sayQ].some(t => /^HALF WAY \u00b7 NO BUNNY BUMPED$/.test(t)), {said:r.said, q:r.sayQ});
 if (shot) { await W(1000); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 await H('h.set({dT:' + (plan[30].t + .001) + '}); return 1'); await W(120); r = await H('return g'); ok('it is said once', [...r.said, ...r.sayQ].filter(t => /^HALF WAY/.test(t)).length == 1, r.said);
 await H('h.setM({score:64}); h.set({dI:45, clear:1}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p); z = JSON.parse(await recLS(p));
 ok('the dig after yesterday\'s: 2 days in a row, longest 2, the day is today', !r.run && z.dk == 2 && z.dx == 2 && z.dd == TD && z.dg == 5 && z.ds == 3 && z.db == 64 && z.d3 == 3 && z.dt == 12 && z.dh == 64 && z.dn == 7, z);
 ok('every older field of the record file is as it was; the mallet in the hand did not change', ['g','lv','sc','cb','k','t','mal','rb','rg','pb','pg','pc','qb','qg','qw'].every(k => z[k] === OLD[k]) && r.mal == 'gold', z);
 ok('DIG DONE: the new Lantern is named, the row line is a button to the Daily page, three buttons, all inside', /DIG DONE/.test(s.txt) && /New mallet: Lantern\. Pick it on the Daily page\./.test(s.txt) && s.ml && s.ml.pg == '4' && /^Days in a row: 2 \u00b7 longest 2\.$/.test(s.ml.txt) && /pays no tickets/.test(s.txt) && s.n == 3 && s.in && !s.bad && r.lastEnd.nmL && r.lastEnd.row == 2, s);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 ok('the dig pays no tickets and is not saved', (await money(p, app)) == m0 && (await saved(p, app)) == 'null', [m0, await money(p, app)]);
 await p.click('[data-gp=wk-medline]'); await W(250); c = await card(p);
 ok('then it opens the Daily page: row 2, longest 2, the Lantern can be picked', c && c.tabs == '00001' && c.drow == 'dk=2,dx=2' && c.lan.open == '1' && c.lan.on == '0' && /pick it/.test(c.lan.txt) && c.sh <= c.ch + 1, c && {t:c.tabs, drow:c.drow, lan:c.lan});
 await p.click('[data-mal=lantern]'); await W(200); c = await card(p); r = await H('return g'); z = JSON.parse(await recLS(p));
 ok('a click puts the Lantern in the hand and saves it', r.mal == 'lantern' && z.mal == 'lantern' && c.lan.on == '1' && /in your hand/.test(c.lan.txt) && c.foc == 'lantern', {m:r.mal, lan:c.lan, f:c.foc});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 walk = []; for (let n = 0; n < 9; n++) { await p.keyboard.press('Tab'); walk.push((await card(p)).foc); }
 ok('Tab now walks the Lantern too', [...new Set(walk)].sort().join() == 'lantern,tab0,tab1,tab2,tab3,tab4,wk-dgo,wk-ok', walk);
 await p.keyboard.press('Escape'); await W(200);
 // a second dig the same day: the row stays; a bumped bunny makes the note plain; the swing is the Lantern
 await p.keyboard.press('d'); await W(350);
 z = await H('h.set({dT:-1e6}); h.show(0, "normal"); h.hit(0); return !!document.querySelector("[data-gp=wk-wrap] rect[fill=\\"#4f7f78\\"]")'); ok('the mallet that swings is the Lantern', z === true, z);
 await H('h.show(1, "bunny"); h.hit(1); h.set({restT:0, clear:1}); h.set({dT:' + (plan[22].t + .001) + '}); return 1'); await W(120); r = await H('return g');
 ok('after a bumped bunny the note is just HALF WAY', r.dHalf == 1 && [...r.said, ...r.sayQ].includes('HALF WAY') && ![...r.said, ...r.sayQ].some(t => /NO BUNNY/.test(t)), {said:r.said, q:r.sayQ});
 await H('h.set({dI:45, clear:1}); return 1'); await W(650); z = await p.evaluate(() => { const m = document.querySelector('[data-gp=wk-scr] [data-gp=wk-medline]'); if (m) m.click(); return !!m; }); r = await H('return g');
 ok('the line takes no click in the first 0.7 s of an end screen', z && r.scr && !r.card, {z, scr:r.scr, card:r.card});
 await W(900); r = await H('return g'); s = await scrn(p); z = JSON.parse(await recLS(p));
 ok('a second dig the same day: still 2 in a row, nothing lowered, no new mallet line', z.dk == 2 && z.dx == 2 && z.dg == 5 && z.ds == 3 && z.db == 64 && z.d3 == 3 && z.dn == 8 && !/New mallet/.test(s.txt) && /^Days in a row: 2/.test(s.ml.txt), {z, t:s.txt});
 // a missed day: the row starts again at 1 (by design), the longest stays
 await H('h.setM({rec:{dd:"2020-01-01", dk:5, dx:5}}); return 1'); await W(750); r = await H('return g');
 ok('a row that ended long ago shows as 0, its longest stays 5', r.digRow == 0 && r.digLong == 5, {row:r.digRow, long:r.digLong});
 await p.keyboard.press('d'); await W(350); await H('h.set({dT:-1e6}); h.setM({score:10}); h.set({dI:45, clear:1}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p); z = JSON.parse(await recLS(p));
 ok('the next dig starts a row of 1; the longest, the three-star days and the totals are not lowered', z.dk == 1 && z.dx == 5 && z.dd == TD && z.d3 == 3 && z.dt == 12 && z.dh == 64 && z.dg == 6 && /^Days in a row: 1 \u00b7 longest 5\.$/.test(s.ml.txt) && r.mal == 'lantern', {z, ml:s.ml});
 // yesterday with a counted row
 await H('h.setM({rec:{dd:"' + YD + '", dk:4, dx:5}}); return 1'); await W(750); await p.keyboard.press('d'); await W(350); await H('h.set({dT:-1e6}); h.set({dI:45, clear:1}); return 1'); await W(1500); z = JSON.parse(await recLS(p));
 ok('a row of 4 that ended yesterday becomes 5; at 6 the longest would move, not before', z.dk == 5 && z.dx == 5, z);
 // ---- the pause of a patch says '1 point' ----
 await W(750); await H('h.patch(); return 1'); await W(300); await H('h.set({spawnT:1e9}); h.show(0, "normal"); h.hit(0); h.pause(); return 1'); await W(100);
 z = await p.evaluate(() => (document.querySelector('[data-gp=wk-pause]') || {}).textContent || ''); ok('the pause of a patch with one point says 1 point', /Bunny Patch \u00b7 1 point(?!s)/.test(z), z);
 await H('h.setM({pauseAt:0}); h.leave(); h.leave(); return 1'); await W(900); s = await scrn(p); ok('PATCH LEFT as before', s && /PATCH LEFT/.test(s.txt) && s.in, s && s.txt);
 // ---- the normal game's points are the old ones; it still saves and survives a reload ----
 await p.keyboard.press('Enter'); await W(400); r = await H('return g');
 if (!(r.run && r.mode == 'patch')) ok('Enter on PATCH LEFT plays the patch again', false, {run:r.run, m:r.mode}); else { await H('h.pause(); h.setM({pauseAt:0}); h.leave(); h.leave(); return 1'); await W(900); }
 await p.evaluate(() => [...document.querySelectorAll('[data-gp=wk-scr] button')].find(x => /Normal game/.test(x.textContent)).click()); await W(400);
 await H('h.set({spawnT:1e9, tankT:1e9}); h.set({level:4, lives:5, whacks:0, combo:0}); h.show(0, "normal"); h.hit(0); return 1'); r = await H('return g');
 ok('a gopher at level 4 pays 13 as before', r.run && r.mode == 'normal' && r.st.score == 13, r.st);
 const snap = await H('return h.snapNow()'); ok('the saved game has the old seven fields only', snap && Object.keys(snap).join() == 'level,score,lives,whacks,charges,shield,bestCombo', snap);
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await saved(p, app)), recS = await recLS(p);
 ok('closing a normal game saves it', sv && sv.level == 4 && sv.score == 13, sv);
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g'); s = await scrn(p);
 ok('after a reload: WELCOME BACK, the row, the longest and the Lantern are there, the file is as it was', r.pend && /WELCOME BACK/.test(r.scrTxt) && r.rec.dk == 5 && r.rec.dx == 5 && r.rec.d3 == 3 && r.mal == 'lantern' && r.digRow == 5 && (await recLS(p)) == recS && s.n == 3 && !s.ml, {s:r.scrTxt, rec:r.rec, mal:r.mal});
 await p.click('[data-gp=wk-b0]'); await W(400); r = await H('return g'); ok('Resume goes on at level 4 with 13 points', r.run && r.st.level == 4 && r.st.score == 13, r.st);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a phone; a record file that cannot be read ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await quiet(q); await q.evaluate(() => localStorage.setItem('wl-whack-rec', '{bad'));
 await open(q, M.app); await quiet(q); let g = await HM('return g'); s = await scrn(q);
 ok('phone: an unreadable record file is left alone; there is no medal line', g.recBad && !s.ml && (await recLS(q)) == '{bad' && g.digRow == 0 && g.digLong == 0, {bad:g.recBad, ml:s.ml});
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500);
 await q.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), Object.assign({}, OLD, {d3:3}));
 await open(q, M.app); await quiet(q); s = await scrn(q);
 ok('phone: the medal line is on the start screen, inside the board', s.ml && s.ml.in && s.in && s.n == 6, s);
 if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
 await q.tap('[data-gp=wk-medline]'); await q.waitForTimeout(300); c = await card(q); ok('phone: a tap on it opens the Medals page', c && c.tabs == '00010', c && c.tabs);
 await q.tap('[data-tab="4"]'); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Daily page fits; the Lantern (3 three-star days from before count) can be picked', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.lan.open == '1' && c.lan.in && c.drow == 'dk=1,dx=1', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, lan:c.lan, drow:c.drow});
 await q.tap('[data-mal=lantern]'); await q.waitForTimeout(250); g = await HM('return g'); ok('phone: a tap picks it', g.mal == 'lantern', g.mal);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
