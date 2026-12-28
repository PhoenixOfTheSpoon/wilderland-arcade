// Games Polish, lap 3: Critter Cards (43k). The Dawn Trail (lock, the four twists, the Otter card, own score, no tickets, the Sun card back),
// swapped cards trade places, H opens How to play, Enter / Space press a focused card button, the third card page, the Moon Trail and the old battle unchanged, the phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cards, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('cardbattle')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cb-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const cc = (B, r, i) => at(B, r.L.ox + (i % r.L.cols)*(r.L.cw+8) + r.L.cw/2, r.L.oy + Math.floor(i / r.L.cols)*(r.L.ch+8) + r.L.ch/2);
 const pair = (r, not) => { const m = {}; let out = null; r.deck.forEach((c, i) => { if (c.gone || c.n == not) return; if (m[c.n] != null && !out) out = [m[c.n], i]; else if (m[c.n] == null) m[c.n] = i; }); return out; };
 const odd = r => { const live = r.deck.map((c, i) => ({...c, i})).filter(c => !c.gone); for (const a of live) for (const z of live) if (a.n != z.n) return [a.i, z.i]; return null; };
 const DM = {Fox:2,Bear:3,Owl:2,Wolf:3,Deer:2,Eagle:3,Frog:1,Hedgehog:1,Dragon:5,Unicorn:2,Firefly:1,Otter:2};
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect(), ms = c.querySelector('[data-gp=cb-mstart]'), nt = c.querySelector('[data-gp=cb-mnote]'), tabs = [0, 1, 2].map(i => c.querySelector('[data-gp=cb-tab' + i + ']')), tr = tabs.map(t => t && t.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.bottom <= innerHeight + 1 && o.top >= 0, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), mfoe:[...c.querySelectorAll('[data-mfoe]')].map(e => e.dataset.mfoe).join(''), mrec:[...c.querySelectorAll('[data-mrec]')].map(e => e.textContent).join(), start:ms ? ms.dataset.open : null, note:nt ? nt.textContent : '',
     tabs:tabs.filter(Boolean).length, oneLine:tr.every(Boolean) && Math.abs(tr[0].top - tr[2].top) < 2 && tr[2].right <= r.right, dawnG:!!c.querySelector('[data-gp=cb-dawn]'), otter:!!c.querySelector('[data-gp=cb-otter]'), focus:document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.gp || '' : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cb-card]'));
 const live = q => q.evaluate(`(${app}.state.liveScore||0)`), tix = q => q.evaluate(`${app}.P.tickets`);
 const flip2 = async (i, j, ms) => { await H(`h.flip(${i}); h.flip(${j}); return 1`); await p.waitForTimeout(ms || 800); return H('return g'); };
 { const src = fs.readFileSync(__dirname + '/../games-more3.js', 'utf8'), a = src.indexOf("A.register('cardbattle'"), blk = src.slice(a, src.indexOf('\n}});', a)); ok('no emoji in the game code', a > 0 && blk.length > 5000 && !/\p{Extended_Pictographic}/u.test(blk)); }
 await open(p, app);
 let B = await box(p), r = await H('return g'); const tix0 = await tix(p);
 ok('opens on the start screen: battle mode, both trails locked', r.st == 'ready' && !r.moon && !r.dawn && !r.moonOpen && !r.dawnOpen && r.DB.y + r.DB.h < 500, r);
 // H opens How to play; six card backs; Tab + Enter / Space press card buttons
 await p.keyboard.press('h'); await p.waitForTimeout(250); let c = await card(p); if (c) console.log('   card0', c.sks, c.sh, c.ch);
 ok('H opens How to play: three tabs on one line, six card backs, it fits', c && /Remember where they were/.test(c.txt) && c.tabs == 3 && c.oneLine && c.sks == 'plain1,leaf0,pine0,star0,moon0,sun0,crown0,ribbon0' && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('Tab reaches the third tab', c && c.focus == 'cb-tab2', c && c.focus);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); if (c) console.log('   card2', c.mfoe, c.mrec, c.start, c.note, c.sh, c.ch);
 ok('Enter on the focused tab opens the Dawn Trail page (it used to close the card), focus follows', c && r.helpPage == 2 && /Dawn Trail/.test(c.txt) && c.dawnG && c.otter && c.focus == 'cb-tab2' && r.st == 'ready', [c, r.helpPage]);
 ok('locked: the page says how to open it, no rival shown, it fits', c && c.start == '0' && /Finish the Moon Trail to open/.test(c.note) && c.mfoe == '0000' && /earn no tickets/.test(c.txt) && /Otter/.test(c.txt) && !c.emoji && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press(' '); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Space on the focused Moon tab opens its page', c && r.helpPage == 1 && /Firefly/.test(c.txt) && c.focus == 'cb-tab1' && c.sh <= c.ch + 1, [c && c.focus, r.helpPage]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready' && !!(await p.evaluate(() => !!window.Arcade._dbg.cards)));
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(200); ok('Enter with nothing in focus still closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // moon open, dawn locked: the button shows locked and opens its page
 await H('h.set({rec:{bst:3}}); return 1'); r = await H('return g'); ok('stage 3: Moon open, Dawn still locked and cannot start', r.moonOpen && !r.dawnOpen && (await H('return h.dawn()')) === false && (await H('return g.st')) == 'ready', r.rec);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 await p.mouse.click(...at(B, r.DB.x + r.DB.w/2, r.DB.y + r.DB.h/2)); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the locked Dawn Trail button opens its page', c && r.helpPage == 2 && c.start == '0' && r.st == 'ready', [c, r.st]);
 await p.click('[data-gp=cb-mstart]', {force:true}); ok('the locked Start button does nothing', (await H('return g.st')) == 'ready' && await hasCard(p));
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // finish the Moon Trail once (by record) and start the Dawn Trail from the canvas button
 await H('h.set({rec:{mw:1, mb:1234, mn:4, mm:4}}); return 1'); r = await H('return g'); ok('finishing the Moon Trail opens the Dawn Trail', r.dawnOpen, r.rec);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 await p.mouse.click(...at(B, r.DB.x + r.DB.w/2, r.DB.y + r.DB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('the trail starts: Misty Heron, 8 cards with one Otter pair, a short first look', r.st == 'play' && r.moon && r.dawn && r.foe == 'Misty Heron' && r.foeHp == 14 && r.twist == 'fog' && r.deck.length == 8 && r.deck.filter(c => c.n == 'Otter').length == 2 && !r.deck.some(c => c.n == 'Firefly') && r.peekT > .3 && r.peekT <= .9 && r.deck.every(c => !c.up), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('h'); ok('H does nothing during play', !(await hasCard(p)));
 await p.waitForTimeout(1100); r = await H('return g'); ok('the cards turn over after 0.9 s', r.peekT == 0 && r.flips.every(f => f == 0), r);
 ok('a trail is not saved', (await H('return h.snap()')) === null);
 // the Otter pair, then a doubled pair
 { const ot = r.deck.map((c, i) => c.n == 'Otter' ? i : -1).filter(i => i >= 0); await p.mouse.click(...cc(B, r, ot[0])); await p.mouse.click(...cc(B, r, ot[1])); await p.waitForTimeout(750); r = await H('return g');
   ok('a pair of Otters: attack 2, the cheer is on, dawn points only', r.foeHp == 12 && r.cheer && r.score == 60 && r.deck[ot[0]].gone && (await live(p)) == 0, [r.foeHp, r.cheer, r.score, await live(p)]);
   if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
   const pr = pair(r), d = DM[r.deck[pr[0]].n]; r = await flip2(pr[0], pr[1], 620); ok('the next pair hits twice as hard, then the cheer is used up', r.foeHp == 12 - 2*d && !r.cheer && r.score == 60 + 2*d*30 && r.pops.includes('x2!'), [d, r.foeHp, r.cheer, r.score, r.pops]); }
 // beat the Heron -> Bramble Hare
 await p.waitForTimeout(500); r = await H('return g'); { const pr = pair(r); await H('h.set({foeHp:.5}); return 1'); r = await flip2(pr[0], pr[1], 1700); }
 ok('the Heron is beaten: Bramble Hare drops in with a full first look', r.foe == 'Bramble Hare' && r.foeHp == 18 && r.twist == 'guard' && r.beat == 1 && r.stage == 1 && !r.guard && r.rec.dm == 2 && r.rec.dn == 1, r);
 await p.waitForTimeout(1500); await H('h.set({myHp:14, shield:0, peekT:0}); return 1'); r = await H('return g'); let od = odd(r); r = await flip2(od[0], od[1]);
 ok('a miss: hit for 2 and the Hare hides in the brambles', r.myHp == 12 && r.guard && r.missRow == 1 && r.swT == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 { const pr = pair(r, 'Otter'), d = DM[r.deck[pr[0]].n], hp0 = r.foeHp, sc0 = r.score; r = await flip2(pr[0], pr[1], 620); const dm = Math.max(1, d/2);
   ok('the next attack is halved, then the brambles are gone', Math.abs(r.foeHp - (hp0 - dm)) < 1e-9 && !r.guard && r.score == sc0 + Math.round(dm*30) && r.pops.includes('Brambles!') && r.missRow == 0, [d, hp0, r.foeHp, r.pops]); }
 // -> Thunder Ram
 await p.waitForTimeout(500); r = await H('return g'); { let pr = pair(r); if (!pr) { await p.waitForTimeout(600); r = await H('return g'); pr = pair(r); } await H('h.set({foeHp:.5, peekT:0, guard:false}); return 1'); r = await flip2(pr[0], pr[1], 1700); }
 ok('Thunder Ram is next', r.foe == 'Thunder Ram' && r.foeHp == 22 && r.twist == 'rage' && r.stage == 2, r);
 await H('h.set({myHp:14, shield:0, peekT:0}); return 1'); r = await H('return g'); od = odd(r); r = await flip2(od[0], od[1]); const h1 = r.myHp; od = odd(r); r = await flip2(od[0], od[1]);
 ok('the first miss hits for 3, a second miss in a row for 4', h1 == 11 && r.myHp == 7 && r.missRow == 2 && r.pops.includes('-4'), [h1, r.myHp, r.pops]);
 { const pr = pair(r); r = await flip2(pr[0], pr[1], 620); await p.waitForTimeout(500); r = await H('return g'); await H('h.set({peekT:0, myHp:7, shield:0}); return 1'); od = odd(r); if (od) { r = await flip2(od[0], od[1]); ok('a pair calms it: the next miss hits for 3 again', r.myHp == 4 && r.missRow == 1, [r.myHp, r.missRow]); } else ok('a pair calms it (no two different cards left to test with)', r.missRow == 0, r); }
 // -> Sun Lynx
 await p.waitForTimeout(400); await H('h.set({peekT:0, myHp:14}); return 1'); r = await H('return g'); { const pr = pair(r); await H('h.set({foeHp:.5}); return 1'); r = await flip2(pr[0], pr[1], 1500); }
 ok('Sun Lynx is last: a short first look', r.foe == 'Sun Lynx' && r.foeHp == 26 && r.twist == 'dazzle' && r.stage == 3 && r.peekT <= .9, r);
 await p.waitForTimeout(900); await H('h.set({myHp:14, shield:0, peekT:0}); return 1'); r = await H('return g'); const before = r.deck.map(c => c.n); od = odd(r); await H(`h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(740); r = await H('return g');
 { const now = r.deck.map(c => c.n), diff = now.map((n, i) => n != before[i] ? i : -1).filter(i => i >= 0);
   ok('a miss: the Lynx swaps two cards, they trade places and no card turns meanwhile', r.myHp == 11 && r.swT > .85 && diff.length == 2 && diff.includes(r.swA) && diff.includes(r.swB) && r.lock > 0, [r.swT, r.lock, diff, r.swA, r.swB]);
   if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 // finish the trail
 await p.waitForTimeout(700); await H('h.set({myHp:9, peekT:0, cheer:false}); return 1'); r = await H('return g'); { const pr = pair(r, 'Otter'), sc0 = r.score, d = DM[r.deck[pr[0]].n]; await H('h.set({foeHp:.5}); return 1'); r = await flip2(pr[0], pr[1], 1700);
   ok('TRAIL DONE: 50 for each health point left, the Sun card back, own records', r.st == 'over' && r.mDone && r.moon && r.dawn && r.beat == 4 && r.rec.dw == 1 && r.rec.db == r.score && r.rec.dn == 4 && r.rec.dm == 4 && r.look == 'sun' && r.newSk == 'Sun' && r.score == sc0 + Math.round(Math.max(1, d)*30) + 1200 + 450 + 50*({Frog:2, Unicorn:3}[r.deck[pr[0]].n] || 0), [sc0, d, r.score, r.rec]); }   /* 47c: a healing pair leaves more health (this made the test fail now and then) */
 ok('the Moon records are untouched, nothing reached the arcade', r.rec.mw == 1 && r.rec.mb == 1234 && r.rec.mn == 4 && !r.rec.g && !r.rec.bs && (await live(p)) == 0 && (await tix(p)) == tix0, [r.rec, await live(p), await tix(p), tix0]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.waitForTimeout(900); await H('h.help(2); return 1'); await p.waitForTimeout(200); c = await card(p); if (c) console.log('   card2 met', c.mfoe, c.mrec, c.start, c.note, c.sh, c.ch);
 ok('the page now shows all four rivals, the records and the Sun note, and still fits', c && c.mfoe == '1111' && c.start == '1' && /have the Sun card back/.test(c.note) && /4 of 4/.test(c.mrec) && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-gp=cb-tab0]'); await p.waitForTimeout(200); c = await card(p); ok('six card backs are open as earned, the first page fits', c && c.sks == 'plain1,leaf1,pine0,star0,moon1,sun1,crown0,ribbon0' && c.sh <= c.ch + 1 && c.okVis, c && [c.sks, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 // keyboard only: Tab to the Dawn tab, Enter, Tab to Start, Enter
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('h'); await p.waitForTimeout(200); for (let i = 0; i < 3; i++) await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p);   /* 47c: the Medals tab sits between */
 ok('keyboard only: Tab goes from the tab to Start the Dawn Trail', c && c.focus == 'cb-mstart', c && c.focus);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter on it starts the trail again from rival 1 and turns no card', r.st == 'play' && r.dawn && r.stage == 0 && r.score == 0 && !r.helpOpen && r.open == 0 && r.foe == 'Misty Heron', r);
 // lose: end screen, then the Moon Trail still plays as before
 await p.waitForTimeout(1000); od = odd(r); await H(`h.set({myHp:1, shield:0, peekT:0}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(900); r = await H('return g');
 ok('no health left: TRAIL OVER, no question, nothing lowered', r.st == 'over' && r.dawn && !r.mDone && !r.quiz && r.rec.dw == 1 && r.rec.dn == 4 && r.rec.db > 1000, r);
 await p.waitForTimeout(900); await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(300); r = await H('return g');
 ok('the Moon Trail still starts as before: Trickster Squirrel, a Firefly pair, the long look', r.st == 'play' && r.moon && !r.dawn && r.foe == 'Trickster Squirrel' && r.foeHp == 12 && r.deck.filter(c => c.n == 'Firefly').length == 2 && !r.deck.some(c => c.n == 'Otter') && r.peekT > 1.2 && !r.cheer && !r.guard, r);
 await p.waitForTimeout(1900); od = odd(r); await H(`h.set({myHp:1, shield:0, peekT:0}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(1700); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('Space starts a classic battle: Sneaky Raccoon, no trail card, no first look', r.st == 'play' && !r.moon && !r.dawn && r.foe == 'Sneaky Raccoon' && r.foeHp == 10 && r.peekT == 0 && r.deck.length == 8 && !r.deck.some(c => c.n == 'Firefly' || c.n == 'Otter') && r.score == 0, r);
 { const pr = pair(r), d = DM[r.deck[pr[0]].n]; await p.mouse.click(...cc(B, r, pr[0])); await p.mouse.click(...cc(B, r, pr[1])); await p.waitForTimeout(700); r = await H('return g');
   ok('a classic pair scores as before and reaches the arcade score', r.score == d*30 && r.foeHp == 10 - d && (await live(p)) == d*30, [r.score, await live(p)]);
   od = odd(r); await H('h.set({shield:0}); return 1'); const hp0 = r.myHp; r = await flip2(od[0], od[1]); ok('a classic miss: hit for 2, no twist', r.myHp == hp0 - 2 && !r.guard && r.swT == 0, r); }
 const mid = {stage:r.stage, score:r.score, myHp:r.myHp, foeHp:r.foeHp, deck:r.deck.map(c => c.n + (c.gone ? 'x' : '')).join()};
 await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(5000);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved battle waits, the records and the Sun card back are still there', r.st == 'ready' && r.skip && r.keep && r.score == mid.score && r.foeHp == mid.foeHp && r.myHp == mid.myHp && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck && r.look == 'sun' && r.rec.dw == 1 && r.rec.mw == 1, [r, mid]);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 ok('the Dawn Trail does not start over a waiting battle', (await H('return h.dawn()')) === false && (await H('return g.st')) == 'ready');
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space goes on with the saved battle', r.st == 'play' && !r.moon && r.score == mid.score && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck, r);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await open(q, a2); let B2 = await box(q), r2 = await H2('h.set({rec:{bst:3, mw:1}}); return h.gp()'); await q.waitForTimeout(200);
  if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
  await q.evaluate(() => window.Arcade._dbg.cards.help(2)); await q.waitForTimeout(250); let c2 = await card(q);
  ok('phone: the Dawn Trail page fits the width, three tabs on one line, Got it on screen', c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && c2.oneLine && c2.start == '1', c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
  await q.evaluate(() => document.querySelector('[data-gp=cb-ok]').click()); await q.waitForTimeout(200);
  await q.touchscreen.tap(...at(B2, r2.DB.x + r2.DB.w/2, r2.DB.y + r2.DB.h/2)); await q.waitForTimeout(400); r2 = await H2('return g');
  ok('phone: a tap on Dawn Trail starts it and turns no card', r2.st == 'play' && r2.dawn && r2.open == 0, r2);
  await q.waitForTimeout(1200); r2 = await H2('return g'); const pp = pair(r2, 'Otter'); await q.touchscreen.tap(...cc(B2, r2, pp[0])); await q.touchscreen.tap(...cc(B2, r2, pp[1])); await q.waitForTimeout(750); r2 = await H2('return g');
  ok('phone: two taps find a pair on the trail', r2.pairs == 1 && r2.deck[pp[0]].gone && r2.score > 0, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
