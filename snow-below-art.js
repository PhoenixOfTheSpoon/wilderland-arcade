// Wilderland Arcade · Snow Kingdom · THE WARM BELOW · ART (snow-below-art.js) — A.snowBelowArt
// House style: bold even black outlines with rounded ends, flat muted warm colours with one or two accents, one light (top left) + one flat shade,
// simple round characters with dot eyes and a tiny flat line mouth. No emojis. Big backgrounds are painted once into a small cache (only the
// room you are in is kept, plus one more), so phones and school Chromebooks only redraw the moving bits.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F', WALL = 72;
const ol = (g, w) => { g.strokeStyle = INK; g.lineWidth = w || 2.2; g.lineJoin = 'round'; g.lineCap = 'round'; };
const fillS = (g, c, w) => { g.fillStyle = c; g.fill(); ol(g, w); g.stroke(); };
const circ = (g, x, y, r, c, w) => { g.beginPath(); g.arc(x, y, r, 0, TAU); fillS(g, c, w); };
const ell = (g, x, y, rx, ry, c, w) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); fillS(g, c, w); };
const rbox = (g, x, y, w, h, c, r, lw) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r == null ? 4 : r); else g.rect(x, y, w, h); fillS(g, c, lw); };
const shade = (g, x, y, r, a) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = 'rgba(60,30,20,' + (a || .18) + ')'; g.beginPath(); g.arc(x + r*.45, y + r*.4, r*1.05, 0, TAU); g.fill(); g.restore(); };
const hsh = (n) => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0)/4294967296; };
const FONT = () => A.font || 'sans-serif';
// ---------- a Keeper: small, round, very soft, dot eyes, tiny flat mouth, a big knitted apron ----------
// o: {col apron, fur, acc, specs (one lens), pose 'stand'|'sit'|'stir'|'pour'|'wave'|'walk'|'sleep', t, dir (1 / -1), mood 'flat'|'smile'|'sad'}
const ACC = ['yarn', 'needles', 'cup', 'chalk', 'mitts', 'scarf', 'soot', 'loupe'];
const keeper = (g, x, y, s, o) => { o = o || {}; const t = o.t || 0, pose = o.pose || 'stand', fur = o.fur || '#d9cfc2', col = o.col || '#b0603a', dir = o.dir || 1;
  const bob = pose == 'walk' ? Math.abs(Math.sin(t*7))*2 : pose == 'stir' ? Math.sin(t*3)*1.2 : pose == 'sleep' ? Math.sin(t*1.4)*.8 : Math.sin(t*1.6)*.6, sit = pose == 'sit' ? 6 : 0;
  g.save(); g.translate(x, y); g.scale(s*dir, s); g.fillStyle = 'rgba(30,20,10,.22)'; g.beginPath(); g.ellipse(0, 1, 15, 4, 0, 0, TAU); g.fill();
  g.translate(0, -bob + sit);
  if (pose != 'sit') for (const fx of [-6, 6]) { const st = pose == 'walk' ? Math.sin(t*7 + (fx > 0 ? Math.PI : 0))*3 : 0; ell(g, fx + st, -2, 4.6, 3.2, fur, 1.8); }
  // body: one round shape; the apron over it; one flat shade
  g.beginPath(); g.ellipse(0, -15, 15, 15, 0, 0, TAU); g.fillStyle = fur; g.fill(); shade(g, 0, -15, 15, .16); g.beginPath(); g.ellipse(0, -15, 15, 15, 0, 0, TAU); ol(g); g.stroke();
  g.beginPath(); g.moveTo(-9, -21); g.lineTo(9, -21); g.quadraticCurveTo(11, -6, 7, -2); g.quadraticCurveTo(0, 1, -7, -2); g.quadraticCurveTo(-11, -6, -9, -21); g.closePath(); g.fillStyle = col; g.fill(); ol(g, 1.8); g.stroke();
  g.strokeStyle = 'rgba(255,240,220,.35)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-7 + i*0, -17 + i*4); for (let k = 0; k < 5; k++) g.lineTo(-7 + k*3.5, -17 + i*4 + (k % 2 ? 1.2 : 0)); g.stroke(); }   /* knitted rows */
  ol(g, 1.4); g.beginPath(); g.moveTo(-9, -21); g.lineTo(-11, -27); g.moveTo(9, -21); g.lineTo(11, -27); g.stroke();   /* apron straps */
  // arms (tiny, round ends)
  const arm = (sx, a) => { g.save(); g.translate(sx*13, -16); g.rotate(a); ell(g, 0, 4, 3.6, 5.5, fur, 1.8); g.restore(); };
  const sw = pose == 'stir' ? Math.sin(t*3)*.5 : pose == 'wave' ? -1.6 + Math.sin(t*8)*.5 : pose == 'pour' ? -.9 : 0;
  arm(-1, .25); arm(1, pose == 'wave' || pose == 'pour' || pose == 'stir' ? sw : -.25);
  // head: a smaller circle on top, ears, eyes, mouth
  const hy = -34; for (const ex of [-8, 8]) { circ(g, ex, hy - 8, 4.2, fur, 1.8); circ(g, ex, hy - 8, 2, '#e8b8a8', 0.001); }
  g.beginPath(); g.arc(0, hy, 11, 0, TAU); g.fillStyle = fur; g.fill(); shade(g, 0, hy, 11, .12); g.beginPath(); g.arc(0, hy, 11, 0, TAU); ol(g); g.stroke();
  const blink = o.sleep || pose == 'sleep' || (Math.sin(t*1.3 + (o.seed || 0)) > .985);
  if (blink) { ol(g, 1.6); g.beginPath(); g.moveTo(-6, hy); g.lineTo(-2.5, hy); g.moveTo(2.5, hy); g.lineTo(6, hy); g.stroke(); }
  else { g.fillStyle = INK; g.beginPath(); g.arc(-4.2, hy - .5, 1.6, 0, TAU); g.arc(4.2, hy - .5, 1.6, 0, TAU); g.fill(); }
  ol(g, 1.5); g.beginPath(); if (o.mood == 'smile') g.arc(0, hy + 3.2, 2.6, .2*Math.PI, .8*Math.PI); else if (o.mood == 'sad') g.arc(0, hy + 6.6, 2.6, 1.2*Math.PI, 1.8*Math.PI); else { g.moveTo(-2, hy + 4.4); g.lineTo(2, hy + 4.4); } g.stroke();
  if (o.specs) { ol(g, 1.6); g.beginPath(); g.arc(4.2, hy - .5, 4, 0, TAU); g.stroke(); g.strokeStyle = '#d8a84a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(.2, hy - .5); g.lineTo(-2, hy - 1.2); g.stroke(); g.fillStyle = 'rgba(190,236,255,.45)'; g.beginPath(); g.arc(4.2, hy - .5, 3.2, 0, TAU); g.fill(); }
  if (o.shawl) { g.beginPath(); g.moveTo(-12, -26); g.quadraticCurveTo(0, -18, 12, -26); g.lineTo(10, -22); g.quadraticCurveTo(0, -13, -10, -22); g.closePath(); fillS(g, o.shawl, 1.6); }
  const a = o.acc; ol(g, 1.6);
  if (a == 'yarn') circ(g, -14, -8, 4, '#c86a4a', 1.4); if (a == 'needles') { g.beginPath(); g.moveTo(10, -22); g.lineTo(20, -30); g.moveTo(12, -20); g.lineTo(21, -26); g.stroke(); }
  if (a == 'cup') rbox(g, 13, -16, 7, 7, '#e6dcc4', 1.5, 1.4); if (a == 'chalk') { rbox(g, -7, hy - 15, 14, 3.5, '#4a4a56', 1, 1.4); rbox(g, -4, hy - 19, 8, 5, '#4a4a56', 1, 1.4); }
  if (a == 'mitts') { ell(g, -13, -11, 4, 3.4, '#8a6a44', 1.4); ell(g, 13, -11, 4, 3.4, '#8a6a44', 1.4); } if (a == 'scarf') { g.beginPath(); g.moveTo(-10, hy + 9); g.quadraticCurveTo(0, hy + 14, 10, hy + 9); g.lineTo(10, hy + 12); g.quadraticCurveTo(0, hy + 17, -10, hy + 12); g.closePath(); fillS(g, '#c8a04a', 1.4); }
  if (a == 'soot') { g.fillStyle = 'rgba(40,30,30,.35)'; g.beginPath(); g.arc(-5, hy + 3, 2.5, 0, TAU); g.arc(6, -9, 3, 0, TAU); g.fill(); } if (a == 'loupe') { circ(g, -4.2, hy - .5, 3.6, 'rgba(190,236,255,.5)', 1.4); }
  if (a == 'spoon') { g.save(); g.translate(16, -18); g.rotate(pose == 'stir' ? -.6 + Math.sin(t*3)*.4 : -.3); rbox(g, -1.5, -2, 3, 24, '#a07a4a', 1.5, 1.4); ell(g, 0, 24, 4, 5.5, '#a07a4a', 1.4); g.restore(); }
  if (pose == 'pour') { g.save(); g.translate(18, -22); rbox(g, -4, -6, 9, 10, '#e6dcc4', 2, 1.4); g.restore(); }
  if (pose == 'sleep') { g.fillStyle = INK; g.font = '800 7px ' + FONT(); g.fillText('z', 12, hy - 12 - (t*6 % 6)); }
  g.restore(); };
// the Last Keeper: smaller, older, slower; a shawl over the apron; one-lens spectacles
const tansy = (g, x, y, s, o) => keeper(g, x, y, s*.92, Object.assign({col:'#6a4a8a', fur:'#e8e0d6', specs:1, shawl:'#a8606a'}, o || {}));
const KCOL = ['#c86a4a', '#6a8ac8', '#4a9a8a', '#8a8a96', '#b08a4a', '#c8a04a', '#a05a4a', '#7a6ab0'], KFUR = ['#d9cfc2', '#cfc6bd', '#d6d0c4', '#c4c0b8', '#dccab4', '#e0d4c4', '#c8b8a8', '#d4ccd8'];
const kp = (g, x, y, s, i, o) => keeper(g, x, y, s, Object.assign({col:KCOL[i], fur:KFUR[i], acc:ACC[i], seed:i*1.7}, o || {}));
// ---------- a perfect flake: generated six-sided pattern (never two the same) ----------
const flakeShape = seed => { const r = k => hsh((seed | 0) * 131 + k*977); const arms = []; const n = 2 + Math.floor(r(1)*3); for (let i = 0; i < n; i++) arms.push([.25 + r(10 + i)*.6, .15 + r(20 + i)*.35, .35 + r(30 + i)*.5]); return {arms, tip:r(2), hex:r(3) > .5, core:.12 + r(4)*.14, plate:r(5) > .6}; };
const flake = (g, x, y, R, seed, col, lw, rot) => { const F = typeof seed == 'object' ? seed : flakeShape(seed); g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.strokeStyle = col || '#ffffff'; g.lineWidth = lw || Math.max(1, R*.08); g.lineCap = 'round';
  for (let k = 0; k < 6; k++) { g.save(); g.rotate(k*TAU/6); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, 0); for (const [at, len, ang] of F.arms) { const px = R*at, l = R*len; for (const sg of [-1, 1]) { g.moveTo(px, 0); g.lineTo(px + Math.cos(ang)*l, sg*Math.sin(ang)*l); } } if (F.tip > .5) { g.moveTo(R*.85, -R*.08); g.lineTo(R, 0); g.lineTo(R*.85, R*.08); } g.stroke(); if (F.plate) { g.fillStyle = col || '#fff'; g.globalAlpha *= .35; g.beginPath(); g.moveTo(0, 0); g.lineTo(R*.4, -R*.12); g.lineTo(R*.55, 0); g.lineTo(R*.4, R*.12); g.closePath(); g.fill(); g.globalAlpha /= .35; } g.restore(); }
  g.beginPath(); if (F.hex) { for (let k = 0; k < 6; k++) { const a = k*TAU/6; g[k ? 'lineTo' : 'moveTo'](Math.cos(a)*R*F.core, Math.sin(a)*R*F.core); } g.closePath(); } else g.arc(0, 0, R*F.core, 0, TAU); g.stroke(); g.restore(); };
