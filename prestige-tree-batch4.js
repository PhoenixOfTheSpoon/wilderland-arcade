// PRESTIGE-TREE-BATCH4 (37u, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first).
// 20 nodes, 257 new + 22 old = 279 built. Loaded right after prestige-tree-batch3.js. Every node changes a rule; none multiplies all tickets;
// nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   chalAuto    finished challenges that pay TICKETS claim themselves (1 = today's, 2 = this week's too)   the shell's one-second timer asks WLTreeB4.autoClaim(P)
//   chalCapUp   a capsule won from a challenge is this many sizes bigger (Basic, Deluxe, Mega, Royal)       prizes2.js chal / claim / claimAll ask W.chalCap(P, id)
//   chalCapN    a capsule won from a challenge rolls this many times and keeps the rarest                   here (wraps WLP.rollCap; only ever calls the old roll)
//   keepWallet  this % of your tickets is kept through a Rebirth (10 without a node)                        here (wraps WLP.doRebirth, only ADDS; the same guard as prizes2.js)
//   eduMark     your right-in-a-row answer streak is remembered on this device (1 = today, 7 = a week, 999) the shell's edu handler asks WLTreeB4.eduLoad / eduSave
//   eduHot      every 10th / 8th / 6th / 5th right answer in a row pays the Learn bonus twice (1..4)        the shell's edu handler asks WLTreeB4.eduHot(P, run)
// Learning: nothing here shows an answer or changes a question. It only pays for and remembers answers the player gave.
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b4) return; D._b4 = 1;
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {chalAuto:'max', chalCapUp:'max', chalCapN:'max', keepWallet:'max', eduMark:'max', eduHot:'max'});
  // AUTOMATION
  add('auto', 'auto1', 'chalAuto', [[1, 'common', 'Self-Stamping Cards', 'A daily challenge that pays tickets claims itself the moment you finish it. Capsule rewards still wait for you at the Prize Counter'], [2, 'uncommon', 'Weekly Post', 'A weekly challenge that pays tickets claims itself too. Capsule rewards still wait for you at the Prize Counter']].map(([v, r, n, d], i) => ['auto_claim' + (i + 1), r, n, v, d]));
  // PRIZES
  add('prize', 'prize_fresh', 'chalCapUp', [[1, 'common', 'Gift Wrap'], [2, 'uncommon', 'Ribbon and Bow'], [3, 'rare', 'Grand Prize Box']].map(([v, r, n], i) => ['prize_chal' + (i + 1), r, n, v, 'A capsule you win from a daily or weekly challenge is ' + ['one size', 'two sizes', 'three sizes'][i] + ' bigger. The sizes are Basic, Deluxe, Mega and Royal; it is never a Golden Capsule']));
  add('prize', 'prize_chal1', 'chalCapN', [[2, 'uncommon', 'Shake the Box'], [3, 'rare', 'Pick of the Shelf']].map(([v, r, n], i) => ['prize_chalx' + (i + 1), r, n, v, 'A capsule you win from a challenge rolls ' + (v == 2 ? 'twice' : 'three times') + ' and keeps the rarest prize (never Cosmic or Wilderland)']));
  // REBIRTH AND STARS
  const PURSE = [[12, 'common', 'Sewn Pocket'], [14, 'common', 'Coin Purse'], [16, 'common', 'Money Belt'], [18, 'uncommon', 'Strongbox'], [20, 'uncommon', 'Iron Chest'], [25, 'rare', 'Travelling Vault']];
  add('stars', 'all1', 'keepWallet', PURSE.map(([v, r, n], i) => ['stars_purse' + (i + 1), r, n, v, NR + 'keep ' + (v == 25 ? 'a QUARTER' : v + '%') + ' of your tickets through a Rebirth (it was ' + (i ? PURSE[i - 1][0] : 10) + '%). As before, never so much that it pays for the next Rebirth by itself']));
  // LEARNING
  add('learn', 'learn_shield1', 'eduMark', [[1, 'common', 'Bookmark', 'until the end of the day'], [7, 'uncommon', 'Ribbon Marker', 'for a week'], [999, 'uncommon', 'Pressed Flower', 'for as long as you are away']].map(([v, r, n, t], i) => ['learn_mark' + (i + 1), r, n, v, 'Your right-in-a-row answer streak is remembered on this device when you close the arcade, ' + t + '. A wrong answer still ends it']));
  const HOT = [0, 10, 8, 6, 5];
  add('learn', 'learn1', 'eduHot', [[1, 'common', 'Warm Streak'], [2, 'common', 'Hot Streak'], [3, 'uncommon', 'Blazing Streak'], [4, 'uncommon', 'Shining Streak']].map(([v, r, n], i) => ['learn_hot' + (i + 1), r, n, v, 'In Learn mode, every ' + HOT[v] + 'th right answer in a row pays the Learn bonus twice' + (i ? ' (it was every ' + HOT[v - 1] + 'th)' : '')]));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // AUTOMATION · Self-Stamping Cards. Looks first (cheap), asks the tree only when something is ready. Tickets only: a capsule reward keeps its reveal.
  const autoClaim = P => { try { const C = P && P.chal; if (!C || typeof C != 'object') return null; const ready = w => !!(C[w] && Array.isArray(C[w].list) && C[w].list.some(x => x && !x.claimed && x.prog >= x.n && x.rw && x.rw.k == 'tix' && x.rw.v > 0 && isFinite(x.rw.v)));
      if (!ready('d') && !ready('w')) return null; const lv = E.ptVal(P, 'chalAuto') | 0; if (lv < 1) return null; let tix = 0, n = 0; const out = {...C};
      (lv >= 2 ? ['d', 'w'] : ['d']).forEach(w => { if (!ready(w)) return; out[w] = {...C[w], list:C[w].list.map(x => { if (!x || x.claimed || !(x.prog >= x.n) || !x.rw || x.rw.k != 'tix' || !(x.rw.v > 0) || !isFinite(x.rw.v)) return x; tix += x.rw.v; n++; return {...x, claimed:true}; })}; });
      return n ? {n, tix, patch:{chal:out, tickets:(P.tickets || 0) + tix, earned:(P.earned || 0) + tix}} : null; } catch (e) { return null; } };
  // PRIZES · Gift Wrap: the ticket capsules in order of size. A capsule that is not one of the four (the Golden one) is never changed.
  const SIZES = ['basic', 'deluxe', 'cosmic', 'royal'];
  W.chalCap = (P, id) => { try { const i = SIZES.indexOf(id), up = Math.max(0, Math.min(3, E.ptVal(P, 'chalCapUp') | 0)); return i < 0 || !up ? id : SIZES[Math.min(3, i + up)]; } catch (e) { return id; } };
  // Shake the Box: prizes2.js sets W._chalOpen while it opens a challenge capsule; only the old roll is called again (Common to Mythic, as ever).
  if (W.rollCap && !W.rollCap._b4) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try { if (W._chalOpen && c && !c.gold) { const n = Math.max(1, Math.min(3, E.ptVal(P, 'chalCapN') | 0)); for (let k = 1; k < n; k++) { const x = oc.call(this, c, P); if (x && x.r > it.r) it = x; } } } catch (e) {} return it; }; W.rollCap._b4 = 1; W.rollCap._b1 = oc._b1; W.rollCap._pt = oc._pt; }
  // REBIRTH AND STARS · Sewn Pocket. prizes2.js keeps 10% of the wallet (patch.rbKept) unless that alone would pay for the next Rebirth. This keeps a
  // bigger share under the SAME test; if the bigger share fails the test, the next smaller link is tried, and at worst the 10% stays. Only ADDS.
  const purse = (P, patch) => { const pct = Math.min(25, E.ptVal(P, 'keepWallet') | 0); if (pct <= 10 || !patch || typeof patch.rbKept != 'number' || !(patch.rbKept >= 0) || !W.wealthLog || !W.needLog || !W.highLog) return patch;
    const T = Math.max(0, +P.tickets || 0), base = Math.max(0, (+patch.tickets || 0) - patch.rbKept), hl = W.highLog(P);
    for (const p of [25, 20, 18, 16, 14, 12]) { if (p > pct) continue; const kt = T*p/100, k = {tickets:base + kt, cur:isFinite(hl) ? {lg:hl + Math.log10(p/100)} : {}};
      if (!(kt >= patch.rbKept) || !isFinite(k.tickets)) continue; if (W.wealthLog({...P, ...patch, ...k}) < W.needLog({...P, ...patch, ...k}) - 1e-9) return {...patch, tickets:k.tickets, cur:k.cur, rbKept:kt}; }
    return patch; };
  if (W.doRebirth && !W.doRebirth._b4) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = purse(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b4 = 1; W.doRebirth._b2 = o._b2; W.doRebirth._b1 = o._b1; W.doRebirth._pt = o._pt; W.doRebirth._pts = o._pts; }
  // LEARNING · Bookmark: the streak (a count, nothing about any question) is kept in this device's storage with the player's name and the day.
  const KEY = 'wl-edu-run', day = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }, who = P => String((P && P.username) || '');
  const eduSave = (P, run) => { try { if (!(E.ptVal(P, 'eduMark') > 0)) return; localStorage.setItem(KEY, JSON.stringify({u:who(P), n:Math.max(0, run | 0), t:Date.now()})); } catch (e) {} };
  const eduLoad = P => { try { const m = E.ptVal(P, 'eduMark') | 0; if (m < 1) return 0; const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s || s.u !== who(P) || !(s.n > 0) || !(s.t > 0) || s.t > Date.now() + 60000) return 0;
      const okAge = m >= 999 ? true : m >= 7 ? Date.now() - s.t <= 7*864e5 : day(s.t) == day(Date.now()); return okAge ? Math.min(1e6, s.n | 0) : 0; } catch (e) { return 0; } };
  // Hot Streak: true when this right answer is the 10th (8th, 6th, 5th) in a row, and the 20th, 30th... The shell then pays the Learn bonus twice.
  const eduHot = (P, run) => { try { const n = HOT[Math.max(0, Math.min(4, E.ptVal(P, 'eduHot') | 0))]; return !!(n && run > 0 && (run | 0) % n == 0); } catch (e) { return false; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { I.learn_mark1 = P => { const n = eduLoad(P); return n ? 'Remembered on this device: ' + n + ' in a row.' : 'Nothing is remembered on this device yet.'; };
      I.stars_purse1 = P => 'You keep ' + Math.max(10, Math.min(25, E.ptVal(P, 'keepWallet') | 0)) + '% of your tickets through a Rebirth.'; } } catch (e) {}
  window.WLTreeB4 = {autoClaim, purse, eduSave, eduLoad, eduHot, KEY, HOT};
})();
