// Games Polish, lap 1: Beat Hopper (38r). Drawn stage and Hopper, start screen that fits, How to play card, hit feel, stamina, song summary, records, note shapes, the save after a reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rhythm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const open = async (q, a) => { await q.evaluate(a+`.open('rhythm')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bh-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=bh-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=bh-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), shapes:[...k.querySelectorAll('[data-sh]')].map(x => x.dataset.sh + x.dataset.open).join(), recs:[...k.querySelectorAll('[data-rec]')].map(x => x.textContent).join()}; });
 const hit = async (q, HQ, lane, d) => { await HQ('h.put('+lane+','+(d||0)+'); return 1'); await q.keyboard.press(['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'][lane]); };
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain Tile notes', r.st == 'ready' && !r.rec.bc && r.shape == 'tile' && !r.recBad, r);
 ok('the stage is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the How to play card
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card with rules, records and shapes', r && /How to play/.test(r.txt) && /PERFECT and pays 100/.test(r.txt) && /costs 1 stamina/.test(r.txt) && r.recs == '0,0,0:00,0,0,0' && r.shapes == 'tile1,leaf0,acorn0,star0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r);
 ok('opening the card did not start a song', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sh=star]', {force:true}); await p.waitForTimeout(150);
 ok('a locked note shape cannot be picked', (await H('return g.shape')) == 'tile' && !(await H('return g.rec.sh')));
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press(' '); await p.waitForTimeout(250);
 r = {card:await p.evaluate(() => !!document.querySelector('[data-gp=bh-card]')), st:await H('return g.st')};
 ok('an arrow and Space under the card: the card closes, no song starts', !r.card && r.st == 'ready', r);
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await p.evaluate(() => !!document.querySelector('[data-gp=bh-card]')), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'rhythm', r);
 // start with an arrow; clear the song's own notes so every hit below is exact
 await p.keyboard.press('ArrowUp'); await p.waitForTimeout(300); await H('h.clear(); return 1');
 ok('an arrow starts the song', (await H('return g.st')) == 'play');
 await hit(p, H, 0, 0); await p.waitForTimeout(60); r = await H('return g');
 ok('a hit on the beat: PERFECT, 100 points, the Hopper hops, sparks and a ring (Animations on)', r.score == 100 && r.perf == 1 && r.judge == 'PERFECT' && r.combo == 1 && r.hopT > 0 && r.parts > 0 && r.rings > 0, r);
 await hit(p, H, 1, .13); await p.waitForTimeout(60); r = await H('return g');
 ok('a hit a little early: GOOD, 50 points', r.score == 150 && r.good == 1 && r.judge == 'GOOD' && r.combo == 2, r);
 for (const k of ['d','f','j','k']) await p.keyboard.press(k); r = await H('return g'); ok('D F J K still do nothing', r.combo == 2 && r.score == 150, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 for (let i = 0; i < 7; i++) { await hit(p, H, i % 4, 0); await p.waitForTimeout(30); } const s9 = (await H('return g')).score; await hit(p, H, 3, 0); await p.waitForTimeout(80); r = await H('return g');
 ok('the 10th hit in a row pays x1.5 and shows the combo banner', s9 == 850 && r.score == 1000 && r.combo == 10 && r.banT > .8 && /COMBO 10/.test(r.banTxt) && /x1\.5/.test(r.banTxt), {s9, r});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 ok('the best combo is written to this device at the milestone', JSON.parse(await p.evaluate(() => localStorage.getItem('wl-rhythm-rec'))).bc == 10);
 for (let i = 0; i < 5; i++) { await hit(p, H, i % 4, 0); await p.waitForTimeout(30); } await p.waitForTimeout(80); r = await H('return g');
 ok('a combo of 15 earns the Leaf note shape and puts it on', r.combo == 15 && r.shape == 'leaf' && r.rec.sh == 'leaf' && r.newSh == 'Leaf' && /NEW NOTE SHAPE: LEAF/.test(r.banTxt), r);
 await H('h.put(0, .5); h.put(1, .8); h.put(2, 1.1); h.put(3, 1.4); return 1'); await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); await p.waitForTimeout(2100);
 r = await H('return g'); ok('notes that slip past: stamina down by one each, combo ends, the Hopper frowns, best combo kept', r.miss == 4 && r.missAll == 4 && r.combo == 0 && r.best == 15 && r.judge == 'MISS' && r.score == 1750, r);
 await p.waitForTimeout(600); await p.keyboard.press('ArrowLeft'); await hit(p, H, 2, 0); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g');
 ok('a tap with no note there ends the combo but costs no stamina', r.combo == 0 && r.miss == 4 && r.missAll == 4 && r.score == 1850, r);
 // Animations off: no particles or rings, everything else the same
 await p.waitForTimeout(700); await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(100); await hit(p, H, 3, 0); await p.waitForTimeout(60);
 r = await H('return g'); ok('with Animations off there are no particles or rings, the hit still counts', r.parts == 0 && r.rings == 0 && r.score == 1950 && r.judge == 'PERFECT', r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save and reload in the middle of a song
 const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['rhythm'])`); console.log('   saved snapshot:', String(snap).slice(0, 200));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app);
 for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await p.waitForTimeout(300); }
 await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the song comes back (points, combo, stamina, hit counts), the records and the Leaf too', r.st == 'ready' && r.score == mid.score && r.combo == mid.combo && r.miss == 4 && r.perf == mid.perf && r.good == 1 && r.missAll == 4 && r.best == 15 && r.rec.bc == 15 && r.shape == 'leaf' && r.rec.n == mid.rec.n, {r, mid});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space continues the saved song', r.st == 'play' && r.score == mid.score && r.miss == 4, r); await p.waitForTimeout(1700);   /* 41b: a continued song counts 3, 2, 1 first */
 // the song ends when stamina runs out: summary, records, and the end screen cannot be skipped by the last arrow
 await H('h.set({miss:g.maxMiss - 1}); h.put(1, -.3); return 1'); await p.waitForTimeout(120); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100);
 r = await H('return g'); ok('stamina gone: the song ends and an arrow pressed right then does not skip the end screen', r.st == 'over' && r.overT > 0 && r.score == mid.score && r.rec.sg == 1 && r.rec.bp == mid.perf && r.missAll == 5, r);
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); r = await card(p);
 ok('the card on the end screen shows the records and the Leaf open', r && r.recs.startsWith('15,' + mid.perf + ',') && /,1$/.test(r.recs) && r.shapes == 'tile1,leaf1,acorn0,star0' && r.sh <= r.ch + 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-sh=tile]'); await p.waitForTimeout(200); ok('an earned shape can be swapped (back to Tile), the card stays', (await H('return g.shape')) == 'tile' && await p.evaluate(() => !!document.querySelector('[data-gp=bh-card]')));
 await p.click('[data-sh=leaf]'); await p.waitForTimeout(150); await p.click('[data-gp=bh-ok]'); await p.waitForTimeout(700);
 ok('Got it closes the card; the end screen is still there', !(await p.evaluate(() => document.querySelector('[data-gp=bh-card]'))) && (await H('return g.st')) == 'over' && (await H('return g.shape')) == 'leaf');
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('Enter starts a new song from 0; the records stay', r.st == 'play' && r.score == 0 && r.combo == 0 && r.miss == 0 && r.perf == 0 && r.rec.bc == 15 && r.rec.sg == 1, r);
 // an old save from before this build (no hit counts in it) still loads
 await H('h.clear(); return 1'); await hit(p, H, 0, 0); await p.waitForTimeout(100); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const stripped = await p.evaluate(`(()=>{ const s = (${app}.P.saves||{})['rhythm']; const walk = o => { if (!o || typeof o != 'object') return 0; let n = 0; if ('songT' in o && 'nextBeat' in o) { delete o.perf; delete o.good; delete o.missAll; n++; } for (const k in o) n += walk(o[k]); return n; }; return walk(s); })()`);
 await open(p, app); for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await p.waitForTimeout(300); } await p.waitForTimeout(900);
 r = await H('return g'); ok('a save in the old format (no hit counts) loads with its points and combo', stripped == 1 && r.st == 'ready' && r.score == 100 && r.combo == 1 && r.perf == 0 && r.good == 0 && r.missAll == 0, {stripped, r});
 // an unreadable record file is never written over
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => { localStorage.setItem('wl-rhythm-rec', '{not json'); });
 await open(p, app); await p.waitForTimeout(300); await p.keyboard.press(' '); await p.waitForTimeout(1900);   /* 41b: the saved song from the step above is kept now, so this continues it after the count-in */ await H('h.clear(); return 1'); for (let i = 0; i < 10; i++) { await hit(p, H, i % 4, 0); await p.waitForTimeout(30); }
 await H('h.set({miss:g.maxMiss - 1}); h.put(1, -.3); return 1'); await p.waitForTimeout(300);
 r = await H('return g'); ok('an unreadable record file is left alone and the song still plays and ends normally', r.st == 'over' && r.recBad && r.best >= 10 && await p.evaluate(() => localStorage.getItem('wl-rhythm-rec')) == '{not json', r);
 await p.evaluate(() => { localStorage.removeItem('wl-rhythm-rec'); }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400);
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await open(q, ph.app); const HQ = mk(q);
   const P = await box(q); let t = await HQ('return g');
   ok('phone: the whole stage is on screen', P.x >= -1 && P.x + P.w <= (await q.evaluate(() => innerWidth)) + 1 && P.y + P.h <= (await q.evaluate(() => innerHeight)) + 1, P);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   await q.touchscreen.tap(...at(P, t.HB.x + t.HB.w/2, t.HB.y + t.HB.h/2)); await q.waitForTimeout(300); t = await card(q);
   ok('phone: a tap on How to play opens the card, it fits, it talks about tapping', t && t.l >= -1 && t.r <= t.iw + 1 && t.okVis && t.sh <= t.ch + 1 && /Tap that side of the screen/.test(t.txt) && !/arrow key/.test(t.txt), t);
   if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   await q.tap('[data-gp=bh-ok]'); await q.waitForTimeout(250); ok('phone: Got it closes the card, no song started', !(await q.evaluate(() => document.querySelector('[data-gp=bh-card]'))) && (await HQ('return g.st')) == 'ready');
   await q.touchscreen.tap(...at(P, 60, 254)); await q.waitForTimeout(300); ok('phone: a tap on the stage starts the song', (await HQ('return g.st')) == 'play'); await HQ('h.clear(); return 1');
   const sides = [[60, 254], [240, 430], [240, 80], [420, 254]]; for (let i = 0; i < 4; i++) { await HQ('h.put('+i+', 0); return 1'); await q.touchscreen.tap(...at(P, ...sides[i])); await q.waitForTimeout(60); }
   t = await HQ('return g'); ok('phone: a tap on each side hits that side\'s note', t.combo == 4 && t.perf + t.good == 4 && t.score >= 200, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
