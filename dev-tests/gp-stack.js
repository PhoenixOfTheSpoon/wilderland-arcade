// Games Polish, lap 1: Timber Stack (40e). Drawn board and timber blocks, How to play card, keys, feel, records, looks, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.stack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('stack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ts-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ts-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=ts-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/[^\x00-\x7F]/.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ts-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-stack-rec'));
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('stack'"));
 ok('no emoji or symbol characters in the Timber Stack code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain look', r.st == 'ready' && !r.resumed && !r.rec.bs && r.skin == 'pine' && !r.recBad && r.saws == 1 && r.next.length == 3, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 ok('the How to play button opens the card: rules, records, looks, no symbol characters', r && /How to play/.test(r.txt) && /four at once 800/.test(r.txt) && /cuts off the bottom row/.test(r.txt) && /Ember/.test(r.txt) && /Hold/.test(r.txt) && r.recs == '0,0,0,0,0,0,0,0' && r.sks == 'pine1,birch0,moss0,gold0,drift0,cedar0' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r);
 ok('opening the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=gold]', {force:true}); await p.waitForTimeout(150);
 ok('a locked look cannot be picked', (await H('return g.skin')) == 'pine' && !(await H('return g.rec.sk')));
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('x'); await p.waitForTimeout(100); ok('keys under the card do nothing', (await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press(' '); await p.waitForTimeout(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await hasCard(p), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == 'stack', r);
 // playing with keys
 await H('h.hold(1); return 1');
 await p.keyboard.press(' '); await p.waitForTimeout(150);
 r = await H('return g'); ok('Space starts the game and is not a drop', r.st == 'play' && r.score == 0 && r.cur.y == 0, r);
 await H('h.help(); return 1'); ok('the card cannot open during a game', !(await hasCard(p)));
 await H(`h.set({piece:'T', x:3, y:0}); return 1`);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('A'); r = await H('return g'); ok('the left arrow and a capital A move left', r.cur.x == 1, r.cur);
 await p.keyboard.press('d'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); r = await H('return g'); ok('D and the right arrow move right', r.cur.x == 4, r.cur);
 await p.keyboard.press('ArrowUp'); r = await H('return g'); ok('Up turns the piece', r.cur.m.length == 3 && r.cur.m[0].length == 2, r.cur);
 await p.keyboard.press('z'); r = await H('return g'); ok('Z turns it back', r.cur.m.length == 2 && r.cur.m[0].join('') == '010', r.cur);
 await p.keyboard.down('ArrowUp'); for (let i = 0; i < 3; i++) await p.keyboard.down('ArrowUp'); await p.keyboard.up('ArrowUp'); r = await H('return g'); ok('a held Up is one turn', r.cur.m.length == 3, r.cur);
 await p.keyboard.press('z');
 await p.keyboard.press('ArrowDown'); await p.keyboard.press('s'); r = await H('return g'); ok('Down and S lower the piece for 1 point each', r.cur.y == 2 && r.score == 2, r);
 // hold
 await H(`h.set({piece:'I', x:3, y:0, next:['O','S','Z']}); return 1`);
 await p.keyboard.press('c'); r = await H('return g'); ok('C puts the piece aside and the next one comes', r.hold == 'I' && r.cur.k == 'O' && !r.canHold, r);
 await p.keyboard.press('Shift'); r = await H('return g'); ok('hold works once for every piece', r.hold == 'I' && r.cur.k == 'O', r);
 // hard drop: one line, the old points, records, feel
 await H(`h.set({rows:['IIII.IIIII'], piece:'I', x:4, y:0, score:0}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 const col = r.cur.x + r.cur.m[0].length - 1; // the upright I: one column
 await H(`h.set({rows:['${'IIIIIIIIII'.split('').map((c, i) => i == col ? '.' : c).join('')}']}); return 1`);
 await p.keyboard.down(' '); for (let i = 0; i < 4; i++) await p.keyboard.down(' '); await p.keyboard.up(' '); r = await H('return g');
 ok('Space drops the piece all the way: the row is cleared for 100 and 2 a row for the fall, counted, shown; a held Space is one drop', r.lines == 1 && r.score == 100 + 16*2 && r.rec.ln == 1 && r.rec.bl == 1 && r.pops.includes('+100') && r.flashes == 1 && r.trail && r.grid[19].replace(/\./g, '').length == 1 && r.cur.y == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // four at once
 await H(`h.set({rows:['IIIIIIIII.','OOOOOOOOO.','TTTTTTTTT.','SSSSSSSSS.'], piece:'I', x:6, y:0, score:0, lines:0}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 for (let i = 0; i < 9 - (r.cur.x + r.cur.m[0].length - 1); i++) await p.keyboard.press('ArrowRight');
 await p.keyboard.press(' '); await p.waitForTimeout(60); r = await H('return g');
 ok('four rows at once: 800, TIMBER! banner, counted', r.lines == 4 && r.score == 800 + 16*2 && r.rec.f4 == 1 && r.run[0] == 1 && /TIMBER!/.test(r.ban + r.banQ.join()) && r.grid.every(s => s == '..........'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // the saw
 await H(`h.set({rows:['ZZ.ZZ.ZZ.Z'], piece:'O', x:4, y:0, score:0, saws:1}); return 1`);
 await p.keyboard.press('x'); r = await H('return g'); ok('X saws off the bottom row for 50, one saw less, counted', r.saws == 0 && r.score == 50 && r.grid[19] == '..........' && r.rec.sw == 1 && r.run[2] == 1 && r.sawFx > 0, r);
 await p.keyboard.press('X'); r = await H('return g'); ok('no saw left: nothing is cut and it says so', r.saws == 0 && r.score == 50 && r.pops.includes('No saws left'), r);
 // ember
 await H(`h.set({rows:['JJJ.JJJ...','JJJ.JJJ...'], piece:'B', x:3, y:0, score:0, level:2}); return 1`);
 if (shot) { await p.waitForTimeout(80); await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)}); }
 await p.keyboard.press(' '); r = await H('return g');
 ok('an ember burns itself and the blocks around it: 15 x level each, counted', r.grid[19] == 'JJ...JJ...' && r.grid[18] == 'JJ...JJ...' && r.score == 19*2 + 5*15*2 && r.rec.em == 5 && r.run[1] == 5, r);
 // level up: a saw after 0.9 s of play (no timer), a look at 15 lines
 await H(`h.set({rows:['IIIIIIIII.'], piece:'I', x:6, y:0, score:0, lines:14, level:2, saws:0}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 for (let i = 0; i < 9 - (r.cur.x + r.cur.m[0].length - 1); i++) await p.keyboard.press('ArrowRight');
 await p.keyboard.press(' '); r = await H('return g');
 ok('15 lines in one game: Birch is earned, put on and written to this device', r.lines == 15 && r.skin == 'birch' && r.rec.sk == 'birch' && /NEW LOOK/.test(r.ban + r.banQ.join()) && JSON.parse(await lsRec(p)).bl == 15, r);
 await H(`h.set({rows:['IIIIIIIII.'], piece:'I', x:6, y:0, lines:19}); return 1`); await p.keyboard.press('ArrowUp'); r = await H('return g');
 for (let i = 0; i < 9 - (r.cur.x + r.cur.m[0].length - 1); i++) await p.keyboard.press('ArrowRight');
 await p.keyboard.press(' '); r = await H('return g');
 ok('20 lines: level 3 and one more saw at once', r.lines == 20 && r.level == 3 && r.saws == 1 && /LEVEL 3/.test(r.ban + r.banQ.join()), r);
 await p.waitForTimeout(1300); r = await H('return g'); ok('the +1 SAW line comes from the game loop 0.9 s later', r.said.includes('+1 SAW'), r.said);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // save and reload in the middle
 await H(`h.set({rows:['LL......SS','LLZZ..TTSS'], piece:'T', x:5, y:7, score:777, lines:23, level:3, saws:2, next:['O','S','Z']}); return 1`); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100);
 const before = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['stack'])`); console.log('   saved snapshot:', String(snap).slice(0, 140));
 ok('the snapshot keeps its old fields (grid, score, lines, level, saws, hold, next) and gains cur, can, ch, rf, re, rs', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'can,ch,cur,grid,hold,level,lines,next,re,rf,rs,saws,score'; } catch(e) { return false; } })(), snap && snap.slice(0, 80));
 ok('closing the game removed its test hook', await p.evaluate(() => !window.Arcade._dbg.stack));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p);
 r = await H('return g'); ok('after a reload the game comes back: the same stack, the same falling piece where it was, hold, next, score, saws, look and records', r.st == 'ready' && r.resumed && r.score == 777 && r.lines == 23 && r.level == 3 && r.saws == 2 && r.grid.join() == before.grid.join() && r.cur.k == 'T' && r.cur.x == before.cur.x && r.cur.y == before.cur.y && JSON.stringify(r.cur.m) == JSON.stringify(before.cur.m) && r.next.join() == 'O,S,Z' && r.hold == before.hold && r.skin == 'birch' && r.rec.bl == 20, {r, before:before.cur});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // closed again without playing: still saved
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 ok('a loaded game that is closed without playing is still saved', await p.evaluate(`(()=>{ const s = (${app}.P.saves||{})['stack']; return !!s && s.score == 777 && s.cur.k == 'T'; })()`));
 await open(p, app); await resume(p); await p.waitForTimeout(900); B = await box(p);
 await p.mouse.click(...at(B, 120, 200)); await p.waitForTimeout(150); r = await H('return g'); ok('a click continues the game', r.st == 'play' && r.score == 777, r);
 // stacked out: the end screen cannot be skipped by a held Space
 await H(`h.hold(1); h.set({rows:['JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.'], piece:'I', x:0, y:-1}); return 1`);
 await p.keyboard.down(' '); r = await H('return g');
 ok('the stack reached the top: the game is over, counted, the best score kept', r.st == 'dead' && r.overT > 0 && r.rec.g == 1 && r.rec.bs >= 777, r);
 for (let i = 0; i < 5; i++) await p.keyboard.down(' '); await p.keyboard.up(' '); await p.keyboard.press(' '); r = await H('return g'); ok('a press in the first 0.7 s does not start the next game', r.st == 'dead', r.st);
 await p.waitForTimeout(900); await p.keyboard.down(' '); await p.keyboard.down(' '); r = await H('return g.st'); await p.keyboard.up(' ');
 if (r == 'dead') { ok('unexpected: a fresh press after the wait should start', false, r); }
 else { ok('a fresh press after the wait starts a new game with a clean board', r == 'play' && (await H('return g.score')) == 0 && (await H('return g.grid.every(s => s == "..........")'))); }
 await H(`h.hold(1); h.set({rows:['JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.','JJJJJJJJJ.'], piece:'I', x:0, y:-1}); return 1`);
 await p.keyboard.press(' '); await p.waitForTimeout(1000);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); // repeat only: first is fresh
 // an unreadable record file is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('wl-stack-rec', '{broken')); await open(p, app); await resume(p); await p.waitForTimeout(600);
 r = await H('return g'); await p.keyboard.press(' '); await p.waitForTimeout(100); await H(`h.hold(1); h.set({rows:['IIIIIIIII.'], piece:'I', x:6, y:0}); return 1`); await p.keyboard.press('ArrowUp'); let r2 = await H('return g');
 for (let i = 0; i < 9 - (r2.cur.x + r2.cur.m[0].length - 1); i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press(' '); r2 = await H('return g');
 ok('an unreadable record file is never overwritten, and the game still plays', r.recBad && r2.lines >= 1 && (await lsRec(p)) == '{broken', {bad:r.recBad, lines:r2.lines});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // phone: an old snapshot (no cur, can, ch) loads unchanged
 const G0 = [...Array(20)].map((_, i) => i < 18 ? Array(10).fill(0) : ['L','L',0,0,'Z','Z',0,'S','S','T']);
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{stack:{grid:G0, score:1234, lines:7, level:1, saws:2, hold:'O', next:['I','T','J']}}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot from before this build loads unchanged (the first saved next piece falls, as before)', r.st == 'ready' && r.resumed && r.score == 1234 && r.lines == 7 && r.saws == 2 && r.hold == 'O' && r.cur.k == 'I' && r.next.slice(0, 2).join() == 'T,J' && r.grid[19] == 'LL..ZZ.SST' && r.grid[18] == 'LL..ZZ.SST', r);
 ok('phone: the game fits the screen and says tap', r.touch && B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); r = await card(q);
 ok('phone: the card opens by a tap, names the buttons, fits the screen', r && /The Saw button/.test(r.txt) && /Swipe left or right/.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1 && r.okVis, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=ts-ok]'); await q.waitForTimeout(250);
 await q.touchscreen.tap(...at(B, 120, 200)); await q.waitForTimeout(200); r = await HM('h.hold(1); return g'); ok('phone: a tap continues the game and does not turn the piece', r.st == 'play' && r.cur.m.length == 1, r);
 await q.touchscreen.tap(...at(B, 120, 300)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on the board turns the piece once', r.cur.m.length == 4 && r.cur.m[0].length == 1, r.cur);
 await q.touchscreen.tap(...at(B, 360, 420)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap beside the board does nothing', r.cur.m.length == 4, r.cur);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 // a save that cannot be read is refused and left in the save untouched
 const N = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{stack:{grid:[[1,2],[3]], score:55, lines:1, level:1, saws:1, hold:null, next:['I']}}}}); const n = N.p, HN = mk(n);
 await open(n, N.app); await resume(n); await n.waitForTimeout(800); r = await HN('return g');
 ok('a save that cannot be read: a fresh start screen, no crash', r.st == 'ready' && !r.resumed && r.bad && r.score == 0, r);
 await n.evaluate(N.app+'.closeAll()'); await n.waitForTimeout(800);
 ok('... and it is left in the save untouched', await n.evaluate(`(()=>{ const s = (${N.app}.P.saves||{})['stack']; return !!s && s.score == 55 && JSON.stringify(s.grid) == '[[1,2],[3]]'; })()`), await n.evaluate(`JSON.stringify((${N.app}.P.saves||{})['stack'] || null)`));
 { const ee = N.errs.filter(e => !/Failed to load resource|stack resume failed/.test(e)); ok('no page errors with the bad save (the refusal is logged once)', !ee.length && N.errs.some(e => /stack resume failed/.test(e)), ee.slice(0, 4)); }
 await N.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
