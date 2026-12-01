// Wilderland Arcade · Snow Kingdom · YOUR CASTLE (snow-castle.js)
// The base is a castle around all of Camp Cocoa: walls with gates on every side, and a building for every room.
// 12 base levels (Snow Camp → … → Wilderland Winter Kingdom): walls, towers, banners, lights and sky effects get grander every level,
// and every building grows with its room level up to 12 (0 = an empty plot with a sign). Drawing only — the map walls are made in snow-world.js.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const WARDS = [[26, 62, 58, 108], [62, 84, 80, 108]];   // CAMP COCOA BIG: the two walled wards [x0, x1, y0, y1] (same numbers as snow-world.js)
const X0 = 26, X1 = 84, Y0 = 58, Y1 = 108, onEdge = (x, y) => WARDS.some(([a, b, c2, d]) => x >= a && x <= b && y >= c2 && y <= d && (x == a || x == b || y == c2 || y == d));   // the whole camp's bounding box
// CAMP COCOA BIG part 2: every room has its OWN fenced plot [x, y, w, h] (tiles), grouped in districts, with 1.5+ tiles of path between plots.
// The building stands at the bottom-centre of its plot (its door faces the path below); SPOTS (used everywhere else) is worked out from the plot.
const PLOTS = {barracks:[28, 60, 7, 7, 'mil'], guard:[36.5, 60, 7, 7, 'mil'], yard:[45, 60, 7, 7, 'mil'], vault:[53.5, 60, 7, 7, 'tre'],
  warroom:[28, 69.5, 7, 7, 'mil'], maproom:[36.5, 69.5, 7, 7, 'mil'], beacon:[45, 69.5, 7, 7, 'mil'], trophy:[53.5, 69.5, 7, 7, 'tre'],
  kitchen:[27.5, 81, 6.5, 6.5, 'home'], pantry:[34.8, 81, 6.5, 6.5, 'home'], lodge:[27.5, 89.5, 6.5, 6.5, 'home'], infirmary:[34.8, 89.5, 6.5, 6.5, 'home'],
  shrine:[28, 100, 7, 6.6, 'spi'], well:[36.5, 100, 7, 6.6, 'home'], hall:[53.5, 100, 7, 6.6, 'tre'],
  forge:[64.5, 82, 7, 7, 'craft'], forgemax:[75.5, 82, 7, 7, 'craft'], armory:[75.5, 95.6, 7, 5.2, 'craft'], mine:[64.5, 102, 7, 5, 'tre'],
  bakery:[75.5, 102, 7, 5, 'home'], museum:[57.3, 82, 4.2, 4.4, 'tre']};   /* 19f: Nell’s Bakery + the Snowball Museum on two of the old 'Coming soon' plots */
// plots kept free for later (the castle goes to level 111 one day): a fence and a sign, nothing to press
const SOON = [[45, 100, 7, 6.6, 'fun', 'ARCADE TENT'], [64.5, 95.6, 7, 5.2, 'craft', 'COMING SOON: WORKBENCH']];
const DCOL = {mil:'70,110,200', tre:'230,180,40', home:'230,120,80', craft:'220,140,50', spi:'150,110,220', fun:'230,90,140', soon:'140,140,140'}, BSC = 1.8;   // district tint · how much bigger the buildings are drawn
const SPOTS = {}; for (const id in PLOTS) { const [x, y, w, h] = PLOTS[id]; SPOTS[id] = [x + w/2 - .5, y + h - 1.75]; }
const NAMES = {bakery:'Nell’s Bakery', museum:'Snowball Museum', barracks:'Barracks', guard:'Royal Guard Post', forge:'Forge', kitchen:'Cocoa Kitchen', pantry:'Mau Mau’s Pantry', trophy:'Trophy Hall', shrine:'Spirit Shrine', yard:'Training Yard', well:'Snow Well',
  lodge:'Snow Friends Lodge', armory:'Ice Armory', maproom:'Map Room', infirmary:'Infirmary', beacon:'Beacon Tower', mine:'Frost Crystal Mine', warroom:'War Room', hall:'Royal Hall', vault:'Spirit Vault', forgemax:'Forge Max'};
// wall looks per base level (tier 0–11): stone colour, top colour, line colour, height, crenellations, torch light, glow, and extras
const WL = [{c:'#f4f8fc', top:'#ffffff', line:'#c8d8e8', h:16, cren:0}, {c:'#cfe8fb', top:'#eaf6ff', line:'#8ec0e8', h:26, cren:1}, {c:'#9fb4d0', top:'#c8d6ea', line:'#5a7090', h:34, cren:1, torch:'255,180,70'},
  {c:'#b8e4ff', top:'#e8f8ff', line:'#64CDF5', h:42, cren:1, torch:'255,180,70', glow:'100,205,245'},
  {c:'#8fd3e8', top:'#d9f6ff', line:'#3f9fbf', h:48, cren:1, torch:'255,190,90', glow:'100,205,245', lights:1, butt:1},
  {c:'#c9c2f0', top:'#efeaff', line:'#8a7ad0', h:52, cren:1, torch:'190,150,255', glow:'190,150,255', lights:1, butt:1, aur:1},
  {c:'#6f86a8', top:'#b8c8e0', line:'#3a4a68', h:56, cren:1, torch:'120,200,255', glow:'120,200,255', lights:1, butt:1, aur:1, fangs:1},
  {c:'#3c4f8a', top:'#7d90c8', line:'#202c58', h:60, cren:1, torch:'255,240,160', glow:'160,180,255', lights:1, butt:1, aur:1, fangs:1, stars:1},
  {c:'#f2f6ff', top:'#ffffff', line:'#c8b070', spire:'#F9BF01', h:64, cren:1, torch:'255,210,90', glow:'255,230,150', lights:1, butt:1, aur:1, gold:'#F9BF01', stars:1},
  {c:'#9fb8d8', top:'#e0ecf8', line:'#4a6890', spire:'#9fe8ff', h:68, cren:1, torch:'140,230,255', glow:'140,230,255', lights:1, butt:1, aur:1, fangs:1, gold:'#d8e8ff', crys:1, stars:1},
  {c:'#d8f0ff', top:'#ffffff', line:'#7ac8f0', spire:'#F9BF01', h:72, cren:1, torch:'200,245,255', glow:'180,240,255', lights:1, butt:1, aur:1, gold:'#F9BF01', crys:1, stars:1, beams:1},
  {c:'#eaf7ff', top:'#ffffff', line:'#8fc8ea', h:76, cren:1, torch:'255,95,210', glow:'200,170,255', lights:1, butt:1, aur:2, gold:'#ff5fd2', spire:'#ff5fd2', crys:1, stars:1, beams:1, wild:1}];
const FLAG_C = ['#00B451', '#2f5fd0', '#c8102e', '#64CDF5', '#3f9fbf', '#8a5ae0', '#3a4a68', '#F9BF01', '#ffffff', '#64CDF5', '#ff5fd2', '#D5F367'];
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const shadow = (g, x, y, w) => { g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y, w, w*.28, 0, 0, TAU); g.fill(); };
const flag = (g, x, y, c, t, h = 26) => { g.fillStyle = '#5a3a1a'; g.fillRect(x - 1, y - h, 2.5, h); g.fillStyle = c; g.beginPath(); g.moveTo(x + 1.5, y - h); g.lineTo(x + 18 + Math.sin(t*4 + x)*2, y - h + 5); g.lineTo(x + 1.5, y - h + 11); g.fill(); };
// a little house: w × h body, roof colour, level decides size; returns the door point
const house = (g, x, y, w, h, wall, roof, o = {}) => { shadow(g, x, y + 2, w*.6); g.fillStyle = wall; rr(g, x - w/2, y - h, w, h, 4); g.fill(); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - w/2 - 6, y - h + 2); g.lineTo(x, y - h - (o.roofH || h*.6)); g.lineTo(x + w/2 + 6, y - h + 2); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x - w/2 - 6, y - h + 2); g.lineTo(x, y - h - (o.roofH || h*.6)); g.lineTo(x - 4, y - h - (o.roofH || h*.6) + 6); g.lineTo(x - w/2 + 2, y - h + 2); g.fill();   // snow on the roof
  g.fillStyle = '#5a3a1a'; rr(g, x - 6, y - 16, 12, 16, 5); g.fill(); if (o.win !== false) for (const s of [-1, 1]) { g.fillStyle = o.lit ? '#ffe9a0' : '#cfe8ff'; g.fillRect(x + s*w*.28 - 5, y - h*.62, 10, 9); g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; g.strokeRect(x + s*w*.28 - 5, y - h*.62, 10, 9); } };
