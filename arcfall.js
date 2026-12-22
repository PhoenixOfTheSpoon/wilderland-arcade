// Wilderland Arcade · ARCFALL KINGDOM (arcfall.js, 38n). Jonah, Dec 19: "design an open world slash game where you have a bow a sword and you make wide sweeping arcs
// to attack throughout an openworld kingdom" (top-down 2D; tap = a wide arc, hold = a bigger sweep up to a full spin), Dec 20: "I wanted it in the wilderland arcade".
// Its own overlay and its own save (gdata.arc), no tickets, loaded only when it opens (modelled on openLiz). Everything is drawn by code: no art files.
// Each open builds a fresh game inside WL.open, so nothing leaks between profiles; WL.close removes every listener. Low detail = fewer particles, no screen shake.
(function () {
'use strict';
const WL = window.WLArc = window.WLArc || {}, D = window.WLArcData; let closer = null;
const CSS = `#wlarc{--ink:#1b1626;--panel:#241d33;--line:#3b3052;--text:#f3ecff;--dim:#b9add0;--gold:#ffd166;--red:#ff5d73;--green:#7be08a;--blue:#7cc7ff}
#wlarc *{box-sizing:border-box}
#wlarc{position:fixed;inset:0;z-index:60;background:var(--ink);color:var(--text);font:600 15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden;overscroll-behavior:none;-webkit-user-select:none;user-select:none;touch-action:none}
#wlarc button{font:inherit;color:inherit;cursor:pointer}


#af-cv{position:fixed;inset:0;width:100%;height:100%;display:block;background:#17202b}
#af-hud{position:fixed;left:0;right:0;top:0;padding:10px 12px;display:flex;gap:10px;align-items:flex-start;pointer-events:none;flex-wrap:wrap}
#wlarc .pill{background:rgba(27,22,38,.78);border:2px solid rgba(255,255,255,.12);border-radius:12px;padding:5px 10px;display:flex;gap:6px;align-items:center;font-variant-numeric:tabular-nums}
#af-hearts{display:flex;gap:3px}
#af-hearts i{width:18px;height:16px;display:block;background:var(--red);clip-path:path("M9 16 L1.5 8.5 A4.3 4.3 0 0 1 9 3.2 A4.3 4.3 0 0 1 16.5 8.5 Z")}
#af-hearts i.off{background:#5a4a6c}
#af-hearts i.half{background:linear-gradient(90deg,var(--red) 50%,#5a4a6c 50%)}
#wlarc .dot{width:12px;height:12px;border-radius:50%;display:inline-block}
#af-quest{margin-left:auto;max-width:min(46vw,420px);text-align:right;flex-direction:column;align-items:flex-end;gap:0}
#af-quest small{color:var(--dim);font-weight:600}
#af-toast{position:fixed;left:50%;top:18%;transform:translateX(-50%);font-size:26px;font-weight:800;letter-spacing:.04em;text-shadow:0 2px 0 #000,0 0 18px rgba(0,0,0,.6);opacity:0;transition:opacity .5s;pointer-events:none;text-align:center}
#af-toast small{display:block;font-size:14px;font-weight:600;color:var(--dim);letter-spacing:0}
#af-hint{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:rgba(27,22,38,.85);border:2px solid var(--gold);border-radius:12px;padding:8px 14px;display:none}
#af-topbtns{position:fixed;right:12px;bottom:12px;display:flex;gap:8px}
#af-topbtns button{background:rgba(27,22,38,.78);border:2px solid rgba(255,255,255,.14);border-radius:10px;padding:6px 10px}

#af-touch{position:fixed;inset:0;pointer-events:none;display:none}
#af-stick{position:absolute;left:22px;bottom:70px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);pointer-events:auto}
#af-knob{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.35)}
#wlarc .tb{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.3);background:rgba(27,22,38,.6);pointer-events:auto;font-weight:800;display:flex;align-items:center;justify-content:center}
#af-tSword{right:24px;bottom:84px;width:92px;height:92px;border-color:var(--gold)}
#af-tBow{right:126px;bottom:62px;width:70px;height:70px;border-color:var(--blue)}
#af-tDash{right:44px;bottom:186px;width:62px;height:62px}
#af-tUse{right:126px;bottom:144px;width:58px;height:58px;display:none;border-color:var(--green)}

#wlarc .ov{position:fixed;inset:0;background:rgba(15,11,24,.82);display:none;align-items:center;justify-content:center;padding:16px;z-index:5}
#wlarc .card{background:var(--panel);border:2px solid var(--line);border-radius:18px;padding:22px;max-width:560px;width:100%;max-height:92vh;overflow:auto}
#wlarc .card h1{margin:0 0 4px;font-size:34px;letter-spacing:.02em;color:var(--gold)}
#wlarc .card h2{margin:0 0 10px;font-size:22px}
#wlarc .card p{margin:6px 0;color:var(--dim);font-weight:500}
#wlarc .keys{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;margin:14px 0;font-weight:600}
#wlarc .keys b{color:var(--gold);white-space:nowrap}
#wlarc .big{background:var(--gold);color:#2a1d00;border:0;border-radius:12px;padding:11px 20px;font-weight:800;font-size:17px;margin:8px 8px 0 0}
#wlarc .ghost{background:transparent;border:2px solid var(--line);border-radius:12px;padding:9px 16px;margin:8px 8px 0 0}
#wlarc .up{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--line)}
#wlarc .up div{flex:1}.up small{display:block;color:var(--dim);font-weight:500}
#wlarc .up button{background:#3a2f55;border:2px solid var(--line);border-radius:10px;padding:7px 12px;min-width:92px}
#wlarc .up button:disabled{opacity:.45;cursor:default}
#af-mapcv{width:min(100%,calc(50vh*1.633));margin:0 auto;cursor:pointer;height:auto;border-radius:10px;border:2px solid var(--line);display:block}
#wlarc .trav{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}#wlarc .trav b{width:100%;color:var(--green)}#wlarc .trav button{background:#26402f;border:2px solid var(--green);border-radius:10px;padding:7px 12px}#wlarc .trav button:disabled{background:transparent;border-color:var(--line);color:var(--dim);cursor:default}#wlarc .trav small{width:100%;color:var(--dim);font-weight:500}
#wlarc .legend{display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;color:var(--dim);font-size:13px}`;
const HTML = `<canvas id="af-cv"></canvas>
<div id="af-hud">
  <div class="pill"><div id="af-hearts"></div></div>
  <div class="pill"><span class="dot" id="af-icCoin" style="background:var(--gold)"></span><span id="af-coins">0</span></div>
  <div class="pill" title="Arrows"><span class="dot" style="background:var(--blue)"></span><span id="af-arrows">0</span></div>
  <div class="pill" title="Crown shards"><span id="af-icShard" style="color:var(--gold)">&#9670;</span><span id="af-shards">0</span>/4</div>
  <div class="pill" id="af-quest"><span id="af-qt">Explore the kingdom</span><small id="af-qs"></small></div>
</div>
<div id="af-toast"></div>
<div id="af-hint"></div>
<div id="af-topbtns"><button id="af-bQuit">Leave</button><button id="af-bHelp">How to play (H)</button><button id="af-bMap">Map (M)</button><button id="af-bPause">Pause (P)</button></div>


<div id="af-touch">
  <div id="af-stick"><div id="af-knob"></div></div>
  <div class="tb" id="af-tSword">Sword</div><div class="tb" id="af-tBow">Bow</div><div class="tb" id="af-tDash">Dash</div><div class="tb" id="af-tUse">Use</div>
</div>


<div class="ov" id="af-oTitle" style="display:flex"><div class="card">
  <img id="af-titleImg" alt="" src="art/arcfall/title.webp" style="width:100%;border-radius:12px;display:block;margin-bottom:12px" onerror="this.remove()">
  <h1>Arcfall Kingdom</h1>
  <p>The Hollow King has sealed himself in the keep at the top of the world. Four crown shards, held by the wardens of the four wild regions, open his gate. Take your sword and your bow.</p>
  <div class="keys">
    <b>Move</b><span>WASD or arrow keys &middot; left stick on touch. The hero faces the way you walk.</span>
    <b>Sword</b><span>Left click or J. Tap for a wide arc. Hold, then let go, for a bigger sweep up to a full spin.</span>
    <b>Bow</b><span>Hold right click (or F, K or Shift) to pull the string back, then let go to shoot. The bow locks onto the nearest enemy (you see marks around it) and the hero turns to face it. With no enemy near he shoots the way he faces. Hold longer for a stronger shot; a full pull turns the arrow gold and it goes through enemies. On touch, hold the Bow button and let go.</span>
    <b>Dash</b><span>Space or L. You cannot be hurt while dashing.</span>
    <b>Shrines</b><span>E to rest: heal, save, and spend coins on upgrades.</span>
  </div>
  <button class="big" id="af-bPlay">Play</button><button class="ghost" id="af-bHelp0">How to play</button><button class="ghost" id="af-bQuit0">Leave</button>
  <p id="af-saveNote" style="font-size:13px"></p>
</div></div>
<div class="ov" id="af-oShrine"><div class="card">
  <h2>Shrine</h2><p>You are healed and your journey is saved. You come back here if you fall.</p>
  <div id="af-ups"></div>
  <div class="trav" id="af-trav1"></div>
  <button class="big" id="af-bLeave">Back to the road</button>
</div></div>
<div class="ov" id="af-oMap"><div class="card" style="max-width:720px">
  <h2>The kingdom</h2><canvas id="af-mapcv"></canvas>
  <div class="legend"><span><span class="dot" style="background:#fff"></span> You</span><span><span class="dot" style="background:#7be08a"></span> Shrine</span><span><span class="dot" style="background:#ff5d73"></span> Camp</span><span><span class="dot" style="background:#ffd166"></span> Warden</span><span><span class="dot" style="background:#c77dff"></span> Rematch</span><span><span class="dot" style="background:#6b6480"></span> Done</span></div>
  <div class="trav" id="af-trav2"></div>
  <button class="big" id="af-bMapX">Close</button>
</div></div>
<div class="ov" id="af-oHelp"><div class="card">
  <h2>How to play</h2>
  <div class="keys">
    <b>Move</b><span>WASD or arrow keys. On touch, the left stick. The hero faces the way you walk, and swings and shoots that way.</span>
    <b>Sword</b><span>Left click or J. Tap for a wide arc. Hold, then let go, for a bigger sweep, up to a full spin.</span>
    <b>Bow</b><span>Hold right click (or F, K or Shift) to pull the string back, then let go to shoot. The bow locks onto the nearest enemy (you see marks around it) and the hero turns to face it. With no enemy near he shoots the way he faces. Hold longer for a stronger shot; a full pull turns the arrow gold and it goes through enemies. Arrows come back over time. On touch, hold the Bow button and let go.</span>
    <b>Dash</b><span>Space or L. You cannot be hurt while dashing.</span>
    <b>Enemies</b><span>They glow before they attack: step or dash away, then strike. A sword sweep knocks their shots out of the air.</span>
    <b>Shrines</b><span>Press E next to one to heal, save and buy upgrades with coins. If you fall, you come back at your last shrine.</span>
    <b>Goal</b><span>Clear the three camps in a region and its warden appears. Beat four wardens for four crown shards, then enter the Hollow Keep in the north.</span>
    <b>Travel</b><span>Open the map (M) and pick a green shrine you have found, or use the Travel buttons, to go straight there. Not in the middle of a fight.</span>
    <b>Rematches</b><span>Go back to the arena of a warden you have beaten and press E at the purple crown. Every win makes the next rematch harder and pays more coins.</span>
    <b>Map</b><span>M shows the kingdom. P pauses.</span>
  </div>
  <button class="big" id="af-bHelpX">Got it</button>
</div></div>
<div class="ov" id="af-oPause"><div class="card"><h2>Paused</h2><p>Your journey saves at shrines.</p><button class="big" id="af-bResume">Keep going</button><button class="ghost" id="af-bHelp2">How to play</button><button class="ghost" id="af-bQuit2">Leave the kingdom</button></div></div>
<div class="ov" id="af-oWin"><div class="card"><h1>The kingdom is free</h1><p>The Hollow King is gone and the keep stands open. You can keep roaming, and every warden you have beaten, the Hollow King too, will fight you again at the purple crown in its arena.</p><button class="big" id="af-bWinX">Keep roaming</button></div></div>`;
WL.isOpen = () => !!closer;
WL.close = () => { if (closer) { const c = closer; closer = null; c(); } };
WL.open = api => { if (closer) return;
if (!document.getElementById('wlarc-css')) { const st = document.createElement('style'); st.id = 'wlarc-css'; st.textContent = CSS; document.head.appendChild(st); }
const root = document.createElement('div'); root.id = 'wlarc'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Arcfall Kingdom'); root.innerHTML = HTML; document.body.appendChild(root);
const offs = [], on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); }; let dead = false;
closer = () => { dead = true; try { if (running) { S.hp = Math.max(1, P.hp); save(); } } catch (e) {} offs.forEach(f => { try { f(); } catch (e) {} }); root.remove(); WL._dbg = null; try { api.closed && api.closed(); } catch (e) {} };
// ---------- helpers ----------
const TAU = Math.PI*2, TS = 40, CH = 16, OX = 96, OW = 192, OH = 144, WW = 392, WH = 240;   /* the old 192 x 144 map lies inside the new world, OX tiles from the left: its tiles, camps, chests and shrines never move against each other */
let W = WW, H = WH;
const $ = id => root.querySelector('#af-' + id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a)*k;
const hash = (x, y) => { let n = (x*374761393 + y*668265263) | 0; n = (n ^ (n >> 13))*1274126177 | 0; return ((n ^ (n >> 16)) >>> 0)/4294967296; };
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a)*sx + (c - a)*sy + (a - b - c + d)*sx*sy; };
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches || !!(api.lowFx && api.lowFx());

// ---------- the drawn art (38o; Jonah's arcfall-kingdom-complete-art.zip, packed into art/arcfall/*.webp) ----------
// Every picture is optional: img(k) returns null until its file has loaded (or for ever if it fails) and the old code-drawn shapes are used instead.
// 39j: every character is seen from above and is turned to the way it faces.
const IMG = {}; let artOff = false;
const img = k => { if (artOff) return null; let o = IMG[k]; if (!o) { o = IMG[k] = {im:new Image(), ok:false}; o.im.onload = () => { const go = b => { if (b) o.im = b; o.ok = true; if (['ground', 'objects', 'ground2', 'deco', 'things'].includes(k)) chunks.clear(); if (k == 'icons') iconsReady(); }; if (window.createImageBitmap) createImageBitmap(o.im).then(go, () => go()); else go(); };   /* 39j: unpacked before its first use, not in the middle of a fight */ o.im.onerror = () => { o.bad = true; }; o.im.src = 'art/arcfall/' + k + '.webp'; } return o.ok ? o.im : null; };
const HERO = {idle:[0, 4, 5], walk:[4, 8, 10], slash:[12, 6], charge:[18, 4, 8], spin:[22, 8], draw:[30, 4], shoot:[34, 3], dash:[37, 4, 12], hurt:[41, 3], fall:[44, 6]};
const EKIND = ['slime', 'wolf', 'bandit', 'archer', 'wisp', 'golem'], EAN = {idle:[0, 4, 5], walk:[4, 8, 10], attack:[12, 8], hurt:[20, 4], defeat:[24, 6]};
const BAN = {idle:[0, 4, 5], walk:[4, 8, 10], lunge:[12, 8], ring:[20, 8], slam:[28, 8], hurt:[36, 4], defeat:[40, 8]};
const OBJ = ['tree-meadow', 'tree-forest', 'tree-marsh', 'tree-ember', 'tree-snow', 'rock', 'rock-ember', 'bush', 'bush-snow', 'chest', 'shrine', 'camp', 'camp-done', 'wall', 'gate'];
// the new sheets: pic(sheet, name) = [image, x, y, cell]
const SHEET = {things:[D.THINGS, 128, 12], big:[D.BIG, 224, 6], gear:[D.GEARPIC, 72, 12], deco:[D.DECO, 64, 8], ground2:[D.G2, 128, 6]}, SIX = {};
for (const k in SHEET) { SIX[k] = {}; SHEET[k][0].forEach((n, i) => { SIX[k][n] = i; }); }
const pic = (sh, n) => { const im = img(sh), i = SIX[sh][n]; if (!im || i == null) return null; const [, C, c] = SHEET[sh]; return [im, i % c*C, Math.floor(i/c)*C, C]; };
const put = (sh, n, cx, by, D2) => { const p = pic(sh, n); if (!p) return false; g.drawImage(p[0], p[1], p[2], p[3], p[3], cx - D2/2, by - D2, D2, D2); return true; };   /* standing on (cx, by) */
const fx2 = (n, u, x, y, D2, a) => { const i = D.FX2.indexOf(n), im = img('fx2'); if (!im || i < 0) return false; const f = Math.max(0, Math.min(3, Math.floor(u*4))), sx = (i % 2*4 + f)*128, sy = (i >> 1)*128; if (a != null) { g.save(); g.translate(x, y); g.rotate(a - Math.PI/2); g.drawImage(im, sx, sy, 128, 128, -D2/2, -D2/2, D2, D2); g.restore(); } else g.drawImage(im, sx, sy, 128, 128, x - D2/2, y - D2/2, D2, D2); return true; };
const ICONS = ['coin', 'heart', 'heart-empty', 'shard', 'icon-sword', 'icon-arc', 'icon-bow', 'icon-quiver', 'icon-dash'], ICON = {};
const TOPC = 128, BTC = 224;   /* 39j: cell sizes of enemies-top and boss1-top .. boss5-top (Jonah's arcfall-kingdom-complete-overhead.zip: seen from above, facing down the picture, centred on the cell) */
const cellAt = (im, i, C, cols) => [(i % cols)*C, Math.floor(i/cols)*C, C, C];
const loopF = (a, t) => a[0] + Math.floor(t*a[2]) % a[1], onceF = (a, u) => a[0] + Math.min(a[1] - 1, Math.floor(u*a[1]));
// an overhead character, turned to the angle it faces
const sprT = (im, i, C, cols, x, y, D, a, rowOff) => { const c = cellAt(im, i, C, cols); g.save(); g.translate(x, y); g.rotate(a - Math.PI/2); g.drawImage(im, c[0], c[1] + (rowOff || 0), C, C, -D/2, -D/2, D, D); g.restore(); };
const spr = (im, i, C, cols, x, y, D, flip, rowOff) => { const c = cellAt(im, i, C, cols); if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(im, c[0], c[1] + (rowOff || 0), C, C, -D/2, y, D, D); g.restore(); } else g.drawImage(im, c[0], c[1] + (rowOff || 0), C, C, x - D/2, y, D, D); };
function iconsReady() { try { const im = IMG.icons.im; ICONS.forEach((k, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(im, i*64, 0, 64, 64, 0, 0, 64, 64); ICON[k] = c.toDataURL(); }); root.classList.add('af-art'); for (const [id, k] of [['icCoin', 'coin'], ['icShard', 'shard']]) { const e = $(id); if (e) { e.style.background = 'url(' + ICON[k] + ') center/contain no-repeat'; e.textContent = ''; e.style.width = e.style.height = '20px'; e.style.borderRadius = '0'; e.style.display = 'inline-block'; } } hudKey = ''; } catch (e) {} }

