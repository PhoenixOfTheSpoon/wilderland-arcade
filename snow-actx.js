// Wilderland Arcade · Snow Kingdom · ACT X "THE BIG BITE" · THE FULL ACT (snow-actx.js) — A.snowActXFull
// Spec: specs/act-x-full.md. Load BEFORE snow-um-ending.js (which binds it). Starts when the teaser is done (W.um.ax.s >= 6).
// THIS FILE SO FAR: THE HUNGER (the bar, the food, the moods, the bites) and CHAPTER 1 "Nowhere Else to Feed Him". Chapters 2 to 8 are not built yet.
// Save: W.um.ax2 {ch, s, fed, target, stage, sat, inv:{b, c, p, s}, bites:[], rec:{}}.
//  - DUMPLING'S HUNGER BAR: fed / target, drawn across 3 zigzag rows (his fight-6 bar, as a joke). When it is nearly full (95%) the target JUMPS:
//    ×1000 the first time, ×100 every time after; the bar shrinks to nothing and comes back empty ("Appetizer."). Numbers print as K, M, B, then e-notation.
//  - FOOD: three crops grow round the Heartland (snow berries 1, ice cabbages 3, frost potatoes 5); they regrow. COOKING COMBO: one of each in the Great
//    Cauldron at Camp Cocoa makes a Tundra Stew worth (1+3+5) ×3 = 27. Everything you bring leads the whole kingdom's drive, so one unit of your food
//    counts as target/60 on the bar: every stage is about 60 units of your own work however big the number has become.
//  - MOODS from his fullness (sat 0-100): Fed 75+, Peckish 50+, Hungry 25+, STARVING below. Fullness only drops while a chapter is being played
//    (never offline, never with a panel or a scene open). At 0 he takes a BITE out of a landmark: a named place with nobody in it, listed at the cauldron.
//    A bite is a record and a drawing only: no chest, waystone, keep, quest or person is moved or removed by this file. Every bite comes back in the finale.
// Lore: Dumpling is a leopard gecko, side view, lying flat, never standing. He is not evil, he is hungry. Nobody is ever shown eaten.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const FOOD = {b:['Snow berries', 1, '#c0392b'], c:['Ice cabbage', 3, '#8fd6c0'], p:['Frost potato', 5, '#b08a5a'], s:['Tundra Stew', 27, '#c9803a']};
const LAND = ['the old watchtower on the north road (empty for years)', 'the little bridge by the mill pond', 'a stand of pines nobody had named', 'the empty shepherd’s hut on the hill', 'the milestone outside Camp Cocoa'];
const POT = [47.5, 88.6], PANTRY = [52.6, 82.6], LIES = [92, 91], NODES = 12, REGROW = 75, UNITS = 60, DROP = 6;
let X = null, grown = {}, jumpT = -99, clock = 0, pcN = null, CHS = {}, feastM = 1, potK = 'camp';
const S = () => { const U = X.U; U.ax2 = U.ax2 || {ch:1, s:0, fed:0, target:50, stage:0, sat:80, inv:{}, bites:[]}; const s = U.ax2; s.inv = s.inv || {}; s.bites = s.bites || []; return s; };
const on = () => !!(X && X.fin && X.fin.s >= 8 && X.U.ax && X.U.ax.s >= 6);
const big = n => { n = +n || 0; if (n < 1e3) return String(Math.round(n)); for (const [v, u] of [[1e12, null], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (n >= v) { if (!u) { const e = Math.floor(Math.log10(n)); return (n/Math.pow(10, e)).toFixed(2) + 'e' + e; } const q = n/v; return (q >= 100 ? q.toFixed(0) : q >= 10 ? q.toFixed(1) : q.toFixed(2)) + u; } return String(n); };
const mood = () => { const v = S().sat; return v >= 75 ? ['Fed', 'happy, slow sleepy blinks'] : v >= 50 ? ['Peckish', 'tapping his claws'] : v >= 25 ? ['Hungry', 'staring at the mountains'] : ['STARVING', 'looking at the nearest landmark']; };
const units = () => { const i = S().inv; return Object.keys(FOOD).reduce((a, k) => a + (i[k] | 0)*FOOD[k][1], 0); };
const cm = () => CHS[S().ch] || null, c2 = () => !!cm(), need = () => c2() ? cm().need() : UNITS;   /* cm(): the module of the chapter being played (2, 3, …); chapter 1 lives in this file */
const nextMod = () => { const s = S(); if (s.ch == 1) return s.s == 2 ? CHS[2] || null : null; const m = cm(); return m && m.done && m.done() ? CHS[s.ch + 1] || null : null; };
const live = () => on() && (c2() ? (cm().live() || !!nextMod()) : S().ch == 1 && (S().s < 2 || !!nextMod())), drive = () => on() && (c2() ? cm().drive() : S().ch == 1 && S().s == 1);
const P = a => ({x:a[0]*X.TS, y:a[1]*X.TS});
const nodes = () => { if (pcN) return pcN; const C = X.C, TS = X.TS, f = P([50.5, 86.2]), good = (x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!C.open(x + a, y + b)) return false; return true; }; const L = [];
  for (let i = 0; i < NODES; i++) { const an = i/NODES*TAU + .3, r = 15 + (i % 3)*3.5, x0 = Math.round(f.x/TS + Math.cos(an)*r), y0 = Math.round(f.y/TS + Math.sin(an)*r); let q = null; for (let rr = 0; rr <= 8 && !q; rr++) for (let b = -rr; b <= rr && !q; b++) for (let a = -rr; a <= rr && !q; a++) if (Math.max(Math.abs(a), Math.abs(b)) == rr && good(x0 + a, y0 + b)) q = {x:(x0 + a + .5)*TS, y:(y0 + b + .5)*TS}; if (q) L.push({...q, k:'bcp'[i % 3], i}); }
  return pcN = L; };
const ripe = n => !(grown[n.i] > clock);
const pick = n => { if (!ripe(n)) return; const s = S(); s.inv[n.k] = (s.inv[n.k] | 0) + 1; grown[n.i] = clock + REGROW; A.sfx && A.sfx('coin'); X.C.say('+1 ' + FOOD[n.k][0] + ' · your basket is worth ' + units() + ' food', 2); X.C.save(); };
const cook = () => { const i = S().inv; if (!(i.b > 0 && i.c > 0 && i.p > 0)) return false; i.b--; i.c--; i.p--; i.s = (i.s | 0) + 1; S().rec = S().rec || {}; S().rec.stew = 1; A.sfx && A.sfx('coin'); X.C.say('Tundra Stew! One of each is worth 9 apart and 27 together', 2.6); X.C.save(); return true; };
let jumpMsg = ''; const jump = (mult, msg) => { const s = S(); s.target = s.target*mult; s.fed = 0; s.stage++; jumpT = clock; jumpMsg = msg || 'Dumpling: “Appetizer.”  Now he needs '; try { A.DL && A.DL.sound && A.DL.sound('std', {vol:.7}); } catch (e) {} };
const feed = () => { const s = S(), u0 = units(), u = u0*feastM; if (!drive() || u0 <= 0) return 0; feastM = 1; if (c2()) cm().fed(u, potK); const add = u*s.target/need(); s.fed += add; s.sat = Math.min(100, s.sat + u*1.5); s.inv = {}; A.sfx && A.sfx('coin'); X.C.say('Dumpling eats ' + big(add) + ' food in one gulp. ' + big(s.fed) + ' / ' + big(s.target), 3.2); if (s.fed >= s.target*.95) (c2() ? cm().full() : full()); else X.C.save(); return add; };
const full = () => { const s = S(); X.scene([
  [...X.NAR, 'The last cartload goes in. Dumpling chews twice, out of politeness. The whole kingdom holds its breath.', ''],
  [...['Dumpling', 'dump'], 'Appetizer.', ''],
  [...['Dumpling', 'dump'], 'Still need a hundred times more.', ''],
  [...X.BAU, '...A hundred times. Very well. Then we shall need every village in the kingdom. Send word. ALL of them.', ''],
  [...X.NAR, 'CHAPTER 1 is done: “Nowhere Else to Feed Him”. You learned the Tundra Stew. Bau Bau is already sending riders to the villages: find him by the Great Cauldron.', '']],
  () => { jump(100); s.s = 2; s.sat = 100; X.C.give({frost:1500, xp:1500}); X.C.save(); A.sfx && A.sfx('win'); }, P(POT)); };
const pantry = () => X.scene([
  [...X.NAR, 'Dumpling has come down from the cliff. He is lying across the hills east of Camp Cocoa with his chin on the road, and the road has gone quiet about it.', ''],
  [...X.BAU, 'We have food! The royal pantry is the finest in the kingdom!', ''],
  [...X.NAR, 'Royal Guard Mau Mau is standing very straight in front of the pantry with both paws behind his back. Something behind his back is crinkling.', ''],
  [...X.NAR, 'Dumpling looks at the pantry. He licks his eyeball.', ''],
  [...['Dumpling', 'dump'], 'I need approximately… one thousand times more.', ''],
  [...X.NAR, 'Then he eats the pantry. And the shelves. And, after a moment’s thought, the pantry door.', ''],
  [...['Royal Guard Mau Mau', 'mau'], 'He did not get the snacks behind my back. I would like that written down.', ''],
  [...X.BAU, 'A food drive, then. Across the whole Heartland. Keeper: berries, cabbages, potatoes, anything that grows. Bring it to the Great Cauldron by the fire.', '']],
  () => { const s = S(); s.fed = s.target; jump(1000); s.s = 1; s.sat = 70; X.C.save(); X.C.say('Act X: ' + goal(), 4); }, P(PANTRY));
const biteNow = () => { const s = S(); if (s.bites.length >= LAND.length) { s.sat = 30; return null; } const i = s.bites.length; s.bites.push(i); s.sat = 45; A.sfx && A.sfx('bad'); try { A.DL && A.DL.sound && A.DL.sound('std', {vol:.8}); } catch (e) {} X.C.say('Dumpling takes a BITE out of ' + LAND[i] + '. Nobody was in it. It will come back at the end of the act. Feed him!', 6); X.C.save(); return i; };
const goal = () => { const s = S(); if (nextMod()) return nextMod().startGoal; if (c2()) return cm().goal(); if (s.ch == 1 && s.s == 0) return 'Dumpling has come down to Camp Cocoa. Bau Bau is opening the royal pantry'; if (s.ch == 1 && s.s == 1) return 'THE FOOD DRIVE: pick crops round the Heartland and bring them to the Great Cauldron (' + big(s.fed) + ' / ' + big(s.target) + ')'; return ''; };
const openPot = k => { potK = k || 'camp'; X.C.openPanel(() => { const s = S(), i = s.inv, m = mood(); return {title:potK == 'camp' ? 'The Great Cauldron' : 'Village cauldron', sub:'Dumpling is ' + m[0] + ' (' + m[1] + '). Fed ' + big(s.fed) + ' of ' + big(s.target) + '. One unit of your food counts as ' + big(s.target/need()) + ': the whole kingdom follows your lead.',
  rows:[...Object.keys(FOOD).filter(k => c2() || ['b', 'c', 'p', 's'].includes(k) || i[k] > 0).map(k => ({e:'·', n:FOOD[k][0] + ' × ' + (i[k] | 0), d:'worth ' + FOOD[k][1] + ' each'})),
    {e:'◆', n:'Cook a Tundra Stew', d:'1 berries + 1 cabbage + 1 potato (9) become one stew (27)', btn:'Cook', ok:i.b > 0 && i.c > 0 && i.p > 0, fn:() => { cook(); }},
    {e:'▶', n:'Feed Dumpling everything in the basket', d:'Basket: ' + units() + ' food' + (feastM > 1 ? ' ×1.5 (feast)' : '') + ' = ' + big(units()*feastM*s.target/need()) + ' on his bar', btn:'Feed', ok:drive() && units() > 0, fn:() => { X.C.closePanel(); feed(); }},
    ...(c2() ? cm().potRows(potK) : []),
    ...(s.bites.length ? [{e:'□', n:'Bitten so far (' + s.bites.length + ')', d:s.bites.map(b => LAND[b]).join('; ') + '. All of it comes back at the end of the act'}] : [])]}; }); };
// ---- art ----
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const crop = (g, k, ok) => { g.globalAlpha = ok ? 1 : .35; g.fillStyle = '#3f7a3a'; dot(g, -6, 2, 7); dot(g, 6, 2, 7); dot(g, 0, -3, 8); if (ok) { g.fillStyle = FOOD[k][2]; if (k == 'b') { dot(g, -5, -2, 3.2); dot(g, 4, 1, 3.2); dot(g, 0, -7, 3.2); } else if (k == 'c') { dot(g, 0, -2, 7); g.strokeStyle = '#4f9a88'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -2, 4, 0, TAU); g.stroke(); } else { g.beginPath(); g.ellipse(-3, 3, 6, 4, .3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(5, 5, 4.5, 3.2, -.2, 0, TAU); g.fill(); } } g.globalAlpha = 1; };
const pot = (g, t) => { g.fillStyle = 'rgba(20,16,12,.2)'; g.beginPath(); g.ellipse(0, 16, 44, 10, 0, 0, TAU); g.fill(); g.fillStyle = '#3a3a44'; g.strokeStyle = '#1c1c22'; g.lineWidth = 3; g.beginPath(); g.moveTo(-36, -14); g.quadraticCurveTo(-42, 18, 0, 20); g.quadraticCurveTo(42, 18, 36, -14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c9803a'; g.beginPath(); g.ellipse(0, -14, 36, 9, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 3; i++) dot(g, -14 + i*14 + Math.sin(t*2 + i)*3, -26 - ((t*14 + i*9) % 22), 4 - ((t*14 + i*9) % 22)/8); g.fillStyle = '#6b4a2a'; g.fillRect(-46, 14, 10, 6); g.fillRect(36, 14, 10, 6); };
const drawWorld = (g, t) => { if (!on()) return; clock = t; const C = X.C, s = S();
  { const a = P(LIES); if (C.onScreen(a.x, a.y, 520) && A.snowActX && A.snowActX.gecko) { g.save(); g.translate(a.x, a.y); g.scale(1.5, 1.5); A.snowActX.gecko(g, t, 1); g.restore(); } }   // Dumpling, lying across the hills east of camp
  { const a = P(POT); if (C.onScreen(a.x, a.y, 120)) { g.save(); g.translate(a.x, a.y); pot(g, t); g.restore(); } }
  if (c2()) cm().drawWorld(g, t); if (CHS[7] && CHS[8] && S().ch == 8 && CHS[8].cave()) CHS[7].drawCave(g, t);
  if (drive()) for (const n of nodes()) { if (!C.onScreen(n.x, n.y, 60)) continue; g.save(); g.translate(n.x, n.y); crop(g, n.k, ripe(n)); g.restore(); } };
const drawScreen = (g, t, VW, VH, hidden) => { if (!on() || hidden) return; const s = S(); if (!(s.ch >= 2 || s.s >= 1)) return; const dj = t - jumpT, show = drive() || (dj >= 0 && dj < 6); if (!show) return;
  const W0 = Math.min(VW - 60, 460), k = dj >= 0 && dj < 1.2 ? Math.max(.04, 1 - dj/1.2*.96) : dj >= 1.2 && dj < 2.2 ? .04 + (dj - 1.2)*.96 : 1, w = W0*k, x = VW/2 - w/2, y = 74, rh = 9*Math.max(.3, k), fr = dj >= 0 && dj < 1.2 ? 1 : Math.max(0, Math.min(1, s.fed/s.target));
  g.save(); for (let r = 0; r < 3; r++) { const yy = y + r*(rh + 3), lo = r/3, f = Math.max(0, Math.min(1, (fr - lo)*3)); g.fillStyle = 'rgba(20,24,44,.8)'; g.fillRect(x - 2, yy - 2, w + 4, rh + 4); g.fillStyle = '#3a3f58'; g.fillRect(x, yy, w, rh); g.fillStyle = r == 0 ? '#F9BF01' : r == 1 ? '#f29a2e' : '#e8663a'; if (r % 2 == 0) g.fillRect(x, yy, w*f, rh); else g.fillRect(x + w*(1 - f), yy, w*f, rh); }
  g.textAlign = 'center'; g.font = '800 12px ' + (A.font || 'sans-serif'); g.lineWidth = 3; g.strokeStyle = 'rgba(20,24,44,.9)'; const m = mood(), tx = dj >= 0 && dj < 3.4 ? jumpMsg + big(s.target) : 'DUMPLING’S HUNGER · ' + big(s.fed) + ' / ' + big(s.target) + ' · ' + m[0]; g.strokeText(tx, VW/2, y + 3*(rh + 3) + 13); g.fillStyle = m[0] == 'STARVING' ? '#ff8a7a' : '#fff'; g.fillText(tx, VW/2, y + 3*(rh + 3) + 13); g.textAlign = 'left'; g.restore(); };
const tick = (dt, busy) => { if (!on()) return; if (c2()) cm().tick(dt, busy); if (!drive() || busy || (c2() && cm().running && cm().running())) return; const s = S(); s.sat = Math.max(0, s.sat - Math.min(dt, .1)/DROP); if (s.sat <= 0) biteNow(); };
const things = L => { if (!on()) return; const s = S();
  if (s.ch == 1 && s.s == 0) { const a = P(PANTRY); L.push({x:a.x, y:a.y, n:'❕ The royal pantry', f:pantry}); }
  if (nextMod()) { const a = P(POT), nm = nextMod(); L.push({x:a.x - 50, y:a.y + 30, n:nm.startName, f:nm.intro}); }
  if (s.ch >= 2 || s.s >= 1) { const a = P(POT); L.push({x:a.x, y:a.y + 30, n:'The Great Cauldron', f:() => openPot('camp')}); }
  if (c2()) cm().things(L, openPot);
  if (drive()) for (const n of nodes()) if (ripe(n)) L.push({x:n.x, y:n.y, n:'Pick ' + FOOD[n.k][0].toLowerCase(), f:() => pick(n)}); };
const target = () => { if (!live()) return null; const s = S(), T = a => ({x:a.x, y:a.y, n:'📜'}); if (nextMod()) return T(P(POT)); if (c2()) return cm().target(); if (s.s == 0) return T(P(PANTRY)); if (units() >= 20) return T(P(POT)); const p = X.p; let best = null, bd = 1e9; for (const n of nodes()) { if (!ripe(n)) continue; const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < bd) { bd = d; best = n; } } return best ? T(best) : T(P(POT)); };
A.snowActXFull = {erased:(tx, ty) => { if (!on()) return false; const m = cm(); return !!(m && m.erased && m.erased(tx, ty)); }, bind:ctx => { X = ctx; const api = {FOOD, S, units, big, jump, P, biteNow, potArt:pot, X:() => X, mod:n => CHS[n] || null, feastNext:m => { if (m > 1) feastM = m; }}; for (const [n, f] of [[2, A.snowActXCh2], [3, A.snowActXCh3], [4, A.snowActXCh4], [5, A.snowActXCh5], [6, A.snowActXCh6], [7, A.snowActXCh7], [8, A.snowActXCh8]]) if (f && !CHS[n]) { try { CHS[n] = f(api); } catch (e) { console.error('[act x] chapter ' + n, e); } } }, on, live, goal:() => on() ? goal() : '', things, target, tick, drawWorld, drawScreen, big,
  row:() => { if (!on()) return null; if (c2()) { const r = cm().row(); if (nextMod()) r.d = 'Chapter ' + S().ch + ' of 8 done · chapter ' + (S().ch + 1) + ': talk to Bau Bau at the Great Cauldron'; return r; } const s = S(); return {e:s.ch > 1 || s.s >= 2 ? '▶' : '▶', n:'ACT X · THE BIG BITE', d:s.s >= 2 ? (CHS[2] ? 'Chapter 1 of 8 done · chapter 2: talk to Bau Bau at the Great Cauldron' : 'Chapter 1 of 8 done · chapter 2 is still being cooked') : 'Chapter 1 of 8 · “Nowhere Else to Feed Him” · fed ' + big(s.fed) + ' / ' + big(s.target)}; },
  adm:{ch2:(k, a, b) => CHS[2] ? CHS[2].adm[k](a, b) : null, ch3:(k, a, b) => CHS[3] ? CHS[3].adm[k](a, b) : null, ch4:(k, a, b) => CHS[4] ? CHS[4].adm[k](a, b) : null, ch5:(k, a, b) => CHS[5] ? CHS[5].adm[k](a, b) : null, ch6:(k, a, b) => CHS[6] ? CHS[6].adm[k](a, b) : null, ch7:(k, a, b) => CHS[7] ? CHS[7].adm[k](a, b) : null, ch8:(k, a, b) => CHS[8] ? CHS[8].adm[k](a, b) : null, state:() => on() ? {...S(), inv:{...S().inv}, bites:S().bites.slice(), mood:mood()[0], units:units(), goal:goal(), nodes:nodes().length, ripe:nodes().filter(ripe).length} : null, step:n => { S().s = n | 0; return S().s; }, hunger:n => { S().sat = Math.max(0, Math.min(100, +n)); return S().sat; }, food:n => { S().inv.p = (S().inv.p | 0) + (n | 0); return units(); }, give:(b, c, p) => { const i = S().inv; i.b = (i.b | 0) + (b | 0); i.c = (i.c | 0) + (c | 0); i.p = (i.p | 0) + (p | 0); return units(); }, cook:() => cook(), feed:() => feed(), bite:() => biteNow(), unbite:() => { S().bites.pop(); return S().bites.length; }, restore:() => { S().bites = []; return 0; }, pts:() => ({pot:P(POT), pantry:P(PANTRY), lies:P(LIES), nodes:nodes().map(n => ({x:n.x, y:n.y, k:n.k}))}), big:n => big(n), regrow:() => { grown = {}; return true; }, jumpAt:() => jumpT}};
})();
