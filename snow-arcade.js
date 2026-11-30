// Wilderland Arcade · Snow Kingdom · THE ARCADE TENT (snow-arcade.js)
// Everything from Snowball Showdown's outside menu, reachable without leaving the Kingdom: the red tent at Camp Cocoa (press E)
// or key 6 anywhere outside raids. Endless Waves / Boss Rush / Daily Challenge start from here (the Kingdom saves first),
// Upgrades are bought here with ice crystals, and Loadout / Class open as usual. The outside menu still works; all progress is shared.
// snow-world calls A.snowArcadeTent(C) → {things, open, key}. C.X.arc comes from games-more3 (modes, upgrades, saved-game info).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
A.snowArcadeTent = C => { const arc = C.X.arc; if (!arc) return null;
  const go = k => { C.save(); C.closePanel(); C.leave(); arc.start(k); };
  const ups = () => ({title:'🧊 Upgrades', sub:'You have ' + A.fmt(arc.cr()) + ' ice crystals (earned in every Snowball game). They last forever.',
    rows:[{e:'◀', n:'Back to the Arcade Tent', d:'', btn:'Back', ok:true, fn:open}, ...arc.ups().map(u => { const maxed = u.max != null && u.lv >= u.max; return {e:'🧊', n:u.n + ' · level ' + u.lv + (u.max != null ? ' / ' + u.max : ''), d:u.d, btn:maxed ? 'MAX' : A.fmt(u.cost) + ' 🧊', ok:!maxed && arc.cr() >= u.cost, fn:() => { if (arc.buy(u.k)) { A.sfx && A.sfx('coin'); C.refresh(); } else A.sfx && A.sfx('bad'); }}; })]});
  const build = () => { const sv = arc.saved(); return {title:'🎪 The Arcade Tent', sub:'All of Snowball Showdown, right here. Best wave ' + arc.best() + ' · 🧊 ' + A.fmt(arc.cr()) + ' ice crystals. The Kingdom is saved before a game starts.',
    rows:[...(sv ? [{e:'▶', n:'Continue your saved game', d:'You left a Snowball game part-way through', btn:'Continue', ok:true, fn:() => go(null)}] : arc.modes().map(([k, n, d]) => ({e:n.split(' ')[0], n:n.split(' ').slice(1).join(' '), d, btn:'Play', ok:true, fn:() => go(k)}))),
      {e:'🧊', n:'Upgrades', d:'Permanent upgrades for every Snowball game and the Kingdom', btn:'Open', ok:true, fn:() => C.openPanel(ups)},
      {e:'🎒', n:'Loadout & gear', d:'Also on U', btn:'Open', ok:true, fn:() => { C.closePanel(); C.X.openTab('loadout'); }},
      {e:'🎽', n:'Class & skills', d:'Also on X', btn:'Open', ok:true, fn:() => { C.closePanel(); C.X.openTab('class'); }}]}; };
  function open() { if (C.busy()) { C.say('Finish the fight first, then visit the Arcade Tent', 2.4); return; } C.openPanel(build); }
  return {open, things:L => { L.push({x:C.TENT.x, y:C.TENT.y + 26, n:'Arcade Tent', f:open}); }, key:k => { if (k == '6') { open(); return true; } return false; }}; };
})();
