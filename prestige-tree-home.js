// PRESTIGE-TREE-HOME (30k, Dec 10 overnight chain): Pets and Home, the brief's "home set perks" (6 nodes: 5 Common, 1 Uncommon).
// A home furniture set (pets.js: Cozy Cabin, Crystal Cave, Space Station, Ancient Ruins, Royal Castle) is complete when every piece of it is placed
// (WLH.setsDone). Completing one already gives +3% tickets (that stays exactly as it is). These nodes add a PERK to each complete set, never tickets:
//   Hearth Corner     Cozy Cabin complete     resting pets get 10% of your active pet's XP from a run      (petShare 10)
//   Crystal Window    Crystal Cave complete   a capsule that would give a prize you own rolls 1 more time  (capFresh, capFreshN 1)
//   Star Chart        Space Station complete  golden critters come 3 seconds sooner                       (critFast 3)
//   Old Scrolls       Ancient Ruins complete  1 wrong answer per Learn run keeps your answer streak       (eduShield 1)
//   Royal Kennel      Royal Castle complete   your active pet finds a free Basic Capsule a day             (petFindCap 1, petFindN 1)
//   Full House        ALL FIVE complete       every perk above is doubled                                  (20%, 2 rolls, 6 s, 2 answers, 2 capsules)
// How: E.ptVal (the tree's own reader) is wrapped once; for these keys, the perk of each owned node whose set is complete joins the strongest owned value.
// Every key here is a 'max' key (or a flag), so a bigger node you already own is never made smaller.
(function () { const E = window.WLE, D = window.WLTreeData; if (!E || !D || !E.ptVal || D._home) return; D._home = 1;
  const PERK = {home_cozy:{set:'cozy', fx:{petShare:10}}, home_crystal:{set:'crystal', fx:{capFresh:1, capFreshN:1}}, home_space:{set:'space', fx:{critFast:3}}, home_ruins:{set:'ruins', fx:{eduShield:1}}, home_royal:{set:'royal', fx:{petFindCap:1, petFindN:1}}};
  const DBL = {petShare:20, capFreshN:2, critFast:6, eduShield:2, petFindN:2};
  const N = (id, r, req, n, d) => D.NODES.push({id, b:'pets', r, req, n, d, fx:{homePerk:1}});
  N('home_cozy', 'common', 'pets_xp1', 'Hearth Corner', 'While your Cozy Cabin set is complete in your home, your resting pets get 10% of the XP your active pet earns from a run.');
  N('home_crystal', 'common', 'home_cozy', 'Crystal Window', 'While your Crystal Cave set is complete, a capsule that would give a prize you already own rolls 1 more time.');
  N('home_space', 'common', 'home_crystal', 'Star Chart', 'While your Space Station set is complete, golden critters come 3 seconds sooner.');
  N('home_ruins', 'common', 'home_space', 'Old Scrolls', 'While your Ancient Ruins set is complete, 1 wrong answer in a Learn run no longer breaks your answer streak.');
  N('home_royal', 'common', 'home_ruins', 'Royal Kennel', 'While your Royal Castle set is complete, your active pet finds a free Basic Capsule a day (open the Prize Counter to get it).');
  N('home_full', 'uncommon', 'home_royal', 'Full House', 'While ALL FIVE home sets are complete, every set perk above is doubled: 20% pet XP, 2 rolls, 6 seconds, 2 answers, 2 capsules a day.');
  D.VAL.homePerk = 'flag';
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  const KEYS = {petShare:1, capFresh:1, capFreshN:1, critFast:1, eduShield:1, petFindCap:1, petFindN:1};
  const done = P => { try { return window.WLH && window.WLH.setsDone ? window.WLH.setsDone(P) : []; } catch (e) { return []; } };
  // the perks this player has right now: {key: value}
  const perks = P => { const out = {}, t = (P && P.ptree) || {}; if (!Object.keys(PERK).some(id => t[id])) return out; const sets = done(P);
    const full = t.home_full && ['cozy', 'crystal', 'space', 'ruins', 'royal'].every(s => sets.includes(s));
    Object.keys(PERK).forEach(id => { const p = PERK[id]; if (!t[id] || !sets.includes(p.set)) return; Object.keys(p.fx).forEach(k => { const v = full && DBL[k] != null ? DBL[k] : p.fx[k]; out[k] = Math.max(out[k] || 0, v); }); });
    return out; };
  const ov = E.ptVal; E.ptVal = (P, key) => { const v = ov(P, key); if (!KEYS[key]) return v; let x; try { x = perks(P)[key]; } catch (e) { x = null; } if (x == null) return v; return typeof v == 'boolean' ? (v || !!x) : Math.max(+v || 0, x); };
  window.WLTreeHome = {perks, PERK, DBL};
})();
