// Wilderland Arcade · Snow Kingdom · THE FROSTPINE PALACE (snow-palace.js) · build 19e
// Jonah (Dec 1): "add new buildings and interconnected palace as you get better stuff in the camp cocoa … I want it huge".
// The keep's Throne Hall grows into a palace of rooms joined by inner doors, one wing every couple of castle levels:
//   1 Throne Hall · 3 the Grand Corridor (doors to every wing, and straight into the Royal Hall, War Room and Vault buildings)
//   5 Royal Library · 7 Banquet Hall · 9 Royal Chambers + Bau Bau's study · 11 the Observatory · 12 the Crown Gallery
// It only READS the save (castle level, rooms, progress). Old saves see the wings their castle level has already earned.
// snow-interiors.js: plan('keep') → A.snowPalace.build(lv, P, api). Each wing is a "floor" of the keep; doors are interactions
// (things) that call api.jump(floor, x, y) or api.enter(building). Every door spot and arrival spot is kept clear of solid props.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F', WALL = 72;
const ol = (g, w) => { g.strokeStyle = INK; g.lineWidth = w || 2; g.lineJoin = 'round'; g.lineCap = 'round'; };
const rbox = (g, x, y, w, h, c, r) => { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r == null ? 3 : r); else g.rect(x, y, w, h); g.fill(); ol(g, 2); g.stroke(); };
// a door in the back wall: open archway (you can go through) or a closed door with a lock and the level it opens at
const door = (g, x, label, open, lock, col) => { const w = 44, top = -WALL + 10; rbox(g, x - w/2 - 5, top - 5, w + 10, WALL - 5, col || '#8a6a4a', 6);
  if (open) { g.fillStyle = '#2a2230'; g.beginPath(); g.moveTo(x - w/2, 0); g.lineTo(x - w/2, top + 18); g.quadraticCurveTo(x, top - 6, x + w/2, top + 18); g.lineTo(x + w/2, 0); g.closePath(); g.fill(); ol(g, 2); g.stroke(); g.fillStyle = 'rgba(255,220,150,.25)'; g.fillRect(x - w/2 + 4, top + 22, w - 8, WALL - 34); }
  else { rbox(g, x - w/2, top + 6, w, WALL - 16, '#7a5230', 4); ol(g, 1.2); g.beginPath(); g.moveTo(x, top + 8); g.lineTo(x, -2); g.stroke(); rbox(g, x - 6, -WALL/2 - 2, 12, 12, '#c8a04a', 3); }
  g.font = '800 9px ' + (A.font || 'sans-serif'); g.textAlign = 'center'; const tw = Math.min(110, g.measureText(label).width + 10); rbox(g, x - tw/2, top - 20, tw, 13, open ? '#f4efe6' : '#d8d2c8', 3); g.fillStyle = INK; g.fillText(label, x, top - 10.5, tw - 6);
  if (lock) { g.fillStyle = '#7a5230'; g.font = '800 8px ' + (A.font || 'sans-serif'); g.fillText(lock, x, -6, w); } };
// a way out at the bottom of a wing (a doormat with an arrow)
const exitMat = (g, f, label) => { rbox(g, f.w/2 - 34, f.h - 16, 68, 14, '#c9a56a', 3); g.fillStyle = INK; g.font = '800 8px ' + (A.font || 'sans-serif'); g.textAlign = 'center'; g.fillText('▼ ' + label, f.w/2, f.h - 6, 64); };
const stars = (g, f) => { g.fillStyle = '#1a2240'; g.fillRect(0, -WALL, f.w, WALL); for (let i = 0; i < 60; i++) { const a = Math.sin(i*91.7)*43758.5, r = a - Math.floor(a), b = Math.sin(i*12.3)*1234.5, r2 = b - Math.floor(b); g.fillStyle = 'rgba(255,255,255,' + (.4 + r*.6) + ')'; g.fillRect(r*f.w, -WALL + 4 + r2*(WALL - 10), 1.6 + r, 1.6 + r); }
  g.strokeStyle = '#9fe8ff'; g.lineWidth = 1; g.globalAlpha = .5; g.beginPath(); [[.2, .3], [.26, .5], [.33, .38], [.4, .6]].forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](u*f.w, -WALL + v*WALL)); g.stroke(); g.globalAlpha = 1;
  const x = f.w/2; ol(g, 3); g.beginPath(); g.moveTo(x - 30, -8); g.lineTo(x + 26, -WALL + 16); g.stroke(); rbox(g, x + 16, -WALL + 8, 26, 16, '#c8a04a', 5); rbox(g, x - 12, -14, 24, 12, '#5a5d6a', 3); };
