// Games Polish, lap 5: Comet Dash (46u). Medals in five places read from the old records (never announced for old bests), the Medals page (fit, Tab, five tabs on one line),
// Star Shots at 6 medal points (earned in play, switched by mouse and keyboard), Give up on the pause screen of the three side games (counts nothing), Comet Dash itself has no give up,
// a record file that cannot be read, the reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.comets, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('comets')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cd-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = o => [o.x + o.w/2, o.y + o.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cd-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=cd-ok]').getBoundingClientRect(), tb = [0, 1, 2, 3, 4].map(i => c.querySelector('[data-gp=cd-tab'+i+']')).filter(Boolean), tr = tb.map(e => e.getBoundingClientRect()), kr = k.getBoundingClientRect(), st = c.querySelector('[data-gp=cd-star]'), mp = c.querySelector('[data-gp=cd-mpts]'), fe = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:tb.length,
     oneLine:tr.length == 5 && Math.abs(tr[0].top - tr[4].top) < 1 && tr.every(r => r.left >= kr.left && r.right <= kr.right + .5) && tb.every(e => e.scrollWidth <= e.clientWidth + 1),
     rows:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('') + ':' + e.dataset.on).join(' '), rowTxt:[...c.querySelectorAll('[data-md]')].map(e => e.textContent).join(' | '),
     pts:mp ? mp.dataset.pts : null, star:st ? st.dataset.open + st.dataset.on + (st.dataset.live ? 'L' : '-') : null, starTxt:st ? st.textContent : '', bad:!!c.querySelector('[data-gp=cd-mbad]'), live:c.querySelectorAll('[data-live]').length,
     foc:(fe && fe.dataset && fe.dataset.gp) || '', inCard:!!fe && c.contains(fe)}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cd-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['comets'] || null)`), ls = q => q.evaluate(() => localStorage.getItem('wl-comets-rec'));
 const said = r => [r.ban].concat(r.banQ).filter(s => /MEDAL:/.test(s || ''));
 const OLD = JSON.stringify({bs:2500, bw:4, n:40, bn:12, g:5, wc:4, sk:'plain', rb:700, rg:3, rc:5, hg:2, hb:4, hn:6, hm:1, gg:1, gb:55000, gn:12, gm:2});
 await p.evaluate(s => localStorage.setItem('wl-comets-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g');
 ok('a record file from before this build loads as it is and is not rewritten', JSON.stringify(r.rec) == OLD && (await ls(p)) == OLD, r.rec);
 ok('medals are read from the old records: bronze, bronze, none, bronze, silver = 5 points, no Star Shots yet', r.md == '11012' && r.mpts == 5 && !r.starOpen && !r.starOn && r.STAR_NEED == 6, [r.md, r.mpts]);
 ok('the limits', r.MDS.map(e => e.k + e.lim.join('/')).join(' ') == 's2000/6000/15000 w3/6/9 r1500/3000/5000 g3/6/9 t90/60/40', r.MDS);
 // ---- the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('page one: five tabs on one line, it still fits', r && r.tabs == 5 && r.oneLine && /Keys\./.test(r.txt) && r.sh <= r.ch + 1 && r.okVis && !r.emoji, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 for (const pg of [1, 2, 3]) { await H('h.help(' + pg + '); return 1'); await p.waitForTimeout(200); r = await card(p); ok('page ' + (pg + 1) + ' still fits with five tabs', r && r.oneLine && r.sh <= r.ch + 1 && r.okVis, r); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-gp=cd-tab4]').click()); await p.waitForTimeout(250); r = await card(p);
 ok('the Medals tab opens the Medals page: five rows with what is earned, 5 points, fits, no emoji', r && r.rows == 's1:100:1 w1:100:1 r0:000:1 g1:100:1 t2:110:1' && r.pts == '5' && r.oneLine && r.sh <= r.ch + 1 && r.okVis && !r.emoji && !r.bad, r);
 ok('the rows show the records in words', /Best score in Comet Dash: 2,500/.test(r.rowTxt) && /Highest wave in Comet Dash: 4/.test(r.rowTxt) && /Best Star Shower: 700/.test(r.rowTxt) && /Most giants in one hunt: 4/.test(r.rowTxt) && /Best Gate Run time: 0:55\.0/.test(r.rowTxt) && /40 s or less/.test(r.rowTxt) && /wave 9/.test(r.rowTxt), r.rowTxt);
 ok('Star Shots are shut: the button says how many points, is not live', r.star == '00-' && /at 6 medal points/.test(r.starTxt) && /you have 5/.test(r.starTxt) && r.live == 6, [r.star, r.starTxt, r.live]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=cd-star]').click()); await p.waitForTimeout(150); ok('a click on the shut button changes nothing', (await ls(p)) == OLD && !(await H('return g.starOn')));
 { let seen = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(30); seen.push((await card(p)).foc); } ok('Tab walks the five tabs and Got it and skips the shut button', seen.join() == 'cd-tab0,cd-tab1,cd-tab2,cd-tab3,cd-tab4,cd-ok', seen); }
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape leaves the card first', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // ---- old medals are not announced; a new one is, once ----
 const t0 = await tix();
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g');
 ok('a game starts as before and says nothing about the old medals', r.st == 'play' && r.mode == 'c' && r.lives == 3 && r.wave == 1 && r.rocks.length == 3 && said(r).length == 0 && !r.newMd && !r.starNew && r.rec.ss == null, r);
 await H(`h.set({score:5990, inv:99}); h.ship(240, 240, 0); h.rocks([[300, 240, 1], [60, 60, 3]]); return 1`); await p.keyboard.down(' '); for (let i = 0; i < 40; i++) { await p.waitForTimeout(40); if ((await H('return g.score')) > 5990) break; } r = await H('return g');
 ok('6,000 points: SILVER MEDAL: HIGH SCORER is said, the sixth point opens Star Shots and puts them on, written at once', r.score == 6090 && said(r).join() == 'SILVER MEDAL: HIGH SCORER' && [r.ban].concat(r.banQ).includes('NEW: STAR SHOTS') && r.newMd == 2 && r.newMdN == 'High Scorer' && r.starNew && r.starOn && r.md == '21012' && r.mpts == 6 && r.rec.ss === 1 && JSON.parse(await ls(p)).ss === 1 && JSON.parse(await ls(p)).bs == 6090, [r.score, r.ban, r.banQ, r.md, r.rec]);
 await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.up(' ');
 await H(`h.ship(240, 240, 0); h.rocks([[300, 240, 1], [60, 60, 3]]); return 1`); await p.keyboard.down(' '); for (let i = 0; i < 40; i++) { await p.waitForTimeout(40); if ((await H('return g.score')) > 6090) break; } await p.keyboard.up(' '); r = await H('return g');
 ok('the next comet does not say it again; the comet still pays 100', r.score == 6190 && said(r).length <= 1 && r.newMd == 2, [r.score, r.ban, r.banQ]);
 await H(`h.set({lives:1, inv:0}); h.ship(240, 240, 0); return 1`); await H(`h.rocks([[240, 240, 3], [60, 60, 3]]); return 1`); await p.waitForTimeout(400); r = await H('return g');
 ok('the game ends as before and pays as before', r.st == 'over' && r.mode == 'c' && r.rec.g == 6 && r.rec.bs == 6190 && (await tix()) > t0, [r.st, r.rec, t0]);
 await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // ---- the switch ----
 await p.waitForTimeout(800); await H('h.help(4); return 1'); await p.waitForTimeout(250); r = await card(p);
 ok('the Medals page now: silver High Scorer, 6 points, Star Shots open and on, it fits', r && r.rows.startsWith('s2:110:1') && r.pts == '6' && r.star == '11L' && /are on/.test(r.starTxt) && r.live == 7 && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=cd-star]').click()); await p.waitForTimeout(250); r = await card(p);
 ok('a click switches Star Shots off, the card stays on the page, it is written', r && r.star == '10L' && /are off/.test(r.starTxt) && !(await H('return g.starOn')) && JSON.parse(await ls(p)).ss === 0, r);
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); await p.waitForTimeout(60); r = await card(p); ok('Tab reaches the open button', r.foc == 'cd-star', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('Enter switches them on again and the ring stays on the button', r && r.star == '11L' && r.foc == 'cd-star' && (await H('return g.starOn')) && JSON.parse(await ls(p)).ss === 1, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // ---- Comet Dash has no give up ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({inv:99}); return 1'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); r = await H('return g');
 ok('Comet Dash pauses as before', r.st == 'play' && r.paused && r.mode == 'c', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('g'); await p.waitForTimeout(150); ok('G does nothing in a paused Comet Dash game, the hook refuses too', (await H('return g.st + g.paused + g.gave')) == 'playtruefalse' && (await H('return h.giveUp()')) === false);
 await p.mouse.click(...at(B, ...mid(r.GV))); await p.waitForTimeout(150); r = await H('return g'); ok('a click where the pill would be just goes on', r.st == 'play' && !r.paused && !r.gave && r.cntT > 0, r);
 await H(`h.set({lives:1, inv:0, cntT:0}); h.ship(240, 240, 0); return 1`); await H(`h.rocks([[240, 240, 3], [60, 60, 3]]); return 1`); await p.waitForTimeout(400); await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await p.waitForTimeout(800);
 r = await H('return g'); ok('that game ends; no medal line is left from the game before', r.st == 'over' && !r.newMd && !r.starNew, r);
 // ---- give up in the three side games ----
 const recNow = async () => JSON.stringify(await H('const o = Object.assign({}, g.rec); delete o.gn; delete o.rc; return o')), t1 = await tix();
 for (const [key, md, nm, flown] of [['x', 'r', 'Star Shower', 'rg'], ['g', 'g', 'Giant Hunt', 'hg'], ['v', 't', 'Gate Run', 'gg']]) {
   const rec0 = await recNow();
   await p.keyboard.press(key); await p.waitForTimeout(300); r = await H('return g'); ok(nm + ': ' + key.toUpperCase() + ' starts it', r.st == 'play' && r.mode == md && !r.gave, [r.st, r.mode]);
   await p.keyboard.press('g'); await p.waitForTimeout(120); ok(nm + ': G does nothing while it runs', (await H('return g.st + g.paused')) == 'playfalse');
   await p.keyboard.press('Enter'); await p.waitForTimeout(100); await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g');
   ok(nm + ': right after the pause G is still refused (0.4 s)', r.st == 'play' && r.paused && !r.gave, [r.st, r.paused, r.pT]);
   await p.waitForTimeout(450); if (shot && md == 'r') await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
   if (md == 'g') { await p.mouse.click(...at(B, ...mid(r.GV))); } else await p.keyboard.press(md == 't' ? 'G' : 'g'); await p.waitForTimeout(150); r = await H('return g');
   ok(nm + ': give up on the pause screen ends it and counts nothing', r.st == 'over' && r.mode == md && r.gave && !r.paused && (await recNow()) == rec0 && !(r.rec[flown] > JSON.parse(rec0)[flown]) && (await tix()) == t1 && (await saved()) == 'null', [r.st, r.gave, await recNow(), rec0]);
   if (shot && md == 'r') await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
   await p.keyboard.press(' '); await p.waitForTimeout(150); ok(nm + ': an impatient Space does not skip the screen', (await H('return g.st')) == 'over');
   await p.waitForTimeout(700); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok(nm + ': Space tries again from the start', r.st == 'play' && r.mode == md && !r.gave, [r.st, r.mode, r.gave]);
   await p.keyboard.press('Enter'); await p.waitForTimeout(550); await p.keyboard.press(' '); await p.waitForTimeout(900); ok(nm + ': Space on the pause screen still goes on', (await H('return g.st + g.paused + g.gave')) == 'playfalsefalse');
   await p.keyboard.press('Enter'); await p.waitForTimeout(550); await p.keyboard.press('g'); await p.waitForTimeout(900); r = await H('return g');
   await p.mouse.click(...at(B, ...mid(r.BK))); await p.waitForTimeout(250); r = await H('return g'); ok(nm + ': Back to Comet Dash after giving up', r.st == 'ready' && r.mode == 'c' && !r.gave && (await recNow()) == rec0, [r.st, r.mode]); }
 // ---- a medal from a side game ----
 await p.keyboard.press('x'); await p.waitForTimeout(300); await H('h.set({rs:1600, rT:.05}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('a shower of 1,600 points: bronze Star Catcher, 7 points', r.st == 'over' && r.mode == 'r' && !r.gave && r.rec.rb == 1600 && r.newMd == 1 && r.newMdN == 'Star Catcher' && r.md == '21112' && r.mpts == 7 && JSON.parse(await ls(p)).rb == 1600, [r.st, r.md, r.newMd, r.rec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({rs:900, rT:.05}); return 1'); await p.waitForTimeout(300); r = await H('return g');
 ok('a worse shower: no medal line, the best and the medal stay', r.st == 'over' && r.rec.rb == 1600 && !r.newMd && r.md == '21112', [r.newMd, r.md]);
 ok('nothing paid by the side games', (await tix()) == t1);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 4));
 // ---- the reload ----
 const before = await ls(p); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the records, the medals and Star Shots are back, nothing rewritten', (await ls(p)) == before && r.md == '21112' && r.mpts == 7 && r.starOn && r.rec.ss === 1 && r.st == 'ready', [r.md, r.rec]);
 // ---- a record file that cannot be read ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => localStorage.setItem('wl-comets-rec', '[1,2]')); await open(p, app); r = await H('return g');
 ok('a record file that cannot be read: no medals, nothing switched on', r.recBad && r.md == '00000' && r.mpts == 0 && !r.starOn, [r.recBad, r.md]);
 await H('h.help(4); return 1'); await p.waitForTimeout(250); r = await card(p); ok('the Medals page says so and fits', r && r.bad && r.pts == '0' && r.star == '00-' && r.sh <= r.ch + 1 && r.okVis, r);
 await p.keyboard.press('Escape'); await p.keyboard.press(' '); await p.waitForTimeout(300); await H(`h.set({score:5990, inv:99}); h.ship(240, 240, 0); h.rocks([[300, 240, 1], [60, 60, 3]]); return 1`); await p.keyboard.down(' '); for (let i = 0; i < 40; i++) { await p.waitForTimeout(40); if ((await H('return g.score')) > 5990) break; } await p.keyboard.up(' '); r = await H('return g');
 ok('playing with it: no medal is said and the file is left as it is', r.score == 6090 && said(r).length == 0 && (await ls(p)) == '[1,2]', [r.score, r.ban, await ls(p)]);
 ok('no page errors at the end', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 4));
 await b.close();
 // ---- the phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-comets-rec', JSON.stringify({bs:16000, bw:7, rb:3200, rg:2, hg:1, hb:3, hm:1, ss:1})));
 await open(q, M.app); let BM = await box(q); r = await HM('return g');
 ok('phone: gold, silver, silver, bronze, none = 8 points, Star Shots on', r.isTouch && r.md == '32210' && r.mpts == 8 && r.starOn, [r.md, r.mpts]);
 await HM('h.help(4); return 1'); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the Medals page fits, five tabs on one line, no key named', r && r.oneLine && r.sh <= r.ch + 1 && r.okVis && r.star == '11L' && !/or G\)/.test(r.txt) && /not open yet|none yet/.test(r.rowTxt), r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=cd-ok]').click()); await q.waitForTimeout(200); r = await HM('return g');
 await q.touchscreen.tap(...at(BM, ...mid(r.RB))); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap starts the Star Shower', r.st == 'play' && r.mode == 'r', r);
 await q.touchscreen.tap(...at(BM, r.PB.x, r.PB.y)); await q.waitForTimeout(600); r = await HM('return g'); ok('phone: the round button pauses', r.paused, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(BM, ...mid(r.GV))); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap on Give up ends the shower and counts nothing', r.st == 'over' && r.gave && r.rec.rg == 2 && r.rec.rb == 3200, r);
 await q.waitForTimeout(800); await q.touchscreen.tap(...at(BM, 240, 120)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap tries again', r.st == 'play' && r.mode == 'r' && !r.gave, r);
 await q.touchscreen.tap(...at(BM, r.PB.x, r.PB.y)); await q.waitForTimeout(600); await q.touchscreen.tap(...at(BM, 240, 120)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap beside the pill goes on', r.st == 'play' && !r.paused && !r.gave, r);
 ok('phone: no page errors', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
