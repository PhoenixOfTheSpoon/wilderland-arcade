// Wilderland Arcade · COG HOLLOW · FREIGHT (cog-freight.js, 33l). Stage 2c of specs/cog-levels.md.
// A FREIGHT DEPOT (Move tab, 500 coins) takes anything a belt brings it and sends it to ANOTHER level's dock store, where it lands 30 seconds later
// (projects, upgrades and "Home supply" all use the dock store). Each level sends to one place, picked on the Hollow Map; at most 60 things a minute
// leave a level (all its Depots together). Saved: G.lv.fto[level] = where to, G.lv.fr = [{to, k, n, at}] things on the way. Depots only work in the
// level you are standing in (other levels are not simulated).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(), LVX = CX.lv; if (!k0 || !LVX) return;
  const DELAY = 30000, PER_MIN = 60; let tok = 5;
  k0.BD.depot = {n:'Freight Depot', cost:500, grp:'move', col:'#4f6f9a', d:'Takes anything a belt brings and sends it to another level’s dock store (30 seconds on the way, 60 things a minute for the whole level). Pick where on the Hollow Map (Levels).'};
  { const at = k0.TOOLS.indexOf('del'); if (!k0.TOOLS.includes('depot')) k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, 'depot'); }
  const dest = G => { const lv = G.lv, c = LVX.cur(); lv.fto = lv.fto || {}; let d = lv.fto[c]; if (!d || d == c || !LVX.isOpen(d)) d = c != 'home' ? 'home' : LVX.ORDER.find(id => id != 'home' && LVX.isOpen(id)) || null; return d; };
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (b.t != 'depot') return ac0 ? ac0(b, k, from) : null; const G = K().G, to = G.lv && dest(G); if (!to || tok < 1) return false; tok -= 1;
    const fr = G.lv.fr = G.lv.fr || [], at = Math.ceil((Date.now() + DELAY)/5000)*5000, e = fr.find(q => q.to == to && q.k == k && q.at == at); if (e) e.n++; else fr.push({to, k, n:1, at}); b.sent = (b.sent || 0) + 1; return true; };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const G = K().G; if (!G || !G.lv) return; tok = Math.min(10, tok + dt*PER_MIN/60); const fr = G.lv.fr; if (!fr || !fr.length) return; const now = Date.now(), c = LVX.cur();
    for (let i = fr.length - 1; i >= 0; i--) { const e = fr[i]; if (e.at > now) continue; const st = e.to == c ? (G.store = G.store || {}) : G.lv.maps[e.to] ? (G.lv.maps[e.to].store = G.lv.maps[e.to].store || {}) : null; if (!st) continue;   /* a level you have never visited has no dock store yet: the freight waits for it */ st[e.k] = (st[e.k] || 0) + e.n; fr.splice(i, 1); } };
  CX.lvInfo = (info, el, id, here, open, paint) => { const k = K(), G = k.G; if (!open) return; const d = dest(G), way = (G.lv.fr || []).reduce((a, e) => a + e.n, 0);
    if (here) info.append(el('div', {marginTop:'8px', fontSize:'13px'}, d ? 'Freight Depots here send to ' + LVX.LV[d].n + ' (30 seconds on the way, 60 things a minute).' + (way ? ' On the way now: ' + way + '.' : '') : 'Freight Depots need another open level to send to.'));
    else if (id != d) { const b = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 12px', borderRadius:'999px', border:'2px solid #121313', background:'#fff', color:'#121313', cursor:'pointer', marginTop:'6px'}, 'Send ' + LVX.LV[LVX.cur()].n + '’s freight here'); b.dataset.frTo = id; b.onclick = () => { G.lv.fto[LVX.cur()] = id; k.save(); paint(); }; info.append(b); }
    else info.append(el('div', {marginTop:'8px', fontSize:'13px', font:'800 13px "Uncut Sans",system-ui,sans-serif'}, LVX.LV[LVX.cur()].n + '’s freight comes here.')); };
  CX.freight = {dest:() => dest(K().G), DELAY, PER_MIN, _tok:v => { tok = v; }};
})();
