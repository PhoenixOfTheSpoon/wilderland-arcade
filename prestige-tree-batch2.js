// PRESTIGE-TREE-BATCH2 (37r, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Automation).
// 20 nodes, 217 new + 22 old = 239 built. Loaded right after prestige-tree-batch1.js. Every node changes a rule; none multiplies all tickets;
// nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   capAutoMax  Auto-open capsules opens up to this many at a time (200 without a node)              prizes2.js W.autoCapTick asks W.capAutoMax(P)
//   bgMineH     Auto Cash Out away from the Deep Mines counts this many more hours                   games-idle.js A.minesBg asks A.minesBgFx(P)
//   bgMineAdd   ... and digs this many points of full speed faster (never above full speed)          games-idle.js A.minesBg asks A.minesBgFx(P)
//   keepCabs    Keep Earning pays for this many of the cabinets you played before (1 without)        the shell's keepEarnTick asks WLTreeB2.keepMore
//   keepMult    this % of every Multiplier level is kept through a Rebirth (rounded down)            here (wraps WLP.doRebirth, only ADDS to the patch)
//   keepExpUp   this many special upgrades of every Arcade Expansion are kept through a Rebirth      here (same wrap)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b2) return; D._b2 = 1;
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {capAutoMax:'max', bgMineH:'max', bgMineAdd:'max', keepCabs:'max', keepMult:'max', keepExpUp:'max'});
  // AUTOMATION
  add('auto', 'auto1', 'capAutoMax', [[250, 'common', 'Wider Chute'], [300, 'common', 'Double Chute'], [400, 'uncommon', 'Capsule Conveyor'], [500, 'uncommon', 'Capsule Line']].map(([v, r, n], i, L) => ['auto_caps' + (i + 1), r, n, v, 'Auto-open capsules can open up to ' + v + ' capsules at a time (it was ' + (i ? L[i - 1][0] : 200) + '). It still spends only the share of your tickets you chose']));
  add('auto', 'auto1', 'bgMineH', [[1, 'common', 'Lantern Oil'], [2, 'common', 'Spare Lanterns'], [4, 'uncommon', 'Lamp Room']].map(([v, r, n], i) => ['auto_bgh' + (i + 1), r, n, v, 'While you are away from the Deep Mines, Auto Cash Out counts up to ' + v + ' more hour' + (v == 1 ? '' : 's') + ' of digging']));
  add('auto', 'auto_bgh1', 'bgMineAdd', [[10, 'uncommon', 'Steady Picks'], [20, 'uncommon', 'Trusted Crew'], [25, 'rare', 'Self-Run Mine']].map(([v, r, n], i) => ['auto_bgs' + (i + 1), r, n, v, 'While you are away from the Deep Mines, Auto Cash Out digs at ' + (50 + v) + '% of full speed (it was ' + (i ? [60, 70][i - 1] : 50) + '%). With Night Owls: ' + (75 + v) + '%']));
  add('auto', 'over1', 'keepCabs', [[2, 'rare', 'Two Cabinets Humming'], [3, 'epic', 'Three Cabinets Humming']].map(([v, r, n], i) => ['auto_keep' + (i + 1), r, n, v, 'Keep Earning: while you play a cabinet, the last ' + v + ' cabinets you played before it keep earning (it was ' + (v - 1) + '). Each pays 5% of its biggest payout for every full minute, as before']));
  // REBIRTH AND STARS
  add('stars', 'all2', 'keepMult', [[5, 'common', 'Marked Dials'], [10, 'common', 'Set Dials'], [15, 'common', 'Locked Dials'], [20, 'uncommon', 'Dial Memory'], [25, 'uncommon', 'Master Dials']].map(([v, r, n], i) => ['stars_mult' + (i + 1), r, n, v, NR + 'keep ' + v + '% of every Multiplier level through a Rebirth (the Prize Counter multipliers and every machine multiplier)']));
  add('stars', 'stars_mult1', 'keepExpUp', [[1, 'uncommon', 'Grand Opening'], [2, 'rare', 'Standing Attractions'], [3, 'epic', 'Landmarks']].map(([v, r, n], i) => ['stars_expup' + (i + 1), r, n, v, NR + 'the first ' + (v == 1 ? 'special upgrade' : v + ' special upgrades') + ' you own on every Arcade Expansion ' + (v == 1 ? 'is' : 'are') + ' kept through a Rebirth']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // AUTOMATION hooks (each is asked by the code that decides the rule; without a node they give the old numbers)
  W.capAutoMax = P => { try { return Math.max(200, Math.min(500, E.ptVal(P, 'capAutoMax') | 0)); } catch (e) { return 200; } };
  A.minesBgFx = P => { try { return {h:Math.max(0, Math.min(4, E.ptVal(P, 'bgMineH') | 0)), add:Math.max(0, Math.min(25, E.ptVal(P, 'bgMineAdd') | 0))}; } catch (e) { return {h:0, add:0}; } };
  // Keep Earning: list = the cabinets played before this one, newest first (the shell keeps up to 4). The newest (prev) is paid by the shell as before;
  // this names the extra ones: not the cabinet being played, not the Mines, each cabinet once. sum = their biggest payouts added up.
  const keepMore = (P, list, g, prev) => { try { const n = (E.ptVal(P, 'keepCabs') | 0) - 1, ids = []; if (n < 1 || !Array.isArray(list)) return {n:0, sum:0, ids};
      list.forEach(x => { if (ids.length < n && x && x != g && x != prev && x != 'idle' && !ids.includes(x) && ((P.bestPay || {})[x] > 0)) ids.push(x); });
      return {n:ids.length, sum:ids.reduce((s, x) => s + (+(P.bestPay || {})[x] || 0), 0), ids}; } catch (e) { return {n:0, sum:0, ids:[]}; } };
  // the Rebirth patch: only ADDS (a kept level is never lower than what the patch already holds)
  const reb = (P, patch) => { const pm = E.ptVal(P, 'keepMult'), pu = E.ptVal(P, 'keepExpUp') | 0, om = P.mult, ou = P.expUp;
    if (pm > 0 && om && typeof om == 'object') { const mult = {...(patch.mult || {})}; let ch = false;
      Object.keys(om).forEach(k => { const v = om[k]; if (k == 'game' || typeof v != 'number' || !isFinite(v)) return; const kept = Math.floor(v*pm/100); if (kept > (+mult[k] || 0)) { mult[k] = kept; ch = true; } });
      if (om.game && typeof om.game == 'object') { const gm = {...(mult.game || {})}; let c2 = false; Object.keys(om.game).forEach(g => { const v = om.game[g]; if (typeof v != 'number' || !isFinite(v)) return; const kept = Math.floor(v*pm/100); if (kept > (+gm[g] || 0)) { gm[g] = kept; c2 = true; } }); if (c2) { mult.game = gm; ch = true; } }
      if (ch) patch = {...patch, mult}; }
    if (pu > 0 && ou && typeof ou == 'object') { const up = {...(patch.expUp || {})}; let ch = false; Object.keys(ou).forEach(k => { if (!(E.EXP || []).some(x => x.k == k)) return; const kept = Math.min(ou[k] | 0, pu); if (kept > (up[k] | 0)) { up[k] = kept; ch = true; } }); if (ch) patch = {...patch, expUp:up}; }
    return patch; };
  if (W.doRebirth && !W.doRebirth._b2) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b2 = 1; W.doRebirth._b1 = o._b1; W.doRebirth._pt = o._pt; W.doRebirth._pts = o._pts; }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { I.auto_caps1 = P => 'Auto-open capsules is ' + ((P.capAuto || {}).on ? 'ON' : 'OFF (switch it on in the Prize Counter, Capsules)') + '. Up to ' + W.capAutoMax(P) + ' at a time.';
      I.auto_bgh1 = P => (P.autoCash || {}).idle ? 'Auto Cash Out is ON.' : 'Auto Cash Out is OFF: switch it on in Settings, Auto-buy.'; } } catch (e) {}
  window.WLTreeB2 = {keepMore, reb};
})();
