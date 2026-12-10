// Wilderland Arcade · COG HOLLOW, a factory builder (cog-hollow.js, 30b). Game 1 of Jonah's three new Developed games (brief Dec 8, 20:49; "go" Dec 9, 11:39).
// STAGE 1 (this file, built overnight Dec 10 while Jonah slept; my calls are listed in MORNING-REPORT): the playable core.
//   Gatherers on ore patches, belts you draw by dragging, Smelter, Gear Press, Wire Mill, Assembler, and the Truck Dock that sells.
//   Ore -> plate -> gear / wire -> clockwork (chains up to 3 steps). Eight guided goals, one at a time. Coins. Throughput per minute.
//   While you were away: half of your recent earning rate, for at most 2 hours (the cap is shown).
// LATER STAGES (from the brief, not built yet): about 30 resources and products, splitters / mergers / sorters / priority, power, expanding plots,
//   a research tree, contracts with deadlines, blueprints, a full stats panel with jam finder, achievements and a leaderboard.
// Its own overlay and its own save (profile gdata.cog, through the account like The Wilds). No tickets, no real money. All art is drawn here (original).
// window.WLCog.open(api)  api = {cloud:{get, set}, liveKey, profKey, admin, lowFx, closed}
(function(){
'use strict';
const TAU = Math.PI*2, GW = 22, GH = 13, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// ---------- items (value = coins at the Truck Dock) ----------
const IT = {
  iron_ore:{n:'Iron Ore', v:1, c:'#8a96a8'}, copper_ore:{n:'Copper Ore', v:1, c:'#c87a4a'}, coal:{n:'Coal', v:1, c:'#3a3a40'},
  iron_plate:{n:'Iron Plate', v:4, c:'#c8d0dc'}, copper_plate:{n:'Copper Plate', v:4, c:'#e8985a'},
  gear:{n:'Gear', v:12, c:'#9aa6b8'}, wire:{n:'Wire', v:3, c:'#f0b04a'}, clock:{n:'Clockwork', v:60, c:'#F9BF01'}};
// ---------- buildings ----------
// rec: what a machine makes. in = items needed, out = items made, t = seconds
const BD = {
  belt:{n:'Belt', cost:1, key:'1', d:'Carries things the way its arrows point. Drag to draw a line of belt.'},
  gath:{n:'Gatherer', cost:10, key:'2', d:'Put it on an ore patch. It digs one ore every 2 seconds onto a belt next to it.'},
  smelt:{n:'Smelter', cost:40, key:'3', d:'Ore in, plate out (iron or copper).', rec:[{in:{iron_ore:1}, out:{iron_plate:1}, t:1.5}, {in:{copper_ore:1}, out:{copper_plate:1}, t:1.5}]},
  press:{n:'Gear Press', cost:80, key:'4', d:'2 iron plates make a gear.', rec:[{in:{iron_plate:2}, out:{gear:1}, t:2}]},
  wire:{n:'Wire Mill', cost:60, key:'5', d:'1 copper plate makes 2 wire.', rec:[{in:{copper_plate:1}, out:{wire:2}, t:1.5}]},
  asm:{n:'Assembler', cost:200, key:'6', d:'1 gear and 2 wire make a clockwork.', rec:[{in:{gear:1, wire:2}, out:{clock:1}, t:3}]},
  dock:{n:'Truck Dock', cost:0, d:'Sells everything that reaches it.'}};
const TOOLS = ['belt', 'gath', 'smelt', 'press', 'wire', 'asm', 'del'];
// the fixed map: ore patches and the dock
const NODES = [[2, 3, 'iron_ore'], [2, 4, 'iron_ore'], [3, 9, 'iron_ore'], [7, 11, 'copper_ore'], [8, 11, 'copper_ore'], [12, 1, 'coal'], [5, 6, 'iron_ore'], [14, 11, 'copper_ore']];
const DOCK = [20, 6];
// ---------- guided goals: one at a time ----------
const GOALS = [
  {t:'Choose GATHERER, then tap an iron patch (the blue-grey rocks) to put it there.', done:G => Object.values(G.b).some(b => b.t == 'gath' && nodeAt(b.x, b.y) == 'iron_ore'), pay:0},
  {t:'Choose BELT and drag from next to the gatherer all the way to the TRUCK DOCK. The arrows show which way it runs.', done:G => (G.soldAll || 0) > 0, pay:20},
  {t:'Sell 10 iron ore at the Truck Dock.', done:G => (G.sold.iron_ore || 0) >= 10, pay:30},
  {t:'Put a SMELTER in the middle of your belt (it turns ore into plates). Make 5 iron plates.', done:G => (G.made.iron_plate || 0) >= 5, pay:50},   /* made, not sold: a Gear Press after it may use every plate */
  {t:'Add a GEAR PRESS after the smelter (2 plates make a gear). Make 3 gears.', done:G => (G.made.gear || 0) >= 3, pay:100},
  {t:'Copper: gather copper ore, smelt it, and send the plates through a WIRE MILL. Make 10 wire.', done:G => (G.made.wire || 0) >= 10, pay:120},
  {t:'An ASSEMBLER takes 1 gear and 2 wire and makes a clockwork (worth 60). Sell your first clockwork.', done:G => (G.sold.clock || 0) >= 1, pay:300},
  {t:'Grow your factory until it earns 300 coins a minute.', done:(G, s) => s.rate*60 >= 300, pay:500}];
let G = null, api = null, ov = null, cv = null, g = null, raf = 0, last = 0, tool = 'belt', rot = 0, ts = 40, ox = 0, oy = 0, drag = null, msg = '', msgT = 0, help = false, earnLog = [], hover = null, saveT = 0;
const nodeAt = (x, y) => { const n = NODES.find(n => n[0] == x && n[1] == y); return n ? n[2] : null; };
const key = (x, y) => y*GW + x;
const fresh = () => ({v:1, made:{}, coins:60, b:{[key(DOCK[0], DOCK[1])]:{t:'dock', x:DOCK[0], y:DOCK[1], d:2}}, goal:0, sold:{}, soldAll:0, t:Date.now(), rate:0, plays:0, earned:0});
const load = () => { let s = null; try { s = api.cloud && api.cloud.get(); } catch (e) {} G = s && s.v == 1 && s.b ? Object.assign(fresh(), s) : fresh();
  Object.values(G.b).forEach(b => { b.items = b.items || []; b.inb = b.inb || {}; b.out = b.out || []; b.p = b.p || 0; }); if (!G.b[key(DOCK[0], DOCK[1])]) G.b[key(DOCK[0], DOCK[1])] = {t:'dock', x:DOCK[0], y:DOCK[1], d:2, items:[], inb:{}, out:[], p:0}; };
const save = () => { try { G.t = Date.now(); api.cloud && api.cloud.set(G); } catch (e) {} };
const say = (m, t) => { msg = m; msgT = t || 2.5; };
// ---------- the simulation ----------
const BELT_SP = 1.6, GATH_T = 2, BUF = 6;
const accept = (b, k, fromB) => { if (!b) return false;
  if (b.t == 'belt') { if (fromB && fromB.t == 'belt') { const [dx, dy] = DIRS[b.d]; if (fromB.x == b.x + dx && fromB.y == b.y + dy) return false; } if (b.items.some(it => it.p < .5)) return false; const e = fromB && Math.abs(fromB.x - b.x) + Math.abs(fromB.y - b.y) == 1 ? [fromB.x - b.x, fromB.y - b.y] : null; b.items.push(e ? {k, p:0, e} : {k, p:0}); return true; }   /* 31h: e = the side it came in from, so a turn is drawn as a smooth curve */
  if (b.t == 'dock') { const v = IT[k].v; G.coins += v; G.earned += v; G.sold[k] = (G.sold[k] || 0) + 1; G.soldAll = (G.soldAll || 0) + 1; earnLog.push([now(), v]); return true; }
  const R = BD[b.t].rec; if (!R) return false; if (!R.some(r => r.in[k])) { if (b.out.length >= BUF) return false; b.out.push(k); return true; }   /* something it cannot use goes straight through, so a line never jams for good */
  if ((b.inb[k] || 0) >= BUF) return false; b.inb[k] = (b.inb[k] || 0) + 1; return true; };
const now = () => performance.now()/1000;
// a building hands its output to a neighbour: a belt that does not point back into it, or the dock
const pushOut = b => { if (!b.out.length) return; for (let i = 0; i < 4; i++) { const d = (b.d + i) % 4, [dx, dy] = DIRS[d], n = G.b[key(b.x + dx, b.y + dy)]; if (!n) continue;
    if (n.t == 'belt') { const [ex, ey] = DIRS[n.d]; if (n.x + ex == b.x && n.y + ey == b.y) continue; } else if (n.t != 'dock') continue;
    if (accept(n, b.out[0], b)) { b.out.shift(); return; } } };
const step = dt => { const list = Object.values(G.b);
  for (const b of list) { if (b.t == 'gath') { const k = nodeAt(b.x, b.y); if (k && b.out.length < 2) { b.p += dt; if (b.p >= GATH_T) { b.p = 0; b.out.push(k); } } pushOut(b); }
    else if (BD[b.t].rec) { const R = BD[b.t].rec; if (b.cur == null) { const r = R.findIndex(r => Object.entries(r.in).every(([k, n]) => (b.inb[k] || 0) >= n)); if (r >= 0 && b.out.length < BUF) { b.cur = r; Object.entries(R[r].in).forEach(([k, n]) => b.inb[k] -= n); b.p = 0; } }
      if (b.cur != null) { b.p += dt; if (b.p >= R[b.cur].t) { Object.entries(R[b.cur].out).forEach(([k, n]) => { for (let i = 0; i < n; i++) b.out.push(k); G.made[k] = (G.made[k] || 0) + n; }); b.cur = null; b.p = 0; b.made = (b.made || 0) + 1; } } pushOut(b); } }
  for (const b of list) { if (b.t != 'belt') continue; b.items.sort((a, c) => c.p - a.p); let lim = 1;
    for (let i = 0; i < b.items.length; i++) { const it = b.items[i]; it.p = Math.min(it.p + BELT_SP*dt, lim); if (it.p >= 1 && i == 0) { const [dx, dy] = DIRS[b.d]; if (accept(G.b[key(b.x + dx, b.y + dy)], it.k, b)) { b.items.splice(i, 1); i--; lim = 1; continue; } } lim = it.p - .5; } }
  const t = now(); while (earnLog.length && earnLog[0][0] < t - 60) earnLog.shift(); };
const rateNow = () => { if (!earnLog.length) return 0; const span = Math.max(10, now() - earnLog[0][0]); return earnLog.reduce((a, e) => a + e[1], 0)/span; };   // coins a second, over the last minute
// ---------- building ----------
const canPlace = (t, x, y) => { if (x < 0 || y < 0 || x >= GW || y >= GH) return 'Off the map'; const b = G.b[key(x, y)];
  if (t == 'belt') { if (b && b.t != 'belt') return 'Something is already there'; if (nodeAt(x, y)) return 'Belts cannot go on an ore patch'; return ''; }
  if (b) return 'Something is already there'; if (t == 'gath') return nodeAt(x, y) ? '' : 'A gatherer must go on an ore patch'; if (nodeAt(x, y)) return 'Only a gatherer can go on an ore patch'; return ''; };
const place = (t, x, y, d) => { const why = canPlace(t, x, y); if (why) { say(why); return false; } const k = key(x, y), old = G.b[k];
  if (t == 'belt' && old) { old.d = d; return true; } const c = BD[t].cost; if (G.coins < c) { say('Not enough coins (' + c + ' needed)'); return false; } G.coins -= c; G.b[k] = {t, x, y, d, items:[], inb:{}, out:[], p:0}; return true; };
const remove = (x, y) => { const b = G.b[key(x, y)]; if (!b) return; if (b.t == 'dock') { say('The Truck Dock stays'); return; } G.coins += b.t == 'belt' ? 1 : Math.floor(BD[b.t].cost/2); delete G.b[key(x, y)]; };
// ---------- drawing ----------
const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const gearShape = (x, y, r, c, rotA) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = rotA + i*TAU/16, rr2 = i % 2 ? r : r*1.28; g.lineTo(x + Math.cos(a)*rr2, y + Math.sin(a)*rr2); } g.closePath(); g.fill(); circ(x, y, r*.38, '#2a2630'); };
const item = (k, x, y, s) => { const c = IT[k].c; s = s || ts*.2;
  if (k == 'gear') gearShape(x, y, s*.8, c, 0); else if (k == 'clock') { circ(x, y, s, c); circ(x, y, s*.72, '#fff6dc'); g.strokeStyle = '#3a2a10'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s*.55); g.moveTo(x, y); g.lineTo(x + s*.4, y); g.stroke(); }
  else if (k == 'wire') { g.strokeStyle = c; g.lineWidth = s*.4; g.beginPath(); g.arc(x, y, s*.6, 0, TAU*.85); g.stroke(); }
  else if (k.endsWith('plate')) { g.fillStyle = c; rr(x - s, y - s*.6, s*2, s*1.2, 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - s*.8, y - s*.45, s*1.6, s*.25); }
  else { g.fillStyle = c; g.beginPath(); g.moveTo(x - s, y + s*.3); g.lineTo(x - s*.4, y - s*.8); g.lineTo(x + s*.6, y - s*.6); g.lineTo(x + s, y + s*.4); g.lineTo(x, y + s*.8); g.closePath(); g.fill(); } };
