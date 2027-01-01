// Games Polish, lap 5: Star Ranger. Lady Glimmer (a lantern jellyfish, boss 7, 14, 21 ... of a Boss Rush: lanes of light that are shown first; record `jk`),
// the Glow Wing ship for beating her, Leave this rush on a paused rush (asks twice), a ring of sparks for a medal, banners that are no longer dropped.
// Bosses 1 to 6 of a rush are who they were, an old record file loads unchanged, nothing is paid, and a reload keeps it all.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.space, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('space')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sr-card]'); if (!c) return null; const k = c.querySelector('div'), r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sr-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length;
   const gl = c.querySelector('[data-sk=glow]'), go = c.querySelector('[data-gp=sr-rgo]'), bs = c.querySelector('[data-gp=sr-boss]'), jr = c.querySelector('[data-jrec]'), rr = c.querySelector('[data-gp=sr-rrec]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), glow:gl ? gl.dataset.open + ':' + gl.textContent : null, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(''), go:go ? (go.disabled ? 'off:' : 'on:') + go.textContent : null, bossPics:bs ? bs.querySelectorAll('canvas').length : 0, bossW:bs ? [...bs.children].reduce((n, e) => n + e.getBoundingClientRect().width, 0) : 0, jrec:jr ? jr.textContent : null, cells:rr ? rr.children.length : 0, jelly:!!c.querySelector('[data-gp=sr-jelly]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sr-card]'));
 const recRaw = q => q.evaluate(() => localStorage.getItem('wl-space-rec'));
 const jump = async (q, w) => { await q.evaluate(w => window.Arcade._space.jump(w), w); return mk(q)('return g'); };
 let r, B, c2;
 ok('the game file is plain ASCII', !/[^\x00-\x7F]/.test(fs.readFileSync(__dirname + '/../games-space.js', 'utf8')));
 // ---- an old record file ----
 const OLD = JSON.stringify({bs:9000, bw:7, bn:40, n:300, bk:2, wc:9, g:5, rb:3, rg:4, pk:1, sk:'ember'});
 await p.evaluate(s => localStorage.setItem('wl-space-rec', s), OLD);
 await open(p, app); B = await box(p); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten; the older ships are as they were, the Glow Wing is shut', (await recRaw(p)) === OLD && r.state == 'menu' && r.look == 'ember' && r.sks == 'plain1,sky1,ember1,star0,comet0,claw1' && r.glow === false, [await recRaw(p), r.look, r.sks, r.glow]);
 // ---- the Boss Rush page of the card ----
 await H('h.help(1); return 1'); await p.waitForTimeout(300); c2 = await card(p);
 ok('the Boss Rush page: four drawn bosses in one row, her lines, four record cells, it fits and nothing sticks out', c2 && c2.tabs == '0,1,0' && c2.bossPics == 4 && c2.jelly && /Lady Glimmer, a lantern jellyfish, is boss 7/.test(c2.txt) && c2.cells == 4 && c2.jrec == '0' && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, c2 && [c2.tabs, c2.bossPics, c2.cells, c2.jrec, c2.sh, c2.ch, c2.wide, c2.bossW]);
 ok('two rush ships: the Comet Tail and the shut Glow Wing that says how', c2.sks == 'comet0glow0' && c2.glow == '0:Beat Lady Glimmer', [c2.sks, c2.glow]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-sk=glow]', {force:true}); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut Glow Wing does nothing', r.look == 'ember' && (await recRaw(p)) === OLD, r.look);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab skips the shut ships (three tabs, then Play Boss Rush)', r.foc == 'sr-rgo', r.foc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'space');
 const tk0 = await p.evaluate(app+'.P.tickets');
 // ---- a rush: who comes when ----
 await H('return h.swap("r")'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(700); r = await H('h.set({quiet:true, inv:99}); return h.gp()');
 ok('a rush started with the Saucer Chief', r.mode == 'r' && r.state == 'play' && r.rN == 1 && r.boss.kind == 'mini', [r.mode, r.state, r.boss]);
 const who = []; for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 14, 21]) { await H('h.set({rN:'+(n-1)+'}); return 1'); r = await jump(p, 1); who.push(n + r.boss.kind + r.boss.max); }
 ok('bosses 1 to 6 are who they were with the old hits; 7, 14 and 21 are Lady Glimmer (410 hits as boss 7); 8 and 9 are the old ones', who.join() == '1mini120,2big480,3crab305,4mini270,5big840,6crab500,7jelly410,8big1200,9crab695,14jelly760,21jelly1110', who);
 // ---- the banner queue ----
 await H('h.set({rN:0}); return 1'); r = await jump(p, 1); await p.waitForFunction(() => { const g = window.Arcade._dbg.space.gp(); return !g.ban && !g.banQ.length; }, null, {timeout:30000}).catch(() => {}); await H('h.set({quiet:true, inv:99}); ["ONE","TWO","THREE","FOUR","FIVE","THREE","ONE"].forEach(x => h.say(x)); return 1'); r = await H('return g');
 ok('five banners at once: one shows, four wait, a double is not queued twice', r.ban == 'ONE' && r.banQ.join() == 'TWO,THREE,FOUR,FIVE', [r.ban, r.banQ]);
 { const seen = new Set(); for (let i = 0; i < 40; i++) { seen.add(await H('return g.ban')); await p.waitForTimeout(200); } ok('all five are shown, none is dropped', ['ONE','TWO','THREE','FOUR','FIVE'].every(x => seen.has(x)), [...seen]); }
 // ---- Lady Glimmer ----
 await H('h.set({rN:6}); return 1'); r = await jump(p, 1); await H('h.set({quiet:true, inv:0, shield:0, wing:0, x:280, lives:3}); return 1'); r = await H('return g');
 ok('boss 7: Lady Glimmer, no escort, fresh rocks, her banner, no beams yet', r.boss.kind == 'jelly' && r.aliens.length == 0 && r.rocks > 100 && /BOSS 7: LADY GLIMMER/.test(r.ban + r.banQ.join()) && r.boss.beams.length == 0, [r.boss, r.ban, r.banQ]);
 { let good = true, why = null; for (let i = 0; i < 30; i++) { const x = 10 + i*16; const bm = await H('h.set({x:'+x+', bossHp:'+(i % 2 ? 100 : 400)+'}); h.beam(); const q = h.gp().boss.beams.map(m => m[0]).sort((a, b) => a - b); return q'); const lane = 40 + Math.max(0, Math.min(5, Math.floor(x/80)))*80;
     const adj = bm.some((v, j) => j && v - bm[j-1] < 160); if (!bm.includes(lane) || adj || bm.length < 2 || bm.length > 3 || (i % 2 == 0 && bm.length != 2)) { good = false; why = [x, bm, lane]; } }
   ok('30 casts: the lane the ship is in is always lit, 2 lanes (up to 3 under half her hits), never two next to each other', good, why); }
 await H('h.set({x:280, bossHp:410, inv:0, lives:3, shield:0}); h.beam([3]); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('the lane warns first: after half a second nothing was hit', r.lives == 3 && r.boss.beams.length == 1 && r.boss.beams[0][1] > 0 && r.boss.beams[0][0] == 280, [r.lives, r.boss.beams]);
 if (shot) { await H('h.set({hold:true}); return 1'); await p.waitForTimeout(120); await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)}); await H('h.set({hold:false}); return 1'); }
 await p.waitForTimeout(900); r = await H('return g'); ok('then the light falls: a ship left in the lane is lost (3 to 2)', r.lives == 2 && r.state == 'play', [r.lives, r.boss.beams]);
 await p.waitForTimeout(1200); r = await H('return g'); ok('the beam ends after 0.9 s and costs one ship only', r.boss.beams.length == 0 && r.lives == 2, [r.lives, r.boss.beams]);
 await H('h.set({x:240, inv:0}); h.beam([3, 1]); return 1'); await p.waitForTimeout(1500); if (shot) { await H('h.set({hold:true}); return 1'); await p.waitForTimeout(120); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); await H('h.set({hold:false}); return 1'); }
 await p.waitForTimeout(900); r = await H('return g'); ok('a ship between two lit lanes (x 240, lanes at 120 and 280) is safe', r.lives == 2 && r.boss.beams.length == 0, [r.lives, r.boss.beams]);
 await H('h.set({x:280, inv:0, shield:1}); h.beam([3]); return 1'); await p.waitForTimeout(2300); r = await H('return g'); ok('a shield takes the light instead of a ship', r.lives == 2 && r.shield == 0, [r.lives, r.shield]);
 await H('h.set({x:250, inv:0, wing:1}); h.beam([4]); return 1'); await p.waitForTimeout(2300); r = await H('return g'); ok('ship at 250 with its wing mate at 280, lane at 360: both safe', r.lives == 2 && r.wing === true, [r.lives, r.wing, r.wOff]);
 await H('h.set({x:300, inv:0, wing:1}); h.beam([4]); return 1'); await p.waitForTimeout(2300); r = await H('return g'); ok('a wing mate inside the lane (ship at 300, mate at 330, lane at 360) is lost, the ship is not', r.lives == 2 && r.wing === false, [r.lives, r.wing, r.wOff]);
 // the pause holds the light
 await H('h.set({x:240, inv:99}); h.beam([0]); return 1'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(300); const w1 = (await H('return g')).boss.beams[0][1]; await p.waitForTimeout(1500); r = await H('return g');
 ok('a pause holds the warning where it was', r.paused && r.boss.beams.length == 1 && r.boss.beams[0][1] == w1 && w1 > 0, [w1, r.boss.beams]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(2800);
 // shots count double while the lantern is lit
 await H('h.set({x:240, inv:99, bossHp:300, wing:0, pw:{double:0, spread:0, rapid:0}}); h.norocks(); return 1'); r = await H('return g'); const h0 = r.hits, hp0 = r.boss.hp;
 await p.keyboard.down(' '); await p.waitForTimeout(1500); await p.keyboard.up(' '); await p.waitForTimeout(700); r = await H('return g'); const dA = r.hits - h0, hpA = hp0 - r.boss.hp;
 ok('lantern dark: one hit takes one', dA >= 3 && hpA == dA, [dA, hpA]);
 await H('h.beam([0]); return 1'); const h1 = r.hits, hp1 = r.boss.hp; await p.keyboard.down(' '); await p.waitForTimeout(1200); await p.keyboard.up(' '); await p.waitForTimeout(500); r = await H('return g'); const dB = r.hits - h1, hpB = hp1 - r.boss.hp;
 ok('lantern lit: one hit takes two', dB >= 2 && hpB == dB*2 && r.boss.beams.length == 1, [dB, hpB, r.boss.beams]); await p.waitForTimeout(1500);
 // she fires by herself when the test lets her
 await H('h.set({quiet:false, inv:99, beamT:.2, x:240}); return 1'); await p.waitForTimeout(700); r = await H('return g'); ok('by herself: she lights her lantern (the ship lane is lit)', r.boss.beams.length >= 2 && r.boss.beams.some(m => m[0] == 280), r.boss.beams);
 await p.waitForTimeout(2600); r = await H('h.set({quiet:true}); return h.gp()');
 // down
 await H('h.set({x:Math.round(g.boss.x), inv:99, bossHp:1}); h.norocks(); return 1'); await p.keyboard.down(' '); await p.waitForFunction(() => window.Arcade._dbg.space.gp().rec.jk == 1, null, {timeout:6000}).catch(() => {}); await p.keyboard.up(' '); const mid = await H('return g'); await p.waitForTimeout(1600); r = await H('h.set({quiet:true, inv:99}); return h.gp()');
 ok('Lady Glimmer down: counted (jk 1), the Glow Wing is put on with a banner, no points, boss 8 is the Hive Mother', r.rec.jk == 1 && r.rec.sk == 'glow' && r.look == 'glow' && r.newSk == 'Glow Wing' && /NEW SHIP: GLOW WING/.test(mid.ban + mid.banQ.join()) && /LADY GLIMMER DEFEATED!/.test(mid.ban + mid.banQ.join()) && r.score == 0 && r.rN == 8 && r.boss && r.boss.kind == 'big', [r.rec, r.look, mid.ban, mid.banQ, r.rN, r.boss]);
 ok('the record file gained `jk` only (the ship picked moved), nothing was paid', Object.keys(r.rec).sort().join() == Object.keys(JSON.parse(OLD)).concat('jk').sort().join() && r.rec.rb == 3 && r.rec.bs == 9000 && (await p.evaluate(app+'.P.tickets')) == tk0, [r.rec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // ---- Leave this rush ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g'); ok('Enter pauses the rush', r.paused && r.mode == 'r');
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('l'); await p.waitForTimeout(200); r = await H('return g'); ok('L asks first: still paused, the rush is still on', r.paused && r.state == 'play' && r.sureT > 0 && r.rec.rg == 4, [r.paused, r.state, r.sureT]);
 await p.waitForTimeout(3200); r = await H('return g'); ok('after three seconds the question is gone', r.paused && !(r.sureT > 0));
 await p.mouse.click(...at(B, r.LB.x + r.LB.w/2, r.LB.y + r.LB.h/2)); await p.waitForTimeout(200); r = await H('return g'); ok('the Leave this rush button asks first too', r.paused && r.sureT > 0 && r.state == 'play', [r.paused, r.sureT]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('l'); await p.waitForTimeout(300); r = await H('return g');
 ok('pressed again: the rush ends and is counted, the best rush is not lowered (1 boss now, 3 before), no save', r.state == 'over' && !r.paused && r.left && r.rec.rg == 5 && r.rec.rb == 3 && r.rDown == 1 && (await p.evaluate(`JSON.stringify((${app}.P.saves||{})['space'] || null)`)) == 'null', [r.state, r.left, r.rec]);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(600); await p.keyboard.press(' '); await p.waitForTimeout(600); r = await H('return g'); ok('Space rushes again', r.state == 'play' && r.mode == 'r' && r.rN == 1 && !r.left, [r.state, r.rN]);
 await H(`h.set({quiet:true, lives:1, inv:0, shield:0, wing:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(1700); r = await H('return g'); ok('a rush lost the old way says RUSH OVER (not left)', r.state == 'over' && !r.left && r.rec.rg == 6, [r.state, r.left, r.rec.rg]);
 // ---- Star Ranger: no Leave button, the medal ring ----
 await H('return h.swap("c")'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(800); r = await H('h.set({quiet:true, inv:99}); return h.gp()'); ok('Star Ranger starts on wave 1 with the Glow Wing', r.mode == 'c' && r.state == 'play' && r.wave == 1 && r.look == 'glow', [r.mode, r.wave, r.look]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.keyboard.press('l'); await p.waitForTimeout(200); r = await H('return g'); ok('in Star Ranger L only asks in a pause (lap 6: End this game; it did nothing before)', r.paused && r.sureT > 0 && r.state == 'play');
 await p.mouse.click(...at(B, 240, 560)); await p.waitForTimeout(150); r = await H('return g'); ok('and a click anywhere else flies on, as before', !r.paused && r.readyT > .3 && r.state == 'play', [r.paused, r.readyT]); await p.waitForTimeout(800);
 r = await jump(p, 8); ok('wave 8: no medal, no ring', r.rings == 0 && r.newMed == 0, [r.rings, r.newMed]);
 r = await jump(p, 11); ok('wave 11: GOLD MEDAL with a ring of sparks round the ship', r.newMed == 3 && r.rings == 1 && r.parts >= 18, [r.newMed, r.rings, r.parts]);
 if (shot) { await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 await p.waitForTimeout(900); ok('the ring is gone after half a second', (await H('return g.rings')) == 0);
 await p.evaluate(() => { window.__lf = window.Arcade.lowFx; window.Arcade.lowFx = true; }); r = await H('return h.flourish(3)'); ok('Animations off: no ring and no sparks', r === false && (await H('return g.rings')) == 0); await p.evaluate(() => { window.Arcade.lowFx = window.__lf; });
 // ---- the save and a reload ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); let snap = JSON.parse(await p.evaluate(`JSON.stringify((${app}.P.saves||{})['space'] || null)`));
 ok('a run is saved with the old fields only', snap && snap.v3 == 1 && snap.wave == 10 && Object.keys(snap).sort().join() == 'bossK,hits,kills,lives,lost,score,shots,v3,wave,wing', snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload: the saved run waits, the count and the Glow Wing are kept', r.state == 'menu' && r.saved && r.rec.jk == 1 && r.look == 'glow' && r.glow === true && r.rec.rb == 3 && r.rec.bw == 11, [r.state, r.saved, r.rec, r.look]);
 await H('h.help(1); return 1'); await p.waitForTimeout(300); c2 = await card(p);
 ok('the card: Lady Glimmer beaten 1, the Glow Wing open and named, the page still fits', c2 && c2.jrec == '1' && c2.glow == '1:Glow Wing' && c2.sh <= c2.ch + 1 && !c2.wide, c2 && [c2.jrec, c2.glow, c2.sh, c2.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); await p.click('[data-sk=ember]'); await p.waitForTimeout(200); await p.click('[data-tab="1"]'); await p.waitForTimeout(200); await p.click('[data-sk=glow]'); await p.waitForTimeout(200); r = await H('return g');
 ok('an older ship can be picked back, and the Glow Wing again', r.look == 'glow' && r.helpPage == 1, [r.look, r.helpPage]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('r'); await p.waitForTimeout(600); r = await H('return g'); ok('the saved run goes on at wave 11', r.state == 'play' && r.wave == 11, [r.state, r.wave]);
 ok('no page errors on the computer', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone, a new player: no record file, the Glow Wing shut', (await recRaw(q)) === null && r.glow === false, [await recRaw(q), r.glow]);
 await HM('h.help(1); return 1'); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the Boss Rush page sits inside the screen and fits, four bosses, two ships', c2 && c2.bossPics == 4 && c2.sks == 'comet0glow0' && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.sh <= c2.ch + 1 && !c2.wide, c2 && [c2.bossPics, c2.sks, c2.sh, c2.ch, c2.l, c2.r, c2.iw, c2.wide]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(300);
 await HM('h.set({rec:{g:3}}); return 1'); await HM('return h.swap("r")'); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(700); r = await HM('h.set({quiet:true, inv:99}); return h.gp()');
 ok('phone: a rush started', r.mode == 'r' && r.state == 'play' && r.rN == 1, [r.mode, r.state]);
 await HM('h.set({rN:6}); return 1'); r = await jump(q, 1); await HM('h.set({quiet:true, inv:99, x:200}); h.beam([2, 4]); return 1'); await q.waitForTimeout(1500); await HM('h.set({hold:true}); return 1'); await q.waitForTimeout(150); if (shot) await q.screenshot({path:shot.replace('.png','-12.png')}); await HM('h.set({hold:false}); return 1'); await q.waitForTimeout(1200);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the round button pauses', r.paused);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.touchscreen.tap(...at(B, r.LB.x + r.LB.w/2, r.LB.y + r.LB.h/2)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on Leave this rush asks first', r.paused && r.sureT > 0 && r.state == 'play', [r.paused, r.sureT]);
 await q.touchscreen.tap(...at(B, r.LB.x + r.LB.w/2, r.LB.y + r.LB.h/2)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a second tap leaves; the rush is counted', r.state == 'over' && r.left && r.rec.rg == 1 && !r.paused, [r.state, r.left, r.rec]);
 await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(800); r = await HM('return g'); ok('phone: after a reload the count is kept', r.rec.rg == 1 && r.rec.g == 3, r.rec);
 // an unreadable record file is left alone
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500); await q.evaluate(() => localStorage.setItem('wl-space-rec', '{not a record'));
 await open(q, M.app); await q.waitForTimeout(300); r = await HM('return g'); await HM('h.help(1); return 1'); await q.waitForTimeout(200); await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(200); await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500);
 ok('phone: a record file that cannot be read is left exactly as it was', r.recBad && r.glow === false && (await recRaw(q)) === '{not a record', [r.recBad, await recRaw(q)]);
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