// ---------- the plan ----------
const UNLOCK = {corridor:3, library:5, banquet:7, chambers:9, study:9, observatory:11, gallery:12};
const build = (lv, P, api) => { const on = k => lv >= UNLOCK[k], I = api.info(), W = api.W, B = (c) => ['banner', c], BC = ['#2f5fd0', '#F9BF01', '#c8102e', '#9fe8ff', '#b9a8ff', '#5a8a5a'];
  const FL = []; const add = f => { FL.push(f); return FL.length - 1; };
  // ----- 0 THRONE HALL -----
  const w0 = lv >= 5 ? 768 : lv >= 3 ? 672 : 576, h0 = 336, off = w0 >= 672 ? 200 : 170, t0 = {w:w0, h:h0, wall:'#9fb4d0', floor:'#b8c4d6', parts:[], kind:'keep', ex:[], live:[],
    props:[['plant', 40, 22], ['bookshelf', w0/2 - off, 22], ['throne', w0/2, 24], ['bookshelf', w0/2 + off, 22], ['plant', w0 - 40, 22], ['brazier', w0/2 - 130, 70], ['brazier', w0/2 + 130, 70], ['plant', 40, Math.round(h0*.58)], ['plant', w0 - 40, Math.round(h0*.58)], ['rug', w0/2, h0 - 110]],
    stations:[{x:w0/2, y:58, n:'Throne'}], actors:[{k:'bau', x:w0/2, y:-2}, {k:'mau', x:w0/2 + 96, y:64}]};
  if (lv >= 5) t0.props.push(['table', Math.round(w0*.2), Math.round(h0*.72)], ['table', Math.round(w0*.8), Math.round(h0*.72)]);
  if (lv >= 9) t0.props.push(['pedestal', Math.round(w0*.3), 150, '#F9BF01'], ['pedestal', Math.round(w0*.7), 150, '#c8ccd4']);
  const dCor = Math.round(((w0/2 + off + 35) + (w0 - 53))/2), dGal = Math.round((53 + (w0/2 - off - 35))/2);
  for (let i = 0; i < Math.min(12, lv); i++) { const x = 26 + i*(w0 - 52)/11; if (Math.abs(x - w0/2) > 46 && Math.abs(x - dCor) > 34 && Math.abs(x - dGal) > 34) t0.props.push(['banner', Math.round(x), 0, BC[i % BC.length]]); }
  const i0 = add(t0);
  // ----- 1 GRAND CORRIDOR -----
  let iC = -1; const DX = [60, 168, 276, 384, 492, 600, 708];
  if (on('corridor')) { const w = 768, h = 220; iC = add({w, h, wall:'#c8d2e6', floor:'#a89a8a', parts:[], kind:'hall', ex:[], live:[], name:'Grand Corridor',
      props:[...DX.slice(0, -1).map((x, i) => ['banner', x + 54, 0, BC[i % BC.length]]), ['plant', 30, h - 16], ['plant', w - 30, h - 16], ['pedestal', Math.round(w*.3), h - 26, '#c8ccd4'], ['pedestal', Math.round(w*.7), h - 26, '#F9BF01']],
      stations:[{x:w/2, y:124, n:'Palace map', fn:() => palaceMap(api, lv)}], actors:[]}); }
  // ----- wings -----
  const wing = (k, o) => on(k) ? add({parts:[], ex:[], live:[], actors:[], ...o}) : -1;
  const iL = wing('library', {name:'Royal Library', w:672, h:300, wall:'#6a7a9a', floor:'#8f7358', kind:'library',
    props:[['bookshelf', 70, 22], ['bookshelf', 170, 22], ['bookshelf', 270, 22], ['bookshelf', 402, 22], ['bookshelf', 502, 22], ['bookshelf', 602, 22], ['desk', 336, 66], ['table', 168, 180], ['table', 504, 180], ['crystal', 70, 140], ['crystal', 602, 140], ['plant', 34, 276], ['plant', 638, 276], ['rug', 336, 190]],
    stations:[{x:336, y:100, n:'Reading desk', fn:() => libraryPanel(api)}]});
  const iB = wing('banquet', {name:'Banquet Hall', w:768, h:320, wall:'#b08a6a', floor:'#a08462', kind:'kitchen',
    props:[['barrel', 60, 22], ['shelf', 184, 22], ['fireplace', 384, 24], ['shelf', 584, 22], ['barrel', 708, 22], ['longtable', 384, 150], ['longtable', 384, 236], ['plant', 34, 296], ['plant', 734, 296], ['chest', 60, 160], ['chest', 708, 160]],
    stations:[{x:384, y:64, n:'The feast', fn:() => feast(api)}], actors:[{k:'mau', x:520, y:186}]});
  const iCh = wing('chambers', {name:'Royal Chambers', w:672, h:300, wall:'#8a5a7a', floor:'#a08462', kind:'lodge',
    props:[['bed', 202, 40], ['chest', 120, 30], ['fireplace', 470, 24], ['shelf', 60, 140], ['desk', 560, 200], ['plant', 34, 276], ['rug', 336, 180]],
    stations:[{x:202, y:84, n:'The royal bed', fn:() => { api.heal(); api.say('🛏 You sink into the royal feather bed for a minute. Hearts full!', 2.6); }}]});
  const iS = wing('study', {name:'Bau Bau’s Study', w:480, h:260, wall:'#7a5a3a', floor:'#8f7358', kind:'maproom',
    props:[['bookshelf', 70, 22], ['desk', 240, 60], ['bookshelf', 410, 22], ['maptable', 150, 170], ['chest', 410, 160], ['plant', 34, 236], ['plant', 446, 236]],
    stations:[{x:240, y:96, n:'Bau Bau’s diary', fn:() => diary(api)}], actors:[{k:'bau', x:240, y:20}]});
  const iO = wing('observatory', {name:'The Observatory', w:480, h:260, wall:'#1a2240', floor:'#3a3f5a', kind:'shrine',
    props:[['crystal', 60, 30], ['crystal', 420, 30], ['maptable', 240, 150]],
    stations:[{x:240, y:104, n:'The star table', fn:() => starTable(api)}]});
  const iG = wing('gallery', {name:'The Crown Gallery', w:672, h:280, wall:'#b9c4d6', floor:'#9a8a7a', kind:'trophy',
    props:[['pedestal', 80, 30, '#c8102e'], ['pedestal', 208, 30, '#64CDF5'], ['pedestal', 464, 30, '#b9a8ff'], ['pedestal', 592, 30, '#5a8a5a'], ['pedestal', 60, 150, '#c8ccd4'], ['pedestal', 612, 150, '#c08f55'], ['pedestal', 336, 120, '#F9BF01'], ['rug', 336, 200]],
    stations:[{x:336, y:154, n:'The Crown', fn:() => crown(api)}]});
  // ----- doors -----
  const F = i => FL[i], back = (i, label, to, x, y) => { if (i < 0) return; const f = F(i); f.ex.push({x:f.w/2, y:f.h - 36, n:'Back to the ' + label, f:() => api.jump(to, x, y)}); const pp = f.paint; f.paint = g => { if (pp) pp(g); exitMat(g, f, label); }; };
  const wallDoors = (i, list) => { if (i < 0) return; const f = F(i); const pp = f.paint; f.paint = g => { if (pp) pp(g); for (const d of list) door(g, d.x, d.label, d.open(), d.open() ? '' : d.lock, d.col); };
    for (const d of list) f.ex.push({x:d.x, y:40, n:d.open() ? d.label : '🔒 ' + d.label, f:() => d.open() ? d.go() : api.say('🔒 ' + d.why, 3)}); };
  // the Throne Hall: the corridor (3+) and the Crown Gallery (12)
  wallDoors(i0, [{x:dCor, label:'Grand Corridor', lock:'Lv 3', open:() => iC >= 0, go:() => api.jump(iC, DX[0], 74), why:'The Grand Corridor opens at castle level 3.'},
    ...(w0 >= 768 ? [{x:dGal, label:'Crown Gallery', lock:'Lv 12', col:'#c8a04a', open:() => iG >= 0, go:() => api.jump(iG, 336, 246), why:'The Crown Gallery opens at castle level 12.'}] : [])]);
  // the Grand Corridor: every wing, plus straight into three of your buildings
  const bld = (id, label, x) => ({x, label, lock:'build it', open:() => api.has(id), go:() => api.enter(id), why:'Build the ' + api.name(id) + ' at Camp Cocoa (and level it until it is a real building) to open this door.'});
  wallDoors(iC, [{x:DX[0], label:'Throne Hall', open:() => true, go:() => api.jump(i0, dCor, 74)}, bld('hall', 'Royal Hall', DX[1]),
    {x:DX[2], label:'Royal Library', lock:'Lv 5', open:() => iL >= 0, go:() => api.jump(iL, 336, 260), why:'The Royal Library opens at castle level 5.'},
    {x:DX[3], label:'Banquet Hall', lock:'Lv 7', open:() => iB >= 0, go:() => api.jump(iB, 384, 280), why:'The Banquet Hall opens at castle level 7.'},
    bld('warroom', 'War Room', DX[4]), bld('vault', 'Vault', DX[5]),
    {x:DX[6], label:'Royal Chambers', lock:'Lv 9', col:'#8a5a7a', open:() => iCh >= 0, go:() => api.jump(iCh, 336, 260), why:'The royal chambers upstairs open at castle level 9.'}]);
  back(iL, 'corridor', iC, DX[2], 74); back(iB, 'corridor', iC, DX[3], 74); back(iCh, 'corridor', iC, DX[6], 74); back(iG, 'Throne Hall', i0, dGal, 74);
  // the chambers: Bau Bau's study and the Observatory stairs
  wallDoors(iCh, [{x:324, label:'Bau Bau’s Study', open:() => iS >= 0, go:() => api.jump(iS, 240, 220), why:''},
    {x:612, label:'Observatory ▲', lock:'Lv 11', col:'#3a4a7a', open:() => iO >= 0, go:() => api.jump(iO, 240, 222), why:'The Observatory tower opens at castle level 11.'}]);
  back(iS, 'chambers', iCh, 324, 74); back(iO, 'chambers', iCh, 612, 74);
  if (iO >= 0) { const f = F(iO), pp = f.paint; f.paint = g => { stars(g, f); if (pp) pp(g); }; f.live.push((g, t) => { for (let i = 0; i < 6; i++) { const k = .5 + .5*Math.sin(t*2 + i*1.7); g.fillStyle = 'rgba(255,255,255,' + (.3 + .6*k) + ')'; g.fillRect(40 + i*75 + (i % 2)*20, -WALL + 10 + (i % 3)*14, 2.4, 2.4); } }); }
  // decoration + window light for every wing (snow-decor.js), with each wing's own look
  if (A.snowDecor) FL.forEach((f, i) => { if (i > 0) A.snowDecor.live(f, f.kind, lv, f.live, api.low); });
  return {name:lv >= 3 ? 'Frostpine Palace' : 'Throne Hall', tier:P.tier, floors:FL}; };
