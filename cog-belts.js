// Wilderland Arcade · COG HOLLOW belts and the Move tools (cog-belts.js, 31h, Stage 1 of Jonah's Dec 10 brief).
// SMOOTH BELTS (Jonah 13:28: "make it smoothly roll over"): every item remembers the side it came in from (it.f, set in accept), so on a turn it glides
//   along the bend from that side to the way out, and a belt fed only from the side is drawn as a curve. Merging and splitting glide the same way.
// THE MOVE TOOLS (group "Move", Q / E):
//   Splitter (7)        in from behind, out to its left and right in turn (if one side is full the other gets it)
//   Merger (8)          in from behind, left and right, taking turns fairly; out the front
//   Filter Splitter (9) the items you pick go LEFT, everything else goes STRAIGHT. A picked item never goes straight and an unpicked one never goes left.
//   Sorter (0)          three sides (left, straight, right), each set to one item; anything not set goes to a side you left empty, and if every side is set
//                       the Sorter does not take it in at all (it waits on the belt and the Sorter says why). So nothing unwanted ever comes out of a set side.
//   Picker Arm (A)      lifts things from what is BEHIND it (a machine's finished products, a gatherer, a belt, a Move tile) and puts them IN FRONT
//                       (a belt, a machine, a Move tile). "Only take" up to 3 items: it never lifts anything else.
// All of them are set on their card (tap them, or Look): item icons to pick, no typing.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K, Gx = () => CX.K.G;
  const LOG = new Set(['split', 'merge', 'filt', 'sort', 'tunnel', 'funnel']), SP = 2.2, TUN0 = 5, CHEST0 = 200;
  const TUN_ = () => CX.rs && CX.rs('longtun') ? 9 : TUN0, CHEST_ = () => CX.rs && CX.rs('bigchest') ? 400 : CHEST0;   /* research: Long Tunnels (8 tiles between), Bigger Chests */   /* 31n: tunnel, chest, bin */   // Move tiles run at Express speed, so they never slow a line down
  const NEW = {split:{n:'Splitter', cost:20, key:'7', grp:'move', d:'In from behind, out to the left and the right in turn.'},
    merge:{n:'Merger', cost:20, key:'8', grp:'move', d:'In from behind, the left and the right, taking turns; out the front.'},
    filt:{n:'Filter Splitter', cost:40, key:'9', grp:'move', d:'The items you pick go left; everything else goes straight on.'},
    sort:{n:'Sorter', cost:60, key:'0', grp:'move', d:'Left, straight and right each take one item you pick.'},
    tunnel:{n:'Tunnel', cost:15, key:'d', grp:'move', d:'Two tunnels in a line (up to 4 tiles apart, pointing the same way) carry things underground, under belts, machines and water.'},
    chest:{n:'Storage Chest', cost:50, key:'s', grp:'move', d:'Keeps up to 200 things, or no limit with the Endless Chests research (or only the ones you pick). A Picker Arm takes them out again.'},
    bin:{n:'Bin', cost:15, key:'z', grp:'move', d:'Throws away whatever a belt or arm brings it (junk like slag). Machines never empty into it by themselves.'},
    funnel:{n:'Multifunnel', cost:40, key:'m', grp:'move', d:'Four sides, and you choose what each one does: IN, OUT or closed. Whatever comes in at any IN side goes out of the OUT sides in turn. Look at it to set the sides.'},   /* 32n (Jonah: "I need a multifunnel … change which ones are out and which ones are input (all 4 sides)") */
    arm:{n:'Picker Arm', cost:30, key:'a', grp:'move', d:'Lifts things from behind it and puts them in front. Set "Only take" so it never lifts anything you do not want.'}};
  const init = () => { const k = K(); if (!k || k.BD.split) return; Object.assign(k.BD, NEW); const at = k.TOOLS.indexOf('del'); k.TOOLS.splice(at, 0, 'split', 'merge', 'filt', 'sort', 'funnel', 'arm', 'tunnel', 'chest', 'bin'); };
  const L_ = d => (d + 3) % 4, R_ = d => (d + 1) % 4, B_ = d => (d + 2) % 4;
  const nb = (b, s) => { const k = K(), [dx, dy] = k.DIRS[s]; return Gx().b[k.key(b.x + dx, b.y + dy)]; };
  const sideOf = (b, o) => o ? K().DIRS.findIndex(([dx, dy]) => o.x == b.x + dx && o.y == b.y + dy) : -1;
  const into = (n, b) => { const [dx, dy] = K().DIRS[n.d]; return n.x + dx == b.x && n.y + dy == b.y; };
  // tunnels: an ENTRANCE has another tunnel pointing the same way up to TUN tiles ahead; that one is its EXIT. A chain pairs from the back.
  const ahead = b => { const k = K(), G = Gx(), [dx, dy] = k.DIRS[b.d]; for (let i = 1; i <= TUN_(); i++) { const n = G.b[k.key(b.x + dx*i, b.y + dy*i)]; if (n && n.t == 'tunnel' && n.d == b.d) return [n, i]; } return null; };
  const behind = b => { const k = K(), G = Gx(), [dx, dy] = k.DIRS[b.d]; for (let i = 1; i <= TUN_(); i++) { const n = G.b[k.key(b.x - dx*i, b.y - dy*i)]; if (n && n.t == 'tunnel' && n.d == b.d) return n; } return null; };
  const isExit = (b, depth = 0) => { const p = behind(b); return !!p && depth < 40 && !isExit(p, depth + 1); };
  const pairOf = b => isExit(b) ? null : ahead(b);
  CX.tunnelPair = pairOf; CX.tunnelExit = isExit;
  // 31v BUG FIX (Jonah: "splitter broken", a machine at its side): a Splitter takes things in from ANY side. From behind it splits left and right (as before);
  // from another side it sends them out of the other sides it can (left, right, front), in turn.
  const splitOuts = (b, f) => (f == B_(b.d) || f == null || f < 0) ? (b.sv == 3 ? [L_(b.d), R_(b.d), b.d] : [L_(b.d), R_(b.d)]) : [L_(b.d), R_(b.d), b.d].filter(o => o != f);   /* 32b: b.sv == 3 = "Front and sides" (cog-crafts.js card) */
  // Multifunnel: b.io = what each side does, by compass side [right, down, left, up]: 'i' in, 'o' out, 'x' closed. New ones send out the way they face and take in from the other three.
  const io = b => b.io || (b.io = [0, 1, 2, 3].map(sd => sd == b.d ? 'o' : 'i'));
  const ioSides = (b, m) => io(b).map((v, sd) => v == m ? sd : -1).filter(sd => sd >= 0);
  const ins = b => b.t == 'funnel' ? ioSides(b, 'i') : b.t == 'split' ? [0, 1, 2, 3] : b.t == 'merge' ? [B_(b.d), L_(b.d), R_(b.d)] : b.t == 'tunnel' ? (pairOf(b) ? [B_(b.d)] : []) : [B_(b.d)];
  const outs = b => b.t == 'funnel' ? ioSides(b, 'o') : b.t == 'tunnel' ? (isExit(b) ? [b.d] : []) : b.t == 'split' ? [L_(b.d), R_(b.d), b.d] : b.t == 'merge' ? [b.d] : b.t == 'filt' ? [L_(b.d), b.d] : b.t == 'sort' ? [L_(b.d), b.d, R_(b.d)] : b.t == 'arm' ? [b.d] : [];
  CX.isLog = n => LOG.has(n.t) || n.t == 'chest' || n.t == 'bin';
  const isMach = n => n.t == 'gath' || !!(K().BD[n.t] && K().BD[n.t].rec);
  const pick = b => b.f || (b.f = []);
  const slots = b => b.s || (b.s = [null, null, null]);   // sorter: [left, straight, right]
  const now = () => K().now();
  // would n take an item from b right now? (no side effects; for the Splitter's choice)
  const free = (n, b) => { if (!n) return false; if (n.t == 'belt') return !into(n, b) && !n.items.some(it => it.p < .5); if (LOG.has(n.t)) return ins(n).includes(sideOf(n, b)) && !(n.q || []).some(it => it.p < .5); if (n.t == 'arm') return false; return true; };
  // where an item with key k goes in a Filter Splitter / Sorter (a side), or -1 if it may not come in
  const route = (b, k) => { if (b.t == 'filt') return pick(b).includes(k) ? L_(b.d) : b.d;
    if (b.t == 'sort') { const s = slots(b), sd = [L_(b.d), b.d, R_(b.d)], i = s.indexOf(k); if (i >= 0) return sd[i]; for (const j of [1, 0, 2]) if (!s[j]) return sd[j]; return -1; }
    if (b.t == 'merge' || b.t == 'tunnel') return b.d; return null; };
  CX.accept = (b, k, from) => { if (b.t == 'arm') return false;
    if (b.t == 'chest') { b.st = b.st || {}; const f = pick(b); if (f.length && !f.includes(k)) return false; if (!b.inf && !(CX.rs && CX.rs('endless')) && Object.values(b.st).reduce((a, v) => a + v, 0) >= CHEST_()) return false; b.st[k] = (b.st[k] || 0) + 1; return true; }
    if (b.t == 'bin') { if (from && isMach(from)) return false; b.n = (b.n || 0) + 1; b.nk = b.nk || {}; b.nk[k] = (b.nk[k] || 0) + 1; return true; }
    if (!LOG.has(b.t)) return null; let f = sideOf(b, from);
    // 32h (Jonah: Sorter "not working", fed from its side): a Filter Splitter or Sorter that is fed from the wrong side, with nothing coming in at its back, turns itself to face that belt (left / straight / right are then counted from the way things travel)
    if ((b.t == 'filt' || b.t == 'sort') && f >= 0 && f != B_(b.d) && from && (from.t == 'belt' ? into(from, b) : true)) { const bk = nb(b, B_(b.d)); if (!(bk && (bk.t == 'belt' ? into(bk, b) : LOG.has(bk.t) ? feeds(bk, b) : isMach(bk))) && !(b.q && b.q.length)) { b.d = B_(f); } }
    if (!ins(b).includes(f)) return false; b.q = b.q || [];
    if (b.t == 'split' && f != B_(b.d)) { const bk = nb(b, B_(b.d)); if (bk && (bk.t == 'belt' ? into(bk, b) : LOG.has(bk.t) ? feeds(bk, b) : isMach(bk))) return false; }   /* 31v: side input only when nothing feeds it from behind, so splitters that already work never change */
    if (b.q.some(it => it.p < .5)) { if (b.t == 'merge') { b.w = b.w || {}; b.w[f] = now(); } return false; }
    if (b.t == 'merge') { b.w = b.w || {}; const t = now(); const main = b.pm == null ? -1 : [B_(b.d), L_(b.d), R_(b.d)][b.pm]; if (main >= 0 && f != main && b.w[main] && t - b.w[main] < .35) { b.w[f] = t; return false; }   /* 31n: priority side first; the others only when it has nothing waiting (overflow) */
      if (main < 0 && f == b.lastIn && Object.entries(b.w).some(([s, tm]) => +s != f && t - tm < .35)) { b.w[f] = t; return false; } b.lastIn = f; delete b.w[f]; b.nIn = b.nIn || {}; b.nIn[f] = (b.nIn[f] || 0) + 1; }
    if (b.t == 'funnel' && !outs(b).length) { b.why = 'No side is set to OUT'; b.whyT = now(); return false; }
    const o = route(b, k); if (o === -1) { b.why = 'Every side is set, so ' + K().IT[k].n.toLowerCase() + ' has nowhere to go'; b.whyT = now(); return false; }
    b.q.push({k, p:0, f, o:o == null ? -1 : o}); return true; };
  const blocked = (n, b) => !n || n.t == 'arm' || (n.t == 'belt' ? into(n, b) || n.items.some(it => it.p >= 1) : true);
  const count = (b, o) => { b.nOut = b.nOut || {}; b.nOut[o] = (b.nOut[o] || 0) + 1; };
  // what the Picker Arm can lift from the thing behind it
  const lift = (src, want) => { if (!src) return null; const ok = k => !want.length || want.includes(k);
    if (src.out && src.out.length && src.t != 'belt') { const i = src.out.findIndex(ok); if (i >= 0) return src.out.splice(i, 1)[0]; }
    if (src.t == 'belt') { let best = -1; src.items.forEach((it, i) => { if (it.p >= .35 && ok(it.k) && (best < 0 || it.p > src.items[best].p)) best = i; }); if (best >= 0) return src.items.splice(best, 1)[0].k; }
    if (src.t == 'chest' && src.st) { const q = Object.keys(src.st).find(q => src.st[q] > 0 && ok(q)); if (q) { if (!--src.st[q]) delete src.st[q]; return q; } }
    if (LOG.has(src.t) && src.q) { const i = src.q.findIndex(it => ok(it.k)); if (i >= 0) return src.q.splice(i, 1)[0].k; }
    return null; };
  const ARM_T = [1.2, .85, .6];
  CX.step = (dt, list) => { const k = K();
    for (const b of list) {
      if (LOG.has(b.t)) { const q = b.q || (b.q = []);
        if (b.t == 'tunnel' && b.tq && b.tq.length) { for (const it of b.tq) it.t -= dt; if (b.tq[0].t <= 0 && !q.some(it => it.p < .5)) { const it = b.tq.shift(); q.push({k:it.k, p:0, f:B_(b.d), o:b.d}); } }   /* an exit: things come up out of the ground */
        q.sort((a, c) => c.p - a.p); let lim = 1;
        for (let i = 0; i < q.length; i++) { const it = q[i]; it.p = Math.min(it.p + SP*dt, lim);
          if (b.t == 'split' && it.o < 0 && it.p >= .5 && ((it.f != null && it.f >= 0 && it.f != B_(b.d)) || b.sv == 3)) { const os = splitOuts(b, it.f).filter(o => { const n = nb(b, o); return n && !feeds(n, b); }); if (os.length) { b.alt = ((b.alt | 0) + 1) % os.length; const start = b.alt; let pick2 = os[start]; for (let j = 0; j < os.length; j++) { const o = os[(start + j) % os.length]; if (free(nb(b, o), b)) { pick2 = o; break; } } it.o = pick2; } else it.o = b.d; }
          if (b.t == 'split' && it.o < 0 && it.p >= .5) { const l = L_(b.d), r = R_(b.d), pref = b.pm == 'L' ? l : b.pm == 'R' ? r : b.alt ? r : l, oth = pref == l ? r : l; it.o = b.pm || free(nb(b, pref), b) || !free(nb(b, oth), b) ? pref : oth; if (!b.pm) b.alt = it.o == l ? 1 : 0; }   /* b.pm: a priority side; the other side only gets the overflow */
          if (b.t == 'funnel' && it.o < 0 && it.p >= .5) { const os = outs(b); if (os.length) { b.alt = ((b.alt | 0) + 1) % os.length; let pick2 = os[b.alt]; for (let j = 0; j < os.length; j++) { const o = os[(b.alt + j) % os.length]; if (free(nb(b, o), b)) { pick2 = o; b.alt = (b.alt + j) % os.length; break; } } it.o = pick2; } }   /* OUT sides in turn, skipping one that is backed up */
          if (it.p >= 1 && i == 0 && b.t == 'tunnel' && !isExit(b)) { const pr = ahead(b); if (pr && (pr[0].tq = pr[0].tq || []).length < 6) { pr[0].tq.push({k:it.k, t:pr[1]*.15}); q.splice(i, 1); i--; b.moved = (b.moved || 0) + 1; lim = 1; continue; } lim = it.p - .5; continue; }   /* an entrance: down into the tunnel */
          if (it.p >= 1 && i == 0) { let o = it.o < 0 ? b.d : it.o, n = nb(b, o); const go = n2 => n2 && !(n2.t == 'belt' && into(n2, b)) && !(n2.t == 'arm') && k.accept(n2, it.k, b);
            let done = go(n); if (!done && b.t == 'split' && ((it.f != null && it.f >= 0 && it.f != B_(b.d)) || b.sv == 3)) { for (const o2 of splitOuts(b, it.f)) { if (o2 == o) continue; const n2 = nb(b, o2); if (n2 && !feeds(n2, b) && go(n2)) { done = true; o = o2; break; } } }
            else if (!done && b.t == 'funnel') { if (!outs(b).includes(o)) it.o = -1; for (const o2 of outs(b)) { if (o2 == o) continue; if (go(nb(b, o2))) { done = true; o = o2; break; } } }
            else if (!done && b.t == 'split' && (!b.pm || blocked(n, b))) {   /* with a priority side, overflow only when that side is really backed up */ const o2 = o == L_(b.d) ? R_(b.d) : L_(b.d); if (go(nb(b, o2))) { done = true; o = o2; } }
            if (done) { q.splice(i, 1); i--; count(b, o); if (b.t == 'filt' && o == L_(b.d)) b.nL = (b.nL || 0) + 1; lim = 1; continue; } }
          lim = it.p - .5; } }
      else if (b.t == 'arm') { const T = ARM_T[Math.min(2, (b.mk || 1) - 1)]/(CX.rs && CX.rs('hands') ? 1.3 : 1)/(CX.armMul ? CX.armMul() : 1);
        if (!b.h) { if (b.p < .5) b.p = Math.min(.5, b.p + dt/T); else { const got = lift(nb(b, B_(b.d)), pick(b)); if (got) { b.h = got; } } }
        else { if (b.p < 1) b.p = Math.min(1, b.p + dt/T); else { const n = nb(b, b.d); if (n && n.t != 'arm' && !(n.t == 'belt' && into(n, b)) && k.accept(n, b.h, b)) { b.moved = (b.moved || 0) + 1; if (pick(b).length) b.movedF = (b.movedF || 0) + 1; b.h = null; b.p = 0; } } } } } };
  // ---------- drawing ----------
  const BELT_COL = ['rgba(255,220,120,.6)', 'rgba(120,210,255,.75)', 'rgba(255,120,170,.85)'];
  // which side feeds a belt: the side it is fed from when only a side feeds it (a turn), else -1 (straight)
  const feeds = (n, b) => { if (!n) return false; if (n.t == 'belt' || n.t == 'arm') return into(n, b); if (LOG.has(n.t)) return outs(n).includes(sideOf(n, b)); return false; };
  const turnOf = b => { if (feeds(nb(b, B_(b.d)), b)) return -1; let s = -1, c = 0; for (const x of [L_(b.d), R_(b.d)]) if (feeds(nb(b, x), b)) { s = x; c++; } return c == 1 ? s : -1; };
  CX.turnOf = turnOf;
  const tile = (x, y, ts, g, k) => { g.fillStyle = '#4a4650'; k.rr(x + 2, y + 2, ts - 4, ts - 4, 6); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 2; g.stroke(); };
  // 39r: Jonah's painted splitter, merger, sorter, tunnel, chest, bin and Multifunnel (new-art.js). The ones with a front are turned; arrows, marks and numbers go on top.
  const pic = (g, t, x, y, s) => { const A = window.WLArt; return !!(A && A.COG[t] && A.draw(g, 'cog', A.COG[t], x, y, s)); };
  const arrow = (g, cx, cy, sd, ts, c) => { g.save(); g.translate(cx, cy); g.rotate(sd*Math.PI/2); g.fillStyle = c; g.strokeStyle = '#121313'; g.lineWidth = 1; g.beginPath(); g.moveTo(ts*.5, 0); g.lineTo(ts*.37, -ts*.1); g.lineTo(ts*.37, ts*.1); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  CX.drawB = (b, x, y, t) => { const k = K(), g = k.g, ts = k.ts, cx = x + ts/2, cy = y + ts/2, D = k.DIRS;
    if (b.t == 'belt') { const s = turnOf(b), m = Math.min(2, (b.mk || 1) - 1), off = ((t*k.BELT_SP*(CX.beltSp ? CX.beltSp(b) : 1)) % (1/3)), LK = (CX.beltLook && CX.beltLook(b)) || {};   /* 32t: skins (cog-skins.js) change the bed and arrow colours */
      const BED = LK.bed || '#4a4650', CHV = LK.chev || BELT_COL[m]; if (LK.glow) { g.shadowColor = LK.glow; g.shadowBlur = 8; }
      g.strokeStyle = CHV; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round';
      if (s < 0) { g.fillStyle = BED; k.rr(x + 2, y + 2, ts - 4, ts - 4, 5); g.fill(); g.save(); g.translate(cx, cy); g.rotate(b.d*Math.PI/2); if (LK.deco) LK.deco(g, ts);
        for (let j = -1; j < 3; j++) { const ax = -ts/2 + (j/3 + off)*ts; if (ax < -ts/2 + 4 || ax > ts/2 - 4) continue; g.beginPath(); g.moveTo(ax - 4, -6); g.lineTo(ax + 2, 0); g.lineTo(ax - 4, 6); g.stroke(); } g.restore(); }
      else { const ccx = cx + (D[s][0] + D[b.d][0])*ts/2, ccy = cy + (D[s][1] + D[b.d][1])*ts/2, a0 = Math.atan2(cy + D[s][1]*ts/2 - ccy, cx + D[s][0]*ts/2 - ccx), a1 = Math.atan2(cy + D[b.d][1]*ts/2 - ccy, cx + D[b.d][0]*ts/2 - ccx);
        let da = a1 - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        g.save(); g.beginPath(); g.rect(x, y, ts, ts); g.clip(); g.strokeStyle = BED; g.lineWidth = ts - 4; g.lineCap = 'butt'; g.beginPath(); g.arc(ccx, ccy, ts/2, a0, a0 + da, da < 0); g.stroke();
        g.strokeStyle = CHV; g.lineWidth = 2; g.lineCap = 'round';
        for (let j = 0; j < 3; j++) { const u = j/3 + off; if (u < .08 || u > .92) continue; const a = a0 + da*u, px = ccx + Math.cos(a)*ts/2, py = ccy + Math.sin(a)*ts/2, dir = a + Math.sign(da)*Math.PI/2; g.save(); g.translate(px, py); g.rotate(dir); g.beginPath(); g.moveTo(-4, -6); g.lineTo(2, 0); g.lineTo(-4, 6); g.stroke(); g.restore(); }
        g.restore(); }
      g.shadowBlur = 0; return true; }
    if (b.t == 'funnel') { const m = io(b); if (!pic(g, 'funnel', cx, cy, ts*1.04)) { tile(x, y, ts, g, k); circ2(g, cx, cy, ts*.15, '#2a2630', '#C9A24A'); } g.lineCap = 'round'; g.lineJoin = 'round';
      for (let sd = 0; sd < 4; sd++) { if (m[sd] == 'x') continue; const out = m[sd] == 'o'; g.save(); g.translate(cx, cy); g.rotate(sd*Math.PI/2); g.strokeStyle = out ? '#F2A23A' : '#7FD6A8'; g.lineWidth = Math.max(2, ts*.08); g.beginPath(); g.moveTo(ts*.17, 0); g.lineTo(ts*.4, 0); g.stroke();
        g.fillStyle = out ? '#F2A23A' : '#7FD6A8'; g.beginPath(); if (out) { g.moveTo(ts*.45, 0); g.lineTo(ts*.31, -ts*.1); g.lineTo(ts*.31, ts*.1); } else { g.moveTo(ts*.2, 0); g.lineTo(ts*.34, -ts*.1); g.lineTo(ts*.34, ts*.1); } g.closePath(); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1; g.stroke(); g.restore(); }
      if (b.why && now() - (b.whyT || 0) < 1.5) { g.fillStyle = '#ff4539'; g.font = '900 ' + Math.round(ts*.42) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('!', x + ts - 7, y + ts*.4); }
      return true; }
    if (LOG.has(b.t)) { g.save(); g.translate(cx, cy); if (b.t != 'tunnel') g.rotate(b.d*Math.PI/2 + Math.PI/2); const art = pic(g, b.t, 0, 0, ts*1.04); g.restore(); if (!art) tile(x, y, ts, g, k); g.save(); g.translate(cx, cy); g.rotate(b.d*Math.PI/2); g.lineCap = 'round'; g.lineJoin = 'round';
      const brass = '#C9A24A', dark = '#2a2630'; g.strokeStyle = brass; g.lineWidth = Math.max(2, ts*.08);
      if (art && b.t != 'tunnel') ; else if (b.t == 'split' || b.t == 'filt') { g.beginPath(); g.moveTo(-ts*.38, 0); g.lineTo(-ts*.05, 0); g.lineTo(-ts*.05, -ts*.32); g.moveTo(-ts*.05, 0); g.lineTo(-ts*.05, ts*.32); if (b.t == 'filt') { g.moveTo(-ts*.05, 0); g.lineTo(ts*.38, 0); } g.stroke();
        if (b.t == 'filt') { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(ts*.08, j*ts*.06 - ts*.14); g.lineTo(ts*.22, j*ts*.06 - ts*.14); g.stroke(); } } }
      else if (b.t == 'merge') { g.beginPath(); g.moveTo(-ts*.36, -ts*.3); g.lineTo(ts*.05, 0); g.lineTo(-ts*.36, ts*.3); g.moveTo(-ts*.38, 0); g.lineTo(ts*.38, 0); g.stroke(); }
      else if (b.t == 'tunnel') { const ex = isExit(b), pr = !ex && pairOf(b); if (!art) { g.fillStyle = '#5a4a3a'; g.beginPath(); g.arc(ex ? -ts*.1 : ts*.1, 0, ts*.3, ex ? -Math.PI/2 : Math.PI/2, ex ? Math.PI/2 : Math.PI*1.5, ex ? false : true); g.closePath(); g.fill(); g.fillStyle = '#121313'; g.beginPath(); g.arc(ex ? -ts*.1 : ts*.1, 0, ts*.18, ex ? -Math.PI/2 : Math.PI/2, ex ? Math.PI/2 : Math.PI*1.5, ex ? false : true); g.closePath(); g.fill(); } if (!ex && !pr) { g.restore(); g.fillStyle = '#ff4539'; g.font = '900 ' + Math.round(ts*.42) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('!', x + ts - 7, y + ts*.4); return true; } }
      else if (b.t == 'sort') { g.beginPath(); g.moveTo(-ts*.38, 0); g.lineTo(0, 0); g.lineTo(0, -ts*.32); g.moveTo(0, 0); g.lineTo(0, ts*.32); g.moveTo(0, 0); g.lineTo(ts*.38, 0); g.stroke(); circ2(g, 0, 0, ts*.1, dark, brass); }
      // the arrow out the front
      if (!art) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(ts*.42, 0); g.lineTo(ts*.3, -ts*.08); g.lineTo(ts*.3, ts*.08); g.closePath(); g.fill(); } g.restore();
      if (art) { if (b.t == 'tunnel') arrow(g, cx, cy, b.d, ts, isExit(b) ? '#F2A23A' : '#7FD6A8'); else outs(b).forEach(sd => arrow(g, cx, cy, sd, ts, '#F2A23A')); }   /* tunnels: green = goes down here, orange = comes out here */
      // the items each side is set to (small icons by that side)
      const marks = b.t == 'filt' ? pick(b).map(q => [L_(b.d), q]) : b.t == 'sort' ? slots(b).map((q, i) => [[L_(b.d), b.d, R_(b.d)][i], q]).filter(z => z[1]) : [];
      const per = {}; for (const [sd, q] of marks) { const j = per[sd] = (per[sd] || 0) + 1; const px = cx + D[sd][0]*ts*.3 + (D[sd][1] ? (j - 2)*ts*.2 : 0), py = cy + D[sd][1]*ts*.3 + (D[sd][0] ? (j - 2)*ts*.2 : 0); circ2(g, px, py, ts*.13, '#EDE9D8', '#121313'); k.item(q, px, py, ts*.08); }
      if (b.why && now() - (b.whyT || 0) < 1.5) { g.fillStyle = '#ff4539'; g.font = '900 ' + Math.round(ts*.42) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('!', x + ts - 7, y + ts*.4); }
      return true; }
    if (b.t == 'chest') { const art = pic(g, 'chest', cx, cy, ts*1.04); if (art && (b.inf || (CX.rs && CX.rs('endless')))) { g.strokeStyle = '#E8C25A'; g.lineWidth = 3; k.rr(x + 2, y + 2, ts - 4, ts - 4, 7); g.stroke(); } if (!art) { tile(x, y, ts, g, k); if (b.inf || (CX.rs && CX.rs('endless'))) { g.fillStyle = '#E8C25A'; k.rr(x + ts*.1, y + ts*.14, ts*.8, ts*.68, 6); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; k.rr(x + ts*.1, y + ts*.14, ts*.8, ts*.68, 6); g.stroke(); } g.fillStyle = '#8a5a32'; k.rr(x + ts*.18, y + ts*.3, ts*.64, ts*.44, 4); g.fill(); g.fillStyle = '#a86e3e'; k.rr(x + ts*.18, y + ts*.22, ts*.64, ts*.16, 4); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; k.rr(x + ts*.18, y + ts*.22, ts*.64, ts*.52, 4); g.stroke(); g.fillStyle = '#E8C25A'; g.fillRect(x + ts*.45, y + ts*.34, ts*.1, ts*.1); }
      const n = Object.values(b.st || {}).reduce((a, v) => a + v, 0); if (n) { g.font = '900 ' + Math.max(8, Math.round(ts*.22)) + 'px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; if (art) { g.strokeStyle = 'rgba(18,19,19,.9)'; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeText(n, x + ts/2, y + ts*.95); } g.fillStyle = art ? '#ffffff' : 'rgba(18,19,19,.8)'; g.fillText(n, x + ts/2, y + ts*.95); } if (pick(b)[0]) { circ2(g, x + ts*.82, y + ts*.18, ts*.12, '#EDE9D8', '#121313'); k.item(pick(b)[0], x + ts*.82, y + ts*.18, ts*.07); } return true; }
    if (b.t == 'bin' && pic(g, 'bin', cx, cy, ts*1.02)) return true;
    if (b.t == 'bin') { tile(x, y, ts, g, k); g.fillStyle = '#5a5a60'; g.beginPath(); g.moveTo(x + ts*.26, y + ts*.3); g.lineTo(x + ts*.74, y + ts*.3); g.lineTo(x + ts*.68, y + ts*.8); g.lineTo(x + ts*.32, y + ts*.8); g.closePath(); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#7a7a80'; g.fillRect(x + ts*.22, y + ts*.22, ts*.56, ts*.08); g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x + ts*.42, y + ts*.38); g.lineTo(x + ts*.42, y + ts*.72); g.moveTo(x + ts*.58, y + ts*.38); g.lineTo(x + ts*.58, y + ts*.72); g.stroke(); return true; }
    if (b.t == 'arm') { tile(x, y, ts, g, k); circ2(g, cx, cy, ts*.2, '#6a5a4a', '#121313'); circ2(g, cx, cy, ts*.08, '#C9A24A', '#121313');
      if (pick(b).length) pick(b).forEach((q, i) => { const px = x + ts*.18 + i*ts*.2, py = y + ts*.82; circ2(g, px, py, ts*.1, '#EDE9D8', '#121313'); k.item(q, px, py, ts*.06); });
      return true; }
    return false; };
  function circ2(g, x, y, r, fill, line) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); }
  // where an item is drawn: from the edge it came in at to the edge it leaves by, curving through the middle on a turn
  const posOn = (b, f, o, p, ts, cx, cy) => { const D = K().DIRS, X = D[o]; if (f < 0 || f == B_(o)) return [cx + X[0]*(p - .5)*ts, cy + X[1]*(p - .5)*ts]; const E = D[f], a = (1 - p)*(1 - p), c = p*p; return [cx + (a*E[0] + c*X[0])*ts/2, cy + (a*E[1] + c*X[1])*ts/2]; };
  CX.posOn = posOn;
  CX.over = () => { const k = K(), G = Gx(), g = k.g, ts = k.ts, D = k.DIRS;
    const cw = k.cv ? k.cv.clientWidth : 1e5, ch = k.cv ? k.cv.clientHeight : 1e5;
    for (const b of Object.values(G.b)) { const cx = k.ox + b.x*ts + ts/2, cy = k.oy + b.y*ts + ts/2; if (cx < -ts*2 || cy < -ts*2 || cx > cw + ts*2 || cy > ch + ts*2) continue;   /* 35l: skip what is off screen */
      if (b.t == 'belt') for (const it of b.items) { const f = it.f != null ? it.f : it.e ? D.findIndex(([dx, dy]) => dx == it.e[0] && dy == it.e[1]) : -1, [px, py] = posOn(b, f, b.d, it.p, ts, cx, cy);   /* it.e: items saved by the other chat's 31h build */ k.item(it.k, px, py); }
      else if (LOG.has(b.t) && b.q) for (const it of b.q) { const o = it.o < 0 ? (b.t == 'split' || b.t == 'funnel' ? null : b.d) : it.o; let px, py;
        if (it.p < .5 || o == null) { const E = D[it.f], u = Math.min(1, it.p*2); px = cx + E[0]*(1 - u)*ts/2; py = cy + E[1]*(1 - u)*ts/2; } else { const u = (it.p - .5)*2; px = cx + D[o][0]*u*ts/2; py = cy + D[o][1]*u*ts/2; }
        k.item(it.k, px, py); }
      else if (b.t == 'arm') { const p = b.p || 0, back = B_(b.d), ang0 = Math.atan2(D[b.d][1], D[b.d][0]), angB = ang0 + Math.PI, u = p < .5 ? p*2 : (1 - p)*2, a = ang0 + (angB - ang0)*u*(b.d % 2 ? -1 : 1), L = ts*.48, hx = cx + Math.cos(a)*L, hy = cy + Math.sin(a)*L;
        g.strokeStyle = '#121313'; g.lineWidth = Math.max(5, ts*.16); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = '#C9A24A'; g.lineWidth = Math.max(3, ts*.1); g.beginPath(); g.moveTo(cx, cy); g.lineTo(hx, hy); g.stroke();
        circ2(g, hx, hy, ts*.07, '#8a7a6a', '#121313'); if (b.h) k.item(b.h, hx, hy); void back; } }
    // the dock's level shows on it too
    const dk = Object.values(G.b).find(b => b.t == 'dock'); if (dk && (dk.mk || 1) > 1 && CX.deco) CX.deco(dk, k.ox + dk.x*ts, k.oy + dk.y*ts, k.now()); };
  // ---------- cards for the Move tools ----------
  const grid = (on, chosen, max) => { const k = K(), wrap = k.el('div', {display:'flex', flexWrap:'wrap', gap:'4px', margin:'6px 0'});
    for (const q of Object.keys(k.IT)) { const sel = chosen.includes(q), bt = k.el('button', {border:'2px solid ' + (sel ? '#121313' : '#b8b0a0'), background:sel ? '#D5F367' : '#fff', borderRadius:'10px', padding:'3px', cursor:'pointer', display:'flex', alignItems:'center', gap:'4px', font:'700 12px "Uncut Sans",system-ui,sans-serif', color:'#121313'});
      bt.append(CX.icon(q, 24), k.el('span', null, k.IT[q].n)); bt.dataset.pick = q; bt.title = k.IT[q].n; bt.onclick = () => on(q); wrap.append(bt); } return wrap; };
  CX.cardMore = (b, card) => { const k = K(), el = k.el; if (!LOG.has(b.t) && b.t != 'arm' && b.t != 'chest' && b.t != 'bin') return; const sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}), again = () => { k.save(); CX.card(b); };
    const AR = ['right', 'down', 'left', 'up'], side = s => AR[s];
    if (b.t == 'split') sec.append(el('p', {margin:'4px 0'}, 'Comes in from the ' + side(B_(b.d)) + ', goes out ' + side(L_(b.d)) + ' and ' + side(R_(b.d)) + ' in turn. Sent so far: ' + ((b.nOut || {})[L_(b.d)] || 0) + ' and ' + ((b.nOut || {})[R_(b.d)] || 0) + '.'));
    if (b.t == 'merge') sec.append(el('p', {margin:'4px 0'}, 'Takes in from the ' + side(B_(b.d)) + ', ' + side(L_(b.d)) + ' and ' + side(R_(b.d)) + ', taking turns, and sends it all ' + side(b.d) + '.'));
    const choose = (title, opts, cur, set) => { sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, title)); const row = el('div', {display:'flex', flexWrap:'wrap'}); opts.forEach(([v, txt]) => { const bt = CX.btn(txt, () => { set(v); again(); }, {background:cur == v ? '#121313' : '#fff', color:cur == v ? '#fff' : '#121313', padding:'5px 9px'}); bt.dataset.pm = v == null ? 'even' : v; row.append(bt); }); sec.append(row); };
    if (b.t == 'split') choose('Priority (overflow)', [[null, 'Take turns'], ['L', 'Left first (' + side(L_(b.d)) + ')'], ['R', 'Right first (' + side(R_(b.d)) + ')']], b.pm || null, v => { if (v) b.pm = v; else delete b.pm; });
    if (b.t == 'merge') choose('Priority (the others only fill gaps)', [[null, 'Take turns'], [0, 'Behind first'], [1, 'Left first'], [2, 'Right first']], b.pm == null ? null : b.pm, v => { if (v == null) delete b.pm; else b.pm = v; });
    if (b.t == 'tunnel') sec.append(el('p', {margin:'4px 0'}, isExit(b) ? 'A tunnel EXIT: things come up here and go ' + side(b.d) + '. Moved so far: ' + ((behind(b) || {}).moved || 0) + '.' : pairOf(b) ? 'A tunnel ENTRANCE: things go down here and come up ' + ahead(b)[1] + ' tiles ' + side(b.d) + '.' : 'No exit yet: put another tunnel pointing ' + side(b.d) + ', up to 4 tiles ahead of this one.'));
    if (b.t == 'funnel') { const m = io(b), NM = {i:'IN', o:'OUT', x:'closed'}, COL = {i:'#7FD6A8', o:'#F2A23A', x:'#ddd'}, nIn = ioSides(b, 'i').length, nOut = ioSides(b, 'o').length;
      sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Tap a side to change it: IN, OUT or closed'));
      const g3 = el('div', {display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'4px', margin:'6px 0', maxWidth:'330px'}), cell = sd => { if (sd == null) return el('div'); const bt = CX.btn(AR[sd].toUpperCase() + ': ' + NM[m[sd]], () => { m[sd] = m[sd] == 'i' ? 'o' : m[sd] == 'o' ? 'x' : 'i'; b.q = (b.q || []).filter(it => it.o < 0 || m[it.o] == 'o' || ((it.o = -1), true)); again(); }, {background:COL[m[sd]], color:'#121313', padding:'8px 4px', margin:'0'}); bt.dataset.io = sd; return bt; };
      g3.append(cell(null), cell(3), cell(null), cell(2), el('div', {textAlign:'center', alignSelf:'center', fontWeight:'800'}, 'Multifunnel'), cell(0), cell(null), cell(1), cell(null)); sec.append(g3);
      sec.append(el('p', {margin:'4px 0'}, !nOut ? 'No side is OUT yet, so nothing can come in.' : !nIn ? 'No side is IN yet.' : 'Everything that comes in from ' + ioSides(b, 'i').map(side).join(', ') + ' goes out ' + ioSides(b, 'o').map(side).join(' and ') + (nOut > 1 ? ', in turn (a side that is backed up is skipped).' : '.')));
      const sent = ioSides(b, 'o').map(sd => side(sd) + ' ' + ((b.nOut || {})[sd] || 0)).join(', '); if (sent) sec.append(el('p', {margin:'4px 0', fontSize:'13px'}, 'Sent so far: ' + sent + '.')); }
    if (b.t == 'bin') sec.append(el('p', {margin:'4px 0'}, 'Thrown away so far: ' + (b.n || 0) + '. Only belts, arms and Move tiles feed it, so a machine next to it never empties into it.'));
    if (b.t == 'chest') { const f = pick(b), st = b.st || {}, n = Object.values(st).reduce((a, v) => a + v, 0); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, (b.inf || (CX.rs && CX.rs('endless')) ? 'Inside: ' + n + ' (no limit)' : 'Inside: ' + n + ' of ' + CHEST_())));
      const row = el('div', {display:'flex', flexWrap:'wrap', gap:'6px', margin:'4px 0'}); for (const [q, v] of Object.entries(st)) { const sp = el('span', {display:'flex', alignItems:'center', gap:'2px'}); sp.append(CX.icon(q, 22), el('span', null, String(v))); row.append(sp); } sec.append(row);
      if (n) { const sb = CX.btn('Sell everything inside', () => { let got = 0; const G = Gx(); G.sold = G.sold || {}; for (const [q, v] of Object.entries(st)) { got += v*k.IT[q].v*(CX.sell ? CX.sell(q) : 1); G.sold[q] = (G.sold[q] || 0) + v; G.soldAll = (G.soldAll || 0) + v; } b.st = {}; G.coins += got; G.earned = (G.earned || 0) + got;   /* 31q BUG FIX (Jonah: iron plates in a storage chest were not counted): selling from a chest now counts as sold, for contracts, goals and stats */ k.say('+' + Math.floor(got) + ' coins', 2); again(); }, {background:'#fff'}); sb.dataset.sellChest = '1'; sec.append(sb); }
      sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, 'Only keep: ' + (f.length ? f.map(q => k.IT[q].n).join(', ') : 'anything')));
      sec.append(grid(q => { const i = f.indexOf(q); if (i >= 0) f.splice(i, 1); else if (f.length < 3) f.push(q); else k.say('Up to 3: tap one to take it off first'); again(); }, f)); }
    if (b.t == 'filt') { const f = pick(b); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Goes LEFT (' + side(L_(b.d)) + '): pick up to 3'), el('div', {fontSize:'13px'}, 'Everything else goes straight on (' + side(b.d) + ').'));
      sec.append(grid(q => { const i = f.indexOf(q); if (i >= 0) f.splice(i, 1); else if (f.length < 3) f.push(q); else k.say('Up to 3: tap one to take it off first'); again(); }, f)); }
    if (b.t == 'arm') { const f = pick(b); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Only take: ' + (f.length ? f.map(q => k.IT[q].n).join(', ') : 'anything')), el('div', {fontSize:'13px'}, 'Lifts from behind it (' + side(B_(b.d)) + ') and puts down in front (' + side(b.d) + '). Pick up to 3; with none picked it takes anything. Moved so far: ' + (b.moved || 0) + '.'));
      sec.append(grid(q => { const i = f.indexOf(q); if (i >= 0) f.splice(i, 1); else if (f.length < 3) f.push(q); else k.say('Up to 3: tap one to take it off first'); again(); }, f));
      if (f.length) { const c = CX.btn('Take anything', () => { f.length = 0; again(); }, {background:'#fff'}); c.dataset.clear = '1'; sec.append(c); } }
    if (b.t == 'sort') { const s = slots(b), nm = ['Left (' + side(L_(b.d)) + ')', 'Straight (' + side(b.d) + ')', 'Right (' + side(R_(b.d)) + ')']; b.ui = b.ui == null ? 0 : b.ui;
      sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Pick a side, then the item for it'));
      const row = el('div', {display:'flex', flexWrap:'wrap'}); nm.forEach((n, i) => { const bt = CX.btn(n + ': ' + (s[i] ? k.IT[s[i]].n : 'empty'), () => { b.ui = i; again(); }, {background:b.ui == i ? '#121313' : '#fff', color:b.ui == i ? '#fff' : '#121313'}); bt.dataset.slot = i; row.append(bt); }); sec.append(row);
      sec.append(grid(q => { const j = s.indexOf(q); if (j >= 0 && j != b.ui) s[j] = null; s[b.ui] = s[b.ui] == q ? null : q; again(); }, s[b.ui] ? [s[b.ui]] : []));
      sec.append(el('div', {fontSize:'13px'}, s.every(Boolean) ? 'Every side is set: anything else waits on the belt behind it.' : 'Anything not picked goes out an empty side.')); }
    card.append(sec); };
  CX.placed = b => { if (b && (b.t == 'filt' || b.t == 'sort' || b.t == 'arm' || b.t == 'funnel') && CX.card) CX.card(b); if (b && b.t == 'tunnel') K().say(isExit(b) ? 'Tunnel exit: joined up' : 'Tunnel entrance: put its exit up to 4 tiles ahead, pointing the same way', 2.5); };
  init(); if (!CX.K) { const iv = setInterval(() => { if (CX.K) { clearInterval(iv); init(); } }, 50); }
  const ld = CX.loaded; CX.loaded = G => { init(); if (ld) ld(G); };
})();
