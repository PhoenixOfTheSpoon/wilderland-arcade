// Wilderland Arcade · SUGAR SIEGE Creative mode (sugar-creative.js, build 24w).
// Jonah: "make a creative mode where you customize the maps but you don't get infinite money".
// Paint your own field (grass, rock, lollipop trees, cliffs, river, bridges, up to 5 Broccoli Fields), pick the size and which level's enemies come, then play it
// with the NORMAL starting coins. Creative maps give no score and no level progress. 6 map slots per arcade profile, saved on this device only
// (localStorage 'wl-sugar-maps:<profile>'); nothing is ever sent anywhere and nothing is typed (maps are called "My map 1" to "My map 6").
// The game itself makes every Broccoli Field reach the keep (it opens a trail if you walled one in), so a map can never be unwinnable by mistake.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {};
const CR = SS.creative = {};
const SLOTS = 6, SIZES = [['Small', 36, 22], ['Medium', 50, 28], ['Large', 62, 34]], MAXSP = 5;
const G = 0, ROCK = 1, RIV = 2, BRG = 3, TREE = 4, CLIFF = 5;
const TOOLS = [['Grass', G, '#ffe3ee'], ['Rock', ROCK, '#c8a0e0'], ['Lollipop tree', TREE, '#ff5f9e'], ['Cliff', CLIFF, '#b07a9a'], ['River', RIV, '#6b3a1f'], ['Bridge', BRG, '#c8945a'], ['Broccoli Field', 'sp', '#2f8f3f'], ['Remove field', 'unsp', '#9fc09f'],
  // 31v (terrain stage 5): the new ground. Saved as one character per tile like the rest: 8, 9, then the letters a (10) to g (16); old maps are only digits, so they load unchanged.
  ['Grove floor', 8, '#f9d3e2', 1], ['Caramel bog', 9, '#c98a44', 1], ['Frosting snow', 10, '#f6f9ff', 1], ['Gumdrop hill', 11, '#b8ec9e', 1], ['Chocolate river', 12, '#5a2e14', 1], ['Sprinkle sand', 13, '#ffe8b0', 1], ['Licorice brambles', 14, '#cfe8b6', 1], ['Candy crystal', 15, '#f1c6ef', 1], ['Lollipop stump', 16, '#e2b47a', 1]];
const LIGHT = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) + ((n >> 8) & 255) + (n & 255)) > 520; };
const tv = ch => parseInt(ch, 36) || 0;
let host = null, root = null, cv = null, g = null, maps = null, cur = 0, tool = 1, lvl = 1, cell = 16, down = false, msg = '';
const key = () => 'wl-sugar-maps:' + (host && host.profKey ? host.profKey() : 'local');
const blank = (i, w, h) => ({name:'My map ' + (i + 1), w, h, t:'0'.repeat(w*h), sp:[{x:w - 1, y:Math.floor(h/2)}], n:1});
// a failed read is never treated as "no maps": the old text stays where it is and the editor works on a copy (see HANDOFF 17c)
const load = () => { let raw = null, bad = false; try { raw = localStorage.getItem(key()); } catch (e) { bad = true; } let d = null; if (raw) { try { d = JSON.parse(raw); } catch (e) { bad = true; } }
  maps = []; for (let i = 0; i < SLOTS; i++) { const m = d && d[i]; maps.push(m && m.w && m.h && typeof m.t == 'string' && m.t.length == m.w*m.h ? m : null); } CR._bad = bad; };