// a player-designed flake: bits of one wedge grid (6 rows × up to 6 cells), mirrored inside the wedge and six times round
const DES_R = 6;
const desCells = () => { const L = []; for (let r = 0; r < DES_R; r++) for (let c = 0; c <= r; c++) L.push([r, c]); return L; };
const myFlake = (g, x, y, R, bits, col, rot) => { const cells = desCells(); g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.fillStyle = col || '#fff'; const u = R/(DES_R + .5);
  for (let k = 0; k < 6; k++) { g.save(); g.rotate(k*TAU/6); for (let i = 0; i < cells.length; i++) { if (!(((bits | 0) >>> i) & 1)) continue; const [r, c] = cells[i]; for (const sg of [-1, 1]) { const px = (r + .8)*u, py = sg*c*u*.62; g.beginPath(); g.arc(px, py, u*.42, 0, TAU); g.fill(); } } g.restore(); }
  g.beginPath(); g.arc(0, 0, u*.6, 0, TAU); g.fill(); g.restore(); };
// ---------- the jar (cold glass, cork lid); melt 0..1, cracks n ----------
const jar = (g, x, y, s, melt, cracks, seed, t) => { g.save(); g.translate(x, y); g.scale(s, s); rbox(g, -12, -30, 24, 32, 'rgba(200,232,255,.55)', 7, 2); rbox(g, -9, -36, 18, 7, '#b08a5a', 2, 1.8);
  if (seed != null && melt < 1) { g.globalAlpha = 1 - melt*.8; flake(g, 0, -14 + Math.sin((t || 0)*2)*1.5, 9*(1 - melt*.5), seed, '#ffffff', 1.4, (t || 0)*.3); g.globalAlpha = 1; } if (melt > 0) { g.fillStyle = 'rgba(120,180,230,.5)'; g.fillRect(-10, 1 - melt*8, 20, melt*8); }
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, -24); g.lineTo(-8, -6); g.stroke();
  ol(g, 1.1); for (let i = 0; i < (cracks | 0); i++) { const a = hsh(i*7 + 3)*20 - 10, b = -26 + hsh(i*11)*20; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 3, b + 4); g.lineTo(a - 1, b + 8); g.stroke(); }
  g.restore(); };
