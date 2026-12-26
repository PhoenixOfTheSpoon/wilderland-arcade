// Games Polish, lap 3: Critter Crossing (43n). Sunset Dash (the road against a clock, no lives, own records, never the arcade score), the Headband look,
// H opens How to play, Enter pauses, Enter and Space press a card button reached with Tab, the card's three pages, ripples on a raft.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cross, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('crossing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cx-ok]').getBoundingClientRect(), s = c.querySelector('[data-gp=cx-dstart]'), n = c.querySelector('[data-gp=cx-dnote]'), tabs = [0,1,2].map(i => c.querySelector('[data-gp=cx-tab'+i+']').getBoundingClientRect());
   const f = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), open:s ? s.dataset.open : null, go:s ? s.textContent : null, note:n ? n.textContent : null, pics:c.querySelectorAll('[data-gp=cx-dpic] canvas').length, drec:[...c.querySelectorAll('[data-drec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     tabRow:tabs.every(t => Math.abs(t.top - tabs[0].top) < 2), foc:f && c.contains(f) ? (f.dataset.gp || f.dataset.sk || f.tagName) : '', skFit:[...c.querySelectorAll('[data-sk]')].every(e => e.scrollWidth <= e.clientWidth + 1)}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cx-card]'));
 const click = (q, sel) => q.evaluate(s => document.querySelector(s).click(), sel);
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['crossing'] || null)`);
 const quiet = HH => HH(`h.still(); [7,8,9,10].forEach(r => h.lane(r, [])); [1,2,3,4,5].forEach(r => h.lane(r, [200])); h.set({pickup:{x:40, kind:'slow', t:999}, fly:null}); return 1`);
 const ups = async (q, n) => { for (let i = 0; i < n; i++) { await q.keyboard.press('ArrowUp'); await q.waitForTimeout(60); } };
 const src = require('fs').readFileSync(__dirname + '/../games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('crossing'"), src.indexOf('// ================= TIMBER STACK'));
 ok('no emoji or symbol characters in the game code', !/\p{Extended_Pictographic}|[\u2600-\u27BF\u25A0-\u25FF]/u.test(blk));
 await open(p, app);
 let B = await box(p), r = await H('return g'), cd;
 ok('start screen: Critter Crossing, Sunset Dash locked, its button shown inside the board', r.st == 'ready' && r.mode == 'c' && !r.dashOpen && r.showDB && r.DB.y + r.DB.h < 447 && r.DB.y > r.RB.y + r.RB.h, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the locked button opens the third page
 await p.mouse.click(...at(B, ...mid(r.DB))); await p.waitForTimeout(450); r = await H('return g'); cd = await card(p);
 ok('the locked Sunset Dash button opens its page and starts nothing', r.st == 'ready' && r.mode == 'c' && r.helpOpen && r.helpPage == 2 && cd && cd.open == '0' && /Locked: reach 15 dens on the road .*you have 0/.test(cd.note) && /75 seconds/.test(cd.txt) && /own best score/.test(cd.txt) && /no tickets/.test(cd.txt) && cd.pics == 2 && cd.drec == '0|0|0' && !cd.emoji, {r, cd});
 ok('the Sunset Dash page fits, three tabs on one line', cd && cd.sh <= cd.ch + 1 && cd.okVis && cd.tabRow, cd && [cd.sh, cd.ch, cd.tabRow]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-dstart]'); await p.waitForTimeout(100); r = await H('return g'); ok('Start does nothing while locked', r.mode == 'c' && r.st == 'ready' && r.helpOpen, r);
 ok('the hook cannot start a locked dash', (await H('return h.dash()')) === false);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // H, Tab, Enter and Space
 await p.keyboard.press('h'); await p.waitForTimeout(450); r = await H('return g'); cd = await card(p);
 ok('H opens How to play: six looks that fit their buttons, the pause line names Enter, it fits', r.helpOpen && r.helpPage == 0 && cd.sks == 'plain1,spots0,lily0,star0,cap0,band0,crown0' && cd.skFit && /Enter or the round button by your score pauses/.test(cd.txt) && cd.sh <= cd.ch + 1, cd && [cd.sks, cd.skFit, cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(80); cd = await card(p); ok('Tab walks the tabs', cd.foc == 'cx-tab1', cd.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); cd = await card(p); ok('Enter on a focused tab opens that page and the focus stays on the tab', r.helpOpen && r.helpPage == 1 && cd.foc == 'cx-tab1', [r.helpPage, cd && cd.foc]);
 await p.keyboard.press('Tab'); await p.waitForTimeout(60); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); cd = await card(p); ok('Space on the next tab opens the Sunset Dash page', r.helpOpen && r.helpPage == 2 && cd.foc == 'cx-tab2', [r.helpPage, cd && cd.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g');
 ok('Enter with no card button in focus still closes the card and starts nothing', !r.helpOpen && r.st == 'ready', r);
 // play: Enter pauses, a ripple on a raft
 const tix0 = await tix();
 await p.keyboard.press(' '); await p.waitForTimeout(300); await quiet(H); await ups(p, 2); r = await H('return g'); ok('Space starts the game', r.st == 'play' && r.pr == 9 && r.score == 20, r);
 await p.keyboard.press('h'); await p.waitForTimeout(100); ok('H does nothing during play', !(await hasCard(p)) && (await H('return g.st')) == 'play');
 await p.keyboard.press('Enter'); await p.waitForTimeout(120); r = await H('return g'); ok('Enter pauses: the PAUSED screen, the game is a save', r.st == 'ready' && r.paused && r.pr == 9 && (await H('return h.snapNow()')).score == 20, r);
 await p.keyboard.press('h'); await p.waitForTimeout(100); ok('H does not open the card over a paused game', !(await hasCard(p)));
 await p.waitForTimeout(400); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); ok('Enter goes on where it was', r.st == 'play' && !r.paused && r.pr == 9 && r.score == 20, r);
 await ups(p, 4); r = await H('return g'); ok('a hop onto a raft leaves a ripple', r.pr == 5 && r.deadT <= 0 && r.rip >= 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(600); ok('the ripple goes away', (await H('return g.rip')) == 0);
 // den 15 opens the dash
 await H('h.set({rec:{d:14}, pr:1, px:240}); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(150); r = await H('return g');
 ok('the 15th road den opens Sunset Dash and says so', r.rec.d == 15 && r.dashOpen && [r.ban, ...r.banQ].includes('SUNSET DASH OPEN'), r);
 ok('the dash cannot start during a game', (await H('return h.dash()')) === false && (await H('return g.mode')) == 'c');
 const sc0 = r.score; ok('the arcade score follows Critter Crossing', (await live()) == sc0, [await live(), sc0]);
 // end the classic game
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); r = await H('return g');
 ok('the classic game ends as before, three buttons on the end screen', r.st == 'dead' && r.rec.g == 1 && r.showRB && r.showDB && (await saved()) == 'null', r);
 const over = await live(), tixC = await tix(), cRec = JSON.parse(JSON.stringify(r.rec));
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.DB))); await p.waitForTimeout(200); r = await H('return g');
 ok('the Sunset Dash button starts the dash: the road lanes, 75 seconds, no points yet', r.mode == 'd' && r.st == 'play' && r.score == 0 && r.level == 1 && r.dashT > 74 && r.dashT <= 75 && r.lanes.map(l => l[1]).join() == 'log,turtle,log,log,turtle,truck,car,tractor,racer' && r.ban == 'SUNSET DASH', r);
 ok('a dash is not the saved game', (await H('return h.snapNow()')) === null);
 await p.waitForTimeout(1200); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // a miss costs no life
 const L0 = r.lives; await quiet(H); await H('h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100); r = await H('return g');
 ok('a miss in the dash costs no life, only the dazed moment', r.deadMsg == 'SPLAT' && r.deadT > 0 && r.lives == L0 && r.st == 'play' && !r.pops.some(t => /LIFE|LIVES/.test(t)), r);
 await p.waitForTimeout(1100); r = await H('return g'); ok('then back at the bottom, the clock ran on', r.pr == 11 && r.deadT <= 0 && r.dashT < 73.5, r);
 // dens, own records
 await quiet(H); await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('a den in the dash: the same points (10 a row after the 10 before the miss, 100 for the den), in its own records', r.score == 220 && r.crossed == 1 && r.rec.dd == 1 && r.rec.db == 220 && r.rec.d == cRec.d && r.rec.bs == cRec.bs && r.rec.bl == cRec.bl, r);
 ok('the arcade score and the tickets did not move', (await live()) == over && (await tix()) == tixC, [await live(), over, await tix(), tixC]);
 // pause in the dash stops the clock and is no save
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g'); const tP = r.dashT; await p.waitForTimeout(500); r = await H('return g');
 ok('a paused dash: the clock stands still and it is not a save', r.paused && r.dashT == tP && (await H('return h.snapNow()')) === null && !r.showRB && !r.showDB, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 // the full set: +15 seconds, the Headband at den 5
 await quiet(H); await H('h.set({dens:[1,1,0,1,1], pr:11, px:240, dashT:40}); return 1'); r = await H('return g'); const c0 = r.crossed;
 await ups(p, 11); await p.waitForTimeout(150); r = await H('return g');
 ok('all 5 dens: level 2 and 15 more seconds, no road level counted', r.level == 2 && r.dashT > 53 && r.dashT < 55.1 && r.rec.lv == cRec.lv && r.pops.includes('+15 SECONDS') && /15 seconds/.test([r.banSub].join()), r);
 await quiet(H); for (let k = 0; k < 3; k++) { await H(`h.set({dens:[0,0,0,0,0], pr:11, px:240}); return 1`); await ups(p, 11); await p.waitForTimeout(100); }
 r = await H('return g');
 ok('the fifth den of one dash earns the Headband and puts it on', r.crossed == 5 && r.rec.dd == 5 && r.rec.sk == 'band' && r.look == 'band' && [r.ban, ...r.banQ].includes('NEW LOOK: HEADBAND'), r);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 // the last seconds and the end
 await H('h.set({dashT:6, shieldN:1, slowT:5}); return 1'); await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await H('h.set({dashT:.3}); return 1'); await p.waitForTimeout(600); r = await H('return g');
 ok('time up ends the dash on its own end screen: own count, classic counts, score and save untouched', r.st == 'dead' && r.mode == 'd' && r.dashT == 0 && r.rec.dg == 1 && r.rec.g == 1 && r.rec.db == r.score && (await live()) == over && (await tix()) == tixC && (await saved()) == 'null' && r.showRB && !r.showDB, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('the end screen waits 0.7 s', (await H('return g.st')) == 'dead');
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space plays the dash again with a full clock', r.st == 'play' && r.mode == 'd' && r.score == 0 && r.dashT > 74, r);
 await H('h.set({dashT:.2}); return 1'); await p.waitForTimeout(1200); r = await H('return g'); const dbBest = r.rec.db;
 ok('a worse dash does not lower the records', r.st == 'dead' && r.rec.db == dbBest && r.rec.dd == 5 && r.rec.dg == 2, r.rec);
 await p.mouse.click(...at(B, ...mid(r.RB))); await p.waitForTimeout(200); r = await H('return g');
 ok('Back to the road gives the Critter Crossing start screen', r.mode == 'c' && r.st == 'ready' && !r.resumed && r.showDB, r);
 await H('h.help(2); return 1'); await p.waitForTimeout(450); cd = await card(p);
 ok('the page shows the dash records and an open Start', cd && cd.open == '1' && cd.note == '' && cd.go == 'Start Sunset Dash' && new RegExp('^[\\d,]+\\|5\\|2$').test(cd.drec) && cd.sh <= cd.ch + 1, cd);
 await click(p, '[data-gp=cx-tab0]'); await p.waitForTimeout(150); cd = await card(p); ok('the Headband is open and picked, the card still fits', cd && /band1,crown0$/.test(cd.sks) && cd.skFit && cd.sh <= cd.ch + 1, cd && [cd.sks, cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-tab2]'); await p.waitForTimeout(150); await click(p, '[data-gp=cx-dstart]'); await p.waitForTimeout(200); r = await H('return g'); ok('Start on the page starts the dash', r.mode == 'd' && r.st == 'play' && !r.helpOpen, r);
 await H('h.set({dashT:.2}); return 1'); await p.waitForTimeout(1200); await H('h.back(); return 1');
 // Train Tracks still works from here, then classic, save, reload
 await H('h.set({rec:{lv:1}}); return 1'); ok('Train Tracks still starts', (await H('return h.rail()')) === true && (await H('return g.mode')) == 'r' && (await H('return g.lives')) >= 3);
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); r = await H('return g'); ok('and a train run still ends when the lives are gone', r.st == 'dead' && r.mode == 'r', r); await H('h.back(); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await ups(p, 3); r = await H('return g');
 ok('Critter Crossing after a dash plays and scores as before, lives are lost again', r.mode == 'c' && r.st == 'play' && r.score == 30 && (await live()) == 30, [r.score, await live()]);
 const Lc = r.lives; await H('h.lane(7, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100); r = await H('return g'); ok('a miss on the road costs a life', r.lives == Lc - 1, [r.lives, Lc]); await p.waitForTimeout(1100);
 await H('h.set({level:2, dens:[1,0,1,0,0], lives:3}); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const sv = JSON.parse(await saved()); ok('closing saves the game with the same eight fields', sv && sv.level == 2 && sv.lives == 3 && sv.dens.join('') == '10100' && Object.keys(sv).sort().join() == 'crossed,dens,flies,level,lives,lostN,score,shieldN', sv);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game, the dash records and the look come back', r.st == 'ready' && r.resumed && r.level == 2 && r.lives == 3 && r.dens.join('') == '10100' && r.look == 'band' && r.rec.db == dbBest && r.rec.dd == 5 && r.rec.dg >= 2 && r.dashOpen && !r.showDB, r);
 ok('the dash cannot start over a waiting game', (await H('return h.dash()')) === false);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('a waiting game is still the save when the game is closed', JSON.parse(await saved()).level == 2);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); await HM('h.set({rec:{d:20}}); return 1'); r = await HM('return g');
 ok('phone: the game fits the screen and Sunset Dash is open with the record', r.isTouch && r.dashOpen && r.showDB && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await HM('h.help(2); return 1'); await q.waitForTimeout(450); cd = await card(q); ok('phone: the Sunset Dash page sits inside the screen and fits', cd && cd.l >= -1 && cd.r <= cd.iw + 1 && cd.sh <= cd.ch + 1 && cd.open == '1', cd && [cd.sh, cd.ch, cd.l, cd.r, cd.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await click(q, '[data-gp=cx-tab0]'); await q.waitForTimeout(200); cd = await card(q); ok('phone: How to play with six looks fits', cd && cd.sh <= cd.ch + 1 && cd.skFit, cd && [cd.sh, cd.ch, cd.skFit]);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await click(q, '[data-gp=cx-ok]'); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, ...mid(r.DB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on the button starts the dash', r.mode == 'd' && r.st == 'play' && r.pr == 11, r);
 await quiet(HM); await q.touchscreen.tap(...at(B, 300, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap hops forward', r.pr == 10 && r.score == 10, r);
 await q.touchscreen.tap(...at(B, ...mid(r.PB))); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap on the pause button pauses the dash', r.st == 'ready' && r.paused && r.pr == 10, r);
 await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap goes on', r.st == 'play' && r.pr == 10 && r.mode == 'd', r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
