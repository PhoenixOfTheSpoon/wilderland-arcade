// Wilderland Arcade · BOUNCE UP: SKYWARD (bounce-rpg.js). Loaded only when Skyward is picked (bounce-mode.js). Plan: specs/bounce-skyward.md.
// G1a: the shell only. It proves the lazy load, the way back to Classic, and that nothing of Classic is written from here.
// Rules held in every Skyward file: never call stat('bounceBest'), never snap {v:1}, never touch gdata outside gdata.bounce.sky, no emojis.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const TAU = Math.PI*2, INK = '#121313', NAME = 'Sprig';   /* the hero's name: one constant (MORNING-REPORT question 107) */
const mount = (host, api, nav) => {
  const {c, g, w, h} = A.canvas(host, 480, 560); c.style.touchAction = 'none'; let t = 0;
  const BTN = {x:w/2 - 110, y:h - 96, w:220, h:48};
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*w/r.width, y:(e.clientY - r.top)*h/r.height}; };
  const back = () => nav && nav.classic && nav.classic();
  const down = e => { const q = pt(e); if (q.x > BTN.x && q.x < BTN.x + BTN.w && q.y > BTN.y && q.y < BTN.y + BTN.h) back(); }; c.addEventListener('pointerdown', down);
  const offK = A.keys(e => { if (e.type == 'keydown' && e.key == 'Backspace') back(); });
  const rr = (x, y, w2, h2, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w2, h2, r); else g.rect(x, y, w2, h2); };
  const offL = A.loop(dt => { t += dt;
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#64CDF5'); sky.addColorStop(1, '#bfe6ff'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const by = h*.5 + Math.abs(Math.sin(t*2.2))*-46;
    g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = '#fff'; rr(w/2 - 50, h*.5 + 22, 100, 14, 7); g.fill(); g.stroke();
    g.fillStyle = '#3fa45c'; rr(w/2 - 17, by - 20, 34, 36, 14); g.fill(); g.stroke(); g.fillStyle = '#e3d86a'; rr(w/2 - 10, by - 3, 20, 13, 6); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(w/2 - 6, by - 9, 2.2, 0, TAU); g.arc(w/2 + 6, by - 9, 2.2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(w/2 - 3, by - 3); g.lineTo(w/2 + 3, by - 3); g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 30px ' + A.font; g.fillText('SKYWARD', w/2, 90); g.font = '700 15px ' + A.font; g.fillText(NAME + ' is getting ready. The sky is still being built.', w/2, 122);
    g.fillStyle = '#F9BF01'; rr(BTN.x, BTN.y, BTN.w, BTN.h, 14); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '800 17px ' + A.font; g.fillText('Play Classic', w/2, BTN.y + 30); });
  return () => { offK(); offL(); c.removeEventListener('pointerdown', down); };
};
A.bounceSky = {mount, NAME, v:'g1a'};
})();
