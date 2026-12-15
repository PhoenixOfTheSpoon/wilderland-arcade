// Wilderland Arcade · COG HOLLOW · RESTORATION, stage E3 (cog-restore.js, 34c). Jonah's brief of Dec 14, Part E:
//   "RESTORATION LEVEL: arrive at an old broken factory (jams, worn machines, wrong turns) and fix it up, step by step."
// A "Restore" button (at Home, once the starter goals are done) lists the old works. Starting one puts you in a yard where a factory already
// stands, broken: worn machines, belts turned the wrong way, old coal in the way, a belt or a Gatherer missing. A list of steps says what to
// fix next (a yellow ring shows where). When everything worn is fixed, the coal is gone and the dock has been sent what the works makes, it is
// restored. You may fix it your own way: the steps are a guide, the running factory is the goal.
// HOW: a works is fixed in ONE sitting and is run by cog-puzzle.js (CX.puzzle.add, with its `setup` hook building the broken factory): the same
// swap as a Puzzle Bench, so nothing of Home is touched, nothing about being in a yard is ever saved, and Home keeps earning.
// SAVED (one added field): G.rst = {works id: 1 when restored}. Every number here is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(), PU = CX.puzzle; if (!k0 || !PU || !PU.add || !CX.panel) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2, ALL = 999, R = {x:12, y:1, w:16, h:11}, WAY = ['right', 'down', 'left', 'up'];
  const at = (x, y) => K().G.b[K().key(x, y)], all = () => Object.values(K().G.b), bn = t => K().BD[t].n;
  const wornAt = t => all().filter(b => (!t || b.t == t) && (b.wr || 0) >= 1).map(b => [b.x, b.y]);
  const coalAt = () => all().filter(b => (b.t == 'belt' && b.items.some(i => i.k == 'coal')) || (b.inb && b.inb.coal > 0) || (b.out && b.out.includes('coal'))).map(b => [b.x, b.y]);
  // ---------- the kinds of step: s = short (top bar), say = long (the Steps card), ok() = is it fixed, at() = tiles the ring goes round ----------
  const sWorn = t => ({s:'Tap the worn ' + bn(t), say:'The ' + bn(t) + ' is worn: a spanner shows over it and it runs slowly. Tap it to fix it.', ok:() => !wornAt(t).length, at:() => wornAt(t)});
  const sTurn = (x, y, d) => ({s:'Turn the belt that points the wrong way', say:'One belt points the wrong way, so nothing gets past it. Choose Belt, tap Turn until it points ' + WAY[d] + ', then tap that belt.', ok:() => { const b = at(x, y); return !!b && b.t == 'belt' && b.d == d; }, at:() => [[x, y]]});
  const sCoal = () => ({s:'Get the old coal off the line', say:'Old coal is in the way, and nothing here uses coal. Give it a way out: once the line reaches the dock, the coal is carried off. Or Remove the belt or machine it sits in and put a new one there.', ok:() => !coalAt().length, at:coalAt});
  const sBelt = (x, y) => ({s:'Lay the missing belt', say:'A belt is missing, so the line stops short. Lay a belt in the gap.', ok:() => { const b = at(x, y); return !!b && b.t == 'belt'; }, at:() => [[x, y]]});
  const sGath = (x, y) => ({s:'Build a Gatherer on the bare ore patch', say:'The Gatherer that stood on this ore patch is gone. Build a new one on the patch.', ok:() => { const b = at(x, y); return !!b && b.t == 'gath'; }, at:() => [[x, y]]});
  // built: [type, x, y, direction, extras]. wr:1 = worn. Coal on a belt is the jam. parts = what you may place (the machines that stand there count).
  const coal = ps => ({items:ps.map(p => ({k:'coal', p, f:-1}))});
  const WORKS = [
    {id:'shed', n:'The Old Plate Shed', item:'iron_plate', need:5, say:'An old shed that made iron plates. Get it running and send 5 iron plates to the dock.', nodes:[[14, 5, 'iron_ore']], block:[[22, 3], [23, 3], [13, 9], [24, 9]], parts:{belt:ALL, gath:1, smelt:1},
      built:[['gath', 14, 5, 0, {wr:1}], ['belt', 15, 5, 0, coal([.9, .4])], ['belt', 16, 5, 3], ['smelt', 17, 5, 0, {wr:1}], ['belt', 18, 5, 0], ['belt', 20, 5, 1]],
      steps:() => [sWorn('gath'), sTurn(16, 5, 0), sWorn('smelt'), sBelt(19, 5), sCoal()]},
    {id:'gears', n:'The Gearworks', item:'gear', need:6, say:'Two lines of iron once met at a Gear Press here. Get both running and send 6 gears to the dock.', nodes:[[14, 3, 'iron_ore'], [14, 9, 'iron_ore']], block:[[22, 2], [23, 2], [23, 3], [13, 6], [24, 10]], parts:{belt:ALL, gath:2, smelt:2, press:1},
      built:[['gath', 14, 3, 0], ['belt', 15, 3, 0], ['smelt', 16, 3, 0, {wr:1}], ['belt', 17, 3, 0], ['belt', 18, 3, 1], ['belt', 18, 4, 3], ['belt', 18, 5, 1, coal([.9, .4])], ['press', 18, 6, 0, {wr:1}],
        ['belt', 15, 9, 0], ['smelt', 16, 9, 0], ['belt', 17, 9, 0], ['belt', 18, 9, 3], ['belt', 18, 8, 1], ['belt', 18, 7, 3]],
      steps:() => [sWorn('smelt'), sTurn(18, 4, 1), sGath(14, 9), sTurn(18, 8, 3), sWorn('press'), sBelt(19, 6), sCoal()]}];
  const itemN = q => K().IT[q].n.toLowerCase() + 's';
  WORKS.forEach(Q => { let S = null; Q.S = () => S || (S = Q.steps().concat([{s:'Send ' + Q.need + ' ' + itemN(Q.item) + ' to the dock', say:'Now it should run. The dock needs ' + Q.need + ' ' + itemN(Q.item) + ' to call the works restored. If nothing arrives, the Jams button shows what is stuck.', send:1, ok:() => false, at:() => [K().DOCK]}])); });
  const done = id => { const G = K() && K().G, v = G && G.rst && typeof G.rst == 'object' ? G.rst[id] : 0; return v ? 1 : 0; };
  const isOpen = i => i <= 0 || done(WORKS[i - 1].id) > 0;
  const cur = () => { const PZ = PU._pz(); return PZ && PZ.B.rst ? PZ : null; };
  const xOf = PZ => { const x = PZ.x = PZ.x || {}; if (!x.done) x.done = []; return x; };
  const pin = x => { const G = K().G; if (!x.pin) return; for (const f of ['fixed', 'botFix']) { if (x.pin[f] === undefined) delete G[f]; else G[f] = x.pin[f]; } };   /* Home's own "machines fixed" counts do not move in a yard */
  const got = (Q, PZ) => Math.min(Q.need, PZ.got[Q.item] || 0);
  const check = (Q, PZ) => { const x = xOf(PZ), S = Q.S(); S.forEach((s, i) => { if (!x.done[i]) { let v = false; try { v = s.send ? got(Q, PZ) >= Q.need : s.ok(); } catch (e) {} if (v) x.done[i] = 1; } }); return x; };
  const nextI = (Q, x) => Q.S().findIndex((s, i) => !x.done[i]);
  const nDone = (Q, x) => Q.S().filter((s, i) => x.done[i]).length;
  // ---------- drawn: a spanner across a gear (the emblem), and a tick ----------
  const emblem = (g, x, y, r, on) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r*.11);
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = -Math.PI/8 + i*TAU/16 + (i % 2 ? .1 : -.1), rr = i % 4 < 2 ? r*.98 : r*.72; g.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } g.closePath(); g.fillStyle = on ? '#F9BF01' : '#8d8794'; g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = 'rgba(18,19,19,.16)'; g.fillRect(x + r*.15, y - r, r, r*2); g.restore(); g.beginPath(); g.arc(x, y, r*.3, 0, TAU); g.fillStyle = on ? '#7a4f1f' : '#4b4652'; g.fill(); g.stroke();
    const ax = x - r*.72, ay = y + r*.78, bx = x + r*.5, by = y - r*.56; g.strokeStyle = INK; g.lineWidth = r*.4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); g.strokeStyle = '#d8d2c0'; g.lineWidth = r*.24; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r*.11); const hx = x + r*.68, hy = y - r*.72, an = Math.atan2(by - ay, bx - ax); g.beginPath(); g.arc(hx, hy, r*.4, an + .62, an - .62 + TAU); g.lineTo(hx + Math.cos(an)*r*.02, hy + Math.sin(an)*r*.02); g.closePath(); g.fillStyle = '#d8d2c0'; g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(1, r*.08); g.beginPath(); g.moveTo(ax + r*.02, ay - r*.16); g.lineTo(ax + r*.5, ay - r*.7); g.stroke(); };
  const cvs = (w, h) => { const c = document.createElement('canvas'), d = window.devicePixelRatio || 1; c.width = w*d; c.height = h*d; c.style.width = w + 'px'; c.style.height = h + 'px'; c.style.verticalAlign = 'middle'; c.style.flex = 'none'; const g = c.getContext('2d'); g.scale(d, d); return [c, g]; };
  const emblemEl = (on, size) => { const [c, g] = cvs(size*1.25, size*1.25); emblem(g, size*.56, size*.7, size*.42, on); c.dataset.rstEmblem = on ? 1 : 0; return c; };
  const tickEl = (on, n, size) => { const [c, g] = cvs(size, size), r = size/2 - 2; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.arc(size/2, size/2, r, 0, TAU); g.fillStyle = on ? '#00B451' : '#EDE9D8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    if (on) { g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, size*.14); g.beginPath(); g.moveTo(size*.3, size*.52); g.lineTo(size*.45, size*.67); g.lineTo(size*.71, size*.36); g.stroke(); } else { g.fillStyle = INK; g.font = '900 ' + Math.round(size*.5) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), size/2, size/2 + 1); } c.dataset.rstTick = on ? 1 : 0; return c; };
  // ---------- restored ----------
  const finish = (Q, PZ) => { const k = K(), G = k.G, el = k.el, x = xOf(PZ), was = done(Q.id); PZ.won = 1; Q.S().forEach((s, i) => { x.done[i] = 1; }); pin(x); if (!G.rst || typeof G.rst != 'object') G.rst = {}; G.rst[Q.id] = 1; k.save();
    const ov = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.86)', zIndex:'6', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#EDE9D8', font:'900 24px ' + FONT, textAlign:'center', padding:'12px', boxSizing:'border-box'}); ov.dataset.rstResult = Q.id;
    const i = WORKS.indexOf(Q), next = WORKS[i + 1]; ov.append(emblemEl(1, 96), el('div', {marginTop:'10px'}, Q.n.toUpperCase() + ' IS RESTORED'), el('div', {font:'700 15px ' + FONT, marginTop:'6px', maxWidth:'460px'}, 'Nothing is worn, nothing is stuck, and the dock got its ' + Q.need + ' ' + itemN(Q.item) + '.' + (was ? ' You had restored it before.' : '')));
    const row = el('div', {marginTop:'14px', display:'flex', flexWrap:'wrap', gap:'8px', justifyContent:'center'}), mk = (txt, tag, bg, fn) => { const b = el('button', {font:'900 16px ' + FONT, padding:'10px 20px', borderRadius:'999px', border:'2px solid ' + INK, background:bg, color:INK, cursor:'pointer'}, txt); b.dataset[tag] = '1'; b.onclick = fn; row.append(b); };
    if (next) mk('Next: ' + next.n, 'rstNext', '#F9BF01', () => { const why = PU.start('rst_' + next.id); if (why) k.say(why, 3); }); mk('Fix it again', 'rstAgain', '#fff', () => PU.start('rst_' + Q.id)); mk('Back to Home', 'rstHome', next ? '#fff' : '#F9BF01', () => PU.leave()); ov.append(row); k.ov.append(ov); PU._res(ov);
    if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} };
  // ---------- the Steps card ----------
  const stepsCard = () => { const PZ = cur(); if (!PZ) return; const Q = PZ.B.Q; CX.panel('Steps: ' + Q.n, 'rststeps', (c, el) => { const x = check(Q, PZ), ni = nextI(Q, x);
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'A yellow ring on the map shows where the next step is. You may fix things in any order, and in your own way: the works is restored when nothing is worn, no coal is left and the dock has its ' + Q.need + ' ' + itemN(Q.item) + '.'));
    Q.S().forEach((s, i) => { const row = el('div', {display:'flex', gap:'8px', alignItems:'flex-start', padding:'6px 0', borderTop:'1px solid #c8c0b0'}); row.dataset.rstStep = x.done[i] ? 'done' : i == ni ? 'next' : 'todo'; const t = el('div', {flex:'1', fontSize:'13px'}); t.append(el('b', {display:'block', fontSize:'14px'}, s.s + (i == ni ? '  (next)' : '')), el('span', {color:x.done[i] ? '#5a4a2a' : INK}, s.send ? s.say + ' So far: ' + got(Q, PZ) + '.' : s.say)); row.append(tickEl(!!x.done[i], i + 1, 26), t); c.append(row); }); }); };
  // ---------- a works, as cog-puzzle.js runs it ----------
  WORKS.forEach(Q => PU.add({id:'rst_' + Q.id, rst:Q.id, Q, word:'yard', n:Q.n, title:'Restoration: ' + Q.n, say:Q.say + ' The Steps button lists what is broken.', R, nodes:Q.nodes, block:Q.block, parts:Q.parts, goal:{}, stars:[0, 0],
    leaveSay:'The yard goes back to how you found it when you leave: a works is fixed in one go. Works you have restored stay restored.',
    setup:PZ => { const k = K(), G = k.G; for (const [t, bx, by, d, ex] of Q.built) G.b[k.key(bx, by)] = Object.assign({t, x:bx, y:by, d, items:[], inb:{}, out:[], p:0}, ex ? JSON.parse(JSON.stringify(ex)) : {}); const old = PZ.x && PZ.x.pin; PZ.x = {done:[], pin:old || {fixed:G.fixed, botFix:G.botFix}}; },
    bar:tbtn => [tbtn('Steps', 'steps', '#F9BF01', stepsCard)],
    line:PZ => 'RESTORATION: ' + Q.say,
    status:PZ => { const x = xOf(PZ), S = Q.S(), i = nextI(Q, x); return 'Fixed ' + nDone(Q, x) + ' of ' + S.length + (i < 0 ? '' : '  ·  Next: ' + S[i].s + (S[i].send ? ' (' + got(Q, PZ) + ' so far)' : '')); },
    dockSay:PZ => 'The yard’s dock. It has ' + got(Q, PZ) + ' of the ' + Q.need + ' ' + itemN(Q.item) + ' it needs.',
    tick:PZ => { const x = check(Q, PZ); pin(x); if (got(Q, PZ) >= Q.need && !wornAt().length && !coalAt().length) finish(Q, PZ); }}));
  const start = id => { const i = WORKS.findIndex(Q => Q.id == id); if (i < 0) return 'No such works'; if (!cur() && !isOpen(i)) return 'Restore the works before it first'; return PU.start('rst_' + id); };
  // tapping a worn machine in a yard fixes it without counting for Home's quests
  const tb0 = CX.tapB; CX.tapB = b => { const PZ = cur(); if (!PZ) return tb0 ? tb0(b) : false; if (!((b.wr || 0) >= 1)) return false; b.wr = 0; b.wornSaid = 0; K().say('Fixed! The ' + bn(b.t) + ' runs at full speed again', 2); return true; };
  // the ring round the next step
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); const PZ = cur(); if (!PZ || PZ.won || (CX.box && CX.box._busy && CX.box._busy())) return; const Q = PZ.B.Q, x = xOf(PZ), i = nextI(Q, x); if (i < 0) return; let L = []; try { L = Q.S()[i].at() || []; } catch (e) {} const k = K(), g = k.g, ts = k.ts, ph = (Date.now() % 1200)/1200, r = ts*(.62 + .1*Math.sin(ph*TAU));
    g.save(); g.lineCap = 'round'; for (const [tx, ty] of L) { const cx = k.ox + (tx + .5)*ts, cy = k.oy + (ty + .5)*ts; g.setLineDash([ts*.22, ts*.2]); g.lineDashOffset = -ph*ts*.84; g.strokeStyle = INK; g.lineWidth = Math.max(4, ts*.16); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); g.strokeStyle = '#F9BF01'; g.lineWidth = Math.max(2, ts*.09); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); } g.restore(); };
  // ---------- the list and the button ----------
  const openList = () => CX.panel('Restoration', 'restore', (c, el) => { const k = K(), n = WORKS.filter(Q => done(Q.id)).length;
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'Old works that stopped long ago: worn machines, belts turned the wrong way, old coal in the way, parts gone missing. Fix them step by step until the dock gets its goods again. Parts cost nothing. Nothing at Home changes, and Home keeps earning.'), el('div', {font:'900 14px ' + FONT, marginBottom:'4px'}, 'Restored: ' + n + ' of ' + WORKS.length));
    WORKS.forEach((Q, i) => { const open = isOpen(i), row = el('div', {padding:'8px 0', borderTop:'1px solid #c8c0b0', opacity:open ? '1' : '.6'}); row.dataset.rstRow = Q.id; const head = el('div', {display:'flex', alignItems:'center', gap:'8px'}); head.append(emblemEl(done(Q.id), 28), el('b', {flex:'1', fontSize:'15px'}, (i + 1) + '. ' + Q.n), el('span', {fontSize:'12px', fontWeight:'800'}, done(Q.id) ? 'Restored' : '')); row.append(head);
      row.append(el('div', {fontSize:'13px', margin:'3px 0'}, Q.say), el('div', {fontSize:'12px', color:'#5a4a2a', marginBottom:'5px'}, Q.S().length + ' steps. Parts: belts as many as you like; the machines are the ones that stand there' + (Q.parts.gath > Q.built.filter(q => q[0] == 'gath').length ? ', and one new Gatherer' : '') + '.'));
      if (open) { const sb = CX.btn(done(Q.id) ? 'Fix it again' : 'Start', () => { const why = start(Q.id); if (why) k.say(why, 3.5); }, {background:done(Q.id) ? '#fff' : '#F9BF01'}); sb.dataset.rstStart = Q.id; row.append(sb); } else row.append(el('div', {fontSize:'12px', fontWeight:'700'}, 'Restore "' + WORKS[i - 1].n + '" first.')); c.append(row); }); });
  let btn = null; const paint = () => { if (!btn || btn.dataset.pzHid) return; btn.style.display = !PU.at() && PU.canStart() == '' ? '' : 'none'; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#9fb8a0', color:INK, cursor:'pointer'}, 'Restore'); btn.dataset.b = 'restore'; btn.title = 'Restoration: fix up an old broken works, step by step'; btn.onclick = () => { openList(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.restore = {WORKS, R, done, isOpen:id => isOpen(WORKS.findIndex(Q => Q.id == id)), start, openList, stepsCard, emblemEl, at:() => (cur() ? cur().B.rst : null), state:() => { const PZ = cur(); if (!PZ) return null; const Q = PZ.B.Q, x = check(Q, PZ); return {id:Q.id, done:Q.S().map((s, i) => (x.done[i] ? 1 : 0)), next:nextI(Q, x), got:got(Q, PZ), won:PZ.won}; }};
})();