const T = () => now();
// 31h (Jonah: items jumped "from the end of one belt facing right to the bottom of a belt facing up"): an item travels on a curve from the edge
// it came in at to the edge the belt points to (a quadratic curve through the middle; a straight belt stays a straight line). Offsets in tiles.
const beltPos = (b, it) => { const [dx, dy] = DIRS[b.d], e = it.e || [-dx, -dy], t = Math.max(0, Math.min(1, it.p)), u = 1 - t;
  return [u*u*e[0]*.5 + t*t*dx*.5, u*u*e[1]*.5 + t*t*dy*.5]; };
const drawB = b => { const x = ox + b.x*ts, y = oy + b.y*ts, cx = x + ts/2, cy = y + ts/2, t = T();
  if (b.t == 'belt') { g.fillStyle = '#4a4650'; rr(x + 2, y + 2, ts - 4, ts - 4, 5); g.fill(); g.save(); g.translate(cx, cy); g.rotate(b.d*Math.PI/2); g.strokeStyle = 'rgba(255,220,120,.55)'; g.lineWidth = 2; const off = (t*BELT_SP*ts) % (ts/3);
      for (let k = -1; k < 3; k++) { const ax = -ts/2 + k*ts/3 + off; if (ax < -ts/2 + 4 || ax > ts/2 - 4) continue; g.beginPath(); g.moveTo(ax - 4, -6); g.lineTo(ax + 2, 0); g.lineTo(ax - 4, 6); g.stroke(); } g.restore();
    const [dx, dy] = DIRS[b.d]; b.items.forEach(it => { const [p0, p1] = beltPos(b, it); item(it.k, cx + p0*ts, cy + p1*ts); }); return; }
  if (b.t == 'dock') { g.fillStyle = '#2f6f9f'; rr(x + 1, y + 3, ts - 2, ts - 6, 6); g.fill(); g.fillStyle = '#ffffff'; rr(x + ts*.18, y + ts*.28, ts*.48, ts*.34, 3); g.fill(); g.fillStyle = '#ff5f9e'; rr(x + ts*.62, y + ts*.36, ts*.24, ts*.26, 3); g.fill(); circ(x + ts*.3, y + ts*.74, ts*.08, '#1a1a20'); circ(x + ts*.7, y + ts*.74, ts*.08, '#1a1a20'); g.fillStyle = '#1a1a20'; g.font = '900 ' + Math.round(ts*.18) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('SELL', x + ts*.42, y + ts*.52); return; }
  const col = {gath:'#5a8a5a', smelt:'#a8503a', press:'#6a6a8a', wire:'#b8863a', asm:'#7a4aa8'}[b.t] || '#666';
  g.fillStyle = col; rr(x + 3, y + 3, ts - 6, ts - 6, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke();
  const busy = b.cur != null || (b.t == 'gath' && nodeAt(b.x, b.y));
  if (b.t == 'gath') { g.strokeStyle = '#e8e0c8'; g.lineWidth = 3; const a = busy ? Math.sin(t*6)*.6 : 0; g.beginPath(); g.moveTo(cx - ts*.2, cy + ts*.2); g.lineTo(cx + Math.cos(-.8 + a)*ts*.25, cy + Math.sin(-.8 + a)*ts*.25); g.stroke(); circ(cx + Math.cos(-.8 + a)*ts*.25, cy + Math.sin(-.8 + a)*ts*.25, ts*.08, '#c8ccd4'); }
  else if (b.t == 'smelt') { g.fillStyle = busy ? '#ffb347' : '#6a3a2a'; g.beginPath(); g.moveTo(cx - ts*.18, cy + ts*.18); g.quadraticCurveTo(cx, cy - ts*.3 - (busy ? Math.sin(t*10)*3 : 0), cx + ts*.18, cy + ts*.18); g.fill(); }
  else if (b.t == 'press') gearShape(cx, cy, ts*.2, '#d8dce8', busy ? t*3 : 0);
  else if (b.t == 'wire') { g.strokeStyle = '#ffe0a0'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, ts*.18, busy ? t*5 : 0, (busy ? t*5 : 0) + TAU*.8); g.stroke(); }
  else if (b.t == 'asm') { gearShape(cx - ts*.1, cy, ts*.12, '#d8dce8', busy ? t*3 : 0); gearShape(cx + ts*.13, cy - ts*.08, ts*.09, '#F9BF01', busy ? -t*4 : 0); }
  // which way it prefers to send things out
  const [dx, dy] = DIRS[b.d]; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(cx + dx*ts*.36, cy + dy*ts*.36, ts*.06, 0, TAU); g.fill();
  if (b.cur != null) { const R = BD[b.t].rec[b.cur]; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 6, y + ts - 9, ts - 12, 4); g.fillStyle = '#D5F367'; g.fillRect(x + 6, y + ts - 9, (ts - 12)*Math.min(1, b.p/R.t), 4); } };
