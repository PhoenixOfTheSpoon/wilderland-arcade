// Games Polish, lap 6: Critter Cards (49r). A trail in progress is kept on this device (`wl-cards-trail`, one place per trail) and goes on after a reload:
// the Continue buttons, the bookmark and the line on the start screen, the card's trail pages, no second look, a finished / left / lost trail empties its place,
// an unreadable file is never written over, a broken place is never used, the classic battle and its save as before, the phone.
// Two table cloths for medal points (Meadow cloth 9, Picnic cloth 12) picked on the Medals page; `tb` is the only new record field.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cards, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent) && !q.closest('[data-gp=cb-card]')); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('cardbattle')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cb-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const pairOf = r => { const m = {}; let out = null; r.deck.forEach((c, i) => { if (c.gone) return; if (m[c.n] != null && !out) out = [m[c.n], i]; else if (m[c.n] == null) m[c.n] = i; }); return out; };
 const odd = r => { const live = r.deck.map((c, i) => ({...c, i})).filter(c => !c.gone); for (const a of live) for (const z of live) if (a.n != z.n) return [a.i, z.i]; return null; };
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, sb = c.querySelector('[data-gp=cb-mstart]'), nt = c.querySelector('[data-gp=cb-mnote]'), o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= innerHeight + 1 && o.top >= 0, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), sb:sb ? sb.textContent : '', wait:sb ? sb.dataset.wait : '', open:sb ? sb.dataset.open : '', note:nt ? nt.textContent : ''}; });
 const live = q => q.evaluate(`(${app}.state.liveScore||0)`), tix = q => q.evaluate(`${app}.P.tickets`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-cards-rec')), traw = q => q.evaluate(() => localStorage.getItem('wl-cards-trail')), tjs = async q => JSON.parse((await traw(q)) || 'null');
 const flip2 = async (i, j, ms, HH) => { await (HH || H)(`h.set({peekT:0, lock:0}); h.flip(${i}); h.flip(${j}); return 1`); await p.waitForTimeout(ms || 900); return (HH || H)('return g'); };
 const reload = async (q, a) => { await q.reload(); await q.waitForTimeout(5000); await open(q, a); await resume(q); await q.waitForTimeout(500); return box(q); };
 { const src = fs.readFileSync(__dirname + '/../games-more3.js', 'utf8'), a = src.indexOf("A.register('cardbattle'"), blk = src.slice(a, src.indexOf('\n}});', a)); ok('no emoji in the game code', a > 0 && blk.length > 5000 && !/\p{Extended_Pictographic}/u.test(blk)); }
 // ---- A: an old record file, no trail file ----
 const OLD = JSON.stringify({bs:4200, bst:5, f:12, p:60, g:9, mw:1, mb:1234, mn:4, mm:4, sk:'moon'});
 await p.evaluate(s => localStorage.setItem('wl-cards-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c, t, tix0 = await tix(p);
 ok('old records load unchanged, no trail waits, nothing is written', r.st == 'ready' && r.tb == 'planks' && r.mpts == 7 && r.TB.map(e => e.k + e.need + (e.open ? 1 : 0)).join() == 'planks01,meadow90,picnic120' && r.ts.m === null && r.ts.d === null && !r.ts.bad && r.ts.line == '' && (await raw(p)) === OLD && (await traw(p)) === null, [r.ts, await raw(p), await traw(p)]);
 await p.keyboard.press('n'); await p.waitForTimeout(400); r = await H('return g'); t = await tjs(p);
 ok('N starts a fresh Moon Trail and its place is written', r.st == 'play' && r.moon && !r.dawn && r.stage == 0 && r.peekT > 0 && t && t.m && t.m.v == 1 && t.m.stage == 0 && t.m.deck.length == r.deck.length && t.m.deck.every(x => !x.gone) && t.m.misses == 0 && t.d === undefined && !/TRAIL CONTINUES/.test(r.ban + r.banQ.join()), [r.st, t]);
 { const pr = pairOf(r); r = await flip2(pr[0], pr[1]); t = await tjs(p); ok('a pair is in the place at once', r.pairs == 1 && t.m.pairs == 1 && t.m.deck.filter(x => x.gone).length == 2 && Math.abs(t.m.foeHp - r.foeHp) < 1e-9 && t.m.score == r.score, [r.pairs, t.m]); }
 { const od = odd(r); r = await flip2(od[0], od[1]); t = await tjs(p); ok('a miss is in the place at once (misses, health, the swapped order)', r.misses == 1 && t.m.misses == 1 && t.m.myHp == r.myHp && r.myHp < r.myMax && t.m.deck.map(x => x.n).join() == r.deck.map(x => x.n).join(), [r.misses, r.myHp, t.m]); }
 const before = r, tBefore = await traw(p);
 // ---- B: reload: the trail waits ----
 B = await reload(p, app); r = await H('return g');
 ok('after a reload the start screen says which rival waits; nothing changed in the place', r.st == 'ready' && !r.moon && r.ts.m && r.ts.m.stage == 0 && r.ts.line == 'Moon Trail waits at rival 1 of 4' && (await traw(p)) === tBefore && (await H('return h.snap()')) === null, [r.st, r.ts, await traw(p)]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await H('h.help(1); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Moon Trail page: Continue button, the waiting note, the new Leaving line, it fits', c && c.sb == 'Continue the Moon Trail' && c.wait == '1' && c.open == '1' && c.note == 'Your trail waits at rival 1 of 4, with 1 miss so far.' && /A trail you just close waits for you on this device\./.test(c.txt) && !/not saved/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.help(2); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Dawn Trail page still says Start (nothing waits there) and fits', c && c.sb == 'Start the Dawn Trail' && c.wait == '' && c.sh <= c.ch + 1 && c.okVis, c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.mouse.click(...at(B, r.MB.x + 80, r.MB.y + 19)); await p.waitForTimeout(350); r = await H('return g');
 ok('a click on Continue goes on: same rival, health, points, misses, cards in the same places, all face down, no second look', r.st == 'play' && r.moon && !r.dawn && r.stage == 0 && r.foe == before.foe && Math.abs(r.foeHp - before.foeHp) < 1e-9 && r.myHp == before.myHp && r.myMax == before.myMax && r.score == before.score && r.pairs == 1 && r.misses == 1 && r.peekT == 0 && r.deck.map(x => x.n + (x.gone ? 1 : 0)).join() == before.deck.map(x => x.n + (x.gone ? 1 : 0)).join() && r.deck.every(x => !x.up) && !r.deck[r.cur].gone && /TRAIL CONTINUES/.test(r.ban + r.banQ.join()), [r, before.deck]);
 ok('a trail still pays and scores nothing', (await live(p)) == 0 && (await tix(p)) == tix0, [await live(p), await tix(p), tix0]);
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 // beat the rival: the place holds the next rival fresh while it is on its way
 { await H('h.set({foeHp:0.5}); return 1'); const pr = pairOf(r); await H(`h.set({peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(600); r = await H('return g'); t = await tjs(p);
   ok('a beaten rival: the place holds rival 2 fresh with no cards', r.won && t.m.stage == 1 && t.m.deck.length == 0 && t.m.foeHp == 16 && t.m.beat == 1, [r.won, t.m]);
   await p.waitForTimeout(1000); r = await H('return g'); t = await tjs(p); ok('rival 2 arrives and its fresh cards are in the place', !r.won && r.stage == 1 && r.foe == 'Iron Tortoise' && t.m.deck.length == r.deck.length && t.m.deck.every(x => !x.gone), [r.stage, t.m]); }
 // ---- C: a place with no cards deals fresh (with its first look); the Dawn Trail has its own place ----
 await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-cards-trail')); o.m.deck = []; localStorage.setItem('wl-cards-trail', JSON.stringify(o)); });
 B = await reload(p, app); await p.keyboard.press('n'); await p.waitForTimeout(350); r = await H('return g');
 ok('a place with no cards: N continues at rival 2 with fresh cards and their first look', r.st == 'play' && r.stage == 1 && r.foe == 'Iron Tortoise' && r.foeHp == 16 && r.beat == 1 && r.deck.length >= 6 && r.peekT > 0 && r.misses == 1, [r.stage, r.foe, r.peekT, r.deck.length]);
 B = await reload(p, app); await p.keyboard.press('d'); await p.waitForTimeout(350); r = await H('return g'); t = await tjs(p);
 ok('D starts a fresh Dawn Trail while the Moon Trail waits; both places are kept', r.st == 'play' && r.dawn && r.stage == 0 && r.misses == 0 && t.m && t.m.stage == 1 && t.d && t.d.stage == 0, [r.st, r.dawn, t]);
 B = await reload(p, app); r = await H('return g');
 ok('both trails wait: one line names both', r.ts.line == 'Moon Trail waits at rival 2 of 4 \u00b7 Dawn Trail waits at rival 1 of 4' && r.ts.m && r.ts.d, r.ts.line);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('d'); await p.waitForTimeout(350); await H('h.leave(); return 1'); await p.waitForTimeout(100); await H('h.leave(); return 1'); await p.waitForTimeout(300); r = await H('return g'); t = await tjs(p);
 ok('Leave trail empties the Dawn place and keeps the Moon place', r.st == 'over' && r.left && t.d === undefined && t.m && t.m.stage == 1 && r.ts.line == 'Moon Trail waits at rival 2 of 4', [r.st, r.left, t]);
 // ---- D: finishing and losing empty the place ----
 await p.waitForTimeout(900); await p.keyboard.press('n'); await p.waitForTimeout(350); r = await H('return g');
 ok('N from the end screen continues the Moon Trail', r.st == 'play' && r.moon && !r.dawn && r.stage == 1 && r.misses == 1, [r.st, r.stage, r.misses]);
 { await H('h.set({stage:3, foeHp:0.5}); return 1'); const pr = pairOf(r); await H(`h.set({peekT:0, lock:0}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(600); t = await tjs(p); const mid = t.m && t.m.stage; await p.waitForTimeout(1200); r = await H('return g'); t = await tjs(p); const rec = JSON.parse(await raw(p));
   ok('the last rival beaten: the place is not moved past the end, then TRAIL DONE empties it; the finish and the gold medal count', mid == 1 && r.st == 'over' && r.mDone && t.m === undefined && rec.mw == 2 && rec.mmd == 3 && r.medGot == 3 && r.ts.line == '', [mid, r.st, r.mDone, t, rec]);
   ok('that gold medal makes 9 medal points: the Meadow cloth is earned, put on and called out', r.mpts == 9 && rec.tb == 'meadow' && r.tb == 'meadow' && /NEW TABLE: MEADOW CLOTH/.test(r.ban + r.banQ.join()), [r.mpts, rec.tb, r.ban, r.banQ]); }
 await p.waitForTimeout(900); await p.keyboard.press('n'); await p.waitForTimeout(350); r = await H('return g'); ok('N then starts a fresh trail', r.st == 'play' && r.stage == 0 && r.misses == 0 && r.pairs == 0 && r.peekT > 0, [r.stage, r.misses]);
 { await H('h.set({myHp:1, shield:0}); return 1'); const od = odd(r); r = await flip2(od[0], od[1], 1000); t = await tjs(p); ok('a lost trail empties its place', r.st == 'over' && !r.mDone && !r.left && t.m === undefined, [r.st, t]); }
 // ---- E: a broken place is never used; an unreadable file is never written over ----
 await p.evaluate(() => localStorage.setItem('wl-cards-trail', JSON.stringify({m:{v:1, deck:[{n:'Fox'}, {n:'Bear'}], stage:1, foeHp:5, myHp:5, myMax:12, score:10, pairs:0, misses:0, beat:1}, d:{v:1, deck:[], stage:9, foeHp:5, myHp:5, myMax:12, score:10, pairs:0, misses:0, beat:1}})));
 B = await reload(p, app); r = await H('return g'); ok('places that fail the check (cards that cannot pair, a rival that does not exist) are not offered', r.ts.m === null && r.ts.d === null && r.ts.line == '' && !r.ts.bad, r.ts);
 await p.evaluate(() => localStorage.setItem('wl-cards-trail', '{broken'));
 B = await reload(p, app); r = await H('return g'); await p.keyboard.press('n'); await p.waitForTimeout(350); { const r2 = await H('return g'); const pr = pairOf(r2); await flip2(pr[0], pr[1]); }
 ok('an unreadable trail file: the trail plays, the file is left as it was', r.ts.bad && (await H('return g.st')) == 'play' && (await H('return g.pairs')) == 1 && (await traw(p)) === '{broken', [r.ts, await traw(p)]);
 await H('h.leave(); return 1'); await p.waitForTimeout(100); await H('h.leave(); return 1'); await p.waitForTimeout(1100); ok('leaving it leaves the file alone too', (await traw(p)) === '{broken');
 // ---- T: the table cloths on the Medals page ----
 await p.evaluate(() => localStorage.removeItem('wl-cards-trail')); B = await reload(p, app);
 const tcard = () => p.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, row = c.querySelector('[data-gp=cb-cloths]'), bs = [...c.querySelectorAll('[data-tb]')], o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect(), rr = k.getBoundingClientRect(), a = document.activeElement;
   return {has:!!row, bs:bs.map(e => e.dataset.tb + e.dataset.open + ':' + e.textContent).join(), fit:bs.every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= rr.right), sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= innerHeight + 1, foc:a && a.dataset ? (a.dataset.tb || a.dataset.gp || '') : '', emoji:/\p{Extended_Pictographic}/u.test(k.textContent)}; });
 await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await tcard(); r = await H('return g');
 ok('Medals page: Your table with three looks (Meadow cloth open and on, Picnic cloth shut at 12 points), the page fits', c && c.has && c.bs == 'planks1:Planks,meadow1:Meadow cloth,picnic0:12 points' && c.fit && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji && r.tb == 'meadow', [c, r.tb]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-tb=picnic]').click()); await p.waitForTimeout(150); ok('the shut Picnic cloth is dead to a click', (await H('return g.tb')) == 'meadow' && JSON.parse(await raw(p)).tb == 'meadow');
 await p.evaluate(() => document.querySelector('[data-tb=planks]').click()); await p.waitForTimeout(200); c = await tcard(); ok('a click on Planks puts the planks back and keeps the page open', (await H('return g.tb')) == 'planks' && JSON.parse(await raw(p)).tb == 'planks' && c && c.has && (await H('return g.helpPage')) == 3, [await H('return g.tb'), c]);
 { const seq = []; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); seq.push((await tcard()).foc); } ok('Tab walks the tabs, the two open tables and Got it', seq.join() == 'cb-tab0,cb-tab1,cb-tab2,cb-tab3,planks,meadow,cb-ok,cb-tab0', seq); }
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await tcard(); ok('Enter on Meadow cloth picks it and the focus stays on it', (await H('return g.tb')) == 'meadow' && c && c.foc == 'meadow', [await H('return g.tb'), c && c.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- F: the classic battle and its save are as before ----
 await H('h.set({rec:{f:120, p:250}}); return 1');
 await p.keyboard.press('Space'); await p.waitForTimeout(700); r = await H('return g'); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); { const pr = pairOf(r); r = await flip2(pr[0], pr[1]); }
 ok('12 medal points reached in play: the Picnic cloth is earned, put on and called out', r.mpts == 12 && r.tb == 'picnic' && JSON.parse(await raw(p)).tb == 'picnic' && /NEW TABLE: PICNIC CLOTH/.test(r.ban + r.banQ.join()), [r.mpts, r.tb, r.ban, r.banQ]);
 if (shot) { await p.waitForTimeout(400); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 { const s = await H('return h.snap()'); ok('a classic battle: the save has its eleven fields, points reach the arcade, no trail file is made', s && Object.keys(s).sort().join() == 'beat,deck,foeHp,misses,myHp,myMax,pairs,score,shield,stage,v' && s.v == 1 && r.pairs == 1 && (await live(p)) == r.score && r.score > 0 && (await traw(p)) === null && !r.moon, [s && Object.keys(s), await live(p), r.score, await traw(p)]); }
 const sc = r.score; B = await reload(p, app); r = await H('return g'); ok('the classic battle comes back after a reload, on the Picnic cloth', r.skip && r.score == sc && r.pairs == 1 && r.st == 'ready' && r.tb == 'picnic', [r.skip, r.score, r.st]);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await b.close();
 // ---- G: the phone ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await q.evaluate(s => localStorage.setItem('wl-cards-rec', s), OLD); await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  await q.touchscreen.tap(...at(B2, r2.MB.x + 80, r2.MB.y + 19)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: a tap on Moon Trail starts it', r2.st == 'play' && r2.moon && r2.touch, [r2.st, r2.moon]);
  { const pr = pairOf(r2); await H2('h.set({peekT:0, lock:0}); return 1'); for (const i of pr) { const x = r2.L.ox + (i % r2.L.cols)*(r2.L.cw + 8) + r2.L.cw/2, y = r2.L.oy + Math.floor(i / r2.L.cols)*(r2.L.ch + 8) + r2.L.ch/2; await q.touchscreen.tap(...at(B2, x, y)); await q.waitForTimeout(150); } await q.waitForTimeout(900); r2 = await H2('return g'); ok('phone: two taps find a pair', r2.pairs == 1, r2.pairs); }
  B2 = await reload(q, a2); r2 = await H2('return g'); ok('phone: the trail waits after a reload and the game fits the screen', r2.ts.m && r2.ts.m.pairs == 1 && r2.ts.line == 'Moon Trail waits at rival 1 of 4' && B2.x >= 0 && B2.x + B2.w <= 391, [r2.ts, B2]);
  if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
  await q.touchscreen.tap(...at(B2, r2.MB.x + 80, r2.MB.y + 19)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: a tap on Continue goes on with the pair still found', r2.st == 'play' && r2.moon && r2.pairs == 1 && r2.deck.filter(x => x.gone).length == 2 && r2.peekT == 0, [r2.st, r2.pairs]);
  ok('phone: no page errors', e2.filter(e => !/Failed to load resource/.test(e)).length == 0, e2.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
