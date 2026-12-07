// Wilderland Arcade · BOUNCE UP: SKYWARD zones (bounce-rpg-zones.js): the ten places of the sky, bottom to top, as data. Plan: specs/bounce-skyward.md section 5.
// y0 / y1 are metres (1 m = 10 px upward). Level ranges and names are proposals. Only zones 1 and 2 have their own look so far; the others already have their sky.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const TAU = Math.PI*2, INK = '#121313';
const Z = [
  {id:'meadows', n:'Treetop Meadows', y0:0, y1:700, lvl:[1, 8], sky:['#7cc9e8', '#d6efe0'], mood:'sky_meadows'},
  {id:'puffton', n:'Puffton, the Cloud Village', y0:700, y1:1500, lvl:[1, 8], sky:['#8fd0ee', '#e6f2f6'], mood:'sky_puffton', hub:1},
  {id:'windy', n:'Windy Heights', y0:1500, y1:2500, lvl:[8, 14], sky:['#9ad6e6', '#eaf6ee'], mood:'sky_windy'},   /* 24z: built (bounce-rpg-windy.js), its own tune (music-bounce2.js) */
  {id:'rapids', n:'Rainbow Rapids', y0:2500, y1:3500, lvl:[14, 20], sky:['#a8c8f0', '#f2e6f0'], mood:'sky_meadows'},
  {id:'thunder', n:'Thunder Peaks', y0:3500, y1:4500, lvl:[20, 26], sky:['#5d6a86', '#a9b4c6'], mood:'sky_meadows'},
  {id:'kites', n:'The Kite Kingdom', y0:4500, y1:5600, lvl:[26, 32], sky:['#e6a66a', '#f6dcb4'], mood:'sky_puffton'},
  {id:'aurora', n:'Aurora Fields', y0:5600, y1:6800, lvl:[32, 38], sky:['#1b2450', '#3d5a7a'], mood:'sky_puffton', night:1},
  {id:'starfall', n:'The Starfall Belt', y0:6800, y1:8000, lvl:[38, 44], sky:['#141a3c', '#3a2f66'], mood:'sky_puffton', night:1},
  {id:'moon', n:'The Moon', y0:8000, y1:8900, lvl:[44, 50], sky:['#0e1024', '#2a2c4a'], mood:'sky_puffton', night:1},
  {id:'beyond', n:'Beyond the Moon', y0:8900, y1:99999, lvl:[50, 50], sky:['#07080f', '#15162a'], mood:'sky_puffton', night:1}];
Z.forEach((z, i) => { z.i = i + 1; });
const zoneAt = yPx => { const m = Math.max(0, -yPx)/10; for (const z of Z) if (m < z.y1) return z; return Z[Z.length - 1]; };
// an enemy's level: spread across its zone's range by how high in the zone it lives
const lvlAt = cy => { const m = cy*56 + 28, z = zoneAt(-m*10), f = Math.max(0, Math.min(1, (m - z.y0)/(Math.min(z.y1, 9000) - z.y0))); return Math.max(1, Math.round(z.lvl[0] + f*(z.lvl[1] - z.lvl[0]))); };
const banner = z => z.n + (z.hub ? ' · a safe place' : ' · levels ' + z.lvl[0] + ' to ' + z.lvl[1]);
// ---------- the Meadows look ----------
const LEAF_TOP = 300;   /* below 300 m the platforms are leaves, not clouds */
const leafy = yPx => -yPx/10 < LEAF_TOP;
// a few clouds become bouncy mushrooms. Its OWN seeded choice, so nothing else in a chunk moves.
const mush = (cx, cy, i) => { if (cy > 12) return false; let s = ((cx*2654435761) ^ (cy*40503) ^ (i*69069) ^ 0x51ed27) >>> 0; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return (s % 100) < 9; };
const MUSH = -1180;   /* a mushroom throws you higher than a spring (-980) */
const SPR = {}; const spr = (key, w, h, fn) => { if (SPR[key]) return SPR[key]; const c = document.createElement('canvas'); c.width = w*2; c.height = h*2; const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, w, h); return (SPR[key] = {c, w, h}); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const leafSpr = wd => spr('leaf' + wd, wd + 8, 30, g => { g.fillStyle = '#4f8f45'; rr(g, 4, 9, wd, 14, 7); g.fill(); g.fillStyle = '#6fb05a'; rr(g, 4, 6, wd, 13, 7); g.fill(); rr(g, 4, 6, wd, 16, 8); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(12, 14); g.lineTo(wd - 4, 14); g.stroke(); });
const mushSpr = wd => spr('mush' + wd, wd + 8, 44, g => { g.fillStyle = '#efe6d2'; rr(g, wd/2 - 5, 14, 18, 26, 7); g.fill(); g.stroke(); g.fillStyle = '#b5503a'; g.beginPath(); g.ellipse(wd/2 + 4, 14, wd/2, 12, 0, Math.PI, TAU); g.closePath(); g.fill(); g.fillStyle = '#d2664a'; g.beginPath(); g.ellipse(wd/2 + 2, 13, wd/2 - 5, 9, 0, Math.PI, TAU); g.closePath(); g.fill(); g.beginPath(); g.ellipse(wd/2 + 4, 14, wd/2, 12, 0, Math.PI, TAU); g.closePath(); g.stroke();
  g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(wd/2 - 10, 8, 3.5, 0, TAU); g.arc(wd/2 + 14, 9, 3, 0, TAU); g.fill(); });
