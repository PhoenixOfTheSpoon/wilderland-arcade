// Games Polish, lap 5: Pong (47n). Six medals read from the records players already have (four for Pong itself), the Medals page, the Autumn Table for 6 medal points, End this game on the pause screen of Wall Rally and the Champion Match.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pong, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const open = async (q, a) => { await q.evaluate(a+`.open('pong')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pg-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pg-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=pg-ok]').getBoundingClientRect(), tb = [...c.querySelectorAll('[data-tab]')], kr = k.getBoundingClientRect();
   const tops = a => [...new Set(a.map(e => Math.round(e.getBoundingClientRect().top)))].length, rows = [...c.querySelectorAll('[data-md]')], sw = c.querySelector('[data-gp=pg-autm]'), mp = c.querySelector('[data-gp=pg-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:tb.map(e => e.textContent).join('|'), tabTops:tops(tb), tabCut:tb.filter(e => e.scrollWidth > e.clientWidth + 1).length,
     rows:rows.map(e => e.dataset.md + e.dataset.m + ':' + e.dataset.v).join(), chips:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('')).join(''), lims:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(x => x.textContent).join('/')).join(),
     rowIn:rows.every(e => { const r = e.getBoundingClientRect(); return r.left >= kr.left && r.right <= kr.right && [...e.querySelectorAll('div')].every(d => d.scrollWidth <= d.clientWidth + 1); }),
     pts:mp ? mp.dataset.pts : '', swOpen:sw ? sw.dataset.open : '', swOn:sw ? sw.dataset.on : '', swLive:sw ? !!sw.dataset.live : false, swTag:sw ? sw.tagName : '', swTxt:sw ? sw.textContent : '', pic:!!c.querySelector('[data-gp=pg-apic]'), give:!!c.querySelector('[data-gp=pg-give]'), bad:!!c.querySelector('[data-gp=pg-mbad]'),
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : e.dataset.bk ? 'bk-' + e.dataset.bk : 'tab-' + e.dataset.tab)).join()}; });
 const fits = c => c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji;
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pg-card]'));
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-pong-rec'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pong'] || null)`);
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const px = (q, X, Y) => q.evaluate(([X, Y]) => { const c = document.querySelector('[data-gp=pg-wrap] canvas'), d = c.getContext('2d').getImageData(Math.round(X*c.width/480), Math.round(Y*c.height/480), 1, 1).data; return [d[0], d[1], d[2]]; }, [X, Y]);
 const near = (a, b2) => Math.abs(a[0]-b2[0]) + Math.abs(a[1]-b2[1]) + Math.abs(a[2]-b2[2]) < 40;
 const CLAY = [189,135,90], GRASS = [74,135,112];
 const point = 'h.set({serveT:0, ay:60, ball:{x:474, y:400, vx:400, vy:0, sp:0}});', hit = 'h.set({serveT:0, py:240, ball:{x:34, y:240, vx:-300, vy:0}});', park = 'h.set({serveT:5});';
 const src = fs.readFileSync('games-action.js', 'utf8'), a0 = src.indexOf("A.register('pong'"), blk = src.slice(a0, src.indexOf('\n}});', a0));
 ok('no emoji or symbol characters in the Pong code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN, it = W.items.find(i => /Pong: six medals/.test(i[1])); return {v:W.v, t:it && it[1], x:it && it[2], b:window.WL_BUILD}; });
 ok("What's New: an item for the Pong medals and the Autumn Table, plain characters", wn.t && /Autumn Table/.test(wn.t + wn.x) && !/[^\x00-\x7F]/.test(wn.t + wn.x), wn);
 const tip = await p.evaluate(() => { const s = [...document.scripts].map(x => x.textContent).join('\n'), m = s.match(/pong:'Return off[^']*'/); return m ? m[0] : ''; });
 // ---- an old record from before lap 5: five medal points ----
 const OLD = JSON.stringify({g:6, w:4, l:2, s:1, bs:2, br:9, so:0, wb:12, wg:3, wl:4, cw:1, cl:2, cg:3, pk:'log', bk:'cone'}), OK = Object.keys(JSON.parse(OLD)).sort().join(), OKA = Object.keys({...JSON.parse(OLD), at:1}).sort().join();
 await p.evaluate(o => localStorage.setItem('wl-pong-rec', o), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged and is not rewritten: 5 medal points from what was already there, the Autumn Table shut', r.st == 'ready' && r.mode == 'c' && r.skin == 'log' && r.md == '111011' && r.md0 == '111011' && r.mpts == 5 && r.pts0 == 5 && !r.atOpen && !r.atOn && !r.newMds.length && (await lsRaw(p)) == OLD, r);
 ok('the limits', r.MDS == 'w:1/5/15,bs:2/3/5,br:8/14/22,so:1/3/8,wb:10/25/40,cw:1/3/6' && r.AT_NEED == 6, r.MDS);
 let a;
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.move(5, 5); await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('How to play still fits; four tabs on one line, none cut off', fits(c) && c.tabs == 'How to play|Wall Rally|Champion|Medals' && c.tabTops == 1 && c.tabCut == 0, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, t:c.tabs, tt:c.tabTops, cut:c.tabCut});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(250); await p.mouse.move(5, 5); await p.waitForTimeout(300); c = await card(p); ok('the Wall Rally page still fits', fits(c) && c.tabTops == 1, c && {sh:c.sh, ch:c.ch});
 await p.click('[data-tab="2"]'); await p.waitForTimeout(250); await p.mouse.move(5, 5); await p.waitForTimeout(300); c = await card(p); ok('the Champion page still fits', fits(c) && c.tabTops == 1, c && {sh:c.sh, ch:c.ch});
 await p.click('[data-tab="3"]'); await p.waitForTimeout(250); await p.mouse.move(5, 5); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the Medals page: six rows with the steps held, 5 points, it fits and nothing is cut off', fits(c) && r.helpPage == 3 && c.rows == 'w1:4,bs1:2,br1:9,so0:0,wb1:12,cw1:1' && c.chips == '100100100000100100' && c.lims == '1/5/15,2/3/5,8/14/22,1/3/8,10/25/40,1/3/6' && c.rowIn && c.pts == '5' && c.pic && c.give && !c.bad && c.tabTops == 1, c);
 ok('the Autumn Table switch is shut: no button, not a Tab stop, and it says when it opens', c.swOpen == '0' && c.swOn == '0' && !c.swLive && c.swTag == 'DIV' && /opens at 6 medal points/.test(c.swTxt) && c.live == 'tab-0,tab-1,tab-2,tab-3,pg-ok', [c.swTxt, c.live]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=pg-autm]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut switch does nothing and writes nothing', !r.atOn && (await lsRaw(p)) == OLD && (await hasCard(p)));
 for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab walks the four tabs and Got it and stays in the card', r.foc == 'pg-ok', r.foc);
 await p.keyboard.press('Tab'); r = await H('return g'); ok('one more Tab is back at the first tab', r.foc == 'tab-0', r.foc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, the game stays open, reading the card wrote nothing', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'pong' && (await lsRaw(p)) == OLD);
 ok('the Tips line names the Medals page', /Medals page/.test(tip) && /Autumn Table/.test(tip) && !/[^\x00-\x7F]/.test(tip), tip);
 // ---- Pong: a long rally is the sixth point ----
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts Pong', r.st == 'play' && r.mode == 'c', r.st);
 a = await px(p, 60, 200); ok('the table is green', near(a, GRASS), a);
 await H(`h.set({rally:13}); ${point} return 1`); await p.waitForTimeout(300); r = await H(park + ' return h.gp()');
 ok('a rally of 13 with a best of 9: bronze stays bronze, no news', r.me == 1 && r.rec.br == 13 && r.md == '111011' && !r.newMds.length && !r.pops.some(s => /MEDAL/.test(s)) && !r.atOn, [r.me, r.rec.br, r.md, r.pops]);
 await H(`h.set({rally:14}); ${point} return 1`); await p.waitForTimeout(300); r = await H(park + ' return h.gp()');
 ok('a rally of 14: SILVER MEDAL: LONG RALLY in play, the sixth point brings the Autumn Table at once', r.me == 2 && r.rec.br == 14 && r.md == '112011' && r.mpts == 6 && r.pops.includes('SILVER MEDAL: LONG RALLY') && r.pops.includes('NEW: THE AUTUMN TABLE') && r.atOn && r.atNew && r.atOpen && r.newMds.join() == 'Silver medal: Long Rally', [r.md, r.pops, r.atOn, r.newMds]);
 ok('the record gained only `at` and it is written at once', JSON.parse(await lsRaw(p)).at === 1 && Object.keys(JSON.parse(await lsRaw(p))).sort().join() == OKA, await lsRaw(p));
 a = await px(p, 60, 200); ok('the table is the clay one now', near(a, CLAY), a);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const t1 = await tix(p, app);
 await H(`h.set({me:4, ai:1, rally:0}); ${point} return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('the fifth win is the silver Match Winner; the end screen names two medals and the table', r.st == 'dead' && r.rec.w == 5 && r.md == '212011' && r.mpts == 7 && r.newMds.length == 2 && r.newsLine == 'New: 2 medals, and the Autumn Table' && r.rec.s == 2 && r.rec.g == 7, [r.st, r.rec, r.md, r.newsLine]);
 ok('Pong pays as before', (await tix(p, app)) >= t1, [t1, await tix(p, app)]);
 await p.waitForTimeout(600); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('a rematch starts with no news; the table stays', r.st == 'play' && !r.newMds.length && !r.atNew && r.newsLine == '' && r.atOn && r.me == 0, [r.st, r.newsLine]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g');
 ok('a paused Pong match has no End button: G does nothing there', r.paused && !r.canGive, [r.paused, r.canGive]);
 await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g'); ok('G on a paused Pong match: still paused, nothing ended', r.st == 'play' && r.paused && !r.gaveUp, r.st);
 await p.mouse.click(B.x + (r.GB.x + r.GB.w/2) * B.k, B.y + (r.GB.y + 18) * B.k); await p.waitForTimeout(250); r = await H('return g'); ok('a click where the End button would be just goes on with the match', r.st == 'play' && !r.paused && !r.gaveUp, [r.st, r.paused]);
 await H(`h.set({me:4, ai:1, rally:0}); ${point} return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('a third win in a row is the silver Winning Row, named by itself on the end screen', r.st == 'dead' && r.rec.w == 6 && r.rec.bs == 3 && r.md == '222011' && r.newsLine == 'New: Silver medal: Winning Row' && !r.atNew, [r.rec, r.md, r.newsLine]);
 ok('the snapshot is as before: none after a finished match', (await H('return h.snapNow()')) == null);
 // ---- Wall Rally: End this game keeps the points ----
 await p.waitForTimeout(900); await H('h.swap("w"); return 1'); await p.waitForTimeout(250); const t2 = await tix(p, app);
 await p.keyboard.press(' '); await p.waitForTimeout(250); await H(`${hit} return 1`); await p.waitForTimeout(120); await H(`${hit} return 1`); await p.waitForTimeout(120); await H(`${hit} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('Wall Rally: three returns are 3 points', r.mode == 'w' && r.st == 'play' && r.wHits == 3, [r.mode, r.wHits]);
 r = await H('h.pause(); const gv = h.give(), q = h.gp(); return {gv, st:q.st, paused:q.paused, can:q.canGive}');
 ok('End is refused in the first moment of a pause', r.gv === false && r.st == 'play' && r.paused && r.can, r);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 a = await px(p, 240 - 80, 240 + 114 + 6); ok('the End this game pill is drawn on the pause screen', near(a, [246,227,161]), a);
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await H('return g'); ok('H opens the card on a pause; no End under the card', r.helpOpen && !r.canGive, [r.helpOpen, r.canGive]);
 await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g'); ok('G under the open card does nothing', r.st == 'play' && r.paused && r.helpOpen, r.st);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press('g'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(300); r = await H('return g');   // 50c: End asks twice
 ok('G ends the paused Wall Rally game: it is counted with its 3 points, the best of 12 stays', r.st == 'dead' && r.gaveUp && !r.paused && r.rec.wg == 4 && r.rec.wb == 12 && !r.wNew && r.wHits == 3, [r.st, r.gaveUp, r.rec]);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(250); await H(`h.set({wHits:13}); ${hit} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('a new game starts clean', r.st == 'play' && !r.gaveUp && r.wHits == 14, [r.st, r.gaveUp, r.wHits]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g');
 await p.mouse.click(B.x + (r.GB.x + r.GB.w/2) * B.k, B.y + (r.GB.y + 18) * B.k); await p.waitForTimeout(200); await p.mouse.click(B.x + (r.GB.x + r.GB.w/2) * B.k, B.y + (r.GB.y + 18) * B.k); await p.waitForTimeout(300); r = await H('return g');
 ok('a click on End this game with 14 points: a new best of 14 is kept', r.st == 'dead' && r.gaveUp && r.rec.wb == 14 && r.wNew && r.rec.wg == 5 && r.md == '222011', [r.st, r.rec.wb, r.wNew]);
 ok('Wall Rally paid nothing and saved nothing', (await tix(p, app)) == t2 && (await saved(p, app)) == 'null');
 // ---- the Champion Match: an ended match is not counted ----
 await p.waitForTimeout(900); await H('h.swap("c"); h.swap("x"); return 1'); await p.waitForTimeout(250); await p.keyboard.press(' '); await p.waitForTimeout(250);
 await H(`${point} return 1`); await p.waitForTimeout(300); r = await H(park + ' return h.gp()'); ok('the Champion Match: one point to me', r.mode == 'x' && r.st == 'play' && r.me == 1, [r.mode, r.me]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 r = await H('return g'); await p.mouse.click(B.x + 240 * B.k, B.y + 60 * B.k); await p.waitForTimeout(250); r = await H('return g'); ok('a click anywhere else on the pause screen still goes on', r.st == 'play' && !r.paused, [r.st, r.paused]);
 await H(park + ' return 1'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await p.keyboard.press('G'); await p.waitForTimeout(150); await p.keyboard.press('G'); await p.waitForTimeout(300); r = await H('return g');
 ok('G ends the paused Champion Match: not counted (matches, wins and losses as before)', r.st == 'dead' && r.gaveUp && r.rec.cg == 3 && r.rec.cw == 1 && r.rec.cl == 2 && r.md == '222011', [r.st, r.gaveUp, r.rec]);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 ok('the Champion Match paid nothing and saved nothing', (await tix(p, app)) == t2 && (await saved(p, app)) == 'null');
 // ---- the switch ----
 await p.waitForTimeout(500); await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page now: 8 points, the switch is a button that is on', fits(c) && c.pts == '8' && c.rows == 'w2:6,bs2:3,br2:14,so0:0,wb1:14,cw1:1' && c.swOpen == '1' && c.swOn == '1' && c.swLive && c.swTag == 'BUTTON' && c.rowIn && c.live == 'tab-0,tab-1,tab-2,tab-3,pg-autm,pg-ok', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-gp=pg-autm]'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('a click switches the Autumn Table off and writes it', c.swOn == '0' && c.swOpen == '1' && !r.atOn && r.atOpen && JSON.parse(await lsRaw(p)).at === 0 && fits(c), [c.swOn, r.atOn]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300); a = await px(p, 60, 20.5); await H('h.swap("c"); return 1'); await p.waitForTimeout(300); r = await H('return g');
 await p.keyboard.press(' '); await p.waitForTimeout(250); await H(park + ' return 1'); await p.waitForTimeout(100); a = await px(p, 60, 200); ok('the table is green again in play', near(a, GRASS), a);
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('h'); await p.waitForTimeout(250); await p.click('[data-tab="3"]'); await p.waitForTimeout(250);
 for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await H('return g'); ok('the keyboard reaches the switch', r.foc == 'pg-autm', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g'); ok('Enter switches it on again and the ring stays on the switch', c.swOn == '1' && r.atOn && r.foc == 'pg-autm' && JSON.parse(await lsRaw(p)).at === 1, [c.swOn, r.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press(' '); await p.waitForTimeout(900); await H(park + ' return 1'); await p.waitForTimeout(100); a = await px(p, 60, 200);
 ok('back in the match on the clay table', near(a, CLAY) && (await H('return g.st == "play" && !g.paused')), a);
 const sn = await H('h.set({me:1}); return h.snapNow()'); ok('a running Pong match is saved with the same three fields', sn && Object.keys(sn).sort().join() == 'ai,me,mr', sn); await H('h.set({me:0}); return 1');
 // ---- reload ----
 await p.reload(); await p.waitForTimeout(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g');
 ok('after a reload the records, the medals and the table are back, and old steps are not news', r.rec.w == 6 && r.rec.br == 14 && r.rec.wb == 14 && r.md == '222011' && r.md0 == '222011' && r.mpts == 8 && r.pts0 == 8 && r.atOn && !r.atNew && !r.newMds.length && r.rec.at === 1 && Object.keys(r.rec).sort().join() == OKA, r);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 // ---- records that cannot be read ----
 await p.evaluate(() => localStorage.setItem('wl-pong-rec', '{nonsense'));
 await p.reload(); await p.waitForTimeout(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g');
 ok('records that cannot be read: no medals, no table, nothing written', r.recBad && r.mpts == 0 && !r.atOn && !r.atOpen && (await lsRaw(p)) == '{nonsense', [r.recBad, r.mpts]);
 await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p); ok('the Medals page says so and still fits', fits(c) && c.bad && !c.give && c.pts == '0' && c.swOpen == '0', c && {sh:c.sh, ch:c.ch, bad:c.bad});
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(await box(p))});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.evaluate(app + '.open(null)').catch(() => {}); await p.waitForTimeout(400); ok('the unreadable records are still untouched', (await lsRaw(p)) == '{nonsense');
 await b.close();
 // ---- an emulated phone: many points from an old record, the table open but off ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const OLD2 = JSON.stringify({g:40, w:22, l:18, s:0, bs:6, br:25, so:9, wb:41, wg:9, wl:20, cw:6, cl:4, cg:10, pk:'gold', bk:'acorn'});
 await q.evaluate(o => localStorage.setItem('wl-pong-rec', o), OLD2);
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: six gold medals from an old record open the table but leave it off, nothing is announced or written', r.touch && r.md == '333333' && r.mpts == 18 && r.atOpen && !r.atOn && !r.atNew && !r.newMds.length && (await lsRaw(q)) == OLD2, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 for (const i of [0, 1, 2]) { await HM(`h.help(${i}); return 1`); await q.waitForTimeout(300); c = await card(q); ok('phone: page ' + i + ' fits, four tabs on one line', fits(c) && c.tabTops == 1 && c.tabCut == 0, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, tt:c.tabTops, cut:c.tabCut}); await q.tap('[data-gp=pg-ok]'); await q.waitForTimeout(250); }
 await HM('h.help(3); return 1'); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Medals page fits, all gold, the switch is open and off', fits(c) && c.chips == '111111111111111111' && c.pts == '18' && c.swOpen == '1' && c.swOn == '0' && c.rowIn && c.tabTops == 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 await q.tap('[data-gp=pg-autm]'); await q.waitForTimeout(300); c = await card(q); r = await HM('return g');
 ok('phone: a tap switches the table on; the record gains only `at`', c.swOn == '1' && r.atOn && JSON.parse(await lsRaw(q)).at === 1 && Object.keys(JSON.parse(await lsRaw(q))).length == Object.keys(JSON.parse(OLD2)).length + 1 && fits(c), [c.swOn, r.atOn]);
 await q.tap('[data-gp=pg-ok]'); await q.waitForTimeout(250); await HM('h.swap("w"); return 1'); await q.waitForTimeout(250); await HM('h.start(); return 1'); await q.waitForTimeout(250); await HM(`${hit} return 1`); await q.waitForTimeout(150); await HM(park + ' h.pause(); return 1'); await q.waitForTimeout(500);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)});
 r = await HM('return g'); await q.touchscreen.tap(B.x + (r.GB.x + r.GB.w/2) * B.k, B.y + (r.GB.y + 18) * B.k); await q.waitForTimeout(200); await q.touchscreen.tap(B.x + (r.GB.x + r.GB.w/2) * B.k, B.y + (r.GB.y + 18) * B.k); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap on End this game ends the paused Wall Rally game, the best of 41 stays', r.st == 'dead' && r.gaveUp && r.rec.wb == 41 && r.rec.wg == 10, [r.st, r.gaveUp, r.rec.wb]);
 await q.waitForTimeout(600); if (shot) await q.screenshot({path:shot.replace('.png','-15.png'), clip:clip(B)});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED ' + fails + ' of ' + n : 'ALL ' + n + ' PASS'); process.exit(fails ? 1 : 0);
})();
