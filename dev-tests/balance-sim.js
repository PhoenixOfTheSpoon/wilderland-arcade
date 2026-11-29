// THE GREAT BALANCE: a simple simulator of a typical player, using the numbers in snow-balance.js.
// Run: node dev-tests/balance-sim.js   (prints income per activity, hours to each Threat tier, gear over time, fight lengths, knockouts)
// It is a MODEL: the assumptions about how a player spends an hour are printed at the top so they can be argued with.
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = {window:{Arcade:{}}, Math, console}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'snow-balance.js'), 'utf8'), ctx);
const SB = ctx.window.Arcade.SB; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); const ks = k.split('.'); let o = SB; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = +v; });
const T = SB.threat, RW = SB.rewards, G = SB.gear;
const ASSUME = {kpm:5, minFight:28, chestPerH:5, chestsTotal:340, arcadeFlakesPerH:60000, jobsPerH:3, raidPerH:1.2, raidFrost:90, endlessMinPerH:8, sideQ:60, sideFrost:70, bossOnce:30, bossFrostAvg:45, rate:SB.fight.hitsPerSec};
const tierOf = gs => { let i = 0; T.tiers.forEach((t, j) => { if (gs >= t[1]) i = j; }); T.beyond.forEach(([n, g2], j) => { if (gs >= g2) i = T.tiers.length + j; }); return i; };
const tierName = i => i < T.tiers.length ? T.tiers[i][0] : (T.beyond[i - T.tiers.length] || ['Infinite'])[0];
const loot = i => i < T.loot.length ? T.loot[i] : T.loot[T.loot.length - 1]*Math.pow(1.15, i - T.loot.length + 1);
const forgeRoll = fl => { if (!fl) return 0; const r1 = Math.min(5, 1 + Math.floor(fl/3)), r2 = Math.min(5, 1 + fl); return r1 + Math.floor(Math.random()*(r2 - r1 + 1)); };
const roomCost = (lv, tier, mul = 1) => ({frost:Math.round(SB.rooms.frostBase*(lv + 1)*(1 + tier*SB.rooms.tierFrost)*Math.pow(SB.rooms.growAfter3, Math.max(0, lv - 3))*mul), flakes:Math.round(SB.rooms.flakesBase*(lv + 1)*(tier + 1)*Math.pow(SB.rooms.growAfter3, Math.max(0, lv - 3))*mul)});
const TIER_COST = [null, {frost:40, flakes:2000}, {frost:120, flakes:8000}, {frost:300, flakes:25000}]; for (let i = 4; i <= 11; i++) TIER_COST.push({frost:TIER_COST[i - 1].frost*2.5, flakes:TIER_COST[i - 1].flakes*2.5});
const SL = ['gloves', 'boots', 'hat', 'scarf', 'pack'];
function run(seed) { let s = seed; Math.random = () => (s = (s*16807) % 2147483647)/2147483647;
  const P = {frost:0, flakes:0, fl:0, fmx:0, base:0, lv:1, sk:0, gear:{}, chests:0, side:0, bosses:0, firstPhx:null};
  SL.forEach(sl => P.gear[sl] = {best:{r:0, lv:0}, spare:{}});
  const gsOf = () => Math.round(SL.reduce((a, sl) => a + (P.gear[sl].best.r + 1)*SB.gs.perGrade*(1 + SB.gs.perLevel*P.gear[sl].best.lv), 0));
  const arm = () => (1 + .08*P.sk)*(1 + .08*P.fl)*(1 + .12*SL.reduce((a, sl) => { const b = P.gear[sl].best; return a + (b.r >= 21 ? 13 : 1 + b.r*.5)*(1 + .15*b.lv); }, 0));
  const income = {}, add = (k, f, n) => { income[k] = income[k] || {f:0, n:0}; income[k].f += f; income[k].n += n; P.frost += f*.5; P.room = (P.room || 0) + f*.5; P.flakes += n; P.incM = (P.incM || 0) + f; };   // a typical player puts half into rooms, half into gear
  const reach = {}, armT = {}, gearAt = {}, ttk = [];
  const give = (sl, r) => { const g = P.gear[sl]; if (r > g.best.r || (r == g.best.r && false)) { if (g.best.r >= 0) g.spare[g.best.r] = (g.spare[g.best.r] || 0) + 1; g.best = {r, lv:0}; } else g.spare[r] = (g.spare[r] || 0) + 1;
    for (let k = 0; k < 20; k++) { if ((g.spare[k] || 0) >= SB.gear.fuse) { g.spare[k] -= SB.gear.fuse; const nr = k + 1; if (nr > g.best.r) { g.spare[g.best.r] = (g.spare[g.best.r] || 0) + 1; g.best = {r:nr, lv:0}; } else g.spare[nr] = (g.spare[nr] || 0) + 1; } }
    if (P.firstPhx == null && g.best.r >= 8) P.firstPhx = h; };
  let h = 0;
  for (h = 0; h < 400; h += 1/60) { const t2 = tierOf(gsOf()); if (reach[t2] == null) { reach[t2] = h; armT[t2] = arm(); }
    const L = loot(t2), ft = Math.min(8, 1 + Math.floor(h/12)), min = 1/60;   // regions get harder (region tier) as you go further out
    // ---- one minute of a typical hour ----
    const fight = ASSUME.minFight/60, kills = ASSUME.kpm*fight;
    add('fighting (kills, elites)', kills*(T.elite[Math.min(t2, 7)] || .22)*(1 + t2)*L, kills*(RW.killFlakes[0] + RW.killFlakes[1])/2*ft);
    if (P.chests < ASSUME.chestsTotal) { const n = ASSUME.chestPerH/60; P.chests += n; add('exploring (chests)', n*(RW.chestFrost[0] + RW.chestFrost[1])/2*ft*L, n*(RW.chestFlakes[0] + RW.chestFlakes[1])/2*ft); if (Math.random() < n*(.25 + .1*ft)) give(SL[Math.floor(Math.random()*5)], Math.max(0, ft - 2)); }
    add('other arcade games (snowflakes)', 0, ASSUME.arcadeFlakesPerH/60);
    add('village jobs', ASSUME.jobsPerH/60*(RW.jobFrost + RW.jobFrostPerTier*ft)*L, ASSUME.jobsPerH/60*RW.jobFlakes);
    if (P.side < ASSUME.sideQ && h > 1) { const n = 1.2/60; P.side += n; add('side quests', n*ASSUME.sideFrost*L, n*3000); }
    if (P.bosses < ASSUME.bossOnce) { const n = .6/60; P.bosses += n; add('bosses + keeps (first wins)', n*ASSUME.bossFrostAvg*L, n*4000); if (Math.random() < n) give(SL[Math.floor(Math.random()*5)], Math.min(5, 2 + Math.floor(h/15))); }
    if (h > 8) add('raids', ASSUME.raidPerH/60*ASSUME.raidFrost*(1 + Math.min(3, Math.floor(h/30)))*L, ASSUME.raidPerH/60*3000);
    if (h > 5) { const fl = Math.min(25, 3 + Math.floor(h/8)); let e = 0; for (let n = 1; n <= fl; n++) e += RW.endlessFrost*Math.pow(RW.endlessGrow, n - 1); add('Endless Dungeon', ASSUME.endlessMinPerH/60/20*e, 0); }
    if (Math.abs(h*60 - Math.round(h*60)) < 1e-6 && Math.round(h*60) % 60 == 0) { P.inc = (P.incM || 0); P.incM = 0; }   // last hour's Frost Crystal income
    if (Math.random() < min*2) P.lv++; if (Math.random() < min*1.2 && P.sk < 15) P.sk++;
    // ---- spending (greedy: whatever raises Gear Score most per Frost Crystal) ----
    for (let k = 0; k < 6; k++) { if ((P.room || 0) > 0 && P.fl >= 12 && P.fmx >= 12) { P.frost += P.room; P.room = 0; } const base = P.base;
      const nextBase = TIER_COST[base + 1]; if (nextBase && P.room >= nextBase.frost && P.flakes >= nextBase.flakes && P.fl >= 3*base) { P.room -= nextBase.frost; P.flakes -= nextBase.flakes; P.base++; continue; }
      const fc = roomCost(P.fl, base); if (P.fl < 12 && P.room >= fc.frost && P.flakes >= fc.flakes) { P.room -= fc.frost; P.flakes -= fc.flakes; P.fl++; continue; }
      const mc = roomCost(P.fmx, base, 3*Math.pow(SB.rooms.forgeMaxDoubling, P.fmx + 1)); if (P.fl >= 8 && P.fmx < 12 && P.room >= mc.frost && P.flakes >= mc.flakes) { P.room -= mc.frost; P.flakes -= mc.flakes; P.fmx++; continue; }
      const lo = SL.slice().sort((a, b) => (P.gear[a].best.r + 1)*(1 + .15*P.gear[a].best.lv) - (P.gear[b].best.r + 1)*(1 + .15*P.gear[b].best.lv))[0], b = P.gear[lo].best;
      const lvC = {frost:Math.ceil(G.lvFrost*(b.lv + 1)*(b.r + 1)), flakes:Math.ceil(G.lvFlakes*(b.lv + 1)*(1 + b.r))};
      const maxR = P.fmx ? 5 + Math.min(12, P.fmx) : 5, fr = P.fmx ? Math.min(maxR, Math.max(5, b.r)) : null, fcost = fr != null ? SB.forgeCost(fr) : SB.gear.forgeBase;
      const spend = P.frost;   // rooms come from their own pot
      if (b.lv < 10 && spend >= lvC.frost && P.flakes >= lvC.flakes && (lvC.frost < fcost*1.5 || b.r >= 5 || b.r >= maxR)) { P.frost -= lvC.frost; P.flakes -= lvC.flakes; b.lv++; continue; }
      if (spend >= fcost) { P.frost -= fcost; give(lo, fr != null ? fr : forgeRoll(P.fl)); continue; }
      break; }
    const gs = gsOf(); if (Math.abs(h - Math.round(h)) < 1/120 && [1, 5, 10, 20, 35, 50, 75, 100, 150, 200].includes(Math.round(h))) gearAt[Math.round(h)] = {gs, tier:tierName(tierOf(gs)), grades:SL.map(sl => P.gear[sl].best.r + '+' + P.gear[sl].best.lv).join(' '), forge:P.fl, forgeMax:P.fmx, frost:Math.round(P.frost)};
    if (tierOf(gs) >= 14) break; }
  return {reach, income, hours:h, armT, gearAt, firstPhx:P.firstPhx, arm};
}
const R = run(12345);
console.log('ASSUMPTIONS (per hour of play):', JSON.stringify(ASSUME));
console.log('\nHOURS TO EACH THREAT TIER (targets: Fierce ~5 · Brutal ~20 · Mythic ~50 · Wilderland ~100)');
Object.keys(R.reach).sort((a, b) => a - b).forEach(i => console.log('  ' + tierName(+i).padEnd(11) + ' ' + R.reach[i].toFixed(1) + ' h'));
console.log('\nFIRST PHOENIX PIECE: ' + (R.firstPhx == null ? 'never in this run' : R.firstPhx.toFixed(1) + ' h') + ' (target: around Mythic)');
console.log('\nFROST CRYSTALS / SNOWFLAKES PER HOUR, by activity (averaged over the run)');
Object.entries(R.income).sort((a, b) => b[1].f - a[1].f).forEach(([k, v]) => console.log('  ' + k.padEnd(28) + ' ' + Math.round(v.f/R.hours).toString().padStart(6) + ' 🔷/h  ' + Math.round(v.n/R.hours).toString().padStart(8) + ' ❄/h'));
console.log('\nGEAR OVER TIME (grade+level per slot; 5 Legendary, 8 Phoenix, 9..20 Phoenix +1..+12)');
Object.entries(R.gearAt).forEach(([hh, g]) => console.log('  ' + (hh + 'h').padEnd(5) + ' GS ' + String(g.gs).padStart(5) + ' ' + g.tier.padEnd(11) + ' ' + g.grades + ' · forge ' + g.forge + ' · forge max ' + g.forgeMax));
console.log('\nFIGHT LENGTHS at matching Threat (target seconds; first fight in a tier → just before the next tier)');
const tiersR = Object.keys(R.reach).map(Number).sort((a, b) => a - b);
for (const [nm, sec] of Object.entries({region:SB.fight.sec.region, raid:SB.fight.sec.raid, fake:SB.fight.sec.fake, dump6:SB.fight.sec.dump6, 'Gecko God':SB.fight.sec.god, 'Lit finale':SB.fight.sec.litFinal})) {
  const ends = tiersR.slice(1).map((t, j) => (sec*R.armT[tiersR[j]]/R.armT[t]/60).toFixed(1)); console.log('  ' + nm.padEnd(11) + ' ' + (sec/60).toFixed(1) + ' min when you reach a tier → ' + (ends.length ? Math.min(...ends.map(Number)).toFixed(1) + '–' + Math.max(...ends.map(Number)).toFixed(1) : '?') + ' min just before the next'); }
console.log('\nKNOCKOUTS: with every attack telegraphed (≥0.6 s) and the 40% cap, a player who dodges 85% of boss attacks takes about ' + Math.round(.15*60/2.4) + ' hits per minute; at 2 hearts per hit that is a knockout every ~' + (1/(Math.round(.15*60/2.4)*2/20)).toFixed(1) + ' min at 20 hearts without healing (Fury stops healing from out-pacing it).');
