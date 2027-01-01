// Games Polish, lap 5: Pine Pinball (47l). Six medals read from the records players already have, the Medals page of the card,
// the Fireflies for 6 medal points, End this game on the pause screen of a side mode, old records, nothing paid or saved by a side mode, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pinball, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const ready = async (q, a) => { for (let i = 0; i < 12; i++) { try { await q.evaluate(a+'.state.game'); break; } catch(e) { await q.waitForTimeout(1000); } } };
 const open = async (q, a) => { await ready(q, a); await q.evaluate(a+`.open('pinball')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pb-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pb-ok]').getBoundingClientRect(), G = s => c.querySelector('[data-gp=' + s + ']');
  const tabs = [0, 1, 2, 3].map(i => G('pb-tab' + i)).filter(Boolean), ae = document.activeElement, ms = G('pb-meds'), rows = ms ? [...ms.children] : [], sw = G('pb-ffly'), pts = G('pb-mpts');
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight + 1, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
   tabN:tabs.length, tabTops:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length, tabH:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().height)))].length, tabIn:tabs.every(e => e.getBoundingClientRect().left >= r.left && e.getBoundingClientRect().right <= r.right + .5 && e.scrollWidth <= e.clientWidth + 1),
   rows:rows.map(e => e.dataset.md + ':' + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('')).join(' '), rowIn:rows.every(e => e.getBoundingClientRect().right <= r.right + .5 && [...e.querySelectorAll('[data-tier]')].every(x => x.scrollWidth <= x.clientWidth + 1 && x.getBoundingClientRect().right <= e.getBoundingClientRect().right + .5)), rowTxt:rows.map(e => e.textContent).join('|'),
   pts:pts ? pts.dataset.pts : null, sw:sw ? sw.dataset.open + sw.dataset.on : null, swTxt:sw ? sw.textContent : '', swLive:sw ? sw.dataset.live || '' : null, fpic:!!G('pb-fpic'), give:G('pb-give') ? G('pb-give').textContent : '', bad:G('pb-mbad') ? G('pb-mbad').textContent : '',
   foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || 'card') : '', ring:ae && c.contains(ae) ? ae.style.outline : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pb-card]'));
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-pinball-rec')), lsRec = async q => JSON.parse((await lsRaw(q)) || '{}');
 const tixOf = (q, a) => q.evaluate(a+'.state.tickets'), liveOf = (q, a) => q.evaluate(a+'.state.liveScore||0'), savedOf = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pinball'] || null)`);
 const park = `h.set({ball:{inLane:true, played:false, vx:0, vy:0}});`, bans = r => r.ban + '|' + r.banQ.join('|');
 const bump = (x, y) => `h.set({ball:{inLane:false, played:true, x:${x}, y:${y + 6}, vx:0, vy:-120}});`;
 const target = i => `h.set({ball:{inLane:false, played:true, x:${150 + i*40}, y:124, vx:0, vy:-160}});`;
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pinball'"), src.indexOf('\n}});\n', src.indexOf("A.register('pinball'")));
 ok('no emoji or symbol characters in the Pine Pinball code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/pinball:"The left and right arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line names the Medals page and the Fireflies in plain words', /Medals page/.test(tip) && /Fireflies/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // records from before this build: no `ff` anywhere. 4 medal points: Top Score bronze, Bumper Bouncer bronze (one bounce under silver), Target Tapper nothing (one target under bronze), Multiball Maker bronze, Moonlight bronze
 const OLDO = {bs:12000, bm:499, tg:39, ts:4, mb:1, g:9, nb:6000, ns:5, nk:3, ng:2, sk:'marble'}, OLD = JSON.stringify(OLDO);
 await ready(p, app); await quiet(p); await p.evaluate(s => localStorage.setItem('wl-pinball-rec', s), OLD);
 await open(p, app); await quiet(p); await p.mouse.move(5, 5);
 let B = await box(p), r = await H('return g'), c;
 ok('old records load with 4 medal points and no Fireflies', r.st == 'ready' && r.mode == 'c' && r.md == '110110' && r.md0 == '110110' && r.mpts == 4 && !r.ffOpen && !r.ffOn && !r.ffNew && r.skin == 'marble' && r.FF_NEED == 6, r);
 ok('the limits', r.MDS == 'bs:10000/30000/80000 bm:100/500/2000 tg:40/200/800 mb:1/5/20 nb:5000/20000/40000 qb:2500/7500/15000', r.MDS);
 ok('the old record file is not rewritten by loading', (await lsRaw(p)) == OLD, await lsRaw(p));
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const t0 = await tixOf(p, app);
 for (const pg of [0, 1, 2]) { await H(`h.help(${pg}); return 1`); await p.waitForTimeout(450); c = await card(p);
  ok('card page ' + pg + ' still fits, four tabs on one line inside the card', c && c.sh <= c.ch + 1 && c.okVis && c.tabN == 4 && c.tabTops == 1 && c.tabH == 1 && c.tabIn && !c.emoji, c);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
 await p.keyboard.press('h'); await p.waitForTimeout(450);
 for (const want of ['pb-tab0', 'pb-tab1', 'pb-tab2', 'pb-tab3']) { await p.keyboard.press('Tab'); await p.waitForTimeout(100); }
 c = await card(p); ok('Tab reaches the Medals tab', c.foc == 'pb-tab3' && /D9624F|217/i.test(c.ring), [c.foc, c.ring]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the Medals page fits: six rows with their steps, the points, the shut Fireflies switch, the End this game line', c && r.helpPage == 3 && c.sh <= c.ch + 1 && c.okVis && c.tabTops == 1 && c.tabIn && c.rows == 'bs:1:12000:100 bm:1:499:100 tg:0:39:000 mb:1:1:100 nb:1:6000:100 qb:0:0:000' && c.rowIn && c.pts == '4' && c.sw == '00' && /locked/.test(c.swTxt) && /2 more medal points bring/.test(c.swTxt) && c.swLive === '' && c.fpic && /G key/.test(c.give) && !c.bad && !c.emoji && c.foc == 'pb-tab3', c);
 ok('the rows name the medals', /Top Score/.test(c.rowTxt) && /Bumper Bouncer/.test(c.rowTxt) && /Target Tapper/.test(c.rowTxt) && /Multiball Maker/.test(c.rowTxt) && /Moonlight/.test(c.rowTxt) && /Sunset Rush/.test(c.rowTxt) && /Medal points: 4 of 18/.test(c.txt), c.rowTxt);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 for (const want of ['pb-ok', 'pb-tab0', 'pb-tab1', 'pb-tab2', 'pb-tab3']) { await p.keyboard.press('Tab'); await p.waitForTimeout(100); c = await card(p); ok('Tab reaches ' + want + ' (the shut switch is skipped, Tab stays in the card)', c.foc == want, c.foc); }
 await p.evaluate(() => document.querySelector('[data-gp=pb-ffly]').click()); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on the shut switch does nothing', !r.ffOn && r.rec.ff === undefined && (await lsRaw(p)) == OLD, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'pinball');
 // ---- Pine Pinball: two medals and the Fireflies in real hits ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter starts Pine Pinball', r.st == 'play' && r.mode == 'c' && r.score == 0, r);
 await H(`${bump(140, 180 + 24)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('bounce 500 is SILVER MEDAL: BUMPER BOUNCER, the bounce still pays 100', r.score == 100 && r.rec.bm == 500 && r.md == '120110' && r.mpts == 5 && /SILVER MEDAL: BUMPER BOUNCER/.test(bans(r)) && r.newMds.join() == 'Silver medal: Bumper Bouncer' && !r.ffOn && r.rec.ff === undefined, r);
 await H(`${target(0)} return 1`); await p.waitForTimeout(120); r = await H(park + ' return h.gp()');
 ok('target 40 is BRONZE MEDAL: TARGET TAPPER and the sixth point: NEW: THE FIREFLIES, put on; the target still pays 250; no banner dropped', r.score == 350 && r.rec.tg == 40 && r.md == '121110' && r.mpts == 6 && r.ffOpen && r.ffOn && r.ffNew && r.rec.ff === 1 && /BRONZE MEDAL: TARGET TAPPER/.test(bans(r)) && /NEW: THE FIREFLIES/.test(bans(r)) && r.newMds.length == 2 && r.targets == '0111', r);
 ok('the record file gained `ff` and nothing else', Object.keys(await lsRec(p)).sort().join() == Object.keys(OLDO).concat('ff').sort().join() && (await lsRec(p)).ff === 1, await lsRec(p));
 ok('the arcade score is the game score', (await liveOf(p, app)) == 350, await liveOf(p, app));
 const f0 = r.ffAt; await p.waitForTimeout(700); r = await H('return g');
 ok('six fireflies on the felt, and they move', r.ffAt.length == 6 && r.ffAt.every(f => f.x > 30 && f.x < 362 && f.y > 40 && f.y < 520) && r.ffAt.some((f, i) => Math.hypot(f.x - f0[i].x, f.y - f0[i].y) > 2), [f0, r.ffAt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g'); const fp = r.ffAt;
 ok('Pine Pinball pauses; its pause has no End this game', r.paused && !r.canGive, r);
 await p.keyboard.press('g'); await p.waitForTimeout(200); await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(900); r = await H('return g');
 ok('G does nothing there and a click where the pill would be only goes on', r.st == 'play' && !r.paused && !r.gaveUp, r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); const fq = (await H('return g')).ffAt; await p.waitForTimeout(500); r = await H('return g');
 ok('the fireflies stand still on a pause', r.paused && r.ffAt.every((f, i) => f.x == fq[i].x && f.y == fq[i].y), [fq, r.ffAt]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(900);
 await H('h.set({ballsLeft:1, kill:1}); return 1'); await p.waitForTimeout(2300); r = await H('return g');
 ok('the end screen names the news', r.st == 'over' && r.mode == 'c' && r.newsLine == 'New: 2 medals, and the Fireflies' && r.rec.g == 10 && !r.gaveUp, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const t1 = await tixOf(p, app);
 // the switch
 await H('h.helpK(3); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the Medals page now: 6 points, the switch open and on, it fits', c && c.pts == '6' && c.sw == '11' && /The Fireflies: on/.test(c.swTxt) && c.swLive == '1' && c.sh <= c.ch + 1 && c.okVis && c.rows.indexOf('bm:2:500:110') >= 0 && c.rows.indexOf('tg:1:40:100') >= 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 for (const want of ['pb-tab0', 'pb-tab1', 'pb-tab2', 'pb-tab3', 'pb-ffly']) { await p.keyboard.press('Tab'); await p.waitForTimeout(100); } c = await card(p);
 ok('Tab reaches the open switch', c.foc == 'pb-ffly' && /D9624F|217/i.test(c.ring), [c.foc, c.ring]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('Enter turns the Fireflies off, the card stays and the keyboard keeps its place', c && c.sw == '10' && /The Fireflies: off/.test(c.swTxt) && !r.ffOn && r.rec.ff === 0 && (await lsRec(p)).ff === 0 && c.foc == 'pb-ffly' && r.mpts == 6, [c, r.rec]);
 await p.evaluate(() => document.querySelector('[data-gp=pb-ffly]').click()); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('a click turns them on again', c && c.sw == '11' && r.ffOn && r.rec.ff === 1, [c && c.sw, r.rec]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // ---- the Moonlight Table: End this game on the pause screen ----
 const recA = await lsRec(p), live0 = await liveOf(p, app), sv0 = await savedOf(p, app);
 await H('h.moon(); return 1'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('a Moonlight game starts with no news left over', r.st == 'play' && r.mode == 'm' && !r.newMds.length && !r.ffNew && r.ffOn, r);
 await H(`h.set({score:7000}); ${bump(210, 185 + 26)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('7,100 by moonlight is a new best, no medal step', r.score == 7100 && r.rec.nb == 7100 && r.md == '121110' && !/MEDAL/.test(bans(r)), r);
 ok('give is refused while the game runs', (await H('return h.give()')) === false && (await H('return g.st')) == 'play');
 r = await H('h.pause(); return {give:h.give(), g:h.gp()}'); ok('End this game is refused in the first moment of a pause', r.give === false && r.g.paused && r.g.canGive && r.g.st == 'play', r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.helpK(1); return 1'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g');
 ok('under the open card G does nothing', r.helpOpen && r.paused && r.st == 'play' && !r.canGive, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); r = await H('return g');
 await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(250); /* 50a: it asks twice */ await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(1000); r = await H('return g');
 ok('a click on End this game ends it: not counted, the best it reached stays, nothing paid or saved', r.st == 'over' && r.gaveUp && !r.paused && r.mode == 'm' && r.rec.ng == recA.ng && r.rec.nb == 7100 && (await lsRec(p)).nb == 7100 && (await tixOf(p, app)) == t1 && (await liveOf(p, app)) == live0 && (await savedOf(p, app)) == sv0 && (await p.evaluate(app+'.state.game')) == 'pinball', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // ---- Sunset Rush: G on the pause screen ----
 await H('h.rush(); return 1'); await p.waitForTimeout(250); r = await H('return g'); ok('the Sunset Rush start screen, the ended game forgotten', r.mode == 'r' && r.st == 'ready' && !r.gaveUp, r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); await H(`${bump(140, 180 + 24)} return 1`); await p.waitForTimeout(60); await H(park + ' return 1');
 await p.keyboard.press('Enter'); await p.waitForTimeout(550); r = await H('return g'); ok('a rush pauses and can be ended', r.paused && r.canGive && r.mode == 'r', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('G'); await p.waitForTimeout(250); /* 50a: it asks twice */ await p.keyboard.press('G'); await p.waitForTimeout(1000); r = await H('return g');
 ok('G ends the rush: not counted, its best stays, nothing paid or saved, the Pine Pinball records did not move', r.st == 'over' && r.gaveUp && r.mode == 'r' && (r.rec.qg || 0) == (recA.qg || 0) && r.rec.qb == 100 && (await tixOf(p, app)) == t1 && (await savedOf(p, app)) == sv0 && ['bs','bm','tg','ts','mb','g'].every(k => r.rec[k] == recA[k]), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space plays again', r.st == 'play' && r.mode == 'r' && !r.gaveUp && r.score == 0, r);
 await H('h.set({rushT:.3}); h.set({ball:{inLane:false, played:true, x:205, y:300, vx:0, vy:0}}); return 1'); await p.waitForTimeout(100); await H('h.set({rushT:.2}); return 1');
 await p.evaluate(() => { const h = window.Arcade._dbg.pinball; h.set({ball:{inLane:true, played:false, vx:0, vy:0}}); }); await p.keyboard.down(' '); await p.waitForTimeout(400); await p.keyboard.up(' '); await p.waitForTimeout(1600); r = await H('return g');
 ok('a rush that runs out is counted as before', r.st == 'over' && !r.gaveUp && r.rec.qg == (recA.qg || 0) + 1, r);
 // ---- Pine Pinball as before, and the save ----
 await H('h.back(); return 1'); await p.waitForTimeout(250); const recC = await lsRec(p);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); await H(`${bump(140, 180 + 24)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('Pine Pinball plays and scores as before, no medal news for an old step', r.mode == 'c' && r.score == 100 && r.rec.bm == recC.bm + 1 && (await liveOf(p, app)) == 100 && !/MEDAL/.test(bans(r)) && !r.newMds.length, r);
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await savedOf(p, app);
 ok('the snapshot has the same fields as before this build', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'balls,ballsLeft,lights,mult,multT,rb,rm,rt,score,targets,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p);
 r = await H('return g'); ok('after a reload the game waits with its score; the medals and the Fireflies are there, nothing is announced again', r.st == 'ready' && r.skip && r.score == mid.score && r.mpts == 6 && r.md == '121110' && r.md0 == '121110' && r.ffOn && !r.ffNew && r.rec.ff === 1 && !r.newMds.length, r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:devices['iPhone 12']}); const H2 = mk(q);
  await ready(q, a2); await quiet(q);
  const PH = {bs:85000, bm:2100, tg:900, ts:60, mb:25, g:30, nb:41000, qb:16000, qg:2, ng:4, sk:'crown'};
  await q.evaluate(o => localStorage.setItem('wl-pinball-rec', JSON.stringify(o)), PH);
  await open(q, a2); await quiet(q); const B2 = await box(q); let r = await H2('return g');
  ok('phone: the board fits; 18 points from old records open the Fireflies but leave them off', B2.x >= 0 && B2.x + B2.w <= B2.iw + 1 && r.mpts == 18 && r.md == '333333' && r.ffOpen && !r.ffOn && r.rec.ff === undefined, {B2, r});
  if (shot) await q.screenshot({path:shot.replace('.png','-p1.png'), clip:clip(B2)});
  for (const pg of [0, 1, 2, 3]) { await H2(`h.help(${pg}); return 1`); await q.waitForTimeout(450); const c = await card(q);
   ok('phone: card page ' + pg + ' fits the screen, four tabs on one line', c && c.sh <= c.ch + 1 && c.l >= -1 && c.r <= c.iw + 1 && c.tabN == 4 && c.tabTops == 1 && c.tabIn && (pg < 3 || (c.rowIn && c.pts == '18' && c.sw == '10' && !/G key/.test(c.give) && /End this game/.test(c.give))), c);
   if (shot && pg == 3) await q.screenshot({path:shot.replace('.png','-p2.png'), clip:clip(B2)});
   await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250); }
  await H2('h.help(3); return 1'); await q.waitForTimeout(450); await q.evaluate(() => document.querySelector('[data-gp=pb-ffly]').click()); await q.waitForTimeout(300); r = await H2('return g');
  ok('phone: the switch turns the Fireflies on', r.ffOn && r.rec.ff === 1, r.rec); await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250);
  await H2('h.moon(); return 1'); await q.waitForTimeout(250); await q.touchscreen.tap(B2.x + 210*B2.k, B2.y + 300*B2.k); await q.waitForTimeout(350); await H2('h.pause(); return 1'); await q.waitForTimeout(550); r = await H2('return g');
  ok('phone: a paused Moonlight game shows the pill', r.mode == 'm' && r.paused && r.canGive && r.sawTouch, r);
  if (shot) await q.screenshot({path:shot.replace('.png','-p3.png'), clip:clip(B2)});
  await q.touchscreen.tap(B2.x + (r.GB.x + r.GB.w/2)*B2.k, B2.y + (r.GB.y + r.GB.h/2)*B2.k); await q.waitForTimeout(250); /* 50a: it asks twice */ await q.touchscreen.tap(B2.x + (r.GB.x + r.GB.w/2)*B2.k, B2.y + (r.GB.y + r.GB.h/2)*B2.k); await q.waitForTimeout(1000); r = await H2('return g');
  ok('phone: a tap on End this game ends it, not counted', r.st == 'over' && r.gaveUp && r.rec.ng == 4, r);
  // records that cannot be read
  await q.evaluate(a2+'.closeAll()'); await q.waitForTimeout(600); await q.evaluate(() => localStorage.setItem('wl-pinball-rec', '[1,2'));
  await open(q, a2); await quiet(q); r = await H2('return g');
  ok('phone: records that cannot be read give no medals and no Fireflies', r.recBad && r.mpts == 0 && r.md == '000000' && !r.ffOpen && !r.ffOn, r);
  await H2('h.help(3); return 1'); await q.waitForTimeout(450); const c = await card(q);
  ok('phone: the Medals page says so and still fits; the file is left alone', c && /could not be read/.test(c.bad) && c.sw == '00' && c.sh <= c.ch + 1 && (await lsRaw(q)) == '[1,2', c);
  await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250);
  ok('no page errors on the phone', !e2.filter(e => !/Failed to load resource/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL PASS (' + n + ')'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST CRASHED', e); process.exit(1); });
