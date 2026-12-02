// Wilderland Arcade · Snow Kingdom · THE WARM BELOW · CUTSCENE PICTURES (snow-below-scenes.js) — A.snowBelowScenes
// Each scene paints the picture for one line of a cutscene (snow-below-ui.js scene()): pose to pose, with a hold before every line, and a
// depth-of-field blur on the far layer and the near layer (none in Reduce motion). Far layers are painted once and kept.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, VW0 = 900, VH0 = 460;
const ART = () => A.snowBelowArt, RM = () => A.snowBelowRooms;
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3 - 2*u);
const LAY = new Map();
const layer = (key, w, h, paint, blur) => { let c = LAY.get(key); if (c) return c; const c0 = document.createElement('canvas'); c0.width = w; c0.height = h; paint(c0.getContext('2d')); c = c0;
  if (blur && !A.lowFx) { const c1 = document.createElement('canvas'); c1.width = w; c1.height = h; const g1 = c1.getContext('2d'); try { g1.filter = 'blur(' + blur + 'px)'; } catch (e) {} g1.drawImage(c0, 0, 0); c = c1; } LAY.set(key, c); while (LAY.size > 6) LAY.delete(LAY.keys().next().value); return c; };
const fit = (g, x, y, w, h, fn) => { g.save(); g.translate(x, y); const k = Math.max(w/VW0, h/VH0); g.translate((w - VW0*k)/2, (h - VH0*k)/2); g.scale(k, k); fn(g); g.restore(); };
const nearBlur = (g, fn) => { g.save(); if (!A.lowFx) { try { g.filter = 'blur(2.5px)'; } catch (e) {} } fn(g); g.restore(); };
// the hearth cavern, far (blurred)
const hearthFar = () => layer('hearthFar', VW0, VH0, g => { g.save(); g.translate(VW0/2 - 384*1.1, 150); g.scale(1.1, 1.1); RM().paintHearth(g); g.restore(); g.fillStyle = 'rgba(30,16,10,.25)'; g.fillRect(0, 0, VW0, VH0); }, 3);
const distFar = k => layer('far:' + k, VW0, VH0, g => { g.save(); g.translate(VW0/2 - 288*1.45, 130); g.scale(1.45, 1.45); RM().P6[k](g); g.restore(); g.fillStyle = 'rgba(30,16,10,.2)'; g.fillRect(0, 0, VW0, VH0); }, 3);
const floorBand = (g, col) => { g.fillStyle = col || 'rgba(60,40,30,.9)'; g.fillRect(0, VH0 - 70, VW0, 70); ART().ol(g, 3); g.beginPath(); g.moveTo(0, VH0 - 70); g.lineTo(VW0, VH0 - 70); g.stroke(); };
const poseOf = (L, def) => { const s = (L && L[2]) || ''; return /Cocoa\?|holds out a cup|hands him/.test(s) ? 'pour' : /sit down|sits down|Sit\b/.test(s) ? 'sit' : /stir/.test(s) ? 'stir' : /Listen|Oh\.|knocked back/.test(s) ? 'stand' : def || 'stand'; };
// THE DOOR: the flake goes in, the crowns light from the bottom, the door swings in on warmth
const door = (lines) => (g, x, y, w, h, i, tl, t) => fit(g, x, y, w, h, g => { const a = ART(); g.fillStyle = '#0e1020'; g.fillRect(0, 0, VW0, VH0); const cx = VW0/2, by = VH0 - 60;
  const lit = Math.min(4, i), openK = i >= 4 ? ease(tl/1.6) : 0; g.fillStyle = 'rgba(255,200,120,' + (.08 + .05*lit + .4*openK).toFixed(3) + ')'; g.beginPath(); g.ellipse(cx, by - 140, 260, 200, 0, 0, TAU); g.fill();
  if (openK > 0) { g.fillStyle = '#ffd9a0'; g.beginPath(); g.moveTo(cx - 90, by); g.lineTo(cx - 90, by - 190); g.arc(cx, by - 190, 90, Math.PI, 0); g.lineTo(cx + 90, by); g.closePath(); g.fill(); g.save(); g.globalAlpha = openK; a.kettle(g, cx, by - 30, .5, t, 1); a.tansy(g, cx + 40, by, 1.3, {t, pose:'wave'}); g.restore(); }
  for (const sd of [-1, 1]) { g.save(); g.translate(cx + sd*90, 0); g.scale(1 - openK*.75, 1); g.fillStyle = '#3a4058'; g.beginPath(); g.moveTo(0, by); g.lineTo(0, by - 190); g.arc(-sd*90, by - 190, 90, sd < 0 ? Math.PI*1.5 : Math.PI, sd < 0 ? 0 : Math.PI*1.5, false); g.lineTo(-sd*90, by); g.closePath(); g.fill(); a.ol(g, 3); g.stroke(); g.restore(); }
  for (let k = 0; k < 4; k++) { const on = 4 - k <= lit, cy = by - 250 + k*44, glow = on ? .9 : .25; g.strokeStyle = 'rgba(249,191,1,' + glow + ')'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 18, cy + 14); g.lineTo(cx - 18, cy); g.lineTo(cx - 9, cy + 9); g.lineTo(cx, cy - 3); g.lineTo(cx + 9, cy + 9); g.lineTo(cx + 18, cy); g.lineTo(cx + 18, cy + 14); g.closePath(); g.stroke(); if (on) { g.fillStyle = 'rgba(249,191,1,.18)'; g.beginPath(); g.arc(cx, cy + 6, 30, 0, TAU); g.fill(); } }
  if (i == 0) { const u = ease(tl/1.4); a.flake(g, cx + (1 - u)*120, by - 40 - (1 - u)*160, 16 - u*8, 777, '#ffffff', 2.4, t); } else if (openK == 0) { g.fillStyle = 'rgba(255,214,150,.9)'; g.beginPath(); g.arc(cx, by - 40, 6, 0, TAU); g.fill(); }
  nearBlur(g, g => { g.fillStyle = '#1a1c28'; g.fillRect(0, VH0 - 40, VW0, 40); g.fillStyle = '#242838'; g.fillRect(0, VH0 - 60, 140, 60); g.fillRect(VW0 - 140, VH0 - 60, 140, 60); }); });
