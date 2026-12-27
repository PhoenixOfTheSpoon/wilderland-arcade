// Wilderland Arcade · ARCFALL KINGDOM part 13 (arcfall-reaper.js, 46o): the last move of the Grim Reaper, Beyond the veil (Jonah, Dec 27: "the Heaven's Smiter's final ability can clear an entire room with one move and the
// reapers final one should be even BETTER THEN THAT"). His choices, all of them: he turns into Death (8 seconds, nothing hurts him, huge swings), a massive scythe falls on the strongest enemy in the room, every normal enemy
// on the screen is reaped, the fallen fight for him 10 seconds, and every kill gives time back. Bosses and rivals (T7 to T10) are not reaped: they take the scythe, and a boss keeps its armour (arcfall-hard.js), so a boss fight stays about a minute.
// All pictures are Jonah's own art: m/grim-reaper (the skull ring), g/swords3 (the Reaper's Scythe), c/fx-soul. The other moves of the Necro are in arcfall-class.js. Rivals still use the old version of this move (the parts in arcfall-evo-data.js).
(function () {
'use strict';
const D = window.WLArcData; if (!D || !D.EVO) return; const TAU = Math.PI*2, LIFE = 8.6, FALL = .75, WAVE = .5, BACK = 1, MAXBACK = 40, GHOSTS = 12;
D.parts.push(X => { const {P, say, clamp} = X, K = D.CK; let V = null; if (!K) return {};
  const vis = e => e.hp > 0 && e.st != 'hide' && !e.friend && Math.abs(e.x - P.x) < X.VW/2/X.ZOOM + 30 && Math.abs(e.y - P.y) < X.VH/2/X.ZOOM + 30, big = e => e.boss || e.rv || e.tri;
  const strongest = () => { let b = null; for (const e of X.enemies) if (vis(e)) { D.amp(e, 1); if (!b || !!big(e) > !!big(b) || (!!big(e) == !!big(b) && e.max > b.max)) b = e; } return b; };
  D.veil = (e, lv) => { V = {t:0, lv, d:K.base()*26*(1 + .14*(lv - 1)), aim:strongest(), wave:-1, x:P.x, y:P.y, got:0, back:0, n:0}; if (D.movePlay) D.movePlay({id:'grim-reaper', on:P, s:280, d:LIFE, al:.6}); say('Beyond the veil!', P.x, P.y - 58, '#9fe0ff'); X.shake = 6; return true; };
  const s0 = D.evoStop; D.evoStop = () => { V = null; if (s0) s0(); }; D.veilDbg = () => V;
  // a fallen enemy gets up again as a ghost, with its own picture (the helpers of arcfall-evo.js)
  const raise = e => { if (!V || V.n >= GHOSTS || !D.evoDbg) return; const h = D.evoDbg().helpers; if (h.length > 17) return; V.n++; h.push({f:{e:D.EVO['grim-reaper'], p:{o:'help', life:10, sheet:e.k + '-t' + Math.min(6, e.tr || 1), size:Math.min(120, e.r*6), col:'#6ac8ff', ghost:1, fly:1, n:1}, d:K.base()*1.7, i:0, t:0, list:[]}, x:e.x, y:e.y, a:0, t:0, life:10, cd:.4, k:h.length, r:10, hx:Math.cos(V.n*2.4)*(125 + V.n % 3*28), hy:Math.sin(V.n*2.4)*(110 + V.n % 3*24)}); };
  const near = D.evoHero; D.evoHero = g => { if (V) { g.scale(1.55, 1.55); g.translate(0, -6 + Math.sin(X.T*4)*3); } return near ? near(g) : false; };   /* Death: the hero in his own clothes, half as big again, floating */
  return { start() { V = null; }, fell() { V = null; }, fall() { if (V) V = null; },
    kill(e) { if (!V || e.friend) return; V.got++; if (!big(e)) raise(e); if (V.back < MAXBACK) { V.back += BACK; const cd = K.cd(); if (cd['e:grim-reaper'] > 16 - V.t) cd['e:grim-reaper'] = Math.max(16 - V.t, cd['e:grim-reaper'] - BACK);   /* never before 16 seconds have gone by, or he would be Death for ever */ } },
    swing(sw) { if (!V) return; sw.rad *= 1.6; sw.arc = Math.min(TAU, sw.arc*1.3); sw.dmg = Math.round(sw.dmg*(X.bossE ? 1.3 : 2.2));   /* a boss fight stays a boss fight */ P.swCd *= .75; X.fx.push({ring:1, x:P.x, y:P.y, r:sw.rad, t:0, life:.22, col:'#6ac8ff'}); },
    tick(dt) { if (!V) return; const t0 = V.t; V.t += dt; P.inv = Math.max(P.inv, .15); if (V.aim && V.aim.hp > 0 && V.t < FALL) { V.x = V.aim.x; V.y = V.aim.y; } else if (!V.aim && V.t < FALL) { V.x = P.x + Math.cos(P.face)*130; V.y = P.y + Math.sin(P.face)*130; }
      if (t0 < FALL && V.t >= FALL) { X.shake = 16; X.fx.push({ring:1, x:V.x, y:V.y, r:170, t:0, life:.45, col:'#9fe0ff'}); if (D.pop) D.pop('shock', V.x, V.y, 330, '#6ac8ff'); const e = V.aim; if (e && e.hp > 0) { X.hurtE(e, Math.round(V.d*(e.boss ? .9 : 2)), -Math.PI/2, 0); if (e.boss) e.frz = Math.max(e.frz || 0, 2); } V.wave = 0; }
      if (V.wave >= 0 && V.wave < WAVE) { V.wave += dt; const R = V.wave/WAVE*Math.hypot(X.VW, X.VH)/X.ZOOM; for (const e of X.enemies) { if (big(e) || !vis(e) || Math.hypot(e.x - V.x, e.y - V.y) > R) continue; D.amp(e, 1); X.hurtE(e, e.hp + 9, Math.atan2(e.y - V.y, e.x - V.x), 120); } if (V.wave >= WAVE) for (const e of X.enemies) if ((e.rv || e.tri) && vis(e)) X.hurtE(e, Math.round(V.d*.5), 0, 0); }
      if (V.t >= LIFE) { if (V.got) say(V.got + ' reaped', P.x, P.y - 58, '#9fe0ff'); V = null; } },
    drawOver() { if (!V) return; const g = X.g, u = V.t/FALL; g.save();
      if (V.t < LIFE) { const al = .2*Math.min(1, V.t*3, (LIFE - V.t)*2); g.fillStyle = 'rgba(8,14,40,' + al + ')'; g.fillRect(P.x - X.VW, P.y - X.VH, X.VW*2, X.VH*2); }
      if (V.wave >= 0 && V.wave < WAVE) { const R = V.wave/WAVE*Math.hypot(X.VW, X.VH)/X.ZOOM; for (const [c, w] of [['rgba(60,150,255,.5)', 34], ['rgba(190,240,255,.9)', 9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(V.x, V.y, R, 0, TAU); g.stroke(); } }
      // the scythe: it swings down out of the sky and stays a moment
      const im = X.img('g/swords3'), al = V.t < FALL ? Math.min(1, u*2) : clamp(1 - (V.t - FALL - .35)/.35, 0, 1); if (im && al > 0) { const q = Math.min(1, u), z = q*q, S = 470; g.globalAlpha = al; g.translate(V.x + 60, V.y + 150 - (1 - z)*130); g.rotate(1.25 - z*1.7); g.shadowColor = '#6ac8ff'; g.shadowBlur = 26; g.drawImage(im, 2*192, 2*256, 192, 256, -S*.375, -S*.92, S*.75, S); }
      g.restore(); }}; });
})();
