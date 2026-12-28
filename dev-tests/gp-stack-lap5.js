// Games Polish, lap 5: Timber Stack (48h). Deep Jam (eight rows of sunken logs with two gaps each, own records, pays nothing, never saved),
// Give up on the pause screen of a jam or a sprint (asked twice, not counted), six banners and no repeats, the Painted timber,
// the small medal next to TIME, and that Timber Stack itself scores and saves as before.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (t, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.stack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('stack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ts-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ts-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), d = c.querySelector('[data-gp=ts-deep]');
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(t => t.dataset.on).join(''), deep:d ? d.dataset.open : null, dtxt:d ? d.textContent : '', sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(',')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ts-card]'));
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, (${app}.P.saves||{})['stack'] || null])`);
 const deepOk = grid => { const rows = grid.slice(12); let last = []; for (const s of rows) { const gaps = []; s.split('').forEach((ch, i) => { if (ch == '.') gaps.push(i); else if (ch != 'W') gaps.push(99); }); if (gaps.length != 2 || gaps[1] - gaps[0] < 2 || gaps.some(v => last.includes(v))) return false; last = gaps; } return grid.slice(0, 12).every(s => s == '..........'); };
 const OLD = {bs:1200, bl:17, lv:2, ln:44, f4:1, em:3, sw:2, g:6, jg:1, jb:1500, jt:2, sk:'birch'};
 await p.evaluate(o => localStorage.setItem('wl-stack-rec', JSON.stringify(o)), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('a record file from before this build loads unchanged', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'birch' && !r.deep && !r.dOpen, r.rec);
 ok('and is not rewritten by opening the game', (await p.evaluate(() => localStorage.getItem('wl-stack-rec'))) == JSON.stringify(OLD));
 const m0 = await money();
 // ---- banners: six wait, none twice ----
 r = await H(`['A','B','C','D','E','F','G','H'].forEach(t => h.say(t, 'x')); h.say('A', 'x'); h.say('B', 'x'); const q = h.gp(); return (q.ban ? 1 : 0) + q.banQ.length`);
 ok('eight banners at once: six are kept (were four) and a repeat is not said twice', r == 6, r);
 await p.waitForTimeout(300); r = await H(`h.say(g.ban, g.banSub); const q = h.gp(); return [q.ban, q.banQ.join('')]`); ok('a line that is showing is not put in line again', r[0] == 'A' && r[1] == 'BCDEF', r);
 await p.waitForTimeout(7500); r = await H('return [g.ban, g.banQ.length]'); ok('and they all get their turn', !r[0] && !r[1], r);
 // ---- the Log Jam screen: two pills, Deep Jam shut ----
 ok('into Log Jam', (await H(`return h.swap('j')`)) === true); r = await H('return g');
 ok('the Log Jam screen has the two pills', r.dpOn && !r.gbOn && r.mode == 'j' && r.jr == 6 && r.jLeft == 6, [r.dpOn, r.jr]);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)}); }
 await p.keyboard.press('j'); r = await H('return g'); ok('J does nothing while Deep Jam is shut', !r.deep && !r.helpOpen);
 await p.mouse.click(...at(B, ...mid(r.DQ))); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a press on the shut Deep Jam pill opens the Log Jam page, which says how it opens and still fits', c && c.tabs == '0100' && c.deep == '0' && /Opens after 2 cleared jams\. You have 1\./.test(c.dtxt) && /Painted timber/.test(c.dtxt) && /Give up/.test(c.dtxt) && c.sks == 'paint0' && c.sh <= c.ch + 1 && !c.emoji && !r.deep, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- a second cleared jam opens it ----
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['GGGG.GGGGG'], piece:'I', x:4, y:0, jT:20}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('a Log Jam cleared as before: counted, own best kept (20.0 s is better than 2:30)', r.st == 'dead' && r.jWon && r.rec.jg == 2 && r.rec.jb == 200 && r.rec.jt == 3 && r.rec.dg == null && r.dOpen, r.rec);
 await p.waitForTimeout(900); r = await H('return g'); ok('the end screen has the pills too', r.dpOn);
 await p.keyboard.press('j'); r = await H('return g');
 ok('J picks Deep Jam: eight rows of sunken logs, two gaps each, none under a gap of the row above', r.deep && r.st == 'ready' && r.jr == 8 && r.jLeft == 8 && deepOk(r.grid), r.grid);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 let bad = 0; for (let i = 0; i < 30; i++) { r = await H(`h.pickDeep(false); h.pickDeep(true); return h.gp().grid`); if (!deepOk(r)) bad++; } ok('30 more Deep Jams are all laid out by the rule', bad == 0, bad);
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.DP))); r = await H('return g'); ok('a click on Six rows goes back to the six-row jam', !r.deep && r.jLeft == 6 && r.grid[14].indexOf('G') >= 0, r.grid);
 await p.mouse.click(...at(B, ...mid(r.DQ))); r = await H('return g'); ok('and a click on Deep Jam picks it', r.deep && r.jLeft == 8 && r.st == 'ready');
 // ---- playing a Deep Jam ----
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('h.hold(1); return g'); ok('Space starts it', r.st == 'play' && r.mode == 'j' && r.deep);
 await H(`h.jam([[0,5],[2,8],[1,4],[6,9],[0,3],[5,7],[2,9],[1,6]]); return 1`); r = await H('return g'); ok('the test jam is in place', deepOk(r.grid) && r.grid[12] == '.WWWW.WWWW', r.grid);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 await H(`h.set({rows:['.WWW.WWWWW'], piece:'I', x:0, y:0, jT:83.4}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('one gap filled: the row stays', r.st == 'play' && r.jLeft == 1 && r.lines == 0, r.grid.slice(15));
 await p.keyboard.press('x'); r = await H('return g'); ok('no saws in a Deep Jam', r.jLeft == 1 && r.pops.includes('No saws in a Log Jam'), r.pops);
 await H(`h.set({piece:'I', x:4, y:0, jT:83.4}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('both gaps filled: the Deep Jam is cleared with its own best time and counts', r.st == 'dead' && r.jWon && r.jNew && r.rec.db == 834 && r.rec.dg == 1 && r.rec.dr == 1 && r.said.includes('BEST TIME'), r.rec);
 ok('the Log Jam records and medals are untouched by it', r.rec.jb == 200 && r.rec.jg == 2 && r.rec.jt == 3 && r.medals.join() == '0,3,0' && r.skin != 'paint', [r.rec, r.medals]);
 ok('it paid nothing and saved nothing', (await money()) == m0 && (await H('return h.snapNow()')) == null);
 await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space starts another Deep Jam', r.st == 'play' && r.deep && r.jLeft == 8 && deepOk(r.grid));
 await H(`h.hold(1); h.set({rows:['WWWW.WW.WW','JJ........'], piece:'I', x:4, y:0, jT:100}); return 1`);   // the J blocks are on the floor under the sunken row
 await H(`h.set({rows:['WWWW.WWWWW'], piece:'I', x:4, y:0, jT:100}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('the second cleared Deep Jam earns the Painted timber and puts it on; the slower time is not the best', r.st == 'dead' && r.rec.dg == 2 && r.rec.db == 834 && !r.jNew && r.skin == 'paint' && r.newSk == 'Painted' && r.said.includes('NEW LOOK') && r.said.includes('DEEP JAM CLEARED'), [r.rec, r.said]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('the Log Jam page shows the Deep Jam records and the Painted timber, and fits', c && c.tabs == '0100' && c.deep == '1' && /Best time: 1:23\.4, cleared: 2\./.test(c.dtxt) && c.sks == 'paint1' && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-tab="0"]').click()); await p.waitForTimeout(200); c = await card(p); ok('the rules page keeps its six kinds of timber and fits', c && c.sks == 'pine1,birch1,moss0,gold0,drift0,cedar0' && c.sh <= c.ch + 1, c && c.sks);
 await p.evaluate(() => document.querySelector('[data-sk="birch"]').click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-tab="1"]').click()); await p.waitForTimeout(200);
 await p.evaluate(() => document.querySelector('[data-sk="paint"]').click()); await p.waitForTimeout(200); r = await H('return g'); c = await card(p); ok('Birch can be put back on, and a press on the Log Jam page puts Painted on again', r.skin == 'paint' && r.rec.sk == 'paint' && c && c.tabs == '0100', r.skin);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- Give up in a pause ----
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H(`h.hold(1); h.set({rows:['.WWW.WWWWW','.WW.WWWWWW'], piece:'T', x:5, y:3, jT:30}); return 1`);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter pauses the Deep Jam and the Give up pill is there', r.pausedF && r.gbOn && !r.dpOn && r.sureT == 0, [r.pausedF, r.gbOn]);
 await p.keyboard.press('g'); r = await H('return g'); ok('a G in the first 0.35 s does nothing', r.sureT == 0 && r.pausedF);
 await p.waitForTimeout(450); await p.keyboard.press('g'); r = await H('return g'); ok('G asks first', r.sureT > 0 && r.pausedF && r.st == 'ready', r.sureT);
 if (shot) { await p.waitForTimeout(100); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 await p.waitForTimeout(3200); r = await H('return g'); ok('the question is over after 3 s', r.sureT == 0 && r.pausedF);
 await p.keyboard.press('g'); await p.keyboard.press('g'); r = await H('return g');
 ok('G twice gives the round up: it is not counted', r.st == 'dead' && r.gaveUp && !r.pausedF && !r.jWon && r.rec.dr == 2 && r.rec.dg == 2 && r.rec.db == 834, r.rec);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 r = await H('return g'); ok('the end screen has the pills and the three buttons again', r.dpOn && r.showMB && !r.gbOn);
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space starts a new round after giving up', r.st == 'play' && !r.gaveUp && r.jT < 1);
 await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('a pause can still simply be ended', r.st == 'play' && !r.pausedF);
 await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.keyboard.press('g'); await p.waitForTimeout(900);
 // ---- the sprint: the small medal and Give up by click ----
 ok('into the sprint', (await H(`return h.swap('s')`)) === true); r = await H('return g'); ok('the sprint screen has no jam pills', !r.dpOn && !r.gbOn);
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H('h.hold(1); return 1');
 r = await H(`h.set({jT:50}); const a = h.gp().pace; h.set({jT:120}); const b2 = h.gp().pace; h.set({jT:200}); const c2 = h.gp().pace; h.set({jT:300}); return [a, b2, c2, h.gp().pace]`);
 ok('the small medal next to TIME: gold up to 1:40, silver to 2:30, bronze to 4:00, then none', r.join() == '3,2,1,0', r);
 await H('h.set({jT:50}); return 1'); if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)}); }
 await H('h.pause(); return 1'); await p.waitForTimeout(450); r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.GB))); r = await H('return g'); ok('a click on Give up asks first', r.sureT > 0 && r.pausedF);
 await p.mouse.click(...at(B, ...mid(r.GB))); r = await H('return g'); ok('a second click gives the sprint up: not counted', r.st == 'dead' && r.gaveUp && r.rec.sr == null && r.rec.sg == null, r.rec);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 // ---- Timber Stack: no Give up, scores and saves as before ----
 ok('back to Timber Stack', (await H(`return h.swap('c')`)) === true);
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['J.........','IIII.IIIII'], piece:'I', x:4, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('a line is 100 and a dropped row 2, as before, in Painted timber', r.lines == 1 && r.score == 100 + 16*2 && r.mode == 'c' && r.skin == 'paint', r.score);
 await H(`h.set({rows:['JJJ.LLOOSS','ZZTTT.SSII','B..IIOOTTZ'], piece:'L', x:3, y:4, score:777, lines:6}); return 1`);
 if (shot) { await p.waitForTimeout(100); await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)}); }
 const sn = await H('return h.snapNow()'); ok('the Timber Stack save has the same fields as before', sn && Object.keys(sn).sort().join() == 'can,ch,cur,grid,hold,level,lines,next,re,rf,rs,saws,score', sn && Object.keys(sn));
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); ok('a paused Timber Stack game has no Give up (it is the saved game)', r.pausedF && !r.gbOn);
 await p.keyboard.press('g'); await p.keyboard.press('g'); await p.keyboard.press('j'); r = await H('return g'); ok('G and J do nothing there', r.pausedF && r.st == 'ready' && !r.gaveUp && r.score == 777 && r.mode == 'c');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); r = await H('return g');
 ok('after a reload: the saved game, the Deep Jam records and the Painted timber are all there', r.st == 'ready' && r.resumed && r.score == 777 && r.cur.k == 'L' && r.cur.y == 4 && r.mode == 'c' && !r.deep && r.skin == 'paint' && r.rec.db == 834 && r.rec.dg == 2 && r.rec.dr == 2 && r.rec.jb == 200 && r.dOpen, r.rec);
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-stack-rec', '{not json'));
 await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('a record file that cannot be read: Deep Jam shut, plain timber, nothing breaks', r.recBad && !r.dOpen && r.skin == 'pine', [r.recBad, r.dOpen]);
 await H('h.help(1); return 1'); await p.waitForTimeout(200); c = await card(p); ok('and its Log Jam page opens', c && c.deep == '0' && c.sks == 'paint0', c); await p.keyboard.press('Escape');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('and the file is left untouched', (await p.evaluate(() => localStorage.getItem('wl-stack-rec'))) == '{not json');
 ok('no errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs);
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-stack-rec', JSON.stringify({bs:16200, bl:62, lv:7, ln:300, g:30, jg:4, jb:580, jt:6, sg:3, sb:1400, sr:5, sk:'cedar'})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 const noPop = () => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove()));   // an arcade pop-up (What's new) may lie over the game in a test page
 ok('phone: the game fits and Deep Jam is open for an old record with 4 jams', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.touch && r.dOpen && r.skin == 'cedar', [B, r.dOpen]);
 await noPop(); await HM(`h.swap('j'); return 1`); await q.waitForTimeout(200); r = await HM('return g'); await q.touchscreen.tap(...at(B, ...mid(r.DQ))); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a tap on the Deep Jam pill picks it', r.deep && r.jLeft == 8 && r.st == 'ready', [r.deep, r.st]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await HM('h.help(1); return 1'); await q.waitForTimeout(250); c = await card(q); ok('phone: the Log Jam page fits the screen', c && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.deep == '1' && !/press J\)/.test(c.dtxt) && !/\(G\)/.test(c.dtxt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.evaluate(() => document.querySelector('[data-gp=ts-ok]').click()); await q.waitForTimeout(150);
 await noPop(); await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(300); r = await HM('h.hold(1); return g'); ok('phone: a tap starts the Deep Jam', r.st == 'play' && r.deep, r.st);
 await HM('h.pause(); return 1'); await q.waitForTimeout(450); r = await HM('return g'); await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap on Give up asks first', r.sureT > 0 && r.pausedF, r.sureT);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a second tap gives the round up, not counted', r.st == 'dead' && r.gaveUp && r.rec.dr == null, r.rec);
 ok('phone: no errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
