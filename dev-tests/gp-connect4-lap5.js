// Games Polish, lap 5: Connect 4 (46v). Medals in five places read from the records that already exist (nothing new is saved), the Medals page (fourth tab),
// the Ribbon disc for 6 medal points, medals said once when they are earned in play, a hint in a puzzle after 3 tries that did not work, the top line says who won,
// an old record file loads unchanged and is not rewritten, nothing is paid in a puzzle, the save survives a reload, an unreadable record file is left alone, iPhone 12.
const L = require('./lib.js');
const K = 7, R = 6;
const low = (g, c) => { for (let r = R - 1; r >= 0; r--) if (!g[r][c]) return r; return -1; };
const win = (g, p, r, c) => { for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) { let n = 1; for (const s of [1,-1]) { let rr = r + dr*s, cc = c + dc*s; while (rr >= 0 && rr < R && cc >= 0 && cc < K && g[rr][cc] == p) { n++; rr += dr*s; cc += dc*s; } } if (n >= 4) return true; } return false; };
const works = (g, m, n) => { const r = low(g, m); if (r < 0) return false; g[r][m] = 1; let res;
  if (win(g, 1, r, m)) res = true; else if (n <= 1) res = false; else { res = true; let any = false; for (let c = 0; c < K && res; c++) { const r2 = low(g, c); if (r2 < 0) continue; any = true; g[r2][c] = 2; if (win(g, 2, r2, c)) res = false; else res = forced(g, n - 1); g[r2][c] = 0; } if (!any) res = false; }
  g[r][m] = 0; return res; };
const forced = (g, n) => { for (let c = 0; c < K; c++) if (works(g, c, n)) return true; return false; };
const sols = (g, n) => [...Array(K).keys()].filter(c => works(g, c, n));
const parse = s => { const bd = [...Array(R)].map(() => Array(K).fill(0)); s.split('/').forEach((col, c) => [...col].forEach((ch, i) => { bd[R-1-i][c] = +ch; })); return bd; };
// lime has three in the bottom row (columns 0 to 2), column 3 wins; pink has three scattered discs
const WINBD = (() => { const g = [...Array(R)].map(() => Array(K).fill(0)); g[5][0] = g[5][1] = g[5][2] = 1; g[5][5] = g[5][6] = g[4][6] = 2; return g; })();
const KEYS = ['w','w4','l','d','bs','fast','g','beat','look','pz','pz3','tp'];

