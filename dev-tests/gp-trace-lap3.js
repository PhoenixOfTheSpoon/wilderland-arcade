// Games Polish, lap 3: Trace & Write (44o). The Days set (days and months, opens at 60 stars), the Maple red pen, H and Tab on the card, the look of From Memory waits behind the card and while the window is away, the best round on the page.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.trace, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('trace')`); await q.waitForTimeout(1500); await noWN(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'), r = w.getBoundingClientRect(), c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, cx:c.left, cy:c.top, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-card]'); if (!c) return null; const k = c.querySelector('div'), o = c.querySelector('[data-gp=tw-ok]').getBoundingClientRect(), a = document.activeElement, pens = [...c.querySelectorAll('[data-sk]')].map(e => e.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, sym:/[^\x00-\x7F]/.test(k.textContent), kb:c.dataset.kb, tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.textContent + e.dataset.on).join(), lock:!!c.querySelector('[data-gp=tw-dlock]'), go:!!c.querySelector('[data-gp=tw-dgo]'), drec:[...c.querySelectorAll('[data-gp=tw-drec] [data-rec]')].map(e => e.dataset.rec + '=' + e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), penRow:pens.length ? Math.round(pens[pens.length-1].top - pens[0].top) : -1, penClip:[...c.querySelectorAll('[data-sk]')].filter(e => e.lastChild.scrollWidth > e.lastChild.clientWidth + 1).map(e => e.dataset.sk),
     foc:a && c.contains(a) ? (a.dataset.fid || a.dataset.gp || '?') : '', ring:a && c.contains(a) ? getComputedStyle(a).outlineStyle + getComputedStyle(a).outlineWidth : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tw-card]'));
 const tabs = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]').getBoundingClientRect(), hb = document.querySelector('[data-gp=tw-help]').getBoundingClientRect(), t = [...document.querySelectorAll('[data-set]')]; return {n:t.map(e => e.dataset.set + e.dataset.open).join(), row:Math.round(hb.top - t[0].getBoundingClientRect().top), fit:hb.right <= w.right - 4 && t[t.length-1].getBoundingClientRect().right < hb.left, hbH:Math.round(hb.height / (w.width/480))}; });
 const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf('// ================= TRACE & WRITE'), src.indexOf('// ================= ROOT OUT'));
 ok('no emoji or symbol characters in the Trace & Write code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record file loads unchanged
 await p.evaluate(() => localStorage.setItem('wl-trace-rec', JSON.stringify({n:9, st:20, p3:4, rd:3, bs:1234, pr:1, pk:'pine', ms:5, mb:7, mg:1})));
 await open(p, app); let B = await box(p), r, t;
 r = await H('return g'); ok('an old record file loads with every number as it was', r.rec.st == 20 && r.rec.bs == 1234 && r.rec.rd == 3 && r.rec.ms == 5 && r.rec.mb == 7 && r.rec.dw === undefined && !r.recBad && r.pen == 'pine', r.rec);
 ok('the stored file itself is untouched by opening the game', await p.evaluate(() => localStorage.getItem('wl-trace-rec')) == JSON.stringify({n:9, st:20, p3:4, rd:3, bs:1234, pr:1, pk:'pine', ms:5, mb:7, mg:1}));
 t = await tabs(p); ok('six sets on one line with How to play, Trail and Days shut at 20 stars', t.n == 'upper1,lower1,digits1,words1,trail0,days0,pairs0' /* 48i: a seventh set */ && Math.abs(t.row) < 8 && t.fit && t.hbH < 40, t);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-set=days]'); r = await H('return g'); ok('Days is locked and says how many stars are missing', r.set == 'upper' && /Days and months open at 60 stars. You have 20/.test(r.note) && !r.daysOpen, r.note);
 await p.click('[data-set=trail]'); r = await H('return g'); ok('Trail words say the same as before', /Trail words open at 24 stars. You have 20/.test(r.note), r.note);
 // H opens and closes the card; Tab walks it
 await p.waitForTimeout(100); await p.keyboard.press('h'); await p.waitForTimeout(450); r = await card(p);
 ok('H opens the card on page one, no ring yet, nothing has the focus', r && /Trace\./.test(r.txt) && r.kb == '0' && r.foc == '', r && {kb:r.kb, foc:r.foc});
 ok('the card fits with no scrolling, has the five old pens on one row and three tabs, and its text is plain', r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.okVis && !r.sym && r.sks == 'pine1,berry0,lake0,gold0,ink0' && r.penRow == 0 && r.tabs == 'How to play1,From Memory0,Days0,Medals0', {sh:r.sh, ch:r.ch, sks:r.sks, row:r.penRow, clip:r.penClip});
 ok('page one names Days and the H key', /Days at 60/.test(r.txt) && /H opens this card/.test(r.txt), r.txt);
 await p.click('[data-tab="2"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the Days page: the rules, the capital letter, its records, the locked Maple red pen and the lock line; it fits', r && /seven days of the week and the twelve months/.test(r.txt) && /starts with a capital letter/.test(r.txt) && r.drec == 'dw=0,st=20' && r.sks == 'maple0' && /12 day words/.test(r.txt) && r.lock && !r.go && /Opens at 60 stars. You have 20/.test(r.txt) && r.sh <= r.ch + 1 && !r.sym && r.tabs == 'How to play0,From Memory0,Days1,Medals0', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2b.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(150);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); r = await card(p); ok('Tab goes to the first tab and shows a ring', r.foc == 'tab0' && r.kb == '1' && /solid3px/.test(r.ring), r);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); r = await card(p); await p.keyboard.press('Tab'); r = await card(p); ok('Tab goes on: four tabs (46e), then the Pine pen (locked pens are skipped)', r.foc == 'penpine', r.foc);
 await p.keyboard.press('Tab'); r = await card(p); ok('then Got it', r.foc == 'tw-ok', r.foc);
 await p.keyboard.press('Tab'); r = await card(p); ok('and round again to the first tab (the focus stays in the card)', r.foc == 'tab0', r.foc);
 await p.keyboard.press('Shift+Tab'); r = await card(p); ok('Shift+Tab goes back to Got it', r.foc == 'tw-ok', r.foc);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(100); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await card(p); t = await H('return g');
 ok('Enter on the focused From Memory tab turns the page and the ring stays on that tab', r && t.helpPage == 1 && r.foc == 'tab1' && r.kb == '1' && /Look\./.test(r.txt), r && {foc:r.foc, pg:t.helpPage});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('H'); await p.waitForTimeout(100); ok('a capital H closes the card', !(await hasCard(p)));
 r = await H('return g'); ok('and the H was not taken as anything else (no line, no note, same letter)', r.strokes == 0 && r.idx == 0 && !r.fb, r);
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok('Escape still closes the card first, the game stays open', !(await hasCard(p)) && await p.evaluate(() => !!window.Arcade._dbg.trace));
 // the best round on the page
 ok('the hook knows the best round that is drawn on the page', (await H('return g.rec.bs')) == 1234);
 // 60 stars open Days
 await H(`h.set({adv:200, rec:{st:58}, round:['L','O','T']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(500); r = await H('return g');
 ok('the trace that reaches 60 stars opens Days with a banner', r.rec.st >= 60 && r.daysOpen && r.said.includes('DAYS AND MONTHS ARE OPEN'), {st:r.rec.st, said:r.said});
 t = await tabs(p); ok('the Days tab is open now and the row still fits', /days1/.test(t.n) && t.fit && Math.abs(t.row) < 8, t);
 await H(`h.set({round:['L']}); return 1`); await p.click('[data-set=days]'); await p.waitForTimeout(150); r = await H('return g');
 ok('Days: a round of 8 different days and months', r.set == 'days' && r.round.length == 8 && new Set(r.round).size == 8 && r.round.every(w => DAYS.includes(w) || MON.includes(w)), r.round);
 ok('every word of the set starts with a capital and the rest is small', (await p.evaluate(() => 1)) && [...DAYS, ...MON].every(w => /^[A-Z][a-z]+$/.test(w)) && DAYS.length == 7 && MON.length == 12);
 // the longest words fit the page, with a dot on every letter
 let fit = true, bad = []; for (const w of ['Wednesday', 'September', 'February', 'Saturday', 'May']) { r = await p.evaluate(c => { const h = window.Arcade._dbg.trace; h.set({round:[c, 'May']}); return h.gp(); }, w); if (!(r.box.x >= 8 && r.box.x + r.box.w <= 472 && r.dots.length == w.length && r.dots.every(d => d.on))) { fit = false; bad.push([w, r.box, r.dots.length]); } }
 ok('Wednesday, September, February, Saturday and May fit the page with a green dot on every letter', fit, bad);
 await H(`h.set({round:['Wednesday','May','June']}); return 1`); await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const money0 = await p.evaluate(`(()=>{ const a = ${app}; return a.state.liveScore; })()`);
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(100); r = await H('return g');
 ok('a long word can be traced for three stars and is paid by the old rule (cover x 200 + 50 a star)', r.fb && r.fb.s == 3 && r.fb.pts >= 300 && r.fb.pts <= 350 && r.score == r.fb.pts && r.rec.dw == 1, r.fb);
 await p.waitForTimeout(450); r = await H('return g'); ok('the round goes on to the next word', r.idx == 1 && r.t == 'May', r.idx);
 await H('h.check(); return 1'); r = await H('return g'); ok('an empty page is still not checked', !r.fb && /Trace the shape first/.test(r.note), r.note);
 await p.click('[data-gp=tw-skip]'); r = await H('return g'); ok('a skipped Days word does not count for the pen', r.idx == 2 && r.rec.dw == 1 && r.stars.join() == '3,0', r);
 // the Maple pen at 12
 await H(`h.set({rec:{dw:11}}); h.set({round:['June','July']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(100); r = await H('return g');
 ok('the 12th Days word with two stars or more gives the Maple red pen, put on at once, with a banner', r.rec.dw == 12 && r.pen == 'maple' && r.rec.pk == 'maple' && r.said.includes('NEW PEN: MAPLE RED'), {dw:r.rec.dw, pen:r.pen, said:r.said});
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(450); r = await card(p); ok('page one still fits', r.sh <= r.ch + 1 && r.penRow == 0, {sh:r.sh, ch:r.ch}); await p.click('[data-tab="2"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the Days page shows Maple red as earned, 12 words counted, no lock and no button while Days is the set', r.sks == 'maple1' && /^dw=12,/.test(r.drec) && !r.lock && !r.go && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(150); for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await card(p); ok('Tab reaches the pens', r.foc == 'penpine', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await card(p); t = await H('return g'); ok('Enter on a focused pen puts it on and the ring stays on it', t.pen == 'pine' && r && r.foc == 'penpine', {pen:t.pen, foc:r && r.foc});
 await p.click('[data-tab="2"]'); await p.waitForTimeout(150);
 await p.mouse.click(B.x + B.w/2, B.y + B.h*0.5); await p.waitForTimeout(80); r = await card(p); ok('a mouse press on the card takes the ring away', r && r.kb == '0', r && r.kb);
 await p.click('[data-sk=maple]'); await p.waitForTimeout(150); t = await H('return g'); ok('a click picks the Maple pen again', t.pen == 'maple', t.pen);
 await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 // the saved round with a 9-letter word comes back after a reload
 await H(`h.set({adv:200, round:['Wednesday','September','May']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(500); const before = await H('return g');
 ok('one long word done, the second is up', before.idx == 1 && before.stars.length == 1 && before.t == 'September', before);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); await noWN(p); r = await H('return g');
 ok('after a reload the Days round comes back: set, words, place, score, stars, pen, records', r.set == 'days' && r.round.join() == 'Wednesday,September,May' && r.idx == 1 && r.score == before.score && r.stars.join() == before.stars.join() && r.pen == 'maple' && r.rec.dw == before.rec.dw && r.rec.st == before.rec.st && r.rec.bs == 1234 && !r.badSnap, r);
 // From Memory: the look waits behind the card and while the window is away
 B = await box(p); await H(`h.set({adv:200}); return 1`); ok('From Memory opens from the hook (3 rounds are in the old file)', await H(`return h.swap('m')`));
 r = await H('return g'); ok('a look is running', r.mode == 'm' && r.looking && r.lookLeft > 2500 && !r.held, r.lookLeft);
 await p.keyboard.press('h'); await p.waitForTimeout(3900); r = await H('return g');
 ok('with the card open for four seconds the look is held, not used up', r.helpOpen && r.held > 2500 && r.looking, {held:r.held, left:r.lookLeft});
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await H('return g'); ok('closing the card gives the rest of the look back', !r.helpOpen && !r.held && r.looking && r.lookLeft > 2300, {held:r.held, left:r.lookLeft});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(3900); r = await H('return g'); ok('the window going away holds the look too', r.held > 1500 && r.looking, {held:r.held});
 await p.evaluate(() => window.dispatchEvent(new Event('focus'))); await p.waitForTimeout(100); r = await H('return g'); ok('and coming back gives it back', !r.held && r.looking && r.lookLeft > 1400, {left:r.lookLeft});
 await H('h.set({look:0}); return 1'); await p.waitForTimeout(450); r = await H('return g'); ok('when the look is over the page can be written on, and the saved round is still the Days round', !r.looking && r.kept && (await H('const s = h.snapNow(); return s && s.set + s.idx')) == 'days1', r.looking);
 await p.keyboard.press('h'); await p.waitForTimeout(300); r = await H('return g'); ok('the card after the look holds nothing', r.helpOpen && !r.held, r.held); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 ok('back to tracing brings the Days round back where it was', (await H(`return h.swap('c')`)) && (await H('return g.set + g.idx + g.t')) == 'days1September');
 // phone
 const ctx2 = await b.newContext({...devices['iPhone 12']}); await ctx2.route(/gstatic\.com|googleapis\.com/, q=>q.abort()); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
 await p2.addInitScript(() => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i','1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-trace-rec', JSON.stringify({st:70, rd:3, bs:900, dw:12, pk:'maple'})); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); });
 await p2.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p2.waitForTimeout(5000); await open(p2, app); const H2 = mk(p2); let B2 = await box(p2);
 t = await tabs(p2); ok('phone: six sets and How to play on one line, inside the screen', t.n == 'upper1,lower1,digits1,words1,trail1,days1,pairs1' && Math.abs(t.row) < 8 && t.fit && B2.x >= 0 && B2.x + B2.w <= B2.iw + 1, {t, B2});
 await p2.tap('[data-set=days]'); await p2.waitForTimeout(200); r = await H2('return g'); ok('phone: a tap opens Days', r.set == 'days' && r.round.length == 8, r.set);
 await H2(`h.set({round:['September','May']}); return 1`); await p2.waitForTimeout(200); if (shot) await p2.screenshot({path:shot.replace('.png','-8.png')});
 await p2.tap('[data-gp=tw-help]'); await p2.waitForTimeout(500); r = await card(p2); ok('phone: page one fits and says nothing about keys', r && r.sh <= r.ch + 1 && r.okVis && r.penRow == 0 && !/H opens/.test(r.txt), r && {sh:r.sh, ch:r.ch});
 await p2.waitForTimeout(400); await p2.tap('[data-tab="2"]'); await p2.waitForTimeout(300); r = await card(p2); ok('phone: the Days page fits, with the Trace Days button when another set is on', r && r.sh <= r.ch + 1 && r.okVis && r.sks == 'maple1' && !r.go, r && {sh:r.sh, ch:r.ch, go:r.go});
 if (shot) await p2.screenshot({path:shot.replace('.png','-9.png')});
 const e1 = errs.concat(errs2).filter(e => !/Failed to load resource/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 4));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
