// BLOCKS (23b): the admin can close single games and parts of the arcade for everyone (admins can still use them).
// Saved in the cloud control document (config/control → blocks = {g:[gameIds], p:[partKeys]}) and mirrored in localStorage by
// firebase-sync.js, so a reload blocks INSTANTLY from the last known state; the cloud then confirms or updates it a moment later.
//   A.blocks.game(id) / A.blocks.part(key)   is it blocked?
//   A.blocks.all()                           {g:[...], p:[...]}
//   A.blocks.PARTS                           [[key, label, shell state flag]]
//   A.blocks.toggle(kind, key)               admin: flip one and save to the cloud
(function () { const A = window.Arcade = window.Arcade || {games:{}};
  const PARTS = [['prizes', 'Prize shop and upgrades', 'prizesOpen'], ['pets', 'Pets and Home', 'homeOpen'], ['chat', 'Chat', 'chatOpen'], ['boards', 'Leaderboards', 'lbOpen'],
    ['learn', 'Learn', 'learnOpen'], ['avatar', 'Avatar', 'avOpen'], ['awards', 'Achievements', 'achOpen'], ['ideas', 'Suggestions', 'sugOpen'], ['road', 'Rebirth Road and songs', null]];
  const norm = v => { v = v && typeof v == 'object' ? v : {}; const L = x => Array.isArray(x) ? x.filter(y => typeof y == 'string') : (x && typeof x == 'object' ? Object.keys(x).filter(k => x[k]) : []); return {g:L(v.g), p:L(v.p)}; };
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  let B = norm(read('wl-blocks'));
  const set = nb => { const n = norm(nb); if (JSON.stringify(n) == JSON.stringify(B)) return; B = n;
    try { localStorage.setItem('wl-blocks', JSON.stringify(B)); } catch (e) {} try { window.dispatchEvent(new CustomEvent('wl-blocks', {detail:B})); } catch (e) {} };
  // every cloud control update carries the current blocks (missing = nothing blocked)
  window.addEventListener('wl-ctrl', e => set(((e && e.detail) || {}).blocks));
  const toggle = async (kind, key) => { const n = {g:[...B.g], p:[...B.p]}, L = n[kind]; const i = L.indexOf(key); if (i >= 0) L.splice(i, 1); else L.push(key);
    set(n); if (window.WLCloud && window.WLCloud.setBlocks) return window.WLCloud.setBlocks(n); throw new Error('Not online'); };
  // the Rebirth Road window opens through window.WLR.open: guard it once WLR exists (admins pass)
  const guardWLR = () => { const R = window.WLR; if (!R || R._blk || !R.open) return; const o = R.open; R.open = function (...a) { if (B.p.includes('road') && !A.isAdmin) { if (A.blockToast) A.blockToast('road'); return; } return o.apply(this, a); }; R._blk = 1; };
  setInterval(guardWLR, 1500); setTimeout(guardWLR, 300);
  A.blocks = {PARTS, game:id => B.g.includes(id), part:k => B.p.includes(k), all:() => ({g:[...B.g], p:[...B.p]}), set, toggle,
    flagPart:flag => { const q = PARTS.find(x => x[2] == flag); return q ? q[0] : null; }, label:k => { const q = PARTS.find(x => x[0] == k); return q ? q[1] : k; }};
})();