const smoke = (g, x, y, t, c = 'rgba(200,200,210,') => { for (let k = 0; k < 3; k++) { const s = (t*.5 + k*.33) % 1; g.fillStyle = c + (.5*(1 - s)) + ')'; g.beginPath(); g.arc(x + Math.sin(s*5 + k)*4, y - s*30, 4 + s*6, 0, TAU); g.fill(); } };
const sign = (g, x, y, txt, font) => { g.fillStyle = '#8D5B1D'; g.fillRect(x - 1.5, y - 22, 3, 22); g.fillStyle = '#c8a070'; rr(g, x - 30, y - 34, 60, 16, 3); g.fill(); g.fillStyle = '#14204a'; g.font = '800 8px ' + font; g.textAlign = 'center'; g.fillText(txt, x, y - 23); };
// a plot: tinted ground, a low fence with a gap at the door (bottom middle)
const fence = (g, P, TS) => { const [x, y, w, h, k] = P, x0 = x*TS, y0 = y*TS, W2 = w*TS, H2 = h*TS, col = DCOL[k] || DCOL.soon; g.fillStyle = 'rgba(' + col + ',.13)'; rr(g, x0, y0, W2, H2, 10); g.fill(); g.strokeStyle = 'rgba(' + col + ',.55)'; g.lineWidth = 2; rr(g, x0 + 3, y0 + 3, W2 - 6, H2 - 6, 8); g.stroke();
  g.fillStyle = '#8D5B1D'; const post = (px2, py2) => { g.fillRect(px2 - 2, py2 - 9, 4, 11); }; for (let i = 0; i <= Math.round(w); i++) { const px2 = x0 + 4 + (W2 - 8)*i/Math.round(w); post(px2, y0 + 5); if (Math.abs(px2 - (x0 + W2/2)) > TS*.9) post(px2, y0 + H2 - 3); } for (let i = 1; i < Math.round(h); i++) { const py2 = y0 + 4 + (H2 - 8)*i/Math.round(h); post(x0 + 4, py2); post(x0 + W2 - 4, py2); }
  g.strokeStyle = 'rgba(141,91,29,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 4, y0); g.lineTo(x0 + W2 - 4, y0); g.moveTo(x0 + 4, y0 + 2); g.lineTo(x0 + 4, y0 + H2 - 8); g.moveTo(x0 + W2 - 4, y0 + 2); g.lineTo(x0 + W2 - 4, y0 + H2 - 8); g.moveTo(x0 + 4, y0 + H2 - 8); g.lineTo(x0 + W2/2 - TS*.9, y0 + H2 - 8); g.moveTo(x0 + W2/2 + TS*.9, y0 + H2 - 8); g.lineTo(x0 + W2 - 4, y0 + H2 - 8); g.stroke(); };
const bigSign = (g, x, y, txt, font, col) => { g.font = '800 12px ' + font; const w = g.measureText(txt).width + 18; g.fillStyle = '#8D5B1D'; g.fillRect(x - w/2 + 6, y - 2, 4, 14); g.fillRect(x + w/2 - 10, y - 2, 4, 14); g.fillStyle = col || '#14204a'; rr(g, x - w/2, y - 20, w, 21, 6); g.fill(); g.strokeStyle = '#F9BF01'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(txt, x, y - 5); };
const plot = (g, x, y, t, font, name) => { g.strokeStyle = 'rgba(141,91,29,.6)'; g.setLineDash([5, 4]); g.lineWidth = 2; rr(g, x - 30, y - 22, 60, 30, 6); g.stroke(); g.setLineDash([]); sign(g, x, y, 'BUILD: ' + name.toUpperCase(), font); };
// each room's building: lv 1 small → lv 4 grand
const ROOM = {
  barracks:(g, x, y, lv, t) => { if (lv == 1) { g.fillStyle = '#c84a3a'; g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x, y - 30); g.lineTo(x + 26, y); g.fill(); g.fillStyle = '#5a2a1a'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y - 14); g.lineTo(x + 6, y); g.fill(); return; }
    const w = 40 + lv*10, h = 24 + lv*6; house(g, x, y, w, h, lv >= 4 ? '#d8e6f4' : '#a0703a', lv >= 3 ? '#2f5fd0' : '#7a4a2a', {lit:1}); if (lv >= 3) { flag(g, x - w/2 + 4, y - h, '#2f5fd0', t); flag(g, x + w/2 - 4, y - h, '#c8102e', t); } if (lv >= 4) for (let i = 0; i < 3; i++) { g.fillStyle = '#c8102e'; g.fillRect(x - w/2 + 10 + i*(w - 20)/2 - 4, y - h + 4, 8, 14); } },
  guard:(g, x, y, lv, t) => { const h = 30 + lv*16; shadow(g, x, y, 20); g.fillStyle = lv >= 3 ? '#9fb4d0' : '#8D5B1D'; g.fillRect(x - 12, y - h, 24, h); g.fillStyle = lv >= 3 ? '#c8d6ea' : '#a0703a'; rr(g, x - 18, y - h - 12, 36, 14, 3); g.fill();
    for (let i = -1; i <= 1; i++) g.fillRect(x + i*12 - 4, y - h - 18, 8, 6); g.fillStyle = '#2f5fd0'; g.fillRect(x - 8, y - h + 10, 16, 20); circ(g, x, y - h + 18, 5, '#F9BF01'); flag(g, x, y - h - 18, '#F9BF01', t, 20 + lv*3); if (lv >= 2) { g.strokeStyle = '#c8ccd4'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 18, y); g.lineTo(x + 18, y - 34); g.stroke(); g.fillStyle = '#c8ccd4'; g.beginPath(); g.moveTo(x + 14, y - 34); g.lineTo(x + 18, y - 44); g.lineTo(x + 22, y - 34); g.fill(); } },
  forge:(g, x, y, lv, t) => { const glow = .5 + .3*Math.sin(t*6); if (lv >= 2) { const w = 30 + lv*10, h = 22 + lv*6; house(g, x, y, w, h, lv >= 4 ? '#5a6a80' : '#7a7a8a', lv >= 4 ? '#64CDF5' : '#4a3a3a', {win:false}); g.fillStyle = '#4a4a5a'; g.fillRect(x + w/2 - 14, y - h - 24, 10, 26); smoke(g, x + w/2 - 9, y - h - 26, t);
      g.fillStyle = 'rgba(255,140,40,' + glow + ')'; rr(g, x - w/2 + 6, y - h*.6, 14, 12, 3); g.fill(); }
    const ax = lv >= 2 ? x - 30 - lv*4 : x; g.fillStyle = '#3a3a4a'; g.fillRect(ax - 12, y - 10, 24, 6); g.fillRect(ax - 5, y - 4, 10, 4); g.fillRect(ax - 9, y, 18, 4); g.fillStyle = lv >= 4 ? '#9fe8ff' : '#8a8a9a'; g.beginPath(); g.moveTo(ax - 12, y - 10); g.lineTo(ax - 18, y - 13); g.lineTo(ax - 12, y - 14); g.fill();
    if (lv >= 3 && Math.sin(t*9) > .7) { g.fillStyle = '#ffb347'; for (let i = 0; i < 4; i++) g.fillRect(ax + (Math.random() - .5)*16, y - 16 - Math.random()*10, 2, 2); } },
  kitchen:(g, x, y, lv, t) => { if (lv == 1) { g.fillStyle = '#4a4a5a'; rr(g, x - 14, y - 22, 28, 20, 6); g.fill(); g.fillStyle = '#8a4a2a'; g.beginPath(); g.ellipse(x, y - 22, 13, 4, 0, 0, TAU); g.fill(); smoke(g, x, y - 26, t, 'rgba(255,255,255,'); g.fillStyle = '#ffb347'; g.beginPath(); g.ellipse(x, y, 10, 4, 0, 0, TAU); g.fill(); return; }
    const w = 34 + lv*9, h = 22 + lv*6; house(g, x, y, w, h, '#f4e3c8', '#c84a3a', {lit:1}); g.fillStyle = '#8a4a2a'; g.fillRect(x - w/2 + 6, y - h - 18, 9, 18); smoke(g, x - w/2 + 10, y - h - 20, t, 'rgba(255,255,255,');
    for (let i = 0; i < lv - 1; i++) { const mx = x + w/2 + 8 + i*10; g.fillStyle = '#fff'; rr(g, mx - 4, y - 10, 8, 10, 2); g.fill(); g.fillStyle = '#8a4a2a'; g.fillRect(mx - 3, y - 9, 6, 3); } },
  pantry:(g, x, y, lv, t) => { const n = 1 + lv; for (let i = 0; i < n; i++) { const bx = x - 24 + (i % 3)*18, by = y - Math.floor(i/3)*14; shadow(g, bx, by, 9); g.fillStyle = '#8a5a2a'; rr(g, bx - 8, by - 16, 16, 16, 3); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx - 8, by - 10); g.lineTo(bx + 8, by - 10); g.stroke(); }
    if (lv >= 3) { g.fillStyle = '#8D5B1D'; g.fillRect(x + 22, y - 40, 3, 40); g.fillStyle = '#64CDF5'; g.beginPath(); g.ellipse(x + 34, y - 34, 12, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x + 24, y - 34); g.lineTo(x + 18, y - 40); g.lineTo(x + 18, y - 28); g.fill(); circ(g, x + 40, y - 35, 1.6, '#14204a'); }
    if (lv >= 4) { g.fillStyle = 'rgba(249,191,1,.25)'; g.beginPath(); g.arc(x, y - 14, 40, 0, TAU); g.fill(); } },
  trophy:(g, x, y, lv, t) => { if (lv >= 2) { const w = 36 + lv*10; g.fillStyle = '#e8eef6'; rr(g, x - w/2, y - 34, w, 34, 4); g.fill(); g.fillStyle = '#c8d0dc'; g.beginPath(); g.moveTo(x - w/2 - 4, y - 32); g.lineTo(x, y - 50 - lv*3); g.lineTo(x + w/2 + 4, y - 32); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = '#d8e0ea'; g.fillRect(x - w/2 + 4 + i*(w - 12)/3, y - 32, 5, 32); } }
    for (let i = 0; i < lv; i++) { const tx = x - (lv - 1)*9 + i*18; g.fillStyle = '#5a6278'; g.fillRect(tx - 6, y - 8, 12, 8); g.fillStyle = ['#c8a040', '#c8ccd4', '#F9BF01', '#64CDF5'][i]; g.beginPath(); g.moveTo(tx - 7, y - 24); g.lineTo(tx + 7, y - 24); g.lineTo(tx + 4, y - 12); g.lineTo(tx - 4, y - 12); g.fill(); g.fillRect(tx - 1.5, y - 12, 3, 4); if (lv >= 4 && Math.sin(t*3 + i) > .8) { g.fillStyle = '#fff'; g.fillRect(tx + 2, y - 22, 2, 2); } } },
  shrine:(g, x, y, lv, t) => { const k = .5 + .5*Math.sin(t*2); if (lv >= 2) { const w = 30 + lv*8, h = 20 + lv*6; shadow(g, x, y, w*.6); g.fillStyle = '#e4e8f4'; g.fillRect(x - w/2, y - h, w, h); g.fillStyle = '#7a5ab0'; g.beginPath(); g.moveTo(x - w/2 - 8, y - h); g.quadraticCurveTo(x, y - h - 24 - lv*3, x + w/2 + 8, y - h); g.fill(); g.fillStyle = '#2a1c44'; rr(g, x - 7, y - 18, 14, 18, 6); g.fill(); }
    for (let i = 0; i < Math.min(3, lv); i++) { const cx = x - 10 + i*10 + (lv >= 2 ? 0 : 0), cy = lv >= 2 ? y + 6 : y; g.fillStyle = '#fff6dd'; g.fillRect(cx - 2, cy - 12, 4, 12); g.fillStyle = '#9fe8ff'; g.beginPath(); g.ellipse(cx, cy - 15, 2.5, 4, 0, 0, TAU); g.fill(); }
    if (lv >= 3) for (let i = 0; i < lv; i++) { const a = t*.8 + i*TAU/lv; circ(g, x + Math.cos(a)*34, y - 34 + Math.sin(a)*10, 4, 'rgba(159,232,255,' + (.5 + .4*k) + ')'); } if (lv >= 4) { g.fillStyle = 'rgba(159,232,255,' + .15*k + ')'; g.beginPath(); g.arc(x, y - 24, 54, 0, TAU); g.fill(); } },
  yard:(g, x, y, lv, t) => { for (let i = 0; i < lv + 1; i++) { const tx = x - lv*14 + i*28, ty = y - (i % 2)*10; shadow(g, tx, ty, 10); g.fillStyle = '#8D5B1D'; g.fillRect(tx - 1.5, ty - 22, 3, 22); circ(g, tx, ty - 28, 11, '#fff'); circ(g, tx, ty - 28, 8, '#c8102e'); circ(g, tx, ty - 28, 5, '#fff'); circ(g, tx, ty - 28, 2.5, '#c8102e'); }
    if (lv >= 3) { const dx = x + lv*14 + 22; g.fillStyle = '#c8a070'; g.fillRect(dx - 2, y - 30, 4, 30); g.fillRect(dx - 12, y - 24, 24, 4); circ(g, dx, y - 34, 7, '#e8d8b0'); g.fillStyle = '#2f5fd0'; g.fillRect(dx - 6, y - 26, 12, 12); } },
  well:(g, x, y, lv, t) => { shadow(g, x, y + 2, 20); g.fillStyle = lv >= 4 ? '#b8e4ff' : '#8a96b0'; g.beginPath(); g.ellipse(x, y - 6, 18 + lv*2, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#5a6278'; rr(g, x - 18 - lv*2, y - 14, 36 + lv*4, 10, 4); g.fill(); g.fillStyle = '#64CDF5'; g.beginPath(); g.ellipse(x, y - 14, 14 + lv*2, 5, 0, 0, TAU); g.fill();
    if (lv >= 2) { g.fillStyle = '#8D5B1D'; g.fillRect(x - 18, y - 46, 3, 34); g.fillRect(x + 15, y - 46, 3, 34); g.fillStyle = lv >= 3 ? '#2f5fd0' : '#7a4a2a'; g.beginPath(); g.moveTo(x - 24, y - 44); g.lineTo(x, y - 58); g.lineTo(x + 24, y - 44); g.fill(); }
    if (lv >= 4) for (let i = 0; i < 5; i++) { const s = (t + i*.2) % 1; circ(g, x - 8 + i*4, y - 18 - Math.sin(s*Math.PI)*24, 2.5, 'rgba(200,240,255,.9)'); } }};

