// Wilderland Arcade · Snow Kingdom · FRONTIER PART 3a: THE PARCHMENT MAP (snow-maps.js)
// The world map as a parchment sheet. Unexplored land is blank parchment. Land you've walked is a SKETCH in your own ink:
// rough marks only (roads, shores, rock, woods), a little wobbly. A region whose real map you own (bought from its cartographer,
// Part 3b; W.fr.maps[region]) is drawn in full colour with roads and its region stone. The Heartland is always fully mapped
// (it was always the home map), and nothing that was ever shown gets hidden again.
// Also: 3 zoom levels (world / realm / region), your own pins with short notes, a compass on the HUD, tracking a pin,
// and % explored and % mapped for the region, the realm and the whole world.
// Save: W.fr.maps {region:1}, W.fr.pins [{x, y, k, t}], W.fr.track (pin index or -1). Loaded after snow-frontier.js.
// snow-world calls A.snowMaps(C) → {draw, down, key, drawCompass, open(), pct(), give(region)}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const PAPER = '#eadfc4', PAPER2 = '#e2d5b6', INK = '#4a3d2e';
const PINS = [['⭐', 'Goal'], ['⚠', 'Danger'], ['💎', 'Treasure'], ['⛺', 'Camp'], ['❓', 'Mystery']], MAXPIN = 30;
A.snowMaps = C => { const {W, FR, TS} = C, F = W.fr = W.fr || {v:1}; F.maps = F.maps || {}; F.pins = Array.isArray(F.pins) ? F.pins : []; if (F.track == null) F.track = -1;
  const NB = FR.NBX, X0 = FR.X0, hash = (x, y, s) => { let h = (x*374761393 + y*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  let cv = null, cg = null, regOf = null, regIds = [], tot = null, painted = -1, zoom = 0, R = null, btns = [], pinKind = 0, said = 0, sel = -1;   /* sel = the pin you tapped (17q): its Track / Rename / Remove buttons show on the sheet */
  const T = C.T, bx2t = b => X0 + b*4 + 2;
  // which region each block belongs to (worked out once, when the map is first opened), and how many blocks each region has
  const index = () => { if (regOf) return; regOf = new Uint8Array(NB*NB); regIds = ['', 'heart', ...Object.keys(FR.REG)]; const ix = Object.fromEntries(regIds.map((k, i) => [k, i])); tot = new Uint32Array(regIds.length);
    for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) { const x = bx2t(bx), y = bx2t(by), i = FR.inHeart(x, y) ? 1 : ix[FR.regionAt(x, y)] || 0; regOf[by*NB + bx] = i; tot[i]++; } };
  const mapped = r => r == 'heart' || !!F.maps[r];
  // one block, in the style it has earned: full colour (mapped), sketch (walked), or left as blank parchment
  const paint = (bx, by) => { if (!cg) return; const i = regOf[by*NB + bx], r = regIds[i]; if (r == 'heart') return; const x = bx2t(bx), y = bx2t(by), v = FR.sample(x, y), seen = FR.blockSeen(bx, by), h = hash(bx, by, 7);
    if (mapped(r)) { const road = v == T.PATH; cg.fillStyle = road ? '#b89a6a' : v == T.WATER ? '#8fb4c8' : v == T.ICE || v == T.HOLE ? '#c4dbe6' : v == T.ROCK ? '#9a968c' : v == T.TREE ? '#7f9a72' : v == T.DEAD ? '#8a7c6a' : v == T.CAVE ? '#a89ac0' : (FR.REG[r] || {}).tint || PAPER;
      cg.globalAlpha = seen ? 1 : .78; cg.fillRect(bx, by, 1, 1); cg.globalAlpha = 1; return; }
    if (!seen) return;
    // sketch: a faint wash where you've been + ink marks for the things worth remembering (not every tile: it's a rough drawing)
    cg.fillStyle = PAPER2; cg.fillRect(bx, by, 1, 1); const mark = v == T.PATH ? .85 : v == T.WATER ? .6 : v == T.ROCK ? .5 : v == T.TREE || v == T.DEAD ? (h < .45 ? .38 : 0) : v == T.ICE || v == T.HOLE ? (h < .5 ? .3 : 0) : 0;
    if (mark) { cg.fillStyle = v == T.WATER || v == T.ICE || v == T.HOLE ? '#5a7488' : INK; cg.globalAlpha = mark*(.75 + h*.25); cg.fillRect(bx + (h < .12 ? .3 : 0), by + (h > .9 ? .3 : 0), 1, 1); cg.globalAlpha = 1; } };
  const build = () => { index(); if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = NB; cg = cv.getContext('2d'); }
    cg.fillStyle = PAPER; cg.fillRect(0, 0, NB, NB); for (let i = 0; i < 900; i++) { cg.fillStyle = 'rgba(120,96,60,' + (.03 + hash(i, 3, 5)*.05) + ')'; cg.fillRect(hash(i, 1, 5)*NB, hash(i, 2, 5)*NB, 1 + hash(i, 4, 5)*5, 1); }   // paper fibres
    for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) { const r = regIds[regOf[by*NB + bx]]; if (r && r != 'heart' && (mapped(r) || FR.blockSeen(bx, by))) paint(bx, by); }
    if (C.mini()) { const h0 = (0 - X0)/4, hw = FR.HN/4; cg.imageSmoothingEnabled = true; cg.fillStyle = '#1a2440'; cg.fillRect(h0, h0, hw, hw); cg.drawImage(C.mini(), h0, h0, hw, hw); }   // the Heartland: your home map, as it always was
    painted = FR.stats().seen; };
  FR.setOnMark((bx, by) => { if (cg && regOf) { paint(bx, by); painted++; } });
  // ---------- % explored and % mapped ----------
  const pct = () => { index(); const seen = new Uint32Array(regIds.length); for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) { const i = regOf[by*NB + bx]; if (i > 1 && FR.blockSeen(bx, by)) seen[i]++; }
    const reg = {}, realm = {}; let sAll = 0, tAll = 0, mAll = 0; regIds.forEach((r, i) => { if (i < 2) return; const rl = (FR.REG[r] || {}).realm || 'edge'; reg[r] = {seen:seen[i], tot:tot[i], pct:tot[i] ? seen[i]/tot[i] : 0, mapped:mapped(r)};
      const q = realm[rl] || (realm[rl] = {seen:0, tot:0, maps:0, regs:0}); q.seen += seen[i]; q.tot += tot[i]; q.regs++; if (mapped(r)) { q.maps++; mAll += tot[i]; } sAll += seen[i]; tAll += tot[i]; });
    return {reg, realm, all:{explored:tAll ? sAll/tAll : 0, mapped:tAll ? mAll/tAll : 0}}; };
  let pc = null, pcAt = -1; const pctC = () => { const s = FR.stats().seen + Object.keys(F.maps).length*1e7; if (!pc || s != pcAt) { pc = pct(); pcAt = s; } return pc; };
  // ---------- the map screen ----------
  const view = (px, py) => { const tx = px/TS, ty = py/TS; if (zoom == 0) return {x0:X0, w:NB*4}; const w = zoom == 1 ? 760 : 240, x0 = Math.max(X0, Math.min(FR.X1 - w, tx - w/2)), y0 = Math.max(X0, Math.min(FR.X1 - w, ty - w/2)); return {x0, y0, w}; };
  const draw = (g, VW, TY, px, py, touch) => { if (!cv || painted != FR.stats().seen) build(); const S = Math.min(VW - 40, 640 - TY - 96), X = VW/2 - S/2, Y = TY + 70, V = view(px, py), vx = V.x0, vy = V.y0 == null ? X0 : V.y0, k = S/V.w; R = {X, Y, S, vx, vy, k}; btns = [];
    g.fillStyle = 'rgba(10,16,36,.97)'; g.fillRect(0, 0, VW, 720); const here = C.regionAt(Math.floor(px/TS), Math.floor(py/TS)), RG = FR.REG[here], P = pctC(), rr = C.rr;
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 20px ' + A.font; g.fillText('🧭 The Frontier', VW/2, TY + 24);
    g.font = '600 11px ' + A.font; g.fillStyle = '#e8d9b0'; const rl = RG && RG.realm, q1 = RG && P.reg[here], q2 = rl && P.realm[rl];
    g.fillText((RG ? (RG.short || RG.n) + ' ' + Math.round((q1 ? q1.pct : 0)*100) + '% explored' + (q1 && q1.mapped ? ' · MAPPED' : ' · sketch only') + (q2 ? '  ·  realm ' + Math.round(q2.seen/q2.tot*100) + '% · ' + q2.maps + '/' + q2.regs + ' maps' : '') + '  ·  ' : 'The Heartland (your home map)  ·  ') + 'world ' + (P.all.explored*100).toFixed(1) + '% explored · ' + Math.round(P.all.mapped*100) + '% mapped', VW/2, TY + 42);
    // the sheet
    g.save(); g.beginPath(); g.rect(X, Y, S, S); g.clip(); g.fillStyle = PAPER; g.fillRect(X, Y, S, S); g.imageSmoothingEnabled = zoom == 0; g.drawImage(cv, (vx - X0)/4, (vy - X0)/4, V.w/4, V.w/4, X, Y, S, S); g.imageSmoothingEnabled = true;
    const sx = tx => X + (tx - vx)*k, sy = ty => Y + (ty - vy)*k;
    g.strokeStyle = 'rgba(74,61,46,.55)'; g.lineWidth = 1.2; g.setLineDash([4, 3]); g.strokeRect(sx(0), sy(0), FR.HN*k, FR.HN*k); g.setLineDash([]);
    // region stones: named only where you own the map or have walked there; realm names on the world sheet
    g.textAlign = 'center'; for (const m of FR.MARKS) { const x = sx(m.x), y = sy(m.y); if (x < X - 20 || y < Y - 20 || x > X + S + 20 || y > Y + S + 20) continue; const own = mapped(m.id), been = FR.seen(m.x, m.y); if (!own && !been) continue;
      g.fillStyle = INK; g.beginPath(); g.moveTo(x - 3, y + 3); g.lineTo(x, y - 5); g.lineTo(x + 3, y + 3); g.fill(); if (zoom > 0 || own) { g.font = (own ? '800 ' : 'italic 600 ') + (zoom == 2 ? 12 : 9) + 'px ' + A.font; g.fillStyle = own ? '#3a2a1a' : 'rgba(74,61,46,.75)'; g.fillText(m.n, x, y + (zoom == 2 ? 18 : 13)); } }
    if (zoom == 0) { g.font = '800 10px ' + A.font; g.fillStyle = 'rgba(74,61,46,.5)'; FR.RL.forEach(r => { const d = 520, x = sx(140 + Math.cos(r.ang)*(140 + d)), y = sy(140 + Math.sin(r.ang)*(140 + d)); g.fillText(r.n.toUpperCase(), x, y); }); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('HEARTLAND', sx(140), sy(140) + 3); }
    if (C.extra) C.extra(g, sx, sy, zoom, k);   // atlas banners, treasure ✗, Map Room extras (snow-atlas.js)
    { const P = path(px, py, 1200); if (P && P.length) { g.strokeStyle = '#c8102e'; g.lineWidth = 1.6; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(sx(px/TS), sy(py/TS)); P.forEach(i => { const bx = i % NB, by = (i - bx)/NB; g.lineTo(sx(X0 + bx*4 + 2), sy(X0 + by*4 + 2)); }); g.stroke(); g.setLineDash([]); } }
    // your pins
    F.pins.forEach((pn, i) => { const x = sx(pn.x), y = sy(pn.y); if (x < X || y < Y || x > X + S || y > Y + S) return; if (F.track == i) { g.strokeStyle = '#c8102e'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 4, 11 + Math.sin(performance.now()/200)*1.5, 0, TAU); g.stroke(); }
      g.font = '15px ' + A.font; g.fillStyle = '#000'; g.fillText(PINS[pn.k % PINS.length][0], x, y + 1); if (pn.t && zoom > 0) { g.font = '700 10px ' + A.font; g.fillStyle = '#3a2a1a'; g.fillText(pn.t, x, y + 14); } });
    // you
    g.fillStyle = '#c8102e'; g.beginPath(); g.arc(sx(px/TS), sy(py/TS), 4.5, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.restore();
    g.strokeStyle = '#8a744e'; g.lineWidth = 3; g.strokeRect(X - 1.5, Y - 1.5, S + 3, S + 3);
    // buttons: zoom · pin kind · close (all big enough for fingers; keys shown on computers)
    const B = (id, label, x, w, on) => { const y = Y + S + 10; g.fillStyle = on ? '#D5F367' : 'rgba(255,255,255,.16)'; rr(g, x, y, w, 30, 15); g.fill(); g.fillStyle = on ? '#14204a' : '#fff'; g.font = '800 12px ' + A.font; g.textAlign = 'center'; g.fillText(label, x + w/2, y + 20); btns.push({id, x, y:y - 4, w, h:38}); };
    const bw = Math.min(96, (S - 24)/5), b0 = X; B('z0', touch ? 'World' : '1 World', b0, bw, zoom == 0); B('z1', touch ? 'Realm' : '2 Realm', b0 + bw + 6, bw, zoom == 1); B('z2', touch ? 'Region' : '3 Region', b0 + (bw + 6)*2, bw, zoom == 2);
    B('pk', PINS[pinKind][0] + ' ' + PINS[pinKind][1], b0 + (bw + 6)*3, bw, false); B('x', touch ? 'Close' : 'M Close', b0 + (bw + 6)*4, bw, false);
    g.font = '600 10px ' + A.font; g.fillStyle = '#9fe8ff'; g.textAlign = 'center'; g.fillText((touch ? 'Tap the sheet to drop a ' : 'Click the sheet to drop a ') + PINS[pinKind][1] + ' pin (' + F.pins.length + '/' + MAXPIN + ') · tap a pin to track, rename or remove it', VW/2, TY + 58);
    if (sel >= 0 && F.pins[sel]) { const pn = F.pins[sel], sx = X + (pn.x - vx)*k, sy = Y + (pn.y - vy)*k; g.strokeStyle = '#FF4539'; g.lineWidth = 3; g.beginPath(); g.arc(sx, sy, 15, 0, Math.PI*2); g.stroke();
      const L = [['pt', F.track == sel ? '🧭 Tracking ✓' : '🧭 Track'], ['pn', '✏ Rename'], ['pd', '🗑 Remove pin'], ['pc', 'Done']], w = Math.min(118, (S - 30)/4), x0 = X + S/2 - (w*4 + 18)/2, y0 = Y + 8; g.fillStyle = 'rgba(10,16,36,.9)'; rr(g, x0 - 8, y0 - 6, w*4 + 34, 46, 12); g.fill();
      L.forEach(([id, lab], i) => { const bx = x0 + i*(w + 6); g.fillStyle = id == 'pd' ? '#FF4539' : id == 'pc' ? 'rgba(255,255,255,.18)' : '#D5F367'; rr(g, bx, y0, w, 34, 17); g.fill(); g.fillStyle = id == 'pd' || id == 'pc' ? '#fff' : '#14204a'; g.font = '800 12px ' + A.font; g.textAlign = 'center'; g.fillText(lab, bx + w/2, y0 + 22); btns.push({id, x:bx, y:y0, w, h:34}); }); } else sel = -1; };
  const down = q => { for (const b of btns) if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) { A.sfx && A.sfx('blip'); if (b.id == 'x') { sel = -1; return 'close'; } if (b.id == 'pk') pinKind = (pinKind + 1) % PINS.length;
      else if (b.id == 'pc') sel = -1; else if (b.id == 'pt') { F.track = F.track == sel ? -1 : sel; C.say(F.track == sel ? '🧭 Tracking this pin. The compass points to it' : 'Stopped tracking', 2.2); C.save(); }
      else if (b.id == 'pn') { const pn = F.pins[sel]; let t = null; try { t = window.prompt('A short note for this pin (up to 18 letters):', pn.t || ''); } catch (e) { C.say('Renaming isn’t allowed in this window', 2); } if (t != null) { pn.t = String(t).replace(/[^A-Za-z0-9 !?'.,\-]/g, '').slice(0, 18); C.save(); } }
      else if (b.id == 'pd') { F.pins.splice(sel, 1); if (F.track == sel) F.track = -1; else if (F.track > sel) F.track--; sel = -1; C.save(); C.say('🗑 Pin removed', 1.6); A.sfx && A.sfx('coin'); }
      else zoom = +b.id[1]; return true; }
    if (!R || q.x < R.X || q.y < R.Y || q.x > R.X + R.S || q.y > R.Y + R.S) return 'close'; const tx = Math.round(R.vx + (q.x - R.X)/R.k), ty = Math.round(R.vy + (q.y - R.Y)/R.k);
    const hit = F.pins.findIndex(pn => Math.hypot((pn.x - tx)*R.k, (pn.y - ty)*R.k) < 16);
    if (hit >= 0) { sel = hit; A.sfx && A.sfx('blip'); return true; }   /* tap a pin = select it; its buttons (Track, Rename, Remove, Done) appear on the sheet */
    if (sel >= 0) { sel = -1; return true; }   /* a tap elsewhere just puts the buttons away */
    if (F.pins.length >= MAXPIN) { C.say('You have ' + MAXPIN + ' pins. Tap one, then “Remove pin”', 2.4); return true; }
    F.pins.push({x:tx, y:ty, k:pinKind, t:''}); C.save(); A.sfx && A.sfx('coin'); return true; };
  const key = k => { if (k == '1' || k == '2' || k == '3') { zoom = +k - 1; A.sfx && A.sfx('blip'); return true; } if (k == 'p' || k == 'P') { pinKind = (pinKind + 1) % PINS.length; return true; } return false; };
  // ---------- compass (HUD): N at the top, a needle to your tracked pin (or to Camp Cocoa when you're out in the Frontier) ----------
  const drawCompass = (g, x, y, px, py, out) => { const tp = F.track >= 0 && F.pins[F.track], qt = !tp && C.quest ? C.quest() : null, tg = tp ? {x:(tp.x + .5)*TS, y:(tp.y + .5)*TS, n:PINS[tp.k % PINS.length][0]} : qt ? qt : out ? {x:C.home.x, y:C.home.y, n:'⛺'} : null;   /* tracked pin → a cartographer's job → home */
    g.fillStyle = 'rgba(20,32,74,.62)'; g.beginPath(); g.arc(x, y, 19, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; g.stroke(); g.font = '800 9px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('N', x, y - 9);
    if (!tg) return; const a = Math.atan2(tg.y - py, tg.x - px), d = Math.hypot(tg.x - px, tg.y - py)/TS; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#FF4539'; g.beginPath(); g.moveTo(15, 0); g.lineTo(2, -4.5); g.lineTo(2, 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-9, -1.2, 11, 2.4); g.restore();
    g.font = '700 9px ' + A.font; g.fillStyle = '#fff'; g.fillText(tg.n + ' ' + (d < 1000 ? Math.round(d) : (d/1000).toFixed(1) + 'k'), x, y + 31); };
  // ---------- the trail: follows ROADS to what you're tracking (17g) ----------
  // RB = which map blocks have a road (worked out a little each frame, only once something is tracked). From the target, one pass gives every block its
  // cheapest way there (road steps cost 1, open country 8), so the trail from wherever you stand is just "keep stepping to the cheaper neighbour".
  let RB = null, rbI = 0, DF = null, dfT = -1; const NBR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const roadStep = () => { if (!RB) { RB = new Uint8Array(NB*NB); rbI = 0; } let n = 0; while (rbI < NB*NB && n++ < 5000) { const bx = rbI % NB, by = (rbI - bx)/NB, x = X0 + bx*4, y = X0 + by*4; RB[rbI] = FR.inHeart(x + 2, y + 2) ? 2 : (FR.roadAt(x + 1, y + 1) || FR.roadAt(x + 3, y + 2) || FR.roadAt(x + 2, y + 3)) ? 1 : 0; rbI++; } return rbI >= NB*NB; };
  const field = tb => { const D = new Uint16Array(NB*NB).fill(65535), B = [[tb]]; D[tb] = 0; for (let d = 0; d < B.length; d++) { const L = B[d]; if (!L) continue; for (const i of L) { if (D[i] != d) continue; const bx = i % NB, by = (i - bx)/NB;
        for (const [ax, ay] of NBR) { const x = bx + ax, y = by + ay; if (x < 0 || y < 0 || x >= NB || y >= NB) continue; const j = y*NB + x, nd = d + (RB[j] ? 1 : 8); if (nd < D[j]) { D[j] = nd; (B[nd] || (B[nd] = [])).push(j); } } } } return D; };
  const blk = (wx, wy) => { const bx = Math.floor((wx/TS - X0)/4), by = Math.floor((wy/TS - X0)/4); return bx < 0 || by < 0 || bx >= NB || by >= NB ? -1 : by*NB + bx; };
  const tracked = () => { const tp = F.track >= 0 && F.pins[F.track]; return tp ? {x:(tp.x + .5)*TS, y:(tp.y + .5)*TS} : C.quest ? C.quest() : null; };
  const path = (px, py, max) => { const tg = tracked(); if (!tg) { DF = null; dfT = -1; return null; } if (!roadStep()) return null; const tb = blk(tg.x, tg.y); if (tb < 0) return null; if (dfT != tb) { DF = field(tb); dfT = tb; }
    let i = blk(px, py); if (i < 0 || DF[i] == 65535) return null; const out = []; for (let k = 0; k < max && DF[i] > 0; k++) { const bx = i % NB, by = (i - bx)/NB; let best = i, bd = DF[i]; for (const [ax, ay] of NBR) { const x = bx + ax, y = by + ay; if (x < 0 || y < 0 || x >= NB || y >= NB) continue; const j = y*NB + x; if (DF[j] < bd) { bd = DF[j]; best = j; } } if (best == i) break; i = best; out.push(i); } return out; };
  const drawTrail = (g, px, py, t) => { const P = path(px, py, 14); if (!P || !P.length) return; P.forEach((i, k) => { const bx = i % NB, by = (i - bx)/NB, x = (X0 + bx*4 + 2)*TS, y = (X0 + by*4 + 2)*TS, a = .75 - k*.04 + .15*Math.sin(t*4 - k*.6); g.fillStyle = 'rgba(249,191,1,' + Math.max(.12, a) + ')'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.strokeStyle = 'rgba(34,30,31,.35)'; g.lineWidth = 1.2; g.stroke(); }); };
  const give = r => { if (!FR.REG[r] || F.maps[r]) return false; F.maps[r] = 1; painted = -1; pc = null; C.save(); return true; };
  return {ui:() => ({sel, btns:btns.map(b => ({...b}))}), drawTrail, trail:(px, py, n) => path(px, py, n || 14), roadsReady:() => !!RB && rbI >= NB*NB, repaint:() => { painted = -1; pc = null; }, draw, down, key, drawCompass, pct, give, mapped, zoom:z => { if (z != null) zoom = z; return zoom; }, pins:() => F.pins, PINS,
    adm:{give, giveAll:() => { Object.keys(FR.REG).forEach(r => { F.maps[r] = 1; }); painted = -1; pc = null; C.save(); return Object.keys(F.maps).length; }, clear:() => { F.maps = {}; painted = -1; pc = null; C.save(); return true; }, pin:(x, y, k) => { F.pins.push({x, y, k:k | 0, t:''}); F.track = F.pins.length - 1; C.save(); return F.pins.length; }}}; };
})();
