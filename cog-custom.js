// Wilderland Arcade · COG HOLLOW · THE CUSTOM TAB, stage A1 (cog-custom.js, 33o). Jonah's brief of Dec 14 (specs/cog-brief-dec14.md), spec specs/cog-custom.md.
// DESIGNS: a saved copy of a factory (or of a part of one). "Copy all" saves every building of the level you are in, with its settings and Mk, plus the
//   ground and patches under it. "Save to Custom" does the same for the last Copy. The Custom tab lists them: a drawn picture, the name, rename, delete.
// SAVED (only added fields; shared by every level, so NOT in CX.lv.PM): G.cust = {id:{n, w, h, c, ground, nodes, all, from, at}}, G.custN (a counter: ids
//   and default names never repeat). `c` is the buildings PACKED INTO ONE STRING (see enc / dec below): about 17 times smaller in the cloud save than a list
//   of objects for a real factory. Read a design's buildings with CX.cust.cells(id) = [{dx, dy, t, d, mk, +settings}], never from `c` by hand.
//   G.bp gets x0, y0, lv (where the last Copy was taken) and its cells get mk / sv.
//   Size: at most 12 designs AND at most RAW_MAX characters of designs in all, so the cloud save stays under its limit (dev-tests/cog-custom-size.js).
//   A1 only stores designs. Stage A2 measures them (adds `rate`) and places them as Factory Boxes ({t:'box', cu:id}): CX.cust.used already looks for those.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2; if (!CX.K) return;
  const MAX = 12, NAME_MAX = 24, RAW_MAX = 500000, KEEPC = ['f', 's', 'rc', 'os', 'pm', 'io', 'sk', 'sv', 'cu'];
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const locked = () => !(CX.rs && CX.rs('blue'));
  const lvId = () => (CX.lv && CX.lv.cur ? CX.lv.cur() : 'home'), lvName = id => (CX.lv && CX.lv.LV && CX.lv.LV[id] ? CX.lv.LV[id].n : 'Home');
  const all = G => (G.cust && typeof G.cust == 'object' && !Array.isArray(G.cust) ? G.cust : null);
  // ---------- a design's buildings as one string ----------
  // One line a building, in reading order (row by row). A line is  [place@]type.way[Mk][b][{settings}]  where place = dy*w + dx in base 36 (left out when it is
  // the tile right after the one before), type is left out for a belt, way is 0-3, Mk is left out at Mk I, b = the skin 'base', and settings is JSON of the rest.
  // Examples: ".0b" a belt pointing right · "smelt.03b{"rc":0}" a Mk III Smelter · "1a@dock.2" the dock at place 46.
  const HEAD = /^(?:([0-9a-z]+)@)?([A-Za-z0-9_]*)\.(\d)(\d*)(b?)(\{[\s\S]*)?$/;
  const enc = (cells, w) => { let prev = -1; const out = []; for (const c of cells.slice().sort((a, b) => a.dy - b.dy || a.dx - b.dx)) { if (!/^[A-Za-z0-9_]+$/.test(c.t || '')) continue; const i = c.dy*w + c.dx, ex = {}; let any = false;
      for (const q in c) { if (q == 'dx' || q == 'dy' || q == 't' || q == 'd' || q == 'mk' || (q == 'sk' && c.sk == 'base') || c[q] == null) continue; ex[q] = c[q]; any = true; }
      out.push((i == prev + 1 ? '' : i.toString(36) + '@') + (c.t == 'belt' ? '' : c.t) + '.' + (((c.d | 0) % 4 + 4) % 4) + (c.mk > 1 ? Math.floor(c.mk) : '') + (c.sk == 'base' ? 'b' : '') + (any ? JSON.stringify(ex) : '')); prev = i; } return out.join('\n'); };
  const memo = new WeakMap();
  const dec = d => { if (!d || typeof d.c != 'string' || !(d.w > 0)) return []; const m = memo.get(d); if (m && m.c === d.c) return m.cells; const cells = []; let prev = -1;
    for (const tok of d.c ? d.c.split('\n') : []) { const h = HEAD.exec(tok); if (!h) continue; let ex = null; if (h[6]) { try { ex = JSON.parse(h[6]); } catch (e) { continue; } } const i = h[1] ? parseInt(h[1], 36) : prev + 1; prev = i;
      const c = {dx:i % d.w, dy:Math.floor(i/d.w), t:h[2] || 'belt', d:+h[3]}; if (h[4]) c.mk = +h[4]; if (h[5]) c.sk = 'base'; if (ex && typeof ex == 'object') for (const q in ex) if (!(q in c)) c[q] = ex[q]; cells.push(c); }
    memo.set(d, {c:d.c, cells}); return cells; };
  const rawOf = d => (d.c || '').length + (d.ground || '').length + (d.nodes ? JSON.stringify(d.nodes).length : 0);
  const good = d => !!d && typeof d == 'object' && typeof d.c == 'string' && d.w > 0 && d.h > 0;
  const list = () => { const G = K().G, C = all(G) || {}; return Object.keys(C).filter(id => good(C[id])).map(id => Object.assign({id}, C[id], {cells:dec(C[id])})); };
  const cells = id => { const C = all(K().G); return C && good(C[id]) ? dec(C[id]) : []; };
  const raw = () => { const C = all(K().G) || {}; return Object.keys(C).reduce((a, id) => a + (good(C[id]) ? rawOf(C[id]) : 0), 0); };
  const cellOf = (b, ax, ay) => { const c = {dx:b.x - ax, dy:b.y - ay, t:b.t, d:b.d | 0}; for (const q of KEEPC) if (b[q] != null) c[q] = JSON.parse(JSON.stringify(b[q])); if (b.mk > 1) c.mk = b.mk; return c; };
  // the ground (one digit a tile, row by row; '' when it is all plain floor) and the patches under a part of the map
  const under = (ax, ay, w, h) => { const k = K(); let ground = '', plain = true; if (CX.ground) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = CX.ground(ax + x, ay + y) | 0; if (v) plain = false; ground += v; }
    const nodes = k.NODES.filter(n => n[0] >= ax && n[1] >= ay && n[0] < ax + w && n[1] < ay + h).map(n => [n[0] - ax, n[1] - ay, n[2]]); return {ground:plain ? '' : ground, nodes}; };
  const add = d => { const k = K(), G = k.G; if (list().length >= MAX) return {why:'You have ' + MAX + ' designs, the most for now. Delete one in the Custom tab first.'};
    if (CX.custOk) { const why = CX.custOk(d); if (why) return {why}; }   /* 33r: boxes inside boxes go 3 deep at most (cog-box.js) */
    d.c = enc(d.cells, d.w); delete d.cells; if (raw() + rawOf(d) > RAW_MAX) return {why:'Your designs together would be too big to save safely. Delete one in the Custom tab first.'};
    if (!all(G)) { if (G.cust != null) G.custBad = G.cust;   /* something unreadable is put aside, never thrown away */ G.cust = {}; } G.custN = (G.custN | 0) + 1; let id = 'c' + G.custN; while (G.cust[id]) { G.custN++; id = 'c' + G.custN; }
    d.n = 'Custom ' + G.custN; d.from = lvId(); d.at = Date.now(); G.cust[id] = d; k.save(); return {id}; };
  // COPY ALL: every building of the level you are in (docks too: what reaches a dock is what a Factory Box will hand out), cut to the part that is built on
  const copyAll = () => { const k = K(), bs = Object.values(k.G.b).filter(b => b && k.BD[b.t]); if (bs.filter(b => b.t != 'dock').length < 1) return {why:'Build something first: there is only the Truck Dock here'};
    let ax = 99, ay = 99, bx = 0, by = 0; for (const b of bs) { ax = Math.min(ax, b.x); ay = Math.min(ay, b.y); bx = Math.max(bx, b.x); by = Math.max(by, b.y); }
    const w = bx - ax + 1, h = by - ay + 1, cells = bs.sort((a, b) => a.y - b.y || a.x - b.x).map(b => cellOf(b, ax, ay)); return add(Object.assign({w, h, cells, all:1}, under(ax, ay, w, h))); };
  // SAVE TO CUSTOM: the last Copy (cog-blueprint.js keeps one in G.bp). The ground and patches come along while you are still in the level it was copied in.
  const fromCopy = () => { const k = K(), G = k.G, bp = G.bp; if (!bp || !Array.isArray(bp.cells) || !bp.cells.length) return {why:'Copy something first: Copy, then drag over it'};
    const here = bp.x0 != null && bp.lv == lvId(), u = here ? under(bp.x0, bp.y0, bp.w, bp.h) : {ground:'', nodes:[]}; return add({w:bp.w, h:bp.h, cells:JSON.parse(JSON.stringify(bp.cells)).filter(c => c && c.dx >= 0 && c.dy >= 0 && c.dx < bp.w), ground:u.ground, nodes:u.nodes}); };
  // a Copy remembers where it was taken and each machine's Mk (stamping still starts at Mk I: cog-blueprint.js only reads its own fields)
  const bc = CX.bpCopy; if (bc) CX.bpCopy = (x0, y0, x1, y1) => { const n = bc(x0, y0, x1, y1); try { const k = K(), G = k.G, bp = G.bp, ax = Math.min(x0, x1), ay = Math.min(y0, y1); if (bp && n) { bp.x0 = ax; bp.y0 = ay; bp.lv = lvId();
      for (const c of bp.cells) { const b = G.b[k.key(ax + c.dx, ay + c.dy)]; if (!b) continue; if (b.mk > 1) c.mk = b.mk; if (b.sv != null) c.sv = b.sv; } } } catch (e) {} return n; };
  const rename = (id, name) => { const k = K(), C = all(k.G); if (!C || !C[id]) return false; const n = String(name == null ? '' : name).replace(/\s+/g, ' ').trim().slice(0, NAME_MAX); if (!n) return false; C[id].n = n; k.save(); return true; };
  // how many Factory Boxes of this design stand somewhere (this level, the other levels, inside other designs). A design in use cannot be deleted.
  const used = id => { const G = K().G, cnt = bs => Object.values(bs || {}).filter(b => b && b.t == 'box' && b.cu == id).length; let n = cnt(G.b);
    for (const m of Object.values((G.lv && G.lv.maps) || {})) n += cnt(m && m.b); for (const d of list()) if (d.id != id && d.c.includes('box.')) n += d.cells.filter(c => c.t == 'box' && c.cu == id).length; if (CX.custUsed) n += CX.custUsed(id, cnt) | 0;   /* 33q: the level you left to go inside a box (cog-subfactory.js) */ return n; };
  const del = id => { const k = K(), C = all(k.G); if (!C || !C[id]) return 'That design is gone already'; const n = used(id); if (n) return 'Still placed ' + n + ' time' + (n == 1 ? '' : 's') + '. Remove those Factory Boxes first.'; delete C[id]; k.save(); return ''; };
  const partsCost = d => d.cells.reduce((a, c) => a + ((K().BD[c.t] || {}).cost || 0), 0);
  // ---------- the drawn picture of a design: its ground, patches, belts and machines seen from above ----------
  const COL = {belt:'#756e80', gath:'#5a8a5a', smelt:'#a8503a', press:'#6a6a8a', wire:'#b8863a', asm:'#7a4aa8', dock:'#2f6f9f', dock2:'#3f8f6f'}, GCOL = ['', '#7a7480', '#3f6a3a', '#2f5a78', '#454b3c', '#645440'];
  const draw = (cv, d, maxW, maxH) => { const k = K(), dpr = window.devicePixelRatio || 1; maxW = maxW || 132; maxH = maxH || 84; const s = Math.max(2, Math.min(14, Math.floor(Math.min((maxW - 8)/d.w, (maxH - 8)/d.h)))), W = d.w*s + 8, H = d.h*s + 8;
    cv.width = W*dpr; cv.height = H*dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineJoin = 'round'; g.lineCap = 'round';
    const box = () => { g.beginPath(); const r = 5, x = 1.5, y = 1.5, w = W - 3, h = H - 3; g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    box(); g.fillStyle = '#2a2630'; g.fill(); g.save(); box(); g.clip(); g.translate(4, 4);
    if (d.ground) for (let i = 0; i < d.ground.length; i++) { const v = +d.ground[i]; if (!v || !GCOL[v]) continue; g.fillStyle = GCOL[v]; g.fillRect((i % d.w)*s, Math.floor(i/d.w)*s, s, s); }
    for (const n of d.nodes || []) { g.fillStyle = (k.IT[n[2]] || {}).c || '#999'; g.beginPath(); g.arc((n[0] + .5)*s, (n[1] + .5)*s, Math.max(1, s*.36), 0, TAU); g.fill(); }
    for (const c of d.cells) { const x = c.dx*s, y = c.dy*s, belt = c.t == 'belt', col = COL[c.t] || (k.BD[c.t] && k.BD[c.t].col) || '#8a8490', p = belt || s < 5 ? 0 : 1; g.fillStyle = col; g.fillRect(x + p, y + p, s - 2*p, s - 2*p);
      if (belt && s >= 7) { const [dx, dy] = k.DIRS[c.d] || [1, 0], cx = x + s/2, cy = y + s/2; g.strokeStyle = '#e8c878'; g.lineWidth = Math.max(1, s*.12); g.beginPath(); g.moveTo(cx - dx*s*.25, cy - dy*s*.25); g.lineTo(cx + dx*s*.25, cy + dy*s*.25); g.stroke(); }
      else if (!belt && s >= 5) { g.strokeStyle = '#121313'; g.lineWidth = s >= 9 ? 1.5 : 1; g.strokeRect(x + p, y + p, s - 2*p, s - 2*p); if (s >= 9) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + p + 1.5, y + p + 1.5, s - 2*p - 3, Math.max(1, s*.16)); } } }
    g.restore(); box(); g.strokeStyle = '#121313'; g.lineWidth = 3; g.stroke(); return cv; };
  // ---------- the Custom tab ----------
  let editing = null, asking = null;
  const open = edit => { editing = edit || null; asking = null; paint(); };
  const paint = () => CX.panel('Custom', 'custom', (c, el) => { const k = K(), G = k.G, L = list(), lk = locked();
    const top = el('div', {fontSize:'13px', margin:'4px 0 8px'}, 'Your saved designs: ' + L.length + ' of ' + MAX + '. A design is a copy of a factory, or of a part of one, with every setting and Mk.'); top.dataset.cuCount = L.length; c.append(top);
    if (lk) c.append(el('div', {fontSize:'13px', color:'#8a2a1a', font:'700 13px "Uncut Sans",system-ui,sans-serif', marginBottom:'8px'}, 'Research the Blueprint Table first (Research button) to save designs.'));
    else { const b1 = CX.btn('Copy all of ' + lvName(lvId()), () => saveNew(copyAll()), {background:'#D5F367'}); b1.dataset.cuAll = '1'; c.append(b1);
      if (G.bp && G.bp.cells && G.bp.cells.length) { const b2 = CX.btn('Save my last Copy (' + G.bp.w + ' x ' + G.bp.h + ')', () => saveNew(fromCopy()), {background:'#fff'}); b2.dataset.cuBp = '1'; c.append(el('span', null, ' '), b2); } }
    if (!L.length) c.append(el('div', {fontSize:'13px', marginTop:'10px', color:'#5a4a2a'}, 'Nothing saved yet. "Copy all" saves the whole factory of the level you are in. To save a part, use Copy, drag over it, then "Save to Custom".'));
    for (const d of L) { const row = el('div', {display:'flex', gap:'10px', alignItems:'flex-start', padding:'9px 0', borderTop:'2px solid #121313', marginTop:'9px'}); row.dataset.cuRow = d.id;
      const pic = draw(el('canvas', {flexShrink:'0', display:'block'}), d); pic.dataset.cuPic = d.id; const col = el('div', {flex:'1', minWidth:'0'});
      if (editing == d.id) { const inp = el('input', {width:'100%', boxSizing:'border-box', font:'800 15px "Uncut Sans",system-ui,sans-serif', padding:'6px 8px', border:'2px solid #121313', borderRadius:'10px', marginBottom:'4px'}); inp.value = d.n; inp.maxLength = NAME_MAX; inp.dataset.cuName = d.id; inp.setAttribute('aria-label', 'Name of this design');
        const done = () => { rename(d.id, inp.value); open(); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key == 'Enter') done(); else if (e.key == 'Escape') { e.preventDefault(); open(); } };
        const ok = CX.btn('Save name', done, {background:'#D5F367', padding:'5px 10px'}); ok.dataset.cuOk = d.id; col.append(inp, ok); setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 30); }
      else { const nm = el('div', {font:'900 16px "Uncut Sans",system-ui,sans-serif', overflowWrap:'anywhere'}, d.n); nm.dataset.cuN = d.id; col.append(nm); }
      const parts = d.cells.length, cost = partsCost(d); col.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'2px 0 4px'}, d.w + ' x ' + d.h + ' tiles · ' + fmt(parts) + ' part' + (parts == 1 ? '' : 's') + ' · parts cost ' + fmt(cost) + ' coins' + (d.all ? ' · all of ' + lvName(d.from) : '')));
      if (editing != d.id) { const rb = CX.btn('Rename', () => open(d.id), {background:'#fff', padding:'5px 10px'}); rb.dataset.cuRen = d.id; const sure = asking == d.id;
        const db = CX.btn(sure ? 'Really delete?' : 'Delete', () => { if (asking != d.id) { asking = d.id; editing = null; paint(); return; } const why = del(d.id); asking = null; if (why) k.say(why, 3.5); else k.say('Design deleted', 2); paint(); }, {background:sure ? '#a83a3a' : '#fff', color:sure ? '#fff' : '#121313', padding:'5px 10px'}); db.dataset.cuDel = d.id; col.append(rb, el('span', null, ' '), db); }
      if (CX.custRow && editing != d.id) CX.custRow(d, col, el);   /* 33p: what it makes, its price, Place (cog-box.js) */
      row.append(pic, col); c.append(row); }
    if (CX.custFoot) CX.custFoot(c, el); else c.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'10px', borderTop:'2px solid #121313', paddingTop:'8px'}, 'Coming in a later update: placing a design as a Factory Box, one square that does the work of the whole design.')); });
  const saveNew = r => { const k = K(); if (r.why) { k.say(r.why, 3.5); return; } const d = all(k.G)[r.id]; k.say('Saved as "' + d.n + '" (' + fmt(cells(r.id).length) + ' parts). Type a name for it.', 3.5); open(r.id); };
  // ---------- the tool bar: the Custom tab next to the tool groups; Copy all (and Save to Custom after a Copy) next to Copy / Paste ----------
  const be = CX.barExtra; CX.barExtra = (bar, tool) => { if (be) be(bar, tool); const k = K(), G = k.G, el = k.el;
    const pill = el('button', {font:'900 12px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'999px', border:'2px solid #64CDF5', background:'transparent', color:'#fff', cursor:'pointer'}, 'Custom'); pill.dataset.custom = '1'; pill.title = 'Your saved designs'; pill.onclick = () => { open(); pill.blur(); };
    const gs = bar.querySelectorAll ? bar.querySelectorAll('[data-grp]') : []; if (gs.length && gs[gs.length - 1].after) gs[gs.length - 1].after(pill); else if (bar.prepend) bar.prepend(pill); else bar.append(pill);
    if (locked()) return; const mk = (txt, tag, title, fn) => { const b = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'10px', border:'2px solid transparent', background:'#24485a', color:'#fff', cursor:'pointer'}, txt); b.dataset[tag] = '1'; b.title = title; b.onclick = () => { fn(); b.blur(); }; bar.append(b); };
    mk('Copy all', 'copyAll', 'Save the whole factory of this level as a design in the Custom tab', () => saveNew(copyAll()));
    if (tool == 'paste' && G.bp && G.bp.cells && G.bp.cells.length) mk('Save to Custom', 'saveCustom', 'Save your copy as a design in the Custom tab', () => saveNew(fromCopy())); };
  CX.openCustom = open;
  CX.cust = {MAX, NAME_MAX, RAW_MAX, list, cells, enc, dec, raw, rawOf, cellOf, under, copyAll, fromCopy, rename, del, used, draw, partsCost, open};
})();
