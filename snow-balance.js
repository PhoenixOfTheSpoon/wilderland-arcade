// THE GREAT BALANCE: the Snow Kingdom's important numbers in one place (A.SB). Every system reads from here.
// Tune here, then run `node dev-tests/balance-sim.js` to see what it does to progression, income and fight lengths.
// Numbers marked FIXED are the user's own choices: don't change them (report problems instead).
(function(){ 'use strict'; const A = (typeof window != 'undefined' ? window : globalThis).Arcade = (typeof window != 'undefined' ? window : globalThis).Arcade || {};
A.SB = {
  // ---------- THREAT: follows your highest Gear Score (gs). Each tier multiplies enemies and loot ----------
  threat:{
    tiers:[['Calm', 0, '#9fe8ff'], ['Rising', 120, '#7fe08a'], ['Fierce', 250, '#F9BF01'], ['Savage', 400, '#ff9a3c'], ['Brutal', 550, '#FF4539'], ['Dire', 700, '#c04ae0'], ['Mythic', 900, '#ff6ad5'], ['Wilderland', 1200, '#ff5fd2']],   // [name, Gear Score needed, colour]
    bhp:[1, 1.2, 1.45, 1.75, 2.1, 2.5, 3, 3.6],     // boss health ×  (only used as the floor: real boss health comes from fight lengths below)
    bdm:[1, 1.1, 1.25, 1.4, 1.6, 1.8, 2.1, 2.4],    // boss damage ×
    fhp:[1, 1.08, 1.16, 1.26, 1.38, 1.5, 1.65, 1.8], // regular enemy health ×
    fdm:[1, 1, 1.1, 1.2, 1.3, 1.4, 1.55, 1.7],      // regular enemy damage ×
    spd:[1, 1.04, 1.08, 1.12, 1.16, 1.2, 1.25, 1.3], // enemy reaction speed ×
    elite:[0, .03, .06, .09, .12, .15, .18, .22],   // chance a regular enemy is an elite
    loot:[1, 1.1, 1.2, 1.35, 1.5, 1.7, 1.9, 2.2],   // Frost Crystal rewards ×
    // tiers past Wilderland (snow-fury.js): Gear Score needed, then Infinite II+ grows ×1.3 per tier
    beyond:[['Abyssal', 1500], ['Eclipse', 2000], ['Cataclysm', 2600], ['Godfrost', 3300], ['Eternal', 4100], ['Primordial', 4900], ['Infinite', 5500]], beyondGrow:1.3},
  // ---------- GEAR SCORE: per slot, the best piece: (grade + 1) × 20 × (1 + 0.15 × level) ----------
  gs:{perGrade:20, perLevel:.15, armWorkshop:15},
  // ---------- FIGHT LENGTHS (seconds) at matching Threat. Boss health = your hit strength when you reached this tier × hitsPerSec × seconds ----------
  // "matching Threat" = Threat follows your gear, so you are always at it. Better gear inside a tier = shorter fights; the next tier raises health again.
  fight:{hitsPerSec:1.6,   // average landed hits per second in a boss fight (throw cadence, charged throws, dodging, stagger windows, misses)
    sec:{region:180, keep:200, side:150, fake:180, dump:240, dump6:750, god:1500, lit:360, litFinal:1500, scorchedLord:300, raid:360, raidMini:150, calmScale:.5},   // calmScale: Calm Threat fights are half as long (new players)
    groups:{fake:['god1', 'god2', 'god3'], dump:['dump1', 'dump2', 'dump3', 'dump4', 'dump5'], dump6:['dump6'], god:['geckogod', 'geckogodR'], litFinal:['lit5']}},
  // ---------- FURY vs over-healing ----------
  fury:{fair:.35,        // healing up to 35% of max hearts per 10 s is fair
    maxMul:2.5,          // FIXED: Fury up to ×2.5 boss damage
    decay:7, buildPerRate:170, outhealBuild:12, outhealMinHearts:2, outhealShare:.8, healCut:.9, strikeStill:4, strikeStillFury:2.5},
  hitCap:.4,             // FIXED: no hit over 40% of max hearts (outside the Abyssal Descent)
  // ---------- GEAR: forging, levels, fusing ----------
  gear:{forgeBase:180,   // Frost Crystals per forge up to Legendary (was 25: progression was ~8× too fast, see the balance report)
    forgeGrow:2.2,       // Forge Max: ×2.2 per grade above Legendary
    randShare:.35,       // "random up to max" mode costs 35% of the max-grade price
    lvFrost:30, lvFlakes:250,   // + level n (was 1 🔷 / 40 ❄) of a grade-r piece costs n×(r+1)×lvFrost 🔷 and n×(1+r)×lvFlakes ❄
    fuse:3, pureFuse:9, phoenixFusingOnly:[18, 20],   // FIXED: Phoenix +10 to +12 are fusing-only
    salvage:.2},         // salvage (if added) gives back at most 20% of a forge price: always below forge cost
  // ---------- BASE ROOMS ----------
  rooms:{frostBase:30, flakesBase:900,   // (was 8 / 400)
    tierFrost:.6, growAfter3:1.6, forgeMaxDoubling:2},
  // ---------- REWARDS ----------
  rewards:{killFlakes:[3, 8], eliteFrost:1, chestFlakes:[25, 60], chestFrost:[3, 8],   /* was 1–3: exploring paid almost nothing */ jobFrost:20, jobFrostPerTier:4, jobFlakes:600, regionBossFrost:15, regionBossFrostStep:5, keepFrost:120, keepFrostPerTier:40, scorchedKeepFrost:400,
    endlessFrost:10, endlessFlakes:250, endlessGrow:1.12},   // (was ×1.3 per floor: deep runs out-earned everything else ~10×)   // Endless Dungeon floor n pays endlessFrost × endlessGrow^(n−1)
  // ---------- SINKS (where Frost Crystals and snowflakes go) ----------
  quill:{perTile:6, life:20, maxLen:5, refill:10, drop:12, base:100, perLv:25},   /* THE UNMAPPED · the Cartographer's Quill: ink per tile drawn, seconds a drawing lasts, longest stroke (tiles), ink/s near a Guild camp, the last-drop floor, ink at level 0, + per upgrade level */
  shady:{summon:5000,   /* snowflakes to call the Shady Dude to the Supply Post (user, Nov 30) */ frost:50000, flakes:5e6, grow:2, removeX:3, bless:.25, maxBless:5,   /* user, Nov 30: all 5 blessings can be won; then deals close */ capX:64,   /* user, Nov 30: the price stops doubling at ×64 */ curseCap:.5, every:[480, 720], stay:90},   // the Shady Dude: a deal is a gamble (25% blessing / 75% curse), each deal doubles the price, removing one costs ×3 what you paid
  sinks:{travelFlakes:60, travelFlakesPerTile:6, travelFrostPerTile:.02,   // waystone fast travel: grows with distance
    repairFrost:40, repairFlakesPerTier:3000},
  // Frontier region maps (Cartographers' Guild): price by distance band from the Heartland (near / middle / far); each Map Room level takes 3% off (max 30%)
  maps:{frost:[150, 400, 900], flakes:[20000, 60000, 150000], roomCut:.03, roomMax:.3, quest:{frost:[40, 70, 110], xp:[150, 260, 400]}},                                  // repairing a damaged outpost (keeps)
  // ---------- FIXED by the user (here for reference only) ----------
  fixed:{abyss:{frost:1000, flakes:10000, perFloor:4, dmg:15, timeUpgrades:false, lives:1}, groupRaids:{hp:[3, 4, 5], rewards:10}, arena:{equalStats:true, classPoints:10}, knockout:{hearts:.5, bossToPhaseTop:true}, heartCap:false}
};
// helpers every system uses
A.SB.fightSec = (k, B) => { const F = A.SB.fight, G = F.groups; for (const g in G) if (G[g].includes(k)) return F.sec[g];
  if (B && B.rd) return /^rm_/.test(k) ? F.sec.raidMini : F.sec.raid; if (B && B.lit) return F.sec.lit; if (/^ks_/.test(k)) return F.sec.scorchedLord; if (/^kl_/.test(k)) return F.sec.keep; if (/^sq_/.test(k)) return F.sec.side; if (/^r_/.test(k)) return F.sec.raid; return F.sec.region; };
A.SB.gearScore = pieces => pieces.reduce((a, it) => a + (it.rar + 1)*A.SB.gs.perGrade*(1 + A.SB.gs.perLevel*(it.lv || 0)), 0);
A.SB.forgeCost = r => r <= 5 ? A.SB.gear.forgeBase : Math.round(A.SB.gear.forgeBase*Math.pow(A.SB.gear.forgeGrow, r - 5));
A.SB.travelFee = tiles => ({flakes:Math.round(A.SB.sinks.travelFlakes + A.SB.sinks.travelFlakesPerTile*tiles), frost:Math.floor(A.SB.sinks.travelFrostPerTile*tiles)});
})();
