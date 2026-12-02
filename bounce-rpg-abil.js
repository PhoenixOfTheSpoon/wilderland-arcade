// Wilderland Arcade · BOUNCE UP: SKYWARD abilities (bounce-rpg-abil.js): the twelve abilities, three per class, on J K L and three round buttons.
// An ability works only when its skill is learned (bounce-rpg-skills.js), its cooldown is over and there is enough energy.
// RULES held here: abilities never lower the hero's hearts, and every hit on an enemy goes through COMBAT.hit.
(function(){
'use strict';
const A = window.Arcade, CORE = A && A.bounceCore, SKILLS = A && A.bounceSkills, COMBAT = A && A.bounceCombat; if (!A || !CORE || !SKILLS || !COMBAT) return;
const TAU = Math.PI*2, INK = '#121313';
const state = () => ({cd:[0, 0, 0], fx:{slam:0, belly:0, feather:0, lift:0, adash:0, drone:0, droneT:0}, objs:[], traps:[], once:new Set(), gust:0});
const foes = E => { const out = []; for (const ck of E.live.values()) if (ck.en) for (const e of ck.en) if (e.hp > 0) out.push(e); if (E.boss && E.boss.f) out.push(E.boss.f.body); return out; };   /* a boss in a fight can be hit by abilities too */
const flyK = (S, e) => COMBAT.FAM[e.k].fly ? (CORE.cls(S).flyMul || 1) + CORE.BN(S).flyMul : 1;
const RUN = {
  st_a1:(as, cs, E) => { E.p.vy = 1400; as.fx.slam = 2.5; },
  st_b1:(as) => { as.fx.belly = 3; },
  st_c1:(as, cs, E) => { E.p.vy = E.spring*E.J(); E.fall(); },
  sk_a1:(as, cs, E) => { as.fx.adash = .35; cs.dodge = Math.max(cs.dodge, .35); as.once.clear(); E.p.vx = E.p.face*640; if (E.p.vy > 0) E.p.vy *= .3; },
  sk_b1:(as, cs, E) => { E.p.vy = -520*E.J(); E.fall(); },
  sk_c1:(as) => { as.fx.feather = 3; },
  wi_a1:(as, cs, E) => { const p = E.p, S = E.S; as.gust = .25; for (const e of foes(E)) { const dx = (e.x - p.x)*p.face; if (dx > 0 && dx <= 200 && Math.abs(e.y - p.y) <= 80) { COMBAT.hit(cs, E, e, CORE.stomp(S)*.6*flyK(S, e), false); if (e.x0 != null) e.x0 += 60*p.face; } } },
  wi_b1:(as, cs, E) => { const p = E.p, S = E.S; as.gust = .25; for (const e of foes(E)) if (Math.hypot(e.x - p.x, e.y - p.y) <= 110) COMBAT.hit(cs, E, e, CORE.stomp(S)*.8*flyK(S, e), false); },
  wi_c1:(as) => { as.fx.lift = 1; },
  ti_a1:(as, cs, E) => { as.traps.push({x:E.p.x - 42, y:E.p.y + 60, w:84, t:6}); if (as.traps.length > 3) as.traps.shift(); },
  ti_b1:(as, cs, E) => { as.objs.push({k:'bomb', x:E.p.x, y:E.p.y - 12, t:1.2}); if (as.objs.length > 4) as.objs.shift(); },
  ti_c1:(as) => { as.fx.drone = 12; as.fx.droneT = .8; }};
const use = (as, cs, E, slot) => { const S = E.S, q = SKILLS.ability(S, slot); if (!q || !RUN[q.id] || as.cd[slot - 1] > 0 || S.en < q.cost) return false; S.en -= q.cost; as.cd[slot - 1] = q.cd; as.last = slot; RUN[q.id](as, cs, E); A.tone && A.tone(360 + slot*120, .09, 'triangle', .05); return true; };
const update = (as, cs, E, dt) => { const p = E.p, S = E.S, F = as.fx; for (let i = 0; i < 3; i++) as.cd[i] = Math.max(0, as.cd[i] - dt); for (const k of ['slam', 'belly', 'feather', 'lift', 'adash', 'drone']) F[k] = Math.max(0, F[k] - dt); as.gust = Math.max(0, as.gust - dt);
  if (F.adash > 0) for (const e of foes(E)) if (!as.once.has(e.id) && Math.hypot(e.x - p.x, e.y - p.y) < COMBAT.FAM[e.k].r + 22) { as.once.add(e.id); COMBAT.hit(cs, E, e, CORE.stomp(S), false); }
  for (const o of as.objs) { o.t -= dt; o.y -= 80*dt; if (o.t <= 0) { for (const e of foes(E)) if (Math.hypot(e.x - o.x, e.y - o.y) <= 100) COMBAT.hit(cs, E, e, CORE.stomp(S)*1.5, false); A.tone && A.tone(160, .12, 'square', .05); } } if (as.objs.length) as.objs = as.objs.filter(o => o.t > 0);
  for (const tr of as.traps) tr.t -= dt; if (as.traps.length) as.traps = as.traps.filter(tr => tr.t > 0);
  if (F.drone > 0) { F.droneT -= dt; if (F.droneT <= 0) { F.droneT = .8; let best = null, bd = 260; for (const e of foes(E)) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d <= bd) { bd = d; best = e; } } if (best) { as.peck = {x:best.x, y:best.y, t:.15}; COMBAT.hit(cs, E, best, CORE.stomp(S)*.3, false); } } }
  if (as.peck && (as.peck.t -= dt) <= 0) as.peck = null; };