// ---------- the great kettle ----------
const kettle = (g, x, y, s, t, boil, grey) => { g.save(); g.translate(x, y); g.scale(s, s); const iron = grey ? '#6a6a72' : '#4a3a36';
  g.beginPath(); g.moveTo(-80, 0); g.quadraticCurveTo(-110, -70, -70, -120); g.lineTo(70, -120); g.quadraticCurveTo(110, -70, 80, 0); g.closePath(); g.fillStyle = iron; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(50, -40, 80, 120, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,140,' + (grey ? .05 : .18) + ')'; g.beginPath(); g.ellipse(-50, -80, 30, 60, -.3, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.moveTo(-80, 0); g.quadraticCurveTo(-110, -70, -70, -120); g.lineTo(70, -120); g.quadraticCurveTo(110, -70, 80, 0); g.closePath(); ol(g, 3); g.stroke();
  rbox(g, -76, -132, 152, 14, iron, 6, 3); rbox(g, -20, -150, 40, 18, iron, 8, 3); circ(g, 0, -156, 7, '#c8a04a', 2.4);
  g.beginPath(); g.moveTo(80, -70); g.quadraticCurveTo(130, -80, 150, -120); g.lineTo(162, -114); g.quadraticCurveTo(140, -60, 84, -40); g.closePath(); fillS(g, iron, 3);
  ol(g, 4); g.strokeStyle = iron; g.beginPath(); g.arc(0, -125, 70, Math.PI*1.1, Math.PI*1.9); g.stroke(); ol(g, 1.6); g.beginPath(); g.arc(0, -125, 74, Math.PI*1.1, Math.PI*1.9); g.stroke();
  for (let i = -2; i <= 2; i++) circ(g, i*30, -10, 4, '#7a6a60', 1.6);   /* rivets */
  if (boil > 0) { for (let i = 0; i < 5; i++) { const u = ((t*.35*boil + i/5) % 1), sx = 156 + u*30 + Math.sin(t + i)*6, sy = -122 - u*120, r = 8 + u*24; g.fillStyle = 'rgba(245,240,235,' + ((1 - u)*.55*Math.min(1, boil)).toFixed(3) + ')'; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); } }
  g.restore(); };
