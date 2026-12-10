// PRESTIGE-TREE-FORKS (30i, Dec 10 overnight chain): the next links on 18 chains that already work (28 nodes, 172 built).
// Every link uses an effect key that is already wired and read as 'max' (the strongest owned link counts), so each node works the moment it is bought.
// Values were checked against where each key is read: chains whose code has a hard cap (Machine Mastery level cap 5, Quick Hands 15, petFull 40) are NOT extended.
// Nothing resets, nothing multiplies all tickets, no plain-number nodes (each link makes one named rule stronger, with its value on the card).
(function () { const E = window.WLE, D = window.WLTreeData; if (!E || !D || D._forks) return; D._forks = 1;
  const add = (b, from, key, L, pick) => { let req = from; L.forEach(([id, r, n, v, d]) => { const nd = {id, b, r, req, n, d, fx:{[key]:v}}; if (pick) nd.pick = pick(v); D.NODES.push(nd); req = id; }); };
  const NR = 'From your next Rebirth: ', min = m => m >= 60 ? (m/60) + ' hours' : m + ' minutes';
  // Combos: the warm combo, and the Home Fire on your favorite
  add('combo', 'combo_warm8', 'comboWarmMin', [['combo_warm9', 'legendary', 'Night Watch Embers', 360], ['combo_warm10', 'mythic', 'Hearth That Never Sleeps', 480]].map(([id, r, n, v]) => [id, r, n, v, 'Your combo stays warm for ' + min(v) + ' between runs, on every machine']));
  add('combo', 'combo_fav3', 'comboFavH', [['combo_fav4', 'legendary', 'Home Fire, Two Days', 48]].map(([id, r, n, v]) => [id, r, n, v, 'While your last run was on your FAVORITE machine, your combo stays warm for ' + v + ' hours']));
  // Luck: Come Back and Two by Two critters
  add('luck', 'luck_again2', 'critBackN', [['luck_again3', 'epic', 'Fourth Chance', 4], ['luck_again4', 'legendary', 'Never Gone', 5]].map(([id, r, n, v]) => [id, r, n, v, 'A golden critter you miss comes back up to ' + v + ' times']));
  add('luck', 'luck_pair3', 'critPairN', [['luck_pair4', 'legendary', 'Whole Parade', 4]].map(([id, r, n, v]) => [id, r, n, v, 'Catching a golden critter sends up to ' + v + ' more, one after another']));
  // Prizes: Fresh Eyes rolls again when a capsule would give a prize you own
  add('prize', 'prize_fresh4', 'capFreshN', [['prize_fresh5', 'legendary', 'Keen Eyes', 5], ['prize_fresh6', 'legendary', 'Curator', 6]].map(([id, r, n, v]) => [id, r, n, v, 'When a capsule would give a prize you already own, it rolls again up to ' + v + ' times and keeps the first new one (never Cosmic or Wilderland)']));
  // Machines: mastery runs count more on your favorite machine
  add('mach', 'mach_quick2', 'mastFavX', [['mach_quick3', 'epic', 'Muscle Memory', 4], ['mach_quick4', 'legendary', 'Born to It', 5]].map(([id, r, n, v]) => [id, r, n, v, 'Every finished run on your FAVORITE machine counts ' + v + ' times toward its Machine Mastery']));
  // Automation: the Rebirth Planner waits for more in a row
  const opts = v => ({k:'rbTarget', label:'Auto Rebirth waits for', opts:[[1, '1 Rebirth (no waiting)'], [100, '100 in a row'], [500, '500 in a row'], [1000, '1,000 in a row']].concat(v > 1000 ? [[v, v.toLocaleString('en-US') + ' in a row']] : [])});
  add('auto', 'auto_plan3', 'rbMax', [['auto_plan4', 'legendary', 'Long Game', 1000], ['auto_plan5', 'mythic', 'Patience of Ages', 2500]].map(([id, r, n, v]) => [id, r, n, v, 'The Rebirth Planner can wait for ' + v.toLocaleString('en-US') + ' Rebirths in a row']), opts);
  // Rebirth and Stars: the Deep Mines kept through a Rebirth, and the day streak
  add('stars', 'stars_mine3', 'keepMineUp', [['stars_mine4', 'epic', 'Deep Workings', 75], ['stars_mine5', 'legendary', 'The Mine Remembers', 100]].map(([id, r, n, v]) => [id, r, n, v, NR + 'keep ' + (v == 100 ? 'EVERY' : v + '% of every') + ' Deep Mines upgrade level through a Rebirth']));
  add('stars', 'stars_crew3', 'keepMiners', [['stars_crew4', 'legendary', 'Loyal Guild', 6], ['stars_crew5', 'mythic', 'The Whole Shift', 8]].map(([id, r, n, v]) => [id, r, n, v, NR + 'your ' + v + ' best Deep Mines miners stay in the mine through a Rebirth']));
  add('stars', 'stars_str3', 'rbStrDays', [['stars_str4', 'legendary', 'Long Holiday', 7]].map(([id, r, n, v]) => [id, r, n, v, 'Missing up to ' + v + ' days in a row does not break your Rebirth day streak']));
  // Pets and Home
  add('pets', 'pets_xp6', 'petXp', [['pets_xp7', 'epic', 'Fast Learner', 150], ['pets_xp8', 'legendary', 'Prodigy', 200]].map(([id, r, n, v]) => [id, r, n, v, 'Your active pet earns +' + v + '% XP from every run you finish']));
  add('pets', 'pets_share4', 'petShare', [['pets_share5', 'legendary', 'Pack Lessons', 40], ['pets_share6', 'legendary', 'Everyone Grows', 50]].map(([id, r, n, v]) => [id, r, n, v, 'Every pet you own that is NOT active also gets ' + v + '% of the XP your active pet earns from a run']));
  add('pets', 'pets_treat3', 'treatXp', [['pets_treat4', 'epic', 'Banquet', 150], ['pets_treat5', 'legendary', 'Royal Banquet', 200]].map(([id, r, n, v]) => [id, r, n, v, 'Treats give your pet +' + v + '% XP']));
  // Learning (Learn mode inside the arcade; the Learn Arcade itself has no rewards and is not touched)
  add('learn', 'learn_shield4', 'eduShield', [['learn_shield5', 'epic', 'Unhurried', 7], ['learn_shield6', 'legendary', 'Unshakable', 10]].map(([id, r, n, v]) => [id, r, n, v, 'Up to ' + v + ' wrong answers in one run no longer break your answer streak']));
  add('learn', 'learn_deck3', 'eduDeck', [['learn_deck4', 'legendary', 'The Whole Library', 100]].map(([id, r, n, v]) => [id, r, n, v, 'The last ' + v + ' questions you missed are kept in your notebook to practise (on this device)']));
  // Roots: Arcade Expansions kept through a Rebirth (Evergreen in the Crown still keeps all of them)
  add('roots', 'root_keep7', 'keepExp', [['root_keep8', 'legendary', 'Heartwood', 60], ['root_keep9', 'mythic', 'Ancient Rings', 75]].map(([id, r, n, v]) => [id, r, n, v, NR + 'keep ' + v + '% of every Arcade Expansion level through a Rebirth']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
})();
