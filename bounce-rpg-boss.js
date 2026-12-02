// Wilderland Arcade · BOUNCE UP: SKYWARD bosses (bounce-rpg-boss.js): a small boss runner and the first boss, the Big Crow. Plan: specs/bounce-skyward.md section 7.
// BOSS RULES, held by the runner and checked by dev-tests/bounce-rpg7.js:
//  - every attack is shown for at least 0.6 s before it can hurt (TELE_MIN); a pattern always leaves a safe gap; a 2 s breather follows every pattern (BREATHER);
//  - never more than 14 things in the air (10 in low effects); each phase has its own pattern and its own way to stagger the boss;
//  - a variety bonus: +15% damage for 4 s after you hit him with a different kind of attack than the one before;
//  - the hero is only ever hurt through COMBAT.hurtBy, so no hit can take more than 40% of max hearts.
(function(){
'use strict';
const A = window.Arcade, CORE = A && A.bounceCore, ZONES = A && A.bounceZones, COMBAT = A && A.bounceCombat; if (!A || !CORE || !ZONES || !COMBAT) return;
const TAU = Math.PI*2, INK = '#121313', TELE_MIN = .6, BREATHER = 2, CAP = 14, CAP_LOW = 10, VB_T = 4, VB = 1.15;
const AR = ZONES.ARENA, X0 = AR.cx0*480, X1 = (AR.cx1 + 1)*480, FY = AR.y, TOP = FY - 520;
COMBAT.FAM.boss = {n:'Boss', r:40, stomp:0, fly:1};
const DEF = {crow:{n:'The Big Crow', hp:420, lvl:8, xp:250, coins:40, phases:[{id:'swoops', stagger:'head'}, {id:'nets', stagger:'net'}]}};
const state = () => ({f:null});
const start = (bs, id, E) => { const D = DEF[id]; bs.f = {id, D, hp:D.hp, mhp:D.hp, ph:0, x:(X0 + X1)/2, y:FY - 320, mode:'hover', t:BREATHER, clock:0, shots:[], log:[], stag:null, lastSrc:null, vb:0, hits:0, tele:null, body:{k:'boss', boss:1, x:0, y:0, hp:1e9, mhp:1e9, lvl:D.lvl, id:'boss'}}; bs.f.log.push({k:'start', t:0}); E.tune('boss'); E.say(D.n, 2.5); };
const end = (bs, E) => { bs.f = null; E.tune(ZONES.zoneAt(E.p.y).mood); };
const cap = () => A.lowFx ? CAP_LOW : CAP;
// every bit of damage to the boss comes through here: src is the kind of attack ('stomp', 'net', 'abil1'..'abil3')
const hit = (bs, E, dmg, src) => { const f = bs.f; if (!f || f.hp <= 0) return 0; if (f.lastSrc && src != f.lastSrc) { f.vb = VB_T; f.log.push({k:'variety', t:f.clock, src}); } f.lastSrc = src; dmg = Math.max(1, Math.round(dmg*(f.vb > 0 ? VB : 1))); f.hp -= dmg; f.hits++; f.flash = .2; f.float = {tx:(f.vb > 0 ? 'Variety! ' : '') + dmg, t:.9};
  if (f.ph == 0 && f.hp <= f.mhp/2 && f.hp > 0) { f.ph = 1; f.mode = 'hover'; f.t = BREATHER; f.tele = null; f.log.push({k:'phase', t:f.clock, id:f.D.phases[1].id}); E.say('He is throwing nets. Bounce one back up at him', 3); }
  if (f.hp <= 0) win(bs, E); return dmg; };
const stagger = (bs, how) => { const f = bs.f; f.mode = 'stag'; f.t = 2.5; f.stag = how; f.y = FY - 30; f.log.push({k:'stagger', t:f.clock, how}); };
const win = (bs, E) => { const S = E.S, f = bs.f, D = f.D; S.boss = S.boss || {}; const first = !S.boss[f.id]; S.boss[f.id] = 1; if (first) { S.coins += D.coins; S.owed = (S.owed || []).concat(['epic']); S.moves = S.moves || {}; S.moves.dj = 1; E.gain(D.xp); } end(bs, E); E.say('The Big Crow gives up. New move: Double Jump (Up, W, or the arrow button)', 5); E.persist(); A.sfx && A.sfx('win'); };
// ---------- update ----------
const update = (bs, cs, E, dt) => { const p = E.p, S = E.S, f = bs.f; S.boss = S.boss || {};
  if (!f) { if (!S.boss.crow && p.x > X0 + 20 && p.x < X1 - 20 && p.y < FY - 10 && p.y > FY - 240 && p.vy <= 0) start(bs, 'crow', E); return; }
  if (p.y > FY + 80) { end(bs, E); return; }   /* the hero was sent back to the nest: the fight starts over next time */
  if (p.x < X0 + 16) { p.x = X0 + 16; p.vx = Math.abs(p.vx); } if (p.x > X1 - 16) { p.x = X1 - 16; p.vx = -Math.abs(p.vx); } if (p.y < TOP) { p.y = TOP; p.vy = Math.max(0, p.vy); }
  f.clock += dt; f.t -= dt; f.vb = Math.max(0, f.vb - dt); if (f.flash > 0) f.flash -= dt; if (f.float && (f.float.t -= dt) <= 0) f.float = null;
  const B = f.body; const D = f.D;
  if (f.mode == 'hover') { const hx = f.ph == 0 ? Math.max(X0 + 120, Math.min(X1 - 120, p.x + (f.x < p.x ? -220 : 220))) : (X0 + X1)/2; f.x += (hx - f.x)*Math.min(1, dt*2); f.y += (FY - 320 - f.y)*Math.min(1, dt*3);
    if (f.t <= 0) { if (f.ph == 0) { f.mode = 'tele'; f.t = .7; f.tele = {x0:f.x, y0:f.y, x1:Math.max(X0 + 60, Math.min(X1 - 60, p.x)), y1:FY - 34, t:.7}; f.log.push({k:'pattern', id:'swoop', t:f.clock, tele:.7}); }
      else { f.mode = 'throw'; f.t = .4; const lanes = [0, 1, 2, 3, 4].sort(() => Math.random() - .5).slice(0, 3); for (const l of lanes) if (f.shots.length < cap()) f.shots.push({k:'net', x:X0 + 120 + l*180, y:FY - 430, tele:.8, st:'wait', t:0}); f.log.push({k:'pattern', id:'nets', t:f.clock, tele:.8, n:f.shots.length, lanes:lanes.length}); } } }
  else if (f.mode == 'tele') { if (f.t <= 0) { f.mode = 'dive'; f.t = 0; } }
  else if (f.mode == 'dive') { const T = f.tele, dx = T.x1 - f.x, dy = T.y1 - f.y, d = Math.hypot(dx, dy), sp = 700*dt; if (d <= sp) { f.x = T.x1; f.y = T.y1; f.mode = 'sit'; f.t = 1.2; f.tele = null; } else { f.x += dx/d*sp; f.y += dy/d*sp; if (Math.hypot(p.x - f.x, p.y - f.y) < 46) COMBAT.hurtBy(cs, E, D.lvl, f.x); } }
  else if (f.mode == 'sit' || f.mode == 'stag') { if (f.t <= 0) { const was = f.mode; f.mode = 'hover'; f.t = BREATHER; f.log.push({k:'breather', t:f.clock, after:was}); } }
  else if (f.mode == 'throw') { f.x += ((X0 + X1)/2 - f.x)*Math.min(1, dt*2); if (!f.shots.length) { f.mode = 'hover'; f.t = BREATHER; f.log.push({k:'breather', t:f.clock, after:'nets'}); } }
  // stomping him: only while he sits or is staggered
  if ((f.mode == 'sit' || f.mode == 'stag') && p.vy > 0 && E.oy + 16 <= f.y - 26 && p.y + 16 >= f.y - 34 && Math.abs(p.x - f.x) < 46) { const dbl = f.mode == 'stag' ? 2 : 1; p.y = f.y - 50; p.vy = -760*E.J(); E.fall(); if (f.mode == 'sit') stagger(bs, 'head'); hit(bs, E, CORE.stomp(S)*dbl, 'stomp'); }
  if (!bs.f) return;
  // nets
  for (const o of f.shots) { o.t += dt;
    if (o.st == 'wait') { if (o.t >= o.tele) o.st = 'fall'; }
    else if (o.st == 'fall') { o.y += 120*dt; if (o.y >= FY - 16) { o.y = FY - 16; o.st = 'land'; o.t = 0; } }
    else if (o.st == 'land') { if (o.t > 2.5) o.st = 'gone'; }
    else if (o.st == 'back') { const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy), sp = 520*dt; if (d <= sp + 30) { o.st = 'gone'; if (f.mode != 'stag') stagger(bs, 'net'); hit(bs, E, CORE.stomp(S)*3, 'net'); if (!bs.f) return; } else { o.x += dx/d*sp; o.y += dy/d*sp; } }
    if (o.st == 'fall' || o.st == 'land') { if (p.vy > 0 && E.oy + 16 <= o.y - 6 && p.y + 16 >= o.y - 14 && Math.abs(p.x - o.x) < 34) { o.st = 'back'; p.y = o.y - 30; p.vy = -760*E.J(); E.fall(); A.tone && A.tone(620, .08, 'triangle', .05); } else if (Math.hypot(p.x - o.x, p.y - o.y) < 30) COMBAT.hurtBy(cs, E, D.lvl, o.x); } }
  if (f.shots.some(o => o.st == 'gone')) f.shots = f.shots.filter(o => o.st != 'gone');
  B.x = f.x; B.y = f.y; };
// abilities reach the boss through COMBAT.hit → here
const hitBody = (bs, E, dmg) => hit(bs, E, dmg, 'abil' + ((E.abil && E.abil.last) || 0));
// ---------- art ----------
const SPR = {}; const spr = (key, w, h, fn) => { if (SPR[key]) return SPR[key]; const c = document.createElement('canvas'); c.width = w*2; c.height = h*2; const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, w, h); return (SPR[key] = {c, w, h}); };
const crowSpr = low => spr('crow' + (low ? 1 : 0), 110, 90, g => { const cx = 55, cy = low ? 54 : 46; g.fillStyle = '#2b3350'; g.beginPath(); g.ellipse(cx - 34, cy + 6, 22, 12, -.5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(cx + 34, cy + 6, 22, 12, .5, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#2b3350'; g.beginPath(); g.ellipse(cx, cy, 34, low ? 26 : 30, 0, 0, TAU); g.fill(); g.fillStyle = '#3d4870'; g.beginPath(); g.ellipse(cx - 4, cy - 4, 27, low ? 19 : 23, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx, cy, 34, low ? 26 : 30, 0, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(cx - 6, cy - 30); g.lineTo(cx - 2, cy - 40); g.lineTo(cx + 3, cy - 29); g.lineTo(cx + 8, cy - 38); g.stroke();
  g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(cx - 11, cy - 6, 6, 0, TAU); g.arc(cx + 11, cy - 6, 6, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(cx - 11, cy - 5, 2.6, 0, TAU); g.arc(cx + 11, cy - 5, 2.6, 0, TAU); g.fill();
  g.fillStyle = '#d98a3a'; g.beginPath(); g.moveTo(cx - 9, cy + 5); g.lineTo(cx + 9, cy + 5); g.lineTo(cx, cy + 15); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - 7, cy + 8); g.lineTo(cx + 7, cy + 8); g.stroke(); });
const netSpr = () => spr('net', 44, 44, g => { g.fillStyle = 'rgba(251,246,234,.5)'; g.fillRect(6, 6, 32, 32); g.lineWidth = 2.5; g.strokeRect(6, 6, 32, 32); g.beginPath(); for (let i = 1; i < 3; i++) { g.moveTo(6 + i*10.7, 6); g.lineTo(6 + i*10.7, 38); g.moveTo(6, 6 + i*10.7); g.lineTo(38, 6 + i*10.7); } g.stroke(); });
const draw = (g, bs, E) => { const f = bs.f; if (!f) return; g.lineCap = 'round';
  if (f.tele) { g.strokeStyle = 'rgba(210,85,63,.9)'; g.lineWidth = 4; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(f.tele.x0, f.tele.y0); g.lineTo(f.tele.x1, f.tele.y1); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(f.tele.x1, f.tele.y1 + 20, 30, 0, TAU); g.stroke(); }
  for (const o of f.shots) { if (o.st == 'wait' || o.st == 'fall') { g.fillStyle = 'rgba(18,19,19,' + (o.st == 'wait' ? .18 + .2*Math.abs(Math.sin(f.clock*10)) : .25) + ')'; g.beginPath(); g.ellipse(o.x, FY - 2, 28, 7, 0, 0, TAU); g.fill(); } const s = netSpr(); g.globalAlpha = o.st == 'wait' ? .5 : 1; g.drawImage(s.c, o.x - 22, o.y - 22, s.w, s.h); g.globalAlpha = 1; }
  const low = f.mode == 'sit' || f.mode == 'stag', s = crowSpr(low); g.save(); g.translate(f.x, f.y + (low ? 0 : Math.sin(f.clock*5)*4)); if (f.flash > 0) g.scale(1.08, .92); if (f.mode == 'stag' && Math.floor(f.clock*8) % 2) g.rotate(.06); g.drawImage(s.c, -55, -50, s.w, s.h); g.restore();
  if (low) { g.strokeStyle = '#e9b93a'; g.lineWidth = 4; g.beginPath(); g.moveTo(f.x - 12, f.y - 62); g.lineTo(f.x, f.y - 50); g.lineTo(f.x + 12, f.y - 62); g.stroke(); }
  if (f.float) { g.textAlign = 'center'; g.font = '900 16px ' + A.font; g.fillStyle = '#fbf6ea'; g.fillText(f.float.tx, f.x + 1, f.y - 68 - (1 - f.float.t)*20 + 1); g.fillStyle = f.vb > 0 ? '#b5653a' : INK; g.fillText(f.float.tx, f.x, f.y - 68 - (1 - f.float.t)*20); } };
const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const hud = (g, bs, w, h) => { const f = bs.f; if (!f) return; const bw = Math.min(300, w - 140), x = (w - bw)/2 + 30; g.fillStyle = INK; rr(g, x - 3, 104, bw + 6, 20, 8); g.fill(); g.fillStyle = '#d2553f'; const fr = Math.max(0, f.hp/f.mhp); if (fr > .01) { rr(g, x, 107, bw*fr, 14, 6); g.fill(); } g.fillStyle = '#fbf6ea'; g.fillRect(x + bw/2 - 1, 107, 2, 14);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 14px ' + A.font; g.fillText(f.D.n + (f.vb > 0 ? '  ·  variety bonus' : ''), x + bw/2, 140); };
A.bounceBoss = {DEF, TELE_MIN, BREATHER, CAP, CAP_LOW, VB, VB_T, state, start, end, update, hit, hitBody, draw, hud, X0, X1, FY, TOP, cap};
})();
