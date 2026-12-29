// Games Polish, lap 4: Bounce Up, Classic mode (44z). STAR CATCH (20 stars against a stopwatch, own best time and medals, pays nothing, never saved),
// a fourth card page, H opens and closes the card, Tab walks the card's buttons with a ring, the buttons of the start screen moved up one step.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 900))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bounce; let g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const clean = q => q.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a, pick) => { await q.evaluate(a+`.open('bounce')`); await q.waitForTimeout(1500); if (pick) { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Classic/.test(e.textContent)); x && x.click(); }); await q.waitForTimeout(700); } await clean(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bu-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bu-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && e.offsetParent !== null, $ = s => k.querySelector(s);
   return {sh:k.scrollHeight, ch:k.clientHeight, pg:[0,1,2,3].map(i => vis($('[data-gp=bu-pg' + i + ']')) ? 1 : 0).join(''), t3:$('[data-gp=bu-pg3]').textContent, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     tabs:[0,1,2,3].map(i => Math.round($('[data-gp=bu-tab' + i + ']').getBoundingClientRect().top)), tabR:Math.round($('[data-gp=bu-tab3]').getBoundingClientRect().right), cardR:Math.round(k.getBoundingClientRect().right),
     krec:[...k.querySelectorAll('[data-krec]')].map(e => e.textContent).join('|'), med:$('[data-gp=bu-krec]').dataset.med, lock:$('[data-gp=bu-klock]') ? $('[data-gp=bu-klock]').textContent : '', go:!!$('[data-gp=bu-kgo]'), pic:!!$('[data-gp=bu-kpic]'), rings:k.querySelectorAll('[data-kb]').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bu-card]'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['bounce'] || null)`);
 const tickets = () => p.evaluate(app+'.P.tickets'), live = () => p.evaluate(() => document.body.innerText.match(/Score\s*([\d,]+)/)?.[1]);
 const recRaw = () => p.evaluate(() => localStorage.getItem('wl-bounce-rec'));
 const key = async (k, ms) => { await p.keyboard.press(k); await p.waitForTimeout(ms || 180); };
 // catch stars with the test hook until n are caught (or the catch is over)
 const catchTo = async (q, HQ, n) => { for (let i = 0; i < 80; i++) { const g = await HQ('if (g.st == "play" && g.starN < ' + n + ') h.on("n", true); return {st:g.st, n:g.starN}'); if (g.st != 'play' || g.n >= n) return g; await q.waitForTimeout(110); } return null; };
 // an old record file from before this build
 const OLD = JSON.stringify({bs:900, bh:260, bc:7, c:40, sp:12, r:9, cs:'scarf', db:150, dn:0, tr:'leaf', yb:80, junk:'keep me'});
 await p.evaluate(s => localStorage.setItem('wl-bounce-rec', s), OLD);
 await open(p, app, true);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged and is not rewritten', (await recRaw()) == OLD && r.rec.bs == 900 && r.rec.junk == 'keep me' && r.costume == 'scarf' && r.trailK == 'leaf', r.rec);
 ok('start screen: How to play, Sky Dash, Daily Sky, Star Catch from top to bottom, none over another, all on the board; Star Catch is locked', r.st == 'ready' && r.HB.y + r.HB.h < r.DB.y && r.DB.y + r.DB.h < r.YB.y && r.YB.y + r.YB.h < r.SB.y && r.SB.y + r.SB.h < 560 && r.HB.y > 300 && !r.starOpen && !r.star, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.SB.x + r.SB.w/2, r.SB.y + r.SB.h/2)); await p.waitForTimeout(200); await key('v'); r = await H('return g');
 ok('a click on the locked button or V starts nothing', r.st == 'ready' && !r.star && !(await hasCard(p)), r);
 // H and the ring
 await key('h', 250); c = await card(p); ok('H opens the card on the Rules page', c && c.pg == '1000' && c.rings == 0, c);
 await key('h', 250); ok('H closes it again and no run starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await key('H', 250); ok('a capital H opens it too', await hasCard(p));
 await key('Tab'); r = await H('return g'); ok('Tab puts a ring on the first button of the card', r.foc == 'bu-tab0*' && r.kbFoc, r.foc);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(150); r = await H('return g'); ok('Shift+Tab goes round to Got it', r.foc == 'bu-ok*', r.foc);
 await key('Tab'); await key('Tab'); await key('Enter', 250); c = await card(p); r = await H('return g');
 ok('Enter on the second tab turns the page and the ring stays on that tab', c && c.pg == '0100' && r.foc == 'bu-tab1*' && c.rings == 1, {c, f:r.foc});
 { const seq = []; for (let i = 0; i < 11; i++) { await key('Tab', 90); seq.push((await H('return g.foc'))); }
   ok('Tab walks the open buttons only (locked costumes and trails are skipped) and comes round', seq.join(' ') == 'bu-tab2* bu-tab3* bu-tab4* bu-tab5* co-none* co-scarf* tr-none* tr-leaf* bu-ok* bu-tab0* bu-tab1*', seq); }   /* 46m: a fifth tab (Medals); 48q: a sixth (Sights) */
 await key('Tab', 90); await key('Tab', 90); await key('Tab', 90); await key('Tab', 90); await key('Tab', 90); await key('Enter', 250); r = await H('return g');
 ok('Enter on a costume puts it on and keeps the ring there', r.costume == 'none' && r.foc == 'co-none*' && r.helpOpen && r.rec.cs == 'none', {f:r.foc, cs:r.costume});
 await key('Tab', 90); await key(' ', 250); r = await H('return g'); ok('Space on the next costume works too', r.costume == 'scarf' && r.foc == 'co-scarf*' && r.st == 'ready', {f:r.foc, cs:r.costume});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.mouse.click(...at(B, 240, 40)); await p.waitForTimeout(150); c = await card(p); r = await H('return g'); ok('a mouse press on the card takes the ring away (the card stays)', c && c.rings == 0 && !r.kbFoc, {c, k:r.kbFoc});
 await p.click('[data-gp=bu-tab3]'); await p.waitForTimeout(250); c = await card(p);
 ok('card: four tabs on one line inside the card (a hovered button lifts 2 px)', c && c.tabs.every(t => Math.abs(t - c.tabs[0]) <= 3) && c.tabR <= c.cardR, c);
 ok('card page 4: the Star Catch with a picture, the rules, four records and the reason it is locked; it fits; no emoji', c && c.pg == '0001' && c.pic && /Touch 20 of them/.test(c.t3) && /adds 3 seconds/.test(c.t3) && /60 seconds or less is Silver, 40 or less is Gold/.test(c.t3) && /pays no tickets/.test(c.t3) && c.krec == '-|None yet|0|0' && c.med == '0' && /Opens after your first Sky Dash/.test(c.lock) && !c.go && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 for (const pg of [0, 1, 2]) { await p.click('[data-gp=bu-tab' + pg + ']'); await p.waitForTimeout(200); c = await card(p); ok('card page ' + (pg + 1) + ' still fits', c && c.sh <= c.ch + 1, c); }
 await key('Escape', 250); ok('Escape closes the card first', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'bounce');
 // one Sky Dash opens the Star Catch
 const tk0 = await tickets(), live0 = await live(), sv0 = await saved(p);
 await key('x', 250); await H('h.set({dashT:0.05}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('a finished Sky Dash opens the Star Catch', r.st == 'over' && r.dashOver && r.rec.dn == 1 && r.starOpen, r);
 await H('h.set({overT:0}); return 1'); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const R0 = (await H('return g')).rec;
 await key('v', 300); r = await H('return g');
 ok('V starts the Star Catch: no Parachutes, nothing to save, stars over the platforms, the live score does not move', r.st == 'play' && r.star && !r.dash && !r.daily && r.chutes == 0 && r.starN == 0 && (await H('return h.snapNow()')) === null && (await live()) == live0 && r.lay.some(q => q[3]), r);
 await catchTo(p, H, 3); await p.waitForTimeout(200); r = await H('return g');
 ok('three stars: counted, popped, in the records; coins and springs of the climb do not move', r.starN >= 3 && r.pops.some(s => / \/ 20$/.test(s)) && r.rec.ks == r.starN && r.rec.c == 40 && r.rec.sp == 12 && r.starT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await key(' ', 150); const t1 = (await H('return g')).starT; await p.waitForTimeout(500); r = await H('return g');
 ok('Space pauses it and the stopwatch stands still', r.paused && r.starT == t1, {t1, t:r.starT});
 await key(' ', 100); await H('h.set({cntT:0, starT:50}); return 1'); await catchTo(p, H, 20); await p.waitForTimeout(300); r = await H('return g');
 ok('20 stars end it: a Silver medal for 50-odd seconds, the first best time, one catch finished', r.st == 'over' && r.starOver && r.starN == 20 && r.starMed == 2 && r.starMs >= 50000 && r.starMs <= 60000 && r.rec.kb == r.starMs && r.rec.kn == 1 && !r.newStar, r);
 ok('it paid nothing: tickets, the live score, the saved game, runs, best score and best height are as before', (await tickets()) == tk0 && (await live()) == live0 && (await saved(p)) == sv0 && r.rec.r == R0.r && r.rec.bs == R0.bs && r.rec.bh == R0.bh && r.rec.db == R0.db && r.rec.dn == 1, r.rec);
 await key(' ', 150); r = await H('return g'); ok('the end screen waits 0.7 s (a key at once does nothing)', r.st == 'over' && r.starOver, r);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const kb1 = r.rec.kb;
 await key(' ', 250); r = await H('return g'); ok('Space catches again', r.st == 'play' && r.star && r.starN == 0 && r.starT < 1, r);
 await catchTo(p, H, 20); await p.waitForTimeout(300); r = await H('return g');
 ok('a fast catch: Gold, a new best time (lower)', r.st == 'over' && r.starMed == 3 && r.newStar && r.rec.kb == r.starMs && r.rec.kb < kb1 && r.rec.kn == 2, r);
 const kb2 = r.rec.kb; await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await key('Enter', 250); await H('h.set({starT:70}); h.fall(); return 1'); await p.waitForTimeout(350); r = await H('return g');
 ok('a fall never ends it: back in the sky, 3 seconds more', r.st == 'play' && r.star && r.starT >= 73 && r.starT < 75 && r.pops.includes('+3 s'), r);
 await catchTo(p, H, 20); await p.waitForTimeout(300); r = await H('return g');
 ok('a slow catch is Bronze and does not touch the best time', r.st == 'over' && r.starMed == 1 && !r.newStar && r.rec.kb == kb2 && r.rec.kn == 3, r);
 await p.waitForTimeout(800); await key('v', 250); r = await H('return g'); ok('V on the end screen goes back to the climb', r.st == 'ready' && !r.star && !r.starOver, r);
 await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the card shows the best time, Gold, 3 catches and the stars, with a start button; it fits', c && c.pg == '0001' && c.krec.split('|')[0] == (Math.floor(kb2/100)/10).toFixed(1) + ' s' && c.krec.split('|')[1] == 'Gold' && c.krec.split('|')[2] == '3' && Number(c.krec.split('|')[3]) >= 60 && c.med == '3' && c.go && !c.lock && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await key('Shift+Tab'); await key('Shift+Tab'); r = await H('return g'); ok('Shift+Tab reaches the start button', r.foc == 'bu-kgo*', r.foc);
 await key('Enter', 300); r = await H('return g'); ok('Enter on it starts a Star Catch', r.st == 'play' && r.star && !(await hasCard(p)), r);
 await catchTo(p, H, 2); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const rec1 = JSON.parse(await recRaw());
 ok('closing in the middle saves no game and keeps the records (the junk field of the old file too)', (await saved(p)) == sv0 && rec1.kb == kb2 && rec1.kn == 3 && rec1.ks >= 62 && rec1.junk == 'keep me' && rec1.bs == 900, rec1);
 // the normal climb is as before, and its save survives a reload
 await open(p, app, true); B = await box(p); await key(' ', 250); r = await H('return g'); ok('Space starts the normal climb (not a Star Catch)', r.st == 'play' && !r.star && !r.daily && !r.dash && (await H('return h.snapNow()')) !== null, r);
 await H('h.warp(160); return 1'); await p.waitForTimeout(500); const mid = await H('return g'); ok('the climb scores as before (points for height, the live score moves)', mid.score >= 160 && Number(String(await live()).replace(/,/g, '')) >= 160, mid.score);
 await key('h', 200); await key('v', 200); r = await H('return g'); ok('H and V do nothing during a climb', r.st == 'play' && !r.star && !r.paused && !(await hasCard(p)), r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const s1 = await saved(p);
 ok('closing during the climb saves it with its old fields', s1 && /"plats"/.test(s1) && /"v":1/.test(s1) && !/"star/.test(s1), String(s1).slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved climb and the Star Catch records are still there', r.st == 'ready' && r.skip && r.score >= mid.score && r.rec.kb == kb2 && r.rec.kn == 3 && r.starOpen, r);
 await key("v", 150); const r2 = await H('return g'); ok('a Star Catch cannot start while a saved climb waits', !r2.star && r2.st == 'ready', r2);
 await H('h.help(3); return 1'); await p.waitForTimeout(250); c = await card(p); ok('and the card says why', c && /saved game first/.test(c.lock) && !c.go, c); await key('Escape', 200);
 await p.mouse.click(...at(B, r.SB.x + r.SB.w/2, r.SB.y + r.SB.h/2)); await p.waitForTimeout(1900); r = await H('return g');
 ok('the tap continues the climb instead', !r.star && r.st == 'play' && r.score >= mid.score, r);
 await H('h.set({chutes:0, cntT:0}); h.fall(); return 1'); await p.waitForTimeout(1100); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 // a record file that cannot be read is left alone
 await p.evaluate(() => localStorage.setItem('wl-bounce-rec', '{oops')); await open(p, app, true); await H('h.set({rec:{dn:1}}); h.star(); return 1'); await p.waitForTimeout(200); await catchTo(p, H, 20); await p.waitForTimeout(300);
 ok('a record file that cannot be read is never written over, and the catch still plays', (await recRaw()) == '{oops' && (await H('return g.st')) == 'over');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); ok('still untouched after closing', (await recRaw()) == '{oops');
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app, true); const HQ = mk(q);
   const P = await box(q); let t = await HQ('return g'); await HQ('h.set({rec:{bh:300, dn:1}}); return 1'); await q.waitForTimeout(200); if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   const iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: the Star Catch button is on screen', P.x + (t.SB.x + t.SB.w)*P.k <= iw + 1 && P.y + (t.SB.y + t.SB.h)*P.k <= ih + 1 && P.x + t.SB.x*P.k >= 0, {P, iw, ih});
   await q.touchscreen.tap(...at(P, t.SB.x + t.SB.w/2, t.SB.y + t.SB.h/2)); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: a tap on the button starts the Star Catch', t.st == 'play' && t.star, t);
   await catchTo(q, HQ, 20); await q.waitForTimeout(1200); t = await HQ('return g'); ok('phone: it ends with a medal', t.st == 'over' && t.starOver && t.starMed >= 1, t); if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   await q.touchscreen.tap(...at(P, t.HB.x + t.HB.w/2, t.HB.y + t.HB.h/2)); await q.waitForTimeout(300); await q.tap('[data-gp=bu-tab3]'); await q.waitForTimeout(300); const c2 = await card(q);
   ok('phone: the How to play button opens the card; the Star Catch page fits and the four tabs are on one line', c2 && c2.pg == '0001' && c2.sh <= c2.ch + 1 && c2.tabs.every(x => x == c2.tabs[0]) && c2.tabR <= c2.cardR && c2.go, c2);
   if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
   await q.tap('[data-gp=bu-kgo]'); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: the card\'s button starts it too', t.st == 'play' && t.star, t);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