// ---------- panels and little scenes ----------
const palaceMap = (api, lv) => api.openPanel(() => ({title:'🏰 The Frostpine Palace', sub:'A new wing opens as your castle grows (castle level ' + lv + ' / 12). The Grand Corridor also has doors straight into your Royal Hall, War Room and Vault.',
  rows:[['👑', 'Throne Hall', 1], ['🚪', 'Grand Corridor', 3], ['📚', 'Royal Library', 5], ['🍗', 'Banquet Hall', 7], ['🛏', 'Royal Chambers + Bau Bau’s Study', 9], ['🔭', 'The Observatory', 11], ['💎', 'The Crown Gallery', 12]].map(([e, n, at]) => ({e, n, d:lv >= at ? 'Open' : 'Opens at castle level ' + at, btn:lv >= at ? '✓' : 'Lv ' + at, ok:false}))}));
const libraryPanel = api => { const W = api.W, I = api.info(), cl = (W.um && Array.isArray(W.um.clues) ? W.um.clues.length : W.um && W.um.clues ? Object.keys(W.um.clues).length : 0);
  api.openPanel(() => ({title:'📚 The Royal Library', sub:'Everything you have found, filed on the royal shelves.', rows:[
    {e:'📜', n:'Lore notes found', d:String((W.sqx && W.sqx.lore) || 0)}, {e:'🔎', n:'Clues on the Unmapped clue board', d:String(cl)}, {e:'✨', n:'Hidden finds in buildings', d:String(Object.keys(W.inf || {}).length)},
    {e:'🗺', n:'Frontier region maps owned', d:String(Object.keys((W.fr && W.fr.maps) || {}).length)}, {e:'🏷', n:'Titles earned', d:String(I.titles || 0)}, {e:'🧭', n:'The Heartland explored', d:(I.explored || 0) + '%'}]})); };
