// PRESTIGE-TREE-FX (27r): where the NEW Prestige Tree nodes do their work. One short hook per effect, each read with WLE.ptVal / WLE.ptHas.
// The old 22 nodes are not here (E.pt in economy.js still serves them).
// ROOTS: wraps WLP.doRebirth and only ADDS to the patch it returns (never lowers a level, never touches tickets, stars or the count):
//   toolLv  = every Workshop upgrade (not the one-time ones) starts at this level   (same rule as the Rebirth Road's Quick Start)
//   keepExp = this % of each Arcade Expansion level is kept                          (the bigger of this and the Rebirth Road's keep)
// AUTOMATION: holdRb(P), asked by the shell before an automatic Rebirth (1 line in checkRebirth). P.rbTarget is a new profile field (in PEXTRA).
(function () { const W = window.WLP, E = window.WLE, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !E.ptVal || !W.doRebirth || W.doRebirth._pt) return;
  const roots = (P, patch) => { const tl = E.ptVal(P, 'toolLv'), kp = E.ptVal(P, 'keepExp');
    if (tl > 0 && A.upgList) { const U = A.upgList(), upg = {...(patch.upg || {})}; Object.keys(U).forEach(gm => { const cur = {...(upg[gm] || {})}; let ch = false; U[gm].forEach(u => { if (u.one) return; if ((cur[u.k] | 0) < tl) { cur[u.k] = tl; ch = true; } }); if (ch) upg[gm] = cur; }); patch.upg = upg; }
    const one = E.ptVal(P, 'toolOne');   /* 28h Keepsake / Heirlooms: one-time Workshop upgrades you own are carried over (1 = favorite machine only, 2 = every machine) */
    if (one > 0 && A.upgList) { const U = A.upgList(), upg = {...(patch.upg || {})}; Object.keys(U).forEach(gm => { if (one < 2 && gm !== P.ptFav) return; const had = (P.upg || {})[gm] || {}, cur = {...(upg[gm] || {})}; let ch = false; U[gm].forEach(u => { if (u.one && had[u.k] && !cur[u.k]) { cur[u.k] = had[u.k]; ch = true; } }); if (ch) upg[gm] = cur; }); patch.upg = upg; }
    if (kp > 0) { const exp = {...(patch.exp || {})}; Object.keys(P.exp || {}).forEach(k => { const kept = Math.floor(((P.exp || {})[k] | 0)*kp/100); if ((exp[k] | 0) < kept) exp[k] = kept; }); patch.exp = exp; }
    if (E.ptVal(P, 'comboKeep') && P.combo && P.combo.n > 1) patch.combo = {...P.combo};   /* COMBOS · Warm Embers: the combo is carried through the Rebirth as it was (its clock too) */
    return patch; };
  const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = roots(P, r.patch); } catch (e) {} return r; }; W.doRebirth._pt = 1;
  // AUTOMATION · Rebirth Planner (auto_plan): the shell's checkRebirth asks holdRb before an AUTO Rebirth (never before "Rebirth now").
  // true = keep waiting: the player owns the node and Overflow, chose a target above 1 (P.rbTarget), and their tickets do not yet pay for that many in a row.
  const holdRb = P => { try { const n = Math.max(1, Math.min(Math.max(100, E.ptVal(P, 'rbMax')), (P.rbTarget | 0) || 1));   /* 28h Long Plan / Grand Plan: up to 250 / 500 */ if (n <= 1 || !E.ptVal(P, 'rbPlan') || !E.ptHas(P, 'over1') || !W.overflowN) return false; return W.overflowN(P, n) < n; } catch (e) { return false; } };
  // COMBOS · Long Fuse: the warm time is multiplied (x1 without the node). Encore: a run on the SAME machine keeps the combo where it was.
  // Encore works by handing the old payout a copy of the profile whose combo looks like "another machine, one step lower": the old code then
  // lands on the same number, so the multiplier, the lines and the saved combo all come from the old code. Used only when that is exact.
  if (E.comboWarmMs && !E.comboWarmMs._pt) { const ow = E.comboWarmMs; E.comboWarmMs = P => { let ms = Math.max(ow(P) * E.ptVal(P, 'comboWarm'), E.ptVal(P, 'comboWarmMin') * 60000);   /* 28h: the warm chain names its minutes; the longest you own counts */
      const fh = E.ptVal(P, 'comboFavH'); if (fh > 0 && P.ptFav && P.combo && P.combo.g === P.ptFav) ms = Math.max(ms, fh * 3600000);   /* Home Fire chain: only while the last run was on the favorite machine */ return ms; }; E.comboWarmMs._pt = 1; }
  if (W.payout && !W.payout._pt) { const op = W.payout; W.payout = function (P, g, tix) { try { const c = P.combo || {}, step = E.comboStep ? E.comboStep(P) : 1, live = c.t && Date.now() - c.t <= E.comboWarmMs(P);
        if (E.ptVal(P, 'comboHold') && c.g === g && live && (c.n | 0) - step >= 1) return op.call(this, {...P, combo:{...c, g:'~encore', n:(c.n | 0) - step}}, g, tix); } catch (e) {} return op.apply(this, arguments); }; W.payout._pt = 1; }
  // PRIZES: both wrap WLP.rollCap(capsule, P) and only ever call the OLD roll again, so the old limits hold (Common to Mythic, no season / golden prizes).
  //   Kind Machine: capsule number 25, 50, 75... (P.capsules counts the ones before this one) rolls again until it is Epic (r >= 3) or better.
  //   Fresh Eyes: a prize you already own gets one more roll; the second is kept if it is new to you and at least as rare.
  const pityN = P => Math.max(5, 25 - E.ptVal(P, 'capPityCut')), pityLeft = P => pityN(P) - ((P.capsules | 0) % pityN(P));   /* 28h: the Kind Machine chain brings it down from every 25th to every 10th */
  if (W.rollCap && !W.rollCap._pt) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try {
        if (E.ptVal(P, 'capPity') && ((P.capsules | 0) + 1) % pityN(P) == 0) { const need = Math.max(3, E.ptVal(P, 'capPityR') | 0);   /* 28v Crown · Open Hand: the sure capsule is Legendary or better (still only the old roll, so never Cosmic or Wilderland) */ for (let k = 0; k < 600 && it.r < need; k++) { const x = oc.call(this, c, P); if (x.r > it.r) it = x; }
          /* 30k BUG FIX: a Basic Capsule is Legendary only 1% of the time, so 600 tries still missed about 1 sure capsule in 400 (dev-tests/prestige-crown.js caught it). Keep rolling on the Mega Capsule's odds (Legendary or better 65%, never above Mythic) */ const mega = it.r < need && (W.CAPS || []).find(q => q.id == 'cosmic'); if (mega) for (let k = 0; k < 400 && it.r < need; k++) { const x = oc.call(this, mega, P); if (x.r > it.r) it = x; } }
        if (E.ptVal(P, 'capFresh') && (P.prizes || {})[it.id]) { const tries = Math.max(1, E.ptVal(P, 'capFreshN'));   /* 28h: 1 extra roll, up to 4 with the chain; the first good one is kept */ for (let k = 0; k < tries; k++) { const x = oc.call(this, c, P); if (!(P.prizes || {})[x.id] && x.r >= it.r) { it = x; break; } } } } catch (e) {} return it; }; W.rollCap._pt = 1; }
  // LUCK AND CRITTERS: economy.js keeps the critter private, so these two watch the page. A critter is a .wle-critter element on <body>; it is
  // removed when caught (after a click) or when it runs off. WLE.spawnCritter() sends a new one (only when none is on screen).
  //   Come Back: a critter that left without a click returns once after CRIT.wait ms. Two by Two: a caught critter sends one more after CRIT.pair ms.
  //   A critter sent by either rule is marked (el._ptBonus) and never triggers a rule itself, so there is no chain.
  const CRIT = {wait:20000, pair:700}; let bonusNext = false, mark = null; const liveP = () => { try { return (A._rbP && A._rbP()) || {}; } catch (e) { return {}; } };
  const send = (kind, k) => { try { mark = {kind, k}; if (document.querySelector('.wle-critter') || document.hidden || A.isAdmin) return;   /* like the arcade's own critters: never in admin mode or on a hidden tab */ bonusNext = true; E.spawnCritter && E.spawnCritter(); setTimeout(() => { bonusNext = false; }, 300); } catch (e) { bonusNext = false; } };
  if (typeof MutationObserver != 'undefined' && !window._wlPtCrit) { window._wlPtCrit = 1;
    document.addEventListener('click', e => { const c = e.target && e.target.closest ? e.target.closest('.wle-critter') : null; if (c) c._ptCaught = true; }, true);
    const start = () => new MutationObserver(L => L.forEach(m => { m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('wle-critter') && bonusNext) { n._ptBonus = mark || true; bonusNext = false; } });
      m.removedNodes.forEach(n => { if (!n.classList || !n.classList.contains('wle-critter')) return; const P = liveP(), wait = CRIT.wait * (20 - Math.min(15, E.ptVal(P, 'critFast'))) / 20;   /* 28h: 20 seconds, down to 5 with the chain */
        if (n._ptBonus) { const b = n._ptBonus;   /* 28h: a critter sent by a rule only goes on inside its OWN chain: a missed returner returns again (Third Chance), a caught extra brings the next (Three by Three). Never both. */
          if (b.kind == 'back' && !n._ptCaught && E.ptVal(P, 'critBack') && b.k < E.ptVal(P, 'critBackN')) setTimeout(() => send('back', b.k + 1), wait); else if (b.kind == 'pair' && n._ptCaught && E.ptVal(P, 'critPair') && b.k < E.ptVal(P, 'critPairN')) setTimeout(() => send('pair', b.k + 1), CRIT.pair); return; }
        if (n._ptCaught) { if (E.ptVal(P, 'critPair')) setTimeout(() => send('pair', 1), CRIT.pair); } else if (E.ptVal(P, 'critBack')) setTimeout(() => send('back', 1), wait); }); })).observe(document.body, {childList:true});
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start); }
  // LUCK · Streak Shield: WLP.login(P) starts the streak again unless the last visit was yesterday. With the node, a last visit the day BEFORE
  // yesterday (exactly one missed day) carries the streak on. Same date text as prizes2.js (year-month-day, no leading zeros).
  const dayAgo = n => { const d = new Date(Date.now() - n*864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  if (W.login && !W.login._pt) { const ol = W.login; W.login = function (P) { const r = ol.apply(this, arguments); try { const L = P.login || {};
        const cover = E.ptVal(P, 'streakShield') ? Math.max(1, E.ptVal(P, 'streakDays')) : 0; let hit = false; for (let k = 1; k <= cover && !hit; k++) hit = L.last === dayAgo(k + 1);   /* 28h: 1 missed day, up to 7 with the chain */
        if (r && r.login && r.login.streak === 1 && (L.streak | 0) > 1 && hit) { const s = (L.streak | 0) + 1; r.login = {...r.login, streak:s, best:Math.max(L.best || 0, s)}; } } catch (e) {} return r; }; W.login._pt = 1; }
  // MACHINES: Machine Mastery and Second Favorite multiply into WLE.ptGame(P, g) (1 when you own neither, so nothing changes for others).
  const STEPS = [5, 15, 40, 100, 250, 600, 1500, 4000, 10000, 25000];   /* 28h: levels 6 to 10 open one by one with the mastery chain; favorite-machine runs can count double or triple */
  const mastLv = (P, g) => { const n = (((P.played || {})[g]) | 0) * (g === P.ptFav ? Math.max(1, E.ptVal(P, 'mastFavX')) : 1), top = 5 + Math.min(5, E.ptVal(P, 'mastCap')); let L = 0; while (L < top && n >= STEPS[L]) L++; return L; };
  const dayNo = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 864e5); }, daily = P => { const L = Object.keys(P.played || {}).filter(g => g !== '2048' && (P.played[g] | 0) > 0).sort(); return L.length ? L[dayNo() % L.length] : null; };
  const mast = (P, g) => g && E.ptVal(P, 'mastery') ? 1 + .1*mastLv(P, g) : 1, isF2 = (P, g) => !!(g && E.ptVal(P, 'fav2') && g === P.ptFav2 && g !== P.ptFav), isF3 = (P, g) => !!(g && E.ptVal(P, 'fav3') && g === P.ptFav3 && g !== P.ptFav && !isF2(P, g)), isFD = (P, g) => !!(g && E.ptVal(P, 'favDaily') && g === daily(P) && g !== P.ptFav && !isF2(P, g) && !isF3(P, g));
  const fav2 = (P, g) => (isF2(P, g) || isF3(P, g) || isFD(P, g)) ? E.pt(P).fav : 1;   /* 28h: a machine gets the favorite bonus ONCE, whichever of the rules names it */
  if (E.ptGame && !E.ptGame._pt) { const og = E.ptGame; E.ptGame = (P, g) => og(P, g) * mast(P, g) * fav2(P, g); E.ptGame._pt = 1; }
  // rows for the Multipliers page, and a few lines for a node's card
  E.ptGameRows = (P, g) => { const r = [], m = mast(P, g), f2 = fav2(P, g); if (m > 1) r.push(['Prestige Tree · mastery Lv ' + mastLv(P, g), m]); if (f2 > 1) r.push(['Prestige Tree · ' + (isF2(P, g) ? 'second favorite' : isF3(P, g) ? 'third favorite' : 'machine of the day'), f2]); return r; };
  const info = {mach_daily:(P, games) => { const d = daily(P), t = ((games || []).find(x => x.id == d) || {}).title || d; return d ? 'Today: ' + t + '.' : 'Play any machine first.'; }, prize_pity:P => 'You have opened ' + ((P.capsules | 0)).toLocaleString('en-US') + ' capsules. The next Epic or better for sure: ' + (pityLeft(P) == 1 ? 'your next capsule.' : 'in ' + pityLeft(P) + ' capsules.'), mach_mast:(P, games) => { const L = (games || []).map(x => [x.title, mastLv(P, x.id), ((P.played || {})[x.id]) | 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, 5); return L.length ? 'Your best: ' + L.map(x => x[0] + ' Lv ' + x[1]).join(' · ') : 'No machine has 5 finished runs yet.'; }};
  window.WLTreeFx = {roots, holdRb, mastLv, info, CRIT, pityN, daily};
})();
