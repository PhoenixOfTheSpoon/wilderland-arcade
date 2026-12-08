// Wilderland Arcade · BOUNCE UP: SKYWARD combat (bounce-rpg-combat.js): the enemies of the sky, stomping, getting hurt, the dodge. Plan: specs/bounce-skyward.md.
// Numbers are proposals (specs section 4). RULE held here: no hit ever takes more than 40% of max hearts (at least 1).
// Enemies come from the chunk seed, so a place always has the same ones. A beaten enemy stays away until you rest at a nest or reload.
(function(){
'use strict';
const A = window.Arcade, CORE = A && A.bounceCore; if (!A || !CORE) return;
const TAU = Math.PI*2, INK = '#121313', CW = 480, CH = 560;
const rng = s => { s = (s ^ 0x7f4a7c15) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; };
const FAM = {beetle:{n:'Leaf Beetle', r:14, stomp:1, col:['#b5653a', '#8a4526']}, gnat:{n:'Meadow Gnat', r:12, stomp:1, fly:1, col:['#8fa3b8', '#667a90']}, burr:{n:'Thorn Burr', r:14, stomp:0, col:['#7d8f4e', '#58683a']}};
const lvlAt = cy => A.bounceZones ? A.bounceZones.lvlAt(cy) : Math.max(1, Math.min(8, 1 + Math.floor(cy/2)));   /* the zone decides how strong its enemies are */
const hpOf = L => 20 + 9*L, xpOf = (L, heroL) => { const x = 6 + 2*L; return heroL - L >= 6 ? Math.floor(x/2) : x; };
const hitDmg = (base, maxHearts) => Math.max(1, Math.min(base, Math.floor(maxHearts*.4)));
const baseDmg = L => L < 15 ? 1 : L < 35 ? 2 : 3;
const dodgeCd = s => Math.max(.8, Math.max(1.2, 2.2 - .02*s.st.a) + CORE.BN(s).dodgeCd);
// 0-2 enemies per chunk, none in the first screen, none within 300 px of a nest
const spawn = (ck, dead) => { const out = []; if (!ck || ck.cy < 1 || !ck.plats.length) return out; if (A.bounceZones && (A.bounceZones.zoneAt(-(ck.cy*560 + 280)).hub || A.bounceZones.arena(ck.cx, ck.cy))) return out;   /* a hub is a safe place */ const R = rng(((ck.cx*83492791) ^ (ck.cy*2971215073)) >>> 0), n = R() < .25 ? 0 : R() < .6 ? 1 : 2, L = lvlAt(ck.cy);
  const far = (x, y) => !ck.nest || Math.hypot(x - ck.nest.x, y - ck.nest.y) >= 300; const spots = ck.plats.filter(q => q.k == 'n' && q.w >= 84 && !q.add);   /* 26u: clouds added for reach do not move any enemy */
  for (let i = 0; i < n; i++) { const r = R(), k0 = r < .5 ? 'beetle' : r < .8 ? 'gnat' : 'burr', k = A.bounceWindy ? A.bounceWindy.kind(ck, k0) : k0, id = ck.key + ':' + i; let e = null;   /* 24z: Windy Heights has its own three (same places, same counts) */
    if (FAM[k].fly) { const x = ck.cx*CW + 80 + R()*(CW - 160), y = -(ck.cy + 1)*CH + 90 + R()*(CH - 180); e = {x, y, x0:x, y0:y}; }
    else { const q = spots[Math.floor(R()*spots.length)]; if (!q) continue; if (out.some(o => o.q == q)) continue; e = {x:q.x + q.w/2, y:q.y - 13, q}; }
    if (!far(e.x, e.y) || (dead && dead.has(id))) continue; Object.assign(e, {id, k, lvl:L, hp:hpOf(L), mhp:hpOf(L), ph:R()*TAU, hurt:0}); out.push(e); }
  return out; };
const state = () => ({inv:0, combo:0, comboT:0, floats:[], cd:0, dodge:0, dead:new Set(), atNest:0, kills:0});
// ---------- art (house style, drawn once) ----------
const SPR = {}; const spr = (key, w, h, fn) => { if (SPR[key]) return SPR[key]; const c = document.createElement('canvas'); c.width = w*2; c.height = h*2; const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, w, h); return (SPR[key] = {c, w, h}); };
const face = (g, x, y) => { g.fillStyle = INK; g.beginPath(); g.arc(x - 5, y, 2, 0, TAU); g.arc(x + 5, y, 2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 2.5, y + 5); g.lineTo(x + 2.5, y + 5); g.stroke(); };
const art = k => spr('e' + k, 40, 36, g => { const C = FAM[k].col; if (FAM[k].art) return FAM[k].art(g);
  if (k == 'beetle') { g.fillStyle = C[1]; g.beginPath(); g.ellipse(20, 20, 15, 12, 0, 0, TAU); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.ellipse(19, 18, 13, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(20, 20, 15, 12, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(20, 8); g.lineTo(20, 14); g.stroke(); face(g, 20, 20); g.beginPath(); g.moveTo(9, 31); g.lineTo(7, 34); g.moveTo(31, 31); g.lineTo(33, 34); g.stroke(); }
  else if (k == 'gnat') { g.fillStyle = '#fbf6ea'; g.beginPath(); g.ellipse(9, 12, 8, 5, -.5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(31, 12, 8, 5, .5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = C[1]; g.beginPath(); g.arc(20, 20, 12, 0, TAU); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.arc(19, 19, 10, 0, TAU); g.fill(); g.beginPath(); g.arc(20, 20, 12, 0, TAU); g.stroke(); face(g, 20, 19); }
  else { g.fillStyle = C[0]; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i/14*TAU - Math.PI/2, r = i % 2 ? 9 : 16; g.lineTo(20 + Math.cos(a)*r, 20 + Math.sin(a)*r*.9); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = C[1]; g.beginPath(); g.arc(20, 21, 7, 0, TAU); g.fill(); face(g, 20, 20); } });
// EVERY bit of damage to an enemy goes through here (stomps, abilities, gadgets), so kills, XP, coins and numbers are decided in one place
const hit = (cs, E, e, dmg, cr) => { if (e.boss) { if (A.bounceBoss && E.boss) A.bounceBoss.hitBody(E.boss, E, dmg); return false; }   /* a boss keeps its own book */
  if (e.hp <= 0) return false; const S = E.S, top = e.y - FAM[e.k].r, K = CORE.cls(S); dmg = Math.max(1, Math.round(dmg)); e.hp -= dmg; e.hurt = .25; if (S.opt.dmg) floatTx(cs, e.x, top - 6, (cr ? 'Crit ' : '') + dmg, cr ? '#b5653a' : INK); A.tone && A.tone(cr ? 880 : 520, .07, 'square', .04);
  if (e.hp <= 0) { cs.dead.add(e.id); cs.kills++; const c = 1 + Math.floor(Math.random()*3) + (Math.random() < (K.coinLuck || 0) + CORE.BN(S).coinLuck ? 1 : 0), x = xpOf(e.lvl, S.lvl); S.coins += c; floatTx(cs, e.x, top - 26, '+' + x + ' XP', '#2f8a4c'); A.sfx && A.sfx('coin'); E.gain(x); return true; } return false; };
const floatTx = (cs, x, y, tx, col) => { cs.floats.push({x, y, tx, col:col || INK, t:.9}); if (cs.floats.length > 12) cs.floats.shift(); };
// ---------- update ----------
// E: {p, S, oy (hero y before this step), live (Map of chunks), t, J(), gain(n), say(tx), toNest(why), maxHp(), persist()}
const update = (cs, E, dt) => { const p = E.p, S = E.S; cs.inv = Math.max(0, cs.inv - dt);
  { const N = CORE.cls(S).dodgeN || 1; if (cs.chg == null || cs.chg > N) cs.chg = N; if (cs.chg < N) { cs.cd -= dt; if (cs.cd <= 0) { cs.chg++; cs.cd = cs.chg < N ? dodgeCd(S) : 0; } } else cs.cd = 0; }   /* dodge charges: 1, or 2 for a Skydancer; one comes back per cooldown */ cs.dodge = Math.max(0, cs.dodge - dt); if (cs.comboT > 0 && (cs.comboT -= dt) <= 0) cs.combo = 0;
  for (const f of cs.floats) { f.t -= dt; f.y -= 34*dt; } if (cs.floats.length && cs.floats[0].t <= 0) cs.floats = cs.floats.filter(f => f.t > 0);
  let near = 0;
  for (const ck of E.live.values()) { if (!ck.en) ck.en = spawn(ck, cs.dead);
    if (ck.nest && Math.abs(p.x - ck.nest.x) < 30 && Math.abs(p.y + 16 - ck.nest.y) < 26) near = 1;
    for (const e of ck.en) { if (e.hp <= 0) continue; const F = FAM[e.k]; if (e.hurt > 0) e.hurt -= dt;
      const mv = F.mv || e.k; if (mv == 'beetle') { const span = Math.max(0, e.q.w/2 - 16); e.x = e.q.x + e.q.w/2 + Math.sin(E.t*1.4 + e.ph)*span; e.y = e.q.y - 13; } else if (mv == 'gnat') { e.x = e.x0 + Math.sin(E.t*.8 + e.ph)*60; e.y = e.y0 + Math.sin(E.t*1.3 + e.ph)*18; } else { e.x = e.q.x + e.q.w/2; e.y = e.q.y - 13; }
      const dx = p.x - e.x, top = e.y - F.r;
      if (p.vy > 0 && E.oy + 16 <= top + 8 && p.y + 16 >= top && Math.abs(dx) < F.r + 12) {
        if (F.stomp) { const cr = Math.random() < CORE.crit(S), K = CORE.cls(S), BN = CORE.BN(S), dmg = Math.round(CORE.stomp(S)*(F.fly ? (K.flyMul || 1) + BN.flyMul : 1)*(1 + .1*Math.min(5, cs.combo))*(cr ? 1.75 : 1)*(E.abil && E.abil.fx.slam > 0 ? 2.5 : 1)); cs.combo++; cs.comboT = 3*((K.comboWin || 1) + BN.comboWin); p.y = top - 16; p.vy = -760*E.J(); E.fall(); hit(cs, E, e, dmg, cr); if (E.abil && E.abil.fx.slam > 0) { E.abil.fx.slam = 0; for (const ck2 of E.live.values()) for (const o of (ck2.en || [])) if (o != e && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) <= 90) hit(cs, E, o, CORE.stomp(S), false); } continue; }   /* Ground Slam: 2.5 stomps, and one stomp to everything within 90 px */
        if (cs.inv <= 0 && cs.dodge <= 0) { hurt(cs, E, e, dx); p.vy = -620*E.J(); E.fall(); } continue; }
      if (cs.inv <= 0 && cs.dodge <= 0 && Math.hypot(dx, p.y - e.y) < F.r + 13) hurt(cs, E, e, dx); } }
  if (near && !cs.atNest) { cs.atNest = 1; if (S.hp < E.maxHp() || cs.dead.size) { S.hp = E.maxHp(); cs.dead.clear(); for (const ck of E.live.values()) ck.en = null; E.say('Rested. Hearts full', 1.8); } } else if (!near) cs.atNest = 0; };
const hurt = (cs, E, e, dx) => { const S = E.S, p = E.p, d0 = hitDmg(baseDmg(e.lvl), E.maxHp()), d = E.abil && E.abil.fx.belly > 0 ? Math.floor(d0/2) : d0; S.hp = Math.max(0, S.hp - d);   /* Iron Belly halves a hit (it can become 0) */ cs.inv = 1.2; cs.combo = 0; p.vx = (dx >= 0 ? 1 : -1)*300; if (p.vy > -200) p.vy = -350; A.sfx && A.sfx('bad');
  if (S.hp <= 0) { const lost = Math.min(200, Math.floor(S.coins*.05)); S.coins -= lost; S.hp = E.maxHp(); cs.dead.clear(); for (const ck of E.live.values()) ck.en = null; cs.inv = 2; E.toNest(lost ? 'Out of hearts. Back at the nest, ' + lost + ' coins dropped' : 'Out of hearts. Back at the nest'); E.persist(); } };
// for bosses and their projectiles: the same hurt as any enemy touch (so the 40% rule holds), unless the hero is safe right now
const hurtBy = (cs, E, lvl, x) => { if (cs.inv > 0 || cs.dodge > 0) return false; hurt(cs, E, {lvl}, E.p.x - x); return true; };
const tryDodge = (cs, E) => { const N = CORE.cls(E.S).dodgeN || 1; if (cs.chg == null) cs.chg = N; if (cs.chg <= 0) return false; cs.chg--; if (cs.cd <= 0) cs.cd = dodgeCd(E.S); cs.dodge = .35; E.p.vx = E.p.face*640; if (E.p.vy > 0) E.p.vy *= .3; A.tone && A.tone(300, .08, 'sawtooth', .03); return true; };
// ---------- draw (inside the world transform) ----------
const draw = (g, cs, E) => { for (const ck of E.live.values()) { if (!ck.en) continue; for (const e of ck.en) { if (e.hp <= 0) continue; const s = art(e.k), bob = (FAM[e.k].mv || e.k) == 'burr' ? 0 : Math.sin(E.t*5 + e.ph)*1.2; g.save(); g.translate(e.x, e.y + bob); if (e.hurt > 0) g.scale(1.15, .85); g.drawImage(s.c, -20, -20, s.w, s.h); g.restore();
      if (e.hp < e.mhp) { g.fillStyle = INK; g.fillRect(e.x - 17, e.y - 31, 34, 7); g.fillStyle = '#d2553f'; g.fillRect(e.x - 15, e.y - 29, 30*Math.max(0, e.hp/e.mhp), 3); } } }
  g.textAlign = 'center'; g.font = '900 15px ' + A.font; for (const f of cs.floats) { g.globalAlpha = Math.min(1, f.t*2.5); g.fillStyle = '#fbf6ea'; g.fillText(f.tx, f.x + 1, f.y + 1); g.fillStyle = f.col; g.fillText(f.tx, f.x, f.y); } g.globalAlpha = 1; };
A.bounceCombat = {hurtBy, hit, FAM, lvlAt, hpOf, xpOf, hitDmg, baseDmg, dodgeCd, spawn, state, update, draw, tryDodge};
})();