// ---------- the world ----------
// terrain: 0 meadow 1 forest floor 2 marsh 3 ember 4 snow 5 deep water 6 shallows 7 path 8 keep stone
// objects: 0 none 1 tree 2 rock 3 bush 4 chest 5 shrine 6 wall 7 gate
const REG = D.OLD.map(q => ({...q})).concat([{n:'The Hollow Keep', x:0, y:0, t:8, tier:3, pool:[], tr:[1], col:'#9a94a8'}], D.NEW.map(q => ({...q}))), OLDR = [0, 1, 2, 3, 4], NEWR = [6, 7, 8, 9, 10];
const KEEP = {x:96, y:26, r:13}, START = {x:96, y:118};
const SHEETOF = id => D.BOSS[id] ? D.BOSS[id].sheet : null;
let terr = new Uint8Array(W*H), obj = new Uint8Array(W*H), reg = new Uint8Array(W*H), props = new Map();
const I = (x, y) => y*W + x, inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const POI = {shrines:[], camps:[], bosses:[], chests:[]};
// the old kingdom, exactly the formula it always had (saves hold its camp and chest numbers): made on its own small map, then laid into the big one
function genOld() { const W = OW, H = OH, terr = new Uint8Array(W*H), obj = new Uint8Array(W*H), reg = new Uint8Array(W*H), I = (x, y) => y*W + x, inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H, POI = {shrines:[], camps:[], bosses:[], chests:[]}, REG = D.OLD;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const wx = x + (noise(x/9, y/9) - .5)*16, wy = y + (noise(x/9 + 50, y/9) - .5)*16; let best = 0, bd = 1e9; REG.forEach((r, i) => { const d = (wx - r.x)**2 + (wy - r.y)**2; if (d < bd) { bd = d; best = i; } });
    const i = I(x, y); reg[i] = best; let t = REG[best].t; const edge = Math.min(x, y, W - 1 - x, H - 1 - y) + (noise(x/6, y/6) - .5)*5;
    const lake = noise(x/11 + 9, y/11 + 3); if (edge < 5 || lake > .74) t = 5; else if (edge < 6.5 || lake > .69 || (best == 2 && noise(x/5, y/5 + 20) > .56)) t = 6;
    terr[i] = t; const h = hash(x, y), D = [[.03, .012, .05], [.2, .02, .07], [.05, .015, .09], [.012, .13, .01], [.1, .05, .02]][best];
    obj[i] = t >= 5 ? 0 : h < D[0] ? 1 : h < D[0] + D[1] ? 2 : h < D[0] + D[1] + D[2] ? 3 : 0; }
  const clear = (cx, cy, r, t) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (inb(x, y) && (x - cx)**2 + (y - cy)**2 <= r*r + 1) { obj[I(x, y)] = 0; if (terr[I(x, y)] >= 5 || t != null) terr[I(x, y)] = t != null ? t : REG[reg[I(x, y)]].t; } };
  const road = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)*1.5); for (let k = 0; k <= n; k++) { const u = k/n, x = Math.round(lerp(a.x, b.x, u) + Math.sin(u*9 + a.x)*2.2*Math.sin(u*Math.PI)), y = Math.round(lerp(a.y, b.y, u) + Math.cos(u*7 + a.y)*2.2*Math.sin(u*Math.PI)); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (inb(x + dx, y + dy) && reg[I(x + dx, y + dy)] != 5) { terr[I(x + dx, y + dy)] = 7; obj[I(x + dx, y + dy)] = 0; } } };
  // the keep: stone floor, a wall round it, a gate on the south side
  clear(KEEP.x, KEEP.y, KEEP.r + 3); for (let y = KEEP.y - KEEP.r - 1; y <= KEEP.y + KEEP.r + 1; y++) for (let x = KEEP.x - KEEP.r - 1; x <= KEEP.x + KEEP.r + 1; x++) { const d = Math.hypot(x - KEEP.x, y - KEEP.y); if (d <= KEEP.r + .5) { terr[I(x, y)] = 8; reg[I(x, y)] = 5; obj[I(x, y)] = d > KEEP.r - 1 ? 6 : 0; } }
  for (let dx = -1; dx <= 1; dx++) for (let y = KEEP.y + KEEP.r - 2; y <= KEEP.y + KEEP.r + 1; y++) { obj[I(KEEP.x + dx, y)] = y <= KEEP.y + KEEP.r ? 7 : 0; terr[I(KEEP.x + dx, y)] = 8; }
  REG.forEach((r, ri) => { road(START, r); if (ri) road(r, {x:KEEP.x, y:KEEP.y + KEEP.r + 3}); });
  road(START, {x:KEEP.x, y:KEEP.y + KEEP.r + 3});
  clear(START.x, START.y, 5); POI.shrines.push({x:START.x, y:START.y - 3, r:0});
  REG.forEach((r, ri) => { if (ri) { clear(r.x, r.y, 3); POI.shrines.push({x:r.x, y:r.y, r:ri}); }
    for (let k = 0; k < 3; k++) { const a = hash(ri*7 + k, 91)*1.2 + k*TAU/3 + ri, d = 14 + hash(ri, k*5)*6, x = clamp(Math.round(r.x + Math.cos(a)*d), 12, W - 13), y = clamp(Math.round(r.y + Math.sin(a)*d*.8), 12, H - 13); if (Math.hypot(x - KEEP.x, y - KEEP.y) < KEEP.r + 8) continue; clear(x, y, 4); road(r, {x, y}); POI.camps.push({x, y, r:ri, id:ri*3 + k}); }
    if (ri) { const a = Math.atan2(r.y - 72, r.x - 96), x = clamp(Math.round(r.x + Math.cos(a)*13), 14, W - 15), y = clamp(Math.round(r.y + Math.sin(a)*11), 14, H - 15); clear(x, y, 6); road(r, {x, y}); clear(x, y, 5); POI.bosses.push({x, y, r:ri, id:ri}); } });
  POI.bosses.push({x:KEEP.x, y:KEEP.y - 2, r:5, id:5});
  POI.shrines.forEach(s => { obj[I(s.x, s.y)] = 5; });
  for (let k = 0; k < 26; k++) { for (let tr = 0; tr < 40; tr++) { const x = 10 + Math.floor(hash(k, tr*3 + 1)*(W - 20)), y = 10 + Math.floor(hash(k*5 + 2, tr)*(H - 20)), i = I(x, y); if (terr[i] < 5 && !obj[i] && reg[i] != 5 && Math.hypot(x - START.x, y - START.y) > 8) { obj[i] = 4; POI.chests.push({x, y, id:k}); break; } } }
  return {terr, obj, reg, POI}; }
const mix = (x, y) => { let h = Math.imul(x + 977, 374761393) ^ Math.imul(y + 331, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 2246822519); return ((h ^ h >>> 15) >>> 0)/4294967296; };   /* a well mixed one for the new lands: no rows */
const setProp = (x, y, n, o) => { if (!inb(x, y)) return; const i = I(x, y); obj[i] = o && o.flat ? 14 : 15; props.set(i, Object.assign({n}, o)); };
function clearAt(cx, cy, r) { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (inb(x, y) && (x - cx)**2 + (y - cy)**2 <= r*r + 1) { const i = I(x, y); if ([4, 5, 6, 7].includes(obj[i])) continue; obj[i] = 0; props.delete(i); if (terr[i] == 5 || terr[i] == 6) terr[i] = REG[reg[i]].t; } }
function roadTo(a, b, wob) { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)*1.6), w = wob == null ? 2.6 : wob; for (let k = 0; k <= n; k++) { const u = k/n, x = Math.round(lerp(a.x, b.x, u) + Math.sin(u*9 + a.x)*w*Math.sin(u*Math.PI)), y = Math.round(lerp(a.y, b.y, u) + Math.cos(u*7 + a.y)*w*Math.sin(u*Math.PI)); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (inb(x + dx, y + dy)) { const i = I(x + dx, y + dy); if ([4, 5, 6, 7].includes(obj[i]) || terr[i] == 8) continue; terr[i] = terr[i] == 5 || terr[i] == 6 || terr[i] == 14 ? 14 : 7; obj[i] = 0; } } }
function genWorld() { const Q = genOld(); for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { const a = y*OW + x, b = I(x + OX, y); terr[b] = Q.terr[a]; obj[b] = Q.obj[a]; reg[b] = Q.reg[a]; }
  for (const k in Q.POI) POI[k] = Q.POI[k].map(q => ({...q, x:q.x + OX})); KEEP.x += OX; START.x += OX; OLDR.forEach(k => { REG[k].x += OX; }); REG[5].x = KEEP.x; REG[5].y = KEEP.y;
  // the new lands, around it
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (x >= OX && x < OX + OW && y < OH) continue; const wx = x + (noise(x/9 + 300, y/9) - .5)*18, wy = y + (noise(x/9 + 350, y/9 + 40) - .5)*18; let best = 6, bd = 1e9; for (const k of NEWR) { const d = (wx - REG[k].x)**2 + (wy - REG[k].y)**2*1.3; if (d < bd) { bd = d; best = k; } }
    const i = I(x, y), R = REG[best]; reg[i] = best; let t = R.t; const edge = Math.min(x, y, W - 1 - x, H - 1 - y) + (noise(x/6 + 200, y/6) - .5)*5 - (best == 8 ? (y - H + 16 > 0 ? 3 : 0) : 0), lake = noise(x/12 + 109, y/12 + 63), dry = best == 9 ? .09 : 0; if (edge < 5 || lake > .76 + dry) t = 5; else if (edge < 6.5 || lake > .71 + dry) t = 6;
    terr[i] = t; const h = mix(x, y), d = R.dens; obj[i] = t == 5 || t == 6 ? 0 : h < d[0] ? 1 : h < d[0] + d[1] ? 2 : h < d[0] + d[1] + d[2] ? 3 : 0; }
  const P0 = k => ({x:REG[k].x, y:REG[k].y}); [[1, 6], [4, 6], [1, 7], [0, 8], [2, 8], [2, 9], [3, 10], [6, 7], [7, 8], [8, 9], [9, 10]].forEach(([a, b]) => roadTo(P0(a), P0(b)));
  NEWR.forEach((ri, q) => { const R = REG[ri]; clearAt(R.x, R.y, 4); POI.shrines.push({x:R.x, y:R.y, r:ri});
    for (let k = 0; k < 4; k++) { let x, y, tr = 0; do { const a = hash(ri*7 + k, 291 + tr)*1.1 + k*TAU/4 + ri, d = 20 + hash(ri + tr, k*5 + 77)*16; x = clamp(Math.round(R.x + Math.cos(a)*d*1.2), 11, W - 12); y = clamp(Math.round(R.y + Math.sin(a)*d), 11, H - 12); tr++; } while (tr < 40 && ((x > OX - 6 && x < OX + OW + 6 && y < OH + 6) || reg[I(x, y)] != ri || Math.hypot(x - R.bx, y - R.by) < 14 || POI.camps.some(c => Math.hypot(c.x - x, c.y - y) < 16))); clearAt(x, y, 4); roadTo(R, {x, y}, 1.6); POI.camps.push({x, y, r:ri, id:100 + q*4 + k}); }
    clearAt(R.bx, R.by, 7); roadTo(R, {x:R.bx, y:R.by}, 2); clearAt(R.bx, R.by, 6); POI.bosses.push({x:R.bx, y:R.by, r:ri, id:ri}); });
  POI.shrines.forEach(s => { obj[I(s.x, s.y)] = 5; });
  // pieces that nobody can reach (an island behind deep water): their chest gets a small bridge to the land centre
  const seen = new Uint8Array(W*H), q = [[START.x, START.y]]; seen[I(START.x, START.y)] = 1; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const i = I(nx, ny); if (seen[i] || terr[i] == 5 || (obj[i] && obj[i] != 4 && obj[i] != 3 && obj[i] != 7)) continue; seen[i] = 1; q.push([nx, ny]); } }
  for (let k = 0; k < 44; k++) for (let tr = 0; tr < 200; tr++) { const x = 9 + Math.floor(mix(k*31 + 400, tr*3 + 1)*(W - 18)), y = 9 + Math.floor(mix(k*57 + 402, tr*7)*(H - 18)), i = I(x, y); if (!seen[i] || terr[i] < 9 || terr[i] > 13 || obj[i] || POI.camps.concat(POI.bosses, POI.shrines).some(c => Math.hypot(c.x - x, c.y - y) < 7) || POI.chests.some(c => Math.hypot(c.x - x, c.y - y) < 15)) continue; obj[i] = 4; POI.chests.push({x, y, id:100 + k}); break; }
  POI.camps.concat(POI.bosses).forEach(c => { if (c.id >= 6 && !seen[I(c.x, c.y)] && !(c.id < 100 && c.x > OX && c.x < OX + OW && c.y < OH)) roadTo(c, REG[reg[I(c.x, c.y)]], 1); });
  if (D.build) D.build({W, H, I, inb, terr, obj, reg, props, POI, REG, START, KEEP, hash, setProp, clearAt, roadTo, OX, OW, OH});
  // flat little things on the ground, drawn into the ground itself
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = I(x, y), t = terr[i]; if (obj[i] || t == 5 || t == 7 || t == 8 || t == 14 || reg[i] == 5) continue; const h = mix(x + 77, y + 901); if (t == 6) { if (h > .955) deco.set(i, 'lily-pad'); continue; } if (h > .92) { const L = D.LANDDECO[reg[i]]; if (L) deco.set(i, L[Math.floor(mix(x + 5, y + 13)*L.length)]); } } }
const deco = new Map();
genWorld();
const WALKON = {0:1, 4:1, 10:1, 14:1};   /* chests, cut bushes and flat things do not block */
const blocked = (tx, ty) => { if (!inb(tx, ty)) return true; const i = I(tx, ty), t = terr[i]; if (t == 5 || (t >= 20 && (t - 20) % 3)) return true; const o = obj[i]; return o == 7 ? !S.gate : !WALKON[o]; };

