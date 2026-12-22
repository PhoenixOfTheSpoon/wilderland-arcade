// Games Polish, lap 1: Sprout Farm (40a). Drawn crops, beds, order board and seed crate, keys, pops, How to play card, records, bed looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.farm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('farm')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=fm-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=fm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=fm-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.dataset.v).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), crops:c.querySelectorAll('[data-gp=fm-crops] canvas').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=fm-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['farm'] || null)`);
 const key = (q, k, rep) => q.evaluate(([k, rep]) => window.dispatchEvent(new KeyboardEvent('keydown', {key:k, repeat:!!rep, bubbles:true, cancelable:true})), [k, rep]);
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('farm'"), src.indexOf("A.register('cardbattle'"));
 ok('no emoji or symbol characters in the Sprout Farm code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g'), snap;
 ok('opens on the start screen, records empty, plain beds', r.st == 'ready' && !r.rec.bs && r.skin == 'plain' && !r.recBad && !r.resumed && !r.bad, r);
 ok('the board is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, five crop pictures, records, looks, plain characters only', r && /How to play/.test(r.txt) && /Water\./.test(r.txt) && /pays double/.test(r.txt) && /grows in 14 s/.test(r.txt) && /worth 70/.test(r.txt) && r.crops == 5 && r.recs == '0,0,0,0,0,0' && r.sks == 'plain1,log0,stone0,gold0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch, r.okVis]);
 ok('opening the card did not start a day', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'plain' && !(await H('return g.rec.pk')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no day starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'farm', r);
 await key(p, ' ', true); await p.waitForTimeout(80); ok('a held Space does not start a day', (await H('return g.st')) == 'ready');
 // playing
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H('h.set({hold:true}); return 1'); r = await H('return g');
 ok('Space starts: a full day, two orders, twelve empty beds, an empty basket', r.st == 'play' && Math.abs(r.timeLeft - r.dayLen) < 1 && r.dayLen == 120 && r.orders.length >= 2 && r.orders.length <= 3 && r.plots.length == 12 && r.plots.every(q => !q.c) && r.score == 0, r);
 await H('h.help(); return 1'); ok('the card cannot open during a day', !(await hasCard(p)));
 const P = r.px;
 await p.mouse.click(...at(B, ...P[0])); r = await H('return g'); ok('a click on an empty bed plants the chosen seed, watered', r.plots[0].c == 'carrot' && r.plots[0].water == 1 && r.plots[0].g == 0, r.plots[0]);
 await p.keyboard.press('2'); await p.mouse.click(...at(B, ...P[1])); r = await H('return g'); ok('2 picks corn', r.seed == 1 && r.plots[1].c == 'corn', r.plots[1]);
 await p.mouse.click(...at(B, 2.5*480/7, 530)); r = await H('return g'); ok('a click on the third seed picks tomato', r.seed == 2, r.seed);
 await H('h.sim(3); return 1'); r = await H('return g'); ok('3 seconds on: the carrot is half grown and its soil is drier (old speeds)', Math.abs(r.plots[0].g - .5) < .02 && Math.abs(r.plots[0].water - (1 - 3/7)) < .02 && Math.abs(r.plots[1].g - 3/9) < .02 && Math.abs(r.timeLeft - 117) < 1.1, [r.plots[0], r.plots[1], r.timeLeft]);
 await H('h.set({plots:[{i:0, c:"carrot", g:.5, water:0}]}); h.sim(.5); return 1'); r = await H('return g'); ok('a dry plant stops growing and starts to wilt', r.plots[0].g == .5 && Math.abs(r.plots[0].wilt - .5) < .01, r.plots[0]);
 await p.waitForTimeout(120); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...P[0])); r = await H('return g'); ok('a click waters it (splash sparks)', r.plots[0].water == 1 && r.plots[0].c == 'carrot' && r.parts > 0, [r.plots[0], r.parts]);
 await H('h.set({plots:[{i:0, c:"carrot", g:.99}]}); h.sim(.2); return 1'); r = await H('return g'); ok('it turns ripe', r.plots[0].g >= 1);
 await p.mouse.click(...at(B, ...P[0])); r = await H('return g'); ok('a click picks it: 5 points, into the basket, a pop and a flying carrot', !r.plots[0].c && r.inv.carrot == 1 && r.score == 5 && r.picked == 1 && r.pops.includes('+5') && r.flies == 1, r);
 // orders
 await H('h.set({orders:[{need:{carrot:1, corn:1}}, {need:{pumpkin:2}, t:30}]}); return 1'); r = await H('return g'); ok('an order shows what it pays: double the crops (old rule)', r.orders[0].pay == 110 && r.orders[1].pay == 280 && !r.orders[0].can, r.orders);
 await p.mouse.click(...at(B, 84, 90)); r = await H('return g'); ok('an order that cannot be filled says what is missing and sells nothing', r.score == 5 && r.sold == 0 && r.pops.includes('Need 1 more corn') && r.inv.carrot == 1, r.pops);
 await H('h.set({inv:{corn:1}}); return 1'); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 84, 90)); r = await H('return g'); ok('a full order sells: points, basket emptied, a new order comes, records counted', r.score == 115 && r.sold == 1 && r.inv.carrot == 0 && r.inv.corn == 0 && r.orders.length == 2 && r.pops.includes('+110') && r.rec.o == 1 && r.rec.bp == 110 && r.rec.bs == 115, r);
 // keys
 await p.mouse.click(...at(B, ...P[5])); await p.keyboard.press('ArrowRight'); r = await H('return g'); ok('an arrow moves the gold frame', r.kb && r.cur.z == 'p' && r.cur.i == 6 && r.plots[5].c == 'tomato', r.cur);
 await p.keyboard.press('W'); await p.keyboard.press('W'); r = await H('return g'); ok('a capital W moves it up, onto the order board from the top row', r.cur.z == 'o' && r.cur.i == 1, r.cur);
 await p.keyboard.press('a'); await p.keyboard.press(' '); r = await H('return g'); ok('Space on an order that cannot be filled sells nothing', r.cur.i == 0 && r.sold == 1 && r.score == 115, r);
 await p.keyboard.press('s'); await p.keyboard.press('1'); await p.keyboard.press('Enter'); r = await H('return g'); ok('Enter on an empty bed plants there', r.cur.z == 'p' && r.cur.i == 0 && r.plots[0].c == 'carrot', [r.cur, r.plots[0]]);
 await H('h.set({plots:[{i:0, c:"carrot", g:1}]}); return 1'); await key(p, ' ', true); r = await H('return g'); ok('a held Space is not a press', r.plots[0].c == 'carrot' && r.inv.carrot == 0, r.plots[0]);
 await p.waitForTimeout(100); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // losses (the old rules), shown now
 await H('h.set({plots:[{i:3, c:"berry", g:.3, water:0, wilt:5.9}]}); h.sim(.2); return 1'); r = await H('return g'); ok('a plant left dry too long wilts away and says so', !r.plots[3].c && r.wilted == 1 && r.pops.includes('Wilted'), r);
 await H('h.set({orders:[{need:{corn:1}, t:.1}, {need:{berry:1}, t:20}]}); h.sim(.15); return 1'); r = await H('return g'); ok('an order whose time runs out leaves and says so', r.pops.includes('Order left') && r.orders.every(o => o.t > 0) && r.orders.length >= 1 && r.sold == 1, r.orders);
 await H('h.set({timeLeft:30.02, warned:0}); h.sim(.05); return 1'); r = await H('return g'); ok('a banner at 30 seconds', /30 SECONDS/.test(r.ban), r.ban);
 // Animations off
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(700); await H('h.set({plots:[{i:8, c:"corn", g:1}]}); return 1'); await p.mouse.click(...at(B, ...P[8])); r = await H('return g');
 ok('Animations off: no sparks and no flying crop, the pick still counts', r.parts == 0 && r.flies == 0 && r.inv.corn == 1, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // a look
 await H('h.set({score:1495, plots:[{i:9, c:"berry", g:1}]}); return 1'); await p.mouse.click(...at(B, ...P[9])); await p.waitForTimeout(200); r = await H('return g');
 ok('1,500 points earn the Log Border and it is put on', r.score == 1500 && r.rec.bs == 1500 && r.rec.pk == 'log' && r.skin == 'log' && (r.ban + r.bq.join()).includes('NEW LOOK: LOG BORDER'), r);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // the save
 const before = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); snap = JSON.parse(await saved(p, app));
 ok('the snapshot holds the old fields plus this day\'s counts', snap && snap.v == 1 && snap.plots.length == 12 && snap.plots[0].c == 'carrot' && snap.score == 1500 && snap.inv.corn == 1 && snap.inv.berry == 1 && Array.isArray(snap.orders) && snap.so == 1 && snap.pk == before.picked && snap.wl == 1, snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the day waits on its saved screen', r.st == 'ready' && r.resumed && r.score == 1500 && r.inv.corn == 1 && r.plots[0].c == 'carrot' && r.skin == 'log', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap2 = JSON.parse(await saved(p, app));
 ok('a loaded day that is closed again without playing stays saved', snap2 && snap2.score == 1500 && snap2.inv.corn == 1 && JSON.stringify(snap2.plots) == JSON.stringify(snap.plots), snap2);
 await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(100); await H('h.set({hold:true}); return 1'); r = await H('return g');
 ok('a click continues it and the basket is still full (it used to be emptied)', r.st == 'play' && r.score == 1500 && r.inv.corn == 1 && r.inv.berry == 1 && r.sold == 1 && r.plots[0].c == 'carrot', r);
 // the end of the day
 await H('h.set({timeLeft:.04}); h.sim(.1); return 1'); r = await H('return g'); ok('the day ends at sunset', r.st == 'over' && r.overT > 0 && r.rec.g == 1 && r.timeLeft == 0, r);
 await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 200)); r = await H('return g'); ok('a key or click right at the end does not skip the end screen', r.st == 'over' && r.score == 1500, r.st);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); ok('a finished day leaves no save', (await saved(p, app)) == 'null');
 await open(p, app); await p.waitForTimeout(300); B = await box(p); r = await H('return g'); await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); r = await card(p);
 ok('the card shows the records and the earned look', r && r.recs == '1500,1,110,1,' + (before.picked) + ',1' && r.sks == 'plain1,log1,stone0,gold0', r && [r.recs, r.sks]);
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); ok('a look can be picked in the card', (await H('return g.skin')) == 'plain' && (await H('return g.rec.pk')) == 'plain');
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g');
 ok('a new day starts from nothing; the records stay', r.st == 'play' && r.score == 0 && !r.inv.corn && r.plots.every(q => !q.c) && r.rec.bs == 1500 && r.sold == 0, r);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone, with a save made by the old version (no counts, a growing plant, a ripe one, a basket)
 const old = {v:1, inv:{carrot:2, corn:1}, orders:[{need:{carrot:2}, t:40}, {need:{corn:1, tomato:1}, t:22.5}], score:345, timeLeft:61.5, plots:Array.from({length:12}, (_, i) => i == 0 ? {c:'tomato', g:.4, water:.6, wilt:0} : i == 5 ? {c:'pumpkin', g:1.02, water:.2, wilt:3} : {c:null, g:0, water:0, wilt:0})};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{farm:old}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(1200); let MB = await box(q); r = await HM('return g');
 ok('phone: an old save loads on its saved screen with everything in it', r.st == 'ready' && r.resumed && r.score == 345 && r.inv.carrot == 2 && r.plots[5].c == 'pumpkin' && r.orders.length == 2 && r.touch, r);
 ok('phone: the board fits the screen', MB.x >= -1 && MB.x + MB.w <= MB.iw + 1, MB);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(MB, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens, says tap, fits the width and shows Got it', r && /Tap a seed/.test(r.txt) && !/press 1 to 5/.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1, r && [r.l, r.r, r.iw, r.sh, r.ch]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=fm-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(MB, 240, 200)); await q.waitForTimeout(150); await HM('h.set({hold:true}); return 1'); r = await HM('return g');
 ok('phone: a tap continues the day; that tap does nothing else', r.st == 'play' && r.score == 345 && r.plots.filter(x => x.c).length == 2 && Math.abs(r.timeLeft - 61.5) < .5, r);
 await q.touchscreen.tap(...at(MB, ...r.px[5])); r = await HM('return g'); ok('phone: a tap picks the ripe pumpkin', !r.plots[5].c && r.inv.pumpkin == 1 && r.score == 350, r);
 await q.touchscreen.tap(...at(MB, 84, 90)); r = await HM('return g'); ok('phone: a tap sells the carrot order', r.score == 350 + 80 && r.inv.carrot == 0 && r.sold == 1, r);
 await q.touchscreen.tap(...at(MB, 4.5*480/7, 530)); await q.touchscreen.tap(...at(MB, ...r.px[11])); r = await HM('return g'); ok('phone: a tap on a seed and on a bed plants a strawberry', r.plots[11].c == 'berry', r.plots[11]);
 await q.waitForTimeout(200); if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 // saves that cannot be read are left alone
 for (const [nm, sv] of [['has no beds', {v:1, inv:{}, orders:[], score:50, timeLeft:30, plots:'x'}], ['is from another version', {v:7, day:3}], ['names an unknown crop', {v:1, inv:{}, orders:[{need:{melon:1}, t:9}], score:1, timeLeft:9, plots:Array.from({length:12}, () => ({c:null, g:0, water:0, wilt:0}))}]]) {
  const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{farm:sv}}}); const HX = mk(X.p);
  await open(X.p, X.app); await resume(X.p); await X.p.waitForTimeout(800); r = await HX('return g');
  await X.p.evaluate(X.app+'.closeAll()'); await X.p.waitForTimeout(800); snap = await saved(X.p, X.app);
  ok('a saved day that ' + nm + ': a fresh start screen, and the save is left as it was', r.st == 'ready' && !r.resumed && r.bad && snap == JSON.stringify(sv), {r, snap});
  await X.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
