// Games Polish, lap 1: Trace & Write (40f). Drawn stars and button pictures, the round strip, Undo, notes, the How to play card, records, pens, Trail words, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.trace, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { const o = document.querySelector('.wlq-ov'); if (o) o.remove(); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('trace')`); await q.waitForTimeout(1500); await noWN(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(), c = document.querySelector('[data-gp=tw-page]').getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, cx:c.left, cy:c.top, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.cx + x*B.k, B.cy + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tw-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=tw-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, sym:/[^\x00-\x7F]/.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tw-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-trace-rec'));
 const drag = async (B, pts) => { await p.mouse.move(...at(B, ...pts[0])); await p.mouse.down(); for (const q of pts.slice(1)) await p.mouse.move(...at(B, ...q), {steps:4}); await p.mouse.up(); };
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf('// ================= TRACE & WRITE'), src.indexOf('// ================= ROOT OUT'));
 ok('no emoji or symbol characters in the Trace & Write code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on a round of 8 capital letters, records empty, the pine pen, Trail words shut', r.set == 'upper' && r.round.length == 8 && r.idx == 0 && !r.stars.length && r.pen == 'pine' && !r.trail && !r.recBad && !r.rec.st, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 r = await p.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'); return {txt:w.textContent, svgs:w.querySelectorAll('button svg').length, btns:[...w.querySelectorAll('button')].map(e => { const q = e.getBoundingClientRect(); return [e.textContent, Math.round(q.left), Math.round(q.right), e.scrollWidth <= e.clientWidth + 1]; }), wr:w.getBoundingClientRect().right, wl:w.getBoundingClientRect().left}; });
 ok('the buttons are words with drawn pictures (Undo, Clear, Skip, Camera, Check, a lock on Trail and on Days), nothing runs off the board', !/[^\x00-\x7F]/.test(r.txt) && /Undo/.test(r.txt) && /Camera/.test(r.txt) && r.svgs == 5 /* 48i: a third lock, on Aa */ && r.btns.every(e => e[1] >= r.wl && e[2] <= r.wr && e[3]), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the card
 await p.click('[data-gp=tw-help]'); await p.waitForTimeout(250);
 r = await card(p);
 ok('How to play opens the card: rules, records, pens, no symbol characters', r && /How to play/.test(r.txt) && /Every star adds 50 points/.test(r.txt) && /Trail words open at 24 stars, letter pairs \(Aa\) at 40, Days at 60/.test(r.txt) && /Undo takes back/.test(r.txt) && r.recs == '0,0,0,0,0,0' && r.sks == 'pine1,berry0,lake0,gold0,ink0' && !r.sym, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked pen cannot be picked', (await H('return g.pen')) == 'pine' && !(await H('return g.rec.pk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('Space under the card: the card closes and nothing is checked', !(await hasCard(p)) && !r.fb && !r.note, r);
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'trace', r);
 // notes do not block the pen
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g');
 ok('Check with an empty page only says so', r.note == 'Trace the shape first' && !r.fb && !r.stars.length, r);
 await drag(B, [[100,150],[200,200],[300,150]]); r = await H('return g');
 ok('the pen works at once while that note is up (it used to be blocked for 1.6 s)', r.strokes == 1 && r.pts >= 3 && !r.note, r);
 if (shot) { await p.mouse.move(...at(B, 120, 240)); await p.mouse.down(); await p.mouse.move(...at(B, 260, 180), {steps:6}); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); await p.mouse.up(); } else await drag(B, [[120,240],[260,180]]);
 await p.keyboard.press('z'); r = await H('return g'); ok('Z takes back the last line only', r.strokes == 1, r);
 await drag(B, [[120,240],[260,180]]); await p.click('[data-gp=tw-undo]'); r = await H('return g'); ok('the Undo button does the same', r.strokes == 1, r);
 await p.keyboard.press('C'); r = await H('return g'); ok('a capital C clears the page', r.strokes == 0, r);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=tw-page]'), q = c.getBoundingClientRect(), ev = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, {pointerId:id, pointerType:'touch', clientX:q.left+x, clientY:q.top+y, bubbles:true, cancelable:true}));
   ev('pointerdown', 11, 200, 200); ev('pointermove', 11, 230, 230); ev('pointerdown', 12, 500, 400); ev('pointermove', 12, 520, 420); ev('pointermove', 11, 260, 260); ev('pointerup', 12, 520, 420); ev('pointermove', 11, 290, 290); const g1 = window.Arcade._dbg.trace.gp(); ev('pointerup', 11, 290, 290); return g1; });
 ok('a second finger cannot break the line of the first', r.strokes == 1 && r.pts == 4, r);
 await p.keyboard.press('Backspace');
 // a careful trace
 await H('h.set({adv:500}); h.fill(); return 1'); await p.keyboard.down('Enter'); for (let i = 0; i < 3; i++) await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); await p.waitForTimeout(120);
 r = await H('return g');
 ok('a careful trace: three stars, the old points (covered part times 200 plus 50 a star), counted once for a held Enter, sparks', r.fb && r.fb.s == 3 && r.fb.pts >= 310 && r.fb.pts <= 350 && r.score == r.fb.pts && r.stars.join() == '3' && r.rec.n == 1 && r.rec.st == 3 && r.rec.p3 == 1 && r.sparks > 0, r);
 if (shot) { await p.waitForTimeout(250); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 await p.waitForTimeout(700); r = await H('return g'); ok('the next letter comes by itself', r.idx == 1 && !r.fb && r.strokes == 0, r);
 await p.waitForTimeout(500); await p.evaluate(() => { window.Arcade.lowFx = true; }); await H('h.fill(); h.check(); return 1'); r = await H('return g');
 ok('Animations off: stars and points, no sparks', r.fb && r.fb.s == 3 && r.sparks == 0, r); await p.evaluate(() => { window.Arcade.lowFx = false; }); await p.waitForTimeout(700);
 // a sloppy line across the page
 await drag(B, [[30,80],[450,90],[30,340],[450,350]]); await p.click('[data-gp=tw-check]'); r = await H('return g');
 ok('a scribble gets no stars, a soft word and red ink, and the round goes on', r.fb && r.fb.s == 0 && r.fb.out > 0 && r.stars.join() == '3,3,0' && r.rec.st == 6 && r.rec.n == 3, r);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); }
 await p.waitForTimeout(700);
 // changing the set asks twice; Trail is locked
 await p.click('[data-set=trail]'); r = await H('return g'); ok('Trail words are locked and say how many stars are missing', r.set == 'upper' && /Trail words open at 24 stars. You have 6/.test(r.note), r);
 await p.click('[data-set=lower]'); r = await H('return g'); ok('another set in the middle of a round asks first', r.set == 'upper' && r.stars.length == 3 && /Tap abc again/.test(r.note), r);
 await p.click('[data-set=lower]'); r = await H('return g'); ok('the second tap changes the set and deals a new round', r.set == 'lower' && r.idx == 0 && !r.stars.length && r.round.every(t => /^[a-z]$/.test(t)), r);
 // a whole round of small letters: Trail opens at 24 stars, the Berry pen at 30
 await H('h.set({adv:120}); return 1');
 for (let i = 0; i < 8; i++) { await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(260); }
 await p.waitForTimeout(300); r = await H('return g');
 ok('a round of 8 ends with its card; records count the round', r.done && r.end && r.stars.length == 8 && r.rec.rd == 1 && r.rec.bs == r.score && r.rec.n == 11, r);
 ok('24 stars open the Trail words and 30 stars give the Berry pen, each with a banner', r.rec.st >= 30 ? r.trail && r.said.includes('TRAIL WORDS ARE OPEN') && r.said.includes('NEW PEN: BERRY') && r.pen == 'berry' : r.rec.st >= 24 && r.trail && r.said.includes('TRAIL WORDS ARE OPEN'), {st:r.rec.st, said:r.said, stars:r.stars});
 ok('the records are written to this device', /"st":\d+/.test(await lsRec(p) || ''), await lsRec(p));
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ok('Enter on the end card deals a new round', !r.done && !r.end && r.idx == 0 && !r.stars.length, r);
 await H('h.set({st:30}); return 1');
 await p.click('[data-set=trail]'); await p.waitForTimeout(150); r = await H('return g');
 const TR = ['camp','tent','trail','creek','ridge','cabin','river','acorn','maple','otter','stone','cedar','brook','hawk','deer','frog','trout','birch','heron','moose','canoe','lodge','robin','berry'];   /* 50r: eight more */
 ok('Trail words: a round of 8 of the 16 new words', r.set == 'trail' && r.round.length == 8 && r.round.every(t => TR.includes(t)) && new Set(r.round).size == 8, r);
 await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(80); r = await H('return g'); ok('a Trail word can be traced for stars', r.fb && r.fb.s >= 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(400); await H('h.fill(); h.check(); return 1'); await p.waitForTimeout(400);
 // the card with records, picking a pen
 await H('h.help(); return 1'); await p.waitForTimeout(450); /* 42q: the card ignores presses for its first 0.35 s */ r = await card(p); ok('the card shows the records and the open pens', r && /^[\d,]+,3\d,1\d,13,1,[01]$/.test(r.recs) && r.sks == 'pine1,berry1,lake0,gold0,ink0' && r.sh <= r.ch + 1, r);
 await p.click('[data-sk=pine]'); await p.waitForTimeout(150); ok('an open pen can be picked and is kept', (await H('return g.pen')) == 'pine' && /"pk":"pine"/.test(await lsRec(p)));
 await p.click('[data-gp=tw-ok]'); await p.waitForTimeout(150);
 // save and reload
 const before = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['trace'])`); console.log('   saved snapshot:', String(snap).slice(0, 160));
 ok('the snapshot has the old fields and no others', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'idx,round,score,set,stars'; } catch(e) { return false; } })(), snap);
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.trace));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000);
 r = await H('return g');
 ok('after a reload the round comes back: set, words, place, score, stars, pen, records', r.set == 'trail' && r.round.join() == before.round.join() && r.idx == 2 && r.score == before.score && r.stars.join() == before.stars.join() && r.pen == 'pine' && r.rec.st == before.rec.st, {r, before});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 ok('a loaded round that is closed without playing is still saved', await p.evaluate(`(()=>{ const s = (${app}.P.saves||{})['trace']; return !!s && s.idx == 2 && s.set == 'trail'; })()`));
 // an unreadable record file is left alone
 await p.evaluate(() => localStorage.setItem('wl-trace-rec', '{broken')); await open(p, app); await resume(p); await p.waitForTimeout(600);
 await H('h.set({adv:100}); h.fill(); h.check(); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r.stars.length == 3 && (await lsRec(p)) == '{broken', r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await b.close();
 // phone: an old snapshot loads unchanged; a round saved on its last stars is ended and paid; a broken save is kept
 const sv = x => ({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{trace:x}});
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:sv({set:'words', round:['cat','dog','sun','map','owl','fox','bee','elk'], idx:3, score:612, stars:[3,2,0]})}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(900); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.set == 'words' && r.idx == 3 && r.score == 612 && r.stars.join() == '3,2,0' && r.round[3] == 'map', r);
 ok('phone: the game fits the screen', B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 r = await q.evaluate(() => { const w = document.querySelector('[data-gp=tw-wrap]'); return [...w.querySelectorAll('button')].every(e => e.scrollWidth <= e.clientWidth + 1); }); ok('phone: every button label fits its button', r);
 await q.touchscreen.tap(B.cx + 200*B.k, B.cy + 200*B.k); await q.waitForTimeout(100); r = await HM('return g'); ok('phone: a finger tap makes a dot of ink', r.strokes == 1, r);
 await q.tap('[data-gp=tw-help]'); await q.waitForTimeout(250); r = await card(q); ok('phone: the card says finger and fits', r && /with one finger/.test(r.txt) && !/Enter or Space/.test(r.txt) && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4)); await M.b.close();
 const N = await L.start({save:sv({set:'digits', round:['0','1','2','3','4','5','6','7','8','9'], idx:10, score:2400, stars:[3,3,3,2,2,3,3,1,3,3]})}); const HN = mk(N.p);
 await open(N.p, N.app); await resume(N.p); await N.p.waitForTimeout(900); r = await HN('return g');
 const paid = await N.p.evaluate(`(()=>{ const a = ${N.app}; return {best:(a.P.best||a.P.hs||{}).trace, saved:!!(a.P.saves||{}).trace}; })()`);
 ok('a round saved while its last stars were showing is ended with its card and its score (it used to be thrown away)', r.done && r.end && r.score == 2400 && r.stars.length == 10 && r.rec.rd == 1 && r.rec.bs == 2400, {r, paid}); console.log('   after the late end:', JSON.stringify(paid));
 await N.b.close();
 const bad = {set:'nope', round:'x', idx:2, score:50, stars:[1]};
 const K = await L.start({save:sv(bad)}); const HK = mk(K.p);
 await open(K.p, K.app); await resume(K.p); await K.p.waitForTimeout(900); r = await HK('return g');
 ok('a saved round that cannot be read: a fresh round is dealt and nothing breaks', r.badSnap && r.set == 'upper' && r.idx == 0 && r.round.length == 8, r);
 await K.p.evaluate(K.app+'.closeAll()'); await K.p.waitForTimeout(800);
 r = await K.p.evaluate(`JSON.stringify((${K.app}.P.saves||{})['trace'])`); ok('and the unreadable save is left untouched when the game is closed', r == JSON.stringify(bad), r);
 ok('no page errors there', !K.errs.filter(e => !/Failed to load resource/.test(e)).length, K.errs.slice(0, 4)); await K.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
