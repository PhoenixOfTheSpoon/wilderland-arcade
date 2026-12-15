// Wilderland Arcade · COG HOLLOW · PUZZLE BENCHES, stage E1 (cog-puzzle.js, 34a). Jonah's brief of Dec 14, Part E:
//   "PUZZLE BENCHES: small fixed maps with a limited set of parts, 1-3 stars, good for a few minutes on a phone."
// A "Puzzles" button (at Home, once the starter goals are done) lists the benches. A bench is a small fixed map (12 x 9) with its own ore patches,
// a dock, some crates in the way and a SHORT LIST OF PARTS (so many belts, one Smelter ...). Parts cost nothing. Send what the bench asks for to its
// dock and it is solved: 1 star for solving it, 2 and 3 stars for doing it with fewer parts. A bench opens when the one before it is solved.
// HOW (the way cog-subfactory.js goes inside a box): starting a bench swaps the level's own fields out of G (kept here, in memory) and puts the bench
// in; leaving swaps them back. NOTHING about being at a bench is ever saved: CX.pack always writes the REAL level, so closing or reloading at a
// bench just leaves it. Home keeps earning at its measured rate meanwhile. Nothing is sold, bought, counted for quests, contracts or achievements.
// SAVED (one added field): G.pz = {bench id: best stars}.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0 || !CX.lv || !CX.panel) return;
  const SWAP = ['b', 'plots', 'dug', 'dugN', 'dep', 'pw', 'pwBase', 'rate'], INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2;
  const R = {x:14, y:2, w:12, h:9};   // every bench uses this part of the map; the dock is the game's own dock tile (20, 6)
  // parts: how many of each you may place. stars: [3 stars with this many parts or fewer, 2 stars with this many or fewer]. All numbers are a first guess.
  const BENCH = [
    {id:'plates', n:'First Plates', say:'Dig iron ore, smelt it, and send 5 iron plates to the dock.', goal:{iron_plate:5}, nodes:[[15, 6, 'iron_ore']], block:[], parts:{belt:6, gath:1, smelt:1}, stars:[5, 7]},
    {id:'round', n:'The Long Way Round', say:'A row of crates is in the way. Send 4 gears to the dock.', goal:{gear:4}, nodes:[[15, 3, 'iron_ore']], block:[[18, 2], [18, 3], [18, 4], [18, 5], [18, 6], [18, 7]], parts:{belt:14, gath:1, smelt:1, press:1}, stars:[12, 15]},
    {id:'two', n:'Two Roads', say:'One patch of iron, two things to make. Send 3 iron plates AND 3 gears to the dock.', goal:{iron_plate:3, gear:3}, nodes:[[15, 6, 'iron_ore']], block:[[17, 5], [17, 7]], parts:{belt:10, gath:1, smelt:1, press:1}, stars:[7, 9]},
    {id:'clock', n:'Clockwork', say:'Iron at the top, copper at the bottom. A gear and 2 wire make a clockwork: send 2 to the dock.', goal:{clock:2}, nodes:[[15, 3, 'iron_ore'], [15, 9, 'copper_ore']], block:[[17, 6], [18, 6]], parts:{belt:12, gath:2, smelt:2, press:1, wire:1, asm:1}, stars:[15, 19]}];
  const byId = id => BENCH.find(B => B.id == id);
  let PZ = null, hideT = 0, kdOn = false, btn = null, resEl = null;
  const busy = () => !!(CX.box && CX.box._busy && CX.box._busy()), on = () => !!PZ && !busy();
  const inR = (x, y) => x >= R.x && y >= R.y && x < R.x + R.w && y < R.y + R.h;
  const blocked = (x, y) => PZ.B.block.some(q => q[0] == x && q[1] == y);
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const best = id => { const G = K() && K().G, v = G && G.pz && typeof G.pz == 'object' ? G.pz[id] : 0; return Math.max(0, Math.min(3, Math.floor(Number(v) || 0))); };
  const isOpen = i => i <= 0 || best(BENCH[i - 1].id) > 0;
  const used = t => { let n = 0; for (const b of Object.values(K().G.b)) if (b && b.t != 'dock' && (!t || b.t == t)) n++; return n; };
  const goalTxt = (B, got) => Object.keys(B.goal).map(q => K().IT[q].n + ' ' + (got ? Math.min(B.goal[q], got[q] || 0) + ' of ' : '') + B.goal[q]).join(', ');
  const partsTxt = B => Object.keys(B.parts).map(t => B.parts[t] + ' ' + K().BD[t].n + (B.parts[t] == 1 ? '' : 's')).join(', ');
  const starsFor = (B, n) => n <= B.stars[0] ? 3 : n <= B.stars[1] ? 2 : 1;
  const canStart = () => { const k = K(), G = k.G; if (PZ) return ''; if (CX.lv.cur() != 'home') return 'Puzzle Benches are opened from Home'; if (in0 && in0()) return 'Leave the Factory Box first'; if (busy()) return 'Try again in a moment'; if ((G.goal | 0) < k.GOALS.length) return 'Finish the starter goals first'; return ''; };
  const dockB = () => { const k = K(), D = k.DOCK; return {t:'dock', x:D[0], y:D[1], d:2, items:[], inb:{}, out:[], p:0}; };
  const setMap = B => { const k = K(), G = k.G; G.b = {[k.key(k.DOCK[0], k.DOCK[1])]:dockB()}; G.plots = (CX.PLOTS || []).map(p => p.id); G.dug = {}; G.dugN = 0; G.dep = []; delete G.pw; G.pwBase = 99999; G.rate = 0; G.made = {};
    k.NODES.length = 0; for (const n of B.nodes) k.NODES.push(n.slice()); PZ.got = {}; PZ.won = 0; };
  // ---------- starting and leaving ----------
  const start = id => { const k = K(), G = k.G, B = byId(id); if (!B) return 'No such bench'; if (PZ) { if (resEl) { resEl.remove(); resEl = null; } if (CX.cardClose) CX.cardClose(); k.cancelDrag(); PZ.B = B; setMap(B); k.clearEarn(); k.pickTool('belt'); if (CX.cam) CX.cam.fit = 1; bar(); k.layout(); return ''; }
    const why = canStart(); if (why) return why; if (!isOpen(BENCH.indexOf(B))) return 'Solve the bench before it first';
    if (CX.cardClose) CX.cardClose(); k.cancelDrag(); if (CX.box && CX.box.stop) CX.box.stop(); let rate = 0; try { rate = Number(CX.pack(G).rate) || 0; } catch (e) { rate = Number(G.rate) || 0; }
    const keep = {}; for (const f of SWAP) keep[f] = G[f]; PZ = {B, keep, rate, made:G.made, nodes:k.NODES.slice(), ground:CX.ground, got:{}, won:0};
    setMap(B); CX.ground = (x, y) => (x < 0 || y < 0 || x >= k.GW || y >= k.GH ? 1 : 0); k.clearEarn(); k.pickTool('belt'); if (CX.cam) CX.cam.fit = 1; bar(); k.toolBar(); k.layout(); k.save();
    k.say('Bench: ' + B.n + '. ' + B.say, 5); return ''; };
  const restore = () => { const k = K(), G = k.G, S = PZ; if (!S) return; for (const f of SWAP) { if (S.keep[f] === undefined) delete G[f]; else G[f] = S.keep[f]; } G.made = S.made; G.rate = S.rate; k.NODES.length = 0; for (const n of S.nodes) k.NODES.push(n); CX.ground = S.ground; PZ = null; };
  const leave = () => { const k = K(), S = PZ; if (!S) return; if (resEl) { resEl.remove(); resEl = null; } if (CX.cardClose) CX.cardClose(); k.cancelDrag(); restore(); try { if (CX.lv._rate) CX.lv._rate(S.rate); } catch (e) {}   /* Home's measured rate holds for a minute while its own builds up again */
    unhide(); k.clearEarn(); k.pickTool('belt'); if (CX.cam) CX.cam.fit = 1; k.toolBar(); k.layout(); k.save(); paint(); k.say('Back at Home. Nothing there was changed.', 3); };
  const askLeave = () => { if (!PZ) return; if (PZ.won || !used()) { leave(); return; } CX.panel('Leave the bench?', 'pzleave', (c, el) => { c.append(el('div', {fontSize:'13px', margin:'6px 0'}, 'What you have built on this bench is cleared when you leave. Your stars are kept.'));
      const lb = CX.btn('Leave the bench', () => leave(), {background:'#F9BF01'}); lb.dataset.pzLeaveYes = '1'; c.append(lb); c.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'6px 0'}, 'Close this card to stay.')); }); };
  // ---------- the saved copy is always the REAL level ----------
  const pk0 = CX.pack; CX.pack = G => { if (!PZ || G !== K().G) return pk0 ? pk0(G) : G; const S = PZ, out = Object.assign({}, G); for (const f of SWAP) { if (S.keep[f] === undefined) delete out[f]; else out[f] = S.keep[f]; } out.made = S.made; out.rate = S.rate;
    try { const res = pk0 ? pk0(out) : out; try { if (res && res !== G) res.rate = Math.max(Number(res.rate) || 0, S.rate); } catch (e) {} return res; } catch (e) { return out; } };
  const ld0 = CX.loaded; CX.loaded = G => { if (PZ) { CX.ground = PZ.ground; PZ = null; } resEl = null; if (ld0) ld0(G); };   /* opened again after closing at a bench: the save was the real level */
  // ---------- rules at a bench ----------
  const in0 = CX.sub && CX.sub.inside; if (CX.sub) CX.sub.inside = () => !!PZ || !!(in0 && in0());   /* "not the real level": areas, level rules and box tools stay out */
  const lk0 = CX.locked; CX.locked = t => on() ? (PZ.B.parts[t] ? '' : 'Not one of this bench’s parts') : lk0 ? lk0(t) : '';
  const lw0 = CX.landWhy; CX.landWhy = (t, x, y, b) => { if (!on()) return lw0 ? lw0(t, x, y, b) : ''; if (!inR(x, y)) return 'That is off the bench'; if (blocked(x, y)) return 'A crate is in the way'; if (t == 'belt' && b && b.t == 'belt') return '';
    const max = PZ.B.parts[t] | 0; if (!max) return 'Not one of this bench’s parts'; if (used(t) >= max) return 'You have used ' + (max == 1 ? 'your only ' + K().BD[t].n : 'all ' + max + ' of your ' + K().BD[t].n + 's') + ' (Remove one to move it)'; return ''; };
  const ca0 = CX.costAt; CX.costAt = (t, x, y) => on() ? 0 : ca0 ? ca0(t, x, y) : K().BD[t].cost;
  const rf0 = CX.refund; CX.refund = b => on() ? -(b.t == 'belt' ? 1 : Math.floor(((K().BD[b.t] || {}).cost || 0)/2)) : rf0 ? rf0(b) : 0;   /* parts cost nothing, so Remove pays nothing back */
  const up0 = CX.upgrade; if (up0) CX.upgrade = (b, all) => PZ ? 'There are no upgrades at a bench' : up0(b, all);
  const dg0 = CX.digLand; if (dg0) CX.digLand = (x, y) => { if (PZ) return; return dg0(x, y); };
  const cd0 = CX.card; if (cd0) CX.card = b => { if (PZ && b && (b.t == 'dock' || b.t == 'dock2')) { K().say('The bench’s dock. Send it: ' + goalTxt(PZ.B, PZ.got), 3.5); return; } return cd0(b); };   /* the real dock store is not reached from a bench */
  const ac0 = CX.accept; CX.accept = (b, q, from) => { if (on() && (b.t == 'dock' || b.t == 'dock2' || b.t == 'depot')) { PZ.got[q] = (PZ.got[q] || 0) + 1; return true; } return ac0 ? ac0(b, q, from) : null; };   /* nothing is sold from a bench: the dock counts */
  { const qt = CX.quest && CX.quest.tick; if (qt) CX.quest.tick = (G, dt) => { if (!PZ) return qt(G, dt); }; const ln0 = CX.quest && CX.quest.line; if (CX.quest) CX.quest.line = G => PZ ? 'PUZZLE BENCH ' + (BENCH.indexOf(PZ.B) + 1) + ' of ' + BENCH.length + ': ' + PZ.B.say : ln0 ? ln0(G) : ''; }
  for (const a of CX.ACH || []) { const f = a[3]; if (typeof f == 'function') a[3] = G => !PZ && f(G); }
  const vw0 = CX.view; if (vw0) CX.view = (W, H) => { const v = vw0(W, H); if (!PZ) return v; return Object.assign(v, {x0:R.x - 1, y0:R.y - 1, w:R.w + 2, h:R.h + 2}); };
  const win = () => { const k = K(), G = k.G, B = PZ.B, n = used(), s = starsFor(B, n), was = best(B.id); PZ.won = 1; if (!G.pz || typeof G.pz != 'object') G.pz = {}; if (s > was) G.pz[B.id] = s; k.save(); result(B, s, n, was); if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} };
  const bz0 = CX.biz; CX.biz = dt => { if (bz0) bz0(dt); if (!PZ) return; const G = K().G; if (PZ.rate > 0) { const v = PZ.rate*dt; G.coins += v; G.earned = (G.earned || 0) + v; }   /* Home keeps earning */
    if (!PZ.won && Object.keys(PZ.B.goal).every(q => (PZ.got[q] || 0) >= PZ.B.goal[q])) win(); hideT -= dt; if (hideT <= 0) { hideT = .3; hide(); status(); } };
  const kd = e => { const k = K(); if (!k || !k.ov || !PZ || e.key != 'Escape') return; if (resEl) { leave(); e.stopImmediatePropagation(); e.preventDefault(); return; } if ((CX.cardOpen && CX.cardOpen()) || document.querySelector('[data-ok]') || k.tool == 'copy' || k.tool == 'paste') return; askLeave(); e.stopImmediatePropagation(); e.preventDefault(); };   /* Escape asks to leave the bench; it never closes the game from one */
  // ---------- drawn: stars, crates, the bench ----------
  const star = (g, x, y, r, full) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, rr = i % 2 ? r*.46 : r; g.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } g.closePath(); g.fillStyle = full ? '#F9BF01' : '#6f6a78'; g.fill(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r*.16); g.stroke();
    if (full) { g.beginPath(); g.moveTo(x - r*.3, y - r*.1); g.lineTo(x - r*.08, y - r*.42); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, r*.12); g.lineCap = 'round'; g.stroke(); } };
  const starRow = (n, size) => { const c = document.createElement('canvas'), d = window.devicePixelRatio || 1; c.width = size*3.4*d; c.height = size*1.1*d; c.style.width = size*3.4 + 'px'; c.style.height = size*1.1 + 'px'; c.style.verticalAlign = 'middle'; const g = c.getContext('2d'); g.scale(d, d); for (let i = 0; i < 3; i++) star(g, size*(.6 + i*1.1), size*.58, size*.46, i < n); c.dataset.pzStars = n; return c; };
  const crate = (g, x, y, s) => { const lw = Math.max(1.2, s*.05), a = x + s*.1, b = y + s*.12, w = s*.8, h = s*.76; g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + s*.5, y + s*.9, s*.4, s*.07, 0, 0, TAU); g.fill();
    g.fillStyle = '#a8794a'; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.rect(a, b, w, h); g.fill(); g.stroke(); g.fillStyle = 'rgba(18,19,19,.16)'; g.fillRect(a + w*.6, b + lw/2, w*.4 - lw/2, h - lw); g.fillStyle = '#c99a62'; g.fillRect(a + lw/2, b + lw/2, w - lw, h*.16);
    g.beginPath(); g.moveTo(a, b + h*.2); g.lineTo(a + w, b + h*.2); g.moveTo(a, b + h*.8); g.lineTo(a + w, b + h*.8); g.moveTo(a + w*.12, b + h*.26); g.lineTo(a + w*.88, b + h*.74); g.stroke(); g.beginPath(); g.rect(a, b, w, h); g.stroke(); };
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); if (!on()) return; const k = K(), g = k.g, ts = k.ts, x0 = k.ox + R.x*ts, y0 = k.oy + R.y*ts, w = R.w*ts, h = R.h*ts, W = k.cv.clientWidth || 4000, H = k.cv.clientHeight || 4000;
    g.fillStyle = 'rgba(18,19,19,.72)'; g.fillRect(0, 0, W, Math.max(0, y0)); g.fillRect(0, y0 + h, W, Math.max(0, H - y0 - h)); g.fillRect(0, y0, Math.max(0, x0), h); g.fillRect(x0 + w, y0, Math.max(0, W - x0 - w), h);
    const e = Math.max(4, ts*.22); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = e + 4; g.strokeRect(x0 - e/2, y0 - e/2, w + e, h + e); g.strokeStyle = '#8a5a32'; g.lineWidth = e; g.strokeRect(x0 - e/2, y0 - e/2, w + e, h + e); g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = Math.max(1, e*.25); g.beginPath(); g.moveTo(x0 - e*.7, y0 + h + e*.2); g.lineTo(x0 - e*.7, y0 - e*.7); g.lineTo(x0 + w + e*.2, y0 - e*.7); g.stroke();   /* the wooden edge of the bench, lit from the top left */
    for (const [x, y] of PZ.B.block) crate(g, k.ox + x*ts, k.oy + y*ts, ts); };
  // ---------- the top bar at a bench ----------
  const pill = (txt, tag) => { const e = K().el('div', {font:'900 13px ' + FONT, minHeight:'32px', lineHeight:'18px', padding:'5px 12px', borderRadius:'10px', border:'2px solid ' + INK, background:'#EDE9D8', color:INK, boxSizing:'border-box', maxWidth:'100%'}, txt); e.dataset.pz = tag; return e; };
  const tbtn = (txt, tag, bg, fn) => { const e = K().el('button', {font:'900 13px ' + FONT, height:'32px', padding:'0 12px', borderRadius:'10px', border:'2px solid ' + INK, background:bg, color:bg == '#00B451' ? '#fff' : INK, cursor:'pointer'}, txt); e.dataset.pz = tag; e.onclick = () => { fn(); e.blur(); }; return e; };
  const statusTxt = () => { const B = PZ.B, n = used(); return 'Sent: ' + goalTxt(B, PZ.got) + '  ·  Parts used: ' + n + ' (3 stars: ' + B.stars[0] + ' or fewer, 2 stars: ' + B.stars[1] + ')  ·  Left: ' + Object.keys(B.parts).map(t => K().BD[t].n + ' ' + Math.max(0, B.parts[t] - used(t))).join(', '); };
  const status = () => { const box = CX.btnBar, e = box && box.querySelector('[data-pz=status]'); if (e && PZ) { const t = statusTxt(); if (e.textContent != t) e.textContent = t; } };
  const bar = () => { const box = CX.btnBar; if (!box || !PZ) return; box.querySelectorAll('[data-pz]').forEach(e => e.remove());
    box.prepend(tbtn('Leave the bench', 'leave', '#00B451', askLeave), tbtn('Clear the bench', 'clear', '#fff', () => { start(PZ.B.id); K().say('The bench is cleared', 2); }), pill('Bench ' + (BENCH.indexOf(PZ.B) + 1) + ': ' + PZ.B.n, 'name'), pill(statusTxt(), 'status')); hide(); };
  const hide = () => { const box = CX.btnBar; if (!box || !PZ) return; let ch = false; for (const e of box.querySelectorAll('button')) { if (!e.dataset.pz && !e.dataset.v && e.style.display != 'none') { e.dataset.pzHid = '1'; e.style.display = 'none'; ch = true; } } if (!box.querySelector('[data-pz=leave]')) bar(); if (ch) K().layout(); };
  const unhide = () => { const box = CX.btnBar; if (!box) return; box.querySelectorAll('[data-pz]').forEach(e => e.remove()); box.querySelectorAll('[data-pz-hid]').forEach(e => { e.style.display = ''; delete e.dataset.pzHid; }); };
  // ---------- solved ----------
  const result = (B, s, n, was) => { const k = K(), el = k.el; if (resEl) resEl.remove(); const ov = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.86)', zIndex:'6', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#EDE9D8', font:'900 24px ' + FONT, textAlign:'center', padding:'12px', boxSizing:'border-box'}); ov.dataset.pzResult = s; resEl = ov;
    const i = BENCH.indexOf(B), next = BENCH[i + 1]; ov.append(starRow(s, 64), el('div', {marginTop:'10px'}, B.n.toUpperCase() + ' IS SOLVED'),
      el('div', {font:'700 15px ' + FONT, marginTop:'6px', maxWidth:'460px'}, 'You used ' + n + ' part' + (n == 1 ? '' : 's') + ': ' + s + ' star' + (s == 1 ? '' : 's') + '. ' + (s == 3 ? 'That is the most there is.' : (s == 2 ? '3 stars: ' + B.stars[0] + ' parts or fewer.' : '2 stars: ' + B.stars[1] + ' parts or fewer; 3 stars: ' + B.stars[0] + ' or fewer.')) + (was > s ? ' Your best stays at ' + was + ' stars.' : '')));
    const row = el('div', {marginTop:'14px', display:'flex', flexWrap:'wrap', gap:'8px', justifyContent:'center'}), mk = (txt, tag, bg, fn) => { const b = el('button', {font:'900 16px ' + FONT, padding:'10px 20px', borderRadius:'999px', border:'2px solid ' + INK, background:bg, color:INK, cursor:'pointer'}, txt); b.dataset[tag] = '1'; b.onclick = fn; row.append(b); };
    if (next) mk('Next bench: ' + next.n, 'pzNext', '#F9BF01', () => { const why = start(next.id); if (why) k.say(why, 3); }); mk('Try again', 'pzAgain', '#fff', () => start(B.id)); mk('Back to Home', 'pzHome', next ? '#fff' : '#F9BF01', () => leave()); ov.append(row); k.ov.append(ov); };
  // ---------- the list ----------
  const openList = () => CX.panel('Puzzle Benches', 'puzzles', (c, el) => { const k = K(), tot = BENCH.reduce((a, B) => a + best(B.id), 0); c.dataset && (c.dataset.pzList = '1');
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'Small benches with only a few parts. Send the dock what it asks for. Parts cost nothing; the fewer you use, the more stars. Nothing at Home changes, and Home keeps earning while you are at a bench.'), el('div', {font:'900 14px ' + FONT, marginBottom:'4px'}, 'Stars: ' + tot + ' of ' + BENCH.length*3));
    BENCH.forEach((B, i) => { const open = isOpen(i), row = el('div', {padding:'8px 0', borderTop:'1px solid #c8c0b0', opacity:open ? '1' : '.6'}); row.dataset.pzRow = B.id; const head = el('div', {display:'flex', alignItems:'center', gap:'8px'}); head.append(el('b', {flex:'1', fontSize:'15px'}, (i + 1) + '. ' + B.n), starRow(best(B.id), 20)); row.append(head);
      row.append(el('div', {fontSize:'13px', margin:'3px 0'}, B.say), el('div', {fontSize:'12px', color:'#5a4a2a', marginBottom:'5px'}, 'Parts: ' + partsTxt(B) + '. 3 stars with ' + B.stars[0] + ' parts or fewer.'));
      if (open) { const sb = CX.btn(best(B.id) ? 'Play again' : 'Start', () => { const why = start(B.id); if (why) k.say(why, 3.5); }, {background:best(B.id) ? '#fff' : '#F9BF01'}); sb.dataset.pzStart = B.id; row.append(sb); } else row.append(el('div', {fontSize:'12px', fontWeight:'700'}, 'Solve "' + BENCH[i - 1].n + '" first.')); c.append(row); }); });
  const paint = () => { if (!btn) return; const k = K(), G = k.G, show = !PZ && CX.lv.cur() == 'home' && !(in0 && in0()) && (G.goal | 0) >= k.GOALS.length; if (!btn.dataset.pzHid) btn.style.display = show ? '' : 'none'; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!kdOn) { kdOn = true; document.addEventListener('keydown', kd, true); } if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#c9a36a', color:INK, cursor:'pointer'}, 'Puzzles'); btn.dataset.b = 'puzzles'; btn.title = 'Puzzle Benches: small maps with only a few parts'; btn.onclick = () => { openList(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.puzzle = {BENCH, R, at:() => (PZ ? PZ.B.id : null), start, leave, askLeave, best, isOpen:id => isOpen(BENCH.findIndex(B => B.id == id)), used, state:() => (PZ ? {id:PZ.B.id, got:Object.assign({}, PZ.got), won:PZ.won, used:used()} : null), openList, starRow, canStart};
})();
