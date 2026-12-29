// Games Polish, lap 5: Bounce Up, Classic mode (46m). MEDALS in five places read from the records players already have (nothing new is stored),
// a Medals button and a fifth card page, the Laurel costume for 6 medal points, Give up on the pause screen of a Sky Dash or a Star Catch.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 900))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bounce; let g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const clean = q => q.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); });
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a, pick) => { await q.evaluate(a+`.open('bounce')`); await q.waitForTimeout(1500); if (pick) { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Classic/.test(e.textContent)); x && x.click(); }); await q.waitForTimeout(700); } await clean(q); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bu-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bu-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && e.offsetParent !== null, $ = s => k.querySelector(s), la = $('[data-gp=bu-laurel]');
   return {sh:k.scrollHeight, ch:k.clientHeight, pg:[0,1,2,3,4].map(i => vis($('[data-gp=bu-pg' + i + ']')) ? 1 : 0).join(''), t4:$('[data-gp=bu-pg4]').textContent, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     tabs:[0,1,2,3,4].map(i => Math.round($('[data-gp=bu-tab' + i + ']').getBoundingClientRect().top)), tabH:[0,1,2,3,4].map(i => Math.round($('[data-gp=bu-tab' + i + ']').getBoundingClientRect().height)), tabR:Math.round($('[data-gp=bu-tab4]').getBoundingClientRect().right), cardR:Math.round(k.getBoundingClientRect().right),
     rows:[...k.querySelectorAll('[data-md]')].map(e => e.dataset.md + ':' + e.dataset.m + ':' + e.dataset.v + ':' + e.querySelector('[data-got]').textContent).join('|'), tiers:[...k.querySelectorAll('[data-tier]')].map(e => e.textContent).join('|'),
     pts:$('[data-gp=bu-mpts]').dataset.pts, ptsT:$('[data-gp=bu-mpts]').textContent, la:la && {open:la.dataset.open, on:la.dataset.on, live:la.dataset.live || '', t:la.textContent}, rings:k.querySelectorAll('[data-kb]').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bu-card]'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['bounce'] || null)`);
 const tickets = () => p.evaluate(app+'.P.tickets'), live = () => p.evaluate(() => document.body.innerText.match(/Score\s*([\d,]+)/)?.[1]);
 const recRaw = () => p.evaluate(() => localStorage.getItem('wl-bounce-rec'));
 const key = async (k, ms) => { await p.keyboard.press(k); await p.waitForTimeout(ms || 180); };
 const catchTo = async (q, HQ, n) => { for (let i = 0; i < 80; i++) { const g = await HQ('if (g.st == "play" && g.starN < ' + n + ') h.on("n", true); return {st:g.st, n:g.starN}'); if (g.st != 'play' || g.n >= n) return g; await q.waitForTimeout(110); } return null; };
 // fall with no Parachute and get to the end screen (answers nothing: Learning is off in the test save)
 const fallOut = async () => { await H('h.set({chutes:0, cntT:0}); h.fall(); return 1'); await p.waitForTimeout(1300); };
 // an old record file from before this build
 const OLDO = {bs:900, bh:260, bc:7, c:40, sp:12, r:9, cs:'scarf', db:150, dn:1, tr:'leaf', yb:80, junk:'keep me'}, OLD = JSON.stringify(OLDO);
 await p.evaluate(s => localStorage.setItem('wl-bounce-rec', s), OLD);
 await open(p, app, true);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged and is not rewritten; three bronze medals come from the old bests', (await recRaw()) == OLD && r.rec.junk == 'keep me' && r.costume == 'scarf' && r.md.join('') == '11100' && r.mpts == 3 && !r.newMd, {md:r.md, rec:r.rec});
 ok('the limits: score 300 / 1,000 / 2,500, height 200 / 500 / 1,000, dash 100 / 250 / 400, the Daily Sky is its three flags', r.MDS.length == 5 && r.MDS[0].lim.join() == '300,1000,2500' && r.MDS[1].lim.join() == '200,500,1000' && r.MDS[2].lim.join() == '100,250,400' && r.MDS[3].lim.join() == r.flags.join() && r.MDS[4].lo == 1 && r.LAUREL_NEED == 6, r.MDS);
 ok('start screen: Medals, How to play, Sky Dash, Daily Sky, Star Catch from top to bottom, none over another, all on the board', r.st == 'ready' && r.MB.y > 300 && r.MB.y + r.MB.h < r.HB.y && r.HB.y + r.HB.h < r.DB.y && r.DB.y + r.DB.h < r.YB.y && r.YB.y + r.YB.h < r.SB.y && r.SB.y + r.SB.h < 560, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(300); c = await card(p);
 ok('the Medals button opens the card on the Medals page', c && c.pg == '00001', c);
 ok('Medals page: 3 points of 15, five rows with their medal and record, every limit named, no emoji, it fits', c && c.pts == '3' && /Medal points: 3 of 15/.test(c.ptsT) && c.rows == 's:1:900:Bronze|h:1:260:Bronze|d:1:150:Bronze|y:0:80:None yet|k:0:0:None yet' && /Bronze 300 .* Silver 1,000 .* Gold 2,500/.test(c.tiers) && /any finished catch .* Silver 60 s .* Gold 40 s/.test(c.tiers) && /Bronze 150 .* Silver 350 .* Gold 600/.test(c.tiers) && /pay no tickets/.test(c.t4) && !c.emoji && c.sh <= c.ch + 1, c);
 ok('five tabs on one line inside the card, none wrapped', c && c.tabs.every(t => Math.abs(t - c.tabs[0]) <= 3) && c.tabH.every(x => Math.abs(x - c.tabH[0]) <= 2) && c.tabR <= c.cardR, c);
 ok('the Laurel is shut and says what it needs', c && c.la && c.la.open == '0' && !c.la.live && /6 medal points/.test(c.la.t) && /You have 3/.test(c.t4), c && c.la);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=bu-laurel]', {force:true}); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut Laurel does nothing', r.costume == 'scarf' && r.rec.cs == 'scarf' && (await recRaw()) == OLD, r.costume);
 { const seq = []; for (let i = 0; i < 8; i++) { await key('Tab', 90); seq.push((await H('return g.foc'))); }
   ok('Tab walks the five tabs and Got it; the shut Laurel is skipped', seq.join(' ') == 'bu-tab0* bu-tab1* bu-tab2* bu-tab3* bu-tab4* bu-tab5* bu-ok* bu-tab0*', seq); }   /* 48q: a sixth tab (Sights) */
 for (const pg of [0, 1, 2, 3]) { await p.click('[data-gp=bu-tab' + pg + ']'); await p.waitForTimeout(200); c = await card(p); ok('card page ' + (pg + 1) + ' still fits', c && c.sh <= c.ch + 1 && c.pg[pg] == '1', c); }
 await key('Escape', 250); ok('Escape closes the card first', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'bounce');
 // a climb: the height medal is said once, written at once, nothing new is stored
 await key(' ', 250); await H('h.warp(520); return 1'); await p.waitForTimeout(500); r = await H('return g');
 const said = s => [r.banTxt, ...r.banQ].includes(s);
 ok('climbing past height 500: SILVER MEDAL: HIGH CLIMB is said, the score still counts a point a step', r.st == 'play' && r.md.join('') == '12100' && said('SILVER MEDAL: HIGH CLIMB') && r.newMd == 'Silver medal: High Climb' && r.score >= 515 && r.score < 560, {b:r.banTxt, q:r.banQ, md:r.md, s:r.score});
 { const o = JSON.parse(await recRaw()); ok('it is on the device at once, with no new field', o.bh >= 515 && Object.keys(o).sort().join() == Object.keys(OLDO).sort().join() && o.junk == 'keep me', o); }
 await p.waitForTimeout(4500); await H('h.warp(560); return 1'); await p.waitForTimeout(400); r = await H('return g'); ok('a medal already held is not said again', !(r.banT > 0 && r.banTxt == 'SILVER MEDAL: HIGH CLIMB') && !r.banQ.includes('SILVER MEDAL: HIGH CLIMB') && r.newMdN == 1, {b:r.banTxt, t:r.banT, q:r.banQ, n:r.newMdN});
 await fallOut(); r = await H('return g');
 ok('the end screen names it', r.st == 'over' && r.mline == 'New silver medal: High Climb' && !r.laurelNew, r.mline);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(300); await key(' ', 250); await H('h.warp(100); return 1'); await p.waitForTimeout(300); r = await H('return g'); ok('the next climb starts with no medal line', r.st == 'play' && r.mline == '' && r.newMd == '', r.mline);
 await key(' ', 200); await key('g', 250); r = await H('return g'); ok('G on the pause screen of a normal climb does nothing (no Give up there)', r.st == 'play' && r.paused && !r.dash && !r.star, r);
 await key(' ', 100); await H('h.set({cntT:0}); return 1'); await fallOut(); await p.waitForTimeout(2500);
 // Sky Dash: silver, and Give up
 const tk0 = await tickets(), live0 = await live(), sv0 = await saved(p);
 await key('x', 250); await H('h.warp(260); return 1'); await p.waitForTimeout(350); await H('h.set({dashT:0.05}); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('a Sky Dash to height 260 brings the silver dash medal (5 points: no Laurel yet)', r.st == 'over' && r.dashOver && r.md.join('') == '12200' && r.mpts == 5 && r.mline == 'New silver medal: Sky Dash' && r.costume == 'scarf' && r.rec.dn == 2, r); const db1 = r.rec.db;
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await key(' ', 250); await H('h.warp(300); return 1'); await p.waitForTimeout(300); await key('g', 200); r = await H('return g'); ok('G does nothing while the dash is running', r.st == 'play' && r.dash && !r.paused, r);
 await key(' ', 250); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); r = await H('return g');
 await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(300); await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(300); r = await H('return g');   /* 48q: Give up asks twice */
 ok('paused dash: the Give up button goes back to the start screen and counts nothing (best 260, 2 dashes)', r.st == 'ready' && !r.dash && !r.dashOver && !r.paused && r.rec.db == db1 && db1 >= 250 && r.rec.dn == 2 && r.mline == '', {db1, rec:r.rec, st:r.st, m:r.mline});
 ok('giving up paid nothing and saved no game', (await tickets()) == tk0 && (await saved(p)) == sv0, {tk0, t:await tickets(), sv0, s:await saved(p)});
 await p.waitForTimeout(500);
 // Star Catch: give up with G, then silver and the Laurel
 await key('v', 300); await catchTo(p, H, 3); await p.waitForTimeout(150); await key(' ', 200); await key('G', 300); await key('G', 300); r = await H('return g');   /* 48q: twice */
 ok('paused Star Catch: G gives up, no catch is counted and there is no best time', r.st == 'ready' && !r.star && !r.starOver && !r.rec.kn && !r.rec.kb && r.rec.ks >= 3, r.rec);
 await p.waitForTimeout(500); await key('v', 300); await H('h.set({starT:50}); return 1'); await catchTo(p, H, 20); await p.waitForTimeout(300); r = await H('return g');
 ok('a 50 second catch: silver, 7 medal points, the Laurel is earned and put on', r.st == 'over' && r.starOver && r.starMed == 2 && r.md.join('') == '12202' && r.mpts == 7 && r.laurelNew && r.costume == 'laurel' && r.rec.cs == 'laurel' && /^New silver medal: Star Catch .* new costume: Laurel$/.test(r.mline), r);
 ok('side games paid nothing: tickets and the saved game are as before, the live score stayed at the 0 of the start screen', (await tickets()) == tk0 && (await live()) == '0' && (await saved(p)) == sv0, {tk0, t:await tickets(), live0, l:await live()});
 { const o = JSON.parse(await recRaw()), known = [...Object.keys(OLDO), 'kb', 'kn', 'ks']; ok('the record file has only fields it could have before this build', Object.keys(o).every(k => known.includes(k)) && o.cs == 'laurel' && o.junk == 'keep me', o); }
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await key('v', 250);   // back to the climb
 // Daily Sky: bronze
 await H('h.setDay("2026-12-27"); h.day(); return 1'); await p.waitForTimeout(200); await H('h.warp(170); return 1'); await p.waitForTimeout(350); await H('h.fall(); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('a Daily Sky to height 170 brings the bronze medal', r.st == 'over' && r.dayOver && r.md.join('') == '12212' && r.mline == 'New bronze medal: Daily Sky' && !r.laurelNew, r);
 await p.waitForTimeout(800); await key('c', 250); r = await H('return g'); ok('back on the start screen', r.st == 'ready' && !r.daily, r.st);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // the card: the Laurel is open, on, can be taken off and put on again
 await H('h.help(4); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('Medals page: 8 points, the Laurel is open and on; it fits', c && c.pts == '8' && c.la.open == '1' && c.la.on == '1' && c.la.live && /Laurel costume is on/.test(c.t4) && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=bu-tab1]'); await p.waitForTimeout(200); await p.click('[data-co=cap]', {force:true}); await p.waitForTimeout(150); await p.click('[data-co=scarf]'); await p.waitForTimeout(200); r = await H('return g');
 ok('another costume can be picked (a shut one still cannot)', r.costume == 'scarf' && r.rec.cs == 'scarf', r.costume);
 await p.click('[data-gp=bu-tab4]'); await p.waitForTimeout(200); c = await card(p); ok('the page then says how to wear it', c && c.la.on == '0' && /Press the Laurel to wear it/.test(c.t4), c);
 { let f = ''; for (let i = 0; i < 8 && f != 'bu-laurel*'; i++) { await key('Tab', 90); f = await H('return g.foc'); } await key('Enter', 250); r = await H('return g');
   ok('Tab reaches the open Laurel and Enter puts it on, the ring stays', f == 'bu-laurel*' && r.costume == 'laurel' && r.rec.cs == 'laurel' && r.foc == 'bu-laurel*' && r.helpOpen, {f, c:r.costume, foc:r.foc}); }
 await key('Escape', 250);
 // the saved climb and a reload
 await key(' ', 250); await H('h.warp(160); return 1'); await p.waitForTimeout(500); const m0 = await H('return g');
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const s1 = await saved(p);
 ok('closing during the climb saves it with its old fields only', s1 && Object.keys(JSON.parse(s1)).sort().join() == 'camY,chutes,coins,jumpN,jumpS,p,plats,saves,score,springs,top,v', String(s1).slice(0, 160));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload: the saved climb, the medals and the Laurel are there, and nothing is announced again', r.st == 'ready' && r.skip && r.score >= m0.score && r.md.join('') == '12212' && r.costume == 'laurel' && r.newMd == '' && r.mline == '', r);
 await p.mouse.click(...at(B, ...mid(r.MB))); await p.waitForTimeout(300); c = await card(p); ok('the Medals button works over a saved game too', c && c.pg == '00001' && c.pts == '8', c); await key('Escape', 200);
 await key(' ', 1900); r = await H('return g'); ok('Space continues the climb', r.st == 'play' && r.score >= m0.score && !r.star && !r.dash, r);
 await fallOut(); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 // a record file that cannot be read is left alone
 await p.evaluate(() => localStorage.setItem('wl-bounce-rec', '{oops')); await open(p, app, true); B = await box(p); r = await H('return g');
 ok('a record file that cannot be read gives no medals', r.recBad && r.mpts == 0, r.md);
 await key(' ', 250); await H('h.warp(520); return 1'); await p.waitForTimeout(400); await fallOut();
 ok('and is never written over, even when a medal is reached', (await recRaw()) == '{oops' && (await H('return g.st')) == 'over');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); ok('still untouched after closing', (await recRaw()) == '{oops');
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app, true); const HQ = mk(q);
   const P = await box(q); await HQ('h.set({rec:{bs:2600, bh:1000, db:400, dn:3, yb:600, kb:39000, kn:1}}); return 1'); await q.waitForTimeout(250); let t = await HQ('return g'); if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   const iw = await q.evaluate(() => innerWidth), ih = await q.evaluate(() => innerHeight);
   ok('phone: all gold is 15 points and records set by the test are not announced', t.mpts == 15 && t.md.join('') == '33333' && t.newMd == '', t.md);
   ok('phone: the Medals button is on screen', P.x + (t.MB.x + t.MB.w)*P.k <= iw + 1 && P.y + (t.MB.y + t.MB.h)*P.k <= ih + 1 && P.x + t.MB.x*P.k >= 0 && P.y + t.MB.y*P.k >= 0, {P, iw, ih});
   await q.touchscreen.tap(...at(P, ...mid(t.MB))); await q.waitForTimeout(400); const c2 = await card(q);
   ok('phone: a tap opens the Medals page; it fits and the five tabs are on one line', c2 && c2.pg == '00001' && c2.pts == '15' && c2.sh <= c2.ch + 1 && c2.tabs.every(x => Math.abs(x - c2.tabs[0]) <= 1) && c2.tabH.every(x => Math.abs(x - c2.tabH[0]) <= 2) && c2.tabR <= c2.cardR && c2.la.open == '1', c2);
   if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
   await q.tap('[data-gp=bu-laurel]'); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: a tap puts the Laurel on', t.costume == 'laurel', t.costume);
   for (const pg of [0, 1]) { await q.tap('[data-gp=bu-tab' + pg + ']'); await q.waitForTimeout(250); const c3 = await card(q); ok('phone: card page ' + (pg + 1) + ' still fits', c3 && c3.sh <= c3.ch + 1, c3); }
   await q.tap('[data-gp=bu-ok]'); await q.waitForTimeout(300);
   await HQ('h.star(); return 1'); await q.waitForTimeout(300); await catchTo(q, HQ, 2); t = await HQ('return g'); await q.touchscreen.tap(...at(P, t.PB.x, t.PB.y)); await q.waitForTimeout(300); t = await HQ('return g');
   ok('phone: the round button pauses the Star Catch', t.st == 'play' && t.star && t.paused, t); if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
   await q.touchscreen.tap(...at(P, ...mid(t.GB))); await q.waitForTimeout(300); await q.touchscreen.tap(...at(P, ...mid(t.GB))); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: a tap on Give up leaves it, the best time stays', t.st == 'ready' && !t.star && t.rec.kb == 39000 && t.rec.kn == 1, t);
   await q.waitForTimeout(500); await HQ('h.star(); return 1'); await q.waitForTimeout(300); await q.touchscreen.tap(...at(P, t.PB.x, t.PB.y)); await q.waitForTimeout(300); await q.touchscreen.tap(...at(P, 240, 120)); await q.waitForTimeout(300); t = await HQ('return g');
   ok('phone: a tap anywhere else on the pause screen goes on as before', t.st == 'play' && t.star && !t.paused, t);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