// THE HEARTH: Tansy in front, the cavern far behind; Keepers for the district scenes; Bau Bau and Mau Mau for the epilogue
const hearth = (lines, o) => (g, x, y, w, h, i, tl, t) => fit(g, x, y, w, h, g => { o = o || {}; const a = ART(), L = lines[i];
  g.drawImage(o.dist ? distFar(o.dist) : hearthFar(), 0, 0); floorBand(g, o.grey ? 'rgba(90,90,98,.92)' : null); if (o.grey) for (const [px, py] of [[160, 400], [700, 410]]) a.greyPatch(g, px, py, 90, t, .8);
  const who = L ? L[1] : 'none', moving = tl < .35, pz = poseOf(L, o.tansy);
  if (o.ks) o.ks.forEach((ki, n) => { const kx = 200 + n*130, talking = who == 'kp' + ki; a.kp(g, kx, VH0 - 40 - (talking && moving ? 4*Math.sin(tl*20) : 0), 2.1, ki, {t, pose:talking ? 'wave' : 'stand', dir:1}); });
  if (o.bau && i >= (o.bauFrom || 0)) { const SC = A.snowCast; if (SC && SC.spirit) { g.save(); g.translate(250, VH0 - 46); g.scale(3, 3); try { SC.spirit(g, 'bau', 0, 0, {mood:who == 'bau' ? 'peaceful' : 'surprised'}, t); } catch (e) {} g.restore(); if (/cup|takes it/.test((L && L[2]) || '') || i > (o.cupAt || 99)) { a.rbox(g, 290, VH0 - 150, 22, 24, '#e6dcc4', 3, 2); } } }
  if (!o.noTansy) a.tansy(g, VW0 - 230, VH0 - 40, o.sitAll || (o.sitFrom != null && i >= o.sitFrom) ? 2.3 : 2.6, {t, pose:o.sitAll || (o.sitFrom != null && i >= o.sitFrom) ? 'sit' : pz, mood:/Thank|good|Oh\./.test((L && L[2]) || '') ? 'smile' : 'flat'});
  nearBlur(g, g => { g.fillStyle = 'rgba(40,24,18,.85)'; g.beginPath(); g.ellipse(80, VH0 + 10, 160, 60, 0, 0, TAU); g.fill(); a.rbox(g, VW0 - 120, VH0 - 54, 60, 46, '#e6dcc4', 8, 3); }); });
// THE KINGDOM: real snow everywhere (or the grey patches, while the Stillness creeps)
const kingdom = (grey) => (g, x, y, w, h, i, tl, t) => fit(g, x, y, w, h, g => { const a = ART(); const gr = g.createLinearGradient(0, 0, 0, VH0); gr.addColorStop(0, grey ? '#5a5a62' : '#2a3a5a'); gr.addColorStop(1, grey ? '#9a9aa2' : '#9ab0cc'); g.fillStyle = gr; g.fillRect(0, 0, VW0, VH0);
  g.fillStyle = grey ? '#b8b8c0' : '#e8eef6'; g.beginPath(); g.moveTo(0, VH0); for (let k = 0; k <= 12; k++) g.lineTo(k*VW0/12, 300 + Math.sin(k*1.9)*30); g.lineTo(VW0, VH0); g.closePath(); g.fill();
  g.fillStyle = '#4a5a7a'; g.fillRect(560, 210, 120, 100); for (const tx of [560, 640]) { g.fillRect(tx, 170, 40, 60); g.beginPath(); g.moveTo(tx - 6, 170); g.lineTo(tx + 20, 130); g.lineTo(tx + 46, 170); g.fill(); } a.ol(g, 2.4); g.strokeRect(560, 210, 120, 100);
  for (const [hx, hy] of [[180, 330], [240, 340], [300, 326]]) a.house(g, hx, hy, .9, true, hx % 3);
  if (grey) for (const [px, py, r] of [[200, 380, 90], [520, 360, 110], [760, 400, 80]]) a.greyPatch(g, px, py, r, t);
  else { const n = A.lowFx ? 60 : 160; g.fillStyle = '#ffffff'; for (let k = 0; k < n; k++) { const px = (k*97.3 + t*(14 + k % 5*6)) % VW0, py = (k*41.7 + t*(40 + k % 7*9)) % VH0; g.beginPath(); g.arc(px, py, 1.2 + (k % 3), 0, TAU); g.fill(); } } });
