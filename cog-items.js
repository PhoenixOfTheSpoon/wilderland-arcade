// Wilderland Arcade · COG HOLLOW materials and machines (cog-items.js, 31m, Stage 2 of Jonah's Dec 10 brief).
// 34 things in all (the old 8 + 26 new), chains up to 6 steps (tin ore > tin plate > bronze > pipe > steam engine > automaton).
//   Raw (new patches on the map): tin ore, silver ore, sand, wood, stone, water, oil.  Coal finally matters: the Furnace, Glassworks and Blender burn it.
//   Middle: tin plate, silver bar, steel (+ slag, a byproduct to sell or send away), bronze, glass, plank, brick, bolt, spring, pipe, lens, circuit, grease.
//   Big inventions (Grand Assembler): pocket watch, music box, telescope, steam engine, automaton.
// Machines (the "Factory" tools, they unlock with the quests in cog-quests.js): Furnace F, Blender B, Lathe L, Glassworks G, Circuit Bench N, Grand Assembler K.
// A machine with more than one recipe takes whatever it can make, or you pick one recipe on its card (b.rc). Perk: Furnace Mk IV makes no slag.
// Everything placed stays put: the new patches only add places to dig (a belt already on one keeps working).
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K;
  const NEWIT = {
    tin_ore:{n:'Tin Ore', v:1, c:'#b8bcc4'}, silver_ore:{n:'Silver Ore', v:2, c:'#d8dce8'}, sand:{n:'Sand', v:1, c:'#e8cf8a'}, wood:{n:'Wood', v:1, c:'#8a5a32'}, stone:{n:'Stone', v:1, c:'#9a9088'}, water:{n:'Water', v:1, c:'#5aa8d8'}, oil:{n:'Oil', v:2, c:'#2a2026'},
    tin_plate:{n:'Tin Plate', v:4, c:'#dfe3ea'}, silver_bar:{n:'Silver Bar', v:8, c:'#eef0f6'}, steel:{n:'Steel', v:14, c:'#7a8698'}, slag:{n:'Slag', v:1, c:'#5a4a44'}, bronze:{n:'Bronze', v:6, c:'#c8823a'}, glass:{n:'Glass', v:7, c:'#bfe6f2'},
    plank:{n:'Plank', v:3, c:'#c8945a'}, brick:{n:'Brick', v:5, c:'#b8543a'}, bolt:{n:'Bolt', v:2, c:'#a8b0bc'}, spring:{n:'Spring', v:9, c:'#c0c8d4'}, pipe:{n:'Pipe', v:16, c:'#b8743a'}, lens:{n:'Lens', v:18, c:'#9fd8f0'},
    circuit:{n:'Circuit', v:50, c:'#3a8a5a'}, grease:{n:'Grease', v:6, c:'#6a5a2a'},
    pocket_watch:{n:'Pocket Watch', v:180, c:'#E8C25A'}, music_box:{n:'Music Box', v:160, c:'#a8603a'}, telescope:{n:'Telescope', v:200, c:'#8a6a3a'}, steam_engine:{n:'Steam Engine', v:260, c:'#5a6a7a'}, automaton:{n:'Automaton', v:900, c:'#c9a24a'}};
  // new patches on the fixed map (old ones untouched). [x, y, item]
  const NEWNODES = [[16, 1, 'tin_ore'], [17, 1, 'tin_ore'], [19, 11, 'silver_ore'], [10, 12, 'sand'], [11, 12, 'sand'], [0, 8, 'wood'], [0, 9, 'wood'], [6, 0, 'stone'], [7, 0, 'stone'], [18, 3, 'water'], [17, 12, 'oil'], [13, 1, 'coal']];
  // unl = the quest (0-based, all chapters) that brings the machine in
  // 32h (Jonah: "add a new tab called processing … everything that's required to make everything like glass lens circuits", answered: unlocked now):
  // Furnace, Blender, Lathe, Glassworks and Circuit Bench live on the Processing tab and need no quest (was = the quest that used to unlock them).
  // Then (Jonah: "make every machine available off the bat"): the Grand Assembler too. Nothing is quest-locked any more.
  const NEWBD = {
    furnace:{n:'Furnace', cost:120, key:'f', grp:'proc', was:10, col:'#7a3a2a', d:'Burns coal. Steel from 2 iron plates (and slag), or bricks from stone and water.', rec:[{in:{iron_plate:2, coal:1}, out:{steel:1, slag:1}, t:3}, {in:{stone:2, water:1}, out:{brick:2}, t:2.5}]},
    blend:{n:'Blender', cost:150, key:'b', grp:'proc', was:15, col:'#8a6a3a', d:'Bronze from copper and tin plates, or grease from oil and coal.', rec:[{in:{copper_plate:1, tin_plate:1}, out:{bronze:2}, t:2.5}, {in:{oil:2, coal:1}, out:{grease:1}, t:2}]},
    lathe:{n:'Lathe', cost:140, key:'l', grp:'proc', was:18, col:'#4a6a7a', d:'Bolts, springs, pipes and planks: pick one on its card.', rec:[{in:{iron_plate:1}, out:{bolt:3}, t:1.5}, {in:{steel:1}, out:{spring:2}, t:2}, {in:{bronze:2}, out:{pipe:1}, t:2.5}, {in:{wood:1}, out:{plank:2}, t:1.2}]},
    glass:{n:'Glassworks', cost:180, key:'g', grp:'proc', was:22, col:'#3a7a8a', d:'Glass from 2 sand and a coal; lenses from 2 glass.', rec:[{in:{sand:2, coal:1}, out:{glass:1}, t:2.5}, {in:{glass:2}, out:{lens:1}, t:3}]},
    circuit:{n:'Circuit Bench', cost:400, key:'n', grp:'proc', was:24, col:'#2a6a4a', d:'3 wire, a silver bar and glass make a circuit.', rec:[{in:{wire:3, silver_bar:1, glass:1}, out:{circuit:1}, t:4}]},
    grand:{n:'Grand Assembler', cost:800, key:'k', grp:'adv', was:26, col:'#6a4a8a', d:'The big inventions: pocket watch, music box, telescope, steam engine and the automaton.', rec:[
      {in:{clock:1, silver_bar:2, glass:1}, out:{pocket_watch:1}, t:5}, {in:{clock:1, plank:3, spring:2}, out:{music_box:1}, t:5}, {in:{lens:2, pipe:2, bolt:4}, out:{telescope:1}, t:6},
      {in:{pipe:3, steel:3, brick:4}, out:{steam_engine:1}, t:8}, {in:{steam_engine:1, circuit:2, grease:2}, out:{automaton:1}, t:12}]}};
  const SMELT_ADD = [{in:{tin_ore:1}, out:{tin_plate:1}, t:1.5}, {in:{silver_ore:1}, out:{silver_bar:1}, t:2}];
  let done = false;
  const init = () => { const k = K(); if (!k || done) return; done = true;
    Object.assign(k.IT, NEWIT); for (const n of NEWNODES) if (!k.NODES.some(o => o[0] == n[0] && o[1] == n[1])) k.NODES.push(n);
    Object.assign(k.BD, NEWBD); for (const r of SMELT_ADD) if (!k.BD.smelt.rec.some(q => q.in[Object.keys(r.in)[0]])) k.BD.smelt.rec.push(r);
    k.BD.smelt.d = 'Ore in, plate or bar out (iron, copper, tin, silver).';
    const at = k.TOOLS.indexOf('split'); k.TOOLS.splice(at < 0 ? k.TOOLS.indexOf('del') : at, 0, ...Object.keys(NEWBD)); };
  CX.NEWBD = NEWBD; CX.NEWIT = NEWIT; CX.NEWNODES = NEWNODES;
  // a Factory machine is locked until its quest comes up (the 8 goals first, then the quests in order)
  CX.qProg = G => G.goal >= K().GOALS.length ? (G.q || 0) : -1;
  CX.locked = t => { const b = K().BD[t]; if (!b || b.unl == null) return ''; const G = K().G; return G && CX.qProg(G) >= b.unl ? '' : 'The ' + b.n + ' comes with a quest later on'; };
  // Furnace Mk IV makes no slag (on top of whatever cog-machines.js does)
  const outN0 = CX.outN; CX.outN = (b, k, n) => { if (b.t == 'furnace' && k == 'slag' && (b.mk || 1) >= 4) return 0; return outN0 ? outN0(b, k, n) : n; };
  // ---------- the recipe picker on a machine card ----------
  const more0 = CX.cardMore; CX.cardMore = (b, card) => { if (more0) more0(b, card); const k = K(), R = k.BD[b.t] && k.BD[b.t].rec; if (!R || R.length < 2) return;
    const sec = k.el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}); sec.append(k.el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Recipe'), k.el('div', {fontSize:'13px'}, 'Any: it makes whatever it has the things for. Pick one and it only takes in what that recipe needs.'));
    const opt = (i, kids) => { const on = (b.rc == null ? -1 : b.rc) == i, bt = k.el('button', {display:'flex', alignItems:'center', gap:'3px', flexWrap:'wrap', border:'2px solid #121313', background:on ? '#D5F367' : '#fff', borderRadius:'10px', padding:'4px 8px', margin:'3px 0', cursor:'pointer', font:'700 12px "Uncut Sans",system-ui,sans-serif', color:'#121313', width:'100%'});
      bt.dataset.rc = i; bt.append(...kids); bt.onclick = () => { if (i < 0) delete b.rc; else b.rc = i; k.save(); CX.card(b); }; sec.append(bt); };
    opt(-1, [k.el('span', null, 'Any recipe')]);
    R.forEach((r, i) => { const kids = []; Object.entries(r.in).forEach(([q, n], j) => { if (j) kids.push(k.el('span', null, '+')); kids.push(k.el('span', null, n + ' '), CX.icon(q, 20)); }); kids.push(k.el('span', {margin:'0 4px'}, '→')); Object.entries(r.out).forEach(([q, n]) => kids.push(k.el('span', null, n + ' '), CX.icon(q, 20), k.el('span', null, k.IT[q].n + ' '))); opt(i, kids); });
    card.append(sec); };
  // ---------- art: icons for the new things ----------
  CX.itemArt = (k, x, y, s, c) => { const kk = K(), g = kk.g, line = (w) => { g.strokeStyle = '#121313'; g.lineWidth = w || Math.max(1, s*.18); g.lineJoin = 'round'; g.lineCap = 'round'; };
    const fill = (col) => { g.fillStyle = col; g.fill(); }, poly = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    const rock = (col) => { poly([[-1, .3], [-.4, -.8], [.6, -.6], [1, .4], [0, .8]]); fill(col); };
    switch (k) {
      case 'tin_ore': rock(c); g.fillStyle = '#eef6ff'; for (const [a, b2] of [[-.4, -.2], [.3, .1], [-.05, .45]]) g.fillRect(x + a*s, y + b2*s, s*.28, s*.28); return true;
      case 'silver_ore': rock('#8a8fa0'); g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i*Math.PI/4, r = i % 2 ? s*.15 : s*.5; g.lineTo(x + Math.cos(a)*r, y - s*.05 + Math.sin(a)*r); } g.closePath(); g.fill(); return true;
      case 'stone': g.fillStyle = c; g.beginPath(); g.ellipse(x, y + s*.1, s, s*.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(x - s*.3, y - s*.2, s*.35, s*.18, -.3, 0, TAU); g.fill(); return true;
      case 'sand': poly([[-1, .6], [-.5, -.2], [0, -.55], [.5, -.2], [1, .6]]); fill(c); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - s*.2, y - s*.2, s*.25, s*.15); return true;
      case 'wood': g.fillStyle = c; kk.rr(x - s, y - s*.45, s*2, s*.9, s*.4); g.fill(); g.fillStyle = '#e0b07a'; g.beginPath(); g.ellipse(x + s*.75, y, s*.25, s*.42, 0, 0, TAU); g.fill(); line(1); g.beginPath(); g.ellipse(x + s*.75, y, s*.1, s*.18, 0, 0, TAU); g.stroke(); return true;
      case 'water': case 'oil': g.fillStyle = c; g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s*.9, y - s*.1, x + s*.8, y + s*.8, x, y + s*.8); g.bezierCurveTo(x - s*.8, y + s*.8, x - s*.9, y - s*.1, x, y - s); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (k == 'oil' ? .35 : .6) + ')'; g.beginPath(); g.arc(x - s*.25, y + s*.15, s*.18, 0, TAU); g.fill(); return true;
      case 'silver_bar': case 'bronze': poly([[-1, .45], [-.7, -.45], [.7, -.45], [1, .45]]); fill(c); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x - s*.55, y - s*.35, s*1.1, s*.18); return true;
      case 'steel': g.fillStyle = c; g.fillRect(x - s, y - s*.6, s*2, s*.3); g.fillRect(x - s, y + s*.3, s*2, s*.3); g.fillRect(x - s*.18, y - s*.4, s*.36, s*.8); return true;
      case 'slag': g.fillStyle = c; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i*TAU/9, r = s*(.6 + ((i*7) % 4)*.12); g.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r*.8); } g.closePath(); g.fill(); g.fillStyle = '#ff8a3c'; g.fillRect(x - s*.15, y - s*.1, s*.25, s*.2); return true;
      case 'glass': g.fillStyle = c; g.globalAlpha = .85; g.fillRect(x - s*.8, y - s*.8, s*1.6, s*1.6); g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, s*.15); g.beginPath(); g.moveTo(x - s*.4, y + s*.3); g.lineTo(x + s*.3, y - s*.4); g.stroke(); return true;
      case 'plank': g.fillStyle = c; g.fillRect(x - s, y - s*.35, s*2, s*.7); g.strokeStyle = 'rgba(90,50,20,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - s*.8, y - s*.1); g.lineTo(x + s*.7, y - s*.05); g.moveTo(x - s*.5, y + s*.15); g.lineTo(x + s*.9, y + s*.12); g.stroke(); return true;
      case 'brick': g.fillStyle = c; g.fillRect(x - s, y - s*.5, s*2, s); g.strokeStyle = '#e8c0a8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s*.5); g.lineTo(x, y); g.moveTo(x - s*.5, y); g.lineTo(x - s*.5, y + s*.5); g.moveTo(x + s*.5, y); g.lineTo(x + s*.5, y + s*.5); g.stroke(); return true;
      case 'bolt': g.fillStyle = c; g.fillRect(x - s*.15, y - s*.3, s*.3, s*1.2); poly([[-.5, -.3], [-.25, -.75], [.25, -.75], [.5, -.3]]); fill('#8a929e'); return true;
      case 'spring': g.strokeStyle = c; g.lineWidth = Math.max(1.5, s*.2); g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(x + (i % 2 ? .6 : -.6)*s, y - s + i*s/4); g.stroke(); return true;
      case 'pipe': g.fillStyle = c; g.fillRect(x - s, y - s*.35, s*2, s*.7); g.fillStyle = '#8a4a1a'; g.fillRect(x - s, y - s*.5, s*.3, s); g.fillRect(x + s*.7, y - s*.5, s*.3, s); return true;
      case 'lens': g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s*.5, s*.9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x - s*.15, y - s*.3, s*.12, s*.25, 0, 0, TAU); g.fill(); return true;
      case 'circuit': g.fillStyle = c; g.fillRect(x - s*.9, y - s*.7, s*1.8, s*1.4); g.strokeStyle = '#E8C25A'; g.lineWidth = Math.max(1, s*.12); g.beginPath(); g.moveTo(x - s*.7, y - s*.3); g.lineTo(x, y - s*.3); g.lineTo(x + s*.3, y + s*.2); g.moveTo(x - s*.6, y + s*.35); g.lineTo(x + s*.6, y + s*.35); g.stroke(); g.fillStyle = '#121313'; g.fillRect(x + s*.1, y - s*.55, s*.45, s*.4); return true;
      case 'grease': g.fillStyle = '#8a8a90'; kk.rr(x - s*.6, y - s*.6, s*1.2, s*1.4, s*.2); g.fill(); g.fillStyle = c; g.fillRect(x - s*.6, y - s*.1, s*1.2, s*.45); g.fillStyle = '#5a5a60'; g.fillRect(x - s*.2, y - s*.9, s*.4, s*.3); return true;
      case 'pocket_watch': kk.circ(x, y + s*.1, s*.85, c); kk.circ(x, y + s*.1, s*.62, '#fff6dc'); g.strokeStyle = c; g.lineWidth = Math.max(1, s*.15); g.beginPath(); g.arc(x, y - s*.9, s*.22, 0, TAU); g.stroke(); g.strokeStyle = '#3a2a10'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y + s*.1); g.lineTo(x + s*.3, y - s*.2); g.stroke(); return true;
      case 'music_box': g.fillStyle = c; g.fillRect(x - s*.9, y - s*.2, s*1.8, s*.9); g.fillStyle = '#d88a5a'; poly([[-.95, -.2], [-.8, -.7], [.8, -.7], [.95, -.2]]); g.fill(); g.fillStyle = '#F9BF01'; g.fillRect(x - s*.15, y - s*.05, s*.3, s*.2); return true;
      case 'telescope': g.save(); g.translate(x, y); g.rotate(-.5); g.fillStyle = c; g.fillRect(-s, -s*.25, s*1.4, s*.5); g.fillStyle = '#E8C25A'; g.fillRect(s*.3, -s*.35, s*.7, s*.7); g.fillStyle = '#9fd8f0'; g.fillRect(s*.9, -s*.25, s*.12, s*.5); g.restore(); return true;
      case 'steam_engine': g.fillStyle = c; kk.rr(x - s*.9, y - s*.3, s*1.4, s*.9, s*.3); g.fill(); g.fillStyle = '#3a3a40'; g.fillRect(x + s*.2, y - s*1, s*.3, s*.8); kk.circ(x + s*.65, y + s*.45, s*.35, '#8a929e'); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x + s*.35, y - s*1.05, s*.2, 0, TAU); g.fill(); return true;
      case 'automaton': g.fillStyle = c; kk.rr(x - s*.5, y - s*.3, s, s*.9, s*.2); g.fill(); kk.rr(x - s*.4, y - s*.95, s*.8, s*.6, s*.2); g.fill(); kk.circ(x - s*.15, y - s*.65, s*.1, '#121313'); kk.circ(x + s*.15, y - s*.65, s*.1, '#121313'); kk.circ(x, y + s*.15, s*.18, '#E8C25A'); g.fillStyle = '#7a6a3a'; g.fillRect(x - s*.7, y - s*.2, s*.2, s*.6); g.fillRect(x + s*.5, y - s*.2, s*.2, s*.6); return true; }
    return false; };
  // ---------- art: the new machines (inside the body the game draws) ----------
  CX.machArt = (b, cx, cy, busy, t) => { const kk = K(), g = kk.g, ts = kk.ts;
    if (b.t == 'furnace') { g.fillStyle = '#2a1a14'; kk.rr(cx - ts*.22, cy - ts*.05, ts*.44, ts*.25, 4); g.fill(); g.fillStyle = busy ? '#ff9a3c' : '#5a2a1a'; g.beginPath(); g.moveTo(cx - ts*.14, cy + ts*.18); g.quadraticCurveTo(cx, cy - ts*.12 - (busy ? Math.sin(t*9)*3 : 0), cx + ts*.14, cy + ts*.18); g.fill(); g.fillStyle = '#3a2a24'; g.fillRect(cx - ts*.08, cy - ts*.3, ts*.16, ts*.2); }
    else if (b.t == 'blend') { kk.circ(cx, cy, ts*.2, '#d8c8a8'); g.strokeStyle = '#6a4a2a'; g.lineWidth = 3; const a = busy ? t*6 : 0; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a)*ts*.17, cy + Math.sin(a)*ts*.17); g.moveTo(cx, cy); g.lineTo(cx - Math.cos(a)*ts*.17, cy - Math.sin(a)*ts*.17); g.stroke(); }
    else if (b.t == 'lathe') { g.fillStyle = '#c8ccd4'; g.fillRect(cx - ts*.24, cy - ts*.06, ts*.48, ts*.12); kk.gearShape(cx - ts*.2, cy, ts*.09, '#8a929e', busy ? t*8 : 0); g.fillStyle = '#E8C25A'; g.fillRect(cx + ts*.05 + (busy ? Math.sin(t*5)*ts*.05 : 0), cy - ts*.18, ts*.06, ts*.12); }
    else if (b.t == 'glass') { g.fillStyle = '#9fd8f0'; g.beginPath(); g.arc(cx, cy + ts*.04, ts*.16, 0, TAU); g.fill(); g.fillStyle = '#d8eef6'; g.fillRect(cx - ts*.03, cy - ts*.28, ts*.06, ts*.16); if (busy) { g.fillStyle = 'rgba(255,170,60,.8)'; g.beginPath(); g.arc(cx, cy + ts*.04, ts*.06 + Math.sin(t*6)*ts*.02, 0, TAU); g.fill(); } }
    else if (b.t == 'circuit') { g.fillStyle = '#3a8a5a'; g.fillRect(cx - ts*.22, cy - ts*.16, ts*.44, ts*.32); g.strokeStyle = '#E8C25A'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - ts*.18, cy - ts*.05); g.lineTo(cx, cy - ts*.05); g.lineTo(cx + ts*.08, cy + ts*.08); g.stroke(); if (busy && Math.sin(t*10) > 0) kk.circ(cx + ts*.14, cy - ts*.08, ts*.04, '#D5F367'); }
    else if (b.t == 'grand') { kk.gearShape(cx - ts*.12, cy + ts*.04, ts*.11, '#d8dce8', busy ? t*2 : 0); kk.gearShape(cx + ts*.12, cy + ts*.04, ts*.11, '#E8C25A', busy ? -t*2 : 0); g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(cx - ts*.14, cy - ts*.16); g.lineTo(cx - ts*.08, cy - ts*.28); g.lineTo(cx, cy - ts*.18); g.lineTo(cx + ts*.08, cy - ts*.28); g.lineTo(cx + ts*.14, cy - ts*.16); g.closePath(); g.fill(); } };
  init(); const ld = CX.loaded; CX.loaded = G => { init(); if (ld) ld(G); };
})();
