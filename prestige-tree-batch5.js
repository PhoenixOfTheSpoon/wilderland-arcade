// PRESTIGE-TREE-BATCH5 (37v, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first).
// 20 nodes, 277 new + 22 old = 299 built. Loaded right after prestige-tree-batch4.js. Every node changes a rule; none multiplies all tickets;
// nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   comboPlay   up to this many minutes inside a machine do not cool your combo                            here (wraps WLE.comboWarmMs; the shell sets Arcade._ptCabT when a cabinet opens, 0 when it closes)
//   rootCombo   every Rebirth starts with a warm combo of this size                                          here (wraps WLP.doRebirth, only ADDS; reads the combo with WLP.comboNow)
//   eduEarly    your first N right answers of the day in a Learn-mode game pay the Learn bonus once more     the shell's edu handler asks WLTreeB5.eduEarly(P, sess)
//   rainAuto    Ticket Rain: every 4th / 3rd / 2nd / every ticket you did not tap is caught for you (1..4)   economy.js ticketRain asks E.critFx(P).rain
//   critSpark   catching a golden critter warms a live combo again (1), and adds 1 (2) or 2 (3) to it        economy.js catchCritter asks E.critCombo(P)
// Learning: nothing here shows an answer or changes a question. It only pays for answers the player gave.
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b5) return; D._b5 = 1;
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {comboPlay:'max', rootCombo:'max', eduEarly:'max', rainAuto:'max', critSpark:'max'});
  // COMBOS
  const PLAY = [[5, 'common', 'Cupped Hands'], [10, 'common', 'Lantern Glass'], [20, 'uncommon', 'Storm Lantern'], [30, 'uncommon', 'Hearth Screen'], [60, 'rare', 'Fire Door']];
  add('combo', 'combo_keep', 'comboPlay', PLAY.map(([v, r, n], i) => ['combo_play' + (i + 1), r, n, v, 'Time you spend inside a machine does not cool your combo, for up to ' + (v == 60 ? 'a whole hour' : v + ' minutes') + ' a run' + (i ? ' (it was ' + PLAY[i - 1][0] + ' minutes)' : '') + '. A long run no longer costs you the combo you walked in with']));
  // ROOTS
  const SPARK = [[3, 'common', 'Kindling'], [5, 'common', 'Tinder Box'], [7, 'uncommon', 'Flint and Steel'], [10, 'rare', 'Bonfire Start']];
  add('roots', 'head1', 'rootCombo', SPARK.map(([v, r, n], i) => ['root_spark' + (i + 1), r, n, v, NR + 'every Rebirth starts with your combo already at ' + v + ' and warm' + (i ? ' (it was ' + SPARK[i - 1][0] + ')' : ' (it started at 1)') + '. Your first run on any machine builds on from there']));
  // LEARNING
  const EARLY = [[3, 'common', 'First Bell'], [5, 'common', 'Morning Lesson'], [8, 'uncommon', 'Early Bird'], [12, 'uncommon', 'Head of the Class']];
  add('learn', 'learn1', 'eduEarly', EARLY.map(([v, r, n], i) => ['learn_early' + (i + 1), r, n, v, 'Your first ' + v + ' right answers of each day in a Learn-mode game pay the Learn bonus twice' + (i ? ' (it was your first ' + EARLY[i - 1][0] + ')' : '')]));
  // AUTOMATION
  const RAIN = [0, 4, 3, 2, 1];
  add('auto', 'auto1', 'rainAuto', [[1, 'common', 'Rain Barrel'], [2, 'uncommon', 'Rain Gutter'], [3, 'uncommon', 'Downspout'], [4, 'rare', 'Cistern']].map(([v, r, n], i) => ['auto_rain' + (i + 1), r, n, v, 'In a Ticket Rain, ' + (v == 4 ? 'EVERY ticket' : 'every ' + ['', '4th', '3rd', '2nd'][v] + ' ticket') + ' you do not tap is caught for you and pays double, like a tap' + (i ? ' (it was every ' + ['', '4th', '3rd', '2nd'][i] + ')' : '') + '. It works with the falling tickets hidden too']));
  // LUCK AND CRITTERS
  add('luck', 'luck_back', 'critSpark', [[1, 'common', 'Critter Spark', 'Catching a golden critter warms your combo again: its clock starts over, as if you had just finished a run. A combo that has already gone cold is not brought back'],
    [2, 'uncommon', 'Firefly', 'Catching a golden critter warms your combo again and adds 1 to it (never past the most your combo can reach)'], [3, 'uncommon', 'Lightning Bug', 'Catching a golden critter warms your combo again and adds 2 to it (never past the most your combo can reach)']].map(([v, r, n, d], i) => ['luck_spark' + (i + 1), r, n, v, d]));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node; the combo's warm time is read many times a second on some screens)
  const NONE = {play:0, spark:0, early:0, rain:0, crit:0}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, play:Math.max(0, Math.min(60, E.ptVal(P, 'comboPlay') | 0)), spark:Math.max(0, Math.min(10, E.ptVal(P, 'rootCombo') | 0)), early:Math.max(0, Math.min(12, E.ptVal(P, 'eduEarly') | 0)), rain:RAIN[Math.max(0, Math.min(4, E.ptVal(P, 'rainAuto') | 0))], crit:Math.max(0, Math.min(3, E.ptVal(P, 'critSpark') | 0))}; memo.set(t, o); } return o; };
  // COMBOS · Cupped Hands. The combo cools from the moment of your last payout. While a cabinet is open, the time since it was opened (or since the
  // last payout, if that came later) does not count, up to the node's minutes. Every reader of the warm time (the meter, the payout, Encore) sees the same.
  if (E.comboWarmMs && !E.comboWarmMs._b5) { const o = E.comboWarmMs; E.comboWarmMs = P => { const ms = o(P); try { const m = fx(P).play, c = P && P.combo, t0 = +A._ptCabT || 0;
        if (m > 0 && t0 > 0 && c && c.t > 0) { const inCab = Date.now() - Math.max(t0, c.t); if (inCab > 0) return ms + Math.min(m*60000, inCab); } } catch (e) {} return ms; };
    E.comboWarmMs._b5 = 1; E.comboWarmMs._pt = o._pt; E.comboWarmMs._crown = o._crown; }
  // ROOTS · Kindling. After everything else has decided the Rebirth's combo (empty, or the kept one with Warm Embers), a combo that reads lower than
  // the node's number is set to that number, warm. A kept combo that is still warm keeps its machine; otherwise no machine is named, so the first run grows it.
  const spark = (P, patch) => { const v = Math.min(fx(P).spark, E.comboCap ? E.comboCap(P) : 10); if (!(v >= 2) || !patch || !W.comboNow) return patch; const P2 = {...P, ...patch}; if (W.comboNow(P2) >= v) return patch;
    const pc = patch.combo || {}, now = Date.now(), live = !!(pc.g && pc.t > 0 && now - pc.t <= E.comboWarmMs(P2)); return {...patch, combo:{g:live ? pc.g : '~kindling', n:v, t:now}}; };
  if (W.doRebirth && !W.doRebirth._b5) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = spark(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b5 = 1; ['_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // LEARNING · First Bell. Right answers in Learn-mode games today = the finished visits in the session log (P.sessLog, this day) + this visit so far.
  // The shell has already counted the answer being paid, so "before this one" is one less.
  const day = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const eduToday = (P, sess) => { const td = day(Date.now()); let n = 0; (Array.isArray(P && P.sessLog) ? P.sessLog : []).forEach(s => { if (s && s.learn && s.t > 0 && s.ok > 0 && day(s.t) == td) n += s.ok | 0; }); if (sess && sess.learn) n += Math.max(0, sess.ok | 0); return n; };
  const eduEarly = (P, sess) => { try { const N = fx(P).early; if (!N || !sess || !sess.learn || !(sess.ok >= 1)) return false; return eduToday(P, sess) - 1 < N; } catch (e) { return false; } };
  // AUTOMATION · Rain Barrel: economy.js asks E.critFx(P).rain (batch 3 made critFx; this adds one number to its answer)
  { const oc = E.critFx; E.critFx = P => { let o = null; try { o = oc ? oc(P) : null; } catch (e) { o = null; } return {...(o || {stay:0, big:0}), rain:fx(P).rain}; }; }
  // LUCK AND CRITTERS · Critter Spark: the new combo for a catch, or null (no node, no combo yet, or a combo that has already gone cold)
  E.critCombo = P => { try { const lv = fx(P).crit, c = P && P.combo; if (lv < 1 || !c || !c.g || !(c.n >= 1) || !(c.t > 0)) return null; const now = Date.now(); if (now - c.t > E.comboWarmMs(P)) return null;
      return {...c, n:Math.max(c.n, Math.min(E.comboCap ? E.comboCap(P) : 10, (c.n | 0) + lv - 1)), t:now}; } catch (e) { return null; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { I.learn_early1 = P => { const n = eduToday(P, null), N = fx(P).early; return 'Right answers in Learn-mode games today, before this visit: ' + n + '. The first ' + N + ' of a day pay twice.'; };
      I.root_spark1 = P => 'Your next Rebirth starts with a combo of at least ' + Math.max(1, fx(P).spark) + '.'; I.combo_play1 = P => 'Up to ' + fx(P).play + ' minutes inside a machine do not cool your combo.'; } } catch (e) {}
  window.WLTreeB5 = {fx, spark, eduEarly, eduToday, RAIN};
})();
