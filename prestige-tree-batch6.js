// PRESTIGE-TREE-BATCH6 (37w, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Machines).
// 20 nodes, 297 new + 22 old = 319 built. Loaded right after prestige-tree-batch5.js. Every node changes a rule; none multiplies all tickets;
// nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   mastShop     every Machine Mastery level makes that machine's Workshop upgrades this % cheaper        the shell's upgCost asks Arcade._ptUpgCut(u) (here)
//   mastCross    every 10 / 6 / 4 / 3 / 2 finished runs on OTHER machines count as 1 run toward the         prestige-tree-fx.js mastLv asks WLTreeFx.cross (set here)
//                FAVORITE machine's Mastery (1..5)
//   keepFavMult  this % of the FAVORITE machine's Machine Multiplier levels is kept through a Rebirth      here (wraps WLP.doRebirth, only ADDS to the patch)
//   expAuto      auto-buy for Arcade Expansions: 1 = levels, 2 = also their special upgrades.               the shell's one-second timer asks WLTreeB6.autoExp(P)
//                OFF until the player switches it on on the node's card (P.ptAutoExp, in PEXTRA)
//   comboFavMore Home Fire also counts the second favorite (1), the third (2), the Machine of the Day (3)  here (wraps WLE.comboWarmMs)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b6) return; D._b6 = 1;
  const add = (b, from, key, L, extra) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {mastShop:'max', mastCross:'max', keepFavMult:'max', expAuto:'max', comboFavMore:'max'});
  // MACHINES
  const SHOP = [[2, 'common', 'Shop Talk'], [3, 'common', 'Trade Discount'], [4, 'uncommon', 'Friends in the Workshop'], [5, 'uncommon', 'Master Rates'], [6, 'epic', 'Guild Prices']];
  add('mach', 'mach_mast', 'mastShop', SHOP.map(([v, r, n], i) => ['mach_shop' + (i + 1), r, n, v, 'Every Machine Mastery level a machine has makes its Workshop upgrades ' + v + '% cheaper' + (i ? ' (it was ' + SHOP[i - 1][0] + '%)' : '') + ': ' + v*5 + '% off at Mastery Lv 5, ' + v*10 + '% at Lv 10']));
  const DIV = [0, 10, 6, 4, 3, 2];
  add('mach', 'mach_mast', 'mastCross', [[1, 'common', 'Cross Training'], [2, 'common', 'Transferable Skills'], [3, 'uncommon', 'Well Rounded'], [4, 'rare', 'All-Rounder'], [5, 'epic', 'Jack of All Machines']].map(([v, r, n], i) => ['mach_cross' + (i + 1), r, n, v, 'Every ' + DIV[v] + ' finished runs on your OTHER machines count as 1 more run toward your FAVORITE machine\u2019s Mastery' + (i ? ' (it was every ' + DIV[i] + ')' : '') + '. Runs you already finished count']));
  // ROOTS
  const FM = [[30, 'common', 'Favorite Dial'], [40, 'common', 'Painted Dial'], [50, 'uncommon', 'Brass Dial'], [60, 'rare', 'Engraved Dial'], [75, 'epic', 'Heirloom Dial']];
  add('roots', 'root_favtool1', 'keepFavMult', FM.map(([v, r, n], i) => ['root_favmult' + (i + 1), r, n, v, NR + 'keep ' + v + '% of your FAVORITE machine\u2019s Machine Multiplier levels through a Rebirth' + (i ? ' (it was ' + FM[i - 1][0] + '%)' : '') + ', rounded down']));
  // AUTOMATION (a node with a choice: OFF until you switch it on)
  const PICK = {pick:{k:'ptAutoExp', label:'Auto-buy Arcade Expansions', opts:[[0, 'Off'], [1, 'On']]}};
  add('auto', 'auto1', 'expAuto', [['auto_exp1', 'common', 'Building Crew', 1, 'Auto-buy can also buy Arcade Expansion levels for you, the cheapest first. It uses the share of your tickets and the pace you chose in Settings, Auto-buy, and never buys a level that costs as much as your next Rebirth. It is OFF until you switch it on here'],
    ['auto_exp2', 'uncommon', 'Ribbon Cutters', 2, 'Auto-buy for Arcade Expansions also buys an expansion\u2019s special upgrades as soon as its level allows them. Same share of your tickets, same switch']], PICK);
  // COMBOS
  add('combo', 'combo_fav1', 'comboFavMore', [[1, 'uncommon', 'Guest Hearth', 'Home Fire also counts your SECOND favorite machine: while your last run was on it, your combo stays warm as long as on your favorite. (You choose a second favorite with Second Favorite, on the Machines bough)'],
    [2, 'rare', 'Family Hearth', 'Home Fire also counts your THIRD favorite machine: while your last run was on it, your combo stays warm as long as on your favorite'],
    [3, 'epic', 'Hearth of the Day', 'Home Fire also counts the Machine of the Day: while your last run was on it, your combo stays warm as long as on your favorite']].map(([v, r, n, d], i) => ['combo_hfire' + (i + 1), r, n, v, d]));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node; Workshop prices and the combo's warm time are read very often)
  const NONE = {shop:0, cross:0, fmult:0, exp:0, hfire:0, fh:0, f2:false, f3:false, fd:false, mast:false}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, shop:Math.max(0, Math.min(6, E.ptVal(P, 'mastShop') | 0)), cross:DIV[Math.max(0, Math.min(5, E.ptVal(P, 'mastCross') | 0))], fmult:Math.max(0, Math.min(75, E.ptVal(P, 'keepFavMult') | 0)), exp:Math.max(0, Math.min(2, E.ptVal(P, 'expAuto') | 0)),
        hfire:Math.max(0, Math.min(3, E.ptVal(P, 'comboFavMore') | 0)), fh:+E.ptVal(P, 'comboFavH') || 0, f2:!!E.ptVal(P, 'fav2'), f3:!!E.ptVal(P, 'fav3'), fd:!!E.ptVal(P, 'favDaily'), mast:!!E.ptVal(P, 'mastery')}; memo.set(t, o); } return o; };
  const F = () => window.WLTreeFx || {};
  // MACHINES · Cross Training: the extra runs the favorite machine's Mastery counts (prestige-tree-fx.js adds them to the favorite's own runs)
  const cross = (P, g) => { try { const d = fx(P).cross; if (!d || !g || g !== P.ptFav || !P.played || typeof P.played != 'object') return 0; let s = 0; Object.keys(P.played).forEach(x => { if (x !== g && x !== '2048') s += Math.max(0, P.played[x] | 0); }); return Math.floor(s/d); } catch (e) { return 0; } };
  try { if (window.WLTreeFx) window.WLTreeFx.cross = cross; } catch (e) {}
  // MACHINES · Shop Talk: how many % cheaper the Workshop is for this machine (0 without the node or without Mastery; 60 at most)
  const shopCut = (P, g) => { try { const f = fx(P); if (!f.shop || !f.mast || !g || !F().mastLv) return 0; return Math.max(0, Math.min(60, f.shop * F().mastLv(P, g))); } catch (e) { return 0; } };
  // the shell's upgCost(u, L) knows only the upgrade; each upgrade object belongs to one machine. One answer per machine for each profile object
  // (the shell replaces the profile object on every change), looked at again after 2 seconds.
  const gidOf = new WeakMap(); let mapped = false, cP = null, cT = 0, cM = {};
  A._ptUpgCut = u => { try { const P = A._rbP && A._rbP(); if (!P || !fx(P).shop) return 1; if (!mapped && A.upgList) { const U = A.upgList(); Object.keys(U).forEach(g => (U[g] || []).forEach(x => gidOf.set(x, g))); mapped = true; }
      const g = gidOf.get(u); if (!g) return 1; const now = Date.now(); if (cP !== P || now - cT > 2000) { cP = P; cT = now; cM = {}; } let c = cM[g]; if (c == null) c = cM[g] = shopCut(P, g); return 1 - c/100; } catch (e) { return 1; } };
  // ROOTS · Favorite Dial: only ADDS (the kept level is never lower than what the patch already holds)
  const reb = (P, patch) => { const pct = fx(P).fmult, g = P && P.ptFav, v = g && P.mult && P.mult.game && typeof P.mult.game == 'object' ? P.mult.game[g] : 0; if (!(pct > 0) || !patch || typeof v != 'number' || !isFinite(v) || !(v > 0)) return patch;
    const kept = Math.floor(v*pct/100), pm = patch.mult && typeof patch.mult == 'object' ? patch.mult : {}, gm = pm.game && typeof pm.game == 'object' ? pm.game : {}; if (!(kept > (+gm[g] || 0))) return patch; return {...patch, mult:{...pm, game:{...gm, [g]:kept}}}; };
  if (W.doRebirth && !W.doRebirth._b6) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b6 = 1; ['_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // AUTOMATION · Building Crew: the profile patch for one round of auto-buy, or null. Same engine, share and amount as Settings, Auto-buy (WLP.autoPlan);
  // like the Expansions page, never a level or an upgrade that costs as much as the next Rebirth. Ribbon Cutters buys the special upgrades first.
  const autoExp = P => { try { const lv = fx(P).exp; if (!lv || !P || +P.ptAutoExp !== 1 || !(P.tickets > 0) || !W.autoPlan || !E.EXP || !E.expCost) return null;
      const need = W.rebirthNeed(P), exp = {...(P.exp || {})}, expUp = {...(P.expUp || {})}, M = E.MILES || []; let budget = P.tickets * W.autoShare(P), spent = 0, ups = 0;
      if (lv >= 2 && E.upCost) E.EXP.forEach(x => { let i = expUp[x.k] | 0; while (i < M.length && (exp[x.k] | 0) >= M[i]) { const c = E.upCost(x, i); if (!(c <= budget - spent) || !(c < need)) break; spent += c; i++; ups++; } if (i > (expUp[x.k] | 0)) expUp[x.k] = i; });
      const pl = W.autoPlan(E.EXP.map(x => ({id:x.k, lv:exp[x.k] | 0, max:Infinity, cost:L => E.expCost(x, L), raw:1})), budget - spent, W.autoQty(P), need);
      if (!pl.n && !ups) return null; Object.keys(pl.buy).forEach(k => { if (pl.buy[k]) exp[k] = (exp[k] | 0) + pl.buy[k]; }); spent += pl.spent; if (!(spent >= 0) || spent > P.tickets) return null;
      const patch = {tickets:P.tickets - spent}; if (pl.n) patch.exp = exp; if (ups) patch.expUp = expUp; return patch; } catch (e) { return null; } };
  // COMBOS · Guest Hearth: Home Fire's hours for one more machine. The older readers are asked again with that machine in the favorite's place, so
  // everything they add for the favorite (the hours, time inside a cabinet) is the same. Only ever longer.
  const favMore = (P, g, lv) => !!g && g !== P.ptFav && ((fx(P).f2 && g === P.ptFav2) || (lv >= 2 && fx(P).f3 && g === P.ptFav3) || (lv >= 3 && fx(P).fd && !!F().daily && g === F().daily(P)));
  if (E.comboWarmMs && !E.comboWarmMs._b6) { const o = E.comboWarmMs; E.comboWarmMs = P => { const ms = o(P); try { const f = fx(P), c = P && P.combo; if (f.hfire > 0 && f.fh > 0 && c && c.g && favMore(P, c.g, f.hfire)) return Math.max(ms, o({...P, ptFav:c.g})); } catch (e) {} return ms; };
    E.comboWarmMs._b6 = 1; E.comboWarmMs._b5 = o._b5; E.comboWarmMs._pt = o._pt; E.comboWarmMs._crown = o._crown; }
  try { const I = F().info; if (I) { I.mach_shop1 = (P, games) => { const L = (games || []).map(x => [x.title, shopCut(P, x.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4); return L.length ? 'Workshop prices now: ' + L.map(x => x[0] + ' ' + x[1] + '% off').join(' \u00b7 ') : 'No machine has a Mastery level yet.'; };
      I.mach_cross1 = P => P.ptFav ? 'Your favorite machine counts ' + cross(P, P.ptFav).toLocaleString('en-US') + ' more runs from your other machines.' : 'Choose a favorite machine first (Favorite Machine).';
      I.auto_exp1 = P => 'Auto-buy for Arcade Expansions is ' + (+P.ptAutoExp === 1 ? 'ON' : 'OFF') + '. It may spend up to ' + Math.round(W.autoShare(P)*100) + '% of your tickets at a time.';
      I.root_favmult1 = P => P.ptFav ? 'Your next Rebirth keeps ' + Math.floor(((((P.mult || {}).game || {})[P.ptFav]) | 0) * fx(P).fmult/100) + ' Machine Multiplier levels on your favorite machine.' : 'Choose a favorite machine first (Favorite Machine).'; } } catch (e) {}
  window.WLTreeB6 = {fx, cross, shopCut, reb, autoExp, favMore, DIV};
})();
