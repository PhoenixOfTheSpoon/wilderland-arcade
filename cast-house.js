// ART OVERHAUL part 1A · the Snow Kingdom cast in the house style (uses art-house.js). Loaded after snow-cast.js: it replaces
// A.snowCast.hcat / mau / loki and adds kid (you, teammates, villagers) and pip, with the SAME call signatures, so every caller keeps working.
// Bodies and heads are cached sprites; eyes, mouths, noodle limbs, tails and props are drawn live (cheap lines) so they can blink, swing and breathe.
(function(){ 'use strict'; const A = window.Arcade, H = A.HS, C = A.snowCast; if (!H || !C) return; const TAU = Math.PI*2, INK = H.INK, P = H.P;
// ---------- YOU, the teammates and villagers: big round head, beanie, a simple coat, noodle arms and legs ----------
const OUTFIT = {guard:'#4a6a9a', bau:'#d9a066', god:'#3e3566', raid:'#7a3a3a', abyss:'#2e2a4e', m_frost:'#8fb3c8', m_star:'#3f3d6e'};
C.kid = (g, x, y, col, o, t) => { o = o || {}; const c0 = H.mute(OUTFIT[o.outfit] || col || '#5a8ac0', .22), cs = H.shadeOf(c0), hat = H.mute(o.hat || c0, .15), s = o.s || 1, fx = Math.cos(o.face || 0) < 0;
  const box = [-20, -46, 40, 52], hd = H.sprite(g, 'kid|' + c0 + '|' + hat + '|' + (o.outfit || ''), box, s, (q, lw) => {
    H.part(q, H.rrect(-11, -8, 22, 17, 7), c0, cs, lw);   // coat
    q.strokeStyle = INK; q.lineWidth = lw*.5; q.beginPath(); q.moveTo(0, -6); q.lineTo(0, 7); q.stroke();   // one fold line
    H.part(q, H.ell(0, -17, 10, 9.5), P.skin, P.skinS, lw);   // head
    if (o.outfit == 'guard') { H.part(q, g2 => g2.arc(0, -20, 11, Math.PI, 0), '#aab3bd', '#8a939e', lw); H.part(q, H.poly([[-1, -31], [6, -40], [10, -33], [2, -29]]), P.red, null, lw); }
    else if (o.outfit == 'm_star') { H.part(q, H.poly([[-11, -20], [11, -20], [3, -42], [-2, -40]]), hat, H.shadeOf(hat), lw); q.fillStyle = P.gold; q.beginPath(); q.arc(1, -30, 2, 0, TAU); q.fill(); }
    else if (o.outfit == 'bau') { H.part(q, g2 => g2.arc(0, -20, 11, Math.PI, 0), hat, H.shadeOf(hat), lw); for (const sx of [-1, 1]) H.part(q, H.poly([[sx*9, -23], [sx*7, -33], [sx*2, -27]]), hat, null, lw); H.part(q, H.poly([[-5, -28], [-5, -33], [-2.5, -30.5], [0, -34], [2.5, -30.5], [5, -33], [5, -28]]), P.gold, null, lw); }
    else { H.part(q, g2 => g2.arc(0, -20, 10.8, Math.PI, 0), hat, H.shadeOf(hat), lw); H.part(q, H.ell(0, -31, 3.6, 3.4), o.outfit == 'm_frost' ? '#dff1fb' : P.cream, null, lw); }   // beanie + pompom
    if (o.outfit == 'god') { q.fillStyle = P.gold; q.beginPath(); q.arc(-5, 2, 1.6, 0, TAU); q.arc(5, -2, 1.3, 0, TAU); q.fill(); }
    if (o.outfit == 'raid') { q.strokeStyle = P.gold; q.lineWidth = lw*.7; q.beginPath(); q.moveTo(-10, -2); q.lineTo(10, -2); q.stroke(); } });
  const lw = H.LW/(s*H.zoomOf(g)), br = H.breath(t, o.seed || 0)*.6, walk = o.walk || 0, sw = walk ? Math.sin(walk*14) : 0;
  g.save(); g.translate(x, y); if (o.hit) g.globalAlpha = .55; if (s != 1) g.scale(s, s);
  if (o.outfit == 'abyss') { g.strokeStyle = 'rgba(110,230,215,' + (.4 + .25*Math.sin(t*3)) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 16, 17, 5.5, 0, 0, TAU); g.stroke(); }
  H.shadow(g, 0, 16, 12);
  g.lineCap = 'round'; H.noodle(g, -4, 8, -5 - sw*3, 15, -1, lw); H.noodle(g, 4, 8, 5 + sw*3, 15, 1, lw); H.blob(g, -5 - sw*3, 16, 3.2, 2, cs, lw*.7); H.blob(g, 5 + sw*3, 16, 3.2, 2, cs, lw*.7);   // noodle legs + boots (walk swing)
  H.put(g, hd, box, 0, br - (walk ? Math.abs(sw)*1.2 : 0), 1, {});
  // noodle arms: the throwing arm follows your aim, the other hangs
  const sd = fx ? -1 : 1, act = o.throwT > 0 || o.charge > 0, aa = act ? (o.face || 0) : Math.PI/2 - sd*.35;
  const arm = (side, a2) => { const x0 = side*10, y0 = -3 + br, x1 = x0 + Math.cos(a2)*11, y1 = y0 + Math.sin(a2)*11; H.noodle(g, x0, y0, x1, y1, side*2, lw); H.blob(g, x1, y1, 2.6, 2.6, c0, lw*.7); return [x1, y1]; };
  arm(-sd, Math.PI/2 + sd*.35 - sw*.25); const hnd = arm(sd, act ? aa : aa + sw*.25);
  if (o.charge > 0) H.blob(g, hnd[0] + Math.cos(aa)*3, hnd[1] + Math.sin(aa)*3, 3.5 + 4*Math.min(1, o.charge), 3.5 + 4*Math.min(1, o.charge), P.snow, lw*.7);
  H.eyes(g, fx ? -1.2 : 1.2, -17 + br, 4, 1.5, lw, t, o.seed || (col ? col.length : 3), o.mood || ''); H.mouth(g, fx ? -1.2 : 1.2, -12.5 + br, 1.8, o.mood || '', lw);
  g.restore(); };
// ---------- OLD PIP: a round penguin with a red scarf (his accent) and a walking stick ----------
C.pip = (g, x, y, o, t) => { o = o || {}; const s = o.s || 1, box = [-18, -24, 36, 46];
  const sp = H.sprite(g, 'pip', box, s, (q, lw) => { H.part(q, H.ell(-5, 18, 5, 2.4), '#d98d3e', null, lw*.8); H.part(q, H.ell(5, 18, 5, 2.4), '#d98d3e', null, lw*.8);
    H.part(q, H.ell(0, 0, 13, 17.5), '#3a3f4a', '#2a2e37', lw); H.part(q, H.ell(1, 4, 8.5, 12), P.snow, P.snowS, lw); H.part(q, H.poly([[-2.5, -6], [3.5, -6], [0.5, -2]]), '#d98d3e', null, lw*.8);
    H.part(q, H.rrect(-11, -2, 22, 4.5, 2), P.red, H.shadeOf(P.red), lw*.9); H.part(q, H.rrect(5, -1, 4, 10, 1.5), P.red, null, lw*.8); });
  const lw = H.LW/(s*H.zoomOf(g)), br = H.breath(t, 2); g.save(); g.translate(x, y); if (s != 1) g.scale(s, s); H.shadow(g, 0, 19, 12); H.put(g, sp, box, 0, br, 1, {});
  g.strokeStyle = INK; g.lineWidth = lw*1.6; g.beginPath(); g.moveTo(16, 18); g.lineTo(16, -9); g.arc(13, -9, 3, 0, Math.PI, true); g.stroke(); g.strokeStyle = P.brown; g.lineWidth = lw*.8; g.stroke();
  H.eyes(g, 0.5, -9 + br, 4, 1.5, lw, t, 11, o.mood || 'content'); g.restore(); };
// ---------- ROYAL GUARD MAU MAU: extra round orange tabby, Royal Guard helmet with a red plume (his accent), a spear ----------
const OR = '#df9550', ORS = '#bf7438', CR = '#f2dcb6', TAB = '#5a6f92';
const mauBody = (q, lw) => { H.part(q, H.ell(0, 6, 17, 15), OR, ORS, lw); H.part(q, H.ell(0, 15, 9, 5), CR, null, lw*.8);
  H.part(q, H.rrect(-10, -3, 20, 16, 5), TAB, H.shadeOf(TAB), lw); q.fillStyle = P.gold; q.beginPath(); q.moveTo(-4, 2); q.lineTo(-4, -1); q.lineTo(-2, 1); q.lineTo(0, -2); q.lineTo(2, 1); q.lineTo(4, -1); q.lineTo(4, 2); q.fill();
  q.strokeStyle = INK; q.lineWidth = lw*.5; for (const sy of [-1, 5]) { q.beginPath(); q.moveTo(-16, sy); q.lineTo(-12, sy + 1.5); q.moveTo(16, sy); q.lineTo(12, sy + 1.5); q.stroke(); } };
const mauHead = (q, lw) => { for (const sx of [-1, 1]) H.part(q, H.poly([[sx*13, -15], [sx*11, -31], [sx*3, -22]]), OR, null, lw);
  H.part(q, H.ell(0, -13, 14, 12.5), OR, ORS, lw); q.strokeStyle = INK; q.lineWidth = lw*.5; q.beginPath(); q.moveTo(-4, -23); q.lineTo(-2, -20); q.lineTo(0, -22); q.lineTo(2, -20); q.lineTo(4, -23); q.stroke();   // tabby M
  H.part(q, g2 => g2.arc(0, -18, 12.5, Math.PI, 0), '#a9b2bc', '#8b949f', lw); H.part(q, H.rrect(-13, -19.5, 26, 3.5, 1.5), '#8b949f', null, lw*.8);
  H.part(q, g2 => { g2.moveTo(-1, -30); g2.quadraticCurveTo(-8, -41, 4, -44); g2.quadraticCurveTo(2, -36, 3, -30); g2.closePath(); }, P.red, H.shadeOf(P.red), lw); };   // the red plume
C.mau = (g, x, y, o, t) => { o = o || {}; const s = o.s || 1, st = o.st || 'stand', lw = H.LW/(s*H.zoomOf(g)), BB = [-22, -8, 44, 32], HB = [-18, -48, 36, 50];
  const body = H.sprite(g, 'mau-body', BB, s, mauBody), head = H.sprite(g, 'mau-head', HB, s, mauHead);
  const walk = o.walk || t, wob = st == 'march' ? Math.sin(walk*11) : 0, jig = st == 'march' ? Math.abs(Math.sin(walk*11))*1.4 : st == 'dance' ? Math.abs(Math.sin(t*10))*3 : 0, br = H.breath(t, 3);
  g.save(); g.translate(x, y); if (s != 1) g.scale(s, s); H.shadow(g, 0, 19, st == 'flop' ? 22 : 16);
  if (st == 'flop') { H.put(g, body, BB, 0, 6, 1, {sx:1.35, sy:.62}); H.put(g, head, HB, -16, 10, 1, {rot:-.25}); H.eyes(g, -16, -2, 3.5, 1.6, lw, t, 3, 'sleepy'); g.restore(); return; }
  g.rotate(wob*.05 + (st == 'dance' ? Math.sin(t*10)*.12 : 0)); g.translate(0, -jig + br*.6);
  const tw = Math.sin(t*(st == 'dance' ? 10 : 2.6))*4; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 6 + lw*2; g.beginPath(); g.moveTo(10, 12); g.quadraticCurveTo(26, 10 + tw, 21 + tw*.5, -4); g.stroke(); g.strokeStyle = OR; g.lineWidth = 6; g.stroke();   // tail with its outline
  const lf = st == 'march' ? Math.sin(walk*11)*2.5 : 0; H.blob(g, -7, 19 + lf, 5, 3, OR, lw*.8); H.blob(g, 7, 19 - lf, 5, 3, OR, lw*.8);
  H.put(g, body, BB, 0, 0, 1, {});
  g.save(); if (st == 'sniff' || st == 'eat') { g.translate(4, 8 + Math.sin(t*14)); g.rotate(.35); } else if (st == 'sleep') { g.translate(0, 2); g.rotate(Math.sin(t*1.2)*.05 - .06); }
  H.put(g, head, HB, 0, 0, 1, {}); const md = st == 'sleep' ? 'sleepy' : st == 'eat' ? 'surprised' : st == 'sniff' ? 'content' : (o.mood || ''); H.eyes(g, 0, -12, 5.5, 1.8, lw, t, 3, md); H.mouth(g, 0, -6, 2, st == 'dance' ? 'happy' : md, lw); g.restore();
  g.save(); if (st == 'charge') { g.translate(6, 0); g.rotate(1.15); }   // the spear
  g.strokeStyle = INK; g.lineWidth = 2.6 + lw*2; g.beginPath(); g.moveTo(18, 18); g.lineTo(18, -30); g.stroke(); g.strokeStyle = P.brown; g.lineWidth = 2.6; g.stroke(); H.part(g, H.poly([[18, -39], [14, -29], [22, -29]]), '#cfd6dc', null, lw*.8); H.blob(g, 17, -2, 3.4, 3.4, OR, lw*.8); g.restore();
  if (st == 'salute') { H.noodle(g, -12, 0, -11, -19, -2, lw); H.blob(g, -10, -21, 3.4, 3, OR, lw*.8); }
  if (st == 'block') { g.strokeStyle = 'rgba(240,210,110,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 6, 22, -1.1, 1.1); g.stroke(); }
  g.restore();
  if (st == 'sleep') { g.fillStyle = INK; g.font = '800 ' + (10 + (t*2 % 1)*4) + 'px ' + A.font; g.textAlign = 'center'; g.globalAlpha = 1 - (t*.8 % 1); g.fillText('z', x + 14*s + (t*12 % 10), y - 40*s - (t*16 % 18)); g.globalAlpha = 1; }
  if (st == 'sniff' && !H.low()) { g.strokeStyle = 'rgba(90,70,50,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const ph = (t*3 + i/3) % 1; g.beginPath(); g.arc(x + (16 + ph*10)*s, y + (6 - ph*8)*s, 2 + ph*3, -1, 1); g.stroke(); } } };
// ---------- the house cats (Bau Bau, Minccino, Little Mow, Chao Chao, the Hall of Paws statues) ----------
C.hcat = (g, x, y, o, t) => { o = o || {}; const s = o.s || 1, thin = o.thin || 0, sd = o.seed || 0, lw = H.LW/(s*H.zoomOf(g)), fur = H.mute(o.fur || '#c8a070', .12), furS = H.shadeOf(fur), pose = o.pose || 'sit';
  const key = 'cat|' + [fur, o.belly, o.stripe, o.patch, o.socks, thin, o.cape, o.mask, o.crown, o.tag, o.ears].join('|'), BB = [-20, -8, 40, 28], HB = [-16, -36, 32, 38];
  const body = H.sprite(g, key + '|b', BB, s, (q, lw2) => { if (o.cape) { H.part(q, H.poly([[-10, -4], [10, -4], [16, 16], [-16, 16]]), H.mute(o.cape, .2), H.shadeOf(H.mute(o.cape, .2)), lw2); q.fillStyle = P.snow; for (let i = -12; i <= 12; i += 6) { q.beginPath(); q.arc(i, 15, 2, 0, TAU); q.fill(); } }
    H.part(q, H.ell(0, 6, 11 - thin*4, 11), fur, furS, lw2); if (o.patch) H.part(q, H.ell(-4, 4, 5, 6, .4), H.mute(o.patch, .1), null, lw2*.6); H.part(q, H.ell(0, 9, 6 - thin*2, 7), H.mute(o.belly || '#fff', .1), null, lw2*.7);
    if (o.stripe) { q.strokeStyle = INK; q.lineWidth = lw2*.5; for (const sy of [1, 6]) { q.beginPath(); q.moveTo(-10 + thin*4, sy); q.lineTo(-6 + thin*3, sy + 1); q.moveTo(10 - thin*4, sy); q.lineTo(6 - thin*3, sy + 1); q.stroke(); } } });
  const head = H.sprite(g, key + '|h', HB, s, (q, lw2) => { const dr = o.ears || 0; for (const sx of [-1, 1]) H.part(q, H.poly([[sx*11, -14], [sx*(9 + dr*4), -29 + dr*8], [sx*1, -20]]), fur, null, lw2);
    H.part(q, H.ell(0, -12, 11 - thin*1.5, 10.5), fur, furS, lw2); if (o.mask) H.part(q, H.ell(0, -10, 6, 4.5), H.mute(o.mask, .1), null, lw2*.6);
    if (o.stripe) { q.strokeStyle = INK; q.lineWidth = lw2*.5; q.beginPath(); q.moveTo(-4, -21); q.lineTo(-2, -18); q.lineTo(0, -20.5); q.lineTo(2, -18); q.lineTo(4, -21); q.stroke(); }
    if (o.crown) H.part(q, H.poly([[-9, -21], [-9, -31], [-4.5, -26], [0, -33], [4.5, -26], [9, -31], [9, -21]]), P.gold, P.goldS, lw2);
    if (o.tag) { H.part(q, H.rrect(-6, -3, 12, 2.5, 1), P.red, null, lw2*.6); H.part(q, H.ell(0, 1, 2.4, 2.4), P.gold, null, lw2*.6); } });
  g.save(); g.translate(x, y); if (s != 1) g.scale(s, s);
  if (o.ghost) { const fl = o.jitter || 0; g.globalAlpha = (o.alpha != null ? o.alpha : .72)*(fl && Math.random() < .08*fl ? .25 : 1); g.translate(fl ? (Math.random() - .5)*fl*6 : 0, Math.sin(t*2 + sd)*3 - 6);
    if (!H.low()) { const gl = g.createRadialGradient(0, 0, 4, 0, 0, 34); gl.addColorStop(0, (o.glow || '#bff0ff') + '55'); gl.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill(); } }
  else H.shadow(g, 0, 17, 13 - thin*3);
  const br = H.breath(t, sd), sw = Math.sin(t*(pose == 'pounce' ? 9 : 2.4) + sd)*5, step = o.walk ? Math.sin(o.walk*12)*2 : 0; g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 4 - thin*1.5 + lw*2; g.beginPath(); g.moveTo(8, 10); g.quadraticCurveTo(22 + sw*.4, 8 + sw, 16 + sw*.6, -6); g.stroke(); g.strokeStyle = fur; g.lineWidth = 4 - thin*1.5; g.stroke();   // tail
  g.save(); if (pose == 'stretch') { g.translate(0, 4); g.scale(1.25, .8); } if (pose == 'pounce') g.rotate(Math.sin(t*9)*.08);
  H.blob(g, -5, 16 + step*.5, 3.4, 2.4, H.mute(o.socks || o.fur || '#c8a070', .12), lw*.7); H.blob(g, 5, 16 - step*.5, 3.4, 2.4, H.mute(o.socks || o.fur || '#c8a070', .12), lw*.7); H.put(g, body, BB, 0, br*.5, 1, {}); g.restore();
  g.save(); if (pose == 'groom') { g.translate(-3, 3); g.rotate(-.35 + Math.sin(t*8)*.05); } H.put(g, head, HB, 0, br, 1, {});
  H.eyes(g, 0, -12 + br, 4.6, 1.6, lw, t, sd, o.mood || 'content'); H.mouth(g, 0, -6.5 + br, 1.6, o.mood || '', lw); g.restore();
  if (o.ghost && !o.noSpark && !H.low()) { g.fillStyle = 'rgba(210,240,255,.85)'; for (let i = 0; i < 4; i++) { const a = t*1.2 + i*1.6 + sd; g.fillRect(Math.cos(a)*18, Math.sin(a*1.3)*14 - 6, 2, 2); } }
  g.restore(); };
// ---------- LOKI: a round golden retriever with floppy ears, a sorcerer's hat and robe ----------
C.loki = (g, x, y, o, t) => { o = o || {}; const s = o.s || 1, ph = o.ph || 1, rage = ph >= 4, lw = H.LW/(s*H.zoomOf(g)), GOLD = rage ? '#e5b552' : '#d9a656', GS = H.shadeOf(GOLD), LIGHT = '#f1dcae', ROBE = '#40375e', BB = [-20, -8, 40, 30], HB = [-18, -56, 36, 56];
  const body = H.sprite(g, 'loki-b', BB, s, (q, l2) => { H.part(q, H.poly([[-10, -4], [10, -4], [17, 18], [-17, 18]]), ROBE, H.shadeOf(ROBE), l2); q.fillStyle = P.gold; q.beginPath(); q.arc(-5, 8, 1.4, 0, TAU); q.arc(6, 12, 1.4, 0, TAU); q.fill();
    for (let i = -2; i <= 2; i++) H.part(q, H.ell(i*3.4, -3 + Math.abs(i), 4, 5.5), LIGHT, null, l2*.6); });
  const head = H.sprite(g, 'loki-h|' + rage, HB, s, (q, l2) => { for (const sx of [-1, 1]) H.part(q, H.ell(sx*12, -10, 5, 11, -sx*.35), GS, null, l2);
    H.part(q, H.ell(0, -13, 12.5, 11.5), GOLD, GS, l2); H.part(q, H.ell(0, -7, 7.5, 5.5), LIGHT, null, l2*.7); q.fillStyle = INK; q.beginPath(); q.ellipse(0, -10, 2.6, 2, 0, 0, TAU); q.fill();
    H.part(q, H.ell(0, -22, 16, 4.2), '#2e2747', null, l2); H.part(q, g2 => { g2.moveTo(-10, -23); g2.quadraticCurveTo(-2, -42, 11, -51); g2.lineTo(9, -23); g2.closePath(); }, '#2e2747', '#211c35', l2);
    q.fillStyle = '#d8e2ee'; q.beginPath(); q.arc(-2, -31, 1.6, 0, TAU); q.arc(4, -38, 1.2, 0, TAU); q.fill(); });
  g.save(); g.translate(x, y); if (s != 1) g.scale(s, s); if (o.alpha) g.globalAlpha = o.alpha;
  if (rage && !H.low()) { const pg = .5 + .5*Math.sin(t*8), gr = g.createRadialGradient(0, -6, 6, 0, -6, 52); gr.addColorStop(0, 'rgba(240,200,100,' + (.45 + .2*pg) + ')'); gr.addColorStop(1, 'rgba(240,120,50,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -6, 52, 0, TAU); g.fill(); }
  H.shadow(g, 0, 19, 16); const wag = Math.sin(t*(o.cast || o.fetch ? 20 : 6))*(o.cast || o.fetch ? .55 : .25), br = H.breath(t, 7);
  g.save(); g.translate(10, 8); g.rotate(-.9 + wag); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 7 + lw*2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -6, 22, -2); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke(); g.restore();   // tail
  for (const px2 of [-8, 8]) H.blob(g, px2, 18, 4.5, 3, GOLD, lw*.8);
  if (!H.low()) { g.fillStyle = 'rgba(200,235,250,.9)'; for (let i = 0; i < 5; i++) { const a = t*2 + i*TAU/5; g.fillRect(Math.cos(a)*14 - 1, 16 + Math.sin(a)*4 - 1, 2, 2); } }
  H.put(g, body, BB, 0, br*.5, 1, {});
  if (o.cast) { H.blob(g, -15, -6, 4, 5, GOLD, lw*.8); if (!H.low()) { const og = g.createRadialGradient(-17, -14, 1, -17, -14, 9); og.addColorStop(0, '#ffffff'); og.addColorStop(1, 'rgba(140,210,240,0)'); g.fillStyle = og; g.beginPath(); g.arc(-17, -14, 9 + Math.sin(t*14)*1.5, 0, TAU); g.fill(); } }
  H.put(g, head, HB, 0, br, 1, {}); const mood = o.fetch ? 'surprised' : o.mood || (ph >= 3 ? 'angry' : 'smug'); H.eyes(g, 0, -15 + br, 4.6, 1.7, lw, t, 7, mood); H.mouth(g, 0, -3.5 + br, 2, mood, lw);
  g.restore(); };
})();
