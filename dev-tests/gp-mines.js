// Games Polish, lap 1: Minesweeper (39n). Drawn field, flags and mines, keys, quick open, Flag mode, How to play card, records, flags to earn, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.mines, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r, s, g;
 const open = async (q, a) => { await q.evaluate(a+`.open('mines')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ms-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const xy = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=ms-cell][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i);
 const click = async (i, right) => { const c = await xy(p, i); await p.mouse.click(c[0], c[1], right ? {button:'right'} : {}); await p.waitForTimeout(40); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ms-screen]'); return s ? s.textContent : null; });
 const hud = q => q.evaluate(() => ['left','time','shield'].map(k => document.querySelector('[data-gp=ms-'+k+']').textContent).join(' | ') + ' | ' + document.querySelector('[data-gp=ms-fmode]').textContent);
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-mines-rec'));
 const pops = q => q.evaluate(() => [...document.querySelectorAll('[data-gp=ms-pop]')].map(e => e.textContent).join('|'));
 const cnt = (m, ch) => m.split('').filter(x => x == ch).length;
 const A1 = [30,31,32,33,34,35,36,37,38,39,0,2,20,22];   // a wall of mines on row 3 and four in the top left corner
 const A2 = [0,1,2,3,4,5,6,7,8,9,11,20,21,22];           // leaves the safe tiles 10 and 12 closed in
 const A3 = [0,1,2,3,4,5,6,7,8,9,90,91,92,93];           // one click on 55 clears it
 // the code itself
 const src = fs.readFileSync(__dirname + '/../games-skill.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('mines'"));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk), blk.match(/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/gu));
 await open(p, app); let B = await box(p);
 r = await H('return g'); s = await scr(p);
 ok('opens on its own start screen, centred', r.st == 'ready' && /MINESWEEPER/.test(s) && /Start/.test(s) && /How to play/.test(s) && /10 by 10 tiles · 14 mines/.test(s) && /Right-click/.test(s) && Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, {r:r.st, s, B});
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip:clip(B)});
 // the card
 await p.click('[data-gp=help]'); await p.waitForTimeout(200);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, pics:c.querySelectorAll('[data-gp=ms-pics] svg').length, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join(), emoji:/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(k.textContent)}; });
 ok('How to play opens: rules, drawn pieces, records, four flags (three locked)', r && /How to play/.test(r.txt) && /Goal\./.test(r.txt) && /Numbers\./.test(r.txt) && /Flags\./.test(r.txt) && /Quick open\./.test(r.txt) && /Keys\./.test(r.txt) && /Score\./.test(r.txt) && r.pics == 6 && r.sks == 'plain1,leaf0,camp0,star0,flower0,sun0,crown0' && /fields cleared 0/.test(r.txt) && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-sk=leaf]').click()); r = await H('return g'); ok('a locked flag cannot be picked', r.look == 'plain' && r.rec.sk == 'plain', r.rec);
 await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await H('return g'); ok('Space under the card only closes the card (no field)', !r.help && r.st == 'ready', r);
 await p.click('[data-gp=help]'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({card:!!document.querySelector('[data-gp=card]'), game:!!(window.Arcade._dbg.mines)})); ok('Escape leaves the card first, the game stays open', !r.card && r.game, r);
 // start by Space, with one Blast Shield
 await p.evaluate(() => { window.Arcade.upg = {shield:1}; }); await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g');
 ok('Space starts a 10 by 10 field with 14 mines, every tile covered', r.st == 'play' && r.N == 10 && r.M == 14 && r.marks == 'c'.repeat(100) && r.first && !r.screen, {st:r.st, N:r.N, m:r.marks});
 ok('the top line shows mines left, the clock, the shield and Flag mode', /^MINES 14 \| TIME 0:00 \| x 1 \| Flag mode: off$/.test(await hud(p)), await hud(p));
 ok('nothing is saved before the first tile', (await H('return h.snap()')) == null);
 await H('return h.lay(' + JSON.stringify(A1) + ')');
 await click(55); await p.waitForTimeout(60); r = await H('return g');
 ok('a click on an empty tile opens the whole empty patch (60 tiles) and stops at numbers', r.opened == 60 && r.nums[45] == 3 && r.nums[40] == 2 && r.nums[55] == 0 && cnt(r.marks, 'o') == 60 && /\+300/.test(await pops(p)), {o:r.opened, n45:r.nums[45], pops:await pops(p)});
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=ms-cell][data-i="45"]'); return {t:c.textContent, col:c.style.color, anim:c.style.animation, sp:document.querySelectorAll('[data-gp=ms-spark]').length}; });
 ok('a number is text in its own colour and the tiles pop open', r.t == '3' && /200, 80, 60/.test(r.col) && /msPop/.test(r.anim), r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // flags: right click, Flag mode, a flagged tile cannot be opened
 await click(30, true); r = await H('return g'); const dr = await p.evaluate(() => !!document.querySelector('[data-gp=ms-cell][data-i="30"] svg path'));
 ok('a right-click plants a drawn flag and the mines count goes down', r.marks[30] == 'f' && r.flags == 1 && dr && /^MINES 13/.test(await hud(p)), {m:r.marks[30], dr});
 await click(30); r = await H('return g'); ok('a flagged tile cannot be opened', r.marks[30] == 'f' && !r.dead && r.st == 'play', r.marks[30]);
 await click(30, true); r = await H('return g'); ok('a second right-click takes the flag away', r.marks[30] == 'c' && r.flags == 0);
 await p.click('[data-gp=ms-fmode]'); await click(31); r = await H('return g'); ok('Flag mode on: a click plants a flag', r.fmode && r.marks[31] == 'f' && /Flag mode: ON/.test(await hud(p)), {f:r.fmode, m:r.marks[31]});
 await p.click('[data-gp=ms-fmode]'); await click(31, true); r = await H('return g'); ok('Flag mode off again', !r.fmode && r.marks[31] == 'c');
 // keys
 await p.evaluate(() => { window.Arcade._dbg.mines.act(-1 < 0 ? 44 : 44); }); // a press on an open number with no flags: nothing opens
 r = await H('return g'); ok('quick open does nothing while the flags do not match the number', r.opened == 60 && r.st == 'play');
 await click(45); await p.keyboard.press('ArrowUp'); r = await H('return g'); const c0 = r.cur; await p.keyboard.press('D'); await p.keyboard.press('a'); await p.keyboard.press('a'); r = await H('return g');
 ok('arrows and letters (capitals too) move a gold frame', c0 == 35 && r.cur == 34 && r.kb && await p.evaluate(() => document.querySelector('[data-gp=ms-cur]').style.display == 'block'), {c0, cur:r.cur});
 await p.keyboard.press('f'); r = await H('return g'); ok('F plants a flag under the frame', r.marks[34] == 'f');
 await p.keyboard.press('Space'); r = await H('return g'); ok('Space does not open a flagged tile', r.marks[34] == 'f' && r.st == 'play' && r.opened == 60);
 await p.keyboard.press('F'); for (let i = 0; i < 12; i++) await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('the frame stops at the edge', r.cur == 30 && r.marks[34] == 'c', r.cur);
 for (let i = 0; i < 2; i++) await p.keyboard.press('ArrowUp'); for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); r = await H('return g');
 await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); await p.waitForTimeout(80); g = await H('return g');
 ok('Enter on tile 15 opens the top patch; five safe tiles stay closed in', r.cur == 15 && g.opened == 81 && [1,10,11,12,21].every(i => g.marks[i] == 'c') && g.nums[13] == 2, {cur:r.cur, o:g.opened});
 // the Blast Shield
 await click(0); await p.waitForTimeout(60); r = await H('return g');
 ok('the Blast Shield takes one mine: a drawn shield, the field goes on', r.marks[0] == 'h' && r.shield == 0 && r.st == 'play' && !r.dead && /BLAST SHIELD! 0 left/.test(await pops(p)) && / x 0 /.test(await hud(p)) && r.rec.sv == 1, {m:r.marks[0], sh:r.shield, pops:await pops(p)});
 // quick open
 await click(2, true); await click(22, true); await click(13); await p.waitForTimeout(60); r = await H('return g');
 ok('quick open: a click on a 2 with two flags opens the other tile around it', r.opened == 82 && r.marks[12] == 'o' && r.st == 'play', {o:r.opened, m:r.marks[12]});
 // Animations off
 await p.waitForTimeout(900); await p.evaluate(() => { window.Arcade.lowFx = true; }); await click(1); r = await p.evaluate(() => ({anim:document.querySelector('[data-gp=ms-cell][data-i="1"]').style.animation, sp:document.querySelectorAll('[data-gp=ms-spark]').length}));
 ok('Animations off: the tile opens without the pop', !/msPop/.test(r.anim) && r.sp == 0 && (await H('return g')).opened == 83, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // save, close, reload
 await H('h.set({t:40})'); const before = await H('return {g:g, snap:h.snap()}');
 ok('the snapshot keeps its old fields and gains sh, sc, cl', Object.keys(before.snap).sort().join() == 'M,N,cells,cl,hard,sc,sh,t' && before.snap.cells.length == 100 && before.snap.sh == 1 && before.snap.t == 40 && before.snap.cells.join() == before.g.bits.join(), before.snap);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 ok('closing the game removed its test hook and key handler', await p.evaluate(() => !window.Arcade._dbg.mines));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); B = await box(p);
 r = await H('return g'); s = await scr(p); ok('after a reload: WELCOME BACK with the tiles and the clock', r.st == 'ready' && r.keep && /WELCOME BACK/.test(s) && /83 of 86 safe tiles open/.test(s) && /0:4\d on the clock/.test(s), {st:r.st, s});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await open(p, app); s = await scr(p);
 ok('closing a loaded field without resuming keeps it saved', /WELCOME BACK/.test(s) && /83 of 86/.test(s), s);
 await p.evaluate(() => { window.Arcade.upg = {shield:1}; }); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('Enter resumes it unchanged: same tiles, flags and clock, the used shield stays used', r.st == 'play' && r.bits.join() == before.g.bits.join() && r.t >= 40 && r.t < 50 && r.shield == 0 && r.opened == 83 && !r.keep, {st:r.st, t:r.t, sh:r.shield, o:r.opened});
 // clear the field
 await H('h.set({t:40})'); await click(10); await click(11); await click(21); await p.waitForTimeout(100); r = await H('return g');
 ok('the last safe tile clears the field: every mine gets a flag, the record is kept', r.st == 'over' && r.dead && cnt(r.marks, 'c') == 0 && cnt(r.marks, 'o') == 86 && r.rec.g == 1 && r.rec.gd['10'] == 1 && (r.rec.bt['10'] == 40 || r.rec.bt['10'] == 41) && r.rec.bs['10'] == 1430 - 5 * r.rec.bt['10'] && r.rec.pl == 1 && r.rec.ws == 1 && r.rec.bw == 1, {st:r.st, rec:r.rec, m:r.marks});
 const bt = r.rec.bt['10']; await p.waitForTimeout(1250); s = await scr(p); await p.keyboard.press('Space'); await p.waitForTimeout(100); r = await H('return g'); ok('a key right after the end screen appears does not start a new field', r.st == 'over' && r.screen, r.st);
 ok('FIELD CLEARED with the time, the old score rule (86 x 5 + 1,000 - 5 a second) and the fastest time', /FIELD CLEARED/.test(s) && s.includes('0:' + bt + ' on the clock · score ' + (1430 - 5 * bt)) && s.includes('Fastest on this field: 0:' + bt) && /Fields cleared: 1/.test(s), s);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.evaluate(() => { window.Arcade.upg = {}; });
 await p.waitForTimeout(800); await p.keyboard.down('Space'); await p.keyboard.down('Space'); await p.keyboard.up('Space'); await p.waitForTimeout(200); r = await H('return g');
 ok('Space starts a new field after the wait', r.st == 'play' && r.first && r.opened == 0 && r.marks == 'c'.repeat(100), r.st);
 ok('the saved snapshot is gone after a finished field', (await H('return h.snap()')) == null);
 // BOOM
 await H('return h.lay(' + JSON.stringify(A2) + ')'); await click(55); await click(12, true); r = await H('return g');
 const o84 = r.opened; await click(11); await p.waitForTimeout(80); r = await H('return g');
 ok('a mine ends the field: mines are drawn, the wrong flag is crossed out', o84 == 84 && r.st == 'over' && r.dead && cnt(r.marks, 'm') == 14 && r.marks[12] == 'w' && r.marks[10] == 'c' && r.rec.bo == 1 && r.rec.pl == 2 && r.rec.g == 1 && r.rec.ws == 0 && r.rec.bw == 1, {o84, st:r.st, m:r.marks, rec:r.rec});
 ok('nothing is saved after BOOM', (await H('return h.snap()')) == null);
 await p.waitForTimeout(700); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(700); s = await scr(p); ok('BOOM with the old score (84 x 5), the tiles left and the wrong flag', /BOOM/.test(s) && /Cleared 84 tiles · score 420/.test(s) && /2 safe tiles were left/.test(s) && /One flag stood on a safe tile/.test(s), s);
 await p.waitForTimeout(800); await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-screen] button')].find(x => /See the field/.test(x.textContent)).click()); await p.waitForTimeout(100); r = await H('return g');
 ok('See the field takes the screen away and leaves a New field button', !r.screen && r.again && r.st == 'over'); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=ms-again]'); await p.waitForTimeout(200); r = await H('return g'); ok('New field starts again', r.st == 'play' && r.first && !r.again);
 // the Leaf Flag at 3 cleared fields
 await H('h.set({g:2})'); await H('return h.lay(' + JSON.stringify(A3) + ')'); await click(55); await p.waitForTimeout(1300); r = await H('return g'); s = await scr(p);
 ok('the third cleared field earns the Leaf Flag and puts it on', r.st == 'over' && r.rec.g == 3 && r.look == 'leaf' && /New flag: Leaf Flag!/.test(s) && r.rec.bt['10'] == 0, {rec:r.rec, look:r.look, s});
 await p.click('[data-gp=help]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-sk=plain]').click()); r = await H('return g'); const c1 = await p.evaluate(() => [...document.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join());
 ok('an earned flag can be picked in the card', r.look == 'plain' && c1 == 'plain1,leaf1,camp0,star0,flower0,sun0,crown0' && JSON.parse(await lsRec(p)).sk == 'plain', {look:r.look, c1});
 await p.evaluate(() => document.querySelector('[data-sk=leaf]').click()); await p.click('[data-gp=gotit]'); await p.waitForTimeout(900);
 // the Mine Scanner, a natural first click
 await p.evaluate(() => { window.Arcade.upg = {scan:1}; }); await p.keyboard.press('Space'); await p.waitForTimeout(200); await click(55); await p.waitForTimeout(80); r = await H('return g');
 const near = await H('return h.nb(55).concat([55]).some(i => g.bits[i] & 1)');
 ok('a natural start: 14 mines are laid, the first tile and its neighbours are safe, the Mine Scanner plants two blue flags on mines', cnt(r.marks, 'b') == 2 && r.bits.filter(v => v & 1).length == 14 && !near && r.marks.split('').every((m, i) => m != 'b' || (r.bits[i] & 1)) && /^MINES 12/.test(await hud(p)) && r.opened > 0, {m:r.marks, near});
 const hb = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Hint/.test(e.textContent.trim())); if (!x) return null; x.click(); return x.textContent; }); await p.waitForTimeout(150);
 const lit = await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-cell]')].filter(c => c.style.outline).map(c => +c.dataset.i));
 ok('the arcade Hint button lights up one covered tile with no mine', hb && lit.length == 1 && r.marks[lit[0]] == 'c' && !(r.bits[lit[0]] & 1), {hb, lit});
 g = await H('return h.snap()'); ok('the scanner flags are in the snapshot', g && g.sc.length == 2 && g.sc.every(i => r.marks[i] == 'b'), g && g.sc);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // Learning on: a field is still saved while the question is up
 await open(p, app); await p.evaluate(() => { window.Arcade.upg = {}; window.Arcade.edu.on = true; [...document.querySelectorAll('[data-gp=ms-screen] button')].find(x => /New field|Start/.test(x.textContent)).click(); }); await p.waitForTimeout(300);
 if (await p.evaluate(() => window.Arcade.edu.on)) { await H('return h.lay(' + JSON.stringify(A2) + ')'); await click(55); await click(11); await p.waitForTimeout(300); r = await H('return {g:g, snap:h.snap()}');
  ok('Learning on: a mine asks a question first, and the field stays saved meanwhile', r.g.dead && r.g.st == 'play' && r.snap && r.snap.cells.length == 100 && cnt(r.g.marks, 'm') == 0, {dead:r.g.dead, st:r.g.st, snap:!!r.snap}); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); }
 else console.log('   (Learning could not be switched on from the test: not run)');
 await p.evaluate(() => { window.Arcade.edu.on = false; }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // an unreadable record file is left alone
 const keepRec = await lsRec(p); await p.evaluate(() => localStorage.setItem('wl-mines-rec', '{bad')); await open(p, app);
 await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-screen] button')].find(x => /New field|Start/.test(x.textContent)).click()); await p.waitForTimeout(300);
 await H('return h.lay(' + JSON.stringify(A3) + ')'); await click(55); await p.waitForTimeout(200);
 ok('an unreadable record file is never written over', (await lsRec(p)) == '{bad' && (await H('return g')).recBad && (await H('return g')).st == 'over');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(v => localStorage.setItem('wl-mines-rec', v), keepRec);
 // quick open with a wrong flag opens the mine
 await open(p, app); await p.evaluate(() => [...document.querySelectorAll('[data-gp=ms-screen] button')].find(x => /New field|Start/.test(x.textContent)).click()); await p.waitForTimeout(300);
 await H('return h.lay(' + JSON.stringify(A2) + ')'); await click(55); await click(12, true); await click(23); await p.waitForTimeout(100); r = await H('return g');
 ok('quick open with a wrong flag opens the mine and ends the field once', r.st == 'over' && r.dead && r.marks[22] == 'm' && r.marks[12] == 'w' && r.opened == 84 && r.rec.pl == 4 && r.rec.bo == 2, {st:r.st, m22:r.marks[22], rec:r.rec});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 // Hard
 await open(p, app); await p.evaluate(() => { window.Arcade.diff = 'hard'; [...document.querySelectorAll('[data-gp=ms-screen] button')].find(x => /New field|Start/.test(x.textContent)).click(); }); await p.waitForTimeout(300); r = await H('return g');
 if (r.N == 12) { await click(78); await p.waitForTimeout(500); g = await H('return g'); B = await box(p); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
  ok('Hard: 12 by 12 with 26 mines, the Leaf Flag is in use', g.M == 26 && g.bits.length == 144 && g.bits.filter(v => v & 1).length == 26 && g.look == 'leaf' && g.opened > 0, {M:g.M, look:g.look}); }
 else console.log('   (Hard could not be switched on from the test: not run)', r.N);
 await p.evaluate(() => { window.Arcade.diff = 'normal'; }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, with a snapshot from before this build, and a broken one
 const cells = [...Array(100)].map((_, i) => A1.includes(i) ? 1 : (i >= 40 ? 2 : 0)); cells[30] = 5;
 const old = {N:10, M:14, t:33, hard:false, cells};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{mines:old}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g'); s = await scr(q);
 ok('phone: a snapshot from before this build is offered (60 of 86 tiles, 0:33)', r.st == 'ready' && /WELCOME BACK/.test(s) && /60 of 86 safe tiles open/.test(s) && /0:33/.test(s), {st:r.st, s});
 ok('phone: the game fits the screen', B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 await q.tap('text=Resume'); await q.waitForTimeout(400); r = await HM('return g');
 ok('phone: Resume loads it unchanged (tiles, the flag, the clock, a full shield count as before)', r.st == 'play' && r.bits.join() == cells.join() && r.opened == 60 && r.marks[30] == 'f' && r.t >= 33 && r.t < 40, {st:r.st, o:r.opened, t:r.t});
 const tap = async i => { const c = await xy(q, i); await q.touchscreen.tap(c[0], c[1]); await q.waitForTimeout(80); };
 await tap(15); r = await HM('return g'); ok('phone: a tap opens a tile', r.opened == 81 && r.clicks == 1, r.opened);
 const cdp = await q.context().newCDPSession(q); const hold = async (i, ms) => { const c = await xy(q, i); await cdp.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:c[0], y:c[1]}]}); await q.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]}); await q.waitForTimeout(80); };
 await hold(2, 600); r = await HM('return g'); ok('phone: press and hold plants a flag and does not open the tile', r.marks[2] == 'f' && r.opened == 81 && r.st == 'play', {m:r.marks[2], o:r.opened});
 await q.tap('[data-gp=ms-fmode]'); await tap(22); r = await HM('return g'); ok('phone: Flag mode on, a tap plants a flag', r.fmode && r.marks[22] == 'f' && r.opened == 81, {f:r.fmode, m:r.marks[22]});
 await hold(12, 600); r = await HM('return g'); ok('phone: Flag mode on, press and hold opens', r.marks[12] == 'o' && r.opened == 82, r.marks[12]);
 await tap(13); r = await HM('return g'); ok('phone: a tap on a number whose flags match does nothing more here, the field goes on', r.st == 'play' && r.opened == 82);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(600); await open(q, M.app); await q.tap('[data-gp=help]'); await q.waitForTimeout(250);
 r = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=gotit]').getBoundingClientRect(), rr = k.getBoundingClientRect(); return {txt:k.textContent, l:rr.left, r:rr.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight}; });
 ok('phone: the card says press and hold, has no Keys line, fits the width, Got it can be reached', r && /Press and hold a tile/.test(r.txt) && !/Keys\./.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1 && r.okVis, r && {l:r.l, r:r.r, v:r.okVis});
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=gotit]'); await q.waitForTimeout(200); ok('phone: Got it closes the card', !(await HM('return g')).help);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 // a broken saved field is refused and left alone
 const bad = {N:10, M:14, t:5, hard:false, cells:[1,2,3]};
 const K = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{mines:bad}}}); const HK = mk(K.p);
 await open(K.p, K.app); r = await HK('return {g:g, snap:h.snap()}'); s = await scr(K.p);
 ok('a broken saved field is refused (start screen) and not thrown away', r.g.st == 'ready' && /MINESWEEPER/.test(s) && r.snap && r.snap.cells.length == 3, {st:r.g.st, s});
 ok('no page errors with the broken save', !K.errs.filter(e => !/Failed to load resource/.test(e)).length, K.errs.slice(0, 4));
 await K.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