const treeSpr = () => spr('tree', 240, 300, g => { g.fillStyle = '#7a5a3c'; g.fillRect(104, 120, 32, 180); g.strokeRect(104, 120, 32, 180); for (const [x, y, r, c] of [[120, 110, 78, '#3f7a40'], [70, 140, 52, '#3f7a40'], [172, 138, 54, '#3f7a40'], [116, 96, 66, '#57994c']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.beginPath(); g.arc(120, 110, 78, Math.PI*1.05, Math.PI*1.95); g.stroke(); });
const birdSpr = () => spr('bird', 34, 24, g => { g.fillStyle = '#e9c46a'; g.beginPath(); g.ellipse(17, 14, 11, 8, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#d98a3a'; g.beginPath(); g.moveTo(27, 13); g.lineTo(33, 15); g.lineTo(27, 17); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(22, 12, 1.8, 0, TAU); g.fill(); g.beginPath(); g.moveTo(8, 12); g.lineTo(14, 5); g.lineTo(17, 12); g.stroke(); });
// behind the world (screen space): trees near the ground, friendly birds low in the Meadows. Skipped in low effects.
const backdrop = (g, camX, camY, w, h, t, low) => { if (low) return; const m = -camY/10; if (m < 160) { const s = treeSpr(), base = 60 - camY*.9; for (let i = -1; i < 4; i++) { const x = ((i*300 - camX*.5) % 1200 + 1200) % 1200 - 260; g.globalAlpha = .55; g.drawImage(s.c, x, base - 300 + (i % 2)*30, s.w, s.h); } g.globalAlpha = 1; }
  if (m < 640) { const s = birdSpr(); for (let i = 0; i < 3; i++) { const x = ((t*(26 + i*9) + i*230 - camX*.3) % (w + 120) + (w + 120)) % (w + 120) - 60, y = 110 + i*120 + Math.sin(t*1.7 + i)*10 - ((camY*.15) % 80); g.drawImage(s.c, x, y, s.w, s.h); } } };
// ---------- Puffton's street: a hand-made band of chunks ----------
const TOWN = {cy:15, cx0:9, cx1:14, y:-8500, inn:{x:11*480 + 240, y:-8500}};   /* 850 m up, six screens wide */
const town = (cx, cy) => cy == TOWN.cy && cx >= TOWN.cx0 && cx <= TOWN.cx1;
const streetSpr = () => spr('street', 488, 40, g => { g.fillStyle = '#d9d0bd'; g.fillRect(0, 10, 488, 30); g.fillStyle = '#fbf6ea'; g.fillRect(0, 4, 488, 24); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(28 + i*54, 6, 20, Math.PI, TAU); g.fill(); } g.beginPath(); g.moveTo(0, 4); g.lineTo(488, 4); g.stroke(); });
// ---------- the Big Crow's arena: a hand-made band at the top of the Meadows ----------
const ARENA = {cy:11, cx0:11, cx1:12, y:-6300, nest:{x:11*480 + 240, y:-6100}};   /* a solid floor two screens wide at 630 m; a nest 20 m below it */
const arena = (cx, cy) => cy == ARENA.cy && cx >= ARENA.cx0 && cx <= ARENA.cx1;
A.bounceZones = {ARENA, arena, TOWN, town, streetSpr, Z, zoneAt, lvlAt, banner, leafy, mush, MUSH, leafSpr, mushSpr, backdrop, LEAF_TOP};
})();
