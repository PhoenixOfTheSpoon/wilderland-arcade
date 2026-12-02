// Wilderland Arcade · Snow Kingdom · ROOMS THAT FILL UP (snow-decor.js) · build 19d
// Jonah (Dec 1): "the inside barely has stuff" → every Camp Cocoa room (and shops, inns, outposts) gets more to look at as it levels up,
// and some rooms show your REAL progress on their walls. Everything here is decoration only: nothing is solid (you can't bump into it),
// nothing gives rewards, nothing is saved. snow-interiors.js calls paint() while it paints a room into its cache, and live() for the
// little moving bits (window light, dust, candle flames).
// Stages: s = 0 below level 3 · 1 at 3+ · 2 at 6+ · 3 at 9+ · 4 at 12 (Royal).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F', WALL = 72;
const stage = lv => lv >= 12 ? 4 : lv >= 9 ? 3 : lv >= 6 ? 2 : lv >= 3 ? 1 : 0;
const hsh = (s, i) => { let h = 2166136261; s = s + ':' + i; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000)/10000; };
const ol = (g, w) => { g.strokeStyle = INK; g.lineWidth = w || 2; g.lineJoin = 'round'; g.lineCap = 'round'; };
const rbox = (g, x, y, w, h, c, r) => { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r == null ? 3 : r); else g.rect(x, y, w, h); g.fill(); ol(g, 1.6); g.stroke(); };
const circ = (g, x, y, r, c, line) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (line !== false) { ol(g, 1.4); g.stroke(); } };
// ---------- colours per room ----------
const THEME = {forge:['#c8643a', '#F9BF01'], forgemax:['#ff8a3c', '#F9BF01'], barracks:['#2f5fd0', '#c8ccd4'], guard:['#2f5fd0', '#F9BF01'], kitchen:['#c9584a', '#e8c27a'], pantry:['#5a8a5a', '#e8c27a'],
  trophy:['#c8102e', '#F9BF01'], shrine:['#8a6ae0', '#9fe8ff'], yard:['#c8102e', '#c8ccd4'], well:['#3f6f8f', '#9fe8ff'], lodge:['#8a3a2a', '#e8c27a'], armory:['#4a7ab0', '#c8ccd4'], maproom:['#a07a3a', '#c8a04a'],
  infirmary:['#c9584a', '#f4efe6'], beacon:['#e08a2a', '#ffd24a'], mine:['#5a5660', '#9fe8ff'], warroom:['#8a1a2a', '#F9BF01'], hall:['#2f5fd0', '#F9BF01'], vault:['#6a3ab0', '#F9BF01'], keep:['#2f5fd0', '#F9BF01'],
  shop:['#5a8a5a', '#e8c27a'], inn:['#8a3a2a', '#e8c27a'], outpost:['#4a5a80', '#c8ccd4'], cocoa:['#7a4a2a', '#f4c890'], library:['#3a5a8a', '#c8a04a'], bakery:['#c8102e', '#f4c890'], museum:['#2f5fd0', '#c8ccd4']};
