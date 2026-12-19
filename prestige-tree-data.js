// PRESTIGE-TREE-DATA (27m, stage 1): the shape of the Giant Prestige Tree. Data only. Spec: specs/prestige-tree.md.
// RAR  = the arcade's own 8 rarities (ids as in prizes2.js) with the Diamond Star cost of a NEW node and how many are planned.
//        Jonah: the whole tree spans 1,000,000 Diamond Stars (1 star per 10 Rebirths, so Rebirth ten million finishes it).
//        The 22 old nodes keep their old prices (58 stars in all); the new nodes make up the rest: plan x cost + 58 = 1,000,000.
// BOUGHS = the ten boughs; `old` = the old branch that becomes the first nodes of that bough.
// OLD  = for each old node: its bough and the rarity it is DRAWN as (its price and effect do not change).
// NODES = the new nodes. A node is only added together with its working effect and a test (no placeholders).
//        {id, b: bough, r: rarity id, req: id of the node it grows from, n: name, d: what it does, fx: {key: value}}
// VAL  = how a new effect key combines over owned nodes: 'mul' | 'add' | 'max' | 'flag' (default 'add').
(function () {
  window.WLTreeData = {
    // 28h (stage B of "make it way bigger"): 578 new nodes + 22 old = 600. The PRICES did not change (bought nodes keep their price); only how many of each rarity are planned:
    // 130x5 + 178x25 + 105x150 + 110x1,000 + 45x6,000 + 5x30,000 + 1x80,000 + 4x92,273 = 999,942, + 58 for the old nodes = 1,000,000.
    RAR:[{id:'common', cost:5, plan:130}, {id:'uncommon', cost:25, plan:178}, {id:'rare', cost:150, plan:105}, {id:'epic', cost:1000, plan:110},
      {id:'legendary', cost:6000, plan:45}, {id:'mythic', cost:30000, plan:5}, {id:'cosmic', cost:80000, plan:1}, {id:'wild', cost:92273, plan:4},
      // 37r THE BEYOND (Jonah, Dec 18: new node rarities above Wilderland, in this order: "Dark, Celestial, Indicridculum, Solid, and finally Avenwood"; his
      // spelling is kept). He gave no prices, and his standing word on prices is "make it cost what you want": 150,000 x 4 + 300,000 x 3 + 750,000 x 2 +
      // 2,000,000 + 4,000,000 = 9,000,000 stars for 11 nodes, so the WHOLE tree is 10,000,000 stars (Rebirth one hundred million). beyond:1 keeps them OUT of
      // planTotal(), which stays the 1,000,000 of the main tree (many tests and the scheduled builder hold it there); WLTree.beyondTotal() is their sum.
      /* 38i Jonah, Dec 19: "5 dark 4 celestial 3 Indicridculum 2 solid and 1 avenwood" = 15 nodes, 12,200,000 stars */ {id:'dark', cost:150000, plan:5, beyond:1}, {id:'celestial', cost:300000, plan:4, beyond:1}, {id:'indicridculum', cost:750000, plan:3, beyond:1}, {id:'solid', cost:2000000, plan:2, beyond:1}, {id:'avenwood', cost:4000000, plan:1, beyond:1}],
    BOUGHS:[{k:'roots', n:'Roots', old:'head'}, {k:'auto', n:'Automation', old:'auto'}, {k:'mach', n:'Machines', old:'mach'}, {k:'combo', n:'Combos'}, {k:'luck', n:'Luck and Critters', old:'luck'},
      {k:'prize', n:'Prizes'}, {k:'stars', n:'Rebirth and Stars', old:'tix'}, {k:'pets', n:'Pets and Home'}, {k:'learn', n:'Learning', old:'learn'}, {k:'crown', n:'Crown'}],
    OLD_RAR:['common', 'uncommon', 'rare', 'epic'],   // an old node's tier 0-3 is drawn as this rarity
    NODES:[
      // ROOTS (27r): head starts. Effects in prestige-tree-fx.js (they act on the Rebirth patch). All four are 'max' keys: the biggest one you own counts.
      {id:'root_tools1', b:'roots', r:'common',   req:'head1',       n:'Tool Shed',  d:'From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 2, not only the Ticket Booster', fx:{toolLv:2}},
      {id:'root_keep1',  b:'roots', r:'uncommon', req:'root_tools1', n:'Deep Roots', d:'From your next Rebirth: keep 10% of every Arcade Expansion level through a Rebirth', fx:{keepExp:10}},
      {id:'root_tools2', b:'roots', r:'rare',     req:'root_tools1', n:'Workbench',  d:'From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 6', fx:{toolLv:6}},
      {id:'root_keep2',  b:'roots', r:'epic',     req:'root_keep1',  n:'Taproot',    d:'From your next Rebirth: keep 25% of every Arcade Expansion level through a Rebirth', fx:{keepExp:25}},
      // AUTOMATION (27s). pick = a choice shown on the node's card once owned: {k: profile field, label, opts: [[value, text]] or 'games' = pick a machine}
      {id:'auto_plan', b:'auto', r:'rare', req:'over1', n:'Rebirth Planner', d:'Choose a target: Auto Rebirth waits until your tickets pay for that many Rebirths in a row, then Overflow does them all at once. Rebirth now still works any time', fx:{rbPlan:1},
        pick:{k:'rbTarget', label:'Auto Rebirth waits for', opts:[[1, '1 Rebirth (no waiting)'], [5, '5 in a row'], [10, '10 in a row'], [25, '25 in a row'], [50, '50 in a row'], [100, '100 in a row']]}},
      // MACHINES (27t). Effects in prestige-tree-fx.js (they multiply into WLE.ptGame, the per-machine hook the ticket maths already uses).
      {id:'mach_mast', b:'mach', r:'uncommon', req:'fav1', n:'Machine Mastery', d:'Every machine earns mastery from the runs you finish on it: a level at 5, 15, 40, 100 and 250 runs. Each level is +10% tickets on that machine. Runs you already finished count', fx:{mastery:1}},
      {id:'mach_fav2', b:'mach', r:'epic', req:'mach_mast', n:'Second Favorite', d:'Choose a second favorite machine. It gets the same bonus as your first', fx:{fav2:1}, pick:{k:'ptFav2', label:'Second favorite machine', opts:'games'}},
      // COMBOS (27u): three rule changes for the combo meter (P.combo = {g: last machine, n, t}). No old nodes on this bough, so the first grows from the trunk.
      {id:'combo_keep', b:'combo', r:'common',   req:null,         n:'Warm Embers', d:'Your combo is no longer lost when you Rebirth', fx:{comboKeep:1}},
      {id:'combo_long', b:'combo', r:'uncommon', req:'combo_keep', n:'Long Fuse',   d:'Your combo stays warm for 15 minutes between runs instead of 5', fx:{comboWarm:3}},
      {id:'combo_same', b:'combo', r:'rare',     req:'combo_long', n:'Encore',      d:'Playing the same machine twice in a row no longer drops your combo to 1. It holds where it was (it still only grows on a different machine)', fx:{comboHold:1}},
      // PRIZES (27v): capsule rules. Both only re-use the arcade's own capsule roll, so a capsule still NEVER gives Cosmic or Wilderland.
      {id:'prize_fresh', b:'prize', r:'common',   req:null,          n:'Fresh Eyes',   d:'When a capsule would give a prize you already own, it rolls one more time. If the second prize is new to you and at least as rare, you get that one instead', fx:{capFresh:1}},
      {id:'prize_pity',  b:'prize', r:'uncommon', req:'prize_fresh', n:'Kind Machine', d:'Every 25th capsule you open is Epic or better', fx:{capPity:1}},
      // LUCK AND CRITTERS (27z): two rules for the golden critter. Effects in prestige-tree-fx.js (they watch the critter on the page and use WLE.spawnCritter).
      {id:'luck_back', b:'luck', r:'common', req:'combo1',    n:'Come Back',  d:'A golden critter you miss comes back once, 20 seconds later', fx:{critBack:1}},
      {id:'luck_pair', b:'luck', r:'rare',   req:'luck_back', n:'Two by Two', d:'When you catch a golden critter, a second one runs by right after. The second one does not bring a third', fx:{critPair:1}},
      {id:'luck_shield', b:'luck', r:'uncommon', req:'luck_back', n:'Streak Shield', d:'Missing ONE day no longer breaks your login streak: it carries on when you come back the day after. Missing two days in a row still starts it again', fx:{streakShield:1}}
    ],
    VAL:{toolOne:'max', comboWarmMin:'max', comboFavH:'max', capPityCut:'max', capFreshN:'max', critFast:'max', critBackN:'max', critPairN:'max', streakDays:'max', mastCap:'max', mastFavX:'max', fav3:'flag', favDaily:'flag', rbMax:'max', toolLv:'max', keepExp:'max', rbPlan:'flag', mastery:'flag', fav2:'flag', comboKeep:'flag', comboWarm:'mul', comboHold:'flag', capFresh:'flag', capPity:'flag', critBack:'flag', critPair:'flag', streakShield:'flag'}
  };
// ---- 28h CHAINS (stage B): each mechanic above grows into a chain. Every link makes the SAME rule stronger and names its exact value; some chains fork. ----
// chain(bough, start node, key, [[id, rarity, name, value, text]...]) : each link grows from the one before it. All these keys are 'max' (the strongest link you own counts).
(function () { const D = window.WLTreeData, add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d, extra]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); };
  const NR = 'From your next Rebirth: ', ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  // ROOTS · Workshop head start, after Workbench (Lv 6)
  add('roots', 'root_tools2', 'toolLv', [['root_tools3', 'rare', 'Tool Wall', 8, NR + 'start every Rebirth with EVERY Workshop upgrade at Lv 8'], ['root_tools4', 'epic', 'Machine Shop', 10, NR + 'start every Rebirth with EVERY Workshop upgrade at Lv 10'], ['root_tools5', 'epic', 'Foundry', 12, NR + 'start every Rebirth with EVERY Workshop upgrade at Lv 12'],
    ['root_tools6', 'epic', 'Iron Works', 15, NR + 'start every Rebirth with EVERY Workshop upgrade at Lv 15'], ['root_tools7', 'legendary', 'Great Forge', 20, NR + 'start every Rebirth with EVERY Workshop upgrade at Lv 20'], ['root_tools8', 'legendary', 'Heart of the Forge', 25, NR + 'start every Rebirth with EVERY Workshop upgrade at Lv 25']]);
  // ROOTS · fork from Workbench: the one-time Workshop upgrades (the ones you buy once) are kept
  add('roots', 'root_tools2', 'toolOne', [['root_one1', 'rare', 'Keepsake', 1, NR + 'the one-time Workshop upgrades you own on your FAVORITE machine are kept through a Rebirth'], ['root_one2', 'legendary', 'Heirlooms', 2, NR + 'the one-time Workshop upgrades you own on EVERY machine are kept through a Rebirth']]);
  // ROOTS · Arcade Expansion levels kept, after Taproot (25%)
  add('roots', 'root_keep2', 'keepExp', [['root_keep3', 'epic', 'Root Web', 30, NR + 'keep 30% of every Arcade Expansion level through a Rebirth'], ['root_keep4', 'epic', 'Old Growth', 35, NR + 'keep 35% of every Arcade Expansion level through a Rebirth'], ['root_keep5', 'epic', 'Bedrock Roots', 40, NR + 'keep 40% of every Arcade Expansion level through a Rebirth'],
    ['root_keep6', 'legendary', 'Stone Roots', 45, NR + 'keep 45% of every Arcade Expansion level through a Rebirth'], ['root_keep7', 'legendary', 'World Roots', 50, NR + 'keep HALF of every Arcade Expansion level through a Rebirth']]);
  // COMBOS · warm time, after Long Fuse (15 minutes)
  const WM = [[20, 'common', 'Slow Burn'], [30, 'uncommon', 'Banked Coals'], [45, 'uncommon', 'Hearth'], [60, 'rare', 'Night Fire'], [90, 'rare', 'Kiln'], [120, 'epic', 'Furnace'], [180, 'epic', 'Ever Ember'], [240, 'legendary', 'Sun Stone']];
  add('combo', 'combo_long', 'comboWarmMin', WM.map(([m, r, n], i) => ['combo_warm' + (i + 1), r, n, m, 'Your combo stays warm for ' + (m < 60 ? m + ' minutes' : m == 60 ? '1 hour' : m % 60 ? '1 hour 30 minutes' : m/60 + ' hours') + ' between runs']));
  // COMBOS · fork from Banked Coals: far longer, but only while your last run was on your favorite machine
  add('combo', 'combo_warm2', 'comboFavH', [['combo_fav1', 'rare', 'Home Fire', 6, 'While your last run was on your FAVORITE machine, your combo stays warm for 6 hours'], ['combo_fav2', 'epic', 'Hearth Keeper', 12, 'While your last run was on your FAVORITE machine, your combo stays warm for 12 hours'], ['combo_fav3', 'legendary', 'Eternal Hearth', 24, 'While your last run was on your FAVORITE machine, your combo stays warm for a whole day']]);
  // PRIZES · Kind Machine comes sooner (every 25th capsule at the start)
  const PT = [[23, 'uncommon', 'Kinder Machine'], [21, 'uncommon', 'Soft Gears'], [19, 'rare', 'Warm Gears'], [17, 'rare', 'Gentle Claw'], [15, 'epic', 'Lucky Chute'], [13, 'epic', 'Golden Chute'], [11, 'legendary', 'Generous Machine'], [10, 'legendary', 'Kindest Machine']];
  add('prize', 'prize_pity', 'capPityCut', PT.map(([n, r, nm], i) => ['prize_pity' + (i + 2), r, nm, 25 - n, 'Every ' + ord(n) + ' capsule you open is Epic or better (it was every ' + ord(i ? PT[i - 1][0] : 25) + ')']));
  // PRIZES · fork from Fresh Eyes: more extra rolls for a prize you already own
  add('prize', 'prize_fresh', 'capFreshN', [['prize_fresh2', 'uncommon', 'Second Look', 2, 'A capsule that would give a prize you already own rolls up to 2 more times (it was 1). The first roll that is new to you and at least as rare is kept'],
    ['prize_fresh3', 'rare', 'Sharp Eyes', 3, 'A capsule that would give a prize you already own rolls up to 3 more times'], ['prize_fresh4', 'epic', 'Collector\'s Eye', 4, 'A capsule that would give a prize you already own rolls up to 4 more times']]);
  // LUCK · Come Back returns sooner (20 seconds at the start)
  const CW = [[17, 'common', 'Quick Return'], [14, 'uncommon', 'Short Wait'], [11, 'uncommon', 'Shortcut'], [8, 'rare', 'Hurry Back'], [5, 'epic', 'Right Back']];
  add('luck', 'luck_back', 'critFast', CW.map(([sec, r, n], i) => ['luck_fast' + (i + 1), r, n, 20 - sec, 'A golden critter you miss comes back after ' + sec + ' seconds (it was ' + (i ? CW[i - 1][0] : 20) + ')']));
  // LUCK · fork: a missed critter gets more than one return
  add('luck', 'luck_fast1', 'critBackN', [['luck_again1', 'rare', 'Third Chance', 2, 'A golden critter you keep missing comes back up to 2 times (it was once)'], ['luck_again2', 'epic', 'Stubborn Critter', 3, 'A golden critter you keep missing comes back up to 3 times']]);
  // LUCK · Two by Two grows: catch the extra one and another follows
  add('luck', 'luck_pair', 'critPairN', [['luck_pair2', 'epic', 'Three by Three', 2, 'Catch the second golden critter and a third runs by. The third does not bring a fourth'], ['luck_pair3', 'legendary', 'Critter Parade', 3, 'Catch the third golden critter and a fourth runs by. The fourth is the last']]);
  // LUCK · Streak Shield covers more missed days in a row
  add('luck', 'luck_shield', 'streakDays', [['luck_shield2', 'rare', 'Long Weekend', 2, 'Missing up to 2 days in a row no longer breaks your login streak (it was 1)'], ['luck_shield3', 'rare', 'Short Trip', 3, 'Missing up to 3 days in a row no longer breaks your login streak'],
    ['luck_shield4', 'epic', 'Holiday', 5, 'Missing up to 5 days in a row no longer breaks your login streak'], ['luck_shield5', 'legendary', 'Long Journey', 7, 'Missing up to a whole week no longer breaks your login streak']]);
  // MACHINES · Machine Mastery goes past Lv 5 (each level is still +10% tickets on that machine)
  const MC = [[600, 'rare', 'Journeyman'], [1500, 'epic', 'Expert'], [4000, 'epic', 'Virtuoso'], [10000, 'legendary', 'Grand Master'], [25000, 'legendary', 'Living Legend']];
  add('mach', 'mach_mast', 'mastCap', MC.map(([runs, r, n], i) => ['mach_cap' + (i + 1), r, n, i + 1, 'Machine Mastery can reach Lv ' + (6 + i) + ' on a machine, at ' + runs.toLocaleString('en-US') + ' finished runs']));
  // MACHINES · fork: your favorite machine learns faster
  add('mach', 'mach_mast', 'mastFavX', [['mach_quick1', 'rare', 'Practice Makes', 2, 'Finished runs on your FAVORITE machine count double toward its mastery'], ['mach_quick2', 'epic', 'Second Nature', 3, 'Finished runs on your FAVORITE machine count three times toward its mastery']]);
  // MACHINES · after Second Favorite
  D.NODES.push({id:'mach_fav3', b:'mach', r:'legendary', req:'mach_fav2', n:'Third Favorite', d:'Choose a third favorite machine. It gets the same bonus as your first', fx:{fav3:1}, pick:{k:'ptFav3', label:'Third favorite machine', opts:'games'}});
  D.NODES.push({id:'mach_daily', b:'mach', r:'epic', req:'mach_fav2', n:'Machine of the Day', d:'Every day one machine you have played becomes a favorite for that day and gets the favorite bonus. It changes at midnight', fx:{favDaily:1}});
  // AUTOMATION · the Rebirth Planner can wait for more
  D.NODES.push({id:'auto_plan2', b:'auto', r:'epic', req:'auto_plan', n:'Long Plan', d:'The Rebirth Planner can wait for 250 Rebirths in a row', fx:{rbMax:250}, pick:{k:'rbTarget', label:'Auto Rebirth waits for', opts:[[1, '1 Rebirth (no waiting)'], [10, '10 in a row'], [50, '50 in a row'], [100, '100 in a row'], [250, '250 in a row']]}});
  D.NODES.push({id:'auto_plan3', b:'auto', r:'legendary', req:'auto_plan2', n:'Grand Plan', d:'The Rebirth Planner can wait for 500 Rebirths in a row', fx:{rbMax:500}, pick:{k:'rbTarget', label:'Auto Rebirth waits for', opts:[[1, '1 Rebirth (no waiting)'], [50, '50 in a row'], [100, '100 in a row'], [250, '250 in a row'], [500, '500 in a row']]}});
})();
})();
