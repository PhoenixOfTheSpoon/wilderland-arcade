// Games Polish, lap 3: Sprout Farm (44h). Orders keep their place on the board, H opens the card (also in a pause), Tab / Enter on the card,
// the Moon Garden (the Greenhouse at night: five crops of its own, every order asks for three, own records, opens after 2 lists), the Moonstone look,
// and that the day, its save and its records are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.farm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('farm')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fm-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length, a = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     gvs:[...c.querySelectorAll('[data-gv]')].map(e => e.dataset.gv + e.dataset.open + e.dataset.on).join(), gvRow:(() => { const t = [...c.querySelectorAll('[data-gp=fm-gvs] > *')].map(e => Math.round(e.getBoundingClientRect().top)); return t.length + ':' + (new Set(t)).size; })(),
     rrec:[...c.querySelectorAll('[data-rrec]')].map(e => e.dataset.v).join(), lock:!!c.querySelector('[data-gp=fm-rlock]'), go:!!c.querySelector('[data-gp=fm-rgo]'), live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.live).join(), foc:a && a.dataset ? a.dataset.live || '' : '', ring:a && a.dataset && a.dataset.live ? a.style.outline : ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=fm-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['farm'] || null)`);
 const key = (q, k, rep) => q.evaluate(([k, rep]) => window.dispatchEvent(new KeyboardEvent('keydown', {key:k, repeat:!!rep, bubbles:true, cancelable:true})), [k, rep]);
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('farm'"), src.indexOf("A.register('cardbattle'"));
 ok('the Sprout Farm code is plain ASCII', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 // a record from before this build
 const OLD = {g:3, bs:1600, pk:'log', gb:900, gg:1, o:5, cp:9, bo:2, bp:140};
 await p.evaluate(o => localStorage.setItem('wl-farm-rec', JSON.stringify(o)), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c2, snap;
 ok('an old record loads unchanged: no Moon Garden yet, the picked look is kept', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.skin == 'log' && r.gv == 0 && !r.mOpen && r.rOpen && r.NEED_M == 2 && r.M_LOOK == 3, r.rec);
 // the keyboard and the card
 await p.keyboard.press('h'); await p.waitForTimeout(200); c2 = await card(p); r = await H('return g');
 ok('H opens How to play on the start screen', c2 && c2.tabs == '1,0,0' && r.st == 'ready' && /H opens this card/.test(c2.txt) && c2.foc == '', c2 && c2.tabs);
 ok('the How to play page still fits', c2 && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, c2 && [c2.sh, c2.ch, c2.wide]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('H'); await p.waitForTimeout(150); ok('capital H closes it and nothing starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('H'); await p.waitForTimeout(150); c2 = await card(p); ok('capital H opens it too; locked looks are not stops for Tab', c2 && c2.live == 't0,t1,t2,kplain,klog,ok', c2 && c2.live);
 await p.keyboard.press('Tab'); c2 = await card(p); ok('Tab goes to the first tab with a red ring', c2.foc == 't0' && /solid/.test(c2.ring) && (await H('return g.kbFoc')), [c2.foc, c2.ring]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press(' '); await p.waitForTimeout(150); c2 = await card(p); r = await H('return g');   /* 45y: one more Tab, the Medals tab is a stop now */
 ok('Space on a look picks it, the card stays and the ring stays on it', c2 && c2.foc == 'kplain' && /solid/.test(c2.ring) && r.skin == 'plain' && r.rec.pk == 'plain' && r.st == 'ready', [c2 && c2.foc, r.skin]);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); c2 = await card(p);
 ok('Shift+Tab goes back, Enter on the Greenhouse tab turns the page and keeps the ring there', c2 && c2.tabs == '0,1,0' && c2.foc == 't1' && /solid/.test(c2.ring), c2 && [c2.tabs, c2.foc]);
 ok('the Greenhouse page: four records, day and night and two looks on one line, the Moon Garden locked', c2.rrec == '900,1,0,0' && c2.gvs == '011,100' && c2.sks == 'glass0,moon0' && c2.gvRow == '4:1' && /The Moon Garden\./.test(c2.txt) && /2 lists/.test(c2.txt) && c2.live == 't0,t1,t2,g0,go,ok' && c2.ascii, c2);
 ok('the Greenhouse page fits', c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide, [c2.sh, c2.ch, c2.wide]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gv="1"]', {force:true}); await p.waitForTimeout(100); r = await H('return g'); ok('the locked Moon Garden cannot be picked', r.rec.gv == null && r.gv == 0);
 await p.keyboard.press('Shift+Tab'); c2 = await card(p); ok('Shift+Tab from outside the ring goes to the last stop, Got it', c2.foc == 'ok', c2.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter on Got it closes the card', !(await hasCard(p)) && !(await H('return g.kbFoc')));
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(150); ok('Enter with nothing in the ring closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('Tab'); await p.click('[data-tab="1"]'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(150);
 ok('after a mouse click Space closes the card as before', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'farm');
 // the day: orders keep their place
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); const P = r.px;
 ok('a day starts with two orders in the first two places', r.st == 'play' && r.orders.length == 2 && r.orders.map(o => o.s).join() == '0,1', r.orders);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H does nothing while the day runs', !(await hasCard(p)) && !(await H('return g.paused')));
 await H('h.set({hold:true, inv:{corn:2, carrot:1}, orders:[{need:{pumpkin:2}, t:1},{need:{corn:2}, t:40},{need:{carrot:1}, t:40}]}); return 1'); r = await H('return g');
 ok('three orders sit in places 0, 1, 2', r.orders.map(o => o.s).join() == '0,1,2');
 await H('h.set({hold:false}); h.sim(1.1); h.set({hold:true}); return 1'); r = await H('return g'); const corn = r.orders.find(o => o.need.corn), car = r.orders.find(o => o.need.carrot && !o.need.corn && Object.keys(o.need).length == 1);
 ok('the first order leaves: the other two stay in places 1 and 2', corn && corn.s == 1 && car && car.s == 2 && r.pops.includes('Order left'), r.orders);
 await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const s0 = r.score; await p.mouse.click(...at(B, 84 + 155, 90)); r = await H('return g');
 ok('a click on the middle place sells the middle order (corn, 140 points)', r.score == s0 + 140 && r.inv.corn == 0 && r.inv.carrot == 1 && r.sold == 1, [r.score, s0, r.inv]);
 const car2 = r.orders.find(o => o.need.carrot == 1 && Object.keys(o.need).length == 1 && o.s == 2); ok('the carrot order is still in the third place, and the new order took a free one', !!car2 && r.orders.length >= 2 && new Set(r.orders.map(o => o.s)).size == r.orders.length && r.orders.every(o => o.s >= 0 && o.s <= 2), r.orders);
 await p.mouse.click(...at(B, 84 + 310, 90)); r = await H('return g'); ok('a second fast click on the third place sells the carrot order, not another one', r.score == s0 + 180 && r.inv.carrot == 0 && r.sold == 2, [r.score, r.inv]);
 await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowRight'); await H('h.set({inv:{tomato:1}, orders:[{need:{pumpkin:1}},{need:{tomato:1}},{need:{pumpkin:1}}]}); return 1'); r = await H('return g'); const s1 = r.score;
 await p.keyboard.press('Enter'); r = await H('return g'); ok('the gold frame on the order board presses the order in that place', r.cur.z == 'o' && r.cur.i == 1 && r.score == s1 + 60, [r.cur, r.score, s1]);
 // H in a pause
 await H('h.pause(); return 1'); await p.waitForTimeout(450); const tl0 = await H('return g.timeLeft'); await p.keyboard.press('h'); await p.waitForTimeout(200); c2 = await card(p); r = await H('return g');
 ok('H in a pause opens the card and the day stays paused', c2 && c2.tabs == '1,0,0' && r.paused && r.st == 'play');
 await p.click('[data-tab="1"]'); await p.waitForTimeout(150); c2 = await card(p); ok('in a pause the Greenhouse page has no Open button', c2 && !c2.go && c2.tabs == '0,1,0', c2 && c2.live);
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await H('return g'); ok('H closes it: still paused, the clock did not move', !(await hasCard(p)) && r.paused && r.timeLeft == tl0, [r.timeLeft, tl0]);
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('Space goes on', !(await H('return g.paused')));
 // the snapshot gained only the place of each order
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); snap = JSON.parse(await saved(p, app));
 ok('the saved day has the same fields, and each order carries its place', snap && snap.v == 1 && Object.keys(snap).sort().join() == 'inv,orders,pk,plots,score,so,timeLeft,v,wl' && snap.orders.every(o => o.s >= 0 && o.s <= 2 && Object.keys(o).sort().join() == 'need,s,t'), snap && snap.orders);
 const sv = snap.score, so = snap.orders.map(o => o.s).join();
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved day is back with every order in its place', r.st == 'ready' && r.resumed && r.score == sv && r.orders.map(o => o.s).join() == so, [r.st, r.score, r.orders]);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H opens the card over a saved day', await hasCard(p)); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({hold:true, timeLeft:.04}); h.set({hold:false}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('the day ends as before', r.st == 'over' && r.rec.g == 4 && r.rec.bs == 1600, [r.st, r.rec]);
 // the Moon Garden
 const tk0 = await p.evaluate(app+'.P.tickets'), st0 = await p.evaluate(`JSON.stringify([${app}.P.stats && ${app}.P.stats.farmOrders, ${app}.P.stats && ${app}.P.stats.farmBest, ${app}.P.plays && ${app}.P.plays.farm])`);
 const list = async (gT) => { if ((await H('return g.mode')) != 'r') await H('return h.swap("r")'); await p.waitForTimeout(800); await H('h.set({overT:0}); return h.start()'); const k = (await H('return g.crops[0]')); await H(`h.set({hold:true, gDone:9, gT:${gT}, inv:{${k}:1}, orders:[{need:{${k}:1}}]}); return 1`); await p.waitForTimeout(100); await p.mouse.click(...at(B, 84, 90)); await p.waitForTimeout(150); return H('return g'); };
 await p.waitForTimeout(800); r = await list(70); ok('a second Greenhouse list opens the Moon Garden', r.rec.gg == 2 && r.rec.gb == 700 && r.mOpen && r.gv == 0 && r.rec.mg == null, r.rec);
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(200); c2 = await card(p);
 ok('H on the Greenhouse end screen opens its page; the Moon Garden is a stop for Tab now', c2 && c2.tabs == '0,1,0' && c2.gvs == '011,110' && c2.live == 't0,t1,t2,g0,g1,ok', c2 && [c2.tabs, c2.gvs, c2.live]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); c2 = await card(p); r = await H('return g');
 ok('Tab and Enter pick the Moon Garden: night crops, a fresh start screen, the ring stays', c2 && c2.gvs == '010,111' && c2.foc == 'g1' && r.gv == 1 && r.rec.gv == 1 && r.mode == 'r' && r.st == 'ready' && r.crops.join() == 'beet,peas,blue,pepper,egg', [c2 && c2.gvs, r.gv, r.st, r.crops]);
 ok('the page still fits with everything open', c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.gvRow == '4:1', [c2.sh, c2.ch, c2.wide, c2.gvRow]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('a Moon Garden list starts: three orders in three places, each asks for exactly three night crops', r.st == 'play' && r.mode == 'r' && r.orders.length == 3 && r.orders.map(o => o.s).join() == '0,1,2' && r.orders.every(o => Object.values(o.need).reduce((a, x) => a + x, 0) == 3 && Object.keys(o.need).every(k => r.crops.includes(k))), r.orders);
 await H('h.set({hold:true}); return 1'); await p.mouse.click(...at(B, ...P[0])); await p.keyboard.press('5'); await p.mouse.click(...at(B, ...P[1])); r = await H('return g');
 ok('planting uses the night seeds (beet, then eggplant on 5)', r.plots[0].c == 'beet' && r.plots[1].c == 'egg', r.plots.slice(0, 2));
 await H('h.set({plots:[{i:0,c:"beet",g:.3,water:0},{i:1,c:"egg",g:.2,water:0},{i:2,c:"peas",g:.7},{i:3,c:"blue",g:.8},{i:4,c:"pepper",g:1},{i:5,c:"egg",g:1},{i:6,c:"blue",g:1},{i:7,c:"peas",g:1},{i:8,c:"beet",g:1},{i:9,c:"pepper",g:.7}], inv:{beet:2, blue:1}, orders:[{need:{beet:2, blue:1}},{need:{peas:1, pepper:1, egg:1}},{need:{egg:3}}]}); h.sim(30); return 1'); r = await H('return g');
 ok('30 dry seconds: nothing wilts and no order leaves', r.plots[0].c == 'beet' && r.plots[0].g == .3 && r.wilted == 0 && r.orders.length == 3 && r.gT > 30, [r.plots[0], r.gT]);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const px = await p.evaluate(() => { const c = document.querySelector('[data-gp=fm-wrap] canvas'), d = c.getContext('2d').getImageData(Math.round(8*c.width/480), Math.round(300*c.height/560), 1, 1).data; return [d[0], d[1], d[2]]; });
 ok('the garden is dark there (the night glass, read from the canvas)', px[0] < 110 && px[2] > px[0], px);
 await p.mouse.click(...at(B, ...P[0])); r = await H('return g'); ok('one click waters the whole row', r.plots[0].water == 1 && r.plots[1].water == 1);
 await p.mouse.click(...at(B, ...P[5])); r = await H('return g'); ok('picking a ripe eggplant fills the basket and gives no points', !r.plots[5].c && r.inv.egg == 1 && r.score == 0 && !r.pops.includes('+5'), [r.inv, r.pops]);
 await p.mouse.click(...at(B, 84 + 310, 90)); r = await H('return g'); ok('an order that cannot be filled names the night crop', r.pops.includes('Need 2 more eggplant') && r.gDone == 0, r.pops);
 await p.mouse.click(...at(B, 84, 90)); r = await H('return g');
 ok('a full order is sold: 1 of 10; the other two keep their places and a new one takes the first', r.gDone == 1 && r.orders.length == 3 && r.inv.beet == 0 && r.pops.includes('1 of 10') && r.orders.find(o => o.need.egg == 3).s == 2 && r.orders.find(o => o.need.peas == 1 && o.need.pepper == 1 && o.need.egg == 1).s == 1 && r.orders[2].s == 0, r.orders);
 await H('h.pause(); return 1'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(150); c2 = await card(p); ok('H in a paused list opens the Greenhouse page, and day or night cannot be changed mid-list', c2 && c2.tabs == '0,1,0'); await p.click('[data-gv="0"]'); await p.waitForTimeout(150); r = await H('return g');
 ok('picking By day in a pause changes the next list only: this one goes on with its night crops', r.gv == 1 && r.st == 'play' && r.rec.gv == 0 && r.plots[1].c == 'egg' && r.orders.length == 3, [r.gv, r.st, r.rec.gv]);
 await p.click('[data-gv="1"]'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(350); await H('h.set({hold:true}); return 1'); r = await H('return g'); ok('back in the list', !r.paused && r.rec.gv == 1 && r.st == 'play');
 await H('h.set({gDone:9, gT:88.82, inv:{beet:1}, orders:[{need:{beet:1}}]}); return 1'); await p.mouse.click(...at(B, 84, 90)); await p.waitForTimeout(200); r = await H('return g');
 ok('the tenth order ends it: its own best time and count, the Greenhouse records untouched', r.st == 'over' && r.rec.mb == 888 && r.rec.mg == 1 && r.rec.gb == 700 && r.rec.gg == 2 && r.gNew && r.skin == 'sun', r.rec);   /* 45y: 88.8 s is a gold medal, the seventh medal point, so the Sunflower beds are put on */
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 r = await list(120); ok('a slower list keeps the best time', r.gv == 1 && r.rec.mb == 888 && r.rec.mg == 2 && !r.gNew, r.rec);
 r = await list(60.5); ok('the third Moon Garden list earns the Moonstone look', r.rec.mb == 605 && r.rec.mg == 3 && r.skin == 'moon' && r.newSk == 'Moonstone' && r.rec.pk == 'moon' && r.rec.gg == 2, r.rec);
 const tk1 = await p.evaluate(app+'.P.tickets'), st1 = await p.evaluate(`JSON.stringify([${app}.P.stats && ${app}.P.stats.farmOrders, ${app}.P.stats && ${app}.P.stats.farmBest, ${app}.P.plays && ${app}.P.plays.farm])`);
 ok('the Moon Garden gave no tickets and touched no stat', tk1 == tk0 && st1 == st0, [tk0, tk1, st0, st1]);
 await p.waitForTimeout(800); await H('h.start(); h.set({hold:true}); return 1'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('a Moon Garden list is never a saved game', (await saved(p, app)) == 'null');
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await p.waitForTimeout(600); B = await box(p); r = await H('return g');
 ok('after a reload: the day game start screen, every record and the Moonstone look kept', r.mode == 'c' && r.st == 'ready' && !r.resumed && r.rec.mb == 605 && r.rec.mg == 3 && r.rec.gb == 700 && r.rec.gg == 2 && r.rec.g == 4 && r.rec.bs == 1600 && r.rec.gv == 1 && r.skin == 'moon' && r.crops[0] == 'carrot', r.rec);
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); r = await H('return g'); ok('the Greenhouse button opens the garden picked last (the Moon Garden)', r.mode == 'r' && r.gv == 1 && r.crops[0] == 'beet');
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({hold:true, plots:[{i:0,c:"tomato",g:.6},{i:1,c:"pumpkin",g:1},{i:5,c:"corn",g:.9}]}); return 1'); r = await H('return g');
 ok('back in Sprout Farm a day starts with the day crops and the Moonstone beds', r.mode == 'c' && r.st == 'play' && r.gv == 0 && r.crops.join() == 'carrot,corn,tomato,pumpkin,berry' && r.skin == 'moon' && r.orders.every(o => Object.keys(o.need).every(k => r.crops.includes(k))), [r.mode, r.crops]);
 await p.mouse.click(...at(B, ...P[1])); r = await H('return g'); ok('a pick is 5 points as before', r.score == 5 && r.pops.includes('+5'));
 await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone, with a save from before this build (orders without a place, four of them)
 const old = {v:1, inv:{carrot:1}, score:40, timeLeft:77, so:1, pk:2, wl:0, orders:[{need:{carrot:1}, t:30},{need:{corn:2}, t:30},{need:{tomato:1}, t:30},{need:{berry:1}, t:30}], plots:Array.from({length:12}, (x, i) => i == 0 ? {c:'corn', g:.5, water:.5, wilt:0} : {c:null, g:0, water:0, wilt:0})};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{farm:old}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(1000); let MBx = await box(q); r = await HM('return g');
 ok('phone: an old saved day loads; its first three orders get places 0, 1, 2 and the fourth waits', r.st == 'ready' && r.resumed && r.score == 40 && r.timeLeft == 77 && r.orders.map(o => o.s).join() == '0,1,2,-1' && r.plots[0].c == 'corn' && r.touch, [r.st, r.orders]);
 ok('phone: the board fits the screen', MBx.x >= -1 && MBx.x + MBx.w <= MBx.iw + 1, MBx);
 await q.touchscreen.tap(...at(MBx, 240, 200)); await q.waitForTimeout(300); await HM('h.set({hold:true}); return 1'); await q.touchscreen.tap(...at(MBx, 84, 90)); r = await HM('return g');
 ok('phone: a tap sells the first order, and the waiting fourth order moves into the free place', r.score == 80 && r.orders.length >= 3 && r.orders.find(o => o.need.berry).s == 0 && r.orders.find(o => o.need.corn).s == 1, r.orders);
 await HM('h.set({timeLeft:.04, hold:false}); return 1'); await q.waitForTimeout(500); await HM('h.set({rec:{g:3, gg:2}}); return 1'); r = await HM('return g'); ok('phone: the day ends', r.st == 'over');
 await q.waitForTimeout(800); await q.touchscreen.tap(...at(MBx, ...mid(r.MB))); await q.waitForTimeout(200); await q.touchscreen.tap(...at(MBx, ...mid((await HM('return g')).HB))); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the tap that opens the card presses nothing on it; the Greenhouse page fits the width, four on one line', c2 && c2.tabs == '0,1,0' && c2.l >= -1 && c2.r <= c2.iw + 1 && !c2.wide && c2.gvRow == '4:1' && c2.gvs == '011,110', c2 && [c2.l, c2.r, c2.iw, c2.wide, c2.gvRow, c2.gvs]);
 await q.waitForTimeout(200); await q.tap('[data-gv="1"]'); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap picks the Moon Garden', r.gv == 1 && r.mode == 'r' && r.st == 'ready');
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.evaluate(() => document.querySelector('[data-gp=fm-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(MBx, 240, 200)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap starts the list', r.st == 'play' && r.gv == 1);
 await q.touchscreen.tap(...at(MBx, 480/7*2.5, 530)); await q.touchscreen.tap(...at(MBx, ...r.px[5])); r = await HM('return g'); ok('phone: a tap on the third seed and a bed plants a blueberry', r.plots[5].c == 'blue', r.plots[5]);
 await q.waitForTimeout(300); if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
