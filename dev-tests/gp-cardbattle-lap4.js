// Games Polish, lap 4: Critter Cards (45g). Trail medals (bronze for a finish, silver and gold by misses, an old finish counts as bronze, never lowered),
// the Crown card back, N / D for the two trails, Tab stays inside the card, H closes it, an old record file loads unchanged, the classic battle and its save as before, the phone.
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
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect(), ms = c.querySelector('[data-gp=cb-mstart]'), nt = c.querySelector('[data-gp=cb-mnote]'), md = c.querySelector('[data-gp=cb-medal]'), sk = [...c.querySelectorAll('[data-sk]')], a = document.activeElement;
   return {isCard:k.tagName == 'DIV' && k.style.overflowY == 'auto', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.bottom <= innerHeight + 1 && o.top >= 0, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), sks:sk.map(e => e.dataset.sk + e.dataset.open).join(), skRow:sk.length ? sk.every(e => Math.abs(e.getBoundingClientRect().top - sk[0].getBoundingClientRect().top) < 2) && sk[sk.length-1].getBoundingClientRect().right <= r.right : null, skFit:sk.every(e => e.scrollWidth <= e.clientWidth + 1 && e.lastChild.scrollWidth <= e.clientWidth + 1),
     start:ms ? ms.dataset.open : null, note:nt ? nt.textContent : '', medal:md ? md.dataset.medal : null, medTxt:md ? md.textContent : '', medIn:md ? md.getBoundingClientRect().right <= r.right && md.scrollWidth <= md.clientWidth + 1 : null,
     inCard:!!a && c.contains(a), foc:a && a.dataset ? (a.dataset.gp || a.dataset.sk || '') : '', ring:a && c.contains(a) && a.tagName == 'BUTTON' ? getComputedStyle(a).outlineWidth + ' ' + getComputedStyle(a).outlineStyle : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cb-card]'));
 const live = q => q.evaluate(`(${app}.state.liveScore||0)`), tix = q => q.evaluate(`${app}.P.tickets`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-cards-rec'));
 const flip2 = async (i, j, ms) => { await H(`h.flip(${i}); h.flip(${j}); return 1`); await p.waitForTimeout(ms || 800); return H('return g'); };
 // finish the trail that is being played with a set number of misses and 9 health left
 const finish = async (ms, not) => { await p.waitForTimeout(300); await H(`h.set({peekT:0, lock:0, stage:3, misses:${ms}, myHp:9, shield:0, cheer:false, guard:false}); return 1`); let r = await H('return g'); const pr = pair(r, not), d = DM[r.deck[pr[0]].n]; await H('h.set({foeHp:.5}); return 1'); r = await flip2(pr[0], pr[1], 1800); return {r, want:Math.round(d*30) + 1200 + 450 + 50*({Frog:2, Unicorn:3}[r.deck[pr[0]].n] || 0)}; };   /* 47c: a healing pair leaves more health, so a bigger finish bonus (this made the test fail now and then) */
 { const src = fs.readFileSync(__dirname + '/../games-more3.js', 'utf8'), a = src.indexOf("A.register('cardbattle'"), blk = src.slice(a, src.indexOf('\n}});', a)); ok('no emoji in the game code', a > 0 && blk.length > 5000 && !/\p{Extended_Pictographic}/u.test(blk)); }
 // ---- A: a new player (no record file): the keys on the locked trails ----
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('new player: no medals, the Crown is closed, nothing written yet', r.st == 'ready' && r.medM == 0 && r.medD == 0 && r.look == 'plain' && r.MED_GOLD == 2 && r.MED_SILVER == 5 && (await raw(p)) === null, [r.medM, r.medD, await raw(p)]);
 await p.keyboard.press('d'); await p.waitForTimeout(200); ok('D does nothing while the Dawn Trail button is not shown', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('n'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('N on the locked Moon Trail opens its page', c && r.helpPage == 1 && c.start == '0' && /Reach stage 3/.test(c.note) && r.st == 'ready', [c, r.helpPage]);
 ok('the page has the Medals line and an empty medal place, and fits', c && /Finish a trail for a bronze medal\. 5 misses or fewer is silver, 2 or fewer is gold\. A gold medal earns the Crown card back\./.test(c.txt) && c.medal == '0' && /No medal yet/.test(c.medTxt) && c.medIn && c.sh <= c.ch + 1 && c.okVis && !c.emoji && c.isCard, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(250); ok('H closes the card and does not open it again', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.set({rec:{bst:3}}); return 1'); await p.keyboard.press('D'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('stage 3 reached: capital D on the locked Dawn Trail opens its page', c && r.helpPage == 2 && c.start == '0' && /Finish the Moon Trail to open/.test(c.note) && /bronze medal/.test(c.txt) && c.sh <= c.ch + 1 && r.st == 'ready', [c, r.helpPage]);
 await p.keyboard.press('Tab'); c = await card(p); const f1 = c.foc; await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');   /* 47c: four tabs */ c = await card(p);
 ok('Tab skips the locked Start button (tabs, then Got it) and shows a ring', f1 == 'cb-tab0' && c.foc == 'cb-ok' && c.inCard && /^3px solid/.test(c.ring), [f1, c.foc, c.ring]);
 await p.keyboard.press('Tab'); c = await card(p); ok('Tab after the last button goes round to the first, not out of the card', c.foc == 'cb-tab0' && c.inCard, c.foc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.cards)));
 // ---- B: an old record file (made before medals): loads unchanged, the old finish counts as bronze ----
 const OLD = JSON.stringify({bs:900, bst:3, f:4, p:20, g:3, mw:1, mb:1234, mn:4, mm:4, sk:'moon'});
 await p.evaluate(s => localStorage.setItem('wl-cards-rec', s), OLD); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(500); B = await box(p); r = await H('return g'); const tix0 = await tix(p);
 ok('an old record file loads unchanged and is not rewritten: Moon bronze from the old finish, Moon card back kept', (await raw(p)) === OLD && r.medM == 1 && r.medD == 0 && r.look == 'moon' && r.rec.mmd === undefined && r.rec.bs == 900 && r.moonOpen && r.dawnOpen && r.st == 'ready' && !r.skip, [await raw(p), r.medM, r.medD, r.look]);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)}); }
 await p.keyboard.press('H'); await p.waitForTimeout(250); c = await card(p); if (c) console.log('   card0', c.sks, c.sh, c.ch, c.skRow, c.skFit);
 ok('capital H opens How to play: seven card backs on one line, labels fit, the page fits', c && c.sks == 'plain1,leaf1,pine0,star0,moon1,sun0,crown0,ribbon0' && c.skRow && c.skFit && /Gold medal/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 { const seq = []; for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); c = await card(p); seq.push(c.inCard ? c.foc : 'OUT'); } ok('Tab walks the tabs, the open card backs and Got it, then round again; closed backs are skipped', seq.join() == 'cb-tab0,cb-tab1,cb-tab2,cb-tab3,plain,leaf,moon,cb-ok,cb-tab0', seq);
   await p.keyboard.press('Shift+Tab'); c = await card(p); const s1 = c.foc; await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); c = await card(p); ok('Shift+Tab goes back round', s1 == 'cb-ok' && c.foc == 'leaf' && /^3px solid/.test(c.ring), [s1, c.foc, c.ring]);
   await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); ok('Enter on a card back picks it and the card stays open', r.look == 'leaf' && r.helpOpen, [r.look, r.helpOpen]);
   await H('h.set({rec:{sk:"moon"}}); return 1'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
 // N starts the Moon Trail; lose it: no medal
 await p.keyboard.press('n'); await p.waitForTimeout(300); r = await H('return g');
 ok('N starts the Moon Trail and turns no card', r.st == 'play' && r.moon && !r.dawn && r.foe == 'Trickster Squirrel' && r.open == 0 && r.score == 0, r);
 await p.keyboard.press('h'); await p.keyboard.press('n'); await p.waitForTimeout(150); r = await H('return g'); ok('H and N do nothing during play', !(await hasCard(p)) && r.st == 'play' && r.moon && !r.dawn && r.stage == 0);
 { const od = odd(r); await H(`h.set({myHp:1, shield:0, peekT:0, lock:0}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(900); r = await H('return g');
   ok('a lost trail earns no medal and lowers nothing', r.st == 'over' && !r.mDone && r.medGot == 0 && !r.medUp && r.medM == 1 && r.rec.mmd === undefined && r.rec.mw == 1 && r.rec.mb == 1234, r); }
 // D on the end screen starts the Dawn Trail; finish it with 4 misses: silver
 await p.waitForTimeout(900); await p.keyboard.press('d'); await p.waitForTimeout(300); r = await H('return g');
 ok('D on the end screen starts the Dawn Trail', r.st == 'play' && r.moon && r.dawn && r.foe == 'Misty Heron' && r.open == 0, r);
 { const f = await finish(4, 'Otter'); r = f.r;
   ok('the Dawn Trail finished with 4 misses: a new silver medal, the score is what it was before medals', r.st == 'over' && r.mDone && r.medGot == 2 && r.medUp && r.rec.dmd == 2 && r.medD == 2 && r.rec.dw == 1 && r.score == f.want && r.rec.db == r.score && r.newSk == 'Sun' && r.look == 'sun', [r.medGot, r.medUp, r.rec, r.score, f.want, r.newSk]);
   ok('nothing reached the arcade, a trail is not saved', (await live(p)) == 0 && (await tix(p)) == tix0 && (await H('return h.snap()')) === null, [await live(p), await tix(p), tix0]);
   if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); } }
 // again with 7 misses: bronze this time, the silver stays
 await p.waitForTimeout(900); await p.keyboard.press('d'); await p.waitForTimeout(300);
 { const f = await finish(7, 'Otter'); r = f.r; ok('a worse finish (7 misses) shows bronze and lowers nothing', r.st == 'over' && r.mDone && r.medGot == 1 && !r.medUp && r.rec.dmd == 2 && r.medD == 2 && r.rec.dw == 2 && r.rec.db >= Math.max(f.want, r.score) && r.newSk == '' /* 47c: >= because the finish before may have had a healing pair */, [r.medGot, r.medUp, r.rec, r.newSk]);
   if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); } }
 // the Moon Trail with 2 misses: gold and the Crown
 await p.waitForTimeout(900); await p.keyboard.press('N'); await p.waitForTimeout(300); r = await H('return g'); ok('capital N starts the Moon Trail again', r.st == 'play' && r.moon && !r.dawn && r.stage == 0, r);
 { const f = await finish(2, 'Firefly'); r = f.r;
   ok('the Moon Trail finished with 2 misses: gold (up from the old bronze), the Crown card back, the best score only goes up', r.st == 'over' && r.mDone && r.medGot == 3 && r.medUp && r.rec.mmd == 3 && r.medM == 3 && r.rec.mw == 2 && r.rec.mb == Math.max(1234, r.score) && r.score == f.want && r.newSk == 'Crown and Ribbon' && r.look == 'crown' && r.rec.dmd == 2 /* 47c: the gold is also the sixth medal point, so the Ribbon comes with it; the Crown stays on */, [r.medGot, r.medUp, r.rec, r.score, f.want, r.newSk, r.look]);
   if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); } }
 await p.waitForTimeout(900); await H('h.help(1); return 1'); await p.waitForTimeout(250); c = await card(p); if (c) console.log('   card1', c.medal, c.medTxt, c.sh, c.ch);
 ok('the Moon Trail page shows the gold medal and fits', c && c.medal == '3' && /Gold medal/.test(c.medTxt) && c.medIn && c.sh <= c.ch + 1 && c.okVis && c.start == '1', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.click('[data-gp=cb-tab2]'); await p.waitForTimeout(250); c = await card(p); ok('the Dawn Trail page shows the silver medal and fits', c && c.medal == '2' && /Silver medal/.test(c.medTxt) && c.medIn && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=cb-tab0]'); await p.waitForTimeout(250); c = await card(p); ok('How to play: the Crown is open and picked, seven backs still on one line, it fits', c && c.sks == 'plain1,leaf1,pine0,star0,moon1,sun1,crown1,ribbon1' && c.skRow && c.skFit && c.sh <= c.ch + 1 && c.okVis, c && [c.sks, c.sh, c.ch, c.skRow, c.skFit]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // the classic battle and its save are as before
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('Space starts a classic battle with the Crown card back on the table', r.st == 'play' && !r.moon && !r.dawn && r.foe == 'Sneaky Raccoon' && r.foeHp == 10 && r.peekT == 0 && r.deck.length == 8 && !r.deck.some(c => c.n == 'Firefly' || c.n == 'Otter') && r.score == 0 && r.look == 'crown', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 { const pr = pair(r), d = DM[r.deck[pr[0]].n]; await p.mouse.click(...cc(B, r, pr[0])); await p.mouse.click(...cc(B, r, pr[1])); await p.waitForTimeout(700); r = await H('return g');
   ok('a classic pair scores as before and reaches the arcade score', r.score == d*30 && r.foeHp == 10 - d && (await live(p)) == d*30, [r.score, await live(p)]);
   const od = odd(r); await H('h.set({shield:0}); return 1'); const hp0 = r.myHp; await p.keyboard.press('d'); r = await flip2(od[0], od[1]); ok('a classic miss: hit for 2; D in play only moves the cursor', r.myHp == hp0 - 2 && r.st == 'play' && !r.moon, r);
   const sn = await H('return h.snap()'); ok('the save has the same eleven fields as before', sn && Object.keys(sn).sort().join() == 'beat,deck,foeHp,misses,myHp,myMax,pairs,score,shield,stage,v' && sn.v == 1, sn && Object.keys(sn)); }
 const mid = {stage:r.stage, score:r.score, myHp:r.myHp, foeHp:r.foeHp, deck:r.deck.map(c => c.n + (c.gone ? 'x' : '')).join()};
 await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(5000);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved battle waits; medals, records and the Crown are still there', r.st == 'ready' && r.skip && r.keep && r.score == mid.score && r.foeHp == mid.foeHp && r.myHp == mid.myHp && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck && r.look == 'crown' && r.medM == 3 && r.medD == 2 && r.rec.mw == 2 && r.rec.dw == 2 && r.rec.mb >= 1234 && r.rec.bs == 900, [r, mid]);
 await p.keyboard.press('n'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('N over a waiting saved battle starts no trail: its page says to finish the battle first', c && r.helpPage == 1 && c.start == '0' && /saved battle waiting/.test(c.note) && r.st == 'ready' && r.skip, [c && c.note, r.st]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('d'); await p.waitForTimeout(200); ok('D does nothing over a waiting saved battle', !(await hasCard(p)) && (await H('return g.st')) == 'ready' && (await H('return g.skip')));
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space goes on with the saved battle', r.st == 'play' && !r.moon && r.score == mid.score && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck, r);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12; an unreadable record file is left alone ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await q.evaluate(() => localStorage.setItem('wl-cards-rec', '{broken')); await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: an unreadable record file is left alone', r2.recBad && r2.medM == 0 && (await raw(q)) === '{broken', [r2.recBad, await raw(q)]);
  await q.evaluate(() => window.Arcade._dbg.cards.help(0)); await q.waitForTimeout(250); let c2 = await card(q);
  ok('phone: How to play fits the width with seven card backs on one line, Got it on screen', c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && c2.skRow && c2.sks.split(',').length == 8, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
  await q.evaluate(() => document.querySelector('[data-gp=cb-tab1]').click()); await q.waitForTimeout(250); c2 = await card(q);
  ok('phone: the Moon Trail page with the medal place fits the width, Got it on screen', c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && c2.medal == '0' && c2.medIn, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
  await q.evaluate(() => document.querySelector('[data-gp=cb-ok]').click()); await q.waitForTimeout(200);
  await q.touchscreen.tap(...at(B2, 240, 200)); await q.waitForTimeout(400); r2 = await H2('return g'); ok('phone: a tap starts a classic battle', r2.st == 'play' && !r2.moon && r2.open == 0, r2);
  const pp = pair(r2); await q.touchscreen.tap(...cc(B2, r2, pp[0])); await q.touchscreen.tap(...cc(B2, r2, pp[1])); await q.waitForTimeout(750); r2 = await H2('return g');
  ok('phone: two taps find a pair; the unreadable file is still untouched', r2.pairs == 1 && r2.deck[pp[0]].gone && r2.score > 0 && (await raw(q)) === '{broken', [r2.pairs, await raw(q)]);
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
