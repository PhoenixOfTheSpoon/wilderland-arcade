// Wilderland Arcade · BOUNCE UP: SKYWARD (bounce-rpg.js). Loaded only when Skyward is picked (bounce-mode.js). Plan: specs/bounce-skyward.md.
// G1b: the ENGINE. Three save slots, a big sky made of chunks, Classic's exact jump feel, a camera that follows up and down, bird nests as checkpoints.
// Rules held in every Skyward file: never call the Classic best-score stat, never write a Classic save, never touch gdata outside gdata.bounce.sky, no emojis.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const TAU = Math.PI*2, INK = '#121313', NAME = 'Sprig';   /* the hero's name: one constant (MORNING-REPORT question 107) */
const VW = 480, VH = 560, CW = 480, CH = 560, SCREENS = 24, WW = CW*SCREENS, TOPC = 160;   /* world: 24 screens wide, 160 chunks (about 9,000 m) tall */
const GRAV = 1300, JUMP = -580, SPRING = -980, ACC_K = 2200, ACC_D = 2600, VMAX = 420, VFALL = 1100, LONGFALL = 2400;   /* the first seven are Classic's own numbers */
const START = {x:WW/2, y:-40};
// ---------- seeded world ----------
const rng = s => { s = (s ^ 0x9e3779b9) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; };
const seedOf = (cx, cy) => ((cx*73856093) ^ (cy*19349663) ^ 0x5bd1e995) >>> 0;
// a chunk is 480 x 560; cy 0 is the ground row, cy grows upward. Same (cx, cy) gives the same chunk every time.
const chunkAt = (cx, cy) => { const R = rng(seedOf(cx, cy)), x0 = cx*CW, yTop = -(cy + 1)*CH, P = [];
  if (cx < 0 || cx >= SCREENS || cy < 0 || cy >= TOPC) return {cx, cy, plats:P, nest:null};
  if (cy == 0) P.push({x:x0, y:0, w:CW, k:'g'});
  for (let i = 0; i < 7; i++) { const y = yTop + 44 + i*74 + Math.floor(R()*16); if (cy == 0 && y > -70) continue;
    const n = 1 + (R() < .7 ? 1 : 0) + (R() < .2 ? 1 : 0);
    for (let j = 0; j < n; j++) { const wd = [64, 84, 110][Math.floor(R()*3)], r = R(), k = r < .1 ? 's' : r < .22 ? 'm' : 'n', x = x0 + 8 + Math.floor(R()*(CW - wd - 16));
      if (P.some(o => o.y == y && x < o.x + o.w + 70 && x + wd > o.x - 70)) continue;   /* no overlapping clouds in a row (moving ones need room) */
      P.push({x, y, w:wd, k, x0:x, ph:R()*TAU, sp:40 + R()*50}); } }
  let nest = null; if ((cx == Math.floor(START.x/CW) && cy == 0) || ((cx*7 + cy*13) % 5 == 0 && cy > 0)) { if (cy == 0) nest = {x:START.x - 90, y:0}; else { const q = P.filter(o => o.k == 'n' && o.w >= 84)[0]; if (q) nest = {x:q.x + q.w/2, y:q.y}; } }
  return {cx, cy, plats:P, nest}; };
// ---------- house-style sprites, drawn once ----------
const SPR = {}; const spr = (key, w, h, fn) => { if (SPR[key]) return SPR[key]; const c = document.createElement('canvas'); c.width = w*2; c.height = h*2; const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, w, h); return (SPR[key] = {c, w, h}); };
const put = (g, s, x, y) => g.drawImage(s.c, x, y, s.w, s.h);
const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const PCOL = {n:['#fbf6ea', '#d9d0bd'], s:['#e9b93a', '#b98a1e'], m:['#b7a3d8', '#8a76ad']};
const platSpr = (k, wd) => spr('p' + k + wd, wd + 8, 30, (g, w) => { const C = PCOL[k]; g.fillStyle = C[1]; rr(g, 4, 9, wd, 14, 7); g.fill(); g.fillStyle = C[0]; rr(g, 4, 6, wd, 13, 7); g.fill(); g.strokeStyle = INK; rr(g, 4, 6, wd, 16, 8); g.stroke();
  if (k == 's') { g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(wd/2 + 4 - 6 + (i % 2)*12, 5 - i*1.4); g.stroke(); } });
