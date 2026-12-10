// Wilderland Arcade · SUPER PRESTIGE (build 24t). Jonah: "when a rebirth costs the next tier (in currency) you suddenly start getting
// that new type of currency and no tickets and all the items in the shop shift their price accordingly".
// Standalone: it WRAPS the WLP functions of prizes2.js (nothing in prizes2.js is edited). Loaded after rebirth-road.js, before live-events.js.
// Save: P.sp = {k: currency step you earn (1 = Night Stars …), r: your Rebirth count when you pressed it, b: the multiplier baseline (log10), n: times, at}.
// After a Super Prestige at step k:
//  · the number in P.tickets MEANS currency k (so every price in every shop is in that currency, same numbers as before);
//  · wealth = P.tickets × 1e300^k + P.cur.lg (what you owned before is moved into P.cur.lg, nothing is lost);
//  · the global multiplier counts from ×1 again: 10^(now − b), never below ×1 (b = everything permanent you had when you pressed);
//  · Rebirth costs start again at START of the new currency, ×STEP each Rebirth, until they reach the next currency (98 Rebirths) → the button returns.
// Players without P.sp are untouched. Nothing is reset or deleted. One-way (there is no undo).
(() => {
  const A = window.Arcade = window.Arcade || {}, W = window.WLP; if (!W || W.sp || !W.needLogAt) return;
  const o = {need:W.rebirthNeed, needAt:W.needLogAt, wl:W.wealthLog, bank:W.bank, bankLog:W.bankLog, gm:W.globalMult, gml:W.globalMultLog};
  const sp = P => { const s = P && P.sp; return s && s.k > 0 ? s : null; };
  const lg10 = x => x > 0 ? Math.log10(Math.min(x, 1e300)) : 0;
  const SP = W.sp = {START:1e7, STEP:1000};
  SP.tier = P => sp(P) ? sp(P).k : 0;
  SP.unit = P => W.curName(SP.tier(P));
  SP.costTier = P => Math.floor((W.needLog(P) + 1e-9) / 300);
  SP.can = P => !!P && SP.costTier(P) > SP.tier(P);
  // ---- wraps ----
  W.rebirthNeed = P => { const s = sp(P); return s ? Math.min(1e300, SP.START * Math.pow(SP.STEP, Math.max(0, (P.rebirths||0) - s.r))) : o.need(P); };
  W.needLogAt = (P, rb) => { const s = sp(P); return s ? 300*s.k + Math.log10(W.rebirthNeed({...P, rebirths:rb})) + Math.max(0, rb - s.r - 98) * 0.0093 : o.needAt(P, rb); };
  W.wealthLog = P => { const k = SP.tier(P); if (!k) return o.wl(P); const t = Math.max(0, +P.tickets || 0); return W.ladd(W.highLog(P), t > 0 ? Math.log10(t) + 300*k : -Infinity); };
  W.bank = (P, patch) => { const r = o.bank(P, patch), k = SP.tier({...P, ...patch}); if (!r || !k) return r; const n = Math.floor(+patch.tickets / 1e300);
    return {tickets:r.tickets, cur:{lg:W.ladd(W.highLog({...P, ...(patch.cur ? {cur:patch.cur} : {})}), 300*(k + 1) + Math.log10(n))}}; };
  W.bankLog = (P, lg) => o.bankLog(P, lg + 300*SP.tier(P));
  W.globalMultLog = P => { const s = sp(P), v = o.gml(P); return s ? Math.max(0, v - (+s.b || 0)) : v; };
  W.globalMult = P => { if (!sp(P)) return o.gm(P); const e = W.globalMultLog(P); return e > 308 ? Infinity : Math.pow(10, e); };
  // ---- the step itself: returns the profile patch (or null) ----
  SP.patch = P => { if (!SP.can(P)) return null; const k = SP.costTier(P), k0 = SP.tier(P), t = Math.max(0, +P.tickets || 0);
    const lg = W.ladd(W.highLog(P), t > 0 ? Math.log10(t) + 300*k0 : -Infinity);          // everything you own, kept
    let shop = 1; try { shop = W.breakdown(P)[0][1]; } catch (e) {}                        // the Ticket Multiplier upgrade is not part of the baseline
    const b = Math.max(0, o.gml(P) - lg10(shop));
    return {sp:{k, r:P.rebirths||0, b, n:((P.sp||{}).n||0) + 1, at:Date.now()}, tickets:0, cur:isFinite(lg) ? {lg} : {}}; };
  // ---- the button and its card (no typing, never Escape) ----
  const el = (t, s, ...kids) => { const e = document.createElement(t); if (s) Object.assign(e.style, s); kids.forEach(c => e.append(c)); return e; };
  let pill = null, card = null;
  const close = () => { if (card) { card.remove(); card = null; } };
  const open = () => { const P = A._rbP && A._rbP(); if (!P || !SP.can(P) || card) return; const to = W.curName(SP.costTier(P)), from = SP.unit(P);
    const line = t => el('div', {margin:'6px 0', fontSize:'14px', lineHeight:'1.35'}, t);
    const btn = (t, bg, fg, fn) => { const b = el('button', {border:'none', borderRadius:'999px', padding:'10px 18px', fontFamily:'inherit', fontWeight:'800', fontSize:'14px', cursor:'pointer', background:bg, color:fg}, t); b.onclick = fn; return b; };
    card = el('div', {position:'fixed', inset:'0', zIndex:'9000', background:'rgba(8,20,40,.72)', display:'flex', alignItems:'center', justifyContent:'center', padding:'12px'},
      el('div', {background:'#fffdf2', color:'#14204a', borderRadius:'18px', padding:'18px', maxWidth:'440px', width:'100%', maxHeight:'92vh', overflowY:'auto', boxShadow:'0 10px 40px rgba(0,0,0,.5)', fontFamily:'inherit'},
        el('div', {fontWeight:'900', fontSize:'22px', letterSpacing:'.06em', color:'#8D5B1D'}, 'SUPER PRESTIGE'),
        line('Your next Rebirth costs ' + to + '. Super Prestige, and you earn ' + to + ' instead of ' + from + '.'),
        line('• Every game pays ' + to + '.'), line('• Every price in every shop is in ' + to + '.'),
        line('• Your ticket multiplier starts again at ×1 and grows from there.'),
        line('• Rebirth costs start again at ' + W.fmt(SP.START) + ' ' + to + '.'),
        line('• You keep every star, prize, pet, upgrade and saved game. What is in your wallet stays there.'),
        el('div', {margin:'8px 0', fontSize:'13px', fontWeight:'800', color:'#B3001B'}, 'This cannot be undone.'),
        (() => { const P0 = A._rbP(), on = !!(P0 && P0.spAuto), t = btn('Auto Super Prestige: ' + (on ? 'ON' : 'OFF'), on ? '#D5F367' : '#e4dfca', '#14204a', () => { SP.setAuto(!(A._rbP() || {}).spAuto); close(); open(); }); t.id = 'wl-sp-auto'; t.title = 'When ON, Super Prestige happens by itself as soon as it is ready, with no pop-up'; return el('div', {marginTop:'8px'}, t); })(),
        el('div', {display:'flex', gap:'8px', flexWrap:'wrap', justifyContent:'flex-end', marginTop:'10px'},
          btn('Not now', '#e4dfca', '#14204a', close),
          btn('Super Prestige', '#015640', '#fff', () => { const P2 = A._rbP(), pt = SP.patch(P2); close(); if (!pt || !A._rbSet) return; A._rbSet(pt); if (A.sfx) A.sfx('win'); if (A._rbToast) A._rbToast('SUPER PRESTIGE · YOU NOW EARN ' + W.curName(pt.sp.k).toUpperCase()); tick(); }))));
    document.body.appendChild(card); };
  SP.open = open;
  // 31e AUTO SUPER PRESTIGE (Jonah: "auto super prestige", a free switch): when P.spAuto is on, it happens by itself as soon as it is ready (no pop-up). Off by default.
  SP.setAuto = on => { if (!A._rbSet) return; A._rbSet({spAuto:!!on}); if (A._rbToast) A._rbToast('AUTO SUPER PRESTIGE ' + (on ? 'ON' : 'OFF')); };
  SP.auto = () => { try { const P = A._rbP && A._rbP(); if (!P || !P.spAuto || !A._rbSet || (A._rbBusy && A._rbBusy()) || !SP.can(P)) return false; const pt = SP.patch(P); if (!pt) return false; close(); A._rbSet(pt); if (A.sfx) A.sfx('win'); if (A._rbToast) A._rbToast('AUTO SUPER PRESTIGE · YOU NOW EARN ' + W.curName(pt.sp.k).toUpperCase()); return true; } catch (e) { return false; } };
  const tick = () => { let show = false; try { const P = A._rbP && A._rbP(); show = !!(P && A._rbSet && !(A._rbBusy && A._rbBusy()) && SP.can(P)); } catch (e) {}
    if (show && !pill) { pill = el('button', {position:'fixed', left:'10px', bottom:'10px', zIndex:'470', border:'2px solid #ffd08a', borderRadius:'999px', padding:'9px 14px', fontFamily:'inherit', fontWeight:'900', fontSize:'13px', letterSpacing:'.06em', cursor:'pointer', background:'#14204a', color:'#ffd08a', boxShadow:'0 4px 14px rgba(0,0,0,.4)'}, 'SUPER PRESTIGE'); pill.id = 'wl-sp-pill'; pill.onclick = open; document.body.appendChild(pill); }
    else if (!show && pill) { pill.remove(); pill = null; } };
  setInterval(() => { SP.auto(); tick(); }, 1500);
})();
