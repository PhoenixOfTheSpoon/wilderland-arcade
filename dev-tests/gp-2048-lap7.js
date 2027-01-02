// Games Polish, lap 7: 2048 (50x). Take back in a Pine Puzzle (Z, the button at the top, and from a lost end card), and the Autumn bed,
// a second look for 10 medal points (`th` 2 in `wl-2048-cfg`, one look at a time).
const L = require('./lib.js');
const sim = (V, d, n, bs) => { const out = V.map(r => r.slice()); let moved = false;
  for (let k = 0; k < n; k++) { let line = [...Array(n)].map((_, j) => d == 'L' || d == 'R' ? [k, j] : [j, k]); if (d == 'R' || d == 'D') line.reverse();
    const vals = line.map(([r, c]) => V[r][c]).filter(Boolean), res = []; let i = 0;
    while (i < vals.length) { if (i + 1 < vals.length && vals[i] == vals[i + 1]) { res.push(vals[i] * bs); i += 2; } else { res.push(vals[i]); i++; } }
    line.forEach(([r, c], j) => { const v = res[j] || 0; if (out[r][c] != v) moved = true; out[r][c] = v; }); }
  return {out, moved}; };
const mx = V => Math.max(...V.flat());
const grid = (vals, n) => { const V = [...Array(n)].map(() => Array(n).fill(0)); vals.forEach(([r, c, v]) => { V[r][c] = v; }); return V; };
const solve = (V0, n, bs, T, maxD) => { if (mx(V0) >= T) return ''; let fr = [{V:V0, p:''}]; const seen = new Set([JSON.stringify(V0)]);
  for (let d = 1; d <= maxD; d++) { const nx = []; for (const s of fr) for (const dir of 'ULRD') { const m = sim(s.V, dir, n, bs); if (!m.moved) continue; const k = JSON.stringify(m.out); if (seen.has(k)) continue; seen.add(k); if (mx(m.out) >= T) return s.p + dir; nx.push({V:m.out, p:s.p + dir}); } fr = nx; } return null; };
