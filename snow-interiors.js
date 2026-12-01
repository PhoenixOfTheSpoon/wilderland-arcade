// Wilderland Arcade · Snow Kingdom · BUILDING INTERIORS (snow-interiors.js) · specs/interiors.md
// Part 1: the enter/exit system, the "first real building level" of every Camp Cocoa room, and the FORGE as the first interior.
// An interior is an OVERLAY MODE of the world (see HANDOFF "INTERIORS ARCHITECTURE"): while you are inside, the world is paused
// (nothing spawns, nothing hurts), snow-world asks this module for things(), movement and the world layer of the picture.
// The room is laid out in world pixels centred on its door, so the region, minimap and area music stay right.
// Save: W.ins {id, fl} while inside (the saved position is the doorstep). snow-world: IN = A.snowInteriors(C).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F';
// ANCHOR: the first level at which each room LOOKS like a real building (walls, a roof and a door). Below it E opens the panel as before.
const REAL = {barracks:2, guard:2, forge:2, kitchen:2, pantry:3, trophy:2, shrine:2, yard:3, well:3, lodge:1, armory:1, maproom:1, infirmary:1, beacon:1, mine:1, warroom:1, hall:1, vault:1, forgemax:1};
// ---------- house-style drawing helpers (bold even outlines with round ends, flat warm colours, one flat shade) ----------
const ol = (g, w) => { g.strokeStyle = INK; g.lineWidth = w || 2.5; g.lineJoin = 'round'; g.lineCap = 'round'; };
const box = (g, x, y, w, h, c, r) => { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r == null ? 4 : r); else g.rect(x, y, w, h); g.fill(); ol(g); g.stroke(); };
const shade = (g, x, y, w, h) => { g.fillStyle = 'rgba(34,30,31,.16)'; g.fillRect(x, y, w, h); };
const grain = (g, x, y, w, h, seed) => { g.strokeStyle = 'rgba(34,30,31,.13)'; g.lineWidth = 1; for (let i = 0; i < Math.round(w*h/2600); i++) { const a = Math.sin(seed + i*12.9898)*43758.5453, r1 = a - Math.floor(a), b = Math.sin(seed + i*78.233)*12543.21, r2 = b - Math.floor(b); const px = x + 6 + r1*(w - 30), py = y + 4 + r2*(h - 8); g.beginPath(); g.moveTo(px, py); g.lineTo(px + 8 + r2*12, py); g.stroke(); } };
// ANCHOR: props. Each: {k, x, y (the middle of its base, room pixels), solid:[w, h] footprint or null, art:[w, h] (box redrawn over you when you stand behind it), d(g) drawn at 0,0}
const PROP = {
  hearth:{solid:[112, 34], art:[124, 96], d:g => { box(g, -56, -70, 112, 88, '#8a7f86', 6); box(g, -40, -34, 80, 46, '#3a2f36', 8); g.fillStyle = '#ff9a3c'; g.beginPath(); g.ellipse(0, 4, 30, 9, 0, 0, TAU); g.fill(); box(g, -22, -96, 44, 30, '#7a7078', 3); shade(g, 30, -68, 24, 84); },
    live:(g, t) => { const k = .6 + .4*Math.sin(t*9); g.fillStyle = 'rgba(255,170,70,' + (.55 + .3*k) + ')'; g.beginPath(); g.moveTo(-18, 4); g.quadraticCurveTo(-8, -22 - 8*k, 0, -6); g.quadraticCurveTo(8, -26 - 6*k, 18, 4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,150,60,' + (.10 + .06*k) + ')'; g.beginPath(); g.arc(0, 0, 120, 0, TAU); g.fill(); }},
  anvil:{solid:[46, 18], art:[60, 50], d:g => { g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(0, 6, 28, 7, 0, 0, TAU); g.fill(); box(g, -12, -8, 24, 14, '#6a5038', 3); g.fillStyle = '#5a5d6a'; g.beginPath(); g.moveTo(-26, -30); g.lineTo(22, -30); g.lineTo(30, -24); g.lineTo(14, -18); g.lineTo(10, -8); g.lineTo(-10, -8); g.lineTo(-14, -18); g.lineTo(-26, -20); g.closePath(); g.fill(); ol(g); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-22, -29, 40, 3); }},
  barrel:{solid:[30, 16], art:[36, 48], d:g => { box(g, -15, -36, 30, 42, '#3f6f8f', 8); g.fillStyle = '#9fd4ee'; g.beginPath(); g.ellipse(0, -34, 12, 4, 0, 0, TAU); g.fill(); ol(g, 2); g.beginPath(); g.moveTo(-15, -22); g.lineTo(15, -22); g.moveTo(-15, -6); g.lineTo(15, -6); g.stroke(); }},
  bench:{solid:[96, 24], art:[100, 60], d:g => { box(g, -48, -30, 96, 12, '#a9743c', 3); box(g, -44, -18, 8, 26, '#7a5230', 2); box(g, 36, -18, 8, 26, '#7a5230', 2); box(g, -30, -40, 22, 10, '#5a5d6a', 2); ol(g, 3); g.beginPath(); g.moveTo(8, -34); g.lineTo(30, -40); g.stroke(); box(g, 26, -46, 12, 8, '#5a5d6a', 2); }},
  rack:{solid:null, art:[0, 0], d:g => { box(g, -50, -50, 100, 8, '#7a5230', 2); ol(g, 3); for (let i = 0; i < 5; i++) { const x = -38 + i*19; g.beginPath(); g.moveTo(x, -42); g.lineTo(x, -22 - (i % 2)*8); g.stroke(); box(g, x - 5, -24 - (i % 2)*8, 10, i % 2 ? 6 : 10, '#5a5d6a', 2); } }},
  grind:{solid:[40, 18], art:[48, 56], d:g => { box(g, -18, -10, 36, 16, '#7a5230', 3); g.fillStyle = '#9a9aa6'; g.beginPath(); g.arc(0, -24, 20, 0, TAU); g.fill(); ol(g); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, -24, 3, 0, TAU); g.fill(); }},
  coal:{solid:[52, 20], art:[56, 44], d:g => { box(g, -26, -22, 52, 28, '#6a5038', 3); g.fillStyle = '#2a2630'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-18 + i*7, -24 - (i % 2)*4, 6, 0, TAU); g.fill(); } }},
  crates:{solid:[58, 22], art:[62, 62], d:g => { box(g, -29, -26, 30, 32, '#b8834a', 3); box(g, 1, -22, 28, 28, '#a9743c', 3); box(g, -16, -52, 28, 26, '#c08f55', 3); ol(g, 1.5); g.beginPath(); g.moveTo(-29, -10); g.lineTo(1, -10); g.moveTo(1, -8); g.lineTo(29, -8); g.stroke(); }},
  ingots:{solid:[70, 18], art:[74, 66], d:g => { box(g, -35, -60, 70, 66, '#7a5230', 3); for (let r = 0; r < 3; r++) { box(g, -31, -54 + r*20, 62, 4, '#5a3d24', 1); for (let i = 0; i < 4; i++) box(g, -27 + i*15, -50 + r*20 - 10, 11, 8, ['#c8a04a', '#9fb4c8', '#c97a4a'][r], 2); } }},
  desk:{solid:[84, 24], art:[88, 60], d:g => { box(g, -42, -28, 84, 14, '#a9743c', 3); box(g, -38, -14, 10, 22, '#7a5230', 2); box(g, 28, -14, 10, 22, '#7a5230', 2); box(g, -22, -38, 30, 10, '#f1e6cc', 2); ol(g, 1.2); g.beginPath(); g.moveTo(-18, -34); g.lineTo(4, -34); g.stroke(); box(g, 20, -44, 8, 16, '#c8a04a', 3); }},
  bed:{solid:[66, 30], art:[70, 52], d:g => { box(g, -33, -22, 66, 34, '#7a5230', 4); box(g, -29, -26, 58, 30, '#c9584a', 5); box(g, -27, -30, 22, 14, '#f4efe6', 5); }},
  rug:{solid:null, art:[0, 0], d:g => { g.fillStyle = '#9c4a3c'; g.beginPath(); g.ellipse(0, 0, 70, 26, 0, 0, TAU); g.fill(); ol(g, 2); g.stroke(); g.strokeStyle = '#e8c27a'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 54, 18, 0, 0, TAU); g.stroke(); }},
  stairs:{solid:null, art:[0, 0], d:g => { for (let i = 0; i < 5; i++) box(g, -30, -8 - i*11, 60, 11, i % 2 ? '#b8834a' : '#a9743c', 2); box(g, -36, -56, 6, 60, '#7a5230', 2); box(g, 30, -56, 6, 60, '#7a5230', 2); }}};