// ---------- save ----------
const fresh = () => ({x:START.x, y:START.y, coins:0, up:{sword:0, arc:0, bow:0, quiver:0, heart:0}, camps:[], bosses:[], chests:[], cut:[], gate:false, won:false, hp:null, shr:[0], rem:{}, wv:2});
let S = fresh(), hadSave = false;
// the save lives in the arcade profile (gdata.arc). Loading only ADDS missing fields; nothing is ever reset.
try { const c = api.cloud.get(); if (c && c.up) { S = Object.assign(fresh(), c); if (!c.wv) { S.x += OX; S.wv = 2; }   /* saves from before the big world */ S.up = Object.assign(fresh().up, c.up); hadSave = true;
  if (!Array.isArray(c.shr)) { S.shr = [0]; POI.shrines.forEach(q => { if (q.r && ((S.x == q.x && S.y == q.y) || S.bosses.includes(q.r) || POI.camps.some(k => k.r == q.r && S.camps.includes(k.id)))) S.shr.push(q.r); }); }   /* older saves: the shrine you rested at last and every land where you have cleared something */
  if (!S.rem || typeof S.rem != 'object') S.rem = {}; } } catch (e) {}
const save = () => { try { api.cloud.set(S); } catch (e) {} };
const applySave = () => { POI.chests.forEach(c => { if (S.chests.includes(c.id)) obj[I(c.x, c.y)] = 0; }); };
applySave();

// ---------- player, enemies ----------
const UPS = [
  {k:'sword', n:'Sharper sword', d:'+1 sword damage', max:5, cost:l => 30 + l*35},
  {k:'arc', n:'Wider arc', d:'A wider, longer sweep on every swing', max:4, cost:l => 40 + l*40},
  {k:'bow', n:'Stronger bow', d:'+1 arrow damage', max:5, cost:l => 30 + l*35},
  {k:'quiver', n:'Bigger quiver', d:'+3 arrows, and they come back faster', max:4, cost:l => 25 + l*30},
  {k:'heart', n:'Heart charm', d:'+1 heart', max:6, cost:l => 50 + l*50}];
const maxHp = () => 6 + S.up.heart*2 + S.bosses.length*2 + (gear.hp || 0), quiver = () => 8 + S.up.quiver*3 + (gear.quiver || 0);
const P = {x:0, y:0, r:11, hp:6, face:0, inv:0, dash:0, dashCd:0, dx:0, dy:0, swing:null, swCd:0, charge:-1, draw:-1, arrows:8, arT:0, step:0, moving:false};
const place = () => { P.x = (S.x + .5)*TS; P.y = (S.y + 1.6)*TS; P.hp = S.hp == null ? maxHp() : Math.min(maxHp(), S.hp); P.arrows = quiver(); };
const EDEF = {boss:{hp:46, spd:74, r:26, dmg:2, col:'#ffd166', ai:'boss', coin:60, heavy:4, at:null}}; for (const k in D.E) EDEF[k] = D.E[k]; EDEF.archer = D.E.ranger;
const TR = D.TIER, rollTier = (R, up) => { let h = Math.random(), t = 1; for (let k = 0; k < R.tr.length; k++) { h -= R.tr[k]; if (h <= 0) { t = k + 1; break; } t = k + 1; } return Math.min(5, t + (up || 0)); };
let haz = [], enemies = [], shots = [], drops = [], fx = [], texts = [], activeCamp = null, bossE = null, shake = 0, hitstop = 0, T = 0, running = false, paused = false;
const BCOL = ['', '#58b368', '#4fb3c9', '#f08a4b', '#bfe6ff', '#b07cff']; for (const k in D.BOSS) BCOL[k] = D.BOSS[k].col;
const walk = (x, y) => !blocked(Math.floor(x/TS), Math.floor(y/TS));
// spawn: tier is a plain health multiplier (wardens, tests); spawnT makes a real T1 to T6 enemy
function spawnT(kind, x, y, tr, extra) { const q = TR[tr], e = spawn(kind, x, y, q.hp, Object.assign({tr}, extra)); e.r = EDEF[kind].r*q.r; e.dmg += q.dmg; e.sp = q.spd; if (tr == 6) { e.legend = D.T6[kind]; e.roar = 1; } return e; }
function spawn(kind, x, y, tier, extra) { if (kind == 'archer') kind = 'ranger'; const d = EDEF[kind], e = Object.assign({k:kind, tr:1, x, y, vx:0, vy:0, r:d.r, hp:Math.ceil(d.hp*tier), dmg:d.dmg, st:'idle', t:hash(x | 0, y | 0)*1.5, cd:.6, flash:0, kx:0, ky:0, tier, face:0, home:{x, y}}, extra || {}); e.max = e.hp; enemies.push(e); return e; }
const freeSpot = (cx, cy, rad) => { for (let k = 0; k < 30; k++) { const a = Math.random()*TAU, d = Math.random()*rad, x = cx + Math.cos(a)*d, y = cy + Math.sin(a)*d; if (walk(x, y) && walk(x + 12, y) && walk(x - 12, y) && walk(x, y + 12)) return [x, y]; } return null; };

// ---------- input ----------
const keys = {}, mouse = {x:0, y:0, has:false}; let touchMode = false, stick = {x:0, y:0, id:null};
const cv = $('cv'), g = cv.getContext('2d'); const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || ''); let VW = 0, VH = 0, DPR = 1, ZOOM = 1;
const resize = () => { DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = Math.round(VW*DPR); cv.height = Math.round(VH*DPR); ZOOM = clamp(Math.min(VW, VH*1.6)/900, .62, 1.25); };
on(window, 'resize', resize); resize();
const swordDown = () => { if (!running || paused) return; if (P.charge < 0 && P.draw < 0) P.charge = 0; };
const swordUp = () => { if (P.charge >= 0) { doSwing(P.charge); P.charge = -1; } };
const bowDown = () => { if (!running || paused) return; if (P.draw < 0 && P.charge < 0 && P.arrows > 0) P.draw = 0; else if (P.arrows <= 0) say('Out of arrows', P.x, P.y - 24, '#7cc7ff'); };
const bowUp = () => { if (P.draw >= 0) { fire(P.draw); P.draw = -1; } };
const dash = () => { if (!running || paused || P.dashCd > 0) return; let dx = P.dx, dy = P.dy; if (!dx && !dy) { dx = Math.cos(P.face); dy = Math.sin(P.face); } const n = Math.hypot(dx, dy) || 1; P.dvx = dx/n; P.dvy = dy/n; P.dash = .2; P.dashCd = .75; P.inv = Math.max(P.inv, .28); };
on(window, 'keydown', e => { if (typing(e)) return; e.stopPropagation(); if (e.repeat) { if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault(); return; } const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; keys[k] = true; if (k == ' ' || k == 'l') { e.preventDefault(); dash(); } if (k == 'j') swordDown(); if (k == 'k' || k == 'f' || k == 'Shift') bowDown(); if (k == 'h') toggleHelp(); if (k == 'e') use(); if (k == 'm') toggleMap(); if (k == 'p' || k == 'Escape') togglePause(); if (k.startsWith('Arrow')) e.preventDefault(); }, true);
on(window, 'keyup', e => { if (typing(e)) return; e.stopPropagation(); const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; keys[k] = false; if (k == 'j') swordUp(); if (k == 'k' || k == 'f' || k == 'Shift') bowUp(); }, true);
cv.addEventListener('pointermove', e => { if (e.pointerType != 'touch') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true; } });
cv.addEventListener('pointerdown', e => { if (e.pointerType == 'touch') { setTouch(); return; } mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true; if (e.button == 0) swordDown(); if (e.button == 2) bowDown(); });
on(window, 'pointerup', e => { if (e.pointerType == 'touch') return; if (e.button == 0) swordUp(); if (e.button == 2) bowUp(); });
on(root, 'contextmenu', e => e.preventDefault());
on(window, 'blur', () => { for (const k in keys) keys[k] = false; P.charge = -1; P.draw = -1; });
const setTouch = () => { if (touchMode) return; touchMode = true; $('touch').style.display = 'block'; $('topbtns').style.bottom = 'auto'; $('topbtns').style.top = '52px'; };
on(root, 'touchstart', setTouch, {passive:true});
{ const st = $('stick'), kn = $('knob'); const mv = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left - 65)/50, y = (e.clientY - r.top - 65)/50; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } stick.x = x; stick.y = y; kn.style.left = 40 + x*40 + 'px'; kn.style.top = 40 + y*40 + 'px'; };
  st.addEventListener('pointerdown', e => { stick.id = e.pointerId; st.setPointerCapture(e.pointerId); mv(e); }); st.addEventListener('pointermove', e => { if (e.pointerId == stick.id) mv(e); });
  const end = e => { if (e.pointerId == stick.id) { stick.id = null; stick.x = stick.y = 0; kn.style.left = kn.style.top = '40px'; } }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  const hold = (id, d, u) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); d(); }); if (u) { b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); } };
  hold('tSword', swordDown, swordUp); hold('tBow', bowDown, bowUp); hold('tDash', dash); hold('tUse', () => use()); }

