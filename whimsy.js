// Wilderland Arcade · build 29t. Jonah, Dec 9: "secret tree which for every 100 achievements you get a secret power that has to do with something
// completely unrelated but so cool and everyone else wants to know how to get it". He chose: things others can see, change your world, hidden places,
// silly tricks; invisible until the first Secret Seed (50 achievements since 30q). SECRET: nothing player-facing mentions this before a player has 100 achievements (no What's New line,
// no tip, no help text). Players who qualify find a third button on the Prestige tab, under the Ultra and Mega Tree buttons.
//  · 1 Secret Seed per 50 achievements (30q, was 100). 18 powers, 1 seed each, six branches of three, each bought in order. 30q added Pointer and Pointer Tricks (Jonah: cursor powers).
//  · Nothing here gives tickets, stars or any currency: they are just for fun (and for showing off on your screen).
//  · Save fields (PEXTRA in the dc.html): stree {id:true}, sSpent, sOn {id:false when switched off, tint:'dusk'|'night', weather:'snow'|'leaves'|'petals'}, sBest (Star Catcher), sSeen.
(() => {
  const U = window.WLU; if (!U || !U.TREES) return;
  const A = () => window.Arcade || {}, INK = '#221E1F', api = () => U.api, P = () => (api() ? api().P() : null) || {};
  U.glowOn = p => on(p, 's_glow');   // 30q: dc.html addScore puts gl:1 on game leaderboard rows (boards/{g}/scores allow extra fields; no rules change)
  U.achCount = p => ((p && p.ach) || []).length;   // achievements are rebuilt from stats on every save, so tests replace this function instead
  U.seeds = p => Math.floor(U.achCount(p) / 50);   // 30q: was 100
  const on = (p, id) => U.has(p, id) && !((p.sOn || {})[id] === false);
  const setOn = (a, k, v) => { const p = a.P(); a.setP({sOn:{...(p.sOn || {}), [k]:v}}); };
  const B = (n, icon, nodes) => ({n, icon, fx:'secret', nodes:nodes.map(([id, nm, d]) => [id, nm, 1, 1, d])});
  U.TREES.secret = {key:'stree', spent:'sSpent', title:'Hidden Tree', cur:'Secret Seed', icon:'seed', accent:'#3E8E8A', main:3,
    free:p => Math.max(0, U.seeds(p) - (p.sSpent || 0)), hidden:p => U.seeds(p) < 1, boughs:[
    B('Showy', 'star', [['s_trail', 'Comet Trail', 'Your pointer leaves a trail of little sparks.'], ['s_ripple', 'Ripple Taps', 'Every tap or click sends out a ring.'], ['s_walker', 'Little Walker', 'A small round friend walks along the bottom of your screen.'], ['s_glow', 'Glowing Name', 'Your name glows on the game leaderboards, for everyone to see (from your next new best).']]),
    B('Your World', 'moon', [['s_tint', 'Dusk and Night', 'Turn the whole arcade to dusk or night, just for you.'], ['s_weather', 'Weather', 'Snow, falling leaves or petals drift over your screen.'], ['s_song', 'The Hidden Song', 'A song nobody else has heard.']]),
    B('Hidden Places', 'key', [['s_room', 'The Hollow', 'A cosy room inside the tree. Only you have the key.'], ['s_stars', 'Star Catcher', 'A little game: catch the falling stars.'], ['s_well', 'Wishing Well', 'Toss a coin and hear your fortune.']]),
    B('Silly Tricks', 'dice', [['s_squeak', 'Squeaky Buttons', 'Every button you press squeaks.'], ['s_flip', 'Topsy-Turvy', 'Turn the whole arcade upside down for a moment.'], ['s_fish', 'Fish Bowl', 'Little fish swim across the top of your screen.']]),
    B('Pointer', 'target', [['s_cursor', 'Star Pointer', 'Your mouse pointer becomes a star, a paw, a heart or a flame.'], ['s_halo', 'Halo', 'A soft light follows your pointer around.'], ['s_shadow', 'Shadow Friend', 'A small round friend follows your pointer, always a little behind.']]),
    B('Pointer Tricks', 'gift', [['s_bubbles', 'Bubble Pointer', 'Bubbles rise from your pointer as it moves.'], ['s_confetti', 'Confetti Clicks', 'Every click throws a little confetti.'], ['s_chalk', 'Chalk Line', 'Your pointer draws a chalk line that fades away.']])]};
  U.THEME.secret = {sky:'#4A5468', hill1:'#5E6B7A', hill2:'#6F7F6A', stars:true, leaves:['#7FA39A', '#9DB7A8', '#C9B46A', '#6E8F86']};
  U._index();
  // ---------- the overlay that draws the on-screen powers (never takes clicks) ----------
  let tail = [], cv = null, g = null, parts = [], raf = 0, tintEl = null, curEl = null, cur = {x:-99, y:-99, sx:-99, sy:-99, t:0}, chalk = [], walker = {x:-40, dir:1, t:0, blink:0, pause:0}, fishT = 8, ptr = {x:-99, y:-99};
  const lowFx = () => !!A().lowFx, rr = (a, b) => a + Math.random()*(b - a);
  const ensure = () => { if (cv) return; cv = document.createElement('canvas'); cv.className = 'wlw-cv'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147482000'; document.body.appendChild(cv); g = cv.getContext('2d'); };
  const anyAnim = p => curKind(p) == 'comet' || ['s_trail', 's_ripple', 's_walker', 's_weather', 's_fish', 's_halo', 's_shadow', 's_bubbles', 's_confetti', 's_chalk'].some(id => on(p, id));
  const loop = t0 => { raf = 0; const p = P(); if (!anyAnim(p) && !parts.length) { if (cv) { cv.remove(); cv = null; } return; } ensure();
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (cv.width != Math.round(w*dpr) || cv.height != Math.round(h*dpr)) { cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);   /* 31c BUG FIX (Jonah: effects offset from the cursor, yellow smears): the canvas only resized when the WIDTH changed, so full screen (height only) stretched it and its lower part was never cleared */
    const dt = 1/60, wx = (p.sOn || {}).weather || 'snow';
    if (on(p, 's_weather') && parts.filter(q => q.k == 'w').length < (lowFx() ? 18 : 55) && Math.random() < .5) parts.push({k:'w', x:rr(0, w), y:-10, vx:rr(-12, 12), vy:wx == 'snow' ? rr(30, 60) : rr(40, 80), r:wx == 'snow' ? rr(2, 4) : rr(5, 8), a:rr(0, 6), life:99});
    if (on(p, 's_fish') && (fishT -= dt) < 0) { fishT = rr(14, 26); const d = Math.random() < .5 ? 1 : -1; for (let i = 0; i < 3; i++) parts.push({k:'f', x:d > 0 ? -40 - i*36 : w + 40 + i*36, y:70 + i*14 + rr(-6, 6), vx:d*rr(70, 95), vy:0, a:rr(0, 6), life:99, c:['#E4572E', '#F9BF01', '#64CDF5'][i]}); }
    parts = parts.filter(q => { q.x += q.vx*dt; q.y += q.vy*dt; q.a += dt*3; q.life -= dt;
      if (q.k == 's') { q.vy += 60*dt; g.globalAlpha = Math.max(0, q.life/.6); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r*(q.life/.6 + .3), 0, 7); g.fill(); g.globalAlpha = 1; return q.life > 0; }
      if (q.k == 'r') { const k = 1 - q.life/.5; g.strokeStyle = 'rgba(34,30,31,' + (1 - k)*.7 + ')'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, 8 + k*34, 0, 7); g.stroke(); return q.life > 0; }
      if (q.k == 'w') { const sway = Math.sin(q.a)*18*dt; q.x += sway; g.save(); g.translate(q.x, q.y); g.rotate(q.a*.4);
        if (wx == 'snow') { g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(0, 0, q.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(34,30,31,.35)'; g.lineWidth = 1; g.stroke(); }
        else { g.fillStyle = wx == 'leaves' ? ['#C9B46A', '#D9A45B', '#A9B895'][Math.floor(q.r) % 3] : '#E9B7C1'; g.beginPath(); g.ellipse(0, 0, q.r, q.r*.55, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); }
        g.restore(); return q.y < h + 20 && q.on !== false && on(P(), 's_weather'); }
      if (q.k == 'f') { g.save(); g.translate(q.x, q.y + Math.sin(q.a)*4); g.scale(q.vx > 0 ? 1 : -1, 1); g.fillStyle = q.c; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 0, 13, 8, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-11, 0); g.lineTo(-21, -7 + Math.sin(q.a*2)*2); g.lineTo(-21, 7 + Math.sin(q.a*2)*2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(6, -2, 1.8, 0, 7); g.fill(); g.restore(); return q.x > -80 && q.x < w + 80; }
      if (q.k == 'b') { q.vx *= .98; g.globalAlpha = Math.min(1, q.life); g.strokeStyle = 'rgba(34,30,31,.55)'; g.lineWidth = 1.5; g.fillStyle = 'rgba(191,240,255,.35)'; g.beginPath(); g.arc(q.x + Math.sin(q.a)*3, q.y, q.r, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; return q.life > 0; }
      if (q.k == 'c') { q.vy += 380*dt; g.save(); g.translate(q.x, q.y); g.rotate(q.a*2); g.globalAlpha = Math.min(1, q.life*2); g.fillStyle = q.c; g.fillRect(-3, -1.5, 6, 3); g.globalAlpha = 1; g.restore(); return q.life > 0 && q.y < h + 10; }
      return false; });
    // 31f Comet pointer: a glowing tail that tapers and fades behind the pointer (about half a second long)
    if (tail.length) { const now = performance.now(); tail = tail.filter(q => now - q.t < 450); if (curKind(p) != 'comet') tail = [];
      for (let i = 1; i < tail.length; i++) { const a = tail[i-1], c = tail[i], k = i / tail.length, f = 1 - (now - c.t)/450; g.lineCap = 'round';
        g.strokeStyle = 'rgba(100,205,245,' + (.55*f*k) + ')'; g.lineWidth = 3 + 11*k*f; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke();
        g.strokeStyle = 'rgba(255,247,214,' + (.9*f*k) + ')'; g.lineWidth = 1.5 + 4*k*f; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); }
      if (Math.random() < .5 && tail.length > 2 && !lowFx()) { const q = tail[tail.length - 1]; parts.push({k:'s', x:q.x + rr(-4, 4), y:q.y + rr(-4, 4), vx:rr(-30, 30), vy:rr(-30, 30), r:rr(1.5, 3), life:.5, c:['#F9BF01', '#64CDF5', '#FBF7EE'][Math.floor(Math.random()*3)]}); } }
    // 30q Pointer: halo, chalk line, shadow friend
    cur.t += dt;
    if (on(p, 's_halo') && cur.x > -50) { const gr = g.createRadialGradient(cur.x, cur.y, 4, cur.x, cur.y, 46); gr.addColorStop(0, 'rgba(255,236,170,.55)'); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cur.x, cur.y, 46, 0, 7); g.fill(); }
    if (chalk.length) { const now = performance.now(); chalk = chalk.filter(c => now - c.t < 2000); g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 1; i < chalk.length; i++) { const a = chalk[i-1], c = chalk[i]; if (c.t - a.t > 120) continue; g.strokeStyle = 'rgba(251,247,238,' + (1 - (now - c.t)/2000)*.85 + ')'; g.lineWidth = 4; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); } }
    if (on(p, 's_shadow') && cur.x > -50) { if (cur.sx < -50) { cur.sx = cur.x; cur.sy = cur.y; } cur.sx += (cur.x - 28 - cur.sx)*Math.min(1, dt*3); cur.sy += (cur.y + 26 - cur.sy)*Math.min(1, dt*3);
      const x = cur.sx, y = cur.sy + Math.sin(cur.t*5)*1.5, look = Math.max(-2, Math.min(2, (cur.x - x)/30));
      g.fillStyle = '#5E6B7A'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.arc(x, y, 11, .3, 2.8); g.fill();
      g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(x - 3.5 + look, y - 2, 2.6, 0, 7); g.arc(x + 3.5 + look, y - 2, 2.6, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x - 3.5 + look*1.4, y - 2, 1.2, 0, 7); g.arc(x + 3.5 + look*1.4, y - 2, 1.2, 0, 7); g.fill(); }
    if (on(p, 's_walker')) { const W = walker; W.t += dt; if (W.pause > 0) W.pause -= dt; else { W.x += W.dir*38*dt; if (W.x > w + 30) { W.dir = -1; W.pause = rr(1, 3); } if (W.x < -30) { W.dir = 1; W.pause = rr(1, 3); } if (Math.random() < .002) W.pause = rr(1.5, 3); }
      W.blink -= dt; if (W.blink < -3.5) W.blink = .15; const x = W.x, y = h - 26, step = W.pause > 0 ? 0 : Math.floor(W.t*4) % 2;   // pose-to-pose: two walking poses and a hold
      g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 5, y + 6); g.lineTo(x - 7 + step*4, y + 18); g.moveTo(x + 5, y + 6); g.lineTo(x + 7 - step*4, y + 18); g.stroke();
      g.fillStyle = '#D9C4A2'; g.beginPath(); g.arc(x, y - 4, 14, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(x, y - 4, 14, .3, 2.8); g.fill();
      g.fillStyle = INK; if (W.blink > 0) { g.fillRect(x - 6 + W.dir*2, y - 7, 4, 1.6); g.fillRect(x + 2 + W.dir*2, y - 7, 4, 1.6); } else { g.beginPath(); g.arc(x - 4 + W.dir*2, y - 6, 1.8, 0, 7); g.arc(x + 4 + W.dir*2, y - 6, 1.8, 0, 7); g.fill(); }
      g.fillRect(x - 2 + W.dir*2, y + 1, 4, 1.5); if (W.pause > 0 && Math.sin(W.t*6) > .6) { g.beginPath(); g.moveTo(x + 12, y - 2); g.lineTo(x + 20, y - 12); g.stroke(); } }   // a wave while it rests
    raf = requestAnimationFrame(loop); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  // 30q: the pointer is followed for the Pointer powers (cheap: two numbers per move)
  document.addEventListener('pointermove', e => { cur.x = e.clientX; cur.y = e.clientY; const p = P(); if (curKind(p) == 'comet') { tail.push({x:e.clientX, y:e.clientY, t:performance.now()}); if (tail.length > 40) tail.shift(); kick(); }
    if (on(p, 's_bubbles') && Math.random() < (lowFx() ? .12 : .3)) parts.push({k:'b', x:e.clientX + rr(-4, 4), y:e.clientY, vx:rr(-15, 15), vy:rr(-60, -35), r:rr(3, 6), a:rr(0, 6), life:rr(1, 1.6)});
    if (on(p, 's_chalk')) chalk.push({x:e.clientX, y:e.clientY, t:performance.now()}); if (chalk.length > 240) chalk.splice(0, chalk.length - 240);
    if (on(p, 's_halo') || on(p, 's_shadow') || on(p, 's_bubbles') || on(p, 's_chalk')) kick(); }, true);
  document.addEventListener('pointerdown', e => { if (!on(P(), 's_confetti')) return; const C = ['#E4572E', '#F9BF01', '#64CDF5', '#D5F367', '#EA55AB'];
    for (let i = 0; i < (lowFx() ? 8 : 18); i++) { const a = rr(0, 6.28), v = rr(80, 220); parts.push({k:'c', x:e.clientX, y:e.clientY, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 120, a:rr(0, 6), life:rr(.8, 1.3), c:C[i % 5]}); } kick(); }, true);
  // Star Pointer: one style tag that swaps every pointer for a drawn icon (a switch and four shapes)
  // 31f (Jonah: "add way more cursors and a new comet one"): 20 shapes. The comet's tip is its head (top left) and it trails a glowing tail.
  const CURS = {star:'star', comet:'comet', paw:'paw', heart:'gheart', flame:'flame', bolt:'bolt', rocket:'rocket', planet:'planet', snowflake:'snowflake', diamond:'diamond', moon:'moon', crown:'crown', fish:'fish', music:'music', cookie:'cookie', gift:'gift', bell:'bell', dice:'dice', coin:'coin', lantern:'lantern'};
  const CUR_NAMES = [['star', 'Star'], ['comet', 'Comet'], ['paw', 'Paw'], ['heart', 'Heart'], ['flame', 'Flame'], ['bolt', 'Lightning'], ['rocket', 'Rocket'], ['planet', 'Planet'], ['snowflake', 'Snowflake'], ['diamond', 'Diamond'], ['moon', 'Moon'], ['crown', 'Crown'], ['fish', 'Fish'], ['music', 'Note'], ['cookie', 'Cookie'], ['gift', 'Gift'], ['bell', 'Bell'], ['dice', 'Dice'], ['coin', 'Coin'], ['lantern', 'Lantern']];
  const curKind = p => on(p, 's_cursor') ? ((p.sOn || {}).cursor || 'star') : null;
  const cursor = () => { const p = P(), k = on(p, 's_cursor') ? ((p.sOn || {}).cursor || 'star') : null, url = k && A().icon && A().icon.url ? A().icon.url(CURS[k] || 'star', 28) : null;
    if (!url) { if (curEl) { curEl.remove(); curEl = null; } return; } if (!curEl) { curEl = document.createElement('style'); curEl.className = 'wlw-cursor'; document.head.appendChild(curEl); }
    const hot = k == 'comet' ? '7 7' : '14 14', css = '*, *::before, *::after { cursor: url(' + url + ') ' + hot + ', auto !important; }'; if (curEl.textContent != css) curEl.textContent = css; };
  document.addEventListener('pointermove', e => { const p = P(); if (!on(p, 's_trail')) return; if (Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) < (lowFx() ? 18 : 8)) return; ptr = {x:e.clientX, y:e.clientY}; parts.push({k:'s', x:e.clientX + rr(-3, 3), y:e.clientY + rr(-3, 3), vx:rr(-20, 20), vy:rr(-30, 0), r:rr(2.5, 4.5), life:.6, c:['#F9BF01', '#FBF7EE', '#9B6AD8', '#64CDF5'][parts.length % 4]}); kick(); }, true);
  document.addEventListener('pointerdown', e => { const p = P(); if (on(p, 's_ripple')) { parts.push({k:'r', x:e.clientX, y:e.clientY, vx:0, vy:0, life:.5}); kick(); }
    if (on(p, 's_squeak') && e.target && e.target.closest && e.target.closest('button') && !A().muted && A().tone) { A().tone(rr(900, 1300), .05, 'sine', .05); setTimeout(() => A().tone(rr(1400, 1700), .05, 'sine', .04), 45); } }, true);
  // dusk / night: one tinted layer over everything (multiply), never takes clicks
  const tint = () => { const p = P(), m = on(p, 's_tint') ? ((p.sOn || {}).tint || 'dusk') : null; if (!m) { if (tintEl) { tintEl.remove(); tintEl = null; } return; }
    if (!tintEl) { tintEl = document.createElement('div'); tintEl.className = 'wlw-tint'; tintEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147481000;mix-blend-mode:multiply;transition:background 1s'; document.body.appendChild(tintEl); }
    tintEl.style.background = m == 'night' ? 'rgba(70,80,130,.42)' : 'rgba(240,160,110,.28)'; };
  setInterval(() => { try { const p = P(); tint(); cursor(); if (anyAnim(p)) kick();
      if (U.seeds(p) >= 1 && !p.sSeen && api()) { api().setP({sSeen:1}); setTimeout(() => api().toast('SOMETHING NEW GREW IN THE PRESTIGE TAB'), 1500); } } catch (e) {} }, 1000);
  // ---------- the hidden song (original): a little music-box tune ----------
  const song = () => { const T = A().tone; if (!T) return; const N = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 523], L = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 3];
    let t = 0; N.forEach((f, i) => { setTimeout(() => { T(f, .22*L[i], 'triangle', .07); T(f/2, .22*L[i], 'sine', .03); }, t*230); t += L[i]; }); };
  // ---------- small full-screen places (Escape or Close leaves; keys are kept from the arcade while open) ----------
  let place = null;
  const openPlace = (title, build) => { if (place) place.close(); const box = document.createElement('div'); box.className = 'wlw-place'; box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#2b2530;display:flex;align-items:center;justify-content:center;font-family:' + ((A().font) || 'sans-serif');
    const c = document.createElement('canvas'); c.style.cssText = 'max-width:100%;max-height:100%;touch-action:none;border:4px solid ' + INK + ';border-radius:18px;background:#EFE3C8'; c.width = 900; c.height = 560; box.appendChild(c);
    const x = document.createElement('button'); x.textContent = 'Close · Esc'; x.className = 'wlw-close'; x.style.cssText = 'position:absolute;top:12px;right:12px;border:3px solid ' + INK + ';border-radius:999px;background:#f6efdc;font:inherit;font-weight:800;font-size:15px;min-height:44px;padding:4px 16px;cursor:pointer'; box.appendChild(x);
    document.body.appendChild(box); let alive = true; const keys = e => { if (e.key == 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; } if (place && place.key) place.key(e); e.stopPropagation(); };
    const close = () => { if (!alive) return; alive = false; document.removeEventListener('keydown', keys, true); document.removeEventListener('keyup', keys, true); box.remove(); place = null; }; x.onclick = close;
    document.addEventListener('keydown', keys, true); document.addEventListener('keyup', keys, true); place = {close, box, alive:() => alive}; build(c, c.getContext('2d'), place); };
  const hollow = () => openPlace('The Hollow', (c, g2, pl) => { let t = 0; const n = U.achCount(P());
    const frame = () => { if (!pl.alive()) return; t += 1/60; const W = 900, H = 560; g2.fillStyle = '#7A5233'; g2.fillRect(0, 0, W, H);
      g2.fillStyle = '#9B6A43'; for (let i = 0; i < 9; i++) g2.fillRect(0, 380 + i*20, W, 18); g2.strokeStyle = '#6E4528'; g2.lineWidth = 3; for (let i = 0; i < 9; i++) { g2.beginPath(); g2.moveTo(0, 380 + i*20); g2.lineTo(W, 380 + i*20); g2.stroke(); }   // floorboards
      g2.fillStyle = '#B08A5A'; g2.beginPath(); g2.ellipse(450, 200, 420, 230, 0, Math.PI, 0); g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 6; g2.stroke();   // the curved wall of the tree
      g2.strokeStyle = '#8A6946'; g2.lineWidth = 3; for (let i = 0; i < 14; i++) { g2.beginPath(); g2.arc(450, 380, 120 + i*22, Math.PI*1.08, Math.PI*1.92); g2.stroke(); }   // rings in the wood
      g2.fillStyle = '#2F3A55'; g2.beginPath(); g2.arc(450, 150, 70, 0, 7); g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 6; g2.stroke(); g2.fillStyle = '#F3EAD6'; g2.beginPath(); g2.arc(475, 135, 22, 0, 7); g2.fill();   // round window and the moon
      g2.fillStyle = '#FBF7EE'; for (let i = 0; i < 6; i++) { g2.beginPath(); g2.arc(410 + (i*37) % 90, 110 + (i*53) % 80, 2, 0, 7); g2.fill(); }
      g2.fillStyle = '#6E4528'; g2.fillRect(120, 200, 200, 14); g2.strokeStyle = INK; g2.lineWidth = 4; g2.strokeRect(120, 200, 200, 14);   // a shelf with a trophy per hundred
      for (let i = 0; i < Math.min(11, Math.floor(n/50)); i++) { const x = 135 + i*17; g2.fillStyle = '#F9BF01'; g2.fillRect(x, 180, 12, 20); g2.strokeStyle = INK; g2.lineWidth = 2.5; g2.strokeRect(x, 180, 12, 20); }
      g2.fillStyle = INK; g2.font = '800 18px ' + (A().font || 'sans-serif'); g2.textAlign = 'center'; g2.fillText(n + ' achievements', 220, 250);
      g2.fillStyle = '#F2C46B'; g2.beginPath(); g2.arc(700, 300, 26 + Math.sin(t*3)*2, 0, 7); g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 4; g2.stroke(); g2.fillStyle = '#6E4528'; g2.fillRect(694, 326, 12, 54); g2.strokeRect(694, 326, 12, 54);   // a glowing lamp
      const bl = (t % 4) < .15, x = 450, y = 345; g2.fillStyle = '#D9C4A2'; g2.beginPath(); g2.arc(x, y, 34, 0, 7); g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 5; g2.stroke();   // the little walker, sitting
      g2.fillStyle = INK; if (bl) { g2.fillRect(x - 13, y - 6, 9, 3); g2.fillRect(x + 4, y - 6, 9, 3); } else { g2.beginPath(); g2.arc(x - 9, y - 5, 3.5, 0, 7); g2.arc(x + 9, y - 5, 3.5, 0, 7); g2.fill(); } g2.fillRect(x - 5, y + 9, 10, 2.5);
      requestAnimationFrame(frame); }; frame(); });
  const catcher = a => openPlace('Star Catcher', (c, g2, pl) => { const W = 900, H = 560; let bx = 450, t = 0, score = 0, stars = [], left = {}, over = false, last = performance.now();
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); bx = (e.clientX - r.left) / r.width * W; }); c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); bx = (e.clientX - r.left) / r.width * W; if (over) { t = 0; score = 0; stars = []; over = false; } });
    pl.key = e => { if (e.key == 'ArrowLeft' || e.key == 'ArrowRight') { e.preventDefault(); left[e.key] = e.type == 'keydown'; } if (e.type == 'keydown' && (e.key == ' ' || e.key == 'Enter') && over) { t = 0; score = 0; stars = []; over = false; } };
    const frame = now => { if (!pl.alive()) return; const dt = Math.min(.05, (now - last)/1000); last = now; if (!over) { t += dt; if (left.ArrowLeft) bx -= 420*dt; if (left.ArrowRight) bx += 420*dt; bx = Math.max(50, Math.min(W - 50, bx));
        if (Math.random() < dt*(1.4 + t*.06)) stars.push({x:rr(30, W - 30), y:-20, v:rr(120, 200) + t*4});
        stars = stars.filter(s => { s.y += s.v*dt; if (s.y > H - 60 && s.y < H - 30 && Math.abs(s.x - bx) < 58) { score++; A().tone && A().tone(880 + score*8, .06, 'triangle', .05); return false; } return s.y < H + 20; });
        if (t >= 30) { over = true; const p = a.P(); if (score > (p.sBest || 0)) a.setP({sBest:score}); } }
      g2.fillStyle = '#3A4558'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#6F7F6A'; g2.fillRect(0, H - 30, W, 30);
      stars.forEach(s => { g2.save(); g2.translate(s.x, s.y); g2.fillStyle = '#F9BF01'; g2.strokeStyle = INK; g2.lineWidth = 3; g2.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, a2 = -Math.PI/2 + i*Math.PI/5; g2.lineTo(Math.cos(a2)*r, Math.sin(a2)*r); } g2.closePath(); g2.fill(); g2.stroke(); g2.restore(); });
      g2.fillStyle = '#B08A5A'; g2.strokeStyle = INK; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(bx - 55, H - 62); g2.lineTo(bx + 55, H - 62); g2.lineTo(bx + 42, H - 32); g2.lineTo(bx - 42, H - 32); g2.closePath(); g2.fill(); g2.stroke();
      g2.fillStyle = '#FBF7EE'; g2.font = '800 24px ' + (A().font || 'sans-serif'); g2.textAlign = 'left'; g2.fillText('Stars: ' + score, 20, 40); g2.textAlign = 'right'; g2.fillText(over ? 'Best: ' + (a.P().sBest || 0) : Math.ceil(30 - t) + ' s', W - 20, 40);
      if (over) { g2.textAlign = 'center'; g2.font = '800 40px ' + (A().font || 'sans-serif'); g2.fillText(score + ' stars caught', W/2, H/2 - 10); g2.font = '700 20px ' + (A().font || 'sans-serif'); g2.fillText('Tap or press Space to play again', W/2, H/2 + 26); }
      requestAnimationFrame(frame); }; requestAnimationFrame(frame); });
  const FORTUNES = ['A small thing you do today will grow into a big one.', 'Someone is about to ask you for a good idea. You have one.', 'Your next try will be your best one yet.', 'Look up tonight. Count three stars, then make a plan.',
    'The quiet path is the fast path today.', 'Somebody will laugh at your joke tomorrow. Make it a good one.', 'Water your seeds. They are almost ready.', 'You will find something you lost, or something better.', 'Today is a good day to start the hard level.', 'Share a snack. It comes back twice.'];
  const flip = () => { const d = document.documentElement; d.style.transition = 'transform .6s'; d.style.transform = 'rotate(180deg)'; setTimeout(() => { d.style.transform = ''; setTimeout(() => { d.style.transition = ''; }, 700); }, 2200); };
  // the buttons on each owned power's card (U.open shows them)
  const tog = (id, label) => (a, row, redraw, pill) => { const p = a.P(), o = on(p, id); row.append(U._el('button', {cls:'wlw-tog', style:pill({background:o ? '#3E8E8A' : '#fff', color:o ? '#fff' : INK, cursor:'pointer'}), onclick:() => { setOn(a, id, !o); redraw(); kick(); }}, (label || 'Switched') + (o ? ': on' : ': off'))); };
  const pick = (id, key, opts) => (a, row, redraw, pill) => { tog(id)(a, row, redraw, pill); const cur = (a.P().sOn || {})[key] || opts[0][0];
    opts.forEach(([v, n]) => row.append(U._el('button', {style:pill({background:cur == v ? '#F9BF01' : '#fff', color:INK, cursor:'pointer'}), onclick:() => { setOn(a, key, v); redraw(); kick(); }}, n))); };
  const act = (label, fn) => (a, row, redraw, pill) => row.append(U._el('button', {cls:'wlw-act', style:pill({background:'#F9BF01', color:INK, cursor:'pointer'}), onclick:() => fn(a)}, label));
  U.TREES.secret.actions = {s_trail:tog('s_trail'), s_ripple:tog('s_ripple'), s_walker:tog('s_walker'), s_squeak:tog('s_squeak'), s_fish:tog('s_fish'),
    s_tint:pick('s_tint', 'tint', [['dusk', 'Dusk'], ['night', 'Night']]), s_weather:pick('s_weather', 'weather', [['snow', 'Snow'], ['leaves', 'Leaves'], ['petals', 'Petals']]),
    s_song:act('Play the song', song), s_room:act('Open the Hollow', () => { U.close(); hollow(); }), s_stars:act('Play Star Catcher', a => { U.close(); catcher(a); }),
    s_cursor:pick('s_cursor', 'cursor', CUR_NAMES), s_halo:tog('s_halo'), s_glow:tog('s_glow'), s_shadow:tog('s_shadow'), s_bubbles:tog('s_bubbles'), s_confetti:tog('s_confetti'), s_chalk:tog('s_chalk'),
    s_well:act('Toss a coin', a => { A().tone && A().tone(1568, .08, 'sine', .05); a.toast('THE WELL SAYS: ' + FORTUNES[Math.floor(Math.random()*FORTUNES.length)].toUpperCase()); }), s_flip:act('Flip the world', () => { U.close(); flip(); })};
  U._whimsy = {song, hollow, catcher, flip, parts:() => parts.length, tint:() => !!tintEl, overlay:() => !!cv, cursor:() => curEl ? curEl.textContent : '', tail:() => tail.length, curNames:() => CUR_NAMES.map(x => x[0]), chalk:() => chalk.length, cur:() => ({...cur})};
})();
