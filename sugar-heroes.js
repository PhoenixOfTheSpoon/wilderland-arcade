// Wilderland Arcade · SUGAR SIEGE · CHOOSE YOUR CHARACTER (sugar-heroes.js, build 25c). Jonah's request: Dec 7 chat ("CHOOSE YOUR CHARACTER WHEN A NEW WAVE STARTS").
// Four heroes. A card opens when a wave is about to start; the pick is stored in the run (R.hero) BEFORE the wave's snapshot, so a reload brings back the same hero
// and can never be used to swap. Runs saved before 25c have no R.hero: they are the Sugar Sorcerer.
// The SUGAR SORCERER is not touched at all: when R.hero is 'sorc' (or missing), sugar-siege.js runs its own old code and this file does nothing.
// EVERY NUMBER BELOW IS A PROPOSAL (Jonah has not chosen them). Damage to enemies goes through X.hurtE, the same path towers use; damage to the hero comes through hurtHero.
// Keys: J = strike (melee heroes), hold L = the Knight's shield. Both were free in Sugar Siege (in use: Space, K, P, Escape, Q, F, G, E, arrows, WASD). Touch: two round buttons, bottom right.
(() => {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}; if (SS.heroes) return;
  const TAU = Math.PI*2, INK = '#2a1420';
  const LIST = [
    {id:'sorc', n:'Sugar Sorcerer', kind:'RANGED', hp:2, sp:1, d:'A wand that never stops. Exactly as before.'},
    {id:'donut', n:'Donut Lord', kind:'RANGED', hp:2, sp:.9, cd:1.1, rng:150, splash:45, mul:.7, air:.5, d:'Lobs donuts that land and splash everything close. A little slow on his feet.'},
    {id:'knight', n:'Knight of the Gumdrop Order', kind:'MELEE', hp:4, sp:1, cd:.6, reach:46, arc:120, mul:2.2, block:.6, d:'J: a wide sweep in front. Hold L: a shield that stops most of a hit, at half speed.'},
    {id:'mau', n:'Royal Guard Mau Mau', kind:'MELEE', hp:5, sp:.95, cd:.8, reach:40, arc:140, mul:1.6, eatAt:.25, eatMax:60, belly:4, armor:.5, armorT:6, d:'J: a bite. Small, weak enemies are swallowed whole: a heart back and a few coins. A full belly is armour.'}];
  const BY = {}; LIST.forEach(h => { BY[h.id] = h; });
  const get = id => BY[id] || BY.sorc, custom = id => !!id && id != 'sorc' && !!BY[id], max = id => get(id).hp;
  let donuts = [], sweep = null, touch = {j:0, l:0}, btnJ = null, btnL = null, X = null;
  const keyDown = (X2, a, b) => { const k = X2.keys; return !!(k[a] || k[b]); };
  const shieldUp = (X2, H) => X2.R.hero == 'knight' && !H.dead && (keyDown(X2, 'l', 'L') || touch.l);
  const speed = (id, H, X2) => get(id).sp*(X2 && shieldUp(X2, H) ? .5 : 1);
  // damage coming IN: the Knight's shield and Mau Mau's full belly
  const guard = (H, d, X2) => { const R = X2.R; if (shieldUp(X2, H)) { d *= 1 - BY.knight.block; X2.fxText(H.x, H.y - 44, 'Blocked', '#5fc8ff'); } if (R.hero == 'mau' && (H.bellyT || 0) > 0) d *= 1 - BY.mau.armor; return d; };
  const inArc = (H, e, reach, deg) => { const dx = e.x - H.x, dy = e.y - H.y, d = Math.hypot(dx, dy); if (d > reach + (e.boss ? 14 : 6)) return false; let da = Math.atan2(dy, dx) - (H.face || 0); da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) <= deg/360*Math.PI || d < 14; };
  // turn to the nearest enemy in reach when striking, so a strike is never wasted on thin air right next to one
  const faceNear = (H, X2, reach) => { let best = null, bd = reach + 14; for (const e of X2.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - H.x, e.y - H.y); if (d < bd) { bd = d; best = e; } } if (best) H.face = Math.atan2(best.y - H.y, best.x - H.x); return best; };
  const strike = (H, X2) => { const R = X2.R, D = get(R.hero), W = X2.wandStats(), RCH = D.reach*W.rng/140; H.cd = D.cd*2.2/W.rate; /* 25f: Hero reach and Hero speed work for every hero */ faceNear(H, X2, RCH); sweep = {t:.18, a:H.face || 0, reach:RCH, arc:D.arc, id:R.hero}; X2.tone(R.hero == 'mau' ? 260 : 420, .05, 'square', .03);
    for (const e of X2.enemies.slice()) { if (e.dead || !inArc(H, e, RCH, D.arc)) continue;
      if (R.hero == 'mau' && e !== X2.boss && !e.mush && (X2.EN[e.k] ? X2.EN[e.k].hp : 999) <= D.eatMax && e.hp <= e.max*D.eatAt) { swallow(H, e, X2); continue; }
      X2.hurtE(e, W.dmg*D.mul, false, 'hero'); } };
  const swallow = (H, e, X2) => { const R = X2.R, D = BY.mau, base = X2.EN[e.k] ? X2.EN[e.k].hp : 20, coins = 2 + Math.floor(base/15); X2.killE(e, 'hero'); if (!e.dead) return;   /* something that gets back up (a Mushroom) is only bitten */
    R.coins += coins; H.hp = Math.min(D.hp, H.hp + 1); H.belly = (H.belly | 0) + 1; X2.fxText(H.x, H.y - 46, 'Gulp! +' + coins, '#e8862a'); X2.sfx('coin');
    if (H.belly >= D.belly) { H.belly = 0; H.bellyT = D.armorT; X2.say('SHIELD BELLY!', 2); X2.fxBurst(H.x, H.y - 10, 18, '#f0a030'); X2.sfx('win'); } };
  // called every frame for a hero that is not the Sorcerer
  const tick = (H, dt, X2) => { X = X2; const R = X2.R, D = get(R.hero); H.cd = (H.cd || 0) - dt; if (H.bellyT > 0) H.bellyT -= dt; if (sweep && (sweep.t -= dt) <= 0) sweep = null;
    if (R.hero == 'donut') { if (H.cd <= 0) { const WD = X2.wandStats(); let tg = null, bd = D.rng*WD.rng/140; for (const e of X2.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - H.x, e.y - H.y); if (d < bd) { bd = d; tg = e; } } if (tg) { H.cd = D.cd*2.2/WD.rate; H.aim = Math.atan2(tg.y - H.y, tg.x - H.x); donuts.push({x0:H.x, y0:H.y - 18, x1:tg.x, y1:tg.y, t:0}); X2.tone(520, .04, 'triangle', .02); } }
    } else if (H.cd <= 0 && (keyDown(X2, 'j', 'J') || touch.j) && !shieldUp(X2, H)) strike(H, X2);
    for (const q of donuts) { q.t += dt; if (q.t >= D.air || R.hero != 'donut') { q.done = 1; if (R.hero == 'donut') { const W = X2.wandStats(), S2 = BY.donut; X2.fxBurst(q.x1, q.y1, 10, '#ff8ab8'); for (const e of X2.enemies.slice()) if (!e.dead && Math.hypot(e.x - q.x1, e.y - q.y1) <= S2.splash) X2.hurtE(e, W.dmg*S2.mul, false, 'hero'); } } }
    if (donuts.length && donuts[0].done) donuts = donuts.filter(q => !q.done); };
  const reset = H => { donuts = []; sweep = null; if (H) { H.belly = 0; H.bellyT = 0; H.cd = 0; } };
  // ---------- art: thin lines, boxes before ovals, arms start inside the shoulder ----------
  const box = (g, x, y, w, h, fill, r) => { g.fillStyle = fill; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r || 2); else g.rect(x, y, w, h); g.fill(); g.stroke(); };
  const eyes = (g, x, y) => { g.fillStyle = INK; g.fillRect(x - 5, y, 2.5, 2.5); g.fillRect(x + 2.5, y, 2.5, 2.5); };
  const body = (g, id, H, t, pose) => { const step = pose ? 0 : Math.sin(H.walk || 0)*2.2, bob = pose ? 0 : Math.abs(Math.sin(H.walk || 0))*1.2; g.lineWidth = 1.5; g.strokeStyle = INK; g.lineJoin = 'round';
    if (id == 'donut') { box(g, -4 - step*.4, 4, 4, 7, '#6a3a1a'); box(g, 1 + step*.4, 4, 4, 7, '#6a3a1a'); box(g, -9, -8 - bob, 18, 14, '#8a4be0', 3); box(g, -12, -6 - bob, 4, 9, '#8a4be0'); box(g, 8, -6 - bob, 4, 9, '#8a4be0');
      g.fillStyle = '#d99a4a'; g.beginPath(); g.arc(0, -19 - bob, 10, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff8ab8'; g.beginPath(); g.arc(0, -20 - bob, 10, Math.PI, 0); g.lineTo(8, -17 - bob); g.lineTo(4, -19 - bob); g.lineTo(0, -16 - bob); g.lineTo(-4, -19 - bob); g.lineTo(-8, -17 - bob); g.closePath(); g.fill(); g.stroke(); eyes(g, 0, -17 - bob);
      g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(-6, -29 - bob); g.lineTo(-6, -35 - bob); g.lineTo(-3, -32 - bob); g.lineTo(0, -36 - bob); g.lineTo(3, -32 - bob); g.lineTo(6, -35 - bob); g.lineTo(6, -29 - bob); g.closePath(); g.fill(); g.stroke(); box(g, 11, -9 - bob, 7, 7, '#d99a4a', 3.5); }
    else if (id == 'knight') { box(g, -5 - step*.4, 4, 4, 7, '#7a8a9a'); box(g, 1 + step*.4, 4, 4, 7, '#7a8a9a'); box(g, -9, -9 - bob, 18, 15, '#b8c4d0', 2); box(g, -3, -6 - bob, 6, 6, '#e4588f', 3);
      box(g, -8, -23 - bob, 16, 14, '#b8c4d0', 2); g.fillStyle = INK; g.fillRect(-5, -18 - bob, 10, 3); g.fillStyle = '#6ad86a'; g.beginPath(); g.moveTo(-8, -23 - bob); g.quadraticCurveTo(0, -36 - bob, 8, -23 - bob); g.closePath(); g.fill(); g.stroke();
      box(g, 8, -8 - bob, 4, 8, '#b8c4d0'); box(g, 11, -22 - bob, 3, 18, '#e8e8f0'); box(g, 9, -5 - bob, 7, 2.5, '#F9BF01'); box(g, -14, -8 - bob, 6, 8, '#b8c4d0'); box(g, -20, -12 - bob - (H.shield ? 4 : 0), 9, 14, H.shield ? '#5fc8ff' : '#e4588f', 3); }
    else { const fat = (H.bellyT || 0) > 0 ? 2 : 0; box(g, -7 - step*.4, 5, 5, 6, '#e8862a'); box(g, 2 + step*.4, 5, 5, 6, '#e8862a'); box(g, -12 - fat, -9 - bob, 24 + fat*2, 17, '#f0a030', 6); box(g, -6, -3 - bob, 12, 9, '#fbe6c4', 4);
      g.beginPath(); g.moveTo(-8, -8 - bob); g.lineTo(-8, -3 - bob); g.moveTo(8, -8 - bob); g.lineTo(8, -3 - bob); g.stroke();
      box(g, -10, -25 - bob, 20, 16, '#f0a030', 5); g.fillStyle = '#f0a030'; g.beginPath(); g.moveTo(-10, -23 - bob); g.lineTo(-9, -31 - bob); g.lineTo(-3, -25 - bob); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(10, -23 - bob); g.lineTo(9, -31 - bob); g.lineTo(3, -25 - bob); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-3, -25 - bob); g.lineTo(-3, -22 - bob); g.moveTo(0, -25 - bob); g.lineTo(0, -21 - bob); g.moveTo(3, -25 - bob); g.lineTo(3, -22 - bob); g.stroke(); eyes(g, 0, -18 - bob); g.fillStyle = '#e4588f'; g.fillRect(-1.5, -14 - bob, 3, 2);
      box(g, -16 - fat, -7 - bob, 5, 9, '#f0a030', 2); box(g, 11 + fat, -7 - bob, 5, 9, '#f0a030', 2); box(g, 14 + fat, -30 - bob, 2.5, 34, '#8a6a44'); g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(11 + fat, -30 - bob); g.lineTo(15.2 + fat, -39 - bob); g.lineTo(19.5 + fat, -30 - bob); g.closePath(); g.fill(); g.stroke();
      if ((H.bellyT || 0) > 0) { g.strokeStyle = '#F9BF01'; g.lineWidth = 2; g.beginPath(); g.arc(0, -8, 22, 0, TAU); g.stroke(); } } };
  // on the map: faces left or right, a two-step walk, the strike arc, flying donuts
  const draw = (g, H, x, y, t, id, X2) => { H.shield = X2 ? shieldUp(X2, H) : 0; const left = Math.cos(H.face || 0) < -.2; if (!(SS.cast && SS.cast.hero(g, H, x, y, t, id))) { g.save(); g.translate(x, y); if (left) g.scale(-1, 1); body(g, id, H, t, false); g.restore(); }
    if (sweep && sweep.id == id) { g.strokeStyle = id == 'mau' ? 'rgba(240,160,48,.85)' : 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 6, sweep.reach - 4, sweep.a - sweep.arc/360*Math.PI, sweep.a + sweep.arc/360*Math.PI); g.stroke(); }
    for (const q of donuts) { const f = Math.min(1, q.t/BY.donut.air), dx = q.x0 + (q.x1 - q.x0)*f, dy = q.y0 + (q.y1 - q.y0)*f - Math.sin(f*Math.PI)*46; g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(q.x0 + (q.x1 - q.x0)*f - 5, q.y0 + (q.y1 - q.y0)*f + 16, 10, 3); g.lineWidth = 1.5; g.strokeStyle = INK; g.fillStyle = '#ff8ab8'; g.beginPath(); g.arc(dx, dy, 6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(dx, dy, 2, 0, TAU); g.fill(); }
    if (id == 'mau' && (H.belly | 0) > 0) { for (let k = 0; k < BY.mau.belly; k++) { g.fillStyle = k < H.belly ? '#e8862a' : 'rgba(0,0,0,.2)'; g.fillRect(x - 11 + k*6, y + 14, 4, 3); } } };
  const portrait = id => { const c = document.createElement('canvas'); c.width = 96; c.height = 96; Object.assign(c.style, {width:'64px', height:'64px', flex:'0 0 auto', background:'#ffe9f2', borderRadius:'10px'}); const g = c.getContext('2d'); g.translate(48, 66); g.scale(1.9, 1.9);
    if (id == 'sorc') { g.lineWidth = 1.5; g.strokeStyle = INK; box(g, -10, -6, 20, 15, '#5a1a7a', 2); box(g, -9, -22, 18, 17, '#ffffff', 3); eyes(g, 0, -15); g.fillStyle = '#3a0a5a'; g.beginPath(); g.moveTo(-13, -22); g.lineTo(13, -22); g.lineTo(3, -40); g.closePath(); g.fill(); g.stroke(); box(g, 9, -12, 12, 2.5, '#ff8ab8'); }
    else body(g, id, {walk:0, face:0}, 0, true); if (SS.cast) SS.cast.portrait(c, id); return c; };
  // ---------- the card that opens before a wave ----------
  const ui = (c, P) => { const E = (tag, st, ...kids) => { const n = document.createElement(tag); Object.assign(n.style, st || {}); kids.forEach(k => n.append(k)); return n; }; const cur = get(P.R.hero).id;
    c.append(E('div', {fontWeight:'900', fontSize:'20px', color:'#a0306a'}, P.only ? 'Choose your hero' : 'Who fights this wave?'), E('div', {fontSize:'12px', fontWeight:'700', margin:'2px 0 8px'}, 'Tap a hero, or press 1 to ' + LIST.length + '. Enter keeps ' + get(cur).n + '. You can change before any wave with the Hero button at the bottom.'));
    const wide = window.innerWidth > 760, grid = E('div', wide ? {display:'grid', gridTemplateColumns:'1fr 1fr', columnGap:'10px'} : {}); if (wide) c.style.maxWidth = '900px'; c.append(grid);   /* 41f: eight heroes, two columns where there is room */
    LIST.forEach((h, i) => { const row = E('div', {display:'flex', gap:'10px', alignItems:'center', padding:'8px', margin:'6px 0', borderRadius:'12px', cursor:'pointer', background:h.id == cur ? '#ffd0e2' : '#fff', boxShadow:h.id == cur ? '0 0 0 3px #e4588f' : '0 0 0 2px #f0c8d8'},
        SS.heroes.portrait(h.id), E('div', {flex:'1 1 auto', minWidth:'0'}, E('div', {fontWeight:'900', fontSize:'15px'}, (i + 1) + '. ' + h.n), E('div', {fontSize:'11px', fontWeight:'800', color:h.kind == 'MELEE' ? '#b0661a' : '#5a3ab0'}, (h.role || h.kind) + ' · ' + h.hp + ' hearts'), E('div', {fontSize:'12px', fontWeight:'600'}, h.d)));
      row.onclick = e => { e.stopPropagation(); P.pick(h.id); }; grid.append(row); });
    const same = E('button', {fontFamily:'inherit', fontWeight:'900', fontSize:'15px', border:'none', borderRadius:'999px', padding:'10px 18px', cursor:'pointer', background:'#e4588f', color:'#fff', marginTop:'6px'}, 'Same hero: ' + get(cur).n); same.onclick = e => { e.stopPropagation(); P.pick(cur); };
    const back = E('button', {fontFamily:'inherit', fontWeight:'800', fontSize:'13px', border:'none', borderRadius:'999px', padding:'10px 14px', cursor:'pointer', background:'#b08a9e', color:'#fff', margin:'6px 0 0 8px'}, 'Not yet'); back.onclick = e => { e.stopPropagation(); P.cancel(); }; c.append(same, back); };
  const key = (k, P) => { if (k.length == 1 && k >= '1' && k <= String(LIST.length)) { P.pick(LIST[+k - 1].id); return true; } if (k == 'Enter' || k == ' ') { P.pick(get(P.R.hero).id); return true; } return false; };
  // ---------- touch buttons for melee heroes (bottom right; hidden for ranged heroes and outside a level) ----------
  const mkBtn = (label, right, bottom, size, on, off) => { const b = document.createElement('button'); b.textContent = label; Object.assign(b.style, {position:'fixed', right:right + 'px', bottom:bottom + 'px', width:size + 'px', height:size + 'px', borderRadius:'50%', border:'3px solid #fff', background:'rgba(228,88,143,.82)', color:'#fff', fontFamily:'inherit', fontWeight:'900', fontSize:'13px', zIndex:'99400', touchAction:'none', userSelect:'none', WebkitUserSelect:'none', cursor:'pointer', padding:'0'});
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); on(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, e => { e.stopPropagation(); off(); })); document.body.appendChild(b); return b; };
  const buttons = X2 => { const show = !!(X2 && X2.scr == 'play' && X2.R && custom(X2.R.hero) && get(X2.R.hero).kind == 'MELEE' && !X2.watching), kn = show && X2.R.hero == 'knight';
    if (show && !btnJ) btnJ = mkBtn('Strike', 14, 84, 72, () => { touch.j = 1; }, () => { touch.j = 0; }); if (!show && btnJ) { btnJ.remove(); btnJ = null; touch.j = 0; }
    if (kn && !btnL) btnL = mkBtn('Shield', 94, 84, 56, () => { touch.l = 1; }, () => { touch.l = 0; }); if (!kn && btnL) { btnL.remove(); btnL = null; touch.l = 0; } };
  SS.heroes = {LIST, BY, get, custom, max, speed, guard, tick, reset, draw, portrait, ui, key, buttons, _dbg:() => ({get donuts() { return donuts; }, touch, strike, swallow, inArc, shieldUp})};
})();
