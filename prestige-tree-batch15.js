// PRESTIGE-TREE-BATCH15 (38f, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Machines, Combos,
// Luck and Critters and Prizes had 48 new nodes each). 20 nodes, 477 new + 22 old = 499 built. Loaded right after prestige-tree-batch14.js. Every node
// changes a rule; none multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   mastWarm   every Machine Mastery level of the machine you played last keeps your combo warm this many          here (wraps WLE.comboWarmMs, outermost;
//              more minutes (1, 2, 3, 5, 10)                                                                        only ever longer)
//   comboHome  on your FAVORITE machine the same machine twice in a row GROWS a warm combo, as a new machine      here (wraps WLP.payout, outermost: the old
//              would, while the combo is below this (3, 4, 5, 7, its top)                                          payout gets a copy whose last machine is '~home')
//   critCap    every 10th / 8th / 6th / 5th / 4th golden critter you catch leaves a free capsule (Basic; Deluxe    economy.js catchCritter asks E.critCap;
//              from link 4) that waits at the Prize Counter, 10 waiting at most (P.petFind.c)                      delivered by WLTreeFind.due (wrapped here)
//   capHot     after a capsule gives a prize that is NEW to you, the next 1 / 2 / 3 / 5 / 8 capsules roll twice    here (wraps WLP.rollCap, outermost; only
//              and keep the rarer prize (until the arcade is closed)                                               calls the roll it wrapped)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b15) return; D._b15 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); };
  Object.assign(D.VAL, {mastWarm:'max', comboHome:'max', critCap:'max', capHot:'max'});
  const RARS = ['common', 'uncommon', 'uncommon', 'rare', 'epic'];
  // MACHINES · a machine you have mastered keeps your combo warm longer
  const SEAT = [[1, 'Familiar Seat'], [2, 'Worn Buttons'], [3, 'Favorite Stool'], [5, 'Regular\'s Corner'], [10, 'Home Cabinet']];
  add('mach', 'mach_mast', 'mastWarm', SEAT.map(([v, n], i) => ['mach_seat' + (i + 1), RARS[i], n, v,
    'Every Machine Mastery level of the machine you played last keeps your combo warm ' + v + ' more minute' + (v > 1 ? 's' : '') + (i ? ' (it was ' + SEAT[i - 1][0] + ')' : '') + '. A machine at Mastery Lv 5 adds ' + 5*v + ' minutes']));
  // COMBOS · the next rule after Encore: on the favorite machine the same machine twice grows the combo
  const HOME = [[3, 'Curtain Call'], [4, 'Second Bow'], [5, 'Return Engagement'], [7, 'Held Over'], [99, 'Sold-Out Run']];
  add('combo', 'combo_same', 'comboHome', HOME.map(([v, n], i) => ['combo_home' + (i + 1), RARS[i], n, v,
    'On your FAVORITE machine, playing it twice in a row makes a warm combo grow, as a different machine would, ' + (v == 99 ? 'all the way to the combo\'s top (it stopped at 7)' : 'while the combo is below ' + v + (i ? ' (it was ' + HOME[i - 1][0] + ')' : '')) + '. On other machines Encore still holds the combo']));
  // LUCK AND CRITTERS · a caught critter leaves a free capsule now and then
  const EVERY = [0, 10, 8, 6, 5, 4], KIND = ['', 'basic', 'basic', 'basic', 'deluxe', 'deluxe'], KNAME = {basic:'Basic', deluxe:'Deluxe'}, WAIT = 10;
  const POST = [[1, 'Dropped Parcel'], [2, 'Paw Post'], [3, 'Burrow Mail'], [4, 'Forest Post Office'], [5, 'Special Delivery']];
  add('luck', 'luck_back', 'critCap', POST.map(([v, n], i) => ['luck_post' + v, RARS[i], n, v,
    'Every ' + EVERY[v] + 'th golden critter you catch leaves a free ' + KNAME[KIND[v]] + ' Capsule' + (i ? ' (it was every ' + EVERY[v - 1] + 'th' + (KIND[v] != KIND[v - 1] ? ', and a ' + KNAME[KIND[v - 1]] + ' one' : '') + ')' : '') + '. It waits for you at the Prize Counter; up to ' + WAIT + ' can wait. Capsules never hold Cosmic or Wilderland prizes']));
  // PRIZES · a new prize makes the next capsules luckier
  const HOT = [[1, 'Lucky Find'], [2, 'Finder\'s Luck'], [3, 'Winning Streak'], [5, 'Hot Hand'], [8, 'Collector\'s Fever']];
  add('prize', 'prize_fresh', 'capHot', HOT.map(([v, n], i) => ['prize_hot' + (i + 1), RARS[i], n, v,
    'After a capsule gives you a prize that is NEW to you, your next ' + (v > 1 ? v + ' capsules roll' : 'capsule rolls') + ' twice and you keep the rarer prize' + (i ? ' (it was ' + HOT[i - 1][0] + ')' : '') + '. It lasts until you close the arcade. Not for the Golden Capsule']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {seat:0, home:0, post:0, hot:0}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, seat:Math.max(0, Math.min(10, E.ptVal(P, 'mastWarm') | 0)), home:Math.max(0, Math.min(99, E.ptVal(P, 'comboHome') | 0)), post:Math.max(0, Math.min(5, E.ptVal(P, 'critCap') | 0)), hot:Math.max(0, Math.min(8, E.ptVal(P, 'capHot') | 0))}; memo.set(t, o); } return o; };
  // MACHINES · Familiar Seat. The Mastery level is the tree's own (WLTreeFx.mastLv); it is asked at most once every 5 seconds for the same save, because
  // the combo's warmth is read many times a second on some screens. Only ever adds time.
  let seatM = null; const seatLv = (P, g) => { const F = window.WLTreeFx; if (!F || !F.mastLv || !g || typeof g != 'string' || g[0] == '~') return 0; const now = Date.now();
    if (seatM && seatM.t === P.ptree && seatM.p === P.played && seatM.g === g && seatM.f === P.ptFav && seatM.c === P.critters && now - seatM.at < 5000 && now >= seatM.at) return seatM.lv;
    const lv = Math.max(0, Math.min(10, F.mastLv(P, g) | 0)); seatM = {t:P.ptree, p:P.played, g, f:P.ptFav, c:P.critters, at:now, lv}; return lv; };
  const seatMs = P => { try { const m = fx(P).seat, c = P && P.combo; if (!m || !c || typeof c != 'object' || !c.g) return 0; return seatLv(P, c.g)*m*60000; } catch (e) { return 0; } };
  if (E.comboWarmMs && !E.comboWarmMs._b15) { const o = E.comboWarmMs; E.comboWarmMs = P => { const ms = o(P); const ad = seatMs(P); return ad > 0 && isFinite(ms) ? ms + ad : ms; };
    E.comboWarmMs._b15 = 1; ['_b6', '_b5', '_pt', '_crown'].forEach(k => { E.comboWarmMs[k] = o[k]; }); }
  // COMBOS · Curtain Call. Asked before every older payout rule. Only when the run is on the favorite machine, the combo's last machine is that same
  // machine, the combo is warm and reads below the link's number: the older payout then gets a copy of the profile whose combo has no machine
  // ('~home', like Encore's '~encore'), so its own sums grow the combo by its own step. In every other case the older payout is called untouched.
  const homeOn = (P, g) => { try { const lim = fx(P).home, c = P && P.combo; if (!lim || !g || !P || (g !== P.ptFav && !(window.WLTreeB17 && window.WLTreeB17.homeGuest && window.WLTreeB17.homeGuest(P, g) === true)) /* 38h batch 17, Guest Star: also the second / third favorite and the Machine of the Day */ || !c || typeof c != 'object' || c.g !== g || !(c.t > 0) || !(c.n >= 1)) return false;
      if (Date.now() - c.t > E.comboWarmMs(P)) return false; const cur = W.comboNow ? W.comboNow(P) : c.n, cap = E.comboCap ? E.comboCap(P) : 10; return cur >= 1 && cur < Math.min(lim, cap); } catch (e) { return false; } };
  if (W.payout && !W.payout._b15) { const op = W.payout; W.payout = function (P, g, tix) { let on = false; try { on = homeOn(P, g); } catch (e) { on = false; } if (!on) return op.apply(this, arguments);
      const c = P.combo, h = Array.isArray(c.h) ? (c.h[c.h.length - 1] === g ? c.h : c.h.concat([g])) : [g]; return op.call(this, {...P, combo:{...c, g:'~home', h}}, g, tix); };
    W.payout._b15 = 1; ['_b8', '_pt'].forEach(k => { W.payout[k] = op[k]; }); }
  // LUCK AND CRITTERS · Dropped Parcel. economy.js catchCritter asks E.critCap(P) with the profile BEFORE the catch is counted. The waiting capsules are a
  // number inside the pet's saved find (P.petFind.c; P.petFind is saved whole), handed out by the Prize Counter through its own free-capsule path.
  const pend = P => { const st = P && P.petFind; const c = st && typeof st == 'object' ? st.c | 0 : 0; return Math.max(0, Math.min(WAIT, c)); };
  E.critCap = P => { try { const lv = fx(P).post; if (!lv || !window.WLTreeFind || !window.WLTreeFind.due) return null; if ((Math.max(0, P.critters | 0) + 1) % EVERY[lv]) return null; const c = pend(P); if (c >= WAIT) return null;
      const st = P.petFind && typeof P.petFind == 'object' ? P.petFind : {}; return {petFind:{...st, c:c + 1}, n:c + 1, kind:KNAME[KIND[lv]]}; } catch (e) { return null; } };
  { const F = window.WLTreeFind; if (F && F.due && !F.due._b15) { const od = F.due; F.due = (P, open, set, toast, admin) => { let c = 0, lv = 0; try { c = pend(P); lv = fx(P).post; } catch (e) { c = 0; } if (!c || !lv) return od(P, open, set, toast, admin);
        // the pet's own find first; whatever it saves keeps the waiting count
        let got = null, n = 0; const set2 = patch => { if (patch && patch.petFind) { got = patch.petFind; return set({...patch, petFind:{...patch.petFind, c}}); } return set(patch); };
        try { n = od(P, open, set2, toast, admin) | 0; } catch (e) { n = 0; }
        try { if (admin && admin()) return n; const cap = KIND[lv] || 'basic'; set({petFind:{...(got || (P.petFind && typeof P.petFind == 'object' ? P.petFind : {})), c:0}});
          toast && toast(c > 1 ? 'THE GOLDEN CRITTERS LEFT YOU ' + c + ' ' + KNAME[cap].toUpperCase() + ' CAPSULES!' : 'A GOLDEN CRITTER LEFT YOU A ' + KNAME[cap].toUpperCase() + ' CAPSULE!');
          for (let k = 0; k < c; k++) setTimeout(() => { try { open(cap); } catch (e) {} }, 900 + (n + k)*900); return n + c; } catch (e) { return n; } };
      F.due._b15 = 1; } }
  // PRIZES · Lucky Find. The outermost wrap on WLP.rollCap; it only calls the roll it wrapped, so every older promise holds (Common to Mythic, never
  // Cosmic or Wilderland, never the Golden Capsule). The count of lucky capsules left lives in this page only (per player name), never in the save.
  let hot = {u:null, n:0}; const hotLeft = P => { const u = (P && P.username) || ''; return hot.u === u ? hot.n : 0; };
  if (W.rollCap && !W.rollCap._b15) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try { const N = fx(P).hot; if (!N || !it || !c || c.gold) return it; const u = (P && P.username) || ''; if (hot.u !== u) hot = {u, n:0};
        if (hot.n > 0) { hot.n--; const b = oc.call(this, c, P); if (b && b.id && b.r > it.r && b.r <= 5) it = b; }
        if (it.id && !((P && P.prizes) || {})[it.id]) hot.n = N; } catch (e) {} return it; };
    W.rollCap._b15 = 1; ['_b12', '_b8', '_b4', '_b1', '_pt'].forEach(k => { W.rollCap[k] = oc[k]; }); }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.mach_seat1 = (P, games) => { const c = P.combo || {}, g = c.g, m = fx(P).seat; if (!g || g[0] == '~') return 'Finish a run to see it here.'; const t = ((games || []).find(x => x.id == g) || {}).title || g, lv = seatLv(P, g); return 'Last machine: ' + t + ', Mastery Lv ' + lv + (m ? ': ' + lv*m + ' more minutes.' : '.'); };
      I.combo_home1 = P => { const lim = fx(P).home; if (!P.ptFav) return 'Choose a favorite machine first (Favorite Machine).'; const cap = E.comboCap ? E.comboCap(P) : 10; return lim ? 'On your favorite machine a warm combo now grows up to ' + Math.min(lim, cap) + '.' : ''; };
      I.luck_post1 = P => { const lv = fx(P).post, c = pend(P); return (lv ? 'Golden critters caught: ' + ((P.critters | 0)).toLocaleString('en-US') + '. ' : '') + 'Capsules waiting at the Prize Counter: ' + c + '.'; };
      I.prize_hot1 = P => { const n = hotLeft(P); return n > 0 ? 'Lucky capsules left right now: ' + n + '.' : 'No lucky capsules right now. Find a prize that is new to you.'; }; } } catch (e) {}
  window.WLTreeB15 = {fx, seatLv, seatMs, homeOn, pend, hotLeft, _hot:n => { if (n != null) hot = {u:hot.u, n:n | 0}; return hot; }, EVERY, KIND, WAIT};
})();
