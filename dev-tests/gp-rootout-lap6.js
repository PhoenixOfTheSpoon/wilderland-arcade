// Games Polish, lap 6: Root Out the Corruption (50f). The Nest Box with a bluebird for 12 medal points and its switch (the new field nb),
// the run of perfect drops on the PERFECT banner and its record (the new field pr), super seeds in the card, six record boxes,
// the score unchanged, the save unchanged, a reload, old records, an unreadable record file, a phone.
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
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ro-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ro-ok]').getBoundingClientRect(), nb = c.querySelector('[data-gp=ro-nb]'), mw = c.querySelector('[data-gp=ro-mw]'), pt = c.querySelector('[data-gp=ro-mpts]'), a = document.activeElement;
   const inside = e => { const x = e.getBoundingClientRect(); return x.left >= r.left - 1 && x.right <= r.right + 1 && x.bottom <= r.bottom + 1; }, recs = [...c.querySelectorAll('[data-rec]')];
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.bottom <= r.bottom + 1 && o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''),
     pts:pt && pt.dataset.pts, mwIn:mw ? inside(mw) : null, nb:nb && {tag:nb.tagName, open:nb.dataset.open, on:nb.dataset.on, live:nb.dataset.live || '', txt:nb.textContent, inside:inside(nb), cut:nb.scrollWidth > nb.clientWidth + 1}, pic:!!c.querySelector('[data-gp=ro-nbpic]'),
     recs:recs.map(e => e.textContent).join(), recTops:[...new Set(recs.map(e => Math.round(e.parentNode.getBoundingClientRect().top)))].length, recH:[...new Set(recs.map(e => Math.round(e.parentNode.getBoundingClientRect().height)))].length, pr:(c.querySelector('[data-rec=pr]') || {}).textContent,
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : e.dataset.sp ? 'sp' : 'tab-' + e.dataset.tab)).join(), foc:a && c.contains(a) ? (a.dataset.gp || a.dataset.sk || 'tab' + a.dataset.tab) : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ro-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['rootout'] || null)`);
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-root-rec'));
 const pic = async (q, B, i) => { if (shot) await q.screenshot({path:shot.replace('.png','-'+i+'.png'), clip:clip(B)}); };
 const drop = async (HH, q, off) => { await HH('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + ' + off + '}); h.land(); return 1'); await q.waitForTimeout(100); };
 // bluebird blue (#6E9BC5 and #4F7FB0) inside a rectangle of the board
 const blue = (q, x, y, w, h) => q.evaluate(a => { const c = document.querySelector('[data-gp=ro-wrap] canvas'), k = c.width/480, d = c.getContext('2d').getImageData(Math.round(a[0]*k), Math.round(a[1]*k), Math.round(a[2]*k), Math.round(a[3]*k)).data; let m = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i]-110) < 14 && Math.abs(d[i+1]-155) < 14 && Math.abs(d[i+2]-197) < 14) m++; return m; }, [x, y, w, h]);
 const src = fs.readFileSync('games-edu.js', 'utf8'), blk = src.slice(src.indexOf("A.register('rootout'"));
 ok('no emoji or symbol characters in the Root Out code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, b:window.WL_BUILD, has:W.items.some(i => /Root Out the Corruption: the Nest Box and perfect runs/.test(i[1]) && !/[^\x00-\x7F]/.test(i[1] + i[2]))}; });
 ok("What's New: the label is the build's, the item is there and has no symbol characters", wn.v == wn.b && wn.has, wn);
 ok('the Tips text names the Nest Box', /rootout:'[^']*End this tower[^']*Nest Box[^']*in a row/.test(fs.readFileSync('Wilderland Arcade.dc.html', 'utf8')), 0);
 // ---- a record from before this build with 11 medal points: 3 + 2 + 3 + 1 + 1 + 1 ----
 const OLD = JSON.stringify({g:6, bh:33, bs:900, qb:10, qg:2, r:300, p:79, k:1, xr:3, pk:'log', seen:{}, miss:{}});
 await p.evaluate(v => localStorage.setItem('wl-root-rec', v), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged and is not rewritten: 11 points, no Nest Box, nothing announced', (await lsRaw(p)) == OLD && r.mpts == 11 && r.NB_NEED == 12 && !r.nbOpen && !r.nbOn && !r.nbNew && r.newsLine == '' && !r.banner && r.mwOn && r.pr0 == 0, [r.mpts, r.nbOpen, r.nbOn]);
 await pic(p, B, 1);
 ok('no bluebird is drawn', (await blue(p, 360, 290, 110, 90)) == 0, 0);
 await p.keyboard.press('h'); await p.waitForTimeout(300); c = await card(p);
 ok('How to play fits: nothing scrolls, Got it is on the page, super seeds are explained', c && c.tabs == '100' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji && /Super seeds\. Root out 20 invasives or beat a King for 3 sure perfect drops\./.test(c.txt) && c.sh <= 558, c && [c.sh, c.ch, c.okVis]);
 ok('six record boxes on one line, all the same height; the perfect run is 0', c.recs == '33,900,300,1,6,0' && c.recTops == 1 && c.recH == 1 && c.pr == '0', [c.recs, c.recTops, c.recH]);
 await pic(p, B, 2);
 await p.evaluate(() => document.querySelector('[data-tab="2"]').click()); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page fits with the Nest Box row', c && c.tabs == '001' && c.pts == '11' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.mwIn && c.nb && c.nb.inside && !c.nb.cut && !c.emoji, c && [c.sh, c.ch, c.okVis, c.nb]);
 ok('the Nest Box switch is shut: not a button, not a Tab stop, it says what is missing', c.nb.tag == 'DIV' && c.nb.open == '0' && c.nb.on == '0' && c.nb.live == '' && /needs 12 medal points/.test(c.nb.txt) && c.pic && c.live == 'tab-0,tab-1,tab-2,ro-mw,ro-ok', [c.nb, c.live]);
 await pic(p, B, 3);
 await p.evaluate(() => document.querySelector('[data-gp=ro-nb]').click()); await p.waitForTimeout(150); r = await H('return g');
 ok('a click on the shut switch does nothing', r.rec.nb === undefined && !r.nbOn && (await lsRaw(p)) == OLD, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return !!h')), 0);
 // ---- a tower: the 80th perfect drop is Sure Hand silver and the twelfth point ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); await drop(H, p, 0); r = await H('return g');
 ok('the 80th perfect drop: SILVER MEDAL: SURE HAND, 12 points, the Nest Box is on at once and its banner waits', r.H == 1 && r.rec.p == 80 && r.mpts == 12 && r.banner && r.banner[0] == 'SILVER MEDAL: SURE HAND' && r.bq.join() == 'NEW: THE NEST BOX' && r.nbOpen && r.nbOn && r.nbNew && r.rec.nb === 1, [r.banner, r.bq, r.mpts, r.rec.nb]);
 ok('scored as before (25 + 10) and the bird hops', r.score == 35 && r.hopT > 0 && r.run == 1, [r.score, r.hopT, r.run]);
 { const k0 = Object.keys(JSON.parse(OLD)).sort().join(), k1 = Object.keys(JSON.parse(await lsRaw(p))).filter(k => k != 'nb').sort().join(); ok('the record file gained only nb', k0 == k1 && JSON.parse(await lsRaw(p)).nb === 1, [k0, k1]); }
 await p.waitForTimeout(1900); r = await H('return g'); ok('then the Nest Box banner shows', r.banner && r.banner[0] == 'NEW: THE NEST BOX' && /12 medal points/.test(r.banner[1]), r.banner);
 await pic(p, B, 4);
 ok('the bluebird sits on the box beside the base', (await blue(p, 364, 300, 40, 34)) > 20, await blue(p, 364, 300, 40, 34));
 await p.waitForTimeout(1700);
 // ---- the run of perfect drops ----
 await drop(H, p, 0); r = await H('return g');
 ok('two in a row: the banner is the old one, the record starts at 2', r.run == 2 && r.banner[0] == 'PERFECT' && r.banner[1] == '+25' && r.rec.pr == 2, [r.run, r.banner, r.rec.pr]);
 await drop(H, p, 0); r = await H('return g');
 ok('three in a row are counted on the banner as the best run; the score is 3 x 35', r.run == 3 && r.banner[0] == 'PERFECT' && /^\+25 +3 in a row: your best run$/.test(r.banner[1]) && r.rec.pr == 3 && r.score == 105, [r.run, r.banner, r.score]);
 await pic(p, B, 5);
 await drop(H, p, 6); r = await H('return g');
 ok('a drop that is not perfect ends the run, the record stays', r.run == 0 && r.rec.pr == 3 && r.score == 115, [r.run, r.rec.pr, r.score]);
 await drop(H, p, 0); await drop(H, p, 0); r = await H('return g'); ok('a shorter run does not lower the record', r.run == 2 && r.rec.pr == 3, [r.run, r.rec.pr]);
 await H('const tp = g.layers[g.layers.length-1]; h.set({sp:NAT, x:tp.x + 400, health:5}); h.land(); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a miss ends the run too', r.run == 0 && r.state == 'play', [r.run, r.state]);
 // ---- a tall tower: the ground is gone and the bird flies along ----
 for (let i = 0; i < 9; i++) await drop(H, p, 6);
 await p.waitForTimeout(1500); r = await H('return g');
 ok('the view has moved up', r.H >= 14 && r.camY > 150, [r.H, r.camY]);
 ok('the bluebird flies at the right of the tower, under the list', (await blue(p, 370, 318, 100, 62)) > 20, await blue(p, 370, 318, 100, 62));
 await pic(p, B, 6);
 // ---- End this tower: the end screen names the Nest Box ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(120); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g');
 ok('the end screen names the medal and the bluebird, in six lines at most', r.state == 'dead' && r.view[1].includes('New medal: Sure Hand, silver! A bluebird has moved in!') && r.view[1].length <= 6, r.view);
 await p.waitForTimeout(900); await pic(p, B, 7);
 ok('no saved tower is left behind', (await saved(p, app)) == 'null', await saved(p, app));
 // ---- Field Check: the bird sits on the clipboard and hops for a right answer ----
 await H('h.swap("q"); return 1'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('Field Check starts and announces nothing', r.mode == 'q' && r.qs == 'ask' && !r.nbNew && r.nbOn, [r.mode, r.qs, r.nbNew]);
 await p.waitForTimeout(500); ok('the bluebird sits on the clipboard', (await blue(p, 352, 52, 40, 26)) > 20, await blue(p, 352, 52, 40, 26));
 await H('const s = g.qList[g.qi]; h.pick(s.inv ? 1 : 0); return 1'); r = await H('return g'); ok('a right answer makes it hop', r.hopT > 0 && r.qRight == 1, [r.hopT, r.qRight]);
 await p.waitForTimeout(150); await pic(p, B, 8);
 for (let i = 0; i < 11; i++) { await H('h.set({qT:0}); h.next(); const k = h.gp(), s = k.qList[k.qi]; h.pick(s.inv ? 0 : 1); return 1'); await p.waitForTimeout(60); }
 await H('h.set({qT:0}); h.next(); return 1'); await p.waitForTimeout(900); r = await H('return g');
 ok('a poor round changes no Field Check best and no medal', r.qs == 'done' && r.rec.qb == 10 && r.mpts == 12, [r.qs, r.rec.qb, r.mpts]);
 await H('h.swap("c"); return 1'); await p.waitForTimeout(150);
 // ---- a new tower, the switch ----
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g');
 ok('a new tower: no news, the Nest Box stays, the best run is remembered', r.state == 'play' && r.newsLine == '' && !r.nbNew && r.nbOn && r.pr0 == 3 && r.run == 0 && r.bq.length == 0, [r.newsLine, r.pr0]);
 for (let i = 0; i < 3; i++) await drop(H, p, 0); r = await H('return g');
 ok('three in a row again: counted, but not called the best run', /^\+25 +3 in a row$/.test(r.banner[1]), r.banner);
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('the card shows the best perfect run', c && c.pr == '3' && c.recTops == 1 && c.sh <= c.ch + 1, c && [c.pr, c.recs]);
 await p.evaluate(() => document.querySelector('[data-tab="2"]').click()); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page now: 12 points, the switch is a button and on, the page still fits', c && c.pts == '12' && c.nb.tag == 'BUTTON' && c.nb.open == '1' && c.nb.on == '1' && c.nb.live == '1' && /The Nest Box: on/.test(c.nb.txt) && c.sh <= c.ch + 1 && c.okVis && c.nb.inside && !c.nb.cut, c && [c.nb, c.sh, c.ch]);
 await pic(p, B, 9);
 await p.evaluate(() => document.querySelector('[data-gp=ro-nb]').click()); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click switches it off and stores nb 0', c.nb.on == '0' && /The Nest Box: off/.test(c.nb.txt) && !r.nbOn && r.rec.nb === 0 && JSON.parse(await lsRaw(p)).nb === 0 && r.nbOpen, [c.nb, r.rec.nb]);
 for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); } c = await card(p);
 ok('Tab reaches the switch (three tabs, the meadow, then the Nest Box)', c.foc == 'ro-nb', c.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Enter switches it on again and the ring stays on it', c && c.nb.on == '1' && r.nbOn && r.rec.nb === 1 && c.foc == 'ro-nb', [c && c.nb, c && c.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- save, reload ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const sv = JSON.parse(await saved(p, app));
 ok('the save has the old fields only', sv && sv.layers.length == 4 && Object.keys(sv).sort().join() == 'boss,health,layers,perfects,pulls,rooted,score,seeds,seen', sv && Object.keys(sv));
 { const k0 = Object.keys(JSON.parse(OLD)).concat(['nb','pr']).sort().join(), k1 = Object.keys(JSON.parse(await lsRaw(p))).sort().join(); ok('the record file gained nb and pr, nothing else', k0 == k1, [k0, k1]); }
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(700); r = await H('return g');
 ok('after a reload: the saved tower, the Nest Box and the best run are back and nothing is announced', r.state == 'ready' && r.view[0][0] == 'SAVED TOWER' && r.H == 3 && r.mpts == 12 && r.nbOn && r.rec.nb === 1 && r.rec.pr == 3 && r.pr0 == 3 && r.newsLine == '' && !r.banner, [r.view, r.mpts, r.nbOn, r.rec.pr]);
 await p.keyboard.press(' '); await p.waitForTimeout(600); ok('and the bird is on its box again', (await blue(p, 364, 300, 40, 34)) > 20, 0);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- old records that already have every medal: the switch is open but off, nothing is announced ----
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const q = X.p, HX = mk(q); const FULL = JSON.stringify({g:40, bh:50, bs:9000, qb:12, qg:9, qp:1, r:400, p:300, k:9, xr:30, pk:'crown', mw:1, seen:{}, miss:{}});
   await q.evaluate(v => localStorage.setItem('wl-root-rec', v), FULL); await open(q, X.app); r = await HX('return g');
   ok('old records with 18 points: the Nest Box is open but off, nothing is announced or written', r.mpts == 18 && r.nbOpen && !r.nbOn && !r.nbNew && r.newsLine == '' && (await lsRaw(q)) == FULL, [r.mpts, r.nbOpen, r.nbOn]);
   await q.keyboard.press(' '); await q.waitForTimeout(300); await drop(HX, q, 0); await q.waitForTimeout(200); r = await HX('return g'); ok('and playing does not switch it on', !r.nbOn && r.rec.nb === undefined && !r.bq.length, [r.nbOn, r.rec.nb, r.bq]);
   await q.keyboard.press('Enter'); await q.waitForTimeout(450); await HX('h.help(2); return 1'); await q.waitForTimeout(250); c = await card(q);
   ok('the full Medals page fits; the switch is a button and off', c && c.nb.tag == 'BUTTON' && c.nb.on == '0' && c.sh <= c.ch + 1 && c.okVis && c.nb.inside && c.live == 'tab-0,tab-1,tab-2,sk-crown,ro-mw,ro-nb,ro-ok', c && [c.nb, c.sh, c.ch, c.live]);
   await q.evaluate(() => document.querySelector('[data-gp=ro-nb]').click()); await q.waitForTimeout(250); r = await HX('return g'); ok('a click puts the bluebird there', r.nbOn && r.rec.nb === 1, r.rec.nb);
   ok('no page errors there', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4)); await X.b.close(); }
 // ---- a record that cannot be read is left alone ----
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const q = X.p, HX = mk(q); await q.evaluate(() => localStorage.setItem('wl-root-rec', '{broken'));
   await open(q, X.app); r = await HX('return g'); ok('a record file that cannot be read: no Nest Box, and it is not written over', r.recBad && r.mpts == 0 && !r.nbOn && (await lsRaw(q)) == '{broken', [r.recBad, r.mpts]);
   await q.keyboard.press(' '); await q.waitForTimeout(300); for (let i = 0; i < 3; i++) await drop(HX, q, 0); await q.waitForTimeout(200); ok('and stays untouched after three perfect drops', (await lsRaw(q)) == '{broken', await lsRaw(q));
   ok('no page errors there', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4)); await X.b.close(); }
 // ---- a phone, Animations off ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-root-rec', JSON.stringify({g:5, bh:33, qb:12, r:300, p:80, k:1, xr:0, nb:1, pr:4, seen:{}, miss:{}})));
 await open(q, M.app); await q.waitForTimeout(500); B = await box(q); r = await HM('return g');
 ok('phone: the game fits; 12 points, the Nest Box is on without any news', B.x >= -1 && B.x + B.w <= B.iw + 1 && r.mpts == 12 && r.nbOn && r.newsLine == '' && r.touch && r.pr0 == 4, {B, m:r.mpts});
 await q.touchscreen.tap(...at(B, r.XB.x + r.XB.w/2, r.XB.y + r.XB.h/2)); await q.waitForTimeout(400); c = await card(q);
 ok('phone: the Medals page fits with the Nest Box row, with no key names', c && c.tabs == '001' && c.pts == '12' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.nb.inside && !c.nb.cut && c.mwIn && !/G key|Tab walks/.test(c.txt), c && [c.sh, c.ch, c.sw, c.cw, c.nb]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 r = await HM('return g'); ok('phone: the tap that opened the card did not press the switch that came up under the finger', r.nbOn && r.rec.nb === 1 && c.nb.on == '1', [r.rec.nb, c.nb]);
 await q.tap('[data-gp=ro-nb]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap switches the Nest Box off', !r.nbOn && r.rec.nb === 0, r.rec.nb);
 await q.tap('[data-gp=ro-nb]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: and on again', r.nbOn && r.rec.nb === 1, r.rec.nb);
 await q.evaluate(() => document.querySelector('[data-tab="0"]').click()); await q.waitForTimeout(300); c = await card(q);
 ok('phone: How to play fits with the super seeds line and six record boxes', c && c.tabs == '100' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.recTops == 1 && c.pr == '4' && /Super seeds\./.test(c.txt), c && [c.sh, c.ch, c.recTops, c.pr]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.evaluate(() => document.querySelector('[data-gp=ro-ok]').click()); await q.waitForTimeout(200);
 await q.evaluate(() => { window.Arcade.lowFx = true; });
 await q.touchscreen.tap(...at(B, 240, 200)); await q.waitForTimeout(400); for (let i = 0; i < 3; i++) await drop(HM, q, 0); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone, Animations off: three perfect drops are counted, no sparks', r.state == 'play' && r.H == 3 && r.run == 3 && /3 in a row$/.test(r.banner[1]) && r.parts == 0, [r.run, r.banner, r.parts]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL PASS (' + n + ')'); process.exit(fails ? 1 : 0);
})();
