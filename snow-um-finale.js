// Wilderland Arcade · Snow Kingdom · THE UNMAPPED · FINALE "The Edge of the World" · PART 1 (snow-um-finale.js)
// Load after snow-um-act8.js and before snow-unmapped.js (it is the 9th act, so the Main Story tab's "Finale" row is this file).
// Part 1: the war council by Old Pip's fire → the last signpost, past the Heart of the Fall → THE WALK: eight stones out into the Blank,
// one for each act; each stone remembers the CHOICE you made in that act and turns it into a page you carry (Ink or Warmth) →
// THE UNDRAWN, phases 1 to 5 (the first half of the last fight; snow-phases.js gives every phase its own stagger, arena and attacks) → a checkpoint.
// Choices matter once each: an Ink page makes every Quill outline on the boss last 1 s longer; Warmth pages mend hearts each time a new phase starts.
// Keepsakes matter once each: the keepsake of act IV…VIII holds the boss still for a moment, once, in phase 1…5.
// Part 2a: from the checkpoint (s 4) you step back into the pencilled circle (s 5) and THE UNDRAWN unfolds into its SECOND PAGE (boss um_undrawn2, 5 more phases).
// In that fight the arena itself is UN-DRAWN: a band of erased ground closes in a tile at a time (warned 3 s ahead, never tighter than 6 tiles); every
// stagger and every new phase REDRAWS it to full size, and a Quill bridge still crosses it. Keepsakes of acts II and III answer in its phases 1 and 2.
// Two of its phases change the rules. Phase 3 is SKETCH-FORM: it rubs YOU out to a pencil sketch; while you are one, the white cannot stop you, the band
// stops closing and the Quill does not run dry. Phase 5 is THE MAP: the floor becomes the map of the eight realms and it rubs out one realm (a 45° wedge,
// from 2.5 tiles out) at a time: 3 s of red warning, 5 s gone, 1 s of rest; a stagger gives every realm back. The band does not close in phase 5.
// THE REMATCH (after the ending, started from the Restore the World board, snow-um-restore.js): S.rmOn = 1 wakes boss um_undrawn3 'LAST DRAFT' at the same
// circle with the second page's rules, SHRINK 9 s. Winning records S.rm {n, best (seconds)} on this save only. It changes nothing in the story.
// Still NOT in this file: the endings and the epilogue. S.s stops at 6 and done() stays false, so nothing is skipped when they arrive.
// Save: W.um.fin {s 0-6, m:{0..7}, pg:{0..7:'I'|'W'}, cp 1|2}. Lore: the sleeper who drew the world is never named or shown; the small careful hand is not shown.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
// [act, first choice key, what the stone is, the line for the first choice, the line for the other, page for first, page for other]
const MEM = [
  ['a1', 'pip', 'a hearth-stone from Old Pip’s fire', 'You gave the expedition log back to Old Pip, because it was his story to read.', 'You gave the expedition log to the Guild, and Quilla copied every page so it could never be lost.', 'W', 'I'],
  ['a2', 'people', 'a paving stone from Highcourt', 'When the sky bridges went, you saved the people and let the maps fall.', 'When the sky bridges went, you saved the great library, and every map in it.', 'W', 'I'],
  ['a3', 'homes', 'a scorched brick from Cinderhold', 'You drew the firebreak round the homes.', 'You drew the firebreak round the Emberglass, so what it remembers would not burn.', 'W', 'I'],
  ['a4', 'quiet', 'a harbour step from Hollow Isle', 'You let Hollow Isle keep its peace.', 'You told Hollow Isle that someone was missing. It was true, and it was hard.', 'W', 'I'],
  ['a5', 'boughs', 'a knot of Eldertree root', 'You saved the boughs the villages hang from.', 'You saved the last seed of the first thing ever drawn.', 'W', 'I'],
  ['a6', 'camp', 'a small standing stone', 'In the Long Quiet you held the winter camp.', 'In the Long Quiet you held the herd road, so there would still be a way through.', 'W', 'I'],
  ['a7', 'rest', 'a floor tile from the Throneless City', 'You let the old empire rest.', 'You kept the copied page of the old empire.', 'W', 'I'],
  ['a8', 'open', 'a piece of crystal with an hour in it', 'At Fallen Light you opened the hour and let it go.', 'At Fallen Light you inked the hour shut, so it could not come loose again.', 'W', 'I']];
const KEEP = ['', 'The keepsake from the Drowned Fjords', 'The keepsake from the Eldertree', 'The keepsake from the Long Quiet', 'The keepsake from the Throneless City', 'The Stopped Glass'];
const NS = 8, GAP = 7, RING = [2, 5, 7];
const KEEP2 = ['', 'The keepsake from the Aurora Highlands', 'The keepsake from the Frostfire Badlands'], R0 = 9, RMIN = 6, BAND = 3, SHRINK = 12, WARN = 3,
  REALMS = ['Shattered Glacier', 'Aurora Highlands', 'Frostfire Badlands', 'Drowned Fjords', 'The Eldertree', 'The Long Quiet', 'Throneless City', 'Starfall Wastes'], WSEQ = [3, 6, 1, 4, 7, 2, 5, 0], WWARN = 3, WGONE = 5, WREST = 1, WIN = 2.5, SEC = TAU/8;
