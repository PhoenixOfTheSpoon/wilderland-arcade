// THE SUPPLY POST at Camp Cocoa: Scout Drone (flies over anything, reveals the map) + utility items (Warmth Flask, Flare, Grapple Hook, Camp Beacon).
// Save: W.shop = {drone, bLv, sLv, inv:{flask, flare, grap, beacon}}. Keys 1–5 use things, I opens your bag. Prices in Frost Crystals + snowflakes.
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowShop = C => { const {W, TS, N, p} = C; if (!W.shop) W.shop = {drone:0, bLv:0, sLv:0, inv:{}}; const SV = W.shop; SV.inv = SV.inv || {};
  const ITEMS = [{k:'flask', e:'🫖', n:'Warmth Flask', d:'Fills your stamina right away (longer Snow Cloak glides)', c:{frost:15, flakes:300}, key:'2'},
    {k:'flare', e:'🧨', n:'Flare', d:'For 30 s, points to the nearest unexplored spot or unopened chest', c:{frost:8, flakes:200}, key:'3'},
    {k:'grap', e:'🪝', n:'Grapple Hook', d:'Pulls you up to 6 tiles across a wall or gap the way you face, no stamina', c:{frost:12, flakes:300}, key:'4'},
    {k:'beacon', e:'🏕', n:'Camp Beacon', d:'Warps you home to Camp Cocoa (not in boss fights)', c:{frost:20, flakes:400}, key:'5'}];
  const DRONE = {frost:200, flakes:6000}, upC = lv => ({frost:80*(lv + 1), flakes:2000*(lv + 1)}), MAXUP = 5, CAP = 20;
  const batMax = () => 20 + 6*SV.bLv, dSpd = () => 300 + 45*SV.sLv;
  let bat = batMax(), dr = null, flare = null, gr = null, cd = 0, hp0 = p.hp;
  const off = () => C.offWorld(), fighting = () => !!C.boss();
  // where the Supply Post stands: an open spot in camp, clear of the buildings
  const spot = (() => { const busy = [...Object.values(C.SPOTS), ...C.marks.map(m => [m.x/TS, m.y/TS])]; let best = null, bd = 1e9;
    for (let ty = 78; ty <= 95; ty++) for (let tx = 39; tx <= 61; tx++) { let okk = true; for (let y = ty - 1; y <= ty && okk; y++) for (let x = tx - 1; x <= tx + 1; x++) if (C.solid(x, y)) { okk = false; break; }
      if (!okk || busy.some(([bx, by]) => Math.hypot(bx - tx, by - ty) < 3.2)) continue; const d = Math.hypot(tx - 50, ty - 84); if (d < bd) { bd = d; best = {x:(tx + .5)*TS, y:(ty + .8)*TS}; } }
    return best || {x:52.5*TS, y:84.8*TS}; })();
  const have = k => (SV.inv[k] | 0) > 0, take = k => { SV.inv[k] = (SV.inv[k] | 0) - 1; C.save(); };
  // ---------- using things ----------
  const launch = () => { if (dr) { dr.back = 1; return; } if (!SV.drone) return C.say('🛸 Buy the Scout Drone at the Supply Post in Camp Cocoa', 2); if (off()) return C.say('🛸 The drone only flies in the Snow Kingdom', 1.6); if (fighting()) return C.say('🛸 Not during a boss fight!', 1.6);
    if (bat < batMax()*.3) return C.say('🔋 Drone battery charging (' + Math.floor(bat/batMax()*100) + '%)', 1.6); dr = {x:p.x, y:p.y - 30, back:0, sp:0}; hp0 = p.hp; C.say('🛸 Scout Drone up! Move to fly it · press 1 to call it back', 2.4); A.sfx('blip'); };
  const flask = () => { if (!have('flask')) return C.say('🫖 No Warmth Flasks left (Supply Post)', 1.6); if (C.stGet() >= C.stMax()) return C.say('🫖 Your stamina is already full', 1.4); take('flask'); C.stSet(C.stMax()); C.addNum(p.x, p.y - 44, '🫖 Stamina full!', '#2f8ad8'); A.sfx('coin'); };
  const useFlare = () => { if (!have('flare')) return C.say('🧨 No Flares left (Supply Post)', 1.6); if (off()) return C.say('🧨 Flares only work in the Snow Kingdom', 1.6); let best = null, bd = 1e12; const {fog, FB} = C.fogInfo();
    for (let i = 0; i < fog.length; i++) if (!fog[i]) { const x = ((i % FB)*2 + 1)*TS, y = (Math.floor(i/FB)*2 + 1)*TS, d = (x - p.x)**2 + (y - p.y)**2; if (d < bd) { bd = d; best = {x, y, n:'unexplored land'}; } }
    for (const ch of C.chests) if (!W.chests[ch.id]) { const d = (ch.x - p.x)**2 + (ch.y - p.y)**2; if (d < bd) { bd = d; best = {x:ch.x, y:ch.y, n:'a chest'}; } }
    if (!best) return C.say('🧨 Nothing left to find. You explored everything!', 2); take('flare'); flare = {...best, t:30}; C.say('🧨 Flare up! Follow the red arrow to ' + best.n, 2.2); A.sfx('blip'); };
  const grapple = () => { if (!have('grap')) return C.say('🪝 No Grapple Hooks left (Supply Post)', 1.6); if (gr || off()) return; const a = p.face, step = 12; let hitWall = false, land = null, far = null;
    for (let d = step; d <= 6*TS; d += step) { const x = p.x + Math.cos(a)*d, y = p.y + Math.sin(a)*d; if (C.hardAt(x, y)) break; const b = C.blocked(x, y, 12); if (b) hitWall = true; else { if (hitWall) { land = {x, y}; break; } far = {x, y}; } }
    const to = land || (!hitWall ? far : null); if (!to || Math.hypot(to.x - p.x, to.y - p.y) < TS) return C.say('🪝 Nothing to grab that way. Face a wall or gap with open ground behind it', 2);
    take('grap'); gr = {x0:p.x, y0:p.y, x1:to.x, y1:to.y, t:0}; p.inv = Math.max(p.inv, .5); A.sfx('blip'); };
  const beacon = () => { if (!have('beacon')) return C.say('🏕 No Camp Beacons left (Supply Post)', 1.6); if (off() || fighting()) return C.say('🏕 The beacon can’t reach camp from here', 1.6); if (C.foesNear(260)) return C.say('🏕 Too dangerous: get away from the enemies first', 1.8);
    take('beacon'); C.splat(p.x, p.y, 18, '#F9BF01'); p.x = C.CAMPX.x; p.y = C.CAMPX.y; p.vx = p.vy = 0; C.splat(p.x, p.y, 18, '#F9BF01'); C.say('🏕 Home at Camp Cocoa', 1.6); A.sfx('win'); };
  const USE = {flask, flare:useFlare, grap:grapple, beacon};
  // ---------- panels ----------
  const shopPanel = () => C.openPanel(() => ({title:'🛒 Supply Post', sub:'Tools for explorers. You have ' + A.fmt(C.PERM.frost) + ' 🔷 and ' + A.fmt(C.PERM.bank) + ' ❄', rows:[
    SV.drone ? {e:'🛸', n:'Scout Drone (yours) · key 1', d:'Battery ' + batMax() + ' s · speed ' + dSpd() + '. Flies over anything and fills in your map'} : {e:'🛸', n:'Scout Drone', d:'Fly it over walls, water and rock to fill in your map. Battery recharges on its own', btn:'Buy · ' + C.costTxt(DRONE), ok:C.canPay(DRONE), fn:() => { C.pay(DRONE); SV.drone = 1; bat = batMax(); C.save(); A.sfx('win'); C.say('🛸 Scout Drone bought! Press 1 (or tap 🛸) to fly it', 3); }},
    ...(SV.drone ? [['bLv', '🔋', 'Drone battery', '+6 s of flight'], ['sLv', '💨', 'Drone speed', 'Flies faster']].map(([k, e, n, d]) => { const lv = SV[k] | 0, c = upC(lv); return {e, n:n + ' · level ' + lv + '/' + MAXUP, d, btn:lv >= MAXUP ? 'MAX' : 'Upgrade · ' + C.costTxt(c), ok:lv < MAXUP && C.canPay(c), fn:() => { C.pay(c); SV[k] = lv + 1; C.save(); A.sfx('coin'); }}; }) : []),
    ...ITEMS.map(it => ({e:it.e, n:it.n + ' · you have ' + (SV.inv[it.k] | 0) + ' · key ' + it.key, d:it.d, btn:(SV.inv[it.k] | 0) >= CAP ? 'Bag full (' + CAP + ')' : 'Buy · ' + C.costTxt(it.c), ok:(SV.inv[it.k] | 0) < CAP && C.canPay(it.c), fn:() => { C.pay(it.c); SV.inv[it.k] = (SV.inv[it.k] | 0) + 1; C.save(); A.sfx('coin'); }})),
    ...(() => { const SD = C.shady && C.shady(); if (!SD) return []; const c = {flakes:SD.summonCost()}, here = SD.here();   // 17h: pay to call the Shady Dude to the stall
      return [{e:'🕶', n:'Call the Shady Dude', d:here ? 'He is already around. Go and find him' : 'He turns up right beside the Supply Post for a deal (blessing or curse!)', btn:here ? 'He’s here' : 'Call · ' + C.costTxt(c), ok:!here && C.canPay(c),
        fn:() => { const r = SD.summonAt(spot.x + 86, spot.y + 14); if (r != 'ok') { C.say(r == 'here' ? 'He is already around' : 'Not right now', 2); A.sfx('bad'); return; } C.pay(c); C.save(); A.sfx('win'); C.closePanel && C.closePanel(); }}]; })()]}));
  const bag = () => C.openPanel(() => ({title:'🎒 Your items', sub:'Keys: 1 drone · 2 flask · 3 flare · 4 grapple · 5 beacon. Buy more at the Supply Post in Camp Cocoa', rows:[
    ...(SV.drone ? [{e:'🛸', n:'Scout Drone · battery ' + Math.floor(bat/batMax()*100) + '%', d:'Fly it to fill in your map', btn:dr ? 'Call back' : 'Launch', ok:true, fn:() => { C.closePanel(); launch(); }}] : []),
    ...ITEMS.map(it => ({e:it.e, n:it.n + ' × ' + (SV.inv[it.k] | 0), d:it.d, btn:'Use', ok:have(it.k), fn:() => { C.closePanel(); USE[it.k](); }}))]}));
  const key = k => { if (k == 'i' || k == 'I') { bag(); return true; } if (k == '1') { launch(); return true; } const it = ITEMS.find(q => q.key == k); if (it) { USE[it.k](); return true; } return false; };
  const things = () => off() ? [] : [{x:spot.x, y:spot.y - 10, n:'Shop', f:shopPanel}];
  // ---------- every frame ----------
  const steer = (dt, mx, my) => { if (gr) { gr.t += dt/.3; const k = Math.min(1, gr.t), e = 1 - (1 - k)**2; p.x = gr.x0 + (gr.x1 - gr.x0)*e; p.y = gr.y0 + (gr.y1 - gr.y0)*e - Math.sin(k*Math.PI)*30; if (k >= 1) { p.y = gr.y1; gr = null; } return true; }
    if (!dr) return false; if (p.hp < hp0 || fighting() || off()) dr.back = 1; hp0 = p.hp;
    if (dr.back) { const d = Math.hypot(p.x - dr.x, p.y - dr.y), v = 1100*dt; if (d < v + 4) { dr = null; C.say('🛸 Drone docked. Recharging', 1.4); return false; } dr.x += (p.x - dr.x)/d*v; dr.y += (p.y - dr.y)/d*v; return true; }
    const L = Math.hypot(mx, my) || 1, [lo, hi] = C.lim ? C.lim() : [TS, (N - 1)*TS];   /* 17s: the drone's limits are the WHOLE world (it used to be clamped to the Heartland, so in the Frontier it jumped to the Heartland's edge) */ dr.x = Math.max(lo, Math.min(hi, dr.x + mx/L*dSpd()*dt*Math.min(1, Math.hypot(mx, my)))); dr.y = Math.max(lo, Math.min(hi, dr.y + my/L*dSpd()*dt*Math.min(1, Math.hypot(mx, my))));
    bat -= dt; C.reveal(dr.x, dr.y, 5); if (bat <= 0) { bat = 0; dr.back = 1; C.say('🔋 Battery empty: the drone flies home', 1.8); } return true; };
  const tick = dt => { if (!dr) bat = Math.min(batMax(), bat + dt*2); if (flare) { flare.t -= dt; if (Math.hypot(flare.x - p.x, flare.y - p.y) < 90) { C.say('🧨 Found it!', 1.4); flare = null; } else if (flare.t <= 0) flare = null; } };
  const camAt = () => dr ? dr : null;
  // ---------- drawing ----------
  const drawDrone = (g, x, y, t) => { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y + 34, 16, 5, 0, 0, TAU); g.fill(); const by = y + Math.sin(t*4)*2;
    g.strokeStyle = '#3a4566'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 16, by - 9); g.lineTo(x + 16, by + 9); g.moveTo(x + 16, by - 9); g.lineTo(x - 16, by + 9); g.stroke();
    for (const [dx, dy] of [[-16, -9], [16, -9], [-16, 9], [16, 9]]) { g.fillStyle = 'rgba(200,225,245,.55)'; g.beginPath(); g.ellipse(x + dx, by + dy, 10, 3 + Math.abs(Math.sin(t*40 + dx))*2, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#e8f1fa'; g.beginPath(); g.ellipse(x, by, 11, 8, 0, 0, TAU); g.fill(); g.strokeStyle = '#14204a'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#14204a'; g.beginPath(); g.arc(x, by + 1, 3.5, 0, TAU); g.fill();
    g.fillStyle = Math.sin(t*6) > 0 ? '#FF4539' : '#00B451'; g.beginPath(); g.arc(x, by - 7, 2, 0, TAU); g.fill(); };
  const drawWorld = (g, t) => { if (off()) return; const {x, y} = spot; if (C.onScreen(x, y, 160)) {
      const stall = (g, x, y) => {
      g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(x, y + 4, 52, 10, 0, 0, TAU); g.fill();
      g.fillStyle = '#8a5a34'; g.fillRect(x - 42, y - 50, 6, 52); g.fillRect(x + 36, y - 50, 6, 52);
      g.fillStyle = '#b07a4a'; g.fillRect(x - 44, y - 18, 88, 20); g.fillStyle = '#946136'; g.fillRect(x - 44, y - 18, 88, 4); for (let i = -3; i <= 3; i++) { g.fillStyle = '#7a4f2c'; g.fillRect(x + i*12 - 1, y - 14, 2, 16); }
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f6ecd8' : '#d0502e'; g.beginPath(); g.moveTo(x - 50 + i*16.7, y - 50); g.lineTo(x - 50 + (i + 1)*16.7, y - 50); g.lineTo(x - 50 + (i + 1)*16.7, y - 38); g.quadraticCurveTo(x - 50 + (i + .5)*16.7, y - 30, x - 50 + i*16.7, y - 38); g.fill(); }
      g.fillStyle = '#ffffff'; g.fillRect(x - 50, y - 54, 100, 5);
      g.fillStyle = '#5b8fd0'; g.fillRect(x - 34, y - 28, 12, 10); g.fillStyle = '#e9b44c'; g.fillRect(x - 18, y - 30, 10, 12); g.fillStyle = '#9fe8ff'; g.beginPath(); g.arc(x + 14, y - 23, 6, 0, TAU); g.fill(); g.fillStyle = '#c4601a'; g.fillRect(x + 24, y - 27, 9, 9);
      g.fillStyle = '#14204a'; C.rr(g, x - 38, y - 72, 76, 15, 6); g.fill(); g.fillStyle = '#F9BF01'; g.font = '900 9px ' + A.font; g.textAlign = 'center'; g.fillText('SUPPLY POST', x, y - 61);
      };   /* ART 3: the stall is drawn once with the house-style outline and reused */
      if (A.HS && A.HS.prop && !A.lowFx) A.HS.prop(g, 'supplypost', [-58, -78, 116, 94], x, y, g2 => stall(g2, 0, 0)); else stall(g, x, y);
      if (!SV.drone) drawDrone(g, x + 36, y - 92, t); }
    if (dr) { if (Math.hypot(dr.x - p.x, dr.y - p.y) > 30) { g.strokeStyle = 'rgba(100,205,245,.35)'; g.setLineDash([6, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y - 20); g.lineTo(dr.x, dr.y); g.stroke(); g.setLineDash([]); } drawDrone(g, dr.x, dr.y - 30, t); }
    if (flare && C.onScreen(flare.x, flare.y, 80)) { const k = .5 + .5*Math.sin(t*6); g.fillStyle = 'rgba(255,90,60,' + (.18 + .15*k) + ')'; g.fillRect(flare.x - 4, flare.y - 400, 8, 400); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(flare.x, flare.y, 10 + 4*k, 0, TAU); g.fill(); }
    if (gr) { g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y - 10); g.lineTo(gr.x1, gr.y1 - 10); g.stroke(); } };
  const drawScreen = (g, t, VW, VH, cam) => { if (dr) { const w = 220, x = VW/2 - w/2, y = 64; g.fillStyle = 'rgba(20,32,74,.85)'; C.rr(g, x, y, w, 34, 12); g.fill(); g.fillStyle = bat < 5 ? '#FF4539' : '#64CDF5'; C.rr(g, x + 10, y + 22, (w - 20)*bat/batMax(), 6, 3); g.fill();
      g.fillStyle = '#fff'; g.font = '800 11px ' + A.font; g.textAlign = 'center'; g.fillText('🛸 Scout Drone · ' + Math.ceil(bat) + ' s · 1 to call back', VW/2, y + 15); }
    if (flare) { const sx = flare.x - cam.x, sy = flare.y - cam.y, px2 = p.x - cam.x, py2 = p.y - cam.y - 20, a = Math.atan2(sy - py2, sx - px2), on = sx > 20 && sy > 20 && sx < VW - 20 && sy < VH - 20; if (!on || Math.hypot(sx - px2, sy - py2) > 140) { const ax = px2 + Math.cos(a)*70, ay = py2 + Math.sin(a)*70;
      g.save(); g.translate(ax, ay); g.rotate(a); g.fillStyle = '#ff5a3c'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -10); g.lineTo(-3, 0); g.lineTo(-8, 10); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#fff'; g.font = '800 10px ' + A.font; g.textAlign = 'center'; g.fillText('🧨 ' + Math.round(Math.hypot(flare.x - p.x, flare.y - p.y)/TS) + ' tiles', ax, ay + 24); } } };
  const touchBtns = (VW, BAR) => [['bag', '🎒', bag], ...(SV.drone ? [['drone', '🛸', launch]] : [])].map((q, i) => ({k:q[0], e:q[1], fn:q[2], x:VW - 190 - i*62, y:BAR - 128, r:24}));
  const drawTouch = (g, VW, BAR) => { if (off()) return; for (const b of touchBtns(VW, BAR)) { g.fillStyle = b.k == 'drone' && dr ? 'rgba(100,205,245,.85)' : 'rgba(20,32,74,.7)'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); g.font = '20px sans-serif'; g.textAlign = 'center'; g.fillText(b.e, b.x, b.y + 7); } };
  const touchDown = (q, VW, BAR) => { if (off()) return false; for (const b of touchBtns(VW, BAR)) if (Math.hypot(q.x - b.x, q.y - b.y) < b.r + 6) { b.fn(); return true; } return false; };
  const adm = {state:() => ({...SV, inv:{...SV.inv}, bat:+bat.toFixed(1), flying:!!dr, flare:flare ? {x:flare.x, y:flare.y, n:flare.n} : null, grapple:!!gr, spot}), give:() => { SV.drone = 1; ITEMS.forEach(it => SV.inv[it.k] = CAP); bat = batMax(); C.save(); C.say('Admin: drone + ' + CAP + ' of every item', 2); }, tp:() => { p.x = spot.x; p.y = spot.y + 40; }, open:shopPanel, bag};
  return {things, key, steer, tick, camAt, drawWorld, drawScreen, touchBtns, drawTouch, touchDown, adm, bag, spot, flying:() => !!dr, any:() => SV.drone || ITEMS.some(it => have(it.k))};
};
})();