(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s + ' })()');
 const shot = process.argv[2];
 const noPop = q => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(x => x.remove()));
 const openIt = async (q, a) => { await q.evaluate(a+`.open('connect4')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(300); } await q.waitForTimeout(900); await noPop(q); };
 const hitQ = q => q.evaluate(() => { const z = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:z.left, y:z.top, w:z.width, h:z.height}; });
 const drop = async c => { const h = await hitQ(p); await p.mouse.click(h.x + h.w * (c + .5) / 7, h.y + h.h / 2); };
 const tick = () => p.evaluate(app+'.P.tickets'), saveOf = () => p.evaluate(app+'.P.saves && '+app+'.P.saves.connect4 || null');
 const recRaw = () => p.evaluate(() => localStorage.getItem('wl-c4-rec'));
 const cardQ = () => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; const B = k.getBoundingClientRect(); const tb = [0,1,2,3].map(i => c.querySelector('[data-gp=c4-tab'+i+']'));
   return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, tabs:tb.map(x => x ? x.dataset.on : '-').join(''), tabTops:new Set(tb.map(x => x ? Math.round(x.getBoundingClientRect().top) : -1)).size,
     med:[...c.querySelectorAll('[data-med]')].map(x => x.dataset.med + x.dataset.lv).join(' '), got:[...c.querySelectorAll('[data-med] [data-tier]')].map(x => x.dataset.got).join(''),
     pts:(c.querySelector('[data-gp=c4-medpts]')||{dataset:{}}).dataset.pts, ptsTxt:(c.querySelector('[data-gp=c4-medpts]')||{}).textContent || '', bad:!!c.querySelector('[data-gp=c4-medbad]'),
     looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have).join(' '),
     emoji:/\p{Extended_Pictographic}/u.test(c.textContent), live:c.querySelectorAll('[data-live]').length,
     out:[...c.querySelectorAll('button, [data-med], [data-gp=c4-medpts]')].filter(x => { const q = x.getBoundingClientRect(); return q.left < B.left - 1 || q.right > B.right + 1; }).length,
     foc:(() => { const a = document.activeElement; if (!a || !c.contains(a)) return ''; return a.dataset.gp || a.dataset.look || a.textContent; })(),
     ring:(() => { const a = document.activeElement; if (!a || !c.contains(a)) return ''; const s = getComputedStyle(a); return s.outlineStyle + ' ' + s.outlineWidth; })()}; };
 const card = () => p.evaluate(cardQ);
 const pg = async n => { await G('g.helpPg(' + n + ')'); await p.waitForTimeout(250); return card(); };
 const shut = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(200); };
 const toast = () => p.evaluate(() => [...document.querySelectorAll('[data-gp=c4-medal] span')].map(x => x.textContent));
 const endWait = async () => { for (let i = 0; i < 30; i++) { const t = await p.evaluate(() => { const e = document.querySelector('[data-gp=pz-end]'); return e ? {won:e.dataset.won, txt:e.textContent, hint:!!e.querySelector('[data-gp=pz-hint]'), note:(e.querySelector('[data-gp=pz-hintnote]')||{}).textContent || ''} : null; }); if (t) return t; await p.waitForTimeout(200); } return null; };
 // one won round by a real drop: the board is set with three in a row, the fourth disc is dropped with the mouse
 const winRound = async mv => { await p.evaluate(g => window.Arcade._dbg.c4().set(g, 4), WINBD); await p.waitForTimeout(200); await drop(3);
   for (let i = 0; i < 30; i++) { await p.waitForTimeout(150); if (await G('return g.done')) break; } await p.waitForTimeout(250);
   const r = await G('return {done:g.done, top:g.top, said:g.medSaid, pts:g.medPts, w:g.rec.w, bs:g.rec.bs, fast:g.rec.fast, streak:g.streak, med:g.med.map(m => m.k + m.lv).join(" ")}'); r.toast = await toast(); return r; };
 const nextRound = async () => { for (let i = 0; i < 20; i++) { const had = await p.evaluate(() => { const x = [...document.querySelectorAll('[data-ov] button')].find(z => /Next round/.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await p.waitForTimeout(200); } await p.waitForTimeout(400);
   await p.evaluate(() => document.querySelectorAll('[data-gp=c4-medal]').forEach(x => x.remove())); };

 // ---- an old record file, no medals yet ----
 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:2, w4:2, l:1, bs:1, look:'leaf', pz:{0:1,1:1,2:1}})); });
 const rec0 = await recRaw();
 await openIt(p, app);
 ok('an old record file is read as it is and not rewritten by opening the game', (await recRaw()) === rec0);
 let r = await G('return {med:g.med, pts:g.medPts, need:g.RIB_NEED, hint:g.PZ_HINT, said:g.medSaid, look:g.look}');
 ok('five medal rows, none earned by this file, 6 points for the Ribbon, hint after 3', r.med.length == 5 && r.med.every(m => m.lv == 0) && r.pts == 0 && r.need == 6 && r.hint == 3 && r.said.length == 0, r);
 ok('the limits', JSON.stringify(r.med.map(m => m.lim)) == '[[3,15,40],[2,4,6],[12,9,7],[2,4,6],[4,12,18]]', r.med);
 let c = await pg(3);
 ok('the Medals page: fourth tab on, four tabs on one line, five rows with no medal, 0 points, it fits, no emoji', c && c.tabs == '0001' && c.tabTops == 1 && c.med == 'w0 bs0 fast0 beat0 pz0' && c.got == '0'.repeat(15) && c.pts == '0' && /6 points earn the Ribbon disc/.test(c.ptsTxt) && !c.bad && c.sh <= c.ch + 1 && !c.emoji && c.out == 0, c);
 ok('its buttons: four tabs and Got it', c.live == 5, c.live);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:380,y:40,width:610,height:760}});
 for (const i of [0,1,2]) { c = await pg(i); ok('page ' + (i + 1) + ' of the card still fits with four tabs', c && c.tabs == '1000 0100 0010'.split(' ')[i] && c.tabTops == 1 && c.sh <= c.ch + 1 && c.out == 0 && !c.emoji, c && {sh:c.sh, ch:c.ch, out:c.out, tabs:c.tabs}); }
 c = await pg(0); ok('seven discs in the picker, the Ribbon is shut', c.looks == 'leaf1 acorn0 pine0 star0 shroom0 clover0 ribbon0' && /6 medal pts/.test(c.txt), c.looks);
 await p.evaluate(() => document.querySelector('[data-look=ribbon]').click()); await p.waitForTimeout(150);
 ok('a click on the shut Ribbon picks nothing and writes nothing', (await G('return g.look')) == 'leaf' && (await recRaw()) === rec0);
 // Tab to the Medals tab, Enter opens it and the focus follows
 for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); await p.waitForTimeout(100); c = await card(); ok('Tab reaches the Medals tab with a ring', c.foc == 'c4-tab3' && /solid 3px/.test(c.ring), c && [c.foc, c.ring]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(); ok('Enter opens the Medals page, the focus stays on its tab', c && c.tabs == '0001' && c.foc == 'c4-tab3', c && [c.tabs, c.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card', !(await card()));
 ok('looking at the card did not rewrite the records', (await recRaw()) === rec0);

 // ---- medals earned by play ----
 await noPop(p); const tk0 = await tick();
 let w = await winRound();
 ok('win 3 with 5 discs: BRONZE MEDAL: WINNER and GOLD MEDAL: QUICK FOUR are said, 4 points', w.done && w.w == 3 && w.fast == 5 && w.med == 'w1 bs0 fast3 beat0 pz0' && w.pts == 4 && w.said.join('|') == 'BRONZE MEDAL: WINNER|GOLD MEDAL: QUICK FOUR' && w.toast.join('|') == w.said.join('|'), w);
 ok('the top line says who won', w.top == 'You win', w.top);
 if (shot) { await p.waitForTimeout(1300); await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:380,y:40,width:610,height:760}}); }
 ok('the round paid tickets as always', (await tick()) > tk0, [tk0, await tick()]);
 await nextRound(); w = await winRound();
 ok('second win in a row: only BRONZE MEDAL: STREAK KEEPER is said, 5 points', w.w == 4 && w.bs == 2 && w.pts == 5 && w.toast.join('|') == 'BRONZE MEDAL: STREAK KEEPER', w);
 await nextRound(); w = await winRound();
 ok('third win: nothing new, nothing is said', w.w == 5 && w.bs == 3 && w.pts == 5 && w.toast.length == 0, w);
 await nextRound(); w = await winRound();
 ok('fourth win in a row: SILVER MEDAL: STREAK KEEPER and the Ribbon disc (6 points)', w.bs == 4 && w.pts == 6 && w.toast.join('|') == 'SILVER MEDAL: STREAK KEEPER|New disc: Ribbon (pick it in How to play)', w);
 await nextRound();
 r = JSON.parse(await recRaw()); ok('the record file gained no new field', Object.keys(r).every(k => KEYS.includes(k)) && r.w == 6 && r.l == 1 && r.pz[2] == 1, Object.keys(r));
 c = await pg(3); ok('the Medals page shows them: Winner bronze, Streak Keeper silver, Quick Four gold, 6 of 15', c.med == 'w1 bs2 fast3 beat0 pz0' && c.got == '100' + '110' + '111' + '000' + '000' && c.pts == '6' && /The Ribbon disc is yours/.test(c.ptsTxt) && c.sh <= c.ch + 1 && c.out == 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:380,y:40,width:610,height:760}});
 c = await pg(0); ok('the Ribbon is open in the picker and not put on by itself', /ribbon1/.test(c.looks) && (await G('return g.look')) == 'leaf', c.looks);
 await p.evaluate(() => document.querySelector('[data-look=ribbon]').click()); await p.waitForTimeout(200);
 r = await p.evaluate(() => ({look:window.Arcade._dbg.c4().look, ghost:document.querySelector('[data-gp=ghost] [data-gp=mark]').dataset.mark, saved:JSON.parse(localStorage.getItem('wl-c4-rec')).look}));
 ok('a click puts the Ribbon on: the disc over the board wears it, it is saved as the look', r.look == 'ribbon' && r.ghost == 'ribbon' && r.saved == 'ribbon', r);
 c = await card(); ok('page 1 still fits with seven discs', c.sh <= c.ch + 1 && c.out == 0, c && {sh:c.sh, ch:c.ch, out:c.out});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:380,y:40,width:610,height:760}});
 await shut();

 // ---- the puzzle hint ----
 const tk1 = await tick(); const leaf = await G('return g.pzList');
 await G('g.pzGo(3)'); await p.waitForTimeout(900);
 const right = sols(parse(leaf[3][0]), 1), wrong = [...Array(K).keys()].find(x => !right.includes(x) && low(parse(leaf[3][0]), x) >= 0);
 ok('the game finds the same first drop as the solver here', right.length == 1 && (await G('return g.pzSol()')) == right[0], right);
 await drop(wrong); let e = await endWait();
 ok('a wrong drop: NOT THIS TIME, no hint yet, the note counts 1 try', e && e.won == '0' && !e.hint && /after 3 tries that did not work \(1 so far\)/.test(e.note), e);
 ok('the top line says so', (await G('return g.top')) == 'Not this time');
 await p.waitForTimeout(600); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await drop(wrong); e = await endWait(); ok('second wrong try: still no hint (2 so far)', e && !e.hint && /2 so far/.test(e.note), e);
 await p.waitForTimeout(600); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await drop(wrong); e = await endWait(); ok('third wrong try: Show the first drop is there', e && e.hint && !e.note && (await G('return g.fail[3]')) == 3, e);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.evaluate(() => document.querySelector('[data-gp=pz-hint]').click()); await p.waitForTimeout(350);
 r = await p.evaluate(() => { const g = window.Arcade._dbg.c4(), h = document.querySelector('[data-gp=pz-hintcol]'); return {end:!!document.querySelector('[data-gp=pz-end]'), c:h ? +h.dataset.c : -1, aim:g.aim, top:g.top, moves:g.moves, done:g.done}; });
 ok('the hint puts the board back, lights the right column and aims at it', !r.end && r.c == right[0] && r.aim == right[0] && /Hint/.test(r.top) && r.moves == 0 && !r.done, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.keyboard.press(' '); e = await endWait(); await p.waitForTimeout(300);
 r = await G('return {n:g.pzCount, top:g.top, said:g.medSaid, pts:g.medPts}'); const ts = await toast();
 ok('Space drops there: SOLVED, the fourth puzzle earns BRONZE MEDAL: PUZZLE SOLVER', e && e.won == '1' && r.n == 4 && r.top == 'Solved' && ts.join('|') == 'BRONZE MEDAL: PUZZLE SOLVER' && r.pts == 7, {e, r, ts});
 ok('puzzles paid no tickets and made no save', (await tick()) == tk1 && !(await saveOf()), [await tick(), tk1]);
 await p.evaluate(() => document.querySelector('[data-gp=pz-back2]').click()); await p.waitForTimeout(800);

 // ---- a normal game, the save and a reload ----
 await noPop(p); for (let i = 0; i < 40 && (await G('return g.turn != 1 || g.busy')); i++) await p.waitForTimeout(250);
 await drop(3); for (let i = 0; i < 40; i++) { await p.waitForTimeout(250); const s = await G('return {busy:g.busy, turn:g.turn, n:g.g.flat().filter(v => v).length}'); if (!s.busy && s.turn == 1 && s.n == 2) break; }
 const live = await G('return {g:g.g, moves:g.moves, look:g.look}'); ok('a normal game plays as before (one disc each), with the Ribbon on', live.moves == 1 && live.g.flat().filter(v => v).length == 2 && live.look == 'ribbon', live.moves);
 const recEnd = await recRaw();
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 r = await saveOf(); ok('closing stores the game with the same five fields', r && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && Object.keys(r).sort().join() == 'g,moves,n,streak,turn', r && Object.keys(r));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return {g:g.g, moves:g.moves, pts:g.medPts, said:g.medSaid, look:g.look, fail:g.fail, med:g.med.map(m => m.k + m.lv).join(" ")}'); const ts2 = await toast();
 ok('after a reload: the game is back, the medals are read again and not said again, the Ribbon is still on', JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && r.pts == 7 && r.med == 'w1 bs2 fast3 beat0 pz1' && r.said.length == 0 && ts2.length == 0 && r.look == 'ribbon' && (await recRaw()) === recEnd, r);
 ok('the tries counted for the hint are for one visit only', Object.keys(r.fail).length == 0, r.fail);
 const e1 = errs.filter(x => !/Failed to load resource/.test(x)); ok('no page errors', e1.length == 0, e1.slice(0, 4));
 await b.close();

 // ---- phone: a full record file, then one that cannot be read ----
 { const ph = await L.start({ctx:{...require('playwright').devices['iPhone 12']}}); const q = ph.p;
   const full = {w:40, w4:40, l:3, d:1, bs:6, fast:7, g:44, look:'ribbon', beat:{easy:3, normal:9, hard:5, littletimmy:2, jimmy:1, timmy:1, nobody:4}, pz:{}, pz3:{}}; for (let i = 0; i < 12; i++) full.pz[i] = 1; for (let i = 0; i < 6; i++) full.pz3[i] = 1;
   await q.evaluate(f => localStorage.setItem('wl-c4-rec', JSON.stringify(f)), full); const raw1 = await q.evaluate(() => localStorage.getItem('wl-c4-rec'));
   await openIt(q, ph.app);
   let z = await q.evaluate(() => { const g = window.Arcade._dbg.c4(); return {pts:g.medPts, med:g.med.map(m => m.k + m.lv).join(' '), look:g.look, said:g.medSaid.length}; });
   ok('phone: a full record file gives 15 points at once (a rival the game does not know is not counted), nothing is said, the Ribbon is on', z.pts == 15 && z.med == 'w3 bs3 fast3 beat3 pz3' && z.look == 'ribbon' && z.said == 0, z);
   for (const i of [3,0,1,2]) { await q.evaluate(n => window.Arcade._dbg.c4().helpPg(n), i); await q.waitForTimeout(350); const c2 = await q.evaluate(cardQ);
     ok('phone: card page ' + (i + 1) + ' fits', c2 && c2.sh <= c2.ch + 1 && c2.out == 0 && c2.tabTops == 1 && (i != 3 || (c2.got == '1'.repeat(15) && c2.pts == '15')), c2 && {sh:c2.sh, ch:c2.ch, out:c2.out, tops:c2.tabTops, got:c2.got});
     if (shot && (i == 3 || i == 0)) await q.screenshot({path:shot.replace('.png','-7' + i + '.png')}); }
   await q.evaluate(() => document.querySelector('[data-gp=ok]').click()); await q.waitForTimeout(200);
   ok('phone: the record file was not rewritten', (await q.evaluate(() => localStorage.getItem('wl-c4-rec'))) === raw1);
   // the game's own search against the test's solver on all 18 boards
   const lists = await q.evaluate(() => { const g = window.Arcade._dbg.c4(); return g.pzList.concat(g.pz3List); }); const mine = [], theirs = [];
   for (let i = 0; i < lists.length; i++) { await q.evaluate(n => window.Arcade._dbg.c4().pzGo(n), i); await q.waitForTimeout(450); mine.push(await q.evaluate(() => window.Arcade._dbg.c4().pzSol())); theirs.push(sols(parse(lists[i][0]), lists[i][1])[0]); }
   ok('phone: on all 18 puzzle boards the hint is the one first drop that works', lists.length == 18 && mine.join() == theirs.join() && mine.every(x => x >= 0), {mine, theirs});
   await q.evaluate(() => window.Arcade._dbg.c4().pzBack()); await q.waitForTimeout(700);
   await q.evaluate(ph.app+'.closeAll()'); await q.waitForTimeout(600);
   await q.evaluate(() => localStorage.setItem('wl-c4-rec', '{oops')); await q.reload(); await q.waitForTimeout(5500); await openIt(q, ph.app);
   z = await q.evaluate(() => { const g = window.Arcade._dbg.c4(); g.helpPg(3); return {pts:g.medPts, bad:g.recBad, look:g.look}; }); await q.waitForTimeout(350); const c3 = await q.evaluate(cardQ);
   ok('phone: a record file that cannot be read gives no medals, the page says so, it fits, the file is left alone', z.pts == 0 && z.bad && z.look == 'leaf' && c3 && c3.bad && c3.got == '0'.repeat(15) && c3.sh <= c3.ch + 1 && c3.out == 0 && (await q.evaluate(() => localStorage.getItem('wl-c4-rec'))) === '{oops', {z, c3});
   const e2 = ph.errs.filter(x => !/Failed to load resource/.test(x)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
