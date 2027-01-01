// Games Polish, lap 5: Maze Muncher (47h). Six medals read from the records players already have (no new field for them), a Medals page (the fourth tab),
// the Fountain for 6 medal points (`ft`), Give up on a paused Orchard or Lantern game (never in Maze Muncher itself), five banners can wait.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && typeof x == 'object' && x.txt) x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.maze, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = 456;
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('maze')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(W => { const w = document.querySelector('[data-gp=mz-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/W, iw:innerWidth, ih:innerHeight}; }, W);
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=mz-ok]').getBoundingClientRect(), a = document.activeElement, tabs = [...c.querySelectorAll('[data-tab]')], rows = [...c.querySelectorAll('[data-md]')], fb = c.querySelector('[data-gp=mz-fount]'), mp = c.querySelector('[data-gp=mz-mpts]');
   return {page:k.dataset.page || 'rules', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     tabs:tabs.map(e => e.textContent).join('|'), tabTops:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length, tabFit:tabs.every(e => e.scrollWidth <= e.clientWidth + 1),
     foc:a && c.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk:' + a.dataset.sk : a.dataset.gp || '?') : '',
     md:rows.map(e => e.dataset.md + e.dataset.m).join(), vs:rows.map(e => e.dataset.v).join(), got:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(''), rowFit:rows.every(e => e.scrollWidth <= e.clientWidth + 1 && e.firstChild.scrollWidth <= e.firstChild.clientWidth + 1 && e.offsetHeight < 40),
     pts:mp ? mp.dataset.pts : null, fount:fb ? {open:fb.dataset.open, on:fb.dataset.on, live:fb.dataset.live || '', txt:fb.textContent, fit:fb.scrollWidth <= fb.clientWidth + 1} : null, fpic:!!c.querySelector('[data-gp=mz-fpic]'), mbad:!!c.querySelector('[data-gp=mz-mbad]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=mz-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['maze'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-maze-rec'));
 const still = 'dx:0, dy:0, prog:0', far = '[{x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}]';
 const bans = r => [r.ban].concat(r.banQ).join(' / ');
 const seedOn = async Hx => { await Hx('h.set({pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], power:0, ghosts:' + far + ', only:[[6, 19], [17, 1]]}); return 1'); await p.waitForTimeout(450); await Hx('h.set({pac:{x:8, y:19, ' + still + '}, want:null}); return 1'); };
 const seed = () => seedOn(H);
 const src = fs.readFileSync('games-more.js', 'utf8'), i0 = src.indexOf("A.register('maze'"), blk = src.slice(i0, src.indexOf('\n}});', i0));
 ok('no emoji or symbol characters in the Maze Muncher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an OLD record file (from before this build): 4 medal points are already there
 const OLD = JSON.stringify({bs:2500, bl:3, dt:480, gh:9, lv:2, g:6, sk:'cap', ob:5200, ol:3, of:2, og:4, lb:900, ll:1, lf:1, lg:2});
 await p.evaluate(s => localStorage.setItem('wl-maze-rec', s), OLD); await p.reload(); await p.waitForTimeout(5500);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged: 4 medal points from old records, nothing announced, no Fountain', r.st == 'ready' && r.md.join() == '1,1,0,0,2,0' && r.mpts == 4 && r.F_NEED == 6 && !r.fountOpen && !r.fountOn && !r.newMds.length && !r.fountNew && r.endNew == '' && !bans(r).replace(/[ \/]/g, '') && r.skin == 'cap', r);
 ok('the limits', r.MDS.map(e => e.k + ':' + e.lim.join('/')).join() == 'bs:2000/6000/15000,bl:3/5/7,dt:500/2500/10000,gh:10/50/200,ob:2000/5000/10000,lb:1500/4000/8000', r.MDS);
 ok('the record file was not rewritten by opening the game', (await raw(p)) === OLD);
 const t0 = await tix(), GB = r.GB;
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the card: four tabs, the three old pages still fit, the Medals page
 await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('H opens How to play: four tabs on one line that fit, the page fits', c && c.page == 'rules' && c.tabs == 'How to play|Orchard Maze|Lantern Maze|Medals' && c.tabTops == 1 && c.tabFit && c.sh <= c.ch + 1 && c.okVis && !c.bad && c.foc == 'tab0', c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('the Orchard Maze page still fits', c && c.page == 'orchard' && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('the Lantern Maze page still fits', c && c.page == 'lantern' && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('Tab and Enter reach the Medals page: six rows with the old records, 4 points, the page fits', c && c.page == 'medals' && c.foc == 'tab3' && c.md == 'bs1,bl1,dt0,gh0,ob2,lb0' && c.vs == '2500,3,480,9,5200,900' && c.got == '100100000000110000' && c.pts == '4' && c.rowFit && c.sh <= c.ch + 1 && c.okVis && !c.bad && !c.mbad && c.fpic && /Medal points: 4 of 18/.test(c.txt) && /has a Give up button \(G on a computer\)/.test(c.txt), c);
 ok('the Fountain switch is shut and says what opens it', c.fount && c.fount.open == '0' && c.fount.on == '0' && !c.fount.live && /^6 medal points open the Fountain$/.test(c.fount.txt) && c.fount.fit, c.fount);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=mz-fount]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut switch does nothing', r.rec.ft === undefined && !r.fountOn && (await raw(p)) === OLD && (await hasCard(p)));
 await H('h.helpK(3); return 1'); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.helpK(3); return 1'); await p.waitForTimeout(450);
 const seq = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the Medals page (the shut switch is skipped)', seq.join() == 'mz-ok,tab0,tab1,tab2,tab3,mz-ok', seq);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, not the game', !(await hasCard(p)) && !!(await H('return g.st')));
 // Maze Muncher: a silver Top Muncher on a real seed, then the tenth blue ghost: the sixth point and the Fountain
 await p.mouse.click(...at(B, 100, 200)); await p.waitForTimeout(300); await H('h.hold(1); return 1'); await H('h.set({score:5990}); return 1'); await seed(); r = await H('return g');
 ok('a seed is still 10 points and 6,000 points say SILVER MEDAL: TOP MUNCHER', r.st == 'play' && !r.orch && r.score == 6000 && r.md.join() == '2,1,0,0,2,0' && r.mpts == 5 && /SILVER MEDAL: TOP MUNCHER/.test(bans(r)) && r.endNew == 'New: Silver medal: Top Muncher' && !r.fountOn && r.rec.ft === undefined, {b:bans(r), md:r.md, sc:r.score, en:r.endNew});
 ok('the score reaches the arcade as always', (await live()) == 6000, await live());
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:5, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the tenth blue ghost is 200 points, a bronze Ghost Chaser, the sixth point and the Fountain', r.score == 6200 && r.rec.gh == 10 && r.md.join() == '2,1,0,1,2,0' && r.mpts == 6 && r.fountOpen && r.fountOn && r.fountNew && r.rec.ft === 1 && r.endNew == 'New: 2 medals, and the Fountain', {b:bans(r), md:r.md, sc:r.score, en:r.endNew, ft:r.rec.ft});
 ok('five banners at once and none is dropped', ['SILVER MEDAL: TOP MUNCHER', 'NEW BEST SCORE', 'NEW LOOK: FOX EARS', 'BRONZE MEDAL: GHOST CHASER', 'NEW: THE FOUNTAIN'].every(s => bans(r).includes(s)), bans(r));
 ok('the Fountain is written at once', JSON.parse(await raw(p)).ft === 1);
 await H('h.set({power:0, pac:{x:8, y:19, ' + still + '}, ghosts:' + far + '}); return 1'); await p.waitForTimeout(9500); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await seed(); r = await H('return g'); ok('a seed after that says nothing', !bans(r).replace(/[ \/]/g, '') && r.score == 6210 && r.mpts == 6, bans(r));
 // Give up is not for Maze Muncher itself
 await p.keyboard.press(' '); await p.waitForTimeout(500); await p.keyboard.press('g'); await p.waitForTimeout(150); await H('h.give(); return 1'); await p.mouse.move(...at(B, ...mid(GB))); r = await H('return g');
 ok('in Maze Muncher G and the hook do not give up a paused game', r.st == 'play' && r.paused && !r.gaveUp && !r.canGive, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(800); ok('Space goes on', !(await H('return g.paused')));
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1300); r = await H('return g');
 ok('the game ends as before, with the New line', r.st == 'over' && !r.gaveUp && r.endNew == 'New: 2 medals, and the Fountain' && r.rec.g == 7, {st:r.st, en:r.endNew, g:r.rec.g});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('tickets were paid for the game', (await tix()) > t0, [t0, await tix()]);
 const KEYS = Object.keys(JSON.parse(OLD)).concat('ft').sort().join(); ok('only `ft` was added to the record file', Object.keys(JSON.parse(await raw(p))).sort().join() == KEYS, await raw(p));
 // the switch, by mouse and by Tab + Enter
 await H('h.help(3); return 1'); await p.waitForTimeout(450); c = await card(p); ok('the Medals page shows 6 points and the switch on', c && c.pts == '6' && c.md == 'bs2,bl1,dt0,gh1,ob2,lb0' && c.fount.open == '1' && c.fount.on == '1' && c.fount.live && c.fount.txt == 'The Fountain is on' && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.click('[data-gp=mz-fount]'); await p.waitForTimeout(450); c = await card(p); r = await H('return g'); ok('a click turns the Fountain off (kept open)', c && c.fount.on == '0' && c.fount.open == '1' && c.fount.txt == 'The Fountain is off' && !r.fountOn && r.rec.ft === 0 && JSON.parse(await raw(p)).ft === 0, c && c.fount);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.helpK(3); return 1'); await p.waitForTimeout(450); await p.keyboard.press('Tab'); c = await card(p); const f1 = c.foc; await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p); r = await H('return g');
 ok('Tab then Enter turn it on again and the focus stays on the switch', f1 == 'mz-fount' && c && c.foc == 'mz-fount' && c.fount.on == '1' && r.fountOn && r.rec.ft === 1, {f1, c:c && c.fount, foc:c && c.foc});
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 // Give up: the Orchard Maze
 const t1 = await tix(); await H('h.set({overT:0}); h.orchard(); h.hold(1); return 1'); await p.waitForTimeout(200); await seed(); r = await H('return g'); const og0 = r.rec.og || 0, lg0 = r.rec.lg || 0;
 ok('the Orchard Maze plays', r.st == 'play' && r.orch && !r.lan && r.score == 10, r.st);
 await p.keyboard.press(' '); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
 ok('G in the first 0.35 s of a pause does nothing', r.st == 'play' && r.paused && r.canGive && !r.gaveUp, r.st);
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press('g'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');   /* 49w: Give up asks twice */
 ok('G gives up a paused Orchard game: GAME STOPPED, not counted', r.st == 'over' && r.gaveUp && r.orch && !r.paused && (r.rec.og || 0) == og0, r.st);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space starts a new Orchard game', r.st == 'play' && r.orch && !r.gaveUp && r.score == 0, r.st);
 await H('h.hold(1); h.pause(); return 1'); await p.waitForTimeout(450); await p.mouse.click(...at(B, ...mid(GB))); await p.waitForTimeout(150); await p.mouse.click(...at(B, ...mid(GB))); await p.waitForTimeout(150); r = await H('return g');
 ok('a click on the Give up pill gives up too', r.st == 'over' && r.gaveUp && (r.rec.og || 0) == og0, r.st);
 await p.waitForTimeout(800); await H('h.toStart(); return 1'); await p.waitForTimeout(100); r = await H('return g'); ok('back on the start screen nothing is left of it', r.st == 'ready' && !r.orch && !r.gaveUp, r.st);
 // the Lantern Maze (open in the old records? no: ol 3 opens it)
 await H('h.lantern(); h.hold(1); return 1'); await p.waitForTimeout(200); r = await H('return g'); ok('the Lantern Maze plays', r.st == 'play' && r.lan, r);
 await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.mouse.click(...at(B, 60, 60)); await p.waitForTimeout(100); r = await H('return g'); ok('a click beside the pill goes on as before', r.st == 'play' && !r.paused && !r.gaveUp, r.st);
 await p.waitForTimeout(800); await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.keyboard.press('Shift+G'); await p.waitForTimeout(150); await p.keyboard.press('Shift+G'); await p.waitForTimeout(150); r = await H('return g');
 ok('capital G gives up a paused Lantern game, not counted', r.st == 'over' && r.gaveUp && r.lan && (r.rec.lg || 0) == lg0, r.st);
 ok('the side mazes paid nothing and saved no game', (await tix()) == t1 && (await saved()) == 'null', [t1, await tix(), await saved()]);
 // the saved game and a reload
 await p.waitForTimeout(800); await H('h.toStart(); return 1'); await p.waitForTimeout(100); await p.mouse.click(...at(B, 100, 200)); await p.waitForTimeout(300); await H('h.hold(1); return 1'); await H('h.set({score:1230}); return 1'); await seed(); if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await saved(); ok('the snapshot has the same twelve fields as before', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'dots,ghosts,grid,level,lives,pac,power,rd,rg,rl,score,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500); const rawB = await raw(p);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game waits, the medals and the Fountain are kept and nothing is said again', r.st == 'ready' && r.resumed && r.score == 1240 && r.md.join() == '2,1,0,1,2,0' && r.mpts == 6 && r.fountOn && r.rec.ft === 1 && !r.newMds.length && !r.fountNew && !bans(r).replace(/[ \/]/g, '') && (await raw(p)) === rawB, r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone: an unreadable record file is left alone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-maze-rec', '{not json')); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: an unreadable record file gives no medal and is not written over', r.recBad && r.mpts == 0 && !r.fountOpen && !r.fountOn && (await raw(q)) === '{not json', r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page says the records cannot be read, shows no medal and fits the screen', c && c.page == 'medals' && c.mbad && c.md == 'bs0,bl0,dt0,gh0,ob0,lb0' && c.pts == '0' && c.fount.open == '0' && c.l >= -1 && c.r <= c.iw + 1 && c.tabTops == 1 && c.tabFit && c.rowFit && c.sh <= c.ch + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(300); ok('phone: the file is untouched', (await raw(q)) === '{not json');
 // old records with all 18 points: the Fountain is open but left off
 const OLD2 = JSON.stringify({bs:20000, bl:9, dt:20000, gh:500, lv:30, g:40, sk:'fox', ob:12000, ol:5, of:9, og:14, lb:9000, ll:4, lf:6, lg:7});
 await q.evaluate(s => { localStorage.setItem('wl-maze-rec', s); }, OLD2); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: old records with 18 points open the Fountain but leave it off, nothing announced, file untouched', r.mpts == 18 && r.md.join() == '3,3,3,3,3,3' && r.fountOpen && !r.fountOn && !r.fountNew && !bans(r).replace(/[ \/]/g, '') && r.skin == 'fox' && (await raw(q)) === OLD2, r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the full Medals page fits the screen', c && c.md == 'bs3,bl3,dt3,gh3,ob3,lb3' && c.got == '111111111111111111' && c.pts == '18' && c.rowFit && c.l >= -1 && c.r <= c.iw + 1 && c.sh <= c.ch + 1 && c.fount.open == '1' && c.fount.on == '0' && c.fount.fit, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-gp=mz-fount]'); await q.waitForTimeout(500); c = await card(q); r = await HM('return g');
 ok('phone: a tap turns the Fountain on, and only `ft` is added', c && c.fount.on == '1' && r.fountOn && Object.keys(JSON.parse(await raw(q))).sort().join() == Object.keys(JSON.parse(OLD2)).concat('ft').sort().join() && JSON.parse(await raw(q)).bs == 20000, c && c.fount);
 await q.evaluate(() => document.querySelector('[data-gp=mz-ok]').click()); await q.waitForTimeout(300);
 await HM('h.orchard(); h.hold(1); return 1'); await q.waitForTimeout(300); r = await HM('return g'); const PB = r.PB;
 await q.touchscreen.tap(...at(B, PB.x, PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the pause button pauses the Orchard Maze', r.paused && r.canGive, r.st);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, ...mid(r.GB))); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on Give up stops the game', r.st == 'over' && r.gaveUp && r.rec.og == 14, r.st);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
