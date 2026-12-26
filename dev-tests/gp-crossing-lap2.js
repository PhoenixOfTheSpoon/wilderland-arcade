// Games Polish, lap 2: Critter Crossing (41o). Train Tracks (a second map with its own records, never the arcade score), the track lamp, the Conductor look,
// the pause button and the pause on leaving the window, the checked save, the card's two pages and its first 0.35 s, splashes and dust.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cross, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('crossing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cx-ok]').getBoundingClientRect(), s = c.querySelector('[data-gp=cx-rstart]'), n = c.querySelector('[data-gp=cx-rnote]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), open:s ? s.dataset.open : null, go:s ? s.textContent : null, note:n ? n.textContent : null, pics:c.querySelectorAll('[data-gp=cx-rpic] canvas').length, rrec:[...c.querySelectorAll('[data-rrec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cx-card]'));
 const click = (q, sel) => q.evaluate(s => document.querySelector(s).click(), sel);
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['crossing'] || null)`);
 // a quiet board: nothing moves, rows 7 to 10 are empty, every river lane has one raft under column 240
 const quiet = HH => HH(`h.still(); [7,8,9,10].forEach(r => h.lane(r, [])); [1,2,3,4,5].forEach(r => h.lane(r, [200])); h.set({pickup:{x:40, kind:'slow', t:999}, fly:null}); return 1`);
 const ups = async (q, n) => { for (let i = 0; i < n; i++) { await q.keyboard.press('ArrowUp'); await q.waitForTimeout(60); } };
 const src = require('fs').readFileSync(__dirname + '/../games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('crossing'"), src.indexOf('// ================= TIMBER STACK'));
 ok('no emoji or symbol characters in the game code', !/\p{Extended_Pictographic}|[\u2600-\u27BF\u25A0-\u25FF]/u.test(blk));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen in Critter Crossing, Train Tracks locked, its button shown', r.st == 'ready' && r.mode == 'c' && !r.railOpen && r.showRB && !r.bad, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the locked button opens the card's second page
 await p.mouse.click(...at(B, ...mid(r.RB))); await p.waitForTimeout(150); r = await H('return g'); let cd = await card(p);
 ok('the locked Train Tracks button opens its page and does not start anything', r.st == 'ready' && r.mode == 'c' && r.helpOpen && r.helpPage == 1 && cd && cd.open == '0' && /Locked: finish level 1/.test(cd.note) && /lamp/.test(cd.txt) && /own best score/.test(cd.txt) && cd.pics == 3 && cd.rrec == '0|0|0|0|0' && !cd.emoji, {r, cd});
 ok('the Train Tracks page fits without scrolling', cd && cd.sh <= cd.ch + 1 && cd.okVis, cd && [cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-ok]'); await p.waitForTimeout(80); ok('a press in the first 0.35 s of the card does nothing', await hasCard(p));
 await p.waitForTimeout(400); await click(p, '[data-gp=cx-rstart]'); await p.waitForTimeout(100); r = await H('return g'); ok('Start does nothing while locked', r.mode == 'c' && r.st == 'ready' && r.helpOpen, r);
 await click(p, '[data-gp=cx-tab0]'); await p.waitForTimeout(150); r = await H('return g'); cd = await card(p);
 ok('the How to play tab shows the first page: five looks, the pause line, it fits', r.helpPage == 0 && cd && cd.sks == 'plain1,spots0,lily0,star0,cap0,band0,crown0' && /round button by your score pauses/.test(cd.txt) && cd.sh <= cd.ch + 1, cd && [cd.sks, cd.sh, cd.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // play: dust, pause
 const tix0 = await tix();
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(300); await quiet(H); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(40); r = await H('return g');
 ok('a hop on land leaves two dust puffs', r.st == 'play' && r.pr == 10 && r.puffs == 2, r);
 await p.waitForTimeout(500); ok('the puffs go away', (await H('return g.puffs')) == 0);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.PB))); await p.waitForTimeout(120); r = await H('return g'); const snapP = await H('return h.snapNow()');
 ok('the pause button pauses: the PAUSED screen, no hop, the game is a save', r.st == 'ready' && r.paused && r.resumed && r.pr == 10 && r.score == 10 && snapP && snapP.score == 10 && snapP.level == 1 && !r.showRB, {r, snapP});
 const t1 = r.time; await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g'); ok('a key in the first moment of the pause does not go on, and nothing moves', r.st == 'ready' && r.time == t1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space goes on where it was', r.st == 'play' && !r.paused && r.pr == 10 && r.px == 240 && r.score == 10 && r.time > t1, r);
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(80); r = await H('return g'); ok('leaving the window pauses', r.st == 'ready' && r.paused, r);
 await p.waitForTimeout(400); await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(150); r = await H('return g'); ok('a click goes on and does not hop', r.st == 'play' && r.pr == 10, r);
 // splash
 await H('h.lane(5, []); h.set({pr:5, px:240}); return 1'); await p.waitForTimeout(60); r = await H('return g'); ok('a miss in the river makes a splash', r.deadMsg == 'SPLASH' && r.sparks == 8, r);
 await p.waitForTimeout(1100); await quiet(H);
 // finish level 1: Train Tracks opens
 await H('h.set({dens:[1,1,0,1,1], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(150); r = await H('return g');
 ok('finishing level 1 opens Train Tracks and says so', r.level == 2 && r.rec.lv == 1 && r.railOpen && [r.ban, ...r.banQ].includes('TRAIN TRACKS OPEN'), r);
 ok('the arcade score follows Critter Crossing', (await live()) == r.score, [await live(), r.score]);

 ok('Train Tracks cannot start during a game', (await H('return h.rail()')) === false && (await H('return g.mode')) == 'c');
 await H('h.pause(); return 1'); ok('nor over a paused game', (await H('return h.rail()')) === false);
 await H('h.help(1); return 1'); await p.waitForTimeout(450); cd = await card(p); ok('the page says to finish the game first', cd && cd.open == '0' && /Finish the game you are in first/.test(cd.note), cd);
 await click(p, '[data-gp=cx-ok]'); await p.waitForTimeout(100); await p.keyboard.press(' '); await p.waitForTimeout(150);
 // end the classic game, then start Train Tracks from the end screen
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); r = await H('return g');
 ok('the classic game ends as before', r.st == 'dead' && r.rec.g == 1 && r.showRB && (await saved()) == 'null', r);
 const over = await live(), tixC = await tix(), cRec = JSON.stringify(r.rec);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.RB))); await p.waitForTimeout(200); r = await H('return g');
 ok('the Train Tracks button starts the new map: trains in rows 7 and 8, road in 9 and 10, the river as before', r.mode == 'r' && r.st == 'play' && r.score == 0 && r.level == 1 && r.lanes.map(l => l[0] + l[1]).join() == '1log,2turtle,3log,4log,5turtle,7train,8train,9tractor,10racer' && r.ban == 'TRAIN TRACKS', r);
 ok('a Train Tracks run is not the saved game', (await H('return h.snapNow()')) === null);
 await p.waitForTimeout(1500); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // the lamp
 await H('h.still(); [7,8,9,10].forEach(r => h.lane(r, [])); h.laneSet(7, [{x:480 + 600}]); h.set({sp:[7, 250]}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('the lamp is off while the train is far away', !r.warn[7] && !r.warn[8], r.warn);
 await H('h.laneSet(7, [{x:480 + 200}]); return 1'); await p.waitForTimeout(120); r = await H('return g'); ok('the lamp is on before the train comes', r.warn[7] === true && !r.warn[8], r.warn);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.still(); h.laneSet(7, [{x:120}]); return 1'); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 const L0 = (await H('return g.lives'));
 await H('h.set({pr:8, px:240}); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(80); r = await H('return g'); ok('a train costs a life like a car', r.deadMsg == 'TOOT TOOT' && r.lives == L0 - 1 && r.st == 'play', r);
 await p.waitForTimeout(1100);
 // a den on Train Tracks: own records only
 await quiet(H); await H('h.set({pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('a den on Train Tracks: 10 a row and 100 for the den (after the 10 from the row before the train), in its own records', r.score == 220 && r.rec.rd == 1 && r.rec.rb == 220 && r.rec.rl == 1 && r.rec.d == JSON.parse(cRec).d && r.rec.bs == JSON.parse(cRec).bs, r);
 ok('the arcade score and the tickets did not move', (await live()) == over && (await tix()) == tixC, [await live(), over, await tix(), tixC]);
 // pause on Train Tracks is not a save
 await H('h.pause(); return 1'); r = await H('return g'); ok('a paused Train Tracks run is still not a save', r.paused && (await H('return h.snapNow()')) === null && !r.showRB, r);
 await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(120);
 // finish a Train Tracks level: the Conductor look
 await quiet(H); await H('h.set({dens:[1,1,0,1,1], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(150); r = await H('return g');
 ok('a finished Train Tracks level: level 2, its own count, the Conductor look, the classic counts untouched', r.level == 2 && r.rec.rv == 1 && r.rec.lv == 1 && r.rec.sk == 'cap' && r.look == 'cap' && [r.ban, ...r.banQ].includes('NEW LOOK: CONDUCTOR') && r.rec.rl == 2 && r.lanes.some(l => l[1] == 'train'), r);
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 // the end of a Train Tracks run, and back
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); r = await H('return g');
 ok('a Train Tracks run ends on its own end screen: own games count, classic one untouched', r.st == 'dead' && r.mode == 'r' && r.rec.rg == 1 && r.rec.g == 1 && (await live()) == over && (await saved()) == 'null', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space plays Train Tracks again', r.st == 'play' && r.mode == 'r' && r.score == 0, r);
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900);
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.RB))); await p.waitForTimeout(200); r = await H('return g');
 ok('Back to the road gives the Critter Crossing start screen', r.mode == 'c' && r.st == 'ready' && !r.resumed && r.lanes.map(l => l[1]).join() == 'log,turtle,log,log,turtle,truck,car,tractor,racer', r);
 await H('h.help(1); return 1'); await p.waitForTimeout(450); cd = await card(p); ok('the page shows the Train Tracks records and an open Start', cd && cd.open == '1' && cd.note == '' && /^\d{3}\|2\|2\|1\|2$/.test(cd.rrec) && cd.sh <= cd.ch + 1, cd);
 await click(p, '[data-gp=cx-tab0]'); await p.waitForTimeout(150); cd = await card(p); ok('the Conductor look is open and picked', cd && /cap1,band0,crown0$/.test(cd.sks), cd && cd.sks);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-tab1]'); await p.waitForTimeout(150); await click(p, '[data-gp=cx-rstart]'); await p.waitForTimeout(200); r = await H('return g'); ok('Start on the page starts Train Tracks', r.mode == 'r' && r.st == 'play' && !r.helpOpen, r);
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); await H('h.back(); return 1');
 // classic after Train Tracks, save, reload
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await ups(p, 3); r = await H('return g');
 ok('Critter Crossing after Train Tracks plays and scores as before', r.mode == 'c' && r.st == 'play' && r.score == 30 && (await live()) == 30, [r.score, await live()]);
 await H('h.set({level:2, dens:[1,0,1,0,0], lives:3}); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const sv = JSON.parse(await saved()); ok('closing saves the game', sv && sv.level == 2 && sv.score == 30 && sv.lives == 3 && sv.dens.join('') == '10100', sv);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game, the records and the look come back', r.st == 'ready' && r.resumed && r.level == 2 && r.score == 30 && r.lives == 3 && r.dens.join('') == '10100' && r.look == 'cap' && r.rec.rb >= 220 && r.rec.rv == 1 && r.railOpen && !r.showRB, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('a waiting game is still the save when the game is closed', JSON.parse(await saved()).score == 30);
 // saves that fail the check
 const bad = {level:2, score:'lots', lives:3, dens:[1,0,0,0,0], extra:'keep me'};
 await p.evaluate(`(()=>{ const a = ${app}; a.P.saves = a.P.saves || {}; a.P.saves.crossing = ${JSON.stringify(bad)}; })()`); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('a save with a broken score is not loaded', r.st == 'ready' && !r.resumed && r.bad && r.score == 0 && r.level == 1, r);
 ok('it is handed back as it was', JSON.stringify(await H('return h.snapNow()')) == JSON.stringify(bad));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('and is still there after closing', (await saved()) == JSON.stringify(bad), await saved());
 await open(p, app); await resume(p); await p.waitForTimeout(800); await H('h.rail(); return 1'); r = await H('return g'); ok('Train Tracks keeps handing it back too', r.mode == 'r' && JSON.stringify(await H('return h.snapNow()')) == JSON.stringify(bad), r);
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); await H('h.back(); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('a new Critter Crossing game replaces it', r.st == 'play' && r.mode == 'c' && !r.bad && (await H('return h.snapNow()')).score === 0, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(`(()=>{ const a = ${app}; a.P.saves.crossing = {level:3, score:4321, lives:2, dens:[0,1,0,0,1], shieldN:1}; })()`); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('a snapshot from before this build loads unchanged', r.resumed && r.level == 3 && r.score == 4321 && r.lives == 2 && r.dens.join('') == '01001' && r.shieldN == 1 && !r.bad, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); await HM('h.set({rec:{lv:1}}); return 1'); r = await HM('return g');
 ok('phone: the game fits the screen and Train Tracks is open with the record', r.isTouch && r.railOpen && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await HM('h.help(1); return 1'); await q.waitForTimeout(450); cd = await card(q); ok('phone: the Train Tracks page sits inside the screen and fits', cd && cd.l >= -1 && cd.r <= cd.iw + 1 && cd.sh <= cd.ch + 1 && cd.open == '1', cd && [cd.sh, cd.ch, cd.l, cd.r, cd.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await click(q, '[data-gp=cx-ok]'); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, ...mid(r.RB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on the button starts Train Tracks', r.mode == 'r' && r.st == 'play' && r.pr == 11, r);
 await quiet(HM); await q.touchscreen.tap(...at(B, 300, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap hops forward', r.pr == 10 && r.score == 10, r);
 await q.touchscreen.tap(...at(B, ...mid(r.PB))); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap on the pause button pauses and does not hop', r.st == 'ready' && r.paused && r.pr == 10, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap goes on', r.st == 'play' && r.pr == 10, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
