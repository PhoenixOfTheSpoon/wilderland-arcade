// 30c: THE WILDS trade ascensions (the-wilds-ascend.js): names, powers at each growth, a Diamond save gets its 2 ascensions once, hearts cap, the scene.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms); await W(4000); const key0 = await E(app + '.profKey()');
 const slot = (cls, tier, lvl, grit) => ({v:1, lvl:lvl || 30, xp:0, pts:0, st:{grit:grit || 5, edge:10, pace:10, wits:10}, cls, hp:8, flask:2, cin:500, at:{a:'halt', k:'spawn'}, seen:{start:1}, abil:{}, dogN:0, tier, glow:0, t:5});
 await E('localStorage.setItem("wl-wilds-v1:" + ' + JSON.stringify(key0) + ', ' + JSON.stringify(JSON.stringify({v:1, cur:0, slots:[slot('warrior', 8), slot('archer', 0), slot('tank', 13, 80, 30)]})) + ')');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openWilds()'); await W(2500);
 let r = await E('WLWilds._dbg().SV.slots.map(s => WLWilds.asc.title(s))'); ok('names on the save slots: a Diamond Warrior is Ironhand, a tier-0 Archer is Archer, an Electric Tank is The Mountain That Walks', r.join() == 'Ironhand,Archer,The Mountain That Walks', r);
 r = await E('(()=>{ const A = WLWilds.asc.ASC; return Object.keys(A).map(k => A[k].n.length + ":" + A[k].rule.length); })()'); ok('6 names per trade, a rule for each of the 5 ascensions', r.every(x => x == '6:6'), r);
 // the Diamond save: 2 ascensions, given once with the scene
 await p.keyboard.press('Enter'); await W(800);
 r = await E('(()=>{ const s = WLWilds.asc.state(), S = WLWilds._dbg().S; return {scene:s && {to:s.to, n:s.n, rule:s.rule}, asc:S.asc, tier:S.tier, lvl:S.lvl}; })()');
 ok('a Diamond save (2 growths) gets its ascensions the first time it loads, with the scene: IRONHAND', r.scene && r.scene.to == 'Ironhand' && r.scene.n == 2 && r.asc == 2 && r.tier == 8 && r.lvl == 30, r);
 await W(5800); r = await E('!!WLWilds.asc.state()'); ok('the scene ends by itself after about 5 seconds', r === false, r);
 r = await E('(()=>{ const S = WLWilds._dbg().S, a = WLWilds.tiers.atk(S); return {dmg:+a.dmg.toFixed(2), reach:a.reach, around:a.around, tierX:+WLWilds.tiers.dmg(S).toFixed(3)}; })()');
 ok('Ironhand hits much harder: (3 + 2) x 1.35^2 = 9.11 (was 5), reach 50, Round Cut hits behind; Diamond tier damage x1.85 (was x1.4)', r.dmg == 9.11 && r.reach == 50 && r.around == 1 && r.tierX == 1.851, r);
 // powers per trade per ascension
 r = await E(`(()=>{ const T = WLWilds.tiers, out = {}; for (const c of ['warrior', 'archer', 'tank', 'mage']) { out[c] = [0, 3, 6, 9, 12, 13].map(t => { const a = T.atk({cls:c, tier:t}); return [+a.dmg.toFixed(1), a.multi || 1, a.pierce || 0, a.chain || 0, a.burst || 0, a.stun || 0, a.around || 0, +a.cd.toFixed(3)].join('/'); }); } return out; })()`);
 ok('Archer: two arrows at the first ascension, three at the fourth, pierces everything at the fifth', r.archer[1].split('/')[1] == '2' && r.archer[4].split('/')[1] == '3' && +r.archer[5].split('/')[2] >= 7, r.archer);
 ok('Mage: chain at the first, burst at the third, chain of 4 at the fifth', r.mage[1].split('/')[3] == '1' && r.mage[3].split('/')[4] == '34' && r.mage[5].split('/')[3] == '4', r.mage);
 ok('Tank: Shield Bash stun from the first, Quake (all around) from the third', r.tank[1].split('/')[5] == '0.8' && r.tank[3].split('/')[6] == '1', r.tank);
 ok('every trade: damage grows by about x1.35 at each ascension (x4.5 at the fifth)', ['warrior', 'archer', 'tank', 'mage'].every(c => { const d = r[c].map(x => +x.split('/')[0]); return d[5]/d[0] > 4.5; }), Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.map(x => x.split('/')[0])])));
 r = await E(`(()=>{ const sh = WLWilds.sh; return {tank13:sh.maxHp({st:{grit:40}, cls:'tank', tier:13}), tank0:sh.maxHp({st:{grit:5}, cls:'tank', tier:0}), war9:sh.maxHp({st:{grit:5}, cls:'warrior', tier:9})}; })()`);
 ok('hearts still stop at 20 (an Electric Tank with Grit 40); a Warrior gets one more heart at the third ascension', r.tank13 == 20 && r.war9 == 5 + 5 + 1 + 1, r);   /* 5 + Grit 5 + Warrior 1 + Iron Skin 1 */
 // the rules in play
 r = await E(`(()=>{ const A = WLWilds.asc, e = {x:100, y:200}, b = {x:100, y:200, boss:1}; A.onHit(e, {stun:.8, knock:26}, 1); A.onHit(b, {stun:.8, knock:26}, 1); return {e, b}; })()`); ok('Shield Bash stuns and Heavy Edge throws back; a boss is never stunned', r.e.stun == .8 && r.e.x == 126 && !r.b.stun && r.b.x == 100, r);
 r = await E(`(()=>{ const A = WLWilds.asc, shots = [], hits = []; const s = {vx:260, vy:0, d:10, hit:{1:1}, chain:1, burst:34, mage:1}, e = {i:1, x:100, y:200}, near = {i:2, x:120, y:200}, far = {i:3, x:220, y:200}; A.onShot(s, e, [e, near, far], shots, (o, d) => hits.push([o.i, d])); return {shots:shots.map(x => ({chain:x.chain, d:x.d})), hits}; })()`);
 ok('a Mage bolt bursts (half damage on the enemy next to it) and chains a new bolt to the nearest other enemy', r.hits.length == 1 && r.hits[0][0] == 2 && r.hits[0][1] == 5 && r.shots.length == 1 && r.shots[0].chain == 0 && r.shots[0].d == 8, r);
 // a growth in play: the scene, the name, saved
 r = await E(`(()=>{ const S = WLWilds._dbg().S; S.tier = 9; WLWilds.asc.ascend(S); const s = WLWilds.asc.state(); return {to:s.to, asc:S.asc}; })()`); ok('reaching Lowpre (tier 9) a Warrior becomes WARBREAKER', r.to == 'Warbreaker' && r.asc == 3, r);
 await W(5800);
 // reload: no second scene
 await E('WLWilds._dbg().leave ? WLWilds._dbg().leave() : 0'); await W(500);
 r = await E('(()=>{ const raw = JSON.parse(localStorage.getItem("wl-wilds-v1:" + ' + JSON.stringify(key0) + ')); return raw.slots[0].asc; })()'); ok('the ascensions are saved with the walk (asc 3)', r == 3, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
