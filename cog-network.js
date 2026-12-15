// Wilderland Arcade · COG HOLLOW · THE STORAGE NETWORK, stage B3 (cog-network.js, 33u). Jonah's brief of Dec 14 (specs/cog-brief-dec14.md, Part B): "chests
// linked without belts (a Network Chest and a Network Port, research-unlocked)". His pick: chest + port, not drones. Spec: specs/cog-areas.md (Part B).
// Research STORAGE NETWORK (Research button) unlocks two Move pieces:
//   NETWORK CHEST  takes anything a belt or a machine brings it, like a Storage Chest (same room: 200, 400 with Bigger Chests, no limit with Endless Chests).
//   NETWORK PORT   on its card you pick what it gives out. It takes those things from ANY Network Chest of the level, however far away, and puts them on
//                  the belts (or into the Storage Chests, Move pieces, Boilers and docks) next to it, taking turns between the kinds picked and between its sides.
// So a line can end in a Network Chest on one side of the map and start again at a Network Port on the other, with no belt between.
// SAVED (only added fields, and only on these two new pieces): a Network Chest keeps what is inside in `st` like a Storage Chest; a Port keeps its picks in
//   `f` (the same field Storage Chests and Filter Splitters use, so Copy / Paste and Custom designs carry them) and `ni` (whose turn it is).
// Everything lives INSIDE the level's buildings (G.b), so each level has its own network, a design measured for a Factory Box has its own, and nothing is
// kept outside the map. The prices and the research cost are the builder's first guess (MORNING-REPORT).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0) return;
  const INK = '#121313', TAU = Math.PI*2, TEAL = '#5f9aa0', RP = 30, MAXPICK = 6, FONT = '"Uncut Sans",system-ui,sans-serif';
  k0.BD.nchest = {n:'Network Chest', cost:400, grp:'move', col:'#8a5a32', d:'Takes anything a belt or a machine brings it. Whatever is in any Network Chest of this level can come out of any Network Port, with no belt between.'};
  k0.BD.nport = {n:'Network Port', cost:250, grp:'move', col:TEAL, d:'Gives out things from the Network Chests of this level onto the belts next to it. Pick what on its card.'};
  for (const t of ['nchest', 'nport']) if (!k0.TOOLS.includes(t)) { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, t); }
  if (CX.RES && !CX.RES.some(r => r.id == 'net')) CX.RES.push({id:'net', n:'Storage Network', d:'Unlocks the Network Chest and the Network Port (Move tab): what goes into any Network Chest of a level can come out of any Network Port in that level, with no belt between.', rp:RP, need:[]});
  const open = () => !!(CX.rs && CX.rs('net'));
  const lk0 = CX.locked; CX.locked = t => (t == 'nchest' || t == 'nport') && !open() ? 'Research the Storage Network first (Research button)' : lk0 ? lk0(t) : '';
  const cap = () => CX.rs && CX.rs('endless') ? Infinity : CX.rs && CX.rs('bigchest') ? 400 : 200;   /* the same room as a Storage Chest (cog-belts.js CHEST_) */
  const inside = b => Object.values(b.st || {}).reduce((a, v) => a + (v > 0 ? v : 0), 0);
  const chests = list => (list || Object.values(K().G.b)).filter(b => b && b.t == 'nchest');
  const total = list => { const o = {}; for (const c of chests(list)) for (const q in (c.st || {})) if (c.st[q] > 0) o[q] = (o[q] || 0) + c.st[q]; return o; };
  const picks = b => (Array.isArray(b.f) ? b.f : []).filter(q => K().IT[q]);
  // ---------- taking in ----------
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (b.t == 'nport') return false; if (b.t != 'nchest') return ac0 ? ac0(b, k, from) : null; if (!K().IT[k]) return false; b.st = b.st || {}; if (inside(b) >= cap()) return false; b.st[k] = (b.st[k] || 0) + 1; return true; };
  const il0 = CX.isLog; CX.isLog = n => n.t == 'nchest' || (il0 ? il0(n) : false);   /* a machine next to a Network Chest puts its products straight in */
  // ---------- giving out: a Port takes the next kind in turn that any Network Chest has, and hands it to a neighbour that will take it ----------
  const takeFrom = (cs, q) => { for (const c of cs) if (c.st && c.st[q] > 0) { if (!--c.st[q]) delete c.st[q]; return true; } return false; };
  const push = b => { const k = K(), G = k.G, q = b.out[0], r0 = (b.rr == null ? b.d : b.rr) | 0;
    for (let i = 0; i < 4; i++) { const d = (r0 + i) % 4, [dx, dy] = k.DIRS[d], x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= k.GW || y >= k.GH) continue; const n = G.b[k.key(x, y)]; if (!n || n === b) continue;
      if (n.t == 'belt') { const [ex, ey] = k.DIRS[n.d]; if (n.x + ex == b.x && n.y + ey == b.y) continue; } else if (n.t == 'nchest' || (n.t != 'dock' && n.t != 'dock2' && !(CX.isLog && CX.isLog(n)))) continue;   /* the same neighbours a machine hands to; never back into the network */
      if (k.accept(n, q, b)) { b.out.shift(); b.rr = (d + 1) % 4; b.gave = (b.gave || 0) + 1; return true; } } return false; };
  const st0 = CX.step; CX.step = (dt, list) => { if (st0) st0(dt, list); let ports = null, cs = null; for (const b of list) { if (b.t == 'nport') (ports = ports || []).push(b); else if (b.t == 'nchest') (cs = cs || []).push(b); } if (!ports) return;
    for (const b of ports) { b.out = b.out || []; const f = picks(b); for (let n = 0; n < 4; n++) { if (!b.out.length) { if (!f.length || !cs) break; let got = null; const i0 = (b.ni | 0) % f.length;
          for (let i = 0; i < f.length; i++) { const q = f[(i0 + i) % f.length]; if (takeFrom(cs, q)) { got = q; b.ni = (i0 + i + 1) % f.length; break; } } if (!got) break; b.out.push(got); }
        if (!push(b)) break; } } };
  // Remove: what is inside a Network Chest moves to the other Network Chests of the level (it is lost only when it was the last one, as with a Storage Chest)
  const rf0 = CX.refund; CX.refund = b => { try { if (b && b.t == 'nchest' && inside(b)) { const k = K(), others = chests().filter(c => c !== b); if (others.length) { const to = others[0]; to.st = to.st || {}; let n = 0; for (const q in b.st) if (b.st[q] > 0) { to.st[q] = (to.st[q] || 0) + b.st[q]; n += b.st[q]; } b.st = {}; k.say('Its ' + n.toLocaleString('en-US') + ' things moved to another Network Chest', 3); } }
      if (b && b.t == 'nport' && b.out && b.out.length) { const c = chests()[0]; if (c) { c.st = c.st || {}; for (const q of b.out) c.st[q] = (c.st[q] || 0) + 1; b.out = []; } } } catch (e) {} return rf0 ? rf0(b) : 0; };
  // ---------- drawn art (each drawn once for a size, then reused): a banded chest and a round hatch, both with the same teal lamp on a short mast ----------
  const SPR = new Map();
  const sprite = (type, s) => { const dpr = window.devicePixelRatio || 1, key = type + '|' + s + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 40) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.03);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const seg = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = INK; g.lineWidth = w || lw; g.stroke(); };
    const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x*s, y*s, r*s, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const lamp = (x, y0, y1) => { seg(x, y0, x, y1, lw*1.5); disc(x, y1, .07, TEAL); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc((x - .022)*s, (y1 - .022)*s, .024*s, 0, TAU); g.fill(); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.88, s*.4, s*.08, 0, 0, TAU); g.fill();
    if (type == 'nchest') { poly([[.12, .44], [.24, .32], [.88, .32], [.76, .44]], '#c08a52');   // the lid, lit from the top left
      poly([[.76, .44], [.88, .32], [.88, .74], [.76, .86]], '#6e4526');                          // the side in shade
      poly([[.12, .44], [.76, .44], [.76, .86], [.12, .86]], '#8a5a32');                          // the front
      poly([[.12, .56], [.76, .56], [.76, .64], [.12, .64]], '#E8C25A');                          // a brass band
      poly([[.39, .52], [.49, .52], [.49, .68], [.39, .68]], '#3a3038');                          // the lock plate
      lamp(.62, .38, .16); }
    else { g.beginPath(); g.ellipse(s*.5, s*.6, s*.38, s*.27, 0, 0, TAU); g.fillStyle = '#6f6a78'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();   // the stone ring
      g.beginPath(); g.ellipse(s*.5, s*.57, s*.38, s*.27, 0, 0, TAU); g.fillStyle = '#9a94a2'; g.fill(); g.stroke();                                             // its lit top
      g.beginPath(); g.ellipse(s*.5, s*.57, s*.25, s*.17, 0, 0, TAU); g.fillStyle = '#2f3a40'; g.fill(); g.stroke();                                             // the hatch
      g.beginPath(); g.ellipse(s*.5, s*.57, s*.25, s*.17, 0, Math.PI*.95, Math.PI*1.75); g.strokeStyle = TEAL; g.lineWidth = lw*1.5; g.stroke();                   // a teal glow on its rim
      for (const [x, y] of [[.19, .5], [.81, .5], [.3, .76], [.7, .76]]) disc(x, y, .036, '#E8C25A');                                                              // brass bolts
      lamp(.8, .42, .18); }
    SPR.set(key, c); return c; };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != 'nchest' && b.t != 'nport') return dr0 ? dr0(b, x, y, t) : false; const k = K(), g = k.g, s = Math.round(k.ts); g.drawImage(sprite(b.t, s), x, y, s, s);
    if (b.t == 'nport') { const f = picks(b); if (f.length && s >= 14) k.item(f[(b.ni | 0) % f.length] || f[0], x + s*.5, y + s*.57, s*.13); } else if (s >= 20) { const n = inside(b), c = cap(), fr = c == Infinity ? (n ? 1 : 0) : Math.min(1, n/c); if (fr > 0) { g.fillStyle = TEAL; g.fillRect(x + s*.16, y + s*.79, s*.56*fr, s*.035); } }
    return true; };
  // ---------- the cards ----------
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (b.t != 'nchest' && b.t != 'nport') return; const k = K(), el = k.el, T = total(), kinds = Object.keys(T).sort((a, c) => T[c] - T[a]), all = kinds.reduce((a, q) => a + T[q], 0), nC = chests().length;
    const sec = el('div', {borderTop:'2px solid ' + INK, marginTop:'8px', paddingTop:'8px'}); sec.dataset.netCard = b.t; const H = txt => el('div', {font:'800 14px ' + FONT, marginTop:'4px'}, txt), again = () => { k.save(); CX.card(b); };
    const row = (ks, on, tap) => { const r = el('div', {display:'flex', flexWrap:'wrap', gap:'6px', margin:'4px 0'}); for (const q of ks) { const lit = on && on(q), e = el(tap ? 'button' : 'span', Object.assign({display:'inline-flex', alignItems:'center', gap:'3px', font:'700 13px ' + FONT, color:INK}, tap ? {padding:'5px 8px', borderRadius:'10px', border:'2px solid ' + INK, background:lit ? '#D5F367' : '#fff', cursor:'pointer', minHeight:'34px'} : {}));
        e.append(CX.icon(q, 22), el('span', null, (tap ? k.IT[q].n + ' ' : '') + (T[q] ? T[q].toLocaleString('en-US') : '0'))); if (tap) { e.dataset.netPick = q; e.setAttribute('aria-pressed', lit ? 'true' : 'false'); e.onclick = () => tap(q); } r.append(e); } return r; };
    if (b.t == 'nchest') { const n = inside(b), c = cap(); const me = H('This chest: ' + n.toLocaleString('en-US') + (c == Infinity ? ' (no limit)' : ' of ' + c)); me.dataset.netIn = n; sec.append(me);
      sec.append(H('In the network of this level: ' + all.toLocaleString('en-US') + ' thing' + (all == 1 ? '' : 's') + ' in ' + nC + ' Network Chest' + (nC == 1 ? '' : 's'))); if (kinds.length) sec.append(row(kinds.slice(0, 18)));
      sec.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'4px'}, 'A Network Port anywhere in this level gives these out again. Removing this chest moves what is inside to another Network Chest.')); }
    else { const f = picks(b), list = [...new Set([...f, ...kinds])]; sec.append(H('Gives out: ' + (f.length ? f.map(q => k.IT[q].n).join(', ') : 'nothing yet')));
      if (!nC) sec.append(el('div', {font:'700 13px ' + FONT, color:'#8a2a1a'}, 'There is no Network Chest in this level yet: build one and send things into it.'));
      else if (!list.length) sec.append(el('div', {fontSize:'13px'}, 'The network is empty. Send things into a Network Chest, then pick them here.'));
      else { sec.append(el('div', {fontSize:'12px', color:'#5a4a2a'}, 'Tap what this Port should give out (up to ' + MAXPICK + '; it takes turns). The number is how many the network has.'));
        sec.append(row(list.slice(0, 24), q => f.includes(q), q => { const cur = picks(b), i = cur.indexOf(q); if (i >= 0) cur.splice(i, 1); else if (cur.length < MAXPICK) cur.push(q); else { k.say('Up to ' + MAXPICK + ': tap one to take it off first', 2.5); return; } if (cur.length) b.f = cur; else delete b.f; b.ni = 0; again(); })); }
      sec.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'4px'}, 'It puts things on belts that lead away from it, and into Storage Chests, Move pieces, Boilers and docks next to it. Given out so far: ' + (b.gave || 0).toLocaleString('en-US') + '.')); }
    card.append(sec); };
  CX.net = {RP, MAXPICK, cap, total:() => total(), chests:() => chests(), picks, inside, picture:(type, s) => sprite(type, s)};
})();
