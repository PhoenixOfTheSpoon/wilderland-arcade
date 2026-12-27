// Games Polish, lap 4: Timber Stack (46d). Medals in the three games (worked out from the records that already exist), the Medals page,
// the Ironwood timber for 5 medal points, rows seen falling after a clear or a saw, the sky that changes with the level,
// and that Timber Stack itself scores and saves as before.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (t, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + t + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.stack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('stack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ts-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ts-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), tb = [...c.querySelectorAll('[data-tab]')].map(t => t.getBoundingClientRect().top), tw = [...c.querySelectorAll('[data-tab]')].every(t => t.scrollWidth <= t.clientWidth + 1);
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(t => t.dataset.on).join(''), oneRow:tb.every(v => Math.abs(v - tb[0]) < 1), tabFit:tw,
   md:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m).join(','), pts:(c.querySelector('[data-gp=ts-mpts]') || {}).textContent || '', sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(',')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ts-card]'));
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, (${app}.P.saves||{})['stack'] || null])`);
 const OLD = {bs:1200, bl:17, lv:2, ln:44, f4:1, em:3, sw:2, g:6, jg:5, jb:1500, jt:2, sk:'birch'};
 await p.evaluate(o => localStorage.setItem('wl-stack-rec', JSON.stringify(o)), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('a record file from before this build loads unchanged', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'birch', r.rec);
 ok('old bests count: no medal for 1,200 points, bronze for a 2:30 Log Jam, none in the sprint, 1 medal point', r.medals.join() == '0,1,0' && r.mpts == 1, r.medals);
 ok('the start screen names the next medal', r.mline == 'Next: the bronze medal, 1,500 points', r.mline);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('the card has four tabs on one line and the rules page still fits with its six kinds of timber', c && c.tabs == '1000' && c.oneRow && c.tabFit && c.sks == 'pine1,birch1,moss0,gold0,drift1,cedar0' && /A new sky at levels 3, 5 and 7/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-tab="3"]').click()); await p.waitForTimeout(200); c = await card(p);
 ok('the Medals page: three rows, the medal held, 1 of 9 points, Ironwood locked, it fits', c && c.tabs == '0001' && c.md == 'c0,j1,s0' && /Medal points: 1 of 9/.test(c.pts) && c.sks == 'iron0' && /pay no points and no tickets/.test(c.txt) && /1,500 points/.test(c.txt) && /15,000 points/.test(c.txt) && /1:00\.0 or less/.test(c.txt) && /Best time: 2:30\.0/.test(c.txt) && /none yet/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'stack');
 // ---- rows seen falling; scores as before ----
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['J.........','IIII.IIIII'], piece:'I', x:4, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('a line is 100 and a dropped row 2, as before', r.lines == 1 && r.score == 100 + 16*2 && r.mode == 'c', r);
 ok('the rows above are seen falling one row', r.fall && r.fall.sh[19] == 1 && r.fall.sh[5] == 1 && r.fall.sh[0] == 0 && r.grid[19][0] == 'J', r.fall);
 await p.waitForTimeout(450); r = await H('return g'); ok('and the fall is over in a moment', !r.fall, r.fall);
 await H(`h.set({rows:['IIII.IIIII','J.........','IIII.IIIII'], piece:'I', x:4, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('two rows with one between: the row between falls one, the rest two; 300 points', r.lines == 2 && r.score == 300 + 16*2 && r.fall && r.fall.sh[19] == 1 && r.fall.sh[18] == 2 && r.fall.sh[2] == 2 && r.fall.sh[1] == 0, r.fall);
 await p.waitForTimeout(450);
 await H(`h.set({rows:['J.........','ZZ........'], piece:'T', x:6, y:2, saws:1}); return 1`); await p.keyboard.press('x'); r = await H('return g');
 ok('a saw: the stack is seen dropping one row', r.fall && r.fall.sh[19] == 1 && r.saws == 0 && r.grid[19][0] == 'J', r.fall);
 await p.waitForTimeout(450);
 await p.evaluate(() => { window.Arcade.lowFx = true; });
 await H(`h.set({rows:['J.........','IIII.IIIII'], piece:'I', x:4, y:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('Animations off: no fall, the row is simply cleared', !r.fall && r.grid[19][0] == 'J', r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // ---- the sky ----
 const tiers = []; for (const lv of [1, 2, 3, 5, 7, 12]) { await H(`h.set({rows:['J.........'], piece:'T', x:6, y:2, level:${lv}}); return 1`); tiers.push((await H('return g')).tier); if (shot && (lv == 3 || lv == 5 || lv == 7)) { await p.waitForTimeout(120); await p.screenshot({path:shot.replace('.png','-sky' + lv + '.png'), clip:clip(B)}); } }
 ok('the sky changes at levels 3, 5 and 7', tiers.join() == '0,0,1,2,3,3', tiers);
 await H(`h.set({level:1}); return 1`);
 // ---- a medal in Timber Stack ----
 await H(`h.set({rows:['IIII.IIIII'], piece:'I', x:4, y:0, score:1390, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('1,500 points: the bronze medal at once, and the score is in the records', r.score == 1390 + 132 && r.medals[0] == 1 && r.newMd == 1 && r.said.includes('BRONZE MEDAL') && r.rec.bs == 1522 && r.mpts == 2, [r.said, r.rec]);
 ok('it is written down on the device', JSON.parse(await p.evaluate(() => localStorage.getItem('wl-stack-rec'))).bs == 1522);
 await H(`h.set({rows:['IIII.IIIII'], piece:'I', x:4, y:0, score:5990}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('6,000 points: silver', r.medals[0] == 2 && r.newMd == 2 && r.said.includes('SILVER MEDAL') && r.mpts == 3 && r.skin == 'birch', r.said);
 if (shot) { await p.waitForTimeout(500); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 await H(`h.set({rows:[${Array(19).fill("'I.I.I.I.I.'").join(',')}]}); h.hold(0); return 1`); await p.keyboard.press(' '); await p.waitForTimeout(1900); r = await H('return g');
 ok('the game ends as before; the end screen says which medal is new', r.st == 'dead' && r.rec.g == 7 && r.mline == 'New: the silver medal!' && r.rec.bs >= 6122, [r.mline, r.rec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 const m0 = await money();
 // ---- Log Jam: gold, and the fifth medal point earns Ironwood ----
 await p.waitForTimeout(300); ok('to Log Jam', (await H(`return h.swap('j')`)) === true); r = await H('return g');
 ok('the Log Jam screen names its next medal', r.mline == 'Next: the silver medal, a time of 1:45.0 or less', r.mline);
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.jam([4,4,4,4,4,4]); h.set({piece:'I', x:4, y:0, jT:40}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); r = await H('return g');
 ok('four jam rows float away and the two left are seen falling', r.jLeft == 2 && r.fall && r.fall.sh[19] == 4, r);
 await H(`h.set({piece:'I', x:4, y:0, jT:50}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g');
 ok('a jam cleared in 50 seconds: gold, 5 medal points, the Ironwood timber is put on', r.st == 'dead' && r.jWon && r.medals.join() == '2,3,0' && r.mpts == 5 && r.newMd == 3 && r.skin == 'iron' && r.rec.sk == 'iron' && r.newSk == 'Ironwood' && r.said.includes('GOLD MEDAL') && r.said.includes('NEW LOOK') && r.rec.jb >= 500 && r.rec.jb <= 502, [r.medals, r.said, r.rec]);
 await p.waitForTimeout(900); r = await H('return g'); ok('its end screen says so', r.mline == 'New: the gold medal!', r.mline);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H(`h.hold(1); h.jam([4,4,4,4,4,4]); h.set({piece:'I', x:4, y:0, jT:200}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' ');
 await H(`h.set({piece:'I', x:4, y:0, jT:200}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g');
 ok('a slower jam: no new medal, gold stays', r.st == 'dead' && r.jWon && r.newMd == 0 && r.medals[1] == 3 && r.rec.jb <= 502 && r.mline == 'You hold the gold medal in Log Jam.', [r.newMd, r.mline]);
 // ---- the sprint: bronze ----
 await p.waitForTimeout(900); ok('to the sprint', (await H(`return h.swap('s')`)) === true);
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['IIII.IIIII','IIII.IIIII'], piece:'I', x:4, y:0, lines:18, jT:200}); return 1`); await p.keyboard.press('ArrowUp'); await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g');
 ok('a sprint in 3:20: bronze', r.st == 'dead' && r.jWon && r.medals.join() == '2,3,1' && r.mpts == 6 && r.newMd == 1 && r.said.includes('BRONZE MEDAL'), [r.medals, r.said]);
 ok('medals pay nothing: no tickets, no saved game', (await money()) == m0, [m0, await money()]);
 ok('no new field in the record file', Object.keys(r.rec).every(k => ['bs','bl','lv','ln','f4','em','sw','g','jg','jb','jt','sk','sb','sg','sr'].includes(k)), Object.keys(r.rec));
 // ---- the Medals page with medals ----
 await p.waitForTimeout(900); await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page shows them: silver, gold, bronze, 6 of 9, Ironwood is on', c && c.md == 'c2,j3,s1' && /Medal points: 6 of 9/.test(c.pts) && /It is on\./.test(c.pts) && c.sks == 'iron1' && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-tab="0"]').click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-sk="birch"]').click()); await p.waitForTimeout(200); r = await H('return g'); ok('another timber can be picked on the rules page', r.skin == 'birch' && r.rec.sk == 'birch', r.skin);
 await p.evaluate(() => document.querySelector('[data-tab="3"]').click()); await p.waitForTimeout(200); c = await card(p); ok('then the Medals page says how to put Ironwood on', /Press it to put it on\./.test(c.pts), c.pts);
 await p.evaluate(() => document.querySelector('[data-sk="iron"]').click()); await p.waitForTimeout(200); r = await H('return g'); c = await card(p); ok('a press puts Ironwood back on and the card stays on the Medals page', r.skin == 'iron' && r.rec.sk == 'iron' && c && c.tabs == '0001', r.skin);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p); ok('Tab reaches the Medals tab and Enter presses it', c && c.tabs == '0001', c && c.tabs);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- a Timber Stack game with Ironwood on, saved and back after a reload ----
 ok('back to Timber Stack', (await H(`return h.swap('c')`)) === true);
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(150);
 await H(`h.set({rows:['JJJ.LLOOSS','ZZTTT.SSII','BG.IIOOTTZ'], piece:'L', x:3, y:4, score:777, lines:6}); return 1`);
 if (shot) { await p.waitForTimeout(100); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 const sn = await H('return h.snapNow()'); ok('the Timber Stack save has the same fields as before', sn && Object.keys(sn).sort().join() == 'can,ch,cur,grid,hold,level,lines,next,re,rf,rs,saws,score', sn && Object.keys(sn));
 await H('h.pause(); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); r = await H('return g');
 ok('after a reload: the saved game, the medals and the Ironwood timber are all there', r.st == 'ready' && r.resumed && r.score == 777 && r.cur.k == 'L' && r.cur.y == 4 && r.mode == 'c' && r.medals.join() == '2,3,1' && r.skin == 'iron' && r.rec.bs >= 6122 && r.rec.g == 7, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-stack-rec', '{not json'));
 await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('a record file that cannot be read: no medals, plain timber, nothing breaks', r.recBad && r.medals.join() == '0,0,0' && r.skin == 'pine', [r.recBad, r.medals]);
 await H('h.help(3); return 1'); await p.waitForTimeout(200); c = await card(p); ok('and its Medals page opens', c && c.md == 'c0,j0,s0' && c.sks == 'iron0', c); await p.keyboard.press('Escape');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('and the file is left untouched', (await p.evaluate(() => localStorage.getItem('wl-stack-rec'))) == '{not json');
 ok('no errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs);
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-stack-rec', JSON.stringify({bs:16200, bl:62, lv:7, ln:300, g:30, jg:4, jb:580, jt:6, sg:3, sb:1400, sr:5, sk:'cedar'})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: the game fits; an old record with big bests holds gold, gold and silver', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.touch && r.medals.join() == '3,3,2' && r.mpts == 8 && r.skin == 'cedar' && r.mline == 'You hold the gold medal in Timber Stack.', [B, r.medals, r.mline]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 const noPop = () => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove()));   // an arcade pop-up (What's new) may lie over the game in a test page
 for (const pg of [0, 3]) { await noPop(); await HM(`h.help(${pg}); return 1`); await q.waitForTimeout(250); c = await card(q); ok('phone: card page ' + (pg + 1) + ' fits the screen, tabs on one line', c && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.oneRow && c.tabFit, c); if (shot) await q.screenshot({path:shot.replace('.png','-1' + (1 + pg) + '.png')});
  if (pg == 3) { await q.tap('[data-sk="iron"]'); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap puts Ironwood on (8 points were enough)', r.skin == 'iron', r.skin); }
  await q.evaluate(() => document.querySelector('[data-gp=ts-ok]').click()); await q.waitForTimeout(120); }
 await noPop(); await q.touchscreen.tap(...at(B, 130, 150)); await q.waitForTimeout(300); r = await HM('h.hold(1); return g'); ok('phone: a tap starts the game', r.st == 'play', r.st);
 await HM(`h.set({rows:['J.........','IIII.IIIII','ZZ.SS.LL.O'], piece:'T', x:6, y:2, level:7}); return 1`); await q.waitForTimeout(150); if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 ok('phone: no errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS (' + n + ' checks)'); process.exit(fails ? 1 : 0);
})();
