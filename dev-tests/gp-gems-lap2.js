// Games Polish, lap 2: Gem Match (41q). Gem Orders (a second game with its own stars, never the arcade score), the order slip, End order,
// the Faceted look, gems that squash when they land, the checked save, the card's two pages and its 0.35 s guard.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.gems, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('gems')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=gm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=gm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=gm-ok]').getBoundingClientRect(), nt = c.querySelector('[data-gp=gm-onote]'), tot = c.querySelector('[data-gp=gm-otot]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, b:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent) || /[^\x00-\x7F]/.test(k.textContent),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), ords:[...c.querySelectorAll('[data-ord]')].map(e => e.dataset.open + e.dataset.stars).join(), note:nt ? nt.textContent : null, tot:tot ? tot.textContent : null, back:!!c.querySelector('[data-gp=gm-classic]'), pics:c.querySelectorAll('[data-gp=gm-olist] canvas').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=gm-card]'));
 const settle = async (q, HH) => { for (let i=0;i<50;i++) { await q.waitForTimeout(120); const r = await HH('return [g.anim, g.st]'); if (r[0] <= 0 || r[1] != 'play') break; } await q.waitForTimeout(80); };
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['gems'] || null)`);
 // boards with no three in a row: k = (x + 2y + s) % 5. Swapping (2,6) with (2,7) lines up three (or four) of kind `kind` in the bottom row.
 const three = kind => { const m = [...Array(8)].map((_, y) => [...Array(8)].map((_, x) => (x + 2*y) % 5)); m[7][1] = 4; return m.map(r => r.map(k => (k + kind + 1) % 5)); };
 const four = kind => { const m = [...Array(8)].map((_, y) => [...Array(8)].map((_, x) => (x + 2*y) % 5)); m[7][1] = 4; m[7][3] = 4; return m.map(r => r.map(k => (k + kind + 1) % 5)); };
 const setB = (HH, m, extra) => HH('h.set(' + JSON.stringify(Object.assign({k:m}, extra || {})) + '); return 1');
 const sw = HH => HH('return h.swap([2,6],[2,7])');
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('gems'"), src.indexOf("A.register('maze'") - 300);
 ok('no emoji or symbol characters in the Gem Match code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const OR = await (async () => { await open(p, app); return H('return h.ORD'); })();
 ok('ten orders, every one with moves, star steps and something to collect', OR.length == 10 && OR.every(o => o.n && o.m > o.b && o.b > o.a && o.a > 0 && Object.keys(o.need).length >= 1 && Object.keys(o.need).length <= 3 && Object.keys(o.need).every(k => (k == 'sp' || (+k >= 0 && +k < (o.six ? 6 : 5))) && o.need[k] > 0)), OR);
 let B = await box(p), r = await H('return g');
 ok('start screen: Gem Match, the Gem Orders button is there and locked', r.st == 'ready' && r.mode == 'c' && !r.oo && r.OB && r.OB.y > r.HB.y + r.HB.h && r.OB.y + r.OB.h < 520, r.OB);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 ok('locked: an order cannot be started', (await H('return h.order(0)')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, ...mid(r.OB))); await p.waitForTimeout(120); let c = await card(p);
 ok('the locked button opens the Gem Orders page: rules, ten locked orders, the lock note, no emoji', c && /Fill the order/.test(c.txt) && /no points and no tickets/.test(c.txt) && /Locked\. Reach a best score of 1,000/.test(c.note) && c.ords == Array(10).fill('00').join() && c.pics == 20 && !c.emoji && !c.back, c);
 ok('the Gem Orders page fits without scrolling', c && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 ok('opening the page did not start a game', (await H('return g.st')) == 'ready');
 await p.evaluate(() => document.querySelector('[data-gp=gm-ok]').click()); ok('the card ignores presses in its first 0.35 s', await hasCard(p));
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-ord="0"]', {force:true}); await p.waitForTimeout(150); ok('a locked order does nothing', (await hasCard(p)) && (await H('return g.mode')) == 'c');
 await p.click('[data-gp=gm-tab0]'); await p.waitForTimeout(150); c = await card(p);
 ok('the How to play tab shows the old page with six looks (45j: the Crown), and it still fits', c && /lines up 3 or more/.test(c.txt) && /Gem Orders opens at a best score of 1,000/.test(c.txt) && c.sks == 'plain1,frost0,carved0,gold0,facet0,crown0' && /All 10 orders/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && (await H('return g.helpTab')) == 0, c && [c.sks, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 6, 300)); await p.waitForTimeout(150); ok('a click on the backdrop closes the card', !(await hasCard(p)));
 await p.mouse.click(...at(B, ...mid(r.HB))); await p.waitForTimeout(450); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'gems');
 // unlock (best score 1,200 on record) and play order 1
 await H('h.set({rec:{bs:1200, gm:50}}); return 1'); const t0 = await tix(), l0 = await live();
 await p.keyboard.press('o'); await p.waitForTimeout(450); c = await card(p);
 ok('O opens the orders page: order 1 open, the others wait', c && (await H('return g.oo')) && c.ords == '10,' + Array(9).fill('00').join() && c.note == '' && /Your stars: 0 of 30/.test(c.tot), c && [c.ords, c.note, c.tot]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.click('[data-ord="1"]', {force:true}); await p.waitForTimeout(120); ok('order 2 cannot be started before order 1 is filled', (await hasCard(p)) && (await H('return g.mode')) == 'c');
 await p.click('[data-ord="0"]'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on order 1 starts it: 14 moves, five kinds of gem, nothing collected', r.mode == 'o' && r.oi == 0 && r.st == 'play' && r.moves == 14 && r.left == 12 && !(await hasCard(p)) && r.k.every(q => q.every(k => k >= 0 && k < 5)), r);
 ok('an order is not a saved game', (await H('return h.snap()')) === null);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await setB(H, three(0)); let res = await sw(H); let sq = false; for (let i = 0; i < 14 && !sq; i++) { await p.waitForTimeout(35); sq = await H('return g.sq'); } await settle(p, H); r = await H('return g');
 ok('a real swap of three diamonds counts on the slip and costs a move', res === true && r.og[0] >= 3 && r.moves == 13 && r.left <= 9 && r.mode == 'o', [res, r.og, r.moves]);
 ok('gems squash when they land (Animations on)', sq);
 ok('an order never reaches the arcade score, the tickets or the Gem Match records', (await live()) == l0 && (await tix()) == t0 && r.rec.bs == 1200 && r.rec.gm == 50 && !r.rec.sp && r.rec.og == 1, [await live(), l0, r.rec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // End order: asks twice once a move is made
 await p.mouse.click(...at(B, ...mid(r.EB))); await p.waitForTimeout(120); r = await H('return g'); ok('End order asks for a second press once a move is made', r.mode == 'o' && r.st == 'play' && r.endAsk > 0, r.endAsk);
 await p.mouse.click(...at(B, ...mid(r.EB))); await p.waitForTimeout(120); r = await H('return g'); ok('the second press ends the order: back on the Gem Match start screen', r.mode == 'c' && r.st == 'ready' && r.stars[0] == 0, r.st);
 await p.waitForTimeout(450); ok('start order 1 again from the hook', (await H('return h.order(0)')) === true);
 await p.keyboard.press('q'); await p.waitForTimeout(120); ok('Q with no move made ends the order at once', (await H('return g.mode')) == 'c');
 await p.waitForTimeout(450); await H('h.order(0); return 1');
 // fill it
 await setB(H, three(0), {og:{0:10}}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('the last diamonds fill the order: three stars for 1 move, the stars are kept', r.st == 'over' && r.mode == 'o' && r.oRes && r.oRes.won && r.oRes.stars == 3 && r.oRes.used == 1 && r.stars[0] == 3 && r.rec.od[0] == 3 && r.rec.ow == 1, [r.st, r.oRes, r.stars]);
 ok('filling an order pays nothing and saves nothing', (await live()) == l0 && (await tix()) == t0 && (await H('return h.snap()')) === null && r.rec.bs == 1200 && !r.rec.g);
 await p.keyboard.press(' '); await p.waitForTimeout(150); ok('the end screen cannot be skipped in its first 0.7 s', (await H('return g.st')) == 'over');
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('Space goes on to order 2 (15 moves, two kinds on the slip)', r.mode == 'o' && r.oi == 1 && r.st == 'play' && r.moves == 15 && r.left == 20, r);
 // run out of moves
 await setB(H, three(1), {moves:1}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('out of moves: the order is not filled, the end screen names what was missing, no stars', r.st == 'over' && r.oRes && !r.oRes.won && /round gems/.test(r.oRes.miss) && /10 triangles/.test(r.oRes.miss) && r.stars[1] == 0 && r.rec.ow == 1, r.oRes);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 240, 250)); await p.waitForTimeout(200); r = await H('return g'); ok('a click tries the same order again', r.mode == 'o' && r.oi == 1 && r.st == 'play' && r.moves == 15, r);
 // a worse result never lowers the stars
 await p.keyboard.press('q'); await p.waitForTimeout(450); await H('h.order(0); return 1'); await setB(H, three(0), {og:{0:10}, moves:2}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('a slower fill (1 star) never lowers the 3 stars on record', r.st == 'over' && r.oRes.won && r.oRes.stars == 1 && r.stars[0] == 3 && r.rec.od[0] == 3, [r.oRes, r.stars]);
 // special gems on the slip
 await p.waitForTimeout(800); await H('h.set({rec:{od:[3,1,1,0,0,0,0,0,0,0]}}); return 1'); await p.keyboard.press('o'); await p.waitForTimeout(450); c = await card(p);
 ok('the page from an order end screen: stars per order, the next one open, Back to Gem Match', c && c.ords == '13,11,11,10,00,00,00,00,00,00' && c.back && /Your stars: 5 of 30, orders filled: 3 of 10/.test(c.tot) && c.sh <= c.ch + 1 && c.okVis, c && [c.ords, c.tot, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.click('[data-ord="3"]'); await p.waitForTimeout(200); await setB(H, four(2)); await sw(H); await settle(p, H); r = await H('return g');
 ok('Striped Trio: lining up 4 makes a special gem and the slip counts it', r.mode == 'o' && r.oi == 3 && r.oMade >= 1 && r.sp.some(q => q.some(v => v == 1)) && !r.rec.sp, [r.oMade, r.left]);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 // the last order: six kinds, the Faceted look, then the list
 await p.keyboard.press('q'); await p.waitForTimeout(100); await p.keyboard.press('q'); await p.waitForTimeout(450); await H('h.set({rec:{od:[3,1,1,1,1,1,1,1,2,0]}}); return 1');
 ok('the Faceted look is still locked at 9 orders', (await H('return g.done')) == 9 && (await H('return g.skin')) == 'plain');
 await H('h.order(9); return 1'); r = await H('return g'); ok('Grand Order: 30 moves, the heart can be in the tray', r.oi == 9 && r.moves == 30 && r.level == 3, [r.oi, r.moves, r.level]);
 await setB(H, four(1), {og:{1:15, 3:16}, oMade:3}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('all ten filled: the Faceted look is earned and put on', r.st == 'over' && r.oRes.won && r.done == 10 && r.skin == 'facet' && r.newSk == 'Faceted' && r.rec.sk == 'facet', [r.oRes, r.done, r.skin]);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('after the last order Enter opens the order list', c && c.back && /orders filled: 10 of 10/.test(c.tot), c && c.tot);
 await p.click('[data-gp=gm-classic]'); await p.waitForTimeout(200); r = await H('return g');
 ok('Back to Gem Match: the start screen, no card', r.mode == 'c' && r.st == 'ready' && !(await hasCard(p)), r.st);
 await p.waitForTimeout(400); await p.mouse.click(...at(B, ...mid(r.HB))); await p.waitForTimeout(450); c = await card(p);
 ok('the card shows the Faceted look as earned and on', c && c.sks == 'plain1,frost0,carved0,gold0,facet1,crown0' && c.sh <= c.ch + 1, c && c.sks);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // Gem Match itself plays, scores and saves as before
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space starts Gem Match as before', r.mode == 'c' && r.st == 'play' && r.moves >= 30 && r.level == 1 && r.target == 2500, r);
 await setB(H, three(0)); await sw(H); await settle(p, H); r = await H('return g');
 ok('a Gem Match swap scores to the arcade and counts in the records', r.score >= 60 && (await live()) == r.score && r.rec.gm >= 53, [r.score, await live(), r.rec.gm]);
 if (shot) await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 const sn = await H('return h.snap()'); ok('the snapshot has the old fields and nothing of the orders', sn && sn.v == 1 && sn.B.length == 8 && Object.keys(sn).sort().join() == 'B,bc,gm,level,moves,score,spn,sw,target,v' && Object.keys(sn.B[0][0]).sort().join() == 'dy,k,sp', sn && Object.keys(sn));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); const sv = await saved(p, app); ok('closing saves the Gem Match game', sv && JSON.parse(sv).score == r.score, sv && sv.slice(0, 80));
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload the saved game waits, with the stars and the look', r.st == 'ready' && r.skip && r.score == JSON.parse(sv).score && r.done == 10 && r.skin == 'facet' && !r.bad2, [r.st, r.skip, r.score, r.done, r.skin]);
 ok('no order can start over a waiting saved game', (await H('return h.order(0)')) === false && (await H('return g.mode')) == 'c');
 B = await box(p); await p.mouse.click(...at(B, ...mid(r.OB))); await p.waitForTimeout(450); c = await card(p);
 ok('the orders page says so and offers nothing', c && /Continue or finish your saved game first/.test(c.note) && c.ords.split(',').every(s => s[0] == '0'), c && [c.note, c.ords]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900);
 ok('closing without playing keeps the saved game', (await saved(p, app)) == sv, [(await saved(p, app) || '').slice(0, 60)]);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a save that fails the check is never played and never thrown away
 const bad = {v:1, B:'not a board', score:900, moves:4, level:2, target:5500};
 const N = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{gems:bad}}}); const n = N.p, HN = mk(n);
 await n.evaluate(() => localStorage.setItem('wl-gems-rec', JSON.stringify({bs:1500})));
 await open(n, N.app); await resume(n); await n.waitForTimeout(800); r = await HN('return g');
 ok('a save that fails the check is not played', r.st == 'ready' && !r.skip && r.bad2 && r.score == 0, [r.st, r.skip, r.bad2]);
 ok('it is handed back as it was', JSON.stringify(await HN('return h.snap()')) == JSON.stringify(bad));
 ok('an order can be played meanwhile, and the save is still handed back there', (await HN('return h.order(0)')) === true && JSON.stringify(await HN('return h.snap()')) == JSON.stringify(bad));
 // Animations off: no squash
 await n.evaluate(() => { window.Arcade.lowFx = true; }); await setB(HN, three(0)); await sw(HN); sq = false; for (let i = 0; i < 14 && !sq; i++) { await n.waitForTimeout(35); sq = await HN('return g.sq'); } await settle(n, HN);
 ok('with Animations off gems do not squash and nothing shakes', !sq && (await HN('return g.shT')) == 0 && (await HN('return g.parts')) == 0 && (await HN('return g.og[0]')) >= 3);
 await n.evaluate(() => { window.Arcade.lowFx = false; });
 await n.evaluate(N.app+'.closeAll()'); await n.waitForTimeout(900); ok('closing in an order keeps the unreadable save', (await saved(n, N.app)) == JSON.stringify(bad), await saved(n, N.app));
 await open(n, N.app); await resume(n); await n.waitForTimeout(800); await n.keyboard.press(' '); await n.waitForTimeout(250); r = await HN('return g');
 ok('a new Gem Match game replaces it', r.st == 'play' && r.mode == 'c' && !r.bad2 && (await HN('const s = h.snap(); return !!s && Array.isArray(s.B)')), [r.st, r.bad2]);
 ok('no page errors (checked save)', !N.errs.filter(e => !/Failed to load resource/.test(e)).length, N.errs.slice(0, 4));
 await N.b.close();
 // an OLD snapshot and a phone
 const old = {v:1, B:three(0).map(r => r.map(k => ({k, sp:0, dy:0}))), score:700, moves:12, level:1, target:2500};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{gems:old}}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-gems-rec', JSON.stringify({bs:4000, sk:'frost', od:[2,1]})));
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged, with the old look', r.st == 'ready' && r.skip && r.score == 700 && r.moves == 12 && r.skin == 'frost' && !r.bad2 && JSON.stringify(r.k) == JSON.stringify(three(0)), [r.st, r.skip, r.score, r.skin]);
 await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(250); await HM('return h.swap([2,6],[2,7])'); await settle(q, HM); r = await HM('return g'); const endS = r.score;
 ok('phone: the old game plays on', r.st == 'play' && r.moves == 11 && r.score > 700, [r.st, r.moves, r.score]);
 await setB(HM, three(0), {moves:0, anim:.05}); await q.waitForTimeout(1500); r = await HM('return g');
 if (r.st == 'quiz') { await q.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const x = bs.find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await q.waitForTimeout(800); r = await HM('return g'); }
 ok('phone: the game ends as before and the end screen shows the open Gem Orders button', r.st == 'over' && r.mode == 'c' && r.oo, [r.st, r.oo]);
 await q.waitForTimeout(900); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.OB))); await q.waitForTimeout(500); c = await card(q);
 ok('phone: a tap on Gem Orders opens the page inside the screen and it stays open', c && c.l >= -1 && c.r <= c.iw + 1 && c.t >= -1 && c.b <= c.ih + 1 && c.ords.startsWith('12,11,10,00') && /Tap End order/.test(c.txt) && (await HM('return g.st')) == 'over', c && [c.l, c.r, c.t, c.b, c.ih, c.ords]);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.tap('[data-ord="2"]'); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap on order 3 starts it', r.mode == 'o' && r.oi == 2 && r.st == 'play' && r.moves == 18 && !(await hasCard(q)), [r.mode, r.oi, r.st]);
 const cell = (x, y) => at(B, 24 + x*54 + 27, 70 + y*54 + 27);
 await setB(HM, three(3)); await q.touchscreen.tap(...cell(2, 6)); await q.waitForTimeout(150); await q.touchscreen.tap(...cell(2, 7)); await settle(q, HM); r = await HM('return g');
 ok('phone: tap a gem, tap the one below: three squares go on the slip', r.og[3] >= 3 && r.moves == 17, [r.og, r.moves]);
 if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.EB))); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: End order asks again', r.mode == 'o' && r.endAsk > 0);
 await q.touchscreen.tap(...at(B, ...mid(r.EB))); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: the second tap ends it and starts nothing', r.mode == 'c' && r.st == 'ready', r.st);
 ok('phone: the stars on record were not touched', JSON.stringify((await HM('return g.rec.od')) || null) == '[2,1]' || JSON.stringify(await HM('return g.stars')) == '[2,1,0,0,0,0,0,0,0,0]');
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
