// Wilderland Arcade · COG HOLLOW · THE RIVAL FACTORY, stage E5 (cog-rival.js, 34e). Jonah's brief of Dec 14, Part E:
//   "RIVAL FACTORY: a computer-run factory goes after the same contracts; beat its delivery times."
// Over the hill stands the Crankworks, run by Hester Crank (a new, original character). Whenever you take one of Marlo's timed contracts (an
// Order or a Land Grant; not the daily ones, which run till midnight), the Crankworks goes after the same order. It delivers at a steady pace and
// is done after a set part of the contract's time. Finish before it and you WIN the race; finish after it and you lose the race (the contract
// still pays exactly as always: losing costs nothing). Every win makes Hester a little faster next time, every loss a little slower, so the race
// stays close: her pace has ten steps, from 90% of the contract's time down to 45%.
// The rival has no map and builds nothing: it is a clock beside your contract. NOTHING about contracts changed (cog-business.js is untouched):
// this file only watches G.ct. A race gives no coins (the builder did not invent a reward): it keeps a record.
// SAVED (one added field): G.rv = {w: wins, l: losses, s: wins in a row, bs: best row, lv: pace step 0-9, cur: {id, st, ms, d} while racing}.
// Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0 || !CX.panel || !CX.ctProgress) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2, STEPS = 10, SLOW = .9, STEP = .05, WHO = 'Hester Crank', WORKS = 'the Crankworks';
  const fmt = n => Math.floor(n).toLocaleString('en-US'), mmss = ms => { const s = Math.max(0, Math.ceil(ms/1000)); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); };
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0)));
  const part = lv => SLOW - STEP*int(lv, 0, STEPS - 1);   // the part of the contract's time the Crankworks needs
  const ready = G => (G.goal | 0) >= K().GOALS.length;
  const away = () => !!(CX.sub && CX.sub.inside && CX.sub.inside()) || !!(CX.box && CX.box._busy && CX.box._busy());
  // what is saved, read carefully (only numbers are trusted; anything odd counts as zero, and the rest is kept)
  const read = (G, make) => { let r = G.rv; if (!r || typeof r != 'object' || Array.isArray(r)) { if (!make) return null; r = G.rv = {}; } for (const f of ['w', 'l', 's', 'bs']) { const v = int(r[f], 0, 1e9); if (r[f] !== v) r[f] = v; } const lv = int(r.lv, 0, STEPS - 1); if (r.lv !== lv) r.lv = lv;
    if (r.cur && (typeof r.cur != 'object' || !(Number(r.cur.ms) > 0) || !(Number(r.cur.st) > 0))) r.cur = null; return r; };
  const raced = a => !!a && a.kind != 'daily' && Number(a.mins) > 0 && Number(a.start) > 0;
  let acc = 0, lastSeen = 0, live = null, btn = null;
  const race = () => { const G = K().G, r = read(G), a = G.ct && G.ct.active, c = r && r.cur; if (!c || !a || a.id != c.id || a.start != c.st) return null; const now = Date.now(), el = now - c.st, p = CX.ctProgress() || {got:0, n:a.n};
    return {k:a.k, n:a.n, you:p.got, rival:Math.min(a.n, Math.floor(a.n*Math.min(1, el/c.ms))), left:Math.max(0, c.ms - el), ms:c.ms, rivalDone:el >= c.ms, timeLeft:Math.max(0, a.until - now)}; };
  const end = (G, r, won, how) => { const k = K(); if (won) { r.w++; r.s++; r.bs = Math.max(r.bs, r.s); r.lv = Math.min(STEPS - 1, r.lv + 1); } else { r.l++; r.s = 0; r.lv = Math.max(0, r.lv - 1); } r.cur = null;
    k.say(won ? 'You beat ' + WORKS + ' to it! Races won: ' + fmt(r.w) + (r.s > 1 ? ' (' + r.s + ' in a row)' : '') + '. ' + WHO + ' will be quicker next time.' : how == 'gone' ? WORKS[0].toUpperCase() + WORKS.slice(1) + ' delivered that order and you did not: a race lost (nothing else is lost).' : WORKS[0].toUpperCase() + WORKS.slice(1) + ' delivered first this time: a race lost (your contract paid as always).', 6); k.save(); reopen(); };
  const tick = () => { const k = K(), G = k.G; if (!G || !ready(G) || away()) return; const C = G.ct, a = C && C.active, now = Date.now(); let r = read(G), c = r && r.cur;
    if (c && (!a || a.id != c.id || a.start != c.st)) {   // the contract this race was for is over
      const done = int(C && C.done, 0, 1e9) > int(c.d, 0, 1e9), t = (lastSeen > c.st ? Math.min(now, lastSeen) : now) - c.st;   /* the last moment the contract was seen running: a late look never costs the player the race */
      if (done) end(G, r, t <= c.ms, 'done'); else if (now - c.st >= c.ms && lastSeen > c.st) end(G, r, false, 'gone'); else { r.cur = null; k.save(); reopen(); } c = null; }   /* given up before she delivered, or it ran out while the game was closed: no race is recorded */
    if (raced(a) && !c) { r = read(G, true); r.cur = {id:a.id, st:a.start, ms:Math.round(a.mins*60000*part(r.lv)), d:int(C.done, 0, 1e9)}; said = 0; k.say(WORKS[0].toUpperCase() + WORKS.slice(1) + ' is after the same order: ' + WHO + ' will deliver in ' + mmss(r.cur.ms) + '. Beat her to it!', 5); k.save(); reopen(); }
    if (a && r && r.cur) { lastSeen = now; if (!said && now - r.cur.st >= r.cur.ms) { said = 1; k.say(WORKS[0].toUpperCase() + WORKS.slice(1) + ' has delivered. You can still finish your contract for its pay.', 4); reopen(); } } };
  let said = 0;
  const bz0 = CX.biz; CX.biz = dt => { if (bz0) bz0(dt); acc += dt; if (acc < .5) return; acc = 0; try { tick(); paintBtn(); if (live && live.el.isConnected) live.up(); else live = null; } catch (e) {} };
  // ---------- drawn: Hester Crank, and a rosette ----------
  const hester = (g, x, y, r) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(2, r*.075); const P = (pts, fill) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(x + a*r, y + b*r) : g.moveTo(x + a*r, y + b*r))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    P([[-.95, 1.05], [-.8, .52], [-.3, .36], [.3, .36], [.8, .52], [.95, 1.05]], '#6a7f6a'); P([[-.34, .34], [0, .78], [.34, .34], [.2, .22], [-.2, .22]], '#b5532f');   // coat and scarf
    g.beginPath(); g.ellipse(x, y - r*.12, r*.5, r*.56, 0, 0, TAU); g.fillStyle = '#e2b48c'; g.fill(); g.stroke(); g.save(); g.beginPath(); g.ellipse(x, y - r*.12, r*.5, r*.56, 0, 0, TAU); g.clip(); g.fillStyle = 'rgba(18,19,19,.14)'; g.fillRect(x + r*.2, y - r, r, r*2); g.restore();
    P([[-.5, -.2], [-.62, .16], [-.44, .3], [-.4, -.05]], '#8a4a2a'); P([[.5, -.2], [.62, .16], [.44, .3], [.4, -.05]], '#8a4a2a');   // hair at the sides
    P([[-.6, -.36], [-.52, -.78], [-.1, -.92], [.42, -.84], [.6, -.5], [.86, -.34], [.6, -.26]], '#5a6e8a'); g.beginPath(); g.moveTo(x - r*.6, y - r*.36); g.lineTo(x + r*.6, y - r*.3); g.stroke();   // flat cap
    for (const sx of [-.2, .16]) { g.beginPath(); g.arc(x + sx*r, y - r*.6, r*.15, 0, TAU); g.fillStyle = '#F9BF01'; g.fill(); g.stroke(); g.beginPath(); g.arc(x + sx*r, y - r*.6, r*.07, 0, TAU); g.fillStyle = '#cfe0e6'; g.fill(); }   // goggles on the cap
    g.fillStyle = INK; for (const sx of [-.2, .2]) { g.beginPath(); g.arc(x + sx*r, y - r*.1, r*.055, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(x - r*.32, y - r*.24); g.lineTo(x - r*.1, y - r*.2); g.moveTo(x + r*.1, y - r*.24); g.lineTo(x + r*.32, y - r*.3); g.stroke();   // eyes, one brow up
    g.beginPath(); g.moveTo(x - r*.16, y + r*.18); g.quadraticCurveTo(x + r*.04, y + r*.28, x + r*.24, y + r*.1); g.stroke(); };   // a sideways smile
  const cvs = (w, h) => { const c = document.createElement('canvas'), d = Math.max(2, window.devicePixelRatio || 1); c.width = w*d; c.height = h*d; c.style.width = w + 'px'; c.style.height = h + 'px'; c.style.flex = 'none'; const g = c.getContext('2d'); g.scale(d, d); return [c, g]; };
  const faceEl = size => { const [c, g] = cvs(size, size); g.beginPath(); g.arc(size/2, size/2, size/2 - 2, 0, TAU); g.fillStyle = '#d9c39a'; g.fill(); g.save(); g.clip(); hester(g, size/2, size*.5, size*.44); g.restore(); g.beginPath(); g.arc(size/2, size/2, size/2 - 2, 0, TAU); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); c.dataset.rivalFace = '1'; return c; };
  const bar = (el, label, col, tag) => { const row = el('div', {margin:'5px 0'}), top = el('div', {display:'flex', font:'800 13px ' + FONT}), txt = el('span', {flex:'1'}, label), num = el('span', null, ''), out = el('div', {height:'14px', border:'2px solid ' + INK, borderRadius:'8px', background:'#fff', overflow:'hidden'}), fill = el('div', {height:'100%', width:'0%', background:col}); top.append(txt, num); out.append(fill); row.append(top, out); row.dataset.rivalBar = tag; return {row, set:(v, n) => { num.textContent = fmt(v) + ' of ' + fmt(n); fill.style.width = Math.round(100*Math.min(1, n ? v/n : 0)) + '%'; }}; };
  // ---------- the card ----------
  const open = () => CX.panel('The Rival Factory', 'rival', (c, el) => { const k = K(), G = k.G, r = read(G) || {w:0, l:0, s:0, bs:0, lv:0}, R = race(), ups = [];
    const head = el('div', {display:'flex', gap:'10px', alignItems:'center', marginBottom:'6px'}), t = el('div', {flex:'1', fontSize:'13px'}); t.append(el('b', {display:'block', fontSize:'15px'}, WHO), el('span', null, 'She runs ' + WORKS + ', over the hill, and she goes after every timed contract you take from Marlo.')); head.append(faceEl(84), t); c.append(head);
    const rec = el('div', {font:'900 14px ' + FONT, margin:'4px 0'}, 'Races won: ' + fmt(r.w) + '  ·  lost: ' + fmt(r.l) + '  ·  in a row: ' + fmt(r.s) + ' (best ' + fmt(r.bs) + ')'); rec.dataset.rivalRecord = r.w + ':' + r.l + ':' + r.s + ':' + r.bs; c.append(rec);
    const pace = el('div', {fontSize:'13px', marginBottom:'6px'}, 'Her pace now: step ' + (r.lv + 1) + ' of ' + STEPS + '. She delivers in ' + Math.round(part(r.lv)*100) + '% of a contract’s time (a 6 minute order in ' + mmss(360000*part(r.lv)) + '). Each race you win makes her one step quicker, each one you lose one step slower.'); pace.dataset.rivalPace = r.lv + 1; c.append(pace);
    if (R) { const box = el('div', {border:'2px solid ' + INK, borderRadius:'12px', padding:'8px 10px', background:'#f6f2e2'}); box.dataset.rivalRace = '1'; const line = el('div', {font:'900 14px ' + FONT, display:'flex', alignItems:'center', gap:'6px'}); if (CX.icon) line.append(CX.icon(R.k, 22)); const lt = el('span', {flex:'1'}, ''); line.append(lt); box.append(line);
      const you = bar(el, 'You', '#00B451', 'you'), riv = bar(el, 'The Crankworks', '#b5532f', 'rival'); box.append(you.row, riv.row); c.append(box);
      ups.push(() => { const q = race(); if (!q) return; you.set(q.you, q.n); riv.set(q.rival, q.n); const s = 'THE RACE: ' + k.IT[q.k].n + ' × ' + fmt(q.n) + '  ·  ' + (q.rivalDone ? 'she has delivered' : 'she delivers in ' + mmss(q.left)); if (lt.textContent != s) lt.textContent = s; }); }
    else { const d = el('div', {fontSize:'13px'}, 'No race is on. Take an Order (or a Land Grant) on Marlo’s board and ' + WORKS + ' goes after it too. Daily orders are not raced: they run till midnight.'); d.dataset.rivalIdle = '1'; c.append(d); if (CX.openContracts) { const b = CX.btn('Open Contracts', () => CX.openContracts(), {background:'#F9BF01'}); b.dataset.rivalContracts = '1'; c.append(b); } }
    c.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'8px'}, 'Winning: finish your contract before she delivers. Losing a race costs nothing, and your contract pays exactly as always. A race is only for the record: it gives no coins.'));
    ups.forEach(f => f()); live = {el:rec, up:() => ups.forEach(f => f())}; });
  const reopen = () => { try { if (document.querySelector('[data-card=rival]')) open(); } catch (e) {} };
  // ---------- the button (it shows the race while one is on) ----------
  const paintBtn = () => { if (!btn || btn.dataset.pzHid) return; const G = K().G, show = !!G && ready(G) && !away(); const d = show ? '' : 'none'; let ch = btn.style.display != d; btn.style.display = d; if (show) { const q = race(), s = q ? 'Rival ' + fmt(q.rival) + ' · You ' + fmt(q.you) + ' of ' + fmt(q.n) : 'Rival'; if (btn.textContent != s) { ch = ch || (btn.textContent.length != s.length); btn.textContent = s; } btn.style.background = q ? (q.rivalDone ? '#e08a5a' : '#F9BF01') : '#b9c4d6'; } if (ch) K().layout(); };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#b9c4d6', color:INK, cursor:'pointer'}, 'Rival'); btn.dataset.b = 'rival'; btn.title = 'The Rival Factory: the Crankworks goes after your contracts'; btn.onclick = () => { open(); btn.blur(); }; box.append(btn); paintBtn(); k.layout(); };
  CX.rival = {STEPS, part, WHO, state:() => { const G = K().G, r = read(G); return {w:r ? r.w : 0, l:r ? r.l : 0, s:r ? r.s : 0, bs:r ? r.bs : 0, lv:r ? r.lv : 0, race:race()}; }, open, faceEl, _tick:tick};
})();
