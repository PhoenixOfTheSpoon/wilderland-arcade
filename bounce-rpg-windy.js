// Wilderland Arcade · BOUNCE UP: SKYWARD · WINDY HEIGHTS (bounce-rpg-windy.js, build 24z). Zone 3: 1,500 to 2,500 m, levels 8 to 14.
// Spec: specs/bounce-skyward.md section 5 ("gusts with wind lines") and 6 ("The wind has started blowing only upward").
// This file holds what is NEW in the zone: the gusts (where they are, how they push, their wind lines), the three enemies of the zone (as data + art for
// bounce-rpg-combat.js), the nest right above Puffton, and the backdrop. The clouds, coins, nests-by-rule and levels come from the same rules as every zone.
// NOT here yet (later steps): the dungeon and Umbrella Glide, the Gust Giant, a balloon station, side quests, secrets.
// Numbers that are mine (not in the spec, tell Jonah before changing): UP_A, UP_V, SIDE_A, how many chunks have a gust (42% up, 18% sideways).
(() => {
  'use strict';
  const A = window.Arcade; if (!A) return;
  const CW = 480, CH = 560, TAU = Math.PI*2, INK = '#121313', Y0 = -15000, Y1 = -25000;   /* the zone in pixels (y grows downward, so "up" is more negative) */
  const UP_A = 2600, UP_V = 620, SIDE_A = 1500;   /* an updraft out-pulls gravity (1300) and carries you at up to 620 px/s; a side gust pushes about as hard as steering */
  const rng = s => { s = (s ^ 0x3c6ef372) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; };
  const cache = new Map();
  // the gusts of one chunk: its OWN seed, so no cloud, coin, nest or enemy moves because of them
  const gusts = (cx, cy) => { const key = cx + ',' + cy; if (cache.has(key)) return cache.get(key); const out = [], yTop = -(cy + 1)*CH, yBot = -cy*CH;
    if (cx >= 0 && cx < 24 && yBot > Y1 && yTop < Y0) { const R = rng(((cx*374761393) ^ (cy*668265263) ^ 0x9e3779b9) >>> 0), r = R(), a = Math.max(yTop, Y1), b = Math.min(yBot, Y0);
      if (r < .42) { const w = 96, x = cx*CW + 40 + Math.floor(R()*(CW - w - 80)); if (b - a > 120) out.push({k:'up', x, w, y0:a, y1:b}); }
      else if (r < .6) { const h = 110, y = yTop + 120 + Math.floor(R()*(CH - 350)), dir = R() < .5 ? -1 : 1; if (y > Y1 && y + h < Y0) out.push({k:'side', dir, x:cx*CW, w:CW, y0:y, y1:y + h}); } }
    if (cache.size > 400) cache.clear(); cache.set(key, out); return out; };
  // push the hero. Returns 'up' while an updraft carries him (the engine then forgets any fall in progress), 'side' in a side gust, or null
  const apply = (p, dt) => { if (p.y >= Y0 || p.y < Y1) return null; const cx = Math.floor(p.x/CW), cy = Math.floor(-p.y/CH); let res = null;
    for (const q of gusts(cx, cy)) { if (p.x < q.x || p.x > q.x + q.w || p.y < q.y0 || p.y > q.y1) continue; if (q.k == 'up') { if (p.vy > -UP_V) p.vy = Math.max(-UP_V, p.vy - UP_A*dt); res = 'up'; }   /* it lifts up to UP_V; a spring or a mushroom jump that is already faster keeps its speed */ else { p.vx += q.dir*SIDE_A*dt; res = res || 'side'; } } return res; };
  // wind lines (inside the world transform): thin pale streaks that travel the way the gust blows
  const draw = (g, live, t, low) => { g.lineCap = 'round';
    for (const ck of live.values()) for (const q of gusts(ck.cx, ck.cy)) { const n = low ? 4 : 8;
      if (q.k == 'up') { const H = q.y1 - q.y0; g.fillStyle = 'rgba(251,246,234,.13)'; g.fillRect(q.x, q.y0, q.w, H);
        for (let i = 0; i < n; i++) { const x = q.x + 10 + ((i*37) % (q.w - 20)), y = q.y1 - ((t*300 + i*131) % H), len = 26 + (i % 3)*10; g.lineWidth = 2; g.strokeStyle = 'rgba(18,19,19,.28)'; g.beginPath(); g.moveTo(x + 1.5, y + 1.5); g.lineTo(x + 1.5, y - len + 1.5); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - len); g.lineTo(x - 4, y - len + 6); g.moveTo(x, y - len); g.lineTo(x + 4, y - len + 6); g.stroke(); } }
      else { const W = q.w; g.fillStyle = 'rgba(251,246,234,.11)'; g.fillRect(q.x, q.y0, W, q.y1 - q.y0);
        for (let i = 0; i < n; i++) { const y = q.y0 + 10 + ((i*29) % (q.y1 - q.y0 - 20)), d = (t*280 + i*157) % W, x = q.dir > 0 ? q.x + d : q.x + W - d, len = (30 + (i % 3)*12)*q.dir; g.lineWidth = 2; g.strokeStyle = 'rgba(18,19,19,.28)'; g.beginPath(); g.moveTo(x + 1.5, y + 1.5); g.lineTo(x + len + 1.5, y + 1.5); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.lineTo(x + len - 6*q.dir, y - 4); g.moveTo(x + len, y); g.lineTo(x + len - 6*q.dir, y + 4); g.stroke(); } } } };
  // the nest just above Puffton, so the first steps into the zone are saved: straight above the inn, on the first good cloud of row 27 (1,512 to 1,568 m)
  const EXIT = {cx:11, cy:27};
  const nest = (cx, cy, plats, cur) => { if (cx != EXIT.cx || cy != EXIT.cy) return cur; const q = plats.filter(o => o.k == 'n' && o.w >= 84).sort((a, b) => b.y - a.y)[0]; return q ? {x:q.x + q.w/2, y:q.y} : cur; };
  // ---------- the three enemies (data for bounce-rpg-combat.js; mv = how it moves, the same three ways the Meadows enemies move) ----------
  // thin lines and boxes, not ovals (Jonah: "Lines are too thick", "stop using ovals more than rectangles")
  const face = (g, x, y) => { g.fillStyle = INK; g.fillRect(x - 6, y - 1.5, 3, 3); g.fillRect(x + 3, y - 1.5, 3, 3); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 2.5, y + 5); g.lineTo(x + 2.5, y + 5); g.stroke(); };
  const FAM = {
    cock:{n:'Weathercock', r:14, stomp:1, mv:'beetle', col:['#c8553a', '#8a3524'], art:g => { g.lineWidth = 2; g.fillStyle = '#6a5a48'; g.fillRect(19, 26, 3, 9); g.strokeRect(19, 26, 3, 9); g.fillStyle = '#8a3524'; g.fillRect(8, 11, 24, 17); g.fillStyle = '#c8553a'; g.fillRect(8, 10, 22, 15); g.strokeRect(8, 10, 24, 18); g.fillStyle = '#e9b93a'; g.beginPath(); g.moveTo(32, 16); g.lineTo(38, 19); g.lineTo(32, 22); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d2553f'; g.fillRect(14, 4, 4, 6); g.fillRect(19, 3, 4, 7); g.fillRect(24, 5, 4, 5); g.strokeRect(14, 5, 14, 5); g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(8, 12); g.lineTo(1, 8); g.lineTo(3, 17); g.lineTo(0, 24); g.lineTo(8, 24); g.closePath(); g.fill(); g.stroke(); face(g, 22, 17); }},
    mite:{n:'Gust Mite', r:12, stomp:1, fly:1, mv:'gnat', col:['#9fd0d8', '#5f98a6'], art:g => { g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = '#fbf6ea'; for (const [x, dx] of [[9, -8], [31, 8]]) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + dx, 8); g.lineTo(x + dx, 18); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = '#5f98a6'; g.fillRect(10, 11, 20, 18); g.fillStyle = '#9fd0d8'; g.fillRect(10, 10, 18, 15); g.strokeRect(10, 10, 20, 19); g.beginPath(); g.moveTo(14, 29); g.lineTo(12, 35); g.moveTo(20, 29); g.lineTo(20, 35); g.moveTo(26, 29); g.lineTo(28, 35); g.stroke(); face(g, 20, 18); }},
    puff:{n:'Thistle Puff', r:14, stomp:0, mv:'burr', col:['#b79ad0', '#7a5f96'], art:g => { g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = '#b79ad0'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i/16*TAU - Math.PI/2, r = i % 2 ? 9 : 17; g.lineTo(20 + Math.cos(a)*r, 19 + Math.sin(a)*r*.9); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7a5f96'; g.fillRect(14, 14, 12, 11); g.strokeRect(14, 14, 12, 11); g.fillStyle = '#6fb05a'; g.fillRect(18, 29, 4, 6); g.strokeRect(18, 29, 4, 6); face(g, 20, 19); }}};
  // which enemy stands where a Meadows one would: same places, same counts, the zone's own cast
  const kind = (ck, base) => { const m = ck.cy*56 + 28; if (m < 1500 || m >= 2500) return base; return base == 'beetle' ? 'cock' : base == 'gnat' ? 'mite' : 'puff'; };
  // ---------- backdrop (screen space, behind the world): far islands and long ribbons going up ----------
  const backdrop = (g, camX, camY, w, h, t, low) => { const m = -camY/10; if (m < 1440 || m > 2560) return; if (low) return;
    for (let i = 0; i < 3; i++) { const x = (((i*310 - camX*.18) % (w + 300)) + w + 300) % (w + 300) - 150, y = (((i*260 - camY*.12) % (h + 240)) + h + 240) % (h + 240) - 120, s = 70 + i*26; g.globalAlpha = .34; g.fillStyle = '#5f8a7a'; g.fillRect(x - s/2, y, s, 10); g.fillStyle = '#7a6a58'; g.beginPath(); g.moveTo(x - s/2 + 6, y + 10); g.lineTo(x + s/2 - 6, y + 10); g.lineTo(x + 6, y + 10 + s*.5); g.lineTo(x - 8, y + 10 + s*.42); g.closePath(); g.fill(); g.fillStyle = '#fbf6ea'; g.fillRect(x - 4, y - 16, 8, 16); }
    g.globalAlpha = .5; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x0 = (((i*170 + 60 - camX*.4) % (w + 80)) + w + 80) % (w + 80) - 40, off = (t*70 + i*190 - camY*.4) % (h + 200); g.strokeStyle = ['#d2553f', '#e9b93a', '#fbf6ea', '#5f98a6'][i]; g.beginPath(); for (let k = 0; k <= 8; k++) { const yy = h + 60 - off - k*16, xx = x0 + Math.sin(t*2 + i + k*.7)*9; if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); }
    g.globalAlpha = 1; };
  A.bounceWindy = {Y0, Y1, UP_A, UP_V, SIDE_A, gusts, apply, draw, nest, EXIT, FAM, kind, backdrop};
  if (A.bounceCombat && A.bounceCombat.FAM) Object.assign(A.bounceCombat.FAM, FAM);   /* loaded right after bounce-rpg-combat.js */
})();