// ---------- the 9 newer rooms: each grows through 4 looks (lv 1–3, 4–6, 7–9, 10–12) ----------
const st4 = lv => lv <= 3 ? 0 : lv <= 6 ? 1 : lv <= 9 ? 2 : 3;
const snowman = (g, x, y, s, c) => { shadow(g, x, y, 8*s); circ(g, x, y - 7*s, 8*s, '#fff'); circ(g, x, y - 18*s, 6*s, '#fff'); g.fillStyle = c; g.fillRect(x - 6*s, y - 14*s, 12*s, 3*s); circ(g, x - 2*s, y - 19*s, 1*s, '#14204a'); circ(g, x + 2*s, y - 19*s, 1*s, '#14204a'); g.fillStyle = '#FF8A3C'; g.beginPath(); g.moveTo(x, y - 17.5*s); g.lineTo(x + 5*s, y - 16.5*s); g.lineTo(x, y - 15.5*s); g.fill(); };
const NEW = {
  lodge:(g, x, y, lv, t) => { const S = st4(lv), w = 54 + S*10, h = 28 + S*7; shadow(g, x, y + 2, w*.6); g.fillStyle = '#8a5a2a'; rr(g, x - w/2, y - h, w, h, 4); g.fill(); g.strokeStyle = '#6a3a1a'; g.lineWidth = 2;
      for (let yy = y - h + 6; yy < y; yy += 7) { g.beginPath(); g.moveTo(x - w/2, yy); g.lineTo(x + w/2, yy); g.stroke(); }
      if (S >= 2) { g.fillStyle = '#7a4a22'; rr(g, x - w/2 + 6, y - h - 22, w - 12, 24, 3); g.fill(); g.fillStyle = '#ffe9a0'; g.fillRect(x - 8, y - h - 16, 16, 10); }
      const top = y - h - (S >= 2 ? 22 : 0); g.fillStyle = '#5a3a1a'; g.beginPath(); g.moveTo(x - w/2 - 8, top + 2); g.lineTo(x, top - 22 - S*3); g.lineTo(x + w/2 + 8, top + 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - w/2 - 8, top + 2); g.lineTo(x, top - 22 - S*3); g.lineTo(x + w/2 + 8, top + 2); g.lineTo(x + w/2, top - 2); g.lineTo(x, top - 16 - S*3); g.lineTo(x - w/2, top - 2); g.fill();
      g.fillStyle = '#6a6a7a'; g.fillRect(x + w/2 - 16, top - 22, 9, 18); smoke(g, x + w/2 - 11, top - 24, t); g.fillStyle = '#3a2212'; rr(g, x - 7, y - 17, 14, 17, 5); g.fill(); for (const sx of [-1, 1]) { g.fillStyle = '#ffe9a0'; g.fillRect(x + sx*w*.3 - 6, y - h*.7, 12, 10); }
      if (S >= 1) { g.fillStyle = '#a0703a'; g.fillRect(x - w/2 - 4, y - 4, w + 8, 4); }
      [[-w/2 - 13, 3], [w/2 + 13, 3], [w/2 + 2, 16]].slice(0, Math.min(3, lv)).forEach(([dx, dy], i) => snowman(g, x + dx, y + dy, .9, ['#c8102e', '#2f5fd0', '#00B451'][i])); },
  armory:(g, x, y, lv, t) => { const S = st4(lv), w = 50 + S*10, h = 30 + S*8; shadow(g, x, y + 2, w*.6); g.fillStyle = '#cfeaff'; g.fillRect(x - w/2, y - h, w, h); g.strokeStyle = '#8ec0e8'; g.lineWidth = 1.2;
      for (let r = 0; r < 3; r++) { const yy = y - h + 8 + r*h/3; g.beginPath(); g.moveTo(x - w/2, yy); g.lineTo(x + w/2, yy); g.stroke(); } for (let k = 0; k < Math.floor(w/12); k++) { g.fillStyle = '#e8f8ff'; g.fillRect(x - w/2 + 2 + k*12, y - h - 7, 8, 8); }
      circ(g, x, y - h*.55, 10 + S, '#2f5fd0'); circ(g, x, y - h*.55, 7 + S, '#9fe8ff'); g.strokeStyle = '#2f5fd0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 6, y - h*.55 - 6); g.lineTo(x + 6, y - h*.55 + 6); g.moveTo(x + 6, y - h*.55 - 6); g.lineTo(x - 6, y - h*.55 + 6); g.stroke();
      g.fillStyle = '#5a7aa0'; rr(g, x - 7, y - 15, 14, 15, 4); g.fill();
      const rx = x + w/2 + 10; g.fillStyle = '#8D5B1D'; g.fillRect(rx - 10, y - 26, 20, 3); for (let i = 0; i < 2 + S; i++) { g.strokeStyle = '#c8ccd4'; g.lineWidth = 2; g.beginPath(); g.moveTo(rx - 8 + i*5, y); g.lineTo(rx - 8 + i*5, y - 32); g.stroke(); g.fillStyle = '#9fe8ff'; g.beginPath(); g.moveTo(rx - 11 + i*5, y - 32); g.lineTo(rx - 8 + i*5, y - 40); g.lineTo(rx - 5 + i*5, y - 32); g.fill(); }
      if (S >= 2) { g.fillStyle = '#b8e4ff'; g.fillRect(x - w/2 - 8, y - h - 22, 16, h + 22); g.fillStyle = '#64CDF5'; g.beginPath(); g.moveTo(x - w/2 - 11, y - h - 22); g.lineTo(x - w/2, y - h - 40); g.lineTo(x - w/2 + 11, y - h - 22); g.fill(); } },
  maproom:(g, x, y, lv, t) => { const S = st4(lv), r = 22 + S*4, h = 30 + S*10; shadow(g, x, y + 2, r); g.fillStyle = '#e8dcc0'; g.fillRect(x - r, y - h, r*2, h); g.fillStyle = '#c8b890'; for (let i = -r + 6; i < r; i += 10) g.fillRect(x + i, y - h, 2, h);
      g.fillStyle = '#2f5fd0'; g.beginPath(); g.arc(x, y - h, r + 3, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - r*.3, y - h - r*.4, r*.35, 0, TAU); g.fill();
      g.fillStyle = '#5a3a1a'; rr(g, x - 6, y - 16, 12, 16, 5); g.fill(); g.fillStyle = '#ffe9a0'; g.fillRect(x - r + 6, y - h + 8, 9, 8); g.fillRect(x + r - 15, y - h + 8, 9, 8);
      const tx = x + r*.45, ty = y - h - r*.8; g.save(); g.translate(tx, ty); g.rotate(-.5 + Math.sin(t*.4)*.2); g.fillStyle = '#8D5B1D'; rr(g, -3, -4, 22 + S*3, 8, 3); g.fill(); g.fillStyle = '#F9BF01'; g.fillRect(18 + S*3, -5, 4, 10); g.restore();
      if (S >= 1) { g.fillStyle = '#f4ead0'; rr(g, x - r - 30, y - 34, 24, 30, 3); g.fill(); g.strokeStyle = '#8D5B1D'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - r - 26, y - 26); g.quadraticCurveTo(x - r - 18, y - 32, x - r - 10, y - 20); g.stroke(); circ(g, x - r - 14, y - 16, 2, '#c8102e'); }
      if (S >= 2) { flag(g, x - r + 2, y - h - 6, '#c8102e', t, 22); flag(g, x + r - 2, y - h - 6, '#F9BF01', t, 22); } if (S >= 3) { const a = t*.8; circ(g, x + Math.cos(a)*(r + 14), y - h - 8 + Math.sin(a)*8, 4, '#D5F367'); } },
  infirmary:(g, x, y, lv, t) => { const S = st4(lv), w = 56 + S*10, h = 26 + S*7; house(g, x, y, w, h, '#fbfbff', '#e86a9a', {lit:1, roofH:16 + S*4}); const hx = x, hy = y - h - 2;
      g.fillStyle = '#e8395a'; g.beginPath(); g.moveTo(hx, hy + 5); g.bezierCurveTo(hx - 12, hy - 4, hx - 6, hy - 13, hx, hy - 6); g.bezierCurveTo(hx + 6, hy - 13, hx + 12, hy - 4, hx, hy + 5); g.fill();
      for (let i = 0; i < 1 + S; i++) { const bx = x + w/2 + 14 + (i % 2)*24, by = y - Math.floor(i/2)*14; g.fillStyle = '#8D5B1D'; g.fillRect(bx - 10, by - 5, 20, 5); g.fillStyle = '#fff'; rr(g, bx - 10, by - 9, 20, 5, 2); g.fill(); g.fillStyle = '#9fd0ff'; rr(g, bx + 2, by - 10, 7, 4, 2); g.fill(); }
      if (S >= 2) { g.fillStyle = 'rgba(232,57,90,' + (.25 + .2*Math.sin(t*3)) + ')'; g.beginPath(); g.arc(hx, hy - 3, 16, 0, TAU); g.fill(); } },
  beacon:(g, x, y, lv, t) => { const S = st4(lv), h = 60 + S*26, w = 18 + S*2; shadow(g, x, y, 16); g.fillStyle = '#8a96b0'; g.beginPath(); g.moveTo(x - w/2 - 4, y); g.lineTo(x - w/2 + 2, y - h); g.lineTo(x + w/2 - 2, y - h); g.lineTo(x + w/2 + 4, y); g.fill();
      g.strokeStyle = '#5a6278'; g.lineWidth = 1; for (let yy = y - 10; yy > y - h; yy -= 10) { g.beginPath(); g.moveTo(x - w/2, yy); g.lineTo(x + w/2, yy); g.stroke(); } for (let k = 0; k < 2 + S; k++) { g.fillStyle = k % 2 ? '#c8102e' : '#fff'; g.fillRect(x - w/2 + 1, y - h + 8 + k*16, w - 2, 6); }
      g.fillStyle = '#4a5468'; g.fillRect(x - w/2 - 3, y - h - 6, w + 6, 6); g.fillStyle = 'rgba(255,240,180,.95)'; g.fillRect(x - w/2 + 2, y - h - 20, w - 4, 14); g.fillStyle = '#4a5468'; g.beginPath(); g.moveTo(x - w/2 - 2, y - h - 20); g.lineTo(x, y - h - 32); g.lineTo(x + w/2 + 2, y - h - 20); g.fill();
      const a = t*1.4, L = 70 + S*25; g.fillStyle = 'rgba(255,240,170,.18)'; g.beginPath(); g.moveTo(x, y - h - 13); g.lineTo(x + Math.cos(a - .2)*L, y - h - 13 + Math.sin(a - .2)*L*.35); g.lineTo(x + Math.cos(a + .2)*L, y - h - 13 + Math.sin(a + .2)*L*.35); g.fill(); circ(g, x, y - h - 13, 5, '#fff6c8'); },
  mine:(g, x, y, lv, t) => { const S = st4(lv), r = 30 + S*5; shadow(g, x, y + 2, r); g.fillStyle = '#7a8296'; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r*.8, y - r*1.3, x, y - r*1.25); g.quadraticCurveTo(x + r*.9, y - r*1.3, x + r, y); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - r*1.18, r*.5, 5, 0, 0, TAU); g.fill();
      g.fillStyle = '#1c1c28'; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x - 12, y - 18); g.quadraticCurveTo(x, y - 30, x + 12, y - 18); g.lineTo(x + 12, y); g.fill(); g.strokeStyle = '#8D5B1D'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x - 14, y - 22); g.lineTo(x + 14, y - 22); g.lineTo(x + 14, y); g.stroke();
      for (let i = 0; i < 2 + S*2; i++) { const cx2 = x - r*.7 + (i*37 % (r*1.4)), cy2 = y - 10 - (i*23 % (r*.9)); g.fillStyle = 'rgba(100,205,245,' + (.7 + .3*Math.sin(t*3 + i)) + ')'; g.beginPath(); g.moveTo(cx2, cy2 - 7); g.lineTo(cx2 + 4, cy2); g.lineTo(cx2, cy2 + 4); g.lineTo(cx2 - 4, cy2); g.fill(); }
      g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, y + 2); g.lineTo(x + r + 18, y + 2); g.moveTo(x - 4, y + 7); g.lineTo(x + r + 18, y + 7); g.stroke(); const cx = x + r*.6 + Math.sin(t*.7)*8; g.fillStyle = '#5a5a6a'; rr(g, cx - 9, y - 9, 18, 10, 2); g.fill(); g.fillStyle = '#9fe8ff'; g.beginPath(); g.arc(cx, y - 9, 6, Math.PI, 0); g.fill();
      if (S >= 2) { g.strokeStyle = '#8D5B1D'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r + 4, y - 4); g.lineTo(x - r + 4, y - r - 20); g.lineTo(x - r + 26, y - r - 20); g.stroke(); g.strokeStyle = '#c8ccd4'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - r + 24, y - r - 20); g.lineTo(x - r + 24, y - r + 4 + Math.sin(t*2)*4); g.stroke(); } },
  warroom:(g, x, y, lv, t) => { const S = st4(lv), w = 52 + S*10, h = 22 + S*6; shadow(g, x, y + 2, w*.6); g.fillStyle = '#7a1a2a'; g.beginPath(); g.moveTo(x - w/2, y); g.lineTo(x - w/2, y - h); g.lineTo(x, y - h - 22 - S*4); g.lineTo(x + w/2, y - h); g.lineTo(x + w/2, y); g.fill();
      g.fillStyle = '#F9BF01'; g.fillRect(x - w/2, y - h - 2, w, 3); g.fillStyle = '#3a0a14'; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x, y - h + 2); g.lineTo(x + 9, y); g.fill(); flag(g, x, y - h - 22 - S*4, '#F9BF01', t, 18);
      for (let i = 0; i < S + 1; i++) { const bx = x - w/2 - 10 - i*12; g.fillStyle = '#5a3a1a'; g.fillRect(bx, y - 40, 2.5, 40); g.fillStyle = ['#c8102e', '#2f5fd0', '#00B451', '#8a5ae0'][i]; g.fillRect(bx + 2.5, y - 40, 9, 16); g.beginPath(); g.moveTo(bx + 2.5, y - 24); g.lineTo(bx + 7, y - 20); g.lineTo(bx + 11.5, y - 24); g.fill(); }
      g.fillStyle = '#8D5B1D'; g.fillRect(x + w/2 + 6, y - 12, 26, 5); g.fillRect(x + w/2 + 8, y - 7, 3, 7); g.fillRect(x + w/2 + 27, y - 7, 3, 7); g.fillStyle = '#e8dcc0'; g.fillRect(x + w/2 + 9, y - 15, 20, 4); circ(g, x + w/2 + 15, y - 14, 1.5, '#c8102e'); },
  hall:(g, x, y, lv, t) => { const S = st4(lv), w = 60 + S*10, h = 30 + S*8; shadow(g, x, y + 2, w*.6); g.fillStyle = '#eef2fa'; g.fillRect(x - w/2, y - h, w, h); g.fillStyle = '#dfe6f2'; for (let i = 0; i < 5; i++) g.fillRect(x - w/2 + 4 + i*(w - 14)/4, y - h, 6, h);
      g.fillStyle = '#2f5fd0'; g.beginPath(); g.moveTo(x - w/2 - 6, y - h); g.lineTo(x, y - h - 20 - S*5); g.lineTo(x + w/2 + 6, y - h); g.fill(); g.fillStyle = '#F9BF01'; g.fillRect(x - w/2 - 6, y - h - 2, w + 12, 3);
      const cy = y - h - 9 - S*2; g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(x - 9, cy + 4); g.lineTo(x - 9, cy - 4); g.lineTo(x - 4.5, cy); g.lineTo(x, cy - 6); g.lineTo(x + 4.5, cy); g.lineTo(x + 9, cy - 4); g.lineTo(x + 9, cy + 4); g.fill();
      g.fillStyle = '#c8102e'; g.fillRect(x - 9, y - 18, 18, 18); g.fillStyle = '#7a0a1a'; g.fillRect(x - 1, y - 18, 2, 18); if (S >= 1) { flag(g, x - w/2, y - h, '#c8102e', t, 24); flag(g, x + w/2, y - h, '#2f5fd0', t, 24); }
      if (S >= 2) { g.fillStyle = '#c8102e'; g.fillRect(x - 6, y, 12, 14); } },
  vault:(g, x, y, lv, t) => { const S = st4(lv), w = 40 + S*8, h = 28 + S*7, k = .5 + .5*Math.sin(t*2); shadow(g, x, y + 2, w*.6); g.fillStyle = '#e4e8f4'; g.fillRect(x - w/2, y - h, w, h); g.fillStyle = '#5a3aa0'; g.beginPath(); g.moveTo(x - w/2 - 8, y - h); g.quadraticCurveTo(x, y - h - 30 - S*4, x + w/2 + 8, y - h); g.fill();
      g.fillStyle = 'rgba(159,232,255,' + (.55 + .35*k) + ')'; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 9, y - 16); g.quadraticCurveTo(x, y - 28, x + 9, y - 16); g.lineTo(x + 9, y); g.fill();
      for (let i = 0; i < 2 + S; i++) { const a = t*.9 + i*TAU/(2 + S); circ(g, x + Math.cos(a)*(w/2 + 14), y - h*.6 + Math.sin(a)*12, 3.5, 'rgba(200,240,255,' + (.6 + .3*k) + ')'); }
      if (S >= 2) { g.fillStyle = 'rgba(159,232,255,' + .14*k + ')'; g.beginPath(); g.arc(x, y - h*.6, w*.9, 0, TAU); g.fill(); } }};