// ---------- hearth fire ----------
const fire = (g, x, y, s, t, low) => { g.save(); g.translate(x, y); g.scale(s, s); const k = low ? .4 : 1; g.fillStyle = 'rgba(255,170,80,' + (.12*k).toFixed(3) + ')'; g.beginPath(); g.arc(0, -16, 60, 0, TAU); g.fill();
  for (const [c, w, h, ph] of [['#c8402f', 22, 34, 0], ['#f08a3a', 15, 26, 1.3], ['#ffd24a', 8, 16, 2.1]]) { const f = Math.sin(t*6 + ph)*2; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w*.7, -h*.6*k, f, -h*k - 4); g.quadraticCurveTo(w*.7, -h*.6*k, w, 0); g.closePath(); g.fillStyle = c; g.fill(); }
  ol(g, 2); g.beginPath(); g.moveTo(-26, 2); g.lineTo(26, 2); g.stroke(); g.restore(); };
// ---------- a round stone house of the Keepers' town ----------
const house = (g, x, y, s, lit, seed) => { g.save(); g.translate(x, y); g.scale(s, s); const c = ['#8a7a6a', '#7a6e66', '#94826e'][seed % 3]; g.beginPath(); g.moveTo(-26, 0); g.lineTo(-26, -24); g.arc(0, -24, 26, Math.PI, 0); g.lineTo(26, 0); g.closePath(); fillS(g, c, 2.2);
  g.strokeStyle = 'rgba(40,30,20,.25)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-26, -8 - i*10); g.lineTo(26, -8 - i*10); g.stroke(); }
  rbox(g, -6, -16, 12, 16, lit ? '#3a2a20' : '#2a2a30', 6, 1.8); rbox(g, 10, -30, 9, 9, lit ? '#ffd88a' : '#3a3a44', 4, 1.6); rbox(g, -4, -58, 8, 12, c, 1, 1.8);
  if (lit) { g.fillStyle = 'rgba(255,210,130,.18)'; g.beginPath(); g.arc(14, -26, 16, 0, TAU); g.fill(); } g.restore(); };
