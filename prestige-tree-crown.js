// PRESTIGE-TREE-CROWN (28v): the four Crown capstones. Wilderland rarity, 92,273 Diamond Stars each. Each one NEEDS the top nodes of several boughs
// (the `needs` list, checked by WLTree.can) and bends one big rule. None of them multiplies all tickets.
//   crown_warm  Everwarm          your combo never goes cold                                   (comboForever: wraps WLE.comboWarmMs)
//   crown_fest  Festival          three Machines of the Day instead of one                     (favDailyN: wraps WLE.ptGame)
//   crown_ever  Evergreen         a Rebirth no longer lowers your Arcade Expansions            (keepExp 100: the Roots rule already reads it)
//   crown_hand  Open Hand         Kind Machine's sure capsule is Legendary or better           (capPityR 4: read in prestige-tree-fx.js)
// Loaded after pets.js and the other bough files, so every needed node exists when the list is rebuilt.
(function () { const E = window.WLE, D = window.WLTreeData; if (!E || !D || !E.ptVal || D._crown) return; D._crown = 1;
  Object.assign(D.VAL, {comboForever:'flag', favDailyN:'max', capPityR:'max'});
  const name = id => (D.NODES.find(n => n.id == id) || {n:id}).n, N = (id, n, d, fx, needs) => D.NODES.push({id, b:'crown', r:'wild', req:null, n, d:d + ' Needs: ' + needs.map(name).join(', ') + '.', fx, needs});
  N('crown_warm', 'Everwarm', 'Your combo never goes cold. It stays warm between runs for as long as you like, on every machine.', {comboForever:1}, ['combo_warm8', 'combo_fav3', 'luck_shield5']);
  N('crown_fest', 'Festival', 'Three machines are Machine of the Day, not one. Each gets your favorite bonus for that day.', {favDailyN:3}, ['mach_daily', 'mach_fav3', 'mach_cap5', 'pets_two5']);
  N('crown_ever', 'Evergreen', 'From your next Rebirth: a Rebirth no longer lowers your Arcade Expansions. Every level is kept.', {keepExp:100}, ['root_keep7', 'root_tools8', 'root_one2', 'stars_crew3', 'auto_plan3']);
  N('crown_hand', 'Open Hand', 'Kind Machine\'s sure capsule is Legendary or better (it was Epic or better). Capsules still never give Cosmic or Wilderland prizes.', {capPityR:4}, ['prize_pity9', 'prize_fresh4', 'luck_pair3', 'learn_try2']);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  if (E.comboWarmMs && !E.comboWarmMs._crown) { const o = E.comboWarmMs; E.comboWarmMs = P => E.ptVal(P, 'comboForever') ? 3.2e13 /* about a thousand years */ : o(P); E.comboWarmMs._crown = 1; E.comboWarmMs._pt = o._pt; }
  // Festival: the two machines after today's Machine of the Day (same list, same order as prestige-tree-fx.js: the machines you have played, by id)
  const dayNo = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 864e5); };
  const fest = P => { const n = E.ptVal(P, 'favDailyN') | 0; if (n < 2 || !E.ptVal(P, 'favDaily')) return []; const L = Object.keys(P.played || {}).filter(g => g !== '2048' && (P.played[g] | 0) > 0).sort(); if (L.length < 2) return []; const out = []; for (let k = 1; k < n && k < L.length; k++) out.push(L[(dayNo() + k) % L.length]); return out; };
  if (E.ptGame && !E.ptGame._crown) { const og = E.ptGame; E.ptGame = (P, g) => { const v = og(P, g); try { if (!g || !fest(P).includes(g)) return v; const first = window.WLTreeFx && window.WLTreeFx.daily ? window.WLTreeFx.daily(P) : null;
        if (g === P.ptFav || g === first || (E.ptVal(P, 'fav2') && g === P.ptFav2) || (E.ptVal(P, 'fav3') && g === P.ptFav3)) return v;   /* already a favorite some other way: the bonus is given once */ return v * E.pt(P).fav; } catch (e) { return v; } }; E.ptGame._crown = 1; E.ptGame._pt = og._pt; }
  window.WLTreeCrown = {fest};
})();
