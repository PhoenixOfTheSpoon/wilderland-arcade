// PRESTIGE-TREE-BATCH19 (38k, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Prizes had 57 new
// nodes, then Machines, Luck and Critters and Rebirth and Stars 58 each). 20 nodes, 557 new + 22 old = 579 built. Loaded right after prestige-tree-batch18.js.
// None multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   waitMin     a capsule that WAITED for you at the Prize Counter (a pet's find, a critter's parcel, a Stamp Card prize,    here (wraps WLTreeFind.due and
//               a right-answer prize, a Rebirth's gift) is never below Uncommon (1) / Rare (2) / Epic (3) / Legendary (4);  WLP.rollCap, both outermost; only
//               5: always Mythic                                                                                           calls the roll it wrapped)
//   mastTrophy  every DIFFERENT prize in the Trophy Room is 1 / 2 / 3 / 5 / 10 finished runs toward the FAVORITE           here (wraps WLTreeFx.cross, which fx
//               machine's Mastery                                                                                          mastLv adds for the favorite)
//   critBench   a golden critter you catch also plays with your RESTING pets: each gets the XP of 1 / 2 / 4 / 8 / 20       here (wraps WLE.critGift, which
//               play-taps at its own level                                                                                 economy.js catchCritter asks)
//   rbCap       the first Rebirth of each day leaves a free capsule that waits at the Prize Counter (P.petFind.r, the day   here (wraps WLP.doRebirth, flag
//               in P.petFind.rd; 10 waiting at most): Basic, Deluxe, Mega, Royal, 2 Royal                                  _b19, only ADDS; WLTreeFind.due)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b19) return; D._b19 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text, extra]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d, x]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, x || {})); req = id; }); };
  Object.assign(D.VAL, {waitMin:'max', mastTrophy:'max', critBench:'max', rbCap:'max'});
  // PRIZES · capsules that waited at the Prize Counter
  const RN = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic'], WT = 'A capsule that WAITED for you at the Prize Counter (your pet\'s find, a critter\'s parcel, a Stamp Card prize, a right-answer prize, a Rebirth\'s gift) ';
  const WAITN = [['uncommon', 'Worth the Wait'], ['uncommon', 'Patient Capsule'], ['epic', 'Well-Aged Capsule'], ['epic', 'Vintage Capsule'], ['legendary', 'Time Capsule']];
  add('prize', 'prize_fresh', 'waitMin', WAITN.map(([r, n], i) => ['prize_wait' + (i + 1), r, n, i + 1,
    WT + (i == 4 ? 'always holds a Mythic prize (it was Legendary or better)' : i == 0 ? 'never holds a Common prize' : 'never holds a prize below ' + RN[i + 1] + ' (it was ' + RN[i] + ')') + '. Capsules you buy are not changed. Capsules never hold Cosmic or Wilderland prizes']));
  // MACHINES · the Trophy Room counts toward the favorite's Mastery
  const TRO = [[1, 'common', 'Trophy Polish'], [2, 'uncommon', 'Display Lights'], [3, 'rare', 'Glass Cabinet'], [5, 'epic', 'Hall of Fame'], [10, 'epic', 'Museum Wing']];
  add('mach', 'mach_mast', 'mastTrophy', TRO.map(([v, r, n], i) => ['mach_troph' + (i + 1), r, n, v,
    'Every DIFFERENT prize in your Trophy Room counts as ' + v + ' finished run' + (v > 1 ? 's' : '') + ' toward your FAVORITE machine\'s Mastery' + (i ? ' (it was ' + TRO[i - 1][0] + ')' : '') + '. Prizes you already own count']));
  // LUCK AND CRITTERS · a caught critter plays with the resting pets
  const BEN = [[1, 'common', 'Critter Recess'], [2, 'uncommon', 'Playground Games'], [4, 'uncommon', 'Field Day'], [8, 'epic', 'Forest Fair'], [20, 'legendary', 'Woodland Jamboree']];
  add('luck', 'luck_back', 'critBench', BEN.map(([v, r, n], i) => ['luck_herd' + (i + 1), r, n, v,
    'Every golden critter you catch also plays with your RESTING pets: each pet that is not active gets the XP of ' + v + ' play-tap' + (v > 1 ? 's' : '') + ' on the pet page, at its own level' + (i ? ' (it was ' + BEN[i - 1][0] + ')' : '') + '. A play-tap is a quarter of a treat\'s XP']));
  // REBIRTH AND STARS · the first Rebirth of the day leaves a capsule at the Prize Counter
  const WAIT = 10, KNAME = {basic:'Basic', deluxe:'Deluxe', cosmic:'Mega', royal:'Royal'}, KID = ['', 'basic', 'deluxe', 'cosmic', 'royal', 'royal'];
  const DAWN = [['uncommon', 'Morning Gift'], ['uncommon', 'Sunrise Gift'], ['rare', 'Daybreak Chest'], ['epic', 'Dawn Treasure'], ['epic', 'Twin Dawn']];
  add('stars', 'all1', 'rbCap', DAWN.map(([r, n], i) => ['stars_dawn' + (i + 1), r, n, i + 1,
    'The first Rebirth you make each day leaves ' + (i == 4 ? '2 free Royal Capsules (it was 1)' : 'a free ' + KNAME[KID[i + 1]] + ' Capsule' + (i ? ' (it was a ' + KNAME[KID[i]] + ' one)' : '')) + '. ' + (i == 4 ? 'They wait' : 'It waits') + ' for you at the Prize Counter; up to ' + WAIT + ' can wait. Capsules never hold Cosmic or Wilderland prizes']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {wait:0, troph:0, bench:0, dawn:0}, memo = new WeakMap(), cl = (P, k, hi) => Math.max(0, Math.min(hi, E.ptVal(P, k) | 0));
  const fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, wait:cl(P, 'waitMin', 5), troph:cl(P, 'mastTrophy', 10), bench:cl(P, 'critBench', 20), dawn:cl(P, 'rbCap', 5)}; memo.set(t, o); } return o; };
  const today = () => new Date().toISOString().slice(0, 10);   /* the shell's own today(): the day the Stamp Card and the Rebirth day streak are kept in */
  const admin = () => { try { return !!(A._appState && A._appState().admin); } catch (e) { return false; } };
  // REBIRTH AND STARS · Morning Gift. The waiting capsules are a list of capsule ids inside the pet's saved find (P.petFind.r) with the day of the last
  // gift beside it (P.petFind.rd); P.petFind is saved whole and a Rebirth does not touch it. The pet's {d, n}, the critters' parcels c, the Stamp Card's
  // capsules k and the right-answer capsules s stay beside them. gift(P, td, st) answers the new petFind or null.
  const OKID = ['basic', 'deluxe', 'cosmic', 'royal'], pend = P => { const st = P && P.petFind, q = st && typeof st == 'object' && Array.isArray(st.r) ? st.r : []; return q.filter(x => OKID.includes(x)).slice(0, WAIT); };
  const gift = (P, td, st0) => { try { const lv = fx(P).dawn; if (!lv || !P || typeof td != 'string' || !window.WLTreeFind || !window.WLTreeFind.due) return null; const st = st0 && typeof st0 == 'object' ? st0 : P.petFind && typeof P.petFind == 'object' ? P.petFind : {};
      if (st.rd === td) return null; const q = pend({petFind:st}), put = (lv == 5 ? [KID[5], KID[5]] : [KID[lv]]).slice(0, Math.max(0, WAIT - q.length)); if (!put.length) return null;
      return {petFind:{...st, r:q.concat(put), rd:td}, n:put.length, kind:KNAME[put[0]]}; } catch (e) { return null; } };
  if (W.doRebirth && !W.doRebirth._b19) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments);
      try { if (r && r.patch && !admin()) { const g = gift(P, today(), r.patch.petFind); if (g) { r.patch = {...r.patch, petFind:g.petFind};
            if (!P.rbPopOff && A._rbToast) setTimeout(() => { try { A._rbToast('FIRST REBIRTH OF THE DAY \u00b7 ' + (g.n > 1 ? g.n + ' FREE ' + g.kind.toUpperCase() + ' CAPSULES WAIT' : 'A FREE ' + g.kind.toUpperCase() + ' CAPSULE WAITS') + ' AT THE PRIZE COUNTER'); } catch (e) {} }, 1500); } } } catch (e) {}
      return r; };
    W.doRebirth._b19 = 1; ['_b18', '_b16', '_b14', '_b13', '_b11', '_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // delivered by the Prize Counter. This is the outermost wrap on WLTreeFind.due: EVERY waiting capsule (the pet's find and every older list) is opened
  // through open2, which only marks "this capsule waited" while the Prize Counter's own free-capsule path runs (the roll happens inside that call).
  // Every older rule first, then the Rebirth's gifts. Whatever the older rules save keeps the list and its day; in admin mode the capsules wait.
  let waitOpen = 0;
  { const F = window.WLTreeFind; if (F && F.due && !F.due._b19) { const od = F.due; F.due = (P, open, set, toast, adm) => { const open2 = cap => { waitOpen++; try { return open(cap); } finally { waitOpen = Math.max(0, waitOpen - 1); } };
        let q = [], rd; try { q = pend(P); rd = P && P.petFind && typeof P.petFind == 'object' ? P.petFind.rd : undefined; } catch (e) { q = []; } const mine = o => { const x = {...o, r:q}; if (rd !== undefined) x.rd = rd; return x; };
        if (!q.length && rd === undefined) return od(P, open2, set, toast, adm);
        let last = null, n = 0; const set5 = patch => { if (patch && patch.petFind && typeof patch.petFind == 'object') { last = mine(patch.petFind); return set({...patch, petFind:last}); } return set(patch); };
        try { n = od(P, open2, set5, toast, adm) | 0; } catch (e) { n = 0; } if (!q.length) return n;
        try { if (adm && adm()) return n; set({petFind:{...(last || (P.petFind && typeof P.petFind == 'object' ? P.petFind : {})), r:[]}});
          toast && toast(q.length > 1 ? 'YOUR REBIRTHS LEFT YOU ' + q.length + ' FREE CAPSULES!' : 'YOUR REBIRTH LEFT YOU A FREE ' + KNAME[q[0]].toUpperCase() + ' CAPSULE!');
          q.forEach((cap, k) => setTimeout(() => { try { open2(cap); } catch (e) {} }, 900 + (n + k)*900)); return n + q.length; } catch (e) { return n; } };
      F.due._b19 = 1; ['_b18', '_b16', '_b15'].forEach(k => { F.due[k] = od[k]; }); } }
  // PRIZES · Worth the Wait. The outermost wrap on WLP.rollCap, on only while the Prize Counter opens a capsule that waited. It only calls the roll it
  // wrapped, so every older promise holds (Common to Mythic, never Cosmic or Wilderland, never the Golden Capsule): this capsule is tried 12 more times,
  // then the Royal Capsule's odds (Epic 10, Legendary 40, Mythic 50) up to 80 times. A prize is only ever swapped for one at or above the floor.
  const okR = (x, fl) => !!(x && x.id && x.r >= fl && x.r <= 5);
  if (W.rollCap && !W.rollCap._b19) { const oc = W.rollCap; W.rollCap = function (c, P) { const it = oc.call(this, c, P);
      try { const fl = waitOpen > 0 ? fx(P).wait : 0; if (!fl || !it || !c || c.gold || it.r >= fl) return it;
        for (let k = 0; k < 12; k++) { const x = oc.call(this, c, P); if (okR(x, fl)) return x; }
        const royal = (W.CAPS || []).find(x => x && x.id == 'royal' && !x.gold); if (royal) for (let k = 0; k < 80; k++) { const x = oc.call(this, royal, P); if (okR(x, fl)) return x; } } catch (e) {}
      return it; };
    W.rollCap._b19 = 1; ['_b16', '_b15', '_b12', '_b8', '_b4', '_b1', '_pt'].forEach(k => { W.rollCap[k] = oc[k]; }); }
  // MACHINES · Trophy Polish. fx mastLv adds WLTreeFx.cross(P, g) to the favorite machine's finished runs (Cross Training, Critter Coach, Loyalty
  // Points). The different prizes are counted once per saved prize list (the list is replaced whenever a prize is won). Nothing is saved.
  const pmemo = new WeakMap(), trophies = P => { try { const pr = P && P.prizes; if (!pr || typeof pr != 'object') return 0; let c = pmemo.get(pr); if (c === undefined) { c = 0; for (const k in pr) if (pr[k] > 0) c++; pmemo.set(pr, c); } return c; } catch (e) { return 0; } };
  const trophRuns = (P, g) => { try { const k = fx(P).troph; if (!k || !g || !P || g !== P.ptFav) return 0; const c = trophies(P); return c > 0 && c < 1e7 ? c*k : 0; } catch (e) { return 0; } };
  try { const F = window.WLTreeFx; if (F && !(F.cross && F.cross._b19)) { const oc = F.cross; F.cross = (P, g) => { let v = 0; try { v = oc ? oc(P, g) | 0 : 0; } catch (e) { v = 0; } return v + trophRuns(P, g); }; F.cross._b19 = 1; F.cross._b16 = oc && oc._b16; F.cross._b13 = oc && oc._b13; } } catch (e) {}
  // LUCK AND CRITTERS · Critter Recess. economy.js catchCritter asks E.critGift(P) (not in admin mode) and saves the pets it answers. The wrap keeps
  // what the older rules answer (batch 13's treat, batch 17's play XP for the active pet) and adds play XP to every pet that is NOT active, each at its
  // own level. Only XP is added: no pet is added or removed, treats, the active pet and the play clock are the older answer's.
  { const og = E.critGift; if (!(og && og._b19)) { E.critGift = P => { let g = null; try { g = og ? og(P) : null; if (!g || !g.pets || typeof g.pets != 'object' || !g.pets.own) g = null; } catch (e) { g = null; }
      try { const k = fx(P).bench, H = window.WLH; if (!k || !P || !H || !H.norm || !H.treatXp || !H.lv) return g; const n = H.norm(g ? {...P, pets:g.pets} : P), own = {...n.own}; let cnt = 0;
        Object.keys(own).forEach(id => { const d = own[id]; if (id === n.active || !d || typeof d != 'object') return; const xp = +d.xp || 0, px = Math.round(H.treatXp(H.lv(xp))/4)*k; if (px > 0 && isFinite(xp + px)) { own[id] = {...d, xp:xp + px}; cnt++; } });
        if (!cnt) return g; const m0 = g ? (typeof g.msg == 'string' ? g.msg : ' \u00b7 A TREAT FOR YOUR PET') : '', m1 = ' \u00b7 ' + cnt + ' RESTING PET' + (cnt > 1 ? 'S' : '') + ' PLAYED TOO';
        return {...(g || {}), pets:{...n, own}, n:(g && g.n) || 1, bench:cnt, msg:(m0 + m1).length < 140 ? m0 + m1 : m1}; } catch (e) { return g; } };
      E.critGift._b19 = 1; E.critGift._b17 = og && og._b17; } }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.prize_wait1 = P => { const f = fx(P).wait; return f ? 'A capsule that waited for you now holds ' + (f >= 5 ? 'a Mythic prize.' : RN[f] + ' or better.') : ''; }; ['2', '3', '4', '5'].forEach(k => { I['prize_wait' + k] = I.prize_wait1; });
      I.mach_troph1 = P => { const c = trophies(P), k = fx(P).troph; return 'Different prizes in your Trophy Room: ' + c.toLocaleString('en-US') + '.' + (k ? (P.ptFav ? ' They count as ' + (c*k).toLocaleString('en-US') + ' finished runs on your favorite machine.' : ' Choose a favorite machine to use them.') : ''); };
      I.luck_herd1 = P => { try { const H = window.WLH, n = H.norm(P), c = Object.keys(n.own).filter(id => id !== n.active).length; return 'Resting pets: ' + c + '.'; } catch (e) { return ''; } };
      I.stars_dawn1 = P => { const st = (P.petFind && typeof P.petFind == 'object' ? P.petFind : {}); return 'Capsules from Rebirths waiting at the Prize Counter: ' + pend(P).length + ' of ' + WAIT + '.' + (fx(P).dawn ? (st.rd === today() ? ' Today\'s gift was given.' : ' Today\'s gift is still to come.') : ''); }; } } catch (e) {}
  window.WLTreeB19 = {fx, gift, pend, trophies, trophRuns, okR, WAIT, KID, isWaiting:() => waitOpen > 0};
})();