// ---------- grey frost (the Stillness's patches) ----------
const greyPatch = (g, x, y, r, t, k) => { k = k == null ? 1 : k; g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(150,150,156,.55)'; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i/18*TAU, q = r*(.82 + .18*hsh(i*13 + (x | 0)) ); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*q, y + Math.sin(a)*q*.62); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(210,210,216,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const a = hsh(i*31 + (y | 0))*TAU, d = hsh(i*17)*r*.7, cx = x + Math.cos(a)*d, cy = y + Math.sin(a)*d*.62; g.beginPath(); for (let k2 = 0; k2 < 3; k2++) { const b = k2*Math.PI/3; g.moveTo(cx - Math.cos(b)*4, cy - Math.sin(b)*4); g.lineTo(cx + Math.cos(b)*4, cy + Math.sin(b)*4); } g.stroke(); }
  g.restore(); };
// a chill-mite / a grey shape of the Stillness (o.big for the Act III shapes)
const mite = (g, x, y, s, t, big) => { g.save(); g.translate(x, y); g.scale(s, s); const w = Math.sin(t*9)*1.2; g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 5, 9, 2.5, 0, 0, TAU); g.fill();
  if (big) { g.globalAlpha = .9; g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i/14*TAU, q = 11 + Math.sin(a*3 + t*2)*1.6; g[i ? 'lineTo' : 'moveTo'](Math.cos(a)*q, Math.sin(a)*q*.8 - 4); } g.closePath(); g.fillStyle = '#9a9aa2'; g.fill(); g.strokeStyle = 'rgba(34,30,31,.35)'; g.lineWidth = 1.6; g.stroke(); g.globalAlpha = 1; }
  else { ol(g, 1.4); for (const sx of [-5, 0, 5]) { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + w, 4); g.stroke(); } ell(g, 0, -2, 8, 6, '#a8a8b0', 1.8); }
  g.fillStyle = INK; g.beginPath(); g.arc(-2.5, big ? -6 : -3, 1, 0, TAU); g.arc(2.5, big ? -6 : -3, 1, 0, TAU); g.fill(); g.restore(); };