// THE UNDRAWN: a tall paper cut-out of a figure that nobody has drawn yet. No face. It gets scribbled in, phase by phase.
const UNDRAWN = (g, B, t) => { const UA = window.Arcade.snowUmArt; if (UA && UA.undrawn && !B.old) return UA.undrawn(g, B, t, 1); const ph = B.ph | 0, x = B.x, y = B.y, bob = Math.sin(t*2.2)*3, sw = Math.sin(t*1.4)*.05; g.save(); g.translate(x, y + bob); g.rotate(sw);
  g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(0, 40 - bob, 40, 9, 0, 0, TAU); g.fill();
  const body = () => { g.beginPath(); g.moveTo(-26, 38); g.lineTo(-34, -6); g.quadraticCurveTo(-36, -34, -14, -38); g.lineTo(-10, -44); g.arc(0, -58, 17, Math.PI*.75, Math.PI*.25); g.lineTo(14, -38); g.quadraticCurveTo(36, -34, 34, -6); g.lineTo(26, 38); g.lineTo(10, 30); g.lineTo(0, 40); g.lineTo(-10, 30); g.closePath(); };
  g.fillStyle = '#fbf7ec'; body(); g.fill();
  g.save(); body(); g.clip(); g.strokeStyle = 'rgba(58,42,26,' + (.2 + .08*ph) + ')'; g.lineWidth = 1.4; const n = 5 + ph*5; for (let i = 0; i < n; i++) { const yy = -74 + i*(116/n) + Math.sin(t*3 + i)*2; g.beginPath(); g.moveTo(-40, yy); g.lineTo(40, yy + 14 + Math.sin(i*2.1)*8); g.stroke(); } g.restore();
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.5; g.setLineDash([9, 6]); g.lineDashOffset = -t*14; body(); g.stroke(); g.setLineDash([]);
  for (let s = -1; s <= 1; s += 2) { g.save(); g.translate(s*33, -14); g.rotate(s*(.5 + Math.sin(t*2 + s)*.25)); g.fillStyle = '#fbf7ec'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(0, 0); g.lineTo(s*10, 34); g.lineTo(s*2, 38); g.lineTo(-s*6, 4); g.closePath(); g.fill(); g.stroke(); g.setLineDash([]); g.restore(); }
  if (ph >= 3) { g.strokeStyle = 'rgba(47,138,216,' + (.5 + .3*Math.sin(t*6)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(0, -58, 22 + Math.sin(t*4)*2, 0, TAU); g.stroke(); }
  g.fillStyle = 'rgba(58,42,26,.5)'; for (let i = 0; i < 4 + ph; i++) { const a = t*.9 + i*1.7, r = 50 + (i % 3)*9; g.fillRect(Math.cos(a)*r - 2, -10 + Math.sin(a*1.3)*44 - 2, 4, 4); }
  g.restore(); };
const UNDRAWN2 = (g, B, t, f) => { const UA = window.Arcade.snowUmArt; if (UA && UA.undrawn) return UA.undrawn(g, B, t, f || 2); g.save(); g.translate(B.x, B.y); g.scale(1.28, 1.28); UNDRAWN(g, {x:0, y:0, ph:(B.ph | 0) + 3, old:1}, t + 7); g.restore(); g.strokeStyle = 'rgba(58,42,26,.35)'; g.lineWidth = 1.5; g.setLineDash([4, 7]); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(B.x, B.y - 10, 70 + i*14 + Math.sin(t*2 + i)*4, t*.6 + i, t*.6 + i + 2.2); g.stroke(); } g.setLineDash([]); };
const STONE = (g, lit, t, i) => { g.fillStyle = 'rgba(20,16,12,.16)'; g.beginPath(); g.ellipse(0, 9, 26, 7, 0, 0, TAU); g.fill(); g.fillStyle = lit ? '#e9dfc8' : '#d9d2c2'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 24, 11, 0, 0, TAU); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(58,42,26,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-12, -2); g.lineTo(-2, 3); g.lineTo(9, -3); g.stroke();
  if (lit) { g.fillStyle = 'rgba(249,191,1,' + (.5 + .2*Math.sin(t*3 + i)) + ')'; g.beginPath(); g.arc(0, -4, 4, 0, TAU); g.fill(); } };
