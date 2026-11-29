// ART OVERHAUL · the house style toolkit (A.HS). Even black outlines (LW screen px at any zoom), flat muted fills, ONE darker
// crescent of shade on the side away from the light (light from the upper left), dot eyes, tiny flat mouths, noodle limbs, deadpan timing.
// Complex shapes are drawn once into a sprite cache (offscreen canvases) and reused every frame: cheap on Chromebooks and phones.
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const INK = '#221e1f', LW = 1.8;   // outline width in screen px (user: 3 px was too thick)
// the palette: muted and warm. Accents (red scarf, gold crown, lantern glow) are used on ONE important thing per character
const P = {snow:'#eef0ee', snowS:'#cfd8dc', tan:'#d9c4a2', tanS:'#bda57f', brown:'#8a6446', brownS:'#6e4f37', sage:'#9cad88', sageS:'#7f906c', olive:'#7d8a5a', slate:'#7b8794', slateS:'#626d79',
  skin:'#efd3b4', skinS:'#d6b08e', red:'#c8432f', gold:'#e0b13a', goldS:'#b98c22', cream:'#f2e2c4', creamS:'#d9c4a2', pink:'#e8a3a3'};
const hex = c => { c = c.replace('#', ''); if (c.length == 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v)*k)); };
const mute = (c, k = .28) => /^#/.test(c) ? mix(c, '#9c968e', k) : c;        // pull a bright colour toward the calm palette
const shadeOf = (c, k = .22) => /^#/.test(c) ? mix(c, '#2a2230', k) : c;    // the one darker tone of the same colour
// ---------- the sprite cache ----------
const cache = new Map();
const zoomOf = g => { const m = g.getTransform ? g.getTransform() : null, d = window.devicePixelRatio || 1; return m ? Math.max(.25, Math.hypot(m.a, m.b)/d) : 1; };
// draw(g2, lw) paints the sprite in local units inside box [x0, y0, w, h]; lw is the outline width in local units (= 3 screen px)
const sprite = (g, key, box, s, draw) => { const es = Math.max(.25, Math.round(s*zoomOf(g)*4)/4), k = key + '@' + es; let c = cache.get(k);
  if (!c) { const r = es*(window.devicePixelRatio || 1); c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(box[2]*r)); c.height = Math.max(1, Math.ceil(box[3]*r)); const g2 = c.getContext('2d');
    g2.scale(r, r); g2.translate(-box[0], -box[1]); g2.lineJoin = 'round'; g2.lineCap = 'round'; draw(g2, LW/es); cache.set(k, c); if (cache.size > 600) cache.delete(cache.keys().next().value); }
  return c; };
const put = (g, c, box, x, y, s, o = {}) => { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1); if (o.sx || o.sy) g.scale(o.sx || 1, o.sy || 1); g.drawImage(c, box[0]*s, box[1]*s, box[2]*s, box[3]*s); g.restore(); };
// ---------- shapes: fill, crescent shade (the fill shifted toward the light leaves a crescent of shade on the far side), outline ----------
const part = (g, path, fill, shade, lw, k) => { k = k == null ? 2.4 : k; g.beginPath(); path(g); g.fillStyle = shade || fill; g.fill();
  if (shade) { g.save(); g.beginPath(); path(g); g.clip(); g.translate(-k, -k*.8); g.beginPath(); path(g); g.fillStyle = fill; g.fill(); g.restore(); }
  g.beginPath(); path(g); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
const ell = (x, y, rx, ry, r = 0) => g => g.ellipse(x, y, rx, ry, r, 0, TAU);
const poly = pts => g => { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
const rrect = (x, y, w, h, r) => g => { if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const line = (g, pts, lw, col = INK) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
// ---------- faces: deadpan. Two solid dot eyes set wide, a tiny flat mouth, no nose lines ----------
const blinkAt = (t, seed) => { const p = (t*.29 + seed*.613) % 1, q = (t*.17 + seed*.311) % 1; return p < .028 || q < .012; };   // random-looking blinks, 2 frames long
const eyes = (g, x, y, gap, r, lw, t, seed, mood) => { const lid = mood == 'sleepy' || mood == 'peaceful' || mood == 'smug' || mood == 'content';
  if (blinkAt(t, seed || 0) || mood == 'sleepy') { line(g, [[x - gap - r, y], [x - gap + r, y]], lw*.7); line(g, [[x + gap - r, y], [x + gap + r, y]], lw*.7); return; }
  const rr2 = mood == 'surprised' || mood == 'frightened' ? r*1.25 : r; g.fillStyle = INK; g.beginPath(); g.arc(x - gap, y, rr2, 0, TAU); g.arc(x + gap, y, rr2, 0, TAU); g.fill();
  if (lid) { g.strokeStyle = INK; g.lineWidth = lw*.7; for (const ex of [x - gap, x + gap]) { g.beginPath(); g.moveTo(ex - r*1.6, y - r*.3); g.lineTo(ex + r*1.6, y - r*.3); g.stroke(); } }   // half-closed lids
  if (mood == 'angry' || mood == 'mad') { line(g, [[x - gap - r*1.5, y - r*2.2], [x - gap + r*1.2, y - r*1.2]], lw*.7); line(g, [[x + gap + r*1.5, y - r*2.2], [x + gap - r*1.2, y - r*1.2]], lw*.7); }
  if (mood == 'sad' || mood == 'worried') { line(g, [[x - gap - r*1.4, y - r*1.3], [x - gap + r*1.2, y - r*2]], lw*.7); line(g, [[x + gap + r*1.4, y - r*1.3], [x + gap - r*1.2, y - r*2]], lw*.7); }
  if (mood == 'frightened') { g.fillStyle = '#9fd0ea'; g.beginPath(); g.ellipse(x + gap + r*3, y - r*2, r*.8, r*1.2, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = lw*.5; g.stroke(); } };   // a single sweat drop
const mouth = (g, x, y, w, mood, lw) => { g.strokeStyle = INK; g.lineWidth = lw*.75; g.beginPath();
  if (mood == 'happy') { g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w*.5, x + w, y); }
  else if (mood == 'sad' || mood == 'worried' || mood == 'frightened') { g.moveTo(x - w, y + w*.25); g.quadraticCurveTo(x, y - w*.25, x + w, y + w*.25); }
  else if (mood == 'surprised') { g.ellipse(x, y + w*.1, w*.35, w*.45, 0, 0, TAU); }
  else if (mood == 'angry' || mood == 'mad') { g.moveTo(x - w, y + w*.15); g.lineTo(x + w, y - w*.15); }
  else { g.moveTo(x - w*.8, y); g.lineTo(x + w*.8, y); }   // deadpan default
  g.stroke(); };
// ---------- motion ----------
const breath = (t, seed) => Math.sin(t*Math.PI + (seed || 0))*1;   // a 1 px body bob every 2 s
const noodle = (g, x0, y0, x1, y1, bend, lw, col) => { g.strokeStyle = col || INK; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1)/2 + bend, (y0 + y1)/2, x1, y1); g.stroke(); };
const blob = (g, x, y, rx, ry, fill, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };   // small rounded hands / paws / feet
const shadow = (g, x, y, rx) => { g.fillStyle = 'rgba(40,34,46,.18)'; g.beginPath(); g.ellipse(x, y, rx, rx*.3, 0, 0, TAU); g.fill(); };
A.HS = {INK, LW, P, mix, mute, shadeOf, sprite, put, part, ell, poly, rrect, line, eyes, mouth, blinkAt, breath, noodle, blob, shadow, zoomOf, low:() => !!A.lowFx, cacheSize:() => cache.size};
})();
