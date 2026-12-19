// Wilderland Arcade · SUGAR SIEGE the drawn world (sugar-pics.js, 38j). Jonah, Dec 19: sugar-ground-tiles.zip, sugar-ground-objects.zip, sugar-towers.zip,
// sugar-keep.zip (the pictures asked for in specs/sugar-art-list.md). LOOK ONLY: no tile, path, price or number changes.
//   art/sugar/ground.webp   12 seamless ground textures, 128 px each, 4 across (one texture covers 4 x 4 tiles)
//   art/sugar/objects.webp  8 things that stand on a tile, 128 px cells: rock, tree, cliff, stump, rubble, bridge, field, buildspot
//   art/sugar/towers.webp   13 buildings x 6 looks (l1 l2 l3 a b c), 128 px cells, one row per building
//   art/sugar/keep.webp     the Sugar Keep, levels 1 to 5, 256 px cells
// Until a picture has loaded (or if it fails) the old code-drawn art is used: every function here returns false and the caller falls back.
// The ground and everything that stands still on it is painted ONCE into sugar-ground.js's hidden canvas, so it costs nothing per frame.
(function () {
  'use strict';
  const SS = window.WLSugar = window.WLSugar || {}, P = SS.pics = {n:{}}, TAU = Math.PI*2;
  const ROCK = 1, RIV = 2, BRG = 3, TREE = 4, CLIFF = 5, RUB = 6, KEEPT = 7, STUMP = 16;
  const GK = ['meadow', 'grove', 'caramel', 'snow', 'gumdrop', 'river', 'sand', 'brambles', 'crystal', 'water', 'road', 'keepyard'];
  const TERR = {8:'grove', 9:'caramel', 10:'snow', 11:'gumdrop', 12:'river', 13:'sand', 14:'brambles', 15:'crystal', 16:'grove'};
  const OK = ['rock', 'tree', 'cliff', 'stump', 'rubble', 'bridge', 'field', 'buildspot'];
  const TK = ['sprinkle', 'ginger', 'gumball', 'syrup', 'rock', 'bounce', 'gazebo', 'duck', 'palace', 'ltree', 'taffy', 'melee', 'ranged'], LOOKS = ['l1', 'l2', 'l3', 'a', 'b', 'c'], HAS_C = {melee:1, ranged:1};
  const IM = {}, tex = {};
  const reset = () => { try { if (SS.ground && SS.ground.reset) SS.ground.reset(); } catch (e) {} };
  const load = (k, then) => { const im = new Image(); IM[k] = {im, ok:false}; im.onload = () => { IM[k].ok = true; try { if (then) then(im); } catch (e) {} reset(); }; im.onerror = () => { IM[k].bad = true; }; im.src = 'art/sugar/' + k + '.webp'; };
  const ready = k => !P.off && IM[k] && IM[k].ok;
  load('ground', im => { GK.forEach((k, i) => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(im, (i % 4)*128, Math.floor(i/4)*128, 128, 128, 0, 0, 128, 128); tex[k] = c; }); });
  load('objects'); load('towers'); load('keep');
  P.ready = ready; P.tex = tex;
  const obj = (c, k, cx, by, w) => { const i = OK.indexOf(k); c.drawImage(IM.objects.im, i*128, 0, 128, 128, cx - w/2, by - w*124/128, w, w); };   /* cx = the middle, by = where its foot stands */
  const blue = h => { const m = String(h || '').replace('#', ''); if (m.length != 6) return false; const n = parseInt(m, 16); return (n & 255) > ((n >> 16) & 255); };
  // ---- the ground, painted once (called at the end of sugar-ground.js's paint, over what it drew) ----
  let objsIn = false;
  P.ground = (c, o, K) => { objsIn = false; if (!ready('ground') || !tex.meadow) return false; const {L, GW, GH, TS, WW, WH} = o, {at, hash} = K, LK = L.look || {}, wetK = blue(LK.water) ? 'water' : 'river', wet = v => v == RIV || v == BRG || v == 12;
    const pat = {}; GK.forEach(k => { pat[k] = c.createPattern(tex[k], 'repeat'); });
    const kind = v => v == KEEPT ? 'keepyard' : v == RIV || v == BRG ? wetK : TERR[v] || 'meadow';
    c.fillStyle = pat.meadow; c.fillRect(0, 0, WW, WH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const k = kind(at(x, y)); if (k == 'meadow') continue; c.fillStyle = pat[k]; c.fillRect(x*TS, y*TS, TS, TS); }
    // a thin soft line where two kinds of ground meet, so patches do not look cut out with scissors
    c.fillStyle = 'rgba(90,50,60,.16)'; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const k = kind(at(x, y)); if (x + 1 < GW && kind(at(x + 1, y)) != k) c.fillRect((x + 1)*TS - 1, y*TS, 2, TS); if (y + 1 < GH && kind(at(x, y + 1)) != k) c.fillRect(x*TS, (y + 1)*TS - 1, TS, 2); }
    // the road the army takes: the same shape sugar-ground.js drew, filled with the road texture
    const R = L.path, onRoad = (x, y) => !!(R && R.has(y*GW + x)) && at(x, y) != RIV && at(x, y) != BRG;
    if (R) for (const pass of [0, 1]) { c.fillStyle = pass ? pat.road : 'rgba(150,100,70,.55)'; const r = pass ? 10.5 : 12.5; c.beginPath(); for (const i of R) { const x = i % GW, y = Math.floor(i/GW); if (!onRoad(x, y)) continue; const cx = (x + .5)*TS, cy = (y + .5)*TS; c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU); if (onRoad(x + 1, y) || wet(at(x + 1, y))) c.rect(cx, cy - r, TS, r*2); if (onRoad(x, y + 1) || wet(at(x, y + 1))) c.rect(cx - r, cy, r*2, TS); if (wet(at(x - 1, y))) c.rect(cx - TS/2, cy - r, TS/2, r*2); if (wet(at(x, y - 1))) c.rect(cx - r, cy - TS/2, r*2, TS/2); } c.fill('nonzero'); }
    // banks where water meets land
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { if (!wet(at(x, y))) continue; const px = x*TS, py = y*TS; for (const s of [[0, -1, px, py, TS, 3], [0, 1, px, py + TS - 3, TS, 3], [-1, 0, px, py, 3, TS], [1, 0, px + TS - 3, py, 3, TS]]) { const nv = at(x + s[0], y + s[1]); if (nv == -1 || wet(nv)) continue; c.fillStyle = 'rgba(60,30,20,.32)'; c.fillRect(s[2], s[3], s[4], s[5]); } }
    // things that stand still: bridges, rubble, stumps, then rocks, trees and cliffs from the top row down (a tall one overlaps the tile above it)
    if (ready('objects')) { objsIn = true;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { if (at(x, y) != BRG) continue; const flowV = wet(at(x, y - 1)) || wet(at(x, y + 1)); c.save(); c.translate((x + .5)*TS, (y + .5)*TS); if (flowV) c.rotate(Math.PI/2);   /* the picture runs up and down: turned when the river does */ c.drawImage(IM.objects.im, 5*128 + 20, 4, 88, 120, -TS*.5, -TS*.5 - 3, TS, TS + 6); c.restore(); }
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = at(x, y), cx = (x + .5)*TS, by = (y + 1)*TS; if (v == RUB) obj(c, 'rubble', cx, by - 4, 30); else if (v == STUMP) obj(c, 'stump', cx, by - 5, 26); else if (v == ROCK) obj(c, 'rock', cx, by - 2, 36); else if (v == TREE) obj(c, 'tree', cx + (hash(x, y) - .5)*4, by - 2, 38 + hash(x + 5, y)*6); else if (v == CLIFF) obj(c, 'cliff', cx, by, 37); } }
    P.n.ground = (P.n.ground || 0) + 1; return true; };
  P.objs = () => objsIn;   /* true: rocks, trees and cliffs are already in the painted ground, the per-frame loop skips them */
  // ---- small things drawn each frame ----
  P.field = (g, cx, cy, on) => { if (!ready('objects')) return false; g.globalAlpha = on ? 1 : .5; obj(g, 'field', cx, cy + 21, 46); g.globalAlpha = 1; return true; };
  P.spot = (g, x, y) => { if (!ready('objects')) return false; obj(g, 'buildspot', x, y + 7, 38); return true; };
  // a building, inside its transform (origin = its feet, already scaled by sc): the pictures carry their own growth, so the game's scale is undone
  const SIZE = 64;
  P.lookOf = b => b.br != null ? 'abc'[b.br] : 'l' + (Math.min(2, b.lv | 0) + 1);
  P.tower = (g, b, type, sc) => { if (!ready('towers')) return false; const r = TK.indexOf(type); if (r < 0) return false; let lk = P.lookOf(b), col = LOOKS.indexOf(lk); if (col < 0 || (lk == 'c' && !HAS_C[type])) return false; const d = SIZE/(sc || 1);
    g.drawImage(IM.towers.im, col*128, r*128, 128, 128, -d/2, -d*124/128 + 3, d, d); P.n.tower = (P.n.tower || 0) + 1; P.lastT = type + '-' + lk; return true; };
  // the Keep, inside its transform (origin = the foot of the castle, scaled by sc): levels 1 to 5 have their own picture; 6 to 10 use level 5's, a little bigger each level
  P.keep = (g, lv, sc) => { if (!ready('keep')) return false; const i = Math.max(0, Math.min(4, (lv | 0) - 1)), d = 158*(1 + .035*Math.max(0, lv - 5))/(sc || 1); g.drawImage(IM.keep.im, i*256, 0, 256, 256, -d/2, -d*251/256 + 6, d, d); P.n.keep = (P.n.keep || 0) + 1; P.lastK = i + 1; return true; };
  // buildings: this wraps whatever draws them now (sugar-art.js, sugar-forest.js); it is loaded after them
  const art0 = SS.art; SS.art = (g, b, type, th, t, X) => { try { const sc = .9 + .08*(b.lv + (b.br != null ? 1 : 0)); if (P.tower(g, b, type, sc)) return true; } catch (e) {} return art0 ? art0(g, b, type, th, t, X) : false; };
})();
