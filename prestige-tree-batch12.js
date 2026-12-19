// PRESTIGE-TREE-BATCH12 (38c, Dec 19, the scheduled builder; Jonah: "finish the prestige tree all of the nodes", thin boughs first: Rebirth and Stars,
// then Automation, Prizes, Learning). 20 nodes, 417 new + 22 old = 439 built. Loaded right after prestige-tree-batch11.js. Every node changes a rule;
// none multiplies tickets; nothing resets. All keys are 'max' (the strongest link you own counts). Where each is read:
//   dailyNear  the Medium and Hard dailies are done at this % below their target (5..20)                         goals.js dailies() (ptx asks WLTreeB12.goalFx)
//   stampMake  coming back after missed days, the first daily stamp also stamps up to N of the missed days       goals.js onFinish (ptx asks WLTreeB12.goalFx)
//   capSet     a capsule prize you already own looks again, up to N times, among capsule prizes of the SAME      here (wraps WLP.rollCap; picks from the
//              rarity and keeps the first one you do not own (the capsule's odds do not change)                  same list the arcade's own roll picks from)
//   capSetNear ... all the looks are used and the prize whose SET you are closest to finishing is kept (1)       here (same wrap)
//   eduTreat   every 20th / 15th / 10th / 8th right answer in a row in a Learn-mode game leaves a pet treat      the shell's answer handler asks WLTreeB12.eduRight
//   capAutoMax (batch 2's key) Auto-open capsules opens up to 750 / 1,000 at a time                              W.capAutoMax (prizes2.js W.autoCapTick asks it)
//   keepCabs   (batch 2's key) Keep Earning pays for the last 4 cabinets played before this one                  WLTreeB2.keepMore (the shell keeps 4)
(function () { const W = window.WLP, E = window.WLE, D = window.WLTreeData; if (!W || !E || !D || !E.ptVal || D._b12) return; D._b12 = 1;
  // chain(bough, start, key, [[id, rarity, name, value, text]...]): each link grows from the one before it
  const add = (b, from, key, L) => { let req = from; L.forEach(([id, r, n, v, d]) => { D.NODES.push({id, b, r, req, n, d, fx:{[key]:v}}); req = id; }); };
  Object.assign(D.VAL, {dailyNear:'max', stampMake:'max', capSet:'max', capSetNear:'max', eduTreat:'max'});
  // REBIRTH AND STARS · the dailies and the Stamp Card (goals.js)
  const AIM = [[5, 'common', 'Fair Target'], [10, 'common', 'Friendly Target'], [15, 'uncommon', 'Gentle Target'], [20, 'rare', 'Open Target']];
  add('stars', 'stars_gold1', 'dailyNear', AIM.map(([v, r, n], i) => ['stars_aim' + (i + 1), r, n, v,
    'The Medium and Hard dailies are done at ' + v + '% below their target score' + (i ? ' (it was ' + AIM[i - 1][0] + '%)' : '') + '. They pay what they always paid. The Easy daily does not change']));
  const MAKE = [[1, 'common', 'Rain Check'], [2, 'uncommon', 'Late Pass'], [3, 'rare', 'Catch-Up Week']];
  add('stars', 'stars_stamp1', 'stampMake', MAKE.map(([v, r, n], i) => ['stars_back' + (i + 1), r, n, v,
    'When you come back after missing days, your first daily stamp also stamps ' + (v == 1 ? '1 day you missed' : 'up to ' + v + ' days you missed' + ' (it was ' + MAKE[i - 1][0] + ')') + ' on your Stamp Card. Stamps over a full card stay on the next card']));
  // PRIZES · Set Sense: like a pet egg's Nest Sense, for capsules. The capsule's odds decide the RARITY as always.
  const SET = [[1, 'common', 'Set Sense'], [2, 'common', 'Shelf Sense'], [3, 'uncommon', 'Sorting Hands'], [4, 'uncommon', 'Catalog Memory'], [6, 'epic', 'Complete Catalog']];
  add('prize', 'prize_fresh', 'capSet', SET.map(([v, r, n], i) => ['prize_set' + (i + 1), r, n, v,
    'When a capsule would give a prize you already own, it looks again ' + (v == 1 ? 'once' : 'up to ' + v + ' times') + (i ? ' (it was ' + (SET[i - 1][0] == 1 ? 'once' : SET[i - 1][0] + ' times') + ')' : '') + ' among capsule prizes of the SAME rarity and keeps the first one you do not own. The capsule\'s odds do not change']));
  add('prize', 'prize_set2', 'capSetNear', [['prize_setnear', 'rare', 'Set Finisher', 1, 'Set Sense uses all of its looks and keeps the new prize whose SET you are closest to finishing, so half-finished sets fill up first']]);
  // LEARNING · a treat for a run of right answers (never shows an answer, never changes a question)
  const SNACK = [[1, 'common', 'Lunch Box'], [2, 'uncommon', 'Apple for the Teacher'], [3, 'uncommon', 'Snack Break'], [4, 'rare', 'Bake Sale']], EVERY = [0, 20, 15, 10, 8];
  add('learn', 'learn_pet1', 'eduTreat', SNACK.map(([v, r, n], i) => ['learn_snack' + (i + 1), r, n, v,
    'Every ' + EVERY[v] + 'th right answer in a row in a Learn-mode game leaves 1 pet treat' + (i ? ' (it was every ' + EVERY[v - 1] + 'th)' : '') + '. A wrong answer starts the count again; a right answer on a second try does not count']));
  // AUTOMATION · the next links on two chains of batch 2 (same keys, so they work the moment they are bought)
  add('auto', 'auto_caps4', 'capAutoMax', [['auto_caps5', 'rare', 'Capsule Freight', 750, 'Auto-open capsules can open up to 750 capsules at a time (it was 500). It still spends only the share of your tickets you chose'],
    ['auto_caps6', 'epic', 'Capsule Factory', 1000, 'Auto-open capsules can open up to 1,000 capsules at a time (it was 750). It still spends only the share of your tickets you chose']]);
  add('auto', 'auto_keep2', 'keepCabs', [['auto_keep3', 'epic', 'Four Cabinets Humming', 4, 'Keep Earning: while you play a cabinet, the last 4 cabinets you played before it keep earning (it was 3). Each pays 5% of its biggest payout for every full minute, as before']]);
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  // one small answer per saved tree (ptVal walks every node)
  const NONE = {near:0, make:0, set:0, setNear:false, snack:0}, memo = new WeakMap(), fx = P => { const t = P && P.ptree; if (!t || typeof t != 'object') return NONE; const nk = Object.keys(t).length; let o = memo.get(t);
    if (!o || o.nk != nk) { const nr = E.ptVal(P, 'dailyNear') | 0; o = {nk, near:[5, 10, 15, 20].includes(nr) ? nr : 0, make:Math.max(0, Math.min(3, E.ptVal(P, 'stampMake') | 0)), set:Math.max(0, Math.min(6, E.ptVal(P, 'capSet') | 0)), setNear:(E.ptVal(P, 'capSetNear') | 0) > 0,
        snack:EVERY[Math.max(0, Math.min(4, E.ptVal(P, 'eduTreat') | 0))]}; memo.set(t, o); } return o; };
  // REBIRTH AND STARS · what goals.js asks (it checks every answer again and falls back to the old rule)
  const goalFx = P => { const f = fx(P); return {near:f.near, make:f.make}; };
  // PRIZES · the capsule prizes of each rarity, exactly the list the arcade's own roll picks from (prizes2.js rollCap1): Common to Mythic, no season
  // prizes, nothing a capsule cannot hold, not the Golden Hall. SETS = every set's prizes (as W.colStatus counts them), for Set Finisher.
  let POOL = null, SETS = null; const build = () => { if (POOL) return true; const C = (W.catalog ? W.catalog() : []) || []; if (!C.length) return false; const o = [[], [], [], [], [], []], s = {};
    C.forEach(it => { if (!it) return; if (it.r >= 0 && it.r <= 5 && !it.season && !it.noCap && it.col !== 'golden' && !it.repeat) o[it.r].push(it); if (it.col && !it.repeat) (s[it.col] = s[it.col] || []).push(it.id); }); POOL = o; SETS = s; return true; };
  const missing = (own, col) => { const L = (SETS && SETS[col]) || []; let m = 0; for (let i = 0; i < L.length; i++) if (!own[L[i]]) m++; return m || 999; };
  // setLook: `it` is the prize the capsule rolled and the player owns it. The new prize, or null (keep the duplicate).
  const setLook = (P, it, rnd) => { const f = fx(P), own = (P && P.prizes) || {}; if (!f.set || !it || !own[it.id] || !(it.r >= 0 && it.r <= 5) || !build()) return null; const L = POOL[it.r]; if (!L || L.length < 2) return null; rnd = rnd || Math.random;
    let best = null, bm = Infinity; for (let i = 0; i < f.set; i++) { const q = L[Math.floor(rnd()*L.length)]; if (!q || own[q.id]) continue; if (!f.setNear) return q; const m = missing(own, q.col); if (m < bm) { bm = m; best = q; } } return best; };
  // The wrap is the outermost one: every older rule (Fresh Eyes, the Kind Machine, the lucky capsules, the shelves) has had its turn. The answer is a
  // capsule prize of the SAME rarity, so nothing those rules promised is lost and a capsule still never gives Cosmic or Wilderland. Never the Golden Capsule.
  if (W.rollCap && !W.rollCap._b12) { const oc = W.rollCap; W.rollCap = function (c, P) { let it = oc.call(this, c, P); try { if (!it || !c || c.gold || !fx(P).set) return it; const q = setLook(P, it); if (q && q.r === it.r && q.r <= 5) it = q; } catch (e) {} return it; };
    W.rollCap._b12 = 1; ['_b8', '_b4', '_b1', '_pt'].forEach(k => { W.rollCap[k] = oc[k]; }); }
  // LEARNING · Lunch Box: run = the shell's right-in-a-row count AFTER this right answer. {patch, n} or null.
  const eduRight = (P, run) => { try { const N = fx(P).snack, H = window.WLH; if (!N || !(run > 0) || run % N || !H || !H.norm) return null; const n = H.norm(P); if (!(n.treats < 2e9)) return null; return {patch:{pets:{...n, treats:n.treats + 1}}, n:N}; } catch (e) { return null; } };
  // AUTOMATION · Capsule Freight: batch 2 stopped at 500
  { const o = W.capAutoMax; W.capAutoMax = P => { try { return Math.max(200, Math.min(1000, E.ptVal(P, 'capAutoMax') | 0)); } catch (e) { try { return o ? o(P) : 200; } catch (e2) { return 200; } } }; }
  try { const I = window.WLTreeFx && window.WLTreeFx.info; if (I) {
      I.stars_back1 = P => { const st = (P.goals || {}).st || {}; return 'Stamps on your card now: ' + (st.n | 0) + '.'; };
      I.prize_set1 = P => { if (!build()) return ''; const own = P.prizes || {}, miss = POOL.reduce((s, L) => s + L.filter(x => !own[x.id]).length, 0), all = POOL.reduce((s, L) => s + L.length, 0); return 'Capsule prizes you do not own yet: ' + miss + ' of ' + all + '.'; };
      I.learn_snack1 = P => { const h = window.WLH; return h ? 'Treats you hold: ' + h.norm(P).treats + '.' : ''; }; } } catch (e) {}
  window.WLTreeB12 = {fx, goalFx, setLook, eduRight, EVERY};
})();
