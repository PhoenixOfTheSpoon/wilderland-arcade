// ART OVERHAUL part 1A (v2, user: "keep the animation, only 20–40% of the style"): the ORIGINAL character drawings, with
// · an animation layer: breathing squash & stretch from the feet, a walking bounce with lean, idle actions (Mau Mau sniffs for food,
//   cats groom, Loki's tail wags harder now and then, Pip bobs), a white flash when hit;
// · ~30% of the house style: a soft thin dark outline around the whole silhouette and slightly calmer colours.
// Each character is drawn into a roomy buffer canvas first (nothing gets cut off), outlined, then placed with the animation transform.
(function(){ 'use strict'; const A = window.Arcade, H = A.HS, C = A.snowCast; if (!H || !C) return;
const O = {hcat:C.hcat, mau:C.mau, loki:C.loki};   // the originals from snow-cast.js
const STYLE = {outline:.42, mute:.10, px:1};          // outline strength, colour calming, outline thickness (screen px)
let buf = null, sil = null;
const canv = (c, w, h) => { if (!c) c = document.createElement('canvas'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } return c; };
// idle actions: each character gets its own little schedule (from its seed, so it doesn't flicker)
const idle = (seed, t, every, len) => { const p = ((t + seed*7.31) % every + every) % every; return p < len ? p/len : -1; };
// C.anim: draw(g2) paints the character at (0, 0) in local units; o.s = scale, o.seed, o.walk, o.flash, o.box (local units around the feet), o.feet
let depth = 0;   // nested C.anim calls (a character drawn inside an enemy) share the buffer → draw them plain
C.anim = (g, x, y, o, t, draw) => { const s = o.s || 1, z = H.zoomOf(g), dpr = window.devicePixelRatio || 1, seed = o.seed || 0;
  const breathe = Math.sin(t*Math.PI + seed), walk = o.walk ? Math.sin(o.walk*12) : 0, step = o.walk ? Math.abs(walk) : 0;
  const cr = o.crouch || 0, sy = (1 + .028*breathe - .05*step)*(1 - .09*cr), sx = (1 - .014*breathe + .035*step)*(1 + .06*cr),   /* crouch = wind-up before an attack */ lean = o.walk ? walk*.035 : 0, feet = (o.feet || 18)*s;
  if (H.low() || o.plain || depth) { g.save();   /* plain: animation only, no outline buffer (busy screens, low effects) */ g.translate(x, y + feet); g.rotate(lean); g.scale(sx, sy); g.translate(0, -feet); draw(g); g.restore(); return; }
  const bx = (o.box || [-48, -78, 96, 112]).map(v => v*s), r = z*dpr, W = Math.ceil(bx[2]*r), Hh = Math.ceil(bx[3]*r);
  buf = canv(buf, W, Hh); sil = canv(sil, W, Hh); const b = buf.getContext('2d'), q = sil.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W + 2, Hh + 2); b.setTransform(r, 0, 0, r, -bx[0]*r, -bx[1]*r); b.globalAlpha = 1; depth++; try { draw(b); } finally { depth--; }
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(150,144,136,' + STYLE.mute + ')'; b.fillRect(0, 0, W, Hh);
  if (o.flash) { b.fillStyle = 'rgba(255,255,255,.85)'; b.fillRect(0, 0, W, Hh); } b.globalCompositeOperation = 'source-over';
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W + 2, Hh + 2); q.drawImage(buf, 0, 0, W, Hh, 0, 0, W, Hh); q.globalCompositeOperation = 'source-in'; q.fillStyle = H.INK; q.fillRect(0, 0, W, Hh); q.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, y + feet); g.rotate(lean); g.scale(sx, sy); g.translate(0, -feet);
  const d = STYLE.px/z, a0 = g.globalAlpha; g.globalAlpha = a0*STYLE.outline; if (!o.noOutline) for (const [ox, oy] of (o.fast ?   /* glowing/ghostly things skip the outline (it would ring their glow) */ [[-d, 0], [d, 0], [0, -d], [0, d]] : [[-d, 0], [d, 0], [0, -d], [0, d], [-d*.7, -d*.7], [d*.7, -d*.7], [-d*.7, d*.7], [d*.7, d*.7]])) g.drawImage(sil, 0, 0, W, Hh, bx[0] + ox, bx[1] + oy, bx[2], bx[3]);
  g.globalAlpha = a0; g.drawImage(buf, 0, 0, W, Hh, bx[0], bx[1], bx[2], bx[3]); g.restore(); };
// ---------- the cast, animated ----------
C.mau = (g, x, y, o, t) => { o = o || {}; let st = o.st || 'stand'; if (st == 'stand' && idle(3, t, 13, 1.7) >= 0) st = 'sniff'; if (window.WLSnow && window.WLSnow.mau(g, x, y, {...o, st}, t)) return;   // every ~13 s he sniffs for snacks
  C.anim(g, x, y, {s:o.s, seed:3, walk:st == 'march' ? (o.walk || t) : 0, box:[-48, -80, 100, 112], flash:o.flash}, t, b => O.mau(b, 0, 0, {...o, st}, t)); };
C.hcat = (g, x, y, o, t) => { o = o || {}; let pose = o.pose || 'sit'; if (pose == 'sit' && !o.ghost && idle(o.seed || 1, t, 17, 2.2) >= 0) pose = 'groom';   // cats groom now and then
  C.anim(g, x, y, {s:o.s, seed:o.seed || 1, walk:o.walk, box:[-50, -70, 100, 100], feet:o.ghost ? 10 : 17}, t, b => O.hcat(b, 0, 0, {...o, pose}, t)); };
C.loki = (g, x, y, o, t) => { o = o || {}; { const SP = window.WLSnow; if (SP) { g.save(); if (o.alpha != null) g.globalAlpha *= o.alpha; const ok = SP.person(g, 'Loki the Evil Sorcerer', x, y, {only:1, d:66*(o.s || 1)}, t); g.restore(); if (ok) return; } } const wag = !o.cast && idle(7, t, 11, 1.2) >= 0;   // his tail wags harder now and then (he thought he saw a ball)
  C.anim(g, x, y, {s:o.s, seed:7, box:[-56, -90, 112, 124], feet:19}, t, b => O.loki(b, 0, 0, wag ? {...o, fetch:true, mood:o.mood || 'smug'} : o, t)); };
C.spirit = (g, who, x, y, o, t) => { const SP = window.WLSnow, nm = {bau:'Lord Emperor Bau Bau', mow:'Little Mow'}[who], q = o || {}; if (SP && (nm || who == 'chao')) { g.save(); g.globalAlpha *= q.alpha != null ? q.alpha : q.ghost ? .72 : 1; const d = 62*(q.s || 1), ok = nm ? SP.person(g, nm, x, y, {only:1, d}, t) : SP.char(g, 'b-chao', x, y + 17, d*1.15, {}, t); g.restore(); if (ok) return; } return C.hcat(g, x, y, {...C.LOOK[who], ...(o || {})}, t); };
C.style = STYLE;
})();