const save = () => { if (CR._bad) return; try { localStorage.setItem(key(), JSON.stringify(maps)); } catch (e) {} };
const M = () => maps[cur];
const ky = m => Math.floor(m.h/2), inKeep = (m, x, y) => x <= 7 && Math.abs(y - ky(m)) <= 4;
const setT = (m, x, y, v) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h || inKeep(m, x, y)) return; const i = y*m.w + x, ch = (+v).toString(36); if (m.t[i] == ch) return; m.t = m.t.slice(0, i) + ch + m.t.slice(i + 1); };
const resizeMap = (m, w, h) => { let t = ''; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) t += (x < m.w && y < m.h) ? m.t[y*m.w + x] : '0'; m.sp = m.sp.filter(s => s.x < w && s.y < h); if (!m.sp.length) m.sp = [{x:w - 1, y:Math.floor(h/2)}]; m.w = w; m.h = h; m.t = t; };
const el = (tag, st, ...kids) => { const n = document.createElement(tag); if (st) Object.assign(n.style, st); kids.forEach(k => n.append(k)); return n; };
const btn = (label, fn, st) => { const b = el('button', Object.assign({fontFamily:'inherit', fontWeight:'800', fontSize:'12px', border:'none', borderRadius:'999px', padding:'7px 11px', cursor:'pointer', background:'#7a2a5a', color:'#fff'}, st || {}), label); b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
const paint = e => { const m = M(); if (!m) return; const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left)/cell), y = Math.floor((e.clientY - r.top)/cell); if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; const T = TOOLS[tool][1];
  if (T == 'sp') { if (inKeep(m, x, y) || m.sp.some(s => s.x == x && s.y == y)) return; if (m.sp.length >= MAXSP) { msg = 'A map can have ' + MAXSP + ' Broccoli Fields at most'; ui(); return; } m.sp.push({x, y}); setT(m, x, y, G); }
  else if (T == 'unsp') { if (m.sp.length <= 1) { msg = 'A map needs at least one Broccoli Field'; ui(); return; } const keep = m.sp.filter(s => Math.abs(s.x - x) > 1 || Math.abs(s.y - y) > 1); if (keep.length && keep.length < m.sp.length) m.sp = keep; }
  else { if (m.sp.some(s => s.x == x && s.y == y)) return; setT(m, x, y, T); } draw(); };
// small marks so the new kinds read at a glance in the editor (the game paints them fully)
const newMark = (v, x, y) => { const cx = (x + .5)*cell, cy = (y + .5)*cell, s = cell;
  if (v == 9) { g.fillStyle = 'rgba(120,60,20,.4)'; g.beginPath(); g.ellipse(cx, cy, s*.3, s*.18, 0, 0, 6.2832); g.fill(); }
  else if (v == 10) { g.fillStyle = '#ffffff'; g.fillRect(cx - s*.25, cy - s*.05, s*.5, s*.1); g.fillRect(cx - s*.05, cy - s*.25, s*.1, s*.5); }
  else if (v == 11) { g.fillStyle = '#88cc72'; g.beginPath(); g.arc(cx, cy + s*.15, s*.32, Math.PI, 0); g.fill(); }
  else if (v == 12) { g.strokeStyle = 'rgba(200,140,90,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x*s + s*.2, cy); g.quadraticCurveTo(cx, cy - s*.2, x*s + s*.8, cy); g.stroke(); }
  else if (v == 13) { for (let k = 0; k < 3; k++) { g.fillStyle = ['#ff5f9e', '#7ad8ff', '#9fe07a'][k]; g.fillRect(x*s + s*(.2 + k*.25), y*s + s*(.3 + (k % 2)*.3), s*.15, s*.08); } }
  else if (v == 14) { g.strokeStyle = '#1e1418'; g.lineWidth = Math.max(1, s*.1); g.beginPath(); g.moveTo(x*s + s*.2, y*s + s*.7); g.quadraticCurveTo(cx, y*s + s*.1, x*s + s*.8, y*s + s*.6); g.stroke(); }
  else if (v == 15) { g.fillStyle = '#ff8ad8'; g.beginPath(); g.moveTo(cx - s*.2, y*s + s*.85); g.lineTo(cx - s*.2, y*s + s*.3); g.lineTo(cx, y*s + s*.12); g.lineTo(cx + s*.2, y*s + s*.3); g.lineTo(cx + s*.2, y*s + s*.85); g.fill(); }
  else if (v == 16) { g.fillStyle = '#c28a52'; g.beginPath(); g.ellipse(cx, cy + s*.1, s*.28, s*.18, 0, 0, 6.2832); g.fill(); }
  else if (v == 8) { g.fillStyle = '#ffffff'; g.fillRect(cx - s*.15, cy - s*.05, s*.3, s*.1); } };
const draw = () => { const m = M(); if (!m || !cv) return; const aw = Math.max(200, window.innerWidth - 24), ah = Math.max(160, window.innerHeight - 230); cell = Math.max(6, Math.floor(Math.min(aw/m.w, ah/m.h))); cv.width = m.w*cell; cv.height = m.h*cell; cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
  const col = {0:'#ffe3ee', 1:'#c8a0e0', 2:'#6b3a1f', 3:'#c8945a', 4:'#ff5f9e', 5:'#b07a9a'};
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const v = tv(m.t[y*m.w + x]); g.fillStyle = v == G ? ((x + y) % 2 ? '#ffe3ee' : '#ffdbe9') : (v == TREE ? '#ffe3ee' : col[v] || (TOOLS.find(t => t[1] === v) || [0, 0, '#ffe3ee'])[2]); g.fillRect(x*cell, y*cell, cell, cell);
    if (v >= 8) newMark(v, x, y);
    if (v == TREE) { g.fillStyle = '#ff5f9e'; g.beginPath(); g.arc((x + .5)*cell, (y + .45)*cell, cell*.36, 0, 6.2832); g.fill(); g.fillStyle = '#fff'; g.fillRect((x + .44)*cell, (y + .7)*cell, cell*.12, cell*.3); }
    if (v == BRG) { g.strokeStyle = '#8a5a2a'; g.lineWidth = 1; g.strokeRect(x*cell + 1, y*cell + 2, cell - 2, cell - 4); }
    if (v == ROCK) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x*cell + cell*.2, y*cell + cell*.2, cell*.3, cell*.25); } }
  const k = ky(m); g.fillStyle = 'rgba(228,88,143,.22)'; g.fillRect(0, (k - 4)*cell, 8*cell, 9*cell); g.fillStyle = '#e4588f'; g.fillRect(2*cell, (k - 1)*cell, 3*cell, 3*cell); g.fillStyle = '#fff'; g.font = '800 ' + Math.max(8, cell*.7) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('KEEP', 3.5*cell, (k + .75)*cell);
  for (const s of m.sp) { g.fillStyle = 'rgba(60,140,60,.4)'; g.beginPath(); g.arc((s.x + .5)*cell, (s.y + .5)*cell, cell*.9, 0, 6.2832); g.fill(); g.fillStyle = '#2f8f3f'; g.beginPath(); g.arc((s.x + .5)*cell, (s.y + .5)*cell, cell*.42, 0, 6.2832); g.fill(); } };
