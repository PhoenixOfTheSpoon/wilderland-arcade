// Games Polish, lap 6: Timber Stack (50q). Long Haul (a sprint of forty lines: own records hb / hg / hr, pays nothing, never saved, no medal),
// the Carved timber, the gold mark on the bar that runs at the pace of your best time, the medal line under the buttons as a button,
// and that Timber Stack, the sprint and the jams score and save as before.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (t, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.stack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('stack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ts-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ts-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), d = c.querySelector('[data-gp=ts-haul]');
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(t => t.dataset.on).join(''), haul:d ? d.dataset.open : null, htxt:d ? d.textContent : '', sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(',')}; });
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, (${app}.P.saves||{})['stack'] || null])`);
 const OLD = {bs:1200, bl:17, lv:2, ln:44, f4:1, em:3, sw:2, g:6, jg:1, jb:1500, jt:2, sg:1, sb:2000, sr:2, sk:'birch'};
 await p.evaluate(o => localStorage.setItem('wl-stack-rec', JSON.stringify(o)), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('a record file from before this build loads unchanged', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'birch' && !r.haul && !r.lOpen && r.sn == 20, r.rec);
 ok('and is not rewritten by opening the game', (await p.evaluate(() => localStorage.getItem('wl-stack-rec'))) == JSON.stringify(OLD));
 const m0 = await money();
 // ---- the medal line is a button ----
 ok('the medal line has a place on the start screen', r.ML && r.ML.y == 407 && r.ML.w > 100 && r.ML.x >= 12 && r.ML.x + r.ML.w <= 468, r.ML);
 await p.mouse.click(...at(B, ...mid(r.ML))); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click on it opens the Medals page and starts nothing', c && c.tabs == '0001' && r.st == 'ready' && c.sh <= c.ch + 1, c && c.tabs);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- the Sprint screen: two pills, Long Haul shut ----
 ok('into the sprint', (await H(`return h.swap('s')`)) === true); r = await H('return g');
 ok('the Sprint screen has the two pills and is the twenty-line sprint', r.lpOn && !r.dpOn && !r.gbOn && r.mode == 's' && !r.haul && r.left == 20, [r.lpOn, r.left]);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)}); }
 await p.keyboard.press('l'); r = await H('return g'); ok('L does nothing while Long Haul is shut', !r.haul && !r.helpOpen);
 await p.mouse.click(...at(B, ...mid(r.DQ))); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a press on the shut Long Haul pill opens the Sprint page, which says how it opens and still fits', c && c.tabs == '0010' && c.haul == '0' && /Opens after 2 finished sprints\. You have 1\./.test(c.htxt) && /Carved timber/.test(c.htxt) && /gold mark on the bar/.test(c.txt) && c.sks == 'carve0' && c.sh <= c.ch + 1 && !c.emoji && !r.haul, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- the mark on the bar, and a second finished sprint opens Long Haul ----
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 r = await H(`h.set({jT:100}); const a = h.gp().ghost; h.set({jT:500}); const b2 = h.gp().ghost; h.set({jT:100}); return [a, b2, h.gp().bestK]`);
 ok('the mark runs at the pace of the best time (3:20.0): half way at 1:40, and it stops at the end', Math.abs(r[0] - .5) < .01 && r[1] == 1 && r[2] == 'sb', r);
 await H(`h.set({rows:['JJJJ.JJJJJ','JJJJJJ.JJJ'], piece:'I', x:4, y:0, lines:7, jT:100}); return 1`);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 await H(`h.set({rows:['JJJJ.JJJJJ'], piece:'I', x:4, y:0, lines:19, jT:150}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('a sprint finished as before: counted, best time kept, bronze medal', r.st == 'dead' && r.jWon && r.jNew && r.rec.sg == 2 && r.rec.sb == 1500 && r.rec.sr == 3 && r.rec.hg == null && r.lOpen && r.medals.join() == '0,1,2', [r.rec, r.medals]);
 await p.waitForTimeout(900); r = await H('return g'); ok('the end screen has the pills too', r.lpOn);
 await p.keyboard.press('l'); r = await H('return g');
 ok('L picks Long Haul: forty lines on an empty board', r.haul && r.hOn && r.st == 'ready' && r.sn == 40 && r.left == 40 && r.grid.every(s => s == '..........') && r.bestK == 'hb' && r.ghost == -1, [r.haul, r.left]);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 await p.mouse.click(...at(B, ...mid(r.DP))); r = await H('return g'); ok('a click on Twenty lines goes back to the sprint', !r.haul && r.left == 20 && r.st == 'ready');
 await p.mouse.click(...at(B, ...mid(r.DQ))); r = await H('return g'); ok('and a click on Long Haul picks it', r.haul && r.left == 40 && r.st == 'ready');
 await p.mouse.click(...at(B, ...mid(r.ML))); await p.waitForTimeout(250); c = await card(p); ok('its line under the buttons opens the Sprint page', c && c.tabs == '0010' && c.haul == '1' && /press L\)/.test(c.htxt) && /Best time: none yet, finished: 0\./.test(c.htxt) && c.sh <= c.ch + 1, c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- playing a Long Haul ----
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('h.hold(1); return g'); ok('Space starts it', r.st == 'play' && r.mode == 's' && r.haul && r.pace == 0 || r.st == 'play');
 await H(`h.set({rows:['JJJJ.JJJJJ'], piece:'I', x:4, y:0, lines:9, jT:60}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('ten lines: it goes on, 30 to go, with a banner', r.st == 'play' && r.lines == 10 && r.left == 30 && r.said.includes('10 OF 40'), [r.lines, r.said]);
 await p.keyboard.press('x'); r = await H('return g'); ok('no saws in a Long Haul', r.pops.includes('No saws in a sprint'), r.pops);
 await H(`h.set({rows:['JJJJ.JJJJJ'], piece:'I', x:4, y:0, lines:19, jT:120}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('twenty lines do not end a Long Haul', r.st == 'play' && r.lines == 20 && r.left == 20, [r.st, r.lines]);
 await H(`h.set({rows:['JJJJ.JJJJJ'], piece:'I', x:4, y:0, lines:39, jT:300}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('forty lines: the Long Haul is done with its own best time and counts', r.st == 'dead' && r.jWon && r.jNew && r.rec.hb == 3000 && r.rec.hg == 1 && r.rec.hr == 1 && r.said.includes('BEST TIME'), r.rec);
 ok('the sprint records and the medals are untouched by it', r.rec.sb == 1500 && r.rec.sg == 2 && r.rec.sr == 3 && r.medals.join() == '0,1,2' && r.skin == 'birch' && !r.newMd, [r.rec, r.medals]);
 ok('it paid nothing and saved nothing', (await money()) == m0 && (await H('return h.snapNow()')) == null);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('h.hold(1); return g'); ok('Space starts another Long Haul', r.st == 'play' && r.haul && r.left == 40);
 r = await H(`h.set({jT:150}); return h.gp().ghost`); ok('the mark now runs at the Long Haul best (5:00.0)', Math.abs(r - .5) < .01, r);
 await H(`h.set({rows:['JJJ.LLOOSS','ZZTTT.SSII'], piece:'T', x:4, y:5, lines:14, jT:150}); return 1`); if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); }
 await H(`h.set({rows:['JJJJ.JJJJJ'], piece:'I', x:4, y:0, lines:39, jT:350}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('the second finished Long Haul earns the Carved timber and puts it on; the slower time is not the best', r.st == 'dead' && r.rec.hg == 2 && r.rec.hb == 3000 && r.rec.hr == 2 && !r.jNew && r.skin == 'carve' && r.newSk == 'Carved' && r.said.includes('NEW LOOK') && r.said.includes('LONG HAUL DONE'), [r.rec, r.said]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('the Sprint page shows the Long Haul records and the Carved timber, and fits', c && c.tabs == '0010' && c.haul == '1' && /Best time: 5:00\.0, finished: 2\./.test(c.htxt) && c.sks == 'carve1' && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-tab="0"]').click()); await p.waitForTimeout(200); c = await card(p); ok('the rules page keeps its six kinds of timber and fits', c && c.sks == 'pine1,birch1,moss0,gold0,drift0,cedar0' && c.sh <= c.ch + 1, c && c.sks);
 await p.evaluate(() => document.querySelector('[data-sk="birch"]').click()); await p.waitForTimeout(200); r = await H('return g'); ok('Birch can be put back on', r.skin == 'birch');
 await p.evaluate(() => document.querySelector('[data-tab="2"]').click()); await p.waitForTimeout(200);
 for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => document.activeElement && document.activeElement.dataset.sk == 'carve')) break; }
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p); ok('Tab and Enter on the Sprint page put Carved on again', r.skin == 'carve' && r.rec.sk == 'carve' && c && c.tabs == '0010', r.skin);
 await p.evaluate(() => document.querySelector('[data-tab="1"]').click()); await p.waitForTimeout(200); c = await card(p); ok('the Log Jam page still fits with its new sentence', c && c.tabs == '0100' && /gold mark on the bar/.test(c.txt) && c.sh <= c.ch + 1, c && [c.sh, c.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- Give up in a pause of a Long Haul ----
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H(`h.hold(1); h.set({jT:30}); return 1`);
 await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter pauses the Long Haul: Give up is there, the pills are not', r.pausedF && r.gbOn && !r.lpOn, [r.pausedF, r.gbOn, r.lpOn]);
 await p.waitForTimeout(450); await p.keyboard.press('l'); r = await H('return g'); ok('L does nothing in a pause', r.haul && r.pausedF);
 await p.keyboard.press('g'); await p.keyboard.press('g'); r = await H('return g');
 ok('G twice gives the Long Haul up: it is not counted', r.st == 'dead' && r.gaveUp && r.rec.hr == 2 && r.rec.hg == 2 && r.rec.hb == 3000, r.rec);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // ---- a Log Jam keeps its own mark ----
 await H(`h.swap('j'); return 1`); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H(`h.hold(1); h.set({jT:75}); return h.gp()`);
 ok('in a Log Jam the mark runs at the Log Jam best (2:30.0)', r.mode == 'j' && r.bestK == 'jb' && Math.abs(r.ghost - .5) < .01 && !r.lpOn, [r.bestK, r.ghost]);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)}); }
 await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.keyboard.press('g'); await p.waitForTimeout(900);
 // ---- Timber Stack scores and saves as before ----
 ok('back to Timber Stack', (await H(`return h.swap('c')`)) === true); r = await H('return g'); ok('Timber Stack has no pills and no mark', !r.lpOn && !r.dpOn && r.ghost == -1 && r.left == 20, [r.lpOn, r.ghost, r.left]);
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['J.........','IIII.IIIII'], piece:'I', x:4, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('a line is 100 and a dropped row 2, as before, in Carved timber', r.lines == 1 && r.score == 100 + 16*2 && r.mode == 'c' && r.skin == 'carve', r.score);
 await p.keyboard.press('l'); r = await H('return g'); ok('L does nothing in play', r.st == 'play' && r.mode == 'c');
 await H(`h.set({rows:['JJJ.LLOOSS','ZZTTT.SSII','B..IIOOTTZ'], piece:'L', x:3, y:4, score:777, lines:6}); return 1`);
 if (shot) { await p.waitForTimeout(100); await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)}); }
 const sn = await H('return h.snapNow()'); ok('the Timber Stack save has the same fields as before', sn && Object.keys(sn).sort().join() == 'can,ch,cur,grid,hold,level,lines,next,re,rf,rs,saws,score', sn && Object.keys(sn));
 ok('the record file gained only hb, hg and hr', Object.keys(JSON.parse(await p.evaluate(() => localStorage.getItem('wl-stack-rec')))).filter(k => !(k in OLD)).sort().join() == 'hb,hg,hr');
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.ML))); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('in a pause the medal line opens the Medals page and the game stays paused', c && c.tabs == '0001' && r.pausedF && r.st == 'ready' && r.score == 777, c && c.tabs);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); r = await H('return g');
 ok('after a reload: the saved game, the Long Haul records and the Carved timber are all there', r.st == 'ready' && r.resumed && r.score == 777 && r.cur.k == 'L' && r.cur.y == 4 && r.mode == 'c' && !r.haul && r.skin == 'carve' && r.rec.hb == 3000 && r.rec.hg == 2 && r.rec.hr == 2 && r.rec.sb == 1500 && r.lOpen, r.rec);
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-stack-rec', '{not json'));
 await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('a record file that cannot be read: Long Haul shut, plain timber, nothing breaks', r.recBad && !r.lOpen && r.skin == 'pine', [r.recBad, r.lOpen]);
 await H('h.help(2); return 1'); await p.waitForTimeout(200); c = await card(p); ok('and its Sprint page opens', c && c.haul == '0' && c.sks == 'carve0', c); await p.keyboard.press('Escape');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('and the file is left untouched', (await p.evaluate(() => localStorage.getItem('wl-stack-rec'))) == '{not json');
 ok('no errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs);
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-stack-rec', JSON.stringify({bs:16200, bl:62, lv:7, ln:300, g:30, jg:4, jb:580, jt:6, sg:3, sb:1400, sr:5, sk:'cedar'})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 const noPop = () => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove()));   // an arcade pop-up (What's new) may lie over the game in a test page
 ok('phone: the game fits and Long Haul is open for an old record with 3 sprints', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.touch && r.lOpen && r.skin == 'cedar', [B, r.lOpen]);
 await noPop(); await HM(`h.swap('s'); return 1`); await q.waitForTimeout(200); r = await HM('return g'); await q.touchscreen.tap(...at(B, ...mid(r.DQ))); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a tap on the Long Haul pill picks it', r.haul && r.left == 40 && r.st == 'ready', [r.haul, r.st]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.ML))); await q.waitForTimeout(300); c = await card(q); ok('phone: a tap on its line opens the Sprint page, which fits the screen', c && c.tabs == '0010' && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.haul == '1' && !/press L\)/.test(c.htxt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.evaluate(() => document.querySelector('[data-gp=ts-ok]').click()); await q.waitForTimeout(150);
 await noPop(); await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(300); r = await HM('h.hold(1); return g'); ok('phone: a tap starts the Long Haul', r.st == 'play' && r.haul, r.st);
 await HM(`h.set({rows:['JJJJ.JJJJJ'], piece:'I', x:4, y:0, lines:39, jT:200}); return 1`); await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(150); await q.keyboard.press(' '); r = await HM('return g');
 ok('phone: a tap turns the log, and the Long Haul is done and counted', r.st == 'dead' && r.jWon && r.rec.hb >= 2000 && r.rec.hb <= 2010 && r.rec.hg == 1 && r.rec.sb == 1400, r.rec);
 await q.waitForTimeout(900); if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 ok('phone: no errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