// FORGE MAX: a furnace hall whose fire takes the colour of the best grade you can forge (Snow → Celestial → Phoenix), bigger every level
NEW.forgemax = (g, x, y, lv, t) => { const k = Math.min(12, lv), w = 44 + k*3, h = 30 + k*2.6, fire = lv >= 3 ? ['#ff9a3c', '#ffd24a'] : lv == 2 ? ['#b9a8ff', '#efe8ff'] : ['#9fe8ff', '#ffffff'], fl = .5 + .5*Math.sin(t*7);
  shadow(g, x, y + 2, w*.65); g.fillStyle = '#4a4e5e'; rr(g, x - w/2, y - h, w, h, 5); g.fill(); g.fillStyle = '#5a6072'; for (let i = 0; i < 3; i++) g.fillRect(x - w/2, y - h + 8 + i*(h/3.4), w, 2);
  g.fillStyle = '#2a2a36'; g.beginPath(); g.moveTo(x - w/2 - 6, y - h); g.lineTo(x, y - h - 14 - k*1.2); g.lineTo(x + w/2 + 6, y - h); g.fill();
  const cw = 10 + k*.6, cx = x + w/2 - cw - 4; g.fillStyle = '#3a3a48'; g.fillRect(cx, y - h - 28 - k*1.5, cw, 30 + k*1.5); for (let i = 0; i < 2 + Math.floor(k/4); i++) { const s2 = (t*.7 + i*.4) % 1; circ(g, cx + cw/2 + Math.sin(s2*6 + i)*4, y - h - 30 - k*1.5 - s2*34, 2 + s2*3, 'rgba(' + (lv >= 3 ? '255,170,80,' : '190,220,255,') + (.8*(1 - s2)) + ')'); }
  g.fillStyle = '#14141c'; g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x - 13, y - 20); g.quadraticCurveTo(x, y - 32, x + 13, y - 20); g.lineTo(x + 13, y); g.fill();
  g.fillStyle = fire[0]; g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x - 8, y - 16 - 4*fl, x, y - 22 - 5*fl); g.quadraticCurveTo(x + 8, y - 16 - 4*fl, x + 9, y); g.fill();
  g.fillStyle = fire[1]; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x - 4, y - 9, x, y - 13 - 3*fl); g.quadraticCurveTo(x + 4, y - 9, x + 4, y); g.fill();
  g.fillStyle = '#6a6e7e'; g.fillRect(x - w/2 + 4, y - 10, 16, 6); g.fillRect(x - w/2 + 9, y - 4, 6, 4);   // anvil
  if (lv >= 6) { g.fillStyle = 'rgba(255,160,60,' + (.12 + .1*fl) + ')'; g.beginPath(); g.arc(x, y - h*.5, w*.75, 0, TAU); g.fill(); }
  if (lv >= 9) flag(g, x - w/2, y - h, '#ff9a3c', t, 26);
  if (lv >= 12) { const cy = y - h - 26 - k*1.2 + Math.sin(t*2)*3; g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(x, cy - 8); g.lineTo(x + 7, cy); g.lineTo(x, cy + 8); g.lineTo(x - 7, cy); g.fill(); } };

