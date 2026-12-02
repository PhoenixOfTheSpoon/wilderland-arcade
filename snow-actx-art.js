// Wilderland Arcade · Snow Kingdom · ACT X · art (snow-actx-art.js) — A.snowActXArt
// Dumpling in colour for the open world. He is a leopard gecko, the Little King: SIDE VIEW, LYING FLAT, never standing. Palette copied from his saga
// drawing (snow-saga-story.js drawGeckoRaw): body #efe2a2, dark spots and tail bands #1e1e24, belly #fbf6e4, far legs #d8cc90.
//   gecko(g, t, mood)  drawn at the origin, head to the LEFT, about 430 px long (scale it where you draw it). mood 0 Fed (sleepy blinks, a small
//                      smile) · 1 Peckish (tapping his claws) · 2 Hungry (staring, wide eye, a drop on his chin) · 3 STARVING (mouth open, tongue out).
//   curl(g, t)         the same gecko curled up asleep (after the act).
//   mapFrame(g, VW, TY) each landmark he has bitten, drawn on the world-map screen as a labelled bite mark down the right-hand side
//                      (drawing only; the names come from A.snowActXFull.bitesNow(); nothing on the map is changed).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const BODY = '#efe2a2', DARK = '#1e1e24', BELLY = '#fbf6e4', FAR = '#d8cc90', INK = '#3a2a1a', EYE = '#f2a82e';
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const ell = (g, x, y, rx, ry, a) => { g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, TAU); g.fill(); };
const gecko = (g, t, mood) => { mood = mood | 0; const br = Math.sin(t*1.6)*1.5; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(20,16,12,.18)'; ell(g, 70, 34, 230, 16);
  for (let i = 0; i < 11; i++) { const u = i/10, tx = 156 + i*15, ty = 8 - u*u*30 + Math.sin(t*1.3 + i*.5)*4*u; g.fillStyle = i % 2 ? DARK : BODY; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(tx, ty, 21 - i*1.7, 0, TAU); g.fill(); g.stroke(); }   // the fat banded tail
  g.fillStyle = FAR; g.strokeStyle = INK; g.lineWidth = 2; for (const [lx, d] of [[-2, -1], [118, 1]]) { g.beginPath(); g.moveTo(lx, 14); g.lineTo(lx + d*30, 32); g.lineTo(lx + d*44, 30); g.lineTo(lx + d*12, 8); g.closePath(); g.fill(); g.stroke(); }                      // far legs
  g.fillStyle = BODY; g.lineWidth = 2.5; g.beginPath(); g.ellipse(60, 4 - br*.3, 106, 27 + br, 0, 0, TAU); g.fill(); g.stroke();                               // body, flat on his belly
  g.save(); g.beginPath(); g.ellipse(60, 4 - br*.3, 104, 25 + br, 0, 0, TAU); g.clip(); g.fillStyle = BELLY; ell(g, 62, 26, 96, 13); g.fillStyle = DARK; for (const [sx, sy, r] of [[10, -10, 7], [36, 2, 9], [66, -12, 8], [94, 0, 9], [124, -9, 7], [146, 6, 6], [52, -18, 5], [108, -18, 5], [-14, 2, 6]]) dot(g, sx, sy, r); g.restore();
  const tap = mood == 1 ? Math.max(0, Math.sin(t*9))*7 : 0;                                                                                                // near legs; the front one taps when he is peckish
  g.fillStyle = BODY; for (const [lx, d, lift] of [[-12, -1, tap], [112, 1, 0]]) { g.beginPath(); g.moveTo(lx, 16); g.lineTo(lx + d*26, 36 - lift); g.lineTo(lx + d*46, 34 - lift); g.lineTo(lx + d*42, 42 - lift); g.lineTo(lx + d*8, 42); g.closePath(); g.fill(); g.stroke(); g.fillStyle = BELLY; for (let q = 0; q < 3; q++) dot(g, lx + d*(38 + q*4), 40 - lift, 2.6); g.fillStyle = BODY; }
  const open = mood == 3 ? 16 + Math.sin(t*5)*3 : 0;                                                                                                        // the head, chin on the ground
  g.fillStyle = BODY; g.beginPath(); g.moveTo(-28, -20); g.quadraticCurveTo(-80, -34, -122, -10 - open*.4); g.quadraticCurveTo(-132, 2 - open*.3, -118, 6 - open*.2); g.lineTo(-60, 10); g.lineTo(-28, 24); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-28, 24); g.lineTo(-60, 10); g.lineTo(-116, 8 + open); g.quadraticCurveTo(-110, 20 + open*.6, -70, 26 + open*.3); g.closePath(); g.fillStyle = BELLY; g.fill(); g.stroke();                                    // lower jaw
  if (open) { g.fillStyle = '#b8455a'; g.beginPath(); g.moveTo(-60, 11); g.lineTo(-114, 7 - open*.15); g.lineTo(-114, 8 + open*.9); g.closePath(); g.fill(); g.fillStyle = '#e88aa0'; g.beginPath(); g.ellipse(-96, 9 + open*.55, 20, 5, .1, 0, TAU); g.fill(); }
  g.fillStyle = DARK; for (const [sx, sy, r] of [[-52, -14, 5], [-70, -20, 4], [-40, 2, 4]]) dot(g, sx, sy, r);
  const blink = mood == 0 ? (Math.sin(t*.9) > .2 ? .25 : .6) : mood == 2 ? 1.25 : mood == 3 ? 1.1 : (Math.sin(t*.7) > .97 ? .1 : 1);                          // the eye: sleepy, wide, or blinking now and then
  g.fillStyle = EYE; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(-90, -12 - open*.3, 10, 9*Math.min(1.1, blink), 0, 0, TAU); g.fill(); g.stroke(); if (blink > .2) { g.fillStyle = DARK; g.fillRect(-91.5, -12 - open*.3 - 7*Math.min(1, blink), 3, 14*Math.min(1, blink)); }
  if (mood == 0) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(-104, 4, 9, .1*Math.PI, .7*Math.PI); g.stroke(); }                               // a small smile
  if (mood == 2) { g.fillStyle = 'rgba(160,220,255,.9)'; const u = (t*.6) % 1; g.beginPath(); g.ellipse(-112, 14 + u*16, 3, 4.5, 0, 0, TAU); g.fill(); }        // a drop on his chin
  g.restore(); };
