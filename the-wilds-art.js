// THE WILDS · art (the-wilds-art.js, part W1, build 25f). Everything is drawn in code: no image files, nothing copied.
// Style: thin even outlines (1.5 px), boxes before ovals, flat muted warm colours (ash, rust, ochre, bone) and ONE bright colour: lamp yellow. Deadpan faces: two dots and a line.
// Every figure is drawn with its feet at (0, 0), facing right; the engine flips it.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {};
  const INK = '#1d1a18', LAMP = '#f2c84b', TAU = Math.PI*2;
  const box = (g, x, y, w, h, fill) => { g.fillStyle = fill; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); };
  const face = (g, x, y) => { g.fillStyle = INK; g.fillRect(x, y, 1.6, 1.6); g.fillRect(x + 4, y, 1.6, 1.6); g.fillRect(x + 1, y + 3.4, 3.6, 1); };
  const pen = g => { g.lineWidth = 1.5; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };
  const LOOK = {none:['#8a7a66', '#6a5c4c'], warrior:['#a8553a', '#7a3a26'], archer:['#6f7f5a', '#4f5d40'], tank:['#8f979c', '#636b70'], mage:['#6a5a8a', '#4a3e66'], oda:['#7a6a5a', '#5a4c40']};
  // a person: legs, a box coat, arms that start inside the shoulder, a box head, and what marks the class
  const person = (g, look, t, walk, act) => { pen(g); const C = LOOK[look] || LOOK.none, s = walk ? Math.sin(t*10)*2.2 : 0, wide = look == 'tank' ? 3 : 0;
    box(g, -4 - s*.5, -7, 3.4, 7, '#3d3631'); box(g, 1 + s*.5, -7, 3.4, 7, '#3d3631');
    box(g, -6 - wide, -19, 12 + wide*2, 13, C[0]); g.fillStyle = C[1]; g.fillRect(-6 - wide, -10, 12 + wide*2, 3.5);
    box(g, -8 - wide, -18, 3, 8, C[0]);                                              // back arm
    box(g, -4.5, -28, 9, 9, '#d8c3a5'); face(g, -1, -25);
    if (look == 'warrior') { box(g, -5, -30, 10, 3, '#5a4c40'); }
    if (look == 'archer') { g.fillStyle = C[1]; g.beginPath(); g.moveTo(-5.5, -27); g.lineTo(0, -34); g.lineTo(5.5, -27); g.closePath(); g.fill(); g.stroke(); }
    if (look == 'tank') { box(g, -6, -31, 12, 4, '#636b70'); }
    if (look == 'mage') { g.fillStyle = C[1]; g.beginPath(); g.moveTo(-6, -27); g.lineTo(-2, -39); g.lineTo(6, -27); g.closePath(); g.fill(); g.stroke(); }
    if (look == 'oda') { box(g, -6, -30, 12, 2.5, '#3d3631'); box(g, -3.5, -34, 7, 4, '#3d3631'); }
    const sw = act > 0 ? (1 - act)*2.4 - 1.2 : 0;                                    // front arm, and what it holds
    g.save(); g.translate(6 + wide, -17); g.rotate(sw); box(g, -1.5, 0, 3, 8, C[0]);
    if (look == 'warrior') { box(g, -1, 6, 2, -16, '#cfd3d6'); box(g, -3, 5.5, 6, 1.8, '#5a4c40'); }
    else if (look == 'archer') { g.beginPath(); g.arc(3, 4, 9, -1.2, 1.2); g.stroke(); g.beginPath(); g.moveTo(3 + Math.cos(-1.2)*9, 4 + Math.sin(-1.2)*9); g.lineTo(3 + Math.cos(1.2)*9, 4 + Math.sin(1.2)*9); g.stroke(); }
    else if (look == 'tank') { box(g, 0, -2, 7, 12, '#8f979c'); g.fillStyle = LAMP; g.fillRect(2.5, 2.5, 2, 2); }
    else if (look == 'mage') { box(g, -.8, 7, 1.6, -18, '#5a4c40'); g.fillStyle = LAMP; g.beginPath(); g.arc(0, -12, 2.6, 0, TAU); g.fill(); g.stroke(); }
    else if (look == 'none') { box(g, -1, 6, 2, -11, '#9a8a78'); }
    g.restore(); };
  // the Walker's lamp: carried at the hip by everyone who is the hero
  const lamp = (g, t) => { pen(g); box(g, -11.5, -14, 5, 7, '#5a4c40'); g.fillStyle = LAMP; g.fillRect(-10.2, -12.6, 2.4, 4.2); g.globalAlpha = .22 + .05*Math.sin(t*7); g.beginPath(); g.arc(-9, -10.5, 9, 0, TAU); g.fill(); g.globalAlpha = 1; };
  const dog = (g, t) => { pen(g); const wag = Math.sin(t*9)*2; box(g, -9, -9, 16, 7, '#8a6a4a'); box(g, -8, -2, 2.6, 2.4, '#6a5038'); box(g, 3.5, -2, 2.6, 2.4, '#6a5038'); box(g, 5, -14, 7, 7, '#8a6a4a'); g.fillStyle = INK; g.fillRect(9, -11.5, 1.6, 1.6); box(g, 11.5, -10, 3, 2.4, '#6a5038'); g.beginPath(); g.moveTo(-9, -8); g.lineTo(-13, -12 + wag); g.stroke(); g.beginPath(); g.moveTo(5.5, -14); g.lineTo(6.5, -17.5); g.lineTo(8.5, -14); g.closePath(); g.fillStyle = '#6a5038'; g.fill(); g.stroke(); };
  // the wizard cat (25l): a box cat sitting up, a tall hat with one lamp-yellow star, a small staff. He is the mage teacher.
  const cat = (g, t) => { pen(g); const sw = Math.sin(t*2.2)*2.5; g.beginPath(); g.moveTo(-7, -3); g.quadraticCurveTo(-16, -4, -14 + sw*.4, -14); g.stroke(); box(g, -7, -13, 13, 13, '#6f6a66'); g.fillStyle = '#8c857d'; g.fillRect(-3, -9, 6, 9); box(g, -6, -2.4, 3.4, 2.4, '#5f5750'); box(g, 2, -2.4, 3.4, 2.4, '#5f5750'); box(g, -6, -23, 12, 10, '#6f6a66');
    g.fillStyle = INK; g.fillRect(-2.6, -19.5, 1.7, 2.2); g.fillRect(2.2, -19.5, 1.7, 2.2); g.fillRect(-.4, -16.6, 1.8, 1.2); g.beginPath(); g.moveTo(-3, -15.4); g.lineTo(-7.5, -16.2); g.moveTo(-3, -14.6); g.lineTo(-7.5, -14); g.moveTo(4, -15.4); g.lineTo(8.5, -16.2); g.moveTo(4, -14.6); g.lineTo(8.5, -14); g.lineWidth = .8; g.stroke(); pen(g);
    g.fillStyle = '#4a3e66'; g.beginPath(); g.moveTo(-8.5, -22.5); g.lineTo(8.5, -22.5); g.lineTo(6, -24.5); g.lineTo(1.5 + sw*.3, -39); g.lineTo(-6, -24.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = LAMP; g.fillRect(-1.2, -30, 2.6, 2.6);
    box(g, 9.6, -25, 1.6, 25, '#5a4c40'); g.fillStyle = LAMP; g.beginPath(); g.arc(10.4, -27.5, 2.6, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = .2 + .06*Math.sin(t*6); g.beginPath(); g.arc(10.4, -27.5, 8, 0, TAU); g.fill(); g.globalAlpha = 1; };
  const door = (g, label) => { pen(g); box(g, -13, -44, 26, 44, '#5a4c40'); box(g, -10, -41, 20, 41, '#7a5a3a'); g.fillStyle = LAMP; g.fillRect(5, -21, 2.4, 2.4); g.fillStyle = 'rgba(29,26,24,.25)'; g.fillRect(-10, -22, 20, 1.2); };
  // the inside of a room: a back wall with boards, shelves of jars, a window, a rug
  const roomBack = (g, w, h, t) => { g.fillStyle = '#4a4039'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a4c40'; g.fillRect(0, 40, w, 112); g.strokeStyle = 'rgba(29,26,24,.3)'; g.lineWidth = 1; for (let x = 30; x < w; x += 44) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 152); g.stroke(); }
    g.fillStyle = '#6a5a48'; g.fillRect(0, 152, w, 118); g.strokeStyle = 'rgba(29,26,24,.28)'; for (const y of [176, 204, 232, 258]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } pen(g);
    for (const sy of [72, 104]) { box(g, 230, sy, 150, 4, '#3d3631'); for (let i = 0; i < 6; i++) { const jx = 238 + i*23, jh = 9 + (i*7 + sy) % 8; box(g, jx, sy - jh, 10, jh, i % 3 == 0 ? '#8f8479' : i % 3 == 1 ? '#6f7f5a' : '#a8553a'); if ((i + sy) % 4 == 0) { g.fillStyle = LAMP; g.fillRect(jx + 3.5, sy - jh + 3, 3, 3); } } }
    box(g, 120, 62, 46, 40, '#77706a'); g.fillStyle = '#a9937c'; g.fillRect(123, 65, 40, 34); g.beginPath(); g.moveTo(143, 62); g.lineTo(143, 102); g.moveTo(120, 82); g.lineTo(166, 82); g.stroke();
    box(g, 270, 196, 130, 44, '#7a3a26'); g.strokeStyle = LAMP; g.lineWidth = 1; g.strokeRect(277, 202, 116, 32); pen(g);
    box(g, 416, 118, 36, 34, '#3d3631'); g.fillStyle = '#d9853a'; g.globalAlpha = .7 + .2*Math.sin(t*8); g.fillRect(424, 132, 20, 18); g.globalAlpha = 1; };
  const FOE = {
    husk:(g, t, e) => { pen(g); const s = Math.sin(t*5 + e.ph)*1.6; box(g, -4 - s*.4, -7, 3.2, 7, '#4a4541'); box(g, 1 + s*.4, -7, 3.2, 7, '#4a4541'); g.fillStyle = '#77706a'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-7, -20); g.lineTo(7, -20); g.lineTo(6, -8); g.lineTo(3, -5); g.lineTo(0, -8); g.lineTo(-3, -5); g.closePath(); g.fill(); g.stroke(); box(g, 5, -19, 3, 10, '#77706a'); box(g, -8, -19, 3, 9, '#77706a'); box(g, -4.5, -29, 9, 9, '#8c857d'); g.fillStyle = INK; g.fillRect(-2.5, -26, 2.2, 2.6); g.fillRect(1.6, -26, 2.2, 2.6); },
    moth:(g, t, e) => { pen(g); const f = Math.sin(t*16 + e.ph)*.55; for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.rotate(-f); g.fillStyle = '#8f8479'; g.beginPath(); g.moveTo(1.5, -8); g.lineTo(14, -15); g.lineTo(12, -6); g.lineTo(6, -3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#6f655c'; g.beginPath(); g.moveTo(1.5, -6); g.lineTo(9, -2); g.lineTo(5, 2); g.closePath(); g.fill(); g.stroke(); g.restore(); } box(g, -2, -11, 4, 11, '#4a4541'); g.fillStyle = LAMP; g.fillRect(-1.4, -9.6, 1.2, 1.2); g.fillRect(.4, -9.6, 1.2, 1.2); g.beginPath(); g.moveTo(-1, -11); g.lineTo(-3.5, -15); g.moveTo(1, -11); g.lineTo(3.5, -15); g.stroke(); },
    hound:(g, t, e) => { pen(g); const run = e.mode == 'run' ? Math.sin(t*22)*2.4 : 0, tele = e.mode == 'tele'; box(g, -11 - run*.4, -6, 3, 6, '#3d3631'); box(g, -6 + run*.4, -6, 3, 6, '#3d3631'); box(g, 4 - run*.4, -6, 3, 6, '#3d3631'); box(g, 9 + run*.4, -6, 3, 6, '#3d3631'); box(g, -13, -14, 26, 9, tele ? '#a8553a' : '#5f5750'); g.fillStyle = '#4a4541'; g.fillRect(-13, -8, 26, 2.6); box(g, 10, -19, 9, 8, '#5f5750'); box(g, 17, -15, 6, 4, '#4a4541'); g.fillStyle = tele ? LAMP : INK; g.fillRect(14, -17, 2, 2); g.beginPath(); g.moveTo(11, -19); g.lineTo(12.5, -23); g.lineTo(14.5, -19); g.closePath(); g.fillStyle = '#4a4541'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-13, -13); g.lineTo(-18, -17); g.stroke(); }};
  const fire = (g, t, lit) => { pen(g); box(g, -9, -3, 18, 3, '#4a4541'); box(g, -6, -5, 12, 2.4, '#5a4c40'); if (lit) { for (let i = 0; i < 3; i++) { const h = 9 + Math.sin(t*9 + i*2)*3; g.fillStyle = i == 1 ? LAMP : '#d9853a'; g.beginPath(); g.moveTo(-5 + i*3.5, -5); g.lineTo(-3.2 + i*3.5, -5 - h); g.lineTo(-1.4 + i*3.5, -5); g.closePath(); g.fill(); g.stroke(); } } };
  const gate = (g, label) => { pen(g); box(g, -2, -34, 4, 34, '#5a4c40'); box(g, -26, -34, 52, 13, '#b9a88e'); g.fillStyle = INK; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.fillText(label, 0, -25, 48); };
  // backgrounds: far shapes with a little parallax, drawn in screen space
  const backdrop = (g, area, camX, camY, w, h, t) => { if (area.inside) return roomBack(g, w, h, t); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, area.sky[0]); gr.addColorStop(1, area.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,36,33,.22)'; for (let i = 0; i < 9; i++) { const x = ((i*190 - camX*.25) % (w + 240) + w + 240) % (w + 240) - 120, bh = 40 + (i*37) % 60; if (area.view == 'flat') { g.fillRect(x, 150 - bh, 70, bh); g.fillRect(x + 22, 150 - bh - 14, 10, 14); } else { g.fillRect(x, h - 60 - bh - camY*.1, 26, bh + 200); g.fillRect(x - 30, h - 62 - bh - camY*.1, 86, 9); } }
    if (area.view == 'flat') { g.fillStyle = '#7d7268'; g.fillRect(0, 150, w, 120); g.fillStyle = '#8a7e72'; g.fillRect(0, 150, w, 6); g.strokeStyle = 'rgba(29,26,24,.35)'; g.lineWidth = 1; for (const y of [188, 216, 244]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let i = 0; i < 14; i++) { const x = ((i*46 - camX) % (w + 46) + w + 46) % (w + 46) - 23; g.fillStyle = 'rgba(29,26,24,.25)'; g.fillRect(x, 246, 26, 3); }
      for (let i = 0; i < 5; i++) { const x = ((i*420 + 140 - camX) % 2100 + 2100) % 2100 - 60; pen(g); g.fillStyle = '#4a4541'; g.fillRect(x, 96, 3, 56); g.strokeRect(x, 96, 3, 56); g.fillRect(x - 5, 90, 13, 8); g.strokeRect(x - 5, 90, 13, 8); } } };
  const solid = (g, x, y, w, h) => { pen(g); g.fillStyle = '#6a625b'; g.fillRect(x, y, w, h); g.fillStyle = '#857a70'; g.fillRect(x, y, w, 6); g.strokeRect(x, y, w, h); g.fillStyle = 'rgba(29,26,24,.2)'; for (let i = 14; i < w - 6; i += 34) g.fillRect(x + i, y + 12, 10, 3); };
  const plank = (g, x, y, w, moving) => { pen(g); g.fillStyle = moving ? '#a8553a' : '#8a6a4a'; g.fillRect(x, y, w, 6); g.strokeRect(x, y, w, 6); g.beginPath(); for (let i = 12; i < w; i += 14) { g.moveTo(x + i, y); g.lineTo(x + i, y + 6); } g.stroke(); };
  // the lamp is the only light: everything away from the hero dims
  const light = (g, x, y, w, h, r) => { const gr = g.createRadialGradient(x, y, r*.35, x, y, r); gr.addColorStop(0, 'rgba(20,16,14,0)'); gr.addColorStop(1, 'rgba(20,16,14,.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
  const heart = (g, x, y, f) => { pen(g); g.lineWidth = 1.2; g.fillStyle = f >= 1 ? '#c8553a' : f > 0 ? '#d9a08a' : 'rgba(29,26,24,.25)'; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x + 3, y); g.lineTo(x + 5, y + 2); g.lineTo(x + 7, y); g.lineTo(x + 10, y + 3); g.lineTo(x + 5, y + 9); g.closePath(); g.fill(); g.stroke(); };
  W.art = {INK, LAMP, person, lamp, dog, cat, door, FOE, fire, gate, backdrop, solid, plank, light, heart, box, pen};
})();
