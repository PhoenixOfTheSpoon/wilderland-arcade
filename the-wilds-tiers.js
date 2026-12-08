// THE WILDS · tiers (the-wilds-tiers.js, build 25p). Jonah's 13 tiers, in his order (W.TIERS). His rules: "climbing a tier is really hard", and
// "every 3 milestones your class upgrades execpt for the 13th you upgrade there too" → your trade grows at tiers 3, 6, 9, 12 and 13.
// He asked for the feel of a progression story (slow gathering, then a hard breakthrough you can fail). Nothing here is taken from any book: the words and rules are the Wilds' own.
//   1. GLOW. Every enemy you put down leaves a little glow in your lamp. Each tier needs 2.2 times as much as the one before (60, 132, 290 ... about 770,000 for the last).
//   2. STEADY THE FLAME. With a full lamp, rest at a fire and press E again. A spark runs along a bar: press when it is inside the gold mark, several times in a row.
//      Each tier asks for one more catch, a faster spark and a smaller mark. Miss once and a quarter of your glow is gone (never a tier, never anything else).
//   3. Every tier: +5% damage. At tiers 3, 6, 9, 12, 13 the trade grows: +1 damage, and Warrior +4 reach, Archer +30 range, Tank +1 heart, Mage's bolt passes through one more enemy.
// EVERY number is a proposal for Jonah (MORNING-REPORT 142). Saved: S.tier (0 to 13), S.glow.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, UP = [3, 6, 9, 12, 13], MAX = 13;
  const need = t => Math.round(60*Math.pow(2.2, t - 1));           // glow to reach tier t
  const name = t => t > 0 ? W.TIERS[t - 1] : 'No tier';
  const ups = S => UP.filter(t => (S.tier | 0) >= t).length;
  const full = S => (S.tier | 0) < MAX && (S.glow | 0) >= need((S.tier | 0) + 1);
  const add = (S, n) => { if ((S.tier | 0) >= MAX) return false; const was = full(S); S.glow = Math.min(need((S.tier | 0) + 1), (S.glow | 0) + Math.max(0, Math.round(n))); return !was && full(S); };
  const dmg = S => 1 + .05*(S.tier | 0);
  const atk = S => { const a = Object.assign({}, (W.CLASSES[S.cls] || W.CLASSES.none).atk), u = ups(S); a.dmg += u; if (S.cls == 'warrior') a.reach += 4*u; if (S.cls == 'archer') a.range += 30*u; if (S.cls == 'mage') a.pierce = (a.pierce || 0) + u; return a; };
  const hearts = S => S.cls == 'tank' ? ups(S) : 0;
  // ---- steadying the flame ----
  let T = null;
  const rules = t => ({rounds:3 + t, speed:2.2 + .35*t, width:Math.max(.07, .26 - .015*t), time:6});
  const zone = () => { T.zc = .15 + Math.random()*.7; T.left = T.R.time; };
  const start = () => { const sh = W.sh, S = sh.S(); if (!full(S)) return false; const t = (S.tier | 0) + 1; T = {t, R:rules(t), n:0, ph:Math.random()*6, m:0, zc:.5, left:6, done:0}; zone(); sh.openP({k:'trial'}); return true; };
  const fail = why => { const sh = W.sh, S = sh.S(); S.glow = Math.floor((S.glow | 0)*.75); sh.save(); T = null; sh.closeP(); sh.say(why + ' A quarter of your glow is gone. Nothing else is lost.', 5); };
  const win = () => { const sh = W.sh, S = sh.S(); S.tier = T.t; S.glow = 0; S.hp = sh.maxHp(S); sh.save(); const grew = UP.includes(T.t); T = null; sh.closeP(); W.play.fx && W.play.fx(); sh.say('You are ' + name(S.tier) + '.' + (grew && S.cls != 'none' ? ' Your trade grows.' : ''), 6); };
  const press = c => { if (!T) return; if (c == 'me') return fail('You let the flame go.'); if (c != 'use' && c != 'jump' && c != 'hit') return; if (Math.abs(T.m - T.zc) <= T.R.width/2) { T.n++; if (T.n >= T.R.rounds) win(); else zone(); } else fail('The flame slipped.'); };
  const tick = dt => { if (!T) return; T.ph += dt*T.R.speed; T.m = (Math.sin(T.ph) + 1)/2; T.left -= dt; if (T.left <= 0) fail('You waited too long.'); };
  const draw = (g, t) => { if (!T) return; const sh = W.sh, F = sh.FONT, x0 = 70, w = 340, y = 132; g.fillStyle = 'rgba(29,26,24,.93)'; g.fillRect(40, 44, 400, 180); g.strokeStyle = '#f2c84b'; g.lineWidth = 1.5; g.strokeRect(40, 44, 400, 180);
    g.textAlign = 'center'; g.fillStyle = '#f2c84b'; g.font = '800 13px ' + F; g.fillText('STEADY THE FLAME: ' + name(T.t).toUpperCase(), 240, 66); g.fillStyle = '#efe6d6'; g.font = '10px ' + F; g.fillText('Press E (or tap) when the spark is inside the gold mark.', 240, 84); g.fillText('Catch ' + T.n + ' of ' + T.R.rounds + '.   One miss and a quarter of your glow is gone.', 240, 98);
    g.fillStyle = '#3d3631'; g.fillRect(x0, y, w, 16); g.fillStyle = '#f2c84b'; g.fillRect(x0 + (T.zc - T.R.width/2)*w, y, T.R.width*w, 16); g.strokeStyle = '#efe6d6'; g.strokeRect(x0, y, w, 16); g.fillStyle = '#fff'; g.fillRect(x0 + T.m*w - 2, y - 5, 4, 26); g.strokeStyle = '#1d1a18'; g.strokeRect(x0 + T.m*w - 2, y - 5, 4, 26);
    g.fillStyle = '#3d3631'; g.fillRect(x0, 162, w, 4); g.fillStyle = '#c8553a'; g.fillRect(x0, 162, w*Math.max(0, T.left/T.R.time), 4); for (let i = 0; i < T.R.rounds; i++) { g.fillStyle = i < T.n ? '#f2c84b' : '#5a4c40'; g.fillRect(240 - T.R.rounds*7 + i*14, 178, 10, 10); }
    sh.B(190, 198, 100, 20, 'Now (E)', () => press('use')); sh.B(350, 198, 80, 20, 'Give up (C)', () => press('me')); };
  W.tiers = {UP, MAX, need, name, ups, full, add, dmg, atk, hearts, rules, start, press, tick, draw, state:() => T};
})();
