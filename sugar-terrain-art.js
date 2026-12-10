// Wilderland Arcade · SUGAR SIEGE TERRAIN, the look (sugar-terrain-art.js, stage 2). Rules live in sugar-terrain.js.
// Painted ONCE into sugar-ground.js's hidden canvas (it repaints only when a tile changes), so the new ground costs nothing per frame.
// Per frame, only three small things: footprints on frosting snow (at most 160, fading), a gloss on hard toffee, and slow ripples on chocolate.
// Also: the "Ground guide" rows in the pause panel (the kinds of ground on this map and what each does).
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2, A = SS.terrArt = {};
  const GROVE = 8, BOG = 9, SNOW = 10, HILL = 11, CHOC = 12, SAND = 13, BRAM = 14, CRYS = 15, STUMP = 16;
  const SPR = ['#ff5f9e', '#ffe066', '#7ad8ff', '#9fe07a', '#c08aff', '#ffffff', '#ff9a3c'];
  // each tile's base colours: [main, shade]
  const BASE = {8:['#f9d3e2', '#eebacd'], 9:['#c98a44', '#a8682a'], 10:['#f6f9ff', '#dde7f7'], 11:['#b8ec9e', '#88cc72'], 12:['#5a2e14', '#3e1d0a'], 13:['#ffe8b0', '#f4d48a'], 14:['#cfe8b6', '#b4d498'], 15:['#f1c6ef', '#c98ad8'], 16:['#f9d3e2', '#eebacd']};
  A.paint = (c, o, K) => { const {L, GW, GH, TS} = o, {at, hash, noise, mix} = K;
    let any = false; for (let i = 0; i < GW*GH; i++) if (L.T[i] >= 8) { any = true; break; } if (!any) return;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = at(x, y); if (v < 8 || !BASE[v]) continue; const px = x*TS, py = y*TS, B = BASE[v], h = hash(x + 31, y + 17), n = noise(x/2.6, y/2.6);
      c.fillStyle = mix(B[0], B[1], n*.7); c.fillRect(px, py, TS + 1, TS + 1);
      if (v == GROVE || v == STUMP) {   // grove floor: soft pink with dropped wrappers and a few sprinkles
        for (let k = 0; k < 2; k++) if (hash(x + k*7, y + 3) < .45) { c.save(); c.translate(px + 6 + hash(x, y + k*11)*20, py + 6 + hash(x + k*13, y)*20); c.rotate(hash(x + k, y + k)*TAU); c.fillStyle = SPR[Math.floor(hash(x + k*3, y + 9)*SPR.length)]; c.fillRect(-3.5, -2, 7, 4); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-3.5, -2, 2, 4); c.restore(); }
        for (let k = 0; k < 3; k++) { c.fillStyle = SPR[Math.floor(hash(x + k, y + 40)*SPR.length)]; c.fillRect(px + hash(x + k*5, y)*28, py + hash(x, y + k*5)*28, 2.2, 1.2); }
        if (v == STUMP) { const cx = px + TS/2, cy = py + TS/2 + 3; c.fillStyle = '#c28a52'; c.beginPath(); c.ellipse(cx, cy, 8, 5, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a5a2a'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = '#e2b47a'; c.beginPath(); c.ellipse(cx, cy, 4.5, 2.6, 0, 0, TAU); c.stroke(); c.fillStyle = SPR[Math.floor(h*SPR.length)]; c.fillRect(cx + 5, cy - 9, 2, 7); } }
      else if (v == BOG) {   // caramel: darker pools and a few bubble rings
        if (h < .6) { c.fillStyle = 'rgba(120,60,20,.32)'; c.beginPath(); c.ellipse(px + 6 + h*22, py + 8 + hash(x, y)*16, 4 + h*9, 3 + h*4, h*3, 0, TAU); c.fill(); }
        c.strokeStyle = 'rgba(255,220,160,.55)'; c.lineWidth = 1; for (let k = 0; k < 2; k++) { c.beginPath(); c.arc(px + 6 + hash(x + k*9, y)*22, py + 6 + hash(x, y + k*9)*22, 1.6 + k, 0, TAU); c.stroke(); }
        c.fillStyle = 'rgba(255,230,190,.35)'; c.fillRect(px + 4 + h*10, py + 5, 8, 1.6); }
      else if (v == SNOW) {   // frosting: soft drifts and sparkles
        c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(px + 8 + h*14, py + 10 + hash(x, y)*10, 9, 4, 0, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) if (hash(x + k, y + k*2) < .5) { const sx = px + hash(x + k*7, y)*28, sy = py + hash(x, y + k*7)*28; c.fillRect(sx - 2, sy - .5, 4, 1); c.fillRect(sx - .5, sy - 2, 1, 4); } }
      else if (v == HILL) {   // gumdrop hill: a rounded dome with a sugar-dusted top and a shaded foot
        const top = mix(B[0], '#ffffff', .35), foot = mix(B[1], '#2a5a2a', .2); c.fillStyle = foot; c.fillRect(px, py, TS + 1, TS + 1); c.save(); c.beginPath(); c.rect(px - 2, py - 2, TS + 4, TS + 4); c.clip(); for (let k = 0; k < 2; k++) { const cx = px + TS*(.3 + hash(x + k*17, y)*.4), cy = py + TS*(.35 + hash(x, y + k*17)*.35), rr = TS*(.42 + hash(x + k, y + k)*.2); const gr = c.createRadialGradient(cx - rr*.25, cy - rr*.35, 1, cx, cy, rr); gr.addColorStop(0, top); gr.addColorStop(.65, B[0]); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.fill(); } c.restore();
        c.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 4; k++) c.fillRect(px + 8 + hash(x + k, y)*14, py + 6 + hash(x, y + k)*10, 1.3, 1.3); }
      else if (v == CHOC) {   // chocolate: dark with a lighter swirl in the middle, banks where it meets land
        c.fillStyle = mix(B[0], '#a8683a', .25); c.beginPath(); c.ellipse(px + TS/2, py + TS/2, TS*.32, TS*.18, n*3, 0, TAU); c.fill();
        for (const [dx, dy, rx, ry, w, hh] of [[0, -1, px, py, TS, 3], [0, 1, px, py + TS - 3, TS, 3], [-1, 0, px, py, 3, TS], [1, 0, px + TS - 3, py, 3, TS]]) { const nv = at(x + dx, y + dy); if (nv == -1 || nv == CHOC || nv == 2 || nv == 3) continue; c.fillStyle = '#2a1206'; c.fillRect(rx, ry, w, hh); } }
      else if (v == SAND) {   // sprinkle sand: pale with lots of tiny sprinkles
        for (let k = 0; k < 9; k++) { c.save(); c.translate(px + hash(x + k*3, y + 1)*30, py + hash(x + 1, y + k*3)*30); c.rotate(hash(x + k, y)*TAU); c.fillStyle = SPR[(k + Math.floor(h*7)) % SPR.length]; c.fillRect(-2, -.7, 4, 1.4); c.restore(); } }
      else if (v == BRAM) {   // licorice brambles: black curling vines with red tips
        c.strokeStyle = '#1e1418'; c.lineWidth = 2.2; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const sx = px + 3 + hash(x + k, y + 5)*26, sy = py + 4 + hash(x + 5, y + k)*24; c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx + 8, sy - 6, sx + 10, sy + 6, sx + 16*(hash(x, y + k) - .3), sy + 10); c.stroke(); c.fillStyle = '#e8304a'; c.beginPath(); c.arc(sx, sy, 1.6, 0, TAU); c.fill(); }
        c.strokeStyle = '#1e1418'; c.lineWidth = 1; for (let k = 0; k < 4; k++) { const sx = px + hash(x + k*2, y)*30, sy = py + hash(x, y + k*2)*30; c.beginPath(); c.moveTo(sx - 2, sy - 2); c.lineTo(sx + 2, sy + 2); c.stroke(); } c.lineCap = 'butt'; }
      else if (v == CRYS) {   // candy crystal: a shadow and two or three bright facets with a shine
        c.fillStyle = 'rgba(60,20,60,.25)'; c.beginPath(); c.ellipse(px + TS/2, py + TS - 5, TS*.42, 4, 0, 0, TAU); c.fill();
        const cols = [['#ff8ad8', '#ffc2ee'], ['#7ad8ff', '#c8f0ff'], ['#c08aff', '#e4ccff']], cc = cols[Math.floor(h*3)];
        const nk = 2 + (h < .5 ? 1 : 0); for (let k = 0; k < nk; k++) { const bx = px + 6 + k*(20/nk) + hash(x + k, y)*6, bh = 9 + hash(x, y + k)*18, bw = 6 + hash(x + k, y + k)*3; c.fillStyle = cc[0]; c.beginPath(); c.moveTo(bx - bw/2, py + TS - 5); c.lineTo(bx - bw/2, py + TS - 5 - bh); c.lineTo(bx, py + TS - 9 - bh); c.lineTo(bx + bw/2, py + TS - 5 - bh); c.lineTo(bx + bw/2, py + TS - 5); c.closePath(); c.fill(); c.strokeStyle = '#7a2a6a'; c.lineWidth = 1; c.stroke(); c.fillStyle = cc[1]; c.fillRect(bx - bw/2 + 1, py + TS - 4 - bh, 2, bh - 3); } } }
    // clear edges between kinds, so the field reads at a glance
    c.strokeStyle = 'rgba(70,30,50,.35)'; c.lineWidth = 1.4; c.beginPath();
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = at(x, y); if (v < 8) continue; const px = x*TS, py = y*TS, kind = q => q == STUMP ? GROVE : q;
      if (at(x + 1, y) != -1 && kind(at(x + 1, y)) != kind(v) && at(x + 1, y) != 3) { c.moveTo(px + TS, py); c.lineTo(px + TS, py + TS); }
      if (at(x - 1, y) != -1 && kind(at(x - 1, y)) != kind(v) && at(x - 1, y) < 8 && at(x - 1, y) != 3) { c.moveTo(px, py); c.lineTo(px, py + TS); }
      if (at(x, y + 1) != -1 && kind(at(x, y + 1)) != kind(v) && at(x, y + 1) != 3) { c.moveTo(px, py + TS); c.lineTo(px + TS, py + TS); }
      if (at(x, y - 1) != -1 && kind(at(x, y - 1)) != kind(v) && at(x, y - 1) < 8 && at(x, y - 1) != 3) { c.moveTo(px, py); c.lineTo(px + TS, py); } }
    c.stroke(); };
  // per frame: snow tracks, hard toffee, chocolate ripples (skipped on 'low effects')
  A.frame = (g, o) => { const {L, GW, TS} = o, t = o.t || 0; if (!L) return;
    if (L.tracks && L.tracks.length) { g.fillStyle = 'rgba(150,170,200,.55)'; for (const k of L.tracks) { const age = t - k.t; if (age > 6) continue; g.globalAlpha = Math.max(0, 1 - age/6)*.8; g.beginPath(); g.ellipse(k.x - 2, k.y + 3, 1.6, 2.4, 0, 0, TAU); g.ellipse(k.x + 2, k.y + 1, 1.6, 2.4, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; L.tracks = L.tracks.filter(k => t - k.t <= 6); }
    if (L.hard) { for (const i in L.hard) { if (L.hard[i] <= t) { delete L.hard[i]; continue; } const x = (+i) % GW, y = Math.floor(+i/GW), px = x*TS, py = y*TS, left = L.hard[i] - t; g.fillStyle = 'rgba(255,200,120,' + (left < 3 ? .25*left/3 + .1 : .35) + ')'; g.fillRect(px, py, TS, TS); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(px + 5, py + 5, TS - 16, 2); g.fillRect(px + 5, py + 9, 6, 2); } }
    if (!o.low) { let n = 0; g.strokeStyle = 'rgba(200,140,90,.35)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < L.T.length && n < 260; i++) { if (L.T[i] != CHOC) continue; n++; const x = i % GW, y = Math.floor(i/GW), ph = (t*10 + x*13 + y*5) % TS; g.moveTo(x*TS + 6, y*TS + ph); g.quadraticCurveTo(x*TS + 16, y*TS + ph - 4, x*TS + 26, y*TS + ph); } g.stroke(); } };
  // pause panel: the Ground guide (only the kinds on this map)
  A.row = (c, ui) => { const T = SS.terr, X = SS.X; if (!T || !X || !X.L) return; const seen = new Set(); for (const v of X.L.T) if (v >= 8 && T.RULE[v]) seen.add(v); if (!seen.size) return;
    c.append(ui.row('Ground guide', 'Tap any ground on the field to see what it does', []));
    for (const v of [...seen].sort((a, b) => a - b)) c.append(ui.row(T.RULE[v].n, T.RULE[v].tip, [])); };
})();
