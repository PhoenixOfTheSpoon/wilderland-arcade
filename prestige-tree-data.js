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
    RAR:[{id:'common', cost:5, plan:70}, {id:'uncommon', cost:25, plan:50}, {id:'rare', cost:150, plan:35}, {id:'epic', cost:1000, plan:22},
      {id:'legendary', cost:6000, plan:12}, {id:'mythic', cost:30000, plan:7}, {id:'cosmic', cost:80000, plan:4}, {id:'wild', cost:92273, plan:4}],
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
    VAL:{toolLv:'max', keepExp:'max', rbPlan:'flag', mastery:'flag', fav2:'flag', comboKeep:'flag', comboWarm:'mul', comboHold:'flag', capFresh:'flag', capPity:'flag', critBack:'flag', critPair:'flag', streakShield:'flag'}
  };
})();
