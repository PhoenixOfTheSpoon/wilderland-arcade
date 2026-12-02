// Wilderland Arcade · Snow Kingdom · THE UNMAPPED · after the ending (snow-um-after.js) — A.snowUmAfter
// Load BEFORE snow-um-ending.js. What the ending leaves in the world, drawn from two saved flags (nothing here changes a save except S.plq):
//  - W.um.statue 'ink' | 'warm' | 'both' → THE KEEPER'S STATUE at Camp Cocoa (tile 55.9, 89.5, south-east of Old Pip's fire), a different statue per ending,
//    with a plaque you can read (S.plq = 1 the first time).
//  - W.um.skin 'keeper_ink' | 'keeper_warm' | 'keeper_both' → the colour of the lines your Quill leaves (snow-quill.js asks A.snowUmAfter.ink()).
//  - old friends: one visit in each of the 8 realms (S.vis {0..7}), +300 Frost Crystals each, title 'Friend of Eight Realms' for all eight.
//  - the world map gets a frame for the ending (mapFrame: drawn over the map screen, map data untouched).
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
// ---- old friends: after the ending, one short visit in each of the eight realms; what they say depends on the choice you made there ----
// [realm id, act, first choice key, who is there (narrator line), what they say for the first choice, for the other, coat colour]
const VIS = [
  ['glacier', 'a1', 'pip', 'Ilsa Marrow is coiling rope at the edge of the Shattered Glacier.', '“He reads me a page of the log every time I visit. He does the voices. He is terrible at mine.”', '“Quilla let me read the Guild copy. My name is in it eleven times. I counted. Then I counted again.”', '#6a8ab0'],
  ['aurora', 'a2', 'people', 'A bridge-keeper is hanging lanterns along the first sky bridge of the Aurora Highlands.', '“Nobody up here owns a map any more. We ask each other the way. It takes longer, and now we know each other’s names.”', '“The library is full of beds. The head librarian shushes people in their sleep.”', '#7a6ab0'],
  ['badlands', 'a3', 'homes', 'Tamsin is waxing the runners of her sled in the Frostfire Badlands.', '“Cinderhold has a chimney for every family again. I count them from the sled. I count them every time.”', '“They built the new houses facing the Emberglass. Nobody decided to. It is just where you want to look.”', '#b06a4a'],
  ['fjords', 'a4', 'quiet', 'Skipper Odalys Venn is mending a sail in the Drowned Fjords.', '“Hollow Isle is content. I sail past and I do not ring. That was the bargain, and I keep it.”', '“They gave the missing one a name of their own, since nobody knows the real one. They chose Wren. I think it is a good name.”', '#4a8a9a'],
  ['reaches', 'a5', 'boughs', 'Root-Warden Bryn Alder is checking knots under the Eldertree.', '“We have roped off the oldest bough. Children are allowed to hug it. One at a time. Gently.”', '“Three leaves now. THREE. Do not breathe on it.”', '#5a8a4a'],
  ['tundra', 'a6', 'camp', 'Herd-Mother Sunniva Orr is counting calves in the Long Quiet.', '“The herd came round the long way and found us anyway. They always know where the fire is.”', '“You can see the road from the hill. It is the first straight thing these plains have ever had. The calves race on it.”', '#9a8a5a'],
  ['oldk', 'a7', 'rest', 'Archivist Ilse Corvane is sitting on a fallen pillar in the Throneless City, writing.', '“I have catalogued the grass. Forty kinds. The empire never managed forty of anything that got along so well.”', '“People come to see the copied page, and they whisper. Nobody told them to whisper. I find that I approve.”', '#8a7a6a'],
  ['starfall', 'a8', 'open', 'Stargazer Odile Marrow has her telescope pointed the wrong way round in the Starfall Wastes, on purpose.', '“It is evening here now. I had forgotten evening. It has colours I did not write down the first time.”', '“The hour in the crystal ticks, if you hold it to your ear. I do not do it often. Only when I miss it.”', '#6a5a9a']];
const vpc = {};
const vspot = i => { if (vpc[i]) return vpc[i]; const C = X.C, m = C.FR.MARKS.find(q => q.id == 'f_' + VIS[i][0] + '0'); if (!m) return null; const x0 = m.x + 4, y0 = m.y + 6, good = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!C.open(x + a, y + b)) return false; return true; };
  for (let r = 0; r <= 16; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(x0 + a, y0 + b)) return vpc[i] = {x:(x0 + a + .5)*X.TS, y:(y0 + b + .5)*X.TS}; } const s = C.snap(x0, y0); return vpc[i] = {x:(s.x + .5)*X.TS, y:(s.y + .5)*X.TS}; };
