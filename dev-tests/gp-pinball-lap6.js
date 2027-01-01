// Games Polish, lap 6: Pine Pinball (50a). End this game asks twice (G, click, tap; forgotten after 3 s or when the game goes on),
// the Lanterns for 12 medal points (switch on the Medals page), the top multiplier as a seventh record, old records, the save after a reload.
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
  const ae = document.activeElement, sw = G('pb-ffly'), ln = G('pb-lant'), pts = G('pb-mpts'), rec = G('pb-rec'), bx = rec ? [...rec.children] : [];
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight + 1, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
   pts:pts ? pts.dataset.pts : null, sw:sw ? sw.dataset.open + sw.dataset.on : null, ln:ln ? ln.dataset.open + ln.dataset.on : null, lnTxt:ln ? ln.textContent : '', lnLive:ln ? ln.dataset.live || '' : null, lnIn:ln ? ln.getBoundingClientRect().right <= r.right + .5 && ln.getBoundingClientRect().left >= r.left - .5 : null, lpic:!!G('pb-lpic'), give:G('pb-give') ? G('pb-give').textContent : '', bad:G('pb-mbad') ? G('pb-mbad').textContent : '',
   recN:bx.length, recTops:[...new Set(bx.map(e => Math.round(e.getBoundingClientRect().top)))].length, recIn:bx.every(e => e.getBoundingClientRect().right <= r.right + .5 && e.scrollWidth <= e.clientWidth + 1), recs:[...k.querySelectorAll('[data-rec]')].map(e => e.dataset.rec + '=' + e.textContent).join(' '),
   foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || 'card') : '', ring:ae && c.contains(ae) ? ae.style.outline : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-pinball-rec')), lsRec = async q => JSON.parse((await lsRaw(q)) || '{}');
 const tixOf = (q, a) => q.evaluate(a+'.state.tickets'), liveOf = (q, a) => q.evaluate(a+'.state.liveScore||0'), savedOf = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pinball'] || null)`);
 const park = `h.set({ball:{inLane:true, played:false, vx:0, vy:0}});`, bans = r => r.ban + '|' + r.banQ.join('|');
 const bump = (x, y) => `h.set({ball:{inLane:false, played:true, x:${x}, y:${y + 6}, vx:0, vy:-120}});`;
 const target = i => `h.set({ball:{inLane:false, played:true, x:${150 + i*40}, y:124, vx:0, vy:-160}});`;
 const set4 = async q => { for (let i = 0; i < 4; i++) { await mk(q)(`${target(i)} return 1`); await q.waitForTimeout(140); await mk(q)(park + ' return 1'); await q.waitForTimeout(40); } };
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pinball'"), src.indexOf('\n}});\n', src.indexOf("A.register('pinball'")));
 ok('no emoji or symbol characters in the Pine Pinball code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/pinball:"The left and right arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line names the Lanterns and that End this game asks twice, in plain words', /Lanterns/.test(tip) && /asks twice/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // records from before this build: no `ln`, no `bx`. 11 medal points, one bumper bounce under the twelfth
 const OLDO = {bs:30000, bm:499, tg:200, ts:6, mb:5, g:9, nb:20000, ns:5, nk:3, ng:2, qb:7500, qg:3, ff:1, sk:'marble'}, OLD = JSON.stringify(OLDO);
 await ready(p, app); await quiet(p); await p.evaluate(s => localStorage.setItem('wl-pinball-rec', s), OLD);
 await open(p, app); await quiet(p); await p.mouse.move(5, 5);
 let B = await box(p), r = await H('return g'), c;
 ok('old records load with 11 medal points, the Fireflies on and no Lanterns', r.st == 'ready' && r.mode == 'c' && r.md == '212222' && r.mpts == 11 && r.ffOn && !r.lnOpen && !r.lnOn && !r.lnNew && r.LN_NEED == 12 && r.arm == 0 && r.LNS.length == 4, r);
 ok('the old record file is not rewritten by loading', (await lsRaw(p)) == OLD, await lsRaw(p));
 await H('h.help(0); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the first page fits: seven record boxes on one line, no top multiplier yet', c && c.sh <= c.ch + 1 && c.okVis && c.recN == 7 && c.recTops == 1 && c.recIn && /bx=-/.test(c.recs) && /Top multiplier/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 await H('h.helpK(3); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the Medals page fits with the shut Lanterns switch under the Fireflies', c && c.sh <= c.ch + 1 && c.okVis && c.pts == '11' && c.sw == '11' && c.ln == '00' && /The Lanterns: locked/.test(c.lnTxt) && /1 more medal point lights four lanterns/.test(c.lnTxt) && c.lnLive === '' && c.lnIn && c.lpic && /It asks twice\./.test(c.give) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 for (const want of ['pb-tab0', 'pb-tab1', 'pb-tab2', 'pb-tab3', 'pb-ffly', 'pb-ok', 'pb-tab0']) { await p.keyboard.press('Tab'); await p.waitForTimeout(100); c = await card(p); ok('Tab reaches ' + want + ' (the shut Lanterns switch is skipped)', c.foc == want, c.foc); }
 await p.evaluate(() => document.querySelector('[data-gp=pb-lant]').click()); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on the shut switch does nothing', !r.lnOn && r.rec.ln === undefined && (await lsRaw(p)) == OLD, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // ---- the twelfth point in play ----
 const t0 = await tixOf(p, app);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter starts Pine Pinball', r.st == 'play' && r.mode == 'c' && r.score == 0, r);
 await H(`${bump(140, 180 + 24)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('bounce 500 is the twelfth point: NEW: THE LANTERNS, put on; the bounce still pays 100', r.score == 100 && r.rec.bm == 500 && r.md == '222222' && r.mpts == 12 && r.lnOpen && r.lnOn && r.lnNew && r.rec.ln === 1 && /SILVER MEDAL: BUMPER BOUNCER/.test(bans(r)) && /NEW: THE LANTERNS/.test(bans(r)) && !/FIREFLIES/.test(bans(r)), r);
 ok('a line of news is shorter while others wait behind it', r.banQ.length >= 1 && r.banD == 1.15, [r.ban, r.banD, r.banQ]);
 ok('the record file gained `ln` and nothing else', Object.keys(await lsRec(p)).sort().join() == Object.keys(OLDO).concat('ln').sort().join() && (await lsRec(p)).ln === 1, await lsRec(p));
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await set4(p); r = await H('return g');
 ok('a full set: x2, and the top multiplier is written without a banner (there was no older record)', r.mult == 2 && r.rec.bx == 2 && r.rec.ts == 7 && r.bx0 == 0 && !r.saidBx && !/HIGHEST MULTIPLIER/.test(bans(r)) && r.score == 100 + 4*250 + 2000 && (await liveOf(p, app)) == r.score, r);
 ok('the record file gained `bx`', Object.keys(await lsRec(p)).sort().join() == Object.keys(OLDO).concat('ln', 'bx').sort().join() && (await lsRec(p)).bx === 2, await lsRec(p));
 ok('the snapshot has the same eleven fields', Object.keys(await H('return h.snapNow()')).sort().join() == 'balls,ballsLeft,lights,mult,multT,rb,rm,rt,score,targets,v');
 await p.keyboard.press('Enter'); await p.waitForTimeout(550); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('a paused Pine Pinball game has no End this game and G does not ask', r.paused && !r.canGive && r.arm == 0 && r.st == 'play', r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(900);
 await H('h.set({ballsLeft:1, kill:1}); return 1'); await p.waitForTimeout(2300); r = await H('return g');
 ok('the end screen names the medal and the Lanterns', r.st == 'over' && r.mode == 'c' && r.newsLine == 'New: Silver medal: Bumper Bouncer, and the Lanterns' && r.rec.g == 10 && !r.gaveUp, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // a second game: the older record is passed
 await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('the next game starts with no news left over', r.st == 'play' && r.score == 0 && !r.lnNew && r.lnOn && r.bx0 == 2 && !r.newMds.length, r);
 await set4(p); r = await H('return g'); ok('x2 again is no record', r.mult == 2 && r.rec.bx == 2 && !/HIGHEST MULTIPLIER/.test(bans(r)), r);
 await set4(p); r = await H('return g'); ok('x3 passes it: YOUR HIGHEST MULTIPLIER: x3, once', r.mult == 3 && r.rec.bx == 3 && r.saidBx && bans(r).split('YOUR HIGHEST MULTIPLIER: x3').length == 2, r);
 await set4(p); r = await H('return g'); ok('x4 is written but not named again in this game', r.mult == 4 && r.rec.bx == 4 && !/x4/.test(bans(r).replace(/ALL 4 TARGETS: x4/g, '')), r);
 const mid = await H('return g');
 // ---- the switch ----
 await p.keyboard.press('Enter'); await p.waitForTimeout(550); await H('h.helpK(3); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the Medals page now: 12 points, the Lanterns open and on, it fits', c && c.pts == '12' && c.ln == '11' && /The Lanterns: on/.test(c.lnTxt) && c.lnLive == '1' && c.sh <= c.ch + 1 && c.okVis, c);
 for (const want of ['pb-tab0', 'pb-tab1', 'pb-tab2', 'pb-tab3', 'pb-ffly', 'pb-lant']) { await p.keyboard.press('Tab'); await p.waitForTimeout(100); } c = await card(p);
 ok('Tab reaches the open switch', c.foc == 'pb-lant' && /D9624F|217/i.test(c.ring), [c.foc, c.ring]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('Enter turns the Lanterns off, the card stays and the keyboard keeps its place; the Fireflies are untouched', c && c.ln == '10' && /The Lanterns: off/.test(c.lnTxt) && !r.lnOn && r.rec.ln === 0 && (await lsRec(p)).ln === 0 && c.foc == 'pb-lant' && r.ffOn && c.sw == '11', [c, r.rec]);
 await p.evaluate(() => document.querySelector('[data-gp=pb-lant]').click()); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('a click turns them on again', c && c.ln == '11' && r.lnOn && r.rec.ln === 1, [c && c.ln, r.rec]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // ---- the save and a reload ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await savedOf(p, app);
 ok('the saved game has the same fields as before this build', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'balls,ballsLeft,lights,mult,multT,rb,rm,rt,score,targets,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p);
 r = await H('return g'); ok('after a reload the game waits with its score; the Lanterns and the record are there, nothing is announced again', r.st == 'ready' && r.skip && r.score == mid.score && r.mult == 4 && r.mpts == 12 && r.lnOn && !r.lnNew && r.rec.ln === 1 && r.rec.bx == 4 && !r.newMds.length && !bans(r).replace('|', ''), r);
 await H('h.help(0); return 1'); await p.waitForTimeout(450); c = await card(p); ok('the card shows the top multiplier', c && /bx=x4/.test(c.recs) && c.recTops == 1 && c.recIn && c.sh <= c.ch + 1, c); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // finish the saved game so the side modes open
 await p.keyboard.press('Enter'); await p.waitForTimeout(400); await H('h.set({ballsLeft:1, kill:1}); return 1'); await p.waitForTimeout(2600); r = await H('return g');
 ok('the continued game ends', r.st == 'over' && r.mode == 'c', r); await p.waitForTimeout(600);
 // ---- End this game asks twice (the Moonlight Table by G and click, a rush by G) ----
 B = await box(p); const recA = await lsRec(p), t1 = await tixOf(p, app), sv0 = await savedOf(p, app);
 await H('h.moon(); return 1'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('a Moonlight game starts, with the Lanterns', r.st == 'play' && r.mode == 'm' && r.lnOn && !r.lnNew, r);
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(550); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g');
 ok('the first G only asks', r.st == 'play' && r.paused && !r.gaveUp && r.arm > 2 && r.arm <= 3 && r.canGive, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.waitForTimeout(3100); r = await H('return g'); ok('after 3 seconds the question is forgotten', r.arm == 0 && r.paused && r.st == 'play', r);
 await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g'); ok('G asks again', r.arm > 2 && r.paused, r);
 await H('h.helpK(1); return 1'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g');
 ok('under the open card G is not counted', r.helpOpen && r.paused && r.st == 'play' && !r.gaveUp, r); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 await H('h.set({arm:3}); return 1'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('going on with the game forgets the question', !r.paused && r.st == 'play' && r.arm == 0, r);
 await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(550); r = await H('return g'); ok('a new pause starts without a question', r.paused && r.arm == 0, r);
 await p.mouse.click(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await p.waitForTimeout(250); r = await H('return g');
 ok('the first click on End this game only asks', r.st == 'play' && r.paused && r.arm > 2 && !r.gaveUp, r);
 await p.mouse.click(B.x + (r.GB2.x + 12)*B.k, B.y + (r.GB2.y + r.GB2.h/2)*B.k); await p.waitForTimeout(1000); r = await H('return g');
 ok('a second click, on the wide red pill, ends it: not counted, nothing paid or saved', r.st == 'over' && r.gaveUp && r.mode == 'm' && r.arm == 0 && r.rec.ng == recA.ng && (await tixOf(p, app)) == t1 && (await savedOf(p, app)) == sv0, r);
 await H('h.rush(); return 1'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(550);
 await p.keyboard.press('G'); await p.waitForTimeout(200); r = await H('return g'); ok('a rush: the first G asks', r.mode == 'r' && r.paused && r.arm > 2 && !r.gaveUp, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press('G'); await p.waitForTimeout(1000); r = await H('return g'); ok('the second G ends the rush, not counted', r.st == 'over' && r.gaveUp && (r.rec.qg || 0) == (recA.qg || 0), r);
 ok('the Pine Pinball records did not move in the side modes', ['bs','bm','tg','ts','mb','g','bx'].every(k => r.rec[k] == recA[k]), [r.rec, recA]);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:devices['iPhone 12']}); const H2 = mk(q);
  await ready(q, a2); await quiet(q);
  const PH = {bs:85000, bm:2100, tg:900, ts:60, mb:25, g:30, nb:41000, qb:16000, qg:2, ng:4, ff:1, sk:'crown'}, PHS = JSON.stringify(PH);
  await q.evaluate(s => localStorage.setItem('wl-pinball-rec', s), PHS);
  await open(q, a2); await quiet(q); const B2 = await box(q); let r = await H2('return g');
  ok('phone: 18 points from old records open the Lanterns but leave them off; the file is not rewritten', B2.x >= 0 && B2.x + B2.w <= B2.iw + 1 && r.mpts == 18 && r.lnOpen && !r.lnOn && r.rec.ln === undefined && r.ffOn && (await lsRaw(q)) == PHS, {B2, r});
  for (const pg of [0, 3]) { await H2(`h.help(${pg}); return 1`); await q.waitForTimeout(450); const c = await card(q);
   ok('phone: card page ' + pg + ' fits the screen', c && c.sh <= c.ch + 1 && c.l >= -1 && c.r <= c.iw + 1 && (pg == 0 ? c.recN == 7 && c.recTops == 1 && c.recIn : c.pts == '18' && c.ln == '10' && c.lnIn && /The Lanterns: off/.test(c.lnTxt) && /It asks twice/.test(c.give) && !/G key/.test(c.give)), c);
   if (shot) await q.screenshot({path:shot.replace('.png','-p' + pg + '.png'), clip:clip(B2)});
   await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250); }
  await H2('h.help(3); return 1'); await q.waitForTimeout(450); { const bb = await q.evaluate(() => { const r = document.querySelector('[data-gp=pb-lant]').getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; }); await q.touchscreen.tap(bb.x, bb.y); } await q.waitForTimeout(350); r = await H2('return g');
  ok('phone: a tap on the switch lights the Lanterns', r.lnOn && r.rec.ln === 1 && (await lsRec(q)).ln === 1, r.rec); await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250);
  await H2('h.moon(); return 1'); await q.waitForTimeout(250); await q.touchscreen.tap(B2.x + 210*B2.k, B2.y + 300*B2.k); await q.waitForTimeout(350); await H2('h.pause(); return 1'); await q.waitForTimeout(550); r = await H2('return g');
  ok('phone: a paused Moonlight game shows the pill', r.mode == 'm' && r.paused && r.canGive && r.sawTouch && r.arm == 0, r);
  await q.touchscreen.tap(B2.x + (r.GB.x + r.GB.w/2)*B2.k, B2.y + (r.GB.y + r.GB.h/2)*B2.k); await q.waitForTimeout(300); r = await H2('return g');
  ok('phone: the first tap only asks', r.st == 'play' && r.paused && r.arm > 2 && !r.gaveUp, r);
  if (shot) await q.screenshot({path:shot.replace('.png','-p5.png'), clip:clip(B2)});
  await q.touchscreen.tap(B2.x + 210*B2.k, B2.y + 200*B2.k); await q.waitForTimeout(900); r = await H2('return g');
  ok('phone: a tap beside the pill goes on with the game and forgets the question', r.st == 'play' && !r.paused && r.arm == 0 && !r.gaveUp, r);
  await H2('h.pause(); return 1'); await q.waitForTimeout(550); r = await H2('return g');
  await q.touchscreen.tap(B2.x + (r.GB.x + r.GB.w/2)*B2.k, B2.y + (r.GB.y + r.GB.h/2)*B2.k); await q.waitForTimeout(300); await q.touchscreen.tap(B2.x + (r.GB2.x + r.GB2.w - 12)*B2.k, B2.y + (r.GB2.y + r.GB2.h/2)*B2.k); await q.waitForTimeout(1000); r = await H2('return g');
  ok('phone: two taps end it, not counted', r.st == 'over' && r.gaveUp && r.rec.ng == 4, r);
  // records that cannot be read
  await q.evaluate(a2+'.closeAll()'); await q.waitForTimeout(600); await q.evaluate(() => localStorage.setItem('wl-pinball-rec', '[1,2'));
  await open(q, a2); await quiet(q); r = await H2('return g');
  ok('phone: records that cannot be read give no Lanterns', r.recBad && r.mpts == 0 && !r.lnOpen && !r.lnOn, r);
  await H2('h.help(3); return 1'); await q.waitForTimeout(450); const c = await card(q);
  ok('phone: the Medals page still fits; the file is left alone', c && /could not be read/.test(c.bad) && c.ln == '00' && c.sh <= c.ch + 1 && (await lsRaw(q)) == '[1,2', c);
  await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250);
  ok('no page errors on the phone', !e2.filter(e => !/Failed to load resource/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL PASS (' + n + ')'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST CRASHED', e); process.exit(1); });
