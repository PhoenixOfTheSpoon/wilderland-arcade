// Games Polish, lap 2: Trace & Write (42q). Start dots, a tap or Enter goes on from the stars, the card's two pages, From Memory (own records, no points, never the saved round), the Night ink pen.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.trace, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('trace')`); await q.waitForTimeout(1500); await noWN(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'), r = w.getBoundingClientRect(), c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, cx:c.left, cy:c.top, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.cx + x*B.k, B.cy + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=tw-ok]').getBoundingClientRect(), lk = c.querySelector('[data-gp=tw-mlock]'), go = c.querySelector('[data-gp=tw-mgo]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, sym:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.textContent + e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), mrec:[...c.querySelectorAll('[data-gp=tw-mrec] [data-rec]')].map(e => e.textContent).join(), lock:lk ? lk.textContent : '', go:go ? go.textContent : '', wide:[...c.querySelectorAll('button')].every(e => e.scrollWidth <= e.clientWidth + 1)}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tw-card]'));
 const money = () => p.evaluate(`(()=>{ const a = ${app}; const sv = (a.P.saves||{}).trace || null; return JSON.stringify([a.P.tickets, a.P.earned, a.state.liveScore, (a.P.best||{}).trace || 0, sv ? sv.score + ':' + sv.idx + ':' + sv.round.join('') : 'none']); })()`);
 const drag = async (B, pts) => { await p.mouse.move(...at(B, ...pts[0])); await p.mouse.down(); for (const q of pts.slice(1)) await p.mouse.move(...at(B, ...q), {steps:5}); await p.mouse.up(); };
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf('// ================= TRACE & WRITE'), src.indexOf('// ================= ROOT OUT'));
 ok('no emoji or symbol characters in the Trace & Write code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app); let B = await box(p), r;
 // start dots
 await H(`h.set({round:['L','O','T','a','7']}); return 1`); r = await H('return g');
 ok('a capital letter has one green dot, on the shape, near its top left for L', r.dots.length == 1 && r.dots[0].on && !r.dots[0].hit && r.dots[0].y < r.box.y + 50 && r.dots[0].x < r.box.x + 50, {d:r.dots, box:r.box});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const d0 = r.dots[0]; await drag(B, [[d0.x + 2, d0.y + 2], [d0.x + 2, d0.y + 120]]); r = await H('return g');
 ok('a line that starts at the dot puts the dot away', r.dots[0].hit && r.strokes == 1, r.dots);
 await p.keyboard.press('z'); r = await H('return g'); ok('Undo brings the dot back', !r.dots[0].hit && r.strokes == 0, r.dots);
 let all = true, bad = []; for (const gr of ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789']) for (const ch of gr) { r = await p.evaluate(c => { const h = window.Arcade._dbg.trace; h.set({round:[c]}); return h.gp().dots; }, ch); if (r.length != 1 || !r[0].on) { all = false; bad.push(ch); } }
 ok('every capital, small letter and number has exactly one dot and it lies on the shape', all, bad);
 r = await p.evaluate(() => { const h = window.Arcade._dbg.trace; h.set({round:['creek','L','O']}); return h.gp(); });
 ok('a word has a dot on every letter', r.dots.length == 5 && r.dots.every(d => d.on) && r.dots.every((d, i) => !i || d.x > r.dots[i-1].x + 10), r.dots);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // going on from the stars
 await H('h.set({adv:6000}); h.fill(); h.check(); return 1'); await p.waitForTimeout(150); await p.mouse.click(...at(B, 240, 200)); r = await H('return g');
 ok('a click in the first moment of the stars does nothing (no skipping by accident)', r.fb && r.idx == 0, r.idx);
 await p.waitForTimeout(500); await p.mouse.click(...at(B, 240, 200)); r = await H('return g');
 ok('a click on the page then goes on to the next one at once, and is not a line', r.idx == 1 && !r.fb && r.strokes == 0 && r.stars.length == 1, r);
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(550); await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); r = await H('return g');
 ok('Enter goes on too, once for a held key (nothing is checked on the next page)', r.idx == 2 && !r.fb && !r.note, r);
 // the card, From Memory locked
 await p.click('[data-gp=tw-help]'); await p.waitForTimeout(450); r = await card(p);
 ok('the card has two tabs, the green dot line and five pens', r && r.tabs == 'How to play1,From Memory0,Days0,Medals0' && /Green dot\./.test(r.txt) && /to go on/.test(r.txt) && r.sks == 'pine1,berry0,lake0,gold0,ink0' && !r.sym, r);
 ok('page one fits without scrolling and no label is cut', r && r.sh <= r.ch + 1 && r.okVis && r.wide, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); r = await card(p);
 ok('the From Memory page: rules, its own records, the pen, and a lock that says what is missing', r && r.tabs == 'How to play0,From Memory1,Days0,Medals0' && /no points and no tickets/.test(r.txt) && r.mrec == '0,0,0' && r.sks == 'ink0' && /Opens after 3 finished tracing rounds. You have 0\./.test(r.lock) && !r.go && !r.sym, r);
 ok('page two fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis && r.wide, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.focus('[data-tab="0"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await card(p);
 ok('Enter on a focused tab presses the tab (the card stays)', r && r.tabs == 'How to play1,From Memory0,Days0,Medals0', r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'trace');
 r = await H('return [h.swap("m"), g.mode, g.mOpen]'); ok('From Memory cannot be started while locked', r[0] === false && r[1] == 'c' && !r[2], r);
 // the third round opens it
 await H(`h.set({rec:{rd:2}, adv:300, round:['I']}); h.fill(); h.check(); return 1`); await p.waitForTimeout(900);
 r = await p.evaluate(() => { const e = document.querySelector('[data-gp=tw-end]'); return e ? {txt:e.textContent, btns:[...e.querySelectorAll('button')].map(x => x.textContent).join()} : null; }); const g3 = await H('return g');
 ok('the third finished round says From Memory is open and offers it', r && /From Memory is open!/.test(r.txt) && r.btns == 'New round,From Memory' && g3.rec.rd == 3 && g3.mOpen, {r, rd:g3.rec.rd});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // a tracing round in the middle, then From Memory by the card
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(700);
 const mid = await H('return g'); ok('a new tracing round with one letter done', mid.mode == 'c' && mid.idx == 1 && mid.stars.length == 1 && mid.score > 300, mid);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500); const m0 = await money(), rec0 = mid.rec; console.log('   arcade before From Memory:', m0);
 await p.click('[data-gp=tw-help]'); await p.waitForTimeout(450); await p.click('[data-tab="1"]'); await p.waitForTimeout(200); r = await card(p);
 ok('the open page has a Play From Memory button and no lock', r && r.go == 'Play From Memory' && !r.lock, r);
 await p.click('[data-gp=tw-mgo]'); await p.waitForTimeout(250); r = await H('return g');
 ok('From Memory starts: 6 shapes of the same set, looking first, no dots, the tracing round put aside', r.mode == 'm' && r.round.length == 6 && r.set == mid.set && r.looking && !r.dots.length && r.kept && !r.helpOpen && r.idx == 0, r);
 r = await p.evaluate(() => [...document.querySelectorAll('[data-gp=tw-wrap] > div:last-of-type button')].map(e => e.textContent).join()); ok('the Camera button gives way to Tracing', /Tracing/.test(r) && !/Camera/.test(r), r);
 r = await H('return JSON.stringify(h.snapNow())'); ok('the saved round is still the tracing round', (() => { const s = JSON.parse(r); return s && s.idx == 1 && s.score == mid.score && s.round.join() == mid.round.join() && Object.keys(s).sort().join() == 'idx,round,score,set,stars'; })(), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await drag(B, [[100,150],[200,250]]); await p.keyboard.press('Enter'); r = await H('return g');
 ok('while the shape shows the pen and Check do nothing', r.strokes == 0 && !r.fb && r.looking, r);
 await H(`h.set({round:['L','O','T','I','H','E'], look:0}); return 1`); await p.waitForTimeout(80); r = await H('return g'); ok('then the shape hides', !r.looking && r.mode == 'm' && r.t == 'L', r);
 await p.keyboard.press('Enter'); r = await H('return g'); ok('Check with an empty page only says so', r.note == 'Write it on the lines first' && !r.fb, r.note);
 await drag(B, [[330,60],[330,150]]); await drag(B, [[330,150],[385,150]]);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.set({adv:6000}); return 1'); await p.click('[data-gp=tw-check]'); await p.waitForTimeout(120); r = await H('return g');
 ok('a small L written in a corner is fitted over the hidden shape and gets stars', r.fb && r.fbm && r.fb.s >= 2 && r.fb.pts == 0 && r.stars.join() == String(r.fb.s), r.fb);
 ok('its stars go to the From Memory record only: no score, no tracing stars, nothing counted as a trace', r.score == 0 && r.rec.ms == r.fb.s && r.rec.st == rec0.st && r.rec.n == rec0.n && (r.rec.p3 || 0) == (rec0.p3 || 0), r.rec);
 if (shot) { await p.waitForTimeout(500); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 const s1 = r.fb.s; await p.waitForTimeout(500); await p.keyboard.press('Enter'); await p.waitForTimeout(60);
 await H('h.set({look:0, adv:250}); return 1'); await p.waitForTimeout(60); await drag(B, [[60,60],[420,70],[60,330],[420,340]]); await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g');
 ok('a scribble that is not the shape gets no stars', r.fb && r.fb.s == 0 && r.stars.join() == s1 + ',0', r.fb); await p.waitForTimeout(400);
 await H('h.set({look:0}); return 1'); await p.click('[data-gp=tw-skip]'); r = await H('return g'); ok('Skip moves on with no stars', r.idx == 3 && r.stars.join() == s1 + ',0,0', r.stars);
 for (let i = 0; i < 3; i++) { await H('h.set({look:0}); h.fill(); h.check(); return 1'); await p.waitForTimeout(450); }
 r = await p.evaluate(() => { const e = document.querySelector('[data-gp=tw-end]'); return e ? {txt:e.textContent, btns:[...e.querySelectorAll('button')].map(x => x.textContent).join()} : null; }); let g = await H('return g');
 ok('the round ends on its own card: stars only, Again and Back to tracing', r && /FROM MEMORY DONE/.test(r.txt) && new RegExp((s1 + 9) + ' of 18 stars').test(r.txt) && r.btns == 'Again,Back to tracing' && g.done, {r, st:g.stars});
 ok('records: one round, its stars as the best, the stars in all', g.rec.mg == 1 && g.rec.mb == s1 + 9 && g.rec.ms == s1 + 9 && g.rec.rd == 3 && (g.rec.bs || 0) == (rec0.bs || 0), g.rec);
 ok('nothing reached the arcade: tickets, earnings, the live score, the high score and the saved slot are as before', (await money()) == m0, [m0, await money()]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // Again, the pen, a worse round
 await p.click('[data-gp=tw-end] button'); await p.waitForTimeout(200); r = await H('return g'); ok('Again deals a new From Memory round', r.mode == 'm' && r.idx == 0 && !r.done && r.looking && r.kept, r);
 await H('h.set({rec:{ms:19}, look:0, adv:250}); h.fill(); h.check(); return 1'); await p.waitForTimeout(100); r = await H('return g');
 ok('20 stars from memory earn the Night ink pen, put on at once', r.pen == 'ink' && r.said.includes('NEW PEN: NIGHT INK') && r.rec.ms == 22 && r.rec.pk == 'ink', {pen:r.pen, said:r.said});
 await p.waitForTimeout(400); for (let i = 0; i < 5; i++) { await H('h.set({look:0}); return 1'); await p.click('[data-gp=tw-skip]'); await p.waitForTimeout(60); }
 r = await H('return g'); ok('a worse round does not lower the best', r.done && r.rec.mg == 2 && r.rec.mb == s1 + 9, r.rec);
 await p.click('[data-gp=tw-end] button:nth-of-type(2)'); await p.waitForTimeout(250); r = await H('return g');
 ok('Back to tracing brings the tracing round back as it was', r.mode == 'c' && r.idx == 1 && r.score == mid.score && r.stars.join() == mid.stars.join() && r.round.join() == mid.round.join() && !r.kept && r.dots.length >= 1 && !r.done, r);
 ok('the arcade still has the same tickets and score', (await money()) == m0, [m0, await money()]);
 await p.click('[data-gp=tw-help]'); await p.waitForTimeout(450); r = await card(p);
 ok('the Night ink pen is on the first page, open and can be changed for another', r && r.sks == 'pine1,berry' + (g.rec.st >= 30 ? 1 : 0) + ',lake0,gold0,ink1', r && r.sks);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-sk=pine]'); await p.waitForTimeout(200); ok('picking the pine pen works', (await H('return g.pen')) == 'pine'); await p.click('[data-sk=ink]'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // into From Memory by the hook, the Tracing button, then a reload from inside From Memory
 await H('h.swap("m"); h.set({look:0}); return 1'); await p.waitForTimeout(100); await p.click('[data-gp=tw-back]'); await p.waitForTimeout(200); r = await H('return g');
 ok('the Tracing button leaves From Memory and the tracing round is back', r.mode == 'c' && r.idx == 1 && r.score == mid.score, r);
 await H('h.swap("m"); return 1'); await p.waitForTimeout(100);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['trace'])`);
 ok('closing the game inside From Memory saves the tracing round, with the old fields only', (() => { try { const s = JSON.parse(snap); return Object.keys(s).sort().join() == 'idx,round,score,set,stars' && s.idx == 1 && s.score == mid.score; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); r = await H('return g');
 ok('after a reload: tracing, the round where it was, the From Memory records and the pen', r.mode == 'c' && r.idx == 1 && r.score == mid.score && r.round.join() == mid.round.join() && r.rec.mg == 2 && r.rec.mb == s1 + 9 && r.rec.ms >= 22 && r.pen == 'ink' && r.mOpen, r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, an old save and an old record file (no From Memory fields)
 const sv = x => ({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{trace:x}});
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:sv({set:'words', round:['cat','dog','sun','map','owl','fox','bee','elk'], idx:3, score:612, stars:[3,2,0]})}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-trace-rec', JSON.stringify({st:40, n:20, rd:5, bs:2100, pk:'berry'}))); 
 await open(q, M.app); await resume(q); await q.waitForTimeout(900); B = await box(q); r = await HM('return g');
 ok('phone: an old save and an old record file load unchanged, From Memory is open by the old rounds', r.set == 'words' && r.idx == 3 && r.score == 612 && r.stars.join() == '3,2,0' && r.pen == 'berry' && r.rec.st == 40 && r.mOpen && r.dots.length == 3, r);
 ok('phone: the game fits the screen', B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 await q.tap('[data-gp=tw-help]'); await q.waitForTimeout(450); r = await card(q); ok('phone: page one fits and says tap', r && r.sh <= r.ch + 1 && r.okVis && r.wide && /Tap the page to go on/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-tab="1"]'); await q.waitForTimeout(250); r = await card(q); ok('phone: page two fits', r && r.sh <= r.ch + 1 && r.okVis && r.wide && r.go == 'Play From Memory', r);
 await q.tap('[data-gp=tw-mgo]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap starts From Memory', r.mode == 'm' && r.looking && r.kept, r);
 r = await q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'); return [...w.querySelectorAll('button')].every(e => e.scrollWidth <= e.clientWidth + 1); }); ok('phone: every button label fits its button', r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await HM('h.set({look:0, adv:6000}); h.fill(); h.check(); return 1'); await q.waitForTimeout(600); const pc = await q.evaluate(() => { const c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }); await q.touchscreen.tap(...pc); await q.waitForTimeout(100); r = await HM('return g');
 ok('phone: a tap on the page goes on from the stars', r.idx == 1 && !r.fb && r.strokes == 0 && r.rec.ms == 3, r);
 await q.tap('[data-gp=tw-back]'); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: Tracing brings the saved round back', r.mode == 'c' && r.idx == 3 && r.score == 612, r);
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4)); await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
