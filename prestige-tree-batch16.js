// PRESTIGE-TREE-BATCH16 (38g, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Rebirth and Stars
// had 48 new nodes, the thinnest). 20 nodes, 497 new + 22 old = 519 built. Loaded right after prestige-tree-batch15.js. Every node changes a rule of
// the daily STAMP CARD (goals.js); none multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   rbStamp   on a day when your Rebirth day streak is this long (7, 5, 3, 2, 1 days), the first Rebirth of      here (wraps WLP.doRebirth, outermost;
//             the day stamps the Stamp Card, if no daily has stamped it yet                                       only ADDS a stamp to the patch)
//   cardCap   a full Stamp Card also leaves a free capsule (Basic, Deluxe, Mega, Royal, 2 Royal) that waits      goals.js (ptx asks WLTreeB16.goalFx; the
//             at the Prize Counter, 10 waiting at most (P.petFind.k, a list of capsule ids)                       card's own "full" line); WLTreeFind.due (wrapped here)
//   cardRoll  a capsule left by a full Stamp Card rolls 2 / 3 / 4 / 5 times and keeps the rarest                  here (wraps WLP.rollCap, outermost; only
//                                                                                                                calls the roll it wrapped)
//   mastCard  every Stamp Card ever filled (P.goals.st.cards) is 10 / 20 / 30 / 50 / 100 finished runs toward    here (wraps WLTreeFx.cross, which fx mastLv
//             the FAVORITE machine's Mastery                                                                      adds for the favorite)
//   cardAuto  a full Stamp Card pays itself within a second (it waited for the next finished run)                 the shell's one-second timer asks
//                                                                                                                WLTreeB16.cardTick(P), which asks WLGoals.cardTick
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b16) return; D._b16 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); };
  Object.assign(D.VAL, {rbStamp:'max', cardCap:'max', cardRoll:'max', mastCard:'max', cardAuto:'max'});
  const RARS = ['common', 'uncommon', 'uncommon', 'rare', 'epic'];
  // REBIRTH AND STARS · a Rebirth can stamp the day's card. rbStamp is 1 to 5; the streak it asks for is NEED[rbStamp]
  const NEED = [0, 7, 5, 3, 2, 1], INK = ['Ink Pad', 'Date Stamp', 'Rubber Stamp', 'Wax Seal', 'Royal Seal'];
  add('stars', 'stars_str1', 'rbStamp', INK.map((n, i) => ['stars_rbst' + (i + 1), RARS[i], n, i + 1,
    (NEED[i + 1] > 1 ? 'On a day when your Rebirth day streak is ' + NEED[i + 1] + ' days or longer (today counts), your first Rebirth of the day stamps your Stamp Card' : 'Your first Rebirth of every day stamps your Stamp Card')
      + ', if no daily has stamped it yet' + (i ? ' (it needed a streak of ' + NEED[i] + ' days)' : '') + '. Still one daily stamp a day']));
  // REBIRTH AND STARS · a full card leaves a free capsule at the Prize Counter
  const KID = ['', 'basic', 'deluxe', 'cosmic', 'royal', 'royal'], KNAME = {basic:'Basic', deluxe:'Deluxe', cosmic:'Mega', royal:'Royal'}, WAIT = 10;
  const GIFT = ['Card Prize', 'Loyalty Prize', 'Regular\'s Reward', 'Gold Card', 'Platinum Card'];
  add('stars', 'stars_card1', 'cardCap', GIFT.map((n, i) => ['stars_gift' + (i + 1), RARS[i], n, i + 1,
    'A full Stamp Card also leaves ' + (i == 4 ? '2 free Royal Capsules (it was 1)' : 'a free ' + KNAME[KID[i + 1]] + ' Capsule' + (i ? ' (it was a ' + KNAME[KID[i]] + ' one)' : '')) + '. ' + (i == 4 ? 'They wait' : 'It waits') + ' for you at the Prize Counter; up to ' + WAIT + ' can wait. Capsules never hold Cosmic or Wilderland prizes']));
  // PRIZES · the card's capsule rolls more than once
  const ROLL = [[2, 'common', 'Stamped Capsule'], [3, 'uncommon', 'Sealed Capsule'], [4, 'rare', 'Embossed Capsule'], [5, 'epic', 'Gilded Capsule']];
  add('prize', 'prize_fresh', 'cardRoll', ROLL.map(([v, r, n], i) => ['prize_stamp' + (i + 1), r, n, v,
    'A capsule left by a full Stamp Card rolls ' + v + ' times and you keep the rarest prize' + (i ? ' (it was ' + ROLL[i - 1][0] + ' times)' : '') + '. The card leaves a capsule once you own Card Prize on the Rebirth and Stars bough']));
  // MACHINES · filled cards count toward the favorite machine's Mastery
  const MC = [[10, 'Loyalty Points'], [20, 'Frequent Player'], [30, 'Season Pass'], [50, 'Member\'s Lane'], [100, 'Hall of Regulars']];
  add('mach', 'mach_mast', 'mastCard', MC.map(([v, n], i) => ['mach_card' + (i + 1), RARS[i], n, v,
    'Every Stamp Card you have ever filled counts as ' + v + ' finished runs toward your FAVORITE machine\'s Mastery' + (i ? ' (it was ' + MC[i - 1][0] + ')' : '') + '. Cards you filled before count']));
  // AUTOMATION · a full card does not wait for a run
  D.NODES.push({id:'auto_card', b:'auto', r:'common', req:'auto1', n:'Card Clerk', d:'A full Stamp Card pays its bonus within a second. It no longer waits for your next finished run', fx:{cardAuto:1}});
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {rbst:0, gift:0, roll:0, mcard:0, clerk:0}, memo = new WeakMap(), cl = (P, k, hi) => Math.max(0, Math.min(hi, E.ptVal(P, k) | 0));
  const fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, rbst:cl(P, 'rbStamp', 5), gift:cl(P, 'cardCap', 5), roll:cl(P, 'cardRoll', 5), mcard:cl(P, 'mastCard', 100), clerk:cl(P, 'cardAuto', 1)}; memo.set(t, o); } return o; };
  const today = () => new Date().toISOString().slice(0, 10);   /* the shell's own today(): the day the Stamp Card and the Rebirth day streak are kept in */
  const isDay = s => typeof s == 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && isFinite(Date.parse(s)), gap = (a, b) => isDay(a) && isDay(b) ? Math.round((Date.parse(b) - Date.parse(a))/864e5) : 0;
  // REBIRTH AND STARS · Ink Pad. The Rebirth day streak as the shell will write it right after this Rebirth (the same sum as checkRebirth: today again =
  // the same number, yesterday or a gap the Day Off chain covers = one more, anything else = 1).
  const strAfter = (P, td) => { try { const s = (P && P.rbStr) || {}, n0 = Math.max(1, s.n | 0), yk = new Date(Date.parse(td) - 864e5).toISOString().slice(0, 10);
      if (s.d == td) return n0; if (s.d == yk) return n0 + 1; const S = window.WLTreeStars; return S && S.keepStr && S.keepStr(P, s) === true ? n0 + 1 : 1; } catch (e) { return 1; } };
  // the stamp a Rebirth gives: null, or the card as it is after it. Exactly the daily stamp of goals.js (one a day, st.d = today), Rain Check included
  // (the first stamp after missed days also stamps up to stampMake of them), so a Rebirth's stamp never costs a player what a daily's stamp would give.
  const rbStamp = (P, td) => { try { const lv = fx(P).rbst; if (!lv || !P || !isDay(td)) return null; const q = P.goals && typeof P.goals == 'object' ? P.goals : {}, st = {n:0, gold:0, cards:0, ...(q.st && typeof q.st == 'object' ? q.st : {})};
      if (st.d == td || strAfter(P, td) < NEED[lv]) return null; const mk = [1, 2, 3].includes(E.ptVal(P, 'stampMake')) ? E.ptVal(P, 'stampMake') : 0, miss = mk ? Math.max(0, Math.min(mk, gap(st.d, td) - 1)) : 0;
      st.n = Math.max(0, st.n | 0) + 1 + miss; st.d = td; return {goals:{...q, st}, n:st.n, miss}; } catch (e) { return null; } };
  const cardN = P => { try { const G = window.WLGoals; return G && G.cardN ? G.cardN(P) : 7; } catch (e) { return 7; } };
  if (W.doRebirth && !W.doRebirth._b16) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments);
      try { if (r && r.patch && !r.patch.goals) { const s = rbStamp(P, today()); if (s) { r.patch = {...r.patch, goals:s.goals};
            if (!P.rbPopOff && A._rbToast) setTimeout(() => { try { A._rbToast('REBIRTH STAMP · ' + s.n + ' / ' + cardN({...P, goals:s.goals}) + (s.miss ? ' · ' + s.miss + ' MISSED DAY' + (s.miss > 1 ? 'S' : '') + ' STAMPED' : '')); } catch (e) {} }, 1200); } } } catch (e) {}
      return r; };
    W.doRebirth._b16 = 1; ['_b14', '_b13', '_b11', '_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // REBIRTH AND STARS · Card Prize. The waiting capsules are a list of capsule ids inside the pet's saved find (P.petFind.k; P.petFind is saved whole,
  // batch 15 keeps its own count beside it in P.petFind.c). goals.js asks cardFull(P) on the line where a card is paid and checks the answer.
  const OKID = ['basic', 'deluxe', 'cosmic', 'royal'], pend = P => { const st = P && P.petFind, k = st && typeof st == 'object' && Array.isArray(st.k) ? st.k : []; return k.filter(x => OKID.includes(x)).slice(0, WAIT); };
  const cardFull = P => { try { const lv = fx(P).gift; if (!lv || !window.WLTreeFind || !window.WLTreeFind.due) return null; const q = pend(P), room = WAIT - q.length, put = (lv == 5 ? [KID[5], KID[5]] : [KID[lv]]).slice(0, Math.max(0, room)); if (!put.length) return null;
      const st = P.petFind && typeof P.petFind == 'object' ? P.petFind : {}, nm = KNAME[put[0]].toUpperCase();
      return {petFind:{...st, k:q.concat(put)}, n:put.length, line:'CARD PRIZE · ' + (put.length > 1 ? put.length + ' FREE ' + nm + ' CAPSULES WAIT' : 'A FREE ' + nm + ' CAPSULE WAITS') + ' AT THE PRIZE COUNTER'}; } catch (e) { return null; } };
  const goalFx = P => ({full:fx(P).gift ? cardFull : null});
  // delivered by the Prize Counter: the pet's own find and the critters' parcels first (the older rules), then the card's capsules, each through the
  // Prize Counter's own free-capsule path with the usual reveal. Whatever the older rules save keeps the list; in admin mode the capsules wait.
  let cardOpen = 0;
  { const F = window.WLTreeFind; if (F && F.due && !F.due._b16) { const od = F.due; F.due = (P, open, set, toast, admin) => { let q = []; try { q = pend(P); } catch (e) { q = []; } if (!q.length) return od(P, open, set, toast, admin);
        let last = null, n = 0; const set3 = patch => { if (patch && patch.petFind && typeof patch.petFind == 'object') { last = {...patch.petFind, k:q}; return set({...patch, petFind:last}); } return set(patch); };
        try { n = od(P, open, set3, toast, admin) | 0; } catch (e) { n = 0; }
        try { if (admin && admin()) return n; set({petFind:{...(last || (P.petFind && typeof P.petFind == 'object' ? P.petFind : {})), k:[]}});
          toast && toast(q.length > 1 ? 'YOUR STAMP CARDS LEFT YOU ' + q.length + ' FREE CAPSULES!' : 'YOUR STAMP CARD LEFT YOU A FREE ' + KNAME[q[0]].toUpperCase() + ' CAPSULE!');
          q.forEach((cap, k) => setTimeout(() => { cardOpen = 1; try { open(cap); } catch (e) {} finally { cardOpen = 0; } }, 900 + (n + k)*900)); return n + q.length; } catch (e) { return n; } };
      F.due._b16 = 1; F.due._b15 = od._b15; } }
  // PRIZES · Stamped Capsule. The outermost wrap on WLP.rollCap; it only calls the roll it wrapped, so every older promise holds (Common to Mythic,
  // never Cosmic or Wilderland, never the Golden Capsule). cardOpen is set only while the Prize Counter opens one of the card's capsules.
  if (W.rollCap && !W.rollCap._b16) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try { const N = cardOpen ? fx(P).roll : 0; if (N > 1 && it && c && !c.gold) for (let k = 1; k < N; k++) { const x = oc.call(this, c, P); if (x && x.id && x.r > it.r && x.r <= 5) it = x; } } catch (e) {} return it; };
    W.rollCap._b16 = 1; ['_b15', '_b12', '_b8', '_b4', '_b1', '_pt'].forEach(k => { W.rollCap[k] = oc[k]; }); }
  // MACHINES · Loyalty Points. fx mastLv adds WLTreeFx.cross(P, g) to the favorite machine's finished runs (Cross Training, Critter Coach); the cards
  // filled are the Stamp Card's own count. Nothing is saved.
  const cardRuns = (P, g) => { try { const k = fx(P).mcard; if (!k || !g || !P || g !== P.ptFav) return 0; const st = (P.goals && typeof P.goals == 'object' && P.goals.st) || {}, c = Math.floor(+st.cards || 0); return c > 0 && c < 1e9 ? c*k : 0; } catch (e) { return 0; } };
  try { const F = window.WLTreeFx; if (F && !(F.cross && F.cross._b16)) { const oc = F.cross; F.cross = (P, g) => { let v = 0; try { v = oc ? oc(P, g) | 0 : 0; } catch (e) { v = 0; } return v + cardRuns(P, g); }; F.cross._b16 = 1; F.cross._b13 = oc && oc._b13; } } catch (e) {}
  // AUTOMATION · Card Clerk. Asked once a second by the shell (never in admin mode). The sum is the Stamp Card's own (WLGoals.cardTick, the same
  // lines G.onFinish runs): null unless the card is full right now.
  const cardTick = P => { try { if (!fx(P).clerk) return null; const G = window.WLGoals, st = P && P.goals && P.goals.st; if (!G || !G.cardTick || !st || !((st.n | 0) >= cardN(P))) return null;
      const r = G.cardTick(P); return r && r.patch && r.patch.goals && r.tix > 0 && isFinite(r.tix) ? r : null; } catch (e) { return null; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.stars_rbst1 = P => { const lv = fx(P).rbst, s = (P.rbStr || {}), st = ((P.goals || {}).st || {}), td = today(); return 'Your Rebirth day streak: ' + Math.max(0, s.n | 0) + ' day' + ((s.n | 0) == 1 ? '' : 's') + '.' + (lv ? ' A Rebirth stamps your card from a streak of ' + NEED[lv] + '.' : '') + (st.d == td ? ' Today\'s stamp is on your card.' : ''); };
      I.stars_gift1 = P => 'Card capsules waiting at the Prize Counter: ' + pend(P).length + '. Cards filled so far: ' + ((((P.goals || {}).st || {}).cards) | 0) + '.';
      I.mach_card1 = P => { const k = fx(P).mcard, c = (((P.goals || {}).st || {}).cards) | 0; return !P.ptFav ? 'Choose a favorite machine first (Favorite Machine).' : 'Cards filled so far: ' + c + (k ? ', worth ' + (c*k).toLocaleString('en-US') + ' finished runs on your favorite machine.' : '.'); };
      I.prize_stamp1 = P => fx(P).gift ? 'Your full Stamp Card leaves a capsule.' : 'Your Stamp Card leaves no capsule yet: that is Card Prize on the Rebirth and Stars bough.'; } } catch (e) {}
  window.WLTreeB16 = {fx, goalFx, cardFull, pend, rbStamp, strAfter, cardRuns, cardTick, _open:v => { if (v != null) cardOpen = v ? 1 : 0; return cardOpen; }, NEED, KID, WAIT};
})();
