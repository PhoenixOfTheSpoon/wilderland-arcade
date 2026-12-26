// Games Polish, lap 1: Critter Crossing (39f). Drawn ground, traffic, river and critter, pops, banners on the grass strip, How to play card, records, critter looks, tap to hop, the end screen guard, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cross, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('crossing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cx-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cx-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), things:[...c.querySelectorAll('[data-thing]')].map(e => e.dataset.thing).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cx-card]'));
 // a quiet board: nothing moves, the road is empty, every river lane has one raft under column x (240 by default)
 const quiet = (HH, x) => HH(`h.still(); [7,8,9,10].forEach(r => h.lane(r, [])); [1,2,3,4,5].forEach(r => h.lane(r, [${(x || 240) - 40}])); h.set({pickup:{x:40, kind:'slow', t:999}}); return 1`);   /* the far-away hourglass keeps a random pickup from landing in the way */
 const ups = async (q, n) => { for (let i = 0; i < n; i++) { await q.keyboard.press('ArrowUp'); await q.waitForTimeout(60); } };
 const src = require('fs').readFileSync(__dirname + '/../games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('crossing'"), src.indexOf('// ================= TIMBER STACK'));
 ok('no emoji or symbol characters left in the game code', !/\p{Extended_Pictographic}|[\u2600-\u27BF\u25A0-\u25FF]/u.test(blk));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain critter', r.st == 'ready' && !r.rec.bs && r.look == 'plain' && !r.recBad && !r.resumed, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, three pictures, records, looks, no emoji', r && /How to play/.test(r.txt) && /100 times the level/.test(r.txt) && /dashed ring/.test(r.txt) && /never the jaws/.test(r.txt) && /You start with \d+/.test(r.txt) && r.things == 'fly,shield,slow' && r.recs == '0|0|0|0|0|0' && r.sks == 'plain1,spots0,lily0,star0,cap0,band0,crown0' && !r.emoji, r);
 ok('the card fits without scrolling and its button is on screen', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 ok('the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.cross)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(200);
 ok('Space on the card closes it and does not start a game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // start
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(300); r = await H('return g'); const L0 = r.lives;
 ok('a click starts the game at the bottom and does not hop', r.st == 'play' && r.lives >= 3 && r.level == 1 && r.pr == 11 && r.px == 240 && r.score == 0 && r.lanes.length == 9, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 if (shot) { await p.waitForTimeout(500); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 // a whole crossing on a quiet board
 await quiet(H); await ups(p, 4); r = await H('return g'); ok('four hops up the empty road: 10 points a row', r.pr == 7 && r.score == 40 && r.lives == L0, r);
 await p.keyboard.down('ArrowUp'); await p.waitForTimeout(500); await p.keyboard.up('ArrowUp'); r = await H('return g'); ok('a held key is one hop', r.pr == 6 && r.score == 50, r);
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(40); r = await H('return g'); ok('Left hops left and the critter looks left, sliding from where it was', r.px == 200 && r.face < 0 && r.hopA > 0, r);
 await p.keyboard.press('D'); await p.waitForTimeout(250); r = await H('return g'); ok('a capital D (Caps Lock) hops right', r.px == 240 && r.face > 0, r);
 await p.mouse.click(...at(B, 100, 300)); await p.waitForTimeout(200); r = await H('return g'); ok('a tap or click on the board hops forward onto the turtles', r.pr == 5 && r.score == 60 && r.lives == L0, r);
 await p.mouse.move(...at(B, 100, 300)); await p.mouse.down(); await p.mouse.move(...at(B, 100, 240), {steps:3}); await p.mouse.up(); await p.waitForTimeout(200); r = await H('return g'); ok('a mouse drag upward hops that way', r.pr == 4, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await ups(p, 4); await p.waitForTimeout(100); r = await H('return g');
 ok('reaching the middle den: +100, pop, sparks, back at the bottom, the den is yours', r.dens.join('') == '00100' && r.score == 210 && r.pops.includes('+100') && r.sparks > 0 && r.pr == 11 && r.px == 240 && r.crossed == 1 && r.rec.d == 1 && r.rec.bs == 210 && r.lives == L0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // misses
 await p.waitForTimeout(900); await H('h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g');
 ok('hit on the road: one life, SPLAT, a small shake, lives-left pop', r.lives == L0 - 1 && r.deadMsg == 'SPLAT' && r.deadT > 0 && r.shT > 0 && r.pops.some(s => /LIVES LEFT|LAST LIFE/.test(s)) && r.lostN == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('ArrowUp'); await p.waitForTimeout(1100); r = await H('return g'); ok('then back at the bottom; keys during the miss do nothing; the den is kept', r.pr == 11 && r.deadT <= 0 && r.dens.join('') == '00100' && r.st == 'play', r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g');
 ok('Animations off: the miss still counts, no shake', r.lives == L0 - 2 && r.shT <= 0 && r.deadMsg == 'SPLAT', r);
 await p.waitForTimeout(1100); await p.evaluate(() => { window.Arcade.lowFx = false; }); await quiet(H); await H('h.lane(5, []); h.set({pr:6, px:240}); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200); r = await H('return g');
 ok('no raft: SPLASH, no shake', r.deadMsg == 'SPLASH' && r.lives == L0 - 3 && r.shT <= 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(1100); await H('h.set({lives:4, shieldN:1}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g');
 ok('a shield takes the hit: no life lost, banner on the grass', r.lives == 4 && r.shieldN == 0 && r.ban == 'SHIELD POPPED' && r.pr == 11, r);
 // pickup, firefly
 await quiet(H); await H(`h.set({pickup:{x:240, kind:'slow', t:9}, pr:7, px:240}); return 1`); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200); r = await H('return g');
 ok('the hourglass on the grass: 6 slow seconds, counted', r.slowT > 5 && !r.pickup && r.rec.p == 1 && r.pops.includes('SLOW'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await quiet(H, 160); await H('h.set({pr:11, px:160, fly:1}); return 1'); await p.waitForTimeout(100); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 const s0 = (await H('return g')).score; await ups(p, 11); await p.waitForTimeout(100); r = await H('return g');
 ok('a den with a firefly: +300 in all, counted', r.dens.join('') == '01100' && r.pops.includes('+300') && r.flies == 1 && r.rec.f == 1 && (r.ban == 'FIREFLY BONUS +200' || r.banQ.includes('FIREFLY BONUS +200')) && r.score >= s0 + 300, r);
 // taken den
 await quiet(H, 160); await H('h.set({pr:1, px:160, lives:4}); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g'); ok('a den that is taken costs a life', r.deadMsg == 'DEN TAKEN' && r.lives == 3, r);
 await p.waitForTimeout(1100);
 // finishing the level
 await quiet(H, 440); await H('h.set({dens:[1,1,1,1,0], pr:1, px:440, score:200}); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200); r = await H('return g');
 ok('all 5 dens: level 2, +10 +100 +500, one more life, the banner says so, lanes are new', r.level == 2 && r.score == 810 && r.lives == 4 && r.dens.join('') == '00000' && /LEVEL 2/.test(r.ban + r.banQ.join()) && r.rec.bl == 2 && r.rec.lv == 1 && r.lanes.some(l => l[3] > 0), r);
 await p.waitForTimeout(700); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 // a new look at 1,000
 await p.waitForTimeout(1800); await quiet(H); await H('h.set({score:995, pr:11, px:240}); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200); r = await H('return g');
 ok('1,000 points earn the Spotted look, put on at once with a banner', r.score == 1005 && r.look == 'spots' && r.rec.sk == 'spots' && r.newSk == 'Spotted' && /NEW LOOK: SPOTTED/.test(r.ban + r.banQ.join()), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 // gators on level 3
 await H('h.set({level:3}); return 1'); await quiet(H); await H('h.set({pr:5, px:240}); h.lane(4, [100]); return 1'); r = await H('return g'); const gl = r.lanes.find(l => l[0] == 4);
 await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g'); ok('level 3: the gator lane; its back is safe', gl[1] == 'gator' && r.pr == 4 && r.deadT <= 0, {gl, r});
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(40); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(40); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); r = await H('return g'); ok('its jaws are not', r.deadMsg == 'CHOMP', r);
 await p.waitForTimeout(1100);
 // save and reload in the middle
 await H('h.set({level:2, dens:[1,0,1,0,0], lives:3}); return 1'); const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['crossing'])`); console.log('   saved snapshot:', String(snap).slice(0, 160));
 ok('the snapshot has the old fields and three new counters', (() => { try { const o = JSON.parse(snap); return o.level == 2 && o.score == mid.score && o.lives == 3 && o.dens.join('') == '10100' && o.shieldN == 0 && o.crossed == mid.crossed && o.flies == 1 && o.lostN == mid.lostN; } catch(e) { return false; } })(), snap && snap.slice(0, 160));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.cross));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (level, score, lives, dens, counters), the records and the look too', r.st == 'ready' && r.resumed && r.level == 2 && r.score == mid.score && r.lives == 3 && r.dens.join('') == '10100' && r.look == 'spots' && r.rec.bs == mid.rec.bs && r.crossed == mid.crossed && r.flies == 1, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space goes on with the saved game', r.st == 'play' && r.score == mid.score && r.level == 2, r);
 // last life and the end screen
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.waitForTimeout(100); r = await H('return g');
 await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100); await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g');
 ok('the last life: the end screen stays for a moment even if Space is pressed at once', r.st == 'dead' && r.lives == 0 && r.rec.g == 1, r);
 await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)});
 await p.waitForTimeout(600); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('then Space starts a new game from level 1', r.st == 'play' && r.score == 0 && r.level == 1 && r.crossed == 0 && r.dens.join('') == '00000' && r.rec.bs >= mid.rec.bs, r);
 // an old snapshot (no counters)
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(`(()=>{ const a = ${app}; a.P.saves = a.P.saves || {}; a.P.saves.crossing = {level:3, score:4321, lives:2, dens:[0,1,0,0,1], shieldN:1}; })()`); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('a snapshot from before this build loads unchanged, counters at zero', r.resumed && r.level == 3 && r.score == 4321 && r.lives == 2 && r.dens.join('') == '01001' && r.shieldN == 1 && r.crossed == 0 && r.flies == 0, r);
 // pick a look in the card
 await H('h.help(); return 1'); await p.waitForTimeout(450); /* 41o: the card ignores presses for its first 0.35 s */ let cd = await card(p); ok('the card shows the records and Spotted open', cd && cd.sks == 'plain0,spots1,lily0,star0,cap0,band0,crown0'.replace('plain0', 'plain1') && /^1,0\d\d\|/.test(cd.recs), cd);
 await p.evaluate(() => document.querySelector('[data-sk=plain]').click()); await p.waitForTimeout(200); r = await H('return g'); ok('picking Green in the card puts it on', r.look == 'plain' && r.rec.sk == 'plain' && r.helpOpen, r);
 await p.evaluate(() => document.querySelector('[data-sk=lily]').click()); await p.waitForTimeout(150); ok('a look that is not earned cannot be picked', (await H('return g.look')) == 'plain');
 if (shot) await p.screenshot({path:shot.replace('.png','-15.png'), clip:clip(B)});
 await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-gp=cx-ok]').click());
 // an unreadable record file
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); const rec1 = await p.evaluate(() => localStorage.getItem('wl-cross-rec')); await p.evaluate(() => localStorage.setItem('wl-cross-rec', '{broken'));
 await open(p, app); await resume(p); await p.waitForTimeout(600); await p.keyboard.press(' '); await p.waitForTimeout(200); await quiet(H); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g');
 ok('an unreadable record file: the game still plays and the file is not overwritten', r.recBad && r.st == 'play' && r.pr == 10 && (await p.evaluate(() => localStorage.getItem('wl-cross-rec'))) == '{broken', r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('still not overwritten after closing', (await p.evaluate(() => localStorage.getItem('wl-cross-rec'))) == '{broken');
 await p.evaluate(s => localStorage.setItem('wl-cross-rec', s), rec1);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.isTouch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, fits', r && r.l >= -1 && r.r <= r.iw + 1 && /swipe, or tap/.test(r.txt) && r.sh <= r.ch + 1, r && [r.sh, r.ch, r.l, r.r, r.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-17.png')});
 await q.waitForTimeout(400); await q.evaluate(() => document.querySelector('[data-gp=cx-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap starts the game and does not hop', r.st == 'play' && r.pr == 11, r);
 await quiet(HM); await q.touchscreen.tap(...at(B, 300, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap hops forward', r.pr == 10 && r.score == 10, r);
 const sw = (x0, y0, x1, y1) => q.evaluate(([x0, y0, x1, y1]) => { const c = document.querySelector('[data-gp=cx-wrap] canvas'); const t = (x, y) => new Touch({identifier:5, target:c, clientX:x, clientY:y}); c.dispatchEvent(new TouchEvent('touchstart', {bubbles:true, touches:[t(x0, y0)], changedTouches:[t(x0, y0)]})); c.dispatchEvent(new TouchEvent('touchend', {bubbles:true, touches:[], changedTouches:[t(x1, y1)]})); }, [...at(B, x0, y0), ...at(B, x1, y1)]);
 await sw(200, 300, 300, 300); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a swipe right still hops right (the arcade turns it into a key)', r.px == 280 && r.pr == 10, r);
 await sw(200, 300, 200, 200); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a swipe up hops up', r.pr == 9, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-18.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
