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
  // ---------- the tree screen (Ultra Tree now, Mega Tree in build 3): a drawn tree, tap a node, buy it on its card ----------
  // House style: bold even black outlines, flat warm colours, one darker shade, wood grain on the trunk. Escape or Close leaves.
  let ov = null;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const layout = (portrait, nb) => { const L = portrait ? {W:600, H:900, r:22, trunk:[300, 885, 300, 150], br:[[300, 730, 40, 610], [300, 590, 560, 470], [300, 450, 40, 330], [300, 310, 560, 190]]}
      : {W:960, H:600, r:26, trunk:[480, 585, 480, 280], br:[[480, 430, 70, 345], [480, 310, 240, 95], [480, 310, 720, 95], [480, 430, 890, 345]]};
    L.br = L.br.slice(0, nb); return L; };
  const posOf = (L, bi, i, n) => { const [x0, y0, x1, y1] = L.br[bi], t = .26 + (i / Math.max(1, n - 1)) * .74; return {x:x0 + (x1 - x0)*t, y:y0 + (y1 - y0)*t}; };
  U.open = (tid, a) => { if (ov) U.close(); const T = U.TREES[tid]; if (!T) return; let sel = null;
    const FONT = (window.Arcade && window.Arcade.font) || 'sans-serif', box = el('div', {cls:'wlu-ov', style:{position:'fixed', inset:'0', zIndex:'9000', background:'rgba(34,30,31,.55)', display:'flex', alignItems:'center', justifyContent:'center', padding:'10px', fontFamily:FONT}});
    const pan = el('div', {style:{background:'#F3EAD6', border:'3px solid #221E1F', borderRadius:'18px', width:'min(1000px, 100%)', maxHeight:'100%', display:'flex', flexDirection:'column', overflow:'hidden', color:'#3b2a17'}});
    const head = el('div', {style:{display:'flex', alignItems:'center', gap:'10px', padding:'10px 14px', borderBottom:'3px solid #221E1F', background:'#E8DCC0', flexWrap:'wrap'}});
    const cv = el('canvas', {cls:'wlu-cv', style:{display:'block', width:'100%', touchAction:'manipulation', cursor:'pointer', background:'#EFE3C8'}});
    const card = el('div', {cls:'wlu-tcard', style:{padding:'10px 14px 14px', borderTop:'3px solid #221E1F', minHeight:'92px'}});
    pan.append(head, cv, card); box.appendChild(pan); document.body.appendChild(box); ov = {box, a, tid};
    const g = cv.getContext('2d'); let L, sc = 1;
    const P = () => a.P();
    const fill = () => { head.textContent = ''; const f = T.free(P());
      head.append(ic(T.icon, 30), el('div', {style:{fontWeight:800, fontSize:'20px', flex:'1 1 auto'}}, T.title), el('div', {cls:'wlu-free', style:{fontWeight:800, fontSize:'15px'}}, f + ' ' + T.cur + (f == 1 ? '' : 's') + ' to spend'),
        el('button', {cls:'wlu-close', style:{border:'2px solid #221E1F', borderRadius:'999px', background:'#fff', fontFamily:'inherit', fontWeight:800, fontSize:'14px', padding:'6px 16px', cursor:'pointer', minHeight:'40px'}, onclick:() => U.close()}, 'Close'));
      cardFill(); draw(); };
    const cardFill = () => { card.textContent = ''; const p = P();
      if (!sel) { card.append(el('div', {style:{fontSize:'14px', lineHeight:'1.5'}}, 'Tap a node to see what it does. Each branch is bought in order, and only the strongest node on a branch counts. Everything here is permanent: nothing is reset by a Rebirth or a Prestige.')); return; }
      const nd = U.node(sel), c = U.can(p, sel), own = U.has(p, sel), B = T.boughs[nd.b];
      card.append(el('div', {style:{display:'flex', gap:'8px', alignItems:'center', fontWeight:800, fontSize:'18px'}}, ic(B.icon, 24), el('span', null, nd.n + ' · ' + B.n + ' ' + ROMAN[nd.i])),
        el('div', {style:{fontSize:'14px', margin:'4px 0 8px'}}, nd.d));
      const btn = el('button', {cls:'wlu-buy', style:{border:'3px solid #221E1F', borderRadius:'14px', background:c.ok ? '#F9BF01' : '#D8CFBE', color:'#221E1F', fontFamily:'inherit', fontWeight:800, fontSize:'16px', padding:'8px 18px', minHeight:'46px', cursor:c.ok ? 'pointer' : 'default'}},
        own ? 'Owned' : c.why == 'req' ? 'Buy ' + c.req.n + ' first' : c.why == 'stars' ? 'Needs ' + nd.cost + ' ' + T.cur + (nd.cost == 1 ? '' : 's') + ' (' + c.short + ' more)' : 'Buy for ' + nd.cost + ' ' + T.cur + (nd.cost == 1 ? '' : 's'));
      if (!c.ok) btn.disabled = true;
      btn.addEventListener('click', () => { const p2 = P(), patch = U.buy(p2, sel); if (!patch) { a.sfx && a.sfx('bad'); return; } a.setP(patch); a.sfx && a.sfx('win'); a.toast && a.toast(T.title.toUpperCase() + ' · ' + nd.n.toUpperCase() + ' · ' + nd.d.toUpperCase()); fill(); });
      card.append(btn); };
    const draw = () => { const w = Math.max(280, pan.clientWidth), portrait = w < 620; L = layout(portrait, T.boughs.length);
      const maxH = Math.max(240, window.innerHeight - 230), cssW = Math.min(w, maxH * L.W / L.H), cssH = cssW * L.H / L.W, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'; cv.style.margin = '0 auto'; cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr); sc = cssW / L.W;
      g.setTransform(cv.width / L.W, 0, 0, cv.height / L.H, 0, 0); const p = P(), INK = '#221E1F';
      g.fillStyle = '#EFE3C8'; g.fillRect(0, 0, L.W, L.H);                                   // warm wall
      g.fillStyle = '#E6D7B6'; for (let x = 0; x < L.W; x += 120) g.fillRect(x, 0, 60, L.H);     // soft panels
      g.fillStyle = '#A9B88F'; g.fillRect(0, L.H - 40, L.W, 40); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, L.H - 40); g.lineTo(L.W, L.H - 40); g.stroke();   // sage ground
      const limb = (x0, y0, x1, y1, wd) => { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = wd + 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#8A5A34'; g.lineWidth = wd; g.stroke();
        g.strokeStyle = '#6E4528'; g.lineWidth = Math.max(2, wd*.18); g.beginPath(); g.moveTo(x0 + wd*.2, y0); g.lineTo(x1 + wd*.12, y1); g.stroke(); };
      const [tx0, ty0, tx1, ty1] = L.trunk; L.br.forEach(([x0, y0, x1, y1]) => limb(x0, y0, x1, y1, portrait ? 16 : 20)); limb(tx0, ty0, tx1, ty1, portrait ? 40 : 46);
      g.strokeStyle = '#6E4528'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(tx0 - 12 + k*8, ty0 - 10); g.lineTo(tx1 - 12 + k*8, ty1 + 30); g.stroke(); }   // wood grain
      T.boughs.forEach((B, bi) => B.nodes.forEach((nd, i) => { const q = posOf(L, bi, i, B.nodes.length), id = nd[0], own = U.has(p, id), c = U.can(p, id), r = L.r;
        if (sel == id) { g.fillStyle = 'rgba(249,191,1,.55)'; g.beginPath(); g.arc(q.x, q.y, r + 12, 0, Math.PI*2); g.fill(); }
        g.fillStyle = own ? T.accent : c.ok ? '#F9BF01' : c.why == 'stars' ? '#E8DCC0' : '#C9C2B4'; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI*2); g.fill();
        g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(q.x, q.y, r, Math.PI*.15, Math.PI*.85); g.fill();     // one flat darker shade (light from above)
        g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI*2); g.stroke();
        const A = window.Arcade; if (A && A.icon) A.icon.draw(g, B.icon, q.x, q.y, r*1.15);
        g.fillStyle = INK; g.font = '800 ' + Math.round(r*.62) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(ROMAN[i], q.x, q.y + r + 4); }));
      g.textBaseline = 'alphabetic'; T.boughs.forEach((B, bi) => { const q = posOf(L, bi, B.nodes.length - 1, B.nodes.length), up = !portrait && q.y > L.H*.5 ? 1 : -1; g.fillStyle = INK; g.font = '800 ' + (portrait ? 18 : 20) + 'px ' + FONT; g.textAlign = 'center'; g.fillText(B.n, Math.min(L.W - 70, Math.max(70, q.x)), q.y + (up > 0 ? L.r + 46 : -L.r - 12)); }); };
    cv.addEventListener('click', e => { const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / sc, y = (e.clientY - rc.top) / sc; let hit = null;
      T.boughs.forEach((B, bi) => B.nodes.forEach((nd, i) => { const q = posOf(L, bi, i, B.nodes.length); if (Math.hypot(q.x - x, q.y - y) < L.r + 12) hit = nd[0]; }));
      sel = hit; cardFill(); draw(); });
    const onKey = e => { if (e.key == 'Escape') { e.preventDefault(); e.stopPropagation(); U.close(); } };
    document.addEventListener('keydown', onKey, true); window.addEventListener('resize', draw); ov.off = () => { document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', draw); };
    box.addEventListener('click', e => { if (e.target === box) U.close(); });
    U._dbg = {sel:id => { sel = id; cardFill(); draw(); }, pos:id => { const nd = U.node(id), q = posOf(L, nd.b, nd.i, T.boughs[nd.b].nodes.length), rc = cv.getBoundingClientRect(); return {x:rc.left + q.x*sc, y:rc.top + q.y*sc}; }};
    fill(); };
  U.close = () => { if (!ov) return; const a = ov.a; ov.off && ov.off(); ov.box.remove(); ov = null; try { a.rerender && a.rerender(); } catch (e) {} };
  U.isOpen = () => !!ov;
  U.buttons = (a, box) => { const b = el('div', {style:{display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'10px'}});
    for (const tid in U.TREES) { const T = U.TREES[tid]; b.appendChild(el('button', {cls:'wlu-open wlu-open-' + tid, style:{flex:'1 1 200px', minHeight:'52px', border:'3px solid #221E1F', borderRadius:'14px', background:T.accent, color:'#fff', fontFamily:'inherit', fontWeight:800, fontSize:'16px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'}, onclick:() => U.open(tid, a)}, ic(T.icon, 24), el('span', null, 'Open the ' + T.title))); }
    box.appendChild(b); };
  const wrap = () => { const W = E(); if (!W || !W.ptPanel || W.ptPanel._wlu) return false; const old = W.ptPanel;
    W.ptPanel = a => { const box = old(a); try { const first = box.firstChild; box.insertBefore(U.card(a), first ? first.nextSibling : null); } catch (e) { console.error('[ultra] card', e); } return box; }; W.ptPanel._wlu = true; return true; };
  if (!wrap()) { let n = 0; const t = setInterval(() => { if (wrap() || ++n > 40) clearInterval(t); }, 250); }
})();
