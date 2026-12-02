// Wilderland Arcade · Snow Kingdom · BOSS FURY + NEW THREAT TIERS (snow-fury.js) — A.snowFury(C)
// FURY: during any boss fight, healing received over the last 10 s (any source, as a share of max hearts) above a fair rate builds
//   Fury 0–100%: up to ×2.5 boss damage (Threat still applies), slightly faster bosses, and above 50% one extra hazard.
//   It decays when healing slows. A single hit never takes more than 40% of max hearts (the Abyssal Descent may opt out).
// ANTI-HEAL (every boss gets one, picked by boss): Frostburn (telegraphed: heals −50% for 5 s) · Spirit Dimming (a crystal: no heals
//   until you break it) · Healer Hunt (adds go for your medic) · Cleanse Pulse (a ring wave: roll through it or lose buffs) ·
//   Overheal Punish (sitting at full hearts while healing charges a big telegraphed slam).
// THREAT 9+: Abyssal (elites get a 2nd modifier) · Eclipse (a second form at low health) · Cataclysm (arena hazards in every fight) ·
//   Godfrost (resists the move you used most in the last 20 s) · Eternal (adds revive once unless their totem is broken) ·
//   Primordial (everything at once + rare top-grade gear drops) · Infinite (+1 random modifier per step, shown before the fight).
(function () {
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const ROMAN = n => { const R = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, k] of R) while (n >= v) { s += k; n -= v; } return s; };
// extend the Threat ladder (tiers 0–7 stay exactly as they were)
A.snowThreatExtend = (THR, TM) => { if (THR.length > 8) return;
  const SBT = (A.SB || {}).threat || {}, COL = ['#7a3ad0', '#5a6a9a', '#ff5a1a', '#9fe8ff', '#F9BF01', '#00d4a0', '#ffffff'], BY = SBT.beyond || [['Abyssal', 1500], ['Eclipse', 2000], ['Cataclysm', 2600], ['Godfrost', 3300], ['Eternal', 4100], ['Primordial', 4900], ['Infinite', 5500]], GR = SBT.beyondGrow || 1.3, INF = BY[BY.length - 1][1];   // numbers: snow-balance.js
  BY.forEach(([n, gs], i) => THR.push({n, gs, c:COL[i] || '#ffffff', x:1}));
  for (let k = 2; k <= 26; k++) THR.push({n:'Infinite ' + ROMAN(k), gs:Math.round(INF*Math.pow(GR, k - 1)), c:'#ffffff', inf:k});
  for (let i = 8; i < THR.length; i++) { const r = THR[i].gs/THR[i - 1].gs; TM.bhp[i] = TM.bhp[i - 1]*(1 + .8*(r - 1)); TM.bdm[i] = TM.bdm[i - 1]*1.1; TM.fhp[i] = TM.fhp[i - 1]*(1 + .6*(r - 1)); TM.fdm[i] = TM.fdm[i - 1]*1.06; TM.spd[i] = Math.min(1.6, TM.spd[i - 1] + .03); TM.elite[i] = Math.min(.5, TM.elite[i - 1] + .03); TM.loot[i] = TM.loot[i - 1]*1.15; } };
