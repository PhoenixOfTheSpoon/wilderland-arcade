// PRESTIGE-TREE-BATCH9 (37z, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Automation,
// Rebirth and Stars, Roots, Machines). 20 nodes, 357 new + 22 old = 379 built. Loaded right after prestige-tree-batch8.js. Every node changes a
// rule; none multiplies all tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   cardNeed   the daily Stamp Card is full at 6 / 5 / 4 / 3 stamps instead of 7 (1..4)                    goals.js (ptx asks WLTreeB9.goalFx)
//   stampTwo   a day with all three dailies done gives a second stamp (1)                                  goals.js onFinish
//   goldTwo    a gold stamp for two dailies in a day instead of all three (1)                              goals.js onFinish
//   lqBack     a Last Quarter that does not beat your best is handed back, this many times a day           goals.js onFinish (counted in P.goals.lqBack = {d, n})
//   lqTie      with your Last Quarter on, MATCHING your best counts as a new best (1)                      goals.js onFinish
//   lqAuto     your Last Quarter is put on for you: favorite machine (1), also the other favorites and     goals.js onFinish; OFF until the player
//              the Machine of the Day (2), every cabinet (3)                                               switches it on (P.ptAutoLq, in PEXTRA)
//   startCrew  the Deep Mines starts a Rebirth with at least this many miners (2..8)                       here (wraps WLP.doRebirth, only ADDS)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b9) return; D._b9 = 1;
  const add = (b, from, key, L, extra) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); }, NR = 'From your next Rebirth: ';
  Object.assign(D.VAL, {cardNeed:'max', stampTwo:'max', goldTwo:'max', lqBack:'max', lqTie:'max', lqAuto:'max', startCrew:'max'});
  // REBIRTH AND STARS · the daily Stamp Card (it pays a slice of your next Rebirth)
  const CARD = [7, 6, 5, 4, 3];
  add('stars', 'all1', 'cardNeed', [[1, 'common', 'Punch Card'], [2, 'common', 'Short Card'], [3, 'uncommon', 'Pocket Card'], [4, 'rare', 'Calling Card']].map(([v, r, n], i) => ['stars_card' + (i + 1), r, n, v,
    'Your daily Stamp Card is full at ' + CARD[v] + ' stamps (it was ' + CARD[i] + '). A full card pays its bonus and a new card starts. Stamps you already have stay']));
  add('stars', 'stars_card1', 'goldTwo', [['stars_gold1', 'common', 'Gilt Edge', 1, 'A day with TWO dailies done earns the gold stamp (it was all three). Gold stamps make a full Stamp Card pay more']]);
  add('stars', 'stars_card1', 'stampTwo', [['stars_stamp1', 'uncommon', 'Double Stamp', 1, 'A day with all three dailies done earns a second stamp on your Stamp Card, once a day']]);
  // MACHINES · the Last Quarter (once per cabinet per day; beat your best on that run and it pays three times)
  const BACK = [[1, 'common', 'Quarter on a String'], [2, 'common', 'Lucky Quarter'], [3, 'uncommon', 'Returning Quarter'], [5, 'rare', 'Boomerang Quarter'], [10, 'epic', 'Bottomless Pocket']];
  add('mach', 'fav1', 'lqBack', BACK.map(([v, r, n], i) => ['mach_lq' + (i + 1), r, n, v,
    'A Last Quarter run that does not beat your best gives the quarter back: it stays on that cabinet for your next run. ' + (v == 1 ? 'Once a day' : v + ' times a day') + (i ? ' (it was ' + (BACK[i - 1][0] == 1 ? 'once' : BACK[i - 1][0] + ' times') + ')' : '') + '. You find the Last Quarter by tapping the TODAY box']));
  add('mach', 'mach_lq1', 'lqTie', [['mach_lqtie', 'uncommon', 'Photo Finish', 1, 'With your Last Quarter on a run, MATCHING your best score counts like beating it. The quarter is spent as always']]);
  // AUTOMATION (a node with a choice: OFF until you switch it on)
  const PICK = {pick:{k:'ptAutoLq', label:'Put my Last Quarter on for me', opts:[[0, 'Off'], [1, 'On']]}};
  add('auto', 'auto1', 'lqAuto', [['auto_lq1', 'common', 'Ready Quarter', 1, 'Your Last Quarter is put on your FAVORITE machine for you: your first finished run there each day counts, with no need to arm it. It is OFF until you switch it on here'],
    ['auto_lq2', 'uncommon', 'Roll of Quarters', 2, 'Your Last Quarter is also put on for you on your second and third favorite machines and on the Machine of the Day (each needs its own node on the Machines bough). Same switch'],
    ['auto_lq3', 'rare', 'Coin Slot Minder', 3, 'Your Last Quarter is put on for you on EVERY cabinet you have a best score on: the first finished run of the day on each one counts. Same switch']], PICK);
  // ROOTS · a crew waiting in the Deep Mines
  const CREW = [[2, 'common', 'Helping Hand'], [3, 'common', 'Work Party'], [4, 'uncommon', 'Dig Team'], [6, 'uncommon', 'Night Shift'], [8, 'rare', 'Full Roster']];
  add('roots', 'head1', 'startCrew', CREW.map(([v, r, n], i) => ['root_crew' + (i + 1), r, n, v,
    NR + 'the Deep Mines starts with at least ' + v + ' miners (it was ' + (i ? CREW[i - 1][0] : 1) + '). Empty places are filled with Pebble Pickers, and your next hire costs no more than before']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node; the lobby's TODAY box asks on every draw)
  const NONE = {card:7, two:false, gold2:false, back:0, tie:false, auto:0, crew:0, f2:false, f3:false, fd:false}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, card:CARD[Math.max(0, Math.min(4, E.ptVal(P, 'cardNeed') | 0))], two:(E.ptVal(P, 'stampTwo') | 0) > 0, gold2:(E.ptVal(P, 'goldTwo') | 0) > 0, back:Math.max(0, Math.min(10, E.ptVal(P, 'lqBack') | 0)), tie:(E.ptVal(P, 'lqTie') | 0) > 0,
        auto:Math.max(0, Math.min(3, E.ptVal(P, 'lqAuto') | 0)), crew:Math.max(0, Math.min(8, E.ptVal(P, 'startCrew') | 0)), f2:!!E.ptVal(P, 'fav2'), f3:!!E.ptVal(P, 'fav3'), fd:!!E.ptVal(P, 'favDaily')}; memo.set(t, o); } return o; };
  // AUTOMATION · Ready Quarter: which cabinets get the quarter by themselves. Only with the switch on (P.ptAutoLq === 1).
  const autoOn = (P, id) => { try { const f = fx(P); if (!f.auto || !P || +P.ptAutoLq !== 1 || !id || typeof id != 'string') return false; if (f.auto >= 3) return true; if (id === P.ptFav) return true;
      if (f.auto >= 2) { if (f.f2 && id === P.ptFav2) return true; if (f.f3 && id === P.ptFav3) return true; const F = window.WLTreeFx; if (f.fd && F && F.daily && id === F.daily(P)) return true; } return false; } catch (e) { return false; } };
  // what goals.js asks (it checks every answer again and falls back to the old rule)
  const goalFx = P => { const f = fx(P); return {card:f.card, two:f.two, gold2:f.gold2, back:f.back, tie:f.tie, auto:f.auto && P && +P.ptAutoLq === 1 ? id => autoOn(P, id) : null}; };
  // ROOTS · Helping Hand: only ADDS. Miners the patch already holds (the one Pebble Picker, or the Loyal Crew of the Rebirth and Stars bough) count;
  // empty places are filled with Lv 1 miners until there are that many. `hires` is not touched, so the next hire costs what it did.
  const crew = (P, patch) => { const n = fx(P).crew, idle = patch && patch.idle; if (!n || !idle || typeof idle != 'object' || !Array.isArray(idle.grid)) return patch; const grid = idle.grid.slice(); let have = grid.filter(v => (v | 0) > 0).length, ch = false;
    for (let i = 0; i < grid.length && have < n; i++) if (!((grid[i] | 0) > 0)) { grid[i] = 1; have++; ch = true; } return ch ? {...patch, idle:{...idle, grid}} : patch; };
  if (W.doRebirth && !W.doRebirth._b9) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = crew(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b9 = 1; ['_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.stars_card1 = P => { const st = ((P && P.goals) || {}).st || {}; return 'Your card now: ' + (st.n | 0) + ' of ' + fx(P).card + ' stamps' + ((st.gold | 0) ? ', ' + (st.gold | 0) + ' gold' : '') + '. Cards filled so far: ' + (st.cards | 0) + '.'; };
      I.auto_lq1 = (P, games) => { if (+P.ptAutoLq !== 1) return 'It is off.'; if (fx(P).auto >= 3) return 'On for every cabinet you have a best score on.'; const L = (games || []).filter(g => autoOn(P, g.id)).map(g => g.title); return L.length ? 'On for: ' + L.join(', ') + '.' : 'Choose a favorite machine first (Favorite Machine, on the Machines bough).'; }; } } catch (e) {}
  window.WLTreeB9 = {fx, goalFx, autoOn, crew, CARD};
})();
