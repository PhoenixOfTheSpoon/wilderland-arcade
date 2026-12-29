// Games Polish, lap 6: Bounce Up, Classic mode (48q). SKY SIGHTS: eight drawn things far away in the sky of the climb, found by climbing past them
// (read from the best height: nothing new is stored, they pay nothing), a sixth card page, and Give up asks twice on the pause screen of a Sky Dash or a Star Catch.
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
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bu-card]'); if (!c) return null; const k = c.firstChild, vis = e => !!e && e.offsetParent !== null, $ = s => k.querySelector(s), tb = [0,1,2,3,4,5].map(i => $('[data-gp=bu-tab' + i + ']').getBoundingClientRect());
   return {sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, pg:[0,1,2,3,4,5].map(i => vis($('[data-gp=bu-pg' + i + ']')) ? 1 : 0).join(''), t5:$('[data-gp=bu-pg5]').textContent, t0:$('[data-gp=bu-pg0]').textContent, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     tabTop:tb.map(r => Math.round(r.top)), tabR:Math.round(tb[5].right), cardR:Math.round(k.getBoundingClientRect().right), n:$('[data-gp=bu-sgn]').dataset.n, nT:$('[data-gp=bu-sgn]').textContent,
     tiles:[...k.querySelectorAll('[data-sg]')].map(e => e.dataset.sg + ':' + e.dataset.got).join(' '), names:[...k.querySelectorAll('[data-sg]')].map(e => e.children[1].textContent).join('|'), pics:[...k.querySelectorAll('[data-sg] canvas')].length}; });
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['bounce'] || null)`);
 const recRaw = () => p.evaluate(() => localStorage.getItem('wl-bounce-rec'));
 const key = async (k, ms) => { await p.keyboard.press(k); await p.waitForTimeout(ms || 180); };
 await open(p, app, true); let B = await box(p), r, c;

 // the sixth page with nothing found
 await H('h.help(5); return 1'); await p.waitForTimeout(300); c = await card(p);
 ok('a new player: the Sights page shows 0 of 8, eight closed tiles, and it fits', c && c.pg == '000001' && c.n == '0' && /0 of 8/.test(c.nT) && c.tiles == 'kite:0 plane:0 geese:0 bow:0 castle:0 lamps:0 lights:0 planet:0' && c.pics == 8 && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && /next one waits at height 60/.test(c.t5), c);
 ok('six tabs sit in one row inside the card, no emoji', c && new Set(c.tabTop).size == 1 && c.tabR <= c.cardR && !c.emoji, c);
 ok('a closed tile does not give the name away', c && !/Kite|Planet/.test(c.names) && /Not found yet/.test(c.names), c && c.names);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await key('Escape'); r = await H('return g'); ok('Escape leaves the card first', !r.helpOpen && r.st == 'ready', r.st);

 // an old best counts at once and is never announced
 await H('h.set({rec:{bh:100, bs:120, r:3}}); h.help(5); return 1'); await p.waitForTimeout(300); c = await card(p);
 ok('an old best of 100: the Kite is found at once, the next waits at 140', c && c.n == '1' && c.tiles.startsWith('kite:1 plane:0') && /The Kite/.test(c.names) && /which is 100\. The next one waits at height 140/.test(c.t5), c);
 await key('Escape'); await H('h.help(0); return 1'); await p.waitForTimeout(200); c = await card(p); ok('the Rules page says Give up is pressed twice, and still fits', c && /Give up button: press it twice/.test(c.t0) && c.sh <= c.ch + 1, c && [c.sh, c.ch]);
 await key('Escape');
 const tk0 = await p.evaluate(app+'.P.tickets');
 await key(' ', 300); await H('h.set({chutes:0}); h.warp(70); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('climbing past the Kite again says nothing (it was found before)', r.st == 'play' && r.sgN == 1 && r.newSg == 0 && !/SKY SIGHT/.test(r.banTxt + r.banQ.join() + r.pops.join()), {n:r.sgN, b:r.banTxt});
 await H('h.warp(150); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('height 150: the Paper Plane is found, with a banner and a sparkle', r.sgN == 2 && r.newSg == 1 && r.sgI == 1 && r.sgT > 0 && (r.banTxt == 'SKY SIGHT: THE PAPER PLANE' || r.banQ.includes('SKY SIGHT: THE PAPER PLANE') || r.pops.includes('SKY SIGHT')) && r.sline == 'New sky sight: The Paper Plane', {n:r.sgN, b:r.banTxt, q:r.banQ, p:r.pops, l:r.sline});
 ok('the score is still height plus 25 a coin', r.score == r.top + r.coins*25 || Math.abs(r.score - (r.hgt + r.coins*25)) <= 12, {s:r.score, t:r.top, c:r.coins});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await H('h.warp(390); return 1'); await p.waitForTimeout(450); r = await H('return g');
 ok('a jump to 390 finds two more (Geese, Rainbow): 3 new in this climb', r.sgN == 4 && r.newSg == 3 && r.sline == '3 new sky sights', {n:r.sgN, w:r.newSg, l:r.sline});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.fall(); return 1'); await p.waitForTimeout(1300); r = await H('return g');
 ok('the fall ends the climb as before and the end screen has its line', r.st == 'over' && r.sline == '3 new sky sights' && r.rec.bh >= 390, {st:r.st, l:r.sline});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 { const k = Object.keys(JSON.parse(await recRaw())).sort().join(); ok('the record file gained no field', k.split(',').every(x => ['bs','bh','bc','c','sp','sv','r','cs','tr','db','dn','yt','yd','yb','yk','yn','kb','kn','ks'].includes(x)), k); }
 await p.waitForTimeout(900); await H('h.help(5); return 1'); await p.waitForTimeout(250); c = await card(p);
 ok('the page shows 4 of 8 after that climb', c && c.n == '4' && c.tiles.startsWith('kite:1 plane:1 geese:1 bow:1 castle:0'), c);
 await key('Escape');

 // side games find nothing; Give up asks twice
 await H('h.set({overT:0}); return 1'); await key('x', 300); r = await H('return g'); ok('X starts a Sky Dash', r.st == 'play' && r.dash, r.st);
 await H('h.warp(600); return 1'); await p.waitForTimeout(400); r = await H('return g');
 ok('a Sky Dash past height 560 finds no sight', r.dash && r.sgN == 4 && r.newSg == 0, {n:r.sgN, w:r.newSg});
 await key(' ', 250); await key('g', 250); r = await H('return g');
 ok('paused dash: the first G only arms Give up', r.st == 'play' && r.dash && r.paused && r.giveT > 2, {st:r.st, t:r.giveT});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(3200); r = await H('return g'); ok('after 3 seconds it is not armed any more', r.giveT == 0 && r.paused && r.dash, r.giveT);
 await key('g', 250); r = await H('return g'); ok('G again only arms it again', r.st == 'play' && r.dash && r.giveT > 2, r.giveT);
 await key(' ', 100); r = await H('return g'); ok('going on with Space takes the arming away', !r.paused && r.giveT == 0 && r.dash, {p:r.paused, t:r.giveT});
 await p.waitForTimeout(1700); await key(' ', 250); r = await H('return g');
 await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(250); r = await H('return g'); ok('a click on Give up arms it', r.paused && r.dash && r.giveT > 2, {p:r.paused, t:r.giveT});
 const dn0 = r.rec.dn || 0, db0 = r.rec.db || 0;
 await p.mouse.click(...at(B, ...mid(r.GB))); await p.waitForTimeout(300); r = await H('return g');
 ok('the second click gives up: start screen, no dash counted', r.st == 'ready' && !r.dash && (r.rec.dn || 0) == dn0 && (r.rec.db || 0) == db0, {st:r.st, rec:r.rec});
 ok('the dash paid nothing beyond the climb before it', (await p.evaluate(app+'.P.tickets')) >= tk0, 0);

 // the saved climb and a reload
 await p.waitForTimeout(500); await key(' ', 300); await H('h.warp(420); return 1'); await p.waitForTimeout(500); const m0 = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const s1 = await saved(p);
 ok('closing during the climb saves it with its old fields only', s1 && Object.keys(JSON.parse(s1)).sort().join() == 'camY,chutes,coins,jumpN,jumpS,p,plats,saves,score,springs,top,v', String(s1).slice(0, 160));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload: the saved climb and the four sights are there', r.st == 'ready' && r.skip && r.score >= m0.score && r.sgN == 4 && r.newSg == 0, {st:r.st, skip:r.skip, n:r.sgN});
 await key(' ', 2200); r = await H('return g'); ok('the continued climb names no sight again', r.st == 'play' && r.sgN == 4 && r.newSg == 0 && r.sline == '', {st:r.st, n:r.sgN, w:r.newSg});

 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app, true); const HQ = mk(q);
   const P = await box(q); await HQ('h.set({rec:{bs:2600, bh:2000, db:400, dn:3}}); h.help(5); return 1'); await q.waitForTimeout(300); const cq = await card(q);
   ok('phone: the Sights page shows 8 of 8 and fits, tabs in one row', cq && cq.n == '8' && !/:0/.test(cq.tiles) && /You have found them all/.test(cq.t5) && cq.sh <= cq.ch + 1 && cq.sw <= cq.cw + 1 && new Set(cq.tabTop).size == 1 && cq.tabR <= cq.cardR, cq);
   if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
   await q.evaluate(() => document.querySelector('[data-gp=bu-ok]').click()); await q.waitForTimeout(200);
   await HQ('h.star(); return 1'); await q.waitForTimeout(300); let t = await HQ('return g'); await q.touchscreen.tap(...at(P, t.PB.x, t.PB.y)); await q.waitForTimeout(300); t = await HQ('return g');
   await q.touchscreen.tap(...at(P, ...mid(t.GB))); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: one tap on Give up only arms it', t.st == 'play' && t.star && t.paused && t.giveT > 2, {st:t.st, g:t.giveT});
   if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await q.touchscreen.tap(...at(P, ...mid(t.GB))); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: the second tap gives up', t.st == 'ready' && !t.star, t.st);
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
