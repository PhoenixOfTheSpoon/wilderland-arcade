// BOSS FAMILIES (music overhaul): which boss tune a Snow Kingdom boss fight plays. snow-world.js asks A.snowBossTune(boss key) each frame while a boss is up
// and hands the answer to A.mood as `boss`: true = the shared boss tune ('boss'), a string = that mood's own written track.
//  - Loki (both fights) and Chao Chao have boss tunes of their own (music-areas.js: boss_loki, boss_chao).
//  - Dumpling's fights and the Gecko God set their own theme as the area mood when the fight starts (snow-saga-story.js, snow-saga-post.js);
//    while one of those themes is the area mood, the boss flag keeps it playing instead of covering it with the shared boss tune.
(() => {
  const A = window.Arcade = window.Arcade || {};
  const OWN = {loki:'boss_loki', loki2:'boss_loki', chao:'boss_chao'}, THEME = /^(dump[123]|godchoir)$/;
  A.snowBossTune = k => { if (OWN[k]) return OWN[k]; const M = window.WLMusic, st = M && M._state ? M._state() : null; return st && THEME.test(st.mood || '') ? st.mood : true; };
})();