// ---------- small wall pieces (drawn centred on x, top band of the back wall) ----------
const W_ = {
  frame:(g, x, y, c, k) => { rbox(g, x - 15, y - 11, 30, 22, '#c8a04a', 2); g.fillStyle = ['#bcd9ea', '#d8e6f0', '#f0d9b5'][k % 3]; g.fillRect(x - 11, y - 7, 22, 14); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 11, y + 7); g.quadraticCurveTo(x - 3, y - 2, x + 3, y + 2); g.quadraticCurveTo(x + 7, y - 3, x + 11, y + 7); g.closePath(); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 2, y + 3); g.lineTo(x + 1, y - 4); g.lineTo(x + 4, y + 3); g.fill(); },
  crest:(g, x, y, c, k, c2) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 10, y - 11); g.lineTo(x + 10, y - 11); g.lineTo(x + 10, y + 1); g.quadraticCurveTo(x + 10, y + 9, x, y + 13); g.quadraticCurveTo(x - 10, y + 9, x - 10, y + 1); g.closePath(); g.fill(); ol(g, 1.6); g.stroke(); g.fillStyle = c2; g.fillRect(x - 2, y - 8, 4, 16); g.fillRect(x - 7, y - 3, 14, 4); },
  sconce:(g, x, y) => { rbox(g, x - 3, y + 2, 6, 10, '#7a6a5a', 2); rbox(g, x - 4, y - 6, 8, 9, '#f4efe6', 2); },
  clock:(g, x, y) => { circ(g, x, y, 11, '#f4efe6'); ol(g, 1.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 7); g.moveTo(x, y); g.lineTo(x + 5, y + 2); g.stroke(); circ(g, x, y, 1.6, INK, false); },
  shelf:(g, x, y, c) => { rbox(g, x - 17, y + 4, 34, 4, '#7a5230', 1); [['#e8c27a', 6], [c, 9], ['#9fe8ff', 7], ['#f4efe6', 8]].forEach(([cc, hh], i) => rbox(g, x - 14 + i*8, y + 4 - hh, 6, hh, cc, 1)); },
  tools:(g, x, y, c, k) => { ol(g, 2.6); g.beginPath(); g.moveTo(x - 10, y + 10); g.lineTo(x + 10, y - 10); g.moveTo(x + 10, y + 10); g.lineTo(x - 10, y - 10); g.stroke(); rbox(g, x - 14, y - 13, 9, 6, k % 2 ? '#8a8f9c' : c, 1); rbox(g, x + 5, y - 13, 9, 6, k % 2 ? '#8a8f9c' : c, 1); },
  herbs:(g, x, y, c) => { ol(g, 1.2); g.beginPath(); g.moveTo(x - 14, y - 9); g.quadraticCurveTo(x, y - 3, x + 14, y - 9); g.stroke(); for (let i = 0; i < 4; i++) { const hx = x - 10 + i*7; g.beginPath(); g.moveTo(hx, y - 6); g.lineTo(hx, y); g.stroke(); circ(g, hx, y + 3, 3, i % 2 ? c : '#7fae5a', false); } },
  map:(g, x, y, c, k) => { rbox(g, x - 16, y - 11, 32, 22, '#f1e6cc', 2); ol(g, 1); g.beginPath(); g.moveTo(x - 12, y + 4); g.quadraticCurveTo(x - 4, y - 8, x + 2, y); g.quadraticCurveTo(x + 8, y + 6, x + 12, y - 4); g.stroke(); circ(g, x + (k % 3 - 1)*7, y - 3, 2, '#c8102e', false); },
  crystal:(g, x, y, c) => { [[-6, 4, 6, 14], [0, 0, 7, 18], [6, 5, 5, 12]].forEach(([dx, dy, w, h]) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + dx, y + dy - h/2 - 4); g.lineTo(x + dx + w/2, y + dy); g.lineTo(x + dx, y + dy + h/2); g.lineTo(x + dx - w/2, y + dy); g.closePath(); g.fill(); ol(g, 1.2); g.stroke(); }); },
  lantern:(g, x, y) => { ol(g, 1.4); g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y - 6); g.stroke(); rbox(g, x - 6, y - 6, 12, 14, '#ffd24a', 3); rbox(g, x - 7, y - 8, 14, 3, '#5a5d6a', 1); },
  plaque:(g, x, y, c, k, c2) => { rbox(g, x - 11, y - 10, 22, 20, '#7a5230', 3); circ(g, x, y - 1, 5.5, c2 || '#F9BF01'); g.fillStyle = '#f4efe6'; g.fillRect(x - 7, y + 5, 14, 2); },
  pennant:(g, x, y, c) => { ol(g, 1.2); g.beginPath(); g.moveTo(x - 6, y - 12); g.lineTo(x - 6, y + 12); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 6, y - 12); g.lineTo(x + 10, y - 6); g.lineTo(x - 6, y); g.closePath(); g.fill(); ol(g, 1.2); g.stroke(); },
  heart:(g, x, y, c) => { rbox(g, x - 12, y - 10, 24, 20, '#f4efe6', 3); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + 6); g.bezierCurveTo(x - 10, y - 1, x - 5, y - 9, x, y - 3); g.bezierCurveTo(x + 5, y - 9, x + 10, y - 1, x, y + 6); g.fill(); },
  window2:(g, x, y) => { rbox(g, x - 9, y - 12, 18, 24, '#bcd9ea', 9); ol(g, 1.2); g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y + 12); g.stroke(); },
  book:(g, x, y, c) => { rbox(g, x - 17, y + 4, 34, 4, '#7a5230', 1); ['#c8102e', c, '#2f5fd0', '#5a8a5a', '#e8c27a'].forEach((cc, i) => rbox(g, x - 15 + i*6.4, y - 8 + (i % 2)*2, 5, 12 - (i % 2)*2, cc, 1)); },
  cup:(g, x, y, c) => { rbox(g, x - 17, y + 4, 34, 4, '#7a5230', 1); for (let i = 0; i < 3; i++) { rbox(g, x - 13 + i*10, y - 5, 7, 9, i == 1 ? '#f4efe6' : c, 2); } }};