// 19f: NELL'S BAKERY (a cottage with a striped awning, a pie sign and a smoking chimney; bigger and fancier every level)
NEW.bakery = (g, x, y, lv, t) => { const k = Math.min(12, lv), w = 46 + k*2.4, h = 30 + k*1.8; shadow(g, x, y + 2, w*.62);
  g.fillStyle = '#f1dcc0'; rr(g, x - w/2, y - h, w, h, 4); g.fill(); g.strokeStyle = 'rgba(34,30,31,.45)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = '#9a4a32'; g.beginPath(); g.moveTo(x - w/2 - 6, y - h + 2); g.lineTo(x, y - h - 16 - k); g.lineTo(x + w/2 + 6, y - h + 2); g.fill();
  g.fillStyle = '#7a3a28'; g.fillRect(x + w*.22, y - h - 18 - k*.6, 8, 16); for (let i = 0; i < 3; i++) { const q = (t*.35 + i/3) % 1; g.fillStyle = 'rgba(255,255,255,' + (.55 - q*.5) + ')'; g.beginPath(); g.arc(x + w*.22 + 4 + Math.sin(q*5 + i)*3, y - h - 22 - k*.6 - q*22, 3 + q*5, 0, TAU); g.fill(); }
  const aw = w + 4; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff6e8' : '#c8102e'; g.fillRect(x - aw/2 + i*aw/6, y - h*.62, aw/6 + .5, 7); } g.fillStyle = '#c8102e'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x - aw/2 + (i + .5)*aw/6, y - h*.62 + 7, aw/12, 0, Math.PI); g.fill(); }
  g.fillStyle = '#7a5230'; rr(g, x - 7, y - 15, 14, 15, 3); g.fill(); g.fillStyle = 'rgba(255,220,140,.9)'; rr(g, x - w/2 + 6, y - 15, 12, 9, 2); g.fill(); rr(g, x + w/2 - 18, y - 15, 12, 9, 2); g.fill();
  g.fillStyle = '#e8b86a'; g.beginPath(); g.arc(x, y - h - 6, 7, Math.PI, 0); g.fill(); g.fillStyle = '#c8803a'; for (let i = 0; i < 3; i++) g.fillRect(x - 5 + i*4, y - h - 9, 2, 3);
  if (lv >= 4) { circ(g, x - w/2 - 5, y - 4, 5, '#e8b86a'); circ(g, x + w/2 + 5, y - 4, 5, '#c9584a'); } };
