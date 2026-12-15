// Wilderland Arcade · COG HOLLOW · AREAS, stage B1 (cog-areas.js, 33s). Jonah's brief of Dec 14 (specs/cog-brief-dec14.md, Part B): "drag over part of the
// map to name and tint it ('steel line'). Labels show when zoomed out." Spec: specs/cog-areas.md.
// THE AREAS TOOL (a button in the tool bar, no key): drag over part of the map and that part becomes an AREA: a tinted patch of floor with an outline and a
//   name tag. A card opens at once to name it and pick one of eight colours. With the tool on, tap an area to change or delete it. "Area list" shows them all
//   and can hide every area on the map. Areas are only a picture: they cost nothing, block nothing and change nothing about how the factory runs.
// SAVED (only added fields, nothing until the first area is made): G.ar = {<level id>:[[x, y, w, h, colour, name], ...]} and G.arHide (1 = hidden).
//   One list for each level, kept beside the levels (NOT in CX.lv.PM), so travel, CX.pack (Home on top) and an older build never touch it.
//   At most MAX (12) areas a level and NAME_MAX letters a name (dev-tests/cog-custom-size.js measures what that costs in the cloud save).
// Inside a Factory Box (cog-subfactory.js) the map is the design's, so areas are not shown and the tool is not offered there.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K; if (!CX.K) return;
  const MAX = 12, NAME_MAX = 20, FAR = 30, INK = '#121313', GW = CX.K.GW, GH = CX.K.GH;
  const COLS = [['Brass', '#d9a441'], ['Rust', '#c9694a'], ['Moss', '#8fb36a'], ['Teal', '#5f9aa0'], ['Violet', '#8a7fc0'], ['Rose', '#c97f9a'], ['Sand', '#c8b98a'], ['Steel', '#8a96a8']];
  const TINT = COLS.map(c => { const v = parseInt(c[1].slice(1), 16); return 'rgba(' + (v >> 16) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',.3)'; });
  const inside = () => !!(CX.sub && CX.sub.inside && CX.sub.inside());
  const lvId = () => (CX.lv && CX.lv.cur ? CX.lv.cur() : 'home'), lvName = id => (CX.lv && CX.lv.LV && CX.lv.LV[id] ? CX.lv.LV[id].n : 'Home');
  const int = v => typeof v == 'number' && Math.floor(v) === v;
  const good = a => Array.isArray(a) && int(a[0]) && int(a[1]) && int(a[2]) && int(a[3]) && a[0] >= 0 && a[1] >= 0 && a[2] > 0 && a[3] > 0 && a[0] + a[2] <= GW && a[1] + a[3] <= GH && typeof a[5] == 'string';
  const colOf = a => COLS[int(a[4]) && a[4] >= 0 && a[4] < COLS.length ? a[4] : 0];
  const store = G => (G && G.ar && typeof G.ar == 'object' && !Array.isArray(G.ar) ? G.ar : null);
  const raw = () => { const S = store(K().G), L = S && S[lvId()]; return Array.isArray(L) ? L : null; };
  const list = () => (raw() || []).filter(good);   /* the areas of the level you are in; anything unreadable is skipped and left alone */
  const shown = () => !K().G.arHide && !inside();
  let ver = 0, tm = null, tmSrc = null, tmLv = '', tmVer = -1;
  const touch = () => { ver++; };
  // which colour each tile is tinted (-1 none); worked out again only when the areas change, the level changes or another save is loaded
  const tiles = () => { const G = K().G, lv = lvId(); if (tm && tmSrc === G.ar && tmLv == lv && tmVer == ver) return tm; tm = tm || new Int8Array(GW*GH); tm.fill(-1);
    for (const a of list()) { const c = COLS.indexOf(colOf(a)); for (let y = a[1]; y < a[1] + a[3]; y++) for (let x = a[0]; x < a[0] + a[2]; x++) tm[y*GW + x] = c; } tmSrc = G.ar; tmLv = lv; tmVer = ver; return tm; };
  const at = (x, y) => { const L = list(); for (let i = L.length - 1; i >= 0; i--) { const a = L[i]; if (x >= a[0] && y >= a[1] && x < a[0] + a[2] && y < a[1] + a[3]) return a; } return null; };
  const clean = name => String(name == null ? '' : name).replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  const add = (x0, y0, x1, y1) => { const k = K(), G = k.G; if (inside()) return {why:'Areas are for levels, not for the inside of a Factory Box'};
    const ax = Math.max(0, Math.min(x0, x1)), ay = Math.max(0, Math.min(y0, y1)), bx = Math.min(GW - 1, Math.max(x0, x1)), by = Math.min(GH - 1, Math.max(y0, y1)), w = bx - ax + 1, h = by - ay + 1;
    if (!(w > 0 && h > 0) || w*h < 2) return {why:'Drag over more than one square to make an area'}; const L0 = list(); if (L0.length >= MAX) return {why:'This level has ' + MAX + ' areas, the most for now. Delete one first (Area list).'};
    if (!store(G)) { if (G.ar != null) G.arBad = G.ar;   /* something unreadable is put aside, never thrown away */ G.ar = {}; } const id = lvId(); if (!Array.isArray(G.ar[id])) { if (G.ar[id] != null) G.arBad = G.ar[id]; G.ar[id] = []; }
    let n = 1; while (L0.some(a => a[5] == 'Area ' + n)) n++; const used = L0.map(a => COLS.indexOf(colOf(a))); let c = COLS.findIndex((q, i) => !used.includes(i)); if (c < 0) c = L0.length % COLS.length;
    const a = [ax, ay, w, h, c, 'Area ' + n]; G.ar[id].push(a); touch(); k.save(); return {a}; };
  const rename = (a, name) => { const n = clean(name); if (!a || !n || !(raw() || []).includes(a)) return false; a[5] = n; K().save(); return true; };
  const recolor = (a, c) => { if (!a || !COLS[c] || !(raw() || []).includes(a)) return false; a[4] = c; touch(); K().save(); return true; };
  const del = a => { const k = K(), G = k.G, L = raw(), i = L ? L.indexOf(a) : -1; if (i < 0) return false; L.splice(i, 1); if (!L.length) { delete G.ar[lvId()]; if (!Object.keys(G.ar).length) delete G.ar; } touch(); k.save(); return true; };
  const hide = on => { const k = K(), G = k.G; if (on) G.arHide = 1; else delete G.arHide; k.save(); };
  // ---------- drawing: the tint goes on the floor (under belts and machines), the outline and the name tag on top ----------
  const f0 = CX.floor; CX.floor = (x, y, px, py) => { const r = f0 ? f0(x, y, px, py) : false; if (!shown()) return r; const c = tiles()[y*GW + x]; if (c < 0) return r; const k = K(), g = k.g, ts = k.ts;
    if (!r) { g.fillStyle = (x + y) % 2 ? '#3a3540' : '#36313c'; g.fillRect(px, py, ts, ts); } g.fillStyle = TINT[c]; g.fillRect(px, py, ts, ts); return true; };
  const tag = (g, name, col, cx, cy, fs) => { g.font = '900 ' + fs + 'px "Uncut Sans",system-ui,sans-serif'; const w = Math.ceil(g.measureText(name).width) + fs*1.1, h = fs + 8, x = Math.round(cx - w/2), y = Math.round(cy - h/2);
    g.lineJoin = 'round'; K().rr(x, y, w, h, h/2); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + w/2, y + h/2 + .5); g.textBaseline = 'alphabetic'; };
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); try { if (!shown()) return; const k = K(), g = k.g, ts = k.ts, L = list(); if (!L.length) return; const far = ts < FAR, top = ((CX.barBottom && CX.barBottom()) || 52) + 14;
      for (const a of L) { const x = k.ox + a[0]*ts, y = k.oy + a[1]*ts, w = a[2]*ts, h = a[3]*ts, col = colOf(a)[1], lw = ts >= 16 ? 3 : 2; g.lineJoin = 'round'; k.rr(x + 1, y + 1, w - 2, h - 2, Math.min(8, ts*.3)); g.strokeStyle = 'rgba(18,19,19,.6)'; g.lineWidth = lw + 2; g.stroke(); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
      /* the names go on last, so no outline crosses a name. Zoomed out: big, in the middle of the area. Zoomed in: a small tag on its top edge. */
      for (const a of L) { const x = k.ox + a[0]*ts, y = k.oy + a[1]*ts, w = a[2]*ts, h = a[3]*ts; if (far) tag(g, a[5], colOf(a)[1], x + w/2, y + h/2, 13); else tag(g, a[5], colOf(a)[1], x + w/2, Math.min(Math.max(y, top), y + h - 12), 12); } } catch (e) {} };
  // ---------- the tool: drag to make an area, tap one to change it ----------
  let sel = null, editing = null, asking = null;
  const stop = () => { const k = K(); sel = null; if (k.tool == 'area') { k.tool = 'belt'; k.toolBar(); } };
  const start = () => { const k = K(); if (inside()) { k.say('Areas are for levels, not for the inside of a Factory Box', 3); return false; } if (CX.cardClose) CX.cardClose(); k.tool = 'area'; k.toolBar(); k.say('AREAS: drag over part of the map to name and tint it. Tap an area to change it.', 4); return true; };
  const td0 = CX.toolDown; CX.toolDown = (tool, c, e) => { if (tool != 'area') return td0 ? td0(tool, c, e) : false; if (inside()) { stop(); return true; } sel = {a:c, b:c}; return true; };
  const tv0 = CX.toolMove; CX.toolMove = (tool, c) => { if (tool != 'area') return tv0 ? tv0(tool, c) : false; if (sel && c) sel.b = c; return true; };
  const tu0 = CX.toolUp; CX.toolUp = (tool, h) => { if (tool != 'area') { if (tu0) tu0(tool, h); return; } const s = sel, k = K(); sel = null; if (!s) return;
    if (s.a[0] == s.b[0] && s.a[1] == s.b[1]) { const a = at(s.a[0], s.a[1]); if (a && shown()) open(a); else k.say(k.G.arHide ? 'Areas are hidden: "Area list" shows them again' : 'Drag over part of the map to make an area', 2.5); return; }
    const r = add(s.a[0], s.a[1], s.b[0], s.b[1]); if (r.why) { k.say(r.why, 3.5); return; } if (k.G.arHide) hide(false); k.say('Area made (' + r.a[2] + ' x ' + r.a[3] + '). Type a name and pick a colour.', 3); open(r.a); };
  const tw0 = CX.toolDraw; CX.toolDraw = (tool, hover) => { if (tool != 'area') return tw0 ? tw0(tool, hover) : false; const k = K(), g = k.g, ts = k.ts, s = sel || (hover ? {a:hover, b:hover} : null); if (!s) return true;
    const ax = Math.min(s.a[0], s.b[0]), ay = Math.min(s.a[1], s.b[1]), w = Math.abs(s.a[0] - s.b[0]) + 1, h = Math.abs(s.a[1] - s.b[1]) + 1; if (sel) { g.fillStyle = 'rgba(249,191,1,.2)'; g.fillRect(k.ox + ax*ts, k.oy + ay*ts, w*ts, h*ts); }
    g.strokeStyle = '#F9BF01'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(k.ox + ax*ts + 1, k.oy + ay*ts + 1, w*ts - 2, h*ts - 2); g.setLineDash([]); return true; };
  // ---------- the card: the areas of this level; the one being changed has its name box, the colours and Delete ----------
  const open = a => { editing = a || null; asking = null; paint(); };
  const paint = () => CX.panel('Areas', 'areas', (c, el) => { const k = K(), G = k.G, L = list(), FONT = '"Uncut Sans",system-ui,sans-serif';
    const top = el('div', {fontSize:'13px', margin:'4px 0 8px'}, 'Areas of ' + lvName(lvId()) + ': ' + L.length + ' of ' + MAX + '. An area is a named, tinted part of the map. It is only a picture: it costs nothing and changes nothing about how the factory runs.'); top.dataset.arCount = L.length; c.append(top);
    if (inside()) { c.append(el('div', {font:'700 13px ' + FONT, color:'#8a2a1a'}, 'Areas are for levels. Go back out of the Factory Box to see them.')); return; }
    const hb = CX.btn(G.arHide ? 'Show areas on the map' : 'Hide areas on the map', () => { hide(!G.arHide); paint(); }, {background:'#fff'}); hb.dataset.arHide = '1'; if (L.length) c.append(hb);
    if (!L.length) c.append(el('div', {fontSize:'13px', color:'#5a4a2a'}, 'No areas here yet. Tap "Areas" in the tool bar, then drag over part of the map.'));
    L.forEach((a, i) => { const row = el('div', {display:'flex', gap:'10px', alignItems:'flex-start', padding:'9px 0', borderTop:'2px solid ' + INK, marginTop:'9px'}); row.dataset.arRow = i;
      const chip = el('div', {flexShrink:'0', width:'30px', height:'30px', borderRadius:'9px', border:'3px solid ' + INK, background:colOf(a)[1], boxSizing:'border-box'}), col = el('div', {flex:'1', minWidth:'0'});
      if (editing === a) { const inp = el('input', {width:'100%', boxSizing:'border-box', font:'800 15px ' + FONT, padding:'6px 8px', border:'2px solid ' + INK, borderRadius:'10px', marginBottom:'4px'}); inp.value = a[5]; inp.maxLength = NAME_MAX; inp.dataset.arName = i; inp.setAttribute('aria-label', 'Name of this area');
        const done = () => { rename(a, inp.value); open(); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key == 'Enter') done(); else if (e.key == 'Escape') { e.preventDefault(); open(); } };
        const ok = CX.btn('Save name', done, {background:'#D5F367', padding:'5px 10px'}); ok.dataset.arOk = i; col.append(inp, ok);
        const sw = el('div', {display:'flex', flexWrap:'wrap', gap:'6px', margin:'6px 0'}); COLS.forEach((q, ci) => { const on = colOf(a) === q, b = el('button', {width:'36px', height:'36px', borderRadius:'50%', border:'3px solid ' + INK, background:q[1], cursor:'pointer', padding:'0', boxShadow:on ? '0 0 0 3px #EDE9D8, 0 0 0 6px ' + INK : 'none'}); b.dataset.arCol = ci; b.title = q[0]; b.setAttribute('aria-label', q[0] + (on ? ' (picked)' : '')); b.onclick = () => { rename(a, inp.value); recolor(a, ci); paint(); }; sw.append(b); }); col.append(sw);
        const sure = asking === a, db = CX.btn(sure ? 'Really delete?' : 'Delete this area', () => { if (asking !== a) { asking = a; paint(); return; } del(a); k.say('Area deleted', 2); open(); }, {background:sure ? '#a83a3a' : '#fff', color:sure ? '#fff' : INK, padding:'5px 10px'}); db.dataset.arDel = i; col.append(db);
        if (!asking) setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 30); }
      else { const nm = el('div', {font:'900 16px ' + FONT, overflowWrap:'anywhere'}, a[5]); nm.dataset.arN = i; const eb = CX.btn('Change', () => open(a), {background:'#fff', padding:'5px 10px'}); eb.dataset.arEdit = i;
        col.append(nm, el('div', {fontSize:'12px', color:'#5a4a2a', margin:'2px 0 4px'}, a[2] + ' x ' + a[3] + ' tiles · ' + colOf(a)[0]), eb); }
      row.append(chip, col); c.append(row); }); });
  // ---------- the tool bar: Areas (on / off), and the list while it is on ----------
  const be0 = CX.barExtra; CX.barExtra = (bar, tool) => { if (be0) be0(bar, tool); const k = K(); if (inside()) { if (tool == 'area') setTimeout(stop, 0); return; } const on = tool == 'area';
    const mk = (txt, tag, title, fn, lit) => { const b = k.el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'10px', border:'2px solid ' + (lit ? '#F9BF01' : 'transparent'), background:lit ? '#4a3f1a' : '#2a2630', color:'#fff', cursor:'pointer'}, txt); b.dataset[tag] = '1'; b.title = title; b.onclick = () => { fn(); b.blur(); }; bar.append(b); };
    mk(on ? 'Stop areas' : 'Areas', 'areas', on ? 'Leave the Areas tool' : 'Name and tint parts of the map: drag over a part', () => { if (on) stop(); else start(); }, on); if (on) mk('Area list', 'areaList', 'Every area of this level; hide or show them', () => open(), false); };
  // Escape leaves the tool before it closes the game (an open card or a name box takes Escape first)
  const kd = e => { const k = K(); if (!k || !k.ov || e.key != 'Escape' || k.tool != 'area') return; if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (CX.cardOpen && CX.cardOpen()) return; stop(); e.stopImmediatePropagation(); e.preventDefault(); };
  let kdOn = false; const op0 = CX.opened; CX.opened = () => { if (op0) op0(); sel = null; editing = null; if (!kdOn) { kdOn = true; document.addEventListener('keydown', kd, true); } };
  CX.areas = {MAX, NAME_MAX, FAR, COLS, list, at, add, rename, recolor, del, hide, start, stop, open, touch, shown};
})();