const feast = api => { api.heal(); api.talk([['Royal Guard Mau Mau', 'mau', ['SHIELD BELLY! I mean… welcome to the feast. I was guarding the pies. From the inside.', 'This is the royal banquet. I have tasted everything. For safety.', 'Sit, sit! The cocoa is hot and the pies are only slightly nibbled.'][Math.floor(Math.random()*3)], 'happy'], ['', 'none', '*You eat until your mittens feel tight. Hearts full!*', '']]); };
const diary = api => api.talk([['Lord Emperor Bau Bau', 'bau', ['My diary is private. …Fine, one page: “Today the hero saved the kingdom again. Mau Mau ate the celebration cake before the celebration.”', 'A kingdom is mostly paperwork and snacks. I am in charge of the paperwork. Mau Mau is in charge of the snacks.', '“Dear diary. The castle grows. The hero grows. My throne is still the comfiest seat in the kingdom.”'][Math.floor(Math.random()*3)], 'peaceful']]);
const starTable = api => api.say(['🔭 The star charts show the whole Heartland, and blank paper past the edges.', '🔭 A comet crosses the old constellations. The astronomers wrote “probably fine” in very small letters.', '🔭 You count the stars over Camp Cocoa. You lose count. Twice.'][Math.floor(Math.random()*3)], 3.4);
const crown = api => { const I = api.info(), n = A.snowDecor ? A.snowDecor.trophies(I) : 0; api.say('👑 The Crown of the Frostpine Palace. ' + n + ' trophies hang in this kingdom’s halls.', 3.4); };
A.snowPalace = {build, UNLOCK};
})();
