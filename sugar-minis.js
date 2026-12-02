// Wilderland Arcade · SUGAR SIEGE mini-bosses (sugar-minis.js, 23t). Every level without a big boss now ends with one of these on its last wave.
// Each one: hp / sp / r, at most one old ability flag (dash, pound, bolt, warp, puddle, roll + tank, shield, armor) and its OWN special attack:
// ex = {n:name, ev:seconds between}, zone(B, c) = the red circles (c.Z(circles, warn seconds, {hd hero dmg, td troop dmg, bd building dmg, jam / jamR})).
// Their art is in sugar-minis-art.js. Names used here are new: don't reuse them for other things.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, TAU = Math.PI*2;
const toward = (B, H, k, step) => { const a = Math.atan2(H.y - B.y, H.x - B.x); return {x:B.x + Math.cos(a)*k*step, y:B.y + Math.sin(a)*k*step}; };
const ring = (B, n, rad, r, spin) => { const z = []; for (let k = 0; k < n; k++) { const a = (spin || 0) + k*TAU/n; z.push({x:B.x + Math.cos(a)*rad, y:B.y + Math.sin(a)*rad, r}); } return z; };
const M = (n, o) => Object.assign({mini:1, k:o.k, n}, o);
SS.MINI = {
  1:M('Pea Pod Sergeant', {k:'pea', hp:200, sp:36, r:13, ex:{n:'Pea Volley', ev:6}, zone:(B, c) => c.H ? c.Z([1, 2, 3].map(k => Object.assign(toward(B, c.H, k, 42), {r:20})), 1.1, {hd:1, td:10}) : null}),
  2:M('Corn Cob Captain', {k:'corn', hp:280, sp:32, r:14, ex:{n:'Kernel Pop', ev:7}, zone:B => null}),
  4:M('Onion Knight', {k:'onion', hp:520, sp:30, r:15, armor:.2, ex:{n:'Teary Fog', ev:7}, zone:(B, c) => c.Z([{x:B.x, y:B.y, r:105}], 1.2, {td:12, jamR:1})}),
  5:M('Leek Lancer', {k:'leek', hp:600, sp:34, r:14, dash:1, ex:{n:'Leek Lance', ev:7}, zone:(B, c) => c.H ? c.Z([1, 2, 3, 4].map(k => Object.assign(toward(B, c.H, k, 34), {r:18})), 1, {hd:1, td:18}) : null}),
  7:M('Cool Cucumber', {k:'cucumber', hp:820, sp:30, r:16, ex:{n:'Cucumber Chill', ev:7}, zone:(B, c) => { const z = c.live.slice(0, 3).map(q => c.at(q, 32)); if (c.H) z.push(c.at(c.H, 32)); return c.Z(z, 1, {hd:1, td:20}); }}),
  8:M('Potato Bruiser', {k:'potato', hp:1050, sp:22, r:19, pound:1, armor:.25, ex:{n:'Mash Slam', ev:8}, zone:(B, c) => c.Z([{x:B.x, y:B.y, r:85}], 1.1, {hd:1, td:30, bd:20})}),
  10:M('Mushroom Mystic', {k:'mushroom', hp:1150, sp:26, r:16, warp:1, ex:{n:'Spore Burst', ev:7}, zone:(B, c) => c.H ? c.Z([0, 1, 2].map(k => ({x:c.H.x + Math.cos(k*2.1 + B.t)*40, y:c.H.y + Math.sin(k*2.1 + B.t)*40, r:28})), 1.1, {hd:1, td:16}) : null}),
  11:M('Zucchini Ranger', {k:'zucchini', hp:1300, sp:28, r:16, bolt:1, ex:{n:'Zucchini Barrage', ev:8}, zone:(B, c) => c.blds.length ? c.Z(c.blds.slice(0, 2).map(c.sp), 1.1, {bd:35}) : c.H ? c.Z([c.at(c.H, 40)], 1.1, {hd:1, td:20}) : null}),
  13:M('Hot Pepper', {k:'pepper', hp:1600, sp:34, r:16, dash:1, ex:{n:'Fire Breath', ev:7}, zone:(B, c) => c.H ? c.Z([1, 2, 3].map(k => Object.assign(toward(B, c.H, k, 38), {r:14 + k*8})), 1, {hd:1, td:22, bd:15}) : null}),
  14:M('Green Bean Bandit', {k:'bean', hp:1700, sp:38, r:15, ex:{n:'Bean Sprout Trap', ev:6}, zone:(B, c) => { const z = []; if (c.H) z.push(c.at(c.H, 36)); c.live.slice(0, 2).forEach(q => z.push(c.at(q, 30))); return c.Z(z, .9, {hd:1, td:20}); }}),
  16:M('Garlic Guard', {k:'garlic', hp:2300, sp:22, r:19, armor:.3, ex:{n:'Stink Ring', ev:8}, zone:B => null}),
  17:M('Turnip Tyrant', {k:'turnip', hp:2500, sp:24, r:19, puddle:1, ex:{n:'Root Quake', ev:8}, zone:(B, c) => c.blds.length ? c.Z(c.blds.slice(0, 4).map(c.sp), 1.2, {bd:30}) : c.Z([{x:B.x, y:B.y, r:95}], 1.2, {hd:1, td:24})}),
  19:M('Parsnip Prowler', {k:'parsnip', hp:2800, sp:36, r:17, dash:1, ex:{n:'Parsnip Spin', ev:6}, zone:(B, c) => c.Z([{x:B.x, y:B.y, r:80}], .9, {hd:1, td:26})}),
  20:M('Iceberg Lettuce', {k:'iceberg', hp:3200, sp:20, r:22, roll:1, tank:1, armor:.3, ex:{n:'Iceberg Crash', ev:8}, zone:(B, c) => c.H ? c.Z([c.at(c.H, 62)], 1.3, {hd:2, td:30, bd:25}) : null}),
  22:M('Asparagus Archer', {k:'asparagus', hp:3400, sp:30, r:16, bolt:1, ex:{n:'Spear Rain', ev:6}, zone:(B, c) => { const z = c.live.slice(0, 4).map(q => c.at(q, 26)); if (c.H) z.push(c.at(c.H, 30)); return c.Z(z, 1, {hd:1, td:24}); }}),
  23:M('Swiss Chard Champion', {k:'chard', hp:4200, sp:26, r:21, shield:.35, ex:{n:'Chard Cyclone', ev:7}, zone:B => null})};
// the ring attacks spin a little each time, so a safe spot is never the same twice
SS.MINI[2].zone = (B, c) => c.Z(ring(B, 6, 62, 22, B.t), 1, {hd:1, td:16});
SS.MINI[16].zone = (B, c) => c.Z(ring(B, 7, 72, 24, B.t*.7), 1.1, {hd:1, td:20, jam:2});
SS.MINI[23].zone = (B, c) => c.Z(ring(B, 5, 55, 26, B.t).concat(c.blds.slice(0, 2).map(c.sp)), 1.1, {hd:1, td:26, bd:30});
})();
