// Cog Hollow · skins and the Worth list (32t).
// Jonah: "add skins like tunnels can look like portals and stuff". Answered: tunnels, belts, storage chests and the docks;
// each skin is bought once with coins; a skin can be set for every piece of a kind (the Skins button) and changed on one piece (its Look card).
// Also: "a button at the top that shows what everything is worth with most worth at the top and least worth at the bottom".
// Saves: G.sk = {own:{id:1}, def:{kind:id}}; a piece may carry b.sk ('base' = plain, an id = that skin, none = the kind's default).
(() => {
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, F = '"Uncut Sans",system-ui,sans-serif';
  const KINDS = [['tunnel', 'Tunnels'], ['belt', 'Belts'], ['chest', 'Storage Chests'], ['dock', 'Truck Dock and Selling Docks']];
  const SK = [
    {id:'pipe', k:'tunnel', n:'Pipe', c:25000}, {id:'shaft', k:'tunnel', n:'Mine Shaft', c:40000}, {id:'portal', k:'tunnel', n:'Portal', c:50000},
    {id:'channel', k:'belt', n:'Water Channel', c:40000}, {id:'rail', k:'belt', n:'Rail Track', c:60000}, {id:'neon', k:'belt', n:'Neon', c:150000},
    {id:'barrel', k:'chest', n:'Barrel', c:25000}, {id:'crate', k:'chest', n:'Crate', c:30000}, {id:'vault', k:'chest', n:'Vault Safe', c:100000},
    {id:'boat', k:'dock', n:'Boat Dock', c:60000}, {id:'train', k:'dock', n:'Train Station', c:75000}, {id:'airship', k:'dock', n:'Airship Pad', c:150000}];
  CX.SKINS = SK;
  const kindOf = t => t == 'tunnel' ? 'tunnel' : t == 'belt' ? 'belt' : t == 'chest' ? 'chest' : (t == 'dock' || t == 'dock2') ? 'dock' : null;
  const st = () => { const G = K().G; G.sk = G.sk || {}; G.sk.own = G.sk.own || {}; G.sk.def = G.sk.def || {}; return G.sk; };
  const skinOf = b => { const kd = kindOf(b.t); if (!kd || !K() || !K().G) return null; const S = st(); const id = b.sk === 'base' ? null : (b.sk || S.def[kd]); return id && S.own[id] ? id : null; };
  CX.skinOf = skinOf;
  const rr = (g, x, y, w, h, r) => K().rr(x, y, w, h, r);
  const circ = (g, x, y, r, fill, line) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); } };
  const tile = (g, x, y, ts) => { g.fillStyle = '#4a4650'; rr(g, x + 2, y + 2, ts - 4, ts - 4, 6); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 2; g.stroke(); };

  // ---------- belts: colours plus a little decoration under the arrows ----------
  CX.beltLook = b => { const s = skinOf(b); if (!s) return null;
    if (s == 'rail') return {bed:'#5a4030', chev:'#f0e2c0', deco:(g, ts) => { g.strokeStyle = '#3a2818'; g.lineWidth = Math.max(2, ts*.07); for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(j*ts*.2, -ts*.32); g.lineTo(j*ts*.2, ts*.32); g.stroke(); } g.strokeStyle = '#a8a8b0'; g.lineWidth = Math.max(1.5, ts*.05); for (const yy of [-.22, .22]) { g.beginPath(); g.moveTo(-ts*.46, yy*ts); g.lineTo(ts*.46, yy*ts); g.stroke(); } }};
    if (s == 'channel') return {bed:'#2f6f9f', chev:'#d8f0ff', deco:(g, ts) => { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.5; for (const yy of [-.28, .28]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -ts*.45 + i*ts*.1125, y2 = yy*ts + Math.sin(i*1.6)*ts*.03; if (i) g.lineTo(xx, y2); else g.moveTo(xx, y2); } g.stroke(); } }};
    if (s == 'neon') return {bed:'#191324', chev:'#ff4fd8', glow:'#ff4fd8'};
    return null; };

  // ---------- tunnels, chests and docks ----------
  const d0 = CX.drawB; CX.drawB = (b, x, y, t) => { const s = skinOf(b); if (!s || b.t == 'belt') return d0 ? d0(b, x, y, t) : false;
    const k = K(), g = k.g, ts = k.ts, cx = x + ts/2, cy = y + ts/2;
    if (b.t == 'tunnel') { const ex = CX.tunnelExit && CX.tunnelExit(b), pr = !ex && CX.tunnelPair && CX.tunnelPair(b); tile(g, x, y, ts); g.save(); g.translate(cx, cy); g.rotate(b.d*Math.PI/2);
      if (s == 'portal') { const col = ex ? '#5ad8f0' : '#b46af0', R = ts*.32; g.fillStyle = '#121018'; g.beginPath(); g.ellipse(0, 0, R*.62, R, 0, 0, TAU); g.fill();
        g.lineWidth = Math.max(2, ts*.07); for (let i = 0; i < 3; i++) { g.strokeStyle = i == 1 ? '#ffffff' : col; g.globalAlpha = i == 1 ? .6 : 1; const a = t*(ex ? -3 : 3) + i*TAU/3; g.beginPath(); g.ellipse(0, 0, R*.62 - i*ts*.04, R - i*ts*.06, 0, a, a + Math.PI*1.2); g.stroke(); } g.globalAlpha = 1;
        g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, R*.62 + ts*.035, R + ts*.035, 0, 0, TAU); g.stroke(); }
      else if (s == 'pipe') { g.fillStyle = '#8a8e96'; rr(g, -ts*.38, -ts*.24, ts*.62, ts*.48, ts*.08); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#a8acb4'; rr(g, ts*.14, -ts*.3, ts*.14, ts*.6, ts*.04); g.fill(); g.stroke(); circ(g, ex ? -ts*.12 : ts*.04, 0, ts*.14, '#1a1a20'); }
      else { g.fillStyle = '#1a1410'; g.fillRect(-ts*.26, -ts*.26, ts*.52, ts*.52); g.strokeStyle = '#8a5a32'; g.lineWidth = Math.max(3, ts*.1); g.strokeRect(-ts*.26, -ts*.26, ts*.52, ts*.52); g.beginPath(); g.moveTo(-ts*.26, -ts*.12); g.lineTo(ts*.26, -ts*.12); g.stroke(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.strokeRect(-ts*.32, -ts*.32, ts*.64, ts*.64); }
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(ts*.44, 0); g.lineTo(ts*.32, -ts*.08); g.lineTo(ts*.32, ts*.08); g.closePath(); g.fill(); g.restore();
      if (!ex && !pr) { g.fillStyle = '#ff4539'; g.font = '900 ' + Math.round(ts*.42) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('!', x + ts - 7, y + ts*.4); }
      return true; }
    if (b.t == 'chest') { tile(g, x, y, ts); const endless = b.inf || (CX.rs && CX.rs('endless')); if (endless) { g.strokeStyle = '#E8C25A'; g.lineWidth = 3; rr(g, x + ts*.08, y + ts*.08, ts*.84, ts*.84, 7); g.stroke(); }
      if (s == 'barrel') { g.fillStyle = '#9a6234'; g.beginPath(); g.ellipse(cx, cy - ts*.02, ts*.27, ts*.32, 0, 0, TAU); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#4a4650'; g.lineWidth = Math.max(2, ts*.06); for (const yy of [-.16, .12]) { g.beginPath(); g.moveTo(cx - ts*.25, cy + yy*ts); g.lineTo(cx + ts*.25, cy + yy*ts); g.stroke(); } }
      else if (s == 'crate') { g.fillStyle = '#c8945a'; g.fillRect(x + ts*.2, y + ts*.2, ts*.6, ts*.56); g.strokeStyle = '#7a5030'; g.lineWidth = Math.max(2, ts*.06); g.beginPath(); g.moveTo(x + ts*.2, y + ts*.2); g.lineTo(x + ts*.8, y + ts*.76); g.moveTo(x + ts*.8, y + ts*.2); g.lineTo(x + ts*.2, y + ts*.76); g.stroke(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.strokeRect(x + ts*.2, y + ts*.2, ts*.6, ts*.56); }
      else { g.fillStyle = '#6a6e78'; rr(g, x + ts*.18, y + ts*.18, ts*.64, ts*.6, 5); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); circ(g, cx, cy - ts*.02, ts*.15, '#a8acb4', '#121313'); g.strokeStyle = '#121313'; g.lineWidth = 2; const a = t*.5; g.beginPath(); g.moveTo(cx, cy - ts*.02); g.lineTo(cx + Math.cos(a)*ts*.11, cy - ts*.02 + Math.sin(a)*ts*.11); g.stroke(); }
      const n = Object.values(b.st || {}).reduce((a, v) => a + v, 0); if (n) { g.fillStyle = 'rgba(18,19,19,.85)'; g.font = '900 ' + Math.max(8, Math.round(ts*.22)) + 'px ' + F; g.textAlign = 'center'; g.fillText(n, cx, y + ts*.95); }
      if (b.f && b.f[0]) { circ(g, x + ts*.82, y + ts*.18, ts*.12, '#EDE9D8', '#121313'); k.item(b.f[0], x + ts*.82, y + ts*.18, ts*.07); }
      return true; }
    if (b.t == 'dock' || b.t == 'dock2') {
      if (s == 'boat') { g.fillStyle = '#3a8fc8'; rr(g, x + 1, y + 3, ts - 2, ts - 6, 6); g.fill(); g.fillStyle = '#8a5a32'; g.fillRect(x + ts*.08, y + ts*.12, ts*.84, ts*.18); g.fillStyle = '#f4f0e0'; g.beginPath(); g.moveTo(x + ts*.2, y + ts*.55); g.lineTo(x + ts*.8, y + ts*.55); g.lineTo(x + ts*.68, y + ts*.78); g.lineTo(x + ts*.32, y + ts*.78); g.closePath(); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#ff5f9e'; g.fillRect(x + ts*.47, y + ts*.34, ts*.05, ts*.22); g.beginPath(); g.moveTo(x + ts*.52, y + ts*.35); g.lineTo(x + ts*.68, y + ts*.42); g.lineTo(x + ts*.52, y + ts*.5); g.fill(); }
      else if (s == 'train') { g.fillStyle = '#5a7a4a'; rr(g, x + 1, y + 3, ts - 2, ts - 6, 6); g.fill(); g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(x + ts*.08, y + ts*.32); g.lineTo(x + ts*.5, y + ts*.1); g.lineTo(x + ts*.92, y + ts*.32); g.closePath(); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#c84a3a'; rr(g, x + ts*.16, y + ts*.5, ts*.68, ts*.24, 4); g.fill(); g.stroke(); circ(g, x + ts*.3, y + ts*.78, ts*.07, '#1a1a20'); circ(g, x + ts*.7, y + ts*.78, ts*.07, '#1a1a20'); }
      else { g.fillStyle = '#4a3a6a'; rr(g, x + 1, y + 3, ts - 2, ts - 6, 6); g.fill(); g.fillStyle = '#e8c25a'; g.beginPath(); g.ellipse(cx, y + ts*.34, ts*.32, ts*.16, 0, 0, TAU); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#8a5a32'; rr(g, x + ts*.38, y + ts*.56, ts*.24, ts*.12, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + ts*.4, y + ts*.48); g.lineTo(x + ts*.42, y + ts*.56); g.moveTo(x + ts*.6, y + ts*.48); g.lineTo(x + ts*.58, y + ts*.56); g.stroke(); }
      g.fillStyle = '#ffffff'; rr(g, x + ts*.26, y + ts*.82 - ts*.17, ts*.48, ts*.17, 3); g.fill(); g.fillStyle = '#1a1a20'; g.font = '900 ' + Math.round(ts*.15) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('SELL', cx, y + ts*.8);
      return true; }
    return d0 ? d0(b, x, y, t) : false; };

  // ---------- the Skins panel ----------
  const btnCss = (on, dim) => ({display:'flex', alignItems:'center', gap:'6px', font:'700 13px ' + F, padding:'5px 10px', borderRadius:'10px', border:'2px solid ' + (dim ? '#b8b0a0' : '#121313'), background:on ? '#121313' : dim ? '#eee' : '#fff', color:on ? '#fff' : dim ? '#888' : '#121313', cursor:'pointer', margin:'2px'});
  CX.openSkins = msg => CX.panel('Skins', 'skins', (c, el) => { const k = K(), G = k.G, S = st();
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'Buy a skin once, then use it for every piece of that kind here, or for one piece on its Look card. You have ' + Math.floor(G.coins).toLocaleString() + ' coins.'));
    KINDS.forEach(([kd, nm]) => { c.append(el('div', {font:'800 14px ' + F, marginTop:'8px'}, nm)); const row = el('div', {display:'flex', flexWrap:'wrap'});
      const plain = el('button', btnCss(!S.def[kd]), 'Plain' + (!S.def[kd] ? ' (in use)' : '')); plain.dataset.skUse = kd + ':base'; plain.onclick = () => { delete S.def[kd]; k.save(); CX.openSkins(); }; row.append(plain);
      SK.filter(s => s.k == kd).forEach(s => { const own = !!S.own[s.id], use = S.def[kd] == s.id, can = G.coins >= s.c;
        const bt = el('button', btnCss(use, !own && !can), s.n + (use ? ' (in use)' : own ? ' · use for all' : ' · ' + s.c.toLocaleString()));
        bt.dataset.sk = s.id; bt.onclick = () => { if (!own) { if (G.coins < s.c) { k.say('Not enough coins (' + s.c.toLocaleString() + ' needed)'); return; } G.coins -= s.c; S.own[s.id] = 1; S.def[kd] = s.id; k.save(); CX.openSkins(s.n + ' bought and used for all your ' + nm.toLowerCase() + '.'); return; } S.def[kd] = s.id; k.save(); CX.openSkins(); }; row.append(bt); });
      c.append(row); });
    if (msg) { const m = el('div', {font:'700 13px ' + F, marginTop:'8px'}, msg); m.dataset.skMsg = '1'; c.append(m); } });

  // ---------- one piece at a time, on its Look card ----------
  const more0 = CX.cardMore; CX.cardMore = (b, card) => { if (more0) more0(b, card); const k = K(), kd = b && kindOf(b.t); if (!kd) return; const S = st(), owned = SK.filter(s => s.k == kd && S.own[s.id]), el = k.el;
    const sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}); sec.append(el('div', {font:'800 14px ' + F}, 'Skin for this one'));
    if (!owned.length) { sec.append(el('div', {fontSize:'13px'}, 'No skins bought for these yet: use the Skins button at the top.')); card.append(sec); return; }
    const row = el('div', {display:'flex', flexWrap:'wrap'}), cur = b.sk || '', defN = S.def[kd] ? (SK.find(s => s.id == S.def[kd]) || {}).n : 'Plain';
    const opt = (v, txt) => { const bt = el('button', btnCss(cur == v), txt); bt.dataset.skOne = v || 'default'; bt.onclick = () => { if (v) b.sk = v; else delete b.sk; k.save(); CX.card(b); }; row.append(bt); };
    opt('', 'Same as the rest (' + defN + ')'); opt('base', 'Plain'); owned.forEach(s => opt(s.id, s.n)); sec.append(row); card.append(sec); };

  // ---------- what everything is worth ----------
  CX.openWorth = () => CX.panel('What everything is worth', 'worth', (c, el) => { const k = K(), G = k.G, val = q => k.IT[q].v*(CX.sell ? CX.sell(q) : 1);
    const list = Object.keys(k.IT).map(q => [q, val(q)]).sort((a, b) => b[1] - a[1] || k.IT[a[0]].n.localeCompare(k.IT[b[0]].n));
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'Coins for one, sold at a dock right now. Most worth at the top.'));
    const fmt = v => v >= 100 ? Math.round(v).toLocaleString() : (+v.toFixed(2)).toString();
    list.forEach(([q, v], i) => { const r = el('div', {display:'flex', alignItems:'center', gap:'8px', padding:'3px 4px', borderBottom:'1px solid #d8d2c0', background:i % 2 ? 'transparent' : 'rgba(255,255,255,.5)'}); r.dataset.worth = q;
      r.append(el('span', {width:'24px', textAlign:'right', fontSize:'12px', color:'#777'}, String(i + 1)), CX.icon(q, 22), el('span', {flex:'1', fontWeight:'700'}, k.IT[q].n), el('span', {fontWeight:'800'}, fmt(v))); c.append(r); });
    void G; });

  // ---------- the two buttons at the top ----------
  const addBtns = () => { try { const k = K(), box = document.querySelector('[data-biz]'); if (!box) return false; if (box.querySelector('[data-b="skins"]')) return true;
      const mk = (txt, tag, bg, fn) => { const b = k.el('button', {font:'800 12px ' + F, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:bg, color:'#121313', cursor:'pointer'}, txt); b.dataset.b = tag; b.onclick = () => { fn(); b.blur(); }; box.prepend(b); };
      mk('Worth', 'worth', '#F2E08A', () => CX.openWorth()); mk('Skins', 'skins', '#b8e0c8', () => CX.openSkins()); k.layout && k.layout(); return true; } catch (e) { return true; } };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); let n = 0; const go = () => { if (!addBtns() && n++ < 40) setTimeout(go, 60); }; setTimeout(go, 30); };
})();
