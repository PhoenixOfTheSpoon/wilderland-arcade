// Games Polish, lap 2: Memory Match (41t). Pause (clock stops, table hidden), a waiting or unreadable save is handed back untouched,
// the Critters picture set, and the Long Trail (own records, never saved, pays nothing). Usage: node -r ./dev-tests/disk-serve.js dev-tests/gp-memory-lap2.js [shot.png]
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const shot = process.argv[2]; const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const kit = (p, app) => { const H = s => p.evaluate('(()=>{ const h = window.Arcade._dbg.memory, g = h.gp(); ' + s + ' })()');
  return { H, open: async () => { await p.evaluate(app+`.open('memory')`); await p.waitForTimeout(1500); }, close: async () => { await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); },
   scr: () => p.evaluate(() => { const s = document.querySelector('[data-gp=mm-screen]'); return s ? s.textContent : null; }),
   saved: () => p.evaluate(a => { const l = eval(a); const v = (l.P.saves||{}).memory; return v == null ? null : JSON.stringify(v); }, app),
   hud: () => p.evaluate(() => ['pairs','moves','misses','time'].map(k => document.querySelector('[data-gp=mm-'+k+']').textContent).join(' | ')),
   rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-memory-rec') || '{}')),
   live: () => p.evaluate(a => eval(a).state.liveScore, app).catch(() => null),
   clip: () => p.evaluate(() => { const r = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(); return {x:r.left, y:r.top, width:r.width, height:r.height}; }),
   pairs: async () => { const g = await H('return g'); const op = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => !!c.dataset.o)); const by = {}; g.deck.forEach((v, i) => { if (!op[i]) (by[v] = by[v] || []).push(i); }); return Object.values(by).filter(a => a.length == 2); },
   flip2: async (a, b) => { await p.evaluate(x => { const h = window.Arcade._dbg.memory; h.flip(x[0]); h.flip(x[1]); }, [a, b]); await p.waitForTimeout(40); } }; };
 const src = fs.readFileSync(__dirname + '/../games-board.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('memory'"), src.indexOf("A.register('2048'"));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk), blk.match(/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/gu));
 ok('the block never names api.over or api.score in the Long Trail lines', !/trail(Clear|End)=\(\)=>\{[^\n]*api\.(over|score|stat|edu)/.test(blk));

 // ---------- A: desktop, fresh profile ----------
 { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); const K = kit(p, app); let r, s;
  await K.open(); r = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-trail]'); return t && {ok:t.dataset.ok, txt:t.textContent, lock:t.querySelectorAll('svg').length}; });
  ok('the start screen has a Long Trail button, locked with a drawn padlock', r && r.ok == '0' && r.txt == 'Long Trail' && r.lock == 1, r);
  await p.click('[data-gp=mm-trail]'); await p.waitForTimeout(200);
  r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, lock:!!c.querySelector('[data-gp=mm-tlock]'), go:!!c.querySelector('[data-gp=mm-trailgo]'), pic:c.querySelectorAll('[data-gp=mm-trailpic] svg').length, tab:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join()}; });
  ok('locked, the button opens the Long Trail page of the card: it says why, shows five drawn tables, has no start button', r && r.lock && !r.go && r.pic == 5 && r.tab == '0,1,0,0' /* 43w: a third tab */ && /cleared 2 tables of Memory Match \(you have 0\)/.test(r.txt) && /pays no tickets/.test(r.txt) && (await K.H('return g')).st == 'ready', r);
  ok('the Long Trail page fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a1.png'), clip:await K.clip()});
  await p.click('[data-tab="0"]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, pss:[...c.querySelectorAll('[data-ps]')].map(e => e.dataset.ps + e.dataset.ok).join()}; });
  ok('the How to play page has a Pause line and three picture sets, and still fits', /Pause\./.test(r.txt) && r.pss == 'forest1,camp0,crit0' && r.sh <= r.ch + 1, r);
  if (shot) await p.screenshot({path:shot.replace('.png','-a2.png'), clip:await K.clip()});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  // pause
  let fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await K.flip2(fp[1][0], fp[2][0]); await p.waitForTimeout(900);
  r = await K.H('return g'); ok('a pair and a miss as before', r.st == 'play' && r.found == 1 && r.moves == 2 && !r.held, r);
  await p.waitForTimeout(1200); await p.click('[data-gp=mm-pause]'); await p.waitForTimeout(100);
  const p1 = await K.H('return {g:g, snap:h.snap()}'); s = await K.scr();
  const hidden = await p.evaluate(() => { const c = document.querySelector('[data-gp=mm-card]').getBoundingClientRect(); const e = document.elementFromPoint(c.left + c.width/2, c.top + c.height/2); const o = document.querySelector('[data-gp=mm-screen]'); return {over:!!(o && o.contains(e)), bg:o && getComputedStyle(o).backgroundColor}; });
  ok('the pause button shows PAUSED over the table, and the cover is solid', p1.g.st == 'pause' && p1.g.paused && /PAUSED/.test(s) && /Go on/.test(s) && hidden.over && /^rgb\(/.test(hidden.bg), {st:p1.g.st, s, hidden});
  ok('the pause screen has no Long Trail button', !(await p.$('[data-gp=mm-trail]')));
  if (shot) await p.screenshot({path:shot.replace('.png','-a3.png'), clip:await K.clip()});
  await p.waitForTimeout(2200); const p2 = await K.H('return {g:g, snap:h.snap()}');
  ok('paused: the clock and the saved time stand still', p2.g.secs == p1.g.secs && p2.snap.el == p1.snap.el && p1.g.secs >= 2, {a:p1.g.secs, b:p2.g.secs, el:[p1.snap.el, p2.snap.el]});
  await K.H('h.flip(' + fp[3][0] + ')'); r = await K.H('return g'); ok('no card can be turned while paused', r.open == 0 && r.moves == 2, r);
  await p.click('[data-gp=help]'); await p.waitForTimeout(150); r = await K.H('return g'); ok('the card can be read while paused', r.help && r.st == 'pause', r);
  await p.keyboard.press('Escape'); await p.waitForTimeout(450); await p.keyboard.press('Space'); await p.waitForTimeout(200);
  r = await K.H('return g'); ok('Space goes on: same moves, the clock picks up where it stopped', r.st == 'play' && !r.paused && !r.screen && r.moves == 2 && r.found == 1 && r.secs <= p1.g.secs + 1, {r, was:p1.g.secs});
  await p.waitForTimeout(1200); r = await K.H('return g'); ok('the clock runs again', r.secs >= p1.g.secs + 1 && r.secs <= p1.g.secs + 2, {now:r.secs, was:p1.g.secs});
  await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(100); r = await K.H('return g'); ok('leaving the window pauses the game', r.st == 'pause', r.st);
  await p.waitForTimeout(400); await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /Go on/.test(x.textContent)).click()); await p.waitForTimeout(100);
  r = await K.H('return g'); ok('the Go on button goes on', r.st == 'play', r.st);
  const snapA = await K.H('return h.snap()'); await K.close(); const savedA = JSON.parse(await K.saved());
  ok('closing saves the game with the old fields', savedA && Object.keys(savedA).sort().join() == 'NP,bst,deck,el,matched,moves,probs,st' && savedA.moves == 2 && savedA.matched.length == 2, savedA);
  // waiting save: open + close, then New deal + close without a move
  await K.open(); r = await K.H('return g'); s = await K.scr();
  ok('WELCOME BACK, with no Long Trail button while a saved game waits', r.st == 'saved' && r.held && /WELCOME BACK/.test(s) && !(await p.$('[data-gp=mm-trail]')), {st:r.st, s});
  await K.close(); const w1 = await K.saved(); await K.open();
  await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /New deal/.test(x.textContent)).click()); await p.waitForTimeout(300);
  r = await K.H('return g'); await K.close(); const w2 = await K.saved();
  ok('a waiting save is handed back unchanged: after open and close, and after New deal closed without a move', w1 == JSON.stringify(savedA) && w2 == JSON.stringify(savedA) && r.st == 'play' && r.moves == 0 && r.held, {w1, w2, st:r.st});
  await K.open(); await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /Resume/.test(x.textContent)).click()); await p.waitForTimeout(300);
  r = await K.H('return g'); ok('Resume brings the table back: pairs, moves and time', r.st == 'play' && r.found == 1 && r.moves == 2 && !r.held && r.secs >= savedA.el && JSON.stringify(r.deck) == JSON.stringify(savedA.deck), r);
  // finish the classic table twice to open the trail (through real play)
  const liveBefore = await K.live();
  for (let t = 0; t < 2; t++) { fp = await K.pairs(); for (const a of fp) await K.flip2(a[0], a[1]); await p.waitForTimeout(1500); r = await K.H('return g'); if (t == 0) { ok('a cleared table: end screen, no save left', r.st == 'done' && /ALL MATCHED|PERFECT MEMORY/.test(await K.scr()), r.st); await p.keyboard.press('Space'); await p.waitForTimeout(300); } }
  const recC = await K.rec(); r = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-trail]'); return t && {ok:t.dataset.ok, lock:t.querySelectorAll('svg').length}; });
  ok('after 2 cleared tables the Long Trail button on the end screen is open', recC.g == 2 && r && r.ok == '1' && r.lock == 0 && (await K.saved()) == null, {g:recC.g, r});
  if (shot) await p.screenshot({path:shot.replace('.png','-a4.png'), clip:await K.clip()});
  // the Long Trail
  const live0 = await K.live(); await p.waitForTimeout(800); await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); /* the shell's own What's new card comes after a finished game */ await p.click('[data-gp=mm-trail]'); await p.waitForTimeout(300);
  r = await K.H('return g'); ok('the Long Trail starts on table 1: 12 cards, 10 misses', r.st == 'play' && r.trail && r.trail.tn == 0 && r.trail.left == 10 && r.deck.length == 12 && /PAIRS 0 \/ 6 \| TABLE 1 \| MISSES LEFT 10 \| 0 PTS/.test(await K.hud()), {r:r.trail, hud:await K.hud()});
  ok('it hands no save to the arcade', (await K.H('return h.snap()')) == null);
  fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); r = await K.H('return g'); const s1 = r.trail.score; await K.flip2(fp[1][0], fp[1][1]); r = await K.H('return g');
  ok('a pair is 100 points, the next pair in a row 125', s1 == 100 && r.trail.score == 225 && r.trail.pairs == 2, {s1, t:r.trail});
  await K.flip2(fp[2][0], fp[3][0]); r = await K.H('return g'); ok('a miss costs one of the misses', r.trail.left == 9 && r.lock, r.trail); await p.waitForTimeout(800);
  await p.click('[data-gp=mm-pause]'); await p.waitForTimeout(450); r = await K.H('return g'); ok('pause works on the trail too', r.st == 'pause', r.st); await p.keyboard.press('Space'); await p.waitForTimeout(150);
  fp = await K.pairs(); for (const a of fp) await K.flip2(a[0], a[1]); await p.waitForTimeout(500);
  const bn = await p.evaluate(() => { const x = document.querySelector('[data-gp=mm-banner]'); return x && x.textContent; }); r = await K.H('return g');
  ok('a cleared table: banner, 200 points, 8 more misses', /TABLE 1 CLEARED/.test(bn||'') && /8 more misses/.test(bn||'') && r.trail.tn == 1 && r.trail.left == 17 && r.trail.score == 225 + 100 + 125 + 150 + 175 + 200, {bn, t:r.trail});
  if (shot) await p.screenshot({path:shot.replace('.png','-a5.png'), clip:await K.clip()});
  await p.keyboard.press('Space'); await p.waitForTimeout(1500); r = await K.H('return g');
  ok('table 2 is dealt by itself with 16 cards (Space in between did nothing)', r.st == 'play' && r.deck.length == 16 && r.found == 0 && !(await p.$('[data-gp=mm-banner]')) && /TABLE 2/.test(await K.hud()), {st:r.st, n:r.deck.length});
  for (let t = 0; t < 3; t++) { fp = await K.pairs(); for (const a of fp) await K.flip2(a[0], a[1]); await p.waitForTimeout(2100); }
  r = await K.H('return g'); const fit = await p.evaluate(() => { const w = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(); const cs = [...document.querySelectorAll('[data-gp=mm-card]')]; const hudR = [...document.querySelectorAll('[data-gp^=mm-]')].filter(e => /mm-(pairs|moves|misses|time|pause)/.test(e.dataset.gp)).map(e => e.getBoundingClientRect()); return {n:cs.length, in:cs.every(c => { const q = c.getBoundingClientRect(); return q.left >= w.left + 10 && q.right <= w.right - 10 && q.top >= w.top + 30 && q.bottom <= w.bottom - 10 && q.width > 50 && q.height > 50; }), art:cs.every(c => c.firstChild.lastChild.querySelector('svg')), names:new Set(cs.map(c => c.firstChild.lastChild.title)).size, hud:hudR.every(q => q.left >= w.left + 8 && q.right <= w.right - 8), oneRow:Math.max(...hudR.map(q => q.top + q.height/2)) - Math.min(...hudR.map(q => q.top + q.height/2)) <= 2}; });
  ok('table 5 has 30 cards (6 by 5), 15 different drawn pictures, everything inside the table, the top line in one row', r.trail.tn == 4 && fit.n == 30 && fit.in && fit.art && fit.names == 15 && fit.hud && fit.oneRow, {t:r.trail, fit});
  if (shot) { fp = await K.pairs(); for (const a of fp.slice(0, 12)) await K.flip2(a[0], a[1]); await p.waitForTimeout(900); await p.screenshot({path:shot.replace('.png','-a6.png'), clip:await K.clip()}); }
  await K.H('h.set({left:1})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[1][0]); await p.waitForTimeout(1100);
  r = await K.H('return g'); s = await K.scr(); const recT = await K.rec();
  ok('the last miss ends the walk: END OF THE TRAIL with tables, pairs, score and best', r.st == 'done' && /END OF THE TRAIL/.test(s) && /4 tables cleared/.test(s) && new RegExp('Score ' + r.trail.score).test(s) && /New best on the Long Trail/.test(s) && /Walk again/.test(s), {st:r.st, s});
  ok('trail records are their own (tb, tt, tg) and the Memory Match records did not move', recT.tb == r.trail.score && recT.tt == 4 && recT.tg == 1 && recT.g == recC.g && recT.pr == recC.pr && recT.st == recC.st && recT.pf == recC.pf && JSON.stringify(recT.bs) == JSON.stringify(recC.bs), {recT, recC});
  ok('the Long Trail paid nothing and scored nothing in the arcade', (await K.live()) == live0, {live0, now:await K.live()});
  if (shot) await p.screenshot({path:shot.replace('.png','-a7.png'), clip:await K.clip()});
  await p.waitForTimeout(800); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g');
  ok('Space walks again from table 1', r.st == 'play' && r.trail && r.trail.tn == 0 && r.trail.left == 10 && r.trail.score == 0 && (await K.rec()).tg == 2, r.trail);
  await K.close(); ok('a walk that is closed leaves no saved game', (await K.saved()) == null, await K.saved());
  // reload: records still there, Critters after 12 tables
  await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(5500); await K.open();
  r = await K.H('return g'); ok('after a reload the records and the open Long Trail are still there', r.rec.tb == recT.tb && r.rec.tt == 4 && r.rec.g == 2 && r.trailOk && r.st == 'ready', r.rec);
  await K.H('h.set({g:12})'); await p.click('[data-gp=help]'); await p.waitForTimeout(150); await p.evaluate(() => document.querySelector('[data-ps=crit]').click()); await p.waitForTimeout(100);
  r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild; return {names:[...c.querySelectorAll('[data-gp=mm-pics] > div')].map(d => d.textContent).join(), sh:k.scrollHeight, ch:k.clientHeight}; });
  ok('with 12 cleared tables the Critters set can be picked: ten drawn critters, the card still fits', r.names == 'Fox,Owl,Frog,Rabbit,Bear,Snail,Ladybird,Butterfly,Hedgehog,Duck' && r.sh <= r.ch + 1 && (await K.H('return g')).pics == 'crit', r);
  if (shot) await p.screenshot({path:shot.replace('.png','-a8.png'), clip:await K.clip()});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  r = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => c.firstChild.lastChild.title)); ok('a Memory Match deal then uses the critters', r.length == 16 && r.every(t => /^(Fox|Owl|Frog|Rabbit|Bear|Snail|Ladybird|Butterfly)$/.test(t)), r);
  if (shot) { await p.evaluate(() => { const h = window.Arcade._dbg.memory; for (let i = 0; i < 16; i += 1) { const c = document.querySelector('[data-gp=mm-card][data-i="'+i+'"]'); c.firstChild.style.transform = 'rotateY(180deg)'; } }); await p.waitForTimeout(400); await p.screenshot({path:shot.replace('.png','-a9.png'), clip:await K.clip()}); }
  await K.close(); const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', !bad.length, bad.slice(0, 4)); await b.close(); }

 // ---------- B: saves that cannot be read are never played and never written over ----------
 const deck8 = [0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7];
 const bads = [['an odd number of found cards', {NP:8, deck:deck8, probs:null, matched:[0], moves:3, el:10}], ['found cards that are not a pair', {NP:8, deck:deck8, probs:null, matched:[0,1], moves:3, el:10}], ['a deck with three of one picture', {NP:8, deck:[0,0,0,3,4,5,6,7,1,1,2,3,4,5,6,7], probs:null, matched:[], moves:3, el:10}], ['no time in it', {NP:8, deck:deck8, probs:null, matched:[0,8], moves:3}]];
 for (const [name, sv] of bads) { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, saves:{memory:sv}}}); const K = kit(p, app);
  await K.open(); const r = await K.H('return g'); const s = await K.scr(); await K.close(); const after = await K.saved();
  ok('a save with ' + name + ' is not played and is handed back as it was', r.st == 'ready' && /MEMORY MATCH/.test(s) && r.held && after == JSON.stringify(sv), {st:r.st, after});
  if (name == bads[0][0]) { await K.open(); await p.keyboard.press('Space'); await p.waitForTimeout(300); await K.close(); const a2 = await K.saved();
   await K.open(); await p.keyboard.press('Space'); await p.waitForTimeout(300); const fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await K.close(); const a3 = JSON.parse(await K.saved());
   ok('it is still there after a deal with no move, and only a game with a move takes its place', a2 == JSON.stringify(sv) && a3.moves == 1 && a3.matched.length == 2, {a2, a3}); }
  await b.close(); }
 // an old (pre lap 1) save still loads
 { const old = {NP:8, deck:deck8, probs:null, matched:[0,8,1,9], moves:4, el:33}; const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, saves:{memory:old}}}); const K = kit(p, app);
  await K.open(); let r = await K.H('return g'); ok('an old save (no st, bst) is offered', r.st == 'saved' && /2 of 8 pairs found/.test(await K.scr()), r.st);
  await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g'); ok('and resumes with its pairs, moves and time', r.st == 'play' && r.found == 2 && r.moves == 4 && r.secs >= 33 && r.secs <= 35, r); await b.close(); }

 // ---------- C: phone ----------
 { const {b, p, errs, app} = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const K = kit(p, app); await p.evaluate(() => localStorage.setItem('wl-memory-rec', JSON.stringify({g:3})));
  await K.open(); await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); /* the shell's own What's new card */ let r = await p.evaluate(() => { const w = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(), t = document.querySelector('[data-gp=mm-trail]').getBoundingClientRect(); return {l:w.left, r:w.right, iw:innerWidth, tl:t.left, tr:t.right, th:t.height}; });
  ok('phone: the table and the Long Trail button are on the screen', r.l >= -1 && r.r <= r.iw + 1 && r.tl >= 0 && r.tr <= r.iw, r);
  await p.tap('[data-gp=mm-trail]'); await p.waitForTimeout(400); r = await K.H('return g'); ok('phone: a tap starts the Long Trail', r.st == 'play' && r.trail && r.deck.length == 12, r.st);
  await p.tap('[data-gp=mm-card][data-i="0"]'); await p.waitForTimeout(150); r = await K.H('return g'); ok('phone: a tap turns a card', r.open == 1, r);
  await p.tap('[data-gp=mm-pause]'); await p.waitForTimeout(500); r = await K.H('return g'); const s = await K.scr(); ok('phone: a tap on the pause button pauses, and the text says tap', r.st == 'pause' && /Tap Go on/.test(s), {st:r.st, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-c1.png')});
  await p.tap('[data-gp=mm-screen] button'); await p.waitForTimeout(200); r = await K.H('return g'); ok('phone: a tap on Go on goes on, the open card is still open', r.st == 'play' && r.open == 1, r);
  const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', !bad.length, bad.slice(0, 4)); await b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
