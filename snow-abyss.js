// THE ABYSSAL DESCENT: rules, rewards and modifiers (the run itself uses the Endless Dungeon machinery in snow-raids.js, with run.abyss set).
// Rewards: floor 1 = 1,000 🔷 + 10,000 ❄, each floor ×4, paid straight in (no multipliers) and capped at 1e300 so nothing ever turns into Infinity/NaN.
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {};
const CAPN = 1e300, LB_CAP = 1000;   // leaderboard score cap (deepest floor): nobody realistically gets near floor 1000
const safe = v => (typeof v == 'number' && isFinite(v) && v >= 0) ? Math.min(v, CAPN) : (v === Infinity || v > CAPN ? CAPN : 0);
const pay = n => { n = Math.max(1, Math.floor(n) || 1); const lg = (n - 1)*Math.log10(4); if (lg + 4 > 299) return {frost:CAPN, flakes:CAPN}; const m = Math.pow(4, n - 1); return {frost:safe(Math.round(1000*m)), flakes:safe(Math.round(10000*m))}; };
// short big-number format: 999 · 12.3K · 4.5M · 7.8B · 1.2T · then 3.4e18
const fmt = v => { v = safe(Number(v)); if (v < 1000) return String(Math.round(v)); const U = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]; if (v >= 1e15) return v.toExponential(2).replace('e+', 'e'); for (const [d, u] of U) if (v >= d) { const x = v/d; return (x >= 100 ? Math.floor(x) : x >= 10 ? Math.floor(x*10)/10 : Math.floor(x*100)/100) + u; } return String(v); };
const lim = n => Math.max(50, 95 - 2*(n - 1));   // seconds per floor (no extensions, ever)
// every 10 floors one more modifier sticks for the rest of the run (seeded order per run)
const MODS = {noheal:'🚫 No healing', elite2:'⚔ Double elites', shields:'🛡 Enemy shields (+80% health)', shrink:'⭕ Shrinking rooms', dark:'🌑 Blackout'};
const modsAt = (n, seed) => { const k = Object.keys(MODS), out = []; let s = (seed | 0) || 7; const r = () => (s = (s*16807) % 2147483647)/2147483647; const pool = k.slice(); for (let i = 0; i < Math.floor((n - 1)/10); i++) { if (pool.length) out.push(pool.splice(Math.floor(r()*pool.length), 1)[0]); else out.push('shields'); } return out; };
const modTxt = ms => { const c = {}; ms.forEach(m => c[m] = (c[m] | 0) + 1); return Object.keys(c).map(m => MODS[m] + (c[m] > 1 ? ' ×' + c[m] : '')).join(' · '); };
// the player while in the Abyss: 15× damage taken, no 40% cap, one life, melee hits are telegraphed
const enter = p => { p.abyss = 1; p.dmgX = 15; p.noCap = 1; p.oneLife = 1; p.tele = 1; };
const exit = p => { p.abyss = 0; p.dmgX = 0; p.noCap = 0; p.oneLife = 0; p.tele = 0; };
// floor layout tweaks: darker and more twisted the deeper you go
const genTweak = (q, n, ms, r) => { if (q.c == 'M') return q; if (ms.includes('dark') || (n >= 3 && r() < Math.min(.7, .15 + n*.03))) q.tw = 'dark'; if (ms.includes('shrink') && (q.c == 'c' || q.c == 'E')) q.tw = 'shrink'; const NM = ['Sunless Hall', 'Drowned Stair', 'Hollow Vault', 'Black Ice Gallery', 'Whispering Pit', 'Starless Crypt', 'Frozen Throat', 'Echoing Deep', 'Lightless Nave', 'Shiver Chasm']; q.n = NM[Math.floor(r()*NM.length)]; return q; };
// enemies: more elites the deeper you go (two upgrades each: tougher AND faster attacks), shields multiply health
const foeTweak = (f, n, ms) => { if (f.ab) return; f.ab = 1; const sh = ms.filter(m => m == 'shields').length, eCh = Math.min(.7, .08 + .03*n)*(ms.includes('elite2') ? 2 : 1);
  let m = Math.pow(1.8, sh)*(1 + .06*(n - 1)); if (Math.random() < eCh && !f.boss) { f.elite = f.elite || 'abyss'; f.el2 = 'tough'; m *= 1.6; f.abE = 1; } f.max = Math.max(1, Math.round(f.max*m)); f.hp = f.max; };
const keep = {pay, fmt, lim, MODS, modsAt, modTxt, enter, exit, genTweak, foeTweak, safe, CAPN, LB_CAP,
  // titles for floors reached
  TITLES:[[5, 'Abyss Diver'], [10, 'Abyss Walker'], [15, 'Abyss Stalker'], [20, 'Abyssal Champion'], [25, 'Voidbreaker'], [30, 'Lord of the Abyss']]};
A.snowAbyss = keep; })();
