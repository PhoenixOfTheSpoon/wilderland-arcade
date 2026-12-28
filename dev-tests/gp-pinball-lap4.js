// Games Polish, lap 4: Pine Pinball (45p). Medals for the Moonlight Table and Sunset Rush, read from the best scores players already have,
// the Crown ball for a gold medal, the medal on the mode buttons, the screens and the card, old records, nothing paid or saved, the save after a reload.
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
  const sk = [...c.querySelectorAll('[data-sk]')], ae = document.activeElement, md = G('pb-mmed') || G('pb-qmed'), mr = md && md.getBoundingClientRect(), mc = md ? [...md.children] : [];
  return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight + 1, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
   sks:sk.map(e => e.dataset.sk + e.dataset.open).join(','), skTxt:sk.map(e => e.textContent).join('|'), skTops:[...new Set(sk.map(e => Math.round(e.getBoundingClientRect().top)))].length, skIn:sk.every(e => e.getBoundingClientRect().right <= r.right + .5 && e.scrollWidth <= e.clientWidth + 1),
   medal:md ? md.dataset.medal : null, got:mc.map(e => e.dataset.got).join(''), medTxt:md ? mc.map(e => e.textContent).join('|') : '', medIn:md ? mr.left >= r.left && mr.right <= r.right && mc.every(e => e.scrollWidth <= e.clientWidth + 1 && Math.abs(e.getBoundingClientRect().top - mc[0].getBoundingClientRect().top) < 1) : null,
   foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || 'card') : '', ring:ae && c.contains(ae) ? ae.style.outline : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pb-card]'));
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-pinball-rec')), lsRec = async q => JSON.parse((await lsRaw(q)) || '{}');
 const tixOf = (q, a) => q.evaluate(a+'.state.tickets'), liveOf = (q, a) => q.evaluate(a+'.state.liveScore||0'), savedOf = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['pinball'] || null)`);
 const park = `h.set({ball:{inLane:true, played:false, vx:0, vy:0}});`, bans = r => r.ban + '|' + r.banQ.join('|');
 const bump = (x, y) => `h.set({ball:{inLane:false, played:true, x:${x}, y:${y + 6}, vx:0, vy:-120}});`;
 const px = (q, x, y) => q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=pb-wrap] canvas'), k = c.width/420, d = c.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data; return [d[0], d[1], d[2]].join(); }, [x, y]);
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pinball'"), src.indexOf('\n}});\n', src.indexOf("A.register('pinball'")));
 ok('no emoji or symbol characters in the Pine Pinball code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/pinball:"The left and right arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line names the medals and the Crown in plain words', /medals/.test(tip) && /Crown/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // records from before this build: no medal field anywhere. 21,000 by moonlight is silver, 3,000 in a rush is bronze
 const OLD = JSON.stringify({bs:6000, bm:40, tg:11, ts:4, mb:1, g:4, nb:21000, ns:5, nk:3, ng:2, qb:3000, qs:1, qt:6, qg:2, sk:'moon'});
 await ready(p, app); await quiet(p); await p.evaluate(s => localStorage.setItem('wl-pinball-rec', s), OLD);
 await open(p, app); await quiet(p); await p.mouse.move(5, 5);
 let B = await box(p), r = await H('return g'), c;
 ok('old records load: silver by moonlight, bronze in a rush, no Crown, the Moon ball stays on', r.st == 'ready' && r.mode == 'c' && r.medM == 2 && r.medQ == 1 && !r.crown && r.skin == 'moon' && r.looks == 'steel1,marble0,acorn0,gold0,moon1,ember0,crown0' && r.MMED.join() == '5000,20000,40000' && r.QMED.join() == '2500,7500,15000' && r.medLineM == 'Silver medal. Gold at 40,000 points.' && r.medLineQ == 'Bronze medal. Silver at 7,500 points.', r);
 ok('the old record file is not rewritten by loading', (await lsRaw(p)) == OLD, await lsRaw(p));
 ok('the Moonlight Table button shows the silver medal, the Sunset Rush button the bronze one', (await px(p, r.MB.x + r.MB.w - 16 - 5, r.MB.y + 18)) == '201,206,214' && (await px(p, r.RB.x + r.RB.w - 16 - 5, r.RB.y + 18)) == '201,138,90', [await px(p, r.MB.x + r.MB.w - 21, r.MB.y + 18), await px(p, r.RB.x + r.RB.w - 21, r.RB.y + 18)]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const t0 = await tixOf(p, app), live0 = await liveOf(p, app), sv0 = await savedOf(p, app);
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('How to play fits; seven balls on one line inside their buttons; the shut Crown says what it needs', c && c.sh <= c.ch + 1 && c.okVis && c.skTops == 1 && c.skIn && c.sks == 'steel1,marble0,acorn0,gold0,moon1,ember0,crown0' && /Gold medal$/.test(c.skTxt) && /a gold medal the Crown/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 for (const want of ['pb-tab0', 'pb-tab1', 'pb-tab2', 'pb-tab3', 'steel', 'moon', 'pb-ok', 'pb-tab0']) { await p.keyboard.press('Tab'); await p.waitForTimeout(120); c = await card(p); ok('Tab reaches ' + want + ' (shut balls and the shut Crown are skipped, Tab stays in the card)', c.foc == want && /D9624F|217/i.test(c.ring), [c.foc, c.ring]); }
 await p.keyboard.press('Tab'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the Moonlight page fits and shows its medals: bronze and silver held, gold open', c && r.helpPage == 1 && c.sh <= c.ch + 1 && c.okVis && c.medal == '2' && c.got == '110' && c.medIn && c.medTxt == 'Bronze5,000 points|Silver20,000 points|Gold40,000 points' && /gold earns the Crown ball/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the Sunset Rush page fits and shows its medals: bronze held', c && r.helpPage == 2 && c.sh <= c.ch + 1 && c.okVis && c.medal == '1' && c.got == '100' && c.medIn && c.medTxt == 'Bronze2,500 points|Silver7,500 points|Gold15,000 points' && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(250); ok('H closes the card, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'pinball');
 ok('reading the card wrote nothing', (await lsRaw(p)) == OLD);
 // ---- the Moonlight Table: gold in play ----
 await H('h.moon(); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('the Moonlight start screen', r.mode == 'm' && r.st == 'ready' && r.newMed == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter starts a Moonlight game', r.st == 'play' && r.mode == 'm' && r.score == 0, r);
 await H(`h.set({score:20900}); ${bump(210, 185 + 26)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('the bar under the score shows this game on the way to gold (21,000 is a twentieth of the way from silver)', r.medBar && r.medBar.tier == 2 && Math.abs(r.medBar.frac - .05) < .001 && (await px(p, 12.5, 34.5)) == '224,184,74' && (await px(p, 60, 34.5)) == '85,102,92', [r.medBar, await px(p, 12.5, 34.5), await px(p, 60, 34.5)]);
 ok('a score under the old best earns nothing new', r.score == 21000 && r.medM == 2 && r.newMed == 0 && !/MEDAL/.test(bans(r)) && r.skin == 'moon', r);
 await H(`h.set({score:39950}); ${bump(210, 185 + 26)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('40,000 by moonlight is the gold medal: a banner, the Crown ball put on, no new record field', r.score >= 40000 && r.medM == 3 && r.newMed == 3 && r.crown && r.skin == 'crown' && r.rec.sk == 'crown' && /GOLD MEDAL/.test(bans(r)) && /NEW BALL: CROWN/.test(bans(r)) && r.newSk == 'Crown' && Object.keys(r.rec).sort().join() == Object.keys(JSON.parse(OLD)).sort().join(), r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 ok('nothing paid, scored or saved by the side table; the Pine Pinball records did not move', (await tixOf(p, app)) == t0 && (await liveOf(p, app)) == live0 && (await savedOf(p, app)) == sv0 && ['bs','bm','tg','ts','mb','g','qb','qs','qt','qg'].every(k => r.rec[k] == JSON.parse(OLD)[k]), r.rec);
 await H('h.set({ballsLeft:1, kill:1}); return 1'); await p.waitForTimeout(2300); r = await H('return g');
 ok('the game ends on its own end screen, the medal stays', r.st == 'over' && r.mode == 'm' && r.medM == 3 && r.newMed == 3 && r.rec.ng == 3 && (await tixOf(p, app)) == t0 && (await p.evaluate(app+'.state.game')) == 'pinball', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // a worse game lowers nothing
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space plays again; the new game has no medal news', r.st == 'play' && r.score == 0 && r.newMed == 0 && r.skin == 'crown', r);
 await H(`${bump(210, 185 + 26)} return 1`); await p.waitForTimeout(60); await H('h.set({ballsLeft:1, kill:1}); return 1'); await p.waitForTimeout(2300); r = await H('return g');
 ok('a worse game lowers nothing', r.st == 'over' && r.rec.nb >= 40000 && r.medM == 3 && r.crown && r.newMed == 0 && r.medLineM == 'Gold medal.', r);
 // ---- Sunset Rush: silver in play, no second Crown news ----
 await H('h.rush(); return 1'); await p.waitForTimeout(250); r = await H('return g'); ok('the Sunset Rush start screen', r.mode == 'r' && r.st == 'ready', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.down(' '); await p.waitForTimeout(600); await p.keyboard.up(' '); await p.waitForTimeout(400);
 await H(`h.set({score:7450}); ${bump(140, 180 + 24)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('7,500 in a rush is the silver medal with a banner; the Crown stays on', r.mode == 'r' && r.score >= 7500 && r.medQ == 2 && r.newMed == 2 && /SILVER MEDAL/.test(bans(r)) && !/CROWN/.test(bans(r)) && r.skin == 'crown' && r.medLineQ == 'Silver medal. Gold at 15,000 points.', r);
 await H('h.set({rushT:.3}); return 1'); await p.waitForTimeout(1400); r = await H('return g');
 ok('time up: the rush end screen, nothing paid or saved', r.st == 'over' && r.mode == 'r' && r.rec.qg == 3 && r.newMed == 2 && (await tixOf(p, app)) == t0 && (await liveOf(p, app)) == live0 && (await savedOf(p, app)) == sv0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await H('h.helpK(0); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('the card has the Crown open and picked, seven on one line, the page fits', c && c.sks == 'steel1,marble0,acorn0,gold0,moon1,ember0,crown1' && /Crown$/.test(c.skTxt) && c.skTops == 1 && c.skIn && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-sk=steel]').click()); await p.waitForTimeout(250); r = await H('return g'); ok('another ball can be picked: the Crown is not forced', r.skin == 'steel' && r.rec.sk == 'steel' && r.crown, r);
 await p.evaluate(() => document.querySelector('[data-sk=crown]').click()); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // ---- Pine Pinball as before, and the save ----
 await H('h.back(); return 1'); await p.waitForTimeout(250); const recC = await lsRec(p);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); await H(`${bump(140, 180 + 24)} return 1`); await p.waitForTimeout(60); r = await H(park + ' return h.gp()');
 ok('Pine Pinball plays and scores as before, with the Crown ball, and names no medal', r.medBar === null && (await px(p, 30, 34.5)) != '85,102,92' && r.mode == 'c' && r.score == 100 && r.rec.bm == recC.bm + 1 && (await liveOf(p, app)) == 100 && r.skin == 'crown' && r.newMed == 0 && !/MEDAL/.test(bans(r)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await savedOf(p, app);
 ok('the snapshot has the same fields as before this build', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'balls,ballsLeft,lights,mult,multT,rb,rm,rt,score,targets,v'; } catch(e) { return false; } })(), snap && snap.slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await quiet(p); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p);
 r = await H('return g'); ok('after a reload the game waits with its score, the medals and the Crown are there', r.st == 'ready' && r.skip && r.score == mid.score && r.skin == 'crown' && r.medM == 3 && r.medQ == 2 && r.crown && r.rec.nb >= 40000, r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:devices['iPhone 12']}); const H2 = mk(q);
  await ready(q, a2); await quiet(q);
  await q.evaluate(o => localStorage.setItem('wl-pinball-rec', JSON.stringify(o)), {bs:12000, ts:7, g:3, nb:41000, qb:16000, qg:2, sk:'crown'});
  await open(q, a2); await quiet(q); const B2 = await box(q); let r = await H2('return g');
  ok('phone: the board fits the screen, two golds and the Crown from old records', B2.x >= 0 && B2.x + B2.w <= B2.iw + 1 && r.showMB && r.medM == 3 && r.medQ == 3 && r.crown && r.skin == 'crown', {B2, r});
  if (shot) await q.screenshot({path:shot.replace('.png','-p1.png'), clip:clip(B2)});
  for (const pg of [0, 1, 2]) { await H2(`h.help(${pg}); return 1`); await q.waitForTimeout(450); const c = await card(q);
   ok('phone: card page ' + pg + ' fits the screen', c && c.sh <= c.ch + 1 && c.l >= -1 && c.r <= c.iw + 1 && (pg ? c.medal == '3' && c.medIn : c.skTops == 1 && c.skIn), c);
   if (shot) await q.screenshot({path:shot.replace('.png','-p' + (2 + pg) + '.png'), clip:clip(B2)});
   await q.evaluate(() => document.querySelector('[data-gp=pb-ok]').click()); await q.waitForTimeout(250); }
  ok('no page errors on the phone', !e2.filter(e => !/Failed to load resource/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED of ' + n : 'ALL PASS (' + n + ')'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST CRASHED', e); process.exit(1); });
