// Games Polish, lap 6: Lumber Jump (49v). The camp fire for 12 medal points (a switch, REC.cf), Give up asks twice (3 s),
// a best rhythm record (REC.rb), a note on the Medals page when the records cannot be read.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && typeof x == 'object' && x.txt) x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.lumber, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], Z = '[0,0,0,0,0,0,0,0,0]';
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('lumber')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=lj-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=lj-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=lj-ok]').getBoundingClientRect(), ae = document.activeElement, m = c.querySelector('[data-gp=lj-mds]'), pb = c.querySelector('[data-gp=lj-pile]'), cb = c.querySelector('[data-gp=lj-camp]');
   const fit = e => !e || (e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().left >= r.left && e.getBoundingClientRect().right <= r.right);
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || '?') : '',
     pts:m ? m.dataset.pts : null, pile:pb ? pb.dataset.open + pb.dataset.on + ' ' + pb.textContent : null, camp:cb ? cb.dataset.open + cb.dataset.on + ' ' + cb.textContent : null, swFit:fit(pb) && fit(cb),
     sameRow:pb && cb ? Math.abs(pb.getBoundingClientRect().top - cb.getBoundingClientRect().top) < 3 : null, note:!!c.querySelector('[data-gp=lj-recbad]'), fpic:!!c.querySelector('[data-gp=lj-fpic]')}; });
 const tix = () => p.evaluate(app+'.state.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-lumber-rec'));
 const src = fs.readFileSync('games-more.js', 'utf8'), a0 = src.indexOf("A.register('lumber'"), blk = src.slice(a0, src.indexOf('\n}});', a0));
 ok('no emoji or symbol characters in the Lumber Jump code', !/[^\x00-\x7F]/.test(blk));
 // an OLD record file from before this lap: 11 medal points, the Woodpile on
 const OLD = JSON.stringify({bs:80, lg:1600, g:30, sv:2, sk:'green', gb:65, gg:4, gd:5, gs:39, hb:55, hg:2, hk:1, ho:45, wp:1});
 await p.evaluate(s => localStorage.setItem('wl-lumber-rec', s), OLD); await p.reload(); await p.waitForTimeout(5500);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged: 11 medal points, the Woodpile on, no camp fire, nothing announced', r.st == 'ready' && r.mode == 'c' && r.mdPts == 11 && r.pileOn && !r.campOpen && !r.campOn && !r.newCamp && r.CAMP_NEED == 12 && !r.ban && !r.banQ.length && r.skin == 'green' && r.rb0 == 0, r);
 ok('the record file was not rewritten by opening the game', (await raw(p)) === OLD);
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p); ok('How to play still fits and shows no rhythm best yet', c && c.sh <= c.ch + 1 && c.okVis && !c.bad && !/Best: \d/.test(c.txt), c);
 await p.click('[data-gp=lj-tab3]'); await p.waitForTimeout(450); c = await card(p);
 ok('Medals page: two switches side by side, the camp fire shut at 1 more point, the page fits', c && c.pts == '11' && c.pile == '11 Woodpile: on' && c.camp == '00 Camp fire: 1 more point' && c.swFit && c.sameRow && c.fpic && !c.note && c.sh <= c.ch + 1 && c.okVis && !c.bad && /camp fire at 12/.test(c.txt) && /asks twice/.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-gp=lj-camp]'); await p.waitForTimeout(450); r = await H('return g'); ok('a click on the shut camp fire switch does nothing', !r.campOn && r.rec.cf === undefined && (await raw(p)) === OLD, r.rec);
 const seq = []; await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.helpK(3); return 1'); await p.waitForTimeout(450); for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the tabs, the Woodpile switch and Got it, and skips the shut camp fire switch', seq.join() == 'lj-pile,lj-ok,lj-tab0,lj-tab1,lj-tab2,lj-tab3,lj-pile', seq);
 await p.keyboard.press('Escape'); await p.waitForTimeout(450);
 // Golden Grove: the fortieth safe bird is the twelfth medal point and lights the camp fire
 const t0 = await tix();
 ok('the grove opens', (await H('return h.grove()')) === true); await p.keyboard.press(' '); await p.waitForTimeout(120);
 await H(`h.hold(1); h.set({logs:${Z}, exs:[3,0,0,0,0,0,0,0,0], gPts:10}); return 1`); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(80); r = await H('return g');
 ok('a bird left safe is still 5 points; the fortieth is silver Bird Friend, the twelfth point, and the camp fire is lit', r.gPts == 15 && r.rec.gs == 40 && r.mdPts == 12 && r.campOpen && r.campOn && r.rec.cf === 1 && r.newCamp && !r.newPile && /SILVER MEDAL: BIRD FRIEND/.test(r.ban + r.banQ.join()) && /NEW: THE CAMP FIRE/.test(r.ban + r.banQ.join()), r);
 // rhythm: quick chops are kept as a record
 await H(`h.set({logs:${Z}, exs:${Z}}); return 1`); for (let i = 0; i < 7; i++) await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('seven quick chops: the rhythm is kept in the records, the points are one per log', r.rhyBest >= 7 && r.rec.rb == r.rhyBest && r.gPts == 22 && /a new best/.test(r.rhyLine), r);
 await p.waitForTimeout(2600); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // Give up asks twice
 r = await H('h.pause(); const a = h.give(); return {a, g:h.gp()}'); ok('Give up is refused in the first moment of a pause and is not armed', r.a === false && r.g.arm == 0 && r.g.paused, r);
 await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
 ok('the first G only asks: the game still waits', r.st == 'ready' && r.paused && r.canGive && r.arm > 2.5 && !r.gaveUp && r.gPts == 22, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(3200); r = await H('return g'); ok('after 3 seconds the question is gone', r.arm == 0 && r.paused && r.st == 'ready', r);
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('going on with the game forgets the question', r.st == 'play' && r.arm == 0 && r.gPts == 22, r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g'); ok('a new pause asks again first', r.paused && r.arm > 2.5 && r.st == 'ready', r);
 await p.keyboard.press('Shift+G'); await p.waitForTimeout(100); r = await H('return g');
 ok('the second G stops the game: not counted, the New line names the medal and the camp fire, the rhythm line says a new best', r.st == 'over' && r.gaveUp && r.rec.gg == 4 && r.rec.gb == 65 && r.endNew == 'New: Silver medal: Bird Friend, and the camp fire' && /a new best/.test(r.rhyLine), r);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 r = JSON.parse(await raw(p)); ok('the record file gained cf and rb and lost nothing', r.cf === 1 && r.rb >= 7 && r.bs == 80 && r.lg == 1600 && r.g == 30 && r.sv == 2 && r.gb == 65 && r.gg == 4 && r.hb == 55 && r.wp === 1 && r.sk == 'green', r);
 // the pill: two clicks
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H(`h.hold(1); h.set({logs:${Z}, exs:${Z}}); return 1`); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g');
 await p.mouse.click(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await p.waitForTimeout(100); r = await H('return g'); ok('one click on the Give up pill only asks', r.st == 'ready' && r.paused && r.arm > 2.5, r);
 await p.mouse.click(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await p.waitForTimeout(100); r = await H('return g'); ok('the second click stops the game', r.st == 'over' && r.gaveUp, r);
 ok('the grove paid nothing and saved no game', (await tix()) == t0 && (await saved()) == 'null');
 await p.waitForTimeout(800); ok('back to Lumber Jump', (await H('return h.back()')) === true && (await H('return g.mode')) == 'c');
 // the switch
 await H('h.help(3); return 1'); await p.waitForTimeout(450); c = await card(p); ok('Medals page: the camp fire switch is open and on, the page fits', c && c.camp == '11 Camp fire: on' && c.pile == '11 Woodpile: on' && c.swFit && c.sh <= c.ch + 1, c);
 await p.click('[data-gp=lj-camp]'); await p.waitForTimeout(450); r = await H('return g'); c = await card(p); ok('a click switches the camp fire off; the Woodpile stays on', !r.campOn && r.campOpen && r.rec.cf === 0 && r.pileOn && c.camp == '10 Camp fire: off', r.rec);
 await p.click('[data-gp=lj-camp]'); await p.waitForTimeout(450); r = await H('return g'); ok('and on again', r.campOn && r.rec.cf === 1, r.rec);
 await p.click('[data-gp=lj-tab0]'); await p.waitForTimeout(450); c = await card(p); ok('How to play names the best rhythm and still fits', c && /Best: \d+\./.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 // Lumber Jump itself: one point per log, the fire in play, a saved game
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:${Z}, score:44}); return 1`); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2500); r = await H('return g');
 ok('Lumber Jump plays as before with the fire on: 47 logs, one point each', r.score == 47 && (await p.evaluate(app+'.state.liveScore||0')) == 47 && r.campOn && /in a row/.test(r.rhyLine) === false, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H(`h.set({score:95}); return 1`); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(2600); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g'); ok('Lumber Jump itself still has no Give up', r.paused && r.st == 'ready' && !r.gaveUp && r.arm == 0 && r.score == 96, r);
 const sv = await H('return JSON.stringify(h.snapNow())'); ok('the saved game has the same seven fields', Object.keys(JSON.parse(sv)).join() == 'v,logs,score,time,side,hats,sv', sv);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(700); r = await H('return g');
 ok('after a reload the saved game and the records load: 96 logs, the fire on, the rhythm best kept', r.score == 96 && r.resumed && r.campOn && r.pileOn && r.rec.cf === 1 && r.rec.rb >= 7 && r.rb0 >= 7 && r.mdPts == 12, r);
 // Animations off: the fire is still there
 await p.evaluate(() => { try { window.LOWFX = true; } catch(e) {} }); await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-lumber-rec', '{not json')); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: an unreadable record file gives no fire and is not written over', r.recBad && r.mdPts == 0 && !r.campOpen && (await raw(q)) === '{not json', r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page says the records could not be read, both switches fit', c && c.note && c.l >= -1 && c.r <= c.iw + 1 && c.swFit && c.sameRow && c.camp == '00 Camp fire: 12 more points' && c.pile == '00 Woodpile: 6 more points' && !/or G\)/.test(c.txt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.tap('[data-gp=lj-ok]'); await q.waitForTimeout(300); await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(600);
 const OLD2 = JSON.stringify({bs:160, lg:7000, g:90, sv:2, sk:'green', gb:120, gg:40, gd:50, gs:200, hb:120, hg:30, hk:90, ho:160, wp:1});
 await q.evaluate(s => { localStorage.setItem('wl-lumber-rec', s); }, OLD2); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: old records with 18 points open the camp fire but leave it off; nothing is announced, the file is not rewritten', r.mdPts == 18 && r.campOpen && !r.campOn && r.pileOn && !r.newCamp && !r.ban && (await raw(q)) === OLD2, r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q); ok('phone: the full Medals page fits', c && c.l >= -1 && c.r <= c.iw + 1 && c.swFit && c.sh <= c.ch + 1 && c.camp == '10 Camp fire: off' && !c.note, c);
 await q.tap('[data-gp=lj-camp]'); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: a tap lights the camp fire', r.campOn && r.rec.cf === 1 && r.rec.bs == 160 && r.rec.wp === 1, r.rec);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-gp=lj-ok]'); await q.waitForTimeout(300);
 ok('the hollow opens on the phone', (await HM('return h.hollow()')) === true); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(150); await HM(`h.hold(1); h.set({logs:${Z}, exs:${Z}, gPts:0}); return 1`); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(100);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 r = await HM('return g'); await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(450); r = await HM('return g'); ok('phone: the pause button pauses the hollow', r.paused && r.canGive, r);
 await q.touchscreen.tap(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: one tap on Give up only asks', r.st == 'ready' && r.paused && r.arm > 2.5, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: the second tap stops the game, the best of 120 stays', r.st == 'over' && r.gaveUp && r.rec.hb == 120 && r.rec.hg == 30, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