// 19f: THE SNOWBALL MUSEUM (columns and steps; a dome from level 6; a glowing snowball on top from level 9)
NEW.museum = (g, x, y, lv, t) => { const k = Math.min(12, lv), w = 40 + k*1.8, h = 30 + k*1.6; shadow(g, x, y + 2, w*.62);
  g.fillStyle = '#c8ccd4'; g.fillRect(x - w/2 - 4, y - 5, w + 8, 5); g.fillRect(x - w/2 - 2, y - 9, w + 4, 4);
  g.fillStyle = '#e8ecf2'; g.fillRect(x - w/2, y - h, w, h - 9); g.fillStyle = '#f6f8fb'; for (let i = 0; i < 4; i++) g.fillRect(x - w/2 + 3 + i*(w - 10)/3, y - h + 4, 5, h - 14);
  g.fillStyle = '#dfe4ec'; g.beginPath(); g.moveTo(x - w/2 - 4, y - h); g.lineTo(x, y - h - 12); g.lineTo(x + w/2 + 4, y - h); g.fill(); g.strokeStyle = 'rgba(34,30,31,.4)'; g.lineWidth = 1; g.stroke();
  if (lv >= 6) { g.fillStyle = '#9fb4d0'; g.beginPath(); g.arc(x, y - h - 10, 10 + k*.3, Math.PI, 0); g.fill(); }
  if (lv >= 9) { const b = 1 + .08*Math.sin(t*3); circ(g, x, y - h - 26 - k*.3, 5*b, '#ffffff'); circ(g, x, y - h - 26 - k*.3, 8*b, 'rgba(159,232,255,.35)'); }
  g.fillStyle = '#5a6072'; rr(g, x - 6, y - 21, 12, 12, 2); g.fill(); g.fillStyle = '#2f5fd0'; g.fillRect(x - w/2 + 2, y - h + 2, w - 4, 3); };
Object.assign(ROOM, NEW);
// INTERIORS: the Pantry, Training Yard and Snow Well get a small house with a door from level 3 (their old look stands in front of / beside it), so they are real buildings you can walk into
for (const [id, wall, roof, dx, up] of [['pantry', '#c9a56a', '#8a4a2a', 24, 0], ['yard', '#c4cede', '#c8102e', 0, 30], ['well', '#c8d2de', '#2f5fd0', 26, 0]]) { const old = ROOM[id]; ROOM[id] = (g, x, y, lv, t) => { if (lv < 3) return old(g, x, y, lv, t); house(g, x - dx, y - up, id == 'yard' ? 70 : 42, 28, wall, roof, {lit:1}); g.save(); g.translate(dx*.9, up ? 6 : 4); old(g, x, y, lv, t); g.restore(); }; }
const NEWB = Object.keys(NEW);
// levels 5–12 dress every building up: lanterns, banners, a stone plinth, a crystal, gold trim, a glow, sparkles, a crown
const dress = (g, x, y, lv, t, low, w, top) => { if (lv < 5) return;
  if (lv >= 7) { g.fillStyle = '#9aa4b8'; rr(g, x - w/2 - 6, y - 3, w + 12, 7, 3); g.fill(); g.fillStyle = '#c8d0dc'; g.fillRect(x - w/2 - 6, y - 3, w + 12, 2); }
  for (const sx of [-1, 1]) { const lx = x + sx*(w/2 + 12); g.fillStyle = '#3a3a4a'; g.fillRect(lx - 1.5, y - 26, 3, 26); g.fillStyle = 'rgba(255,220,120,' + (.75 + .25*Math.sin(t*5 + sx)) + ')'; rr(g, lx - 4, y - 34, 8, 9, 2); g.fill(); }
  if (lv >= 6) { const bx = x - w/2 + 6; g.fillStyle = '#2f5fd0'; g.fillRect(bx, top + 8, 9, 18); g.beginPath(); g.moveTo(bx, top + 26); g.lineTo(bx + 4.5, top + 22); g.lineTo(bx + 9, top + 26); g.fill(); g.fillStyle = '#F9BF01'; g.fillRect(bx + 3, top + 12, 3, 3); }
  if (lv >= 8) { g.fillStyle = 'rgba(159,232,255,.95)'; g.beginPath(); g.moveTo(x, top - 22); g.lineTo(x + 6, top - 12); g.lineTo(x, top - 4); g.lineTo(x - 6, top - 12); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); }
  if (lv >= 9) { g.strokeStyle = '#F9BF01'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w/2, y - 5); g.lineTo(x + w/2, y - 5); g.stroke(); }
  if (lv >= 11 && !low) for (let i = 0; i < 4; i++) { const a = t*1.1 + i*TAU/4; circ(g, x + Math.cos(a)*(w/2 + 6), top + 10 + Math.sin(a)*10, 2.2, 'rgba(255,255,255,.9)'); }
  if (lv >= 12) { const cy = top - 30 + Math.sin(t*2)*3; g.fillStyle = '#ff5fd2'; g.beginPath(); g.moveTo(x - 9, cy + 4); g.lineTo(x - 9, cy - 4); g.lineTo(x - 4.5, cy); g.lineTo(x, cy - 7); g.lineTo(x + 4.5, cy); g.lineTo(x + 9, cy - 4); g.lineTo(x + 9, cy + 4); g.fill(); circ(g, x, cy - 7, 2, '#D5F367'); } };
// rough size of each building at its biggest base look (for the dressing): [width, height]
const BOX = {bakery:[74, 70], museum:[58, 72], barracks:[80, 80], guard:[36, 100], forge:[80, 66], kitchen:[70, 74], pantry:[90, 62], trophy:[76, 66], shrine:[62, 70], yard:[100, 76], well:[80, 62], lodge:[70, 80], armory:[66, 60], maproom:[56, 80], infirmary:[66, 66], beacon:[24, 130], mine:[70, 54], warroom:[66, 60], hall:[76, 70], vault:[54, 70], forgemax:[76, 84]};
const building = (g, id, x, y, lv, t, low) => { const [bw, bh] = BOX[id] || [60, 60], sc = lv > 4 ? 1 + .035*(lv - 4) : 1;
  if (lv >= 10 && !low) { const k = .5 + .5*Math.sin(t*1.6); g.fillStyle = 'rgba(160,230,255,' + (.10 + .08*k) + ')'; g.beginPath(); g.ellipse(x, y - bh*.45*sc, bw*.85*sc, bh*.7*sc, 0, 0, TAU); g.fill(); }
  g.save(); g.translate(x, y); g.scale(sc, sc); ROOM[id](g, 0, 0, NEWB.includes(id) ? lv : Math.min(4, lv), t); dress(g, 0, 0, lv, t, low, bw, -bh); g.restore(); };
