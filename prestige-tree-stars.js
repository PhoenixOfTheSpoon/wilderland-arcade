// PRESTIGE-TREE-STARS (28s, stage B part 4): the Rebirth and Stars bough, first chains (9 nodes). No flat Golden Stars here (that idea waits for Jonah, question 179).
//   keepMineUp  this % of every Deep Mines upgrade level is kept through a Rebirth (rounded down)          (adds to the Rebirth patch, never lowers anything)
//   keepMiners  your N best Deep Mines miners stay in the mine through a Rebirth (the patch normally leaves one Lv 1 miner)
//   rbStrDays   missing up to N days does not break your Rebirth day streak                                  (the shell asks WLTreeStars.keepStr)
// All 'max' keys. Wraps WLP.doRebirth after prestige-tree-fx.js and only ADDS to the patch.
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._stars) return; D._stars = 1;
  const add = (from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b:'stars', r, req, n, d, fx:{[key]:v}}); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {keepMineUp:'max', keepMiners:'max', rbStrDays:'max'});
  add('all1', 'keepMineUp', [[10, 'uncommon', 'Pit Props'], [25, 'rare', 'Timbered Shafts'], [50, 'epic', 'Old Workings']].map(([v, r, n], i) => ['stars_mine' + (i + 1), r, n, v, NR + 'keep ' + (v == 50 ? 'HALF' : v + '%') + ' of every Deep Mines upgrade level through a Rebirth']));
  add('stars_mine1', 'keepMiners', [[1, 'rare', 'Loyal Miner'], [2, 'epic', 'Loyal Crew'], [4, 'legendary', 'Loyal Company']].map(([v, r, n], i) => ['stars_crew' + (i + 1), r, n, v, NR + 'your ' + (v == 1 ? 'best Deep Mines miner stays' : v + ' best Deep Mines miners stay') + ' in the mine through a Rebirth']));
  add('all1', 'rbStrDays', [[1, 'uncommon', 'Day Off'], [2, 'rare', 'Weekend Off'], [4, 'epic', 'Week Away']].map(([v, r, n], i) => ['stars_str' + (i + 1), r, n, v, 'Missing up to ' + v + ' day' + (v == 1 ? '' : 's') + ' in a row does not break your Rebirth day streak']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  const mines = (P, patch) => { const pct = E.ptVal(P, 'keepMineUp'), crew = E.ptVal(P, 'keepMiners') | 0, old = P.idle; if (!old || typeof old != 'object' || !patch.idle || typeof patch.idle != 'object' || (!pct && !crew)) return patch; const idle = {...patch.idle};
    if (pct > 0) { const up = {...(idle.up || {})}; Object.keys(old.up || {}).forEach(k => { const kept = Math.floor(((old.up[k]) | 0) * pct / 100); if (kept > ((up[k]) | 0)) up[k] = kept; }); idle.up = up; }
    if (crew > 0 && Array.isArray(old.grid) && Array.isArray(idle.grid)) { const best = old.grid.map(v => v | 0).filter(v => v > 0).sort((a, c) => c - a).slice(0, crew), grid = idle.grid.slice(); best.forEach((lv, i) => { if (i < grid.length && lv > ((grid[i]) | 0)) grid[i] = lv; }); idle.grid = grid; }
    return {...patch, idle}; };
  if (W.doRebirth && !W.doRebirth._pts) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = mines(P, r.patch); } catch (e) {} return r; }; W.doRebirth._pts = 1; W.doRebirth._pt = o._pt; }
  // the Rebirth day streak: st = {d:'YYYY-MM-DD' of the last Rebirth day, n, best}. true = the gap is covered by the nodes you own.
  const keepStr = (P, st) => { try { const cover = E.ptVal(P, 'rbStrDays') | 0; if (!cover || !st || !st.d) return false; const gap = Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(st.d)) / 864e5); return gap >= 2 && gap <= cover + 1; } catch (e) { return false; } };
  window.WLTreeStars = {mines, keepStr};
})();