// ANCHOR: floor plans. plan(id, lv) → {name, tier, floors:[{w, h (room pixels), wall, floor, parts:[x-positions of inner walls], props:[[k, x, y]], stations:[{x, y, n, k}], up|down:{x, y}}]}
const TIER = lv => lv >= 9 ? 3 : lv >= 5 ? 2 : 1;
const PLAN = {
  forge:lv => { const T = TIER(lv), w = [480, 672, 768][T - 1], h = [288, 336, 384][T - 1], F = {w, h, wall:'#6e6570', floor:'#8f7358', parts:[], props:[['hearth', 130, 18], ['rack', 290, 0], ['anvil', 150, 140], ['barrel', 60, 110], ['bench', w - (T > 1 ? w*.34 + 70 : 80), 40], ['rug', w/2, h - 70]], stations:[{x:150, y:172, n:'Forge', k:'panel'}]};
    if (T >= 2) { F.parts.push({x:Math.round(w*.68), gap:[h*.42, h*.42 + 70]}); F.props.push(['grind', 250, 200], ['coal', 40, 44], ['ingots', w - 60, 26], ['crates', w - 150, 30], ['crates', w - 60, h - 40]); }
    const fl = [F]; if (T >= 3) { F.up = {x:w - 60, y:150}; F.props.push(['stairs', w - 60, 130], ['barrel', 330, 60]); fl.push({w:480, h:240, wall:'#7a6a5c', floor:'#a08462', parts:[], props:[['desk', 130, 40], ['bed', 400, 44], ['rug', 240, 150], ['ingots', 270, 26], ['stairs', 60, 120]], stations:[{x:130, y:72, n:'Forge', k:'panel'}], down:{x:60, y:140}}); }
    return {name:'Forge', tier:T, floors:fl}; }};
