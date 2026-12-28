// Games Polish, lap 2: Critter Cards (41n). The Moon Trail (lock, first look, Firefly, the four twists, own score, no tickets, the Moon card back),
// critters fly at the rival, pairs in a row, a waiting save is handed back, a save that fails the check, the old battle unchanged, the phone.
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
 const DM = {Fox:2,Bear:3,Owl:2,Wolf:3,Deer:2,Eagle:3,Frog:1,Hedgehog:1,Dragon:5,Unicorn:2,Firefly:1};
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect(), ms = c.querySelector('[data-gp=cb-mstart]'), nt = c.querySelector('[data-gp=cb-mnote]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.bottom <= innerHeight + 1 && o.top >= 0, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), mfoe:[...c.querySelectorAll('[data-mfoe]')].map(e => e.dataset.mfoe).join(''), mrec:[...c.querySelectorAll('[data-mrec]')].map(e => e.textContent).join(), start:ms ? ms.dataset.open : null, note:nt ? nt.textContent : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cb-card]'));
 const live = q => q.evaluate(`(${app}.state.liveScore||0)`), tix = q => q.evaluate(`${app}.P.tickets`);
 { const src = fs.readFileSync(__dirname + '/../games-more3.js', 'utf8'), a = src.indexOf("A.register('cardbattle'"), blk = src.slice(a, src.indexOf('\n}});', a)); ok('no emoji in the game code', a > 0 && blk.length > 5000 && !/\p{Extended_Pictographic}/u.test(blk));
   const sh = fs.readFileSync(__dirname + '/../Wilderland Arcade.dc.html', 'utf8'), m = sh.match(/\n  cardbattle: "(<rect[^\n]*)",\n/); ok('the floor thumbnail is drawn (no emoji, no text)', m && !/\\u|<text|\p{Extended_Pictographic}/u.test(m[1]) && /circle/.test(m[1]), m && m[1].slice(0, 80)); }
 await open(p, app);
 let B = await box(p), r = await H('return g'); const tix0 = await tix(p);
 ok('opens on the start screen: battle mode, trail locked, nothing kept', r.st == 'ready' && !r.moon && !r.moonOpen && !r.keep && !r.bad && !r.skip, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 ok('the trail cannot start while it is locked', (await H('return h.moon()')) === false && (await H('return g.st')) == 'ready');
 await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(250);
 let c = await card(p); if (c) console.log('   card', c.mfoe, c.mrec, c.start, c.note, c.sh, c.ch);
 ok('locked: the Moon Trail button opens its page, which says how to open it', c && /Moon Trail/.test(c.txt) && c.start == '0' && /Reach stage 3/.test(c.note) && c.mfoe == '0000' && !c.emoji && /earn no tickets/.test(c.txt) && /Firefly/.test(c.txt), c);
 ok('the Moon Trail page fits without scrolling', c && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=cb-mstart]', {force:true}); ok('the locked Start button does nothing', (await H('return g.st')) == 'ready' && await hasCard(p));
 await p.click('[data-gp=cb-tab0]'); await p.waitForTimeout(150); c = await card(p);
 ok('the How to play tab: the old page with five card backs, still fits', c && /Remember where they were/.test(c.txt) && c.sks == 'plain1,leaf0,pine0,star0,moon0,sun0,crown0,ribbon0' && c.sh <= c.ch + 1 && c.okVis, c && [c.sks, c.sh, c.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready' && !!(await p.evaluate(() => !!window.Arcade._dbg.cards)));
 // unlock (best stage 3) and start from the canvas button
 await H('h.set({rec:{bst:3}}); return 1'); r = await H('return g'); ok('reaching stage 3 opens the trail', r.moonOpen, r.rec);
 await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(350); r = await H('return g');
 ok('the trail starts: Trickster Squirrel, 8 cards with one Firefly pair, shown face up', r.st == 'play' && r.moon && r.foe == 'Trickster Squirrel' && r.foeHp == 12 && r.twist == 'swap' && r.deck.length == 8 && r.deck.filter(c => c.n == 'Firefly').length == 2 && r.peekT > 1 && r.flips.every(f => f == 1) && r.deck.every(c => !c.up), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...cc(B, r, 0)); await p.keyboard.press(' '); r = await H('return g'); ok('no card can be turned during the first look', r.open == 0 && r.deck.every(c => !c.up), r);
 await p.waitForTimeout(2100); r = await H('return g'); ok('then the cards turn over', r.peekT == 0 && r.flips.every(f => f == 0), r);
 ok('a trail is not saved', (await H('return h.snap()')) === null);
 // a pair: flyers, own score, nothing reaches the arcade score
 let pr = pair(r, 'Firefly'), d = DM[r.deck[pr[0]].n]; await p.mouse.click(...cc(B, r, pr[0])); await p.mouse.click(...cc(B, r, pr[1])); r = await H('return g');
 ok('a pair sends both critters flying at the rival', r.pend == 'match' && r.flyers == 2, r);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(400); r = await H('return g');
 ok('the pair lands: trail points, the arcade score stays at 0', r.pairs == 1 && r.foeHp == 12 - d && r.score == d*30 && r.streak == 1 && (await live(p)) == 0, [r.foeHp, r.score, await live(p)]);
 await p.waitForTimeout(500);
 // a miss: the Squirrel swaps two cards
 await H('h.set({shield:0, myHp:12}); return 1'); r = await H('return g'); const before = r.deck.map(c => c.n); let od = odd(r);
 await H(`h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(800); r = await H('return g');
 { const now = r.deck.map(c => c.n), diff = now.map((n, i) => n != before[i] ? i : -1).filter(i => i >= 0);
   ok('a miss: hit for 2, the Squirrel swaps two different cards and they are ringed', r.misses == 1 && r.myHp == 10 && r.streak == 0 && r.swT > 0 && diff.length == 2 && diff.includes(r.swA) && diff.includes(r.swB) && now[diff[0]] == before[diff[1]] && now.slice().sort().join() == before.slice().sort().join(), [r.swA, r.swB, before, now]); }
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(600);
 // the Firefly pair shows the cards again
 r = await H('return g'); { const ff = r.deck.map((c, i) => c.n == 'Firefly' ? i : -1).filter(i => i >= 0), hp0 = r.foeHp; await H(`h.set({foeHp:9}); h.flip(${ff[0]}); h.flip(${ff[1]}); return 1`); await p.waitForTimeout(650); r = await H('return g');
   ok('a pair of Fireflies: attack 1 and the cards that are left show again', r.foeHp == 8 && r.peekT > .8 && r.deck[ff[0]].gone, r); await p.waitForTimeout(250); r = await H('return g'); ok('they are face up, the found pairs stay away', r.deck.every((c, i) => c.gone || r.flips[i] == 1), r.flips);
   if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); await p.waitForTimeout(1400); }
 // three pairs in a row
 { r = await H('return g'); await H('h.set({foeHp:12}); return 1'); let n = 0; for (let i = 0; i < 2; i++) { r = await H('return g'); pr = pair(r); if (!pr) break; await H(`h.set({foeHp:12, peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(700); n++; } r = await H('return g'); ok('pairs in a row are counted and called out', r.streak == 3 && r.pops.some(s => /3 in a row/.test(s)), r); await p.waitForTimeout(2200); }
 // beat the Squirrel: the Iron Tortoise has armour
 r = await H('return g'); pr = pair(r); await H(`h.set({foeHp:.5, peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(1500); r = await H('return g');
 ok('rival 2: Iron Tortoise, fresh cards shown again, the classic records are not touched', r.stage == 1 && r.foe == 'Iron Tortoise' && r.foeHp == 16 && r.beat == 1 && r.peekT > 0 && !r.rec.f && r.rec.bst == 3 && !r.rec.bs && r.rec.mm == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 pr = pair(r); d = DM[r.deck[pr[0]].n]; await H(`h.set({peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(700); r = await H('return g');
 ok('armour: the attack does 1 less, never under 1', r.foeHp == 16 - Math.max(1, d - 1), [d, r.foeHp]);
 // Hungry Badger heals after a miss
 pr = pair(r); await H(`h.set({foeHp:.5, peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(1500); r = await H('return g');
 ok('rival 3: Hungry Badger', r.stage == 2 && r.foe == 'Hungry Badger' && r.foeHp == 20, r); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 od = odd(r); const dk = r.deck.map(c => c.n).join(); await H(`h.set({foeHp:10, peekT:0, lock:0, shield:0, myHp:12}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(800); r = await H('return g');
 ok('a miss: the Badger hits for 3 and heals 2, no swap', r.foeHp == 12 && r.myHp == 9 && r.pops.includes('+2') && r.deck.map(c => c.n).join() == dk, r);
 await H('h.set({foeHp:19.5, shield:0}); return 1'); od = odd(r); await p.waitForTimeout(500); await H(`h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(800); r = await H('return g'); ok('it never heals past its full health', r.foeHp == 20, r.foeHp);
 // Moon Owl
 await p.waitForTimeout(400); pr = pair(r); await H(`h.set({foeHp:.5}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(1500); r = await H('return g');
 ok('rival 4: Moon Owl', r.stage == 3 && r.foe == 'Moon Owl' && r.foeHp == 24 && r.twist == 'both', r); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 { const b4 = r.deck.map(c => c.n).join(); od = odd(r); await H(`h.set({foeHp:10, peekT:0, lock:0, shield:1}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(800); r = await H('return g');
   ok('a blocked miss: the Owl still swaps two cards and heals 1', r.foeHp == 11 && r.shield == 0 && r.deck.map(c => c.n).join() != b4 && r.swT > 0, r); }
 // finish the trail
 await p.waitForTimeout(500); r = await H('return g'); pr = pair(r, 'Frog'); if (r.deck[pr[0]].n == 'Unicorn') pr = pair(r, 'Unicorn') || pr; d = DM[r.deck[pr[0]].n]; const heals = {Frog:2, Unicorn:3}[r.deck[pr[0]].n] || 0; const sc0 = r.score;
 await H(`h.set({foeHp:.5, myHp:7, peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(700); r = await H('return g'); ok('the last rival falls', r.won && r.beat == 4 && r.st == 'play', r);
 await p.waitForTimeout(900); r = await H('return g');
 ok('TRAIL DONE: 50 a health point, records, the Moon card back is earned and put on', r.st == 'over' && r.mDone && r.score == sc0 + d*30 + 1200 + 50*(7 + heals) && r.rec.mw == 1 && r.rec.mn == 4 && r.rec.mb == r.score && r.rec.mm == 4 && r.look == 'moon' && r.newSk == 'Moon', [r.score, sc0, d, heals, r.rec]);
 ok('no tickets, no arcade score, no battle counted, classic records untouched', (await tix(p)) == tix0 && (await live(p)) == 0 && !r.rec.g && !r.rec.bs && r.rec.bst == 3 && !r.rec.f, [await tix(p), tix0, await live(p), r.rec]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 // the pages after a finished trail
 await H('h.help(1); return 1'); await p.waitForTimeout(200); c = await card(p); if (c) console.log('   card', c.mfoe, c.mrec, c.start, c.note, c.sh, c.ch);
 ok('the Moon Trail page shows the four rivals, their twists and the records, and fits', c && c.mfoe == '1111' && /Swaps two cards after every miss/.test(c.txt) && /Heals 2 after every miss/.test(c.txt) && /4 of 4/.test(c.mrec) && c.start == '1' && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-gp=cb-tab0]'); await p.waitForTimeout(150); c = await card(p); ok('the Moon card back is open on the first page, which still fits', c && c.sks == 'plain1,leaf1,pine0,star0,moon1,sun0,crown0,ribbon0' && c.sh <= c.ch + 1 && c.okVis, c && [c.sks, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.click('[data-sk=leaf]'); await p.waitForTimeout(150); ok('another card back can still be picked', (await H('return g.look')) == 'leaf'); await p.click('[data-sk=moon]'); await p.waitForTimeout(150);
 await p.click('[data-gp=cb-tab1]'); await p.waitForTimeout(150); await p.click('[data-gp=cb-mstart]'); await p.waitForTimeout(300); r = await H('return g');
 ok('Start the Moon Trail on the page starts it again from rival 1', r.st == 'play' && r.moon && r.stage == 0 && r.score == 0 && r.beat == 0 && !r.helpOpen && r.look == 'moon', r);
 if (shot) { await p.waitForTimeout(2000); await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)}); }
 // lose on the trail: no quiz, the end screen, then a classic battle plays as before
 od = odd(r); await H(`h.set({myHp:1, shield:0, peekT:0, lock:0}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(900); r = await H('return g');
 ok('no health left on the trail: TRAIL OVER, nothing lowered', r.st == 'over' && r.moon && !r.mDone && !r.quiz && r.rec.mw == 1 && r.rec.mn == 4 && r.rec.mb > 1000 && !r.rec.g, r);
 await p.keyboard.press(' '); r = await H('return g'); ok('the end screen cannot be skipped at once', r.st == 'over', r); await p.waitForTimeout(900);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('Space starts a classic battle: Sneaky Raccoon, no Firefly, no first look', r.st == 'play' && !r.moon && r.foe == 'Sneaky Raccoon' && r.foeHp == 10 && r.peekT == 0 && r.deck.length == 8 && !r.deck.some(c => c.n == 'Firefly') && r.flips.every(f => f == 0) && r.score == 0, r);
 pr = pair(r); d = DM[r.deck[pr[0]].n]; await p.mouse.click(...cc(B, r, pr[0])); await p.mouse.click(...cc(B, r, pr[1])); await p.waitForTimeout(700); r = await H('return g');
 ok('a classic pair scores as before and reaches the arcade score', r.score == d*30 && r.foeHp == 10 - d && (await live(p)) == d*30, [r.score, await live(p)]);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); pr = pair(r); await H(`h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); r = await H('return g'); ok('Animations off: no flying critters', r.flyers == 0 && r.pend == 'match', r); await p.waitForTimeout(700); await p.evaluate(() => { window.Arcade.lowFx = false; });
 r = await H('return g'); const mid = {stage:r.stage, score:r.score, myHp:r.myHp, foeHp:r.foeHp, deck:r.deck.map(c => c.n + (c.gone ? 'x' : '')).join()};
 // reload: the save waits, is handed back as it is, and blocks the trail
 await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(5000);
 const saved = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['cardbattle'])`);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved battle waits with the Moon card back', r.st == 'ready' && r.skip && r.keep && r.score == mid.score && r.foeHp == mid.foeHp && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck && r.look == 'moon' && r.rec.mw == 1, [r, mid]);
 if (shot) await p.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)});
 ok('while it waits the save is handed back unchanged', JSON.stringify(await H('return h.snap()')) == saved, saved && saved.slice(0, 120));
 await p.evaluate(`${app}.saveGame()`); ok('the arcade keeps it when it saves on the start screen (it used to be dropped)', (await p.evaluate(`JSON.stringify((${app}.P.saves||{})['cardbattle'])`)) == saved);
 await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the trail does not start over a waiting battle; its page says why', r.st == 'ready' && !r.moon && r.skip && c && c.start == '0' && /saved battle waiting/.test(c.note), [r.st, c]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // close without continuing, open again: still there
 await p.evaluate(`${app}.unmountGame(true)`); await p.waitForTimeout(300); ok('closing the game there keeps the save', (await p.evaluate(`JSON.stringify((${app}.P.saves||{})['cardbattle'])`)) == saved);
 await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space goes on with the saved battle', r.st == 'play' && !r.moon && !r.keep && r.score == mid.score && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck, r);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a save that fails the check is not used and not written over ----
 { const bad = {v:1, stage:2, foeHp:9, myHp:7, myMax:12, shield:0, score:900, deck:'oops'};
  const {b:b3, p:q, errs:e3, app:a3} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{cardbattle:bad}}}); const H3 = mk(q);
  await open(q, a3); await resume(q); await q.waitForTimeout(800); let r3 = await H3('return g');
  ok('a save that fails the check: the plain start screen', r3.st == 'ready' && r3.bad && !r3.skip && !r3.keep, r3);
  ok('it is handed back as it was', JSON.stringify(await H3('return h.snap()')) == JSON.stringify(bad));
  await q.evaluate(`${a3}.saveGame()`); ok('and the arcade still holds it', (await q.evaluate(`JSON.stringify((${a3}.P.saves||{})['cardbattle'])`)) == JSON.stringify(bad));
  await q.keyboard.press(' '); await q.waitForTimeout(300); r3 = await H3('return g'); ok('a new battle starts normally', r3.st == 'play' && r3.stage == 0 && !r3.bad && r3.deck.length == 8, r3);
  ok('no page errors (bad save)', !e3.filter(e => !/Failed to load/.test(e)).length, e3.slice(0, 4)); await b3.close(); }
 // ---- a save made while the Learning question was up (health 0) loads with 1 health ----
 { const old = {v:1, stage:1, foeHp:6, myHp:0, myMax:12, shield:0, score:500, pairs:3, misses:6, beat:1, deck:['Fox','Bear','Fox','Frog','Bear','Frog','Owl','Owl'].map(n => ({n, dmg:DM[n], up:false, gone:false}))};
  const {b:b4, p:q, errs:e4, app:a4} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{cardbattle:old}}}); const H4 = mk(q);
  await open(q, a4); await resume(q); await q.waitForTimeout(800); let r4 = await H4('return g');
  ok('a save with no health left loads and waits', r4.st == 'ready' && r4.skip && r4.keep && r4.stage == 1 && r4.score == 500 && r4.foe == 'Grumpy Boar', r4);
  await q.keyboard.press(' '); await q.waitForTimeout(250); r4 = await H4('return g'); ok('it goes on with 1 health instead of none', r4.st == 'play' && r4.myHp == 1 && r4.score == 500 && r4.beat == 1, r4);
  ok('no page errors (old save)', !e4.filter(e => !/Failed to load/.test(e)).length, e4.slice(0, 4)); await b4.close(); }
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  await q.touchscreen.tap(...at(B2, r2.MB.x + r2.MB.w/2, r2.MB.y + r2.MB.h/2)); await q.waitForTimeout(300); let c2 = await card(q);
  ok('phone: the locked Moon Trail button opens its page, it fits the width, the button is on screen', c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && c2.start == '0', c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
  await q.evaluate(() => document.querySelector('[data-gp=cb-ok]').click()); await H2('h.set({rec:{bst:3}}); return 1'); await q.waitForTimeout(200);
  await q.touchscreen.tap(...at(B2, r2.MB.x + r2.MB.w/2, r2.MB.y + r2.MB.h/2)); await q.waitForTimeout(400); r2 = await H2('return g');
  ok('phone: a tap on Moon Trail starts it and turns no card', r2.st == 'play' && r2.moon && r2.open == 0 && r2.peekT > 0, r2);
  await q.waitForTimeout(2000); r2 = await H2('return g'); const pp = pair(r2, 'Firefly'); await q.touchscreen.tap(...cc(B2, r2, pp[0])); await q.touchscreen.tap(...cc(B2, r2, pp[1])); await q.waitForTimeout(750); r2 = await H2('return g');
  ok('phone: two taps find a pair on the trail', r2.pairs == 1 && r2.deck[pp[0]].gone && r2.score > 0, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
