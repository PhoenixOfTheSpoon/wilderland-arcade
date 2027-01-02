// Games Polish, lap 6: 2048 (48n). Pine Puzzles (12 on every board: a set start, no new tiles, the fewest moves known, 3 / 2 / 1 stars,
// the Hint shows a move that still works, a fifth card page), and a note the moment a side game score passes a medal limit of the board.
const L = require('./lib.js');
// the test's own copy of one move, so the game's puzzles are checked by code that is not the game's
const sim = (V, d, n, bs) => { const out = V.map(r => r.slice()); let moved = false;
  for (let k = 0; k < n; k++) { let line = [...Array(n)].map((_, j) => d == 'L' || d == 'R' ? [k, j] : [j, k]); if (d == 'R' || d == 'D') line.reverse();
    const vals = line.map(([r, c]) => V[r][c]).filter(Boolean), res = []; let i = 0;
    while (i < vals.length) { if (i + 1 < vals.length && vals[i] == vals[i + 1]) { res.push(vals[i] * bs); i += 2; } else { res.push(vals[i]); i++; } }
    line.forEach(([r, c], j) => { const v = res[j] || 0; if (out[r][c] != v) moved = true; out[r][c] = v; }); }
  return {out, moved}; };
const mx = V => Math.max(...V.flat());
const grid = (vals, n) => { const V = [...Array(n)].map(() => Array(n).fill(0)); vals.forEach(([r, c, v]) => { V[r][c] = v; }); return V; };
// the fewest moves to a T tile (breadth first), and the way
const solve = (V0, n, bs, T, maxD) => { if (mx(V0) >= T) return ''; let fr = [{V:V0, p:''}]; const seen = new Set([JSON.stringify(V0)]);
  for (let d = 1; d <= maxD; d++) { const nx = []; for (const s of fr) for (const dir of 'ULRD') { const m = sim(s.V, dir, n, bs); if (!m.moved) continue; const k = JSON.stringify(m.out); if (seen.has(k)) continue; seen.add(k); if (mx(m.out) >= T) return s.p + dir; nx.push({V:m.out, p:s.p + dir}); } fr = nx; } return null; };
