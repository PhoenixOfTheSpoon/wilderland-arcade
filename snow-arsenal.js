// Wilderland Arcade · Snow Kingdom · SNOWBALL ARSENAL ENGINE (snow-arsenal.js) · specs/snowball-arsenal.md
// A data-driven snowball engine for the Snow Kingdom only (world, raids, sieges, keeps, saga, Abyss, Endless). The Snowball Showdown ARCADE
// modes never load this: they keep PERM.balls / PERM.ball and the original six.
// The ORIGINAL SIX keep their old code path in snow-world throwAt (exact old numbers; the Mega Boulder is untouched). They sit on the belt as "legacy" entries.
// Save: PERM.ar {v, own:{id:1}, belt:[6 ids|null], sel, up:{id:{track:lv}}, mx:{id:xp}, gr:{id:grade}, dup:{id:n}, rec:{}, pre:[]}. Old saves: everything in
// PERM.balls is copied into own (never removed), and the belt starts with what you already had. snow-world: AR = A.snowArsenal(C).
// BEHAVIOUR PIECES (the fx object of a type): multi:[n, spread] · pierce:n · arc (flies over walls) · home:turn · bounce:n · splash:[r, frac] · split:[n, frac] ·
//   zone:[kind, r, secs] (slow | cold) · slow:secs · stun:secs · kb:× · cold:n (Frostbite stacks; 5 = FROZEN) · armor:% (armour break for 5 s) · crit:[+chance, +mult] · heavy (SHATTERS frozen targets).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F';
const LEG = {snow:['Snowball', 'Burst', 1, 'The classic', '#ffffff', 'ball'], shard:['Ice Shard', 'Swarm', 1, 'Flies straight and pierces through every enemy in its path', '#9fe8ff', 'shard'], slush:['Slushball', 'Control', 1, 'Slows whatever it hits', '#bfe0ff', 'drop'],
  sparkle:['Sparkleball', 'Swarm', 1, 'Big sparkly splash', '#ffe9a0', 'burst'], boomer:['Boomerball', 'Utility', 1, 'Lands, then flies back and hits again', '#ffffff', 'ring'], boulder:['Mega Boulder', 'Boss', 3, 'Huge damage, uses 3 snowballs', '#e8eef6', 'rock']};
// ANCHOR: projectile / icon shapes (custom drawn, house style: bold even outline, flat colour, one flat shade). Drawn pointing along +x at radius r.
const SHAPE = {
  ball:(g, r) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); },
  shard:(g, r) => { g.beginPath(); g.moveTo(r*1.7, 0); g.lineTo(0, r*.75); g.lineTo(-r*1.2, 0); g.lineTo(0, -r*.75); g.closePath(); },
  drop:(g, r) => { g.beginPath(); g.moveTo(-r*1.6, 0); g.quadraticCurveTo(-r*.2, -r*1.2, r, -r*.5); g.arc(r*.5, 0, r*.72, -Math.PI/2.6, Math.PI/2.6); g.quadraticCurveTo(-r*.2, r*1.2, -r*1.6, 0); g.closePath(); },
  burst:(g, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i/10*TAU, q = i % 2 ? r*.6 : r*1.25; g[i ? 'lineTo' : 'moveTo'](Math.cos(a)*q, Math.sin(a)*q); } g.closePath(); },
  ring:(g, r) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.moveTo(r*.45, 0); g.arc(0, 0, r*.45, 0, TAU, true); },
  rock:(g, r) => { g.beginPath(); g.moveTo(r, -r*.2); g.lineTo(r*.6, r*.8); g.lineTo(-r*.5, r*.9); g.lineTo(-r, r*.1); g.lineTo(-r*.6, -r*.8); g.lineTo(r*.3, -r); g.closePath(); }};
