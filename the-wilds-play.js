// THE WILDS · the world (the-wilds-play.js, part W1, build 25f). Moving, jumping, fighting, fires, gates. One engine, three views: 'flat' and 'side' are built; 'top' comes in W2.
// Space is jump in every view (Jonah). In a FLAT area it is a hop on the spot. Feet are at (x, y). All numbers are proposals.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {};
  const GRAV = 1100, JUMP = 430, SPEED = 130, COY = .1, BUF = .12, PW = 6, PH = 24, TAU = Math.PI*2;
  let S = null, A = null, id = '', P = null, foes = [], shots = [], parts = [], floats = [], movers = [], cam = {x:0, y:0}, T = 0, banner = 0, near = null, flash = 0;
  const sh = () => W.sh, cls = () => W.CLASSES[S.cls] || W.CLASSES.none, ATK = () => W.tiers ? W.tiers.atk(S) : cls().atk;   /* 25p: tiers change the attack */
  let lastRest = '', runX = 0, runOn = false, carts = [], clean = true, fromWest = false;
  const speed = () => SPEED*(1 + .04*S.st.pace);
  const laneY = l => W.LANES[l];
  // ---- entering an area ----
  const put = at => { const flat = A.view == 'flat'; let x, y, lane = 1; const f = at.k == 'fire' && (A.fires || []).find(q => q.id == at.id), gt = at.k == 'gate' && (A.gates || []).find(q => q.id == at.id);
    if (f) { x = f.x + 22; y = f.y; lane = f.lane == null ? 1 : f.lane; } else if (gt) { x = gt.x + (gt.x > A.w/2 ? -34 : 34); y = gt.y; lane = gt.lane == null ? 1 : gt.lane; } else { x = A.spawn.x; y = A.spawn.y; lane = A.spawn.lane == null ? 1 : A.spawn.lane; }
    P = {fx:1, fy:0, acd:0, x, y:flat ? laneY(lane) : y, vx:0, vy:0, lane, dir:1, on:null, coy:0, buf:0, inv:0, atk:0, cd:0, hop:0, hitN:0, walk:false, drop:0, safe:{x, y:flat ? laneY(lane) : y}}; };
  const spawnFoes = () => { foes = (A.foes || []).map((f, i) => { const D = W.FOES[f[0]], e = {i, k:f[0], x:f[1], y:f[2], hx:f[1], hy:f[2], dir:i % 2 ? 1 : -1, hp:D.hp, mode:'idle', tm:0, hurt:0, ph:i*1.7, lo:f[1] - 70, hi:f[1] + 70};
      if (!D.fly) for (const s of A.solids || []) if (Math.abs(s[1] - f[2]) < 2 && f[1] >= s[0] && f[1] <= s[0] + s[2]) { e.lo = s[0] + 12; e.hi = s[0] + s[2] - 12; } if (D.fly && A.view == 'side') e.y = e.hy = f[2] - 30; return e; }); shots = []; for (const p of A.people || []) if (p.roam) { const r = p.roam[Math.floor(Math.random()*p.roam.length)]; p.x = r[0]; p.y = r[1]; p.tx = null; } if (A.boss && W.boss && (A.boss > 1 || !(S.boss && S.boss.beat) || S.boss.again)) W.boss.enter(A, BAPI); };
  // 25x: what an enemy does when it reaches you: most take a heart; a Wick Thief takes cinders and runs
  const touch = (e, D, fy) => { if (D.steal) { if (P.inv > 0 || e.flee > 0) return; const n = Math.min(S.cin | 0, D.steal); S.cin -= n; e.loot = (e.loot | 0) + n; e.flee = 5; P.inv = .8; fl(P.x, P.y - 36, n ? '-' + n + ' cinders' : 'Nothing to take', '#c8553a'); snd(180, .08); return; } hurt(D.dmg, e.x, fy); };
  // a wandering person (the dog) trots to another of his spots
  const moveWho = pid => { const p = (A.people || []).find(q => q.id == pid); if (!p || !p.roam) return; let r = p.roam[0], n = 0; do { r = p.roam[Math.floor(Math.random()*p.roam.length)]; } while (n++ < 20 && Math.hypot(r[0] - p.x, r[1] - p.y) < 120); p.tx = r[0]; p.ty = r[1]; };
  const go = (areaId, at) => { lastRest = ''; runX = 0; runOn = false; clean = true; fromWest = false; id = areaId; A = W.AREAS[id] || W.AREAS.halt; if (!W.AREAS[id]) id = 'halt'; movers = (A.movers || []).map(m => Object.assign({cx:m.x, cy:m.y, dx:0, dy:0}, m)); if (A.view == 'grid') { P = {fx:1, fy:0, acd:0, x:0, y:0, vx:0, vy:0, lane:1, dir:1, on:null, coy:0, buf:0, inv:0, atk:0, cd:0, hop:0, hitN:0, walk:false, drop:0, safe:{x:0, y:0}}; foes = []; shots = []; W.grid.enter(A, at, GAPI); } else { put(at); spawnFoes(); } carts = []; if (A.run || A.cartsOn) { let k = 0; for (let x = 620; x < A.w - 260; x += 95 + ((k*53) % 70)) { const lane = (k*7 + (k >> 1)) % 3; carts.push({x:x + k*26, lane, low:k % 3 != 1, sp:26 + (k*17) % 30}); k++; } } parts = []; floats = []; banner = 3; cam.x = P.x - 240; cam.y = P.y - 170; clampCam(); S.at = {a:id, k:at.k, id:at.id}; };
  // what the boss (the-wilds-boss.js) may use from here
  const BAPI = {P:() => P, S:() => S, foes:() => foes, hurt:(d, x, y) => hurt(d, x, y), say:(t, s) => sh().say(t, s), go:(a, gid) => { go(a, {k:'gate', id:gid}); sh().save(); }, warp:(a, fid) => W.play.warp(a, fid), laneY:l => laneY(l), fx:() => W.play.fx(), float:(x, y, t, c) => fl(x, y, t, c)};
  // what the STEP view (the-wilds-grid.js) may use from here
  const GAPI = {S:() => S, snd:(f, d) => snd(f, d), say:(t, s) => sh().say(t, s), gain:(xp, cin, k) => { if (k && W.tiers) W.tiers.onKill(S, k); gain(xp, cin, -999, -999); }, rest:f => rest(f), travel:gt => travel(gt), hurt:d => { P.hitN++; W.tiers && W.tiers.onHurt(S); if (cls().armor && P.hitN % 2 == 0) return sh().say('Shrugged off', 1); S.hp -= 1; flash = .25; snd(140, .12); if (S.hp <= 0) die(); }};
  const enter = s => { S = s; T = 0; go(S.at.a, S.at); };
  const clampCam = () => { cam.x = Math.max(0, Math.min(A.w - 480, cam.x)); cam.y = Math.max(0, Math.min(A.h - 270, cam.y)); };
  // ---- helpers ----
  const puff = (x, y, c, n) => { if (sh().lowFx()) n = Math.ceil(n/3); for (let i = 0; i < n; i++) parts.push({x, y, vx:(Math.random() - .5)*120, vy:-Math.random()*110, t:.5 + Math.random()*.3, c}); };
  const fl = (x, y, t, c) => floats.push({x, y, t, s:1, c:c || '#f2c84b'});
  const snd = (f, d) => { try { const Ar = window.Arcade; Ar && Ar.tone && Ar.tone(f, d || .06); } catch (e) {} };
  const gain = (xp, cin, x, y) => { if (W.tiers && W.tiers.add(S, xp)) sh().say('Your lamp is full of glow. Press G to see what else the next tier asks.', 6); xp = Math.max(1, Math.round(xp*W.statMul(S.st.wits, .05))); S.xp += xp; S.cin += cin; fl(x, y - 30, '+' + xp + ' exp'); let up = false; while (S.xp >= sh().need(S.lvl)) { S.xp -= sh().need(S.lvl); S.lvl++; S.pts += 2; up = true; } if (up) { S.hp = sh().maxHp(S); sh().say('Level ' + S.lvl + '. 2 points to spend: press C.', 4); flash = .5; snd(660, .15); sh().save(); } };
  const rest = f => { if (W.tiers && lastRest == id + ':' + f.id && (W.tiers.full(S) || W.tiers.glowFull(S))) return W.tiers.start(); lastRest = id + ':' + f.id; W.tiers && W.tiers.onFire(S, id + ':' + f.id); S.fr = S.fr || []; if (!S.fr.includes(id + ':' + f.id)) S.fr.push(id + ':' + f.id); S.hp = sh().maxHp(S); S.flask = sh().flaskMax(S); S.at = {a:id, k:'fire', id:f.id}; spawnFoes(); sh().save(); sh().say(W.tiers && W.tiers.full(S) ? 'Rested and saved. Everything is ready: press E again to steady the flame.' : 'Rested. Hearts and flask are full. Saved.', 4); flash = .35; snd(520, .12); };
  const die = () => { const at = S.at.k == 'fire' ? S.at : {a:id, k:S.at.k, id:S.at.id}; S.hp = sh().maxHp(S); S.flask = sh().flaskMax(S); go(at.a, at); sh().save(); sh().say('The lamp went dark. You wake where you last stood safe. Nothing is lost.', 4); };
  const hitsRock = (x, y) => { for (const b of A.solids || []) if (x + PW > b[0] && x - PW < b[0] + b[2] && y > b[1] - 6 && y - 6 < b[1] + b[3]) return true; return false; };
  // the dog's gift (Jonah): whistle and he runs in and bites the nearest enemy
  const whistle = () => { if (!(S.abil && S.abil.dog)) return; if (P.acd > 0) return sh().say('The dog is catching his breath: ' + Math.ceil(P.acd) + ' s', 1.5); let best = null, bd = 240; for (const e of foes) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (!e.dead && d < bd) { bd = d; best = e; } } snd(880, .08); if (!best) return sh().say('You whistle. Nothing to bite.', 1.5); P.acd = 8; dogRun = {x:P.x, y:P.y, e:best, t:0}; };
  let dogRun = null;
  const hurt = (d, fromX, fromY) => { if (P.inv > 0) return; P.hitN++; clean = false; W.tiers && W.tiers.onHurt(S); if (cls().armor && P.hitN % 2 == 0) { fl(P.x, P.y - 34, 'Shrugged off', '#cfd3d6'); P.inv = .6; return; }
    d = Math.max(1, Math.min(d, Math.floor(sh().maxHp(S)*.4))); S.hp -= d; P.inv = 1; P.vx = (P.x < fromX ? -1 : 1)*150; if (A.view == 'side') P.vy = -200; if (A.view == 'top') P.vy = (fromY == null ? 0 : (P.y < fromY ? -1 : 1)*150); puff(P.x, P.y - 14, '#c8553a', 8); snd(140, .12); if (S.hp <= 0) die(); };
  const allLanes = e => e.boss && A.view == 'flat';   // 28q (Jonah: "you can't attack him from the bottom"): in the lamp room Aurel can be hit from any lane
  const hitFoe = (e, d) => { if (e.bell) return W.boss.bellHit(e);
    d = Math.max(1, Math.round(d*W.statMul(S.st.edge, .1)*(W.tiers ? W.tiers.dmg(S) : 1))); if (e.boss) return W.boss.hit(e, d); if (W.FOES[e.k].front && A.view != 'grid' && (P.x - e.x)*e.dir > 0) { const pc = S.buy && S.buy.pierce; d = pc ? Math.max(1, Math.round(d/2)) : 1; fl(e.x, e.y - 40, pc ? 'Pierced' : 'Shell', '#b9a88e'); }   /* 26m: the Piercing Point (the Salt Trader) gets half your damage through the shell */ e.hp -= d; e.hurt = .15; e.x += P.dir*6; fl(e.x, e.y - 30, '' + d, '#efe6d6'); snd(300, .05); if (e.hp <= 0) { const D = W.FOES[e.k]; e.dead = true; W.tiers && W.tiers.onKill(S, e.k); if (e.loot) { S.cin += e.loot*2; fl(e.x, e.y - 44, '+' + e.loot*2 + ' cinders back', '#f2c84b'); } puff(e.x, e.y - 10, '#8c857d', 12); gain(D.xp, D.cin, e.x, e.y); } };
  // ---- pressing things ----
  const press = c => { if (!P) return;
    if (c == 'tier') return sh().openP({k:'tier'});
    if (c == 'map') return sh().openP({k:'map'});
    if (c == 'auto') { S.opt = S.opt || {}; S.opt.auto = S.opt.auto ? 0 : 1; sh().save(); return sh().say('Auto attack: ' + (S.opt.auto ? 'ON' : 'off'), 2); }
    if (A.view == 'grid' && c != 'flask') return W.grid.press(c);
    if (c == 'jump') { if (A.view != 'side') { if (P.hop <= 0) { P.hop = .4; if (A.view == 'top') P.inv = Math.max(P.inv, .3); snd(420, .04); } } else P.buf = BUF; }
    if (c == 'abil') return whistle();
    if (A.view == 'flat' && (c == 'up' || c == 'down')) P.lane = Math.max(0, Math.min(2, P.lane + (c == 'up' ? -1 : 1)));
    if (A.view == 'side' && c == 'down') P.drop = .2;
    if (c == 'hit' && P.cd <= 0) { const a = ATK(); P.cd = a.cd; P.atk = .16; snd(240, .04);
      const top = A.view == 'top'; let aim = P.aim; P.aim = null; if (!aim && A.view == 'side') { const k = sh().keys, uy = k.up ? -1 : k.down && !P.on ? 1 : 0, ux = (k.right ? 1 : 0) - (k.left ? 1 : 0); if (uy) { const l = Math.hypot(ux, uy); aim = {x:ux/l, y:uy/l, hand:1}; } }   /* HAND-AIM (26n): hold up (or down in the air), with or without left/right, to aim there */ const fx = top ? P.fx : aim && a.kind == 'shot' ? aim.x : P.dir, fy = top ? P.fy : aim && a.kind == 'shot' ? aim.y : 0;   /* ANY-DIR (26l, Jonah: "you only shoot to the left or right"): auto target aims a shot straight at the enemy, up and down too */
      if (a.kind == 'shot') shots.push({x:P.x + fx*8, y:P.y - 15 + fy*8, vx:fx*a.sp, vy:fy*a.sp, left:a.range, d:a.dmg, pierce:a.pierce || 0, hit:{}, mage:S.cls == 'mage'});
      else if (top) { for (const e of foes) { const dx = e.x - P.x, dy = e.y - P.y; if (!e.dead && Math.hypot(dx, dy) < a.reach + 12 && dx*fx + dy*fy > -6) hitFoe(e, a.dmg); } }
      else for (const e of foes) { const D = W.FOES[e.k], dx = (e.x - P.x)*P.dir; if (!e.dead && ((dx > -8 && dx < a.reach + D.w/2 && (Math.abs((e.y - D.h/2) - (P.y - 12)) < 26 || allLanes(e))) || (aim && aim.e === e) || (aim && aim.hand && Math.hypot(e.x - P.x, (e.y - D.h/2) - (P.y - 14)) < a.reach + D.w/2 + 6 && (e.x - P.x)*aim.x + ((e.y - D.h/2) - (P.y - 14))*aim.y > 0))) hitFoe(e, a.dmg); } }
    if (c == 'flask') { if (S.flask > 0 && S.hp < sh().maxHp(S)) { S.flask--; S.hp = Math.min(sh().maxHp(S), S.hp + 3); fl(P.x, P.y - 34, '+3 hearts', '#c8553a'); snd(500, .1); } else sh().say(S.flask > 0 ? 'Your hearts are full.' : 'The flask is empty. A fire fills it.', 2); }
    if (c == 'use' && near) { if (near.t == 'fire') rest(near.o); else if (near.t == 'who') W.story.talk(near.o.id); else if (near.t == 'gate') travel(near.o); } };
  const travel = gt => { if ((A.run || A.cartsOn) && gt.id == 'east' && clean && fromWest) { clean = false; W.tiers && W.tiers.onYard(S); sh().save(); sh().say('Across the Yard untouched. That counts.', 3); }
    if (!gt.to) { sh().say('The way to the ' + gt.label + ' is still buried. More of the Wilds is on its way.', 4); P.x -= 20; return; } go(gt.to[0], {k:'gate', id:gt.to[1]}); sh().save(); };
  // ---- one step of time ----
  // AUTO ATTACK + AUTO TARGET (25o, Jonah): the nearest enemy you can reach is marked, and you hit it by yourself as fast as your trade allows. T (or the Auto button) switches it.
  const sight = (e, dyc) => { const x0 = P.x, y0 = P.y - 15, x1 = e.x, y1 = y0 + dyc; for (let i = 1; i < 8; i++) { const x = x0 + (x1 - x0)*i/8, y = y0 + (y1 - y0)*i/8; for (const b of A.solids || []) if (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) return false; } return true; };
  let tgt = null; const auto = () => { tgt = null; if (!(S.opt && S.opt.auto)) return; const a = ATK(), R = a.kind == 'shot' ? a.range : a.reach + 8; let bd = 1e9; for (const e of foes) { if (e.dead) continue; const D = W.FOES[e.k], dx = e.x - P.x, top = A.view == 'top', dyc = (e.y + (e.bob || 0) - D.h/2) - (P.y - 14), any = A.view == 'side', d = top ? Math.hypot(dx, e.y - P.y) : any ? Math.hypot(dx, dyc) : Math.abs(dx), ok = top ? d < R : any ? d < R + D.w/2 && sight(e, dyc) : d < R + D.w/2 && (Math.abs(dyc) < 24 || allLanes(e));   /* side view: any direction, as long as no platform is in the way */ if (ok && d < bd) { bd = d; tgt = e; } }
    if (tgt && P.cd <= 0) { if (A.view == 'top') { const dx = tgt.x - P.x, dy = tgt.y - P.y, l = Math.hypot(dx, dy) || 1; P.fx = dx/l; P.fy = dy/l; } P.dir = tgt.x >= P.x ? 1 : -1; if (A.view != 'top') { const dx = tgt.x - P.x, dy = (tgt.y + (tgt.bob || 0) - W.FOES[tgt.k].h/2) - (P.y - 15), l = Math.hypot(dx, dy) || 1; P.aim = {x:dx/l, y:dy/l, e:tgt}; } press('hit'); } };
  const tick = dt => { T += dt; if (A.view == 'grid') { banner -= dt; flash -= dt; W.grid.tick(dt); return; } const k = sh().keys; let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0); if (P.hold) { P.holdT -= dt; if (!mx && P.holdT <= 0) P.hold = false; mx = 0; }   /* FALL-HOLD (26n, Jonah: "you can fall off multiple times if you don't instantly let go of the key"): after a fall you stand still until you let go of left/right */
    if (mx) P.dir = mx; P.walk = !!mx; P.inv -= dt; P.cd -= dt; P.atk -= dt; P.drop -= dt; banner -= dt; flash -= dt;
    const kb = Math.abs(P.vx) > 20 && P.inv > .7;   // being knocked back
    if (A.view == 'flat') { P.x += (kb ? P.vx : mx*speed())*dt; P.vx *= .86; P.x = Math.max(6, Math.min(A.w - 6, P.x)); P.y += (laneY(P.lane) - P.y)*Math.min(1, dt*14); if (P.hop > 0) P.hop -= dt;
      if (A.run || A.cartsOn) { if (P.x < 400) fromWest = true; if (!runOn && P.x > 300) { runOn = true; sh().say(A.run ? 'The yard is moving. Keep up. Hop the low carts (Space), dodge the tall ones.' : 'Carts. Hop the low ones (Space), change lane for the tall ones.', 5); } if (runOn && A.run) { runX = Math.min(A.w - 480, runX + A.run*dt); P.x = Math.max(runX + 14, Math.min(runX + 472, P.x)); }
        const base = A.run ? runX : cam.x; for (const c of carts) { if (c.x > base + 620 || c.x < base - 60) continue; c.x -= c.sp*dt; if (Math.abs(c.x - P.x) < 15 && c.lane == P.lane && Math.abs(P.y - laneY(c.lane)) < 9 && !(c.low && P.hop > 0)) hurt(1, c.x); } } }
    else if (A.view == 'top') { const my = (k.down ? 1 : 0) - (k.up ? 1 : 0), l = Math.hypot(mx, my) || 1; if (mx || my) { P.fx = mx/l; P.fy = my/l; P.walk = true; } const ox = P.x, oy = P.y; P.x += (kb ? P.vx : mx/l*speed())*dt; if (hitsRock(P.x, P.y)) P.x = ox; P.y += (kb ? P.vy : my/l*speed())*dt; if (hitsRock(P.x, P.y)) P.y = oy; P.vx *= .86; P.vy *= .86; P.x = Math.max(8, Math.min(A.w - 6, P.x)); P.y = Math.max(30, Math.min(A.h - 6, P.y)); if (P.hop > 0) P.hop -= dt; }
    else side(dt, mx, kb);
    P.acd -= dt; for (const p of A.people || []) if (p.tx != null) { const dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy); if (l < 3) p.tx = null; else { p.x += dx/l*110*dt; p.y += dy/l*110*dt; } }
    // what is close enough to use
    near = null; let best = 30; const see = (t, o, ox, oy) => { const d = A.view == 'top' ? Math.hypot(ox - P.x, oy - P.y) : Math.abs(ox - P.x) + (A.view == 'side' ? Math.abs(oy - P.y)*.6 : 0); if (d < best) { best = d; near = {t, o, x:ox, y:oy}; } };
    for (const f of A.fires || []) see('fire', f, f.x, f.y == null ? laneY(f.lane) : f.y); for (const p of A.people || []) if (p.tx == null) see('who', p, p.x, p.y == null ? laneY(p.lane) : p.y);   /* someone who is walking off cannot be talked to */ for (const q of A.gates || []) see('gate', q, q.x, q.y == null ? laneY(q.lane) : q.y);
    for (const q of A.gates || []) if (!q.door && !q.press && ((q.x > A.w/2 && P.x > q.x + 6) || (q.x < A.w/2 && P.x < q.x - 12))) { travel(q); return; }
    if (A.boss && W.boss) W.boss.tick(dt); if (!P) return; auto(); foeTick(dt);
    for (const s of shots) { const st = s.vx*dt, sy = (s.vy || 0)*dt; s.x += st; s.y += sy; s.left -= Math.hypot(st, sy); if (A.view == 'top' && hitsRock(s.x, s.y + 15)) s.left = 0; for (const e of foes) { const D = W.FOES[e.k]; if (!e.dead && !s.hit[e.i] && Math.abs(e.x - s.x) < D.w/2 + 4 && ((s.y > e.y - D.h - 6 && s.y < e.y + 4) || allLanes(e))) { s.hit[e.i] = 1; hitFoe(e, s.d); if (s.pierce) s.pierce--; else s.left = 0; } } if (A.view == 'side') for (const b of A.solids) if (s.x > b[0] && s.x < b[0] + b[2] && s.y > b[1] && s.y < b[1] + b[3]) s.left = 0; }
    shots = shots.filter(s => s.left > 0); foes = foes.filter(e => !e.dead);
    for (const p of parts) { p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 300*dt; p.t -= dt; } parts = parts.filter(p => p.t > 0); for (const f of floats) { f.y -= 22*dt; f.s -= dt; } floats = floats.filter(f => f.s > 0);
    cam.x += (P.x - 240 + P.dir*30 - cam.x)*Math.min(1, dt*6); cam.y += (P.y - 170 - cam.y)*Math.min(1, dt*6); if (A.run && runOn) cam.x = runX; clampCam(); };
  const side = (dt, mx, kb) => { // movers first, so whoever stands on one rides it
    for (const m of movers) { const o = (1 - Math.cos(T*TAU/m.per))/2*m.d, nx = m.x + m.ax*o, ny = m.y + m.ay*o; m.dx = nx - m.cx; m.dy = ny - m.cy; m.cx = nx; m.cy = ny; }
    if (P.on && P.on.mv) { P.x += P.on.mv.dx; P.y += P.on.mv.dy; }
    if (!kb) P.vx = mx*speed(); else P.vx *= .9;
    P.coy -= dt; P.buf -= dt; if (P.buf > 0 && P.coy > 0) { P.vy = -JUMP; P.buf = 0; P.coy = 0; P.on = null; puff(P.x, P.y, '#b9a88e', 4); const Ar = window.Arcade; try { Ar && Ar.tone && Ar.tone(420, .04); } catch (e) {} }
    if (P.vy < -160 && !sh().keys.jump) P.vy = -160;   // let go early: a shorter jump
    P.vy = Math.min(620, P.vy + GRAV*dt);
    // sideways, against solid blocks
    P.x += P.vx*dt; for (const b of A.solids) if (P.x + PW > b[0] && P.x - PW < b[0] + b[2] && P.y > b[1] + 1 && P.y - PH < b[1] + b[3]) { if (P.vx > 0 || (P.vx == 0 && P.x < b[0] + b[2]/2)) P.x = b[0] - PW; else P.x = b[0] + b[2] + PW; }
    P.x = Math.max(8, Math.min(A.w - 4, P.x));
    // up and down
    const y0 = P.y; P.y += P.vy*dt; let on = null;
    for (const b of A.solids) if (P.x + PW > b[0] && P.x - PW < b[0] + b[2]) { if (P.vy >= 0 && y0 <= b[1] + 1 && P.y >= b[1]) { P.y = b[1]; on = {solid:1, b}; } else if (P.vy < 0 && y0 - PH >= b[1] + b[3] - 1 && P.y - PH < b[1] + b[3]) { P.y = b[1] + b[3] + PH; P.vy = 0; } }
    if (!on && P.vy >= 0 && P.drop <= 0) { for (const p of A.planks || []) if (P.x + PW > p[0] && P.x - PW < p[0] + p[2] && y0 <= p[1] + 1 && P.y >= p[1]) { P.y = p[1]; on = {plank:1}; }
      for (const m of movers) if (P.x + PW > m.cx && P.x - PW < m.cx + m.w && y0 <= m.cy + 3 - Math.min(0, m.dy) && P.y >= m.cy - 1) { P.y = m.cy; on = {mv:m}; } }
    if (on) { P.vy = 0; P.coy = COY; if (on.solid && !P.hold) { const b = on.b || on; let sx = P.x; if (b && b[0] != null && b[2] > 40) sx = Math.max(b[0] + 16, Math.min(b[0] + b[2] - 16, P.x)); P.safe = {x:sx, y:P.y}; } }   /* the safe spot is kept a step in from the edge */ P.on = on;
    if (P.y > A.h + 50) { S.hp -= 1; if (S.hp <= 0) return die(); P.x = P.safe.x; P.y = P.safe.y; P.vx = P.vy = 0; P.inv = 1.2; P.hold = true; P.holdT = .35; sh().say('You fell. One heart gone.', 2); } };
  const foeTick = dt => { if (dogRun) { const q = dogRun, dx = q.e.x - q.x, dy = q.e.y - q.y, l = Math.hypot(dx, dy) || 1; q.t += dt; q.dir = dx > 0 ? 1 : -1; if (q.e.dead || q.t > 3) dogRun = null; else if (l < 14) { hitFoe(q.e, 6); puff(q.e.x, q.e.y - 10, '#8a6a4a', 8); dogRun = null; } else { q.x += dx/l*420*dt; q.y += dy/l*420*dt; } }
    for (const e of foes) { const D = W.FOES[e.k], dx = P.x - e.x, dy = P.y - e.y, ad = Math.abs(dx); e.hurt -= dt; e.tm -= dt; if (e.boss || e.bell) continue;
      if (A.view == 'top') { const dist = Math.hypot(dx, dy) || 1, ox = e.x, oy = e.y, go2 = (ux, uy, sp) => { e.x += ux*sp*dt; if (!D.fly && hitsRock(e.x, e.y)) e.x = ox; e.y += uy*sp*dt; if (!D.fly && hitsRock(e.x, e.y)) e.y = oy; e.x = Math.max(20, Math.min(A.w - 20, e.x)); e.y = Math.max(40, Math.min(A.h - 10, e.y)); };
        if (D.charge) { if (e.mode == 'idle') { if (dist < 150) { e.mode = 'tele'; e.tm = D.tele; e.ux = dx/dist; e.uy = dy/dist; e.dir = dx > 0 ? 1 : -1; } } else if (e.mode == 'tele') { if (e.tm <= 0) { e.mode = 'run'; e.tm = 1.1; } } else if (e.mode == 'run') { go2(e.ux, e.uy, D.sp); if (e.tm <= 0) { e.mode = 'rest'; e.tm = 1; } } else if (e.tm <= 0) e.mode = 'idle'; }
        else if (e.flee > 0) { e.flee -= dt; go2(-dx/dist, -dy/dist, D.sp*1.5); e.dir = dx > 0 ? -1 : 1; }
        else if (dist < (D.fly ? 170 : 140)) { go2(dx/dist, dy/dist, D.sp); e.dir = dx > 0 ? 1 : -1; } else { const hx = e.hx - e.x, hy = e.hy - e.y, hl = Math.hypot(hx, hy); if (hl > 6) go2(hx/hl, hy/hl, D.sp*.6); }
        if (D.fly) e.bob = Math.sin(T*3 + e.ph)*4; if (!e.dead && P.hop <= 0 && Math.abs(dx) < D.w/2 + PW - 2 && Math.abs(dy) < 11) touch(e, D, e.y); continue; }
      if (D.fly) { const chase = ad < 150 && Math.abs(dy) < 120; const tx = chase ? P.x : e.hx, ty = chase ? P.y - 16 : e.hy, l = Math.hypot(tx - e.x, ty - e.y) || 1; if (l > 3) { e.x += (tx - e.x)/l*D.sp*dt; e.y += (ty - e.y)/l*D.sp*dt; } e.dir = dx > 0 ? 1 : -1; e.bob = Math.sin(T*3 + e.ph)*5; }
      else if (D.charge) { if (e.mode == 'idle') { e.x += e.dir*30*dt; if (e.x < e.lo) e.dir = 1; if (e.x > e.hi) e.dir = -1; if (ad < 140 && Math.abs(dy) < 30) { e.mode = 'tele'; e.tm = D.tele; e.dir = dx > 0 ? 1 : -1; } }
        else if (e.mode == 'tele') { if (e.tm <= 0) { e.mode = 'run'; e.tm = 1.1; } }
        else if (e.mode == 'run') { e.x += e.dir*D.sp*dt; if (e.x < e.lo) { e.x = e.lo; e.tm = 0; } if (e.x > e.hi) { e.x = e.hi; e.tm = 0; } if (e.tm <= 0) { e.mode = 'rest'; e.tm = 1; } }
        else if (e.tm <= 0) e.mode = 'idle'; }
      else { if (e.flee > 0) { e.flee -= dt; e.dir = dx > 0 ? -1 : 1; } else if (ad < 120 && Math.abs(dy) < 30) e.dir = dx > 0 ? 1 : -1; e.x += e.dir*D.sp*(e.flee > 0 ? 1.5 : 1)*dt; if (e.x < e.lo) { e.x = e.lo; e.dir = 1; } if (e.x > e.hi) { e.x = e.hi; e.dir = -1; } }
      const ey = e.y + (e.bob || 0); if (!e.dead && Math.abs(P.x - e.x) < D.w/2 + PW - 2 && P.y > ey - D.h && P.y - PH < ey) touch(e, D); } };
  // ---- drawing ----
  const world = (g, t, paused) => { const art = W.art, cx = Math.round(cam.x), cy = Math.round(cam.y); art.backdrop(g, A, cx, cy, 480, 270, t); g.save(); g.translate(-cx, -cy);
    if (A.view == 'side') { for (const b of A.solids) if (b[0] < cx + 490 && b[0] + b[2] > cx - 10) art.solid(g, b[0], b[1], b[2], b[3]); for (const p of A.planks || []) art.plank(g, p[0], p[1], p[2]); for (const m of movers) art.plank(g, m.cx, m.cy, m.w, true); }
    const rocks = A.view == 'top' ? (A.solids || []).map(b => ({y:b[1] + b[3], f:() => art.rock(g, b[0], b[1], b[2], b[3])})) : [];
    const at = (o, f) => { g.save(); g.translate(o.x, o.y == null ? laneY(o.lane) : o.y); f(); g.restore(); };
    if (A.boss && W.boss) W.boss.draw(g, t);
    for (const q of A.gates || []) at(q, () => q.door ? art.door(g, q.label) : art.gate(g, q.label)); for (const f of A.fires || []) at(f, () => art.fire(g, t, true));
    const list = (A.people || []).map(p => ({y:p.y == null ? laneY(p.lane) : p.y, f:() => at(p, () => { if (p.x > P.x) g.scale(-1, 1); if (p.look == 'dog') art.dog(g, t); else if (p.look == 'cat') art.cat(g, t); else if (p.look == 'altar') { g.scale(p.x > P.x ? -1 : 1, 1); art.altar(g, t, !!(S.boss && S.boss.beat)); } else art.person(g, p.look, t, false, 0); })}));
    for (const c of carts) if (c.x > cx - 40 && c.x < cx + 520) list.push({y:laneY(c.lane) - .5, f:() => { g.save(); g.translate(c.x, laneY(c.lane)); art.cart(g, t, c.low); g.restore(); }});
    for (const r of rocks) list.push(r); if (dogRun) list.push({y:dogRun.y, f:() => { g.save(); g.translate(dogRun.x, dogRun.y); g.scale(dogRun.dir || 1, 1); art.dog(g, t*3); g.restore(); }});
    for (const e of foes) list.push({y:e.y, f:() => { g.save(); g.translate(e.x, e.y + (e.bob || 0)); g.scale(e.dir, 1); if (e.hurt > 0) g.globalAlpha = .5; art.FOE[e.k](g, t, e); g.restore(); }});
    list.push({y:P.y + .5, f:() => { g.save(); const hop = A.view != 'side' && P.hop > 0 ? Math.sin(Math.PI*(1 - P.hop/.4))*18 : 0; if (hop) { g.fillStyle = 'rgba(29,26,24,.25)'; g.fillRect(P.x - 7, P.y - 1, 14, 2); } g.translate(P.x, P.y - hop); g.scale(P.dir, 1); if (P.inv > 0 && Math.floor(t*16) % 2) g.globalAlpha = .45; art.lamp(g, t); art.person(g, S.cls, t, P.walk && (A.view != 'side' || !!P.on), P.atk > 0 ? P.atk/.16 : 0); g.restore(); }});
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    for (const s of shots) { art.pen(g); if (s.mage) { g.fillStyle = art.LAMP; g.beginPath(); g.arc(s.x, s.y, 3.2, 0, TAU); g.fill(); g.stroke(); } else { const sl = Math.hypot(s.vx, s.vy || 0) || 1, ux = s.vx/sl, uy = (s.vy || 0)/sl; g.beginPath(); g.moveTo(s.x - 7*ux, s.y - 7*uy); g.lineTo(s.x + 3*ux, s.y + 3*uy); g.stroke(); } }
    for (const p of parts) { g.globalAlpha = Math.min(1, p.t*2); g.fillStyle = p.c; g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } g.globalAlpha = 1;
    if (tgt && !tgt.dead && !paused) { const D = W.FOES[tgt.k], x0 = tgt.x - D.w/2 - 3, y0 = tgt.y + (tgt.bob || 0) - D.h - 12, w2 = D.w + 6, h2 = D.h + 15; g.strokeStyle = art.LAMP; g.lineWidth = 1.5; g.beginPath(); for (const [ax, ay, sx, sy] of [[x0, y0, 1, 1], [x0 + w2, y0, -1, 1], [x0, y0 + h2, 1, -1], [x0 + w2, y0 + h2, -1, -1]]) { g.moveTo(ax + sx*5, ay); g.lineTo(ax, ay); g.lineTo(ax, ay + sy*5); } g.stroke(); }
    g.textAlign = 'center'; g.font = '700 9px ' + sh().FONT; for (const f of floats) { g.globalAlpha = Math.min(1, f.s*2); g.fillStyle = '#1d1a18'; g.fillText(f.t, f.x + .7, f.y + .7); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); } g.globalAlpha = 1;
    if (near && !paused) { const txt = near.t == 'fire' ? 'E: rest' : near.t == 'gate' ? 'E: ' + near.o.label : 'E: talk'; g.font = '700 8px ' + sh().FONT; const w = g.measureText(txt).width + 8, yy = near.y - (near.t == 'gate' ? 48 : 44); g.fillStyle = 'rgba(29,26,24,.85)'; g.fillRect(near.x - w/2, yy - 9, w, 12); g.fillStyle = '#f2c84b'; g.fillText(txt, near.x, yy); }
    g.restore();
    if (!sh().lowFx() && !A.inside) art.light(g, P.x - cx, P.y - cy - 14, 480, 270, 250);
    if (flash > 0) { g.fillStyle = 'rgba(242,200,75,' + Math.min(.35, flash) + ')'; g.fillRect(0, 0, 480, 270); }
    };
  const draw = (g, t, paused) => { const art = W.art; if (A.view == 'grid') W.grid.draw(g, t, paused); else world(g, t, paused);
    if (A.boss && W.boss) W.boss.hud(g);
    if (flash > 0 && A.view == 'grid') { g.fillStyle = 'rgba(200,85,58,' + Math.min(.3, flash) + ')'; g.fillRect(0, 0, 480, 270); }
    // the top bar
    const mh = sh().maxHp(S); for (let i = 0; i < mh; i++) art.heart(g, 8 + (i % 10)*12, 7 + Math.floor(i/10)*11, i < S.hp ? 1 : 0);
    g.textAlign = 'left'; g.font = '700 9px ' + sh().FONT; const hy = mh > 10 ? 38 : 27; g.fillStyle = '#1d1a18'; g.fillText('Flask ' + S.flask + '   Cinders ' + S.cin + '   Level ' + S.lvl + (S.pts ? '   C: ' + S.pts + ' points' : ''), 8.7, hy + .7); g.fillStyle = '#efe6d6'; g.fillText('Flask ' + S.flask + '   Cinders ' + S.cin + '   Level ' + S.lvl + (S.pts ? '   C: ' + S.pts + ' points' : ''), 8, hy);
    g.fillStyle = 'rgba(29,26,24,.5)'; g.fillRect(8, hy + 4, 90, 3); g.fillStyle = '#f2c84b'; g.fillRect(8, hy + 4, 90*Math.min(1, S.xp/sh().need(S.lvl)), 3);
    if (W.tiers) W.tiers.meter(g, S, 8, hy + 30);   /* 25r: the glow meter */
    if (!(S.abil && S.abil.dog)) { const tx = S.opt && S.opt.auto ? 'T: auto attack ON' : 'T: auto attack off'; g.textAlign = 'left'; g.font = '700 8px ' + sh().FONT; g.fillStyle = '#1d1a18'; g.fillText(tx, 8.6, hy + 18.6); g.fillStyle = S.opt && S.opt.auto ? '#f2c84b' : '#b9a88e'; g.fillText(tx, 8, hy + 18); }
    if (S.abil && S.abil.dog) { const tx = (S.opt && S.opt.auto ? 'T: auto attack ON   ' : 'T: auto attack off   ') + (P.acd > 0 ? 'R: whistle (' + Math.ceil(P.acd) + ' s)' : 'R: whistle for the dog'); g.textAlign = 'left'; g.font = '700 8px ' + sh().FONT; g.fillStyle = '#1d1a18'; g.fillText(tx, 8.6, hy + 18.6); g.fillStyle = P.acd > 0 ? '#b9a88e' : '#f2c84b'; g.fillText(tx, 8, hy + 18); }
    if (banner > 0) { g.globalAlpha = Math.min(1, banner); g.textAlign = 'center'; g.font = '800 16px ' + sh().FONT; g.fillStyle = '#1d1a18'; g.fillText(A.n, 241, 81); g.fillStyle = '#efe6d6'; g.fillText(A.n, 240, 80); g.globalAlpha = 1; } };
  W.play = {reboss:() => { S.boss = Object.assign({}, S.boss, {again:1}); go('beacon', {k:'fire', id:'beacon1'}); sh().save(); },   /* 25x: the altar calls Aurel back */ pos:() => A.view == 'grid' ? {x:W.grid.state().x*30 + 15, y:W.grid.state().y*30 + 15} : {x:P.x, y:P.y}, warp:(a, fid) => { go(a, {k:'fire', id:fid}); sh().save(); sh().say('You walk out of the dark beside the fire.', 3); },   /* 25t: the map (M) */ moveWho, enter, tick, draw, press, area:() => A, fx:() => { flash = .6; if (P) puff(P.x, P.y - 14, '#f2c84b', 16); }, dbg:() => ({get P() { return P; }, get A() { return A; }, get id() { return id; }, get foes() { return foes; }, get shots() { return shots; }, get near() { return near; }, get dogRun() { return dogRun; }, get tgt() { return tgt; }, get carts() { return carts; }, get runX() { return runX; }, setRun:v => { runX = v; runOn = true; }, get fromWest() { return fromWest; }, rest, whistle, movers, cam, go, hurt, hitFoe, gain, die})};
})();
