// PRESTIGE-TREE-BATCH8 (37y, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Prizes, Combos,
// Rebirth and Stars, Roots). 20 nodes, 337 new + 22 old = 359 built. Loaded right after prestige-tree-batch7.js. Every node changes a rule; none
// multiplies all tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   capShelf     a capsule prize of a rarity whose capsule prizes you ALL own rolls again, up to this many     here (wraps WLP.rollCap; only ever calls the roll it wrapped)
//                times, and the first rarer prize is kept (1..5)
//   capCent      every 100th / 80th / 60th / 50th capsule you open is Legendary or better (1..4)              here (same wrap; never above Mythic)
//   comboTour    a machine that is not one of the last 5 / 4 / 3 / 2 machines you played grows a WARM combo   here (wraps WLP.payout; the old payout does the sums)
//                by 1 more (1..4), by 2 more (5). The last machines are kept in P.combo.h (the combo's own saved object)
//   keepFavMore  Favorite Dial's share of Machine Multiplier levels is also kept on the second favorite (1),  here (wraps WLP.doRebirth, only ADDS to the patch)
//                the third (2), the Machine of the Day (3); each only with its Machines node owned
//   keepMultMin  every Multiplier you own a level of starts the next Rebirth at this level, never above what   here (same wrap)
//                you had (1..3)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b8) return; D._b8 = 1;
  const add = (b, from, key, L, extra) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {capShelf:'max', capCent:'max', comboTour:'max', keepFavMore:'max', keepMultMin:'max'});
  // PRIZES
  add('prize', 'prize_fresh', 'capShelf', [[1, 'common', 'Full Shelf'], [2, 'common', 'Crowded Shelf'], [3, 'uncommon', 'Second Shelf'], [4, 'rare', 'Display Case'], [5, 'epic', 'Trophy Wall']].map(([v, r, n], i) => ['prize_shelf' + (i + 1), r, n, v,
    'When a capsule gives a prize of a rarity you have finished (you own every capsule prize of that rarity), it rolls ' + (v == 1 ? 'one more time' : 'up to ' + v + ' more times') + ' and keeps the first rarer prize' + (i ? ' (it was ' + (i == 1 ? 'one more time' : 'up to ' + i + ' times') + ')' : '') + '. Never Cosmic or Wilderland']));
  const CENT = [0, 100, 80, 60, 50];
  add('prize', 'prize_pity', 'capCent', [[1, 'uncommon', 'Hundredth Capsule'], [2, 'uncommon', 'Milestone Capsule'], [3, 'rare', 'Banner Capsule'], [4, 'epic', 'Jubilee Capsule']].map(([v, r, n], i) => ['prize_cent' + (i + 1), r, n, v,
    'Every ' + CENT[v] + 'th capsule you open is Legendary or better' + (i ? ' (it was every ' + CENT[i] + 'th)' : '') + '. Never Cosmic or Wilderland']));
  // COMBOS
  const TOUR = [null, [5, 1], [4, 1], [3, 1], [2, 1], [2, 2]];
  add('combo', 'combo_keep', 'comboTour', [[1, 'common', 'Scenic Route'], [2, 'common', 'Change of Scenery'], [3, 'uncommon', 'Grand Tour'], [4, 'uncommon', 'World Tour'], [5, 'rare', 'Tour de Force']].map(([v, r, n], i) => ['combo_tour' + (i + 1), r, n, v,
    v < 5 ? 'While your combo is warm, a run on a machine that is not one of the last ' + TOUR[v][0] + ' machines you played grows your combo by 1 more' + (i ? ' (it was the last ' + TOUR[i][0] + ')' : '') + '. Never past the combo\u2019s top'
      : 'While your combo is warm, a run on a machine that is not one of the last 2 machines you played grows your combo by 2 more (it was 1 more). Never past the combo\u2019s top']));
  // ROOTS
  add('roots', 'root_favmult1', 'keepFavMore', [[1, 'uncommon', 'Guest Dial', 'your SECOND favorite machine keeps the same share of its Machine Multiplier levels as your favorite (Favorite Dial). You choose a second favorite with Second Favorite, on the Machines bough'],
    [2, 'rare', 'Family Dial', 'your THIRD favorite machine also keeps the same share of its Machine Multiplier levels as your favorite'],
    [3, 'epic', 'Dial of the Day', 'the Machine of the Day (the one of the day you Rebirth) also keeps the same share of its Machine Multiplier levels as your favorite']].map(([v, r, n, d], i) => ['root_gdial' + (i + 1), r, n, v, NR + d]));
  // REBIRTH AND STARS
  add('stars', 'stars_mult1', 'keepMultMin', [[1, 'common', 'First Notch'], [2, 'common', 'Second Notch'], [3, 'uncommon', 'Third Notch']].map(([v, r, n], i) => ['stars_notch' + (i + 1), r, n, v,
    NR + 'every Multiplier you own at least ' + (v == 1 ? 'one level' : v + ' levels') + ' of starts at Lv ' + v + (i ? ' (it was Lv ' + i + ')' : '') + ': the Prize Counter multipliers and every machine multiplier. A multiplier never starts higher than you had it']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node; capsules are rolled hundreds at a time and the payout is read often)
  const NONE = {shelf:0, cent:0, tour:null, more:0, min:0, fmult:0, f2:false, f3:false, fd:false}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, shelf:Math.max(0, Math.min(5, E.ptVal(P, 'capShelf') | 0)), cent:CENT[Math.max(0, Math.min(4, E.ptVal(P, 'capCent') | 0))], tour:TOUR[Math.max(0, Math.min(5, E.ptVal(P, 'comboTour') | 0))], more:Math.max(0, Math.min(3, E.ptVal(P, 'keepFavMore') | 0)),
        min:Math.max(0, Math.min(3, E.ptVal(P, 'keepMultMin') | 0)), fmult:Math.max(0, Math.min(75, E.ptVal(P, 'keepFavMult') | 0)), f2:!!E.ptVal(P, 'fav2'), f3:!!E.ptVal(P, 'fav3'), fd:!!E.ptVal(P, 'favDaily')}; memo.set(t, o); } return o; };
  // PRIZES · Full Shelf. The capsule prizes of each rarity, picked exactly as the arcade's own roll picks them (prizes2.js rollCap1): Common to Mythic,
  // no season prizes, nothing a capsule cannot hold. A rarity is "finished" when every one of them is owned.
  let POOL = null; const pools = () => { if (!POOL) { const C = (W.catalog ? W.catalog() : []) || [], o = [[], [], [], [], [], []]; C.forEach(it => { if (it && it.r >= 0 && it.r <= 5 && !it.season && !it.noCap && it.col !== 'golden' && !it.repeat) o[it.r].push(it.id); }); if (!C.length) return o; POOL = o; } return POOL; };
  const shelfDone = (P, r) => { const L = pools()[r], own = (P && P.prizes) || {}; if (!L || !L.length) return false; for (let i = 0; i < L.length; i++) if (!own[L[i]]) return false; return true; };
  // PRIZES · Hundredth Capsule. P.capsules counts the capsules BEFORE this one (as for the Kind Machine).
  const centHit = P => { const N = fx(P).cent; return N > 0 && ((Math.max(0, P.capsules | 0)) + 1) % N == 0; }, centLeft = P => { const N = fx(P).cent; return N ? N - (Math.max(0, P.capsules | 0) % N) : 0; };
  // Both rules only call the roll they wrapped (which ends in the arcade's own roll: Common to Mythic). The sure Legendary tries this capsule a few
  // times, then the Mega Capsule's odds (Legendary or better 65%), like the Kind Machine's own fix in prestige-tree-fx.js. Never the Golden Capsule.
  if (W.rollCap && !W.rollCap._b8) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try { if (!it || !c || c.gold) return it; const f = fx(P);
        if (f.cent && it.r < 4 && centHit(P)) { for (let k = 0; k < 12 && it.r < 4; k++) { const x = oc.call(this, c, P); if (x && x.r > it.r && x.r <= 5) it = x; }
          const mega = it.r < 4 && (W.CAPS || []).find(q => q.id == 'cosmic' && !q.gold); if (mega) for (let k = 0; k < 60 && it.r < 4; k++) { const x = oc.call(this, mega, P); if (x && x.r > it.r && x.r <= 5) it = x; } }
        if (f.shelf && it.r < 5 && shelfDone(P, it.r)) { for (let k = 0; k < f.shelf; k++) { const x = oc.call(this, c, P); if (x && x.r > it.r && x.r <= 5) { it = x; break; } } } } catch (e) {} return it; };
    W.rollCap._b8 = 1; ['_b4', '_b1', '_pt'].forEach(k => { W.rollCap[k] = oc[k]; }); }
  // COMBOS · Scenic Route. The last machines played (no machine twice in a row), newest last, are kept in the combo's own saved object (P.combo.h).
  // The extra step is given the way Encore gives its rule: the old payout gets a copy of the profile whose warm combo already reads that much
  // higher, so the multiplier, the lines, the top of the combo and the saved number all come from the old code. A cold combo gets nothing extra.
  const KEEP = 5, hist = c => { const h = c && Array.isArray(c.h) ? c.h.filter(x => typeof x == 'string').slice(-KEEP) : []; if (c && typeof c.g == 'string' && c.g && c.g[0] != '~' && h[h.length - 1] !== c.g) h.push(c.g); return h.slice(-KEEP); };
  const tourAdd = (P, g) => { try { const t = fx(P).tour, c = P && P.combo; if (!t || !g || !c || !c.g || c.g === g || !(c.t > 0) || Date.now() - c.t > E.comboWarmMs(P)) return 0; return hist(c).slice(-t[0]).includes(g) ? 0 : t[1]; } catch (e) { return 0; } };
  if (W.payout && !W.payout._b8) { const op = W.payout; W.payout = function (P, g, tix) { let on = false, h = null; try { on = !!fx(P).tour; if (on) { h = hist(P.combo); if (h[h.length - 1] !== g) h.push(g); h = h.slice(-KEEP); } } catch (e) { on = false; }
      if (!on) return op.apply(this, arguments); let r = null, ad = 0; try { ad = tourAdd(P, g); } catch (e) { ad = 0; }
      r = ad > 0 && W.comboNow ? op.call(this, {...P, combo:{...P.combo, n:W.comboNow(P) + ad}}, g, tix) : op.apply(this, arguments);
      try { if (r && r.patch && r.patch.combo && h) r.patch = {...r.patch, combo:{...r.patch.combo, h}}; } catch (e) {} return r; }; W.payout._b8 = 1; W.payout._pt = op._pt; }
  // ROOTS · Guest Dial and REBIRTH AND STARS · First Notch: only ADD (a kept level is never lower than what the patch already holds, and never
  // higher than the level the player had).
  const guests = P => { const f = fx(P), F = window.WLTreeFx || {}, L = []; if (!P || !f.more || !f.fmult) return L; const fav = P.ptFav, put = g => { if (g && typeof g == 'string' && g !== fav && !L.includes(g)) L.push(g); };
    if (f.f2) put(P.ptFav2); if (f.more >= 2 && f.f3) put(P.ptFav3); if (f.more >= 3 && f.fd && F.daily) { try { put(F.daily(P)); } catch (e) {} } return L; };
  const reb = (P, patch) => { const f = fx(P), om = P && P.mult; if (!patch || !om || typeof om != 'object' || (!f.min && !(f.more && f.fmult))) return patch;
    const pm = patch.mult && typeof patch.mult == 'object' ? patch.mult : {}, mult = {...pm}, og = om.game && typeof om.game == 'object' ? om.game : {}, gm = {...(pm.game && typeof pm.game == 'object' ? pm.game : {})}; let ch = false, cg = false; const num = v => typeof v == 'number' && isFinite(v) && v > 0;
    if (f.min) { Object.keys(om).forEach(k => { const v = om[k]; if (k == 'game' || !num(v)) return; const kept = Math.min(Math.floor(v), f.min); if (kept > (+mult[k] || 0)) { mult[k] = kept; ch = true; } });
      Object.keys(og).forEach(g => { const v = og[g]; if (!num(v)) return; const kept = Math.min(Math.floor(v), f.min); if (kept > (+gm[g] || 0)) { gm[g] = kept; cg = true; } }); }
    guests(P).forEach(g => { const v = og[g]; if (!num(v)) return; const kept = Math.floor(v*f.fmult/100); if (kept > (+gm[g] || 0)) { gm[g] = kept; cg = true; } });
    if (cg) { mult.game = gm; ch = true; } return ch ? {...patch, mult} : patch; };
  if (W.doRebirth && !W.doRebirth._b8) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b8 = 1; ['_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  try { const I = window.WLTreeFx && window.WLTreeFx.info, RN = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary']; if (I) {
      I.prize_shelf1 = P => { const L = RN.filter((n, r) => shelfDone(P, r)); return L.length ? 'Rarities you have finished: ' + L.join(', ') + '.' : 'You have not finished a rarity yet. The Trophy Room shows what is missing.'; };
      I.prize_cent1 = P => { const n = centLeft(P); return n ? 'Your next sure Legendary or better: ' + (n == 1 ? 'your next capsule.' : 'in ' + n + ' capsules.') : ''; };
      I.combo_tour1 = (P, games) => { const h = hist(P.combo), t = fx(P).tour; if (!t) return ''; const L = h.slice(-t[0]).map(g => ((games || []).find(x => x.id == g) || {}).title || g); return L.length ? 'The last machines you played: ' + L.join(', ') + '. Any other machine grows a warm combo faster.' : 'Play a machine to start.'; };
      I.root_gdial1 = (P, games) => { const L = guests(P).map(g => ((games || []).find(x => x.id == g) || {}).title || g); return !fx(P).fmult ? 'This needs Favorite Dial (Roots).' : L.length ? 'Machines that keep the share now: ' + L.join(', ') + '.' : 'No machine yet: choose a second favorite on the Machines bough.'; }; } } catch (e) {}
  window.WLTreeB8 = {fx, shelfDone, pools, centHit, centLeft, hist, tourAdd, guests, reb, CENT, TOUR};
})();
