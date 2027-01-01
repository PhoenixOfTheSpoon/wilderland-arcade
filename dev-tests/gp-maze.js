// Games Polish, lap 1: Maze Muncher (39l). Drawn hedge maze, muncher and ghosts, How to play card, feel, hearts, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.maze, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = 456, FULL = 160;
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('maze')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(W => { const w = document.querySelector('[data-gp=mz-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/W, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; }, W);
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=mz-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=mz-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-maze-rec'));
 const snapOf = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['maze'])`);
 const src = fs.readFileSync('games-more.js', 'utf8'), i0 = src.indexOf("A.register('maze'"), blk = src.slice(i0, src.indexOf('\n}});', i0));
 ok('no emoji or symbol characters in the Maze Muncher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain look, ' + FULL + ' seeds and berries', r.st == 'ready' && !r.resumed && !r.rec.bs && r.skin == 'plain' && !r.recBad && r.dots == FULL, {st:r.st, dots:r.dots, rec:r.rec});
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, looks, no emoji', r && /How to play/.test(r.txt) && /Every seed is 10 points/.test(r.txt) && /blue ghost for 200 points/.test(r.txt) && /pauses when you leave the window/.test(r.txt) && /autumn at level 3/.test(r.txt) && r.recs == '0|0|0|0|0|0|0' &&   /* 49w: the seventh box is Best chain */  r.sks == 'plain1,cap0,fox0,gold0,blossom0,lamp0,crown0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.sk')));
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100); ok('an arrow key under the card does nothing', (await hasCard(p)) && (await H('return g.st')) == 'ready' && !(await H('return g.want')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'maze', r);
 // playing
 await H('h.hold(1); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 r = await H('return g'); ok('Space starts the game: 3 lives, level 1, the muncher at its place', r.st == 'play' && r.score == 0 && r.level == 1 && r.lives == 3 && r.pac.x == 9 && r.pac.y == 15, r);
 await H('h.help(); return 1'); ok('the card cannot open during a game', !(await hasCard(p)));
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(450); r = await H('return g');
 ok('the right arrow moves the muncher and it eats seeds (10 each, counted)', r.pac.x > 9 && r.score >= 10 && r.score == r.run[0]*10 && r.rec.dt == r.run[0] && r.dots == FULL - r.run[0], {pac:r.pac, score:r.score, run:r.run});
 await p.keyboard.press('A'); r = await H('return g'); ok('a capital A (Caps Lock) steers left', r.want && r.want[0] == -1 && r.want[1] == 0, r.want);
 await p.keyboard.press('W'); r = await H('return g'); ok('a capital W steers up', r.want && r.want[0] == 0 && r.want[1] == -1, r.want);
 // a mouse drag steers at once
 await H('h.set({pac:{x:5, y:19, dx:0, dy:0, prog:0}, want:null}); return 1');
 await p.mouse.move(...at(B, 200, 300)); await p.mouse.down(); await p.mouse.move(...at(B, 240, 304), {steps:3}); r = await H('return g'); await p.mouse.up();
 ok('dragging to the right steers right before the button is let go', r.want && r.want[0] == 1, r.want);
 await H('h.set({pac:{x:5, y:19, dx:0, dy:0, prog:0}, want:null}); return 1');
 await p.mouse.click(...at(B, 5*24 + 12, 60)); r = await H('return g'); ok('a click above the muncher steers up', r.want && r.want[1] == -1, r.want);
 // a power berry, then a blue ghost
 let s0 = (await H('return g')).score, d0 = (await H('return g')).run[0];
 await H('h.set({pac:{x:2, y:15, dx:-1, dy:0, prog:0}, want:[-1,0], ghosts:[{x:7, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}, {x:11, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}]}); return 1'); await p.waitForTimeout(350);
 r = await H('return g'); const sB = r.score;
 ok('a power berry: 50 points, the ghosts are scared, it is said and sparks fly', r.power > 5 && r.pops.includes('+50') && r.score >= s0 + 50 && r.parts >= 1, {power:r.power, pops:r.pops, score:r.score, s0});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.set({pac:{x:5, y:13, dx:0, dy:0, prog:0}, want:null, power:5, ghosts:[{x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}]}); return 1'); await p.waitForTimeout(120);
 r = await H('return g'); const sG = r.score;
 ok('a blue ghost is eaten: 200 points, counted, said', r.ghosts[0].dead == 1 && r.pops.includes('+200') && r.rec.gh == 1 && r.run[1] == 1 && r.lives == 3, {g:r.ghosts[0], pops:r.pops, rec:r.rec});
 // caught by two ghosts in the same frame: ONE life, the maze holds still, then everyone goes home
 await H('h.set({pac:{x:5, y:13, dx:0, dy:0, prog:0}, want:null, power:0, ghosts:[{x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}, {x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}]}); return 1'); await p.waitForTimeout(150);
 r = await H('return g');
 ok('two ghosts at once cost ONE life; the maze holds still, the muncher is dazed, the lives left are said', r.lives == 2 && r.hurtT > 0 && r.dazed == 1 && r.st == 'play' && r.pops.includes('2 LIVES LEFT') && r.shT > 0 && r.pac.x == 5 && r.run[2] == 1, {lives:r.lives, hurtT:r.hurtT, pops:r.pops, pac:r.pac});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(1000); r = await H('return g');
 ok('0.8 s later everyone is back at their places and play goes on', r.hurtT == 0 && r.dazed == 0 && r.pac.x == 9 && r.pac.y == 15 && r.ghosts[0].x == r.ghosts[0].sx && r.lives == 2 && r.st == 'play', {pac:r.pac, hurtT:r.hurtT});
 // the last seed of a level, and a look earned on the way
 await H('h.set({score:1990, pac:{x:5, y:15, dx:1, dy:0, prog:0}, want:[1,0], only:[[6, 15]]}); return 1'); await p.waitForTimeout(500);
 r = await H('return g');
 ok('the last seed clears the level: +10 and +500, level 2, a full maze again, said on the top hedge', r.level == 2 && r.score >= 2500 && r.score <= 2560 && (r.score - 2500) % 10 == 0 && d0 >= 0 && sB > 0 && sG > 0, {level:r.level, score:r.score});
 ok('the new level is counted and the maze is full', r.rec.lv == 1 && r.rec.bl == 2 && r.dots + (r.score - 2500)/10 == FULL && [r.ban].concat(r.banQ).some(t => /LEVEL 2: \+500/.test(t)), {rec:r.rec, dots:r.dots, ban:r.ban, banQ:r.banQ});
 ok('2,000 points earn the Acorn Cap: put on at once and said', r.skin == 'cap' && r.newSk == 'Acorn Cap' && r.rec.sk == 'cap' && r.rec.bs >= 2500 && [r.ban].concat(r.banQ).some(t => /NEW LOOK: ACORN CAP/.test(t)), {skin:r.skin, rec:r.rec, ban:r.ban, banQ:r.banQ});
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); }
 // the garden changes its look every two levels
 for (const [lv, ti, nm] of [[3, 1, 'AUTUMN GARDEN'], [5, 2, 'SNOWY GARDEN'], [7, 3, 'MOONLIT GARDEN'], [9, 3, '']]) { await p.waitForTimeout(3800); const sc = (await H('return g')).score;
  await H(`h.set({level:${lv - 1}, pac:{x:5, y:15, dx:1, dy:0, prog:0}, want:null, only:[[6, 15]]}); return 1`); await p.waitForTimeout(350); r = await H('return g');
  ok('level ' + lv + ': garden look ' + ti + (nm ? ', said as ' + nm : ', nothing new is said') + ', the score rule is the same (+10, +500)', r.level == lv && r.theme == ti && r.hedges[ti] && r.score == sc + 510 && r.dots == 160 && (nm ? [r.ban].concat(r.banQ).includes(nm) : !(L => L.slice(L.lastIndexOf('LEVEL ' + lv + ': +500') + 1).some(t => /GARDEN/.test(t)))([r.ban].concat(r.banQ)))   /* 47h: the queue is longer, an older level's garden banner may still wait */, {level:r.level, theme:r.theme, score:r.score, sc, ban:r.ban, banQ:r.banQ});
  if (shot && nm) await p.screenshot({path:shot.replace('.png','-th' + ti + '.png'), clip:clip(B)}); }
 await H('h.set({level:2}); return 1');
 // Animations off: no sparks, no shake
 await p.waitForTimeout(600); await p.evaluate(() => { window.Arcade.lowFx = true; });
 await H('h.set({pac:{x:5, y:13, dx:0, dy:0, prog:0}, want:null, power:5, ghosts:[{x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}]}); return 1'); await p.waitForTimeout(120);
 r = await H('return g'); ok('Animations off: a ghost is still eaten and said, but no sparks', r.ghosts[0].dead == 1 && r.parts == 0 && r.pops.includes('+200'), {parts:r.parts, pops:r.pops});
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save and reload in the middle
 await H('h.set({pac:{x:5, y:13, dx:0, dy:0, prog:0}, want:null, power:0, score:3210, lives:2}); return 1'); await p.waitForTimeout(100);
 const bsTop = (await H('return g')).rec.bs; const before = await H('return {dots:g.dots, run:g.run, cell:h.cell(1, 2)}');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await snapOf(); console.log('   saved snapshot:', String(snap).slice(0, 120));
 ok('the snapshot keeps its old fields and gains rd, rg, rl', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'dots,ghosts,grid,level,lives,pac,power,rd,rg,rl,score,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.maze));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back (score, lives, level, seeds, place), the records and the look too', r.st == 'ready' && r.resumed && r.score == 3210 && r.lives == 2 && r.level == 2 && r.dots == before.dots && r.pac.x == 5 && r.pac.y == 13 && r.skin == 'cap' && r.rec.bs >= 2500 && r.run.join() == before.run.join(), {st:r.st, score:r.score, dots:r.dots, run:r.run, before});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // close it again WITHOUT continuing: the saved game must still be there
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap2 = await snapOf();
 ok('a loaded game that is closed again without playing is still saved', (() => { try { const o = JSON.parse(snap2); return o.score == 3210 && o.level == 2 && o.lives == 2; } catch(e) { return false; } })(), snap2 && snap2.slice(0, 80));
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); await H('h.hold(1); return 1');
 await p.mouse.click(...at(B, 60, 300)); await p.waitForTimeout(150); r = await H('return g'); ok('one click continues the saved game', r.st == 'play' && r.score == 3210 && !r.resumed && r.level == 2, {st:r.st, score:r.score});
 // the last life: the end screen cannot be skipped, a held key does not start
 await H('h.set({pac:{x:5, y:13, dx:0, dy:0, prog:0}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}, {x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}]}); return 1'); await p.waitForTimeout(100);
 await p.mouse.click(...at(B, 60, 300)); await p.keyboard.press('Enter'); r = await H('return g');
 ok('caught on the last life: the game is over once, a click or Enter right after does not skip the end screen', r.st == 'over' && r.lives == 0 && r.rec.g == 1 && r.score == 3210, {st:r.st, lives:r.lives, rec:r.rec});
 ok('a finished game leaves no saved game behind', (await snapOf()) == null);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.down(' '); for (let i = 0; i < 3; i++) await p.keyboard.down(' '); r = await H('return g'); await p.keyboard.up(' ');
 ok('Space starts a new game (and a held Space is one press)', r.st == 'play' && r.score == 0 && r.lives == 3 && r.level == 1 && r.dots == FULL && r.run.join() == '0,0,0', {st:r.st, score:r.score, run:r.run});
 ok('the record never went down', r.rec.bs >= 3210 && r.rec.bs == bsTop && r.rec.bl == 9, r.rec);
 // end that game, pick a look in the card
 await H('h.hold(1); h.set({pac:{x:5, y:13, dx:0, dy:0, prog:0}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, dx:0, dy:0, prog:0, wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100);
 await H('h.help(); return 1'); await p.waitForTimeout(450); r = await card(p);
 ok('the card shows the records and the earned look', r && r.recs.startsWith(bsTop.toLocaleString('en-US') + '|9|') && r.sks == 'plain1,cap1,fox0,gold0,blossom0,lamp0,crown0', r && {recs:r.recs, sks:r.sks});
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-sk=plain]', {force:true}); await p.waitForTimeout(200); ok('a look that was earned can be picked', (await H('return g.skin')) == 'plain' && (await H('return g.rec.sk')) == 'plain');
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // an unreadable record file is never overwritten
 const rec1 = await lsRec(p); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(() => localStorage.setItem('wl-maze-rec', '{broken')); await open(p, app); await H('h.hold(1); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(100); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); r = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r.score >= 10 && (await lsRec(p)) == '{broken', {bad:r.recBad, score:r.score});
 await p.evaluate(v => localStorage.setItem('wl-maze-rec', v), rec1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // an OLD snapshot (bright ghost colours, no rd / rg / rl) and a phone
 const MAP = ['###################','#........#........#','#o##.###.#.###.##o#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.### # ###.####','   #.#   G   #.#   ','####.# ##-## #.####','#......#   #......#','####.# ##### #.####','   #.#       #.#   ','####.# ##### #.####','#........#........#','#.##.###.#.###.##.#','#o.#.....P.....#.o#','##.#.#.#####.#.#.##','#....#...#...#....#','#.######.#.######.#','#.................#','###################'];
 const og = MAP.map(r => r.replace(/[PG]/g, ' ').split('')); og[15][10] = ' '; og[15][11] = ' ';
 const old = {v:1, grid:og, dots:158, pac:{x:11, y:15, px:9, py:15, dx:1, dy:0, prog:.4}, ghosts:[0,1,2,3].map(i => ({x:8 + i%3, y:7, sx:8 + i%3, sy:7, dx:0, dy:0, prog:0, col:['#FF4539','#ff8fd0','#64CDF5','#F9BF01'][i], wait:30 + i, dead:0})), score:20, lives:4, level:1, power:0};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{maze:old}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged', r.st == 'ready' && r.resumed && r.score == 20 && r.lives == 4 && r.dots == 158 && r.pac.x == 11 && Math.abs(r.pac.prog - .4) < .001 && r.ghosts.length == 4 && r.ghosts[3].wait == 33 && r.run.join() == '0,0,0', {st:r.st, score:r.score, dots:r.dots, pac:r.pac});
 ok('phone: the game fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); r = await card(q);
 ok('phone: the card opens by tap, sits inside the screen, speaks of fingers', r && r.l >= -1 && r.r <= r.iw + 1 && /Slide a finger/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(200);
 await HM('h.hold(1); return 1');
 await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: one tap continues the saved game', r.st == 'play' && r.score >= 20 && r.lives == 4, {st:r.st, score:r.score});
 await HM('h.set({pac:{x:5, y:19, dx:0, dy:0, prog:0}, want:null}); return 1');
 await q.touchscreen.tap(...at(B, 30, 19*24 + 12)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap left of the muncher steers left', r.want && r.want[0] == -1, r.want);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
