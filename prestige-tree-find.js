// PRESTIGE-TREE-FIND (30j, Dec 10 overnight chain): Pets and Home, the TREASURE NOSE chain (6 nodes, from Common).
// The brief's "a pet that finds a free capsule a day": your ACTIVE pet finds capsules once a day; you get them the next time you open the Prize Counter,
// through the Prize Counter's own free-capsule path (the same one challenge rewards use), so every capsule rule applies: capsules only roll Common to Mythic,
// never Cosmic or Wilderland prizes. Nothing is ever taken away. In admin mode the find waits (admin mode stops earning) and the day is not used up.
//   petFindCap  which capsule: 1 Basic, 2 Deluxe, 3 Mega, 4 Royal       ('max': the best you own)
//   petFindN    how many a day: 1, 2, 3                                    ('max')
// State: P.petFind = {d:'YYYY-MM-DD', n:how many found that day}. Hook: prizes2.js W.mount calls WLTreeFind.due after its first draw.
(function () { const E = window.WLE, D = window.WLTreeData; if (!E || !D || D._find) return; D._find = 1;
  Object.assign(D.VAL, {petFindCap:'max', petFindN:'max'});
  const CAPN = ['', 'Basic', 'Deluxe', 'Mega', 'Royal'], CAPID = ['', 'basic', 'deluxe', 'cosmic', 'royal'];
  const N = (id, r, req, n, d, fx) => D.NODES.push({id, b:'pets', r, req, n, d, fx});
  N('pets_find1', 'common',   'pets_xp1',   'Treasure Nose',   'Once a day your active pet digs up a free Basic Capsule. Open the Prize Counter to get it.', {petFindCap:1, petFindN:1});
  N('pets_find2', 'uncommon', 'pets_find1', 'Good Nose',       'Your pet\'s daily find is a Deluxe Capsule instead of a Basic one.', {petFindCap:2});
  N('pets_find3', 'uncommon', 'pets_find1', 'Two Finds',       'Your pet finds 2 capsules a day.', {petFindN:2});
  N('pets_find4', 'rare',     'pets_find2', 'Truffle Hunter',  'Your pet\'s daily finds are Mega Capsules.', {petFindCap:3});
  N('pets_find5', 'rare',     'pets_find3', 'Three Finds',     'Your pet finds 3 capsules a day.', {petFindN:3});
  N('pets_find6', 'epic',     'pets_find4', 'Buried Treasure', 'Your pet\'s daily finds are Royal Capsules (they still never hold Cosmic or Wilderland prizes).', {petFindCap:4});
  try { window.WLTree && window.WLTree._rebuild && window.WLTree._rebuild(); } catch (e) {}
  const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0, 10); };
  const activePet = P => { try { const H = window.WLH; const a = H && H.norm ? H.norm(P).active : (P.pets && P.pets.active); return a || null; } catch (e) { return null; } };
  const PNAME = P => { try { const a = activePet(P), H = window.WLH, d = H && H.PETS && (H.PETS[a] || (H.PETS.find && H.PETS.find(x => x.id == a))); return (d && d.n) || 'Your pet'; } catch (e) { return 'Your pet'; } };
  // what is waiting today: {cap, n} or null
  const waiting = P => { const cap = E.ptVal(P, 'petFindCap') | 0, n = E.ptVal(P, 'petFindN') | 0; if (!cap || !n || !activePet(P)) return null; const st = P.petFind || {}, got = st.d == today() ? (st.n | 0) : 0; return n > got ? {cap:CAPID[Math.min(4, cap)], name:CAPN[Math.min(4, cap)], left:n - got, n} : null; };
  // called by the Prize Counter right after it opens: open(capId) opens one free capsule with the usual reveal; set(patch) saves; toast(text); admin() = admin mode
  const due = (P, open, set, toast, admin) => { const w = waiting(P); if (!w) return 0; if (admin && admin()) { toast && toast('YOUR PET FOUND SOMETHING · IT WAITS UNTIL ADMIN MODE IS OFF'); return 0; }
    set({petFind:{d:today(), n:w.n}}); toast && toast(PNAME(P).toUpperCase() + ' DUG UP ' + (w.left > 1 ? w.left + ' ' + w.name.toUpperCase() + ' CAPSULES' : 'A ' + w.name.toUpperCase() + ' CAPSULE') + '!');
    for (let k = 0; k < w.left; k++) setTimeout(() => open(w.cap), 900 + k*900); return w.left; };
  window.WLTreeFind = {due, waiting, today, CAPID};
})();
