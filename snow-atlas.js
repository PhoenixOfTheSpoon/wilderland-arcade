// Wilderland Arcade · Snow Kingdom · FRONTIER PART 3c: REALM ATLASES + TREASURE MAPS (snow-atlas.js)
// GUILD MASTER QUILLA sets up her table at Camp Cocoa. When you own all 6 region maps of a realm she gives that realm's chain:
// take a bearing at the realm's far stone → climb 3 of its viewpoints → come back. Reward: the REALM ATLAS (the realm is drawn
// with a gold border and its name banner on the world map), a title, Frost Crystals + snowflakes, and the Cartographer mount skin.
// TREASURE MAPS: rare drops from Frontier monsters and cartographer jobs (hold up to 5). Each has a riddle and marks an ✗ on the
// region-zoom map of its region; dig at the spot (E) for a big reward.
// Save: W.fr.at {realm:{s:step, done:1}}, W.fr.tm [{r:region, n:seed}], W.fr.tmN (dug count), W.fr.edge (found the Edge).
// snow-world calls A.snowAtlas(C) → {things, tick, draw, extra, roll, kill, open, target}. Loaded after snow-cartographers.js.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowAtlas = C => { const {W, FR, TS, p, MAPS, CART} = C, F = W.fr = W.fr || {v:1}; F.at = F.at || {}; F.tm = Array.isArray(F.tm) ? F.tm : []; F.vp = F.vp || {};
  const QUILLA = ['Guild Master Quilla', 'kid:Quilla'], NAR = ['', 'snow'], AT = {x:(43 + .5)*TS, y:(90 + .5)*TS};
  const hash = (a, b, s) => { let h = (a*374761393 + b*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const regs = r => FR.MARKS.filter(m => (FR.REG[m.id] || {}).realm == r.id), owned = r => regs(r).filter(m => MAPS.mapped(m.id)).length, views = r => regs(r).filter(m => F.vp[m.id]).length;
  const st = r => F.at[r.id] || (F.at[r.id] = {s:0}), far = r => regs(r).find(m => m.id.endsWith('4')) || regs(r)[0];
  const atlases = () => FR.RL.filter(r => (F.at[r.id] || {}).done).length;
  const finish = r => { const s = st(r); s.done = 1; C.give({frost:500, flakes:100000, xp:600}); W.titles = W.titles || {}; W.titles['Atlas-Keeper of the ' + r.n] = 1; const first = !W.mskins || !W.mskins.atlas; W.mskins = {...(W.mskins || {}), atlas:1}; if (first) W.mskin = 'atlas';
    C.stat('snowAtlas', atlases(), 'max'); MAPS.repaint(); C.save(); A.sfx && A.sfx('win');
    C.talk([[...QUILLA, 'Every hill, every road, every bend of every river. The ' + r.n + ' is DONE. Bound in gold thread, as is proper.', 'happy'], [...NAR, '📕 Realm Atlas: ' + r.n + '! Title “Atlas-Keeper of the ' + r.n + '”, +500 🔷, +100K ❄' + (first ? ' and the Cartographer mount skin' : '') + '.', '']]); };
  const row = r => { const s = st(r), n = owned(r); if (s.done) return {e:'📕', n:'Atlas of the ' + r.n, d:'Complete. Bound in gold thread'};
    if (n < 6) return {e:'📄', n:r.n + ' · ' + n + ' / 6 region maps', d:'Buy all 6 region maps from the cartographers out there'};
    if (!s.s) return {e:'❕', n:r.n + ' · ready for the Atlas', d:'Quilla has three last jobs for you', btn:'Begin', ok:true, fn:() => { C.closePanel(); C.talk([[...QUILLA, 'Six maps of the ' + r.n + '! An Atlas needs three more things. First: stand at ' + far(r).n + ', the far stone, and take a bearing for me.', 'happy']], () => { s.s = 1; C.save(); }); }};
    if (s.s == 1) return {e:'🧭', n:r.n + ' · take a bearing at ' + far(r).n, d:'Press E at the region stone there. The compass points the way'};
    if (s.s == 2) return {e:'🔭', n:r.n + ' · climb 3 viewpoints (' + Math.min(3, views(r)) + ' / 3)', d:'Any 3 viewpoint cairns in this realm'};
    return {e:'❔', n:r.n + ' · bring it all to Quilla', d:'She’s right here', btn:'Hand over', ok:true, fn:() => { C.closePanel(); finish(r); }}; };
  const TMR = ['Where the stone’s shadow would fall at noon, walk on.', 'Count your steps and mind the snow: it was buried in a hurry.', 'Whoever hid this did not want it found by anyone in boots.', 'The mapmaker crossed it out twice. That means it’s true.'];
  const spotOf = tm => { const m = FR.MARKS.find(q => q.id == tm.r); if (!m) return null; if (tm.q) return tm.q; const a = hash(tm.n, 3, 17)*TAU, d = 18 + hash(tm.n, 5, 17)*22; tm.q = C.snap(m.x + Math.cos(a)*d, m.y + Math.sin(a)*d); return tm.q; };
  const dirOf = (m, q) => { const a = Math.atan2(q.y - m.y, q.x - m.x), D = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']; return D[((Math.round(a/(Math.PI/4)) % 8) + 8) % 8]; };
  const tmRow = (tm, i) => { const m = FR.MARKS.find(q => q.id == tm.r), q = spotOf(tm); return {e:'✗', n:'Treasure map ' + (i + 1) + ' · ' + m.n, d:'About ' + Math.round(Math.hypot(q.x - m.x, q.y - m.y)) + ' paces ' + dirOf(m, q) + ' of the region stone. ' + TMR[tm.n % TMR.length]}; };
  const open = () => C.openPanel(() => ({title:'📚 The Cartographers’ Guild', sub:atlases() + ' / 8 Realm Atlases · ' + Object.keys(F.maps || {}).length + ' / 48 region maps · ' + F.tm.length + ' / 5 treasure maps (' + (F.tmN | 0) + ' dug up)',
    rows:[...FR.RL.map(row), ...(F.tm.length ? F.tm.map(tmRow) : [{e:'✗', n:'No treasure maps yet', d:'Rare finds from Frontier monsters and cartographer jobs'}])]}));
  // a treasure map: at most 5 held, never two for the same spot
  const roll = (ch, region) => { if (F.tm.length >= 5 || Math.random() >= ch || !FR.REG[region] || region == 'f_edge') return false; F.tmS = (F.tmS | 0) + 1; F.tm.push({r:region, n:F.tmS*7 + FR.MARKS.findIndex(m => m.id == region)}); C.save(); A.sfx && A.sfx('win'); C.say('✗ You found a TREASURE MAP! See it at the Guild table in camp, or on the region map', 4); return true; };
  const kill = f => { const r = C.regionAt(Math.floor(f.x/TS), Math.floor(f.y/TS)); if (FR.REG[r]) roll(.015, r); };
  const dig = i => { const tm = F.tm[i], band = (+tm.r.slice(-1)) >> 1, q = spotOf(tm); F.tm.splice(i, 1); F.tmN = (F.tmN | 0) + 1; const it = C.give({frost:300*(band + 1), flakes:40000*(band + 1), xp:300, gear:4 + band}); C.stat('snowTreasure', F.tmN, 'max'); C.save(); A.sfx && A.sfx('win'); C.splat((q.x + .5)*TS, (q.y + .5)*TS, 26, '#F9BF01');
    C.say('💰 Buried treasure! +' + 300*(band + 1) + ' 🔷, +' + A.fmt(40000*(band + 1)) + ' ❄' + (it && !it.gone ? ' and ' + it.name : ''), 4.5); };
  const things = L => { if (Math.hypot(p.x - AT.x, p.y - AT.y) < 400) L.push({x:AT.x, y:AT.y, n:FR.RL.some(r => owned(r) >= 6 && !st(r).done && (!st(r).s || st(r).s == 3)) ? '❕ Guild Master Quilla' : 'Guild Master Quilla', f:open});
    for (const r of FR.RL) { const s = F.at[r.id]; if (s && s.s == 1) { const m = far(r), x = (m.x + .5)*TS, y = (m.y + .5)*TS; if (Math.hypot(p.x - x, p.y - y) < 300) L.push({x, y, n:'Take a bearing', f:() => { s.s = views(r) >= 3 ? 3 : 2; C.save(); A.sfx && A.sfx('coin'); C.say(s.s == 3 ? '🧭 Bearing taken, and you’ve climbed 3 viewpoints already. Back to Quilla!' : '🧭 Bearing taken! Now climb 3 viewpoints in this realm', 3.2); }}); } }
    F.tm.forEach((tm, i) => { const q = spotOf(tm); if (!q) return; const x = (q.x + .5)*TS, y = (q.y + .5)*TS; if (Math.hypot(p.x - x, p.y - y) < 130) L.push({x, y, n:'Dig here', f:() => dig(i)}); }); };
  let edgeT = 0; const tick = dt => { for (const r of FR.RL) { const s = F.at[r.id]; if (s && s.s == 2 && views(r) >= 3) { s.s = 3; C.save(); C.say('🔭 Three viewpoints climbed! Bring it all to Guild Master Quilla at Camp Cocoa', 3.4); } }
    edgeT -= dt; if (edgeT <= 0) { edgeT = 1; if (!F.edge && C.regionAt(Math.floor(p.x/TS), Math.floor(p.y/TS)) == 'f_edge') { F.edge = 1; C.stat('snowEdge', 1, 'max'); C.save(); A.sfx && A.sfx('win'); C.say('🌫 You have reached the World’s Edge. The map simply… stops.', 5); }
      C.stat('snowFrontier', Math.floor(FR.stats().pct*100), 'max'); } };
  const target = () => { for (const r of FR.RL) { const s = F.at[r.id]; if (s && s.s == 1) { const m = far(r); return {x:(m.x + .5)*TS, y:(m.y + .5)*TS, n:'🧭'}; } if (s && s.s == 3) return {x:AT.x, y:AT.y, n:'📕'}; } return null; };
  // ---------- art: Quilla's table at camp; ✗ marks ----------
  const table = q => { q.fillStyle = 'rgba(0,0,0,.14)'; q.beginPath(); q.ellipse(0, 20, 34, 7, 0, 0, TAU); q.fill(); q.fillStyle = '#7a5a34'; q.fillRect(-30, 0, 60, 6); q.fillRect(-26, 6, 4, 14); q.fillRect(22, 6, 4, 14); q.fillStyle = '#eadfc4'; q.fillRect(-22, -5, 26, 6); q.fillStyle = '#4a3d2e'; q.fillRect(-18, -3, 10, 1); q.fillRect(-16, -1, 14, 1);
    q.fillStyle = '#8a2a2a'; q.fillRect(8, -8, 12, 9); q.fillStyle = '#F9BF01'; q.fillRect(8, -5, 12, 1.5); q.fillStyle = '#8a6a3a'; q.fillRect(-33, -30, 3, 36); q.fillStyle = '#c8a04a'; q.beginPath(); q.moveTo(-30, -30); q.lineTo(-10, -25); q.lineTo(-30, -20); q.fill(); };
  const draw = (g, t) => { if (C.onScreen(AT.x, AT.y, 120)) { if (A.HS && A.HS.prop) A.HS.prop(g, 'guildtable', [-38, -34, 76, 62], AT.x, AT.y - 4, table); else { g.save(); g.translate(AT.x, AT.y - 4); table(g); g.restore(); } C.kid(AT.x + 4, AT.y - 22, '#c8a04a');
      if (FR.RL.some(r => owned(r) >= 6 && !st(r).done && (!st(r).s || st(r).s == 3))) { g.fillStyle = '#F9BF01'; g.font = '900 20px ' + A.font; g.textAlign = 'center'; g.fillText('!', AT.x + 4, AT.y - 62 + Math.sin(t*5)*3); } }
    F.tm.forEach(tm => { const q = spotOf(tm); if (!q) return; const x = (q.x + .5)*TS, y = (q.y + .5)*TS; if (!C.onScreen(x, y, 30) || Math.hypot(p.x - x, p.y - y) > 200) return; g.strokeStyle = 'rgba(138,42,42,' + (.5 + .3*Math.sin(t*4)) + ')'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); }); };
  // extra marks on the parchment sheet: atlas borders + banners; ✗ at region zoom; with a Map Room (level 2+), camps and viewpoints on mapped regions
  const extra = (g, sx, sy, zoom, k) => { FR.RL.forEach(r => { if (!(F.at[r.id] || {}).done) return; const d = 420, x = sx(140 + Math.cos(r.ang)*(140 + d)), y = sy(140 + Math.sin(r.ang)*(140 + d)); g.font = '900 ' + (zoom ? 13 : 10) + 'px ' + A.font; const w = g.measureText('📕 ' + r.n).width + 14; g.fillStyle = '#c8a04a'; C.rr(g, x - w/2, y - 10, w, 16, 8); g.fill(); g.fillStyle = '#3a2a1a'; g.textAlign = 'center'; g.fillText('📕 ' + r.n, x, y + 2); });
    if (zoom == 2) F.tm.forEach(tm => { const q = spotOf(tm); if (!q) return; const x = sx(q.x), y = sy(q.y); g.strokeStyle = '#8a2a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); });
    if (zoom > 0 && C.mapRoom() >= 2 && CART) FR.MARKS.forEach(m => { if (!MAPS.mapped(m.id)) return; const c = CART.campIf(m.id); if (!c) return; const vx = sx(c.view.x), vy = sy(c.view.y); g.fillStyle = '#4a3d2e'; g.font = '10px ' + A.font; g.textAlign = 'center'; g.fillText('🔭', vx, vy + 3); }); };
  return {things, tick, draw, extra, roll, kill, open, target, atlases, adm:{state:() => ({at:F.at, tm:F.tm, n:atlases(), edge:F.edge}), tm:r => roll(2, r), spot:i => spotOf(F.tm[i]), step:(id, s) => { st(FR.RL.find(r => r.id == id)).s = s; return F.at[id]; }, far:id => far(FR.RL.find(r => r.id == id)), tp:() => { p.x = AT.x; p.y = AT.y + 40; }}}; };
})();
