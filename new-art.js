// Wilderland Arcade · the painted pictures of the December graphics upgrade (new-art.js, 39r). Jonah's wilderland-arcade-graphics-upgrade.zip, packed into art/new/:
//   cog.webp, trail.webp, mines.webp, snow.webp   sheets of 128 px cells, 8 across, in the order of NAMES below      cover-*.webp   the cabinet covers
// Used by cog-hollow.js, cog-belts.js, cog-pipes.js, cog-fyard.js, games-td.js, games-idle.js and games-more3.js (Snowball Showdown).
// WLArt.draw(g, sheet, name, cx, cy, size, tint) draws a picture centred on (cx, cy) and answers true, or false while its sheet is still loading (then the game draws
// what it always drew, so nothing depends on these files). NO LAG: each picture is scaled once per size into a small stamp, and only the stamp is drawn each frame.
(function () {
  'use strict';
  const NAMES = {
    cog:'assembler belt bin blender boiler circuit-bench filter-splitter freight-yard furnace gatherer gear-press glassworks grand-assembler heater ignonite-core-forge ignonite-crucible ignonite-crusher ignonite-drawing-mill lathe merger multifunnel ore-ignonite picker-arm pipe-tap pipe-tunnel pipe pump selling-dock smelter sorter splitter storage-chest teleport-pad tunnel water-wheel wire-mill',
    trail:'archer beehive boulder camp frost geyser gold-pan hawk-nest lantern lightning sky-net spirit-bell spirit-totem sunbeam toxic-shroom bull-moose ghost grizzly phantom-king slime stone-golem wraith',
    mines:'dot-mole lantern minecart miner-l1 miner-l2 miner-l3 miner-l4 ore-copper ore-crystal ore-gold ore-topsoil pickaxe',
    snow:'hero-duck hero-idle hero-roll hero-throw ice-wall rival-idle rival-throw snow-pile'};
  const IDX = {}; Object.keys(NAMES).forEach(s => { IDX[s] = {}; NAMES[s].split(' ').forEach((n, i) => { IDX[s][n] = i; }); });
  // Cog Hollow building id > picture
  const COG = {gath:'gatherer', smelt:'smelter', press:'gear-press', wire:'wire-mill', asm:'assembler', dock:'selling-dock', dock2:'selling-dock', split:'splitter', merge:'merger', filt:'filter-splitter', sort:'sorter', tunnel:'tunnel', chest:'storage-chest', bin:'bin', funnel:'multifunnel', furnace:'furnace', blend:'blender', lathe:'lathe', glass:'glassworks', circuit:'circuit-bench', grand:'grand-assembler', boiler:'boiler', wheel:'water-wheel', heater:'heater', depot:'teleport-pad', ign_crush:'ignonite-crusher', ign_cruc:'ignonite-crucible', ign_draw:'ignonite-drawing-mill', ign_core:'ignonite-core-forge', fyard:'freight-yard', pump:'pump', ptap:'pipe-tap', ptun:'pipe-tunnel'};
  const COG_ICON = Object.assign({belt:'belt', pipe:'pipe', arm:'picker-arm'}, COG);   // tool buttons: belts, pipes and the arm bend, join and move, so on the floor the game still draws them
  const SH = {}, ST = new Map(), CELL = 128;
  const load = s => { let o = SH[s]; if (o) return o; o = SH[s] = {im:null, cbs:[]}; const im = new Image(); im.onload = () => { const go = b => { o.im = b || im; o.cbs.splice(0).forEach(f => { try { f(); } catch (e) {} }); }; if (window.createImageBitmap) createImageBitmap(im).then(go, () => go()); else go(); };
    im.onerror = () => { setTimeout(() => { if (!o.im) delete SH[s]; }, 30000); }; im.src = 'art/new/' + s + '.webp?v=' + (window.WL_BUILD || ''); return o; };
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  // repaint the green (hero) or red (rival) clothes of a figure in another colour, keeping the painted light and shade
  const repaint = (x, n, name, tint, h) => { const d = x.getImageData(0, 0, n, h || n), p = d.data, t = hex(tint), red = name.startsWith('rival'); for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 8) continue; const r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 40 || mx - mn < mx*.28) continue;
      const ok = red ? r == mx && g < r*.5 && b < r*.55 : g == mx && r < g*.8 && b < g*.92; if (!ok) continue; const v = mx/(red ? 205 : 145); for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, v <= 1 ? t[c]*v : t[c] + (255 - t[c])*(v - 1)*.8); } x.putImageData(d, 0, 0); };
  const stamp = (s, name, px, tint) => { const o = load(s), i = IDX[s] && IDX[s][name]; if (!o.im || i == null) return null; px = Math.max(8, Math.min(256, Math.ceil(px/4)*4)); const key = s + name + px + (tint || ''); let c = ST.get(key); if (c) return c;
    if (ST.size > 500) ST.clear(); c = document.createElement('canvas'); c.width = c.height = px; let src = o.im, sx = (i % 8)*CELL, sy = (i >> 3)*CELL;
    if (tint) { const t = document.createElement('canvas'); t.width = t.height = CELL; const tx = t.getContext('2d', {willReadFrequently:true}); tx.drawImage(src, sx, sy, CELL, CELL, 0, 0, CELL, CELL); try { repaint(tx, CELL, name, tint); } catch (e) {} src = t; sx = sy = 0; }
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, sx, sy, CELL, CELL, 0, 0, px, px); ST.set(key, c); return c; };
  const draw = (g, s, name, cx, cy, size, tint) => { const m = g.getTransform ? g.getTransform() : {a:1, b:0}, c = stamp(s, name, size*(Math.hypot(m.a, m.b) || 1), tint); if (!c) return false; g.drawImage(c, cx - size/2, cy - size/2, size, size); return true; };
  const when = (s, f) => { const o = load(s); if (o.im) f(); else o.cbs.push(f); };
  const icon = (s, name, px) => { const c = stamp(s, name, px*(window.devicePixelRatio || 1)); if (!c) return null; const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; e.getContext('2d').drawImage(c, 0, 0); e.style.cssText = 'width:' + px + 'px;height:' + px + 'px;display:block;flex:none;pointer-events:none'; e.setAttribute('aria-hidden', 'true'); return e; };
  // MOVING PICTURES (39u, Jonah's Wilderland-Giant-V2 pack): art/new/mv-<name>.webp, 96 px cells, 8 across: row 0 = the loop (walk, dig), row 1 = six frames of falling over.
  // MV: [scale, x, y] so that the first frame lies exactly on the still picture of the same name. anim() answers false until the sheet has loaded.
  const MV = {'grizzly': [0.909, 0.005, 0.008], 'bull-moose': [0.869, 0.0, 0.0], 'wraith': [0.884, -0.003, 0.019], 'phantom-king': [0.861, 0.0, 0.013], 'stone-golem': [0.915, 0.0, 0.015], 'ghost': [0.838, 0.0, 0.01], 'slime': [0.995, 0.0, 0.008], 'miner-l1': [0.979, 0.01, 0.032], 'miner-l2': [0.91, -0.007, 0.032], 'miner-l3': [0.888, -0.008, 0.03], 'miner-l4': [0.889, -0.005, 0.038], 'hero-walk': [0.886, -0.005, 0.018], 'rival-walk': [0.886, 0.007, 0.017], 'dot-mole': [0.892, 0.006, 0.021]}, MS = {};
  const anim = (g, name, row, n, cx, cy, size, tint) => { const m = MV[name]; if (!m) return false; let o = MS[name]; if (!o) { o = MS[name] = {im:null}; const im = new Image(); im.onload = () => { if (window.createImageBitmap) createImageBitmap(im).then(b => { o.im = b; }, () => { o.im = im; }); else o.im = im; }; im.src = 'art/new/mv-' + name + '.webp?v=' + (window.WL_BUILD || ''); }
    if (!o.im) return false; let pic = o.im; if (tint) { o.t = o.t || {}; pic = o.t[tint]; if (!pic) { if (Object.keys(o.t).length > 24) o.t = {}; pic = o.t[tint] = document.createElement('canvas'); pic.width = 768; pic.height = 96; const x = pic.getContext('2d', {willReadFrequently:true}); x.drawImage(o.im, 0, 0); try { repaint(x, 768, name, tint, 96); } catch (e) {} } }
    const d = size*m[0], c = row ? Math.max(0, Math.min(5, n)) : ((n % 8) + 8) % 8; g.drawImage(pic, c*96, row*96, 96, 96, cx - d*(.5 + m[1]), cy - d*(.5 + m[2]), d, d); return true; };
  const COV = {td:'trailhead-defense', idle:'deep-mines', fishing:'fishing-hole', snowball:'snowball-showdown'};
  window.WLArt = {anim, MV, draw, stamp, when, icon, COG, COG_ICON, names:NAMES, ready:s => !!load(s).im, cover:id => COV[id] ? 'art/new/cover-' + COV[id] + '.webp' : ''};
})();
