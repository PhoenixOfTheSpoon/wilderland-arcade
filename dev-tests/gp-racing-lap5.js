// Games Polish, lap 5: Pinecone Rally (47m). Six medals read from the records players already have, a Medals page, the Race Day Flags for 6 medal points, End this trial on the pause screen of a Time Trial, five banners can wait.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.racing, g = Object.assign(h.gp(), h.g2()); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('racing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=rc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/520}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rc-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=rc-ok]').getBoundingClientRect(), tabs = [...c.querySelectorAll('[data-tab]')], rows = [...c.querySelectorAll('[data-md]')], fl = c.querySelector('[data-gp=rc-flag]'), mp = c.querySelector('[data-gp=rc-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:tabs.map(e => e.textContent).join('|'), tabTops:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length,
     rows:rows.map(e => e.dataset.md + e.dataset.m).join(), vals:rows.map(e => e.dataset.v).join(), chips:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('')).join(), cut:rows.filter(e => e.scrollWidth > e.clientWidth + 1).length, rowH:rows.map(e => Math.round(e.getBoundingClientRect().height)).join(),
     pts:mp ? mp.dataset.pts : null, flag:fl ? fl.dataset.open + fl.dataset.on + (fl.dataset.live ? 'L' : '-') : null, bad:!!c.querySelector('[data-gp=rc-mbad]'), give:!!c.querySelector('[data-gp=rc-give]'), pic:!!c.querySelector('[data-gp=rc-fpic]'),
     live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : 'tab-' + e.dataset.tab)).join()}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov,.wla-pop').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=rc-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-rally-rec') || '{}'));
 const tix = q => q.evaluate(`${app}.P.tickets`);
 const gates = async (q, HH, k, ms) => { for (let i = 0; i < k; i++) { await HH('h.set({gate:1}); return 1'); await q.waitForTimeout(ms || 70); } };
 const startT = async (q, HH) => { await q.keyboard.press(' '); await q.waitForTimeout(250); await HH('h.set({countdown:.02}); return 1'); await q.waitForTimeout(200); };
 const at = async (q, B, x, y) => { await q.mouse.click(B.x + x*B.k, B.y + y*B.k); };
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("// PINECONE RALLY - top-down"), src.indexOf('// BUBBLE POP'));
 ok('no emoji or symbol characters in the Pinecone Rally code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, t:W.items[0][1], x:W.items[0][2], all:W.items.map(i => i[1] + ' ' + i[2]).join(' || ')}; });
 ok("What's New has an item for the Pinecone Rally medals, plain characters", /Pinecone Rally/.test(wn.all) && /Race Day Flags/.test(wn.all) && !/[^\x00-\x7F]/.test((wn.all.match(/[^|]*Race Day Flags[^|]*/) || [''])[0]), wn.t);
 // an old record from before lap 5: 5 medal points (Race Winner bronze, Time Trial silver, Trial Lap silver)
 const old = {r:5, w:4, tg:1, tt:1900, tl:610, tm:2, bt:3400, bl:800, lp:19, bs:5100, sb:1, sn:0, sk:'stripe'};
 await p.evaluate(o => localStorage.setItem('wl-rally-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged and is not rewritten: 5 medal points, the flags shut', r.md == '100022' && r.mpts == 5 && r.pts0 == 5 && !r.flOpen && !r.flOn && r.skin == 'stripe' && JSON.stringify(await lsRec(p)) == JSON.stringify(old), {md:r.md, p:r.mpts, rec:await lsRec(p)});
 ok('the limits: 1/5/15 wins, 2/3/5 in a row, 30/23/19 s, 20/100/400 laps, and the two old medals keep theirs', r.MDS.map(e => e.k + ':' + e.L.join('/')).join(' ') == 'w:1/5/15 sb:2/3/5 bt:30/23/19 lp:20/100/400 tt:25/20/17 tl:7.5/6.3/5.4' && r.FL_NEED == 6, r.MDS);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('the card has three tabs on one line and the first page still fits', c && c.tabs == 'Pinecone Rally|Time Trial|Medals' && c.tabTops == 1 && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.live == 'tab-0,tab-1,tab-2,sk-red,sk-stripe,sk-buggy,rc-ok', c && {t:c.tabs, tt:c.tabTops, sh:c.sh, ch:c.ch, live:c.live});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Time Trial page still fits', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c && {sh:c.sh, ch:c.ch});
 await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('the Medals page: six rows with their medal, three limits each, the points, and it fits', c && r.helpTab == 2 && c.rows == 'w1,sb0,bt0,lp0,tt2,tl2' && c.vals == '4,1,3400,19,1900,610' && c.chips == '100,000,000,000,110,110' && c.pts == '5' && c.cut == 0 && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji && c.give && c.pic && !c.bad && /Medal points: 5 of 18/.test(c.txt) && /Race Winner: bronze/.test(c.txt) && /Fastest race: 34\.0 s/.test(c.txt), c && {rows:c.rows, v:c.vals, ch:c.chips, pts:c.pts, sh:c.sh, chh:c.ch, sw:c.sw, cw:c.cw, cut:c.cut});
 ok('the shut switch says what it needs and is not a Tab stop', c && c.flag == '00-' && /Race Day Flags: at 6 medal points/.test(c.txt) && /You have 5 of 6 points/.test(c.txt) && c.live == 'tab-0,tab-1,tab-2,rc-ok', c && {f:c.flag, live:c.live});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=rc-flag]'); await p.waitForTimeout(150); r = await H('return g');
 ok('a click on the shut switch does nothing', !r.flOn && r.rec.fl === undefined && JSON.stringify(await lsRec(p)) == JSON.stringify(old));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- a race: Lap Counter bronze after the first lap, Race Winner silver and Quick Race bronze at the end, and the sixth point brings the flags ----
 const t0 = await tix(p);
 await startT(p, H); await H('h.set({park:1}); return 1'); await gates(p, H, 8); await p.waitForTimeout(200); r = await H('return g');
 ok('the first lap brings laps driven to 20: BRONZE MEDAL: LAP COUNTER', r.me.lap == 1 && r.rec.lp == 20 && [r.ban].concat(r.banQ).includes('BRONZE MEDAL: LAP COUNTER') && r.newMds.join() == 'Bronze medal: Lap Counter', {lp:r.rec.lp, ban:r.ban, q:r.banQ, m:r.newMds, pts:r.mpts, fl:r.rec.fl});
 ok('that was the sixth point: the Race Day Flags go on at once', r.mpts == 6 && r.flOn && r.flNew && r.rec.fl == 1 && [r.ban].concat(r.banQ).includes('NEW: THE RACE DAY FLAGS'), {pts:r.mpts, on:r.flOn, q:r.banQ});
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 const f0 = (await H('return g.flT')); await p.waitForTimeout(300); const f1 = (await H('return g.flT'));
 ok('the flags flutter while the race runs', f1 > f0, {f0, f1});
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); const f2 = r.flT; await p.waitForTimeout(250);
 ok('a paused race: the flags stand still, and there is no End this trial (a paused race is the saved race)', (await H('return g.paused')) && !r.canGive && (await H('return g.flT')) == f2, {cg:r.canGive});
 await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('G does nothing in a paused race', r.st == 'play' && r.paused && !r.gaveUp);
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({countdown:.02}); return 1'); await p.waitForTimeout(150);
 await gates(p, H, 23); await H('h.set({raceT:25}); return 1'); await gates(p, H, 1, 120); await p.waitForTimeout(1700); r = await H('return g');
 ok('the won race is scored, paid and counted as before', r.st == 'over' && r.end.place == 1 && r.end.fin && r.rec.w == 5 && r.rec.r == 6 && r.rec.lp == 23 && r.end.sc > 100 && (await tix(p)) >= t0, {rec:r.rec, end:r.end});
 ok('the end brings SILVER Race Winner and BRONZE Quick Race', r.md == '201122' && r.mpts == 8 && r.newMds.join() == 'Bronze medal: Lap Counter,Silver medal: Race Winner,Bronze medal: Quick Race' && r.newsLine == 'New: 3 medals, and the Race Day Flags', {md:r.md, m:r.newMds, l:r.newsLine, bt:r.rec.bt});
 ok('the record file gained only `fl`', Object.keys(await lsRec(p)).sort().join() == Object.keys(old).concat(['fl']).sort().join() && (await lsRec(p)).fl == 1, Object.keys(await lsRec(p)));
 await p.waitForTimeout(900); await quiet(p); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // a second win in a row: Winning Row bronze, alone on the line
 await startT(p, H); await H('h.set({park:1}); return 1'); r = await H('return g');
 ok('a new race forgets the old news', r.newMds.length == 0 && !r.flNew && r.newsLine == '' && r.flOn);
 await gates(p, H, 31); await H('h.set({raceT:26}); return 1'); await gates(p, H, 1, 120); await p.waitForTimeout(1700); r = await H('return g');
 ok('two wins in a row: BRONZE MEDAL: WINNING ROW, named alone on the end screen', r.st == 'over' && r.rec.w == 6 && r.rec.sb == 2 && r.md == '211122' && r.newsLine == 'New: Bronze medal: Winning Row' && r.rec.bt >= 2500 && r.rec.bt < 2700, {md:r.md, l:r.newsLine, rec:r.rec});
 await p.waitForTimeout(900);
 // ---- the switch ----
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Medals page now: 9 points, the switch is open and on, and a Tab stop', c && c.pts == '9' && c.flag == '11L' && c.rows == 'w2,sb1,bt1,lp1,tt2,tl2' && c.live == 'tab-0,tab-1,tab-2,rc-flag,rc-ok' && c.sh <= c.ch + 1 && /Race Day Flags: on/.test(c.txt), c && {pts:c.pts, f:c.flag, rows:c.rows, live:c.live, sh:c.sh, ch:c.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); await p.waitForTimeout(80); ok('four Tabs reach the switch', (await H('return g.foc')) == 'rc-flag', await H('return g.foc'));
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('Enter turns the flags off, the card stays and the keyboard stays on the switch', !r.flOn && r.rec.fl === 0 && c && c.flag == '10L' && r.foc == 'rc-flag' && (await lsRec(p)).fl === 0, {on:r.flOn, f:c && c.flag, foc:r.foc});
 await p.click('[data-gp=rc-flag]'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click turns them on again', r.flOn && r.rec.fl == 1 && (await hasCard(p)));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- End this trial ----
 const t1 = await tix(p), sc1 = await p.evaluate(app+'.state.score');
 ok('the Time Trial screen opens', await H('return h.swap(true) === true') && (await H('return g.trial')));
 const rec1 = await lsRec(p);
 await startT(p, H); await gates(p, H, 3); await p.keyboard.press('Enter'); await p.waitForTimeout(80); r = await H('return g');
 ok('a paused Time Trial can be ended', r.paused && r.canGive && r.trial);
 await p.keyboard.press('g'); await p.waitForTimeout(60); r = await H('return g');
 ok('G is refused in the first moment of the pause', r.st == 'play' && r.paused && !r.gaveUp);
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
 ok('G does nothing under the open card', r.st == 'play' && r.paused && !r.gaveUp); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press('g'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');   /* 50b: it asks twice */
 ok('G ends the trial: nothing is counted', r.st == 'over' && r.gaveUp && !r.paused && r.rec.tg == 1 && r.rec.tt == 1900 && !r.end.fin && r.end.why == 'You ended this trial. It is not counted.', {st:r.st, rec:r.rec, end:r.end});
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('the 0.7 s wait still holds on the TRIAL ENDED screen', (await H('return g.st')) == 'over');
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('nothing paid, nothing saved, the arcade score untouched', (await tix(p)) == t1 && (await p.evaluate(app+'.state.score')) == sc1 && (await H('return h.snapNow()')) === null && JSON.stringify(await lsRec(p)) == JSON.stringify(rec1), {rec:await lsRec(p)});
 // by click on the pill; a click elsewhere goes on
 await startT(p, H); r = await H('return g'); ok('a new trial starts clean', r.st == 'play' && !r.gaveUp && r.trial);
 await gates(p, H, 2); await p.keyboard.press('Enter'); await p.waitForTimeout(450); await at(p, B, 260, 200); await p.waitForTimeout(150); r = await H('return g');
 ok('a click elsewhere on the pause screen goes on with the trial', r.st == 'play' && !r.paused && !r.gaveUp);
 await H('h.set({countdown:.02}); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(60); await at(p, B, 260, 459); await p.waitForTimeout(100); r = await H('return g');
 ok('a click on the pill in the first moment neither ends nor goes on', r.st == 'play' && r.paused && !r.gaveUp);
 await p.waitForTimeout(400); await at(p, B, 260, 459); await p.waitForTimeout(150); await at(p, B, 260, 459); await p.waitForTimeout(150); r = await H('return g');   /* 50b: it asks twice */
 ok('a click on End this trial ends it', r.st == 'over' && r.gaveUp && r.rec.tg == 1);
 await p.waitForTimeout(900);
 // a trial driven to the end still counts
 await startT(p, H); await H('h.set({raceT:30, lapT0:30}); return 1'); for (let k = 0; k < 3; k++) { await gates(p, H, 7); await H('h.set({lapT0:g.raceT - 9}); return 1'); await gates(p, H, 1, 100); } await p.waitForTimeout(1700); r = await H('return g');
 ok('a trial driven to the end is counted as before', r.st == 'over' && !r.gaveUp && r.end.fin && r.rec.tg == 2 && r.rec.tt == 1900 && r.rec.tl == 610, {st:r.st, rec:r.rec});
 await p.waitForTimeout(900); ok('back to the race', await H('return h.swap(false) === true') && !(await H('return g.trial')));
 // ---- the saved race keeps its nine fields; a reload ----
 await startT(p, H); await H('h.set({park:1}); return 1'); await gates(p, H, 10); r = await H('return g'); const mid = r;
 ok('a running race is offered to the save with the same nine fields', r.st == 'play' && await H("const s = h.snapNow(); return !!s && Object.keys(s).sort().join() == 'cars,countdown,endT,finishIdx,lt0,ox,raceT,rbl,v'"), await H('return Object.keys(h.snapNow() || {})'));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload: the saved race, the medals and the flags are all there', r.st == 'ready' && r.skip && r.me.lap == 1 && r.me.cp == mid.me.cp && r.md == '211122' && r.flOn && r.rec.fl == 1 && r.rec.w == 6, {st:r.st, skip:r.skip, md:r.md, on:r.flOn, rec:r.rec});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('the saved race goes on', r.st == 'play' && r.me.lap == 1 && r.n == 4, r.st);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await b.close();
 // ---- an emulated phone: 18 points from old records; an unreadable record ----
 const Z = await L.start({ctx:{...devices['iPhone 12']}}); const z = Z.p, HZ = mk(z);
 const big = {r:30, w:20, sb:6, bt:1800, lp:500, tg:3, tt:1650, tl:520, tm:3, sk:'crown'};
 await z.evaluate(o => localStorage.setItem('wl-rally-rec', JSON.stringify(o)), big);
 await quiet(z); await open(z, Z.app); await quiet(z); r = await HZ('return g');
 ok('phone: 18 points from old records open the flags but leave them off, nothing is announced or written', r.md == '333333' && r.mpts == 18 && r.flOpen && !r.flOn && r.banQ.length == 0 && JSON.stringify(await lsRec(z)) == JSON.stringify(big), {md:r.md, on:r.flOn});
 await HZ('h.help(2); return 1'); await z.waitForTimeout(250); c = await card(z);
 ok('phone: the Medals page fits, six gold rows, the switch open and off', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.rows == 'w3,sb3,bt3,lp3,tt3,tl3' && c.flag == '10L' && c.pts == '18' && c.cut == 0 && !/\(or G there\)/.test(c.txt), c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, rows:c.rows, f:c.flag});
 if (shot) await z.screenshot({path:shot.replace('.png','-8.png')});
 await z.tap('[data-gp=rc-flag]'); await z.waitForTimeout(250); r = await HZ('return g');
 ok('phone: a tap puts the flags on', r.flOn && r.rec.fl == 1);
 await z.evaluate(() => document.querySelector('[data-gp=rc-card] [data-gp=rc-ok]').click()); await z.waitForTimeout(200);
 ok('phone: the Time Trial opens', await HZ('return h.swap(true) === true'));
 let BZ = await box(z); await z.touchscreen.tap(BZ.x + 260*BZ.k, BZ.y + 200*BZ.k); await z.waitForTimeout(300); await HZ('h.set({countdown:.02}); return 1'); await z.waitForTimeout(200); await gates(z, HZ, 2);
 await HZ('h.blur(); return 1'); await z.waitForTimeout(450); r = await HZ('return g');
 ok('phone: leaving the window pauses the trial and it can be ended', r.paused && r.canGive);
 if (shot) await z.screenshot({path:shot.replace('.png','-9.png')});
 await z.touchscreen.tap(BZ.x + 260*BZ.k, BZ.y + 459*BZ.k); await z.waitForTimeout(250); await z.touchscreen.tap(BZ.x + 260*BZ.k, BZ.y + 459*BZ.k); await z.waitForTimeout(250); r = await HZ('return g');   /* 50b: it asks twice */
 ok('phone: a tap on End this trial ends it, not counted', r.st == 'over' && r.gaveUp && r.rec.tg == 3, {st:r.st, tg:r.rec.tg});
 ok('no page errors on the phone', !Z.errs.filter(e => !/Failed to load resource/.test(e)).length, Z.errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await z.evaluate(Z.app+'.closeAll()'); await z.waitForTimeout(400); await z.evaluate(() => localStorage.setItem('wl-rally-rec', '[1,2'));
 await open(z, Z.app); await quiet(z); r = await HZ('return g');
 ok('records that cannot be read: no medals, no flags, the file is left alone', r.recBad && r.md == '000000' && r.mpts == 0 && !r.flOn && (await z.evaluate(() => localStorage.getItem('wl-rally-rec'))) == '[1,2');
 await HZ('h.help(2); return 1'); await z.waitForTimeout(250); c = await card(z);
 ok('the Medals page says so and still fits', c && c.bad && c.rows == 'w0,sb0,bt0,lp0,tt0,tl0' && c.sh <= c.ch + 1, c && {bad:c.bad, rows:c.rows, sh:c.sh, ch:c.ch});
 await Z.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL ' + n + ' PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