// a way of exactly len moves (every one moves something) that has a T tile only after the last one (want = true) or never (want = false)
const walk = (V, n, bs, T, len, want, p = '') => { if (p.length == len) return (mx(V) >= T) == want ? p : null; for (const dir of 'ULRD') { const m = sim(V, dir, n, bs); if (!m.moved) continue; const hit = mx(m.out) >= T; if (hit && (p.length + 1 < len || !want)) continue; const r = walk(m.out, n, bs, T, len, want, p + dir); if (r) return r; } return null; };
const KEY = {U:'ArrowUp', D:'ArrowDown', L:'ArrowLeft', R:'ArrowRight'};
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2]; const clip = {x:300,y:40,width:770,height:760};
 const W = ms => p.waitForTimeout(ms);
 const txt = sel => p.evaluate(s => { const x = document.querySelector(s); return x ? x.textContent : null; }, sel);
 const T = async () => JSON.stringify((await G('return g.tiles')).map(t => [t[0],t[1],t[2]]).sort());
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.P.tickets, a.P.earned, (a.P.high||{})["2048"]]); })()');
 const reopen = async (pg) => { await pg.evaluate(app+`.open('2048')`); await pg.waitForTimeout(1500); for (let i=0;i<4;i++){ const has = await pg.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await pg.waitForTimeout(300); } await pg.waitForTimeout(900); };
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); });
 const cardOf = pg => pg.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, h = k.firstChild; return {sh:k.scrollHeight, ch:k.clientHeight, hw:h.scrollWidth, hc:h.clientWidth, hh:h.offsetHeight, txt:c.textContent, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.on).join(''), tabT:[...c.querySelectorAll('[data-tab]')].map(x => x.textContent).join(','), ring:[...c.querySelectorAll('[data-ring="1"]')].map(x => x.dataset.gp || (x.dataset.pz ? 'pz' + x.dataset.pz : 'tab' + x.dataset.tab)).join(','), emoji:/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(c.textContent), pz:[...c.querySelectorAll('[data-pz]')].map(x => [+x.dataset.pz, +x.dataset.s, +x.dataset.can, +x.dataset.go, x.dataset.live ? 1 : 0, x.querySelectorAll('svg path, svg rect').length]), lock:(q => q && q.textContent)(c.querySelector('[data-gp="pz-lock"]')), stat:(q => q && q.textContent)(c.querySelector('[data-gp="pz-status"]')), pic:(q => q ? q.querySelectorAll('svg path').length : 0)(c.querySelector('[data-gp="pz-pic"]'))}; });
 const card = () => cardOf(p);
 const done = () => p.evaluate(() => { const c = document.querySelector('[data-gp="pz-done"]'), a = document.querySelector('[data-gp=area]'); return c ? {s:+c.dataset.s, won:+c.dataset.won, fresh:+c.dataset.fresh, t:c.textContent, btn:[...c.querySelectorAll('button')].map(x => x.dataset.gp).join(','), stars:c.querySelectorAll('svg path[fill="#F9BF01"]').length, fit:c.scrollWidth <= c.clientWidth + 1, top:c.getBoundingClientRect().top - a.getBoundingClientRect().top, rowsFit:[...c.querySelectorAll('button')].every(x => x.getBoundingClientRect().right <= c.getBoundingClientRect().right)} : null; });
 const play = async way => { for (const d of way) { await p.keyboard.press(KEY[d]); await W(170); } await W(200); };
 await seenWN(p);
 const OLD = {'4x2':{t:16, g:0, sp:41, sn:2, db:40, dt:40, dd:'2026-12-20', dn:3, dc:2}, '5x3':{t:27}, _d:{l:'2026-12-20', n:1, b:2}};
 await p.evaluate(o => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); }, OLD);
 await p.evaluate(app+`.open('2048')`); await W(1500);
 let r = await G('return {rec:g.rec, open:g.pzOpen, st:g.pzStars, puz:g.puz, PZN:g.PZN, need:g.PZ_NEED}');
 ok('an old record file loads unchanged; the puzzles are shut below a 32 tile', JSON.stringify(r.rec) == JSON.stringify(OLD) && !r.open && r.st.join('') == '000000000000' && !r.puz && r.PZN == 12 && r.need == 32 && (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == JSON.stringify(OLD), r);
 // the card: five tabs, the Puzzles page while shut
 await p.keyboard.press('h'); await W(200); r = await card();
 ok('the Rules page fits with five tabs on one line', r && r.tabs == '10000' && r.tabT == 'Rules,Garden,Dash,Medals,Puzzles' && r.sh <= r.ch + 1 && r.hw <= r.hc + 1 && r.hh <= 26, r);
 for (const i of [1, 2, 3]) { await G('g.help(' + i + ')'); await W(200); r = await card(); ok('page ' + i + ' still fits', r && r.sh <= r.ch + 1 && r.hw <= r.hc + 1 && r.hh <= 26 && r.tabs.indexOf('1') == i, r && {sh:r.sh, ch:r.ch, hw:r.hw, hc:r.hc, hh:r.hh, tabs:r.tabs}); }
 await p.keyboard.press('Escape'); await W(150); await p.keyboard.press('h'); await W(200);
 const tabTo = async (want, key) => { const seen = []; for (let i = 0; i < 20; i++) { await p.keyboard.press(key || 'Tab'); await W(60); const c = await card(); seen.push(c.ring); if (c.ring == want) break; } return seen; };
 r = await tabTo('tab4'); ok('Tab reaches the Puzzles tab after the other four', r.slice(-5).join() == 'tab0,tab1,tab2,tab3,tab4', r);
 await p.keyboard.press('Enter'); await W(250); r = await card();
 ok('Enter turns to the Puzzles page: it fits, twelve places, a drawn picture, no emoji', r && r.tabs == '00001' && r.ring == 'tab4' && r.sh <= r.ch + 1 && r.hw <= r.hc + 1 && r.hh <= 26 && !r.emoji && r.pz.length == 12 && r.pic >= 3 && /^Pine Puzzles/.test(r.txt), r);
 ok('while shut: no puzzle can be pressed, the line says how they open, puzzle 1 shows empty stars and the others a drawn lock', r.pz.every(x => !x[3] && !x[4]) && /32 tile or bigger/.test(r.lock || '') && r.pz[0][2] == 1 && r.pz[1][2] == 0 && r.pz.every(x => x[5] >= 2), r);
 await p.click('[data-pz="1"]'); await W(200); ok('a press on a shut puzzle does nothing', !(await G('return g.puz')) && (await G('return g.helpOpen')));
 r = await tabTo('ok'); ok('the Tab ring skips the shut puzzles', r.every(x => !/^pz/.test(x)), r);
 await p.keyboard.press('Escape'); await W(150);
 // the game makes the puzzles; this test checks every one of them with its own move code
 const all = await G('const o = {}; const t0 = performance.now(); for (const n of [3,4,5,6]) for (const bs of [2,3,4,5]) { o[n+"x"+bs] = []; for (let k = 1; k <= 12; k++) o[n+"x"+bs].push(g.pzGen(k, n, bs)); } o.ms = performance.now() - t0; return o;');
 const ms = all.ms; delete all.ms; let bad = [], mins = [], count = 0;
 for (const key of Object.keys(all)) { const n = +key[0], bs = +key[2]; all[key].forEach((q, i) => { count++; const V = grid(q.vals, n), m0 = mx(V); const way = solve(V, n, bs, q.T, q.min + 1); let lv = q.T; while (lv > 1 && lv % bs == 0) lv /= bs;
   const seen = new Set(q.vals.map(x => x[0] + ',' + x[1])); const vOk = q.vals.every(x => { let w = x[2]; while (w > 1 && w % bs == 0) w /= bs; return w == 1 && x[2] >= bs && x[0] >= 0 && x[0] < n && x[1] >= 0 && x[1] < n; });
   if (!(way && way.length == q.min && q.min >= 1 && q.T > m0 && lv == 1 && seen.size == q.vals.length && vOk && q.vals.length <= n * n - 2)) bad.push([key, i + 1, q.T, q.min, way]); if (key == '4x2') mins.push(q.min); }); }
 ok('all 192 puzzles (16 boards x 12): real tiles, a target bigger than every start tile, and the fewest moves are exactly what the game says', count == 192 && bad.length == 0, bad.slice(0, 5));
 ok('the puzzles get longer: 4 x 4, 2s goes from ' + mins[0] + ' to ' + mins[11] + ' moves', mins[0] <= 3 && mins[11] >= 5 && mins.every(m => m >= 2 && m <= 8), mins);
 ok('making all 192 is quick (' + Math.round(ms) + ' ms)', ms < 4000, ms);
 console.log('  4x2 fewest moves:', mins.join(' '), ' targets:', all['4x2'].map(q => q.T).join(' '));
 // a 32 tile opens them
 await G('g.set([[0,0,16],[0,1,16],[3,3,2]])'); await W(950); await p.keyboard.press('ArrowLeft'); await W(300); await p.keyboard.press('ArrowDown'); await W(300);
 r = await G('return {open:g.pzOpen, t:g.rec["4x2"].t}'); ok('a 32 tile opens the puzzles', r.open && r.t == 32, r);
 const classic = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}'); const sh0 = await shell();
 await p.keyboard.press('h'); await W(200); await p.click('[data-tab="4"]'); await W(250); r = await card();
 ok('open: only puzzle 1 can be pressed', r.pz.map(x => x[3]).join('') == '100000000000' && r.pz.map(x => x[4]).join('') == '100000000000' && !r.lock && /0 of 36/.test(r.stat), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await G('g.startPuz(5)'); ok('a puzzle that is not open yet cannot be started', !(await G('return g.puz')));
 // puzzle 1 by keyboard: Tab to it, Enter
 await p.keyboard.press('Tab'); await W(60); r = await tabTo('pz1'); await p.keyboard.press('Enter'); await W(350);
 const P1 = all['4x2'][0], P2 = all['4x2'][1];
 r = await G('return {puz:g.puz, sprint:g.sprint, n:g.pzN, T:g.pzT, min:g.pzMin, left:g.pzLeft, help:g.helpOpen}');
 ok('Tab and Enter start puzzle 1 with the fewest + 2 moves', r.puz && r.sprint && r.n == 1 && r.T == P1.T && r.min == P1.min && r.left == P1.min + 2 && !r.help && (await T()) == JSON.stringify(P1.vals.slice().sort()), r);
 r = await p.evaluate(() => { const a = document.querySelector('[data-gp=area]'), row = document.querySelector('[data-gp=help]').parentElement, post = document.querySelector('[data-gp="pz-post"]'); return {bg:getComputedStyle(a).backgroundColor, fit:row.scrollWidth <= row.clientWidth + 1, t:row.textContent, post:getComputedStyle(post).display != 'none' && post.querySelectorAll('svg path').length, undo:[...document.querySelectorAll('button')].filter(x => /^Undo /.test(x.textContent) && getComputedStyle(x).display != 'none').length}; });
 ok('the puzzle has its own bed, a drawn signpost, a bottom line that fits and names the target', r.bg == 'rgb(169, 180, 140)' && r.fit && r.post >= 3 && new RegExp('MAKE ' + P1.T + ' . ' + (P1.min + 2) + ' MOVES LEFT').test(r.t) && /STARS 0/.test(r.t) && /My board/.test(r.t) && r.undo == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 // out of moves
 const lose = walk(grid(P1.vals, 4), 4, 2, P1.T, P1.min + 2, false);
 if (lose) { const n0 = P1.vals.length; let V = grid(P1.vals, 4), used = 0, deadAt = -1; for (const d of lose) { await p.keyboard.press(KEY[d]); await W(220); used++; V = sim(V, d, 4, 2).out; if (await done()) break; if (!solve(V, 4, 2, P1.T, P1.min + 2 - used)) { deadAt = used; break; } }
   r = await done(); const g1 = await G('return {over:g.over, n:g.tiles.length, st:g.pzStars.join(""), left:g.pzLeft, used:g.pzUsed}'); const canStill = !!solve(V, 4, 2, P1.T, g1.left);
   ok('a try that cannot make the tile any more ends at once (after ' + used + ' of ' + (P1.min + 2) + ' moves): NO WAY LEFT or OUT OF MOVES, no star, no new tile ever came', r && r.won == 0 && r.s == 0 && r.stars == 0 && (g1.left > 0 ? /NO WAY LEFT/.test(r.t) && /can be made in the/.test(r.t) : /OUT OF MOVES/.test(r.t)) && !canStill && g1.used == used && deadAt != used - 0.5 && r.btn == 'pz-undo,pz-again,pz-back' /* 50x: a lost card has Take back first */ && r.fit && r.rowsFit && g1.over && g1.n <= n0 && g1.st == '000000000000', {r, g1, used, deadAt});
   { let V2 = grid(P1.vals, 4), early = false; for (let i = 0; i < used - 1; i++) { V2 = sim(V2, lose[i], 4, 2).out; if (!solve(V2, 4, 2, P1.T, P1.min + 2 - (i + 1))) early = true; } ok('and not one move sooner or later than the first board with no way left', !early, {used}); }
   if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
   await p.keyboard.press('Enter'); await W(100); ok('Enter in the first 0.7 s does nothing', !!(await done())); await W(750); await p.keyboard.press('Enter'); await W(300);
   ok('Enter deals the same puzzle again', !(await done()) && (await T()) == JSON.stringify(P1.vals.slice().sort()) && (await G('return g.pzLeft')) == P1.min + 2); }
 else console.log('  (no losing way for puzzle 1: skipped)');
 // one move too many: two stars
 const slow = walk(grid(P1.vals, 4), 4, 2, P1.T, P1.min + 1, true);
 if (slow) { await play(slow); r = await done(); ok('one move more than the fewest: two stars', r && r.won == 1 && r.s == 2 && r.stars == 2 && r.fresh == 1 && new RegExp('The fewest is ' + P1.min).test(r.t) && r.btn == 'pz-next,pz-again,pz-back' && r.fit && r.rowsFit, r);
   await W(750); await p.click('[data-gp="pz-again"]'); await W(300); }
 else console.log('  (no way of fewest + 1 for puzzle 1: skipped)');
 // the Hint shows a move that still works: follow it to the end
 const hintBtn = () => p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /^Hint/.test(q.textContent.trim())); if (x) { x.click(); return x.textContent; } return null; });
 let hinted = 0, hOk = true; const rot = {0:'U', 90:'R', 180:'D', 270:'L'};
 for (let i = 0; i < P1.min; i++) { const ht = await hintBtn(); await W(150); const d = await p.evaluate(() => { const a = document.querySelectorAll('[data-gp=arrow]'); const w = a.length && a[a.length - 1].firstChild; const m = w && /rotate\((\d+)deg\)/.exec(w.style.transform); return m ? +m[1] : null; }); if (d === null) { hOk = false; console.log('  no arrow', ht); break; } hinted++; await p.keyboard.press(KEY[rot[d]]); await W(260); }
 r = await done(); ok('following the Hint solves puzzle 1 in the fewest moves: three stars', hOk && hinted == P1.min && r && r.won == 1 && r.s == 3 && r.stars == 3 && /That is the fewest there is/.test(r.t) && new RegExp('PUZZLE 1 SOLVED|A BETTER WAY').test(r.t), {r, hinted});
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 r = await p.evaluate(() => JSON.parse(localStorage.getItem('wl-2048-rec'))); ok('the stars are saved in the record file and nothing else changed there', r['4x2'].pz.join('') == '300000000000' && r['4x2'].sp == 41 && r['4x2'].db == 40 && r['4x2'].t == 32 && JSON.stringify(r._d) == JSON.stringify(OLD._d) && JSON.stringify(r['5x3']) == JSON.stringify(OLD['5x3']), r);
 // Enter goes on to puzzle 2
 await W(750); await p.keyboard.press('Enter'); await W(300); r = await G('return {n:g.pzN, T:g.pzT, left:g.pzLeft, over:g.over}');
 ok('Enter goes on to puzzle 2', r.n == 2 && r.T == P2.T && r.left == P2.min + 2 && !r.over && (await T()) == JSON.stringify(P2.vals.slice().sort()), r);
 await p.keyboard.press(KEY[solve(grid(P2.vals, 4), 4, 2, P2.T, 9)[0]]); await W(300); ok('a good first move of puzzle 2 does not end it', !(await done()) && (await G('return g.pzLeft')) == P2.min + 1);
 // the card during a puzzle
 await p.keyboard.press('h'); await W(250); r = await card();
 ok('H during a puzzle opens the Puzzles page: puzzle 1 has three stars, puzzle 2 is open, none can be pressed now', r && r.tabs == '00001' && r.pz[0][1] == 3 && r.pz[1][2] == 1 && r.pz[2][2] == 0 && r.pz.every(x => !x[3]) && /Puzzle 2 is on/.test(r.lock || '') && /3 of 36/.test(r.stat) && r.sh <= r.ch + 1, r);
 await p.click('[data-tab="0"]'); await W(200); r = await p.evaluate(() => document.querySelector('[data-gp="sp-start"]').textContent); ok('the other pages say Leave the puzzle first', r == 'Leave the puzzle first', r);
 await p.keyboard.press('Escape'); await W(150);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == '3').click()); await W(150); ok('SIZE cannot be changed in a puzzle', (await G('return g.size')) == 4 && (await txt('[data-gp=note]')) == 'Leave the puzzle first');
 // closing the game in a puzzle keeps your own board; nothing reached the arcade
 ok('a puzzle gives no score and no tickets to the arcade', (await shell()) == sh0, [sh0, await shell()]);
 await p.evaluate(app+'.closeAll()'); await W(3000); await p.reload(); await W(5000); await seenWN(p); await reopen(p);
 r = await G('return {puz:g.puz, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]]), st:g.pzStars.join(""), open:g.pzOpen}');
 ok('after a reload: your own board is back as it was, the stars are kept', !r.puz && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()) && r.st == '300000000000' && r.open, {r, classic});
 const again = await G('return [g.pzGen(1,4,2), g.pzGen(2,4,2), g.pzGen(12,6,5)]'); ok('the puzzles are the same after a reload', JSON.stringify(again) == JSON.stringify([P1, P2, all['6x5'][11]]));
 // puzzle 2 by click, solved; My board leaves
 await p.keyboard.press('h'); await W(200); await p.click('[data-tab="4"]'); await W(250); await p.click('[data-pz="2"]'); await W(350);
 ok('a click starts puzzle 2', (await G('return g.puz && g.pzN')) == 2);
 await play(solve(grid(P2.vals, 4), 4, 2, P2.T, 9)); r = await done(); ok('puzzle 2 in the fewest moves: three stars, puzzle 3 opens', r && r.s == 3 && (await G('return g.pzStars.join("")')) == '330000000000', r);
 await W(750); await p.keyboard.press('Escape'); await W(300); r = await G('return {puz:g.puz, sprint:g.sprint, score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}');
 ok('Escape on the end card goes back to your own board, untouched', !r.puz && !r.sprint && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()) && (await p.evaluate(() => getComputedStyle(document.querySelector('[data-gp=area]')).backgroundColor)) == 'rgb(183, 154, 110)', r);
 // a worse solve never lowers the stars; My board in the middle of a puzzle
 await G('g.startPuz(1)'); await W(300); if (slow) { await play(slow); r = await done(); ok('a slower solve keeps the three stars', r && r.s == 2 && r.fresh == 0 && (await G('return g.pzStars[0]')) == 3, r); await W(750); await p.click('[data-gp="pz-again"]'); await W(300); }
 await p.keyboard.press(KEY[(solve(grid(P1.vals, 4), 4, 2, P1.T, 9))[0]]); await W(250); await p.click('[data-gp="sp-end"]'); await W(300);
 ok('My board leaves a puzzle at once', !(await G('return g.puz')) && (await T()) == JSON.stringify(classic.t.slice().sort()));
 // a record whose pz cannot be read is never written over
 await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-2048-rec')); o['4x2'].pz = 'x'; localStorage.setItem('wl-2048-rec', JSON.stringify(o)); });
 await p.evaluate(app+'.closeAll()'); await W(2500); await reopen(p); await G('g.startPuz(1)'); await W(300); await play(solve(grid(P1.vals, 4), 4, 2, P1.T, 9)); r = {d:await done(), ls:await p.evaluate(() => JSON.parse(localStorage.getItem('wl-2048-rec'))['4x2'].pz)};
 ok('stars that cannot be read are left as they are (the puzzle still plays)', r.d && r.d.won == 1 && r.ls === 'x', r);
 await W(750); await p.keyboard.press('Escape'); await W(300);
 await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-2048-rec')); o['4x2'].pz = [3,3,0,0,0,0,0,0,0,0,0,0]; o['4x2'].t = 64; localStorage.setItem('wl-2048-rec', JSON.stringify(o)); });
 await p.evaluate(app+'.closeAll()'); await W(2500); await reopen(p);
 // the score of a sprint passes a medal limit of this board
 await p.keyboard.press('h'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300); ok('a sprint starts (best here 41: bronze)', await G('return g.sprint && !g.puz'));
 await G('g.set([[0,0,128],[0,1,128],[3,3,2]])'); await W(2500); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {note:await txt('[data-gp=note]'), pace:await p.evaluate(() => document.querySelector('[data-gp=area]').dataset.pace || '')}; ok('25 points pass no limit: no note', r.pace == '' && r.note === null, r);
 await G('g.set([[0,0,128],[0,1,128],[3,3,2]])'); await W(80); await p.keyboard.press('ArrowLeft'); await W(300);
 r = {note:await txt('[data-gp=note]'), pace:await p.evaluate(() => document.querySelector('[data-gp=area]').dataset.pace || ''), sc:await G('return g.score')}; ok('51 points pass the silver limit (48) of this board: SILVER SCORE ON THIS BOARD', r.pace == 'sp2' && r.note == 'SILVER SCORE ON THIS BOARD', r);
 await p.evaluate(() => { delete document.querySelector('[data-gp=area]').dataset.pace; }); await G('g.set([[0,0,2],[0,1,2],[3,3,4]])'); await W(80); await p.keyboard.press('ArrowLeft'); await W(300);
 ok('it is said once', (await p.evaluate(() => document.querySelector('[data-gp=area]').dataset.pace || '')) == '');
 await p.click('[data-gp="sp-end"]'); await W(200); await p.click('[data-gp="sp-end"]'); await W(300);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 5));
 // a phone
 const ph = await b.newContext({...require('playwright').devices['iPhone 12']}); const q = await ph.newPage(); const perr = []; q.on('pageerror', e => perr.push(e.message));
 await ph.route(/gstatic\.com|googleapis\.com/, x => x.abort());
 await q.addInitScript(o => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); localStorage.setItem('wl-2048-cfg', JSON.stringify({size:6, base:5, mode:'fast'})); } localStorage.setItem('wl-wn', '2099-01-01a'); localStorage.setItem('wl-road-welcomed', '1'); }, {'6x5':{t:625, pz:[3,2,1,3,3,3,3,3,3,3,3,0]}});
 await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await seenWN(q); await q.evaluate(app+`.open('2048')`); await q.waitForTimeout(1800);
 await q.evaluate(() => window.Arcade._dbg.g2048().help(4)); await q.waitForTimeout(300); let pc = await cardOf(q);
 ok('phone, 6 x 6, 5s: the Puzzles page fits, all twelve are open, 30 stars', pc && pc.sh <= pc.ch + 1 && pc.hw <= pc.hc + 1 && pc.hh <= 26 && pc.pz.every(x => x[3] == 1) && /30 of 36/.test(pc.stat), pc);
 if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
 await q.tap('[data-pz="12"]'); await q.waitForTimeout(400); const P12 = all['6x5'][11];
 r = await q.evaluate(() => { const g = window.Arcade._dbg.g2048(), row = document.querySelector('[data-gp=help]').parentElement; return {puz:g.puz, n:g.pzN, T:g.pzT, fit:row.scrollWidth <= row.clientWidth + 1, t:row.textContent, r2:(x => x.scrollWidth <= x.clientWidth + 1)(document.querySelector('[data-gp=area]').previousElementSibling || row)}; });
 ok('phone: a tap starts puzzle 12 and the bottom line fits with a big target (' + P12.T + ')', r.puz && r.n == 12 && r.T == P12.T && r.fit, r);
 for (const d of solve(grid(P12.vals, 6), 6, 5, P12.T, 9)) { await q.evaluate(d => window.Arcade._dbg.g2048().move(d), d); await q.waitForTimeout(200); } await q.waitForTimeout(300);
 r = await q.evaluate(() => { const c = document.querySelector('[data-gp="pz-done"]'); return c && {s:+c.dataset.s, t:c.textContent, btn:[...c.querySelectorAll('button')].map(x => x.dataset.gp).join(','), fit:[...c.querySelectorAll('button')].every(x => x.getBoundingClientRect().right <= c.getBoundingClientRect().right + 1), st:window.Arcade._dbg.g2048().pzTot}; });
 ok('phone: the last puzzle solved says all 12 are solved (33 of 36 stars) and has no Next button', r && r.s == 3 && /All 12 are solved here: 33 of 36 stars/.test(r.t) && r.btn == 'pz-again,pz-back' && r.fit && r.st == 33, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
 await q.waitForTimeout(750); await q.tap('[data-gp="pz-back"]'); await q.waitForTimeout(300); ok('phone: Back to my board', !(await q.evaluate(() => window.Arcade._dbg.g2048().puz)));
 ok('phone: no page errors', perr.length == 0, perr.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