// ---------- combat ----------
const say = (s, x, y, col) => { texts.push({s, x, y, col:col || '#fff', t:0}); if (texts.length > 30) texts.shift(); };
const puff = (x, y, col, n, sp) => { if (fx.length > 220) return; for (let k = 0; k < (reduced ? Math.ceil(n/3) : n); k++) { const a = Math.random()*TAU, v = (sp || 90)*(.4 + Math.random()); fx.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, t:0, life:.35 + Math.random()*.3, col, r:2 + Math.random()*3}); } };
// 39e Jonah, Dec 21: "make it so the hero doesn't point toward your cursor make it go in the direction your going wasd". The hero faces the way he last walked; the sword
// swings that way. The bow shoots that way too, with a little help: an enemy within about 25 degrees of straight ahead (and 520 px) is aimed at exactly.
// 40k Jonah, Dec 22: "add auto target for bow make sure player automatically faces the same way too". Pulling the bow locks onto an enemy on the screen (520 px at most): the
// nearest one, a little sooner if it is in front, and one with a free line of fire before one behind a tree or a wall. The lock holds while the bow is pulled (until that enemy
// falls, leaves or gets covered while another is open), the hero turns with it, and the arrow leads a moving enemy a little. No enemy near: he shoots the way he faces.
const BUSHC = {3:'#ff9a3c', 4:'#dfeaf5', 6:'#e08a3a', 7:'#a080e0', 9:'#e8c050', 10:'#a090c0'};
const BOWR = 520; let target = null;
const onScr = e => Math.abs(e.x - P.x) < VW/2/ZOOM - 8 && Math.abs(e.y - P.y) < VH/2/ZOOM - 8;
const openLine = e => { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy), n = Math.ceil(d/14); for (let k = 1; k < n; k++) { const tx = Math.floor((P.x + dx*k/n)/TS), ty = Math.floor((P.y + dy*k/n)/TS); if (blocked(tx, ty) && inb(tx, ty) && terr[I(tx, ty)] != 5) return false; } return true; };
const okT = e => e && e.hp > 0 && enemies.includes(e) && Math.hypot(e.x - P.x, e.y - P.y) <= BOWR && onScr(e);
const findTarget = () => { if (okT(target) && openLine(target)) return target; let best = null, bd = 1e9; for (const e of enemies) { if (!okT(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, v = Math.hypot(dx, dy)*(1 + .5*Math.abs(angDiff(Math.atan2(dy, dx), P.face))/Math.PI) + (openLine(e) ? 0 : 2000) - (e == target ? 60 : 0); if (v < bd) { bd = v; best = e; } } return best; };
const aimAngle = k => { target = findTarget(); const e = target; if (!e) return P.face; const t = Math.min(.5, Math.hypot(e.x - P.x, e.y - P.y)/(330 + 330*(k || 1))); return Math.atan2(e.y + (e.mvy || 0)*t - P.y, e.x + (e.mvx || 0)*t - P.x); };
// the red corner marks round the enemy the bow is locked onto
function drawTarget() { if (P.draw < 0 || !okT(target)) return; const e = target, R = e.r + 12 + (reduced ? 0 : Math.sin(T*8)*2), full = P.draw >= .7; g.save(); g.translate(e.x, e.y); g.lineCap = 'round'; for (const [col, w] of [['#1b1626', 6], [full ? '#ffd166' : '#fff', 3]]) { g.strokeStyle = col; g.lineWidth = w; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(0, 0, R, q*TAU/4 + .45, q*TAU/4 + 1.12); g.stroke(); } } g.restore(); }
const chargeK = c => clamp((c - .28)/.85, 0, 1);
function doSwing(c) { if (P.swCd > 0) return; const k = chargeK(c), a = S.up.arc;
  P.swing = {t:0, dur:.2 + k*.12, ang:P.face, arc:lerp((150 + a*18)*Math.PI/180, TAU, k), rad:lerp(62 + a*7, 104 + a*9, k), dmg:Math.round((2 + S.up.sword)*lerp(1, 2.4, k)), hit:new Set(), k, dir:Math.random() < .5 ? 1 : -1};
  P.swCd = .26 + k*.2; if (k > .6 && !reduced) shake = Math.max(shake, 5); }
function fire(d) { if (P.arrows <= 0) return; const k = clamp(d/.7, .25, 1), a = aimAngle(k); P.face = a; P.hold = .3; P.arrows--; P.shot = .22; shots.push({x:P.x + Math.cos(a)*14, y:P.y + Math.sin(a)*14, vx:Math.cos(a)*(330 + 330*k), vy:Math.sin(a)*(330 + 330*k), t:0, life:.5 + k*.7, dmg:Math.round((2 + S.up.bow)*(k >= 1 ? 1.6 : .6 + k*.4)), mine:true, pierce:k >= 1 ? 3 : 1, hit:new Set(), r:5}); }
function hurtE(e, dmg, ang, kb) { if (e.hp <= 0) return; e.hp -= dmg; e.flash = .14; e.kx += Math.cos(ang)*kb/((EDEF[e.k].heavy || 1)*(e.tr > 4 ? 1.5 : 1)); e.ky += Math.sin(ang)*kb/((EDEF[e.k].heavy || 1)*(e.tr > 4 ? 1.5 : 1)); say(String(dmg), e.x, e.y - e.r - 6, '#ffe9a8'); if (e.st == 'idle' || e.st == 'hide') e.st = 'chase';
  if (e.hp <= 0) { puff(e.x, e.y, EDEF[e.k].col, e.k == 'boss' ? 40 : 12, e.k == 'boss' ? 200 : 110); fx.push({end:sheetK(e), x:e.x, y:e.y, D:sizeOf(e), a:e.fa == null ? e.face : e.fa, t:0, life:e.boss ? 1.1 : .7, old:e.boss && !sheetK(e) ? 'boss' + e.bid + '-top' : ''}); fx.push({sp:'fx-puff', x:e.x, y:e.y - 6, D:e.boss ? 150 : 70, t:0, life:.45}); const n = Math.round(e.boss ? EDEF.boss.coin*(.7 + e.tier*.5) : EDEF[e.k].coin*TR[e.tr].coin*1.2*(1 + (gear.coin || 0))); for (let k = 0; k < Math.min(12, Math.ceil(n/3)); k++) drops.push({x:e.x, y:e.y, vx:(Math.random() - .5)*160, vy:(Math.random() - .5)*160, t:0, v:Math.ceil(n/Math.min(12, Math.ceil(n/3))), k:'coin'}); if (Math.random() < .1 || e.k == 'boss') drops.push({x:e.x, y:e.y, vx:0, vy:-40, t:0, k:'heart'}); if (e.legend) { shake = 10; toast(e.legend + ' is beaten!', 'A legend of the kingdom'); fx.push({f2:'level-up', x:e.x, y:e.y, D:190, t:0, life:.8}); } mod('kill', e); if (e.k == 'boss') bossDown(e); } }
function hurtP(dmg, ang, slow) { if (P.inv > 0 || !running) return; dmg = gear.guard ? Math.max(1, dmg - (Math.random() < gear.guard ? 1 : 0)) : dmg; if (mod('hurt', dmg)) return; P.hp -= dmg; P.inv = .9; P.kx = Math.cos(ang)*240; P.ky = Math.sin(ang)*240; if (slow) P.slow = gear.nosnare ? .5 : slow > 1 ? slow*1.2 : 1.6; if (!reduced) shake = Math.max(shake, 7); puff(P.x, P.y, '#ff5d73', 8); P.charge = -1; P.draw = -1; if (P.hp <= 0) fall(); }
// ---------- parts: arcfall-town.js, arcfall-dungeon.js and arcfall-events.js hang on to the game here ----------
let gear = {}, MODS = []; const mod = (ev, a, b) => { let r; for (const m of MODS) if (m[ev]) { try { const q = m[ev](a, b); if (q) r = q; } catch (e) { console.error('[arcfall] ' + ev, e); } } return r; };
function fall() { if (mod('fall')) return; say('You fall...', P.x, P.y - 30, '#ff5d73'); enemies = enemies.filter(e => e.camp == null && !e.boss); activeCamp = null; bossE = null; shots = []; haz = []; S.hp = null; place(); cam.x = P.x; cam.y = P.y; P.inv = 2; toast('Back at the shrine', 'Nothing is lost. Try again.'); }
// REMATCHES (Jonah: "add boss rematches across the map"): a beaten warden waits at the purple crown in its own arena. S.rem[id] = rematches won; each win: +25% health, more coins, from the 4th on hits half a heart harder (levels stop at 20)
const bossHp = id => id == 5 ? 150 : D.BOSS[id] ? Math.round(D.BOSS[id].hp*.85) : Math.round(46*REG[id].tier);
const remLv = id => Math.min(20, (S.rem[id] | 0) + 1), bossName = id => id == 5 ? 'The Hollow King' : REG[id].boss;
const remPay = id => Math.round((40 + (id == 5 ? 3.4 : REG[id].tier)*30)*(1 + remLv(id)*.15));
function rematch(b) { if (bossE || !S.bosses.includes(b.id)) return; const lv = remLv(b.id), tier = b.id == 5 ? 3.4 : REG[b.r].tier, cx = (b.x + .5)*TS, cy = (b.y + .5)*TS, a = Math.atan2(cy - P.y, cx - P.x); let q = null; for (const [d, t] of [[190, 0], [190, .7], [190, -.7], [150, 1.4], [150, -1.4], [110, 0]]) { const x = P.x + Math.cos(a + t)*d, y = P.y + Math.sin(a + t)*d; if ([[0, 0], [22, 22], [-22, 22], [22, -22], [-22, -22]].every(o => walk(x + o[0], y + o[1]))) { q = [x, y]; break; } } if (!q) q = [cx, cy];
  bossE = spawn('boss', q[0], q[1], tier + lv*.08, {boss:true, bid:b.id, seq:0, rem:lv, cd:1.4, name:bossName(b.id) + '  \u00b7  rematch ' + lv}); bossE.hp = bossE.max = Math.round(bossHp(b.id)*(1 + lv*.25)); bossE.dmg += lv >= 4 ? 1 : 0; P.inv = Math.max(P.inv, 1); puff(q[0], q[1], '#c77dff', 26, 180); if (!reduced) shake = 6; toast(bossName(b.id), 'Rematch ' + lv + '. Win it for ' + remPay(b.id) + ' extra coins'); }
function bossDown(e) { if (e.rem) { bossE = null; const pay = remPay(e.bid); S.rem[e.bid] = (S.rem[e.bid] | 0) + 1; S.coins += pay; P.hp = maxHp(); hitstop = .25; toast('Rematch won', bossName(e.bid) + ': +' + pay + ' coins. The next one is harder.'); save(); return; } bossE = null; if (!S.bosses.includes(e.bid)) S.bosses.push(e.bid); P.hp = maxHp(); hitstop = .25; if (e.bid == 5) { S.won = true; save(); setTimeout(() => { $('oWin').style.display = 'flex'; paused = true; }, 1200); } else { toast(e.bid < 5 ? 'Crown shard won' : 'Warden beaten', REG[e.bid].boss + ' is beaten. +1 heart.'); if (S.bosses.filter(b => b < 5).length >= 4 && !S.gate) { S.gate = true; chunks.clear(); mapDirty = true; setTimeout(() => toast('The keep gate opens', 'Find the Hollow King in the north.'), 2600); } } save(); }

// ---------- enemy brains ----------
function stepE(e, dt) { const d = EDEF[e.k], dx = P.x - e.x, dy = P.y - e.y, dist = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), frz = e.frz > 0 ? .5 : 1, spd = (e.boss ? d.spd*(1 + (Math.min(4, e.tier) - 1)*.12) : d.spd*(e.sp || 1)*(e.camp != null ? 1.05 : 1))*frz, at = d.at; if (e.frz > 0) e.frz -= dt; if (e.burn > 0) { e.burn -= dt; e.burnT = (e.burnT || 0) - dt; if (e.burnT <= 0) { e.burnT = .5; hurtE(e, e.burnD || 1, ang, 0); if (e.hp <= 0) return; } } e.t += dt; e.cd -= dt; e.flash -= dt; e.atk = (e.atk || 0) - dt; let mx = 0, my = 0;
  if (e.st == 'hide') { if (dist < 78) { e.st = 'chase'; e.cd = .25; say('!', e.x, e.y - 30, '#ff8f6b'); } }
  else if (e.st == 'idle') { if (dist < (e.camp != null || e.boss ? 520 : e.legend ? 420 : 330)) { e.st = 'chase'; if (e.roar) { e.roar = 0; e.pose = 1.1; e.cd = 1.3; if (!reduced) shake = 8; toast(e.legend, 'A legend walks here. Tier 6!'); } } else { mx = Math.cos(e.t*.7 + e.home.x)*.25; my = Math.sin(e.t*.9 + e.home.y)*.25; } }
  else if (e.st == 'chase') { e.face = ang; if (!e.boss && e.camp == null && dist > (e.legend ? 900 : 720)) e.st = 'idle';
    if (e.pose > 0) e.pose -= dt;
    else if (d.ai == 'chase') { mx = dx/dist; my = dy/dist; }
    else if (d.ai == 'lunge') { if (dist < at.d && e.cd <= 0) { e.st = 'wind'; e.t = 0; e.w = at.w; e.next = 'lunge'; } else { const s = dist < 120 ? -.4 : 1; mx = dx/dist*s + Math.cos(e.t*3)*.35; my = dy/dist*s + Math.sin(e.t*3)*.35; } }
    else if (d.ai == 'swing' || d.ai == 'slam' || d.ai == 'cone' || d.ai == 'roots') { const sz = e.r/d.r; if (dist < at.d*sz*(at.k == 'roots' ? .8 : 1) && e.cd <= 0) { e.st = 'wind'; e.t = 0; e.w = at.w; e.next = at.k; } else { const near = at.k == 'roots' && dist < 90 ? -.5 : 1; mx = dx/dist*near; my = dy/dist*near; if (d.side) { mx += -dy/dist*Math.sin(e.t*1.7)*.8; my += dx/dist*Math.sin(e.t*1.7)*.8; } } }
    else if (d.ai == 'shoot') { const want = Math.min(230, at.d*.62); const s = dist > want + 40 ? 1 : dist < want - 60 ? -1 : 0; mx = dx/dist*s - dy/dist*.45*Math.sin(e.t*.8 + e.home.x); my = dy/dist*s + dx/dist*.45*Math.sin(e.t*.8 + e.home.x); if (dist < at.d && e.cd <= 0) { e.st = 'wind'; e.t = 0; e.w = at.w; e.next = 'shot'; } }
    else if (d.ai == 'boss') { const BD = D.BOSS[e.bid]; if (BD && !e.angry && e.hp < e.max*.5) { e.angry = 1; e.cd = 1.2; e.pose2 = 1; if (!reduced) shake = 9; toast(e.name, 'Now it is angry!'); }
      if (BD && e.cd <= 0) { let nx = BD.seq[e.seq++ % BD.seq.length]; if (nx == 'summon' && enemies.filter(q => q.min == e.bid).length > 3) nx = 'ring'; if (nx == 'slam' && dist > 190) nx = 'lunge'; e.st = 'wind'; e.t = 0; e.next = nx; e.w = {lunge:.55, ring:.7, slam:.85, zap:.6, summon:.8, roots:.6}[nx]*(e.angry ? .85 : 1); }
      else if (!BD && e.cd <= 0) { const pick = e.seq++ % 4; e.st = 'wind'; e.t = 0; if (pick == 0 || pick == 2) { e.w = .55; e.next = 'lunge'; } else if (pick == 1) { e.w = .7; e.next = 'ring'; } else if (dist < 150) { e.w = .85; e.next = 'slam'; } else { e.w = .55; e.next = 'lunge'; } } else { mx = dx/dist*.8; my = dy/dist*.8; } } }
  else if (e.st == 'wind') { e.face = e.next == 'lunge' && e.t > e.w*.6 ? e.face : ang; if (e.t >= e.w) { const big = e.k == 'boss';
      if (e.next == 'lunge') { e.st = 'dash'; e.t = 0; e.w = big ? .5 : at.t; if (!big && at.fx) fx.push({f2:at.fx, x:e.x, y:e.y, D:e.r*4, t:0, life:.4}); if (big && D.BOSS[e.bid]) fx.push({f2:D.BOSS[e.bid].el, x:e.x, y:e.y, D:130, t:0, life:.45}); e.lx = Math.cos(e.face); e.ly = Math.sin(e.face); }
      else { const sz = big ? 1 : e.r/d.r, BD = big ? D.BOSS[e.bid] : null; if (e.next == 'cut') { const R = at.reach*sz; if (dist < R && Math.abs(angDiff(ang, e.face)) < at.arc) hurtP(e.dmg, ang, at.slow); fx.push({arc:1, x:e.x, y:e.y, a:e.face, r:R - 6, w:Math.min(1.9, at.arc), t:0, life:.18, col:d.col}); if (at.fx) fx.push({f2:at.fx, x:e.x + Math.cos(e.face)*R*.7, y:e.y + Math.sin(e.face)*R*.7, D:R, t:0, life:.35}); }
        if (e.next == 'shot') { const n = (at.n || 1) + (e.tr >= 5 ? (at.n ? 2 : 1) : 0), sp = at.spread || .16; for (let k = 0; k < n; k++) { const a = ang + (k - (n - 1)/2)*sp; shots.push({x:e.x, y:e.y, vx:Math.cos(a)*at.v, vy:Math.sin(a)*at.v, t:0, life:at.slow == 1 ? 2.4 : Math.min(2.4, at.d*1.25/at.v), dmg:e.dmg, r:at.r*Math.min(1.4, sz), slow:at.slow, web:at.fx == 'web', arrow:at.arrow, orb:at.magic || at.light, col:at.light ? '#ffe9a0' : d.col}); } }
        if (e.next == 'cone') { const R = at.R*sz; if (dist < R + P.r && Math.abs(angDiff(ang, e.face)) < at.arc) hurtP(e.dmg, ang, at.fx == 'poison' ? 1.2 : 0); for (const q of at.arc < .3 ? [.45, .85] : [.55]) fx.push({f2:at.fx, x:e.x + Math.cos(e.face)*R*q, y:e.y + Math.sin(e.face)*R*q, D:at.arc < .3 ? R*.6 : R*1.15, a:e.face, t:0, life:.4}); }
        if (e.next == 'roots') { const n = big ? 5 : 3; for (let k = 0; k < n; k++) hazard(e.x + Math.cos(e.face)*(52 + k*50), e.y + Math.sin(e.face)*(52 + k*50), 34*Math.min(1.3, sz), .28 + k*.14, e.dmg, big ? 'leaf' : 'thorns', d.col); if (big) for (const s of [-.7, .7]) for (let k = 0; k < 4; k++) hazard(e.x + Math.cos(e.face + s)*(60 + k*52), e.y + Math.sin(e.face + s)*(60 + k*52), 34, .3 + k*.14, e.dmg, 'thorns', d.col); }
        if (e.next == 'zap') { const n = e.angry ? 6 : 4; for (let k = 0; k < n; k++) { const a = Math.random()*TAU, q = k ? 50 + Math.random()*150 : 0; hazard(P.x + (P.dx || 0)*60*(k ? 0 : 1) + Math.cos(a)*q, P.y + (P.dy || 0)*60*(k ? 0 : 1) + Math.sin(a)*q, 46, .75 + k*.16, e.dmg, BD.el == 'light-wave' ? 'lightning' : BD.el, BD.col, BD.slow); } }
        if (e.next == 'summon') { const n = e.angry ? 3 : 2; for (let k = 0; k < n; k++) { const s = freeSpot(e.x, e.y, 120); if (s) { const q = spawnT(BD.min, s[0], s[1], Math.max(1, (BD.mt || 2)), {min:e.bid}); q.st = 'chase'; puff(s[0], s[1], BD.col, 14); } } }
        if (e.next == 'slam') { const R = big ? (BD ? 150 : 130) : at.R*sz; if (dist < R + P.r) hurtP(e.dmg, ang); fx.push({ring:1, x:e.x, y:e.y, r:R, t:0, life:.3, col:'#ffd9a0'}); if (BD) fx.push({f2:BD.el, x:e.x, y:e.y, D:R*2, t:0, life:.5}); if (!reduced) shake = Math.max(shake, 6); }
        if (e.next == 'ring') { const n = 10 + Math.round(Math.min(4, e.tier)*2) + (e.angry ? 4 : 0); for (let k = 0; k < n; k++) { const a = k*TAU/n + e.seq; shots.push({x:e.x, y:e.y, vx:Math.cos(a)*190, vy:Math.sin(a)*190, t:0, life:2.6, dmg:1, r:7, col:BCOL[e.bid] || '#fff', boss:1, slow:BD && BD.slow}); } if (BD) fx.push({f2:BD.el, x:e.x, y:e.y, D:170, t:0, life:.5}); }
        e.st = 'chase'; e.atk = .38; e.atkN = e.next; e.cd = big ? (e.angry ? .85 : 1.15) : d.ai == 'shoot' ? 2.1 : d.ai == 'slam' || d.ai == 'roots' || d.ai == 'cone' ? 1.7 : 1.1; } } }
  else if (e.st == 'dash') { const v = e.k == 'boss' ? 400 : at.v; mx = e.lx*v/spd; my = e.ly*v/spd; if (dist < e.r + P.r + 2) hurtP(e.dmg, ang); if (e.t >= e.w) { e.st = 'chase'; e.cd = e.k == 'boss' ? .9 : 1.3; } }
  if ((d.ai == 'chase' || e.st == 'chase') && e.st != 'hide' && !(e.pose > 0) && dist < e.r + P.r - 2 && d.ai != 'shoot') hurtP(d.ai == 'chase' ? e.dmg : 1, ang);
  const slowT = !d.fly && terr[I(clamp(Math.floor(e.x/TS), 0, W - 1), clamp(Math.floor(e.y/TS), 0, H - 1))] == 6 ? .7 : 1;
  moveBody(e, (mx*spd*slowT + e.kx)*dt, (my*spd*slowT + e.ky)*dt); e.kx *= Math.pow(.002, dt); e.ky *= Math.pow(.002, dt); }
// a marked circle on the ground that bursts after w seconds
function hazard(x, y, r, w, dmg, f, col, slow) { if (haz.length < 40) haz.push({x, y, r, t:0, w, dmg, f, col, slow}); }
function hazTick(dt) { for (const h of haz) { h.t += dt; if (h.t >= h.w && !h.done) { h.done = 1; fx.push({f2:h.f, x:h.x, y:h.y, D:h.r*2.7, t:0, life:.42}); if (Math.hypot(P.x - h.x, P.y - h.y) < h.r + P.r*.6) hurtP(h.dmg, Math.atan2(P.y - h.y, P.x - h.x), h.slow); } } haz = haz.filter(h => !h.done); }
function moveBody(b, dx, dy) { const r = b.r*.8; const free = (x, y) => walk(x - r, y - r) && walk(x + r, y - r) && walk(x - r, y + r) && walk(x + r, y + r); if (free(b.x + dx, b.y)) b.x += dx; if (free(b.x, b.y + dy)) b.y += dy; }

