// Games Polish, lap 1: Trail Runner (40h). Drawn trail, How to play card, keys and fingers, feel, signposts and sky, records, coats, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
// 44r (lap 3): the card has three tabs and six coats (Creek Dash, the River coat); those expectations were updated here.
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.runner(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('runner')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tr-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tr-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=tr-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), pics:c.querySelectorAll('[data-pic]').length}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });   // the What's New card must not cover the game
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tr-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-runner-rec'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['runner'])`);
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('runner'"), src.indexOf('\n}});\n', src.indexOf("A.register('runner'")));
 ok('no emoji or symbol characters in the Trail Runner code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, the Rust coat', r.st == 'ready' && !r.skip && !r.rec.g && r.coat == 'rust' && !r.recBad && !r.pend && !r.bad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await W(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, pictures, records, coats, no emoji', r && /How to play/.test(r.txt) && /Space, W or the up arrow/.test(r.txt) && /double jump/.test(r.txt) && /Hold the down arrow or S/.test(r.txt) && /20 for an acorn/.test(r.txt) && /Hanging log: duck/.test(r.txt) && r.pics == 6 && r.recs == '0|0 m|0|0|0|0' && r.sks == 'rust1,moss0,dusk0,gold0,frost0,river0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && {sh:r.sh, ch:r.ch});
 ok('opening the card did not start a run', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await W(150);
 ok('a locked coat cannot be picked', (await H('return g.coat')) == 'rust' && !(await H('return g.rec.sk')));
 await p.evaluate(() => document.activeElement && document.activeElement.blur());   /* 42r: Space on a focused button of the card presses it; with nothing focused it closes the card */
 await p.keyboard.press(' '); await W(250);
 ok('Space under the card: the card closes, no run starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await W(150); await p.keyboard.press('Escape'); await W(300);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(() => !!document.querySelector('[data-gp=tr-wrap]'))) && (await H('return g.st')) == 'ready');
 // start and the keys
 await p.keyboard.press(' '); await W(120); await H('h.set({clear:1}); return 1'); r = await H('return g');
 ok('Space starts the run and is not a jump', r.st == 'play' && r.p.jumps == 0 && r.p.y == 270 && r.lives >= 1, r);
 await p.keyboard.down(' '); await W(60); r = await H('return g'); const j1 = r.p.jumps, y1 = r.p.y;
 await p.keyboard.down(' '); await p.keyboard.down(' '); await W(60); r = await H('return g');
 ok('a held Space is one jump, not a double jump', j1 == 1 && y1 < 270 && r.p.jumps == 1, {j1, y1, r:r.p});
 await W(900); r = await H('return g');
 ok('still held when you land: you hop again', r.p.jumps == 1 && r.p.y < 270 && r.kJump, r.p);
 await p.keyboard.up(' '); await W(900); r = await H('return g'); ok('let go: back on the ground', r.p.y == 270 && r.p.jumps == 0 && !r.kJump, r.p);
 await p.keyboard.press('W'); await W(50); await p.keyboard.press('ArrowUp'); await W(50); r = await H('return g');
 ok('capital W jumps (Caps Lock), a second press in the air is the double jump', r.p.jumps == 2 && r.p.y < 270, r.p);
 await W(1100); await p.keyboard.down('S'); await W(80); r = await H('return g'); const d1 = r.duck; await p.keyboard.up('S'); await W(80); r = await H('return g');
 ok('capital S ducks, letting go stands up', d1 && !r.duck, {d1, d:r.duck});
 await p.keyboard.down('ArrowDown'); await W(80); const d2 = (await H('return g.duck')); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await W(80); r = await H('return g');
 ok('the window losing focus lets go of the duck', d2 && !r.duck && !r.kDuck, {d2, r:r.duck}); await p.keyboard.up('ArrowDown');
 ok('42r: the window losing focus also pauses the run', r.paused === true, r.paused); await W(400); await p.keyboard.press(' '); await W(750);   /* go on: the press is not a jump, then 0.6 s of READY */
 ok('42r: Space goes on after the pause', (await H('return !g.paused && g.readyT <= 0 && g.st == "play"')));
 // acorn, hit, duck under a hanging log
 const s0 = (await H('return g')).acorns; await H('h.set({item:{x:104, y:248}}); return 1'); await W(120); r = await H('return g');
 ok('an acorn: +1, a "+20" pops up, sparks fly', r.acorns == s0 + 1 && r.pops.includes('+20') && r.parts > 0 && r.score == r.m + r.acorns*20, r);
 await H('h.set({lives:2, inv:0, ob:{x:112}}); return 1'); await W(150); r = await H('return g');
 ok('a log costs one heart: OUCH, a shake, a blink of safety', r.lives == 1 && r.pops.includes('OUCH!') && r.shT > 0 && r.p.inv > 1 && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.set({inv:0, duck:true, ob:{k:"branch", x:150, y:242, w:60, h:18}}); return 1'); for (let i = 0; i < 30; i++) { await W(150); r = await H('return g'); if (!r.nobs) break; }   /* a slow machine runs the game slower than the clock */
 ok('ducking under a hanging log is safe (the old hitbox)', r.lives == 1 && r.nobs == 0 && r.duck, r);
 await H('h.set({duck:false, inv:0, ob:{k:"bird", x:330, y:242, w:30, h:18}, item:{x:420, y:200}}); h.set({ob:{k:"rock", x:470, y:270, w:32, h:58}}); h.set({ob:{k:"branch", x:230, y:242, w:60, h:18}}); h.set({ob:{k:"rock", x:400, y:270, w:30, h:38}}); return 1'); await W(40);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.set({clear:1, inv:3}); return 1');
 // signposts, the sky, top speed
 await H('h.set({dist:9985, inv:3}); return 1'); await W(400); r = await H('return g');
 ok('the 1,000 m signpost: a banner, the next mark is 1,500', (r.ban == '1,000 m' || r.banQ.includes('1,000 m')) && r.nextMark == 1500 && r.m >= 1000, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H('h.set({dist:14950}); return 1'); await W(600); r = await H('return g');
 ok('at 1,500 m the sky turns to sunset and says so', r.stage == 1 && (r.ban == 'SUNSET' || r.banQ.includes('SUNSET')), r);
 await W(2200); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.set({dist:30100}); return 1'); await W(2400); r = await H('return g'); ok('3,000 m is the night run', r.stage == 2, r.stage);
 await H('h.set({ob:{x:420}, item:{x:300, y:200}}); return 1'); await W(30); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.set({clear:1, speed:h.max - 1}); return 1'); await W(500); r = await H('return g');
 ok('reaching the top speed says TOP SPEED once', r.ban == 'TOP SPEED' || r.banQ.includes('TOP SPEED'), r);
 // Animations off: no shake, no sparks
 await p.evaluate(() => { window.Arcade.__lf = window.Arcade.lowFx; window.Arcade.lowFx = true; }); await W(700); await H('h.set({lives:3, inv:0, ob:{x:112}}); return 1'); await W(150); r = await H('return g');
 ok('Animations off: the hit still counts, nothing shakes or sparks', r.lives == 2 && r.shT == 0 && r.parts == 0, r); await p.evaluate(() => { window.Arcade.lowFx = window.Arcade.__lf; });
 // save, reload, loaded-and-closed, continue
 await H('h.set({clear:1, inv:0}); return 1'); await W(200); const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await W(800);
 const snap = await saved(p); console.log('   saved snapshot:', String(snap).slice(0, 160));
 ok('the snapshot has exactly its old fields', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'acorns,dist,items,lives,nextAt,obs,p,score,speed,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500);
 await p.reload(); await W(5500); await quiet(p); await open(p, app); await resume(p); await W(1200); await quiet(p); B = await box(p);
 r = await H('return g'); ok('after a reload the run comes back and waits (score, metres, hearts, acorns)', r.st == 'ready' && r.skip && r.pend && Math.abs(r.dist - mid.dist) < 400 && r.lives == mid.lives && r.acorns == mid.acorns && r.stage == 2, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await W(800); const snap2 = await saved(p);
 ok('loaded and closed again without playing: it is still saved, unchanged', snap2 && snap2 == snap, {snap2:snap2 && snap2.slice(0, 80)});
 await open(p, app); await resume(p); await W(900); await quiet(p); B = await box(p);
 await p.mouse.click(...at(B, 280, 120)); await W(150); r = await H('return g');
 ok('one click continues the run and is not a jump', r.st == 'play' && !r.pend && r.dist >= mid.dist - 400 && r.p.jumps == 0 && r.acorns == mid.acorns, r);
 // the end of a run
 await H('h.set({clear:1}); return 1'); await W(100); await p.keyboard.down(' '); await W(40); await H('h.set({td:4990, lives:1, inv:0, ob:{x:112, h:220}}); return 1'); await W(260); r = await H('return g'); const endScore = r.score;
 ok('the last heart ends the run with a 0.7 s wait', r.st == 'over' && r.overT > 0 && r.lives == 0, r);
 await p.keyboard.down(' '); for (let i = 0; i < 30; i++) { await W(150); if (!(await H('return g.overT'))) break; } await p.keyboard.down(' '); await W(100); r = await H('return g');
 ok('the Space still held from the jump does not start the next run', r.st == 'over' && r.overT == 0, r);
 ok('records: one run, the best score, the metres; Moss is earned and put on', r.rec.g == 1 && r.rec.bs == endScore && r.rec.bd == r.m && r.rec.td == 4990 + r.m && r.rec.ac == r.acorns && r.newCoat == 'Moss' && r.coat == 'moss' && !r.newBest, r);
 { const o = JSON.parse(await lsRec(p)); ok('the records are in wl-runner-rec', o.g == 1 && o.sk == 'moss' && o.bs == endScore, o); }
 ok('a finished run leaves nothing saved', (await saved(p)) == null, await saved(p));
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.up(' '); r = await H('return g'); await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await W(250); r = await card(p);
 ok('the card from the end screen shows the records and the open coat, and still fits', r && r.sks == 'rust1,moss1,dusk0,gold0,frost0,river0' && /^[\d,]+\|[\d,]+ m\|\d+\|\d+\|[\d,]+\|1$/.test(r.recs) && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await W(300); await p.click('[data-sk=rust]', {force:true}); await W(150); ok('an open coat can be picked', (await H('return g.coat')) == 'rust' && JSON.parse(await lsRec(p)).sk == 'rust');
 await p.keyboard.press('Enter'); await W(150); await p.keyboard.press('Enter'); await W(150); r = await H('return g');
 ok('Enter closes the card, a fresh Enter starts a new run at zero', r.st == 'play' && r.dist < 200 && r.acorns == 0 && r.stage == 0, r);
 // an unreadable record file is never written over
 await p.evaluate(app+'.closeAll()'); await W(600); await p.evaluate(() => localStorage.setItem('wl-runner-rec', '{{nope'));
 await open(p, app); await resume(p); await W(700); r = await H('return g');
 if (r.st != 'play') { await p.keyboard.press(' '); await W(150); }
 await H('h.set({clear:1}); return 1'); await W(60); await H('h.set({lives:1, inv:0, ob:{x:112}}); return 1'); await W(300); r = await H('return g');
 ok('an unreadable record file: the game runs and the file is left alone', r.recBad && r.st == 'over' && (await lsRec(p)) == '{{nope', r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an OLD snapshot (no nextAt) and a phone
 const old = {v:1, p:{y:270, vy:0, jumps:0, inv:0}, obs:[{x:900, y:270, w:34, h:26, k:'log'}], items:[], speed:300, dist:8000, score:840, acorns:2, lives:2};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{runner:old}}}); const q = M.p, HM = mk(q);
 await quiet(q); await open(q, M.app); await resume(q); await q.waitForTimeout(800); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads', r.st == 'ready' && r.skip && r.score == 840 && r.acorns == 2 && r.lives == 2 && r.dist == 8000 && r.nextMark == 1000, r);
 ok('phone: the game fits the screen', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of taps', r && r.l >= -1 && r.r <= r.iw + 1 && /Tap the sky to jump/.test(r.txt) && /Hold the bottom of the screen/.test(r.txt) && !/up arrow/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.waitForTimeout(300); await q.tap('[data-gp=tr-ok]'); await q.waitForTimeout(250); ok('phone: Got it closes the card by tap', !(await hasCard(q)));
 await q.touchscreen.tap(...at(B, 260, 120)); await q.waitForTimeout(200); r = await HM('return g');
 ok('phone: one tap continues the saved run and is not a jump', r.st == 'play' && r.acorns == 2 && r.p.jumps == 0 && r.dist >= 8000, r);
 await HM('h.set({clear:1, inv:0}); return 1');
 const fire = (type, id, x, y) => q.evaluate(([type, id, x, y]) => { const c = document.querySelector('[data-gp=tr-wrap] canvas'); c.dispatchEvent(new PointerEvent(type, {pointerId:id, clientX:x, clientY:y, pointerType:'touch', bubbles:true, isPrimary:id == 21})); }, [type, id, x, y]);
 await fire('pointerdown', 21, ...at(B, 200, 290)); await q.waitForTimeout(120); r = await HM('return g');
 ok('phone: a finger held low ducks', r.duck && r.fingers == 'd' && r.p.jumps == 0, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await fire('pointerup', 21, ...at(B, 200, 290)); await q.waitForTimeout(80);
 await fire('pointerdown', 22, ...at(B, 400, 100)); await q.waitForTimeout(60); await fire('pointerdown', 21, ...at(B, 200, 290)); await q.waitForTimeout(60); await fire('pointerup', 22, ...at(B, 400, 100)); await q.waitForTimeout(60); r = await HM('return g');
 ok('phone: a tap high jumps; lifting that thumb does not let go of the duck held by the other', r.p.jumps == 1 && r.duck && r.fingers == 'd', r);
 await fire('pointerup', 21, ...at(B, 200, 290)); await q.waitForTimeout(60); r = await HM('return g'); ok('phone: no finger, no duck', !r.duck && r.fingers == '', r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 // a save that cannot be read is left as it was
 const bad = {v:1, p:null, dist:5, score:12};
 const Z = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{runner:bad}}}); const z = Z.p, HZ = mk(z);
 await quiet(z); await open(z, Z.app); await resume(z); await z.waitForTimeout(800); r = await HZ('return g');
 ok('a saved run that cannot be read is refused, the game opens on its start screen', r.st == 'ready' && !r.skip && r.bad && r.dist == 0, r);
 await z.evaluate(Z.app+'.closeAll()'); await z.waitForTimeout(800); const s3 = await z.evaluate(`JSON.stringify((${Z.app}.P.saves||{})['runner'])`);
 ok('and it is still in the save, untouched', s3 == JSON.stringify(bad), s3);
 ok('no page errors with the broken save', !Z.errs.filter(e => !/Failed to load resource/.test(e)).length, Z.errs.slice(0, 4));
 await Z.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