// ---------- the keep (your castle's main building): grows through all 12 levels ----------
const keep = (g, fx, fy, T, t, low) => { const L = WL[T], s2 = 1 + Math.min(T, 3)*.25; g.save(); g.translate(fx, fy); g.scale(s2, s2);
  const body = T >= 3 ? L.c : T >= 1 ? '#e8f4ff' : '#e8f4ff', spire = T >= 2 ? (L.spire || '#64CDF5') : '#9ec4e8';
  if (L.glow && !low && T >= 3) { g.fillStyle = 'rgba(' + L.glow + ',' + (.16 + .1*Math.sin(t*2)) + ')'; g.beginPath(); g.arc(0, -40, 58, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(0, 4, 52, 10, 0, 0, TAU); g.fill(); g.fillStyle = body; rr(g, -44, -40, 88, 44, 6); g.fill(); g.strokeStyle = L.line; g.lineWidth = 2; rr(g, -44, -40, 88, 44, 6); g.stroke();
  for (let i = -44; i < 44; i += 12) { g.fillStyle = body; g.fillRect(i, -48, 8, 9); }
  if (L.butt) for (const sx of [-1, 1]) { g.fillStyle = L.line; g.beginPath(); g.moveTo(sx*44, 4); g.lineTo(sx*54, 4); g.lineTo(sx*44, -24); g.fill(); }
  const towers = [-50, 50, -26, 26, ...(T >= 6 ? [-36, 36] : []), ...(T >= 9 ? [0] : [])], nT = Math.min(towers.length, T + 1);
  for (let i = 0; i < nT; i++) { const tx2 = towers[i], th = 62 + Math.min(i, 3)*4 + Math.max(0, T - 3) + (tx2 == 0 ? 10 : 0); g.fillStyle = T >= 3 ? L.top : '#dcecfa'; rr(g, tx2 - 9, -th, 18, th + 4, 4); g.fill(); g.strokeStyle = L.line; g.lineWidth = 1; g.stroke();
    g.fillStyle = spire; g.beginPath(); g.moveTo(tx2 - 11, -th); g.lineTo(tx2, -th - 16 - Math.min(i, 3)*2 - Math.max(0, T - 3)); g.lineTo(tx2 + 11, -th); g.fill(); const tip = -th - 16 - Math.min(i, 3)*2 - Math.max(0, T - 3);
    if (L.fangs) { g.fillStyle = '#e8f8ff'; for (const fx2 of [-7, 0, 7]) { g.beginPath(); g.moveTo(tx2 + fx2 - 2.5, -th + 4); g.lineTo(tx2 + fx2, -th + 12); g.lineTo(tx2 + fx2 + 2.5, -th + 4); g.fill(); } }
    if (L.crys && !low) circ(g, tx2, tip - 6 + Math.sin(t*2 + i)*2, 3.5, 'rgba(159,232,255,.95)');
    if (L.stars && i == 0) { g.fillStyle = '#F9BF01'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI/2 + k*Math.PI/5, r2 = k % 2 ? 2.2 : 5; g.lineTo(tx2 + Math.cos(a)*r2, tip - 4 + Math.sin(a)*r2); } g.fill(); }
    else { g.strokeStyle = '#8D5B1D'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx2, tip); g.lineTo(tx2, tip - 14); g.stroke(); g.fillStyle = FLAG_C[(i + T) % FLAG_C.length]; g.beginPath(); g.moveTo(tx2, tip - 14); g.lineTo(tx2 + 10 + Math.sin(t*4 + i)*2, tip - 10); g.lineTo(tx2, tip - 6); g.fill(); } }
  if (L.gold) { g.strokeStyle = L.gold; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-44, -38); g.lineTo(44, -38); g.stroke(); }
  if (T >= 4) for (const sx of [-1, 1]) { g.fillStyle = FLAG_C[T]; g.fillRect(sx*22 - 6, -34, 12, 22); g.beginPath(); g.moveTo(sx*22 - 6, -12); g.lineTo(sx*22, -17); g.lineTo(sx*22 + 6, -12); g.fill(); g.fillStyle = '#fff'; g.fillRect(sx*22 - 1.5, -28, 3, 8); }
  g.fillStyle = '#5a7aa0'; g.beginPath(); g.arc(0, 4, 12, Math.PI, 0); g.fill(); if (T >= 5) { g.fillStyle = 'rgba(255,230,150,.8)'; g.beginPath(); g.arc(0, 4, 8, Math.PI, 0); g.fill(); }
  if (L.beams && !low) { g.fillStyle = 'rgba(255,255,255,' + (.08 + .05*Math.sin(t*1.3)) + ')'; for (const bx of [-30, 0, 30]) { g.beginPath(); g.moveTo(bx - 4, -60); g.lineTo(bx - 14, -200); g.lineTo(bx + 14, -200); g.lineTo(bx + 4, -60); g.fill(); } }
  if (L.wild && !low) { for (let i = 0; i < 6; i++) { const a = t*.7 + i*TAU/6; circ(g, Math.cos(a)*64, -60 + Math.sin(a)*14, 3, ['#ff5fd2', '#D5F367', '#64CDF5'][i % 3]); } }
  g.restore(); };
// aurora ribbons over the castle (Aurora Citadel and up), stars and string lights
const sky = (g, o) => { const {TS, t, tier, low, onScreen} = o, L = WL[tier]; if (!L.aur || low) return; const x0 = X0*TS, x1 = (X1 + 1)*TS, yb = Y0*TS - 120; if (!onScreen((x0 + x1)/2, yb, 900)) return;
  const bands = L.aur == 2 ? [['255,95,210', 0], ['213,243,103', 1.7], ['100,205,245', 3.1]] : [['120,255,190', 0], ['150,120,255', 2]];
  bands.forEach(([c, ph], bi) => { g.fillStyle = 'rgba(' + c + ',.13)'; g.beginPath(); for (let x = x0; x <= x1; x += 24) { const yy = yb - 40*bi + Math.sin(x*.004 + t*.5 + ph)*36; x == x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } for (let x = x1; x >= x0; x -= 24) { const yy = yb - 40*bi + 90 + Math.sin(x*.005 + t*.6 + ph)*30; g.lineTo(x, yy); } g.closePath(); g.fill(); });
  if (L.stars) for (let i = 0; i < 24; i++) { const sx = x0 + (i*1777 % (x1 - x0)), sy = yb - 60 + (i*733 % 220), k = .5 + .5*Math.sin(t*3 + i*1.7); g.fillStyle = 'rgba(255,255,255,' + (.35 + .5*k) + ')'; g.fillRect(sx, sy, 2.5, 2.5); } };

