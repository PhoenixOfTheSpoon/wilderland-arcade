// Games Polish, lap 1: Lumber Jump (39k). Drawn forest, tree and lumberjack, How to play card, chop feel, hard hats, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.lumber, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], Z = '[0,0,0,0,0,0,0,0,0]';
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('lumber')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=lj-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=lj-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=lj-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=lj-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-lumber-rec'));
 // the block itself has no symbol characters or emoji
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('lumber'"));
 ok('no emoji or symbol characters in the Lumber Jump code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain look', r.st == 'ready' && !r.resumed && !r.rec.bs && r.skin == 'plain' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, looks, no emoji', r && /How to play/.test(r.txt) && /switch sides in time/.test(r.txt) && /Hard Hat/.test(r.txt) && /sunset after 40 logs/.test(r.txt) && r.recs == '0,0,0,0' && r.sks == 'plain1,green0,hat0,gold0,fall0,night0,crown0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100); ok('an arrow key under the card does nothing', (await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'lumber', r);
 // chopping
 await H('h.hold(1); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 r = await H('return g'); ok('Space starts the game without a chop', r.st == 'play' && r.score == 0 && r.logs.length == 9 && r.logs.slice(0, 3).join() == '0,0,0', r);
 await H('h.help(); return 1'); ok('the card cannot open during a game', !(await hasCard(p)));
 await H(`h.set({logs:${Z}, time:.5}); return 1`);
 await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('the left arrow chops from the left: one log, the timer fills, chips fly, the tree slides down', r.score == 1 && r.side == -1 && r.rec.lg == 1 && r.rec.bs == 1 && r.time > .55 && r.parts >= 5 && r.dropT > 0 && r.flying == 1 && r.logs.length == 9, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.press('D'); r = await H('return g'); ok('a capital D chops from the right (Caps Lock)', r.score == 2 && r.side == 1, r);
 await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.press('a'); r = await H('return g'); ok('A chops from the left', r.score == 3 && r.side == -1, r);
 await H(`h.set({logs:${Z}}); return 1`); await p.mouse.click(...at(B, 330, 300)); r = await H('return g'); ok('a click on the right half chops from the right', r.score == 4 && r.side == 1, r);
 await p.mouse.click(...at(B, 60, 300)); r = await H('return g'); ok('a click on the left half chops from the left', r.score == 5 && r.side == -1, r);
 await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.down('ArrowRight'); for (let i = 0; i < 4; i++) await p.keyboard.down('ArrowRight'); await p.keyboard.up('ArrowRight'); r = await H('return g');
 ok('a held key is one chop', r.score == 6, r.score);
 // hard hat: a branch comes down on your side
 await H('h.set({logs:[0,1,0,-1,0,1,0,0,-1], hats:2, side:1, time:.2}); return 1'); await p.waitForTimeout(120);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('ArrowRight'); r = await H('return g');
 ok('a hard hat saves one bonk: still chopping, the save is counted and said, the old rule lines ran (branch gone, timer at least .4)', r.st == 'play' && r.hats == 1 && r.score == 7 && r.logs[0] == 0 && r.time >= .4 && r.run[0] == 1 && r.rec.sv == 1 && r.pops.some(t => /HARD HAT! 1 left/.test(t)) && r.shT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // milestones and looks
 await H(`h.set({logs:${Z}, score:24, hats:0}); return 1`); await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('the 25th log gets a banner', r.score == 25 && /25 LOGS/.test(r.ban + r.banQ.join()), r);
 await H(`h.set({logs:${Z}, score:29}); return 1`); await p.keyboard.press('ArrowRight'); r = await H('return g');
 ok('30 logs: Forest Plaid is earned, put on and written to this device', r.score == 30 && r.skin == 'green' && r.rec.sk == 'green' && /NEW LOOK: FOREST PLAID/.test(r.ban + r.banQ.join()) && JSON.parse(await lsRec(p)).bs == 30, r);
 await p.waitForTimeout(600); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H(`h.set({logs:${Z}, score:41}); return 1`); await p.waitForTimeout(2300); r = await H('return g'); ok('after 40 logs the sky turns to sunset', r.duskT > .95 && r.nightT == 0 && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H(`h.set({logs:[0,0,-1,0,1,0,-1,0,1], score:91}); return 1`); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(2300); r = await H('return g');
 ok('after 90 logs the sky turns to night, and the Ranger Hat (75 logs) is earned on the way', r.nightT > .95 && r.st == 'play' && r.skin == 'hat' && r.rec.bs == 92, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // Animations off: no chips, no slide, no shake
 await p.waitForTimeout(500); await p.evaluate(() => { window.Arcade.lowFx = true; });
 await H(`h.set({logs:[0,-1,0,0,0,0,0,0,0], hats:1, score:50}); return 1`); await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('with Animations off: the chop and the hat save still count, nothing flies or shakes', r.score == 51 && r.hats == 0 && r.parts == 0 && r.dropT == 0 && r.shT == 0 && r.st == 'play', r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save and reload in the middle
 await H('h.set({logs:[0,0,1,0,-1,0,0,1,0], score:12, hats:1, time:.8, side:1}); return 1'); await p.waitForTimeout(100);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'])`); console.log('   saved snapshot:', String(snap).slice(0, 140));
 ok('the snapshot keeps its old fields (v, logs, score, time, side, hats) and gains sv', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'hats,logs,score,side,sv,time,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.lumber));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (score, hat, the same tree, side), the records and the look too', r.st == 'ready' && r.resumed && r.score == 12 && r.hats == 1 && r.side == 1 && r.logs.join() == '0,0,1,0,-1,0,0,1,0' && r.skin == 'hat' && r.rec.bs == 92 && r.run[0] == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // close it again WITHOUT continuing: the saved game must still be there
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap2 = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'])`);
 ok('a loaded game that is closed again without playing is still saved', (() => { try { const o = JSON.parse(snap2); return o.score == 12 && o.logs.join() == '0,0,1,0,-1,0,0,1,0'; } catch(e) { return false; } })(), snap2);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); await H('h.hold(1); return 1');
 await p.mouse.click(...at(B, 60, 300)); await p.waitForTimeout(150); r = await H('return g'); ok('one click continues the saved game (no chop yet)', r.st == 'play' && r.score == 12 && !r.resumed, r);
 await p.mouse.click(...at(B, 60, 300)); r = await H('return g'); ok('the next click chops', r.score == 13, r.score);
 // bonk without a hat: the end screen, its guard, records
 await H('h.set({logs:[0,-1,0,0,0,0,0,0,0], hats:0}); return 1'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g');
 ok('a branch without a hard hat ends the game: counted, shake, stars, the end screen waits', r.st == 'over' && r.rec.g == 1 && r.overT > 0 && r.shT > 0 && r.dazed == 1 && r.why == 'Bonked by a branch' && r.score == 14, r);
 await p.keyboard.press(' '); await p.mouse.click(...at(B, 60, 300)); await p.waitForTimeout(80); ok('a key or click in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.down('ArrowLeft'); for (let i = 0; i < 3; i++) await p.keyboard.down('ArrowLeft'); await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(100);
 r = await H('return g'); ok('a key starts a new game from zero, and holding it does not chop', r.st == 'play' && r.score == 0 && r.dazed == 0, r);
 // the timer
 await H('h.hold(0); h.set({time:.02}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('an empty timer ends the game and the end screen says why', r.st == 'over' && r.why == 'The timer ran out' && r.rec.g == 2, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('a finished game leaves no saved game behind', (await p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'])`)) == null);
 // pick a look in the card
 await open(p, app); await resume(p); await p.waitForTimeout(500); await H('h.help(); return 1'); await p.waitForTimeout(450); r = await card(p);   // 41r: the card ignores presses for its first 0.35 s
 ok('the card shows the records and the earned looks', r && r.sks == 'plain1,green1,hat1,gold0,fall0,night0,crown0' && /^92,/.test(r.recs) && /,2,2$/.test(r.recs), r);
 if (shot) { B = await box(p); await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)}); }
 await p.click('[data-sk=green]'); await p.waitForTimeout(200); ok('picking a look puts it on and keeps it', (await H('return g.skin')) == 'green' && JSON.parse(await lsRec(p)).sk == 'green' && (await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150);
 const rec1 = await lsRec(p);
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-lumber-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); await H(`h.set({logs:${Z}}); return 1`); await p.keyboard.press('ArrowLeft'); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.score == 1 && (await lsRec(p)) == '{broken', {bad:r.recBad, score:r2.score});
 await p.evaluate(v => localStorage.setItem('wl-lumber-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an OLD snapshot (no sv) and a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{lumber:{v:1, logs:[0,0,0,1,0,-1,0,0,1], score:7, time:.8, side:1, hats:0}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.resumed && r.score == 7 && r.logs.join() == '0,0,0,1,0,-1,0,0,1' && r.side == 1 && Math.abs(r.time - .8) < .001 && r.run[0] == 0, r);
 ok('phone: the game fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of taps', r && r.l >= -1 && r.r <= r.iw + 1 && /Tap the left half/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.evaluate(() => document.querySelector('[data-gp=lj-ok]').click()); await q.waitForTimeout(200);
 await HM('h.hold(1); return 1');
 await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: one tap continues the saved game', r.st == 'play' && r.score == 7, r);
 await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on the left half is exactly one chop from the left', r.score == 8 && r.side == -1, r);
 await q.touchscreen.tap(...at(B, 330, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on the right half is exactly one chop from the right', r.score == 9 && r.side == 1, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
