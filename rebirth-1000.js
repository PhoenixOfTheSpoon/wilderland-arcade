// Wilderland Arcade · THE 1000-REBIRTH REWARD (build 24n). The milestone itself lives in rebirth-road.js (T[1000], R.size 'massive',
// its own celebration, R.access). This file only gives ACCESS: window.Arcade.allAccess() is true once you have 1000 Rebirths, and each
// gate ORs it into its own condition (snow-world.js Expedition Gate + castle gate, snow-saga.js lands, snow-lit.js story start,
// snow-unmapped.js story start, snow-thronecut.js the room under the throne, snow-castle-inside.js the sealed door + this lift).
// Nothing here changes a saved story step, finishes a quest or marks an errand done. Player-facing words never name a hidden place.
(() => {
  const A = window.Arcade = window.Arcade || {};
  // the shell sets A._rbP = () => the live profile (one line in "Wilderland Arcade.dc.html")
  A.allAccess = () => { try { const P = A._rbP && A._rbP(), R = window.WLR; return !!(P && R && R.access && R.access(P)); } catch (e) { return false; } };
  // 24r: Auto Cash Out (Prestige Tree node auto1 + Settings → Auto-buy switch P.autoCash[g])
  A.autoCashOn = g => { try { const P = A._rbP && A._rbP(); return !!(P && (P.ptree||{}).auto1 && (P.autoCash||{})[g]); } catch (e) { return false; } };
  // A lift in the Long Stair: one stop per layer that exists, down to the deepest stair. Only for players with the reward.
  const STOPS = ['ucroft', 'cahall', 'mksq', 'mnhead', 'lknear', 'vkgal', 'vkdoor'];
  A.rb1000Lift = ({FL, idx, R, go, api}) => { if (!A.allAccess() || idx.ugstair == null) return; const f = FL[idx.ugstair]; if (!f || f.stations.some(q => q.rb1000)) return;
    const stops = STOPS.filter(k => idx[k] != null && R[k]); if (!stops.length) return;
    f.stations.push({x:Math.round(f.w*.82), y:Math.round(f.h*.6), n:'The old lift', rb1000:1, fn:() => api.openPanel ? api.openPanel(() => ({title:'The old lift', sub:'A thousand Rebirths earned you a ride. Pick a stop. You can always walk back up.',
      rows:stops.map(k => ({e:'▼', n:R[k].n, d:'', btn:'Ride down', ok:true, fn:() => { if (api.closePanel) api.closePanel(); go(k); }}))})) : go(stops[stops.length - 1])}); };
})();