// a way of up to len moves (every one moves something) that never has a T tile
const walk = (V, n, bs, T, len, p = '') => { if (p.length == len) return p; let best = p; for (const dir of 'ULRD') { const m = sim(V, dir, n, bs); if (!m.moved || mx(m.out) >= T) continue; const r = walk(m.out, n, bs, T, len, p + dir); if (r.length == len) return r; if (r.length > best.length) best = r; } return best; };
const KEY = {U:'ArrowUp', D:'ArrowDown', L:'ArrowLeft', R:'ArrowRight'};
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2]; const W = ms => p.waitForTimeout(ms);
 const box = pg => pg.evaluate(() => { const a = document.querySelector('[data-gp=area]').parentElement.getBoundingClientRect(); return {x:a.x, y:a.y, width:a.width, height:a.height}; });
 const T = async () => JSON.stringify((await G('return g.tiles')).map(t => [t[0],t[1],t[2]]).sort());
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.P.tickets, a.P.earned, (a.P.high||{})["2048"]]); })()');
 const reopen = async (pg) => { await pg.evaluate(app+`.open('2048')`); await pg.waitForTimeout(1500); for (let i=0;i<4;i++){ const has = await pg.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await pg.waitForTimeout(300); } await pg.waitForTimeout(900); };
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); });
 const medOf = pg => pg.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, B = s => { const x = c.querySelector('[data-gp="' + s + '"]'); return x ? {t:x.textContent, can:x.dataset.can, on:x.dataset.on, live:x.dataset.live || '', ring:x.dataset.ring || '', fit:x.getBoundingClientRect().right <= k.getBoundingClientRect().right - 8} : null; };
   const r2 = c.querySelector('[data-gp="md-pts2"]'); return {sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, a:B('md-theme'), b:B('md-theme2'), row2:r2 ? r2.textContent : null, art:r2 ? r2.querySelectorAll('svg path').length : 0, emoji:/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(c.textContent)}; });
 const lookOf = pg => pg.evaluate(() => { const g = window.Arcade._dbg.g2048(), a = document.querySelector('[data-gp=area]'), d = s => getComputedStyle(document.querySelector('[data-gp="' + s + '"]')).display; let th; try { th = JSON.parse(localStorage.getItem('wl-2048-cfg')).th; } catch (e) { th = 'bad'; } return {look:g.look, th:g.th, saved:th, bg:getComputedStyle(a).backgroundColor, leaf:d('md-leaf'), leaf2:d('md-leaf2'), moon:d('md-moon'), dl:a.dataset.look, paths:document.querySelectorAll('[data-gp="md-leaf"] svg path, [data-gp="md-leaf2"] svg path').length}; });
 const done = () => p.evaluate(() => { const c = document.querySelector('[data-gp="pz-done"]'); return c ? {s:+c.dataset.s, won:+c.dataset.won, t:c.textContent, btn:[...c.querySelectorAll('button')].map(x => x.dataset.gp).join(','), fit:[...c.querySelectorAll('button')].every(x => x.getBoundingClientRect().right <= c.getBoundingClientRect().right && x.getBoundingClientRect().left >= c.getBoundingClientRect().left), rows:new Set([...c.querySelectorAll('button')].map(x => Math.round(x.getBoundingClientRect().top))).size} : null; });
 const bk = pg => pg.evaluate(() => { const x = document.querySelector('[data-pzb]'); if (!x) return null; const row = x.parentElement; return {t:x.textContent, on:x.dataset.pzb, shown:getComputedStyle(x).display != 'none', op:x.style.opacity, fit:row.scrollWidth <= row.clientWidth + 1, svg:x.querySelectorAll('svg path').length}; });
 const st = () => G('return {puz:g.puz, left:g.pzLeft, used:g.pzUsed, h:g.pzHist, over:g.over, won:g.pzWon, bk:g.pzBk, min:g.pzMin, T:g.pzT}');
 await seenWN(p);
 // 9 medal points: Tall Pines silver (512), Seed Sprint gold, Daily Garden silver, Sundown Dash silver, no streak
 const OLD = {'4x2':{t:512, g:0, sp:54, sn:2, db:400, dt:40, dd:'2026-12-20', dn:3, dc:2, tb:220, tn:1}, '5x3':{t:27}};
 await p.evaluate(o => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast', th:1})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); }, OLD);
 const sh0 = await shell();
 await p.evaluate(app+`.open('2048')`); await W(1500);
 let lk = await lookOf(p);
 ok('an old record and old settings load unchanged: 9 points, the Moonlit bed is still on, no leaves', (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == JSON.stringify(OLD) && (await G('return g.pts')) == 9 && lk.look == 1 && lk.th === 1 && lk.saved === 1 && lk.bg == 'rgb(140, 147, 166)' && lk.leaf == 'none' && lk.leaf2 == 'none' && lk.moon != 'none', lk);
 await G('g.help(3)'); await W(250); let m = await medOf(p);
 ok('the Medals page has a second row: the Autumn bed is locked below 10 points, the page fits', m && m.b && m.b.can == '0' && m.b.t == 'Autumn bed: 10 medal points' && !m.b.live && m.b.fit && m.a.t == 'Moonlit bed: on' && m.a.fit && m.sh <= m.ch + 1 && m.sw <= m.cw + 1 && /autumn look/.test(m.row2) && m.art >= 3 && !m.emoji, m);
 await p.click('[data-gp="md-theme2"]'); await W(200); lk = await lookOf(p); ok('a locked look does nothing', lk.th === 1 && lk.look == 1 && lk.saved === 1, lk);
 await p.keyboard.press('Escape'); await W(150);
 // ---- Take back in a puzzle ----
 const P1 = await G('return g.pzGen(1,4,2)'); const V0 = grid(P1.vals, 4), way = solve(V0, 4, 2, P1.T, 9), start = JSON.stringify(P1.vals.slice().sort());
 const own = await T();
 await p.keyboard.press('z'); await W(150); ok('Z on your own board without the Undo upgrade still does nothing', (await T()) == own);
 await G('g.help(4)'); await W(250); let pt = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild; return {t:c.textContent, sh:k.scrollHeight, ch:k.clientHeight}; });
 ok('the Puzzles page says how to take a move back and still fits', /Take back\.\s*Z or the Take back button at the top gives you your last move again/.test(pt.t) && !/no undo/.test(pt.t) && pt.sh <= pt.ch + 1, pt);
 await p.click('[data-pz="1"]'); await W(400);
 let s = await st(), k = await bk(p);
 ok('puzzle 1 starts with a Take back button that is faint (nothing to take back yet)', s.puz && s.h == 0 && k && k.shown && k.t == 'Take back (Z)' && k.on == '0' && k.op == '0.5' && k.fit && k.svg >= 2 && (await T()) == start, {s, k});
 await p.keyboard.press('z'); await W(150); s = await st(); ok('Z before the first move does nothing', s.left == P1.min + 2 && s.used == 0 && s.bk == 0 && (await T()) == start, s);
 const lose = walk(V0, 4, 2, P1.T, P1.min + 2); ok('the test has a way that never makes the tile', lose.length >= 1, lose);
 await p.keyboard.press(KEY[lose[0]]); await W(250); s = await st(); k = await bk(p); const after1 = await T();
 ok('one move: a move is used and the button is lit', s.left == P1.min + 1 && s.used == 1 && s.h == 1 && k.on == '1' && k.op == '1' && after1 != start, {s, k});
 await p.keyboard.press('z'); await W(200); s = await st();
 ok('Z takes it back: the start board, all moves left, none used', (await T()) == start && s.left == P1.min + 2 && s.used == 0 && s.h == 0 && s.bk == 1 && !s.over, s);
 await p.keyboard.press(KEY[lose[0]]); await W(250); await p.click('[data-pzb]'); await W(200); s = await st();
 ok('the button does the same', (await T()) == start && s.left == P1.min + 2 && s.used == 0 && s.bk == 2, s);
 await p.keyboard.press(KEY[lose[0]]); await W(30); await p.keyboard.press('Z'); await W(250); s = await st();
 ok('a capital Z in the middle of a slide takes the move back too', (await T()) == start && s.left == P1.min + 2 && s.h == 0 && s.bk == 3, s);
 // lose the try, then take back from the end card
 let before = start, n = 0; for (const d of lose) { const d0 = await done(); if (d0) break; before = await T(); await p.keyboard.press(KEY[d]); await W(220); n++; } await W(300);
 let dn = await done(); s = await st();
 ok('a try that cannot work ends with a card that has Take back first, on one line', dn && dn.won == 0 && dn.btn == 'pz-undo,pz-again,pz-back' && dn.fit && dn.rows == 1 && s.over, {dn, s, n});
 if (shot) await p.screenshot({path:shot, clip:await box(p)});
 const leftEnd = s.left;
 await W(750); await p.click('[data-gp="pz-undo"]'); await W(250); s = await st();
 ok('Take back on the card: the card goes, the board of before the last move is back with its move', !(await done()) && !s.over && (await T()) == before && s.left == leftEnd + 1 && s.used == n - 1 && s.h == n - 1, {s, n, leftEnd});
 await p.keyboard.press(KEY[lose[n - 1]]); await W(500); dn = await done(); ok('the same move loses again', dn && dn.won == 0, dn);
 await p.keyboard.press('z'); await W(250); s = await st(); ok('Z over the lost card takes the move back as well', !(await done()) && !s.over && (await T()) == before && s.h == n - 1, s);
 for (let i = 0; i < n + 2; i++) { await p.keyboard.press('z'); await W(120); } s = await st();
 ok('Z again and again goes back to the start and then does nothing', (await T()) == start && s.left == P1.min + 2 && s.used == 0 && s.h == 0, s);
 const recMid = await p.evaluate(() => localStorage.getItem('wl-2048-rec')); ok('nothing was written by losing or taking back', recMid == JSON.stringify(OLD));
 for (const d of way) { await p.keyboard.press(KEY[d]); await W(220); } await W(400); dn = await done();
 ok('after all that the fewest moves still give three stars, and the won card has no Take back', dn && dn.won == 1 && dn.s == 3 && dn.btn == 'pz-next,pz-again,pz-back' && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-2048-rec')))['4x2'].pz[0] == 3, dn);
 k = await bk(p); const wonT = await T(); await p.keyboard.press('z'); await W(200); s = await st();
 ok('a solved puzzle is done: Z and the faint button take nothing back', k.on == '0' && s.over && s.won && !!(await done()) && (await T()) == wonT, {k, s});
 await W(600); await p.click('[data-gp="pz-back"]'); await W(300); k = await bk(p);
 ok('back on your own board: the same tiles, no Take back button without the Undo upgrade, nothing paid', !(await G('return g.puz')) && (await T()) == own && k && !k.shown && (await shell()) == sh0, {k});
 // ---- the Autumn bed ----
 await G('g.set([[0,0,512],[0,1,512],[3,3,2]])'); await W(150); await p.keyboard.press('ArrowLeft'); await W(400);
 ok('a 1024 tile brings the gold medal and 10 points', (await G('return g.pts')) == 10 && /GOLD MEDAL: TALL PINES/.test(await p.evaluate(() => (document.querySelector('[data-gp=note]') || {}).textContent || '')), await G('return [g.pts, g.medals]'));
 await W(2700); ok('a note says the Autumn bed is new', /NEW: the Autumn bed, on the Medals page/.test(await p.evaluate(() => (document.querySelector('[data-gp=note]') || {}).textContent || '')));
 await G('g.help(3)'); await W(250); m = await medOf(p);
 ok('the Medals page: the Autumn bed can be turned on, the Moonlit bed is still on', m.b.can == '1' && m.b.on == '0' && m.b.t == 'Autumn bed: off' && m.b.live == '1' && m.a.on == '1' && m.sh <= m.ch + 1, m);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:await box(p)});
 await p.click('[data-gp="md-theme2"]'); await W(300); m = await medOf(p); lk = await lookOf(p);
 ok('one press: the Autumn bed is on (a rust bed, drawn leaves on both sides), the moon is gone, kept in the settings, the page stays open', m && m.b.on == '1' && m.b.t == 'Autumn bed: on' && m.a.on == '0' && m.a.t == 'Moonlit bed: off' && lk.look == 2 && lk.saved === 2 && lk.bg == 'rgb(185, 113, 63)' && lk.leaf != 'none' && lk.leaf2 != 'none' && lk.moon == 'none' && lk.paths >= 6 && lk.dl == '2', {m, lk});
 await p.click('[data-gp="md-theme"]'); await W(300); lk = await lookOf(p); ok('the Moonlit bed takes its place (one look at a time)', lk.look == 1 && lk.saved === 1 && lk.leaf == 'none' && lk.moon != 'none' && lk.bg == 'rgb(140, 147, 166)', lk);
 await p.click('[data-gp="md-theme"]'); await W(300); lk = await lookOf(p); ok('and off again is the plain bed', lk.look == 0 && lk.saved === 0 && lk.leaf == 'none' && lk.moon == 'none' && lk.bg == 'rgb(183, 154, 110)', lk);
 let ring = ''; for (let i = 0; i < 12 && ring != 'md-theme2'; i++) { await p.keyboard.press('Tab'); await W(60); ring = await p.evaluate(() => { const x = document.querySelector('[data-gp=card] [data-ring="1"]'); return x ? (x.dataset.gp || '') : ''; }); }
 await p.keyboard.press('Enter'); await W(300); m = await medOf(p); lk = await lookOf(p);
 ok('Tab reaches the Autumn button and Enter turns it on; the ring stays on it', ring == 'md-theme2' && lk.look == 2 && m && m.b.on == '1' && m.b.ring == '1', {ring, lk, m});
 await p.keyboard.press('Escape'); await W(200);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:await box(p)});
 const lv0 = await G('return g.leaves'); await G('g.set([[0,0,1024],[2,0,4],[2,1,4],[3,3,2]])'); await W(150); await p.keyboard.press('ArrowLeft'); await W(120);
 const fx = await p.evaluate(() => { const x = document.querySelector('[data-gp="leaf-fx"]'); return x ? x.querySelectorAll('svg path').length : 0; }); await W(1200);
 ok('with the Autumn bed on a merge lets one drawn leaf drift down, and it is gone a second later', lv0 == 0 && (await G('return g.leaves')) == 1 && fx == 2 && !(await p.evaluate(() => document.querySelector('[data-gp="leaf-fx"]'))), {lv0, fx});
 await G('g.startPuz(2)'); await W(400); lk = await lookOf(p); ok('a puzzle keeps its own moss bed: no leaves there', lk.leaf == 'none' && lk.leaf2 == 'none' && lk.bg == 'rgb(169, 180, 140)' && lk.dl == '0', lk);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:await box(p)});
 { const P2 = await G('return g.pzGen(2,4,2)'), w2 = solve(grid(P2.vals, 4), 4, 2, P2.T, 9), l0 = await G('return g.leaves'); for (const d of w2.slice(0, -1)) { await p.keyboard.press(KEY[d]); await W(200); } ok('no leaf drifts in a puzzle', (await G('return g.leaves')) == l0 && (await G('return g.puz'))); }
 await p.click('[data-gp="sp-end"]'); await W(300); lk = await lookOf(p); ok('back on your own board the Autumn bed is there again', lk.look == 2 && lk.leaf != 'none' && lk.bg == 'rgb(185, 113, 63)', lk);
 // reload
 const recNow = await p.evaluate(() => localStorage.getItem('wl-2048-rec')), classic = {t:await T(), score:await G('return g.score')};
 await p.evaluate(app+'.closeAll()'); await W(3000); await p.reload(); await W(5000); await seenWN(p); await reopen(p);
 lk = await lookOf(p);
 ok('after a reload: the Autumn bed, the records, the stars and your own board', lk.look == 2 && lk.saved === 2 && lk.leaf != 'none' && lk.bg == 'rgb(185, 113, 63)' && (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == recNow && (await T()) == classic.t && Math.floor(await G('return g.score')) == Math.floor(classic.score) && (await G('return g.pzStars[0]')) == 3, lk);
 // a record file that cannot be read: no medals, so the plain bed; the setting and the file are left alone
 await p.evaluate(app+'.closeAll()'); await W(2500); await p.evaluate(() => localStorage.setItem('wl-2048-rec', '{{oops'));
 await reopen(p); lk = await lookOf(p);
 ok('an unreadable record file: the plain bed for this visit, the file and the setting are left alone', lk.look == 0 && lk.saved === 2 && lk.leaf == 'none' && (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == '{{oops', lk);
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 3));
 // ---- phone ----
 const ph = await b.newContext({...require('playwright').devices['iPhone 12']}); const q = await ph.newPage(); const perr = []; q.on('pageerror', e => perr.push(e.message));
 await ph.route(/gstatic\.com|googleapis\.com/, x => x.abort());
 await q.addInitScript(o => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast', th:2})); } localStorage.setItem('wl-wn', '2099-01-01a'); localStorage.setItem('wl-road-welcomed', '1'); }, {'4x2':{t:1024, sp:55, db:800, tb:360}, _d:{l:'2026-12-20', n:1, b:7}});
 await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await seenWN(q); await q.evaluate(app+`.open('2048')`); await q.waitForTimeout(1800);
 lk = await lookOf(q); ok('phone: 15 points and th 2 in the settings give the Autumn bed', lk.look == 2 && lk.leaf != 'none' && lk.bg == 'rgb(185, 113, 63)', lk);
 if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
 await q.evaluate(() => window.Arcade._dbg.g2048().help(3)); await q.waitForTimeout(300); m = await medOf(q);
 ok('phone: the Medals page fits with both looks', m && m.sh <= m.ch + 1 && m.sw <= m.cw + 1 && m.a.fit && m.b.fit && m.b.t == 'Autumn bed: on' && m.a.t == 'Moonlit bed: off', m);
 if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
 await q.tap('[data-gp="md-theme2"]'); await q.waitForTimeout(300); lk = await lookOf(q); ok('phone: a tap turns it off', lk.look == 0 && lk.saved === 0 && lk.leaf == 'none', lk);
 await q.tap('[data-gp="md-theme2"]'); await q.waitForTimeout(300); lk = await lookOf(q); ok('phone: and on again', lk.look == 2 && lk.saved === 2, lk);
 await q.evaluate(() => window.Arcade._dbg.g2048().help(4)); await q.waitForTimeout(300);
 pt = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild; return {t:c.textContent, sh:k.scrollHeight, ch:k.clientHeight}; });
 ok('phone: the Puzzles page names the button only (no key) and fits', /Take back\.\s*The Take back button at the top gives/.test(pt.t) && !/Z or/.test(pt.t) && pt.sh <= pt.ch + 1, pt);
 await q.tap('[data-pz="1"]'); await q.waitForTimeout(400); const Q1 = await q.evaluate(() => window.Arcade._dbg.g2048().pzGen(1,4,2)), qs = JSON.stringify(Q1.vals.slice().sort());
 const QT = () => q.evaluate(() => JSON.stringify(window.Arcade._dbg.g2048().tiles.map(t => [t[0],t[1],t[2]]).sort()));
 k = await bk(q); ok('phone: the button reads Take back (no key) and the top row fits', k && k.shown && k.t == 'Take back' && k.fit && k.on == '0', k);
 const ql = walk(grid(Q1.vals, 4), 4, 2, Q1.T, 1); await q.evaluate(d => window.Arcade._dbg.g2048().move(d), ql[0]); await q.waitForTimeout(300);
 k = await bk(q); const moved = (await QT()) != qs; await q.tap('[data-pzb]'); await q.waitForTimeout(300);
 const qst = await q.evaluate(() => { const g = window.Arcade._dbg.g2048(); return {left:g.pzLeft, used:g.pzUsed, h:g.pzHist, min:g.pzMin}; });
 ok('phone: a tap on Take back gives the move again', moved && k.on == '1' && (await QT()) == qs && qst.left == qst.min + 2 && qst.used == 0 && qst.h == 0, {k, qst});
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 ok('phone: no page errors', perr.length == 0, perr.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
