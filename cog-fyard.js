// Wilderland Arcade · COG HOLLOW · THE FREIGHT YARD (cog-fyard.js, 34j). The roadmap's "Also open" line: "a Yard that puts teleported things back on
// belts". A Teleport Pad (and Home supply) lands things in a level's DOCK STORE; until now they could only be used from there by projects and
// upgrades. A FREIGHT YARD (Move tab) takes the kinds you pick on its card OUT of this level's dock store and puts them on the belts next to it
// (or into the chests, Move pieces, Boilers and docks next to it), taking turns between the kinds and between its sides, like a Network Port.
// It never takes what the dock is KEEPING (G.keep: upgrades and "Make the dock save these" for a project): only what the store holds above that.
// SAVED: nothing new outside the building; a Freight Yard keeps its picks in `f` and whose turn it is in `ni` / `rr` (the fields a Network Port uses,
// so Copy / Paste and Custom designs carry them). The price (300 coins) and the limit of 6 kinds are the builder's first guess (MORNING-REPORT).
// It is called a FREIGHT Yard because the Crafts tab already has a Builder's Yard.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0) return;
  const INK = '#121313', TAU = Math.PI*2, PURPLE = '#7a5fc0', MAXPICK = 6, FONT = '"Uncut Sans",system-ui,sans-serif', T = 'fyard';
  k0.BD[T] = {n:'Freight Yard', cost:300, grp:'move', col:PURPLE, d:'Takes things out of this level’s dock store (where Teleport Pads and Home supply deliver) and puts them on the belts next to it. Pick what on its card.'};
  if (!k0.TOOLS.includes(T)) { const at = k0.TOOLS.indexOf('del'); k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, T); }
  const picks = b => (Array.isArray(b.f) ? b.f : []).filter(q => K().IT[q]);
  const spare = (G, q) => Math.max(0, Math.floor((CX.haveAll ? CX.haveAll(G, q) : (Number(G.store && G.store[q]) || 0)) - Math.max(0, Number(G.keep && G.keep[q]) || 0)));   /* what the store holds above what the dock keeps */
  const ac0 = CX.accept; CX.accept = (b, k, from) => (b.t == T ? false : ac0 ? ac0(b, k, from) : null);   /* nothing goes INTO a yard */
  const push = b => { const k = K(), G = k.G, q = b.out[0], r0 = (b.rr == null ? b.d : b.rr) | 0;
    for (let i = 0; i < 4; i++) { const d = (r0 + i) % 4, [dx, dy] = k.DIRS[d], x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= k.GW || y >= k.GH) continue; const n = G.b[k.key(x, y)]; if (!n || n === b || n.t == T) continue;
      if (n.t == 'belt') { const [ex, ey] = k.DIRS[n.d]; if (n.x + ex == b.x && n.y + ey == b.y) continue; } else if (n.t != 'dock' && n.t != 'dock2' && !(CX.isLog && CX.isLog(n))) continue;   /* the same neighbours a Network Port hands to: belts that lead away, chests, Move pieces, Boilers, docks (a dock next to it SELLS what the store had spare) */
      if (k.accept(n, q, b)) { b.out.shift(); b.rr = (d + 1) % 4; b.gave = (b.gave || 0) + 1; return true; } } return false; };
  const st0 = CX.step; CX.step = (dt, list) => { if (st0) st0(dt, list); const G = K().G; for (const b of list) { if (b.t != T) continue; b.out = b.out || []; const f = picks(b);
      for (let n = 0; n < 4; n++) { if (!b.out.length) { if (!f.length || !G.store) break; let got = null; const i0 = (b.ni | 0) % f.length;
          for (let i = 0; i < f.length; i++) { const q = f[(i0 + i) % f.length]; if (spare(G, q) >= 1) { if (CX.takeAll) CX.takeAll(G, q, 1); else G.store[q] -= 1; got = q; b.ni = (i0 + i + 1) % f.length; break; } } if (!got) break; b.out.push(got); }
        if (!push(b)) break; } } };
  // Remove: the one thing it may be holding goes back into the dock store
  const rf0 = CX.refund; CX.refund = b => { try { if (b && b.t == T && b.out && b.out.length) { const G = K().G; G.store = G.store || {}; for (const q of b.out) G.store[q] = (G.store[q] || 0) + 1; b.out = []; } } catch (e) {} return rf0 ? rf0(b) : 0; };
  // ---------- drawn art (once for a size, then reused): a plank loading deck with a crate, and the purple ring things arrive through ----------
  const SPR = new Map();
  const sprite = s => { const dpr = window.devicePixelRatio || 1, key = s + '|' + dpr; let c = SPR.get(key); if (c) return c; if (SPR.size > 20) SPR.clear();
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(s*dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.03);
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x*s, y*s) : g.moveTo(x*s, y*s))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
    const seg = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0*s, y0*s); g.lineTo(x1*s, y1*s); g.strokeStyle = INK; g.lineWidth = w || lw; g.stroke(); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(s*.5, s*.9, s*.42, s*.07, 0, 0, TAU); g.fill();
    poly([[.08, .5], [.2, .36], [.92, .36], [.8, .5]], '#c9a26a');            // the deck, lit from the top left
    poly([[.8, .5], [.92, .36], [.92, .7], [.8, .84]], '#6e4a2a');            // its side in shade
    poly([[.08, .5], [.8, .5], [.8, .84], [.08, .84]], '#946a3c');            // its front
    seg(.08, .67, .8, .67); seg(.32, .5, .32, .84); seg(.56, .5, .56, .84);   // planks
    g.beginPath(); g.ellipse(s*.6, s*.43, s*.2, s*.055, 0, 0, TAU); g.fillStyle = '#3a2f5a'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();   // the ring on the deck
    g.beginPath(); g.ellipse(s*.6, s*.43, s*.2, s*.055, 0, Math.PI*.95, Math.PI*1.8); g.strokeStyle = PURPLE; g.lineWidth = lw*1.6; g.stroke();
    g.beginPath(); g.ellipse(s*.6, s*.43, s*.1, s*.026, 0, 0, TAU); g.fillStyle = PURPLE; g.fill();
    poly([[.14, .44], [.14, .22], [.36, .22], [.36, .44]], '#d9b48a');        // a crate waiting on the deck
    poly([[.36, .44], [.36, .22], [.43, .16], [.43, .38]], '#8a6a44'); poly([[.14, .22], [.21, .16], [.43, .16], [.36, .22]], '#EDD9B0'); seg(.14, .33, .36, .33); seg(.25, .22, .25, .44);
    SPR.set(key, c); return c; };
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != T) return dr0 ? dr0(b, x, y, t) : false; const k = K(), s = Math.round(k.ts); if (!(window.WLArt && window.WLArt.draw(k.g, 'cog', 'freight-yard', x + s/2, y + s/2, s*1.04))) k.g.drawImage(sprite(s), x, y, s, s); const f = picks(b); if (f.length && s >= 14) k.item(f[(b.ni | 0) % f.length] || f[0], x + s*.6, y + s*.4, s*.12); return true; };
  // ---------- the card ----------
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (b.t != T) return; const k = K(), el = k.el, G = k.G, S = (() => { const o = Object.assign({}, G.store || {}); Object.values(G.b || {}).forEach(c => { if (c.t == 'chest' && c.st) for (const q in c.st) o[q] = (o[q] || 0) + c.st[q]; }); return o; })()   /* 35m: chests count as the dock store */, kinds = Object.keys(S).filter(q => k.IT[q] && S[q] > 0).sort((a, c) => S[c] - S[a]), f = picks(b), list = [...new Set([...f, ...kinds])];
    const sec = el('div', {borderTop:'2px solid ' + INK, marginTop:'8px', paddingTop:'8px'}); sec.dataset.fyCard = '1'; const H = txt => el('div', {font:'800 14px ' + FONT, marginTop:'4px'}, txt), again = () => { k.save(); CX.card(b); };
    const h = H('Unloads: ' + (f.length ? f.map(q => k.IT[q].n).join(', ') : 'nothing yet')); h.dataset.fyPicks = f.join(); sec.append(h);
    if (!list.length) sec.append(el('div', {fontSize:'13px'}, 'This level’s dock store is empty. Things arrive in it from a Teleport Pad in another level, from Home supply, or when the dock is told to keep them.'));
    else { sec.append(el('div', {fontSize:'12px', color:'#5a4a2a'}, 'Tap what this yard should unload from the dock store (up to ' + MAXPICK + '; it takes turns). The number is how many the store has.'));
      const r = el('div', {display:'flex', flexWrap:'wrap', gap:'6px', margin:'4px 0'}); for (const q of list.slice(0, 24)) { const lit = f.includes(q), e = el('button', {display:'inline-flex', alignItems:'center', gap:'3px', font:'700 13px ' + FONT, color:INK, padding:'5px 8px', borderRadius:'10px', border:'2px solid ' + INK, background:lit ? '#D5F367' : '#fff', cursor:'pointer', minHeight:'34px'});
        e.append(CX.icon(q, 22), el('span', null, k.IT[q].n + ' ' + Math.floor(S[q] || 0).toLocaleString('en-US'))); e.dataset.fyPick = q; e.setAttribute('aria-pressed', lit ? 'true' : 'false');
        e.onclick = () => { const cur = picks(b), i = cur.indexOf(q); if (i >= 0) cur.splice(i, 1); else if (cur.length < MAXPICK) cur.push(q); else { k.say('Up to ' + MAXPICK + ': tap one to take it off first', 2.5); return; } if (cur.length) b.f = cur; else delete b.f; b.ni = 0; again(); }; r.append(e); } sec.append(r); }
    const held = f.filter(q => (Number(G.keep && G.keep[q]) || 0) > 0); if (held.length) { const d = el('div', {fontSize:'12px', color:'#8a4a00', fontWeight:'700'}, 'The dock is keeping some ' + held.map(q => k.IT[q].n).join(', ') + ' for upgrades or a project: the yard leaves those and only takes what is above that.'); d.dataset.fyKeep = held.join(); sec.append(d); }
    sec.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'4px'}, 'It puts things on belts that lead away from it, and into Storage Chests, Move pieces, Boilers and docks next to it (a dock sells them). Unloaded so far: ' + (b.gave || 0).toLocaleString('en-US') + '.'));
    card.append(sec); };
  CX.fyard = {T, MAXPICK, picks, spare:q => spare(K().G, q), picture:s => sprite(s)};
})();
