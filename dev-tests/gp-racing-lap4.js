// Games Polish, lap 4: Pinecone Rally (45q). Lap medals read from the best trial lap, the Crown car for both golds, ghost splits at every gate, the rivals' own car looks.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.racing, g = Object.assign(h.gp(), h.g2()); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('racing')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=rc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/520}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=rc-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=rc-ok]').getBoundingClientRect(), sk = [...c.querySelectorAll('[data-sk]')], mr = c.querySelector('[data-gp=rc-lmed]'); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), sks:sk.map(e => e.dataset.sk + e.dataset.open).join(), tops:[...new Set(sk.map(e => Math.round(e.getBoundingClientRect().top)))].length, cut:sk.filter(e => e.lastChild.scrollWidth > e.lastChild.clientWidth + 1).map(e => e.dataset.sk).join(), lmed:[...c.querySelectorAll('[data-lmed]')].map(e => e.dataset.lmed).join(), med:[...c.querySelectorAll('[data-med]')].map(e => e.dataset.med).join(), lTops:mr ? [...new Set([...mr.children].map(e => Math.round(e.getBoundingClientRect().top)))].length : 0, live:[...c.querySelectorAll('[data-live]')].map(e => e.dataset.gp || (e.dataset.sk ? 'sk-' + e.dataset.sk : 'tab-' + e.dataset.tab)).join()}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=rc-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-rally-rec') || '{}'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['racing'])`);
 const tix = q => q.evaluate(`${app}.P.tickets`);
 const gates = async (q, HH, k, ms) => { for (let i = 0; i < k; i++) { await HH('h.set({gate:1}); return 1'); await q.waitForTimeout(ms || 70); } };
 const startT = async (q, HH) => { await q.keyboard.press(' '); await q.waitForTimeout(250); await HH('h.set({countdown:.02}); return 1'); await q.waitForTimeout(200); };
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("// PINECONE RALLY - top-down"), src.indexOf('// BUBBLE POP'));
 ok('no emoji or symbol characters in the Pinecone Rally code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const wn = await p.evaluate(() => { const W = window.WLQ.WN; const it = W.items.find(i => /lap medal/i.test(i[1] + i[2])) || ['', '', '']; return {v:W.v, t:it[1], x:it[2], b:window.WL_BUILD}; });   /* 47m: the item is looked up, it is no longer the newest */
 ok("What's New: an item for the lap medals, plain characters", /lap medal/i.test(wn.t + wn.x) && /Crown/.test(wn.x) && !/[^\x00-\x7F]/.test(wn.t + wn.x), wn);
 // an old record from before lap 4: a silver trial (19.00 s) and a best trial lap of 6.10 s. A ghost that sits on each gate for one sample (so its split at gate k is k tenths).
 const old = {r:5, w:2, tg:1, tt:1900, tl:610, tm:2, bt:3400, bl:800, lp:20, bs:5100, sb:2, sn:0, sk:'stripe'};
 await p.evaluate(o => localStorage.setItem('wl-rally-rec', JSON.stringify(o)), old);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g');
 ok('an old record loads unchanged: the old best lap already counts as a silver lap medal, no Crown yet', r.lapMed == 2 && r.medal == 2 && !r.crown && r.looks == 'red1,stripe1,buggy0,gold0,pond0,check0,crown0' && r.skin == 'stripe' && JSON.stringify(await lsRec(p)) == JSON.stringify(old) && r.LMED.join() == '7.5,6.3,5.4', {lm:r.lapMed, l:r.looks, rec:await lsRec(p)});
 ok('the lap medal line names the medal held and the next one', r.lapLine == 'Best lap 6.1 s: silver lap medal. Gold at 5.4 s.', r.lapLine);
 // a ghost made from the real gate places: one sample per gate, 24 gates, then written as the best run
 await p.evaluate(() => { const o = window.Arcade._dbg.racing(), P = []; for (let k = 0; k < 24; k++) { const q = o.TR[o.CP[(k + 1) % 8]]; P.push(Math.round(q.x*10)/10, Math.round(q.y*10)/10, 0); } localStorage.setItem('wl-rally-ghost', JSON.stringify({v:1, t:1900, p:P})); });
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await open(p, app); await quiet(p); B = await box(p);
 await p.keyboard.press('h'); await p.waitForTimeout(200); let c = await card(p);
 ok('the first page fits with seven cars on one line, no label cut off', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.tops == 1 && c.cut == '' && c.sks == 'red1,stripe1,buggy0,gold0,pond0,check0,crown0' && /Both golds/.test(c.txt) && !c.emoji, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, tops:c.tops, cut:c.cut, sks:c.sks});
 ok('Tab stops leave the locked Crown out', c && c.live == 'tab-0,tab-1,tab-2,sk-red,sk-stripe,rc-ok', c && c.live);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the Time Trial page has a second medal row for laps: bronze and silver earned, on one line, and it fits', c && c.lmed == '11,21,30' && c.med == '11,21,30' && c.lTops == 1 && /Gold lapone lap in 5\.4 s/.test(c.txt) && /A gold medal and a gold lap earn the Crown car\./.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji, c && {l:c.lmed, m:c.med, sh:c.sh, ch:c.ch, t:c.lTops});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 const t0 = await tix(p), score0 = await p.evaluate(app+'.state.score');
 ok('the Time Trial screen opens', await H('return h.swap(true) === true') && (await H('return g.trial')));
 r = await H('return g'); ok('the ghost has a time for all 24 gates, the last one is its finish time', r.GHT && r.GHT.length == 24 && r.GHT[0] == 0 && r.GHT[5] == .5 && r.GHT[23] == 2.3, r.GHT);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // ---- splits ----
 await startT(p, H); await H('h.set({raceT:10, lapT0:10}); return 1'); await gates(p, H, 1, 120); r = await H('return g');
 ok('the first gate says BEHIND with the gap to the ghost', r.gk == 1 && r.gap > 9.9 && r.gap < 10.6 && r.pops.some(s => /^BEHIND 10\.\d s$/.test(s)), {gk:r.gk, gap:r.gap, pops:r.pops});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // a lap of about 7 seconds: bronze level, but silver is held, so nothing new
 await gates(p, H, 6, 70); await H('h.set({lapT0:g.raceT - 6.6}); return 1'); await gates(p, H, 1, 120); r = await H('return g');
 ok('a slower lap changes nothing: best lap and lap medal stay', r.me.lap == 1 && r.rec.tl == 610 && r.lapMed == 2 && r.lapMedNew == 0, {lap:r.me.lap, rec:r.rec, lm:r.lapMed});
 // a lap of about 5 seconds: GOLD LAP MEDAL
 await gates(p, H, 7, 70); await H('h.set({lapT0:g.raceT - 5}); return 1'); await gates(p, H, 1, 150); r = await H('return g');
 ok('a lap of about 5 s: GOLD LAP MEDAL banner, the best lap moved, no new field', r.me.lap == 2 && r.rec.tl > 495 && r.rec.tl < 530 && r.lapMed == 3 && r.lapMedNew == 3 && (r.ban == 'GOLD LAP MEDAL' || r.banQ.includes('GOLD LAP MEDAL')) && Object.keys(r.rec).sort().join() == Object.keys(old).sort().join(), {rec:r.rec, ban:r.ban, q:r.banQ, lm:r.lapMed});
 ok('the Crown stays shut without the gold trial medal', !r.crown && r.skin == 'stripe' && r.newSk == '', {c:r.crown, s:r.skin});
 await H('h.set({raceT:30, lapT0:21}); return 1'); await gates(p, H, 8, 70); await p.waitForTimeout(1700); r = await H('return g');
 ok('the trial ends over 25 s: no trial medal, the gold lap is kept', r.st == 'over' && r.medRun == 0 && r.medal == 2 && r.lapMed == 3 && r.rec.tt == 1900 && r.gk == 24, {run:r.medRun, m:r.medal, t:r.raceT, gk:r.gk});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('the end screen line: gold lap medal', r.lapLine == 'Best lap ' + (Math.round(r.rec.tl/10)/10).toFixed(1) + ' s: gold lap medal.', r.lapLine);
 // a fast trial: under 17 s -> gold medal -> both golds -> the Crown
 await p.waitForTimeout(800); await startT(p, H); r = await H('return g'); const ght = r.GHT;
 ok('the same ghost drives again (the slow run did not replace it)', ght && ght.length == 24 && ght[23] == 2.3, ght);
 await gates(p, H, 3, 400); r = await H('return g');
 ok('behind a ghost of 0.1 s per gate the gap grows, and the pill value follows the last gate', r.gk == 3 && r.gap > .5 && r.pops.some(s => /^BEHIND/.test(s)), {gap:r.gap, pops:r.pops});
 await H('h.set({lapT0:g.raceT - 8}); return 1'); await gates(p, H, 21, 70); await p.waitForTimeout(1700); r = await H('return g');
 ok('a trial under 17 s: gold medal, and with the gold lap the Crown car is earned and put on', r.st == 'over' && r.raceT < 17 && r.medal == 3 && r.crown && r.skin == 'crown' && r.rec.sk == 'crown' && r.newSk == 'Checkered and Crown' && /check1,crown1$/.test(r.looks), {t:r.raceT, m:r.medal, s:r.skin, n:r.newSk, l:r.looks});
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const k1 = await lsRec(p);
 ok('the record gained no field and no race field moved', Object.keys(k1).sort().join() == Object.keys(old).sort().join() && ['r','w','bt','bl','lp','bs','sb','sn'].every(k => k1[k] === old[k]) && k1.tm == 3 && k1.tg == 3, k1);
 ok('trials paid nothing: tickets, score and save did not move', (await tix(p)) == t0 && (await p.evaluate(app+'.state.score')) == score0 && ((await saved(p)) === undefined || (await saved(p)) == 'null'), {t:[t0, await tix(p)]});
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p);
 ok('the Time Trial page: three gold-backed lap medals, the Crown sentence, still fits', c && c.lmed == '11,21,31' && c.med == '11,21,31' && /Both golds earned the Crown car\./.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c && {l:c.lmed, sh:c.sh, ch:c.ch});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); c = await card(p);
 ok('the car row: the Crown is open and picked, seven on one line, fits', c && /check1,crown1$/.test(c.sks) && c.tops == 1 && c.cut == '' && c.sh <= c.ch + 1 && /Crown/.test(c.txt), c && {sks:c.sks, sh:c.sh, ch:c.ch, cut:c.cut});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(80); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g');
 ok('the keyboard picks another car and the Crown can be picked back', r.skin == 'stripe' && r.foc == 'sk-stripe'); await p.click('[data-sk="crown"]'); await p.waitForTimeout(200); ok('a click picks the Crown', (await H('return g.skin')) == 'crown');
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- the race: the rivals' cars, a race is scored as before ----
 ok('back to the race against the rivals', await H('return h.swap(false) === true') && !(await H('return g.trial')));
 await p.keyboard.press(' '); await p.waitForTimeout(700); r = await H('return g');
 ok('a race counts down with 4 cars; no ghost gap in a race', r.st == 'play' && r.n == 4 && r.countdown > 0, r.st);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await H('h.set({countdown:.02, park:1}); return 1'); await p.waitForTimeout(150); const t1 = await tix(p);
 await gates(p, H, 32); await p.waitForTimeout(1700); r = await H('return g');
 ok('a won race is scored and counted as before, and a race gate makes no split', r.st == 'over' && r.end.place == 1 && r.rec.w == 3 && r.rec.r == 6 && r.end.sc > 100 && (await tix(p)) >= t1 && r.skin == 'buggy' && !r.pops.some(s => /AHEAD|BEHIND/.test(s)), {rec:r.rec, sc:r.end.sc, skin:r.skin});
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // ---- a saved race and a reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(250); await H('h.set({countdown:.02, park:1}); return 1'); await p.waitForTimeout(150); await gates(p, H, 10); r = await H('return g'); const mid = r;
 ok('a race is running and is offered to the save', r.st == 'play' && r.me.lap == 1 && await H('const s = h.snapNow(); return !!s && s.v == 2 && s.cars.length == 4'));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload: the saved race, both golds, the Crown and the records are all there', r.st == 'ready' && r.skip && r.me.lap == 1 && r.me.cp == mid.me.cp && r.medal == 3 && r.lapMed == 3 && r.crown && r.rec.w == 3 && /check1,crown1$/.test(r.looks), {st:r.st, skip:r.skip, rec:r.rec, l:r.looks});
 await p.keyboard.press(' '); await p.waitForTimeout(400); r = await H('return g'); ok('the saved race goes on', r.st == 'play' && r.me.lap == 1 && r.n == 4, r.st);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await b.close();
 // ---- an unreadable record is never treated as empty; an emulated phone ----
 const Z = await L.start({ctx:{...devices['iPhone 12']}}); const z = Z.p, HZ = mk(z);
 await z.evaluate(() => localStorage.setItem('wl-rally-rec', JSON.stringify({r:9, w:8, tg:3, tt:1650, tl:520, tm:3, sk:'crown'})));
 await quiet(z); await open(z, Z.app); await quiet(z); r = await HZ('return g');
 ok('phone: a record with both golds loads with the Crown on', r.looks == 'red1,stripe1,buggy1,gold1,pond1,check1,crown1' && r.skin == 'crown' && r.crown, r.looks);
 await HZ('h.help(0); return 1'); await z.waitForTimeout(250); c = await card(z);
 ok('phone: the first page fits, seven cars on one line', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.tops == 1, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, tops:c.tops});
 if (shot) await z.screenshot({path:shot.replace('.png','-10.png')});
 await z.evaluate(() => document.querySelector('[data-gp=rc-card] [data-tab="1"]').click()); await z.waitForTimeout(250); c = await card(z);
 ok('phone: the Time Trial page fits with both medal rows', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.lTops == 1 && c.lmed == '11,21,31', c && {sh:c.sh, ch:c.ch, l:c.lmed});
 if (shot) await z.screenshot({path:shot.replace('.png','-11.png')});
 await z.evaluate(() => document.querySelector('[data-gp=rc-card] [data-gp=rc-tgo]').click()); await z.waitForTimeout(400); r = await HZ('return g');
 ok('phone: the Time Trial screen, no ghost file means no splits', r.trial && r.st == 'ready' && r.GHT === null);
 if (shot) await z.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !Z.errs.filter(e => !/Failed to load resource/.test(e)).length, Z.errs.filter(e => !/Failed to load resource/.test(e)).slice(0, 4));
 await Z.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL ' + n + ' PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