// what each kind of room hangs on its walls (first = most common)
const KIT = {forge:['tools', 'frame', 'lantern', 'crest'], forgemax:['tools', 'crest', 'lantern', 'frame'], barracks:['crest', 'frame', 'pennant', 'clock'], guard:['crest', 'pennant', 'tools', 'frame'], kitchen:['herbs', 'cup', 'frame', 'clock'],
  pantry:['herbs', 'shelf', 'cup', 'frame'], trophy:['frame', 'crest', 'pennant'], shrine:['crystal', 'lantern', 'frame'], yard:['pennant', 'crest', 'tools'], well:['lantern', 'frame', 'window2'], lodge:['frame', 'book', 'clock', 'herbs'],
  armory:['crest', 'tools', 'pennant'], maproom:['map', 'frame', 'book', 'clock'], infirmary:['heart', 'herbs', 'shelf', 'frame'], beacon:['lantern', 'map', 'crest'], mine:['crystal', 'tools', 'lantern'], warroom:['map', 'crest', 'pennant'],
  hall:['crest', 'frame', 'pennant', 'clock'], vault:['crest', 'crystal', 'plaque'], keep:['crest', 'frame', 'clock', 'pennant'], shop:['shelf', 'frame', 'herbs', 'clock'], inn:['frame', 'herbs', 'clock', 'book'], outpost:['crest', 'map', 'pennant'],
  cocoa:['cup', 'herbs', 'frame', 'clock'], library:['book', 'map', 'frame', 'clock'], bakery:['cup', 'herbs', 'shelf', 'frame'], museum:['frame', 'crest', 'plaque', 'crystal']};
// ---------- progress shown on the walls (reads the save, never writes it) ----------
const trophies = I => [I.runes >= 3, I.loki, I.bau, I.mau, I.god, I.lit, I.um, I.a1, I.a2, I.a3, I.abyBest > 0, I.endBest > 0, I.raids > 0, I.asc].filter(Boolean).length;
const progress = (kind, I) => { switch (kind) {
  case 'trophy': return {n:trophies(I), piece:'plaque', c2:'#F9BF01'};
  case 'maproom': return {n:Math.min(10, Math.floor((I.explored || 0)/10)), piece:'map'};
  case 'warroom': return {n:Math.min(12, I.raids || 0), piece:'pennant'};
  case 'shrine': return {n:(I.runes || 0) + (I.lit ? 1 : 0) + (I.god ? 1 : 0), piece:'lantern'};
  case 'lodge': return {n:Math.min(12, I.titles || 0), piece:'frame'};
  case 'keep': return {n:Math.min(12, (I.tier || 0) + 1), piece:'crest'};
  case 'armory': return {n:Math.min(8, Math.floor((I.gs || 0)/700)), piece:'crest'};
  case 'museum': return {n:Math.min(16, Math.floor((I.balls || 0)/10)), piece:'plaque', c2:'#9fe8ff'};
  default: return null; } };