const WALL = 72;   // height of the back wall band above the floor (the 3/4 view)
A.snowInteriors = C => { const {W, TS, p} = C; let cur = null, pend = null, veil = 0, veilUp = 0, force = null, canAll = false, boxesOn = false, cache = {}, inAt = 0;
  const lvOf = id => force && force.id == id ? force.lv : C.lv(id), isReal = id => lvOf(id) >= (REAL[id] || 99), has = id => !!PLAN[id] && isReal(id);
  const note = id => { const lv = lvOf(id), r = REAL[id]; return lv > 0 && r && lv < r ? 'Upgrade to Level ' + r + ' to build a real ' + C.name(id) + ' you can walk into.' : null; };
  const doorAt = id => { const sp = C.SPOTS[id]; return {x:(sp[0] + .5)*TS, y:(sp[1] + .9)*TS}; };
  const F = () => cur.plan.floors[cur.fl], org = () => { const f = F(); return {x:cur.dx - f.w/2, y:cur.dy - f.h + 8}; };
  const blockMsg = () => canAll ? null : C.blocked();
  // ---------- enter / leave ----------
  const enter = (id, o = {}) => { if (!has(id)) return false; const d = doorAt(id); cur = {id, fl:0, dx:d.x, dy:d.y, plan:PLAN[id](lvOf(id)), lv:lvOf(id)}; if (o.fl && cur.plan.floors[o.fl]) cur.fl = o.fl; place(o.fl ? 'stairs' : 'door'); veil = o.quiet ? 0 : 1; veilUp = 0; inAt = Date.now(); W.ins = {id, fl:cur.fl}; if (window.WLMusic && WLMusic.indoor) WLMusic.indoor(true); if (!o.quiet) { A.sfx && A.sfx('blip'); C.say('🚪 ' + cur.plan.name + (cur.plan.floors.length > 1 ? ' · stairs lead up' : '') + ' · walk out the door to leave', 2.6); } C.save(); return true; };
  const place = how => { const f = F(), o = org(), q = how == 'door' ? {x:f.w/2, y:f.h - 26} : f.down && how == 'stairs' ? {x:f.down.x + 54, y:f.down.y + 10} : f.up ? {x:f.up.x - 54, y:f.up.y + 14} : {x:f.w/2, y:f.h - 26}; p.x = o.x + q.x; p.y = o.y + q.y; p.vx = p.vy = 0; };
  const leave = quiet => { if (!cur) return; const d = doorAt(cur.id); cur = null; force = null; delete W.ins; p.x = d.x; p.y = d.y + 34; p.vx = p.vy = 0; p.face = Math.PI/2; veil = quiet ? 0 : 1; if (window.WLMusic && WLMusic.indoor) WLMusic.indoor(false); C.mateHome(); if (!quiet) A.sfx && A.sfx('blip'); C.save(); };
  const floorTo = n => { cur.fl = n; place(n > 0 ? 'stairs' : 'up'); veil = .7; W.ins = {id:cur.id, fl:n}; A.sfx && A.sfx('blip'); C.save(); };
  // the outside door: a tap walks in, holding E (long-press on touch) opens the room's panel straight away
  const door = id => { const b = blockMsg(); if (!has(id) || b) { if (b && has(id)) C.say('🚪 ' + b, 2.4); C.panel(id); return; } pend = {id, t:0}; };
  // ---------- every frame ----------
  const solids = () => { const f = F(), L = []; for (const [k, x, y] of f.props) { const P = PROP[k]; if (P.solid) L.push([x - P.solid[0]/2, y - P.solid[1] + 6, P.solid[0], P.solid[1]]); } for (const w of f.parts) { L.push([w.x - 5, -4, 10, w.gap[0] + 4]); L.push([w.x - 5, w.gap[1], 10, f.h - w.gap[1] + 4]); } return L; };
  const hit = (x, y, L) => { const f = F(), R = 12; if (x < R + 2 || x > f.w - R - 2 || y < 8) return true; if (y > f.h - 8 && Math.abs(x - f.w/2) > 24) return true; for (const [a, b, w, h] of L) if (x > a - R && x < a + w + R && y > b - 4 && y < b + h + 6) return true; return false; };
  const tick = (dt, mx, my) => { veil = Math.max(0, veil - dt*3.2);
    if (pend) { if (cur) pend = null; else if (!C.useHeld()) { const id = pend.id; pend = null; enter(id); } else { pend.t += dt; if (pend.t >= .35) { const id = pend.id; pend = null; C.panel(id); } } }
    if (!cur) return false;
    if (cur.lv != lvOf(cur.id)) { if (!isReal(cur.id)) { leave(true); return false; } cur.plan = PLAN[cur.id](lvOf(cur.id)); cur.lv = lvOf(cur.id); if (!cur.plan.floors[cur.fl]) cur.fl = 0; cache = {}; place('door'); }   // the room was upgraded (or admin changed it) while you stood in it
    const f = F(), o = org(), L = solids(), sp = C.speed()*.82; let x = p.x - o.x, y = p.y - o.y; const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    if (len > .05) { p.face = Math.atan2(my, mx); p.walk = (p.walk || 0) + dt; const nx = x + mx*sp*dt, ny = y + my*sp*dt; if (!hit(nx, y, L)) x = nx; if (!hit(x, ny, L)) y = ny; }
    p.vx = len > .05 ? mx*sp : 0; p.vy = len > .05 ? my*sp : 0; p.x = o.x + x; p.y = o.y + y;
    if (y > f.h + 6) { if (cur.fl == 0) leave(); else { y = f.h - 10; p.y = o.y + y; } }
    const cam = C.cam; cam.x = o.x + f.w/2 - C.VW()/2; cam.y = o.y + (f.h - WALL)/2 - C.VH()/2 + 16; return true; };
  const things = () => { if (!cur) return []; const f = F(), o = org(), L = []; for (const s of f.stations) L.push({x:o.x + s.x, y:o.y + s.y, n:s.n, f:() => C.panel(cur.id)});
    if (f.up) L.push({x:o.x + f.up.x, y:o.y + f.up.y + 14, n:'Go upstairs', f:() => floorTo(cur.fl + 1)}); if (f.down) L.push({x:o.x + f.down.x, y:o.y + f.down.y + 10, n:'Go downstairs', f:() => floorTo(cur.fl - 1)});
    if (cur.fl == 0) L.push({x:o.x + f.w/2, y:o.y + f.h - 6, n:'Leave', f:() => leave()}); return L; };
  // ---------- drawing: the room is painted once into a cache (again only when the level or floor changes) ----------
  const paint = () => { const f = F(), key = cur.id + ':' + cur.lv + ':' + cur.fl; if (cache.key == key) return cache.cv; const M = 24, cv = document.createElement('canvas'); cv.width = f.w + M*2; cv.height = f.h + WALL + M*2; const g = cv.getContext('2d'); g.translate(M, M + WALL);
    box(g, -10, -WALL - 10, f.w + 20, f.h + WALL + 20, '#3a2f36', 8);   // the shell
    g.fillStyle = f.floor; g.fillRect(0, 0, f.w, f.h); g.strokeStyle = 'rgba(34,30,31,.22)'; g.lineWidth = 1.5; for (let y = 48; y < f.h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(f.w, y); g.stroke(); } for (let y = 0, r = 0; y < f.h; y += 48, r++) for (let x = (r % 2)*70 + 60; x < f.w; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 48); g.stroke(); } grain(g, 0, 0, f.w, f.h, cur.lv*7 + cur.fl);
    g.fillStyle = f.wall; g.fillRect(0, -WALL, f.w, WALL); shade(g, 0, -14, f.w, 14); g.strokeStyle = 'rgba(34,30,31,.18)'; g.lineWidth = 1.5; for (let x = 64; x < f.w; x += 64) { g.beginPath(); g.moveTo(x, -WALL); g.lineTo(x, 0); g.stroke(); }
    const nW = Math.max(1, Math.floor(f.w/260)); for (let i = 0; i < nW; i++) { const wx = f.w*(i + 1)/(nW + 1) + 90; if (wx > f.w - 50) continue; box(g, wx - 24, -WALL + 14, 48, 38, '#bcd9ea', 5); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(wx - 24, -WALL + 52); g.quadraticCurveTo(wx - 8, -WALL + 40, wx + 2, -WALL + 46); g.quadraticCurveTo(wx + 14, -WALL + 38, wx + 24, -WALL + 52); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(wx - 20 + k*4, -WALL + 18); g.lineTo(wx - 12 + k*5, -WALL + 26 + k*2); g.stroke(); } ol(g, 2); g.beginPath(); g.moveTo(wx, -WALL + 14); g.lineTo(wx, -WALL + 52); g.moveTo(wx - 24, -WALL + 33); g.lineTo(wx + 24, -WALL + 33); g.stroke(); }
    ol(g, 3); g.strokeRect(0, -WALL, f.w, f.h + WALL); g.beginPath(); g.moveTo(0, 0); g.lineTo(f.w, 0); g.stroke();
    for (const w of f.parts) { box(g, w.x - 6, -WALL, 12, WALL + w.gap[0], '#5c545e', 2); box(g, w.x - 6, w.gap[1], 12, f.h - w.gap[1], '#5c545e', 2); }
    box(g, f.w/2 - 30, f.h - 4, 60, 16, '#c9a56a', 3); g.fillStyle = '#e9f2fa'; g.fillRect(f.w/2 - 24, f.h + 2, 48, 10);   // the doormat and the snowy doorstep
    for (const [k, x, y] of f.props.filter(q => !PROP[q[0]].solid)) { g.save(); g.translate(x, y); PROP[k].d(g); g.restore(); }
    for (const q of f.props.filter(q => PROP[q[0]].solid).sort((a, b) => a[2] - b[2])) { g.save(); g.translate(q[1], q[2]); PROP[q[0]].d(g); g.restore(); }
    cache = {key, cv, M}; return cv; };
  const draw = (g, t) => { if (!cur) return; const f = F(), o = org(), cv = paint(), M = cache.M, cam = C.cam, nt = C.night();
    g.fillStyle = '#17121c'; g.fillRect(cam.x - 20, cam.y - 20, C.VW() + 40, 760); g.drawImage(cv, o.x - M, o.y - WALL - M);
    for (const [k, x, y] of f.props) if (PROP[k].live) { g.save(); g.translate(o.x + x, o.y + y); PROP[k].live(g, t); g.restore(); }
    for (const s of f.stations) { g.strokeStyle = 'rgba(249,191,1,' + (.45 + .3*Math.sin(t*4)) + ')'; g.lineWidth = 2.5; g.setLineDash([5, 5]); g.beginPath(); g.ellipse(o.x + s.x, o.y + s.y + 6, 20, 8, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
    C.hero();
    for (const [k, x, y] of f.props) { const P = PROP[k]; if (!P.solid || o.y + y <= p.y || Math.abs(o.x + x - p.x) > P.art[0]/2 + 26 || o.y + y - P.art[1] > p.y + 20) continue; const sx = x - P.art[0]/2, sy = y - P.art[1] + 8; g.drawImage(cv, sx + M, sy + WALL + M, P.art[0], P.art[1], o.x + sx, o.y + sy, P.art[0], P.art[1]); }   // things you stand BEHIND are drawn over you
    if (nt > .25) { g.fillStyle = 'rgba(18,22,60,' + (.34*nt) + ')'; g.fillRect(o.x - 12, o.y - WALL - 12, f.w + 24, f.h + WALL + 24); const lamps = Math.max(2, Math.floor(f.w/220)); for (let i = 0; i < lamps; i++) { const lx = o.x + f.w*(i + .5)/lamps, ly = o.y - 18; const gr = g.createRadialGradient(lx, ly, 4, lx, ly, 150); gr.addColorStop(0, 'rgba(255,214,130,' + (.5*nt) + ')'); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.fillRect(lx - 150, ly - 150, 300, 300); } }
    for (let i = 0, n = Math.max(2, Math.floor(f.w/220)); i < n; i++) { const lx = o.x + f.w*(i + .5)/n, ly = o.y - 26; g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(lx, ly, 7, 0, TAU); g.fill(); ol(g, 2); g.stroke(); g.beginPath(); g.moveTo(lx, ly - 7); g.lineTo(lx, o.y - WALL + 2); g.stroke(); }
    if (boxesOn) { g.lineWidth = 2; g.strokeStyle = '#ff0000'; for (const [a, b, w, h] of solids()) g.strokeRect(o.x + a, o.y + b, w, h); g.strokeStyle = '#00b84a'; for (const T of things()) { g.beginPath(); g.arc(T.x, T.y, 26, 0, TAU); g.stroke(); } g.strokeStyle = '#4f8cff'; g.strokeRect(o.x + f.w/2 - 24, o.y + f.h - 8, 48, 22); } };
  const resume = () => { const s = W.ins; if (!s) return false; if (!has(s.id) || C.blocked()) { delete W.ins; return false; } return enter(s.id, {quiet:1, fl:s.fl | 0}); };
  return {REAL, active:() => !!cur, door, tick, things, draw, resume, note, has, isReal, veil:() => veil, outside:() => cur ? {x:cur.dx, y:cur.dy + 34} : null, quiet:() => { if (window.WLMusic && WLMusic.indoor) WLMusic.indoor(false); }, pending:() => !!pend,
    adm:{state:() => ({in:cur ? cur.id : null, fl:cur ? cur.fl : 0, lv:cur ? cur.lv : 0, tier:cur ? cur.plan.tier : 0, floors:cur ? cur.plan.floors.length : 0, size:cur ? [F().w, F().h] : null, pend:!!pend, veil, real:{...REAL}, music:!!(window.WLMusic && WLMusic.isIndoor && WLMusic.isIndoor())}),
      enter:(id, lv) => { if (cur) leave(true); force = lv ? {id, lv:lv | 0} : null; cache = {}; return enter(id, {quiet:1}); }, leave:() => { leave(true); return true; }, door:id => { door(id); return true; }, floor:n => { if (cur && cur.plan.floors[n | 0]) floorTo(n | 0); return cur ? cur.fl : -1; }, boxes:() => (boxesOn = !boxesOn), can:v => (canAll = !!v), list:() => Object.keys(PLAN), solids:() => cur ? solids() : [], org:() => cur ? org() : null, note:id => note(id)}};
};
})();
