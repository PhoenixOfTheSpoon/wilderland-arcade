// ADMIN: MUSIC TEST for the Snow Kingdom (music overhaul part 4). Lets the Kingdom admin hear any written Kingdom track by number.
// Admin only: it is reached through wm.adm.music, which only the Snowball Showdown admin list calls. Nothing here is saved.
// run('list') shows the numbered list, run(n) plays track n, run(0) goes back to the area's own music (snow-world.js then re-asserts the region's tune).
(() => {
  const A = window.Arcade = window.Arcade || {};
  const MINE = /^(kd_|reg_|fr_|r_|boss|dump\d|godchoir$|abyss$|story$)/;
  const list = () => { const M = window.WLMusic; return M && M.areas ? M.areas().filter(q => MINE.test(q.id)) : []; };
  const run = (a, say) => { const M = window.WLMusic, L = list(); if (!M) return null;
    if (a === 'list' || a == null) { const txt = L.map((q, i) => (i + 1) + ' ' + q.n).join(' · '); if (say) say('Music test: ' + txt.slice(0, 900), 14); return L.map(q => q.n); }
    const n = Math.floor(+a) || 0; if (n <= 0) { M.flags({boss:false, danger:false}); if (say) say('Music test: back to the area’s own music', 2.4); return 'normal'; }
    const T = L[Math.min(L.length, n) - 1]; if (!T) return null; M.flags({boss:false, danger:false}); M.mood(T.id); if (say) say('Music test: ' + n + ' of ' + L.length + ' · ' + T.n, 3); return T.id; };
  A.snowMusicTest = {list, run, count:() => list().length};
})();
