// GeoFrenz, part 1: the rules of the game (movement, hits, portals) and the format of a level. No drawing here, so tests can run it in Node.
// Jonah, Dec 28: "design a space waves game? or rather geometry dash": cube, ship, wave, ball and gravity flips, levels in step with the arcade song. Original names, looks and levels.
(function(){
'use strict';
const W = typeof window == 'undefined' ? globalThis : window;
const BPM = 95, BEAT = 60/BPM, DT = 1/240, TOP = 10;
// The song decides how fast you go: always a whole number of blocks in one beat, so a level drawn on the grid is in step with the song at every speed.
const SPEED = [0, 5, 6, 8, 10], G = 97, JV = 20.4, VMAX = 27;
const HALF = {cube:.45, ship:.42, wave:.16, ball:.45, robot:.45, ufo:.42}, MODES = ['cube', 'ship', 'wave', 'ball', 'robot', 'ufo'];
const walks = m => m == 'cube' || m == 'robot', flies = m => m == 'ship' || m == 'ufo';
const PORTALS = ['cube', 'ship', 'wave', 'ball', 'down', 'up', 'mini', 'big', 's1', 's2', 's3', 's4', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9'];   // c0-c9: the colour of the world
/* A level: {n:name, m:start form, s:start speed 1-4, h:hue, len:blocks, o:[objects]}. An object is a small list:
   ['b',x,y,w,h] block   ['l',x,y,w] thin ledge (half a block, its top at y+.5... stands like a block)   ['s',x,y,dir] spike (dir 0 up, 1 down)   ['k',x,y,dir] small spike
   ['w',x,y,r] saw (its middle)   ['p',x,y,kind,dir] pad: 1 jump, 2 high, 3 flip   ['o',x,y,kind] ring: 1 jump, 2 high, 3 flip   ['P',x,y,kind] portal (works at every height)
   ['q',x,w,ya,yb,side] slope that hurts: everything under (side 0) or over (side 1) the line from (x,ya) to (x+w,yb)   ['z',x,y,r] one slope tile   ['c',x,y] crystal   ['t',x,y,text] hint
   48f: ['o',..,4] dash ring (hold: straight ahead, or along its angle)  ['o',..,5] drop ring   ['H',x,y] heart (one more life)   ['K',x,y,g] key and ['X',x,y,g] switch for group g   ['T',x,y,ty] teleport to height ty (same place in the song)
   ['d',x,y,kind] decoration 0-7   ['B',x,y,beats,kind] a boss that shoots on the beat: 1 floor shots, 2 floor and head shots, 3 walls with a hole, 4 beams
   Every piece may carry extras as its last item, an object: r angle (degrees, clockwise), z size, mx my mb mp slides that far and back in mb beats (mp = where it starts, 0-1), sp beats for one full turn (minus = the other way),
   gr group (1-9): a key or switch takes the piece away, or with hd:1 makes it appear; co colour 1-10; no:1 cannot be touched. A level may have lv: lives (2-9, 99 = never start over). */
const extra = a => { const e = a[a.length - 1]; return e && typeof e == 'object' ? e : null; };
const home = a => a[0] == 'w' ? [a[1], a[2]] : a[0] == 'b' ? [a[1] + a[3]/2, a[2] + a[4]/2] : a[0] == 'l' ? [a[1] + a[3]/2, a[2] + .5] : [a[1] + .5, a[2] + .5];
// where a piece is at second t: its middle, its angle (degrees, clockwise) and its size
const pose = (o, t) => { const p = o.p || {}, [x, y] = home(o.a), b = t/BEAT, f = p.mb ? (1 - Math.cos((b/p.mb + (p.mp || 0))*Math.PI*2))/2 : 0; return {x:x + (p.mx || 0)*f, y:y + (p.my || 0)*f, r:(p.r || 0) + (p.sp ? b/p.sp*360 : 0), z:p.z || 1}; };
const there = (o, sw) => { const p = o.p; return !p || !p.gr || !!(sw >> p.gr & 1) == !!p.hd; };
const right = o => o[0] == 'b' ? o[1] + o[3] : o[0] == 'l' ? o[1] + o[3] : o[0] == 'q' ? o[1] + o[2] : o[0] == 'w' ? o[1] + o[3] : o[1] + 1;
const left = o => o[0] == 'w' ? o[1] - o[3] : o[1];
const CELL = 4;
class Level {
  constructor(d){ this.n = d.n || ''; this.m = d.m || 'cube'; this.s = d.s || 2; this.h = d.h == null ? 265 : d.h; this.len = d.len || 60; this.o = []; this.cells = new Map(); this.P = []; this.B = []; this._b = null; this.ni = 0; this.nc = 0; this.lv = d.lv || 0; this.add(d.o || []); }
  add(list){ for (const a of list) { const o = {a, t:a[0], i:this.ni++, x0:left(a), x1:right(a)}, p = extra(a); if (p) { o.p = p; o.tf = !!(p.r || (p.z && p.z != 1) || p.mb || p.sp); if (o.tf) { const [cx] = home(a), w = a[0] == 'b' ? Math.hypot(a[3], a[4])/2 : a[0] == 'l' ? a[3]/2 + .5 : a[0] == 'w' ? a[3] : .75, R = w*(p.z || 1), m = p.mb ? p.mx || 0 : 0; o.x0 = cx - R + Math.min(0, m); o.x1 = cx + R + Math.max(0, m); } }
      if (o.t == 'B') { this.B.push(o); this._b = null; } if (o.t == 'c') o.c = this.nc++; this.o.push(o); if (o.t == 'P') { this.P.push(o); this.P.sort((p, q) => p.a[1] - q.a[1]); } for (let k = Math.floor((o.x0 - 1)/CELL); k <= Math.floor((o.x1 + 1)/CELL); k++) { if (!this.cells.has(k)) this.cells.set(k, []); this.cells.get(k).push(o); } } }
  drop(x){ const k0 = Math.floor(x/CELL); for (const k of this.cells.keys()) if (k < k0) this.cells.delete(k); }
  // the shots of every boss: when and where they reach you. Bullets fly towards you; in floor patterns you jump exactly on the beat.
  bosses(){ if (this._b) return this._b; return this._b = this.B.slice().sort((p, q) => p.a[1] - q.a[1]).map(o => { const [, x, y, n, kind] = o.a, up = y >= 5, t0 = timeAt(this, x), t1 = t0 + n*BEAT, k0 = Math.ceil(t0/BEAT - .02) + 2, sh = [];
      for (let k = k0; k*BEAT < t1 - BEAT*.9; k++) { const q = (k - k0) % 8, T = k*BEAT; if (kind == 3) { if (q % 2) continue; const gap = [4, 7, 3, 6][q/2]; for (const Y of [.8, 2.2, 3.6, 5, 6.4, 7.8, 9.2]) if (Math.abs(Y - gap) > 1.7) sh.push({t:T, x:xAt(this, T), y:Y}); } else if (kind == 4) { if (q % 2) continue; sh.push({t:T, x:xAt(this, T), y:[1.6, 8.4, 5, 1.6][q/2], beam:1}); } else { const c = (kind == 2 ? 'L.LHLLH.' : 'LLL.LLL.')[q]; if (c == '.') continue; const T2 = T + .21, Y = c == 'L' ? .5 : 2.5; sh.push({t:T2, x:xAt(this, T2), y:up ? TOP - Y : Y}); } }
      return {o, x0:x, x1:xAt(this, t1), t0, t1, kind, sh}; }); }
  near(x){ return this.cells.get(Math.floor(x/CELL)) || NONE; }
}
const NONE = [];
const start = L => ({x:0, y:walks(L.m) || L.m == 'ball' ? .45 : 5, vy:0, g:1, m:L.m, mini:0, sp:L.s, on:1, held:0, buf:0, t:0, pi:0, used:{}, cr:0, dead:0, win:0, jumps:0, ev:0, sw:0, dash:0, bt:0, st:-1, col:-1, fl:0, tp:TOP, k:0});
const copy = s => ({...s, used:{...s.used}});
const half = s => HALF[s.m]*(s.mini ? .58 : 1);
// events for sound and sparks (bit mask, the picture side reads and clears it): 1 jump, 2 land, 4 ring, 8 pad, 16 flip, 32 portal, 64 crystal
const slopeHit = (a, x, y, r) => { if (x < a[1] - r*.4 || x > a[1] + a[2] + r*.4) return false; const f = Math.max(0, Math.min(1, (x - a[1])/a[2])), Y = a[3] + (a[4] - a[3])*f; return a[5] ? y + r > Y : y - r < Y; };
const tileHit = (a, x, y, r) => { const u = x - a[1], v = y - a[2]; if (u < -r*.5 || u > 1 + r*.5 || v < -r || v > 1 + r) return false; const U = Math.max(0, Math.min(1, u)); switch (a[3] | 0) { case 0: return v - r < U && v + r > 0; case 1: return v - r < 1 - U && v + r > 0; case 2: return v + r > U && v - r < 1; default: return v + r > 1 - U && v - r < 1; } };
const BV = 7, BR = .38, BEAMH = 1.45, BEAMT = .16;   // bullets: speed, size; beams: half their height, seconds
// aim: a turned ring or pad throws you the way it points (up is 1, down is -1, whatever way gravity goes); pointing forward it lets you glide for a moment. Not turned: away from the ground you use.
const flipG = s => { s.g = -s.g; s.tp = s.g < 0 && walks(s.m) && s.y > TOP - 1 ? Math.ceil(s.y) + 7 : TOP; };   // turned over high up: the ceiling is further up there
const launch = (s, k, p, aim, ahead) => { s.dash = 0; s.fl = 0; if (k == 4) { s.dash = 1; s.dk = Math.tan(-Math.max(-65, Math.min(65, (((p && p.r) || 0) + 180) % 360 - 180))*Math.PI/180); s.on = 0; return; } if (k == 5) { s.vy = -s.g*VMAX*.9; s.on = 0; return; } const f = s.mini ? .78 : 1; if (k == 3) { flipG(s); s.vy = -s.g*8; s.on = 0; s.ev |= 16; return; } s.vy = (aim == null ? s.g : aim)*JV*f*(k == 2 ? 1.42 : 1.02)*(s.m == 'ball' ? .82 : 1); if (ahead > .15 && s.vy*s.g > -2) s.fl = ahead*(k == 2 ? .42 : .3); s.on = 0; };
const aimed = r => { r = ((r % 360) + 360) % 360; const c = Math.cos(r*Math.PI/180), n = Math.sin(r*Math.PI/180); return [Math.abs(c) < .02 ? 0 : c, Math.max(0, n)]; };
const portal = (s, k) => { s.ev |= 32; if (MODES.includes(k)) { if (s.m != k) { s.m = k; s.on = 0; if (flies(k)) s.vy *= .4; s.buf = 0; } s.dash = 0; s.bt = 0; if (!walks(k)) s.tp = TOP, s.y = Math.max(.5, Math.min(TOP - .5, s.y)); } else if (k == 'down') { if (s.g > 0) { flipG(s); s.vy *= .5; s.on = 0; } s.y = Math.min(s.tp - .5, s.y); } else if (k == 'up') { if (s.g < 0) { flipG(s); s.vy *= .5; s.on = 0; } } else if (k == 'mini') s.mini = 1; else if (k == 'big') s.mini = 0; else if (k[0] == 'c') s.col = +k[1]; else s.sp = +k[1]; };
// the shape of a turned block: its lowest and highest point right above the place x, and how steep the top is there (null = not here)
const span = (o, P, x) => { const a = o.a, w = a[3]/2, y1 = o.t == 'l' ? .5 : a[4]/2, y0 = o.t == 'l' ? 0 : -a[4]/2, A = -P.r*Math.PI/180, c = Math.cos(A)*P.z, n = Math.sin(A)*P.z, V = [[-w, y0], [w, y0], [w, y1], [-w, y1]].map(([u, v]) => [P.x + u*c - v*n, P.y + u*n + v*c]); let lo = 1e9, hi = -1e9, k0 = 0, k1 = 0;
  for (let i = 0; i < 4; i++) { const p = V[i], q = V[(i + 1) % 4], d = q[0] - p[0]; if (Math.abs(d) < 1e-6) { if (Math.abs(x - p[0]) < 1e-6) { lo = Math.min(lo, p[1], q[1]); hi = Math.max(hi, p[1], q[1]); } continue; } const f = (x - p[0])/d; if (f < 0 || f > 1) continue; const y = p[1] + (q[1] - p[1])*f, k = (q[1] - p[1])/d; if (y < lo) { lo = y; k0 = k; } if (y > hi) { hi = y; k1 = k; } } return hi < lo ? null : {lo, hi, k0, k1, min:Math.min(...V.map(q => q[1])), max:Math.max(...V.map(q => q[1]))}; };
// a piece with extras that change its place: look at it from its own point of view
const hitTurned = (s, o, h) => { const P = pose(o, s.t), t = o.t, a = o.a;
  if (t == 'b' || t == 'l') { let best = null, bx = 0; const W = (Math.abs(Math.cos(P.r*Math.PI/180))*a[3] + Math.abs(Math.sin(P.r*Math.PI/180))*(t == 'l' ? 1 : a[4]))/2*P.z; const x = Math.max(P.x - W + .001, Math.min(P.x + W - .001, s.x)); if (Math.abs(x - s.x) >= h) return; const q = span(o, P, x); if (!q) return; const foot = s.y - h, head = s.y + h, glue = s.st == o.i ? .28 : 0, m = s.m;
    if (m == 'wave') { if (head > q.lo && foot < q.hi) s.dead = 1; return; }
    if ((s.g > 0 || flies(m)) && (Math.abs(q.k1) < 1.75 || foot >= q.max - .45) && s.vy <= .01 && foot >= q.hi - .45 && foot <= q.hi + glue) { s.y = q.hi + h; s.vy = 0; if (s.g > 0) { s.on = 1; s.st2 = o.i; s.k = q.k1; } return; }
    if ((s.g < 0 || flies(m)) && (Math.abs(q.k0) < 1.75 || head <= q.min + .45) && s.vy >= -.01 && head <= q.lo + .45 && head >= q.lo - glue) { s.y = q.lo - h; s.vy = 0; if (s.g < 0) { s.on = 1; s.st2 = o.i; s.k = q.k0; } return; }
    // leaving a slope, or bumping your head on a turned block: it pushes you away, only a wall in front of you hurts
    if (s.g < 0 && s.vy > 0 && Math.abs(q.k1) < 1.75 && foot < q.hi && foot >= q.hi - .45) { s.y = q.hi + h; return; } if (s.g > 0 && s.vy < 0 && Math.abs(q.k0) < 1.75 && head > q.lo && head <= q.lo + .45) { s.y = q.lo - h; return; }
    if (s.g > 0 && s.vy > 0 && Math.abs(q.k0) < 1.75 && head > q.lo && head <= q.lo + .45) { s.y = q.lo - h; s.vy = 0; return; } if (s.g < 0 && s.vy < 0 && Math.abs(q.k1) < 1.75 && foot < q.hi && foot >= q.hi - .45) { s.y = q.hi + h; s.vy = 0; return; }
    const r = h*.42; if (s.y + r > q.lo && s.y - r < q.hi && Math.abs(x - s.x) < r) s.dead = 1; return; }
  const A = P.r*Math.PI/180, dx = s.x - P.x, dy = s.y - P.y, u = (dx*Math.cos(A) - dy*Math.sin(A))/P.z, v = (dx*Math.sin(A) + dy*Math.cos(A))/P.z, H = h/P.z, D = Math.hypot(dx, dy);
  if (t == 's' || t == 'k') { const full = t == 's' ? .95 : .45, hh = P.z > 1 ? full - (full - (t == 's' ? .62 : .3))/P.z : t == 's' ? .62 : .3, y0 = a[3] ? .5 - hh : -.5, near = Math.max(0, Math.min(1, ((a[3] ? .5 - v : v + .5) - H*.82)/full)), w = P.z > 1 ? .44*(1 - near)*(1 - 1/P.z) : 0; if (Math.abs(u) < H*.72 + .03 + w && v + H*.82 > y0 && v - H*.82 < y0 + hh) s.dead = 1; }
  else if (t == 'w') { if (D < a[3]*.84*P.z + h*.72) s.dead = 1; } else if (t == 'z') { if (tileHit(ORIG[a[3] | 0], u + .5, v + .5, H*.8)) s.dead = 1; }
  else if (t == 'p') { if (!s.used[o.i] && Math.abs(u) < .55 && Math.abs(v - (a[4] ? .5 : -.5)) < H + .32) { s.used[o.i] = 1; const [n, f] = aimed(P.r + (a[4] ? 180 : 0)); launch(s, a[3], o.p, P.r ? n : null, P.r ? f : 0); s.ev |= 8; } }
  else take(s, o, D - .6*(P.z - 1), h, P.r); };
const ORIG = [0, 1, 2, 3].map(k => ['z', 0, 0, k]);
// things you pick up or press: d = how far away it is
const take = (s, o, d, h, r) => { if (s.used[o.i]) return; const a = o.a, t = o.t; if (t == 'o') { if (s.buf && d < h + .72) { s.used[o.i] = 1; s.buf = 0; const [n, f] = aimed(r || 0); launch(s, a[3], o.p, r ? n : null, r ? f : 0); s.ev |= 4; } } else if (t == 'T') { if (Math.abs(s.x - home(a)[0]) < .3 && d < 1.5 + h) { s.used[o.i] = 1; s.y = Math.max(.5, Math.min(walks(s.m) && s.g > 0 ? 30 : s.tp - .5, a[3] + .5)); s.vy *= .2; s.on = 0; s.ev |= 512; } } else if (d < h + .55) { if (t == 'c') { s.used[o.i] = 1; s.cr |= 1 << o.c; s.ev |= 64; } else if (t == 'H') { s.used[o.i] = 1; s.ev |= 128; } else if (t == 'K') { s.used[o.i] = 1; s.sw |= 1 << a[3]; s.ev |= 256; } else if (t == 'X') { s.used[o.i] = 1; s.sw ^= 1 << a[3]; s.ev |= 256; } } };
// one step of 1/240 second. down = the button is held.
const step = (L, s, down) => {
  if (s.dead || s.win) return s;
  if (down && !s.held) s.buf = 1; else if (!down) s.buf = 0; s.held = down ? 1 : 0;
  const v = SPEED[s.sp]/BEAT; s.x += v*DT; s.t += DT;
  while (s.pi < L.P.length && L.P[s.pi].a[1] + .5 <= s.x) portal(s, L.P[s.pi++].a[3]);
  const h = half(s), was = s.on, slope = s.k; s.k = 0;
  // standing next to a ring: the tap is for the ring, not for a jump
  if (s.on && s.buf && s.m != 'ball') for (const o of L.near(s.x)) if (o.t == 'o' && !s.used[o.i] && !(o.p && (o.p.no || !there(o, s.sw)))) { const P = o.tf ? pose(o, s.t) : {x:o.a[1] + .5, y:o.a[2] + .5, r:0, z:1}; if (Math.hypot(s.x - P.x, s.y - P.y) < h + .5*P.z) { take(s, o, 0, h, P.r); break; } }
  if (s.dash && !s.held) s.dash = 0;
  if (s.dash) { s.vy = v*s.dk; s.buf = 0; }
  else if (s.fl > 0 && !s.on && s.vy*s.g <= .5) { s.fl -= DT; s.vy = 0; }   // the glide starts at the top of the jump
  else if (s.m == 'robot') { if (s.on && s.held && (s.buf || !s.rb)) { s.bt = .25; s.on = 0; s.buf = 0; s.rb = 1; s.jumps++; s.ev |= 1; } if (!s.held) { s.bt = 0; s.rb = 0; } if (s.bt > 0) { s.bt -= DT; s.vy = s.g*JV*.56*(s.mini ? .8 : 1); } else s.vy -= s.g*G*DT; }
  else if (s.m == 'ufo') { if (s.buf) { s.vy = s.g*JV*.6*(s.mini ? .8 : 1); s.buf = 0; s.jumps++; s.ev |= 1; } s.vy -= s.g*G*.6*DT; }
  else if (s.m == 'cube') { if (s.on && s.held) { s.vy = s.g*(JV*(s.mini ? .78 : 1) + Math.max(0, slope*s.g)*v*.45); s.on = 0; s.buf = 0; s.jumps++; s.ev |= 1; } s.vy -= s.g*G*DT; }
  else if (s.m == 'ball') { if (s.on && s.buf) { flipG(s); s.vy = -s.g*7; s.on = 0; s.buf = 0; s.jumps++; s.ev |= 1; } s.vy -= s.g*G*.62*DT; }
  else if (s.m == 'ship') { s.vy += (s.held ? 1 : -1)*s.g*(s.mini ? 52 : 36)*DT; s.vy = Math.max(-9.6, Math.min(9.6, s.vy)); }
  else s.vy = (s.held ? 1 : -1)*s.g*v*(s.mini ? 2 : 1);
  if (s.m != 'wave') s.vy = Math.max(-VMAX, Math.min(VMAX, s.vy));
  s.y += s.vy*DT; s.on = 0; s.st2 = -1;
  const floats = flies(s.m) || s.m == 'wave';
  if (s.y - h <= 0) { s.y = h; if (s.g > 0 || floats) { if (!floats || s.vy < 0) s.vy = 0; s.on = 1; } else if (s.vy < 0) s.vy = 0; }   // upside down the floor only stops you (Dec 30: it used to kill)
  if (s.y + h >= s.tp && (!walks(s.m) || s.g < 0)) { s.y = s.tp - h; if (s.vy > 0) s.vy = 0; if (s.g < 0) s.on = 1; }
  for (const o of L.near(s.x)) { const a = o.a, t = o.t; if (s.x + h < o.x0 || s.x - h > o.x1) continue; if (o.p) { if (o.p.no || !there(o, s.sw)) continue; if (o.tf) { hitTurned(s, o, h); if (s.dead) return s; continue; } }
    if (t == 'b' || t == 'l') { const x0 = a[1], x1 = x0 + a[3], y0 = t == 'l' ? a[2] + .5 : a[2], y1 = t == 'l' ? a[2] + 1 : a[2] + a[4]; if (s.y + h <= y0 || s.y - h >= y1 || s.x + h <= x0 || s.x - h >= x1) continue;
      if (s.m == 'wave') { s.dead = 1; return s; }
      const under = s.y - h >= y1 - .42 && s.vy <= .01, over = s.y + h <= y0 + .42 && s.vy >= -.01;
      if (under && (s.g > 0 || flies(s.m))) { s.y = y1 + h; s.vy = 0; if (s.g > 0) s.on = 1; continue; } if (over && (s.g < 0 || flies(s.m))) { s.y = y0 - h; s.vy = 0; if (s.g < 0) s.on = 1; continue; }
      const r = h*.42; if (s.y + r > y0 && s.y - r < y1 && s.x + r > x0 && s.x - r < x1) { s.dead = 1; return s; } }
    else if (t == 's' || t == 'k') { const hh = t == 's' ? .62 : .3, y0 = a[3] ? a[2] + 1 - hh : a[2], cx = a[1] + .5; if (Math.abs(s.x - cx) < h*.72 + .03 && s.y + h*.9 > y0 && s.y - h*.9 < y0 + hh) { s.dead = 1; return s; } }
    else if (t == 'w') { const dx = s.x - a[1], dy = s.y - a[2], r = a[3]*.84 + h*.72; if (dx*dx + dy*dy < r*r) { s.dead = 1; return s; } }
    else if (t == 'q') { if (slopeHit(a, s.x, s.y, h*.8)) { s.dead = 1; return s; } }
    else if (t == 'z') { if (tileHit(a, s.x, s.y, h*.8)) { s.dead = 1; return s; } }
    else if (t == 'p') { if (!s.used[o.i] && Math.abs(s.x - a[1] - .5) < .55 && Math.abs(s.y - (a[4] ? a[2] + 1 : a[2])) < h + .32) { s.used[o.i] = 1; launch(s, a[3], o.p); s.ev |= 8; } }
    else if (t == 'o') { if (s.buf && !s.used[o.i] && Math.abs(s.x - a[1] - .5) < h + .62 && Math.abs(s.y - a[2] - .5) < h + .62) { s.used[o.i] = 1; s.buf = 0; launch(s, a[3], o.p); s.ev |= 4; } }
    else if (t == 'c') { if (!s.used[o.i] && Math.abs(s.x - a[1] - .5) < h + .5 && Math.abs(s.y - a[2] - .5) < h + .5) { s.used[o.i] = 1; s.cr |= 1 << o.c; s.ev |= 64; } }
    else if (t == 'H' || t == 'K' || t == 'X' || t == 'T') take(s, o, Math.hypot(s.x - a[1] - .5, s.y - a[2] - .5), h);
  }
  s.st = s.st2;
  if (L.B.length) for (const b of L.bosses()) { if (s.x < b.x0 || s.x > b.x1 + 1) continue; for (const q of b.sh) { const dt = q.t - s.t; if (q.beam) { if (dt <= 0 && dt > -BEAMT && Math.abs(s.y - q.y) < BEAMH + h*.6) { s.dead = 1; return s; } } else if (dt < .4 && dt > -.4) { const dx = q.x + BV*dt - s.x, dy = q.y - s.y, R = BR*.8 + h*.72; if (dx*dx + dy*dy < R*R) { s.dead = 1; return s; } } } }
  if (s.on && !was && s.vy == 0) s.ev |= 2;
  if (s.x >= L.len) s.win = 1;
  return s; };
// How long the level takes, and where you are at a given second (the song and the practice mode need it).
const timeAt = (L, X) => { let t = 0, x = 0, sp = L.s; for (const p of L.P) { const px = p.a[1] + .5; if (px >= X) break; if (/^s\d/.test(p.a[3])) { t += (px - x)/SPEED[sp]*BEAT; x = px; sp = +p.a[3][1]; } } return t + (X - x)/SPEED[sp]*BEAT; };
// the other way round: where you are at second T
const xAt = (L, T) => { let t = 0, x = 0, sp = L.s; for (const p of L.P) { if (!/^s\d/.test(p.a[3])) continue; const px = p.a[1] + .5, d = (px - x)/SPEED[sp]*BEAT; if (t + d >= T) break; t += d; x = px; sp = +p.a[3][1]; } return x + (T - t)/BEAT*SPEED[sp]; };
// ---------- a level that somebody else sent: keep only what the game knows ----------
const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v*4)/4)) : d; };
const MAXO = 2500, MAXL = 1600;
const cleanX = e => { if (!e || typeof e != 'object' || Array.isArray(e)) return null; const p = {}, put = (k, v) => { if (v) p[k] = v; }; put('r', ((Math.round(num(e.r, -360, 360, 0)) % 360) + 360) % 360); const z = num(e.z, .5, 4, 1); if (z != 1) p.z = z; if (e.mb && (e.mx || e.my)) { put('mx', num(e.mx, -20, 20, 0)); put('my', num(e.my, -20, 20, 0)); p.mb = num(e.mb, .5, 32, 4); put('mp', num(e.mp, 0, 1, 0)); if (!p.mx && !p.my) delete p.mb; } put('sp', num(e.sp, -32, 32, 0)); put('gr', num(e.gr, 0, 9, 0) | 0); if (p.gr && e.hd) p.hd = 1; put('co', num(e.co, 0, 10, 0) | 0); if (e.no) p.no = 1; return Object.keys(p).length ? p : null; };
const clean = d => { if (!d || typeof d != 'object' || !Array.isArray(d.o)) return null; const out = []; for (const a of d.o.slice(0, MAXO)) { if (!Array.isArray(a)) continue; const x = num(a[1], 0, MAXL, null), y = num(a[2], 0, 40, null); if (x == null || y == null) continue; const t = a[0], n0 = out.length;
    if (t == 'b') out.push(['b', x, y, num(a[3], .25, 200, 1), num(a[4], .25, 40, 1)]); else if (t == 'l') out.push(['l', x, y, num(a[3], .5, 200, 1)]); else if (t == 's' || t == 'k') out.push([t, x, y, a[3] ? 1 : 0]); else if (t == 'w') out.push(['w', x, y, num(a[3], .5, 3, 1)]);
    else if (t == 'p') out.push(['p', x, y, num(a[3], 1, 3, 1) | 0, a[4] ? 1 : 0]); else if (t == 'o') out.push(['o', x, y, num(a[3], 1, 5, 1) | 0]); else if (t == 'H') out.push(['H', x, y]); else if (t == 'K' || t == 'X') out.push([t, x, y, num(a[3], 1, 9, 1) | 0]); else if (t == 'T') out.push(['T', x, y, num(a[3], 0, 30, 0)]); else if (t == 'd') out.push(['d', x, y, num(a[3], 0, 7, 0) | 0]); else if (t == 'B' && out.filter(q => q[0] == 'B').length < 6) out.push(['B', x, y, num(a[3], 4, 128, 16) | 0, num(a[4], 1, 4, 1) | 0]); else if (t == 'P' && PORTALS.includes(a[3])) out.push(['P', x, y, a[3]]); else if (t == 'z') out.push(['z', x, y, num(a[3], 0, 3, 0) | 0]); else if (t == 'c' && out.filter(q => q[0] == 'c').length < 3) out.push(['c', x, y]); if (out.length > n0) { const e = cleanX(extra(a)); if (e) out[n0].push(e); } }
  const lv = num(d.lv, 0, 99, 0) | 0; return {...(lv > 1 ? {lv:lv > 9 ? 99 : lv} : {}), n:String(d.n || 'Level').replace(/[<>&"]/g, '').slice(0, 24), m:MODES.includes(d.m) ? d.m : 'cube', s:num(d.s, 1, 4, 2) | 0, h:num(d.h, 0, 359, 265) | 0, len:num(d.len, 20, MAXL, 60) | 0, o:out}; };
// ---------- the robot: can this level be beaten at all? every = steps between two decisions (more = needs less precise fingers) ----------
const solve = (d, every = 8, beam = 260, need = -1) => { const L = d instanceof Level ? d : new Level(d); let S = [start(L)], far = 0; const gem = need < 0 ? null : L.o.find(o => o.c === need); const maxT = timeAt(L, L.len) + 5;
  for (let n = 0; n < maxT/DT/every; n++) { const seen = new Map(); for (const s of S) for (const down of [0, 1]) { const q = copy(s); q.h = {p:s.h, d:down}; for (let i = 0; i < every && !q.dead && !q.win; i++) step(L, q, down); if (gem && q.x > gem.x1 + 1.5 && !(q.cr >> need & 1)) q.dead = 1; if (gem && q.cr >> need & 1) return {ok:true, x:q.x}; if (q.win) { const keys = []; for (let h = q.h; h; h = h.p) keys.unshift(h.d); return {ok:true, x:q.x, t:q.t, s:q, keys, every}; } if (q.dead) { if (q.x > far) far = q.x; continue; }
      const k = Math.round(q.y*6) + '|' + Math.round(q.vy*.8) + '|' + q.g + q.on + q.buf + (q.m == 'ball' || q.buf ? q.held : '') + (q.fl > 0 ? 'f' + Math.round(q.fl*20) : '') + (q.tp > TOP ? 't' + q.tp : '') + (q.dash || q.sw || q.bt > 0 || q.rb ? '|' + q.dash + '|' + q.sw + '|' + Math.round((q.bt || 0)*24) + (q.rb || 0) : ''); if (!seen.has(k)) seen.set(k, q); }
    S = [...seen.values()]; if (!S.length) return {ok:false, x:far}; if (S.length > beam) { for (let i = S.length - 1; i > 0; i--) { const j = (i*7919 + n) % (i + 1); [S[i], S[j]] = [S[j], S[i]]; } S.length = beam; } }
  return {ok:false, x:far, slow:1}; };
W.WLGeoCore = {extra, home, pose, there, portal, xAt, walks, flies, cleanX, BV, BR, BEAMH, BEAMT, BPM, BEAT, DT, TOP, SPEED, G, JV, HALF, MODES, PORTALS, Level, start, copy, half, step, timeAt, clean, solve, MAXO, MAXL};
if (typeof module != 'undefined') module.exports = W.WLGeoCore;
})();
