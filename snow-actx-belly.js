/* Act X chapter 7 (and the chapter 8 fight): the belly's own floor and walls.
   A.snowActXBelly.draw(g, t, cv, RAD, TS, onScreen) paints every tile of the cave opaque,
   so the open world underneath (snow, paths, trees) no longer shows through.
   cv.grid = {ox, oy, seen, GW}: seen[] marks the tiles the player can walk on. */
(function () {
  const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
  const FLOOR = ['#d98a96', '#d27f8c', '#dc929d'], WALL = '#6e1e34', WALL2 = '#571427', RIM = '#f0b4bc', DARK = '#2a0a16';
  const h = (x, y) => { let n = (x*73856093) ^ (y*19349663); n = (n ^ (n >>> 13))*1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const draw = (g, t, cv, RAD, TS, onScreen) => {
    const G = cv.grid; if (!G) return false; const {ox, oy, seen, GW} = G, H = (GW - 1)/2, R2 = RAD + 2.6;
    const at = (x, y) => x >= 0 && y >= 0 && x < GW && y < GW && !!seen[y*GW + x];
    g.save();
    /* 1. solid backdrop: nothing of the world survives inside the circle */
    g.fillStyle = DARK; g.beginPath(); g.arc(cv.c.x, cv.c.y, (RAD + 3.4)*TS, 0, TAU); g.fill();
    g.beginPath(); g.arc(cv.c.x, cv.c.y, (RAD + 3.2)*TS, 0, TAU); g.clip();
    /* 2. tiles */
    for (let y = -2; y < GW + 2; y++) for (let x = -2; x < GW + 2; x++) {
      if (Math.hypot(x - H, y - H) > R2 + 1.5) continue; const px = (x + ox)*TS, py = (y + oy)*TS;
      if (onScreen && !onScreen(px + TS/2, py + TS/2, TS)) continue; const r = h(x + ox, y + oy);
      if (at(x, y)) { g.fillStyle = FLOOR[(r*3) | 0]; g.fillRect(px, py, TS + 1, TS + 1);
        if (r > .7) { g.strokeStyle = 'rgba(150,60,80,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(px + TS*.5, py + TS*(.2 + r*.4), TS*.34, .2, 2.6); g.stroke(); }
        else if (r < .12) { g.fillStyle = 'rgba(255,225,230,.4)'; g.beginPath(); g.ellipse(px + TS*.5, py + TS*.5, TS*.2, TS*.1, 0, 0, TAU); g.fill(); } }
      else { g.fillStyle = r > .5 ? WALL : WALL2; g.fillRect(px, py, TS + 1, TS + 1);
        g.fillStyle = 'rgba(30,6,14,.35)'; g.beginPath(); g.arc(px + TS*.5, py + TS*.55, TS*(.26 + r*.12), 0, TAU); g.fill(); } }
    /* 3. wall lips: a pale rim where a wall sits above floor, a shadow where floor sits under a wall */
    for (let y = -1; y < GW + 1; y++) for (let x = -1; x < GW + 1; x++) { if (!at(x, y)) continue; const px = (x + ox)*TS, py = (y + oy)*TS; if (onScreen && !onScreen(px + TS/2, py + TS/2, TS)) continue;
      if (!at(x, y - 1)) { g.fillStyle = 'rgba(60,12,28,.45)'; g.fillRect(px, py, TS + 1, TS*.28); g.fillStyle = RIM; g.fillRect(px, py - 3, TS + 1, 4); }
      if (!at(x, y + 1)) { g.fillStyle = RIM; g.fillRect(px, py + TS - 2, TS + 1, 3); }
      if (!at(x - 1, y)) { g.fillStyle = RIM; g.fillRect(px - 1, py, 3, TS + 1); }
      if (!at(x + 1, y)) { g.fillStyle = RIM; g.fillRect(px + TS - 2, py, 3, TS + 1); } }
    /* 4. a slow breathing shade and the dark edge of the stomach */
    const gr = g.createRadialGradient(cv.c.x, cv.c.y, (RAD - 6)*TS, cv.c.x, cv.c.y, (RAD + 3.2)*TS); gr.addColorStop(0, 'rgba(42,10,22,0)'); gr.addColorStop(.7, 'rgba(42,10,22,' + (.5 + .08*Math.sin(t*1.1)) + ')'); gr.addColorStop(1, 'rgba(42,10,22,1)');
    g.fillStyle = gr; g.fillRect(cv.c.x - (RAD + 4)*TS, cv.c.y - (RAD + 4)*TS, (2*RAD + 8)*TS, (2*RAD + 8)*TS);
    g.restore(); return true; };
  A.snowActXBelly = {draw};
})();
