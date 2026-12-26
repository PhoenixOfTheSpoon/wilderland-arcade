// Games Polish, lap 3: Maze Muncher (43v). H opens the card, Enter pauses, Tab + Enter / Space on the card's buttons,
// the Lantern Maze (a third maze in the dark: own records, firefly jars, shining eyes, no arcade score, never saved), the Lantern look.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.maze, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = 456;
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('maze')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(W => { const w = document.querySelector('[data-gp=mz-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/W, iw:innerWidth, ih:innerHeight}; }, W);
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=mz-ok]').getBoundingClientRect(); const lk = c.querySelector('[data-gp=mz-llock]'), a = document.activeElement, tabs = [...c.querySelectorAll('[data-tab]')].map(e => ({top:e.offsetTop, height:e.offsetHeight}));
   return {page:k.dataset.page || 'rules', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, lock:lk ? lk.textContent : '', play:!!c.querySelector('[data-gp=mz-lplay]'), lrecs:[...c.querySelectorAll('[data-lrec]')].map(e => e.textContent).join('|'),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), skLine:[...c.querySelectorAll('[data-sk]')].every(e => e.offsetHeight < 80 && e.scrollWidth <= e.clientWidth + 1), tabLine:tabs.length == 3 && tabs.every(t => Math.abs(t.top - tabs[0].top) < 1 && t.height < 34), foc:a && c.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk:' + a.dataset.sk : a.dataset.gp || '?') : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=mz-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = (q, a) => (q || p).evaluate(`JSON.stringify((${a || app}.P.saves||{})['maze'] || null)`);
 const pix = (x, y) => p.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=mz-wrap] canvas'), k = c.width/456, d = c.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data; return d[0] + d[1] + d[2]; }, [x, y]);
 const still = 'dx:0, dy:0, prog:0', far = '[{x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}]';
 const bans = r => [r.ban].concat(r.banQ);
 const src = fs.readFileSync('games-more.js', 'utf8'), i0 = src.indexOf("A.register('maze'"), blk = src.slice(i0, src.indexOf('\n}});', i0));
 ok('no emoji or symbol characters in the Maze Muncher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/maze:'Eat every seed[^']*'/) || [''])[0];
 ok('the Tips line is plain words and names H and the Lantern Maze', tip && !/[^\x00-\x7F]/.test(tip) && /Lantern Maze/.test(tip) && /Press H/.test(tip) && /Orchard Maze/.test(tip), tip);
 await open(p, app); let B = await box(p), r = await H('return g');
 ok('a new player: start screen, no Lantern button yet, the new maze is the same size with ' + r.lfull + ' seeds and berries', r.st == 'ready' && !r.lan && !r.lOpen && !r.showLB && r.map3.length == 21 && r.map3.every(s => s.length == 19) && r.lfull == 192, {st:r.st, lfull:r.lfull, showLB:r.showLB, lan:r.lan, lOpen:r.lOpen, m:r.map3 && r.map3.length, rec:r.rec});
 const HB = r.HB, OB = r.OB, LB = r.LB, PB = r.PB;
 ok('the three buttons sit inside the board and do not overlap', LB.y >= OB.y + OB.h + 6 && LB.y + LB.h <= 538 - 8 && OB.y >= HB.y + HB.h + 6, {HB, OB, LB});
 await H('h.lantern(); return 1'); ok('locked: the Lantern Maze cannot be started', (await H('return g.st')) == 'ready' && !(await H('return g.lan')));
 // H, Tab, Enter and Space on the card
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(450); r = await card(p);
 ok('H opens How to play with the focus on its tab; six looks; three tabs on one line; it fits', r && r.page == 'rules' && r.foc == 'tab0' && r.sks == 'plain1,cap0,fox0,gold0,blossom0,lamp0,crown0' && r.skLine && r.tabLine && r.sh <= r.ch + 1 && /Enter works too/.test(r.txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await card(p);
 ok('Tab then Enter presses the Orchard Maze tab and the focus stays on it', r && r.page == 'orchard' && r.foc == 'tab1', r && {page:r.page, foc:r.foc});
 await p.keyboard.press('Tab'); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await card(p);
 ok('Tab then Space presses the Lantern Maze tab: its page says how to open it and fits', r && r.page == 'lantern' && r.foc == 'tab2' && /Open the Orchard Maze first/.test(r.lock) && !r.play && /lights only the hedges near you/.test(r.txt) && /250 points/.test(r.txt) && /no arcade points or tickets/.test(r.txt) && /last 12 seeds/.test(r.txt) && r.sh <= r.ch + 1 && r.okVis && r.tabLine, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok('Escape leaves the card, not the game', !(await hasCard(p)) && (await p.evaluate(() => !!window.Arcade._dbg.maze)));
 await p.keyboard.press('H'); await p.waitForTimeout(450); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
 ok('capital H works too; Enter with nothing in focus closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) != 'play');
 await H('h.help(0); return 1'); await p.waitForTimeout(450); await p.click('[data-tab="1"]'); await p.waitForTimeout(120); await p.keyboard.press(' '); await p.waitForTimeout(100);
 ok('after a mouse click on a tab, Space closes the card as before', !(await hasCard(p)));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 // the Orchard Maze is open, the Lantern Maze is not: the button is there with a padlock and opens its page
 await p.evaluate(() => localStorage.setItem('wl-maze-rec', '{"bl":2,"bs":900,"ol":1,"ob":400,"g":1}')); await open(p, app); await resume(p); await p.waitForTimeout(400); B = await box(p); r = await H('return g');
 ok('Orchard open, Lantern locked: the button is shown', r.st == 'ready' && r.oOpen && !r.lOpen && r.showLB, {st:r.st, o:r.oOpen, l:r.lOpen, s:r.showLB});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(LB))); await p.waitForTimeout(150); r = await card(p);
 ok('locked: the button opens the Lantern page, nothing starts', r && r.page == 'lantern' && /Clear level 1 of the Orchard Maze/.test(r.lock) && !r.play && (await H('return g.st')) == 'ready', r && {page:r.page, lock:r.lock});
 await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 // clearing level 1 of the Orchard Maze opens it
 await H('h.orchard(); h.hold(1); return 1'); await p.waitForTimeout(100); const recO = {...(await H('return g')).rec};
 await H('h.set({pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], only:[[6, 19]]}); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('level 1 of the Orchard Maze cleared: the Lantern Maze opens and it is said', r.orch && !r.lan && r.level == 2 && r.rec.ol == 2 && r.lOpen && bans(r).some(t => /THE LANTERN MAZE IS OPEN/.test(t)), {lv:r.level, rec:r.rec, b:bans(r)});
 await H('h.lantern(); return 1'); ok('it cannot start in the middle of a game', !(await H('return g.lan')));
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100);
 await p.mouse.click(...at(B, ...mid(LB))); await p.waitForTimeout(120); r = await H('return g'); ok('the Orchard end screen has no Lantern button: a click there plays the Orchard Maze again', r.st == 'play' && r.orch && !r.lan, {st:r.st, lan:r.lan});
 await H('h.hold(1); h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100);
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(150); r = await H('return g'); ok('back on the start screen of Maze Muncher', r.st == 'ready' && !r.orch && r.showLB && r.lOpen);
 const recA = {...r.rec}, tA = await tix(), lA = await live();
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // the Lantern Maze
 await p.mouse.click(...at(B, ...mid(LB))); await p.waitForTimeout(150); await H('h.hold(1); return 1'); r = await H('return g');
 ok('the Lantern Maze button starts it: a full new maze, 3 lives, level 1, 0 points', r.st == 'play' && r.orch && r.lan && r.dots == r.lfull && r.score == 0 && r.lives == 3 && r.level == 1 && r.pac.x == 9 && r.pac.y == 15 && r.ghosts.length == 4 && r.ghosts[0].y == 7, {st:r.st, lan:r.lan, dots:r.dots, pac:r.pac});
 await p.waitForTimeout(300); const dk = await pix(444, 492), nr = await pix(9*24 + 12, 16*24 + 12);
 ok('it is dark far from the muncher and light near it', dk < 150 && nr > dk + 60, {dk, nr});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); r = await H('return g');
 ok('seeds are 10 points; the arcade score and the Maze Muncher seed count do not move', r.pac.x > 9 && r.score >= 10 && r.score == r.run[0]*10 && r.rec.dt == recA.dt && (await live()) == lA, {pac:r.pac, score:r.score, live:await live(), lA});
 // Enter pauses and goes on
 await p.keyboard.press('Enter'); await p.waitForTimeout(60); const a1 = await H('return g'); await p.waitForTimeout(450); const a2 = await H('return g');
 ok('Enter pauses: nothing moves', a1.paused && a2.paused && a2.pac.x == a1.pac.x && a2.pac.prog == a1.pac.prog && a2.score == a1.score && a2.lan, {a1:a1.pac, a2:a2.pac});
 await p.keyboard.press('h'); await p.waitForTimeout(80); ok('H does nothing during a game', !(await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(60); r = await H('return g'); ok('Enter goes on after a short GET READY', !r.paused && r.goT > 0 && r.st == 'play'); await p.waitForTimeout(800);
 // a berry lights the garden
 await H('h.set({pac:{x:9, y:15, ' + still + '}, want:null, power:5, ghosts:' + far + '}); return 1'); await p.waitForTimeout(1000); r = await H('return g'); const litB = await pix(444, 492);
 ok('while the ghosts are blue the whole garden is lit', r.lt > .9 && litB > dk + 100, {lt:r.lt, litB, dk});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.set({power:0}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ok('and it gets dark again afterwards', r.lt < .1 && (await pix(444, 492)) < 150, {lt:r.lt});
 // a side path
 await H('h.set({pac:{x:1, y:7, dx:-1, dy:0, prog:0}, want:[-1,0]}); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('the left side path comes out on the right', r.pac.y == 7 && r.pac.x >= 14 && r.pac.x <= 18, r.pac);
 // a firefly jar after 30 seeds
 await H('h.set({lvDots:29, pac:{x:2, y:19, dx:1, dy:0, prog:0}, want:[1,0]}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('after 30 seeds of the level a firefly jar waits under the middle, and it is said', r.fruit && r.fruit.k == 1 && r.fruit.x == 9 && r.fruit.y == 11 && r.fruit.t > 9 && bans(r).some(t => /A FIREFLY JAR/.test(t)), {f:r.fruit, b:bans(r)});
 await H('h.set({pac:{x:7, y:19, ' + still + '}, want:null}); return 1'); await p.waitForTimeout(250); const jr = await pix(9*24 + 12, 11*24 + 12 + 4);
 ok('the jar shines through the dark', jr > 300, jr); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 let s0 = (await H('return g')).score; await H('h.set({pac:{x:9, y:11, ' + still + '}, want:null}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('catching the jar: 250 points, counted, said, the light goes on for 6 seconds', !r.fruit && r.score - s0 >= 250 && r.score - s0 <= 270 && r.runFr == 1 && r.rec.lf == 1 && r.rec.of == recA.of && r.pops.includes('+250') && r.glowT > 5.5 && r.glowT <= 6, {d:r.score - s0, rec:r.rec, pops:r.pops, glowT:r.glowT});
 await p.waitForTimeout(900); r = await H('return g'); ok('the garden is lit by the jar', r.lt > .9 && (await pix(444, 492)) > dk + 100, {lt:r.lt});
 await H('h.set({glowT:.05}); return 1'); await p.waitForTimeout(1300); ok('and dark again when the 6 seconds are over', (await H('return g.lt')) < .1);
 s0 = (await H('return g')).score; await H('h.set({pac:{x:1, y:19, ' + still + '}, want:null, fruit:{x:9, y:11, t:.1, k:1}}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('a jar that is not fetched goes away and costs nothing', !r.fruit && r.score - s0 <= 10 && r.runFr == 1 && r.rec.lf == 1, {d:r.score - s0});
 // shining eyes: a ghost far away in the dark
 await H('h.set({pac:{x:1, y:19, ' + still + '}, want:null, ghosts:[{x:15, y:5, ' + still + ', wait:99, dead:0}]}); return 1'); await p.waitForTimeout(200); const eye = await pix(15*24 + 12 - 3.8, 5*24 + 12 - 3);
 ok('ghost eyes shine in the dark', eye > 450, eye); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // ghosts roam without errors
 await H('h.hold(0); h.set({pac:{x:1, y:19, ' + still + '}, want:null, lives:30, ghosts:[{x:8, y:7, wait:0}, {x:9, y:7, wait:0}, {x:10, y:7, wait:0}, {x:8, y:7, wait:0}]}); return 1'); await p.waitForTimeout(1600); r = await H('return g');
 ok('the four ghosts leave their places and roam', r.ghosts.filter(q => q.x != q.sx || q.y != q.sy).length >= 3 && r.st == 'play', r.ghosts.map(q => [q.x, q.y]));
 await H('h.hold(1); h.set({lives:3, pac:{x:1, y:19, ' + still + '}, want:null, power:0, ghosts:' + far + '}); return 1'); await p.waitForTimeout(100);
 if ((await H('return g.hurtT')) > 0) await p.waitForTimeout(1000); await H('h.set({lives:3, pac:{x:1, y:19, ' + still + '}, want:null, ghosts:' + far + '}); return 1');
 // 5 jars in all: the Lantern look
 for (let i = 0; i < 4; i++) { await H('h.set({pac:{x:1, y:19, ' + still + '}, want:null, fruit:{x:1, y:19, t:5, k:1}}); return 1'); await p.waitForTimeout(70); }
 r = await H('return g'); ok('5 jars in all earn the Lantern look: put on at once and said', r.rec.lf == 5 && r.skin == 'lamp' && r.rec.sk == 'lamp' && r.newSk == 'Lantern' && bans(r).some(t => /NEW LOOK: LANTERN/.test(t)), {rec:r.rec, skin:r.skin, b:bans(r)});
 // the last 12 seeds twinkle
 await H('h.set({glowT:0, pac:{x:1, y:19, ' + still + '}, want:null, only:[[17, 1], [16, 1], [6, 19]]}); return 1'); await p.waitForTimeout(1300); let tw = 0; for (let i = 0; i < 4; i++) { tw = Math.max(tw, await pix(17*24 + 12, 1*24 + 12)); await p.waitForTimeout(150); }
 ok('the last seeds twinkle in the dark', tw > 250, tw); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // a cleared lantern level
 s0 = (await H('return g')).score; await H('h.set({pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], only:[[6, 19]]}); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('a cleared Lantern level: +10 and +500, level 2, a full maze again, kept as its own top level', r.level == 2 && r.score - s0 >= 510 && r.score - s0 <= 560 && r.rec.ll == 2 && r.dots + (r.score - s0 - 510)/10 == r.lfull && !r.fruit, {lv:r.level, d:r.score - s0, rec:r.rec});
 ok('the Maze Muncher and Orchard records did not move', ['bs','bl','lv','dt','gh','g','ob','ol','of','og'].every(k => r.rec[k] == recA[k]), {now:r.rec, recA});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('closing in the middle of the Lantern Maze saves nothing', (await saved()) == 'null', await saved());
 await open(p, app); B = await box(p); r = await H('return g'); ok('opened again: the start screen, the look and the lantern records are kept', r.st == 'ready' && !r.resumed && !r.lan && !r.orch && r.skin == 'lamp' && r.rec.lf == 5 && r.rec.ll == 2 && r.rec.lb >= 700 && r.dots == 160, {st:r.st, skin:r.skin, rec:r.rec});
 const lB = await live();
 // lose there: no question, no arcade score, no tickets
 await H('h.lantern(); h.hold(1); return 1'); await p.waitForTimeout(100);
 await H('h.set({score:740, pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}, {x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('caught on the last life there: over at once (no question), counted once', r.st == 'over' && r.lan && r.rec.lg == 1 && r.rec.g == recA.g && r.rec.og == recA.og && r.score >= 740 && r.score <= 750 && r.rec.bs == recA.bs, {st:r.st, rec:r.rec});
 await p.keyboard.press('Enter'); ok('Enter right after does not skip the end screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(1000); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('no tickets and no arcade score came from the Lantern Maze', (await tix()) == tA && (await live()) == lB, {t:await tix(), tA, l:await live(), lB});
 await p.keyboard.press('h'); await p.waitForTimeout(450); r = await card(p);
 ok('H on its end screen opens the Lantern page: records, the look line, a Play button, it fits', r && r.page == 'lantern' && r.foc == 'tab2' && r.play && !r.lock && /^[\d,]+\|2\|5\|1$/.test(r.lrecs) && /You earned the Lantern look/.test(r.txt) && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(150); r = await card(p); ok('the first page shows the Lantern look as earned and still fits', r && r.sks.endsWith('lamp1,crown0') && r.skLine && r.sh <= r.ch + 1, r && {sks:r.sks, sh:r.sh, ch:r.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('Space plays the Lantern Maze again', r.st == 'play' && r.lan && r.score == 0 && r.dots == r.lfull);
 await H('h.hold(1); h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100);
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(150); r = await H('return g');
 ok('the Maze Muncher button on its end screen goes back to the start screen', r.st == 'ready' && !r.orch && !r.lan && r.dots == 160 && r.score == 0 && r.rec.lg == 2, {st:r.st, lan:r.lan, dots:r.dots});
 await H('h.help(2); return 1'); await p.waitForTimeout(450); await p.click('[data-gp=mz-lplay]'); await p.waitForTimeout(150); r = await H('return g'); ok('Play on the card starts the Lantern Maze', r.st == 'play' && r.lan && !(await hasCard(p)));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 // Maze Muncher as before, its save across a reload, and the waiting save blocks the Lantern Maze
 await open(p, app); B = await box(p); await H('h.hold(1); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(100); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(350); r = await H('return g');
 ok('Maze Muncher plays as before after all that (160 seeds, the arcade score moves)', r.st == 'play' && !r.orch && !r.lan && r.dots < 160 && r.dots > 150 && r.lives == 3 && r.score >= 10 && (await live()) == r.score, {dots:r.dots, score:r.score, live:await live()});
 ok('no darkness in Maze Muncher', (await pix(444, 492)) > 200, await pix(444, 492));
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, score:1234, lives:2}); return 1'); await p.waitForTimeout(80);
 const sc1 = (await H('return g')).score; await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const s1 = await saved();
 ok('the snapshot has the same fields as before', (() => { try { return Object.keys(JSON.parse(s1)).sort().join() == 'dots,ghosts,grid,level,lives,pac,power,rd,rg,rl,score,v'; } catch(e) { return false; } })(), s1 && s1.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the game waits (score, lives) and the records are kept', r.st == 'ready' && r.resumed && r.score == sc1 && r.lives == 2 && r.lOpen && r.rec.lf == 5 && r.skin == 'lamp' && !r.held, {st:r.st, score:r.score, rec:r.rec});
 await H('h.lantern(); return 1'); await p.mouse.click(...at(B, ...mid(LB))); await p.waitForTimeout(150); r = await card(p);
 ok('a waiting saved game: the Lantern Maze does not start, its page says why', r && r.page == 'lantern' && /Continue or finish your saved game first/.test(r.lock) && !r.play && (await H('return !g.lan && g.resumed')), r && {page:r.page, lock:r.lock});
 await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 ok('the waiting game is still saved after closing', JSON.parse(await saved()).score == sc1);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // records from before this build load unchanged
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); await X.p.evaluate(() => localStorage.setItem('wl-maze-rec', '{"bs":7000,"bl":4,"dt":900,"gh":12,"lv":3,"g":9,"sk":"fox","ob":2100,"ol":3,"of":8,"og":4}')); await open(X.p, X.app); r = await mk(X.p)('return g');
   ok('old records load unchanged; the Lantern Maze is open for a player who cleared an Orchard level before', r.skin == 'fox' && r.rec.bs == 7000 && r.rec.of == 8 && r.rec.ol == 3 && r.lOpen && r.showLB && r.rec.lb == null, r.rec);
   await X.p.evaluate(X.app+'.closeAll()'); await X.p.waitForTimeout(400); const raw = await X.p.evaluate(() => localStorage.getItem('wl-maze-rec')); ok('and are written back with nothing lost', (() => { const o = JSON.parse(raw); return o.bs == 7000 && o.bl == 4 && o.dt == 900 && o.gh == 12 && o.lv == 3 && o.g == 9 && o.sk == 'fox' && o.ob == 2100 && o.ol == 3 && o.of == 8 && o.og == 4; })(), raw);
   ok('old records: no page errors', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 3)); await X.b.close(); }
 // phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-maze-rec', '{"bl":2,"bs":900,"ol":2}')); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the start screen fits and the Lantern Maze is open', r.touch && r.lOpen && r.showLB && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await HM('h.help(2); return 1'); await q.waitForTimeout(450); r = await card(q);
 ok('phone: the Lantern page sits inside the screen, fits and has its Play button', r && r.page == 'lantern' && r.play && r.l >= -1 && r.r <= r.iw + 1 && r.tabLine, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.evaluate(() => document.querySelector('[data-tab="0"]').click()); await q.waitForTimeout(200); r = await card(q); ok('phone: six looks on the first page, each on one line', r && r.page == 'rules' && r.skLine && r.sks.split(',').length == 7, r && {sks:r.sks, skLine:r.skLine});
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, ...mid(LB))); await q.waitForTimeout(200); await HM('h.hold(1); return 1'); r = await HM('return g'); ok('phone: a tap on the button starts the Lantern Maze', r.st == 'play' && r.lan);
 await q.touchscreen.tap(...at(B, 60, 15*24 + 12)); await q.waitForTimeout(120); r = await HM('return g'); ok('phone: a tap left of the muncher steers left', r.want && r.want[0] == -1, r.want);
 await HM('h.set({want:null, pac:{x:5, y:19, ' + still + '}}); return 1');
 await q.touchscreen.tap(...at(B, PB.x, PB.y)); await q.waitForTimeout(120); r = await HM('return g'); ok('phone: a tap on the round button pauses', r.paused && r.want == null, {p:r.paused, want:r.want});
 await q.waitForTimeout(400); await q.touchscreen.tap(...at(B, 200, 300)); await q.waitForTimeout(80); r = await HM('return g'); ok('phone: a tap goes on', !r.paused);
 if (shot) { await q.waitForTimeout(700); await q.screenshot({path:shot.replace('.png','-16.png')}); }
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
