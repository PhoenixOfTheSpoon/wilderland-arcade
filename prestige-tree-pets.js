// PRESTIGE-TREE-PETS (28m, stage B part 2): the Pets and Home bough. 22 nodes in five chains, and the hooks that make them work.
// Everything here only wraps functions on window.WLH (pets.js) and reads owned nodes with WLE.ptVal. Rebirth never touches pets; neither does this file.
//   petXp     pets earn this % more XP from the runs you finish                 (wraps WLH.onPlay)
//   petShare  your resting pets (not the active one) get this % of that XP too  (wraps WLH.onPlay)
//   treatXp   treats and play-taps give this % more XP                          (wraps WLH.treatXp)
//   pet2      a SECOND pet you choose (P.ptPet2) adds this % of its own perk    (wraps WLH.perkVal). THE ONE cannot be the second pet.
//   petFull   a pet's perk grows at full speed up to Lv 60 + this (after that each level counts a quarter, as before)   (wraps WLH.perkPct)
// All five keys are 'max': the strongest link you own counts. Loaded after pets.js; the tree list is rebuilt so the new nodes appear.
(function () { const E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!E || !D || !E.ptVal || D._pets) return; D._pets = 1;
  const add = (from, key, L) => { let req = from; L.forEach(([id, r, n, v, d, extra]) => { D.NODES.push(Object.assign({id, b:'pets', r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); };
  Object.assign(D.VAL, {petXp:'max', petShare:'max', treatXp:'max', pet2:'max', petFull:'max'});
  add(null, 'petXp', [[10, 'common', 'Good Company'], [20, 'common', 'Play Time'], [35, 'uncommon', 'Best Friends'], [50, 'uncommon', 'Training Days'], [75, 'rare', 'Star Pupil'], [100, 'epic', 'Kindred Spirits']].map(([v, r, n], i) => ['pets_xp' + (i + 1), r, n, v, 'Your active pet earns ' + (v == 100 ? 'DOUBLE' : '+' + v + '%') + ' XP from every run you finish']));
  add('pets_xp1', 'petShare', [[5, 'uncommon', 'Watching and Learning'], [10, 'rare', 'Pet School'], [20, 'epic', 'Whole Pack'], [30, 'legendary', 'One Big Family']].map(([v, r, n], i) => ['pets_share' + (i + 1), r, n, v, 'Every pet you own that is NOT active also gets ' + v + '% of the XP your active pet earns from a run']));
  add('pets_xp2', 'treatXp', [[25, 'uncommon', 'Tasty Treats'], [50, 'rare', 'Gourmet Treats'], [100, 'epic', 'Feast']].map(([v, r, n], i) => ['pets_treat' + (i + 1), r, n, v, 'Treats and play-taps give your pet ' + (v == 100 ? 'DOUBLE' : '+' + v + '%') + ' XP']));
  const PK = {k:'ptPet2', label:'Second pet', opts:'pets'};
  add('pets_xp3', 'pet2', [[25, 'rare', 'Side by Side'], [40, 'epic', 'Two Companions'], [50, 'epic', 'Partners'], [60, 'legendary', 'Inseparable'], [75, 'legendary', 'Twin Hearts']].map(([v, r, n], i) => ['pets_two' + (i + 1), r, n, v, 'Choose a SECOND pet. It adds ' + v + '% of its own perk on top of your active pet. (THE ONE cannot be the second pet.)', {pick:PK}]));
  add('pets_two1', 'petFull', [[10, 'rare', 'Late Bloomer'], [20, 'epic', 'Still Growing'], [30, 'epic', 'Grown Strong'], [40, 'legendary', 'Full Grown']].map(([v, r, n], i) => ['pets_full' + (i + 1), r, n, v, 'A pet\'s perk grows at full speed up to Lv ' + (60 + v) + ' (it was Lv ' + (60 + (i ? [10, 20, 30][i - 1] : 0)) + '). After that each level still counts a quarter']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  const liveP = () => { try { return (A._rbP && A._rbP()) || {}; } catch (e) { return {}; } };
  const hook = () => { const H = window.WLH; if (!H || !H.perkVal || !H.onPlay) return false; if (H._pt) return true; H._pt = 1;
    // perk growth: the old formula is K x (levels up to 60, then a quarter each). K is read from the old function itself, so no pet number is copied here.
    const opct = H.perkPct; H.perkPct = (pet, lv) => { const old = opct(pet, lv); try { const full = 60 + Math.min(40, E.ptVal(liveP(), 'petFull')); if (full <= 60 || lv <= 60) return old; const K = opct(pet, 60) / 60; return Math.round(K * (Math.min(full, lv) + Math.max(0, lv - full)*.25) * 100) / 100; } catch (e) { return old; } };
    // second pet: its own perk for this key, at the share you own
    const pet2 = (P, k, g) => { const sh = E.ptVal(P, 'pet2'), id = P.ptPet2; if (!sh || !id) return 0; const n = H.norm(P), d = n.own[id], pet = H.byId(id); if (!d || !pet || pet.r >= 8 || id === n.active || !pet.perk || pet.perk.k !== k) return 0; if (k == 'game' && pet.perk.g !== g) return 0; return H.perkPct(pet, H.lv(d.xp)) / 100 * sh / 100; };
    const opv = H.perkVal; H.perkVal = (P, k, g) => { const v = opv(P, k, g); try { return v + pet2(P, k, g); } catch (e) { return v; } };
    const ot = H.treatXp; H.treatXp = lv => { const v = ot(lv); try { return Math.round(v * (1 + E.ptVal(liveP(), 'treatXp')/100)); } catch (e) { return v; } };
    // XP from a run: the active pet gets more; resting pets get a share. The result keeps the old shape ({patch:{pets}} + whatever else addXp returned).
    const op = H.onPlay; H.onPlay = (P, mins) => { const r0 = op(P, mins); try { const more = E.ptVal(P, 'petXp'), share = E.ptVal(P, 'petShare'); if (!r0 || !r0.patch || !r0.patch.pets || (!more && !share)) return r0;
        const n0 = H.norm(P), act = n0.active, base = ((r0.patch.pets.own[act] || {}).xp || 0) - ((n0.own[act] || {}).xp || 0); if (!(base > 0)) return r0; let r = r0;
        if (more > 0) { const x = H.addXp(P, Math.round(base * (1 + more/100)), act); if (x && x.patch) r = x; }
        if (share > 0) { const got = Math.round(base * (1 + more/100) * share/100), own = {...r.patch.pets.own}; if (got > 0) Object.keys(own).forEach(id => { if (id !== act) own[id] = {...own[id], xp:(own[id].xp || 0) + got}; }); r = {...r, patch:{...r.patch, pets:{...r.patch.pets, own}}}; }
        return r; } catch (e) { return r0; } };
    return true; };
  if (!hook()) { let tries = 0; const t = setInterval(() => { if (hook() || ++tries > 120) clearInterval(t); }, 500); }
  window.WLTreePets = {hook, info:P => { const H = window.WLH; if (!H) return ''; const n = H.norm(P), id = P.ptPet2; return id && n.own[id] ? 'Second pet: ' + H.name(id) + (id === n.active ? ' (it is your active pet right now, so it adds nothing extra)' : '') + '.' : 'Pick your second pet below.'; }};
})();
