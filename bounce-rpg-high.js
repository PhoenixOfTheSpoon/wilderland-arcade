// Wilderland Arcade · BOUNCE UP: SKYWARD · THE HIGH SKY (bounce-rpg-high.js, build 26u). Jonah: "please expand up to at least 5,000 meters".
// Opens zones 4 to 6: Rainbow Rapids (2,500 to 3,500 m), Thunder Peaks (3,500 to 4,500 m), The Kite Kingdom (4,500 to 5,600 m).
// This file gives each of them its own three enemies (same places and counts as everywhere else; they move like the beetle, the gnat and the burr, and the zone sets their level).
// No new rules: clouds, nests, waystones, stomping and levels all work as below. Names and colours are proposals. Boxes before ovals, thin outlines, nothing floating without wings.
(function(){
'use strict';
const A = window.Arcade, COMBAT = A && A.bounceCombat, BW = A && A.bounceWindy; if (!A || !COMBAT || !BW) return;
const INK = '#121313', FAM = COMBAT.FAM;
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); };
const eyes = (g, x, y) => { g.fillStyle = INK; g.fillRect(x - 5, y, 3, 3); g.fillRect(x + 3, y, 3, 3); };
// a walker: a boxy body on four short legs, with a mark on its back
const walker = (a, b, mark) => g => { g.lineWidth = 2; g.strokeStyle = INK; for (const x of [9, 15, 23, 29]) box(g, x, 28, 3, 6, b); box(g, 6, 12, 28, 17, a); g.fillStyle = b; g.fillRect(7, 24, 26, 4); mark(g); eyes(g, 20, 18); };
// a flyer: a small box with two wings that are clearly wings
const flyer = (a, b, wing) => g => { g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = wing; for (const [x, dx] of [[11, -9], [29, 9]]) { g.beginPath(); g.moveTo(x, 13); g.lineTo(x + dx, 6); g.lineTo(x + dx, 20); g.closePath(); g.fill(); g.stroke(); } box(g, 11, 10, 18, 16, a); g.fillStyle = b; g.fillRect(12, 21, 16, 4); eyes(g, 20, 15); };
// a spiky thing that sits still: a box with points on every side (do not stomp it)
const spiky = (a, b) => g => { g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = b; for (const [x, y, dx, dy] of [[20, 9, 0, -8], [20, 29, 0, 7], [9, 19, -8, 0], [31, 19, 8, 0], [11, 11, -6, -6], [29, 11, 6, -6], [11, 27, -6, 6], [29, 27, 6, 6]]) { g.beginPath(); g.moveTo(x - (dy ? 4 : 0), y - (dx ? 4 : 0)); g.lineTo(x + dx, y + dy); g.lineTo(x + (dy ? 4 : 0), y + (dx ? 4 : 0)); g.closePath(); g.fill(); g.stroke(); } box(g, 9, 9, 22, 20, a); eyes(g, 20, 17); };
const stripe = cols => g => { cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(8 + i*5, 13, 5, 6); }); };
const bolt = c => g => { g.fillStyle = c; g.beginPath(); g.moveTo(22, 12); g.lineTo(15, 20); g.lineTo(20, 20); g.lineTo(17, 27); g.lineTo(26, 18); g.lineTo(21, 18); g.closePath(); g.fill(); g.stroke(); };
const bow = c => g => { g.fillStyle = c; g.beginPath(); g.moveTo(20, 9); g.lineTo(13, 4); g.lineTo(13, 13); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(20, 9); g.lineTo(27, 4); g.lineTo(27, 13); g.closePath(); g.fill(); g.stroke(); };
Object.assign(FAM, {
  // Rainbow Rapids
  prism:{n:'Prism Beetle', r:14, stomp:1, mv:'beetle', col:['#e8e2f2', '#b9a8d6'], art:walker('#e8e2f2', '#b9a8d6', stripe(['#e0523a', '#e9b93a', '#6fb36a', '#4aa3df', '#8a6ad0']))},
  mist:{n:'Mist Gnat', r:12, stomp:1, fly:1, mv:'gnat', col:['#bfe0f2', '#7fb0cc'], art:flyer('#bfe0f2', '#7fb0cc', '#fbf6ea')},
  shard:{n:'Glass Burr', r:14, stomp:0, mv:'burr', col:['#a8e0e0', '#5fa8b0'], art:spiky('#a8e0e0', '#5fa8b0')},
  // Thunder Peaks
  storm:{n:'Storm Beetle', r:14, stomp:1, mv:'beetle', col:['#6a7088', '#454a60'], art:walker('#6a7088', '#454a60', bolt('#f2c84b'))},
  spark:{n:'Spark Gnat', r:12, stomp:1, fly:1, mv:'gnat', col:['#f2c84b', '#b98a1e'], art:flyer('#f2c84b', '#b98a1e', '#fff3c4')},
  flint:{n:'Flint Burr', r:14, stomp:0, mv:'burr', col:['#5a5a62', '#34343a'], art:spiky('#5a5a62', '#34343a')},
  // The Kite Kingdom
  ribbon:{n:'Ribbon Beetle', r:14, stomp:1, mv:'beetle', col:['#e6a66a', '#b06a3a'], art:walker('#e6a66a', '#b06a3a', bow('#d2452f'))},
  paper:{n:'Paper Gnat', r:12, stomp:1, fly:1, mv:'gnat', col:['#fbf6ea', '#c8bfa8'], art:flyer('#fbf6ea', '#c8bfa8', '#e0523a')},
  knot:{n:'Knot Burr', r:14, stomp:0, mv:'burr', col:['#b06a3a', '#7a4424'], art:spiky('#b06a3a', '#7a4424')}});
const MAP = [[2500, 3500, {beetle:'prism', gnat:'mist', burr:'shard'}], [3500, 4500, {beetle:'storm', gnat:'spark', burr:'flint'}], [4500, 5600, {beetle:'ribbon', gnat:'paper', burr:'knot'}]];
const kind0 = BW.kind;
BW.kind = (ck, base) => { const m = ck.cy*56 + 28; for (const [a, b, t] of MAP) if (m >= a && m < b) return t[base] || base; return kind0(ck, base); };
A.bounceHigh = {MAP, v:'26u'};
})();
