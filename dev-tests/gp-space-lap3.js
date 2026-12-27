// Games Polish, lap 3: Star Ranger (44i). Captain Pincer (a third boss that only comes in a Boss Rush: every third boss, his bubble row with one gap,
// double hits while his mouth is open, record pk), Enter pauses, H opens and closes the card, Tab and Enter / Space on the card, and that
// Star Ranger itself picks its bosses by the wave as before. A save still loads after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.space, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('space')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sr-card]'); if (!c) return null; const k = c.querySelector('div'), r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sr-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length; const pr = c.querySelector('[data-prec]'), ae = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), kb:c.dataset.kb, prec:pr ? pr.textContent : null, pics:c.querySelectorAll('[data-gp=sr-boss] canvas').length, ring:c.contains(ae) ? getComputedStyle(ae).outlineStyle + ' ' + getComputedStyle(ae).outlineWidth : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sr-card]'));
 const snapOf = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['space'] || null)`);
 const key = (q, k, rep) => q.evaluate(([k, rep]) => window.dispatchEvent(new KeyboardEvent('keydown', {key:k, repeat:!!rep, bubbles:true, cancelable:true})), [k, rep]);
 let r, B, c2;
 ok('the game file is plain ASCII', !/[^\x00-\x7F]/.test(fs.readFileSync(__dirname + '/../games-space.js', 'utf8')));
 await open(p, app); B = await box(p); r = await H('return g'); ok('start screen', r.state == 'menu' && r.mode == 'c', r.state);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- H, Tab, Enter and Space on the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); c2 = await card(p); r = await H('return g');
 ok('H opens How to play (page 1 of the card), nothing starts', c2 && c2.tabs == '1,0,0' && r.state == 'menu' && c2.kb == '0' && /Enter or the round button/.test(c2.txt), c2);
 ok('the How to play page still fits', c2 && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, c2 && [c2.sh, c2.ch, c2.wide]);
 await p.keyboard.press('H'); await p.waitForTimeout(200); ok('H (capital too) closes it again, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'space' && (await H('return g.state')) == 'menu');
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.keyboard.press('Tab'); r = await H('return g'); c2 = await card(p);
 ok('Tab puts a ring on the first tab', r.kbFoc && r.foc == 't0' && c2.kb == '1' && /solid 3px/.test(c2.ring), [r.foc, c2.ring]);
 await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab again: the Boss Rush tab', r.foc == 't1', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c2 = await card(p); r = await H('return g');
 ok('Enter presses it: the Boss Rush page, the card stays open and the ring stays on that tab', c2 && c2.tabs == '0,1,0' && r.helpPage == 1 && r.foc == 't1' && r.kbFoc && /solid 3px/.test(c2.ring), [c2 && c2.tabs, r.foc]);
 ok('the Boss Rush page shows three bosses, tells about Captain Pincer, counts him (0) and fits', c2 && c2.pics == 3 && /Captain Pincer, who only comes here/.test(c2.txt) && /one gap/.test(c2.txt) && c2.prec == "0" && /0Captain Pincer beaten/.test(c2.txt) && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, c2);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Shift+Tab'); r = await H('return g'); ok('Shift+Tab walks back', r.foc == 't0', r.foc);
 await p.keyboard.press('Shift+Tab'); r = await H('return g'); ok('and round to Got it (a locked ship is skipped)', r.foc == 'sr-ok', r.foc);
 await p.keyboard.press(' '); await p.waitForTimeout(200); ok('Space on Got it closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.state')) == 'menu');
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="1"]'); await p.waitForTimeout(200); r = await H('return g'); ok('a tab clicked with the mouse holds no ring', r.helpPage == 1 && !r.kbFoc && r.foc == '', [r.kbFoc, r.foc]);
 await p.keyboard.press(' '); await p.waitForTimeout(200); ok('so Space still closes the card', !(await hasCard(p)) && (await H('return g.state')) == 'menu');
 // ---- Enter pauses ----
 await p.keyboard.press(' '); await p.waitForTimeout(900); r = await H('return g'); ok('Space starts wave 1', r.state == 'play' && r.wave == 1 && !r.paused, r.state);
 await key(p, 'h'); ok('H does nothing during a wave', !(await hasCard(p)));
 await key(p, 'Enter', true); ok('a held Enter does not pause', !(await H('return g.paused')));
 await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter pauses', r.paused && r.state == 'play');
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter goes on, with READY', !r.paused && r.readyT > .3, [r.paused, r.readyT]); await p.waitForTimeout(800);
 // ---- Star Ranger picks its bosses by the wave, as before ----
 await H('h.set({quiet:true, inv:99}); return 1');
 const jump = async w => { await p.evaluate(w => window.Arcade._space.jump(w), w); return H('return g'); };
 r = await jump(5); ok('wave 5: the Saucer Chief with 120 hits', r.boss && r.boss.kind == 'mini' && r.boss.max == 120 && r.aliens.length > 0, r.boss);
 r = await jump(10); ok('wave 10: the Grand Hive Mother with 480', r.boss && r.boss.kind == 'big' && r.boss.max == 480, r.boss);
 r = await jump(15); ok('wave 15: the Chief again with 220 (Captain Pincer never comes to Star Ranger)', r.boss && r.boss.kind == 'mini' && r.boss.max == 220, r.boss);
 r = await jump(2); ok('wave 2: no boss, the rocks stay', !r.boss && r.rocks > 100, r.rocks);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H(`h.set({quiet:true, lives:1, inv:0, shield:0, wing:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(1300); r = await H('return g');
 ok('the game ends as before', r.state == 'over' && r.rec.g == 1, [r.state, r.rec]);
 // ---- the rush ----
 await H('h.set({rec:{g:3}}); return 1'); await p.waitForFunction(() => window.Arcade._dbg.space.gp().overT <= 0, null, {timeout:8000});
 const tk0 = await p.evaluate(app+'.P.tickets'), stat0 = await p.evaluate(`JSON.stringify(${app}.P.stats || null)`), rec0 = (await H('return g.rec'));
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
 for (let i = 0; i < 8 && (await H('return g.foc')) != 'sr-rgo'; i++) await p.keyboard.press('Tab');
 r = await H('return g'); ok('Tab reaches Play Boss Rush', r.foc == 'sr-rgo', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter on it: the Boss Rush start screen, nothing started', r.mode == 'r' && r.state == 'menu' && !r.helpOpen, [r.mode, r.state, r.helpOpen]);
 await p.keyboard.press('h'); await p.waitForTimeout(200); c2 = await card(p); ok('H in the rush opens the Boss Rush page', c2 && c2.tabs == '0,1,0'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g');
 ok('boss 1 is the Saucer Chief with his escort', r.state == 'play' && r.rN == 1 && r.boss && r.boss.kind == 'mini' && r.aliens.length > 10, r.boss);
 const down = async () => { await H('h.set({quiet:true, x:240, inv:9}); h.norocks(); return 1'); await p.evaluate(() => { window.Arcade._space.kill(); window.Arcade._space.hurtBoss(1); }); await p.keyboard.down(' '); await p.waitForTimeout(1300); await p.keyboard.up(' '); await p.waitForTimeout(1700); return H('return g'); };
 r = await down(); ok('boss 2 is the Grand Hive Mother', r.rDown == 1 && r.rN == 2 && r.boss && r.boss.kind == 'big' && r.boss.max == 480, r.boss);
 r = await down(); ok('boss 3 is Captain Pincer: 305 hits, no escort, fresh rocks, his banner', r.rDown == 2 && r.rN == 3 && r.wave == 15 && r.boss && r.boss.kind == 'crab' && r.boss.max == 305 && r.aliens.length == 0 && r.rocks > 100 && /BOSS 3: CAPTAIN PINCER/.test(r.ban + r.banQ.join()), [r.rN, r.boss, r.aliens.length, r.ban, r.banQ]);
 await H('h.set({quiet:false, inv:99}); return 1'); await p.waitForTimeout(1500); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 r = await H('return g'); ok('he scuttles about and shoots from his claws', r.boss && r.ebul > 0 && r.boss.x > 40 && r.boss.x < 440, [r.boss, r.ebul]);
 // the mouth opens, then the bubble row with one gap
 await H('h.set({wallT:.01}); return 1'); await p.waitForTimeout(350); r = await H('return g'); ok('his mouth opens before the row (and the boss bar says so)', r.boss.open > .5 && r.bubs.length == 0, r.boss);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // double hits while it is open: hold everything still and shoot
 await H('h.set({quiet:true, x:Math.round(g.boss.x), bossHp:200, inv:99}); h.norocks(); return 1'); const h0 = await H('return g.hits');
 await p.keyboard.down(' '); await p.waitForTimeout(700); await p.keyboard.up(' '); await p.waitForTimeout(500); r = await H('return g');
 ok('shots count double while his mouth is open', r.boss.open > 0 && r.hits - h0 >= 2 && 200 - r.boss.hp == 2*(r.hits - h0), [r.hits - h0, r.boss.hp, r.boss.open]);
 await H('h.set({quiet:false}); return 1'); await p.waitForFunction(() => window.Arcade._dbg.space.gp().bubs.length > 0, null, {timeout:6000}); r = await H('h.set({quiet:true, inv:99, shield:0, wing:0}); h.norocks(); return h.gp()');
 const xs = r.bubs.map(q => q[0]).sort((a, b) => a - b), gapX = 30 + r.boss.gap*60;
 ok('the row: seven bubbles in eight places, one gap', r.bubs.length == 7 && !xs.includes(gapX) && xs.every(x => (x - 30) % 60 == 0) && r.boss.gap >= 0 && r.boss.gap <= 7, [xs, r.boss.gap]);
 if (shot) { await p.waitForTimeout(900); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 const lv = r.lives; await H(`h.set({x:${gapX}}); return 1`); /* the claw shots that were already on their way are not the row: let them pass first */ await p.waitForFunction(() => { const g = window.Arcade._dbg.space.gp(); return g.ebul == g.bubs.length; }, null, {timeout:6000}); r = await H('h.set({inv:0}); return h.gp()'); ok('the row is still above the ship when the claw shots are gone', r.bubs.length == 7 && r.bubs[0][1] < r.ship.y - 60, r.bubs[0]); await p.waitForFunction(() => window.Arcade._dbg.space.gp().bubs.length == 0, null, {timeout:9000}); r = await H('return g');
 ok('a ship in the gap is not hit', r.lives == lv && r.state == 'play', [r.lives, lv]);
 // closed mouth: single hits
 await H('h.set({quiet:false, inv:99}); return 1'); await p.waitForFunction(() => { const g = window.Arcade._dbg.space.gp(); return g.boss && !(g.boss.open > 0); }, null, {timeout:6000});
 await H('h.set({quiet:true, x:Math.round(g.boss.x), bossHp:200, inv:99}); h.norocks(); return 1'); const h1 = await H('return g.hits');
 await p.keyboard.down(' '); await p.waitForTimeout(700); await p.keyboard.up(' '); await p.waitForTimeout(500); r = await H('return g');
 ok('with his mouth shut a shot counts once', !(r.boss.open > 0) && r.hits - h1 >= 2 && 200 - r.boss.hp == r.hits - h1, [r.hits - h1, r.boss.hp]);
 r = await down(); ok('Captain Pincer down: counted (pk 1), no points, boss 4 is the Chief with his escort', r.rDown == 3 && r.rec.pk == 1 && r.score == 0 && r.rN == 4 && r.wave == 20 && r.boss && r.boss.kind == 'mini' && r.aliens.length > 10, [r.rDown, r.rec, r.rN, r.boss]);
 r = await down(); ok('boss 5 is the Hive Mother', r.rN == 5 && r.boss && r.boss.kind == 'big', r.boss);
 r = await down(); ok('boss 6 is Captain Pincer again, stronger (500)', r.rN == 6 && r.boss && r.boss.kind == 'crab' && r.boss.max == 500, r.boss);
 await p.keyboard.press('Enter'); ok('Enter pauses in a rush too', (await H('return g.paused'))); await p.waitForTimeout(450); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
 await H(`h.set({quiet:true, lives:1, inv:0, shield:0, wing:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(600); r = await H('return g');
 { const tk1 = await p.evaluate(app+'.P.tickets'), stat1 = await p.evaluate(`JSON.stringify(${app}.P.stats || null)`), z = r.rec;
   ok('the rush ends: best 5, and it gave no tickets, touched no stat, no save and no Star Ranger record', r.state == 'over' && z.rb == 5 && z.rg == 1 && z.pk == 1 && tk1 == tk0 && stat1 == stat0 && (await snapOf()) == 'null' && ['bs','bw','bn','n','bk','wc','g'].every(k => rec0[k] === z[k]), [r.state, z, rec0, tk0, tk1]); }
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(250); c2 = await card(p); ok('the card counts him: 1', c2 && c2.prec == "1" && /1Captain Pincer beaten/.test(c2.txt) && c2.sh <= c2.ch + 1 && !c2.wide, c2 && [c2.prec, c2.sh, c2.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=sr-rgo]'); await p.waitForTimeout(250);
 // ---- a Star Ranger save over a reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(500); await H('h.set({quiet:true}); return 1'); await jump(3); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); let snap = JSON.parse(await snapOf());
 ok('a run is saved with the old fields only', snap && snap.v3 == 1 && snap.wave == 2 && Object.keys(snap).sort().join() == 'bossK,hits,kills,lives,lost,score,shots,v3,wave,wing', snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the run waits and the records are kept (pk 1, best rush 5)', r.state == 'menu' && r.saved && r.rec.pk == 1 && r.rec.rb == 5, r.rec);
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H opens the card on the saved-run screen', await hasCard(p)); await p.keyboard.press('h'); await p.waitForTimeout(200);
 r = await H('return g'); ok('and closing it leaves the saved run waiting', r.state == 'menu' && r.saved);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press('r'); await p.waitForTimeout(400); r = await H('return g'); ok('continued: wave 3', r.state == 'play' && r.wave == 3, [r.state, r.wave]);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on the computer', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('h.set({rec:{g:3}}); return h.gp()');
 await HM('h.help(1); return 1'); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the Boss Rush page with three bosses sits inside the screen and fits', c2 && c2.pics == 3 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.sh <= c2.ch + 1 && !c2.wide, c2 && [c2.sh, c2.ch, c2.l, c2.r, c2.iw, c2.wide]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=sr-rgo]'); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(600);
 await HM('h.set({quiet:true, rN:2, inv:99}); return 1'); await q.evaluate(() => { window.Arcade._space.kill(); window.Arcade._space.hurtBoss(0); }); await HM('h.set({quiet:false}); return 1');
 await q.touchscreen.tap(...at(B, 240, 300)); await q.waitForTimeout(400);
 r = await HM('return g');
 ok('phone: started a rush', r.mode == 'r' && r.state == 'play', [r.mode, r.state]);
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
