// BURNING WINTER part 7 (A): new side quests for the Snow Kingdom, plugged into the existing side-story engine (SQ in snow-world.js).
// New step kinds (the engine already has go, items, chase, course, waves, boss): hunt, fires, escort, fish, sneak, pay.
// Quests are data. Chains are separate quests whose avail() waits for the part before. Saves: W.sq / W.sqD / W.sqR (engine) + W.sqx (this file).
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowSideQ = C => { const {W, X, give, say, p, PIPF, MAUF, BAUF} = C; W.sqx = W.sqx || {}; const SX = W.sqx;
  const N = (n, k) => [n, 'kid:' + k], NAR = ['', 'snow'], done = id => !!(W.sqD && W.sqD[id]), title = t => { W.titles = W.titles || {}; W.titles[t] = 1; };
  const HUNTER = N('Hunter Rowan', 'Leo'), WREN2 = N('Nell', 'Mia'), BRAM = N('Watchman Bram', 'Leo'), HAZ = N('Innkeeper Hazel', 'Ava'), FISHER = N('Old Fisher Tova', 'Ava'), SLED = N('Sled Captain Brisk', 'Max'), KID = N('Little Wick', 'Sam'), MINER = N('Foreman Gritt', 'Max');
  const litOn = () => !!(W.lit && W.lit.on);
  // ---------- the quests ----------
  const Q = {
    warmwin:{e:'🪟', n:'The Cabin with the Warm Window', who:'Woodcutter Juniper', tone:'mystery', giver:[40, 175], avail:() => true, reward:'+60 🔷 · a lore note about a light that walked',
      intro:[[...N('Woodcutter Juniper', 'Sam'), 'There’s a cabin up the hill nobody has lived in for years. But its window is WARM. Every night. I can feel it from the path.', 'worried'], [...N('Woodcutter Juniper', 'Sam'), 'Would you take a look? I’m not scared. I’m just… busy. With wood.', '']],
      steps:[{k:'items', g:'Search around the empty cabin for clues', items:[
          {at:[46, 180], e:'🪟', line:[[...NAR, 'The glass is warm as a teacup. Inside: no fire, no candle. Nothing at all.', '']]},
          {at:[48, 183], e:'☀️', line:[[...NAR, 'On the door someone has drawn a little sun with a sooty finger.', ''], [...MAUF, 'A sun? In the middle of winter? Somebody misses summer.', 'worried']]},
          {at:[43, 184], e:'🛢', line:[[...NAR, 'An old can of lamp oil, the kind they use in lighthouses. It is empty, and still warm.', '']]}]},
        {k:'go', g:'Tell Juniper what you found', at:[40, 175], act:'Tell', done:[[...N('Woodcutter Juniper', 'Sam'), 'A lighthouse oil can, all the way up here? The only lighthouse is at Mirrormere.', 'worried'], [...N('Woodcutter Juniper', 'Sam'), 'Strange. Like a light went for a walk and stopped here to rest.', '']]}],
      finish:() => { give({frost:60, flakes:2500, xp:150}); SX.lore = (SX.lore | 0) + 1; return '📜 Lore: “a light that walked”'; }},
    // ----- Ice-Fishing Championship (3 parts) -----
    fish1:{e:'🎣', n:'Ice-Fishing Championship I: Qualifiers', who:'Old Fisher Tova', tone:'funny', giver:[99, 148], avail:() => true, reward:'+40 🔷 · a place in the semifinal',
      intro:[[...FISHER, 'The Mirrormere Ice-Fishing Championship! Forty years I’ve run it. Forty years Mau Mau has been disqualified.', 'happy'], [...MAUF, 'Eating the catch is a VALID strategy.', 'angry'], [...FISHER, 'Catch 3 fish to qualify. Press E when the float bobs: not too early, not too late!', '']],
      steps:[{k:'fish', g:'Catch 3 fish at the ice holes (press E when it bites)', at:[101, 152], n:3, done:[[...FISHER, 'Three! You’re in. The semifinal is tougher: the fish there are smart.', 'happy']]}],
      finish:() => { give({frost:40, flakes:1500, xp:100}); return '🎣 Semifinal unlocked'; }},
    fish2:{e:'🎣', n:'Ice-Fishing Championship II: The Semifinal', who:'Old Fisher Tova', tone:'funny', giver:[99, 148], avail:() => done('fish1'), lock:'Qualify first (part I)', reward:'+80 🔷 · a place in the final',
      intro:[[...FISHER, 'Semifinal! Five fish, and the bites are quicker. Watch the float like a hawk.', ''], [...MAUF, 'Like a hawk. Or like a cat. Cats are better at watching fish. Ask any cat.', 'happy']],
      steps:[{k:'fish', g:'Catch 5 quick fish', at:[106, 155], n:5, fast:1, done:[[...FISHER, 'Lovely hands! One more round: the final, against the champion.', 'happy']]}],
      finish:() => { give({frost:80, flakes:3000, xp:160}); return '🎣 Final unlocked'; }},
    fish3:{e:'🏆', n:'Ice-Fishing Championship III: The Final', who:'Old Fisher Tova', tone:'funny', giver:[99, 148], avail:() => done('fish2'), lock:'Win the semifinal (part II)', reward:'title “Champion Angler” · +200 🔷 · Legendary gear',
      intro:[[...FISHER, 'The final! Seven fish. The champion is… oh dear. It’s Mau Mau. He entered under a fake mustache.', 'surprised'], [...MAUF, 'I am Monsieur Moustache. I have never eaten a fish in my life. *burp*', 'happy']],
      steps:[{k:'fish', g:'Catch 7 fish to beat “Monsieur Moustache”', at:[93, 156], n:7, fast:1, done:[[...MAUF, 'Defeated. By a worthy opponent. The mustache… is yours.', 'sad'], [...FISHER, 'The new Mirrormere champion! Your name goes on the trophy. Next to forty years of “DISQUALIFIED: MAU MAU”.', 'happy']]}],
      finish:() => { give({frost:200, flakes:8000, xp:300, gear:5}); title('Champion Angler'); return '🏆 Title “Champion Angler”'; }},
    // ----- Sled Race of the Northwatch Cliffs (3 parts) -----
    sled1:{e:'🛷', n:'Sled Race of the Northwatch Cliffs I', who:'Sled Captain Brisk', tone:'funny', giver:[186, 38], avail:() => true, reward:'+50 🔷',
      intro:[[...SLED, 'You! You look fast. Or at least not slow. The Northwatch Sled Race needs racers!', 'happy'], [...SLED, 'Hit every flag before the clock runs out. Rocks don’t move. Racers who hit rocks do. Backwards.', '']],
      steps:[{k:'course', g:'Race through the flags', pts:[[186, 38], [192, 44], [199, 40], [204, 47], [196, 52], [188, 46]], time:40, done:[[...SLED, 'Not bad, rookie! Ready for the Ridge Run?', 'happy']]}],
      finish:() => { give({frost:50, flakes:2000, xp:120}); return '🛷 Ridge Run unlocked'; }},
    sled2:{e:'🛷', n:'Sled Race of the Northwatch Cliffs II: Ridge Run', who:'Sled Captain Brisk', tone:'funny', giver:[186, 38], avail:() => done('sled1'), lock:'Finish race I', reward:'+90 🔷',
      intro:[[...SLED, 'The Ridge Run: longer, twistier, and the flags are further apart. Mind the drop.', '']],
      steps:[{k:'course', g:'Ridge Run: every flag in time', pts:[[186, 38], [178, 30], [170, 24], [176, 18], [186, 22], [196, 28], [190, 36]], time:48, done:[[...SLED, 'You took the ridge like a snow hare! One race left: the Cliffside Classic.', 'happy']]}],
      finish:() => { give({frost:90, flakes:3500, xp:180}); return '🛷 Cliffside Classic unlocked'; }},
    sled3:{e:'🏁', n:'Sled Race of the Northwatch Cliffs III: The Classic', who:'Sled Captain Brisk', tone:'heartwarming', giver:[186, 38], avail:() => done('sled2'), lock:'Finish the Ridge Run', reward:'title “Cliff Racer” · +220 🔷',
      intro:[[...SLED, 'The Cliffside Classic. My grandmother won it, my mother won it. I never did. My legs were too short.', 'sad'], [...SLED, 'Win it for the short-legged racers of the world. For me.', '']],
      steps:[{k:'course', g:'The Classic: the whole cliff course', pts:[[186, 38], [196, 30], [206, 36], [212, 46], [204, 54], [194, 58], [184, 52], [180, 44]], time:58, done:[[...SLED, 'YOU DID IT! The Classic! I’m crying. It’s the wind. It’s mostly the wind.', 'happy']]}],
      finish:() => { give({frost:220, flakes:9000, xp:320}); title('Cliff Racer'); return '🏁 Title “Cliff Racer”'; }},
    // ----- Ravenwatch Woods' Missing Hunter (4 parts) -----
    hunt1:{e:'🪶', n:'The Missing Hunter I: Tracks in the Snow', who:'Mira', tone:'sad', giver:[196, 96], avail:() => true, reward:'+40 🔷',
      intro:[[...N('Mira', 'Ava'), 'My dad went hunting in Ravenwatch three days ago. He always comes back by supper. Always.', 'sad'], [...N('Mira', 'Ava'), 'Please. The ravens keep circling the same part of the woods.', 'worried']],
      steps:[{k:'items', g:'Follow the old footprints into Ravenwatch', items:[
          {at:[200, 104], e:'👣', line:[[...NAR, 'Big boot prints, half filled with new snow. They head deeper into the woods.', '']]},
          {at:[206, 110], e:'🧣', line:[[...NAR, 'A red scarf caught on a branch. Hand-knitted, with an M on it.', 'sad']]},
          {at:[212, 116], e:'🐺', line:[[...NAR, 'Wolf tracks. Lots of them. Circling the boot prints.', 'worried']]}]}],
      finish:() => { give({frost:40, flakes:1500, xp:100}); return '🪶 The trail leads on'; }},
    hunt2:{e:'🐺', n:'The Missing Hunter II: The Wolf Ring', who:'Mira', tone:'sad', giver:[196, 96], avail:() => done('hunt1'), lock:'Follow the tracks first', reward:'+70 🔷',
      intro:[[...N('Mira', 'Ava'), 'Wolves? Dad knows wolves. He’d climb something and wait them out.', 'worried']],
      steps:[{k:'hunt', g:'Drive off the wolf pack circling the old watchtree', at:[216, 120], foes:['w_wolf', 'w_wolf', 'w_wolf', 'w_wolf'], done:[[...HUNTER, '…Is that a snowball? HA! Up here! In the tree! Don’t tell Mira I was stuck for three days.', 'happy']]}],
      finish:() => { give({frost:70, flakes:2500, xp:150}); return '🪶 Hunter Rowan found'; }},
    hunt3:{e:'🦯', n:'The Missing Hunter III: The Long Walk Home', who:'Hunter Rowan', tone:'heartwarming', giver:[216, 120], avail:() => done('hunt2'), lock:'Find the hunter first', reward:'+90 🔷',
      intro:[[...HUNTER, 'My ankle’s twisted. I can walk, slowly. Stay close? The woods are darker than they used to be.', 'sad']],
      steps:[{k:'escort', g:'Walk Rowan home to Mira (stay close!)', at:[216, 120], to:[196, 96], who:'Rowan', col:'#7a4a2a', done:[[...N('Mira', 'Ava'), 'DAD!', 'happy'], [...HUNTER, 'Hey, little bird. I’m sorry I was late for supper.', 'happy']]}],
      finish:() => { give({frost:90, flakes:3000, xp:180}); return '🏡 Rowan is home'; }},
    hunt4:{e:'🪶', n:'The Missing Hunter IV: What the Ravens Saw', who:'Hunter Rowan', tone:'mystery', giver:[196, 96], avail:() => done('hunt3'), lock:'Bring Rowan home', reward:'title “Friend of Ravenwatch” · +150 🔷 · Legendary gear',
      intro:[[...HUNTER, 'There’s something I didn’t tell Mira. Up in the tree, the third night, I saw a light walking through the woods. Slowly. Like it was looking for someone.', 'worried'], [...HUNTER, 'The wolves ran from it. Would you see where it went?', '']],
      steps:[{k:'items', g:'Find where the walking light went', items:[
          {at:[220, 106], e:'🔥', line:[[...NAR, 'A circle of melted snow, perfectly round, the size of a lantern.', '']]},
          {at:[226, 100], e:'🔥', line:[[...NAR, 'Another one. The circles go east, one every few steps, like footprints.', '']]},
          {at:[232, 94], e:'🌊', line:[[...NAR, 'The last circle faces west, toward Mirrormere. As if it stopped here to look back at the lake.', 'sad']]}]},
        {k:'go', g:'Tell Rowan what you found', at:[196, 96], act:'Tell', done:[[...HUNTER, 'Looking back at the lake. Like it was homesick.', 'sad'], [...HUNTER, 'Here, take my old charm. The ravens say it means “friend”.', '']]}],
      finish:() => { give({frost:150, flakes:6000, xp:260, gear:5}); title('Friend of Ravenwatch'); SX.lore = (SX.lore | 0) + 1; return '🪶 Title “Friend of Ravenwatch”'; }},
    // ----- Ashes of Ember Springs (3 parts) -----
    ash1:{e:'🔥', n:'Ashes of Ember Springs I: Put It Out', who:'Innkeeper Hazel', tone:'sad', giver:[186, 158], avail:() => true, reward:'+50 🔷',
      intro:[[...HAZ, 'The old bathhouse caught fire again last night. Embers in the walls, they say. It just keeps smoldering.', 'sad'], [...HAZ, 'Could you put it out properly? Spray every last one.', '']],
      steps:[{k:'fires', g:'Put out the smoldering bathhouse (hold R to spray)', at:[190, 156], c:7, done:[[...HAZ, 'Thank you. It’s so quiet now. It used to be the warmest place in the kingdom.', 'sad']]}],
      finish:() => { give({frost:50, flakes:2000, xp:120}); return '🔥 The fires are out'; }},
    ash2:{e:'🪵', n:'Ashes of Ember Springs II: Timber', who:'Innkeeper Hazel', tone:'heartwarming', giver:[186, 158], avail:() => done('ash1'), lock:'Put out the fire first', reward:'+60 🔷',
      intro:[[...HAZ, 'Let’s rebuild it. We need good timber. The pines along the river fell in the storm and are just lying there.', '']],
      steps:[{k:'items', g:'Collect fallen timber along the river', items:[{at:[182, 150], e:'🪵', line:[[...NAR, 'A long straight pine trunk. Perfect.', '']]}, {at:[194, 148], e:'🪵', line:[[...NAR, 'Two more logs, a bit singed but solid.', '']]}, {at:[198, 162], e:'🪵', line:[[...NAR, 'An old roof beam from the bathhouse. It goes back where it belongs.', 'happy']]}]}],
      finish:() => { give({frost:60, flakes:2000, xp:120}); return '🪵 Timber collected'; }},
    ash3:{e:'♨️', n:'Ashes of Ember Springs III: The Warmest Place', who:'Innkeeper Hazel', tone:'heartwarming', giver:[186, 158], avail:() => done('ash2'), lock:'Collect the timber first', reward:'title “Bathhouse Builder” · +180 🔷',
      intro:[[...HAZ, 'The carpenters are ready. They just need paying, and a hero to hammer the first nail.', '']],
      steps:[{k:'pay', g:'Pay the carpenters and rebuild the bathhouse', at:[190, 156], cost:{flakes:20000}, act:'Rebuild (20K ❄)', done:[[...NAR, 'Saws sing, hammers knock, and by sunset steam rises from the bathhouse roof again.', 'happy'], [...HAZ, 'The warmest place in the kingdom. And this time, the only warmth is the good kind.', 'happy'], [...MAUF, 'Does it have a snack bar? It should have a snack bar.', 'happy']]}],
      finish:() => { give({frost:180, flakes:5000, xp:250}); title('Bathhouse Builder'); return '♨️ Title “Bathhouse Builder”'; }},
    // ----- The Quarry Ghost Lights -----
    ghost:{e:'👻', n:'The Quarry Ghost Lights', who:'Foreman Gritt', tone:'mystery', giver:[106, 232], avail:() => true, reward:'+120 🔷 · Legendary gear',
      intro:[[...MINER, 'Ghost lights in the quarry at night. Little floating flames. My miners won’t go down past Shaft Six.', 'worried'], [...MINER, 'Ghosts aren’t real. Probably. Could you go and check? Bring a snowball. Just in case.', '']],
      steps:[{k:'items', g:'Look for the ghost lights in the quarry', items:[{at:[100, 240], e:'✨', line:[[...NAR, 'A tiny flame floats out of a crack in the rock, then darts back in.', '']]}, {at:[108, 246], e:'✨', line:[[...NAR, 'Warm black glass in the wall. Something is nesting in there.', 'worried']]}]},
        {k:'hunt', g:'The “ghosts” are Flame Wisps! Clear them out', at:[104, 248], foes:['k_wisp', 'k_wisp', 'k_wisp', 'k_wisp', 'k_wisp'], done:[[...MINER, 'Wisps! Not ghosts! I KNEW ghosts weren’t real. I was not hiding behind the cart.', 'happy']]}],
      finish:() => { give({frost:120, flakes:4000, xp:200, gear:5}); return '👻 Ghosts busted'; }},
    // ----- Old Pip's Last Expedition (3 parts) -----
    pip1:{e:'🗺', n:'Old Pip’s Last Expedition I: The Old Map', who:'Old Pip', tone:'heartwarming', giver:[44, 85], avail:() => !!W.met, lock:'Meet Old Pip first', reward:'+50 🔷',
      intro:[[...PIPF, 'When I was young I drew a map of the whole kingdom. I always meant to walk it one last time. My flippers aren’t what they were.', 'sad'], [...PIPF, 'Would you walk it for me? Visit my three favourite places and tell me how they look now.', '']],
      steps:[{k:'items', g:'Visit Pip’s three favourite places', items:[{at:[64, 66], e:'🌊', line:[[...NAR, 'Glimmer Lake shines like a coin. Someone has carved “PIP WAS HERE” in the old dock.', 'happy']]}, {at:[30, 110], e:'🏘', line:[[...NAR, 'Frostpine Village. The bakery Pip mentioned is still here, and still smells of cinnamon.', 'happy']]}, {at:[40, 126], e:'⚓', line:[[...NAR, 'Shipwreck Coast. The old ship is still on the rocks, covered in icicles like a chandelier.', '']]}]},
        {k:'go', g:'Tell Pip about his places', at:[46, 85], act:'Tell', done:[[...PIPF, 'The bakery! Still there! Oh, that’s wonderful.', 'happy']]}],
      finish:() => { give({frost:50, flakes:2000, xp:120}); return '🗺 Pip has more stories'; }},
    pip2:{e:'🗺', n:'Old Pip’s Last Expedition II: The Far Places', who:'Old Pip', tone:'heartwarming', giver:[44, 85], avail:() => done('pip1'), lock:'Finish part I', reward:'+90 🔷',
      intro:[[...PIPF, 'There were two places I never reached. The top of the Yeti Mountains and the old Ice Giant Ruins. Would you go where I couldn’t?', '']],
      steps:[{k:'items', g:'Reach the two places Pip never did', items:[{at:[112, 112], e:'🏔', line:[[...NAR, 'From the top of the Yeti Mountains you can see all the way to Camp Cocoa. A tiny penguin shape waves from far below. Probably.', 'happy']]}, {at:[84, 116], e:'🗿', line:[[...NAR, 'In the Ice Giant Ruins, one giant stone hand is open, palm up, as if waiting to be held.', '']]}]},
        {k:'go', g:'Tell Pip', at:[46, 85], act:'Tell', done:[[...PIPF, 'A stone hand, waiting to be held. I’d have liked to see that.', 'sad']]}],
      finish:() => { give({frost:90, flakes:3000, xp:180}); return '🗺 One more stop'; }},
    pip3:{e:'🐧', n:'Old Pip’s Last Expedition III: Pip’s Map', who:'Old Pip', tone:'heartwarming', giver:[44, 85], avail:() => done('pip2'), lock:'Finish part II', reward:'title “Pip’s Apprentice” · +200 🔷',
      intro:[[...PIPF, 'One more thing. Walk with me to the edge of camp? Slowly. I want to see the sunset with somebody.', '']],
      steps:[{k:'escort', g:'Walk Old Pip to the edge of camp for the sunset', at:[46, 85], to:[54, 76], who:'Pip', col:'#2a2a3a', slow:1, done:[[...NAR, 'The sun goes down orange and gold over the whole kingdom.', ''], [...PIPF, 'Here. My map. It’s yours now. Add the places I never saw. That’s what maps are for.', 'happy'], [...PIPF, 'Not my LAST expedition, mind you. Just the last one with a map. Hah!', 'happy']]}],
      finish:() => { give({frost:200, flakes:7000, xp:300}); title('Pip’s Apprentice'); return '🐧 Title “Pip’s Apprentice”'; }},
    // ----- one-offs -----
    cocoa:{e:'☕', n:'Hot Cocoa Rush', who:'Cook Bramble', tone:'funny', giver:[52, 90], avail:() => true, reward:'+60 🔷',
      intro:[[...N('Cook Bramble', 'Max'), 'Pinecrest ordered forty cups of hot cocoa and it’s a LONG way. Run! Before it goes cold!', 'worried'], [...MAUF, 'I can carry it. In my belly. It stays warm in there.', 'happy']],
      steps:[{k:'course', g:'Deliver the cocoa to Pinecrest while it’s hot', pts:[[52, 90], [48, 110], [42, 130], [38, 150], [38, 164]], time:52, done:[[...N('Baker Pell', 'Sam'), 'Still WARM! You’re a hero. A cocoa hero.', 'happy']]}],
      finish:() => { give({frost:60, flakes:2500, xp:120}); return '☕ Delivered'; }},
    ducks:{e:'🦆', n:'Lost Ducklings of Mirrormere', who:'Mother Duck', tone:'heartwarming', giver:[92, 146], avail:() => true, reward:'+70 🔷 · a very proud duck',
      intro:[[...N('Mother Duck', 'Ava'), 'Quack. QUACK. (Four of my ducklings wandered off on the ice and I can’t see them!)', 'worried'], [...MAUF, 'I speak duck. She says “please”. And “hurry”. And something rude about seagulls.', '']],
      steps:[{k:'items', g:'Find the 4 lost ducklings on the ice', items:[{at:[100, 144], e:'🐥', line:[[...NAR, 'One duckling, sitting on a frozen leaf like a boat.', 'happy']]}, {at:[108, 152], e:'🐥', line:[[...NAR, 'Two! Huddled together behind a snowbank.', 'happy']]}, {at:[88, 156], e:'🐥', line:[[...NAR, 'The fourth is asleep inside an old boot.', 'happy']]}]},
        {k:'go', g:'Bring the ducklings home', at:[92, 146], act:'Return', done:[[...N('Mother Duck', 'Ava'), 'QUACK!! (Thank you!!)', 'happy'], [...MAUF, 'She says you’re her favourite. Mostly. After the ducklings. And bread.', 'happy']]}],
      finish:() => { give({frost:70, flakes:2500, xp:130}); return '🦆 Family reunited'; }}};
  // ---------- new step kinds ----------
  if (A.snowEarlyQ) Object.assign(Q, A.snowEarlyQ({W, N, NAR, give, MAUF, PIPF, done, title}));   // 16y: the 8 'First Winter' starter quests (snow-earlyquests.js)
  const st = {};   // per-quest runtime (not saved: a reload restarts the current step, progress between steps is saved)
  const S = id => st[id] = st[id] || {};
  const pt = a => C.spot(a[0], a[1]);
  const adv = (id, s2) => { st[id] = {}; C.sqAdvance(id, s2.done); };
  const things = (id, s2, L) => { const s = S(id);
    if (s2.k == 'fish') { const q = pt(s2.at); L.push({x:q.x, y:q.y, n:s.bite > 0 ? '🎣 PULL!' : s.cast ? '🎣 Wait…' : '🎣 Fish (' + (s.n | 0) + '/' + s2.n + ')', pri:1, f:() => {
        if (s.bite > 0) { s.n = (s.n | 0) + 1; s.bite = 0; s.cast = 0; C.addNum(p.x, p.y - 40, '🐟 Caught! ' + s.n + '/' + s2.n, '#2f8ad8'); A.sfx('coin'); if (s.n >= s2.n) adv(id, s2); return; }
        if (s.cast) { s.cast = 0; s.wait = 0; C.addNum(p.x, p.y - 40, 'Too early! The fish swam off', '#c04a2a'); A.sfx('bad'); return; }
        s.cast = 1; s.wait = 1.4 + Math.random()*2.6; A.sfx('blip'); }}); }
    if (s2.k == 'pay') { const q = pt(s2.at); L.push({x:q.x, y:q.y, n:s2.act || 'Pay', pri:1, f:() => { const c = s2.cost; if (!C.canPay(c)) return say('Not enough: you need ' + C.costTxt(c), 2); C.pay(c); A.sfx('coin'); adv(id, s2); }}); }
    if (s2.k == 'escort' && !s.on) { const q = pt(s2.at); L.push({x:q.x, y:q.y, n:'Let’s go', pri:1, f:() => { s.on = 1; s.x = q.x; s.y = q.y; say('🚶 ' + s2.who + ' follows you. Stay close!', 2.2); }}); }
    if (s2.k == 'sneak' && !s.on) { const q = pt(s2.from); L.push({x:q.x, y:q.y, n:'Start sneaking', pri:1, f:() => { s.on = 1; say('🤫 Tiptoe past the sleepers. Don’t get close!', 2.2); }}); } };
  const tick = dt => { for (const id in Q) { const s2 = C.sqStep(id); if (!s2) { if (st[id]) delete st[id]; continue; } const s = S(id), P = s2.at ? pt(s2.at) : null;
      if (s2.k == 'hunt') { if (!s.sp && C.dist(P, p) < 12*C.TS) { s.sp = []; for (const k of s2.foes) { if (!C.FOE[k]) continue; const a = Math.random()*TAU, x = P.x + Math.cos(a)*150, y = P.y + Math.sin(a)*120; C.spawnFoe(k, x, y); const f = C.foes()[C.foes().length - 1]; if (f && f.k == k) { f.sqh = id; s.sp.push(f); } } say('⚔ ' + s2.g, 2); }
        if (s.sp && s.sp.length && s.sp.every(f => f.dead || f.hp <= 0 || !C.foes().includes(f))) { if (C.dist(P, p) < 30*C.TS) adv(id, s2); else s.sp = null; } }
      if (s2.k == 'fires') { const F = C.fire(); if (!F) continue; if (!s.list && C.dist(P, p) < 18*C.TS) { s.list = []; for (let i = 0; i < 40 && s.list.length < s2.c; i++) { const a = Math.random()*TAU, r = Math.random()*4*C.TS, tx = Math.floor((P.x + Math.cos(a)*r)/C.TS), ty = Math.floor((P.y + Math.sin(a)*r)/C.TS); const f = F.ignite(tx, ty, {hp:4, life:999}); if (f) s.list.push(f); } if (!s.list.length) s.list = null; else say('🔥 ' + s.list.length + ' fires! Hold R to spray', 2); }
        if (s.list) { const cur = new Set(F.fires()); if (s.list.every(f => f.out || !cur.has(f))) adv(id, s2); } }
      if (s2.k == 'fish' && s.cast) { if (s.bite > 0) { s.bite -= dt; if (s.bite <= 0) { s.cast = 0; C.addNum(p.x, p.y - 40, 'It got away!', '#c04a2a'); } } else { s.wait -= dt; if (s.wait <= 0) { s.bite = s2.fast ? .55 : .8; A.sfx('blip'); C.addNum(p.x, p.y - 50, '❗ BITE! Press E', '#F9BF01'); } } if (C.dist(P, p) > 140) s.cast = 0; }
      if (s2.k == 'escort' && s.on) { const d = Math.hypot(p.x - s.x, p.y - s.y), sp = (s2.slow ? 120 : 170)*dt; if (d > 60 && d < 520) { s.x += (p.x - s.x)/d*Math.min(d - 60, sp); s.y += (p.y - s.y)/d*Math.min(d - 60, sp); } s.far = d >= 520; s.walk = (s.walk || 0) + (d > 60 ? dt : 0);
        const T2 = pt(s2.to); if (Math.hypot(s.x - T2.x, s.y - T2.y) < 110) adv(id, s2); }
      if (s2.k == 'sneak' && s.on) { for (const w of s2.watch) { const q = pt(w); if (C.dist(q, p) < (s2.r || 3)*C.TS) { s.on = 0; const b = pt(s2.from); p.x = b.x; p.y = b.y + 30; p.vx = p.vy = 0; say('😾 Spotted! Back to the start…', 2); A.sfx('bad'); break; } } if (s.on && C.dist(pt(s2.at), p) < 80) adv(id, s2); } } };
  const at = s2 => { const s = null; if (s2.k == 'escort') { for (const id in Q) if (C.sqStep(id) === s2 && st[id] && st[id].on) return pt(s2.to); } if (s2.k == 'sneak') return pt(s2.at); return null; };
  const draw = () => { const g = C.g(), t = C.t(); for (const id in Q) { const s2 = C.sqStep(id); if (!s2) continue; const s = S(id);
      if (s2.k == 'fish') { const q = pt(s2.at); if (!C.onScreen(q.x, q.y)) continue; g.fillStyle = '#1e3a5a'; g.beginPath(); g.ellipse(q.x, q.y + 10, 22, 9, 0, 0, TAU); g.fill(); g.strokeStyle = '#cfe8ff'; g.lineWidth = 2; g.stroke();
        if (s.cast) { const bob = s.bite > 0 ? Math.sin(t*30)*4 + 4 : Math.sin(t*3)*1.5; g.fillStyle = '#ff4539'; g.beginPath(); g.arc(q.x + 4, q.y + 8 + bob, 4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(q.x + 3, q.y + 3 + bob, 2, 4); if (s.bite > 0) { g.font = '900 20px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#F9BF01'; g.fillText('!', q.x + 4, q.y - 14); } } }
      if (s2.k == 'escort' && s.on) { C.kid(s.x, s.y, s2.col || '#7a4a2a', {walk:s.walk}); g.font = '800 10px ' + A.font; g.textAlign = 'center'; g.fillStyle = s.far ? '#ff4539' : '#14204a'; g.fillText(s.far ? s2.who + ': wait for me!' : s2.who, s.x, s.y - 30); }
      if (s2.k == 'sneak') for (const w of s2.watch) { const q = pt(w); if (!C.onScreen(q.x, q.y)) continue; g.fillStyle = 'rgba(255,69,57,.10)'; g.beginPath(); g.arc(q.x, q.y, (s2.r || 3)*C.TS, 0, TAU); g.fill(); g.font = '700 12px ' + A.font; g.fillStyle = '#4a5a7a'; g.textAlign = 'center'; g.fillText('z z', q.x + 10, q.y - 24 - Math.sin(t*2)*3); }
      if (s2.k == 'pay' || s2.k == 'hunt' || s2.k == 'fires') { const q = pt(s2.at); if (C.onScreen(q.x, q.y)) { g.fillStyle = '#a64be0'; g.font = '900 13px ' + A.font; g.textAlign = 'center'; g.fillText(s2.k == 'pay' ? '🔨' : s2.k == 'hunt' ? '⚔' : '🔥', q.x, q.y - 30 + Math.sin(t*3)*3); } } } };
  const adm = {list:() => Object.keys(Q), state:id => ({step:C.sqStep(id), st:st[id]}), done:id => { if (!Q[id]) return; W.sq[id] = Q[id].steps.length - 1; C.sqAdvance(id); }};
  return {quests:Q, things, tick, at, draw, adm};
};
})();
