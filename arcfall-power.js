// Wilderland Arcade · ARCFALL KINGDOM part 5 (arcfall-power.js): the long upgrade list of the shrines, and the smith's anvil (gear +1 to +10 for coins and ore).
// Jonah, Dec 22 2026: "we also need many more upgrades" · all four kinds, "all the hotkeys for fun abilities", a longer shrine list, smiths with coins and ore, maxed after a long time.
// 43h: the nine special moves on hotkeys are gone, the class moves (arcfall-class.js) took their place and their coins were given back.
// Save: S.up gets the keys below (missing = 0), S.ore, S.gl {gear id: plus level}
(function () {
'use strict';
const D = window.WLArcData; if (!D) return;
const C = (b, e) => l => Math.round(b*Math.pow(1 + l, e || 1.35)/5)*5;
// g: tab (0 fighting, 1 staying alive, 2 exploring) · f: what one level adds to the summed gear effects
const U = D.UPS = [
  {k:'crit', g:0, ic:'star-pendant', n:'Lucky hits', d:'Chance that a hit is a critical hit', max:10, cost:C(36), f:{crit:.03}},
  {k:'critx', g:0, ic:'fire-ruby', n:'Hard lucky hits', d:'Critical hits do more damage', max:8, cost:C(40), f:{critx:.2}},
  {k:'charge', g:0, ic:'storm-sabre', n:'Quick charge', d:'The sword charges faster', max:8, cost:C(34), f:{quick:.08}},
  {k:'spin', g:0, ic:'shadow-scythe', n:'Mighty spin', d:'Fully charged swings do more damage', max:8, cost:C(42), f:{spin:.16}},
  {k:'pull', g:0, ic:'yew-longbow', n:'Quick pull', d:'The bow is ready faster', max:8, cost:C(34), f:{draw:.08}},
  {k:'range', g:0, ic:'hunter-bow', n:'Far shot', d:'Arrows fly further', max:6, cost:C(28), f:{range:.08}},
  {k:'block', g:1, ic:'chain-mail', n:'Shield arm', d:'Chance to block a hit completely', max:10, cost:C(40), f:{block:.03}},
  {k:'heal', g:1, ic:'heart-locket', n:'Healing', d:'Slowly heals you', max:8, cost:C(46), f:{heal:1}},
  {k:'potion', g:1, ic:'potion-red', n:'Strong potions', d:'Red potions give more hearts', max:6, cost:C(36), f:{pot:2}},
  {k:'dlen', g:1, ic:'swift-boots', n:'Long dash', d:'Dash further', max:6, cost:C(34), f:{dashlen:.08}},
  {k:'dcd', g:1, ic:'travel-cloak', n:'Ready dash', d:'Dash again sooner', max:7, cost:C(34), f:{dash:.06}},
  {k:'dash2', g:1, ic:'shadow-cloak', n:'Second dash', d:'Dash two times in a row', max:1, cost:() => 1500, f:{dash2:1}},
  {k:'phase', g:1, ic:'moon-charm', n:'Phase dash', d:'Dash through trees, rocks, tents and houses. Not through water, the castle wall or dungeon walls', max:1, cost:() => 3000, f:{phase:1}},
  {k:'speed', g:2, ic:'swift-boots', n:'Light feet', d:'Walk faster', max:10, cost:C(38), f:{spd:.02}},
  {k:'greed', g:2, ic:'coin-bag', n:'Gold nose', d:'More coins from enemies and chests', max:10, cost:C(44), f:{coin:.06}},
  {k:'pullc', g:2, ic:'magnet-ring', n:'Coin magnet', d:'Coins fly to you from further away', max:6, cost:C(24), f:{magnet:.3}},
  {k:'luck', g:2, ic:'lucky-clover', n:'Good luck', d:'More ore, more potions and more gear in chests', max:10, cost:C(42), f:{luck:.04}}];
U.forEach(u => { if (u.fx) u.ic = 'fx:' + u.fx; });
// 41c: levels in the second half of an upgrade count double, so the dear ones are worth it. Worked out from the saved level.
const EFF = (u, l) => l + (u.max > 1 ? Math.max(0, l - Math.ceil(u.max/2)) : 0);
D.parts.push(X => { const {$, P, TS, TAU, say, puff, toast, clamp, angDiff} = X, S = X.S; S.ore = S.ore | 0; S.gl = S.gl || {}; const G = D.GEAR, lv = k => S.up[k] | 0; let healT = 0;
  // ---------- pictures ----------
  D.upIcon = (n, s) => { if (!n.startsWith('fx:')) return D.icon(n, s); const c = document.createElement('canvas'); c.width = c.height = 72; c.style.width = c.style.height = s + 'px'; const i = D.FX2.indexOf(n.slice(3)), go = k => { const im = X.img('fx2'); if (im) c.getContext('2d').drawImage(im, (i % 2*4 + 1)*128, (i >> 1)*128, 128, 128, 0, 0, 72, 72); else if (k < 60) setTimeout(() => go(k + 1), 120); }; go(0); return c; };
  // ---------- numbers ----------
  D.heroUp = o => { for (const u of U) if (u.f) for (const f in u.f) o[f] = (o[f] || 0) + u.f[f]*EFF(u, lv(u.k)); o.dash = Math.min(.7, o.dash || 0); };
  const plus = id => S.gl[id] | 0; D.plus = id => plus(id) ? ' +' + plus(id) : '';
  D.gearUp = (o, id, q) => { const n = plus(id); if (!n) return; if (q.t == 'sword') o.sword = (o.sword || 0) + n; else if (q.t == 'bow') o.bow = (o.bow || 0) + n; else if (q.t == 'armour') { o.hp = (o.hp || 0) + n; o.guard = (o.guard || 0) + n*.015; } else if (q.t == 'cloak') { o.hp = (o.hp || 0) + Math.ceil(n/2); o.guard = (o.guard || 0) + n*.008; } else for (const f in q.f) if (typeof q.f[f] == 'number' && f != 'alsoFire' && f != 'alsoIce' && f != 'phoenix' && f != 'compass') o[f] = o[f] + q.f[f]*n*.12; ['hp', 'sword', 'bow', 'quiver', 'moon'].forEach(f => { if (o[f]) o[f] = Math.round(o[f]); }); };
  const healS = h => 34*Math.pow(.83, h);
  // what a level does, in numbers, for the shrine's list
  D.upNow = u => u.k == 'heal' ? l => 'half a heart every ' + Math.round(healS(EFF(u, l))) + ' s' : u.k == 'potion' ? l => 4 + EFF(u, l) + ' hearts' : u.k == 'dash2' || u.k == 'phase' ? null : u.k == 'spin' ? l => Math.round((2.4 + u.f.spin*EFF(u, l))*100) + '% damage' : u.f ? l => Math.round(Object.values(u.f)[0]*EFF(u, l)*100) + '%' : null;
  // ---------- the anvil ----------
  const price = id => { const n = plus(id), q = G[id], w = 1 + ((q.f.sword || 0) + (q.f.bow || 0))*.18 + (q.f.hp || 0)*.06; return [Math.round(45*w*Math.pow(1 + n, 1.35)/5)*5, 1 + n + (n > 5 ? n - 5 : 0)]; };
  const gets = id => { const q = G[id], n = plus(id); return q.t == 'sword' || q.t == 'bow' ? '+1 damage, and your upgrades make it more' : q.t == 'armour' ? 'half a heart more, blocks a bit more' : q.t == 'cloak' ? (n % 2 ? 'blocks a bit more' : 'half a heart more, blocks a bit more') : Object.keys(q.f).some(f => typeof q.f[f] == 'number' && !['alsoFire', 'alsoIce', 'phoenix', 'compass'].includes(f)) ? '12% stronger' : ''; };
  D.forge = p => { const box = D.el('div'), ids = S.own.filter(i => gets(i)).sort((a, b) => (Object.values(S.eq).includes(b) ? 1 : 0) - (Object.values(S.eq).includes(a) ? 1 : 0)); if (!ids.length) box.append(D.el('p', '', 'Bring me a sword, a bow, armour or a charm first.')); for (const id of ids) { const ch = D.CHAIN[id]; if (!ch || S.own.includes(ch[0])) continue; const [to, o, c] = ch, r = D.el('div', 'row'), t = D.el('div', '', G[id].n + ' → ' + G[to].n); r.dataset.chain = to; r.style.cssText = 'border:2px solid var(--gold);border-radius:12px;padding:8px;margin:6px 0'; t.append(D.el('small', '', G[to].d + (plus(id) ? '. Keeps its +' + plus(id) : ''))); const b = D.el('button', '', c.toLocaleString('en-US') + ' coins, ' + o + ' ore'); b.disabled = S.coins < c || S.ore < o; b.onclick = () => { if (S.coins < c || S.ore < o || S.own.includes(to)) return; S.coins -= c; S.ore -= o; S.gl[to] = Math.max(plus(to), plus(id)); const on = S.eq.sword == id; D.give(to, 1); if (on) S.eq.sword = to; D.recalc(); X.save(); X.fx.push({f2:'level-up', x:P.x, y:P.y, D:200, t:0, life:1}); X.toast(G[to].n, 'The smith made it out of your ' + G[id].n); D.forge(p); }; r.append(D.icon(to, 44), t, b); box.append(r); }
    for (const id of ids.filter(i => !D.CHAIN[i] || !S.own.includes(D.CHAIN[i][0]))) { const n = plus(id), [c, o] = price(id), r = D.el('div', 'row'), t = D.el('div', '', G[id].n + D.plus(id) + (Object.values(S.eq).includes(id) ? '  (worn)' : '')); t.append(D.el('small', '', n >= 10 ? 'As strong as it gets' : 'Next: ' + gets(id))); const b = D.el('button', '', n >= 10 ? 'Full' : c + ' coins, ' + o + ' ore'); b.disabled = n >= 10 || S.coins < c || S.ore < o; b.onclick = () => { if (S.coins < c || S.ore < o || plus(id) >= 10) return; S.coins -= c; S.ore -= o; S.gl[id] = plus(id) + 1; D.recalc(); X.save(); X.fx.push({f2:'level-up', x:P.x, y:P.y, D:130, t:0, life:.7}); D.forge(p); }; r.append(D.icon(id, 44), t, b); box.append(r); }
    D.card(p, ['You have ' + S.coins + ' coins and ' + S.ore + ' ore.', 'Golems, gargoyles, strong monsters and chests have ore.'], [['Goodbye', D.shut, 1]], box); };
  const ore = (n, x, y) => { S.ore += n; say('+' + n + ' ore', x, y - 34, '#cfd8e8'); X.fx.push({icn:'ore', x, y:y - 16, t:0, life:1}); };
  const crit = (e, d) => { const g = X.gear; if (e.hp > 0 && g.crit && Math.random() < g.crit) { say('Critical!', e.x, e.y - e.r - 22, '#ff9f43'); X.hurtE(e, Math.max(1, Math.round(d*(.6 + (g.critx || 0)))), Math.atan2(e.y - P.y, e.x - P.x), 90); } };
  return { upgraded() { D.recalc(); },
    swordHit(e, sw) { crit(e, sw.dmg); }, arrowHit(e, s) { crit(e, s.dmg); },
    hurt() { const b = X.gear.block; if (b && Math.random() < b) { P.inv = .6; say('Blocked!', P.x, P.y - 30, '#cfd8e8'); puff(P.x, P.y, '#e8eef5', 8); return true; } },
    kill(e) { if (e.adm) return; const L = X.gear.luck || 0, big = e.k == 'golem' || e.k == 'gargoyle', ch = e.boss ? 1 : big ? .4 : e.legend ? 1 : e.tr >= 3 ? .07 + e.tr*.02 : .025; if (Math.random() < ch + L*.5) ore(e.boss ? 4 + Math.round(e.tier) : e.legend ? 5 : e.tr >= 4 ? 2 : 1, e.x, e.y); },
    chest(c) { ore((c && c.id >= 100 ? 2 : 1) + (Math.random() < .3 + (X.gear.luck || 0)*2 ? 1 : 0), P.x, P.y); }, dgChest(b) { ore(b ? 5 : 2, P.x, P.y); },
    tick(dt) { const h = X.gear.heal; if (h && P.hp < X.maxHp()) { healT += dt; if (healT > healS(h)) { healT = 0; P.hp++; } } }}; });
})();
