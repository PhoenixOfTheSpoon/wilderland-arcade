// Games Polish, lap 4: 2048 (44w). The Sundown Dash (90 seconds, own best, pays nothing, never the saved game), H and Tab on the card,
// DOUBLE! on two merges in one move, NEW BEST TILE, the day streak and 'last time' of the Daily Garden.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2]; const clip = {x:300,y:40,width:770,height:760};
 const W = ms => p.waitForTimeout(ms);
 const txt = sel => p.evaluate(s => { const x = document.querySelector(s); return x ? x.textContent : null; }, sel);
 const T = async () => JSON.stringify((await G('return g.tiles')).map(t => [t[0],t[1],t[2]]).sort());
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.state.liveScore, a.P.tickets, a.P.earned, (a.P.high||{})["2048"]]); })()');
 const line = () => p.evaluate(() => document.querySelector('[data-gp=help]').parentElement.textContent);
 const reopen = async (pg) => { await pg.evaluate(app+`.open('2048')`); await pg.waitForTimeout(1500); for (let i=0;i<4;i++){ const has = await pg.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await pg.waitForTimeout(300); } await pg.waitForTimeout(900); };
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); });
 await seenWN(p);
 const OLD = {'4x2':{t:128, g:0, sp:7, sn:2, db:40, dt:40, dd:'2026-12-20', dn:3, dc:2}, '5x3':{t:81}};
 await p.evaluate(o => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); }, OLD);
 await p.evaluate(app+`.open('2048')`); await W(1500);
 let r = await G('return {rec:g.rec, open:g.dashOpen, st:g.streak}');
 ok('an old record file loads unchanged, the dash is locked below 256', JSON.stringify(r.rec) == JSON.stringify(OLD) && !r.open && r.st.n == 0, r);
 // H and Tab
 await p.keyboard.press('h'); await W(200);
 const card = () => p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {sh:k.scrollHeight, ch:k.clientHeight, txt:c.textContent, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.on).join(''), ring:[...c.querySelectorAll('[data-ring="1"]')].map(x => x.dataset.gp || 'tab' + x.dataset.tab).join(','), act:document.activeElement && (document.activeElement.dataset.gp || 'tab' + document.activeElement.dataset.tab), emoji:/\p{Extended_Pictographic}|[\u2190-\u21ff]/u.test(c.textContent)}; });
 r = await card(); ok('H opens How to play on the Rules page, the ring is on Got it', r && r.tabs == '10000' && r.ring == 'ok' && r.sh <= r.ch + 1 && (await txt('[data-gp=help]')) == 'How to play (H)' && await p.evaluate(() => { const h = document.querySelector('[data-gp=help]').parentElement; return h.scrollWidth <= h.clientWidth + 1; }), r);
 const tabTo = async (want, key) => { const seen = []; for (let i = 0; i < 8; i++) { await p.keyboard.press(key || 'Tab'); await W(60); const c = await card(); seen.push(c.ring); if (c.ring == want) break; } return seen; };
 await p.keyboard.press('Tab'); await W(80); r = await card(); const first = r.ring;
 await p.keyboard.press('Shift+Tab'); await W(80); const back = (await card()).ring;
 ok('Tab and Shift+Tab walk the card buttons in a ring and stay in the card', first == 'sp-start' && back == 'ok' && r.act == 'sp-start', {first, back, r});
 r = await tabTo('tab2'); ok('Tab goes on to the tabs: Sundown Dash is the fourth stop', r.join() == 'sp-start,tab0,tab1,tab2', r);
 await p.keyboard.press('Enter'); await W(250); r = await card();
 ok('Enter turns to the Sundown Dash page and the ring stays on its tab', r && r.tabs == '00100' && r.ring == 'tab2' && r.act == 'tab2', r);
 const lockT = await txt('[data-gp="ds-lock"]'), st0 = await p.evaluate(() => { const s = document.querySelector('[data-gp="ds-start"]'); return {can:s.dataset.can, t:s.textContent, live:s.dataset.live || ''}; });
 ok('the dash page fits, has a drawn picture, no emoji, and is locked before a 256 tile', r.sh <= r.ch + 1 && !r.emoji && /opens when you make a 256/.test(lockT || '') && st0.can == '0' && /locked/.test(st0.t) && !st0.live && await p.evaluate(() => document.querySelectorAll('[data-gp="ds-pic"] svg path').length >= 3), {r, lockT, st0});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await p.click('[data-gp="ds-start"]'); await W(150);
 r = await card(); ok('a locked dash button does nothing, and a mouse press takes the ring away', (await G('return g.dash')) === false && r && r.ring == '', r);
 await p.keyboard.press('h'); await W(200);
 ok('H closes the card again', (await card()) === null && (await G('return g.helpOpen')) === false);
 // DOUBLE! and NEW BEST TILE
 await G('g.set([[0,0,2],[0,1,2],[1,0,4],[1,1,4],[3,3,8]])'); await W(80); const c0 = await G('return g.chains'); await p.keyboard.press('ArrowLeft'); await W(200);
 r = {c:await G('return g.chains'), t:await txt('[data-gp=chain]')}; ok('two merges in one move say DOUBLE!', r.c == c0 + 1 && r.t == 'DOUBLE!', r);
 await G('g.set([[0,0,2],[0,1,2],[3,3,8]])'); await W(80); await p.keyboard.press('ArrowLeft'); await W(200);
 ok('one merge says nothing', (await G('return g.chains')) == c0 + 1);
 await G('g.set([[0,0,128],[0,1,128],[3,3,2]])'); await W(950); await p.keyboard.press('ArrowLeft'); await W(250);
 r = {g:await G('return {open:g.dashOpen, t:g.rec["4x2"].t, nb:g.newBest}'), note:await txt('[data-gp=note]')};
 ok('a 256 beats the old best tile: NEW BEST TILE 256, and it opens the dash', r.g.open && r.g.t == 256 && r.g.nb == 256 && /NEW BEST TILE 256|BRONZE MEDAL: TALL PINES/.test(r.note || ''), r);
 await p.keyboard.press('ArrowDown'); await W(250);
 const classic = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}'); const sh0 = await shell();
 // start a dash from the keyboard only
 await p.keyboard.press('h'); await W(150); await tabTo('tab2'); await p.keyboard.press('Enter'); await W(250);
 r = await card(); ok('the dash page is open by keyboard and its button can be pressed', r && r.tabs == '00100' && /Start a Sundown Dash/.test(r.txt), r);
 await tabTo('ds-start', 'Shift+Tab'); r = await card();
 ok('Shift+Tab from the tab reaches the start button', r.ring == 'ds-start', r);
 await p.keyboard.press('Enter'); await W(350);
 r = await G('return {dash:g.dash, sprint:g.sprint, daily:g.daily, n:g.tiles.length, score:g.score, t:g.tLeft, run:g.tRun, help:g.helpOpen}'); let l = await line();
 ok('the dash starts: a fresh board, 90 seconds, the clock waits for the first move', r.dash && r.sprint && !r.daily && r.n == 2 && r.score == 0 && r.t == 90 && !r.run && !r.help && /MOVE TO START THE CLOCK/.test(l) && /DASH BEST 0/.test(l) && /End dash/.test(l) && await p.evaluate(() => { const x = document.querySelector('[data-gp="ds-sun"]'); return getComputedStyle(x).display != 'none' && x.querySelectorAll('svg circle').length == 1; }), {r, l});
 await W(700); ok('no time runs before the first move', (await G('return g.tLeft')) == 90);
 const play = async ks => { for (const k of ks) { await p.keyboard.press(k); await W(120); } };
 await play(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']); await W(1200);
 r = await G('return {t:g.tLeft, run:g.tRun, mv:g.dashMv}'); l = await line(); const top1 = await p.evaluate(() => parseInt(document.querySelector('[data-gp="ds-sun"]').style.top));
 ok('the clock runs after the first move and the sun sinks', r.run && r.t < 89 && r.t > 86 && r.mv >= 1 && /SUNDOWN IN 8\d S/.test(l) && await p.evaluate(() => /DASH SCORE \d/.test(document.querySelector('[data-gp=area]').parentElement.textContent)) && top1 > 74, {r, l, top1});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await p.keyboard.press('h'); await W(200); const tA = await G('return g.tLeft'); await W(900); const tB = await G('return g.tLeft'); r = await card();
 ok('the clock stands still while the card is open (H opens the dash page)', tA == tB && r && r.tabs == '00100' && /The dash is on/.test(r.txt), {tA, tB, r});
 await p.keyboard.press('Escape'); await W(200);
 ok('Escape closes the card, the dash goes on', (await G('return g.helpOpen')) === false && (await G('return g.dash')) === true);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(q => q.textContent == '5').click()); await W(150);
 ok('SIZE is held during a dash', (await G('return g.size')) == 4 && /End the dash first/.test(await txt('[data-gp=note]') || ''));
 ok('dash tiles do not touch the best-tile record or the shell', (await G('return g.rec["4x2"].t')) == 256 && (await shell()) == sh0, await shell());
 // closing during a dash keeps your own board
 await p.evaluate(app+'.closeAll()'); await W(900);
 r = await p.evaluate(`(${app}.P.saves||{})['2048']`);
 ok('closing during a dash saves your own board, not the dash', r && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.vals.slice().sort()) == JSON.stringify(classic.t.slice().sort()), {r, classic});
 await W(2500); await p.reload(); await W(5000); await seenWN(p); await reopen(p);
 r = await G('return {dash:g.dash, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]]), open:g.dashOpen}');
 ok('after a reload your own board loads as before and the dash is still open', !r.dash && r.open && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()), r);
 // a whole (short) dash: the time runs out
 const pay0 = await shell();
 await G('g.startDash()'); await W(300); await G('g.set([[0,0,16],[0,1,16],[2,2,2]])'); await W(80); await p.keyboard.press('ArrowLeft'); await W(200);
 await G('g.setT(10.4)'); await W(600); l = await line();
 ok('the last ten seconds are red', /SUNDOWN IN 10 S/.test(l) && await p.evaluate(() => { const h = [...document.querySelector('[data-gp=help]').parentElement.children].find(x => /SUNDOWN IN/.test(x.textContent)); return /178, 58, 46/.test(getComputedStyle(h).color); }), l);
 await G('g.setT(0.5)'); await W(900);
 r = {done:await txt('[data-gp="ds-done"]'), g:await G('return {over:g.over, rec:g.rec["4x2"], t:g.tLeft, run:g.tRun}')};
 ok('sundown ends the dash: the score is the best dash of this board', /NEW BEST DASH/.test(r.done || '') && /3 points in 1 move/.test(r.done) && r.g.over && r.g.rec.tb == 3 && r.g.rec.tn == 1 && r.g.rec.t == 256 && r.g.rec.sp == 7 && r.g.rec.db == 40 && r.g.t == 0, r);
 ok('the end pays nothing', (await shell()) == pay0, [pay0, await shell()]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 await p.keyboard.press('Enter'); await W(100);
 ok('Enter in the first 0.7 s does not skip the end card', !!(await txt('[data-gp="ds-done"]')));
 await W(800); await p.keyboard.press('Enter'); await W(300);
 r = await G('return {dash:g.dash, over:g.over, t:g.tLeft, run:g.tRun, score:g.score, mv:g.dashMv}');
 ok('Enter then starts another dash with a full clock', r.dash && !r.over && r.t == 90 && !r.run && r.score == 0 && r.mv == 0 && !(await txt('[data-gp="ds-done"]')), r);
 // a full board ends it early; a lower score does not lower the best
 const FULL = '[[0,0,4],[0,1,4],[0,2,32],[0,3,64],[1,0,128],[1,1,256],[1,2,512],[1,3,1024],[2,0,16],[2,1,32],[2,2,64],[2,3,8],[3,0,128],[3,1,256],[3,2,512],[3,3,1024]]';
 await G('g.set(' + FULL + ')'); await W(80); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="ds-done"]'), rec:await G('return g.rec["4x2"]')};
 ok('a full board ends the dash early; a lower score leaves the best alone', /THE BOARD FILLED UP/.test(r.done || '') && /best 3/.test(r.done) && /s left/.test(r.done) && r.rec.tb == 3 && r.rec.tn == 2, r);
 await W(800); await p.keyboard.press('Escape'); await W(300);
 r = await G('return {dash:g.dash, sprint:g.sprint, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('Escape goes back to your own board', !r.dash && !r.sprint && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()) && await p.evaluate(() => getComputedStyle(document.querySelector('[data-gp="ds-sun"]')).display == 'none'), r);
 // End dash asks twice once the clock runs
 await G('g.startDash()'); await W(300); await p.click('[data-gp="sp-end"]'); await W(250);
 ok('End dash before a move leaves at once', (await G('return g.dash')) === false);
 await G('g.startDash()'); await W(300); await G('g.set([[0,0,2],[0,1,2],[2,2,2]])'); await p.keyboard.press('ArrowLeft'); await W(200);
 await p.click('[data-gp="sp-end"]'); await W(200); const still = await G('return g.dash'); await p.click('[data-gp="sp-end"]'); await W(250);
 ok('End dash asks twice once the clock runs', still === true && (await G('return g.dash')) === false && (await G('return g.rec["4x2"].tn')) == 2, still);
 // the day streak and last time
 await G('g.setDay("2026-12-23")'); await G('g.help(1)'); await W(200);
 r = {st:await txt('[data-gp="dy-status"]'), sk:await txt('[data-gp="dy-streak"]'), c:await card()};
 ok('the Daily Garden page shows the last time played and explains the streak, and still fits', /Last time \(Dec 20\): 40\./.test(r.st) && /finish a garden on days in a row/.test(r.sk) && r.c.sh <= r.c.ch + 1 && await p.evaluate(() => document.querySelectorAll('[data-gp="dy-streak"] svg circle').length >= 5), r);
 await p.keyboard.press('Escape'); await W(150);
 const FIN = async d => { await G('g.setDay("' + d + '"); g.startDaily()'); await W(300); await G('g.set(' + FULL + ')'); await W(80); await p.keyboard.press('ArrowLeft'); await W(300); const done = await txt('[data-gp="dy-done"]'); await W(750); await p.keyboard.press('Escape'); await W(300); return done; };
 let d1 = await FIN('2026-12-23'); r = await G('return {s:g.streak, rec:g.rec["4x2"], raw:g.rec._d}');
 ok('a finished garden starts a day streak of 1 and keeps the last day', /Day streak 1\./.test(d1 || '') && r.s.n == 1 && r.s.done && r.rec.yd == '2026-12-20' && r.rec.yt == 40 && r.rec.db == 40 && r.rec.dc == 3, {d1, r});
 d1 = await FIN('2026-12-23'); ok('a second garden on the same day does not add to the streak', /Day streak 1\./.test(d1 || '') && (await G('return g.streak.n')) == 1, d1);
 d1 = await FIN('2026-12-24'); r = await G('return {s:g.streak, rec:g.rec["4x2"]}');
 ok('the next day makes it 2', /Day streak 2\./.test(d1 || '') && r.s.n == 2 && r.s.b == 2 && r.rec.yd == '2026-12-23', {d1, r});
 await G('g.setDay("2026-12-25"); g.help(1)'); await W(200); r = await txt('[data-gp="dy-streak"]');
 ok('the day after, the page says the streak is 2 and still to keep', /Day streak: 2 days \(finish a garden today to keep it\)\. Longest: 2\./.test(r || ''), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 await p.keyboard.press('Escape'); await W(150);
 d1 = await FIN('2026-12-28'); r = await G('return g.streak');
 ok('after a missed day the streak starts again at 1 and the longest stays', /Day streak 1\./.test(d1 || '') && r.n == 1 && r.b == 2, {d1, r});
 // the longest lines still fit on the garden page
 { const keep = await p.evaluate(() => localStorage.getItem('wl-2048-rec'));
   r = await G('const q = g.rec["4x2"], o = JSON.stringify(q), d = JSON.stringify(g.rec._d); Object.assign(q, {dd:"2026-12-28", dt:123456, dc:123, yd:"2026-11-30", yt:123456}); Object.assign(g.rec._d, {n:123, b:123}); g.help(1); const c = document.querySelector("[data-gp=card]").firstChild, out = {sh:c.scrollHeight, ch:c.clientHeight, t:document.querySelector("[data-gp=dy-status]").textContent}; g.rec["4x2"] = JSON.parse(o); g.rec._d = JSON.parse(d); return out;');
   ok('the garden page fits with long numbers', r.sh <= r.ch + 1 && /Last time \(Nov 30\): 123456/.test(r.t), r); await p.keyboard.press('Escape'); await W(150);
   ok('(the test left the record file alone)', (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == keep); }
 // an old build reading the new file: the extra entry has no best tile, so the unlock checks still work; reload keeps everything
 const recNow = await p.evaluate(() => localStorage.getItem('wl-2048-rec'));
 await p.evaluate(app+'.closeAll()'); await W(3000); await p.reload(); await W(5000); await seenWN(p); await reopen(p);
 r = await G('return {raw:JSON.stringify(g.rec), s:g.streak, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('after a reload the records, the streak and your own board are as they were', r.raw == recNow && r.s.b == 2 && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()), {r, recNow});
 // a record file that cannot be read is never written over
 await p.evaluate(app+'.closeAll()'); await W(900); await p.evaluate(() => localStorage.setItem('wl-2048-rec', '{broken'));
 await reopen(p); await G('g.set([[0,0,128],[0,1,128],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await W(250);
 await G('g.startDash()'); await W(300); await G('g.set([[0,0,2],[0,1,2],[2,2,2]])'); await p.keyboard.press('ArrowLeft'); await W(200); await G('g.setT(0.3)'); await W(700);
 ok('a record file that cannot be read is left exactly as it is (the dash still plays)', (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == '{broken' && !!(await txt('[data-gp="ds-done"]')));
 await W(750); await p.keyboard.press('Escape'); await W(200);
 // touch: the card says nothing about H
 const ph = await b.newContext({...require('playwright').devices['iPhone 12']}); const q = await ph.newPage(); const perr = []; q.on('pageerror', e => perr.push(e.message));
 await q.addInitScript(s => { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i','1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s)); localStorage.setItem('wl-2048-rec', JSON.stringify({'4x2':{t:256}})); } localStorage.setItem('wl-wn','2026-12-14c'); localStorage.setItem('wl-road-welcomed','1'); }, {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1});
 await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await seenWN(q); await q.evaluate(app+`.open('2048')`); await q.waitForTimeout(1500);
 await q.evaluate(() => document.querySelector('[data-gp=help]').click()); await q.waitForTimeout(200); await q.evaluate(() => document.querySelector('[data-tab="2"]').click()); await q.waitForTimeout(200);
 r = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild, s = document.querySelector('[data-gp="ds-start"]'), R = k.getBoundingClientRect(), S = s.getBoundingClientRect(); return {sh:k.scrollHeight, ch:k.clientHeight, w:R.width, vw:innerWidth, can:s.dataset.can, in:S.bottom <= R.bottom + 1 && S.right <= R.right + 1}; });
 ok('phone: the dash page fits and its button is inside the card', r.sh <= r.ch + 1 && r.can == '1' && r.in, r);
 await q.evaluate(() => document.querySelector('[data-gp="ds-start"]').click()); await q.waitForTimeout(300);
 r = await q.evaluate(() => { const g = window.Arcade._dbg.g2048(); const h = document.querySelector('[data-gp=help]').parentElement; return {dash:g.dash, ov:h.scrollWidth <= h.clientWidth + 1, t:h.textContent}; });
 ok('phone: the dash starts by tap, the bottom line fits, the button does not name a key', r.dash && r.ov && / dashHow to play$/.test(r.t) && perr.length == 0, {r, perr});
 if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
 const bad = errs.filter(e => !/Failed to load resource/.test(e) && !/saved board cannot be read|cannot be read/.test(e));
 ok('no page errors', bad.length == 0, bad);
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
