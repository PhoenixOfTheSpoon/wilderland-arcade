// DUMPLING'S EYE LICK: one shared animation + sound for every Dumpling (saga fights, fakes, the Gecko God, portraits, cutscenes, Act X).
// Spec: specs/dumpling-eye-lick.md. Minions never lick. A "lick state" is any object (B.lk on a boss, a portrait state…): DL.play(st, variant, now, snd)
// then each frame DL.pose(st, now) → null, or {tilt, mouth, ext, sw, sq, sheen, spark, lid, smear, giant}, which drawGecko hands to DL.draw.
// Gecko-local coords (facing right, from snow-saga-story drawGecko): eye centre (29, hy-3.2) r 4.6, mouth front (37, hy+2.5), snout tip (38.5, hy).
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u*u*(3 - 2*u), cl = (v, a, b) => Math.max(a, Math.min(b, v));
// one lick = anticipation, tongue out, swipe, retract, hold (seconds)
const ONE = {ant:.15, out:.15, sw:.25, ret:.10, hold:.25};
const VAR = {std:{segs:[ONE]}, portrait:{segs:[ONE]}, quick:{segs:[ONE], k:.55}, giant:{segs:[ONE], k:1.5, giant:1},
  savor:{segs:[{ant:.2, out:.25, sw:.6, ret:.12, hold:.43}], lid:1}, menace:{segs:[{ant:.25, out:.2, sw:.35, ret:.08, hold:.12}], sq:.35},
  double:{segs:[{ant:.08, out:.1, sw:.17, ret:.08, hold:.02}, {ant:.04, out:.1, sw:.17, ret:.08, hold:.46}]}};
const segLen = q => q.ant + q.out + q.sw + q.ret + q.hold;
const dur = v => { const V = VAR[v] || VAR.std; return V.segs.reduce((a, q) => a + segLen(q), 0)*(V.k || 1); };
const pose = (st, now) => { if (!st || !st.v) return null; const V = VAR[st.v] || VAR.std, k = V.k || 1; let u = (now - st.t0)/k; if (u < 0) return null;
  const total = dur(st.v)/k; if (u > total + .5) { st.v = null; return null; }   // .5 s after the end: the sheen has faded
  let q = V.segs[V.segs.length - 1], last = true; for (let i = 0; i < V.segs.length; i++) { const L = segLen(V.segs[i]); if (u < L || i == V.segs.length - 1) { q = V.segs[i]; last = i == V.segs.length - 1; break; } u -= L; }
  const a1 = q.ant, a2 = a1 + q.out, a3 = a2 + q.sw, a4 = a3 + q.ret;
  const ext = u < a1 ? 0 : u < a2 ? ease((u - a1)/q.out) : u < a3 ? 1 : u < a4 ? 1 - (u - a3)/q.ret : 0;
  const sw = u < a2 ? 0 : u < a3 ? ease((u - a2)/q.sw) : 1, swiping = u >= a2 && u < a3;
  const tilt = .087*(u < a1 ? ease(u/a1) : u < a4 ? 1 : 1 - ease((u - a4)/.15)) + (swiping ? .03*Math.sin(sw*Math.PI) : 0);
  const after = u - a3, sheen = after < 0 ? 0 : cl(1 - (after - q.ret)/.5, 0, 1);
  return {tilt, mouth:u > a1*.6 && u < a4 + .02 ? 1 : 0, ext, sw, sq:swiping ? (V.sq || .2)*Math.sin(sw*Math.PI) : 0, sheen: u >= a3 ? sheen : 0,
    spark:last && u > a4 && u < a4 + .3 ? 1 - (u - a4)/.3 : 0, lid:V.lid && u > a2 ? .5 : 0, smear:u >= a3 && u < a4 ? 1 : 0, giant:!!V.giant}; };