const draw = () => { const W = cv.width, H = cv.height; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1e1b22'; g.fillRect(0, 0, W, H); const dpr = window.devicePixelRatio || 1; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // the hollow floor
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { g.fillStyle = (x + y) % 2 ? '#3a3540' : '#36313c'; g.fillRect(ox + x*ts, oy + y*ts, ts, ts); }
  NODES.forEach(([x, y, k]) => { const px = ox + x*ts, py = oy + y*ts; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px + ts/2, py + ts*.62, ts*.42, ts*.24, 0, 0, TAU); g.fill(); for (const [a, b2, s] of [[.3, .45, .2], [.62, .4, .17], [.48, .62, .22]]) item(k, px + ts*a, py + ts*b2, ts*s); });
  Object.values(G.b).forEach(drawB);
  // where the next thing would go
  if (hover && tool != 'del' && !drag) { const why = canPlace(tool, hover[0], hover[1]); g.strokeStyle = why ? 'rgba(255,69,57,.8)' : 'rgba(213,243,103,.9)'; g.lineWidth = 2; rr(ox + hover[0]*ts + 2, oy + hover[1]*ts + 2, ts - 4, ts - 4, 6); g.stroke();
    if (!why && tool == 'belt') { g.save(); g.translate(ox + hover[0]*ts + ts/2, oy + hover[1]*ts + ts/2); g.rotate(rot*Math.PI/2); g.strokeStyle = 'rgba(213,243,103,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-ts*.15, -ts*.2); g.lineTo(ts*.12, 0); g.lineTo(-ts*.15, ts*.2); g.stroke(); g.restore(); }
    if (!why && tool != 'belt') { const [dx, dy] = DIRS[rot]; circ(ox + hover[0]*ts + ts/2 + dx*ts*.36, oy + hover[1]*ts + ts/2 + dy*ts*.36, ts*.07, 'rgba(213,243,103,.9)'); } }
  if (hover && tool == 'del') { g.strokeStyle = 'rgba(255,69,57,.9)'; g.lineWidth = 2; rr(ox + hover[0]*ts + 2, oy + hover[1]*ts + 2, ts - 4, ts - 4, 6); g.stroke(); }
  // top: coins, rate, the goal
  g.textAlign = 'left'; g.font = '800 16px "Uncut Sans",system-ui,sans-serif'; g.fillStyle = '#F9BF01'; g.fillText('◉ ' + Math.floor(G.coins).toLocaleString('en-US') + ' coins', 14, 24); g.fillStyle = '#D5F367'; g.fillText(Math.round(rateNow()*60).toLocaleString('en-US') + ' a minute', 200, 24);
  const gl = GOALS[G.goal]; g.font = '700 13px "Uncut Sans",system-ui,sans-serif'; g.fillStyle = '#ffffff'; g.fillText(gl ? 'GOAL ' + (G.goal + 1) + ' of ' + GOALS.length + ': ' + gl.t + (gl.pay ? '  (+' + gl.pay + ')' : '') : 'All goals done for now. Research, power and contracts are coming in the next update.', 14, 46);
  if (msgT > 0) { g.font = '800 15px "Uncut Sans",system-ui,sans-serif'; const w = g.measureText(msg).width + 30, bx = (W/dpr - w)/2, by = oy + GH*ts - 46; g.fillStyle = 'rgba(18,19,19,.88)'; rr(bx, by, w, 32, 10); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(msg, W/dpr/2, by + 21); } };
