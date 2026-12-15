// Wilderland Arcade · COG HOLLOW · THE STORY ARC, stage F1 (cog-story.js, 34g). Jonah's brief of Dec 14, Part F:
//   "A STORY ARC: something old is buried under the hollow, and each level's project uncovers a piece of it, told by Tilda, Marlo, Quill and the
//    level characters. It can be mysterious and a bit sad; no gore; no Wilderland characters."
// What is buried is THE KEEPER: one enormous brass machine the founders built to look after the Hollow, which ran down when nobody was taught to
// wind it and sat down in the middle of its hollow. Six pieces: the first when the starter goals are done, then one for each finished project
// (the Great Hearth: its hand; the Lighthouse: its wheel; the Forge Crown: its boiler; the Airship: its face; the Heart: its heart).
// A "Story" button opens the list with one drawn picture of the dig that fills in piece by piece; a finished project's card gets a button too.
// Nothing in the game changes: the story only READS G.goal and G.lv.done. SAVED (one added field): G.sty = a number, one bit per piece READ
// (so the button can say how many are new). The pieces themselves are never saved: they are found again from the projects.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0 || !CX.panel) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2, BRASS = '#c9a45a', DARK = '#9a7a3a';
  // need = the level whose finished project uncovers the piece (null: the starter goals); L = [who, what they say]
  const CH = [
    {id:'start', need:null, t:'The Round Hollow', L:[
      ['Tilda', 'Ever notice the Hollow is round? Rounder than any hill has a right to be. My gran used to say somebody made it that way.'],
      ['Marlo', 'Every spring the ploughs turn up old brass teeth. I keep them in a jar on the dock. Nobody knows what they came off.'],
      ['Quill', 'I have measured them. They are all from ONE wheel, and it is wider than your whole yard. I should very much like to know where the rest of it is.']]},
    {id:'cold', need:'cold', t:'The Hand', L:[
      ['Hesper', 'We dug the foundations of the Hearth deep, and the picks rang on metal. Not ore. Fingers. A brass hand as big as a cart, open, palm up.'],
      ['Tilda', 'It was reaching UP, Hesper says. Like somebody asking to be pulled out of the snow.'],
      ['Quill', 'The joints are finer than anything I can make. Whoever built this was better at it than I am. I do not say that often.'],
      ['Hesper', 'The Hearth keeps the frost off it now. I could not tell you why that makes me glad.']]},
    {id:'sunk', need:'sunk', t:'The Wheel', L:[
      ['Nerys', 'The first night the light was lit, the tide went out further than I have ever seen. There it lay on the sea bed: a wheel with spokes like masts, and an arm holding it.'],
      ['Marlo', 'My jar of teeth. They fit its rim. Every one.'],
      ['Quill', 'An arm in the pass and an arm in the harbour, a long walk apart. They belong to the same body. It is lying under all of us.'],
      ['Nerys', 'It was turning that wheel when it stopped. You can tell. It never let go.']]},
    {id:'ember', need:'ember', t:'The Boiler', L:[
      ['Maren', 'The vents are not cracks in the rock. I went down on a rope once the Crown was set. They are flues. Riveted. Somebody’s chimney work, and very old.'],
      ['Quill', 'Its boiler. The fire went out long ago, but the ground has kept a little heat for it all this time. That is what your machines have been running on, Maren.'],
      ['Maren', 'Then I have been borrowing. I should like to give something back.'],
      ['Tilda', 'There is writing on the boiler plate. Most of it is worn away. What is left says: KEEP THE HOLLOW.']]},
    {id:'mesa', need:'mesa', t:'The Face', L:[
      ['Isolde', 'From the Airship you can see it all at once. The ring of hills is the rim of a dial. And in the middle, under the grass, a face. Round, with two quiet eyes, looking straight up at the sky.'],
      ['Quill', 'The Keeper. That is its name in the oldest ledger. It wound the mills, cleared the snow and held back the sea. One machine, looking after everyone.'],
      ['Marlo', 'So what happened to it?'],
      ['Quill', 'The founders grew old, and nobody was taught how to wind it. It ran a little slower every year. One winter it sat down in the middle of its hollow and stopped. The earth did the rest.'],
      ['Isolde', 'It looks as if it is waiting. I do not think it knew it was being left.']]},
    {id:'heart', need:'heart', t:'The Heart', L:[
      ['Lorna', 'Its heart was never broken. Only run down. We have wound it with something from every level, and this morning it ticked. Once. Then again.'],
      ['Tilda', 'The whole Hollow felt it. Cups rattled on the shelves.'],
      ['Quill', 'It will not get up. It is too old, and there is a town on its shoulder now. But it is awake, and it knows it is not alone. I think that was the part that mattered.'],
      ['Marlo', 'I put the jar of teeth back where the plough found them. It seemed right.'],
      ['Lorna', 'Wind it again whenever you can. With every turn it keeps the Hollow a little better. That is all it ever wanted to do.']]}];
  const N = CH.length, ALL = (1 << N) - 1;
  const ready = G => (G.goal | 0) >= K().GOALS.length;
  const away = () => !!(CX.sub && CX.sub.inside && CX.sub.inside()) || !!(CX.box && CX.box._busy && CX.box._busy());
  const found = (G, i) => { const c = CH[i]; if (!c || !G) return false; return c.need ? !!(G.lv && G.lv.done && G.lv.done[c.need]) : ready(G); };
  const seen = G => { const n = Math.floor(Number(G && G.sty) || 0); return n > 0 ? n & ALL : 0; };   /* anything odd reads as "nothing read yet" */
  const mask = G => { let m = 0; for (let i = 0; i < N; i++) if (found(G, i)) m |= 1 << i; return m; };
  const fresh = G => { const m = mask(G) & ~seen(G); let n = 0; for (let i = 0; i < N; i++) if (m >> i & 1) n++; return n; };
  const count = m => { let n = 0; for (let i = 0; i < N; i++) if (m >> i & 1) n++; return n; };
  const hint = i => { const c = CH[i], P = CX.proj && CX.proj.PROJ[c.need], L = CX.lv && CX.lv.LV[c.need]; return c.need ? 'Finish ' + (P ? P.n : 'the project') + ' in ' + (L ? L.n : 'a later level') + '.' : 'Finish the starter goals.'; };
  // ---------- drawn: the dig (340 x 190). m = which pieces are drawn, f = the piece with the lamp on it ----------
  const scene = (g, m, f) => { const W = 340, H = 190, has = i => !!(m >> i & 1); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;
    const top = x => 44 + 10*Math.sin((x - 20)/300*Math.PI);   // the hollow: a shallow bowl
    g.fillStyle = '#cfdccf'; g.fillRect(0, 0, W, H); g.beginPath(); g.arc(44, 20, 10, 0, TAU); g.fillStyle = '#f2dc9a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(40, 8, 84, 34); g.lineTo(84, 60); g.lineTo(0, 60); g.closePath(); g.fillStyle = '#a9c09a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(256, 36); g.quadraticCurveTo(300, 6, 340, 28); g.lineTo(340, 60); g.lineTo(256, 60); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, top(0)); for (let x = 10; x <= W; x += 10) g.lineTo(x, top(x)); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = '#8a6a4a'; g.fill(); g.stroke();
    g.save(); g.strokeStyle = '#6f5238'; g.lineWidth = 2; for (const y of [84, 122, 160]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(90, y + 12, 170, y + 3); g.quadraticCurveTo(260, y - 8, 340, y + 5); g.stroke(); } g.restore();
    g.save(); g.lineWidth = 5; g.strokeStyle = '#7fa06a'; g.beginPath(); g.moveTo(2, top(0) + 1); for (let x = 10; x <= W - 2; x += 10) g.lineTo(x, top(x) + 1); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(0, top(0)); for (let x = 10; x <= W; x += 10) g.lineTo(x, top(x)); g.stroke();
    // a little of the town on top, so the size of what lies under it can be felt
    const hut = (x, s) => { const y = top(x); g.beginPath(); g.rect(x - 5*s, y - 7*s, 10*s, 7*s); g.fillStyle = '#e8d3a2'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 7*s, y - 7*s); g.lineTo(x, y - 13*s); g.lineTo(x + 7*s, y - 7*s); g.closePath(); g.fillStyle = '#b5532f'; g.fill(); g.stroke(); };
    g.save(); g.lineWidth = 1.6; hut(216, 1); hut(236, .8); hut(120, .8); g.restore();
    const lamp = (x, y, r) => { g.save(); g.fillStyle = 'rgba(242,220,154,.34)'; g.beginPath(); g.ellipse(x, y, r*1.25, r, 0, 0, TAU); g.fill(); g.restore(); };
    const limb = (pts, w) => { g.save(); g.lineWidth = w + 5; g.strokeStyle = INK; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); g.lineWidth = w; g.strokeStyle = BRASS; g.stroke(); g.lineWidth = w*.3; g.strokeStyle = DARK; g.translate(w*.22, w*.22); g.stroke(); g.restore(); };
    if (f == 0) lamp(160, 72, 34); if (f == 1) lamp(66, 86, 40); if (f == 2) lamp(284, 112, 44); if (f == 3) lamp(170, 150, 48); if (f == 4) lamp(170, 96, 38); if (f == 5) lamp(170, 156, 30);
    if (has(3)) { for (const x of [118, 222]) { g.beginPath(); g.rect(x - 6, top(x) - 8, 12, 150 - top(x)); g.fillStyle = '#7a7068'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 6, 96); g.lineTo(x + 6, 96); g.moveTo(x - 6, 124); g.lineTo(x + 6, 124); g.stroke(); g.fillStyle = 'rgba(237,233,216,.8)'; g.beginPath(); g.arc(x + 3, top(x) - 16, 5, 0, TAU); g.arc(x + 9, top(x) - 25, 4, 0, TAU); g.fill(); }
      g.beginPath(); g.moveTo(126, 190); g.lineTo(126, 138); g.quadraticCurveTo(126, 124, 140, 124); g.lineTo(200, 124); g.quadraticCurveTo(214, 124, 214, 138); g.lineTo(214, 190); g.closePath(); g.fillStyle = BRASS; g.fill(); g.stroke(); g.fillStyle = 'rgba(18,19,19,.16)'; g.fillRect(192, 127, 20, 63);
      g.save(); g.fillStyle = INK; for (const x of [134, 206]) for (const y of [134, 150, 166, 182]) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); } g.restore();
      if (!has(5)) { g.beginPath(); g.arc(170, 158, 15, 0, TAU); g.fillStyle = '#4a4038'; g.fill(); g.stroke(); } }
    if (has(1)) { limb([[132, 140], [100, 128], [70, 100]], 13); g.beginPath(); g.arc(66, 92, 12, 0, TAU); g.fillStyle = BRASS; g.fill(); g.stroke(); for (const [a, b] of [[-11, -8], [-5, -13], [2, -13], [8, -9]]) limb([[66 + a, 92 + b*.6], [66 + a*1.5, 92 + b*2]], 5); limb([[76, 96], [86, 90]], 5); }
    if (has(2)) { limb([[208, 140], [238, 132], [262, 118]], 13); g.beginPath(); g.arc(284, 112, 30, 0, TAU); g.fillStyle = BRASS; g.fill(); g.stroke(); g.beginPath(); g.arc(284, 112, 21, 0, TAU); g.fillStyle = f == 2 ? '#a58a5e' : '#8a6a4a'; g.fill(); g.stroke();
      for (let i = 0; i < 6; i++) { const a = i*TAU/6 + .3; g.beginPath(); g.moveTo(284, 112); g.lineTo(284 + Math.cos(a)*22, 112 + Math.sin(a)*22); g.stroke(); } for (let i = 0; i < 12; i++) { const a = i*TAU/12; g.save(); g.translate(284 + Math.cos(a)*32, 112 + Math.sin(a)*32); g.rotate(a); g.fillStyle = BRASS; g.fillRect(-2.5, -3.5, 6, 7); g.strokeRect(-2.5, -3.5, 6, 7); g.restore(); }
      g.beginPath(); g.arc(284, 112, 6, 0, TAU); g.fillStyle = DARK; g.fill(); g.stroke(); g.fillStyle = '#5f9aa0'; g.beginPath(); g.arc(268, 92, 3, 0, TAU); g.arc(300, 130, 2.5, 0, TAU); g.fill(); }
    if (has(4)) { g.beginPath(); g.arc(170, 96, 27, 0, TAU); g.fillStyle = BRASS; g.fill(); g.stroke(); g.beginPath(); g.arc(170, 96, 21, 0, TAU); g.fillStyle = '#EDE9D8'; g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(170, 96, 21, -.9, 1.4); g.lineTo(170, 96); g.closePath(); g.fillStyle = 'rgba(18,19,19,.1)'; g.fill(); g.restore();
      g.save(); g.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const a = i*TAU/12; g.beginPath(); g.moveTo(170 + Math.cos(a)*17, 96 + Math.sin(a)*17); g.lineTo(170 + Math.cos(a)*20, 96 + Math.sin(a)*20); g.stroke(); } g.restore();
      for (const x of [161, 179]) { g.beginPath(); if (has(5)) { g.arc(x, 93, 3.2, 0, TAU); g.fillStyle = INK; g.fill(); g.fillStyle = '#f2b441'; g.beginPath(); g.arc(x - 1, 92, 1.2, 0, TAU); g.fill(); } else { g.arc(x, 91, 4, .15*Math.PI, .85*Math.PI); g.stroke(); } }
      g.beginPath(); g.moveTo(164, 105); g.quadraticCurveTo(170, has(5) ? 109 : 105, 176, 105); g.stroke(); }
    if (has(5)) { g.save(); g.fillStyle = 'rgba(242,180,65,.4)'; g.beginPath(); g.arc(170, 158, 24, 0, TAU); g.fill(); g.restore(); g.beginPath(); g.arc(170, 158, 15, 0, TAU); g.fillStyle = '#4a4038'; g.fill(); g.stroke();
      g.save(); g.translate(170, 158); g.fillStyle = '#f2b441'; g.lineWidth = 1.8; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i*TAU/8 + .2); g.fillRect(-2, -12, 4, 5); g.strokeRect(-2, -12, 4, 5); g.restore(); } g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 2.5, 0, TAU); g.fillStyle = INK; g.fill(); g.restore(); }
    if (has(0)) { g.save(); g.lineWidth = 1.8; for (const [x, y, a] of [[150, 66, .3], [176, 72, 1.2], [196, 64, -.5], [108, 70, .9], [240, 70, .1]]) { if (has(4) && x > 140 && x < 200 && y > 68) continue; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-4, 3); g.lineTo(-2.5, -4); g.lineTo(2.5, -4); g.lineTo(4, 3); g.closePath(); g.fillStyle = BRASS; g.fill(); g.stroke(); g.restore(); } g.restore(); }
    g.lineWidth = 2.5; g.strokeRect(1.25, 1.25, W - 2.5, H - 2.5); };
  const sceneEl = (m, f) => { const c = document.createElement('canvas'), d = Math.max(2, window.devicePixelRatio || 1); c.width = 340*d; c.height = 190*d; c.style.width = '100%'; c.style.height = 'auto'; c.style.display = 'block'; c.style.border = '2px solid ' + INK; c.style.borderRadius = '10px'; c.style.boxSizing = 'border-box'; const g = c.getContext('2d'); g.scale(d, d); scene(g, m, f); c.dataset.storyScene = m + ':' + (f == null ? '' : f); return c; };
  // ---------- the cards ----------
  const upTo = i => (1 << (i + 1)) - 1;
  const openList = () => CX.panel('The Story of the Hollow', 'story', (c, el) => { const G = K().G, m = mask(G), sn = seen(G); c.append(sceneEl(m, null));
    const cnt = el('div', {font:'900 14px ' + FONT, margin:'6px 0 4px'}, 'Pieces found: ' + count(m) + ' of ' + N); cnt.dataset.storyCount = count(m); c.append(cnt);
    if (!m) c.append(el('div', {fontSize:'13px'}, 'Nothing has been found yet. Finish the starter goals first.'));
    let hinted = false; for (let i = 0; i < N; i++) { const row = el('div', {display:'flex', alignItems:'center', gap:'8px', padding:'4px 0', borderBottom:'1px solid #c8c0b0', fontSize:'13px'}); row.dataset.storyRow = i;
      if (m >> i & 1) { const nw = !(sn >> i & 1), b = CX.btn((i + 1) + '. ' + CH[i].t, () => openPiece(i), {background:nw ? '#F9BF01' : '#fff', margin:'0'}); b.dataset.storyOpen = i; row.append(b); if (nw) { const t = el('b', {color:'#8a4a00'}, 'NEW'); t.dataset.storyNew = i; row.append(t); } }
      else { row.append(el('b', {color:'#6a6258'}, (i + 1) + '. Not found yet')); if (!hinted) { hinted = true; const h = el('span', {flex:'1', color:'#5a4a2a'}, hint(i)); h.dataset.storyHint = i; row.append(h); } }
      c.append(row); }
    c.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'8px'}, 'Every level’s big project uncovers one more piece. The story changes nothing in your factory.')); });
  const openPiece = i => { const G = K().G; if (!found(G, i)) { openList(); return; } const was = seen(G); if (!(was >> i & 1)) { G.sty = was | 1 << i; K().save(); paint(); }
    CX.panel((i + 1) + '. ' + CH[i].t, 'story', (c, el) => { c.dataset.storyPiece = i; c.append(sceneEl(mask(G) & upTo(i), i)); const box = el('div', {marginTop:'8px'});
      for (const [who, txt] of CH[i].L) { const p = el('div', {fontSize:'14px', margin:'0 0 7px'}); p.dataset.storyLine = who; p.append(el('b', null, who + ': '), document.createTextNode(txt)); box.append(p); } c.append(box);
      const b1 = CX.btn('All the pieces', openList, {background:'#fff'}); b1.dataset.storyBack = '1'; c.append(b1);
      if (found(G, i + 1)) { const b2 = CX.btn('Next piece', () => openPiece(i + 1), {background:'#D5F367'}); b2.dataset.storyNext = i + 1; c.append(el('span', null, ' '), b2); } }); };
  // a finished project's own card: one more button (cog-project.js is not changed)
  const idx = id => CH.findIndex(q => q.need == id);
  const op1 = CX.openProject; if (op1) CX.openProject = () => { op1(); try { const id = CX.lv && CX.lv.cur(), i = idx(id), card = document.querySelector('[data-card=project]'); if (card && i > 0 && found(K().G, i) && !card.querySelector('[data-story-from]')) { const b = CX.btn('What the digging found: ' + CH[i].t, () => openPiece(i), {background:'#fff'}); b.dataset.storyFrom = i; const d = K().el('div', {marginTop:'8px'}); d.append(b); card.append(d); } } catch (e) {} };
  // ---------- the button, and a word when a new piece turns up while you play ----------
  let btn = null, known = -1, acc = 0;
  const paint = () => { if (!btn || btn.dataset.pzHid) return; const G = K().G, show = !!G && ready(G) && !away(), d = show ? '' : 'none', n = show ? fresh(G) : 0, s = n ? 'Story (' + n + ' new)' : 'Story'; let ch = btn.style.display != d; btn.style.display = d; if (btn.textContent != s) { btn.textContent = s; ch = true; } btn.style.background = n ? '#F9BF01' : '#d8cdb4'; btn.dataset.storyFresh = n; if (ch) try { K().layout(); } catch (e) {} };
  const tick = () => { const k = K(), G = k.G; if (!G || away()) return; const n = count(mask(G)); if (known >= 0 && n > known) { k.say(known == 0 ? 'There is a story about the Hollow. Its first piece is waiting: press Story.' : 'The digging found something. A new piece of the story is waiting: press Story.', 6);   /* 34i: the first piece comes with the starter goals, not from digging */ paint(); } known = n; };
  const ld0 = CX.loaded; CX.loaded = G => { if (ld0) ld0(G); known = -1; };
  const bz0 = CX.biz; CX.biz = dt => { if (bz0) bz0(dt); acc += dt; if (acc < 1) return; acc = 0; try { tick(); } catch (e) {} };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#d8cdb4', color:INK, cursor:'pointer'}, 'Story'); btn.dataset.b = 'story'; btn.title = 'The story of the Hollow: what the big projects dig up'; btn.onclick = () => { openList(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.story = {CH, found, seen, mask, fresh, open:openList, piece:openPiece, _tick:tick, _scene:sceneEl, _paint:paint};
})();
