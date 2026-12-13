// Wilderland Arcade · COG HOLLOW land, terrain and the camera (cog-land.js, 31n, Stage 3 of Jonah's Dec 10 brief).
// The map is 44 x 26 now. The old 22 x 13 is the HOME plot (owned, plain floor, unchanged). Three plots are for sale, each with its own ground:
//   East Ridge (3,000)  rocks and gumdrop-free hills, a small pond; iron, coal, tin, silver, stone
//   Low Marsh (8,000)   a river (water), lots of trees; copper, sand, oil, wood
//   Far Quarry (20,000) sand flats and rocks; silver, oil, stone, iron, copper, coal
// Ground that matters: ROCK blocks building (Remove digs it away: 25 coins, +2 stone in the dock store) · TREE blocks building (Remove chops it: free,
//   +2 wood) · WATER takes only belts (little bridges, 5 coins each) and Water Wheels · HILL: belts on it run at 70% · SAND: machines on it work at 90%.
// Camera: the view fits the land you own. Wheel or pinch to zoom, two fingers or right / middle drag to move, arrow keys to move, the + - Fit buttons.
// Saved: G.plots (ids owned), G.dug {key: 1} (rock dug away / trees chopped), G.dugN.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K;
  const PLAIN = 0, ROCK = 1, TREE = 2, WATER = 3, HILL = 4, SAND = 5, GNAME = ['', 'Rock', 'Tree', 'Water', 'Hill', 'Sand'];
  const PLOTS = [{id:'home', n:'Home', x0:0, y0:0, w:22, h:13, price:0}, {id:'east', n:'East Ridge', x0:22, y0:0, w:22, h:13, price:3000, d:'Rocks to dig, hills, a pond for a Water Wheel; iron, coal, tin, silver and stone.'},
    {id:'marsh', n:'Low Marsh', x0:0, y0:13, w:22, h:13, price:8000, d:'A river (bridges and Water Wheels), lots of trees; copper, sand, oil and wood.'}, {id:'quarry', n:'Far Quarry', x0:22, y0:13, w:22, h:13, price:20000, d:'Sand flats and rocks; silver, oil, stone, iron, copper and coal.'}];
  const NODES3 = [[26, 3, 'iron_ore'], [27, 3, 'iron_ore'], [33, 2, 'coal'], [34, 2, 'coal'], [38, 6, 'tin_ore'], [39, 6, 'tin_ore'], [30, 10, 'silver_ore'], [41, 10, 'stone'],
    [4, 16, 'copper_ore'], [5, 16, 'copper_ore'], [14, 22, 'sand'], [15, 22, 'sand'], [9, 24, 'oil'], [18, 15, 'wood'], [19, 15, 'wood'],
    [26, 17, 'silver_ore'], [27, 17, 'silver_ore'], [35, 21, 'oil'], [36, 21, 'oil'], [40, 15, 'stone'], [31, 24, 'iron_ore'], [24, 22, 'copper_ore'], [42, 23, 'coal'],
    [36, 9, 'water'], [37, 9, 'water'], [16, 19, 'water'], [17, 19, 'water'], [38, 18, 'water'], [39, 18, 'water']];   /* 32o (Jonah: "make at least one [water patch] in every zone"): two water spots each in East Ridge, Low Marsh and Far Quarry */
  let TER = null;
  const hash = (x, y, s) => { let h = (x*374761393 + y*668265263 + s*982451653) | 0; h = (h ^ (h >>> 13))*1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
  const build = () => { const k = K(), W = k.GW, H = k.GH; TER = new Uint8Array(W*H); const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) TER[y*W + x] = v; };
    if (CX.lvTer && CX.lvTer(set, hash, W, H)) return;   /* 33e: another level's ground (cog-levels.js) */
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (x < 22 && y < 13) continue; const r = hash(x, y, 7), r2 = hash(x, y, 31);
      if (y < 13) { set(x, y, r < .16 ? ROCK : r2 < .18 ? HILL : PLAIN); }                               // East Ridge
      else if (x < 22) { set(x, y, r < .2 ? TREE : PLAIN); }                                                 // Low Marsh
      else { set(x, y, r < .14 ? ROCK : r2 < .45 ? SAND : PLAIN); } }                                        // Far Quarry
    for (let y = 4; y <= 6; y++) for (let x = 31; x <= 33; x++) set(x, y, WATER);                          // the East Ridge pond
    for (let y = 13; y < 26; y++) { const cx = 9 + Math.round(Math.sin(y*.55)*2); set(cx, y, WATER); set(cx + 1, y, WATER); }   // the Low Marsh river (top to bottom)
    for (const [x, y] of NODES3) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (TER[(y + dy)*W + x + dx] != WATER || (!dx && !dy)) set(x + dx, y + dy, PLAIN);   // patches stay clear
    for (let x = 22; x < 26; x++) for (let y = 4; y <= 8; y++) set(x, y, PLAIN); for (let y = 13; y < 17; y++) for (let x = 15; x < 22; x++) set(x, y, PLAIN);   // a clear way in from home
  };
  CX.terBuild = build;
  const owned = G => G.plots || ['home'];
  const plotAt = (x, y) => PLOTS.find(p => x >= p.x0 && y >= p.y0 && x < p.x0 + p.w && y < p.y0 + p.h);
  CX.plotAt = plotAt; CX.PLOTS = PLOTS;
  CX.ownsAt = (x, y) => { const p = plotAt(x, y); return !!p && owned(K().G).includes(p.id); };
  CX.ground = (x, y) => { if (!TER) build(); const k = K(); if (x < 0 || y < 0 || x >= k.GW || y >= k.GH) return ROCK; const i = y*k.GW + x; return k.G && k.G.dug && k.G.dug[i] ? PLAIN : TER[i]; };
  CX.G_ = {PLAIN, ROCK, TREE, WATER, HILL, SAND};
  // ---------- rules ----------
  CX.landWhy = (t, x, y, b) => { if (!CX.ownsAt(x, y)) return 'Buy this land first: tap it'; const v = CX.ground(x, y);
    if (v == ROCK) return 'Rock: dig it away with Remove (25 coins)'; if (v == TREE) return 'A tree: chop it with Remove (you get wood)';
    if (v == WATER) return t == 'belt' || t == 'wheel' ? '' : 'Only belts (little bridges) and Water Wheels go on water';
    if (t == 'wheel') return 'A Water Wheel has to go on water'; return ''; };
  CX.costAt = (t, x, y) => t == 'belt' && CX.ground(x, y) == WATER ? 5 : t == 'dep' && CX.depCost ? CX.depCost() : K().BD[t].cost;
  const bs0 = CX.beltSp; CX.beltSp = b => (bs0 ? bs0(b) : 1)*(CX.ground(b.x, b.y) == HILL ? .7 : 1);
  const sp0 = CX.spd; CX.spd = b => (sp0 ? sp0(b) : 1)*(CX.ground(b.x, b.y) == SAND && b.t != 'belt' ? .9 : 1);
  CX.digLand = (x, y) => { const k = K(), G = k.G; if (!CX.ownsAt(x, y)) return; const v = CX.ground(x, y); if (v != ROCK && v != TREE) return; if (v == ROCK && G.coins < 25) { k.say('Digging a rock costs 25 coins'); return; }
    if (v == ROCK) G.coins -= 25; G.dug = G.dug || {}; G.dug[y*k.GW + x] = 1; G.dugN = (G.dugN || 0) + 1; const got = v == ROCK ? 'stone' : 'wood'; G.store = G.store || {}; G.store[got] = (G.store[got] || 0) + 2; k.say(v == ROCK ? 'Rock dug away: +2 stone in the dock store' : 'Tree chopped: +2 wood in the dock store', 2); };
  CX.buy = id => { const k = K(), G = k.G, p = PLOTS.find(q => q.id == id); if (!p || owned(G).includes(id)) return 'Already yours'; if (G.coins < p.price) return 'Not enough coins (' + p.price.toLocaleString('en-US') + ' needed)'; G.coins -= p.price; G.plots = owned(G).concat(id); cam.fit = 1; k.layout(); k.save(); return ''; };
  CX.tapLand = (x, y) => { const p = plotAt(x, y); if (!p || CX.ownsAt(x, y) || !CX.panel) return false; CX.panel(p.n + ' (for sale)', 'land', (c, el) => { c.append(el('p', {margin:'6px 0'}, p.d)); c.append(el('p', {margin:'6px 0', font:'800 15px "Uncut Sans",system-ui,sans-serif'}, 'Price: ' + p.price.toLocaleString('en-US') + ' coins'));
    const b = CX.btn('Buy ' + p.n, () => { const why = CX.buy(p.id); if (why) K().say(why); else { K().say(p.n + ' is yours!', 3); CX.cardClose(); } }); b.dataset.buy = p.id; c.append(b); }); return true; };
  // ---------- drawing the ground ----------
  CX.floor = (x, y, px, py) => { const v = CX.ground(x, y), k = K(), g = k.g, ts = k.ts, own = CX.ownsAt(x, y); if (v == PLAIN && own) return false;
    const base = (x + y) % 2 ? '#3a3540' : '#36313c'; g.fillStyle = v == WATER ? '#2f5a78' : v == SAND ? ((x + y) % 2 ? '#6a5a44' : '#645440') : v == HILL ? ((x + y) % 2 ? '#4a5040' : '#454b3c') : base; g.fillRect(px, py, ts, ts);
    const cx = px + ts/2, cy = py + ts/2;
    if (v == ROCK) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, cy + ts*.22, ts*.38, ts*.12, 0, 0, TAU); g.fill(); g.fillStyle = '#7a7480'; g.beginPath(); g.moveTo(cx - ts*.36, cy + ts*.2); g.lineTo(cx - ts*.22, cy - ts*.18); g.lineTo(cx + ts*.06, cy - ts*.3); g.lineTo(cx + ts*.34, cy - ts*.05); g.lineTo(cx + ts*.32, cy + ts*.22); g.closePath(); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(cx - ts*.14, cy - ts*.16, ts*.18, ts*.06); }
    else if (v == TREE) { g.fillStyle = '#5a3a22'; g.fillRect(cx - ts*.05, cy, ts*.1, ts*.32); k.circ(cx, cy - ts*.06, ts*.3, '#3f6a3a'); k.circ(cx - ts*.1, cy - ts*.14, ts*.12, '#5a8a4a'); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy - ts*.06, ts*.3, 0, TAU); g.stroke(); }
    else if (v == WATER) { const t = k.now(); g.strokeStyle = 'rgba(200,230,255,.35)'; g.lineWidth = 1.5; const o = (t*8 + x*5 + y*3) % ts; g.beginPath(); g.moveTo(px + 4, py + o); g.quadraticCurveTo(cx, py + o - 4, px + ts - 4, py + o); g.stroke(); }
    else if (v == HILL) { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(cx, cy + ts*.1, ts*.42, ts*.3, 0, Math.PI, 0); g.fill(); }
    else if (v == SAND) { g.fillStyle = 'rgba(255,230,180,.25)'; for (let i = 0; i < 4; i++) g.fillRect(px + ((x*7 + i*11) % 26) + 3, py + ((y*5 + i*9) % 26) + 3, 2, 2); }
    return true; };
  // land for sale: dark over it, with its name and price
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); const k = K(), g = k.g, ts = k.ts, G = k.G;
    for (const p of PLOTS) { if (owned(G).includes(p.id)) continue; const px = k.ox + p.x0*ts, py = k.oy + p.y0*ts; g.fillStyle = 'rgba(18,15,22,.62)'; g.fillRect(px, py, p.w*ts, p.h*ts); g.strokeStyle = 'rgba(249,191,1,.6)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.strokeRect(px + 1, py + 1, p.w*ts - 2, p.h*ts - 2); g.setLineDash([]);
      g.fillStyle = '#F9BF01'; g.font = '900 ' + Math.max(12, Math.round(ts*.55)) + 'px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(p.n.toUpperCase() + ' · FOR SALE', px + p.w*ts/2, py + p.h*ts/2); g.font = '700 ' + Math.max(10, Math.round(ts*.36)) + 'px "Uncut Sans",system-ui,sans-serif'; g.fillStyle = '#fff'; g.fillText(p.price.toLocaleString('en-US') + ' coins · tap to buy', px + p.w*ts/2, py + p.h*ts/2 + ts*.6); } };
  // ---------- the camera ----------
  const cam = {z:1, px:0, py:0, fit:1};
  CX.cam = cam;
  CX.view = (W, H) => { const G = K().G, ps = PLOTS.filter(p => owned(G).includes(p.id)); let x0 = 99, y0 = 99, x1 = 0, y1 = 0; for (const p of ps) { x0 = Math.min(x0, p.x0); y0 = Math.min(y0, p.y0); x1 = Math.max(x1, p.x0 + p.w); y1 = Math.max(y1, p.y0 + p.h); }
    if (cam.fit) { cam.z = 1; cam.px = 0; cam.py = 0; cam.fit = 0; } return {x0, y0, w:x1 - x0, h:y1 - y0, z:cam.z, px:cam.px, py:cam.py, top:CX.barBottom && CX.barBottom() ? CX.barBottom() + 4 : 56}; };
  const zoom = (f, sx, sy) => { const k = K(), wx = (sx - k.ox)/k.ts, wy = (sy - k.oy)/k.ts; cam.z = Math.max(.6, Math.min(3, cam.z*f)); k.layout(); cam.px += sx - (k.ox + wx*k.ts); cam.py += sy - (k.oy + wy*k.ts); k.layout(); };   // the point under (sx, sy) stays put
  const pan = (dx, dy) => { cam.px += dx; cam.py += dy; K().layout(); };
  CX.zoom = zoom; CX.pan = pan;
  // pointers: two fingers (pinch + move) or a right / middle drag move the view; one finger or the left button builds as before
  const ptr = new Map(); let pinch = null, mdrag = null;
  CX.viewBusy = e => !!(pinch || mdrag || ptr.size > 1 || (e && e.type == 'pointerdown' && e.button > 0));
  const hookCanvas = cv => { if (!cv || cv.__cogLand) return; cv.__cogLand = 1;
    cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, {x:e.clientX, y:e.clientY}); if (e.button == 1 || e.button == 2) { mdrag = {x:e.clientX, y:e.clientY}; e.preventDefault(); } if (ptr.size == 2) { const [a, b] = [...ptr.values()]; pinch = {d:Math.hypot(a.x - b.x, a.y - b.y), cx:(a.x + b.x)/2, cy:(a.y + b.y)/2}; K().cancelDrag(); } }, true);
    cv.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, {x:e.clientX, y:e.clientY}); const r = cv.getBoundingClientRect();
      if (mdrag) { pan(e.clientX - mdrag.x, e.clientY - mdrag.y); mdrag = {x:e.clientX, y:e.clientY}; return; }
      if (pinch && ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x)/2, cy = (a.y + b.y)/2; pan(cx - pinch.cx, cy - pinch.cy); if (pinch.d > 10) zoom(d/pinch.d, cx - r.left, cy - r.top); pinch = {d, cx, cy}; } }, true);
    const end = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch = null; if (!ptr.size) mdrag = null; };
    cv.addEventListener('pointerup', end, true); cv.addEventListener('pointercancel', end, true); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : 1/1.12, e.clientX - r.left, e.clientY - r.top); }, {passive:false}); };
  let keysOn = false; const onKey = e => { const k = K(); if (!k || !k.ov) return; const step = k.ts*2;   /* 31u: arrow keys pan with a card open too */
    if (e.key == 'ArrowLeft') pan(step, 0); else if (e.key == 'ArrowRight') pan(-step, 0); else if (e.key == 'ArrowUp') pan(0, step); else if (e.key == 'ArrowDown') pan(0, -step); else if (e.key == '+' || e.key == '=') zoom(1.15, k.cv.clientWidth/2, k.cv.clientHeight/2); else if (e.key == '-' || e.key == '_') zoom(1/1.15, k.cv.clientWidth/2, k.cv.clientHeight/2); else return; e.preventDefault(); };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(); hookCanvas(k.cv); if (!keysOn) { keysOn = true; document.addEventListener('keydown', onKey); } cam.fit = 1; k.layout();
    // the view buttons (top right, under the coins line)
    const box = k.el('div', {position:'absolute', left:'10px', right:'10px', top:'54px', display:'flex', gap:'4px', zIndex:'2', flexWrap:'wrap', justifyContent:'flex-end'}); box.dataset.view = '1'; CX.btnBar = box;   /* one bar for every button (Stage 4 adds its own), under the coins line */
    const mk = (txt, title, on, id) => { const b = k.el('button', {font:'900 14px "Uncut Sans",system-ui,sans-serif', minWidth:'34px', height:'32px', borderRadius:'10px', border:'2px solid #121313', background:'#EDE9D8', color:'#121313', cursor:'pointer'}, txt); b.title = title; b.dataset.v = id; b.onclick = () => { on(); b.blur(); }; box.append(b); };
    mk('+', 'Zoom in (wheel, pinch, +)', () => zoom(1.25, k.cv.clientWidth/2, k.cv.clientHeight/2), 'in'); mk('−', 'Zoom out (wheel, pinch, -)', () => zoom(1/1.25, k.cv.clientWidth/2, k.cv.clientHeight/2), 'out'); mk('Fit', 'Show all your land', () => { cam.fit = 1; k.layout(); }, 'fit');
    if (CX.jamToggle) mk('Jams (J)', 'Show what is stuck and why', () => CX.jamToggle(), 'jam');
    k.ov.append(box); k.layout(); };
  CX.barBottom = () => { const b = CX.btnBar; return b && b.isConnected && b.offsetHeight ? b.offsetTop + b.offsetHeight : 0; };
  const ld = CX.loaded; CX.loaded = G => { if (ld) ld(G); G.plots = G.plots || ['home']; G.dug = G.dug || {}; build(); const k = K(); for (const n of NODES3) if (!k.NODES.some(o => o[0] == n[0] && o[1] == n[1])) k.NODES.push(n); cam.fit = 1; };
  CX.NODES3 = NODES3; CX.GNAME = GNAME;
})();
