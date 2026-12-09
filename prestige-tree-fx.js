// PRESTIGE-TREE-FX (27r): where the NEW Prestige Tree nodes do their work. One short hook per effect, each read with WLE.ptVal / WLE.ptHas.
// The old 22 nodes are not here (E.pt in economy.js still serves them).
// ROOTS: wraps WLP.doRebirth and only ADDS to the patch it returns (never lowers a level, never touches tickets, stars or the count):
//   toolLv  = every Workshop upgrade (not the one-time ones) starts at this level   (same rule as the Rebirth Road's Quick Start)
//   keepExp = this % of each Arcade Expansion level is kept                          (the bigger of this and the Rebirth Road's keep)
// AUTOMATION: holdRb(P), asked by the shell before an automatic Rebirth (1 line in checkRebirth). P.rbTarget is a new profile field (in PEXTRA).
(function () { const W = window.WLP, E = window.WLE, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !E.ptVal || !W.doRebirth || W.doRebirth._pt) return;
  const roots = (P, patch) => { const tl = E.ptVal(P, 'toolLv'), kp = E.ptVal(P, 'keepExp');
    if (tl > 0 && A.upgList) { const U = A.upgList(), upg = {...(patch.upg || {})}; Object.keys(U).forEach(gm => { const cur = {...(upg[gm] || {})}; let ch = false; U[gm].forEach(u => { if (u.one) return; if ((cur[u.k] | 0) < tl) { cur[u.k] = tl; ch = true; } }); if (ch) upg[gm] = cur; }); patch.upg = upg; }
    if (kp > 0) { const exp = {...(patch.exp || {})}; Object.keys(P.exp || {}).forEach(k => { const kept = Math.floor(((P.exp || {})[k] | 0)*kp/100); if ((exp[k] | 0) < kept) exp[k] = kept; }); patch.exp = exp; }
    return patch; };
  const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = roots(P, r.patch); } catch (e) {} return r; }; W.doRebirth._pt = 1;
  // AUTOMATION · Rebirth Planner (auto_plan): the shell's checkRebirth asks holdRb before an AUTO Rebirth (never before "Rebirth now").
  // true = keep waiting: the player owns the node and Overflow, chose a target above 1 (P.rbTarget), and their tickets do not yet pay for that many in a row.
  const holdRb = P => { try { const n = Math.max(1, Math.min(100, (P.rbTarget | 0) || 1)); if (n <= 1 || !E.ptVal(P, 'rbPlan') || !E.ptHas(P, 'over1') || !W.overflowN) return false; return W.overflowN(P, n) < n; } catch (e) { return false; } };
  window.WLTreeFx = {roots, holdRb};
})();
