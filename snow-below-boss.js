// Wilderland Arcade · Snow Kingdom · THE WARM BELOW · ACT V: THE STILLNESS (snow-below-boss.js) — A.snowBelowBoss
// Built like the Dealer's Table: a hidden one-floor raid on the raid engine (snow-raids.js), so every telegraph (≥ 0.6 s), safe gap, 2 s breather, the
// projectile cap, the 40%-of-your-hearts hit cap, the knockout rule, Fury (up to ×2.5) and Threat work exactly as for every raid boss. Nothing here
// changes those numbers. Its fight length is its own entry in the Great Balance (A.SB.fight.sec.still = 960 s at matching Threat; Calm is half).
// EIGHT PHASES, each with its own way to stagger it (snow-below-data.js PHASES):
//  1 Frozen Pillars   pz:braziers   warm the 4 frozen pillars with kettle steam
//  2 The Silence      pz:bells      ring the school bells in the order they flash          (arena: dark)
//  3 Grey Frost       orbs          send its grey frost back with snowballs
//  4 The Grey Kept    pz:runes      warm the grey copies of the kept things in order
//  5 The Creep        charge        make it crash into a wall
//  6 The Long Quiet   int:nova      interrupt it with a charged snowball, then stand in a warm circle   (arena: dark)
//  7 The Great Still  pz:rods       light the 3 hearth lamps before the Great Still lands
//  8 Keep Her Stirring adds:shield + int:heal   defeat the grey shapes going for Tansy; stop it putting the kettle out
// It has no outline at full health: the outline is drawn in as you hurt it. The music drops to near silence (The Long Quiet) and the Warm Below's
// waltz comes back in phase 8. The six kept things you brought home each give one help (snow-below-data.js KEPTHOME).
// Saves: the highest phase reached (W.wb.ph): leaving or a reload starts you again at the top of that phase (the knockout rule). Rematch: own board.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
const C = () => A.snowDealer && A.snowDealer.api && A.snowDealer.api();
const S = () => A.snowBelow && A.snowBelow.S();
const SG = () => { const c = C(); return c && c.raids ? c.raids() : null; };
if (!A.RAIDS || !A.RAIDS.KIT) return;
const base = A.RAIDS.RAIDS.find(q => q.id == 'kitchen') || A.RAIDS.RAIDS[0];
const R = {...base, id:'stillness', n:'Under the Kettle', e:'◆', fl:'B', names:['Under the Kettle'], pool:['r_swisp', 'r_spirit', 'r_swisp'], hidden:1, th:'below'};
// its own floor: warm stone under the kettle (a new raid-art theme; the other themes are untouched)
const theme = () => { if (!A.RART || !A.RART.TH) return false; if (!A.RART.TH.below) A.RART.TH.below = {fa:'#6a5446', fb:'#735a4a', wall:'#3a2620', top:'#8a6a50', acc:'#ffb347', pat:'stone', dark:.22, part:'steam', deco:['pot', 'spoon', 'candles', 'pipe'], edge:'pipe'}; return true; };
if (!theme()) setTimeout(theme, 0);
A.RAIDS.KIT.stillness = {fin:{look:'stillness', n:'THE STILLNESS', r:44, hp:1400, intro:'It makes no sound at all. It has no shape yet. It is the cold that does not snow.', arena:[null, 'dark', null, null, null, 'dark', null, null],
    ph:[['pz:braziers:Warm the 4 frozen pillars with kettle steam!', 'slam', 'ring'], ['pz:bells:Ring the school bells in the order they flash to break the Silence!', 'spread', 'orbs'],
      ['orbs', 'slam', 'orbs', 'int:summon:Grey Frost'], ['pz:runes:Warm the grey kept things in the right order!', 'ring', 'spread'], ['charge', 'slam', 'charge', 'ring'],
      ['int:nova:The Long Quiet', 'orbs', 'spread', 'int:nova:The Long Quiet'], ['pz:rods:Light the 3 hearth lamps before the Great Still!', 'slam', 'volley'], ['adds:shield', 'int:heal:Put Out the Kettle', 'volley', 'stack', 'adds:shield']],
    nm:{slam:'THE STILL STAMP', ring:'THE HUSH', orbs:'GREY FROST', charge:'THE CREEP', volley:'THE GREAT STILL', spread:'COLD SPREAD', stack:'HUDDLE FOR WARMTH'}},
  mini:{look:'stillness', n:'A GREY SHAPE', r:30, hp:300, intro:'…', ph:[['slam', 'ring']], nm:{}}};