const SIGN = g => { g.fillStyle = '#6b4a2a'; g.fillRect(-3, -40, 6, 48); g.fillStyle = '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -42); g.lineTo(22, -42); g.lineTo(22, -22); g.lineTo(-34, -22); g.lineTo(-44, -32); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3a2a1a'; g.fillRect(-28, -36, 40, 2); g.fillRect(-28, -30, 30, 2); };
(A.snowUmActs = A.snowUmActs || []).push(api => { const {U, C, TS, p, scene, clue, CLUES, NAR, PIP, QUILLA, BAU, W} = api;
  const S = U.fin = U.fin || {s:0, m:{}, pg:{}}; S.m = S.m || {}; S.pg = S.pg || {}; U.ch = U.ch || {};
  const MAU = ['Royal Guard Mau Mau', 'mau'], LOKI = ['Loki', 'loki'];
  Object.assign(CLUES, {mapend:['·', 'Where the map ends', 'Past the last signpost there is no snow and no sky. It is not dark. It is paper nobody has written on, and the stones that lead across it are places you have already stood.'],
    second:['·', 'The second page', 'Folded once, the Undrawn opened out twice as big. When it cannot take the pen it takes the ground instead, a ring at a time. But the ground comes back every time it is made to stop and look at you.'],
    undrawn:['·', 'The Undrawn', 'What stands in the Blank is not a monster somebody drew. It is the shape of everything that has not been drawn yet, and it wants the pen so that nothing ever will be.']});
  // ---- where things are: out past the Heart of the Fall (Act VIII's lair), heading away from the middle of the map ----
  const M0 = () => { const m = C.FR.MARKS.find(q => q.id == 'f_starfall5') || C.FR.MARKS.filter(q => q.id.indexOf('f_starfall') == 0).pop(); return m; };
  const good = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!C.open(x + a, y + b)) return false; return true; }, pc = {};
  const spot = (x0, y0) => { const k = x0 + ',' + y0; if (pc[k]) return pc[k]; for (let r = 0; r <= 16; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(x0 + a, y0 + b)) return pc[k] = {x:(x0 + a + .5)*TS, y:(y0 + b + .5)*TS, tx:x0 + a, ty:y0 + b}; } const s = C.snap(x0, y0); return pc[k] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS, tx:s.x, ty:s.y}; };
  const dir = () => { const m = M0(), d = Math.hypot(m.x, m.y) || 1; return [m.x/d, m.y/d]; };
  const base = () => { const m = M0(), u = dir(); return [Math.round(m.x + u[0]*16), Math.round(m.y + u[1]*16)]; };
  const sign = () => { const b = base(); return spot(b[0], b[1]); };
  const lair = () => { const b = base(), u = dir(); return spot(Math.round(b[0] + u[0]*(NS + 1)*GAP), Math.round(b[1] + u[1]*(NS + 1)*GAP)); };
  let ST = null;   // the eight stones: along the line from the signpost to the arena, each on firm ground you can WALK to from the signpost (flood fill, once)
  const stones = () => { if (ST) return ST; const a = sign(), u = dir(), GW = 170, H = 85, ox = Math.round(a.tx + u[0]*(NS + 1)*GAP/2) - H, oy = Math.round(a.ty + u[1]*(NS + 1)*GAP/2) - H, seen = new Uint8Array(GW*GW), sx = a.tx - ox, sy = a.ty - oy, q = [[sx, sy]]; seen[sy*GW + sx] = 1;
    for (let h = 0; h < q.length; h++) { const [x, y] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GW || seen[ny*GW + nx] || !C.open(nx + ox, ny + oy)) continue; seen[ny*GW + nx] = 1; q.push([nx, ny]); } }
    const firm = (x, y) => { for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const X = x + c, Y = y + b; if (X < 0 || Y < 0 || X >= GW || Y >= GW || !seen[Y*GW + X]) return false; } return true; };
    const L = []; for (let i = 0; i < NS; i++) { const w = [2, -2, 1, -2, 2, 0, -1, 1][i], gx = sx + u[0]*(i + 1)*GAP - u[1]*w, gy = sy + u[1]*(i + 1)*GAP + u[0]*w; let best = null, bd = 1e9;
      for (const [x, y] of q) { const d = Math.hypot(x - gx, y - gy); if (d < bd && firm(x, y) && Math.hypot(x - sx, y - sy) >= 5 && L.every(o => Math.hypot(o.tx - x - ox, o.ty - y - oy) >= 5)) { bd = d; best = [x, y]; } }
      const t = best || [Math.round(gx), Math.round(gy)]; L.push({x:(t[0] + ox + .5)*TS, y:(t[1] + oy + .5)*TS, tx:t[0] + ox, ty:t[1] + oy}); }
    return ST = L; };
  const nM = () => Object.keys(S.m).length, pages = k => Object.keys(S.pg).filter(i => S.pg[i] == k).length;
  const ringAt = (q, tx, ty) => Math.max(Math.abs(tx - q.tx), Math.abs(ty - q.ty)) == 2;
  let F2 = null;   // the second fight: {t (since the last redraw), r (inner edge of the erased band, in tiles), l (arena centre), st (was staggered)}
  const wedge = () => F2 && F2.ph == 5 && F2.w ? WSEQ[F2.w.i % 8] : -1, wGone = () => wedge() >= 0 && F2.w.t >= WWARN && F2.w.t < WWARN + WGONE, inW = (dx, dy, k) => { let a = Math.atan2(dy, dx); if (a < 0) a += TAU; return Math.floor(a/SEC) % 8 == k; };
  const erased = (tx, ty) => { if (S.s == 5 || (S.s >= 8 && S.rmOn)) { if (!F2 || F2.ph == 3) return false; const dx = tx - F2.l.tx, dy = ty - F2.l.ty, d = Math.hypot(dx, dy); if (d >= F2.r && d < F2.r + BAND) return true; return wGone() && d >= WIN && d < F2.r && inW(dx, dy, wedge()); } if (S.s != 2) return false; for (const i of RING) if (!S.m[i] && ringAt(stones()[i], tx, ty)) return true; return false; };
  const GOAL = ['Old Pip’s fire is crowded tonight. Go and see why', 'Find the last signpost, out past the Heart of the Fall in the Starfall Wastes', 'Walk out into the Blank: stand on all eight stones', 'THE UNDRAWN is waiting where the stones stop', 'The page is holding, and the paper is stirring. Step back into the pencilled circle when you are ready', 'THE UNDRAWN has opened its second page. Keep the ground under you', 'Both pages are folded. The end of the story is still being drawn: it arrives in a coming update'];
  let END = null; const goal = () => S.s >= 6 && END ? END.goal() : GOAL[S.s] || '';   /* from s 6 the endings module (snow-um-ending.js) takes over */
  const hud0 = () => ['Old Pip’s fire', 'Find the last signpost', 'THE WALK ' + nM() + '/8', 'THE UNDRAWN', 'Back into the circle', 'THE SECOND PAGE' + (F2 ? (F2.ph == 3 ? ' · sketch-form' : F2.ph == 5 ? ' · the map' : ' · ground ' + F2.r + '/' + R0) : ''), 'Both pages folded'][S.s] || '';
  const hud = () => S.s >= 6 && END ? END.hud() : hud0();
  const set = n => { S.s = n; api.save(); C.say('The Unmapped: ' + goal(), 3.6); };
  const s0 = () => scene([
    [...NAR, 'Camp Cocoa is full tonight. Somebody has carried the war table out of the castle and set it down by Old Pip’s fire, because Old Pip does not leave his fire and everybody knows it.', ''],
    [...BAU, 'Eight realms have sent reports, and they all say the same thing. The white does not start anywhere on our maps. It comes from past the Starfall Wastes, where the maps stop.', ''],
    [...QUILLA, 'The Guild has a word for that place. We write it small, in the corner: “unmapped”. Nobody ever went to look, because there was nothing there to look at.', ''],
    [...PIP, 'There is now. Something is standing in it.', ''],
    [...MAU, 'Then I shall stand in front of it! SHIELD BELLY! ...Straight after supper. A guard marches on his stomach, my lord.', ''],
    [...LOKI, 'I could simply magic the white into something el... is that a BALL? Who has a ball? Throw it. Throw it again.', ''],
    [...BAU, 'Loki will be helping from here.', ''],
    [...BAU, 'Mapmaker. Yours is the only pen that has drawn on that page and had the lines stay. I will not order you past the edge of my own maps. I am asking.', ''],
    [...PIP, 'Go to the last signpost, out past the Heart of the Fall. After it, walk on what you remember. That is all a map ever was.', '']], () => set(1), C.pipAt());
  const s1 = () => scene([
    [...NAR, 'The signpost has one board, and it points back the way you came. Somebody has painted on it: HERE THE MAP ENDS.', ''],
    [...NAR, 'Past it there is no snow, no sky and no ground. It is not dark. It is the colour of paper nobody has written on.', ''],
    [...NAR, 'Eight flat stones lead out across it. You know every one of them. You have stood on each of them before.', '']], () => { clue('mapend'); set(2); }, sign());
  const PG = {I:'a page of INK (your Quill outlines will last longer)', W:'a page of WARMTH (it will mend you when things turn)'};
  const take = i => { const m = MEM[i], first = (U.ch[m[0]] || m[1]) == m[1], k = first ? m[5] : m[6];
    scene([[...NAR, 'Stone ' + (i + 1) + ' is ' + m[2] + '. ' + (first ? m[3] : m[4]), ''], [...NAR, 'The stone gives it back to you as ' + PG[k] + '.', '']], () => { S.m[i] = 1; S.pg[i] = k; A.sfx && A.sfx('coin');
      if (nM() >= NS) { api.save(); scene([[...NAR, 'Eight stones, eight choices. You carry ' + pages('I') + ' of ink and ' + pages('W') + ' of warmth. Nobody chose them for you.', ''], [...NAR, 'Ahead, where the stones stop, the white stands up.', '']], () => set(3), stones()[NS - 1]); }
      else { api.save(); C.say('THE WALK: ' + nM() + ' / 8', 2.4); } }, stones()[i]); };
  // ---- the fight: THE UNDRAWN, phases 1 to 5 ----
  let F = {B:null, ph:0, kp:{}, t:0};
  const warm = () => Math.min(4, Math.ceil(pages('W')/2));
  const RM = () => S.s >= 8 && !!S.rmOn; let RT = 0;
  const tick = dt => { if (S.s != 3 && S.s != 5 && !RM()) return; const two = S.s == 5 || RM(), B = C.boss(); if (!B || B.k != (RM() ? 'um_undrawn3' : two ? 'um_undrawn2' : 'um_undrawn')) { if (F.B) F = {B:null, ph:0, kp:{}, t:0}; F2 = null; return; }
    if (RM()) RT += dt;
    if (two) { if (!F2) F2 = {t:0, r:R0, l:lair(), st:0, ph:0, w:null}; const stg = B.stunT > 0, redraw = (stg && !F2.st) || (B.ph | 0) != F.ph; F2.st = stg ? 1 : 0;
      const ph2 = B.ph | 0; if (ph2 != F2.ph) { F2.ph = ph2; F2.w = ph2 == 5 ? {i:0, t:0} : null; if (ph2 == 3) C.say('SKETCH-FORM: it has rubbed you out to pencil. The white cannot stop a sketch, and your Quill will not run dry', 5); if (ph2 == 4) C.say('You are coloured in again', 2.4); if (ph2 == 5) C.say('THE MAP: the floor is the eight realms now. Watch for the red one, and get off it', 5); }
      if (redraw) { if (F2.r < R0) { C.say('The ground is drawn back in!', 2.2); A.sfx && A.sfx('coin'); } F2.r = R0; F2.t = 0; if (F2.w && stg) { if (F2.w.t >= WWARN) C.say('Every realm is back on the map!', 2.2); F2.w.t = 0; } } else if (!stg && ph2 != 3 && ph2 != 5) F2.t += dt;
      if (F2.t >= (RM() ? 9 : SHRINK) && F2.r > RMIN) { F2.r--; F2.t = 0; A.sfx && A.sfx('bad'); C.say('The Undrawn rubs out another ring of ground', 2.2); }
      if (ph2 == 3) { F2.ink = (F2.ink || 0) + dt; if (F2.ink > .5) { F2.ink = 0; C.quill().addInk(999); } }
      if (F2.w && !stg) { const w0 = F2.w.t; F2.w.t += dt; if (w0 < WWARN && F2.w.t >= WWARN) { A.sfx && A.sfx('bad'); C.say('The Undrawn rubs out ' + REALMS[wedge()], 2.2); } if (F2.w.t >= WWARN + WGONE + WREST) { F2.w.i++; F2.w.t = 0; } }
      const dx = p.x - F2.l.x, dy = p.y - F2.l.y, d = Math.hypot(dx, dy) || 1, lim = (F2.r - .6)*TS; if (ph2 != 3 && d > lim && d < (F2.r + BAND + .5)*TS) { p.x = F2.l.x + dx/d*lim; p.y = F2.l.y + dy/d*lim; }
      if (wGone() && d >= (WIN - .3)*TS && d <= lim + 1 && inW(dx, dy, wedge())) { const k = wedge(); let a = Math.atan2(dy, dx); if (a < 0) a += TAU; const lo = k*SEC, na = (a - lo < SEC/2) ? lo - .09 : lo + SEC + .09, dd = Math.min(d, lim); p.x = F2.l.x + Math.cos(na)*dd; p.y = F2.l.y + Math.sin(na)*dd; } }   /* never left standing on rubbed-out ground */
    if (F.B !== B) F = {B, ph:0, kp:F.kp || {}, t:0};
    const ph = B.ph | 0; if (ph != F.ph) { const up = ph > F.ph && F.ph > 0; F.ph = ph; F.t = 0; if (up) { const h = warm(); if (h > 0 && p.hp > 0 && p.hp < p.max) { p.hp = Math.min(p.max, p.hp + h); C.say('Your pages of warmth mend ' + h + ' heart' + (h == 1 ? '' : 's'), 2.6); } } }
    F.t += dt; if (two) { if (ph >= 1 && ph <= 2 && F.t > 3 && !F.kp[ph] && U.relics && U.relics['a' + (1 + ph)] && !(B.stunT > 0)) { F.kp[ph] = 1; B.stunT = Math.max(B.stunT || 0, 2.5); A.sfx && A.sfx('coin'); C.say(KEEP2[ph] + ' holds it still. Now!', 2.6); } return; } const rk = 'a' + (3 + ph);   // the keepsake of act IV…VIII answers once, in phase 1…5, three seconds in
    if (ph >= 1 && ph <= 5 && F.t > 3 && !F.kp[ph] && U.relics && U.relics[rk] && !(B.stunT > 0)) { F.kp[ph] = 1; B.stunT = Math.max(B.stunT || 0, 2.5); A.sfx && A.sfx('coin'); C.say(KEEP[ph] + ' holds it still. Now!', 2.6); } };
  const bossEnd = () => scene([
    [...NAR, 'The Undrawn folds, the way a page folds. For a moment it is only a sheet of paper lying on nothing.', ''],
    [...NAR, 'Under your boots there is ground again: a rough circle of it, pencilled in, as far as your eight stones reach. It is holding.', ''],
    [...NAR, 'Then the paper stirs. It is not finished, and neither are you. But this much of the world is drawn, and it will still be here when you come back.', '']],
    () => { clue('undrawn'); C.give({frost:1500, xp:1500}); C.quill().addInk(999); S.cp = 1; S.s = 4; api.save(); C.stat('snowUnmapped', 10, 'max'); A.sfx && A.sfx('win'); C.say('CHECKPOINT: the first half of the Edge of the World is done and saved', 5); }, lair());
  const s4 = () => scene([
    [...NAR, 'You step back into the pencilled circle. The sheet of paper on the ground is not lying flat any more.', ''],
    [...NAR, 'It opens. It was folded in half the whole time. The second page is twice the size of the first, and scribbled over until it is nearly black.', ''],
    [...NAR, 'It does not reach for the Quill this time. It reaches for the ground you are standing on.', '']], () => { clue('second'); F = {B:null, ph:0, kp:{}, t:0}; F2 = null; set(5); }, lair());
  const bossEnd2 = () => scene([
    [...NAR, 'The second page folds along the same crease as the first. There is no third. You checked.', ''],
    [...NAR, 'The circle of ground does not shrink any more. Past its edge, very faintly, somebody is drawing the next ring for you: a small, careful line, and it shakes.', ''],
    [...NAR, 'You do not see who. You only see the line arrive.', '']],
    () => { C.give({frost:2000, xp:2000}); C.quill().addInk(999); S.cp = 2; S.s = 6; F2 = null; api.save(); C.stat('snowUnmapped', 11, 'max'); A.sfx && A.sfx('win'); C.say('CHECKPOINT: both pages of the Undrawn are folded and saved', 5); }, lair());
  const pip = () => { if (S.s == 0) { s0(); return true; } if (S.s >= 6 && END) return END.pip(); return false; };
  const things = L => { const s = S.s;
    if (s == 1) { const a = sign(); L.push({x:a.x, y:a.y, n:'❕ The last signpost', f:s1}); }
    if (s == 2) for (let i = 0; i < NS; i++) { if (S.m[i]) continue; const a = stones()[i]; L.push({x:a.x, y:a.y, n:'Stand on stone ' + (i + 1), f:() => take(i)}); }
    if (s == 4) { const a = lair(); L.push({x:a.x, y:a.y, n:'❕ Step into the circle', f:s4}); } if (s >= 6 && END) END.things(L); };
  const target = () => { const s = S.s, T = a => ({x:a.x, y:a.y, n:'📜'}); if (RM()) return T(lair()); if (s >= 6 && END) return END.target(); if (s == 0) return T(C.pipAt()); if (s == 1) return T(sign()); if (s == 2) { for (let i = 0; i < NS; i++) if (!S.m[i]) return T(stones()[i]); } if (s == 3 || s == 4 || s == 5) return T(lair()); return null; };
  const paper = (g, x, y, r, a) => { const gr = g.createRadialGradient(x, y, r*.25, x, y, r); gr.addColorStop(0, 'rgba(251,247,236,' + a + ')'); gr.addColorStop(1, 'rgba(251,247,236,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const drawWorld = (g, t) => { const s = S.s; if (s < 1) return; const a = sign();
    if (s >= 2) { const P = stones(), l = lair();   // the Blank: the further out, the less of the world there is
      for (let i = 0; i < NS; i++) { const q = P[i]; if (C.onScreen(q.x, q.y, 9*TS) && !(s >= 4)) paper(g, q.x, q.y, (5 + i*.5)*TS, S.m[i] ? .35 : .5 + i*.05); }
      if (s < 4 && C.onScreen(l.x, l.y, 12*TS)) paper(g, l.x, l.y, 9*TS, s == 3 ? .5 : .9);
      if (s >= 4 && s != 5 && !RM() && C.onScreen(l.x, l.y, 9*TS)) { g.strokeStyle = 'rgba(58,42,26,.55)'; g.lineWidth = 2; g.setLineDash([10, 7]); g.beginPath(); g.arc(l.x, l.y, 5.5*TS, 0, TAU); g.stroke(); g.setLineDash([]); }
      for (let i = 0; i < NS; i++) { const q = P[i]; if (!C.onScreen(q.x, q.y, 4*TS)) continue;
        if (s == 2 && RING.includes(i) && !S.m[i]) { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) == 2) { g.fillStyle = '#fbf7ec'; g.fillRect((q.tx + dx)*TS - .5, (q.ty + dy)*TS - .5, TS + 1, TS + 1); if (window.Arcade.snowUmArt) window.Arcade.snowUmArt.blank(g, t, q.tx + dx, q.ty + dy, TS, (ax, ay) => Math.max(Math.abs(ax - q.tx), Math.abs(ay - q.ty)) == 2); } g.strokeStyle = 'rgba(58,42,26,' + (.4 + .2*Math.sin(t*5)) + ')'; g.lineWidth = 1.5; g.setLineDash([7, 5, 2, 5]); g.strokeRect((q.tx - 2)*TS, (q.ty - 2)*TS, 5*TS, 5*TS); g.setLineDash([]); }
        g.save(); g.translate(q.x, q.y); STONE(g, !!S.m[i], t, i); g.restore();
        if (i && S.m[i] && S.m[i - 1]) { const o = P[i - 1]; g.strokeStyle = 'rgba(58,42,26,.4)'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); } } }
    const s5 = s == 5 || RM();
    if (s5 && F2 && F2.ph == 5) { const l = F2.l, RR = (F2.r - .1)*TS, k = wedge(); g.fillStyle = 'rgba(233,223,200,.5)'; g.beginPath(); g.arc(l.x, l.y, RR, 0, TAU); g.fill(); g.strokeStyle = 'rgba(58,42,26,.45)'; g.lineWidth = 1.5; g.setLineDash([6, 6]);
      for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(l.x + Math.cos(i*SEC)*WIN*TS, l.y + Math.sin(i*SEC)*WIN*TS); g.lineTo(l.x + Math.cos(i*SEC)*RR, l.y + Math.sin(i*SEC)*RR); g.stroke(); } g.beginPath(); g.arc(l.x, l.y, WIN*TS, 0, TAU); g.stroke(); g.setLineDash([]);
      if (wGone()) for (let dy = -F2.r; dy <= F2.r; dy++) for (let dx = -F2.r; dx <= F2.r; dx++) { const d = Math.hypot(dx, dy); if (d >= WIN && d < F2.r && inW(dx, dy, k)) { g.fillStyle = '#fbf7ec'; g.fillRect((l.tx + dx)*TS - .5, (l.ty + dy)*TS - .5, TS + 1, TS + 1); } }
      g.font = '800 12px ' + (A.font || 'sans-serif'); g.textAlign = 'center'; for (let i = 0; i < 8; i++) { const a = (i + .5)*SEC, x = l.x + Math.cos(a)*6.2*TS, y = l.y + Math.sin(a)*6.2*TS; g.fillStyle = i == k && wGone() ? 'rgba(58,42,26,.25)' : 'rgba(58,42,26,.75)'; g.fillText(REALMS[i], x, y); } g.textAlign = 'left';
      if (k >= 0 && F2.w.t < WWARN) { g.fillStyle = 'rgba(255,69,57,' + (.14 + .1*Math.sin(t*10)) + ')'; g.strokeStyle = 'rgba(255,69,57,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(l.x, l.y, RR, k*SEC, (k + 1)*SEC); g.arc(l.x, l.y, WIN*TS, (k + 1)*SEC, k*SEC, true); g.closePath(); g.fill(); g.stroke(); } }   /* THE MAP: the realm in red goes next */
    if (s5 && F2 && F2.ph == 3) { const l = F2.l; g.fillStyle = 'rgba(233,223,200,.38)'; g.beginPath(); g.arc(l.x, l.y, (R0 + BAND)*TS, 0, TAU); g.fill(); g.strokeStyle = 'rgba(58,42,26,.16)'; g.lineWidth = 1; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(l.x + i*42 - 300, l.y - 560); g.lineTo(l.x + i*42 + 300, l.y + 560); g.stroke(); }
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.lineDashOffset = -t*10; g.beginPath(); g.ellipse(p.x, p.y - 14, 20, 28, 0, 0, TAU); g.stroke(); g.setLineDash([]); }   /* SKETCH-FORM: the page shows through, and you are an outline */
    if (s5 && F2 && F2.ph != 3) { const l = F2.l, R = F2.r + BAND; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = Math.hypot(dx, dy); if (d >= F2.r && d < R) { g.fillStyle = '#fbf7ec'; g.fillRect((l.tx + dx)*TS - .5, (l.ty + dy)*TS - .5, TS + 1, TS + 1); if (window.Arcade.snowUmArt && C.onScreen((l.tx + dx + .5)*TS, (l.ty + dy + .5)*TS, TS)) window.Arcade.snowUmArt.blank(g, t, l.tx + dx, l.ty + dy, TS, (ax, ay) => { const e = Math.hypot(ax - l.tx, ay - l.ty); return e >= F2.r && e < R; }); } }
      g.strokeStyle = 'rgba(58,42,26,.5)'; g.lineWidth = 2; g.setLineDash([9, 6]); g.beginPath(); g.arc(l.x, l.y, (F2.r - .1)*TS, 0, TAU); g.stroke();
      if (F2.ph != 5 && F2.r > RMIN && F2.t > SHRINK - WARN) { g.strokeStyle = 'rgba(255,69,57,' + (.45 + .35*Math.sin(t*10)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(l.x, l.y, (F2.r - 1.1)*TS, 0, TAU); g.stroke(); } g.setLineDash([]); }   /* the red dashed ring: this much goes next */
    if (C.onScreen(a.x, a.y, 120)) { g.save(); g.translate(a.x, a.y - 4); SIGN(g); g.restore(); } };
  try { if (A.snowUmEnding) END = A.snowUmEnding({api, S, lair, pages, set}); } catch (e) { console.error('[finale] endings', e); }
  const rmEnd = () => { const sec = Math.max(1, Math.round(RT)), r = S.rm || {n:0, best:0}, first = !r.n; S.rm = {n:(r.n | 0) + 1, best:r.best ? Math.min(r.best, sec) : sec}; S.rmOn = 0; F2 = null; F = {B:null, ph:0, kp:{}, t:0}; C.give({frost:first ? 1000 : 300, xp:first ? 1000 : 300}); C.quill().addInk(999); api.save(); A.sfx && A.sfx('win'); C.say('THE LAST DRAFT is folded in ' + Math.floor(sec/60) + ':' + String(sec % 60).padStart(2, '0') + (S.rm.best == sec ? ' · your best time' : ' · best ' + Math.floor(S.rm.best/60) + ':' + String(S.rm.best % 60).padStart(2, '0')), 6); };
  const B3 = {k:'um_undrawn3', quillPhase:2, at:() => lair(), draw:(g, B, t) => UNDRAWN2(g, B, t, 3), quillBonus:() => pages('I'), def:{n:'THE UNDRAWN · LAST DRAFT', hp:2000, r:48, phases:5, intro:'The paper at the edge of the circle has been practising. This draft is the best one it has: every line is where it meant to put it.', ai:{walk:84, ring:6, spread:5, dash:2, summon:'wisp', summonT:6}}};
  try { if (C.addBoss) C.addBoss(B3.k, B3.def, B3.at()); } catch (e) { console.error('[finale] last draft', e); }
  if (A.snowUmRestore) A.snowUmRestore.rematch = {on:() => RM(), start:() => { S.rmOn = 1; RT = 0; F2 = null; F = {B:null, ph:0, kp:{}, t:0}; api.save(); C.say('The paper is stirring again. Go to the pencilled circle, out past the eight stones in the Starfall Wastes', 6); }, stop:() => { S.rmOn = 0; F2 = null; api.save(); C.say('The rematch is called off', 2.6); }, time:() => RT};
  const guestOn = () => !!(A.snowUmGuest && S.s >= 8 && !RM() && A.snowUmGuest.on());
  const B2 = {k:'um_undrawn2', quillPhase:4, at:() => lair(), draw:UNDRAWN2, quillBonus:() => pages('I'), def:{n:'THE UNDRAWN · SECOND PAGE', hp:1400, r:48, phases:5, intro:'The paper opens along its fold. It was only ever half of it. The second page is scribbled nearly black, and where its hands touch the ground, the ground is not there any more.', ai:{walk:74, ring:5, spread:4, dash:1.6, summon:'wisp', summonT:7}}};
  try { if (C.addBoss) C.addBoss(B2.k, B2.def, B2.at()); } catch (e) { console.error('[finale] second page', e); }
  const B1 = {k:'um_undrawn', quillPhase:3, at:() => lair(), draw:UNDRAWN, quillBonus:() => pages('I'),
      def:{n:'THE UNDRAWN', hp:1150, r:42, phases:5, intro:'Where the stones stop, the white stands up. It is as tall as a watchtower and it has no face, only an outline, like something cut out of the page and not coloured in yet. It holds out both hands for the Quill.', ai:{walk:66, ring:4, spread:3, dash:1.2, summon:'wisp', summonT:8}}};
  return {id:'fin', n:'Finale', get boss() { const GU = A.snowUmGuest; if (GU && S.s >= 8 && !RM() && GU.on()) return GU.boss(); return RM() ? B3 : S.s >= 4 ? B2 : B1; }, rematch:() => RM() || guestOn(),   /* snowUmGuest: another story (Act X) may lend this act a boss after the ending */   /* one act, two boss forms: snow-unmapped.js asks for .boss each time */
    bossReady:() => S.s == 3 || S.s == 5 || RM() || guestOn(), bossDown:() => guestOn() ? A.snowUmGuest.down() : RM() ? rmEnd() : S.s == 5 ? bossEnd2() : bossEnd(), done:() => !!(END && END.done()), after:{mood:() => (END && END.mood ? END.mood() : null), goal:() => RM() ? 'THE REMATCH: the Last Draft is waiting in the pencilled circle, past the eight stones' : goal(), things:L => things(L), target:() => target(), rows:() => END && END.rows ? END.rows() : [], tick:dt => { tick(dt); if (END && END.tick) END.tick(dt); }, erased:(x, y) => erased(x, y) || !!(END && END.erased && END.erased(x, y)), drawWorld:(g, t) => { if (RM()) drawWorld(g, t); if (END && END.drawWorld) END.drawWorld(g, t); }}, busy:() => false, goal, hud, target, things, tick, drawWorld, erased, pip, wantsPip:() => S.s == 0 || !!(S.s >= 6 && END && END.wantsPip()), mood:() => (S.s == 2 || S.s == 3 || S.s == 5) ? 'um_fin' : null,
    progress:() => S.s >= 6 && END ? END.progress() : S.s >= 6 ? 'Both pages folded (saved) · the ending is still being drawn' : S.s >= 4 ? 'Part 1 done (saved) · part 2: ' + (S.s == 5 ? 'the second page' : 'step into the circle') : S.s >= 1 ? 'In progress · part 1 of 2 · ' + ['', 'the signpost', 'the walk ' + nM() + '/8', 'the Undrawn'][S.s] : 'Not started',
    recap:() => S.s >= 7 && END ? END.recap() : S.s >= 6 ? 'FINALE: you walked out on eight stones, folded the Undrawn, and folded it again when it opened its second page and tried to rub the ground out from under you. A small, careful line is drawing the next ring. It shakes.' : S.s >= 4 ? 'FINALE: you walked out past the last signpost on eight stones, one for every choice you made, and folded the Undrawn the first time. A circle of the world is holding. It is not over.' : S.s >= 1 ? 'FINALE: the war council met at Old Pip’s fire. The white comes from past where the maps stop, and something is standing in it.' : '',
    adm:{rm:() => ({on:RM(), t:RT, rm:S.rm || null}), rmT:n => { RT = n; return RT; }, end:(k, a, c) => END ? END.adm[k](a, c) : null, state:() => ({...S, ink:pages('I'), warm:pages('W'), heal:warm(), kp:{...F.kp}, goal:goal(), hud:hud()}), step:n => { S.s = n | 0; return S.s; }, lair:() => lair(), pts:() => ({sign:sign(), stones:stones().slice(), lair:lair()}), erased:(x, y) => erased(x, y), mem:() => { for (let i = 0; i < NS; i++) if (!S.m[i]) { const m = MEM[i]; S.m[i] = 1; S.pg[i] = (U.ch[m[0]] || m[1]) == m[1] ? m[5] : m[6]; } return nM(); }, fight:() => ({ph:F.ph, t:F.t, kp:{...F.kp}, two:F2 && {t:F2.t, r:F2.r, ph:F2.ph, w:F2.w && {...F2.w, k:wedge(), gone:wGone()}}}), wedge:(i, t) => { if (F2 && F2.w) { if (i != null) F2.w.i = i; if (t != null) F2.w.t = t; } return F2 && F2.w && {...F2.w, k:wedge(), gone:wGone()}; }, ring:(t, r) => { if (F2) { if (t != null) F2.t = t; if (r != null) F2.r = r; } return F2 && {t:F2.t, r:F2.r}; }}}; });
})();