// ---------- the overlay, toolbar and input ----------
const el = (t, st, txt) => { const e = document.createElement(t); if (st) Object.assign(e.style, st); if (txt != null) e.textContent = txt; return e; };
let bar = null, helpEl = null, awayEl = null;
const layout = () => { const dpr = window.devicePixelRatio || 1, W = ov.clientWidth, H = ov.clientHeight - 64; cv.width = W*dpr; cv.height = H*dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ts = Math.max(18, Math.floor(Math.min(W/GW, (H - 60)/GH))); ox = Math.floor((W - GW*ts)/2); oy = 56; };
const cellAt = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - ox)/ts), y = Math.floor((e.clientY - r.top - oy)/ts); return x >= 0 && y >= 0 && x < GW && y < GH ? [x, y] : null; };
const ARW = ['→', '↓', '←', '↑'], ARN = ['right', 'down', 'left', 'up'];
let rotB = null; const turn = () => { rot = (rot + 1) % 4; if (rotB) rotB.textContent = 'Turn (R) ' + ARW[rot]; say('Next belt or machine points ' + ARN[rot], 1.2); };   // 30-: Turn also sets which way a tapped belt points
const toolBar = () => { bar.innerHTML = ''; TOOLS.forEach(k => { const b = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'10px', border:'2px solid ' + (tool == k ? '#D5F367' : 'transparent'), background:tool == k ? '#3a4a2a' : '#2a2630', color:'#fff', cursor:'pointer', minWidth:'78px'}, k == 'del' ? 'Remove (X)' : BD[k].n + ' ' + BD[k].cost + ' (' + BD[k].key + ')'); b.dataset.tool = k; b.title = k == 'del' ? 'Take a building or belt away (you get half back)' : BD[k].d; b.onclick = () => { tool = k; toolBar(); }; bar.append(b); });
  const rb = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', borderRadius:'10px', border:'none', background:'#2a2630', color:'#fff', cursor:'pointer'}, 'Turn (R) ' + ARW[rot]); rb.dataset.turn = '1'; rb.title = 'Pick which way the next belt or machine points'; rb.onclick = () => { turn(); rb.blur(); }; rotB = rb; bar.append(rb);
  const hb = el('button', {font:'900 15px "Uncut Sans",system-ui,sans-serif', padding:'8px 12px', borderRadius:'10px', border:'none', background:'#F9BF01', color:'#121313', cursor:'pointer', marginLeft:'auto'}, '?'); hb.dataset.help = '1'; hb.onclick = () => showHelp(true); bar.append(hb);
  const xb = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 12px', borderRadius:'10px', border:'none', background:'#a83a3a', color:'#fff', cursor:'pointer'}, 'Close'); xb.dataset.close = '1'; xb.onclick = close; bar.append(xb); };
