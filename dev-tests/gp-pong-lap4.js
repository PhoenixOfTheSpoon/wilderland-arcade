// Games Polish, lap 4: Pong (45r). Medals for Wall Rally (by the best score) and the Champion Match (by wins), read from the records players already have; the Crown paddle; the bar under the Wall Rally points.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pong, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const open = async (q, a) => { await q.evaluate(a+`.open('pong')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pg-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pg-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=pg-ok]').getBoundingClientRect(), sk = [...c.querySelectorAll('[data-sk]')], md = c.querySelector('[data-gp=pg-wmed],[data-gp=pg-xmed]'); const tops = a => [...new Set(a.map(e => Math.round(e.getBoundingClientRect().top)))].length;
   const kr = k.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), sks:sk.map(e => e.dataset.sk + e.dataset.open).join(), skTops:tops(sk), skCut:sk.filter(e => e.lastChild.scrollWidth > e.clientWidth + 1).map(e => e.dataset.sk).join(), skLab:sk.map(e => e.lastChild.textContent).join('|'),
     medal:md ? md.dataset.medal : '', got:md ? [...md.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join('') : '', medTxt:md ? [...md.querySelectorAll('[data-tier]')].map(e => e.textContent).join('|') : '', medIn:md ? [...md.querySelectorAll('[data-tier]')].every(e => { const r = e.getBoundingClientRect(); return r.left >= kr.left && r.right <= kr.right && e.scrollWidth <= e.clientWidth + 1; }) : false, medTops:md ? tops([...md.querySelectorAll('[data-tier]')]) : 0,
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : e.dataset.bk ? 'bk-' + e.dataset.bk : 'tab-' + e.dataset.tab)).join()}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pg-card]'));
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-pong-rec'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pong'] || null)`);
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const px = (q, X, Y) => q.evaluate(([X, Y]) => { const c = document.querySelector('[data-gp=pg-wrap] canvas'), d = c.getContext('2d').getImageData(Math.round(X*c.width/480), Math.round(Y*c.height/480), 1, 1).data; return [d[0], d[1], d[2]]; }, [X, Y]);
 const near = (a, b2) => Math.abs(a[0]-b2[0]) + Math.abs(a[1]-b2[1]) + Math.abs(a[2]-b2[2]) < 40;
 const hit = 'h.set({serveT:0, py:240, ball:{x:34, y:240, vx:-300, vy:0}});', park = 'h.set({serveT:5});';
 const miss = 'h.set({wBalls:1, serveT:0, py:60, ball:{x:6, y:400, vx:-400, vy:0}});';
 const src = fs.readFileSync('games-action.js', 'utf8'), a0 = src.indexOf("A.register('pong'"), blk = src.slice(a0, src.indexOf('\n}});', a0));
 ok('no emoji or symbol characters in the Pong code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN, it = W.items.find(i => /Pong/.test(i[1]) && /medal/.test(i[1])) || ['', '', '']; return {v:W.v, t:it[1], x:it[2], b:window.WL_BUILD}; });   // 47n: looks its own item up
 ok("What's New: an item for the Pong medals, plain characters, its label is the build's", /Pong/.test(wn.t) && /medal/.test(wn.t) && !/[^\x00-\x7F]/.test(wn.t + wn.x) && wn.v == wn.b, wn);
 // an old record from before lap 4: a Wall Rally best of 12 and one Champion win
 const OLD = JSON.stringify({g:6, w:4, l:2, s:1, bs:2, br:9, so:0, wb:12, wg:3, wl:4, cw:1, cl:2, cg:3, pk:'log', bk:'cone'}), OK = Object.keys({...JSON.parse(OLD), at:1}).sort().join(), OK0 = Object.keys(JSON.parse(OLD)).sort().join();   // 47n: the gold medal here is the sixth medal point, so the record gains `at` (the Autumn Table) and nothing else
 await p.evaluate(o => localStorage.setItem('wl-pong-rec', o), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c; const t0 = await tix(p, app);
 ok('an old record loads unchanged and is not rewritten: bronze in both from what was already there, the Crown shut', r.st == 'ready' && r.mode == 'c' && r.skin == 'log' && r.bk == 'cone' && r.medW == 1 && r.medX == 1 && !r.crown && r.sks == 'plain1,log1,moss1,gold0,birch0,crown0' && (await lsRaw(p)) == OLD, r);
 let a = await px(p, r.MB.x + r.MB.w - 22 + 3.8, r.MB.y + 21 + 1.35 + 1.3), a2 = await px(p, r.CB.x + r.CB.w - 22 + 3.8, r.CB.y + 21 + 1.35 + 1.3);
 ok('a bronze medal is drawn on the Wall Rally and Champion buttons', near(a, [185,119,74]) && near(a2, [185,119,74]), [a, a2]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.move(5, 5);
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('How to play fits with six paddles on one line, no label cut off, the shut Crown says Gold medal', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.skTops == 1 && c.skCut == '' && c.sks == 'plain1,log1,moss1,gold0,birch0,crown0' && /\|Gold medal$/.test(c.skLab) && !c.emoji, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, cut:c.skCut, lab:c.skLab, t:c.skTops});
 ok('the shut Crown is not a Tab stop', c && c.live == 'tab-0,tab-1,tab-2,tab-3,sk-plain,sk-log,sk-moss,pg-ok', c && c.live);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(250); c = await card(p); await p.mouse.move(5, 5);
 ok('the Wall Rally page fits and shows its medals: bronze held', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.medal == '1' && c.got == '100' && c.medIn && c.medTops == 1 && c.medTxt == 'Bronze: 10 points|Silver: 25 points|Gold: 40 points' && /opens the Crown paddle/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.click('[data-tab="2"]'); await p.waitForTimeout(250); c = await card(p); await p.mouse.move(5, 5);
 ok('the Champion page fits and shows its medals: bronze held', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.medal == '1' && c.got == '100' && c.medIn && c.medTops == 1 && c.medTxt == 'Bronze: 1 win|Silver: 3 wins|Gold: 6 wins' && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card, the game stays open, reading the card wrote nothing', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'pong' && (await lsRaw(p)) == OLD);
 // ---- Wall Rally: silver and gold in play ----
 await H('h.swap("w"); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('the Wall Rally start screen names the medal held and the next one', r.mode == 'w' && r.st == 'ready' && r.medLineW == 'Bronze medal. Silver at 25 points.' && r.wMedNew == 0, r.medLineW);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts Wall Rally with an empty bar', r.st == 'play' && r.wHits == 0 && r.medBar && r.medBar.tier == 0 && r.medBar.frac == 0, r.medBar);
 await H(`h.set({wHits:9}); ${hit} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('10 points with bronze already held: the bar moves on, no medal news', r.wHits == 10 && r.medBar.tier == 1 && r.medBar.frac == 0 && !r.pops.some(s => /MEDAL/.test(s)), [r.wHits, r.medBar, r.pops]);
 await H(`h.set({wHits:23}); ${hit} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('24 points: the bar is 14 fifteenths of the way to silver', r.wHits == 24 && r.medBar.tier == 1 && Math.abs(r.medBar.frac - 14/15) < .001 && !r.pops.some(s => /MEDAL/.test(s)), [r.wHits, r.medBar, r.pops]);
 a = await px(p, 240 - 90, 74); a2 = await px(p, 240 - 38.5, 74);
 ok('the bar is drawn under the points: silver fill at the left, dark at the far right', near(a, [185,180,162]) && !near(a2, [185,180,162]), [a, a2]);
 await H(`${hit} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('25 points: SILVER MEDAL! is called out in play, the record is only written at the end', r.wHits == 25 && r.medBar.tier == 2 && r.pops.includes('SILVER MEDAL!') && (await lsRaw(p)) == OLD, [r.wHits, r.pops]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H(`h.set({wHits:39}); ${hit} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('40 points: GOLD MEDAL! and a full bar', r.wHits == 40 && r.medBar.tier == 3 && r.medBar.frac == 1 && r.pops.includes('GOLD MEDAL!'), [r.wHits, r.medBar, r.pops]);
 await H(`${miss} return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('the game ends: best 40, gold medal, the Crown paddle put on, no new record field', r.st == 'dead' && r.rec.wb == 40 && r.medW == 3 && r.wMedNew == 3 && r.crown && r.skin == 'crown' && r.rec.pk == 'crown' && r.wSk == 'Birch and Crown' && r.medLineW == 'New: Gold medal!' && Object.keys(r.rec).sort().join() == OK && r.rec.wg == 4, r);
 ok('nothing paid, nothing saved, the Pong records did not move', (await tix(p, app)) == t0 && (await saved(p, app)) == 'null' && ['g','w','l','s','bs','br','so','cw','cl','cg'].every(k => r.rec[k] == JSON.parse(OLD)[k]), r.rec);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space plays again: no medal news in the new game, the Crown paddle stays', r.st == 'play' && r.wHits == 0 && r.wMedNew == 0 && r.skin == 'crown', r.st);
 await H(`${hit} return 1`); await p.waitForTimeout(120); await H(`${miss} return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('a worse game lowers nothing', r.st == 'dead' && r.rec.wb == 40 && r.medW == 3 && r.crown && r.wMedNew == 0 && r.medLineW == 'Gold medal.' && r.wSk == '', [r.rec.wb, r.medLineW, r.wSk]);
 // ---- the Champion Match: silver by the third win ----
 await p.waitForTimeout(900); await H('h.swap("x"); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('the Champion start screen names the medal held and the next one', r.mode == 'x' && r.st == 'ready' && r.medLineX == 'Bronze medal. Silver at 3 wins.', [r.mode, r.medLineX]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 const win = async () => { await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({me:4, serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0, sp:0}}); return 1'); await p.waitForTimeout(1300); };
 await win(); r = await H('return g'); ok('a second win: still bronze, no medal news', r.st == 'dead' && r.rec.cw == 2 && r.medX == 1 && r.xMedNew == 0 && r.medLineX == 'Bronze medal. Silver at 3 wins.', [r.st, r.rec.cw, r.medLineX]);
 await win(); r = await H('return g'); ok('the third win is the silver medal (and the Acorn ball, as before); the Crown is not news twice', r.st == 'dead' && r.rec.cw == 3 && r.medX == 2 && r.xMedNew == 2 && r.medLineX == 'New: Silver medal! Gold at 6 wins.' && r.xNew == 'Acorn' && r.xSk == '' && r.skin == 'crown' && Object.keys(r.rec).sort().join() == OK, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 ok('the Champion Match paid nothing and saved nothing', (await tix(p, app)) == t0 && (await saved(p, app)) == 'null');
 // pick another paddle: the Crown is never forced
 await p.waitForTimeout(800); await p.keyboard.press('h'); await p.waitForTimeout(250); await p.click('[data-tab="0"]'); await p.waitForTimeout(250); c = await card(p);
 ok('the card: Birch and the Crown are open now, everything still on one line and nothing cut', c && c.sks == 'plain1,log1,moss1,gold0,birch1,crown1' && c.skTops == 1 && c.skCut == '' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1, c && {s:c.sks, cut:c.skCut, sh:c.sh, ch:c.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-sk="log"]'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await H('return g');
 ok('the Log paddle can be picked back; Escape leaves the card and the game stays open', r.skin == 'log' && !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'pong', r.skin);
 // reload
 await p.reload(); await p.waitForTimeout(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g');
 ok('after a reload the records, the medals and the picked paddle are back', r.st == 'ready' && r.mode == 'c' && r.rec.wb == 40 && r.rec.cw == 3 && r.medW == 3 && r.medX == 2 && r.crown && r.skin == 'log' && r.bk == 'acorn' && Object.keys(r.rec).sort().join() == OK, r);
 a = await px(p, r.MB.x + r.MB.w - 22 + 3.8, r.MB.y + 21 + 1.35 + 1.3); a2 = await px(p, r.CB.x + r.CB.w - 22 + 3.8, r.CB.y + 21 + 1.35 + 1.3);
 ok('the buttons now carry a gold and a silver medal', near(a, [226,184,74]) && near(a2, [185,180,162]), [a, a2]);
 // Pong itself is as before: a point is 100, a saved match has the same three fields
 await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0}}); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('Pong as before: a point pops +100 and the snapshot has me, ai, mr', r.me == 1 && r.pops.includes('+100') && Object.keys(await H('return h.snapNow()')).sort().join() == 'ai,me,mr', [r.me, await H('return h.snapNow()')]);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone: gold by the sixth Champion win ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-pong-rec', JSON.stringify({g:9, w:7, l:2, s:1, bs:4, wb:26, wg:5, wl:9, cw:5, cl:1, cg:6, pk:'gold', bk:'acorn'})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: silver on both from an old record, the Crown shut', r.touch && r.medW == 2 && r.medX == 2 && !r.crown && r.skin == 'gold' && r.sks == 'plain1,log1,moss1,gold1,birch1,crown0', r.sks);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await HM('h.help(0); return 1'); await q.waitForTimeout(300); c = await card(q);
 ok('phone: How to play fits, six paddles on one line, no label cut off', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.skTops == 1 && c.skCut == '', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, cut:c.skCut});
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await q.tap('[data-tab="1"]'); await q.waitForTimeout(300); c = await card(q); ok('phone: the Wall Rally page fits with its medals on one line', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.medIn && c.medTops == 1 && c.got == '110', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, in:c.medIn});
 await q.tap('[data-tab="2"]'); await q.waitForTimeout(300); c = await card(q); ok('phone: the Champion page fits with its medals on one line', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.medIn && c.medTops == 1 && c.got == '110', c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, in:c.medIn});
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 await q.tap('[data-gp=pg-ok]'); await q.waitForTimeout(250); await HM('h.swap("x"); return 1'); await q.waitForTimeout(250);
 await HM('h.start(); return 1'); await q.waitForTimeout(250); await HM('h.set({me:4, serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0, sp:0}}); return 1'); await q.waitForTimeout(1300); r = await HM('return g');
 ok('phone: the sixth Champion win is the gold medal and opens the Crown paddle', r.st == 'dead' && r.rec.cw == 6 && r.medX == 3 && r.xMedNew == 3 && r.crown && r.skin == 'crown' && r.xSk == 'Crown' && r.xNew == '' && r.medLineX == 'New: Gold medal!', r);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED ' + fails + ' of ' + n : 'ALL ' + n + ' PASS'); process.exit(fails ? 1 : 0);
})();
