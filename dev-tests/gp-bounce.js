// Games Polish, lap 1: Bounce Up, Classic mode (38s). Drawn sky and platforms, How to play card, landing feel, parachute icons, records, costumes, the save after a reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.bounce, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a, pick) => { await q.evaluate(a+`.open('bounce')`); await q.waitForTimeout(1500); if (pick) { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Classic/.test(e.textContent)); x && x.click(); }); await q.waitForTimeout(700); } await q.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bu-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bu-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bu-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), cos:[...k.querySelectorAll('[data-co]')].map(x => x.dataset.co + x.dataset.open).join(), pls:[...k.querySelectorAll('[data-pl]')].map(x => x.dataset.pl).join(''), recs:[...k.querySelectorAll('[data-rec]')].map(x => x.textContent).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=bu-card]'));
 await p.evaluate(app+`.open('bounce')`); await p.waitForTimeout(1500);
 ok('the mode picker still comes first (Classic and Skyward)', await p.evaluate(() => { const t = [...document.querySelectorAll('button')].map(e => e.textContent).join('|'); return /Classic/.test(t) && /Skyward/.test(t); }));
 await p.keyboard.press('1'); await p.waitForTimeout(800); await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); /* 41d: a shell pop-up sometimes lay over the board and took the click */
 let B = await box(p), r = await H('return g');
 ok('Classic opens on the start screen, records empty, plain hopper', r.st == 'ready' && !r.rec.bs && r.costume == 'none' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the How to play card
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card with rules, the four platforms, records and costumes', r && /How to play/.test(r.txt) && /every coin adds 25/.test(r.txt) && /Parachute lifts you back up/.test(r.txt) && r.pls == 'nsmb' && r.recs == '0,0,0,0,0,0' && r.cos == 'none1,scarf0,cap0,cape0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r);
 ok('opening the card did not start a run', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=bu-tab1]'); await p.waitForTimeout(150); /* 41d: costumes are on the card's second page */ await p.click('[data-co=cape]', {force:true}); await p.waitForTimeout(150);
 ok('a locked costume cannot be picked', (await H('return g.costume')) == 'none' && !(await H('return g.rec.cs')));
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no run starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'bounce', r);
 await p.keyboard.press(' '); await p.waitForTimeout(200);
 ok('Space starts the run', (await H('return g.st')) == 'play');
 await H('h.help(); return 1'); ok('the card cannot open during a run', !(await hasCard(p)));
 // the platforms (a test hook stands the hopper just above one)
 await H('h.warp(40); return 1'); await p.waitForTimeout(400);
 await H('h.on("n"); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a cloud: a normal bounce with a puff (Animations on)', r.p.vy < -300 && r.p.vy > -700 && r.parts >= 4 && r.springs == 0, r);
 await p.waitForTimeout(250); await H('h.on("s"); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a spring: a very high bounce, counted', r.p.vy < -800 && r.springs == 1 && r.rec.sp == 1, r);
 await p.waitForTimeout(500); const s0 = (await H('return g')).score; await H('h.on("n", true); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a coin: +25 points, a "+25" pop, counted', r.coins == 1 && r.score >= s0 + 25 && r.pops.includes('+25') && r.rec.c == 1, {s0, r});
 await p.waitForTimeout(400); await H('h.on("b"); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('a cracked plank: it breaks into two falling halves and gives no bounce', r.p.vy > 0 && r.planks == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // Animations off
 await H('h.warp(80); return 1'); await p.waitForTimeout(900); await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(100);
 await H('h.on("b"); return 1'); await p.waitForTimeout(120); r = await H('return g'); const lowB = r.planks == 0 && r.parts == 0 && r.p.vy > 0;
 await H('h.warp(90); return 1'); await p.waitForTimeout(300); await H('h.on("s"); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('with Animations off there are no particles or plank halves, the bounces are the same', lowB && r.parts == 0 && r.p.vy < -800 && r.springs == 2, {lowB, r});
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // height: the score follows the height, a costume is earned at 500
 await H('h.warp(520); return 1'); await p.waitForTimeout(500); r = await H('return g');
 ok('score 500: the Scarf is earned, put on, and written to this device', r.score >= 520 && r.top >= 520 && r.costume == 'scarf' && r.rec.cs == 'scarf' && r.newCo == 'Scarf' && /NEW COSTUME: SCARF/.test(r.banTxt) && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-bounce-rec'))).bs >= 500, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.warp(800); return 1'); await p.waitForTimeout(300); r = await H('return g'); ok('height 750: the sky gets its name', /SUNSET SKY/.test(r.banTxt + r.banQ.join()), r);
 // parachute
 await H('h.set({chutes:2}); h.fall(); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('a fall with a Parachute: lifted back up, one fewer, the run goes on', r.st == 'play' && r.chutes == 1 && r.saves == 1 && r.chuteT > 0 && /PARACHUTE!  1 left/.test(r.banTxt) && r.p.vy < 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(300); await H('h.warp(820); return 1'); await p.waitForTimeout(300);
 // save and reload in the middle of a run
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['bounce'])`); console.log('   saved snapshot:', String(snap).slice(0, 160));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the run comes back with no picker (points, coins, height, springs, parachutes), the records and the Scarf too', r.st == 'ready' && r.skip && r.score >= mid.score && r.score <= mid.score + 20 && r.coins == 1 && r.top >= mid.top - 1 && r.springs == 2 && r.saves == 1 && r.chutes == 1 && r.costume == 'scarf' && r.rec.bs >= mid.score && r.rec.sp == 2, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space continues the saved run', r.st == 'play' && r.score >= mid.score && r.coins == 1, r);
 // the run ends: summary, records, and the end screen cannot be skipped at once
 await H('h.set({chutes:0, cntT:0}  /* 41d: a continued run counts 3, 2, 1 first */); h.fall(); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 200)); await p.waitForTimeout(100);
 r = await H('return g'); ok('no Parachute left: the run ends, and a key or tap right then does not skip the end screen', r.st == 'over' && r.overT > 0 && r.score >= mid.score && r.rec.r == 1, r);
 const endScore = r.score, endTop = r.top;
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); r = await card(p);
 ok('the card on the end screen shows the records and the Scarf open', r && r.recs.split(',').length >= 6 && /,1$/.test(r.recs) && r.cos == 'none0,scarf1,cap0,cape0'.replace('none0', 'none1') && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=bu-tab1]'); await p.waitForTimeout(150); /* 41d: costumes are on the card's second page */ await p.click('[data-co=none]'); await p.waitForTimeout(200); ok('an earned costume can be swapped (back to Plain), the card stays', (await H('return g.costume')) == 'none' && await hasCard(p));
 await p.click('[data-co=scarf]'); await p.waitForTimeout(150); await p.click('[data-gp=bu-ok]'); await p.waitForTimeout(300);
 ok('Got it closes the card; the end screen is still there', !(await hasCard(p)) && (await H('return g.st')) == 'over' && (await H('return g.costume')) == 'scarf');
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('Enter starts a new run from 0; the records stay and the best height line is set', r.st == 'play' && r.score < 90 && r.coins <= 1 && r.springs <= 1 && r.rec.bs == endScore && r.rec.r == 1 && r.bestLine == endTop, {r, endScore, endTop});
 await H('h.warp('+(endTop + 30)+'); return 1'); await p.waitForTimeout(300); r = await H('return g'); ok('passing your best height says so (banners wait their turn)', /NEW BEST HEIGHT/.test(r.banTxt + r.banQ.join()), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 // an old save from before this build (no height / spring counts in it) still loads
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const stripped = await p.evaluate(`(()=>{ const s = (${app}.P.saves||{})['bounce']; const walk = o => { if (!o || typeof o != 'object') return 0; let n = 0; if ('plats' in o && 'camY' in o) { delete o.top; delete o.springs; delete o.saves; n++; } for (const k in o) if (k != 'plats') n += walk(o[k]); return n; }; return walk(s); })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(900);
 r = await H('return g'); ok('a save in the old format (no height or spring counts) loads with its points', stripped == 1 && r.st == 'ready' && r.skip && r.score >= endTop + 25 && r.springs == 0 && r.saves == 0 && r.top >= endTop + 25, {stripped, r});
 // an unreadable record file is never written over
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.set({cntT:0}); h.fall(); return 1'); await p.waitForTimeout(1200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => { localStorage.setItem('wl-bounce-rec', '{not json'); });
 await open(p, app, true); await p.keyboard.press(' '); await p.waitForTimeout(300); await H('h.warp(600); return 1'); await p.waitForTimeout(300); await H('h.fall(); return 1'); await p.waitForTimeout(400);
 r = await H('return g'); ok('an unreadable record file is left alone and the run still plays and ends normally', r.st == 'over' && r.recBad && r.score >= 600 && await p.evaluate(() => localStorage.getItem('wl-bounce-rec')) == '{not json', r);
 await p.evaluate(() => { localStorage.removeItem('wl-bounce-rec'); }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app, true); const HQ = mk(q);
   const P = await box(q); let t = await HQ('return g');
   ok('phone: the whole game is on screen', P.x >= -1 && P.x + P.w <= (await q.evaluate(() => innerWidth)) + 1 && P.y + P.h <= (await q.evaluate(() => innerHeight)) + 1, P);
   if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   await q.touchscreen.tap(...at(P, t.HB.x + t.HB.w/2, t.HB.y + t.HB.h/2)); await q.waitForTimeout(300); t = await card(q);
   ok('phone: a tap on How to play opens the card, it fits, it talks about a finger', t && t.l >= -1 && t.r <= t.iw + 1 && t.okVis && t.sh <= t.ch + 1 && /Hold a finger/.test(t.txt) && !/arrow keys/.test(t.txt), t);
   if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
   await q.tap('[data-gp=bu-ok]'); await q.waitForTimeout(250); ok('phone: Got it closes the card, no run started', !(await hasCard(q)) && (await HQ('return g.st')) == 'ready');
   await q.touchscreen.tap(...at(P, 240, 200)); await q.waitForTimeout(300); ok('phone: a tap starts the run', (await HQ('return g.st')) == 'play');
   const x0 = (await HQ('return g')).p.x; const [mx, my] = at(P, 440, 300); await q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=bu-wrap] canvas'); c.dispatchEvent(new PointerEvent('pointerdown', {clientX:x, clientY:y, bubbles:true, pointerType:'touch'})); }, [mx, my]); await q.waitForTimeout(350);
   t = await HQ('return g'); ok('phone: holding a finger on the right moves the hopper right', t.p.x > x0 + 25, {x0, t});
   await q.evaluate(() => { document.querySelector('[data-gp=bu-wrap] canvas').dispatchEvent(new PointerEvent('pointerup', {bubbles:true})); });
   if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
