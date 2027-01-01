// Games Polish, lap 1: Mossy Leap (39o). Drawn world, hero and King, two-thumb touch, How to play card, hit feel, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.plat, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('platformer')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pl-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pl-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });   // the What's New card must not cover the game
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pl-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-plat-rec') || '{}'));
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('platformer'"), src.indexOf('// =====', src.indexOf("A.register('platformer'")));
 ok('no emoji or symbol characters in the Mossy Leap code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain look', r.st == 'ready' && !r.skip && !r.rec.bs && r.skin == 'plain' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, looks, no emoji', r && /How to play/.test(r.txt) && /Reach the red flag/.test(r.txt) && /Land on his head/.test(r.txt) && /arrow keys or A and D/.test(r.txt) && r.recs == '0|0|0|0|0|0|0' && r.sks == 'plain1,scarf0,cap0,gold0,hat0,crown0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'platformer', r);
 // playing level 1
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 r = await H('return g'); ok('Enter starts the game on level 1 with 3 lives', r.st == 'play' && r.lvl == 0 && r.lives == 3 && r.p.on, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 const x0 = r.p.x; await p.keyboard.down('D'); await p.waitForTimeout(300); await p.keyboard.up('D'); r = await H('return g');
 ok('a capital D runs right (Caps Lock)', r.p.x > x0 + 20 && r.p.face == 1, {x0, x:r.p.x});
 await p.waitForTimeout(250); const x1 = (await H('return g.p.x')); await p.keyboard.down('A'); await p.waitForTimeout(300); await p.keyboard.up('A'); r = await H('return g');
 ok('a capital A runs left', r.p.x < x1 - 20 && r.p.face == -1, {x1, x:r.p.x});
 await p.waitForTimeout(250); await p.keyboard.down('W'); await p.waitForTimeout(60); r = await H('return g'); await p.keyboard.up('W');
 ok('a capital W jumps', r.p.vy < -200 && !r.p.on, r.p);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a real coin through the old rule line
 await H('h.set({x:10*28 + 4, y:5*28 - 2, vx:0, vy:0}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a coin: 10 points, a "+10" pop, counted on this device', r.score == 10 && r.coins == 1 && r.pops.includes('+10') && r.rec.cn == 1 && r.rec.bs == 10 && r.run[0] == 1, r);
 // the flag
 await H('h.set({x:38*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the flag: level 2, 500 + 10 per coin, a banner, counted', r.lvl == 1 && r.score == 520 && /LEVEL 1 DONE/.test(r.ban + r.banQ.join()) && /\+510/.test(r.ban + r.banQ.join()) && r.rec.lc == 1 && r.rec.lv == 2 && r.total == 1, r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // the Red Scarf at 2,000
 await H('h.set({score:1990, x:12*28 + 4, y:3*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('2,000 points: the Red Scarf is earned, put on and written to this device', r.score == 2000 && r.skin == 'scarf' && r.rec.sk == 'scarf' && /NEW LOOK: RED SCARF/.test(r.ban + r.banQ.join()) && (await lsRec(p)).bs == 2000, r);
 // spikes
 await p.waitForTimeout(700); await H('h.set({inv:0, x:11*28 + 4, y:6*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('spikes cost one life, a line says how many are left, the screen shakes', r.st == 'play' && r.lives == 2 && r.lvl == 1 && /2 LIVES LEFT/.test(r.ban + r.banQ.join()) && r.shT > 0, r);
 await p.waitForTimeout(650); r = await H('return g'); ok('after the dazed half second (41v) the level starts again', r.coins == 0 && r.p.x < 200 && r.lives == 2, r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(500);
 await H('h.set({inv:0, y:400}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('with Animations off a fall into the stream costs a life without a shake', r.lives == 1 && r.shT == 0 && r.parts == 0 && /LAST LIFE/.test(r.ban + r.banQ.join()) && r.st == 'play', r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // the Bramble King
 await H('h.go(4); h.set({bjt:99, lives:3}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('level 5 has the Bramble King with 3 health', r.boss && r.boss.hp == 3 && r.boss.max == 3, r.boss);
 if (shot) { await H('h.set({x:22*28, inv:0}); return 1'); await p.waitForTimeout(400); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); }
 const stomp = async () => { await H('const s = h.s(); h.set({x:s.boss.x + 18, y:s.boss.y - 34, vx:0, vy:120, inv:0, bjt:99}); return 1'); await p.waitForTimeout(200); const g1 = await H('return g'); await H('h.set({x:3*28, y:5*28, vx:0, vy:0, inv:3}); return 1'); await p.waitForTimeout(1000); return g1; };
 const s0 = (await H('return g.score')); r = await stomp();
 ok('a stomp on his head: 200 points, a pop, one health gone, you bounce off', r.boss && r.boss.hp == 2 && r.score == s0 + 200 && r.pops.includes('+200') && r.p.vy < 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await stomp(); r = await stomp(); await p.waitForTimeout(300); r = await H('return g');
 ok('the third stomp beats him: +1,500, +500 for the level, level 6, counted', !r.boss && r.lvl == 5 && r.score == s0 + 600 + 1500 + 500 && r.rec.kg == 1 && r.run[2] == 1 && r.rec.lv == 6, r);
 await p.waitForTimeout(2000); r = await H('return g'); ok('after the first King the sky turns to sunset', r.duskT > .95 && r.nightT == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // save and reload in the middle
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['platformer'])`); console.log('   saved snapshot:', String(snap).slice(0, 140));
 ok('the snapshot keeps its old fields (v, lvl, score, lives, total) and gains rc, rl, rk', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'lives,lvl,rc,rk,rl,score,total,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (level, score, lives), the records and the look too', r.st == 'ready' && r.skip && r.lvl == 5 && r.score == mid.score && r.lives == mid.lives && r.skin == 'scarf' && r.rec.kg == 1 && r.run.join() == mid.run.join(), {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // loaded, then closed again without playing: it must still be saved
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap2 = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['platformer'])`);
 ok('a loaded game that is closed again without playing is still saved', (() => { try { const o = JSON.parse(snap2); return o.lvl == 5 && o.score == mid.score && o.lives == mid.lives; } catch(e) { return false; } })(), snap2);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p);
 await p.mouse.click(...at(B, 400, 150)); await p.waitForTimeout(300); r = await H('return g');
 ok('a click continues the saved game where it was', r.st == 'play' && r.lvl == 5 && r.score == mid.score && r.lives == mid.lives, r);
 // game over: the end screen guard
 await p.keyboard.down(' '); await p.waitForTimeout(100);
 await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('the last life: game over, counted, the end screen waits', r.st == 'over' && r.rec.g == 1 && r.overT > 0 && /stream/.test(r.why), r);
 await p.mouse.click(...at(B, 400, 150)); await p.waitForTimeout(60); ok('a click in the first moment does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); for (let i = 0; i < 3; i++) await p.keyboard.down(' '); await p.waitForTimeout(150);
 ok('a Space that is still held from the last jump does not start the next game', (await H('return g.st')) == 'over');
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.up(' '); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('a fresh Space starts a new game from level 1', r.st == 'play' && r.lvl == 0 && r.score == 0 && r.lives == 3 && r.run.join() == '0,0,0', r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // the card: records and looks
 await open(p, app); await resume(p); await p.waitForTimeout(500); await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the records and the earned look', r && r.sks == 'plain1,scarf1,cap0,gold0,hat0,crown0' && new RegExp('^' + mid.score.toLocaleString('en-US').replace(/,/g, ',') + '\\|6\\|').test(r.recs), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(await box(p))});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('picking a look puts it on and keeps it', (await H('return g.skin')) == 'plain' && (await lsRec(p)).sk == 'plain' && (await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(150);
 const rec1 = await p.evaluate(() => localStorage.getItem('wl-plat-rec'));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-plat-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); r = await H('return g'); await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({x:10*28 + 4, y:5*28 - 2, vx:0, vy:0}); return 1'); await p.waitForTimeout(150); const r2 = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.score == 10 && (await p.evaluate(() => localStorage.getItem('wl-plat-rec'))) == '{broken', {bad:r.recBad, score:r2.score});
 await p.evaluate(v => localStorage.setItem('wl-plat-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an OLD snapshot (no rc, rl, rk) and a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{platformer:{v:1, lvl:2, score:1234, lives:2, total:2}}}}); const q = M.p, HM = mk(q);
 await quiet(q); await open(q, M.app); await resume(q); await q.waitForTimeout(800); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.skip && r.lvl == 2 && r.score == 1234 && r.lives == 2 && r.total == 2 && r.run.join() == '0,0,0', r);
 ok('phone: the game fits the screen', r.sawTouch && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of buttons', r && r.l >= -1 && r.r <= r.iw + 1 && /left or right button/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.evaluate(() => document.querySelector('[data-gp=pl-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 400, 150)); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: one tap continues the saved game and is not a jump', r.st == 'play' && r.lvl == 2 && r.score == 1234 && r.fingers == 0 && r.p.on, r);
 // two thumbs: run right and jump together, then let go of the jump only
 const fire = (type, id, x, y) => q.evaluate(([type, id, x, y]) => { const c = document.querySelector('[data-gp=pl-wrap] canvas'); c.dispatchEvent(new PointerEvent(type, {pointerId:id, clientX:x, clientY:y, pointerType:'touch', bubbles:true, isPrimary:id == 21})); }, [type, id, x, y]);
 const px0 = r.p.x; await fire('pointerdown', 21, ...at(B, 560*.375, 326)); await q.waitForTimeout(250); r = await HM('return g');
 ok('phone: a thumb on the right button runs right', r.touch.r && !r.touch.j && !r.touch.l && r.p.x > px0 + 15, r);
 await fire('pointerdown', 22, ...at(B, 560*.8, 326)); await q.waitForTimeout(80); r = await HM('return g');
 ok('phone: a second thumb jumps while the first keeps running', r.touch.r && r.touch.j && r.fingers == 2 && r.p.vy < 0, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await fire('pointerup', 22, ...at(B, 560*.8, 326)); await q.waitForTimeout(80); r = await HM('return g');
 ok('phone: lifting the jump thumb keeps the run going', r.touch.r && !r.touch.j && r.fingers == 1, r);
 await fire('pointermove', 21, ...at(B, 560*.1, 326)); await q.waitForTimeout(80); r = await HM('return g');
 ok('phone: sliding the thumb to the left button turns around', r.touch.l && !r.touch.r, r.touch);
 await fire('pointerup', 21, ...at(B, 560*.1, 326)); await q.waitForTimeout(80); r = await HM('return g'); ok('phone: no finger, no press', !r.touch.l && !r.touch.r && !r.touch.j && r.fingers == 0, r.touch);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
