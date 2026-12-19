// SUGAR SIEGE · the ground (sugar-ground.js, build 25j). Jonah: "make the graphics so much better", maps first. LOOK ONLY: no tile, path or number changes.
// What it draws instead of the old checkerboard: soft patches of grass, flowers and tufts, a visible worn ROAD along the army's route (L.path),
// water with banks and a lighter middle, bridges with planks, rails and a shadow, a paved yard at the Keep, and a soft shade at the map's edge.
// Everything static is painted ONCE into a hidden canvas and repainted only when a tile changes (rubble, the Potato Drill, floods), so it is cheaper per frame than before.
(() => {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, GR = SS.ground = {}, TAU = Math.PI*2;
  const G = 0, ROCK = 1, RIV = 2, BRG = 3, TREE = 4, CLIFF = 5, RUB = 6, KEEPT = 7;
  const rgb = h => { h = String(h || '#ffffff'); if (h[0] == 'r') { const m = h.match(/[\d.]+/g) || [255, 255, 255]; return [+m[0], +m[1], +m[2]]; } h = h.replace('#', ''); if (h.length == 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v)*k)).join(',') + ')'; };
  const hash = (x, y) => { let n = (x*374761393 + y*668265263) | 0; n = (n ^ (n >> 13))*1274126177 | 0; return ((n ^ (n >> 16)) >>> 0)/4294967296; };
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a)*sx + (c - a)*sy + (a - b - c + d)*sx*sy; };
  let cv = null, key = '', rivers = [];
  const sigOf = (L, n) => { let s = 0; const T = L.T; for (let i = 0; i < n; i++) s = (s*31 + T[i]) | 0; return s; };
  const paint = (c, o) => { const {L, GW, GH, TS, WW, WH} = o, LK = L.look || {}, ga = LK.a || '#ffe3ee', gb = LK.b || '#ffdbe9', wat = LK.water || '#6b3a1f', dots = LK.dots || ['#ff8ab8', '#9fe8ff', '#ffe066', '#b8f08a'];
    const at = (x, y) => x < 0 || y < 0 || x >= GW || y >= GH ? -1 : L.T[y*GW + x], wet = v => v == RIV || v == BRG || v == 12,   /* 12: chocolate river (sugar-terrain.js): bridges over it turn the right way */ dark = mix(gb, '#b07a4a', .2), lite = mix(ga, '#ffffff', .45);
    c.fillStyle = gb; c.fillRect(0, 0, WW, WH);
    // 1. grass in soft patches, a little darker in the hollows
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const n = noise(x/3.2, y/3.2)*.7 + noise(x/1.3 + 40, y/1.3)*.3; c.fillStyle = n > .5 ? mix(gb, lite, (n - .5)*1.2) : mix(gb, dark, (.5 - n)*1.1); c.fillRect(x*TS, y*TS, TS + 1, TS + 1); }
    // 2. the road the army takes
    const P = L.path, road = mix(gb, '#fff6e0', .6), edge = mix(gb, '#7a4a2a', .3), onRoad = (x, y) => !!(P && P.has(y*GW + x)) && at(x, y) != RIV && at(x, y) != BRG;
    if (P) for (const pass of [0, 1]) { c.fillStyle = pass ? road : edge; const r = pass ? 10.5 : 13.5; for (const i of P) { const x = i % GW, y = Math.floor(i/GW); if (!onRoad(x, y)) continue; const cx = (x + .5)*TS, cy = (y + .5)*TS; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); if (onRoad(x + 1, y) || wet(at(x + 1, y))) c.fillRect(cx, cy - r, TS, r*2); if (onRoad(x, y + 1) || wet(at(x, y + 1))) c.fillRect(cx - r, cy, r*2, TS); if (wet(at(x - 1, y))) c.fillRect(cx - TS/2, cy - r, TS/2, r*2); if (wet(at(x, y - 1))) c.fillRect(cx - r, cy - TS/2, r*2, TS/2); } }
    if (P) for (const i of P) { const x = i % GW, y = Math.floor(i/GW); if (!onRoad(x, y)) continue; const h = hash(x + 9, y + 4); if (h < .45) { c.fillStyle = mix(road, '#7a4a2a', .28); c.beginPath(); c.arc(x*TS + 8 + h*30, y*TS + 10 + hash(x, y + 77)*12, 1.6, 0, TAU); c.fill(); } }
    // 3. flowers and tufts on open grass
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = at(x, y); if ((v != G && v != KEEPT) || onRoad(x, y)) continue; const h = hash(x, y), px = x*TS, py = y*TS;
      if (h < .1) { const fx = px + 8 + hash(x + 1, y)*16, fy = py + 8 + hash(x, y + 1)*16, col = dots[Math.floor(h*10*dots.length) % dots.length]; c.fillStyle = col; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(fx + Math.cos(k*TAU/5)*2.6, fy + Math.sin(k*TAU/5)*2.6, 1.7, 0, TAU); c.fill(); } c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(fx, fy, 1.3, 0, TAU); c.fill(); }
      else if (h < .26) { c.strokeStyle = mix(gb, '#8a5a2a', .3); c.lineWidth = 1.2; const tx = px + 6 + hash(x + 3, y)*20, ty = py + 10 + hash(x, y + 3)*16; c.beginPath(); c.moveTo(tx - 3, ty); c.lineTo(tx - 4, ty - 5); c.moveTo(tx, ty); c.lineTo(tx, ty - 6.5); c.moveTo(tx + 3, ty); c.lineTo(tx + 4, ty - 5); c.stroke(); }
      else if (h < .32) { c.fillStyle = dots[Math.floor(h*100) % dots.length]; c.beginPath(); c.arc(px + 6 + hash(x + 5, y)*20, py + 6 + hash(x, y + 5)*20, 1.8, 0, TAU); c.fill(); } }
    // 4. water: a darker bank where it meets land, a lighter middle
    rivers = []; const bank = mix(wat, '#000000', .25), mid = mix(wat, '#ffffff', .14), shore = mix(gb, '#ffffff', .5);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = at(x, y); if (!wet(v)) continue; const px = x*TS, py = y*TS; c.fillStyle = wat; c.fillRect(px, py, TS + 1, TS + 1); c.fillStyle = mid; c.fillRect(px + 7, py + 7, TS - 14, TS - 14); if (v == RIV) rivers.push(x, y);
      const sides = [[0, -1, px, py, TS, 5, px, py - 2, TS, 2], [0, 1, px, py + TS - 5, TS, 5, px, py + TS, TS, 2], [-1, 0, px, py, 5, TS, px - 2, py, 2, TS], [1, 0, px + TS - 5, py, 5, TS, px + TS, py, 2, TS]];
      for (const s of sides) { const nv = at(x + s[0], y + s[1]); if (nv == -1 || wet(nv)) { if (wet(nv)) { c.fillStyle = mid; c.fillRect(s[0] ? (s[0] < 0 ? px : px + TS - 7) : px + 7, s[1] ? (s[1] < 0 ? py : py + TS - 7) : py + 7, s[0] ? 8 : TS - 14, s[1] ? 8 : TS - 14); } continue; } c.fillStyle = bank; c.fillRect(s[2], s[3], s[4], s[5]); c.fillStyle = shore; c.fillRect(s[6], s[7], s[8], s[9]); } }
    // 5. bridges: a shadow, planks across, two rails
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { if (at(x, y) != BRG) continue; const px = x*TS, py = y*TS, flowV = wet(at(x, y - 1)) || wet(at(x, y + 1)), wood = '#c8945a', woodD = '#8a5a2a', woodL = '#e2b47a';
      c.save(); c.translate(px + TS/2, py + TS/2); if (!flowV) c.rotate(Math.PI/2);   // drawn for a river running up and down: the bridge goes left to right
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-TS/2 - 1, -TS/2 + 6, TS + 2, TS - 6); c.fillStyle = wood; c.fillRect(-TS/2 - 1, -TS/2 + 3, TS + 2, TS - 8); c.strokeStyle = woodD; c.lineWidth = 1.2; for (let k = -TS/2 + 4; k < TS/2; k += 6.5) { c.beginPath(); c.moveTo(k, -TS/2 + 3); c.lineTo(k, TS/2 - 5); c.stroke(); }
      c.fillStyle = woodL; c.fillRect(-TS/2 - 1, -TS/2 + 3, TS + 2, 2.2); c.fillStyle = woodD; c.fillRect(-TS/2 - 1, -TS/2 + 1.5, TS + 2, 2.6); c.fillRect(-TS/2 - 1, TS/2 - 6.5, TS + 2, 2.6); c.restore(); }
    // 6. rubble, and the Keep's paved yard
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = at(x, y), px = x*TS, py = y*TS; if (v == RUB) { for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#d8a0c0' : '#b98aa6'; c.beginPath(); c.arc(px + 6 + hash(x + k, y)*20, py + 8 + hash(x, y + k)*16, 2.4 + hash(x + k, y + k)*1.6, 0, TAU); c.fill(); } }
      if (v == KEEPT) { c.fillStyle = mix(gb, '#ffffff', .45); c.fillRect(px + 1, py + 1, TS - 2, TS - 2); c.strokeStyle = mix(gb, '#7a4a2a', .22); c.lineWidth = 1; c.strokeRect(px + 1.5, py + 1.5, TS - 3, TS - 3); c.beginPath(); c.moveTo(px + TS/2, py + 2); c.lineTo(px + TS/2, py + TS - 2); c.stroke(); } }
    // 6b. the new ground (sugar-terrain-art.js): painted here, once, like everything above
    if (SS.terrArt) try { SS.terrArt.paint(c, o, {at, hash, noise, mix}); } catch (e) {}
    // 6c. 38j the drawn ground (sugar-pics.js): Jonah's textures and objects, painted over the above once they have loaded
    if (SS.pics) try { SS.pics.ground(c, o, {at, hash, noise, mix}); } catch (e) {}
    // 7. a soft shade round the edge of the map
    for (const [x0, y0, x1, y1, w, h] of [[0, 0, 0, 26, WW, 26], [0, WH, 0, WH - 26, WW, 26], [0, 0, 26, 0, 26, WH], [WW, 0, WW - 26, 0, 26, WH]]) { const gr = c.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(60,20,50,.2)'); gr.addColorStop(1, 'rgba(60,20,50,0)'); c.fillStyle = gr; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), w, h); } };
  // returns true when it drew the ground (the old tile loop is then skipped)
  GR.draw = (g, o) => { try { const {L, GW, GH, TS, WW, WH} = o; if (!L || !L.T || !(WW > 0)) return false; const k = [L.n, L.name, GW, GH, sigOf(L, GW*GH), L.path ? L.path.size : 0, L.look ? L.look.a : ''].join('|');
      if (!cv) cv = document.createElement('canvas'); if (k != key || cv.width != WW || cv.height != WH) { cv.width = WW; cv.height = WH; paint(cv.getContext('2d'), o); key = k; }
      g.drawImage(cv, 0, 0); if (SS.terrArt) try { SS.terrArt.frame(g, o); } catch (e) {}
      if (!o.low) { g.strokeStyle = 'rgba(255,240,220,.3)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < rivers.length; i += 2) { const x = rivers[i], y = rivers[i + 1], px = x*TS, py = y*TS, ph = (o.t*14 + x*11 + y*7) % TS; g.moveTo(px + 6, py + ph); g.quadraticCurveTo(px + 16, py + ph - 5, px + 26, py + ph); } g.stroke(); }
      return true; } catch (e) { return false; } };
  GR.reset = () => { key = ''; };
})();
