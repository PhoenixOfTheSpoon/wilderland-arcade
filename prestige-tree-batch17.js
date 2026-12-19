// PRESTIGE-TREE-BATCH17 (38h, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Automation had 52 new
// nodes, then Roots, Combos, Luck and Critters and Pets and Home 53 each). 20 nodes, 517 new + 22 old = 539 built. Loaded right after
// prestige-tree-batch16.js. None multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   autoFirst      Settings, Auto-buy buys the Workshop upgrades of your FAVORITE machine first (1), also of your    the shell's autoBuyTick asks
//                  second and third favorite (2) and the Machine of the Day (3); 4 adds the choice "favorites only"  WLTreeB17.autoPlan (P.ptAutoFav, in PEXTRA)
//   comboHomeMore  Curtain Call (the same machine twice in a row grows a warm combo) also counts on your second      prestige-tree-batch15.js homeOn asks
//                  favorite (1), third favorite (2), the Machine of the Day (3)                                      WLTreeB17.homeGuest(P, g)
//   critPlay       a golden critter you catch plays with your active pet: the XP of 1 / 2 / 3 / 5 / 8 play-taps      here (wraps WLE.critGift, which economy.js
//                                                                                                                   catchCritter asks; never in admin mode)
//   eggLv          a NEW pet from an egg starts at this % of your active pet's LEVEL (5..50)                         pets.js hatch asks WLH.eggNew(P, fresh, own, active)
//   startExp       batch 11's key (Cornerstones): every Arcade Expansion you own starts a Rebirth at Lv 5 / 8        prestige-tree-batch11.js (its top is now 8)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b17) return; D._b17 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text, extra]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d, x]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, x || {})); req = id; }); };
  Object.assign(D.VAL, {autoFirst:'max', comboHomeMore:'max', critPlay:'max', eggLv:'max'});
  // AUTOMATION · the order of Settings, Auto-buy. OFF until the player switches it on on the node's card (P.ptAutoFav: 0 off, 1 favorites first, 2 favorites only)
  const OPT = [[0, 'Off (cheapest first, as always)'], [1, 'Favorites first']], PK = o => ({pick:{k:'ptAutoFav', label:'Auto-buy order', opts:o}});
  const WHO = ['your FAVORITE machine', 'your favorite, second favorite and third favorite machines', 'your favorite machines and the Machine of the Day'];
  add('auto', 'auto1', 'autoFirst', [
    ['auto_first1', 'common', 'Front of the Line', 1, 'Settings, Auto-buy can buy the Workshop upgrades of ' + WHO[0] + ' first, then everything else as before. Same share of your tickets, same amount, same pace. Switch it on here', PK(OPT)],
    ['auto_first2', 'uncommon', 'Priority Pass', 2, 'Favorites first also counts for your SECOND and THIRD favorite machines (each needs its Machines node)', PK(OPT)],
    ['auto_first3', 'uncommon', 'Daily Special Order', 3, 'Favorites first also counts for the Machine of the Day (it needs its Machines node)', PK(OPT)],
    ['auto_first4', 'rare', 'Favorites Only', 4, 'A third choice for the Auto-buy order: ONLY the Workshop upgrades of your favorites are bought by Auto-buy. Everything else waits for you', PK(OPT.concat([[2, 'Favorites only']]))]]);
  // COMBOS · Curtain Call for more machines
  const GUEST = [['uncommon', 'Guest Star', 'SECOND favorite machine'], ['rare', 'Supporting Cast', 'THIRD favorite machine'], ['epic', 'Matinee of the Day', 'Machine of the Day']];
  add('combo', 'combo_home1', 'comboHomeMore', GUEST.map(([r, n, who], i) => ['combo_guest' + (i + 1), r, n, i + 1,
    'Curtain Call also counts on your ' + who + ': playing it twice in a row makes a warm combo grow, up to the same limit as on your favorite. It needs its Machines node']));
  // LUCK AND CRITTERS · a caught critter plays with the pet
  const PAL = [[1, 'common', 'Playful Critters'], [2, 'uncommon', 'Game of Tag'], [3, 'uncommon', 'Hide and Seek'], [5, 'rare', 'Romp in the Leaves'], [8, 'epic', 'Forest Playdate']];
  add('luck', 'luck_back', 'critPlay', PAL.map(([v, r, n], i) => ['luck_pal' + (i + 1), r, n, v,
    'Every golden critter you catch plays with your active pet: your pet gets the XP of ' + v + ' play-tap' + (v > 1 ? 's' : '') + ' on the pet page' + (i ? ' (it was ' + PAL[i - 1][0] + ')' : '') + ', on top of the critter\'s own reward']));
  // PETS AND HOME · a new pet from an egg does not start from nothing
  const SIB = [[5, 'common', 'Big Sibling'], [10, 'uncommon', 'Hand-Me-Downs'], [15, 'uncommon', 'Family Lessons'], [25, 'rare', 'Raised by the Pack'], [35, 'epic', 'Born Ready'], [50, 'legendary', 'Old Soul']];
  add('pets', 'pets_nest1', 'eggLv', SIB.map(([v, r, n], i) => ['pets_sib' + (i + 1), r, n, v,
    'A NEW pet hatched from an egg starts at ' + (v == 50 ? 'HALF' : v + '%') + ' of your active pet\'s level' + (i ? ' (it was ' + SIB[i - 1][0] + '%)' : '') + ', rounded down. Pets you already have do not change']));
  // ROOTS · Cornerstones, two more links (batch 11's key and rule)
  add('roots', 'root_plot3', 'startExp', [['root_plot4', 'rare', 'First Floor', 5, 'From your next Rebirth: every Arcade Expansion you own a level of starts each Rebirth at Lv 5 (it was Lv 3), never above the level you had'],
    ['root_plot5', 'epic', 'Upper Floors', 8, 'From your next Rebirth: every Arcade Expansion you own a level of starts each Rebirth at Lv 8 (it was Lv 5), never above the level you had']]);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {first:0, guest:0, pal:0, sib:0}, memo = new WeakMap(), cl = (P, k, hi) => Math.max(0, Math.min(hi, E.ptVal(P, k) | 0));
  const fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, first:cl(P, 'autoFirst', 4), guest:cl(P, 'comboHomeMore', 3), pal:cl(P, 'critPlay', 8), sib:cl(P, 'eggLv', 50)}; memo.set(t, o); } return o; };
  // the favorites of a player: the favorite, then (lv 2) the second and third favorite, (lv 3) the Machine of the Day; each only with its Machines node
  // (WLTreeB6.favMore is the one place that decides that, as for Guest Hearth, Guest Dial and Guest Tools)
  const favs = (P, lv) => { const L = []; try { if (!P || !P.ptFav || typeof P.ptFav != 'string') return L; L.push(P.ptFav); const B6 = window.WLTreeB6, F = window.WLTreeFx; if (lv < 2 || !B6 || !B6.favMore) return L;
      const put = g => { try { if (g && typeof g == 'string' && !L.includes(g) && B6.favMore(P, g, lv >= 3 ? 3 : 2)) L.push(g); } catch (e) {} }; put(P.ptFav2); put(P.ptFav3); if (lv >= 3 && F && F.daily) put(F.daily(P)); } catch (e) {} return L; };
  // AUTOMATION · Front of the Line. The shell's autoBuyTick hands over its own list of Workshop upgrades (id = machine + \u0001 + upgrade), its budget and
  // amount; the answer is the plan in WLP.autoPlan's own shape, made by WLP.autoPlan itself (favorites, then the rest with what is left), or null = the
  // shell plans as it always did. Never more than the budget.
  const mode = P => { const lv = fx(P).first, m = +(P && P.ptAutoFav); return !lv ? 0 : m === 1 ? 1 : m === 2 && lv >= 4 ? 2 : 0; };
  const autoPlan = (P, items, budget, q) => { try { const md = mode(P); if (!md || !Array.isArray(items) || !(budget > 0) || !W.autoPlan) return null; const F = favs(P, fx(P).first); if (!F.length) return null;
      const gOf = it => String(it.id).split('\u0001')[0], mine = items.filter(it => F.includes(gOf(it))); if (!mine.length) return null; const a = W.autoPlan(mine, budget, q, Infinity);
      const b = md == 2 ? {buy:{}, spent:0, n:0} : W.autoPlan(items.filter(it => !F.includes(gOf(it))), budget - a.spent, q, Infinity), spent = a.spent + b.spent;
      if (!(spent >= 0) || !(spent <= budget) || !isFinite(spent)) return null; return {buy:{...b.buy, ...a.buy}, spent, n:a.n + b.n, fav:a.n}; } catch (e) { return null; } };
  // COMBOS · Guest Star. prestige-tree-batch15.js homeOn asks this when the machine is not the favorite.
  const homeGuest = (P, g) => { try { const lv = fx(P).guest, B6 = window.WLTreeB6; return !!(lv && g && P && typeof g == 'string' && g !== P.ptFav && B6 && B6.favMore && B6.favMore(P, g, lv)); } catch (e) { return false; } };
  // LUCK AND CRITTERS · Playful Critters. economy.js catchCritter asks E.critGift(P) (batch 13's treat; not in admin mode) and saves the pets it answers.
  // The wrap keeps batch 13's answer and adds the play XP to the ACTIVE pet through the pet code's own WLH.addXp. A play-tap is a quarter of a treat's XP.
  { const og = E.critGift; if (!(og && og._b17)) { E.critGift = P => { let g = null; try { g = og ? og(P) : null; if (!g || !g.pets || typeof g.pets != 'object' || !g.pets.own) g = null; } catch (e) { g = null; }
      try { const k = fx(P).pal, H = window.WLH; if (!k || !P || !H || !H.norm || !H.addXp || !H.treatXp || !H.lv) return g; const base = g ? {...P, pets:g.pets} : P, n = H.norm(base), id = n.active, d = id && n.own[id]; if (!d) return g;
        const px = Math.round(H.treatXp(H.lv(d.xp))/4)*k; if (!(px > 0) || !isFinite(px)) return g; const r = H.addXp(base, px, id); if (!r || !r.patch || !r.patch.pets || !r.patch.pets.own) return g;
        return {pets:r.patch.pets, n:(g && g.n) || 1, px, treat:!!g, msg:(g ? ' \u00b7 A TREAT FOR YOUR PET' : '') + ' \u00b7 YOUR PET PLAYED: +' + px.toLocaleString('en-US') + ' XP' + (r.up ? ' \u00b7 LEVEL ' + r.up : '')}; } catch (e) { return g; } };
      E.critGift._b17 = 1; } }
  // PETS AND HOME · Big Sibling. pets.js hatch asks WLH.eggNew(P, fresh, own, active) after the eggs are hatched and checks the answer (every pet still
  // there, no XP lower). The level is the active pet's as it is after the hatch (a duplicate may have given it bonus XP); the active pet itself never changes.
  { const H = window.WLH; if (H && !H.eggNew) H.eggNew = (P, fresh, own, active) => { try { const pct = fx(P).sib; if (!pct || !Array.isArray(fresh) || !fresh.length || !own || !active || !own[active] || !H.lv || !H.xpFor) return null;
        const lv = Math.floor(H.lv(own[active].xp || 0)*pct/100), xp = lv > 1 ? H.xpFor(lv) : 0; if (!(lv > 1) || !(xp > 0) || !isFinite(xp)) return null; const o = {...own}; let n = 0;
        fresh.forEach(pet => { const id = pet && pet.id; if (!id || id === active || !o[id] || !((o[id].xp || 0) < xp)) return; o[id] = {...o[id], xp}; n++; }); return n ? {own:o, lv, n} : null; } catch (e) { return null; } }; }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { const nm = (games, g) => ((games || []).find(x => x.id == g) || {}).title || g;
      I.auto_first1 = (P, games) => { const md = mode(P), F = favs(P, fx(P).first); return !P.ptFav ? 'Choose a favorite machine first (Favorite Machine).' : 'Auto-buy order: ' + (md == 2 ? 'FAVORITES ONLY' : md == 1 ? 'FAVORITES FIRST' : 'OFF') + '. Your favorites now: ' + F.map(g => nm(games, g)).join(', ') + '.'; };
      I.auto_first4 = I.auto_first1;
      I.combo_guest1 = (P, games) => { const lv = fx(P).guest, L = [P.ptFav2, P.ptFav3, window.WLTreeFx.daily ? window.WLTreeFx.daily(P) : null].filter((g, i, a) => g && a.indexOf(g) == i && homeGuest(P, g)); return L.length ? 'Curtain Call also counts on: ' + L.map(g => nm(games, g)).join(', ') + '.' : lv ? 'No other favorite yet: that is Second Favorite, Third Favorite and Machine of the Day on the Machines bough.' : ''; };
      I.pets_sib1 = P => { const H = window.WLH, pct = fx(P).sib; if (!H || !H.norm || !pct) return ''; const n = H.norm(P), d = n.active && n.own[n.active]; if (!d) return 'Choose an active pet first.'; const lv = Math.floor(H.lv(d.xp || 0)*pct/100); return 'Your active pet is Lv ' + H.lv(d.xp || 0).toLocaleString('en-US') + ': a new pet would start at Lv ' + Math.max(1, lv).toLocaleString('en-US') + '.'; }; } } catch (e) {}
  window.WLTreeB17 = {fx, favs, mode, autoPlan, homeGuest};
})();
