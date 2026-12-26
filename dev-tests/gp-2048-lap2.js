// Games Polish, lap 2: 2048 (40y). Garden backdrop, mouse drag, ask twice before a new board, the Seed Sprint (own best score, pays nothing, never the saved game).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); }); await seenWN(p);   /* 44w: the What's New window must not lie over the game */
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2]; const clip = {x:300,y:40,width:770,height:760};
 const W = ms => p.waitForTimeout(ms);
 const txt = sel => p.evaluate(s => { const x = document.querySelector(s); return x ? x.textContent : null; }, sel);
 const clickBtn = t => p.evaluate(t2 => { const x = [...document.querySelectorAll('button')].find(q => q.textContent == t2); x.click(); }, t);
 await p.evaluate(() => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); localStorage.setItem('wl-2048-rec', JSON.stringify({'4x2':{t:32}})); });
 await p.evaluate(app+`.open('2048')`); await W(1500);
 let r = await p.evaluate(() => { const bg = document.querySelector('[data-gp=bg]'), a = document.querySelector('[data-gp=area]'); return {bg:!!bg && bg.querySelectorAll('svg path').length, sh:getComputedStyle(a).boxShadow, emoji:/\p{Extended_Pictographic}|[\u2190-\u21ff]/u.test(a.parentElement.textContent)}; });
 ok('a drawn backdrop and a framed board, no arrow or emoji characters', r.bg > 8 && /inset/.test(r.sh) && !r.emoji, r);
 // locked sprint
 await p.click('[data-gp=help]'); await W(200);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'), s = c.querySelector('[data-gp="sp-start"]'), k = c.firstChild; return {can:s.dataset.can, t:s.textContent, txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight}; });
 ok('the card explains the Seed Sprint and it is locked before a 64 tile', r.can == '0' && /locked/.test(r.t) && /Seed Sprint\./.test(r.txt) && /opens when you make a 64/.test(r.txt), r);
 ok('the card still fits without scrolling', r.sh <= r.ch + 1, r);
 await p.click('[data-gp="sp-start"]'); await W(150);
 ok('a locked sprint button does nothing', (await G('return g.sprint')) === false);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await p.keyboard.press('Escape'); await W(200);
 // mouse drag
 await G('g.set([[0,0,2],[0,1,2],[3,3,4]])'); await W(100);
 const ar = await p.evaluate(() => { const q = document.querySelector('[data-gp=area]').getBoundingClientRect(); return {x:q.left + q.width/2, y:q.top + q.height/2}; });
 await p.mouse.move(ar.x, ar.y); await p.mouse.down(); await p.mouse.move(ar.x - 8, ar.y); await p.mouse.up(); await W(200);
 ok('a tiny mouse drag does nothing', JSON.stringify((await G('return g.tiles')).map(t => t[2]).sort()) == '[2,2,4]');
 await p.mouse.move(ar.x + 60, ar.y); await p.mouse.down(); await p.mouse.move(ar.x - 60, ar.y + 10, {steps:4}); await p.mouse.up(); await W(250);
 r = await G('return g.tiles');
 ok('a mouse drag to the left moves the board (2 + 2 = 4 at the left)', r.some(t => t[0] == 0 && t[1] == 0 && t[2] == 4), r);
 await G('g.set([[0,0,8],[0,3,16]])'); await W(100);
 await p.mouse.move(ar.x, ar.y - 60); await p.mouse.down(); await p.mouse.move(ar.x + 5, ar.y + 60, {steps:4}); await p.mouse.up(); await W(250);
 r = await G('return g.tiles'); ok('a drag down moves the tiles down', r.some(t => t[0] == 3 && t[1] == 0 && t[2] == 8) && r.some(t => t[0] == 3 && t[1] == 3 && t[2] == 16), r);
 await G('g.set([[0,0,2],[0,1,2],[3,3,4]])'); await p.keyboard.press('ArrowLeft'); await W(250);
 // ask twice before a new board
 await clickBtn('5'); await W(150);
 r = {size:await G('return g.size'), note:await txt('[data-gp=note]')};
 ok('with points on the board, one tap on SIZE only asks', r.size == 4 && /Tap again/.test(r.note || ''), r);
 await clickBtn('5'); await W(250);
 ok('the second tap starts the new board', (await G('return g.size')) == 5);
 await clickBtn('4'); await W(250);
 ok('a board with no points changes at once', (await G('return g.size')) == 4);
 // unlock
 await G('g.set([[0,0,32],[0,1,32],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await W(250);
 r = await G('return {open:g.spOpen, rec:g.rec["4x2"]}'); ok('a 64 tile opens the sprint', r.open && r.rec.t == 64, r);
 await p.keyboard.press('ArrowDown'); await W(250);
 const classic = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 const shellScore = () => p.evaluate('(()=>{ const s = '+app+'.state; return JSON.stringify([s.liveScore]); })()');
 const ss0 = await shellScore();
 await p.click('[data-gp=help]'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300);
 r = await G('return {sprint:g.sprint, left:g.spLeft, n:g.tiles.length, score:g.score, help:g.helpOpen}');
 const lab = async () => ({hint:await p.evaluate(() => document.querySelector('[data-gp=help]').parentElement.textContent), end:await p.evaluate(() => getComputedStyle(document.querySelector('[data-gp="sp-end"]')).display)});
 let l = await lab();
 ok('Start a Seed Sprint: a fresh board, 60 moves, the card is closed', r.sprint && r.left == 60 && r.n == 2 && r.score == 0 && !r.help && /60 MOVES LEFT/.test(l.hint) && /SPRINT BEST 0/.test(l.hint) && l.end != 'none', {r, l});
 await G('g.set([[0,0,64],[0,1,64],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await W(250);
 r = await G('return {left:g.spLeft, score:g.score, rec:g.rec["4x2"], goalDone:g.goalDone}'); l = await lab();
 ok('a sprint move counts down and scores by the same rule (128 = +12.8)', r.left == 59 && Math.abs(r.score - 12.8) < 1e-6 && /59 MOVES LEFT/.test(l.hint), {r, l});
 ok('a sprint tile does not touch the best-tile record', r.rec.t == 64, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await clickBtn('5'); await W(150);
 ok('SIZE is held during a sprint', (await G('return g.size')) == 4 && /End the sprint first/.test(await txt('[data-gp=note]') || ''));
 // closing during a sprint keeps the classic board as the saved game
 await p.evaluate(app+'.closeAll()'); await W(900);
 r = await p.evaluate(`(${app}.P.saves||{})['2048']`);
 ok('closing during a sprint saves your own board, not the sprint', r && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.vals.slice().sort()) == JSON.stringify(classic.t.slice().sort()), {r, classic});
 const reopen = async () => { await p.evaluate(app+`.open('2048')`); await W(1500); for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(300); } await W(900); };
 await reopen();
 r = await G('return {sprint:g.sprint, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('opening again gives your own board back', !r.sprint && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()), r);
 // the end of a sprint
 await p.click('[data-gp=help]'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300);
 await G('g.set([[0,0,16],[0,1,16],[3,3,2]]); g.setLeft(1)'); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="sp-done"]'), g:await G('return {over:g.over, rec:g.rec["4x2"], left:g.spLeft}')};
 ok('the last move ends the sprint: NEW BEST SPRINT, 3 points kept', /NEW BEST SPRINT/.test(r.done || '') && /3 points in 60 moves/.test(r.done) && r.g.over && r.g.rec.sp == 3 && r.g.rec.sn == 1 && r.g.left == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 await p.keyboard.press('Enter'); await W(100);
 ok('Enter in the first 0.7 s does not skip the end card', !!(await txt('[data-gp="sp-done"]')));
 await W(800); await p.keyboard.press('Enter'); await W(300);
 r = await G('return {sprint:g.sprint, left:g.spLeft, over:g.over, n:g.tiles.length}');
 ok('Enter then starts the next sprint', r.sprint && r.left == 60 && !r.over && r.n == 2 && !(await txt('[data-gp="sp-done"]')), r);
 await G('g.set([[0,0,2],[0,1,2],[3,3,2]]); g.setLeft(1)'); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="sp-done"]'), rec:await G('return g.rec["4x2"]')};
 ok('a lower sprint does not lower the best (SPRINT DONE, best 3)', /SPRINT DONE/.test(r.done || '') && /best 3/.test(r.done) && r.rec.sp == 3 && r.rec.sn == 2, r);
 await W(800); await p.keyboard.press('Escape'); await W(400);
 r = {game:await p.evaluate(app+'.state.game'), g:await G('return {sprint:g.sprint, over:g.over, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}'), l:await lab()};
 ok('Escape leaves the end card for your own board and the game stays open', r.game == '2048' && !r.g.sprint && !r.g.over && Math.floor(r.g.score) == Math.floor(classic.score) && JSON.stringify(r.g.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()) && /BEST TILE 64/.test(r.l.hint) && r.l.end == 'none', r);
 ok('the arcade score line was never touched by the sprints', (await shellScore()) == ss0, {ss0, now:await shellScore()});
 // a full board ends a sprint early
 await p.click('[data-gp=help]'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300);
 await G('g.set([[0,0,2],[0,1,4],[0,2,2],[0,3,4],[1,0,4],[1,1,2],[1,2,4],[1,3,2],[2,0,32],[2,1,4],[2,2,2],[2,3,4],[3,0,8],[3,1,16],[3,2,2]])'); await p.keyboard.press('ArrowRight'); await W(300);
 r = await txt('[data-gp="sp-done"]'); ok('a sprint also ends when the board fills up', /in 1 moves \(the board filled up\)/.test(r || ''), r);
 await W(800); await p.click('[data-gp="sp-again"]'); await W(300);
 await G('g.set([[0,0,2],[0,1,2],[3,3,4]])'); await p.keyboard.press('ArrowLeft'); await W(200);
 await p.click('[data-gp="sp-end"]'); await W(150);
 ok('End sprint asks once when moves were made', (await G('return g.sprint')) && /Tap again to end/.test(await txt('[data-gp=note]') || ''));
 await p.click('[data-gp="sp-end"]'); await W(300);
 ok('the second tap goes back to your own board', !(await G('return g.sprint')) && JSON.stringify((await G('return g.tiles.map(t => [t[0],t[1],t[2]])')).sort()) == JSON.stringify(classic.t.slice().sort()));
 // reload: the sprint best and the classic board are still there
 await p.keyboard.press('ArrowUp'); await W(250); const cl2 = await G('return {score:g.score, t:g.tiles.map(t => t[2]).sort((a,b)=>a-b)}');
 await p.evaluate(app+'.closeAll()'); await W(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500);
 await p.reload(); await W(5500); await seenWN(p); await reopen();
 r = await G('return {score:g.score, t:g.tiles.map(t => t[2]).sort((a,b)=>a-b), rec:g.rec["4x2"], open:g.spOpen, sprint:g.sprint}');
 ok('after a reload: your board, the best tile and the sprint best are all still there', JSON.stringify(r.t) == JSON.stringify(cl2.t) && Math.floor(r.score) == Math.floor(cl2.score) && r.rec.t == 64 && r.rec.sp == 3 && r.open && !r.sprint, {r, cl2});
 // an unreadable record file is never written by a sprint
 await p.evaluate(app+'.closeAll()'); await W(1200); console.log('   game closed:', await p.evaluate(() => !(window.Arcade._dbg && window.Arcade._dbg.g2048)), await p.evaluate(app+'.state.game')); await p.evaluate(() => localStorage.setItem('wl-2048-rec', '{not json')); await reopen();
 await p.click('[data-gp=help]'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300);
 await G('g.set([[0,0,16],[0,1,16],[3,3,2]]); g.setLeft(1)'); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {done:await txt('[data-gp="sp-done"]'), file:await p.evaluate(() => localStorage.getItem('wl-2048-rec'))}; ok('an unreadable record file is left alone even when a sprint ends', /SPRINT/.test(r.done || '') && r.file == '{not json', r);
 // phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await seenWN(q);
   await q.evaluate(() => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); localStorage.setItem('wl-2048-rec', JSON.stringify({'4x2':{t:128}})); });
   await q.evaluate(ph.app+`.open('2048')`); await q.waitForTimeout(1800);
   const GQ = s2 => q.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s2 + ' })()');
   await q.tap('[data-gp=help]'); await q.waitForTimeout(300); await q.tap('[data-gp="sp-start"]'); await q.waitForTimeout(400);
   ok('phone: a tap starts the sprint', (await GQ('return g.sprint')) === true);
   await GQ('g.set([[0,0,2],[0,1,2],[3,3,4]]); g.setLeft(1)');
   const a2 = await q.evaluate(() => { const r = document.querySelector('[data-gp=area]').getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width}; });
   await q.evaluate(({x, y, w}) => { const el = document.elementFromPoint(x, y); const T = (tx, ty) => new Touch({identifier:1, target:el, clientX:tx, clientY:ty}); el.dispatchEvent(new TouchEvent('touchstart', {bubbles:true, touches:[T(x + w*.3, y)], changedTouches:[T(x + w*.3, y)]})); el.dispatchEvent(new TouchEvent('touchend', {bubbles:true, touches:[], changedTouches:[T(x - w*.3, y)]})); }, a2);
   await q.waitForTimeout(400);
   const d = await q.evaluate(() => { const c = document.querySelector('[data-gp="sp-done"]'); if (!c) return null; const bs = [...c.querySelectorAll('button')].map(x => x.getBoundingClientRect()); return {t:c.textContent, fit:bs.every(r => r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.width > 0)}; });
   ok('phone: one swipe is one move (not two), the end card and both buttons are on screen', d && /in 60 moves/.test(d.t) && d.fit, d);
   if (shot) await q.screenshot({path:shot.replace('.png','-4.png')});
   await q.waitForTimeout(800); await q.tap('[data-gp="sp-back"]'); await q.waitForTimeout(300);
   ok('phone: Back to my board works by tap', (await GQ('return g.sprint')) === false);
   ok('phone: no page errors', ph.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, ph.errs.slice(0,3));
   await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0,3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
})();