// ---------- drawing (world space) ----------
const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const draw = (g, as, E) => { const p = E.p, F = as.fx; g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round';
  for (const tr of as.traps) { g.globalAlpha = tr.t < 1 ? .5 : 1; g.fillStyle = '#b98a1e'; rr(g, tr.x, tr.y + 3, tr.w, 13, 6); g.fill(); g.fillStyle = '#e9b93a'; rr(g, tr.x, tr.y, tr.w, 13, 6); g.fill(); rr(g, tr.x, tr.y, tr.w, 16, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(tr.x + tr.w/2 - 6 + (i % 2)*12, tr.y - 2 - i*3); g.stroke(); g.globalAlpha = 1; }
  for (const o of as.objs) { const k = 1 - o.t/1.2; g.strokeStyle = 'rgba(210,85,63,.8)'; g.beginPath(); g.arc(o.x, o.y, 100*k, 0, TAU); g.stroke(); g.strokeStyle = INK; g.fillStyle = '#d2553f'; g.beginPath(); g.ellipse(o.x, o.y, 11, 13, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(o.x, o.y + 13); g.lineTo(o.x, o.y + 22); g.stroke(); }
  if (F.drone > 0) { const dx = p.x - 30*p.face, dy = p.y - 34 + Math.sin(E.t*6)*3; g.fillStyle = '#9aa6b4'; rr(g, dx - 9, dy - 6, 18, 12, 5); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(dx + 3*p.face, dy, 2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(dx - 10, dy - 9); g.lineTo(dx + 10, dy - 9); g.stroke(); if (as.peck) { g.strokeStyle = '#e9b93a'; g.beginPath(); g.moveTo(dx, dy); g.lineTo(as.peck.x, as.peck.y); g.stroke(); g.strokeStyle = INK; } }
  if (F.belly > 0) { g.strokeStyle = '#7d8f9e'; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y - 2, 26, 0, TAU); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; }
  if (F.feather > 0 || F.lift > 0) { g.strokeStyle = '#fbf6ea'; for (let i = 0; i < 3; i++) { const yy = p.y + 26 + i*10 + (E.t*60 % 10); g.beginPath(); g.moveTo(p.x - 14 + i*4, yy); g.lineTo(p.x + 14 - i*4, yy); g.stroke(); } g.strokeStyle = INK; }
  if (as.gust > 0) { g.strokeStyle = '#fbf6ea'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(p.x + p.face*20, p.y - 14 + i*14); g.lineTo(p.x + p.face*(60 + (1 - as.gust/.25)*140), p.y - 14 + i*14); g.stroke(); } g.strokeStyle = INK; } };
// ---------- the three buttons (screen space), bottom-right ----------
const btn = (w, h, i) => ({x:w - 64 - i*60, y:h - 68, w:54, h:54});
const btnAt = (q, w, h) => { for (let i = 0; i < 3; i++) { const b = btn(w, h, i); if (q.x > b.x && q.x < b.x + b.w && q.y > b.y && q.y < b.y + b.h) return i + 1; } return 0; };
const buttons = (g, as, S, w, h) => { if (!S.cls) return; for (let i = 0; i < 3; i++) { const q = SKILLS.ability(S, i + 1), b = btn(w, h, i), cx = b.x + b.w/2, cy = b.y + b.h/2, okNow = q && as.cd[i] <= 0 && S.en >= q.cost; g.globalAlpha = q ? (okNow ? 1 : .6) : .25; g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(cx, cy, b.w/2, 0, TAU); g.fill();
    if (q && as.cd[i] > 0) { g.fillStyle = 'rgba(18,19,19,.45)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, b.w/2, -Math.PI/2, -Math.PI/2 + TAU*(as.cd[i]/q.cd)); g.closePath(); g.fill(); }
    g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(cx, cy, b.w/2, 0, TAU); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 20px ' + A.font; g.fillText('JKL'[i], cx, cy + 7); g.globalAlpha = 1; } };
A.bounceAbil = {state, use, update, draw, buttons, btn, btnAt, RUN};
})();
