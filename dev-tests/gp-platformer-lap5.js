// Games Polish, lap 5: Mossy Leap (47k). Six medals read from the records players already have, a Medals page (third tab), the Butterfly for 6 medal points,
// Give up on a paused High Trail game (never in Mossy Leap), five banners can wait, old records, the save after a reload, a record file that cannot be read.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.plat, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('platformer')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pl-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pl-ok]').getBoundingClientRect(), ae = document.activeElement, tabs = [...k.querySelectorAll('[data-tab]')], rows = [...k.querySelectorAll('[data-md]')], pts = k.querySelector('[data-gp=pl-mpts]'), sw = k.querySelector('[data-gp=pl-bfly]'), swr = sw && sw.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     foc:ae && k.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.sk ? 'sk-' + ae.dataset.sk : ae.dataset.gp || '?') : '', ring:ae && k.contains(ae) ? ae.style.boxShadow : '',
     tabs:tabs.map(e => e.textContent).join('|'), tabRow:tabs.length > 0 && tabs.every(e => Math.abs(e.getBoundingClientRect().top - tabs[0].getBoundingClientRect().top) < 1.5 && e.getBoundingClientRect().right <= r.right),
     rows:rows.map(e => e.dataset.md + e.dataset.m).join(), vals:rows.map(e => e.dataset.v).join(), chips:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(s => s.dataset.got).join('')).join(''), rowsIn:rows.every(e => e.getBoundingClientRect().left >= r.left && e.getBoundingClientRect().right <= r.right && e.scrollWidth <= e.clientWidth + 1),
     pts:pts ? pts.dataset.pts : null, sw:sw ? sw.dataset.open + sw.dataset.on : null, swTxt:sw ? sw.textContent : '', swIn:sw ? swr.right <= r.right && swr.left >= r.left : null, bad:!!k.querySelector('[data-gp=pl-mbad]'), pic:!!k.querySelector('[data-gp=pl-bpic]'), give:!!k.querySelector('[data-gp=pl-give]')}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov, .wla-pop').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pl-card]'));
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-plat-rec')), lsRec = async q => JSON.parse((await lsRaw(q)) || '{}');
 const tix = () => p.evaluate(app+'.state.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['platformer'] || null)`);
 const bans = r => r.ban + '|' + r.banQ.join('|'), key = async (q, k, ms) => { await q.keyboard.press(k); await q.waitForTimeout(ms || 160); };
 const px = (x, y) => p.evaluate(([x, y]) => { const cv = document.querySelector('[data-gp=pl-wrap] canvas'), k = cv.width/560, d = cv.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data; return [d[0], d[1], d[2]].join(); }, [x, y]);
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('platformer'"), src.indexOf('// =====', src.indexOf("A.register('platformer'")));
 ok('no emoji or symbol characters in the Mossy Leap code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/platformer:"The arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line names the Medals page, the Butterfly and Give up in plain words', /Medals page/.test(tip) && /Butterfly/.test(tip) && /Give up/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // records from before this build: 3 medal points, no medal field anywhere
 const OLD = JSON.stringify({bs:2500, lv:4, cn:90, lc:5, g:3, sk:'scarf', tb:570, tl:2, ts:8, tg:1, tst:[2,2,1]});
 await p.evaluate(s => localStorage.setItem('wl-plat-rec', s), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('old records load: three bronze medals from old bests, 3 points, the Butterfly shut and off', r.st == 'ready' && r.md.join() == '1,1,0,0,0,1' && r.md0.join() == '1,1,0,0,0,1' && r.mpts == 3 && !r.bfOpen && !r.bfOn && r.B_NEED == 6 && r.skin == 'scarf' && !r.newMds.length, r);
 ok('the limits', r.MDS.map(e => e.k + ':' + e.lim.join('/')).join() == 'bs:2000/6000/15000,lv:3/6/11,cn:100/500/2000,kg:1/3/6,ts:10/50/200,tst:5/9/12', r.MDS);
 ok('the old record file is not rewritten by loading', (await lsRaw(p)) == OLD, await lsRaw(p));
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await key(p, 'k', 450); c = await card(p);
 ok('three tabs on one line, the first page still fits', c && c.tabs == 'Mossy Leap|High Trail|Medals' && c.tabRow && c.sh <= c.ch + 1 && c.okVis, c);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(250); await p.mouse.move(5, 5); await p.waitForTimeout(300); c = await card(p); ok('the High Trail page still fits', c && c.sh <= c.ch + 1 && c.okVis && c.tabRow, c && [c.sh, c.ch]);
 await p.click('[data-tab="2"]'); await p.waitForTimeout(250); await p.mouse.move(5, 5); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the Medals page: six rows with the medal held, the records and the steps, 3 points, it fits', c && r.helpPg == 2 && c.rows == 'bs1,lv1,cn0,kg0,ts0,tst1' && c.vals == '2500,4,90,0,8,5' && c.chips == '100100000000000100' && c.rowsIn && c.pts == '3' && c.sh <= c.ch + 1 && c.okVis && c.tabRow && c.pic && c.give && !c.bad && !c.emoji && /Medal points: 3 of 18/.test(c.txt), c);
 ok('the Butterfly switch is shut and says what it needs', c.sw == '00' && /6 medal points/.test(c.swTxt) && c.swIn, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=pl-bfly]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut switch does nothing', !r.bfOn && r.rec.bf == null && (await lsRaw(p)) == OLD, r.rec);
 for (const want of ['tab0', 'tab1', 'tab2', 'pl-ok', 'tab0']) { await key(p, 'Tab'); c = await card(p); ok('Tab reaches ' + want + ' (the shut switch is skipped)', c.foc == want && /217|D9624F/i.test(c.ring), c.foc); }
 await key(p, 'Escape'); ok('Escape closes the card, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'platformer');
 const t0 = await tix();
 // Mossy Leap: a medal on a real coin
 await key(p, ' ', 300); r = await H('return g'); ok('Space starts Mossy Leap', r.st == 'play' && !r.trail && r.lvl == 0, r);
 await H('h.set({rec:{cn:99}, quiet:1}); h.set({x:21*28 + 4, y:3*28 + 1, vx:0, vy:0}); return 1'); await p.waitForTimeout(160); r = await H('return g');
 ok('the 100th coin: BRONZE MEDAL: COIN COLLECTOR, 10 points as before', r.score == 10 && r.rec.cn == 100 && r.md.join() == '1,1,1,0,0,1' && r.mpts == 4 && /BRONZE MEDAL: COIN COLLECTOR/.test(bans(r)) && r.newMds.join() == 'Bronze medal: Coin Collector' && !r.bfOn, r);
 await p.waitForTimeout(2000); await H('h.set({x:23*28 + 4, y:3*28 + 1, vx:0, vy:0}); return 1'); await p.waitForTimeout(160); r = await H('return g');
 ok('the next coin says nothing', r.score == 20 && r.rec.cn == 101 && !/MEDAL/.test(bans(r)) && r.newMds.length == 1, bans(r));
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // five banners at once, the sixth point
 await H('h.go(0); h.set({score:5990, rec:{cn:499}}); h.set({x:21*28 + 4, y:3*28 + 1, vx:0, vy:0}); return 1'); await p.waitForTimeout(160); r = await H('return g');
 ok('one coin, five banners, none dropped', r.score == 6000 && ['NEW BEST SCORE', 'NEW LOOK: MUSHROOM CAP', 'SILVER MEDAL: TOP LEAPER', 'SILVER MEDAL: COIN COLLECTOR', 'NEW: THE BUTTERFLY'].every(s => bans(r).includes(s)), bans(r));
 ok('the sixth point puts the Butterfly on and writes it at once', r.mpts == 6 && r.bfOpen && r.bfOn && r.bfNew && r.rec.bf == 1 && (await lsRec(p)).bf == 1 && r.bfAt && Math.abs(r.bfAt.x - r.p.x) < 60 && r.endNew == 'New: 3 medals, and the Butterfly', r);
 { const o = await lsRec(p), k0 = Object.keys(JSON.parse(OLD)).sort().join(), k1 = Object.keys(o).filter(k => k != 'bf' && k != 'mc' /* 49z: the most coins in one game */).sort().join(); ok('the record file gained only bf', k0 == k1 && o.bf == 1 && o.bs == 6000 && o.sk == 'cap', o); }
 await H('h.set({x:6*28, y:198, vx:0, vy:0, inv:0}); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('the Butterfly flies beside the hero', r.bfAt && Math.abs(r.bfAt.x - (r.p.x + 10)) < 40 && r.bfAt.y < r.p.y + 6, [r.bfAt, r.p]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // no Give up in Mossy Leap
 await key(p, 'Enter'); await p.waitForTimeout(450); r = await H('return g'); ok('Enter pauses Mossy Leap, there is no Give up', r.paused && !r.canGive && (await px(r.TB.x + 12, r.TB.y + 17)) != '246,212,90', await px(r.TB.x + 12, r.TB.y + 17));
 await key(p, 'g'); r = await H('return g'); ok('G does nothing in a paused Mossy Leap game', r.paused && r.st == 'play' && !r.gaveUp, r.st);
 await H('h.give(); return 1'); r = await H('return g'); ok('and the hook cannot give it up either', r.paused && r.st == 'play' && !r.gaveUp);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await key(p, 'Enter'); await p.waitForTimeout(800); await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1500); r = await H('return g');
 ok('Mossy Leap game over: the end screen has the New line', r.st == 'over' && !r.trail && r.overT == 0 && r.endNew == 'New: 3 medals, and the Butterfly' && r.rec.g == 4, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 ok('Mossy Leap paid tickets as before', (await tix()) > t0, [await tix(), t0]);
 const t1 = await tix();
 // the High Trail: a bug medal, Give up
 await key(p, 'h', 300); r = await H('return g'); ok('H starts the trail, the New line is cleared', r.st == 'play' && r.trail && r.lvl == 0 && !r.newMds.length && !r.bfNew && !r.gaveUp && r.endNew == '', r);
 await H('h.set({rec:{ts:9}, quiet:1}); const b = g.bugs[0]; h.set({x:b.x + 1, y:b.y - 34, vx:0, vy:300, inv:0}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the 10th bug: BRONZE MEDAL: BUG STOMPER, 50 points', r.runBugs == 1 && r.rec.ts == 10 && r.score == 50 && /BRONZE MEDAL: BUG STOMPER/.test(bans(r)) && r.md[4] == 1 && r.mpts == 7, r);
 await p.waitForTimeout(500); await key(p, 'Enter', 60); await key(p, 'g', 60); r = await H('return g');
 ok('G in the first moment of a pause is refused', r.paused && r.st == 'play' && r.canGive && !r.gaveUp, r);
 await p.waitForTimeout(400); ok('the pause screen of the trail shows the Give up pill', (await px(r.TB.x + 12, r.TB.y + 17)) == '246,212,90', await px(r.TB.x + 12, r.TB.y + 17));
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await key(p, 'k', 450); await key(p, 'g'); r = await H('return g'); ok('G under the open card does nothing', r.helpOpen && r.paused && r.st == 'play' && !r.gaveUp, r);
 await key(p, 'Escape'); await key(p, 'g'); await key(p, 'g'); /* 49z: Give up asks twice */ await p.waitForTimeout(900); r = await H('return g');
 ok('G gives up: TRAIL LEFT, not counted as a trail game, the bests reached stay', r.st == 'over' && r.trail && r.gaveUp && !r.paused && r.overT == 0 && r.rec.tg == 1 && r.rec.tb == 570 && r.rec.ts == 10 && r.endNew == 'New: Bronze medal: Bug Stomper', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('the trail paid nothing', (await tix()) == t1, [await tix(), t1]);
 await key(p, ' ', 300); r = await H('return g'); ok('Space plays the trail again', r.st == 'play' && r.trail && !r.gaveUp && r.score == 0 && r.endNew == '', r);
 await key(p, 'Enter'); await p.waitForTimeout(450); await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(200); await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(900); r = await H('return g');
 ok('a click on the pill gives up too', r.st == 'over' && r.gaveUp && r.rec.tg == 1, r);
 await key(p, ' ', 300); await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1500); r = await H('return g');
 ok('a trail game that is lost is counted as before', r.st == 'over' && r.trail && !r.gaveUp && r.rec.tg == 2, r);
 // Mossy Leap again, the save
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(300); r = await H('return g'); ok('back to Mossy Leap', r.st == 'play' && !r.trail && r.lvl == 0 && r.score == 0, r);
 await H('h.set({x:38*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(220); r = await H('return g'); ok('a level gives 500 points as before', r.lvl == 1 && r.score == 500, r);
 await key(p, 'Enter'); const mid = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await saved();
 ok('a paused Mossy Leap game is saved with the same eight fields', (() => { try { const o = JSON.parse(snap); return Object.keys(o).sort().join() == 'lives,lvl,rc,rk,rl,score,total,v' && o.lvl == 1 && o.score == mid.score; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); B = await box(p); r = await H('return g');
 ok('after a reload: the saved game waits, the medals and the Butterfly are kept and nothing is announced', r.st == 'ready' && r.skip && r.lvl == 1 && r.score == mid.score && r.mpts == 7 && r.md.join() == '2,1,2,0,1,1' && r.bfOn && !r.newMds.length && !/MEDAL/.test(bans(r)), r);
 await key(p, 'k', 450); await p.click('[data-tab="2"]'); await p.waitForTimeout(250); await p.mouse.move(5, 5); await p.waitForTimeout(300); c = await card(p);
 ok('the Medals page shows 7 points and the switch on, and fits', c && c.pts == '7' && c.sw == '11' && /Butterfly: on/.test(c.swTxt) && c.rows == 'bs2,lv1,cn2,kg0,ts1,tst1' && c.sh <= c.ch + 1 && c.okVis && c.rowsIn, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.click('[data-gp=pl-bfly]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('a click turns the Butterfly off', c.sw == '10' && !r.bfOn && (await lsRec(p)).bf === 0 && r.helpPg == 2, c.sw);
 for (let i = 0; i < 4; i++) await key(p, 'Tab'); c = await card(p); ok('Tab reaches the open switch', c.foc == 'pl-bfly', c.foc);
 await key(p, 'Enter', 250); c = await card(p); r = await H('return g'); ok('Enter turns it on again, the card and the focus stay', c && c.sw == '11' && c.foc == 'pl-bfly' && r.bfOn && (await lsRec(p)).bf === 1, c && [c.sw, c.foc]);
 await key(p, 'Escape'); await key(p, ' ', 300); r = await H('return g'); ok('Space continues the saved game', r.st == 'play' && !r.trail && r.lvl == 1 && r.score == mid.score, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone with every medal; then a record file that cannot be read
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const FULL = JSON.stringify({bs:20000, lv:12, cn:2500, kg:7, ts:250, lc:9, g:30, tst:[3,3,3,3,3]});
 await q.evaluate(s => localStorage.setItem('wl-plat-rec', s), FULL);
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: 18 points from old records open the Butterfly but leave it off, nothing is announced or written', r.mpts == 18 && r.bfOpen && !r.bfOn && !r.newMds.length && (await lsRaw(q)) == FULL, r);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(500); await q.evaluate(() => document.querySelector('[data-tab="2"]').click()); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Medals page is inside the screen with every step lit and the switch open', c && c.l >= -1 && c.r <= c.iw + 1 && c.rows == 'bs3,lv3,cn3,kg3,ts3,tst3' && c.chips == '1'.repeat(18) && c.rowsIn && c.pts == '18' && c.sw == '10' && c.swIn && c.tabRow && c.sh <= c.ch + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=pl-bfly]').click()); await q.waitForTimeout(300); c = await card(q); r = await HM('return g'); ok('phone: a tap turns the Butterfly on', c.sw == '11' && r.bfOn && (await lsRec(q)).bf === 1, c.sw);
 await q.evaluate(() => document.querySelector('[data-gp=pl-ok]').click()); await q.waitForTimeout(200);
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500); await q.evaluate(() => localStorage.setItem('wl-plat-rec', '{broken'));
 await q.reload(); await q.waitForTimeout(5500); await quiet(q); await open(q, M.app); await quiet(q); r = await HM('return g');
 ok('a record file that cannot be read: no medals, no Butterfly', r.recBad && r.mpts == 0 && !r.bfOn && r.md.join() == '0,0,0,0,0,0', r);
 await HM('h.card(2); return 1'); await q.waitForTimeout(300); c = await card(q); ok('the Medals page says so and still fits', c && c.bad && !c.give && c.pts == '0' && c.sw == '00' && c.sh <= c.ch + 1, c);
 await q.evaluate(() => document.querySelector('[data-gp=pl-ok]').click()); await q.waitForTimeout(200); await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500);
 ok('the unreadable file is left alone', (await lsRaw(q)) == '{broken', await lsRaw(q));
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
