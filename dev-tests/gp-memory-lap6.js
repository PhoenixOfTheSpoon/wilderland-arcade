// Games Polish, lap 6: Memory Match (49x). End the walk / End the game ask twice, B pauses, the Medal card back for 12 medal points (nothing new stored),
// the big Two Players table of 30 cards (db) after two finished games, a 'This visit' tally. Usage: node -r ./dev-tests/disk-serve.js dev-tests/gp-memory-lap6.js [shot.png]
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const shot = process.argv[2]; const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const kit = (p, app) => { const H = s => p.evaluate('(()=>{ const h = window.Arcade._dbg.memory, g = h.gp(); ' + s + ' })()');
  return { H, open: async () => { await p.evaluate(app+`.open('memory')`); await p.waitForTimeout(1500); }, close: async () => { await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); },
   scr: () => p.evaluate(() => { const s = document.querySelector('[data-gp=mm-screen]'); return s ? [...s.children].map(e => e.textContent).join(' | ') : null; }),
   saved: () => p.evaluate(a => { const l = eval(a); const v = (l.P.saves||{}).memory; return v == null ? null : JSON.stringify(v); }, app),
   raw: () => p.evaluate(() => localStorage.getItem('wl-memory-rec')), rec: () => p.evaluate(() => JSON.parse(localStorage.getItem('wl-memory-rec') || '{}')),
   live: () => p.evaluate(a => eval(a).state.liveScore, app).catch(() => null), tix: () => p.evaluate(a => eval(a).P.tickets, app),
   clip: () => p.evaluate(() => { const r = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(); return {x:r.left, y:r.top, width:r.width, height:r.height}; }),
   card: () => p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, tab:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), foc:window.Arcade._dbg.memory.gp().foc, inside:c.contains(document.activeElement)}; }),
   meds: () => p.evaluate(() => { const m = document.querySelector('[data-gp=mm-meds]'); if (!m) return null; const sw = document.querySelector('[data-gp=mm-night]'), pt = document.querySelector('[data-gp=mm-mpts]');
     return {rows:[...m.querySelectorAll('[data-md]')].map(r => r.dataset.md + ':' + r.dataset.m + ':' + r.dataset.v + ':' + [...r.querySelectorAll('[data-tier]')].map(c => c.dataset.got).join('')).join(' '), svg:m.querySelectorAll('svg').length, pts:pt && pt.dataset.pts, open:sw && sw.dataset.open, on:sw && sw.dataset.on, pic:!!document.querySelector('[data-gp=mm-npic] svg'), bad:!!document.querySelector('[data-gp=mm-mbad]'), lims:[...m.querySelectorAll('[data-md]')].map(r => [...r.querySelectorAll('[data-tier]')].map(c => c.textContent).join('/')).join(' ')}; }),
   night: () => p.evaluate(() => { const b = document.querySelector('[data-gp=mm-wrap]').firstChild; return {d:b.dataset.night, bg:getComputedStyle(b).backgroundColor, img:/svg/.test(b.style.backgroundImage)}; }),
   bans: () => p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-medpop]')].map(e => e.dataset.tier + '|' + e.lastChild.children[0].textContent + '~' + e.lastChild.children[1].textContent)),
   wn: () => p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())),
   inside: () => p.evaluate(() => { const o = document.querySelector('[data-gp=mm-screen]').getBoundingClientRect(); return [...document.querySelectorAll('[data-gp=mm-screen] *')].every(x => { const q = x.getBoundingClientRect(); return q.left >= o.left - 1 && q.right <= o.right + 1 && q.top >= o.top - 1 && q.bottom <= o.bottom + 1; }); }),
   pairs: async () => { const g = await H('return g'); const op = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => !!c.dataset.o)); const by = {}; g.deck.forEach((v, i) => { if (!op[i]) (by[v] = by[v] || []).push(i); }); return Object.values(by).filter(a => a.length == 2); },
   flip2: async (a, b) => { await p.evaluate(x => { const h = window.Arcade._dbg.memory; h.flip(x[0]); h.flip(x[1]); }, [a, b]); await p.waitForTimeout(40); } }; };
 const src = fs.readFileSync(__dirname + '/../games-board.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('memory'"), src.indexOf("A.register('2048'"));

 const giveB = () => p0.evaluate(() => { const x = document.querySelector('[data-gp=mm-give]'); return x ? {t:x.textContent, arm:x.dataset.arm, bg:x.style.background} : null; }); let p0;
 const backs = p => p.evaluate(() => { const row = [...document.querySelectorAll('[data-gp=card] [data-sk]')]; const y = row.map(e => Math.round(e.getBoundingClientRect().top)); const c = document.querySelector('[data-gp=card]').firstChild.getBoundingClientRect(); return {s:row.map(e => e.dataset.sk + e.dataset.ok).join(), one:y.every(v => v == y[0]), in:row.every(e => { const q = e.getBoundingClientRect(); return q.left >= c.left && q.right <= c.right + .5; }), last:row[6] && row[6].textContent, svg:row[6] && row[6].querySelectorAll('svg').length}; });
 const bigs = p => p.evaluate(() => { const z = document.querySelector('[data-gp=mm-dsize]'); if (!z) return null; const x = [...z.querySelectorAll('[data-big]')]; const y = x.map(e => Math.round(e.getBoundingClientRect().top)); return {s:x.map(e => e.dataset.big + e.dataset.ok + e.dataset.on).join(), t:x.map(e => e.textContent).join('|'), one:y.every(v => Math.abs(v - y[0]) <= 3)}; });
 const fits = p => p.evaluate(() => { const o = document.querySelector('[data-gp=mm-wrap]').getBoundingClientRect(); const cs = [...document.querySelectorAll('[data-gp=mm-card]')]; return {n:cs.length, in:cs.every(c => { const q = c.getBoundingClientRect(); return q.left >= o.left && q.right <= o.right && q.top >= o.top && q.bottom <= o.bottom && q.width > 20 && q.height > 20; })}; });
 ok('the new lines never name api.over, api.score, api.stat or api.edu', !/(givePaint|bigOpen|bigNow|medalOpen|backLine)=\([^\n]*api\.(over|score|stat|edu)/.test(blk));

 // ---------- A: desktop ----------
 { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); p0 = p; const K = kit(p, app); let r, s, fp, rec, m;
  const oldO = {g:4, pf:0, pr:20, st:2, bs:{'8':200}, bm:{'8':30}, bt:{'8':61}, sk:'fern', ps:'forest', tb:300, tt:2, tg:4, dg:1, d1:1, d2:0, d0:0, dp:6, dr:3}, old = JSON.stringify(oldO);
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), old); await K.open(); r = await K.H('return g');
  ok('an old record loads unchanged and is not rewritten; the Medal back and the big table are shut', (await K.raw()) == old && r.M_NEED == 12 && !r.medalOpen && r.DB_NEED == 2 && !r.bigOpen && !r.bigNow && r.look == 'fern' && !r.arm, {m:r.medalOpen, b:r.bigOpen});
  await p.click('[data-gp=help]'); await p.waitForTimeout(150); r = await K.card(); s = await backs(p);
  ok('seven card backs on one line inside the card, the Medal shut with its drawn picture, and the page fits', s.s == 'plain1,fern1,acorn0,star0,trail0,crown0,medal0' && s.one && s.in && /Medal.*12 medal pts/.test(s.last) && s.svg == 1 && r.sh <= r.ch + 1 && /\(or B\) stops the clock/.test(r.txt), {s, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a1.png'), clip:await K.clip()});
  await p.click('[data-tab="2"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await K.card(); s = await bigs(p);
  ok('the Two Players page has a Table row: 20 cards on, the big table shut and saying why, and it fits', s && s.s == '011,100' && /^20 cards\|Big table: after 2 games$/.test(s.t) && s.one && /the big table has 15, so someone always wins/.test(r.txt) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  await p.click('[data-big="1"]'); await p.waitForTimeout(120); ok('the shut big table is dead to a click', (await K.raw()) == old && (await bigs(p)).s == '011,100');
  const seen = []; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); r = await p.evaluate(() => { const a = document.activeElement; return a.dataset.big != null ? 'big' + a.dataset.big : a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.gp; }); seen.push(r); }
  ok('Tab walks the page and skips the shut button', seen.join() == 'tab0,tab1,tab2,tab3,big0,mm-duelgo,gotit,tab0', seen.join());
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.click('[data-gp=help]'); await p.waitForTimeout(150);
  await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await K.card(); s = await p.evaluate(() => { const x = document.querySelector('[data-gp=mm-mback]'); return x && x.textContent; });
  ok('the Medals page names the Medal back and that End asks twice, and still fits', /^12 medal points open the Medal card back\.$/.test(s) && /\(or with G\)\. It asks twice\./.test(r.txt) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // B pauses
  await p.keyboard.press('Space'); await p.waitForTimeout(300); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250);
  await p.keyboard.press('b'); await p.waitForTimeout(60); r = await K.H('return g'); await p.keyboard.press('b'); await p.waitForTimeout(60); s = await K.H('return g');
  ok('B pauses, and a second B in the first moment does nothing', r.st == 'pause' && r.paused && s.st == 'pause' && /press Space or B/.test(await K.scr()) && (await K.inside()), {a:r.st, b:s.st});
  await p.waitForTimeout(400); await p.keyboard.press('Shift+B'); await p.waitForTimeout(100); r = await K.H('return g'); ok('capital B goes on', r.st == 'play' && !r.paused && r.found == 1, r.st);
  await p.keyboard.press('b'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await K.H('return g'); ok('a paused Memory Match game still has no End button', r.st == 'pause' && !r.arm && !(await giveB()), r.st);
  await p.keyboard.press('Space'); await p.waitForTimeout(200);
  // Two Players: the second finished game opens the big table
  const live0 = await K.live(), tix0 = await K.tix();
  await K.H('h.duelGo()'); await p.waitForTimeout(1300); r = await K.H('return g'); ok('a Two Players game is 20 cards as before', r.NP == 10 && r.duel.np == 10 && (await fits(p)).n == 20, r.NP);
  fp = await K.pairs(); for (const q of fp) await K.flip2(q[0], q[1]); await p.waitForTimeout(1500); s = await K.scr(); r = await K.H('return g'); rec = await K.rec();
  ok('the end screen names the big table once it opens, inside the table', /PLAYER [12] WINS/.test(s) && /New: the big table of 30 cards/.test(s) && !/This visit/.test(s) && r.bigOpen && !r.bigNow && rec.dg == 2 && rec.db == null && (await K.inside()), s);
  if (shot) await p.screenshot({path:shot.replace('.png','-a2.png'), clip:await K.clip()});
  await p.waitForTimeout(750); await p.keyboard.press('h'); await p.waitForTimeout(200); r = await K.card(); s = await bigs(p);
  ok('H opens the Two Players page with the big table open but off', r.tab == '0,0,1,0' && s.s == '011,110' && /30 cards: the big table$/.test(s.t) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  await p.click('[data-big="1"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); s = await bigs(p); rec = await K.rec(); r = await K.card();
  ok('a click puts the big table on; only db is new in the file', s.s == '010,111' && rec.db === 1 && Object.keys(rec).sort().join() == Object.keys(oldO).concat('db').sort().join() && r.sh <= r.ch + 1, {s, rec});
  if (shot) await p.screenshot({path:shot.replace('.png','-a3.png'), clip:await K.clip()});
  for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); s = await bigs(p); r = await K.card();
  ok('Tab and Enter go back to 20 cards, keeping the focus', s.s == '011,110' && (await K.rec()).db === 0 && r.inside, s);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); s = await bigs(p); ok('and on again', s.s == '010,111' && (await K.rec()).db === 1, s);
  await p.click('[data-gp=mm-duelgo]'); await p.waitForTimeout(1300); r = await K.H('return g'); s = await fits(p);
  ok('the big table: 30 cards in six columns, all inside the table', r.st == 'play' && r.NP == 15 && r.duel.np == 15 && r.cols == 6 && s.n == 30 && s.in, {s, np:r.NP});
  if (shot) await p.screenshot({path:shot.replace('.png','-a4.png'), clip:await K.clip()});
  // End the game asks twice
  fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250); await K.H('h.pause()'); await p.waitForTimeout(450);
  await p.keyboard.press('g'); await p.waitForTimeout(120); r = await K.H('return g'); s = await giveB();
  ok('the first G only asks: the game is still paused and the button is red', r.st == 'pause' && r.arm && !r.gave && s.t == 'Sure? Press G again' && s.arm == '1' && /200, 80, 60/.test(s.bg) && (await K.inside()), {st:r.st, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-a5.png'), clip:await K.clip()});
  await p.waitForTimeout(3200); r = await K.H('return g'); s = await giveB(); ok('after 3 s the question is forgotten', r.st == 'pause' && !r.arm && s.t == 'End the game' && s.arm == '0', s);
  await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await K.H('return g'); ok('Space after the first G goes on with the game', r.st == 'play' && !r.arm && r.found == 1, r.st);
  await K.H('h.pause()'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await K.H('return g'); ok('and the next pause asks afresh', r.st == 'pause' && r.arm, r.st);
  await p.keyboard.press('Shift+G'); await p.waitForTimeout(200); r = await K.H('return g'); s = await K.scr(); rec = await K.rec();
  ok('the second G ends it: GAME ENDED, not counted', r.st == 'done' && r.gave && /GAME ENDED/.test(s) && /not counted/.test(s) && rec.dg == 2 && (await K.inside()), s);
  await p.waitForTimeout(750); await K.H('h.duelGo()'); await p.waitForTimeout(1300); await K.H('h.pause()'); await p.waitForTimeout(450); await K.wn();
  await p.click('[data-gp=mm-give]'); await p.waitForTimeout(150); r = await K.H('return g'); s = await giveB(); ok('a click asks too', r.st == 'pause' && r.arm && s.t == 'Sure? Press G again', s);
  await p.click('[data-gp=mm-give]'); await p.waitForTimeout(200); r = await K.H('return g'); ok('and a second click ends the game', r.st == 'done' && r.gave && /GAME ENDED/.test(await K.scr()), r.st);
  // a whole big game
  await p.waitForTimeout(750); await K.H('h.duelGo()'); await p.waitForTimeout(1300); fp = await K.pairs(); for (const q of fp) await K.flip2(q[0], q[1]); await p.waitForTimeout(1500); s = await K.scr(); r = await K.H('return g'); rec = await K.rec();
  ok('a finished big game: 15 pairs, a winner, counted, with the tally of this visit, inside the table', /PLAYER [12] WINS/.test(s) && /1[0-5] pairs/.test(s) && /This visit: Player 1: [0-2] · Player 2: [0-2]/.test(s) && rec.dg == 3 && rec.dp == 15 && r.sit.join() != '0,0,0' && r.sit[0] + r.sit[1] == 2 && (await K.inside()), {s, rec});
  if (shot) await p.screenshot({path:shot.replace('.png','-a6.png'), clip:await K.clip()});
  ok('Two Players paid nothing', (await K.live()) == live0 && (await K.tix()) == tix0);
  // End the walk asks twice
  await p.waitForTimeout(750); await K.H('h.trailGo()'); await p.waitForTimeout(300); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250); await K.H('h.pause()'); await p.waitForTimeout(450);
  await p.keyboard.press('g'); await p.waitForTimeout(120); r = await K.H('return g'); s = await giveB(); ok('End the walk asks first', r.st == 'pause' && r.arm && s.t == 'Sure? Press G again' && (await K.inside()), s);
  await K.H('h.set({arm:0})'); s = await giveB(); ok('the hook can clear the question', s.t == 'End the walk' && s.arm == '0', s);
  await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await K.H('return g'); s = await K.scr();
  ok('two presses end the walk with its points', r.st == 'done' && r.gave && /WALK ENDED/.test(s) && /Score 100/.test(s) && (await K.rec()).tb == 300, s);
  await K.close();
  // the twelfth medal point at a cleared table
  const eO = {g:19, pf:20, pr:500, st:7, bs:{'8':900}, bm:{'8':16}, bt:{'8':9}, sk:'star', ps:'forest', tb:1200, tt:2, tg:9, dg:0, d1:0, d2:0, d0:0, dp:0, dr:0, nt:0}, eS = JSON.stringify(eO);
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), eS); await K.open(); r = await K.H('return g');
  ok('eleven medal points: the Medal back is shut, nothing is written', r.mpts == 11 && !r.medalOpen && r.look == 'star' && (await K.raw()) == eS && (await K.bans()).length == 0, r.mpts);
  await p.keyboard.press('Space'); await p.waitForTimeout(300); fp = await K.pairs(); for (const q of fp) await K.flip2(q[0], q[1]);
  const all = new Set(); for (let i = 0; i < 24; i++) { (await K.bans()).forEach(x => all.add(x)); if (i == 8 && shot) await p.screenshot({path:shot.replace('.png','-a7.png'), clip:await K.clip()}); await p.waitForTimeout(200); }
  r = await K.H('return g'); rec = await K.rec(); s = await K.scr();
  ok('the twelfth point: a silver medal banner, then NEW CARD BACK: MEDAL', [...all].join(';') == '2|SILVER MEDAL: TABLE CLEARER~Tables cleared: 20;-1|NEW CARD BACK: MEDAL~12 medal points · on your cards from the next deal' && r.mpts == 12 && r.medalOpen && r.backNew, [...all]);
  ok('the end screen names it and no other card back; the file gained no field', /New card back: Medal/.test(s) && !/New card back: (Gold Star|Crown|Trail)/.test(s) && rec.sk == 'medal' && rec.g == 20 && Object.keys(rec).sort().join() == Object.keys(eO).sort().join() && (await K.inside()), {s, rec});
  if (shot) await p.screenshot({path:shot.replace('.png','-a8.png'), clip:await K.clip()});
  await p.waitForTimeout(3200); await p.keyboard.press('Space'); await p.waitForTimeout(400); r = await K.H('return g'); s = await p.evaluate(() => { const c = document.querySelector('[data-gp=mm-card]'); return {bg:c.firstChild.firstChild.style.background, svg:c.firstChild.firstChild.querySelectorAll('svg').length}; });
  ok('the next deal is on Medal backs', r.st == 'play' && r.look == 'medal' && !r.backNew && /36, 85, 92/.test(s.bg) && s.svg == 1, {look:r.look, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-a9.png'), clip:await K.clip()});
  fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250); await K.close(); const sv = JSON.parse(await K.saved()); ok('the saved game has the old eight fields', sv && Object.keys(sv).sort().join() == 'NP,bst,deck,el,matched,moves,probs,st', sv);
  const before = await K.raw(); await p.reload(); await p.waitForTimeout(2500); await K.open(); r = await K.H('return g'); s = await K.scr();
  ok('after a reload: the record is as it was, the saved table waits, nothing is announced again', (await K.raw()) == before && /WELCOME BACK/.test(s) && r.look == 'medal' && r.medalOpen && (await K.bans()).length == 0 && !r.backNew, s);
  await p.evaluate(() => { const x = [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /Resume/.test(x.textContent)); x.click(); }); await p.waitForTimeout(300); r = await K.H('return g'); ok('and resumes', r.st == 'play' && r.found == 1, r.st);
  await p.keyboard.press('b'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(200); r = await K.card(); s = await backs(p);
  ok('the card in a pause: the Medal back in use, on one line, and the page fits', s.s == 'plain1,fern1,acorn1,star1,trail0,crown0,medal1' && s.one && s.in && /Medal.*In use/.test(s.last) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a10.png'), clip:await K.clip()});
  await p.keyboard.press('Escape'); await K.close(); const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', !bad.length, bad.slice(0, 4)); await b.close(); }

 // ---------- B: phone ----------
 { const {b, p, errs, app} = await L.start({ctx:{...devices['iPhone 12']}, save:base}); p0 = p; const K = kit(p, app); let r, s, m, fp;
  await p.evaluate(() => localStorage.setItem('wl-memory-rec', '{"g":7,')); await K.open(); r = await K.H('return g');
  ok('a record file that cannot be read: no Medal back, no big table, left alone', r.recBad && !r.medalOpen && !r.bigOpen && (await K.raw()) == '{"g":7,', r.recBad); await K.close();
  const old = JSON.stringify({g:60, pf:20, pr:900, st:7, bs:{'6':720, '8':700}, bm:{}, bt:{}, sk:'plain', ps:'camp', tb:6200, tt:4, tg:9, dg:20, d1:9, d2:9, d0:2, dp:8, dr:5});
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), old); await K.open(); await K.wn(); r = await K.H('return g');
  ok('old records worth 18 points open the Medal back and the big table but put neither on, and are not rewritten', r.mpts == 18 && r.medalOpen && r.look == 'plain' && r.bigOpen && !r.bigNow && !r.backNew && (await K.raw()) == old && (await K.bans()).length == 0, {look:r.look});
  await p.tap('[data-gp=help]'); await p.waitForTimeout(200); r = await K.card(); s = await backs(p);
  ok('the first page fits on a phone with seven card backs and names no key', s.s == 'plain1,fern1,acorn1,star1,trail1,crown1,medal1' && s.one && s.in && r.sh <= r.ch + 1 && !/or B/.test(r.txt), {s, sh:r.sh, ch:r.ch});
  await p.tap('[data-sk=medal]'); await p.waitForTimeout(200); r = await K.H('return g'); ok('a tap puts the Medal back on', r.look == 'medal' && r.rec.sk == 'medal', r.look);
  if (shot) await p.screenshot({path:shot.replace('.png','-p1.png')});
  await p.tap('[data-tab="3"]'); await p.waitForTimeout(200); r = await K.card(); s = await p.evaluate(() => document.querySelector('[data-gp=mm-mback]').textContent); ok('the Medals page fits on a phone and says the back is open', /is open/.test(s) && r.sh <= r.ch + 1 && !/with G/.test(r.txt), {s, sh:r.sh, ch:r.ch});
  await p.tap('[data-tab="2"]'); await p.waitForTimeout(200); r = await K.card(); s = await bigs(p); ok('the Two Players page fits on a phone with the open big table', s.s == '011,110' && s.one && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  await p.tap('[data-big="1"]'); await p.waitForTimeout(200); s = await bigs(p); r = await K.card(); ok('a tap puts it on and the page still fits', s.s == '010,111' && (await K.rec()).db === 1 && r.sh <= r.ch + 1, s);
  if (shot) await p.screenshot({path:shot.replace('.png','-p2.png')});
  await p.tap('[data-gp=mm-duelgo]'); await p.waitForTimeout(1400); r = await K.H('return g'); s = await fits(p); ok('a big game on the phone: 30 Medal-backed cards inside the table', r.st == 'play' && r.NP == 15 && s.n == 30 && s.in && r.look == 'medal', s);
  if (shot) await p.screenshot({path:shot.replace('.png','-p3.png')});
  const c0 = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].findIndex(c => !c.dataset.o)); await p.tap('[data-gp=mm-card]:nth-child(' + (c0 + 1) + ')'); await p.waitForTimeout(200); r = await K.H('return g'); ok('a tap flips a card on the big table', r.open == 1, r.open);
  await p.tap('[data-gp=mm-pause]'); await p.waitForTimeout(500); await p.tap('[data-gp=mm-give]'); await p.waitForTimeout(200); r = await K.H('return g'); s = await giveB();
  ok('a tap on End the game asks: Sure? Tap again, inside the table', r.st == 'pause' && r.arm && s.t == 'Sure? Tap again' && (await K.inside()), s);
  if (shot) await p.screenshot({path:shot.replace('.png','-p4.png')});
  await p.tap('[data-gp=mm-give]'); await p.waitForTimeout(250); r = await K.H('return g'); ok('the second tap ends it, not counted', r.st == 'done' && r.gave && /GAME ENDED/.test(await K.scr()) && (await K.rec()).dg == 20 && (await K.inside()), r.st);
  const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', !bad.length, bad.slice(0, 4)); await b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
