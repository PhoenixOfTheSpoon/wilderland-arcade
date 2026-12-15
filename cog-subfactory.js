// Wilderland Arcade · COG HOLLOW · INSIDE A FACTORY BOX, stage A3 of Factory in a Box (cog-subfactory.js, 33q). Spec: specs/cog-custom.md.
// EDIT on a box's Look card takes you INSIDE: the box's design laid out on its own map, running, to change like a level. The path ("Home > Custom 1") and a
// "Back to Home" button sit in the top bar. Back writes the changed map into the design (so EVERY box of that design changes), charges or refunds the
// change in price for each box of it, and has it measured again. "Make this one separate" gives one box its own copy of the design.
// HOW: going in swaps the level's own fields out of G (kept here, in memory) the way travel does, and Back swaps them in again. NOTHING about being inside
// is ever saved: CX.pack always writes the REAL level (so Home stays on top of the saved copy), and a design only changes when you come Back.
// Closing or reloading while inside therefore drops the changes you had not brought back, and costs nothing.
// Inside: building and upgrading are free and Remove pays nothing back (the price is settled on Back); docks and Teleport Pads swallow things without
// paying; the level you came from keeps earning at its measured rate; Levels, Deposits and the other money buttons are hidden.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(), CU = CX.cust, BX = CX.box; if (!k0 || !CU || !BX || !CX.lv) return;
  const SWAP = ['b', 'plots', 'dug', 'dugN', 'dep', 'pw', 'pwBase', 'rate'], ALLOW_B = ['recipes', 'upmach', 'upbelts'], INK = '#121313', TAU = Math.PI*2;
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  let SUB = null, hideT = 0, kdOn = false;   // SUB = the box you are inside; SUB.up = the one that box is in (boxes inside boxes: a stack, 3 deep at most)
  const root = () => { let R = SUB; while (R && R.up) R = R.up; return R; }, stack = () => { const a = []; for (let S = SUB; S; S = S.up) a.unshift(S); return a; };
  const reaches = (id, ids, seen) => { seen = seen || []; if (seen.includes(id) || seen.length > 8) return false; for (const q of BX.inner(id)) if (ids.includes(q) || reaches(q, ids, seen.concat(id))) return true; return false; };
  const canPlace = id => { const ids = stack().map(S => S.id); if (!ids.length) return ''; if (ids.includes(id) || reaches(id, ids)) return 'A design cannot go inside itself'; if (ids.length + BX.depth(id) > BX.DEPTH) return 'Boxes inside boxes go ' + BX.DEPTH + ' deep at most'; return ''; };
  const des = id => { const C = K().G.cust; return C && typeof C == 'object' && C[id] && typeof C[id].c == 'string' ? C[id] : null; };
  const lvName = () => { const L = CX.lv.LV[CX.lv.cur()]; return L ? L.n : 'Home'; };
  const busy = () => BX._busy();
  const liveRate = G => { try { const pk = CX.pack(G), c = CX.lv.cur(); const v = c == 'home' || !(pk.lv && pk.lv.maps && pk.lv.maps[c]) ? pk.rate : pk.lv.maps[c].mr; return Number(v) || 0; } catch (e) { return Number(G.rate) || 0; } };
  // every box of a design that stands in a level (this one, the others)
  const boxesOf = (id, hereB) => { const G = K().G, out = []; const add = bs => { for (const b of Object.values(bs || {})) if (b && b.t == 'box' && b.cu == id) out.push(b); }; add(hereB); for (const m of Object.values((G.lv && G.lv.maps) || {})) add(m && m.b); return out; };
  // ---------- going in ----------
  const enter = box => { const k = K(), G = k.G, id = box && box.cu, d = des(id); if (stack().length >= BX.DEPTH) return 'Boxes inside boxes go ' + BX.DEPTH + ' deep at most'; if (!d) return 'Its design is missing'; if (busy()) return 'Try again in a moment';
    let sb; try { sb = BX._sandbox(id); } catch (e) { return 'This design cannot be opened'; } if (CX.cardClose) CX.cardClose(); k.cancelDrag(); if (BX.stop) BX.stop();
    const up = SUB, rate = up ? up.rate : liveRate(G), keep = {}; for (const f of SWAP) keep[f] = G[f];
    SUB = {id, up, keep, rate, made:G.made, nodes:k.NODES.slice(), ground:CX.ground, ent:sb.ent, ax:sb.ax, ay:sb.ay, lv:up ? (des(up.id) || {n:'the box'}).n : lvName(), c0:d.c, w0:d.w, h0:d.h};
    G.b = sb.b; G.plots = (CX.PLOTS || []).map(p => p.id); G.dug = {}; G.dugN = 0; G.dep = []; delete G.pw; G.pwBase = 99999; G.rate = 0; G.made = {};
    k.NODES.length = 0; for (const n of d.nodes || []) k.NODES.push([n[0] + sb.ax, n[1] + sb.ay, n[2]]);
    const gr = d.ground, w = d.w, h = d.h; CX.ground = (x, y) => { if (x < 0 || y < 0 || x >= k.GW || y >= k.GH) return 1; if (k.G && k.G.dug && k.G.dug[y*k.GW + x]) return 0; const i = x - sb.ax, j = y - sb.ay; return gr && i >= 0 && j >= 0 && i < w && j < h ? (+gr[j*w + i] || 0) : 0; };
    if (G.bp) delete G.bp.lv;   /* a Copy taken outside has no ground of its own in here */ k.clearEarn(); k.tool = 'belt'; if (CX.cam) CX.cam.fit = 1; bar(); k.toolBar(); k.layout(); k.save();
    k.say('Inside "' + d.n + '". Change it like a level, then "Back to ' + SUB.lv + '".', 4); return ''; };
  // put the real level back (used by Back, and when the game is opened again after being closed while inside)
  const restore = () => { const k = K(), G = k.G, S = SUB; if (!S) return; for (const f of SWAP) { if (S.keep[f] === undefined) delete G[f]; else G[f] = S.keep[f]; } G.made = S.made; G.rate = S.rate; k.NODES.length = 0; for (const n of S.nodes) k.NODES.push(n); CX.ground = S.ground; SUB = S.up || null; };   /* one step out: to the box this one is in, or to the level */
  // ---------- the map inside as a design again ----------
  const snapshot = () => { const k = K(), G = k.G, bs = Object.values(G.b).filter(b => b && k.BD[b.t] && b.t != 'boxio'); if (!bs.length) return null;
    let ax = 99, ay = 99, bx = 0, by = 0; for (const b of bs) { ax = Math.min(ax, b.x); ay = Math.min(ay, b.y); bx = Math.max(bx, b.x); by = Math.max(by, b.y); } const w = bx - ax + 1, h = by - ay + 1;
    const cells = bs.sort((a, b) => a.y - b.y || a.x - b.x).map(b => CU.cellOf(b, ax, ay)), u = CU.under(ax, ay, w, h); return {w, h, c:CU.enc(cells, w), ground:u.ground, nodes:u.nodes}; };
  const same = (a, d) => a && a.c === d.c && a.w == d.w && a.h == d.h;
  // what coming back with the changes would cost: the change in the price, for every box of the design
  // what coming back with the changes would cost: the change in price of this design AND of every design that has it inside, for every box of those standing in a level
  const levelBoxes = id => boxesOf(id, SUB ? root().keep.b : K().G.b);
  const quote = () => { const G = K().G, d = des(SUB.id), neu = snapshot(); if (!d) return {gone:1}; if (!neu) return {empty:1}; if (same(neu, d)) return {same:1, neu};
    const old = {w:d.w, h:d.h, c:d.c, ground:d.ground, nodes:d.nodes}, ids = CU.list().map(q => q.id), p0 = {}, p1 = {}; let big = false, deep = false; for (const id of ids) p0[id] = BX.price(id);
    try { Object.assign(d, neu); for (const id of ids) { p1[id] = BX.price(id); if (BX.depth(id) > BX.DEPTH) deep = true; } big = CU.raw() > CU.RAW_MAX; } finally { Object.assign(d, old); }
    let pay = 0, n = 0; const rows = []; for (const id of ids) { const df = p1[id] - p0[id], m = levelBoxes(id).length; if (id == SUB.id || df) n += m; if (!df) continue; rows.push({id, p1:p1[id]}); pay += df >= 0 ? df*m : -Math.floor(-df/2)*m; }
    return {neu, p0:p0[SUB.id], p1:p1[SUB.id], n, diff:p1[SUB.id] - p0[SUB.id], pay, rows, big, deep, short:pay > G.coins}; };
  const leave = keepChanges => { const k = K(), G = k.G, S = SUB; if (!S) return ''; const q = keepChanges ? quote() : null;
    if (q && q.empty) return 'There is nothing in here. Build something, or go back without the changes.'; if (q && q.big) return 'This design would be too big to save safely. Take some of it out, or go back without the changes.';
    if (q && q.deep) return 'That would make boxes inside boxes more than ' + BX.DEPTH + ' deep somewhere. Take a box out, or go back without the changes.';
    if (q && q.short) return 'These changes cost ' + fmt(q.pay) + ' coins and you have ' + fmt(G.coins) + '.';
    if (CX.cardClose) CX.cardClose(); k.cancelDrag(); const id = S.id, name = S.lv; restore(); const d = des(id); if (G.bp) delete G.bp.lv;
    if (q && d && q.neu && !q.same) { Object.assign(d, q.neu); G.coins -= q.pay; for (const row of q.rows) for (const b of levelBoxes(row.id)) b.spent = row.p1; for (const b of levelBoxes(id)) { delete b.fu; delete b.fr; }
      const again = [id].concat(CU.list().map(o => o.id).filter(o => o != id && reaches(o, [id])).sort((a, b) => BX.depth(a) - BX.depth(b))); for (const o of again) { const dd = des(o); if (dd) delete dd.rate; } for (const o of again) BX.measure(o); }   /* this design first, then every design that has it inside */
    k.tool = 'belt'; if (CX.cam) CX.cam.fit = 1; if (SUB) bar(); else { FLOOR = {cur:CX.lv.cur(), rate:S.rate, until:k.now() + 60}; unhide(); } k.toolBar(); k.layout(); k.save();
    k.say(q && q.neu && !q.same ? 'Back in ' + name + '. Every box of this design is changed' + (q.pay > 0 ? ' (-' + fmt(q.pay) + ' coins)' : q.pay < 0 ? ' (+' + fmt(-q.pay) + ' coins)' : '') + '; measuring it again.' : 'Back in ' + name + '. Nothing was changed.', 4); return ''; };
  const askLeave = () => { if (!SUB) return; const q = quote(); if (q.gone || q.same) { leave(false); return; }
    CX.panel('Back to ' + SUB.lv, 'subleave', (c, el) => { const k = K(), d = des(SUB.id), row = (t, st) => c.append(el('div', Object.assign({fontSize:'13px', margin:'6px 0'}, st || {}), t));
      if (q.empty) row('There is nothing left in here. A design needs at least one part.');
      else { row('You changed "' + d.n + '". Keeping the changes changes EVERY box of this design' + (q.rows.length > 1 || (q.rows[0] && q.rows[0].id != SUB.id) ? ', and every box that has it inside' : '') + ' (' + q.n + ' in your levels).');
        row(q.diff > 0 ? 'What is inside now costs ' + fmt(q.diff) + ' coins more, so that is ' + fmt(q.pay) + ' coins for ' + q.n + ' box' + (q.n == 1 ? '' : 'es') + '.' : q.diff < 0 ? 'What is inside now costs ' + fmt(-q.diff) + ' coins less. You get half of that back for each box: ' + fmt(-q.pay) + ' coins.' : 'The price stays the same.', {fontWeight:'700'});
        if (q.big) row('It is too big to save safely now: take some of it out first.', {color:'#8a2a1a'}); else if (q.deep) row('Boxes inside boxes would be more than ' + BX.DEPTH + ' deep somewhere: take a box out first.', {color:'#8a2a1a'}); else if (q.short) row('You have ' + fmt(k.G.coins) + ' coins: not enough yet.', {color:'#8a2a1a'});
        const kb = CX.btn(q.pay > 0 ? 'Keep the changes (' + fmt(q.pay) + ' coins)' : 'Keep the changes', () => { const why = leave(true); if (why) k.say(why, 3.5); }, {background:q.short || q.big || q.deep ? '#c8c0b0' : '#D5F367'}); kb.dataset.subKeep = '1'; c.append(kb); }
      const db = CX.btn('Go back without the changes', () => leave(false), {background:'#fff'}); db.dataset.subDrop = '1'; c.append(db); row('Close this card to stay inside.', {color:'#5a4a2a', fontSize:'12px'}); }); };
  // ---------- the top bar while inside: the path and Back; the buttons that do not belong in here are hidden ----------
  const bar = () => { const k = K(), box = CX.btnBar; if (!box || !SUB) return; box.querySelectorAll('[data-sub]').forEach(e => e.remove()); const d = des(SUB.id);
    const back = k.el('button', {font:'900 13px "Uncut Sans",system-ui,sans-serif', height:'32px', padding:'0 12px', borderRadius:'10px', border:'2px solid #121313', background:'#00B451', color:'#fff', cursor:'pointer'}, 'Back to ' + SUB.lv); back.dataset.sub = 'back'; back.title = 'Leave this Factory Box'; back.onclick = () => { askLeave(); back.blur(); };
    const path = k.el('div', {font:'900 13px "Uncut Sans",system-ui,sans-serif', height:'32px', lineHeight:'28px', padding:'0 12px', borderRadius:'10px', border:'2px solid #121313', background:'#EDE9D8', color:'#121313', boxSizing:'border-box', maxWidth:'100%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}, stack().map((S, i) => (i ? '' : S.lv + ' > ') + (des(S.id) || {n:'a design'}).n).join(' > ')); path.dataset.sub = 'path';
    box.prepend(path, back); hide(); };
  const hide = () => { const box = CX.btnBar; if (!box || !SUB) return; let ch = false; for (const e of box.querySelectorAll('button')) { const ok = e.dataset.sub || e.dataset.v || ALLOW_B.includes(e.dataset.b);   /* some buttons sit in a row of their own inside the bar */ if (!ok && e.style.display != 'none') { e.dataset.subHid = '1'; e.style.display = 'none'; ch = true; } } if (!box.querySelector('[data-sub=back]')) bar(); if (ch) K().layout(); };
  const unhide = () => { const box = CX.btnBar; if (!box) return; box.querySelectorAll('[data-sub]').forEach(e => e.remove()); box.querySelectorAll('[data-sub-hid]').forEach(e => { e.style.display = ''; delete e.dataset.subHid; }); };
  // ---------- rules inside ----------
  // the saved copy is always the REAL level, never the inside of a box. The level's measured rate is held at what it was when you went in (nothing is
  // sold in here), and for a minute after you come back out while its own rate builds up again (FLOOR), also if you travel away in that minute.
  let FLOOR = null;
  const hold = (res, c, rate) => { try { if (c == 'home' || !(res.lv && res.lv.maps && res.lv.maps[c])) res.rate = Math.max(Number(res.rate) || 0, rate); else { const m = res.lv.maps[c]; m.rate = m.mr = Math.max(Number(m.mr) || 0, rate); } } catch (e) {} return res; };
  const pk0 = CX.pack; CX.pack = G => { if (G !== K().G) return pk0 ? pk0(G) : G;
    if (!SUB) { if (FLOOR) { const c = FLOOR.cur; if (K().now() > FLOOR.until) FLOOR = null; else if (CX.lv.cur() != c) { const m = G.lv && G.lv.maps && G.lv.maps[c]; if (m && (Number(m.mr) || 0) < FLOOR.rate) m.mr = m.rate = FLOOR.rate; FLOOR = null; } else return hold(pk0 ? pk0(G) : G, c, FLOOR.rate); } return pk0 ? pk0(G) : G; }
    const R = root(), out = Object.assign({}, G); for (const f of SWAP) { if (R.keep[f] === undefined) delete out[f]; else out[f] = R.keep[f]; } out.made = R.made; out.rate = R.rate;
    try { const res = pk0 ? pk0(out) : out; return res === out ? res : hold(res, CX.lv.cur(), SUB.rate); } catch (e) { return out; } };
  const ld0 = CX.loaded; CX.loaded = G => { if (SUB) { CX.ground = root().ground; SUB = null; } if (ld0) ld0(G); };   /* opened again after closing while inside: the save was the real level */
  const ac0 = CX.accept; CX.accept = (b, q, from) => { if (SUB && !busy() && (b.t == 'dock' || b.t == 'dock2' || b.t == 'depot' || b.t == 'boxio')) { b.sent = (b.sent || 0) + 1; return true; } return ac0 ? ac0(b, q, from) : null; };   /* nothing is sold or sent from inside a box */
  const pre0 = CX.pre; CX.pre = (dt, list) => { if (SUB && !busy() && dt > 0) { const k = K(), G = k.G; for (const e of SUB.ent) { if (G.b[k.key(e.b.x, e.b.y)] !== e.b) continue; if (k.accept(e.b, e.seq[e.i % e.seq.length], e.from)) e.i++; } } if (pre0) pre0(dt, list); };   /* a part's belts in from outside are fed, as when it is measured */
  const ca0 = CX.costAt; CX.costAt = (t, x, y) => SUB && !busy() ? 0 : ca0 ? ca0(t, x, y) : K().BD[t].cost;
  const rf0 = CX.refund; CX.refund = b => SUB && !busy() ? -(b.t == 'belt' ? 1 : Math.floor(((K().BD[b.t] || {}).cost || 0)/2)) : rf0 ? rf0(b) : 0;   /* Remove pays nothing back in here */
  const up0 = CX.upgrade; if (up0) CX.upgrade = (b, all) => { if (!SUB) return up0(b, all); const G = K().G, c = G.coins; try { G.coins = 1e15; return up0(b, all); } finally { G.coins = c; } };   /* upgrades take their materials but no coins in here: the coins are in the price */
  const bz0 = CX.biz; CX.biz = dt => { if (bz0) bz0(dt); if (!SUB) return; const G = K().G; if (SUB.rate > 0) { const v = SUB.rate*dt; G.coins += v; G.earned = (G.earned || 0) + v; } hideT -= dt; if (hideT <= 0) { hideT = .3; hide(); } };   /* the level you came from keeps earning */
  { const qt = CX.quest && CX.quest.tick; if (qt) CX.quest.tick = (G, dt) => { if (!SUB) return qt(G, dt); }; }   /* Home's quests do not move on what is built or made inside a box */
  CX.custUsed = (id, cnt) => stack().reduce((a, S) => a + cnt(S.keep.b), 0);   /* the boxes of the level you came from still count: their design cannot be deleted from inside */
  for (const a of CX.ACH || []) { const f = a[3]; if (typeof f == 'function') a[3] = G => !SUB && f(G); }   /* no achievement from what the inside of a box looks like (all the land, endless power) */
  const vw0 = CX.view; if (vw0) CX.view = (W, H) => { const v = vw0(W, H); if (!SUB) return v; const m = 2; return Object.assign(v, {x0:Math.max(0, SUB.ax - m), y0:Math.max(0, SUB.ay - m), w:Math.max(SUB.w0 + 2*m, 14), h:Math.max(SUB.h0 + 2*m, 8)}); };   /* Fit shows the design, not the whole empty map (zoom out and pan for more room) */
  const kd = e => { const k = K(); if (!k || !k.ov || !SUB || e.key != 'Escape') return; if ((CX.cardOpen && CX.cardOpen()) || document.querySelector('[data-ok]') || k.tool == 'copy' || k.tool == 'paste' || k.tool == 'box') return; askLeave(); e.stopImmediatePropagation(); e.preventDefault(); };   /* Escape asks to leave the box; it never closes the game from inside */
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); if (!kdOn) { kdOn = true; document.addEventListener('keydown', kd, true); } };
  // the ports of a part: where things leave it (a tile) and where they come in (an arrow)
  const port = (g, x, y, s, out) => { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; const lw = Math.max(1.2, s*.045); g.fillStyle = out ? '#3a3038' : 'rgba(58,48,56,.55)'; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); const r = s*.16, a = x + s*.1, b = y + s*.1, w = s*.8; g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + w, r); g.arcTo(a + w, b + w, a, b + w, r); g.arcTo(a, b + w, a, b, r); g.arcTo(a, b, a + w, b, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#E8C25A'; g.beginPath(); const cx = x + s/2, cy = y + s/2, u = s*.2; g.moveTo(cx - u, cy - u*.5); g.lineTo(cx, cy - u*.5); g.lineTo(cx, cy - u); g.lineTo(cx + u, cy); g.lineTo(cx, cy + u); g.lineTo(cx, cy + u*.5); g.lineTo(cx - u, cy + u*.5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = '900 ' + Math.max(7, Math.round(s*.2)) + 'px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; if (s >= 22) g.fillText(out ? 'OUT' : 'IN', cx, y + s*.86); g.restore(); };
  k0.BD.boxio.n = 'Way out'; k0.BD.boxio.d = 'Things that reach this square leave the Factory Box: they are what the box puts out.';
  const dr0 = CX.drawB; CX.drawB = (b, x, y, t) => { if (b.t != 'boxio') return dr0 ? dr0(b, x, y, t) : false; port(K().g, x, y, K().ts, true); return true; };
  const ov0 = CX.over2; CX.over2 = () => { if (ov0) ov0(); if (!SUB) return; const k = K(); for (const e of SUB.ent) { const x = e.from.x, y = e.from.y; if (x < 0 || y < 0 || x >= k.GW || y >= k.GH || k.G.b[k.key(e.b.x, e.b.y)] !== e.b) continue; port(k.g, k.ox + x*k.ts, k.oy + y*k.ts, k.ts, false); } };
  // ---------- the box's card: Edit, and a copy of the design for this one box ----------
  const separate = box => { const k = K(), G = k.G, d = des(box.cu); if (!d) return 'Its design is missing'; if (CU.list().length >= CU.MAX) return 'You have ' + CU.MAX + ' designs, the most for now. Delete one in the Custom tab first.'; if (CU.raw() + CU.rawOf(d) > CU.RAW_MAX) return 'Your designs together would be too big to save safely.';
    G.custN = (G.custN | 0) + 1; let id = 'c' + G.custN; while (G.cust[id]) { G.custN++; id = 'c' + G.custN; } const copy = JSON.parse(JSON.stringify(d)); copy.n = (d.n + ' 2').slice(0, CU.NAME_MAX); copy.at = Date.now(); G.cust[id] = copy; box.cu = id; k.save(); return ''; };
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (b.t != 'box' || !des(b.cu)) return; const k = K(), sec = card.querySelector('[data-box-card]') || card;
    if (stack().length >= BX.DEPTH) { sec.append(k.el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'6px'}, 'This is as deep as boxes go.')); return; }
    const eb = CX.btn('Edit: go inside', () => { const why = enter(b); if (why) k.say(why, 3.5); }, {background:'#F9BF01'}); eb.dataset.boxEdit = '1'; eb.title = 'Change what is inside. It changes every box of this design.'; sec.append(eb);
    const n = boxesOf(b.cu, k.G.b).length; if (n > 1) { const sb = CX.btn('Make this one separate', () => { const why = separate(b); k.say(why || 'This box has its own copy of the design now. Editing it changes only this box.', 3.5); if (!why) CX.card(b); }, {background:'#fff'}); sb.dataset.boxSep = '1'; sb.title = 'Give this box its own copy of the design'; sec.append(sb);
      sec.append(k.el('div', {fontSize:'12px', color:'#5a4a2a'}, 'You have ' + n + ' boxes of this design. Edit changes all of them.')); } };
  CX.sub = {inside:() => !!SUB, depth:() => stack().length, canPlace, id:() => (SUB ? SUB.id : null), enter, leave, askLeave, quote:() => (SUB ? quote() : null), separate, boxesOf};
})();
