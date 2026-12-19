// PRESTIGE-TREE-BATCH7 (37x, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Luck and Critters, Learning).
// 20 nodes, 317 new + 22 old = 339 built. Loaded right after prestige-tree-batch6.js. Every node changes a rule; none multiplies all tickets;
// nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   critNth    every 10th / 8th / 6th / 5th / 4th golden critter you catch also brings a Ticket Rain (1..5)     economy.js catchCritter asks E.critNth(P)
//   rainMax    Ticket Rains that run into each other may last this many seconds in all (90 without)             economy.js ticketRain asks E.critFx(P).rainMax
//   eduPetXp   a right answer in a Learn-mode game gives your active pet this much XP                           the shell's answer handler asks WLTreeB7.eduRight
//   eduGold    every 30th / 25th / 20th / 15th right answer in a row in a Learn-mode game calls a golden        the shell's answer handler asks WLTreeB7.eduRight
//              critter (1..4). Nothing about the question changes
//   treatAuto  pet treats you hold are fed to your active pet for you: one every 5 seconds (1), all at once (2). the shell's one-second timer asks WLTreeB7.autoTreat(P)
//              OFF until the player switches it on on the node's card (P.ptAutoTreat, in PEXTRA). Never to a fully grown pet
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b7) return; D._b7 = 1;
  const add = (b, from, key, L, extra) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, extra || {})); req = id; }); };
  Object.assign(D.VAL, {critNth:'max', rainMax:'max', eduPetXp:'max', eduGold:'max', treatAuto:'max'});
  const TH = n => n + (n == 3 ? 'rd' : 'th');
  // LUCK AND CRITTERS
  const NTH = [0, 10, 8, 6, 5, 4];
  add('luck', 'luck_back', 'critNth', [[1, 'common', 'Rain Dance'], [2, 'uncommon', 'Cloud Caller'], [3, 'uncommon', 'Storm Friend'], [4, 'rare', 'Rainmaker'], [5, 'epic', 'Monsoon Herald']].map(([v, r, n], i) => ['luck_nth' + (i + 1), r, n, v, 'Every ' + TH(NTH[v]) + ' golden critter you catch also brings a Ticket Rain, on top of its own reward' + (i ? ' (it was every ' + TH(NTH[i]) + ')' : '')]));
  const RMAX = [[120, 'common', 'Long Shower'], [150, 'uncommon', 'Steady Downpour'], [180, 'rare', 'Rainy Season'], [240, 'epic', 'Endless Drizzle']];
  add('luck', 'luck_nth1', 'rainMax', RMAX.map(([v, r, n], i) => ['luck_rmax' + (i + 1), r, n, v, 'When a new Ticket Rain starts while one is still falling, the two join. A joined rain may last up to ' + (v/60) + ' minutes' + ' from that moment (it was ' + (i ? RMAX[i - 1][0]/60 + ' minutes' : '1 minute 30 seconds') + ')']));
  // LEARNING (nothing here shows an answer or changes a question: both chains only reward answers the player gave)
  const PXP = [[2, 'common', 'Reading Buddy'], [4, 'common', 'Story Time'], [6, 'uncommon', 'Homework Helper'], [8, 'uncommon', 'Class Pet'], [12, 'rare', 'Teacher\u2019s Pet']];
  add('learn', 'learn1', 'eduPetXp', PXP.map(([v, r, n], i) => ['learn_pet' + (i + 1), r, n, v, 'Every right answer in a Learn-mode game gives your active pet ' + v + ' XP' + (i ? ' (it was ' + PXP[i - 1][0] + ')' : '') + '. A right answer on a second try gives none']));
  const GOLD = [0, 30, 25, 20, 15];
  add('learn', 'learn_hot1', 'eduGold', [[1, 'uncommon', 'Gold Star'], [2, 'rare', 'Sticker Sheet'], [3, 'epic', 'Honor Roll'], [4, 'epic', 'Top of the Class']].map(([v, r, n], i) => ['learn_gold' + (i + 1), r, n, v, 'Every ' + GOLD[v] + 'th right answer in a row in a Learn-mode game calls a golden critter' + (i ? ' (it was every ' + GOLD[i] + 'th)' : '') + '. A wrong answer starts the count again']));
  // AUTOMATION (a node with a choice: OFF until you switch it on)
  const PICK = {pick:{k:'ptAutoTreat', label:'Feed treats for me', opts:[[0, 'Off'], [1, 'On']]}};
  add('auto', 'auto1', 'treatAuto', [['auto_treat1', 'common', 'Treat Dispenser', 1, 'Pet treats you hold are fed to your ACTIVE pet for you, one every 5 seconds, for the same XP as feeding by hand. A fully grown pet is never fed. It is OFF until you switch it on here'],
    ['auto_treat2', 'uncommon', 'Open Pantry', 2, 'Treats are fed to your ACTIVE pet for you as soon as you have them, all at once (it was one every 5 seconds). Same switch']], PICK);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node; the shell's timer asks once a second)
  const NONE = {nth:0, rmax:0, pet:0, gold:0, treat:0}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { const rm = E.ptVal(P, 'rainMax') | 0; o = {nk, nth:NTH[Math.max(0, Math.min(5, E.ptVal(P, 'critNth') | 0))], rmax:rm >= 90 && rm <= 240 ? rm : 0, pet:Math.max(0, Math.min(12, E.ptVal(P, 'eduPetXp') | 0)), gold:GOLD[Math.max(0, Math.min(4, E.ptVal(P, 'eduGold') | 0))], treat:Math.max(0, Math.min(2, E.ptVal(P, 'treatAuto') | 0))}; memo.set(t, o); } return o; };
  // LUCK AND CRITTERS · Rain Dance: is the critter being caught (number P.critters + 1) one that also brings a Ticket Rain?
  E.critNth = P => { try { const N = fx(P).nth; return N > 0 && (Math.max(0, (P.critters | 0)) + 1) % N == 0; } catch (e) { return false; } };
  // LUCK AND CRITTERS · Long Shower: economy.js asks E.critFx(P).rainMax (batch 3 made critFx; this adds one number to its answer; 0 = the old 90 seconds)
  { const oc = E.critFx; E.critFx = P => { let o = null; try { o = oc ? oc(P) : null; } catch (e) { o = null; } return {...(o || {stay:0, big:0, rain:0}), rainMax:fx(P).rmax}; }; }
  // LEARNING · Reading Buddy and Gold Star. Asked by the shell for a right answer that pays the Learn bonus (a Learn-mode game, first try, not admin
  // mode); `run` is the right-in-a-row count including this answer. Returns null, or {patch (the pet's XP), up (a new pet level), crit (call a critter)}.
  const eduRight = (P, run) => { try { const f = fx(P), H = window.WLH; let patch = null, up = 0; if (f.pet > 0 && H && H.addXp) { const r = H.addXp(P, f.pet); if (r && r.patch && r.patch.pets) { patch = {pets:r.patch.pets}; up = r.up | 0; } }
      const crit = f.gold > 0 && run > 0 && run % f.gold == 0; return patch || crit ? {patch, up, crit} : null; } catch (e) { return null; } };
  // AUTOMATION · Treat Dispenser: the profile patch that feeds treats to the active pet, or null. The XP is the pet page's own (WLH.treatXp at the
  // pet's level, through WLH.addXp). Never a pet at its top level (the treats would be wasted), never without a treat or an active pet.
  let lastFed = 0; const autoTreat = (P, nowT) => { try { const lv = fx(P).treat, H = window.WLH; if (!lv || !P || +P.ptAutoTreat !== 1 || !H || !H.norm || !H.addXp || !H.treatXp) return null; const n = H.norm(P), id = n.active, d = id && n.own[id]; if (!d || !(n.treats > 0)) return null;
      const L = H.lv(d.xp); if (L >= H.lv(1e15)) return null; const now = nowT || Date.now(); if (lv < 2 && now - lastFed < 5000) return null; const k = lv >= 2 ? n.treats : 1, r = H.addXp(P, H.treatXp(L) * k, id); if (!r || !r.patch || !r.patch.pets) return null; lastFed = now;
      return {pets:{...r.patch.pets, treats:n.treats - k}}; } catch (e) { return null; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { I.luck_nth1 = P => { const N = fx(P).nth, c = Math.max(0, P.critters | 0); return N ? 'Golden critters caught: ' + c.toLocaleString('en-US') + '. Catch number ' + ((Math.floor(c/N) + 1)*N).toLocaleString('en-US') + ' brings the next Ticket Rain from this node.' : ''; };
      I.learn_gold1 = () => 'The count is your right-in-a-row answer streak. The critter comes to you: tap it before it leaves.'; I.auto_treat1 = P => 'Feeding treats for you is ' + (+P.ptAutoTreat === 1 ? 'ON' : 'OFF') + '.' + (window.WLH ? ' Treats you hold: ' + window.WLH.norm(P).treats + '.' : ''); } } catch (e) {}
  window.WLTreeB7 = {fx, eduRight, autoTreat, NTH, GOLD};
})();
