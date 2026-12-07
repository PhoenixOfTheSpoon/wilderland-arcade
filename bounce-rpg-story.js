// Wilderland Arcade · BOUNCE UP: SKYWARD people and talk (bounce-rpg-story.js): who lives in Puffton and what they say. Plan: specs/bounce-skyward.md section 6.
// Talking is E / tap / Space and numbered choices. No typed text anywhere. While a talk is open the game waits and the hero cannot be hurt.
(function(){
'use strict';
const A = window.Arcade, CORE = A && A.bounceCore, ZONES = A && A.bounceZones; if (!A || !CORE || !ZONES) return;
const TAU = Math.PI*2, INK = '#121313', T = ZONES.TOWN;
const PEOPLE = [
  {id:'mayor', n:'Mayor Nimbus', x:12*480 + 60, col:'#fbf6ea'},
  {id:'class', n:'Class Master Bellows', x:11*480 - 120, col:'#b7a3d8'},
  {id:'inn', n:'Innkeeper Thimble', x:11*480 + 150, col:'#e9c46a'},
  {id:'shop', n:'Shopkeeper Dabble', x:13*480 + 40, col:'#8fb8a0'},
  {id:'owl', n:'Quillfeather the Library Owl', x:14*480 - 20, col:'#b08a5a'},
  {id:'crow', n:'Corvus', x:12*480 + 260, col:'#2b3350', when:S => !!(S && S.boss && S.boss.crow)}];   /* the Big Crow, once beaten, sulks in Puffton */
const vis = (q, S) => !q.when || q.when(S);
PEOPLE.forEach(q => { q.y = T.y; });
const near = (p, S) => PEOPLE.find(q => vis(q, S) && Math.abs(p.x - q.x) < 56 && p.y < q.y + 10 && p.y > q.y - 170) || null;
const at = (wx, wy, S) => PEOPLE.find(q => vis(q, S) && Math.abs(wx - q.x) < 34 && wy < q.y + 6 && wy > q.y - 64) || null;
// a talk is {n, lines:[...], i, opts:[[label, fn]] or null}; fn may return the next talk, or nothing to close
const say = (who, lines, opts) => ({n:who.n, lines, i:0, opts:opts || null, pick:opts && lines.length == 1 ? 1 : 0});   /* a one-line question shows its choices at once */
const classMenu = (who, E) => { const S = E.S, cost = CORE.classCost(S);
  return say(who, [S.cls ? 'You are a ' + CORE.cls(S).n + '. Changing costs ' + cost + ' coins. You have ' + S.coins + '.' : 'Four ways to go up. Pick one. Your first class is free and comes with 3 skill points. You can change later, for a price.'],
    Object.keys(CORE.CLASSES).map(id => [CORE.CLASSES[id].n + ': ' + CORE.CLASSES[id].d, () => { if (S.cls == id) return say(who, ['You already are one. It suits you.']); if (!CORE.setClass(S, id)) return say(who, ['Not enough coins. The hall has a roof to mend.']); S.hp = Math.min(E.maxHp(), Math.max(S.hp, 1)); E.persist(); return say(who, [CORE.CLASSES[id].n + '. Good. Your skills are in the pause menu, under Skills. Try not to fall off anything important.']); }]).slice(0, 4)); };
const open = (who, E) => { const S = E.S; S.met = S.met || {}; const first = !S.met[who.id]; S.met[who.id] = 1;
  if (who.id == 'mayor') return say(who, first ? ['Welcome to Puffton. I am the Mayor. I am also a cloud. People ask.', 'Every kite string in the sky came loose on the same morning. Ours are fraying. The islands are drifting.', 'You are the only one who goes up on purpose. That makes you our expert.', 'Go up. Find out what is pulling. Come back if you can.'] : beat ? ['You beat the Big Crow. He is over there. He says he let you.', 'Windy Heights is open, right above us. The wind only blows up there now. Ride it. I am still not open, emotionally.'] : ['Still fraying. Still drifting. Still Mayor.', 'The class hall is to the left. The inn is next to it. A very large crow is below us. Up is up.']);
  const beat = !!(S.boss && S.boss.crow);
  if (who.id == 'crow') return say(who, ['I let you win.', 'I did not let you win. Do not tell the Mayor.', 'The strings. I was collecting them so they would not blow away. Nobody asked.']);
  if (false && who.id == 'class' && !S.cls && !beat) return say(who,   /* 25h: Bellows no longer waits for the Crow */ ['I am Bellows. I teach four ways of not falling.', 'Beat the Big Crow first. He nests at the top of the Meadows, around 630 metres. Then we talk.']);
  if (who.id == 'class') return first ? Object.assign(say(who, ['I am Bellows. I teach four ways of not falling.'], null), {next:() => classMenu(who, E)}) : classMenu(who, E);
  if (who.id == 'inn') return say(who, ['A nest, a blanket, no questions. Rest?'], [['Rest (hearts full, the sky resets)', () => { E.rest(); return say(who, ['There. You look less flat.']); }], ['Not now', () => null]]);
  if (who.id == 'shop') return say(who, ['Shelves arrive soon. So do the things for the shelves.', 'Come back when I have either.']);
  return say(who, ['Hoo. The library is being dusted. Every book. By me.', 'Come back with questions later. I will have answers by then. Probably.']); };
const advance = d => { if (d.i < d.lines.length - 1) { d.i++; return d; } if (d.opts) { d.pick = 1; return d; } if (d.next) return d.next(); return null; };
const choose = (d, k) => { if (!d.pick || !d.opts[k]) return d; return d.opts[k][1]() || null; };
// ---------- art ----------
const SPR = {}; const spr = (key, w, h, fn) => { if (SPR[key]) return SPR[key]; const c = document.createElement('canvas'); c.width = w*2; c.height = h*2; const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; fn(g, w, h); return (SPR[key] = {c, w, h}); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
const face = (g, x, y) => { g.fillStyle = INK; g.beginPath(); g.arc(x - 6, y, 2.2, 0, TAU); g.arc(x + 6, y, 2.2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 3, y + 6); g.lineTo(x + 3, y + 6); g.stroke(); };
const art = q => spr('p' + q.id, 60, 70, g => { const x = 30;
  if (q.id == 'mayor') { g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(x - 12, 46, 13, 0, TAU); g.arc(x + 12, 46, 13, 0, TAU); g.arc(x, 38, 16, 0, TAU); g.fill(); g.beginPath(); g.arc(x - 12, 46, 13, Math.PI*.5, Math.PI*1.4); g.stroke(); g.beginPath(); g.arc(x + 12, 46, 13, Math.PI*1.6, Math.PI*.5); g.stroke(); g.beginPath(); g.arc(x, 38, 16, Math.PI*1.15, Math.PI*1.85); g.stroke(); g.beginPath(); g.moveTo(x - 12, 59); g.lineTo(x + 12, 59); g.stroke(); g.fillStyle = '#3a3a44'; g.fillRect(x - 9, 6, 18, 17); g.strokeRect(x - 9, 6, 18, 17); g.fillRect(x - 15, 21, 30, 4); g.strokeRect(x - 15, 21, 30, 4); face(g, x, 42); return; }
  g.fillStyle = q.col; rr(g, x - 17, 26, 34, 40, 15); g.fill(); g.stroke();
  if (q.id == 'owl') { g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(x - 7, 40, 7, 0, TAU); g.arc(x + 7, 40, 7, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x - 7, 40, 2.4, 0, TAU); g.arc(x + 7, 40, 2.4, 0, TAU); g.fill(); g.fillStyle = '#d98a3a'; g.beginPath(); g.moveTo(x - 3, 46); g.lineTo(x + 3, 46); g.lineTo(x, 51); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 15, 28); g.lineTo(x - 11, 20); g.lineTo(x - 6, 27); g.moveTo(x + 15, 28); g.lineTo(x + 11, 20); g.lineTo(x + 6, 27); g.stroke(); return; }
  face(g, x, 42);
  if (q.id == 'class') { g.fillStyle = '#6a5a8a'; g.beginPath(); g.moveTo(x - 16, 28); g.lineTo(x, 12); g.lineTo(x + 16, 28); g.closePath(); g.fill(); g.stroke(); }
  if (q.id == 'inn') { g.fillStyle = '#fbf6ea'; rr(g, x - 12, 16, 24, 12, 5); g.fill(); g.stroke(); }
  if (q.id == 'crow') { g.fillStyle = '#d98a3a'; g.beginPath(); g.moveTo(x - 5, 46); g.lineTo(x + 5, 46); g.lineTo(x, 53); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 4, 24); g.lineTo(x, 15); g.lineTo(x + 4, 24); g.stroke(); }
  if (q.id == 'shop') { g.fillStyle = '#d2664a'; g.fillRect(x - 13, 50, 26, 12); g.strokeRect(x - 13, 50, 26, 12); } });
const signSpr = (key, tx, col) => spr('s' + key, 96, 60, g => { g.fillStyle = '#7a5a3c'; g.fillRect(44, 26, 8, 34); g.strokeRect(44, 26, 8, 34); g.fillStyle = col; rr(g, 4, 4, 88, 28, 8); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 13px ' + A.font; g.fillText(tx, 48, 23); });
const SIGNS = [['hall', 'Class Hall', '#b7a3d8', 11*480 - 200], ['inn', 'Inn', '#e9c46a', 11*480 + 220], ['shop', 'Shop', '#8fb8a0', 13*480 + 120], ['lib', 'Library', '#b08a5a', 14*480 + 60], ['stn', 'Balloons soon', '#e8dfcc', 10*480 - 100]];
// in the world transform; only when the street is near the camera
const draw = (g, camX, camY, w, h, t, p, S) => { if (T.y < camY - 80 || T.y > camY + h + 120) return; for (const s of SIGNS) { if (s[3] < camX - 100 || s[3] > camX + w + 100) continue; const sp = signSpr(s[0], s[1], s[2]); g.drawImage(sp.c, s[3] - 48, T.y - 60, sp.w, sp.h); }
  const nr = near(p, S); for (const q of PEOPLE) { if (!vis(q, S)) continue; if (q.x < camX - 60 || q.x > camX + w + 60) continue; const s = art(q), bob = A.lowFx ? 0 : Math.sin(t*2 + q.x)*1.2; g.drawImage(s.c, q.x - 30, q.y - 66 + bob, s.w, s.h);
    if (nr == q) { g.fillStyle = '#fbf6ea'; rr(g, q.x - 16, q.y - 96, 32, 24, 8); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 15px ' + A.font; g.fillText('E', q.x, q.y - 79); } } };
// the talk box (screen space). optBox(i) is shared with the tap handler.
const optBox = (w, h, i, n) => ({x:16, y:h - 20 - (n - i)*40, w:w - 32, h:34});
const wrap = (g, tx, maxW) => { const out = []; let line = ''; for (const wd of tx.split(' ')) { if (line && g.measureText(line + ' ' + wd).width > maxW) { out.push(line); line = wd; } else line = line ? line + ' ' + wd : wd; } if (line) out.push(line); return out; };
const drawTalk = (g, d, w, h) => { g.fillStyle = 'rgba(18,19,19,.35)'; g.fillRect(0, 0, w, h); const n = d.pick ? d.opts.length : 0, top = h - 150 - n*40; g.fillStyle = '#fbf6ea'; rr(g, 10, top, w - 20, 122, 14); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.textAlign = 'left'; g.font = '900 15px ' + A.font; g.fillText(d.n, 24, top + 24); g.font = '600 14px ' + A.font; wrap(g, d.lines[d.i], w - 52).slice(0, 4).forEach((l, i) => g.fillText(l, 24, top + 48 + i*19));
  if (!d.pick) { g.textAlign = 'right'; g.font = '800 12px ' + A.font; g.fillText('E / tap', w - 24, top + 112); }
  for (let i = 0; i < n; i++) { const b = optBox(w, h, i, n); g.fillStyle = '#e9b93a'; rr(g, b.x, b.y, b.w, b.h, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'left'; g.font = '800 12.5px ' + A.font; let tx = (i + 1) + '. ' + d.opts[i][0]; while (g.measureText(tx).width > b.w - 20 && tx.length > 8) tx = tx.slice(0, -2); g.fillText(tx, b.x + 10, b.y + 22); } };
A.bounceStory = {vis, PEOPLE, near, at, open, advance, choose, draw, drawTalk, optBox};
})();
