// Wilderland Arcade · BOUNCE UP: SKYWARD skill trees (bounce-rpg-skills.js): 20 skills for each of the 4 classes, in 3 branches (7 + 7 + 6). Data and pure functions only.
// The first skill of each branch is an ABILITY (keys J K L / the three round buttons); the rest are passives that add small numbers. All numbers are proposals.
// learn() needs a skill point and the skill before it in the branch. respec() gives every point back for coins. A class change gives every point back for free.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const FX = {stompMul:['stomp damage', 100, '%'], hearts:['heart', 1, ''], dodgeCd:['s dodge cooldown', 1, ''], coinLuck:['bonus coin chance', 100, '%'], energy:['energy', 1, ''], crit:['crit chance', 100, '%'], comboWin:['combo time', 100, '%'], flyMul:['damage to flyers', 100, '%'], regen:['energy a second', 1, ''], jump:['jump height', 100, '%'], air:['air steering', 100, '%']};
const fxText = e => Object.keys(e).map(k => { const f = FX[k], v = Math.round(e[k]*f[1]*100)/100; return (v > 0 ? '+' : '') + v + f[2] + ' ' + f[0] + (k == 'hearts' && v > 1 ? 's' : ''); }).join(', ');
const AB = (n, d, cost, cd) => ({n, d, cost, cd, active:1}), P = (n, e) => ({n, e});
const RAW = {
  stomper:{b:['Weight', 'Belly', 'Spring'], t:[
    [AB('Ground Slam', 'Plunge straight down. A hit does 2.5 stomps and shakes enemies nearby.', 25, 6), P('Heavy Feet', {stompMul:.05}), P('Heavier Feet', {stompMul:.05}), P('Thick Skin', {hearts:1}), P('Follow Through', {crit:.02}), P('Anvil', {stompMul:.08}), P('Landslide', {stompMul:.1})],
    [AB('Iron Belly', 'For 3 seconds, hits hurt half as much.', 30, 14), P('Breakfast', {hearts:1}), P('Second Breakfast', {hearts:1}), P('Deep Breath', {energy:10}), P('Stubborn', {dodgeCd:-.1}), P('Lunch', {hearts:1}), P('Unbothered', {energy:15})],
    [AB('Big Bounce', 'A spring jump from thin air.', 20, 5), P('Good Knees', {jump:.02}), P('Better Knees', {jump:.02}), P('Wind Up', {regen:1}), P('Pocket Change', {coinLuck:.03}), P('Launch', {jump:.03})]]},
  skydancer:{b:['Speed', 'Rhythm', 'Feathers'], t:[
    [AB('Air Dash', 'A dash that hurts what it passes through.', 20, 4), P('Light Feet', {air:.04}), P('Lighter Feet', {air:.04}), P('Quick Turn', {dodgeCd:-.1}), P('Sharp Toes', {crit:.02}), P('Quicker Turn', {dodgeCd:-.15}), P('Blur', {crit:.03})],
    [AB('Updraft Twirl', 'A small extra jump in the air.', 15, 3), P('Rhythm', {comboWin:.2}), P('Tempo', {comboWin:.2}), P('Encore', {stompMul:.04}), P('Breath', {energy:10}), P('Crescendo', {comboWin:.3}), P('Finale', {stompMul:.08})],
    [AB('Feather Fall', 'Fall slowly for 3 seconds, steering freely.', 20, 10), P('Hollow Bones', {jump:.02}), P('Tailwind', {regen:1}), P('Soft Landing', {hearts:1}), P('Loose Change', {coinLuck:.03}), P('Float', {jump:.03})]]},
  windcaller:{b:['Gusts', 'Storms', 'Updrafts'], t:[
    [AB('Gust', 'A blast of wind ahead of you. Flyers hate it.', 20, 3), P('Strong Lungs', {energy:10}), P('Stronger Lungs', {energy:10}), P('Crosswind', {flyMul:.1}), P('Headwind', {flyMul:.1}), P('Gale', {stompMul:.06}), P('Storm Voice', {flyMul:.2})],
    [AB('Whirl', 'Hits everything close to you.', 30, 7), P('Draft', {regen:1}), P('Breeze', {regen:1}), P('Eye of It', {crit:.02}), P('Windbreak', {hearts:1}), P('Squall', {stompMul:.06}), P('Cyclone', {crit:.03})],
    [AB('Lift', 'Ride a column of wind upward for a second.', 25, 8), P('Kite Sense', {air:.04}), P('Thermals', {jump:.02}), P('Second Wind', {dodgeCd:-.1}), P('Found Coin', {coinLuck:.03}), P('High Air', {jump:.03})]]},
  tinkerer:{b:['Springs', 'Balloons', 'Helpers'], t:[
    [AB('Spring Trap', 'Drops a spring cloud under you for 6 seconds.', 20, 6), P('Spare Springs', {jump:.02}), P('Oiled Hinges', {dodgeCd:-.1}), P('Tight Coils', {stompMul:.05}), P('Toolbelt', {energy:10}), P('Recoil', {stompMul:.06}), P('Overwound', {jump:.03})],
    [AB('Balloon Bomb', 'A balloon that floats up and pops.', 30, 8), P('Short Fuse', {crit:.02}), P('Bigger Balloon', {stompMul:.05}), P('Padding', {hearts:1}), P('Batteries', {energy:15}), P('Loud Pop', {crit:.03}), P('Very Loud Pop', {stompMul:.08})],
    [AB('Helper Drone', 'A small drone pecks the nearest enemy for 12 seconds.', 40, 20), P('Coin Sorter', {coinLuck:.04}), P('Magnet Fingers', {coinLuck:.04}), P('Charger', {regen:1}), P('Bubble Wrap', {hearts:1}), P('Tip Jar', {coinLuck:.05})]]}};
