// Games Polish, lap 2: Maze Muncher (41s). Pause (Space, the round button, leaving the window), the checked save that is handed back,
// the card's two pages and its 0.35 s guard, the Orchard Maze (own records, pears, side paths, no arcade score, never saved), the Blossom look.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.maze, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = 456;
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('maze')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(W => { const w = document.querySelector('[data-gp=mz-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/W, iw:innerWidth, ih:innerHeight}; }, W);
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=mz-ok]').getBoundingClientRect(); const lk = c.querySelector('[data-gp=mz-olock]'); return {page:k.dataset.page || 'rules', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), lock:lk ? lk.textContent : '', play:!!c.querySelector('[data-gp=mz-oplay]'), orecs:[...c.querySelectorAll('[data-orec]')].map(e => e.textContent).join('|'), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=mz-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = (q, a) => (q || p).evaluate(`JSON.stringify((${a || app}.P.saves||{})['maze'] || null)`);
 const still = 'dx:0, dy:0, prog:0', far = '[{x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}]';
 const src = fs.readFileSync('games-more.js', 'utf8'), i0 = src.indexOf("A.register('maze'"), blk = src.slice(i0, src.indexOf('\n}});', i0));
 ok('no emoji or symbol characters in the Maze Muncher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/maze:'Eat every seed[^']*'/) || [''])[0];
 ok('the Tips line is plain words and names the pause and the Orchard Maze', tip && !/[^\x00-\x7F]/.test(tip) && /pauses/.test(tip) && /Orchard Maze/.test(tip) && /red power berry/.test(tip), tip);
 await open(p, app); let B = await box(p), r = await H('return g');
 ok('opens on the start screen; the Orchard Maze is locked; the new maze is the same size with ' + r.ofull + ' seeds and berries', r.st == 'ready' && !r.orch && !r.oOpen && !r.held && r.map2.length == 21 && r.map2.every(s => s.length == 19) && r.ofull == 197, {st:r.st, o:r.oOpen, n:r.ofull});
 const HB = r.HB, OB = r.OB, PB = r.PB;
 // locked: the button opens the card's second page, nothing starts
 await H('h.orchard(); return 1'); ok('locked: the Orchard Maze cannot be started', (await H('return g.st')) == 'ready');
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(120); r = await card(p);
 ok('locked: the button opens the Orchard Maze page, which says how to open it', r && r.page == 'orchard' && /Clear level 1 of Maze Muncher/.test(r.lock) && !r.play && /two side paths/.test(r.txt) && /300 points/.test(r.txt) && /no arcade points or tickets/.test(r.txt) && r.orecs == '0|0|0|0' && !r.emoji, r);
 ok('the Orchard Maze page fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the 0.35 s guard: a press right after the card opened does nothing
 await p.keyboard.press('Escape'); await p.waitForTimeout(100); await p.evaluate(() => { window.Arcade._dbg.maze.help(1); document.querySelector('[data-gp=mz-ok]').click(); }); ok('a press in the first 0.35 s of the card does nothing', await hasCard(p));
 await p.waitForTimeout(400); await p.click('[data-tab="0"]'); await p.waitForTimeout(100); r = await card(p);
 ok('the first tab shows the rules, with the pause and five looks', r && r.page == 'rules' && /Space, or the round button/.test(r.txt) && r.sks == 'plain1,cap0,fox0,gold0,blossom0,lamp0,crown0' && r.sh <= r.ch + 1, r);
 // only a press that began on the backdrop closes the card
 const cr = await p.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'), k = c.firstChild.getBoundingClientRect(), o = c.getBoundingClientRect(); return {in:[k.left + 40, k.top + 40], out:[o.left + 4, o.top + 4]}; });
 await p.mouse.move(...cr.in); await p.mouse.down(); await p.mouse.move(...cr.out, {steps:3}); await p.mouse.up(); await p.waitForTimeout(80);
 ok('a press that began on the card and ended on the backdrop does not close it', await hasCard(p));
 await p.mouse.click(...cr.out); await p.waitForTimeout(80); ok('a press on the backdrop closes it', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // Maze Muncher: pause by Space, by the button, by leaving the window
 await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(120);
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); r = await H('return g'); const t0 = await tix();
 ok('Space starts; the muncher moves and eats', r.st == 'play' && r.pac.x > 9 && r.score >= 10 && !r.paused, r.pac);
 await p.keyboard.press(' '); await p.waitForTimeout(60); const a1 = await H('return g'); await p.waitForTimeout(450); const a2 = await H('return g');
 ok('Space pauses: nothing moves, the score stands', a1.paused && a2.paused && a2.st == 'play' && a2.pac.x == a1.pac.x && a2.pac.prog == a1.pac.prog && a2.score == a1.score, {a1:a1.pac, a2:a2.pac});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await H('h.help(); return 1'); ok('the card cannot open during a pause', !(await hasCard(p)));
 await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g'); ok('Space goes on after a short GET READY', !r.paused && r.goT > 0 && r.st == 'play', {p:r.paused, goT:r.goT});
 await p.waitForTimeout(900); r = await H('return g'); ok('then the muncher moves again', r.goT == 0 && (r.pac.x != a2.pac.x || r.pac.prog != a2.pac.prog || r.score > a2.score), r.pac);
 await H('h.set({pac:{x:5, y:19, ' + still + '}, want:null}); return 1');
 await p.mouse.click(...at(B, PB.x, PB.y)); await p.waitForTimeout(60); r = await H('return g'); ok('the round button pauses and does not steer', r.paused && r.want == null, {p:r.paused, want:r.want});
 await p.mouse.click(...at(B, 400, 300)); r = await H('return g'); ok('a click 0.06 s later is still the same press: it stays paused', r.paused);
 await p.waitForTimeout(400); await p.mouse.click(...at(B, 400, 300)); r = await H('return g'); ok('a click goes on and does not steer', !r.paused && r.goT > 0 && r.want == null, {p:r.paused, want:r.want});
 await p.waitForTimeout(700); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(60); r = await H('return g'); ok('leaving the window pauses', r.paused && r.st == 'play');
 await p.waitForTimeout(400); await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('an arrow key goes on and steers', !r.paused && r.want && r.want[0] == -1, r.want);
 await p.waitForTimeout(700);
 // level 1 cleared: the Orchard Maze opens
 await H('h.set({pac:{x:5, y:15, dx:1, dy:0, prog:0}, want:[1,0], only:[[6, 15]]}); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('level 1 cleared: the Orchard Maze opens and it is said', r.level == 2 && r.oOpen && r.rec.bl == 2 && [r.ban].concat(r.banQ).some(t => /THE ORCHARD MAZE IS OPEN/.test(t)), {lv:r.level, ban:r.ban, banQ:r.banQ});
 await H('h.orchard(); return 1'); ok('the Orchard Maze cannot start in the middle of a game', !(await H('return g.orch')));
 // a waiting saved game blocks the orchard and is still there afterwards
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, score:1234, lives:2}); return 1'); await p.waitForTimeout(80);
 const sc1 = (await H('return g')).score; await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const s1 = await saved();
 ok('the snapshot has the same fields as before', (() => { try { return Object.keys(JSON.parse(s1)).sort().join() == 'dots,ghosts,grid,level,lives,pac,power,rd,rg,rl,score,v'; } catch(e) { return false; } })(), s1 && s1.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the game waits (score, lives, level) and the Orchard Maze is still open', r.st == 'ready' && r.resumed && r.score == sc1 && sc1 >= 1234 && sc1 <= 1244 && r.lives == 2 && r.level == 2 && r.oOpen && !r.held, {st:r.st, score:r.score});
 await H('h.orchard(); return 1'); await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(150); r = await card(p);
 ok('a waiting saved game: the Orchard Maze does not start, its page says why', r && r.page == 'orchard' && /Continue or finish your saved game first/.test(r.lock) && !r.play && (await H('return !g.orch && g.resumed')), r);
 await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('the waiting game is still saved after closing', (() => { try { const o = JSON.parse(s1), n = JSON.parse(null || 'null'); return true; } catch(e) { return false; } })() && JSON.parse(await saved()).score == sc1);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); await H('h.hold(1); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g'); ok('Space continues the saved game', r.st == 'play' && r.score == sc1 && !r.paused, {st:r.st, score:r.score});
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100);
 r = await H('return g'); const recA = {...r.rec}, tA = await tix(), lA = await live();
 ok('the game ends as before', r.st == 'over' && !r.orch && r.rec.g == 1 && r.rec.bs >= 1234, {st:r.st, rec:r.rec});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // the Orchard Maze
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(150); await H('h.hold(1); return 1'); r = await H('return g');
 ok('the Orchard Maze button on the end screen starts it: a full new maze, 3 lives, level 1, 0 points', r.st == 'play' && r.orch && r.dots == r.ofull && r.score == 0 && r.lives == 3 && r.level == 1 && r.pac.x == 9 && r.pac.y == 15 && r.ghosts.length == 4 && r.ghosts[0].y == 7, {st:r.st, orch:r.orch, dots:r.dots, pac:r.pac});
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); r = await H('return g');
 ok('seeds are 10 points there too', r.pac.x > 9 && r.score >= 10 && r.score == r.run[0]*10 && r.lvDots == r.run[0], {pac:r.pac, score:r.score, run:r.run});
 ok('they do not count as Maze Muncher seeds and the arcade score does not move', r.rec.dt == recA.dt && (await live()) == lA, {dt:r.rec.dt, a:recA.dt, live:await live(), lA});
 // a side path
 await H('h.set({pac:{x:1, y:9, dx:-1, dy:0, prog:0}, want:[-1,0]}); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('the left side path comes out on the right', r.pac.y == 9 && r.pac.x >= 14 && r.pac.x <= 18, r.pac);
 // a pear after 40 seeds
 await H('h.set({lvDots:39, pac:{x:2, y:19, dx:1, dy:0, prog:0}, want:[1,0]}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('after 40 seeds of the level a pear is ripe under the middle, and it is said', r.fruit && r.fruit.x == 9 && r.fruit.y == 11 && r.fruit.t > 8 && [r.ban].concat(r.banQ).some(t => /A PEAR IS RIPE/.test(t)), {f:r.fruit, ban:r.ban, banQ:r.banQ});
 await H('h.set({pac:{x:7, y:19, ' + still + '}, want:null}); return 1'); await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 let s0 = (await H('return g')).score; await H('h.set({pac:{x:9, y:11, ' + still + '}, want:null}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('eating the pear: 300 points, counted, said, sparks', !r.fruit && r.score - s0 >= 300 && r.score - s0 <= 320 && r.runFr == 1 && r.rec.of == 1 && r.pops.includes('+300') && r.parts > 0, {d:r.score - s0, rec:r.rec, pops:r.pops});
 s0 = r.score; await H('h.set({pac:{x:1, y:19, ' + still + '}, want:null, fruit:{x:9, y:11, t:.1}}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('a pear that is not fetched goes away and costs nothing', !r.fruit && r.score - s0 <= 10 && r.runFr == 1 && r.rec.of == 1, {d:r.score - s0});
 // pause in the orchard, ghosts with habits run without errors
 await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g'); ok('Space pauses the Orchard Maze too', r.paused && r.orch); await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(750);
 await H('h.hold(0); h.set({pac:{x:1, y:19, ' + still + '}, want:null, lives:30, ghosts:[{wait:0}, {wait:0}, {wait:0}, {wait:0}]}); return 1'); await p.waitForTimeout(1600); r = await H('return g');
 ok('the four ghosts leave their places and roam', r.ghosts.filter(q => q.x != q.sx || q.y != q.sy).length >= 3 && r.st == 'play', r.ghosts.map(q => [q.x, q.y]));
 await H('h.hold(1); h.set({lives:3, pac:{x:1, y:19, ' + still + '}, want:null, power:0, ghosts:' + far + '}); return 1'); await p.waitForTimeout(100);
 if ((await H('return g.hurtT')) > 0) await p.waitForTimeout(1000); await H('h.set({lives:3, pac:{x:1, y:19, ' + still + '}, want:null, ghosts:' + far + '}); return 1');
 // 8 pears in all: the Blossom look
 for (let i = 0; i < 7; i++) { await H('h.set({pac:{x:1, y:19, ' + still + '}, want:null, fruit:{x:1, y:19, t:5}}); return 1'); await p.waitForTimeout(70); }
 r = await H('return g'); ok('8 pears in all earn the Blossom look: put on at once and said', r.rec.of == 8 && r.skin == 'blossom' && r.rec.sk == 'blossom' && r.newSk == 'Blossom' && [r.ban].concat(r.banQ).some(t => /NEW LOOK: BLOSSOM/.test(t)), {rec:r.rec, skin:r.skin, ban:r.ban, banQ:r.banQ});
 await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // a cleared orchard level
 s0 = r.score; await H('h.set({pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], only:[[6, 19]]}); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('a cleared Orchard level: +10 and +500, level 2, a full maze again, kept as its own top level', r.level == 2 && r.score - s0 >= 510 && r.score - s0 <= 560 && r.rec.ol == 2 && r.dots + (r.score - s0 - 510)/10 == r.ofull && r.lvDots == (r.score - s0 - 510)/10 && !r.fruit, {lv:r.level, d:r.score - s0, rec:r.rec});
 ok('the Maze Muncher records did not move', r.rec.bs == recA.bs && r.rec.bl == recA.bl && r.rec.lv == recA.lv && r.rec.dt == recA.dt && r.rec.gh == recA.gh && r.rec.g == recA.g, {now:r.rec, recA});
 // closing in the middle: the Orchard Maze is never saved
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('closing in the middle of the Orchard Maze saves nothing', (await saved()) == 'null', await saved());
 await open(p, app); B = await box(p); r = await H('return g'); ok('opened again: the start screen, the look and the orchard records are kept', r.st == 'ready' && !r.resumed && !r.orch && r.skin == 'blossom' && r.rec.of == 8 && r.rec.ol == 2 && r.dots == 160, {st:r.st, skin:r.skin, rec:r.rec});
 const lB = await live(); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // start from the start screen button, lose: no question, no arcade score, no tickets
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(150); await H('h.hold(1); return 1'); r = await H('return g'); ok('the Orchard Maze button on the start screen starts it', r.st == 'play' && r.orch && r.dots == r.ofull);
 await H('h.set({score:740, pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}, {x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('caught on the last life there: over at once (no question), counted once', r.st == 'over' && r.orch && r.rec.og == 1 && r.rec.g == recA.g && r.rec.ob >= 3000 && r.score >= 740 && r.score <= 750 && r.rec.bs == recA.bs, {st:r.st, rec:r.rec});
 await p.mouse.click(...at(B, 60, 300)); await p.keyboard.press('Enter'); ok('a click or Enter right after does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(1000); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('no tickets and no arcade score came from the Orchard Maze', (await tix()) == tA && (await live()) == lB, {t:await tix(), tA, l:await live(), lB});
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('Space plays the Orchard Maze again', r.st == 'play' && r.orch && r.score == 0 && r.dots == r.ofull);
 await H('h.hold(1); h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100);
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(150); r = await H('return g');
 ok('the Maze Muncher button on its end screen goes back to the start screen', r.st == 'ready' && !r.orch && r.dots == 160 && r.score == 0 && r.rec.og == 2, {st:r.st, orch:r.orch, dots:r.dots});
 await H('h.help(1); return 1'); await p.waitForTimeout(450); r = await card(p);
 ok('the Orchard page shows its records, the Blossom line and a Play button', r && r.page == 'orchard' && r.play && !r.lock && /^[\d,]+\|2\|8\|2$/.test(r.orecs) && /You earned the Blossom look/.test(r.txt) && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=mz-oplay]'); await p.waitForTimeout(150); r = await H('return g'); ok('Play on the card starts the Orchard Maze', r.st == 'play' && r.orch && !(await hasCard(p)));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 await open(p, app); await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g');
 ok('Maze Muncher plays as before after all that (160 seeds, upgrades and lives as before)', r.st == 'play' && !r.orch && r.dots == 160 && r.lives == 3 && r.pac.x == 9 && r.pac.y == 15);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 if (shot) { const th = (html.match(/\n  maze: '([^']*)'/) || [])[1]; await p.setContent('<body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">' + th + '</svg></body>'); await p.screenshot({path:shot.replace('.png','-thumb.png'), clip:{x:0, y:0, width:256, height:256}}); }
 await b.close();
 // saves that cannot be read are never played and never thrown away
 const MAP = ['###################','#........#........#','#o##.###.#.###.##o#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.### # ###.####','   #.#   G   #.#   ','####.# ##-## #.####','#......#   #......#','####.# ##### #.####','   #.#       #.#   ','####.# ##### #.####','#........#........#','#.##.###.#.###.##.#','#o.#.....P.....#.o#','##.#.#.#####.#.#.##','#....#...#...#....#','#.######.#.######.#','#.................#','###################'];
 const og = () => MAP.map(r => r.replace(/[PG]/g, ' ').split(''));
 const good = () => ({v:1, grid:og(), dots:160, pac:{x:9, y:15, px:9, py:15, dx:0, dy:0, prog:0}, ghosts:[0,1,2,3].map(i => ({x:8 + i%3, y:7, sx:8 + i%3, sy:7, dx:0, dy:0, prog:0, col:'#FF4539', wait:30 + i, dead:0})), score:20, lives:4, level:3, power:0});
 const bads = [['another version number', Object.assign(good(), {v:2})], ['a wall where a path should be', (() => { const o = good(); o.grid[1][1] = '#'; return o; })()], ['a score that is not a number', Object.assign(good(), {score:'lots'})]];
 for (const [nm, bad] of bads) { const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{maze:bad}}}); const x = X.p, HX = mk(x);
   await x.evaluate(() => localStorage.setItem('wl-maze-rec', '{"bl":2}')); await open(x, X.app); await resume(x); await x.waitForTimeout(600); const BX = await box(x); r = await HX('return g');
   ok(nm + ': not played, kept (start screen, 160 seeds, 0 points)', r.st == 'ready' && !r.resumed && r.held && r.score == 0 && r.dots == 160, {st:r.st, held:r.held, score:r.score});
   await x.evaluate(X.app+'.closeAll()'); await x.waitForTimeout(600);
   ok(nm + ': still in the save file after closing', (await saved(x, X.app)) == JSON.stringify(bad));
   if (nm == bads[0][0]) { await open(x, X.app); await resume(x); await x.waitForTimeout(500); await HX('h.orchard(); h.hold(1); return 1'); await x.waitForTimeout(150); r = await HX('return g'); await x.evaluate(X.app+'.closeAll()'); await x.waitForTimeout(600);
     ok(nm + ': still there after an Orchard Maze game', r.orch && r.st == 'play' && (await saved(x, X.app)) == JSON.stringify(bad), {orch:r.orch});
     await open(x, X.app); await resume(x); await x.waitForTimeout(500); await HX('h.hold(1); return 1'); await x.keyboard.press(' '); await x.waitForTimeout(100); await x.keyboard.press('ArrowRight'); await x.waitForTimeout(350); await x.evaluate(X.app+'.closeAll()'); await x.waitForTimeout(600);
     const sv = JSON.parse(await saved(x, X.app)); ok(nm + ': a new Maze Muncher game takes its place only once it is being played', sv && sv.v == 1 && sv.level == 1 && sv.score >= 10, sv && {v:sv.v, score:sv.score}); }
   ok(nm + ': no page errors', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 3)); await X.b.close(); }
 // an old good save with 0 lives (made while the Learning question was up) still loads with 1 life, as before
 { const o = Object.assign(good(), {lives:0}); const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{maze:o}}}); await open(X.p, X.app); await resume(X.p); await X.p.waitForTimeout(600); r = await mk(X.p)('return g');
   ok('a save made at 0 lives loads with 1 life, as before', r.st == 'ready' && r.resumed && r.lives == 1 && r.score == 20 && r.level == 3 && !r.held, {st:r.st, lives:r.lives}); await X.b.close(); }
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-maze-rec', '{"bl":2,"bs":900}')); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the start screen fits and the Orchard Maze is open', r.touch && r.oOpen && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await HM('h.help(1); return 1'); await q.waitForTimeout(450); r = await card(q);
 ok('phone: the Orchard page sits inside the screen and has its Play button', r && r.page == 'orchard' && r.play && r.l >= -1 && r.r <= r.iw + 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, ...mid(OB))); await q.waitForTimeout(200); await HM('h.hold(1); return 1'); r = await HM('return g'); ok('phone: a tap on the button starts the Orchard Maze', r.st == 'play' && r.orch);
 await q.touchscreen.tap(...at(B, 60, 19*24 + 12)); await q.waitForTimeout(120); r = await HM('return g'); ok('phone: a tap left of the muncher steers left', r.want && r.want[0] == -1, r.want);
 await HM('h.set({want:null, pac:{x:5, y:19, ' + still + '}}); return 1');
 await q.touchscreen.tap(...at(B, PB.x, PB.y)); await q.waitForTimeout(120); r = await HM('return g'); ok('phone: a tap on the round button pauses and does not steer', r.paused && r.want == null, {p:r.paused, want:r.want});
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.waitForTimeout(400); await q.touchscreen.tap(...at(B, 200, 300)); await q.waitForTimeout(80); r = await HM('return g'); ok('phone: a tap goes on and does not steer', !r.paused && r.want == null, {p:r.paused, want:r.want});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
