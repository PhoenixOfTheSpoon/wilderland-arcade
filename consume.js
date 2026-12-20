// Wilderland Arcade · THE CONSUME GAME, a Developed Game (38o). Jonah, Dec 19-20, 2026: an idle 3D game "sucking treasure out of vaults", idle /
// upgrade, 3D like Dogmageddon, lasers + alarms and guard robots, hose and vacuum upgrades; "developed and call it The Consume Game".
// FIRST PLAYABLE: one vault (The Copper Vault). More vaults come in later builds (the save already has sv.vault).
// HOW IT PLAYS: hold on the vault floor (mouse, finger, or Space) to move the nozzle there and suck. Treasure near the nozzle is pulled in and flies up
//   the hose into the TANK. Empty the tank (button or E) to turn it into LOOT. Loot buys upgrades. The vault slowly refills, forever.
// HAZARDS only PAUSE the suction, never take anything, and never happen while you are away: a LASER sweeps the floor (touch it with the nozzle and
//   the ALARM pauses the hose for a few seconds), a GUARD ROBOT patrols (get the nozzle close and it shoos you: a shorter pause).
// AUTO-VAC: a small second vacuum in the corner earns loot every second, also while the game is closed (up to 8 hours, shown on a card when you come back).
// SAVE (gdata.consume, only ever ADD fields): {v:1, loot, total, tank, up:{suck, wide, tank, auto, muff, disg} (0-10 each), vault:0, t (last time
//   the save was written, for away earnings), snd:1, seen:1 (the help card was shown once)}.
// KEYS (all stopped from reaching the arcade while the game is open): arrows / WASD move the nozzle, Space (hold) sucks, E empties the tank,
//   U opens Upgrades, H opens Help, Escape closes a card, then the game.
// PERFORMANCE: at most 70 treasure pieces (40 in low-detail mode, which follows the arcade's lowFx), no shadows, pixel ratio 1.5 (1 in low-detail).
// Library: three.js from vendor/ (already used by Dogmageddon), loaded only when the game opens. No physics library.
(function () {
  'use strict';
  const INK = '#121313', PAPER = '#EDE9D8', FONT = '"Uncut Sans",system-ui,sans-serif', NAME = 'The Consume Game';
  let T = null, api = null, ov = null, S = null, raf = 0, loading = null;
  const AWAY_MAX = 8*3600;   // seconds of away earnings at most
  // ---------- numbers (all first guesses, recorded in specs/consume-game.md) ----------
  const UPS = [
    {k:'suck', n:'Stronger Suction', d:'Pulls treasure from further away, and faster.', base:15},
    {k:'wide', n:'Wider Hose', d:'More pieces fit up the hose each second.', base:20},
    {k:'tank', n:'Bigger Tank', d:'The tank holds more before you must empty it.', base:25},
    {k:'auto', n:'Auto-Vac', d:'A little vacuum in the corner earns loot every second, also while you are away (up to 8 hours). From level 1 it also empties a full tank for you.', base:40},
    {k:'muff', n:'Alarm Muffler', d:'The laser alarm pauses the hose for a shorter time.', base:30},
    {k:'disg', n:'Robot Disguise', d:'The guard robot notices the nozzle from closer, and its pause is shorter.', base:30}];
  const MAXL = 10;
  const price = (u, L) => Math.round(u.base*Math.pow(1.7, L));
  const lv = k => Math.max(0, Math.min(MAXL, (S.sv.up[k] | 0)));
  const reach = () => 1.3 + .22*lv('suck');               // pull radius (metres)
  const pull = () => 2.2 + .5*lv('suck');                 // pull speed
  const perSec = () => 3 + 1.5*lv('wide');                // pieces into the hose per second
  const cap = () => Math.round(40*Math.pow(1.5, lv('tank')));
  const autoRate = (L = lv('auto')) => L > 0 ? .5*L*Math.pow(1.25, L - 1) : 0;   // loot per second
  const alarmT = () => 4*Math.pow(.82, lv('muff'));
  const robotT = () => 3*Math.pow(.82, lv('disg'));
  const robotR = () => Math.max(.7, 1.6 - .08*lv('disg'));
  const KINDS = {coin:{v:1, w:.70, col:0xe0b341}, gem:{v:5, w:.22, col:0x5aa9c9}, bar:{v:12, w:.08, col:0xd99a3a}};
  // the vault floor (the camera looks at it from the door)
  const FX0 = -6, FX1 = 6, FZ0 = -11, FZ1 = -1.2;
  // ---------- small helpers ----------
  const el = (tag, css, txt) => { const e = document.createElement(tag); if (css) Object.assign(e.style, css); if (txt != null) e.textContent = txt; return e; };
  const btn = (txt, bg, fn, tag) => { const b = el('button', {font:'900 15px ' + FONT, padding:'10px 16px', minHeight:'42px', borderRadius:'999px', border:'2px solid ' + INK, background:bg, color:INK, cursor:'pointer', touchAction:'manipulation'}, txt); b.dataset.cg = tag; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
  const fmt = n => { n = Math.floor(n); if (n < 1e4) return String(n); const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi']; let i = -1; while (n >= 1e3 && i < u.length - 1) { n /= 1e3; i++; } return (n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i]; };
  const load = () => loading || (loading = import(new URL('vendor/three.module.min.js', document.baseURI).href).then(m => { T = m; }).catch(e => { loading = null; throw e; }));
  const fresh = () => ({v:1, loot:0, total:0, tank:0, up:{}, vault:0, snd:1});
  const save0 = () => { let s = null; try { s = api.cloud.get(); } catch (e) {} return s && typeof s == 'object' && s.v ? s : null; };
  const save = () => { if (!S) return; S.sv.t = Date.now(); try { api.cloud.set(S.sv); } catch (e) {} };
  // ---------- sound: tiny Web Audio blips, no files ----------
  let AC = null;
  const tone = (f, d, type, vol, f2) => { if (!S || !S.sv.snd || (window.Arcade && window.Arcade.muted)) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} };
  const sfx = n => { if (n == 'in') tone(700 + Math.random()*300, .07, 'triangle', .025); else if (n == 'alarm') { tone(880, .25, 'square', .03, 660); setTimeout(() => tone(880, .25, 'square', .03, 660), 300); } else if (n == 'robot') tone(220, .3, 'sawtooth', .03, 140); else if (n == 'cash') { tone(988, .08, 'triangle', .05); setTimeout(() => tone(1319, .18, 'triangle', .05), 90); } else if (n == 'buy') tone(523, .15, 'triangle', .05, 784); };
  // ---------- 3D helpers: flat toon colours with a dark outline (an inverted, slightly bigger black shell), as in Dogmageddon ----------
  const outline = (mesh, k) => { const o = new T.Mesh(mesh.geometry, S.inkMat); o.scale.setScalar(k || 1.08); mesh.add(o); return mesh; };
  const mk = (geo, col, k) => outline(new T.Mesh(geo, new T.MeshToonMaterial({color:col})), k);
  // ---------- the scene ----------
  const buildScene = () => {
    const sc = S.scene; sc.add(new T.AmbientLight(0xffffff, 1.4)); const sun = new T.DirectionalLight(0xfff2d8, 2); sun.position.set(-5, 12, 6); sc.add(sun);
    // the vault: floor, three walls, a ceiling lip, the big round door swung open at the front left
    const floor = new T.Mesh(new T.PlaneGeometry(14, 12), new T.MeshToonMaterial({color:0x8a7f6c})); floor.rotation.x = -Math.PI/2; floor.position.set(0, 0, -6.1); sc.add(floor);
    for (let i = 0; i < 7; i++) { const ln = new T.Mesh(new T.BoxGeometry(14, .02, .05), S.inkMat2); ln.position.set(0, .01, -11.6 + i*1.7); sc.add(ln); }   // floor tiles
    const wallM = 0x6f675c; [[0, 2.5, -12.2, 14.4, 5, .4], [-7.2, 2.5, -6.1, .4, 5, 12.6], [7.2, 2.5, -6.1, .4, 5, 12.6]].forEach(([x, y, z, w, h, d]) => { const m = mk(new T.BoxGeometry(w, h, d), wallM, 1.01); m.position.set(x, y, z); sc.add(m); });
    for (let i = 0; i < 4; i++) { const r = mk(new T.BoxGeometry(.3, 5, .3), 0x4a4640, 1.05); r.position.set(-6.9, 2.5, -11.5 + i*3.4); sc.add(r); const r2 = r.clone(); r2.position.x = 6.9; sc.add(r2); }   // iron ribs
    // shelves of treasure along the back wall (scenery)
    const shelf = mk(new T.BoxGeometry(12, .25, 1), 0x5a4a38); shelf.position.set(0, 2.2, -11.5); sc.add(shelf);
    for (let i = 0; i < 9; i++) { const c = mk(new T.CylinderGeometry(.3, .3, .5, 10), 0xe0b341); c.position.set(-5 + i*1.25, 2.6, -11.5); sc.add(c); }
    // the big round door, swung open
    const door = new T.Group(); const disc = mk(new T.CylinderGeometry(2.4, 2.4, .5, 28), 0x9aa6b8, 1.03); disc.rotation.x = Math.PI/2; door.add(disc); const hub = mk(new T.CylinderGeometry(.6, .6, .7, 16), 0x5f6a7a); hub.rotation.x = Math.PI/2; door.add(hub);
    for (let i = 0; i < 4; i++) { const sp = mk(new T.BoxGeometry(.18, 1.7, .18), 0x5f6a7a); sp.position.set(Math.cos(i*Math.PI/2)*.9, Math.sin(i*Math.PI/2)*.9, .4); sp.rotation.z = i*Math.PI/2 + Math.PI/2; door.add(sp); }
    door.position.set(7.4, 2.6, -.4); door.rotation.y = 1.3; sc.add(door);
    // the vacuum machine on its cart, outside the vault
    const vac = new T.Group(); const body = mk(new T.CylinderGeometry(1.1, 1.2, 1.8, 18), 0xc24a3a); body.position.y = 1.3; vac.add(body); const lid = mk(new T.CylinderGeometry(1.15, 1.15, .3, 18), 0x4a4640); lid.position.y = 2.35; vac.add(lid);
    const cart = mk(new T.BoxGeometry(2.6, .3, 2.2), 0x6f675c); cart.position.y = .35; vac.add(cart); [[-1, -.9], [1, -.9], [-1, .9], [1, .9]].forEach(([x, z]) => { const w = mk(new T.CylinderGeometry(.25, .25, .2, 12), 0x221e1f); w.rotation.x = Math.PI/2; w.position.set(x, .25, z); vac.add(w); });
    // tank window: a glass strip whose gold fill rises with the tank
    const win = new T.Mesh(new T.BoxGeometry(.5, 1.3, .1), new T.MeshToonMaterial({color:0xbfe0e0})); win.position.set(0, 1.3, 1.17); vac.add(win);
    S.fill = new T.Mesh(new T.BoxGeometry(.44, 1.24, .12), new T.MeshToonMaterial({color:0xe0b341})); S.fill.position.set(0, .68, 1.18); vac.add(S.fill);
    vac.position.set(-4.4, 0, .9); vac.rotation.y = .5; sc.add(vac); S.vac = vac;
    // the hose: rebuilt only when the nozzle moves
    S.hoseMat = new T.MeshToonMaterial({color:0x5a8f96}); S.hoseInk = new T.MeshBasicMaterial({color:0x121313, side:T.BackSide});
    S.nozzle = new T.Group(); const nz = mk(new T.CylinderGeometry(.22, .45, .7, 14), 0x4a4640); nz.position.y = .35; S.nozzle.add(nz); S.ring = new T.Mesh(new T.RingGeometry(.9, 1, 40), new T.MeshBasicMaterial({color:0xf2e6b0, transparent:true, opacity:.6, side:T.DoubleSide})); S.ring.rotation.x = -Math.PI/2; S.ring.position.y = .03; S.nozzle.add(S.ring); sc.add(S.nozzle);
    // the laser: two emitters on the side walls and a beam across the floor
    S.laser = new T.Group(); const beam = new T.Mesh(new T.BoxGeometry(14, .08, .08), new T.MeshBasicMaterial({color:0xff4539})); beam.position.y = .35; S.laser.add(beam); S.beam = beam;
    const glow = new T.Mesh(new T.BoxGeometry(14, .3, .3), new T.MeshBasicMaterial({color:0xff4539, transparent:true, opacity:.25})); glow.position.y = .35; S.laser.add(glow);
    [-6.9, 6.9].forEach(x => { const e = mk(new T.BoxGeometry(.4, .6, .5), 0x4a4640); e.position.set(x, .35, 0); S.laser.add(e); }); sc.add(S.laser);
    // the guard robot
    const rb = new T.Group(); const rbody = mk(new T.CylinderGeometry(.55, .65, 1.1, 16), 0xb9c2ac); rbody.position.y = .75; rb.add(rbody); const head = mk(new T.SphereGeometry(.5, 16, 12, 0, Math.PI*2, 0, Math.PI/2), 0x9aa6b8); head.position.y = 1.3; rb.add(head);
    S.eye = new T.Mesh(new T.SphereGeometry(.13, 10, 8), new T.MeshBasicMaterial({color:0x64cdf5})); S.eye.position.set(0, 1.5, .42); rb.add(S.eye); const ant = mk(new T.CylinderGeometry(.04, .04, .45, 6), 0x221e1f); ant.position.y = 1.95; rb.add(ant); const tip = mk(new T.SphereGeometry(.1, 8, 6), 0xf9bf01); tip.position.y = 2.2; rb.add(tip);
    [-.3, .3].forEach(x => { const w = mk(new T.CylinderGeometry(.18, .18, .15, 10), 0x221e1f); w.rotation.z = Math.PI/2; w.position.set(x, .18, 0); rb.add(w); }); sc.add(rb); S.robot = rb;
    // the Auto-Vac: a little machine in the front right corner, shown from Auto-Vac level 1
    const av = new T.Group(); const ab = mk(new T.CylinderGeometry(.5, .55, .9, 14), 0x7fb86a); ab.position.y = .5; av.add(ab); const ah = mk(new T.CylinderGeometry(.08, .08, 2.4, 8), 0x5a8f96); ah.rotation.z = Math.PI/2.6; ah.position.set(-.7, .8, -.6); av.add(ah); av.position.set(6.1, 0, -10.9); av.rotation.y = -.6; sc.add(av); S.autoVac = av;
    // the alarm lamp over the door
    S.lamp = new T.Mesh(new T.SphereGeometry(.35, 12, 10), new T.MeshBasicMaterial({color:0x6a2a24})); S.lamp.position.set(0, 4.3, -11.8); sc.add(S.lamp);
    // treasure: shared geometries and materials
    S.geo = {coin:new T.CylinderGeometry(.2, .2, .08, 12), gem:new T.OctahedronGeometry(.22), bar:new T.BoxGeometry(.5, .18, .25)};
    S.mat = {}; for (const k in KINDS) S.mat[k] = new T.MeshToonMaterial({color:KINDS[k].col});
  };
  const hoseCurve = () => { const n = S.nz; return new T.CatmullRomCurve3([new T.Vector3(-4.4, 2.4, .9), new T.Vector3(-3.6, 3.6, -.2), new T.Vector3((n.x - 3.6)/2, 2.8, (n.z - .2)/2), new T.Vector3(n.x, 1.4, n.z + .2), new T.Vector3(n.x, .72, n.z)]); };
  const hose = () => { const c = hoseCurve(); S.curve = c; const g = new T.TubeGeometry(c, S.low ? 18 : 30, .16, 8, false); if (!S.hose) { S.hose = new T.Mesh(g, S.hoseMat); const o = new T.Mesh(g, S.hoseInk); o.scale.setScalar(1); S.hoseO = o; S.scene.add(S.hose); S.scene.add(o); } else { S.hose.geometry.dispose(); S.hose.geometry = g; S.hoseO.geometry = new T.TubeGeometry(c, S.low ? 18 : 30, .21, 8, false); } };
  // ---------- treasure ----------
  const maxPieces = () => S.low ? 40 : 70;
  const pick = () => { let r = Math.random(); for (const k in KINDS) { r -= KINDS[k].w; if (r <= 0) return k; } return 'coin'; };
  const spawn = (x, z) => { const k = pick(), m = outline(new T.Mesh(S.geo[k], S.mat[k]), 1.15); const p = {k, m, x:x != null ? x : FX0 + .6 + Math.random()*(FX1 - FX0 - 1.2), z:z != null ? z : FZ0 + .6 + Math.random()*(FZ1 - FZ0 - 1.4), st:'rest', t:0, y:.1, spin:Math.random()*6}; m.position.set(p.x, .1, p.z); m.rotation.y = p.spin; if (k == 'coin') m.rotation.x = .2; S.scene.add(m); S.items.push(p); return p; };
  const drop = p => { S.scene.remove(p.m); const i = S.items.indexOf(p); if (i >= 0) S.items.splice(i, 1); };
  // ---------- the HUD and cards ----------
  let hudEl = null, cardEl = null, toastEl = null, toastT = 0, stEl = null, tankEl = null, emptyB = null;
  const toast = t => { if (!toastEl) return; toastEl.textContent = t; toastEl.style.opacity = '1'; toastT = 2.6; };
  const hideCard = () => { if (cardEl) { cardEl.remove(); cardEl = null; } };
  const card = (tag, w) => { hideCard(); cardEl = el('div', {position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)', background:PAPER, border:'3px solid ' + INK, borderRadius:'18px', padding:'16px 18px', color:INK, font:'500 14px ' + FONT, width:'min(' + (w || 380) + 'px, 92vw)', maxHeight:'86vh', overflow:'auto', boxSizing:'border-box', zIndex:'5'}); cardEl.dataset.cgCard = tag; cardEl.addEventListener('pointerdown', e => e.stopPropagation()); ov.append(cardEl); return cardEl; };
  const hud = () => { if (!hudEl) return; const sv = S.sv; hudEl.firstChild.textContent = 'Loot ' + fmt(sv.loot); const c = cap(), f = Math.min(1, sv.tank/c); tankEl.firstChild.style.width = (f*100).toFixed(1) + '%'; tankEl.lastChild.textContent = 'Tank ' + fmt(sv.tank) + ' / ' + fmt(c); emptyB.disabled = sv.tank <= 0; emptyB.style.opacity = sv.tank > 0 ? '1' : '.5';
    const pause = Math.max(S.alarm, S.shoo); stEl.textContent = S.alarm > 0 ? 'ALARM! The hose is paused ' + S.alarm.toFixed(1) + ' s' : S.shoo > 0 ? 'The guard robot shoos you: paused ' + S.shoo.toFixed(1) + ' s' : sv.tank >= c ? 'The tank is full: empty it' : autoRate() > 0 ? 'Auto-Vac: ' + autoRate().toFixed(1) + ' loot a second' : ''; stEl.style.background = pause > 0 ? '#FF4539' : sv.tank >= c ? '#F9BF01' : 'transparent'; stEl.style.border = stEl.textContent && (pause > 0 || sv.tank >= c) ? '2px solid ' + INK : '0'; };
  const helpCard = () => { const c = card('help', 400); c.append(el('div', {font:'900 21px ' + FONT, marginBottom:'6px'}, NAME),
    el('div', {marginBottom:'8px'}, 'You run a giant vacuum. Hold on the vault floor (or hold Space) to move the nozzle there and suck up the treasure. It flies up the hose into your tank.'),
    el('div', {marginBottom:'8px'}, 'Empty the tank (the button, or E) to turn it into loot, then spend loot on Upgrades. The vault slowly fills up again, forever.'),
    el('div', {marginBottom:'8px'}, 'Watch out: the red LASER sweeps the floor. Touch it with the nozzle and the alarm pauses your hose. The GUARD ROBOT shoos the nozzle away if it gets close, for a shorter pause. Nothing is ever taken from you.'),
    el('div', {marginBottom:'12px'}, 'Move the nozzle with the arrow keys or WASD too. U opens Upgrades, H this card, Escape closes a card, then the game.'));
    const f = el('div', {display:'flex', gap:'8px', flexWrap:'wrap'}); f.append(btn('Got it', '#D5F367', hideCard, 'ok'), btn('Sound: ' + (S.sv.snd ? 'on' : 'off'), '#fff', () => { S.sv.snd = S.sv.snd ? 0 : 1; save(); helpCard(); }, 'snd')); c.append(f); };
  const buy = k => { const u = UPS.find(q => q.k == k), L = lv(k); if (L >= MAXL) return; const p = price(u, L); if (S.sv.loot < p) { toast('You need ' + fmt(p) + ' loot.'); return; } S.sv.loot -= p; S.sv.up[k] = L + 1; sfx('buy'); save(); if (k == 'auto') S.autoVac.visible = true; upCard(); hud(); };
  const upCard = () => { const c = card('up', 440); c.append(el('div', {font:'900 21px ' + FONT, marginBottom:'2px'}, 'Upgrades'), el('div', {marginBottom:'10px'}, 'You have ' + fmt(S.sv.loot) + ' loot.'));
    UPS.forEach(u => { const L = lv(u.k), max = L >= MAXL, p = price(u, L), row = el('div', {display:'flex', alignItems:'center', gap:'10px', borderTop:'2px solid ' + INK, padding:'8px 0'}); row.dataset.cgUp = u.k;
      const txt = el('div', {flex:'1'}); txt.append(el('div', {font:'900 15px ' + FONT}, u.n + '  ·  Lv ' + L + (max ? ' (max)' : '')), el('div', {fontSize:'13px'}, u.d)); row.append(txt);
      const b = btn(max ? 'Max' : fmt(p), max ? '#ccc' : S.sv.loot >= p ? '#D5F367' : '#fff', () => buy(u.k), 'buy-' + u.k); if (max) b.disabled = true; row.append(b); c.append(row); });
    c.append(el('div', {fontSize:'12px', margin:'6px 0 10px'}, 'More vaults are on the way.'), btn('Back', '#fff', hideCard, 'back')); };
  const awayCard = (sec, got) => { const c = card('away', 340); const h = Math.floor(sec/3600), m = Math.floor(sec % 3600/60); c.append(el('div', {font:'900 21px ' + FONT, marginBottom:'6px'}, 'While you were away'), el('div', {marginBottom:'12px'}, 'Your Auto-Vac kept working for ' + (h ? h + ' h ' : '') + m + ' min' + (sec >= AWAY_MAX ? ' (8 hours is the most it keeps going)' : '') + ' and earned ' + fmt(got) + ' loot.'), btn('Collect', '#D5F367', hideCard, 'collect')); };
  const empty = () => { const n = S.sv.tank; if (n <= 0) return; S.sv.loot += n; S.sv.total = (S.sv.total || 0) + n; S.sv.tank = 0; S.full = 0; sfx('cash'); toast('+' + fmt(n) + ' loot'); save(); hud(); };
  // ---------- input ----------
  const ptr = {down:false, id:null}; const keys = {};
  const toFloor = e => { const r = S.cv.getBoundingClientRect(); const v = new T.Vector2(((e.clientX - r.left)/r.width)*2 - 1, -((e.clientY - r.top)/r.height)*2 + 1); S.ray.setFromCamera(v, S.cam); const hit = new T.Vector3(); if (!S.ray.ray.intersectPlane(S.plane, hit)) return null; return hit; };
  const aimAt = h => { if (!h) return; S.goal.x = Math.max(FX0 + .5, Math.min(FX1 - .5, h.x)); S.goal.z = Math.max(FZ0 + .5, Math.min(FZ1 - .2, h.z)); };
  const onDown = e => { if (cardEl) return; ptr.down = true; ptr.id = e.pointerId; try { S.cv.setPointerCapture(e.pointerId); } catch (x) {} aimAt(toFloor(e)); };
  const onMove = e => { if (!ptr.down || e.pointerId != ptr.id) return; aimAt(toFloor(e)); };
  const onUp = e => { if (e.pointerId != ptr.id) return; ptr.down = false; ptr.id = null; };
  const onKey = e => { if (!ov) return; e.stopPropagation(); const k = e.key, kl = k.length == 1 ? k.toLowerCase() : k, dn = e.type == 'keydown';
    if (k == 'Escape') { e.preventDefault(); if (!dn) return; if (cardEl) { hideCard(); return; } window.WLConsume.close(); return; }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's', ' '].includes(kl)) { e.preventDefault(); keys[kl] = dn; return; }
    if (!dn) return; if (kl == 'e') { e.preventDefault(); empty(); } else if (kl == 'u') { e.preventDefault(); if (cardEl && cardEl.dataset.cgCard == 'up') hideCard(); else upCard(); } else if (kl == 'h') { e.preventDefault(); if (cardEl && cardEl.dataset.cgCard == 'help') hideCard(); else helpCard(); } };
  // ---------- the loop ----------
  const sucking = () => (ptr.down || keys[' ']) && !cardEl;
  const step = dt => { const sv = S.sv; S.time += dt;
    // keyboard moves the goal
    const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), kz = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0); if (kx || kz) { S.goal.x = Math.max(FX0 + .5, Math.min(FX1 - .5, S.goal.x + kx*dt*5)); S.goal.z = Math.max(FZ0 + .5, Math.min(FZ1 - .2, S.goal.z + kz*dt*5)); }
    // the nozzle glides toward the goal; the hose is rebuilt when it moved
    const dx = S.goal.x - S.nz.x, dz = S.goal.z - S.nz.z, d = Math.hypot(dx, dz); if (d > .01) { const mv = Math.min(d, dt*9); S.nz.x += dx/d*mv; S.nz.z += dz/d*mv; S.hoseDirty = 1; }
    S.nozzle.position.set(S.nz.x, 0, S.nz.z); if (S.hoseDirty) { S.hoseT = (S.hoseT || 0) + dt; if (S.hoseT > (S.low ? .08 : .03)) { S.hoseT = 0; S.hoseDirty = 0; hose(); } }
    // the laser sweeps back and forth across the vault (period 9 s)
    const lz = FZ0 + .8 + (FZ1 - FZ0 - 1.2)*(.5 - .5*Math.cos(S.time*2*Math.PI/9)); S.laser.position.z = lz; S.beam.visible = S.alarm <= 0 || Math.floor(S.time*6) % 2 == 0;
    // the robot patrols a loop and turns to look at a nozzle that comes near
    const a = S.time*.35, rx = Math.cos(a)*4, rz = -6.4 + Math.sin(a*2)*2.8; S.robot.position.set(rx, 0, rz); const rd = Math.hypot(S.nz.x - rx, S.nz.z - rz), near = rd < robotR(); S.robot.rotation.y = near ? Math.atan2(S.nz.x - rx, S.nz.z - rz) : Math.atan2(-Math.sin(a)*4, Math.cos(a*2)*5.6);
    S.eye.material.color.setHex(near || S.shoo > 0 ? 0xff4539 : 0x64cdf5);
    // hazards: only a pause, and a short rest after each one so a pause cannot chain forever
    S.alarm = Math.max(0, S.alarm - dt); S.shoo = Math.max(0, S.shoo - dt); S.calm = Math.max(0, S.calm - dt);
    if (S.calm <= 0 && S.alarm <= 0 && S.shoo <= 0 && !cardEl) {   /* no hazard while a card is open */ if (Math.abs(S.nz.z - lz) < .45) { S.alarm = alarmT(); S.calm = S.alarm + 1.5; S.alarms = (S.alarms || 0) + 1; sfx('alarm'); toast('ALARM! The laser saw your nozzle.'); } else if (near) { S.shoo = robotT(); S.calm = S.shoo + 1.5; S.shoos = (S.shoos || 0) + 1; sfx('robot'); toast('The guard robot shoos your nozzle away.'); } }
    S.lamp.material.color.setHex(S.alarm > 0 && Math.floor(S.time*5) % 2 == 0 ? 0xff4539 : 0x6a2a24);
    // suction
    const paused = S.alarm > 0 || S.shoo > 0, c = cap(), full = sv.tank >= c, on = sucking() && !paused && !full; S.ring.scale.setScalar(reach()); S.ring.material.opacity = on ? .55 + .25*Math.sin(S.time*14) : .25; S.ring.material.color.setHex(paused ? 0xff4539 : 0xf2e6b0);
    if (full && !S.full) { S.full = 1; if (lv('auto') > 0) empty(); else toast('The tank is full. Empty it to get your loot.'); }
    S.quota = Math.min(perSec(), (S.quota || 0) + dt*perSec()); const R = reach(), P = pull();
    for (let i = S.items.length - 1; i >= 0; i--) { const p = S.items[i];
      if (p.st == 'rest') { p.m.rotation.y += dt*.6; if (!on) continue; const ex = S.nz.x - p.x, ez = S.nz.z - p.z, ed = Math.hypot(ex, ez); if (ed > R) continue;
        if (ed < .4) { if (S.quota >= 1 && sv.tank + KINDS[p.k].v <= c + KINDS[p.k].v) { S.quota -= 1; p.st = 'fly'; p.t = 0; } continue; }
        const sp = Math.min(ed, dt*P*(1.4 - ed/R)); p.x += ex/ed*sp; p.z += ez/ed*sp; p.y = .1 + (1 - ed/R)*.4; p.m.position.set(p.x, p.y, p.z); p.m.rotation.x += dt*8; }
      else { p.t += dt/.5; if (p.t >= 1) { sv.tank = Math.min(c + KINDS[p.k].v, sv.tank + KINDS[p.k].v); S.got = (S.got || 0) + 1; if (Math.random() < .5) sfx('in'); drop(p); continue; } const q = S.curve.getPoint(1 - p.t); p.m.position.copy(q); p.m.scale.setScalar(1 - p.t*.5); } }
    // the vault refills (faster when it is nearly empty), up to the piece limit
    S.refill += dt*(1.2 + 2.5*(1 - S.items.length/maxPieces())); while (S.refill >= 1) { S.refill -= 1; if (S.items.length < maxPieces()) spawn(); }
    // Auto-Vac: loot every second (no hazards touch it)
    const ar = autoRate(); if (ar > 0) { S.autoAcc += ar*dt; if (S.autoAcc >= 1) { const n = Math.floor(S.autoAcc); S.autoAcc -= n; sv.loot += n; sv.total = (sv.total || 0) + n; } S.autoVac.rotation.y = Math.sin(S.time*3)*.08; }
    // the tank window fills
    const f = Math.max(.02, Math.min(1, sv.tank/c)); S.fill.scale.y = f; S.fill.position.y = .68 + 1.24*f/2; S.fill.material.color.setHex(full ? 0xf9bf01 : 0xe0b341);
    S.saveT += dt; if (S.saveT > 10) { S.saveT = 0; save(); } S.hudT += dt; if (S.hudT > .15) { S.hudT = 0; hud(); } };
  const frame = now => { if (!ov) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - (S.last || now))/1000); S.last = now; step(dt);
    if (toastT > 0) { toastT -= dt; if (toastT <= 0 && toastEl) toastEl.style.opacity = '0'; } S.ren.render(S.scene, S.cam); };
  const resize = () => { if (!ov || !S || !S.ren) return; const w = S.cv.clientWidth || innerWidth, h = S.cv.clientHeight || innerHeight; S.ren.setSize(w, h, false); S.cam.aspect = w/Math.max(1, h); const tall = h > w; S.cam.fov = tall ? 70 : 50; S.cam.position.set(0, tall ? 14 : 11, tall ? 9 : 8); S.cam.lookAt(0, 0, -4.6); S.cam.updateProjectionMatrix(); };
  // ---------- open / close ----------
  const build = () => { const low = !!(api.lowFx && api.lowFx()); const sv = save0() || fresh(); sv.up = sv.up && typeof sv.up == 'object' ? sv.up : {}; sv.loot = Number(sv.loot) || 0; sv.total = Number(sv.total) || 0; sv.tank = Number(sv.tank) || 0; if (sv.snd == null) sv.snd = 1;
    S = {low, sv, items:[], time:0, nz:{x:0, z:-4}, goal:{x:0, z:-4}, alarm:0, shoo:0, calm:2, refill:0, autoAcc:0, saveT:0, hudT:0, hoseDirty:1};
    S.cv = el('canvas', {display:'block', width:'100%', height:'100%', touchAction:'none'}); ov.append(S.cv);
    try { S.ren = new T.WebGLRenderer({canvas:S.cv, antialias:!low, powerPreference:'low-power'}); } catch (e) { S.ren = null; } if (!S.ren) return false;
    S.ren.setPixelRatio(Math.min(low ? 1 : 1.5, window.devicePixelRatio || 1)); S.scene = new T.Scene(); S.scene.background = new T.Color(0x3a3540); S.cam = new T.PerspectiveCamera(50, 1, .1, 200); S.ray = new T.Raycaster(); S.plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    S.inkMat = new T.MeshBasicMaterial({color:0x121313, side:T.BackSide}); S.inkMat2 = new T.MeshBasicMaterial({color:0x221e1f});
    buildScene(); S.autoVac.visible = lv('auto') > 0; hose(); for (let i = 0; i < Math.round(maxPieces()*.7); i++) spawn();
    // HUD
    hudEl = el('div', {position:'absolute', left:'10px', top:'10px', display:'flex', flexDirection:'column', gap:'6px', alignItems:'flex-start', zIndex:'2', pointerEvents:'none'});
    hudEl.append(el('div', {font:'900 20px ' + FONT, background:'#F9BF01', border:'2px solid ' + INK, borderRadius:'12px', padding:'4px 12px', color:INK}, 'Loot 0'));
    tankEl = el('div', {position:'relative', width:'190px', height:'26px', background:PAPER, border:'2px solid ' + INK, borderRadius:'10px', overflow:'hidden'}); tankEl.append(el('div', {position:'absolute', left:'0', top:'0', bottom:'0', width:'0%', background:'#e0b341'}), el('div', {position:'absolute', inset:'0', font:'900 13px ' + FONT, color:INK, display:'flex', alignItems:'center', justifyContent:'center'}, 'Tank')); tankEl.dataset.cgTank = '1'; hudEl.append(tankEl);
    stEl = el('div', {font:'800 13px ' + FONT, color:INK, borderRadius:'10px', padding:'3px 10px', maxWidth:'60vw'}); stEl.dataset.cgSt = '1'; hudEl.append(stEl); ov.append(hudEl);
    const side = el('div', {position:'absolute', right:'10px', top:'10px', display:'flex', gap:'6px', flexWrap:'wrap', justifyContent:'flex-end', maxWidth:'60vw', zIndex:'2'}); side.append(btn('Upgrades', '#D5F367', upCard, 'upgrades'), btn('Help', '#fff', helpCard, 'help'), btn('Close', '#fff', () => window.WLConsume.close(), 'close')); ov.append(side);
    emptyB = btn('Empty tank', '#F9BF01', empty, 'empty'); Object.assign(emptyB.style, {position:'absolute', right:'10px', bottom:'14px', zIndex:'2', font:'900 17px ' + FONT, padding:'12px 22px'}); ov.append(emptyB);
    ov.append(el('div', {position:'absolute', left:'10px', bottom:'16px', right:'190px', color:PAPER, font:'700 13px ' + FONT, pointerEvents:'none', zIndex:'2'}, 'Hold on the floor to suck. Keep the nozzle out of the red laser and away from the robot.'));
    toastEl = el('div', {position:'absolute', left:'50%', bottom:'74px', transform:'translateX(-50%)', background:INK, color:PAPER, padding:'8px 14px', borderRadius:'12px', font:'800 14px ' + FONT, opacity:'0', transition:'opacity .3s', pointerEvents:'none', zIndex:'4', textAlign:'center', maxWidth:'86vw'}); ov.append(toastEl);
    S.cv.addEventListener('pointerdown', onDown); S.cv.addEventListener('pointermove', onMove); S.cv.addEventListener('pointerup', onUp); S.cv.addEventListener('pointercancel', onUp); S.cv.addEventListener('contextmenu', e => e.preventDefault());
    // away earnings: only the Auto-Vac, at most 8 hours, never any hazard
    const away = sv.t ? Math.max(0, Math.min(AWAY_MAX, (Date.now() - sv.t)/1000)) : 0, got = Math.floor(autoRate()*away);
    resize(); hud();
    if (got > 0 && away >= 60) { sv.loot += got; sv.total += got; save(); awayCard(away, got); } else if (!sv.seen) { sv.seen = 1; save(); helpCard(); }
    return true; };
  const noGL = why => { ov.textContent = ''; const c = el('div', {margin:'auto', background:PAPER, border:'3px solid ' + INK, borderRadius:'18px', padding:'20px', maxWidth:'360px', textAlign:'center', color:INK, font:'500 15px ' + FONT}); c.dataset.cgNogl = '1'; c.append(el('div', {font:'900 20px ' + FONT, marginBottom:'8px'}, NAME + ' cannot start here'), el('div', {marginBottom:'12px'}, why), btn('Close', '#fff', () => window.WLConsume.close(), 'close')); ov.style.display = 'flex'; ov.append(c); };
  window.WLConsume = {
    isOpen:() => !!ov,
    open:a => { if (ov) return; api = a; ov = el('div', {position:'fixed', inset:'0', zIndex:'99960', background:'#3a3540', overflow:'hidden', userSelect:'none', WebkitUserSelect:'none'}); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', NAME); document.body.append(ov);
      const wait = el('div', {position:'absolute', inset:'0', display:'flex', alignItems:'center', justifyContent:'center', font:'900 20px ' + FONT, color:PAPER}, 'Opening the vault...'); ov.append(wait); window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey, true); window.addEventListener('resize', resize);
      load().then(() => { if (!ov) return; wait.remove(); let ok = false; try { ok = build(); } catch (e) { console.error('[consume]', e); ok = false; } if (!ok) { noGL('This device or browser could not start 3D graphics (WebGL). Try another browser, or turn on hardware acceleration.'); return; } raf = requestAnimationFrame(frame); }).catch(() => { if (ov) noGL('The 3D library could not load. Check your connection and try again.'); }); },
    close:() => { if (!ov) return; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKey, true); window.removeEventListener('resize', resize); for (const k in keys) keys[k] = false; ptr.down = false;
      try { if (S && S.sv && S.ren) save(); } catch (e) {} try { if (S && S.ren) { S.ren.dispose(); S.ren.forceContextLoss && S.ren.forceContextLoss(); } } catch (e) {} ov.remove(); ov = null; hudEl = cardEl = toastEl = stEl = tankEl = emptyB = null; S = null; try { api && api.closed && api.closed(); } catch (e) {} },
    // for tests: run the loop by hand, aim, hold, read the state
    _dbg:{S:() => S, run:(sec, hold) => { const was = keys[' ']; keys[' '] = !!hold; for (let t = 0; t < sec; t += 1/30) step(1/30); keys[' '] = was; }, aim:(x, z) => { S.goal.x = x; S.goal.z = z; S.nz.x = x; S.nz.z = z; S.hoseDirty = 1; }, empty:() => empty(), buy:k => buy(k), UPS, price, autoRate, cap:() => cap(), reach:() => reach(), alarmT:() => alarmT(), robotT:() => robotT(), spawn:(x, z) => spawn(x, z), AWAY_MAX}
  };
})();
