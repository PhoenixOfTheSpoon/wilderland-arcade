// Wilderland Arcade · COG HOLLOW · COG PRESTIGE: "REBUILD THE HOLLOW", stage F2 (cog-prestige.js, 34h). Jonah's brief of Dec 14, Part F:
//   "COG PRESTIGE ("Rebuild the Hollow"): an OPTIONAL reset of the maps for permanent Brass Gears that speed everything up. Separate from the
//    arcade's Rebirth. Never automatic; a clear confirm screen that says exactly what is kept."
// His decision (specs/cog-roadmap.md): it keeps research, Custom designs, skins, codes, achievements, finished projects' bonuses and Brass Gears;
// it resets maps and coins; +2% speed a Brass Gear.
// WHAT A REBUILD DOES, exactly (only ever from the player's own two presses on the confirm card, at Home):
//   RESET (since 34k ONLY HOME; before that every level): Home's map (CX.lv.PM fields: buildings, land, dug patches, bought deposits, dock store, power),
//          the things that only describe those maps (area labels G.ar, Home supply G.lv.link / G.lv.hsr), and the coins (back to a new game's 60).
//   KEPT:  every other field of the save, untouched (anything this file does not name is kept).
// Brass Gears earned = the whole part of the square root of (coins earned since the last rebuild / 1,000,000): 1M = 1, 4M = 2, 9M = 3 (FIRST GUESS).
// Each Brass Gear: machines, Gatherers and belts 2% faster in every level (CX.spd, CX.beltSp), added: 5 gears = 10%.
// A SAFETY COPY of the save from just before the rebuild is held in memory (never saved): "Undo the rebuild" puts it back, for ten minutes and
// only while Cog Hollow stays open on the same profile. SAVED (one added field): G.pg = {n: Brass Gears, c: rebuilds, e: G.earned at the last one}.
// This file must load BEFORE cog-weekly.js (which switches every speed bonus off inside the weekly map).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0 || !CX.panel || !CX.lv) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2;
  const PER = .02, STEP = 1e6, COINS0 = 60, UNDO_MS = 600000;   /* COINS0 = what a new game starts with (fresh() in cog-hollow.js) */
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const int = v => { const n = Math.floor(Number(v) || 0); return n > 0 && isFinite(n) ? n : 0; };
  const ready = G => (G.goal | 0) >= K().GOALS.length;
  const away = () => !!(CX.sub && CX.sub.inside && CX.sub.inside()) || !!(CX.box && CX.box._busy && CX.box._busy());
  const gears = G => { const p = G && G.pg; return p && typeof p == 'object' && !Array.isArray(p) ? Math.min(100000, int(p.n)) : 0; };
  const since = G => { const p = G.pg && typeof G.pg == 'object' ? G.pg : {}; return Math.max(0, (Number(G.earned) || 0) - Math.max(0, Number(p.e) || 0)); };
  const gain = G => Math.floor(Math.sqrt(since(G)/STEP));
  const toNext = G => Math.max(0, Math.pow(gain(G) + 1, 2)*STEP - since(G));
  const mult = () => { const k = K(); return 1 + PER*gears(k && k.G); };
  const s0 = CX.spd; CX.spd = b => (s0 ? s0(b) : 1)*mult();
  const b0 = CX.beltSp; CX.beltSp = b => (b0 ? b0(b) : 1)*mult();
  const whyNot = G => { if (!ready(G)) return 'Finish the starter goals first.'; if (away()) return 'Leave the bench, yard or Factory Box first.'; if (CX.lv.cur() != 'home' || (G.lv && G.lv.maps && G.lv.maps.home)) return 'Go Home first (Levels).';
    if (gain(G) < 1) return 'Earn ' + fmt(toNext(G)) + ' more coins first: a rebuild gives nothing yet.'; return ''; };
  // ---------- the rebuild itself ----------
  let UNDO = null, mine = false;
  const pk = () => { try { const a = K().api; return a && a.profKey ? String(a.profKey()) + '|' + String(a.liveKey ? a.liveKey() : '') : ''; } catch (e) { return '?'; } };
  const reload = () => { const k = K(), a = k.api, c = a && a.closed; mine = true; try { k.clearEarn(); if (a) a.closed = null; window.WLCog.close(); } finally { if (a) a.closed = c; } try { window.WLCog.open(a); } finally { mine = false; } };   /* the same road as closing and opening the game, so every add-on reads the new save afresh; the arcade is not told the game closed */
  const rebuild = () => { const k = K(), G = k.G, why = whyNot(G); if (why) return why; const n = gain(G), have = gears(G), cnt = int(G.pg && G.pg.c); let snap = null;
    try { snap = JSON.stringify(CX.pack ? CX.pack(G) : G); if (!snap || JSON.parse(snap).v !== G.v) throw 0; } catch (e) { return 'A safety copy could not be made, so nothing was changed.'; }
    const D = k.DOCK, lv = G.lv;
    CX.lv.PM.forEach(f => { delete G[f]; }); G.b = {[k.key(D[0], D[1])]:{t:'dock', x:D[0], y:D[1], d:2, items:[], inb:{}, out:[], p:0}}; G.rate = 0;
    // 34k (Jonah, Dec 15: "make rebuild the factory only touch and work for the home factory ... except for brass gears those apply everywhere"):
    // ONLY HOME is reset. Every other level (G.lv.maps), its area labels and its Home supply picks stay exactly as they are. Brass Gears still count in every level.
    lv.cur = 'home'; if (lv.hsr) lv.hsr = {}; if (G.ar && typeof G.ar == 'object' && !Array.isArray(G.ar)) delete G.ar.home;
    G.coins = COINS0; G.pg = {n:have + n, c:cnt + 1, e:Math.max(0, Number(G.earned) || 0)};
    UNDO = {snap, at:Date.now(), pk:pk(), n}; reload(); const k2 = K(); k2.say('The Hollow is rebuilt. +' + n + ' Brass Gear' + (n == 1 ? '' : 's') + ': everything runs ' + Math.round(PER*100*(have + n)) + '% faster, for good.', 7); if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} open(); return ''; };
  const canUndo = () => !!UNDO && Date.now() - UNDO.at < UNDO_MS && UNDO.pk == pk() && !away();
  const undo = () => { if (!canUndo()) { UNDO = null; return 'The rebuild can no longer be undone.'; } const k = K(), G = k.G; let old = null; try { old = JSON.parse(UNDO.snap); } catch (e) {} if (!old || old.v !== 1 || !old.b) return 'The safety copy could not be read, so nothing was changed.';
    if (CX.lv.cur() != 'home') return 'Go Home first (Levels).'; Object.keys(G).forEach(f => { delete G[f]; }); Object.assign(G, old); UNDO = null; reload(); K().say('The rebuild is undone: your factory is back as it was.', 6); open(); return ''; };
  const ld0 = CX.loaded; CX.loaded = G => { if (!mine) UNDO = null;   /* closed and opened by anything else (the Close button, the other factory, another profile): the copy is dropped */ if (ld0) ld0(G); };
  // ---------- drawn: a Brass Gear ----------
  const gearEl = s => { const c = document.createElement('canvas'), d = Math.max(2, window.devicePixelRatio || 1); c.width = c.height = s*d; c.style.width = c.style.height = s + 'px'; c.style.flexShrink = '0'; const g = c.getContext('2d'); g.scale(d*s/60, d*s/60); g.translate(30, 30); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); for (let i = 0; i < 9; i++) { const a = i*TAU/9 - .12; for (const [r, da] of [[19, -.13], [26, -.07], [26, .07], [19, .13]]) { const x = Math.cos(a + da + .12)*r, y = Math.sin(a + da + .12)*r; if (i || da != -.13) g.lineTo(x, y); else g.moveTo(x, y); } } g.closePath(); g.fillStyle = '#c9a45a'; g.fill(); g.stroke();
    g.save(); g.beginPath(); g.arc(0, 0, 19, -.6, 1.7); g.lineTo(0, 0); g.closePath(); g.fillStyle = 'rgba(18,19,19,.16)'; g.fill(); g.restore();
    g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fillStyle = '#e3c98a'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fillStyle = '#4a4038'; g.fill(); g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#fff3cf'; g.beginPath(); g.arc(0, 0, 15.5, Math.PI*1.05, Math.PI*1.4); g.stroke(); c.dataset.pgGear = '1'; return c; };
  // ---------- the cards ----------
  const RESET = ['Your HOME map only: all machines, belts, chests and Factory Boxes you placed at Home, their Mk upgrades and everything inside them.', 'The land you bought at Home (Home starts with its first plot again), the patches you dug out there and the deposits you bought there.', 'Everything in Home’s dock store, and Home’s area labels.', 'Your coins: you start again with ' + COINS0 + '.'];
  const KEPT = ['Your Brass Gears, old and new.', 'Research: your points and everything you researched.', 'Your Custom designs and your saved copy (Blueprint).', 'Skins, codes and achievements.', 'Finished big projects and their bonuses, the Heart’s tiers, and what you have given to a project so far.', 'Every other level, exactly as it is: its machines, land, deposits and dock store. Opened levels stay open.', 'Starter goals, quests and your contracts record.', 'Hollow Town, puzzle stars, rush medals, restored works, your rival record, your weekly best and the story.', 'Your stats: coins earned, things sold, best rate.'];
  const list = (c, el, title, col, rows, tag) => { const h = el('div', {font:'900 14px ' + FONT, margin:'8px 0 2px', color:col}, title); c.append(h); const u = el('ul', {margin:'0', paddingLeft:'18px', fontSize:'13px'}); u.dataset[tag] = rows.length; rows.forEach(t => u.append(el('li', {margin:'0 0 3px'}, t))); c.append(u); };
  const head = (c, el, G) => { const n = gears(G), row = el('div', {display:'flex', alignItems:'center', gap:'10px', margin:'6px 0'}), t = el('div', {flex:'1'}); row.append(gearEl(54), t); const a = el('div', {font:'900 16px ' + FONT}, 'Brass Gears: ' + fmt(n)); a.dataset.pgHave = n; t.append(a, el('div', {fontSize:'13px'}, n ? 'Machines, Gatherers and belts run ' + Math.round(PER*100*n) + '% faster in every level, for good.' : 'Each Brass Gear makes machines, Gatherers and belts ' + Math.round(PER*100) + '% faster in every level, for good.')); c.append(row); };
  const open = step => CX.panel('Rebuild the Hollow', 'prestige', (c, el) => { const k = K(), G = k.G, n = gain(G), why = whyNot(G); c.dataset.pgStep = step || 0;
    if (step == 2 && !why) { c.append(el('div', {font:'900 16px ' + FONT, margin:'8px 0'}, 'Are you sure?')); const d = el('div', {fontSize:'14px'}, 'Your Home map and your coins will be reset (your other levels are not touched), and you get ' + n + ' Brass Gear' + (n == 1 ? '' : 's') + '. You can undo it for ten minutes, as long as Cog Hollow stays open. After that it cannot be undone.'); d.dataset.pgSure = n; c.append(d);
      const no = CX.btn('No, keep my factory', () => open(), {background:'#D5F367'}); no.dataset.pgNo = '2'; const yes = CX.btn('Yes, rebuild the Hollow', () => { const w = rebuild(); if (w) { K().say(w, 4); open(); } }, {background:'#e0704a', color:'#fff'}); yes.dataset.pgYes = '2'; c.append(el('div', {marginTop:'10px'}), no, el('span', null, ' '), yes); return; }
    if (step == 1 && !why) { c.append(el('div', {fontSize:'14px', margin:'6px 0'}, 'Rebuilding is your choice. It never happens by itself. Read both lists first. You would get ' + n + ' Brass Gear' + (n == 1 ? '' : 's') + '.')); list(c, el, 'THIS IS RESET', '#a03a1a', RESET, 'pgReset'); list(c, el, 'THIS IS KEPT', '#00703a', KEPT, 'pgKept');
      c.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'6px 0'}, 'Only this factory is rebuilt. Your other factory, your tickets and the rest of the arcade are not touched. This is not the arcade’s Rebirth.'));
      const no = CX.btn('Keep my factory', () => open(), {background:'#D5F367'}); no.dataset.pgNo = '1'; const go = CX.btn('Reset my maps and coins', () => open(2), {background:'#fff'}); go.dataset.pgYes = '1'; c.append(no, el('span', null, ' '), go); return; }
    head(c, el, G); c.append(el('div', {fontSize:'13px', margin:'4px 0'}, 'Rebuild the Hollow to start your maps again from nothing, in return for Brass Gears that last for good. It is always your choice and never happens by itself.'));
    const e = el('div', {fontSize:'13px', margin:'6px 0'}); e.dataset.pgGain = n; e.append(el('b', null, 'Coins earned since the last rebuild: ' + fmt(since(G)) + '. '), document.createTextNode(n > 0 ? 'A rebuild now gives ' + n + ' Brass Gear' + (n == 1 ? '' : 's') + '. ' + fmt(toNext(G)) + ' more coins would make it ' + (n + 1) + '.' : 'A rebuild gives its first Brass Gear at ' + fmt(STEP) + ' coins earned (' + fmt(toNext(G)) + ' to go). 4,000,000 gives 2, 9,000,000 gives 3.')); c.append(e);
    if (int(G.pg && G.pg.c)) c.append(el('div', {fontSize:'12px', color:'#5a4a2a'}, 'Rebuilds so far: ' + int(G.pg.c) + '.'));
    if (canUndo()) { const box = el('div', {border:'2px solid ' + INK, borderRadius:'10px', padding:'8px', margin:'8px 0', background:'#fff3cf', fontSize:'13px'}); box.dataset.pgUndoBox = '1'; const mins = Math.max(1, Math.ceil((UNDO_MS - (Date.now() - UNDO.at))/60000)); box.append(el('div', null, 'You rebuilt just now. Changed your mind? You can put everything back as it was for ' + mins + ' more minute' + (mins == 1 ? '' : 's') + ', as long as you do not close Cog Hollow. What you built since would be lost.'));
      const ub = CX.btn('Undo the rebuild', () => { const w = undo(); if (w) { K().say(w, 4); open(); } }, {background:'#fff'}); ub.dataset.pgUndo = '1'; box.append(ub); c.append(box); }
    if (why) { const d = el('div', {fontSize:'13px', fontWeight:'800', color:'#5a4a2a', margin:'6px 0'}, why); d.dataset.pgWhy = '1'; c.append(d); }
    else { const b = CX.btn('Rebuild the Hollow: see what is reset and what is kept', () => open(1), {background:'#F9BF01'}); b.dataset.pgStart = '1'; c.append(b); } });
  // ---------- the button ----------
  let btn = null; const paint = () => { if (!btn || btn.dataset.pzHid) return; const G = K().G, show = !!G && ready(G) && !away() && CX.lv.cur() == 'home', d = show ? '' : 'none', s = show && gears(G) ? 'Rebuild · ' + fmt(gears(G)) : 'Rebuild'; let ch = btn.style.display != d; btn.style.display = d; if (btn.textContent != s) { btn.textContent = s; ch = true; } if (ch) try { K().layout(); } catch (e) {} };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#c9a45a', color:INK, cursor:'pointer'}, 'Rebuild'); btn.dataset.b = 'prestige'; btn.title = 'Rebuild the Hollow: start your maps again for Brass Gears that last for good (always your choice)'; btn.onclick = () => { open(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.prestige = {PER, STEP, gears, since, gain, toNext, mult, whyNot, open, rebuild, undo, canUndo, gearEl, _paint:paint, _undoAge:ms => { if (UNDO) UNDO.at -= ms; }};
})();
