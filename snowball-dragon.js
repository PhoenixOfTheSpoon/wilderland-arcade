// Wilderland Arcade · SNOWBALL SHOWDOWN · THE FROST DRAGON's drawing (snowball-dragon.js, build 25d). Jonah Dec 7: "REDRAW THE DRAGON BOSS ... a long neck, a head with a
// snout and horns, a body with legs, a tail, and wings with bones and a membrane". ONLY the look: size, hitbox (85 px round B.x, B.y), movement, phases and attacks are
// untouched in games-more3.js. Everything is drawn inside that 85 px circle. B.col stays the body colour; the eye is red from phase 2 on. One light: top left.
(() => {
  const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#14204a';
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v*k))); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; };
  const path = (g, pts, close) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length == 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); } if (close) g.closePath(); };
  const fs = (g, fill) => { g.fillStyle = fill; g.fill(); g.stroke(); };
  // a wing: shoulder → elbow → wrist, three finger bones, a scalloped membrane between the finger tips and back to the body
  const wing = (g, sx, sy, dir, lift, memb, bone, sp, up) => { sp = sp || 1; up = up || 0; const ex = sx + dir*20*sp, ey = sy - 30 - up - lift*.6, wx = sx + dir*50*sp, wy = sy - 44 - up - lift, tips = [[sx + dir*80*sp, sy - 20 - up - lift*.5], [sx + dir*66*sp, sy + 2 - up*.6 - lift*.2], [sx + dir*44*sp, sy + 12 - up*.3]];
    path(g, [[sx, sy], [ex, ey], [wx, wy], [tips[0][0], tips[0][1]], [(tips[0][0] + tips[1][0])/2 - dir*6, (tips[0][1] + tips[1][1])/2 - 8, tips[1][0], tips[1][1]], [(tips[1][0] + tips[2][0])/2 - dir*5, (tips[1][1] + tips[2][1])/2 - 7, tips[2][0], tips[2][1]], [sx + dir*24, sy + 2, sx + dir*8, sy + 8]], true); fs(g, memb);
    g.lineWidth = 3.5; g.strokeStyle = bone; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(wx, wy); for (const tp of tips) { g.moveTo(wx, wy); g.lineTo(tp[0], tp[1]); } g.stroke();
    g.lineWidth = 2.5; g.strokeStyle = INK; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(wx - 3, wy + 2); g.lineTo(wx + dir*2, wy - 10); g.lineTo(wx + 4, wy + 1); g.closePath(); g.fill(); g.stroke(); };
  A.frostDragon = (g, B, t) => { const col = B.col || '#9fe8ff', dark = shade(col, .78), deep = shade(col, .6), lite = '#eefbff', fl = Math.sin(t*6)*.5, lift = fl*22, breathe = Math.sin(t*2.2)*1.2;
    g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 2.5; g.strokeStyle = INK;
    wing(g, 2, -14, -1, lift, deep, shade(col, .5), .42, 14);                                                                      // far wing, in shadow
    path(g, [[34, -2], [58, -14, 70, -10], [80, -8, 84, -20], [82, -4, 70, 4], [56, 12, 36, 12]], true); fs(g, dark);        // tail
    path(g, [[84, -20], [78, -30], [74, -18]], true); fs(g, lite);                                                         // tail spade
    for (const [hx, hy] of [[26, 10], [-18, 12]]) { path(g, [[hx - 9, hy], [hx - 11, hy + 22], [hx - 14, hy + 30], [hx + 8, hy + 30], [hx + 7, hy + 20], [hx + 10, hy]], true); fs(g, dark); g.fillStyle = lite; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(hx - 13 + k*7, hy + 30); g.lineTo(hx - 10 + k*7, hy + 37); g.lineTo(hx - 7 + k*7, hy + 30); g.closePath(); g.fill(); g.stroke(); } }   // legs and claws
    path(g, [[-30, -8], [-24, -24, 0, -22 + breathe], [26, -22, 38, -8], [44, 6, 30, 16], [8, 24, -16, 20], [-34, 16, -30, -8]], true); fs(g, col);   // body
    path(g, [[-28, 4], [-14, 18, 8, 20], [24, 20, 34, 12], [20, 26, 0, 25], [-20, 24, -28, 4]], true); fs(g, lite);            // belly plates
    g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-18 + k*12, 12 + (k == 0 ? 0 : 5)); g.lineTo(-16 + k*12, 23); g.stroke(); } g.lineWidth = 2.5;
    for (let k = 0; k < 5; k++) { const bx = -14 + k*11, by = -22 + Math.abs(k - 2)*1.5; path(g, [[bx - 4, by + 2], [bx, by - 8], [bx + 4, by + 2]], true); fs(g, lite); }   // back spines
    path(g, [[-22, -16], [-40, -40, -56, -30], [-64, -24, -62, -12], [-56, -4], [-52, -14, -46, -18], [-36, -22, -28, 2]], true); fs(g, col);   // the long neck
    g.lineWidth = 1.5; for (const [a, b2, c, d] of [[-33, -27, -39, -19], [-43, -33, -47, -23], [-53, -30, -54, -19]]) { g.beginPath(); g.moveTo(a, b2); g.lineTo(c, d); g.stroke(); } g.lineWidth = 2.5;
    path(g, [[-66, -22], [-54, -22], [-48, -10], [-52, 2], [-64, 6], [-80, 12], [-84, 6], [-78, -2], [-70, -8]], true); fs(g, col);   // head: skull, long snout
    path(g, [[-64, 6], [-80, 12], [-76, 16], [-60, 12], [-52, 2]], true); fs(g, dark);                                         // lower jaw
    g.fillStyle = lite; for (const tx of [-76, -70, -64]) { g.beginPath(); g.moveTo(tx, 9 - (tx + 76)*.25); g.lineTo(tx + 2, 14 - (tx + 76)*.25); g.lineTo(tx + 4, 8 - (tx + 76)*.25); g.closePath(); g.fill(); g.stroke(); }   // teeth
    path(g, [[-56, -22], [-44, -40, -38, -36], [-46, -30, -50, -18]], true); fs(g, lite); path(g, [[-64, -22], [-58, -42, -52, -42], [-56, -32, -57, -21]], true); fs(g, lite);   // two horns, swept back
    g.fillStyle = INK; g.beginPath(); g.arc(-80, 5, 1.6, 0, TAU); g.fill();                                                   // nostril
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-68, -12); g.lineTo(-58, -14); g.lineTo(-60, -6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = B.ph >= 2 ? '#FF4539' : INK; g.beginPath(); g.arc(-62, -10.5, 2.6, 0, TAU); g.fill();   // the eye: red from phase 2
    wing(g, 6, -14, 1, lift, '#7fd0f0', shade(col, .62)); };                                                               // near wing, in the light
})();
