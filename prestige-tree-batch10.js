// PRESTIGE-TREE-BATCH10 (38a, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Automation, Combos,
// Luck and Critters, Learning, Prizes). 20 nodes, 377 new + 22 old = 399 built. Loaded right after prestige-tree-batch9.js. This batch opens a part of the
// arcade no node had changed: how the daily and weekly CHALLENGES count (P.chal, prizes2.js). Every node changes a rule; none multiplies tickets; nothing
// resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   critChal     catching a golden critter moves challenges one step on (1..5)                              economy.js catchCritter asks E.critChal(P)
//   chalHot      a run finished with the combo at 8 / 6 / 4 / 3 or more counts twice (5: three times)       prizes2.js W.onFinish asks W.chalFx(P, g, learn)
//                toward "Finish N games" challenges
//   chalHotTix   ... and its tickets count double toward "Earn tickets" challenges (1)                      prizes2.js W.onFinish
//   eduChalTix   the Learn bonus of a right answer counts toward "Earn tickets" challenges (1)              prizes2.js W.onEdu (the shell passes the bonus)
//   eduChalRun   a run finished in Learn mode counts 2 / 3 times toward "Finish N games" challenges         prizes2.js W.onFinish (the shell says it was Learn mode)
//   eduChalAny   a Learn-mode run on any machine counts once toward "Finish N games of X" (1)               prizes2.js W.onFinish
//   keepChal     Keep Earning tickets count toward "Earn tickets" challenges (1)                            the shell's keepEarnTick asks WLTreeB10.keepPaid
//   capChalAuto  capsules opened by Auto-open count toward "Buy N prizes" challenges (1)                    prizes2.js W.autoCapTick asks W.capChal(P, n, 'auto')
//   capChal      capsules opened by hand count toward "Buy N prizes" (1); free capsules too (2)             prizes2.js openCap asks W.capChal(P, n, 'hand' | 'free')
//   chalKeep     a finished challenge that was not claimed in time waits in P.chal.owed (1)                 prizes2.js W.ensureChal asks W.chalKeep(P)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b10) return; D._b10 = 1;
  // chain(bough, start, [[id, rarity, name, {key: value}, text]...]): each link grows from the one before it
  const add = (b, from, L) => { let req = from; L.forEach(([id, r, n, fx, d]) => { D.NODES.push({id, b, r, req, n, d, fx}); req = id; }); };
  Object.assign(D.VAL, {critChal:'max', chalHot:'max', chalHotTix:'max', eduChalTix:'max', eduChalRun:'max', eduChalAny:'max', keepChal:'max', capChalAuto:'max', capChal:'max', chalKeep:'max'});
  const STEP = ' A step is 1 game, 1 machine, 1 prize or a tenth of a ticket goal. Score challenges and Learn-question challenges are never moved: those you earn yourself';
  // LUCK AND CRITTERS · a caught critter runs an errand
  add('luck', 'luck_back', [['luck_errand1', 'common', 'Errand Runner', {critChal:1}, 'When you catch a golden critter, your DAILY challenge that is nearest to done moves one step on.' + STEP],
    ['luck_errand2', 'uncommon', 'Busy Critters', {critChal:2}, 'When you catch a golden critter, EVERY unfinished daily challenge moves one step on (it was only the nearest one).' + STEP],
    ['luck_errand3', 'uncommon', 'Weekend Errands', {critChal:3}, 'When you catch a golden critter, every unfinished daily challenge moves one step on, and so does the WEEKLY challenge that is nearest to done.' + STEP],
    ['luck_errand4', 'rare', 'Critter Couriers', {critChal:4}, 'When you catch a golden critter, every unfinished daily AND weekly challenge moves one step on.' + STEP],
    ['luck_errand5', 'epic', 'Express Couriers', {critChal:5}, 'When you catch a golden critter, every unfinished daily and weekly challenge moves TWO steps on (it was one).' + STEP]]);
  // COMBOS · a hot combo counts for more on the challenge board
  const HOT = [0, 8, 6, 4, 3, 3], HOTN = [['common', 'On a Roll'], ['common', 'In the Groove'], ['uncommon', 'In the Zone'], ['uncommon', 'Hitting Your Stride'], ['epic', 'Unstoppable']];
  add('combo', 'combo_keep', HOTN.map(([r, n], i) => ['combo_roll' + (i + 1), r, n, {chalHot:i + 1}, i < 4
    ? 'A run you finish with your combo at ' + HOT[i + 1] + ' or more counts twice toward "Finish games" challenges, also the ones for a single machine' + (i ? ' (it was a combo of ' + HOT[i] + ' or more)' : '')
    : 'A run you finish with your combo at 3 or more counts THREE times toward "Finish games" challenges, also the ones for a single machine (it was twice)']));
  add('combo', 'combo_roll1', [['combo_rolltix', 'rare', 'Hot Ticket', {chalHotTix:1}, 'When a run counts for more because of your combo (On a Roll and the nodes after it), the tickets it pays also count double toward "Earn tickets" challenges. You are not paid more: only the challenge counts more']]);
  // LEARNING (nothing here shows an answer or changes a question: these only count runs and answers the player finished)
  add('learn', 'learn1', [['learn_chal1', 'common', 'Show Your Work', {eduChalTix:1}, 'The Learn bonus tickets you earn for right answers in a Learn-mode game count toward "Earn tickets from games" challenges'],
    ['learn_chal2', 'common', 'Study Hall', {eduChalRun:2}, 'A run you finish in Learn mode counts twice toward "Finish games" challenges, also the ones for a single machine'],
    ['learn_chal3', 'uncommon', 'Study Group', {eduChalRun:3}, 'A run you finish in Learn mode counts three times toward "Finish games" challenges (it was twice)'],
    ['learn_chal4', 'rare', 'Substitute Teacher', {eduChalAny:1}, 'A run you finish in Learn mode on ANY machine also counts once toward a "Finish games of" one machine challenge, even when it asks for a different machine']]);
  // AUTOMATION
  add('auto', 'over1', [['auto_meter', 'common', 'Meter Reader', {keepChal:1}, 'The tickets your last cabinet earns with Keep Earning count toward "Earn tickets from games" challenges']]);
  add('auto', 'auto_caps1', [['auto_bulk', 'uncommon', 'Bulk Order', {capChalAuto:1}, 'Capsules that Auto-open capsules opens for you count toward "Buy prizes" challenges, each capsule as one prize']]);
  add('auto', 'auto_claim1', [['auto_lost', 'uncommon', 'Lost and Found', {chalKeep:1}, 'A challenge you finished but did not claim before the new challenges arrived is no longer lost: its reward waits for you on the Challenges page of the Prize Counter. The newest 20 are kept']]);
  // PRIZES
  add('prize', 'prize_chal1', [['prize_rcpt1', 'common', 'Capsule Receipt', {capChal:1}, 'A capsule you pay for and open yourself counts as a prize bought for "Buy prizes" challenges'],
    ['prize_rcpt2', 'uncommon', 'Gift Receipt', {capChal:2}, 'Free capsules count for "Buy prizes" challenges too: the ones you win from challenges and the ones your pet finds']]);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {crit:0, hotN:0, hotW:1, hotTix:false, eTix:false, eRun:1, eAny:false, keep:false, capAuto:false, cap:0, lost:false}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { const h = Math.max(0, Math.min(5, E.ptVal(P, 'chalHot') | 0)); o = {nk, crit:Math.max(0, Math.min(5, E.ptVal(P, 'critChal') | 0)), hotN:HOT[h], hotW:h >= 5 ? 3 : h ? 2 : 1, hotTix:h > 0 && (E.ptVal(P, 'chalHotTix') | 0) > 0, eTix:(E.ptVal(P, 'eduChalTix') | 0) > 0,
        eRun:Math.max(1, Math.min(3, E.ptVal(P, 'eduChalRun') | 0)), eAny:(E.ptVal(P, 'eduChalAny') | 0) > 0, keep:(E.ptVal(P, 'keepChal') | 0) > 0, capAuto:(E.ptVal(P, 'capChalAuto') | 0) > 0, cap:Math.max(0, Math.min(2, E.ptVal(P, 'capChal') | 0)), lost:(E.ptVal(P, 'chalKeep') | 0) > 0}; memo.set(t, o); } return o; };
  const open = (P, t) => { const C = P && P.chal; return !!C && ['d', 'w'].some(w => C[w] && Array.isArray(C[w].list) && C[w].list.some(x => x && x.t == t && x.prog < x.n)); };
  // COMBOS and LEARNING · what prizes2.js asks when a run is finished or a Learn answer is right (it checks the answer again). The combo is read the way
  // the payout reads it (WLP.comboNow), after this run's payout: a cold combo counts as cold.
  W.chalFx = (P, g, learn) => { const f = fx(P); if (f === NONE) return null; let hot = false; try { hot = f.hotN > 0 && W.comboNow(P) >= f.hotN; } catch (e) { hot = false; }
    return {k:Math.min(5, 1 + (hot ? f.hotW - 1 : 0) + (learn === true ? f.eRun - 1 : 0)), any:learn === true && f.eAny, tx:hot && f.hotTix ? 2 : 1, edu:f.eTix}; };
  // PRIZES and AUTOMATION · capsules as prizes bought. how = 'hand' (paid for on the Capsules page), 'free' (a challenge reward, a pet's find), 'auto' (Auto-open).
  W.capChal = (P, n, how) => { try { const f = fx(P), ok = how == 'auto' ? f.capAuto : how == 'hand' ? f.cap >= 1 : how == 'free' ? f.cap >= 2 : false; if (!ok || !(n >= 1) || !open(P, 'buy')) return null; return W.chalBump(P, x => { if (x.t == 'buy') x.prog += Math.floor(n); }); } catch (e) { return null; } };
  // AUTOMATION · Lost and Found
  W.chalKeep = P => fx(P).lost === true;
  // AUTOMATION · Meter Reader: the profile patch {chal} after Keep Earning paid n tickets, or null
  const keepPaid = (P, n) => { try { if (!fx(P).keep || !(n > 0) || !isFinite(n) || !open(P, 'tix')) return null; return W.chalBump(P, x => { if (x.t == 'tix') x.prog += n; }); } catch (e) { return null; } };
  // LUCK AND CRITTERS · Errand Runner: {chal, n: how many challenges moved} or null. Only challenges that count games, machines, prizes or tickets.
  const MOVES = ['play', 'playG', 'variety', 'tix', 'buy'], can = x => !!x && MOVES.includes(x.t) && x.n > 0 && x.prog < x.n;
  const step = (x, k) => { const y = {...x}; if (y.t == 'variety') { const seen = Array.isArray(y.seen) ? y.seen.slice() : []; for (let i = 0; i < k && seen.length < y.n; i++) seen.push('~critter' + seen.length); y.seen = seen; y.prog = Math.max(y.prog, seen.length); }
    else y.prog = y.prog + (y.t == 'tix' ? Math.ceil(y.n/10) : 1)*k; y.prog = Math.min(y.n, y.prog); return y; };
  E.critChal = P => { try { const lv = fx(P).crit, C = P && P.chal; if (!lv || !C || typeof C != 'object') return null; const k = lv >= 5 ? 2 : 1, out = {...C}; let n = 0;
      [['d', lv >= 2 ? 'all' : 'one'], ['w', lv >= 4 ? 'all' : lv >= 3 ? 'one' : '']].forEach(([w, how]) => { const s = C[w]; if (!how || !s || !Array.isArray(s.list)) return; let pick = -1;
        if (how == 'one') { let best = -1; s.list.forEach((x, i) => { if (can(x) && x.prog/x.n > best) { best = x.prog/x.n; pick = i; } }); if (pick < 0) return; }
        const list = s.list.map((x, i) => { if (!can(x) || (how == 'one' && i != pick)) return x; n++; return step(x, k); }); out[w] = {...s, list}; });
      return n ? {chal:out, n} : null; } catch (e) { return null; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { const left = (P, w) => (((P.chal || {})[w] || {}).list || []).filter(can).length;
      I.luck_errand1 = P => 'Challenges a critter can move right now: ' + left(P, 'd') + ' daily' + (fx(P).crit >= 3 ? ', ' + left(P, 'w') + ' weekly' : '') + '.';
      I.combo_roll1 = P => { const f = fx(P); let c = 1; try { c = W.comboNow(P); } catch (e) {} return 'Your combo now: ' + c + '. Runs count ' + (f.hotW == 3 ? 'three times' : 'twice') + ' from a combo of ' + f.hotN + '.'; };
      I.auto_lost = P => { const o = (P.chal || {}).owed, n = Array.isArray(o) ? o.length : 0; return n ? 'Waiting for you on the Challenges page: ' + n + '.' : 'Nothing is waiting right now.'; }; } } catch (e) {}
  window.WLTreeB10 = {fx, keepPaid, step, HOT};
})();
