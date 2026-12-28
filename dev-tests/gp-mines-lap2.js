// Games Polish, lap 2: Minesweeper (41u). The pause that covers the field, the played-time clock, the Big Meadow (14 by 14, its own records), the Flower Flag, the card's two tabs, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:base});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.mines, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r, s, t0;
 const open = async (q, a) => { await q.evaluate(a+`.open('mines')`); await q.waitForTimeout(1500); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ms-screen]'); return s ? s.textContent : null; });
 const xy = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i);
 const click = async i => { const c = await xy(p, i); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(40); };
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['mines'] || null)`);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, tabs:[...k.querySelectorAll('[data-tab]')].map(e => e.dataset.tab).join(), lock:!!k.querySelector('[data-gp=ms-mlock]'), go:!!k.querySelector('[data-gp=ms-mgo]'), pic:k.querySelectorAll('[data-gp=ms-mpic] rect').length, rec:(k.querySelector('[data-gp=ms-mrec]')||{}).textContent, sks:[...k.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join()}; });
 const wshot = async n => { if (shot) { const w = await p.$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-'+n+'.png')}); } };
 const A1 = [30,31,32,33,34,35,36,37,38,39,0,2,20,22];   // 10 by 10: a click on 55 opens 60 tiles
 const A3 = [0,1,2,3,4,5,6,7,8,9,90,91,92,93];           // 10 by 10: one click on 55 clears it
 const M1 = [...Array(28).keys()].concat([182,183,184,185,186,187]);          // 14 by 14: one click on 105 clears it
 const M2 = [...Array(14).keys()].map(i => 56 + i).concat([...Array(20).keys()]);   // 14 by 14: a wall on row 4, a click on 133 opens rows 5 to 13
 // the code itself
 const src = fs.readFileSync(__dirname + '/../games-skill.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('mines'"));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk));
 await open(p, app);
 // locked
 r = await p.evaluate(() => { const m = document.querySelector('[data-gp=ms-mode]'); return m && {t:m.textContent, open:m.dataset.open, lock:!!m.querySelector('svg rect')}; });
 ok('the start screen has a Big Meadow button with a drawn padlock', r && r.t == 'Big Meadow' && r.open == '0' && r.lock, r);
 await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(200); r = await card(p);
 ok('locked, the button opens the Big Meadow page: it says why, shows a drawn field, has no play button', r && r.lock && !r.go && r.pic > 190 && r.tabs == '0,1,2,3' && /cleared 2 Minesweeper fields\. You have cleared 0/.test(r.txt) && /14 by 14 tiles with 34 mines/.test(r.txt) && /nothing to your arcade score or tickets/.test(r.txt) && /cleared 0 · fastest none yet/.test(r.rec) && (await H('return g')).st == 'ready', r);
 ok('the Big Meadow page fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 await wshot('0');
 await p.click('[data-tab="0"]'); await p.waitForTimeout(150); r = await card(p);
 ok('the How to play page: a Pause line, five flags, and it still fits', r && /Pause\. The round button or Q stops the clock/.test(r.txt) && r.sks == 'plain1,leaf0,camp0,star0,flower0,sun0,crown0' && r.sh <= r.ch + 1, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, the game stays open', !(await card(p)) && (await H('return g')).st == 'ready');
 r = await H('h.meadow(); return 1').catch(() => 0); // the hook can force it; the button cannot (checked above)
 await H('h.back()'); r = await H('return g'); ok('back on the Minesweeper start screen', r.st == 'ready' && !r.big && /MINESWEEPER/.test(await scr(p)), r.st);
 // pause
 const t1 = await tix(), l1 = await live();
 await p.keyboard.press('Space'); await p.waitForTimeout(300);
 await p.click('[data-gp=ms-pause]'); r = await H('return g'); ok('no pause before the first tile (the clock is not running yet)', !r.paused && r.st == 'play', r.paused);
 await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); r = await H('return g'); ok('a field in play (60 tiles open)', r.opened == 60 && !r.paused);
 await p.waitForTimeout(1300); r = await H('return g'); ok('the clock counts played seconds', r.t == 1, r.t);
 await p.click('[data-gp=ms-pause]'); await p.waitForTimeout(100); r = await H('return g'); s = await scr(p);
 const cov = await p.evaluate(() => { const o = document.querySelector('[data-gp=ms-screen]'), g = document.querySelector('[data-gp=ms-grid]').getBoundingClientRect(), r = o.getBoundingClientRect(); return {bg:getComputedStyle(o).backgroundColor, in:r.left <= g.left && r.top <= g.top && r.right >= g.right && r.bottom >= g.bottom, mode:!!o.querySelector('[data-gp=ms-mode]'), help:!!o.querySelector('[data-gp=help]')}; });
 ok('the pause button pauses: a PAUSED screen with the time, st stays play', r.paused && r.st == 'play' && /PAUSED/.test(s) && /0:01 on the clock/.test(s) && /Go on/.test(s), {r:r.paused, s});
 ok('the screen is solid and covers the whole field (no free look); no Big Meadow button on it', /^rgb\(14, 68, 53\)$/.test(cov.bg) && cov.in && !cov.mode && cov.help, cov);
 await H('h.set({padT:350})'); await p.keyboard.press('Space'); r = await H('return g'); ok('a key in the first 0.35 s does not go on', r.paused);
 await wshot('1');
 await H('h.act(0)'); await H('h.alt(1)'); await p.keyboard.press('f'); r = await H('return g'); ok('no tile opens or gets a flag while paused', r.opened == 60 && r.flags == 0 && r.marks[1] == 'c', {o:r.opened, f:r.flags});
 await p.waitForTimeout(2300); r = await H('return g'); ok('the clock stands still in a pause', r.t == 1 && r.paused, r.t);
 r = await H('return h.snap()'); ok('a paused field is still the saved game, with the stopped time', r && r.t == 1 && r.N == 10 && r.cells.filter(v => v & 2).length == 60, r && r.t);
 await p.click('[data-gp=help]'); await p.waitForTimeout(200); r = await card(p); ok('the card can be read in a pause', !!r && /Goal\./.test(r.txt));
 await p.click('[data-tab="1"]'); await p.waitForTimeout(150); r = await card(p); ok('in a pause the Big Meadow page has no play button', r && !r.go, r && r.go);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await H('return g'); ok('Escape closes the card and the pause stays', !r.help && r.paused && /PAUSED/.test(await scr(p)));
 await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await H('return g'); ok('Space goes on', !r.paused && r.st == 'play' && !r.screen, r);
 await p.waitForTimeout(1300); r = await H('return g'); ok('the clock runs again', r.t >= 2 && r.t <= 3, r.t);
 await H('h.blur()'); r = await H('return g'); ok('the game pauses when the window loses focus', r.paused);
 await H('h.set({padT:0})'); await p.click('[data-gp=ms-screen] button'); await p.waitForTimeout(100); r = await H('return g'); ok('Go on (the button) goes on', !r.paused);
 // a paused field survives close, save and reload
 await H('h.blur()'); const snap0 = JSON.stringify(await H('return h.snap()'));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 ok('closing the game removed its hook', await p.evaluate(() => !window.Arcade._dbg.mines));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g'); s = await scr(p);
 ok('after a reload: WELCOME BACK, no Big Meadow button while a saved field waits', r.st == 'ready' && r.keep && /WELCOME BACK/.test(s) && /60 of 86 safe tiles open/.test(s) && !(await p.$('[data-gp=ms-mode]')), {st:r.st, s});
 ok('the waiting save is handed back unchanged', JSON.stringify(await H('return h.snap()')) == snap0);
 await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g'); ok('Resume: the field is back, not paused', r.st == 'play' && r.opened == 60 && !r.paused && r.N == 10, r.st);
 // finish it by hand: open every safe tile left
 await H('for (let i = 0; i < 100; i++) if (!(g.bits[i] & 1) && !(h.gp().bits[i] & 2)) h.act(i); return 1'); await p.waitForTimeout(1400); r = await H('return g'); s = await scr(p);
 ok('field 1 cleared; the Big Meadow is still locked', r.st == 'over' && r.rec.g == 1 && !r.mOpen && /FIELD CLEARED/.test(s) && !/Big Meadow is open/.test(s) && (await p.evaluate(() => document.querySelector('[data-gp=ms-mode]').dataset.open)) == '0', {g:r.rec.g, s});
 await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A3) + ')'); await click(55); await p.waitForTimeout(1400); r = await H('return g'); s = await scr(p);
 ok('field 2 cleared: the end screen says the Big Meadow is open', r.st == 'over' && r.rec.g == 2 && r.mOpen && /The Big Meadow is open!/.test(s), {g:r.rec.g, s});
 r = await p.evaluate(() => { const m = document.querySelector('[data-gp=ms-mode]'); return {open:m.dataset.open, lock:!!m.querySelector('svg rect')}; }); ok('the button has lost its padlock', r.open == '1' && !r.lock, r);
 const rec0 = (await H('return g')).rec, t2 = await tix(), l2 = await live(), sv2 = await saved();
 // into the meadow
 await p.click('[data-gp=help]'); await p.waitForTimeout(200); await p.click('[data-tab="1"]'); await p.waitForTimeout(150); r = await card(p); ok('open, the page has a play button and no lock note', r && r.go && !r.lock, r && {go:r.go, lock:r.lock});
 await p.waitForTimeout(700); await p.click('[data-gp=ms-mgo]'); await p.waitForTimeout(250); r = await H('return g'); s = await scr(p);
 ok('Play the Big Meadow: its own start screen', r.st == 'ready' && r.big && !r.help && /BIG MEADOW/.test(s) && /14 by 14 tiles · 34 mines/.test(s) && /MINES 34/.test(await p.evaluate(() => document.querySelector('[data-gp=ms-left]').textContent)), {st:r.st, s});
 await wshot('2');
 await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g');
 const fit = await p.evaluate(() => { const g = document.querySelector('[data-gp=ms-grid]').getBoundingClientRect(), w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), cs = [...document.querySelectorAll('[data-gp=ms-cell]')], a = cs[0].getBoundingClientRect(), z = cs[cs.length-1].getBoundingClientRect(); return {n:cs.length, cw:a.width, in:a.left >= g.left && z.right <= g.right + .5 && z.bottom <= g.bottom + .5 && g.bottom <= w.bottom, sq:Math.abs(a.width - a.height) < 1}; });
 ok('a 14 by 14 field with 34 mines, 196 square tiles inside the frame', r.st == 'play' && r.N == 14 && r.M == 34 && r.big && r.marks == 'c'.repeat(196) && fit.n == 196 && fit.in && fit.sq && fit.cw > 24, {N:r.N, fit});
 await H('return h.lay(' + JSON.stringify(M2) + ')'); await click(133); r = await H('return g');
 ok('a click opens the patch below the wall (126 tiles), numbers along it', r.opened == 126 && r.nums[70] == 2 && r.nums[75] == 3 && r.nums[133] == 0, {o:r.opened, n:r.nums[70]});
 ok('the meadow is never the saved game, and the arcade score, tickets and saved slot do not move', (await H('return h.snap()')) == null && (await tix()) == t2 && (await live()) == l2 && (await saved()) == sv2, {t:await tix(), t2, l:await live(), l2});
 await p.waitForTimeout(450); await wshot('3');
 await p.click('[data-gp=ms-pause]'); await p.waitForTimeout(100); r = await H('return g'); ok('pause works in the meadow', r.paused && /PAUSED/.test(await scr(p)));
 await H('h.set({padT:0})'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
 await click(56); await p.waitForTimeout(1500); r = await H('return g'); s = await scr(p);
 ok('a mine ends it: BOOM, played 1, nothing cleared, Minesweeper records untouched', r.st == 'over' && /BOOM/.test(s) && r.rec.mp == 1 && !r.rec.mc && r.rec.mb == 630 && r.rec.pl == rec0.pl && r.rec.bo == rec0.bo && r.rec.g == 2 && r.rec.ws == rec0.ws && r.rec.op == rec0.op && JSON.stringify(r.rec.bs) == JSON.stringify(rec0.bs), {s, rec:r.rec, rec0});
 ok('its end screen offers Minesweeper as the way back', (await p.evaluate(() => document.querySelector('[data-gp=ms-mode]').textContent)) == 'Minesweeper');
 await p.waitForTimeout(750); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g'); ok('New field stays in the meadow', r.st == 'play' && r.big && r.N == 14);
 await H('return h.lay(' + JSON.stringify(M1) + ')'); await H('h.set({t:75})'); await click(105); await p.waitForTimeout(1500); r = await H('return g'); s = await scr(p);
 ok('a cleared meadow: MEADOW CLEARED, its own records, the Flower Flag earned and put on', r.st == 'over' && /MEADOW CLEARED/.test(s) && /1:15 on the clock · score 1435/.test(s) && /Big Meadows cleared: 1/.test(s) && /New flag: Flower Flag!/.test(s) && /New flag: Crown!/.test(s) && r.rec.mc == 1 && r.rec.mf == 75 && r.rec.mb == 1435 && r.rec.mp == 2 && r.look == 'crown', {s, rec:r.rec, look:r.look});
 ok('Minesweeper records, the arcade score, tickets and the saved slot still have not moved', r.rec.g == 2 && r.rec.pl == rec0.pl && JSON.stringify(r.rec.gd) == JSON.stringify(rec0.gd) && JSON.stringify(r.rec.bt) == JSON.stringify(rec0.bt) && r.rec.bw == rec0.bw && (await tix()) == t2 && (await live()) == l2 && (await saved()) == sv2, {rec:r.rec, t:await tix(), t2});
 await wshot('4');
 // back to Minesweeper
 await p.waitForTimeout(750); await p.click('[data-gp=ms-mode]'); await p.waitForTimeout(250); r = await H('return g'); s = await scr(p);
 ok('the button leads back to the Minesweeper start screen', r.st == 'ready' && !r.big && /MINESWEEPER/.test(s) && /10 by 10 tiles · 14 mines/.test(s), {s});
 await p.keyboard.press('Space'); await p.waitForTimeout(300); await H('return h.lay(' + JSON.stringify(A1) + ')'); await click(55); r = await H('return g');
 const fl = await p.evaluate(() => { window.Arcade._dbg.mines.alt(30); return document.querySelector('[data-gp=ms-cell][data-i="30"]').innerHTML.includes('#8E2F2B'); });
 ok('Minesweeper plays as before (10 by 10, score to the arcade, a save) and plants the Flower Flag', r.N == 10 && r.opened == 60 && !r.big && (await live()) == 300 && !!(await H('return h.snap()')) && fl, {N:r.N, l:await live(), fl});
 await wshot('5');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); r = await H('return g');
 ok('after a reload the meadow records, the flag and the saved Minesweeper field are all there', r.rec.mc == 1 && r.rec.mf == 75 && r.rec.mb == 1435 && r.rec.mp == 2 && r.rec.g == 2 && r.look == 'crown' && r.keep && /WELCOME BACK/.test(await scr(p)), r.rec);
 ok('no page errors (desktop)', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs);
 await b.close();
 // an old record file (lap 1 fields only) and a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:base}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-mines-rec', JSON.stringify({g:5, gd:{'10':5}, bt:{'10':33}, bs:{'10':1265}, op:900, bo:4, pl:9, sv:1, ws:2, bw:3, sk:'leaf'})));
 await open(q, M.app); r = await HM('return g');
 ok('phone: an old record file loads unchanged and opens the meadow', r.rec.g == 5 && r.rec.bt['10'] == 33 && r.rec.bw == 3 && r.look == 'leaf' && r.mOpen && r.rec.mc == null, r.rec);
 await q.tap('[data-gp=ms-mode]'); await q.waitForTimeout(250); await q.tap('[data-gp=ms-screen] button'); await q.waitForTimeout(350); r = await HM('return g');
 const ph = await q.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]').getBoundingClientRect(), pb = document.querySelector('[data-gp=ms-pause]').getBoundingClientRect(), fm = document.querySelector('[data-gp=ms-fmode]').getBoundingClientRect(), lf = document.querySelector('[data-gp=ms-left]').getBoundingClientRect(), c = document.querySelector('[data-gp=ms-cell]').getBoundingClientRect(); return {in:pb.right <= w.right - 4 && lf.left >= w.left + 4 && w.right <= innerWidth + 1 && w.left >= -1, gap:pb.left - fm.right, pw:pb.width, cw:c.width}; });
 ok('phone: the meadow starts by taps; the top line with the pause button fits in the board', r.st == 'play' && r.big && r.N == 14 && ph.in && ph.gap >= 2, {st:r.st, ph});
 await HM('return h.lay(' + JSON.stringify(M2) + ')'); const c = await xy(q, 133); await q.touchscreen.tap(c[0], c[1]); await q.waitForTimeout(200); r = await HM('return g');
 ok('phone: a tap opens the patch', r.opened == 126, r.opened);
 await q.tap('[data-gp=ms-pause]'); await q.waitForTimeout(450); r = await HM('return g'); ok('phone: the pause button pauses', r.paused);
 if (shot) { const w = await q.$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-6.png')}); }
 await q.tap('[data-gp=ms-screen] button'); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: Go on by a tap', !r.paused && r.st == 'play');
 if (shot) { const w = await q.$('[data-gp=ms-wrap]'); await w.screenshot({path:shot.replace('.png','-7.png')}); }
 ok('no page errors (phone)', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs);
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
