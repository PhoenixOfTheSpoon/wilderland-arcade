// Games Polish, lap 5: Critter Cards (47c). Medals in six places read from the records that already exist, the Medals page (fourth tab),
// the Ribbon card back for 6 medal points, Leave trail (pill or G, asks twice), an old record file loads unchanged, the classic battle and its save as before, the phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cards, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('cardbattle')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cb-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const pair = (r, not) => { const m = {}; let out = null; r.deck.forEach((c, i) => { if (c.gone || c.n == not) return; if (m[c.n] != null && !out) out = [m[c.n], i]; else if (m[c.n] == null) m[c.n] = i; }); return out; };
 const odd = r => { const live = r.deck.map((c, i) => ({...c, i})).filter(c => !c.gone); for (const a of live) for (const z of live) if (a.n != z.n) return [a.i, z.i]; return null; };
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect(), sk = [...c.querySelectorAll('[data-sk]')], tabs = [...c.querySelectorAll('[data-gp^=cb-tab]')], rows = [...c.querySelectorAll('[data-md]')], pt = c.querySelector('[data-gp=cb-mpts]'), a = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, l:r.left, r:r.right, iw:innerWidth, okVis:o.bottom <= innerHeight + 1 && o.top >= 0, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     sks:sk.map(e => e.dataset.sk + e.dataset.open).join(), skRow:sk.length ? sk.every(e => Math.abs(e.getBoundingClientRect().top - sk[0].getBoundingClientRect().top) < 2) && sk[sk.length-1].getBoundingClientRect().right <= r.right : null, skFit:sk.every(e => e.scrollWidth <= e.clientWidth + 1 && e.lastChild.scrollWidth <= e.clientWidth + 1),
     tabs:tabs.length, tabRow:tabs.every(e => Math.abs(e.getBoundingClientRect().top - tabs[0].getBoundingClientRect().top) < 2 && e.getBoundingClientRect().height < 34) && tabs[tabs.length-1].getBoundingClientRect().right <= r.right,
     rows:rows.map(e => e.dataset.md + ':' + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(' '), rowsIn:rows.every(e => e.getBoundingClientRect().right <= r.right + 1 && e.scrollWidth <= e.clientWidth + 1),
     pts:pt ? pt.dataset.pts : null, rib:pt ? pt.dataset.rib : null, bad:!!c.querySelector('[data-gp=cb-mbad]'), inCard:!!a && c.contains(a), foc:a && a.dataset ? (a.dataset.gp || a.dataset.sk || '') : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cb-card]'));
 const live = q => q.evaluate(`(${app}.state.liveScore||0)`), tix = q => q.evaluate(`${app}.P.tickets`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-cards-rec'));
 const flip2 = async (i, j, ms) => { await H(`h.set({peekT:0, lock:0}); h.flip(${i}); h.flip(${j}); return 1`); await p.waitForTimeout(ms || 800); return H('return g'); };
 const reload = async rec => { await p.evaluate(s => { if (s == null) localStorage.removeItem('wl-cards-rec'); else localStorage.setItem('wl-cards-rec', s); }, rec); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(500); return box(p); };
 { const src = fs.readFileSync(__dirname + '/../games-more3.js', 'utf8'), a = src.indexOf("A.register('cardbattle'"), blk = src.slice(a, src.indexOf('\n}});', a)); ok('no emoji in the game code', a > 0 && blk.length > 5000 && !/\p{Extended_Pictographic}/u.test(blk)); }
 // ---- A: a new player ----
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('new player: no medals, 0 points, the limits, nothing written', r.st == 'ready' && r.mpts == 0 && r.md.join('') == '000000' && r.RIB_NEED == 6 && r.MDS.length == 6 && r.MDS[0].lim.join() == '1500,4000,8000' && r.MDS[1].lim.join() == '3,5,7' && r.MDS[2].lim.join() == '10,40,120' && r.MDS[3].lim.join() == '50,250,1000' && r.look == 'plain' && (await raw(p)) === null, [r.mpts, r.md, await raw(p)]);
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p); if (c) console.log('   card0', c.sks, c.sh, c.ch, c.skRow, c.skFit, c.tabs, c.tabRow);
 ok('How to play: four tabs on one line, eight card backs on one line with labels that fit, the page fits', c && c.tabs == 4 && c.tabRow && c.sks == 'plain1,leaf0,pine0,star0,moon0,sun0,crown0,ribbon0' && c.skRow && c.skFit && /6 points/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-sk=ribbon]').click()); await p.waitForTimeout(150); ok('the shut Ribbon is dead to a click', (await H('return g.look')) == 'plain' && (await raw(p)) === null);
 { const seq = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); c = await card(p); seq.push(c.inCard ? c.foc : 'OUT'); } ok('Tab walks four tabs, the open back, Got it and round again', seq.join() == 'cb-tab0,cb-tab1,cb-tab2,cb-tab3,plain,cb-ok,cb-tab0', seq); }
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('Enter on the Medals tab opens the Medals page and keeps the focus on it', c && r.helpPage == 3 && c.foc == 'cb-tab3' && /^Medals/.test(c.txt), [r.helpPage, c && c.foc]);
 ok('the Medals page: six empty rows, 0 of 18, the Ribbon note, it fits', c && c.rows == 'bs:0:0:000 bst:0:0:000 f:0:0:000 p:0:0:000 mmd:0:0:000 dmd:0:0:000' && c.rowsIn && c.pts == '0' && c.rib == '0' && /Medal points: 0 of 18\. 6 medal points earn the Ribbon card back\./.test(c.txt) && /not open yet/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji && !c.bad && c.tabRow, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.cards)));
 // ---- B: an old record file: medals at once, nothing announced, nothing written ----
 const OLD = JSON.stringify({bs:4200, bst:5, f:12, p:60, g:9, mw:1, mb:1234, mn:4, mm:4, sk:'moon'});
 B = await reload(OLD); r = await H('return g'); const tix0 = await tix(p);
 ok('an old record file loads unchanged and is not rewritten: 7 points from old records, the Moon back kept, nothing said', (await raw(p)) === OLD && r.md.join('') == '221110' && r.mpts == 7 && r.look == 'moon' && r.newMd == '' && r.ban == '' && !r.banQ.length && r.st == 'ready', [await raw(p), r.md, r.mpts, r.look, r.ban]);
 await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page shows them: silver, silver, bronze, bronze, Moon bronze; the Ribbon is earned', c && c.rows == 'bs:2:4200:110 bst:2:5:110 f:1:12:100 p:1:60:100 mmd:1:1:100 dmd:0:0:000' && c.pts == '7' && c.rib == '1' && /You have the Ribbon card back/.test(c.txt) && /Moon Trail: Bronze medal/.test(c.txt) && /Dawn Trail: not finished yet/.test(c.txt) && c.sh <= c.ch + 1 && c.rowsIn, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=cb-tab1]').click()); await p.waitForTimeout(250); c = await card(p); ok('the Moon Trail page still fits and names Leave trail', c && /Leave trail at the top left \(or G\), pressed twice, ends a trail early\./.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 await p.evaluate(() => document.querySelector('[data-gp=cb-tab2]').click()); await p.waitForTimeout(250); c = await card(p); ok('the Dawn Trail page still fits', c && /Leave trail/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 await p.evaluate(() => document.querySelector('[data-gp=cb-tab0]').click()); await p.waitForTimeout(250); c = await card(p); ok('How to play with the open Ribbon still fits', c && c.sks == 'plain1,leaf1,pine1,star0,moon1,sun0,crown0,ribbon1' && c.skRow && c.skFit && c.sh <= c.ch + 1, c && [c.sks, c.sh, c.ch, c.skFit]);
 await p.evaluate(() => document.querySelector('[data-sk=ribbon]').click()); await p.waitForTimeout(250); r = await H('return g'); ok('a click puts the Ribbon on; only `sk` changed in the file', r.look == 'ribbon' && (await raw(p)) === JSON.stringify({...JSON.parse(OLD), sk:'ribbon'}), [r.look, await raw(p)]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- C: a medal earned in a real battle ----
 await H('h.set({rec:{p:249}, quiet:1}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(700); r = await H('return g');
 ok('Space starts a classic battle, nothing said', r.st == 'play' && !r.moon && r.ban == '' && r.newMd == '' && r.md.join('') == '221110', [r.st, r.ban, r.md]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('g'); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g'); ok('G does nothing in a classic battle', r.st == 'play' && r.leaveT == 0 && !r.left);
 { const pr = pair(r); r = await flip2(pr[0], pr[1], 800); const all = [r.ban].concat(r.banQ);
   ok('pair 250: SILVER MEDAL: PAIR FINDER is said once, points paid as always', r.pairs == 1 && r.rec.p == 250 && all.filter(s => s == 'SILVER MEDAL: PAIR FINDER').length == 1 && r.newMd == 'Silver medal: Pair Finder' && r.newMdN == 1 && r.md[3] == 2 && r.mpts == 8 && (await live(p)) == r.score && r.score > 0, [r.ban, r.banQ, r.newMd, r.rec.p, await live(p), r.score]);
   if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
   const pr2 = pair(r); r = await flip2(pr2[0], pr2[1], 800); ok('the next pair says nothing new', r.newMdN == 1 && [r.ban].concat(r.banQ).filter(s => /MEDAL/.test(s)).length <= 1 && r.pairs == 2, [r.ban, r.banQ]); }
 const snap = await H('return h.snap()'); ok('the snapshot has the same eleven fields', snap && Object.keys(snap).sort().join() == 'beat,deck,foeHp,misses,myHp,myMax,pairs,score,shield,stage,v' && snap.v == 1, snap && Object.keys(snap));
 // lose it: the end screen names the medal
 { await p.waitForTimeout(1700); const od = odd(await H('return g')); await H(`h.set({myHp:1, shield:0}); return 1`); r = await flip2(od[0], od[1], 1100); console.log('   after loss', r.st, r.quiz);
   if (r.quiz) { ok('(Learning question came up; the end screen is not checked)', true); } else { ok('the battle ends and the end screen has the medal line', r.st == 'over' && r.newMd == 'Silver medal: Pair Finder' && r.rec.g == 10, [r.st, r.newMd, r.rec.g]); if (shot) { await p.waitForTimeout(900); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); } } }
 // ---- D: the Ribbon earned in play (5 points, then the sixth) ----
 const FIVE = JSON.stringify({bs:4000, bst:3, f:10, p:49, g:2, mw:1, mb:500, mn:4, mm:4, sk:'leaf'});
 B = await reload(FIVE); r = await H('return g'); ok('five points: the Ribbon is shut', r.mpts == 5 && r.md.join('') == '211010' && r.look == 'leaf' && (await raw(p)) === FIVE, [r.mpts, r.md, r.look]);
 await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(700); r = await H('return g'); { const pr = pair(r); r = await flip2(pr[0], pr[1], 800); const all = [r.ban].concat(r.banQ), rec = JSON.parse(await raw(p));
   ok('pair 50: BRONZE MEDAL: PAIR FINDER, then NEW CARD BACK: RIBBON; it is put on and written, with no new field', all.join('|') == 'BRONZE MEDAL: PAIR FINDER|NEW CARD BACK: RIBBON' && r.look == 'ribbon' && r.mpts == 6 && rec.sk == 'ribbon' && rec.p == 50 && Object.keys(rec).sort().join() == Object.keys(JSON.parse(FIVE)).sort().join(), [all, r.look, r.mpts, rec]);
   if (shot) { await p.waitForTimeout(500); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); } }
 // reload in the middle: the saved battle comes back, nothing is said again
 { const sc = (await H('return g')).score; await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(600); B = await box(p); r = await H('return g');
   ok('after a reload the saved battle waits, the Ribbon is on, nothing is announced', r.skip && r.st == 'ready' && r.score == sc && r.look == 'ribbon' && r.mpts == 6 && r.ban == '' && r.newMd == '', [r.skip, r.st, r.score, sc, r.look, r.ban]);
   await p.keyboard.press('g'); await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space continues it', r.st == 'play' && !r.moon && r.score == sc && r.pairs == 1, [r.st, r.score, r.pairs]); }
 // ---- E: Leave trail ----
 B = await reload(OLD); r = await H('return g');
 if (r.skip) { await p.keyboard.press(' '); await p.waitForTimeout(500); const od = odd(await H('return g')); await H('h.set({myHp:1, shield:0}); return 1'); await flip2(od[0], od[1], 1900); r = await H('return g'); ok('(the saved battle of part D is played out first)', r.st == 'over' && !r.skip, [r.st, r.skip]); }
 const tix1 = await tix(p), live1 = await live(p);
 await p.keyboard.press('n'); await p.waitForTimeout(400); r = await H('return g'); ok('N starts the Moon Trail', r.st == 'play' && r.moon && !r.dawn && r.leaveT == 0, [r.st, r.moon]);
 if (shot) { await p.waitForTimeout(1900); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g'); ok('G once only asks', r.st == 'play' && r.leaveT > 2 && !r.left, [r.st, r.leaveT]);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.waitForTimeout(3100); r = await H('return g'); ok('after 3 s it is forgotten', r.st == 'play' && r.leaveT == 0);
 await p.keyboard.press('G'); await p.waitForTimeout(120); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g');
 ok('G twice leaves the trail: TRAIL LEFT, no finish counted, no medal, nothing paid', r.st == 'over' && r.left && !r.mDone && r.medGot == 0 && r.rec.mw == 1 && r.rec.mmd === undefined && r.rec.mb == 1234 && r.newMd == '' && (await tix(p)) == tix1 && (await live(p)) == live1, [r.st, r.left, r.rec, await tix(p), tix1]);
 await p.keyboard.press(' '); await p.waitForTimeout(150); ok('an impatient Space does not skip the end screen', (await H('return g.st')) == 'over');
 if (shot) { await p.waitForTimeout(700); await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)}); } else await p.waitForTimeout(700);
 await p.keyboard.press('d'); await p.waitForTimeout(400); r = await H('return g'); ok('D starts the Dawn Trail from the end screen; the flag is cleared', r.st == 'play' && r.moon && r.dawn && !r.left && r.leaveT == 0, [r.st, r.dawn, r.left]);
 await p.mouse.click(...at(B, r.LV.x + r.LV.w/2, r.LV.y + r.LV.h/2)); await p.waitForTimeout(150); r = await H('return g'); const cardsUp = r.deck.filter(d => d.up).length; ok('a click on the pill only asks and turns no card', r.st == 'play' && r.leaveT > 2 && r.open == 0 && cardsUp == 0, [r.st, r.leaveT, r.open]);
 await p.mouse.click(...at(B, r.LV.x + r.LV.w/2, r.LV.y + r.LV.h/2)); await p.waitForTimeout(200); r = await H('return g'); ok('the second click leaves the Dawn Trail, nothing counted', r.st == 'over' && r.left && r.dawn && (r.rec.dw || 0) == 0 && (await tix(p)) == tix1, [r.st, r.left, r.rec]);
 // a trail finished after an armed leave still counts; leaving while the next rival is on its way is refused
 await p.waitForTimeout(900); await p.keyboard.press('n'); await p.waitForTimeout(400); await H('h.set({peekT:0, lock:0, stage:3, misses:1, myHp:9, shield:0}); return 1'); r = await H('return g'); { const pr = pair(r, 'Firefly'); await H('h.set({foeHp:.5}); return 1'); await H(`h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(600); const lv = await H('h.leave(); h.leave(); return h.gp().st'); await p.waitForTimeout(1300); r = await H('return g'); const all = [r.ban].concat(r.banQ);
   ok('leave is refused once the last rival is beaten; the trail finishes with gold and GOLD MEDAL: MOON WALKER', lv == 'play' && r.st == 'over' && r.mDone && !r.left && r.medGot == 3 && r.rec.mmd == 3 && r.md[4] == 3 && r.rec.mw == 2 && /Gold medal: Moon Walker/.test(r.newMd) && r.look == 'crown', [lv, r.st, r.mDone, r.medGot, r.rec, r.newMd, all, r.look]);
   if (shot) { await p.waitForTimeout(600); await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)}); } }
 ok('no page errors', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- F: the phone, with a record file that cannot be read ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await q.evaluate(() => localStorage.setItem('wl-cards-rec', '{broken')); await q.reload(); await q.waitForTimeout(5000); await open(q, a2); await resume(q); await q.waitForTimeout(500); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: an unreadable record file gives no medals and is not touched', r2.recBad && r2.mpts == 0 && r2.touch && (await raw(q)) === '{broken' && B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, [r2.recBad, r2.mpts, B2]);
  await H2('h.help(3); return 1'); await q.waitForTimeout(300); let c2 = await card(q);
  ok('phone: the Medals page fits the width, says the records could not be read, four tabs on one line, Got it on screen', c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && c2.bad && c2.tabs == 4 && c2.tabRow && c2.rowsIn && c2.pts == '0', c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
  await q.evaluate(() => document.querySelector('[data-gp=cb-tab0]').click()); await q.waitForTimeout(250); c2 = await card(q); ok('phone: How to play with eight card backs on one line', c2 && c2.skRow && c2.sks.split(',').length == 8 && c2.l >= -1 && c2.r <= c2.iw + 1, c2 && [c2.sks, c2.skRow]);
  await q.evaluate(() => document.querySelector('[data-gp=cb-tab1]').click()); await q.waitForTimeout(250); c2 = await card(q); ok('phone: the trail page says tapped twice', c2 && /Leave trail at the top left, tapped twice, ends a trail early\./.test(c2.txt), c2 && c2.txt.slice(0, 80));
  await q.evaluate(() => document.querySelector('[data-gp=cb-ok]').click()); await q.waitForTimeout(200);
  await H2('h.set({rec:{bst:3}}); return 1'); await q.touchscreen.tap(...at(B2, r2.MB.x + 80, r2.MB.y + 19)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: a tap on Moon Trail starts it', r2.st == 'play' && r2.moon, [r2.st, r2.moon]);
  await q.waitForTimeout(1900); if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
  await q.touchscreen.tap(...at(B2, r2.LV.x + 46, r2.LV.y + 12)); await q.waitForTimeout(200); r2 = await H2('return g'); const a1 = r2.leaveT > 2 && r2.st == 'play';
  await q.touchscreen.tap(...at(B2, r2.LV.x + 46, r2.LV.y + 12)); await q.waitForTimeout(250); r2 = await H2('return g'); ok('phone: two taps on Leave trail leave it; the unreadable file is still untouched', a1 && r2.st == 'over' && r2.left && (await raw(q)) === '{broken', [a1, r2.st, r2.left, await raw(q)]);
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
