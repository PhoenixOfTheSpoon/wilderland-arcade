// Wilderland Arcade · ULTRA and MEGA PRESTIGE (build 29h). Jonah, Dec 9: "add ultra prestige and more ways to get diamond stars and rebirths faster",
// then chose: milestone (nothing reset), Ultra Stars + a tree, Diamond Stars from Ultra, Mega, the Rebirth day streak, fast Rebirths and tree nodes.
//  · Prestige = 1 per 10 Rebirths (economy.js). Ultra Prestige = 1 per 10 Prestige (100 Rebirths). Mega Prestige = 1 per 10 Ultra (1,000 Rebirths).
//    Counted from what you have, so players who are already past 100 Rebirths get theirs straight away. Nothing is ever reset.
//  · Each Ultra Prestige: +1 Ultra Star and +10 Diamond Stars. Each Mega Prestige: +1 Mega Star and +100 Diamond Stars (counted, not stored).
//  · Each Rebirth can add Diamond Stars to P.diaExtra: +1 when the Rebirth day streak reaches a multiple of 7 days, +1 when a Rebirth beats your fastest.
//  · P.rbBonus (Mega Tree, build 3): extra Rebirths that count toward Prestige, Ultra and Mega only, never toward Rebirth costs.
// Save fields (all new, all optional; listed in PEXTRA in the dc.html so they are kept): diaExtra, rbBonus, uSpent, mSpent, utree {id:true}, mtree {id:true}.
(() => {
  const U = window.WLU = window.WLU || {};
  const E = () => window.WLE;
  U.rbAll = P => (P.rebirths || 0) + (P.rbBonus || 0);
  U.prestige = P => Math.floor(U.rbAll(P) / 10);
  U.ultra = P => Math.floor(U.prestige(P) / 10);
  U.mega = P => Math.floor(U.ultra(P) / 10);
  U.ultraStars = P => U.ultra(P);
  U.megaStars = P => U.mega(P);
  U.ultraFree = P => Math.max(0, U.ultraStars(P) - (P.uSpent || 0));
  U.megaFree = P => Math.max(0, U.megaStars(P) - (P.mSpent || 0));
  // ---------- the trees: 29r (Jonah chose "Hundreds each"): every branch is a long chain of levels, generated. The first levels are the
  // hand-made nodes of 29k / 29l (same ids, names, prices, effects), so everything already bought stays bought. Ultra: 7 branches x 45 = 315 nodes.
  // Mega: 5 branches x 40 = 200 nodes. A node needs its parent (the one before it on its limb or twig). For each effect the strongest owned level counts.
  // Values: cut / mcut / mult / mmult are powers of ten (log10); start is %; the rest are plain numbers.
  const L10 = Math.log10, big = v => { if (v < 6) return Math.round(Math.pow(10, v)).toLocaleString('en-US'); const e = Math.floor(v + 1e-9), m = Math.pow(10, v - e); return (m >= 9.95 ? '1' : (Math.round(m*10)/10).toString().replace(/\.0$/, '')) + 'e' + (m >= 9.95 ? e + 1 : e); };
  const DESC = {cut:v => 'Every Rebirth needs ' + (v < .3 ? Math.round((1 - Math.pow(10, -v))*100) + '% fewer' : big(v) + ' times fewer') + ' tickets', mcut:v => DESC.cut(v),
    mult:v => 'Every ticket you earn ×' + big(v), mmult:v => DESC.mult(v), start:v => 'Start every Rebirth with ' + (Math.round(v*10)/10) + '% more of the next Rebirth’s tickets',
    dia:v => 'From now on each Prestige gives ' + v + ' more Diamond Star' + (v == 1 ? '' : 's'), mdia:v => DESC.dia(v),
    streak:v => 'Every 7 days of Rebirth day streak gives ' + v + ' Diamond Stars instead of 1', fast:v => 'A Rebirth that beats your fastest gives ' + v + ' Diamond Stars instead of 1',
    udia:v => 'Each Ultra Prestige gives ' + v + ' Diamond Stars instead of 10, the ones you already have too', mudia:v => 'Each Mega Prestige gives ' + v + ' Diamond Stars instead of 100, the ones you already have too',
    rbx:v => 'Each Rebirth counts as ' + v + ' toward Prestige, Ultra and Mega (Rebirth costs do not change)'};
  // [branch name, icon, fx, id prefix, size, first hand-made levels [id, name, cost, value, desc?], value(k), cost(k)] — k counts from 0 along the branch
  const UB = [['Short Road', 'map', 'cut', 'u_cut', 45, [['u_cut1', 'Shortcut', 1, .0458], ['u_cut2', 'Back Way', 2, .1249], ['u_cut3', 'Tunnel', 3, .30103], ['u_cut4', 'Bridge', 5, .60206], ['u_cut5', 'Straight Line', 8, 1]], k => Math.round((1 + (k - 4)*.1)*100)/100],
    ['Ticket Press', 'ticket', 'mult', 'u_tix', 45, [['u_tix1', 'Ticket Press', 1, L10(2)], ['u_tix2', 'Double Press', 2, L10(5)], ['u_tix3', 'Steam Press', 3, 1], ['u_tix4', 'Great Press', 5, L10(50)], ['u_tix5', 'Ultra Press', 8, 3]], k => 3 + (k - 4)*.5],
    ['Running Start', 'boots', 'start', 'u_hs', 45, [['u_hs1', 'Warm Up', 1, 2], ['u_hs2', 'Jog', 2, 5], ['u_hs3', 'Running Start', 3, 10], ['u_hs4', 'Flying Start', 5, 15], ['u_hs5', 'Head of the Line', 8, 25]], k => Math.round((25 + (k - 4)*.75)*10)/10],
    ['Diamond Seam', 'diamond', 'dia', 'u_d', 45, [['u_d1', 'Glint', 1, 1], ['u_d2', 'Sparkle', 2, 2], ['u_d3', 'Seam', 3, 3], ['u_d4', 'Rich Seam', 5, 0, 'Each Ultra Prestige gives 25 Diamond Stars instead of 10, the ones you already have too'], ['u_d5', 'Mother Lode', 8, 5]], k => 5 + (k - 4)],
    ['Long Run', 'calendar', 'streak', 'u_st', 45, [], k => 2 + k],
    ['Quick Feet', 'flag', 'fast', 'u_ft', 45, [], k => 2 + k],
    ['Ultra Shine', 'ultrastar', 'udia', 'u_ud', 45, [], k => 30 + k*5]];
  const MB = [['Echo', 'bell', 'rbx', 'm_rb', 40, [['m_rb1', 'Echo', 1, 2], ['m_rb2', 'Double Echo', 2, 3], ['m_rb3', 'Great Echo', 3, 5]], k => 5 + Math.floor((k - 2)/2)],
    ['Mega Press', 'ticket', 'mmult', 'm_tix', 40, [['m_tix1', 'Mega Press', 1, 6], ['m_tix2', 'Giant Press', 2, 15], ['m_tix3', 'Endless Press', 3, 50]], k => 50 + (k - 2)*2.5],
    ['Long Stride', 'flag', 'mcut', 'm_cut', 40, [['m_cut1', 'Long Stride', 1, 2], ['m_cut2', 'Leap', 2, 6], ['m_cut3', 'Bound', 3, 15]], k => 15 + (k - 2)],
    ['Diamond Heart', 'diamond', 'mdia', 'm_d', 40, [['m_d1', 'Heartstone', 1, 0, 'Each Mega Prestige gives 250 Diamond Stars instead of 100, the ones you already have too'], ['m_d2', 'Bright Heart', 2, 10], ['m_d3', 'Star Heart', 3, 25]], k => 25 + (k - 2)*12],
    ['Mega Glow', 'megastar', 'mudia', 'm_ud', 40, [], k => 300 + k*50]];
  const ucost = k => k < 5 ? [1, 2, 3, 5, 8][k] : Math.ceil(8 * Math.pow(1.12, k - 4)), mcost = k => k < 3 ? [1, 2, 3][k] : Math.ceil(3 * Math.pow(1.12, k - 2));
  const mkTree = (spec, cost) => spec.map(([n, icon, fx, pre, size, first, val]) => ({n, icon, fx, nodes:Array.from({length:size}, (_, k) => { const h = first[k], v = h ? h[3] : val(k);
    return [h ? h[0] : pre + (k + 1), h ? h[1] : n + ' ' + (k + 1), h ? h[2] : cost(k), v, (h && h[4]) || DESC[fx](v)]; })}));
  U.TREES = {ultra:{key:'utree', spent:'uSpent', title:'Ultra Tree', cur:'Ultra Star', icon:'ultrastar', accent:'#9B6AD8', free:P => U.ultraFree(P), boughs:mkTree(UB, ucost), main:10},
    mega:{key:'mtree', spent:'mSpent', title:'Mega Tree', cur:'Mega Star', icon:'megastar', accent:'#E4572E', free:P => U.megaFree(P), boughs:mkTree(MB, mcost), main:9}};
  // ---------- layout: each branch is a main limb from the trunk (its first levels) with twigs off it (the later levels), nothing closer than MIN ----------
  // World units: ground at y = 0, the trunk rises to y = -760. Built once per tree; gives every node a place and a parent.
  const MIN = 92, TRUNK_TOP = -760, THW = y => 48 + 70*Math.pow(Math.max(0, Math.min(1, (y - TRUNK_TOP)/(-TRUNK_TOP))), 1.3);
  const layout = T => { if (T._lay) return T._lay; const pts = [], pos = {}, par = {}, limbs = [], nb = T.boughs.length, rad = d => d*Math.PI/180;
    const free = (x, y) => y < -90 && !(Math.abs(x) < THW(y) + 50 && y > TRUNK_TOP - 40) && pts.every(q => (q.x - x)*(q.x - x) + (q.y - y)*(q.y - y) >= MIN*MIN);
    const put = (id, x, y, from) => { pts.push({x, y}); pos[id] = {x, y}; par[id] = from; };
    const st = T.boughs.map((B, bi) => { const deg = 192 - bi*(204/(nb - 1)), a = rad(deg), side = Math.cos(a) < 0 ? -1 : 1, ay = -330 - 430*Math.max(0, Math.sin(a)), ax = side*THW(ay)*.7;
      return {B, a, ax, ay, main:[], twigs:[], next:0, ti:1, tw:null, ang:a}; });
    // main limbs, round-robin so the branches share the space fairly
    for (let i = 0; i < T.main; i++) st.forEach(S => { if (S.next >= S.B.nodes.length) return; const prev = S.main.length ? pos[S.main[S.main.length - 1]] : {x:S.ax, y:S.ay}; let placed = false;
      for (const turn of [0, .12, -.12, .25, -.25, .4, -.4]) { const a = S.ang + turn + (i ? Math.sin(i*1.3)*.05 : 0), d = i ? 118 : 190, x = prev.x + Math.cos(a)*d, y = prev.y - Math.sin(a)*d; if (free(x, y)) { const id = S.B.nodes[S.next][0]; put(id, x, y, S.main.length ? S.main[S.main.length - 1] : null); limbs.push([prev.x, prev.y, x, y, S.main.length ? 0 : 1]); S.main.push(id); S.next++; S.ang = a; placed = true; break; } }
      if (!placed) S.stuck = true; });
    // twigs, round-robin: each starts on a main node (alternating sides), up to 5 long; when a twig is blocked a new one starts; when none can, the main limb grows
    let guard = 0; while (st.some(S => S.next < S.B.nodes.length) && guard++ < 6000) st.forEach(S => { if (S.next >= S.B.nodes.length) return; const id = S.B.nodes[S.next][0];
      const tryAt = (from, a) => { const q = pos[from]; for (const turn of [0, .2, -.2, .4, -.4]) { const x = q.x + Math.cos(a + turn)*96, y = q.y - Math.sin(a + turn)*96; if (free(x, y)) { put(id, x, y, from); limbs.push([q.x, q.y, x, y, 0]); S.next++; return a + turn; } } return null; };
      if (S.tw && S.tw.n < 5) { const r = tryAt(S.tw.last, S.tw.a); if (r != null) { S.tw.last = id; S.tw.n++; S.tw.a = r; return; } }
      for (let tries = 0; tries < S.main.length; tries++) { const mi = S.ti % S.main.length; S.ti++; if (mi == 0) continue; const sd = S.ti % 2 ? 1 : -1, a = S.ang + sd*.95, r = tryAt(S.main[mi], a); if (r != null) { S.tw = {last:id, n:1, a:r}; return; } }
      const lastM = S.main[S.main.length - 1]; for (const turn of [0, .3, -.3, .6, -.6, .9, -.9, 1.2, -1.2]) { const q = pos[lastM], a = S.ang + turn, x = q.x + Math.cos(a)*118, y = q.y - Math.sin(a)*118; if (free(x, y)) { put(id, x, y, lastM); limbs.push([q.x, q.y, x, y, 0]); S.main.push(id); S.next++; return; } }
      S.ang += .5; });   // fully boxed in: bend the main limb and try again next round
    let x0 = 1e9, x1 = -1e9, y0 = 1e9; pts.forEach(q => { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); });
    const parent = {}; T.boughs.forEach(B => B.nodes.forEach(nd => { parent[nd[0]] = par[nd[0]]; }));
    return (T._lay = {pos, parent, limbs, bounds:{x0:x0 - 220, x1:x1 + 220, y0:y0 - 260, y1:900}}); };
  U.layout = tid => layout(U.TREES[tid]);
  const NODES = {}; const index = () => { for (const t in U.TREES) { const lay = layout(U.TREES[t]); U.TREES[t].boughs.forEach((b, bi) => b.nodes.forEach((nd, i) => { NODES[nd[0]] = {id:nd[0], n:nd[1], cost:nd[2], v:nd[3], d:nd[4], tree:t, b:bi, i, fx:b.fx, req:lay.parent[nd[0]] || null}; })); } }; index(); U._index = index;
  U.node = id => NODES[id];
  U.has = (P, id) => { const nd = NODES[id]; return !!(nd && P && P[U.TREES[nd.tree].key] && P[U.TREES[nd.tree].key][id]); };
  U.best = (P, fx) => { let v = 0; const T = NODES; for (const t in U.TREES) { const own = P && P[U.TREES[t].key]; if (!own) continue; for (const id in own) { const nd = T[id]; if (own[id] && nd && nd.fx == fx) v = Math.max(v, nd.v); } } return v; };
  U.cut = P => U.best(P, 'cut') + U.best(P, 'mcut');                                            // log10 taken off every Rebirth goal (never below the first Rebirth's 1e7)
  U.mult = P => Math.pow(10, Math.min(300, U.best(P, 'mult') + U.best(P, 'mmult')));            // joins the arcade's ticket multiplier list (prizes2.js gmF)
  U.rbx = P => Math.max(1, U.best(P, 'rbx'));                                                   // Echo: each Rebirth counts as this many toward Prestige / Ultra / Mega
  U.start = P => Math.min(55, U.best(P, 'start'));                                              // % of the next Rebirth's tickets, added to the Rebirth Road head start (rebirth-road.js R.head)
  U.DIA_ULTRA = 10; U.DIA_MEGA = 100; U.STREAK_DAYS = 7;
  U.diaUltra = P => Math.max(U.DIA_ULTRA, U.has(P, 'u_d4') ? 25 : 0, U.best(P, 'udia'));   // Rich Seam / Ultra Shine count the Ultra Prestige you already have too
  U.diaMega = P => Math.max(U.DIA_MEGA, U.has(P, 'm_d1') ? 250 : 0, U.best(P, 'mudia'));   // Heartstone / Mega Glow, the same for Mega
  U.diaLayers = P => U.diaUltra(P) * U.ultra(P) + U.diaMega(P) * U.mega(P) + (P.diaExtra || 0);   // added to economy.js E.diamonds
  U.streakDia = P => Math.max(1, U.best(P, 'streak')); U.fastDia = P => Math.max(1, U.best(P, 'fast'));
  U.can = (P, id) => { const nd = NODES[id], T = nd && U.TREES[nd.tree]; if (!nd) return {ok:false, why:'none'}; if (U.has(P, id)) return {ok:false, why:'own'};
    if (nd.req && !U.has(P, nd.req)) return {ok:false, why:'req', req:NODES[nd.req]}; const f = T.free(P); if (f < nd.cost) return {ok:false, why:'stars', short:nd.cost - f}; return {ok:true}; };
  U.buy = (P, id) => { if (!U.can(P, id).ok) return null; const nd = NODES[id], T = U.TREES[nd.tree]; return {[T.key]:{...(P[T.key] || {}), [id]:true}, [T.spent]:(P[T.spent] || 0) + nd.cost}; };
  // cheaper Rebirths: every Rebirth goal (the real check, prizes2.js W.needLogAt) is lowered; the scale other prices use (W.rebirthNeed) is not
  const wrapNeed = () => { const W = window.WLP; if (!W || !W.needLogAt || W.needLogAt._wlu) return !!(W && W.needLogAt && W.needLogAt._wlu); const o = W.needLogAt; W.needLogAt = (P, rb) => { const v = o(P, rb), c = P ? U.cut(P) : 0; return c ? Math.max(Math.min(v, 7), v - c) : v; }; W.needLogAt._wlu = true; return true; };
  if (!wrapNeed()) { let n = 0; const t = setInterval(() => { if (wrapNeed() || ++n > 40) clearInterval(t); }, 250); }
  U.fx = {perPrestige:P => U.best(P, 'dia') + U.best(P, 'mdia')};
  // called by the app right after a Rebirth is saved (P0 = before, P1 = after). Returns {patch, msgs} or null.
  U.onRebirth = (P0, P1) => { let dia = 0; const msgs = [], patch = {};
    const k = U.rbx(P1), gained = (P1.rebirths || 0) - (P0.rebirths || 0); if (k > 1 && gained > 0) { patch.rbBonus = (P1.rbBonus || 0) + gained * (k - 1); P1 = {...P1, rbBonus:patch.rbBonus}; }   // Echo (Mega Tree)
    const s0 = P0.rbStr || {}, s1 = P1.rbStr || {};
    if (s1.n && s1.d !== s0.d && s1.n % U.STREAK_DAYS == 0) { const v = U.streakDia(P1); dia += v; msgs.push(s1.n + '-DAY REBIRTH STREAK · +' + v + ' DIAMOND STAR' + (v == 1 ? '' : 'S')); }
    if (P0.rbFast && P1.rbFast && P1.rbFast < P0.rbFast) { const v = U.fastDia(P1); dia += v; msgs.push('FASTEST REBIRTH EVER · +' + v + ' DIAMOND STAR' + (v == 1 ? '' : 'S')); }
    const pUp = U.prestige(P1) - U.prestige(P0), per = U.fx.perPrestige(P1) || 0; if (pUp > 0 && per > 0) { dia += pUp * per; msgs.push('PRESTIGE · +' + (pUp * per) + ' EXTRA DIAMOND STAR' + (pUp * per == 1 ? '' : 'S')); }
    const uUp = U.ultra(P1) - U.ultra(P0), mUp = U.mega(P1) - U.mega(P0);
    if (mUp > 0) msgs.unshift('MEGA PRESTIGE ' + U.mega(P1) + ' · +' + mUp + ' MEGA STAR' + (mUp == 1 ? '' : 'S') + ' · +' + (mUp * U.diaMega(P1)) + ' DIAMOND STARS');
    if (uUp > 0) msgs.unshift('ULTRA PRESTIGE ' + U.ultra(P1) + ' · +' + uUp + ' ULTRA STAR' + (uUp == 1 ? '' : 'S') + ' · +' + (uUp * U.diaUltra(P1)) + ' DIAMOND STARS');
    if (dia) patch.diaExtra = (P1.diaExtra || 0) + dia; if (!Object.keys(patch).length && !msgs.length) return null;
    return {patch: Object.keys(patch).length ? patch : null, msgs};
  };

  // ---------- the Prestige tab: an Ultra / Mega card under the Prestige card ----------
  const el = (tag, at, ...kids) => { const e = document.createElement(tag); if (at) for (const k in at) { const v = at[k]; if (k == 'style') Object.assign(e.style, v); else if (k == 'cls') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
    for (const c of kids.flat()) if (c != null && c !== false) e.appendChild(typeof c == 'string' || typeof c == 'number' ? document.createTextNode(String(c)) : c); return e; };
  const ic = (n, s) => { const A = window.Arcade; return A && A.icon ? A.icon.el(n, s || 22) : null; };
  const bar = (frac, bg) => el('div', {style:{height:'12px', background:'#fff', border:'2px solid #221E1F', borderRadius:'999px', overflow:'hidden', margin:'6px 0'}}, el('div', {style:{height:'100%', width:Math.round(Math.max(0, Math.min(1, frac))*100) + '%', background:bg}}));
  const row = (icon, title, right) => el('div', {style:{display:'flex', justifyContent:'space-between', gap:'8px', flexWrap:'wrap', alignItems:'center'}},
    el('div', {style:{display:'flex', gap:'8px', alignItems:'center', fontWeight:800, fontSize:'18px', color:'#3b2a17'}}, ic(icon, 26), el('span', null, title)), el('div', {style:{fontWeight:700, color:'#5b4a35', fontSize:'13px'}}, right));
  U.card = a => { const p = a.P(), pr = U.prestige(p), ul = U.ultra(p), mg = U.mega(p), uf = U.ultraFree(p), mf = U.megaFree(p);
    const toU = 10 - pr % 10, toM = 10 - ul % 10, n = (x, w) => x + ' ' + w + (x == 1 ? '' : 's');
    const box = el('div', {cls:'wlu-card', style:{background:'#F3EAD6', border:'3px solid #221E1F', borderRadius:'16px', padding:'12px 14px', margin:'0 0 10px', color:'#3b2a17'}},
      row('ultrastar', 'Ultra Prestige ' + ul + ' · ' + n(uf, 'Ultra Star') + ' to spend', toU + ' more Prestige to the next'),
      bar((pr % 10) / 10, '#9B6AD8'),
      row('megastar', 'Mega Prestige ' + mg + ' · ' + n(mf, 'Mega Star') + ' to spend', toM + ' more Ultra Prestige to the next'),
      bar((ul % 10) / 10, '#E4572E'),
      el('div', {style:{fontSize:'13px', lineHeight:'1.45', marginTop:'6px'}}, 'Every 10 Prestige (100 Rebirths) is an Ultra Prestige: +1 Ultra Star and +10 Diamond Stars. Every 10 Ultra Prestige is a Mega Prestige: +1 Mega Star and +100 Diamond Stars. Nothing is ever reset.'),
      el('div', {style:{display:'flex', gap:'8px', alignItems:'center', fontSize:'13px', lineHeight:'1.45', marginTop:'6px'}}, ic('diamond', 18), el('span', null, 'More Diamond Stars: +1 every ' + U.STREAK_DAYS + ' days of Rebirth day streak, +1 every time a Rebirth beats your fastest. From these so far: ' + U.diaLayers(p) + '.')));
    if (U.buttons) U.buttons(a, box); return box; };
  // ---------- the tree screen: 29r, hundreds of nodes, so it pans and zooms like the Prestige Tree (drag, wheel, pinch, + / - / Fit, Next to buy) ----------
  // Look (29n / 29p, Jonah: "uggggleee", "fill out the whole tree", "are roots THAT short?"): sky, hills, soil with long forked roots, a tapered bark trunk,
  // a full leafy crown round every branch, grey badge nodes (cream + tree colour ring when owned, green ring + yellow dot when you can buy). Names show when zoomed in.
  let ov = null;
  const INK = '#221E1F', BARK = '#9B6A43', BARK2 = '#7A5233', ROOT = '#B08A5A', ROOTS = '#8A6946', NR = 34;
  const THEME = {ultra:{sky:'#D8D2E4', hill1:'#C3C7CF', hill2:'#B4C5AC', stars:true, leaves:['#A9B895', '#B4C5AC', '#B9AFCF', '#9CAD88']}, mega:{sky:'#F1DCC2', hill1:'#D9C4A2', hill2:'#B4C5AC', sun:true, leaves:['#C9B46A', '#D9A45B', '#A9B895', '#C59A6A']}};
  U.THEME = THEME; U._el = el; U._ic = ic;
  const RNG = k => { const x = Math.sin(k*127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const scene = (T, lay) => { if (T._scene) return T._scene; const clumps = [], roots = [];   // built once: the crown clumps and the roots
    let k = 0; T.boughs.forEach(B => B.nodes.forEach((nd, i) => { if (i % 2) return; const q = lay.pos[nd[0]]; if (!q) return; k++; const a = RNG(k)*Math.PI*2, d = 40 + RNG(k + 3)*50; clumps.push({x:q.x + Math.cos(a)*d, y:q.y + Math.sin(a)*d, r:85 + RNG(k + 9)*55, c:k % 4}); }));
    for (let j = 0; j < 14; j++) clumps.push({x:(RNG(j + 500) - .5)*360, y:-760 - RNG(j + 600)*260, r:100 + RNG(j + 700)*50, c:j % 4});   // round the top of the trunk
    const W = (lay.bounds.x1 - lay.bounds.x0)*.42; [-1, -.72, -.45, -.18, .18, .45, .72, 1].forEach((t, j) => { let x = t*60, y = 10, a = Math.PI/2 - t*1.15, w = 54 - Math.abs(t)*10;
      for (let seg = 0; seg < 6; seg++) { const L = 150 + RNG(j*10 + seg)*70, nx = x + Math.cos(a)*L*(W/700), ny = y + Math.sin(a)*L*.75; roots.push([x, y, nx, ny, w, Math.max(6, w*.7)]);
        if (seg == 1 || seg == 3) { const fa = a + (RNG(j*7 + seg) < .5 ? -.7 : .7), fx = nx + Math.cos(fa)*170, fy = ny + Math.abs(Math.sin(fa))*140; roots.push([nx, ny, fx, fy, w*.45, 5]); }
        x = nx; y = Math.min(840, ny); w = Math.max(6, w*.7); a += (RNG(j*13 + seg) - .5)*.4; } });
    return (T._scene = {clumps, roots}); };
  U.open = (tid, a) => { if (ov) U.close(); const T = U.TREES[tid]; if (!T || !a) return; const TH = THEME[tid] || THEME.ultra, lay = layout(T), SC = scene(T, lay), B0 = lay.bounds;
    const FONT = (window.Arcade && window.Arcade.font) || 'sans-serif'; let sel = null, vw = 0, vh = 0, cam = {x:0, y:-900, z:.3}, dirty = false;
    const box = el('div', {cls:'wlu-ov', style:{position:'fixed', inset:'0', zIndex:'9600', background:TH.sky, fontFamily:FONT, color:'#121313', userSelect:'none', touchAction:'none'}});
    const cv = el('canvas', {cls:'wlu-cv', style:{position:'absolute', inset:'0', width:'100%', height:'100%', display:'block', touchAction:'none', cursor:'grab'}});
    const pill = extra => ({border:'3px solid ' + INK, borderRadius:'999px', fontFamily:'inherit', fontWeight:800, fontSize:'14px', minHeight:'44px', padding:'4px 14px', boxSizing:'border-box', display:'flex', alignItems:'center', gap:'8px', ...extra});
    const top = el('div', {style:{position:'absolute', left:'10px', right:'10px', top:'10px', display:'flex', gap:'8px', alignItems:'center', flexWrap:'wrap', pointerEvents:'none'}});
    const card = el('div', {cls:'wlu-tcard', style:{position:'absolute', left:'10px', bottom:'10px', width:'min(360px, calc(100% - 20px))', background:'#f6efdc', border:'3px solid ' + INK, borderRadius:'16px', padding:'12px', boxSizing:'border-box'}});
    box.append(cv, top, card); document.body.appendChild(box); ov = {box, a, tid};
    const g = cv.getContext('2d'), P = () => a.P(), ids = T.boughs.flatMap(B => B.nodes.map(nd => nd[0]));
    const fit = () => { const bot = vw < 700 ? 150 : 40, z = Math.min(vw / (B0.x1 - B0.x0), (vh - 70 - bot) / (B0.y1 - B0.y0)); cam = {x:(B0.x0 + B0.x1)/2, y:(B0.y0 + B0.y1)/2 + bot/2/z - 35/z, z}; };
    const zMin = () => Math.min(vw / (B0.x1 - B0.x0), vh / (B0.y1 - B0.y0)) * .8, clampZ = z => Math.max(zMin(), Math.min(2.4, z));
    const goTo = id => { const q = lay.pos[id]; if (!q) return; cam = {x:q.x, y:q.y + (vw < 700 ? 110 : 40)/Math.max(cam.z, .95), z:Math.max(cam.z, .95)}; };
    const zoomAt = (f, sx, sy) => { const wx = (sx - vw/2)/cam.z + cam.x, wy = (sy - vh/2)/cam.z + cam.y, z = clampZ(cam.z * f); cam = {x:wx - (sx - vw/2)/z, y:wy - (sy - vh/2)/z, z}; ask(); };
    const nextBuy = () => { const p = P(); let best = null; ids.forEach(id => { if (U.can(p, id).ok && (!best || U.node(id).cost < U.node(best).cost)) best = id; }); return best; };
    const fillTop = () => { top.textContent = ''; const f = T.free(P()), narrow = window.innerWidth < 560, btn = (txt, fn, cls) => el('button', {cls:cls || '', style:pill({background:'#f6efdc', color:INK, cursor:'pointer', pointerEvents:'auto', padding:'4px 12px'}), onclick:fn}, txt);
      top.append(el('div', {style:pill({background:INK, color:'#fff', pointerEvents:'auto'})}, ic(T.icon, 22), el('span', {cls:'wlu-free'}, f.toLocaleString('en-US') + ' ' + T.cur + (f == 1 ? '' : 's') + ' to spend')),
        ...(narrow ? [] : [el('div', {style:pill({background:'#f6efdc', color:INK, pointerEvents:'auto'})}, T.title)]), el('div', {style:{flex:'1 1 auto'}}),
        btn('Next to buy', () => { const id = nextBuy(); if (!id) { a.toast && a.toast('NOTHING TO BUY YET · EARN MORE ' + T.cur.toUpperCase() + 'S'); return; } goTo(id); sel = id; cardFill(); ask(); }, 'wlu-next'),
        btn('Fit', () => { fit(); ask(); }, 'wlu-fit'), btn('+', () => zoomAt(1.35, vw/2, vh/2)), btn('−', () => zoomAt(1/1.35, vw/2, vh/2)), btn(narrow ? 'Close' : 'Close · Esc', () => U.close(), 'wlu-close')); };
    const cardFill = () => { card.textContent = ''; const p = P();
      if (!sel) { const own = ids.filter(id => U.has(p, id)).length; card.append(el('b', {style:{display:'block', fontSize:'17px', marginBottom:'4px'}}, T.title + ' · ' + own + ' of ' + ids.length + ' owned'), el('div', {style:{fontSize:'13px', lineHeight:'1.45'}}, 'Drag to look around, pinch or scroll to zoom, tap a node to see it. Each node needs the one it grows from. Only the strongest node of each kind counts. Everything here is permanent.')); return; }
      const nd = U.node(sel), c = U.can(p, sel), own = U.has(p, sel), B = T.boughs[nd.b];
      card.append(el('div', {style:{display:'inline-flex', alignItems:'center', gap:'6px', background:T.accent, color:'#fff', border:'2px solid ' + INK, borderRadius:'999px', padding:'2px 10px', fontSize:'12px', fontWeight:800}}, ic(B.icon, 16), B.n + ' · level ' + (nd.i + 1) + ' of ' + B.nodes.length),
        el('b', {style:{display:'block', fontSize:'18px', margin:'6px 0 2px'}}, nd.n), el('div', {style:{fontSize:'13px', lineHeight:'1.4'}}, nd.d),
        el('div', {style:{fontSize:'13px', margin:'6px 0 8px', fontWeight:700}}, 'Cost: ' + nd.cost.toLocaleString('en-US') + ' ' + T.cur + (nd.cost == 1 ? '' : 's') + (nd.req ? ' · grows from ' + U.node(nd.req).n : '')));
      const row = el('div', {style:{display:'flex', gap:'8px'}});
      const btn = el('button', {cls:'wlu-buy', style:pill({flex:'1 1 auto', justifyContent:'center', background:c.ok ? '#F9BF01' : '#e3dccb', color:INK, cursor:c.ok ? 'pointer' : 'default', fontSize:'15px'})},
        own ? 'Owned' : c.why == 'req' ? 'Buy ' + c.req.n + ' first' : c.why == 'stars' ? 'Needs ' + nd.cost.toLocaleString('en-US') + ' ' + T.cur + (nd.cost == 1 ? '' : 's') + ' (' + c.short.toLocaleString('en-US') + ' more)' : 'Buy for ' + nd.cost.toLocaleString('en-US') + ' ' + T.cur + (nd.cost == 1 ? '' : 's'));
      if (!c.ok) btn.disabled = true;
      btn.addEventListener('click', () => { const patch = U.buy(P(), sel); if (!patch) { a.sfx && a.sfx('bad'); return; } a.setP(patch); a.sfx && a.sfx('win'); a.toast && a.toast(T.title.toUpperCase() + ' · ' + nd.n.toUpperCase() + ' · ' + nd.d.toUpperCase()); fillTop(); cardFill(); ask(); });
      row.append(btn, el('button', {style:pill({background:'#fff', color:INK, cursor:'pointer'}), onclick:() => { sel = null; cardFill(); ask(); }}, 'Close')); card.append(row);
      if (own && T.actions && T.actions[sel]) { const xr = el('div', {cls:'wlu-acts', style:{display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'8px'}}); T.actions[sel](a, xr, () => cardFill(), pill); card.append(xr); } };   // a tree can add its own buttons to an owned node's card
    // ----- drawing (world units; ground at y = 0) -----
    const seg = (x0, y0, x1, y1, w0, w1, col, pass) => { const mx = (x0 + x1)/2 + (y1 - y0)*.08, my = (y0 + y1)/2 - (x1 - x0)*.08, N = 6; g.lineCap = 'round';
      for (let k = 0; k < N; k++) { const t0 = k/N, t1 = (k + 1)/N, p = t => [(1-t)*(1-t)*x0 + 2*t*(1-t)*mx + t*t*x1, (1-t)*(1-t)*y0 + 2*t*(1-t)*my + t*t*y1], A = p(t0), Bq = p(t1), w = w0 + (w1 - w0)*t0;
        g.strokeStyle = pass ? col : INK; g.lineWidth = pass ? w : w + 7; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(Bq[0], Bq[1]); g.stroke(); } };
    const thw = y => 48 + 70*Math.pow(Math.max(0, Math.min(1, (y + 760)/760)), 1.3);
    const trunk = () => { g.beginPath(); g.moveTo(-thw(0) - 30, 8); for (let y = 0; y >= -760; y -= 40) g.lineTo(-thw(y), y); for (let y = -760; y <= 0; y += 40) g.lineTo(thw(y), y); g.lineTo(thw(0) + 30, 8); g.closePath();
      g.fillStyle = BARK; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke();
      g.strokeStyle = BARK2; g.lineWidth = 4; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k*28, -10); g.quadraticCurveTo(k*22 + 8, -380, k*12, -720); g.stroke(); }
      [[-30, -200], [40, -420], [-18, -600]].forEach(([x, y]) => { g.fillStyle = BARK2; g.beginPath(); g.ellipse(x, y, 16, 24, 0, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.beginPath(); g.ellipse(x, y, 7, 11, 0, 0, Math.PI*2); g.stroke(); }); };
    const draw = () => { dirty = false; vw = box.clientWidth; vh = box.clientHeight; const dpr = Math.min(2, window.devicePixelRatio || 1); if (cv.width != Math.round(vw*dpr) || cv.height != Math.round(vh*dpr)) { cv.width = Math.round(vw*dpr); cv.height = Math.round(vh*dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = TH.sky; g.fillRect(0, 0, vw, vh);
      if (TH.stars) { g.fillStyle = '#FBF7EE'; for (let k = 0; k < 50; k++) { g.beginPath(); g.arc(RNG(k)*vw, RNG(k + 40)*vh*.5, k % 3 ? 1.6 : 2.6, 0, Math.PI*2); g.fill(); } }
      if (TH.sun) { const x = vw*.86, y = vh*.2, r = Math.min(vw, vh)*.06; g.fillStyle = '#F2C46B'; g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
      const W2S = (x, y) => [(x - cam.x)*cam.z + vw/2, (y - cam.y)*cam.z + vh/2], gy = W2S(0, 0)[1];
      const hill = (h, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, vh + 10); for (let x = 0; x <= vw + 30; x += 30) { const wx = (x - vw/2)/cam.z + cam.x; g.lineTo(x, gy - (h + Math.sin(wx/900 + ph)*amp)*cam.z); } g.lineTo(vw, vh + 10); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); };
      if (gy > 0) { hill(330, 120, TH.hill1, .3); hill(120, 60, TH.hill2, 2); }
      if (gy < vh) { g.fillStyle = '#8A5A3A'; g.fillRect(0, Math.max(0, gy), vw, vh - gy); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, gy); g.lineTo(vw, gy); g.stroke(); }
      g.setTransform(dpr*cam.z, 0, 0, dpr*cam.z, dpr*(vw/2 - cam.x*cam.z), dpr*(vh/2 - cam.y*cam.z)); const p = P(), z = cam.z;
      g.fillStyle = '#A07A55'; for (let k = 0; k < 70; k++) { g.beginPath(); g.ellipse((RNG(k + 900) - .5)*5000, 40 + RNG(k + 950)*900, 9, 5, 0, 0, Math.PI*2); g.fill(); }
      for (const pass of [0, 1]) SC.roots.forEach(r => seg(r[0], r[1], r[2], r[3], r[4], r[5], ROOT, pass));
      g.fillStyle = INK; SC.clumps.forEach(q => { g.beginPath(); g.arc(q.x, q.y, q.r + 6, 0, Math.PI*2); g.fill(); });
      SC.clumps.forEach(q => { g.fillStyle = TH.leaves[q.c]; g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI*2); g.fill(); });
      g.strokeStyle = 'rgba(34,30,31,.3)'; g.lineWidth = 4; SC.clumps.forEach((q, k) => { if (k % 3) return; g.beginPath(); g.arc(q.x - q.r*.2, q.y - q.r*.15, q.r*.5, Math.PI*1.1, Math.PI*1.6); g.stroke(); });
      const wOf = (x, y) => Math.max(12, 46 - Math.hypot(x, y + 600)/55);
      for (const pass of [0, 1]) lay.limbs.forEach(L => seg(L[0], L[1], L[2], L[3], L[4] ? 58 : wOf(L[0], L[1]), wOf(L[2], L[3]), BARK, pass));
      trunk();
      const hd = Math.min(1, Math.max(0, (z - .35)/.25));   // names fade in as you zoom
      T.boughs.forEach((B, bi) => B.nodes.forEach((nd, i) => { const id = nd[0], q = lay.pos[id]; if (!q) return; const own = U.has(p, id), c = U.can(p, id), r = NR;
        if (sel == id) { g.fillStyle = 'rgba(249,191,1,.65)'; g.beginPath(); g.arc(q.x, q.y, r + 16, 0, Math.PI*2); g.fill(); }
        g.fillStyle = own ? '#F6EFDC' : '#D6CFC1'; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI*2); g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(q.x, q.y, r, Math.PI*.12, Math.PI*.88); g.fill();
        g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI*2); g.stroke();
        if (own || c.ok) { g.strokeStyle = own ? T.accent : '#2E9E4F'; g.lineWidth = 7; g.beginPath(); g.arc(q.x, q.y, r + 6, 0, Math.PI*2); g.stroke(); }
        if (c.ok) { g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(q.x + r*.72, q.y - r*.72, 9, 0, Math.PI*2); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
        const A = window.Arcade; g.globalAlpha = own || c.ok ? 1 : .55; if (A && A.icon) A.icon.draw(g, B.icon, q.x, q.y, r*1.05); g.globalAlpha = 1;
        if (hd > 0) { g.globalAlpha = hd; g.font = '800 ' + Math.max(15, 11/z) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round'; g.strokeStyle = '#F6EFDC'; g.lineWidth = 5; g.strokeText(nd[1], q.x, q.y + r + 10); g.fillStyle = INK; g.fillText(nd[1], q.x, q.y + r + 10); g.globalAlpha = 1; } }));
      T.boughs.forEach(B => { const q = lay.pos[B.nodes[Math.min(B.nodes.length - 1, T.main - 1)][0]]; if (!q) return; g.font = '800 ' + Math.max(22, 13/z) + 'px ' + FONT; const fs = Math.max(22, 13/z), tw2 = g.measureText(B.n).width + fs, x = q.x, y = q.y - NR - fs*1.4;
        g.fillStyle = '#F6EFDC'; g.strokeStyle = INK; g.lineWidth = Math.max(3, 2.5/z); g.beginPath(); g.roundRect ? g.roundRect(x - tw2/2, y - fs*.75, tw2, fs*1.5, fs*.75) : g.rect(x - tw2/2, y - fs*.75, tw2, fs*1.5); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(B.n, x, y + 1); });
      g.setTransform(1, 0, 0, 1, 0, 0); };
    const ask = () => { if (dirty) return; dirty = true; requestAnimationFrame(draw); };
    // ----- input: drag to pan, two fingers to pinch, wheel to zoom, a still tap picks a node -----
    const pts = new Map(); let moved = false, pinch0 = null;
    const hit = (sx, sy) => { const rc = cv.getBoundingClientRect(), wx = (sx - rc.left - vw/2)/cam.z + cam.x, wy = (sy - rc.top - vh/2)/cam.z + cam.y, R = NR + Math.max(10, 14/cam.z); let best = null, bd = R*R;
      ids.forEach(id => { const q = lay.pos[id]; if (!q) return; const d = (q.x - wx)*(q.x - wx) + (q.y - wy)*(q.y - wy); if (d < bd) { bd = d; best = id; } }); return best; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY, x0:e.clientX, y0:e.clientY}); if (pts.size == 1) moved = false; if (pts.size == 2) { const [p1, p2] = [...pts.values()]; pinch0 = {d:Math.hypot(p1.x - p2.x, p1.y - p2.y), z:cam.z}; moved = true; } });
    cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
      if (pts.size == 1) { if (!moved && Math.hypot(q.x - q.x0, q.y - q.y0) > 7) moved = true; if (moved) { cam.x -= dx/cam.z; cam.y -= dy/cam.z; ask(); } }
      else if (pts.size == 2 && pinch0) { const [p1, p2] = [...pts.values()], d = Math.hypot(p1.x - p2.x, p1.y - p2.y), rc = cv.getBoundingClientRect(); zoomAt(clampZ(pinch0.z * d / Math.max(1, pinch0.d)) / cam.z, (p1.x + p2.x)/2 - rc.left, (p1.y + p2.y)/2 - rc.top); } });
    const up = e => { const q = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; if (q && !moved && pts.size == 0) { sel = hit(e.clientX, e.clientY); cardFill(); ask(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch0 = null; });
    cv.addEventListener('wheel', e => { e.preventDefault(); const rc = cv.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1/1.15, e.clientX - rc.left, e.clientY - rc.top); }, {passive:false});
    const onKey = e => { if (e.key == 'Escape') { e.preventDefault(); e.stopPropagation(); U.close(); } };
    const onResize = () => { vw = box.clientWidth; vh = box.clientHeight; ask(); };
    document.addEventListener('keydown', onKey, true); window.addEventListener('resize', onResize); ov.off = () => { document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', onResize); };
    U._dbg = {sel:id => { sel = id; cardFill(); draw(); }, goTo:id => { goTo(id); draw(); }, cam:() => ({...cam}), fit:() => { fit(); draw(); },
      pos:id => { goTo(id); draw(); const q = lay.pos[id], rc = cv.getBoundingClientRect(); return {x:rc.left + (q.x - cam.x)*cam.z + vw/2, y:rc.top + (q.y - cam.y)*cam.z + vh/2}; }};
    vw = box.clientWidth; vh = box.clientHeight; fillTop(); cardFill(); fit(); draw(); };
  U.close = () => { if (!ov) return; const a = ov.a; ov.off && ov.off(); ov.box.remove(); ov = null; try { a.rerender && a.rerender(); } catch (e) {} };
  U.isOpen = () => !!ov;
  U.buttons = (a, box) => { const b = el('div', {style:{display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'10px'}});
    for (const tid in U.TREES) { const T = U.TREES[tid]; if (T.hidden && T.hidden(a.P())) continue; b.appendChild(el('button', {cls:'wlu-open wlu-open-' + tid, style:{flex:'1 1 200px', minHeight:'52px', border:'3px solid #221E1F', borderRadius:'14px', background:T.accent, color:'#fff', fontFamily:'inherit', fontWeight:800, fontSize:'16px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px'}, onclick:() => U.open(tid, a)}, ic(T.icon, 24), el('span', null, 'Open the ' + T.title))); }
    box.appendChild(b); };
  const wrap = () => { const W = E(); if (!W || !W.ptPanel || W.ptPanel._wlu) return false; const old = W.ptPanel;
    W.ptPanel = a => { const box = old(a); try { const first = box.firstChild; box.insertBefore(U.card(a), first ? first.nextSibling : null); } catch (e) { console.error('[ultra] card', e); } return box; }; W.ptPanel._wlu = true; return true; };
  if (!wrap()) { let n = 0; const t = setInterval(() => { if (wrap() || ++n > 40) clearInterval(t); }, 250); }
})();
