// Wilderland Arcade · SUGAR SIEGE evil faces (sugar-faces.js, 29e). Jonah, Dec 9 (from the kids' suggestions): "evil faces on the bad guys".
// Every vegetable in the Broccoli Army gets narrowed, glowing red eyes, thick angry brows and a grin with two fangs. Bosses get a bigger version.
// Only the drawing changes: no enemy is stronger, faster or worth more. sugar-siege.js calls SS.evilFace / SS.evilBossFace and falls back to the old eyes.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
// one face. (x, ey) = between the eyes; s = size (1 for most, .62 for a Little Mushroom). The Lettuce Healer smirks instead of grinning.
SS.evilFace = (g, x, ey, s, t, e) => { const heal = e && e.k == 'lettuce', glow = .75 + .25*Math.sin(t*5 + (e ? (e.x + e.y)*.05 : 0));
  for (const sd of [-1, 1]) { g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(x + sd*3*s, ey, 2.5*s, 1.6*s, sd*.4, 0, TAU); g.fill();   // narrowed eyes, tilted in
    g.fillStyle = 'rgba(220,16,42,' + glow + ')'; g.beginPath(); g.arc(x + sd*2.6*s, ey + .2*s, 1.15*s, 0, TAU); g.fill();
    g.fillStyle = '#2a0010'; g.fillRect(x + sd*2.6*s - .3*s, ey - .9*s, .6*s, 2.2*s); }   // slit pupil
  g.strokeStyle = '#14204a'; g.lineWidth = 1.7*s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6.2*s, ey - 3.8*s); g.lineTo(x - 1*s, ey - 1.5*s); g.moveTo(x + 6.2*s, ey - 3.8*s); g.lineTo(x + 1*s, ey - 1.5*s); g.stroke();   // V brows
  g.fillStyle = '#3a0618'; g.beginPath();
  if (heal) { g.moveTo(x - 3*s, ey + 3.4*s); g.quadraticCurveTo(x + 1*s, ey + 4.6*s, x + 3.6*s, ey + 2.4*s); g.quadraticCurveTo(x + 1*s, ey + 3.6*s, x - 3*s, ey + 3.4*s); g.fill(); return; }   // a sly smirk
  g.moveTo(x - 3.8*s, ey + 2.8*s); g.quadraticCurveTo(x, ey + 7*s, x + 3.8*s, ey + 2.8*s); g.quadraticCurveTo(x, ey + 4.4*s, x - 3.8*s, ey + 2.8*s); g.fill();   // the grin
  g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd*2.4*s, ey + 3.6*s); g.lineTo(x + sd*1.3*s, ey + 3.9*s); g.lineTo(x + sd*1.9*s, ey + 5.3*s); g.closePath(); g.fill(); } };   // two fangs
// a boss face: the same idea, bigger, with a row of teeth. r = the boss's radius, s2 its face size.
SS.evilBossFace = (g, x, ey, r, s2, t) => { const glow = .7 + .3*Math.sin(t*4);
  for (const ox of [-r*.3, r*.3]) { const sd = ox < 0 ? -1 : 1; g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(x + ox, ey, 4.4*s2, 2.8*s2, sd*.4, 0, TAU); g.fill();
    g.fillStyle = 'rgba(230,20,40,' + glow + ')'; g.beginPath(); g.arc(x + ox - sd*.6*s2, ey + .4*s2, 2.1*s2, 0, TAU); g.fill(); g.fillStyle = '#2a0010'; g.fillRect(x + ox - sd*.6*s2 - .5*s2, ey - 1.6*s2, 1*s2, 4*s2); }
  g.strokeStyle = '#14204a'; g.lineWidth = 2.6*s2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r*.55, ey - 7*s2); g.lineTo(x - r*.1, ey - 3*s2); g.moveTo(x + r*.55, ey - 7*s2); g.lineTo(x + r*.1, ey - 3*s2); g.stroke();
  const w = Math.max(7*s2, r*.42), my = ey + 6*s2; g.fillStyle = '#3a0618'; g.beginPath(); g.moveTo(x - w, my); g.quadraticCurveTo(x, my + 9*s2, x + w, my); g.quadraticCurveTo(x, my + 3*s2, x - w, my); g.fill();
  g.fillStyle = '#ffffff'; const n = 5; for (let i = 0; i < n; i++) { const tx = x - w*.75 + (w*1.5)*i/(n - 1), dip = 1 - Math.abs(i - (n - 1)/2)/((n - 1)/2); g.beginPath(); g.moveTo(tx - 1.6*s2, my + 1.4*s2 + dip*1.6*s2); g.lineTo(tx + 1.6*s2, my + 1.4*s2 + dip*1.6*s2); g.lineTo(tx, my + 4*s2 + dip*2*s2); g.closePath(); g.fill(); } };
})();