const curl = (g, t) => { const br = Math.sin(t*1.1)*2; g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;
  g.fillStyle = BODY; g.beginPath(); g.ellipse(0, 0, 92 + br, 54 + br*.6, 0, 0, TAU); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.ellipse(0, 0, 90 + br, 52 + br*.6, 0, 0, TAU); g.clip(); g.fillStyle = DARK; for (const [sx, sy, r] of [[10, -22, 10], [44, 2, 9], [-8, 16, 8], [60, -26, 7], [24, 30, 6], [-30, -30, 6]]) dot(g, sx, sy, r); g.restore();
  for (let i = 0; i < 12; i++) { const u = i/11, a = .5 + u*2.5, r = 78 + u*8; g.fillStyle = i % 2 ? DARK : BODY; g.beginPath(); g.arc(Math.cos(a)*r, Math.sin(a)*r*.62 + 6, 17 - i*1.05, 0, TAU); g.fill(); g.stroke(); }   // the banded tail, wrapped right round to his nose
  g.fillStyle = BODY; g.beginPath(); g.ellipse(-64, -8, 40, 26, -.3, 0, TAU); g.fill(); g.stroke(); g.fillStyle = DARK; dot(g, -50, -22, 5); dot(g, -40, -6, 4);
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(-76, -12, 8, .15*Math.PI, .85*Math.PI); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(-92, 2, 7, .1*Math.PI, .7*Math.PI); g.stroke(); g.restore(); };   // a closed eye and a small smile
const mapFrame = (g, VW, TY) => { const F = A.snowActXFull, L = F && F.bitesNow ? F.bitesNow() : []; if (!L.length) return; const S = Math.min(VW - 40, 640 - TY - 96), x = VW/2 - S/2, y = TY + 70; g.save(); g.font = '800 10px ' + (A.font || 'sans-serif'); g.textAlign = 'right';
  L.forEach((n, i) => { const by = y + 60 + i*46, bx = x + S - 6; g.fillStyle = '#0d1630'; for (let k = -1; k <= 1; k++) dot(g, bx + 6, by + k*9, 8); const tx = 'bitten: ' + n.replace(/ \(.*\)$/, ''), tw = g.measureText(tx).width + 12; g.fillStyle = '#fbf7ec'; g.fillRect(bx - 14 - tw, by - 8, tw, 16); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(bx - 14 - tw, by - 8, tw, 16); g.fillStyle = INK; g.fillText(tx, bx - 20, by + 4); }); g.textAlign = 'left'; g.restore(); };
A.snowActXArt = {gecko, curl, mapFrame, PAL:{BODY, DARK, BELLY}};
})();
