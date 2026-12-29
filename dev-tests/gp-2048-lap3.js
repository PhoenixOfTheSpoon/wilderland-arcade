// Games Polish, lap 3: 2048 (42v). The Daily Garden (seeded, own bests, waits until midnight, pays nothing, never the saved game), W A S D, the nudge,
// painted-block tiles, card tabs, settings and saved boards that cannot be read.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2]; const clip = {x:300,y:40,width:770,height:760};
 const W = ms => p.waitForTimeout(ms);
 const txt = sel => p.evaluate(s => { const x = document.querySelector(s); return x ? x.textContent : null; }, sel);
 const T = async () => JSON.stringify((await G('return g.tiles')).map(t => [t[0],t[1],t[2]]).sort());
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.state.liveScore, a.P.tickets, a.P.earned, (a.P.high||{})["2048"]]); })()');
 const day = () => p.evaluate(() => localStorage.getItem('wl-2048-day'));
 const reopen = async (pg) => { await pg.evaluate(app+`.open('2048')`); await pg.waitForTimeout(1500); for (let i=0;i<4;i++){ const has = await pg.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await pg.waitForTimeout(300); } await pg.waitForTimeout(900); };
 // the What's New window opens by itself when no game is open: show it once and close it, so it cannot lie over the game later
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); });
 await seenWN(p);
 // a setting that cannot be read
 await p.evaluate(() => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:9, base:'x', mode:'zz'})); localStorage.setItem('wl-2048-rec', JSON.stringify({'4x2':{t:64, sp:7, sn:2}})); });
 await p.evaluate(app+`.open('2048')`); await W(1500);
 let r = await G('return {size:g.size, base:g.base, n:g.tiles.length}');
 ok('settings that make no sense give the usual 4 x 4 board of 2s', r.size == 4 && r.base == 2 && r.n == 2 && errs.filter(e => !/Failed to load resource/.test(e)).length == 0, {r, errs});
 await p.evaluate(app+'.closeAll()'); await W(900);
 await p.evaluate(() => localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})));
 await p.evaluate(app+`.open('2048')`); await W(1500);
 r = await p.evaluate(() => { const a = document.querySelector('[data-gp=area]'), t = [...a.children].find(x => x.querySelector('[data-gp=badge]')); return {sh:getComputedStyle(t.firstChild).boxShadow, line:document.querySelector('[data-gp=help]').parentElement.textContent}; });
 ok('tiles have an ink edge and a light band', (r.sh.match(/inset/g) || []).length == 2 && /34, 30, 31/.test(r.sh), r);
 ok('the bottom line names W A S D', /W A S D/.test(r.line), r);
 // W A S D and the nudge
 await G('g.set([[0,2,2],[0,3,2],[3,3,4]])'); await W(100); await p.keyboard.press('a'); await W(250);
 r = await G('return g.tiles'); ok('A moves left (2 + 2 = 4 at the left)', r.some(t => t[0] == 0 && t[1] == 0 && t[2] == 4), r);
 await G('g.set([[0,0,8],[0,3,16]])'); await W(100); await p.keyboard.press('S'); await W(250);
 r = await G('return g.tiles'); ok('S with Caps Lock moves down', r.some(t => t[0] == 3 && t[1] == 0 && t[2] == 8) && r.some(t => t[0] == 3 && t[1] == 3 && t[2] == 16), r);
 await G('g.set([[0,0,8],[1,0,16]])'); await W(100); const n0 = await G('return g.nudges'); const t0 = await T();
 await p.keyboard.press('ArrowLeft'); await W(350); await p.keyboard.press('w'); await W(350);
 r = {n:await G('return g.nudges'), same:(await T()) == t0};
 ok('a move that moves nothing nudges the board and changes nothing', r.n == n0 + 2 && r.same, r);
 await G('g.set([[0,0,2],[0,1,2],[3,3,4]])'); await p.keyboard.press('d'); await W(250);
 // the card: two pages
 await p.click('[data-gp=help]'); await W(200);
 const fit = () => p.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild; return {sh:k.scrollHeight, ch:k.clientHeight, txt:c.textContent, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.on).join(''), emoji:/\p{Extended_Pictographic}|[\u2190-\u21ff]/u.test(c.textContent)}; });
 r = await fit(); ok('the Rules page is first, fits without scrolling and still has the Seed Sprint', r.tabs == '10000' && r.sh <= r.ch + 1 && /Seed Sprint\./.test(r.txt) && /W A S D/.test(r.txt), r);
 await p.click('[data-tab="1"]'); await W(200);
 r = await fit(); const lockT = await txt('[data-gp="dy-lock"]'), st0 = await p.evaluate(() => { const s = document.querySelector('[data-gp="dy-start"]'); return {can:s.dataset.can, t:s.textContent}; });
 ok('the Daily Garden page fits, has a drawn picture, no emoji, and is locked before a 128 tile', r.tabs == '01000' && r.sh <= r.ch + 1 && !r.emoji && /opens when you make a 128/.test(lockT || '') && st0.can == '0' && /locked/.test(st0.t) && await p.evaluate(() => document.querySelectorAll('[data-gp="dy-pic"] svg path').length >= 3), {r, lockT, st0});
 r = await txt('[data-drec="4x2"]'); ok('the grid shows the sprint best next to the daily best', r == '7 / -', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await p.click('[data-gp="dy-start"]'); await W(150);
 ok('a locked garden button does nothing', (await G('return g.daily')) === false && (await G('return g.helpOpen')) === true);
 await p.focus('[data-tab="0"]'); await p.keyboard.press('Enter'); await W(200);
 r = await fit(); ok('Enter on a focused tab turns the page and does not close the card', r.tabs == '10000', r);
 await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Escape'); await W(200);
 ok('Escape closes the card, not the game', (await G('return g.helpOpen')) === false);
 // unlock
 await G('g.set([[0,0,64],[0,1,64],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await W(250);
 r = await G('return {open:g.dayOpen, rec:g.rec["4x2"]}'); ok('a 128 tile opens the Daily Garden', r.open && r.rec.t == 128, r);
 await p.keyboard.press('ArrowDown'); await W(250);
 const classic = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 const sh0 = await shell();
 await G('g.setDay("2026-12-24")');
 await p.click('[data-gp=help]'); await W(200); await p.click('[data-tab="1"]'); await W(200);
 r = {st:await txt('[data-gp="dy-status"]'), b:await txt('[data-gp="dy-start"]'), pic:await txt('[data-gp="dy-pic"]')};
 ok('the page names the day and the board', /not played yet/.test(r.st) && /Play today's garden/.test(r.b) && /Dec 24/.test(r.pic) && /4 x 4, 2s/.test(r.pic), r);
 await p.click('[data-gp="dy-start"]'); await W(300);
 r = await G('return {daily:g.daily, sprint:g.sprint, n:g.tiles.length, score:g.score, mv:g.dMoves, help:g.helpOpen, date:g.dDate}');
 const line = () => p.evaluate(() => document.querySelector('[data-gp=help]').parentElement.textContent);
 let l = await line(); const start24 = await T();
 ok('Play: a fresh garden, the card closed, the bottom line counts moves', r.daily && r.sprint && r.n == 2 && r.score == 0 && r.mv == 0 && !r.help && r.date == '2026-12-24' && /DAILY GARDEN: 0 MOVES/.test(l) && /TODAY BEST 0/.test(l) && /My board/.test(l) && await p.evaluate(() => { const x = document.querySelector('[data-gp="dy-sun"]'); return getComputedStyle(x).display != 'none' && x.querySelectorAll('path').length >= 3; }), {r, l});
 const play = async ks => { for (const k of ks) { await p.keyboard.press(k); await W(160); } };
 await play(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp']);
 const after6 = await T(); const mv6 = await G('return g.dMoves');
 r = JSON.parse(await day()); l = await line();
 ok('the garden waits in its own file after every move', r && r.d == '2026-12-24' && r.b['4x2'] && r.b['4x2'].mv == mv6 && JSON.stringify(r.b['4x2'].vals.slice().sort()) == after6 && new RegExp('DAILY GARDEN: ' + mv6 + ' MOVE').test(l), {r, mv6, l});
 ok('garden tiles do not touch the best-tile record or the shell', (await G('return g.rec["4x2"].t')) == 128 && (await shell()) == sh0, await shell());
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await p.evaluate(() => [...document.querySelectorAll('button')].find(q => q.textContent == '5').click()); await W(150);
 ok('SIZE is held during a garden', (await G('return g.size')) == 4 && /Leave the daily garden first/.test(await txt('[data-gp=note]') || ''));
 // leave and come back
 await p.click('[data-gp="sp-end"]'); await W(300);
 r = await G('return {daily:g.daily, sprint:g.sprint, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('My board: your own board is back, the garden waits', !r.daily && !r.sprint && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()) && /waits until midnight/.test(await txt('[data-gp=note]') || '') && await p.evaluate(() => getComputedStyle(document.querySelector('[data-gp="dy-sun"]')).display == 'none'), r);
 await G('g.help(1)'); await W(200);
 r = {st:await txt('[data-gp="dy-status"]'), b:await txt('[data-gp="dy-start"]')};
 ok('the page says the garden is waiting', new RegExp('waiting for you at \\d+ points after ' + mv6 + ' moves').test(r.st) && /Go on with today's garden/.test(r.b), r);
 await p.click('[data-gp="dy-start"]'); await W(300);
 ok('Go on: the same tiles and the same move count', (await T()) == after6 && (await G('return g.dMoves')) == mv6);
 // closing during a garden keeps your own board as the saved game; a reload keeps the garden
 await p.evaluate(app+'.closeAll()'); await W(900);
 r = await p.evaluate(`(${app}.P.saves||{})['2048']`);
 ok('closing during a garden saves your own board, not the garden', r && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.vals.slice().sort()) == JSON.stringify(classic.t.slice().sort()), {r, classic});
 await W(2500); await p.reload(); await W(5000); await reopen(p);
 r = await G('return {daily:g.daily, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('after a reload your own board loads as before', !r.daily && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()), r);
 await G('g.setDay("2026-12-24"); g.startDaily()'); await W(300);
 ok('after a reload the garden goes on where it was', (await G('return g.daily')) && (await T()) == after6 && (await G('return g.dMoves')) == mv6);
 // the same luck: the same moves from the start give the same board
 const FULL = (a, b2) => '[[0,0,' + a + '],[0,1,' + b2 + '],[0,2,32],[0,3,64],[1,0,128],[1,1,256],[1,2,512],[1,3,1024],[2,0,16],[2,1,32],[2,2,64],[2,3,8],[3,0,128],[3,1,256],[3,2,512],[3,3,1024]]';
 const s6 = await G('return g.score'), sc1 = Math.floor(s6 + .8), sc2 = Math.floor(s6 + 409.6); const pay0 = await shell();
 await G('g.set(' + FULL(4, 4) + ')'); await W(100); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="dy-done"]'), g:await G('return {over:g.over, rec:g.rec["4x2"], mv:g.dMoves}'), day:JSON.parse(await day())};
 ok('a full board ends the garden: the score is kept as today and all days', /NEW BEST DAILY GARDEN/.test(r.done || '') && new RegExp(sc1 + ' points? in ' + (mv6 + 1) + ' moves. Today ' + sc1 + ', all days ' + sc1).test(r.done) && r.g.over && r.g.rec.dt == sc1 && r.g.rec.db == sc1 && r.g.rec.dn == 1 && r.g.rec.dc == 1 && r.g.rec.dd == '2026-12-24' && r.g.rec.t == 128 && r.g.rec.sp == 7 && !r.day.b['4x2'], r);
 ok('the end pays nothing', (await shell()) == pay0, [pay0, await shell()]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 await p.keyboard.press('Enter'); await W(100);
 ok('Enter in the first 0.7 s does not skip the end card', !!(await txt('[data-gp="dy-done"]')));
 await W(800); await p.keyboard.press('Enter'); await W(300);
 r = await G('return {daily:g.daily, over:g.over, mv:g.dMoves, score:g.score}');
 ok('Enter then starts the same garden again, with the same first tiles', r.daily && !r.over && r.mv == 0 && r.score == 0 && (await T()) == start24 && !(await txt('[data-gp="dy-done"]')), {r, t:await T(), start24});
 await play(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp']);
 ok('the same moves give the same board (the same luck for everyone)', (await T()) == after6 && (await G('return g.dMoves')) == mv6, {t:await T(), after6});
 await G('g.set(' + FULL(2048, 2048) + ')'); await W(100); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="dy-done"]'), rec:await G('return g.rec["4x2"]')};
 ok('a better garden: the bests go up', sc2 > sc1 && /NEW BEST DAILY GARDEN/.test(r.done || '') && r.rec.dt == sc2 && r.rec.db == sc2 && r.rec.dn == 2 && r.rec.dc == 1, {r, sc1, sc2});
 await W(800); await p.click('[data-gp="dy-again"]'); await W(300);
 await G('g.set(' + FULL(4, 4) + ')'); await W(100); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="dy-done"]'), rec:await G('return g.rec["4x2"]')};
 ok('a worse garden lowers nothing', /DAILY GARDEN DONE/.test(r.done || '') && new RegExp('0 points in 1 move. Today ' + sc2 + ', all days ' + sc2).test(r.done) && r.rec.dt == sc2 && r.rec.db == sc2 && r.rec.dn == 3, r);
 await W(800); await p.keyboard.press('Escape'); await W(300);
 r = await G('return {daily:g.daily, sprint:g.sprint, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('Escape on the end card goes back to your own board', !r.daily && !r.sprint && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()), r);
 // the next day
 await G('g.setDay("2026-12-25"); g.startDaily()'); await W(300);
 const start25 = await T(); l = await line();
 ok('the next day is another garden and today starts at 0', start25 != start24 && /TODAY BEST 0/.test(l), {start25, start24, l});
 await G('g.set(' + FULL(8, 8) + ')'); await W(100); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="dy-done"]'), rec:await G('return g.rec["4x2"]'), file:JSON.parse(await p.evaluate(() => localStorage.getItem('wl-2048-rec')))['4x2']};
 ok('the next day: today is 1, the all-days best stays, a second day is counted, and it is in the record file', new RegExp('Today 1, all days ' + sc2).test(r.done || '') && r.rec.dt == 1 && r.rec.db == sc2 && r.rec.dc == 2 && r.rec.dd == '2026-12-25' && r.file.db == sc2 && r.file.dc == 2 && r.file.t == 128 && r.file.sp == 7 && r.file.sn == 2, r);
 await W(800); await p.click('[data-gp="dy-back"]'); await W(300);
 // the Seed Sprint still starts from the Rules page
 await p.click('[data-gp=help]'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300);
 r = await G('return {sprint:g.sprint, daily:g.daily, left:g.spLeft}'); l = await line();
 ok('the Seed Sprint still starts from the Rules page', r.sprint && !r.daily && r.left == 60 && /60 MOVES LEFT/.test(l) && /End sprint/.test(l), {r, l});
 await G('g.help(1)'); await W(200); r = await txt('[data-gp="dy-start"]'); ok('no garden during a sprint', /End the sprint first/.test(r || ''), r);
 r = await txt('[data-gp="dy-status"]'); ok('the page counts the days played', /Days played here: 2\./.test(r || ''), r);
 await p.keyboard.press('Escape'); await W(200); await p.click('[data-gp="sp-end"]'); await W(300);
 // a waiting garden that cannot be read is left alone
 await p.evaluate(() => localStorage.setItem('wl-2048-day', '{not json'));
 await G('g.setDay("2026-12-25"); g.startDaily()'); await W(300); await play(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']);
 r = {daily:await G('return g.daily'), bad:await G('return g.dayBad'), file:await day()};
 ok('a garden file that cannot be read is left alone and the garden still plays', r.daily && r.bad && r.file == '{not json', r);
 // the goal moment in a garden
 { await G('g.set([[0,0,1024],[0,1,1024],[3,3,2]])'); await W(100); await p.keyboard.press('ArrowLeft'); await W(300);
   const z = {ban:await txt('[data-gp=goal]'), g:await G('return {dGoal:g.dGoal, rec:g.rec["4x2"].t}')};
   ok('the goal tile in a garden gets its banner and does not touch the best-tile record', /GOAL TILE 2048/.test(z.ban || '') && z.g.dGoal && z.g.rec == 128, z); }
 await p.click('[data-gp="sp-end"]'); await W(300);
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e1.length == 0, e1.slice(0,3));
 await b.close();
 // a saved board that cannot be played
 { const bad = {size:4, base:2, score:55, vals:[[0,0,2],[0,0,4],[9,1,6]]};
   const s2 = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{'2048':bad}}}); const q = s2.p; await seenWN(q);
   const had = await q.evaluate(`JSON.stringify((${app}.P.saves||{})['2048']||null)`);
   await q.evaluate(() => localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})));
   await reopen(q);
   const GQ = s3 => q.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s3 + ' })()');
   let z = await GQ('return {bad:g.badRS, n:g.tiles.length, score:g.score, t:g.tiles}');
   if (had == 'null') console.log('   (the shell did not keep the made-up save: ' + had + ')');
   ok('a saved board that cannot be played is not used: a clean new board', had != 'null' && z.bad && z.n == 2 && z.score == 0 && z.t.every(t => t[0] < 4 && t[1] < 4), {had, z});
   await q.evaluate(app+'.closeAll()'); await q.waitForTimeout(900);
   z = await q.evaluate(`JSON.stringify((${app}.P.saves||{})['2048']||null)`);
   ok('closed without a move, it is handed back as it was', z == JSON.stringify(bad), z);
   await reopen(q); await GQ('g.move("L"); g.move("U"); g.move("R"); g.move("D")'); await q.waitForTimeout(400);
   await q.evaluate(app+'.closeAll()'); await q.waitForTimeout(900);
   z = await q.evaluate(`(${app}.P.saves||{})['2048']`);
   ok('once a new board has a move, that board is the saved game', z && Array.isArray(z.vals) && z.vals.every(t => t[0] < 4) && z.size == 4, z);
   const e3 = s2.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors with the bad save', e3.length == 0, e3.slice(0,3));
   await s2.b.close(); }
 // phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await seenWN(q);
   await q.evaluate(() => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); localStorage.setItem('wl-2048-rec', JSON.stringify({'4x2':{t:256}})); });
   await q.evaluate(ph.app+`.open('2048')`); await q.waitForTimeout(1800);
   const GQ = s2 => q.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s2 + ' })()');
   await q.tap('[data-gp=help]'); await q.waitForTimeout(300); await q.tap('[data-tab="1"]'); await q.waitForTimeout(300);
   const d = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild, s = c.querySelector('[data-gp="dy-start"]').getBoundingClientRect(), kr = k.getBoundingClientRect(); return {fit:k.scrollHeight <= k.clientHeight + 1, on:s.left >= 0 && s.right <= innerWidth + 1 && s.bottom <= innerHeight + 1 && s.width > 0 && kr.left >= -1 && kr.right <= innerWidth + 1}; });
   ok('phone: the Daily Garden page opens by tap, fits and is on screen', d.fit && d.on, d);
   if (shot) await q.screenshot({path:shot.replace('.png','-4.png')});
   await q.tap('[data-gp="dy-start"]'); await q.waitForTimeout(400);
   ok('phone: a tap starts the garden', (await GQ('return g.daily')) === true);
   const a2 = await q.evaluate(() => { const r = document.querySelector('[data-gp=area]').getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width}; });
   await GQ('g.set([[0,2,2],[0,3,2],[3,3,4]])');
   await q.evaluate(({x, y, w}) => { const el = document.elementFromPoint(x, y); const T = (tx, ty) => new Touch({identifier:1, target:el, clientX:tx, clientY:ty}); el.dispatchEvent(new TouchEvent('touchstart', {bubbles:true, touches:[T(x + w*.3, y)], changedTouches:[T(x + w*.3, y)]})); el.dispatchEvent(new TouchEvent('touchend', {bubbles:true, touches:[], changedTouches:[T(x - w*.3, y)]})); }, a2);
   await q.waitForTimeout(400);
   ok('phone: one swipe is one garden move', (await GQ('return g.dMoves')) == 1, await GQ('return g.dMoves'));
   await q.tap('[data-gp="sp-end"]'); await q.waitForTimeout(300);
   ok('phone: My board works by tap', (await GQ('return g.daily')) === false);
   ok('phone: no page errors', ph.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, ph.errs.slice(0,3));
   await ph.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
