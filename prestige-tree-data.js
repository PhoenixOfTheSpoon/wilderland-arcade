// PRESTIGE-TREE-DATA (27m, stage 1): the shape of the Giant Prestige Tree. Data only. Spec: specs/prestige-tree.md.
// RAR  = the arcade's own 8 rarities (ids as in prizes2.js) with the Diamond Star cost of a NEW node and how many are planned.
//        Jonah: the whole tree spans 1,000,000 Diamond Stars (1 star per 10 Rebirths, so Rebirth ten million finishes it).
//        The 22 old nodes keep their old prices (58 stars in all); the new nodes make up the rest: plan x cost + 58 = 1,000,000.
// BOUGHS = the ten boughs; `old` = the old branch that becomes the first nodes of that bough.
// OLD  = for each old node: its bough and the rarity it is DRAWN as (its price and effect do not change).
// NODES = the new nodes. EMPTY in stage 1: a node is only added together with its working effect and a test (no placeholders).
//        {id, b: bough, r: rarity id, req: id of the node it grows from, n: name, d: what it does, fx: {key: value}}
// VAL  = how a new effect key combines over owned nodes: 'mul' | 'add' | 'max' | 'flag' (default 'add').
(function () {
  window.WLTreeData = {
    RAR:[{id:'common', cost:5, plan:70}, {id:'uncommon', cost:25, plan:50}, {id:'rare', cost:150, plan:35}, {id:'epic', cost:1000, plan:22},
      {id:'legendary', cost:6000, plan:12}, {id:'mythic', cost:30000, plan:7}, {id:'cosmic', cost:80000, plan:4}, {id:'wild', cost:92273, plan:4}],
    BOUGHS:[{k:'roots', n:'Roots', old:'head'}, {k:'auto', n:'Automation', old:'auto'}, {k:'mach', n:'Machines', old:'mach'}, {k:'combo', n:'Combos'}, {k:'luck', n:'Luck and Critters', old:'luck'},
      {k:'prize', n:'Prizes'}, {k:'stars', n:'Rebirth and Stars', old:'tix'}, {k:'pets', n:'Pets and Home'}, {k:'learn', n:'Learning', old:'learn'}, {k:'crown', n:'Crown'}],
    OLD_RAR:['common', 'uncommon', 'rare', 'epic'],   // an old node's tier 0-3 is drawn as this rarity
    NODES:[],
    VAL:{}
  };
})();
