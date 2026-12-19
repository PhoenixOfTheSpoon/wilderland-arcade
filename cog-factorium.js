// Wilderland Arcade · COG HOLLOW · THE FACTORIUM (cog-factorium.js). Jonah, Dec 17: "add super expensive factoriums which raw produce more advanced
// items up to 4 processes in"; his answers: you pick the item it makes, 5,000,000 coins each, the SAME speed as the chain, anything up to 4 steps from raw.
//  - One machine (Deep tab), 1 tile. Its recipe list is BUILT from every other machine's recipes the first time it is needed (so later tiers join by
//    themselves): every item that is 1 to 4 steps from raw things (a raw thing = something no recipe makes).
//  - Each recipe eats only RAW things, the same totals the cheapest-in-steps chain would use, and takes as long as that chain's slowest step with one
//    machine for each step (pipeline speed): "same speed as the chain". Where a chain gives fractions (2 wire from 1 copper plate) a batch makes the
//    smallest whole number of items (at most 12; past that the raws are rounded up).
//  - Pick what it makes on its card (b.rc, like every other machine). It holds enough of each raw for two batches (CX.buf).
//  - Saves: nothing new (an ordinary building). Price 5,000,000 (Jonah); power 25 and the art are the builder's first guesses.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(); if (!k0 || !k0.BD || !k0.IT) return;
  const INK = '#121313', MAXD = 4, PRICE = 5000000;
  const BDF = {factorium:{n:'Factorium', cost:PRICE, grp:'deep', col:'#9a7a3a', anyRaw:1 /* left out of the Recipe Book's and Explain's 'made in' lists, which show the real chain */, d:'Pick an item on its card: it makes it out of nothing, with no materials put in, for anything up to 4 steps from raw, as fast as the whole chain of machines would. It makes nothing until you pick an item.', rec:[]}};
  Object.assign(k0.BD, BDF);
  { const at = k0.TOOLS.indexOf('del'); if (!k0.TOOLS.includes('factorium')) k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, 'factorium'); }
  if (CX.PW) CX.PW.factorium = 25;
  // ---------- the recipe list ----------
  let built = '', REC = [];
  const sig = () => { let n = 0; for (const t in K().BD) if (t != 'factorium' && K().BD[t].rec) n += K().BD[t].rec.length; return n + ':' + Object.keys(K().IT).length; };
  const build = () => { const s = sig(); if (s == built) return REC; built = s; const BD = K().BD, IT = K().IT, prod = {};
    for (const t in BD) { if (t == 'factorium' || !BD[t].rec) continue; BD[t].rec.forEach((r, i) => { for (const q in r.out) (prod[q] = prod[q] || []).push({t, i, r}); }); }
    const D = {}, busy = {};
    const depth = q => { if (q in D) return D[q]; if (!prod[q]) return (D[q] = 0); if (busy[q]) return Infinity; busy[q] = 1; let best = Infinity, via = null;
      for (const p of prod[q]) { let d = 1; for (const k in p.r.in) { d = Math.max(d, 1 + depth(k)); if (d > MAXD + 1) break; } if (d < best) { best = d; via = p; } }
      busy[q] = 0; D[q] = best; if (via) VIA[q] = via; return best; };
    const VIA = {}; Object.keys(IT).forEach(depth);
    const expand = (q, n, raws, steps) => { if (!prod[q] || !VIA[q]) { raws[q] = (raws[q] || 0) + n; return; } const p = VIA[q], o = p.r.out[q] || 1, runs = n/o, key = p.t + '#' + p.i; steps[key] = (steps[key] || 0) + runs*p.r.t; for (const k in p.r.in) expand(k, runs*p.r.in[k], raws, steps); };
    REC = [];
    for (const q of Object.keys(IT).sort()) { const d = D[q]; if (!(d >= 1 && d <= MAXD) || !VIA[q]) continue; const raws = {}, steps = {}; expand(q, 1, raws, steps); if (!Object.keys(raws).length) continue;
      let N = 1; for (; N <= 12; N++) if (Object.values(raws).every(v => Math.abs(v*N - Math.round(v*N)) < 1e-6)) break; if (N > 12) N = 1;
      const inn = {}; for (const k in raws) inn[k] = Math.max(1, Math.ceil(raws[k]*N - 1e-6));
      const slow = Math.max(...Object.values(steps));   // seconds a chain with one machine per step needs for each item, at the slowest step
      REC.push({in:{}, raw:inn /* what the chain WOULD use; shown nowhere, kept for tests */, free:1, out:{[q]:N}, t:+(slow*N).toFixed(2), d, steps:Object.keys(steps).length}); }   /* 38i Jonah, Dec 19: "you don't have to insert all of the materials it just comes out like that": a Factorium needs NOTHING put in; it still needs power, a picked item and the chain's time */
    BDF.factorium.rec.length = 0; REC.forEach(r => BDF.factorium.rec.push(r)); return REC; };
  // the core reads BD.factorium.rec directly: keep it filled (cheap: rebuilt only when the recipe count changes)
  const fill = () => { try { build(); } catch (e) { console.warn('[factorium]', e); } };
  const l0 = CX.loaded; CX.loaded = function () { if (l0) l0.apply(this, arguments); fill(); };
  const o0 = CX.opened; CX.opened = function () { if (o0) o0.apply(this, arguments); fill(); };
  setTimeout(fill, 0);
  // enough room for two batches of every raw it needs
  const bf0 = CX.buf; CX.buf = b => { const add = bf0 ? bf0(b) : 0; if (!b || b.t != 'factorium') return add; const R = BDF.factorium.rec[b.rc != null ? b.rc : -1]; return add; };   /* 38i: nothing goes in, so no input room is needed */
  // the Deep tab rule (the Deep machines' own lock, if that add-on is there)
  const lk0 = CX.locked; CX.locked = t => { const w = lk0 ? lk0(t) : ''; if (w || t != 'factorium') return w; return !CX.deep1 || CX.deep1.open() ? '' : 'The Factorium comes with the Deep machines (250,000 coins earned, or a Deep deposit placed)'; };
  // ---------- drawn art: a brass works with a window, two gears and a chimney ----------
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { if (b.t != 'factorium') return mach0 ? mach0(b, cx, cy, busy, t) : false; const kk = K(), g = kk.g, ts = kk.ts, lw = Math.max(1.5, ts*.05);
    const ink = () => { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
    const gear = (x, y, r, a, col) => { g.beginPath(); for (let i = 0; i < 16; i++) { const u = a + i*TAU/16, rr = i % 2 ? r : r*1.28; g.lineTo(x + Math.cos(u)*rr, y + Math.sin(u)*rr); } g.closePath(); g.fillStyle = col; g.fill(); ink(); g.beginPath(); g.arc(x, y, r*.35, 0, TAU); g.fillStyle = INK; g.fill(); };
    g.beginPath(); g.rect(cx + ts*.12, cy - ts*.42, ts*.12, ts*.2); g.fillStyle = '#6a5a4a'; g.fill(); ink();
    if (busy) { const u = (t*.9) % 1; g.fillStyle = 'rgba(240,236,226,' + (.7*(1 - u)).toFixed(2) + ')'; g.beginPath(); g.arc(cx + ts*.18, cy - ts*.46 - u*ts*.18, ts*(.05 + u*.06), 0, TAU); g.fill(); }
    kk.rr(cx - ts*.36, cy - ts*.26, ts*.72, ts*.6, ts*.08); g.fillStyle = '#c9a24a'; g.fill(); ink();
    kk.rr(cx - ts*.24, cy - ts*.14, ts*.22, ts*.2, ts*.04); g.fillStyle = busy ? '#ffd27a' : '#5a4a3a'; g.fill(); ink();
    const a = busy ? t*2 : 0; gear(cx + ts*.16, cy + ts*.02, ts*.1, a, '#e8dcc0'); gear(cx - ts*.12, cy + ts*.2, ts*.07, -a*1.4, '#d8c8a0'); };
  // a search box over the recipe list (95 or more buttons)
  const cm0 = CX.cardMore; CX.cardMore = (b, card) => { if (cm0) cm0(b, card); if (b.t != 'factorium') return; const k = K(), btns = [...card.querySelectorAll('[data-rc]')]; if (btns.length < 2) return;
    const inp = k.el('input', {width:'100%', boxSizing:'border-box', font:'700 14px "Uncut Sans",system-ui,sans-serif', padding:'7px 10px', border:'2px solid #121313', borderRadius:'10px', margin:'4px 0'}); inp.placeholder = 'Search: gear, wire, motor...'; inp.dataset.facSearch = '1';
    const R = BDF.factorium.rec; inp.oninput = () => { const q = inp.value.trim().toLowerCase(); btns.forEach(bt => { const i = +bt.dataset.rc; if (i < 0) { bt.style.display = q ? 'none' : ''; return; } const r = R[i], nm = r ? Object.keys(r.out).map(o => (k.IT[o] ? k.IT[o].n : o)).join(' ').toLowerCase() : ''; bt.style.display = !q || nm.includes(q) ? '' : 'none'; }); };
    inp.onkeydown = e => e.stopPropagation(); btns[0].before(inp); };
  CX.factorium = {build, rec:() => build(), PRICE, MAXD};
})();
