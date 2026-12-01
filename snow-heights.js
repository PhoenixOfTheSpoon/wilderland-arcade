// Wilderland Arcade · Snow Kingdom · HEIGHTS (snow-heights.js): jumping, and (next parts) raised structures you jump onto.
// PLAN (Jonah, Dec 1: "add some sort of 3d aspect to the game (like structures and stuff) not the player and jump to get up there"):
//   part 1 (this file, 18n): JUMP. The / key or the Jump chip in the bar. A short hop with a shadow. Looks only: it changes no fight numbers.
//   part 2: height levels (ground / 1 / 2): structures with a drawn front face and a walkable top; jump up one level at a time, walk or drop off edges.
//   part 3: the first structures (camp crates and ledges, watchtower tops, the castle wall walk, Frontier rock shelves with small rewards).
//   part 4: high ground in fights (throws reach a bit further; ground enemies can't reach you, shooters and flyers can). Enemies do not climb. No fall damage.
// Nothing here is saved: you always load standing on the ground.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, V0 = 330, GRAV = 1100;   // apex ≈ 50 px, about 0.6 s in the air
A.snowHeights = C => { const {p} = C; let z = 0, vz = 0, air = false, jumps = 0;
  const can = () => !air && !(p.roll > 0) && !C.busy();
  const jump = () => { if (!can()) return false; air = true; vz = V0; jumps++; C.tone(420, .07, 'triangle', .035); return true; };
  const tick = dt => { if (!air) return; z += vz*dt; vz -= GRAV*dt; if (z <= 0) { z = 0; vz = 0; air = false; C.splat(p.x, p.y + 12, 3, '#ffffff'); C.tone(180, .05, 'sine', .03); } };
  const key = k => { if (k == '/') { jump(); return true; } return false; };
  // the player's sprite is lifted by z and a shadow stays on the ground (the entry in the draw list marked me:1)
  const wrap = (ents, g) => { if (!air) return; const e = ents.find(q => q.me); if (!e) return; const d0 = e.d; e.d = () => { const k = 1 - Math.min(.5, z/110); g.fillStyle = 'rgba(40,60,90,.28)'; g.beginPath(); g.ellipse(p.x, p.y + 16, 20*k, 7*k, 0, 0, TAU); g.fill(); g.save(); g.translate(0, -z); try { d0(); } finally { g.restore(); } }; };
  return {jump, tick, key, wrap, z:() => z, air:() => air, reset:() => { z = 0; vz = 0; air = false; }, adm:{state:() => ({z:+z.toFixed(1), air, jumps, can:can()}), jump:() => jump()}}; };
})();