const MODS = {haste:'Haste: it attacks faster', armored:'Armored: takes 20% less damage', volley:'Volley: rings of shots', mines:'Mines: hazards keep appearing', frenzy:'Frenzy: Fury never drops below 25%'};
A.snowFury = C => {
  const {W, p, TS} = C; let fury = 0, cutAcc = 0, dlog = [], log = [], prevHp = null, burnT = 0, dim = null, ring = null, hz = [], fullT = 0, show = false, cur = null, revQ = [], resT = 0;
  const FB = (A.SB || {}).fury || {}, FAIR = FB.fair || .35, MAXM = FB.maxMul || 2.5, DEC = FB.decay || 7, BPR = FB.buildPerRate || 170, OHB = FB.outhealBuild || 12, OHM = FB.outhealMinHearts || 2, OHS = FB.outhealShare || .8, CUT = FB.healCut || .9, STL = FB.strikeStill || 4, STF = FB.strikeStillFury || 2.5, CAP = (A.SB || {}).hitCap || .4;   // numbers: snow-balance.js   // 35% of max hearts healed per 10 s is fair (mid-level healer + spirit companion stays under it)
  const AH = ['frostburn', 'dim', 'hunt', 'cleanse', 'overheal'];
  const hashS = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h*31 + s.charCodeAt(i)) >>> 0; return h; };
  const T = () => C.thr();
  const start = B => { cur = {B, ah:AH[hashS(B.k) % AH.length], ahT:9, mods:[], catT:5, kinds:[], totem:null, volT:6, mineT:7}; fury = 0; log = []; hz = []; dim = null; ring = null; burnT = 0; revQ = [];
    const t2 = T(); if (t2 >= 14) { const pool = Object.keys(MODS); for (let i = 0; i < Math.min(pool.length, t2 - 13); i++) cur.mods.push(pool.splice(Math.floor(Math.random()*pool.length), 1)[0]); C.say('♾ ' + C.thrName(t2) + ' modifiers: ' + cur.mods.map(m => MODS[m]).join(' · '), 5); }
    else if (t2 >= 13) C.say('🌋 Primordial: every Threat extra at once', 3);
    if (t2 >= 12 && !C.isRB(B)) { const a = Math.random()*TAU; cur.totem = {x:B.hx + Math.cos(a)*230, y:B.hy + Math.sin(a)*170, hp:5}; if (C.blocked(cur.totem.x, cur.totem.y, 16)) cur.totem = {x:B.hx, y:B.hy + 200, hp:5}; } };
  const furyMul = () => W.furyOff ? 1 : 1 + (MAXM - 1)*fury/100;
  // ---------- damage to you: Fury multiplier, the 40% per-hit cap ----------
  const hurt = (dmg, opt = {}) => { if (C.boss) { dmg *= furyMul(); }
    if (!opt.noCap) dmg = Math.min(dmg, Math.max(1, Math.ceil(p.max*CAP))); return dmg; };
  // ---------- hits on the boss: Godfrost resistance, Armored ----------
  const hitBoss = (B, dmg, src) => { if (!cur || cur.B !== B) return dmg; const k = !src ? 'other' : src.team ? 'team' : (src.chg || 0) >= .5 ? 'chg' : src.ab ? 'ab' : src.mine ? 'plain' : 'other'; const now = C.t;
    if (k != 'other') { cur.kinds.push({k, t:now}); cur.kinds = cur.kinds.filter(q => now - q.t < 20); }
    const gR = window.Arcade && window.Arcade.SAGA && window.Arcade.SAGA.asc ? window.Arcade.SAGA.asc.resist(B) : null;   /* Gecko God · Ascended: Godfrost at every tier, ×0.4 */
    if ((T() >= 11 || gR != null) && k != 'other' && cur.kinds.length >= 8) { const cnt = {}; cur.kinds.forEach(q => cnt[q.k] = (cnt[q.k] || 0) + 1); const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; if (top == k && cnt[k]/cur.kinds.length > .5) { dmg *= gR != null ? gR : .55; if (C.t - resT > 1.2) { resT = C.t; C.addNum(B.x, B.y - B.r - 34, '❄ GODFROST: resisted!', '#9fe8ff'); } } }
    if (cur.mods.includes('armored')) dmg *= .8; return dmg; };
  const foeDied = f => { if (!cur || !cur.totem || cur.totem.hp <= 0 || f.rev || T() < 12) return; revQ.push({k:f.k, x:f.x, y:f.y, t:3}); };
  // ---------- every frame ----------
  const tick = dt => { const B = C.boss; if (!B) { if (cur) { cur = null; hz = []; dim = null; ring = null; cutAcc = 0; dlog = []; } fury = Math.max(0, fury - 30*dt); prevHp = p.hp; return; }
    if (!cur || cur.B !== B) start(B); const now = C.t;
    // healing received (any source), as a share of max hearts; anti-heal effects take some or all of it back
    if (prevHp != null && p.hp > prevHp && C.dead <= 0 && !C.quiz) { let gain = p.hp - prevHp; if (prevHp <= 0) gain = 0;   // getting back up after a knockout is not healing (big refills ARE healing)
      else if (dim && dim.hp > 0) { p.hp = prevHp; gain = 0; if (now - (dim.told || -9) > 2) { dim.told = now; C.addNum(p.x, p.y - 50, '🌑 Dimmed: no healing!', '#c9b0ff'); } }
      else if (burnT > 0) { const cut = Math.ceil(gain*.5*100)/100; p.hp -= cut; gain -= cut; }
      if (gain > 0) { log.push({t:now, a:gain/p.max, h:gain}); const cutK = W.furyOff ? 0 : CUT*fury/100;   // Fury eats your healing: up to −90% at full Fury
        if (cutK > 0) { cutAcc += gain*cutK; const k = Math.min(Math.floor(cutAcc), p.hp - prevHp); if (k > 0) { p.hp -= k; cutAcc -= k; } if (fury > 25 && now - (cur.cutTold || -9) > 2.5) { cur.cutTold = now; C.addNum(p.x, p.y - 56, '😡 Fury: healing −' + Math.round(cutK*100) + '%', '#ff8a6a'); } } } }
    if (prevHp != null && p.hp < prevHp && C.dead <= 0) dlog.push({t:now, h:prevHp - p.hp});
    prevHp = p.hp; log = log.filter(h => now - h.t < 10); dlog = dlog.filter(h => now - h.t < 10); const rate = log.reduce((a, h) => a + h.a, 0); cur.rate = rate;
    // out-healing the boss: healing back nearly everything it does (3+ hearts per 10 s) while staying above half hearts. Big heart pools can't hide from this
    const hH = log.reduce((a, h) => a + (h.h || 0), 0), hD = dlog.reduce((a, h) => a + h.h, 0), outheal = hD > 0 && hH >= OHM && hH >= OHS*hD && p.hp > p.max*.5; cur.outheal = outheal;
    const r3 = log.reduce((a, h) => a + (now - h.t < 3 ? h.a : 0), 0)*10/3;   // the last 3 s, so Fury calms soon after healing slows
    if (W.furyOff) fury = 0; else if ((rate > FAIR && r3 > FAIR) || outheal) fury = Math.min(100, fury + Math.max(rate > FAIR ? (rate - FAIR)*BPR : 0, outheal ? OHB : 0)*dt); else fury = Math.max(cur.mods.includes('frenzy') ? 25 : 0, fury - DEC*dt);
    if (W.furyForce != null) fury = W.furyForce;
    if (fury > 8 && !W.furyTold) { W.furyTold = 1; C.say('😡 The boss is furious at your healing! Heal less, dodge more, and its Fury calms down', 4); C.save(); }
    if (fury > 0 && B.stunT <= 0) B.cd -= dt*fury/100*.3;   // a little faster (wind-ups stay at least 0.6 s)
    if (burnT > 0) burnT -= dt; if (p.hp >= p.max && rate > .15) fullT += dt; else fullT = Math.max(0, fullT - dt);
    // the boss's anti-heal move
    const stg = !!((B.rd && B.rd.down > 0) || B.stunT > 0);   /* while the boss is staggered / stunned, NO new damage zones appear (Jonah, Dec 1): the timers below simply wait */
    if (!stg) cur.ahT -= dt*(1 + fury/100); if (cur.ahT <= 0 && !C.dlg && !stg) { cur.ahT = 15 - Math.min(5, fury/20);
      if (cur.ah == 'frostburn') { for (let i = 0; i < 2; i++) { const a = Math.random()*TAU, r = i ? 90 : 0; hz.push({x:p.x + Math.cos(a)*r, y:p.y + Math.sin(a)*r, r:70, w:1.1, wm:1.1, k:'burn'}); } }
      if (cur.ah == 'dim' && !dim) { const a = Math.random()*TAU; dim = {x:B.hx + Math.cos(a)*200, y:B.hy + Math.sin(a)*150, hp:3, t:9}; C.say('🌑 Spirit Dimming! Break the dark crystal or you can’t heal', 2.6); }
      if (cur.ah == 'hunt') { const tg = C.mates.find(m => m.role == 'medic' && !m.ko) || C.mates.find(m => !m.ko); if (tg) { const pool = ((C.REG[C.regAt(B.x, B.y)] || {}).pool) || ['goon']; for (let i = 0; i < 2; i++) { const x = tg.x + (i ? 70 : -70), y = tg.y - 40; if (!C.blocked(x, y, 14)) C.spawnFoe(pool[i % pool.length], x, y); } C.say('🎯 Healer Hunt! They’re going for ' + tg.name + ': protect your team', 2.4); } }
      if (cur.ah == 'cleanse') ring = {x:B.x, y:B.y, w:1, r:0};
      if (cur.ah == 'overheal' && fullT > 3 && !stg) { hz.push({x:p.x, y:p.y, r:140, w:1.4, wm:1.4, k:'slam', dmg:2}); C.say('💢 Overheal! All that healing charged its big slam', 2); fullT = 0; } }
    if (dim) { dim.t -= dt; for (const b of C.balls) if (b.mine && b.life > 0 && Math.hypot(b.x - dim.x, b.y - dim.y) < 26) { b.life = 0; dim.hp--; C.splat(dim.x, dim.y, 8, '#c9b0ff'); } if (dim.hp <= 0 || dim.t <= 0) { if (dim.hp <= 0) C.say('✨ Crystal broken: healing is back', 1.6); dim = null; } }
    if (ring) { if (ring.w > 0) { ring.w -= dt; if (ring.w <= 0) ring.r = 1; } else { const r0 = ring.r; ring.r += 520*dt; const d = Math.hypot(p.x - ring.x, p.y - ring.y); if (d > r0 && d <= ring.r && !(p.roll > 0)) { p.shieldT = 0; p.fortT = 0; burnT = Math.max(burnT, 3); C.addNum(p.x, p.y - 50, '🌊 Cleansed! Buffs gone', '#9fe8ff'); C.hurtMe(1); } if (ring.r > 650) ring = null; } }
    // Fury above 50%: one extra hazard
    if (fury > 50 && !stg) { cur.fT = (cur.fT == null ? 3 : cur.fT) - dt; if (cur.fT <= 0) { cur.fT = 6; for (let i = 0; i < 3; i++) { const a = Math.random()*TAU, r = i ? 80 + Math.random()*120 : 0; hz.push({x:p.x + Math.cos(a)*r, y:p.y + Math.sin(a)*r, r:56, w:1, wm:1, k:'fury'}); } } }
    // standing still at high Fury: aimed strikes on your spot (move to dodge)
    if (cur.sx == null || Math.hypot(p.x - cur.sx, p.y - cur.sy) > 60) { cur.sx = p.x; cur.sy = p.y; cur.stillT = 0; } else cur.stillT += dt;
    if ((fury > 30 ? cur.stillT > STF : cur.stillT > STL) && !C.dlg && !C.isRB(B) && !stg) { cur.stkT = (cur.stkT || 0) - dt; if (cur.stkT <= 0) { cur.stkT = fury > 30 ? 1.6 : 2.2; hz.push({x:p.x, y:p.y, r:64, w:.8, wm:.8, k:'fury', dmg:2}); if (!cur.stTold) { cur.stTold = 1; C.say('💢 Standing still? The boss is aiming right at you. Move!', 2.4); } } }
    // Threat extras
    const t2 = T(); if (!C.isRB(B)) {
      if (t2 >= 9 && !B.ecl && B.hp < B.max*.25) { B.ecl = 1; B.r *= 1.08; B.flash = .8; C.shakeV = Math.max(C.shakeV, 10); C.say('🌑 ECLIPSE FORM! It’s faster and angrier', 2.8); }
      if (B.ecl) B.cd -= dt*.25;
      if (t2 >= 10) { cur.catT -= dt; if (cur.catT <= 0) { cur.catT = 6.5; for (let i = 0; i < 3; i++) { const a = Math.random()*TAU, r = 120 + Math.random()*260; hz.push({x:B.hx + Math.cos(a)*r, y:B.hy + Math.sin(a)*r*.8, r:60, w:1.2, wm:1.2, k:'cata'}); } } }
      if (cur.totem && cur.totem.hp > 0) for (const b of C.balls) if (b.mine && b.life > 0 && Math.hypot(b.x - cur.totem.x, b.y - cur.totem.y) < 28) { b.life = 0; cur.totem.hp--; C.splat(cur.totem.x, cur.totem.y, 8, '#F9BF01'); if (cur.totem.hp <= 0) C.say('🗿 Eternal totem broken: its helpers stay down', 2); }
      for (const q of revQ) { q.t -= dt; if (q.t <= 0 && cur.totem && cur.totem.hp > 0) { C.spawnFoe(q.k, q.x, q.y); const f = C.foes[C.foes.length - 1]; if (f) { f.rev = 1; C.splat(q.x, q.y, 14, '#F9BF01'); } } } revQ = revQ.filter(q => q.t > 0);
      if (cur.mods.includes('haste')) B.cd -= dt*.3;
      if (cur.mods.includes('volley')) { cur.volT -= dt; if (cur.volT <= 0) { cur.volT = 6; for (let i = 0; i < 10; i++) C.shot(B, i/10*TAU + now, 230, {col:'#ffffff', r:7}); } }
      if (cur.mods.includes('mines')) { cur.mineT -= dt; if (cur.mineT <= 0) { cur.mineT = 7; for (let i = 0; i < 3; i++) { const a = Math.random()*TAU, r = 60 + Math.random()*200; hz.push({x:p.x + Math.cos(a)*r, y:p.y + Math.sin(a)*r, r:50, w:1.1, wm:1.1, k:'cata'}); } } } }
    for (const h of hz) { if (h.w > 0) { h.w -= dt; if (h.w <= 0) { h.b = .3; if (Math.hypot(p.x - h.x, p.y - h.y) < h.r) { C.hurtMe(h.dmg || 1); if (h.k == 'burn') { burnT = 5; C.addNum(p.x, p.y - 50, '🔥 Frostburn: healing −50%', '#ff9a8a'); } } C.shakeV = Math.max(C.shakeV, 3); } } else h.b -= dt; }
    hz = hz.filter(h => h.w > 0 || h.b > 0); };
  const COL = {burn:'255,120,90', fury:'255,60,60', cata:'255,150,40', slam:'255,80,40'};
  const drawWorld = () => { const g = C.g, t = C.t; if (!C.boss) return;
    for (const h of hz) { const c = COL[h.k] || '255,90,40'; g.save(); if (h.w > 0) { const k = 1 - h.w/h.wm; g.fillStyle = 'rgba(' + c + ',' + (.12 + .25*k) + ')'; g.strokeStyle = 'rgba(' + c + ',.9)'; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, h.r, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(h.x, h.y, h.r*k, 0, TAU); g.stroke(); } else { g.globalAlpha = h.b/.3; g.fillStyle = 'rgb(' + c + ')'; g.beginPath(); g.arc(h.x, h.y, h.r, 0, TAU); g.fill(); } g.restore(); }
    if (dim) { const k = .6 + .4*Math.sin(t*5); g.fillStyle = 'rgba(80,40,140,' + (.25*k) + ')'; g.beginPath(); g.arc(dim.x, dim.y - 20, 30, 0, TAU); g.fill(); g.fillStyle = '#3a1a6a'; g.beginPath(); g.moveTo(dim.x, dim.y - 50); g.lineTo(dim.x + 14, dim.y - 20); g.lineTo(dim.x, dim.y + 6); g.lineTo(dim.x - 14, dim.y - 20); g.closePath(); g.fill(); g.strokeStyle = '#c9b0ff'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(201,176,255,.35)'; g.beginPath(); g.moveTo(dim.x, dim.y - 20); g.lineTo(p.x, p.y - 10); g.stroke(); }
    if (ring) { g.strokeStyle = ring.w > 0 ? 'rgba(159,232,255,' + (.4 + .4*Math.sin(t*12)) + ')' : 'rgba(159,232,255,.85)'; g.lineWidth = ring.w > 0 ? 3 : 14; g.beginPath(); g.arc(ring.x, ring.y, ring.w > 0 ? C.boss.r + 20 : ring.r, 0, TAU); g.stroke(); }
    if (cur && cur.totem && cur.totem.hp > 0) { const q = cur.totem; g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(q.x, q.y + 4, 16, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#8a6a3a'; g.fillRect(q.x - 9, q.y - 46, 18, 48); g.fillStyle = '#F9BF01'; [0, 1, 2].forEach(i => { g.fillRect(q.x - 9, q.y - 42 + i*15, 18, 3); }); g.fillStyle = '#fff'; g.fillRect(q.x - 5, q.y - 38, 3, 3); g.fillRect(q.x + 2, q.y - 38, 3, 3); g.fillStyle = 'rgba(249,191,1,' + (.3 + .2*Math.sin(t*3)) + ')'; g.beginPath(); g.arc(q.x, q.y - 22, 30, 0, TAU); g.fill(); }
    if (burnT > 0) { g.fillStyle = 'rgba(255,120,90,.9)'; g.font = '800 11px ' + A.font; g.textAlign = 'center'; g.fillText('🔥 heals −50%', p.x, p.y + 44); } };
  const drawHud = TY => { if (!C.boss || (!show && fury < 1)) return; const g = C.g, VW = C.VW, w = 150, x = VW/2 - w/2, y = TY + 136;
    g.fillStyle = 'rgba(20,32,74,.8)'; g.fillRect(x - 4, y - 4, w + 8, 22); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, y + 10, w, 5); g.fillStyle = fury > 50 ? '#ff3030' : '#ff9a3c'; g.fillRect(x, y + 10, w*fury/100, 5);
    g.fillStyle = '#fff'; g.font = '800 9px ' + A.font; g.textAlign = 'center'; g.fillText('😡 FURY ' + Math.round(fury) + '% · boss damage ×' + furyMul().toFixed(2) + (show && cur ? ' · heal/10s ' + Math.round((cur.rate || 0)*100) + '%' : ''), VW/2, y + 7); };
  const adm = {show:() => { show = !show; C.say('Admin: Fury meter + healing per 10 s ' + (show ? 'shown' : 'hidden'), 2); return show; }, set:n => { W.furyForce = n < 0 ? null : Math.max(0, Math.min(100, n)); C.say('Admin: Fury ' + (W.furyForce == null ? 'follows healing again' : 'forced to ' + W.furyForce + '%'), 2); },
    off:() => { W.furyOff = W.furyOff ? 0 : 1; C.say('Admin: Fury ' + (W.furyOff ? 'OFF' : 'ON'), 2); }, state:() => ({fury, hz:hz.length, rate:cur ? cur.rate : 0, mul:furyMul(), ah:cur && cur.ah, mods:cur ? cur.mods : [], dim:!!dim, burnT, totem:cur && cur.totem})};
  return {tick, hurt, hitBoss, foeDied, drawWorld, drawHud, adm, fury:() => fury};
};
})();
