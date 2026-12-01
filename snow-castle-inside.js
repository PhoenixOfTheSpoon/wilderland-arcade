// Wilderland Arcade · Snow Kingdom · THE CASTLE INTERIOR (snow-castle-inside.js) · specs/castle-inside.md · PART 1 (the engine)
// The inside of the keep is a real castle that grows with the castle level (1-12): floors joined by stairs, rooms joined by doors, a castle map on M.
// Jonah (Dec 1, 4:30 pm) approved this castle taking over the keep from the 19e Frostpine Palace (snow-palace.js is untouched and simply no longer used).
// HOW IT PLUGS IN: snow-interiors.js plan('keep') → A.snowCastleInside.build(lv, P, api) (same shape as the palace: every ROOM is one "floor" of the keep in
// the interiors engine; doors and stairs are interactions that call api.jump(room index, x, y)). Room 0 is always the Grand Entrance Hall (the way in / out).
// Save: W.cin {v:1, at:room key you are in, seen:{room key:1}}. It only adds this; nothing else in the save is touched. A save made inside the old Throne Hall
// or the palace (no W.cin yet) is moved to the Throne Room. Reloading in any room puts you back in that same room, even if a new room has opened since.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F', WALL = 72;
const ol = (g, w) => { g.strokeStyle = INK; g.lineWidth = w || 2; g.lineJoin = 'round'; g.lineCap = 'round'; };
const rbox = (g, x, y, w, h, c, r) => { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r == null ? 3 : r); else g.rect(x, y, w, h); g.fill(); ol(g, 2); g.stroke(); };
const FONT = () => A.font || 'sans-serif';
// a door in the back wall. kind: 'door' | 'up' | 'down' (stairs). open = you can go through; otherwise closed, with the reason under the name plate
const doorArt = (g, x, label, open, lock, kind) => { const w = kind == 'door' ? 46 : 58, top = -WALL + 10, col = kind == 'door' ? '#8a6a4a' : '#6f7f9a'; rbox(g, x - w/2 - 5, top - 5, w + 10, WALL - 5, col, 6);
  if (open) { g.fillStyle = '#2a2230'; g.beginPath(); g.moveTo(x - w/2, 0); g.lineTo(x - w/2, top + 18); g.quadraticCurveTo(x, top - 6, x + w/2, top + 18); g.lineTo(x + w/2, 0); g.closePath(); g.fill(); ol(g, 2); g.stroke();
    if (kind != 'door') { g.strokeStyle = '#cfd6e2'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const y = -4 - i*9, k = kind == 'up' ? i : 4 - i; g.beginPath(); g.moveTo(x - w/2 + 4 + k*3, y); g.lineTo(x + w/2 - 4 - k*3, y); g.stroke(); } } else { g.fillStyle = 'rgba(255,220,150,.25)'; g.fillRect(x - w/2 + 4, top + 22, w - 8, WALL - 34); } }
  else { rbox(g, x - w/2, top + 6, w, WALL - 16, '#7a5230', 4); ol(g, 1.2); g.beginPath(); g.moveTo(x, top + 8); g.lineTo(x, -2); g.stroke(); rbox(g, x - 6, -WALL/2 - 2, 12, 12, '#c8a04a', 3); }
  g.font = '800 9px ' + FONT(); g.textAlign = 'center'; const tw = Math.min(118, g.measureText(label).width + 10); rbox(g, x - tw/2, top - 20, tw, 13, open ? '#f4efe6' : '#d8d2c8', 3); g.fillStyle = INK; g.fillText(label, x, top - 10.5, tw - 6);
  if (!open && lock) { g.font = '800 8px ' + FONT(); const lw = Math.min(118, g.measureText(lock).width + 8); rbox(g, x - lw/2, 3, lw, 12, '#fff3c4', 3); g.fillStyle = '#7a5230'; g.fillText(lock, x, 12, lw - 4); } };