// ---------- world events ----------
const cam = {x:0, y:0}; let curReg = -1, nearUse = null, spawnClk = 0;
const regAt = (x, y) => reg[I(clamp(Math.floor(x/TS), 0, W - 1), clamp(Math.floor(y/TS), 0, H - 1))];
function toast(a, b) { const t = $('toast'); t.innerHTML = ''; t.append(a); if (b) { const s = document.createElement('small'); s.textContent = b; t.append(s); } t.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.opacity = 0, 2600); }
const nearTown = (x, y) => (POI.towns || []).some(q => Math.hypot((q.x + .5)*TS - x, (q.y + .5)*TS - y) < q.r*TS), night = () => !!mod('night');
function worldTick(dt) { hazTick(dt); if (mod('scene', dt)) return; const r = regAt(P.x, P.y); if (r != curReg) { curReg = r; toast(REG[r].n, r == 5 ? 'The end of the road' : r == 0 ? 'Home fields' : REG[r].sub || 'Three camps and a warden'); }
  // camps: wake when you come near, cleared when everyone in them is beaten
  for (const c of POI.camps) { if (S.camps.includes(c.id) || activeCamp) continue; if (Math.hypot((c.x + .5)*TS - P.x, (c.y + .5)*TS - P.y) < 540) { activeCamp = c; const R = REG[c.r], n = 4 + Math.round(R.tier) + (c.id % 2), sh = c.id % R.pool.length; for (let k = 0; k < n; k++) { const s = freeSpot((c.x + .5)*TS, (c.y + .5)*TS, 130); if (s) spawnT(R.pool[(k + sh) % Math.min(R.pool.length, 4)], s[0], s[1], rollTier(R, k == 0 ? 1 : 0), {camp:c.id}); }   /* the first one is the camp leader, a tier up */ } }
  if (activeCamp && !enemies.some(e => e.camp == activeCamp.id)) { S.camps.push(activeCamp.id); const done = POI.camps.filter(c => c.r == activeCamp.r && S.camps.includes(c.id)).length, all = POI.camps.filter(c => c.r == activeCamp.r).length; toast('Camp cleared', REG[activeCamp.r].n + ': ' + done + ' of ' + all); for (let k = 0; k < 10; k++) drops.push({x:(activeCamp.x + .5)*TS, y:(activeCamp.y + .5)*TS, vx:(Math.random() - .5)*220, vy:(Math.random() - .5)*220, t:0, v:3 + Math.round(REG[activeCamp.r].tier*2), k:'coin'}); activeCamp = null; mapDirty = true; save(); }
  // wardens: appear once their region's camps are cleared (the Hollow King once the gate is open)
  if (!bossE) for (const b of POI.bosses) { if (S.bosses.includes(b.id)) continue; const ready = b.id == 5 ? S.gate : POI.camps.filter(c => c.r == b.r).every(c => S.camps.includes(c.id)); if (ready && Math.hypot((b.x + .5)*TS - P.x, (b.y + .5)*TS - P.y) < 560) { const tier = b.id == 5 ? 3.4 : REG[b.r].tier; bossE = spawn('boss', (b.x + .5)*TS, (b.y + .5)*TS, tier, {boss:true, bid:b.id, seq:0, name:b.id == 5 ? 'The Hollow King' : REG[b.r].boss}); bossE.hp = bossE.max = bossHp(b.id); toast(bossE.name, 'Watch for the glow before each attack'); } }
  if (bossE && Math.hypot(bossE.x - P.x, bossE.y - P.y) > 1100) { enemies = enemies.filter(e => e != bossE); toast(bossE.name.split('  ')[0] + ' went home', 'You left the arena. Come back to fight again.'); bossE = null; }
  // wanderers
  spawnClk -= dt; if (spawnClk <= 0) { spawnClk = 1.6; enemies = enemies.filter(e => e.camp != null || e.boss || Math.hypot(e.x - P.x, e.y - P.y) < 1500); const roam = enemies.filter(e => e.camp == null && !e.boss).length;
    if (roam < (night() ? 11 : 9) && curReg != 5) { const a = Math.random()*TAU, d = 620 + Math.random()*260, x = P.x + Math.cos(a)*d, y = P.y + Math.sin(a)*d; if (x > TS*8 && y > TS*8 && x < (W - 8)*TS && y < (H - 8)*TS && walk(x, y) && Math.hypot(x - (START.x + .5)*TS, y - (START.y + .5)*TS) > 420) { const rr = regAt(x, y); if (rr != 5) { const R = REG[rr], k = R.pool[Math.floor(Math.random()*R.pool.length)]; if (!nearTown(x, y)) { const leg = !enemies.some(e => e.legend) && Math.random() < (rr > 5 ? .014 : .005); const e = spawnT(k, x, y, leg ? 6 : rollTier(R)); if (EDEF[k].hide && !leg) { e.st = 'hide'; e.x = (Math.floor(x/TS) + .5)*TS; e.y = (Math.floor(y/TS) + .5)*TS; } } } } } }
  // things to use
  mod('tick', dt); nearUse = null; for (const s of POI.shrines) if (Math.hypot((s.x + .5)*TS - P.x, (s.y + .5)*TS - P.y) < 62) nearUse = s; for (const s of POI.shrines) if (!S.shr.includes(s.r) && Math.hypot((s.x + .5)*TS - P.x, (s.y + .5)*TS - P.y) < 200) { S.shr.push(s.r); toast('Shrine found: ' + shrName(s), 'You can travel here from the map now'); save(); }
  if (!nearUse && !bossE) for (const b of POI.bosses) if (S.bosses.includes(b.id) && Math.hypot((b.x + .5)*TS - P.x, (b.y + .5)*TS - P.y) < 70) nearUse = {rm:b};
  if (!nearUse) nearUse = mod('near') || null;
  const h = $('hint'); if (nearUse && $('oShrine').style.display != 'flex') { h.style.display = 'block'; h.textContent = nearUse.lb ? nearUse.lb + (touchMode ? '  (tap Use)' : '  (E)') : nearUse.rm ? bossName(nearUse.rm.id) + ': ' + (touchMode ? 'tap Use' : 'press E') + ' for rematch ' + remLv(nearUse.rm.id) + '  (+' + remPay(nearUse.rm.id) + ' coins)' : touchMode ? 'Shrine: tap Use to rest or travel' : 'Shrine: press E to rest or travel'; } else h.style.display = 'none'; $('tUse').style.display = nearUse ? 'flex' : 'none';
  // chests open when you walk into them
  const tx = Math.floor(P.x/TS), ty = Math.floor(P.y/TS); for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) if (inb(x, y) && obj[I(x, y)] == 4 && Math.hypot((x + .5)*TS - P.x, (y + .5)*TS - P.y) < 34) { const c = POI.chests.find(c => c.x == x && c.y == y); obj[I(x, y)] = 0; chunks.delete(Math.floor(x/CH) + ',' + Math.floor(y/CH)); if (c) S.chests.push(c.id); const v = Math.round((20 + REG[reg[I(x, y)]].tier*14)*(1 + (gear.coin || 0))); S.coins += v; if (c) mod('chest', c); say('+' + v + ' coins', P.x, P.y - 30, '#ffd166'); puff((x + .5)*TS, (y + .5)*TS, '#ffd166', 14); } }
// TRAVEL (Jonah: "make it so you can teleport to shrines"): to any shrine you have found, from the map or from a shrine. Never out of a fight.
const shrName = q => REG[q.r].n, inFight = () => !!bossE || !!activeCamp && enemies.some(e => e.camp == activeCamp.id && e.st != 'idle') || enemies.some(e => e.st != 'idle' && Math.hypot(e.x - P.x, e.y - P.y) < 340);
function travel(q) { if (!running || !S.shr.includes(q.r)) return false; if (inFight()) { drawTravel(); return false; } for (const id of ['oMap', 'oShrine']) $(id).style.display = 'none'; paused = false; puff(P.x, P.y, '#7be08a', 20, 150); enemies = []; shots = []; haz = []; drops = []; activeCamp = null; target = null; P.charge = P.draw = -1; P.swing = null; P.dash = 0; P.kx = P.ky = 0;
  S.x = q.x; S.y = q.y; P.x = (q.x + .5)*TS; P.y = (q.y + 1.6)*TS; P.inv = 1; cam.x = P.x; cam.y = P.y; S.hp = Math.max(1, P.hp); puff(P.x, P.y, '#7be08a', 24, 170); toast(shrName(q), 'You step out of the shrine'); curReg = regAt(P.x, P.y); save(); return true; }
function drawTravel() { const busy = inFight(); for (const id of ['trav1', 'trav2']) { const box = $(id); box.innerHTML = ''; const h = document.createElement('b'); h.textContent = 'Travel to a shrine'; box.append(h); POI.shrines.forEach(q => { const b = document.createElement('button'), got = S.shr.includes(q.r), here = Math.hypot((q.x + .5)*TS - P.x, (q.y + .5)*TS - P.y) < 90; b.textContent = got ? shrName(q) + (here ? ' (you are here)' : '') : '???'; b.disabled = !got || here || busy; b.onclick = () => travel(q); box.append(b); }); const sm = document.createElement('small'); sm.textContent = busy ? 'Not in the middle of a fight. Beat them or get away first.' : S.shr.length < POI.shrines.length ? 'Walk up to a shrine once to find it.' : ''; if (sm.textContent) box.append(sm); } }
$('mapcv').addEventListener('click', e => { const c = $('mapcv').getBoundingClientRect(), x = (e.clientX - c.left)/c.width*W, y = (e.clientY - c.top)/c.height*H; let b = null, bd = 6; for (const q of POI.shrines) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = q; } } if (b) travel(b); });
function use() { if (!running || paused || !nearUse) return; if (nearUse.rm) { rematch(nearUse.rm); return; } if (nearUse.fn) { nearUse.fn(); return; } fx.push({f2:'heal', x:P.x, y:P.y, D:110, t:0, life:.7}); S.x = nearUse.x; S.y = nearUse.y; P.hp = maxHp(); S.hp = P.hp; P.arrows = quiver(); save(); paused = true; drawUps(); drawTravel(); $('oShrine').style.display = 'flex'; }
function drawUps() { const box = $('ups'); box.innerHTML = ''; UPS.forEach(u => { const lv = S.up[u.k], c = u.cost(lv), row = document.createElement('div'); row.className = 'up'; const ik = {sword:'icon-sword', arc:'icon-arc', bow:'icon-bow', quiver:'icon-quiver', heart:'heart'}[u.k]; if (ICON[ik]) { const ic = document.createElement('img'); ic.src = ICON[ik]; ic.alt = ''; ic.width = ic.height = 34; row.append(ic); } const d = document.createElement('div'); d.textContent = u.n + '  ' + lv + '/' + u.max; const sm = document.createElement('small'); sm.textContent = u.d; d.append(sm); const b = document.createElement('button'); b.textContent = lv >= u.max ? 'Full' : c + ' coins'; b.disabled = lv >= u.max || S.coins < c; b.onclick = () => { if (S.coins < c || S.up[u.k] >= u.max) return; S.coins -= c; S.up[u.k]++; P.hp = maxHp(); S.hp = P.hp; P.arrows = quiver(); save(); drawUps(); hud(); }; row.append(d, b); box.append(row); }); }

// ---------- update ----------
function update(dt) { T += dt; let ix = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0) + stick.x, iy = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0) + stick.y; const n = Math.hypot(ix, iy); if (n > 1) { ix /= n; iy /= n; } P.dx = ix; P.dy = iy; P.moving = n > .1;
  P.inv -= dt; P.swCd -= dt; P.dashCd -= dt; P.shot = (P.shot || 0) - dt; P.slow = Math.max(0, (P.slow || 0) - dt); if (P.charge >= 0) P.charge += dt; if (P.draw >= 0) P.draw += dt; P.hold = Math.max(0, (P.hold || 0) - dt);
  for (const e of enemies) { if (e.wasX != null && dt > 0) { e.mvx = lerp(e.mvx || 0, clamp((e.x - e.wasX)/dt, -200, 200), .2); e.mvy = lerp(e.mvy || 0, clamp((e.y - e.wasY)/dt, -200, 200), .2); } e.wasX = e.x; e.wasY = e.y; }   /* where it was, for leading arrows. Never lx/ly: those are the lunge direction, and sharing them flung lunging wardens and wolves off the map */
  if (P.arrows < quiver()) { P.arT += dt; const need = 2.6 - S.up.quiver*.35; if (P.arT >= need) { P.arT = 0; P.arrows++; } }
  const tHere = terr[I(clamp(Math.floor(P.x/TS), 0, W - 1), clamp(Math.floor(P.y/TS), 0, H - 1))]; let sp = 172*(tHere == 6 ? .68 : tHere == 7 ? 1.12 : 1)*(P.slow > 0 ? .6 : 1)*(P.charge > .28 ? .55 : 1)*(P.draw >= 0 ? .5 : 1);
  let vx = ix*sp, vy = iy*sp; if (P.dash > 0) { P.dash -= dt; vx = P.dvx*560; vy = P.dvy*560; if (!reduced && fx.length < 200) fx.push({x:P.x, y:P.y, vx:0, vy:0, t:0, life:.22, col:'rgba(255,255,255,.5)', r:9}); }
  vx += P.kx || 0; vy += P.ky || 0; P.kx = (P.kx || 0)*Math.pow(.001, dt); P.ky = (P.ky || 0)*Math.pow(.001, dt); moveBody(P, vx*dt, vy*dt); if (P.moving) P.step += dt*10;
  if (P.draw >= 0) { target = findTarget(); if (target) P.face += clamp(angDiff(Math.atan2(target.y - P.y, target.x - P.x), P.face), -20*dt, 20*dt); } else if (!P.hold) target = null;
  if (!P.swing && P.moving && !P.hold && !(P.draw >= 0 && target)) P.face += clamp(angDiff(Math.atan2(iy, ix), P.face), -16*dt, 16*dt);   /* turns quickly toward the way he walks, never toward the cursor */
  // the sweep: it hits everything inside the arc the blade has passed so far
  const sw = P.swing; if (sw) { sw.t += dt; const u = Math.min(1, sw.t/sw.dur), half = sw.arc/2*u + .2; for (const e of enemies) { if (sw.hit.has(e)) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > sw.rad + e.r) continue; const a = Math.atan2(e.y - P.y, e.x - P.x); if (sw.arc >= TAU - .01 || Math.abs(angDiff(a, sw.ang)) <= sw.arc/2*Math.max(u, .55) + .12) { sw.hit.add(e); hurtE(e, sw.dmg, a, 260 + sw.k*220); hitstop = Math.max(hitstop, .035); } }
    // bushes fall to the sword
    const tr = Math.ceil(sw.rad/TS), px = Math.floor(P.x/TS), py = Math.floor(P.y/TS); for (let y = py - tr; y <= py + tr; y++) for (let x = px - tr; x <= px + tr; x++) if (inb(x, y) && obj[I(x, y)] == 3) { const cx = (x + .5)*TS, cy = (y + .5)*TS; if (Math.hypot(cx - P.x, cy - P.y) < sw.rad && (sw.arc >= TAU - .01 || Math.abs(angDiff(Math.atan2(cy - P.y, cx - P.x), sw.ang)) < half)) { obj[I(x, y)] = 10; puff(cx, cy, BUSHC[reg[I(x, y)]] || '#6fcf6a', 8); mod('bush', x, y); if (hash(x + 3, y + 9) < .35) drops.push({x:cx, y:cy, vx:0, vy:-30, t:0, v:1 + Math.floor(hash(x, y + 5)*3), k:'coin'}); } }
    // a sweep knocks enemy shots out of the air
    for (const s of shots) if (!s.mine && Math.hypot(s.x - P.x, s.y - P.y) < sw.rad && (sw.arc >= TAU - .01 || Math.abs(angDiff(Math.atan2(s.y - P.y, s.x - P.x), sw.ang)) < half)) { s.life = 0; puff(s.x, s.y, '#fff', 4); }
    if (sw.t >= sw.dur + .06) P.swing = null; }
  for (const e of enemies) stepE(e, dt); enemies = enemies.filter(e => e.hp > 0);
  for (const s of shots) { s.t += dt; s.x += s.vx*dt; s.y += s.vy*dt; if (s.t > s.life || blocked(Math.floor(s.x/TS), Math.floor(s.y/TS)) && terr[I(clamp(Math.floor(s.x/TS), 0, W - 1), clamp(Math.floor(s.y/TS), 0, H - 1))] != 5) { s.life = 0; continue; }
    if (s.mine) { for (const e of enemies) if (!s.hit.has(e) && Math.hypot(e.x - s.x, e.y - s.y) < e.r + s.r) { s.hit.add(e); hurtE(e, s.dmg, Math.atan2(s.vy, s.vx), 150); if (--s.pierce <= 0) { s.life = 0; break; } } }
    else if (Math.hypot(P.x - s.x, P.y - s.y) < P.r + s.r) { hurtP(s.dmg, Math.atan2(s.vy, s.vx), s.slow); if (s.web) fx.push({f2:'web', x:P.x, y:P.y, D:90, t:0, life:.5}); s.life = 0; } }
  shots = shots.filter(s => s.life > 0 && s.t <= s.life);
  for (const d of drops) { d.t += dt; const dd = Math.hypot(P.x - d.x, P.y - d.y); if (d.t > .25 && dd < 110) { d.vx += (P.x - d.x)/dd*900*dt; d.vy += (P.y - d.y)/dd*900*dt; } d.x += d.vx*dt; d.y += d.vy*dt; d.vx *= Math.pow(.02, dt); d.vy *= Math.pow(.02, dt); if (d.t > .25 && dd < 20) { d.got = true; if (d.k == 'coin') S.coins += d.v; else if (P.hp < maxHp()) { P.hp = Math.min(maxHp(), P.hp + 2); say('+1 heart', P.x, P.y - 26, '#ff8fa0'); } } }
  drops = drops.filter(d => !d.got && d.t < 30);
  for (const f of fx) { f.t += dt; if (f.vx != null) { f.x += f.vx*dt; f.y += f.vy*dt; } } fx = fx.filter(f => f.t < f.life);
  for (const t of texts) { t.t += dt; t.y -= 34*dt; } texts = texts.filter(t => t.t < .8);
  worldTick(dt); cam.x = lerp(cam.x, P.x, 1 - Math.pow(.0005, dt)); cam.y = lerp(cam.y, P.y, 1 - Math.pow(.0005, dt)); shake *= Math.pow(.004, dt); }

