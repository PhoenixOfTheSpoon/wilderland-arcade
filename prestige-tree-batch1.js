// PRESTIGE-TREE-BATCH1 (37p, Dec 18: Jonah "finish the prestige tree all of the nodes"; he chose "big batches in this chat" and all four thin
// boughs first). 35 nodes, 197 new + 22 old = 219 built. Loaded right after prestige-tree-home.js. Every node changes a rule; none multiplies all
// tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   mastEase     Machine Mastery levels need this % fewer finished runs                        prestige-tree-fx.js mastLv
//   mastDayX     the Machine of the Day counts its runs this many times toward its Mastery     prestige-tree-fx.js mastLv
//   favNew       a machine with fewer than this many finished runs pays the favorite bonus     prestige-tree-fx.js fav2
//   favLeast     your N least-played machines pay the favorite bonus                           prestige-tree-fx.js fav2
//   capTenthN    every 10th capsule rolls this many times and keeps the rarest                 here (wraps WLP.rollCap; only ever calls the old roll)
//   capTenthCut  ... every (10 - this)th capsule instead                                       here
//   capTenthR    ... and that capsule is never below this rarity (1 Uncommon, 2 Rare, 3 Epic)  here
//   toolFavLv    your FAVORITE machine's Workshop upgrades start this many levels higher       here (wraps WLP.doRebirth, only ADDS to the patch)
//   keepOre      this % of your Deep Mines ore is kept through a Rebirth                       here (same wrap)
//   eduDeckN     a missed question leaves the practice deck after this many right answers      prestige-tree-learn.js review()
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b1) return; D._b1 = 1;
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {mastEase:'max', mastDayX:'max', favNew:'max', favLeast:'max', capTenthN:'max', capTenthCut:'max', capTenthR:'max', toolFavLv:'max', keepOre:'max', eduDeckN:'max'});
  // MACHINES
  add('mach', 'mach_mast', 'mastEase', [[10, 'common', 'Warm Hands'], [20, 'common', 'Quick Study'], [30, 'uncommon', 'Sure Hands'], [40, 'uncommon', 'Natural'], [50, 'rare', 'Old Hand']].map(([v, r, n], i) => ['mach_ease' + (i + 1), r, n, v, 'Every Machine Mastery level needs ' + (v == 50 ? 'HALF as many' : v + '% fewer') + ' finished runs, on every machine']));
  add('mach', 'mach_fav2', 'favNew', [[5, 'common', 'New Machine Smell'], [10, 'uncommon', 'Still Shiny'], [20, 'uncommon', 'Getting to Know You'], [40, 'rare', 'Long Welcome']].map(([v, r, n], i) => ['mach_new' + (i + 1), r, n, v, 'A machine you have finished fewer than ' + v + ' runs on pays your favorite-machine bonus']));
  add('mach', 'mach_daily', 'favLeast', [[1, 'uncommon', 'Dusty Corner'], [2, 'rare', 'Back Row'], [3, 'epic', 'No Machine Left Behind']].map(([v, r, n], i) => ['mach_least' + (i + 1), r, n, v, 'The ' + (v == 1 ? 'machine you have played LEAST pays' : v + ' machines you have played LEAST pay') + ' your favorite-machine bonus (only machines you have played count)']));
  add('mach', 'mach_daily', 'mastDayX', [[2, 'uncommon', 'Daily Practice'], [3, 'rare', 'Daily Drill']].map(([v, r, n], i) => ['mach_dayx' + (i + 1), r, n, v, 'While a machine is the Machine of the Day, its finished runs count ' + (v == 2 ? 'double' : 'three times') + ' toward its Machine Mastery']));
  // PRIZES
  add('prize', 'prize_fresh', 'capTenthN', [[2, 'common', 'Lucky Tenth'], [3, 'uncommon', 'Luckier Tenth'], [4, 'rare', 'Charmed Tenth'], [5, 'epic', 'Blessed Tenth']].map(([v, r, n], i) => ['prize_tenth' + (i + 1), r, n, v, 'Every 10th capsule you open rolls ' + v + ' times and keeps the rarest prize (never Cosmic or Wilderland)']));
  add('prize', 'prize_tenth1', 'capTenthCut', [[2, 'uncommon', 'Lucky Eighth'], [4, 'rare', 'Lucky Sixth'], [5, 'epic', 'Lucky Fifth']].map(([v, r, n], i) => ['prize_tcut' + (i + 1), r, n, v, 'Your lucky capsule comes every ' + (10 - v) + 'th capsule (it was every 10th)']));
  add('prize', 'prize_tenth2', 'capTenthR', [[1, 'common', 'No Duds'], [2, 'uncommon', 'Fair Company'], [3, 'rare', 'Fine Company']].map(([v, r, n], i) => ['prize_tmin' + (i + 1), r, n, v, 'Your lucky capsule is never below ' + ['', 'Uncommon', 'Rare', 'Epic'][v]]));
  // ROOTS
  add('roots', 'root_tools1', 'toolFavLv', [[2, 'common', 'Favorite Tools'], [4, 'uncommon', 'Well-Oiled'], [6, 'rare', 'Tuned Up'], [8, 'rare', 'Hand-Fitted'], [10, 'epic', 'Master\u2019s Bench']].map(([v, r, n], i) => ['root_favtool' + (i + 1), r, n, v, NR + 'the Workshop upgrades of your FAVORITE machine start ' + v + ' levels higher than the others']));
  // REBIRTH AND STARS
  add('stars', 'stars_mine1', 'keepOre', [[10, 'common', 'Ore Sack'], [25, 'uncommon', 'Ore Cart'], [50, 'rare', 'Ore Train'], [75, 'epic', 'Ore Vault']].map(([v, r, n], i) => ['stars_ore' + (i + 1), r, n, v, NR + 'keep ' + (v == 50 ? 'HALF' : v + '%') + ' of your Deep Mines ore through a Rebirth']));
  // LEARNING
  add('learn', 'learn_deck1', 'eduDeckN', [[2, 'uncommon', 'Stick With It'], [3, 'rare', 'Know It Cold']].map(([v, r, n], i) => ['learn_stick' + (i + 1), r, n, v, 'A missed question leaves your practice deck only after you get it right ' + v + ' times. It goes to the back of the deck each time. Practice still pays nothing']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // the lucky capsule: P.capsules counts the capsules BEFORE this one. Only the old roll (with the Kind Machine and Fresh Eyes already in it) is called again.
  const every = P => Math.max(5, 10 - (E.ptVal(P, 'capTenthCut') | 0)), lucky = P => (E.ptVal(P, 'capTenthN') | 0) >= 2 && ((P.capsules | 0) + 1) % every(P) == 0, luckyLeft = P => every(P) - ((P.capsules | 0) % every(P));
  if (W.rollCap && !W.rollCap._b1) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try { if (lucky(P)) { const n = E.ptVal(P, 'capTenthN') | 0, need = Math.min(3, E.ptVal(P, 'capTenthR') | 0); for (let k = 1; k < n; k++) { const x = oc.call(this, c, P); if (x && x.r > it.r) it = x; } for (let k = 0; k < 300 && it.r < need; k++) { const x = oc.call(this, c, P); if (x && x.r > it.r) it = x; } } } catch (e) {} return it; }; W.rollCap._b1 = 1; W.rollCap._pt = oc._pt; }
  // the Rebirth patch: only ADDS (a level is never lowered, ore is never reduced below what the patch already had)
  const reb = (P, patch) => { const fv = E.ptVal(P, 'toolFavLv') | 0, tl = E.ptVal(P, 'toolLv') | 0, g = P.ptFav;
    if (fv > 0 && tl > 0 && g && A.upgList) { const U = A.upgList()[g]; if (U) { const upg = {...(patch.upg || {})}, cur = {...(upg[g] || {})}; let ch = false; U.forEach(u => { if (u.one) return; if ((cur[u.k] | 0) < tl + fv) { cur[u.k] = tl + fv; ch = true; } }); if (ch) { upg[g] = cur; patch = {...patch, upg}; } } }
    const pct = E.ptVal(P, 'keepOre'), old = P.idle; if (pct > 0 && old && typeof old == 'object' && patch.idle && typeof patch.idle == 'object' && typeof old.ore == 'number' && isFinite(old.ore)) { const kept = Math.floor(old.ore*pct/100); if (kept > (+patch.idle.ore || 0)) patch = {...patch, idle:{...patch.idle, ore:kept}}; }
    return patch; };
  if (W.doRebirth && !W.doRebirth._b1) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b1 = 1; W.doRebirth._pt = o._pt; W.doRebirth._pts = o._pts; }
  try { if (window.WLTreeFx && window.WLTreeFx.info) window.WLTreeFx.info.prize_tenth1 = P => 'Your next lucky capsule: ' + (luckyLeft(P) == 1 ? 'your next one.' : 'in ' + luckyLeft(P) + ' capsules.'); } catch (e) {}
  window.WLTreeB1 = {lucky, every, luckyLeft, reb};
})();