const showHelp = on => { help = on; if (helpEl) { helpEl.remove(); helpEl = null; } if (!on) return;
  helpEl = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.82)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:'3'}); const c = el('div', {background:'#EDE9D8', color:'#121313', borderRadius:'16px', border:'3px solid #121313', padding:'18px 20px', maxWidth:'520px', font:'500 14px "Uncut Sans",system-ui,sans-serif', lineHeight:'1.45'});
  c.append(el('div', {font:'900 20px "Uncut Sans",system-ui,sans-serif', marginBottom:'8px'}, 'How to play Cog Hollow'));
  ['Build a factory that makes things and sells them at the Truck Dock.', 'GATHERER: put it on an ore patch. BELT: drag to draw, or tap to place one pointing the way Turn shows; things ride the way the arrows point. A machine takes things from belts that point into it and puts what it makes on a belt next to it.',
   'Smelter: ore to plate. Gear Press: 2 iron plates to a gear. Wire Mill: a copper plate to 2 wire. Assembler: a gear and 2 wire to a clockwork. Anything a machine cannot use goes straight through it.', 'Follow the GOAL at the top. While you are away your factory earns half of what it was earning, for up to 2 hours.',
   'Mouse or touch: pick a tool below, then tap or drag on the floor. Keys: 1 to 6 pick a tool, X Remove, R (or the Turn button) picks which way the next belt or machine points; tap a belt to point it that way, ? this card, Esc closes.'].forEach(p => c.append(el('p', {margin:'6px 0'}, p)));
  const ok = el('button', {font:'800 15px "Uncut Sans",system-ui,sans-serif', padding:'10px 18px', borderRadius:'999px', border:'none', background:'#00B451', color:'#fff', cursor:'pointer', marginTop:'8px'}, 'Let’s build'); ok.dataset.ok = '1'; ok.onclick = () => showHelp(false); c.append(ok); helpEl.append(c); ov.append(helpEl); };