// ---------- drawing ----------
const TCOL = [['#86c75f', '#7dbd58'], ['#5c9c57', '#549250'], ['#7fa58f', '#769c87'], ['#c18358', '#b57a51'], ['#eef4fa', '#e2ebf4'], ['#3f7fbf', '#3a76b3'], ['#6fb0d8', '#67a7cf'], ['#e0c896', '#d6bd8a'], ['#9a94a8', '#8f899d'], ['#c9a35c', '#c09a54'], ['#766e8a', '#6e6682'], ['#e8d2a4', '#e0ca9a'], ['#e3bd8e', '#dab485'], ['#9ea6ae', '#949ca4'], ['#a87848', '#9a6c3e']]; for (let k = 15; k < 48; k++) TCOL.push(k < 20 ? ['#888', '#888'] : [['#a07a5a', '#7a5a42'], ['#7a9a8a', '#5a7a6a'], ['#5c5058', '#423a42'], ['#a8d0e0', '#80b0c8'], ['#d0b080', '#b09060'], ['#a89068', '#887050'], ['#6a5468', '#4e3c4e'], ['#7098a8', '#507888']][Math.min(7, Math.floor((k - 20)/3))]);
const G2OF = t => t < 14 ? 'ground-' + REG[t - 3].key : t >= 20 ? D.G2[5 + t - 20] : null;
const chunks = new Map();
function chunk(cx, cy) { const k = cx + ',' + cy; let c = chunks.get(k); if (c) return c; c = document.createElement('canvas'); c.width = c.height = CH*TS; const q = c.getContext('2d'), p2s = {}; const gi = img('ground'); let pats = null; if (gi) { pats = []; for (let i = 0; i < 9; i++) { const tc = document.createElement('canvas'); tc.width = tc.height = 128; tc.getContext('2d').drawImage(gi, (i % 3)*128, Math.floor(i/3)*128, 128, 128, 0, 0, 128, 128); pats.push(q.createPattern(tc, 'repeat')); } }   /* a chunk is 640 px = 5 textures, so the pattern lines up across chunks */
  for (let y = 0; y < CH; y++) for (let x = 0; x < CH; x++) { const wx = cx*CH + x, wy = cy*CH + y; if (!inb(wx, wy)) { q.fillStyle = '#3a76b3'; q.fillRect(x*TS, y*TS, TS, TS); continue; } const t = terr[I(wx, wy)], h = hash(wx, wy); if (t >= 9) { if (t == 14) { const w = [-1, 1].some(d => inb(wx + d, wy) && (terr[I(wx + d, wy)] == 14 || terr[I(wx + d, wy)] == 7)), p = pic('things', 'bridge-wood'); if (p) { q.save(); q.translate(x*TS + TS/2, y*TS + TS/2); if (w) q.rotate(Math.PI/2); q.drawImage(p[0], p[1] + 36, p[2] + 18, 56, 92, -TS/2, -TS/2, TS, TS); q.restore(); } else { q.fillStyle = TCOL[14][0]; q.fillRect(x*TS, y*TS, TS, TS); } continue; } const gn = G2OF(t), p2 = pic('ground2', gn); if (p2) { let pt = p2s[gn]; if (!pt) { const tc = document.createElement('canvas'); tc.width = tc.height = 128; tc.getContext('2d').drawImage(p2[0], p2[1], p2[2], 128, 128, 0, 0, 128, 128); pt = p2s[gn] = q.createPattern(tc, 'repeat'); } q.fillStyle = pt; q.fillRect(x*TS, y*TS, TS, TS); if (t >= 20 && (t - 20) % 3 == 2) { q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(x*TS, y*TS + TS - 6, TS, 6); } if (t >= 20 && (t - 20) % 3 == 1) { q.fillStyle = 'rgba(10,6,20,.42)'; q.fillRect(x*TS, y*TS, TS, TS); } continue; } q.fillStyle = TCOL[t][noise(wx/2.3, wy/2.3) > .5 ? 1 : 0]; q.fillRect(x*TS, y*TS, TS, TS); continue; }
    if (pats) { q.fillStyle = pats[t]; q.fillRect(x*TS, y*TS, TS, TS); continue; } q.fillStyle = TCOL[t][noise(wx/2.3, wy/2.3) > .5 ? 1 : 0]; q.fillRect(x*TS, y*TS, TS, TS);
    if (t < 5 && h < .3) { q.fillStyle = t == 4 ? 'rgba(160,190,220,.5)' : t == 3 ? 'rgba(90,50,30,.3)' : 'rgba(40,90,40,.28)'; q.fillRect(x*TS + 6 + h*60 % 26, y*TS + 8 + h*97 % 22, 3, 6); q.fillRect(x*TS + 14 + h*31 % 18, y*TS + 20 + h*53 % 12, 3, 5); }
    if (t == 0 && h > .93) { q.fillStyle = ['#fff', '#ffd166', '#ff9ecb'][Math.floor(h*300) % 3]; q.beginPath(); q.arc(x*TS + 12 + h*40 % 18, y*TS + 12 + h*70 % 18, 3, 0, TAU); q.fill(); }
    if (t == 5 || t == 6) { q.strokeStyle = 'rgba(255,255,255,.22)'; q.lineWidth = 2; q.beginPath(); q.moveTo(x*TS + 6, y*TS + 14 + h*14); q.quadraticCurveTo(x*TS + 20, y*TS + 8 + h*14, x*TS + 34, y*TS + 14 + h*14); q.stroke(); }
    if (t == 8) { q.strokeStyle = 'rgba(0,0,0,.14)'; q.strokeRect(x*TS + .5, y*TS + .5, TS - 1, TS - 1); } }
  if (deco.size && W == WW) for (let y = 0; y < CH; y++) for (let x = 0; x < CH; x++) { const wx = cx*CH + x, wy = cy*CH + y, n = inb(wx, wy) && deco.get(I(wx, wy)); if (!n) continue; const p = pic('deco', 'deco-' + n); if (!p) break; const h = hash(wx + 3, wy + 8), S2 = 34 + h*10; q.drawImage(p[0], p[1], p[2], 64, 64, clamp(x*TS + (TS - S2)/2 + (h - .5)*10, 0, CH*TS - S2), clamp(y*TS + (TS - S2)/2, 0, CH*TS - S2), S2, S2); }
  chunks.set(k, c); if (chunks.size > 60) chunks.delete(chunks.keys().next().value); return c; }
const drawO = (im, k, cx, by, D) => { const i = OBJ.indexOf(k); g.drawImage(im, (i % 8)*128, Math.floor(i/8)*128, 128, 128, cx - D/2, by - D, D, D); };
// 40k (Jonah: "I see green bushes in the volcanic place and its just so bad"): Emberridge gets a charred bush with glowing berries, recoloured once from the green one,
// until it has a picture of its own (specs/arcfall-art-list-2.md).
let EB = null;
function emberBush(im) { if (EB !== null) return EB; try { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), i = OBJ.indexOf('bush'); q.drawImage(im, (i % 8)*128, Math.floor(i/8)*128, 128, 128, 0, 0, 128, 128); const d = q.getImageData(0, 0, 128, 128), p = d.data;
  for (let k = 0; k < p.length; k += 4) { if (!p[k + 3]) continue; const r = p[k], gg = p[k + 1], b = p[k + 2], l = (r + gg*1.6 + b*.4)/3/255; if (r > gg*1.25 && r > 110) { p[k] = 255; p[k + 1] = Math.min(235, 90 + gg*.9); p[k + 2] = 40; } else if (gg > r && gg > 45) { p[k] = 38 + l*150; p[k + 1] = 26 + l*74; p[k + 2] = 30 + l*44; } }
  q.putImageData(d, 0, 0); EB = c; } catch (e) { EB = false; } return EB; }
const BUSHN = ['meadow', 'forest', 'marsh', 'ember', 'snow', 'meadow'], bushOf = r => r > 5 ? REG[r].key : BUSHN[r] || 'meadow';
// a prop: {n: picture, sh: 'things' (default) or 'big', D: size, dx, dy, sway}
function drawProp(p, cx, by) { if (p.hid) return; const n = typeof p.n == 'function' ? p.n() : p.n; if (!n) return; if (!p.flat && !p.nosh) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(cx, by, (p.D || 50)*.34, (p.D || 50)*.1, 0, 0, TAU); g.fill(); } if (!put(p.sh || 'things', n, cx, by + (p.D || 50)*(p.sh == 'big' ? .04 : .1), p.D || 50)) { g.fillStyle = '#8a7a6a'; g.fillRect(cx - (p.D || 50)*.3, by - (p.D || 50)*.6, (p.D || 50)*.6, (p.D || 50)*.6); } }
function drawObj(o, x, y, wx, wy) { const h = hash(wx + 11, wy + 7), cx = x + TS/2, by = y + TS - 4, r0 = reg[I(wx, wy)];
  if (o == 13) return; if (o == 14 || o == 15) { const p = props.get(I(wx, wy)); if (p) drawProp(p, cx + (p.dx || 0), by + (p.dy || 0)); return; }
  if (o == 3 || o == 10) { const nm = 'bush-' + bushOf(r0) + (o == 10 ? '-cut' : ''); if (o == 3) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(cx, by, 15, 6, 0, 0, TAU); g.fill(); } if (put('things', nm, cx, by + 8, 50 + h*6)) return; if (o == 10) return; }
  if (r0 > 5 && (o == 1 || o == 2)) { const k = REG[r0].key; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(cx, by, 16, 6, 0, 0, TAU); g.fill(); if (o == 2 ? put('things', 'rock-' + k, cx, by + 7, 54 + h*10) : put('things', 'tree-' + k + (h > .55 ? '-b' : '-a'), cx, by + 9, 96 + h*18)) return; } const oi = img('objects');
  if (oi && (o != 7 || !S.gate)) { const r = reg[I(wx, wy)]; if (o == 6 || o == 7) { const i = OBJ.indexOf(o == 6 ? 'wall' : 'gate'); g.drawImage(oi, (i % 8)*128, Math.floor(i/8)*128, 128, 128, x - 1, y - 16, TS + 2, TS + 16); return; }
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(cx, by, o == 1 ? 17 : 14, 6, 0, 0, TAU); g.fill();
    if (o == 1) drawO(oi, ['tree-meadow', 'tree-forest', 'tree-marsh', 'tree-ember', 'tree-snow'][Math.min(4, r)], cx, by + 2, 74 + h*14); else if (o == 2) drawO(oi, r == 3 ? 'rock-ember' : 'rock', cx, by + 3, 42 + h*6); else if (o == 3) { const eb = r == 3 && emberBush(oi); if (eb) g.drawImage(eb, cx - 21, by - 39, 42, 42); else drawO(oi, r == 4 ? 'bush-snow' : 'bush', cx, by + 3, 42); } else if (o == 4) drawO(oi, 'chest', cx, by + 2, 38); else if (o == 5) { const p = .6 + .4*Math.sin(T*3); g.fillStyle = 'rgba(123,224,138,' + (.12 + p*.1) + ')'; g.beginPath(); g.arc(cx, by - 30, 30 + p*5, 0, TAU); g.fill(); drawO(oi, 'shrine', cx, by + 3, 62); } return; } g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(cx, by, 15, 6, 0, 0, TAU); g.fill(); const r = reg[I(wx, wy)];
  if (o == 1) { g.fillStyle = '#7a5236'; g.fillRect(cx - 4, by - 22, 8, 22); const c = r == 4 ? ['#9fc3b0', '#e9f3f8'] : r == 3 ? ['#8a6a4a', '#a37b52'] : r == 2 ? ['#4d8a6e', '#62a384'] : ['#3f8f4a', '#55a85c']; g.fillStyle = c[0]; g.beginPath(); g.arc(cx, by - 34, 19 + h*4, 0, TAU); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.arc(cx - 5, by - 39, 11 + h*3, 0, TAU); g.fill(); }
  else if (o == 2) { g.fillStyle = r == 3 ? '#7d5a48' : '#8d8a96'; g.beginPath(); g.moveTo(cx - 16, by); g.lineTo(cx - 13, by - 17); g.lineTo(cx - 2, by - 25 - h*6); g.lineTo(cx + 13, by - 16); g.lineTo(cx + 16, by); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(cx - 9, by - 14); g.lineTo(cx - 2, by - 22); g.lineTo(cx + 3, by - 13); g.fill(); }
  else if (o == 3) { g.fillStyle = r == 4 ? '#b9d6cf' : r == 3 ? '#6b4436' : '#4faa55'; for (const [ox, oy, rr] of [[-8, -8, 10], [7, -9, 11], [0, -15, 11]]) { g.beginPath(); g.arc(cx + ox, by + oy, rr, 0, TAU); g.fill(); } g.fillStyle = '#ff7b9c'; g.beginPath(); g.arc(cx + 4, by - 13, 2.5, 0, TAU); g.fill(); }
  else if (o == 4) { g.fillStyle = '#8a5a2b'; g.fillRect(cx - 14, by - 20, 28, 20); g.fillStyle = '#b97a3a'; g.fillRect(cx - 14, by - 24, 28, 9); g.fillStyle = '#ffd166'; g.fillRect(cx - 3, by - 18, 6, 8); g.strokeStyle = '#4a2f14'; g.lineWidth = 2; g.strokeRect(cx - 14, by - 24, 28, 24); }
  else if (o == 5) { g.fillStyle = '#b9b3c9'; g.fillRect(cx - 13, by - 10, 26, 10); g.fillRect(cx - 8, by - 34, 16, 26); const p = .6 + .4*Math.sin(T*3); g.fillStyle = 'rgba(123,224,138,' + p + ')'; g.beginPath(); g.arc(cx, by - 42, 8, 0, TAU); g.fill(); g.fillStyle = 'rgba(123,224,138,.18)'; g.beginPath(); g.arc(cx, by - 42, 16 + p*4, 0, TAU); g.fill(); }
  else if (o == 6) { g.fillStyle = '#6c667c'; g.fillRect(x, y - 14, TS, TS + 14); g.fillStyle = '#8a849c'; g.fillRect(x, y - 14, TS, 12); g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeRect(x + .5, y - 13.5, TS - 1, TS + 13); }
  else if (o == 7 && !S.gate) { g.fillStyle = '#4b3a6b'; g.fillRect(x, y - 14, TS, TS + 14); g.strokeStyle = '#ffd166'; g.lineWidth = 2; for (let k = 6; k < TS; k += 9) { g.beginPath(); g.moveTo(x + k, y - 12); g.lineTo(x + k, y + TS); g.stroke(); } } }
// the T1 to T6 sheets (4 x 4 frames of 128 px): walk 0-3, attack 4-7, breathe 8-9, hurt 10, special 11, beaten 12-15; new bosses add charge 16, ring 20, slam 24, angry 28 (224 px)
const sheetK = e => e.boss ? SHEETOF(e.bid) || e.sheet || null : e.sheet || e.k + '-t' + e.tr, sizeOf = e => e.boss ? (sheetK(e) ? 190 : e.r*5.6) : EDEF[e.k].r*6.8*(e.big || 1);
function drawSheet(e) { const k = sheetK(e); if (!k) return false; const im = img('e/' + k); if (!im) return !!0; const C = e.boss ? 224 : 128, S2 = sizeOf(e), u = e.st == 'wind' ? Math.min(.99, e.t/e.w) : 0; let f;
  if (e.boss) { const b = {lunge:16, ring:20, zap:20, summon:20, slam:24, roots:24}[e.st == 'dash' ? 'lunge' : e.st == 'wind' ? e.next : e.atk > 0 ? e.atkN : '']; f = b != null ? b + (e.st == 'wind' ? Math.floor(u*2) : 2 + Math.floor(T*10) % 2) : e.flash > 0 ? 10 : e.angry ? 28 + Math.floor(T*6) % 4 : Math.floor(e.t*7) % 4; }
  else f = e.st == 'wind' ? 4 + Math.floor(u*2) : e.st == 'dash' ? 6 : e.atk > 0 ? (e.atk > .19 ? 6 : 7) : e.flash > 0 ? 10 : e.pose > 0 ? 11 : e.st == 'idle' || e.st == 'hide' ? 8 + Math.floor(T*2 + e.home.x) % 2 : Math.floor(e.t*8*(e.sp || 1)) % 4;
  { const dt = Math.min(.1, Math.max(0, T - (e.fT == null ? T : e.fT))); e.fT = T; if (e.fa == null) e.fa = e.face; const df = angDiff(e.st == 'hide' ? Math.PI/2 : e.face, e.fa), mx = 11*dt; e.fa += clamp(df, -mx, mx); }
  if (e.legend) fx2('t6-aura', (T*1.1) % 1, e.x, e.y, S2*1.15); if (e.frz > 0) g.filter = 'none'; sprT(im, f, C, 4, e.x, e.y, S2, e.fa); return true; }