// THE EPILOGUE: lines 0-6 the hearth with Bau Bau; 7-10 the pantry with Mau Mau; 11-13 the Little School corner; 14 the hearth
const epi = (lines) => { const H = hearth(lines, {bau:1, bauFrom:1, cupAt:5, sitAll:1}), SC = () => A.snowCast;
  return (g, x, y, w, h, i, tl, t) => { if (i <= 6 || i >= 14) return H(g, x, y, w, h, i, tl, t); fit(g, x, y, w, h, g => { const a = ART();
    if (i <= 10) { g.drawImage(distFar('wbkitchen'), 0, 0); floorBand(g); a.rbox(g, 520, 150, 200, 240, '#5a4030', 10, 3); for (let r = 0; r < 3; r++) a.rbox(g, 530, 170 + r*70, 180, 10, '#8a6a44', 2, 2); a.circ(g, 600, 160 + 3*70 - 12, 10, i < 9 ? '#d8a04a' : 'rgba(0,0,0,0)', i < 9 ? 2 : .001);
      const sc = SC(); if (sc && sc.mau) { g.save(); g.translate(440, VH0 - 46); g.scale(3, 3); try { sc.mau(g, 0, 0, {st:'stand', mood:i == 9 ? 'angry' : i == 10 ? 'happy' : 'smug'}, t); } catch (e) {} g.restore(); } if (i >= 8 && i <= 9) a.kp(g, 700, VH0 - 40, 2, 5, {t, pose:'wave', dir:-1}); }
    else { g.drawImage(distFar('wbschool'), 0, 0); floorBand(g); a.rbox(g, 380, VH0 - 130, 160, 60, '#8a6a44', 4, 3); if (i < 13 && A.snowPortraits && A.snowPortraits.guy) { g.save(); g.translate(620, VH0 - 170); g.scale(2.2, 2.2); try { A.snowPortraits.guy(g, 0, 0, t); } catch (e) {} g.restore(); } else { g.fillStyle = '#ffffff'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(620 + Math.cos(k)*40*ease(tl), VH0 - 170 + Math.sin(k*1.3)*40*ease(tl), 4, 0, TAU); g.fill(); } g.fillStyle = '#4a2a1a'; g.beginPath(); g.ellipse(460, VH0 - 134, 16, 5, 0, 0, TAU); g.fill(); } } }); }; };
const dealer = () => (g, x, y, w, h, i, tl, t) => fit(g, x, y, w, h, g => { g.fillStyle = '#1a1218'; g.fillRect(0, 0, VW0, VH0); for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(255,200,120,' + (.12 + .05*Math.sin(t*3 + k)).toFixed(3) + ')'; g.beginPath(); g.arc(80 + k*130, 120, 40, 0, TAU); g.fill(); } floorBand(g, 'rgba(50,30,36,.95)'); const P = A.snowPortraits && A.snowPortraits.dealer; if (P) { g.save(); g.translate(VW0/2, VH0 - 160); g.scale(2.6 + (i == 0 ? .2*Math.sin(tl*30)*Math.max(0, 1 - tl) : 0), 2.6); try { P(g, 0, 0, t); } catch (e) {} g.restore(); } });
const gallery = () => (g, x, y, w, h, i, tl, t) => fit(g, x, y, w, h, g => { const a = ART(); g.fillStyle = '#1a1e30'; g.fillRect(0, 0, VW0, VH0); floorBand(g, 'rgba(51,52,62,.95)'); for (let k = 0; k < 7; k++) { const nx = 90 + k*120; a.rbox(g, nx - 34, 150, 68, 140, '#141826', 30, 3); if (k == 6) { g.fillStyle = 'rgba(255,214,150,' + (.15 + .1*Math.sin(t*2)).toFixed(2) + ')'; g.fillRect(nx - 28, 160, 56, 124); } } a.tansy(g, 720, VH0 - 40, 2.2, {t, pose:i >= 3 ? 'wave' : 'stand'}); });
A.snowBelowScenes = {door, hearth, kingdom, epi, dealer, gallery, layer};
})();
