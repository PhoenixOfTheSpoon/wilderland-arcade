// PRESTIGE-TREE-BATCH18 (38j, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Roots had 55 new
// nodes, then Automation, Combos and Learning 56 each). 20 nodes, 537 new + 22 old = 559 built. Loaded right after prestige-tree-batch17.js.
// None multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   keepFavUpgMore Broken In's share of Workshop levels (batch 14, 10..50%) is also kept on your second favorite (1),   here (wraps WLP.doRebirth, flag _b18,
//                  third favorite (2), the Machine of the Day (3); then a quarter (4) / half (5) of that share on      only ADDS)
//                  EVERY other machine
//   autoHold       while your next Rebirth is paid for, Auto-buy waits: the Workshop (1), Arcade Expansions (2), the     the shell's autoBuyTick asks WLTreeB18.hold;
//                  Prize Counter multipliers (3), Auto-open capsules (4). OFF until switched on (P.ptAutoHold, PEXTRA)   WLTreeB6.autoExp, WLP.autoMultTick and
//                                                                                                                       WLP.autoCapTick are wrapped here
//   comboStreak    every day of your login streak (30 days at most) keeps your combo warm 1 / 2 / 3 / 5 / 10 minutes     here (wraps WLE.comboWarmMs, outermost)
//   eduCap         every 50th / 40th / 30th / 25th / 20th / 15th right answer in a row in a Learn-mode game leaves a     the shell's answer handler asks
//                  free capsule that waits at the Prize Counter (P.petFind.s, 10 waiting at most)                       WLTreeB18.eduRight; WLTreeFind.due is wrapped
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData, A = window.Arcade = window.Arcade || {games:{}}; if (!W || !E || !D || !E.ptVal || D._b18) return; D._b18 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text, extra]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d, x]) => { D.NODES.push(Object.assign({id, b, r, req, n, d, fx:{[key]:v}}, x || {})); req = id; }); };
  Object.assign(D.VAL, {keepFavUpgMore:'max', autoHold:'max', comboStreak:'max', eduCap:'max'});
  // ROOTS · Broken In for more machines
  const KIT = 'Broken In\'s share of Workshop upgrade levels (10% to 50%, the link you own) ';
  add('roots', 'root_grip1', 'keepFavUpgMore', [
    ['root_ggrip1', 'uncommon', 'Guest Kit', 1, 'From your next Rebirth: ' + KIT + 'is also kept on your SECOND favorite machine. It needs its Machines node. One-time upgrades are not counted'],
    ['root_ggrip2', 'uncommon', 'Family Kit', 2, 'From your next Rebirth: ' + KIT + 'is also kept on your THIRD favorite machine. It needs its Machines node'],
    ['root_ggrip3', 'epic', 'Kit of the Day', 3, 'From your next Rebirth: ' + KIT + 'is also kept on the Machine of the Day at the moment of the Rebirth. It needs its Machines node'],
    ['root_ggrip4', 'epic', 'Shared Bench', 4, 'From your next Rebirth: EVERY other machine keeps a quarter of Broken In\'s share of its Workshop upgrade levels through a Rebirth, rounded down (with Tools for Life: 12%)'],
    ['root_ggrip5', 'legendary', 'Every Hand Remembers', 5, 'From your next Rebirth: EVERY other machine keeps HALF of Broken In\'s share of its Workshop upgrade levels through a Rebirth, rounded down (with Tools for Life: 25%; it was a quarter)']]);
  // AUTOMATION · the Rebirth Fund. OFF until the player switches it on on the node's card (P.ptAutoHold: 0 off, 1 on)
  const PK = {pick:{k:'ptAutoHold', label:'Rebirth Fund', opts:[[0, 'Off (Auto-buy never waits, as always)'], [1, 'On (Auto-buy waits while a Rebirth is paid for)']]}};
  add('auto', 'auto1', 'autoHold', [
    ['auto_fund1', 'common', 'Rebirth Fund', 1, 'While you have the tickets for your next Rebirth, Settings, Auto-buy can stop buying Workshop upgrades (a Rebirth would start them over). It buys again right after the Rebirth. Switch it on here', PK],
    ['auto_fund2', 'uncommon', 'Building Fund', 2, 'The Rebirth Fund also holds back the auto-buy for Arcade Expansions (Building Crew) while your next Rebirth is paid for', PK],
    ['auto_fund3', 'uncommon', 'Dial Fund', 3, 'The Rebirth Fund also holds back the auto-buy for the Prize Counter multipliers while your next Rebirth is paid for', PK],
    ['auto_fund4', 'rare', 'Capsule Fund', 4, 'The Rebirth Fund also holds back Auto-open capsules while your next Rebirth is paid for. Capsules you open yourself are never held back', PK]]);
  // COMBOS · the login streak keeps the combo warm
  const DAYS = 30, STK = [[1, 'common', 'Welcome Back Embers'], [2, 'uncommon', 'Daily Kindling'], [3, 'uncommon', 'Faithful Flame'], [5, 'epic', 'Keeper of the Flame'], [10, 'epic', 'Flame of the Regulars']];
  add('combo', 'combo_keep', 'comboStreak', STK.map(([v, r, n], i) => ['combo_streak' + (i + 1), r, n, v,
    'Every day of your login streak keeps your combo warm ' + v + ' more minute' + (v > 1 ? 's' : '') + ' between runs' + (i ? ' (it was ' + STK[i - 1][0] + ')' : '') + '. Up to ' + DAYS + ' days count: ' + (v*DAYS >= 60 ? (v*DAYS/60) + ' hours' : v*DAYS + ' minutes') + ' at most']));
  // LEARNING · right answers in a row leave a capsule at the Prize Counter
  const WAIT = 10, KNAME = {basic:'Basic', deluxe:'Deluxe', cosmic:'Mega', royal:'Royal'}, EVERY = [0, 50, 40, 30, 25, 20, 15], KID = ['', 'basic', 'basic', 'deluxe', 'deluxe', 'cosmic', 'royal'];
  const CAP = [['uncommon', 'Class Prize'], ['uncommon', 'Spelling Bee Prize'], ['rare', 'Science Fair Prize'], ['epic', 'Scholar\'s Prize'], ['epic', 'Top Marks Prize'], ['legendary', 'Graduation Day']];
  add('learn', 'learn_hot1', 'eduCap', CAP.map(([r, n], i) => ['learn_cap' + (i + 1), r, n, i + 1,
    'In a Learn-mode game every ' + EVERY[i + 1] + 'th right answer in a row leaves a free ' + KNAME[KID[i + 1]] + ' Capsule' + (i ? ' (it was every ' + EVERY[i] + 'th, a ' + KNAME[KID[i]] + ' one)' : '') + '. It waits for you at the Prize Counter; up to ' + WAIT + ' can wait. First tries only. Capsules never hold Cosmic or Wilderland prizes']));
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {kit:0, grip:0, fund:0, stk:0, cap:0}, memo = new WeakMap(), cl = (P, k, hi) => Math.max(0, Math.min(hi, E.ptVal(P, k) | 0));
  const fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { o = {nk, kit:cl(P, 'keepFavUpgMore', 5), grip:cl(P, 'keepFavUpg', 50), fund:cl(P, 'autoHold', 4), stk:cl(P, 'comboStreak', 10), cap:cl(P, 'eduCap', 6)}; memo.set(t, o); } return o; };
  // ROOTS · Guest Kit. After every older Rebirth rule (batch 14 keeps the favorite's share): each Workshop upgrade that is not a one-time one, on a guest
  // machine (WLTreeB6.favMore is the one place that says who is a guest), is raised to Broken In's share of the level it had; with Shared Bench every
  // other machine to a quarter / half of that share. Only ever raises a level in the patch.
  const share = (P, g) => { const f = fx(P); if (!f.kit || !f.grip || !g || typeof g != 'string' || g === P.ptFav) return 0; let guest = false; try { const B6 = window.WLTreeB6; guest = !!(B6 && B6.favMore && B6.favMore(P, g, Math.min(3, f.kit))); } catch (e) { guest = false; }
    return guest ? f.grip : f.kit >= 5 ? f.grip/2 : f.kit >= 4 ? f.grip/4 : 0; };
  const reb = (P, patch) => { const f = fx(P); if (!f.kit || !f.grip || !P || !patch || !A.upgList || !P.upg || typeof P.upg != 'object') return patch; const UL = A.upgList(), upg = {...(patch.upg || {})}; let any = false;
    Object.keys(P.upg).forEach(g => { const U = UL[g], had = P.upg[g]; if (!Array.isArray(U) || !had || typeof had != 'object') return; const pct = share(P, g); if (!(pct > 0)) return; const cur = {...(upg[g] || {})}; let ch = false;
      U.forEach(u => { if (!u || u.one) return; const lv = +had[u.k]; if (!(lv > 0) || !isFinite(lv)) return; const kept = Math.floor(lv*pct/100); if (kept > (+cur[u.k] || 0)) { cur[u.k] = kept; ch = true; } }); if (ch) { upg[g] = cur; any = true; } });
    return any ? {...patch, upg} : patch; };
  if (W.doRebirth && !W.doRebirth._b18) { const o = W.doRebirth; W.doRebirth = function (P) { const r = o.apply(this, arguments); try { if (r && r.patch) r.patch = reb(P, r.patch); } catch (e) {} return r; };
    W.doRebirth._b18 = 1; ['_b16', '_b14', '_b13', '_b11', '_b9', '_b8', '_b6', '_b5', '_b4', '_b2', '_b1', '_pt', '_pts'].forEach(k => { W.doRebirth[k] = o[k]; }); }
  // AUTOMATION · the Rebirth Fund. hold(P, kind) is true when that auto-buy must wait: the link is owned, the switch is on and the next Rebirth is paid
  // for right now (WLP.canRebirth, the arcade's own answer). kind: 1 the Workshop (the shell's autoBuyTick asks), 2 Arcade Expansions, 3 the Prize
  // Counter multipliers, 4 Auto-open capsules (wrapped below). It only ever makes an auto-buy spend nothing; buying by hand is never touched.
  const hold = (P, kind) => { try { return !!(P && kind >= 1 && fx(P).fund >= kind && +P.ptAutoHold === 1 && W.canRebirth && W.canRebirth(P) === true); } catch (e) { return false; } };
  try { const B6 = window.WLTreeB6; if (B6 && B6.autoExp && !B6.autoExp._b18) { const o = B6.autoExp; B6.autoExp = P => hold(P, 2) ? null : o(P); B6.autoExp._b18 = 1; } } catch (e) {}
  if (W.autoMultTick && !W.autoMultTick._b18) { const o = W.autoMultTick; W.autoMultTick = function (P) { return hold(P, 3) ? null : o.apply(this, arguments); }; W.autoMultTick._b18 = 1; }
  if (W.autoCapTick && !W.autoCapTick._b18) { const o = W.autoCapTick; W.autoCapTick = function (P) { return hold(P, 4) ? null : o.apply(this, arguments); }; W.autoCapTick._b18 = 1; }
  // COMBOS · Welcome Back Embers. The login streak is the arcade's own (P.login.streak, written by WLP.login). Only ever adds time.
  const stkMs = P => { try { const m = fx(P).stk; if (!m) return 0; const L = P.login, d = L && typeof L == 'object' ? Math.floor(+L.streak || 0) : 0; return d > 0 ? Math.min(DAYS, d)*m*60000 : 0; } catch (e) { return 0; } };
  if (E.comboWarmMs && !E.comboWarmMs._b18) { const o = E.comboWarmMs; E.comboWarmMs = P => { const ms = o(P), ad = stkMs(P); return ad > 0 && isFinite(ms) ? ms + ad : ms; };
    E.comboWarmMs._b18 = 1; ['_b15', '_b6', '_b5', '_pt', '_crown'].forEach(k => { E.comboWarmMs[k] = o[k]; }); }
  // LEARNING · Class Prize. `run` is the shell's right-in-a-row count after this answer (first tries only, never in admin mode: the shell's own test).
  // The waiting capsules are a list of capsule ids inside the pet's saved find (P.petFind.s; P.petFind is saved whole; the pet's {d, n}, the critters'
  // parcels c and the Stamp Card's capsules k stay beside it). {patch:{petFind}, every, kind, n} or null.
  const OKID = ['basic', 'deluxe', 'cosmic', 'royal'], pend = P => { const st = P && P.petFind, s = st && typeof st == 'object' && Array.isArray(st.s) ? st.s : []; return s.filter(x => OKID.includes(x)).slice(0, WAIT); };
  const eduRight = (P, run) => { try { const lv = fx(P).cap; if (!lv || !P || !(run > 0) || run % 1 || run % EVERY[lv] || !window.WLTreeFind || !window.WLTreeFind.due) return null; const q = pend(P); if (q.length >= WAIT) return null;
      const st = P.petFind && typeof P.petFind == 'object' ? P.petFind : {}; return {patch:{petFind:{...st, s:q.concat([KID[lv]])}}, every:EVERY[lv], kind:KNAME[KID[lv]], n:q.length + 1}; } catch (e) { return null; } };
  // delivered by the Prize Counter: every older rule first (the pet's find, the critters' parcels, the Stamp Card's capsules), then these, each through
  // the Prize Counter's own free-capsule path with the usual reveal. Whatever the older rules save keeps the list; in admin mode the capsules wait.
  { const F = window.WLTreeFind; if (F && F.due && !F.due._b18) { const od = F.due; F.due = (P, open, set, toast, admin) => { let q = []; try { q = pend(P); } catch (e) { q = []; } if (!q.length) return od(P, open, set, toast, admin);
        let last = null, n = 0; const set4 = patch => { if (patch && patch.petFind && typeof patch.petFind == 'object') { last = {...patch.petFind, s:q}; return set({...patch, petFind:last}); } return set(patch); };
        try { n = od(P, open, set4, toast, admin) | 0; } catch (e) { n = 0; }
        try { if (admin && admin()) return n; set({petFind:{...(last || (P.petFind && typeof P.petFind == 'object' ? P.petFind : {})), s:[]}});
          toast && toast(q.length > 1 ? 'YOUR RIGHT ANSWERS LEFT YOU ' + q.length + ' FREE CAPSULES!' : 'YOUR RIGHT ANSWERS LEFT YOU A FREE ' + KNAME[q[0]].toUpperCase() + ' CAPSULE!');
          q.forEach((cap, k) => setTimeout(() => { try { open(cap); } catch (e) {} }, 900 + (n + k)*900)); return n + q.length; } catch (e) { return n; } };
      F.due._b18 = 1; F.due._b16 = od._b16; F.due._b15 = od._b15; } }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) { const nm = (games, g) => ((games || []).find(x => x.id == g) || {}).title || g;
      I.root_ggrip1 = (P, games) => { const f = fx(P); if (!f.grip) return 'This needs Broken In (the link before it).'; const L = Object.keys(P.upg || {}).filter(g => share(P, g) >= f.grip); return 'Broken In keeps ' + f.grip + '% on your favorite machine.' + (L.length ? ' Guests now: ' + L.map(g => nm(games, g)).join(', ') + '.' : f.kit ? ' No guest machine with Workshop levels yet.' : ''); };
      I.root_ggrip4 = P => { const f = fx(P); return f.grip ? 'Broken In keeps ' + f.grip + '% on your favorite machine' + (f.kit >= 4 ? '; every other machine keeps ' + Math.floor(f.grip/(f.kit >= 5 ? 2 : 4)) + '%.' : '.') : 'This needs Broken In.'; }; I.root_ggrip5 = I.root_ggrip4;
      I.auto_fund1 = P => { const on = +P.ptAutoHold === 1, f = fx(P).fund, can = !!(W.canRebirth && W.canRebirth(P)); return 'Rebirth Fund: ' + (on ? 'ON' : 'OFF') + '. ' + (can ? 'Your next Rebirth is paid for' + (on && f ? ': Auto-buy is waiting.' : '.') : 'Your next Rebirth is not paid for yet' + (on && f ? ': Auto-buy buys as always.' : '.')); };
      I.auto_fund2 = I.auto_fund1; I.auto_fund3 = I.auto_fund1; I.auto_fund4 = I.auto_fund1;
      I.combo_streak1 = P => { const m = fx(P).stk, d = Math.max(0, Math.floor(+((P.login || {}).streak) || 0)); return 'Your login streak: ' + d + ' day' + (d == 1 ? '' : 's') + '.' + (m ? ' Your combo stays warm ' + Math.min(DAYS, d)*m + ' more minutes.' : ''); };
      I.learn_cap1 = P => 'Capsules from right answers waiting at the Prize Counter: ' + pend(P).length + ' of ' + WAIT + '.'; } } catch (e) {}
  window.WLTreeB18 = {fx, share, reb, hold, stkMs, eduRight, pend, EVERY, KID, WAIT, DAYS};
})();
