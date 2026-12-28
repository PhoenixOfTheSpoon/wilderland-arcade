// Games Polish, lap 5: Root Out the Corruption (47p). Four more medals read from counts the record file always had (no announcement for old bests),
// medal points, the Wildflower Meadow for 6 points and its switch (the one new field, mw), the Medals pill, End this tower on the pause screen (two presses),
// banners that wait their turn, the score unchanged, a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rootout, g = h.gp(), SP = window.Arcade.ROOT_SPECIES, NAT = SP.findIndex(s => !s.inv), INV = SP.findIndex(s => s.inv); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent) && !q.dataset.gp); if (x) { x.click(); return true; } return false; }); if (!hasRes) break; await q.waitForTimeout(400); } };
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const open = async (q, a) => { await quiet(q); await q.evaluate(a+`.open('rootout')`); await q.waitForTimeout(1500); await quiet(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ro-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ro-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ro-ok]').getBoundingClientRect(), m = c.querySelector('[data-gp=ro-meds]'), mw = c.querySelector('[data-gp=ro-mw]'), pt = c.querySelector('[data-gp=ro-mpts]'), cr = c.querySelector('[data-sk=crown]'), a = document.activeElement;
   const inside = e => { const x = e.getBoundingClientRect(); return x.left >= r.left - 1 && x.right <= r.right + 1 && x.bottom <= r.bottom + 1; };
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= r.bottom + 1 && o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''),
     rows:m ? [...m.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.medal + ':' + e.dataset.v + ':' + [...e.children].map(x => x.dataset.got).join('')).join() : null, rowsIn:m ? [...m.querySelectorAll('[data-md],[data-tier]')].every(inside) : null, cut:m ? [...m.querySelectorAll('[data-tier]')].filter(e => e.scrollWidth > e.clientWidth + 1).length : null,
     pts:pt && pt.dataset.pts, mw:mw && {tag:mw.tagName, open:mw.dataset.open, on:mw.dataset.on, live:mw.dataset.live || '', txt:mw.textContent, inside:inside(mw)}, pic:!!c.querySelector('[data-gp=ro-mwpic]'), give:(c.querySelector('[data-gp=ro-give]') || {}).textContent, crIn:cr ? inside(cr) : null,
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : 'tab-' + e.dataset.tab)).join(), foc:a && c.contains(a) ? (a.dataset.gp || a.dataset.sk || 'tab' + a.dataset.tab) : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ro-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['rootout'] || null)`);
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-root-rec'));
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const pic = async (q, B, i) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+i+'.png'), clip:clip(B)}); };
 const drop = async (HH, q, off) => { await HH('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + ' + off + '}); h.land(); return 1'); await q.waitForTimeout(100); };
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf("A.register('rootout'"));
 ok('no emoji or symbol characters in the Root Out code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, b:window.WL_BUILD, has:W.items.some(i => /Root Out the Corruption: six medals and the Wildflower Meadow/.test(i[1]) && !/[^\x00-\x7F]/.test(i[1] + i[2]))}; });
 ok("What's New: the label is the build's, the item is there and has no symbol characters", wn.v == wn.b && wn.has, wn);
 ok('the Tips text names the new medals and End this tower', /rootout:'[^']*Wildflower Meadow[^']*End this tower/.test(fs.readFileSync('Wilderland Arcade.dc.html', 'utf8')), 0);
 // ---- a record from before this build: tower 20 (silver), Field Check 9 (bronze), 99 rooted out (bronze), 19 perfects (none), no King, 2 put right (none) = 4 points ----
 const OLD = JSON.stringify({g:6, bh:20, bs:900, qb:9, qg:2, r:99, p:19, k:0, xr:2, pk:'log', seen:{}, miss:{}});
 await p.evaluate(v => localStorage.setItem('wl-root-rec', v), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged and is not rewritten: 4 medal points, no meadow, nothing announced', (await lsRaw(p)) == OLD && r.mpts == 4 && r.md.join() == '2,1,1,0,0,0' && !r.mwOpen && !r.mwOn && r.newsLine == '' && !r.newMds.length && r.skin == 'log' && !r.banner, r.md);
 ok('the limits', r.MDS.map(e => e.k + ':' + e.L.join('/')).join() == 'bh:8/18/32,qb:8/10/12,r:25/100/300,p:20/80/250,k:1/3/8,xr:3/10/25' && r.MW_NEED == 6, r.MDS);
 ok('the start screen still has four lines and shows the Medals pill', r.view[1].length == 4 && r.showGP && r.state == 'ready', r.view);
 await pic(p, B, 1);
 // ---- the Medals pill opens the Medals page ----
 await p.mouse.click(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await p.waitForTimeout(300); c = await card(p);
 ok('a click on the Medals pill opens the Medals page', c && c.tabs == '001', c && c.tabs);
 ok('six rows read from the records', c.rows == 'bh2:20:110,qb1:9:100,r1:99:100,p0:19:000,k0:0:000,xr0:2:000' && c.pts == '4', c.rows);
 ok('the page fits: nothing scrolls, nothing is cut, Got it is on the page', c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.rowsIn && c.cut === 0 && c.crIn && c.mw.inside && !c.emoji, c);
 ok('the meadow switch is shut: not a button, not a Tab stop', c.mw.tag == 'DIV' && c.mw.open == '0' && c.mw.on == '0' && c.mw.live == '' && /needs 6 medal points/.test(c.mw.txt) && c.pic && c.live == 'tab-0,tab-1,tab-2,ro-ok', c);
 ok('the page says how a tower is ended early', /End this tower/.test(c.give || '') && /G key/.test(c.give), c.give);
 await pic(p, B, 2);
 await p.evaluate(() => document.querySelector('[data-gp=ro-mw]').click()); await p.waitForTimeout(150); r = await H('return g');
 ok('a click on the shut switch does nothing', r.rec.mw === undefined && !r.mwOn && (await lsRaw(p)) == OLD, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return !!h')), 0);
 // ---- a tower: a perfect drop is the 20th: Sure Hand, bronze ----
 const t0 = await tix(p, app);
 await p.keyboard.press(' '); await p.waitForTimeout(300); await drop(H, p, 0); r = await H('return g');
 ok('the 20th perfect drop earns BRONZE MEDAL: SURE HAND with a banner', r.H == 1 && r.rec.p == 20 && r.md.join() == '2,1,1,1,0,0' && r.banner && r.banner[0] == 'BRONZE MEDAL: SURE HAND' && r.newMds.length == 1 && r.mpts == 5 && !r.mwOn, [r.banner, r.md, r.bq]);
 ok('the PERFECT banner it replaced was not an important one, so nothing waits', r.bq.length == 0 && r.score == 35, [r.bq, r.score]);
 // ---- banners wait their turn: the fifth perfect drop lands on height 10 ----
 for (let i = 0; i < 8; i++) await drop(H, p, 6);
 await p.waitForTimeout(1700); await H('h.set({perfects:4}); return 1'); const pu0 = (await H('return g')).pulls; await drop(H, p, 0); r = await H('return g');
 ok('5 PERFECTS and HEIGHT 10 at the same landing: the later one shows, the other one waits', r.H == 10 && r.banner && r.banner[0] == 'HEIGHT 10' && r.bq.join() == '5 PERFECTS' && r.pulls == pu0 + 2, [r.banner, r.bq, r.pulls, pu0]);
 await p.waitForTimeout(1900); r = await H('return g');
 ok('and is shown afterwards', r.banner && r.banner[0] == '5 PERFECTS' && r.bq.length == 0, [r.banner, r.bq]);
 await p.waitForTimeout(1800);
 // ---- rooting out the 100th invasive: silver Root Puller, 6 points, the meadow ----
 const s0 = (await H('return g')).score, lv = (await H('return g')).level;
 await H('h.set({sp:INV}); h.root(); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('the 100th invasive earns SILVER MEDAL: ROOT PULLER, scored as before', r.rec.r == 100 && r.md.join() == '2,1,2,1,0,0' && r.banner && r.banner[0] == 'SILVER MEDAL: ROOT PULLER' && r.score == s0 + 30*lv, [r.banner, r.md, r.score, s0, lv]);
 ok('6 medal points: the Wildflower Meadow is on at once, its banner waits, the record gained mw', r.mpts == 6 && r.mwOpen && r.mwOn && r.mwNew && r.rec.mw === 1 && r.bq.join() == 'NEW: THE WILDFLOWER MEADOW', [r.mpts, r.bq, r.rec.mw]);
 { const k0 = Object.keys(JSON.parse(OLD)).sort().join(), k1 = Object.keys(JSON.parse(await lsRaw(p))).filter(k => k != 'mw').sort().join(); ok('the record file gained only mw', k0 == k1 && JSON.parse(await lsRaw(p)).mw === 1, [k0, k1]); }
 await p.waitForTimeout(1900); r = await H('return g'); ok('then the meadow banner shows', r.banner && r.banner[0] == 'NEW: THE WILDFLOWER MEADOW', r.banner);
 await pic(p, B, 3);
 { const fl = await p.evaluate(() => { const c = document.querySelector('[data-gp=ro-wrap] canvas'), k = c.width/480, q = c.getContext('2d'), d = q.getImageData(0, Math.round(120*k), Math.round(120*k), Math.round(250*k)).data; let warm = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i+1] < 130 && d[i+2] < 120) warm++; return warm; });
   ok('a coral butterfly is drawn at the left of the tower', fl > 8, fl); }
 // ---- G does nothing in a running tower; End this tower on the pause screen ----
 await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g'); ok('G does nothing in a running tower', r.state == 'play' && !r.paused && r.endArm <= 0 && !r.canGive, r.state);
 await p.keyboard.press('Enter'); await p.waitForTimeout(60); r = await H('return [g.paused, g.canGive, h.give(), h.gp().endArm]');
 ok('paused: End this tower is there, but not in the first moment', r[0] && r[1] && r[2] === false && r[3] <= 0, r);
 await p.waitForTimeout(450); await pic(p, B, 4);
 await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g'); ok('the first G only arms it', r.paused && r.state == 'play' && r.endArm > 2 && !r.gaveUp, [r.endArm, r.state]);
 await pic(p, B, 5);
 await p.waitForTimeout(3100); r = await H('return g'); ok('after 3 s it is no longer armed', r.paused && r.endArm <= 0 && r.state == 'play', r.endArm);
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g');
 ok('going on takes the arming away', !r.paused && r.endArm <= 0 && r.state == 'play', [r.paused, r.endArm]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); const sc = r.score, g0 = r.rec.g;
 await p.mouse.click(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await p.waitForTimeout(100); r = await H('return g'); ok('a click on the pill arms it (it does not go on)', r.paused && r.endArm > 2, [r.paused, r.endArm]);
 await p.mouse.click(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await p.waitForTimeout(200); r = await H('return g');
 ok('the second click ends the tower like any ending: TOWER ENDED, the score it had, one more game', r.state == 'dead' && !r.paused && r.why == 'TOWER ENDED' && r.gaveUp && r.score == sc && r.rec.g == g0 + 1 && r.view[0][0] == 'TOWER ENDED', [r.state, r.why, r.score, sc, r.rec.g]);
 ok('the end screen names the new medals and the meadow, in six lines at most', r.view[1].includes('New medals: Sure Hand and Root Puller. The meadow is in bloom!') && r.view[1].length <= 6 && 188 + (r.view[1].length - 1) * (r.view[1].length > 5 ? 20 : 23) <= r.HB.y - 6 && r.showGP, r.view);
 await p.waitForTimeout(900); await pic(p, B, 6);
 const t1 = await tix(p, app); ok('tickets were paid for the ended tower as for any game (they did not go down)', t1 >= t0, [t0, t1]);
 ok('no saved tower is left behind', (await saved(p, app)) == 'null', await saved(p, app));
 // ---- the next tower announces nothing; the ground flowers are there ----
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('a new tower: no news, nothing waits, the meadow stays', r.state == 'play' && r.newsLine == '' && !r.newMds.length && !r.mwNew && r.mwOn && !r.gaveUp && r.bq.length == 0, [r.newsLine, r.bq]);
 await pic(p, B, 7);
 { const fl = await p.evaluate(() => { const c = document.querySelector('[data-gp=ro-wrap] canvas'), k = c.width/480, q = c.getContext('2d'), d = q.getImageData(0, Math.round(360*k), Math.round(100*k), Math.round(24*k)).data; let warm = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i+1] < 130 && d[i+2] < 120) warm++; return warm; });
   ok('flowers stand on the grass beside the base', fl > 8, fl); }
 await drop(H, p, 6); await drop(H, p, 6);
 // ---- the switch ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(250); await p.evaluate(() => document.querySelector('[data-tab="2"]').click()); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page now: 6 points, the switch is a button and on', c && c.pts == '6' && c.rows == 'bh2:20:110,qb1:9:100,r2:100:110,p1:21:100,k0:0:000,xr0:2:000' && c.mw.tag == 'BUTTON' && c.mw.open == '1' && c.mw.on == '1' && c.mw.live == '1' && /Wildflower Meadow: on/.test(c.mw.txt) && c.sh <= c.ch + 1 && c.okVis && c.mw.inside, c);
 await pic(p, B, 8);
 await p.evaluate(() => document.querySelector('[data-gp=ro-mw]').click()); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click switches the meadow off and stores mw 0', c.mw.on == '0' && /Meadow: off/.test(c.mw.txt) && !r.mwOn && r.rec.mw === 0 && JSON.parse(await lsRaw(p)).mw === 0 && r.mwOpen, [c.mw, r.rec.mw]);
 for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); } c = await card(p);
 ok('Tab reaches the switch (three tabs, then the switch)', c.foc == 'ro-mw', c.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Enter switches it on again and the ring stays on it', c && c.mw.on == '1' && r.mwOn && r.rec.mw === 1 && c.foc == 'ro-mw', [c && c.mw, c && c.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- save, reload ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = JSON.parse(await saved(p, app));
 ok('the save has the old fields only', sv && sv.layers.length == 3 && Object.keys(sv).sort().join() == 'boss,health,layers,perfects,pulls,rooted,score,seeds,seen', sv && Object.keys(sv));
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(700); r = await H('return g');
 ok('after a reload: the saved tower, the medals and the meadow are back and nothing is announced', r.state == 'ready' && r.view[0][0] == 'SAVED TOWER' && r.H == 2 && r.mpts == 6 && r.mwOn && r.rec.mw === 1 && r.newsLine == '' && !r.banner && r.showGP, [r.view, r.mpts, r.mwOn]);
 // ---- Second Look: Put Right ----
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({health:1}); return 1'); await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + 400}); h.land(); return 1'); await p.waitForTimeout(1000); r = await H('return g');
 ok('a tower lost the usual way still ends the usual way', r.state == 'dead' && r.why != 'TOWER ENDED' && !r.gaveUp && r.newsLine == '', [r.why, r.newsLine]);
 const two = await H('const a = SP.filter(s => s.inv)[0].n, b = SP.filter(s => !s.inv)[0].n, m = {}; m[a] = 1; m[b] = 1; h.set({rec:{miss:m}}); return [a, b]');
 await H('h.swap("q"); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('Field Check: Second Look is offered, so the Medals pill gives way to it', r.mode == 'q' && r.showXB && !r.showGP && r.miss.length == 2, [r.mode, r.showXB, r.showGP]);
 await H('h.set({overT:0}); h.xb(); return 1'); await p.waitForTimeout(150);
 for (let i = 0; i < 2; i++) { await H('const k = h.gp(); if (k.qs == "shown") { h.set({qT:0}); h.next(); } const k2 = h.gp(), s = k2.qList[k2.qi]; h.pick(s.inv ? 1 : 0); return 1'); await p.waitForTimeout(120); }
 await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('two names put right make 4: Put Right, bronze, named on the Second Look end screen', r.qs == 'done' && r.qKind == 'x' && r.rec.xr == 4 && r.md[5] == 1 && r.view[1].includes('New medal: Put Right, bronze!') && r.view[1].length == 4 && r.mpts == 7, r.view);
 ok('Field Check records did not move', r.rec.qb == 9 && r.rec.qg == 2 && r.rec.qp === undefined, r.rec);
 await p.waitForTimeout(800); await pic(p, B, 9); r = await H('return g');
 ok('with an empty list the Medals pill is back', !r.showXB && r.showGP, [r.showXB, r.showGP]);
 await p.mouse.click(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await p.waitForTimeout(300); c = await card(p);
 ok('and opens the Medals page from Field Check too: 7 points', c && c.tabs == '001' && c.pts == '7' && /xr1:4:100/.test(c.rows) && c.sh <= c.ch + 1, c && [c.tabs, c.pts, c.rows]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await H('h.swap("c"); return 1'); r = await H('return g'); ok('back at the tower the news is gone', r.mode == 'c' && r.newsLine == '', r.newsLine);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a record that cannot be read is left alone ----
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const q = X.p, HX = mk(q); await q.evaluate(() => localStorage.setItem('wl-root-rec', '{broken'));
   await open(q, X.app); r = await HX('return g'); ok('a record file that cannot be read: no medals, no meadow, and it is not written over', r.recBad && r.mpts == 0 && !r.mwOn && (await lsRaw(q)) == '{broken', [r.recBad, r.mpts]);
   await q.keyboard.press(' '); await q.waitForTimeout(300); await drop(HX, q, 0); await HX('h.set({sp:INV}); h.root(); return 1'); await q.waitForTimeout(200); ok('and stays untouched after play', (await lsRaw(q)) == '{broken', await lsRaw(q));
   ok('no page errors there', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4)); await X.b.close(); }
 // ---- a phone, Animations off ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-root-rec', JSON.stringify({g:5, bh:33, qb:10, r:120, p:10, k:1, xr:0, seen:{}, miss:{}})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: the game fits; 8 points from the old records, the meadow is on without any news', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.mpts == 8 && r.mwOn && r.rec.mw === undefined && r.newsLine == '' && r.touch, {B, m:r.mpts});
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.touchscreen.tap(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await q.waitForTimeout(400); c = await card(q);
 ok('phone: a tap on the Medals pill opens the page and it fits, with no key names', c && c.tabs == '001' && c.pts == '8' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.rowsIn && c.cut === 0 && c.mw.inside && c.crIn && !/G key|Tab walks/.test(c.txt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.evaluate(() => document.querySelector('[data-gp=ro-ok]').click()); await q.waitForTimeout(200);
 await q.evaluate(() => { window.Arcade.lowFx = true; });
 await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(400); await drop(HM, q, 6); r = await HM('return g'); ok('phone: a tap starts the tower', r.state == 'play' && r.H == 1, r.state);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the round button pauses', r.paused && r.canGive, r.paused);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.touchscreen.tap(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: one tap on End this tower only arms it', r.paused && r.endArm > 2 && r.state == 'play', r.endArm);
 await q.touchscreen.tap(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: the second tap ends it', r.state == 'dead' && r.why == 'TOWER ENDED' && r.view[1].length <= 6, [r.state, r.why]);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL PASS (' + n + ')'); process.exit(fails ? 1 : 0);
})();
