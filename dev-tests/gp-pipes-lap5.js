// Games Polish, lap 5: Stream Fixer (48e). MILL STREAM (twelve boards, twin pipes with a numbered cog that turn each other the opposite way, water wheels,
// par, the Moss pipes), the banner queue (six, no repeats), level 5 no longer calls out the Glass pipes, the suns off the round button, a reload, a phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.pipes(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('pipes')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(700); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sf-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = (B, o) => at(B, o.x + o.w/2, o.y + o.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sf-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sf-ok]').getBoundingClientRect(), d = s => c.querySelector('[data-gp=' + s + ']'), tb = [...c.querySelectorAll('[data-tab]')].map(e => e.getBoundingClientRect()), ms = c.querySelector('[data-sk=moss]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), oneLine:tb.every(t => Math.abs(t.top - tb[0].top) < 1 && t.height < 34),
     sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), moss:ms ? ms.dataset.open : null, ingame:!!d('sf-ingame'), go:!!d('sf-wgo'), lock:!!d('sf-wlock'), wrec:[...c.querySelectorAll('[data-wrec]')].map(e => e.dataset.wrec + e.dataset.v).join()}; });
 const tix = (q, a) => q.evaluate(`${a}.P.tickets`);
 const ls = q => q.evaluate(() => localStorage.getItem('wl-pipes-rec'));
 const relEnd = async Hq => { for (let i = 0; i < 60; i++) { if (!(await Hq('return g.rel'))) break; await Hq('h.sim(.05); return 1'); } };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('pipes'"), src.indexOf("A.register('snowball'"));
 ok('no emoji or symbol characters in the Stream Fixer code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))));
 // ---- a new player: the third button is locked and opens the fifth page
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('a new player: three locked buttons under the old ones, all inside the board', r.st == 'ready' && r.showMB && !r.wOpen && r.NEED_W == 8 && r.MB3.y > r.MB2.y + r.MB2.h && r.MB3.y + r.MB3.h < 590, r.MB3);
 await p.keyboard.press('l'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('L while locked opens the Mill Stream page: five tabs on one line, it says what opens it, the page fits', c && c.tabs == '0,0,0,0,1' && c.oneLine && c.lock && /Fix 8 streams/.test(c.txt) && r.mode == 'c' && c.moss == '0' && c.sh <= c.ch + 1 && c.okVis, c && [c.tabs, c.oneLine, c.lock, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 await p.mouse.click(...mid(B, r.MB3)); await p.waitForTimeout(250); c = await card(p); ok('a click on the locked button opens the same page', c && c.tabs == '0,0,0,0,1', c && c.tabs); await p.keyboard.press('Escape');
 ok('the game cannot be started while locked', (await H('return [h.swap("w"), h.startW()].join()')) == 'false,false');
 await b.close();
 // ---- an old record file: nothing rewritten, the button is open
 const REC0 = JSON.stringify({tl:4, bs:5000, lv:20, cl:4, pd:30, tr:12, g:3, pk:'bamboo', db:2, dg:3, dt:6, yd:3, yg:1});
 const S2 = await L.start({ctx:{viewport:{width:1366,height:800}}}); const p2 = S2.p, H2 = mk(p2);
 await p2.evaluate(s => localStorage.setItem('wl-pipes-rec', s), REC0); await open(p2, S2.app); B = await box(p2); r = await H2('return g'); const tk0 = await tix(p2, S2.app);
 ok('an old record file loads unchanged and is not rewritten; Mill Stream is open', (await ls(p2)) === REC0 && r.skin == 'bamboo' && r.wOpen && r.wNext == 1, [await ls(p2), r.wOpen]);
 if (shot) await p2.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // ---- the banner queue
 r = await H2('h.start(1,false); for (let i = 0; i < 6; i++) h.later("LINE " + i); h.later("LINE 2"); h.later("LINE 5"); return h.gp()');
 ok('six banners wait (were three) and a repeat is not added', r.bq.length == 6 && r.bq.join() == 'LINE 0,LINE 1,LINE 2,LINE 3,LINE 4,LINE 5', r.bq);
 r = await H2('h.sim(.1); h.later(h.gp().msg); return h.gp()'); ok('the line that is showing is not queued again', r.msg == 'LINE 0' && r.bq.length == 5, [r.msg, r.bq]);
 // ---- level 5 fixed for the first time: no Glass pipes called out, the look stays
 r = await H2('h.set({level:5}); h.solve(); h.release(); return h.gp()'); await relEnd(H2); r = await H2('return g');
 ok('level 5 fixed: the Bamboo pipes stay on and no pipes are called out that were not earned', r.rec.tl == 5 && r.skin == 'bamboo' && r.rec.pk == 'bamboo' && r.newSk == '' && !r.bq.concat([r.msg]).some(x => /NEW PIPES/.test(x)), [r.rec.tl, r.skin, r.rec.pk, r.newSk, r.bq]);
 r = await H2('h.sim(1.2); h.set({level:6}); h.solve(); h.release(); return 1'); await relEnd(H2); r = await H2('return g');
 ok('level 6 fixed still earns the Copper pipes', r.skin == 'copper' && r.newSk == 'Copper', [r.skin, r.newSk]);
 await H2('h.sim(1.2); return 1'); const saved = await H2('return {level:g.level, score:g.score, tiles:JSON.stringify(g.tiles)}');
 // ---- a reload: the classic save still loads; then Mill Stream from the start screen
 await p2.reload(); await p2.waitForTimeout(5500); await open(p2, S2.app); await resume(p2); await p2.waitForTimeout(1200); r = await H2('return g'); B = await box(p2);
 ok('after a reload the saved Stream Fixer game waits unchanged', r.st == 'ready' && r.resumed && r.level == saved.level && r.score == saved.score && JSON.stringify(r.tiles) == saved.tiles, [r.st, r.resumed, r.level]);
 ok('over a waiting saved game there is no way into Mill Stream', !r.showMB && (await H2('return [h.swap("w"), h.startW()].join()')) == 'false,false');
 await p2.keyboard.press('n'); await p2.waitForTimeout(100); await p2.keyboard.press('n'); await p2.waitForTimeout(250); r = await H2('return g');
 ok('New game (asked twice) sets it aside; the three buttons show', !r.resumed && r.showMB && r.bad);
 await p2.keyboard.press('l'); await p2.waitForTimeout(200); r = await H2('return g'); const tkW = await tix(p2, S2.app);
 ok('L chooses Mill Stream (its own start screen, a way back)', r.mode == 'w' && r.st == 'ready' && r.btns.map(q => q.k).join() == 'help', [r.mode, r.st]);
 if (shot) await p2.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p2.keyboard.press('h'); await p2.waitForTimeout(200); c = await card(p2);
 ok('H here opens the Mill Stream page with a chosen note and three records', c && c.tabs == '0,0,0,0,1' && /is chosen/.test(c.txt) && c.go && c.wrec == 'wt0,wq0,wf0' && c.sh <= c.ch + 1 && c.okVis, c && [c.tabs, c.wrec, c.sh, c.ch]);
 if (shot) await p2.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p2.keyboard.press('Escape'); await p2.waitForTimeout(150); await p2.keyboard.press('Space'); await p2.waitForTimeout(250); r = await H2('return g');
 ok('Space starts board 1: one twin pair, a par, no hearts game', r.st == 'play' && r.mode == 'w' && r.wN == 1 && r.twins.length == 1 && r.wNeed > 0 && r.moves == 0, [r.st, r.wN, r.twins, r.wNeed]);
 const rot = m => ((m << 1) | (m >> 3)) & 15, tw = r.twins[0], m0 = tw.map(t => r.tiles[t.y][t.x].m);
 ok('both twins wear the same number', tw.every(t => r.tiles[t.y][t.x].tw == 1 && r.tiles[t.y][t.x].k == 'pipe'));
 await p2.mouse.click(...at(B, r.OX + (tw[0].x + .5)*r.S, r.OY + (tw[0].y + .5)*r.S)); await p2.waitForTimeout(700); r = await H2('return g'); let m1 = tw.map(t => r.tiles[t.y][t.x].m);
 ok('a click on one twin turns it, and its twin the other way, for one turn', m1[0] == rot(m0[0]) && m1[1] == rot(rot(rot(m0[1]))) && r.moves == 1, [m0, m1, r.moves]);
 if (shot) await p2.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p2.mouse.click(...at(B, r.OX + (tw[1].x + .5)*r.S, r.OY + (tw[1].y + .5)*r.S), {button:'right'}); await p2.waitForTimeout(300); r = await H2('return g'); m1 = tw.map(t => r.tiles[t.y][t.x].m);
 ok('a right-click on the second twin turns it the other way and the first one with it', m1[1] == rot(rot(rot(rot(rot(rot(m0[1])))))) && m1[0] == rot(rot(m0[0])) && r.moves == 2, [m0, m1]);
 await p2.keyboard.press('h'); await p2.waitForTimeout(200); c = await card(p2); r = await H2('return g');
 ok('H in the game opens the Mill Stream page with the note; the board waits', c && c.tabs == '0,0,0,0,1' && c.ingame && !c.go && r.st == 'play' && r.moves == 2, c && [c.tabs, c.ingame]);
 await p2.keyboard.press('Escape'); await p2.waitForTimeout(150);
 r = await H2('h.release(); return h.gp()'); ok('releasing too early costs nothing and says what is missing', !r.rel && /Not yet/.test(r.msg) && r.st == 'play', r.msg);
 // ---- every board can be fixed with real turns, and par is what the best turns need
 const all = await H2(`const out = []; const rot = m => ((m << 1) | (m >> 3)) & 15; for (let n = 1; n <= 12; n++) { h.set({wN:n}); h.makeW(); let q = h.gp(), T = h.T; const tws = q.twins, par = q.wNeed, live = window.Arcade._dbg.pipes().T; let cw = 0, best = 0;
   const isTw = (x, y) => tws.some(t => t.some(u => u.x == x && u.y == y));
   for (let y = 0; y < q.N; y++) for (let x = 0; x < q.N; x++) { const Ti = live[y][x]; if (Ti.k == 'valve') { if (!Ti.open) { h.tap(x, y); best++; } continue; } if (isTw(x, y) || Ti.k == 'src' || Ti.k == 'bridge' || Ti.sol == 15) continue; let k = 0; while (Ti.m != Ti.sol && k < 4) { h.tap(x, y); k++; } best += Math.min(k, 4 - k); }
   for (const t of tws) { const A2 = live[t[0].y][t[0].x], B2 = live[t[1].y][t[1].x]; let k = 0; while ((A2.m != A2.sol || B2.m != B2.sol) && k < 4) { h.tap(t[0].x, t[0].y); k++; } best += Math.min(k, 4 - k); }
   const g2 = h.gp(); out.push({n, N:q.N, tw:tws.length, wh:live.flat().filter(Ti => Ti.wh).length, par, best, done:g2.done, nums:tws.every((t, i) => t.every(u => live[u.y][u.x].tw == i + 1))}); } return out;`);
 ok('all twelve boards can be fixed by turning (twins included)', all.length == 12 && all.every(o => o.done), all.filter(o => !o.done));
 ok('par is the fewest turns the known answer needs', all.every(o => o.par == o.best && o.par > 0), all.map(o => [o.n, o.par, o.best]));
 ok('later boards are bigger, with more twins (1 to 6) and water wheels', all[0].tw == 1 && all[11].tw == 6 && all[11].N == 8 && all[0].N == 5 && all.every(o => o.wh >= 1 && o.nums) && all.every((o, i) => !i || o.tw >= all[i-1].tw), all.map(o => [o.N, o.tw, o.wh]));
 // ---- board 1 fixed at par, the next board, End round, records
 r = await H2('h.set({wN:1}); h.makeW(); h.solve(); h.release(); return h.gp()'); await relEnd(H2); r = await H2('return g');
 ok('board 1 fixed: kept in the records, at par, no points and no tickets', r.wDone == 1 && r.rec.wt == 1 && r.rec.wf == 1 && JSON.stringify(r.rec.wq) == '[1]' && r.wPar && r.score == saved.score && (await tix(p2, S2.app)) == tkW, [r.wDone, r.rec, await tix(p2, S2.app), tkW]);
 r = await H2('h.sim(1.2); return h.gp()'); ok('board 2 comes with two twin pairs', r.st == 'play' && r.wN == 2 && r.twins.length == 2 && r.moves == 0, [r.wN, r.twins.length]);
 if (shot) await p2.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p2.keyboard.press('z'); await p2.waitForTimeout(100); r = await H2('return g'); ok('Z asks first', r.st == 'play' && r.askRe > 0);
 await p2.keyboard.press('z'); await p2.waitForTimeout(150); r = await H2('return g');
 ok('Z again ends the round: the fixed board stays fixed, board 2 is next', r.st == 'over' && r.wWhy == 'quit' && r.rec.wt == 1 && r.wNext == 2 && r.wDone == 1, [r.st, r.wWhy, r.wNext]);
 if (shot) await p2.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('nothing of it goes into the save (the set-aside game is kept)', (await H2('const s = h.snapNow(); return !!s && s.v == 2 && s.level == ' + saved.level)));
 const lsNow = JSON.parse(await ls(p2)); ok('the old record fields are untouched, three were gained', lsNow.lv == 22 && lsNow.db == 2 && lsNow.yd == 3 && lsNow.wt == 1 && lsNow.wf == 1 && lsNow.bs >= 5000, lsNow);
 // ---- the last board: THE MILL TURNS and the Moss pipes
 r = await H2('h.set({overT:0, rec:{wt:11}}); h.startW(); return h.gp()'); ok('with eleven fixed the round starts at board 12', r.st == 'play' && r.wN == 12 && r.twins.length == 6, [r.wN, r.twins.length]);
 await p2.waitForTimeout(300); if (shot) await p2.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 r = await H2('h.solve(); h.release(); return 1'); await relEnd(H2); r = await H2('return g');
 ok('board 12 fixed ends the round and earns the Moss pipes', (await tix(p2, S2.app)) == tkW && r.st == 'over' && r.wWhy == 'all' && r.rec.wt == 12 && r.newSk == 'Moss' && r.skin == 'moss', [r.st, r.wWhy, r.rec.wt, r.newSk, r.skin]);
 await p2.waitForTimeout(300); if (shot) await p2.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 ok('after all twelve the next board is the first one not fixed at par', r.wNext == 2, r.wNext);
 await H2('h.set({overT:0}); return 1'); await p2.keyboard.press('h'); await p2.waitForTimeout(200); c = await card(p2);
 ok('the page shows the open Moss pipes and the records', c && c.moss == '1' && /you are using them/.test(c.txt) && c.wrec == 'wt12,wq2,wf2' && c.sh <= c.ch + 1, c && [c.moss, c.wrec, c.sh, c.ch]);
 await p2.evaluate(() => document.querySelector('[data-gp=sf-card] [data-tab="0"]').click()); await p2.waitForTimeout(200); c = await card(p2);
 ok('the first page keeps its six looks and still fits', c && c.sks == 'clay1,bamboo1,copper1,gold0,stone0,birch1' && c.sh <= c.ch + 1 && c.okVis, c && [c.sks, c.sh, c.ch]);
 await p2.keyboard.press('Escape'); await p2.waitForTimeout(150);
 // ---- a reload keeps it all
 await p2.reload(); await p2.waitForTimeout(5500); await open(p2, S2.app); await resume(p2); await p2.waitForTimeout(1200); r = await H2('return g');
 ok('after a reload: twelve boards fixed, the Moss pipes on, the saved Stream Fixer game still waits', r.rec.wt == 12 && r.skin == 'moss' && r.resumed && r.level == saved.level && JSON.stringify(r.tiles) == saved.tiles, [r.rec.wt, r.skin, r.resumed, r.level]);
 r = await H2('h.start(1, false); h.set({level:7}); return h.gp()'); await p2.waitForTimeout(300); if (shot) await p2.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)});
 ok('the Moss pipes are on the board of the old game', r.skin == 'moss' && r.st == 'play');
 ok('no page errors', S2.errs.filter(e => !/Failed to load resource|saved game not readable/.test(e)).length == 0, S2.errs);
 await S2.b.close();
 // ---- a phone: taps, a held finger, the suns off the round button
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-pipes-rec', JSON.stringify({tl:3, lv:9, db:1})));
 await open(q, M.app); let Bx = await box(q); r = await HM('return g');
 ok('phone: the board fits and the third button is open', Bx.x >= -1 && Bx.x + Bx.w <= Bx.iw + 1 && r.touch && r.wOpen && r.showMB, Bx);
 await q.touchscreen.tap(...mid(Bx, r.MB3)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap chooses Mill Stream', r.mode == 'w' && r.st == 'ready');
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png'), clip:clip(Bx)});
 await q.touchscreen.tap(...at(Bx, 240, 90)); await q.waitForTimeout(250); r = await HM('return g'); ok('phone: a tap starts board 1', r.st == 'play' && r.wN == 1 && r.twins.length == 1);
 const t2 = r.twins[0], n0 = t2.map(t => r.tiles[t.y][t.x].m);
 await q.touchscreen.tap(...at(Bx, r.OX + (t2[0].x + .5)*r.S, r.OY + (t2[0].y + .5)*r.S)); await q.waitForTimeout(300); r = await HM('return g'); let n1 = t2.map(t => r.tiles[t.y][t.x].m);
 ok('phone: a tap on a twin turns both', n1[0] == rot(n0[0]) && n1[1] == rot(rot(rot(n0[1]))) && r.moves == 1, [n0, n1]);
 const P0 = at(Bx, r.OX + (t2[0].x + .5)*r.S, r.OY + (t2[0].y + .5)*r.S);
 await q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=sf-wrap] canvas'); c.dispatchEvent(new PointerEvent('pointerdown', {clientX:x, clientY:y, pointerType:'touch', isPrimary:true, bubbles:true})); }, P0); await HM('h.sim(.7); return 1');
 await q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=sf-wrap] canvas'); c.dispatchEvent(new PointerEvent('pointerup', {clientX:x, clientY:y, pointerType:'touch', isPrimary:true, bubbles:true})); }, P0); r = await HM('return g'); n1 = t2.map(t => r.tiles[t.y][t.x].m);
 ok('phone: a held finger turns the twin pair the other way (one turn): both are back where they began', n1[0] == n0[0] && n1[1] == n0[1] && r.moves == 2, [n0, n1, r.moves]);
 await q.touchscreen.tap(...at(Bx, r.PB.x, r.PB.y)); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the round ? button opens the Mill Stream page; five tabs on one line; it fits', c && c.tabs == '0,0,0,0,1' && c.oneLine && c.ingame && c.sh <= c.ch + 1 && c.okVis && c.l >= 0 && c.r <= c.iw, c && [c.tabs, c.oneLine, c.sh, c.ch, c.l, c.r, c.iw]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png'), clip:clip(Bx)});
 await q.evaluate(() => document.querySelector('[data-gp=sf-ok]').click()); await q.waitForTimeout(150);
 r = await HM('h.restart(); h.restart(); h.set({overT:0}); h.swap("d"); h.startD(); return h.gp()'); await q.waitForTimeout(300); ok('phone: Dry Season still starts', r.mode == 'd' && r.st == 'play');
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png'), clip:clip(Bx)});
 r = await HM('h.restart(); h.restart(); h.set({overT:0}); h.swap("t"); h.startT(); return h.gp()'); await q.waitForTimeout(300); ok('phone: the Daily Board still starts', r.mode == 't' && r.st == 'play');
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png'), clip:clip(Bx)});
 // ---- an unreadable record file is left alone
 await q.reload(); await q.waitForTimeout(5500); await q.evaluate(() => localStorage.setItem('wl-pipes-rec', '{not json')); await open(q, M.app); await resume(q); await q.waitForTimeout(800); r = await HM('return g');
 ok('phone: an unreadable record file is left alone and Mill Stream stays shut', r.recBad && !r.wOpen && (await ls(q)) == '{not json', [r.recBad, await ls(q)]);
 ok('phone: no page errors', M.errs.filter(e => !/Failed to load resource|saved game not readable/.test(e)).length == 0, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
