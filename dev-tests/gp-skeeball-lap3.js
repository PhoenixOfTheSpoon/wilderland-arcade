// Games Polish, lap 3: Carnival Toss (43b). Ring Caller (lock, card page, calls, only the called ring counts, medals, the Polka ball, no points / tickets / save),
// the pause (round button, blur, a faked hidden page, the guard, going on by Space and by a click), Enter on a focused card button, the trail, a reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.skee, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('skeeball')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sk-ok]').getBoundingClientRect(), tb = [0, 1, 2].map(i => c.querySelector('[data-gp=sk-tab'+i+']')).filter(Boolean).map(e => e.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, tabs:tb.length, oneLine:tb.every(t => Math.abs(t.top - tb[0].top) < 2 && t.height < 30) && tb.every(t => t.right <= r.right - 8),
   meds:[...c.querySelectorAll('[data-medal]')].map(e => e.dataset.medal + e.dataset.got).join(','), krec:[...c.querySelectorAll('[data-krec]')].map(e => e.textContent).join(','), lock:!!c.querySelector('[data-gp=sk-klock]'), wait:!!c.querySelector('[data-gp=sk-kwait]'), go:!!c.querySelector('[data-gp=sk-kgo]'), balls:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(',')}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sk-card]'));
 const settle = async (q, HH) => { let r; for (let i = 0; i < 70; i++) { await q.waitForTimeout(80); r = await HH('return g'); if (r.phase != 'roll') break; } return r; };
 const rollRing = async (q, HH, pts) => { const sent = await HH(`const a = h.aimRing(${pts}); return a ? h.roll(a.pw, a.a) : 'none'`); const r = await settle(q, HH); r.sent = sent; return r; };
 const tix = () => p.evaluate(app+'.P.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['skeeball'] || null)`), live = () => p.evaluate(app+'.state.liveScore||0');
 const cbXY = (B, r) => at(B, r.CB.x + r.CB.w/2, r.CB.y + r.CB.h/2);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 // ---- locked ----
 ok('a new player: Ring Caller is locked, its button is on the start screen inside the board', r.st == 'ready' && r.mode == 'c' && !r.callOpen && r.cbShown && r.CB.y + r.CB.h < 600 && r.CB.y >= r.MB.y + r.MB.h, r);
 await p.mouse.click(...cbXY(B, r)); await p.waitForTimeout(250); r = await H('return g');
 ok('the locked button says why and neither opens a card nor starts a game', r.cbNote && !r.mbNote && r.st == 'ready' && r.mode == 'c' && !(await hasCard(p)), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 ok('the hook cannot start a locked game', (await H('return h.caller()')) === false && (await H('return g.mode')) == 'c');
 await H('h.help(0); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card has three tabs on one line, page 1 fits, five balls (Polka locked)', r && r.tabs == 3 && r.oneLine && r.sh <= r.ch + 1 && r.okVis && r.balls == 'plain1,stripe0,cone0,star0,dot0' && /Silver caller/.test(r.txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=sk-tab2]').click()); await p.waitForTimeout(200); r = await card(p);
 ok('the Ring Caller page: rules, three medals not earned, records, says how it opens, fits, no emoji', r && /calls a number/.test(r.txt) && /12 calls/.test(r.txt) && /no tickets/.test(r.txt) && r.meds == '10,20,30' && r.lock && !r.go && r.krec == '0,0,0' && r.oneLine && r.sh <= r.ch + 1 && r.okVis && !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(r.txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=sk-tab1]').click()); await p.waitForTimeout(200); r = await card(p);
 ok('the Moving Lights page still fits with three tabs', r && r.tabs == 3 && r.oneLine && r.sh <= r.ch + 1 && r.okVis, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // ---- the pause in the normal game ----
 const t0 = await tix();
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space starts the normal game', r.st == 'play' && r.mode == 'c' && r.phase == 'aim' && !r.paused, r);
 await p.mouse.click(...at(B, r.PAUSE_AT.x, r.PAUSE_AT.y)); await p.waitForTimeout(120); r = await H('return g');
 ok('the round button pauses and does not lock the aim', r.paused && r.phase == 'aim' && r.st == 'play', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const a1 = r.ang; await p.waitForTimeout(500); r = await H('return g'); ok('the arrow waits while paused', r.ang == a1 && r.paused, [a1, r.ang]);
 ok('a paused game is still saved', /"balls":9/.test(JSON.stringify(await H('return h.snapNow()'))));
 await H('h.set({padT:.35}); return 1'); await p.keyboard.press(' '); r = await H('return g'); ok('a press inside the 0.35 s guard does not go on', r.paused, r);
 await p.waitForTimeout(500); await p.keyboard.press(' '); await p.waitForTimeout(150); r = await H('return g'); ok('Space goes on and locks nothing', !r.paused && r.phase == 'aim', r);
 await H('h.blur(); return 1'); r = await H('return g'); ok('leaving the window pauses', r.paused);
 await p.waitForTimeout(500); await p.mouse.click(...at(B, 210, 300)); await p.waitForTimeout(150); r = await H('return g'); ok('a click goes on and locks nothing', !r.paused && r.phase == 'aim', r);
 await p.evaluate(() => { Object.defineProperty(document, 'hidden', {configurable:true, get:() => true}); document.dispatchEvent(new Event('visibilitychange')); }); r = await H('return g'); ok('a hidden page pauses', r.paused);
 await p.evaluate(() => { delete document.hidden; }); await p.waitForTimeout(500); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await H('return g'); ok('Enter goes on', !r.paused && r.phase == 'aim', r);
 // a rolling ball waits too, and leaves a trail
 await H('const a = h.aimFor(210, 190); h.roll(a.pw, a.a); return 1'); await p.waitForTimeout(350); r = await H('return g'); ok('a rolling ball leaves a trail (Animations on)', r.phase == 'roll' && r.trail > 3, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H('h.pause(); return 1'); r = await H('return g'); const by = r.ball && r.ball.y; await p.waitForTimeout(400); r = await H('return g'); ok('a rolling ball waits while paused', r.paused && r.ball && r.ball.y == by, [by, r.ball]);
 await p.waitForTimeout(100); await p.keyboard.press(' '); r = await settle(p, H); ok('and rolls on to score 50', !r.paused && r.score == 50 && r.balls == 8 && r.trail == 0, r);
 // finish the normal game quickly: 8 more balls into the gutter
 await H('h.set({balls:1}); return 1'); r = await rollRing(p, H, 100); await p.waitForTimeout(900);
 r = await H('return g'); ok('the normal game ends as before (150 points, live score, record)', r.st == 'over' && r.score == 150 && r.rec.bs == 150 && !r.callOpen, r);
 ok('the pause cannot start on the end screen', (await H('return h.pause()')) === false);
 // ---- unlock at a best score of 300 ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 await p.evaluate(() => localStorage.setItem('wl-skee-rec', JSON.stringify({bs:300, n:30, g:3, h:1, mb:120, sk:'stripe'})));
 await open(p, app); B = await box(p); r = await H('return g'); const t1 = await tix(), sv0 = await saved();
 ok('a best score of 300 opens it', r.callOpen && r.cbShown && r.looks == 'plain1,stripe1,cone0,star0,dot0', r);
 const reach = await H('return h.reach()'); ok('the caller only calls rings a ball can fairly reach (at least four numbers on Normal)', reach.length >= 4 && reach.includes(100) && reach.includes(30), reach);
 console.log('reach', JSON.stringify(reach), JSON.stringify(await H('return [10,20,30,40,50,100].map(v => (h.aimRing(v)||{}).n || 0)')));
 await H('h.help(2); return 1'); await p.waitForTimeout(200); r = await card(p); ok('the page now has a Play button', r && r.go && !r.lock, r);
 await p.keyboard.press('Tab'); for (let i = 0; i < 12; i++) { if (await p.evaluate(() => document.activeElement && document.activeElement.dataset.gp == 'sk-kgo')) break; await p.keyboard.press('Tab'); }
 await p.keyboard.press('Enter'); await p.waitForTimeout(350); r = await H('return g');
 ok('Enter on the focused Play button starts Ring Caller: 12 calls, nothing landed', !(await hasCard(p)) && r.st == 'play' && r.mode == 'k' && r.kCalls.length == 12 && r.kI == 0 && r.kHits == 0 && !r.marks.length && r.phase == 'aim' && r.call == r.kCalls[0], r);
 ok('the calls only use reachable numbers and never repeat back to back', r.kCalls.every(v => reach.includes(v)) && r.kCalls.every((v, i) => !i || v != r.kCalls[i - 1]), r.kCalls);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 const two = reach.filter(v => v != 100).slice(-2);   // two reachable numbers that are not 100
 await H(`h.set({kCalls:[${two[0]}, ${two[0]}, 100, 100, ${two[1]}, ${two[1]}, ${two[0]}, 100, ${two[1]}, ${two[0]}, 100, ${two[1]}]}); return 1`);
 r = await rollRing(p, H, two[0]); ok('a ball in the called ring: Called it!', r.sent === true && r.kHits == 1 && r.kI == 1 && r.pops.includes('Called it!') && r.parts > 0 && r.kRes.join('') == '1', r);
 r = await rollRing(p, H, two[1]); ok('a ball in another ring counts for nothing and says what it was', r.kHits == 1 && r.kI == 2 && r.pops.includes('That is a ' + two[1]) && r.kRes.join('') == '10', r);
 r = await rollRing(p, H, 100); ok('a called 100', r.kHits == 2 && r.kRes.join('') == '101' && r.shT > 0, r);
 r = await H('const a = h.aimFor(60, 300); h.roll(a.pw, a.a); return 1'); r = await settle(p, H); ok('the gutter', r.kHits == 2 && r.kI == 4 && r.pops.includes('Gutter!'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.PAUSE_AT.x, r.PAUSE_AT.y)); await p.waitForTimeout(450); r = await H('return g'); ok('the pause works in Ring Caller', r.paused && r.mode == 'k'); await p.keyboard.press(' '); await p.waitForTimeout(100);
 ok('Ring Caller gives no save', (await H('return h.snapNow()')) === null);
 await H('h.help(2); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 for (let i = 4; i < 12; i++) { const c = (await H('return g.call')); r = await rollRing(p, H, i == 11 ? (c == 100 ? two[0] : 100) : c); if (i == 5) ok('Bronze at 4 called rings (banner)', r.kHits == 4 && r.kMed == 1 && r.bans.includes('BRONZE MEDAL'), r); if (i == 8) ok('Silver at 7: the Polka ball is earned and put on', r.kHits == 7 && r.kMed == 2 && r.kBall && r.rec.sk == 'dot' && r.look == 'dot' && r.rec.km == 2, r); }
 await p.waitForTimeout(200); r = await H('return g');
 ok('after 12 calls the game ends: 9 of 12, Silver, records', r.st == 'over' && r.mode == 'k' && r.kHits == 9 && r.kMed == 2 && r.rec.kb == 9 && r.rec.kg == 1 && r.rec.kh == 9 && r.rec.kn == 12 && r.rec.km == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('no arcade score, no tickets, no save, the other records untouched', (await live()) == 0 && (await tix()) == t1 && (await saved()) == sv0 && r.rec.bs == 300 && r.rec.n == 30 && r.rec.g == 3 && r.rec.h == 1 && r.rec.mb == 120, {l:await live(), t:await tix(), t1, rec:r.rec});
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('the end screen holds for 0.7 s', (await H('return g.st')) == 'over');
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('then Space starts another Ring Caller game', r.st == 'play' && r.mode == 'k' && r.kI == 0 && r.kHits == 0, r);
 // a worse game lowers nothing
 for (let i = 0; i < 12; i++) { await H('const a = h.aimFor(60, 300); h.roll(a.pw, a.a); return 1'); r = await settle(p, H); }
 ok('a worse game lowers nothing', r.st == 'over' && r.kHits == 0 && r.rec.kb == 9 && r.rec.km == 2 && r.rec.kg == 2 && r.rec.sk == 'dot', r);
 await p.waitForTimeout(800); await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250); r = await card(p);
 ok('How to play after a Ring Caller game opens its page: two medals earned, records, fits', r && r.meds == '11,21,30' && r.krec == '9,9,2' && r.go && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-gp=sk-tab0]').click()); await p.waitForTimeout(200); r = await card(p); ok('page 1: the Polka ball is open, the page fits', r && r.balls == 'plain1,stripe1,cone0,star0,dot1' && r.sh <= r.ch + 1 && r.okVis, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(200); ok('Space with nothing focused still closes the card', !(await hasCard(p)));
 r = await H('return g'); await p.mouse.click(...at(B, r.MB.x + r.MB.w/2, r.MB.y + r.MB.h/2)); await p.waitForTimeout(250); r = await H('return g'); ok('Back to the rings returns to the normal start screen with all three buttons', r.mode == 'c' && r.st == 'ready' && r.mbShown && r.cbShown, r);
 // ---- a normal game is saved and survives a reload; Ring Caller cannot start over it ----
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await rollRing(p, H, 100); await H('h.pause(); return 1');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); const sv = await saved(); ok('a normal game closed while paused is saved with its old fields', /"score":100/.test(sv) && /"balls":8/.test(sv) && /"v":1/.test(sv) && Object.keys(JSON.parse(sv)).sort().join() == 'balls,gut,hund,marks,rolled,score,strk,v', sv);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the saved game, the records, the medal and the ball are back', r.st == 'ready' && r.skip && r.score == 100 && r.balls == 8 && r.rec.kb == 9 && r.rec.km == 2 && r.look == 'dot' && !r.paused, r);
 ok('no Ring Caller over a waiting saved game', !r.cbShown && (await H('return h.caller()')) === false);
 await H('h.help(2); return 1'); await p.waitForTimeout(200); r = await card(p); ok('its page says to finish the saved game first', r && r.wait && !r.go, r); await p.keyboard.press('Escape');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('opened and closed without playing: the save is unchanged', (await saved()) == sv, await saved());
 await open(p, app); await resume(p); await p.waitForTimeout(900); B = await box(p); await p.mouse.click(...at(B, 210, 200)); await p.waitForTimeout(300); r = await rollRing(p, H, 100); ok('the saved game plays on', r.score == 200 && r.balls == 7, r);
 // Animations off
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await H('const a = h.aimFor(210, 190); h.roll(a.pw, a.a); return 1'); await p.waitForTimeout(350); r = await H('return g'); ok('Animations off: no trail', r.phase == 'roll' && r.trail == 0, r); await settle(p, H);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-skee-rec', JSON.stringify({bs:320, mb:120, km:1, kb:5, kg:2})));
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the game fits the screen and the three buttons are inside it', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1 && r.mbShown && r.cbShown, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); await q.evaluate(() => document.querySelector('[data-gp=sk-tab2]').click()); await q.waitForTimeout(250); r = await card(q);
 ok('phone: the Ring Caller page fits and sits inside the screen', r && r.l >= -1 && r.r <= r.iw + 1 && r.sh <= r.ch + 1 && r.meds == '11,20,30' && r.oneLine, r && [r.sh, r.ch, r.l, r.r, r.iw, r.meds, r.oneLine]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.evaluate(() => document.querySelector('[data-gp=sk-ok]').click()); await q.waitForTimeout(200); r = await HM('return g');
 await q.touchscreen.tap(...cbXY(B, r)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap on Ring Caller starts it and does not lock the aim', r.st == 'play' && r.mode == 'k' && r.phase == 'aim', r);
 await q.touchscreen.tap(...at(B, r.PAUSE_AT.x, r.PAUSE_AT.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: a tap on the round button pauses', r.paused && r.phase == 'aim', r);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap goes on', !r.paused && r.phase == 'aim', r);
 await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 210, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: two taps roll a ball', r.phase == 'roll' && !!r.ball, r);
 r = await settle(q, HM); ok('phone: the ball stops and the call is counted', r.phase == 'aim' && r.kI == 1 && r.marks.length == 1, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
