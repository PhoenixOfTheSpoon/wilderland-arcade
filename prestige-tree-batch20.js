// PRESTIGE-TREE-BATCH20 (38l, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes"). THE LAST BATCH: 21 nodes,
// 578 new + 22 old = 600 built, exactly the 1,000,000 Diamond Stars of the plan. The thinnest boughs: Pets and Home (59), Roots and Automation (60),
// Combos (61). Loaded right after prestige-tree-batch19.js. None multiplies tickets; nothing resets. All keys are 'max'. Where each is read:
//   capPetXp     every capsule that WAITED at the Prize Counter gives the ACTIVE pet the XP of 1 / 2 / 4 / 8 / 16      here (the outermost wrap on
//                play-taps when it is opened                                                                          WLTreeFind.due: its `open`)
//   pet3         a THIRD pet you choose (P.ptPet3, new in PEXTRA) adds 15 / 30 / 50% of its own perk. Never a pet      here (wraps WLH.perkVal, like the
//                whose perk is more tickets from EVERYTHING, never THE ONE, never the active or the second pet         second pet in prestige-tree-pets.js)
//   petPlayMore  the Wind-Up Toy (batch 13) also plays with the lowest-level resting pet (1), the 3 lowest (2),        here (wraps WLTreeB13.autoPlay,
//                every resting pet (3); 4: every one of its plays counts as 2 play-taps                               which the shell's timer asks)
//   comboDen     every COMPLETE home furniture set (WLH.setsDone) keeps the combo warm 2 / 4 / 6 / 10 / 15 minutes     here (wraps WLE.comboWarmMs,
//                longer                                                                                               outermost; only ever longer)
//   toolOneMore  Keepsake's one-time Workshop upgrades are also kept on the second favorite (1), the third (2), the    here (wraps WLP.doRebirth, flag
//                Machine of the Day (3)                                                                               _b20, only ADDS)
//   keepAllUpg   FULL CIRCLE, the tree's last node: a Rebirth no longer lowers the Workshop (every level on every      here (same wrap)
//                machine, the one-time upgrades too)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b20) return; D._b20 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text, extra]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d, x]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, x || {})); req = id; }); };
  Object.assign(D.VAL, {capPetXp:'max', pet3:'max', petPlayMore:'max', comboDen:'max', toolOneMore:'max', keepAllUpg:'max'});
  const NR = 'From your next Rebirth: ';
  // PETS AND HOME · the active pet joins in when a waiting capsule is opened
  const UNW = [[1, 'common', 'Unwrapping Party'], [2, 'uncommon', 'Ribbon Chaser'], [4, 'rare', 'Box Fort'], [8, 'epic', 'Paper Storm'], [16, 'epic', 'Grand Unwrapping']];
  add('pets', 'pets_find1', 'capPetXp', UNW.map(([v, r, n], i) => ['pets_unwrap' + (i + 1), r, n, v,
    'Every capsule that WAITED for you at the Prize Counter (your pet\'s find, a critter\'s parcel, a Stamp Card prize, a right-answer prize, a Rebirth\'s gift) gives your ACTIVE pet the XP of ' + v + ' play-tap' + (v > 1 ? 's' : '') + ' on the pet page when it is opened' + (i ? ' (it was ' + UNW[i - 1][0] + ')' : '') + '. A play-tap is a quarter of a treat\'s XP']));
  // PETS AND HOME · a third pet
  const PK3 = {k:'ptPet3', label:'Third pet', opts:'pets'}, THR = [[15, 'epic', 'Tagalong'], [30, 'epic', 'Three of a Kind'], [50, 'mythic', 'Three Hearts']];
  add('pets', 'pets_two3', 'pet3', THR.map(([v, r, n], i) => ['pets_three' + (i + 1), r, n, v,
    'Choose a THIRD pet. It adds ' + (v == 50 ? 'HALF' : v + '%') + ' of its own perk on top of your active pet and your second pet' + (i ? ' (it was ' + THR[i - 1][0] + '%)' : '') + '. A pet whose perk is more tickets from EVERYTHING adds nothing as a third pet, and it must not be your active or your second pet. (THE ONE cannot be the third pet.)', {pick:PK3}]));
  // AUTOMATION · the Wind-Up Toy plays with the resting pets too
  const TOY = [['uncommon', 'Toy Chest', 'your LOWEST-level resting pet'], ['uncommon', 'Play Pen', 'your 3 lowest-level resting pets'], ['epic', 'Playroom', 'EVERY resting pet'], ['legendary', 'Tireless Toy', '']];
  add('auto', 'auto_play2', 'petPlayMore', TOY.map(([r, n, who], i) => ['auto_play' + (i + 3), r, n, i + 1,
    i == 3 ? 'Every play of the Wind-Up Toy counts as 2 play-taps (it was 1), for your active pet and for every resting pet' : 'Whenever the Wind-Up Toy plays with your active pet, it also plays with ' + who + (i ? ' (it was ' + ['', 'the lowest one', 'the 3 lowest'][i] + ')' : '') + ': each gets the XP of a play-tap on the pet page, at its own level. A play-tap is a quarter of a treat\'s XP']));
  // COMBOS · a furnished home keeps the fire going
  const DEN = [[2, 'common', 'Welcome Mat'], [4, 'uncommon', 'Cozy Den'], [6, 'uncommon', 'Furnished Rooms'], [10, 'rare', 'House Warming'], [15, 'epic', 'Home Sweet Home']];
  add('combo', 'combo_keep', 'comboDen', DEN.map(([v, r, n], i) => ['combo_den' + (i + 1), r, n, v,
    'Every COMPLETE furniture set in your home (Cozy Cabin, Crystal Cave, Space Station, Ancient Ruins, Royal Castle) keeps your combo warm ' + v + ' more minutes between runs' + (i ? ' (it was ' + DEN[i - 1][0] + ')' : '') + ': up to ' + v*5 + ' minutes with all five']));
  // ROOTS · Keepsake for the other favorites, and the tree's last node
  const GK = [['uncommon', 'Guest Keepsake', 'your SECOND favorite machine', 'Second Favorite'], ['rare', 'Family Keepsake', 'your THIRD favorite machine', 'Third Favorite'], ['epic', 'Keepsake of the Day', 'the Machine of the Day (the one of the day you Rebirth)', 'Machine of the Day']];
  add('roots', 'root_one1', 'toolOneMore', GK.map(([r, n, who, need], i) => ['root_gone' + (i + 1), r, n, i + 1,
    NR + 'the one-time Workshop upgrades you own are also kept on ' + who + '. Needs ' + need + ' (Machines)']));
  add('roots', 'root_ggrip5', 'keepAllUpg', [['root_ggrip6', 'cosmic', 'Full Circle', 1,
    NR + 'a Rebirth no longer lowers your Workshop. Every Workshop upgrade on EVERY machine keeps its level, and the one-time upgrades you own are kept too']]);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {unwrap:0, three:0, two:0, toy:0, den:0, onem:0, one:0, circle:0}, memo = new WeakMap(), cl = (P, k, hi) => Math.max(0, Math.min(hi, E.ptVal(P, k) | 0));
  const fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, unwrap:cl(P, 'capPetXp', 16), three:cl(P, 'pet3', 50), two:cl(P, 'pet2', 100), toy:cl(P, 'petPlayMore', 4), den:cl(P, 'comboDen', 15), onem:cl(P, 'toolOneMore', 3), one:cl(P, 'toolOne', 2), circle:cl(P, 'keepAllUpg', 1)}; memo.set(t, o); } return o; };
  const admin = () => { try { return !!(A._appState && A._appState().admin); } catch (e) { return false; } }, liveP = () => { try { return (A._rbP && A._rbP()) || null; } catch (e) { return null; } };
  const tap = xp => { const H = window.WLH; return Math.round(H.treatXp(H.lv(xp))/4); };   /* the pet page's own play-tap: a quarter of a treat's XP at the pet's level */
  // PETS AND HOME · Unwrapping Party. Every waiting capsule of every kind is opened through the `open` the Prize Counter hands WLTreeFind.due (batch 19
  // marks it there). This is the outermost wrap: its open runs the Prize Counter's own free-capsule path first, then gives the active pet its XP through
  // WLH.addXp and saves only `pets`. Capsules that are bought, auto-opened or won from a challenge never come this way. In admin mode nothing opens.
  const partyXp = P => { try { const k = fx(P).unwrap, H = window.WLH; if (!k || !P || !H || !H.norm || !H.addXp || !H.treatXp || !H.lv) return null; const n = H.norm(P), id = n.active, d = id && n.own[id]; if (!d) return null;
      const px = tap(d.xp)*k; if (!(px > 0) || !isFinite(px)) return null; const r = H.addXp(P, px, id); return r && r.patch && r.patch.pets && r.patch.pets.own ? {pets:r.patch.pets, up:r.up || 0, px} : null; } catch (e) { return null; } };
  { const F = window.WLTreeFind; if (F && F.due && !F.due._b20) { const od = F.due; F.due = (P, open, set, toast, adm) => { const open3 = cap => { const r = open(cap);
          try { if (!(adm && adm())) { const g = partyXp(liveP() || P); if (g) { set({pets:g.pets}); if (g.up && toast) toast('YOUR PET REACHED LEVEL ' + g.up); } } } catch (e) {} return r; };
        return od(P, open3, set, toast, adm); };
      F.due._b20 = 1; ['_b19', '_b18', '_b16', '_b15'].forEach(k => { F.due[k] = od[k]; }); } }
  // PETS AND HOME · Tagalong. WLH.perkVal(P, kind, machine) is the one reader of pet perks; prestige-tree-pets.js adds the second pet there. The third
  // pet adds its own perk for that kind at the share owned. Nothing for the perk that multiplies ALL tickets (no node may), THE ONE, the active pet,
  // a pet not owned, or the pet that already counts as the second pet.
  const pet3 = (P, k, g) => { try { const f = fx(P), id = P && P.ptPet3, H = window.WLH; if (!f.three || !id || typeof id != 'string' || k === 'allTix' || !H) return 0; const n = H.norm(P), d = n.own[id], pet = H.byId(id);
      if (!d || !pet || pet.r >= 8 || id === n.active || !pet.perk || pet.perk.k !== k || pet.perk.k === 'allTix' || (f.two && id === P.ptPet2)) return 0; if (k == 'game' && pet.perk.g !== g) return 0;
      const v = H.perkPct(pet, H.lv(d.xp))/100*f.three/100; return v > 0 && isFinite(v) ? v : 0; } catch (e) { return 0; } };
  const hook = () => { const H = window.WLH; if (!H || !H.perkVal || !H.perkPct || !H.norm || !H.byId) return false; if (H.perkVal._b20) return true;
    const opv = H.perkVal; H.perkVal = (P, k, g) => { const v = opv(P, k, g); return v + pet3(P, k, g); }; H.perkVal._b20 = 1; return true; };
  if (!hook()) { let tries = 0; const t = setInterval(() => { if (hook() || ++tries > 120) clearInterval(t); }, 500); }
  // AUTOMATION · Toy Chest. WLTreeB13.autoPlay(P) answers {pets, up, px} when the Wind-Up Toy plays with the active pet (the shell's one-second timer
  // asks it by name and saves `pets`), else null. The wrap only adds XP to that answer: resting pets lowest first (by XP, then by name), each at its own
  // level; Tireless Toy counts every play twice (the active pet gets its tap once more). No pet is added or removed; treats and the play clock are B13's.
  const toyMore = (P, r) => { const k = fx(P).toy, H = window.WLH; if (!k || !r || !r.pets || typeof r.pets != 'object' || !r.pets.own || !H || !H.treatXp || !H.lv || !H.norm) return r; const act = H.norm({...P, pets:r.pets}).active, own = {...r.pets.own}, x = k >= 4 ? 2 : 1;
    let rest = Object.keys(own).filter(id => id !== act && own[id] && typeof own[id] == 'object').sort((a, b) => ((+own[a].xp || 0) - (+own[b].xp || 0)) || (a < b ? -1 : 1)); if (k == 1) rest = rest.slice(0, 1); else if (k == 2) rest = rest.slice(0, 3);
    let cnt = 0, up = r.up || 0; rest.forEach(id => { const d = own[id], xp = +d.xp || 0, px = tap(xp)*x; if (px > 0 && isFinite(xp + px)) { own[id] = {...d, xp:xp + px}; cnt++; } });
    if (k >= 4 && act && own[act] && typeof own[act] == 'object') { const d = own[act], xp = +d.xp || 0, px = +r.px || 0; if (px > 0 && isFinite(xp + px)) { own[act] = {...d, xp:xp + px}; if (H.lv(xp + px) > H.lv(xp)) up = H.lv(xp + px); cnt++; } }
    return cnt ? {...r, pets:{...r.pets, own}, up, more:cnt} : r; };
  try { const B13 = window.WLTreeB13; if (B13 && B13.autoPlay && !B13.autoPlay._b20) { const o = B13.autoPlay; B13.autoPlay = (P, nowT) => { const r = o(P, nowT); try { return toyMore(P, r); } catch (e) { return r; } }; B13.autoPlay._b20 = 1; } } catch (e) {}
  // COMBOS · Welcome Mat. The outermost wrap on WLE.comboWarmMs, so the meter, the payout and every "is it warm" reader agree; it only adds time.
  // The complete sets are the home's own answer (WLH.setsDone), asked at most once every 3 seconds for the same saved home (the combo is read often).
  const dmemo = new WeakMap(), sets = P => { try { const H = window.WLH, h = P && P.home; if (!H || !H.setsDone || !h || typeof h != 'object') return 0; const now = Date.now(); let c = dmemo.get(h);
      if (!c || now - c.t > 3000 || now < c.t) { c = {n:Math.max(0, Math.min(5, H.setsDone(P).length | 0)), t:now}; dmemo.set(h, c); } return c.n; } catch (e) { return 0; } };
  const denMs = P => { const k = fx(P).den; return k ? sets(P)*k*60000 : 0; };
  if (E.comboWarmMs && !E.comboWarmMs._b20) { const o = E.comboWarmMs; E.comboWarmMs = P => { const ms = o(P); let ad = 0; try { ad = denMs(P); } catch (e) { ad = 0; } return ad > 0 && isFinite(ms) ? ms + ad : ms; };
    E.comboWarmMs._b20 = 1; ['_b18', '_b15', '_b6', '_b5', '_pt', '_crown'].forEach(k => { E.comboWarmMs[k] = o[k]; }); }
  // ROOTS · Guest Keepsake and Full Circle. After every older Rebirth rule. Only ever raises a level in the patch or puts back a one-time upgrade the
  // player owned; only upgrades the Workshop knows (Arcade.upgList). WLTreeB6.favMore is the one place that says who is a guest.
  const reb = (P, patch) => { const f = fx(P); if ((!f.circle && !(f.onem && f.one)) || !P || !patch || !A.upgList || !P.upg || typeof P.upg != 'object') return patch; const UL = A.upgList(), upg = {...(patch.upg || {})}; let any = false;
    Object.keys(P.upg).forEach(g => { const U = UL[g], had = P.upg[g]; if (!Array.isArray(U) || !had || typeof had != 'object') return; let guest = false; if (!f.circle) { try { const B6 = window.WLTreeB6; guest = !!(B6 && B6.favMore && B6.favMore(P, g, f.onem)); } catch (e) { guest = false; } if (!guest) return; }
      const cur = {...(upg[g] || {})}; let ch = false;
      U.forEach(u => { if (!u) return; if (u.one) { if (had[u.k] && !cur[u.k]) { cur[u.k] = had[u.k]; ch = true; } return; } if (!f.circle) return; const lv = +had[u.k]; if (!(lv > 0) || !isFinite(lv)) return; if (lv > (+cur[u.k] || 0)) { cur[u.k] = lv; ch = true; } });
      if (ch) { upg[g] = cur; any = true; } });
    return any ? {...patch, upg} : patch; };
  if (W.doRebirth && !W.doRebirth._b20) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; };
    W.doRebirth._b20 = 1; ['_b19', '_b18', '_b16', '_b14', '_b13', '_b11', '_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.pets_unwrap1 = P => { const g = partyXp(P); return g ? 'Right now a waiting capsule gives your active pet ' + g.px.toLocaleString('en-US') + ' XP.' : ''; }; ['2', '3', '4', '5'].forEach(k => { I['pets_unwrap' + k] = I.pets_unwrap1; });
      I.pets_three1 = P => { try { const H = window.WLH, n = H.norm(P), id = P.ptPet3; if (!id || !n.own[id]) return 'Pick your third pet below.'; const pet = H.byId(id);
          return 'Third pet: ' + H.name(id) + (id === n.active ? ' (it is your active pet right now, so it adds nothing extra)' : fx(P).two && id === P.ptPet2 ? ' (it is your second pet too, so it adds nothing extra)' : pet && pet.perk && pet.perk.k === 'allTix' ? ' (its perk is more tickets from everything, so it adds nothing as a third pet)' : '') + '.'; } catch (e) { return ''; } }; I.pets_three2 = I.pets_three3 = I.pets_three1;
      I.combo_den1 = P => { const c = sets(P), k = fx(P).den; return 'Complete home sets: ' + c + ' of 5.' + (k && c ? ' Your combo stays warm ' + c*k + ' more minutes.' : ''); }; ['2', '3', '4', '5'].forEach(k => { I['combo_den' + k] = I.combo_den1; });
      I.auto_play3 = P => { try { const H = window.WLH, n = H.norm(P); return 'Resting pets: ' + Object.keys(n.own).filter(id => id !== n.active).length + '.'; } catch (e) { return ''; } }; } } catch (e) {}
  window.WLTreeB20 = {fx, partyXp, pet3, toyMore, sets, denMs, reb, hook, tap};
})();