const ui = () => { if (!root) return; root.innerHTML = ''; const m = M(), maxL = host.maxLevel ? Math.max(1, host.maxLevel()) : 24;
  const top = el('div', {display:'flex', gap:'6px', flexWrap:'wrap', alignItems:'center', padding:'8px 10px'}); root.append(top);
  top.append(el('div', {fontWeight:'900', fontSize:'18px', marginRight:'6px'}, 'Creative mode'));
  for (let i = 0; i < SLOTS; i++) top.append(btn((maps[i] ? '' : '+ ') + 'My map ' + (i + 1), () => { cur = i; if (!maps[i]) { maps[i] = blank(i, 50, 28); save(); } lvl = Math.min(maxL, maps[i].n || 1); msg = ''; ui(); }, {background:i == cur ? '#e4588f' : maps[i] ? '#7a2a5a' : '#b08a9e'}));
  top.append(btn('✕ Back to the Sugar Map', () => CR.close(), {background:'rgba(40,10,30,.8)', marginLeft:'auto'}));
  if (CR._bad) root.append(el('div', {padding:'0 10px', fontSize:'12px', fontWeight:'800', color:'#ffe066'}, 'Your saved maps could not be read just now, so changes here are not saved. Close Creative mode and open it again.'));
  if (!m) { root.append(el('div', {padding:'30px 12px', fontWeight:'800', fontSize:'15px'}, 'Pick a map slot above to start a new map.')); return; }
  const bar = el('div', {display:'flex', gap:'5px', flexWrap:'wrap', alignItems:'center', padding:'0 10px 6px'}); root.append(bar);
  TOOLS.forEach((t, i) => { if (t[3]) return; bar.append(btn(t[0], () => { tool = i; msg = ''; ui(); }, {background:t[2], color:i == 0 || i == 5 || i == 7 ? '#3a1030' : '#fff', boxShadow:i == tool ? '0 0 0 3px #ffe066' : 'none'})); });
  const barN = el('div', {display:'flex', gap:'5px', flexWrap:'wrap', alignItems:'center', padding:'0 10px 6px', fontSize:'12px', fontWeight:'800'}); root.append(barN); barN.append('New ground:');   /* 31v */
  TOOLS.forEach((t, i) => { if (!t[3]) return; const b = btn(t[0], () => { tool = i; msg = SS.terr ? SS.terr.tip(t[1]) : ''; ui(); }, {background:t[2], color:LIGHT(t[2]) ? '#3a1030' : '#fff', boxShadow:i == tool ? '0 0 0 3px #ffe066' : 'none'}); b.title = SS.terr ? SS.terr.tip(t[1]) : t[0]; b.dataset.brush = t[1]; barN.append(b); });
  const bar2 = el('div', {display:'flex', gap:'5px', flexWrap:'wrap', alignItems:'center', padding:'0 10px 6px', fontSize:'12px', fontWeight:'800'}); root.append(bar2);
  bar2.append('Size:'); SIZES.forEach(([nm, w, h]) => bar2.append(btn(nm + ' ' + w + '×' + h, () => { resizeMap(m, w, h); save(); ui(); }, {background:m.w == w && m.h == h ? '#e4588f' : '#7a2a5a'})));
  bar2.append(el('span', {marginLeft:'8px'}, 'Enemies from level:'), btn('−', () => { lvl = Math.max(1, lvl - 1); m.n = lvl; save(); ui(); }), el('span', {minWidth:'150px', textAlign:'center'}, lvl + (host.levelName ? ' · ' + host.levelName(lvl) : '')), btn('+', () => { lvl = Math.min(maxL, lvl + 1); m.n = lvl; save(); ui(); }));
  if (lvl >= maxL && maxL < 24) bar2.append(el('span', {color:'#ffd0e2'}, '(beat more levels to use their enemies)'));
  bar2.append(btn('Clear the map', () => { if (CR._arm != cur) { CR._arm = cur; msg = 'Press Clear the map again to wipe ' + m.name + '. This cannot be undone.'; ui(); return; } CR._arm = null; const b = blank(cur, m.w, m.h); b.n = m.n; maps[cur] = b; save(); msg = ''; ui(); }, {background:'#8a1a4a', marginLeft:'8px'}));
  const wrap = el('div', {padding:'0 10px', overflow:'auto', flex:'1 1 auto', touchAction:'none'}); root.append(wrap); cv = el('canvas', {display:'block', borderRadius:'8px', boxShadow:'0 0 0 3px #ff5f9e', touchAction:'none', cursor:'crosshair'}); g = cv.getContext('2d'); wrap.append(cv);
  cv.onpointerdown = e => { e.preventDefault(); down = true; CR._arm = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} paint(e); }; cv.onpointermove = e => { if (down) paint(e); }; cv.onpointerup = cv.onpointercancel = () => { if (down) { down = false; save(); } };
  const bot = el('div', {display:'flex', gap:'6px', flexWrap:'wrap', alignItems:'center', padding:'8px 10px', fontSize:'12px', fontWeight:'800'}); root.append(bot);
  bot.append('Play ' + m.name + ':'); [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']].forEach(([k, nm]) => bot.append(btn('▶ ' + nm, () => { save(); const copy = JSON.parse(JSON.stringify(m)); CR.close(true); host.play(copy, lvl, k); }, {background:k == 'hard' ? '#8a1a4a' : '#e4588f', fontSize:'14px', padding:'9px 16px'})));
  bot.append(el('span', {color:'#ffd0e2'}, msg || (host.hasRun && host.hasRun() ? 'Playing a Creative map ends the run you have in progress.' : 'Normal starting coins. No score and no level progress on Creative maps. Fields that cannot reach the keep get a trail opened for them.')));
  draw(); };
CR.isOpen = () => !!root;
CR.open = h => { if (root) return; host = h || {}; load(); cur = Math.max(0, maps.findIndex(Boolean)); lvl = M() ? Math.min(host.maxLevel ? Math.max(1, host.maxLevel()) : 24, M().n || 1) : 1; msg = '';
  root = el('div', {position:'fixed', inset:'0', zIndex:'99500', background:'#3a1030', color:'#fff', fontFamily:host.font || 'system-ui,sans-serif', display:'flex', flexDirection:'column', userSelect:'none', WebkitUserSelect:'none'}); document.body.append(root); CR._rs = () => draw(); window.addEventListener('resize', CR._rs); ui(); };
CR.close = quiet => { if (!root) return; save(); window.removeEventListener('resize', CR._rs); root.remove(); root = null; cv = null; down = false; if (!quiet && host.closed) host.closed(); };
CR._dbg = () => ({get maps() { return maps; }, M, setT, resizeMap, save, load, ui, draw, key, blank, set cur(v) { cur = v; }, get cur() { return cur; }});
})();