const TREE = {}, BY = {};
for (const c of Object.keys(RAW)) { TREE[c] = []; RAW[c].t.forEach((br, b) => br.forEach((q, r) => { const id = c.slice(0, 2) + '_' + 'abc'[b] + (r + 1), sk = {id, cls:c, n:q.n, branch:b, bn:RAW[c].b[b], row:r, need:r ? c.slice(0, 2) + '_' + 'abc'[b] + r : null, kind:q.active ? 'active' : 'passive', d:q.active ? q.d : fxText(q.e), e:q.e || null, slot:q.active ? b + 1 : 0, cost:q.cost || 0, cd:q.cd || 0}; TREE[c].push(sk); BY[id] = sk; })); }
const ZERO = () => { const o = {}; for (const k of Object.keys(FX)) o[k] = 0; return o; };
const bonus = s => { const o = ZERO(); if (!s || !s.sk || !s.cls) return o; for (const id of Object.keys(s.sk)) { const q = BY[id]; if (q && q.cls == s.cls && q.e) for (const k of Object.keys(q.e)) o[k] += q.e[k]; } return o; };
const knows = (s, id) => !!(s && s.sk && s.sk[id] && BY[id] && BY[id].cls == s.cls);
const canLearn = (s, id) => { const q = BY[id]; return !!(q && s.cls == q.cls && !knows(s, id) && s.sp >= 1 && (!q.need || knows(s, q.need))); };
const learn = (s, id) => { if (!canLearn(s, id)) return false; s.sk = s.sk || {}; s.sk[id] = 1; s.sp--; return true; };
const spent = s => s && s.sk ? Object.keys(s.sk).filter(id => BY[id]).length : 0;
const refund = s => { const n = spent(s); s.sp = (s.sp | 0) + n; s.sk = {}; return n; };
const respecCost = s => Math.ceil(200*s.lvl/10);
const respec = s => { const c = respecCost(s); if (!spent(s) || s.coins < c) return false; s.coins -= c; refund(s); return true; };
const ability = (s, slot) => { if (!s.cls) return null; const q = TREE[s.cls].find(o => o.slot == slot); return q && knows(s, q.id) ? q : null; };
A.bounceSkills = {TREE, BY, FX, bonus, knows, canLearn, learn, spent, refund, respecCost, respec, ability, branches:c => RAW[c] ? RAW[c].b : []};
})();
