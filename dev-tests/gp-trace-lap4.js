// Games Polish, lap 4: Trace & Write (46e). Medals from old records, the Medals page, the Plum pen, the feedback line that says what cost the star, the medal on the end cards and next to BEST,
// a From Memory shape dealt under the open card waits for it, and the camera's drawn frame (tried with Chromium's own make-believe camera).
const L = require('./lib.js'); const { chromium, devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.trace, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('trace')`); await q.waitForTimeout(1500); await noWN(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'), r = w.getBoundingClientRect(), c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, cx:c.left, cy:c.top, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-card]'); if (!c) return null; const k = c.querySelector('div'), o = c.querySelector('[data-gp=tw-ok]').getBoundingClientRect(), a = document.activeElement, tb = [...c.querySelectorAll('[data-tab]')], kr = k.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, sym:/[^\x00-\x7F]/.test(k.textContent), kb:c.dataset.kb,
     tabs:tb.map(e => e.textContent + e.dataset.on).join(), tabRow:Math.round(Math.max(...tb.map(e => e.getBoundingClientRect().top)) - Math.min(...tb.map(e => e.getBoundingClientRect().top))), tabFit:tb.every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= kr.right),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), rows:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + ':' + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(d => d.dataset.got).join('')).join(' '),
     pts:(c.querySelector('[data-gp=tw-mpts]') || {dataset:{}}).dataset.pts, plumLive:(c.querySelector('[data-sk=plum]') || {dataset:{}}).dataset.live || '0',
     foc:a && c.contains(a) ? (a.dataset.fid || a.dataset.gp || '?') : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tw-card]'));
 const endCard = q => q.evaluate(() => { const e = document.querySelector('[data-gp=tw-end]'); if (!e) return null; const m = e.querySelector('[data-gp=tw-endmed]'); return {txt:e.textContent, inner:e.innerText, m:m ? m.dataset.m : null, first:e.firstChild === m}; });
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf('// ================= TRACE & WRITE'), src.indexOf('// ================= ROOT OUT'));
 ok('no emoji or symbol characters in the Trace & Write code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // ---- an old record file: it loads unchanged, and its old bests already hold medals ----
 const OLD = {n:9, st:20, p3:4, rd:3, bs:1234, pr:1, pk:'pine', ms:5, mb:7, mg:1};
 await p.evaluate(o => localStorage.setItem('wl-trace-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r, t;
 r = await H('return g'); ok('an old record file loads with every number as it was', r.rec.st == 20 && r.rec.bs == 1234 && r.rec.rd == 3 && r.rec.mb == 7 && r.rec.p3 == 4 && !r.recBad && r.pen == 'pine', r.rec);
 ok('the stored file itself is untouched by opening the game', await p.evaluate(() => localStorage.getItem('wl-trace-rec')) == JSON.stringify(OLD));
 ok('old bests count: bronze for tracing (1,234) and From Memory (7), none yet for the careful hand (4); 2 medal points', r.medals.join() == '1,1,0' && r.mpts == 2, {m:r.medals, p:r.mpts});
 ok('the medal limits and the lines that name the next medal', JSON.stringify(r.MED) == JSON.stringify([{k:'c',rec:'bs',lim:[1000,1700,2400]},{k:'m',rec:'mb',lim:[6,11,15]},{k:'h',rec:'p3',lim:[10,40,100]}]) && r.mline[0] == 'Bronze medal. Silver at 1,700.' && r.mline[1] == 'Bronze medal. Silver at 11.' && r.mline[2] == 'Next: Bronze medal at 10 three-star traces.' && r.PLUM_NEED == 5, r.mline);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card: four tabs, the Medals page ----
 await p.keyboard.press('h'); await p.waitForTimeout(450); r = await card(p);
 ok('page one: four tabs on one line that fit, the five old pens, no scrolling', r && r.tabs == 'How to play1,From Memory0,Days0,Medals0' && r.tabRow == 0 && r.tabFit && r.sks == 'pine1,berry0,lake0,gold0,ink0' && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.okVis, r && {tabs:r.tabs, row:r.tabRow, fit:r.tabFit, sks:r.sks, sh:r.sh, ch:r.ch});
 await p.click('[data-tab="3"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the Medals page: three rows with the record, the medal held and which limits are reached', r && r.tabs == 'How to play0,From Memory0,Days0,Medals1' && r.rows == 'c:1:1234:100 m:1:7:100 h:0:4:000', r && r.rows);
 ok('the Medals page: 2 medal points, the shut Plum pen, plain text, it fits', r.pts == '2' && r.sks == 'plum0,fern0' && r.plumLive == '0' && /5 medal points/.test(r.txt) && /no points and no tickets/.test(r.txt) && /Medal points: 2 of 9/.test(r.txt) && !r.sym && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.okVis && r.tabRow == 0 && r.tabFit, {pts:r.pts, sks:r.sks, sh:r.sh, ch:r.ch, txt:r.txt});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=plum]'); await p.waitForTimeout(450); r = await H('return g'); ok('a click on the shut Plum pen does nothing', r.pen == 'pine' && r.helpOpen && r.helpPage == 3, r.pen);
 const walk = []; for (let i=0;i<6;i++) { await p.keyboard.press('Tab'); walk.push((await card(p)).foc); }
 ok('Tab walks the four tabs and Got it, skips the shut pen and stays in the card', walk.join() == 'tab0,tab1,tab2,tab3,tw-ok,tab0', walk);
 await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok('Escape closes the card, not the game', !(await hasCard(p)) && !!(await H('return 1')));
 for (const pg of [1, 2]) { await H('h.help(' + pg + ')'); await p.waitForTimeout(120); r = await card(p); ok('page ' + (pg + 1) + ' still fits with four tabs', r && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.tabRow == 0 && r.tabFit && r.okVis, r && {sh:r.sh, ch:r.ch}); await p.keyboard.press('Escape'); await p.waitForTimeout(80); }
 // ---- the feedback line says what cost the star ----
 await H(`h.set({adv:60000, round:['L','L','L','L']}); return 1`); await p.waitForTimeout(150); let g0 = await H('return g');
 const cx = x => B.cx + x*B.k, cy = y => B.cy + y*B.k, bx = g0.box;
 await p.mouse.move(cx(bx.x + 14), cy(bx.y + 10)); await p.mouse.down(); await p.mouse.move(cx(bx.x + 14), cy(bx.y + 60), {steps:6}); await p.mouse.up();
 await H('h.check(); return 1'); r = await H('return g'); ok('a short line: the line says to cover more, and Covered is the weak number', r.fb && r.fb.s < 3 && r.fb.why == 'c' && /Cover/.test(r.fb.msg) && r.fb.cov < 60, r.fb);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(500); await H('h.goOn(); return 1'); await p.waitForTimeout(100);
 await H('h.fill(); return 1'); for (let k = 0; k < 5; k++) { await p.mouse.move(cx(40), cy(110 + k*30)); await p.mouse.down(); await p.mouse.move(cx(440), cy(125 + k*30), {steps:8}); await p.mouse.up(); }
 await H('h.check(); return 1'); r = await H('return g'); ok('the shape covered but ink all over the page: the line says to stay inside', r.fb && r.fb.s < 3 && r.fb.why == 'o' && /inside/i.test(r.fb.msg) && r.fb.cov > 90 && r.fb.out > 10, r.fb);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(500); await H('h.goOn(); return 1'); await p.waitForTimeout(100); const sc0 = (await H('return g')).score;
 await H('h.fill(); h.check(); return 1'); r = await H('return g'); ok('a full careful trace is still Perfect! for 350 points, with no tip', r.fb && r.fb.s == 3 && r.fb.pts == 350 && r.fb.msg == 'Perfect!' && r.fb.why == '' && r.score == sc0 + 350, r.fb);
 // ---- a medal in the middle of a round: the careful hand ----
 await H(`h.set({adv:250, rec:{p3:9}, round:['T','L','I','H','E','F','A','V']}); return 1`); await p.waitForTimeout(150);
 await H('h.fill(); h.check(); return 1'); r = await H('return g');
 ok('the tenth three-star trace earns BRONZE MEDAL: CAREFUL HAND at once (banner, record 10)', r.rec.p3 == 10 && r.medals[2] == 1 && r.said.includes('BRONZE MEDAL: CAREFUL HAND') && r.newMd && r.newMd.k == 'h' && r.newMd.m == 1 && r.mpts == 3, {p3:r.rec.p3, said:r.said, m:r.medals});
 await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(350);
 // ---- the round ends: gold for tracing, the Plum pen, the end card ----
 for (let i = 1; i < 8; i++) { await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(i == 7 ? 150 : 420); }
 await p.waitForTimeout(600); r = await H('return g'); let e = await endCard(p);
 ok('a perfect round is 2,800 points as before and is the new best', r.done && r.score == 2800 && r.rec.bs == 2800 && r.stars.join('') == '33333333', {s:r.score, st:r.stars});
 ok('it earns GOLD MEDAL: TRACING and, at 5 medal points, the Plum pen is put on', r.medals.join() == '3,1,1' && r.mpts == 5 && r.said.includes('GOLD MEDAL: TRACING') && r.said.includes('NEW PEN: PLUM') && r.pen == 'plum' && r.rec.pk == 'plum', {m:r.medals, said:r.said, pen:r.pen});
 ok('the end card: a drawn gold medal first, the old line with the points written in full, and the new medal on its own line', e && e.m == '3' && e.first && /24 of 24 stars, 2,800 points\nNew: the Gold medal!/.test(e.inner) && !/[^\x00-\x7F]/.test(e.txt), e);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 ok('the record file gained no field (only pk changed its value)', Object.keys(JSON.parse(await p.evaluate(() => localStorage.getItem('wl-trace-rec')))).sort().join() == Object.keys(OLD).sort().join());
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); e = await endCard(p); ok('Enter deals the next round as before', !e && !r.done && r.idx == 0 && r.score == 0 && r.newMd == null, r.idx);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 r = await H('return g'); ok('with gold the line says so', r.mline[0] == 'Gold medal.', r.mline);
 // ---- the Plum pen on the Medals page ----
 await H('h.help(0)'); await p.waitForTimeout(450); await p.click('[data-sk=pine]'); await p.waitForTimeout(150); r = await H('return g'); ok('Pine green can be put back on (page one)', r.pen == 'pine', r.pen);
 await p.waitForTimeout(400); await p.click('[data-tab="3"]'); await p.waitForTimeout(450); t = await card(p); ok('the Medals page now shows gold, two bronzes, 5 points and an open Plum pen', t.rows == 'c:3:2800:111 m:1:7:100 h:1:' + r.rec.p3 + ':100' && t.pts == '5' && t.sks == 'plum1,fern0' && t.plumLive == '1' && t.sh <= t.ch + 1, t.rows);
 await p.click('[data-sk=plum]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click puts Plum on and the card stays on the Medals page', r.pen == 'plum' && r.helpOpen && r.helpPage == 3, r.pen);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 // ---- From Memory: its own medal, and a shape dealt under the card waits for it ----
 await H(`h.set({adv:900}); return h.swap('m')`); await p.waitForTimeout(200); r = await H('return g'); ok('From Memory starts', r.mode == 'm' && r.round.length == 6 && r.looking, r.mode);
 await H('h.set({look:0}); return 1'); await p.waitForTimeout(450); await H('h.fill(); h.check(); return 1'); r = await H('return g'); ok('a From Memory check gives stars and no points, with its old words', r.fbm && r.fb.pts == 0 && r.fb.why == '' && r.score == 0, r.fb);
 await H('h.help(1)'); await p.waitForTimeout(1300); r = await H('return g'); const left0 = r.lookLeft;
 ok('the next shape was dealt under the open card and its look is held', r.helpOpen && r.idx == 1 && !r.fb && r.held > 2000, {idx:r.idx, held:r.held});
 await p.waitForTimeout(700); r = await H('return g'); ok('the look does not run down behind the card', Math.abs(r.lookLeft - left0) < 5 && r.looking, {a:left0, b:r.lookLeft});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); r = await H('return g'); ok('closing the card gives the whole look back', !r.helpOpen && r.held == 0 && r.looking && r.lookLeft > 2000, r.lookLeft);
 await H('h.set({adv:200}); return 1');
 for (let i = 1; i < 6; i++) { await H('h.set({look:0}); return 1'); await p.waitForTimeout(420); await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(i == 5 ? 150 : 330); }
 await p.waitForTimeout(500); r = await H('return g'); e = await endCard(p); const mt = r.stars.reduce((a, c) => a + c, 0), tier = mt >= 15 ? 3 : mt >= 11 ? 2 : 1;
 ok('the From Memory round ends with its best in the record', r.done && r.mode == 'm' && r.rec.mb == Math.max(7, mt) && r.medals[1] == tier, {st:r.stars, mb:r.rec.mb});
 ok('its end card shows the From Memory medal and its line; no points went to the arcade', e && e.m == String(tier) && e.first && /No points here: it is practice\.\n/.test(e.inner) && (tier > 1 ? r.said.includes(['', '', 'SILVER', 'GOLD'][tier] + ' MEDAL: FROM MEMORY') && new RegExp('New: the ' + ['', '', 'Silver', 'Gold'][tier] + ' medal!').test(e.inner) : /Bronze medal\. Silver at 11\./.test(e.inner)) && r.score == 0, {e, said:r.said});
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.click('[data-gp=tw-end] button:has-text("Back to tracing")'); await p.waitForTimeout(300); r = await H('return g'); ok('Back to tracing works from the end card of a round whose last shape was checked (it did nothing before)', r.mode == 'c' && !r.done && !r.fb && !r.end, r.mode);
 await H(`h.set({adv:150, round:['L']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(700); await p.click('[data-gp=tw-end] button:has-text("From Memory")'); await p.waitForTimeout(300); r = await H('return g'); ok('From Memory works from the end card of a tracing round whose last letter was checked', r.mode == 'm' && !r.done && !r.fb && r.looking && !r.kept, {mode:r.mode, fb:r.fb});
 await H(`return h.swap('c')`); await p.waitForTimeout(200); r = await H('return g'); ok('and back', r.mode == 'c', r.mode);
 // ---- a saved round and the records come back after a reload ----
 await H(`h.set({adv:200, round:['O','C','S','U']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(500); await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(500); const before = await H('return g');
 ok('two letters done, the third is up', before.idx == 2 && before.stars.length == 2 && before.t == 'S', {i:before.idx, t:before.t});
 await p.evaluate(app + '.close && ' + app + '.close()').catch(() => {}); await p.waitForTimeout(300);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); await noWN(p); r = await H('return g');
 ok('after a reload the round comes back: letters, place, score, stars', r.round.join() == 'O,C,S,U' && r.idx == 2 && r.score == before.score && r.stars.join() == before.stars.join() && !r.badSnap, {round:r.round, idx:r.idx, score:r.score});
 ok('after a reload the records, the medals and the Plum pen are as they were', r.rec.bs == 2800 && r.rec.p3 == before.rec.p3 && r.rec.mb == before.rec.mb && r.medals.join() == before.medals.join() && r.mpts == before.mpts && r.pen == before.pen, {m:r.medals, pen:r.pen});
 // ---- a record file that cannot be read: no medals, nothing written ----
 await p.evaluate(app + '.close && ' + app + '.close()').catch(() => {}); await p.waitForTimeout(300);
 await p.evaluate(() => localStorage.setItem('wl-trace-rec', '{bad'));
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); await noWN(p);
 await H(`h.set({adv:200, round:['L','T']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('an unreadable record file: no medals, the plain pen, and the file is left exactly as it is', r.recBad && r.pen == 'pine' && r.said.every(s => !/MEDAL/.test(s)) && (await p.evaluate(() => localStorage.getItem('wl-trace-rec'))) == '{bad', {said:r.said, pen:r.pen});
 await H('h.help(3)'); await p.waitForTimeout(200); t = await card(p); ok('the Medals page still opens then', t && /Medal points/.test(t.txt) && t.sks == 'plum' + (r.mpts >= 5 ? 1 : 0) + ',fern0', t && t.sks); await p.keyboard.press('Escape');
 // ---- a phone ----
 const ctx2 = await b.newContext({...devices['iPhone 12']}); await ctx2.route(/gstatic\.com|googleapis\.com/, q=>q.abort()); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
 await p2.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i','1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-trace-rec', JSON.stringify({st:70, rd:3, bs:1800, mb:16, p3:45, dw:12, pk:'maple'})); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); });
 await p2.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p2.waitForTimeout(5000); await open(p2, app); const H2 = mk(p2);
 r = await H2('return g'); ok('phone: silver, gold and silver from an old file, 7 points, the pen that was on stays on', r.medals.join() == '2,3,2' && r.mpts == 7 && r.pen == 'maple', {m:r.medals, pen:r.pen});
 if (shot) await p2.screenshot({path:shot.replace('.png','-10.png')});
 await p2.tap('[data-gp=tw-help]'); await p2.waitForTimeout(500); await p2.tap('[data-tab="3"]'); await p2.waitForTimeout(450); t = await card(p2);
 ok('phone: the Medals page fits, four tabs on one line, the Plum pen is open', t && t.tabs == 'How to play0,From Memory0,Days0,Medals1' && t.tabRow == 0 && t.tabFit && t.sh <= t.ch + 1 && t.sw <= t.cw + 1 && t.okVis && t.sks == 'plum1,fern0' && t.rows == 'c:2:1800:110 m:3:16:111 h:2:45:110', t && {sh:t.sh, ch:t.ch, rows:t.rows, fit:t.tabFit});
 if (shot) await p2.screenshot({path:shot.replace('.png','-11.png')});
 await p2.tap('[data-sk=plum]'); await p2.waitForTimeout(250); r = await H2('return g'); ok('phone: a tap puts the Plum pen on', r.pen == 'plum', r.pen);
 await ctx2.close();
 // ---- the camera, with the browser's make-believe camera (a moving test picture, not paper) ----
 const b3 = await chromium.launch({args:['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']}); const ctx3 = await b3.newContext({viewport:{width:1366, height:800}, permissions:['camera']}); await ctx3.route(/gstatic\.com|googleapis\.com/, q=>q.abort());
 const p3 = await ctx3.newPage(); const errs3 = []; p3.on('pageerror', e => errs3.push(e.message));
 await p3.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i','1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); });
 await p3.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p3.waitForTimeout(5000); await open(p3, app); const H3 = mk(p3), B3 = await box(p3);
 await H3(`h.set({adv:60000, round:['B','R']}); return 1`); await p3.click('[data-gp=tw-cam]'); await p3.waitForTimeout(2500); r = await H3('return g');
 if (!r.camLive) console.log('NOTE the make-believe camera did not start here (' + (r.note || r.camMsg) + '): the camera checks are skipped');
 else { ok('camera: it starts and shows the frame', r.cam && r.camLive && !r.fb, {cam:r.cam, msg:r.camMsg});
   if (shot) await p3.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B3)});
   const px = await p3.evaluate(() => { const c = document.querySelector('[data-gp=tw-page]'), k = c.width/480, d = (x, y) => [...c.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data].slice(0, 3); return {corner:d(90, 50), mid:d(240, 30)}; });
   ok('camera: a cream corner is drawn on the frame', px.corner[0] > 225 && px.corner[1] > 220 && px.corner[2] > 200, px);
   await p3.click('[data-gp=tw-wrap] button:has-text("Snap")'); await p3.waitForTimeout(500); r = await H3('return g'); ok('camera: Snap counts down', r.countdown > 0, r.countdown);
   await p3.waitForTimeout(3200); r = await H3('return g'); ok('camera: after the count the picture is checked (stars with the old words) or a plain note says why not', r.countdown == 0 && (r.fb ? r.fb.why == '' && /again next time|Good start|Nice writing|Perfect/.test(r.fb.msg) : /No writing seen|Too dark/.test(r.note)), {fb:r.fb, note:r.note});
   if (shot) await p3.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B3)}); }
 const e3 = errs3.filter(e => !/Failed to load resource/.test(e)); ok('camera page: no page errors', !e3.length, e3.slice(0, 4)); await b3.close();
 const e1 = errs.concat(errs2).filter(e => !/Failed to load resource/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 4));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