const heroSpr = () => spr('hero', 44, 46, g => { g.fillStyle = '#2f8a4c'; rr(g, 5, 5, 34, 36, 14); g.fill(); g.fillStyle = '#3fa45c'; rr(g, 5, 5, 30, 33, 13); g.fill(); g.fillStyle = '#e3d86a'; rr(g, 12, 22, 20, 13, 6); g.fill(); rr(g, 5, 5, 34, 36, 14); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(16, 16, 2.3, 0, TAU); g.arc(28, 16, 2.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(19, 22); g.lineTo(25, 22); g.stroke(); });
const nestSpr = on => spr('nest' + (on ? 1 : 0), 50, 30, g => { g.fillStyle = '#8a6a44'; g.beginPath(); g.ellipse(25, 18, 20, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#a8845a'; g.beginPath(); g.ellipse(25, 16, 20, 8, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(25, 17, 20, 9, 0, 0, TAU); g.stroke();
  g.fillStyle = on ? '#e9b93a' : '#fbf6ea'; g.beginPath(); g.ellipse(25, 11, 6, 7, 0, 0, TAU); g.fill(); g.stroke(); });
// ---------- the game ----------
const mount = (host, api, nav) => {
  const {c, g, w, h} = A.canvas(host, VW, VH); c.style.touchAction = 'none';
  const load = () => { const d = (api.gdata && api.gdata().sky) || null; const s = d && d.v == 1 && Array.isArray(d.slots) ? d : {v:1, cur:0, slots:[null, null, null]}; while (s.slots.length < 3) s.slots.push(null); return s; };
  let SKY = load(), cur = SKY.cur | 0, S = null, st = 'slots', t = 0, keys = {}, dragX = null, p = null, camX = 0, camY = 0, live = new Map(), fall0 = null, msg = null, saveT = 0;
  const persist = flush => { if (S) { S.pos = {x:Math.round(p.x), y:Math.round(p.y)}; S.t = (S.t || 0); SKY.slots[cur] = S; } SKY.cur = cur; try { api.setGdata && api.setGdata({sky:SKY}); if (flush && api.flush) api.flush(); } catch(e) { console.error('[skyward] save failed', e); } };
  const say = (tx, sec) => { msg = {tx, t:sec || 2}; };
  const J = () => 1 + .05*(A.U ? A.U('spring') : 0);
  const enter = i => { cur = i; S = SKY.slots[i] || {v:1, name:NAME, t:0, nest:{x:START.x - 90, y:0}, pos:null, nests:0}; const at = S.pos || {x:START.x, y:START.y}; p = {x:at.x, y:at.y, vx:0, vy:JUMP*J(), face:1}; camX = Math.max(0, Math.min(WW - w, p.x - w/2)); camY = p.y - h*.55; fall0 = null; live.clear(); st = 'play'; persist(); };
  const toNest = why => { p.x = S.nest.x; p.y = S.nest.y - 30; p.vx = 0; p.vy = JUMP*J(); fall0 = null; camX = Math.max(0, Math.min(WW - w, p.x - w/2)); camY = p.y - h*.55; say(why || 'Back at the nest', 2.2); A.sfx && A.sfx('blip'); };
  const sync = () => { const cx = Math.floor((camX + w/2)/CW), cy = Math.floor(-(camY + h/2)/CH), want = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (cx + a) + ',' + (cy + b); want.add(k); if (!live.has(k)) live.set(k, chunkAt(cx + a, cy + b)); } for (const k of [...live.keys()]) if (!want.has(k)) live.delete(k); };
  const step = dt => { t += dt; if (msg && (msg.t -= dt) <= 0) msg = null; if (st != 'play') return; S.t += dt;
    const ax = (keys.ArrowLeft || keys.a ? -1 : 0) + (keys.ArrowRight || keys.d ? 1 : 0);
    if (dragX != null) p.vx += Math.max(-1, Math.min(1, (dragX + camX - p.x)/60))*ACC_D*dt; else p.vx += ax*ACC_K*dt;
    p.vx *= Math.pow(.02, dt); p.vx = Math.max(-VMAX, Math.min(VMAX, p.vx)); if (Math.abs(p.vx) > 4) p.face = Math.sign(p.vx);
    p.x += p.vx*dt; if (p.x < 16) { p.x = 16; p.vx = 0; } if (p.x > WW - 16) { p.x = WW - 16; p.vx = 0; }
    p.vy = Math.min(VFALL, p.vy + GRAV*dt); const oy = p.y; p.y += p.vy*dt;
    if (p.vy > 0 && fall0 == null) fall0 = oy; if (p.vy <= 0) fall0 = null;
    sync();
    for (const ck of live.values()) { for (const q of ck.plats) { if (q.k == 'm') q.x = q.x0 + Math.sin(t*q.sp/40 + q.ph)*Math.min(60, (CW - q.w)/4);
        if (p.vy > 0 && oy + 16 <= q.y && p.y + 16 >= q.y && p.x > q.x - 8 && p.x < q.x + q.w + 8) { p.y = q.y - 16; p.vy = (q.k == 's' ? SPRING : JUMP)*J(); fall0 = null; A.tone && A.tone(q.k == 's' ? 700 : 420, .06, 'triangle', .04); } }
      const n = ck.nest; if (n && Math.abs(p.x - n.x) < 30 && Math.abs(p.y + 16 - n.y) < 26 && (S.nest.x != n.x || S.nest.y != n.y)) { S.nest = {x:n.x, y:n.y}; S.nests = (S.nests | 0) + 1; persist(); say('Nest found. Progress saved', 2.2); A.sfx && A.sfx('win'); } }
    if (p.y > 60) { p.y = -16; p.vy = JUMP*J(); }   /* the ground can never be fallen through */
    if (fall0 != null && p.y - fall0 > LONGFALL) toNest('A long fall. Back at the nest');
    const tx = Math.max(0, Math.min(WW - w, p.x - w/2)), ty = p.y - h*.55 + (p.vy > 300 ? Math.min(150, (p.vy - 300)*.25) : 0);
    camX += (tx - camX)*Math.min(1, dt*8); camY += (ty - camY)*Math.min(1, dt*(p.vy > 300 ? 10 : 6)); if (camY > 60 - h) camY = 60 - h;
    saveT += dt; if (saveT > 20) { saveT = 0; persist(); } };
  // ---- drawing ----
  const BTN = {pause:{x:w - 50, y:10, w:40, h:40}}, MENU = [['Keep bouncing', () => { st = 'play'; }], ['Change save slot', () => { persist(true); S = null; st = 'slots'; SKY = load(); }], ['Play Classic', () => { persist(true); nav && nav.classic && nav.classic(); }]];
  const menuBox = i => ({x:w/2 - 130, y:190 + i*70, w:260, h:54}), slotBox = i => ({x:40, y:150 + i*120, w:w - 80, h:100});
  const button = (b, tx, col) => { g.fillStyle = INK; rr(g, b.x, b.y + 4, b.w, b.h, 14); g.fill(); g.fillStyle = col || '#fbf6ea'; rr(g, b.x, b.y, b.w, b.h, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 17px ' + A.font; g.fillText(tx, b.x + b.w/2, b.y + b.h/2 + 6); };
  const zoneSky = () => { const m = Math.max(0, -camY)/10, night = Math.max(0, Math.min(1, (m - 4800)/800)); const top = night > .5 ? '#1b2450' : '#6fc3e6', bot = night > .5 ? '#3d2f66' : '#cfeaf5'; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (!A.lowFx) { g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 7; i++) { const yy = (((i*131 - camY*.25) % (h + 80)) + h + 80) % (h + 80) - 40, xx = (((i*173 - camX*.25) % (w + 160)) + w + 160) % (w + 160) - 80; g.beginPath(); g.ellipse(xx, yy, 46, 13, 0, 0, TAU); g.fill(); } } };
  const draw = () => { zoneSky();
    if (st == 'slots') { g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 30px ' + A.font; g.fillText('SKYWARD', w/2, 70); g.font = '700 14px ' + A.font; g.fillText('Pick a save (tap, or keys 1 2 3)', w/2, 100);
      for (let i = 0; i < 3; i++) { const b = slotBox(i), s = SKY.slots[i]; g.fillStyle = INK; rr(g, b.x, b.y + 5, b.w, b.h, 16); g.fill(); g.fillStyle = s ? '#fbf6ea' : '#e8dfcc'; rr(g, b.x, b.y, b.w, b.h, 16); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 19px ' + A.font; g.fillText('Save ' + (i + 1) + (s ? ' · ' + (s.name || NAME) : ' · empty'), b.x + 18, b.y + 38); g.font = '600 14px ' + A.font;
        g.fillText(s ? 'Height ' + Math.max(0, Math.round(-(s.pos ? s.pos.y : 0)/10)) + ' m · nests ' + (s.nests | 0) + ' · ' + Math.floor((s.t || 0)/60) + ' min' : 'Start a new climb', b.x + 18, b.y + 66); }
      const b = {x:w/2 - 90, y:h - 60, w:180, h:44}; button(b, 'Play Classic', '#e9b93a'); return; }
    g.save(); g.translate(-Math.round(camX), -Math.round(camY));
    for (const ck of live.values()) { for (const q of ck.plats) { if (q.y < camY - 40 || q.y > camY + h + 40) continue;
        if (q.k == 'g') { g.fillStyle = '#5a9a4a'; g.fillRect(q.x, q.y, q.w, 70); g.fillStyle = '#7ab85a'; g.fillRect(q.x, q.y, q.w, 10); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + q.w, q.y); g.stroke(); }
        else put(g, platSpr(q.k, q.w), q.x - 4, q.y - 6); }
      if (ck.nest) put(g, nestSpr(S.nest.x == ck.nest.x && S.nest.y == ck.nest.y), ck.nest.x - 25, ck.nest.y - 24); }
    g.fillStyle = '#e8dfcc'; g.strokeStyle = INK; g.lineWidth = 3; for (const ex of [-40, WW]) { g.fillRect(ex, camY - 20, 40, h + 40); g.beginPath(); g.moveTo(ex == WW ? WW : 0, camY - 20); g.lineTo(ex == WW ? WW : 0, camY + h + 20); g.stroke(); }
    { const s = heroSpr(), sq = Math.max(.82, Math.min(1.2, 1 - p.vy/3000)), bob = A.lowFx ? 0 : Math.sin(t*3)*.6; g.save(); g.translate(p.x, p.y + bob); g.scale(p.face/sq, sq); put(g, s, -22, -24); g.restore(); }
    g.restore();
    g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 17px ' + A.font; g.fillText(Math.max(0, Math.round(-p.y/10)) + ' m', 14, 30);
    { const b = BTN.pause; g.fillStyle = '#fbf6ea'; rr(g, b.x, b.y, b.w, b.h, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(b.x + 12, b.y + 11, 5, 18); g.fillRect(b.x + 23, b.y + 11, 5, 18); }
    if (msg) { g.font = '800 15px ' + A.font; const tw = g.measureText(msg.tx).width + 28; g.fillStyle = '#fbf6ea'; rr(g, w/2 - tw/2, 60, tw, 34, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(msg.tx, w/2, 82); }
    if (st == 'pause') { g.fillStyle = 'rgba(18,19,19,.45)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; g.textAlign = 'center'; g.font = '900 28px ' + A.font; g.fillText('PAUSED', w/2, 150); MENU.forEach((m, i) => button(menuBox(i), m[0], i == 0 ? '#e9b93a' : '#fbf6ea')); } };
  // ---- input ----
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*w/r.width, y:(e.clientY - r.top)*h/r.height}; }, inB = (q, b) => q.x > b.x && q.x < b.x + b.w && q.y > b.y && q.y < b.y + b.h;
  const pause = () => { if (st == 'play') { st = 'pause'; dragX = null; persist(); } else if (st == 'pause') st = 'play'; };
  const down = e => { const q = pt(e);
    if (st == 'slots') { for (let i = 0; i < 3; i++) if (inB(q, slotBox(i))) return enter(i); if (inB(q, {x:w/2 - 90, y:h - 60, w:180, h:44})) nav && nav.classic && nav.classic(); return; }
    if (st == 'pause') { MENU.forEach((m, i) => { if (inB(q, menuBox(i))) m[1](); }); return; }
    if (inB(q, BTN.pause)) return pause(); dragX = q.x; };
  const move = e => { if (dragX != null) dragX = pt(e).x; }, up = () => { dragX = null; };
  c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const offK = A.keys(e => { if (e.type != 'keydown') return; keys[e.key] = true; if (st == 'slots' && '123'.includes(e.key)) enter(+e.key - 1); else if (e.key == 'p' || e.key == 'P') pause(); });
  const ku = e => { keys[e.key] = false; if (e.key.length == 1) keys[e.key.toLowerCase()] = keys[e.key.toUpperCase()] = false; }; window.addEventListener('keyup', ku);
  const offL = A.loop(dt => { step(Math.min(dt, .05)); draw(); });
  api.snap && api.snap(() => (st == 'play' || st == 'pause') ? (persist(), {v:'sky1', slot:cur}) : null);
  { const R0 = api.resume; if (R0 && R0.v == 'sky1' && SKY.slots[R0.slot | 0]) enter(R0.slot | 0); }
  A.bounceSky.dbg = () => ({st:() => st, p:() => p, S:() => S, SKY:() => SKY, cur:() => cur, cam:() => ({x:camX, y:camY}), live:() => live.size, step:(n, dt) => { for (let i = 0; i < n; i++) step(dt || 1/60); }, draw, tp:(x, y) => { p.x = x; p.y = y; p.vx = 0; p.vy = 0; fall0 = null; camX = Math.max(0, Math.min(WW - w, x - w/2)); camY = y - h*.55; }, enter, persist, keys, chunkAt, WW, LONGFALL, fell:d2 => { fall0 = p.y - d2; p.vy = 400; }});
  return () => { try { if (S) persist(true); } catch(e) {} offK(); offL(); window.removeEventListener('keyup', ku); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); A.bounceSky.dbg = null; };
};
A.bounceSky = {mount, NAME, v:'g1b', chunkAt, dbg:null};
})();
