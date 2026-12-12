// Wilderland Arcade · COG HOLLOW blueprints (cog-blueprint.js, 31o, Stage 4). Unlocked by the research "Blueprint Table".
// COPY (C, or the Copy button): drag over part of your factory; every building in the box is remembered with its way, recipe, filters, sides and priority
//   (not its Mk: stamped buildings start at Mk I). PASTE (V, or Paste): the copy follows your pointer as a ghost (green: can build, red: blocked); tap to
//   stamp it. Each building costs what it always costs; blocked tiles and ones you cannot afford are skipped and the game says how many.
// Escape leaves Copy / Paste (it does not close the game). Saved: G.bp (the last copy), G.bpStamps.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, Gx = () => CX.K.G;
  const KEEP = ['f', 's', 'rc', 'os', 'pm', 'io', 'sk'];
  let sel = null;
  const locked = () => !(CX.rs && CX.rs('blue'));
  CX.bpCopy = (x0, y0, x1, y1) => { const k = K(), G = Gx(), ax = Math.min(x0, x1), ay = Math.min(y0, y1), bx = Math.max(x0, x1), by = Math.max(y0, y1), cells = [];
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { const b = G.b[k.key(x, y)]; if (!b || b.t == 'dock') continue; const c = {dx:x - ax, dy:y - ay, t:b.t, d:b.d}; for (const q of KEEP) if (b[q] != null) c[q] = JSON.parse(JSON.stringify(b[q])); cells.push(c); }
    G.bp = {w:bx - ax + 1, h:by - ay + 1, cells}; return cells.length; };
  CX.bpCost = () => { const G = Gx(); return G.bp ? G.bp.cells.reduce((a, c) => a + K().BD[c.t].cost, 0) : 0; };
  CX.bpStamp = (x0, y0) => { const k = K(), G = Gx(); if (!G.bp) return {made:0, skip:0}; let made = 0, skip = 0;
    for (const c of G.bp.cells) { const x = x0 + c.dx, y = y0 + c.dy; if (G.b[k.key(x, y)] || k.canPlace(c.t, x, y) || G.coins < (CX.costAt ? CX.costAt(c.t, x, y) : k.BD[c.t].cost)) { skip++; continue; }
      if (!k.place(c.t, x, y, c.d)) { skip++; continue; } const b = G.b[k.key(x, y)]; for (const q of KEEP) if (c[q] != null) b[q] = JSON.parse(JSON.stringify(c[q])); made++; }
    if (made) G.bpStamps = (G.bpStamps || 0) + 1; k.save(); return {made, skip}; };
  const setTool = t => { const k = K(); if (locked()) { k.say('Research the Blueprint Table first (Research button)', 2.5); return; } if (t == 'paste' && !Gx().bp) { k.say('Copy something first: C, then drag over it', 2.5); return; } k.tool = t; k.toolBar(); k.say(t == 'copy' ? 'COPY: drag over the part you want (Escape to stop)' : 'PASTE: tap where its top-left corner goes (Escape to stop)', 2.5); };
  CX.bpTool = setTool;
  CX.toolDown = (tool, c) => { if (tool == 'copy') { sel = {a:c, b:c}; return true; } if (tool == 'paste') { const r = CX.bpStamp(c[0], c[1]); K().say(r.made ? 'Stamped ' + r.made + (r.skip ? ' (' + r.skip + ' skipped: blocked or not enough coins)' : '') : 'Nothing fits there', 2.5); return true; } return false; };
  CX.toolMove = (tool, c) => { if (tool == 'copy') { if (sel && c) sel.b = c; return true; } return tool == 'paste'; };
  CX.toolUp = tool => { if (tool != 'copy' || !sel) return; const n = CX.bpCopy(sel.a[0], sel.a[1], sel.b[0], sel.b[1]); sel = null; if (n) { K().say('Copied ' + n + ' (costs ' + CX.bpCost().toLocaleString('en-US') + ' to stamp): now tap where it goes', 3); K().tool = 'paste'; K().toolBar(); } else K().say('Nothing there to copy', 2); };
  CX.toolDraw = (tool, hover) => { if (tool != 'copy' && tool != 'paste') return false; const k = K(), g = k.g, ts = k.ts;
    if (tool == 'copy') { const s = sel || (hover ? {a:hover, b:hover} : null); if (s) { const ax = Math.min(s.a[0], s.b[0]), ay = Math.min(s.a[1], s.b[1]), w = Math.abs(s.a[0] - s.b[0]) + 1, h = Math.abs(s.a[1] - s.b[1]) + 1; g.fillStyle = 'rgba(100,190,255,.18)'; g.fillRect(k.ox + ax*ts, k.oy + ay*ts, w*ts, h*ts); g.strokeStyle = '#64CDF5'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(k.ox + ax*ts + 1, k.oy + ay*ts + 1, w*ts - 2, h*ts - 2); g.setLineDash([]); } return true; }
    const G = Gx(); if (!hover || !G.bp) return true; for (const c of G.bp.cells) { const x = hover[0] + c.dx, y = hover[1] + c.dy, ok = !G.b[k.key(x, y)] && !k.canPlace(c.t, x, y); g.fillStyle = ok ? 'rgba(213,243,103,.35)' : 'rgba(255,69,57,.35)'; g.fillRect(k.ox + x*ts + 2, k.oy + y*ts + 2, ts - 4, ts - 4); const [dx, dy] = k.DIRS[c.d]; k.circ(k.ox + (x + .5 + dx*.3)*ts, k.oy + (y + .5 + dy*.3)*ts, ts*.07, '#121313'); }
    g.strokeStyle = '#D5F367'; g.lineWidth = 2; g.strokeRect(k.ox + hover[0]*ts, k.oy + hover[1]*ts, G.bp.w*ts, G.bp.h*ts); return true; };
  CX.barExtra = (bar, tool) => { const k = K(); if (locked()) return;   /* only once the Blueprint Table is researched (C and V still say how to get it) */ for (const [t, txt] of [['copy', 'Copy (C)'], ['paste', 'Paste (V)']]) { const on = tool == t, b = k.el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'10px', border:'2px solid ' + (on ? '#64CDF5' : 'transparent'), background:on ? '#24485a' : '#2a2630', color:locked() ? '#8a8490' : '#fff', cursor:'pointer'}, txt); b.dataset.tool = t; b.title = locked() ? 'Research the Blueprint Table to use blueprints' : t == 'copy' ? 'Drag over part of your factory to copy it' : 'Stamp your copy: tap where it goes'; b.onclick = () => setTool(t); bar.append(b); } };
  // keys: C copy, V paste; Escape leaves them (before the game's own Escape, which would close Cog Hollow)
  const kd = e => { const k = K(); if (!k || !k.ov || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;   /* 31u: works with a card open too */
    if ((e.key == 'Escape') && (k.tool == 'copy' || k.tool == 'paste')) { sel = null; k.tool = 'belt'; k.toolBar(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (e.key == 'c' || e.key == 'C') { setTool('copy'); e.stopImmediatePropagation(); } else if (e.key == 'v' || e.key == 'V') { setTool('paste'); e.stopImmediatePropagation(); } };
  let on = false; const op0 = CX.opened; CX.opened = () => { if (op0) op0(); if (!on) { on = true; document.addEventListener('keydown', kd, true); } };
})();
