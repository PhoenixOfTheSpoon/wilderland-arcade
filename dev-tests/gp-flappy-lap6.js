// Games Polish, lap 6: Flapper. Snowy Hills (a winter ground for 9 medal points, a switch on the Medals page beside the Ribbon Trail),
// a BEST sign on the pair of logs that beats your record, a 'next' line on the end screen.
// Run: node -r ./dev-tests/disk-serve.js dev-tests/gp-flappy-lap6.js [shot.png]
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.flappy, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('flappy')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fl-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fl-ok]').getBoundingClientRect(), a = document.activeElement;
   const bt = n => { const e = c.querySelector('[data-gp='+n+']'); if (!e) return null; const R = e.getBoundingClientRect(); return {open:e.dataset.open, on:e.dataset.on, txt:e.textContent, l:R.left, r:R.right, t:R.top, b:R.bottom}; };
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), tr:bt('fl-trail'), sn:bt('fl-snow'),
     foc:a ? (a.dataset.gp || a.dataset.sk || a.tagName) : '', inCard:!!a && c.contains(a), live:[...c.querySelectorAll('button')].filter(e => e.dataset.open != '0').map(e => e.dataset.gp || e.dataset.sk).join()}; });
 const sideBySide = c => c && c.tr && c.sn && Math.abs(c.tr.t - c.sn.t) < 3 && c.tr.r < c.sn.l && c.tr.l >= c.l + 4 && c.sn.r <= c.r - 4;
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=fl-card]'));
 const live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['flappy'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-flappy-rec')), recLS = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-flappy-rec') || '{}'));
 const said = (r, t) => r.ban == t || r.banQ.includes(t);
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('flappy'"), src.indexOf("A.register('pong'"));
 ok('no emoji or symbol characters in the Flapper code', !/[^\x00-\x7F]/.test(blk));
 // an old record file with 8 medal points (bs 1, lg 2, cl 2, nb 2, nf 1)
 const OLD = JSON.stringify({bs:24, sk:'blue', lg:400, g:9, fl:300, cl:25, nb:20, nf:10, ng:2, tr:1});
 await p.evaluate(s => localStorage.setItem('wl-flappy-rec', s), OLD);
 await open(p, app); let B = await box(p), r, c;
 r = await H('return g');
 ok('an old record file loads unchanged: 8 points, Snowy Hills shut and off', (await raw(p)) == OLD && r.mpts == 8 && r.SNOW_NEED == 9 && !r.snowOpen && !r.snowOn && !r.snowNew && r.trailOn && r.ban == '' && !r.banQ.length, r);
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.click('[data-gp=fl-tab3]'); await p.waitForTimeout(300); c = await card(p);
 ok('Medals page: the shut Snowy Hills switch sits beside the Ribbon Trail, the page fits', c && c.sh <= c.ch + 1 && c.okVis && !c.bad && sideBySide(c) && c.sn.open == '0' && c.sn.txt == 'Snowy Hills at 9 points' && c.tr.txt == 'Ribbon Trail: on' && /Snowy Hills\./.test(c.txt) && c.live == 'fl-tab0,fl-tab1,fl-tab2,fl-tab3,fl-trail,fl-ok', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.waitForTimeout(300); await p.click('[data-gp=fl-snow]'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on the shut switch does nothing', !r.snowOn && r.rec.sn === undefined && (await raw(p)) == OLD && (await hasCard(p)), r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // the BEST sign
 await H('h.float(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(200);
 r = await H('h.set({pipes:[], t:0, pb0:1}); h.pipe(300, 200); h.pipe(480, 90); h.pipe(660, 330); return h.gp()');
 ok('the sign is on the pair that would be a new best (the second one when the best is 1)', r.pb0 == 1 && r.best && r.best.i == 1 && r.best.gy == 90 && r.best.low === true, r.best);
 await p.waitForTimeout(350); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 r = await H('h.set({pipes:[], t:0, pb0:0}); h.pipe(300, 200); return h.gp()'); ok('no sign without a best', r.best === null, r.best);
 r = await H('h.set({pipes:[], t:0, pb0:1, score:0}); h.pipe(300, 200); h.pipe(480, g.GROUND - g.GAP - 40); return h.gp()');
 ok('a short lower log: the sign goes on the upper log', r.best && r.best.i == 1 && r.best.low === false, r.best);
 r = await H('h.set({pipes:[], t:0, pb0:1, score:0}); h.pipe(g.BX - 60, 200); h.pipe(g.BX + 40, 200); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('past it: NEW BEST is said and the sign is gone; the logs carry no new field', r.score == 2 && said(r, 'NEW BEST') && r.best === null && (await H('return h.snapNow().pipes.every(q => Object.keys(q).sort().join() == "gy,p,x")')), [r.score, r.ban, r.banQ, r.best]);
 await p.waitForTimeout(2500);
 // a close call is in the flight's summary
 r = await H('h.float(0); h.set({pipes:[], t:0, y:205+13, vy:0}); h.pipe(g.BX - 41, 200); return 1'); await p.waitForTimeout(350); r = await H('h.float(1); return h.gp()');
 ok('a close call is counted in the end screen line', r.closeN == 1 && /^Flaps \d+, close calls 1$/.test(r.sum) && r.rec.cl == 26, [r.closeN, r.sum, r.rec.cl, r.st]);
 // the ninth medal point, earned in play
 const pass = async o => { await H(`h.set(${JSON.stringify(Object.assign({pipes:[], t:0}, o))}); h.pipe(g.BX - 60, 200); return 1`); await p.waitForTimeout(300); return H('return g'); };
 r = await pass({score:24, pb0:24});
 ok('25 logs: the ninth point opens Snowy Hills and puts it on, said once', r.score == 25 && (await live()) == 25 && r.mpts == 9 && r.snowOpen && r.snowOn && r.snowNew && r.rec.sn === 1 && said(r, 'NEW: SNOWY HILLS') && said(r, 'SILVER MEDAL: LOG HOPPER'), r);
 const y0 = r.flakeY.slice(); await p.waitForTimeout(1500); r = await H('return g');
 ok('the flakes fall (Animations on)', r.flakeY.some((v, i) => Math.abs(v - y0[i]) > 8), r.flakeY.slice(0, 4));
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(200); const y1 = (await H('return g')).flakeY; await p.waitForTimeout(500); r = await H('return g');
 ok('Animations off: the flakes stand still, the snow is still drawn on', r.snowOn && r.flakeY.every((v, i) => v == y1[i]), r.flakeY.slice(0, 4));
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 await p.waitForTimeout(7000); r = await pass({score:25}); ok('the next pair says nothing about snow again', r.score == 26 && !said(r, 'NEW: SNOWY HILLS'), [r.ban, r.banQ]);
 await p.waitForTimeout(4000);
 await H('h.float(0); h.set({y:g.GROUND + 5}); return 1'); await p.waitForTimeout(1400); r = await H('return g');
 ok('the flight ends; the end screen has the next bird', r.st == 'dead' && r.next == 'Next bird: Gold Star at 50 logs' && r.snowNew, [r.st, r.next]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 let ls = await recLS(p);
 ok('the record file gained only sn; nothing went down', ls.sn === 1 && ls.tr === 1 && ls.bs >= 26 && ls.lg >= 403 && ls.cl >= 26 && ls.nb == 20 && ls.nf == 10 && ls.ng == 2 && ls.g == 10 && Object.keys(ls).sort().join() == 'bs,cl,fl,g,lg,nb,nf,ng,sk,sn,tr', ls);
 // the switch
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.click('[data-gp=fl-tab3]'); await p.waitForTimeout(450); c = await card(p);
 ok('Medals page with the switch open and on: fits, side by side', c && c.sh <= c.ch + 1 && c.okVis && sideBySide(c) && c.sn.open == '1' && c.sn.on == '1' && c.sn.txt == 'Snowy Hills: on' && c.live == 'fl-tab0,fl-tab1,fl-tab2,fl-tab3,fl-trail,fl-snow,fl-ok', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=fl-snow]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click takes the snow off (sn 0), the ribbon is untouched', c.sn.on == '0' && c.sn.txt == 'Snowy Hills: off' && !r.snowOn && r.snowOpen && r.rec.sn === 0 && r.trailOn && (await recLS(p)).sn === 0, r.rec);
 await p.waitForTimeout(400); const seen = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); c = await card(p); seen.push(c.foc + (c.inCard ? '' : '!OUT')); if (c.foc == 'fl-snow') break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('Tab reaches the switch and Enter puts the snow back on; the focus stays on it', seen[seen.length-1] == 'fl-snow' && c && c.sn.on == '1' && c.foc == 'fl-snow' && r.snowOn && r.rec.sn === 1, [seen, c && c.sn]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // a saved flight and a reload
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.float(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H('h.set({pipes:[], t:0}); h.pipe(170, 200); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('a new flight: a pair of logs is 1 point', r.st == 'play' && r.mode == 'c' && r.score == 1 && (await live()) == 1, [r.st, r.score]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(80);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await saved();
 ok('the flight is saved with the same fields as before', (() => { try { const o = JSON.parse(snap); return Object.keys(o).sort().join() == 'fl,pipes,score,shields,sv,y' && o.score == 1 && o.pipes.every(q => Object.keys(q).sort().join() == 'gy,p,x'); } catch(e) { return false; } })(), snap && snap.slice(0, 160));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the flight waits (1 log), the snow is on, nothing is announced', r.st == 'ready' && r.resumed && r.score == 1 && r.snowOn && r.rec.sn == 1 && r.trailOn && r.mpts == 9 && !r.snowNew && r.ban == '' && !r.banQ.length && r.pb0 >= 26, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 4));
 await b.close();
 // phone: old records that already have 9 points
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const OLD2 = JSON.stringify({bs:30, sk:'blue', lg:420, cl:30, nb:22, nf:60, ng:3, wb:7, wg:5, wf:2});
 await q.evaluate(s => localStorage.setItem('wl-flappy-rec', s), OLD2);
 await open(q, M.app); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: old records with 11 points: the snow is open but not put on, nothing is announced, the file is not rewritten', r.mpts == 11 && r.snowOpen && !r.snowOn && r.ban == '' && !r.banQ.length && r.touch && (await raw(q)) == OLD2, r);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(500);
 await q.tap('[data-gp=fl-tab3]'); await q.waitForTimeout(400); c = await card(q);
 ok('phone: the Medals page is inside the screen and fits, the two switches side by side', c && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && sideBySide(c) && c.sn.open == '1' && c.sn.on == '0' && c.tr.open == '1', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await q.tap('[data-gp=fl-snow]'); await q.waitForTimeout(400); c = await card(q); r = await HM('return g'); ls = await recLS(q);
 ok('phone: a tap puts the snow on; the record file only gained sn', c && c.sn.on == '1' && r.snowOn && ls.sn === 1 && ls.bs == 30 && ls.nb == 22 && ls.nf == 60 && ls.wb == 7 && ls.tr === undefined && Object.keys(ls).length == 11, ls);
 await q.tap('[data-gp=fl-ok]'); await q.waitForTimeout(300);
 ok('phone: Firefly Night starts', (await HM('return h.night()')) === true);
 await HM('h.float(1); return 1'); await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(3200); r = await HM('return g');
 ok('phone: the snow is on at night too, no sign on a side course', r.st == 'play' && r.mode == 'n' && r.snowOn && r.best === null, [r.st, r.best]);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