const draw = (g, o) => { const {TS, t, RL, M, N, WALL, onScreen, low, font} = o, tier = Math.max(0, Math.min(WL.length - 1, o.tier|0)), L = WL[tier];
  const isW = (x, y) => M[y*N + x] == WALL, px = x => (x + .5)*TS, py = y => (y + .5)*TS;
  sky(g, {TS, t, tier, low, onScreen});
  // the walls: one block per wall tile, crenellations on top from the Ice Fort on
  for (let x = X0; x <= X1; x++) for (let y = Y0; y <= Y1; y++) { if (!onEdge(x, y)) continue; if (!isW(x, y) || !onScreen(px(x), py(y), 80)) continue;
    const sx = x*TS, sy = Math.min(y*TS, y*TS + TS - L.h - 14); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(sx, y*TS + TS - 6, TS, 8); g.fillStyle = L.c; g.fillRect(sx, sy, TS, y*TS + TS - sy); g.fillStyle = L.top; g.fillRect(sx, sy, TS, 8);
    g.strokeStyle = L.line; g.lineWidth = 1; for (let r = 0; r < 3; r++) { const yy = sy + 10 + r*((L.h + 4)/3); g.beginPath(); g.moveTo(sx, yy); g.lineTo(sx + TS, yy); g.stroke(); const off = r % 2 ? TS/2 : TS/4; g.beginPath(); g.moveTo(sx + off, yy); g.lineTo(sx + off, yy + (L.h + 4)/3); g.stroke(); }
    if (L.cren) for (let k = 0; k < 3; k++) { g.fillStyle = L.top; g.fillRect(sx + 3 + k*16, sy - 8, 10, 9); if (L.fangs) { g.fillStyle = '#e8f8ff'; g.beginPath(); g.moveTo(sx + 5 + k*16, sy + 8); g.lineTo(sx + 8 + k*16, sy + 16); g.lineTo(sx + 11 + k*16, sy + 8); g.fill(); } }
    if (L.gold) { g.fillStyle = L.gold; g.fillRect(sx, sy + 7, TS, 2); }
    if (L.lights && (x + y) % 2 == 0) { const on2 = Math.sin(t*3 + x*.9 + y) > -.2; circ(g, sx + TS/2, sy - 12, 2.5, on2 ? FLAG_C[(x + y) % FLAG_C.length] : 'rgba(255,255,255,.3)'); }
    if (L.butt && (x + y) % 6 == 0) { g.fillStyle = L.line; g.fillRect(sx + TS/2 - 5, sy + 8, 10, y*TS + TS - sy - 8); }
    if (tier >= 4 && (x*7 + y*3) % 9 == 0 && WARDS.some(w => y == w[2] || y == w[3])) { g.fillStyle = FLAG_C[tier]; g.fillRect(sx + 14, sy + 10, 20, Math.min(30, L.h - 8)); g.beginPath(); g.moveTo(sx + 14, sy + 10 + Math.min(30, L.h - 8)); g.lineTo(sx + 24, sy + 4 + Math.min(30, L.h - 8)); g.lineTo(sx + 34, sy + 10 + Math.min(30, L.h - 8)); g.fill(); g.fillStyle = L.gold || '#fff'; circ(g, sx + 24, sy + 20, 3.5, L.gold || '#fff'); }
    if (L.glow && !low) { g.fillStyle = 'rgba(' + L.glow + ',' + (.12 + .08*Math.sin(t*2 + x + y)) + ')'; g.fillRect(sx, sy - 8, TS, L.h + 22); }
    if (L.crys && !low && (x + y) % 5 == 0) { g.fillStyle = 'rgba(159,232,255,.9)'; g.beginPath(); g.moveTo(sx + 24, sy - 30 + Math.sin(t*2 + x)*3); g.lineTo(sx + 29, sy - 20); g.lineTo(sx + 24, sy - 12); g.lineTo(sx + 19, sy - 20); g.fill(); } }
  // gates: posts and an arch over every gap in the walls
  const gates = [], gk = {}; for (const [a0, b0, c0, d0] of WARDS) { for (const y of [c0, d0]) { let run = null; for (let x = a0; x <= b0 + 1; x++) { const open = x <= b0 && !isW(x, y) && x != a0 && x != b0; if (open && !run) run = {a:x, y, h:1}; if (!open && run) { run.b = x - 1; if (!gk['h' + run.a + ',' + y]) { gk['h' + run.a + ',' + y] = 1; gates.push(run); } run = null; } } }
    for (const x of [a0, b0]) { let run = null; for (let y = c0; y <= d0 + 1; y++) { const open = y <= d0 && !isW(x, y) && y != c0 && y != d0; if (open && !run) run = {a:y, x, h:0}; if (!open && run) { run.b = y - 1; if (!gk['v' + x + ',' + run.a]) { gk['v' + x + ',' + run.a] = 1; gates.push(run); } run = null; } } } }
  const torch = (x, y) => { if (L.torch) circ(g, x, y, 5, 'rgba(' + L.torch + ',' + (.6 + .3*Math.sin(t*10 + x + y)) + ')'); };
  for (const G of gates) { if (G.h) { const xa = G.a*TS, xb = (G.b + 1)*TS, yy = G.y*TS + TS, top = yy - L.h - 40; if (!onScreen((xa + xb)/2, yy, 200)) continue;
      for (const xx of [xa - 10, xb - 6]) { g.fillStyle = L.c; g.fillRect(xx, top, 16, yy - top); g.fillStyle = L.top; g.fillRect(xx - 3, top - 8, 22, 10); torch(xx + 8, top + 14); }
      g.strokeStyle = L.c; g.lineWidth = 8; g.beginPath(); g.moveTo(xa - 2, top + 4); g.quadraticCurveTo((xa + xb)/2, top - 26 - tier*4, xb + 2, top + 4); g.stroke(); if (L.gold) { g.strokeStyle = L.gold; g.lineWidth = 2; g.stroke(); }
      flag(g, (xa + xb)/2, top - 18 - tier*4, FLAG_C[tier], t, 22); }
    else { const ya = G.a*TS, yb = (G.b + 1)*TS, xx = G.x*TS + TS/2; if (!onScreen(xx, (ya + yb)/2, 200)) continue; for (const yy of [ya - 6, yb + 6]) { g.fillStyle = L.c; g.fillRect(xx - 10, yy - L.h - 30, 20, L.h + 30); g.fillStyle = L.top; g.fillRect(xx - 13, yy - L.h - 38, 26, 10); torch(xx, yy - L.h - 16); } flag(g, xx, ya - L.h - 38, FLAG_C[tier], t, 20); } }
  // corner towers (Ice Fort and up), taller every level; snow turrets on them = Defenses level
  if (tier >= 1) { const corners = [[26, 58], [62, 58], [26, 108], [62, 108], [84, 80], [84, 108], [62, 80], ...(tier >= 2 ? [[40, 58], [48, 58], [26, 82], [26, 90]] : []), ...(tier >= 5 ? [[40, 108], [48, 108], [84, 90], [84, 98], [62, 90], [62, 98]] : [])].filter(([cx, cy]) => isW(cx, cy)), def = RL('defenses');
    corners.forEach(([cx, cy], i) => { const x = px(cx), y = cy*TS + TS, H = 40 + Math.min(tier, 3)*22 + Math.max(0, tier - 3)*9, tw = 20 + Math.max(0, tier - 3)*1.5; if (!onScreen(x, y, 200)) return; shadow(g, x, y, 26); g.fillStyle = L.c; rr(g, x - tw, y - H, tw*2, H, 4); g.fill(); g.strokeStyle = L.line; g.lineWidth = 1.5; g.stroke();
      if (L.gold) { g.fillStyle = L.gold; g.fillRect(x - tw, y - H + 6, tw*2, 3); }
      const roofH = 30 + tier*8; g.fillStyle = L.spire ? L.spire : tier >= 3 ? '#64CDF5' : tier >= 2 ? '#5a7aa0' : L.top; g.beginPath(); g.moveTo(x - tw - 4, y - H); g.lineTo(x, y - H - roofH); g.lineTo(x + tw + 4, y - H); g.fill();
      if (tier >= 6) { g.fillStyle = L.top; g.beginPath(); g.moveTo(x - tw - 2, y - H); g.lineTo(x - tw*.6, y - H - roofH*.55); g.lineTo(x - tw*.2, y - H); g.fill(); g.beginPath(); g.moveTo(x + tw*.2, y - H); g.lineTo(x + tw*.6, y - H - roofH*.55); g.lineTo(x + tw + 2, y - H); g.fill(); }
      if (L.glow && tier >= 3 && !low) { g.fillStyle = 'rgba(' + L.glow + ',' + (.25 + .15*Math.sin(t*3 + i)) + ')'; g.beginPath(); g.arc(x, y - H - 20, 26 + tier, 0, TAU); g.fill(); }
      if (L.crys && !low) { const a = t + i; circ(g, x + Math.cos(a)*18, y - H - roofH - 10 + Math.sin(a)*5, 3.5, 'rgba(200,245,255,.95)'); }
      if (tier >= 4) for (let k = 0; k < Math.min(4, tier - 3); k++) { g.fillStyle = 'rgba(255,230,150,' + (.6 + .4*Math.sin(t*4 + k + i)) + ')'; g.fillRect(x - 4, y - H + 14 + k*14, 8, 8); }
      flag(g, x, y - H - roofH, FLAG_C[(i + tier) % FLAG_C.length], t, 18);
      if (i < def) { const a = Math.sin(t*.8 + i)*.6; g.save(); g.translate(x, y - H*.55); g.rotate(a); g.fillStyle = '#4a5468'; rr(g, -6, -6, 26, 12, 4); g.fill(); g.restore(); circ(g, x, y - H*.55, 9, '#e8f4ff'); g.fillStyle = '#fff'; g.font = '700 7px ' + font; g.textAlign = 'center'; g.fillText('TURRET', x, y - H*.55 + 20); } }); }
  // the plots (ground + fence first, so buildings and people draw over them), then the buildings, 1.8× bigger than they used to be, each with a big sign
  for (const S of SOON) { const cx = (S[0] + S[2]/2)*TS, cy = (S[1] + S[3]/2)*TS; if (!onScreen(cx, cy, 260)) continue; fence(g, S, TS); if (S[5] != 'ARCADE TENT') bigSign(g, cx, cy + 8, S[5], font, 'rgba(90,90,100,.9)'); }
  for (const id in PLOTS) { const P = PLOTS[id]; if (onScreen((P[0] + P[2]/2)*TS, (P[1] + P[3]/2)*TS, 300)) fence(g, P, TS); }
  for (const id in SPOTS) { const [tx, ty] = SPOTS[id], x = (tx + .5)*TS, y = (ty + .9)*TS; if (!onScreen(x, y, 360)) continue; const lv = RL(id); if (!lv) { if (!o.open || o.open(id)) plot(g, x, y - 30, t, font, NAMES[id].replace('Mau Mau’s ', '').replace('Royal Guard ', 'Guard ').replace('Cocoa ', '').replace('Spirit ', '').replace('Frost Crystal ', '')); continue; }
    g.save(); g.translate(x, y - 10); g.scale(BSC, BSC); building(g, id, 0, 0, lv, t, low); g.restore(); const nm = NAMES[id] + ' · Lv ' + lv; bigSign(g, x, y + 22, nm, font); g.font = '800 12px ' + font; const w = g.measureText(nm).width + 18;
    if (o.dot && o.dot(id)) circ(g, x + w/2 - 2, y + 3, 5.5, '#FF4539'); } };
A.snowCastle = {PLOTS, SOON, BSC, BOX, WARDS, X0, X1, Y0, Y1, SPOTS, NAMES, TIERS:WL.length, draw, keep};
})();