const exitMat = (g, f, label) => { g.font = '800 8px ' + FONT(); const w = Math.min(170, g.measureText('▼ ' + label).width + 14); rbox(g, f.w/2 - w/2, f.h - 16, w, 14, '#c9a56a', 3); g.fillStyle = INK; g.textAlign = 'center'; g.fillText('▼ ' + label, f.w/2, f.h - 6, w - 6); };
// the double staircase of the Grand Entrance Hall: two flights sweeping up to the landing door (drawn on the back wall, nothing solid)
const grandStairs = (g, x) => { for (const s of [-1, 1]) { g.fillStyle = '#b9c2d2'; g.beginPath(); g.moveTo(x + s*34, 0); g.lineTo(x + s*128, 0); g.lineTo(x + s*128, -18); g.lineTo(x + s*34, -WALL + 22); g.closePath(); g.fill(); ol(g, 2); g.stroke();
    g.strokeStyle = 'rgba(34,30,31,.45)'; g.lineWidth = 1.2; for (let i = 1; i < 7; i++) { const u = i/7, sx = x + s*(128 - 94*u); g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, -18 - (WALL - 40)*u); g.stroke(); }
    ol(g, 3); g.strokeStyle = '#7a5230'; g.beginPath(); g.moveTo(x + s*132, -30); g.lineTo(x + s*36, -WALL + 10); g.stroke(); rbox(g, x + s*132 - 4, -38, 8, 38, '#7a5230', 3); } };
