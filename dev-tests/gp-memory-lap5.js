// Games Polish, lap 5: Memory Match (47i). Six medals read from the records players already have, a Medals page, the Night Table for 6 medal points (nt),
// End the walk / End the game on the pause screen of the Long Trail and Two Players, banners wait in a line. Usage: node -r ./dev-tests/disk-serve.js dev-tests/gp-memory-lap5.js [shot.png]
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
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk), blk.match(/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/gu));
 ok('the medal and give-up lines never name api.over, api.score, api.stat or api.edu', !/(medNews|ptsNews|ban|banShow|giveUp|duelQuit|feltPaint)=\([^\n]*api\.(over|score|stat|edu)/.test(blk));

 // ---------- A: desktop, an old player's record ----------
 { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); const K = kit(p, app); let r, s, fp, rec, m;
  const oldO = {g:4, pf:0, pr:20, st:2, bs:{'8':200}, bm:{'8':30}, bt:{'8':61}, sk:'fern', ps:'forest', tb:300, tt:2, tg:4, dg:0, d1:0, d2:0, d0:0, dp:0, dr:0}, old = JSON.stringify(oldO);
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), old); await K.open(); r = await K.H('return g'); s = await K.night();
  ok('an old record loads unchanged and is not rewritten; no medals, no points, the green table', (await K.raw()) == old && r.mpts == 0 && Object.values(r.md).join('') == '000000' && !r.nightOpen && !r.nightOn && s.d == '0' && s.bg == 'rgb(23, 96, 74)' && !s.img, {md:r.md, s});
  ok('six medals with three rising limits each, 6 points for the Night Table', r.MDS.length == 6 && r.MDS.every(e => e.lim.length == 3 && e.lim[0] < e.lim[1] && e.lim[1] < e.lim[2]) && r.MDS.map(e => e.k).join() == 'g,pf,st,bs,tb,dg' && r.N_NEED == 6 && r.MDS[4].lim.join() == r.TMED.join(), r.MDS);
  await p.click('[data-gp=help]'); await p.waitForTimeout(150);
  s = await p.evaluate(() => { const t = [...document.querySelectorAll('[data-gp=card] [data-tab]')]; const y = t.map(e => Math.round(e.getBoundingClientRect().top)); return {n:t.map(e => e.textContent).join(), one:y.every(v => v == y[0])}; });
  ok('four tabs on one line', s.n == 'How to play,Long Trail,Two Players,Medals' && s.one, s);
  for (const i of [0, 1, 2]) { await p.click('[data-tab="' + i + '"]'); await p.mouse.move(5, 5); await p.waitForTimeout(120); r = await K.card(); ok('old page ' + i + ' still fits', r.sh <= r.ch + 1, {sh:r.sh, ch:r.ch}); }
  await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await K.card(); m = await K.meds();
  ok('the Medals page: six rows with their values, empty places, limits, 0 points, a shut switch with a picture, and it fits', r.tab == '0,0,0,1' && m && m.rows == 'g:0:4:000 pf:0:0:000 st:0:2:000 bs:0:200:000 tb:0:300:000 dg:0:0:000' && m.svg == 6 && m.pts == '0' && m.open == '0' && m.on == '0' && m.pic && !m.bad && m.lims == '5/20/50 1/5/15 3/4/6 300/500/650 1,000/2,500/5,000 1/5/15' && /Opens at 6 medal points \(you have 0\)/.test(r.txt) && /can be ended from the pause screen \(or with G\)/.test(r.txt) && r.sh <= r.ch + 1, {m, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a1.png'), clip:await K.clip()});
  await p.click('[data-gp=mm-night]'); await p.waitForTimeout(120); s = await K.night(); ok('the shut switch is dead to a click', (await K.raw()) == old && s.d == '0');
  const seen = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); r = await K.card(); seen.push(r.inside ? r.foc : 'OUT'); }
  ok('Tab goes round the Medals page and skips the shut switch', seen.join() == 'tab0,tab1,tab2,tab3,gotit,tab0,tab1', seen.join());
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // a real game: Row Maker in play, then four medals and the Night Table at the end
  const tix0 = await K.tix(); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g'); ok('a table of 16 cards is dealt', r.st == 'play' && r.NP == 8, r.st);
  fp = await K.pairs(); for (let i = 0; i < 3; i++) await K.flip2(fp[i][0], fp[i][1]); await p.waitForTimeout(150); r = await K.H('return g'); s = await K.bans();
  ok('the third pair in a row says BRONZE MEDAL: ROW MAKER at once', r.md.st == 1 && r.md0.st == 1 && s.length == 1 && /^1\|BRONZE MEDAL: ROW MAKER~Most pairs in a row: 3$/.test(s[0]) && r.newMd.st == 'Bronze medal: Row Maker', {s, md:r.md});
  ok('the score is the old one (1,000 less 25 a move)', (await K.live()) == 925, await K.live());
  if (shot) await p.screenshot({path:shot.replace('.png','-a2.png'), clip:await K.clip()});
  for (let i = 3; i < 8; i++) await K.flip2(fp[i][0], fp[i][1]);
  const all = new Set(); let most = 0; for (let i = 0; i < 60; i++) { const q = await K.bans(); most = Math.max(most, q.length); q.forEach(x => all.add(x)); if (i == 5 && shot) await p.screenshot({path:shot.replace('.png','-a3.png'), clip:await K.clip()}); await p.waitForTimeout(200); }
  const names = [...all].map(x => x.replace(/^(\d)\|(.*)~.*$/, '$1 $2'));
  ok('seven banners, one at a time, none dropped', most == 1 && names.join(';') == '1 BRONZE MEDAL: ROW MAKER;2 SILVER MEDAL: ROW MAKER;3 GOLD MEDAL: ROW MAKER;1 BRONZE MEDAL: TABLE CLEARER;1 BRONZE MEDAL: PERFECT MEMORY;3 GOLD MEDAL: SHARP EYE;0 NEW: THE NIGHT TABLE' && (await K.bans()).length == 0, {most, names});
  r = await K.H('return g'); rec = await K.rec(); s = await K.scr(); const nt = await K.night();
  ok('the medals: 8 points, the Night Table on', r.md.g == 1 && r.md.pf == 1 && r.md.st == 3 && r.md.bs == 3 && r.mpts == 8 && r.nightOpen && r.nightOn && r.nightNew && nt.d == '1' && nt.bg == 'rgb(38, 62, 87)' && nt.img, {md:r.md, nt});
  ok('the end screen: 4 new medals, the Night Table, the new pictures, all inside the table', /PERFECT MEMORY/.test(s) && /4 new medals/.test(s) && /New: the Night Table/.test(s) && /New pictures: Camp/.test(s) && /New best score/.test(s) && (await K.inside()), s);
  ok('only nt was added to the record file; the records are the real ones', Object.keys(rec).sort().join() == Object.keys(oldO).concat('nt').sort().join() && rec.nt === 1 && rec.g == 5 && rec.pf == 1 && rec.st == 8 && rec.bs['8'] >= 780 && rec.tb == 300 && rec.sk == 'fern', rec);
  ok('tickets were paid as always and no game is saved', (await K.tix()) > tix0 && (await K.saved()) == null, {t:await K.tix(), tix0});
  if (shot) await p.screenshot({path:shot.replace('.png','-a4.png'), clip:await K.clip()});
  // the switch
  await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(150); await p.click('[data-tab="3"]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); r = await K.card(); m = await K.meds();
  ok('the Medals page now: steps filled, 8 points, the switch open and on, and it fits', m.rows == 'g:1:5:100 pf:1:1:100 st:3:8:111 bs:3:' + rec.bs['8'] + ':111 tb:0:300:000 dg:0:0:000' && m.pts == '8' && m.open == '1' && m.on == '1' && r.sh <= r.ch + 1, {m, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a5.png'), clip:await K.clip()});
  await p.click('[data-gp=mm-night]'); await p.mouse.move(5, 5); await p.waitForTimeout(150); m = await K.meds(); s = await K.night(); rec = await K.rec(); ok('a click switches the Night Table off', m.on == '0' && s.d == '0' && s.bg == 'rgb(23, 96, 74)' && rec.nt === 0, {m, s});
  for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await K.card(); await p.keyboard.press('Enter'); await p.waitForTimeout(150); m = await K.meds(); s = await K.night(); r = await K.card();
  ok('Tab reaches the open switch and Enter switches it on, keeping the focus', m.on == '1' && s.d == '1' && r.foc == 'mm-night' && (await K.rec()).nt === 1, {m, foc:r.foc});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // a reload
  const before = await K.raw(); await K.close(); await p.reload(); await p.waitForTimeout(2500); await K.open(); r = await K.H('return g'); s = await K.night();
  ok('after a reload: the record is as it was, the Night Table is on, nothing is announced again', (await K.raw()) == before && r.nightOn && s.d == '1' && r.mpts == 8 && JSON.stringify(r.md) == JSON.stringify(r.md0) && (await K.bans()).length == 0 && !Object.keys(r.newMd).length, {md:r.md, md0:r.md0});
  if (shot) await p.screenshot({path:shot.replace('.png','-a6.png'), clip:await K.clip()});
  // Memory Match itself has no way to end from the pause
  await p.keyboard.press('Space'); await p.waitForTimeout(300); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250); await K.H('h.pause()'); await p.waitForTimeout(450);
  s = await p.evaluate(() => !!document.querySelector('[data-gp=mm-give]')); await p.keyboard.press('g'); await p.waitForTimeout(120); r = await K.H('return {st:g.st, can:g.canGive, gv:h.give()}');
  ok('a paused Memory Match game has no End button and G does nothing', !s && r.st == 'pause' && !r.can && r.gv === false, r);
  await p.keyboard.press('Space'); await p.waitForTimeout(450); r = await K.H('return g'); ok('Space goes on', r.st == 'play' && r.found == 1, r.st);
  await K.close(); const sv = JSON.parse(await K.saved()); ok('the saved game has the old eight fields', sv && Object.keys(sv).sort().join() == 'NP,bst,deck,el,matched,moves,probs,st', sv);
  await K.open(); await p.evaluate(() => { const x = [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /Resume/.test(x.textContent)); x.click(); }); await p.waitForTimeout(300); r = await K.H('return g'); ok('and resumes', r.st == 'play' && r.found == 1, r.st);
  // the Long Trail: End the walk
  const live0 = await K.live(), tix1 = await K.tix(); await K.H('h.trailGo()'); await p.waitForTimeout(300); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250);
  await K.H('h.pause()'); await p.waitForTimeout(60); r = await K.H('return {can:g.canGive, gv:h.give(), st:h.gp().st}'); ok('End the walk is refused in the first moment of a pause', r.can && r.gv === false && r.st == 'pause', r);
  s = await p.evaluate(() => { const x = document.querySelector('[data-gp=mm-give]'); return x && x.textContent; }); const ps = await K.scr();
  ok('the pause screen of a walk has End the walk and names G, all inside', s == 'End the walk' && /G ends the walk/.test(ps) && (await K.inside()), {s, ps});
  if (shot) await p.screenshot({path:shot.replace('.png','-a7.png'), clip:await K.clip()});
  await p.waitForTimeout(400); await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await K.H('return g'); s = await K.scr(); rec = await K.rec();   /* 49x: End asks twice */
  ok('G ends the walk: WALK ENDED with its points, the best score kept', r.st == 'done' && r.gave && !r.paused && /WALK ENDED/.test(s) && /Score 100/.test(s) && /Best on the Long Trail: 300/.test(s) && rec.tb == 300 && rec.tg == 5 && (await K.inside()), {s, rec});
  if (shot) await p.screenshot({path:shot.replace('.png','-a8.png'), clip:await K.clip()});
  await p.waitForTimeout(750); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g'); ok('Walk again starts a fresh walk', r.st == 'play' && r.trail && r.trail.score == 0 && !r.gave, r.trail);
  await K.H('h.set({tscore:940})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250); r = await K.H('return g'); s = await K.bans();
  ok('the old Long Trail medal still has its own banner, and it counts as a medal point', r.medT == 1 && r.md.tb == 1 && r.mpts == 9 && s.length == 1 && /^1\|BRONZE MEDAL~Long Trail: 1,000 points$/.test(s[0]), {s, pts:r.mpts});
  await K.H('h.pause()'); await p.waitForTimeout(450); await K.wn(); await p.click('[data-gp=mm-give]'); await p.waitForTimeout(100); await p.click('[data-gp=mm-give]'); await p.waitForTimeout(200); r = await K.H('return g'); s = await K.scr();
  ok('a click on End the walk ends it too, with the new medal on the end screen', r.st == 'done' && r.gave && /WALK ENDED/.test(s) && /New medal: Bronze/.test(s) && (await K.rec()).tb == 1040, s);
  ok('a walk pays nothing and saves no game', (await K.live()) == live0 && (await K.tix()) == tix1, {l:await K.live(), live0});
  // Two Players: End the game, then a whole game for Good Sport
  await p.waitForTimeout(3000); await K.H('h.duelGo()'); await p.waitForTimeout(1300); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250); await K.H('h.pause()'); await p.waitForTimeout(450);
  s = await p.evaluate(() => { const x = document.querySelector('[data-gp=mm-give]'); return x && x.textContent; }); ok('the pause screen of Two Players has End the game', s == 'End the game' && /G ends the game/.test(await K.scr()), s);
  await p.keyboard.press('Shift+G'); await p.waitForTimeout(100); await p.keyboard.press('Shift+G'); await p.waitForTimeout(200); r = await K.H('return g'); s = await K.scr(); rec = await K.rec();
  ok('capital G ends the game: GAME ENDED, not counted', r.st == 'done' && r.gave && /GAME ENDED/.test(s) && /Player 1: 1 pair · Player 2: 0 pairs|Player 1: 0 pairs · Player 2: 1 pair/.test(s) && /not counted/.test(s) && rec.dg == 0 && rec.d1 == 0 && rec.d2 == 0 && r.md.dg == 0 && (await K.inside()), {s, rec});
  if (shot) await p.screenshot({path:shot.replace('.png','-a9.png'), clip:await K.clip()});
  await p.waitForTimeout(750); await K.H('h.duelGo()'); await p.waitForTimeout(1300); fp = await K.pairs(); for (const q of fp) await K.flip2(q[0], q[1]); await p.waitForTimeout(400); s = await K.bans(); r = await K.H('return g');
  ok('a finished game is the first Good Sport step, with a banner', r.md.dg == 1 && r.mpts == 10 && s.length == 1 && /^1\|BRONZE MEDAL: GOOD SPORT~Two Players games: 1$/.test(s[0]), {s, md:r.md});
  await p.waitForTimeout(1000); s = await K.scr(); ok('and the end screen says so, inside the table', /PLAYER [12] WINS/.test(s) && /New: Bronze medal: Good Sport/.test(s) && (await K.inside()), s);
  ok('Two Players paid nothing', (await K.live()) == live0 && (await K.tix()) == tix1);
  await K.close(); const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', !bad.length, bad.slice(0, 4)); await b.close(); }

 // ---------- B: phone ----------
 { const {b, p, errs, app} = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const K = kit(p, app); let r, s, m;
  await p.evaluate(() => localStorage.setItem('wl-memory-rec', '{"g":7,')); await K.open(); r = await K.H('return g');
  ok('a record file that cannot be read gives no medals and is left alone', r.recBad && r.mpts == 0 && !r.nightOn && (await K.raw()) == '{"g":7,', r.md);
  await p.tap('[data-gp=help]'); await p.waitForTimeout(200); await p.tap('[data-tab="3"]'); await p.waitForTimeout(200); r = await K.card(); m = await K.meds();
  ok('the Medals page says so and fits on a phone', m && m.bad && m.pts == '0' && m.open == '0' && r.sh <= r.ch + 1 && (await K.raw()) == '{"g":7,', {m, sh:r.sh, ch:r.ch});
  await p.tap('[data-gp=gotit]'); await p.waitForTimeout(200); await K.close();
  const old = JSON.stringify({g:60, pf:20, pr:900, st:7, bs:{'6':720, '8':700}, bm:{}, bt:{}, sk:'plain', ps:'camp', tb:6200, tt:4, tg:9, dg:20, d1:9, d2:9, d0:2, dp:8, dr:5});
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), old); await K.open(); r = await K.H('return g'); s = await K.night();
  ok('old records worth 18 points open the Night Table but leave it off, and are not rewritten', r.mpts == 18 && r.nightOpen && !r.nightOn && s.d == '0' && (await K.raw()) == old && (await K.bans()).length == 0, {pts:r.mpts, s});
  await p.tap('[data-gp=help]'); await p.waitForTimeout(200); await p.tap('[data-tab="3"]'); await p.waitForTimeout(200); r = await K.card(); m = await K.meds();
  ok('the full Medals page fits on a phone', m.rows == 'g:3:60:111 pf:3:20:111 st:3:7:111 bs:3:720:111 tb:3:6200:111 dg:3:20:111' && m.pts == '18' && m.open == '1' && m.on == '0' && r.sh <= r.ch + 1, {m, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-p1.png')});
  await p.tap('[data-gp=mm-night]'); await p.waitForTimeout(200); m = await K.meds(); s = await K.night(); const rec = await K.rec();
  ok('a tap switches the Night Table on; only nt is new in the file', m.on == '1' && s.d == '1' && rec.nt === 1 && Object.keys(rec).sort().join() == Object.keys(JSON.parse(old)).concat('nt').sort().join() && rec.g == 60 && rec.tb == 6200, {m, rec});
  await p.tap('[data-gp=gotit]'); await p.waitForTimeout(200); await p.tap('[data-gp=mm-trail]'); await p.waitForTimeout(400); r = await K.H('return g'); ok('a walk starts on the Night Table', r.st == 'play' && r.trail && (await K.night()).d == '1', r.st);
  if (shot) await p.screenshot({path:shot.replace('.png','-p2.png')});
  await p.tap('[data-gp=mm-pause]'); await p.waitForTimeout(500); ok('the phone pause screen fits with End the walk', (await K.inside()) && !/G ends/.test(await K.scr()), await K.scr());
  if (shot) await p.screenshot({path:shot.replace('.png','-p3.png')});
  await p.tap('[data-gp=mm-give]'); await p.waitForTimeout(100); await p.tap('[data-gp=mm-give]'); await p.waitForTimeout(250); r = await K.H('return g'); s = await K.scr(); ok('a tap on End the walk ends it', r.st == 'done' && r.gave && /WALK ENDED/.test(s) && (await K.inside()) && (await K.rec()).tb == 6200, s);
  const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', !bad.length, bad.slice(0, 4)); await b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
