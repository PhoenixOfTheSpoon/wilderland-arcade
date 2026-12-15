// Wilderland Arcade · COG HOLLOW · QUEST HELP FOR QUESTS 11 TO 50 (cog-quest-help2.js, 34i). The roadmap's "Also open" line: "how-to steps and
// pictures for quests 11-50 (cog-quest-help.js HELP has 0-9)". This file only ADDS entries to that HELP table (CX.qHelp), in its own format:
// {how:[steps], dia:[[x, y, label, arrow]]} on a 3 x 3 grid, so the Quest help card and the faint outline on the land show them as they show 1-10.
// A "make" quest is written from the game's own data (the machine's name and tool group from K.BD, what goes in and comes out from its recipe),
// so the help cannot drift from the recipes. Nothing is saved and no quest, pay or rule is changed.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k = K(), H = CX.qHelp; if (!k || !H || !CX.Q) return;
  const GRP = {make:'Make', proc:'Processing', adv:'Factory', craft:'Crafts', move:'Move'}, B = 'Belt';
  const nm = q => (k.IT[q] ? k.IT[q].n : q), tool = t => (k.BD[t] ? k.BD[t].n.toUpperCase() + ' (' + (GRP[k.BD[t].grp] || 'Make') + ' tools)' : t.toUpperCase());
  const recOf = (t, out) => ((k.BD[t] && k.BD[t].rec) || []).find(r => r.out && r.out[out]);
  const listOf = o => Object.entries(o).map(([q, n]) => n + ' ' + nm(q)).join(', ');
  // short words for the picture (a tile is small)
  const SH = {iron_plate:'Plates', copper_plate:'Copper', tin_plate:'Tin', silver_bar:'Silver', silver_ore:'Ore', clock:'Clockwork', steam_engine:'Engine', stone:'Stone', water:'Water', coal:'Coal', oil:'Oil', steel:'Steel', bronze:'Bronze', wood:'Wood', sand:'Sand', glass:'Glass', wire:'Wire', plank:'Planks', spring:'Springs', lens:'Lenses', pipe:'Pipes', bolt:'Bolts', brick:'Bricks', circuit:'Circuits', grease:'Grease'};
  const MW = {furnace:'FURNACE', blend:'BLENDER', lathe:'LATHE', glass:'GLASS', circuit:'CIRCUIT', grand:'GRAND', smelt:'SMELTER'};
  const SIDE = [[0, 1, 'r'], [1, 0, 'd'], [1, 2, 'u']];   // where up to three things come in: from the left, from above, from below
  // a quest that says "make n of something in this machine": the steps and the picture, from the recipe itself
  const make = (t, out, n, from) => { const r = recOf(t, out); if (!r) return null; const ins = Object.keys(r.in), many = ((k.BD[t] && k.BD[t].rec) || []).length > 1, others = Object.keys(r.out).filter(q => q != out);
    const how = ['Pick the ' + tool(t) + ' and put one down.' + (many ? ' It makes whatever the things it is given allow. To be sure, tap it with LOOK and pick ' + nm(out).toUpperCase() + ' on its card.' : ''),
      'Each time, it takes ' + listOf(r.in) + ' and gives ' + listOf(r.out) + '. Bring ' + (ins.length == 2 ? 'both kinds' : ins.length > 2 ? 'all ' + ins.length + ' kinds' : 'it') + ' in on belts' + (ins.length > 1 ? ' (they can share one belt or come in from different sides)' : '') + '.' + (from ? ' ' + from : ''),
      'Lay a belt out of it towards the Truck Dock so it never fills up. The quest counts what the machine makes: you need ' + n + '.' + (others.length ? ' It also makes ' + others.map(nm).join(', ') + ': let that ride to the dock too.' : '')];
    how.push('Stuck? The Recipes button at the top shows every recipe, and Jams shows what is blocked.');
    const dia = ins.slice(0, 3).map((q, i) => [SIDE[i][0], SIDE[i][1], SH[q] || B, SIDE[i][2]]); dia.push([1, 1, MW[t] || 'MACHINE', ''], [2, 1, B, 'r']); return {how, dia}; };
  const sell = (q, n, tip) => ({how:['Only things SOLD at a Truck Dock or a Selling Dock count: you need ' + n + ' ' + nm(q) + '.', 'Lay a belt from the machine that makes it all the way to a dock.' + (tip ? ' ' + tip : ''), 'Things the dock is keeping in its store for upgrades are not sold until it has enough of them.'], dia:[[0, 1, 'MACHINE', ''], [1, 1, B, 'r'], [2, 1, 'DOCK', '']]});
  const rate = n => ({how:['You need ' + n + ' coins a minute (the number at the top shows what you make now).', 'Sell things that are worth more: the Worth button lists every price. Finished inventions pay far more than plates.', 'More lines and upgrades help: "Upgrade machines" and "Upgrade belts" at the top do every one at once.', 'The Overview button shows which machines earn the most, and Jams shows what is stuck.']});
  const E = {
    10:make('furnace', 'steel', 5, 'Coal is dug from the black patches with a Gatherer.'),
    11:sell('slag', 10, 'Slag comes out of a Furnace along with the steel. A FILTER SPLITTER (Move tools) can send the slag one way and the steel another.'),
    12:make('furnace', 'brick', 10, 'Put a Gatherer on a stone patch and one on a water patch (the new patches at the top and on the right).'),
    13:sell('steel', 20, 'Let the steel from your Furnace ride straight to the dock.'),
    14:{how:['Choose LOOK and tap a Furnace.', 'On its card tap the upgrade to Mk II. It costs coins and some of your own products.', 'If the dock has none of those saved, tap "Keep what it needs at the dock" on the card and wait until the dock has them, then upgrade.']},
    15:make('blend', 'bronze', 10, 'Tin ore is at the top right: dig it and smelt it in a Smelter to get Tin Plate.'),
    16:make('smelt', 'silver_bar', 5, 'Silver ore is at the bottom right: put a Gatherer on it and send the ore to a Smelter.'),
    17:make('blend', 'grease', 5, 'Oil is at the bottom right: put a Gatherer on it.'),
    18:make('lathe', 'bolt', 30, 'Iron Plates come from a Smelter.'),
    19:make('lathe', 'spring', 10, 'Steel comes from a Furnace.'),
    20:make('lathe', 'pipe', 6, 'Bronze comes from a Blender.'),
    21:make('lathe', 'plank', 20, 'Wood is on the left edge: put a Gatherer on it.'),
    22:make('glass', 'glass', 10, 'Sand is at the bottom middle.'),
    23:make('glass', 'lens', 4, 'Use a second Glassworks: the first makes the glass, this one grinds it.'),
    24:make('circuit', 'circuit', 3, 'Wire from a Wire Mill, Silver Bars from a Smelter, Glass from a Glassworks.'),
    25:sell('circuit', 10, 'Let the circuits from your Circuit Bench ride straight to the dock.'),
    26:make('grand', 'pocket_watch', 1, 'Clockwork from an Assembler, Silver Bars from a Smelter, Glass from a Glassworks.'),
    27:make('grand', 'music_box', 1, 'Clockwork from an Assembler, Planks and Springs from Lathes.'),
    28:make('grand', 'telescope', 1, 'Lenses from a Glassworks, Pipes and Bolts from Lathes.'),
    29:make('grand', 'steam_engine', 1, 'Pipes from a Lathe, Steel and Bricks from Furnaces.'),
    30:make('grand', 'automaton', 1, 'The Steam Engine comes from another Grand Assembler, Circuits from a Circuit Bench, Grease from a Blender.'),
    31:rate('3,000'),
    32:{how:['Pick the ' + tool('boiler') + ' and put one down.', 'Bring it coal on one belt and water on another (Gatherers on a coal patch and a water patch).', 'When it has both it starts to burn and gives power: watch the power meter at the top.'], dia:[[0, 1, 'Coal', 'r'], [1, 1, 'BOILER', ''], [1, 0, 'Water', 'd']]},
    33:{how:['Machines that have worked for a long time show a yellow spanner.', 'Tap a machine with the spanner: it is fixed at once and runs at full speed again.', 'None worn yet? Let the factory run for a while, then look again.']},
    34:{how:['Zoom out with the - button at the top (or Fit) until you can see the land beyond yours.', 'Land for sale shows its name and price. Tap EAST RIDGE to buy it. You need enough coins for its price.']},
    35:{how:['Pick REMOVE at the bottom.', 'Tap a rock or a tree on land you own: it is dug out and the tile is free to build on. It costs a few coins.']},
    36:{how:['Buy East Ridge first (the quest before this one).', 'Pick the ' + tool('wheel') + '.', 'Put it on a WATER tile of the East Ridge pond (the blue tiles), not on the bank. It gives free power for good.']},
    37:{how:['Pick the ' + tool('tunnel') + '.', 'Put one at the end of a belt, pointing the way the belt goes. Put a second one a few tiles further on in the same line, pointing the same way.', 'Lay a belt out of the second one. Things dive under whatever stands in between. Wait until 10 have gone through.'], dia:[[0, 1, 'TUNNEL', 'r'], [1, 1, 'Anything', ''], [2, 1, 'TUNNEL', 'r']]},
    38:{how:['Pick the ' + tool('chest') + '.', 'Put it at the end of a belt that carries things. It fills up by itself.', 'Wait until it holds 20 things.'], dia:[[0, 1, B, 'r'], [1, 1, 'CHEST', '']]},
    39:{how:['Pick the ' + tool('bin') + '.', 'Put it at the end of a belt carrying something you do not want. Slag from a Furnace is perfect: a FILTER SPLITTER can send only the slag there.', 'Wait until 10 things have been thrown away.'], dia:[[0, 1, B, 'r'], [1, 1, 'BIN', '']]},
    40:{how:['Tap a Splitter with LOOK (or put down a new one from the Move tools).', 'On its card pick "Left first": everything goes left until that side is full, and only the overflow goes right.', 'Lay a belt from both sides. To make it overflow, let the left belt back up (a short belt into a slow machine does it). Wait until 10 have gone each way.'], dia:[[0, 1, B, 'r'], [1, 1, 'SPLITTER', ''], [1, 0, 'First', 'u'], [1, 2, 'Overflow', 'd']]},
    41:{how:['Tap the Jams button at the top: it marks every place where things are stuck.', 'Fix each one: give a full belt somewhere to go, bring a machine what it is missing, or send things it cannot use to a Bin.', 'When the Jam Finder shows nothing stuck, the quest is done. You need more than five buildings for it to count.']},
    42:rate('5,000'),
    43:{how:['Tap the Contracts button at the top.', 'Pick an order you already make (or nearly make) and take it.', 'Send that many of the thing to a dock before the time runs out.']},
    44:{how:['Finished contracts give research points.', 'Tap the Research button at the top, pick something you can afford and research it.']},
    45:{how:['Tap Research and research the BLUEPRINT TABLE.', 'Two new buttons appear at the bottom: Copy and Paste. Tap Copy, then drag a box over a part of your factory.', 'Tap Paste, then tap an empty place: the copy is built there at the normal prices.']},
    46:{how:['Tap the Stats button at the top. That is all: have a look at what you make, use and sell each minute.']},
    47:{how:['Tap the Contracts button at the top and look for today’s DAILY orders: they are bigger and pay more.', 'Take one you can make and send the goods to a dock in time. There are new ones every day.']},
    48:{how:['Keep taking orders on the Contracts board and delivering them in time: you need 10 finished in all.', 'Small orders for things you already make in numbers are the quickest. After 10 a LAND GRANT appears on the board.']},
    49:rate('10,000')};
  let added = 0; for (const i in E) if (E[i] && !H[i] && CX.Q[i]) { H[i] = E[i]; added++; }
  CX.qHelp2 = {added, E};
})();