function drawTag(e) { if (e.boss || e.st == 'hide' || e.friend) return; const y = e.y - e.r*1.55 - 14, w = 26 + e.tr*3, hurt = e.hp < e.max; if (hurt) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(e.x - w/2, y, w, 4); g.fillStyle = e.legend ? '#ffd166' : '#ff5d73'; g.fillRect(e.x - w/2, y, w*Math.max(0, e.hp/e.max), 4); }
  if (e.tr > 1 && (hurt || e.st != 'idle')) { const p = pic('gear', 'badge-t' + e.tr), q = e.tr == 6 ? 26 : 19; if (p) g.drawImage(p[0], p[1], p[2], p[3], p[3], e.x - (hurt ? w/2 + q - 1 : q/2), y - q/2 + (hurt ? 1 : -3), q, q); } if (e.legend) { g.font = '800 13px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#1b1626'; g.fillText(e.legend, e.x + 1, y - 13); g.fillStyle = '#ffd166'; g.fillText(e.legend, e.x, y - 14); } }
function drawEnemy(e) { const d = EDEF[e.k], bob = Math.sin(e.t*6)*1.5; g.save(); g.translate(e.x, e.y); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, e.r - 2, e.r, e.r*.4, 0, 0, TAU); g.fill();
  if (e.st == 'wind') { const u = e.t/e.w; g.strokeStyle = 'rgba(255,120,80,' + (.35 + u*.5) + ')'; g.lineWidth = 3; g.beginPath(); const sz = e.boss ? 1 : e.r/d.r, at = d.at || {}; if (e.next == 'slam') g.arc(0, 0, (e.k == 'boss' ? D.BOSS[e.bid] ? 150 : 130 : at.R*sz)*u, 0, TAU); else if (e.next == 'cone') { g.moveTo(0, 0); g.arc(0, 0, at.R*sz*u, e.face - at.arc, e.face + at.arc); g.lineTo(0, 0); } else if (e.next == 'lunge') { g.moveTo(0, 0); g.lineTo(Math.cos(e.face)*150*u, Math.sin(e.face)*150*u); } else if (e.next == 'cut') { g.moveTo(0, 0); g.arc(0, 0, at.reach*sz*(.6 + u*.4), e.face - at.arc, e.face + at.arc); g.lineTo(0, 0); } else g.arc(0, 0, e.r + 6 + u*6, 0, TAU); g.stroke(); }
  if (sheetK(e) && img('e/' + sheetK(e))) { g.restore(); const wi = img('fx-warn'); if (e.st == 'wind' && wi) { const D2 = e.r*3.6; g.drawImage(wi, (Math.floor(e.t*10) % 4)*96, 0, 96, 96, e.x - D2/2, e.y - D2/2, D2, D2); } drawSheet(e); drawTag(e); return; }
  { const im = e.boss && !sheetK(e) ? img('boss' + e.bid + '-top') : null, wi = img('fx-warn'); if (im) { g.restore(); if (e.st == 'wind' && wi) { const D = e.r*4.2; g.drawImage(wi, (Math.floor(e.t*10) % 4)*96, 0, 96, 96, e.x - D/2, e.y - D/2, D, D); }
      const A = e.boss ? BAN : EAN, u = e.st == 'wind' ? Math.min(1, e.t/e.w) : 0; let f;
      if (e.boss) { const an = e.st == 'wind' ? A[e.next] || A.slam : e.st == 'dash' ? A.lunge : e.atk > 0 ? A[e.atkN] || A.slam : null; f = an ? an[0] + (e.st == 'wind' ? Math.min(3, Math.floor(u*4)) : e.st == 'dash' ? 4 + Math.min(3, Math.floor(e.t/e.w*4)) : 4 + Math.min(3, Math.floor((1 - e.atk/.38)*4))) : e.flash > 0 ? A.hurt[0] + 1 : loopF(A.walk, e.t); }
      else f = e.st == 'wind' ? A.attack[0] + Math.min(2, Math.floor(u*3)) : e.st == 'dash' ? A.attack[0] + 3 + Math.min(4, Math.floor(e.t/e.w*5)) : e.atk > 0 ? A.attack[0] + 3 + Math.min(4, Math.floor((1 - e.atk/.38)*5)) : e.flash > 0 ? A.hurt[0] + 1 : e.st == 'idle' ? loopF(A.idle, e.t) : loopF(A.walk, e.t);
      { const now = T, dt = Math.min(.1, Math.max(0, now - (e.fT == null ? now : e.fT))); e.fT = now; if (e.fa == null) e.fa = e.face; const df = angDiff(e.face, e.fa), mx = 11*dt; e.fa += clamp(df, -mx, mx); }   /* turns smoothly toward the way it faces */
      if (e.boss) sprT(im, f, BTC, 8, e.x, e.y, e.r*5.6, e.fa); else sprT(im, f, TOPC, 10, e.x, e.y, e.r*4.4, e.fa, EKIND.indexOf(e.k)*TOPC*3);
      if (e.hp < e.max && !e.boss) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(e.x - 14, e.y - e.r*2.4, 28, 4); g.fillStyle = '#ff5d73'; g.fillRect(e.x - 14, e.y - e.r*2.4, 28*e.hp/e.max, 4); } return; } }
  const col = e.flash > 0 ? '#fff' : e.boss ? BCOL[e.bid] : d.col; g.fillStyle = col; g.strokeStyle = '#1b1626'; g.lineWidth = 2.5;
  if (e.k == 'slime') { g.beginPath(); g.ellipse(0, bob*.5 + 2, e.r + 2 - bob*.6, e.r - 1 + bob, 0, 0, TAU); g.fill(); g.stroke(); }
  else if (e.k == 'wolf') { g.rotate(e.face); g.beginPath(); g.ellipse(0, 0, e.r + 5, e.r - 2, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(e.r + 2, -6); g.lineTo(e.r + 11, 0); g.lineTo(e.r + 2, 6); g.closePath(); g.fill(); g.stroke(); g.rotate(-e.face); }
  else if (e.k == 'golem') { g.beginPath(); g.rect(-e.r, -e.r + bob*.4, e.r*2, e.r*2); g.fill(); g.stroke(); g.fillStyle = '#ffb347'; g.fillRect(-4, -4, 8, 8); }
  else if (e.k == 'wisp') { g.globalAlpha = .85; g.beginPath(); g.arc(0, bob*2 - 3, e.r, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; }
  else if (e.k == 'boss') { g.beginPath(); g.arc(0, bob, e.r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffd166'; g.beginPath(); for (let k = 0; k < 5; k++) { g.lineTo(-18 + k*9, bob - e.r - (k % 2 ? 2 : 14)); } g.lineTo(18, bob - e.r + 6); g.lineTo(-18, bob - e.r + 6); g.closePath(); g.fill(); g.stroke(); }
  else { g.beginPath(); g.arc(0, bob, e.r, 0, TAU); g.fill(); g.stroke(); if (e.k == 'bandit') { g.fillStyle = '#5a3a26'; g.fillRect(-e.r, bob - 4, e.r*2, 5); } if (e.k == 'archer') { g.strokeStyle = '#5a3a26'; g.beginPath(); g.arc(Math.cos(e.face)*10, Math.sin(e.face)*10 + bob, 9, e.face - 1.2, e.face + 1.2); g.stroke(); } }
  g.fillStyle = '#1b1626'; const ex = Math.cos(e.face)*3, ey = Math.sin(e.face)*3 + (e.k == 'wisp' ? -3 : 0); g.beginPath(); g.arc(ex - 4, ey - 2 + bob, 2.2, 0, TAU); g.arc(ex + 4, ey - 2 + bob, 2.2, 0, TAU); g.fill();
  if (e.hp < e.max && !e.boss) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-14, -e.r - 10, 28, 4); g.fillStyle = '#ff5d73'; g.fillRect(-14, -e.r - 10, 28*e.hp/e.max, 4); } g.restore(); }
function drawPlayer() { g.save(); g.translate(P.x, P.y); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 10, 12, 5, 0, 0, TAU); g.fill(); if (P.inv > 0 && Math.floor(P.inv*14) % 2) g.globalAlpha = .45;
  const ht = img('hero-top'), hi = ht || (IMG['hero-top'] && IMG['hero-top'].bad ? img('hero') : null);   /* 38z: the top-down hero (long sword, 512 px frames packed to 256 px cells) when it has loaded, else the front-view one */ if (hi) { const sw = P.swing; let f; if (sw) f = onceF(sw.k > .6 ? HERO.spin : HERO.slash, Math.min(1, sw.t/(sw.dur + .06))); else if (P.charge > .28) f = loopF(HERO.charge, T); else if (P.draw >= 0) f = HERO.draw[0] + Math.min(3, Math.floor(clamp(P.draw/.7, 0, 1)*3.99)); else if (P.shot > 0) f = onceF(HERO.shoot, 1 - P.shot/.22); else if (P.dash > 0) f = loopF(HERO.dash, T); else if (P.inv > .65 && P.inv < .9) f = onceF(HERO.hurt, (.9 - P.inv)/.25); else f = P.moving ? loopF(HERO.walk, T) : loopF(HERO.idle, T);
    const C = ht ? 256 : 112, D = ht ? 90 : 68, c = cellAt(hi, f, C, 10), ha = sw ? sw.ang : P.face; g.save(); g.rotate(ha - Math.PI/2); if (ht && sw && sw.k <= .6 && sw.dir < 0) g.scale(-1, 1);   /* 38y Jonah: "make the hero rotate" */ g.drawImage(hi, c[0], c[1], C, C, -D/2, -D/2, D, D); g.restore(); g.globalAlpha = 1;
    if (sw) { const u = Math.min(1, sw.t/sw.dur), fade = sw.t > sw.dur ? Math.max(0, 1 - (sw.t - sw.dur)/.06) : 1, si = img(sw.k > .6 ? 'fx-spin' : 'fx-slash'); if (si) { g.globalAlpha = fade; if (sw.k > .6) { const R = sw.rad*2.5; g.drawImage(si, Math.min(7, Math.floor(u*8))*192, 0, 192, 192, -R/2, -R/2, R, R); } else { g.rotate(sw.ang); if (sw.dir < 0) g.scale(1, -1); const R = sw.rad*1.25; g.drawImage(si, Math.min(5, Math.floor(u*6))*128, 0, 128, 128, -R*.12, -R/2, R, R); } g.globalAlpha = 1; } } g.restore(); drawCharge(); return; }
  const bob = P.moving ? Math.sin(P.step)*1.5 : 0; g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(-Math.cos(P.face)*7, -Math.sin(P.face)*7 + 3, 10, 11, 0, 0, TAU); g.fill();   // cape
  g.fillStyle = '#f2c99b'; g.strokeStyle = '#1b1626'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, bob, 11, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#3b6fd4'; g.beginPath(); g.arc(0, bob, 11, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = '#1b1626'; g.beginPath(); g.arc(Math.cos(P.face)*4 - 3.5, Math.sin(P.face)*4 + bob + 1, 2, 0, TAU); g.arc(Math.cos(P.face)*4 + 3.5, Math.sin(P.face)*4 + bob + 1, 2, 0, TAU); g.fill(); g.globalAlpha = 1;
  const sw = P.swing; if (sw) { const u = Math.min(1, sw.t/sw.dur), a0 = sw.ang - sw.dir*sw.arc/2, a1 = a0 + sw.dir*sw.arc*u, fade = sw.t > sw.dur ? 1 - (sw.t - sw.dur)/.06 : 1;
    g.globalAlpha = .55*fade; const gr = g.createRadialGradient(0, 0, sw.rad*.45, 0, 0, sw.rad); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, sw.k > .6 ? 'rgba(255,209,102,.9)' : 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, sw.rad, a0, a1, sw.dir < 0); g.closePath(); g.fill(); g.globalAlpha = 1;
    g.rotate(a1); g.fillStyle = '#e8eef5'; g.strokeStyle = '#1b1626'; g.lineWidth = 2; g.beginPath(); g.moveTo(10, -3); g.lineTo(sw.rad - 8, -3); g.lineTo(sw.rad, 0); g.lineTo(sw.rad - 8, 3); g.lineTo(10, 3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd166'; g.fillRect(8, -7, 4, 14); }
  else if (P.draw >= 0) { const k = clamp(P.draw/.7, 0, 1); g.rotate(P.face); g.strokeStyle = '#8a5a2b'; g.lineWidth = 3; g.beginPath(); g.arc(12, 0, 13, -1.25, 1.25); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, -12); g.lineTo(16 - k*9, 0); g.lineTo(16, 12); g.stroke(); g.fillStyle = k >= 1 ? '#ffd166' : '#e8eef5'; g.fillRect(16 - k*9, -1.5, 22, 3); }
  else { g.rotate(P.face + .9); g.fillStyle = '#e8eef5'; g.strokeStyle = '#1b1626'; g.lineWidth = 2; g.beginPath(); g.rect(9, -2, 20, 4); g.fill(); g.stroke(); g.fillStyle = '#ffd166'; g.fillRect(7, -5, 3, 10); }
  g.restore(); drawCharge(); }