const down = e => { if (help) return; const c = cellAt(e); if (!c) return; e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
  if (tool == 'del') { remove(c[0], c[1]); drag = {del:1}; return; }
  if (tool == 'belt') { drag = {belt:1, last:c, placed:0}; const b = G.b[key(c[0], c[1])]; if (!b || b.t == 'belt') { if (place('belt', c[0], c[1], rot)) drag.placed = 1; } return; }
  place(tool, c[0], c[1], rot); };
const move = e => { const c = cellAt(e); hover = c; if (!drag || !c) return;
  if (drag.del) { remove(c[0], c[1]); return; }
  if (drag.belt && (c[0] != drag.last[0] || c[1] != drag.last[1])) { const [lx, ly] = drag.last; let cx = c[0], cy = c[1]; if (Math.abs(cx - lx) + Math.abs(cy - ly) != 1) { if (Math.abs(cx - lx) >= Math.abs(cy - ly)) { cx = lx + Math.sign(cx - lx); cy = ly; } else { cy = ly + Math.sign(cy - ly); cx = lx; } }
    const d = DIRS.findIndex(([dx, dy]) => dx == cx - lx && dy == cy - ly), prev = G.b[key(lx, ly)]; if (prev && prev.t == 'belt') prev.d = d;
    const nb = G.b[key(cx, cy)]; if (!nb || nb.t == 'belt') place('belt', cx, cy, d); drag.last = [cx, cy]; } };
