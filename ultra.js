// Wilderland Arcade · ULTRA and MEGA PRESTIGE (build 29h). Jonah, Dec 9: "add ultra prestige and more ways to get diamond stars and rebirths faster",
// then chose: milestone (nothing reset), Ultra Stars + a tree, Diamond Stars from Ultra, Mega, the Rebirth day streak, fast Rebirths and tree nodes.
//  · Prestige = 1 per 10 Rebirths (economy.js). Ultra Prestige = 1 per 10 Prestige (100 Rebirths). Mega Prestige = 1 per 10 Ultra (1,000 Rebirths).
//    Counted from what you have, so players who are already past 100 Rebirths get theirs straight away. Nothing is ever reset.
//  · Each Ultra Prestige: +1 Ultra Star and +10 Diamond Stars. Each Mega Prestige: +1 Mega Star and +100 Diamond Stars (counted, not stored).
//  · Each Rebirth can add Diamond Stars to P.diaExtra: +1 when the Rebirth day streak reaches a multiple of 7 days, +1 when a Rebirth beats your fastest.
//  · P.rbBonus (Mega Tree, build 3): extra Rebirths that count toward Prestige, Ultra and Mega only, never toward Rebirth costs.
// Save fields (all new, all optional; listed in PEXTRA in the dc.html so they are kept): diaExtra, rbBonus, uSpent, mSpent, utree {id:true}, mtree {id:true}.
(() => {
  const U = window.WLU = window.WLU || {};
  const E = () => window.WLE;
  U.rbAll = P => (P.rebirths || 0) + (P.rbBonus || 0);
  U.prestige = P => Math.floor(U.rbAll(P) / 10);
  U.ultra = P => Math.floor(U.prestige(P) / 10);
  U.mega = P => Math.floor(U.ultra(P) / 10);
  U.ultraStars = P => U.ultra(P);
  U.megaStars = P => U.mega(P);
  U.ultraFree = P => Math.max(0, U.ultraStars(P) - (P.uSpent || 0));
  U.megaFree = P => Math.max(0, U.megaStars(P) - (P.mSpent || 0));
  U.DIA_ULTRA = 10; U.DIA_MEGA = 100; U.STREAK_DAYS = 7;
  U.diaUltra = P => U.has(P, 'u_d4') ? 25 : U.DIA_ULTRA;   // Ultra Tree "Rich Seam": counts the Ultra Prestige you already have too
  U.diaMega = P => U.has(P, 'm_d1') ? 250 : U.DIA_MEGA;   // Mega Tree "Heartstone": counts the Mega Prestige you already have too
  U.diaLayers = P => U.diaUltra(P) * U.ultra(P) + U.diaMega(P) * U.mega(P) + (P.diaExtra || 0);   // added to economy.js E.diamonds
  // ---------- the trees (29k: Ultra Tree; the Mega Tree joins TREES in build 3) ----------
  // Each bough is bought in order; for each effect the strongest node you own counts (no adding up).
  U.TREES = U.TREES || {};
  U.TREES.ultra = {key:'utree', spent:'uSpent', title:'Ultra Tree', cur:'Ultra Star', icon:'ultrastar', accent:'#9B6AD8', free:P => U.ultraFree(P), boughs:[
    {n:'Short Road', icon:'map', fx:'cut', nodes:[['u_cut1', 'Shortcut', 1, .0458, 'Every Rebirth needs 10% fewer tickets'], ['u_cut2', 'Back Way', 2, .1249, 'Every Rebirth needs 25% fewer tickets'], ['u_cut3', 'Tunnel', 3, .30103, 'Every Rebirth needs half the tickets'], ['u_cut4', 'Bridge', 5, .60206, 'Every Rebirth needs a quarter of the tickets'], ['u_cut5', 'Straight Line', 8, 1, 'Every Rebirth needs a tenth of the tickets']]},
    {n:'Ticket Press', icon:'ticket', fx:'mult', nodes:[['u_tix1', 'Ticket Press', 1, 2, 'Every ticket you earn ×2'], ['u_tix2', 'Double Press', 2, 5, 'Every ticket you earn ×5'], ['u_tix3', 'Steam Press', 3, 10, 'Every ticket you earn ×10'], ['u_tix4', 'Great Press', 5, 50, 'Every ticket you earn ×50'], ['u_tix5', 'Ultra Press', 8, 1000, 'Every ticket you earn ×1,000']]},
    {n:'Running Start', icon:'boots', fx:'start', nodes:[['u_hs1', 'Warm Up', 1, 2, 'Start every Rebirth with 2% more of the next Rebirth’s tickets'], ['u_hs2', 'Jog', 2, 5, 'Start every Rebirth with 5% more of the next Rebirth’s tickets'], ['u_hs3', 'Running Start', 3, 10, 'Start every Rebirth with 10% more of the next Rebirth’s tickets'], ['u_hs4', 'Flying Start', 5, 15, 'Start every Rebirth with 15% more of the next Rebirth’s tickets'], ['u_hs5', 'Head of the Line', 8, 25, 'Start every Rebirth with 25% more of the next Rebirth’s tickets']]},
    {n:'Diamond Seam', icon:'diamond', fx:'dia', nodes:[['u_d1', 'Glint', 1, 1, 'From now on each Prestige gives 1 more Diamond Star'], ['u_d2', 'Sparkle', 2, 2, 'From now on each Prestige gives 2 more Diamond Stars'], ['u_d3', 'Seam', 3, 3, 'From now on each Prestige gives 3 more Diamond Stars'], ['u_d4', 'Rich Seam', 5, 0, 'Each Ultra Prestige gives 25 Diamond Stars instead of 10, the ones you already have too'], ['u_d5', 'Mother Lode', 8, 5, 'From now on each Prestige gives 5 more Diamond Stars']]}]};
  // 29l: the MEGA TREE (Mega Stars). Its effects stack with the Ultra Tree's (they multiply or add), unlike nodes on one branch.
  U.TREES.mega = {key:'mtree', spent:'mSpent', title:'Mega Tree', cur:'Mega Star', icon:'megastar', accent:'#E4572E', free:P => U.megaFree(P), boughs:[
    {n:'Echo', icon:'bell', fx:'rbx', nodes:[['m_rb1', 'Echo', 1, 2, 'Each Rebirth counts as 2 toward Prestige, Ultra and Mega (Rebirth costs do not change)'], ['m_rb2', 'Double Echo', 2, 3, 'Each Rebirth counts as 3 toward Prestige, Ultra and Mega'], ['m_rb3', 'Great Echo', 3, 5, 'Each Rebirth counts as 5 toward Prestige, Ultra and Mega']]},
    {n:'Mega Press', icon:'ticket', fx:'mmult', nodes:[['m_tix1', 'Mega Press', 1, 1e6, 'Every ticket you earn ×1,000,000'], ['m_tix2', 'Giant Press', 2, 1e15, 'Every ticket you earn ×1e15'], ['m_tix3', 'Endless Press', 3, 1e50, 'Every ticket you earn ×1e50']]},
    {n:'Long Stride', icon:'flag', fx:'mcut', nodes:[['m_cut1', 'Long Stride', 1, 2, 'Every Rebirth needs a hundredth of the tickets'], ['m_cut2', 'Leap', 2, 6, 'Every Rebirth needs a millionth of the tickets'], ['m_cut3', 'Bound', 3, 15, 'Every Rebirth needs 1e15 times fewer tickets']]},
    {n:'Diamond Heart', icon:'diamond', fx:'mdia', nodes:[['m_d1', 'Heartstone', 1, 0, 'Each Mega Prestige gives 250 Diamond Stars instead of 100, the ones you already have too'], ['m_d2', 'Bright Heart', 2, 10, 'From now on each Prestige gives 10 more Diamond Stars'], ['m_d3', 'Star Heart', 3, 25, 'From now on each Prestige gives 25 more Diamond Stars']]}]};
  const NODES = {}; const index = () => { for (const t in U.TREES) U.TREES[t].boughs.forEach((b, bi) => b.nodes.forEach((nd, i) => { NODES[nd[0]] = {id:nd[0], n:nd[1], cost:nd[2], v:nd[3], d:nd[4], tree:t, b:bi, i, fx:b.fx, req:i ? b.nodes[i - 1][0] : null}; })); }; index(); U._index = index;
  U.node = id => NODES[id];
  U.has = (P, id) => { const nd = NODES[id]; return !!(nd && P && P[U.TREES[nd.tree].key] && P[U.TREES[nd.tree].key][id]); };
  U.best = (P, fx) => { let v = 0; for (const id in NODES) { const nd = NODES[id]; if (nd.fx == fx && U.has(P, id)) v = Math.max(v, nd.v); } return v; };
  U.cut = P => U.best(P, 'cut') + U.best(P, 'mcut');                         // log10 taken off every Rebirth goal (never below the first Rebirth's 1e7)
  U.mult = P => Math.max(1, U.best(P, 'mult')) * Math.max(1, U.best(P, 'mmult'));  // joins the arcade's ticket multiplier list (prizes2.js gmF)
  U.rbx = P => Math.max(1, U.best(P, 'rbx'));                                  // Echo: each Rebirth counts as this many toward Prestige / Ultra / Mega
  U.start = P => U.best(P, 'start');             // % of the next Rebirth's tickets, added to the Rebirth Road head start (rebirth-road.js R.head)
  U.can = (P, id) => { const nd = NODES[id], T = nd && U.TREES[nd.tree]; if (!nd) return {ok:false, why:'none'}; if (U.has(P, id)) return {ok:false, why:'own'};
    if (nd.req && !U.has(P, nd.req)) return {ok:false, why:'req', req:NODES[nd.req]}; const f = T.free(P); if (f < nd.cost) return {ok:false, why:'stars', short:nd.cost - f}; return {ok:true}; };
  U.buy = (P, id) => { if (!U.can(P, id).ok) return null; const nd = NODES[id], T = U.TREES[nd.tree]; return {[T.key]:{...(P[T.key] || {}), [id]:true}, [T.spent]:(P[T.spent] || 0) + nd.cost}; };
  // cheaper Rebirths: every Rebirth goal (the real check, prizes2.js W.needLogAt) is lowered; the scale other prices use (W.rebirthNeed) is not
  const wrapNeed = () => { const W = window.WLP; if (!W || !W.needLogAt || W.needLogAt._wlu) return !!(W && W.needLogAt && W.needLogAt._wlu); const o = W.needLogAt; W.needLogAt = (P, rb) => { const v = o(P, rb), c = P ? U.cut(P) : 0; return c ? Math.max(Math.min(v, 7), v - c) : v; }; W.needLogAt._wlu = true; return true; };
  if (!wrapNeed()) { let n = 0; const t = setInterval(() => { if (wrapNeed() || ++n > 40) clearInterval(t); }, 250); }
  U.fx = {perPrestige:P => U.best(P, 'dia') + U.best(P, 'mdia')};
  // called by the app right after a Rebirth is saved (P0 = before, P1 = after). Returns {patch, msgs} or null.
  U.onRebirth = (P0, P1) => { let dia = 0; const msgs = [], patch = {};
    const k = U.rbx(P1), gained = (P1.rebirths || 0) - (P0.rebirths || 0); if (k > 1 && gained > 0) { patch.rbBonus = (P1.rbBonus || 0) + gained * (k - 1); P1 = {...P1, rbBonus:patch.rbBonus}; }   // Echo (Mega Tree)
    const s0 = P0.rbStr || {}, s1 = P1.rbStr || {};
    if (s1.n && s1.d !== s0.d && s1.n % U.STREAK_DAYS == 0) { dia += 1; msgs.push(s1.n + '-DAY REBIRTH STREAK · +1 DIAMOND STAR'); }
    if (P0.rbFast && P1.rbFast && P1.rbFast < P0.rbFast) { dia += 1; msgs.push('FASTEST REBIRTH EVER · +1 DIAMOND STAR'); }
    const pUp = U.prestige(P1) - U.prestige(P0), per = U.fx.perPrestige(P1) || 0; if (pUp > 0 && per > 0) { dia += pUp * per; msgs.push('PRESTIGE · +' + (pUp * per) + ' EXTRA DIAMOND STAR' + (pUp * per == 1 ? '' : 'S')); }
    const uUp = U.ultra(P1) - U.ultra(P0), mUp = U.mega(P1) - U.mega(P0);
    if (mUp > 0) msgs.unshift('MEGA PRESTIGE ' + U.mega(P1) + ' · +' + mUp + ' MEGA STAR' + (mUp == 1 ? '' : 'S') + ' · +' + (mUp * U.DIA_MEGA) + ' DIAMOND STARS');
    if (uUp > 0) msgs.unshift('ULTRA PRESTIGE ' + U.ultra(P1) + ' · +' + uUp + ' ULTRA STAR' + (uUp == 1 ? '' : 'S') + ' · +' + (uUp * U.DIA_ULTRA) + ' DIAMOND STARS');
    if (dia) patch.diaExtra = (P1.diaExtra || 0) + dia; if (!Object.keys(patch).length && !msgs.length) return null;
    return {patch: Object.keys(patch).length ? patch : null, msgs};
  };

  // ---------- the Prestige tab: an Ultra / Mega card under the Prestige card ----------
  const el = (tag, at, ...kids) => { const e = document.createElement(tag); if (at) for (const k in at) { const v = at[k]; if (k == 'style') Object.assign(e.style, v); else if (k == 'cls') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
    for (const c of kids.flat()) if (c != null && c !== false) e.appendChild(typeof c == 'string' || typeof c == 'number' ? document.createTextNode(String(c)) : c); return e; };
  const ic = (n, s) => { const A = window.Arcade; return A && A.icon ? A.icon.el(n, s || 22) : null; };
  const bar = (frac, bg) => el('div', {style:{height:'12px', background:'#fff', border:'2px solid #221E1F', borderRadius:'999px', overflow:'hidden', margin:'6px 0'}}, el('div', {style:{height:'100%', width:Math.round(Math.max(0, Math.min(1, frac))*100) + '%', background:bg}}));
  const row = (icon, title, right) => el('div', {style:{display:'flex', justifyContent:'space-between', gap:'8px', flexWrap:'wrap', alignItems:'center'}},
    el('div', {style:{display:'flex', gap:'8px', alignItems:'center', fontWeight:800, fontSize:'18px', color:'#3b2a17'}}, ic(icon, 26), el('span', null, title)), el('div', {style:{fontWeight:700, color:'#5b4a35', fontSize:'13px'}}, right));
  U.card = a => { const p = a.P(), pr = U.prestige(p), ul = U.ultra(p), mg = U.mega(p), uf = U.ultraFree(p), mf = U.megaFree(p);
    const toU = 10 - pr % 10, toM = 10 - ul % 10, n = (x, w) => x + ' ' + w + (x == 1 ? '' : 's');
    const box = el('div', {cls:'wlu-card', style:{background:'#F3EAD6', border:'3px solid #221E1F', borderRadius:'16px', padding:'12px 14px', margin:'0 0 10px', color:'#3b2a17'}},
      row('ultrastar', 'Ultra Prestige ' + ul + ' · ' + n(uf, 'Ultra Star') + ' to spend', toU + ' more Prestige to the next'),
      bar((pr % 10) / 10, '#9B6AD8'),
      row('megastar', 'Mega Prestige ' + mg + ' · ' + n(mf, 'Mega Star') + ' to spend', toM + ' more Ultra Prestige to the next'),
      bar((ul % 10) / 10, '#E4572E'),
      el('div', {style:{fontSize:'13px', lineHeight:'1.45', marginTop:'6px'}}, 'Every 10 Prestige (100 Rebirths) is an Ultra Prestige: +1 Ultra Star and +10 Diamond Stars. Every 10 Ultra Prestige is a Mega Prestige: +1 Mega Star and +100 Diamond Stars. Nothing is ever reset.'),
      el('div', {style:{display:'flex', gap:'8px', alignItems:'center', fontSize:'13px', lineHeight:'1.45', marginTop:'6px'}}, ic('diamond', 18), el('span', null, 'More Diamond Stars: +1 every ' + U.STREAK_DAYS + ' days of Rebirth day streak, +1 every time a Rebirth beats your fastest. From these so far: ' + U.diaLayers(p) + '.')));
    if (U.buttons) U.buttons(a, box); return box; };
  // ---------- the tree screen (29n redraw, Jonah: "ultra tree and mega tree look uggggleee!"): full screen in the Prestige Tree's look ----------
  // Sky, far hills, soil with roots; a tapered bark trunk with knots; curved tapering branches with twigs and leaves; grey badge nodes
  // (cream + accent ring when owned, green ring + yellow dot when you can buy), names under every node. Ultra = twilight sky with stars, Mega = warm sky with a sun.
  let ov = null;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'], INK = '#221E1F', BARK = '#9B6A43', BARK2 = '#7A5233';
  const THEME = {ultra:{sky:'#D8D2E4', hill1:'#C3C7CF', hill2:'#B4C5AC', stars:true, leaves:['#A9B895', '#B4C5AC', '#B9AFCF', '#9CAD88']}, mega:{sky:'#F1DCC2', hill1:'#D9C4A2', hill2:'#B4C5AC', sun:true, leaves:['#C9B46A', '#D9A45B', '#A9B895', '#C59A6A']}};
  const ROOT = '#B08A5A', ROOTS = '#8A6946';
  // 29p (Jonah: "fill out the whole tree and are roots THAT short?"): a taller tree with a full leafy crown, side limbs off every branch, and long forked roots deep in the soil.
  const GEO = {land:{W:1000, H:830, ground:575, trunk:[500, 230], r:32, crown:[500, 265, 470, 245], br:[[500, 455, 330, 470, 78, 400], [500, 300, 370, 220, 125, 110], [500, 300, 630, 220, 875, 110], [500, 455, 670, 470, 922, 400]]},
    port:{W:600, H:1080, ground:840, trunk:[300, 200], r:27, crown:[300, 450, 290, 380], br:[[300, 770, 200, 710, 62, 540], [300, 650, 400, 590, 538, 420], [300, 530, 200, 470, 62, 300], [300, 410, 400, 350, 538, 160]]}};
  const RNG = k => { const x = Math.sin(k*127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const bez = (B, t) => { const [x0, y0, cx, cy, x1, y1] = B, u = 1 - t; return {x:u*u*x0 + 2*u*t*cx + t*t*x1, y:u*u*y0 + 2*u*t*cy + t*t*y1}; };
  const tOf = (i, n) => .34 + (n > 1 ? i / (n - 1) : 0) * .66;
  U.open = (tid, a) => { if (ov) U.close(); const T = U.TREES[tid]; if (!T || !a) return; const TH = THEME[tid] || THEME.ultra; let sel = null, G, sc = 1, ox = 0, oy = 0, vw = 0, vh = 0;
    const FONT = (window.Arcade && window.Arcade.font) || 'sans-serif';
    const box = el('div', {cls:'wlu-ov', style:{position:'fixed', inset:'0', zIndex:'9600', background:TH.sky, fontFamily:FONT, color:'#121313', userSelect:'none'}});
    const cv = el('canvas', {cls:'wlu-cv', style:{position:'absolute', inset:'0', width:'100%', height:'100%', display:'block', touchAction:'manipulation', cursor:'pointer'}});
    const pill = (extra) => ({border:'3px solid ' + INK, borderRadius:'999px', fontFamily:'inherit', fontWeight:800, fontSize:'14px', minHeight:'44px', padding:'4px 16px', boxSizing:'border-box', display:'flex', alignItems:'center', gap:'8px', ...extra});
    const top = el('div', {style:{position:'absolute', left:'10px', right:'10px', top:'10px', display:'flex', gap:'8px', alignItems:'center', flexWrap:'wrap', pointerEvents:'none'}});
    const card = el('div', {cls:'wlu-tcard', style:{position:'absolute', left:'10px', bottom:'10px', width:'min(360px, calc(100% - 20px))', background:'#f6efdc', border:'3px solid ' + INK, borderRadius:'16px', padding:'12px', boxSizing:'border-box'}});
    box.append(cv, top, card); document.body.appendChild(box); ov = {box, a, tid};
    const g = cv.getContext('2d'), P = () => a.P();
    const fillTop = () => { top.textContent = ''; const f = T.free(P());
      top.append(el('div', {style:pill({background:INK, color:'#fff', pointerEvents:'auto'})}, ic(T.icon, 22), el('span', {cls:'wlu-free'}, f + ' ' + T.cur + (f == 1 ? '' : 's') + ' to spend')),
        ...(window.innerWidth >= 520 ? [el('div', {style:pill({background:'#f6efdc', color:INK, pointerEvents:'auto'})}, T.title)] : []), el('div', {style:{flex:'1 1 auto'}}),
        el('button', {cls:'wlu-close', style:pill({background:'#f6efdc', color:INK, cursor:'pointer', pointerEvents:'auto'}), onclick:() => U.close()}, 'Close · Esc')); };
    const cardFill = () => { card.textContent = ''; const p = P();
      if (!sel) { card.append(el('b', {style:{display:'block', fontSize:'17px', marginBottom:'4px'}}, T.title), el('div', {style:{fontSize:'13px', lineHeight:'1.45'}}, 'Tap a node to see what it does. Each branch is bought from the trunk out, and only the strongest node on a branch counts. Everything here is permanent.')); return; }
      const nd = U.node(sel), c = U.can(p, sel), own = U.has(p, sel), B = T.boughs[nd.b];
      card.append(el('div', {style:{display:'inline-flex', alignItems:'center', gap:'6px', background:T.accent, color:'#fff', border:'2px solid ' + INK, borderRadius:'999px', padding:'2px 10px', fontSize:'12px', fontWeight:800}}, ic(B.icon, 16), B.n + ' ' + ROMAN[nd.i]),
        el('b', {style:{display:'block', fontSize:'18px', margin:'6px 0 2px'}}, nd.n), el('div', {style:{fontSize:'13px', lineHeight:'1.4'}}, nd.d),
        el('div', {style:{fontSize:'13px', margin:'6px 0 8px', fontWeight:700}}, 'Cost: ' + nd.cost + ' ' + T.cur + (nd.cost == 1 ? '' : 's')));
      const row = el('div', {style:{display:'flex', gap:'8px'}});
      const btn = el('button', {cls:'wlu-buy', style:pill({flex:'1 1 auto', justifyContent:'center', background:c.ok ? '#F9BF01' : '#e3dccb', color:INK, cursor:c.ok ? 'pointer' : 'default', fontSize:'15px'})},
        own ? 'Owned' : c.why == 'req' ? 'Buy ' + c.req.n + ' first' : c.why == 'stars' ? 'Needs ' + nd.cost + ' ' + T.cur + (nd.cost == 1 ? '' : 's') + ' (' + c.short + ' more)' : 'Buy for ' + nd.cost + ' ' + T.cur + (nd.cost == 1 ? '' : 's'));
      if (!c.ok) btn.disabled = true;
      btn.addEventListener('click', () => { const patch = U.buy(P(), sel); if (!patch) { a.sfx && a.sfx('bad'); return; } a.setP(patch); a.sfx && a.sfx('win'); a.toast && a.toast(T.title.toUpperCase() + ' · ' + nd.n.toUpperCase() + ' · ' + nd.d.toUpperCase()); fillTop(); cardFill(); draw(); });
      row.append(btn, el('button', {style:pill({background:'#fff', color:INK, cursor:'pointer'}), onclick:() => { sel = null; cardFill(); draw(); }}, 'Close')); card.append(row); };
    const W2S = q => ({x:ox + q.x*sc, y:oy + q.y*sc});
    const nodeAt = (bi, i) => bez(G.br[bi], tOf(i, T.boughs[bi].nodes.length));
    // ----- drawing -----
    const limb = (B, w0, w1) => { const N = 26, pts = []; for (let k = 0; k <= N; k++) pts.push(bez(B, k / N)); g.lineCap = 'round';
      for (const pass of [0, 1]) for (let k = 0; k < N; k++) { const w = w0 + (w1 - w0) * (k / N); g.strokeStyle = pass ? BARK : INK; g.lineWidth = pass ? w : w + 7; g.beginPath(); g.moveTo(pts[k].x, pts[k].y); g.lineTo(pts[k + 1].x, pts[k + 1].y); g.stroke(); }
      g.strokeStyle = BARK2; g.lineWidth = 2.5; g.beginPath(); for (let k = 2; k < N - 3; k++) { const q = pts[k], d = (k % 2 ? 1 : -1) * (w0 + (w1 - w0) * (k / N)) * .18; if (k % 3 == 0) { g.moveTo(q.x - 5, q.y + d); g.lineTo(q.x + 5, q.y + d); } } g.stroke(); };
    const leaf = (x, y, rot, col, sz) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, sz, sz*.55, 0, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.moveTo(-sz*.7, 0); g.lineTo(sz*.6, 0); g.lineWidth = 1.5; g.stroke(); g.restore(); };
    const twig = (B, t, side, len) => { const q = bez(B, t), q2 = bez(B, Math.min(1, t + .02)), ang = Math.atan2(q2.y - q.y, q2.x - q.x) + side*.9, ex = q.x + Math.cos(ang)*len, ey = q.y + Math.sin(ang)*len;
      g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = BARK; g.lineWidth = 4.5; g.stroke(); leaf(ex, ey, ang, '#A9B895', 10); };
    const sky = () => { g.fillStyle = TH.sky; g.fillRect(0, 0, vw, vh);
      if (TH.stars) { g.fillStyle = '#FBF7EE'; for (let k = 0; k < 40; k++) { const y = ((k*53) % 100) / 100 * vh*.45; g.beginPath(); g.arc((k*173) % vw, y + 8, k % 3 ? 1.6 : 2.6, 0, Math.PI*2); g.fill(); } }
      if (TH.sun) { const x = vw*.82, y = vh*.16, r = Math.min(vw, vh)*.07; g.fillStyle = '#F2C46B'; g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(x, y, r, Math.PI*.1, Math.PI*.9); g.fill(); }
      const cloud = (x, y, k) => { g.fillStyle = '#F7F2E8'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 18*k, Math.PI*.5, Math.PI*1.5); g.arc(x + 22*k, y - 14*k, 22*k, Math.PI, Math.PI*2); g.arc(x + 48*k, y - 4*k, 16*k, Math.PI*1.3, Math.PI*.5); g.closePath(); g.fill(); g.stroke(); };
      cloud(vw*.12, vh*.14, 1.1); cloud(vw*.58, vh*.08, .8);
      const gy = oy + G.ground*sc, hill = (base, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, vh); g.lineTo(0, base); for (let x = 0; x <= vw + 20; x += 20) g.lineTo(x, base - Math.sin(x / vw * Math.PI * 1.6 + ph) * amp - amp); g.lineTo(vw, vh); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); };
      hill(gy - 90*sc, 40*sc, TH.hill1, .4); hill(gy - 30*sc, 28*sc, TH.hill2, 2.1);
      g.fillStyle = '#8A5A3A'; g.fillRect(0, gy, vw, vh - gy); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, gy); g.lineTo(vw, gy); g.stroke();
      g.fillStyle = '#A07A55'; for (let k = 0; k < 18; k++) { g.beginPath(); g.ellipse((k*211) % vw, gy + 14 + (k*37) % Math.max(10, vh - gy - 20), 5, 3, 0, 0, Math.PI*2); g.fill(); } };
    const tree = () => { const [cx, ty] = G.trunk, gy = G.ground, p = P();
      const port = G === GEO.port, deep = G.H - gy - 20;
      // long roots: six main roots spreading down and out, each with two forks, all tapering (drawn on the soil)
      const rootLimb = (B, w0, w1) => { const N = 22, pts = []; for (let k = 0; k <= N; k++) pts.push(bez(B, k / N)); g.lineCap = 'round';
        for (const pass of [0, 1]) for (let k = 0; k < N; k++) { const w = w0 + (w1 - w0) * (k / N); g.strokeStyle = pass ? ROOT : INK; g.lineWidth = pass ? w : w + 6; g.beginPath(); g.moveTo(pts[k].x, pts[k].y); g.lineTo(pts[k + 1].x, pts[k + 1].y); g.stroke(); }
        g.strokeStyle = ROOTS; g.lineWidth = 2; g.beginPath(); for (let k = 3; k < N - 3; k += 3) { const q = pts[k]; g.moveTo(q.x - 4, q.y - 2); g.lineTo(q.x + 4, q.y + 2); } g.stroke(); };
      const spread = port ? 280 : 470, RT = [[-1, .95, .55], [-1, .6, .95], [-1, .25, 1], [1, .3, .98], [1, .65, .9], [1, 1, .5]];
      RT.forEach(([sd, wx, wy], k) => { const x0 = cx + sd*(18 + k % 3 * 10), ex = cx + sd*spread*wx, ey = gy + deep*wy, R = [x0, gy - 6, cx + sd*spread*wx*.35, gy + deep*wy*.75, ex, ey];
        [.45, .72].forEach((t, j) => { const q = bez(R, t), fx = q.x + sd*(55 + 35*j)*(port ? .7 : 1), fy = q.y + deep*(.2 + .08*j); rootLimb([q.x, q.y, q.x + sd*(fx - q.x)*.3*sd, (q.y + fy)/2 + 12, fx, fy], 9 - j*2, 2.5); });
        rootLimb(R, k % 3 == 1 ? 26 : 20, 3); });
      // the crown: big leaf clumps filling the whole top, drawn as one outlined mass (outline pass, then fill pass)
      const [ccx, ccy, crx, cry] = G.crown, clumps = []; for (let k = 0; k < 46; k++) { const a = RNG(k)*Math.PI*2, d = Math.sqrt(RNG(k + 99)); clumps.push({x:ccx + Math.cos(a)*crx*d*.92, y:ccy + Math.sin(a)*cry*d*.92, r:(port ? 42 : 52) + RNG(k + 7)*(port ? 26 : 34), c:TH.leaves[k % TH.leaves.length]}); }
      g.fillStyle = INK; clumps.forEach(q => { g.beginPath(); g.arc(q.x, q.y, q.r + 4, 0, Math.PI*2); g.fill(); });
      clumps.forEach(q => { g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI*2); g.fill(); g.fillStyle = 'rgba(0,0,0,.07)'; g.beginPath(); g.arc(q.x, q.y + q.r*.25, q.r*.8, Math.PI*.15, Math.PI*.85); g.fill(); });
      g.strokeStyle = 'rgba(34,30,31,.35)'; g.lineWidth = 2; clumps.forEach((q, k) => { if (k % 3) return; g.beginPath(); g.arc(q.x - q.r*.2, q.y - q.r*.1, q.r*.45, Math.PI*1.1, Math.PI*1.6); g.stroke(); });   // leaf texture
      // branches with side limbs reaching into the crown
      G.br.forEach((B, bi) => { [.4, .68].forEach((t, k) => { const q = bez(B, t), up = B[5] < B[1] ? -1 : -1, side = (B[4] > B[0] ? 1 : -1), ex = q.x + side*(port ? 40 : 70), ey = q.y + up*(port ? 80 : 110) * (k ? .8 : 1);
          limb([q.x, q.y, (q.x + ex)/2 - side*10, (q.y + ey)/2, ex, ey], port ? 10 : 13, 4); twig([q.x, q.y, (q.x + ex)/2, (q.y + ey)/2, ex, ey], .8, k ? 1 : -1, 22); });
        limb(B, port ? 20 : 26, 9); [.45, .7, .9].forEach((t, k) => twig(B, t, (k + bi) % 2 ? 1 : -1, 26)); });
      // trunk: tapered, outlined, bark lines and knots
      const bw = G === GEO.port ? 56 : 74, tw = G === GEO.port ? 24 : 30; g.fillStyle = BARK; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(cx - bw, gy + 6); g.quadraticCurveTo(cx - bw*.45, (gy + ty)/2, cx - tw, ty); g.lineTo(cx + tw, ty); g.quadraticCurveTo(cx + bw*.45, (gy + ty)/2, cx + bw, gy + 6); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = BARK2; g.lineWidth = 3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k*bw*.28, gy - 10); g.quadraticCurveTo(cx + k*bw*.18, (gy + ty)/2, cx + k*tw*.5, ty + 30); g.stroke(); }
      for (const [kx, ky] of [[-.15, .62], [.2, .4], [-.05, .25]]) { const x = cx + kx*bw, y = ty + (gy - ty)*ky; g.fillStyle = BARK2; g.beginPath(); g.ellipse(x, y, 9, 13, 0, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.beginPath(); g.ellipse(x, y, 4, 6, 0, 0, Math.PI*2); g.stroke(); }
      // leaf clumps in front of the top of the trunk, so it disappears into the crown
      { const fc = [[-1.1, -.3, .8], [-.3, -.75, 1], [.5, -.5, .9], [1.15, -.1, .75], [0, -.05, .7]], R0 = port ? 30 : 40; g.fillStyle = INK; fc.forEach(([dx, dy, k]) => { g.beginPath(); g.arc(cx + dx*tw*1.6, ty + dy*R0, R0*k + 4, 0, Math.PI*2); g.fill(); });
        fc.forEach(([dx, dy, k], i) => { g.fillStyle = TH.leaves[i % TH.leaves.length]; g.beginPath(); g.arc(cx + dx*tw*1.6, ty + dy*R0, R0*k, 0, Math.PI*2); g.fill(); }); }
      // leaves round owned nodes
      T.boughs.forEach((B, bi) => B.nodes.forEach((nd, i) => { if (!U.has(p, nd[0])) return; const q = nodeAt(bi, i); for (let k = 0; k < 4; k++) leaf(q.x + Math.cos(k*1.7)*G.r*1.15, q.y + Math.sin(k*1.7)*G.r*.9, k*1.7, k % 2 ? '#C9B46A' : '#A9B895', 13); }));
      // nodes
      T.boughs.forEach((B, bi) => B.nodes.forEach((nd, i) => { const q = nodeAt(bi, i), id = nd[0], own = U.has(p, id), c = U.can(p, id), r = G.r;
        if (sel == id) { g.fillStyle = 'rgba(249,191,1,.6)'; g.beginPath(); g.arc(q.x, q.y, r + 12, 0, Math.PI*2); g.fill(); }
        g.fillStyle = own ? '#F6EFDC' : '#D6CFC1'; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI*2); g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(q.x, q.y, r, Math.PI*.12, Math.PI*.88); g.fill();
        g.strokeStyle = '#9A8F80'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, r*.78, 0, Math.PI*2); g.stroke();
        g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI*2); g.stroke();
        if (own || c.ok) { g.strokeStyle = own ? T.accent : '#2E9E4F'; g.lineWidth = 5; g.beginPath(); g.arc(q.x, q.y, r + 4.5, 0, Math.PI*2); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, r + 7.5, 0, Math.PI*2); g.stroke(); }
        if (c.ok) { g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(q.x + r*.72, q.y - r*.72, 7, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); }
        const A = window.Arcade; g.globalAlpha = own || c.ok ? 1 : .55; if (A && A.icon) A.icon.draw(g, B.icon, q.x, q.y, r*1.05); g.globalAlpha = 1;
        g.font = '800 ' + Math.max(G === GEO.port ? 12 : 13, 10.5 / sc) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round'; g.strokeStyle = '#F6EFDC'; g.lineWidth = 4; g.strokeText(nd[1], q.x, q.y + r + 9); g.fillStyle = INK; g.fillText(nd[1], q.x, q.y + r + 9); }));
      // branch name tags at the tips
      T.boughs.forEach((B, bi) => { const q = bez(G.br[bi], 1), up = G === GEO.land && bi % 3 != 0 ? -1 : -1; g.font = '800 ' + Math.max(G === GEO.port ? 13 : 15, 11.5 / sc) + 'px ' + FONT; const tw2 = g.measureText(B.n).width + 22, x = Math.min(G.W - tw2/2 - 6, Math.max(tw2/2 + 6, q.x)), y = q.y + up*(G.r + 34);
        g.fillStyle = '#F6EFDC'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(x - tw2/2, y - 13, tw2, 26, 13) : g.rect(x - tw2/2, y - 13, tw2, 26); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(B.n, x, y + 1); }); };
    const draw = () => { vw = box.clientWidth; vh = box.clientHeight; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(vw*dpr); cv.height = Math.round(vh*dpr);
      G = vw < vh*.95 ? GEO.port : GEO.land; const topPad = 64, cardH = (card.offsetHeight || 150) + 14, bot = G === GEO.port || vw < 900 ? cardH : cardH*.3, avail = vh - topPad - bot;   /* the tree fits above the card on phones */
      const fitH = G === GEO.port ? G.ground + 70 : G.H; sc = Math.min(vw / G.W, avail / fitH); ox = (vw - G.W*sc)/2; oy = topPad + Math.max(0, (avail - fitH*sc)/2);   /* fit the tree above the ground; the roots run on down behind the card */
      g.setTransform(dpr, 0, 0, dpr, 0, 0); sky(); g.setTransform(dpr*sc, 0, 0, dpr*sc, dpr*ox, dpr*oy); tree(); g.setTransform(1, 0, 0, 1, 0, 0); };
    cv.addEventListener('click', e => { const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left - ox) / sc, y = (e.clientY - rc.top - oy) / sc; let hit = null;
      T.boughs.forEach((B, bi) => B.nodes.forEach((nd, i) => { const q = nodeAt(bi, i); if (Math.hypot(q.x - x, q.y - y) < G.r + 14) hit = nd[0]; }));
      sel = hit; cardFill(); draw(); });
    const onKey = e => { if (e.key == 'Escape') { e.preventDefault(); e.stopPropagation(); U.close(); } };
    document.addEventListener('keydown', onKey, true); window.addEventListener('resize', draw); ov.off = () => { document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', draw); };
    U._dbg = {sel:id => { sel = id; cardFill(); draw(); }, pos:id => { const nd = U.node(id), q = W2S(nodeAt(nd.b, nd.i)), rc = cv.getBoundingClientRect(); return {x:rc.left + q.x, y:rc.top + q.y}; }};
    fillTop(); cardFill(); draw(); };
  U.close = () => { if (!ov) return; const a = ov.a; ov.off && ov.off(); ov.box.remove(); ov = null; try { a.rerender && a.rerender(); } catch (e) {} };
  U.isOpen = () => !!ov;
  U.buttons = (a, box) => { const b = el('div', {style:{display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'10px'}});
    for (const tid in U.TREES) { const T = U.TREES[tid]; b.appendChild(el('button', {cls:'wlu-open wlu-open-' + tid, style:{flex:'1 1 200px', minHeight:'52px', border:'3px solid #221E1F', borderRadius:'14px', background:T.accent, color:'#fff', fontFamily:'inherit', fontWeight:800, fontSize:'16px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'}, onclick:() => U.open(tid, a)}, ic(T.icon, 24), el('span', null, 'Open the ' + T.title))); }
    box.appendChild(b); };
  const wrap = () => { const W = E(); if (!W || !W.ptPanel || W.ptPanel._wlu) return false; const old = W.ptPanel;
    W.ptPanel = a => { const box = old(a); try { const first = box.firstChild; box.insertBefore(U.card(a), first ? first.nextSibling : null); } catch (e) { console.error('[ultra] card', e); } return box; }; W.ptPanel._wlu = true; return true; };
  if (!wrap()) { let n = 0; const t = setInterval(() => { if (wrap() || ++n > 40) clearInterval(t); }, 250); }
})();
