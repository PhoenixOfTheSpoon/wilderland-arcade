// The family: your partner and children fly with you, fight, get hurt, gain levels and grow their own skill trees.
import * as THREE from 'three';
import { U, Z, LAKE, clamp, damp, lerp } from './core.js';
import { height, lakeD } from './terrain.js';
import { roofAt } from './city.js';
import { SKINS } from './dragon.js';
import { KIND } from './particles.js';
import { sfx } from './audio.js';
import { ui } from './ui.js';
import { FTREE, nodesOf, parentOf } from './tree.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rand = (a, b) => a + Math.random() * (b - a);
export const TRAITS = { brave: 'Brave', shy: 'Shy', funny: 'Funny', clever: 'Clever' };
// which bough each kind of character likes best, when they choose for themselves
const LIKES = { brave: ['fire', 'scales', 'wings', 'heart'], shy: ['heart', 'scales', 'wings', 'fire'], funny: ['wings', 'fire', 'heart', 'scales'], clever: ['heart', 'fire', 'wings', 'scales'] };
export const newKin = o => ({ lv: 1, xp: 0, sp: 0, tr: [], own: 0, ...o });
export class Kin {
  constructor(play) { this.P = play; this.g = play.g; }
  // fills in what older saves do not have yet
  fix() { const s = this.g.s; const old = (r, l) => { r.lv = Math.max(1, l); r.sp = r.lv - 1; this.auto(r); }, had = s.mx; if (s.mate != null) s.mx = { ...newKin({ n: this.P.wildName(s.mate), sex: '', trait: ['clever', 'brave', 'funny'][s.mate] }), ...(s.mx || {}) }; else s.mx = null; if (s.mx && !had) old(s.mx, s.lvl >> 1); s.kids.forEach((k, i) => { const nw = k.lv === undefined; for (const [a, b] of Object.entries(newKin({ sex: '', trait: Object.keys(TRAITS)[(k.n.charCodeAt(0) + k.n.length + i) % 4] }))) if (k[a] === undefined) k[a] = Array.isArray(b) ? [] : b; if (nw) old(k, k.age >= 9 ? s.lvl >> 1 : k.age >= 3 ? s.lvl / 3 | 0 : 1); }); }
  rec(a) { return a.kid || this.g.s.mx; }
  has(r, k) { return r.tr.includes(k); }
  size(k) { const A = k.age; return A < 3 ? .2 + A * .035 : A < 9 ? .3 + (A - 3) * .04 : .72; }
  max(a) { const r = this.rec(a), k = a.kid ? .55 + .45 * Math.min(1, a.kid.age / 9) : 1; return (70 + 26 * r.lv + this.g.s.lvl * 4) * k * (this.has(r, 'h1') ? 1.4 : 1) * (this.P.has('lead') ? 1.4 : 1); }
  dmg(a, sc) { const r = this.rec(a), bond = this.P.fam.filter(f => this.has(this.rec(f), 'c3')).length; return (a.kid ? 3 + sc * 13 : 11) * (1 + this.g.s.lvl * .05 + r.lv * .10) * (this.has(r, 'b1') ? 1.3 : 1) * (1 + bond * .12) * (this.P.has('kin') ? 1.6 : 1); }
  need(r) { return Math.round(45 * Math.pow(r.lv, 1.35)); }
  gain(x) { if (Z.on) return; const t = this.P.has('teach') ? 1.6 : 1; for (const a of this.P.fam) if (!(a.ko > 0)) { const r = this.rec(a); r.xp += x * t; let up = 0; while (r.xp >= this.need(r)) { r.xp -= this.need(r); r.lv++; r.sp++; up = 1; } if (up) { a.hp = this.max(a); this.g.pt.burst(KIND.magic, a.p, 40, 14, 1.5, .9, .2, [1, .75, .3]); sfx.pick(); const got = r.own ? null : this.auto(r); ui.toast(`${r.n} is now level ${r.lv}${got ? ' and learned ' + got : r.own ? '. Skill point to spend' : ''}`); } } }
  // family members choose by themselves unless you took over their tree
  auto(r) { let name = null; while (r.sp > 0) { const L = LIKES[r.trait] || LIKES.brave, open = L.flatMap((b, i) => [...FTREE[b][1], ...FTREE[b][2]].filter(n => !this.has(r, n[0]) && (!parentOf(FTREE, n[0]) || this.has(r, parentOf(FTREE, n[0])))).map(n => ({ n, w: 1 / (1 + i * .9) }))); if (!open.length) break; let q = Math.random() * open.reduce((t, o) => t + o.w, 0); const p = open.find(o => (q -= o.w) <= 0) || open[0]; r.tr.push(p.n[0]); r.sp--; name = p.n[1]; } return name; }
  learn(r, id) { if (r.sp < 1 || this.has(r, id)) return; r.sp--; r.tr.push(id); sfx.quest(); this.g.save(); }
  hurt(a, x) { const r = this.rec(a); if (a.ko > 0 || a.safe > 0) return; if (this.has(r, 'w4') && Math.random() < .33) return; a.hp -= x * (this.has(r, 'h2') ? .75 : 1); a.hitT = 0; a.d.u.uFlash.value = .6; if (a.hp <= 0) { a.hp = 0; a.ko = this.has(r, 'h4') ? 15 : 30; a.v.set(0, -4, 0); sfx.roar(a.kid ? 2.2 : 1.4); ui.toast(`${r.n} is knocked out. Back in ${a.ko} seconds`); } }
  // whom an enemy shoots at: you, or a family member close to it
  prey(p) { const g = this.g; if (Z.on || Math.random() > .34) return g; let b = g, bd = 170; for (const a of this.P.fam) if (!(a.ko > 0)) { const d = a.p.distanceTo(p); if (d < bd) { bd = d; b = a; } } return b; }
  guard() { for (const a of this.P.fam) if (!(a.ko > 0) && this.has(this.rec(a), 'h3') && a.p.distanceTo(this.g.p) < 90 && Math.random() < .2) return a; return null; }
  update(dt) { const g = this.g, P = g.p, F = this.P.fam; if (Z.on) { for (const a of F) a.d.root.visible = false; return; } const t = U.uTime.value;
    F.forEach((a, i) => { const d = a.d, r = this.rec(a); d.root.visible = true; let sc = a.sc; if (a.kid) { a.kid.age += dt / 60; sc = this.size(a.kid); d.headS = lerp(1.55, 1.14, clamp(a.kid.age / 9, 0, 1)); if (a.kid.age > 9 && !a.kid.grown) { a.kid.grown = 1; g.story?.event('grown', a.kid) || ui.banner(`${r.n} is all grown up`, 'And a lot stronger'); } } d.root.scale.setScalar(sc); const mx = this.max(a); a.hp ??= mx; a.hitT = (a.hitT ?? 9) + dt; a.safe = (a.safe || 0) - dt; const gnd = (x, z) => Math.max(height(x, z), roofAt(x, z), lakeD(x, z) < 1.1 ? LAKE.y : 0, 0);
      if (a.ko > 0) { a.ko -= dt; a.v.y -= 30 * dt; a.v.x *= .97; a.v.z *= .97; a.p.addScaledVector(a.v, dt); const y = gnd(a.p.x, a.p.z) + 1.5 * sc; if (a.p.y < y) { a.p.y = y; a.v.set(0, 0, 0); } d.mood = 'sleep'; d.root.position.copy(a.p); d.root.rotation.set(0, a.yaw, damp(d.root.rotation.z, 1.1, 3, dt)); d.animate(dt, { fold: a.v.y < -3 ? .4 : 1, rate: 1, amp: .1 }); if (Math.random() < .08) g.pt.add(KIND.magic, a.p.x, a.p.y + 3 * sc, a.p.z, 0, 2, 0, 1.2, .5, .1, [.6, .8, 1]); if (a.ko <= 0) { a.hp = mx * .6; a.safe = 3; d.mood = null; g.pt.burst(KIND.magic, a.p, 30, 12, 1.2, .8, .1, [.5, 1, .6]); sfx.pick(); ui.toast(`${r.n} is back`); } return; }
      if (a.hitT > 5) a.hp = Math.min(mx, a.hp + mx * .05 * dt); a.look = (a.look || 0) - dt;
      if (a.look <= 0 || a.foe?.dead || (a.foe && !g.en.includes(a.foe))) { a.look = .5; a.foe = null; let bd = this.has(r, 'w3') ? 240 : 145; for (const e of g.en) if (!e.dead && !e.T?.passive && !e.perch && !(e.guard && !g.gnd.anger)) { const q = e.p.distanceTo(P) * (e.boss ? .45 : 1) + (e === g.lock ? -40 : 0) + ((i * 37 + (e.t ? e.t.length : 3) * 11) % 24); if (q < bd) { bd = q; a.foe = e; } } }
      const foe = !a.kid || a.kid.age > 1 ? a.foe : null, ang = i * 1.9 + .8, back = V(-Math.sin(g.head), 0, -Math.cos(g.head)), side = V(Math.cos(g.head), 0, -Math.sin(g.head)), want = V().copy(P).addScaledVector(back, 9 + i * 5).addScaledVector(side, (i % 2 ? 1 : -1) * (10 + i * 4)), quick = this.has(r, 'w1') ? 1.5 : 1, reach = this.has(r, 'b4') ? 52 : 34; let br = 0; const land = !g.fly && !foe;
      if (foe) { a.dive = (a.dive ?? rand(2, 6)) - dt; if (this.has(r, 'w2') && a.dive < 0) { want.copy(foe.p); if (a.p.distanceTo(foe.p) < 6 + foe.r) { g.damage(foe, this.dmg(a, sc) * 3.2, 1); g.pt.burst(KIND.streak, foe.p, 10, 30, .4, .4, .5, [1, .9, .7]); sfx.bite(); a.dive = rand(5, 9); } else if (a.dive < -4) a.dive = 5; } else want.copy(foe.p).add(V(Math.cos(ang + t * .5 * quick) * 17, 9 + i * 2, Math.sin(ang + t * .5 * quick) * 17)); br = a.p.distanceTo(foe.p) < reach + foe.r * .5; }
      if (land) want.y = gnd(want.x, want.z) + 2.86 * sc; else if (!foe) want.y += 2 + Math.sin(t + i * 2) * 2; const D = want.distanceTo(a.p); if (D > 420) a.p.copy(want); const dv = want.sub(a.p); if (land && D < 2.5) dv.set(0, dv.y, 0); a.v.lerp(dv.multiplyScalar((land ? 1.3 : 1.6) * quick).clampLength(0, land ? 34 : 175 * quick), 1 - Math.exp(-dt * 3)); a.p.addScaledVector(a.v, dt); const gh = gnd(a.p.x, a.p.z) + 2.86 * sc; if (a.p.y < gh) a.p.y = gh; const fold = land && a.p.y - gh < 1.5 * sc + .4; if (fold) a.p.y = damp(a.p.y, gh, 14, dt);
      const sp = Math.hypot(a.v.x, a.v.z), ty = br ? Math.atan2(foe.p.x - a.p.x, foe.p.z - a.p.z) : sp > (fold ? .8 : 3) ? Math.atan2(a.v.x, a.v.z) : fold ? a.yaw : g.head, dy = ((ty - a.yaw + 9.42478) % 6.28318 + 6.28318) % 6.28318 - 3.14159; a.yaw += dy * Math.min(1, dt * 4); const lk = Math.atan2(P.x - a.p.x, P.z - a.p.z) - a.yaw, lw = ((lk + 9.42478) % 6.28318 + 6.28318) % 6.28318 - 3.14159; d.look[0] = damp(d.look[0], fold && sp < 1 ? clamp(lw, -1, 1) : 0, 3, dt);
      d.root.position.copy(a.p); d.root.rotation.set(fold ? 0 : -Math.atan2(a.v.y, Math.max(sp, 9)) * .6, a.yaw, fold ? 0 : clamp(-dy * .7, -.8, .8)); d.animate(dt, { fold: fold ? 1 : 0, rate: a.kid ? 11 - sc * 7 : 6, amp: 1, jaw: br ? 1 : 0, walk: fold ? sp / sc : 0, turn: clamp(dy, -1, 1) });
      // fighting
      if (br) { const m = d.mouth(V()), f = V().subVectors(foe.p, m).normalize(), c = SKINS[d.skin].g, sp2 = reach > 40 ? 66 : 46; for (let q = 0; q < 2; q++) g.pt.add(KIND.fire, m.x, m.y, m.z, f.x * sp2 + rand(-4, 4), f.y * sp2 + rand(-4, 4), f.z * sp2 + rand(-4, 4), .6, .3 * sc + .1, 4.5 * sc, c); a.hit = (a.hit || 0) + dt; if (a.hit > .25) { a.hit = 0; g.damage(foe, this.dmg(a, sc)); if (!foe.dead && foe.ground && Math.random() < .12) foe.fire = Math.max(foe.fire, 2); }
        if (this.has(r, 'b2')) { a.ball = (a.ball ?? 2) - dt; if (a.ball < 0) { a.ball = this.has(r, 'b5') ? 2.6 : 5.2; g.shots.push({ p: m, v: f.multiplyScalar(130), t: 3, dmg: this.dmg(a, sc) * 3, s: .7 + sc * .8, tgt: foe, el: 'fire', col: c, kin: this.has(r, 'b3') ? 2 : 1 }); sfx.shot(); } }
        const dm = foe.T ? foe.T.dmg : foe.boss ? 20 : 7 + foe.lvl * 2; a.sw = (a.sw ?? 1.5) - dt; if (a.sw < 0) { a.sw = rand(1.2, 2.4); if (a.p.distanceTo(foe.p) < 24 + foe.r) this.hurt(a, dm * rand(.4, .9)); } }
      if (foe && this.has(r, 'c2')) { a.cry = (a.cry ?? 5) - dt; if (a.cry < 0) { a.cry = 17; sfx.roar(a.kid ? 2 : 1.3); for (const e of g.en) if (!e.dead && e.p.distanceTo(a.p) < 60) e.stun = Math.max(e.stun, e.boss ? .6 : 2); g.pt.burst(KIND.magic, a.p, 30, 40, .8, 1.1, .4, SKINS[d.skin].g); } }
      if (this.has(r, 'c1') && a.p.distanceTo(P) < 70 && !g.dieT) g.hp = Math.min(g.stat().hp, g.hp + g.stat().hp * .008 * dt);
      for (let q = g.shots.length - 1; q >= 0; q--) { const o = g.shots[q]; if (o.foe && o.p.distanceTo(a.p) < 3.2 * sc + o.s + .6) { this.hurt(a, o.dmg * .8); g.explode(o, 1); g.shots.splice(q, 1); } } }); }
  mood(a) { return a.ko > 0 ? 'Resting' : a.hp < this.max(a) * .35 ? 'Badly hurt' : 'Fine'; }
}
export { FTREE, nodesOf };
