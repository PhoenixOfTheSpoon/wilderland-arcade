// Games Polish, lap 5: Critter Crossing (47d). Six medals read from the records players already have, a Medals page (fourth tab),
// Hedge Lanterns for 6 medal points, Give up (pill or G) on the pause screen of Train Tracks and Sunset Dash, a banner queue of five.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cross, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('crossing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cx-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cx-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cx-ok]').getBoundingClientRect(), tb = [...c.querySelectorAll('[data-gp^=cx-tab]')], lp = c.querySelector('[data-gp=cx-lamp]'), pts = c.querySelector('[data-gp=cx-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     tabs:tb.length, tabLine:tb.every(e => Math.abs(e.getBoundingClientRect().top - tb[0].getBoundingClientRect().top) < 1), tabFit:tb.every(e => e.scrollWidth <= e.clientWidth + 1),
     rows:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + ':' + e.dataset.m + ':' + e.dataset.v + ':' + e.dataset.on).join(' '), got:[...c.querySelectorAll('[data-md]')].map(e => [...e.querySelectorAll('[data-tier]')].map(d => d.dataset.got).join('')).join(' '),
     rowFit:[...c.querySelectorAll('[data-md]')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= r.right + 1), pts:pts ? pts.dataset.pts : null, lamp:lp ? lp.dataset.open + lp.dataset.on + (lp.dataset.live || '0') : null, lampTxt:lp ? lp.textContent : null, bad:!!c.querySelector('[data-gp=cx-mbad]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cx-card]'));
 const click = (q, sel) => q.evaluate(s => document.querySelector(s).click(), sel);
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['crossing'] || null)`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-cross-rec'));
 const quiet = HH => HH(`h.still(); [7,8,9,10].forEach(r => h.lane(r, [])); [1,2,3,4,5].forEach(r => h.lane(r, [200])); h.set({pickup:{x:40, kind:'slow', t:999}, fly:null}); return 1`);
 const ups = async (q, n) => { for (let i = 0; i < n; i++) { await q.keyboard.press('ArrowUp'); await q.waitForTimeout(45); } };
 const tab = async (n, sh) => { for (let i = 0; i < n; i++) { await p.keyboard.press(sh ? 'Shift+Tab' : 'Tab'); await p.waitForTimeout(50); } return H('return [g.foc, g.fv]'); };
 const bans = r => [r.ban, ...r.banQ];
 const src = require('fs').readFileSync(__dirname + '/../games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('crossing'"), src.indexOf('// ================= TIMBER STACK'));
 ok('no emoji or symbol characters in the game code', !/\p{Extended_Pictographic}|[\u2600-\u27BF\u25A0-\u25FF]/u.test(blk));
 // ---- a new player ----
 await open(p, app); let B = await box(p), r = await H('return g'), cd, f;
 ok('new player: six medals with their limits, no points, no lanterns', r.MDS.map(e => e.k + '=' + e.lim.join('/')).join(' ') == 'bs=1500/4000/8000 bl=2/4/6 d=15/50/150 f=3/10/25 dd=5/8/12 rl=2/3/5' && r.md.join('') == '000000' && r.mpts == 0 && r.LAMP_NEED == 6 && !r.lampOpen && !r.lampOn, r.MDS);
 ok('opening the game writes no record file', (await recLS(p)) == null);
 await H('h.help(3); return 1'); await p.waitForTimeout(450); cd = await card(p);
 ok('the Medals page: four tabs on one line, six rows, the side games shut, it fits', cd && cd.tabs == 4 && cd.tabLine && cd.tabFit && cd.rows == 'bs:0:0:1 bl:0:0:1 d:0:0:1 f:0:0:1 dd:0:0:0 rl:0:0:0' && cd.got == '000 000 000 000 000 000' && cd.rowFit && cd.pts == '0' && cd.sh <= cd.ch + 1 && !cd.emoji && cd.okVis, cd);
 ok('the lantern switch is shut and says what it needs', cd.lamp == '000' && /6 medal points/.test(cd.lampTxt) && /Opens with Sunset Dash/.test(cd.txt) && /Opens with Train Tracks/.test(cd.txt) && /Give up/.test(cd.txt), [cd.lamp, cd.lampTxt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-lamp]'); await p.waitForTimeout(150); r = await H('return g'); ok('a click on the shut switch does nothing', !r.lampOn && r.rec.hl === undefined && r.helpPage == 3 && (await recLS(p)) == null, r.rec);
 f = await tab(1); ok('Tab lands on the first tab', f[0] == 'cx-tab0' && f[1], f); f = await tab(4); ok('four tabs, then Got it: the shut switch is skipped', f[0] == 'cx-ok', f);
 f = await tab(1, true); ok('Shift+Tab back to the Medals tab', f[0] == 'cx-tab3', f);
 for (const pg of [0, 1, 2]) { await click(p, '[data-gp=cx-tab'+pg+']'); await p.waitForTimeout(200); cd = await card(p); ok('page '+pg+' still fits with four tabs', cd.sh <= cd.ch + 1 && cd.tabs == 4 && cd.tabLine && cd.tabFit, [cd.sh, cd.ch]); }
 await p.keyboard.press('Tab'); await p.waitForTimeout(80); f = await H('return [g.foc, g.fv]'); ok('Tab reaches the Medals tab', f[0] == 'cx-tab3', f);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); ok('Enter on it opens the Medals page and keeps the focus', r.helpPage == 3 && r.foc == 'cx-tab3', [r.helpPage, r.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(450); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // ---- medals earned in play ----
 const tix0 = await tix();
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await H('h.set({fly:2}); return 1');
 await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('the first den pays as always (110 + 100 + 200 for the firefly), no medal yet', r.score == 410 && r.crossed == 1 && r.rec.f == 1 && r.newMdN == 0 && !bans(r).some(t => /MEDAL/.test(t)) && (await live()) == 410, [r.score, bans(r)]);
 await H('h.set({rec:{f:2}}); return 1'); await quiet(H); await H('h.set({fly:2, dens:[0,0,0,0,0], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('the third firefly: BRONZE MEDAL: FIREFLY FRIEND, said once', r.rec.f == 3 && r.md[3] == 1 && r.newMdN == 1 && r.newMd == 'Bronze medal: Firefly Friend' && bans(r).filter(t => t == 'BRONZE MEDAL: FIREFLY FRIEND').length == 1 && r.mpts == 1, [r.rec, bans(r), r.newMd]);
 if (shot) { await p.waitForTimeout(1500); await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)}); }
 await quiet(H); await H('h.set({dens:[0,0,0,0,0], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('the next den says no medal again', r.newMdN == 1 && bans(r).filter(t => /MEDAL/.test(t)).length <= 1, bans(r));
 // level 2: Level Climber bronze, with the level banner and TRAIN TRACKS OPEN all kept (the queue holds five)
 await p.waitForTimeout(2600); await quiet(H); await H('h.set({dens:[1,1,0,1,1], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(120); r = await H('return g');
 ok('finishing level 1 past 1,500 points: the level banner, TRAIN TRACKS OPEN and both bronze medals are all said (the queue holds five)', r.level == 2 && r.md[1] == 1 && bans(r).some(t => /^LEVEL 2/.test(t)) && bans(r).includes('TRAIN TRACKS OPEN') && bans(r).includes('BRONZE MEDAL: LEVEL CLIMBER') && bans(r).includes('BRONZE MEDAL: HIGH HOPPER') && r.newMdN == 3, bans(r));
 // a high score: silver straight away, lanterns at the sixth point
 await H('h.set({rec:{d:49, f:9, bl:4}, quiet:1}); return 1'); r = await H('return g'); ok('records set for the test: 5 points, no lanterns', r.mpts == 5 && !r.lampOn && r.rec.hl === undefined, [r.mpts, r.md]);
 await p.waitForTimeout(9500);   /* let the four banners of level 2 play out, so the queue has room */ await quiet(H); await H('h.set({fly:2, dens:[0,0,0,0,0], pr:11, px:240}); return 1'); await ups(p, 11); await p.waitForTimeout(150); r = await H('return g');
 ok('den 50 and firefly 10 in one hop: the medals are said, the sixth point lights the Hedge Lanterns', r.rec.d == 50 && r.rec.f == 10 && r.md.join('') == '122200' && r.mpts == 7 && r.lampOpen && r.lampOn && r.rec.hl === 1 && r.lampNew && bans(r).includes('SILVER MEDAL: DEN FINDER') && bans(r).includes('SILVER MEDAL: FIREFLY FRIEND') && bans(r).includes('HEDGE LANTERNS ARE LIT'), [r.md, r.mpts, r.rec, bans(r)]);
 ok('written at once', JSON.parse(await recLS(p)).hl === 1 && JSON.parse(await recLS(p)).d == 50);
 if (shot) { await p.waitForTimeout(400); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 await p.waitForTimeout(9000); await H('h.set({score:3990, pr:11, px:240}); return 1'); await quiet(H); await ups(p, 1); await p.waitForTimeout(100); r = await H('return g');
 ok('4,000 points: SILVER MEDAL: HIGH HOPPER', r.score == 4000 && r.md[0] == 2 && r.rec.bs == 4000 && bans(r).includes('SILVER MEDAL: HIGH HOPPER') && r.mpts == 8, [r.score, r.md, bans(r)]);
 ok('the arcade score follows as always', (await live()) == 4000, [await live()]);
 // G does nothing in Critter Crossing, in play or paused
 await p.keyboard.press('g'); await p.waitForTimeout(80); r = await H('return g'); ok('G does nothing in play', r.st == 'play' && !r.gave, r.st);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g'); ok('Enter pauses, no Give up on the road', r.st == 'ready' && r.paused && !r.gbShow, r);
 await p.keyboard.press('g'); await p.waitForTimeout(80); await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(150); r = await H('return g');
 ok('G is refused there and a click where the pill would be just goes on', !r.gave && r.st == 'play', r.st);
 // out of lives: the end screen
 await quiet(H); await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(900); r = await H('return g');
 ok('the game ends as always', r.st == 'dead' && r.mode == 'c' && r.newMdN >= 4 && r.lampNew && !r.gave, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(900); ok('tickets are paid for the score as always', (await tix()) > tix0, [await tix(), tix0]);
 // ---- the Medals page with medals, the switch ----
 await H('h.help(3); return 1'); await p.waitForTimeout(450); cd = await card(p);
 ok('the Medals page shows them and fits', cd.rows.startsWith('bs:2:4000:1 bl:2:4:1 d:2:5') && cd.got.startsWith('110 110 110 110') && cd.pts == '8' && cd.lamp == '111' && /Hedge Lanterns: on/.test(cd.lampTxt) && cd.rowFit && cd.sh <= cd.ch + 1, cd);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await click(p, '[data-gp=cx-lamp]'); await p.waitForTimeout(200); cd = await card(p); r = await H('return g');
 ok('a click switches the lanterns off and stays on the page', cd.lamp == '101' && /off/.test(cd.lampTxt) && !r.lampOn && r.rec.hl === 0 && r.helpPage == 3 && r.mpts == 8, [cd.lamp, r.rec.hl]);
 f = await tab(6); ok('Tab reaches the open switch', f[0] == 'cx-lamp' && f[1], f);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); cd = await card(p); r = await H('return g'); ok('Enter switches them on again and keeps the focus', cd && cd.lamp == '111' && r.lampOn && r.rec.hl === 1 && r.foc == 'cx-lamp', [cd && cd.lamp, r.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(450);
 // ---- Give up in Train Tracks ----
 const rec1 = JSON.parse(await recLS(p)), tix1 = await tix();
 ok('Train Tracks starts', (await H('return h.rail()')) === true); await quiet(H); await ups(p, 3); r = await H('return g'); ok('three rows on the tracks', r.mode == 'r' && r.score == 30, r.score);
 await p.keyboard.press('g'); await p.waitForTimeout(80); ok('G does nothing while playing', (await H('return g.st')) == 'play');
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g'); ok('paused: the Give up pill is there', r.st == 'ready' && r.paused && r.gbShow, r);
 await p.keyboard.press('g'); await p.waitForTimeout(60); r = await H('return g'); ok('G inside the 0.35 s guard is refused', r.st == 'ready' && !r.gave, r.st);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('g'); await p.waitForTimeout(120); await p.keyboard.press('g'); await p.waitForTimeout(120);   /* 49s: Give up is asked twice */ r = await H('return g');
 ok('G gives up: RUN STOPPED, nothing counted as finished', r.st == 'dead' && r.gave && r.mode == 'r' && (r.rec.rg || 0) == (rec1.rg || 0) && r.rec.rb == 30 && !r.gbShow, r.rec);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('an impatient Space does not skip the end screen', (await H('return g.st')) == 'dead');
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space then starts a new Train Tracks run, gave is cleared', r.st == 'play' && r.mode == 'r' && !r.gave && r.score == 0, r);
 await p.mouse.click(...at(B, ...mid(r.PB))); await p.waitForTimeout(500); r = await H('return g'); ok('the round button pauses', r.st == 'ready' && r.paused && r.gbShow, r.st);
 await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(150); await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(150); r = await H('return g'); ok('a click on the pill gives up', r.st == 'dead' && r.gave && (r.rec.rg || 0) == (rec1.rg || 0), r);
 await H('h.set({overT:0}); h.back(); return 1');
 // ---- Give up in Sunset Dash, and a dash medal counting for the points ----
 await H('h.set({rec:{d:60}, quiet:1}); return 1'); ok('the dash starts', (await H('return h.dash()')) === true);
 for (let k = 0; k < 5; k++) { await quiet(H); await H('h.set({dens:[0,0,0,0,0], pr:11, px:240, dashT:60}); return 1'); await ups(p, 11); await p.waitForTimeout(80); } r = await H('return g');
 ok('five dens in a dash: the old bronze banner, and the point counts on the Medals page', r.rec.dd == 5 && r.md[4] == 1 && r.medUp == 1 && bans(r).includes('BRONZE MEDAL') && !bans(r).some(t => /LANTERN/.test(t)) && r.mpts == 9, [r.md, r.mpts, bans(r)]);
 const dT = r.dashT; await p.keyboard.press('Enter'); await p.waitForTimeout(600); r = await H('return g'); ok('paused: the clock stands still, the pill is there', r.paused && r.gbShow && Math.abs(r.dashT - dT) < .3, [r.dashT, dT]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('G'); await p.waitForTimeout(120); await p.keyboard.press('G'); await p.waitForTimeout(120); r = await H('return g'); ok('a capital G gives up: DASH STOPPED, the dash is not counted, its records stay', r.st == 'dead' && r.gave && r.mode == 'd' && (r.rec.dg || 0) == (rec1.dg || 0) && r.rec.dd == 5 && r.rec.db == 5*210, r.rec);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 ok('the side games paid nothing', (await tix()) == tix1 && (await H('return h.snapNow()')) === null, [await tix(), tix1]);
 await H('h.set({overT:0}); h.back(); return 1');
 // ---- the road again, save, reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await ups(p, 2); await H('h.set({level:2}); return 1'); await quiet(H); await H('h.set({dens:[1,0,1,0,0], lives:3}); return 1'); await p.waitForTimeout(300);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 const sv = JSON.parse(await saved()); ok('closing saves the game with the same eight fields', sv && sv.level == 2 && sv.lives == 3 && sv.dens.join('') == '10100' && Object.keys(sv).sort().join() == 'crossed,dens,flies,level,lives,lostN,score,shieldN', sv);
 const rec2 = JSON.parse(await recLS(p)); ok('the record file gained one field, hl', rec2.hl === 1 && Object.keys(rec2).filter(k => !['bs','bl','d','f','lv','g','p','rb','rl','rd','rv','rg','db','dd','dg','sk','hl'].includes(k)).length == 0, rec2);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the saved game, the medals and the lanterns come back, nothing is announced', r.st == 'ready' && r.resumed && r.level == 2 && r.lives == 3 && r.dens.join('') == '10100' && r.mpts == 9 && r.lampOn && r.newMdN == 0 && !r.lampNew && !bans(r).some(t => /MEDAL|LANTERN/.test(t)), r);
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await ups(p, 2); r = await H('return g'); ok('playing on announces no old medal', r.st == 'play' && r.newMdN == 0 && !bans(r).some(t => /MEDAL|LANTERN/.test(t)), bans(r));
 // ---- an old record file (as lap 4 left it) loads unchanged ----
 const OLD = JSON.stringify({bs:1200, bl:3, d:20, f:2, lv:2, g:4, p:1, rb:900, rl:3, rd:9, rv:2, rg:2, db:1500, dd:9, dg:3, sk:'band'});
 await H('h.set({lives:1, pr:11, px:240}); h.lane(10, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(1800);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(s => localStorage.setItem('wl-cross-rec', s), OLD);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); B = await box(p); r = await H('return g');
 ok('an old record file loads unchanged: 6 points from old records, lanterns on without a new field', JSON.stringify(r.rec) == OLD && r.md.join('') == '011022' && r.mpts == 6 && r.lampOn && r.look == 'band', [r.md, r.mpts, r.rec]);
 ok('and it is not rewritten by opening the game', (await recLS(p)) == OLD);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(250); await quiet(H); await ups(p, 3); r = await H('return g'); ok('old bests are never announced', r.newMdN == 0 && !r.lampNew && !bans(r).some(t => /MEDAL|LANTERN/.test(t)) && r.rec.hl === undefined, bans(r));
 await H('h.set({lives:1, pr:8, px:240}); h.lane(7, [220]); return 1'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(1800);
 // ---- an unreadable record file ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('wl-cross-rec', '{not json'));
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g');
 ok('an unreadable record file: no medals, no lanterns, and it is left as it was', r.recBad && r.mpts == 0 && !r.lampOn && (await recLS(p)) == '{not json', [r.recBad, r.mpts]);
 await H('h.help(3); return 1'); await p.waitForTimeout(450); cd = await card(p); ok('the Medals page says so and fits', cd.bad && cd.pts == '0' && cd.sh <= cd.ch + 1, [cd.bad, cd.sh, cd.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); await HM('h.set({rec:{bs:4200, bl:4, d:20, f:3, dd:9, rl:5, lv:1}, quiet:1}); return 1'); r = await HM('return g');
 ok('phone: the game fits the screen, medals read', r.isTouch && r.md.join('') == '221123' && r.mpts == 11 && r.lampOn && B.x >= -1 && B.x + B.w <= B.iw + 1, [r.md, B]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await HM('h.help(3); return 1'); await q.waitForTimeout(450); cd = await card(q); ok('phone: the Medals page fits', cd && cd.l >= -1 && cd.r <= cd.iw + 1 && cd.sh <= cd.ch + 1 && cd.rowFit && cd.tabLine && cd.tabFit && cd.lamp == '111' && !/or G/.test(cd.txt), cd && [cd.sh, cd.ch, cd.rowFit, cd.tabFit]);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 for (const pg of [0, 1, 2]) { await click(q, '[data-gp=cx-tab'+pg+']'); await q.waitForTimeout(250); cd = await card(q); ok('phone: page '+pg+' fits', cd && cd.sh <= cd.ch + 1 && cd.tabLine && cd.tabFit, cd && [cd.sh, cd.ch]); }
 await click(q, '[data-gp=cx-ok]'); await q.waitForTimeout(450);
 await q.touchscreen.tap(...at(B, ...mid(r.DB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap starts the dash', r.mode == 'd' && r.st == 'play', r);
 await q.touchscreen.tap(...at(B, ...mid(r.PB))); await q.waitForTimeout(600); r = await HM('return g'); ok('phone: a tap on the round button pauses', r.paused && r.gbShow, r.st);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on Give up stops the dash', r.st == 'dead' && r.gave, r.st);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