function drawCharge() { drawTarget(); if (P.charge > .28) { const k = chargeK(P.charge), a = S.up.arc; g.strokeStyle = k >= 1 ? '#ffd166' : 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); const arc = lerp((150 + a*18)*Math.PI/180, TAU, k); g.arc(P.x, P.y, lerp(62 + a*7, 104 + a*9, k), P.face - arc/2, P.face + arc/2); g.stroke(); } }
function draw() { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#3a76b3'; g.fillRect(0, 0, VW, VH); const sx = reduced ? 0 : (Math.random() - .5)*shake, sy = reduced ? 0 : (Math.random() - .5)*shake;
  g.translate(VW/2 + sx, VH/2 + sy); g.scale(ZOOM, ZOOM); g.translate(-cam.x, -cam.y); const hw = VW/2/ZOOM, hh = VH/2/ZOOM, x0 = cam.x - hw, y0 = cam.y - hh, x1 = cam.x + hw, y1 = cam.y + hh, CP = CH*TS;
  for (let cy = Math.floor(y0/CP); cy <= Math.floor(y1/CP); cy++) for (let cx = Math.floor(x0/CP); cx <= Math.floor(x1/CP); cx++) g.drawImage(chunk(cx, cy), cx*CP, cy*CP);
  // map markers on the ground
  if (W == WW) for (const c of POI.camps) { const x = (c.x + .5)*TS, y = (c.y + .5)*TS, done = S.camps.includes(c.id); if (x < x0 - 60 || x > x1 + 60 || y < y0 - 60 || y > y1 + 60) continue; if (c.r > 5 && put('things', 'camp-' + REG[c.r].key + (done ? '-done' : ''), x, y + 34, 104)) continue; const oi = img('objects'); if (oi) { drawO(oi, done ? 'camp-done' : 'camp', x, y + 24, done ? 62 : 80); continue; } if (done) continue; g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(x - 20, y + 12); g.lineTo(x, y - 22); g.lineTo(x + 20, y + 12); g.closePath(); g.fill(); g.fillStyle = '#ff5d73'; g.fillRect(x - 1.5, y - 38, 3, 18); g.beginPath(); g.moveTo(x + 1.5, y - 38); g.lineTo(x + 15, y - 33); g.lineTo(x + 1.5, y - 28); g.fill(); }
  if (!bossE && W == WW) for (const b of POI.bosses) { if (!S.bosses.includes(b.id)) continue; const x = (b.x + .5)*TS, y = (b.y + .5)*TS; if (x < x0 - 80 || x > x1 + 80 || y < y0 - 80 || y > y1 + 80) continue; const p = reduced ? .5 : .5 + .5*Math.sin(T*2.4), up = reduced ? 0 : Math.sin(T*2)*3; g.save(); g.translate(x, y); g.lineWidth = 4; g.strokeStyle = 'rgba(199,125,255,' + (.45 + p*.4) + ')'; g.fillStyle = 'rgba(150,80,220,.16)'; g.beginPath(); g.ellipse(0, 6, 46, 30, 0, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(0, 6, 34 + p*4, 21 + p*3, 0, 0, TAU); g.stroke();
    g.translate(0, -14 + up); g.lineJoin = 'round'; g.lineWidth = 3; g.fillStyle = '#c77dff'; g.strokeStyle = '#1b1626'; g.beginPath(); g.moveTo(-17, 12); g.lineTo(-20, -8); g.lineTo(-9, 1); g.lineTo(0, -14); g.lineTo(9, 1); g.lineTo(20, -8); g.lineTo(17, 12); g.closePath(); g.fill(); g.stroke(); g.fillStyle = BCOL[b.id]; g.beginPath(); g.arc(0, 4, 4, 0, TAU); g.fill(); g.restore(); }
  { const ii = img('icons'); if (ii) { for (const d of drops) g.drawImage(ii, d.k == 'coin' ? 0 : 64, 0, 64, 64, d.x - 9, d.y - 9, 18, 18); } else
  for (const d of drops) { if (d.k == 'coin') { g.fillStyle = '#ffd166'; g.strokeStyle = '#8a6a10'; g.lineWidth = 1.5; g.beginPath(); g.arc(d.x, d.y, 5, 0, TAU); g.fill(); g.stroke(); } else { g.fillStyle = '#ff5d73'; g.beginPath(); g.arc(d.x - 3, d.y - 2, 4, 0, TAU); g.arc(d.x + 3, d.y - 2, 4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(d.x - 7, d.y); g.lineTo(d.x, d.y + 8); g.lineTo(d.x + 7, d.y); g.fill(); } } }
  // everything that stands up, sorted so that lower things cover higher ones
  const list = []; const tx0 = Math.max(0, Math.floor(x0/TS) - 2), tx1 = Math.min(W - 1, Math.floor(x1/TS) + 2), ty0 = Math.max(0, Math.floor(y0/TS) - 1), ty1 = Math.min(H - 1, Math.floor(y1/TS) + 4);
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) { const o = obj[I(x, y)]; if (o) list.push([(y + 1)*TS - 4, 0, o, x, y]); }
  for (const e of enemies) list.push([e.y + e.r, 1, e]); list.push([P.y + 10, 2]); mod('list', list);
  list.sort((a, b) => a[0] - b[0]); for (const it of list) { if (it[1] == 0) drawObj(it[2], it[3]*TS, it[4]*TS, it[3], it[4]); else if (it[1] == 1) drawEnemy(it[2]); else if (it[1] == 3) it[2](); else drawPlayer(); }
  for (const s of shots) { const si = img('fx-small'); if (si) { if (s.mine) { g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.vy, s.vx)); g.drawImage(si, s.pierce > 1 ? 64 : 0, 0, 64, 64, -17, -17, 34, 34); g.restore(); } else if (s.arrow) { g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.vy, s.vx)); g.drawImage(si, 0, 0, 64, 64, -15, -15, 30, 30); g.restore(); } else if (s.orb) { const q = 1 + Math.sin(T*14)*.1; g.fillStyle = s.col; g.globalAlpha = .28; g.beginPath(); g.arc(s.x, s.y, s.r*2.1*q, 0, TAU); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(s.x, s.y, s.r*1.15*q, 0, TAU); g.fill(); g.strokeStyle = '#1b1626'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x - s.r*.3, s.y - s.r*.35, s.r*.4, 0, TAU); g.fill(); } else if (s.web && fx2('web', .3, s.x, s.y, s.r*5)) {} else { const b = s.slow ? 6 : s.boss ? 10 : 2, D = s.r*4.4; g.drawImage(si, (b + Math.floor(s.t*10) % 4)*64, 0, 64, 64, s.x - D/2, s.y - D/2, D, D); } continue; } g.save(); g.translate(s.x, s.y); if (s.mine) { g.rotate(Math.atan2(s.vy, s.vx)); g.fillStyle = s.pierce > 1 ? '#ffd166' : '#f5f0e6'; g.fillRect(-12, -1.5, 20, 3); g.beginPath(); g.moveTo(8, -5); g.lineTo(15, 0); g.lineTo(8, 5); g.fill(); } else { g.fillStyle = s.col || '#ff7b5a'; g.beginPath(); g.arc(0, 0, s.r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); } g.restore(); }
  for (const h of haz) { const u = h.t/h.w; g.fillStyle = 'rgba(255,90,70,' + (.1 + u*.16) + ')'; g.beginPath(); g.arc(h.x, h.y, h.r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,120,80,' + (.4 + u*.5) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(h.x, h.y, h.r*u, 0, TAU); g.stroke(); }
  mod('drawOver');
  for (const f of fx) { const u = f.t/f.life; if (f.f2) { fx2(f.f2, u, f.x, f.y, f.D, f.a); continue; } if (f.end !== undefined) { if (f.end) { const im = img('e/' + f.end), C = /^(warden|boss)/.test(f.end) ? 224 : 128; if (im) sprT(im, 12 + Math.min(3, Math.floor(u*4)), C, 4, f.x, f.y, f.D, f.a); } else if (f.old && img(f.old)) sprT(img(f.old), onceF(BAN.defeat, u), BTC, 8, f.x, f.y, f.D, f.a); continue; } if (f.sp) { const im = img(f.sp); if (im) { if (f.sp == 'enemies-top') sprT(im, onceF(EAN.defeat, u), TOPC, 10, f.x, f.y, f.D, f.a, f.row*TOPC*3); else if (f.sp.startsWith('boss')) sprT(im, onceF(BAN.defeat, u), BTC, 8, f.x, f.y, f.D, f.a); else if (f.sp == 'fx-puff') g.drawImage(im, Math.min(5, Math.floor(u*6))*96, 0, 96, 96, f.x - f.D/2, f.y - f.D/2, f.D, f.D); } continue; } if (f.ring && img('fx-slam')) { const D = f.r*2.5; g.drawImage(img('fx-slam'), Math.min(5, Math.floor(u*6))*192, 0, 192, 192, f.x - D/2, f.y - D/2, D, D); continue; } if (f.ring) { g.strokeStyle = f.col; g.globalAlpha = 1 - u; g.lineWidth = 6; g.beginPath(); g.arc(f.x, f.y, f.r*(.6 + .4*u), 0, TAU); g.stroke(); } else if (f.arc) { g.strokeStyle = f.col; g.globalAlpha = 1 - u; g.lineWidth = 7; g.beginPath(); g.arc(f.x, f.y, f.r, f.a - (f.w || 1.1), f.a + (f.w || 1.1)); g.stroke(); } else { g.globalAlpha = 1 - u; g.fillStyle = f.col; g.beginPath(); g.arc(f.x, f.y, f.r*(1 - u*.5), 0, TAU); g.fill(); } g.globalAlpha = 1; }
  g.font = '800 14px system-ui,sans-serif'; g.textAlign = 'center'; for (const t of texts) { g.globalAlpha = 1 - t.t/.8; g.fillStyle = '#1b1626'; g.fillText(t.s, t.x + 1, t.y + 1); g.fillStyle = t.col; g.fillText(t.s, t.x, t.y); } g.globalAlpha = 1;
  // screen space: boss bar, minimap
  g.setTransform(DPR, 0, 0, DPR, 0, 0); if (bossE) { const w = Math.min(520, VW - 40), x = (VW - w)/2, y = VH - (touchMode ? 250 : 58); g.fillStyle = 'rgba(27,22,38,.8)'; g.fillRect(x - 4, y - 22, w + 8, 40); g.fillStyle = '#fff'; g.font = '800 14px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(bossE.name + (bossE.angry ? '  (angry)' : ''), VW/2, y - 6); g.fillStyle = '#4a3d63'; g.fillRect(x, y, w, 10); g.fillStyle = BCOL[bossE.bid] || '#ffd166'; g.fillRect(x, y, w*Math.max(0, bossE.hp/bossE.max), 10); }
  mod('screen'); drawMini(); }
let mapCv = null, mapDirty = true;
function buildMap() { if (!mapCv) { mapCv = document.createElement('canvas'); mapCv.width = W; mapCv.height = H; } const q = mapCv.getContext('2d'), im = q.createImageData(W, H); const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  for (let i = 0; i < W*H; i++) { let c = hex(TCOL[terr[i]][0]); const o = obj[i]; if (o == 1) c = c.map(v => v*.72); if (o == 6 || (o == 7 && !S.gate)) c = [80, 74, 96]; if (o == 13 || (o == 15 && props.get(i) && props.get(i).sh == 'big')) c = [150, 80, 60]; im.data[i*4] = c[0]; im.data[i*4 + 1] = c[1]; im.data[i*4 + 2] = c[2]; im.data[i*4 + 3] = 255; } q.putImageData(im, 0, 0); mapDirty = false; }
function marks(q, k, big) { const dot = (x, y, c, r) => { q.fillStyle = '#1b1626'; q.beginPath(); q.arc(x*k, y*k, r + 1.2, 0, TAU); q.fill(); q.fillStyle = c; q.beginPath(); q.arc(x*k, y*k, r, 0, TAU); q.fill(); }; const r = big ? 7 : 1.9;
  POI.shrines.forEach(s => dot(s.x, s.y, S.shr.includes(s.r) ? '#7be08a' : '#4d7358', r*(big ? 1.25 : 1))); POI.camps.forEach(c => dot(c.x, c.y, S.camps.includes(c.id) ? '#6b6480' : '#ff5d73', r)); POI.bosses.forEach(b => dot(b.x, b.y, S.bosses.includes(b.id) ? '#c77dff' : '#ffd166', r*1.4)); mod('marks', dot, r); dot(P.x/TS, P.y/TS, '#fff', r*1.3); }
function drawMini() { if (W != WW) { mod('mini'); return; } if (mapDirty) buildMap(); const mw = touchMode ? 128 : 196, mh = mw*H/W, x = VW - mw - 12, y = touchMode ? 96 : 70; g.fillStyle = 'rgba(27,22,38,.8)'; g.fillRect(x - 3, y - 3, mw + 6, mh + 6); g.imageSmoothingEnabled = false; g.drawImage(mapCv, x, y, mw, mh); g.imageSmoothingEnabled = true; g.save(); g.translate(x, y); marks(g, mw/W, false); g.restore(); }
function toggleMap() { if (!running) return; if (W != WW) { toast('No map down here', 'Follow the doors'); return; } const o = $('oMap'); if (o.style.display == 'flex') { o.style.display = 'none'; paused = false; return; } if (paused) return; paused = true; o.style.display = 'flex'; drawTravel(); buildMap(); const c = $('mapcv'), k = 4; c.width = W*k; c.height = H*k; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(mapCv, 0, 0, W*k, H*k); marks(q, k, true); q.font = '800 26px system-ui,sans-serif'; q.textAlign = 'center'; REG.forEach((r, ri) => { if (ri == 5) return; q.fillStyle = '#1b1626'; q.fillText(r.n, r.x*k + 1, (r.y - 5)*k + 1); q.fillStyle = '#fff'; q.fillText(r.n, r.x*k, (r.y - 5)*k); }); q.fillStyle = '#fff'; q.fillText('The Hollow Keep', KEEP.x*k, (KEEP.y - KEEP.r - 2)*k); }
let helpWas = false; function toggleHelp() { const o = $('oHelp'); if (o.style.display == 'flex') { o.style.display = 'none'; if (running) paused = helpWas; return; } helpWas = paused; paused = true; o.style.zIndex = 7; o.style.display = 'flex'; }
function togglePause() { if (!running) return; if ($('oHelp').style.display == 'flex') { toggleHelp(); return; } for (const id of ['oMap', 'oShrine']) if ($(id).style.display == 'flex') { $(id).style.display = 'none'; paused = false; return; } const o = $('oPause'); if (o.style.display == 'flex') { o.style.display = 'none'; paused = false; } else if (!paused) { o.style.display = 'flex'; paused = true; } }
let hudKey = '';
function hud() { const hp = Math.max(0, P.hp), mx = maxHp(), k = [hp, mx, S.coins, P.arrows, S.bosses.length, S.camps.length, S.gate, curReg, mod('questKey') || ''].join(); if (k == hudKey) return; hudKey = k; const h = $('hearts'); h.innerHTML = ''; for (let i = 0; i < mx/2; i++) { const e = document.createElement('i'), full = hp >= i*2 + 2, half = hp == i*2 + 1; e.className = full ? '' : half ? 'half' : 'off'; if (ICON.heart) { e.style.cssText = 'clip-path:none;width:20px;height:20px;background:url(' + ICON['heart-empty'] + ') center/contain no-repeat;position:relative;overflow:hidden'; if (full || half) { const f = document.createElement('b'); f.style.cssText = 'position:absolute;left:0;top:0;height:20px;width:' + (full ? 20 : 10) + 'px;background:url(' + ICON.heart + ') left center/20px 20px no-repeat'; e.append(f); } } h.append(e); }
  $('coins').textContent = S.coins; $('arrows').textContent = P.arrows + '/' + quiver(); $('shards').textContent = S.bosses.filter(b => b < 5).length;
  let qt, qs = ''; if (S.won) { qt = 'The kingdom is free'; qs = 'Rematch the wardens at the purple crowns'; } else if (S.gate) { qt = 'Enter the Hollow Keep'; qs = 'North, at the top of the map'; } else { const r = curReg > 0 && REG[curReg] && REG[curReg].boss ? curReg : 0; if (r && !S.bosses.includes(r)) { const cs = POI.camps.filter(c => c.r == r), done = cs.filter(c => S.camps.includes(c.id)).length; qt = done >= cs.length ? 'Find the ' + REG[r].boss : 'Clear the camps of ' + REG[r].n; qs = done >= cs.length ? 'The gold dot on the map' : done + ' of ' + cs.length + ' cleared'; } else { qt = 'Win 4 crown shards'; qs = 'Each wild region has 3 camps and a warden'; } } { const q2 = mod('quest'); if (q2) { qt = q2[0]; qs = q2[1]; } } $('qt').textContent = qt; $('qs').textContent = qs; }

// ---------- loop ----------
let last = 0; function frame(ts) { if (dead) return; requestAnimationFrame(frame); let dt = Math.min(.05, (ts - last)/1000 || 0); last = ts; if (running && !paused) { if (hitstop > 0) { hitstop -= dt; dt *= .15; } update(dt); } draw(); hud(); }
function start() { place(); cam.x = P.x; cam.y = P.y; $('oTitle').style.display = 'none'; running = true; paused = false; }
$('bPlay').onclick = () => { const first = !hadSave; start(); if (first) toast('Hold right click to pull the bow', 'Let go to shoot. Press H for how to play.'); }; for (const id of ['bHelp', 'bHelp0', 'bHelp2', 'bHelpX']) $(id).onclick = toggleHelp; for (const id of ['bQuit', 'bQuit0', 'bQuit2']) $(id).onclick = () => WL.close(); $('bLeave').onclick = () => { $('oShrine').style.display = 'none'; paused = false; }; $('bMap').onclick = toggleMap; $('bMapX').onclick = toggleMap; $('bPause').onclick = togglePause; $('bResume').onclick = togglePause; $('bWinX').onclick = () => { $('oWin').style.display = 'none'; paused = false; };
if (hadSave) { $('bPlay').textContent = 'Continue'; $('saveNote').textContent = 'Your saved journey: ' + S.camps.length + ' camps cleared, ' + S.bosses.filter(b => b < 5).length + (S.bosses.filter(b => b < 5).length == 1 ? ' crown shard.' : ' crown shards.'); } else $('saveNote').textContent = 'Your journey saves to your arcade profile each time you rest at a shrine.';
place(); cam.x = P.x; cam.y = P.y; requestAnimationFrame(frame);
WL._dbg = {art:{img, IMG, eb:() => EB, off:v => { artOff = !!v; chunks.clear(); }},S:() => S, P, enemies:() => enemies, POI, REG, spawn, update, doSwing, fire, enemiesSet:v => { enemies = v; }, spawnT, W:() => W, H:() => H, world:{WW, WH, OX, OW, OH}, haz:() => haz, props:() => props, mods:() => MODS, gear:() => gear, SHEETOF, regAt, target:() => target, travel, rematch, use, inFight, bossE:() => bossE, near:() => nearUse, get obj() { return obj; }, get terr() { return terr; }, get reg() { return reg; }, walk, toggleMap, start, state:() => ({running, paused, boss:!!bossE, camp:activeCamp && activeCamp.id})};
};
})();
