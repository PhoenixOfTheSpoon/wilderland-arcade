// Wilderland Arcade · COG HOLLOW quests (cog-quests.js, 31h). After the 8 guided goals, quest CHAPTER 1 "Tools of the Trade" teaches Stage 1:
// upgrades, the dock store, the Splitter, Merger, Filter Splitter, Picker Arm, output sides, the Sorter and Fast Belts. One quest at a time, shown in the
// goal line at the top, given by Tilda Brassbottom, the hollow's tinker (an original character). Saved as G.q (old saves start at quest 1).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K;
  const MACH = ['gath', 'smelt', 'press', 'wire', 'asm'], all = G => Object.values(G.b), n = (o, s) => (o && o[s]) || 0;
  const Q1 = [
    {t:'Tap a machine (or press I for Look) to open its card. Upgrade any machine to Mk II: tap "Keep what it needs at the dock" so the dock saves the plates.', pay:150, done:G => all(G).some(b => MACH.includes(b.t) && (b.mk || 1) >= 2)},
    {t:'Press Q for the MOVE tools. Put a SPLITTER in a belt: things go out to its left and right in turn. Send 10 each way.', pay:150, done:G => all(G).some(b => b.t == 'split' && Object.values(b.nOut || {}).filter(v => v >= 10).length >= 2)},
    {t:'Join two lines with a MERGER (in from behind and the sides, out the front). Merge 10 from each of two lines.', pay:150, done:G => all(G).some(b => b.t == 'merge' && Object.values(b.nIn || {}).filter(v => v >= 10).length >= 2)},
    {t:'A FILTER SPLITTER sends only the items you pick to the left. Pull 10 picked things out of a mixed belt.', pay:200, done:G => all(G).some(b => b.t == 'filt' && (b.f || []).length && n(b, 'nL') >= 10)},
    {t:'A PICKER ARM lifts from behind it and puts down in front. Set "Only take" on its card and move 10 of those.', pay:200, done:G => all(G).some(b => b.t == 'arm' && n(b, 'movedF') >= 10)},
    {t:'On a machine card, choose which side a product comes out. Then make 10 more with it.', pay:150, done:G => all(G).some(b => b.os && Object.keys(b.os).length && b.osAt != null && (b.made || 0) - b.osAt >= 10)},
    {t:'SORTER: set all three sides to three different things and sort 5 of each.', pay:300, done:G => all(G).some(b => b.t == 'sort' && Object.values(b.nOut || {}).filter(v => v >= 5).length >= 3)},
    {t:'Tap a belt with Look and choose "Upgrade the line". Have 15 FAST BELTS.', pay:250, done:G => all(G).filter(b => b.t == 'belt' && (b.mk || 1) >= 2).length >= 15},
    {t:'Get any machine to Mk III (it grows a chimney).', pay:500, done:G => all(G).some(b => MACH.includes(b.t) && (b.mk || 1) >= 3)},
    {t:'Grow your factory to 800 coins a minute.', pay:1000, done:(G, r) => r*60 >= 800}];
  CX.Q1 = Q1;
  CX.quest = {
    line:G => { const i = G.q || 0, q = Q1[i]; return q ? 'TILDA · QUEST ' + (i + 1) + ' of ' + Q1.length + ': ' + q.t + '  (+' + q.pay + ')' : 'Chapter 1 done! New materials, machines and quests come next.'; },
    tick:(G, dt) => { const i = G.q || 0, q = Q1[i]; if (!q) return; if (q.done(G, K().rateNow())) { G.coins += q.pay; G.q = i + 1; K().say('Quest done! +' + q.pay + ' coins', 3); K().save(); } }};
})();