const ol = (g, w) => { g.strokeStyle = INK; g.lineWidth = w || 1.8; g.lineJoin = 'round'; g.lineCap = 'round'; };
A.snowArsenal = C => { const {PERM, p} = C, DT = A.snowBallData || {FAM:{}, T:[]}, FAM = DT.FAM, SPEC = {}, ORDER = [];
  for (const [id, n, fam, role, cost, dmg, fx, d, o] of DT.T) { SPEC[id] = {id, n, fam, role, cost, dmg, fx:fx || {}, d, sp:(o && o.sp) || 520, r:(o && o.r) || 5.5, life:(o && o.life) || 1.5, col:FAM[fam][1], acc:FAM[fam][2], shape:FAM[fam][3], tone:FAM[fam][4]}; ORDER.push(id); }
  // ---------- save + migration (nothing is ever removed) ----------
  const S = PERM.ar = PERM.ar || {v:1}; S.own = S.own || {}; S.up = S.up || {}; S.mx = S.mx || {}; S.gr = S.gr || {}; S.dup = S.dup || {}; S.rec = S.rec || {}; S.pre = S.pre || [];
  for (const k in PERM.balls || {}) if (PERM.balls[k] && LEG[k]) S.own[k] = 1; S.own.snow = 1;
  if (!S.belt) { const first = LEG[PERM.ball] && S.own[PERM.ball] ? PERM.ball : 'snow'; S.belt = [first, ...Object.keys(LEG).filter(k => k != first && S.own[k])].slice(0, 6); } while (S.belt.length < 6) S.belt.push(null); S.sel = Math.max(0, Math.min(5, S.sel | 0));
  const isLegacy = id => !!LEG[id], owned = id => !!S.own[id], info = id => LEG[id] ? {id, n:LEG[id][0], fam:'legacy', famN:'The Original Six', role:LEG[id][1], cost:LEG[id][2], d:LEG[id][3], col:LEG[id][4], shape:LEG[id][5], legacy:1} : SPEC[id] ? {...SPEC[id], famN:FAM[SPEC[id].fam][0]} : null;
  const cur = () => { const id = S.belt[S.sel]; if (id && owned(id)) return id; const i = S.belt.findIndex(b => b && owned(b)); if (i >= 0) { S.sel = i; return S.belt[i]; } S.belt[0] = 'snow'; S.sel = 0; return 'snow'; };
  const select = i => { if (i < 0 || i > 5 || !S.belt[i] || !owned(S.belt[i])) return false; S.sel = i; C.save(); const I = info(S.belt[i]); C.say(I.n + ' · ' + I.role + (I.cost > 1 ? ' · uses ' + I.cost + ' snowballs' : ''), 1.4); C.sfx('blip'); return true; };
  const cycle = d => { for (let k = 1; k <= 6; k++) { const i = (S.sel + d*k + 60) % 6; if (S.belt[i] && owned(S.belt[i])) return select(i); } return false; };
  const equip = (id, slot) => { if (!owned(id)) return false; const at = S.belt.indexOf(id); if (at >= 0) { S.sel = at; C.save(); return true; } let i = slot != null ? slot : S.belt.indexOf(null); if (i < 0) i = S.sel; S.belt[i] = id; S.sel = i; C.save(); return true; };
  const unequip = id => { const at = S.belt.indexOf(id); if (at < 0 || S.belt.filter(Boolean).length <= 1) return false; S.belt[at] = null; cur(); C.save(); return true; };
  const price = id => { const s = SPEC[id]; return s ? Math.round(50*s.cost*(1 + .5*Object.keys(FAM).indexOf(s.fam))) : 0; };
  const buy = id => { if (owned(id) || !SPEC[id] || PERM.frost < price(id)) return false; PERM.frost -= price(id); S.own[id] = 1; equip(id); C.sfx('coin'); C.save(); return true; };
  const eff = id => SPEC[id];   /* part 4 folds upgrade tracks, mastery and grades in here */
  // ---------- throwing ----------
  const zones = []; let zT = 0;
  const throwBall = (id, o) => { const s = eff(id), fx = s.fx, n = fx.multi ? fx.multi[0] : 1, spread = fx.multi ? fx.multi[1] : 0;
    for (let i = 0; i < n; i++) { const a = o.ang + (n > 1 ? (i/(n - 1) - .5)*spread : 0), crit = fx.crit && Math.random() < fx.crit[0] ? 2 + fx.crit[1] : 1;
      C.push({x:p.x, y:p.y - 10, vx:Math.cos(a)*s.sp, vy:Math.sin(a)*s.sp, mine:1, dmg:o.dmg*s.dmg*crit, r:s.r + o.pk*3, chg:o.pk, life:s.life + o.pk*.5, kind:id, hits:[], pn:fx.pierce | 0, pierce:(fx.pierce | 0) > 0, bn:fx.bounce | 0, col:s.col, ar:s, team:o.team}); }
    C.tone(s.tone + o.pk*160, .04, 'triangle', .03); return s.cost; };
  const now = () => C.now();
  const cold = (f, n) => { f.fb = (now() < (f.fbT || 0) ? f.fb | 0 : 0) + n; f.fbT = now() + 6; if (f.fb >= 5) { f.fb = 0; f.stun = Math.max(f.stun || 0, 1.5); f.frz = now() + 1.5; C.num(f.x, f.y - 50, 'FROZEN!', '#4fb8e8'); } };
  const status = (b, f, k) => { const fx = b.ar.fx; if (fx.slow) f.slow = Math.max(f.slow || 0, fx.slow*k); if (fx.stun && k >= 1) f.stun = Math.max(f.stun || 0, fx.stun); if (fx.cold) cold(f, Math.max(1, Math.round(fx.cold*k))); if (fx.armor) { f.ab = Math.max(now() < (f.abT || 0) ? f.ab | 0 : 0, fx.armor); f.abT = now() + 5; } };
  // what a hit does to its damage: armour break makes EVERY ball hit harder; a heavy ball SHATTERS a frozen target
  const mod = (f, dmg, b) => { if (now() < (f.abT || 0)) dmg *= 1 + (f.ab | 0)/100; if (now() < (f.frz || 0) && b && (b.kind == 'boulder' || (b.ar && (b.ar.fx.heavy || b.ar.cost >= 3)))) { f.frz = 0; dmg *= 2; C.num(f.x, f.y - 62, 'SHATTER!', '#F9BF01'); } return dmg; };
  const fin = (b, f) => { if (b.done) return; b.done = 1; const fx = b.ar.fx, x = b.x, y = b.y;
    if (fx.splash) { const [r, k] = fx.splash; for (const f2 of C.foes()) { if (f2 === f || f2.dead || Math.hypot(f2.x - x, f2.y - y) > r) continue; C.hurtFoe(f2, mod(f2, b.dmg*k, b), b); status(b, f2, k); } const B = C.boss(); if (B && !b.hits.includes(B) && Math.hypot(B.x - x, B.y - y) < r + B.r) C.hurtBoss(b.dmg*k, b); C.splat(x, y, 12, b.col); }
    if (fx.split) { const [n, k] = fx.split, a0 = Math.atan2(b.vy, b.vx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1)/2)*.7; C.push({x, y, vx:Math.cos(a)*440, vy:Math.sin(a)*440, mine:1, dmg:b.dmg*k, r:3.5, chg:0, life:.42, kind:'frag', hits:f ? [f] : [], pn:0, pierce:false, col:b.col, ar:FRAG}); } }
    if (fx.zone && zones.length < 14) zones.push({k:fx.zone[0], x, y, r:fx.zone[1], t:fx.zone[2], t0:fx.zone[2], col:b.col}); };
  const FRAG = {id:'frag', fam:'ice', role:'Swarm', cost:0, dmg:1, fx:{}, shape:'shard', col:'#9fe8ff', acc:'#4fb8e8', tone:900};
  const hit = (b, f) => { const fx = b.ar.fx; status(b, f, 1); if (fx.kb) { f.kbx = (f.kbx || 0)*fx.kb; f.kby = (f.kby || 0)*fx.kb; f.kb = Math.max(f.kb || 0, .12*fx.kb); } b.pn--; b.pierce = b.pn >= 0 && (fx.pierce | 0) > 0; if (!b.pierce) fin(b, f); C.tone(b.ar.tone, .03, 'square', .02); };
  const hitBoss = (b, B) => { const fx = b.ar.fx; if (fx.cold) { B.fb = (B.fb | 0) + fx.cold; if (B.fb >= 8) { B.fb = 0; C.addStg(B, 30); C.num(B.x, B.y - B.r - 30, 'FROSTBITTEN!', '#4fb8e8'); } } if (fx.armor) { B.ab = Math.max(now() < (B.abT || 0) ? B.ab | 0 : 0, Math.round(fx.armor/2)); B.abT = now() + 5; } b.pn--; b.pierce = b.pn >= 0 && (fx.pierce | 0) > 0; if (!b.pierce) fin(b, null); };
  const modBoss = (B, dmg) => now() < (B.abT || 0) ? dmg*(1 + (B.ab | 0)/100) : dmg;
  // every frame, for an arsenal ball: returns true when the ball survived a wall (bounce / arc)
  const fly = (b, dt) => { const fx = b.ar.fx; if (fx.home) { let tg = null, bd = 420; for (const f of C.foes()) { if (f.dead || b.hits.includes(f)) continue; const d = Math.hypot(f.x - b.x, f.y - b.y); if (d < bd) { bd = d; tg = f; } } const B = C.boss(); if (!tg && B && !b.hits.includes(B)) tg = B; if (tg) { const sp = Math.hypot(b.vx, b.vy), a0 = Math.atan2(b.vy, b.vx); let da = Math.atan2(tg.y - b.y, tg.x - b.x) - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const a = a0 + Math.max(-fx.home*dt, Math.min(fx.home*dt, da)); b.vx = Math.cos(a)*sp; b.vy = Math.sin(a)*sp; } }
    if (b.life <= 0) fin(b, null); };
  const wall = (b, dt) => { const fx = b.ar.fx; if (fx.arc && b.life > .14) return true; if (b.bn > 0) { b.bn--; const px = b.x - b.vx*dt, py = b.y - b.vy*dt; if (C.solid(px, b.y)) b.vy = -b.vy; else if (C.solid(b.x, py)) b.vx = -b.vx; else { b.vx = -b.vx; b.vy = -b.vy; } b.x = px; b.y = py; b.hits = []; return true; } fin(b, null); return false; };
  const tick = dt => { zT -= dt; const pulse = zT <= 0; if (pulse) zT = .25; for (const z of zones) { z.t -= dt; if (!pulse) continue; for (const f of C.foes()) { if (f.dead || Math.hypot(f.x - z.x, f.y - z.y) > z.r) continue; if (z.k == 'slow') f.slow = Math.max(f.slow || 0, .5); else if (z.k == 'cold') { f.zc = (f.zc || 0) + .25; if (f.zc >= 1) { f.zc = 0; cold(f, 1); } f.slow = Math.max(f.slow || 0, .3); } } } for (let i = zones.length - 1; i >= 0; i--) if (zones[i].t <= 0) zones.splice(i, 1); };
  // ---------- drawing ----------
  const cache = {}; const sprite = (shape, col, acc, r) => { const key = shape + col + Math.round(r*2); if (cache[key]) return cache[key]; const R = Math.ceil(r*2 + 4), cv = document.createElement('canvas'); cv.width = cv.height = R*2; const g = cv.getContext('2d'); g.translate(R, R); const sh = SHAPE[shape] || SHAPE.ball; g.fillStyle = col; sh(g, r); g.fill('evenodd'); ol(g, Math.max(1.4, r*.24)); g.stroke();
    g.save(); sh(g, r); g.clip('evenodd'); g.fillStyle = 'rgba(34,30,31,.16)'; g.fillRect(-R, r*.25, R*2, R); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-r*.3, -r*.35, r*.28, 0, TAU); g.fill(); if (acc) { g.fillStyle = acc; g.globalAlpha = .55; g.fillRect(-R, -1, R*2, 2); g.globalAlpha = 1; } g.restore(); return cache[key] = {cv, R}; };
  const drawBall = (g, b) => { const s = b.ar, sp = sprite(s.shape, b.col, s.acc, b.r); g.save(); g.translate(b.x, b.y); g.rotate(Math.atan2(b.vy, b.vx)); g.drawImage(sp.cv, -sp.R, -sp.R); g.restore(); };
  const icon = (g, id, x, y, r) => { const I = info(id); if (!I) return; const sp = sprite(I.shape, I.col, I.acc, r || 11); g.save(); g.translate(x, y); g.rotate(-.5); g.drawImage(sp.cv, -sp.R, -sp.R); g.restore(); };
  const drawWorld = (g, t) => { for (const z of zones) { if (!C.onScreen(z.x, z.y, z.r + 20)) continue; const a = Math.min(1, z.t/1.2); g.fillStyle = z.k == 'cold' ? 'rgba(159,232,255,' + (.22*a) + ')' : 'rgba(111,159,208,' + (.26*a) + ')'; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r*.72, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(34,30,31,' + (.35*a) + ')'; g.lineWidth = 1.5; g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]); } };
  // the belt: a column of 6 slots on the left edge (tap a slot; Z / R cycle; N opens the Codex)
  let slotR = [];
  const drawHud = (g, VW, VH, top) => { slotR = []; const x = 14, y0 = top, sz = 34; for (let i = 0; i < 6; i++) { const id = S.belt[i], y = y0 + i*(sz + 5), on = i == S.sel && id; g.fillStyle = on ? 'rgba(213,243,103,.95)' : 'rgba(20,32,74,.55)'; g.beginPath(); if (g.roundRect) g.roundRect(x, y, sz, sz, 9); else g.rect(x, y, sz, sz); g.fill(); if (on) { g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } if (id && owned(id)) { icon(g, id, x + sz/2, y + sz/2, 9); const c = info(id).cost; if (c > 1) { g.fillStyle = on ? INK : '#fff'; g.font = '800 9px ' + A.font; g.textAlign = 'right'; g.fillText('×' + c, x + sz - 3, y + sz - 4); } } slotR.push({x, y, w:sz, h:sz, i}); }
    const id = cur(), I = info(id); g.font = '800 10px ' + A.font; g.textAlign = 'left'; const tw = g.measureText(I.n).width + 12; g.fillStyle = 'rgba(20,32,74,.6)'; g.beginPath(); if (g.roundRect) g.roundRect(x + sz + 6, y0 + S.sel*(sz + 5) + 9, tw, 16, 8); else g.rect(x + sz + 6, y0 + S.sel*(sz + 5) + 9, tw, 16); g.fill(); g.fillStyle = '#fff'; g.fillText(I.n, x + sz + 12, y0 + S.sel*(sz + 5) + 21); };
  const down = q => { for (const r of slotR) if (q.x >= r.x && q.x <= r.x + r.w && q.y >= r.y && q.y <= r.y + r.h) { if (S.belt[r.i] && owned(S.belt[r.i])) select(r.i); else codex(); return true; } return false; };
  const key = k => { if (k == 'r' || k == 'R') { cycle(1); return true; } if (k == 'z' || k == 'Z') { cycle(-1); return true; } if (k == 'n' || k == 'N') { codex(); return true; } return false; };
  // ---------- the Codex (part 1: browse, buy, put on the belt; part 2 adds filters, compare, presets) ----------
  let cFam = null;
  const row = id => { const I = info(id), have = owned(id), on = S.belt.includes(id); return {ic:(g, x, y) => icon(g, id, x, y, 11), n:(have ? '' : '🔒 ') + I.n + ' · ' + I.role + (I.cost > 1 ? ' · ×' + I.cost + ' ammo' : ''), d:I.d, btn:have ? (on ? (id == cur() ? '✓ In hand' : 'On belt · take off') : 'Put on belt') : A.fmt(price(id)) + ' 🔷', ok:have ? !(on && id == cur()) : PERM.frost >= price(id),
    fn:() => { if (!have) { buy(id); return; } if (on) unequip(id); else equip(id); }}; };
  const codex = () => C.openPanel(() => { const fams = ['legacy', ...Object.keys(FAM)], nOwn = [...Object.keys(LEG), ...ORDER].filter(owned).length; if (cFam) { const ids = cFam == 'legacy' ? Object.keys(LEG) : ORDER.filter(id => SPEC[id].fam == cFam);
      return {title:'📖 ' + (cFam == 'legacy' ? 'The Original Six' : FAM[cFam][0]), sub:'You have ' + A.fmt(PERM.frost) + ' 🔷. Belt: Z / R switch, or tap a slot.', rows:[{e:'◀', n:'All families', d:'Back to the Snowball Codex', btn:'Back', ok:true, fn:() => { cFam = null; }}, ...ids.map(row)]}; }
    return {title:'📖 Snowball Codex', sub:nOwn + ' of ' + (ORDER.length + 6) + ' snowballs collected. Pick a family.', rows:fams.map(f => { const ids = f == 'legacy' ? Object.keys(LEG) : ORDER.filter(id => SPEC[id].fam == f); return {ic:(g, x, y) => icon(g, ids[0], x, y, 11), n:f == 'legacy' ? 'The Original Six' : FAM[f][0], d:ids.filter(owned).length + ' / ' + ids.length + ' collected', btn:'Open', ok:true, fn:() => { cFam = f; }}; })}; });
  return {cur, isLegacy, owned, info, select, cycle, equip, unequip, buy, price, throwBall, hit, hitBoss, mod, modBoss, fly, wall, tick, drawBall, drawWorld, drawHud, down, key, codex, icon, cost:id => (info(id) || {cost:1}).cost, ids:() => ORDER.slice(), zones:() => zones,
    adm:{state:() => ({own:Object.keys(S.own), belt:S.belt.slice(), sel:S.sel, cur:cur(), n:ORDER.length, zones:zones.length}), unlockAll:() => { ORDER.forEach(id => { S.own[id] = 1; }); Object.keys(LEG).forEach(id => { S.own[id] = 1; }); C.save(); return Object.keys(S.own).length; }, lockAll:() => { ORDER.forEach(id => { delete S.own[id]; }); S.belt = S.belt.map(b => b && owned(b) ? b : null); cur(); C.save(); return Object.keys(S.own).length; },
      give:id => { if (!SPEC[id] && !LEG[id]) return false; S.own[id] = 1; C.save(); return true; }, equip:(id, i) => equip(id, i), sel:i => select(i | 0), spec:id => info(id), list:() => ORDER.map(id => [id, SPEC[id].fam, SPEC[id].role, SPEC[id].cost, SPEC[id].dmg]), fams:() => Object.keys(FAM), codex:() => (codex(), true), price:id => price(id)}};
};
})();