const BC = ['#2f5fd0', '#F9BF01', '#c8102e', '#9fe8ff', '#b9a8ff', '#5a8a5a'];
let last = null, unlockAll = false;
const build = (lv, P, api) => { const D = A.snowCastleData, W = api.W, R = {}; D.ROOMS.forEach(q => { R[q[0]] = {k:q[0], n:q[1], fl:q[2], lv:q[3], par:q[4], dx:q[5], built:!!q[6]}; });
  const open = k => R[k].built && (unlockAll || lv >= R[k].lv), lockTxt = k => !R[k].built ? 'Being built' : 'Opens at castle level ' + R[k].lv, why = k => !R[k].built ? R[k].n + ' is still being built. It opens in a later update.' : R[k].n + ' opens at castle level ' + R[k].lv + '.';
  const FL = [], idx = {}, keys = []; const add = (k, f) => { idx[k] = FL.length; keys.push(k); FL.push({parts:[], ex:[], live:[], actors:[], stations:[], props:[], kind:'hall', name:R[k].n, ...f}); return FL[idx[k]]; };
  const S = W.cin = W.cin && W.cin.v ? W.cin : {v:1, at:'', seen:{}}; S.seen = S.seen || {};
  // THE BANQUET: "Well fed" = snowballs come back 15% faster for 5 minutes, once per payday (a payday = one worker day, about 12 minutes)
  const payDay = () => Math.floor(Date.now()/720000 + .3), feast = () => { S.fed = S.fed || {}; if (S.fed.day === payDay()) { api.talk([['Royal Guard Mau Mau', 'mau', ['One feast per payday. Rules are rules.', 'I checked. I checked twice. I was hoping the rule had changed.']]]); return false; }
    S.fed = {day:payDay(), until:Date.now() + 300000}; api.heal(); A.sfx && A.sfx('win'); api.say('WELL FED! Your snowballs come back 15% faster for 5 minutes', 3.6); api.talk([['Royal Guard Mau Mau', 'mau', ['SHIELD BELLY! …I mean, welcome to the feast.', 'I was guarding the pies. From the inside.']]]); return true; };
  const go = (k, x, y) => { if (idx[k] == null) return false; const f = FL[idx[k]]; S.at = k; S.seen[k] = 1; api.jump(idx[k], x == null ? f.w/2 : x, y == null ? f.h - 44 : y); return true; };
  // ---------- the rooms that exist in part 1 ----------
  add('ent', {w:768, h:336, wall:'#c8d2e6', floor:'#b0a595', props:[['banner', 180, 0, BC[0]], ['banner', 588, 0, BC[1]], ['plant', 34, 300], ['plant', 734, 300], ['brazier', 300, 150], ['brazier', 468, 150], ['rug', 384, 226], ['pedestal', 60, 150, '#c8ccd4'], ['pedestal', 708, 150, '#F9BF01']], stations:[{x:384, y:250, n:'Castle map', fn:() => map()}]});
  if (open('throne')) { const w0 = lv >= 5 ? 768 : lv >= 3 ? 672 : 576, h0 = 336, off = w0 >= 672 ? 200 : 170, t = add('throne', {w:w0, h:h0, wall:'#9fb4d0', floor:'#b8c4d6', kind:'keep',
      props:[['plant', 40, 22], ['bookshelf', w0/2 - off, 22], ['throne', w0/2, 24], ['bookshelf', w0/2 + off, 22], ['plant', w0 - 40, 22], ['brazier', w0/2 - 130, 70], ['brazier', w0/2 + 130, 70], ['plant', 40, Math.round(h0*.58)], ['plant', w0 - 40, Math.round(h0*.58)], ['rug', w0/2, h0 - 110]],
      stations:[{x:w0/2, y:58, n:'Throne'}], actors:[{k:'bau', x:w0/2, y:-2}, {k:'mau', x:w0/2 + 96, y:64}]});
    if (lv >= 5) t.props.push(['table', Math.round(w0*.2), Math.round(h0*.72)], ['table', Math.round(w0*.8), Math.round(h0*.72)]); if (lv >= 9) t.props.push(['pedestal', Math.round(w0*.3), 150, '#F9BF01'], ['pedestal', Math.round(w0*.7), 150, '#c8ccd4']);
    for (let i = 0; i < Math.min(12, lv); i++) { const x = 26 + i*(w0 - 52)/11; if (Math.abs(x - w0/2) > 46) t.props.push(['banner', Math.round(x), 0, BC[i % BC.length]]); } }   /* one banner for every castle level */
  if (open('wcor')) add('wcor', {w:576, h:200, wall:'#c8d2e6', floor:'#a89a8a', props:[['banner', 300, 0, BC[2]], ['plant', 30, 176], ['plant', 546, 176], ['pedestal', 300, 110, '#c8ccd4']]});
  if (open('ecor')) add('ecor', {w:576, h:200, wall:'#c8d2e6', floor:'#a89a8a', props:[['banner', 210, 0, BC[3]], ['banner', 390, 0, BC[4]], ['plant', 30, 176], ['plant', 546, 176]]});
  if (open('landing')) add('landing', {w:576, h:260, wall:'#d9d2c4', floor:'#9a8468', props:[['banner', 210, 0, BC[5]], ['banner', 390, 0, BC[0]], ['plant', 30, 236], ['plant', 546, 236], ['rug', 288, 170], ['pedestal', 60, 120, '#F9BF01'], ['pedestal', 516, 120, '#c8ccd4']]});
  if (open('cstair')) add('cstair', {w:768, h:240, wall:'#7f7a78', floor:'#8a7f72', props:[['crates', 60, 30], ['barrel', 708, 30], ['brazier', 384, 150], ['barrel', 60, 210], ['crates', 708, 210]].filter(q => api.prop ? api.prop(q[0]) : true)});
  // ---------- PART 2: the ground-floor wings ----------
  if (open('guard')) add('guard', {w:576, h:288, wall:'#8fa0b8', floor:'#9a8f86', kind:'barracks', props:[['bunk', 70, 26], ['bunk', 170, 26], ['wrack', 300, 22], ['bunk', 430, 26], ['bunk', 520, 26], ['dummy', 80, 170], ['dummy', 496, 170], ['table', 288, 120], ['banner', 240, 0, BC[2]], ['banner', 360, 0, BC[0]], ['plant', 30, 264], ['plant', 546, 264]],
    stations:[{x:288, y:160, n:'Duty roster', fn:() => api.say('Duty roster: gate, wall walk, throne room, kitchen (volunteers only, and only Mau Mau volunteers).', 3.6)}]});
  if (open('cloak')) add('cloak', {w:384, h:220, wall:'#b8a890', floor:'#8f7a62', props:[['mannequin', 60, 26], ['mannequin', 130, 26], ['shelf', 250, 22], ['chest', 330, 30], ['plant', 30, 196], ['plant', 354, 196]],
    stations:[{x:192, y:120, n:'Coat pegs', fn:() => api.say('Rows of small coats, big coats, and one very wide orange scarf with crumbs on it.', 3.4)}]});
  if (open('banquet')) add('banquet', {w:768, h:320, wall:'#a8785a', floor:'#8a6a4a', kind:'kitchen', props:[['fireplace', 384, 26], ['longtable', 200, 130], ['longtable', 568, 130], ['longtable', 200, 220], ['longtable', 568, 220], ['banner', 150, 0, BC[1]], ['banner', 618, 0, BC[2]], ['barrel', 40, 30], ['barrel', 728, 30], ['plant', 30, 296], ['plant', 738, 296]],
    stations:[{x:384, y:176, n:'Eat at the banquet', fn:() => feast()}], actors:[{k:'mau', x:300, y:70}]});
  if (open('garden')) add('garden', {w:576, h:300, wall:'#9fc0b0', floor:'#cfe0d2', kind:'well', props:[['wellp', 288, 130], ['plant', 60, 26], ['plant', 140, 26], ['plant', 436, 26], ['plant', 516, 26], ['crystal', 90, 170], ['crystal', 486, 170], ['bench', 150, 250], ['bench', 426, 250], ['plant', 30, 276], ['plant', 546, 276]],
    stations:[{x:288, y:176, n:'Sit by the frozen fountain', fn:() => api.say('Snow falls straight down into the courtyard and never seems to pile up. It is the quietest place in the castle.', 3.8)}]});
  if (open('war')) add('war', {w:576, h:300, wall:'#6f7f9a', floor:'#8a8f9a', kind:'warroom', props:[['maptable', 288, 120], ['bookshelf', 70, 22], ['bookshelf', 506, 22], ['banner', 200, 0, BC[2]], ['banner', 376, 0, BC[0]], ['brazier', 100, 180], ['brazier', 476, 180], ['plant', 30, 276], ['plant', 546, 276]],
    stations:[{x:288, y:166, n:'The council’s view of the War Table', fn:() => api.say(api.has('warroom') ? 'A window looks straight down on the War Room at Camp Cocoa. The real War Table is there; this is only the council’s view of it.' : 'A window looks down on an empty plot at Camp Cocoa where a War Room could stand.', 4)}]});
  // every room needs one spot to stand at and look (the interiors engine places its workers around a room's first station)
  const LOOK = {wcor:'The West Corridor. Cold stone, warm lamps. The guard quarters and the war council are along here.', ecor:'The East Corridor. Something smells like a feast that is not ready yet.', landing:'The Upper Landing, at the top of the double staircase. You can hear the whole castle from here.', cstair:'The top of the cellars. It is colder down here, and very quiet.'};
  FL.forEach((f, i) => { if (!f.stations.length) f.stations.push({x:f.w/2, y:Math.round(f.h*.55), n:'Look around', fn:() => api.say(LOOK[keys[i]] || R[keys[i]].n + '.', 3.2)}); });
  // ---------- doors: every room lists its children on its back wall; every room except the entrance has a way back at the bottom ----------
  FL.forEach((f, i) => { const k = keys[i], kids = D.ROOMS.filter(q => q[4] == k).map(q => R[q[0]]), pp = f.paint; const kindOf = c => c.fl == R[k].fl ? 'door' : (['B2', 'B1', 'G', 'F1', 'F2', 'T'].indexOf(c.fl) > ['B2', 'B1', 'G', 'F1', 'F2', 'T'].indexOf(R[k].fl) ? 'up' : 'down');
    const lab = c => c.n + (kindOf(c) == 'up' ? ' ▲' : kindOf(c) == 'down' ? ' ▼' : '');
    f.paint = g => { if (pp) pp(g); if (k == 'ent') grandStairs(g, 528); for (const c of kids) doorArt(g, c.dx, lab(c), open(c.k), lockTxt(c.k), kindOf(c)); if (R[k].par) exitMat(g, f, 'Back to the ' + R[R[k].par].n); };
    for (const c of kids) f.ex.push({x:c.dx, y:40, n:open(c.k) ? lab(c) : '🔒 ' + c.n, f:() => open(c.k) ? go(c.k) : api.say('🔒 ' + why(c.k), 3)});
    if (R[k].par) f.ex.push({x:f.w/2, y:f.h - 36, n:'Back to the ' + R[R[k].par].n, f:() => go(R[k].par, R[k].dx, 74)}); });
  // snow-interiors' decorate() REPLACES room 0's list of things (f.ex = []) with its own extras; keep the Entrance Hall's doors by merging both lists
  { const f0 = FL[0], mine = f0.ex; let base = []; Object.defineProperty(f0, 'ex', {get:() => base.concat(mine), set:v => { base = Array.isArray(v) ? v : []; }, enumerable:true, configurable:true}); }
  if (A.snowDecor) FL.forEach((f, i) => { if (i > 0 && keys[i] != 'throne') { try { A.snowDecor.live(f, f.kind, lv, f.live, api.low); } catch (e) {} } });
  // ---------- the castle map (M inside the castle, or the map table in the Entrance Hall) ----------
  const here = () => { const fl = W.ins && W.ins.id == 'keep' ? W.ins.fl | 0 : 0; return keys[fl] || 'ent'; };
  const map = () => api.openPanel(() => { const at = here(), rows = []; let nOpen = 0; D.FLOORS.forEach(([fk, fn]) => { const rs = D.ROOMS.filter(q => q[2] == fk); rows.push({e:'▤', n:fn.toUpperCase(), d:rs.filter(q => open(q[0])).length + ' of ' + rs.length + ' rooms open', btn:' ', ok:false});
      rs.forEach(q => { const k = q[0], o = open(k); if (o) nOpen++; rows.push({e:k == at ? '◉' : o ? (S.seen[k] ? '●' : '○') : '·', n:(k == at ? 'YOU ARE HERE · ' : '') + q[1], d:k == at ? 'This is the room you are standing in' : o ? (S.seen[k] ? 'Visited' : 'Open · not visited yet') : lockTxt(k), btn:o && k != at ? 'Go' : o ? '✓' : R[k].built ? 'Lv ' + R[k].lv : '…', ok:o && k != at, fn:() => { api.closePanel && api.closePanel(); go(k); }}); }); });
    return {title:'Castle map', sub:'Castle level ' + lv + ' / 12 · ' + nOpen + ' of ' + D.ROOMS.length + ' rooms open. Press Go to walk straight to a room’s door. New rooms open as the castle levels up.', rows}; });
  // ---------- where you are after loading ----------
  const resuming = !!(W.ins && W.ins.id == 'keep'); if (!resuming) { S.at = 'ent'; S.seen.ent = 1; } else { const want = S.at && idx[S.at] != null ? S.at : 'throne'; if (idx[want] != (W.ins.fl | 0)) setTimeout(() => { if (last && last.go === go && W.ins && W.ins.id == 'keep') go(want); }, 0); else { S.at = want; S.seen[want] = 1; } }
  last = {lv, api, keys, idx, go, map, open, R, here};
  return {name:'Wilderland Castle', tier:P.tier, floors:FL}; };
A.snowCastleInside = {build, fed:W => !!(W && W.cin && W.cin.fed && W.cin.fed.until > Date.now()),
  mapKey:W => { if (!last || !(W && W.ins && W.ins.id == 'keep')) return false; last.map(); return true; },   /* M inside the castle opens the castle map */
  adm:{state:() => last ? {lv:last.lv, at:last.here(), rooms:last.keys.slice(), total:A.snowCastleData.ROOMS.length, open:A.snowCastleData.ROOMS.filter(q => last.open(q[0])).map(q => q[0]), unlockAll} : null, room:k => last ? last.go(k) : false, map:() => last ? (last.map(), true) : false, unlock:v => (unlockAll = !!v), fedReset:() => { if (last) { delete last.api.W.cin.fed; } return true; },
    doors:() => { const L = []; if (last) last.keys.forEach((k, i) => A.snowCastleData.ROOMS.filter(q => q[4] == k).forEach(q => L.push({room:k, to:q[0], x:q[5], open:last.open(q[0])}))); return L; }}};
})();
