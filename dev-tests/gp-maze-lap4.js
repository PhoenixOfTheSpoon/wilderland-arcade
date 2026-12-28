// Games Polish, lap 4: Maze Muncher (45l). Medals for the Orchard Maze and the Lantern Maze (bronze / silver / gold, read from the best scores players already have, no new record field),
// the Crown muncher (a gold medal in either side maze), DOUBLE / TRIPLE / ALL FOUR pops for blue ghosts eaten on one berry (for show only), Tab stays inside the card, H closes it.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && typeof x == 'object' && x.txt) x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.maze, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = 456;
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('maze')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(W => { const w = document.querySelector('[data-gp=mz-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/W, iw:innerWidth, ih:innerHeight}; }, W);
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=mz-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=mz-ok]').getBoundingClientRect(), a = document.activeElement, lk = [...c.querySelectorAll('[data-sk]')], md = c.querySelector('[data-gp=mz-omed],[data-gp=mz-lmed]');
   return {isCard:k.tagName == 'DIV' && k.style.borderRadius == '16px', page:k.dataset.page || 'rules', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     sks:lk.map(e => e.dataset.sk + e.dataset.open).join(), skTops:[...new Set(lk.map(e => Math.round(e.getBoundingClientRect().top)))].length, skFit:lk.every(e => e.offsetHeight < 80 && e.scrollWidth <= e.clientWidth + 1 && e.lastChild.scrollWidth <= e.clientWidth + 1), skTxt:lk.map(e => e.lastChild.textContent).join('|'),
     foc:a && c.contains(a) ? (a.dataset.tab != null ? 'tab' + a.dataset.tab : a.dataset.sk ? 'sk:' + a.dataset.sk : a.dataset.gp || '?') : '', ring:a ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth : '',
     medal:md ? md.dataset.medal : null, tiers:md ? [...md.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join('') : null, medTxt:md ? md.textContent : '', medFit:md ? md.scrollWidth <= md.clientWidth + 1 && [...md.children].every(e => e.scrollWidth <= e.clientWidth + 1) : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=mz-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['maze'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-maze-rec'));
 const still = 'dx:0, dy:0, prog:0', far = '[{x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}, {x:1, y:1, dx:0, dy:0, prog:0, wait:99, dead:0}]';
 const bans = r => [r.ban].concat(r.banQ).join(' / ');
 const die = async () => { await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, lives:1, ghosts:[{x:5, y:13, ' + still + ', wait:0, dead:0}]}); return 1'); await p.waitForTimeout(1100); };
 // one seed eaten in the bottom row (a second seed far away keeps the level open)
 const seed = async () => { await H('h.set({pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], power:0, ghosts:' + far + ', only:[[6, 19], [17, 1]]}); return 1'); await p.waitForTimeout(450); await H('h.set({pac:{x:8, y:19, ' + still + '}, want:null}); return 1'); };
 const src = fs.readFileSync('games-more.js', 'utf8'), i0 = src.indexOf("A.register('maze'"), blk = src.slice(i0, src.indexOf('\n}});', i0));
 ok('no emoji or symbol characters in the Maze Muncher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an OLD record file (from before the medals): silver in the Orchard Maze already, nothing in the Lantern Maze
 const OLD = JSON.stringify({bs:2500, bl:3, dt:400, gh:5, lv:2, g:6, sk:'cap', ob:5200, ol:3, of:2, og:4, lb:900, ll:1, lf:1, lg:2});
 await p.evaluate(s => localStorage.setItem('wl-maze-rec', s), OLD); await p.reload(); await p.waitForTimeout(5500);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged: silver from the old orchard best, no lantern medal, no Crown, the look kept', r.st == 'ready' && !r.orch && r.medO == 2 && r.medL == 0 && !r.crown && r.skin == 'cap' && r.newMed == 0 && r.OMED.join() == '2000,5000,10000' && r.LMED.join() == '1500,4000,8000', r);
 ok('the record file was not rewritten by opening the game', (await raw(p)) === OLD);
 const OB = r.OB, LB = r.LB, t0 = await tix();
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the card: seven looks, Tab, H
 await p.waitForTimeout(700); await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('H opens How to play: seven looks on one line that fit, the Crown shut, the page fits', c && c.isCard && c.page == 'rules' && c.sks == 'plain1,cap1,fox0,gold0,blossom0,lamp0,crown0' && c.skTops == 1 && c.skFit && /Gold medal$/.test(c.skTxt) && c.sh <= c.ch + 1 && c.okVis && !c.bad && c.foc == 'tab0', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 const seq = []; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the open buttons only and comes back to the first', seq.join() == 'tab1,tab2,tab3,sk:plain,sk:cap,mz-ok,tab0,tab1', seq);
 c = await card(p); ok('the focused button has a ring', /solid 3px/.test(c.ring), c.ring);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); c = await card(p); ok('Shift+Tab goes back round to Got it', c.foc == 'mz-ok', c.foc);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('Enter on a look reached with Tab picks it and keeps the focus', c && (await H('return g.skin')) == 'plain' && c.foc == 'sk:plain', c);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok('and the old look can be put back the same way', (await H('return g.skin')) == 'cap');
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(60); await p.keyboard.press('h'); await p.waitForTimeout(100); ok('a second H in the first 0.35 s does not close it', await hasCard(p));
 await p.waitForTimeout(400); await p.keyboard.press('Shift+H'); await p.waitForTimeout(200); ok('capital H closes it too', !(await hasCard(p)));
 await H('h.helpK(1); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('Orchard Maze page: the medal row shows bronze and silver, the gold place is empty, and the page fits', c && c.page == 'orchard' && c.medal == '2' && c.tiers == '110' && /Bronze 2,000/.test(c.medTxt) && /Silver 5,000/.test(c.medTxt) && /Gold 10,000/.test(c.medTxt) && c.medFit && /A gold medal earns the Crown look/.test(c.txt) && /Autumn at level 3, snow at 5, moonlight at 7/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('Lantern Maze page: three empty medal places, and the page fits', c && c.page == 'lantern' && c.medal == '0' && c.tiers == '000' && /Bronze 1,500/.test(c.medTxt) && /Gold 8,000/.test(c.medTxt) && c.medFit && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, not the game', !(await hasCard(p)) && !!(await H('return g.st')));
 // the Orchard Maze: silver is held already, gold at 10,000
 await H('h.orchard(); h.hold(1); return 1'); await p.waitForTimeout(100); await H('h.set({score:4000}); return 1'); await seed(); r = await H('return g');
 ok('a score below the old best moves no medal', r.orch && !r.lan && r.score == 4010 && r.newMed == 0 && r.medO == 2 && r.rec.ob == 5200 && !/MEDAL/.test(bans(r)), r);
 await H('h.set({score:9990}); return 1'); await seed(); r = await H('return g');
 ok('a seed is still 10 points, and 10,000 points earn the gold medal and the Crown', r.score == 10000 && r.rec.ob == 10000 && r.medO == 3 && r.newMed == 3 && r.crown && r.skin == 'crown' && r.rec.sk == 'crown' && /GOLD MEDAL/.test(bans(r)) && /NEW LOOK: CROWN/.test(bans(r)) && r.endMed == 'New medal: Gold. The best there is.', r);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('the Orchard Maze pays nothing, sends no score and saves no game', (await tix()) == t0 && (await live()) == 0 && (await saved()) == 'null');
 // the orchard changes its look every two levels (looks only)
 await p.waitForTimeout(5500);
 await H('h.set({level:2, pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], power:0, ghosts:' + far + ', only:[[6, 19]]}); return 1'); await p.waitForTimeout(450); await H('h.hold(1); h.set({pac:{x:8, y:19, ' + still + '}, want:null, ghosts:' + far + '}); return 1'); r = await H('return g');
 ok('level 3 of the Orchard Maze: the autumn orchard, said once, same seeds and score rule', r.level == 3 && r.oth == 1 && r.hedgeOs[1] && /AUTUMN ORCHARD/.test(bans(r)) && r.score - 10*(r.ofull - r.dots) == 10510, {lv:r.level, oth:r.oth, b:bans(r), score:r.score, dots:r.dots});
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-5b.png'), clip:clip(B)});
 for (const [lv, th] of [[4, 2], [6, 3], [12, 3]]) { await H('h.set({level:' + lv + ', pac:{x:5, y:19, dx:1, dy:0, prog:0}, want:[1,0], power:0, ghosts:' + far + ', only:[[6, 19]]}); return 1'); await p.waitForTimeout(450); await H('h.set({pac:{x:8, y:19, ' + still + '}, want:null, ghosts:' + far + '}); return 1'); r = await H('return g'); ok('orchard level ' + (lv + 1) + ' has look ' + th, r.level == lv + 1 && r.oth == th && r.hedgeOs[th] && r.st == 'play', {lv:r.level, oth:r.oth}); if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-5' + 'cde'[th - 2 + (lv == 12 ? 1 : 0)] + '.png'), clip:clip(B)}); } }
 await die(); r = await H('return g'); ok('the game ends with the medal and the look named', r.st == 'over' && r.orch && r.newMed == 3 && r.newSk == 'Crown' && r.rec.og == 5, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H('h.hold(1); return 1'); await seed(); await die(); r = await H('return g');
 ok('a worse game lowers nothing', r.st == 'over' && r.score == 10 && r.rec.ob >= 10000 && r.medO == 3 && r.newMed == 0 && r.skin == 'crown' && r.endMed == 'Gold medal. The best there is.', r);
 let rk = Object.keys(JSON.parse(await raw(p))).sort().join(); ok('the record file gained no field', rk == Object.keys(JSON.parse(OLD)).sort().join(), rk);
 // the Lantern Maze: bronze at 1,500
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(200); r = await H('return g'); ok('back on the start screen of Maze Muncher', r.st == 'ready' && !r.orch);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(LB))); await p.waitForTimeout(200); await H('h.hold(1); return 1'); r = await H('return g'); ok('the Lantern Maze starts and names its first medal', r.st == 'play' && r.lan && r.endMed == 'Bronze medal at 1,500 points' && r.newMed == 0, r.endMed);
 await H('h.set({score:1490}); return 1'); await seed(); r = await H('return g');
 ok('1,500 lantern points earn bronze, and no look', r.score == 1500 && r.medL == 1 && r.newMed == 1 && r.rec.lb == 1500 && r.rec.ob >= 10000 && /BRONZE MEDAL/.test(bans(r)) && r.newSk == '' && r.endMed == 'New medal: Bronze. Silver at 4,000 points', r);
 await die(); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(OB))); await p.waitForTimeout(200);
 // Maze Muncher: blue ghosts eaten on one berry (for show only)
 await p.keyboard.press(' '); await p.waitForTimeout(150); await H('h.hold(1); h.set({pac:{x:8, y:19, ' + still + '}, want:null, power:6, ghosts:' + far + '}); return 1'); await p.waitForTimeout(80);
 let s0 = (await H('return g')).score; const here = '{x:8, y:19, ' + still + ', wait:0, dead:0}', names = [];
 for (let i = 0; i < 4; i++) { await H('h.set({power:6, ghosts:[' + Array(i).fill('{}').concat([here]).join() + ']}); return 1'); await p.waitForTimeout(90); names.push((await H('return g.pops')).join()); if (i == 2 && shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 r = await H('return g');
 ok('four blue ghosts on one berry: DOUBLE, TRIPLE, ALL FOUR, and still 200 points each', r.chain == 4 && r.score - s0 == 800 && !/DOUBLE/.test(names[0]) && /DOUBLE/.test(names[1]) && /TRIPLE/.test(names[2]) && /ALL FOUR/.test(names[3]) && (await live()) == r.score && r.st == 'play' && !r.orch, {chain:r.chain, d:r.score - s0, names});
 await H('h.set({pac:{x:1, y:3, dx:0, dy:-1, prog:0}, want:[0,-1], power:0, ghosts:' + far + ', only:[[1, 2, "o"], [17, 19]]}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('the next berry starts the count again', r.chain == 0 && r.power > 0, {chain:r.chain, power:r.power});
 await H('h.set({pac:{x:5, y:13, ' + still + '}, want:null, power:0, score:1234, lives:2}); return 1'); await p.waitForTimeout(80);
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); ok('Enter still pauses', await H('return g.paused'));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await saved(); ok('the snapshot has the same fields as before', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'dots,ghosts,grid,level,lives,pac,power,rd,rg,rl,score,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game waits, and the medals and the Crown are kept', r.st == 'ready' && r.resumed && r.score == 1234 && r.lives == 2 && r.rec.ob >= 10000 && r.rec.lb == 1500 && r.medO == 3 && r.medL == 1 && r.skin == 'crown', r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone: an unreadable record file is left alone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-maze-rec', '{not json')); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: an unreadable record file gives no medal and is not written over', r.recBad && r.medO == 0 && r.medL == 0 && !r.crown && r.skin == 'plain' && (await raw(q)) === '{not json', r);
 await q.touchscreen.tap(...at(B, 100, 200)); await q.waitForTimeout(300); ok('phone: it still plays, and the file is untouched', (await HM('return g.st')) == 'play' && (await raw(q)) === '{not json');
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(600); await q.evaluate(M.app+'.clearSave && '+M.app+".clearSave('maze')").catch(()=>{});
 // old records that already hold a lantern gold: the Crown is open but not put on
 const OLD2 = JSON.stringify({bs:7000, bl:4, dt:900, gh:12, lv:3, g:9, sk:'fox', ob:2100, ol:3, of:8, og:4, lb:9000, ll:4, lf:2, lg:7});
 await q.evaluate(s => { localStorage.setItem('wl-maze-rec', s); }, OLD2); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: an old lantern best of 9,000 is a gold medal, the Crown is open, the picked look stays', r.medL == 3 && r.medO == 1 && r.crown && r.skin == 'fox' && (await raw(q)) === OLD2, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await HM('h.help(0); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: How to play fits the screen with seven looks on one line, the Crown open', c && c.l >= -1 && c.r <= c.iw + 1 && c.sks == 'plain1,cap1,fox1,gold0,blossom1,lamp0,crown1' && c.skTops == 1 && c.skFit && /Crown$/.test(c.skTxt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-sk=crown]'); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: a tap puts the Crown on', r.skin == 'crown' && r.rec.sk == 'crown' && r.rec.lb == 9000 && r.rec.ob == 2100, r);
 await q.tap('[data-tab="2"]'); await q.waitForTimeout(500); c = await card(q); ok('phone: the Lantern Maze page shows all three medals and fits', c && c.page == 'lantern' && c.medal == '3' && c.tiers == '111' && c.medFit && c.l >= -1 && c.r <= c.iw + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
