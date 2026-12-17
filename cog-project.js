// Wilderland Arcade · COG HOLLOW · BIG PROJECTS (cog-project.js, 33k). Stage 2b of specs/cog-levels.md: each level has one big project, built in stages
// from things delivered out of that level's DOCK STORE (so belts to the dock, Home supply and freight all feed it). Coldiron Pass: THE GREAT HEARTH.
// Saved: G.lv.pj[level] = {st, got:{kind:n}}, G.lv.done[level] = 1. A "Project" button shows at the top while you are in a level that has one.
// Finishing: a short build scene, 50 research points, and a bonus in EVERY level for good (Great Hearth: belts 10% faster).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2; if (!CX.lv) return;
  const PROJ = {cold:{n:'The Great Hearth', who:'Hesper Kettlewick', bonus:'Belts run 10% faster in every level, for good.', say:'One fire big enough to warm the whole pass.',
    stages:[['Foundations', {brick:150, iron_plate:300}], ['The Firebox', {steel:200, cobalt_plate:150}], ['The Chimney', {blue_steel:120, gear:200}], ['Lighting the Hearth', {blue_steel:300, clock:100}]]}};
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const st = id => { const G = K().G, lv = G.lv; lv.pj = lv.pj || {}; lv.done = lv.done || {}; return lv.pj[id] = lv.pj[id] || {st:0, got:{}}; };
  const done = id => { const G = K() && K().G; return !!(G && G.lv && G.lv.done && G.lv.done[id]); };
  const b0 = CX.beltSp; CX.beltSp = b => (b0 ? b0(b) : 1)*(done('cold') ? 1.1 : 1);
  const here = () => { const id = CX.lv.cur(); return PROJ[id] ? id : null; };
  const left = id => { const P = PROJ[id], S = st(id), need = (P.stages[S.st] || [0, {}])[1], o = {}; for (const k in need) { const n = need[k] - (S.got[k] || 0); if (n > 0) o[k] = n; } return o; };
  const deliver = () => { const id = here(); if (!id || done(id)) return 0; const k = K(), G = k.G, S = st(id), L = left(id); let moved = 0; G.store = G.store || {};
    for (const q in L) { const n = CX.takeAll ? CX.takeAll(G, q, Math.min(L[q], CX.haveAll(G, q))) : Math.min(L[q], G.store[q] || 0); if (n > 0) { if (!CX.takeAll) G.store[q] -= n; S.got[q] = (S.got[q] || 0) + n; moved += n; } }
    if (!Object.keys(left(id)).length) { S.st++; S.got = {}; if (S.st >= PROJ[id].stages.length) { G.lv.done[id] = 1; G.rp = (G.rp || 0) + 50; scene(id); } else k.say(PROJ[id].n + ': stage ' + S.st + ' of ' + PROJ[id].stages.length + ' is built!', 4); }
    if (moved) k.save(); return moved; };
  const keepAll = () => { const id = here(); if (!id) return; const G = K().G, L = left(id); G.keep = G.keep || {}; for (const q in L) G.keep[q] = Math.max(G.keep[q] || 0, (G.store[q] || 0) + L[q]); K().save(); };
  // the build scene: the hearth, drawn, its fire growing for a few seconds
  const scene = id => { const k = K(), el = k.el, ov = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.86)', zIndex:'6', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#EDE9D8', font:'900 24px "Uncut Sans",system-ui,sans-serif', textAlign:'center', padding:'12px'}); ov.dataset.pjScene = id;
    const cv = el('canvas', {width:'min(320px, 80vw)', height:'min(320px, 80vw)'}); cv.width = 480; cv.height = 480; const g = cv.getContext('2d'), t0 = performance.now();
    const cap = el('div', {marginTop:'10px'}, PROJ[id].n.toUpperCase() + ' IS BUILT'), sub = el('div', {font:'700 15px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, PROJ[id].bonus + ' +50 research points.');
    const okB = el('button', {font:'900 16px "Uncut Sans",system-ui,sans-serif', padding:'10px 22px', borderRadius:'999px', border:'2px solid #121313', background:'#F9BF01', color:'#121313', cursor:'pointer', marginTop:'14px'}, 'Wonderful'); okB.dataset.pjOk = '1'; okB.onclick = () => ov.remove(); ov.append(cv, cap, sub, okB); k.ov.append(ov);
    const fr = () => { if (!ov.isConnected) return; const t = (performance.now() - t0)/1000, f = Math.min(1, t/3); g.clearRect(0, 0, 480, 480); g.lineJoin = 'round'; g.strokeStyle = '#121313'; g.lineWidth = 8; if (PROJ[id].draw) { PROJ[id].draw(g, t, f); requestAnimationFrame(fr); return; }   /* 33w: a level's own finished picture (the Lighthouse, cog-lv-sunken.js) */
      g.fillStyle = 'rgba(242,180,65,' + (.25*f) + ')'; g.beginPath(); g.arc(240, 300, 120 + 100*f + Math.sin(t*5)*6, 0, TAU); g.fill();
      g.fillStyle = '#8a7a6a'; g.beginPath(); g.moveTo(200, 150); g.lineTo(190, 40); g.lineTo(290, 40); g.lineTo(280, 150); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#a8603a'; g.beginPath(); g.moveTo(90, 420); g.lineTo(110, 150); g.lineTo(370, 150); g.lineTo(390, 420); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#121313'; g.beginPath(); g.moveTo(160, 420); g.lineTo(160, 300); g.quadraticCurveTo(240, 210, 320, 300); g.lineTo(320, 420); g.closePath(); g.fill();
      const h = 110*f*(1 + Math.sin(t*9)*.08); g.fillStyle = '#f2b441'; g.beginPath(); g.moveTo(240, 410 - h); g.quadraticCurveTo(300, 380, 280, 410); g.lineTo(200, 410); g.quadraticCurveTo(180, 380, 240, 410 - h); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke();
      g.fillStyle = '#fff3cf'; g.beginPath(); g.moveTo(240, 410 - h*.5); g.quadraticCurveTo(262, 395, 255, 410); g.lineTo(225, 410); g.quadraticCurveTo(218, 395, 240, 410 - h*.5); g.closePath(); g.fill(); requestAnimationFrame(fr); }; fr(); if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} };
  CX.openProject = () => { const id = here(); if (!id) { K().say('This level has no project'); return; } try { if (!done(id)) deliver(); } catch (e) {} CX.panel(PROJ[id].n, 'project', (c, el) => { const k = K(), G = k.G, P = PROJ[id], S = st(id);
      c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, P.who + ': ' + P.say + ' When it is finished: ' + P.bonus));
      if (done(id)) { c.append(el('div', {font:'900 15px "Uncut Sans",system-ui,sans-serif', color:'#00703a'}, 'Finished. Its bonus is working in every level.')); if (P.after) try { P.after(c, el); } catch (e) {}   /* 33z: what comes after (the Heart's endless tiers, cog-lv-heart.js) */ return; }
      c.append(el('div', {font:'900 15px "Uncut Sans",system-ui,sans-serif'}, 'Stage ' + (S.st + 1) + ' of ' + P.stages.length + ': ' + P.stages[S.st][0])); const need = P.stages[S.st][1];
      for (const q in need) { const got = S.got[q] || 0, row = el('div', {display:'flex', alignItems:'center', gap:'8px', padding:'5px 0', borderBottom:'1px solid #c8c0b0', fontSize:'13px'}); if (CX.icon) row.append(CX.icon(q, 24)); row.append(el('b', {flex:'1'}, k.IT[q].n + ': ' + fmt(got) + ' of ' + fmt(need[q])), el('span', null, 'dock store has ' + fmt(G.store[q] || 0))); c.append(row); }
      c.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'6px 0'}, 'Whatever this stage needs goes from this level’s dock store to the project by itself. Send things to the dock on belts (the dock must be saving them), or bring them from Home with Home supply or a Teleport Pad.'));
      const b1 = CX.btn('Deliver now', () => { const n = deliver(); if (!n && !done(id)) k.say('The dock store has none of these yet', 3); if (here()) CX.openProject(); }, {background:'#D5F367'}); b1.dataset.pjGive = '1';
      const b2 = CX.btn('Make the dock save these', () => { keepAll(); k.say('The dock now saves what the project needs instead of selling it', 3.5); CX.openProject(); }, {background:'#fff'}); b2.dataset.pjKeep = '1'; c.append(b1, el('span', null, ' '), b2); }); };
  // 34m (Jonah, Dec 15, a screenshot of "Brick: 0 of 150 ... dock store has 42": "conflicting evidence"): the dock store had the bricks but the project showed 0,
  // because nothing moved until the Deliver button was pressed. Now whatever the stage still needs goes from the dock store to the project BY ITSELF
  // (checked every 1.5 seconds while you are in that level, and when the card opens); an open project card refreshes when something arrives.
  const auto = () => { const id = here(); if (!id || done(id) || !K().G) return; const n = deliver(); if (n && document.querySelector('[data-pj-give]') && here()) CX.openProject(); };
  let btn = null; const paint = () => { if (!btn) return; const id = here(); btn.style.display = id ? '' : 'none'; if (id) btn.textContent = done(id) ? (PROJ[id].doneLabel ? PROJ[id].doneLabel() : 'Project: done') : 'Project ' + (st(id).st + 1) + '/' + PROJ[id].stages.length; };
  const op = CX.opened; CX.opened = () => { if (op) op(); const k = K(), bar = CX.btnBar; if (!bar) return; btn = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#f2b441', color:'#121313', cursor:'pointer'}, 'Project'); btn.dataset.b = 'project'; btn.onclick = () => { CX.openProject(); btn.blur(); }; bar.prepend(btn); paint(); setInterval(() => { try { auto(); paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.proj = {PROJ, st, done, left, deliver, keepAll};
})();
