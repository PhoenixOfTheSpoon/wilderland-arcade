// Games Polish, lap 3: Trail Runner (44r). CREEK DASH (1,500 m against a stopwatch; own records, no hearts, points, tickets or saves; opens after
// 2 Acorn Hunts), the creek, the hedgehog, the feather, the finish gate, the River coat, three buttons in a row, the third card tab, Tab inside the
// card, a jump pressed during READY is kept, and that Trail Runner and Acorn Hunt themselves are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && x.HUNT_T) x = {st:x.st, mode:x.mode, dSp:x.dSp, speed:x.speed, slow:x.slow, dHits:x.dHits, dFe:x.dFe, pops:x.pops, p:x.p, readyT:x.readyT, readyJ:x.readyJ, paused:x.paused, dT:x.dT, dCs:x.dCs, dNew:x.dNew, dCoat:x.dCoat, coat:x.coat, rec:x.rec, dist:x.dist, nobs:x.nobs, skip:x.skip, dOpen:x.dOpen, hT:x.hT}; if (x && x.txt) x.txt = x.txt.length; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.runner(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('runner')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tr-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=tr-ok]').getBoundingClientRect(), T = s => { const e = c.querySelector(s); return e ? e.textContent : ''; }, a = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), tabR:[...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top)).join(','),
     lock:!!c.querySelector('[data-gp=tr-dlock]'), go:!!c.querySelector('[data-gp=tr-dgo]'), drec:[...c.querySelectorAll('[data-drec]')].map(e => e.textContent).join('|'), river:T('[data-gp=tr-river]'), pics:c.querySelectorAll('[data-gp=tr-dpics] canvas').length, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(','), skR:[...c.querySelectorAll('[data-sk]')].map(e => Math.round(e.getBoundingClientRect().top)).join(','),
     foc:a && c.contains(a) ? (a.dataset.tab || a.dataset.sk || a.dataset.gp || a.textContent) : null, ring:a && c.contains(a) ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tr-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-runner-rec'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['runner'] || null)`);
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, ${app}.P.earned])`);
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('runner'"), src.indexOf('\n}});\n', src.indexOf("A.register('runner'")));
 ok('no emoji or symbol characters in the Trail Runner code', !/[^\x00-\x7F]/.test(blk));
 const OLD = {g:7, bs:900, bd:80, ba:4, ac:9, td:6000, sk:'moss', hb:20, hg:1, ha:40};
 await p.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('a record file from before this build loads unchanged and is not rewritten', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await lsRec(p)) == JSON.stringify(OLD) && r.coat == 'moss', r.rec);
 ok('start screen: three buttons in one row inside the board, Creek Dash locked', r.st == 'ready' && r.mode == 'run' && r.hOpen && !r.dOpen && r.DASH_NEED == 2 && r.HB.x >= 8 && r.HN.x >= r.HB.x + r.HB.w + 6 && r.HD.x >= r.HN.x + r.HN.w + 6 && r.HD.x + r.HD.w <= 552 && r.HB.y == r.HN.y && r.HN.y == r.HD.y, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.HD))); await W(250); c = await card(p); r = await H('return g');
 ok('the locked Creek Dash button opens its card page and starts nothing', c && c.tabs == '00100' && c.lock && !c.go && /Opens after 2 Acorn Hunts\. You have finished 1\./.test(c.txt) && /1,500 metres/.test(c.txt) && /a lower time is better/.test(c.txt) && /pays no points or tickets/.test(c.txt) && /C or the third button/.test(c.txt) && c.drec == 'none yet|0|0' && /3 finished dashes\. You have 0\./.test(c.river) && !c.bad && r.st == 'ready' && r.mode == 'run', c);
 ok('the Creek Dash page fits without scrolling, three pictures, three tabs on one line', c && c.sh <= c.ch + 1 && c.okVis && c.pics == 3 && new Set(c.tabR.split(',')).size == 1, c && {sh:c.sh, ch:c.ch, t:c.tabR});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // ---- Tab inside the card ----
 await W(300); await p.keyboard.press('Tab'); c = await card(p); ok('Tab goes to the first button of the card, with a ring', c.foc == 'help' && /solid 3px/.test(c.ring), c);
 await p.keyboard.press('Shift+Tab'); c = await card(p); ok('Shift+Tab from the first goes to Got it (it stays in the card)', c.foc == 'tr-ok', c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('Tab walks on: the second tab', c.foc == 'hunt', c);
 await W(200); await p.keyboard.press('Enter'); await W(250); c = await card(p); ok('Enter presses the tab in the ring, the card stays and the ring stays on it', c && c.tabs == '01000' && c.foc == 'hunt', c);
 await p.keyboard.press('Shift+Tab'); await W(450); await p.keyboard.press(' '); await W(250); c = await card(p); ok('Space presses a tab too: How to play, six coats on one line, it fits', c && c.tabs == '10000' && c.foc == 'help' && c.sks == 'rust1,moss1,dusk0,gold0,frost0,river0' && Math.max(...c.skR.split(',')) - Math.min(...c.skR.split(',')) <= 3 && c.sh <= c.ch + 1 && /3 dashes/.test(c.txt) && /150 hunt acorns/.test(c.txt) && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 { const seen = []; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); seen.push((await card(p)).foc); } ok('Tab skips the locked coats and comes round again', seen.join(',') == 'hunt,dash,med,day,rust,moss,tr-ok,help', seen); }
 await p.keyboard.press('Escape'); await W(200); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('c'); await W(250); c = await card(p); r = await H('return g'); ok('C while it is locked opens the same page', c && c.tabs == '00100' && c.lock && r.mode == 'run', c); await p.keyboard.press('Escape'); await W(200);
 // ---- Trail Runner: a jump pressed during READY is kept ----
 await p.keyboard.press(' '); await W(300); await H('h.set({clear:1}); return 1'); r = await H('return g');
 ok('Space starts a run of Trail Runner as before', r.st == 'play' && r.mode == 'run' && r.speed > 200 && r.speed < 330 && r.lives >= 1, r);
 await H('h.pause(); return 1'); await W(450); await p.keyboard.press(' '); await W(120); r = await H('return g'); ok('Space goes on: READY, not a jump', !r.paused && r.readyT > 0 && r.p.jumps == 0 && !r.readyJ, r);
 await p.keyboard.press(' '); await W(60); r = await H('return g'); ok('a jump pressed during READY waits', r.readyT > 0 && r.readyJ && r.p.jumps == 0 && r.p.y == 270, r);
 await W(600); r = await H('return g'); ok('and is jumped the moment READY ends', r.readyT == 0 && !r.readyJ && r.p.y < 270, r);
 await W(800); await H('h.pause(); return 1'); await W(450); await p.mouse.click(...at(B, 300, 150)); await W(900); r = await H('return g'); ok('one click to go on is still not a jump', !r.paused && r.readyT == 0 && r.p.jumps == 0, r);
 await H('h.set({clear:1, lives:1, inv:0, ob:{x:112}}); return 1'); await W(400); r = await H('return g');
 if (r.st != 'over') { await W(900); r = await H('return g'); }
 ok('Trail Runner: the last heart still ends the run and counts it', r.st == 'over' && r.mode == 'run' && r.rec.g == 8, r);
 // ---- Creek Dash, opened by two hunts ----
 await W(800); await p.keyboard.press('h'); await W(200); await H('h.set({hT:.05}); return 1'); await W(1000); r = await H('return g');
 ok('a second finished Acorn Hunt opens Creek Dash', r.st == 'over' && r.mode == 'hunt' && r.rec.hg == 2 && r.dOpen, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const m0 = await money(), rec0 = JSON.parse(await lsRec(p));
 await p.mouse.click(...at(B, ...mid(r.HD))); await W(150); r = await H('return g');
 ok('the third button starts a dash: READY first, the clock at 0, speed 300', r.st == 'play' && r.mode == 'dash' && r.readyT > 0 && r.dT == 0 && r.dSp == 300 && r.dist == 0 && r.DASH_M == 1500, r);
 await W(1700); r = await H('return g'); ok('then the clock runs and the trail gets faster by itself', r.readyT == 0 && r.dT > .5 && r.dT < 1.4 && r.dSp > 300 && r.dSp < 310 && Math.abs(r.speed - r.dSp) < .2 && r.dist > 100, r);
 await W(2500); r = await H('return g'); const kinds = [...new Set(r.obs.map(o => o.k))];
 ok('the trail lays out its own things', r.nobs > 0 && kinds.every(k => ['log','rock','branch','bird','creek','hog'].includes(k)) && r.items.every(i => i.f == 1), {kinds, n:r.nobs});
 ok('nothing is saved during a dash', (await saved(p, app)) == 'null');
 await H('h.set({clear:1}); return 1'); await W(1300); let s0 = (await H('return g.dSp')); const h0 = (await H('return g.dHits'));
 await H('h.set({item:{x:112, y:248, f:1}}); return 1'); await W(200); r = await H('return g'); ok('a feather makes the trail faster at once', r.dFe == 1 && r.dSp > s0 + 24 && r.dSp < s0 + 28 && r.pops.includes('FASTER!'), {s0, s:r.dSp, pops:r.pops});
 await H('h.set({dSp:440}); h.set({ob:{x:112}}); return 1'); await W(200); r = await H('return g');
 ok('a log only makes you stumble and takes some speed away', r.st == 'play' && r.slow > 0 && r.p.inv > 0 && r.dSp > 349 && r.dSp < 353 && Math.abs(r.speed - r.dSp*.45) < .1 && r.dHits == h0 + 1 && r.pops.includes('OOPS!'), r);
 await W(1300); r = await H('return g'); ok('then the trail is back at its speed', r.slow == 0 && Math.abs(r.speed - r.dSp) < .2, r);
 await H('h.set({clear:1}); h.set({dSp:310}); h.set({ob:{x:112}}); return 1'); await W(200); r = await H('return g'); ok('the speed never drops under the starting speed', r.dSp >= 300 && r.dSp < 302, r);
 await W(1300); await H('h.set({clear:1, inv:0}); h.set({ob:{x:70, y:270, w:84, h:8, k:"creek"}}); return 1'); await W(150); r = await H('return g');
 ok('a creek you run into is a splash: a stumble once, nothing lost', r.st == 'play' && r.slow > 0 && r.pops.includes('SPLASH!') && r.dHits == h0 + 3, r);
 if (shot) { await H('h.set({ob:{x:300, y:270, w:26, h:20, k:"hog", vx:40}}); h.set({item:{x:420, y:190, f:1}}); h.set({ob:{x:470, y:270, w:84, h:8, k:"creek"}}); return 1'); await W(60); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); await H('h.set({clear:1}); return 1'); }
 await W(1300); await H('h.set({clear:1}); h.set({y:130}); h.set({ob:{x:60, y:270, w:84, h:8, k:"creek"}}); return 1'); await W(120); r = await H('return g');
 ok('a creek you jump does nothing', r.slow == 0 && r.dHits == h0 + 3, r);
 await W(700); await H('h.set({clear:1}); h.set({ob:{x:520, y:270, w:26, h:20, k:"hog", vx:40}}); return 1'); const o0 = await H('return {x:g.obs[0].x, s:g.speed}'); await W(400); r = await H('return g');
 ok('a hedgehog walks your way', r.obs.length == 1 && r.obs[0].k == 'hog' && (o0.x - r.obs[0].x) > o0.s*.3 + 8, {o0, x:r.obs[0] && r.obs[0].x});
 await H('h.set({clear:1}); h.pause(); return 1'); await W(80); const t0 = (await H('return g.dT')); await W(500); r = await H('return g');
 ok('the clock stands still in a pause', r.paused && r.dT == t0 && r.mode == 'dash', {t0, t:r.dT});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await W(900); r = await H('return g'); ok('Space goes on', !r.paused && r.readyT == 0 && r.dT > t0, r);
 await H('h.set({clear:1, dDist:14300}); return 1'); await W(350); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.set({clear:1, dDist:14990}); return 1'); await W(300); r = await H('return g');
 ok('the finish gate ends the dash: the time is kept, the old records untouched', r.st == 'over' && r.mode == 'dash' && r.overT > 0 && r.dCs > 0 && r.rec.dg == 1 && r.rec.db == r.dCs && r.rec.df == 1 && !r.dNew && !r.dCoat && r.rec.g == rec0.g && r.rec.bs == rec0.bs && r.rec.td == rec0.td && r.rec.hb == rec0.hb && r.rec.ha == rec0.ha && r.rec.hg == 2 && r.rec.sk == 'moss', r);
 const cs1 = r.dCs; ok('the records are in wl-runner-rec', JSON.parse(await lsRec(p)).db == cs1);
 await p.keyboard.press(' '); await W(100); ok('the end screen waits 0.7 s', (await H('return g.st')) == 'over');
 await W(800); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('a dash pays no tickets', (await money()) == m0); ok('and is not saved', (await saved(p, app)) == 'null');
 await p.keyboard.press(' '); await W(200); r = await H('return g'); ok('Space dashes again from zero', r.st == 'play' && r.mode == 'dash' && r.dT == 0 && r.dist == 0 && r.dFe == 0 && r.dHits == 0 && r.dSp == 300, r);
 await W(1200); await H('h.set({clear:1, dDist:14995}); return 1'); await W(300); r = await H('return g');
 ok('a faster dash is a NEW BEST and the best time goes down', r.st == 'over' && r.dNew && r.dCs < cs1 && r.rec.db == r.dCs && r.rec.dg == 2, r); const cs2 = r.dCs;
 await W(800); await p.keyboard.press(' '); await W(1200); await H('h.set({clear:1, dT:500, dDist:14995}); return 1'); await W(300); r = await H('return g');
 ok('a slower dash never makes the best time worse; the third finished dash gives the River coat, put on at once', r.st == 'over' && !r.dNew && r.dCs > 50000 && r.rec.db == cs2 && r.rec.dg == 3 && r.dCoat && r.coat == 'river' && r.rec.sk == 'river', r);
 if (shot) { await W(800); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 await W(800); await p.evaluate(app+'.closeAll()'); await W(600); ok('closing on a dash end screen saves nothing', (await saved(p, app)) == 'null');
 await open(p, app); await resume(p); await W(600); await quiet(p); B = await box(p); r = await H('return g');
 ok('reopened: the Trail Runner start screen, the dash records and the coat are kept', r.st == 'ready' && r.mode == 'run' && !r.skip && r.rec.db == cs2 && r.rec.dg == 3 && r.coat == 'river' && r.rec.g == 8 && r.dOpen, r);
 await p.keyboard.press('c'); await W(200); r = await H('return g'); ok('C starts a dash when it is open', r.st == 'play' && r.mode == 'dash', r);
 await W(1500); await p.evaluate(app+'.closeAll()'); await W(600); ok('closing in the middle of a dash saves nothing', (await saved(p, app)) == 'null');
 await open(p, app); await resume(p); await W(600); await quiet(p); B = await box(p); r = await H('return g');
 await p.mouse.click(...at(B, ...mid(r.HB))); await W(500); await p.click('[data-tab=dash]'); await W(250); c = await card(p);
 ok('the open Creek Dash page: records, the coat line, a Start button, fits', c && c.go && !c.lock && c.drec == (cs2/100).toFixed(2) + ' s|3|1' && /You have the River coat/.test(c.river) && c.sh <= c.ch + 1 && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await W(300); await p.click('[data-tab=help]'); await W(250); c = await card(p); ok('the River coat is open and worn on the coat row', c && /river1/.test(c.sks), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await W(300); await p.click('[data-tab=dash]'); await W(450); await p.click('[data-gp=tr-dgo]'); await W(200); r = await H('return g');
 ok('Start a dash on the card starts one', r.st == 'play' && r.mode == 'dash' && !r.help, r);
 await W(1000); await H('h.set({clear:1, dDist:14995}); return 1'); await W(1200); r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.HD))); await W(200); r = await H('return g');
 ok('the third button of the dash end screen goes back to Trail Runner', r.st == 'ready' && r.mode == 'run' && r.score == 0, r);
 await p.keyboard.press('h'); await W(300); r = await H('return g'); ok('H still starts an Acorn Hunt at its own speed', r.st == 'play' && r.mode == 'hunt' && r.speed == 330 && r.hT > 59, r);
 await H('h.set({hT:.05}); return 1'); await W(1000); await p.keyboard.press('h'); await W(200);
 await p.keyboard.press(' '); await W(400); r = await H('return g'); ok('and Trail Runner runs as before, in the River coat', r.st == 'play' && r.mode == 'run' && r.lives >= 1 && r.speed > 200 && r.speed < 330 && r.coat == 'river', r);
 await W(600); if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await saved(p, app)); ok('a run of Trail Runner is still saved with the old fields only', sv && Object.keys(sv).sort().join() == 'acorns,dist,items,lives,nextAt,obs,p,score,speed,v', sv && Object.keys(sv));
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-runner-rec', JSON.stringify({g:7, bs:900, bd:80, ba:4, ac:9, td:6000, sk:'moss', hb:20, hg:2, ha:40})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: three buttons inside the board, Creek Dash open', r.st == 'ready' && r.dOpen && r.HD.x + r.HD.w <= 552 && B.x >= -1 && B.x + B.w <= B.iw + 1, {r:r.HD, B});
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.HD))); await q.waitForTimeout(1300); r = await HM('return g'); ok('phone: a tap on Creek Dash starts a dash', r.st == 'play' && r.mode == 'dash' && r.dT > 0, r);
 await HM('h.set({clear:1}); return 1'); await q.touchscreen.tap(...at(B, 280, 120)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap jumps', r.p.y < 270, r.p);
 await q.waitForTimeout(1500); if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await HM('h.set({clear:1, dDist:14995}); return 1'); await q.waitForTimeout(1200); r = await HM('return g'); ok('phone: the dash ends at the gate', r.st == 'over' && r.rec.dg == 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.HB))); await q.waitForTimeout(500); await q.tap('[data-tab=dash]'); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Creek Dash page sits inside the screen and speaks of the button, not of C', c && c.l >= -1 && c.r <= c.iw + 1 && /The third button on the start/.test(c.txt) && !/C or the/.test(c.txt) && c.okVis && c.tabs == '00100', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
