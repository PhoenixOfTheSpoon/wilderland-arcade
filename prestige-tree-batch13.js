// PRESTIGE-TREE-BATCH13 (38d, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Machines, Combos and
// Luck and Critters, then Roots, Automation). 20 nodes, 437 new + 22 old = 459 built. Loaded right after prestige-tree-batch12.js. Every node changes a
// rule; none multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   mastCrit    every golden critter you have caught counts as N finished runs toward the FAVORITE machine's      here (wraps WLTreeFx.cross, which
//               Mastery (1, 2, 3, 5, 8)                                                                           prestige-tree-fx.js mastLv asks)
//   toolFavMore Favorite Tools' extra Workshop levels also start on the second favorite (1), the third favorite   here (wraps WLP.doRebirth, only ADDS to
//               (2), the Machine of the Day (3); each only with its Machines node owned                           the patch)
//   critTreat   every 5th / 4th / 3rd / 2nd / every golden critter you catch leaves a pet treat (1..5)            economy.js catchCritter asks E.critGift(P)
//   comboPetXp  the active pet earns this % more XP from play for every step of the combo above 1 (2..8)          here (wraps WLH.onPlay, the shell's petXp asks it)
//   petPlay     the active pet is played with for you: once a minute (1), as soon as it has rested (2)            the shell's one-second timer asks WLTreeB13.autoPlay
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b13) return; D._b13 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); };
  Object.assign(D.VAL, {mastCrit:'max', toolFavMore:'max', critTreat:'max', comboPetXp:'max', petPlay:'max'});
  const NR = 'From your next Rebirth: ';
  // MACHINES · the critters you catch cheer for your favorite machine
  const CRIT = [[1, 'common', 'Critter Coach'], [2, 'uncommon', 'Critter Trainer'], [3, 'uncommon', 'Cheering Section'], [5, 'rare', 'Home Crowd'], [8, 'epic', 'Standing Ovation']];
  add('mach', 'mach_mast', 'mastCrit', CRIT.map(([v, r, n], i) => ['mach_crit' + (i + 1), r, n, v,
    'Every golden critter you have caught counts as ' + (v == 1 ? '1 finished run' : v + ' finished runs') + ' toward your FAVORITE machine\u2019s Mastery' + (i ? ' (it was ' + CRIT[i - 1][0] + ')' : '') + '. Critters you already caught count']));
  // ROOTS · Favorite Tools for the other favorites (like Guest Dial for the dials)
  add('roots', 'root_favtool1', 'toolFavMore', [[1, 'uncommon', 'Guest Tools', 'the Workshop upgrades of your SECOND favorite machine start as many levels higher as your favorite\u2019s (Favorite Tools). You choose a second favorite with Second Favorite, on the Machines bough'],
    [2, 'rare', 'Family Tools', 'the Workshop upgrades of your THIRD favorite machine also start as many levels higher as your favorite\u2019s'],
    [3, 'epic', 'Tools of the Day', 'the Workshop upgrades of the Machine of the Day (the one of the day you Rebirth) also start as many levels higher as your favorite\u2019s']].map(([v, r, n, d], i) => ['root_gtool' + (i + 1), r, n, v, NR + d]));
  // LUCK AND CRITTERS · a caught critter leaves a pet treat
  const GIFT = [[1, 'common', 'Acorn Stash'], [2, 'common', 'Berry Trail'], [3, 'uncommon', 'Nut Hoard'], [4, 'rare', 'Harvest Basket'], [5, 'epic', 'Horn of Plenty']], NTH = [0, 5, 4, 3, 2, 1], ORD = ['', 'Every 5th', 'Every 4th', 'Every 3rd', 'Every 2nd', 'Every'];
  add('luck', 'luck_back', 'critTreat', GIFT.map(([v, r, n], i) => ['luck_gift' + (i + 1), r, n, v,
    ORD[v] + ' golden critter you catch leaves 1 pet treat, on top of its own reward' + (i ? ' (it was ' + ORD[v - 1].toLowerCase() + ')' : '') + '. Feed treats to your pets in the Pet Shop']));
  // COMBOS · a warm combo makes play time count for more with your pet
  const CPET = [[2, 'common', 'Warm Lap'], [3, 'common', 'Fireside Nap'], [4, 'uncommon', 'Hearth Rug'], [6, 'uncommon', 'Ember Glow'], [8, 'rare', 'Toasty Paws']];
  add('combo', 'combo_keep', 'comboPetXp', CPET.map(([v, r, n], i) => ['combo_pet' + (i + 1), r, n, v,
    'Your active pet earns +' + v + '% XP from the runs you finish for every step of your combo above 1' + (i ? ' (it was +' + CPET[i - 1][0] + '%)' : '') + '. A combo of 10 is +' + (v*9) + '%. A combo of 1 gives nothing']));
  // AUTOMATION · the pet page's own play, done for you
  add('auto', 'auto_treat1', 'petPlay', [['auto_play1', 'common', 'Wind-Up Toy', 1, 'Your active pet is played with for you once a minute while the arcade is open. It gives the same XP as a play-tap on the pet page, and the pet rests for 20 seconds after it as always'],
    ['auto_play2', 'uncommon', 'Ball Launcher', 2, 'Your active pet is played with for you as soon as it has rested: every 20 seconds while the arcade is open (it was once a minute)']]);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const PLAY = [0, 60000, 20000], NONE = {crit:0, more:0, gift:0, cpet:0, play:0, fv:0, tl:0}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, crit:Math.max(0, Math.min(8, E.ptVal(P, 'mastCrit') | 0)), more:Math.max(0, Math.min(3, E.ptVal(P, 'toolFavMore') | 0)), gift:NTH[Math.max(0, Math.min(5, E.ptVal(P, 'critTreat') | 0))], cpet:Math.max(0, Math.min(8, E.ptVal(P, 'comboPetXp') | 0)),
        play:PLAY[Math.max(0, Math.min(2, E.ptVal(P, 'petPlay') | 0))], fv:Math.max(0, E.ptVal(P, 'toolFavLv') | 0), tl:Math.max(0, E.ptVal(P, 'toolLv') | 0)}; memo.set(t, o); } return o; };
  // MACHINES · Critter Coach: prestige-tree-fx.js mastLv adds WLTreeFx.cross(P, g) to the favorite machine's finished runs (batch 6 set it for Cross
  // Training). This adds the critters caught (P.critters, the arcade's own count) times the link's number. 0 for any machine that is not the favorite.
  const critRuns = (P, g) => { try { const k = fx(P).crit; if (!k || !g || !P || g !== P.ptFav) return 0; const c = Math.floor(+P.critters || 0); return c > 0 && c < 1e12 ? c*k : 0; } catch (e) { return 0; } };
  try { const F = window.WLTreeFx; if (F && !(F.cross && F.cross._b13)) { const oc = F.cross; F.cross = (P, g) => { let v = 0; try { v = oc ? oc(P, g) | 0 : 0; } catch (e) { v = 0; } return v + critRuns(P, g); }; F.cross._b13 = 1; } } catch (e) {}
  // ROOTS · Guest Tools: the machines that count, in the order of the links. Each needs its Machines node (WLTreeB6.favMore is the same test Guest Hearth
  // and Guest Dial use). Batch 1's rule for the favorite: every Workshop upgrade that is not a one-time one starts at toolLv + toolFavLv.
  const guests = P => { const f = fx(P), B6 = window.WLTreeB6, F = window.WLTreeFx || {}, L = []; if (!P || !f.more || !f.fv || !f.tl || !B6 || !B6.favMore) return L; const put = g => { try { if (g && typeof g == 'string' && !L.includes(g) && B6.favMore(P, g, f.more)) L.push(g); } catch (e) {} };
    put(P.ptFav2); put(P.ptFav3); try { if (F.daily) put(F.daily(P)); } catch (e) {} return L; };
  const reb = (P, patch) => { const L = guests(P); if (!patch || !L.length || !A.upgList) return patch; const f = fx(P), U = A.upgList(), lv = f.tl + f.fv, upg = {...(patch.upg || {})}; let any = false;
    L.forEach(g => { const list = U[g]; if (!Array.isArray(list)) return; const cur = {...(upg[g] || {})}; let ch = false; list.forEach(u => { if (!u || u.one) return; if ((cur[u.k] | 0) < lv) { cur[u.k] = lv; ch = true; } }); if (ch) { upg[g] = cur; any = true; } });
    return any ? {...patch, upg} : patch; };
  if (W.doRebirth && !W.doRebirth._b13) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b13 = 1; ['_b11', '_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // LUCK AND CRITTERS · Acorn Stash: P is the profile BEFORE this catch is counted. {pets, n} or null.
  E.critGift = P => { try { const N = fx(P).gift, H = window.WLH; if (!N || !H || !H.norm) return null; if ((Math.max(0, P.critters | 0) + 1) % N) return null; const n = H.norm(P); if (!(n.treats < 2e9)) return null; return {pets:{...n, treats:n.treats + 1}, n:N}; } catch (e) { return null; } };
  // COMBOS · Warm Lap: the shell calls WLH.onPlay(P, mins) after the run's payout is saved, so the combo read here (WLP.comboNow, the payout's own reader)
  // is the one that run was paid with. The XP the active pet gained from the play (after every older rule) is raised by pct x steps; resting pets keep
  // what the older rules gave them. The answer keeps addXp's shape ({patch:{pets}, up, evo}).
  const steps = P => { try { if (!W.comboNow) return 0; const cap = E.comboCap ? E.comboCap(P) : 10; return Math.max(0, Math.min(cap, (W.comboNow(P) | 0) - 1)); } catch (e) { return 0; } };
  const hook = () => { const H = window.WLH; if (!H || !H.onPlay || !H.addXp || !H.norm) return false; if (H.onPlay._b13) return true; const op = H.onPlay;
    H.onPlay = (P, mins) => { const r0 = op(P, mins); try { const pct = fx(P).cpet; if (!pct || !r0 || !r0.patch || !r0.patch.pets || !r0.patch.pets.own) return r0; const st = steps(P); if (!st) return r0;
        const n0 = H.norm(P), act = n0.active, base = ((r0.patch.pets.own[act] || {}).xp || 0) - ((n0.own[act] || {}).xp || 0); if (!act || !(base > 0)) return r0; const more = Math.round(base*pct*st/100); if (!(more > 0)) return r0;
        const x = H.addXp(P, base + more, act); if (!x || !x.patch || !x.patch.pets) return r0; return {...r0, ...x, patch:{...r0.patch, pets:{...r0.patch.pets, own:{...r0.patch.pets.own, [act]:x.patch.pets.own[act]}}}}; } catch (e) { return r0; } };
    H.onPlay._b13 = 1; return true; };
  if (!hook()) { let tries = 0; const t = setInterval(() => { if (hook() || ++tries > 120) clearInterval(t); }, 500); }
  // AUTOMATION · Wind-Up Toy: exactly the pet page's own play (a quarter of a treat's XP for the pet's level, then lastPlay = now), for the ACTIVE pet.
  // Never sooner than the page's own 20 seconds of rest. {pets, up, px} or null.
  const autoPlay = (P, nowT) => { try { const ev = fx(P).play, H = window.WLH; if (!ev || !H || !H.norm || !H.addXp || !H.treatXp || !H.lv) return null; const n = H.norm(P), id = n.active, d = id && n.own[id]; if (!d) return null; const now = nowT || Date.now();
      if (now - n.lastPlay < Math.max(20000, ev)) return null; const px = Math.round(H.treatXp(H.lv(d.xp))/4); if (!(px > 0) || !isFinite(px)) return null; const r = H.addXp(P, px, id); if (!r || !r.patch || !r.patch.pets) return null;
      return {pets:{...r.patch.pets, lastPlay:now}, up:r.up || 0, px}; } catch (e) { return null; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.mach_crit1 = P => P.ptFav ? 'Golden critters you have caught: ' + Math.floor(+P.critters || 0).toLocaleString('en-US') + '. Your favorite machine counts ' + critRuns(P, P.ptFav).toLocaleString('en-US') + ' more runs from them.' : 'Choose a favorite machine first (Favorite Machine).';
      I.luck_gift1 = P => { const h = window.WLH; return h ? 'Treats you hold: ' + h.norm(P).treats + '.' : ''; };
      I.combo_pet1 = P => { const st = steps(P), k = fx(P).cpet; return st ? 'Your combo now: ' + (st + 1) + (k ? ', so +' + (k*st) + '% pet XP.' : '.') : 'Your combo is cold right now.'; }; } } catch (e) {}
  window.WLTreeB13 = {fx, critRuns, guests, reb, steps, autoPlay, hook, NTH};
})();
