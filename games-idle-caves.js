// DEEP MINES · THE ENDLESS DEEP (games-idle-caves.js, build 28w). Jonah, Dec 9: "add like 2m more caves on the mines" / "he means like 2million more caves".
// Past layer 300 (once the Armageddon Core is calmed) the mine goes on for 2,000,000 more caves.
// Why not more layers: ore is capped at 1e300 and the 300 layers already use that whole range, so a cave cannot be "reached at N lifetime ore".
// Instead every cave is DUG: each one needs a number of seconds of your mine's work, and that number grows slowly as you go down.
//   work: every bit of ore you dig (miners, taps, bursts, time away) counts as (ore / your best dig rate past the Core) seconds of work, times the Cave Lamps.
//   The "best dig rate" only ever goes up (S.cref), so selling miners or a Rebirth can never make a cave cheaper. After a Rebirth your rate is low again,
//   so caves go slowly until the mine is rebuilt; caves already dug are kept forever (S.cave, S.cdig are new fields; nothing old is changed).
//   cave i needs 6 + i/2500 seconds of work (cave 1: 6 s, cave 2,000,000: 806 s). All 2,000,000 caves need about 812 million seconds of work;
//   Cave Lamps (an ore upgrade shown only past the Core) multiply work by 1 + 0.1 per level.
// Caves come in regions of 1,000. Each region is one of the 14 deep biomes (its look, its mechanic, its hazards); every cave gets its own name and twist.
// Exact maths, no loops: the work done so far is a position on one line; the cave you are in is found by solving a quadratic.
window.WLCaves = (function () {
  const N = 2000000, REG = 1000, A0 = 6, K = 1/2500;
  const secs = i => A0 + i*K;                                       // seconds of work for cave i (1-based)
  const cum = k => A0*k + K*k*(k + 1)/2;                            // work for caves 1..k
  const lampX = lv => 1 + .1*Math.max(0, lv | 0);
  // largest k (0..N) with cum(k) <= pos
  const fit = pos => { if (!(pos > 0)) return 0; const a = K/2, b = A0 + K/2; let k = Math.floor((-b + Math.sqrt(b*b + 4*a*pos)) / (2*a));
    k = Math.max(0, Math.min(N, k)); while (k > 0 && cum(k) > pos) k--; while (k < N && cum(k + 1) <= pos) k++; return k; };
  // add n ore of digging. rate = the mine's ore per second now; lamp = Cave Lamps level; atCore = standing on the last layer with the Core calmed.
  const dig = (S, n, rate, lamp, atCore) => { if (!S || !atCore) return 0; if (rate > 0 && isFinite(rate) && rate > (S.cref || 0)) S.cref = rate;
    const ref = S.cref || 0, c0 = S.cave | 0; if (!(ref > 0) || !(n > 0) || c0 >= N) return 0;
    const w = n / ref * lampX(lamp); if (!(w > 0) || !isFinite(w)) return 0;
    const f0 = Math.max(0, Math.min(1, +S.cdig || 0)), pos = cum(c0) + f0*secs(c0 + 1) + w, k = fit(pos);
    S.cave = k; S.cdig = k >= N ? 0 : Math.max(0, Math.min(.999999, (pos - cum(k)) / secs(k + 1))); return k - c0; };
  // names: hashed from the cave number, so a cave always has the same name on every device
  const h = (a, b) => { let x = (a*374761393 + b*668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const REGW = ['Reaches', 'Warrens', 'Fathoms', 'Hollows', 'Labyrinth', 'Underways', 'Deeps', 'Galleries'];
  const region = i => Math.floor((Math.max(1, i) - 1) / REG);
  let memo = null;
  // the "layer" the mine should look like while you dig cave i: {n, at, b, cave, region, rname}
  const layer = (i, last, BI, ORDER, NAMES) => { i = Math.max(1, Math.min(N, i | 0)); if (memo && memo.cave === i) return memo; const r = region(i), bid = ORDER[r % ORDER.length], P = NAMES[bid] || [['Deep'], ['Cave']];
    const nm = P[0][Math.floor(h(i, 7)*P[0].length)] + ' ' + P[1][Math.floor(h(i, 11)*P[1].length)];
    const rn = 'the ' + P[0][Math.floor(h(r, 3)*P[0].length)] + ' ' + REGW[Math.floor(h(r, 5)*REGW.length)];
    memo = {n:nm, at:last.at, b:BI(bid) || last.b, cave:i, region:r + 1, rname:rn}; return memo; };
  const fmtI = n => Math.floor(n).toLocaleString('en-US');
  return {N, REG, secs, cum, fit, dig, lampX, layer, region, fmtI};
})();
