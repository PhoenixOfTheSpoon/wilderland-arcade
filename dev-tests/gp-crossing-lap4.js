// Games Polish, lap 4: Critter Crossing (45h). Medals for Sunset Dash and Train Tracks (read from the records players already have), the Crown look,
// dusk in the dash, Tab staying inside the card with a ring, H closing the card, an old record file loading unchanged.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cross, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('crossing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cx-ok]').getBoundingClientRect(), md = c.querySelector('[data-gp=cx-dmeds],[data-gp=cx-rmeds]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), skFit:[...c.querySelectorAll('[data-sk]')].every(e => e.scrollWidth <= e.clientWidth + 1), skTxt:[...c.querySelectorAll('[data-sk]')].map(e => e.textContent).join('|'),
     med:md ? md.dataset.medal : null, got:md ? [...md.children].map(e => e.dataset.got).join('') : null, medTxt:md ? [...md.children].map(e => e.textContent).join('|') : null, medIn:md ? md.getBoundingClientRect().right <= r.right + 1 && md.getBoundingClientRect().left >= r.left - 1 : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cx-card]'));
 const click = (q, sel) => q.evaluate(s => document.querySelector(s).click(), sel);
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['crossing'] || null)`);
 const quiet = HH => HH(`h.still(); [7,8,9,10].forEach(r => h.lane(r, [])); [1,2,3,4,5].forEach(r => h.lane(r, [200])); h.set({pickup:{x:40, kind:'slow', t:999}, fly:null}); return 1`);
 const ups = async (q, n) => { for (let i = 0; i < n; i++) { await q.keyboard.press('ArrowUp'); await q.waitForTimeout(45); } };
 const tab = async (n, sh) => { for (let i = 0; i < n; i++) { await p.keyboard.press(sh ? 'Shift+Tab' : 'Tab'); await p.waitForTimeout(50); } return H('return [g.foc, g.fv]'); };
 const src = require('fs').readFileSync(__dirname + '/../games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('crossing'"), src.indexOf('// ================= TIMBER STACK'));
 ok('no emoji or symbol characters in the game code', !/\p{Extended_Pictographic}|[\u2600-\u27BF\u25A0-\u25FF]/u.test(blk));
 // ---- a new player ----
 await open(p, app); let B = await box(p), r = await H('return g'), cd, f;
 ok('new player: no medals, no crown, the limits', r.medD == 0 && r.medR == 0 && !r.crown && r.DMED.join() == '5,8,12' && r.RMED.join() == '2,3,5' && r.dusk == 0, r);
 await p.keyboard.press('h'); await p.waitForTimeout(450); cd = await card(p);
 ok('H opens How to play: seven looks on one line that fit, the Crown is shut and says Gold medal, the card fits', cd && cd.sks == 'plain1,spots0,lily0,star0,cap0,band0,crown0' && cd.skFit && /Gold medal$/.test(cd.skTxt) && cd.sh <= cd.ch + 1 && !cd.emoji, cd && [cd.sks, cd.skFit, cd.skTxt, cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 f = await tab(1); ok('Tab lands on the first tab with a ring', f[0] == 'cx-tab0' && f[1], f);
 f = await tab(4); ok('Tab walks the tabs and the one open look, shut looks are skipped', f[0] == 'sk:plain', f);
 f = await tab(1); ok('then Got it', f[0] == 'cx-ok', f); f = await tab(1); ok('and round to the first tab: Tab stays inside the card', f[0] == 'cx-tab0' && f[1], f);
 f = await tab(1, true); ok('Shift+Tab goes back to Got it', f[0] == 'cx-ok', f);
 f = await tab(4, true); ok('Shift+Tab again', f[0] == 'cx-tab1', f);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); cd = await card(p);
 ok('Enter on the ringed tab opens Train Tracks: three empty medal places, it fits', r.helpPage == 1 && r.foc == 'cx-tab1' && cd.med == '0' && cd.got == '000' && /Bronze: reach level 2\|Silver: reach level 3\|Gold: reach level 5/.test(cd.medTxt) && cd.medIn && /gold medal earns the Crown/.test(cd.txt) && cd.sh <= cd.ch + 1, cd && [cd.med, cd.got, cd.medTxt, cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 f = await tab(3); ok('the shut Start button is skipped (tabs 2 and 3, then Got it)', f[0] == 'cx-ok', f);
 await H('h.help(2); return 1'); await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H closes the card', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(450); ok('H opens it again', await hasCard(p)); await p.keyboard.press('H'); await p.waitForTimeout(150); ok('a capital H closes it too and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(2); return 1'); await p.waitForTimeout(450); cd = await card(p);
 ok('Sunset Dash page for a new player: three empty medal places, it fits', cd && cd.med == '0' && cd.got == '000' && /Bronze: 5 dens\|Silver: 8 dens\|Gold: 12 dens/.test(cd.medTxt) && cd.medIn && cd.sh <= cd.ch + 1, cd && [cd.medTxt, cd.sh, cd.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape still leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // ---- an old record file (as lap 3 left it) ----
 const OLD = JSON.stringify({bs:1200, bl:3, d:20, f:2, lv:2, g:4, p:1, rb:900, rl:3, rd:9, rv:2, rg:2, db:1500, dd:9, dg:3, sk:'band'});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(s => localStorage.setItem('wl-cross-rec', s), OLD);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); B = await box(p); r = await H('return g');
 ok('an old record file loads unchanged: silver on both from the old records, the Headband kept', r.medD == 2 && r.medR == 2 && !r.crown && r.look == 'band' && JSON.stringify(r.rec) == OLD, r.rec);
 ok('and it is not rewritten by opening the game', (await p.evaluate(() => localStorage.getItem('wl-cross-rec'))) == OLD);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.help(2); return 1'); await p.waitForTimeout(450); cd = await card(p);
 ok('the Sunset Dash page shows bronze and silver, it fits', cd.med == '2' && cd.got == '110' && cd.sh <= cd.ch + 1, cd && [cd.med, cd.got, cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-tab1]'); await p.waitForTimeout(200); cd = await card(p); ok('the Train Tracks page shows bronze and silver, it fits', cd.med == '2' && cd.got == '110' && cd.sh <= cd.ch + 1, cd && [cd.med, cd.got, cd.sh, cd.ch]);
 await click(p, '[data-gp=cx-tab0]'); await p.waitForTimeout(200); cd = await card(p); ok('How to play: four looks open, the Crown shut, the row fits', cd.sks == 'plain1,spots1,lily0,star0,cap1,band1,crown0' && cd.skFit && cd.sh <= cd.ch + 1, cd && [cd.sks, cd.skFit, cd.sh, cd.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(450);
 // ---- a dash: dusk, the gold medal, the Crown ----
 const tix0 = await tix(), live0 = await live();
 ok('the dash starts', (await H('return h.dash()')) === true); r = await H('return g'); ok('full sun at the start', r.dusk < .02 && r.medUp == 0, r.dusk);
 await H('h.set({dashT:30}); return 1'); r = await H('return g'); ok('the dusk follows the clock', Math.abs(r.dusk - .6) < .02, r.dusk);
 await H('h.set({dashT:8}); return 1'); await p.waitForTimeout(250); r = await H('return g'); ok('nearly dark in the last seconds', r.dusk > .87, r.dusk);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 for (let k = 0; k < 11; k++) { await quiet(H); await H(`h.set({dens:[0,0,0,0,0], pr:11, px:240, dashT:60}); return 1`); await ups(p, 11); await p.waitForTimeout(80); if (k == 9) { r = await H('return g'); ok('10 dens (the old best was 9): still silver, no medal banner', r.crossed == 10 && r.rec.dd == 10 && r.medD == 2 && r.medUp == 0 && ![r.ban, ...r.banQ].some(t => /MEDAL/.test(t)), r); } }
 await quiet(H); await H(`h.set({dens:[0,0,0,0,0], pr:11, px:240, dashT:60}); return 1`); await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('the 12th den of one dash is the gold medal, and the Crown is put on', r.crossed == 12 && r.rec.dd == 12 && r.medD == 3 && r.medUp == 3 && r.crown && r.rec.sk == 'crown' && r.look == 'crown' && [r.ban, ...r.banQ].includes('GOLD MEDAL') && [r.ban, ...r.banQ].includes('NEW LOOK: CROWN'), r);
 ok('the points are the old rule (12 crossings of 110 + 100)', r.score == 12*210 && r.rec.db == 12*210, r.score);
 ok('the arcade score and the tickets did not move, the dash is no save', (await live()) == live0 && (await tix()) == tix0 && (await H('return h.snapNow()')) === null, [await live(), live0]);
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 await H('h.set({dashT:.3}); return 1'); await p.waitForTimeout(700); r = await H('return g'); ok('time up: the end screen', r.st == 'dead' && r.mode == 'd' && r.medUp == 3 && r.rec.dg == 4, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({dashT:.2}); return 1'); await p.waitForTimeout(1200); r = await H('return g');
 ok('a worse dash lowers nothing: the medal, the record and the Crown stay', r.st == 'dead' && r.rec.dd == 12 && r.medD == 3 && r.medUp == 0 && r.rec.db == 12*210 && r.look == 'crown', r.rec);
 await H('h.back(); return 1'); r = await H('return g');
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 // ---- Train Tracks: gold at level 5 ----
 ok('Train Tracks starts', (await H('return h.rail()')) === true && (await H('return g.mode')) == 'r');
 await H('h.set({level:4}); return 1'); await quiet(H); await H('h.set({dens:[1,1,0,1,1], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(150); r = await H('return g');
 ok('reaching level 5 on Train Tracks is the gold medal there (no second Crown banner)', r.level == 5 && r.rec.rl == 5 && r.medR == 3 && r.medUp == 3 && [r.ban, ...r.banQ].includes('GOLD MEDAL') && ![r.ban, ...r.banQ].includes('NEW LOOK: CROWN') && r.dusk == 0, r);
 ok('still nothing paid', (await live()) == live0 && (await tix()) == tix0);
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); r = await H('return g'); ok('the train run ends when the lives are gone', r.st == 'dead' && r.mode == 'r', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await H('h.set({overT:0}); h.back(); return 1');
 await H('h.help(0); return 1'); await p.waitForTimeout(450); cd = await card(p); ok('the Crown is open and picked in the card', /crown1$/.test(cd.sks) && /Crown$/.test(cd.skTxt) && cd.skFit && cd.sh <= cd.ch + 1, cd && [cd.sks, cd.skTxt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(450);
 // ---- the road as before, save, reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await ups(p, 3); r = await H('return g');
 ok('Critter Crossing plays and scores as before, no dusk, no medal', r.mode == 'c' && r.st == 'play' && r.score == 30 && (await live()) == 30 && r.dusk == 0 && r.medUp == 0, [r.score, await live()]);
 await H('h.set({level:2, dens:[1,0,1,0,0], lives:3}); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const sv = JSON.parse(await saved()); ok('closing saves the game with the same eight fields', sv && sv.level == 2 && sv.lives == 3 && sv.dens.join('') == '10100' && Object.keys(sv).sort().join() == 'crossed,dens,flies,level,lives,lostN,score,shieldN', sv);
 const recNow = JSON.parse(await p.evaluate(() => localStorage.getItem('wl-cross-rec')));
 ok('the record file gained no field (only sk changed its value)', Object.keys(recNow).sort().join() == Object.keys(JSON.parse(OLD)).sort().join() && recNow.sk == 'crown' && recNow.bs == 1200 && recNow.d == 20, recNow);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game, the medals and the Crown come back', r.st == 'ready' && r.resumed && r.level == 2 && r.lives == 3 && r.dens.join('') == '10100' && r.look == 'crown' && r.medD == 3 && r.medR == 3 && r.rec.dd == 12, r);
 // a broken record never gives a medal
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('wl-cross-rec', JSON.stringify({dd:'lots', rl:-4, sk:'crown', bs:50})));
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('broken medal records read as no medal and the plain look', r.medD == 0 && r.medR == 0 && !r.crown && r.look == 'plain', r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); await HM('h.set({rec:{d:20, dd:9, rl:5, lv:1}}); return 1'); r = await HM('return g');
 ok('phone: the game fits the screen, medals read', r.isTouch && r.medD == 2 && r.medR == 3 && r.crown && B.x >= -1 && B.x + B.w <= B.iw + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await HM('h.help(0); return 1'); await q.waitForTimeout(450); cd = await card(q); ok('phone: How to play with seven looks fits', cd && cd.l >= -1 && cd.r <= cd.iw + 1 && cd.sh <= cd.ch + 1 && cd.skFit && /crown1$/.test(cd.sks), cd && [cd.sh, cd.ch, cd.skFit, cd.sks]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await click(q, '[data-gp=cx-tab2]'); await q.waitForTimeout(250); cd = await card(q); ok('phone: the Sunset Dash page with its medals fits', cd && cd.sh <= cd.ch + 1 && cd.medIn && cd.got == '110', cd && [cd.sh, cd.ch, cd.got]);
 await click(q, '[data-gp=cx-tab1]'); await q.waitForTimeout(250); cd = await card(q); ok('phone: the Train Tracks page with its medals fits', cd && cd.sh <= cd.ch + 1 && cd.medIn && cd.got == '111', cd && [cd.sh, cd.ch, cd.got]);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await click(q, '[data-gp=cx-ok]'); await q.waitForTimeout(450);
 await q.touchscreen.tap(...at(B, ...mid(r.DB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on the button starts the dash', r.mode == 'd' && r.st == 'play' && r.pr == 11, r);
 await quiet(HM); await q.touchscreen.tap(...at(B, 300, 200)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap hops forward', r.pr == 10 && r.score == 10, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
