// Wilderland Arcade · COG HOLLOW · COLDIRON PASS (cog-lv-coldiron.js, 33g). Stage 2a of specs/cog-levels.md. Loads after cog-levels.js.
// THE COLD: in Coldiron Pass every machine (not belts) that is not within 4 tiles of a burning HEATER works at half speed. Nothing breaks, ever.
// HEATER (Processing tab, 150 coins): takes coal from a belt (holds 12), burns 1 every 20 seconds (b.fuel = seconds left). Outside cold levels it does nothing.
// COBALT: cobalt ore patches (Base Camp, Frozen Ridge, Deep Drift) > Smelter: cobalt plate > Furnace: cobalt plate + steel + coal = blue steel.
// QUESTS: six, told by Hesper Kettlewick, the warden of the pass (original). Saved: G.lv.q.cold (index). The project and freight come in the next builds.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, TAU = Math.PI*2, k0 = K(), LVX = CX.lv; if (!k0 || !LVX) return;
  const R0 = 4, BURN0 = 20, HOLD = 12, RL = id => (CX.rl ? CX.rl(id) : 0) || 0, cold = () => LVX.cur() == 'cold';
  Object.assign(k0.IT, {cobalt_ore:{n:'Cobalt Ore', v:3, c:'#3f5fae'}, cobalt_plate:{n:'Cobalt Plate', v:10, c:'#5f86d8'}, blue_steel:{n:'Blue Steel', v:45, c:'#3a6ea8'}});
  k0.BD.heater = {n:'Heater', cost:150, grp:'proc', col:'#b5532f', d:'Burns coal from a belt (1 every 20 seconds) and keeps every machine within 4 tiles warm. In Coldiron Pass a machine out in the cold works at half speed.'};
  { const at = k0.TOOLS.indexOf('del'); if (!k0.TOOLS.includes('heater')) k0.TOOLS.splice(at < 0 ? k0.TOOLS.length : at, 0, 'heater'); }
  if (k0.BD.smelt && k0.BD.smelt.rec) k0.BD.smelt.rec.push({in:{cobalt_ore:1}, out:{cobalt_plate:1}, t:2});
  if (k0.BD.furnace && k0.BD.furnace.rec) k0.BD.furnace.rec.push({in:{cobalt_plate:1, steel:1, coal:1}, out:{blue_steel:1}, t:4});
  LVX.LV.cold.nodes.push([11, 8, 'cobalt_ore'], [12, 8, 'cobalt_ore'], [37, 11, 'cobalt_ore'], [38, 11, 'cobalt_ore'], [30, 19, 'cobalt_ore'], [31, 19, 'cobalt_ore']);
  LVX.LV.cold.rule = 'The cold: a machine more than 4 tiles from a burning Heater works at half speed. Heaters are in the Processing tab and burn coal.';
  // ---------- warmth ----------
  let warm = null, warmN = 0, lit = 0;
  const isMach = b => b.t != 'belt' && b.t != 'heater' && b.t != 'dock' && b.t != 'dock2' && !(CX.isLog && CX.isLog(b)) && (b.t == 'gath' || !!(K().BD[b.t] && K().BD[b.t].rec));
  const pre0 = CX.pre; CX.pre = (dt, list) => { const k = K(), W = k.GW, H = k.GH, R = R0 + RL('hreach'); if (!warm) warm = new Uint8Array(W*H); warm.fill(0); lit = 0;
    for (const b of list) { if (b.t != 'heater') continue; if ((b.fuel || 0) > 0) b.fuel -= dt; if ((b.fuel || 0) <= 0 && (b.inb.coal || 0) > 0) { b.inb.coal--; b.fuel = BURN0*(1 + .2*RL('hburn')); } if ((b.fuel || 0) <= 0) continue; lit++;
      for (let y = Math.max(0, b.y - R); y <= Math.min(H - 1, b.y + R); y++) for (let x = Math.max(0, b.x - R); x <= Math.min(W - 1, b.x + R); x++) warm[y*W + x] = 1; }
    if (cold()) { warmN = 0; for (const b of list) if (isMach(b) && warm[b.y*W + b.x]) warmN++; } if (pre0) pre0(dt, list); };
  const isCold = b => cold() && isMach(b) && !(warm && warm[b.y*K().GW + b.x]);
  // 33h COLD RESEARCH (Jonah, Dec 14; his picks: 20 / 40 / 80 research points, 2x at the end, Heaters not needed any more after that):
  //   cold1 Wool Lagging: a cold machine works at 0.75x. cold2 Frostproof Bearings: at 1x. cold3 Coldforged Engines: EVERY machine in Coldiron Pass at 2x, Heater or not.
  if (CX.RES && !CX.RES.some(r => r.id == 'cold1')) CX.RES.push({id:'cold1', n:'Wool Lagging', d:'Coldiron Pass: a machine out in the cold works at 0.75x instead of half speed.', rp:20, need:[]},
    {id:'cold2', n:'Frostproof Bearings', d:'Coldiron Pass: the cold no longer slows machines at all. Heaters are not needed.', rp:40, need:['cold1']},
    {id:'cold3', n:'Coldforged Engines', d:'Coldiron Pass: every machine works 2x as fast, Heater or not. The cold is on your side.', rp:80, need:['cold2']});
  const rs = id => !!(CX.rs && CX.rs(id)), coldF = () => rs('cold3') ? 2 : rs('cold2') ? 1 : rs('cold1') ? .75 : .5;
  const sp0 = CX.spd; CX.spd = b => (sp0 ? sp0(b) : 1)*(!cold() || !isMach(b) ? 1 : rs('cold3') ? 2 : isCold(b) ? coldF() : 1);
  const ac0 = CX.accept; CX.accept = (b, k, from) => { if (b.t == 'heater') { if (k != 'coal' || (b.inb.coal || 0) >= HOLD) return false; b.inb.coal = (b.inb.coal || 0) + 1; return true; } return ac0 ? ac0(b, k, from) : null; };
  // warm ground and cold machines, drawn over the floor
  const ov0 = CX.over2; CX.over2 = () => { const k = K(), G = k.G; if (G && warm) { const g = k.g, ts = k.ts, W = k.GW, t = k.now(), R = R0 + RL('hreach');
      for (const b of Object.values(G.b)) { const px = k.ox + b.x*ts, py = k.oy + b.y*ts;
        if (b.t == 'heater') { const on = (b.fuel || 0) > 0; if (on) { g.strokeStyle = 'rgba(242,160,70,.55)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.strokeRect(k.ox + (b.x - R)*ts + 1, k.oy + (b.y - R)*ts + 1, (2*R + 1)*ts - 2, (2*R + 1)*ts - 2); g.setLineDash([]); }
          const cx = px + ts/2, cy = py + ts/2, f = on ? 1 + Math.sin(t*9 + b.x)*.12 : 0; g.lineJoin = 'round'; g.strokeStyle = '#121313'; g.lineWidth = Math.max(1.5, ts*.06);
          if (on) { g.fillStyle = '#f2b441'; g.beginPath(); g.moveTo(cx, cy - ts*.3*f); g.quadraticCurveTo(cx + ts*.24, cy, cx + ts*.12, cy + ts*.2); g.lineTo(cx - ts*.12, cy + ts*.2); g.quadraticCurveTo(cx - ts*.24, cy, cx, cy - ts*.3*f); g.closePath(); g.fill(); g.stroke(); }
          else { g.fillStyle = '#EDE9D8'; g.font = '900 ' + Math.max(9, Math.round(ts*.3)) + 'px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('COAL?', cx, cy + ts*.1); } }
        else if (isCold(b) && coldF() < 1) { const cx = px + ts*.8, cy = py + ts*.2, r = ts*.14; g.strokeStyle = '#121313'; g.lineWidth = Math.max(3, ts*.1); g.lineCap = 'round'; for (let p = 0; p < 2; p++) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = i*TAU/6; g.moveTo(cx - Math.cos(a)*r, cy - Math.sin(a)*r); g.lineTo(cx + Math.cos(a)*r, cy + Math.sin(a)*r); } g.stroke(); g.strokeStyle = '#bfe6ff'; g.lineWidth = Math.max(1.5, ts*.045); } g.lineCap = 'butt'; } } }
    if (ov0) ov0(); };
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { if (q != 'blue_steel') return art0 ? art0(q, x, y, s, c) : false; const g = K().g; g.fillStyle = c; g.strokeStyle = '#121313'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s, y + s*.55); g.lineTo(x - s*.6, y - s*.55); g.lineTo(x + s*.6, y - s*.55); g.lineTo(x + s, y + s*.55); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - s*.45, y - s*.35, s*.9, s*.22); return true; };
  // ---------- Hesper Kettlewick's quests ----------
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const Q = [
    ['It is cold up here. Build a HEATER (Processing tab) and bring it coal on a belt until it burns.', () => lit > 0, 500],
    ['A machine with a little snowflake is out in the cold and works at half speed. Keep 5 machines warm at once.', () => warmN >= 5, 1000],
    ['The blue rock is cobalt. Smelt 20 cobalt plates.', G => (G.made.cobalt_plate || 0) >= 20, 2500],
    ['A Furnace makes BLUE STEEL from a cobalt plate, a steel and a coal. Make 10.', G => (G.made.blue_steel || 0) >= 10, 5000],
    ['Make Coldiron Pass earn 1,000 coins a minute.', () => K().rateNow()*60 >= 1000, 10000],
    ['Sell 100 blue steel at the dock.', G => (G.sold.blue_steel || 0) >= 100, 20000]];
  const qi = G => { const lv = G.lv; lv.q = lv.q || {}; return lv.q.cold | 0; };
  const ln0 = CX.quest && CX.quest.line; if (CX.quest) CX.quest.line = G => { if (!cold() || !G.lv) return ln0 ? ln0(G) : ''; const i = qi(G); return i < Q.length ? 'HESPER KETTLEWICK ' + (i + 1) + ' of ' + Q.length + ': ' + Q[i][0] + '  (+' + fmt(Q[i][2]) + ')' : 'Coldiron Pass: every quest done. Now build the Great Hearth: tap Project at the top.'; };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const k = K(), G = k.G; if (!G || !G.lv || !cold()) return; const i = qi(G); if (i < Q.length && Q[i][1](G)) { G.coins += Q[i][2]; G.lv.q.cold = i + 1; k.say('Hesper Kettlewick: well done! +' + fmt(Q[i][2]) + ' coins', 3.5); k.save(); } };
  CX.cold = {Q, R:R0, BURN:BURN0, isCold, state:() => ({lit, warmN, q:K().G && K().G.lv ? qi(K().G) : 0})};
})();
