// Games Polish, lap 5: Bubble Pop (46p). Medals in five places (read from records that were already kept), the Medals page (a fifth card tab), the Ribbon Cannon for
// 6 medal points, a pause for the puzzles (round button or B), B pauses a rush, Give up on the pause screen (G or the button; nothing counted), old record files,
// nothing paid, the save after a reload, the phone.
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
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:J('[data-tab]', e => e.dataset.tab), tabTops:(() => { const t = [...c.querySelectorAll('[data-tab]')].map(e => e.getBoundingClientRect().top); return Math.max(...t) - Math.min(...t) < 4 ? 1 : 2; })(),   /* the picked tab may sit a pixel higher (its thicker border), as before */
     tabW:Math.max(...[...c.querySelectorAll('[data-tab]')].map(e => e.scrollWidth - e.clientWidth)), lns:J('[data-ln]', e => e.dataset.ln + e.dataset.open), meds:J('[data-med]', e => e.dataset.med + e.dataset.lv + e.dataset.on), pts:(c.querySelector('[data-gp=bp-medpts]') || {}).textContent || ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bp-card]'));
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['bubble'] || null)`), rec = () => p.evaluate(() => localStorage.getItem('wl-bubble-rec'));
 const setRec = (q, o) => q.evaluate(s => localStorage.setItem('wl-bubble-rec', s), JSON.stringify(o));
 const again = async o => { await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); if (o) await setRec(p, o); await open(p, app); };
 let B, n = 0; const S = async (q = p) => { n++; if (shot) await q.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:clip(B)}); };
 const row = (len, o) => { const a = Array(len).fill(null); Object.keys(o).forEach(k => a[+k] = o[k]); return a; };
 const idle = async () => { for (let k = 0; k < 40; k++) { if (!(await H('return !!g.shot'))) break; await p.waitForTimeout(50); } };
 /* an arcade toast (an achievement) may lie over the top of the game for a moment: it is taken away before a click there */
 const bare = (q, X, Y) => q.evaluate(([x, y]) => { for (let i = 0; i < 6; i++) { let e = document.elementFromPoint(x, y); if (!e || e.tagName == 'CANVAS') return; while (e.parentElement && getComputedStyle(e).position != 'fixed' && e.parentElement != document.body) e = e.parentElement; e.style.display = 'none'; } }, [X, Y]);
 const at = async (x, y) => { await bare(p, B.x + x*B.k, B.y + y*B.k); await p.mouse.click(B.x + x*B.k, B.y + y*B.k); };
 const TRI = JSON.stringify(row(13, {0:0, 1:0, 5:1, 6:1, 7:2}));
 const pop3 = async () => { await H(`h.board([${TRI}]); h.set({cur:0, next:1}); const c = h.cell(0, 2); h.aimAt(c.x, c.y + 20); h.fire(); return 1`); await p.waitForTimeout(900); await idle(); };
 // ---- an old record file ----
 const OLD = {bs:600, n:40, g:3, sk:'berry', pz:[3,2,1,0,0,0,0,0,0,0]}; await setRec(p, OLD); await open(p, app); B = await box(p); let r = await H('return g');
 ok('an old record file loads as before and is not rewritten', (await rec()) == JSON.stringify(OLD) && r.rec.bs == 600 && r.pzOn && r.rushOn && r.skin == 'plain' && r.lnch == 'barrel', r);
 ok('it holds no medal and no Ribbon Cannon', r.med == 'cl0,dr0,pz0,dp0,ru0' && r.medPts == 0 && r.ln == 'barrel1,log0,reed0,horn0,lily0,ribbon0' && r.MED_NEED == 6, r);
 await p.keyboard.press('h'); await p.waitForTimeout(250); let c = await card(p);
 ok('the card has five tabs on one line, nothing cut off, the first page fits', c && c.tabs == 'help,pz,rush,ln,med' && c.tabTops == 1 && c.tabW <= 0 && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 await S();
 await p.click('[data-tab=med]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('the Medals page: five rows, none held, the Deep Pond row is locked and says why, it fits, no emoji', c && r.tab == 'med' && c.meds == 'cl01,dr01,pz01,dp00,ru01' && /Medal points: 0 of 15/.test(c.pts) && /Normal game: no medal yet/.test(c.txt) && /Best score: 600/.test(c.txt) && /Bronze at 1,000/.test(c.txt) && /Opens when 5 Pond Puzzles are solved/.test(c.txt) && /6 medal points earn the Ribbon Cannon/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 await S();
 for (const t of ['pz', 'rush', 'ln']) { await p.click('[data-tab=' + t + ']'); await p.waitForTimeout(200); c = await card(p); ok('the ' + t + ' page still fits under five tabs', c && c.sh <= c.ch + 1 && c.okVis && c.tabTops == 1 && c.tabW <= 0, c && {...c, txt:''}); if (t != 'ln') await S(); }
 ok('the Launchers page shows six, the Ribbon Cannon locked', c.lns == 'barrel1,log0,reed0,horn0,lily0,ribbon0' && /Earn 6 medal points/.test(c.txt), c.lns);
 await S();
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('h'); await p.waitForTimeout(200);
 const seen = []; for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); const f = await H('return g.foc'); seen.push(f.tab); } ok('Tab walks the five tabs', seen.join() == 'help,pz,rush,ln,med', seen);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); ok('Enter on the Medals tab opens its page and keeps the ring', r.tab == 'med' && r.foc.tab == 'med' && r.foc.fv, r.foc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- a medal earned in the normal game ----
 await again({bs:990, n:40, g:3}); B = await box(p); const t0 = await tix(); await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({score:980}); return 1'); await pop3(); r = await H('return g');
 ok('a best score of 1,000 earns Bronze at once: a banner, and the score rule is the old one', r.score == 1010 && r.med.startsWith('cl1') && (r.ban + r.banQ.join()).includes('BRONZE MEDAL: NORMAL GAME') && r.newMed == 'Bronze medal: Normal game' && r.st == 'play', r);
 await p.waitForTimeout(300); await S();
 await pop3(); r = await H('return g'); ok('it is said once', [r.ban].concat(r.banQ).filter(x => x.includes('BRONZE MEDAL')).length <= 1, r);
 ok('the record file gained no medal field', Object.keys(JSON.parse(await rec()) || r.rec).every(k => ['bs','n','g','bp','bf','cl','sk','ln','pz','pg','ps','tb','ts','tm','tg'].includes(k)), await rec());
 await H('h.set({shots:1, drop:30}); h.board([[0,1,0,1]]); h.set({cur:2}); const c = h.cell(0, 8); h.aimAt(c.x, c.y); h.fire(); return 1'); await p.waitForTimeout(1600); r = await H('return g');
 ok('the game ends as before and its end screen has the medal line', r.st == 'over' && r.newMed == 'Bronze medal: Normal game', r); await S();
 // ---- six medal points from old records: the Ribbon Cannon ----
 await again({bs:6500, bf:13, tb:40, tm:1, tg:2, g:9}); B = await box(p); r = await H('return g');
 ok('old records give medals and the Ribbon Cannon, which is not put on by itself', r.med == 'cl3,dr2,pz0,dp0,ru1' && r.medPts == 6 && r.ln.endsWith('ribbon1') && r.lnch == 'barrel', r);
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab=med]'); await p.waitForTimeout(250); c = await card(p);
 ok('the Medals page shows them: gold, silver, bronze, 6 points, the cannon is yours', c && c.meds == 'cl31,dr21,pz01,dp00,ru11' && /Medal points: 6 of 15/.test(c.pts) && /Normal game: Gold/.test(c.txt) && /as good as it gets/.test(c.txt) && /Big drop: Silver/.test(c.txt) && /Gold at 20/.test(c.txt) && /Pond Rush: Bronze/.test(c.txt) && /Silver at 70/.test(c.txt) && /The Ribbon Cannon is yours/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c);
 await S();
 await p.click('[data-tab=ln]'); await p.waitForTimeout(200); await p.click('[data-ln=ribbon]'); await p.waitForTimeout(250); r = await H('return g'); c = await card(p);
 ok('picking the Ribbon Cannon puts it on and saves it', r.lnch == 'ribbon' && JSON.parse(await rec()).ln == 'ribbon' && c.sh <= c.ch + 1, r.lnch); await S();
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(350); await H('h.set({aim:-1.1}); return 1'); await p.waitForTimeout(120); await S(); await H('h.fire(); return 1'); await p.waitForTimeout(700); await idle(); r = await H('return g');
 ok('the Ribbon Cannon shoots like any other', r.st == 'play' && !r.shot && r.lnch == 'ribbon', r.st);
 await p.keyboard.press('b'); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g'); ok('B and G do nothing in the normal game', r.st == 'play' && !r.paused && !r.gave, r);
 // ---- the cannon earned while playing ----
 await again({bs:5990, sk:'lantern', bf:12, tb:40, tm:1, tg:2, g:9}); B = await box(p); await resume(p); await p.waitForTimeout(400); r = await H('return g');
 ok('five points: no cannon yet', r.medPts == 5 && r.ln.endsWith('ribbon0'), r);
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.set({score:5990}); return 1'); await pop3(); r = await H('return g'); const said = r.ban + r.banQ.join();
 ok('the sixth point announces Gold and the Ribbon Cannon, and leaves the launcher alone', r.medPts == 6 && said.includes('GOLD MEDAL: NORMAL GAME') && said.includes('NEW LAUNCHER: RIBBON CANNON') && r.newLn == 'Ribbon Cannon' && r.lnch != 'ribbon', r);
 await H('h.set({shots:1, drop:30}); h.board([[0,1,0,1]]); h.set({cur:2}); const c = h.cell(0, 8); h.aimAt(c.x, c.y); h.fire(); return 1'); await p.waitForTimeout(1600); r = await H('return g'); ok('that game ends with both lines waiting for its end screen', r.st == 'over' && r.newLn == 'Ribbon Cannon' && r.newMed == 'Gold medal: Normal game', r); await S();
 // ---- a puzzle: pause, go on, give up ----
 await again({bs:600, n:40, g:3, pz:[3,3,2,1,0,0,0,0,0,0]}); B = await box(p); r = await H('return g'); ok('nine puzzle stars: no puzzle medal yet', r.med == 'cl0,dr0,pz0,dp0,ru0' && !r.skipW, r);
 const t1 = await tix(), rec1 = JSON.parse(await rec()); await H('return h.pz(0)'); await p.waitForTimeout(400); r = await H('return g'); const left0 = r.pzLeft;
 ok('a puzzle starts', r.pz == 0 && r.st == 'play' && left0 > 0, r);
 await S();
 await H('h.blur(); h.vis(); return 1'); r = await H('return g'); ok('leaving the window does not pause a puzzle (nothing moves in it)', !r.paused);
 await p.keyboard.press('b'); await p.waitForTimeout(150); r = await H('return g'); ok('B pauses a puzzle', r.paused && r.st == 'play' && r.pzLeft == left0, r);
 await p.waitForTimeout(450); await S();
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space goes on and shoots nothing', !r.paused && r.pzLeft == left0 && !r.shot, r);
 await at(r.PZ_PAUSE.x, r.PZ_PAUSE.y); await p.waitForTimeout(150); r = await H('return g'); ok('the round button pauses it and shoots nothing', r.paused && r.pzLeft == left0 && !r.shot, r);
 await p.keyboard.press('g'); await p.waitForTimeout(100); r = await H('return g'); ok('G in the first third of a second is not taken (a guard)', r.paused && !r.gave, r);
 await p.waitForTimeout(450); await p.keyboard.press('B'); await p.waitForTimeout(150); r = await H('return g'); ok('a capital B goes on', !r.paused && r.st == 'play');
 await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g'); ok('G does nothing while the puzzle is not paused', r.st == 'play' && !r.gave);
 await p.keyboard.press('b'); await p.waitForTimeout(500); await p.keyboard.press('G'); await p.waitForTimeout(80); await p.keyboard.press('G'); await p.waitForTimeout(200); r = await H('return g');
 ok('G on the pause screen gives the puzzle up: its end screen, no stars changed', r.gave && r.st == 'over' && !r.paused && !r.pzWon && r.pz == 0 && r.rec.pz.join() == '3,3,2,1,0,0,0,0,0,0', r);
 await p.waitForTimeout(300); await S();
 await p.waitForTimeout(500); await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('H there opens the Puzzles page', c && r.tab == 'pz', r.tab); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space starts the same puzzle again', r.pz == 0 && r.st == 'play' && !r.gave && r.pzLeft == left0, r);
 await at(r.PZ_PAUSE.x, r.PZ_PAUSE.y); await p.waitForTimeout(500); for (let i = 0; i < 2; i++) await at(r.GB.x + r.GB.w/2, r.GB.y + r.GB.h/2); await p.waitForTimeout(200); r = await H('return g'); ok('the Give up button does the same', r.gave && r.st == 'over', r);
 await p.waitForTimeout(700); await H('return h.pz(4)'); await p.waitForTimeout(300); await H('return h.win()'); await p.waitForTimeout(200); r = await H('return g');
 ok('a solved puzzle that brings the stars to 12 earns the Pond Puzzles Bronze, with its end screen line', r.pzWon && r.med.includes('pz1') && r.newMed == 'Bronze medal: Pond Puzzles' && r.rec.pz[4] == 3, r);
 await p.waitForTimeout(900); await S();
 // ---- a rush: B pauses, give up counts nothing ----
 await H('h.pzLeave(); return 1'); await p.waitForTimeout(200); await H('return h.rush()'); await p.waitForTimeout(300); await H('const b = h.best(); h.set({aim:b.a}); h.fire(); return 1'); await p.waitForTimeout(500); await idle(); await H('h.set({rBub:50}); return 1'); r = await H('return g'); const rT0 = r.rT;
 ok('a rush runs', r.rush && r.st == 'play' && r.rGo, r);
 await p.keyboard.press('b'); await p.waitForTimeout(600); r = await H('return g'); const rT1 = r.rT; await p.waitForTimeout(400); r = await H('return g');
 ok('B pauses the rush and the clock stands still', r.paused && r.rT == rT1 && rT1 <= rT0, [rT0, rT1, r.rT]); await S();
 await p.keyboard.press('b'); await p.waitForTimeout(300); r = await H('return g'); ok('B goes on', !r.paused && r.rT < rT1, r.rT);
 await H('h.blur(); return 1'); r = await H('return g'); ok('leaving the window still pauses a rush', r.paused);
 await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(200); r = await H('return g');
 ok('giving a rush up counts nothing: no best, no medal', r.gave && r.st == 'over' && r.rush && !r.rec.tb && !r.rec.tm && !r.rec.ts && r.med.endsWith('ru0'), r);
 await p.waitForTimeout(300); await S();
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space starts a new rush', r.rush && r.st == 'play' && !r.gave && r.rBub == 0, r);
 await H('const b = h.best(); h.set({aim:b.a}); h.fire(); return 1'); await p.waitForTimeout(500); await idle(); await H('h.set({rBub:36, rT:.05}); return 1'); await p.waitForTimeout(600); r = await H('return g');
 ok('a rush that ends by the clock counts as before and gives the Pond Rush Bronze', r.st == 'over' && !r.gave && r.rec.tm == 1 && r.rec.tb >= 36 && r.med.endsWith('ru1') && r.ln.includes('horn1'), r);
 ok('puzzles, the rush and the medals paid nothing and saved nothing', (await tix()) == t1 && (await saved()) == 'null', [await tix(), t1, await saved()]);
 const rec2 = JSON.parse(await rec()); ok('records only went up', ['bs','n','g'].every(k => (rec2[k] || 0) >= (rec1[k] || 0)) && rec2.pz.every((v, i) => v >= (rec1.pz[i] || 0)), [rec1, rec2]);
 await p.waitForTimeout(800); await H('h.help(); return 1'); await p.waitForTimeout(200); await p.click('[data-gp=bp-classic]'); await p.waitForTimeout(300);
 // ---- the normal game saves and loads as before ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); await H(`h.board([${JSON.stringify(row(13, {0:0, 1:1, 2:0, 3:1}))}]); h.set({cur:2, next:2}); const c = h.cell(0, 8); h.aimAt(c.x, c.y); h.fire(); return 1`); await p.waitForTimeout(1200); r = await H('return g');
 ok('the normal game: a miss counts as before', r.st == 'play' && r.pz == -1 && !r.rush && r.shotsToDrop == r.max - 1 && r.left == 5, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); const sv = JSON.parse(await saved());
 ok('the saved normal game has its ten old fields', sv && Object.keys(sv).sort().join() == 'cur,drop,grid,next,rc,rf,rp,score,shotsToDrop,v' && sv.v == 1, sv);
 await p.reload(); await p.waitForTimeout(2500); await open(p, app); await resume(p); await p.waitForTimeout(600); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, and the stars and medals are still there', r.st == 'ready' && r.resumed && r.left == 5 && r.rec.pz[4] == 3 && r.med == 'cl0,dr0,pz1,dp0,ru1' && r.medPts == 2, r);
 await S();
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); ok('the waiting saved game is handed back unchanged', (await saved()) == JSON.stringify(sv));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.bubble));
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await setRec(q, {bs:3100, bf:7, n:1200, pz:[2,1,1,1,1,0,0,0,0,0,2]}); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen', r.touch && r.deepOn && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 await q.touchscreen.tap(B.x + 210*B.k, B.y + 362*B.k); await q.waitForTimeout(350); c = await card(q);
 ok('phone: How to play opens inside the screen with five tabs on one line', c && c.l >= -1 && c.r <= c.iw + 1 && c.tabs == 'help,pz,rush,ln,med' && c.tabTops == 1 && c.tabW <= 0 && c.sh <= c.ch + 1, c);
 const tapOn = async sel => { const m = await q.evaluate(s => { const e = document.querySelector(s).getBoundingClientRect(); return [e.left + e.width/2, e.top + e.height/2]; }, sel); await q.touchscreen.tap(m[0], m[1]); await q.waitForTimeout(350); };
 await tapOn('[data-tab=med]'); c = await card(q); ok('phone: the Medals page fits', c && c.meds == 'cl21,dr11,pz01,dp01,ru01' && /Medal points: 3 of 15/.test(c.pts) && c.sh <= c.ch + 1 && c.okVis && c.l >= -1 && c.r <= c.iw + 1, c); if (shot) await q.screenshot({path:shot.replace('.png','-30.png')});
 for (const t of ['pz', 'rush', 'ln']) { await tapOn('[data-tab=' + t + ']'); c = await card(q); ok('phone: the ' + t + ' page fits', c && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]); }
 await tapOn('[data-tab=pz]'); await tapOn('[data-pz="1"]'); r = await HM('return g'); ok('phone: a tap starts a puzzle and shoots nothing', r.pz == 1 && r.st == 'play' && !r.shot, r); const lf = r.pzLeft;
 await bare(q, B.x + r.PZ_PAUSE.x*B.k, B.y + r.PZ_PAUSE.y*B.k); await q.touchscreen.tap(B.x + r.PZ_PAUSE.x*B.k, B.y + r.PZ_PAUSE.y*B.k); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: a tap on the round button pauses it and shoots nothing', r.paused && r.pzLeft == lf && !r.shot, r); if (shot) await q.screenshot({path:shot.replace('.png','-31.png')});
 await q.touchscreen.tap(B.x + 210*B.k, B.y + 150*B.k); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap elsewhere goes on and shoots nothing', !r.paused && r.pzLeft == lf && !r.shot, r);
 await q.touchscreen.tap(B.x + r.PZ_PAUSE.x*B.k, B.y + r.PZ_PAUSE.y*B.k); await q.waitForTimeout(500); for (let i = 0; i < 2; i++) await q.touchscreen.tap(B.x + (r.GB.x + r.GB.w/2)*B.k, B.y + (r.GB.y + r.GB.h/2)*B.k); await q.waitForTimeout(300); r = await HM('return g');
 ok('phone: a tap on Give up leaves the puzzle', r.gave && r.st == 'over' && r.pz == 1, r); if (shot) await q.screenshot({path:shot.replace('.png','-32.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
