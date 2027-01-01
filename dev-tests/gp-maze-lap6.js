// Games Polish, lap 6: Maze Muncher (49w). The Robin for 12 medal points (`rb`, a small bird on the wooden gate), Give up asks twice (`arm`, 3 s),
// a best berry chain record (`bc`, the seventh box of the records).
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && typeof x == 'object' && x.txt) x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.maze, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = 456;
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('maze')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(W => { const w = document.querySelector('[data-gp=mz-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/W, iw:innerWidth, ih:innerHeight}; }, W);
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=mz-ok]').getBoundingClientRect(), a = document.activeElement, sw = key => { const e = c.querySelector('[data-gp=' + key + ']'); return e ? {open:e.dataset.open, on:e.dataset.on, live:e.dataset.live || '', txt:e.textContent, fit:e.scrollWidth <= e.clientWidth + 1} : null; }, mp = c.querySelector('[data-gp=mz-mpts]'), rc = [...c.querySelectorAll('[data-rec]')];
   return {page:k.dataset.page || 'rules', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     foc:a && c.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk:' + a.dataset.sk : a.dataset.gp || '?') : '',
     pts:mp ? mp.dataset.pts : null, fount:sw('mz-fount'), robin:sw('mz-robin'), rpic:!!c.querySelector('[data-gp=mz-rpic]'), fpic:!!c.querySelector('[data-gp=mz-fpic]'), mbad:!!c.querySelector('[data-gp=mz-mbad]'),
     rec:rc.map(e => e.dataset.rec + ':' + e.textContent).join(), recFit:rc.every(e => e.parentNode.scrollWidth <= e.parentNode.clientWidth + 1), recTops:[...new Set(rc.map(e => Math.round(e.parentNode.getBoundingClientRect().top)))].length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=mz-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['maze'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-maze-rec'));
 const still = 'dx:0, dy:0, prog:0', far = '[{x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}]';
 const bans = r => [r.ban].concat(r.banQ).join(' / ');
 const seedOn = async (Hx, q) => { await Hx('h.set({pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], power:0, ghosts:' + far + ', only:[[6, 19], [17, 1]]}); return 1'); await q.waitForTimeout(450); await Hx('h.set({pac:{x:8, y:19, ' + still + '}, want:null}); return 1'); };
 const seed = () => seedOn(H, p);
 const ghost = 'h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:5, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1';
 const src = fs.readFileSync('games-more.js', 'utf8'), i0 = src.indexOf("A.register('maze'"), blk = src.slice(i0, src.indexOf('\n}});', i0));
 ok('no emoji or symbol characters in the Maze Muncher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an OLD record file (from before this build): 11 medal points, the Fountain on, no `rb`, no `bc`
 const OLD = JSON.stringify({bs:15500, bl:7, dt:2400, gh:49, lv:20, g:30, sk:'fox', ob:5200, ol:3, of:2, og:4, lb:1600, ll:2, lf:1, lg:2, ft:1});
 await p.evaluate(s => localStorage.setItem('wl-maze-rec', s), OLD); await p.reload(); await p.waitForTimeout(5500);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged: 11 points, the Fountain on, no Robin, nothing announced', r.st == 'ready' && r.md.join() == '3,3,1,1,2,1' && r.mpts == 11 && r.R_NEED == 12 && r.fountOn && !r.robinOpen && !r.robinOn && !r.robinNew && r.endNew == '' && !bans(r).replace(/[ \/]/g, '') && r.skin == 'fox' && r.arm == 0, r);
 ok('the record file was not rewritten by opening the game', (await raw(p)) === OLD);
 const t0 = await tix(), GB = r.GB, GB2 = r.GB2;
 await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('the first page fits and has seven record boxes on one line, the last is Best chain: 0', c && c.page == 'rules' && c.sh <= c.ch + 1 && c.okVis && !c.bad && c.rec == 'bs:15.5K,bl:7,dt:2,400,gh:49,lv:20,g:30,bc:0' && c.recFit && c.recTops == 1 && /Best chain/.test(c.txt) && /Your best chain is the most blue ghosts you ate on one berry/.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.helpK(3); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the Medals page fits; the Robin switch is shut and says what opens it', c && c.page == 'medals' && c.pts == '11' && c.sh <= c.ch + 1 && c.okVis && !c.bad && c.rpic && c.fpic && c.robin && c.robin.open == '0' && c.robin.on == '0' && !c.robin.live && c.robin.txt == '12 medal points open the Robin' && c.robin.fit && c.fount.on == '1' && /the Robin sits on the gate\. Only for looks/.test(c.txt) && /It asks once more first/.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=mz-robin]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut switch does nothing', r.rec.rb === undefined && !r.robinOn && (await raw(p)) === OLD && (await hasCard(p)));
 const seq = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the Medals page (the shut Robin switch is skipped)', seq.join() == 'tab0,tab1,tab2,tab3,mz-fount,mz-ok,tab0', seq);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, not the game', !(await hasCard(p)) && !!(await H('return g.st')));
 // Maze Muncher: the 50th blue ghost is a silver Ghost Chaser, the twelfth point and the Robin
 await p.mouse.click(...at(B, 100, 200)); await p.waitForTimeout(300); await H('h.hold(1); return 1'); await seed(); r = await H('return g');
 ok('a seed is still 10 points and says nothing', r.st == 'play' && !r.orch && r.score == 10 && (await live()) == 10 && !bans(r).replace(/[ \/]/g, ''), {sc:r.score, b:bans(r)});
 await H(ghost); await p.waitForTimeout(200); r = await H('return g');
 ok('the 50th blue ghost: 200 points, silver Ghost Chaser, the twelfth point and the Robin', r.score == 210 && r.rec.gh == 50 && r.md.join() == '3,3,1,2,2,1' && r.mpts == 12 && r.robinOpen && r.robinOn && r.robinNew && r.rec.rb === 1 && r.endNew == 'New: Silver medal: Ghost Chaser, and the Robin' && /SILVER MEDAL: GHOST CHASER/.test(bans(r)) && /NEW: THE ROBIN/.test(bans(r)) && r.chain == 1 && r.rec.bc === undefined, {b:bans(r), md:r.md, sc:r.score, en:r.endNew, rb:r.rec.rb, ch:r.chain});
 ok('the Robin is written at once', JSON.parse(await raw(p)).rb === 1);
 await H(ghost); await p.waitForTimeout(200); r = await H('return g');
 ok('a second blue ghost on the same berry: DOUBLE, best chain 2, no banner for it', r.score == 410 && r.chain == 2 && r.rec.bc === 2 && r.pops.includes('DOUBLE') && !/BEST CHAIN/.test(bans(r)), {sc:r.score, ch:r.chain, bc:r.rec.bc, p:r.pops});
 await H(ghost); await p.waitForTimeout(200); r = await H('return g');
 ok('a third: TRIPLE, best chain 3 and a BEST CHAIN: TRIPLE banner; still 200 points each', r.score == 610 && r.chain == 3 && r.rec.bc === 3 && /BEST CHAIN: TRIPLE/.test(bans(r)) && JSON.parse(await raw(p)).bc === 3 && (await live()) == 610, {sc:r.score, ch:r.chain, bc:r.rec.bc, b:bans(r)});
 await H('h.set({power:0, pac:{x:8, y:19, ' + still + '}, ghosts:' + far + '}); return 1'); await p.waitForTimeout(6000); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 if (shot) await p.screenshot({path:shot.replace('.png','-3z.png'), clip:{x:B.x + 150*B.k, y:B.y + 140*B.k, width:160*B.k, height:120*B.k}});
 // Give up is not for Maze Muncher itself
 await p.keyboard.press(' '); await p.waitForTimeout(500); await p.keyboard.press('g'); await p.waitForTimeout(150); await H('h.give(); return 1'); r = await H('return g');
 ok('in Maze Muncher G and the hook neither ask nor give up', r.st == 'play' && r.paused && !r.gaveUp && !r.canGive && r.arm == 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(800); ok('Space goes on', !(await H('return g.paused')));
 const KEYS = Object.keys(JSON.parse(OLD)).concat('rb', 'bc').sort().join(), rawNow = await raw(p); ok('only `rb` and `bc` were added to the record file, nothing went down', (() => { const o = JSON.parse(OLD), n2 = JSON.parse(rawNow); return Object.keys(n2).sort().join() == KEYS && Object.keys(o).every(k => typeof o[k] != 'number' || n2[k] >= o[k]); })(), await raw(p));
 // the saved game and a reload
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await saved(); ok('the snapshot has the same twelve fields as before', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'dots,ghosts,grid,level,lives,pac,power,rd,rg,rl,score,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500); const rawB = await raw(p);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game waits, the Robin and the best chain are kept and nothing is said again', r.st == 'ready' && r.resumed && r.score == 610 && r.mpts == 12 && r.robinOn && r.fountOn && r.rec.rb === 1 && r.rec.bc === 3 && r.bc0 == 3 && !r.robinNew && !r.newMds.length && !bans(r).replace(/[ \/]/g, '') && (await raw(p)) === rawB, r);
 // finish the saved game so the side mazes can be played
 await p.mouse.click(...at(B, 100, 200)); await p.waitForTimeout(300); await H('h.hold(1); return 1');
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1300); r = await H('return g');
 ok('the game ends as before and tickets are paid', r.st == 'over' && !r.gaveUp && r.rec.g == 31 && (await tix()) > t0, {st:r.st, g:r.rec.g});
 // the switch, by mouse and by Tab + Enter
 await H('h.help(3); return 1'); await p.waitForTimeout(450); c = await card(p); ok('the Medals page shows 12 points and the Robin on, and still fits', c && c.pts == '12' && c.robin.open == '1' && c.robin.on == '1' && c.robin.live && c.robin.txt == 'The Robin is on' && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.click('[data-gp=mz-robin]'); await p.waitForTimeout(450); c = await card(p); r = await H('return g'); ok('a click turns the Robin off (kept open), the Fountain stays', c && c.robin.on == '0' && c.robin.open == '1' && c.robin.txt == 'The Robin is off' && !r.robinOn && r.rec.rb === 0 && JSON.parse(await raw(p)).rb === 0 && r.fountOn && r.rec.ft === 1, c && c.robin);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.helpK(3); return 1'); await p.waitForTimeout(450); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); const f1 = c.foc; await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p); r = await H('return g');
 ok('Tab, Tab, Enter turn it on again and the focus stays on the switch', f1 == 'mz-robin' && c && c.foc == 'mz-robin' && c.robin.on == '1' && r.robinOn && r.rec.rb === 1, {f1, c:c && c.robin, foc:c && c.foc});
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 // Give up asks twice: the Orchard Maze
 const t1 = await tix(); await H('h.set({overT:0}); h.toStart(); return 1'); await p.waitForTimeout(100); await H('h.orchard(); h.hold(1); return 1'); await p.waitForTimeout(200); r = await H('return g'); const og0 = r.rec.og || 0, lg0 = r.rec.lg || 0;
 ok('the Orchard Maze plays', r.st == 'play' && r.orch && !r.lan, r.st);
 await p.keyboard.press(' '); await p.waitForTimeout(500); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('one G on a paused Orchard game only asks', r.st == 'play' && r.paused && !r.gaveUp && r.arm > 2 && r.arm <= 3, {st:r.st, arm:r.arm});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(3200); r = await H('return g'); ok('after 3 seconds the question is forgotten', r.st == 'play' && r.paused && r.arm == 0, r.arm);
 await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g'); ok('G after that asks again', r.st == 'play' && r.paused && r.arm > 0, r.arm);
 await p.keyboard.press(' '); await p.waitForTimeout(800); r = await H('return g'); ok('Space goes on and the question is gone', r.st == 'play' && !r.paused && r.arm == 0, r);
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('a new pause starts without the question', r.paused && r.arm == 0, r.arm);
 await p.keyboard.press('g'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('G twice gives up: GAME STOPPED, not counted', r.st == 'over' && r.gaveUp && r.orch && !r.paused && r.arm == 0 && (r.rec.og || 0) == og0, {st:r.st, og:r.rec.og});
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space starts a new Orchard game', r.st == 'play' && r.orch && !r.gaveUp && r.score == 0 && r.arm == 0, r.st);
 await H('h.hold(1); h.pause(); return 1'); await p.waitForTimeout(450); await p.mouse.click(...at(B, ...mid(GB))); await p.waitForTimeout(150); r = await H('return g');
 ok('one click on the Give up pill only asks', r.st == 'play' && r.paused && r.arm > 0 && !r.gaveUp, r.st);
 await p.mouse.click(...at(B, GB2.x + 8, GB2.y + GB2.h/2)); await p.waitForTimeout(150); r = await H('return g');
 ok('a second click, on the wide end of the red pill, gives up', r.st == 'over' && r.gaveUp && (r.rec.og || 0) == og0, r.st);
 await p.waitForTimeout(800); await H('h.toStart(); return 1'); await p.waitForTimeout(100);
 await H('h.lantern(); h.hold(1); return 1'); await p.waitForTimeout(200); await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.keyboard.press('Shift+G'); await p.waitForTimeout(100); r = await H('return g'); const a1 = r.arm;
 await p.mouse.click(...at(B, 60, 60)); await p.waitForTimeout(100); r = await H('return g'); ok('Lantern Maze: capital G asks, a click beside the pill goes on instead', a1 > 0 && r.st == 'play' && r.lan && !r.paused && !r.gaveUp && r.arm == 0, {a1, st:r.st});
 await p.waitForTimeout(800); await H('h.pause(); return 1'); await p.waitForTimeout(450); await H('h.give(); return 1'); r = await H('return g'); const a2 = r.arm; await H('h.give(); return 1'); r = await H('return g');
 ok('Lantern Maze: the second ask stops the game, not counted', a2 > 0 && r.st == 'over' && r.gaveUp && r.lan && (r.rec.lg || 0) == lg0, {a2, st:r.st});
 ok('the side mazes paid nothing and saved no game', (await tix()) == t1 && (await saved()) == 'null', [t1, await tix(), await saved()]);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone: an unreadable record file is left alone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-maze-rec', '{not json')); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: an unreadable record file opens nothing and is not written over', r.recBad && r.mpts == 0 && !r.robinOpen && !r.robinOn && (await raw(q)) === '{not json', r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page fits the screen with both switches shut', c && c.page == 'medals' && c.mbad && c.pts == '0' && c.fount.open == '0' && c.robin.open == '0' && c.robin.fit && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(300); ok('phone: the file is untouched', (await raw(q)) === '{not json');
 // old records with all 18 points: the Robin is open but left off
 const OLD2 = JSON.stringify({bs:20000, bl:9, dt:20000, gh:500, lv:30, g:40, sk:'fox', ob:12000, ol:5, of:9, og:14, lb:9000, ll:4, lf:6, lg:7, ft:1});
 await q.evaluate(s => { localStorage.setItem('wl-maze-rec', s); }, OLD2); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: old records with 18 points open the Robin but leave it off, nothing announced, file untouched', r.mpts == 18 && r.robinOpen && !r.robinOn && !r.robinNew && r.fountOn && !bans(r).replace(/[ \/]/g, '') && (await raw(q)) === OLD2, r);
 await HM('h.help(0); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the first page has its seven record boxes on one line', c && c.page == 'rules' && c.recTops == 1 && c.recFit && c.l >= -1 && c.r <= c.iw + 1 && /bc:0$/.test(c.rec), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(300);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the full Medals page fits the screen', c && c.pts == '18' && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.robin.open == '1' && c.robin.on == '0' && c.robin.fit && c.robin.txt == 'The Robin is off', c);
 await q.tap('[data-gp=mz-robin]'); await q.waitForTimeout(500); c = await card(q); r = await HM('return g');
 ok('phone: a tap turns the Robin on, and only `rb` is added', c && c.robin.on == '1' && r.robinOn && Object.keys(JSON.parse(await raw(q))).sort().join() == Object.keys(JSON.parse(OLD2)).concat('rb').sort().join() && JSON.parse(await raw(q)).bs == 20000, c && c.robin);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(300);
 await HM('h.orchard(); h.hold(1); return 1'); await q.waitForTimeout(300); r = await HM('return g'); const PB = r.PB;
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(B, PB.x, PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the pause button pauses the Orchard Maze', r.paused && r.canGive && r.arm == 0, r.st);
 await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: one tap on Give up only asks', r.st == 'play' && r.paused && r.arm > 0 && !r.gaveUp, r.st);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: the second tap stops the game, not counted', r.st == 'over' && r.gaveUp && r.rec.og == 14, r.st);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
