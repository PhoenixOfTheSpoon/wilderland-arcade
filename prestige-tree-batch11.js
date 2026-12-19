// PRESTIGE-TREE-BATCH11 (38b, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Automation, then
// Pets and Home, Roots, Prizes). 20 nodes, 397 new + 22 old = 419 built. Loaded right after prestige-tree-batch10.js. This batch opens a part of the
// arcade no node had changed: the Mystery Pet EGGS (pets.js). Every node changes a rule; none multiplies tickets; nothing resets. All keys are 'max'
// (the strongest link you own counts). Where each is read:
//   eggFresh   an egg that would hatch a pet you already have looks again, up to N times, among pets of the      pets.js hatch asks WLH.hatchFx(P, pet, own)
//              SAME rarity for one you do not have (the odds printed on the egg do not change)
//   eggTreat   a duplicate pet from an egg also leaves N treats (1..3)                                           pets.js hatch asks WLH.eggFx(P, dups, own, active)
//   eggTreatR  ... times the duplicate's rarity step: Common x1, Uncommon x2, Rare x3 and so on (1)              WLH.eggFx
//   eggShare   that % of a duplicate's bonus XP is also given to the ACTIVE pet (25..100)                        WLH.eggFx
//   eggChal    eggs you hatch count as prizes bought for "Buy prizes" challenges (1)                             pets.js hatch asks WLH.eggChal(P, n)
//   owedAuto   Lost and Found TICKET rewards claim themselves (1); capsules keep their reveal                    the shell's one-second timer asks WLTreeB11.owedClaim(P)
//   treatBench the Treat Dispenser feeds your lowest-level pet when the active one is fully grown (1);           the shell's one-second timer asks WLTreeB11.autoTreat(P)
//              the player may choose the lowest-level pet always (2: P.ptTreatTo, new in PEXTRA)
//   startExp   every Arcade Expansion you own a level of starts the next Rebirth at this level, never above      here (wraps WLP.doRebirth, only ADDS to the patch)
//              the level you had (1..3)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b11) return; D._b11 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text]...], extra): each link grows from the one before it
  const add = (b, from, key, L, extra) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {eggFresh:'max', eggTreat:'max', eggTreatR:'max', eggShare:'max', eggChal:'max', owedAuto:'max', treatBench:'max', startExp:'max'});
  // PETS AND HOME · Mystery Pet Eggs (Pet Shop, Eggs page). The odds printed on an egg decide the RARITY, as always; these nodes never change them.
  const NEST = [[1, 'common', 'Nest Sense'], [2, 'common', 'Careful Brooder'], [3, 'uncommon', 'Patient Brooder'], [4, 'uncommon', 'Wise Old Hen'], [6, 'epic', 'Master Hatcher']];
  add('pets', 'pets_xp1', 'eggFresh', NEST.map(([v, r, n], i) => ['pets_nest' + (i + 1), r, n, v,
    'When an egg would hatch a pet you already have, it looks again ' + (v == 1 ? 'once' : 'up to ' + v + ' times') + (i ? ' (it was ' + (NEST[i - 1][0] == 1 ? 'once' : NEST[i - 1][0] + ' times') + ')' : '') + ' among pets of the SAME rarity and keeps the first one you do not have. The odds printed on the egg do not change']));
  add('pets', 'pets_nest1', 'eggTreat', [['pets_crumb1', 'common', 'Shell Crumbs', 1, 'A pet you already have that hatches from an egg also leaves 1 pet treat, on top of its bonus XP'],
    ['pets_crumb2', 'uncommon', 'Snack Shells', 2, 'A pet you already have that hatches from an egg also leaves 2 pet treats (it was 1)'],
    ['pets_crumb3', 'uncommon', 'Picnic Shells', 3, 'A pet you already have that hatches from an egg also leaves 3 pet treats (it was 2)']]);
  add('pets', 'pets_crumb3', 'eggTreatR', [['pets_crumb4', 'epic', 'Golden Yolk', 1, 'The treats a duplicate pet leaves are multiplied by how rare it is: Common x1, Uncommon x2, Rare x3, Epic x4, Legendary x5, Mythic x6 and so on']]);
  add('pets', 'pets_nest1', 'eggShare', [[25, 'common', 'Sibling Cheer'], [50, 'uncommon', 'Family Cheer'], [75, 'rare', 'Whole Nest Cheer'], [100, 'epic', 'Hatch Day Party']].map(([v, r, n], i) => ['pets_cheer' + (i + 1), r, n, v,
    'When a pet you already have hatches from an egg, your ACTIVE pet also gets ' + (v == 100 ? 'ALL' : v + '%') + ' of the bonus XP it earns' + (i ? ' (it was ' + [25, 50, 75][i - 1] + '%)' : '') + '. The hatched pet keeps its own bonus']));
  // PRIZES · one more receipt
  add('prize', 'prize_rcpt2', 'eggChal', [['prize_eggs', 'uncommon', 'Hatchery Receipt', 1, 'Every Mystery Pet Egg you hatch counts as a prize bought for "Buy prizes" challenges']]);
  // AUTOMATION
  add('auto', 'auto_lost', 'owedAuto', [['auto_owed', 'common', 'Returned Mail', 1, 'TICKET rewards waiting in your Lost and Found claim themselves. Capsules still wait for you on the Challenges page, so you see them open']]);
  add('auto', 'auto_treat1', 'treatBench', [['auto_bench1', 'common', 'Second Bowl', 1, 'When your active pet is fully grown, the Treat Dispenser feeds your lowest-level pet instead, one treat at a time, for the same XP as feeding by hand. Same switch as the Treat Dispenser']]);
  add('auto', 'auto_bench1', 'treatBench', [['auto_bench2', 'uncommon', 'Feeding Rota', 2, 'Choose who the Treat Dispenser feeds: your active pet (as before) or always the pet with the lowest level, so the whole pack grows together. Fully grown pets are never fed']],
    {pick:{k:'ptTreatTo', label:'The Treat Dispenser feeds', opts:[[0, 'My active pet'], [1, 'My lowest-level pet']]}});
  // ROOTS · a floor under your Arcade Expansions
  const PLOT = [[1, 'common', 'Cornerstones'], [2, 'common', 'Foundations'], [3, 'uncommon', 'Ground Floor']];
  add('roots', 'root_keep1', 'startExp', PLOT.map(([v, r, n], i) => ['root_plot' + (i + 1), r, n, v,
    NR + 'every Arcade Expansion you own a level of starts at Lv ' + v + (i ? ' (it was Lv ' + PLOT[i - 1][0] + ')' : '') + ', never above the level you had. The bigger of this and Deep Roots counts']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {fresh:0, treat:0, treatR:false, share:0, egg:false, owed:false, bench:0, plot:0}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, fresh:Math.max(0, Math.min(6, E.ptVal(P, 'eggFresh') | 0)), treat:Math.max(0, Math.min(3, E.ptVal(P, 'eggTreat') | 0)), treatR:(E.ptVal(P, 'eggTreatR') | 0) > 0, share:Math.max(0, Math.min(100, E.ptVal(P, 'eggShare') | 0)), egg:(E.ptVal(P, 'eggChal') | 0) > 0,
        owed:(E.ptVal(P, 'owedAuto') | 0) > 0, bench:Math.max(0, Math.min(2, E.ptVal(P, 'treatBench') | 0)), plot:Math.max(0, Math.min(8, E.ptVal(P, 'startExp') | 0))   /* 38h batch 17: First Floor (5), Upper Floors (8) */}; memo.set(t, o); } return o; };
  // PETS AND HOME · what the Eggs page asks (pets.js checks every answer again and keeps the old result when an answer is odd)
  const hookPets = () => { const H = window.WLH; if (!H || !H.PETS || !H.hatch) return false; if (H._b11) return true; H._b11 = 1;
    // Nest Sense: `pet` is the pet the egg hatched and the player already has it (own = the pets owned at this moment of a many-egg hatch)
    H.hatchFx = (P, pet, own, rnd) => { const n = fx(P).fresh; if (!n || !pet || !own || !own[pet.id]) return null; const pool = H.PETS.filter(x => x.r === pet.r); if (pool.length < 2) return null; rnd = rnd || Math.random;
      for (let i = 0; i < n; i++) { const q = pool[Math.floor(rnd()*pool.length)]; if (q && !own[q.id]) return q; } return null; };
    // Shell Crumbs / Golden Yolk / Sibling Cheer: dups = the duplicate pets of this hatch (each already got its own bonus XP in `own`)
    H.eggFx = (P, dups, own, active) => { const f = fx(P); if ((!f.treat && !f.share) || !Array.isArray(dups) || !dups.length || !own) return null; let treats = 0, xp = 0; const act = active && own[active] ? active : null;
      dups.forEach(d => { if (!d || !(d.r >= 0)) return; if (f.treat) treats += f.treat*(f.treatR ? Math.min(8, d.r | 0) + 1 : 1); if (f.share && act && d.id !== act) xp += Math.round(100*((d.r | 0) + 1)*f.share/100); });
      return {treats:Math.min(1e7, treats), xp, own:xp > 0 ? {...own, [act]:{...own[act], xp:(own[act].xp || 0) + xp}} : null}; };
    // Hatchery Receipt: the profile patch {chal} after n eggs, or null
    H.eggChal = (P, n) => { try { if (!fx(P).egg || !(n >= 1) || !W.chalBump) return null; const C = P && P.chal; if (!C || !['d', 'w'].some(w => C[w] && Array.isArray(C[w].list) && C[w].list.some(x => x && x.t == 'buy' && x.prog < x.n))) return null;
        return W.chalBump(P, x => { if (x.t == 'buy') x.prog = Math.min(x.n, x.prog + Math.floor(n)); }); } catch (e) { return null; } };
    return true; };
  if (!hookPets()) { let tries = 0; const iv = setInterval(() => { if (hookPets() || ++tries > 60) clearInterval(iv); }, 500); }
  // AUTOMATION · Returned Mail: {patch, tix} or null. Only ticket rewards; capsules (and anything else) stay in the Lost and Found.
  const isTix = r => !!r && r.k == 'tix' && r.v > 0 && isFinite(r.v);
  const owedClaim = P => { try { const C = P && P.chal, L = C && C.owed; if (!fx(P).owed || !Array.isArray(L) || !L.some(isTix)) return null; let tix = 0; L.forEach(r => { if (isTix(r)) tix += r.v; }); if (!(tix > 0) || !isFinite(tix)) return null;
      const rest = L.filter(r => !isTix(r)), C2 = {...C}; if (rest.length) C2.owed = rest; else delete C2.owed; return {patch:{chal:C2, tickets:(P.tickets || 0) + tix, earned:(P.earned || 0) + tix}, tix}; } catch (e) { return null; } };
  // AUTOMATION · Second Bowl / Feeding Rota. Asked instead of WLTreeB7.autoTreat; whenever the old rule applies (no node, the active pet is the one to
  // feed) the answer IS WLTreeB7.autoTreat's. Feeding the lowest-level pet: one treat every 5 seconds (Treat Dispenser), up to 25 a second (Open Pantry),
  // each treat to the pet that is lowest at that moment, for the pet page's own XP at that pet's level.
  let lastFed = 0; const autoTreat = (P, nowT) => { const B7 = window.WLTreeB7, old = () => B7 && B7.autoTreat ? B7.autoTreat(P, nowT) : null;
    try { const f = fx(P), H = window.WLH; if (!f.bench || !B7 || !P || +P.ptAutoTreat !== 1 || !H || !H.norm || !H.lv || !H.treatXp || !H.byId) return old(); const lv = B7.fx(P).treat; if (!lv) return old();
      const n = H.norm(P), MAX = H.lv(1e15), act = n.active && n.own[n.active] ? n.active : null, actFull = !act || H.lv(n.own[act].xp) >= MAX, lowest = actFull || (f.bench >= 2 && +P.ptTreatTo === 1); if (!lowest) return old();
      if (!(n.treats > 0)) return null; const now = nowT || Date.now(); if (lv < 2 && now - lastFed < 5000) return null; const own = {...n.own}; let left = n.treats, fed = 0;
      for (let i = 0, k = lv >= 2 ? 25 : 1; i < k && left > 0; i++) { let id = null, low = Infinity; Object.keys(own).forEach(q => { const x = (own[q] && own[q].xp) || 0; if (own[q] && H.byId(q) && H.lv(x) < MAX && x < low) { low = x; id = q; } }); if (!id) break;
        own[id] = {...own[id], xp:low + H.treatXp(H.lv(low))}; left--; fed++; }
      if (!fed) return null; lastFed = now; return {pets:{...n, own, treats:left}}; } catch (e) { return null; } };
  // ROOTS · Cornerstones: only ADDS. An expansion the player owned a level of starts at Lv N, never above the level they had.
  const plot = (P, patch) => { const n = fx(P).plot, had = P && P.exp; if (!n || !had || typeof had != 'object' || !patch) return patch; const exp = {...(patch.exp || {})}; let ch = false;
    Object.keys(had).forEach(k => { const h = had[k] | 0, want = Math.min(h, n); if (h > 0 && (exp[k] | 0) < want) { exp[k] = want; ch = true; } }); return ch ? {...patch, exp} : patch; };
  if (W.doRebirth && !W.doRebirth._b11) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = plot(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b11 = 1; ['_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { const H = () => window.WLH;
      I.pets_nest1 = P => { const h = H(); if (!h || !h.PETS) return ''; const own = h.norm(P).own, miss = h.PETS.filter(x => !own[x.id]).length; return 'Pets you do not have yet: ' + miss + ' of ' + h.PETS.length + '.'; };
      I.pets_crumb1 = P => { const h = H(); return h ? 'Treats you hold: ' + h.norm(P).treats + '.' : ''; };
      I.auto_owed = P => { const o = (P.chal || {}).owed, n = Array.isArray(o) ? o.filter(r => r && r.k == 'cap').length : 0; return n ? 'Capsules waiting for you on the Challenges page: ' + n + '.' : 'Nothing is waiting right now.'; };
      I.auto_bench1 = P => 'Feeding treats for you is ' + (+P.ptAutoTreat === 1 ? 'ON' : 'OFF (switch it on at the Treat Dispenser)') + '.' + (fx(P).bench >= 2 ? ' It feeds ' + (+P.ptTreatTo === 1 ? 'your lowest-level pet.' : 'your active pet.') : ''); } } catch (e) {}
  window.WLTreeB11 = {fx, owedClaim, autoTreat, plot};
})();
