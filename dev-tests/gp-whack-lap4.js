// Games Polish, lap 4: Whack-a-Gopher (46h). Bronze, silver and gold medals for the four games (read from the records players already have),
// the Medals page, the Star mallet for 6 medal points, the medal banner in play, the medal and the next-medal line on the screens,
// and that the points, the old record file and the saved game are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.whack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('whack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=wk-card]'); if (!c) return null; const k = c.firstChild, ae = document.activeElement, tb = [...c.querySelectorAll('[data-tab]')], st = c.querySelector('[data-mal=star]'), mp = c.querySelector('[data-gp=wk-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:tb.map(e => e.dataset.on).join(''), oneLine:tb.every(e => Math.abs(e.getBoundingClientRect().top - tb[0].getBoundingClientRect().top) < 1),
     mals:[...c.querySelectorAll('[data-mal]')].map(e => e.dataset.mal + e.dataset.open + e.dataset.on).join(','),
     rows:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('') + ':' + e.querySelectorAll('svg').length).join(' '),
     pts:mp ? mp.dataset.pts : null, star:st ? st.dataset.open + st.dataset.on : null, mbad:!!c.querySelector('[data-gp=wk-mbad]'),
     foc:ae && c.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.mal ? 'mal-' + ae.dataset.mal : ae.dataset.gp || '?') : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['whack'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned])`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-whack-rec'));
 const scrn = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]').getBoundingClientRect(), s = document.querySelector('[data-gp=wk-scr]'); if (!s) return null; const m = s.querySelector('[data-gp=wk-scrmed]');
   const inb = x => { const r = x.getBoundingClientRect(); return r.left >= w.left - .5 && r.right <= w.right + .5 && r.top >= w.top - .5 && r.bottom <= w.bottom + .5; };
   return {txt:s.textContent, n:s.querySelectorAll('button').length, in:[...s.querySelectorAll('button')].every(inb) && [...s.children].every(inb), med:m ? m.dataset.md + m.dataset.m : null, medSvg:!!(m && m.querySelector('svg')), medIn:!!(m && inb(m)), bad:/[^\x00-\x7F\u00b7]/.test(s.textContent)}; });
 const ban = q => q.evaluate(() => { const x = document.querySelector('[data-gp=wk-medban]'); if (!x) return null; const w = document.querySelector('[data-gp=wk-wrap]').getBoundingClientRect(), r = x.getBoundingClientRect(); return {t:x.textContent, m:x.dataset.m, svg:!!x.querySelector('svg'), in:r.left >= w.left && r.right <= w.right, pe:getComputedStyle(x).pointerEvents}; });
 const calm = 'h.set({spawnT:1e9, tankT:1e9});';
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('whack'"), src.indexOf('\n}});\n', src.indexOf("A.register('whack'")));
 ok('no emoji or symbol characters in the Whack-a-Gopher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 ok('the medal code never calls the score, over, stat or edu hooks', (() => { const a = blk.indexOf('const MED = '), z = blk.indexOf('let mode = '); const e = blk.slice(a, z); return a > 0 && z > a && !/api\.|stat\(/.test(e); })());
 // ---- an old record file (lap 3 fields only) loads unchanged; the medals are read from it ----
 const OLD = {g:5,lv:6,sc:900,cb:12,k:1,t:2,mal:'gold',rb:300,rg:2,pb:31,pg:3,pc:1,qb:16,qg:2,qw:4};
 await quiet(p); await p.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), OLD);
 await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c, s = await scrn(p);
 ok('an old record file loads unchanged and is not rewritten on opening', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await recLS(p)) == JSON.stringify(OLD) && r.mal == 'gold' && !r.recBad, r.rec);
 ok('old records give medals at once: bronze (level 6), none (Rush 300), silver (patch 31), bronze (parade 16) = 4 points', r.med.join() == '1,0,2,1' && r.mpts == 4 && r.STAR_NEED == 6, {med:r.med, mpts:r.mpts});
 ok('the limits', JSON.stringify(r.MED.map(e => e.lim)) == '[[4,7,10],[500,1200,2000],[20,28,34],[15,25,35]]', r.MED);
 ok('start screen: the drawn bronze medal by the title, the next medal named, five buttons, all inside the board', s && s.med == 'n1' && s.medSvg && s.medIn && /Next medal: Silver at level 7\./.test(s.txt) && s.n == 6 && s.in && !s.bad, s);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card: four tabs, the Medals page ----
 await p.keyboard.press('h'); await W(250); c = await card(p);
 ok('How to play: four tabs on one line, still five mallets, it fits', c && c.tabs == '10000' && c.oneLine && c.mals == 'wood10,pine10,gold11,carrot10,party00' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1, c && {tabs:c.tabs, one:c.oneLine, mals:c.mals, sh:c.sh, ch:c.ch});
 await p.click('[data-tab="3"]'); await W(250); c = await card(p);
 ok('the Medals page: four rows with the record, the medal held and three drawn medals each', c && c.tabs == '00010' && c.rows == 'n1:6:100:4 r0:300:000:4 p2:31:110:4 q1:16:100:4' && c.pts == '4' && /Medal points: 4 of 12\./.test(c.txt) && /Best level: 6 \(Bronze\)/.test(c.txt) && /Best: 300 points/.test(c.txt) && /1,200/.test(c.txt), c && {rows:c.rows, pts:c.pts, t:c.txt});
 ok('the Medals page fits, plain text only, says medals pay nothing', c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.bad && c.oneLine && /Medals pay no points and no tickets/.test(c.txt), {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-mal=star]', {force:true}); await W(150); c = await card(p); r = await H('return g');
 ok('the shut Star mallet is dead to a click', c.star == '00' && r.mal == 'gold' && (await recLS(p)) == JSON.stringify(OLD) && /2 to go/.test(c.txt), {star:c.star, mal:r.mal});
 const walk = []; for (let n = 0; n < 6; n++) { await p.keyboard.press('Tab'); walk.push((await card(p)).foc); }
 ok('Tab walks the four tabs and Got it and skips the shut mallet', walk.slice(0, 6).sort().join() == 'tab0,tab1,tab2,tab3,tab4,wk-ok' && !walk.includes('mal-star'), walk);
 await p.keyboard.press('Escape'); await W(200); r = await H('return g'); ok('Escape leaves the card first', !r.card && r.scr && !r.run);
 // ---- the normal game: the points are the old ones, a medal the moment the best level moves ----
 await p.keyboard.press('Enter'); await W(300); await H(calm + 'h.set({level:6, whacks:18}); h.show(0, "normal"); h.hit(0); return 1'); r = await H('return g');
 ok('a bonk at level 6 still pays 15; the normal game keeps its corner for the combo', r.run && r.mode == 'normal' && r.st.score == 15 && r.st.level == 6 && !r.fx.medBan && r.medSaid == 1 && r.corner == '', {st:r.st, fx:r.fx, c:r.corner});
 await H('h.show(1, "normal"); h.hit(1); return 1'); await W(120); r = await H('return g'); let bn = await ban(p);
 ok('level 7: SILVER MEDAL banner (drawn, takes no clicks), written to the device at once', r.st.level == 7 && r.rec.lv == 7 && r.med[0] == 2 && r.mpts == 5 && bn && /^SILVER MEDAL . LEVEL 7$/.test(bn.t) && bn.m == '2' && bn.svg && bn.in && bn.pe == 'none' && JSON.parse(await recLS(p)).lv == 7 && r.newMd && r.newMd.k == 'n' && r.newMd.m == 2 && !r.starNew && r.mal == 'gold', {st:r.st, bn, med:r.med, newMd:r.newMd});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const nb1 = r.fx.medBan; await H('h.set({whacks:21}); h.show(2, "normal"); h.hit(2); return 1'); await W(100); r = await H('return g');
 ok('level 8: no banner (no new medal)', r.st.level == 8 && r.fx.medBan == nb1 && r.med[0] == 2, {st:r.st, fx:r.fx});
 await H('h.set({level:9, whacks:25}); h.show(3, "normal"); h.hit(3); return 1'); await W(120); r = await H('return g'); bn = await ban(p);
 ok('level 10: GOLD MEDAL, 6 medal points, the Star mallet is put in your hand, the King still comes', r.st.level == 10 && r.med[0] == 3 && r.mpts == 6 && r.starNew && r.mal == 'star' && bn && /^GOLD MEDAL . LEVEL 10$/.test(bn.t) && r.king && JSON.parse(await recLS(p)).mal == 'star', {st:r.st, med:r.med, mal:r.mal, bn, king:r.king});
 ok('the record file gained no field', Object.keys(JSON.parse(await recLS(p))).sort().join() == Object.keys(OLD).sort().join(), await recLS(p));
 const snap = await H('return h.snapNow()'); ok('the saved game has the old seven fields only', snap && Object.keys(snap).join() == 'level,score,lives,whacks,charges,shield,bestCombo', snap);
 await H('h.set({clear:1, lives:1, shield:0}); h.show(1, "bomb"); h.hit(1); return 1'); await W(1500); r = await H('return g'); s = await scrn(p);
 ok('OUT OF LIVES: the gold medal, the new medal and the new mallet are named, everything inside the board', !r.run && /OUT OF LIVES/.test(s.txt) && s.med == 'n3' && /New: the Gold medal of Whack-a-Gopher!/.test(s.txt) && /New mallet: Star, for 6 medal points\. It is in your hand\./.test(s.txt) && s.n == 6 && s.in && r.rec.g == 6, s);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // ---- the Star mallet on the card ----
 await p.keyboard.press('h'); await W(250); c = await card(p); ok('How to play still lists five mallets, none in the hand now', c.mals == 'wood10,pine10,gold10,carrot10,party00', c.mals);
 await p.click('[data-mal=gold]'); await W(150); await p.click('[data-tab="3"]'); await W(200); c = await card(p);
 ok('the Medals page: gold row, 6 points, the Star mallet open', c.rows.startsWith('n3:10:111:4') && c.pts == '6' && c.star == '10' && c.sh <= c.ch + 1, {rows:c.rows, star:c.star});
 await p.click('[data-mal=star]'); await W(150); c = await card(p); r = await H('return g');
 ok('the Star mallet can be picked and is kept', c.star == '11' && c.foc == 'mal-star' && r.mal == 'star' && JSON.parse(await recLS(p)).mal == 'star' && c.sh <= c.ch + 1, {star:c.star, foc:c.foc, mal:r.mal});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(200);
 // ---- Rush: a banner when the score passes a medal not held yet; the medal at the end; no tickets ----
 const m0 = await money(p, app);
 await p.click('[data-gp=wk-b1]'); await W(300); r = await H(calm + 'return g'); ok('Rush starts, no medal held, the corner names the bronze score', r.run && r.mode == 'rush' && r.medSaid == 0 && r.corner == 'BRONZE AT 500', {m:r.mode, c:r.corner});
 await H('h.show(0, "normal"); h.hit(0); return 1'); r = await H('return g'); ok('a Rush bonk still pays 10, no banner yet', r.st.score == 10 && !r.fx.medBan, r.st);
 if (shot) await W(250), await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.setM({score:495}); h.show(1, "normal"); h.hit(1); return 1'); await W(80); r = await H('return g'); bn = await ban(p);
 ok('505 points: BRONZE MEDAL SCORE, said once', r.st.score == 505 && r.fx.medBan == 1 && bn && bn.t == 'BRONZE MEDAL SCORE' && r.medSaid == 1, {st:r.st, bn, fx:r.fx});
 await H('h.show(2, "normal"); h.hit(2); return 1'); r = await H('return g'); ok('the next bonk says nothing; Rush still shows its combo', r.fx.medBan == 1 && /^COMBO 3 . x1$/.test(r.corner), r.corner); await H('h.set({combo:0}); return 1'); r = await H('return g'); ok('with no combo the corner names the silver score', r.corner == 'SILVER AT 1,200', r.corner);
 await H('h.setM({score:1300}); h.set({}); return 1'); await W(80); r = await H('return g'); bn = await ban(p);
 ok('1,300 points: SILVER MEDAL SCORE', r.fx.medBan == 2 && bn && bn.t == 'SILVER MEDAL SCORE' && r.rec.rb == 300, {bn, fx:r.fx});
 await H('h.set({tl:.05}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p);
 ok('TIME IS UP: the silver Rush medal is new, 8 medal points, three buttons inside the board', !r.run && /TIME IS UP/.test(s.txt) && s.med == 'r2' && /New: the Silver medal of Rush!/.test(s.txt) && r.rec.rb == 1300 && r.med.join() == '3,2,2,1' && r.mpts == 8 && s.n == 3 && s.in && !/New mallet/.test(s.txt), s);
 ok('Rush and its medal pay no tickets', (await money(p, app)) == m0, [m0, await money(p, app)]);
 await p.click('[data-gp=wk-b0]'); await W(300); await H(calm + 'h.setM({score:700}); h.set({}); return 1'); r = await H('return g');
 ok('a second Rush: a medal already held is not said again', r.mode == 'rush' && r.medSaid == 2 && !r.fx.medBan, {ms:r.medSaid, fx:r.fx});
 await H('h.set({tl:.05}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p);
 ok('a weaker Rush lowers nothing and names the next medal', r.rec.rb == 1300 && r.med[1] == 2 && /Next medal: Gold at 2,000 points\./.test(s.txt) && !r.newMd, s.txt);
 // ---- Bunny Patch and Gopher Parade ----
 await p.click('[data-gp=wk-b1]'); await W(300); await p.keyboard.press('b'); await W(300); r = await H('return g');
 if (!(r.run && r.mode == 'patch')) { await H('h.patch(); return 1'); await W(300); }
 await H('h.set({spawnT:1e9}); h.setM({score:33}); h.show(0, "normal"); h.hit(0); return 1'); await W(80); r = await H('return g'); bn = await ban(p);
 ok('Bunny Patch: 34 points is GOLD MEDAL SCORE (silver was held)', r.mode == 'patch' && r.st.score == 34 && bn && bn.t == 'GOLD MEDAL SCORE' && r.fx.medBan == 1 && r.corner == 'GOLD SCORE', {st:r.st, bn, c:r.corner});
 await H('h.set({combo:7}); return 1'); r = await H('return g'); ok('Bunny Patch shows no combo multiplier (its points are flat)', r.st.combo == 7 && !/COMBO|x1/.test(r.corner), r.corner);
 await H('h.set({pq:[], clear:1}); return 1'); await W(1900); r = await H('return g'); s = await scrn(p);
 ok('PATCH DONE: the gold Bunny Patch medal', !r.run && /PATCH DONE/.test(s.txt) && s.med == 'p3' && /New: the Gold medal of Bunny Patch!/.test(s.txt) && r.rec.pb == 34 && r.mpts == 9 && s.in, s);
 await H('h.parade(); return 1'); await W(300); await H('h.set({wGap:1e9, clear:1}); h.setM({score:24}); h.set({wave:1}); return 1'); const i1 = await H('return g.holes.findIndex(x => x.up && x.label === 1)'); await H('h.hit(' + i1 + '); return 1'); await W(80); r = await H('return g'); bn = await ban(p);
 ok('Gopher Parade: 25 points is SILVER MEDAL SCORE (bronze was held)', r.mode == 'parade' && r.st.score == 25 && bn && bn.t == 'SILVER MEDAL SCORE' && r.corner == 'GOLD AT 35', {st:r.st, bn, c:r.corner});
 await H('h.set({tl:.05}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p);
 ok('PARADE OVER: the silver Parade medal, 10 medal points', !r.run && /PARADE OVER/.test(s.txt) && s.med == 'q2' && /New: the Silver medal of Gopher Parade!/.test(s.txt) && r.rec.qb == 25 && r.med.join() == '3,2,3,2' && r.mpts == 10 && s.in, s);
 ok('no tickets from the patch and the parade', (await money(p, app)) == m0);
 // ---- Animations off: the banner still comes, without the burst ----
 await p.evaluate(a => { localStorage.setItem('wl-whack-rec', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('wl-whack-rec')), {}))); }, 0);
 const lowOk = await p.evaluate(() => { try { window.Arcade.lowFx = true; return window.Arcade.lowFx === true; } catch(e) { return false; } });
 if (lowOk) { await H('h.parade(); return 1'); await W(300); await H('h.set({wGap:1e9, clear:1}); h.setM({score:40}); h.set({}); return 1'); await W(80); r = await H('return g'); bn = await ban(p);
   ok('Animations off: the banner comes, no stars fly', bn && bn.t == 'GOLD MEDAL SCORE' && r.fx.stars == 0 && r.fx.medBan == 1, {bn, fx:r.fx});
   await p.evaluate(() => { window.Arcade.lowFx = false; }); await H('h.set({tl:.05}); return 1'); await W(1500); r = await H('return g');
   ok('that parade made the gold medal: 11 points', r.med.join() == '3,2,3,3' && r.mpts == 11 && r.rec.qb == 40, r.med); }
 else console.log('SKIP Animations off (lowFx cannot be set from the test)');
 // ---- the normal game still saves and survives a reload ----
 r = await H('return g'); if (r.run) { await H('h.set({tl:.05}); return 1'); await W(1500); }
 await p.click('[data-gp=wk-b1]'); await W(300); await H(calm + 'h.set({level:4, lives:5}); h.show(0, "normal"); h.hit(0); return 1'); r = await H('return g'); const lvS = r.st.level, scS = r.st.score, recS = await recLS(p);
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await saved(p, app));
 ok('closing a normal game saves it with the old fields', sv && sv.level == lvS && sv.score == scS && Object.keys(sv).join() == 'level,score,lives,whacks,charges,shield,bestCombo', sv);
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g');
 ok('after a reload: WELCOME BACK, the records, the medals and the Star mallet are there', r.pend && /WELCOME BACK/.test(r.scrTxt) && r.rec.lv == 10 && r.rec.rb == 1300 && r.rec.pb == 34 && r.rec.sc == 900 && r.mal == 'star' && r.mpts >= 10 && (await recLS(p)) == recS, {s:r.scrTxt, rec:r.rec, mpts:r.mpts});
 await p.click('[data-gp=wk-b0]'); await W(300); r = await H('return g');
 ok('Resume gives the saved level and score', r.run && r.mode == 'normal' && r.st.level == lvS && r.st.score == scS, r.st);
 // ---- a record file that cannot be read is left alone: no medals, nothing written ----
 await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(() => localStorage.setItem('wl-whack-rec', '{"lv":9,'));
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g'); s = await scrn(p);
 ok('unreadable records: no medals, no medal on the screen, nothing written', r.recBad && r.med.join() == '0,0,0,0' && r.mpts == 0 && r.mal == 'wood' && (await recLS(p)) == '{"lv":9,', {med:r.med, s});
 await H('h.help(3); return 1'); await W(250); c = await card(p);
 ok('unreadable records: the Medals page says why and fits', c && c.mbad && c.star == '00' && c.sh <= c.ch + 1 && (await recLS(p)) == '{"lv":9,', c && {mbad:c.mbad, sh:c.sh, ch:c.ch});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone (emulated iPhone 12, touch) ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await quiet(q); await q.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), Object.assign({}, OLD, {lv:10, rb:1300}));
 await open(q, M.app); await quiet(q); let g = await HM('return g'); s = await scrn(q);
 ok('phone: the medal, the line and five buttons on the board', g.touch && s.med == 'n3' && s.medIn && s.n == 6 && s.in && /You hold the Gold medal of Whack-a-Gopher\./.test(s.txt), s);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-gp=wk-b2]'); await q.waitForTimeout(250); await q.tap('[data-tab="3"]'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Medals page fits, four tabs on one line, the Star mallet open', c && c.tabs == '00010' && c.oneLine && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.pts == '8' && c.star == '10', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, pts:c.pts, star:c.star});
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-mal=star]'); await q.waitForTimeout(200); g = await HM('return g'); ok('phone: a tap picks the Star mallet', g.mal == 'star', g.mal);
 await q.tap('[data-gp=wk-ok]'); await q.waitForTimeout(250); await q.tap('[data-gp=wk-b0]'); await q.waitForTimeout(400); await HM(calm + 'h.show(4, "normal"); return 1'); await q.waitForTimeout(150); await q.tap('[data-hole="4"]'); await q.waitForTimeout(120); g = await HM('return g');
 ok('phone: a tap bonks with the Star mallet for 10', g.run && g.st.score == 10 && g.fx.mallets == 1, {st:g.st, fx:g.fx});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