const up = () => { drag = null; save(); };
const keyd = e => { if (!ov) return; const k = e.key; if (!/^(y|Y|F8|F9)$/.test(k) && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) e.stopPropagation();   /* the arcade's floor keys (R Rebirth Road, M, U, P, T) used to open things hidden under the game */ if (k == 'Escape') { e.preventDefault(); if (help) showHelp(false); else close(); return; } if (k == '?' ) { showHelp(!help); return; }
  const t = TOOLS.find(x => BD[x] && BD[x].key == k); if (t) { tool = t; toolBar(); return; } if (k == 'x' || k == 'X' || k == 'Delete') { tool = 'del'; toolBar(); return; } if (k == 'r' || k == 'R') turn(); };
const loop = ms => { if (!ov) return; const t = ms/1000, dt = Math.min(.1, last ? t - last : 0); last = t; step(dt); msgT = Math.max(0, msgT - dt);
  const gl = GOALS[G.goal]; if (gl && gl.done(G, {rate:rateNow()})) { G.coins += gl.pay; say('Goal done!' + (gl.pay ? ' +' + gl.pay + ' coins' : ''), 3); G.goal++; save(); }
  saveT -= dt; if (saveT <= 0) { saveT = 5; G.rate = rateNow(); save(); } draw(); raf = requestAnimationFrame(loop); };
