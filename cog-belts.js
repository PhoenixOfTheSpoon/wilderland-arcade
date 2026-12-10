// Wilderland Arcade · COG HOLLOW belts and the Move tools (cog-belts.js, 31h, Stage 1 of Jonah's Dec 10 brief).
// SMOOTH BELTS (Jonah 13:28: "make it smoothly roll over"): every item remembers the side it came in from (it.f, set in accept), so on a turn it glides
//   along the bend from that side to the way out, and a belt fed only from the side is drawn as a curve. Merging and splitting glide the same way.
// THE MOVE TOOLS (group "Move", Q / E):
//   Splitter (7)        in from behind, out to its left and right in turn (if one side is full the other gets it)
//   Merger (8)          in from behind, left and right, taking turns fairly; out the front
//   Filter Splitter (9) the items you pick go LEFT, everything else goes STRAIGHT. A picked item never goes straight and an unpicked one never goes left.
//   Sorter (0)          three sides (left, straight, right), each set to one item; anything not set goes to a side you left empty, and if every side is set
//                       the Sorter does not take it in at all (it waits on the belt and the Sorter says why). So nothing unwanted ever comes out of a set side.
//   Picker Arm (A)      lifts things from what is BEHIND it (a machine's finished products, a gatherer, a belt, a Move tile) and puts them IN FRONT
//                       (a belt, a machine, a Move tile). "Only take" up to 3 items: it never lifts anything else.
// All of them are set on their card (tap them, or Look): item icons to pick, no typing.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K, Gx = () => CX.K.G;
  const LOG = new Set(['split', 'merge', 'filt', 'sort']), SP = 2.2;   // Move tiles run at Express speed, so they never slow a line down
  const NEW = {split:{n:'Splitter', cost:20, key:'7', grp:'move', d:'In from behind, out to the left and the right in turn.'},
    merge:{n:'Merger', cost:20, key:'8', grp:'move', d:'In from behind, the left and the right, taking turns; out the front.'},
    filt:{n:'Filter Splitter', cost:40, key:'9', grp:'move', d:'The items you pick go left; everything else goes straight on.'},
    sort:{n:'Sorter', cost:60, key:'0', grp:'move', d:'Left, straight and right each take one item you pick.'},
    arm:{n:'Picker Arm', cost:30, key:'a', grp:'move', d:'Lifts things from behind it and puts them in front. Set "Only take" so it never lifts anything you do not want.'}};
  const init = () => { const k = K(); if (!k || k.BD.split) return; Object.assign(k.BD, NEW); const at = k.TOOLS.indexOf('del'); k.TOOLS.splice(at, 0, 'split', 'merge', 'filt', 'sort', 'arm'); };
  const L_ = d => (d + 3) % 4, R_ = d => (d + 1) % 4, B_ = d => (d + 2) % 4;
  const nb = (b, s) => { const k = K(), [dx, dy] = k.DIRS[s]; return Gx().b[k.key(b.x + dx, b.y + dy)]; };
  const sideOf = (b, o) => o ? K().DIRS.findIndex(([dx, dy]) => o.x == b.x + dx && o.y == b.y + dy) : -1;
  const into = (n, b) => { const [dx, dy] = K().DIRS[n.d]; return n.x + dx == b.x && n.y + dy == b.y; };
  const ins = b => b.t == 'merge' ? [B_(b.d), L_(b.d), R_(b.d)] : [B_(b.d)];
  const outs = b => b.t == 'split' ? [L_(b.d), R_(b.d)] : b.t == 'merge' ? [b.d] : b.t == 'filt' ? [L_(b.d), b.d] : b.t == 'sort' ? [L_(b.d), b.d, R_(b.d)] : b.t == 'arm' ? [b.d] : [];
  CX.isLog = n => LOG.has(n.t);
  const pick = b => b.f || (b.f = []);
  const slots = b => b.s || (b.s = [null, null, null]);   // sorter: [left, straight, right]
  const now = () => K().now();
  // would n take an item from b right now? (no side effects; for the Splitter's choice)
  const free = (n, b) => { if (!n) return false; if (n.t == 'belt') return !into(n, b) && !n.items.some(it => it.p < .5); if (LOG.has(n.t)) return ins(n).includes(sideOf(n, b)) && !(n.q || []).some(it => it.p < .5); if (n.t == 'arm') return false; return true; };
  // where an item with key k goes in a Filter Splitter / Sorter (a side), or -1 if it may not come in
  const route = (b, k) => { if (b.t == 'filt') return pick(b).includes(k) ? L_(b.d) : b.d;
    if (b.t == 'sort') { const s = slots(b), sd = [L_(b.d), b.d, R_(b.d)], i = s.indexOf(k); if (i >= 0) return sd[i]; for (const j of [1, 0, 2]) if (!s[j]) return sd[j]; return -1; }
    if (b.t == 'merge') return b.d; return null; };
  CX.accept = (b, k, from) => { if (b.t == 'arm') return false; if (!LOG.has(b.t)) return null; const f = sideOf(b, from); if (!ins(b).includes(f)) return false; b.q = b.q || [];
    if (b.q.some(it => it.p < .5)) { if (b.t == 'merge') { b.w = b.w || {}; b.w[f] = now(); } return false; }
    if (b.t == 'merge') { b.w = b.w || {}; const t = now(); if (f == b.lastIn && Object.entries(b.w).some(([s, tm]) => +s != f && t - tm < .35)) { b.w[f] = t; return false; } b.lastIn = f; delete b.w[f]; b.nIn = b.nIn || {}; b.nIn[f] = (b.nIn[f] || 0) + 1; }
    const o = route(b, k); if (o === -1) { b.why = 'Every side is set, so ' + K().IT[k].n.toLowerCase() + ' has nowhere to go'; b.whyT = now(); return false; }
    b.q.push({k, p:0, f, o:o == null ? -1 : o}); return true; };
  const count = (b, o) => { b.nOut = b.nOut || {}; b.nOut[o] = (b.nOut[o] || 0) + 1; };
  // what the Picker Arm can lift from the thing behind it
  const lift = (src, want) => { if (!src) return null; const ok = k => !want.length || want.includes(k);
    if (src.out && src.out.length && src.t != 'belt') { const i = src.out.findIndex(ok); if (i >= 0) return src.out.splice(i, 1)[0]; }
    if (src.t == 'belt') { let best = -1; src.items.forEach((it, i) => { if (it.p >= .35 && ok(it.k) && (best < 0 || it.p > src.items[best].p)) best = i; }); if (best >= 0) return src.items.splice(best, 1)[0].k; }
    if (LOG.has(src.t) && src.q) { const i = src.q.findIndex(it => ok(it.k)); if (i >= 0) return src.q.splice(i, 1)[0].k; }
    return null; };
  const ARM_T = [1.2, .85, .6];
  CX.step = (dt, list) => { const k = K();
    for (const b of list) {
      if (LOG.has(b.t)) { const q = b.q || (b.q = []); q.sort((a, c) => c.p - a.p); let lim = 1;
        for (let i = 0; i < q.length; i++) { const it = q[i]; it.p = Math.min(it.p + SP*dt, lim);
          if (b.t == 'split' && it.o < 0 && it.p >= .5) { const l = L_(b.d), r = R_(b.d), pref = b.alt ? r : l, oth = pref == l ? r : l; it.o = free(nb(b, pref), b) || !free(nb(b, oth), b) ? pref : oth; b.alt = it.o == l ? 1 : 0; }
          if (it.p >= 1 && i == 0) { let o = it.o < 0 ? b.d : it.o, n = nb(b, o); const go = n2 => n2 && !(n2.t == 'belt' && into(n2, b)) && !(n2.t == 'arm') && k.accept(n2, it.k, b);
            let done = go(n); if (!done && b.t == 'split') { const o2 = o == L_(b.d) ? R_(b.d) : L_(b.d); if (go(nb(b, o2))) { done = true; o = o2; } }
            if (done) { q.splice(i, 1); i--; count(b, o); if (b.t == 'filt' && o == L_(b.d)) b.nL = (b.nL || 0) + 1; lim = 1; continue; } }
          lim = it.p - .5; } }
      else if (b.t == 'arm') { const T = ARM_T[Math.min(2, (b.mk || 1) - 1)];
        if (!b.h) { if (b.p < .5) b.p = Math.min(.5, b.p + dt/T); else { const got = lift(nb(b, B_(b.d)), pick(b)); if (got) { b.h = got; } } }
        else { if (b.p < 1) b.p = Math.min(1, b.p + dt/T); else { const n = nb(b, b.d); if (n && n.t != 'arm' && !(n.t == 'belt' && into(n, b)) && k.accept(n, b.h, b)) { b.moved = (b.moved || 0) + 1; if (pick(b).length) b.movedF = (b.movedF || 0) + 1; b.h = null; b.p = 0; } } } } } };
  // ---------- drawing ----------
  const BELT_COL = ['rgba(255,220,120,.6)', 'rgba(120,210,255,.75)', 'rgba(255,120,170,.85)'];
  // which side feeds a belt: the side it is fed from when only a side feeds it (a turn), else -1 (straight)
  const feeds = (n, b) => { if (!n) return false; if (n.t == 'belt' || n.t == 'arm') return into(n, b); if (LOG.has(n.t)) return outs(n).includes(sideOf(n, b)); return false; };
  const turnOf = b => { if (feeds(nb(b, B_(b.d)), b)) return -1; let s = -1, c = 0; for (const x of [L_(b.d), R_(b.d)]) if (feeds(nb(b, x), b)) { s = x; c++; } return c == 1 ? s : -1; };
  CX.turnOf = turnOf;
  const tile = (x, y, ts, g, k) => { g.fillStyle = '#4a4650'; k.rr(x + 2, y + 2, ts - 4, ts - 4, 6); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 2; g.stroke(); };
  CX.drawB = (b, x, y, t) => { const k = K(), g = k.g, ts = k.ts, cx = x + ts/2, cy = y + ts/2, D = k.DIRS;
    if (b.t == 'belt') { const s = turnOf(b), m = Math.min(2, (b.mk || 1) - 1), off = ((t*k.BELT_SP*(CX.beltSp ? CX.beltSp(b) : 1)) % (1/3));
      g.strokeStyle = BELT_COL[m]; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round';
      if (s < 0) { g.fillStyle = '#4a4650'; k.rr(x + 2, y + 2, ts - 4, ts - 4, 5); g.fill(); g.save(); g.translate(cx, cy); g.rotate(b.d*Math.PI/2);
        for (let j = -1; j < 3; j++) { const ax = -ts/2 + (j/3 + off)*ts; if (ax < -ts/2 + 4 || ax > ts/2 - 4) continue; g.beginPath(); g.moveTo(ax - 4, -6); g.lineTo(ax + 2, 0); g.lineTo(ax - 4, 6); g.stroke(); } g.restore(); }
      else { const ccx = cx + (D[s][0] + D[b.d][0])*ts/2, ccy = cy + (D[s][1] + D[b.d][1])*ts/2, a0 = Math.atan2(cy + D[s][1]*ts/2 - ccy, cx + D[s][0]*ts/2 - ccx), a1 = Math.atan2(cy + D[b.d][1]*ts/2 - ccy, cx + D[b.d][0]*ts/2 - ccx);
        let da = a1 - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        g.save(); g.beginPath(); g.rect(x, y, ts, ts); g.clip(); g.strokeStyle = '#4a4650'; g.lineWidth = ts - 4; g.lineCap = 'butt'; g.beginPath(); g.arc(ccx, ccy, ts/2, a0, a0 + da, da < 0); g.stroke();
        g.strokeStyle = BELT_COL[m]; g.lineWidth = 2; g.lineCap = 'round';
        for (let j = 0; j < 3; j++) { const u = j/3 + off; if (u < .08 || u > .92) continue; const a = a0 + da*u, px = ccx + Math.cos(a)*ts/2, py = ccy + Math.sin(a)*ts/2, dir = a + Math.sign(da)*Math.PI/2; g.save(); g.translate(px, py); g.rotate(dir); g.beginPath(); g.moveTo(-4, -6); g.lineTo(2, 0); g.lineTo(-4, 6); g.stroke(); g.restore(); }
        g.restore(); }
      return true; }
    if (LOG.has(b.t)) { tile(x, y, ts, g, k); g.save(); g.translate(cx, cy); g.rotate(b.d*Math.PI/2); g.lineCap = 'round'; g.lineJoin = 'round';
      const brass = '#C9A24A', dark = '#2a2630'; g.strokeStyle = brass; g.lineWidth = Math.max(2, ts*.08);
      if (b.t == 'split' || b.t == 'filt') { g.beginPath(); g.moveTo(-ts*.38, 0); g.lineTo(-ts*.05, 0); g.lineTo(-ts*.05, -ts*.32); g.moveTo(-ts*.05, 0); g.lineTo(-ts*.05, ts*.32); if (b.t == 'filt') { g.moveTo(-ts*.05, 0); g.lineTo(ts*.38, 0); } g.stroke();
        if (b.t == 'filt') { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(ts*.08, j*ts*.06 - ts*.14); g.lineTo(ts*.22, j*ts*.06 - ts*.14); g.stroke(); } } }
      else if (b.t == 'merge') { g.beginPath(); g.moveTo(-ts*.36, -ts*.3); g.lineTo(ts*.05, 0); g.lineTo(-ts*.36, ts*.3); g.moveTo(-ts*.38, 0); g.lineTo(ts*.38, 0); g.stroke(); }
      else if (b.t == 'sort') { g.beginPath(); g.moveTo(-ts*.38, 0); g.lineTo(0, 0); g.lineTo(0, -ts*.32); g.moveTo(0, 0); g.lineTo(0, ts*.32); g.moveTo(0, 0); g.lineTo(ts*.38, 0); g.stroke(); circ2(g, 0, 0, ts*.1, dark, brass); }
      // the arrow out the front
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(ts*.42, 0); g.lineTo(ts*.3, -ts*.08); g.lineTo(ts*.3, ts*.08); g.closePath(); g.fill(); g.restore();
      // the items each side is set to (small icons by that side)
      const marks = b.t == 'filt' ? pick(b).map(q => [L_(b.d), q]) : b.t == 'sort' ? slots(b).map((q, i) => [[L_(b.d), b.d, R_(b.d)][i], q]).filter(z => z[1]) : [];
      const per = {}; for (const [sd, q] of marks) { const j = per[sd] = (per[sd] || 0) + 1; const px = cx + D[sd][0]*ts*.3 + (D[sd][1] ? (j - 2)*ts*.2 : 0), py = cy + D[sd][1]*ts*.3 + (D[sd][0] ? (j - 2)*ts*.2 : 0); circ2(g, px, py, ts*.13, '#EDE9D8', '#121313'); k.item(q, px, py, ts*.08); }
      if (b.why && now() - (b.whyT || 0) < 1.5) { g.fillStyle = '#ff4539'; g.font = '900 ' + Math.round(ts*.42) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('!', x + ts - 7, y + ts*.4); }
      return true; }
    if (b.t == 'arm') { tile(x, y, ts, g, k); circ2(g, cx, cy, ts*.2, '#6a5a4a', '#121313'); circ2(g, cx, cy, ts*.08, '#C9A24A', '#121313');
      if (pick(b).length) pick(b).forEach((q, i) => { const px = x + ts*.18 + i*ts*.2, py = y + ts*.82; circ2(g, px, py, ts*.1, '#EDE9D8', '#121313'); k.item(q, px, py, ts*.06); });
      return true; }
    return false; };
  function circ2(g, x, y, r, fill, line) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); }
  // where an item is drawn: from the edge it came in at to the edge it leaves by, curving through the middle on a turn
  const posOn = (b, f, o, p, ts, cx, cy) => { const D = K().DIRS, X = D[o]; if (f < 0 || f == B_(o)) return [cx + X[0]*(p - .5)*ts, cy + X[1]*(p - .5)*ts]; const E = D[f], a = (1 - p)*(1 - p), c = p*p; return [cx + (a*E[0] + c*X[0])*ts/2, cy + (a*E[1] + c*X[1])*ts/2]; };
  CX.posOn = posOn;
  CX.over = () => { const k = K(), G = Gx(), g = k.g, ts = k.ts, D = k.DIRS;
    for (const b of Object.values(G.b)) { const cx = k.ox + b.x*ts + ts/2, cy = k.oy + b.y*ts + ts/2;
      if (b.t == 'belt') for (const it of b.items) { const f = it.f != null ? it.f : it.e ? D.findIndex(([dx, dy]) => dx == it.e[0] && dy == it.e[1]) : -1, [px, py] = posOn(b, f, b.d, it.p, ts, cx, cy);   /* it.e: items saved by the other chat's 31h build */ k.item(it.k, px, py); }
      else if (LOG.has(b.t) && b.q) for (const it of b.q) { const o = it.o < 0 ? (b.t == 'split' ? null : b.d) : it.o; let px, py;
        if (it.p < .5 || o == null) { const E = D[it.f], u = Math.min(1, it.p*2); px = cx + E[0]*(1 - u)*ts/2; py = cy + E[1]*(1 - u)*ts/2; } else { const u = (it.p - .5)*2; px = cx + D[o][0]*u*ts/2; py = cy + D[o][1]*u*ts/2; }
        k.item(it.k, px, py); }
      else if (b.t == 'arm') { const p = b.p || 0, back = B_(b.d), ang0 = Math.atan2(D[b.d][1], D[b.d][0]), angB = ang0 + Math.PI, u = p < .5 ? p*2 : (1 - p)*2, a = ang0 + (angB - ang0)*u*(b.d % 2 ? -1 : 1), L = ts*.48, hx = cx + Math.cos(a)*L, hy = cy + Math.sin(a)*L;
        g.strokeStyle = '#121313'; g.lineWidth = Math.max(5, ts*.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = '#C9A24A'; g.lineWidth = Math.max(3, ts*.1); g.beginPath(); g.moveTo(cx, cy); g.lineTo(hx, hy); g.stroke();
        circ2(g, hx, hy, ts*.07, '#8a7a6a', '#121313'); if (b.h) k.item(b.h, hx, hy); void back; } }
    // the dock's level shows on it too
    const dk = Object.values(G.b).find(b => b.t == 'dock'); if (dk && (dk.mk || 1) > 1 && CX.deco) CX.deco(dk, k.ox + dk.x*ts, k.oy + dk.y*ts, k.now()); };
  // ---------- cards for the Move tools ----------
  const grid = (on, chosen, max) => { const k = K(), wrap = k.el('div', {display:'flex', flexWrap:'wrap', gap:'4px', margin:'6px 0'});
    for (const q of Object.keys(k.IT)) { const sel = chosen.includes(q), bt = k.el('button', {border:'2px solid ' + (sel ? '#121313' : '#b8b0a0'), background:sel ? '#D5F367' : '#fff', borderRadius:'10px', padding:'3px', cursor:'pointer', display:'flex', alignItems:'center', gap:'4px', font:'700 12px "Uncut Sans",system-ui,sans-serif', color:'#121313'});
      bt.append(CX.icon(q, 24), k.el('span', null, k.IT[q].n)); bt.dataset.pick = q; bt.title = k.IT[q].n; bt.onclick = () => on(q); wrap.append(bt); } return wrap; };
  CX.cardMore = (b, card) => { const k = K(), el = k.el; if (!LOG.has(b.t) && b.t != 'arm') return; const sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}), again = () => { k.save(); CX.card(b); };
    const AR = ['right', 'down', 'left', 'up'], side = s => AR[s];
    if (b.t == 'split') sec.append(el('p', {margin:'4px 0'}, 'Comes in from the ' + side(B_(b.d)) + ', goes out ' + side(L_(b.d)) + ' and ' + side(R_(b.d)) + ' in turn. Sent so far: ' + ((b.nOut || {})[L_(b.d)] || 0) + ' and ' + ((b.nOut || {})[R_(b.d)] || 0) + '.'));
    if (b.t == 'merge') sec.append(el('p', {margin:'4px 0'}, 'Takes in from the ' + side(B_(b.d)) + ', ' + side(L_(b.d)) + ' and ' + side(R_(b.d)) + ', taking turns, and sends it all ' + side(b.d) + '.'));
    if (b.t == 'filt') { const f = pick(b); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Goes LEFT (' + side(L_(b.d)) + '): pick up to 3'), el('div', {fontSize:'13px'}, 'Everything else goes straight on (' + side(b.d) + ').'));
      sec.append(grid(q => { const i = f.indexOf(q); if (i >= 0) f.splice(i, 1); else if (f.length < 3) f.push(q); else k.say('Up to 3: tap one to take it off first'); again(); }, f)); }
    if (b.t == 'arm') { const f = pick(b); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Only take: ' + (f.length ? f.map(q => k.IT[q].n).join(', ') : 'anything')), el('div', {fontSize:'13px'}, 'Lifts from behind it (' + side(B_(b.d)) + ') and puts down in front (' + side(b.d) + '). Pick up to 3; with none picked it takes anything. Moved so far: ' + (b.moved || 0) + '.'));
      sec.append(grid(q => { const i = f.indexOf(q); if (i >= 0) f.splice(i, 1); else if (f.length < 3) f.push(q); else k.say('Up to 3: tap one to take it off first'); again(); }, f));
      if (f.length) { const c = CX.btn('Take anything', () => { f.length = 0; again(); }, {background:'#fff'}); c.dataset.clear = '1'; sec.append(c); } }
    if (b.t == 'sort') { const s = slots(b), nm = ['Left (' + side(L_(b.d)) + ')', 'Straight (' + side(b.d) + ')', 'Right (' + side(R_(b.d)) + ')']; b.ui = b.ui == null ? 0 : b.ui;
      sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Pick a side, then the item for it'));
      const row = el('div', {display:'flex', flexWrap:'wrap'}); nm.forEach((n, i) => { const bt = CX.btn(n + ': ' + (s[i] ? k.IT[s[i]].n : 'empty'), () => { b.ui = i; again(); }, {background:b.ui == i ? '#121313' : '#fff', color:b.ui == i ? '#fff' : '#121313'}); bt.dataset.slot = i; row.append(bt); }); sec.append(row);
      sec.append(grid(q => { const j = s.indexOf(q); if (j >= 0 && j != b.ui) s[j] = null; s[b.ui] = s[b.ui] == q ? null : q; again(); }, s[b.ui] ? [s[b.ui]] : []));
      sec.append(el('div', {fontSize:'13px'}, s.every(Boolean) ? 'Every side is set: anything else waits on the belt behind it.' : 'Anything not picked goes out an empty side.')); }
    card.append(sec); };
  CX.placed = b => { if (b && (b.t == 'filt' || b.t == 'sort' || b.t == 'arm') && CX.card) CX.card(b); };
  init(); if (!CX.K) { const iv = setInterval(() => { if (CX.K) { clearInterval(iv); init(); } }, 50); }
  const ld = CX.loaded; CX.loaded = G => { init(); if (ld) ld(G); };
})();
