// Games Polish, lap 1: Word Woods (40s). Drawn page and sign, drags that snap, first-then-last taps, keys, pops, How to play card, records, markers, the word journal, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.words(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('words')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ww-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/460, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const cell = (B, r, x, y, fx, fy) => at(B, r.OX + (x + .5 + (fx || 0))*r.S, r.OY + (y + .5 + (fy || 0))*r.S), mid = (B, bt) => at(B, bt.x + bt.w/2, bt.y + bt.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ww-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ww-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.dataset.v).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), jw:c.querySelectorAll('[data-jw]').length, jf:c.querySelectorAll('[data-jw="1"]').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ww-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['words'] || null)`);
 const key = (q, k, rep) => q.evaluate(([k, rep]) => window.dispatchEvent(new KeyboardEvent('keydown', {key:k, repeat:!!rep, bubbles:true, cancelable:true})), [k, rep]);
 const end = x => ({x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)});
 const beg = x => ({x:x.x0, y:x.y0});
 const left = r => r.words.filter(x => !x.f);
 const drag = async (B, r, a, z, fx, fy) => { await p.mouse.move(...cell(B, r, a.x, a.y)); await p.mouse.down(); await p.mouse.move(...cell(B, r, (a.x + z.x)/2, (a.y + z.y)/2), {steps:3}); await p.mouse.move(...cell(B, r, z.x, z.y, fx, fy), {steps:3}); await p.mouse.up(); };
 const goTo = async (x, y) => { const r = await H('return g'); for (let i = r.cx; i < x; i++) await p.keyboard.press('ArrowRight'); for (let i = r.cx; i > x; i--) await p.keyboard.press('ArrowLeft'); for (let i = r.cy; i < y; i++) await p.keyboard.press('s'); for (let i = r.cy; i > y; i--) await p.keyboard.press('w'); };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('words'"), src.indexOf("A.register('pipes'"));
 ok('no emoji or symbol characters in the Word Woods code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g'), x, z, sc, snap;
 ok('opens on the start screen, records empty, the Leaf Green marker, a How to play button', r.st == 'ready' && !r.rec.bs && r.look == 'leaf' && !r.recBad && !r.resumed && !r.bad && r.btns.map(q => q.k).join() == 'calm,help,trail,hunt,day' && !r.calmOpen, r);
 await p.mouse.click(...mid(B, r.btns[0])); r = await H('return g'); ok('the Quiet walk button is locked at first and says why', r.st == 'ready' && r.lockT > 0 && !r.calm, r);
 ok('the board is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...mid(B, r.HB)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, markers, a journal of 62 words, plain characters only', r && /How to play/.test(r.txt) && /hides in the letters/.test(r.txt) && /click its first letter and then its last/.test(r.txt) && /20 for every letter/.test(r.txt) && /Quiet walk\. No clock, no points/.test(r.txt) && /F ends a quiet walk/.test(r.txt) && /Space or Enter marks/.test(r.txt) && r.recs == '0,0,0,0,0,0' && r.sks == 'leaf1,berry0,lake0,gold0,lantern0,fern0' && r.jw == 62 && r.jf == 0 && /0 of 62/.test(r.txt) && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked marker cannot be picked', (await H('return g.look')) == 'leaf' && !(await H('return g.rec.pk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'words', r);
 await key(p, ' ', true); await p.waitForTimeout(80); ok('a held Space does not start a game', (await H('return g.st')) == 'ready');
 // playing
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g');
 ok('Space starts page 1: 9 by 9, 6 words, 120 seconds (Normal), every word really in the letters', r.st == 'play' && r.round == 1 && r.N == 9 && r.words.length == 6 && r.score == 0 && r.timeLeft > 118 && r.timeLeft <= 120 && r.tMax == 120
   && r.words.every(q => [...q.wd].every((ch, i) => r.grid[q.y0 + q.dy*i][q.x0 + q.dx*i] == ch)), r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 x = left(r)[0]; await drag(B, r, beg(x), end(x)); r = await H('return g'); sc = x.wd.length*20;
 ok('a mouse drag across a word marks it: 20 a letter plus the seconds left, a pop, sparks', r.found.join() == x.wd && r.score >= sc + 110 && r.score <= sc + 120 && r.wf == 1 && r.pops.some(q => /^\+\d+/.test(q)) && r.parts > 0 && !r.sel && !r.anchor, r);
 ok('the record and the journal count it', r.rec.w == 1 && r.journal.join() == x.wd, r.rec);
 x = left(r).find(q => q.wd.length >= 4); z = end(x); sc = r.score;
 await drag(B, r, z, beg(x), x.dy ? .8 : 0, x.dy ? 0 : .8); r = await H('return g');
 ok('a shaky drag from the last letter back to the first (it ends a row off) still marks the word', r.found.includes(x.wd) && r.score > sc && r.words.find(q => q.wd == x.wd).f, [x, r.found]);
 // first letter, then last letter
 x = left(r)[0]; z = end(x); sc = r.score; await p.mouse.click(...cell(B, r, x.x0, x.y0)); r = await H('return g');
 ok('a click on the first letter marks it and asks for the last', r.anchor && r.anchor.x == x.x0 && r.anchor.y == x.y0 && r.score == sc && !r.wrong, r.anchor);
 await p.mouse.click(...cell(B, r, x.x0, x.y0)); ok('a second click on the same letter takes the mark away', !(await H('return g.anchor')));
 await p.mouse.click(...cell(B, r, x.x0, x.y0)); await p.mouse.click(...cell(B, r, z.x, z.y)); r = await H('return g');
 ok('first letter, then last letter: the word is marked', r.found.includes(x.wd) && r.score > sc && !r.anchor, r.found);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)}); }
 // wrong tries cost nothing
 sc = r.score; await H('h.set({cell:{x:0,y:0,ch:"Q"}}); return 1'); await drag(B, r, {x:0,y:0}, {x:1,y:0}); r = await H('return g');
 ok('a drag over no word: a red mark and a shake, nothing is lost', r.wrong && r.shake > 0 && r.score == sc && r.found.length == 3, r);
 await p.mouse.click(...cell(B, r, 0, 0)); await p.mouse.click(...cell(B, r, 2, 1)); r = await H('return g');
 ok('two letters that are not in a line: it says a word runs in a straight line', /straight line/.test(r.msg) && !r.anchor && r.score == sc, r.msg);
 await p.mouse.move(...cell(B, r, 3, 3)); await p.mouse.down(); await p.mouse.move(B.x + B.w + 60, B.y + B.h/2, {steps:4}); r = await H('return g');
 ok('a drag that leaves the board keeps following along the row', r.sel && r.sel.b.y == 3 && r.sel.b.x == r.N - 1, r.sel);
 await p.mouse.up(); r = await H('return g'); ok('letting go outside the board ends the drag (nothing sticks)', !r.sel, r.sel);
 // keys
 await p.keyboard.press('ArrowRight'); r = await H('return g'); ok('the first arrow shows the gold frame', r.kb && r.cx == 0 && r.cy == 0, [r.cx, r.cy]);
 x = left(r)[0]; z = end(x); sc = r.score; await goTo(x.x0, x.y0); await p.keyboard.press('D'); await p.keyboard.press('A'); r = await H('return g');
 ok('arrows, W A S D and capital letters move the frame', r.cx == x.x0 && r.cy == x.y0, [r.cx, r.cy, x]);
 await p.keyboard.press(' '); await key(p, ' ', true); r = await H('return g'); ok('Space marks the first letter; a held Space does nothing more', r.anchor && r.anchor.x == x.x0 && r.anchor.y == x.y0, r.anchor);
 await goTo(z.x, z.y); await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter on the last letter marks the word', r.found.includes(x.wd) && r.score > sc && !r.anchor, r.found);
 // Animations off
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await H('h.sim(1.5); return 1'); x = left(await H('return g'))[0]; z = end(x); await H(`h.hit({x:${x.x0},y:${x.y0}},{x:${z.x},y:${z.y}}); return 1`); r = await H('return g');
 ok('Animations off: no sparks, the pop still shows', r.parts == 0 && r.pops.length > 0 && r.found.includes(x.wd), [r.parts, r.pops]);
 await H('h.hit({x:0,y:0},{x:1,y:0}); return 1'); ok('Animations off: a wrong try does not shake', (await H('return g.shake')) <= 0);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save, reload, a loaded game that is closed again
 const before = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); snap = JSON.parse(await saved(p, app));
 ok('closing saves the page: the old fields and wf', snap && snap.v == 1 && snap.N == 9 && snap.found.length == 5 && snap.score == before.score && snap.round == 1 && snap.wf == 5 && snap.grid.length == 9 && snap.words.length == 6, snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the game waits on its saved screen with the same page, records and journal', r.st == 'ready' && r.resumed && r.score == before.score && r.found.length == 5 && r.grid.join() == before.grid.join() && r.rec.w == 5 && r.journal.length == 5 && r.btns.map(q => q.k).join() == 'new,help', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const tl = r.timeLeft; await p.waitForTimeout(600); ok('the clock waits on the saved screen', (await H('return g.timeLeft')) == tl);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap2 = JSON.parse(await saved(p, app));
 ok('a loaded game that is closed again without playing is still saved', snap2 && snap2.score == before.score && snap2.found.length == 5 && snap2.grid.join() == snap.grid.join(), snap2);
 await open(p, app); await resume(p); await p.waitForTimeout(900); B = await box(p); r = await H('return g');
 await p.mouse.click(...mid(B, r.btns[0])); r = await H('return g'); ok('New game asks first', r.askNew > 0 && r.resumed, r.askNew);
 await H('h.sim(3.2); return 1'); ok('  and forgets the question after 3 seconds', (await H('return g.askNew')) <= 0);
 await p.mouse.click(...at(B, 230, 200)); r = await H('return g'); ok('a click goes on with the saved page', r.st == 'play' && !r.resumed && r.score == before.score && r.found.length == 5 && r.wf == 5, r);
 // the last word clears the page
 x = left(r)[0]; z = end(x); sc = r.score; await drag(B, r, beg(x), z); r = await H('return g');
 ok('the last word clears the page: 300 points for page 1, a banner, the page stays in view for a moment', r.round == 2 && r.nextT > 0 && r.score >= sc + x.wd.length*20 + 300 && r.rec.rc == 1 && (r.bq.concat([r.ban])).some(q => /PAGE 1 CLEARED: \+300/.test(q)) && r.found.length == 6, r);
 sc = r.score; await p.mouse.click(...cell(B, r, 1, 1)); await p.keyboard.press(' '); r = await H('return g'); ok('nothing can be marked on the cleared page', !r.anchor && !r.sel && r.score == sc, r);
 await H('h.sim(1); return 1'); r = await H('return g');
 ok('then page 2 comes with a full clock and fresh words', r.nextT == 0 && r.round == 2 && r.found.length == 0 && r.words.length == 6 && r.timeLeft > 119 && r.grid.join() != before.grid.join(), r);
 // a new marker
 await H('g.rec.w = 39; return 1'); x = left(r)[0]; z = end(x); await H(`h.hit({x:${x.x0},y:${x.y0}},{x:${z.x},y:${z.y}}); return 1`); r = await H('return g');
 ok('the 40th word earns the Berry marker and puts it on', r.look == 'berry' && r.rec.pk == 'berry' && r.newSk == 'Berry' && (r.bq.concat([r.ban])).some(q => /NEW MARKER: BERRY/.test(q)), r);
 if (shot) { await H('h.sim(.3); return 1'); await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 // the clock runs out
 await H('h.set({timeLeft:10.04, best0:1}); h.sim(.1); return 1'); r = await H('return g'); ok('a banner at 10 seconds', (r.bq.concat([r.ban])).some(q => /10 SECONDS LEFT/.test(q)), [r.bq, r.ban]);
 await p.mouse.move(...cell(B, r, 2, 2)); await p.mouse.down(); await H('h.set({timeLeft:.04}); h.sim(.1); return 1'); r = await H('return g'); sc = r.score;
 ok('the clock runs out: the end screen, the drag is dropped', r.st == 'over' && r.overT > 0 && !r.sel && r.rec.g == 1 && r.rec.bs == sc && r.rec.br == 2, r);
 await p.mouse.up(); await p.keyboard.press(' '); await p.mouse.click(...at(B, 230, 200)); ok('the key or click of that moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await key(p, 'Enter', true); ok('a held key does not start the next game', (await H('return g.st')) == 'over');
 r = await H('return g'); ok('the end screen has See the page, Quiet walk and How to play', r.btns.map(q => q.k).join() == 'see,calm,help,trail,hunt,day', r.btns);
 await p.mouse.click(...mid(B, r.btns[0])); await p.waitForTimeout(150); r = await H('return g'); ok('See the page takes the end screen away and the game stays over', r.peek && r.st == 'over' && r.btns.length == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('a finished game leaves no save', (await saved(p, app)) == 'null');
 await open(p, app); await p.waitForTimeout(300); B = await box(p); r = await H('return g'); await p.mouse.click(...mid(B, r.HB)); await p.waitForTimeout(250); r = await card(p);
 ok('the card shows the records, the open marker and the journal', r && r.recs.split(',')[0] == String(sc) && r.recs.split(',').slice(1, 5).join() == '2,40,1,1' && r.sks == 'leaf1,berry1,lake0,gold0,lantern0,fern0' && r.jf >= 6 && r.jf == +r.recs.split(',')[5] && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.click('[data-sk=leaf]', {force:true}); await p.waitForTimeout(150); ok('an open marker can be picked', (await H('return g.look')) == 'leaf' && (await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(100);
 // the Quiet walk: no clock, no points, never the saved game
 await H('h.set({rc:3}); return 1'); r = await H('return g'); await p.mouse.click(...mid(B, r.btns[0])); r = await H('return g');
 ok('with 3 cleared pages the Quiet walk button starts a walk', r.st == 'play' && r.calm && r.calmOpen && r.score == 0 && r.words.length == 6, r);
 const w0 = r.rec.w, j0 = r.journal.length; x = left(r)[0]; await drag(B, r, beg(x), end(x)); await H('h.sim(3); return 1'); r = await H('return g');
 ok('a word on a walk: counted for the walk and the journal, no points, the clock stands still', r.cw == 1 && r.score == 0 && r.wf == 0 && r.rec.qw == 1 && r.rec.w == w0 && r.journal.length >= j0 && r.journal.includes(x.wd) && r.timeLeft == r.tMax && r.pops.concat(['Found!']).includes('Found!'), r);
 for (const y of left(r)) { z = end(y); await H(`h.hit({x:${y.x0},y:${y.y0}},{x:${z.x},y:${z.y}}); return 1`); } r = await H('return g');
 ok('a cleared page on a walk is counted on its own', r.cp == 1 && r.rec.qp == 1 && r.rec.rc == 3 && r.nextT > 0 && r.score == 0, r);
 await H('h.sim(1); return 1'); if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)}); }
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('a walk is never saved', (await saved(p, app)) == 'null');
 await open(p, app); await p.waitForTimeout(300); B = await box(p); r = await H('return g'); ok('  and the game opens on its start screen', r.st == 'ready' && !r.resumed && !r.bad && r.calmOpen, r);
 await p.mouse.click(...mid(B, r.btns[0])); await p.keyboard.press('F'); r = await H('return g'); ok('F ends a walk', r.st == 'over' && r.calm && r.btns.map(q => q.k).join() == 'see,timed,help,trail,hunt,day', r);
 await p.waitForTimeout(800); await p.keyboard.press(' '); r = await H('return g'); ok('Space walks again', r.st == 'play' && r.calm, r);
 await p.mouse.click(...at(B, 402, 21)); r = await H('return g'); ok('the End walk pill ends it', r.st == 'over' && r.calm, r);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.mouse.click(...mid(B, r.btns[1])); r = await H('return g');
 ok('Timed game starts a new game from nothing', r.st == 'play' && !r.calm && r.score == 0 && r.round == 1 && r.wf == 0 && r.found.length == 0 && r.timeLeft > 119, r);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone, with a save from before this build (no wf)
 const g0 = ['FOXAB','CDEFG','HIJKL','MNOPR','OWLST'], old = {v:1, N:5, grid:g0.map(s => s.split('')), words:[{wd:'FOX', x0:0, y0:0, dx:1, dy:0}, {wd:'OWL', x0:0, y0:4, dx:1, dy:0}], found:['FOX'], score:150, round:3, timeLeft:44.5};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{words:old}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(1200); let MB = await box(q); r = await HM('return g');
 ok('phone: a save from before this build loads (page 3, 150 points, 1 of 2 words)', r.st == 'ready' && r.resumed && r.round == 3 && r.score == 150 && r.found.join() == 'FOX' && r.N == 5 && r.wf == 1 && r.touch, r);
 ok('phone: the board fits the screen', MB.x >= -1 && MB.x + MB.w <= MB.iw + 1, MB);
 await q.touchscreen.tap(...mid(MB, r.HB)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card says tap and finger, names no keys, fits', r && /tap its first letter/.test(r.txt) && /Drag a finger/.test(r.txt) && !/Space or Enter/.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1 && r.sh <= r.ch + 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await q.tap('[data-gp=ww-ok]'); await q.waitForTimeout(200); await q.touchscreen.tap(...at(MB, 230, 300));   /* 50w: (230, 150) is the medal line now, which is a button */ r = await HM('return g'); ok('phone: a tap goes on with the saved page', r.st == 'play' && r.score == 150, r);
 await q.touchscreen.tap(...cell(MB, r, 0, 4)); r = await HM('return g'); ok('phone: a tap marks the first letter', r.anchor && r.anchor.x == 0 && r.anchor.y == 4 && !r.kb, r.anchor);
 await q.touchscreen.tap(...cell(MB, r, 2, 4)); r = await HM('return g'); ok('phone: a tap on the last letter marks the word and clears the page (300 x 3)', r.found.includes('OWL') && r.score == 150 + 60 + Math.floor(r.timeLeft) + 900 && r.round == 4 && r.nextT > 0, r);
 await HM('h.sim(1); return 1'); r = await HM('return g'); MB = await box(q);
 const fire = (type, id, xy) => q.evaluate(([type, id, x, y]) => { const c = document.querySelector('[data-gp=ww-wrap] canvas'); c.dispatchEvent(new PointerEvent(type, {pointerId:id, pointerType:'touch', clientX:x, clientY:y, bubbles:true, cancelable:true, isPrimary:id == 11})); }, [type, id, ...xy]);
 x = left(r)[0]; z = end(x); await fire('pointerdown', 11, cell(MB, r, x.x0, x.y0)); await fire('pointerdown', 12, cell(MB, r, 0, 0)); await fire('pointermove', 12, cell(MB, r, 1, 0)); await fire('pointerup', 12, cell(MB, r, 1, 0));
 r = await HM('return g'); ok('phone: a second finger does not break the first finger\'s drag', r.sel && r.sel.a.x == x.x0 && r.sel.a.y == x.y0 && r.found.length == 0 && !r.wrong, r.sel);
 await fire('pointermove', 11, cell(MB, r, z.x, z.y)); await fire('pointerup', 11, cell(MB, r, z.x, z.y)); r = await HM('return g'); ok('phone: a finger drag marks a word', r.found.includes(x.wd) && !r.sel, r.found);
 await q.waitForTimeout(200); if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 // saves that cannot be read are left alone
 for (const [nm, bad] of [['a grid with a short row', {...old, grid:g0.map((s, i) => s.slice(0, i == 2 ? 3 : 5).split(''))}], ['a word that runs off the page', {...old, words:[{wd:'FOX', x0:4, y0:0, dx:1, dy:0}]}], ['a made-up version', {v:7, hello:1}]]) {
  const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{words:bad}}}); const HX = mk(X.p);
  await open(X.p, X.app); await resume(X.p); await X.p.waitForTimeout(1000); r = await HX('return g');
  ok('a save that cannot be read (' + nm + '): the start screen, nothing is drawn from it', r.st == 'ready' && !r.resumed && r.bad, r);
  await X.p.evaluate(X.app+'.closeAll()'); await X.p.waitForTimeout(800); snap = await saved(X.p, X.app);
  ok('  and it is still in the save, untouched', snap == JSON.stringify(bad), snap);
  const be = X.errs.filter(e => !/Failed to load/.test(e) && !/saved game not readable/.test(e)); ok('  and no page errors besides the note in the console', be.length == 0, be.slice(0, 3));
  await X.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
