// Wilderland Arcade · COG HOLLOW · EXPLAIN, stage X1 (cog-explain.js, 34u). Jonah, Dec 15 13:50: "add an explanation for every item in an
// explanation tab". An "Explain" button (it lands under More by itself, cog-more.js) opens a card that lists EVERY item (K.IT) with its drawn
// icon and a few plain lines: what it is, where it comes from, what it is used for and what it sells for.
// EVERY FACT IS READ FROM THE GAME'S OWN DATA when the card opens, so it cannot drift from the game:
//   what it is ......... worked out from the recipes (dug / liquid / part / finished good / left over)
//   where from ......... the patches of each level (LV[id].nodes; Home's are noted when this file loads), CX.rawNote, CX.DEP (bought deposits),
//                        and every recipe in K.BD that makes it (machine, tool tab, what goes in, what comes out, seconds)
//   used for ........... every recipe that takes it, the machines that burn it (FUEL below, checked against the machines' own text by the
//                        test), machine / belt / arm / dock upgrades (CX.cost), the big projects (CX.proj.PROJ) and Hollow Town (CX.town.PLOTS)
//   sells for .......... K.IT[q].v, and what a dock pays right now (CX.sell) when that is different
// NOTHING IS SAVED and nothing in the game changes. No file outside this one was changed except ADDONS.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0 || !CX.panel) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif';
  const HOME_KINDS = new Set(k0.NODES.filter(n => n[3] != 'dep').map(n => n[2]));   // this file loads before the first open: K.NODES is still Home's
  // machines that burn a thing without a recipe (their own text says so; dev-tests/cog-explain.js checks each against K.BD[t].d)
  const FUEL = {boiler:['coal', 'water'], heater:['coal']};
  const TAB = {proc:'Processing', adv:'Factory', craft:'Crafts', move:'Move'};
  const nm = q => { const i = K().IT[q]; return i ? i.n : q; };
  const fmt = v => v >= 100 ? Math.round(v).toLocaleString('en-US') : String(+v.toFixed(2));
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const side = o => list(Object.entries(o).map(([q, n]) => n + ' ' + nm(q)));
  const secs = t => (+t.toFixed(1)) + (t == 1 ? ' second' : ' seconds');
  const makers = q => { const out = []; for (const [t, b] of Object.entries(K().BD)) if (!b.anyRaw) (b.rec || []).forEach(r => { if (r.out[q]) out.push({t, r}); }); return out; };
  const users = q => { const out = []; for (const [t, b] of Object.entries(K().BD)) if (!b.anyRaw) (b.rec || []).forEach(r => { if (r.in[q]) out.push({t, r}); }); return out; };
  const levels = q => { const out = []; if (HOME_KINDS.has(q)) out.push('Home'); const LV = (CX.lv && CX.lv.LV) || {}; for (const [id, L] of Object.entries(LV)) if (id != 'home' && (L.nodes || []).some(n => n[2] == q)) out.push(L.n); return out; };
  const depOf = q => (CX.DEP || []).find(d => d[0] == q) || null;
  const isRaw = q => levels(q).length > 0 || !!(CX.rawNote && CX.rawNote[q]) || (!makers(q).length && !!depOf(q));
  const isLiq = q => !!(CX.pipes && CX.pipes.LIQ && CX.pipes.LIQ.includes(q));
  // upgrades: ask the game what each step costs (machines Mk I to V and VI, belts, Picker Arms, the dock)
  const upUse = q => { const out = [], has = (b, ms) => ms.some(m => { try { const c = CX.cost(b, m); return !!(c && c.m && c.m[q]); } catch (e) { return false; } });
    if (!CX.cost) return out; if (has({t:'smelt'}, [1, 2, 3, 4, 5])) out.push('machines'); if (has({t:'belt'}, [1, 2, 3])) out.push('belts'); if (has({t:'arm'}, [1, 2])) out.push('Picker Arms'); if (!out.includes('machines') && has({t:'dock'}, [1, 2, 3, 4])) out.push('the Truck Dock'); return out; };
  const projUse = q => { const out = [], P = (CX.proj && CX.proj.PROJ) || {}, LV = (CX.lv && CX.lv.LV) || {}; for (const [id, p] of Object.entries(P)) if ((p.stages || []).some(s => s[1] && s[1][q])) out.push(p.n + (LV[id] ? ' (' + LV[id].n + ')' : '')); return out; };
  const townUse = q => { const P = (CX.town && CX.town.PLOTS) || []; return {built:P.some(p => p.b == q), asked:P.some(p => p.ask && p.ask[q])}; };
  const fuelUse = q => Object.keys(FUEL).filter(t => K().BD[t] && FUEL[t].includes(q)).map(t => K().BD[t].n);
  // ---------- the facts about one item, as plain lines ----------
  const facts = q => { const k = K(), it = k.IT[q], M = makers(q), U = users(q), raw = isRaw(q), lv = levels(q), dep = depOf(q), fu = fuelUse(q), up = upUse(q), pj = projUse(q), tw = townUse(q);
    const made = [...new Set(U.flatMap(u => Object.keys(u.r.out)))].filter(o => o != q), other = fu.length || up.length || pj.length || tw.built || tw.asked;
    const byProduct = !raw && M.length > 0 && M.every(m => Object.keys(m.r.out)[0] != q);
    // what it is
    let what; if (raw) what = isLiq(q) ? 'A liquid from the ground. It can travel in pipes as well as on belts.' : 'A raw material: it comes out of the ground.';
    else if (byProduct) what = 'Left over: it comes out next to ' + list([...new Set(M.map(m => nm(Object.keys(m.r.out)[0])))]) + '.';
    else if (!M.length) what = 'A thing no machine makes.';
    else if (made.length) what = 'A part: a machine makes it, and other machines use it.';
    else what = 'A finished good: a machine makes it, and no other machine uses it.';
    // where it comes from
    const from = []; if (raw) { if (CX.rawNote && CX.rawNote[q]) from.push(CX.rawNote[q]); else if (lv.length) from.push('Put a Gatherer on a ' + it.n.toLowerCase() + ' patch. Levels with patches: ' + list(lv) + '.');
      if (dep && !(CX.rawNote && CX.rawNote[q])) from.push('You can also buy a deposit of it in Deposits (' + fmt(dep[1]) + ' coins).'); }
    M.forEach((m, i) => { const b = k.BD[m.t]; from.push((i ? 'Or in the ' : 'Made in the ') + b.n + ' (' + (TAB[b.grp] || 'Make') + ' tab): ' + side(m.r.in) + ' make' + (Object.keys(m.r.in).length == 1 && Object.values(m.r.in)[0] == 1 ? 's ' : ' ') + side(m.r.out) + ' in ' + secs(m.r.t) + '.'); });
    if (!from.length) from.push('It comes in from contracts.');
    // what it is used for
    const use = []; if (made.length) use.push('Machines turn it into ' + list(made.map(nm)) + '.');
    if (fu.length) use.push('The ' + list(fu) + ' burn' + (fu.length == 1 ? 's' : '') + ' it.');
    if (up.length) use.push('Upgrading ' + list(up) + ' takes some.');
    if (pj.length) use.push('Needed for ' + list(pj) + '.');
    if (tw.built) use.push('Hollow Town places one when you sell it.'); if (tw.asked) use.push('Hollow Town asks for it.');
    if (!made.length && !other) use.push('Nothing else needs it: sell it at a dock.');
    // what it sells for
    const base = it.v, nowV = base*(CX.sell ? CX.sell(q) : 1), sell = fmt(base) + (base == 1 ? ' coin' : ' coins') + ' at a dock' + (Math.abs(nowV - base) > .004 ? ' (' + fmt(nowV) + ' for you right now)' : '') + '.';
    return {q, n:it.n, what, from, use, sell, raw, liquid:raw && isLiq(q), byProduct, base, made, makers:M.map(m => m.t), lv}; };
  const GROUPS = [['Dug from the ground', f => f.raw], ['Parts', f => !f.raw && f.base < 100], ['Big builds and inventions', f => !f.raw && f.base >= 100]];
  const all = () => Object.keys(K().IT).map(facts);
  // ---------- the card ----------
  const line = (el, label, txt, tag) => { const d = el('div', {fontSize:'13px', margin:'1px 0'}); d.append(el('b', null, label + ': '), document.createTextNode(txt)); d.dataset.exLine = tag; return d; };
  const open = jump => CX.panel('Explain: every item', 'explain', (c, el) => { const F = all(); c.dataset.exCount = F.length;
    c.append(el('div', {fontSize:'13px', margin:'4px 0 6px'}, 'What each thing is, where it comes from, what it is used for and what it sells for. All ' + F.length + ' are here.'));
    const nav = el('div', {display:'flex', flexWrap:'wrap', gap:'4px', marginBottom:'4px'}); c.append(nav);
    GROUPS.forEach(([title, f], gi) => { const rows = F.filter(f).sort((a, b) => a.base - b.base || a.n.localeCompare(b.n)); if (!rows.length) return;
      const h = el('div', {font:'900 15px ' + FONT, margin:'10px 0 2px', padding:'3px 8px', background:INK, color:'#EDE9D8', borderRadius:'8px'}, title + ' (' + rows.length + ')'); h.dataset.exGroup = gi; c.append(h);
      const nb = CX.btn(title, () => h.scrollIntoView({block:'start'}), {background:'#fff', margin:'0', padding:'6px 9px', fontSize:'12px'}); nb.dataset.exJump = gi; nav.append(nb);
      for (const f of rows) { const row = el('div', {padding:'7px 0', borderBottom:'1px solid #c8c0b0'}); row.dataset.ex = f.q;
        const head = el('div', {display:'flex', alignItems:'center', gap:'8px'}), nmEl = el('div', {font:'900 15px ' + FONT, flex:'1'}, f.n); head.append(CX.icon(f.q, 30), nmEl);
        if (f.makers.length && CX.openRecipes) { const rb = CX.btn('Recipe', () => CX.openRecipes(f.q), {background:'#D5F367', margin:'0', padding:'5px 9px', fontSize:'12px'}); rb.dataset.exRecipe = f.q; rb.title = 'How to make it, step by step'; head.append(rb); }
        row.append(head, line(el, 'What it is', f.what, 'what'), line(el, 'Where it comes from', f.from.join(' '), 'from'), line(el, 'Used for', f.use.join(' '), 'use'), line(el, 'Sells for', f.sell, 'sell')); c.append(row); } });
    if (jump) { const t = c.querySelector('[data-ex="' + jump + '"]'); if (t) setTimeout(() => { try { t.scrollIntoView({block:'start'}); } catch (e) {} }, 0); } });
  // ---------- the button ----------
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    const btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#F4E4C1', color:INK, cursor:'pointer'}, 'Explain'); btn.dataset.b = 'explain'; btn.title = 'What every item is, where it comes from and what it is for';
    btn.onclick = () => { open(); btn.blur(); }; box.append(btn); try { k.layout(); } catch (e) {} };
  CX.explain = {open, facts, all, FUEL, GROUPS, _home:HOME_KINDS};
})();