const vdone = i => !!(X.S.vis && X.S.vis[i]), vleft = () => X && kind() ? VIS.filter((v, i) => !vdone(i)).length : 0;
const SPK = i => { const UA = window.Arcade.snowUmArt; return UA && UA.FRIENDS && UA.FRIENDS[i] ? [UA.FRIENDS[i].n, 'umf' + i] : X.NAR; };
const visit = i => { const v = VIS[i], first = ((X.U.ch || {})[v[1]] || v[2]) == v[2]; X.scene([[...X.NAR, v[3], ''], [...SPK(i), first ? v[4] : v[5], ''], [...SPK(i), '“Safe roads, Keeper.”', '']], () => { X.S.vis = X.S.vis || {}; X.S.vis[i] = 1; X.C.give({frost:300, xp:300}); const n = 8 - vleft(); if (n >= 8) { X.W.titles = X.W.titles || {}; X.W.titles['Friend of Eight Realms'] = 1; X.C.say('All eight realms visited. New title: Friend of Eight Realms', 5); } else X.C.say('Old friends visited: ' + n + ' / 8', 2.6); X.C.save(); }, vspot(i)); };
// ---- the world map wears the ending: a frame round the map (drawing only; the map itself is not changed) ----
const mapFrame = (g, VW, TY) => { const k = kind(); if (!k) return; const S = Math.min(VW - 40, 640 - TY - 96), x = VW/2 - S/2, y = TY + 70; g.save(); g.lineJoin = 'round';
  if (k == 'ink') { g.strokeStyle = '#10182e'; g.lineWidth = 5; g.strokeRect(x - 5, y - 5, S + 10, S + 10); g.lineWidth = 1.5; g.strokeRect(x - 9, y - 9, S + 18, S + 18); g.fillStyle = '#10182e'; for (const [cx, cy] of [[x - 8, y - 8], [x + S + 8, y - 8], [x - 8, y + S + 8], [x + S + 8, y + S + 8]]) { g.beginPath(); g.moveTo(cx, cy - 7); g.lineTo(cx + 7, cy); g.lineTo(cx, cy + 7); g.lineTo(cx - 7, cy); g.closePath(); g.fill(); } }
  else if (k == 'warm') { g.strokeStyle = '#b5541c'; g.lineWidth = 2.5; g.setLineDash([10, 7, 3, 7]); g.strokeRect(x - 6, y - 6, S + 12, S + 12); g.setLineDash([]); g.lineWidth = 1.5; for (const [cx, cy, a] of [[x - 6, y - 6, 0], [x + S + 6, y - 6, 1], [x + S + 6, y + S + 6, 2], [x - 6, y + S + 6, 3]]) { g.beginPath(); g.arc(cx, cy, 9, a*Math.PI/2 + Math.PI/2, a*Math.PI/2 + Math.PI*2); g.stroke(); } }
  else { g.strokeStyle = '#10182e'; g.lineWidth = 4; g.strokeRect(x - 5, y - 5, S + 10, S + 10); g.strokeStyle = '#2f6a8a'; g.lineWidth = 1.6; g.setLineDash([3, 4]); g.strokeRect(x - 9, y - 9, S + 18, S + 18); g.setLineDash([]); }
  g.font = '800 11px ' + (A.font || 'sans-serif'); g.textAlign = 'center'; const tx = 'Keeper’s map · ' + PLQ[k][0], tw = g.measureText(tx).width + 18; g.fillStyle = '#fbf7ec'; g.fillRect(VW/2 - tw/2, y + S - 22, tw, 16); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1; g.strokeRect(VW/2 - tw/2, y + S - 22, tw, 16); g.fillStyle = '#3a2a1a'; g.fillText(tx, VW/2, y + S - 10); g.textAlign = 'left'; g.restore(); };
A.snowUmAfter = {
  bind:ctx => { X = ctx; },
  ink:() => (X && X.U.skin && INK[X.U.skin]) || null,
  at:() => X ? pos() : null, kind,
  things:L => { const k = kind(); if (!k) return; const a = pos(); L.push({x:a.x, y:a.y + 34, n:'Read the plaque', f:() => { X.C.talk([['', 'snow', 'THE KEEPER’S STATUE (' + PLQ[k][0] + '). ' + PLQ[k][1], '']], () => { if (!X.S.plq) { X.S.plq = 1; X.C.save(); } }); }});
    for (let i = 0; i < VIS.length; i++) { if (vdone(i)) continue; const q = vspot(i); if (q) L.push({x:q.x, y:q.y + 30, n:'❕ An old friend', f:() => visit(i)}); } },
  left:vleft, mapFrame,
  target:() => { if (!kind()) return null; for (let i = 0; i < VIS.length; i++) if (!vdone(i)) { const q = vspot(i); if (q) return {x:q.x, y:q.y, n:'📜'}; } return null; },
  drawWorld:(g, t) => { const k = kind(); if (!k) return; A.snowUmAfter.drawFriends(g, t); const a = pos(); if (!X.C.onScreen(a.x, a.y, 160)) return; g.save(); g.translate(a.x, a.y); statue(g, k, t); g.restore(); },
  drawFriends:(g, t) => { if (!kind()) return; for (let i = 0; i < VIS.length; i++) { if (vdone(i)) continue; const q = vspot(i); if (q && X.C.onScreen(q.x, q.y, 80)) { const UA = window.Arcade.snowUmArt; if (UA && UA.friend) { if (g) { g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(q.x, q.y + 12, 16, 5, 0, 0, 7); g.fill(); UA.friend(g, q.x, q.y - 12, i, t || 0, .72); } else X.C.kid(q.x, q.y, VIS[i][6]); } else X.C.kid(q.x, q.y, VIS[i][6]); } } },
  adm:{set:k => { if (X) { X.U.statue = k; X.U.skin = 'keeper_' + k; } return kind(); }, spots:() => VIS.map((v, i) => vspot(i)), state:() => X ? {statue:X.U.statue, skin:X.U.skin, ink:A.snowUmAfter.ink(), at:pos(), plq:X.S.plq, left:vleft(), vis:{...(X.S.vis || {})}} : null}};
})();
