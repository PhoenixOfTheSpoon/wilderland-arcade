// Wilderland Arcade · BOUNCE UP: SKYWARD (bounce-rpg.js). Loaded only when Skyward is picked (bounce-mode.js). Plan: specs/bounce-skyward.md.
// G1b: the ENGINE. Three save slots, a big sky made of chunks, Classic's exact jump feel, a camera that follows up and down, bird nests as checkpoints.
// G2f: public release: a first-time hint screen, and a ceiling at the top of Puffton until the zones above are built.
// G2e: the Big Crow's arena and fight (bounce-rpg-boss.js), Double Jump.
// G2d2: the twelve abilities on J K L and three round buttons (bounce-rpg-abil.js).
// G2d: energy, skill trees and the Skills page (bounce-rpg-skills.js). Abilities come next.
// G2c: Puffton's street, people to talk to (bounce-rpg-story.js), the inn, the four classes.
// G2b2: each zone asks for its own music (music-bounce.js).
// G2b: zones by height (bounce-rpg-zones.js), the Meadows look, bouncy mushrooms.
// G2a: enemies, stomping, hearts lost, the dodge (bounce-rpg-combat.js).
// G1c: levels, stats, hearts, coins, the HUD and the Character page (rules live in bounce-rpg-core.js).
// TICKETS: Skyward must NEVER call api.over: the arcade's finish() writes the Classic best score and the Classic leaderboard. Skyward only banks a capped score in the slot (S.bank) until the arcade page gets its own safe payout call.
// Rules held in every Skyward file: never call the Classic best-score stat, never write a Classic save, never touch gdata outside gdata.bounce.sky, no emojis.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const COMBAT = A.bounceCombat, ZONES = A.bounceZones, STORY = A.bounceStory, SKILLS = A.bounceSkills, ABIL = A.bounceAbil, BOSS = A.bounceBoss;
const CORE = A.bounceCore; if (!CORE || !COMBAT || !ZONES || !STORY || !SKILLS || !ABIL || !BOSS) { console.error('[skyward] bounce-rpg-core.js is missing'); return; }
const TAU = Math.PI*2, INK = '#121313', NAME = 'Sprig';   /* the hero's name: one constant (MORNING-REPORT question 107) */
const VW = 480, VH = 560, CW = 480, CH = 560, SCREENS = 24, WW = CW*SCREENS, TOPC = 160;   /* world: 24 screens wide, 160 chunks (about 9,000 m) tall */
const GRAV = 1300, JUMP = -580, SPRING = -980, ACC_K = 2200, ACC_D = 2600, VMAX = 420, VFALL = 1100, LONGFALL = 2400;   /* the first seven are Classic's own numbers */
const START = {x:WW/2, y:-40}, BUILT_TOP = -56000;   /* 26u (Jonah: 'expand up to at least 5,000 meters'): 5,600 m, the top of the Kite Kingdom. bounce-rpg-high.js gives zones 4 to 6 their enemies. */  //   /* 2,500 m: the top of Windy Heights (24z; it was 1,500 m, the top of Puffton). Above it the sky is not built yet */
// ---------- seeded world ----------
const rng = s => { s = (s ^ 0x9e3779b9) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; };
const seedOf = (cx, cy) => ((cx*73856093) ^ (cy*19349663) ^ 0x5bd1e995) >>> 0;
// a chunk is 480 x 560; cy 0 is the ground row, cy grows upward. Same (cx, cy) gives the same chunk every time.
const chunkAt = (cx, cy) => { const R = rng(seedOf(cx, cy)), x0 = cx*CW, yTop = -(cy + 1)*CH, P = [], XTRA = [];
  if (cx < 0 || cx >= SCREENS || cy < 0 || cy >= TOPC) return {cx, cy, key:cx + ',' + cy, plats:P, nest:null};
  if (cy == 0) P.push({x:x0, y:0, w:CW, k:'g'});
  for (let i = 0; i < 7; i++) { const y = yTop + 44 + i*74 + Math.floor(R()*16); if (cy == 0 && y > -70) continue;
    const n = 1 + (R() < .7 ? 1 : 0) + (R() < .2 ? 1 : 0);
    for (let j = 0; j < n; j++) { const wd = [64, 84, 110][Math.floor(R()*3)], r = R(), k = r < .1 ? 's' : r < .22 ? 'm' : 'n', x = x0 + 8 + Math.floor(R()*(CW - wd - 16));
      if (P.some(o => o.y == y && x < o.x + o.w + 70 && x + wd > o.x - 70)) continue;   /* no overlapping clouds in a row (moving ones need room) */
      P.push({x, y, w:wd, k, x0:x, ph:R()*TAU, sp:40 + R()*50}); }
    // REACH (26u, Jonah: 'some platforms aren't jumpable'): a row with a single cloud gets a second one about half a screen away, from its OWN seeded choice, so no existing cloud, nest or enemy moves.
    { const row = P.filter(o => o.y == y); if (row.length == 1 && !(cy == 0 && y > -70)) { const o = row[0], R2 = rng((seedOf(cx, cy) ^ ((i + 1)*0x9e3779b1)) >>> 0), wd = [84, 110][Math.floor(R2()*2)]; let x = o.x + (o.x + o.w/2 < x0 + CW/2 ? 1 : -1)*(170 + Math.floor(R2()*60)); x = Math.max(x0 + 8, Math.min(x0 + CW - wd - 8, x)); if (x > o.x + o.w + 60 || x + wd < o.x - 60) XTRA.push({x, y, w:wd, k:'n', x0:x, ph:R2()*TAU, sp:40 + R2()*50, add:1}); } } }
  const TW = ZONES.town(cx, cy); if (TW) { const sy = ZONES.TOWN.y; for (let i = P.length - 1; i >= 0; i--) if (P[i].y > sy - 170 && P[i].y < sy + 40) P.splice(i, 1); P.push({x:x0, y:sy, w:CW, k:'t'}); }   /* Puffton's street: one solid cloud across the chunk, nothing in the way above it */
  if (ZONES.arena(cx, cy)) { const fy = ZONES.ARENA.y; for (let i = P.length - 1; i >= 0; i--) if (P[i].y < fy + 40) P.splice(i, 1); P.push({x:x0, y:fy, w:CW, k:'t'}); for (const [ox, oy] of [[70, -150], [300, -270]]) P.push({x:x0 + ox, y:fy + oy, w:110, k:'n', x0:x0 + ox, ph:0, sp:40}); }   /* the Big Crow's arena: a solid floor and two fixed clouds per screen, nothing else above it */
  const NB = cy == ZONES.ARENA.cy - 1 && cx == ZONES.ARENA.cx0; if (NB) P.push({x:ZONES.ARENA.nest.x - 55, y:ZONES.ARENA.nest.y, w:110, k:'n', x0:ZONES.ARENA.nest.x - 55, ph:0, sp:40});   /* a cloud and a nest just below the arena */
  { const R2 = rng(seedOf(cx, cy) ^ 0xC0115); let ci = 0; for (const q of P) { if (q.k == 'g' || q.k == 't') continue; if (R2() < .2 && ci < 30) q.ci = ci++; } }
  let nest = null; if ((cx == Math.floor(START.x/CW) && cy == 0) || ((cx*7 + cy*13) % 5 == 0 && cy > 0)) { if (cy == 0) nest = {x:START.x - 90, y:0}; else { const q = P.filter(o => o.k == 'n' && o.w >= 84)[0]; if (q) nest = {x:q.x + q.w/2, y:q.y}; } }
  if (A.bounceWindy) nest = A.bounceWindy.nest(cx, cy, P, nest);   /* 24z: a nest right above Puffton */
  if (ZONES.arena(cx, cy)) nest = null;
  if (NB) nest = {x:ZONES.ARENA.nest.x, y:ZONES.ARENA.nest.y};
  if (TW) nest = cx == Math.floor(ZONES.TOWN.inn.x/CW) ? {x:ZONES.TOWN.inn.x, y:ZONES.TOWN.inn.y} : null;
  P.forEach((q, i) => { if (q.k == 'n' && q.w >= 84 && !(nest && nest.y == q.y && Math.abs(nest.x - (q.x + q.w/2)) < 1) && ZONES.mush(cx, cy, i)) q.k = 'u'; });   /* a few become bouncy mushrooms: decided by its own seed, after everything else, so nothing moves */
  if (!TW && !ZONES.arena(cx, cy)) for (const q of XTRA) P.push(q);   /* REACH: added last, so nests, coins, mushrooms and enemies stay exactly where they were */
  return {cx, cy, key:cx + ',' + cy, plats:P, nest}; };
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
const coinSpr = () => spr('coin', 20, 20, g => { g.fillStyle = '#b98a1e'; g.beginPath(); g.arc(10, 11, 7, 0, TAU); g.fill(); g.fillStyle = '#e9b93a'; g.beginPath(); g.arc(10, 10, 7, 0, TAU); g.fill(); g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#fbf6ea'; g.fillRect(8, 6, 2, 6); });
const heartSpr = full => spr('heart' + (full ? 1 : 0), 18, 17, g => { g.lineWidth = 2.5; g.beginPath(); g.moveTo(9, 15); g.bezierCurveTo(-2, 8, 3, 0, 9, 5); g.bezierCurveTo(15, 0, 20, 8, 9, 15); g.closePath(); g.fillStyle = full ? '#d2553f' : '#e8dfcc'; g.fill(); g.stroke(); });
// ---------- the game ----------
const mount = (host, api, nav) => {
  const {c, g, w, h} = A.canvas(host, VW, VH); c.style.touchAction = 'none';
  const load = () => { const d = (api.gdata && api.gdata().sky) || null; const s = d && d.v == 1 && Array.isArray(d.slots) ? d : {v:1, cur:0, slots:[null, null, null]}; while (s.slots.length < 3) s.slots.push(null); return s; };
  let zoneId = null; let SKY = load(), cur = SKY.cur | 0, S = null, st = 'slots', t = 0, keys = {}, dragX = null, p = null, camX = 0, camY = 0, live = new Map(), fall0 = null, msg = null, saveT = 0, ding = 0;
  let CS = COMBAT.state(), AS = ABIL.state(), BS = BOSS.state(), TALK = null;
  const jump2 = () => { if (st == 'play' && S.moves && S.moves.dj && !p.dj && p.vy > -400) { p.dj = 1; p.vy = JUMP*J()*1.05; fall0 = null; A.tone && A.tone(560, .06, 'triangle', .04); } };   /* Double Jump: one extra jump in the air, back after any landing or stomp */
  const abil = k => { if (st == 'play') ABIL.use(AS, CS, ENV(p.y), k); };
  const talkTo = who => { if (!who || st != 'play') return; TALK = STORY.open(who, ENV(p.y)); st = 'talk'; dragX = null; persist(); };
  const talkNext = () => { if (!TALK || TALK.pick) return; TALK = STORY.advance(TALK); if (!TALK) st = 'play'; };
  const talkPick = k => { if (!TALK || !TALK.pick) return; TALK = STORY.choose(TALK, k); if (!TALK) st = 'play'; };
  const rest = () => { S.hp = maxHp(); CS.dead.clear(); for (const ck of live.values()) ck.en = null; S.nest = {x:ZONES.TOWN.inn.x, y:ZONES.TOWN.inn.y}; MAPM && MAPM.add(S, S.nest); persist(true); A.sfx && A.sfx('win'); };
  const chutes = () => Math.min(5, Math.max(0, A.U ? A.U('life') : 0)),   /* 26p: at most 5 Parachutes count in Skyward. With 19 bought, hearts were squeezed down to 1 (20 minus chutes), so HEART points did nothing (Jonah: 'the hearts ... don't work'). */
    maxHp = () => CORE.maxHearts(S, chutes());
  const persist = flush => { if (S) { S.pos = {x:Math.round(p.x), y:Math.round(p.y)}; S.t = (S.t || 0); SKY.slots[cur] = S; } SKY.cur = cur; try { api.setGdata && api.setGdata({sky:SKY}); if (flush && api.flush) api.flush(); } catch(e) { console.error('[skyward] save failed', e); } };
  const say = (tx, sec) => { msg = {tx, t:sec || 2}; };
  const J = () => (1 + .05*(A.U ? A.U('spring') : 0))*(S ? CORE.jumpMul(S) : 1);
  const tune = m => { try { if (window.WLMusic && m) window.WLMusic.mood(m); } catch(e) {} };   /* each zone has its own written track (music-bounce.js); the arcade takes the music back when the game closes */
  const ENV = oy => ({p, S, oy, live, t, J, gain, say, toNest, maxHp, persist, rest, abil:AS, boss:BS, tune, spring:SPRING, fall:() => { fall0 = null; p.dj = 0; }});
  const dodge = () => { if (st == 'play') COMBAT.tryDodge(CS, ENV(p.y)); };
  const gain = (n, why) => { const up = CORE.addXp(S, n); if (up > 0) { ding = 1.2; S.hp = maxHp(); p.vy = SPRING*J()*1.1; fall0 = null; if (A.tone) { A.tone(660, .12, 'triangle', .06); setTimeout(() => A.tone && A.tone(990, .22, 'triangle', .06), 110); } persist(); } return up; };
  const enter = i => { cur = i; S = CORE.migrate(SKY.slots[i] || {v:1, name:NAME, t:0, nest:{x:START.x - 90, y:0}, pos:null, nests:0}); S.sess = S.sess || 0; if (!S.hint && (S.t || 0) > 5) S.hint = 1;   /* a save that was already played never gets the first-time hint */
    S.opt = S.opt || {dmg:1}; S.seen = S.seen || {}; S.sk = S.sk || {}; S.en = CORE.energy(S); zoneId = null; S.hp = Math.min(S.hp, maxHp()); if (S.hp < 1) S.hp = maxHp(); CS = COMBAT.state(); AS = ABIL.state(); BS = BOSS.state(); S.boss = S.boss || {}; S.moves = S.moves || {}; MAPM && MAPM.seed(S, ZONES.TOWN.inn); const at = S.pos || {x:START.x, y:START.y}; p = {x:at.x, y:at.y, vx:0, vy:JUMP*J(), face:1}; camX = Math.max(0, Math.min(WW - w, p.x - w/2)); camY = p.y - h*.55; fall0 = null; live.clear(); st = 'play'; if (!S.hint) st = 'hint'; persist(); };
  const hintGo = () => { if (st != 'hint') return; S.hint = 1; st = 'play'; persist(); };
  const HINT = ['Steer: arrows, A D, or drag', 'Space or the round arrow: dodge', 'Land on enemies to stomp them', 'E or a tap: talk to people', 'Nests save and heal', 'P or the pause button: your character', 'Now climb.'], hintBox = {x:w/2 - 90, y:h - 110, w:180, h:50};
  const toNest = why => { p.x = S.nest.x; p.y = S.nest.y - 30; p.vx = 0; p.vy = JUMP*J(); fall0 = null; camX = Math.max(0, Math.min(WW - w, p.x - w/2)); camY = p.y - h*.55; say(why || 'Back at the nest', 2.2); A.sfx && A.sfx('blip'); };
  const sync = () => { const cx = Math.floor((camX + w/2)/CW), cy = Math.floor(-(camY + h/2)/CH), want = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (cx + a) + ',' + (cy + b); want.add(k); if (!live.has(k)) live.set(k, chunkAt(cx + a, cy + b)); } for (const k of [...live.keys()]) if (!want.has(k)) live.delete(k); };
  const step = dt => { t += dt; if (msg && (msg.t -= dt) <= 0) msg = null; if (st != 'play') return; S.t += dt;
    const ax = (keys.ArrowLeft || keys.a ? -1 : 0) + (keys.ArrowRight || keys.d ? 1 : 0);
    const AM = CORE.airMul(S); if (ding > 0) ding -= dt; S.en = Math.min(CORE.energy(S), (S.en >= 0 ? S.en : 0) + CORE.regen(S)*dt);
    if (dragX != null) p.vx += Math.max(-1, Math.min(1, (dragX + camX - p.x)/60))*ACC_D*AM*dt; else p.vx += ax*ACC_K*AM*dt;
    p.vx *= Math.pow(.02, dt); { const VM = CS.dodge > 0 ? 640 : VMAX; p.vx = Math.max(-VM, Math.min(VM, p.vx)); } if (Math.abs(p.vx) > 4 && CS.dodge <= 0) p.face = Math.sign(p.vx);
    p.x += p.vx*dt; if (p.x < 16) { p.x = 16; p.vx = 0; } if (p.x > WW - 16) { p.x = WW - 16; p.vx = 0; }
    p.vy = Math.min(AS.fx.slam > 0 ? 1400 : AS.fx.feather > 0 ? 160 : VFALL, p.vy + GRAV*dt); if (AS.fx.lift > 0) { p.vy = -520; fall0 = null; } { const wz = A.bounceWindy && AS.fx.slam <= 0 ? A.bounceWindy.apply(p, dt) : null; if (wz == 'up') fall0 = null; }   /* 24z: gusts (bounce-rpg-windy.js) */ const oy = p.y; p.y += p.vy*dt;
    if (p.y < BUILT_TOP + 2) { p.y = BUILT_TOP + 2; if (p.vy < 0) p.vy = 0; if (!msg || msg.tx != 'The sky above here is still being built') say('The sky above here is still being built', 2.5); }
    if (p.vy > 0 && fall0 == null) fall0 = oy; if (p.vy <= 0) fall0 = null;
    sync(); COMBAT.update(CS, ENV(oy), dt); ABIL.update(AS, CS, ENV(oy), dt); BOSS.update(BS, CS, ENV(oy), dt);
    for (const q of AS.traps) if (p.vy > 0 && oy + 16 <= q.y && p.y + 16 >= q.y && p.x > q.x - 8 && p.x < q.x + q.w + 8) { p.y = q.y - 16; p.vy = SPRING*J(); fall0 = null; p.dj = 0; AS.fx.slam = 0; A.tone && A.tone(700, .06, 'triangle', .04); }
    for (const ck of live.values()) { for (const q of ck.plats) { if (q.sq > 0) q.sq -= dt; if (q.k == 'm') q.x = q.x0 + Math.sin(t*q.sp/40 + q.ph)*Math.min(60, (CW - q.w)/4);
        if (p.vy > 0 && oy + 16 <= q.y && p.y + 16 >= q.y && p.x > q.x - 8 && p.x < q.x + q.w + 8) { p.y = q.y - 16; p.vy = (q.k == 'u' ? ZONES.MUSH : q.k == 's' ? SPRING : JUMP)*J(); if (q.k == 'u') q.sq = .22; fall0 = null; p.dj = 0; CS.combo = 0; AS.fx.slam = 0; A.tone && A.tone(q.k == 's' ? 700 : 420, .06, 'triangle', .04); }
        if (q.ci != null && !((S.got[ck.key] | 0) & (1 << q.ci)) && Math.hypot(p.x - (q.x + q.w/2), p.y - (q.y - 22)) < 22 + 14*(A.U ? A.U('magnet') : 0)) { S.got[ck.key] = (S.got[ck.key] | 0) | (1 << q.ci); S.coins++; A.sfx && A.sfx('coin'); } }
      const n = ck.nest; if (n && Math.abs(p.x - n.x) < 30 && Math.abs(p.y + 16 - n.y) < 26 && (S.nest.x != n.x || S.nest.y != n.y)) { S.nest = {x:n.x, y:n.y}; S.nests = (S.nests | 0) + 1; MAPM && MAPM.add(S, n); S.hp = maxHp(); S.bank = Math.max(S.bank, CORE.sessScore(S)); gain(15); persist(); say('Nest found. Progress saved', 2.2); A.sfx && A.sfx('win'); } }
    { const z = ZONES.zoneAt(p.y); if (z.id != zoneId) { zoneId = z.id; tune(z.mood); say(ZONES.banner(z), 3); if (!S.seen[z.id]) { S.seen[z.id] = 1; gain(15*z.i); persist(); } } }
    { const row = Math.floor(-p.y/CH); if (row > S.top && p.vy < 0) { gain(15*(row - S.top)); S.top = row; } }
    if (p.y > 60) { p.y = -16; p.vy = JUMP*J(); }   /* the ground can never be fallen through */
    if (fall0 != null && p.y - fall0 > LONGFALL) toNest('A long fall. Back at the nest');
    const tx = Math.max(0, Math.min(WW - w, p.x - w/2)), ty = p.y - h*.55 + (p.vy > 300 ? Math.min(150, (p.vy - 300)*.25) : 0);
    camX += (tx - camX)*Math.min(1, dt*8); camY += ((BS.f ? BOSS.FY - h + 70 : ty) - camY)*Math.min(1, dt*(p.vy > 300 ? 10 : 6));   /* in a boss fight the camera holds the whole arena */ if (camY > 60 - h) camY = 60 - h;
    saveT += dt; if (saveT > 20) { saveT = 0; persist(); } };
  // ---- drawing ----
  const BTN = {pause:{x:w - 50, y:10, w:40, h:40}, dodge:{x:12, y:h - 68, w:56, h:56}, up:{x:12, y:h - 132, w:56, h:56}}, JRN = A.bounceJournal, jInfo = () => ({m:Math.max(0, -p.y/10), top:-BUILT_TOP/10, best:(S.top | 0)*CH/10, zone:ZONES.zoneAt(p.y).n, next:(ZONES.Z.find(z => z.y0 == -BUILT_TOP/10) || {}).n}), MAPM = A.bounceMap, mapInfo = () => ({p, topY:BUILT_TOP, Z:ZONES.Z, WW, arena:ZONES.ARENA, town:ZONES.TOWN, beat:!!(S.boss && S.boss.crow)}), mapUI = () => ({INK, font:A.font, rr, button, sel:mapSel}), travel = i => { const n = S.nl && S.nl[i]; if (!n) return false; if (BS && BS.f) { say('Not during a boss fight', 2); st = 'play'; return false; } S.nest = {x:n.x, y:n.y}; st = 'play'; toNest('Travelled to the nest at ' + Math.round(-n.y/10).toLocaleString('en-US') + ' m'); live.clear(); sync(); persist(true); return true; },   /* 25h: Sky Map, waystones, arrow (bounce-rpg-map.js) */ MENU = [['Keep bouncing', () => { st = 'play'; }], ['Journal', () => { st = 'journal'; }], ['Map', () => { st = 'map'; mapSel = -1; }], ['Character', () => { st = 'char'; }], ['Skills', () => { st = 'skills'; skSel = null; skFrom = 'pause'; }],   /* 24y: Journal + Skills rows (bounce-rpg-journal.js) */ [() => 'Damage numbers: ' + (S.opt.dmg ? 'on' : 'off'), () => { S.opt.dmg = S.opt.dmg ? 0 : 1; persist(); }], ['Change save slot', () => { persist(true); S = null; st = 'slots'; SKY = load(); tune('action'); }], ['Play Classic', () => { persist(true); tune('action'); nav && nav.classic && nav.classic(); }]];
  const statBox = i => ({x:w - 84, y:150 + i*62, w:52, h:44}), backBox = {x:40, y:h - 70, w:180, h:46}, skBox = {x:260, y:h - 70, w:180, h:46};
  // ---- the Skills page: three branches side by side; tap a skill to read it, tap it again to learn it ----
  let skSel = null, skFrom = 'char'; const skCell = q => ({x:10 + q.branch*156, y:92 + q.row*54, w:148, h:48}), skBack = {x:14, y:h - 50, w:140, h:40}, skRe = {x:w - 214, y:h - 50, w:200, h:40};
  const skTap = q => { if (skSel == q.id) { if (SKILLS.learn(S, q.id)) { S.hp = Math.min(maxHp(), S.hp + (q.e && q.e.hearts ? q.e.hearts : 0)); persist(); A.sfx && A.sfx('win'); } else A.sfx && A.sfx('bad'); } else skSel = q.id; };
  const skRespec = () => { if (SKILLS.respec(S)) { S.hp = Math.min(S.hp, maxHp()); persist(); A.sfx && A.sfx('blip'); } else A.sfx && A.sfx('bad'); };
  const drawSkills = () => { g.fillStyle = '#e8dfcc'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 20px ' + A.font; g.fillText(CORE.cls(S).n + ' skills · ' + S.sp + ' point' + (S.sp == 1 ? '' : 's'), w/2, 34);
    if (!S.cls) { if (MAPM) MAPM.drawClasses(g, S, CORE, w, h, {INK, font:A.font, rr, sel:clsSel}); else g.fillText('Choose a class at the Class Hall in Puffton first.', w/2, 200); button(skBack, 'Back', '#fbf6ea'); return; }   /* 25h: pick a class right here */
    const BR = SKILLS.branches(S.cls); g.font = '800 14px ' + A.font; BR.forEach((n, i) => g.fillText(n, 10 + i*156 + 74, 78));
    for (const q of SKILLS.TREE[S.cls]) { const b = skCell(q), has = SKILLS.knows(S, q.id), can = SKILLS.canLearn(S, q.id); g.fillStyle = has ? '#7ab85a' : can ? '#e9b93a' : '#fbf6ea'; rr(g, b.x, b.y, b.w, b.h, 10); g.fill(); g.lineWidth = skSel == q.id ? 5 : 3; g.strokeStyle = INK; g.stroke(); g.globalAlpha = has || can ? 1 : .55; g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 12.5px ' + A.font; g.fillText(q.n, b.x + 8, b.y + 20); g.font = '600 11px ' + A.font; g.fillText(q.kind == 'active' ? 'Ability · key ' + 'JKL'[q.slot - 1] : has ? 'Learned' : can ? 'Can learn' : 'Locked', b.x + 8, b.y + 37); g.globalAlpha = 1; }
    const sel = skSel && SKILLS.BY[skSel]; g.fillStyle = INK; g.textAlign = 'center'; g.font = '700 12.5px ' + A.font; g.fillText(sel ? sel.n + ': ' + sel.d + (sel.kind == 'active' ? ' (' + sel.cost + ' energy)' : '') : 'Tap a skill to read it. Tap it again to learn it.', w/2, h - 62, w - 20);
    button(skBack, 'Back', '#fbf6ea'); button(skRe, 'Respec · ' + SKILLS.respecCost(S) + ' coins', '#fbf6ea'); };
  const spendStat = i => { if (CORE.spend(S, CORE.STATS[i])) { S.hp = Math.min(maxHp(), S.hp + (CORE.STATS[i] == 'h' ? 1 : 0)); persist(); A.sfx && A.sfx('blip'); } };
  let mapSel = -1, clsSel = null; const menuBox = i => ({x:w/2 - 130, y:106 + i*50, w:260, h:42}),   /* 25h: 8 rows, the last one ends at 498 of 560 */ _mb0 = 0, jBack = {x:w/2 - 90, y:h - 70, w:180, h:46},   /* 24y: 7 rows, the last one ends at 494 of 560 */ slotBox = i => ({x:40, y:150 + i*120, w:w - 80, h:100});
  const button = (b, tx, col) => { g.fillStyle = INK; rr(g, b.x, b.y + 4, b.w, b.h, 14); g.fill(); g.fillStyle = col || '#fbf6ea'; rr(g, b.x, b.y, b.w, b.h, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 17px ' + A.font; g.fillText(tx, b.x + b.w/2, b.y + b.h/2 + 6); };
  const zoneSky = () => { const z = ZONES.zoneAt(camY + h/2), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, z.sky[0]); gr.addColorStop(1, z.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (!A.lowFx) { g.fillStyle = z.night ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.4)'; for (let i = 0; i < 7; i++) { const yy = (((i*131 - camY*.25) % (h + 80)) + h + 80) % (h + 80) - 40, xx = (((i*173 - camX*.25) % (w + 160)) + w + 160) % (w + 160) - 80; g.beginPath(); if (z.night) g.arc(xx, yy, 1.6, 0, TAU); else g.ellipse(xx, yy, 46, 13, 0, 0, TAU); g.fill(); } }
    ZONES.backdrop(g, camX, camY, w, h, t, !!A.lowFx); if (A.bounceWindy) A.bounceWindy.backdrop(g, camX, camY, w, h, t, !!A.lowFx); };
  const draw = () => { zoneSky();
    if (st == 'slots') { g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 30px ' + A.font; g.fillText('SKYWARD', w/2, 70); g.font = '700 14px ' + A.font; g.fillText('Pick a save (tap, or keys 1 2 3)', w/2, 100);
      for (let i = 0; i < 3; i++) { const b = slotBox(i), s = SKY.slots[i]; g.fillStyle = INK; rr(g, b.x, b.y + 5, b.w, b.h, 16); g.fill(); g.fillStyle = s ? '#fbf6ea' : '#e8dfcc'; rr(g, b.x, b.y, b.w, b.h, 16); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 19px ' + A.font; g.fillText('Save ' + (i + 1) + (s ? ' · ' + (s.name || NAME) : ' · empty'), b.x + 18, b.y + 38); g.font = '600 14px ' + A.font;
        g.fillText(s ? 'Height ' + Math.max(0, Math.round(-(s.pos ? s.pos.y : 0)/10)) + ' m · nests ' + (s.nests | 0) + ' · ' + Math.floor((s.t || 0)/60) + ' min' : 'Start a new climb', b.x + 18, b.y + 66); }
      const b = {x:w/2 - 90, y:h - 60, w:180, h:44}; button(b, 'Play Classic', '#e9b93a'); return; }
    g.save(); g.translate(-Math.round(camX), -Math.round(camY)); if (A.bounceWindy) A.bounceWindy.draw(g, live, t, !!A.lowFx);
    for (const ck of live.values()) { for (const q of ck.plats) { if (q.y < camY - 40 || q.y > camY + h + 40) continue;
        if (q.k == 'g') { g.fillStyle = '#5a9a4a'; g.fillRect(q.x, q.y, q.w, 70); g.fillStyle = '#7ab85a'; g.fillRect(q.x, q.y, q.w, 10); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + q.w, q.y); g.stroke(); }
        else if (q.k == 't') put(g, ZONES.streetSpr(), q.x - 4, q.y - 4);
        else if (q.k == 'u') { const s2 = ZONES.mushSpr(q.w), k = q.sq > 0 ? 1 - Math.sin(Math.min(1, q.sq/.22)*Math.PI)*.28 : 1; g.save(); g.translate(q.x + q.w/2, q.y + 38); g.scale(2 - k, k); g.drawImage(s2.c, -s2.w/2, -40, s2.w, s2.h); g.restore(); }
        else put(g, q.k == 'n' && ZONES.leafy(q.y) ? ZONES.leafSpr(q.w) : platSpr(q.k, q.w), q.x - 4, q.y - 6);
        if (q.ci != null && !((S.got[ck.key] | 0) & (1 << q.ci))) put(g, coinSpr(), q.x + q.w/2 - 10, q.y - 32 + (A.lowFx ? 0 : Math.sin(t*4 + q.x)*3)); }
      if (ck.nest) put(g, nestSpr(S.nest.x == ck.nest.x && S.nest.y == ck.nest.y), ck.nest.x - 25, ck.nest.y - 24); }
    g.fillStyle = '#e8dfcc'; g.strokeStyle = INK; g.lineWidth = 3; for (const ex of [-40, WW]) { g.fillRect(ex, camY - 20, 40, h + 40); g.beginPath(); g.moveTo(ex == WW ? WW : 0, camY - 20); g.lineTo(ex == WW ? WW : 0, camY + h + 20); g.stroke(); }
    STORY.draw(g, camX, camY, w, h, t, p, S);
    COMBAT.draw(g, CS, ENV(p.y)); ABIL.draw(g, AS, ENV(p.y)); BOSS.draw(g, BS, ENV(p.y));
    { const s = heroSpr(), sq = Math.max(.82, Math.min(1.2, 1 - p.vy/3000)), bob = A.lowFx ? 0 : Math.sin(t*3)*.6; g.save(); g.translate(p.x, p.y + bob); g.scale(p.face/sq, sq); if (CS.inv > 0 && Math.floor(t*14) % 2) g.globalAlpha = .35; put(g, s, -22, -24); if (!(CS.inv > 0) && (t % 3.7) < .12) { g.fillStyle = '#3fa45c'; g.fillRect(-10, -12, 20, 7); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -8); g.lineTo(-4, -8); g.moveTo(3, -8); g.lineTo(8, -8); g.stroke(); } g.restore(); }
    g.restore();
    { const mh = maxHp(); for (let i = 0; i < mh; i++) put(g, heartSpr(i < S.hp), 10 + (i % 10)*19, 8 + Math.floor(i/10)*18); const y0 = 14 + Math.ceil(mh/10)*18;
      const BW = (S.pts > 0 ? 236 : 150) + (S.cls ? 70 : 0); g.fillStyle = '#fbf6ea'; rr(g, 10, y0, BW, 22, 9); g.fill(); g.fillStyle = '#7ab85a'; const fr = S.lvl >= CORE.MAXL ? 1 : Math.min(1, S.xp/CORE.xpNeed(S.lvl)); if (fr > .04) { rr(g, 10, y0, BW*fr, 22, 9); g.fill(); } g.lineWidth = 3; g.strokeStyle = INK; rr(g, 10, y0, BW, 22, 9); g.stroke();
      g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 13px ' + A.font; g.fillText('Level ' + S.lvl + (S.cls ? ' ' + CORE.cls(S).n : '') + (S.pts > 0 ? '  ·  ' + S.pts + ' points to spend' : ''), 18, y0 + 16);
      if (S.cls) { const ef = Math.max(0, Math.min(1, S.en/CORE.energy(S))); g.fillStyle = INK; rr(g, 10, y0 + 23, BW, 6, 3); g.fill(); g.fillStyle = '#6fb6d9'; if (ef > .03) { rr(g, 11, y0 + 24, (BW - 2)*ef, 4, 2); g.fill(); } }
      g.font = '800 14px ' + A.font; const t1 = Math.max(0, Math.round(-p.y/10)) + ' m', w1 = g.measureText(t1).width, t2 = '' + S.coins, w2 = g.measureText(t2).width, tw = w1 + w2 + 54; g.fillStyle = '#fbf6ea'; rr(g, 10, y0 + 33, tw, 24, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.fillText(t1, 18, y0 + 50); put(g, coinSpr(), 18 + w1 + 8, y0 + 35); g.fillText(t2, 18 + w1 + 32, y0 + 50); }
    if (CS.combo > 1) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 20px ' + A.font; g.fillText('x' + CS.combo, w/2, 34); }
    { const b = BTN.dodge, rdy = CS.chg == null || CS.chg > 0; g.globalAlpha = rdy ? 1 : .5; g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(b.x + b.w/2, b.y + b.h/2, b.w/2, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(b.x + 15, b.y + b.h/2); g.lineTo(b.x + b.w - 15, b.y + b.h/2); g.moveTo(b.x + b.w - 23, b.y + b.h/2 - 8); g.lineTo(b.x + b.w - 15, b.y + b.h/2); g.lineTo(b.x + b.w - 23, b.y + b.h/2 + 8); g.stroke(); g.globalAlpha = 1; }
    ABIL.buttons(g, AS, S, w, h); BOSS.hud(g, BS, w, h);
    if (S.moves && S.moves.dj) { const b = BTN.up; g.globalAlpha = p.dj ? .5 : 1; g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(b.x + b.w/2, b.y + b.h/2, b.w/2, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(b.x + b.w/2, b.y + b.h - 15); g.lineTo(b.x + b.w/2, b.y + 15); g.moveTo(b.x + b.w/2 - 8, b.y + 23); g.lineTo(b.x + b.w/2, b.y + 15); g.lineTo(b.x + b.w/2 + 8, b.y + 23); g.stroke(); g.globalAlpha = 1; }
    if (ding > 0) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 22px ' + A.font; g.fillText('Ding.', p.x - camX, p.y - camY - 40 - (1.2 - ding)*14); }
    if (st == 'play' && MAPM && JRN && !(BS && BS.f)) { const I = mapInfo(); const GT = MAPM.target(S, I, JRN.next(S, jInfo())); MAPM.arrow(g, GT, I, w, h, camX, camY, t, mapUI()); if (!(GT && GT.n == 'Big Crow')) MAPM.arrow(g, {x:(I.arena.cx0 + I.arena.cx1 + 1)/2*480, y:I.arena.y + 40, n:'Boss: Big Crow', col:'#e0523a', r:130}, I, w, h, camX, camY, t, mapUI()); }   /* BOSS-ARROW (26p, Jonah: 'I want an arrow pointing to the boss'): a red arrow always points at the boss, next to the gold goal arrow */   /* 25h: the goal arrow */
    { const b = BTN.pause; g.fillStyle = '#fbf6ea'; rr(g, b.x, b.y, b.w, b.h, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(b.x + 12, b.y + 11, 5, 18); g.fillRect(b.x + 23, b.y + 11, 5, 18); }
    if (msg) { g.font = '800 15px ' + A.font; const tw = g.measureText(msg.tx).width + 28; g.fillStyle = '#fbf6ea'; rr(g, w/2 - tw/2, h - 112, tw, 34, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(msg.tx, w/2, h - 90); }
    if (st == 'char') { g.fillStyle = '#e8dfcc'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 24px ' + A.font; g.fillText((S.name || NAME) + ' · Level ' + S.lvl, w/2, 54); g.font = '700 14px ' + A.font;
      g.fillText(S.lvl >= CORE.MAXL ? 'Top level' : S.xp + ' / ' + CORE.xpNeed(S.lvl) + ' XP to the next level', w/2, 80); g.fillText(S.pts > 0 ? S.pts + ' points to spend (tap +, or keys 1 to 5)' : 'Level up to earn stat points', w/2, 104); g.fillText(CORE.cls(S).n + ' · hearts ' + S.hp + ' / ' + maxHp() + (chutes() ? ' · chutes ' + chutes() : '') + ' · skill points ' + S.sp, w/2, 126);
      CORE.STATS.forEach((k, i) => { const b = statBox(i); g.fillStyle = '#fbf6ea'; rr(g, 28, b.y, w - 56, b.h, 12); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 16px ' + A.font; g.fillText(CORE.SNAME[k] + '  ' + S.st[k], 42, b.y + 20); g.font = '600 12px ' + A.font; g.fillText(CORE.SHELP[k], 42, b.y + 37);
        if (S.pts > 0 && S.st[k] < CORE.SMAX) { g.fillStyle = '#e9b93a'; rr(g, b.x, b.y + 5, b.w - 6, b.h - 10, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 22px ' + A.font; g.fillText('+', b.x + (b.w - 6)/2, b.y + 31); } });
      button(backBox, 'Back', '#fbf6ea'); button(skBox, 'Skills' + (S.sp > 0 ? ' (' + S.sp + ')' : ''), '#e9b93a'); return; }
    if (st == 'skills') { drawSkills(); return; }
    if (st == 'map' && MAPM) { MAPM.draw(g, S, mapInfo(), w, h, mapUI()); return; }     if (st == 'journal' && JRN) { JRN.draw(g, S, jInfo(), w, h, {INK, font:A.font, rr, clsName:S.cls ? CORE.cls(S).n : ''}); button(jBack, 'Back', '#fbf6ea'); return; }
    if (st == 'hint') { g.fillStyle = 'rgba(18,19,19,.5)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; rr(g, 30, 96, w - 60, h - 180, 18); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 24px ' + A.font; g.fillText('SKYWARD', w/2, 140); g.font = '700 15px ' + A.font; HINT.forEach((l, i) => g.fillText(l, w/2, 182 + i*34, w - 90)); button(hintBox, 'Go', '#e9b93a'); return; }
    if (st == 'talk' && TALK) STORY.drawTalk(g, TALK, w, h);
    if (st == 'pause') { g.fillStyle = 'rgba(18,19,19,.45)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; g.textAlign = 'center'; g.font = '900 28px ' + A.font; g.fillText('PAUSED', w/2, 92); MENU.forEach((m, i) => button(menuBox(i), typeof m[0] == 'function' ? m[0]() : m[0], i == 0 ? '#e9b93a' : '#fbf6ea')); { const n = JRN ? JRN.badge(S) : 0; if (n) [2, 3].forEach(i => { const b = menuBox(i); g.fillStyle = '#c8402f'; g.beginPath(); g.arc(b.x + b.w - 20, b.y + b.h/2, 12, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff'; g.font = '900 13px ' + A.font; g.textAlign = 'center'; g.fillText(String(Math.min(99, n)), b.x + b.w - 20, b.y + b.h/2 + 5); }); } } };   /* 24y: a red badge on Character and Skills when skill points are waiting */
  // ---- input ----
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*w/r.width, y:(e.clientY - r.top)*h/r.height}; }, inB = (q, b) => q.x > b.x && q.x < b.x + b.w && q.y > b.y && q.y < b.y + b.h;
  const pause = () => { if (st == 'play') { st = 'pause'; dragX = null; persist(); } else if (st == 'pause') st = 'play'; };
  const down = e => { const q = pt(e);
    if (st == 'slots') { for (let i = 0; i < 3; i++) if (inB(q, slotBox(i))) return enter(i); if (inB(q, {x:w/2 - 90, y:h - 60, w:180, h:44})) nav && nav.classic && nav.classic(); return; }
    if (st == 'hint') { if (inB(q, hintBox)) hintGo(); return; }
    if (st == 'talk') { if (TALK && TALK.pick) { const n = TALK.opts.length; for (let i = 0; i < n; i++) if (inB(q, STORY.optBox(w, h, i, n))) return talkPick(i); return; } return talkNext(); }
    if (st == 'char') { for (let i = 0; i < 5; i++) if (inB(q, statBox(i))) spendStat(i); if (inB(q, backBox)) st = 'pause'; else if (inB(q, skBox)) { st = 'skills'; skSel = null; skFrom = 'char'; } return; }
    if (st == 'journal') { if (inB(q, jBack)) st = 'pause'; return; }     if (st == 'map') { if (inB(q, MAPM.backBox(w, h))) st = 'pause'; else if (mapSel >= 0 && inB(q, MAPM.goBox(w, h))) travel(mapSel); else mapSel = MAPM.hit(q, S, mapInfo(), w, h); return; }
    if (st == 'skills') { if (inB(q, skBack)) { st = skFrom; skFrom = 'char'; return; } if (!S.cls && MAPM) { const id = MAPM.clsAt(q, CORE, w); if (id && clsSel == id) { if (CORE.setClass(S, id)) { S.hp = maxHp(); S.en = CORE.energy(S); clsSel = null; persist(true); A.sfx && A.sfx('win'); say('You are a ' + CORE.cls(S).n + '. 3 skill points to spend', 3); } } else if (id) clsSel = id; return; }     if (S.cls) { if (inB(q, skRe)) return skRespec(); for (const o of SKILLS.TREE[S.cls]) if (inB(q, skCell(o))) return skTap(o); } return; }
    if (st == 'pause') { for (let i = 0; i < MENU.length; i++) if (inB(q, menuBox(i))) { MENU[i][1](); break; } return; }
    if (inB(q, BTN.pause)) return pause(); if (inB(q, BTN.dodge)) return dodge(); if (S.moves && S.moves.dj && inB(q, BTN.up)) return jump2(); { const k = ABIL.btnAt(q, w, h); if (k && S.cls) return abil(k); } { const who = STORY.at(q.x + camX, q.y + camY, S); if (who && STORY.near(p, S) == who) return talkTo(who); } dragX = q.x; };
  const move = e => { if (dragX != null) dragX = pt(e).x; }, up = () => { dragX = null; };
  c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const offK = A.keys(e => { if (e.type != 'keydown') return; keys[e.key] = true; if (st == 'slots' && '123'.includes(e.key)) enter(+e.key - 1); else if (st == 'hint') { if (e.key == ' ' || e.key == 'Enter' || e.key == 'e' || e.key == 'E') hintGo(); } else if (st == 'char' && '12345'.includes(e.key)) spendStat(+e.key - 1); else if (st == 'talk') { if ('1234'.includes(e.key)) talkPick(+e.key - 1); else if (e.key == 'e' || e.key == 'E' || e.key == ' ' || e.key == 'Enter') talkNext(); } else if ((e.key == 'e' || e.key == 'E') && st == 'play') talkTo(STORY.near(p, S)); else if (e.key == 'ArrowUp' || e.key == 'w' || e.key == 'W') jump2(); else if (e.key == ' ') dodge(); else if ('jklJKL'.includes(e.key) && e.key.length == 1) abil('jkl'.indexOf(e.key.toLowerCase()) + 1); else if (e.key == 'p' || e.key == 'P') { if (st == 'skills') { st = skFrom; skFrom = 'char'; } else if (st == 'char' || st == 'journal' || st == 'map') st = 'pause'; else pause(); } });
  const ku = e => { keys[e.key] = false; if (e.key.length == 1) keys[e.key.toLowerCase()] = keys[e.key.toUpperCase()] = false; }; window.addEventListener('keyup', ku);
  const offL = A.loop(dt => { step(Math.min(dt, .05)); draw(); });
  api.snap && api.snap(() => (st != 'slots') ? (persist(), {v:'sky1', slot:cur}) : null);
  { const R0 = api.resume; if (R0 && R0.v == 'sky1' && SKY.slots[R0.slot | 0]) enter(R0.slot | 0); }
  A.bounceSky.dbg = () => ({maxHp:() => maxHp(), MENU, menuBox, jBack, jInfo, tap:(x, y) => down({clientX:c.getBoundingClientRect().left + x*c.getBoundingClientRect().width/w, clientY:c.getBoundingClientRect().top + y*c.getBoundingClientRect().height/h}), st:() => st, p:() => p, S:() => S, SKY:() => SKY, cur:() => cur, cam:() => ({x:camX, y:camY}), live:() => live.size, step:(n, dt) => { for (let i = 0; i < n; i++) step(dt || 1/60); }, draw, tp:(x, y) => { p.x = x; p.y = y; p.vx = 0; p.vy = 0; fall0 = null; camX = Math.max(0, Math.min(WW - w, x - w/2)); camY = y - h*.55; }, enter, persist, keys, chunkAt, WW, LONGFALL, gain, maxHp, ding:() => ding, spendStat, cs:() => CS, dodge, talk:() => TALK, abil:() => AS, use:abil, boss:() => BS, jump2, hintGo, BUILT_TOP, skCell, skTap, skRespec, talkTo, talkNext, talkPick, rest, zone:() => zoneId, msg:() => msg && msg.tx, live2:() => live, travel, mapInfo, mapSel:() => mapSel, set:v => { st = v; }, fell:d2 => { fall0 = p.y - d2; p.vy = 400; }});
  return () => { try { if (S) persist(true); } catch(e) {} offK(); offL(); window.removeEventListener('keyup', ku); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); A.bounceSky.dbg = null; };
};
A.bounceSky = {mount, NAME, v:'g2f', chunkAt, dbg:null};
})();