// ---------- THE STILLNESS (the boss), drawn into being: no outline at full health; the outline grows in as it is hurt ----------
const stillness = (g, x, y, r, t, k, down) => { g.save(); g.translate(x, y); const s = r/40; g.scale(s, s); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 8, 54, 12, 0, 0, TAU); g.fill();
  const pts = []; for (let i = 0; i < 26; i++) { const a = i/26*TAU, q = 46 + Math.sin(a*3 + t*.7)*5 + Math.sin(a*5 - t*.5)*3; pts.push([Math.cos(a)*q, Math.sin(a)*q*.85 - 34]); }
  g.beginPath(); pts.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](px, py)); g.closePath(); g.fillStyle = 'rgba(158,158,166,' + (.55 + .3*k).toFixed(2) + ')'; g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(90,90,100,.35)'; g.beginPath(); g.ellipse(18, -14, 50, 40, 0, 0, TAU); g.fill(); g.restore();
  if (k > 0) { g.setLineDash(k < 1 ? [6 + 30*k, 30*(1 - k)] : []); ol(g, 3.2); g.globalAlpha = Math.min(1, .2 + k); g.beginPath(); pts.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](px, py)); g.closePath(); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  if (k > .35) { if (down) { ol(g, 2.2); for (const sx of [-12, 12]) { g.beginPath(); g.moveTo(sx - 4, -44); g.lineTo(sx + 4, -36); g.moveTo(sx + 4, -44); g.lineTo(sx - 4, -36); g.stroke(); } } else { g.globalAlpha = Math.min(1, (k - .35)*2); g.fillStyle = INK; g.beginPath(); g.arc(-12, -40, 2.4, 0, TAU); g.arc(12, -40, 2.4, 0, TAU); g.fill(); ol(g, 2); g.beginPath(); g.moveTo(-6, -30); g.lineTo(6, -30); g.stroke(); g.globalAlpha = 1; } }
  g.strokeStyle = 'rgba(220,220,226,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i + t*.2, q = 20 + (i*7) % 20; g.beginPath(); g.moveTo(Math.cos(a)*q - 3, Math.sin(a)*q*.8 - 34); g.lineTo(Math.cos(a)*q + 3, Math.sin(a)*q*.8 - 34); g.stroke(); }
  g.restore(); };
// ---------- caches: one painted background per room state; only the newest two are kept ----------
const CACHE = new Map();
const cached = (key, w, h, paint) => { let c = CACHE.get(key); if (!c) { const sc = Math.min(1.5, (window.devicePixelRatio || 1)); c = document.createElement('canvas'); c.width = Math.ceil(w*sc); c.height = Math.ceil((h + WALL)*sc); const g = c.getContext('2d'); g.scale(sc, sc); g.translate(0, WALL); paint(g); c._w = w; c._h = h; CACHE.set(key, c); while (CACHE.size > 2) CACHE.delete(CACHE.keys().next().value); } return c; };
const blit = (g, c) => g.drawImage(c, 0, -WALL, c._w, c._h + WALL);
// the cave walls behind every Warm Below room: warm rock, a glow from below
const cave = (g, w, h, top, bot, glow) => { const gr = g.createLinearGradient(0, -WALL, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, -WALL, w, h + WALL);
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < w/40; i++) { const x = i*40 + hsh(i)*20; g.beginPath(); g.ellipse(x, -WALL + 8 + hsh(i + 9)*30, 18 + hsh(i + 3)*16, 8 + hsh(i + 5)*10, 0, 0, TAU); g.fill(); }
  if (glow) { const r2 = g.createRadialGradient(w/2, h*.4, 10, w/2, h*.4, Math.max(w, h)*.7); r2.addColorStop(0, glow); r2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r2; g.fillRect(0, -WALL, w, h + WALL); }
  ol(g, 2.4); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.stroke(); g.fillStyle = 'rgba(255,230,190,.06)'; for (let y = 24; y < h; y += 34) for (let x = (y/34 % 2)*30; x < w; x += 60) { g.beginPath(); g.ellipse(x, y, 22, 9, 0, 0, TAU); g.fill(); } };
A.snowBelowArt = {INK, ol, circ, ell, rbox, fillS, shade, hsh, keeper, tansy, kp, KCOL, flakeShape, flake, myFlake, desCells, DES_R, jar, kettle, fire, house, greyPatch, mite, stillness, cached, blit, cave, WALL, FONT};
// portraits for the dialogue box
const PT = A.snowPortraits = A.snowPortraits || {};
PT.keeper = (g, x, y, t) => tansy(g, x, y + 34, 1.35, {t:t || 0});
for (let i = 0; i < 8; i++) PT['kp' + i] = (g, x, y, t) => kp(g, x, y + 34, 1.35, i, {t:t || 0});
})();
