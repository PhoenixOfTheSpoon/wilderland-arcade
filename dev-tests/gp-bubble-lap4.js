// Games Polish, lap 4: Bubble Pop (45b). H opens and closes the card, Tab and Shift+Tab walk its open buttons in a ring, the Deep Pond (a second set of eight puzzles with
// its own stars), the launcher choice (five drawn launchers, looks only; 46p added a sixth and a fifth tab, Medals, and the expectations below follow), LAST SHOT, the fourth card page, old record files, nothing paid, the save after a reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bubble, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('bubble')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bp-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bp-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bp-ok]').getBoundingClientRect(); const J = (s, f) => [...c.querySelectorAll(s)].map(f).join();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:J('[data-tab]', e => e.dataset.tab), tabTops:(() => { const t = [...c.querySelectorAll('[data-tab]')].map(e => e.getBoundingClientRect().top); return Math.max(...t) - Math.min(...t) < 4 ? 1 : 2; })(),
     tabW:Math.max(...[...c.querySelectorAll('[data-tab]')].map(e => e.scrollWidth - e.clientWidth)), lns:J('[data-ln]', e => e.dataset.ln + e.dataset.open), sets:J('[data-set]', e => e.dataset.set + e.dataset.open), setTxt:J('[data-set]', e => e.textContent), pzs:J('[data-pz]', e => e.dataset.pz + ':' + e.dataset.open + ':' + e.dataset.stars), sks:J('[data-sk]', e => e.dataset.sk + e.dataset.open), tot:(c.querySelector('[data-gp=bp-pztot]') || {}).textContent || ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bp-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['bubble'] || null)`), rec = () => p.evaluate(() => localStorage.getItem('wl-bubble-rec'));
 const setRec = (q, o) => q.evaluate(s => localStorage.setItem('wl-bubble-rec', s), JSON.stringify(o));
 const again = async o => { await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); if (o) await setRec(p, o); await open(p, app); };
 let B, n = 0; const S = async (q = p) => { n++; if (shot) await q.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 const row = (len, o) => { const a = Array(len).fill(null); Object.keys(o).forEach(k => a[+k] = o[k]); return a; };
 const idle = async () => { for (let k = 0; k < 40; k++) { if (!(await H('return !!g.shot'))) break; await p.waitForTimeout(50); } };
 // ---- an old record file ----
 const OLD = {bs:600, n:40, g:3, sk:'berry', pz:[3,2,1,0,0,0,0,0,0,0]}; await setRec(p, OLD); await open(p, app); B = await box(p); let r = await H('return g');
 ok('an old record file loads as before and is not rewritten', (await rec()) == JSON.stringify(OLD) && r.rec.bs == 600 && r.pzOn && r.rushOn && r.skin == 'plain', r);
 ok('nothing new is open from it: the Barrel, no Deep Pond', r.lnch == 'barrel' && r.ln == 'barrel1,log0,reed0,horn0,lily0,ribbon0' && !r.deepOn && r.N1 == 10 && r.N2 == 8, r);
 ok('the first set still has ten puzzles with the old stars', JSON.stringify(await H('return h.pzInfo().map(q => q.stars)')) == '[3,2,1,0,0,0,0,0,0,0]' && (await H('return h.pzInfo2().length')) == 8);
 ok('the hook cannot start a locked Deep Pond puzzle', (await H('return h.pz(10)')) === false && (await H('return g.pz')) == -1);
 // ---- H and Tab ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); let c = await card(p);
 ok('H opens How to play: four tabs on one line, nothing cut off, the page fits, no emoji', c && c.tabs == 'help,pz,rush,ln,med' && c.tabTops == 1 && c.tabW <= 0 && c.sh <= c.ch + 1 && c.okVis && !c.emoji && /10 points each/.test(c.txt), c);
 await S();
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes it again and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('H'); await p.waitForTimeout(200); ok('a capital H opens it too', await hasCard(p));
 const seen = []; let inside = true; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); const f = await H('return g.foc'); inside = inside && f.inCard && f.fv; seen.push(f.tab ? 'tab:' + f.tab : f.sk ? 'sk:' + f.sk : f.gp); }
 ok('Tab walks the open buttons in a ring, with the ring showing, and never leaves the card', inside && seen.slice(0, 7).join() == 'tab:help,tab:pz,tab:rush,tab:ln,tab:med,sk:plain,bp-ok' && seen.slice(7).join() == seen.slice(0, 5).join(), seen);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
 await p.keyboard.press('Shift+Tab'); r = await H('return g.foc'); ok('Shift+Tab goes back', r.sk == 'plain' && r.fv, r);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('Enter on the Launchers tab opens its page and keeps the ring on the tab', c && r.tab == 'ln' && r.foc.tab == 'ln' && r.foc.fv && c.lns == 'barrel1,log0,reed0,horn0,lily0,ribbon0' && /looks only/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji, {c, f:r.foc});
 await S();
 const s2 = []; for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); const f = await H('return g.foc'); s2.push(f.tab || f.ln || f.gp); }
 ok('locked launchers are skipped by Tab', s2.join() == 'med,barrel,bp-ok,help', s2);
 await p.click('[data-tab=help]'); await p.waitForTimeout(200); r = await H('return g.foc'); ok('a mouse press takes the ring away', !r.fv, r);
 await p.keyboard.press(' '); await p.waitForTimeout(200); ok('Space then closes the card as before', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press(' '); await p.waitForTimeout(300); await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H does nothing during play', !(await hasCard(p)) && (await H('return g.st')) == 'play');
 // ---- a launcher earned while playing: announced, not put on ----
 await again({bs:600, n:996, g:3}); B = await box(p); await p.keyboard.press(' '); await p.waitForTimeout(300);
 await H(`h.board([${JSON.stringify(row(13, {0:0, 1:0, 5:1, 6:1, 7:2}))}]); h.set({cur:0, next:1}); const c = h.cell(0, 2); h.aimAt(c.x, c.y + 20); h.fire(); return 1`); await p.waitForTimeout(900); await idle(); r = await H('return g');
 ok('popping the 1,000th bubble announces the Mossy Log and leaves the Barrel on', r.rec.n >= 999 && (r.rec.n < 1000 || ((r.ban + r.banQ.join()).includes('NEW LAUNCHER: MOSSY LOG') && r.newLn == 'Mossy Log')) && r.lnch == 'barrel', r);
 if (r.rec.n < 1000) { await H(`h.set({cur:1}); const c = h.cell(0, 4); h.aimAt(c.x, c.y + 20); h.fire(); return 1`); await p.waitForTimeout(900); await idle(); r = await H('return g'); ok('(second pop) the Mossy Log is announced', (r.ban + r.banQ.join()).includes('NEW LAUNCHER: MOSSY LOG') && r.lnch == 'barrel', r); }
 ok('the normal game scores as before (10 a bubble)', r.score % 10 == 0 && r.score >= 30 && r.st == 'play', r);
 // ---- all five launchers ----
 await again({bs:5000, n:1200, cl:3, tm:1, tb:40, tg:2, g:9, pz:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}); B = await box(p); r = await H('return g');
 ok('records already kept open all five launchers, and none is put on by itself', r.ln == 'barrel1,log1,reed1,horn1,lily1,ribbon0' && r.lnch == 'barrel' && r.deepOn, r);
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab=ln]'); await p.waitForTimeout(200);
 for (const k of ['log', 'reed', 'horn', 'lily']) { await p.click('[data-ln=' + k + ']'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p); ok('picking the ' + k + ' launcher puts it on and saves it', r.lnch == k && JSON.parse(await rec()).ln == k && c && c.sh <= c.ch + 1, r.lnch);
   if (k == 'lily') await S(); await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(350); await H('h.set({aim:-1.1}); return 1'); await p.waitForTimeout(120); await S(); await H('h.fire(); return 1'); await p.waitForTimeout(700); await idle(); r = await H('return g'); ok('the ' + k + ' launcher shoots like any other', r.st == 'play' && !r.shot, r.st);
   await again(); B = await box(p); await resume(p); await p.waitForTimeout(400); await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({shots:1, drop:30}); h.board([[0,1,0,1]]); h.set({cur:2}); const c = h.cell(0, 8); h.aimAt(c.x, c.y); h.fire(); return 1'); await p.waitForTimeout(1500); await p.keyboard.press('h'); await p.waitForTimeout(250); if (!(await hasCard(p))) { await p.waitForTimeout(900); await p.keyboard.press('h'); await p.waitForTimeout(250); } await p.click('[data-tab=ln]'); await p.waitForTimeout(200); }
 r = await H('return g'); ok('the launcher is still on after the game was closed and opened', r.lnch == 'lily', r.lnch);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- the Deep Pond ----
 await again({bs:600, n:40, g:3, pz:[3,2,1,1,0,0,0,0,0,0]}); B = await box(p); const t0 = await tix(); await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab=pz]'); await p.waitForTimeout(200); c = await card(p);
 ok('four solved: the Deep Pond button is locked and says why, the ten old puzzles show', c && c.sets == '01,10' && /solve 5 puzzles first/.test(c.setTxt) && c.pzs.split(',').length == 10 && c.sh <= c.ch + 1 && c.okVis, c);
 await S();
 await p.click('[data-pz="4"]'); await p.waitForTimeout(300); await H('return h.win()'); await p.waitForTimeout(200); r = await H('return g');
 ok('the fifth solved puzzle opens the Deep Pond and says so', r.deepOn && (r.ban + r.banQ.join()).includes('NEW: THE DEEP POND') && r.pzWon && r.st == 'over', r);
 await p.waitForTimeout(900); await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('H on a puzzle end screen opens the Pond Puzzles page', c && r.tab == 'pz' && c.sets == '01,11,20' && r.hSet == 0, {s:c && c.sets, t:r.tab});
 await p.click('[data-set="1"]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the Deep Pond page: eight puzzles, only the first open, its own stars, it fits', c && r.hSet == 1 && c.pzs == '10:1:0,11:0:0,12:0:0,13:0:0,14:0:0,15:0:0,16:0:0,17:0:0' && /Stars: 0 of 24/.test(c.tot) && /Lily Cannon/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.emoji && r.rec.ps == 1, c);
 await S();
 await p.click('[data-pz="10"]'); await p.waitForTimeout(300); r = await H('return g'); const I2 = await H('return h.pzInfo2()');
 ok('the first Deep Pond puzzle starts with its own shots', r.pz == 10 && r.st == 'play' && r.pzLeft == I2[0].s && r.left == 12 && (r.ban + r.banQ.join()).includes('DEEP POND 1: STEPPING STONES'), r);
 await p.waitForTimeout(500); await S();
 let solved = false; for (let tr = 0; tr < 6 && !solved; tr++) { for (let i = 0; i < 12; i++) { r = await H('return g'); if (r.st != 'play') break; await H('const b = h.best(); h.set({aim:b.a}); h.fire(); return 1'); await p.waitForTimeout(250); await idle(); } r = await H('return g'); solved = r.st == 'over' && r.pzWon; if (!solved) { await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(300); } }
 ok('Stepping Stones can be solved with real shots inside its limit', solved && r.pzUsed <= I2[0].s && r.pzStars >= 1, r);
 r = await H('return g'); ok('its stars are kept behind the first ten, the first set is untouched', r.rec.pz[10] == r.pzStars && r.rec.pz.slice(0, 10).join() == '3,2,1,1,3,0,0,0,0,0' && r.rec.pz.length == 26, r.rec);
 await p.waitForTimeout(900); await S(); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space goes on to the second Deep Pond puzzle', r.pz == 11 && r.st == 'play', r);
 await H('h.board([[0,0,null,1,1]]); h.set({pzLeft:2, cur:0, next:1}); const c = h.cell(0, 9); h.aimAt(c.x, c.y); h.fire(); return 1'); await p.waitForTimeout(500); await idle(); r = await H('return g');
 ok('one shot left: LAST SHOT pops up', r.st == 'play' && r.pzLeft == 1 && r.txts.includes('LAST SHOT'), r);
 for (let i = 11; i <= 17; i++) { if (i > 11) { await H('return h.pz(' + i + ')'); await p.waitForTimeout(150); } r = await H('return g'); if (r.pz != i) { ok('Deep Pond puzzle ' + (i - 9) + ' starts', false, r); break; } await H('return h.win()'); await p.waitForTimeout(100); }
 r = await H('return g'); ok('all eight solved: the Lily Cannon is announced, not put on', r.ln.includes('lily1') && r.newLn == 'Lily Cannon' && r.lnch == 'barrel' && r.pz == 17 && r.st == 'over', r);
 await p.waitForTimeout(900); await S(); await p.keyboard.press(' '); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('after the last Deep Pond puzzle Space opens its page (all open, 8 solved)', c && r.hSet == 1 && /Solved: 8 of 8/.test(c.tot) && !/:0:/.test(c.pzs) && c.sh <= c.ch + 1, c);
 ok('puzzles paid nothing and saved nothing', (await tix()) == t0 && (await saved()) == 'null', [await tix(), t0, await saved()]);
 await p.click('[data-set="0"]'); await p.waitForTimeout(200); await p.click('[data-pz="9"]'); await p.waitForTimeout(300); r = await H('return g');
 if (r.pz != 9) { await H('h.pzLeave(); return 1'); for (let i = 5; i <= 9; i++) { await H('return h.pz(' + i + ')'); await p.waitForTimeout(100); if (i < 9) await H('return h.win()'); } }
 await H('return h.win()'); await p.waitForTimeout(1000); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); c = await card(p);
 ok('after the tenth puzzle of the first set Space opens the page (it does not run on into the Deep Pond)', c && r.pz == 9 && r.hSet == 0 && r.tab == 'pz', r);
 await p.click('[data-gp=bp-classic]'); await p.waitForTimeout(300);
 // ---- the normal game saves and loads as before ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H(`h.board([${JSON.stringify(row(13, {0:0, 1:1, 2:0, 3:1}))}]); h.set({cur:2, next:2}); const c = h.cell(0, 8); h.aimAt(c.x, c.y); h.fire(); return 1`); await p.waitForTimeout(1200); r = await H('return g');
 ok('the normal game: a miss counts as before', r.st == 'play' && r.pz == -1 && r.shotsToDrop == r.max - 1 && r.left == 5, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); const sv = JSON.parse(await saved());
 ok('the saved normal game has its ten old fields', sv && Object.keys(sv).sort().join() == 'cur,drop,grid,next,rc,rf,rp,score,shotsToDrop,v' && sv.v == 1, sv);
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(600); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, and the stars, the set and the launchers are still there', r.st == 'ready' && r.resumed && r.left == 5 && r.rec.pz.length == 26 && r.rec.pz.slice(0, 18).every(v => v >= 1) && r.rec.ps === 0 && r.ln.includes('lily1'), r);
 await S();
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('the waiting saved game is handed back unchanged', (await saved()) == JSON.stringify(sv));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.bubble));
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await setRec(q, {bs:900, n:1200, pz:[2,1,1,1,1,0,0,0,0,0,2]}); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.touch && r.deepOn && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 await q.touchscreen.tap(B.x + 210*B.k, B.y + 362*B.k); await q.waitForTimeout(350); c = await card(q);
 ok('phone: How to play opens inside the screen with four tabs on one line', c && c.l >= -1 && c.r <= c.iw + 1 && c.tabs == 'help,pz,rush,ln,med' && c.tabTops == 1 && c.sh <= c.ch + 1, c);
 const tapOn = async sel => { const m = await q.evaluate(s => { const e = document.querySelector(s).getBoundingClientRect(); return [e.left + e.width/2, e.top + e.height/2]; }, sel); await q.touchscreen.tap(m[0], m[1]); await q.waitForTimeout(350); };
 await tapOn('[data-tab=ln]'); c = await card(q); ok('phone: the Launchers page fits', c && c.lns == 'barrel1,log1,reed0,horn0,lily0,ribbon0' && c.sh <= c.ch + 1 && c.okVis, c); if (shot) await q.screenshot({path:shot.replace('.png','-30.png')});
 await tapOn('[data-ln=log]'); r = await HM('return g'); ok('phone: a tap picks the Mossy Log', r.lnch == 'log', r.lnch);
 await tapOn('[data-tab=pz]'); await tapOn('[data-set="1"]'); c = await card(q); ok('phone: the Deep Pond page fits, the second puzzle is open', c && c.pzs.startsWith('10:1:2,11:1:0,12:0:0') && c.sh <= c.ch + 1 && c.okVis, c); if (shot) await q.screenshot({path:shot.replace('.png','-31.png')});
 await tapOn('[data-pz="11"]'); r = await HM('return g'); ok('phone: a tap starts the second Deep Pond puzzle and shoots nothing', r.pz == 11 && r.st == 'play' && !r.shot, r); await q.waitForTimeout(400); if (shot) await q.screenshot({path:shot.replace('.png','-32.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
