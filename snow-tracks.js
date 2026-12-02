/* Burning Winter part 7 leftover: your own footprints in the snow (snow-tracks.js).
   A.snowTracks.step(x, y, t, onSnow) is called once a frame with the player's feet; every 22 px on open snow it leaves one boot print,
   left and right in turn, turned the way you are walking. draw(g, t) paints them under everything else and fades each over 14 seconds.
   Decoration only, never saved, at most 70 prints, and nothing is drawn or stored while Low FX is on (the caller passes onSnow = false). */
(function () {
  const A = window.Arcade = window.Arcade || {}, LIFE = 14, GAP = 22, MAX = 70;
  let L = [], lx = null, ly = null, side = 1, lastT = 0;
  const step = (x, y, t, onSnow) => { if (t < lastT || t - lastT > 3) { L = []; lx = null; } lastT = t;   /* a new visit or a long pause: start clean */
    if (lx === null) { lx = x; ly = y; return; } const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy); if (d > 200) { lx = x; ly = y; return; }   /* a teleport leaves no trail */
    if (d < GAP) return; const a = Math.atan2(dy, dx); lx = x; ly = y; side = -side; if (!onSnow) return;
    L.push({x:x - Math.cos(a)*6 + Math.cos(a + Math.PI/2)*5*side, y:y + 14 - Math.sin(a)*6 + Math.sin(a + Math.PI/2)*3*side, a, t}); if (L.length > MAX) L.shift(); };
  const draw = (g, t) => { if (!L.length) return; while (L.length && t - L[0].t > LIFE) L.shift(); g.save(); for (const q of L) { const k = 1 - (t - q.t)/LIFE; if (k <= 0) continue; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = 'rgba(96,118,150,' + (.34*k).toFixed(3) + ')'; g.beginPath(); g.ellipse(1.5, 0, 5, 2.8, 0, 0, Math.PI*2); g.fill(); g.beginPath(); g.ellipse(-4.5, 0, 2.4, 2.2, 0, 0, Math.PI*2); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (.3*k).toFixed(3) + ')'; g.fillRect(-6, 2.4, 11, 1); g.restore(); } g.restore(); };
  A.snowTracks = {step, draw, n:() => L.length, clear:() => { L = []; lx = null; }, LIFE, GAP, MAX};
})();
