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
  U.diaLayers = P => U.DIA_ULTRA * U.ultra(P) + U.DIA_MEGA * U.mega(P) + (P.diaExtra || 0);   // added to economy.js E.diamonds
  // hooks for the trees (builds 2 and 3) to add to; each returns a number
  U.fx = U.fx || {perPrestige:() => 0};
  // called by the app right after a Rebirth is saved (P0 = before, P1 = after). Returns {patch, msgs} or null.
  U.onRebirth = (P0, P1) => { let dia = 0; const msgs = [];
    const s0 = P0.rbStr || {}, s1 = P1.rbStr || {};
    if (s1.n && s1.d !== s0.d && s1.n % U.STREAK_DAYS == 0) { dia += 1; msgs.push(s1.n + '-DAY REBIRTH STREAK · +1 DIAMOND STAR'); }
    if (P0.rbFast && P1.rbFast && P1.rbFast < P0.rbFast) { dia += 1; msgs.push('FASTEST REBIRTH EVER · +1 DIAMOND STAR'); }
    const pUp = U.prestige(P1) - U.prestige(P0), per = U.fx.perPrestige(P1) || 0; if (pUp > 0 && per > 0) { dia += pUp * per; msgs.push('PRESTIGE · +' + (pUp * per) + ' EXTRA DIAMOND STAR' + (pUp * per == 1 ? '' : 'S')); }
    const uUp = U.ultra(P1) - U.ultra(P0), mUp = U.mega(P1) - U.mega(P0);
    if (mUp > 0) msgs.unshift('MEGA PRESTIGE ' + U.mega(P1) + ' · +' + mUp + ' MEGA STAR' + (mUp == 1 ? '' : 'S') + ' · +' + (mUp * U.DIA_MEGA) + ' DIAMOND STARS');
    if (uUp > 0) msgs.unshift('ULTRA PRESTIGE ' + U.ultra(P1) + ' · +' + uUp + ' ULTRA STAR' + (uUp == 1 ? '' : 'S') + ' · +' + (uUp * U.DIA_ULTRA) + ' DIAMOND STARS');
    if (!dia && !msgs.length) return null;
    return {patch: dia ? {diaExtra: (P1.diaExtra || 0) + dia} : null, msgs};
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
  const wrap = () => { const W = E(); if (!W || !W.ptPanel || W.ptPanel._wlu) return false; const old = W.ptPanel;
    W.ptPanel = a => { const box = old(a); try { const first = box.firstChild; box.insertBefore(U.card(a), first ? first.nextSibling : null); } catch (e) { console.error('[ultra] card', e); } return box; }; W.ptPanel._wlu = true; return true; };
  if (!wrap()) { let n = 0; const t = setInterval(() => { if (wrap() || ++n > 40) clearInterval(t); }, 250); }
})();
