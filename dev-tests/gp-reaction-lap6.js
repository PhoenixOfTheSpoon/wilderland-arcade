// Games Polish, lap 6: Reaction Test (50d). The Owlet for 12 medal points (the one new field, ol: on by itself only when the twelfth point is earned in play),
// its switch on the Medals page, End this test asking twice (3 s), the Reaction Test's own score and saved test unchanged, a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.reaction, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('reaction')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=rx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=rx-ok]').getBoundingClientRect(), sw = s => { const e = c.querySelector(s); return e && {tag:e.tagName, open:e.dataset.open, on:e.dataset.on, live:e.dataset.live || '', txt:e.textContent, in:e.getBoundingClientRect().right <= r.right + .5}; }, pt = c.querySelector('[data-gp=rx-mpts]'), r2 = c.querySelector('[data-gp=rx-olrow]');
   return {sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= r.bottom + 1 && o.top >= 0 && o.bottom <= innerHeight, plain:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), pts:pt && pt.dataset.pts, owl:sw('[data-gp=rx-owl]'), owlet:sw('[data-gp=rx-owlet]'), pic:!!c.querySelector('[data-gp=rx-olpic]'), row:r2 && r2.textContent, give:(c.querySelector('[data-gp=rx-give]') || {}).textContent,
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : 'tab-' + e.dataset.tab)).join()}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['reaction'] || null)`);
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-react-rec'));
 const tix = q => q.evaluate(`${app}.P.tickets`);
 const pic = async (q, B, i) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+i+'.png'), clip:clip(B)}); };
 const keys = o => Object.keys(o).sort().join();
 const game = async (Hx, q, T, mode) => { await q.keyboard.press(' '); await q.waitForTimeout(80);
   for (let i = 0; i < T.length; i++) { await Hx('h.go(1); h.set({ago:' + T[i] + '}); ' + (mode == 'p' ? 'h.press(1);' : '') + ' return 1'); if (mode != 'p') await q.keyboard.press(' '); await q.waitForTimeout(80); if (i < T.length - 1) { await q.keyboard.press(' '); await q.waitForTimeout(80); } } };
 const src = fs.readFileSync('games-skill.js', 'utf8'), blk = src.slice(src.indexOf("A.register('reaction'"), src.indexOf("A.register('typing'"));
 ok('no emoji or symbol characters in the Reaction Test code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, t:W.items[0][1], x:W.items[0][2], b:window.WL_BUILD}; });
 ok("What's New: the label is the build's and the Owlet item has plain characters", wn.v == wn.b && (await p.evaluate(() => window.WLQ.WN.items.some(i => /Reaction Test: the Owlet/.test(i[1]) && !/[^\x00-\x7F]/.test(i[1] + i[2])))), wn);
 // an old record from before lap 6 with 11 medal points: gold 3, bronze 1, silver 2, bronze 1, gold 3, bronze 1
 const old = {ba:225, bf:214, bs:375, g:7, e:3, r:35, pk:'pine', pb:265, pa:415, pg:1, pw:2, tb:270, ta:330, ts:4, tg:2, h:[300, 265, 225], ow:1};
 await p.evaluate(o => localStorage.setItem('wl-react-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c, ls;
 ok('an old record loads unchanged and is not rewritten: 11 points, the Owl, no Owlet, nothing announced', r.st == 'idle' && r.mpts == 11 && r.owOn && !r.olOpen && !r.olOn && r.OL_NEED == 12 && r.newsLine == '' && !r.pops.length && (await lsRaw(p)) == JSON.stringify(old), r);
 await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page fits with the second row: the Owlet is shut (1 more), not a button, not a Tab stop', c && c.tabs == '0001' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.plain && c.pts == '11' && c.owlet && c.owlet.tag == 'DIV' && c.owlet.open == '0' && c.owlet.txt == '1 more' && c.owlet.in && c.pic && /At 12 points the Owlet/.test(c.row) && c.live == 'tab-0,tab-1,tab-2,tab-3,rx-owl,rx-ok', c);
 ok('the page says End this test asks first', /End this test button \(or G\) asks first/.test(c.give) && /Nothing is counted/.test(c.give), c.give);
 await pic(p, B, 1);
 await p.click('[data-gp=rx-owlet]', {force:true}); await p.waitForTimeout(150); ok('a click on the shut Owlet does nothing', (await lsRaw(p)) == JSON.stringify(old) && !(await H('return g.olOn')));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- End this test asks twice (Steady Ten) ----
 const t0 = await tix(p), sc0 = await p.evaluate(`${app}.state.score`);
 ok('Steady Ten opens', (await H('return h.swap("t")')) === true);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:300}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(120);
 r = await H('return g'); ok('between rounds: the pill is there, nothing asked yet, and the Owlet is not there', r.st == 'between' && r.canGive && r.sureT <= 0 && r.GB.w == 140 && !r.olOn, {st:r.st, GB:r.GB});
 await p.mouse.click(B.x + (r.GB.x + 70)*B.k, B.y + (r.GB.y + 15)*B.k); await p.waitForTimeout(150); r = await H('return g');
 ok('one click only asks: the test goes on, the pill is wide', r.st == 'between' && r.tTimes.length == 1 && r.sureT > 2 && r.GB.w == 182 && r.GB.x + r.GB.w < 480 && !r.gaveUp, {st:r.st, s:r.sureT, GB:r.GB});
 await p.waitForTimeout(200); await pic(p, B, 2);
 await p.waitForTimeout(3000); r = await H('return g'); ok('after 3 s the question is forgotten', r.sureT <= 0 && r.GB.w == 140 && r.st == 'between', r.sureT);
 await p.keyboard.press('g'); await p.waitForTimeout(80); ok('G asks as well', (await H('return g.sureT')) > 2 && (await H('return g.st')) == 'between');
 await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g'); ok('going on with the test forgets the question', r.st == 'wait' && r.sureT <= 0, r);
 await H('h.go(); h.set({ago:310}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100);
 await p.keyboard.press('g'); await p.waitForTimeout(80); await H('h.set({sureT:3}); return 1'); r = await H('return g');
 await p.mouse.click(B.x + (r.GB.x + 170)*B.k, B.y + (r.GB.y + 15)*B.k); await p.waitForTimeout(150); r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('G and then a click on the wide part of the red pill end the test: nothing counted', r.st == 'idle' && r.gaveUp && r.tTimes.length == 0 && r.pops.includes('TEST ENDED') && r.sureT <= 0 && ls.tg == 2 && ls.tb == 270 && r.mpts == 11, {st:r.st, ls});
 await p.waitForTimeout(600);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await p.keyboard.press(' '); await p.waitForTimeout(80); await p.keyboard.press('G'); await p.waitForTimeout(80); r = await H('return g');
 ok('on the TOO EARLY screen one G only asks', r.st == 'early' && r.sureT > 2);
 await p.keyboard.press('G'); await p.waitForTimeout(100); r = await H('return g'); ok('the second G ends it', r.st == 'idle' && r.gaveUp);
 await p.waitForTimeout(600);
 // ---- the twelfth point: Steady Ten silver (295 average = 305) ----
 await game(H, p, [295,296,294,295,297,295,293,295,295,295], 't'); r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('the twelfth point earned in play: the Owlet comes by itself, with its pop and its line', r.st == 'done' && r.mpts == 12 && r.medT == 2 && r.olNew && r.olOpen && r.olOn && ls.ol === 1 && r.pops.includes('THE OWLET IS HERE') && r.newsLine == '12 medal points: the Owlet is here!' && r.view[1].includes(r.newsLine) && r.view[1].length == 5, {v:r.view, pops:r.pops, pts:r.mpts, ls});
 ok('the record gained the one field ol and nothing was paid', keys(ls) == keys(Object.assign({ol:1}, old)) && ls.tg == 3 && ls.tb == r.tSc && (await tix(p)) == t0 && (await p.evaluate(`${app}.state.score`)) == sc0 && (await saved(p)) == 'null', ls);
 await p.waitForTimeout(500); await pic(p, B, 3); await p.waitForTimeout(500);
 await game(H, p, [295,296,294,295,297,295,293,295,295,295], 't'); r = await H('return g');
 ok('the same game again announces nothing', r.st == 'done' && r.newsLine == '' && !r.olNew && !r.pops.includes('THE OWLET IS HERE') && r.olOn, {n:r.newsLine, pops:r.pops});
 await p.waitForTimeout(900);
 // the Owlet in a round: asleep in the wait, wide awake on green, a hop when the round is timed
 await p.keyboard.press(' '); await p.waitForTimeout(250); await pic(p, B, 4); await H('h.go(); return 1'); await p.waitForTimeout(250); await pic(p, B, 5);
 await H('h.set({ago:300}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g'); ok('a timed round starts the hop', r.st == 'between' && r.hopT > 0 && r.hopT <= .4, r.hopT);
 await p.waitForTimeout(120); await pic(p, B, 6); await p.waitForTimeout(500); ok('the hop is over in under a second', (await H('return g.hopT')) <= 0);
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('g'); await p.waitForTimeout(600);
 // the switch
 await H('h.help(3); return 1'); await p.waitForTimeout(200); c = await card(p);
 ok('the Owlet switch is open and on, a Tab stop after the Owl, and the page still fits', c && c.pts == '12' && c.owlet.tag == 'BUTTON' && c.owlet.open == '1' && c.owlet.on == '1' && c.owlet.live == '1' && c.owlet.txt == 'Owlet: on' && c.owlet.in && /left pine/.test(c.row) && c.live == 'tab-0,tab-1,tab-2,tab-3,rx-owl,rx-owlet,rx-ok' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c);
 await pic(p, B, 7);
 await p.click('[data-gp=rx-owlet]'); await p.waitForTimeout(200); c = await card(p); ls = JSON.parse(await lsRaw(p)); r = await H('return g');
 ok('a click switches the Owlet off (ol is 0), the Owl stays', c.owlet.on == '0' && c.owlet.txt == 'Owlet: off' && ls.ol === 0 && !r.olOn && r.olOpen && r.owOn && ls.ow === 1, ls);
 for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(50); } r = await H('return g'); ok('Tab reaches the switch', r.foc == 'rx-owlet' && r.kbFoc, r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('Enter switches it back on and keeps the ring there', r.olOn && ls.ol === 1 && r.foc == 'rx-owlet' && r.helpPage == 3, {f:r.foc, ls});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card and the game stays open', !(await p.evaluate(() => !!document.querySelector('[data-gp=rx-card]'))) && (await p.evaluate(app+'.state.game')) == 'reaction');
 // ---- Lantern Pick with both birds; the pill asks there too ----
 ok('Lantern Pick opens', (await H('return h.swap("p")')) === true); await p.waitForTimeout(300); await pic(p, B, 8);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(1); h.set({ago:400}); h.press(1); return 1'); await p.waitForTimeout(100); r = await H('return g');
 ok('Lantern Pick between rounds', r.st == 'between' && r.canGive && r.GB.y == 381 && r.hopT > 0);
 await p.mouse.click(B.x + (r.GB.x + 70)*B.k, B.y + (r.GB.y + 15)*B.k); await p.waitForTimeout(250); r = await H('return g'); await pic(p, B, 9);
 ok('one click asks in Lantern Pick', r.st == 'between' && r.sureT > 2 && r.GB.w == 182);
 ok('opening another test is not possible now, and a swap by the hook is refused', (await H('return h.swap("c")')) === false);
 await p.mouse.click(B.x + (r.GB.x + 70)*B.k, B.y + (r.GB.y + 15)*B.k); await p.waitForTimeout(150); r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('the second click ends Lantern Pick: no game counted', r.st == 'idle' && r.mode == 'p' && r.gaveUp && ls.pg == 1 && ls.pb == 265, {st:r.st, ls});
 await p.waitForTimeout(600);
 // ---- the Reaction Test itself: as before ----
 ok('back to the Reaction Test', (await H('return h.swap("c")')) === true);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:240}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g');
 ok('no End this test in the Reaction Test: G does nothing and asks nothing', r.st == 'between' && !r.canGive && (await H('return h.give()')) === false && (await H('return g.sureT')) <= 0);
 for (const T of [241, 239, 240, 240]) { await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:' + T + '}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); }
 r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('five rounds near 240 ms: the score is 600 minus the average as before', r.st == 'done' && r.scT == 600 - r.avgT && r.avgT >= 238 && r.avgT <= 245 && ls.g == 8 && ls.ba == 225 && r.newsLine == '' && r.view[1].length <= 5, {v:r.view, ls});
 await p.waitForTimeout(900);
 // ---- a saved test over a reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:260}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await p.evaluate(app + '.close ? ' + app + '.close() : 0').catch(() => 0); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); r = await H('return g');
 ok('after a reload: the saved test waits with its one round, the medals, both birds and their switches are kept, nothing is announced', r.st == 'between' && r.resumed && r.times.length == 1 && r.mpts == 12 && r.owOn && r.olOn && r.rec.ol === 1 && r.newsLine == '' && !r.pops.length && !r.canGive, {st:r.st, t:r.times, pts:r.mpts, rec:r.rec});
 B = await box(p); await p.waitForTimeout(200); await pic(p, B, 10);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone: a record that cannot be read; then an old record that already has 13 points ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-react-rec', '[1,2'));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: a record that cannot be read gives no Owlet and is never written over', r.recBad && r.mpts == 0 && !r.olOpen && (await lsRaw(q)) == '[1,2');
 await HM('h.help(3); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Medals page fits, 12 more for the Owlet', c && c.tabs == '0001' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.owlet.txt == '12 more' && c.owlet.in && c.owl.txt == '6 more', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.tap('[data-gp=rx-ok]'); await q.waitForTimeout(200);
 const o13 = {ba:225, bf:200, bs:375, g:20, e:0, r:100, pb:265, pa:415, pg:2, pw:0, tb:270, ta:330, ts:40, tg:1};   // 3 + 2 + 2 + 1 + 3 + 1 = 12
 await q.evaluate(o => localStorage.setItem('wl-react-rec', JSON.stringify(o)), o13);
 await q.reload(); await q.waitForTimeout(5500); await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: an old record that already has 12 points finds the Owlet open but off, is not rewritten and nothing is announced', r.mpts == 12 && r.olOpen && !r.olOn && r.owOn && r.newsLine == '' && !r.pops.length && r.touch && (await lsRaw(q)) == JSON.stringify(o13) && B.x >= 0 && B.x + B.w <= 391, {pts:r.mpts, B});
 await HM('h.help(3); return 1'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: both switches open, the page fits', c && c.owlet.tag == 'BUTTON' && c.owlet.txt == 'Owlet: off' && c.owl.txt == 'Owl: on' && c.owlet.in && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c);
 await q.tap('[data-gp=rx-owlet]'); await q.waitForTimeout(250); c = await card(q); ls = JSON.parse(await lsRaw(q));
 ok('phone: a tap puts the Owlet on', c.owlet.txt == 'Owlet: on' && ls.ol === 1 && keys(ls) == keys(Object.assign({ol:1}, o13)) && (await HM('return g.olOn')), ls);
 if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 await q.tap('[data-gp=rx-ok]'); await q.waitForTimeout(200);
 await q.evaluate(() => { window.Arcade.lowFx = true; });
 await HM('return h.swap("p")'); await q.touchscreen.tap(B.x + 240*B.k, B.y + 60*B.k); await q.waitForTimeout(100);
 await HM('h.go(1); h.set({ago:400}); return 1'); await q.touchscreen.tap(B.x + 240*B.k, B.y + 250*B.k); await q.waitForTimeout(120); r = await HM('return g');
 ok('phone: one Lantern Pick round by a tap, the pill shows', r.st == 'between' && r.pTimes.length == 1 && r.canGive && r.parts == 0, {st:r.st, t:r.pTimes});
 await q.touchscreen.tap(B.x + (r.GB.x + 70)*B.k, B.y + (r.GB.y + 15)*B.k); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: one tap on the pill only asks', r.st == 'between' && r.sureT > 2 && r.GB.w == 182 && r.pTimes.length == 1, {st:r.st, s:r.sureT});
 if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 await q.touchscreen.tap(B.x + (r.GB.x + 70)*B.k, B.y + (r.GB.y + 15)*B.k); await q.waitForTimeout(150); r = await HM('return g');
 ok('phone: the second tap ends the test, nothing counted', r.st == 'idle' && r.gaveUp && r.pTimes.length == 0 && r.rec.pg == 2, {st:r.st, rec:r.rec});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
