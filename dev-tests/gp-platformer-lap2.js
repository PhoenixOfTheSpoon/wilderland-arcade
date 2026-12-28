// Games Polish, lap 2: Mossy Leap (41v). Pause, the dazed moment after a hit, the High Trail (five more levels, bramble bugs, spring caps, short hops, own records), the card's second page, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.plat, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('platformer')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pl-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pl-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...k.querySelectorAll('[data-rec]')].map(e => e.dataset.rec + '=' + e.textContent).join('|'), tabs:k.querySelectorAll('[data-tab]').length}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pl-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-plat-rec') || '{}'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['platformer'] || null)`);
 const bans = r => r.ban + '|' + r.banQ.join('|');
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('platformer'"), src.indexOf('// =====', src.indexOf("A.register('platformer'")));
 ok('no emoji or symbol characters in the Mossy Leap code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/platformer:"The arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line is plain words and names the pause and the High Trail', /pauses/.test(tip) && /High Trail/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g');
 // the five trails: shape and a way from the start to the flag (the same rough jump rules the levels were drawn with)
 const lv2 = await H('return h.lv2()');
 const reach = lv => { const g = lv.map(r => r.split('')), nodes = []; let P, F; g.forEach((r, y) => r.forEach((ch, x) => { if (ch == 'P') P = [x, y]; if (ch == 'F') F = [x, y]; if (ch == 'M') for (let k = x - 3; k <= x + 5; k++) nodes.push([k, y - 1, 0]); if (ch != '=' && y < 9 && g[y+1][x] == '=') nodes.push([x, y, ch == 'S' ? 1 : 0]); }));
   const key = n => n[0] + ',' + n[1], seen = new Set(), q = [nodes.find(n => n[0] == P[0] && n[1] == P[1])]; seen.add(key(q[0]));
   while (q.length) { const a = q.pop(); for (const b of nodes) { if (seen.has(key(b))) continue; const dx = Math.abs(b[0] - a[0]), dy = a[1] - b[1]; if (a[2] ? (dy <= 6 && dx <= 4) : (dy <= 1 ? dx <= 5 : dy == 2 ? dx <= 4 : dy == 3 ? dx <= 3 : false)) { seen.add(key(b)); q.push(b); } } } return seen.has(key(F)); };
 ok('five trails, 10 rows of 40, one start and one flag each, only known pieces', lv2.length == 5 && lv2.every(l => l.length == 10 && l.every(r => r.length == 40 && /^[ =o^MPFBS]*$/.test(r)) && l.join('').split('P').length == 2 && l.join('').split('F').length == 2));
 ok('every trail has a way from the start to the flag', lv2.every(reach), lv2.map(reach));
 ok('every bug and spring cap stands on ground', lv2.every(l => l.every((row, y) => [...row].every((ch, x) => !(ch == 'B' || ch == 'S') || l[y+1][x] == '='))));
 // locked
 ok('start screen: the High Trail is locked', r.st == 'ready' && !r.open && !r.trail && r.alt, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(250); let c = await card(p); r = await H('return g');
 ok('locked: the button opens the card on its High Trail page, which says how to open it; no game starts', c && r.helpPg == 1 && r.st == 'ready' && /finished 3 levels of Mossy Leap \(0 of 3 so far\)/.test(c.txt) && /Bramble bugs/.test(c.txt) && /Spring caps/.test(c.txt) && /no points or tickets/.test(c.txt) && c.tabs == 3 && !c.emoji, c);   /* 47k: a third tab, Medals */
 ok('the High Trail page fits without scrolling and shows four empty records', c && c.sh <= c.ch + 1 && c.okVis && c.recs == 'tb=0|tl=0|ts=0|tg=0', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-tab="0"]'); await p.waitForTimeout(150); c = await card(p);
 ok('the first tab is the old page, with the pause in it, and still fits', c && /Reach the red flag/.test(c.txt) && /Enter or the round button/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'platformer');
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H while locked opens the same page', (await hasCard(p)) && (await H('return g.helpPg')) == 1 && (await H('return g.st')) == 'ready'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // pause in Mossy Leap
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g'); ok('Enter starts Mossy Leap as before', r.st == 'play' && !r.trail && r.lvl == 0 && r.lives == 3, r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); r = await H('return g'); ok('Enter in play pauses', r.paused && r.st == 'play');
 const x0 = r.p.x; await p.keyboard.down('ArrowRight'); await p.waitForTimeout(50); r = await H('return g'); ok('a steering key goes on after a GET READY', !r.paused && r.getT > 0 && r.p.x == x0, r); await p.waitForTimeout(250); r = await H('return g'); ok('nothing moves during GET READY', r.p.x == x0 && r.getT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(700); r = await H('return g'); await p.keyboard.up('ArrowRight'); ok('then the game runs again', r.getT == 0 && r.p.x > x0 + 20, r);
 await p.mouse.click(...at(B, r.PB.x, r.PB.y)); await p.waitForTimeout(100); r = await H('return g'); ok('the round button pauses and is not a jump', r.paused && r.fingers == 0 && !r.touch.j, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const x1 = r.p.x; await p.keyboard.down('Shift'); await p.waitForTimeout(300); await p.keyboard.up('Shift'); r = await H('return g'); ok('paused: the hero stands still', r.paused && r.p.x == x1);
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); ok('the card can be read in a pause', await hasCard(p));
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await H('return g'); ok('Escape closes the card and the pause stays', !(await hasCard(p)) && r.paused && (await p.evaluate(app+'.state.game')) == 'platformer');
 await p.mouse.click(...at(B, 300, 120)); await p.waitForTimeout(800); r = await H('return g'); ok('a click goes on', !r.paused && r.getT == 0);
 await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(80); r = await H('return g'); ok('the game pauses when the window loses focus', r.paused);
 await p.keyboard.press(' '); await p.waitForTimeout(800);
 // the dazed moment
 await H('h.set({inv:0, x:20*28 + 4, y:6*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('spikes: a life is gone at once and the hero is dazed where he stands', r.lives == 2 && r.dazeT > 0 && r.p.x > 500 && r.st == 'play' && /Poked by spikes/.test(r.why), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(650); r = await H('return g'); ok('half a second later the level starts again', r.dazeT == 0 && r.p.x < 200 && r.lives == 2 && r.coins == 0, r);
 // three finished levels open the trail
 await H('h.set({x:38*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); await H('h.set({x:38*28 + 4, y:6*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('two levels done: still locked', r.lvl == 2 && r.rec.lc == 2 && !r.open, r);
 await H('h.set({x:37*28 + 4, y:4*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the third finished level opens the High Trail and says so', r.lvl == 3 && r.rec.lc == 3 && r.open && /THE HIGH TRAIL IS OPEN/.test(bans(r)), bans(r));
 await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1100); r = await H('return g'); ok('Mossy Leap game over as before', r.st == 'over' && !r.trail && r.rec.g == 1 && r.alt);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const rec0 = r.rec, t0 = await tix(), l0 = await live(), sv0 = await saved(); console.log('   before the trail: tickets', t0, 'live', l0, 'saved', sv0);
 // onto the trail
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(300); r = await H('return g');
 ok('the High Trail button starts trail 1: 3 lives, 0 points, one bramble bug', r.st == 'play' && r.trail && r.lvl == 0 && r.lives == 3 && r.score == 0 && r.bugs.length == 1 && !r.boss, r);
 const bx0 = r.bugs[0].x; await p.waitForTimeout(600); r = await H('return g'); ok('the bug walks', Math.abs(r.bugs[0].x - bx0) > 10, [bx0, r.bugs[0].x]);
 if (shot) { await H('h.set({x:15*28, y:198, vx:0, vy:0, inv:0}); return 1'); await p.waitForTimeout(250); await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 await p.waitForTimeout(9000); r = await H('return g'); ok('the bug stays on its ground (it turns at the edges)', r.bugs[0].x >= 14*28 - 1 && r.bugs[0].x + 22 <= 26*28 + 1 && r.bugs[0].y == 7*28 + 10, r.bugs);
 await H('const b = g.bugs[0]; h.set({x:b.x + 1, y:b.y - 30, vx:0, vy:120, inv:0}); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('landing on a bug: it is gone, +50, a pop, a bounce, counted on the trail only', r.bugs.length == 0 && r.score == 50 && r.pops.includes('+50') && r.p.vy < 0 && r.rec.ts == 1 && r.runBugs == 1 && r.lives == 3, r);
 await p.waitForTimeout(700); await H('h.set({x:7*28 + 4, y:4*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(150); r = await H('return g');
 ok('a trail coin is 10 points and does not count in the Mossy Leap coins', r.score == 60 && r.coins == 1 && (r.rec.cn || 0) == (rec0.cn || 0), r);
 // short hop and full jump (real keys)
 const peak = async ms => { await H('h.set({x:3*28, y:198, vx:0, vy:0}); return 1'); await p.waitForTimeout(300); let lo = 999; await p.keyboard.down('w'); const t1 = Date.now(); let upDone = false; while (Date.now() - t1 < 900) { if (!upDone && Date.now() - t1 >= ms) { await p.keyboard.up('w'); upDone = true; } lo = Math.min(lo, await H('return g.p.y')); } if (!upDone) await p.keyboard.up('w'); return 198 - lo; };
 const hop = await peak(40), full = await peak(500); console.log('   hop', Math.round(hop), 'full jump', Math.round(full));
 ok('on the trail a short press is a small hop and a held press a full jump', hop > 8 && hop < 70 && full > 90, {hop, full});
 // the flag
 await p.waitForTimeout(400); await H('h.set({x:37*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('the flag: trail 2, 500 + 10 per coin, a banner, the trail record; Mossy Leap records untouched', r.lvl == 1 && r.trail && r.score == 60 + 510 && /TRAIL 1 DONE/.test(bans(r)) && r.rec.tl == 2 && r.rec.lc == 3 && r.rec.lv == rec0.lv && r.rec.bs == rec0.bs && r.rec.tb == 570, r);
 // the spring cap, with a real key held
 r = await H('return g'); ok('trail 2 has two bugs', r.bugs.length == 2, r.bugs);
 await H('h.set({x:22*28 + 2, y:198, vx:0, vy:0, inv:9}); return 1'); await p.keyboard.down('ArrowRight'); let top = 999, sawUp = false; const t2 = Date.now(); while (Date.now() - t2 < 1500) { const q = await H('return g.p'); top = Math.min(top, q.y); if (q.vy < -600) sawUp = true; if (q.x > 26*28 && q.on) break; }
 await p.keyboard.up('ArrowRight'); await p.waitForTimeout(100); r = await H('return g');
 ok('running onto a spring cap throws the hero up and over the tall wall', sawUp && top < 2*28 && r.p.x > 26*28 - 20 && r.p.y <= 3*28 - 26 + 1, {top, p:r.p});
 if (shot) { await H('h.set({x:22*28 + 6, y:198, vx:0, vy:0, inv:2}); return 1'); await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); }
 // a bug's side
 await p.waitForTimeout(2200); await H('const b = g.bugs[0]; h.set({x:b.x, y:198, vx:0, vy:0, inv:0}); return 1'); await p.waitForTimeout(120); r = await H('return g');
 ok('bumping into a bug costs a life (no question on the trail) and says why', r.lives == 2 && r.dazeT > 0 && !r.quiz && /bramble bug/.test(r.why) && /2 LIVES LEFT/.test(bans(r)), r);
 await p.waitForTimeout(700); r = await H('return g'); ok('the trail starts again with its bugs back', r.lvl == 1 && r.bugs.length == 2 && r.p.x < 200, r);
 // trail 5: no King, then round 2
 await H('h.go(4); return 1'); await p.waitForTimeout(300); r = await H('return g'); ok('trail 5 has no Bramble King', r.lvl == 4 && !r.boss && r.st == 'play' && r.bugs.length == 3, r);
 if (shot) { await H('h.set({x:30*28, y:5*28 - 26, vx:0, vy:0, inv:0}); return 1'); await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); }
 await H('h.set({x:38*28 + 4, y:1*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); r = await H('return g'); ok('after trail 5 the trails start again: round 2', r.lvl == 5 && r.trail && /ROUND 2: FASTER BUGS/.test(bans(r)) && r.rec.tl == 6, bans(r));
 // pause on the trail, close: nothing saved, nothing paid
 await p.keyboard.press('Enter'); await p.waitForTimeout(100); ok('the trail can be paused', (await H('return g.paused')));
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 r = {t:await tix(), l:await live(), s:await saved()}; ok('leaving the trail: no saved game, no tickets, no arcade score', r.t == t0 && r.s == sv0 && r.s == 'null', {r, t0, l0, sv0});
 // a trail game over, by key
 await open(p, app); await quiet(p); B = await box(p); r = await H('return g'); ok('opened again: start screen, the trail is open, its records are kept', r.st == 'ready' && !r.skip && r.open && r.rec.tb >= 570 && r.rec.ts == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(300); r = await H('return g'); ok('H starts the trail', r.st == 'play' && r.trail && r.lvl == 0);
 const tb0 = r.rec.tb; await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1100); r = await H('return g');
 ok('the last life on the trail: game over, a trail game counted, Mossy Leap games not', r.st == 'over' && r.trail && r.rec.tg == 1 && r.rec.g == rec0.g && r.rec.tb == tb0 && !r.alt && (await tix()) == t0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space plays the trail again', r.st == 'play' && r.trail && r.lvl == 0 && r.score == 0);
 await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1100); r = await H('return g');
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(300); r = await H('return g'); ok('the Mossy Leap button on the trail end screen goes back to Mossy Leap', r.st == 'play' && !r.trail && r.lvl == 0 && r.lives == 3);
 // Mossy Leap is still saved and loads after a reload; the trail is not offered over a waiting save
 await H('h.set({x:38*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(100); const mid = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await saved(); console.log('   saved snapshot:', snap);
 ok('a paused Mossy Leap game is saved with the same fields as before', (() => { try { const o = JSON.parse(snap); return Object.keys(o).sort().join() == 'lives,lvl,rc,rk,rl,score,total,v' && o.lvl == 1 && o.score == mid.score; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); B = await box(p); r = await H('return g');
 ok('after a reload: the saved game waits, trail records and the open trail are kept', r.st == 'ready' && r.skip && r.lvl == 1 && r.score == mid.score && r.lives == mid.lives && r.open && r.rec.tg == 2 && r.rec.ts == 1 && r.rec.tl == 6, r);
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await H('return g'); ok('H does nothing while a saved game waits', r.st == 'ready' && r.skip && !r.trail);
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(300); r = await H('return g'); ok('a click where the trail button would be continues the saved game', r.st == 'play' && !r.trail && r.lvl == 1 && r.score == mid.score && !r.paused, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, with records from before this build (no trail fields)
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-plat-rec', JSON.stringify({bs:2500, lv:4, cn:40, lc:5, g:3, sk:'scarf'})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: records from before this build load unchanged and the trail is open (5 levels done)', r.st == 'ready' && r.open && r.rec.bs == 2500 && r.rec.lc == 5 && r.skin == 'scarf' && !r.rec.tb, r.rec);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.touchscreen.tap(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await q.waitForTimeout(350); r = await HM('return g');
 ok('phone: a tap on High Trail starts the trail and is not a held button', r.st == 'play' && r.trail && r.fingers == 0, r);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(150); r = await HM('return g'); ok('phone: a tap on the round button pauses', r.paused && r.fingers == 0);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); c = await card(q); r = await HM('return g');
 ok('phone: How to play in a pause opens the High Trail page inside the screen', c && r.helpPg == 1 && c.l >= -1 && c.r <= c.iw + 1 && /It is open/.test(c.txt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.evaluate(() => document.querySelector('[data-gp=pl-ok]').click()); await q.waitForTimeout(200);
 await q.touchscreen.tap(...at(B, 300, 150)); await q.waitForTimeout(900); r = await HM('return g'); ok('phone: a tap goes on', !r.paused && r.getT == 0 && r.st == 'play');
 r = await lsRec(q); ok('phone: nothing was lost from the old records', r.bs == 2500 && r.lv == 4 && r.cn == 40 && r.lc == 5 && r.g == 3 && r.sk == 'scarf', r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
