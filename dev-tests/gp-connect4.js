// Games Polish, lap 1: Connect 4 (39b). Drawn discs with marks, landing preview, last-move ring, win rings, records, disc looks,
// the How to play card, the control rows fitting the board, finger input, the save after a reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s + ' })()');
 const shot = process.argv[2];
 const E = (n) => [...Array(6)].map(() => Array(7).fill(0));
 const openIt = async (q, a) => { await q.evaluate(a+`.open('connect4')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(250); } await q.waitForTimeout(600); };
 // an older record file with only some fields: nothing in it may be lost
 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:2, w4:2, l:1, bs:2})); localStorage.removeItem('wl-c4-var'); localStorage.removeItem('wl-c4-mode'); });
 await openIt(p, app);
 let r = await G('return {K:g.K, R:g.R, N:g.N, turn:g.turn, mode:g.mode, rival:g.rival, rec:g.rec}');
 ok('opens as 7 x 6, Connect 4, your move, the old record file read', r.K == 7 && r.R == 6 && r.N == 4 && r.turn == 1 && r.mode == 'play' && r.rec.w == 2 && r.rec.l == 1 && r.rec.bs == 2, r);
 const fitQ = () => { const bd = document.querySelector('[data-gp=hit]').parentElement, B = bd.getBoundingClientRect(); const bad = [...bd.querySelectorAll('button, select, [data-gp=rec], [data-gp=line]')].filter(x => !x.closest('[data-gp=card]')).map(x => { const q = x.getBoundingClientRect(); return q.width && (q.left < B.left - .5 || q.right > B.right + .5 || q.bottom > B.bottom + .5) ? x.textContent.slice(0, 12) : null; }).filter(Boolean); return {bad, txt:bd.textContent}; };
 r = await p.evaluate(fitQ);
 ok('every button under the board is inside the board (Connect 5 and 6 were cut off)', r.bad.length == 0, r.bad);
 ok('no arrow characters or emojis in the game text', !/[\u2190-\u21FF]/.test(r.txt) && !/\p{Extended_Pictographic}/u.test(r.txt.replace(/[\u265B]/g, '')), r.txt.slice(0, 200));
 // aim with the mouse: column light and landing preview
 const hit = await p.evaluate(() => { const q = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:q.left, y:q.top, w:q.width, h:q.height}; });
 const colX = c => hit.x + hit.w * (c + .5) / 7;
 await p.mouse.move(colX(2), hit.y + hit.h / 2); await p.waitForTimeout(300);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=col]'), l = document.querySelector('[data-gp=land]'), gh = document.querySelector('[data-gp=ghost] [data-gp=mark]'); return {col:c.style.opacity, land:l.style.opacity, rc:l.dataset.rc, mark:gh.dataset.mark, svg:!!gh.querySelector('svg path')}; });
 ok('hovering column 3 lights it and shows where the disc will land; the waiting disc has a drawn leaf', (await G('return g.aim')) == 2 && r.col == '1' && +r.land > 0 && r.rc == '5,2' && r.mark == 'leaf' && r.svg, r);
 await p.mouse.click(colX(2), hit.y + hit.h / 2); await p.waitForTimeout(2600);
 r = await G('return {g:g.g, turn:g.turn, moves:g.moves, busy:g.busy}');
 const flat = r.g.flat();
 ok('a click drops one lime disc, the rival answers with one pink disc', r.g[5][2] == 1 && flat.filter(v => v == 1).length == 1 && flat.filter(v => v == 2).length == 1 && r.turn == 1 && r.moves == 1, r);
 let d = await p.evaluate(() => { const ds = [...document.querySelectorAll('[data-gp=mark]')].filter(m => m.parentElement.dataset.rc); const last = document.querySelector('[data-gp=last]'); return {marks:ds.map(m => m.parentElement.dataset.p + m.dataset.mark).sort(), last:last.style.opacity, lastLeft:last.style.left}; });
 ok('lime has a leaf, pink has a flower, a ring marks the last disc', JSON.stringify(d.marks) == '["1leaf","2flower"]' && d.last == '1', d);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:380,y:40,width:610,height:760}});
 // keys: Caps Lock letters, a held Space is one drop
 await G('g.set([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]], 0)'); await p.waitForTimeout(200);
 const a0 = await G('return g.aim'); await p.keyboard.press('A'); await p.keyboard.press('A'); await p.keyboard.press('D');
 ok('A and D aim with Caps Lock on', (await G('return g.aim')) == a0 - 1, {a0});
 await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.waitForTimeout(2600); await p.keyboard.down(' '); await p.waitForTimeout(400); await p.keyboard.up(' '); await p.waitForTimeout(2200);
 r = await G('return {moves:g.moves, n:g.g.flat().filter(v => v == 1).length}');
 ok('holding Space drops one disc, not one after every rival move', r.moves == 1 && r.n == 1, r);
 // a win: rings, score rule unchanged, records, the third win earns the Acorn disc
 await G('g.set([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[2,2,2,0,0,0,0],[1,1,1,0,0,0,1]], 3)'); await p.waitForTimeout(200);
 await p.mouse.click(colX(3), hit.y + hit.h / 2); await p.waitForTimeout(1300);
 r = await G('return {done:g.done, rec:g.rec, streak:g.streak, moves:g.moves}');
 d = await p.evaluate(() => ({win:document.querySelectorAll('[data-gp=win]').length, last:document.querySelector('[data-gp=last]').style.opacity, recL:document.querySelector('[data-gp=rec]').textContent}));
 ok('four in a row: four gold rings, the record counts it and keeps the old fields', r.done && d.win == 4 && r.rec.w == 3 && r.rec.w4 == 3 && r.rec.l == 1 && r.rec.bs == 2 && r.rec.fast == 4 && r.rec.g == 1 && /WINS 3 · STREAK 1 · BEST STREAK 2/.test(d.recL), {r, d});
 await p.waitForTimeout(1200);
 d = await p.evaluate(() => { const o = [...document.querySelectorAll('[data-ov]')].pop(); return o && o.textContent; });
 ok('the end screen: FOUR IN A ROW, score 372 (the old rule), the new disc named', /FOUR IN A ROW/.test(d || '') && /Won in 4 moves · score 372/.test(d) && /New disc: Acorn/.test(d), d);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:380,y:40,width:610,height:760}});
 ok('sparks clean themselves up', await p.evaluate(() => document.querySelectorAll('[data-gp=spark]').length) == 0);
 await p.evaluate(() => { [...document.querySelectorAll('[data-ov] button')].pop().click(); }); await p.waitForTimeout(500);
 r = await G('return {done:g.done, n:g.g.flat().filter(Boolean).length, streak:g.streak}');
 ok('Next round: a clean board, rings gone, the streak kept', !r.done && r.n == 0 && r.streak == 1 && await p.evaluate(() => document.querySelectorAll('[data-gp=win]').length) == 0, r);
 // a loss
 await G('g.set([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,2],[1,0,0,0,0,0,2],[1,1,0,0,0,0,2]], 3)'); await p.waitForTimeout(200);
 await p.mouse.click(colX(3), hit.y + hit.h / 2); await p.waitForTimeout(2600);
 r = await G('return {done:g.done, rec:g.rec, streak:g.streak}');
 ok('the rival takes its four: a loss is counted, the streak resets, wins are not lowered', r.done && r.rec.l == 2 && r.rec.w == 3 && r.streak == 0 && r.rec.bs == 2, r);
 await p.waitForTimeout(1500); await p.evaluate(() => { const x = [...document.querySelectorAll('[data-ov] button')].pop(); if (x) x.click(); }); await p.waitForTimeout(500);
 // the card
 await p.click('[data-gp=help]'); await p.waitForTimeout(250);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, w:c.querySelector('[data-rec=w]').textContent, fast:c.querySelector('[data-rec=fast]').textContent, looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have), svgs:c.querySelectorAll('[data-look] svg').length, emoji:/\p{Extended_Pictographic}/u.test(c.textContent)}; });
 ok('How to play opens with the rules, the records and seven discs since 46v (Leaf and Acorn earned)', r && /How to play/.test(r.txt) && /Goal\./.test(r.txt) && /Wins3/.test(r.w) && /4 moves/.test(r.fast) && r.looks.join() == 'leaf1,acorn1,pine0,star0,shroom0,clover0,ribbon0' && r.svgs == 7 && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:380,y:40,width:610,height:760}});
 const aim1 = await G('return g.aim'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press(' '); await p.waitForTimeout(300);
 r = await G('return {aim:g.aim, moves:g.moves, help:g.help}');
 ok('keys do nothing to the board under the card (Space only closes it)', r.aim == aim1 && r.moves == 0 && !r.help, r);
 await p.click('[data-gp=help]'); await p.waitForTimeout(200);
 await p.click('[data-look=pine]'); await p.waitForTimeout(100); const lk0 = await G('return g.look');
 await p.click('[data-look=acorn]'); await p.waitForTimeout(150);
 r = await G('return {look:g.look, saved:JSON.parse(localStorage.getItem("wl-c4-rec")).look}');
 d = await p.evaluate(() => document.querySelector('[data-gp=ghost] [data-gp=mark]').dataset.mark);
 ok('a locked disc cannot be picked; the Acorn can, and the waiting disc changes at once', lk0 == 'leaf' && r.look == 'acorn' && r.saved == 'acorn' && d == 'acorn', {lk0, r, d});
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await p.evaluate(() => !!document.querySelector('[data-gp=card]')), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'connect4', r);
 // watch mode says so and plays by itself, then back to Play
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == 'Watch AIs').click(); }); await p.waitForTimeout(3500);
 r = await G('return {mode:g.mode, n:g.g.flat().filter(Boolean).length}'); d = await p.evaluate(() => document.querySelector('[data-gp=rec]').textContent);
 ok('Watch AIs: discs fall by themselves and the line says no score', r.mode == 'watch' && r.n >= 2 && /WATCHING/.test(d), {r, d});
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == 'Play').click(); }); await p.waitForTimeout(600);
 // bigger board: rows still fit
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == '10×10').click(); }); await p.waitForTimeout(700);
 r = await p.evaluate(fitQ); const big = await G('return {K:g.K, R:g.R}');
 ok('10 x 10: everything still inside the board', big.K == 10 && big.R == 10 && r.bad.length == 0, {big, bad:r.bad});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == '7×6').click(); }); await p.waitForTimeout(700);
 // save and reload
 const h2 = await p.evaluate(() => { const q = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:q.left, y:q.top, w:q.width, h:q.height}; });
 await p.mouse.click(h2.x + h2.w * 1.5 / 7, h2.y + h2.h / 2); await p.waitForTimeout(2600);
 const before = await G('return {g:g.g, moves:g.moves, turn:g.turn}');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return {g:g.g, moves:g.moves, turn:g.turn, rec:g.rec, look:g.look}');
 d = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mark]')].filter(m => m.parentElement.dataset.rc).map(m => m.parentElement.dataset.p + m.dataset.mark).sort());
 ok('after a reload the saved board comes back with drawn discs', JSON.stringify(r.g) == JSON.stringify(before.g) && r.moves == before.moves && r.turn == 1 && JSON.stringify(d) == '["1acorn","2flower"]', {r, before, d});
 ok('after a reload the records and the chosen disc are still there', r.rec.w == 3 && r.rec.l == 2 && r.rec.bs == 2 && r.look == 'acorn', r.rec);
 // an unreadable record file is never written over
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', '{not json'); });
 await openIt(p, app);
 await G('g.set([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[2,2,2,0,0,0,0],[1,1,1,0,0,0,1]], 3)'); await p.waitForTimeout(200);
 const h3 = await p.evaluate(() => { const q = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:q.left, y:q.top, w:q.width, h:q.height}; });
 await p.mouse.click(h3.x + h3.w * 3.5 / 7, h3.y + h3.h / 2); await p.waitForTimeout(1200);
 ok('an unreadable record file is left alone after a win', (await G('return g.done')) && await p.evaluate(() => localStorage.getItem('wl-c4-rec')) == '{not json');
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p;
   await openIt(q, ph.app);
   const GQ = s2 => q.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s2 + ' })()');
   let t = await q.evaluate(fitQ); const hb = await q.evaluate(() => { const x = document.querySelector('[data-gp=help]').getBoundingClientRect(); return x.width > 0 && x.right <= innerWidth + 1; });
   ok('phone: the line says tap, every button is inside the board, How to play is on screen', /tap a column/.test(t.txt) && t.bad.length == 0 && hb, t.bad);
   const hq = await q.evaluate(() => { const z = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:z.left, y:z.top, w:z.width, h:z.height}; });
   await q.touchscreen.tap(hq.x + hq.w * 5.5 / 7, hq.y + hq.h * .6); await q.waitForTimeout(2800);
   t = await GQ('return {g:g.g, moves:g.moves}');
   ok('phone: one tap drops exactly one disc in the tapped column', t.g[5][5] == 1 && t.moves == 1 && t.g.flat().filter(v => v == 1).length == 1, t);
   // slide to aim, let go to drop; let go off the board drops nothing
   const ev = (type, x, y) => q.evaluate(({type, x, y}) => { document.querySelector('[data-gp=hit]').dispatchEvent(new PointerEvent(type, {bubbles:true, pointerId:7, pointerType:'touch', clientX:x, clientY:y, isPrimary:true})); }, {type, x, y});
   await ev('pointerdown', hq.x + hq.w * .5 / 7, hq.y + hq.h / 2); await ev('pointermove', hq.x + hq.w * 1.5 / 7, hq.y + hq.h / 2); await ev('pointermove', hq.x + hq.w * 6.5 / 7, hq.y + hq.h / 2); await q.waitForTimeout(250);
   t = await GQ('return {aim:g.aim, moves:g.moves}'); ok('phone: sliding a finger moves the aim without dropping', t.aim == 6 && t.moves == 1, t);
   await ev('pointerup', hq.x + hq.w * 6.5 / 7, hq.y + hq.h + 200); await q.waitForTimeout(300);
   ok('phone: letting go far off the board drops nothing', (await GQ('return g.moves')) == 1);
   await ev('pointerdown', hq.x + hq.w * .5 / 7, hq.y + hq.h / 2); await ev('pointermove', hq.x + hq.w * 6.5 / 7, hq.y + hq.h / 2); await ev('pointerup', hq.x + hq.w * 6.5 / 7, hq.y + hq.h / 2); await q.waitForTimeout(2800);
   t = await GQ('return {g:g.g, moves:g.moves}'); ok('phone: slide and let go drops in the column under the finger', t.moves == 2 && t.g.some(row => row[6] == 1), t);
   const hb2 = await q.evaluate(() => { const x = document.querySelector('[data-gp=help]').getBoundingClientRect(); return {x:x.left + x.width / 2, y:x.top + x.height / 2}; });
   await q.evaluate(() => document.querySelector('[data-gp=help]').scrollIntoView({block:'center'})); await q.waitForTimeout(200);
   const hb3 = await q.evaluate(() => { const x = document.querySelector('[data-gp=help]').getBoundingClientRect(); return {x:x.left + x.width / 2, y:x.top + x.height / 2}; });
   await q.touchscreen.tap(hb3.x, hb3.y); await q.waitForTimeout(300);
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, kr = k.getBoundingClientRect(); return {txt:/Tap a column/.test(c.textContent), sh:k.scrollHeight, ch:k.clientHeight, in:kr.left >= -1 && kr.right <= innerWidth + 1}; });
   ok('phone: the card opens by tap, speaks of tapping and fits', t && t.txt && t.sh <= t.ch + 1 && t.in, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
   await q.evaluate(() => document.querySelector('[data-gp=ok]').click()); await q.waitForTimeout(200);
   if (shot) { await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(200); await q.screenshot({path:shot.replace('.png','-6.png')}); }
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
