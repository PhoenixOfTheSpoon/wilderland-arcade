// Games Polish, lap 1: Flapper (39h). Drawn sky, logs and bird, finger flap, How to play card, hit feel, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.flappy, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('flappy')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fl-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fl-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=fl-card]'));
 // the block itself has no symbol characters or emoji
 const src = fs.readFileSync('games-action.js', 'utf8'), blk = src.slice(src.indexOf("A.register('flappy'"), src.indexOf("A.register('pong'"));
 ok('no emoji or symbol characters in the Flapper code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain bird', r.st == 'ready' && !r.rec.bs && r.skin == 'plain' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, birds, no emoji', r && /How to play/.test(r.txt) && /one wing beat/.test(r.txt) && /sunset after 15 logs/.test(r.txt) && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,blue0,red0,gold0,glow0,scarf0,crown0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a flight', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked bird cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no flight starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'flappy', r);
 // flying
 await H('h.float(1); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 r = await H('return g'); ok('Space starts the flight with one flap', r.st == 'play' && r.run[0] == 1 && r.rec.fl == 1, r);
 await H('h.help(); return 1'); ok('the card cannot open during a flight', !(await hasCard(p)));
 await H('h.float(0); h.set({y:240, vy:0}); return 1'); await p.waitForTimeout(80); await p.keyboard.press('W'); r = await H('return g'); ok('a capital W flaps (Caps Lock)', r.vy < -200 && r.run[0] == 2, r);
 await p.waitForTimeout(80); await H('h.set({y:240, vy:0}); return 1'); await p.keyboard.press('ArrowUp'); r = await H('return g'); ok('the up arrow flaps', r.vy < -200 && r.run[0] == 3, r);
 await p.waitForTimeout(80); await H('h.set({y:240, vy:0}); return 1'); await p.mouse.click(...at(B, 300, 300)); r = await H('return g'); ok('a click flaps once', r.vy < -150 && r.run[0] == 4, r);
 // a real pass through a gap: the old rule line scores it
 await H('h.float(1); h.set({pipes:[], t:0}); h.pipe(200, 150); return 1'); await p.waitForTimeout(1500); r = await H('return g');
 ok('flying through a gap: one point, a "+1" pop, counted on this device', r.score == 1 && r.rec.bs == 1 && r.rec.lg == 1 && r.pops.includes('+1') && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // 10 logs: banner and the Bluebird
 await H('h.set({score:9, pipes:[], t:0}); h.pipe(170, 200); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('the 10th log: a banner, the Bluebird is earned, put on and written to this device', r.score == 10 && r.skin == 'blue' && r.rec.sk == 'blue' && /10 LOGS/.test(r.ban + r.banQ.join()) && /NEW LOOK: BLUEBIRD/.test(r.ban + r.banQ.join()) && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-flappy-rec'))).bs == 10, r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // sunset and night
 await H('h.set({score:16, pipes:[], t:0}); h.pipe(300, 180); return 1'); await p.waitForTimeout(2300); r = await H('return g'); ok('after 15 logs the sky turns to sunset', r.duskT > .95 && r.nightT == 0 && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H('h.set({score:31, pipes:[], t:0}); h.pipe(300, 120); return 1'); await p.waitForTimeout(2300); r = await H('return g'); ok('after 30 logs the sky turns to night, and the Redbird (25 logs) is earned on the way', r.nightT > .95 && r.st == 'play' && r.skin == 'red' && r.rec.bs == 32, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // a shield save
 await H('h.float(0); h.set({shields:1, pipes:[], t:0, y:100, vy:0, score:11}); h.pipe(90, 250); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a bubble saves one crash: still flying, the save is counted and said', r.st == 'play' && r.shields == 0 && r.inv > 0 && r.run[1] == 1 && r.rec.sv == 1 && r.pops.some(t => /SHIELD! 0 left/.test(t)) && r.shT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // Animations off: no shake
 await p.evaluate(() => { window.Arcade.lowFx = true; });
 await H('h.set({shields:1, inv:0, pipes:[], t:0, y:100, vy:0}); h.pipe(90, 250); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('with Animations off a save does not shake the screen', r.shields == 0 && r.shT == 0 && r.st == 'play', r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save and reload in the middle
 await H('h.float(1); h.set({inv:0, pipes:[], t:0, score:12, shields:1}); h.pipe(400, 200); return 1'); await p.waitForTimeout(200);
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['flappy'])`); console.log('   saved snapshot:', String(snap).slice(0, 140));
 ok('the snapshot keeps its old fields (y, pipes, score, shields) and gains fl, sv', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'fl,pipes,score,shields,sv,y'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.flappy));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the flight comes back (score, bubble, logs), the records and the bird too', r.st == 'ready' && r.resumed && r.score == 12 && r.shields == 1 && r.pipes.length == mid.pipes.length && r.skin == 'red' && r.rec.bs == 32 && r.rec.sv == 2 && r.run[1] == 2, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await H('h.float(1); return 1'); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(200); ok('a click continues the saved flight', (await H('return g.st')) == 'play');
 // crash: the end screen guard, records
 await H('h.float(0); h.set({shields:0, inv:0, pipes:[], t:0, y:100, vy:0, score:27}); h.pipe(90, 250); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a crash without a bubble ends the flight: counted, shake, the end screen waits', r.st == 'dead' && r.rec.g == 1 && r.overT > 0 && r.shT > 0, r);
 await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(80); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'dead');
 await p.waitForTimeout(1200); r = await H('return g'); ok('the bird drops to the grass', r.y >= r.GROUND - 14, r.y);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.down(' '); for (let i = 0; i < 3; i++) await p.keyboard.down(' '); await p.keyboard.up(' '); await p.waitForTimeout(150);
 ok('a held Space goes back to the start screen once and does not start a flight', (await H('return g.st')) == 'ready' && (await H('return g.score')) == 0);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // pick a bird in the card
 await open(p, app); await resume(p); await p.waitForTimeout(500); await H('h.help(); return 1'); await p.waitForTimeout(450); r = await card(p);
 ok('the card shows the records and the earned birds', r && r.sks == 'plain1,blue1,red1,gold0,glow0,scarf0,crown0' && /^32,/.test(r.recs), r);
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('picking a bird puts it on and keeps it', (await H('return g.skin')) == 'plain' && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-flappy-rec'))).sk == 'plain' && (await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150);
 const rec1 = await p.evaluate(() => localStorage.getItem('wl-flappy-rec'));
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-flappy-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await H('h.float(1); return 1'); await p.keyboard.press(' '); await H('h.pipe(170, 200); return 1'); await p.waitForTimeout(900); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.score == 1 && (await p.evaluate(() => localStorage.getItem('wl-flappy-rec'))) == '{broken', {bad:r.recBad, score:r2.score});
 await p.evaluate(v => localStorage.setItem('wl-flappy-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an OLD snapshot (no fl, sv) and a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{flappy:{y:200, pipes:[{x:380, gy:150, p:0}], score:7, shields:0}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.resumed && r.score == 7 && r.pipes.length == 1 && r.run.join() == '0,0', r);
 ok('phone: the game fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of taps', r && r.l >= -1 && r.r <= r.iw + 1 && /Every tap is one wing beat/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.evaluate(() => document.querySelector('[data-gp=fl-ok]').click()); await q.waitForTimeout(200);
 await HM('h.float(1); return 1');
 await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: one tap continues with exactly one flap', r.st == 'play' && r.run[0] == 1, r);
 await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: each tap is exactly one flap', r.run[0] == 2, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
