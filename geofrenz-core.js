// GeoFrenz, part 1: the rules of the game (movement, hits, portals) and the format of a level. No drawing here, so tests can run it in Node.
// Jonah, Dec 28: "design a space waves game? or rather geometry dash": cube, ship, wave, ball and gravity flips, levels in step with the arcade song. Original names, looks and levels.
(function(){
'use strict';
const W = typeof window == 'undefined' ? globalThis : window;
const BPM = 95, BEAT = 60/BPM, DT = 1/240, TOP = 10;
// The song decides how fast you go: always a whole number of blocks in one beat, so a level drawn on the grid is in step with the song at every speed.
const SPEED = [0, 5, 6, 8, 10], G = 97, JV = 20.4, VMAX = 27;
const HALF = {cube:.45, ship:.42, wave:.16, ball:.45}, MODES = ['cube', 'ship', 'wave', 'ball'];
const PORTALS = ['cube', 'ship', 'wave', 'ball', 'down', 'up', 'mini', 'big', 's1', 's2', 's3', 's4'];
/* A level: {n:name, m:start form, s:start speed 1-4, h:hue, len:blocks, o:[objects]}. An object is a small list:
   ['b',x,y,w,h] block   ['l',x,y,w] thin ledge (half a block, its top at y+.5... stands like a block)   ['s',x,y,dir] spike (dir 0 up, 1 down)   ['k',x,y,dir] small spike
   ['w',x,y,r] saw (its middle)   ['p',x,y,kind,dir] pad: 1 jump, 2 high, 3 flip   ['o',x,y,kind] ring: 1 jump, 2 high, 3 flip   ['P',x,y,kind] portal (works at every height)
   ['q',x,w,ya,yb,side] slope that hurts: everything under (side 0) or over (side 1) the line from (x,ya) to (x+w,yb)   ['z',x,y,r] one slope tile   ['c',x,y] crystal   ['t',x,y,text] hint */
const right = o => o[0] == 'b' ? o[1] + o[3] : o[0] == 'l' ? o[1] + o[3] : o[0] == 'q' ? o[1] + o[2] : o[0] == 'w' ? o[1] + o[3] : o[1] + 1;
const left = o => o[0] == 'w' ? o[1] - o[3] : o[1];
const CELL = 4;
class Level {
  constructor(d){ this.n = d.n || ''; this.m = d.m || 'cube'; this.s = d.s || 2; this.h = d.h == null ? 265 : d.h; this.len = d.len || 60; this.o = []; this.cells = new Map(); this.P = []; this.nc = 0; this.add(d.o || []); }
  add(list){ for (const a of list) { const o = {a, t:a[0], i:this.o.length, x0:left(a), x1:right(a)}; if (o.t == 'c') o.c = this.nc++; this.o.push(o); if (o.t == 'P') { this.P.push(o); this.P.sort((p, q) => p.a[1] - q.a[1]); } for (let k = Math.floor((o.x0 - 1)/CELL); k <= Math.floor((o.x1 + 1)/CELL); k++) { if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(o); } } }
  drop(x){ const k0 = Math.floor(x/CELL); for (const k of this.cells.keys()) if (k < k0) this.cells.delete(k); }
  near(x){ return this.cells.get(Math.floor(x/CELL)) || NONE; }
}
const NONE = [];
const start = L => ({x:0, y:L.m == 'cube' || L.m == 'ball' ? .45 : 5, vy:0, g:1, m:L.m, mini:0, sp:L.s, on:1, held:0, buf:0, t:0, pi:0, used:{}, cr:0, dead:0, win:0, jumps:0, ev:0});
const copy = s => ({...s, used:{...s.used}});
const half = s => HALF[s.m]*(s.mini ? .58 : 1);
// events for sound and sparks (bit mask, the picture side reads and clears it): 1 jump, 2 land, 4 ring, 8 pad, 16 flip, 32 portal, 64 crystal
const slopeHit = (a, x, y, r) => { if (x < a[1] - r*.4 || x > a[1] + a[2] + r*.4) return false; const f = Math.max(0, Math.min(1, (x - a[1])/a[2])), Y = a[3] + (a[4] - a[3])*f; return a[5] ? y + r > Y : y - r < Y; };
const tileHit = (a, x, y, r) => { const u = x - a[1], v = y - a[2]; if (u < -r*.5 || u > 1 + r*.5 || v < -r || v > 1 + r) return false; const U = Math.max(0, Math.min(1, u)); switch (a[3] | 0) { case 0: return v - r < U && v + r > 0; case 1: return v - r < 1 - U && v + r > 0; case 2: return v + r > U && v - r < 1; default: return v + r > 1 - U && v - r < 1; } };
const launch = (s, k) => { const f = s.mini ? .78 : 1; if (k == 3) { s.g = -s.g; s.vy = -s.g*8; s.on = 0; s.ev |= 16; return; } s.vy = s.g*JV*f*(k == 2 ? 1.42 : 1.02)*(s.m == 'ball' ? .82 : 1); s.on = 0; };
const portal = (s, k) => { s.ev |= 32; if (MODES.includes(k)) { if (s.m != k) { s.m = k; s.on = 0; if (k == 'ship') s.vy *= .4; s.buf = 0; } if (k != 'cube') s.y = Math.max(.5, Math.min(TOP - .5, s.y)); } else if (k == 'down') { if (s.g > 0) { s.g = -1; s.vy *= .5; s.on = 0; } s.y = Math.min(TOP - .5, s.y); } else if (k == 'up') { if (s.g < 0) { s.g = 1; s.vy *= .5; s.on = 0; } } else if (k == 'mini') s.mini = 1; else if (k == 'big') s.mini = 0; else s.sp = +k[1]; };
// one step of 1/240 second. down = the button is held.
const step = (L, s, down) => {
  if (s.dead || s.win) return s;
  if (down && !s.held) s.buf = 1; else if (!down) s.buf = 0; s.held = down ? 1 : 0;
  const v = SPEED[s.sp]/BEAT; s.x += v*DT; s.t += DT;
  while (s.pi < L.P.length && L.P[s.pi].a[1] + .5 <= s.x) portal(s, L.P[s.pi++].a[3]);
  const h = half(s), was = s.on;
  if (s.m == 'cube') { if (s.on && s.held) { s.vy = s.g*JV*(s.mini ? .78 : 1); s.on = 0; s.buf = 0; s.jumps++; s.ev |= 1; } s.vy -= s.g*G*DT; }
  else if (s.m == 'ball') { if (s.on && s.buf) { s.g = -s.g; s.vy = -s.g*7; s.on = 0; s.buf = 0; s.jumps++; s.ev |= 1; } s.vy -= s.g*G*.62*DT; }
  else if (s.m == 'ship') { s.vy += (s.held ? 1 : -1)*s.g*(s.mini ? 52 : 36)*DT; s.vy = Math.max(-9.6, Math.min(9.6, s.vy)); }
  else s.vy = (s.held ? 1 : -1)*s.g*v*(s.mini ? 2 : 1);
  if (s.m != 'wave') s.vy = Math.max(-VMAX, Math.min(VMAX, s.vy));
  s.y += s.vy*DT; s.on = 0;
  const floats = s.m == 'ship' || s.m == 'wave';
  if (s.y - h <= 0) { s.y = h; if (s.g > 0 || floats) { if (!floats || s.vy < 0) s.vy = 0; s.on = 1; } else { s.dead = 1; return s; } }
  if (s.y + h >= TOP && (s.m != 'cube' || s.g < 0)) { s.y = TOP - h; if (s.vy > 0) s.vy = 0; if (s.g < 0) s.on = 1; }
  for (const o of L.near(s.x)) { const a = o.a, t = o.t; if (s.x + h < o.x0 || s.x - h > o.x1) continue;
    if (t == 'b' || t == 'l') { const x0 = a[1], x1 = x0 + a[3], y0 = t == 'l' ? a[2] + .5 : a[2], y1 = t == 'l' ? a[2] + 1 : a[2] + a[4]; if (s.y + h <= y0 || s.y - h >= y1 || s.x + h <= x0 || s.x - h >= x1) continue;
      if (s.m == 'wave') { s.dead = 1; return s; }
      const under = s.y - h >= y1 - .42 && s.vy <= .01, over = s.y + h <= y0 + .42 && s.vy >= -.01;
      if (under && (s.g > 0 || s.m == 'ship')) { s.y = y1 + h; s.vy = 0; if (s.g > 0) s.on = 1; continue; } if (over && (s.g < 0 || s.m == 'ship')) { s.y = y0 - h; s.vy = 0; if (s.g < 0) s.on = 1; continue; }
      const r = h*.42; if (s.y + r > y0 && s.y - r < y1 && s.x + r > x0 && s.x - r < x1) { s.dead = 1; return s; } }
    else if (t == 's' || t == 'k') { const hh = t == 's' ? .62 : .3, y0 = a[3] ? a[2] + 1 - hh : a[2], cx = a[1] + .5; if (Math.abs(s.x - cx) < h*.72 + .03 && s.y + h*.9 > y0 && s.y - h*.9 < y0 + hh) { s.dead = 1; return s; } }
    else if (t == 'w') { const dx = s.x - a[1], dy = s.y - a[2], r = a[3]*.84 + h*.72; if (dx*dx + dy*dy < r*r) { s.dead = 1; return s; } }
    else if (t == 'q') { if (slopeHit(a, s.x, s.y, h*.8)) { s.dead = 1; return s; } }
    else if (t == 'z') { if (tileHit(a, s.x, s.y, h*.8)) { s.dead = 1; return s; } }
    else if (t == 'p') { if (!s.used[o.i] && Math.abs(s.x - a[1] - .5) < .55 && Math.abs(s.y - (a[4] ? a[2] + 1 : a[2])) < h + .32) { s.used[o.i] = 1; launch(s, a[3]); s.ev |= 8; } }
    else if (t == 'o') { if (s.buf && !s.used[o.i] && Math.abs(s.x - a[1] - .5) < h + .62 && Math.abs(s.y - a[2] - .5) < h + .62) { s.used[o.i] = 1; s.buf = 0; launch(s, a[3]); s.ev |= 4; } }
    else if (t == 'c') { if (!s.used[o.i] && Math.abs(s.x - a[1] - .5) < h + .5 && Math.abs(s.y - a[2] - .5) < h + .5) { s.used[o.i] = 1; s.cr |= 1 << o.c; s.ev |= 64; } }
  }
  if (s.on && !was && s.vy == 0) s.ev |= 2;
  if (s.x >= L.len) s.win = 1;
  return s; };
// How long the level takes, and where you are at a given second (the song and the practice mode need it).
const timeAt = (L, X) => { let t = 0, x = 0, sp = L.s; for (const p of L.P) { const px = p.a[1] + .5; if (px >= X) break; if (/^s\d/.test(p.a[3])) { t += (px - x)/SPEED[sp]*BEAT; x = px; sp = +p.a[3][1]; } } return t + (X - x)/SPEED[sp]*BEAT; };
// ---------- a level that somebody else sent: keep only what the game knows ----------
const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v*4)/4)) : d; };
const MAXO = 2500, MAXL = 1600;
const clean = d => { if (!d || typeof d != 'object' || !Array.isArray(d.o)) return null; const out = []; for (const a of d.o.slice(0, MAXO)) { if (!Array.isArray(a)) continue; const x = num(a[1], 0, MAXL, null), y = num(a[2], 0, 40, null); if (x == null || y == null) continue; const t = a[0];
    if (t == 'b') out.push(['b', x, y, num(a[3], .25, 200, 1), num(a[4], .25, 40, 1)]); else if (t == 'l') out.push(['l', x, y, num(a[3], .5, 200, 1)]); else if (t == 's' || t == 'k') out.push([t, x, y, a[3] ? 1 : 0]); else if (t == 'w') out.push(['w', x, y, num(a[3], .5, 3, 1)]);
    else if (t == 'p') out.push(['p', x, y, num(a[3], 1, 3, 1) | 0, a[4] ? 1 : 0]); else if (t == 'o') out.push(['o', x, y, num(a[3], 1, 3, 1) | 0]); else if (t == 'P' && PORTALS.includes(a[3])) out.push(['P', x, y, a[3]]); else if (t == 'z') out.push(['z', x, y, num(a[3], 0, 3, 0) | 0]); else if (t == 'c' && out.filter(q => q[0] == 'c').length < 3) out.push(['c', x, y]); }
  return {n:String(d.n || 'Level').replace(/[<>&"]/g, '').slice(0, 24), m:MODES.includes(d.m) ? d.m : 'cube', s:num(d.s, 1, 4, 2) | 0, h:num(d.h, 0, 359, 265) | 0, len:num(d.len, 20, MAXL, 60) | 0, o:out}; };
// ---------- the robot: can this level be beaten at all? every = steps between two decisions (more = needs less precise fingers) ----------
const solve = (d, every = 8, beam = 260, need = -1) => { const L = d instanceof Level ? d : new Level(d); let S = [start(L)], far = 0; const gem = need < 0 ? null : L.o.find(o => o.c === need); const maxT = timeAt(L, L.len) + 5;
  for (let n = 0; n < maxT/DT/every; n++) { const seen = new Map(); for (const s of S) for (const down of [0, 1]) { const q = copy(s); q.h = {p:s.h, d:down}; for (let i = 0; i < every && !q.dead && !q.win; i++) step(L, q, down); if (gem && q.x > gem.x1 + 1.5 && !(q.cr >> need & 1)) q.dead = 1; if (gem && q.cr >> need & 1) return {ok:true, x:q.x}; if (q.win) { const keys = []; for (let h = q.h; h; h = h.p) keys.unshift(h.d); return {ok:true, x:q.x, t:q.t, s:q, keys, every}; } if (q.dead) { if (q.x > far) far = q.x; continue; }
      const k = Math.round(q.y*6) + '|' + Math.round(q.vy*.8) + '|' + q.g + q.on + q.buf + (q.m == 'ball' || q.buf ? q.held : ''); if (!seen.has(k)) seen.set(k, q); }
    S = [...seen.values()]; if (!S.length) return {ok:false, x:far}; if (S.length > beam) { for (let i = S.length - 1; i > 0; i--) { const j = (i*7919 + n) % (i + 1); [S[i], S[j]] = [S[j], S[i]]; } S.length = beam; } }
  return {ok:false, x:far, slow:1}; };
W.WLGeoCore = {BPM, BEAT, DT, TOP, SPEED, G, JV, HALF, MODES, PORTALS, Level, start, copy, half, step, timeAt, clean, solve, MAXO, MAXL};
if (typeof module != 'undefined') module.exports = W.WLGeoCore;
})();
