// PRESTIGE-TREE-BATCH3 (37t, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first).
// 20 nodes, 237 new + 22 old = 259 built. Loaded right after prestige-tree-batch2.js. Every node changes a rule; none multiplies all tickets;
// nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   capAutoS   Auto-open capsules works this many seconds sooner (every 5 s without a node)          the shell's auto-capsule timer asks WLP.capAutoEvery(P)
//   keepBeat   Keep Earning pays for every full 30 / 20 / 10 seconds (every full minute without)     the shell's keepEarnTick asks WLTreeB3.keepBeat(P)
//   comboFloor your combo never reads below this                                                       prizes2.js comboN and W.payout ask W.comboFx(P)
//   comboBank  a combo that went cold keeps this % of itself (it fell to 1)                            prizes2.js comboN asks W.comboFx(P)
//   critStay   a golden critter takes this many more seconds to cross the screen (9 without)          economy.js spawnCritter asks E.critFx(P)
//   critBig    a golden critter is drawn this % larger (easier to tap)                                 economy.js spawnCritter asks E.critFx(P)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b3) return; D._b3 = 1;
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); };
  Object.assign(D.VAL, {capAutoS:'max', keepBeat:'max', comboFloor:'max', comboBank:'max', critStay:'max', critBig:'max'});
  // AUTOMATION
  add('auto', 'auto_caps1', 'capAutoS', [[1, 'common', 'Quick Chute'], [2, 'common', 'Brisk Chute'], [3, 'uncommon', 'Racing Chute']].map(([v, r, n], i) => ['auto_tick' + (i + 1), r, n, v, 'Auto-open capsules works every ' + (5 - v) + ' seconds (it was every ' + (6 - v) + '). It still spends only the share of your tickets you chose']));
  add('auto', 'over1', 'keepBeat', [[1, 'common', 'Half-Minute Shifts'], [2, 'uncommon', 'Short Shifts'], [3, 'uncommon', 'Ten-Second Shifts']].map(([v, r, n], i) => ['auto_beat' + (i + 1), r, n, v, 'Keep Earning pays for every full ' + [30, 20, 10][i] + ' seconds you play (it was every full ' + ['minute', '30 seconds', '20 seconds'][i] + '), so a short run counts too. The rate is the same: 5% of the biggest payout a minute']));
  // COMBOS
  add('combo', 'combo_keep', 'comboFloor', [[2, 'common', 'Pilot Light'], [3, 'common', 'Low Flame'], [4, 'uncommon', 'Steady Flame'], [5, 'uncommon', 'Guarded Flame']].map(([v, r, n], i) => ['combo_floor' + (i + 1), r, n, v, 'Your combo never falls below ' + v + ' (it fell to 1). Playing the same machine twice, or letting it go cold, takes it to ' + v + ' at the lowest']));
  add('combo', 'combo_long', 'comboBank', [[25, 'uncommon', 'Raked Coals'], [50, 'uncommon', 'Covered Coals'], [75, 'rare', 'Buried Coals']].map(([v, r, n], i) => ['combo_bank' + (i + 1), r, n, v, 'A combo that goes cold keeps ' + (v == 50 ? 'HALF' : v == 25 ? 'a quarter' : 'three quarters') + ' of itself, rounded down (it fell to 1). Your next run on a different machine builds on from there']));
  // LUCK AND CRITTERS
  add('luck', 'luck_back', 'critStay', [[1, 'common', 'Slow Stroll'], [2, 'common', 'Easy Amble'], [3, 'uncommon', 'Lazy Wander'], [5, 'uncommon', 'Sunday Walk']].map(([v, r, n], i) => ['luck_stay' + (i + 1), r, n, v, 'A golden critter takes ' + (9 + v) + ' seconds to cross the screen (it was ' + (9 + [0, 1, 2, 3][i]) + '), so you have longer to catch it']));
  add('luck', 'luck_stay1', 'critBig', [[15, 'common', 'Plump Critters'], [30, 'uncommon', 'Well-Fed Critters'], [50, 'uncommon', 'Grand Critters']].map(([v, r, n], i) => ['luck_big' + (i + 1), r, n, v, 'Golden critters are ' + (v == 50 ? 'half as big again' : v + '% bigger') + ', so they are easier to tap. Their rewards do not change']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node, and the combo is read many times a second on some screens)
  const memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return {floor:1, bank:0, stay:0, big:0, s:0, beat:0}; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, floor:Math.max(1, Math.min(5, E.ptVal(P, 'comboFloor') | 0)), bank:Math.max(0, Math.min(75, E.ptVal(P, 'comboBank') | 0)), stay:Math.max(0, Math.min(5, E.ptVal(P, 'critStay') | 0)), big:Math.max(0, Math.min(50, E.ptVal(P, 'critBig') | 0)), s:Math.max(0, Math.min(3, E.ptVal(P, 'capAutoS') | 0)), beat:Math.max(0, Math.min(3, E.ptVal(P, 'keepBeat') | 0))}; memo.set(t, o); } return o; };
  W.capAutoEvery = P => { try { return 5 - fx(P).s; } catch (e) { return 5; } };
  const keepBeat = P => { try { return [60000, 30000, 20000, 10000][fx(P).beat]; } catch (e) { return 60000; } };
  W.comboFx = P => fx(P);
  E.critFx = P => fx(P);
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { I.auto_tick1 = P => 'Auto-open capsules is ' + ((P.capAuto || {}).on ? 'ON' : 'OFF (switch it on in the Prize Counter, Capsules)') + '. Every ' + W.capAutoEvery(P) + ' seconds.'; } } catch (e) {}
  window.WLTreeB3 = {keepBeat, fx};
})();
