// Wilderland Arcade · COG HOLLOW · THE WEEKLY MAP, stage E6 (cog-weekly.js, 34f). Jonah's brief of Dec 14, Part E:
//   "WEEKLY MAP: the same map for everyone each week, with its own leaderboard."
// A "Weekly" button (at Home, once the starter goals are done) opens this week's map: a yard (16 x 11) whose ore patches, crates and target are
// made from the NUMBER OF THE WEEK, so everyone gets exactly the same one. A new map every Monday (00:00 UTC). Free parts without limit, four
// minutes on the clock: your score is how many of the week's thing reach the dock in that time. Your best of the week is kept and posted to that
// week's own leaderboard ("cogwk<week>": a board of its own, so every week starts empty).
// FAIR FOR EVERYONE: in the weekly map research, projects and other speed bonuses do NOT count (every machine and belt runs at its plain speed).
// HOW: it is run by cog-puzzle.js (CX.puzzle.add): the same swap as a Rush, so nothing of Home is touched or saved differently.
// FIRESTORE RULES: NO CHANGE. The published rule for boards/{game}@{season}/scores already lets a signed-in player keep one best score on any
// board (new boards get the default cap), exactly as the 'cog' board did in 31o. See specs/firestore-rules-for-weekly-map.txt.
// SAVED (one added field): G.wk = {w: week number, s: best score that week, p: the score already posted}.
// Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(), PU = CX.puzzle; if (!k0 || !PU || !PU.add || !CX.panel) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2, ALL = 999, R = {x:12, y:1, w:16, h:11}, T_RUN = 240, CAP = 5000;
  const WEEK0 = Date.UTC(2026, 0, 5), WK = 7*86400000;   // a Monday, 00:00 UTC
  let fake = null; const week = () => (fake != null ? fake : Math.floor((Date.now() - WEEK0)/WK));
  const GOALS = [
    {item:'iron_plate', many:'iron plates', ores:['iron_ore'], parts:['belt', 'gath', 'smelt']},
    {item:'copper_plate', many:'copper plates', ores:['copper_ore'], parts:['belt', 'gath', 'smelt']},
    {item:'gear', many:'gears', ores:['iron_ore'], parts:['belt', 'gath', 'smelt', 'press']},
    {item:'wire', many:'wire', ores:['copper_ore'], parts:['belt', 'gath', 'smelt', 'wire']},
    {item:'clock', many:'clockwork', ores:['iron_ore', 'copper_ore'], parts:['belt', 'gath', 'smelt', 'press', 'wire', 'asm']}];
  // ---------- the map of a week: the same for everyone ----------
  const rng = seed => { let a = (seed*2654435761 + 97) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
  const near = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by) <= 1;
  // can every patch reach the dock over free tiles? (belts are free, so that is all a map needs to be playable)
  const ok = M => { const D = K().DOCK, free = (x, y) => x >= R.x && y >= R.y && x < R.x + R.w && y < R.y + R.h && !M.block.some(q => q[0] == x && q[1] == y) && !M.nodes.some(q => q[0] == x && q[1] == y) && !(x == D[0] && y == D[1]);
    const seen = new Set(), todo = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(D[0] + dx, D[1] + dy)) { todo.push([D[0] + dx, D[1] + dy]); seen.add((D[0] + dx) + ',' + (D[1] + dy)); }
    while (todo.length) { const [x, y] = todo.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, key = nx + ',' + ny; if (!seen.has(key) && free(nx, ny)) { seen.add(key); todo.push([nx, ny]); } } }
    return M.nodes.every(n => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((n[0] + dx) + ',' + (n[1] + dy)))); };
  const memo = {};
  const gen = w => { if (memo[w]) return memo[w]; const D = K().DOCK, rnd = rng(w), ri = n => Math.floor(rnd()*n), Gl = GOALS[ri(GOALS.length)], nodes = [], spot = () => [R.x + ri(R.w), R.y + ri(R.h)];
    const per = Gl.ores.length > 1 ? 2 + ri(2) : 3 + ri(3); for (const ore of Gl.ores) for (let i = 0, g = 0; i < per && g < 400; g++) { const [x, y] = spot(); if (Math.abs(x - D[0]) <= 2 && Math.abs(y - D[1]) <= 2) continue; if (nodes.some(n => Math.abs(n[0] - x) <= 1 && Math.abs(n[1] - y) <= 1)) continue; nodes.push([x, y, ore]); i++; }
    let M = null; for (let tries = 0; tries < 20 && !M; tries++) { const block = [], want = 6 + ri(5); for (let g = 0; block.length < want && g < 400; g++) { const [x, y] = spot(); if (near(x, y, D[0], D[1]) || nodes.some(n => near(x, y, n[0], n[1])) || block.some(q => q[0] == x && q[1] == y)) continue; block.push([x, y]); } const cand = {w, item:Gl.item, many:Gl.many, parts:Gl.parts, nodes, block}; if (ok(cand)) M = cand; }
    if (!M) M = {w, item:Gl.item, many:Gl.many, parts:Gl.parts, nodes, block:[]}; return (memo[w] = M); };
  // ---------- the score ----------
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); }, fmt = n => Math.floor(n).toLocaleString('en-US');
  const int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(Number(v) || 0)));
  const rec = G => { const t = G && G.wk; return t && typeof t == 'object' && !Array.isArray(t) ? t : null; };
  const best = w => { const t = rec(K().G); return t && Number(t.w) === (w == null ? week() : w) ? int(t.s, 1e9) : 0; };
  const user = () => { try { const api = K().api; return (api && api.user && api.user()) || ''; } catch (e) { return ''; } };
  const board = w => 'cogwk' + w;
  const post = () => { try { const G = K().G, t = rec(G), C = window.WLCloud, u = user(); if (!t || !C || !C.postScore || !u) return false; const s = int(t.s, 1e9), w = t.w; if (!(s > int(t.p, 1e9))) return false; C.postScore(board(w), {u, s}, CAP).then(() => { const t2 = rec(K().G); if (t2 && t2.w === w && s > int(t2.p, 1e9)) { t2.p = s; K().save(); } }).catch(() => {}); return true; } catch (e) { return false; } };
  const untilNext = () => { const ms = WEEK0 + (week() + 1)*WK - Date.now(), d = Math.floor(ms/86400000), h = Math.floor(ms % 86400000/3600000); return fake != null || ms <= 0 ? 'on Monday' : d > 0 ? 'in ' + d + (d == 1 ? ' day' : ' days') + (h ? ' and ' + h + (h == 1 ? ' hour' : ' hours') : '') : h > 0 ? 'in ' + h + (h == 1 ? ' hour' : ' hours') : 'in under an hour'; };
  // ---------- drawn: a calendar leaf with a gear on it ----------
  const leaf = (g, x, y, s) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, s*.07); const rr = (a, b, w, h, r, fill) => { g.beginPath(); g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + h, r); g.arcTo(a + w, b + h, a, b + h, r); g.arcTo(a, b + h, a, b, r); g.arcTo(a, b, a + w, b, r); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    rr(x - s*.42, y - s*.36, s*.84, s*.8, s*.1, '#f4efe0'); g.save(); g.beginPath(); g.rect(x - s*.42, y - s*.36, s*.84, s*.8); g.clip(); g.fillStyle = 'rgba(18,19,19,.12)'; g.fillRect(x + s*.14, y - s*.4, s*.4, s); g.restore(); rr(x - s*.42, y - s*.36, s*.84, s*.24, s*.1, '#b5532f');
    for (const dx of [-.2, .2]) { g.beginPath(); g.moveTo(x + dx*s, y - s*.46); g.lineTo(x + dx*s, y - s*.26); g.stroke(); }
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = i*TAU/16 + .2, r2 = i % 4 < 2 ? s*.2 : s*.14; g.lineTo(x + Math.cos(a)*r2, y + s*.16 + Math.sin(a)*r2); } g.closePath(); g.fillStyle = '#F9BF01'; g.fill(); g.stroke(); g.beginPath(); g.arc(x, y + s*.16, s*.05, 0, TAU); g.fillStyle = INK; g.fill(); };
  const leafEl = size => { const c = document.createElement('canvas'), d = Math.max(2, window.devicePixelRatio || 1); c.width = c.height = size*d; c.style.width = c.style.height = size + 'px'; c.style.flex = 'none'; c.style.verticalAlign = 'middle'; const g = c.getContext('2d'); g.scale(d, d); leaf(g, size/2, size/2, size); c.dataset.wkLeaf = '1'; return c; };
  // ---------- the run, as cog-puzzle.js runs it ----------
  const cur = () => { const PZ = PU._pz(); return PZ && PZ.B.weekly ? PZ : null; };
  const on = () => !!cur() && !(CX.box && CX.box._busy && CX.box._busy());
  const xOf = PZ => { const x = PZ.x = PZ.x || {}; if (x.T == null) { x.T = 0; x.n = 0; x.w = B.M.w; } return x; };
  const B = {id:'weekly', weekly:1, word:'yard', n:'The Weekly Map', title:'Weekly Map', say:'', R, nodes:[], block:[], parts:{}, goal:{}, stars:[0, 0], M:null,
    leaveSay:'What you have built here is cleared when you leave, and this try is not scored. Your best of the week is kept.',
    line:PZ => 'WEEKLY MAP: get as many ' + B.M.many + ' to the dock as you can in ' + mmss(T_RUN) + '. Research and bonuses do not count here.',
    status:PZ => { const x = xOf(PZ); return 'Sent: ' + fmt(x.n) + ' ' + B.M.many + '  ·  Time left ' + mmss(T_RUN - x.T) + '  ·  Best this week: ' + fmt(best(x.w)); },
    dockSay:PZ => 'The weekly map’s dock. It has ' + fmt(xOf(PZ).n) + ' ' + B.M.many + ' so far.',
    onDock:(q, PZ) => { if (q == B.M.item) xOf(PZ).n++; },
    tick:(PZ, dt) => { const x = xOf(PZ); x.T += dt; if (x.T >= T_RUN) finish(PZ); }};
  PU.add(B);
  const load = () => { const M = gen(week()); B.M = M; B.nodes = M.nodes; B.block = M.block; B.parts = Object.fromEntries(M.parts.map(t => [t, ALL])); B.title = 'Weekly Map ' + M.w; B.say = 'Get as many ' + M.many + ' to the dock as you can in ' + mmss(T_RUN) + '. The clock is running.'; return M; };
  const start = () => { if (!cur()) { const why = PU.canStart(); if (why) return why.replace('Puzzle Benches are', 'The Weekly Map is'); } load(); return PU.start('weekly'); };
  const finish = PZ => { const k = K(), G = k.G, el = k.el, x = xOf(PZ), s = int(x.n, 1e9), was = best(x.w); PZ.won = 1; let t = rec(G); if (!t || Number(t.w) !== x.w) t = G.wk = {w:x.w, s:0, p:0}; if (s > int(t.s, 1e9)) t.s = s; k.save(); const sent = post();
    const ov = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.86)', zIndex:'6', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#EDE9D8', font:'900 24px ' + FONT, textAlign:'center', padding:'12px', boxSizing:'border-box'}); ov.dataset.wkResult = s;
    ov.append(leafEl(96), el('div', {marginTop:'10px'}, 'TIME! ' + fmt(s) + ' ' + B.M.many.toUpperCase()), el('div', {font:'700 15px ' + FONT, marginTop:'6px', maxWidth:'460px'}, (s > was ? (was ? 'A new best for this week (it was ' + fmt(was) + ').' : 'That is your score for this week.') : 'Your best this week stays ' + fmt(was) + '.') + ' ' + (user() ? (sent ? 'It is on its way to this week’s board.' : 'Your best is on this week’s board.') : 'Sign in to the arcade to put it on this week’s board.')));
    const row = el('div', {marginTop:'14px', display:'flex', flexWrap:'wrap', gap:'8px', justifyContent:'center'}), mk = (txt, tag, bg, fn) => { const b = el('button', {font:'900 16px ' + FONT, padding:'10px 20px', borderRadius:'999px', border:'2px solid ' + INK, background:bg, color:INK, cursor:'pointer'}, txt); b.dataset[tag] = '1'; b.onclick = fn; row.append(b); };
    mk('Try again', 'wkAgain', '#F9BF01', () => PU.start('weekly')); mk('The board', 'wkBoard', '#fff', () => openList()); mk('Back to Home', 'wkHome', '#fff', () => PU.leave()); ov.append(row); k.ov.append(ov); PU._res(ov); if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} };
  // fair for everyone: plain speeds in the weekly map (this file loads last, so these wrap every bonus)
  const sp0 = CX.spd; CX.spd = b => (on() ? 1 : sp0 ? sp0(b) : 1);
  const bs0 = CX.beltSp; CX.beltSp = b => (on() ? 1 : bs0 ? bs0(b) : 1);
  const dg0 = CX.dig; if (dg0) CX.dig = b => (on() ? 1 : dg0(b));
  // ---------- the card and the button ----------
  const openList = () => CX.panel('The Weekly Map', 'weekly', (c, el) => { const k = K(), M = gen(week()), at = !!cur(), b = best(M.w);
    const head = el('div', {display:'flex', gap:'10px', alignItems:'center', marginBottom:'6px'}), t = el('div', {flex:'1', fontSize:'13px'}); t.append(el('b', {display:'block', fontSize:'15px'}, 'Week ' + M.w + ': ' + k.IT[M.item].n), el('span', null, 'The same map for everyone this week. A new one ' + untilNext() + '.')); head.append(leafEl(56), t); c.append(head); c.dataset && (c.dataset.wkWeek = M.w);
    const d = el('div', {fontSize:'13px', margin:'4px 0'}, 'Get as many ' + M.many + ' to the dock as you can in ' + mmss(T_RUN) + '. ' + M.nodes.length + ' ore patches, ' + M.block.length + ' crates in the way. Parts: ' + M.parts.map(q => k.BD[q].n).join(', ') + ', free and as many as you like. Research and bonuses do not count here, so it is the same for everyone. Nothing at Home changes, and Home keeps earning.'); d.dataset.wkInfo = M.item; c.append(d);
    const bl = el('div', {font:'900 14px ' + FONT, margin:'4px 0'}, 'Your best this week: ' + (b ? fmt(b) : 'no try yet')); bl.dataset.wkBest = b; c.append(bl);
    if (!at) { const sb = CX.btn(b ? 'Play again' : 'Start', () => { const why = start(); if (why) k.say(why, 3.5); }, {background:'#F9BF01'}); sb.dataset.wkStart = '1'; c.append(sb); }
    c.append(el('div', {font:'900 14px ' + FONT, marginTop:'8px'}, 'This week’s board')); const lb = el('div', {fontSize:'13px'}, 'Loading...'); lb.dataset.wkBoard = '1'; c.append(lb); post();
    try { const C = window.WLCloud; if (C && C.top) C.top(board(M.w), 10).then(rows => { lb.textContent = ''; if (!rows || !rows.length) lb.textContent = 'No scores yet this week: be the first!'; (rows || []).forEach((r, i) => lb.append(el('div', {padding:'3px 0'}, (i + 1) + '. ' + String(r.u || '').slice(0, 16) + ': ' + fmt(r.s)))); }).catch(() => { lb.textContent = 'Sign in to the arcade to see and join the board.'; }); else lb.textContent = 'Sign in to the arcade to see and join the board.'; } catch (e) { lb.textContent = 'The board is not available right now.'; } });
  let btn = null; const paint = () => { if (!btn || btn.dataset.pzHid) return; btn.style.display = !PU.at() && PU.canStart() == '' ? '' : 'none'; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#e8c9c0', color:INK, cursor:'pointer'}, 'Weekly'); btn.dataset.b = 'weekly'; btn.title = 'The Weekly Map: the same map for everyone, a new one every Monday'; btn.onclick = () => { openList(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.weekly = {GOALS, R, T:T_RUN, CAP, week, gen, ok, best, board, start, openList, leafEl, at:() => !!cur(), state:() => { const PZ = cur(); if (!PZ) return null; const x = xOf(PZ); return {w:x.w, T:x.T, n:x.n, won:PZ.won}; }, _t:s => { const PZ = cur(); if (PZ) xOf(PZ).T = s; }, _week:n => { fake = n; }};
})();
