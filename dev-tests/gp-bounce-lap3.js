// Games Polish, lap 3: Bounce Up, Classic mode (42y). DAILY SKY (the same sky for everyone each day, own records, pays nothing, never saved, always climbable),
// a third card page, Enter / Space on a focused card button, the HEIGHT pops, a hidden page pauses, balloons.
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
   return {sh:k.scrollHeight, ch:k.clientHeight, p0:vis($('[data-gp=bu-pg0]')), p1:vis($('[data-gp=bu-pg1]')), p2:vis($('[data-gp=bu-pg2]')), t2:$('[data-gp=bu-pg2]').textContent, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     tabs:[0,1,2].map(i => { const r = $('[data-gp=bu-tab' + i + ']').getBoundingClientRect(); return Math.round(r.top); }), tabR:Math.round($('[data-gp=bu-tab2]').getBoundingClientRect().right), cardR:Math.round(k.getBoundingClientRect().right),
     fl:$('[data-gp=bu-yrec]').dataset.fl, yrec:[...k.querySelectorAll('[data-yrec]')].map(e => e.textContent).join('|'), lock:$('[data-gp=bu-ylock]') ? $('[data-gp=bu-ylock]').textContent : '', go:!!$('[data-gp=bu-ygo]'), pic:!!$('[data-gp=bu-dpic]')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bu-card]'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['bounce'] || null)`);
 const tickets = () => p.evaluate(app+'.P.tickets'), live = () => p.evaluate(() => document.body.innerText.match(/Score\s*([\d,]+)/)?.[1]);
 const focus = (q, sel) => q.evaluate(s => document.querySelector(s).focus(), sel);
 await open(p, app, true);
 let B = await box(p), r = await H('return g'), r2;
 ok('start screen: a Daily Sky button under the Sky Dash button, locked (best height 0)', r.st == 'ready' && r.YB && r.YB.y > r.DB.y + r.DB.h && r.YB.y + r.YB.h < 560 && !r.dayOpen && !r.daily, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.YB.x + r.YB.w/2, r.YB.y + r.YB.h/2)); await p.waitForTimeout(200); await p.keyboard.press('c'); await p.waitForTimeout(200); r = await H('return g');
 ok('a click on the locked button or C starts nothing', r.st == 'ready' && !r.daily && !(await hasCard(p)), r);
 await H('h.help(2); return 1'); await p.waitForTimeout(250); let c = await card(p);
 ok('card: three tabs on one line inside the card', c && c.tabs[0] == c.tabs[1] && c.tabs[1] == c.tabs[2] && c.tabR <= c.cardR, c);
 ok('card page 3: the Daily Sky with a picture, the rules, four records and the reason it is locked; it fits', c && c.p2 && !c.p0 && !c.p1 && c.pic && /same places for everybody/.test(c.t2) && /never the only way up/.test(c.t2) && /pays no tickets/.test(c.t2) && /Bronze at height 150, Silver at 350 and Gold at 600/.test(c.t2) && c.fl == '0' && c.yrec == '0|0|0|0' && /Opens when your best height is 300/.test(c.lock) && !c.go && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await focus(p, '[data-gp=bu-tab0]'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p);
 ok('Enter on a focused tab turns the page (the card stays open)', c && c.p0 && !c.p2, c);
 await focus(p, '[data-gp=bu-tab1]'); await p.keyboard.press(' '); await p.waitForTimeout(250); c = await card(p); ok('Space on a focused tab turns the page too, and no run starts under the card', c && c.p1 && (await H('return g.st')) == 'ready', c);
 await focus(p, '[data-gp=bu-ok]'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok('Enter on Got it closes the card, and no run starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(0); return 1'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'bounce');
 // the climb: HEIGHT pops, a hidden page
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.warp(104); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('the climb pops HEIGHT 100 once when you pass it', r.st == 'play' && r.pops.filter(s => s == 'HEIGHT 100').length == 1 && r.hmark == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(1200); await H('h.warp(180); return 1'); await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.evaluate(() => { Object.defineProperty(document, 'hidden', {get:() => true, configurable:true}); }); await H('h.vis(); return 1'); await p.waitForTimeout(100); r = await H('return g');
 await p.evaluate(() => { delete document.hidden; }); await H('h.vis(); return 1');
 ok('a hidden page pauses the climb (and a page that is not hidden does not go on by itself)', r.paused && (await H('return g.paused')) === true, r);
 await p.keyboard.press(' '); await H('h.set({cntT:0, chutes:0}); h.fall(); return 1'); await p.waitForTimeout(1100); r = await H('return g');
 ok('the climb ends as before', r.st == 'over' && !r.dayOver && !r.daily && r.rec.r == 1 && r.rec.bh >= 180, r);
 await H('h.set({rec:{bh:300}, overT:0}); return 1'); await p.waitForTimeout(200);
 const tk0 = await tickets(), live0 = await live(), R0 = (await H('return g')).rec, sv0 = await saved(p);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // the same sky for everyone
 const layA = await H('h.setDay("2026-12-24"); h.day(); return JSON.stringify(h.gp().lay)'); r = await H('return g');
 ok('the Daily Sky starts: no Parachutes, the plain jump, nothing to save, the live score does not move', (await live()) == live0 && r.st == 'play' && r.daily && !r.dash && r.chutes == 0 && r.jumpN == -580 && r.jumpS == -980 && r.dDate == '2026-12-24' && (await H('return h.snapNow()')) === null, r);
 const longA = await H('h.gen(40); return JSON.stringify(h.gp().lay.map(q => [q[0], q[1], q[2], q[3]]))');   /* in one go: gliders move with time */ await H('h.fall(); return 1'); await p.waitForTimeout(300); await H('h.set({overT:0}); return 1');
 const layB = await H('h.day(); return JSON.stringify(h.gp().lay)'); const longB = await H('h.gen(40); return JSON.stringify(h.gp().lay.map(q => [q[0], q[1], q[2], q[3]]))');   /* in one go: gliders move with time */ await H('h.fall(); return 1'); await p.waitForTimeout(300); await H('h.set({overT:0}); return 1');
 ok('the same day gives the same platforms and coins, 52 platforms up', layA == layB && JSON.parse(layA).length == 12 && longA == longB && JSON.parse(longA).length >= 52, {layA:layA.slice(0, 200), layB:layB.slice(0, 200)});
 const layC = await H('h.setDay("2026-12-25"); h.day(); return JSON.stringify(h.gp().lay)');
 ok('another day gives another sky', layC != layA && JSON.parse(layC).length == 12);
 // always climbable: 900 platforms up, the next solid platform is never out of reach and nothing lies on top of something else
 const fair = await H(`h.gen(900); g = h.gp(); const a = g.lay.slice().sort((x, y) => y[1] - x[1]); let worst = 0, sy = null, nb = 0, nm = 0, ns = 0, lap = 0, far = 0; for (let i = 0; i < a.length; i++) { const q = a[i]; if (q[2] == 'b') nb++; else { if (sy != null) worst = Math.max(worst, sy - q[1]); sy = q[1]; } if (q[2] == 'm') nm++; if (q[2] == 's') ns++;
   for (let j = i + 1; j < a.length && a[j][1] > q[1] - 13; j++) { const o = a[j]; if (q[0] < o[0] + o[4] && q[0] + q[4] > o[0]) lap++; } if (i && a[i - 1][1] - q[1] < 30) far++; }
   return {n:a.length, worst, nb, nm, ns, lap, far, reach:g.REACH, top:-a[a.length - 1][1]/10};`);
 ok('900 platforms of a Daily Sky: the next solid platform is never out of reach, with cracked planks, gliders and springs in it, and no platform lies on another', fair.n >= 912 && fair.worst <= fair.reach + .01 && fair.worst > 90 && fair.nb > 40 && fair.nm > 40 && fair.ns > 40 && fair.lap == 0 && fair.far > 5, fair);
 await H('h.fall(); return 1'); await p.waitForTimeout(300); await H('h.set({overT:0}); h.setDay("2026-12-24"); return 1');
 r = await H('return g'); ok('those test climbs were counted as Daily climbs only', r.rec.yn == 3 && r.rec.r == R0.r && r.rec.bs == R0.bs && r.dayOver, r.rec);
 // a climb by key
 await p.keyboard.press('c'); await p.waitForTimeout(150); ok('C on the end screen of a Daily Sky goes back to the climb', (await H('return g.st')) == 'ready' && !(await H('return g.daily')));
 await p.keyboard.press('C'); await p.waitForTimeout(250); r = await H('return g'); ok('C starts the Daily Sky (a capital C too)', r.st == 'play' && r.daily, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.warp(124); return 1'); await p.waitForTimeout(400); await H('h.on("n", true); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('height counts, a coin pops +1 and is not counted in the climb records', r.top >= 124 && r.pops.includes('+1') && (r.rec.c || 0) == (R0.c || 0) && r.coins == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 r2 = null; ok('the HEIGHT pop sits at the edge, away from the coin pop', r.pops.includes('HEIGHT 100') && r.dflag == 0 && r.flags.join() == '150,350,600', r.pops);
 await p.waitForTimeout(1900); await H('h.warp(153); return 1'); await p.waitForTimeout(500); r = await H('return g'); ok('passing height 150 raises the BRONZE FLAG banner', r.dflag == 1 && /BRONZE FLAG/.test(r.banTxt + r.banQ.join()), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7b.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); await p.waitForTimeout(300); r2 = await H('return g'); ok('Space pauses a Daily Sky', r.paused && r.p.y == r2.p.y);
 await p.keyboard.press(' '); await H('h.set({cntT:0}); h.fall(); return 1'); await p.waitForTimeout(250); await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(100); r = await H('return g');
 ok('a fall ends the Daily Sky (no question), a key or tap right then does not skip the end screen', r.st == 'over' && r.dayOver && r.daily && r.overT > 0, r);
 ok('its records: today\'s best, best ever, days and climbs, kept on this device', r.rec.yt >= 124 && r.rec.yb >= 124 && r.rec.yd == '2026-12-24' && r.rec.yk >= 1 && r.rec.yn == 4 && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-bounce-rec'))).yt >= 124, r.rec);
 ok('the Daily Sky paid nothing, scored nothing and saved nothing', (await tickets()) == tk0 && Number(String(await live()).replace(/,/g, '')) <= Number(String(live0).replace(/,/g, '')) && (await saved(p)) == sv0 && r.rec.bs == R0.bs && r.rec.r == R0.r && r.rec.bh == 300 && (r.rec.sp || 0) == (R0.sp || 0), {tk0, t:await tickets(), live0, l:await live()});
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 const yt1 = r.rec.yt; await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g');
 ok('Space climbs it again, with a line at today\'s best', r.st == 'play' && r.daily && r.bestLine == yt1, r);
 await H('h.fall(); return 1'); await p.waitForTimeout(1000); r = await H('return g'); ok('a lower climb keeps today\'s best', r.dayOver && r.rec.yt == yt1 && r.rec.yn == 5 && !r.newDay, r.rec);
 await p.mouse.click(...at(B, r.YB.x + r.YB.w/2, r.YB.y + r.YB.h/2)); await p.waitForTimeout(250); r = await H('return g'); ok('Back to the climb: the start screen again', r.st == 'ready' && !r.dayOver && !r.daily, r);
 // the next day, started from the card by Enter
 await H('h.help(2); return 1'); await p.waitForTimeout(250); c = await card(p); ok('the card shows one flag earned today', c && c.fl == '1', c); if (shot) await p.screenshot({path:shot.replace('.png','-8b.png'), clip:clip(B)}); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await H('h.setDay("2026-12-25"); h.help(2); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the next day: today\'s best is 0 again, best ever is kept, the button is there; the page fits', c && c.p2 && c.go && !c.lock && c.fl == '0' && c.yrec.split('|')[0] == '0' && Number(c.yrec.split('|')[1]) >= 124 && c.yrec.split('|')[3] == '5' && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await focus(p, '[data-gp=bu-ygo]'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('Enter on the focused button starts today\'s sky', r.st == 'play' && r.daily && r.dDate == '2026-12-25' && r.bestLine == 0 && !(await hasCard(p)), r);
 await H('h.warp(60); return 1'); await p.waitForTimeout(400); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const rec1 = JSON.parse(await p.evaluate(() => localStorage.getItem('wl-bounce-rec')));
 ok('closing in the middle of a Daily Sky saves no game but counts its height: a new day, best ever kept', (await saved(p)) == sv0 && rec1.yd == '2026-12-25' && rec1.yt >= 60 && rec1.yt < 124 && rec1.yb >= 124 && rec1.yk == 4 /* the test went 24, 25, 24, 25 */ && rec1.yn == 6, rec1);
 // the normal climb is as before, and its save survives a reload
 await open(p, app, true); B = await box(p); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts the normal climb (not a Daily Sky)', r.st == 'play' && !r.daily && !r.dash && (await H('return h.snapNow()')) !== null, r);
 await H('h.warp(160); return 1'); await p.waitForTimeout(500); const mid = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const s1 = await saved(p);
 ok('closing during the climb saves it with its old fields', s1 && /"plats"/.test(s1) && /"v":1/.test(s1) && !/"daily"/.test(s1), String(s1).slice(0, 120));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload the saved climb and the Daily records are still there', r.st == 'ready' && r.skip && r.score >= mid.score && r.top >= 160 && r.hmark == Math.floor(r.top/100) && r.rec.yb >= 124 && r.rec.yn == 6, r);
 await p.keyboard.press('c'); await p.waitForTimeout(150); await p.mouse.click(...at(B, r.YB.x + r.YB.w/2, r.YB.y + r.YB.h/2)); await p.waitForTimeout(1900); r = await H('return g');
 ok('a Daily Sky cannot start while a saved climb waits (the tap continues the climb)', !r.daily && r.st == 'play' && r.score >= mid.score, r);
 await H('h.set({chutes:0, cntT:0}); h.fall(); return 1'); await p.waitForTimeout(1100); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app, true); const HQ = mk(q);
   const P = await box(q); let t = await HQ('return g'); await HQ('h.set({rec:{bh:300}}); return 1'); await q.waitForTimeout(200); if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   const iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: the Daily Sky button is on screen', P.x + (t.YB.x + t.YB.w)*P.k <= iw + 1 && P.y + (t.YB.y + t.YB.h)*P.k <= ih + 1 && P.x + t.YB.x*P.k >= 0, {P, iw, ih});
   await q.touchscreen.tap(...at(P, t.YB.x + t.YB.w/2, t.YB.y + t.YB.h/2)); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: a tap on the button starts the Daily Sky', t.st == 'play' && t.daily, t);
   await HQ('h.fall(); return 1'); await q.waitForTimeout(1100); await HQ('h.help(2); return 1'); await q.waitForTimeout(300); const c2 = await card(q);
   ok('phone: the Daily Sky page fits and its tabs are on one line', c2 && c2.p2 && c2.sh <= c2.ch + 1 && c2.tabs[0] == c2.tabs[2] && c2.tabR <= c2.cardR && c2.go, c2);
   if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
   await q.tap('[data-gp=bu-ygo]'); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: the card\'s button starts it too', t.st == 'play' && t.daily, t);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
