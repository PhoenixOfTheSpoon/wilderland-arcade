// Wilderland Arcade · Snow Kingdom · THE UNMAPPED · after the ending (snow-um-after.js) — A.snowUmAfter
// Load BEFORE snow-um-ending.js. What the ending leaves in the world, drawn from two saved flags (nothing here changes a save except S.plq):
//  - W.um.statue 'ink' | 'warm' | 'both' → THE KEEPER'S STATUE at Camp Cocoa (tile 55.9, 89.5, south-east of Old Pip's fire), a different statue per ending,
//    with a plaque you can read (S.plq = 1 the first time).
//  - W.um.skin 'keeper_ink' | 'keeper_warm' | 'keeper_both' → the colour of the lines your Quill leaves (snow-quill.js asks A.snowUmAfter.ink()).
// House style: flat shapes, dark outline, no emojis. The statue is of the player's mapmaker (a small figure with a quill), never of either hand.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const AT = [55.9, 89.5];
const INK = {keeper_ink:'#10182e', keeper_warm:'#b5541c', keeper_both:'#2f6a8a'};
const PLQ = {
  ink:['THE FINISHED MAP', 'The plaque reads: “THE KEEPER OF THE MAP, who drew the world to its edge and pressed hard.” The stone quill points straight down at a stone map. Every line on it is cut deep.'],
  warm:['THE OPEN MAP', 'The plaque reads: “THE KEEPER OF THE MAP, who left the edge in pencil.” The stone map at its feet is only half carved. Somebody has already scratched a small hill onto the blank half. Somebody else has added a duck.'],
  both:['THE SHARED PEN', 'The plaque reads: “THE KEEPER OF THE MAP, who held out the pen.” The statue is holding a stone quill out sideways, by one end. The mason has carved nothing at the other end. People leave a candle there anyway.']};
let X = null;   // {U, C, TS, S}
const kind = () => X && X.U.statue && PLQ[X.U.statue] ? X.U.statue : null;
const pos = () => ({x:AT[0]*X.TS, y:AT[1]*X.TS});
const STONE = '#b9b4a6', SHADE = '#8f8a7c', LINE = '#3a3428';
const statue = (g, k, t) => { g.lineJoin = 'round';
  g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(0, 12, 46, 11, 0, 0, TAU); g.fill();
  g.fillStyle = SHADE; g.strokeStyle = LINE; g.lineWidth = 2.5; g.beginPath(); g.rect(-38, -6, 76, 18); g.fill(); g.stroke();                 // plinth
  g.fillStyle = STONE; g.beginPath(); g.rect(-30, -22, 60, 16); g.fill(); g.stroke();
  g.fillStyle = '#d8c58a'; g.beginPath(); g.rect(-16, -2, 32, 9); g.fill(); g.lineWidth = 1.5; g.stroke(); g.fillStyle = LINE; g.fillRect(-11, 1, 22, 1.5); g.fillRect(-8, 4, 16, 1.5);   // plaque
  g.lineWidth = 2.5; g.fillStyle = STONE;
  g.beginPath(); g.moveTo(-13, -22); g.lineTo(-15, -50); g.quadraticCurveTo(0, -58, 15, -50); g.lineTo(13, -22); g.closePath(); g.fill(); g.stroke();   // coat
  g.beginPath(); g.arc(0, -64, 13, 0, TAU); g.fill(); g.stroke();                                                                               // head
  g.fillStyle = SHADE; g.beginPath(); g.moveTo(-14, -68); g.quadraticCurveTo(0, -86, 14, -68); g.closePath(); g.fill(); g.stroke();             // hat
  g.fillStyle = STONE; g.beginPath(); g.arc(0, -82, 4, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = LINE; g.lineWidth = 6; g.lineCap = 'round';
  if (k == 'ink') { g.beginPath(); g.moveTo(11, -46); g.lineTo(22, -36); g.stroke(); g.lineWidth = 2.5; g.fillStyle = STONE; g.beginPath(); g.moveTo(22, -40); g.lineTo(28, -62); g.lineTo(20, -58); g.lineTo(21, -24); g.closePath(); g.fill(); g.stroke();   // quill straight down
    g.fillStyle = STONE; g.beginPath(); g.moveTo(8, -22); g.lineTo(36, -22); g.lineTo(40, -14); g.lineTo(12, -14); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, -19); g.lineTo(24, -17); g.lineTo(34, -19); g.stroke(); }   // the finished stone map
  else if (k == 'warm') { g.beginPath(); g.moveTo(11, -46); g.lineTo(24, -52); g.stroke(); g.lineWidth = 2.5; g.fillStyle = STONE; g.beginPath(); g.moveTo(22, -52); g.lineTo(36, -70); g.lineTo(28, -70); g.lineTo(20, -50); g.closePath(); g.fill(); g.stroke();   // quill raised, not writing
    g.fillStyle = STONE; g.beginPath(); g.moveTo(8, -22); g.lineTo(36, -22); g.lineTo(40, -14); g.lineTo(12, -14); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, -19); g.lineTo(22, -17); g.stroke(); g.setLineDash([2, 3]); g.beginPath(); g.moveTo(25, -18); g.lineTo(36, -18); g.stroke(); g.setLineDash([]);   // half carved, half pencil
    g.fillStyle = 'rgba(255,200,80,' + (.75 + .25*Math.sin(t*8)) + ')'; g.beginPath(); g.ellipse(-28, -27, 2.5, 4.5, 0, 0, TAU); g.fill(); g.fillStyle = '#f2e8d0'; g.fillRect(-30, -24, 4, 5); }   // a lantern candle
  else { g.beginPath(); g.moveTo(11, -46); g.lineTo(26, -46); g.stroke(); g.lineWidth = 2.5; g.fillStyle = STONE; g.beginPath(); g.moveTo(24, -49); g.lineTo(50, -50); g.lineTo(50, -44); g.lineTo(24, -43); g.closePath(); g.fill(); g.stroke();   // quill held out sideways by one end
    g.fillStyle = 'rgba(255,200,80,' + (.75 + .25*Math.sin(t*8)) + ')'; g.beginPath(); g.ellipse(52, -27, 2.5, 4.5, 0, 0, TAU); g.fill(); g.fillStyle = '#f2e8d0'; g.fillRect(50, -24, 4, 5); }   // the candle people leave at the empty end
  g.lineCap = 'butt'; g.strokeStyle = LINE; g.lineWidth = 6; g.beginPath(); g.moveTo(-11, -46); g.lineTo(-17, -32); g.stroke(); };
A.snowUmAfter = {
  bind:ctx => { X = ctx; },
  ink:() => (X && X.U.skin && INK[X.U.skin]) || null,
  at:() => X ? pos() : null, kind,
  things:L => { const k = kind(); if (!k) return; const a = pos(); L.push({x:a.x, y:a.y + 34, n:'Read the plaque', f:() => { X.C.talk([['', 'snow', 'THE KEEPER’S STATUE (' + PLQ[k][0] + '). ' + PLQ[k][1], '']], () => { if (!X.S.plq) { X.S.plq = 1; X.C.save(); } }); }}); },
  drawWorld:(g, t) => { const k = kind(); if (!k) return; const a = pos(); if (!X.C.onScreen(a.x, a.y, 160)) return; g.save(); g.translate(a.x, a.y); statue(g, k, t); g.restore(); },
  adm:{set:k => { if (X) { X.U.statue = k; X.U.skin = 'keeper_' + k; } return kind(); }, state:() => X ? {statue:X.U.statue, skin:X.U.skin, ink:A.snowUmAfter.ink(), at:pos(), plq:X.S.plq} : null}};
})();