// ---------- open / close ----------
const AWAY_CAP = 2*3600, AWAY_SHARE = .5;
const open = a => { api = a; if (ov) return; load(); G.plays = (G.plays || 0) + 1; earnLog = [];
  ov = el('div', {position:'fixed', inset:'0', zIndex:'99960', background:'#1e1b22', display:'flex', flexDirection:'column'}); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Cog Hollow');
  cv = el('canvas', {display:'block', touchAction:'none', flex:'1 1 auto'}); g = cv.getContext('2d'); bar = el('div', {display:'flex', gap:'6px', padding:'8px', background:'#121313', flexWrap:'wrap', alignItems:'center', minHeight:'64px', boxSizing:'border-box'});
  ov.append(cv, bar); document.body.append(ov); layout(); toolBar();
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointerleave', () => { hover = null; }); window.addEventListener('resize', layout); document.addEventListener('keydown', keyd);
  // while you were away
  const away = Math.max(0, (Date.now() - (G.t || Date.now()))/1000), secs = Math.min(AWAY_CAP, away), pay = Math.floor((G.rate || 0)*secs*AWAY_SHARE);
  if (pay > 0) { G.coins += pay; say('While you were away: +' + pay.toLocaleString('en-US') + ' coins (' + Math.round(secs/60) + ' min, at most 2 hours)', 5); } G.lastAway = {secs, pay};
  if (G.plays <= 3) showHelp(true); last = 0; raf = requestAnimationFrame(loop); save(); };
const close = () => { if (!ov) return; G.rate = rateNow(); save(); cancelAnimationFrame(raf); document.removeEventListener('keydown', keyd); window.removeEventListener('resize', layout); ov.remove(); ov = null; helpEl = null; help = false; try { api && api.closed && api.closed(); } catch (e) {} };
window.WLCog = {open, close, BD, IT, GOALS, NODES, DOCK, _dbg:{G:() => G, beltPos, step, place, remove, rate:rateNow, set:o => Object.assign(G, o), tool:t => { tool = t; }, accept, key}};
})();
