// Games Polish, lap 5: Reaction Test (47o). Six medals read from the old records (no announcement for old bests), the Medals page, the Owl for 6 medal
// points and its switch (the one new field, ow), End this test between rounds of the side tests, the Reaction Test's own score unchanged, a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.reaction, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('reaction')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=rx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=rx-ok]').getBoundingClientRect();
   const tops = l => new Set([...l].map(e => Math.round(e.getBoundingClientRect().top))).size, md = c.querySelector('[data-gp=rx-pmed],[data-gp=rx-tmed]'), mr = md && md.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= r.bottom + 1 && o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), skTops:tops(c.querySelectorAll('[data-sk]')),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), cut:[...c.querySelectorAll('[data-sk]')].filter(e => [...e.children].some(x => x.getBoundingClientRect().right > e.getBoundingClientRect().right + .5 || x.getBoundingClientRect().left < e.getBoundingClientRect().left - .5)).map(e => e.dataset.sk).join(),
     crownTxt:(c.querySelector('[data-sk=crown]') || {}).textContent, med:md ? md.dataset.gp + md.dataset.medal + ':' + [...md.querySelectorAll('[data-tier]')].map(e => e.dataset.tier + e.dataset.got + e.textContent).join() : null, medIn:md ? mr.left >= r.left && mr.right <= r.right + .5 && md.scrollWidth <= md.clientWidth + 1 && mr.height < 34 * r.width / 452 : null, medDbg:md ? [mr.left, r.left, mr.right, r.right, md.scrollWidth, md.clientWidth, mr.height] : null, medTxt:md ? md.textContent : '',
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : 'tab-' + e.dataset.tab)).join()}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=rx-card]'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['reaction'] || null)`);
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-react-rec'));
 const tix = q => q.evaluate(`${app}.P.tickets`);
 const pic = async (q, B, i) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+i+'.png'), clip:clip(B)}); };
 const keys = o => Object.keys(o).sort().join();
 // one whole game through the hook: times T (ms), in Lantern Pick the right lantern is pressed
 const game = async (Hx, q, T, mode, each) => { await q.keyboard.press(' '); await q.waitForTimeout(80);
   for (let i = 0; i < T.length; i++) { await Hx('h.go(1); h.set({ago:' + T[i] + '}); ' + (mode == 'p' ? 'h.press(1);' : '') + ' return 1'); if (mode != 'p') await q.keyboard.press(' '); await q.waitForTimeout(80); if (each) await each(i); if (i < T.length - 1) { await q.keyboard.press(' '); await q.waitForTimeout(80); } } };
 const src = fs.readFileSync('games-skill.js', 'utf8'), blk = src.slice(src.indexOf("A.register('reaction'"), src.indexOf("A.register('typing'"));
 ok('no emoji or symbol characters in the Reaction Test code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, t:W.items[0][1], x:W.items[0][2], b:window.WL_BUILD}; });
 ok("What's New: the label is the build's and no item has symbol characters in its text", wn.v == wn.b && (await p.evaluate(() => window.WLQ.WN.items.some(i => /Reaction Test: six medals and the Owl/.test(i[1]) && !/[^\x00-\x7F]/.test(i[1] + i[2])))), wn);
 const mpage = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), m = c.querySelector('[data-gp=rx-meds]'); if (!m) return null; const o = c.querySelector('[data-gp=rx-owl]'), pt = c.querySelector('[data-gp=rx-mpts]');
   return {rows:[...m.children].map(e => e.dataset.md + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got + x.textContent).join('/')).join(), inside:[...m.children].every(e => { const b = e.getBoundingClientRect(); return b.left >= r.left && b.right <= r.right + .5 && e.scrollWidth <= e.clientWidth + 1; }), cutTxt:[...m.querySelectorAll('div')].filter(e => e.style.textOverflow && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent).join('|'),
     pts:pt && pt.dataset.pts, ptsTxt:pt && pt.parentNode.textContent, owl:o && {tag:o.tagName, open:o.dataset.open, on:o.dataset.on, live:o.dataset.live || '', txt:o.textContent}, pic:!!c.querySelector('[data-gp=rx-opic]'), give:(c.querySelector('[data-gp=rx-give]') || {}).textContent, tabTops:new Set([...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top))).size, tabCut:[...c.querySelectorAll('[data-tab]')].filter(e => e.scrollWidth > e.clientWidth + 1).length}; });
 // an old record from before lap 5: best average 265 (silver), 6 tests (bronze), Lantern Pick 265 (silver), Steady Ten 240 (none), spread 130 (none), 2 side games (none) = 5 points
 const old = {ba:265, bf:214, bs:335, g:6, e:2, r:30, pk:'pine', pb:265, pa:415, pg:1, pw:1, tb:240, ta:360, ts:130, tg:1, h:[300, 265]};
 await p.evaluate(o => localStorage.setItem('wl-react-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c, m;
 ok('an old record loads unchanged and is not rewritten: 5 medal points from the old records, no Owl, nothing announced', r.st == 'idle' && r.skin == 'pine' && r.mpts == 5 && JSON.stringify(r.md) == JSON.stringify({ba:2, g:1, pb:2, tb:0, ts:0, sg:0}) && !r.owOpen && !r.owOn && r.newsLine == '' && !r.pops.length && (await lsRaw(p)) == JSON.stringify(old), r);
 ok('the limits', JSON.stringify(r.MDS) == JSON.stringify([{k:'ba',L:[320,270,230],lo:1},{k:'g',L:[5,20,50],lo:0},{k:'pb',L:[200,260,310],lo:0},{k:'tb',L:[250,300,340],lo:0},{k:'ts',L:[120,80,50],lo:1},{k:'sg',L:[3,10,25],lo:0}]) && r.OW_NEED == 6, r.MDS);
 ok('the Reaction Test start screen is as before', r.view[0] == 'REACTION TEST' && r.view[1].length == 4, r.view);
 await p.waitForTimeout(300); await pic(p, B, 1);
 ok('the Medals pill is on the start screen above How to play', r.canXB && r.XB.x == r.HB.x && r.XB.y + r.XB.h < r.HB.y && r.XB.x + r.XB.w <= 480);
 await p.mouse.click(B.x + (r.XB.x + r.XB.w/2)*B.k, B.y + (r.XB.y + r.XB.h/2)*B.k); await p.waitForTimeout(200); r = await H('return g'); ok('a click on it opens the Medals page and starts nothing', r.helpOpen && r.helpPage == 3 && r.st == 'idle', {pg:r.helpPage, st:r.st});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // the card: four tabs on one line, the three old pages still fit
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p); m = await p.evaluate(() => { const t = [...document.querySelectorAll('[data-gp=rx-card] [data-tab]')]; return {n:t.length, tops:new Set(t.map(e => Math.round(e.getBoundingClientRect().top))).size, cut:t.filter(e => e.scrollWidth > e.clientWidth + 1).length, tx:t.map(e => e.textContent).join()}; });
 ok('four tabs on one line, none cut off', m.n == 4 && m.tops == 1 && m.cut == 0 && m.tx == 'How to play,Lantern Pick,Steady Ten,Medals', m);
 ok('How to play still fits', c && c.tabs == '1000' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.skTops == 1 && c.cut === '', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 for (const i of [1, 2]) { await p.click('[data-tab="' + i + '"]'); await p.waitForTimeout(200); c = await card(p); ok('page ' + i + ' still fits', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw}); }
 await p.click('[data-tab="3"]'); await p.waitForTimeout(200); c = await card(p); m = await mpage(p);
 ok('the Medals page: six rows with the steps held, in the card, no words cut', m && m.rows == 'ba2:265:1320/1270/0230,g1:6:15/020/050,pb2:265:1200/1260/0310,tb0:240:0250/0300/0340,ts0:130:0120/080/050,sg0:2:03/010/025' && m.inside && m.cutTxt === '', m);
 ok('the Medals page fits and has plain characters', c && c.tabs == '0001' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 ok('5 of 18 points, the Owl is shut: 1 more, not a button, not a Tab stop', m.pts == '5' && /Medal points: 5 of 18/.test(m.ptsTxt) && /At 6 points the Owl/.test(m.ptsTxt) && m.owl && m.owl.tag == 'DIV' && m.owl.open == '0' && m.owl.on == '0' && m.owl.live == '' && m.owl.txt == '1 more' && m.pic && c.live == 'tab-0,tab-1,tab-2,tab-3,rx-ok', {m, live:c.live});
 ok('the page says how to end a side test', /End this test button \(or G\)/.test(m.give) && /Nothing is counted/.test(m.give), m.give);
 await pic(p, B, 2);
 await p.click('[data-gp=rx-owl]', {force:true}); await p.waitForTimeout(150); ok('a click on the shut Owl does nothing', (await lsRaw(p)) == JSON.stringify(old) && !(await H('return g.owOn')));
 r = await H('return g'); ok('h.help(3) is the Medals page', r.helpPage == 3 && r.helpOpen);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'reaction');
 // ---- End this test in Steady Ten ----
 const t0 = await tix(p), sc0 = await p.evaluate(`${app}.state.score`);
 ok('no End this test on the start screen', !(await H('return g.canGive')) && (await H('return h.give()')) === false);
 ok('Steady Ten opens', (await H('return h.swap("t")')) === true);
 await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g'); ok('no End this test and no Medals pill while a round runs', r.st == 'wait' && !r.canGive && !r.canXB && (await H('return h.give()')) === false && (await H('return g.st')) == 'wait');
 await p.keyboard.press('g'); await p.waitForTimeout(60); ok('G in a round is not a press and ends nothing', (await H('return g.st')) == 'wait');
 await H('h.go(); h.set({ago:300}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(80); await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:310}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(120);
 r = await H('return g'); ok('between rounds the End this test pill is there', r.st == 'between' && r.tTimes.length == 2 && r.canGive && r.GB.x == 14 && r.GB.y == 342, {st:r.st, GB:r.GB});
 await p.waitForTimeout(250); await pic(p, B, 3);
 await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(120); await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(150); r = await H('return g'); let ls = JSON.parse(await lsRaw(p));
 ok('a click on it ends the test: back to the start screen, nothing counted', r.st == 'idle' && r.mode == 't' && r.gaveUp && r.tTimes.length == 0 && r.pops.includes('TEST ENDED') && ls.tg == 1 && ls.tb == 240 && ls.ts == 130 && r.mpts == 5 && r.view[0] == 'STEADY TEN', {st:r.st, ls, pops:r.pops});
 await p.waitForTimeout(600);
 // the key, on the TOO EARLY screen
 await p.keyboard.press(' '); await p.waitForTimeout(80); await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g'); ok('too early: the pill is there as well', r.st == 'early' && r.canGive, r.st);
 await p.keyboard.press('G'); await p.waitForTimeout(100); await p.keyboard.press('G'); await p.waitForTimeout(100); r = await H('return g'); ok('G (twice since 50d) ends the test from the TOO EARLY screen', r.st == 'idle' && r.gaveUp && JSON.parse(await lsRaw(p)).tg == 1, r.st);
 await p.waitForTimeout(600);
 // ---- a real Steady Ten: bronze (old medal), Steady Hand gold, Side Tests bronze: 5 + 1 + 3 + 1 = 10 points, the Owl comes ----
 await game(H, p, [330,331,329,330,332,330,328,330,330,330], 't');
 r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('ten steady rounds: the old bronze is called out as before, the new medals in one line with the Owl', r.st == 'done' && r.medT == 1 && r.newMed == 1 && r.pops.includes('BRONZE MEDAL!') && r.pops.includes('NEW MEDAL') && JSON.stringify(r.newMds) == JSON.stringify(['Steady Hand, gold', 'Side Tests, bronze']) && r.newsLine == 'New medals: Steady Hand, gold and Side Tests, bronze. The Owl is here!' && r.owNew && r.owOpen && r.owOn && r.mpts == 10, {sc:r.tSc, pops:r.pops, n:r.newsLine, pts:r.mpts, md:r.md});
 ok('the end screen has five lines, the news line among them', r.view[1].length == 5 && r.view[1].includes(r.newsLine) && /New: Bronze medal!/.test(r.view[1].join('|')) && /^Score /.test(r.view[1][0]), r.view);
 ok('the record gained no field (the Owl is on without one) and nothing was paid', keys(ls) == keys(old) && ls.tg == 2 && ls.ts > 0 && ls.ts <= 50 && ls.e == old.e + 1 && (await tix(p)) == t0 && (await p.evaluate(`${app}.state.score`)) == sc0 && (await saved(p)) == 'null', ls);
 await p.waitForTimeout(500); await pic(p, B, 4); await p.waitForTimeout(500);
 await game(H, p, [330,331,329,330,332,330,328,330,330,330], 't'); r = await H('return g');
 ok('the same game again announces nothing', r.st == 'done' && r.newsLine == '' && !r.newMds.length && !r.owNew && !r.pops.includes('NEW MEDAL') && r.owOn, {n:r.newsLine, pops:r.pops});
 await p.waitForTimeout(900);
 // the Owl in a round: asleep in the wait, wide awake on green (looked at in the pictures)
 await p.keyboard.press(' '); await p.waitForTimeout(250); await pic(p, B, 5); await H('h.go(); return 1'); await p.waitForTimeout(250); await pic(p, B, 6);
 await H('h.set({ago:300}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('g'); await p.waitForTimeout(600);
 // the switch
 await H('h.help(3); return 1'); await p.waitForTimeout(200); m = await mpage(p); c = await card(p);
 ok('the Owl switch is open and on, and a Tab stop', m && m.pts == '10' && m.owl.tag == 'BUTTON' && m.owl.open == '1' && m.owl.on == '1' && m.owl.live == '1' && m.owl.txt == 'Owl: on' && c.live == 'tab-0,tab-1,tab-2,tab-3,rx-owl,rx-ok' && c.sh <= c.ch + 1 && c.okVis, {m, live:c.live});
 await pic(p, B, 7);
 await p.click('[data-gp=rx-owl]'); await p.waitForTimeout(200); m = await mpage(p); ls = JSON.parse(await lsRaw(p));
 ok('a click switches the Owl off: the one new field ow is 0', m.owl.on == '0' && m.owl.txt == 'Owl: off' && ls.ow === 0 && !(await H('return g.owOn')) && (await H('return g.owOpen')) && keys(ls) == keys(Object.assign({ow:0}, old)), ls);
 for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(50); } r = await H('return g'); ok('Tab reaches the switch', r.foc == 'rx-owl' && r.kbFoc, r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('Enter switches it back on and keeps the ring there', r.owOn && ls.ow === 1 && r.foc == 'rx-owl' && r.helpPage == 3, {f:r.foc, ls});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- Lantern Pick: the pill sits at its own place; End this test after a wrong lantern ----
 ok('Lantern Pick opens', (await H('return h.swap("p")')) === true); ok('no Medals pill in Lantern Pick (no room)', !(await H('return g.canXB')));
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(1); h.set({ago:400}); h.press(0); return 1'); await p.waitForTimeout(100); r = await H('return g');
 ok('a wrong lantern: the pill is there, lower down', r.st == 'early' && r.why == 'wrong' && r.canGive && r.GB.y == 381, {st:r.st, GB:r.GB});
 await p.waitForTimeout(300); await pic(p, B, 8);
 await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(120); await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(150); r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('it ends Lantern Pick: no game counted (the wrong lantern stays in its own count)', r.st == 'idle' && r.mode == 'p' && r.pTimes.length == 0 && r.pMiss == 0 && ls.pg == 1 && ls.pw == 2 && ls.pb == 265, {st:r.st, ls});
 await p.waitForTimeout(600);
 // ---- the Reaction Test: its own medal news, the score as before ----
 ok('back to the Reaction Test', (await H('return h.swap("c")')) === true);
 ok('no End this test in the Reaction Test itself', await (async () => { await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:226}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); const g = await H('return g'); return g.st == 'between' && !g.canGive && (await H('return h.give()')) === false && (await H('return g.st')) == 'between'; })());
 for (const T of [225, 224, 226, 225]) { await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:' + T + '}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); }
 r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('five rounds near 225 ms: the score is 600 minus the average, and Quick Average goes gold', r.st == 'done' && r.scT == 600 - r.avgT && r.avgT <= 230 && ls.ba == r.avgT && ls.g == 7 && r.md.ba == 3 && r.newsLine == 'New medal: Quick Average, gold!' && r.pops.includes('NEW MEDAL') && r.view[1].includes(r.newsLine) && r.view[1].length <= 5 && r.mpts == 11, {v:r.view, n:r.newsLine, ls, pops:r.pops});
 await p.waitForTimeout(500); await pic(p, B, 9); await p.waitForTimeout(500);
 // ---- a saved test over a reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:260}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await p.evaluate(app + '.close ? ' + app + '.close() : 0').catch(() => 0); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); r = await H('return g');
 ok('after a reload: the saved Reaction Test waits with its one round, the medals, the Owl and its switch are kept, nothing is announced', r.st == 'between' && r.resumed && r.times.length == 1 && r.mpts == 11 && r.owOn && r.rec.ow === 1 && r.md.ts == 3 && r.newsLine == '' && !r.pops.length && !r.canGive, {st:r.st, t:r.times, pts:r.mpts, rec:r.rec});
 B = await box(p); await p.waitForTimeout(200); await pic(p, B, 10);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone, Animations off: a record that cannot be read is left alone; then a fresh player ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-react-rec', '[1,2'));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: a record that cannot be read gives no medals and is never written over', r.recBad && r.mpts == 0 && !r.owOpen && (await lsRaw(q)) == '[1,2');
 await HM('h.help(3); return 1'); await q.waitForTimeout(250); m = await mpage(q); c = await card(q);
 ok('phone: the Medals page fits, four tabs on one line, 6 more for the Owl', c && m && c.tabs == '0001' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && m.inside && m.cutTxt === '' && m.tabTops == 1 && m.tabCut == 0 && m.owl.txt == '6 more' && m.pts == '0', {c:c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw}, m});
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.tap('[data-gp=rx-ok]'); await q.waitForTimeout(200);
 await q.evaluate(() => localStorage.setItem('wl-react-rec', JSON.stringify({ba:300, bf:250, bs:300, g:5, e:0, r:25, pb:210, pa:480, pg:2, pw:0})));
 await q.reload(); await q.waitForTimeout(5500); await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: 3 points from an old record (bronze, bronze, bronze)', r.mpts == 3 && !r.owOpen && r.touch && B.x >= 0 && B.x + B.w <= 391, {pts:r.mpts, md:r.md, B});
 await q.evaluate(() => { window.Arcade.lowFx = true; });
 await HM('return h.swap("p")'); await q.touchscreen.tap(B.x + 240*B.k, B.y + 60*B.k); await q.waitForTimeout(100);
 await HM('h.go(1); h.set({ago:400}); return 1'); await q.touchscreen.tap(B.x + 240*B.k, B.y + 250*B.k); await q.waitForTimeout(120); r = await HM('return g');
 ok('phone: one Lantern Pick round by a tap, the pill shows', r.st == 'between' && r.pTimes.length == 1 && r.canGive, {st:r.st, t:r.pTimes});
 await q.waitForTimeout(250); if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 await q.touchscreen.tap(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await q.waitForTimeout(120); await q.touchscreen.tap(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await q.waitForTimeout(150); r = await HM('return g');
 ok('phone: a tap on the pill ends the test', r.st == 'idle' && r.gaveUp && r.pTimes.length == 0 && r.rec.pg == 2, {st:r.st, rec:r.rec});
 await q.waitForTimeout(600); await q.touchscreen.tap(B.x + 240*B.k, B.y + 60*B.k); await q.waitForTimeout(100);
 for (let i = 0; i < 8; i++) { await HM('h.go(1); h.set({ago:' + (350 + i) + '}); return 1'); await q.touchscreen.tap(B.x + 240*B.k, B.y + 250*B.k); await q.waitForTimeout(90); if (i < 7) { await q.touchscreen.tap(B.x + 240*B.k, B.y + 60*B.k); await q.waitForTimeout(90); } }
 r = await HM('return g');
 ok('phone: a Lantern Pick game by taps: the third side game earns Side Tests bronze and the old gold makes 6 points, so the Owl comes, with no sparks (Animations off)', r.st == 'done' && r.rec.pg == 3 && r.medP == 3 && r.md.sg == 1 && r.newsLine == 'New medal: Side Tests, bronze. The Owl is here!' && r.owOn && r.mpts == 6 && r.parts == 0 && r.view[1].length == 5, {v:r.view, n:r.newsLine, pts:r.mpts, md:r.md, parts:r.parts});
 await q.waitForTimeout(900); if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
