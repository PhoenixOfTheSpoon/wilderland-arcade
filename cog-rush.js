// Wilderland Arcade · COG HOLLOW · RUSH LEVELS, stage E2 (cog-rush.js, 34b). Jonah's brief of Dec 14, Part E:
//   "RUSH LEVELS: reach a target per minute before a timer runs out, for bronze, silver or gold."
// A "Rush" button (at Home, once the starter goals are done) lists the rushes. A rush is a small empty yard (16 x 11) with ore patches, a dock and
// as many FREE parts as you like of a few kinds. The dock wants so many of one thing A MINUTE (counted over the last 20 seconds). A clock runs from
// the moment you start: reach the rate before the gold time for gold, before the silver time for silver, before the bronze time for bronze; after
// that the time is up. The best medal is kept. A rush opens when the one before it has a medal.
// HOW: a rush is run by cog-puzzle.js (CX.puzzle.add): the same swap as a Puzzle Bench, so nothing of Home is touched, nothing about being in a
// rush is ever saved, and Home keeps earning. SAVED (one added field): G.rs = {rush id: best medal, 1 bronze / 2 silver / 3 gold}.
// The clock only runs while the game is open in the rush. Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(), PU = CX.puzzle; if (!k0 || !PU || !PU.add || !CX.panel) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2, WIN = 20, ALL = 999, R = {x:12, y:1, w:16, h:11};
  const IRON4 = [[14, 5, 'iron_ore'], [14, 7, 'iron_ore'], [17, 2, 'iron_ore'], [17, 10, 'iron_ore']];
  // per = how many a minute; t = [gold, silver, bronze] seconds
  const RUSH = [
    {id:'plates', n:'Plate Rush', item:'iron_plate', per:50, t:[90, 150, 240], nodes:IRON4, parts:{belt:ALL, gath:ALL, smelt:ALL}},
    {id:'gears', n:'Gear Rush', item:'gear', per:24, t:[150, 240, 360], nodes:IRON4, parts:{belt:ALL, gath:ALL, smelt:ALL, press:ALL}},
    {id:'clock', n:'Clockwork Rush', item:'clock', per:8, t:[210, 330, 480], nodes:[[15, 3, 'iron_ore'], [15, 9, 'copper_ore'], [13, 5, 'iron_ore'], [13, 7, 'copper_ore']], parts:{belt:ALL, gath:ALL, smelt:ALL, press:ALL, wire:ALL, asm:ALL}}];
  const MED = ['no medal', 'bronze', 'silver', 'gold'], MCOL = ['#6f6a78', '#b5772f', '#c8c2ae', '#F9BF01'];
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); };
  const itemN = q => K().IT[q].n.toLowerCase() + (q == 'clock' ? '' : 's');
  const best = id => { const G = K() && K().G, v = G && G.rs && typeof G.rs == 'object' ? G.rs[id] : 0; return Math.max(0, Math.min(3, Math.floor(Number(v) || 0))); };
  const isOpen = i => i <= 0 || best(RUSH[i - 1].id) > 0;
  const xOf = PZ => { const x = PZ.x = PZ.x || {}; if (x.T == null) { x.T = 0; x.log = []; } return x; };
  const rateOf = x => Math.round(x.log.filter(t => t > x.T - WIN).length*60/WIN);
  const cur = () => { const PZ = PU._pz(); return PZ && PZ.B.rush ? PZ : null; };
  const times = Q => 'gold before ' + mmss(Q.t[0]) + ', silver before ' + mmss(Q.t[1]) + ', bronze before ' + mmss(Q.t[2]);
  // ---------- drawn: a medal on a ribbon ----------
  const medal = (g, x, y, r, m) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r*.13); const P = (pts, fill) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(x + a*r, y + b*r) : g.moveTo(x + a*r, y + b*r))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
    if (m > 0) { P([[-.75, -1.5], [-.2, -1.5], [.25, -.4], [-.3, -.4]], '#b5532f'); P([[.75, -1.5], [.2, -1.5], [-.25, -.4], [.3, -.4]], '#8a3f24'); }
    g.beginPath(); g.arc(x, y + r*.3, r*.8, 0, TAU); g.fillStyle = MCOL[m]; g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(x, y + r*.3, r*.8, 0, TAU); g.clip(); g.fillStyle = 'rgba(18,19,19,.16)'; g.fillRect(x + r*.2, y - r, r, r*3); g.restore();
    g.beginPath(); g.arc(x, y + r*.3, r*.5, 0, TAU); g.lineWidth = Math.max(1, r*.08); g.stroke(); if (m > 0) { g.beginPath(); g.arc(x - r*.12, y + r*.2, r*.62, Math.PI*1.05, Math.PI*1.4); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(1, r*.1); g.stroke(); } };
  const medalEl = (m, size) => { const c = document.createElement('canvas'), d = window.devicePixelRatio || 1; c.width = size*d; c.height = size*1.25*d; c.style.width = size + 'px'; c.style.height = size*1.25 + 'px'; c.style.verticalAlign = 'middle'; const g = c.getContext('2d'); g.scale(d, d); medal(g, size/2, size*.72, size*.42, m); c.dataset.rushMedal = m; return c; };
  // ---------- a rush, as cog-puzzle.js runs it ----------
  const finish = (Q, PZ, m) => { const k = K(), G = k.G, el = k.el, x = xOf(PZ), was = best(Q.id), T = x.T; PZ.won = 1; if (m > was) { if (!G.rs || typeof G.rs != 'object') G.rs = {}; G.rs[Q.id] = m; } k.save();
    const ov = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.86)', zIndex:'6', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#EDE9D8', font:'900 24px ' + FONT, textAlign:'center', padding:'12px', boxSizing:'border-box'}); ov.dataset.rushResult = m;
    const i = RUSH.indexOf(Q), next = RUSH[i + 1]; ov.append(medalEl(m, 96), el('div', {marginTop:'10px'}, m ? Q.n.toUpperCase() + ': ' + MED[m].toUpperCase() : 'TIME IS UP'),
      el('div', {font:'700 15px ' + FONT, marginTop:'6px', maxWidth:'460px'}, (m ? 'You reached ' + Q.per + ' ' + itemN(Q.item) + ' a minute in ' + mmss(T) + '.' + (m == 3 ? '' : ' ' + (m == 2 ? 'Gold: before ' + mmss(Q.t[0]) + '.' : 'Silver: before ' + mmss(Q.t[1]) + '; gold: before ' + mmss(Q.t[0]) + '.')) : 'The dock was getting ' + rateOf(x) + ' of the ' + Q.per + ' ' + itemN(Q.item) + ' a minute it wanted.') + (was > m ? ' Your best stays ' + MED[was] + '.' : '')));
    const row = el('div', {marginTop:'14px', display:'flex', flexWrap:'wrap', gap:'8px', justifyContent:'center'}), mk = (txt, tag, bg, fn) => { const b = el('button', {font:'900 16px ' + FONT, padding:'10px 20px', borderRadius:'999px', border:'2px solid ' + INK, background:bg, color:INK, cursor:'pointer'}, txt); b.dataset[tag] = '1'; b.onclick = fn; row.append(b); };
    if (next && best(Q.id) > 0) mk('Next rush: ' + next.n, 'rushNext', '#F9BF01', () => { const why = PU.start('rush_' + next.id); if (why) k.say(why, 3); }); mk('Try again', 'rushAgain', '#fff', () => PU.start('rush_' + Q.id)); mk('Back to Home', 'rushHome', '#fff', () => PU.leave()); ov.append(row); k.ov.append(ov); PU._res(ov);
    if (m && window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} };
  RUSH.forEach(Q => { Q.say = 'Get the dock ' + Q.per + ' ' + itemN(Q.item) + ' a minute.';
    PU.add({id:'rush_' + Q.id, rush:Q.id, word:'rush', n:Q.n, title:'Rush: ' + Q.n, say:Q.say + ' The clock is running: ' + times(Q) + '.', R, nodes:Q.nodes, block:[], parts:Q.parts, goal:{}, stars:[0, 0],
      line:PZ => 'RUSH: ' + Q.say + ' Medals: ' + times(Q) + '.',
      status:PZ => { const x = xOf(PZ), T = x.T, nx = T < Q.t[0] ? 'gold for ' + mmss(Q.t[0] - T) : T < Q.t[1] ? 'silver for ' + mmss(Q.t[1] - T) : T < Q.t[2] ? 'bronze for ' + mmss(Q.t[2] - T) : 'time is up'; return 'Now: ' + rateOf(x) + ' of ' + Q.per + ' ' + itemN(Q.item) + ' a minute  ·  Time ' + mmss(Math.floor(T)) + '  ·  Still ' + nx; },
      dockSay:PZ => 'The rush’s dock. It wants ' + Q.per + ' ' + itemN(Q.item) + ' a minute; it is getting ' + rateOf(xOf(PZ)) + '.',
      onDock:(q, PZ) => { if (q == Q.item) { const x = xOf(PZ); x.log.push(x.T); if (x.log.length > 400) x.log.splice(0, 200); } },
      tick:(PZ, dt) => { const x = xOf(PZ); x.T += dt; if (rateOf(x) >= Q.per) finish(Q, PZ, x.T <= Q.t[0] ? 3 : x.T <= Q.t[1] ? 2 : x.T <= Q.t[2] ? 1 : 0); else if (x.T > Q.t[2]) finish(Q, PZ, 0); }}); });
  const start = id => { const i = RUSH.findIndex(Q => Q.id == id); if (i < 0) return 'No such rush'; if (!cur() && !isOpen(i)) return 'Win a medal in the rush before it first'; return PU.start('rush_' + id); };
  // ---------- the list and the button ----------
  const openList = () => CX.panel('Rush Levels', 'rush', (c, el) => { const k = K();
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'An empty yard, free parts, and a dock that wants so many of one thing a minute. The clock starts when you do: the sooner the dock is getting that many, the better the medal. Nothing at Home changes, and Home keeps earning.'));
    RUSH.forEach((Q, i) => { const open = isOpen(i), row = el('div', {padding:'8px 0', borderTop:'1px solid #c8c0b0', opacity:open ? '1' : '.6'}); row.dataset.rushRow = Q.id; const head = el('div', {display:'flex', alignItems:'center', gap:'8px'}); head.append(medalEl(best(Q.id), 30), el('b', {flex:'1', fontSize:'15px'}, (i + 1) + '. ' + Q.n), el('span', {fontSize:'12px', fontWeight:'800'}, best(Q.id) ? 'Best: ' + MED[best(Q.id)] : '')); row.append(head);
      row.append(el('div', {fontSize:'13px', margin:'3px 0'}, Q.say), el('div', {fontSize:'12px', color:'#5a4a2a', marginBottom:'5px'}, 'Medals: ' + times(Q) + '. Parts: ' + Object.keys(Q.parts).map(t => k.BD[t].n).join(', ') + ', as many as you like.'));
      if (open) { const sb = CX.btn(best(Q.id) ? 'Play again' : 'Start', () => { const why = start(Q.id); if (why) k.say(why, 3.5); }, {background:best(Q.id) ? '#fff' : '#F9BF01'}); sb.dataset.rushStart = Q.id; row.append(sb); } else row.append(el('div', {fontSize:'12px', fontWeight:'700'}, 'Win a medal in "' + RUSH[i - 1].n + '" first.')); c.append(row); }); });
  let btn = null; const paint = () => { if (!btn || btn.dataset.pzHid) return; btn.style.display = !PU.at() && PU.canStart() == '' ? '' : 'none'; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#e08a5a', color:INK, cursor:'pointer'}, 'Rush'); btn.dataset.b = 'rush'; btn.title = 'Rush Levels: reach a rate before the clock runs out'; btn.onclick = () => { openList(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.rush = {RUSH, R, WIN, MED, best, isOpen:id => isOpen(RUSH.findIndex(Q => Q.id == id)), start, openList, medalEl, at:() => (cur() ? cur().B.rush : null), state:() => { const PZ = cur(); if (!PZ) return null; const x = xOf(PZ); return {id:PZ.B.rush, T:x.T, rate:rateOf(x), won:PZ.won}; }, _t:s => { const PZ = cur(); if (PZ) xOf(PZ).T = s; }};
})();
