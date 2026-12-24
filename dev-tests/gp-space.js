// Games Polish, lap 1: Star Ranger (40b). Drawn sky, critters, bosses, rocks, capsules and ship, banners at the top, pops, safety ring, How to play card, records, ship looks, a held Space at game over, the saved run after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.space, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('space')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sr-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sr-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sr-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), crit:[...c.querySelectorAll('[data-crit]')].map(e => e.dataset.crit).join(), pow:[...c.querySelectorAll('[data-pow]')].map(e => e.dataset.pow).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), pics:c.querySelectorAll('canvas').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sr-card]'));
 const snapOf = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['space'] || null)`);
 let r, B;
 const src = fs.readFileSync(__dirname + '/../games-space.js', 'utf8');
 ok('the game file is plain ASCII (no symbol characters, no emoji)', !/[^\x00-\x7F]/.test(src));
 await open(p, app); B = await box(p); r = await H('return g');
 ok('start screen, no saved run, 3 hidden nothing running', r.state == 'menu' && !r.saved && !r.bad && r.aliens.length == 0, r);
 ok('the game sits in the middle of its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-01.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(300); r = await card(p);
 ok('How to play opens by click: 4 critters, 5 capsules, 6 records, 4 ships (one open), pictures, no emoji', r && r.crit == 'bloop,zapper,swooper,shell' && r.pow == 'double,spread,rapid,shield,rescue' && r.recs == '0|0|0|0|0|0' && r.sks == 'plain1,sky0,ember0,star0' && r.pics == 13 && !r.emoji, r);
 ok('the card fits without scrolling and Got it is on the screen', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-02.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-sk=star]').click()); await p.waitForTimeout(150); ok('a locked ship cannot be picked', (await H('return g.look')) == 'plain');
 await p.keyboard.press(' '); await p.waitForTimeout(200); ok('Space under the card closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.state')) == 'menu');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(() => !!document.querySelector('[data-gp=sr-wrap]'))) && (await H('return g.state')) == 'menu');
 await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:' ', repeat:true, bubbles:true}))); await p.waitForTimeout(150); ok('a held Space does not start a game', (await H('return g.state')) == 'menu');
 await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', {key:' ', bubbles:true})));
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 const L0 = r.lives;
 ok('Space starts: wave 1, 12 critters in 2 rows, rocks, banner at the top', r.state == 'play' && r.wave == 1 && r.aliens.length == 12 && r.rocks == 136 && r.ban == 'WAVE 1' && /Hold Space/.test(r.banS) && r.lives >= 3, r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-03.png'), clip:clip(B)});
 // shooting: still critters, the ship under one of them
 await H(`h.set({quiet:true, x:240, inv:0}); h.norocks(); h.put([['bloop', 240, 300], ['shell', 60, 80]]); return 1`);
 await p.keyboard.down(' '); await p.waitForTimeout(700); await p.keyboard.up(' '); r = await H('return g');
 ok('a Bloop shot on wave 1 pays 10 + 1 for the combo, with a pop', r.score == 11 && r.kills == 1 && r.pops.includes('+11') && r.rec.n == 1 && r.aliens.length == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-04.png'), clip:clip(B)});
 await p.waitForTimeout(2400); await H(`h.put([['shell', 240, 300], ['shell', 60, 80]]); return 1`);
 await p.keyboard.down(' '); await p.waitForTimeout(600); const mid1 = await H('return g'); await p.waitForTimeout(800); await p.keyboard.up(' '); r = await H('return g');
 ok('a Shellback takes 3 hits and pays 40 + 1', mid1.aliens.some(a => a[0] == 'shell' && a[1] == 240 && a[3] < 3) && r.score == 52 && r.kills == 2 && r.pops.includes('+41'), {mid1:mid1.aliens, r});
 // capsules
 await H(`h.set({shield:0}); h.drop('shield', g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(400); r = await H('return g'); ok('a Shield capsule gives a shield and a banner', r.shield == 1 && (r.ban == 'SHIELD' || r.banQ.includes('SHIELD')), r);
 await H(`h.set({shield:5}); h.drop('shield', g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(400); r = await H('return g'); ok('a Shield capsule never takes shields away (5 stay 5)', r.shield == 5, r.shield);
 await H(`h.drop('double', g.ship.x, g.ship.y - 30); h.drop('rescue', g.ship.x, g.ship.y - 60); return 1`); await p.waitForTimeout(700); r = await H('return g'); ok('Double Shot runs 15 s and a Wing Mate joins', r.pw.double > 13 && r.pw.double <= 15 && r.wing, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-05.png'), clip:clip(B)});
 // hits: shield first, then the wing mate, then a ship
 await H(`h.set({shield:1, inv:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(400); r = await H('return g'); ok('a shield takes the hit', r.shield == 0 && r.lives == L0 && r.wing && r.pops.includes('SHIELD!'), r);
 await H(`h.set({inv:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(400); r = await H('return g'); ok('then the wing mate', !r.wing && r.lives == L0 && (r.ban == 'WING MATE DOWN' || r.banQ.includes('WING MATE DOWN')), r);
 await H(`h.set({inv:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(400); r = await H('return g'); ok('then a ship: one fewer, a pop, the shot capsules are gone, a safety ring', r.lives == L0 - 1 && r.lost == 1 && r.pops.includes((L0-1)+' SHIPS LEFT') && r.pw.double == 0 && r.ship.inv > 1.5, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-06.png'), clip:clip(B)});
 // mouse and fingers
 await p.mouse.move(...at(B, 100, 300)); await p.mouse.down(); await p.waitForTimeout(700); r = await H('return g'); ok('holding the mouse flies the ship under it and fires', r.touching && Math.abs(r.ship.x - 100) < 3 && r.shots > 0, r.ship);
 await p.mouse.up(); await p.waitForTimeout(100); ok('letting go stops', !(await H('return g.touching')));
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=sr-wrap] canvas'), R = c.getBoundingClientRect(), h = window.Arcade._dbg.space, ev = (t, id, x) => c.dispatchEvent(new PointerEvent(t, {pointerId:id, clientX:R.left + x*R.width/480, clientY:R.top + R.height/2, bubbles:true}));
   ev('pointerdown', 11, 200); ev('pointerdown', 12, 300); ev('pointerup', 11, 200); const a = h.gp(); ev('pointerup', 12, 300); const z = h.gp(); return [a.touching, a.touchX, z.touching]; });
 ok('two fingers: lifting the first does not stop the second', r[0] === true && Math.abs(r[1] - 300) < 1 && r[2] === false, r);
 await p.keyboard.down('ArrowRight'); await p.waitForTimeout(150); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); const x1 = await H('return g.ship.x'); await p.waitForTimeout(300); const x2 = await H('return g.ship.x'); await p.keyboard.up('ArrowRight');
 ok('42k: leaving the window now also pauses', (await H('return g.paused'))); await H('h.set({padT:0}); h.resume(); h.set({readyT:0}); return 1');
 ok('no stuck key after the window loses focus', Math.abs(x1 - x2) < .5, [x1, x2]);
 await p.keyboard.down('D'); await p.waitForTimeout(250); await p.keyboard.up('D'); const x3 = await H('return g.ship.x'); ok('capital D moves the ship too (Caps Lock)', x3 > x2 + 20, [x2, x3]);
 // Animations off: no sparks
 await p.evaluate(() => { window.__lf = window.Arcade.lowFx; window.Arcade.lowFx = true; }); await p.waitForTimeout(1200); await H(`h.set({x:240}); h.put([['zapper', 240, 300], ['shell', 60, 80]]); return 1`); await p.keyboard.down(' '); await p.waitForTimeout(600); await p.keyboard.up(' '); r = await H('return g');
 ok('Animations off: the critter still pops its points, at most 4 sparks', r.kills == 3 && r.pops.some(s => /^\+2[12]$/.test(s)) && r.parts <= 4, r);
 await p.evaluate(() => { window.Arcade.lowFx = window.__lf; });
 // a wave cleared
 const s0 = r.score; await H('h.put([]); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('wave cleared: +250, a banner, the next wave waits 1.2 s', r.state == 'clear' && r.score == s0 + 250 && (r.ban == 'WAVE 1 CLEARED' || r.banQ.includes('WAVE 1 CLEARED')) && r.rec.wc == 1, r);
 const sn1 = JSON.parse(await p.evaluate(`(()=>{ const a = ${app}; a.saveGame(); return JSON.stringify((a.P.saves||{})['space'] || null); })()`));
 ok('a save made between two waves holds the next wave', sn1 && sn1.v3 == 1 && sn1.wave == 1 && sn1.score == s0 + 250 && sn1.lives == L0 - 1, sn1);
 await p.waitForTimeout(1500); r = await H('return g'); ok('wave 2 starts by itself', r.state == 'play' && r.wave == 2 && r.aliens.length == 12 && r.rec.bw == 2, r);
 // the first look
 await H('h.set({score:2600, quiet:true}); return 1'); await p.waitForTimeout(200); r = await H('return g'); ok('2,500 points earn the Sky Dart, put on at once', r.look == 'sky' && r.rec.sk == 'sky' && r.newSk == 'Sky Dart' && (r.ban + r.banQ.join()).includes('NEW SHIP: SKY DART'), r);
 // bosses
 await p.evaluate(() => window.Arcade._space.jump(5)); await p.waitForTimeout(400); r = await H('return g'); ok('wave 5: the Saucer Chief with its bar', r.boss && r.boss.kind == 'mini' && r.boss.hp == r.boss.max && r.aliens.length > 0, r.boss);
 if (shot) await p.screenshot({path:shot.replace('.png','-07.png'), clip:clip(B)});
 await p.evaluate(() => window.Arcade._space.jump(10)); await H('h.set({quiet:true}); return 1'); await p.waitForTimeout(500); r = await H('return g'); const hp0 = r.boss.hp;
 await H('h.norocks(); h.set({x:g.boss.x, inv:9}); return 1'); await p.keyboard.down(' '); await p.waitForTimeout(700); await p.keyboard.up(' '); r = await H('return g');
 ok('wave 10: the Grand Hive Mother, shots on the core count three times', r.boss && r.boss.kind == 'big' && (hp0 - r.boss.hp) >= 3 && (hp0 - r.boss.hp) % 3 == 0, [hp0, r.boss]);
 if (shot) await p.screenshot({path:shot.replace('.png','-08.png'), clip:clip(B)});
 const sB = r.score; await p.evaluate(() => window.Arcade._space.hurtBoss(1)); await p.keyboard.down(' '); await p.waitForTimeout(600); await p.keyboard.up(' '); r = await H('return g');
 ok('a beaten boss pays 10,000 on wave 10, is counted, and drops a Wing Mate', !r.boss && r.score >= sB + 10000 && r.bossK == 1 && r.rec.bk == 1 && (r.drops.some(d => d[0] == 'rescue') || r.wing), r);
 // save in the middle of a wave, then reload
 await p.waitForTimeout(1700); await p.evaluate(() => window.Arcade._space.jump(3)); await H('h.set({quiet:true, lives:2}); return 1'); await p.waitForTimeout(300); const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); let snap = JSON.parse(await snapOf()); console.log('   saved snapshot:', JSON.stringify(snap));
 ok('closing in a wave saves the run at the start of that wave', snap && snap.v3 == 1 && snap.wave == 2 && snap.score == mid.score && snap.lives == 2 && snap.kills == mid.kills && snap.bossK == 1, snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the run waits on its saved screen, records and ship kept', r.state == 'menu' && r.saved && r.look == 'ember' && r.rec.bk == 1 && r.rec.n == 3 && r.rec.bs == 15100, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-09.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('loaded and closed again without playing: still saved, unchanged', (await snapOf()) == JSON.stringify(snap));
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g'); await p.evaluate(() => document.querySelectorAll('.wlq-card').forEach(c => c.parentElement.remove()));   /* the What's new card of the test profile lies over the page after a reload */
 await p.mouse.click(...at(B, r.NB.x + r.NB.w/2, r.NB.y + r.NB.h/2)); await p.waitForTimeout(200); r = await H('return g'); ok('New game asks first', r.state == 'menu' && r.saved && r.sureT > 0, r);
 await p.waitForTimeout(3200); r = await H('return g'); ok('the question goes away by itself', r.sureT <= 0 && r.saved);
 await p.keyboard.press('Enter'); await p.waitForTimeout(400); r = await H('return g');
 ok('Enter continues the saved run: wave 3, score, ships, counts', r.state == 'play' && r.wave == 3 && r.score == mid.score && r.lives == 2 && r.kills == mid.kills && r.bossK == 1 && !r.saved, r);
 // the last ship, the end screen
 await H(`h.set({quiet:true, lives:1, inv:0, shield:0, wing:0, shots:10, hits:5}); return 1`); await p.waitForTimeout(100); r = await H('return g'); const sc = r.score;
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)}); }
 await p.keyboard.down(' '); await H(`h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(350);
 await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:' ', repeat:true, bubbles:true}))); await p.waitForTimeout(100); r = await H('return g');
 ok('the last ship: game over, the score with its good aim bonus', r.state == 'over' && r.fin >= Math.round(sc*1.2) && r.fin <= Math.round(sc*1.5) && r.rec.g == 1 && r.rec.bs == r.fin, r);
 ok('the Space you were holding does not skip the end screen', r.state == 'over');
 await p.keyboard.up(' '); await H('h.set({overT:.7}); return 1'); await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(60); ok('a key or click in the first moment does not skip it either', (await H('return g.state')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 ok('no saved run is left after the end', (await p.evaluate(`(()=>{ const a = ${app}; a.saveGame(); return JSON.stringify((a.P.saves||{})['space'] || null); })()`)) == 'null');
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('a fresh press starts a new game: score 0, wave 1, records kept', r.state == 'play' && r.score == 0 && r.wave == 1 && r.kills == 0 && r.rec.g == 1 && r.rec.bs > 0, r);
 // records in the card, picking a ship
 await H(`h.set({quiet:true, lives:1, inv:0, shield:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(1300); await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p); const rec = await H('return g.rec');
 ok('the card shows the records and the open ships', r && r.recs.split('|')[4] == '1' && r.recs.split('|')[5] == '2' && r.recs.split('|')[1] == '11' && /sky1/.test(r.sks) && /star0/.test(r.sks), r && [r.recs, r.sks]);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-sk=plain]').click()); await p.waitForTimeout(200); r = await H('return g'); ok('a ship picked in the card is put on and kept', r.look == 'plain' && r.rec.sk == 'plain' && r.rec.bs == rec.bs, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // files that cannot be read
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); const rec1 = await p.evaluate(() => localStorage.getItem('wl-space-rec')); await p.evaluate(() => localStorage.setItem('wl-space-rec', '{broken'));
 await open(p, app); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await H(`h.set({quiet:true, x:240}); h.norocks(); h.put([['bloop', 240, 300], ['shell', 60, 80]]); return 1`); await p.keyboard.down(' '); await p.waitForTimeout(600); await p.keyboard.up(' '); r = await H('return g');
 ok('an unreadable record file: the game still plays and the file is not overwritten', r.recBad && r.kills == 1 && (await p.evaluate(() => localStorage.getItem('wl-space-rec'))) == '{broken', r);
 await H('h.set({lives:1, inv:0, shield:0}); h.shot(g.ship.x, g.ship.y - 30); return 1'); await p.waitForTimeout(500);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('still not overwritten after closing', (await p.evaluate(() => localStorage.getItem('wl-space-rec'))) == '{broken');
 await p.evaluate(s => localStorage.setItem('wl-space-rec', s), rec1);
 for (const [name, bad] of [['a text', '"oops"'], ['no ships', '{"v3":1,"wave":2,"score":50,"lives":0}'], ['a score that is not a number', '{"v3":1,"wave":2,"score":"x","lives":3}']]) {
   await p.evaluate(`(()=>{ const a = ${app}; a.P.saves = a.P.saves || {}; a.P.saves.space = JSON.parse(${JSON.stringify(bad)}); })()`);
   await open(p, app); await resume(p); await p.waitForTimeout(400); r = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
   ok('a saved run that cannot be read ('+name+'): the start screen comes, the save is left as it was', r.state == 'menu' && !r.saved && r.bad && (await snapOf()) == bad, [r.state, r.saved, r.bad, await snapOf()]); }
 // an old save (before 40b: no kills / lost / bossK)
 await p.evaluate(`(()=>{ const a = ${app}; a.P.saves.space = {v3:1, wave:4, score:4321, lives:3, wing:true}; })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(400); r = await H('return g'); ok('an old save waits on the saved screen', r.state == 'menu' && r.saved && !r.bad, r);
 await p.keyboard.press('r'); await p.waitForTimeout(400); r = await H('return g'); ok('R continues it: wave 5 with its mini-boss, 4,321 points, 3 ships, the wing mate', r.state == 'play' && r.wave == 5 && r.score == 4321 && r.lives == 3 && r.wing && r.boss && r.kills == 0, r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e) && !/saved run that cannot be read/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.isTouch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, fits', r && r.l >= -1 && r.r <= r.iw + 1 && /Hold a finger/.test(r.txt) && r.sh <= r.ch + 1, r && [r.sh, r.ch, r.l, r.r, r.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.evaluate(() => document.querySelector('[data-gp=sr-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap starts the game, the banner says finger, the ship does not fly off', r.state == 'play' && !r.touching && /finger/.test(r.banS + ' ' + r.ban) && Math.abs(r.ship.x - 240) < 2, r);
 await q.waitForTimeout(600); if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
