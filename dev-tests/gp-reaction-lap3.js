// Games Polish, lap 3: Reaction Test (44c). Steady Ten (ten rounds, a press under 100 ms is a guess, own records, never a save, no arcade score),
// the third button and its lock, the three-page card, the Acorn Lamp, the H key, Tab and Enter on the card, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.reaction, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('reaction')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=rx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=rx-ok]').getBoundingClientRect(), go = c.querySelector('[data-gp=rx-tgo]'), a = document.activeElement;
   const tops = l => new Set([...l].map(e => Math.round(e.getBoundingClientRect().top))).size;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= r.bottom + 1 && o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), tabTops:tops(c.querySelectorAll('[data-tab]')), skTops:tops(c.querySelectorAll('[data-sk]')),
     go:go ? go.dataset.open + go.textContent : null, lock:(c.querySelector('[data-gp=rx-tlock]') || {}).textContent, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), trec:[...c.querySelectorAll('[data-trec]')].map(e => e.textContent).join(), pic:!!c.querySelector('[data-gp=rx-tpic]'),
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : 'tab-' + e.dataset.tab)).join(), ring:a && c.contains(a) ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=rx-card]'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['reaction'] || null)`);
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-react-rec') || '{}'));
 const tix = q => q.evaluate(`${app}.P.tickets`);
 const pic = async (q, B, i) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+i+'.png'), clip:clip(B)}); };
 const src = fs.readFileSync('games-skill.js', 'utf8'), blk = src.slice(src.indexOf("A.register('reaction'"), src.indexOf("A.register('typing'"));
 ok('no emoji or symbol characters in the Reaction Test code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, t:W.items[0][1], x:W.items[0][2], b:window.WL_BUILD}; });
 ok("What's New: an item for Steady Ten, plain characters, its label is the build's", /Reaction Test/.test(wn.t) && !/[^\x00-\x7F]/.test(wn.t + wn.x) && wn.v == wn.b, wn);
 // an old record from before lap 3: 4 tests done, the Pine Lamp picked, no Steady Ten fields
 const old = {ba:270, bf:214, bs:330, g:4, e:2, r:20, pk:'pine', pb:180, pa:480, pg:1, pw:2, h:[300, 270]};
 await p.evaluate(o => localStorage.setItem('wl-react-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged: Pine Lamp, Lantern Pick open, Steady Ten locked at 4 tests', r.st == 'idle' && r.mode == 'c' && r.skin == 'pine' && r.pOpen && !r.tOpen && r.looks == 'plain1,jar1,pine1,gold0,moon0,acorn0,crown0' && JSON.stringify(await lsRec(p)) == JSON.stringify(old) && r.TB.y == 306 && r.MB.y == 342, r);
 await pic(p, B, 1);
 ok('a locked Steady Ten cannot be opened', (await H('return h.swap("t")')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the locked button opens the Steady Ten page with the lock note, and starts nothing', c && c.tabs == '0010' && /Locked. Finish 1 more Reaction Test to open it \(4 of 5 done\)/.test(c.lock) && c.go == '0Play Steady Ten' && c.trec == '0,-,-,0' && c.pic && !c.emoji && r.st == 'idle' && r.mode == 'c', c);
 ok('the Steady Ten page fits, three tabs on one line, the locked play button is not a Tab stop', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.tabTops == 1 && c.live == 'tab-0,tab-1,tab-2,tab-3,rx-ok', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, live:c.live});
 await pic(p, B, 2);
 await p.click('[data-gp=rx-tgo]', {force:true}); await p.waitForTimeout(150); ok('the locked Play button does nothing', (await hasCard(p)) && (await H('return g.mode')) == 'c');
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'reaction');
 await p.mouse.move(5, 5);
 // ---- the keyboard on the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('H opens How to play: six lanterns on one line, the page fits', c && r.helpPage == 0 && c.tabs == '1000' && /H opens this card and Tab walks it/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.skTops == 1 && c.sks == 'plain1,jar1,pine1,gold0,moon0,acorn0,crown0' && !r.kbFoc && !c.emoji, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, sks:c.sks, t:c.skTops});
 ok('the stops for Tab: three tabs, the open lanterns, Got it', c && c.live == 'tab-0,tab-1,tab-2,tab-3,sk-plain,sk-jar,sk-pine,rx-ok', c && c.live);
 await pic(p, B, 3);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes it again', !(await hasCard(p)) && (await H('return g.st')) == 'idle');
 await p.keyboard.press('H'); await p.waitForTimeout(150); ok('capital H opens it too', await hasCard(p));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); ok('Enter with nothing in focus closes the card and starts no test', !(await hasCard(p)) && r.st == 'idle');
 await p.keyboard.press('h'); await p.waitForTimeout(150);
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); r = await H('return g'); c = await card(p);
 ok('Tab goes to the first tab and shows a ring', r.foc == 'tab-0' && r.kbFoc && /solid 3px/.test(c.ring), {f:r.foc, ring:c.ring});
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); r = await H('return g'); ok('Shift+Tab wraps to Got it', r.foc == 'rx-ok', r.foc);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); r = await H('return g'); ok('and back to the Pine Lamp (locked lanterns are skipped)', r.foc == 'sk-pine', r.foc);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(80); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('Enter on the Firefly Jar picks it, the card stays open and the ring stays on it', r.skin == 'jar' && r.foc == 'sk-jar' && r.kbFoc && c && /solid 3px/.test(c.ring) && (await lsRec(p)).pk == 'jar', {s:r.skin, f:r.foc});
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('Space on the Pine Lamp picks it back', r.skin == 'pine' && r.foc == 'sk-pine' && r.st == 'idle', {s:r.skin, f:r.foc});
 for (let i = 0; i < 4; i++) { await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(60); } r = await H('return g');
 ok('Shift+Tab walks back to the Steady Ten tab', r.foc == 'tab-2', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ok('Enter on a tab turns the page and keeps the place', r.helpPage == 2 && r.foc == 'tab-2' && r.kbFoc, {pg:r.helpPage, f:r.foc});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Lantern Pick page still fits with three tabs', c && c.tabs == '0100' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {sh:c.sh, ch:c.ch});
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g');
 ok('Space after a mouse click closes the card as before and starts nothing', !(await hasCard(p)) && r.st == 'idle' && !r.kbFoc, r.st);
 // ---- H never opens in a test ----
 await p.keyboard.press(' '); await p.waitForTimeout(120); await p.keyboard.press('h'); await p.waitForTimeout(120); r = await H('return g');
 ok('H does nothing while a round is waiting (and is not a too-early press)', r.st == 'wait' && !(await hasCard(p)) && r.rec.e == 2, r.st);
 // finish the fifth Reaction Test: Steady Ten opens
 const t0 = await tix(p);
 for (let i = 0; i < 5; i++) { await H('h.go(); h.set({ago:' + (240 + i) + '}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(90); if (i < 4) { await p.keyboard.press(' '); await p.waitForTimeout(90); } }
 r = await H('return g');
 ok('the fifth Reaction Test ends as before (score 600 minus the average) and opens Steady Ten', r.st == 'done' && r.scT == 600 - r.avgT && r.rec.g == 5 && r.tOpen && r.rec.bs == Math.max(330, r.scT), {st:r.st, sc:r.scT, g:r.rec.g});
 const avgC = r.avgT, t1 = await tix(p), sc0 = await p.evaluate(`${app}.state.score`);
 await p.waitForTimeout(800); await pic(p, B, 4);
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('the button opens Steady Ten: its own start screen, the other two buttons stay', r.mode == 't' && r.st == 'idle' && r.view[0] == 'STEADY TEN' && /under 100 ms/.test(r.view[1][1]) && r.canMB && r.TB.y == 306, r.view);
 await pic(p, B, 5);
 // too early, a guess, leaving the window
 await p.keyboard.press(' '); await p.waitForTimeout(100); await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g');
 ok('a press before green: TOO EARLY, the round starts again', r.st == 'early' && r.view[0] == 'TOO EARLY' && r.tTimes.length == 0 && r.rec.e == 3, r);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:40}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(80); r = await H('return g');
 ok('a press 40 ms after green is a guess and does not count', r.st == 'early' && r.why == 'guess' && r.view[0] == 'THAT WAS A GUESS' && r.tTimes.length == 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:3000}); h.blur(); return 1'); r = await H('return g');
 ok('leaving the window on green: ROUND STOPPED, no time taken', r.st == 'early' && r.why == 'away' && r.tTimes.length == 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(80);
 ok('the mode cannot change in a round', (await H('return h.swap("c")')) === false && (await H('return g.mode')) == 't');
 // ten rounds: 300, 310 (steady), 250, 260 ... the last ones
 const TT = [300, 310, 250, 262, 240, 330, 280, 281, 290, 257];
 for (let i = 0; i < 10; i++) { await H('h.go(); h.set({ago:' + TT[i] + '}); return 1'); await p.mouse.click(...at(B, 240, 250)); await p.waitForTimeout(90); r = await H('return g');
   if (i == 1) { ok('a round within 30 ms of the one before is called steady', r.stdy && r.pops.includes('STEADY') && /And steady/.test(r.view[1][0]), r); await pic(p, B, 6); }
   if (i == 4) ok('round 5 says HALFWAY', r.pops.includes('HALFWAY') && r.tTimes.length == 5 && r.st == 'between', r.pops);
   if (i < 9) { await p.keyboard.press('Enter'); await p.waitForTimeout(90); } }
 r = await H('return g'); const got = r.tTimes, avg = Math.round(got.reduce((a, x) => a + x) / 10), spr = Math.max(...got) - Math.min(...got); let ls = await lsRec(p);
 ok('ten rounds end the game: score = 600 minus the average, the spread is slowest minus fastest', r.st == 'done' && got.length == 10 && r.tAvg == avg && r.tSc == 600 - avg && r.tSpr == spr && Math.abs(avg - 280) < 12, {avg, sc:r.tSc, spr:r.tSpr, got});
 ok('its own records are written: tb, ta, ts, tg', ls.tb == 600 - avg && ls.ta == avg && ls.ts == spr && ls.tg == 1, ls);
 ok('the Acorn Lamp is earned at 300 and put on', r.tSc >= 300 && r.skin == 'acorn' && r.newSk == 'Acorn Lamp' && /New lantern: Acorn Lamp/.test(r.view[1].join('|')), {sc:r.tSc, sk:r.skin, v:r.view});
 ok('Steady Ten touched nothing else: tickets, the arcade score, the Reaction records, no save', (await tix(p)) == t1 && (await p.evaluate(`${app}.state.score`)) == sc0 && ls.g == 5 && ls.ba == avgC && ls.ba < 270 && ls.bf == 214 && ls.r == 25 && ls.h.length == 3 && (await saved(p)) == 'null', {t:[t0, t1, await tix(p)], ls, s:await saved(p)});
 await p.waitForTimeout(800); await pic(p, B, 7);
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('H in Steady Ten opens its page: records, a way back, fits', c && c.tabs == '0010' && c.trec == [600 - avg, avg + ' ms', spr + ' ms', 1].join() && c.go == '1Back to the Reaction Test' && c.lock === '' && c.sh <= c.ch + 1 && c.okVis && c.live == 'tab-0,tab-1,tab-2,tab-3,rx-tgo,rx-ok', c);
 await pic(p, B, 8);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p);
 ok('How to play with six open or locked lanterns still fits, the Acorn Lamp is On', c && c.sks == 'plain1,jar1,pine1,gold0,moon0,acorn1,crown0' && c.skTops == 1 && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {sks:c.sks, sh:c.sh, ch:c.ch});
 await pic(p, B, 9);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // a worse game never lowers a record
 await p.keyboard.press(' '); await p.waitForTimeout(80);
 for (let i = 0; i < 10; i++) { await H('h.go(); h.set({ago:' + (400 + i * 30) + '}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(80); if (i < 9) { await p.keyboard.press(' '); await p.waitForTimeout(80); } }
 r = await H('return g'); const ls2 = await lsRec(p);
 ok('a slower game keeps the best score, average and spread, and counts the game', r.st == 'done' && !r.tNew && ls2.tb == ls.tb && ls2.ta == ls.ta && ls2.ts == ls.ts && ls2.tg == 2 && r.skin == 'acorn', ls2);
 await p.waitForTimeout(800);
 // Lantern Pick from Steady Ten, then back to the Reaction Test
 await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('the lower button goes to Lantern Pick, where the Steady Ten button sits in the middle', r.mode == 'p' && r.TB.y == 381 && r.TB.x == 165 && r.MB.y == 381 && r.HB.y == 381, r.TB);
 await pic(p, B, 10);
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('and from Lantern Pick it opens Steady Ten', r.mode == 't' && r.TB.y == 306, r.mode);
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('in Steady Ten the same button goes back to the Reaction Test', r.mode == 'c' && r.st == 'idle' && r.view[0] == 'REACTION TEST', r.mode);
 // the Reaction Test still saves, and a reload keeps everything
 await p.keyboard.press(' '); await p.waitForTimeout(80); await H('h.go(); h.set({ago:260}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await p.evaluate(app + '.close ? ' + app + '.close() : 0').catch(() => 0); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); r = await H('return g');
 ok('after a reload: the saved Reaction Test waits with its one round, Steady Ten records and the Acorn Lamp are kept', r.st == 'between' && r.resumed && r.times.length == 1 && r.rec.tb == ls.tb && r.rec.tg == 2 && r.skin == 'acorn' && r.tOpen && !r.canMB && (await H('return h.swap("t")')) === false, {st:r.st, res:r.resumed, t:r.times, rec:r.rec});
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('H works over a saved test, and the Steady Ten page says to finish it first', c && c.tabs == '1000', c && c.tabs);
 await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Steady Ten page over a saved test: play is off', c && c.go == '0Play Steady Ten' && /Finish your saved test first/.test(c.lock), c && [c.go, c.lock]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-react-rec', JSON.stringify({ba:270, bf:214, bs:330, g:5, e:2, r:25, pk:'pine'})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen and Steady Ten is open', B.x >= 0 && B.x + B.w <= 391 && r.tOpen && r.touch, B);
 await q.touchscreen.tap(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap on the button opens Steady Ten, the words say Tap', r.mode == 't' && /^Tap to start/.test(r.view[1][3]), r.view);
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.touchscreen.tap(...at(B, 240, 250)); await q.waitForTimeout(100); await HM('h.go(); h.set({ago:275}); return 1'); await q.touchscreen.tap(...at(B, 240, 250)); await q.waitForTimeout(120); r = await HM('return g');
 ok('phone: a tap on green takes the time', r.st == 'between' && r.tTimes.length == 1 && r.tTimes[0] >= 275 && r.tTimes[0] < 420, r.tTimes);
 await HM('h.set({st:"idle"}); return 1'); await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Steady Ten page fits', c && c.tabs == '0010' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.tabTops == 1, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 await q.tap('[data-tab="0"]'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: How to play fits with six lanterns on one line', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.skTops == 1, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, t:c.skTops});
 if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
