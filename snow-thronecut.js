// THE THRONE CUTSCENE (specs/underground.md, part 3). It plays after Bau Bau answers "No..." (snow-bautalk.js): he looks at his throne, cannot push it,
// Royal Guard Mau Mau helps ("SHIELD BELLY!"), the throne slides, and a dark staircase is behind it. Painted over the whole game view, pose to pose with holds.
// Save: W.ug.seen = 1 (it has been watched once, so it can be skipped from then on) and W.ug.open = 1 (the throne stays moved; the Throne Room shows the stairs).
// Reduce motion (A.lowFx): no screen shake and no blur. No emojis; Bau Bau is the tabby, Mau Mau the chubby orange tabby (both drawn by snow-cast.js).
(() => { const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F', FONT = () => A.font || 'sans-serif';
  const rb = (g, x, y, w, h, c, r) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r || 0) : g.rect(x, y, w, h); g.fill(); };
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u*u*(3 - 2*u), seg = (t, a, b) => ease((t - a)/(b - a));
  // the beats: [start second, who speaks, the line]. Holds between them are on purpose.
  const LINES = [[20.5, 'Lord Emperor Bau Bau', '...I have ruled here for years.'], [24.5, 'Royal Guard Mau Mau', 'Snacks down there, maybe?']], SHOUT = [13.2, 14.6], SLIDE = [14.2, 17], END = 32.5;
  // the stairs behind the throne (also used by the Throne Room afterwards): x = centre, y = floor line
  const stairs = (g, x, y, w, t, glow) => { g.save(); g.fillStyle = '#0b0d16'; g.beginPath(); g.moveTo(x - w/2, y); g.lineTo(x - w*.36, y - w*.62); g.lineTo(x + w*.36, y - w*.62); g.lineTo(x + w/2, y); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    for (let i = 0; i < 5; i++) { const u = i/5, yy = y - 4 - u*w*.5, ww = (w*.9)*(1 - u*.3); g.fillStyle = 'rgba(120,130,160,' + (.34 - u*.26) + ')'; g.fillRect(x - ww/2, yy - 3, ww, 3); }
    if (glow !== false) { const f = .5 + .5*Math.sin(t*7.3)*Math.sin(t*2.9); g.globalAlpha = .25 + .3*f; g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(x + w*.08, y - w*.5, 4 + 2*f, 0, TAU); g.fill(); g.globalAlpha = 1; } g.restore(); };
  const rope = (g, x, y, w) => { g.save(); g.strokeStyle = INK; g.lineWidth = 2; for (const s of [-1, 1]) { rb(g, x + s*w/2 - 3, y - 20, 6, 22, '#c8a04a', 2); g.stroke(); g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(x + s*w/2, y - 22, 4, 0, TAU); g.fill(); g.stroke(); } g.strokeStyle = '#c8102e'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - w/2, y - 16); g.quadraticCurveTo(x, y - 4, x + w/2, y - 16); g.stroke(); g.restore(); };
  const throne = (g, x, y) => { g.save(); g.strokeStyle = INK; g.lineWidth = 3; rb(g, x - 62, y - 150, 124, 150, '#a8d8f0', 12); g.stroke(); for (const dx of [-36, 0, 36]) { g.fillStyle = '#7fd0f0'; g.beginPath(); g.moveTo(x + dx - 14, y - 148); g.lineTo(x + dx, y - 190 - (dx ? 0 : 14)); g.lineTo(x + dx + 14, y - 148); g.closePath(); g.fill(); g.stroke(); } rb(g, x - 76, y - 62, 152, 62, '#c8e6f6', 10); g.stroke(); rb(g, x - 52, y - 74, 104, 22, '#c8102e', 8); g.stroke(); g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(x, y - 124, 9, 0, TAU); g.fill(); g.stroke(); g.restore(); };
  A.snowThroneCut = C => { const {W} = C; let on = false, t = 0, first = true, did = {}, skipR = null;
    const U = () => (W.ug = W.ug || {}), tone = (f, d, w, v, when) => { try { A.tone && A.tone(f, d, w, v, when); } catch (e) {} };
    const once = (k, fn) => { if (!did[k]) { did[k] = 1; fn(); } };
    const finish = () => { if (!on) return; on = false; const u = U(); u.seen = 1; u.open = 1; C.save(); C.done && C.done(); };
    const start = () => { if (on) return false; on = true; t = 0; did = {}; first = !U().seen; return true; };
    const tick = dt => { if (!on) return; t += Math.min(dt, .05);
      if (t > 6.2) once('p1', () => tone(90, .25, 'sawtooth', .03)); if (t > 9) once('p2', () => tone(80, .3, 'sawtooth', .035)); if (t > SHOUT[0]) once('sb', () => { tone(196, .12, 'square', .05); tone(262, .3, 'square', .05, .12); });
      if (t > SLIDE[0]) once('scrape', () => { for (let i = 0; i < 26; i++) tone(52 + Math.random()*26, .16, 'sawtooth', .045, i*.1); tone(40, .5, 'sine', .08, 2.6); });   /* heavy stone on stone, then the thud */
      if (t > 18.6) once('cards', () => { for (let i = 0; i < 14; i++) tone(1800 + Math.random()*900, .02, 'square', .012, i*.055); });   /* a distant shuffle of cards */
      if (t >= END) finish(); };
    const cap = (g, VW, VH, who, txt, big) => { const w = Math.min(760, VW - 24), x = VW/2 - w/2, y = VH - 132; rb(g, x, y, w, 92, 'rgba(20,32,74,.95)', 16); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); g.textAlign = 'left'; g.fillStyle = '#F9BF01'; g.font = '800 14px ' + FONT(); g.fillText(who, x + 20, y + 28); g.fillStyle = '#fff'; g.font = '800 ' + (big ? 26 : 19) + 'px ' + FONT(); g.fillText(txt, x + 20, y + (big ? 66 : 60)); };
    const draw = (g, VW, VH) => { if (!on) return; const SC = A.snowCast, low = !!A.lowFx, cx = VW/2, fy = Math.round(VH*.56), k = Math.min(1.5, VW/820);
      const slide = seg(t, SLIDE[0], SLIDE[1]), pan = seg(t, 28, 32), sh = !low && t > SLIDE[0] && t < SLIDE[1] ? (Math.random() - .5)*7 : 0, tx = cx - slide*190*k;
      g.save(); g.setTransform(g.getTransform()); g.fillStyle = '#0b0f1e'; g.fillRect(0, 0, VW, VH); g.translate(sh, sh*.6 - pan*VH*.5); 
      // the Throne Room: wall, banners, floor
      g.fillStyle = '#9fb4d0'; g.fillRect(0, 0, VW, fy); g.fillStyle = '#8aa0be'; g.fillRect(0, fy - 12, VW, 12); for (let i = 0; i < 9; i++) { const bx = (i + .5)*VW/9; if (Math.abs(bx - cx) < 150*k) continue; g.fillStyle = ['#c8102e', '#F9BF01', '#2fa8e0', '#b9a8ff', '#3fae5a'][i % 5]; g.beginPath(); g.moveTo(bx - 20, 40); g.lineTo(bx + 20, 40); g.lineTo(bx + 20, 150); g.lineTo(bx, 172); g.lineTo(bx - 20, 150); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); }
      g.fillStyle = '#b8c4d6'; g.fillRect(0, fy, VW, VH*1.6 - fy); g.strokeStyle = 'rgba(34,30,31,.12)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, fy + i*46); g.lineTo(VW, fy + i*46); g.stroke(); }
      // what was behind the throne
      g.save(); g.translate(cx, fy); g.scale(k, k); if (slide > 0) { stairs(g, 0, 0, 170, t, t > 17.4); if (t > 16.6 && t < 20) { g.globalAlpha = .5*(1 - seg(t, 16.6, 20)); g.fillStyle = '#e8e0d0'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-90 + i*22 + Math.sin(i*7 + t)*8, -10 - ((t - 16.6)*14 + i*5) % 60, 9 + (i % 3)*4, 0, TAU); g.fill(); } g.globalAlpha = 1; } } g.restore();   /* dust settling */
      g.save(); g.translate(tx, fy + 6); g.scale(k, k); throne(g, 0, 0); g.restore();
      // BAU BAU: stands, looks at the throne, pushes twice, then stares down
      if (SC) { const push1 = t > 5.6 && t < 7.4, push2 = t > 8.4 && t < 10.4, pushing = push1 || push2, look = t > 2.6, strain = pushing ? Math.sin(t*38)*1.5 : 0, bx = t > 5 && t < 16.8 ? cx + 118*k - (pushing ? 12*k : 0) + strain - slide*150*k : t >= 16.8 ? cx - 96*k : cx + 150*k - seg(t, 4.4, 5)*32*k, by = fy + 54*k;
        g.save(); g.translate(bx, by); g.scale((look && t < 16.8 ? -1 : 1)*2.4*k, 2.4*k); if (pushing) g.rotate(.16); SC.spirit(g, 'bau', 0, 0, {mood:t < 2.6 ? 'surprised' : pushing ? 'angry' : t > 16.8 ? 'frightened' : 'surprised'}, pushing || (t > 2.2 && t < 3.4) ? t : Math.floor(t*2)/2); g.restore();
        // MAU MAU: walks in, sizes it up, SHIELD BELLY
        if (t > 10.4) { const walk = seg(t, 10.4, 12.4), shove = t > SHOUT[0] ? 1 : 0, mx = VW + 80 - walk*(VW + 80 - (cx + 190*k)) - shove*(34*k + slide*150*k) + (t >= 17.2 ? 0 : 0), my = fy + 66*k; g.save(); g.translate(mx, my); g.scale(-2.6*k, 2.6*k); if (shove && t < SLIDE[1]) g.rotate(-.14); SC.mau(g, 0, 0, {st:'stand', walk:walk < 1 ? 1 : 0, mood:t > 24 ? 'happy' : shove && t < SLIDE[1] ? 'angry' : 'smug'}, walk < 1 || (shove && t < SLIDE[1]) ? t : Math.floor(t*2)/2); g.restore(); } }
      // foreground pillars, out of focus
      g.save(); if (!low && 'filter' in g) g.filter = 'blur(5px)'; for (const s of [0, 1]) rb(g, s ? VW - 96 : -30, -40, 126, VH*1.7, '#3a4660', 0); g.restore();
      if (pan > 0) { g.fillStyle = 'rgba(8,9,16,' + pan + ')'; g.fillRect(-20, -20, VW + 40, VH*2.2); }
      g.restore();
      // letterbox, lines and the skip button
      g.fillStyle = '#0b0f1e'; g.fillRect(0, 0, VW, 46); g.fillRect(0, VH - 30, VW, 30); const fade = t < .8 ? 1 - t/.8 : 0; if (fade > 0) { g.fillStyle = 'rgba(11,15,30,' + fade + ')'; g.fillRect(0, 0, VW, VH); }
      if (t > SHOUT[0] && t < SHOUT[1] + 1.2) cap(g, VW, VH, 'Royal Guard Mau Mau', 'SHIELD BELLY!', true); for (const [a, who, txt] of LINES) if (t > a && t < a + 3.6) cap(g, VW, VH, who, txt);
      if (t > 17.6 && t < 20.2) { g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '800 14px ' + FONT(); g.textAlign = 'center'; g.fillText('Cold air. Far below, one candle. Somewhere, cards being shuffled.', VW/2, VH - 60); }
      if (!first) { const w = 150; skipR = {x:VW - w - 14, y:8, w, h:30}; rb(g, skipR.x, skipR.y, w, 30, 'rgba(255,255,255,.16)', 15); g.fillStyle = '#fff'; g.font = '800 12px ' + FONT(); g.textAlign = 'center'; g.fillText('Skip scene  (Backspace)', skipR.x + w/2, 28); } else skipR = null; g.textAlign = 'left'; };
    const key = k => { if (!on) return false; if (!first && (k == 'Backspace' || k == 'Delete')) finish(); return true; };
    const down = q => { if (!on) return false; if (!first && skipR && q.x >= skipR.x && q.x <= skipR.x + skipR.w && q.y >= skipR.y && q.y <= skipR.y + skipR.h) finish(); return true; };
    return {start, active:() => on, tick, draw, key, down, adm:{start, t:() => t, to:v => { t = +v; }, first:() => first, finish, state:() => ({on, t, first, ug:{...U()}})}}; };
  A.snowThroneCut.stairs = stairs; A.snowThroneCut.rope = rope; A.snowThroneCut.open = W => !!(W && W.ug && W.ug.open) || !!(W && (A.allAccess && A.allAccess()));
})();
