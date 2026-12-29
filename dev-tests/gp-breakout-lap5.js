// Games Polish, lap 5: Breakout (46n). Medals in six places (read from the old records), a Medals page, the Dawn sky for 6 medal points, W and B keys, a trail in the ball's colour.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.breakout, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noOv = q => q.evaluate(() => document.querySelectorAll('.wlq-ov,.wla-pop').forEach(e => e.remove()));
 const open = async (q, a) => { await q.evaluate(a+`.open('breakout')`); await q.waitForTimeout(1500); await noOv(q); };
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), tabs = [0,1,2,3,4].map(i => c.querySelector('[data-gp=bk-tab'+i+']')).filter(Boolean).map(e => Math.round(e.getBoundingClientRect().top)), a = document.activeElement, sky = c.querySelector('[data-gp=bk-sky]'), pts = c.querySelector('[data-gp=bk-mpts]');
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, l:r.left, r:r.right, iw:innerWidth, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs,
   md:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(' '), pts:pts ? pts.dataset.pts : null, sky:sky ? sky.dataset.open + sky.dataset.on : null, bad:!!c.querySelector('[data-gp=bk-mbad]'),
   foc:(a && a.dataset && (a.dataset.gp || a.dataset.sk || a.dataset.bl)) || '', inCard:!!a && c.contains(a), fv:(() => { try { return a.matches(':focus-visible'); } catch (e) { return false; } })()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bk-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['breakout'] || null)`);
 const ls = () => p.evaluate(() => localStorage.getItem('wl-breakout-rec'));
 const noErr = () => errs.filter(e => !/Failed to load resource/.test(e)), key = async (k, ms) => { await p.keyboard.press(k); await p.waitForTimeout(ms || 220); };
 let B; const S = async n => { if (shot) await p.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 // an old record file from before this build: level 4 (bronze), combo 12 (bronze), 620 bricks (bronze), 1 boss (bronze), 2 walls (none), rush bronze = 5 points
 const OLD = JSON.stringify({bl:4, bs:5200, bc:12, br:620, bo:1, pw:9, g:3, sk:'log', wc:3, ws:800, rm:1, rk:25, rs:900, rg:2});
 await p.evaluate(s => localStorage.setItem('wl-breakout-rec', s), OLD);
 await open(p, app); B = await box(p); let r = await H('return g'); const t0 = await tix();
 ok('an old record file loads unchanged and is not rewritten by opening', (await ls()) === OLD && r.rec.sky === undefined, r.rec);
 ok('six medal places with their limits', r.MD == 'l:3/6/11 c:10/30/75 k:300/1500/5000 b:1/3/6 w:4/8/16 r:20/40/70' && r.SKY_NEED == 6, r.MD);
 ok('old records give five bronze medals (5 points), nothing is announced, the sky is shut', r.md == '111101' && r.mpts == 5 && r.newMd == 0 && !r.skyOpen && !r.skyOn && !r.pops.some(q => /MEDAL/.test(q)), [r.md, r.mpts, r.pops]);
 await S(1);
 // the Medals page
 await key('h'); await key('Tab'); await key('Tab'); await key('Tab'); await key('Tab'); await key('Tab'); r = await card(p);
 ok('five tabs on one line, the fifth Tab is Medals', r && r.tabs.length == 5 && new Set(r.tabs).size == 1 && r.foc == 'bk-tab4' && r.sw <= r.cw + 1, r && [r.tabs, r.foc]);
 ok('the first page still fits', r.sh <= r.ch + 1, [r.sh, r.ch]);
 await key('Enter', 300); r = await card(p);
 ok('Enter turns to the Medals page and keeps the ring', r && /Bronze, silver and gold in six places/.test(r.txt) && r.foc == 'bk-tab4' && r.fv, r && r.foc);
 ok('six rows with the tier, your number and the three limits', r.md == 'l1:4:100 c1:12:100 k1:620:100 b1:1:100 w0:2:000 r1:25:100' && r.pts == '5' && /Medal points: 5 of 18/.test(r.txt), r.md);
 ok('the page fits, no emoji, the Dawn sky is shut and says how to open it', r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && !r.emoji && r.sky == '00' && /Earn 6 medal points/.test(r.txt) && /W presses the wall button and B starts Brick Rush/.test(r.txt), [r.sh, r.ch, r.sky]);
 await S(2);
 await key('Tab'); r = await card(p); ok('the shut sky is skipped by Tab', r.foc == 'bk-ok', r.foc);
 await p.click('[data-gp=bk-sky]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('and is dead to a click', !r.skyOn && r.rec.sky === undefined && (await ls()) === OLD);
 for (const i of [1, 2, 3]) { await p.click('[data-gp=bk-tab'+i+']'); await p.waitForTimeout(250); r = await card(p); ok('page '+i+' still fits with five tabs', r && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && Math.max(...r.tabs) - Math.min(...r.tabs) <= 2 /* 48r: the mouse may rest on the tab it clicked (the arcade lifts and brightens a hovered button) */, r && [r.sh, r.ch, r.sw, r.cw, r.tabs]); }
 await key('Escape'); ok('Escape closes the card first', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'breakout');
 // keys W and B on the start screen
 await key('w', 300); r = await H('return Object.assign(g, {sn:h.snapNow()})');
 ok('W starts Picture Walls from the start screen (never saved, no tickets)', r.mode == 'w' && r.st == 'play' && r.lives == 3 && r.sn === null && (await tix()) == t0, [r.mode, r.st]);
 await key('w', 200); await key('b', 200); r = await H('return g'); ok('W and B do nothing during play', r.mode == 'w' && r.st == 'play');
 // a medal earned in a wall run: Wall Painter bronze at 4 walls (2 from before)
 for (let i = 0; i < 3; i++) { await H('h.set({cntT:0}); h.clear()'); await p.waitForTimeout(300); } r = await H('return g'); ok('walls 1 to 3 (two of them cleared before): three walls, no medal yet', r.rec.wc == 7 && r.md == '111101' && !r.pops.some(q => /MEDAL/.test(q)), [r.rec.wc, r.md]);
 await H('h.set({cntT:0}); h.clear()'); await p.waitForTimeout(300); r = await H('return g');
 ok('the fourth wall: BRONZE MEDAL: WALL PAINTER, said once', r.md == '111111' && r.mpts == 6 && r.newMd == 1 && r.newMdN == 'Wall Painter' && r.pops.filter(q => q == 'BRONZE MEDAL: WALL PAINTER').length == 1, [r.md, r.pops]);
 ok('6 points open the Dawn sky: put on at once, said so, kept in the record file (the one new field)', r.skyOpen && r.skyOn && r.skyNew && r.pops.includes('NEW LOOK: DAWN SKY') && r.rec.sky === 1 && JSON.parse(await ls()).sky === 1, [r.skyOn, r.pops]);
 await S(3);
 await p.waitForTimeout(400); r = await H('return g'); ok('nothing is said twice', r.pops.filter(q => /MEDAL/.test(q)).length <= 1);
 await H('h.set({lives:1, cntT:0}); h.lose()'); await p.waitForTimeout(500); r = await H('return g');
 ok('the wall end screen names the medal and the look', r.st == 'dead' && r.nws.includes('New: the Bronze medal: Wall Painter') && r.nws.some(q => /Dawn sky/.test(q)), r.nws);
 await S(4); await p.waitForTimeout(800);
 await key('w', 300); r = await H('return g'); ok('W on a wall end screen goes back to Breakout', r.mode == 'c' && r.st == 'ready' && r.newMd == 0 && !r.skyNew, [r.mode, r.st]);
 await S(5);
 await key('b', 300); r = await H('return Object.assign(g, {sn:h.snapNow()})'); ok('B starts Brick Rush from the start screen (never saved)', r.mode == 'r' && r.st == 'play' && r.sn === null, [r.mode, r.st]);
 // a rush medal: silver at 40 bricks
 await H('h.set({rBr:40, rT:0.05, cntT:0}); const bl = h.gp().balls; h.pad()'); await p.waitForTimeout(600); r = await H('return g');
 ok('a rush with 40 bricks: the old Silver rush medal is also the Brick Rush medal here', r.st == 'dead' && r.rec.rm == 2 && r.md == '111112' && r.mpts == 7 && r.newMd == 2 && r.newMdN == 'Brick Rush' && r.nws.includes('New: the Silver medal: Brick Rush'), [r.st, r.md, r.nws]);
 await S(6); await p.waitForTimeout(800);
 // back to Breakout: W is the wall button there (Back to Breakout)
 await key('w', 300); r = await H('return g'); ok('W on the rush end screen goes back to Breakout', r.mode == 'c' && r.st == 'ready', [r.mode, r.st]);
 // the Medals page with the sky open
 await H('h.help(4)'); await p.waitForTimeout(250); r = await card(p);
 ok('the Medals page shows 7 points and the sky on, and fits', r && r.pts == '7' && r.sky == '11' && /Dawn sky: on/.test(r.txt) && r.sh <= r.ch + 1 && r.sw <= r.cw + 1, r && [r.pts, r.sky, r.sh, r.ch]);
 await S(7);
 await key('Shift+Tab'); await key('Shift+Tab'); r = await card(p); ok('Shift+Tab twice reaches the sky button', r.foc == 'bk-sky', r.foc);
 await key('Enter', 300); r = await card(p); let g = await H('return g');
 ok('Enter turns the sky off, the ring stays, it is kept', r && r.sky == '10' && r.foc == 'bk-sky' && !g.skyOn && g.rec.sky === 0 && JSON.parse(await ls()).sky === 0, r && [r.sky, r.foc]);
 await p.click('[data-gp=bk-sky]'); await p.waitForTimeout(250); r = await card(p); g = await H('return g'); ok('a click turns it on again', r.sky == '11' && g.skyOn && g.rec.sky === 1, r.sky);
 await key('Escape');
 // Breakout itself: combo and level medals, the end screen, score and save as before
 await key(' ', 400); await H('h.set({cntT:0})'); r = await H('const k = h.hit(); return Object.assign(h.gp(), {k, sn:h.snapNow()})');
 ok('a brick still pays and the snapshot has its old four fields', r.k && r.score > 0 && r.mode == 'c' && Object.keys(r.sn).sort().join() == 'bricks,level,lives,score', r.sn && Object.keys(r.sn));
 await S(8);
 await H('h.set({combo:30})'); await p.waitForTimeout(250); r = await H('return g');
 ok('a combo of 30: SILVER MEDAL: BIG COMBO', r.rec.bc >= 30 && r.md[1] == '2' && r.pops.includes('SILVER MEDAL: BIG COMBO') && r.newMdN == 'Big Combo', [r.rec.bc, r.md, r.pops]);
 await H('h.set({level:5, cntT:0}); h.clear()'); await p.waitForTimeout(300); r = await H('return g');
 ok('level 6: SILVER MEDAL: HIGH LEVEL', r.level == 6 && r.md[0] == '2' && r.pops.includes('SILVER MEDAL: HIGH LEVEL'), [r.level, r.md, r.pops]);
 const sc = r.score; await H('h.set({lives:1, cntT:0}); h.lose()'); await p.waitForTimeout(500); r = await H('return g');
 ok('the end screen names the best medal of the game', r.st == 'dead' && r.nws.some(q => /New: the Silver medal/.test(q)), r.nws);
 await S(9); await p.waitForTimeout(800);
 await key(' ', 400); r = await H('return g'); ok('a new game forgets the news, keeps the medals and the sky', r.st == 'play' && r.newMd == 0 && r.nws.length == 0 && r.mpts == 9 && r.skyOn && r.score == 0, [r.st, r.mpts, r.nws]);
 await H('h.set({cntT:0}); h.hit()'); const sc2 = await H('return g.score'), lv2 = await H('return g.lives');
 await H('h.pause()'); await p.waitForTimeout(200); await key('w', 200); await key('b', 200); r = await H('return g'); ok('W and B do nothing in a pause', r.paused && r.mode == 'c' && r.st == 'ready', [r.mode, r.st]);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 let sn = await saved(); ok('the game is saved on closing as before', sn != 'null' && JSON.parse(sn).score == sc2, sn && sn.slice(0, 80));
 const recNow = JSON.parse(await ls()); ok('the record file gained only the sky field and no record went down', recNow.sky === 1 && recNow.bl >= 4 && recNow.bs >= 5200 && recNow.br >= 620 && recNow.ws >= 800 && recNow.rs >= 900 && Object.keys(recNow).filter(k => !['bl','bs','bc','br','bo','pw','g','sk','wc','ws','rm','rk','rs','rg','wb','wg','bk','wp','wd','ws2','wb2','sky'].includes(k)).length == 0, recNow);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(600); B = await box(p); r = await H('return g');
 ok('after a reload the saved game, the medals and the sky are back and nothing is announced', r.st == 'ready' && r.resumed && r.score == sc2 && r.lives == lv2 && r.mpts == 9 && r.skyOn && r.newMd == 0 && !r.pops.some(q => /MEDAL|DAWN/.test(q)), [r.st, r.score, r.mpts, r.skyOn, r.pops]);
 await S(10);
 ok('no page errors on desktop', !noErr().length, noErr().slice(0, 4));
 await b.close();
 // a record file that cannot be read: no medals, nothing written
 const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const HX = mk(X.p);
 await X.p.evaluate(() => localStorage.setItem('wl-breakout-rec', '[1,2'));
 await open(X.p, X.app); r = await HX('return g'); await HX('h.help(4)'); await X.p.waitForTimeout(250); const cx = await card(X.p);
 ok('an unreadable record file: no medals, a plain line, nothing written', r.recBad && r.md == '000000' && r.mpts == 0 && cx && cx.bad && cx.sky == '00' && (await X.p.evaluate(() => localStorage.getItem('wl-breakout-rec'))) == '[1,2', [r.md, cx && cx.bad]);
 await X.b.close();
 // Trail Walls: the third set, open once 4 Camp Walls have ever been cleared
 const T = await L.start({ctx:{viewport:{width:1366,height:800}}}); const t = T.p, HT = mk(t); const TS = async n => { if (shot) await t.screenshot({path:shot.replace('.png','-t'+n+'.png'), clip:clip(B)}); };
 await t.evaluate(() => localStorage.setItem('wl-breakout-rec', JSON.stringify({bl:4, bs:900, wc:15, wd:7, ws:500, ws2:400})));
 await open(t, T.app); B = await box(t); r = await HT('return Object.assign(g, {W3:h.w3()})'); const tt = await t.evaluate(T.app+'.P.tickets');
 ok('every Trail Wall row is ten squares of known bricks', r.W3.length == 8 && r.W3.every(W => W[1].length <= 8 && W[1].every(row => /^[.gGbrwyoskKT*]{10}$/.test(row)) && W[1].join('').replace(/\./g, '').length >= 20) && r.TRAIL_NEED == 4, r.W3.map(W => W[0]));
 ok('three Camp Walls: the Trail Walls are shut', !r.trailOpen && r.campOpen && r.md[4] == '1', [r.trailOpen, r.md]);
 await HT('h.help(1)'); await t.waitForTimeout(250); r = await card(t); let st3 = await t.evaluate(() => [...document.querySelectorAll('[data-set]')].map(e => e.dataset.set + e.dataset.open + e.dataset.on + ':' + Math.round(e.getBoundingClientRect().top)).join());
 ok('three set buttons on one line, the third shut, the page fits', /^011:(\d+),110:\1,200:\1$/.test(st3) && /3: Trail Walls \(4 Camp Walls\)/.test(r.txt) && r.sh <= r.ch + 1 && r.sw <= r.cw + 1, [st3, r.sh, r.ch, r.sw, r.cw]);
 await t.click('[data-set="2"]', {force:true}); await t.waitForTimeout(200); r = await HT('return g'); ok('the shut set is dead to a click', r.hSet == 0 && r.rec.wp === undefined, [r.hSet, r.rec.wp]);
 await t.keyboard.press('Escape'); await t.waitForTimeout(200);
 r = await HT('const k = h.walls(2); return Object.assign(h.gp(), {k})'); ok('asking for the shut set starts the Camp Walls instead', r.k && r.mode == 'w' && r.wset == 1, [r.k, r.wset]);
 await HT('h.set({level:4, cntT:0}); h.clear()'); await t.waitForTimeout(300); r = await HT('return g');
 ok('the fourth Camp Wall opens the Trail Walls and says so', r.rec.wd == 15 && r.trailOpen && r.pops.includes('NEW: TRAIL WALLS') && r.pops.includes('SILVER MEDAL: WALL PAINTER'), [r.rec.wd, r.pops]);
 await HT('h.set({lives:1, cntT:0}); h.lose()'); await t.waitForTimeout(1300); await HT('h.back()'); await t.waitForTimeout(200);
 await HT('h.help(1)'); await t.waitForTimeout(250); await t.click('[data-set="2"]'); await t.waitForTimeout(250); r = await card(t); st3 = await t.evaluate(() => [...document.querySelectorAll('[data-set]')].map(e => e.dataset.set + e.dataset.open + e.dataset.on).join()); let gt = await HT('return g');
 ok('set 3 shows the eight Trail Walls with its own records, and fits', st3 == '010,110,211' && /Trail Walls\./.test(r.txt) && /1\. Boot/.test(r.txt) && /8\. Sunrise/.test(r.txt) && /Compass ball/.test(r.txt) && /Play Trail Walls/.test(r.txt) && gt.rec.wp == 2 && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && !r.emoji, [st3, r.sh, r.ch]);
 await TS(1);
 await t.click('[data-gp=bk-wgo]'); await t.waitForTimeout(300); r = await HT('return Object.assign(g, {sn:h.snapNow()})');
 ok('Play Trail Walls starts wall 1: Boot, 3 lives, never saved', r.mode == 'w' && r.wset == 2 && r.st == 'play' && r.lives == 3 && /WALL 1 OF 8 Boot/.test(r.banTxt) && r.alive == 31 && r.sn === null, [r.mode, r.wset, r.banTxt, r.alive]);
 for (let i = 1; i <= 8; i++) { await t.waitForTimeout(200); await noOv(t); await TS('w'+i); await HT('h.set({cntT:0}); h.clear()'); await t.waitForTimeout(300); if (i == 1) { r = await HT('return g'); ok('a cleared trail wall counts in its own record and leaves the other sets alone', r.rec.we == 1 && r.rec.wc == 15 && r.rec.wd == 15 && r.rec.wb3 == 1 && /Compass/.test(r.banTxt) && r.level == 2, [r.rec.we, r.banTxt]); } }
 r = await HT('return g');
 ok('all eight in one run: EVERY WALL CLEARED, own best score, 16 walls in all = the Gold Wall Painter medal', r.st == 'dead' && r.wallsAll && r.rec.we == 255 && r.rec.wb3 == 8 && r.rec.ws3 > 0 && r.rec.ws == 500 && r.rec.ws2 >= 400 && r.md[4] == '3' && r.nws.includes('New: the Gold medal: Wall Painter'), [r.st, r.rec, r.nws]);
 ok('a trail run paid no tickets and saved no game', (await t.evaluate(T.app+'.P.tickets')) == tt && (await t.evaluate(`JSON.stringify((${T.app}.P.saves||{})['breakout'] || null)`)) == 'null');
 await TS(2); await t.waitForTimeout(800); await t.keyboard.press(' '); await t.waitForTimeout(300); r = await HT('return g'); ok('Space plays the same set again', r.mode == 'w' && r.wset == 2 && r.st == 'play', [r.mode, r.wset]);
 await HT('h.set({lives:1, cntT:0}); h.lose()'); await t.waitForTimeout(1300); await t.keyboard.press('w'); await t.waitForTimeout(300); await t.keyboard.press('w'); await t.waitForTimeout(300); r = await HT('return g');
 ok('W goes back to Breakout, and W again starts the set you picked (Trail Walls)', r.mode == 'w' && r.wset == 2 && r.st == 'play', [r.mode, r.wset, r.st]);
 await t.reload(); await t.waitForTimeout(5000); await open(t, T.app); r = await HT('return g');
 ok('after a reload the trail records and the pick are kept', r.rec.we == 255 && r.rec.wp == 2 && r.trailOpen && r.md[4] == '3' && r.st == 'ready' && !r.resumed, [r.rec.we, r.rec.wp, r.st]);
 ok('no page errors in the trail part', !T.errs.filter(e => !/Failed to load resource/.test(e)).length, T.errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await T.b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-breakout-rec', JSON.stringify({bl:7, bs:900, bc:40, g:2, br:1700, bo:3, sky:1})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen, old records give 8 points and the kept sky is on', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && r.mpts == 8 && r.skyOn, [B, r.mpts, r.skyOn]);
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.evaluate(() => window.Arcade._dbg.breakout.help(4)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the Medals page sits inside the screen, fits, and names no keys', r && r.l >= -1 && r.r <= r.iw + 1 && r.sh <= r.ch + 1 && r.sw <= r.cw + 1 && r.pts == '8' && r.sky == '11' && !/W presses/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 await noOv(q); await q.tap('[data-gp=bk-sky]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap turns the sky off', !r.skyOn && r.rec.sky === 0, r.skyOn);
 await q.evaluate(() => document.querySelector('[data-gp=bk-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 300)); await q.waitForTimeout(400); r = await HM('return g');
 ok('phone: taps start the game and launch the ball', r.st == 'play' && !r.balls[0].stuck, r.st);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