// the tongue: tip path = curl up past the snout, then one arc over the eye from lower-front to upper-back
const bez = (p0, p1, p2, p3, u) => { const m = 1 - u; return [m*m*m*p0[0] + 3*m*m*u*p1[0] + 3*m*u*u*p2[0] + u*u*u*p3[0], m*m*m*p0[1] + 3*m*m*u*p1[1] + 3*m*u*u*p2[1] + u*u*u*p3[1]]; };
const tipAt = (hy, P) => { const M = [37, hy + 2.5], Q = [42, hy - 3.5];
  if (P.sw <= 0) return [M[0] + (Q[0] - M[0])*P.ext, M[1] + (Q[1] - M[1])*P.ext];
  const T = bez(Q, [37, hy + 1.5], [30.5, hy - .5], [24.5, hy - 8.6], P.sw); return P.ext >= 1 ? T : [M[0] + (T[0] - M[0])*P.ext, M[1] + (T[1] - M[1])*P.ext]; };
const draw = (g, hy, P, o = {}) => { if (!P) return; const INK = (A.HS && A.HS.INK) || '#221e1f', M = [37, hy + 2.5];
  if (P.mouth) { g.fillStyle = '#5a2030'; g.beginPath(); g.moveTo(33, hy + 3.1); g.lineTo(37.6, hy + 2); g.lineTo(37.4, hy + 3.6); g.closePath(); g.fill(); }
  if (P.ext > .02) { const T = tipAt(hy, P), cx = P.sw > 0 ? 41 + 2*(1 - P.sw) : 43, cy = P.sw > 0 ? hy - 5.5 - 2*P.sw : hy - .5, w = 3.4*(1 + .3*(1 - P.ext)) - .5*Math.sin(P.sw*Math.PI);   // squash leaving the mouth, stretch reaching
    const path = () => { g.beginPath(); g.moveTo(M[0], M[1]); g.quadraticCurveTo(cx, cy, T[0], T[1]); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (P.smear) { g.globalAlpha *= .35; g.strokeStyle = o.tongue || '#f28aa8'; g.lineWidth = w*1.6; path(); g.stroke(); g.globalAlpha /= .35; }
    g.strokeStyle = INK; g.lineWidth = w + 1.5; path(); g.stroke();                       // thin black outline
    g.strokeStyle = o.tongue || '#f59ab4'; g.lineWidth = w; path(); g.stroke();             // flat soft pink
    g.save(); g.translate(0, w*.22); g.strokeStyle = o.tongueDk || '#d8668a'; g.lineWidth = w*.42; path(); g.stroke(); g.restore();   // darker underside
    g.strokeStyle = 'rgba(160,50,80,.7)'; g.lineWidth = .45; path(); g.stroke(); }        // centre line
  if (P.sheen > 0) { g.strokeStyle = 'rgba(255,255,255,' + (.95*P.sheen) + ')'; g.lineWidth = 1.1; g.beginPath(); g.arc(29, hy - 3.2, 3.3, -2.5, -1.1); g.stroke(); }
  if (P.spark > 0) { const sx = 35.5, sy = hy - 9.5, r = 2.2*P.spark; g.fillStyle = 'rgba(255,255,255,' + P.spark + ')'; g.beginPath(); g.moveTo(sx, sy - r); g.lineTo(sx + r*.3, sy); g.lineTo(sx, sy + r); g.lineTo(sx - r*.3, sy); g.closePath(); g.moveTo(sx - r, sy); g.lineTo(sx, sy + r*.3); g.lineTo(sx + r, sy); g.lineTo(sx, sy - r*.3); g.fill(); } };
// the sound: a wet "shlrrp" (filtered noise, rising then falling sweep) and a soft "pop" on retract. Stereo pan + volume from distance.
const SND = {std:{d:.25, f:1, v:1}, portrait:{d:.25, f:1, v:.8}, quick:{d:.16, f:1.3, v:.8}, savor:{d:.4, f:.9, v:1, hum:1}, menace:{d:.36, f:.6, v:1.3}, double:{d:.15, f:1.2, v:.9, two:1}, giant:{d:.55, f:.35, v:1.4, rumble:1}};
let noiseBuf = null;
const sound = (v, opt = {}) => { if (A.muted || opt.mute) return; let vol = (opt.vol == null ? 1 : opt.vol)*(A.sfxVol == null ? 1 : A.sfxVol); if (vol <= 0) return;
  const ctx = A.actx && A.actx(); if (!ctx) return; const S2 = SND[v] || SND.std, k = (VAR[v] || VAR.std).k || 1;
  try { if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate*.7), ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; }
    const out = ctx.createGain(); out.gain.value = .16*vol*S2.v; let node = out; if (ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = cl(opt.pan || 0, -1, 1); out.connect(pn); pn.connect(ctx.destination); } else out.connect(ctx.destination);
    const lick = when => { const t0 = ctx.currentTime + when, n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), gn = ctx.createGain(), d = S2.d;
      n.buffer = noiseBuf; bp.type = 'bandpass'; bp.Q.value = 4; bp.frequency.setValueAtTime(900*S2.f, t0); bp.frequency.linearRampToValueAtTime(2800*S2.f, t0 + d*.45); bp.frequency.linearRampToValueAtTime(1100*S2.f, t0 + d);
      gn.gain.setValueAtTime(.0001, t0); gn.gain.linearRampToValueAtTime(1, t0 + d*.15); gn.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      n.connect(bp); bp.connect(gn); gn.connect(node); n.start(t0); n.stop(t0 + d + .02);
      const o = ctx.createOscillator(), og = ctx.createGain(), tp = t0 + d + .03; o.type = 'sine'; o.frequency.setValueAtTime(620*S2.f, tp); o.frequency.exponentialRampToValueAtTime(190*S2.f, tp + .05);   // the pop
      og.gain.setValueAtTime(.0001, tp); og.gain.linearRampToValueAtTime(.7, tp + .006); og.gain.exponentialRampToValueAtTime(.0001, tp + .06); o.connect(og); og.connect(node); o.start(tp); o.stop(tp + .08); };
    const tone = (f, a, d, type) => { const t0 = ctx.currentTime + a, o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); og.gain.setValueAtTime(.0001, t0); og.gain.linearRampToValueAtTime(.5, t0 + .05); og.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(og); og.connect(node); o.start(t0); o.stop(t0 + d + .02); };
    const lead = .15*k; lick(lead); if (S2.two) lick(lead + .45); if (S2.hum) tone(185, lead + S2.d + .25, .4, 'triangle'); if (S2.rumble) tone(46, lead, .8, 'sine');
  } catch (e) {} };
const at = (x, y, px, py) => { const d = Math.hypot(x - px, y - py); return {pan:cl((x - px)/520, -1, 1), vol:cl(1 - d/1300, .15, 1)}; };
const play = (st, v, now, snd) => { if (!st) return; st.v = VAR[v] ? v : 'std'; st.t0 = now; if (snd !== false) sound(st.v, snd || {}); };
const busy = (st, now) => !!(st && st.v && now - st.t0 < dur(st.v));
// idle: a quick lick every 6–15 s, a slow savor about once a minute. Never on top of another lick.
const idle = (st, now, snd) => { if (!st || busy(st, now)) return null; if (st.nx == null) { st.nx = now + 3 + Math.random()*8; st.ns = now + 45 + Math.random()*25; }
  if (now >= st.ns) { st.ns = now + 50 + Math.random()*20; st.nx = now + 6 + Math.random()*9; play(st, 'savor', now, snd); return 'savor'; }
  if (now >= st.nx) { st.nx = now + 6 + Math.random()*9; play(st, 'quick', now, snd); return 'quick'; } return null; };
A.DL = {VAR, dur, pose, draw, sound, play, busy, idle, at, tipAt, variants:Object.keys(VAR)};
})();
