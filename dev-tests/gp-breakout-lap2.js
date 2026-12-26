// Games Polish, lap 2: Breakout (41h). Pause and count-in, Caps Lock, held Space, Picture Walls (own score, no tickets, never saved), the Pine paddle, drawn boss shots, a checked save.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.breakout, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('breakout')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), walls:[...c.querySelectorAll('[data-wall]')].map(e => e.dataset.done).join(''), wrec:[...c.querySelectorAll('[data-wrec]')].map(e => e.textContent).join(), go:!!c.querySelector('[data-gp=bk-wgo]'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bk-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['breakout'] || null)`);
 const S = async n => { if (shot) await p.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens in Breakout, Picture Walls locked', r.st == 'ready' && r.mode == 'c' && !r.wallsOpen && !r.bad, r);
 await S(1);
 ok('Picture Walls cannot start while locked', (await H('return h.walls()')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, ...mid(r.WB))); await p.waitForTimeout(250); r = await card(p);
 ok('the locked button opens the Picture Walls page: says how to open it, eight walls not cleared, no Play button, no emoji', r && /Reach level 3 in Breakout/.test(r.txt) && r.walls == '00000000' && !r.go && r.wrec == '0,0,0' && /no tickets/.test(r.txt) && /not saved when you leave/.test(r.txt) && !r.emoji, r);
 ok('the Picture Walls page fits without scrolling', r && r.sh <= r.ch + 1, r);
 ok('opening the page did not start a game', (await H('return g.st')) == 'ready');
 await S(2);
 await p.click('[data-gp=bk-tab0]'); await p.waitForTimeout(200); r = await card(p);
 ok('the first tab is the old card, with the pause line and a locked Pine paddle, and still fits', r && /only shrink your paddle/.test(r.txt) && /pauses/.test(r.txt) && r.sks == 'plain1,log0,stone0,gold0,pine0,ember0' && r.sh <= r.ch + 1 && !r.emoji, r);
 await S(3);
 await p.click('[data-sk=pine]', {force:true}); await p.waitForTimeout(150); ok('the locked Pine paddle cannot be picked', (await H('return g.skin')) == 'plain');
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'breakout');
 // play, Caps Lock
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space starts the game', r.st == 'play' && !r.balls[0].stuck, r);
 await p.mouse.move(...at(B, 300, 300)); await p.waitForTimeout(100); await p.keyboard.down('A'); await p.waitForTimeout(250); await p.keyboard.up('A'); r = await H('return g');
 ok('A moves the paddle with Caps Lock on', r.px < 280, r.px);
 await p.keyboard.down('D'); await p.waitForTimeout(250); await p.keyboard.up('D'); ok('and D moves it back', (await H('return g.px')) > r.px + 40);
 // pause by Space, snapshot, count-in
 await p.evaluate(() => { window.Arcade.immortal = true; });
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return Object.assign(g, {snap:h.snapNow()})');
 ok('Space while the ball flies pauses (the saved game is still handed over)', r.st == 'ready' && r.paused && r.snap && r.snap.level == 1 && Array.isArray(r.snap.bricks), r);
 await S(4);
 ok('Picture Walls cannot start over a paused game', (await H('return h.walls()')) === false);
 await H('h.help(); return 1'); await p.waitForTimeout(150); ok('the card opens while paused', await hasCard(p)); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 ok('and Escape leaves it paused', (await H('return g.st')) == 'ready' && (await H('return g.paused')));
 const b0 = (await H('return g')).balls[0];
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('Space goes on with a count-in: the ball waits', r.st == 'play' && !r.paused && r.cntT > 0 && Math.abs(r.balls[0].x - b0.x) < .01 && Math.abs(r.balls[0].y - b0.y) < .01 && !r.balls[0].stuck, r);
 await S(5);
 await p.keyboard.press(' '); await p.waitForTimeout(60); ok('Space during the count-in does nothing', (await H('return g.st')) == 'play');
 await p.waitForTimeout(1000); r = await H('return g'); ok('after the count-in the ball flies again', r.cntT == 0 && (Math.abs(r.balls[0].x - b0.x) > 1 || Math.abs(r.balls[0].y - b0.y) > 1), r);
 await p.mouse.click(...at(B, ...mid(r.PB))); await p.waitForTimeout(150); r = await H('return g'); ok('the pause button pauses', r.st == 'ready' && r.paused, r);
 await p.mouse.click(...at(B, 240, 250)); await p.waitForTimeout(150); r = await H('return g'); ok('a click goes on (count-in again)', r.st == 'play' && r.cntT > 0, r);
 await p.waitForTimeout(1000); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(150);
 ok('leaving the window pauses', (await H('return g.paused')) && (await H('return g.st')) == 'ready');
 await p.keyboard.press(' '); await p.waitForTimeout(1100);
 // a ball waiting on the paddle is not launched by going on
 await H('h.lose(); return 1'); await p.waitForTimeout(300); r = await H('return g'); ok('(immortal test ball is served again)', r.st == 'play', r.st);
 await p.evaluate(() => { window.Arcade.immortal = false; });
 // game over, held Space
 await H('h.set({lives:1}); h.lose(); return 1'); await p.waitForTimeout(300); r = await H('return g');
 if (r.st != 'dead') { await H('h.set({lives:1}); h.lose(); return 1'); await p.waitForTimeout(300); r = await H('return g'); }
 ok('game over', r.st == 'dead' && r.mode == 'c', r);
 await p.keyboard.down(' '); await p.waitForTimeout(950); await p.keyboard.down(' '); await p.waitForTimeout(150); await p.keyboard.down(' '); await p.waitForTimeout(100);
 ok('a held Space does not skip the end screen', (await H('return g.st')) == 'dead'); await p.keyboard.up(' ');
 // open Picture Walls
 const g0 = (await H('return g.rec.g')) || 0, bs0 = (await H('return g.rec.bs')) || 0;
 await H('h.set({rec:{bl:3}}); return 1'); await p.waitForTimeout(100); await S(6);
 const t0 = await tix(); r = await H('return g');
 await p.mouse.click(...at(B, ...mid(r.WB))); await p.waitForTimeout(250); r = await H('return g');
 ok('at level 3 the Picture Walls button starts wall 1 (Pine, 34 bricks, 3 lives)', r.mode == 'w' && r.st == 'play' && r.level == 1 && r.lives == 3 && r.alive == 34 && /WALL 1 OF 8 Pine/.test(r.banTxt) && r.score == 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(500); await S(7);
 r = await H('const k = h.hit(); return Object.assign(h.gp(), {k})'); ok('a brick gives wall points', r.k && r.score > 0, r.score);
 await H('h.clear(); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('a cleared wall: wall 2 (Mushroom), counted, kept on this device', r.level == 2 && r.wallRun == 1 && r.rec.wc == 1 && r.rec.wb == 1 && /WALL 2 OF 8 Mushroom/.test(r.banTxt) && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-breakout-rec'))).wc == 1, r);
 await p.keyboard.press(' '); await p.waitForTimeout(400); await S(8);
 await H('h.clear(); return 1'); await p.waitForTimeout(250); await p.keyboard.press(' '); await p.waitForTimeout(300); await S(9);
 r = await H('h.pause(); const n = h.gp(); return Object.assign(n, {snap:h.snapNow()})'); ok('a paused wall run is never offered as a saved game', r.paused && r.mode == 'w' && r.snap === null, r);
 await p.waitForTimeout(150); await S(10); await p.keyboard.press(' '); await p.waitForTimeout(1100);
 for (let i = 0; i < 3; i++) { await H('h.lose(); return 1'); await p.waitForTimeout(350); }
 r = await H('return g');
 ok('three lost balls end the wall run: own best score, own count, Breakout records untouched', r.st == 'dead' && r.mode == 'w' && r.rec.ws == r.score && r.score > 0 && r.rec.wg == 1 && (r.rec.g || 0) == g0 && (r.rec.bs || 0) == bs0 && r.rec.bl == 3 && r.wallRun == 2 && r.rec.wb == 2 && r.overT > 0, r);
 ok('a wall run gives no tickets and leaves no saved game', (await tix()) == t0 && (await saved()) == 'null', [await tix(), t0, await saved()]);
 await p.mouse.click(...at(B, ...mid(r.WB))); await p.waitForTimeout(80); ok('the end screen waits a moment', (await H('return g.mode')) == 'w');
 await p.waitForTimeout(800); await S(11);
 await p.mouse.click(...at(B, ...mid(r.WB))); await p.waitForTimeout(200); r = await H('return g'); ok('Back to Breakout: the normal start screen', r.mode == 'c' && r.st == 'ready' && !r.resumed && r.level == 1, r);
 // the card can start it too; clear all eight
 await H('h.help(1); return 1'); await p.waitForTimeout(200); r = await card(p); ok('the page shows walls 1 and 2 cleared, the records and a Play button', r && r.walls == '11000000' && r.go && /^[\d,]+,2,1$/.test(r.wrec) && r.sh <= r.ch + 1, r);
 await S(12);
 await p.click('[data-gp=bk-wgo]'); await p.waitForTimeout(250); r = await H('return g'); ok('Play Picture Walls starts a run', r.mode == 'w' && r.st == 'play' && r.level == 1 && !(await hasCard(p)), r);
 for (let i = 0; i < 8; i++) { await H('h.clear(); return 1'); await p.waitForTimeout(200); if (shot && i < 7 && i >= 2) { await p.keyboard.press(' '); await p.waitForTimeout(350); await S('w' + (i + 2)); } }
 r = await H('return g');
 ok('all eight walls: EVERY WALL CLEARED, the Pine paddle earned and put on', r.st == 'dead' && r.wallsAll && r.wallRun == 8 && r.rec.wc == 255 && r.rec.wb == 8 && r.skin == 'pine' && r.newSk == 'Pine' && r.rec.wg == 2, r);
 ok('still no tickets', (await tix()) == t0, [await tix(), t0]);
 await p.waitForTimeout(800); await S(13);
 await H('h.help(0); return 1'); await p.waitForTimeout(200); r = await card(p); ok('the Pine paddle is open in the card and the card still fits', r && /pine1/.test(r.sks) && r.sh <= r.ch + 1, r); await S(14);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('closing after a wall run leaves no saved game', (await saved()) == 'null', await saved());
 // Breakout again: boss shots are drawn, the save
 await open(p, app); await resume(p); B = await box(p); r = await H('return g'); ok('opens in Breakout again with the Pine paddle', r.mode == 'c' && r.st == 'ready' && r.skin == 'pine' && !r.resumed, r);
 await p.keyboard.press(' '); await p.waitForTimeout(200); for (let i = 0; i < 4; i++) { await H('h.clear(); return 1'); await p.waitForTimeout(150); }
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.shoot(); return 1'); await p.waitForTimeout(350); r = await H('return g');
 ok('a boss level with shots on the board draws without errors', r.level == 5 && r.boss && r.shots >= 3 && !errs.filter(e => !/Failed to load resource/.test(e)).length, {r, errs:errs.slice(0, 3)});
 await S(15);
 await H('h.clear(); return 1'); await p.waitForTimeout(250); await p.keyboard.press(' '); await p.waitForTimeout(300);
 await H('h.pause(); return 1'); await p.waitForTimeout(100); const m = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); let sn = await saved();
 ok('closing a paused game saves it in the old format', (() => { try { const o = JSON.parse(sn); return Object.keys(o).sort().join() == 'bricks,level,lives,score' && o.level == 6; } catch(e) { return false; } })(), sn && sn.slice(0, 90));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the game comes back (level, score, lives), the wall records too (the paddle is the Mossy Stone that level 6 just gave)', r.st == 'ready' && r.resumed && r.level == 6 && r.score == m.score && r.lives == m.lives && r.skin == 'stone' && r.rec.wc == 255 && r.rec.wb == 8, {r, m});
 ok('Picture Walls cannot start over a waiting saved game', (await H('return h.walls()')) === false);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sn2 = await saved();
 ok('opened and closed without playing: the save is still there', sn2 != 'null' && JSON.parse(sn2).level == 6 && JSON.parse(sn2).score == m.score, sn2 && sn2.slice(0, 80));
 // a save that cannot be read is handed back untouched
 const bad = {level:4, score:'lots', lives:2, bricks:[{x:0}]};
 await p.evaluate(`(${app}.P.saves = ${app}.P.saves || {}).breakout = ${JSON.stringify(bad)}`); await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return Object.assign(g, {snap:h.snapNow()})');
 ok('a save that cannot be read is not half loaded: a fresh start screen, the save handed back as it was', r.bad && r.st == 'ready' && !r.resumed && r.level == 1 && r.score == 0 && JSON.stringify(r.snap) == JSON.stringify(bad), r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('closing leaves that save untouched', (await saved()) == JSON.stringify(bad), await saved());
 await open(p, app); await resume(p); await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(1500); r = await H('return Object.assign(g, {snap:h.snapNow()})');
 ok('a new game that is a second old takes its place', !r.bad && r.snap && r.snap.level == 1 && typeof r.snap.score == 'number', r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.breakout));
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-breakout-rec', JSON.stringify({bl:4, bs:900, g:2})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen, Picture Walls is open', r.touch && r.wallsOpen && B.x >= -1 && B.x + B.w <= B.iw + 1, {B, o:r.wallsOpen});
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.evaluate(() => window.Arcade._dbg.breakout.help(1)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the Picture Walls page sits inside the screen and fits', r && r.l >= -1 && r.r <= r.iw + 1 && r.sh <= r.ch + 1 && r.go, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 await q.evaluate(() => document.querySelector('[data-gp=bk-ok]').click()); await q.waitForTimeout(200); r = await HM('return g');
 await q.touchscreen.tap(...at(B, ...mid(r.WB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on Picture Walls starts wall 1', r.mode == 'w' && r.st == 'play' && r.level == 1, r);
 await q.touchscreen.tap(...at(B, 240, 300)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap launches the ball', !r.balls[0].stuck, r.balls);
 await q.evaluate(() => document.querySelectorAll('.wla-pop').forEach(e => e.remove()));   /* 45a: the arcade's achievement note can lie over the pause button for a moment */
 await q.touchscreen.tap(...at(B, ...mid(r.PB))); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on the pause button pauses', r.paused && r.st == 'ready', r);
 if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 await q.touchscreen.tap(...at(B, 240, 250)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap goes on', r.st == 'play' && r.cntT > 0, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
