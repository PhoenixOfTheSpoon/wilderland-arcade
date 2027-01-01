// Games Polish, lap 6: Pinecone Rally (50b). The Hay Bales for 12 medal points (a switch on the Medals page, a look only, they wobble when brushed), End this trial asks twice.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.racing, g = Object.assign(h.gp(), h.g2()); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('racing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=rc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/520}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rc-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=rc-ok]').getBoundingClientRect(), tabs = [...c.querySelectorAll('[data-tab]')], rows = [...c.querySelectorAll('[data-md]')], fl = c.querySelector('[data-gp=rc-flag]'), bl = c.querySelector('[data-gp=rc-bale]'), mp = c.querySelector('[data-gp=rc-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), tabs:tabs.map(e => e.textContent).join('|'), tabTops:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length,
     rows:rows.map(e => e.dataset.md + e.dataset.m).join(), vals:rows.map(e => e.dataset.v).join(), chips:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('')).join(), cut:rows.filter(e => e.scrollWidth > e.clientWidth + 1).length, rowH:rows.map(e => Math.round(e.getBoundingClientRect().height)).join(),
     pts:mp ? mp.dataset.pts : null, flag:fl ? fl.dataset.open + fl.dataset.on + (fl.dataset.live ? 'L' : '-') : null, bale:bl ? bl.dataset.open + bl.dataset.on + (bl.dataset.live ? 'L' : '-') : null, bpic:!!c.querySelector('[data-gp=rc-bpic]'), bad:!!c.querySelector('[data-gp=rc-mbad]'), give:!!c.querySelector('[data-gp=rc-give]'), pic:!!c.querySelector('[data-gp=rc-fpic]'),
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
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; return {v:W.v, all:W.items.map(i => i[1] + ' ' + i[2]).join(' || ')}; });
 const mine = (wn.all.match(/[^|]*Pinecone Rally: the Hay Bales[^|]*/) || [''])[0];
 ok("What's New has an item for the Hay Bales, plain characters", mine.length > 40 && /asks once more/.test(mine) && !/[^\x00-\x7F]/.test(mine), wn.v);
 // an old record from before lap 6: 11 medal points, the flags on, no `hb`
 const old = {r:30, w:10, sb:2, sn:0, bs:5000, bt:2500, bl:300, lp:99, tg:3, tt:1650, tl:520, tm:3, sk:'crown', fl:1};
 await p.evaluate(o => localStorage.setItem('wl-rally-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record loads unchanged and is not rewritten: 11 medal points, the bales shut', r.md == '211133' && r.mpts == 11 && r.BL_NEED == 12 && !r.blOpen && !r.blOn && r.flOn && r.skin == 'crown' && JSON.stringify(await lsRec(p)) == JSON.stringify(old), {md:r.md, p:r.mpts, rec:await lsRec(p)});
 const geo = await p.evaluate(() => { const h = window.Arcade._dbg.racing, T = h().TR, g = h.g2(), q = h.gp(); return g.BALES.map(e => { let d = 1e9; T.forEach(t => { d = Math.min(d, Math.hypot(t.x - e.x, t.y - e.y)); }); return {d:Math.round(d), x:Math.round(e.x), y:Math.round(e.y), road:q.TW/2}; }); });
 ok('the bales: at least eight, all on the board and all off the road and its kerb', geo.length >= 8 && geo.every(e => e.d >= e.road + 18 && e.x > 18 && e.x < 502 && e.y > 64 && e.y < 502), geo);
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Medals page with two switches still fits', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.cut == 0 && !c.emoji && c.pts == '11' && c.bpic && c.pic, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 ok('the shut switch says what it needs and is not a Tab stop', c && c.flag == '11L' && c.bale == '00-' && /Hay Bales: at 12 medal points/.test(c.txt) && /You have 11 of 12 points/.test(c.txt) && /It asks twice\./.test(c.txt) && c.live == 'tab-0,tab-1,tab-2,rc-flag,rc-ok', c && {f:c.flag, b:c.bale, live:c.live});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-gp=rc-bale]'); await p.waitForTimeout(150); r = await H('return g');
 ok('a click on the shut switch does nothing', !r.blOn && r.rec.hb === undefined && JSON.stringify(await lsRec(p)) == JSON.stringify(old));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- a race: the hundredth lap is silver Lap Counter, the twelfth point, and the Hay Bales come ----
 const t0 = await tix(p);
 await startT(p, H); await H('h.set({park:1}); return 1'); await gates(p, H, 8); await p.waitForTimeout(200); r = await H('return g');
 ok('the twelfth point in play: SILVER MEDAL: LAP COUNTER and NEW: THE HAY BALES', r.me.lap == 1 && r.rec.lp == 100 && r.mpts == 12 && r.blOn && r.blNew && r.rec.hb == 1 && [r.ban].concat(r.banQ).includes('SILVER MEDAL: LAP COUNTER') && [r.ban].concat(r.banQ).includes('NEW: THE HAY BALES'), {lp:r.rec.lp, ban:r.ban, q:r.banQ, pts:r.mpts, hb:r.rec.hb});
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // a brush: the bale wobbles, the car is not put back, stopped or pushed
 r = await H('const e = g.BALES.slice().sort((a, b) => Math.abs(a.x - 260) + Math.abs(a.y - 260) - Math.abs(b.x - 260) - Math.abs(b.y - 260))[0], T = h().TR; let bi = 0, bd = 1e9; T.forEach((t, i) => { const d = Math.hypot(t.x - e.x, t.y - e.y); if (d < bd) { bd = d; bi = i; } }); h.set({me:{x:e.x - 6, y:e.y, sp:70, off:0, near:bi}}); return g'); await p.waitForTimeout(150); r = await H('return g');
 ok('a car that brushes a bale makes it wobble, and nothing else happens to the car', r.nKick >= 1 && r.BALES.some(e => e.k > 0) && r.me.inv == 0 && r.me.lap == 1 && r.me.sp > 0 && r.st == 'play', {k:r.nKick, me:r.me});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(600); r = await H('return g'); ok('the wobble ends by itself', r.BALES.every(e => e.k == 0 || r.nKick > 1), r.BALES.map(e => e.k));
 await gates(p, H, 23); await H('h.set({raceT:25}); return 1'); await gates(p, H, 1, 120); await p.waitForTimeout(1700); r = await H('return g');
 ok('the won race is scored, paid and counted as before', r.st == 'over' && r.end.place == 1 && r.end.fin && r.rec.w == 11 && r.rec.r == 31 && r.rec.lp == 103 && r.end.sc > 100 && (await tix(p)) >= t0, {rec:r.rec, end:r.end});
 ok('the end screen line names the medal and the Hay Bales', r.newsLine == 'New: Silver medal: Lap Counter, and the Hay Bales' && r.lookNews == 'the Hay Bales', {l:r.newsLine, m:r.newMds});
 ok('the record file gained only `hb`', Object.keys(await lsRec(p)).sort().join() == Object.keys(old).concat(['hb']).sort().join() && (await lsRec(p)).hb == 1, Object.keys(await lsRec(p)));
 await p.waitForTimeout(900); await quiet(p); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // ---- the switch ----
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="2"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Medals page now: 12 points, the Hay Bales switch open, on and a Tab stop, and it fits', c && c.pts == '12' && c.bale == '11L' && c.flag == '11L' && c.live == 'tab-0,tab-1,tab-2,rc-flag,rc-bale,rc-ok' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && /Hay Bales: on/.test(c.txt), c && {pts:c.pts, b:c.bale, live:c.live, sh:c.sh, ch:c.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); await p.waitForTimeout(80); ok('five Tabs reach the switch', (await H('return g.foc')) == 'rc-bale', await H('return g.foc'));
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('Enter turns the bales off, the card stays and the keyboard stays on the switch', !r.blOn && r.rec.hb === 0 && c && c.bale == '10L' && r.foc == 'rc-bale' && (await lsRec(p)).hb === 0 && r.flOn, {on:r.blOn, b:c && c.bale, foc:r.foc});
 await p.click('[data-gp=rc-bale]'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click turns them on again', r.blOn && r.rec.hb == 1 && (await hasCard(p)));
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- End this trial asks twice ----
 const t1 = await tix(p), sc1 = await p.evaluate(app+'.state.score');
 ok('the Time Trial screen opens, the bales stand there too', await H('return h.swap(true) === true') && (await H('return g.trial && g.blOn')));
 const rec1 = await lsRec(p);
 await startT(p, H); await gates(p, H, 3); await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g');
 ok('a paused Time Trial: not asked yet', r.paused && r.canGive && r.arm == 0);
 await p.keyboard.press('g'); await p.waitForTimeout(120); r = await H('return g');
 ok('the first G only asks', r.st == 'play' && r.paused && !r.gaveUp && r.arm > 2.5 && r.arm <= 3 && r.GB2.w == 208, {st:r.st, arm:r.arm});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.waitForTimeout(3100); r = await H('return g');
 ok('after 3 s the question is forgotten', r.arm == 0 && r.st == 'play' && r.paused && !r.gaveUp, {arm:r.arm});
 await p.keyboard.press('g'); await p.waitForTimeout(100); await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
 ok('G under the open card is not counted', r.st == 'play' && r.paused && !r.gaveUp && r.arm > 0); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('the second G ends the trial: nothing is counted', r.st == 'over' && r.gaveUp && r.arm == 0 && r.rec.tg == 3 && r.rec.tt == 1650 && r.end.why == 'You ended this trial. It is not counted.', {st:r.st, rec:r.rec});
 await p.waitForTimeout(900);
 ok('nothing paid, nothing saved, the arcade score untouched', (await tix(p)) == t1 && (await p.evaluate(app+'.state.score')) == sc1 && (await H('return h.snapNow()')) === null && JSON.stringify(await lsRec(p)) == JSON.stringify(rec1), {rec:await lsRec(p)});
 // going on forgets the question; a new pause starts clean
 await startT(p, H); await gates(p, H, 2); await p.keyboard.press('Enter'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(100);
 ok('asked', (await H('return g.arm')) > 0);
 await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g');
 ok('going on with the trial forgets the question', r.st == 'play' && !r.paused && r.arm == 0 && !r.gaveUp);
 await H('h.set({countdown:.02}); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(450);
 await at(p, B, 260, 459); await p.waitForTimeout(150); r = await H('return g');
 ok('the first click on the pill only asks', r.st == 'play' && r.paused && !r.gaveUp && r.arm > 0);
 await at(p, B, 170, 459); await p.waitForTimeout(150); r = await H('return g');
 ok('a second click, on the wide red pill, ends it', r.st == 'over' && r.gaveUp && r.rec.tg == 3);
 await p.waitForTimeout(900);
 await startT(p, H); await gates(p, H, 2); await p.keyboard.press('Enter'); await p.waitForTimeout(450); await at(p, B, 170, 459); await p.waitForTimeout(150); r = await H('return g');
 ok('the same spot beside the pill, when nothing was asked, just goes on', r.st == 'play' && !r.paused && !r.gaveUp);
 // a trial driven to the end still counts
 await H('h.set({countdown:.02}); return 1'); await p.waitForTimeout(150);
 await H('h.set({raceT:30, lapT0:30}); return 1'); for (let k = 0; k < 3; k++) { await gates(p, H, k ? 7 : 5); await H('h.set({lapT0:g.raceT - 9}); return 1'); await gates(p, H, 1, 100); } await p.waitForTimeout(1700); r = await H('return g');
 ok('a trial driven to the end is counted as before', r.st == 'over' && !r.gaveUp && r.end.fin && r.rec.tg == 4 && r.rec.tt == 1650 && r.rec.tl == 520, {st:r.st, rec:r.rec, me:r.me});
 await p.waitForTimeout(900); ok('back to the race', await H('return h.swap(false) === true') && !(await H('return g.trial')));
 // ---- the saved race keeps its nine fields; a reload ----
 await startT(p, H); await H('h.set({park:1}); return 1'); await gates(p, H, 10); r = await H('return g'); const mid = r;
 ok('a running race is offered to the save with the same nine fields', r.st == 'play' && await H("const s = h.snapNow(); return !!s && Object.keys(s).sort().join() == 'cars,countdown,endT,finishIdx,lt0,ox,raceT,rbl,v'"), await H('return Object.keys(h.snapNow() || {})'));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload: the saved race, the medals, the flags and the bales are all there', r.st == 'ready' && r.skip && r.me.lap == 1 && r.me.cp == mid.me.cp && r.mpts == 12 && r.flOn && r.blOn && !r.blNew && r.rec.hb == 1 && r.rec.w == 11, {st:r.st, skip:r.skip, on:r.blOn, rec:r.rec});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('the saved race goes on', r.st == 'play' && r.me.lap == 1 && r.n == 4, r.st);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await b.close();
 // ---- an emulated phone: 18 points from old records; an unreadable record ----
 const Z = await L.start({ctx:{...devices['iPhone 12']}}); const z = Z.p, HZ = mk(z);
 const big = {r:30, w:20, sb:6, bt:1800, lp:500, tg:3, tt:1650, tl:520, tm:3, sk:'crown', fl:1};
 await z.evaluate(o => localStorage.setItem('wl-rally-rec', JSON.stringify(o)), big);
 await quiet(z); await open(z, Z.app); await quiet(z); r = await HZ('return g');
 ok('phone: 18 points from old records open the bales but leave them off, nothing is announced or written', r.mpts == 18 && r.blOpen && !r.blOn && r.flOn && r.banQ.length == 0 && JSON.stringify(await lsRec(z)) == JSON.stringify(big), {on:r.blOn});
 await HZ('h.help(2); return 1'); await z.waitForTimeout(250); c = await card(z);
 ok('phone: the Medals page fits, the switch open and off', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.bale == '10L' && c.flag == '11L' && c.pts == '18' && c.cut == 0 && /Hay Bales: off/.test(c.txt), c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, b:c.bale});
 if (shot) await z.screenshot({path:shot.replace('.png','-7.png')});
 await z.tap('[data-gp=rc-bale]'); await z.waitForTimeout(250); r = await HZ('return g');
 ok('phone: a tap puts the bales on', r.blOn && r.rec.hb == 1 && (await lsRec(z)).hb == 1);
 await z.evaluate(() => document.querySelector('[data-gp=rc-card] [data-gp=rc-ok]').click()); await z.waitForTimeout(200);
 ok('phone: the Time Trial opens', await HZ('return h.swap(true) === true'));
 let BZ = await box(z); await z.touchscreen.tap(BZ.x + 260*BZ.k, BZ.y + 200*BZ.k); await z.waitForTimeout(300); await HZ('h.set({countdown:.02}); return 1'); await z.waitForTimeout(200); await gates(z, HZ, 2);
 await HZ('h.blur(); return 1'); await z.waitForTimeout(450);
 await z.touchscreen.tap(BZ.x + 260*BZ.k, BZ.y + 459*BZ.k); await z.waitForTimeout(250); r = await HZ('return g');
 ok('phone: the first tap on End this trial only asks', r.st == 'play' && r.paused && !r.gaveUp && r.arm > 0, {st:r.st, arm:r.arm});
 if (shot) await z.screenshot({path:shot.replace('.png','-8.png')});
 await z.touchscreen.tap(BZ.x + 260*BZ.k, BZ.y + 459*BZ.k); await z.waitForTimeout(250); r = await HZ('return g');
 ok('phone: the second tap ends it, not counted', r.st == 'over' && r.gaveUp && r.rec.tg == 3, {st:r.st, tg:r.rec.tg});
 ok('no page errors on the phone', !Z.errs.filter(e => !/Failed to load resource/.test(e)).length, Z.errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await z.evaluate(Z.app+'.closeAll()'); await z.waitForTimeout(400); await z.evaluate(() => localStorage.setItem('wl-rally-rec', '[1,2'));
 await open(z, Z.app); await quiet(z); r = await HZ('return g');
 ok('records that cannot be read: no medals, no bales, the file is left alone', r.recBad && r.mpts == 0 && !r.blOn && !r.blOpen && (await z.evaluate(() => localStorage.getItem('wl-rally-rec'))) == '[1,2');
 await Z.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL ' + n + ' PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
