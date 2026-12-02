// THE FROSTLIGHT FESTIVAL (THE BIG ONE P3a): a winter festival in the Snow Kingdom, every year from DATES.from to DATES.to (inclusive).
// ONE date constant below. Admin: wm.adm.festival('start' | 'stop' | 'auto' | 'extend', days) → saved in W.fest = {mode:'on'|'off'|null, until:ms}.
// Part 1: on/off + decorations around the Camp Cocoa campfire (string lights, lantern posts, a festival tree). Drawing only: no collisions, no save changes
// except W.fest (admin). Later parts (P3b-f) add the story quests, the calendar, items, challenges and music through A.snowFestival.
(function () { const A = window.Arcade = window.Arcade || {games:{}}, TAU = Math.PI*2, INK = '#221E1F';
  const NAME = 'The Frostlight Festival', DATES = {from:[12, 3], to:[1, 2]};   // [month, day]; wraps over New Year
  const FIRE = {x:50*48, y:87.3*48};   // the Camp Cocoa campfire (snow-campdir.js)
  const md = d => (d.getMonth() + 1)*100 + d.getDate();
  const inDates = (d = new Date()) => { const v = md(d), a = DATES.from[0]*100 + DATES.from[1], b = DATES.to[0]*100 + DATES.to[1]; return a <= b ? v >= a && v <= b : v >= a || v <= b; };
  const on = W => { const f = (W && W.fest) || {}; if (f.mode == 'off') return false; if (f.mode == 'on') return true; if (f.until && Date.now() < f.until) return true; return inDates(); };
  const adm = (W, c, n) => { W.fest = W.fest || {}; if (c == 'start') W.fest.mode = 'on'; else if (c == 'stop') W.fest.mode = 'off'; else if (c == 'auto') { W.fest.mode = null; W.fest.until = 0; } else if (c == 'extend') { W.fest.mode = null; W.fest.until = Math.max(Date.now(), W.fest.until || 0) + (n || 7)*864e5; } return {on:on(W), mode:W.fest.mode || 'by date', until:W.fest.until ? new Date(W.fest.until).toDateString() : null, dates:'Dec ' + DATES.from[1] + ' to Jan ' + DATES.to[1]}; };
  const BULB = ['#FF4539', '#F9BF01', '#00B451', '#64CDF5', '#EA55AB'];
  const lights = (g, t, x0, y0, x1, y1, n, sag, k) => { g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1)/2, (y0 + y1)/2 + sag, x1, y1); g.stroke();
    for (let i = 1; i < n; i++) { const u = i/n, x = (1 - u)*(1 - u)*x0 + 2*(1 - u)*u*(x0 + x1)/2 + u*u*x1, y = (1 - u)*(1 - u)*y0 + 2*(1 - u)*u*((y0 + y1)/2 + sag) + u*u*y1, c = BULB[(i + k) % BULB.length], tw = .55 + .45*Math.sin(t*3 + i*1.7 + k);
      g.globalAlpha = .35*tw; g.fillStyle = c; g.beginPath(); g.arc(x, y + 3, 7, 0, TAU); g.fill(); g.globalAlpha = 1; g.beginPath(); g.ellipse(x, y + 3, 2.6, 3.4, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); } };
  const post = (g, t, x, y, i) => { g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(x, y + 2, 9, 3, 0, 0, TAU); g.fill();
    g.fillStyle = '#5a3a1a'; g.strokeStyle = INK; g.lineWidth = 2; g.fillRect(x - 2.5, y - 44, 5, 46); g.strokeRect(x - 2.5, y - 44, 5, 46);
    const fl = .7 + .3*Math.sin(t*5 + i*2.1); g.globalAlpha = .28*fl; g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(x, y - 52, 22, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(x - 7, y - 58); g.lineTo(x + 7, y - 58); g.lineTo(x + 8, y - 44); g.lineTo(x - 8, y - 44); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff6c8'; g.globalAlpha = fl; g.fillRect(x - 2.5, y - 55, 5, 8); g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(x - 5, y - 61, 10, 3); };
  const tree = (g, t, x, y) => { g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(x, y + 3, 30, 8, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.lineJoin = 'round';
    g.fillStyle = '#6b4520'; g.fillRect(x - 6, y - 14, 12, 16); g.strokeRect(x - 6, y - 14, 12, 16);
    for (let k = 0; k < 3; k++) { const w = 34 - k*8, yb = y - 10 - k*22; g.fillStyle = k % 2 ? '#0c7a4e' : '#015640'; g.beginPath(); g.moveTo(x - w, yb); g.lineTo(x, yb - 36); g.lineTo(x + w, yb); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(x - w + 4, yb - 2); g.quadraticCurveTo(x, yb - 9, x + w - 4, yb - 2); g.lineTo(x + w - 7, yb + 1); g.quadraticCurveTo(x, yb - 5, x - w + 7, yb + 1); g.closePath(); g.fill(); }
    for (let i = 0; i < 9; i++) { const a = i*2.4, r = 6 + (i % 4)*6, yy = y - 18 - (i % 4)*18 - (i > 4 ? 6 : 0), xx = x + Math.cos(a)*r*.9, c = BULB[i % BULB.length]; g.globalAlpha = .6 + .4*Math.sin(t*4 + i); g.fillStyle = c; g.beginPath(); g.arc(xx, yy, 3, 0, TAU); g.fill(); g.globalAlpha = 1; g.lineWidth = 1; g.stroke(); }
    const sy = y - 92, sp = 1 + .08*Math.sin(t*3); g.fillStyle = '#F9BF01'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? 4 : 10)*sp, a = -Math.PI/2 + i*Math.PI/5; g.lineTo(x + Math.cos(a)*r, sy + Math.sin(a)*r); } g.closePath(); g.fill(); g.stroke(); };
  const VILLAGE = {x:28.5*48, y:115.5*48};   // Frostpine Village bell (snow-world BELL)
  const village = (g, t) => { const x = VILLAGE.x, y = VILLAGE.y; g.save(); post(g, t, x - 95, y - 120, 7); post(g, t, x + 95, y - 120, 8); lights(g, t, x - 95, y - 170, x + 95, y - 170, 11, 22, 5); tree(g, t, x - 215, y - 10); tree(g, t, x + 215, y - 10); g.restore(); };
  let lastW = null;   /* the castle rooms have no W: remember the Kingdom's */
  const room = (f, kind, L) => { if (!f || !(f.w > 200)) return; L.push((g, t) => { if (!on(lastW)) return; g.save(); const n = Math.max(2, Math.round(f.w/220)); for (let i = 0; i < n; i++) { const x0 = 30 + (f.w - 60)*i/n, x1 = 30 + (f.w - 60)*(i + 1)/n; lights(g, t, x0, 24, x1, 24, 7, 16, i*2); } g.restore(); }); };
  const drawWorld = (g, t, W, onScreen) => { lastW = W; if (!on(W)) return; if (onScreen(VILLAGE.x, VILLAGE.y, 320)) village(g, t); if (!onScreen(FIRE.x, FIRE.y, 320)) return; const x = FIRE.x, y = FIRE.y; g.save();
    const P = [[x - 150, y - 70], [x + 150, y - 70], [x + 150, y + 110], [x - 150, y + 110]];
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; lights(g, t, a[0], a[1] - 50, b[0], b[1] - 50, 9, 18, i*3); }
    P.forEach((q, i) => post(g, t, q[0], q[1], i)); tree(g, t, x + 230, y - 40); g.restore(); };
  A.snowFestival = {NAME, DATES, on, inDates, adm, drawWorld, room, FIRE, VILLAGE};
})();
