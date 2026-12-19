// PRESTIGE-TREE-BATCH14 (38e, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Learning, then Roots
// and Automation). 20 nodes, 457 new + 22 old = 479 built. Loaded right after prestige-tree-batch13.js. Every node changes a rule or is the next link of
// a rule that exists; none multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   eduWarm     in a Learn-mode game every 8th / 5th / 3rd / every right answer in a row starts a WARM combo's     the shell's answer handler asks
//               clock over (1..4); every 10th / 5th in a row also adds 1 to it, never past its top (5, 6)         WLTreeB14.eduRight
//   eduPrac     a missed question cleared from the practice deck gives the active pet the XP of 1 / 2 / 4 / 8      prestige-tree-learn.js review() asks
//               play-taps (the pet page's own play: a quarter of a treat)                                          WLTreeB14.pracDone
//   keepFavUpg  this % of the FAVORITE machine's Workshop upgrade levels is kept through a Rebirth (10..50)        here (wraps WLP.doRebirth, only ADDS)
//   bgMineH     (batch 2's key) Auto Cash Out away from the Deep Mines counts 6 / 8 more hours                     A.minesBgFx (games-idle.js A.minesBg asks it)
//   bgMineAdd   (batch 2's key) ... and digs at full speed                                                         A.minesBgFx
//   bgMineChal  the tickets of an Auto Cash Out away from the Deep Mines count toward "Earn tickets" challenges    games-idle.js A.minesBg asks A.minesBgPaid
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b14) return; D._b14 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); };
  Object.assign(D.VAL, {eduWarm:'max', eduPrac:'max', keepFavUpg:'max', bgMineChal:'max'});
  const NR = 'From your next Rebirth: ';
  // LEARNING · right answers keep the combo warm. Nothing here shows an answer or changes a question: it only counts answers the player gave.
  const EVERY = [0, 8, 5, 3, 1, 1, 1], PLUS = [0, 0, 0, 0, 0, 10, 5], ORD = {8:'every 8th', 5:'every 5th', 3:'every 3rd', 1:'every', 10:'every 10th'};
  const STUDY = [[1, 'common', 'Warm-Up Questions'], [2, 'common', 'Quick Quiz'], [3, 'uncommon', 'Pop Quiz'], [4, 'uncommon', 'Study Session'], [5, 'rare', 'Brain Spark'], [6, 'epic', 'Bright Idea']];
  add('learn', 'learn1', 'eduWarm', STUDY.map(([v, r, n], i) => ['learn_study' + v, r, n, v, v < 5
    ? 'In a Learn-mode game, ' + ORD[EVERY[v]] + ' right answer in a row warms your combo again: its clock starts over, as if you had just finished a run' + (i ? ' (it was ' + ORD[EVERY[v - 1]] + ')' : '') + '. A combo that has already gone cold is not brought back'
    : 'In a Learn-mode game, every right answer warms your combo again, and ' + ORD[PLUS[v]] + ' right answer in a row also adds 1 to it, never past its top' + (v == 6 ? ' (it was every 10th)' : '') + '. A combo that has already gone cold is not brought back']));
  // LEARNING · the practice deck (Notebook) gives the pet something for a cleared question. Practice still pays no tickets.
  const PRAC = [[1, 'common', 'Tidy Notebook', '1 play-tap on the pet page'], [2, 'uncommon', 'Neat Handwriting', '2 play-taps on the pet page'], [4, 'rare', 'Corrected Page', 'a pet treat'], [8, 'epic', 'Clean Slate', '2 pet treats']];
  add('learn', 'learn_deck1', 'eduPrac', PRAC.map(([v, r, n, t], i) => ['learn_prac' + (i + 1), r, n, v,
    'A missed question you clear from your practice deck gives your active pet XP: as much as ' + t + (i ? ' (it was ' + PRAC[i - 1][3] + ')' : '') + '. Practice still pays no tickets']));
  // ROOTS · the favorite machine's Workshop remembers part of its levels
  const GRIP = [[10, 'common', 'Broken In'], [15, 'common', 'Worn Handles'], [20, 'uncommon', 'Seasoned Tools'], [30, 'uncommon', 'Trusty Kit'], [40, 'rare', 'Lifelong Kit'], [50, 'epic', 'Tools for Life']];
  add('roots', 'root_favtool1', 'keepFavUpg', GRIP.map(([v, r, n], i) => ['root_grip' + (i + 1), r, n, v,
    NR + 'your FAVORITE machine keeps ' + (v == 50 ? 'HALF' : v + '%') + ' of every Workshop upgrade level it had, rounded down' + (i ? ' (it was ' + GRIP[i - 1][0] + '%)' : '') + '. One-time upgrades are not counted. If another head start gives more, the bigger one counts']));
  // AUTOMATION · the next links of batch 2's Lantern Oil and Steady Picks chains, and one new rule
  add('auto', 'auto_bgh3', 'bgMineH', [['auto_bgh4', 'rare', 'Oil Reserve', 6, 'While you are away from the Deep Mines, Auto Cash Out counts up to 6 more hours of digging (it was 4)'],
    ['auto_bgh5', 'epic', 'Everlit Shafts', 8, 'While you are away from the Deep Mines, Auto Cash Out counts up to 8 more hours of digging (it was 6)']]);
  add('auto', 'auto_bgs3', 'bgMineAdd', [['auto_bgs4', 'epic', 'Mine That Never Rests', 50, 'While you are away from the Deep Mines, Auto Cash Out digs at full speed (it was 75%, or full speed only with Night Owls)']]);
  add('auto', 'auto_bgh1', 'bgMineChal', [['auto_assay', 'uncommon', 'Assay Office', 1, 'The tickets of an Auto Cash Out while you are away from the Deep Mines count toward "Earn tickets from games" challenges']]);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {warm:0, prac:0, grip:0, cash:false}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, warm:Math.max(0, Math.min(6, E.ptVal(P, 'eduWarm') | 0)), prac:Math.max(0, Math.min(8, E.ptVal(P, 'eduPrac') | 0)), grip:Math.max(0, Math.min(50, E.ptVal(P, 'keepFavUpg') | 0)), cash:(E.ptVal(P, 'bgMineChal') | 0) > 0}; memo.set(t, o); } return o; };
  // LEARNING · Warm-Up Questions. `run` is the shell's right-in-a-row count after this answer. Only a combo that is warm right now is touched (the same test
  // as Critter Spark); the clock is never set back and the combo is never lowered. {patch:{combo}, up, run} or null.
  const eduRight = (P, run, nowT) => { try { const lv = fx(P).warm, c = P && P.combo; if (!lv || !(run > 0) || run % 1 || !c || typeof c != 'object' || !c.g || !(c.n >= 1) || !(c.t > 0)) return null; const now = nowT || Date.now(); if (now - c.t > E.comboWarmMs(P)) return null;
      const ev = EVERY[lv], pl = PLUS[lv], clock = run % ev == 0, plus = pl > 0 && run % pl == 0; if (!clock && !plus) return null;
      let n = c.n; if (plus) { const cap = E.comboCap ? E.comboCap(P) : 10, cur = W.comboNow ? W.comboNow(P) : c.n; if (cap >= 1 && cur >= 1 && isFinite(cur)) n = Math.max(c.n, Math.min(cap, Math.floor(cur) + 1)); }
      const t = Math.max(c.t, now); if (n === c.n && t === c.t) return null; return {patch:{combo:{...c, n, t}}, up:n > c.n ? n : 0, run}; } catch (e) { return null; } };
  // LEARNING · Tidy Notebook: asked by the practice deck when a question LEAVES it (after the right answers Stick With It asks for). The XP is the pet
  // page's own play (a quarter of a treat's XP at the pet's level) times the link's number. Never in admin mode. Returns the XP given, or 0.
  const pracXp = P => { try { const k = fx(P).prac, H = window.WLH; if (!k || !H || !H.norm || !H.addXp || !H.treatXp || !H.lv) return null; const n = H.norm(P), id = n.active, d = id && n.own[id]; if (!d) return null;
      const px = Math.round(H.treatXp(H.lv(d.xp))/4*k); if (!(px > 0) || !isFinite(px)) return null; const r = H.addXp(P, px, id); if (!r || !r.patch || !r.patch.pets || !r.patch.pets.own) return null; return {patch:{pets:r.patch.pets}, up:r.up | 0, px}; } catch (e) { return null; } };
  const pracDone = () => { try { if (!A._rbP || !A._rbSet) return 0; const st = A._appState ? A._appState() : null; if (st && st.admin) return 0; const q = pracXp(A._rbP()); if (!q) return 0; A._rbSet(q.patch);
      try { if (A._rbToast) A._rbToast(q.up ? 'YOUR PET REACHED LEVEL ' + q.up : 'DECK QUESTION CLEARED · +' + q.px.toLocaleString('en-US') + ' PET XP'); } catch (e) {} return q.px; } catch (e) { return 0; } };
  // ROOTS · Broken In: after every older Rebirth rule, each Workshop upgrade of the favorite machine that is not a one-time one is raised to the kept
  // share of the level it had (rounded down). Only ever raises a level in the patch.
  const reb = (P, patch) => { const pct = fx(P).grip, g = P && P.ptFav; if (!pct || !g || typeof g != 'string' || !patch || !A.upgList) return patch; const U = A.upgList()[g], had = (P.upg || {})[g]; if (!Array.isArray(U) || !had || typeof had != 'object') return patch;
    const upg = {...(patch.upg || {})}, cur = {...(upg[g] || {})}; let ch = false; U.forEach(u => { if (!u || u.one) return; const lv = +had[u.k]; if (!(lv > 0) || !isFinite(lv)) return; const kept = Math.floor(lv*pct/100); if (kept > (+cur[u.k] || 0)) { cur[u.k] = kept; ch = true; } });
    if (!ch) return patch; upg[g] = cur; return {...patch, upg}; };
  if (W.doRebirth && !W.doRebirth._b14) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; }; W.doRebirth._b14 = 1; ['_b13', '_b11', '_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // AUTOMATION · Oil Reserve, Mine That Never Rests: batch 2's A.minesBgFx stopped at 4 hours and 25 points; the same answer with the new tops. The Mines
  // themselves never dig above full speed (games-idle.js A.minesBg).
  { const o = A.minesBgFx; A.minesBgFx = P => { try { return {h:Math.max(0, Math.min(8, E.ptVal(P, 'bgMineH') | 0)), add:Math.max(0, Math.min(50, E.ptVal(P, 'bgMineAdd') | 0))}; } catch (e) { try { return o ? o(P) : {h:0, add:0}; } catch (e2) { return {h:0, add:0}; } } }; }
  // AUTOMATION · Assay Office: games-idle.js A.minesBg tells the tickets it just paid. They move "Earn tickets" challenges on through the challenge
  // board's own W.chalBump (never past a goal). Nothing is paid here.
  const tixOpen = P => { const C = P && P.chal; return !!C && ['d', 'w'].some(w => C[w] && Array.isArray(C[w].list) && C[w].list.some(x => x && x.t == 'tix' && x.prog < x.n)); };
  const minesPaid = (P, got) => { try { if (!fx(P).cash || !(got > 0) || !isFinite(got) || !W.chalBump || !tixOpen(P)) return null; const q = W.chalBump(P, x => { if (x.t == 'tix') x.prog += got; }); return q && q.chal ? q : null; } catch (e) { return null; } };
  A.minesBgPaid = (app, got) => { try { if (!app || !app.P || !app.setP || (app.state && app.state.admin)) return false; const q = minesPaid(app.P, got); if (!q) return false; app.setP({chal:q.chal}); return true; } catch (e) { return false; } };
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.learn_study1 = P => { const c = P.combo || {}, warm = c.g && c.t > 0 && Date.now() - c.t <= E.comboWarmMs(P); return warm ? 'Your combo is warm right now: ' + (W.comboNow ? W.comboNow(P) : c.n) + '.' : 'Your combo is cold right now. Finish a run to start one.'; };
      I.learn_prac1 = P => { const L = window.WLTreeLearn && window.WLTreeLearn.deck ? window.WLTreeLearn.deck().length : 0; return 'Questions in your practice deck: ' + L + '.'; };
      I.root_grip1 = P => { const g = P.ptFav, U = g && A.upgList ? A.upgList()[g] : null, had = (P.upg || {})[g] || {}; if (!U) return 'Choose a favorite machine first (Favorite Machine).'; const pct = fx(P).grip, top = Math.max(0, ...U.filter(u => !u.one).map(u => +had[u.k] || 0)); return 'Your favorite machine\u2019s highest Workshop level now: ' + top + (pct ? '. A Rebirth would keep Lv ' + Math.floor(top*pct/100) + ' of it.' : '.'); }; } } catch (e) {}
  window.WLTreeB14 = {fx, eduRight, pracXp, pracDone, reb, minesPaid, EVERY, PLUS};
})();
