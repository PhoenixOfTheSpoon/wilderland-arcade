// Games Polish, lap 4: Memory Match (45m). Long Trail medals read from the best score players already have (tb), the Crown card back (gold),
// Tab stays inside the card, H closes it, ONE MISS LEFT. Usage: node -r ./dev-tests/disk-serve.js dev-tests/gp-memory-lap4.js [shot.png]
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
   inside: () => p.evaluate(() => { const o = document.querySelector('[data-gp=mm-screen]').getBoundingClientRect(); return [...document.querySelectorAll('[data-gp=mm-screen] *')].every(x => { const q = x.getBoundingClientRect(); return q.left >= o.left - 1 && q.right <= o.right + 1 && q.top >= o.top - 1 && q.bottom <= o.bottom + 1; }); }),
   pairs: async () => { const g = await H('return g'); const op = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => !!c.dataset.o)); const by = {}; g.deck.forEach((v, i) => { if (!op[i]) (by[v] = by[v] || []).push(i); }); return Object.values(by).filter(a => a.length == 2); },
   flip2: async (a, b) => { await p.evaluate(x => { const h = window.Arcade._dbg.memory; h.flip(x[0]); h.flip(x[1]); }, [a, b]); await p.waitForTimeout(40); } }; };
 const src = fs.readFileSync(__dirname + '/../games-board.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('memory'"), src.indexOf("A.register('2048'"));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk), blk.match(/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/gu));
 ok('the medal lines never name api.over, api.score, api.stat or api.edu', !/(medPop|tRec|tBest)=\([^\n]*api\.(over|score|stat|edu)/.test(blk));

 // ---------- A: desktop, an old player's record ----------
 { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); const K = kit(p, app); let r, s, fp, rec;
  const old = JSON.stringify({g:3, pf:1, pr:20, st:4, bs:{'8':500}, bm:{'8':14}, bt:{'8':61}, sk:'fern', ps:'forest', tb:300, tt:2, tg:4, dg:1, d1:1, d2:0, d0:0, dp:6, dr:3});
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), old); await K.open(); r = await K.H('return g');
  ok('an old record loads unchanged and is not rewritten', (await K.raw()) == old && r.rec.tb == 300 && r.look == 'fern' && r.medT == 0 && !r.crown && r.TMED.join() == '1000,2500,5000', r.rec);
  s = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-trail]'); return {med:t.dataset.med, svg:t.querySelectorAll('svg').length}; });
  ok('with no medal the Long Trail button shows none', s.med == '0' && s.svg == 0, s);
  // the card: H, Tab ring
  await p.keyboard.press('h'); await p.waitForTimeout(60); await p.keyboard.press('h'); await p.waitForTimeout(100); ok('H straight after H does not close the card (0.35 s)', !!(await K.card()));
  const seen = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); r = await K.card(); seen.push(r.inside ? r.foc : 'OUT'); }
  ok('Tab goes round inside the card and skips the shut buttons', seen.join() == 'tab0,tab1,tab2,ps-forest,sk-plain,sk-fern,gotit,tab0,tab1,tab2,ps-forest,sk-plain', seen.join());
  s = await p.evaluate(() => { const a = document.activeElement; return {m:a.matches(':focus-visible'), o:getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth}; }); ok('the button the keyboard is on has a ring', s.m && s.o == 'solid 3px', s);
  if (shot) await p.screenshot({path:shot.replace('.png','-a1.png'), clip:await K.clip()});
  await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); r = await K.card(); ok('Shift+Tab goes back round to Got it', r.foc == 'gotit' && r.inside, r.foc);
  r = await K.card(); ok('the How to play page names the keys and fits', /H opens or closes this card, Tab walks it\./.test(r.txt) && r.sh <= r.ch + 1, {sh:r.sh, ch:r.ch});
  await p.waitForTimeout(300); await p.keyboard.press('h'); await p.waitForTimeout(120); r = await K.H('return g'); ok('H closes the card, the game stays where it was', !r.help && r.st == 'ready', r.st);
  await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('Shift+H'); await p.waitForTimeout(120); ok('capital H closes it too', !(await K.card()));
  await p.click('[data-gp=help]'); await p.waitForTimeout(120); await p.click('[data-tab="1"]'); await p.waitForTimeout(150); r = await K.card();
  s = await p.evaluate(() => { const m = document.querySelector('[data-gp=mm-tmed]'); return m && {medal:m.dataset.medal, t:[...m.querySelectorAll('[data-tier]')].map(e => e.dataset.tier + ':' + e.dataset.got + ':' + e.textContent).join(), svg:m.querySelectorAll('svg').length}; });
  ok('the Long Trail page shows three empty medal places with their scores and fits', s && s.medal == '0' && s.t == '1:0:Bronze 1,000,2:0:Silver 2,500,3:0:Gold 5,000' && s.svg == 3 && /gold opens the Crown card back/.test(r.txt) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); } r = await K.card(); ok('Tab stays inside the Long Trail page as well', r.inside, r.foc);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // bronze in play
  const live0 = await K.live(), tix0 = await K.tix();
  await p.click('[data-gp=mm-trail]'); await p.waitForTimeout(300); await K.H('h.set({tscore:940})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250);
  r = await K.H('return g'); rec = await K.rec(); s = await p.evaluate(() => { const m = document.querySelector('[data-gp=mm-medpop]'); return m && {tier:m.dataset.tier, txt:m.textContent, svg:m.querySelectorAll('svg').length}; });
  ok('crossing 1,000 points gives the bronze medal at once, with a banner', r.trail.score == 1040 && r.trail.med == 1 && r.medT == 1 && s && s.tier == '1' && /BRONZE MEDAL/.test(s.txt) && /Long Trail: 1,000 points/.test(s.txt) && s.svg == 1, {t:r.trail, s});
  ok('the best score moved with it, nothing else did, and no new field was written', rec.tb == 1040 && rec.sk == 'fern' && rec.g == 3 && rec.tt == 2 && Object.keys(rec).sort().join() == Object.keys(JSON.parse(old)).sort().join(), rec);
  if (shot) await p.screenshot({path:shot.replace('.png','-a2.png'), clip:await K.clip()});
  await K.H('h.set({left:2})'); await K.flip2(fp[1][0], fp[2][0]); await p.waitForTimeout(200); s = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-pop]')].map(e => e.textContent).join());
  r = await K.H('return g'); ok('the miss before the last one says ONE MISS LEFT', /ONE MISS LEFT/.test(s) && r.trail.left == 1, {s, left:r.trail.left});
  await p.waitForTimeout(800); await K.flip2(fp[1][0], fp[2][0]); await p.waitForTimeout(1000); s = await K.scr();
  ok('the end screen names the new medal and the next one, with a drawn medal', /END OF THE TRAIL/.test(s) && /New medal: Bronze/.test(s) && /Bronze medal · Silver medal at 2,500 points/.test(s) && (await p.evaluate(() => { const m = document.querySelector('[data-gp=mm-smed]'); return m && m.dataset.tier == '1' && m.querySelectorAll('svg').length == 1; })) && (await K.inside()), s);
  s = await p.evaluate(() => { const t = document.querySelector('[data-gp=mm-trail]'); return {med:t.dataset.med, svg:t.querySelectorAll('svg').length}; }); ok('the Long Trail button now carries the medal', s.med == '1' && s.svg == 1, s);
  if (shot) await p.screenshot({path:shot.replace('.png','-a3.png'), clip:await K.clip()});
  // gold and the Crown
  await p.waitForTimeout(700); await K.H('h.trailGo()'); await p.waitForTimeout(300); await K.H('h.set({tscore:4950})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(250);
  r = await K.H('return g'); rec = await K.rec(); s = await p.evaluate(() => { const m = document.querySelector('[data-gp=mm-medpop]'); return m && {tier:m.dataset.tier, txt:m.textContent}; });
  ok('crossing 5,000 gives gold and the Crown card back, put on', r.medT == 3 && r.crown && r.trail.med == 3 && r.trail.crown == 1 && rec.sk == 'crown' && r.look == 'crown' && rec.tb == 5050 && s && s.tier == '3' && /GOLD MEDAL/.test(s.txt) && /New card back: Crown/.test(s.txt), {t:r.trail, rec, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-a4.png'), clip:await K.clip()});
  // finish the table: the cleared-table banner and the next table wear the Crown
  for (let i = 1; i < fp.length; i++) await K.flip2(fp[i][0], fp[i][1]); await p.waitForTimeout(1900); r = await K.H('return g');
  s = await p.evaluate(() => { const c = document.querySelector('[data-gp=mm-card]'); return c.innerHTML.includes('rgb(122, 46, 58)') || c.innerHTML.includes('#7A2E3A'); });
  ok('the next table is dealt with the Crown back', r.st == 'play' && r.trail.tn == 1 && r.NP == 8 && s, {st:r.st, tn:r.trail.tn, s});
  if (shot) await p.screenshot({path:shot.replace('.png','-a5.png'), clip:await K.clip()});
  await K.H('h.set({left:1})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[1][0]); await p.waitForTimeout(1000); s = await K.scr();
  ok('the end screen: New medal: Gold, the Crown, no next medal, all inside the table', /New medal: Gold/.test(s) && /New card back: Crown/.test(s) && !/medal at/.test(s) && (await K.inside()), s);
  if (shot) await p.screenshot({path:shot.replace('.png','-a6.png'), clip:await K.clip()});
  ok('no score, no tickets, no saved game', (await K.live()) == live0 && (await K.tix()) == tix0 && (await K.saved()) == null, {live:await K.live(), live0});
  // a worse walk lowers nothing
  const tb1 = (await K.rec()).tb; await p.waitForTimeout(700); await K.H('h.trailGo()'); await p.waitForTimeout(300); await K.H('h.set({left:1})'); fp = await K.pairs(); await K.flip2(fp[0][0], fp[1][0]); await p.waitForTimeout(1000); s = await K.scr(); rec = await K.rec(); r = await K.H('return g');
  ok('a worse walk lowers nothing and still shows the gold', rec.tb == tb1 && rec.sk == 'crown' && r.medT == 3 && /Gold medal on the Long Trail/.test(s) && !/New medal/.test(s), {s, tb:rec.tb});
  await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(150); r = await K.card(); s = await p.evaluate(() => { const m = document.querySelector('[data-gp=mm-tmed]'); return m && m.dataset.medal + ':' + [...m.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join(''); });
  ok('the Long Trail page shows all three medals and fits', r.tab == '0,1,0' && s == '3:111' && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a7.png'), clip:await K.clip()});
  await p.click('[data-tab="0"]'); await p.waitForTimeout(150); r = await K.card(); s = await p.evaluate(() => { const row = [...document.querySelectorAll('[data-gp=card] [data-sk]')]; const y = row.map(e => Math.round(e.getBoundingClientRect().top)); return {s:row.map(e => e.dataset.sk + e.dataset.ok).join(), one:y.every(v => v == y[0]), use:row[5].textContent}; });
  ok('six card backs on one line, the Crown in use, and the page fits', s.s == 'plain1,fern1,acorn0,star0,trail0,crown1' && s.one && /Crown.*In use/.test(s.use) && r.sh <= r.ch + 1, {s, sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-a8.png'), clip:await K.clip()});
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  // Memory Match as before, saved, and after a reload
  await p.evaluate(() => { const x = [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /Memory Match/.test(x.textContent)); x.click(); }); await p.waitForTimeout(300);
  fp = await K.pairs(); await K.flip2(fp[0][0], fp[0][1]); await p.waitForTimeout(350); r = await K.H('return g'); ok('Memory Match scores as before', r.st == 'play' && !r.trail && r.found == 1 && (await K.live()) == 975, {live:await K.live()});
  await K.close(); const sv = JSON.parse(await K.saved()); ok('and is saved with the old fields', sv && Object.keys(sv).sort().join() == 'NP,bst,deck,el,matched,moves,probs,st', sv);
  const before = await K.raw(); await p.reload(); await p.waitForTimeout(2500); await K.open(); r = await K.H('return g'); s = await K.scr();
  ok('after a reload: the saved table waits, the record, the medal and the Crown are still there', r.st == 'saved' && /WELCOME BACK/.test(s) && (await K.raw()) == before && r.medT == 3 && r.look == 'crown', {st:r.st});
  await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await K.H('return g'); ok('Resume brings it back', r.st == 'play' && r.found == 1 && JSON.stringify(r.deck) == JSON.stringify(sv.deck), r.st);
  await K.close(); const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', !bad.length, bad.slice(0, 4)); await b.close(); }

 // ---------- B: phone, a player who already had a gold score before this build ----------
 { const {b, p, errs, app} = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const K = kit(p, app); let r, s;
  const old = JSON.stringify({g:6, sk:'plain', ps:'camp', tb:6200, tt:4, tg:9, bs:{}, bm:{}, bt:{}});
  await p.evaluate(o => localStorage.setItem('wl-memory-rec', o), old); await K.open(); r = await K.H('return g');
  ok('an old best of 6,200 is gold at once; the Crown is open but not put on, the record not rewritten', r.medT == 3 && r.crown && r.look == 'plain' && (await K.raw()) == old, {m:r.medT, look:r.look});
  ok('the phone start screen fits with the medal on the button', (await K.inside()) && (await p.evaluate(() => document.querySelector('[data-gp=mm-trail]').dataset.med)) == '3');
  if (shot) await p.screenshot({path:shot.replace('.png','-p0.png')});
  await p.tap('[data-gp=help]'); await p.waitForTimeout(200); r = await K.card(); ok('the How to play page fits on a phone', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
  await p.tap('[data-sk=crown]'); await p.waitForTimeout(200); r = await K.H('return g'); ok('a tap puts the Crown on', r.look == 'crown' && r.rec.sk == 'crown', r.look);
  if (shot) await p.screenshot({path:shot.replace('.png','-p1.png')});
  await p.tap('[data-tab="1"]'); await p.waitForTimeout(200); r = await K.card(); ok('the Long Trail page fits on a phone', r && r.tab == '0,1,0' && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
  if (shot) await p.screenshot({path:shot.replace('.png','-p2.png')});
  await p.tap('[data-gp=mm-trailgo]'); await p.waitForTimeout(1200); r = await K.H('return g'); ok('a tap starts the walk', r.st == 'play' && r.trail && r.NP == 6, r.st);
  const bad = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', !bad.length, bad.slice(0, 4)); await b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
