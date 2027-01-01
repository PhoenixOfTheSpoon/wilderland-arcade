// Games Polish, lap 3: Memory Match (43w). Two Players (one table, turns, own records, never saved, pays nothing), the Trail card back (3 tables in one Long Trail walk),
// H opens the card, Tab and Enter work on the card. Usage: node -r ./dev-tests/disk-serve.js dev-tests/gp-memory-lap3.js [shot.png]
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const shot = process.argv[2]; const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const kit = (p, app) => { const H = s => p.evaluate('(()=>{ const h = window.Arcade._dbg.memory, g = h.gp(); ' + s + ' })()');
  return { H, open: async () => { await p.evaluate(app+`.open('memory')`); await p.waitForTimeout(1500); }, close: async () => { await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); },
   scr: () => p.evaluate(() => { const s = document.querySelector('[data-gp=mm-screen]'); return s ? s.textContent : null; }),
   saved: () => p.evaluate(a => { const l = eval(a); const v = (l.P.saves||{}).memory; return v == null ? null : JSON.stringify(v); }, app),
   hud: () => p.evaluate(() => ['pairs','moves','misses','time'].map(k => { const e = document.querySelector('[data-gp=mm-'+k+']'); return getComputedStyle(e).display == 'none' ? '(hidden)' : e.textContent; }).join(' | ')),
   rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-memory-rec') || '{}')),
   live: () => p.evaluate(a => eval(a).state.liveScore, app).catch(() => null),
   clip: () => p.evaluate(() => { const r = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(); return {x:r.left, y:r.top, width:r.width, height:r.height}; }),
   card: () => p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, a = document.activeElement; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, tab:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), foc:a ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk-' + a.dataset.sk : a.dataset.ps ? 'ps-' + a.dataset.ps : a == k ? 'card' : a.tagName) : null}; }),
   btn: (re) => p.evaluate(s => { const x = [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => new RegExp(s).test(x.textContent)); if (x) x.click(); return !!x; }, re),
   pairs: async () => { const g = await H('return g'); const op = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => !!c.dataset.o)); const by = {}; g.deck.forEach((v, i) => { if (!op[i]) (by[v] = by[v] || []).push(i); }); return Object.values(by).filter(a => a.length == 2); },
   flip2: async (a, b) => { await p.evaluate(x => { const h = window.Arcade._dbg.memory; h.flip(x[0]); h.flip(x[1]); }, [a, b]); await p.waitForTimeout(40); } }; };
 const src = fs.readFileSync(__dirname + '/../games-board.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('memory'"), src.indexOf("A.register('2048'"));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk), blk.match(/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/gu));
 ok('the Two Players lines never name api.over, api.score, api.stat or api.edu', !/(turnPop|duelEnd)=\([^\n]*api\.(over|score|stat|edu)/.test(blk) && !/if\(x==y&&D\)\{[^}]*api\./.test(blk));

 // ---------- A: desktop, fresh profile: keys and the locked button ----------
 { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); const K = kit(p, app); let r, s, fp;
  await K.open(); r = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-duel]'), h = document.querySelector('[data-gp=mm-hkey]'); return {t:t && {ok:t.dataset.ok, txt:t.textContent, lock:t.querySelectorAll('svg').length}, h:h && h.textContent}; });
  ok('the start screen has a locked Two Players button and an H line', r.t && r.t.ok == '0' && r.t.txt == 'Two Players' && r.t.lock == 1 && r.h == 'H opens How to play', r);
  r = await p.evaluate(() => { const o = document.querySelector('[data-gp=mm-screen]').getBoundingClientRect(); return [...document.querySelectorAll('[data-gp=mm-screen] button, [data-gp=mm-hkey]')].every(x => { const q = x.getBoundingClientRect(); return q.left >= o.left && q.right <= o.right && q.bottom <= o.bottom; }); });
  ok('everything on the start screen is inside the table', r);
  if (shot) await p.screenshot({path:shot.replace('.png','-a0.png'), clip:await K.clip()});
  await p.keyboard.press('h'); await p.waitForTimeout(150); r = await K.card();
  ok('H opens the card on How to play, with three tabs, and it fits', r && r.tab == '1,0,0,0' && r.foc == 'card' && /H opens or closes this card/.test(r.txt) && r.sh <= r.ch + 1, r);
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(60); r = await K.card(); ok('Tab walks the tabs', r.foc == 'tab2', r.foc);
  await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await K.card();
  ok('Enter on a tab reached with Tab opens that page and keeps the focus', r && r.tab == '0,0,1,0' && r.foc == 'tab2', r && {tab:r.tab, foc:r.foc});
  s = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); return {lock:!!c.querySelector('[data-gp=mm-dlock]'), go:!!c.querySelector('[data-gp=mm-duelgo]'), pic:c.querySelectorAll('[data-gp=mm-duelpic] svg').length, rec:(c.querySelector('[data-gp=mm-drec]')||{}).textContent}; });
  ok('the Two Players page: says why it is locked, has drawn pictures, records, no start button, and fits', s.lock && !s.go && s.pic == 3 && /cleared 3 tables of Memory Match \(you have 0\)/.test(r.txt) && /pays no tickets/.test(r.txt) && /games 0/.test(s.rec) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a1.png'), clip:await K.clip()});
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await K.card(); ok('Space presses a tab too', r && r.tab == '0,1,0,0' && r.foc == 'tab1', r && {tab:r.tab, foc:r.foc});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card, the game stays open', !(await K.card()) && (await K.H('return g')).st == 'ready');
  await p.keyboard.press('h'); await p.waitForTimeout(150); r = await K.card(); ok('H again opens the page of the last game played (How to play)', r && r.tab == '1,0,0,0', r && r.tab);
  await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await K.H('return g'); ok('Enter straight after H closes the card and deals nothing', !r.help && r.st == 'ready', r);
  await p.click('[data-gp=mm-duel]'); await p.waitForTimeout(150); r = await K.card(); ok('locked, the button opens the Two Players page', r && r.tab == '0,0,1,0' && (await K.H('return g')).st == 'ready', r && r.tab);
  await p.keyboard.press('Escape'); await K.close();

  // ---------- B: an old player's records, Two Players open ----------
  const old = {g:3, pf:1, pr:20, st:4, bs:{'8':500}, bm:{'8':14}, bt:{'8':61}, sk:'fern', ps:'forest', tb:300, tt:2, tg:4};
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', JSON.stringify(o)), old); await K.open();
  r = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-duel]'); return t && {ok:t.dataset.ok, lock:t.querySelectorAll('svg').length}; });
  ok('with 3 cleared tables the Two Players button is open', r && r.ok == '1' && r.lock == 0, r);
  const live0 = await K.live(), tick0 = await p.evaluate(a => eval(a).P.tickets, app);
  await p.click('[data-gp=mm-duel]'); await p.waitForTimeout(250); r = await K.H('return g'); s = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-turn]'); return {t:t && t.textContent, n:document.querySelectorAll('[data-gp=mm-card]').length}; });
  ok('Two Players deals 20 cards, Player 1 starts, a banner says so', r.st == 'play' && r.NP == 10 && s.n == 20 && r.duel && r.duel.turn == 0 && r.duel.sc.join() == '0,0' && s.t == 'PLAYER 1 STARTS' && !r.trail, {r:r.duel, s});
  s = await K.hud(); ok('the top line shows both players and whose turn it is', s == 'PLAYER 1: 0 | PLAYER 2: 0 | TURN: PLAYER 1 | (hidden)', s);
  fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(350); r = await K.H('return g');
  s = await p.evaluate(x => x.map(i => document.querySelectorAll('[data-gp=mm-card]')[i].dataset.pl).join(), fp[0]);
  ok('a pair: one for Player 1, the cards get the mark, the turn stays', r.duel.sc.join() == '1,0' && r.duel.turn == 0 && s == '0,0' && r.found == 1, {d:r.duel, s});
  await K.flip2(fp[1][0], fp[2][0]); await p.waitForTimeout(250); r = await K.H('return g'); ok('a miss: the cards are still up and the turn has not moved yet', r.lock && r.duel.turn == 0, r.duel);
  await p.waitForTimeout(600); r = await K.H('return g'); s = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-turn]'); return {t:t && t.textContent, on:['pairs','moves'].map(k => document.querySelector('[data-gp=mm-'+k+']').dataset.on).join()}; });
  ok('then the turn passes to Player 2, with a banner and the lit pill', !r.lock && r.duel.turn == 1 && r.open == 0 && s.t == 'PLAYER 2: YOUR TURN' && s.on == '0,1' && /TURN: PLAYER 2/.test(await K.hud()), {d:r.duel, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-b1.png'), clip:await K.clip()});
  await K.flip2(fp[1][0], fp[1][1]); await K.flip2(fp[2][0], fp[2][1]); await p.waitForTimeout(350); r = await K.H('return g');
  s = await p.evaluate(x => x.map(i => document.querySelectorAll('[data-gp=mm-card]')[i].dataset.pl).join(), fp[2]);
  ok('two pairs in a row for Player 2', r.duel.sc.join() == '1,2' && r.duel.turn == 1 && r.duel.run == 2 && s == '1,1', r.duel);
  if (shot) await p.screenshot({path:shot.replace('.png','-b2.png'), clip:await K.clip()});
  await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(100); r = await K.H('return g'); s = await K.scr();
  ok('leaving the window pauses and hides the table; no mode buttons on the pause screen', r.st == 'pause' && /PAUSED/.test(s) && !(await p.$('[data-gp=mm-duel]')), r.st);
  await p.waitForTimeout(450); await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await K.H('return {g:g, snap:h.snap()}');
  ok('Space goes on with the same game, and there is nothing to save', r.g.st == 'play' && r.g.duel.sc.join() == '1,2' && r.g.duel.turn == 1 && r.snap == null, r.g.duel);
  await K.close(); ok('closing a Two Players game leaves no saved game', (await K.saved()) == null);
  await K.open(); r = await K.H('return g'); ok('opening again shows the start screen', r.st == 'ready' && !r.held && /MEMORY MATCH/.test(await K.scr()), r.st);
  // a whole game: Player 1 three pairs, a miss, Player 2 the other seven
  await K.H('h.duelGo()'); await p.waitForTimeout(250); fp = await K.pairs();
  for (let i = 0; i < 3; i++) await K.flip2(fp[i][0], fp[i][1]); await K.flip2(fp[3][0], fp[4][0]); await p.waitForTimeout(900);
  for (let i = 3; i < 10; i++) await K.flip2(fp[i][0], fp[i][1]); await p.waitForTimeout(400);
  r = await K.H('return g'); ok('the end screen waits a moment', r.st == 'done' && !r.screen, {st:r.st, sc:r.screen}); await p.waitForTimeout(800); s = await K.scr(); let rec = await K.rec();
  ok('PLAYER 2 WINS with the pairs of both and the longest turn', /PLAYER 2 WINS/.test(s) && /Player 1: 3 pairs · Player 2: 7 pairs/.test(s) && /Longest turn: 7 pairs in a row/.test(s) && /Wins on this device: Player 1: 0 · Player 2: 1 · ties: 0/.test(s), s);
  ok('its records are counted', rec.dg == 1 && rec.d1 == 0 && rec.d2 == 1 && rec.d0 == 0 && rec.dp == 7 && rec.dr == 7, rec);
  ok('the Memory Match and Long Trail records did not move', rec.g == 3 && rec.pf == 1 && rec.pr == 20 && rec.st == 4 && rec.bs['8'] == 500 && rec.bm['8'] == 14 && rec.bt['8'] == 61 && rec.sk == 'fern' && rec.tb == 300 && rec.tt == 2 && rec.tg == 4, rec);
  ok('no score, no tickets, no saved game', (await K.live()) == live0 && (await p.evaluate(a => eval(a).P.tickets, app)) == tick0 && (await K.saved()) == null, {live:await K.live(), live0});
  if (shot) await p.screenshot({path:shot.replace('.png','-b3.png'), clip:await K.clip()});
  await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(150); r = await K.card(); s = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); return {go:!!c.querySelector('[data-gp=mm-duelgo]'), rec:(c.querySelector('[data-gp=mm-drec]')||{}).textContent}; });
  ok('H after a Two Players game opens its page, with the records and a start button, and it fits', r && r.tab == '0,0,1,0' && s.go && /games 1 · Player 1 won 0 · Player 2 won 1 · ties 0 · most pairs in a game 7 · longest turn 7/.test(s.rec) && r.sh <= r.ch + 1, {r, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-b4.png'), clip:await K.clip()});
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g');
  ok('Space plays again, and this time Player 2 starts', r.st == 'play' && r.duel && r.duel.turn == 1 && r.duel.first == 1 && r.duel.sc.join() == '0,0', r.duel);
  fp = await K.pairs(); for (let i = 0; i < 5; i++) await K.flip2(fp[i][0], fp[i][1]); await K.flip2(fp[5][0], fp[6][0]); await p.waitForTimeout(900);
  for (let i = 5; i < 10; i++) await K.flip2(fp[i][0], fp[i][1]); await p.waitForTimeout(1300); s = await K.scr(); rec = await K.rec();
  ok('five pairs each is A TIE', /A TIE/.test(s) && /Player 1: 5 pairs · Player 2: 5 pairs/.test(s) && rec.dg == 2 && rec.d0 == 1 && rec.d1 == 0 && rec.d2 == 1 && rec.dp == 7, {s, rec});
  // back to Memory Match: plays, scores and saves as before
  await p.waitForTimeout(500); await K.btn('Memory Match'); await p.waitForTimeout(300); r = await K.H('return g'); s = await K.hud();
  ok('Memory Match from the end screen: its own table and top line', r.st == 'play' && !r.duel && r.NP == 8 && /^PAIRS 0 \/ 8 \| MOVES 0 \| MISSES 0 \| TIME 0:0\d$/.test(s), s);
  fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(350); r = await K.H('return g'); rec = await K.rec();
  s = await p.evaluate(x => document.querySelectorAll('[data-gp=mm-card]')[x].dataset.pl, fp[0][0]);
  ok('a pair there scores and counts as before, with the old tick', r.found == 1 && rec.pr == 21 && (await K.live()) == 975 && s == null, {live:await K.live(), pr:rec.pr, s});
  await K.close(); const sv = JSON.parse(await K.saved()); ok('and it is saved with the old fields', sv && Object.keys(sv).sort().join() == 'NP,bst,deck,el,matched,moves,probs,st' && sv.moves == 1, sv);
  await p.reload(); await p.waitForTimeout(2500); await K.open(); r = await K.H('return g'); s = await K.scr(); rec = await K.rec();
  ok('after a reload: WELCOME BACK, no mode buttons, the records are still there', r.st == 'saved' && /WELCOME BACK/.test(s) && !(await p.$('[data-gp=mm-duel]')) && !(await p.$('[data-gp=mm-trail]')) && rec.dg == 2 && rec.g == 3, {st:r.st, rec});
  await p.keyboard.press('h'); await p.waitForTimeout(150); await p.click('[data-tab="2"]'); await p.waitForTimeout(150);
  ok('the card on the saved-game screen offers no Two Players start', !(await p.$('[data-gp=mm-duelgo]')) && !!(await p.$('[data-gp=mm-drec]')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g');
  ok('Resume brings the saved table back', r.st == 'play' && r.found == 1 && r.moves == 1 && JSON.stringify(r.deck) == JSON.stringify(sv.deck), r);
  // finish this table (g 4), then the Trail card back
  fp = await K.pairs(); for (const a of fp) await K.flip2(a[0], a[1]); await p.waitForTimeout(1500); rec = await K.rec(); ok('the table is cleared: 4 tables', rec.g == 4 && rec.sk == 'fern', rec);
  await K.H('h.trailGo()'); await p.waitForTimeout(300);
  for (let t = 0; t < 3; t++) { fp = await K.pairs(); for (const a of fp) await K.flip2(a[0], a[1]); await p.waitForTimeout(1900); }
  rec = await K.rec(); r = await K.H('return g'); ok('three tables in one walk: the Trail card back is earned and put on', rec.tt == 3 && rec.sk == 'trail' && r.look == 'trail' && r.trail.tn == 3, {tt:rec.tt, sk:rec.sk});
  if (shot) await p.screenshot({path:shot.replace('.png','-c1.png'), clip:await K.clip()});
  await K.H('h.set({left:1})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[1][0]); await p.waitForTimeout(1000); s = await K.scr();
  ok('the end of the walk names the new card back', /END OF THE TRAIL/.test(s) && /New card back: Trail/.test(s), s);
  await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(150); r = await K.card(); ok('H after a walk opens the Long Trail page', r && r.tab == '0,1,0,0', r && r.tab);
  await p.click('[data-tab="0"]'); await p.waitForTimeout(150); r = await K.card(); s = await p.evaluate(() => [...document.querySelectorAll('[data-gp=card] [data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join());
  ok('the card shows six card backs (45m: the Crown) and still fits', s == 'plain1,fern1,acorn0,star0,trail1,crown0,medal0' && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-c2.png'), clip:await K.clip()});
  for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if ((await K.card()).foc == 'sk-fern') break; }
  await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await K.card(); rec = await K.rec(); ok('Tab to a card back and Enter picks it, the card stays open', r && r.foc == 'sk-fern' && rec.sk == 'fern', {foc:r && r.foc, sk:rec.sk});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // earning the next back by tables still names the right one (Acorn at 8), not the Trail back
  await K.close(); await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-memory-rec')); o.g = 7; localStorage.setItem('wl-memory-rec', JSON.stringify(o)); }); await K.open();
  await p.keyboard.press('Space'); await p.waitForTimeout(300); fp = await K.pairs(); for (const a of fp) await K.flip2(a[0], a[1]); await p.waitForTimeout(1500); s = await K.scr(); rec = await K.rec();
  ok('the 8th table still gives the Acorn back', /New card back: Acorn/.test(s) && rec.sk == 'acorn' && rec.g == 8, {s, sk:rec.sk});
  await K.close(); const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', !bad.length, bad.slice(0, 4)); await b.close(); }

 // ---------- C: phone ----------
 { const {b, p, errs, app} = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const K = kit(p, app); await p.evaluate(() => localStorage.setItem('wl-memory-rec', JSON.stringify({g:3})));
  await K.open(); ok('on a phone there is no H line', !(await p.$('[data-gp=mm-hkey]')) && !!(await p.$('[data-gp=mm-duel]')));
  let r = await p.evaluate(() => { const o = document.querySelector('[data-gp=mm-screen]').getBoundingClientRect(); return [...document.querySelectorAll('[data-gp=mm-screen] button')].every(x => { const q = x.getBoundingClientRect(); return q.left >= o.left && q.right <= o.right && q.bottom <= o.bottom; }); });
  ok('the three buttons fit on the phone start screen', r);
  if (shot) await p.screenshot({path:shot.replace('.png','-p0.png')});
  await p.tap('[data-gp=mm-duel]'); await p.waitForTimeout(1300); r = await K.H('return g'); ok('a tap starts Two Players', r.st == 'play' && r.duel && r.NP == 10, r.st);
  const fp = await K.pairs(); const cs = await p.$$('[data-gp=mm-card]'); await cs[fp[0][0]].tap(); await p.waitForTimeout(120); await cs[fp[0][1]].tap(); await p.waitForTimeout(400);
  r = await K.H('return g'); ok('two taps make a pair for Player 1', r.duel.sc.join() == '1,0' && r.duel.turn == 0, r.duel);
  await cs[fp[1][0]].tap(); await p.waitForTimeout(120); await cs[fp[2][0]].tap(); await p.waitForTimeout(1000); r = await K.H('return g'); ok('two taps that miss pass the turn', r.duel.turn == 1 && r.open == 0, r.duel);
  r = await p.evaluate(() => { const w = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(); return ['pairs','moves','misses','pause'].every(k => { const q = document.querySelector('[data-gp=mm-'+k+']').getBoundingClientRect(); return q.left >= w.left + 8 && q.right <= w.right - 8; }); });
  ok('the top line stays inside the table', r);
  if (shot) await p.screenshot({path:shot.replace('.png','-p1.png')});
  const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', !bad.length, bad.slice(0, 4)); await b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
