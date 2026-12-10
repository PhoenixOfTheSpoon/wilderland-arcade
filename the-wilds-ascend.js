// THE WILDS · trade ascensions (the-wilds-ascend.js, 30c). Jonah's brief "wilds-ascensions-and-drowned-stair.txt", Part 1 ("I'm Diamond and I don't feel much stronger
// than someone with no tier. I've had two trade upgrades and my class name never changed"). He said to build it when the queue reached it ("you have auto go").
// At each growth (tiers 3, 6, 9, 12, 13) your trade ASCENDS: a new name, a new look, a new rule and a big jump in power, with a short scene.
// Every name, number and rule here is MY PROPOSAL, listed in MORNING-REPORT for him to change (he was asleep). Names are original (none from books, games or films).
// POWER (u = ascensions, 0 to 5): your trade's attack damage x1.35 per ascension (x4.5 at 5), plus one rule each (ASC below). Tier damage is x1.08 a tier (the-wilds-tiers.js).
// Hearts still stop at 20. Bosses are never stunned. Players already past tier 3 or 6 get their ascensions the first time they load, with the scene once (S.asc).
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, TAU = Math.PI*2;
  const ASC = {
    warrior:{n:['Warrior', 'Blade-Sworn', 'Ironhand', 'Warbreaker', 'Lord of the Lowmarch Blade', 'The Last Edge'], col:'#a8443a',
      rule:['', 'Wide Swing: your blade reaches much further', 'Round Cut: you hit enemies behind you too', 'Iron Skin: one more heart', 'Heavy Edge: every hit throws enemies back', 'The Last Edge: you swing a quarter faster'],
      say:['', 'Blade-Sworn. The blade knows your name now.', 'Ironhand. They’ll write that one down.', 'Warbreaker. Somewhere, a war just ended early.', 'Lord of the Lowmarch Blade. The road kneels a little.', 'The Last Edge. There is no one left to teach you.']},
    archer:{n:['Archer', 'Longeye', 'Windcutter', 'Storm Fletcher', 'Marsh-Lantern Hunter', 'Skyfall'], col:'#4a7a5a',
      rule:['', 'Twin Shot: two arrows leave the string', 'Piercing Arrow: each arrow goes through one more enemy', 'Quick Draw: you shoot a fifth faster', 'Volley: three arrows at once', 'Skyfall: your arrows pass through everything'],
      say:['', 'Longeye. Nothing on the flats hides from you now.', 'Windcutter. The air moves out of your way.', 'Storm Fletcher. Your arrows bring the weather.', 'Marsh-Lantern Hunter. They see your light and run.', 'Skyfall. When you shoot, the sky comes down with it.']},
    tank:{n:['Tank', 'Bulwark', 'Stonewall', 'Cinder Gate', 'The Unmoving', 'The Mountain That Walks'], col:'#5a6a78',
      rule:['', 'Shield Bash: your hits stun enemies for a moment', 'Stonewall: two more hearts', 'Quake: you hit everything around you', 'The Unmoving: your shield reaches further', 'The Mountain That Walks: two more hearts'],
      say:['', 'Bulwark. They will have to go through you.', 'Stonewall. Rain gives up on you.', 'Cinder Gate. Nothing passes. Nothing.', 'The Unmoving. The ground learns to hold still.', 'The Mountain That Walks. The Lowmarch felt that.']},
    mage:{n:['Mage', 'Lampwright', 'Emberseer', 'Flamecaller', 'Keeper of the Ninth Flame', 'The Living Lantern'], col:'#6a4a8a',
      rule:['', 'Chain Bolt: your bolt jumps to a second enemy', 'Piercing Fire: bolts pass through one more', 'Burst: every bolt bursts and hits what is near', 'Quick Cast: you cast a fifth faster', 'The Living Lantern: bolts chain three more times'],
      say:['', 'Lampwright. You can mend a light now. And break one.', 'Emberseer. You see the fire inside things.', 'Flamecaller. It comes when you call.', 'Keeper of the Ninth Flame. Eight others went out.', 'The Living Lantern. You are the light now.']}};
  const ups = S => W.tiers ? W.tiers.ups(S) : 0;
  const lv = S => (S && ASC[S.cls]) ? Math.min(5, ups(S)) : 0;
  const title = S => { if (!S) return 'Walker'; const A = ASC[S.cls]; return A ? A.n[lv(S)] : ((W.CLASSES[S.cls] || W.CLASSES.none || {}).n || 'Walker'); };
  // the attack, after the tier code made it: every ascension multiplies the damage and adds its rule
  const mod = (a, S) => { const u = lv(S); if (!u) return a; a.dmg = a.dmg*Math.pow(1.35, u); const c = S.cls;
    if (c == 'warrior') { a.reach = (a.reach || 0) + 10; if (u >= 2) a.around = 1; if (u >= 4) a.knock = 26; if (u >= 5) a.cd *= .75; }
    if (c == 'archer') { a.multi = u >= 4 ? 3 : 2; if (u >= 2) a.pierce = (a.pierce || 0) + 1; if (u >= 3) a.cd *= .8; if (u >= 5) a.pierce = (a.pierce || 0) + 6; }
    if (c == 'tank') { a.stun = .8; if (u >= 3) a.around = 1; if (u >= 4) a.reach = (a.reach || 0) + 8; }
    if (c == 'mage') { a.chain = u >= 5 ? 4 : 1; if (u >= 2) a.pierce = (a.pierce || 0) + 1; if (u >= 3) a.burst = 34; if (u >= 4) a.cd *= .8; }
    return a; };
  const hearts = S => { const u = lv(S), c = S && S.cls; return c == 'warrior' ? (u >= 3 ? 1 : 0) : c == 'tank' ? (u >= 2 ? 2 : 0) + (u >= 5 ? 2 : 0) : 0; };
  // play calls these after a hit lands
  const onHit = (e, a, dir) => { if (e.dead || e.boss || e.bell) return; if (a.stun) e.stun = Math.max(e.stun || 0, a.stun); if (a.knock) e.x += (dir || 1)*a.knock; };
  const onShot = (s, e, foes, shots, hitFoe) => { if (s.burst) for (const o of foes) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < s.burst) hitFoe(o, Math.max(1, s.d*.5));
    if (s.chain > 0) { let best = null, bd = 150; for (const o of foes) { if (o === e || o.dead || s.hit[o.i]) continue; const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; best = o; } }
      if (best) { const dx = best.x - e.x, dy = (best.y - 12) - (e.y - 12), l = Math.hypot(dx, dy) || 1, sp = Math.hypot(s.vx, s.vy || 0) || 260; shots.push({x:e.x, y:e.y - 12, vx:dx/l*sp, vy:dy/l*sp, left:bd + 30, d:s.d*.8, pierce:0, hit:{...s.hit}, mage:s.mage, chain:s.chain - 1, burst:s.burst}); } } };
  // ---- the look: drawn around the hero (back = before the body, front = after) ----
  const back = (g, S, t) => { const u = lv(S); if (!u) return; const C = ASC[S.cls].col, len = 10 + u*2.5, sw = Math.sin(t*4)*1.5;
    g.fillStyle = C; g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -19); g.lineTo(-9 - u - sw, -19 + len); g.lineTo(-1, -19 + len - 2); g.lineTo(3, -19); g.closePath(); g.fill(); g.stroke(); };
  const front = (g, S, t) => { const u = lv(S); if (!u) return; const C = ASC[S.cls].col, gold = '#f2c84b';
    if (u >= 2) { g.fillStyle = u >= 4 ? gold : '#8f979c'; g.strokeStyle = '#1d1a18'; g.lineWidth = 1; g.beginPath(); g.ellipse(-6, -18.5, 3.4, 2.2, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(6, -18.5, 3.4, 2.2, 0, 0, TAU); g.fill(); g.stroke(); }
    if (u >= 3) { g.globalAlpha = .18 + .08*Math.sin(t*5); g.fillStyle = gold; g.beginPath(); g.arc(-9, -11, 7 + u, 0, TAU); g.fill(); g.globalAlpha = 1; }
    if (u >= 4) { g.fillStyle = C; g.fillRect(-6, -8, 12, 1.8); }
    if (u >= 5) { g.fillStyle = gold; g.strokeStyle = '#1d1a18'; g.lineWidth = .8; g.beginPath(); g.moveTo(-5, -29); g.lineTo(-5, -32); g.lineTo(-2.5, -30.5); g.lineTo(0, -33.5); g.lineTo(2.5, -30.5); g.lineTo(5, -32); g.lineTo(5, -29); g.closePath(); g.fill(); g.stroke(); } };
  // ---- the moment: a short scene when a trade ascends (and once for saves that already earned it) ----
  let scene = null;
  const ascend = (S, n) => { const A = ASC[S.cls]; if (!A) return; n = Math.min(5, n == null ? lv(S) : n); S.asc = Math.max(S.asc | 0, n); scene = {t:0, cls:S.cls, n, from:A.n[n - 1], to:A.n[n], rule:A.rule[n], say:A.say[n]}; try { W.sh.save(); } catch (e) {} };
  const check = S => { if (!S || !ASC[S.cls] || scene) return; const u = lv(S); if (u > (S.asc | 0)) ascend(S, u); };   // a save that earned ascensions before this update: the scene, once
  const LEN = 5.2;
  const draw = (g, T, dt) => { const sh = W.sh; if (!sh) return; const S = sh.S(); check(S); if (!scene) return; scene.t += dt; const t = scene.t, VW = sh.VW, VH = sh.VH, F = sh.FONT; if (t >= LEN) { scene = null; return; }
    const a = Math.min(1, t/.4, (LEN - t)/.5); g.save(); g.globalAlpha = .82*a; g.fillStyle = '#1d1a18'; g.fillRect(0, 0, VW, VH); g.globalAlpha = a;
    const r = Math.min(1, t/1.1)*VW*.55; const gr = g.createRadialGradient(VW/2, VH*.46, 4, VW/2, VH*.46, Math.max(8, r)); gr.addColorStop(0, 'rgba(242,200,75,.9)'); gr.addColorStop(.35, 'rgba(242,200,75,.25)'); gr.addColorStop(1, 'rgba(242,200,75,0)'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.textAlign = 'center'; g.fillStyle = '#b9a88e'; g.font = '700 9px ' + F; g.fillText('YOUR TRADE ASCENDS', VW/2, VH*.22);
    if (t < 1.4) { g.fillStyle = '#efe6d6'; g.font = '800 14px ' + F; g.globalAlpha = a*Math.max(0, 1 - (t - .7)/.7); g.fillText(scene.from, VW/2, VH*.42); g.globalAlpha = a; }
    if (t >= 1.1) { const k = Math.min(1, (t - 1.1)/.5); g.fillStyle = '#f2c84b'; g.font = '900 ' + Math.round(14 + 8*k) + 'px ' + F; g.fillText(scene.to.toUpperCase(), VW/2, VH*.44); }
    if (t >= 2) { g.fillStyle = '#efe6d6'; g.font = '700 10px ' + F; g.fillText(scene.rule, VW/2, VH*.56); g.fillStyle = '#b9a88e'; g.font = 'italic 9px ' + F; g.fillText('“' + scene.say + '”', VW/2, VH*.65); }
    // the hero, bigger, with the new look
    g.save(); g.translate(VW/2, VH*.9); g.scale(1.8, 1.8); const fake = {cls:scene.cls, tier:[0, 3, 6, 9, 12, 13][scene.n]}; back(g, fake, T); W.art.lamp(g, T); W.art.person(g, scene.cls, T, false, 0); front(g, fake, T); g.restore();
    g.restore(); };
  // the character page line: what your trade does now
  const rules = S => { const A = ASC[S && S.cls]; if (!A) return []; const u = lv(S), out = []; for (let i = 1; i <= u; i++) out.push(A.rule[i]); return out; };
  const next = S => { const A = ASC[S && S.cls]; if (!A) return ''; const u = lv(S); if (u >= 5) return 'Fully ascended.'; const at = W.tiers.UP[u]; return 'Next ascension at ' + W.tiers.name(at) + ' (tier ' + at + '): ' + A.n[u + 1] + '.'; };
  W.asc = {ASC, lv, title, mod, hearts, onHit, onShot, back, front, ascend, check, draw, rules, next, state:() => scene, skip:() => { scene = null; }};
})();