// ---------- the paint pass (into the room cache; floor f, room pixels, back wall from y = -72 to 0) ----------
const paint = (g, f, kind, lv, fl, I) => { if (f && f.bare) return;   /* a room that paints all of itself (the cellars): no windows, clocks or pictures */ const s = stage(lv), T = THEME[kind] || ['#2f5fd0', '#F9BF01'], c = T[0], c2 = T[1], kit = KIT[kind] || ['frame', 'clock'];
  const winX = []; { const nW = Math.max(1, Math.floor(f.w/260)); for (let i = 0; i < nW; i++) { const wx = f.w*(i + 1)/(nW + 1) + 90; if (wx <= f.w - 50) winX.push(wx); } }
  const partX = (f.parts || []).map(w => w.x), free = x => winX.every(w => Math.abs(w - x) > 40) && partX.every(w => Math.abs(w - x) > 22);
  // 1. the floor: an inlaid border (3+), a runner from the door (6+), gold edging (12)
  if (s >= 1) { g.strokeStyle = c2; g.globalAlpha = .55; g.lineWidth = 3; g.setLineDash([10, 6]); g.strokeRect(12, 12, f.w - 24, f.h - 24); g.setLineDash([]); g.globalAlpha = 1; }
  if (s >= 2 && fl == 0) { const rw = 56, top = Math.round(f.h*.5); g.fillStyle = c; g.globalAlpha = .82; g.fillRect(f.w/2 - rw/2, top, rw, f.h - top); g.globalAlpha = 1; ol(g, 1.6); g.strokeRect(f.w/2 - rw/2, top, rw, f.h - top); g.strokeStyle = s >= 4 ? '#F9BF01' : c2; g.lineWidth = 2; g.strokeRect(f.w/2 - rw/2 + 5, top + 5, rw - 10, f.h - top - 5); }
  if (s >= 3) for (const [x, y] of [[18, 16], [f.w - 18, 16]]) { rbox(g, x - 5, y - 4, 10, 8, '#7a6a5a', 2); rbox(g, x - 3, y - 14, 6, 10, '#f4efe6', 2); }   // little floor candles in the back corners
  // 2. the wall: a garland (3+), gold trim (9+), snowflake ornaments on the windows (12)
  if (s >= 1) { ol(g, 1.4); for (let x = 0; x < f.w; x += 64) { g.beginPath(); g.moveTo(x + 2, -WALL + 6); g.quadraticCurveTo(x + 32, -WALL + 20, x + 62, -WALL + 6); g.stroke(); circ(g, x + 32, -WALL + 14, 3, hsh(kind, x) < .5 ? c : c2); } }
  if (s >= 3) { g.fillStyle = '#F9BF01'; g.fillRect(0, -WALL, f.w, 3); g.fillRect(0, -4, f.w, 3); }
  if (s >= 4) for (const wx of winX) { g.strokeStyle = '#fff'; g.lineWidth = 1.6; for (const dx of [-14, 14]) { const sx = wx + dx, sy = -WALL + 8; for (let i = 0; i < 3; i++) { const a = i/3*Math.PI; g.beginPath(); g.moveTo(sx - Math.cos(a)*5, sy - Math.sin(a)*5); g.lineTo(sx + Math.cos(a)*5, sy + Math.sin(a)*5); g.stroke(); } } }
  // 3. wall pieces: progress first (always shown), then decoration filling more of the free spots each stage
  const slots = []; for (let x = 40; x <= f.w - 40; x += 46) if (free(x)) slots.push(x);
  const P = fl == 0 ? progress(kind, I) : null, y0 = -WALL + 36; let si = 0;
  if (P && P.n > 0) for (let i = 0; i < P.n && si < slots.length; i++, si++) { const x = slots[si]; W_[P.piece](g, x, y0, kind == 'armory' && (I.gs || 0) >= 5000 ? '#fff6c0' : i % 2 ? c : c2, i, P.c2 || c2); }
  const share = [0, .35, .55, .75, 1][s]; for (; si < slots.length; si++) { const x = slots[si]; if (hsh(kind + lv, si) > share) continue; const k = kit[Math.floor(hsh(kind, si*7)*kit.length)]; W_[k](g, x, y0 + (k == 'sconce' ? 4 : 0), c, si, c2); }
  if (s >= 1) for (const wx of winX) for (const dx of [-36, 36]) { const x = wx + dx; if (x > 10 && x < f.w - 10 && partX.every(w => Math.abs(w - x) > 14)) W_.sconce(g, x, -WALL + 30); }
  // 4. the Royal touch (12): a big tapestry over the middle of the back wall
  if (s >= 4 && fl == 0) { const x = f.w/2, wd = 64; if (winX.every(w => Math.abs(w - x) > 60)) { rbox(g, x - wd/2, -WALL + 6, wd, 50, c, 2); g.fillStyle = c2; g.fillRect(x - wd/2 + 4, -WALL + 10, wd - 8, 4); W_.crest(g, x, -WALL + 32, c2, 0, c); g.fillStyle = c; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x - wd/2 + i*wd/6, -WALL + 56); g.lineTo(x - wd/2 + (i + .5)*wd/6, -WALL + 63); g.lineTo(x - wd/2 + (i + 1)*wd/6, -WALL + 56); g.fill(); } } }
  // 5. the Vault: coin and crystal heaps along the right wall grow with your Frost Crystals (looks only)
  if (kind == 'vault' && fl == 0) { const n = Math.max(0, Math.min(8, Math.floor(Math.log10((I.frost || 0) + 1)) - 1)); for (let i = 0; i < n; i++) { const x = f.w - 22, y = 70 + i*26; if (y > f.h - 40) break; g.fillStyle = i % 2 ? '#F9BF01' : '#9fe8ff'; g.beginPath(); g.ellipse(x, y, 13, 7, 0, 0, TAU); g.fill(); ol(g, 1.2); g.stroke(); circ(g, x - 4, y - 5, 4, i % 2 ? '#ffd24a' : '#c8f0ff'); circ(g, x + 4, y - 4, 3.5, i % 2 ? '#e8b020' : '#9fe8ff'); } }
};
// the little moving bits, added to a room's live list once (window light from 3+, dust from 6+, candle flames from 3+, a chandelier glow from 9+)
const live = (f, kind, lv, L, low) => { if (f && f.bare) return; const s = stage(lv); if (!s || low()) return; const winX = []; { const nW = Math.max(1, Math.floor(f.w/260)); for (let i = 0; i < nW; i++) { const wx = f.w*(i + 1)/(nW + 1) + 90; if (wx <= f.w - 50) winX.push(wx); } }
  L.push((g, t) => { if (low()) return; for (const wx of winX) { g.fillStyle = 'rgba(255,250,220,' + (.07 + .02*Math.sin(t*.7 + wx)) + ')'; g.beginPath(); g.moveTo(wx - 22, 0); g.lineTo(wx + 22, 0); g.lineTo(wx + 52, 120); g.lineTo(wx + 2, 120); g.closePath(); g.fill();
      if (s >= 2) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) { const q = (t*.08 + i*.25 + wx*.001) % 1; g.fillRect(wx - 10 + i*10 + q*30, q*110, 1.6, 1.6); } } }
    for (const wx of winX) for (const dx of [-36, 36]) { const x = wx + dx, k = .6 + .4*Math.sin(t*9 + x); g.fillStyle = 'rgba(255,170,70,' + (.55 + .3*k) + ')'; g.beginPath(); g.ellipse(x, -WALL + 22 - 2*k, 2.6, 4 + 2*k, 0, 0, TAU); g.fill(); }
    if (s >= 3) { const x = f.w/2, y = f.h*.42; const gr = g.createRadialGradient(x, y, 4, x, y, 110); gr.addColorStop(0, 'rgba(255,230,160,' + (.14 + .03*Math.sin(t*2)) + ')'); gr.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 110, 0, TAU); g.fill(); } }); };
// the cache key part that changes with progress, so a room repaints when (say) a new trophy is won
const sig = (kind, I) => { const P = progress(kind, I); return (P ? P.n : 0) + ':' + (kind == 'vault' ? Math.floor(Math.log10((I.frost || 0) + 1)) : 0) + ':' + (kind == 'armory' ? ((I.gs || 0) >= 5000 ? 1 : 0) : 0); };
A.snowDecor = {paint, live, sig, stage, THEME, KIT, trophies};
})();
