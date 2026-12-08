// THE WILDS · shell (the-wilds.js, part W1, build 25f). Plan: specs/the-wilds.md. Opened from the menu as an extra game (window.WLWilds.open(api)).
// This file: loading the other files, the save (3 slots), the screen, keys and touch buttons, the title, talking, the character page. The world itself is the-wilds-play.js.
// RULES: no tickets, no api.over, nothing from Wilderland, no emojis, typed text is never taken. Escape always saves and leaves. An unreadable save is never overwritten.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {};
  const FILES = ['the-wilds-areas.js', 'the-wilds-areas2.js', 'the-wilds-art.js', 'the-wilds-story.js', 'the-wilds-tiers.js', 'the-wilds-boss.js', 'the-wilds-grid.js', 'the-wilds-play.js', 'music-wilds.js'];
  const VW = 480, VH = 270, FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif', STATS = [['grit', 'Grit', 'one more heart (20 hearts at most)'], ['edge', 'Edge', 'hits 10% harder; past 20, x1.01 each'], ['pace', 'Pace', 'moves 4% faster'], ['wits', 'Wits', '5% more experience (past 20, x1.01 each); a flask sip every 2']];
  let api = null, root = null, cv = null, g = null, raf = 0, last = 0, SC = 2, T = 0, SV = null, SVbad = false, S = null, scr = 'load', panel = null, btns = [], sel = 0, toast = null, ready = false, onKD = null, onKU = null, onRS = null;
  const keys = {};
  const KEY = () => 'wl-wilds-v1:' + ((api && api.profKey && api.profKey()) || 'guest');
  // ---- save ----
  const fresh = () => ({v:1, cur:0, slots:[null, null, null]});
  const load = () => { SVbad = false; let raw = null; try { raw = localStorage.getItem(KEY()); } catch (e) { SVbad = true; SV = fresh(); return; }
    if (raw == null) { SV = fresh(); return; }
    try { const o = JSON.parse(raw); if (!o || !Array.isArray(o.slots)) throw 0; SV = o; while (SV.slots.length < 3) SV.slots.push(null); for (const s of SV.slots) if (s) mig(s); } catch (e) { SVbad = true; SV = fresh(); } };
  // 25s: the copy that follows the account. For each slot the NEWER walk wins (by its save time); the one that loses is kept beside the save, never thrown away.
  const merge = () => { if (SVbad || !api || !api.cloud) return; let c = null; try { c = api.cloud.get(); } catch (e) {} if (!c || !Array.isArray(c.slots)) return; let took = 0; for (let i = 0; i < 3; i++) { const a = SV.slots[i], b2 = c.slots[i]; if (b2 && b2.v && (!a || (b2.t || 0) > (a.t || 0))) { if (a) { try { localStorage.setItem(KEY() + ':older' + i, JSON.stringify(a)); } catch (e) {} } SV.slots[i] = mig(b2); took++; } } if (took) { try { localStorage.setItem(KEY(), JSON.stringify(SV)); } catch (e) {} } return took; };
  let mirT = 0; const mirror = now => { if (SVbad || !SV || !api || !api.cloud) return; if (!now && Date.now() - mirT < 8000) return; mirT = Date.now(); try { let c = null; try { c = api.cloud.get(); } catch (e) {} const out = SV.slots.map((s, i) => s || (c && Array.isArray(c.slots) && c.slots[i]) || null); if (!out.some(s => s)) return; api.cloud.set({v:1, cur:SV.cur, slots:out}); } catch (e) {} };   /* 26r: an empty slot here never wipes a walk in the account copy */   // unreadable: left exactly as it is, and never written over
  const mig = s => { s.st = Object.assign({grit:0, edge:0, pace:0, wits:0}, s.st);
    // RUNAWAY-FIX (27b, Jonah: "get rid of my absurd level ... put me back at 250 with stats all balanced ... make grit 20"): the 26q curve ran away for a few minutes. A walk it pushed past level 2,000 goes back to level 250 with its 498 points laid out evenly: Grit 20, the other three 159 each, 1 to spend. Tier, cinders, fires and everything else are untouched. The old level is kept in fixLvl.
    if (s.lvl > 2000 && !s.fixLvl) { s.fixLvl = s.lvl; s.lvl = 250; s.xp = 0; s.st = {grit:20, edge:159, pace:159, wits:159}; s.pts = 1; } s.seen = s.seen || {}; if (!W.CLASSES || !W.CLASSES[s.cls]) s.cls = s.cls || 'none'; s.lvl = s.lvl || 1; s.xp = s.xp || 0; s.pts = s.pts || 0; s.cin = s.cin || 0; s.at = s.at || {a:'halt', k:'spawn'}; s.abil = s.abil || {}; s.dogN = s.dogN | 0; s.opt = s.opt || {auto:1}; if (!s.opt.autoV) { s.opt.autoV = 1; s.opt.auto = 1; }   /* 26n (Jonah: "auto target on by default t turns it off"): switched on once for every old walk; T still turns it off and that is then kept */ s.tier = s.tier | 0; s.glow = s.glow | 0; s.tq = s.tq || {}; s.fr = s.fr || []; for (const k of (s.tq.f || []).concat(s.at && s.at.k == 'fire' ? [s.at.a + ':' + s.at.id] : [])) if (!s.fr.includes(k)) s.fr.push(k); return s; };
  const save = () => { if (SVbad || !SV) return false; if (S) { S.t = Date.now(); SV.slots[SV.cur] = S; } try { localStorage.setItem(KEY(), JSON.stringify(SV)); mirror(false); return true; } catch (e) { return false; } };
  const newWalk = () => ({v:1, lvl:1, xp:0, pts:0, st:{grit:0, edge:0, pace:0, wits:0}, cls:'none', hp:5, flask:2, cin:0, at:{a:'halt', k:'spawn'}, seen:{}, abil:{}, dogN:0, opt:{auto:1}, tier:0, glow:0, n:0, t:Date.now()});
  // ---- numbers (all proposals) ----
  const maxHp = s => Math.min(20, 5 + s.st.grit + ((W.CLASSES[s.cls] || {}).hearts || 0) + (W.tiers ? W.tiers.hearts(s) : 0));
  // STAT-CURVE (26q, Jonah: "after a certain statpoint make it increase multiplicatively ... otherwise it gets slower and slower"): up to 20 points a stat adds its plain amount per point; past 20, every point multiplies the whole thing by 1.05. Edge and the experience half of Wits use it. Pace stays plain (speed past this would be unplayable).
  const statMul = (n, per) => { n = Math.max(0, n | 0); return n <= 20 ? 1 + per*n : (1 + per*20)*Math.pow(1.01, n - 20); }; W.statMul = statMul;   /* 26z (Jonah: "I want like 1.01x every level still multiplicatively but not too steep"): past 20 points, x1.01 a point, with no end. Edge 200 = x18, Wits 344 = x50. */   /* 26s (Jonah: "1.05^324 ... is insane"): the x1.05 steps stop at 50 points; past 50 each point adds 5% of the 50-point value, so it keeps growing but cannot run away */
  let buyN = 1;
  const flaskMax = s => 2 + Math.floor(s.st.wits/2);
  const need = l => 20 + 14*(l - 1);
  // ---- screen ----
  const fit = () => { if (!cv) return; const iw = window.innerWidth, ih = window.innerHeight, k = Math.min(iw/VW, ih/VH); SC = Math.max(1, Math.min(4, Math.ceil(k*(window.devicePixelRatio || 1)))); cv.width = VW*SC; cv.height = VH*SC; cv.style.width = Math.floor(VW*k) + 'px'; cv.style.height = Math.floor(VH*k) + 'px'; };
  const wrap = (text, w) => { const out = []; let line = ''; for (const word of String(text).split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; };
  const B = (x, y, w, h, label, fn, o) => { o = o || {}; const i = btns.length; btns.push({x, y, w, h, fn}); const on = o.sel || false; g.lineWidth = 1.5; g.strokeStyle = '#1d1a18'; g.fillStyle = o.off ? '#6a625b' : on ? '#f2c84b' : (o.bg || '#d8c9b0'); g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); g.fillStyle = '#1d1a18'; g.font = (o.f || '700 9px ') + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x + w/2, y + h/2 + .5, w - 6); g.textBaseline = 'alphabetic'; return i; };
  const say = (t, s) => { toast = {t, s:s || 2.6}; };
  // ---- talking ---- a panel is {who, text, choices:[{t, fn}], next}
  const talk = p => { panel = Object.assign({k:'talk'}, p); sel = 0; };
  const lines = (who, arr, then) => { let i = 0; const step = () => { if (i >= arr.length) { panel = null; then && then(); return; } const t = arr[i++]; talk({who, text:t, next:step}); }; step(); };
  const closeP = () => { panel = null; };
  // ---- drawing the panels ----
  const drawTalk = () => { const p = panel, y0 = 44;   /* at the top: the people stand in the lower half */ g.fillStyle = 'rgba(29,26,24,.9)'; g.fillRect(12, y0, VW - 24, 84); g.strokeStyle = '#f2c84b'; g.lineWidth = 1.5; g.strokeRect(12, y0, VW - 24, 84);
    g.textAlign = 'left'; g.fillStyle = '#f2c84b'; g.font = '700 9px ' + FONT; g.fillText(p.who || '', 22, y0 + 14); g.fillStyle = '#efe6d6'; g.font = '10px ' + FONT; const L = wrap(p.text, VW - (p.choices ? 190 : 48)); L.slice(0, 5).forEach((l, i) => g.fillText(l, 22, y0 + 29 + i*12));
    if (p.choices) p.choices.forEach((c, i) => B(VW - 160, y0 + 8 + i*24, 140, 20, c.t, () => pick(i), {sel:i == sel}));
    else { g.fillStyle = '#b9a88e'; g.font = '8px ' + FONT; g.textAlign = 'right'; g.fillText('E or tap: next', VW - 22, y0 + 76); btns.push({x:0, y:0, w:VW, h:VH, fn:() => pick(0)}); } };
  const pick = i => { const p = panel; if (!p || p.k != 'talk') return; if (p.choices) { const c = p.choices[i]; if (c) { panel = null; c.fn && c.fn(); } } else if (p.next) p.next(); else panel = null; };
  const drawChar = () => { g.fillStyle = 'rgba(29,26,24,.93)'; g.fillRect(40, 14, VW - 80, VH - 28); g.strokeStyle = '#f2c84b'; g.lineWidth = 1.5; g.strokeRect(40, 14, VW - 80, VH - 28); const C = W.CLASSES[S.cls], x = 56;
    g.textAlign = 'left'; g.fillStyle = '#f2c84b'; g.font = '700 12px ' + FONT; g.fillText('The Walker', x, 34); g.fillStyle = '#efe6d6'; g.font = '10px ' + FONT;
    g.fillText('Level ' + S.lvl + '   ' + S.xp + ' / ' + need(S.lvl) + ' experience', x, 50); g.fillText('Trade: ' + C.n + (S.cls == 'none' ? ' (no trade yet: three teachers wait in Cinder Halt)' : ' (forever)'), x, 64);
    g.fillText('Hearts ' + S.hp + ' / ' + maxHp(S) + '    Flask ' + S.flask + ' / ' + flaskMax(S) + '    Cinders ' + S.cin, x, 78);
    { const TI = W.tiers, t = S.tier | 0; g.fillStyle = '#efe6d6'; g.fillText('Tier: ' + TI.name(t) + ' (' + t + ' of 13)' + (t < 13 ? '    Glow ' + (S.glow | 0) + ' / ' + TI.need(t + 1) + '    G: ' + TI.left(S) + ' to do' : ''), x, 92); g.fillStyle = '#b9a88e'; g.font = '8px ' + FONT; g.fillText('Every tier: +5% damage. Your trade grows at Alloy, Ruby, Lowpre, Anomaly and Electric.', x, 103); g.font = '10px ' + FONT; }
    g.fillStyle = S.pts ? '#f2c84b' : '#b9a88e'; g.fillText(S.pts ? 'Points to spend: ' + S.pts : 'No points to spend. Each level gives 2.', x, 116);
    STATS.forEach((st, i) => { const y = 122 + i*25; g.fillStyle = '#efe6d6'; g.font = '700 10px ' + FONT; g.textAlign = 'left'; g.fillText(st[1] + '  ' + S.st[st[0]], x, y + 13); g.font = '9px ' + FONT; g.fillStyle = '#b9a88e'; g.fillText('each point: ' + st[2], x + 70, y + 13);
      const capped = st[0] == 'grit' && maxHp(S) >= 20;   /* 25q (Jonah): hearts stop at 20, so Grit stops there too and no point is wasted */
      const n = buyN == 'max' ? S.pts : Math.min(buyN, S.pts);
      B(VW - 96, y, 40, 20, capped ? 'MAX' : '+' + Math.max(1, n), () => { let k = buyN == 'max' ? S.pts : Math.min(buyN, S.pts); while (k-- > 0 && S.pts > 0 && !(st[0] == 'grit' && maxHp(S) >= 20)) { S.pts--; S.st[st[0]]++; if (st[0] == 'grit') S.hp = Math.min(maxHp(S), S.hp + 1); } save(); }, {off:!S.pts || capped, sel:sel == i && S.pts > 0 && !capped, f:'700 8px '}); });
    // BUY-N (27b, Jonah: "add an 1x 5x 10x 100x max in stat point spending")
    [1, 5, 10, 100, 'max'].forEach((v, i) => B(VW - 196 + i*34, 105, 32, 14, v == 'max' ? 'Max' : 'x' + v, () => { buyN = v; }, {sel:buyN == v, f:'700 7px '}));
    B(VW/2 - 50, VH - 38, 100, 18, 'Back (C)', closeP); };
  // ---- the map (M), 25w: pick an area on the left, see its layout on the right, tap a fire to go there (Jonah: 'a big map were you can select an area and it shows the layout and you tap on fire') ----
  const ROUTE = ['lot', 'halt', 'road', 'flats', 'shelf', 'wreck', 'mill', 'yard', 'beacon'], VIEWN = {flat:'a street with lanes', side:'a climb', top:'open ground, seen from above', grid:'one square at a time'};
  let mapA = 'halt';
  const fireOpen = (a, f) => (S.fr || []).includes(a + ':' + f.id) || a == 'halt';
  const mapSpots = () => (W.AREAS[mapA].fires || []).filter(f => fireOpen(mapA, f)).map(f => ({a:mapA, id:f.id}));
  const openMap = () => { const here = Object.keys(W.AREAS).find(k => W.AREAS[k] === W.play.area()); mapA = ROUTE.includes(here) ? here : here == 'room' ? 'lot' : 'beacon'; sel = 0; };
  const drawMap = () => { g.fillStyle = 'rgba(29,26,24,.95)'; g.fillRect(6, 6, VW - 12, VH - 12); g.strokeStyle = '#f2c84b'; g.lineWidth = 1.5; g.strokeRect(6, 6, VW - 12, VH - 12); g.textAlign = 'left'; g.fillStyle = '#f2c84b'; g.font = '800 11px ' + FONT; g.fillText('MAP OF THE LOWMARCH', 14, 22);
    ROUTE.forEach((a, i) => B(12, 26 + i*23, 112, 20, W.AREAS[a].n.replace('The Last Beacon: the courtyard', 'The Last Beacon'), () => { mapA = a; sel = 0; }, {sel:a == mapA, f:'700 8px '}));
    const A2 = W.AREAS[mapA], bx = 134, by = 30, bw = 332, bh = 178, mw = A2.view == 'grid' ? A2.map[0].length*30 : A2.w, mh = A2.view == 'grid' ? A2.map.length*30 : A2.h, k = Math.min(bw/mw, bh/mh), ox = bx + (bw - mw*k)/2, oy = by + (bh - mh*k)/2, X = x => ox + x*k, Y = y => oy + y*k, LY = l => A2.view == 'flat' ? W.LANES[l == null ? 1 : l] : 0;
    g.fillStyle = '#3d3631'; g.fillRect(bx, by, bw, bh); g.fillStyle = A2.view == 'top' ? '#a89c7a' : A2.view == 'grid' ? '#857560' : '#6f6a66'; g.fillRect(ox, oy, mw*k, mh*k); g.fillStyle = '#4a4541';
    if (A2.view == 'grid') A2.map.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] == '#') g.fillRect(X(x*30), Y(y*30), 30*k + .5, 30*k + .5); });
    else if (A2.view == 'flat') { g.fillStyle = '#7d7268'; g.fillRect(ox, Y(150), mw*k, (mh - 150)*k); g.strokeStyle = 'rgba(29,26,24,.4)'; g.lineWidth = 1; for (const y of [188, 216, 244]) { g.beginPath(); g.moveTo(ox, Y(y)); g.lineTo(ox + mw*k, Y(y)); g.stroke(); } }
    else { for (const b2 of A2.solids || []) g.fillRect(X(b2[0]), Y(b2[1] - (A2.view == 'top' ? 8 : 0)), Math.max(2, b2[2]*k), Math.max(2, (b2[3] + (A2.view == 'top' ? 8 : 0))*k)); g.fillStyle = '#8a6a4a'; for (const p2 of A2.planks || []) g.fillRect(X(p2[0]), Y(p2[1]), p2[2]*k, 2); for (const m of A2.movers || []) g.fillRect(X(m.x), Y(m.y), m.w*k, 2); g.fillStyle = '#6f7a78'; for (const p2 of A2.pools || []) g.fillRect(X(p2[0]), Y(p2[1]), p2[2]*k, p2[3]*k); }
    g.strokeStyle = '#b9a88e'; g.lineWidth = 1; g.strokeRect(ox + .5, oy + .5, mw*k - 1, mh*k - 1);
    const pos = o => o.gx != null ? [X(o.gx*30 + 15), Y(o.gy*30 + 15)] : [X(o.x), Y(o.y == null ? LY(o.lane) : o.y)];
    g.font = '7px ' + FONT; g.textAlign = 'center'; for (const q of A2.gates || []) { const [x, y] = pos(q); g.fillStyle = '#b9a88e'; g.fillRect(x - 3, y - 8, 6, 8); g.fillStyle = '#efe6d6'; g.fillText('to ' + q.label.replace('The Last Beacon: the courtyard', 'the Beacon'), Math.max(bx + 34, Math.min(bx + bw - 34, x)), Math.max(by + 9, y - 11)); }
    let n = 0; (A2.fires || []).forEach((f, i) => { const [x, y] = pos(f), open = fireOpen(mapA, f); if (open) { const mine = n++; B(x - 17, y - 9, 34, 18, 'FIRE', () => { closeP(); W.play.warp(mapA, f.id); }, {sel:sel == mine, f:'800 8px '}); } else { g.fillStyle = '#5a4c40'; g.fillRect(x - 17, y - 9, 34, 18); g.fillStyle = '#b9a88e'; g.font = '7px ' + FONT; g.fillText('fire?', x, y + 3); } });
    if (W.AREAS[mapA] === W.play.area() && W.play.pos) { const q = W.play.pos(), x = X(q.x), y = Y(q.y); g.fillStyle = '#c8553a'; g.fillRect(x - 3, y - 7, 6, 7); g.strokeStyle = '#1d1a18'; g.strokeRect(x - 3, y - 7, 6, 7); g.fillStyle = '#efe6d6'; g.font = '700 7px ' + FONT; g.fillText('you', x, y - 10); }
    g.textAlign = 'left'; g.fillStyle = '#efe6d6'; g.font = '700 9px ' + FONT; g.fillText(A2.n, bx, 222); g.fillStyle = '#b9a88e'; g.font = '8px ' + FONT; g.fillText((A2.boss ? 'Aurel waits here. ' : '') + (VIEWN[A2.view] || '') + '.  ' + (n ? 'Tap a gold FIRE to go there.' : (A2.fires || []).length ? 'Rest at its fire first, then you can come back here.' : 'No fire here.'), bx, 234);
    g.fillText('Arrows: area up and down, fire left and right. E: go.', bx, 246); B(12, VH - 38, 112, 22, 'Back (M)', closeP); };
  const drawTitle = () => { const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#4a4744'); gr.addColorStop(1, '#8a7a66'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = 'rgba(29,26,24,.3)'; for (let i = 0; i < 8; i++) g.fillRect(20 + i*62, 150 - (i*37) % 50, 30, 200);
    g.save(); g.translate(VW/2, 86); g.scale(1.6, 1.6); W.art.lamp(g, T); W.art.person(g, 'none', T, false, 0); g.restore();
    g.textAlign = 'center'; g.fillStyle = '#f2c84b'; g.font = '800 26px ' + FONT; g.fillText('THE WILDS', VW/2, 34); g.fillStyle = '#efe6d6'; g.font = '9px ' + FONT; g.fillText('The Last Lamp', VW/2, 47);
    if (!SVbad && elsewhere) { g.fillStyle = '#f2c84b'; g.font = '700 10px ' + FONT; g.textAlign = 'center'; wrap('Your walks are saved with your account, and it has not finished signing in yet. They will appear here by themselves. Nothing is lost. Please do not start a new walk.' + (begin.ok ? ' (Press again to start one anyway.)' : ''), 400).forEach((l, i) => g.fillText(l, VW/2, 126 + i*13)); }
    if (SVbad) { g.fillStyle = '#f2c84b'; g.font = '700 10px ' + FONT; wrap('Your saved walks could not be read just now. Nothing has been changed or deleted. Leave and open The Wilds again to try once more.', 380).forEach((l, i) => g.fillText(l, VW/2, 130 + i*14)); }
    else SV.slots.forEach((s, i) => { const x = 36 + i*140, y = 112; B(x, y, 128, 92, '', () => begin(i), {sel:i == sel, bg:'#b9a88e'}); g.fillStyle = '#1d1a18'; g.textAlign = 'center'; g.font = '700 10px ' + FONT; g.fillText('Walk ' + (i + 1), x + 64, y + 16); g.font = '9px ' + FONT;
      if (s) { g.fillText('Level ' + s.lvl + ' ' + ((W.CLASSES[s.cls] || {}).n || 'Walker'), x + 64, y + 36); g.fillText((W.AREAS[s.at.a] || {}).n || '', x + 64, y + 50); g.fillText(Math.floor((s.n || 0)/60) + ' min walked', x + 64, y + 64); g.font = '700 9px ' + FONT; g.fillText('Continue', x + 64, y + 82); } else { g.fillText('Empty', x + 64, y + 44); g.font = '700 9px ' + FONT; g.fillText('Start a new walk', x + 64, y + 82); } });
    g.fillStyle = '#efe6d6'; g.font = '8px ' + FONT; g.textAlign = 'center'; g.fillText('Move: A D or arrows   Jump: Space   Hit: F   Talk and rest: E   Flask: Q   Auto: T   Tiers: G   Map: M   You: C   Leave: Esc', VW/2, 226);
    B(VW/2 - 46, 238, 92, 20, 'Leave', leave); };
  const begin = i => { if (SVbad) return; if (elsewhere && allEmpty() && !begin.ok) { begin.ok = 1; return; }   /* 26r: one extra press before a new walk is started while the account's walks have not arrived */
    SV.cur = i; S = SV.slots[i] ? mig(SV.slots[i]) : newWalk(); S.hp = Math.max(1, Math.min(S.hp || 1, maxHp(S))); save(); scr = 'play'; panel = null; W.play.enter(S); if (!S.seen.start) { S.seen.start = 1; say('Oda Venn is by the fire. Walk to her and press E.', 5); } };
  // ---- the loop ----
  // LATE-SIGN-IN (26r, Jonah's walks showed "Empty"): walks are saved under the account's key. Opened in the first seconds after a reload, before the account had signed in, the Wilds looked under the signed-out key and found nothing. The walks were never touched. Now the title screen looks again whenever the key changes (and keeps asking the account copy while every slot is empty).
  let LK = '', lkT = 0, elsewhere = false; const allEmpty = () => !SV || !SV.slots.some(s => s);
  const recheck = dt => { lkT += dt; if (lkT < .5) return; lkT = 0; if (api.liveKey && api.rebind && api.liveKey() != api.profKey()) api.rebind();   /* 26t: only here, on the title screen, does the game move to the signed-in key */
    const k = KEY(); if (k != LK) { LK = k; load(); merge(); sel = SV.cur || 0; } else if (!SVbad && allEmpty()) merge();
    elsewhere = false; if (allEmpty()) { try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (n && n.indexOf('wl-wilds-v1:') == 0 && n != k && n.indexOf(':older') < 0) { const o = JSON.parse(localStorage.getItem(n) || 'null'); if (o && Array.isArray(o.slots) && o.slots.some(s => s)) elsewhere = true; } } } catch (e) {} } };
  const frame = now => { raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last)/1000 || 0); last = now; T += dt; if (!ready) return; if (scr == 'title') recheck(dt);
    g.setTransform(SC, 0, 0, SC, 0, 0); btns = [];
    if (scr == 'title') drawTitle();
    else if (scr == 'play') { if (!panel) { W.play.tick(dt); S.n = (S.n || 0) + dt; } W.play.draw(g, T, !!panel); if (panel && panel.k == 'talk') drawTalk(); if (panel && panel.k == 'char') drawChar(); if (panel && panel.k == 'trial') { W.tiers.tick(dt); W.tiers.draw(g, T); } if (panel && panel.k == 'tier') W.tiers.drawList(g, S); if (panel && panel.k == 'map') drawMap(); }
    if (toast) { toast.s -= dt; g.font = '700 10px ' + FONT; const w = Math.min(VW - 20, g.measureText(toast.t).width + 20); g.fillStyle = 'rgba(29,26,24,.88)'; g.fillRect(VW/2 - w/2, 30, w, 18); g.fillStyle = '#f2c84b'; g.textAlign = 'center'; g.fillText(toast.t, VW/2, 42, w - 8); if (toast.s <= 0) toast = null; }
    mood(); };
  let moodNow = '';
  const mood = () => { const m = scr == 'play' && W.play.area() ? W.play.area().tune : 'wilds_halt'; if (m != moodNow && window.WLMusic && window.WLMusic.mood) { moodNow = m; try { window.WLMusic.mood(m); } catch (e) {} } };
  // ---- input ---- one press() for keys, touch buttons and taps
  const MAP = {ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down', Space:'jump', KeyF:'hit', KeyJ:'hit', KeyE:'use', Enter:'use', KeyQ:'flask', KeyC:'me', Tab:'me', KeyR:'abil', KeyT:'auto', KeyG:'tier', KeyM:'map'};
  const press = c => { if (!ready) return;
    if (scr == 'title') { if (c == 'left') sel = (sel + 2) % 3; if (c == 'right') sel = (sel + 1) % 3; if (c == 'use' || c == 'jump') begin(sel); return; }
    if (panel && panel.k == 'talk') { const n = panel.choices ? panel.choices.length : 0; if (n && c == 'up') sel = (sel + n - 1) % n; else if (n && c == 'down') sel = (sel + 1) % n; else if (c == 'use' || c == 'jump') pick(sel); return; }
    if (panel && panel.k == 'trial') return W.tiers.press(c);
    if (panel && panel.k == 'tier') { if (c == 'tier' || c == 'me' || c == 'use') closeP(); return; }
    if (panel && panel.k == 'map') { const n = mapSpots().length, ai = ROUTE.indexOf(mapA); if (c == 'map' || c == 'me') closeP(); else if (c == 'up') { mapA = ROUTE[(ai + ROUTE.length - 1) % ROUTE.length]; sel = 0; } else if (c == 'down') { mapA = ROUTE[(ai + 1) % ROUTE.length]; sel = 0; } else if (n && c == 'left') sel = (sel + n - 1) % n; else if (n && c == 'right') sel = (sel + 1) % n; else if (c == 'use' || c == 'jump') { const o = mapSpots()[sel]; if (o) { closeP(); W.play.warp(o.a, o.id); } } return; }
    if (panel && panel.k == 'char') { if (c == 'up') sel = (sel + 3) % 4; else if (c == 'down') sel = (sel + 1) % 4; else if (c == 'use' || c == 'jump') { const b = btns[sel]; b && b.fn(); } else if (c == 'me') closeP(); return; }
    if (c == 'me') { panel = {k:'char'}; sel = 0; return; }
    W.play.press(c); };
  const kd = e => { if (!root) return; if (e.code == 'Escape') { e.preventDefault(); e.stopPropagation(); leave(); return; } const c = MAP[e.code]; if (!c) return; e.preventDefault(); e.stopPropagation(); if (!keys[c]) { keys[c] = true; press(c); } };
  const ku = e => { const c = MAP[e.code]; if (c) { keys[c] = false; if (root) e.stopPropagation(); } };
  const tap = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left)/r.width*VW, y = (e.clientY - r.top)/r.height*VH; for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; } } if (scr == 'play' && !panel && e.pointerType == 'mouse') press('hit'); };
  const touchUI = () => { const mk = (label, code, css) => { const b = document.createElement('div'); b.textContent = label; b.dataset.c = code; b.style.cssText = 'position:absolute;display:flex;align-items:center;justify-content:center;border:2px solid #1d1a18;background:rgba(216,201,176,.72);color:#1d1a18;font:700 14px ' + FONT + ';border-radius:10px;touch-action:none;' + css;
      const dn = e => { e.preventDefault(); e.stopPropagation(); keys[code] = true; press(code); }, up = e => { e.preventDefault(); keys[code] = false; }; b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); root.appendChild(b); return b; };
    const touch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
    mk('Leave', 'leave', 'right:8px;top:46px;width:58px;height:30px;font-size:12px').addEventListener('pointerdown', leave);
    if (!touch) return;
    mk('<', 'left', 'left:12px;bottom:16px;width:60px;height:60px'); mk('>', 'right', 'left:82px;bottom:16px;width:60px;height:60px'); mk('Up', 'up', 'left:152px;bottom:50px;width:48px;height:32px;font-size:11px'); mk('Down', 'down', 'left:152px;bottom:12px;width:48px;height:32px;font-size:11px');
    mk('Jump', 'jump', 'right:12px;bottom:16px;width:66px;height:60px'); mk('Hit', 'hit', 'right:86px;bottom:16px;width:60px;height:60px'); mk('E', 'use', 'right:154px;bottom:16px;width:46px;height:46px'); mk('Flask', 'flask', 'right:12px;bottom:84px;width:66px;height:32px;font-size:11px'); mk('You', 'me', 'right:86px;bottom:84px;width:60px;height:32px;font-size:11px'); mk('Dog', 'abil', 'right:154px;bottom:70px;width:46px;height:32px;font-size:11px'); mk('Auto', 'auto', 'right:154px;bottom:108px;width:46px;height:28px;font-size:11px'); mk('Tier', 'tier', 'right:86px;bottom:122px;width:60px;height:28px;font-size:11px'); mk('Map', 'map', 'right:12px;bottom:122px;width:66px;height:28px;font-size:11px'); };
  // ---- open and leave ----
  const need1 = (src, cb) => { const e = document.createElement('script'); e.src = src + '?v=' + (window.WL_BUILD || ''); e.onload = cb; e.onerror = cb; document.head.appendChild(e); };
  const loadAll = cb => { let i = 0; const next = () => { if (i >= FILES.length) return cb(); need1(FILES[i++], next); }; next(); };
  W.open = a => { if (root) return; api = a; ready = false; scr = 'load'; panel = null; toast = null; sel = 0; moodNow = '';
    root = document.createElement('div'); root.id = 'wl-wilds'; root.style.cssText = 'position:fixed;inset:0;z-index:99000;background:#1d1a18;display:flex;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none;touch-action:none;font-family:' + FONT;
    cv = document.createElement('canvas'); cv.style.cssText = 'display:block;image-rendering:auto'; root.appendChild(cv); document.body.appendChild(root); g = cv.getContext('2d'); fit();
    onKD = kd; onKU = ku; onRS = fit; window.addEventListener('keydown', onKD, true); window.addEventListener('keyup', onKU, true); window.addEventListener('resize', onRS); cv.addEventListener('pointerdown', tap); touchUI();
    last = performance.now(); raf = requestAnimationFrame(frame);
    const go = () => { if (!root) return; LK = KEY(); load(); merge(); sel = SV.cur || 0; scr = 'title'; ready = true; };
    if (W.play && W.art && W.story && W.AREAS) go(); else loadAll(go); };
  const leave = () => { if (!root) return; if (scr == 'play' && S) save(); mirror(true); cancelAnimationFrame(raf); window.removeEventListener('keydown', onKD, true); window.removeEventListener('keyup', onKU, true); window.removeEventListener('resize', onRS); root.remove(); root = cv = g = null; S = null; for (const k in keys) keys[k] = false; try { window.WLMusic && window.WLMusic.mood && window.WLMusic.mood('floor'); } catch (e) {} api && api.closed && api.closed(); };
  W.sh = {openP:p => { panel = p; sel = 0; if (p && p.k == 'map') openMap(); }, closeP, VW, VH, FONT, keys, save, say, talk, lines, maxHp, flaskMax, need, S:() => S, lowFx:() => !!(api && api.lowFx && api.lowFx()), B};
  W._dbg = () => ({merge, mirror, S, SV, SVbad, scr, panel, sel, ready, press, begin, leave, key:KEY(), play:W.play && W.play.dbg && W.play.dbg()});
})();
