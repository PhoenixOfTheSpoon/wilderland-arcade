// EVENTS-CHAOS (27j): Admin Abuse chaos shown INSIDE games, as a LOOK-ONLY layer on top of the game. It never touches the game:
// pointer-events none, no game state, no speed, no scores, no timers, no payouts, no sound. 'speed' keeps its own old rule.
// ON only when the owner switches it on (config/control.ev.cg, Events pane > Chaos). Off = exactly as before (the floor only).
//   WLChaos.mode() / setMode('full'|'calm')   the player's own switch (localStorage 'wl-evfx-game'; Settings row in qol.js)
//   WLChaos.state()                            {on, calm, kinds, n} for tests
// Never in The Wilds (a separate world: nothing from the arcade goes in).
// CALM (a thin coloured frame and a small label, nothing moving) is used when: the player chose calm here or for all event effects,
// Performance mode is on, the host says so (Learn mode, the Learn games, Snow Kingdom boss fights: 30s, the rest of the Kingdom gets full chaos),
// the Learn Arcade is open, or the device is slow (frames over 40 ms for two seconds).
(function () { const A = window.Arcade = window.Arcade || {games:{}}; const KEY = 'wl-evfx-game';
  const LS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const mode = () => LS(KEY) == 'calm' ? 'calm' : 'full', setMode = m => { try { localStorage.setItem(KEY, m == 'calm' ? 'calm' : 'full'); } catch (e) {} };
  const NAMES = {gravity:'GRAVITY FLIP', disco:'DISCO', frog:'CRITTER MODE', bighead:'BIG HEADS', blizzard:'BLIZZARD', lava:'FLOOR IS LAVA', rainbow:'RAINBOW', speed:'SPEED', stampede:'STAMPEDE', airhorn:'AIR HORN', silly:'SILLY NAMES'};
  const COL = {gravity:'#64CDF5', disco:'#EA55AB', frog:'#00B451', bighead:'#F9BF01', blizzard:'#e6fbff', lava:'#FF4539', rainbow:'#D5F367', speed:'#F9BF01', stampede:'#DAD3B1', airhorn:'#F9BF01', silly:'#EA55AB'};
  let layer = null, cvs = null, g = null, tag = null, frame = null, raf = 0, last = 0, slowT = 0, slow = false, flakes = [], run = [], t0 = 0, st = {on:false, calm:false, kinds:[], n:0};
  const css = () => { if (document.getElementById('wlc-css')) return; const s = document.createElement('style'); s.id = 'wlc-css';
    s.textContent = '#wlc-layer{position:fixed;inset:0;pointer-events:none;z-index:8990;overflow:hidden}#wlc-layer *{pointer-events:none}#wlc-layer canvas{position:absolute;inset:0;width:100%;height:100%}' +
      '#wlc-frame{position:absolute;inset:0;border:5px solid transparent;border-radius:6px;box-sizing:border-box}' +
      '#wlc-tag{position:absolute;left:50%;top:6px;transform:translateX(-50%);background:#121313;color:#EDE9D8;border:2px solid #EDE9D8;border-radius:999px;padding:2px 10px;font:800 11px/1.4 "Uncut Sans","Inter",system-ui,sans-serif;letter-spacing:.1em;white-space:nowrap;opacity:.9}' +
      '.wlc-tint{position:absolute;inset:0;opacity:.13;background:linear-gradient(120deg,#FF4539,#F9BF01,#00B451,#64CDF5,#EA55AB,#FF4539);background-size:300% 300%;animation:wlcTint 9s linear infinite}' +
      '@keyframes wlcTint{0%{background-position:0 50%}100%{background-position:300% 50%}}' +
      '.wlc-disco i{position:absolute;width:46vmax;height:46vmax;border-radius:50%;opacity:.16;animation:wlcSpin 5s ease-in-out infinite alternate}@keyframes wlcSpin{0%{transform:translate(0,0)}100%{transform:translate(22vw,16vh)}}' +
      '.wlc-lava{position:absolute;left:0;right:0;bottom:0;height:16vh;background:linear-gradient(0deg,rgba(255,69,57,.34),rgba(255,69,57,0))}' +
      '.wlc-wob{animation:wlcWob 1.1s ease-in-out}@keyframes wlcWob{0%,100%{transform:rotate(0)}25%{transform:rotate(-1.4deg) scale(.985)}60%{transform:rotate(1.2deg) scale(.985)}}';
    document.head.appendChild(s); };
  const make = () => { css(); layer = document.createElement('div'); layer.id = 'wlc-layer'; layer.setAttribute('aria-hidden', 'true'); cvs = document.createElement('canvas'); g = cvs.getContext('2d');
    frame = document.createElement('div'); frame.id = 'wlc-frame'; tag = document.createElement('div'); tag.id = 'wlc-tag'; layer.append(cvs, frame, tag); document.body.appendChild(layer); };
  const drop = () => { if (layer) layer.remove(); layer = cvs = g = tag = frame = null; flakes = []; run = []; if (raf) cancelAnimationFrame(raf); raf = 0; st = {on:false, calm:false, kinds:[], n:0}; };
  const part = (cls, on, build) => { let e = layer.querySelector('.' + cls); if (on && !e) { e = document.createElement('div'); e.className = cls; if (build) build(e); layer.insertBefore(e, frame); } else if (!on && e) e.remove(); };
  // one small boxy critter for the stampede (house style: thin ink line, a box body, dot eye); drawn, never an emoji
  const critter = (x, y, s, ph) => { g.save(); g.translate(x, y); g.lineWidth = 2; g.strokeStyle = '#221E1F'; g.fillStyle = '#DAD3B1'; g.beginPath(); g.rect(-9*s, -8*s, 18*s, 11*s); g.fill(); g.stroke();
    g.beginPath(); g.rect(6*s, -13*s, 8*s, 8*s); g.fill(); g.stroke(); g.fillStyle = '#221E1F'; g.fillRect(11*s, -10*s, 2*s, 2*s);
    const l = Math.sin(ph)*3*s; g.beginPath(); g.moveTo(-6*s, 3*s); g.lineTo(-6*s + l, 9*s); g.moveTo(6*s, 3*s); g.lineTo(6*s - l, 9*s); g.stroke(); g.restore(); };
  const draw = tn => { raf = 0; if (!layer) return; const dt = Math.min(.1, (tn - last)/1000 || 0); last = tn;
    if (dt > .04) { slowT += dt; if (slowT > 2) slow = true; } else slowT = Math.max(0, slowT - dt);
    const r = Math.min(1.5, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cvs.width != Math.round(W*r) || cvs.height != Math.round(H*r)) { cvs.width = Math.round(W*r); cvs.height = Math.round(H*r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); const K = st.kinds; if (st.calm || !st.on) { flakes.length = 0; run.length = 0; st.n = 0; return; }   /* 27y: a frame that was already queued when calm switched on must not draw (it left frozen snow on screen) */
    if (K.includes('blizzard')) { const cap = Math.min(60, Math.round(W*H/22000)); while (flakes.length < cap) flakes.push({x:Math.random()*W, y:Math.random()*H, v:40 + Math.random()*70, s:1 + Math.random()*2.2, w:Math.random()*6});
      g.fillStyle = 'rgba(255,255,255,.85)'; for (const f of flakes) { f.y += f.v*dt; f.x += Math.sin(f.w += dt)*18*dt - 30*dt; if (f.y > H) { f.y = -4; f.x = Math.random()*W; } if (f.x < -4) f.x = W + 4; g.fillRect(f.x, f.y, f.s, f.s); } } else flakes.length = 0;
    if (K.includes('stampede')) { if (run.length < 5 && Math.random() < dt/1.6) run.push({x:-30, v:150 + Math.random()*120, s:.9 + Math.random()*.5, p:0}); for (const c of run) { c.x += c.v*dt; c.p += dt*16; critter(c.x, 30 + 9*c.s, c.s, c.p); } run = run.filter(c => c.x < W + 30); } else run.length = 0;
    st.n = flakes.length + run.length;
    if (st.on && !st.calm && (K.includes('blizzard') || K.includes('stampede'))) raf = requestAnimationFrame(draw); };
  const sync = () => { const L = window.WLLive, ev = A.ev && A.ev.get ? A.ev.get() : null;
    const inG = !!(L && L.inGame && L.inGame()) || !!(window.WLLearn && window.WLLearn.isOpen && window.WLLearn.isOpen());
    const kinds = ev && ev.cg && inG && L && L.active ? [...new Set(L.active().map(e => e.k).filter(k => NAMES[k]))] : [];
    if (!kinds.length) { if (layer) drop(); return; }
    const calm = mode() == 'calm' || (L.fxMode && L.fxMode() == 'calm') || LS('wl-arcade-lowfx') === '1' || slow || !!(L.calmHere && L.calmHere()) || !!(window.WLLearn && window.WLLearn.isOpen && window.WLLearn.isOpen());
    if (!layer) make(); const was = st.kinds.join(); st.on = true; st.calm = calm; st.kinds = kinds;
    tag.textContent = '◆ ' + kinds.map(k => NAMES[k]).join(' · '); frame.style.borderColor = COL[kinds[0]];
    part('wlc-tint', !calm && kinds.includes('rainbow')); part('wlc-lava', !calm && kinds.includes('lava'));
    part('wlc-disco', !calm && kinds.includes('disco'), e => ['#ff5fd2', '#64CDF5', '#F9BF01', '#00B451'].forEach((c, i) => { const d = document.createElement('i'); d.style.cssText = 'background:radial-gradient(circle,' + c + ' 0,transparent 60%);left:' + (i*25 - 20) + 'vw;top:' + ((i % 2)*40 - 20) + 'vh;animation-delay:' + (i*.7) + 's'; e.appendChild(d); }));
    // Gravity Flip in a game = the drawn FRAME wobbles for a second now and then. The game itself never moves.
    if (!calm && kinds.includes('gravity') && performance.now() - t0 > 7000) { t0 = performance.now(); frame.classList.remove('wlc-wob'); void frame.offsetWidth; frame.classList.add('wlc-wob'); }
    if (calm) { flakes.length = 0; run.length = 0; if (g) g.clearRect(0, 0, cvs.width, cvs.height); st.n = 0; } else if (!raf && (kinds.includes('blizzard') || kinds.includes('stampede'))) { last = performance.now(); raf = requestAnimationFrame(draw); }
    if (was != kinds.join()) slowT = 0; };
  setInterval(sync, 500);
  window.WLChaos = {mode, setMode, state:() => ({...st, kinds:[...st.kinds]}), _sync:sync, _slow:v => { slow = !!v; }};
})();
