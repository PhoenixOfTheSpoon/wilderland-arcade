// Wilderland Arcade · THE TRUFFLE FARM (build 30m). Jonah, Dec 10: staff task pay becomes "a new currency called Truffles and you use them to pay pigs to dig
// out a new upgrade in the truffle farm (like prestige tree but underground and you paying pigs to unearth the upgrades which you then get) ... which
// automatically become yours (you don't see them until you unearth them)".
//  · Staff tasks, check-ins and milestones now pay Truffles (dc.html staff api.grant): 1 Truffle per 20 tickets of the old pay (at least 1), plus farm bonuses.
//  · The farm is a staff-panel tab. Under the barn are 40 dig spots in three tunnels. A spot can be dug once the spot above it is dug (the first one is
//    under the barn). What lies in each spot is hidden until a pig digs it up; then it is yours at once. Each dig costs more than the last.
//  · Save fields (PEXTRA): truffles, tfEarned, tfSpent, tfarm {spot index: upgrade id}.
(() => {
  const W = window.WLTF = {}, INK = '#221E1F';
  const UP = [   // [id, name, kind, value, description]
    ['oil', 'Truffle Oil', 'mult', 1.1, 'Every ticket you earn ×1.1'], ['polish', 'Snout Polish', 'mult', 1.1, 'Every ticket you earn ×1.1'], ['boots', 'Muddy Boots', 'mult', 1.15, 'Every ticket you earn ×1.15'],
    ['acorns', 'Acorn Stash', 'mult', 1.15, 'Every ticket you earn ×1.15'], ['cellar', 'Root Cellar', 'mult', 1.2, 'Every ticket you earn ×1.2'], ['trough', 'Golden Trough', 'mult', 1.25, 'Every ticket you earn ×1.25'],
    ['lantern', 'Barn Lantern', 'mult', 1.1, 'Every ticket you earn ×1.1'], ['spade', 'Old Spade', 'mult', 1.1, 'Every ticket you earn ×1.1'], ['hay', 'Hay Bale Bank', 'mult', 1.2, 'Every ticket you earn ×1.2'],
    ['map', 'Truffle Hunter’s Map', 'mult', 1.3, 'Every ticket you earn ×1.3'], ['deep', 'Deep Tunnels', 'mult', 1.05, 'Every ticket you earn ×1.05'], ['pie', 'Truffle Pie', 'mult', 1.05, 'Every ticket you earn ×1.05'], ['moon', 'Harvest Moon', 'mult', 1.1, 'Every ticket you earn ×1.1'],
    ['soil', 'Soft Soil', 'cheap', .05, 'Digs cost 5% less'], ['trowel', 'Sharp Trowel', 'cheap', .05, 'Digs cost 5% less'], ['song', 'Dig Song', 'cheap', .05, 'Digs cost 5% less'], ['treats', 'Pig Treats', 'cheap', .08, 'Digs cost 8% less'], ['night', 'Night Digging', 'cheap', .07, 'Digs cost 7% less'],
    ['acorn', 'Lucky Acorn', 'lucky', .1, '10% chance a dig opens the next spot too, free'], ['clover', 'Four-Leaf Clover', 'lucky', .1, '10% more chance a dig opens the next spot too'], ['twopigs', 'Two Pigs, One Hole', 'lucky', .1, '10% more chance a dig opens the next spot too'],
    ['sniff', 'Sniffer Training', 'more', .1, 'Staff tasks pay 10% more Truffles'], ['wet', 'Wet Morning', 'more', .1, 'Staff tasks pay 10% more Truffles'], ['basket', 'Big Basket', 'more', .15, 'Staff tasks pay 15% more Truffles'],
    ['season', 'Truffle Season', 'more', .15, 'Staff tasks pay 15% more Truffles'], ['prize', 'Prize Pig', 'more', .2, 'Staff tasks pay 20% more Truffles'],
    ['breakfast', 'Breakfast Truffle', 'flat', 1, 'Every staff payment gives 1 more Truffle'], ['supper', 'Supper Truffle', 'flat', 1, 'Every staff payment gives 1 more Truffle'],
    ['t_whisper', 'Pig Whisperer', 'title', 0, 'A farm title, shown in your staff panel'], ['t_mud', 'Mud Champion', 'title', 0, 'A farm title, shown in your staff panel'], ['t_baron', 'Truffle Baron', 'title', 0, 'A farm title, shown in your staff panel'],
    ['t_boss', 'Barn Boss', 'title', 0, 'A farm title, shown in your staff panel'], ['t_ranger', 'Root Ranger', 'title', 0, 'A farm title, shown in your staff panel'], ['t_keeper', 'Lantern Keeper', 'title', 0, 'A farm title, shown in your staff panel'],
    ['t_captain', 'Burrow Captain', 'title', 0, 'A farm title, shown in your staff panel'], ['t_scout', 'Snout Scout', 'title', 0, 'A farm title, shown in your staff panel'],
    ['pig2', 'Second Pig', 'pig', 1, 'Another pig joins the farm'], ['pig3', 'Piglet', 'pig', 1, 'A piglet joins the farm'], ['pig4', 'Spotted Pig', 'pig', 1, 'A spotted pig joins the farm'], ['sty', 'Cosy Sty', 'pig', 1, 'The pigs get a cosy sty, and one more pig moves in']];
  const BYID = {}; UP.forEach(u => { BYID[u[0]] = u; });
  // the 40 spots: one under the barn, then three tunnels of 13 going down-left, down and down-right (fixed shapes). Which upgrade lies where is fixed too.
  const SP = [{x:400, y:178, p:-1}], bz = (q, t) => { const u = 1 - t; return {x:u*u*q[0] + 2*u*t*q[2] + t*t*q[4], y:u*u*q[1] + 2*u*t*q[3] + t*t*q[5]}; };
  [[400, 178, 170, 230, 120, 525], [400, 178, 430, 360, 400, 535], [400, 178, 630, 230, 680, 525]].forEach((q, k) => { let prev = 0; for (let i = 0; i < 13; i++) { const t = .1 + i*.075, c = bz(q, t), w = Math.sin(i*1.4 + k*2)*(k == 1 ? 16 : 10);
      SP.push({x:c.x + w, y:c.y + (k == 1 ? 0 : w*.4), p:prev}); prev = SP.length - 1; } });   // three tunnels of 13, evenly spaced along gentle curves
  const ORDER = UP.map(u => u[0]); { let sd = 7; for (let i = ORDER.length - 1; i > 0; i--) { sd = (sd*16807) % 2147483647; const j = sd % (i + 1); [ORDER[i], ORDER[j]] = [ORDER[j], ORDER[i]]; } }
  W.spots = SP; W.upAt = i => ORDER[i];
  const farm = P => (P && P.tfarm) || {}, dug = P => Object.keys(farm(P)).length, owns = (P, kind) => Object.values(farm(P)).map(id => BYID[id]).filter(u => u && u[2] == kind);
  W.mult = P => owns(P, 'mult').reduce((m, u) => m * u[3], 1);   // joins the arcade's ticket multiplier list (prizes2.js gmF)
  W.cheap = P => Math.min(.5, owns(P, 'cheap').reduce((s, u) => s + u[3], 0));
  W.lucky = P => owns(P, 'lucky').reduce((s, u) => s + u[3], 0);
  W.conv = (n, P) => { const base = Math.max(1, Math.round((n || 0) / 20)), more = owns(P, 'more').reduce((s, u) => s + u[3], 0), flat = owns(P, 'flat').length; return Math.round(base * (1 + more)) + flat; };
  W.lab = n => { const t = W.conv(n, W._P ? W._P() : null); return t + ' Truffle' + (t == 1 ? '' : 's'); }; W.LAB = n => W.lab(n).toUpperCase();
  W.cost = P => Math.max(1, Math.ceil(3 * Math.pow(1.08, dug(P)) * (1 - W.cheap(P))));
  W.free = P => Math.max(0, (P.truffles || 0) - (P.tfSpent || 0));
  W.canDig = (P, i) => { const f = farm(P); if (f[i] != null || !SP[i]) return false; return SP[i].p < 0 || f[SP[i].p] != null; };
  W.titles = P => owns(P, 'title').map(u => u[1]);
  // dig spot i: pay, unearth, maybe a lucky second spot. Returns the patch and what was found, or null.
  W.dig = (P, i, rnd = Math.random) => { if (!W.canDig(P, i)) return null; const c = W.cost(P); if (W.free(P) < c) return null; const f = {...farm(P), [i]:ORDER[i]}, found = [ORDER[i]];
    if (rnd() < W.lucky(P)) { const nx = SP.findIndex((s, k) => s.p == i && f[k] == null); if (nx > 0) { f[nx] = ORDER[nx]; found.push(ORDER[nx]); } }
    return {patch:{tfarm:f, tfSpent:(P.tfSpent || 0) + c}, found, cost:c}; };
  // ---------- the panel tab ----------
  const el = (tag, at, ...kids) => { const e = document.createElement(tag); if (at) for (const k in at) { const v = at[k]; if (k == 'style') Object.assign(e.style, v); else if (k == 'cls') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
    for (const c of kids.flat()) if (c != null && c !== false) e.appendChild(typeof c == 'string' || typeof c == 'number' ? document.createTextNode(String(c)) : c); return e; };
  const pill = x => ({border:'3px solid ' + INK, borderRadius:'999px', fontFamily:'inherit', fontWeight:800, fontSize:'14px', minHeight:'44px', padding:'4px 14px', cursor:'pointer', background:'#f6efdc', color:INK, ...x});
  let anim = null;
  W.render = (card, api, rerender, owner) => { W._P = api.P; const P = api.P(); let sel = null;
    const head = el('div', {style:{display:'flex', gap:'8px', alignItems:'center', flexWrap:'wrap', margin:'4px 0 8px'}}), cv = el('canvas', {cls:'tf-cv', style:{width:'100%', maxWidth:'800px', aspectRatio:'800 / 560', display:'block', border:'3px solid ' + INK, borderRadius:'14px', touchAction:'manipulation', cursor:'pointer', background:'#B9CFD8'}}), info = el('div', {cls:'tf-info', style:{minHeight:'54px', margin:'8px 0', fontSize:'14px', lineHeight:'1.4'}});
    card.append(el('div', {cls:'wls-sec'}, 'THE TRUFFLE FARM'), el('div', {cls:'wls-note'}, 'Your staff tasks pay Truffles. Pay the pigs to dig, and whatever they unearth is yours at once. Nobody knows what is down there until it is dug up. Dig next to a tunnel you have already opened.'), head, cv, info);
    const fillHead = () => { const p = api.P(); head.textContent = ''; head.append(el('div', {cls:'tf-free', style:pill({background:INK, color:'#fff', cursor:'default'})}, W.free(p) + ' Truffle' + (W.free(p) == 1 ? '' : 's')), el('div', {style:pill({cursor:'default'})}, 'Next dig: ' + W.cost(p)), el('div', {style:pill({cursor:'default'})}, dug(p) + ' of ' + SP.length + ' dug · tickets ×' + (Math.round(W.mult(p)*100)/100)));
      if (owner) head.append(el('button', {cls:'tf-owner', style:pill({}), onclick:() => { const q = api.P(); api.setP({truffles:(q.truffles || 0) + 50}); fillHead(); }}, '+50 Truffles (owner test)')); };
    const fillInfo = () => { const p = api.P(); info.textContent = ''; const t = W.titles(p);
      if (sel == null) { info.append('Tap a dirt mound next to an open tunnel to dig it.', t.length ? el('div', {style:{marginTop:'4px', fontWeight:700}}, 'Your farm titles: ' + t.join(' · ')) : ''); return; }
      const f = farm(p); if (f[sel] != null) { const u = BYID[f[sel]]; info.append(el('b', null, u[1]), ' · ' + u[4] + '. Yours.'); return; }
      if (!W.canDig(p, sel)) { info.append('The pigs can’t reach that one yet. Dig the spot above it first.'); return; }
      const c = W.cost(p), ok = W.free(p) >= c;
      info.append(el('div', null, 'Something is buried here. Digging costs ' + c + ' Truffle' + (c == 1 ? '' : 's') + '.'), el('button', {cls:'tf-dig', style:pill({background:ok ? '#F9BF01' : '#e3dccb', marginTop:'6px', cursor:ok ? 'pointer' : 'default'}), onclick:() => { if (!ok || anim) return; dig(sel); }}, ok ? 'Pay the pigs: dig for ' + c : 'Needs ' + c + ' Truffles (' + (c - W.free(p)) + ' more)')); };
    const dig = i => { const r = W.dig(api.P(), i); if (!r) return; anim = {i, t:0, r, t0:performance.now()}; const step = () => { if (!anim) return; anim.t = (performance.now() - anim.t0)/1000;   /* by the clock, not by frames */ draw(); if (anim.t < 1.3) requestAnimationFrame(step); else { const a2 = anim; anim = null; api.setP(a2.r.patch);
        a2.r.found.forEach((id, k) => setTimeout(() => api.toast && api.toast('THE PIGS UNEARTHED: ' + BYID[id][1].toUpperCase() + ' · ' + BYID[id][4].toUpperCase()), k*1600)); fillHead(); fillInfo(); draw(); } }; requestAnimationFrame(step); };
    const g = cv.getContext('2d'); let T0 = performance.now();
    const pig = (x, y, s, dir, spots, dig) => { const t = (performance.now() - T0)/1000, step = dig ? 0 : Math.floor(t*3 + x) % 2; g.save(); g.translate(x, y); g.scale(dir*s, s); g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (const lx of [-9, -3, 5, 11]) { g.moveTo(lx, 8); g.lineTo(lx + (step ? 2 : -2)*(lx > 0 ? 1 : -1), 18); } g.stroke();
      g.fillStyle = '#E8B4A6'; g.beginPath(); g.ellipse(0, 0, 18, 12, 0, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke(); g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(0, 4, 16, 7, 0, 0, Math.PI); g.fill();
      if (spots) { g.fillStyle = '#8A6946'; g.beginPath(); g.ellipse(-6, -3, 5, 3.5, 0, 0, 7); g.ellipse(6, 3, 4, 3, 0, 0, 7); g.fill(); }
      g.fillStyle = '#E8B4A6'; g.beginPath(); g.ellipse(dig ? 18 : 17, dig ? 4 : -2, 6, 5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(19, -1 + (dig ? 6 : 0), 1, 0, 7); g.arc(16, -1 + (dig ? 6 : 0), 1, 0, 7); g.fill();   // snout
      g.beginPath(); g.arc(9, -5, 1.7, 0, 7); g.fill(); g.beginPath(); g.moveTo(6, -11); g.lineTo(9, -16); g.lineTo(11, -10); g.closePath(); g.fillStyle = '#E8B4A6'; g.fill(); g.stroke();   // eye and ear
      g.beginPath(); g.moveTo(-18, -2); g.quadraticCurveTo(-24, -6, -21, -9); g.quadraticCurveTo(-19, -11, -22, -13); g.stroke(); g.restore(); };   // curly tail
    const draw = () => { const p = api.P(), f = farm(p), dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 800; if (cv.width != Math.round(w*dpr)) { cv.width = Math.round(w*dpr); cv.height = Math.round(w*dpr*560/800); }
      g.setTransform(cv.width/800, 0, 0, cv.height/560, 0, 0); g.fillStyle = '#C9D9DE'; g.fillRect(0, 0, 800, 130);
      g.fillStyle = '#A9B895'; g.fillRect(0, 112, 800, 26); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 112); g.lineTo(800, 112); g.stroke();
      // the barn and fence
      g.fillStyle = '#B5523B'; g.beginPath(); g.moveTo(340, 112); g.lineTo(340, 62); g.lineTo(400, 30); g.lineTo(460, 62); g.lineTo(460, 112); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
      g.fillStyle = '#6E4528'; g.fillRect(382, 78, 36, 34); g.strokeRect(382, 78, 36, 34); g.strokeStyle = '#F3EAD6'; g.lineWidth = 3; g.beginPath(); g.moveTo(382, 78); g.lineTo(418, 112); g.moveTo(418, 78); g.lineTo(382, 112); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#D9C4A2'; for (let x = 30; x < 320; x += 34) { g.fillRect(x, 88, 7, 26); g.strokeRect(x, 88, 7, 26); } g.beginPath(); g.moveTo(30, 96); g.lineTo(322, 96); g.moveTo(30, 106); g.lineTo(322, 106); g.stroke();
      // soil with layers, and stones
      const lay = ['#8A5A3A', '#7E5234', '#734B2F', '#68432A']; lay.forEach((c, k) => { g.fillStyle = c; g.fillRect(0, 138 + k*106, 800, 106); }); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 138); g.lineTo(800, 138); g.stroke();
      g.fillStyle = '#A07A55'; for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse((k*173) % 800, 160 + (k*97) % 380, 8 + k % 4*2, 5, 0, 0, 7); g.fill(); }
      // tunnels between dug spots (and from the barn down to the first)
      g.lineCap = 'round'; const tun = (a, b) => { g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.strokeStyle = '#3D2A1E'; g.lineWidth = 15; g.stroke(); };
      if (f[0] != null) tun({x:400, y:112}, SP[0]); SP.forEach((s, i) => { if (i && f[i] != null && f[s.p] != null) tun(SP[s.p], s); });
      // spots
      SP.forEach((s, i) => { const d = f[i] != null, can = W.canDig(p, i);
        if (d) { g.fillStyle = '#3D2A1E'; g.beginPath(); g.arc(s.x, s.y, 15, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); const u = BYID[f[i]], A = window.Arcade;
          g.fillStyle = {mult:'#F9BF01', cheap:'#A9B895', lucky:'#64CDF5', more:'#C9B46A', flat:'#E9B7C1', title:'#9B6AD8', pig:'#E8B4A6'}[u[2]]; g.beginPath(); g.arc(s.x, s.y, 9, 0, 7); g.fill(); g.stroke(); }
        else { g.fillStyle = can ? '#B08A5A' : '#94704C'; g.beginPath(); g.ellipse(s.x, s.y + 3, 15, 10, 0, Math.PI, 0); g.lineTo(s.x + 15, s.y + 5); g.lineTo(s.x - 15, s.y + 5); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
          if (can) { g.fillStyle = INK; g.font = '800 13px ' + ((window.Arcade && window.Arcade.font) || 'sans-serif'); g.textAlign = 'center'; g.fillText('?', s.x, s.y + 3); g.strokeStyle = '#F9BF01'; g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, 20, 0, 7); g.stroke(); } }
        if (sel == i) { g.strokeStyle = '#FBF7EE'; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.arc(s.x, s.y, 24, 0, 7); g.stroke(); g.setLineDash([]); } });
      // pigs on the farm (more with the pig upgrades); one goes down to dig
      const n = 1 + owns(p, 'pig').length, t = (performance.now() - T0)/1000; for (let k = 0; k < n; k++) { const x = 520 + ((t*14*(k % 2 ? 1 : -1) + k*90) % 240 + 240) % 240, dir = k % 2 ? 1 : -1; if (anim && k == 0) continue; pig(x, 100, k == 2 ? .7 : 1, dir, k == 3, false); }
      if (anim) { const s = SP[anim.i], k = Math.min(1, anim.t/.5); pig(s.x - 22, s.y - 4, 1, 1, false, k >= 1); if (k >= 1) { g.fillStyle = '#B08A5A'; for (let j = 0; j < 7; j++) { const a = j*.9 + anim.t*9; g.beginPath(); g.arc(s.x + Math.cos(a)*(10 + anim.t*12), s.y - 8 - Math.abs(Math.sin(a))*16, 3, 0, 7); g.fill(); } } } };
    cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left)/r.width*800, y = (e.clientY - r.top)/r.height*560; let best = null, bd = 26*26; SP.forEach((s, i) => { const d = (s.x - x)*(s.x - x) + (s.y - y)*(s.y - y); if (d < bd) { bd = d; best = i; } }); sel = best; fillInfo(); draw(); });
    W._dbg = {pos:i => { const r = cv.getBoundingClientRect(); return {x:r.left + SP[i].x/800*r.width, y:r.top + SP[i].y/560*r.height}; }, sel:i => { sel = i; fillInfo(); draw(); }};
    fillHead(); fillInfo(); requestAnimationFrame(draw); const idle = setInterval(() => { if (!cv.isConnected) { clearInterval(idle); return; } if (!anim) draw(); }, 120); };
})();