(A.RAIDS.XTRA = A.RAIDS.XTRA || []).push(R);
// the Great Balance: its own fight length (a new entry; no existing number changes)
const bal = () => { if (!A.SB || !A.SB.fight) return false; const F = A.SB.fight; F.groups = F.groups || {}; if (!F.groups.still) { F.groups.still = ['rb_stillness']; F.sec.still = 960; } return true; };
if (!bal()) setTimeout(bal, 0);
const drawB = (g, B, t) => { const k = Math.max(0, Math.min(1, 1 - B.hp/B.max)) || 0; A.snowBelowArt.stillness(g, B.x, B.y, B.r, t, Math.min(1, .05 + k*1.4), !!(B.rd && B.rd.down > 0)); };
const reg = () => { if (A.RART && A.RART.BOSS) { A.RART.BOSS.stillness = drawB; return true; } return false; }; if (!reg()) setTimeout(reg, 0);
// ---------- running it ----------
let LB = null, fighting = false, want = 0, lastPh = 0, used = {}, seenPz = null, seenCast = null, won = null, t0 = 0;
const active = () => { const G = SG(), r = G && G.run && G.run(); return !!(r && r.R && r.R.id == 'stillness'); };
const start = (ph, admin) => { const c = C(), G = SG(); if (!c || !G || !G.startRun) return false; try { c.closePanel(); } catch (e) {} try { c.leave(); } catch (e) {} want = Math.max(1, Math.min(8, ph | 0)); used = {}; seenPz = null; seenCast = null; lastPh = 0; won = null; t0 = performance.now();
  G.startRun(R, 0, 0); try { G.raidAdm.boss(); } catch (e) {} fighting = true; c.say('The Stillness' + (want > 1 ? ': you start again at phase ' + want + ' (' + A.snowBelowData.PHASES[want - 1][0] + ')' : '') + '. ' + A.snowBelowData.PHASES[want - 1][1] + '.', 6); return true; };
const tick = (dt, X) => { const G = SG(), s = S(); if (!G || !s) return; const run = G.run && G.run(), mine = !!(run && run.R && run.R.id == 'stillness');
  if (!mine) { if (G.RS && G.RS.run && G.RS.run.id == 'stillness') G.RS.run = null;   /* the War Table must never offer to resume it */
    if (fighting) { fighting = false; const W2 = won; won = null; if (W2) A.snowBelow.bossWon(W2.secs, W2); else { const c = C(); setTimeout(() => { const WM = A._dbg && A._dbg.snow && A._dbg.snow().wm && A._dbg.snow().wm(); try { WM.adm.interior('enter', 'keep'); } catch (e) {} setTimeout(() => { try { A.snowBelow.adm.go('wbkitchen'); } catch (e) {} c.say('The Stillness sinks back down to wait. Next time you start at phase ' + Math.max(1, s.ph | 0) + '.', 6); }, 150); }, 200); } } return; }
  const B = X.boss && X.boss(); LB = B; if (!B || B.k != 'rb_stillness') return; const c = C(), p = X.p;
  if (want) { if (want > 1) { B.ph = want; B.hp = Math.floor(B.max*(1 - (want - 1)/B.phases)) - 1; if (run.cp) run.cp.ph = want; } want = 0; lastPh = B.ph; }
  if (B.ph > (s.ph | 0) && !s.won) { s.ph = B.ph; c.save(); }
  if (B.ph != lastPh) { if (lastPh && s.ret[1] && p.hp > 0) { p.hp = Math.min(p.max, p.hp + 1); c.say('Dipper’s cup: a sip from the well. +1 heart.', 2.5); } lastPh = B.ph; }
  if (s.ret[0] && !used.mitten && p.hp > 0 && p.hp < p.max/3) { used.mitten = 1; p.shieldT = Math.max(p.shieldT || 0, 3); c.say('Purl’s mitten: a knitted cloud wraps round you.', 3); }
  const pz = run.pz; if (pz && pz !== seenPz) { seenPz = pz; if (pz.kind == 'bells' && s.ret[2]) { pz.show = (pz.show || 0)*2 + .5; } if (pz.kind == 'braziers' && s.ret[3] && B.ph == 1 && pz.items[0]) pz.items[0].on = 1; if (pz.kind == 'rods' && s.ret[4]) { pz.t += 5; } }
  const cast = B.rd && B.rd.cast; if (cast && cast !== seenCast) { seenCast = cast; if (s.ret[5] && cast.eff != 'none' && !cast.noInt) cast.T *= 1.25; } };
const tune = () => (LB && LB.k == 'rb_stillness' && (LB.ph | 0) >= 8) ? 'kd_below' : 'kd_still';
// the win: snow-raids.js calls A.snowDealer.onWin(run, vic) for every raid victory
const hookWin = () => { const DL = A.snowDealer; if (!DL || DL._wbWin) return !!(DL && DL._wbWin); const w0 = DL.onWin; DL.onWin = (run, vic) => { try { w0(run, vic); } catch (e) { console.error(e); } if (run && run.R && run.R.id == 'stillness') { won = {secs:(vic && vic.secs) || (performance.now() - t0)/1000, deaths:run.deaths | 0}; if (vic && vic.loot) vic.loot.push({e:'◆', n:'The Stillness is beaten', c:'#ffd24a', big:1}); } }; DL._wbWin = 1; return true; };
if (!hookWin()) { let n = 0; const iv = setInterval(() => { if (hookWin() || ++n > 120) clearInterval(iv); }, 500); }
const HOOK = A.snowBelowHooks = A.snowBelowHooks || {tick:[], draw:[]}; HOOK.tick.push(tick);
A.snowBelowBoss = {R, start, active, tune, KIT:() => A.RAIDS.KIT.stillness, phases:() => A.RAIDS.KIT.stillness.fin.ph, adm:{kill:() => { const B = LB; if (B && B.k == 'rb_stillness') { B.hp = 0; return true; } return false; }, boss:() => LB, state:() => ({fighting, want, lastPh, used:{...used}})}};
})();
