// Wilderland Arcade · COG HOLLOW quests (cog-quests.js; 31h chapter 1, 31m chapters 2-6). After the 8 guided goals, one quest at a time in the goal line.
// Three original characters give them: Tilda Brassbottom (the hollow's tinker), Marlo Hatch (runs the Truck Dock), Professor Quill Ottoline (an inventor).
//   1 Tools of the Trade (Tilda): upgrades, the dock store, the Move tools, Fast Belts
//   2 Fire and Steel (Marlo): the Furnace, steel and slag, bricks          3 New Metals (Tilda): tin, the Blender, bronze, silver, grease
//   4 The Lathe (Tilda): bolts, springs, pipes, planks                       5 Glass and Circuits (Quill): Glassworks, lenses, the Circuit Bench
//   6 Grand Designs (Quill): the Grand Assembler and its five inventions, ending with the automaton
// A Factory machine unlocks when its quest comes up (BD[t].unl in cog-items.js = the quest number below, counting from 0). Saved as G.q.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K;
  const isM = b => b.t == 'gath' || !!(K().BD[b.t] && K().BD[b.t].rec);
  const all = G => Object.values(G.b), n = (o, s) => (o && o[s]) || 0, made = (k, v) => G => n(G.made, k) >= v, sold = (k, v) => G => n(G.sold, k) >= v;
  const WHO = {T:'TILDA', M:'MARLO', P:'PROFESSOR QUILL'};
  const CH = ['', 'Tools of the Trade', 'Fire and Steel', 'New Metals', 'The Lathe', 'Glass and Circuits', 'Grand Designs', 'Power and Land', 'Big Business'];
  const Q = [
    // chapter 1 (31h)
    {c:1, w:'T', t:'Tap a machine (or press I for Look) to open its card. Upgrade any machine to Mk II: tap "Keep what it needs at the dock" so the dock saves the plates.', pay:150, done:G => all(G).some(b => isM(b) && (b.mk || 1) >= 2)},
    {c:1, w:'T', t:'Press Q for the MOVE tools. Put a SPLITTER in a belt: things go out to its left and right in turn. Send 10 each way.', pay:150, done:G => all(G).some(b => b.t == 'split' && Object.values(b.nOut || {}).filter(v => v >= 10).length >= 2)},
    {c:1, w:'T', t:'Join two lines with a MERGER (in from behind and the sides, out the front). Merge 10 from each of two lines.', pay:150, done:G => all(G).some(b => b.t == 'merge' && Object.values(b.nIn || {}).filter(v => v >= 10).length >= 2)},
    {c:1, w:'T', t:'A FILTER SPLITTER sends only the items you pick to the left. Pull 10 picked things out of a mixed belt.', pay:200, done:G => all(G).some(b => b.t == 'filt' && (b.f || []).length && n(b, 'nL') >= 10)},
    {c:1, w:'T', t:'A PICKER ARM lifts from behind it and puts down in front. Set "Only take" on its card and move 10 of those.', pay:200, done:G => all(G).some(b => b.t == 'arm' && n(b, 'movedF') >= 10)},
    {c:1, w:'T', t:'On a machine card, choose which side a product comes out. Then make 10 more with it.', pay:150, done:G => all(G).some(b => b.os && Object.keys(b.os).length && b.osAt != null && (b.made || 0) - b.osAt >= 10)},
    {c:1, w:'T', t:'SORTER: set all three sides to three different things and sort 5 of each.', pay:300, done:G => all(G).some(b => b.t == 'sort' && Object.values(b.nOut || {}).filter(v => v >= 5).length >= 3)},
    {c:1, w:'T', t:'Tap a belt with Look and choose "Upgrade the line". Have 15 FAST BELTS.', pay:250, done:G => all(G).filter(b => b.t == 'belt' && (b.mk || 1) >= 2).length >= 15},
    {c:1, w:'T', t:'Get any machine to Mk III (it grows a chimney).', pay:500, done:G => all(G).some(b => isM(b) && (b.mk || 1) >= 3)},
    {c:1, w:'T', t:'Grow your factory to 800 coins a minute.', pay:1000, done:(G, r) => r*60 >= 800},
    // chapter 2: Fire and Steel (Marlo)
    {c:2, w:'M', t:'The FURNACE is here (Factory tools, key F). Feed it iron plates and coal (the black patches): make 5 steel.', pay:300, done:made('steel', 5)},
    {c:2, w:'M', t:'Steel leaves SLAG behind. Nobody wants it much, but the dock takes it: sell 10 slag (a Filter Splitter can send it away from your steel).', pay:150, done:sold('slag', 10)},
    {c:2, w:'M', t:'Dig stone and water (new patches at the top and on the right) and pick BRICK on a Furnace card. Make 10 bricks.', pay:300, done:made('brick', 10)},
    {c:2, w:'M', t:'My trucks love steel. Sell 20 steel at the dock.', pay:400, done:sold('steel', 20)},
    {c:2, w:'M', t:'Upgrade a Furnace to Mk II.', pay:300, done:G => all(G).some(b => b.t == 'furnace' && (b.mk || 1) >= 2)},
    // chapter 3: New Metals (Tilda)
    {c:3, w:'T', t:'The BLENDER is here (key B). Dig tin (top right), smelt it, then blend copper plate and tin plate into bronze. Make 10 bronze.', pay:350, done:made('bronze', 10)},
    {c:3, w:'T', t:'Silver (bottom right): smelt 5 silver bars.', pay:300, done:made('silver_bar', 5)},
    {c:3, w:'T', t:'Pick GREASE on a Blender card: 2 oil (bottom right) and a coal. Make 5 grease.', pay:300, done:made('grease', 5)},
    // chapter 4: The Lathe (Tilda)
    {c:4, w:'T', t:'The LATHE is here (key L). Turn iron plates into bolts: make 30 bolts.', pay:300, done:made('bolt', 30)},
    {c:4, w:'T', t:'Pick SPRING on a Lathe card (steel in). Make 10 springs.', pay:350, done:made('spring', 10)},
    {c:4, w:'T', t:'Pick PIPE on a Lathe card (2 bronze each). Make 6 pipes.', pay:400, done:made('pipe', 6)},
    {c:4, w:'T', t:'Dig wood (the left edge) and pick PLANK on a Lathe card. Make 20 planks.', pay:250, done:made('plank', 20)},
    // chapter 5: Glass and Circuits (Professor Quill)
    {c:5, w:'P', t:'The GLASSWORKS is here (key G). Two sand (bottom middle) and a coal make glass. Make 10 glass.', pay:400, done:made('glass', 10)},
    {c:5, w:'P', t:'Pick LENS on a Glassworks card and grind 4 lenses.', pay:450, done:made('lens', 4)},
    {c:5, w:'P', t:'The CIRCUIT BENCH is here (key N): 3 wire, a silver bar and a glass make a circuit. Make 3 circuits.', pay:700, done:made('circuit', 3)},
    {c:5, w:'P', t:'Sell 10 circuits.', pay:800, done:sold('circuit', 10)},
    // chapter 6: Grand Designs (Professor Quill)
    {c:6, w:'P', t:'The GRAND ASSEMBLER is here (key K). Build a POCKET WATCH: a clockwork, 2 silver bars and a glass.', pay:1000, done:made('pocket_watch', 1)},
    {c:6, w:'P', t:'Build a MUSIC BOX: a clockwork, 3 planks and 2 springs.', pay:1000, done:made('music_box', 1)},
    {c:6, w:'P', t:'Build a TELESCOPE: 2 lenses, 2 pipes and 4 bolts.', pay:1200, done:made('telescope', 1)},
    {c:6, w:'P', t:'Build a STEAM ENGINE: 3 pipes, 3 steel and 4 bricks.', pay:1500, done:made('steam_engine', 1)},
    {c:6, w:'P', t:'My masterpiece: an AUTOMATON (a steam engine, 2 circuits and 2 grease).', pay:3000, done:made('automaton', 1)},
    {c:6, w:'P', t:'Grow your factory to 3,000 coins a minute.', pay:5000, done:(G, r) => r*60 >= 3000},
    // chapter 7: Power and Land (Marlo and Professor Quill, 31n)
    {c:7, w:'P', t:'The power meter (top right) shows what your machines use. Build a BOILER (Factory tools, key O) and feed it coal and water: get it burning.', pay:400, done:G => all(G).some(b => b.t == 'boiler' && b.on)},
    {c:7, w:'M', t:'Machines wear after a long while (a yellow spanner). Tap a worn one to fix it.', pay:200, done:G => (G.fixed || 0) >= 1},
    {c:7, w:'M', t:'Buy new land: tap EAST RIDGE (scroll or zoom out to see it) and buy it.', pay:500, done:G => (G.plots || []).length >= 2},
    {c:7, w:'M', t:'Rocks and trees are in the way: dig a rock or chop a tree with Remove.', pay:200, done:G => (G.dugN || 0) >= 1},
    {c:7, w:'P', t:'Put a WATER WHEEL (key W) on the East Ridge pond: free power, always.', pay:400, done:G => all(G).some(b => b.t == 'wheel' && CX.ground && CX.ground(b.x, b.y) == CX.G_.WATER)},
    {c:7, w:'T', t:'TUNNELS (Move tools, key D): two in a line, pointing the same way, carry things under whatever is between. Send 10 through.', pay:400, done:G => all(G).some(b => b.t == 'tunnel' && n(b, 'moved') >= 10)},
    {c:7, w:'T', t:'Keep 20 things in a STORAGE CHEST (key S).', pay:300, done:G => all(G).some(b => b.t == 'chest' && Object.values(b.st || {}).reduce((a, v) => a + v, 0) >= 20)},
    {c:7, w:'M', t:'Send junk to a BIN (key Z): throw away 10 things you do not want (slag is perfect).', pay:200, done:G => all(G).some(b => b.t == 'bin' && n(b, 'n') >= 10)},
    {c:7, w:'T', t:'On a Splitter card pick "Left first": the right side only gets the overflow. Send 10 each way.', pay:300, done:G => all(G).some(b => b.t == 'split' && b.pm && Object.values(b.nOut || {}).filter(v => v >= 10).length >= 2)},
    {c:7, w:'P', t:'Press J for the JAM FINDER and fix whatever it shows until nothing is stuck.', pay:400, done:G => !!G.jamSeen && CX.jams && CX.jams().length == 0 && Object.keys(G.b).length > 5},
    {c:7, w:'P', t:'Grow your factory to 5,000 coins a minute.', pay:8000, done:(G, r) => r*60 >= 5000},
    // chapter 8: Big Business (Marlo and Professor Quill, 31o)
    {c:8, w:'M', t:'My CONTRACTS board is open (the Contracts button, top right). Take an order and deliver it to the dock in time.', pay:500, done:G => (G.ct && G.ct.done || 0) >= 1},
    {c:8, w:'P', t:'Contracts give research points. Open RESEARCH and finish your first one.', pay:500, done:G => (G.rsd || []).length >= 1},
    {c:8, w:'P', t:'Research the Blueprint Table, then COPY part of your factory (C, drag over it) and STAMP it somewhere else (V, tap).', pay:800, done:G => (G.bpStamps || 0) >= 1},
    {c:8, w:'T', t:'Open STATS: see what you make, use and sell each minute, and which thing sells best.', pay:200, done:G => !!G.statSeen},
    {c:8, w:'M', t:'Finish one of today\'s big DAILY orders.', pay:1500, done:G => (G.ct && G.ct.dailyN || 0) >= 1},
    {c:8, w:'M', t:'Finish 10 contracts (a LAND GRANT shows up on the board after 10).', pay:3000, done:G => (G.ct && G.ct.done || 0) >= 10},
    {c:8, w:'P', t:'The best factory in the hollow: 10,000 coins a minute. Check the BOARD to see how you rank.', pay:20000, done:(G, r) => r*60 >= 10000}];
  const pay = q => { try { return CX.qPay ? CX.qPay(q) : q.pay; } catch (e) { return q.pay; } };   /* 33h: cog-quest-help.js, at least 3 minutes of income */
  CX.Q = Q; CX.Q1 = Q.filter(q => q.c == 1);
  CX.quest = {
    line:G => { const i = G.q || 0, q = Q[i]; return q ? WHO[q.w] + ' · ' + CH[q.c].toUpperCase() + ' · ' + (i + 1) + '/' + Q.length + ': ' + q.t + '  (+' + pay(q).toLocaleString('en-US') + ')' : 'Every quest done! Keep taking contracts, finish your research, and climb the board.'; },
    tick:(G, dt) => { const i = G.q || 0, q = Q[i]; if (!q) return; if (q.done(G, K().rateNow())) { const py = pay(q); G.coins += py; G.q = i + 1; const nx = Q[i + 1]; K().say((nx && nx.c != q.c ? 'Chapter ' + q.c + ' done! +' : 'Quest done! +') + py.toLocaleString('en-US') + ' coins', 3); K().save(); if (K().toolBar) K().toolBar(); } }};
})();
