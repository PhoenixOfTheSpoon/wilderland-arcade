// Games Polish, lap 4: Reaction Test (45s). Medals for Lantern Pick and Steady Ten read from the old best scores (pb, tb; no new record field),
// the Crown lantern for a gold medal, the pace line between rounds, the medal lines on the start and end screens, seven lanterns in the card,
// the Reaction Test itself unchanged, the save after a reload.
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
 ok("What's New: an item for the medals, plain characters, its label is the build's", /Reaction Test/.test(wn.t) && !/[^\x00-\x7F]/.test(wn.t + wn.x) && wn.v == wn.b, wn);
 // an old record from before lap 4: Lantern Pick best 265 (silver), Steady Ten best 305 (silver)
 const old = {ba:270, bf:214, bs:330, g:6, e:2, r:30, pk:'pine', pb:265, pa:415, pg:3, pw:1, tb:305, ta:295, ts:60, tg:2, h:[300, 270]};
 await p.evaluate(o => localStorage.setItem('wl-react-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged and is not rewritten: silver in both from the old best scores, no Crown yet', r.st == 'idle' && r.mode == 'c' && r.skin == 'pine' && r.medP == 2 && r.medT == 2 && !r.crown && r.looks == 'plain1,jar1,pine1,gold0,moon1,acorn1,crown0' && (await lsRaw(p)) == JSON.stringify(old), r);
 ok('the Reaction Test start screen is as before (no medal line)', r.view[0] == 'REACTION TEST' && r.view[1].length == 4 && !/medal/i.test(r.view[1].join()), r.view);
 await p.waitForTimeout(300); await pic(p, B, 1);
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('How to play: seven lanterns on one line, no label cut off, the page fits', c && c.tabs == '1000' && c.sks == 'plain1,jar1,pine1,gold0,moon1,acorn1,crown0' && c.skTops == 1 && c.cut === '' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji && /Gold medal/.test(c.crownTxt), c && {sks:c.sks, t:c.skTops, cut:c.cut, sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, x:c.crownTxt});
 ok('the shut Crown is not a Tab stop', c && c.live == 'tab-0,tab-1,tab-2,tab-3,sk-plain,sk-jar,sk-pine,sk-moon,sk-acorn,rx-ok', c && c.live);
 await pic(p, B, 2);
 await p.click('[data-sk=crown]', {force:true}); await p.waitForTimeout(150); ok('a click on the shut Crown does nothing', (await H('return g.skin')) == 'pine' && (await lsRaw(p)) == JSON.stringify(old));
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Lantern Pick page has a Medals row (silver held) and fits', c && c.med == 'rx-pmed2:11Bronze 200,21Silver 260,30Gold 310' && c.medIn && /Gold: the Crown/.test(c.medTxt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {med:c.med, in:c.medIn, d:c.medDbg, sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 await pic(p, B, 3);
 await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Steady Ten page has a Medals row (silver held) and fits', c && c.med == 'rx-tmed2:11Bronze 250,21Silver 300,30Gold 340' && c.medIn && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {med:c.med, in:c.medIn, sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 await pic(p, B, 4);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'reaction');
 // ---- Steady Ten: gold ----
 const t0 = await tix(p), sc0 = await p.evaluate(`${app}.state.score`);
 ok('Steady Ten opens', (await H('return h.swap("t")')) === true);
 r = await H('return g'); ok('its start screen names the medal held and the next one', r.view[0] == 'STEADY TEN' && r.view[1].length == 4 && /Silver medal\. Gold at 340\./.test(r.view[1][2]) && /to start/.test(r.view[1][3]), r.view);
 await p.waitForTimeout(200); await pic(p, B, 5);
 await game(H, p, [250,251,249,250,252,250,248,250,250,250], 't', async i => { if (i == 2) { r = await H('return g'); ok('between rounds: the average so far and the pace', r.st == 'between' && /^Average so far: \d+ ms \(gold pace\)$/.test(r.view[1][2]) && /next round/.test(r.view[1][3]), r.view); await pic(p, B, 6); } });
 r = await H('return g'); let ls = JSON.parse(await lsRaw(p));
 ok('ten rounds near 250 ms: gold medal, called out', r.st == 'done' && r.tSc >= 340 && r.medT == 3 && r.newMed == 3 && r.pops.includes('GOLD MEDAL!') && /New: Gold medal!/.test(r.view[1].join('|')), {sc:r.tSc, m:r.medT, n:r.newMed, pops:r.pops, v:r.view});
 ok('the Crown lantern is earned and put on, and no record field but ol (50d: the twelfth medal point brings the Owlet) was written', r.crown && r.skin == 'crown' && r.newSk == 'Crown' && /New lantern: Crown/.test(r.view[1].join('|')) && ls.pk == 'crown' && keys(ls) == keys(Object.assign({ol:1}, old)) && ls.tb == r.tSc && ls.pb == 265 && ls.bs == 330 && ls.g == 6, {sk:r.skin, n:r.newSk, ls});
 ok('nothing paid, no arcade score, no save', (await tix(p)) == t0 && (await p.evaluate(`${app}.state.score`)) == sc0 && (await saved(p)) == 'null');
 ok('the end screen has at most five lines', r.view[1].length <= 5, r.view);
 await p.waitForTimeout(400); await pic(p, B, 7); await p.waitForTimeout(500);
 const best = r.tSc;
 await game(H, p, [400,410,420,430,440,450,460,470,480,490], 't');
 r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('a slower game keeps the gold and the best score, and says so', r.st == 'done' && r.newMed == 0 && r.medT == 3 && ls.tb == best && r.skin == 'crown' && r.view[1].includes('Your best: ' + best + '. Gold medal.') && !r.pops.includes('GOLD MEDAL!'), {v:r.view, ls});
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('the Steady Ten page shows all three medals', c && /^rx-tmed3:11.*21.*31/.test(c.med) && c.sh <= c.ch + 1, c && c.med);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Crown is On in the card and can be changed for another lantern', c && /crown1/.test(c.sks) && /On/.test(c.crownTxt) && c.cut === '' && c.sh <= c.ch + 1, c && {sks:c.sks, x:c.crownTxt, cut:c.cut});
 await pic(p, B, 8);
 await p.click('[data-sk=jar]'); await p.waitForTimeout(200); ok('another lantern can be picked', (await H('return g.skin')) == 'jar');
 await p.click('[data-sk=crown]'); await p.waitForTimeout(200); ok('and the Crown picked back', (await H('return g.skin')) == 'crown');
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- Lantern Pick: gold, the Crown is already open ----
 ok('Lantern Pick opens', (await H('return h.swap("p")')) === true);
 r = await H('return g'); ok('its start screen names the medal held and the next one', r.view[0] == 'LANTERN PICK' && r.view[1].length == 5 && r.view[1][3] == 'Silver medal. Gold at 310.', r.view);
 await p.waitForTimeout(200); await pic(p, B, 9);
 await game(H, p, [380,381,379,380,380,382,380,380], 'p', async i => { if (i == 1) { r = await H('return g'); ok('Lantern Pick between rounds: the pace', r.st == 'between' && /^Average so far: \d+ ms \(gold pace\)$/.test(r.view[1][1]), r.view); } });
 r = await H('return g'); ls = JSON.parse(await lsRaw(p));
 ok('eight rounds near 380 ms: gold in Lantern Pick, no second Crown message, no field but ol', r.st == 'done' && r.pSc >= 310 && r.medP == 3 && r.newMed == 3 && r.pops.includes('GOLD MEDAL!') && r.newSk == '' && keys(ls) == keys(Object.assign({ol:1}, old)) && ls.pb == r.pSc && r.view[1].length <= 5, {sc:r.pSc, v:r.view, n:r.newSk, ls});
 await p.waitForTimeout(400); await pic(p, B, 10); await p.waitForTimeout(500);
 // ---- the Reaction Test itself is unchanged ----
 ok('back to the Reaction Test', (await H('return h.swap("c")')) === true);
 await game(H, p, [240,241,242,243,244], 'c'); r = await H('return g');
 ok('the Reaction Test scores as before (600 minus the average) with no medal', r.st == 'done' && r.scT == 600 - r.avgT && r.rec.g == 7 && r.newMed == 0 && !/medal/i.test(r.view[1].join()), {sc:r.scT, v:r.view});
 await p.waitForTimeout(900);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:260}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await p.evaluate(app + '.close ? ' + app + '.close() : 0').catch(() => 0); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); r = await H('return g');
 ok('after a reload: the saved Reaction Test waits with its one round, both golds and the Crown are kept', r.st == 'between' && r.resumed && r.times.length == 1 && r.medP == 3 && r.medT == 3 && r.skin == 'crown' && r.rec.tb == best, {st:r.st, res:r.resumed, t:r.times, rec:r.rec});
 B = await box(p); await p.waitForTimeout(200); await pic(p, B, 11);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone, Animations off, a record with no medal: bronze only ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const old2 = {ba:270, bf:214, bs:330, g:5, e:2, r:25, pk:'pine'};
 await q.evaluate(o => localStorage.setItem('wl-react-rec', JSON.stringify(o)), old2);
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: the game fits, no medal and no Crown on a record without side scores', B.x >= 0 && B.x + B.w <= 391 && r.medP == 0 && r.medT == 0 && !r.crown && r.touch, {B, r});
 await q.evaluate(() => { window.Arcade.lowFx = true; });
 await HM('return h.swap("t")'); r = await HM('return g');
 ok('phone: the Steady Ten start screen names the first medal', /Next: Bronze medal at 250\./.test(r.view[1][2]), r.view);
 await q.touchscreen.tap(B.x + 240*B.k, B.y + 250*B.k); await q.waitForTimeout(100);
 const T2 = [300,301,299,300,300,300,300,300,300,300];
 for (let i = 0; i < 10; i++) { await HM('h.go(); h.set({ago:' + T2[i] + '}); return 1'); await q.touchscreen.tap(B.x + 240*B.k, B.y + 250*B.k); await q.waitForTimeout(90); if (i < 9) { await q.touchscreen.tap(B.x + 240*B.k, B.y + 250*B.k); await q.waitForTimeout(90); } }
 r = await HM('return g');
 ok('phone: a game between 250 and 299 by taps earns bronze only: no Crown, the lantern stays, no sparks with Animations off', r.st == 'done' && r.tSc >= 250 && r.tSc < 300 && r.medT == 1 && r.newMed == 1 && r.pops.includes('BRONZE MEDAL!') && !r.crown && r.skin == 'pine' && r.newSk == '' && r.parts == 0 && /New: Bronze medal! Silver at 300\./.test(r.view[1].join('|')), {sc:r.tSc, v:r.view, parts:r.parts, sk:r.skin});
 await q.waitForTimeout(900); if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.touchscreen.tap(B.x + (r.HB.x + r.HB.w/2)*B.k, B.y + (r.HB.y + r.HB.h/2)*B.k); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Steady Ten page fits with its Medals row', c && c.tabs == '0010' && /^rx-tmed1:11/.test(c.med) && c.medIn && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {med:c.med, in:c.medIn, sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 await q.tap('[data-tab="1"]'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Lantern Pick page fits with its Medals row', c && c.medIn && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {med:c.med, in:c.medIn, sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 await q.tap('[data-tab="0"]'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: How to play fits with seven lanterns on one line', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.skTops == 1 && c.cut === '', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, t:c.skTops, cut:c.cut});
 if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
