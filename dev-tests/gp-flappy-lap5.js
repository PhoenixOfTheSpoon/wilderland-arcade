// Games Polish, lap 5: Flapper. A Medals page (six medals read from the records players already have), the Ribbon Trail for 6 medal points,
// Give up on the pause screen of Firefly Night and Windy Ridge (pill or G), five banners can wait.
// Run: node -r ./dev-tests/disk-serve.js dev-tests/gp-flappy-lap5.js [shot.png]
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.flappy, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('flappy')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fl-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fl-ok]').getBoundingClientRect(), a = document.activeElement, tr = c.querySelector('[data-gp=fl-trail]'), mp = c.querySelector('[data-gp=fl-mpts]');
   const tabs = [...c.querySelectorAll('[data-gp^=fl-tab]')].map(e => e.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     tabs:tabs.length, tabLine:tabs.every(t => Math.abs(t.top + t.bottom - tabs[0].top - tabs[0].bottom) < 8 && t.height < 30 * r.width / 452) && tabs[tabs.length-1].right <= r.right - 8,
     md:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m).join(), mdV:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.v).join(), mdW:Math.max(...[...c.querySelectorAll('[data-md]')].map(e => e.scrollWidth - e.clientWidth), 0),
     got:[...c.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join(''), lims:[...c.querySelectorAll('[data-tier]')].map(e => e.textContent).join(),
     pts:mp ? mp.dataset.pts : null, ptsTxt:mp ? mp.textContent : '', tr:tr ? {open:tr.dataset.open, on:tr.dataset.on, txt:tr.textContent} : null, bad2:!!c.querySelector('[data-gp=fl-mbad]'), tpic:!!c.querySelector('[data-gp=fl-tpic]'),
     foc:a ? (a.dataset.gp || a.dataset.sk || a.tagName) : '', inCard:!!a && c.contains(a), live:[...c.querySelectorAll('button')].filter(e => e.dataset.open != '0').map(e => e.dataset.gp || e.dataset.sk).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=fl-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['flappy'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-flappy-rec')), recLS = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-flappy-rec') || '{}'));
 const said = (r, t) => r.ban == t || r.banQ.includes(t);
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('flappy'"), src.indexOf("A.register('pong'"));
 ok('no emoji or symbol characters in the Flapper code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an old record file
 const OLD = JSON.stringify({bs:12, sk:'blue', lg:120, g:9, fl:300, cl:4, nb:9, nf:8, ng:2});
 await p.evaluate(s => localStorage.setItem('wl-flappy-rec', s), OLD);
 await open(p, app); let B = await box(p), r, c;
 r = await H('return g');
 ok('an old record file loads unchanged, is not rewritten, and already counts 3 medal points', (await raw(p)) == OLD && r.skin == 'blue' && r.md.join() == '1,1,0,1,0,0' && r.mpts == 3 && !r.trailOpen && !r.trailOn && r.TRAIL_NEED == 6 && r.newMd == '' && r.ban == '' && !r.banQ.length, r);
 ok('the limits', JSON.stringify(r.MDS.map(e => e.lim)) == '[[10,25,50],[100,400,1500],[5,25,100],[8,20,40],[10,50,200],[6,15,30]]' && r.MDS.map(e => e.k).join() == 'bs,lg,cl,nb,nf,wb', r.MDS);
 // the card
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('the Flapper page: four tabs on one line, still fits', c && c.tabs == 4 && c.tabLine && c.sh <= c.ch + 1 && c.okVis && !c.bad && c.live == 'fl-tab0,fl-tab1,fl-tab2,fl-tab3,plain,blue,fl-ok', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-gp=fl-tab1]'); await p.waitForTimeout(250); c = await card(p); ok('the Firefly Night page still fits', c && c.tabLine && c.sh <= c.ch + 1 && c.okVis && /Sliding gaps/.test(c.txt), c);
 await p.click('[data-gp=fl-tab2]'); await p.waitForTimeout(250); c = await card(p); ok('the Windy Ridge page still fits', c && c.tabLine && c.sh <= c.ch + 1 && c.okVis && /Gusts\./.test(c.txt), c);
 await p.click('[data-gp=fl-tab3]'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page: six rows with their steps, 3 points, fits, nothing cut off, no symbols', c && c.md == 'bs1,lg1,cl0,nb1,nf0,wb0' && c.mdV == '12,120,4,9,8,0' && c.got == '100100000100000000' && c.lims == '10,25,50,100,400,1,500,5,25,100,8,20,40,10,50,200,6,15,30' && c.pts == '3' && c.ptsTxt == 'Medal points: 3 of 18' && c.mdW <= 0 && c.tabLine && c.sh <= c.ch + 1 && c.okVis && !c.bad && !c.bad2 && c.tpic, c);
 ok('the Ribbon Trail button is shut and says what it needs', c && c.tr && c.tr.open == '0' && c.tr.on == '0' && c.tr.txt == 'Ribbon Trail at 6 medal points', c && c.tr);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.waitForTimeout(300); await p.click('[data-gp=fl-trail]'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on the shut button does nothing', r.rec.tr === undefined && !r.trailOn && (await raw(p)) == OLD && (await hasCard(p)), r.rec);
 const seen = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); c = await card(p); seen.push(c.foc + (c.inCard ? '' : '!OUT')); }
 ok('Tab goes round the Medals page and skips the shut button', seen.join() == 'fl-tab0,fl-tab1,fl-tab2,fl-tab3,fl-ok,fl-tab0', seen);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'flappy');
 // medals earned in Flapper
 const tix0 = await tix();
 await H('h.float(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(200);
 const pass = async o => { await H(`h.set(${JSON.stringify(Object.assign({pipes:[], t:0}, o))}); h.pipe(g.BX - 60, 200); return 1`); await p.waitForTimeout(300); return H('return g'); };
 r = await pass({score:24});
 ok('25 logs: SILVER MEDAL: LOG HOPPER is said once, the score reaches the arcade as always', r.score == 25 && (await live()) == 25 && r.md.join() == '2,1,0,1,0,0' && r.mpts == 4 && said(r, 'SILVER MEDAL: LOG HOPPER') && r.newMd == 'Silver medal: Log Hopper' && said(r, 'NEW LOOK: REDBIRD') && !r.trailOn && r.rec.tr === undefined, r);
 if (shot) { await p.waitForTimeout(1500); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 await p.waitForTimeout(6000); r = await pass({score:31});
 ok('a pair of logs that earns nothing says nothing', r.score >= 32 && r.score < 35 && r.ban == '' && !r.banQ.length && r.mpts == 4, [r.score, r.ban, r.banQ]);
 r = await pass({score:49, rec:{lg:399}});
 const all5 = ['50 LOGS', 'NEW LOOK: GOLD STAR', 'GOLD MEDAL: LOG HOPPER', 'SILVER MEDAL: LONG HAULER', 'NEW: RIBBON TRAIL'];
 ok('50 logs with two medals at once: five banners wait, none is dropped', all5.every(t => said(r, t)) && r.banQ.length + (r.ban ? 1 : 0) == 5, [r.ban, r.banQ]);
 ok('the sixth medal point opens the Ribbon Trail, puts it on and writes it at once', r.mpts == 6 && r.trailOpen && r.trailOn && r.trailNew && r.rec.tr == 1 && (await recLS(p)).tr == 1, r.rec);
 await p.waitForTimeout(1200); r = await H('return g');
 ok('the ribbon follows the bird: points behind it, in order, never ahead', r.trailN >= 8 && r.trailX.every((x, i) => x <= r.BX - 12 && x >= r.BX - 101 && (!i || x < r.trailX[i-1])), r.trailX);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // G and the pill do nothing in Flapper itself
 await p.keyboard.press('Enter'); await p.waitForTimeout(600); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('Flapper paused: G does nothing', r.st == 'ready' && r.paused && !r.gave && r.score == 50, r.st);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('the hook refuses a give up in Flapper', (await H('return h.giveUp()')) === false);
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H('h.float(0); h.set({shields:0, inv:0, pipes:[], t:0, y:100, vy:0}); h.pipe(90, 250); return 1'); await p.waitForTimeout(1500); r = await H('return g');
 ok('the end screen keeps the news; tickets were paid by the arcade as always', r.st == 'dead' && r.newMd == 'Silver medal: Long Hauler' && r.trailNew && (await tix()) >= tix0 && r.rec.g == 10, [r.newMd, await tix(), tix0]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('the next start screen: the news is gone, the ribbon stays', r.st == 'ready' && r.newMd == '' && !r.trailNew && r.trailOn, r);
 // the switch
 await H('h.medCard(); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the Medals page now: 6 points, the button open and on, still fits', c && c.md == 'bs3,lg2,cl0,nb1,nf0,wb0' && c.pts == '6' && c.tr.open == '1' && c.tr.on == '1' && c.tr.txt == 'Ribbon Trail: on' && c.sh <= c.ch + 1 && c.okVis && c.mdW <= 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.click('[data-gp=fl-trail]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click takes the ribbon off, and the card stays', c && c.tr.on == '0' && c.tr.txt == 'Ribbon Trail: off' && !r.trailOn && r.rec.tr === 0 && r.trailOpen && (await recLS(p)).tr === 0, c && c.tr);
 await p.waitForTimeout(400); for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); c = await card(p);
 ok('Tab reaches the open button', c.foc == 'fl-trail', c.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Enter puts it on again and the focus stays on the button', c && c.tr.on == '1' && c.foc == 'fl-trail' && r.trailOn && r.rec.tr == 1, c && [c.tr, c.foc]);
 await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // give up on Firefly Night
 const tix1 = await tix(), live1 = await live(); let rec1 = await H('return JSON.parse(JSON.stringify(g.rec))');
 ok('Firefly Night starts', (await H('return h.night()')) === true);
 await H('h.float(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({score:5, pipes:[], flies:[], t:0}); return 1');
 await p.keyboard.press('Enter'); await p.waitForTimeout(60); await p.keyboard.press('g'); await p.waitForTimeout(60); r = await H('return g');
 ok('G in the first 0.35 s of a pause is refused', r.st == 'ready' && r.paused && !r.gave, r.st);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
 ok('G gives up the paused night flight: nothing counted', r.st == 'dead' && r.gave && !r.paused && r.rec.ng == rec1.ng && r.rec.nb == rec1.nb && r.score == 5, r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 r = await H('return g'); ok('the bird stays in the air on the STOPPED screen, and the Back button shows', Math.abs(r.y - 200) < 140 && r.y < r.GROUND - 40 && r.showNB, r.y);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('the next press goes back to the Firefly Night start screen', r.st == 'ready' && r.mode == 'n' && !r.gave && r.score == 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 await p.mouse.click(...at(B, r.PB.x, r.PB.y)); await p.waitForTimeout(550); r = await H('return g');
 ok('the round button pauses', r.st == 'ready' && r.paused, r.st);
 await p.mouse.click(...at(B, r.GV.x + r.GV.w/2, r.GV.y + r.GV.h/2)); await p.waitForTimeout(900); r = await H('return g');
 ok('the Give up pill gives up too', r.st == 'dead' && r.gave && r.rec.ng == rec1.ng, r.st);
 await p.mouse.click(...at(B, r.NB.x + r.NB.w/2, r.NB.y + r.NB.h/2)); await p.waitForTimeout(300); r = await H('return g');
 ok('Back to Flapper from the STOPPED screen', r.mode == 'c' && r.st == 'ready' && !r.gave, r);
 // give up on Windy Ridge
 await H('h.set({rec:{nb:10}, quiet:1}); return 1'); rec1 = await H('return JSON.parse(JSON.stringify(g.rec))');
 ok('Windy Ridge starts', (await H('return h.wind()')) === true);
 await p.keyboard.press(' '); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.keyboard.press('G'); await p.waitForTimeout(900); r = await H('return g');
 ok('G gives up a paused ridge flight: nothing counted', r.st == 'dead' && r.gave && r.mode == 'w' && r.rec.wf === rec1.wf && r.rec.wb === rec1.wb, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('the side flights paid nothing and saved nothing', (await tix()) == tix1 && (await live()) == live1 && (await H('return h.snapNow()')) === null, [await tix(), tix1]);
 await p.mouse.click(...at(B, r.NB.x + r.NB.w/2, r.NB.y + r.NB.h/2)); await p.waitForTimeout(300);
 // Flapper saves and loads as before
 await H('h.float(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H('h.set({pipes:[], t:0}); h.pipe(170, 200); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('Flapper: a pair of logs is 1 point', r.mode == 'c' && r.score == 1 && (await live()) == 1, r.score);
 await p.keyboard.press('Enter'); await p.waitForTimeout(80);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await saved();
 ok('the Flapper flight is saved with the same fields as before', (() => { try { const o = JSON.parse(snap); return Object.keys(o).sort().join() == 'fl,pipes,score,shields,sv,y' && o.score == 1 && o.pipes.every(q => Object.keys(q).sort().join() == 'gy,p,x'); } catch(e) { return false; } })(), snap && snap.slice(0, 160));
 const KEYS = 'bs,cl,fl,g,lg,nb,nf,ng,sk,sv,wb,wf,wg,tr'.split(','); let ls = await recLS(p);
 ok('the record file gained only tr, and nothing went down', Object.keys(ls).every(k => KEYS.includes(k)) && ls.tr == 1 && ls.bs == 50 && ls.lg >= 400 && ls.g >= 10 && ls.cl >= 4 && ls.nf == 8 && ls.ng == 2 && ls.fl >= 300, ls);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the flight waits (1 log) with the ribbon on, every medal and every record', r.st == 'ready' && r.resumed && r.score == 1 && r.trailOn && r.rec.tr == 1 && r.md.join() == '3,2,0,1,0,0' && r.mpts == 6 && r.rec.bs == 50 && r.newMd == '' && r.ban == '' && !r.banQ.length, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const OLD2 = JSON.stringify({bs:22, sk:'blue', nb:41, nf:9, ng:3, wb:16, wg:5, wf:2});
 await q.evaluate(s => localStorage.setItem('wl-flappy-rec', s), OLD2);
 await open(q, M.app); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: old records with 6 points: the ribbon is open but not put on, nothing is announced, the file is not rewritten', r.mpts == 6 && r.trailOpen && !r.trailOn && r.ban == '' && !r.banQ.length && r.touch && (await raw(q)) == OLD2, r);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Flapper page is inside the screen, four tabs on one line, fits', c && c.l >= -1 && c.r <= c.iw + 1 && c.tabs == 4 && c.tabLine && c.sh <= c.ch + 1, c);
 await q.tap('[data-gp=fl-tab3]'); await q.waitForTimeout(400); c = await card(q);
 ok('phone: the Medals page is inside the screen and fits, nothing cut off', c && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.mdW <= 0 && c.md == 'bs1,lg0,cl0,nb3,nf0,wb2' && c.tr.open == '1' && c.tr.on == '0', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.tap('[data-gp=fl-trail]'); await q.waitForTimeout(400); c = await card(q); r = await HM('return g'); ls = await recLS(q);
 ok('phone: a tap puts the ribbon on; the record file only gained tr', c && c.tr.on == '1' && r.trailOn && ls.tr == 1 && ls.bs == 22 && ls.sk == 'blue' && ls.nb == 41 && ls.nf == 9 && ls.ng == 3 && ls.wb == 16 && ls.wg == 5 && ls.wf == 2 && Object.keys(ls).length == 9, ls);
 await q.tap('[data-gp=fl-ok]'); await q.waitForTimeout(300);
 ok('phone: Firefly Night starts', (await HM('return h.night()')) === true);
 await HM('h.float(1); return 1'); await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(500); r = await HM('return g');
 ok('phone: a tap starts the flight, the ribbon is behind the bird', r.st == 'play' && r.trailN > 2, r.st);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(600);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.touchscreen.tap(...at(B, r.GV.x + r.GV.w/2, r.GV.y + r.GV.h/2)); await q.waitForTimeout(900); r = await HM('return g');
 ok('phone: a tap on Give up ends the paused flight, nothing counted', r.st == 'dead' && r.gave && r.rec.ng == 3, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
