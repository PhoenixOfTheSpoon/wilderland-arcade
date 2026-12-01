// Wilderland Arcade · Snow Kingdom · FRONTIER WAYSTONES (snow-fways.js)
// One waystone beside every region stone in the Frontier (48). Touch it once and you can fast-travel to it from ANY waystone,
// Heartland or Frontier, for the usual travel fee. Save: W.fr.ws {regionId:1}. snow-world: FW = A.snowFWays(C) → {things, draw, open, any}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowFWays = C => { const {W, FR, TS, p} = C, F = W.fr = W.fr || {v:1}; F.ws = F.ws || {};
  const pc = {}, at = m => { if (pc[m.id]) return pc[m.id]; const s = C.snap(m.x - 2, m.y); return pc[m.id] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS}; };
  const near = () => FR.MARKS.filter(m => Math.abs(m.x - p.x/TS) < 40 && Math.abs(m.y - p.y/TS) < 40), any = () => Object.keys(F.ws).length > 0, nm = m => (FR.REG[m.id] || {}).n || m.n;
  const open = here => C.openPanel(() => { const L = FR.MARKS.filter(m => F.ws[m.id] && m.id != here).map(m => ({m, a:at(m)})).map(o => ({...o, d:Math.round(Math.hypot(o.a.x - p.x, o.a.y - p.y)/TS)})).sort((a, b) => a.d - b.d);
    return {title:'✨ Waystones', sub:Object.keys(F.ws).length + ' / ' + FR.MARKS.length + ' Frontier waystones touched. Touch one to add it.',
      rows:[{e:'🧭', n:'Pick on the Frontier map', d:'See every waystone you have touched on the map, then tap one to travel', btn:'Map', ok:true, fn:() => { C.closePanel(); C.worldMap(); pickOn = true; }},
        {e:'🗺', n:'Heartland waystones', d:'Open the Heartland map and pick one', btn:'Map', ok:true, fn:() => { C.closePanel(); C.heartMap(); }},
        ...L.map(o => ({e:'✨', n:nm(o.m), d:o.d + ' tiles away', btn:'Travel', ok:true, fn:() => { if (C.go(o.a.x, o.a.y + 40, nm(o.m))) C.closePanel(); }}))]}; });
  const things = Lz => { for (const m of near()) { const a = at(m); Lz.push({x:a.x, y:a.y, n:F.ws[m.id] ? 'Travel' : 'Touch the waystone', f:() => { if (!F.ws[m.id]) { F.ws[m.id] = 1; C.stat('snowWays', Object.keys(F.ws).length, 'max'); C.save(); A.sfx && A.sfx('win'); C.splat(a.x, a.y - 20, 16, '#9fe8ff'); C.say('✨ Waystone: ' + nm(m) + '. You can travel here from any waystone now', 3.4); return; } open(m.id); }}); } };
  const art = lit => q => { q.fillStyle = 'rgba(0,0,0,.16)'; q.beginPath(); q.ellipse(0, 12, 15, 5, 0, 0, TAU); q.fill(); q.fillStyle = '#6f7686'; q.beginPath(); q.moveTo(-11, 12); q.lineTo(-8, -22); q.lineTo(0, -32); q.lineTo(8, -22); q.lineTo(11, 12); q.closePath(); q.fill();
    q.fillStyle = '#8f96a6'; q.beginPath(); q.moveTo(-8, -22); q.lineTo(0, -32); q.lineTo(0, 12); q.lineTo(-11, 12); q.closePath(); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-8, -22); q.lineTo(0, -32); q.lineTo(8, -22); q.lineTo(3, -20); q.lineTo(0, -24); q.lineTo(-4, -19); q.closePath(); q.fill();
    q.fillStyle = lit ? '#9fe8ff' : '#4a5060'; q.fillRect(-2, -14, 4, 12); q.fillRect(-6, -10, 12, 4); };
  const prop = (g, key, x, y, draw) => { if (A.HS && A.HS.prop) A.HS.prop(g, key, [-18, -36, 36, 54], x, y, draw); else { g.save(); g.translate(x, y); draw(g); g.restore(); } };
  const draw = (g, t) => { for (const m of near()) { const a = at(m); if (!C.onScreen(a.x, a.y, 60)) continue; const lit = !!F.ws[m.id]; prop(g, 'fway:' + (lit ? 1 : 0), a.x, a.y, art(lit)); if (lit) { g.fillStyle = 'rgba(159,232,255,' + (.16 + .1*Math.sin(t*2.4)) + ')'; g.beginPath(); g.arc(a.x, a.y - 8, 22, 0, TAU); g.fill(); } } };
  // on the parchment map: a bought map shows where its waystone stands (grey), a touched one glows blue
  let pickOn = false, hits = [];
  const extra = (g, sx, sy, zoom) => { hits = []; for (const m of FR.MARKS) { const lit = !!F.ws[m.id]; if (!lit && !C.mapped(m.id)) continue; const a = at(m), x = sx(a.x/TS), y = sy(a.y/TS), r = zoom > 1 ? 7 : zoom ? 5 : 4; if (lit) hits.push({m, a, x, y}); if (lit && pickOn) { g.fillStyle = 'rgba(47,138,216,.28)'; g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.fill(); } g.fillStyle = lit ? '#2f8ad8' : '#8a8478'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r*.7, y); g.lineTo(x, y + r); g.lineTo(x - r*.7, y); g.closePath(); g.fill(); g.stroke(); } };
  // pick mode: the waystone panel's 'Pick on the Frontier map' row opens the world sheet; a tap on a blue waystone travels there
  const pickDown = q => { if (!pickOn) return false; let b = null, bd = 24; for (const h of hits) { const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < bd) { bd = d; b = h; } } if (!b) return false; if (C.go(b.a.x, b.a.y + 40, nm(b.m))) { pickOn = false; C.closeMap(); } return true; };
  const pickHint = () => pickOn ? 'Tap a blue waystone to travel there (' + Object.keys(F.ws).length + ' touched)' : '';
  return {things, draw, open, any, at, extra, pickDown, pickHint, picking:() => pickOn, stopPick:() => { pickOn = false; }, adm:{pick:() => { pickOn = true; return hits.length; }, hits:() => hits.map(h => ({id:h.m.id, x:h.x, y:h.y})),touch:id => { F.ws[id] = 1; return true; }, tp:id => { const a = at(FR.MARKS.find(m => m.id == id)); p.x = a.x; p.y = a.y + 30; return a; }, list:() => Object.keys(F.ws)}}; };
})();
