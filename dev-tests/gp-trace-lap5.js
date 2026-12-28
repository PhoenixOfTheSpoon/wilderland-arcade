// Games Polish, lap 5: Trace & Write (48i). Letter pairs (the seventh set, Aa to Zz, opens at 40 stars), its label, seven sets on one line, S to skip and 1 to 7 to pick a set,
// banners that never repeat and move on faster when more wait, From Memory saying what cost the star, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.trace, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('trace')`); await q.waitForTimeout(1500); await noWN(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-card]'); if (!c) return null; const k = c.querySelector('div'), o = c.querySelector('[data-gp=tw-ok]').getBoundingClientRect(), tb = [...c.querySelectorAll('[data-tab]')];
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, sym:/[^\x00-\x7F]/.test(k.textContent), tabs:tb.map(e => e.textContent + e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const tabs = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]').getBoundingClientRect(), hb = document.querySelector('[data-gp=tw-help]').getBoundingClientRect(), t = [...document.querySelectorAll('[data-set]')]; return {n:t.map(e => e.dataset.set + e.dataset.open).join(), txt:t.map(e => e.textContent).join(), row:Math.round(hb.top - t[0].getBoundingClientRect().top), fit:hb.right <= w.right - 4 && t[t.length-1].getBoundingClientRect().right < hb.left && t[0].getBoundingClientRect().left >= w.left, gap:Math.round(hb.left - t[t.length-1].getBoundingClientRect().right), hbH:Math.round(hb.height / (w.width/480)), minH:Math.round(Math.min(...t.map(e => e.getBoundingClientRect().height)))}; });
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf('// ================= TRACE & WRITE'), src.indexOf('// ================= ROOT OUT'));
 ok('no emoji or symbol characters in the Trace & Write code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // ---- an old record file loads unchanged; Aa is shut at 39 stars ----
 const OLD = {n:20, st:39, p3:4, rd:3, bs:900, pr:0, pk:'berry', ms:5, mb:7, mg:1};
 await p.evaluate(o => localStorage.setItem('wl-trace-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r, t;
 r = await H('return g'); ok('an old record file loads with every number as it was and the pen it had', r.rec.st == 39 && r.rec.bs == 900 && r.rec.rd == 3 && r.rec.mb == 7 && !r.recBad && r.pen == 'berry' && r.set == 'upper', r.rec);
 ok('the stored file itself is untouched by opening the game', await p.evaluate(() => localStorage.getItem('wl-trace-rec')) == JSON.stringify(OLD));
 t = await tabs(p); ok('seven sets on one line with How to play; Aa and Days are shut at 39 stars', t.n == 'upper1,lower1,digits1,words1,trail1,days0,pairs0' && /Aa$/.test(t.txt) && Math.abs(t.row) < 8 && t.fit && t.gap >= 4 && t.hbH < 40, t);
 ok('letter pairs need 40 stars', r.PAIRS_NEED == 40 && !r.pairsOpen, r.PAIRS_NEED);
 await p.click('[data-set=pairs]'); await p.waitForTimeout(150); r = await H('return g'); ok('a click on the shut Aa says what is missing and changes nothing', r.set == 'upper' && r.note == 'Letter pairs open at 40 stars. You have 39.', r.note);
 await p.keyboard.press('7'); await p.waitForTimeout(100); r = await H('return g'); ok('the 7 key on the shut set does the same', r.set == 'upper' && /40 stars/.test(r.note), r.note);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(450); r = await card(p);
 ok('page one names the letter pairs, S and the number keys, in plain text, and still fits', r && /letter pairs \(Aa\) at 40/.test(r.txt) && /\(S\)/.test(r.txt) && /1 to 7 pick a set/.test(r.txt) && !r.sym && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.okVis && r.sks == 'pine1,berry1,lake0,gold0,ink0' && r.tabs == 'How to play1,From Memory0,Days0,Medals0', r && {sh:r.sh, ch:r.ch, sw:r.sw, cw:r.cw, txt:r.txt});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('7'); await p.keyboard.press('s'); await p.waitForTimeout(80); r = await H('return g'); ok('under the card 7 and S do nothing', r.helpOpen && r.set == 'upper' && r.stars.length == 0, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 // ---- banners: no repeats, and a waiting one shortens the one on show ----
 await H(`h.say('ONE'); h.say('ONE'); h.say('TWO'); h.say('ONE'); h.say('THREE'); h.say('TWO'); return 1`); await p.waitForTimeout(120); r = await H('return g');
 ok('the same banner is not queued twice', r.ban == 'ONE' && r.banQ.join() == 'TWO,THREE' && r.said.join() == 'ONE,TWO,THREE', {ban:r.ban, q:r.banQ, said:r.said});
 const seen = []; const t0 = Date.now(); let tTwo = 0, tEnd = 0; for (let i = 0; i < 60; i++) { await p.waitForTimeout(100); r = await H('return g'); if (r.ban && seen[seen.length-1] != r.ban) { seen.push(r.ban); if (r.ban == 'TWO') tTwo = Date.now() - t0; } if (!r.ban && !r.banQ.length) { tEnd = Date.now() - t0; break; } }
 ok('all three show in turn; a banner with one waiting behind it stays about 1.25 s, the last one the full 1.8 s', seen.join() == 'ONE,TWO,THREE' && tTwo > 700 && tTwo < 1700 && tEnd > 3800 && tEnd < 5600, {seen, tTwo, tEnd});
 // ---- S skips; a held S is one skip ----
 await H(`h.set({adv:60000, round:['L','L','L','L','L','L']}); return 1`); await p.waitForTimeout(120);
 await p.keyboard.down('s'); await p.keyboard.down('s'); await p.keyboard.down('s'); await p.keyboard.up('s'); await p.waitForTimeout(80); r = await H('return g');
 ok('S skips one shape with no stars (a held key is one skip)', r.idx == 1 && r.stars.join() == '0' && r.score == 0, {idx:r.idx, st:r.stars});
 await p.keyboard.press('S'); await p.waitForTimeout(60); r = await H('return g'); ok('a capital S works too', r.idx == 2 && r.stars.join() == '0,0', r.stars);
 // ---- the trace that reaches 40 stars opens the pairs ----
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('a three-star trace takes 39 stars to 42 and opens the letter pairs with a banner', r.fb && r.fb.s == 3 && r.rec.st == 42 && r.pairsOpen && r.said.includes('LETTER PAIRS ARE OPEN') && !r.said.includes('DAYS AND MONTHS ARE OPEN'), {st:r.rec.st, said:r.said});
 const ptsL = r.fb.pts; ok('the record file gained no new field', Object.keys(JSON.parse(await p.evaluate(() => localStorage.getItem('wl-trace-rec')))).sort().join() == Object.keys(OLD).sort().join());
 t = await tabs(p); ok('the Aa pill is open now and the row still fits', /pairs1/.test(t.n) && t.fit && Math.abs(t.row) < 8, t);
 await p.keyboard.press('7'); await p.waitForTimeout(80); r = await H('return g'); ok('while the stars show, 7 does not change the set', r.set == 'upper', r.set);
 await p.waitForTimeout(450); await H('h.goOn(); return 1'); await p.waitForTimeout(150);
 await p.keyboard.press('7'); await p.waitForTimeout(100); r = await H('return g'); ok('in a round with stars the first 7 only asks', r.set == 'upper' && r.note == 'Tap Aa again to leave this round', r.note);
 await p.keyboard.press('7'); await p.waitForTimeout(200); r = await H('return g');
 ok('the second 7 deals a round of 8 letter pairs, each a capital with its own small letter, no pair twice', r.set == 'pairs' && r.round.length == 8 && r.round.every(x => /^[A-Z][a-z]$/.test(x) && x[0].toLowerCase() == x[1]) && new Set(r.round).size == 8 && r.idx == 0 && r.score == 0, r.round);
 // ---- every pair: two green dots on the shape, the pair inside the page ----
 let bad = []; for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { r = await p.evaluate(c => { const h = window.Arcade._dbg.trace; h.set({round:[c]}); const g = h.gp(); return {t:g.t, n:g.dots.length, on:g.dots.every(d => d.on), x0:g.box.x, x1:g.box.x + g.box.w, y0:g.box.y, y1:g.box.y + g.box.h, fs:g.fs, sep:g.dots.length == 2 ? g.dots[1].x - g.dots[0].x : 0}; }, ch + ch.toLowerCase());
   if (!(r.n == 2 && r.on && r.x0 >= 8 && r.x1 <= 472 && r.y0 >= 90 && r.y1 <= 366 && r.fs == 230 && r.sep > 40)) bad.push(r); }
 ok('all 26 pairs fit on the page at the same size, under the strip, with a dot on each letter', !bad.length, bad.slice(0, 4));
 await H(`h.set({round:['Gg','Mm','Qq']}); return 1`); await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(700); r = await H('return g');
 ok('a pair is graded and paid like every other shape (three stars, the usual points)', r.fb && r.fb.s == 3 && r.fb.pts >= 300 && r.fb.pts <= 350 && Math.abs(r.fb.pts - ptsL) <= 50 && r.score == r.fb.pts && r.rec.st == 45, {fb:r.fb, ptsL, sc:r.score});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.goOn(); return 1'); await p.waitForTimeout(200); await H(`h.set({round:['Mm','Qq','Ww']}); return 1`); await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // ---- the save after a reload ----
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(600); await H('h.goOn(); return 1'); await p.waitForTimeout(200); const before = await H('return g');
 ok('one pair done, the second is on the page', before.set == 'pairs' && before.idx == 1 && before.stars.join() == '3' && before.t == 'Qq', before.stars);
 await p.evaluate(app + '.closeGame ? ' + app + '.closeGame() : 0').catch(() => {}); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p);
 r = await H('return g'); ok('after a reload the pairs round comes back: set, pairs, place, score, stars, records', r.set == 'pairs' && r.round.join() == 'Mm,Qq,Ww' && r.idx == 1 && r.score == before.score && r.stars.join() == '3' && r.rec.st == before.rec.st && r.pairsOpen, {set:r.set, round:r.round, idx:r.idx, sc:r.score});
 t = await tabs(p); ok('and the Aa pill is the lit one', /pairs1/.test(t.n) && t.fit, t);
 // ---- 1 picks ABC again (asks twice) ----
 await p.keyboard.press('1'); await p.waitForTimeout(80); r = await H('return g'); ok('1 asks before it leaves the pairs round', r.set == 'pairs' && r.note == 'Tap ABC again to leave this round', r.note);
 await p.keyboard.press('1'); await p.waitForTimeout(150); r = await H('return g'); ok('the second 1 goes to ABC', r.set == 'upper' && r.round.length == 8, r.set);
 await p.keyboard.press('3'); await p.waitForTimeout(150); r = await H('return g'); ok('3 goes to the numbers at once from a fresh round', r.set == 'digits' && r.round.length == 10, r.set);
 await p.keyboard.press('7'); await p.waitForTimeout(150);
 // ---- From Memory with pairs, and the line that says what cost the star ----
 ok('From Memory opens from the pairs', (await H(`return h.swap('m')`)) === true); await p.waitForTimeout(150); r = await H('return g');
 ok('a From Memory round of 6 pairs, shown for the longer look', r.mode == 'm' && r.set == 'pairs' && r.round.length == 6 && r.round.every(x => /^[A-Z][a-z]$/.test(x)) && r.looking && r.lookLeft > 2700, {round:r.round, look:r.lookLeft});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const C_MSG = ['', 'Good start. Part is not covered', 'Nice! Not all of it is covered'], O_MSG = ['', 'Good start. Some lines do not fit', 'Nice! A line or two do not fit'], PLAIN = ['Look closely next time', 'Good start', 'Nice writing!', 'Just like the shape!'];
 const got = {}; let wrong = [];
 const cv = await p.evaluate(() => { const c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return {x:c.left, y:c.top, k:c.width/480}; });
 // a filled L with the last rows taken back (a part is missing), and a filled L with stray lines through the empty corner of its box (lines that do not fit)
 const tries = [[0,0,'L'],[3,0,'L'],[5,0,'L'],[3,0,'T'],[5,0,'T'],[7,0,'T'],[9,0,'T'],[11,0,'T'],[14,0,'T'],[0,1,'L'],[0,2,'L'],[0,3,'L'],[0,5,'L'],[-1,0,'L'],[-2,0,'L']];
 for (const [cut, stray, sh] of tries) { await H(`h.set({adv:60000, round:['${sh}','L']}); h.set({look:0}); return 1`); await p.waitForTimeout(80); const bx = (await H('return g')).box, PX = v => cv.x + v*cv.k, PY = v => cv.y + v*cv.k;
   if (cut < 0) { const o = cut == -1 ? 20 : 12; await p.mouse.move(PX(bx.x + o), PY(bx.y + 6)); await p.mouse.down(); await p.mouse.move(PX(bx.x + o), PY(bx.y + bx.h - o), {steps:8}); await p.mouse.move(PX(bx.x + bx.w - 6), PY(bx.y + bx.h - o), {steps:6}); await p.mouse.up(); }   // a thin L written by hand down the middle of the shape
   else { await H('h.fill(); return 1'); for (let i = 0; i < cut; i++) await p.click('[data-gp=tw-undo]'); } for (let i = 0; i < stray; i++) { const X = f => cv.x + (bx.x + bx.w*f)*cv.k, Y = f => cv.y + (bx.y + bx.h*f)*cv.k; await p.mouse.move(X(.45 + i*.1), Y(.05)); await p.mouse.down(); await p.mouse.move(X(.9), Y(.3 + i*.08), {steps:6}); await p.mouse.up(); }
   await H('h.check(); return 1'); await p.waitForTimeout(80); r = await H('return g'); const f = r.fb; if (!f) { wrong.push({cut, stray, f}); continue; }
   const why = f.s == 0 || f.s == 3 ? '' : 100 - f.cov >= f.out ? 'c' : 'o', want = why == 'c' ? C_MSG[f.s] : why == 'o' ? O_MSG[f.s] : PLAIN[f.s]; got[f.s + why] = (got[f.s + why] || 0) + 1; if (process.env.GPV) console.log('   ', sh, cut, stray, JSON.stringify(f)); if (f.msg != want || f.why != why || f.pts != 0 || !r.fbm) wrong.push({cut, stray, f, want});
   if (shot && f.s && f.s < 3 && !got['shot' + why]) { got['shot' + why] = 1; await p.waitForTimeout(600); await p.screenshot({path:shot.replace('.png','-7' + why + '.png'), clip:clip(B)}); } await p.waitForTimeout(460); await H('h.goOn(); return 1'); await p.waitForTimeout(80); }
 ok('From Memory: three stars and no stars keep the old words; one or two stars say what cost the star', !wrong.length && got['3'] >= 1, {wrong:wrong.slice(0, 3), got});
 ok('both kinds of line were really seen: a part missing, and lines that do not fit', (got['1c'] || 0) + (got['2c'] || 0) >= 1 && (got['1o'] || 0) + (got['2o'] || 0) >= 1, got); console.log('   From Memory results:', JSON.stringify(got));
 r = await H('return g'); ok('From Memory paid nothing and the tracing record did not move', r.rec.st == before.rec.st && r.rec.bs == 900, r.rec);
 // ---- phone ----
 const ctx2 = await b.newContext({...devices['iPhone 12']}); await ctx2.route(/gstatic\.com|googleapis\.com/, q=>q.abort()); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
 await p2.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i','1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-trace-rec', JSON.stringify({st:45, rd:3, bs:900, pk:'berry'})); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); });
 await p2.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p2.waitForTimeout(5000); await open(p2, app); const H2 = mk(p2); let B2 = await box(p2);
 t = await tabs(p2); ok('phone: seven sets and How to play on one line, inside the screen; Days still shut at 45 stars', t.n == 'upper1,lower1,digits1,words1,trail1,days0,pairs1' && Math.abs(t.row) < 8 && t.fit && B2.x >= 0 && B2.x + B2.w <= B2.iw + 1, {t, B2});
 await p2.tap('[data-set=pairs]'); await p2.waitForTimeout(250); r = await H2('return g'); ok('phone: a tap opens the letter pairs', r.set == 'pairs' && r.round.length == 8, r.set);
 await H2(`h.set({round:['Ww','Jj']}); return 1`); await p2.waitForTimeout(250); if (shot) await p2.screenshot({path:shot.replace('.png','-8.png')});
 await p2.tap('[data-gp=tw-help]'); await p2.waitForTimeout(500); r = await card(p2); ok('phone: page one fits, names the pairs and says nothing about keys', r && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.okVis && /letter pairs \(Aa\) at 40/.test(r.txt) && !/H opens|\(S\)|1 to 7/.test(r.txt), r && {sh:r.sh, ch:r.ch, txt:r.txt});
 if (shot) await p2.screenshot({path:shot.replace('.png','-9.png')});
 const e1 = errs.concat(errs2).filter(e => !/Failed to load resource/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 4));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
