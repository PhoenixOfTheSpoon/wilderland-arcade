// Wilderland Arcade · Snow Kingdom · THE UNMAPPED · post-credits: RESTORE THE WORLD + the rematch (snow-um-restore.js) — A.snowUmRestore
// Load BEFORE snow-um-ending.js. After the ending a notice board stands beside the Keeper's Statue at Camp Cocoa. It lists the jobs that put the
// world back, counted from things the game already tracks (no new currency): Blank patches cleared in different regions (W.um.z), region maps bought,
// old friends visited, the two quiet visits, the plaque, and the REMATCH. Each job pays Frost Crystals once (W.um.fin.rw {id:1}); all of them: the
// title 'World Restorer'. THE REMATCH: 'THE UNDRAWN · LAST DRAFT' (boss um_undrawn3 in snow-um-finale.js: more health, faster, the ground closes
// every 9 s). Best time is kept on this save only (W.um.fin.rm {n, best}); the online leaderboard needs a Firestore rule and is NOT wired up.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
let X = null;   // {U, C, W, S, AF, story}
const zones = () => Object.keys(X.U.z || {}).length, maps = () => X.C.mapsN ? X.C.mapsN() : 0, rm = () => X.S.rm || {n:0, best:0};
const JOBS = [
  ['z3', 'Hold back the Blank in 3 different regions', () => [zones(), 3], 500],
  ['z8', 'Hold back the Blank in 8 different regions', () => [zones(), 8], 1000],
  ['z16', 'Hold back the Blank in 16 different regions', () => [zones(), 16], 2000],
  ['m8', 'Buy the true map of 8 regions (a mapped region is safe for good)', () => [maps(), 8], 800],
  ['m24', 'Buy the true map of 24 regions', () => [maps(), 24], 1600],
  ['m48', 'Buy the true map of all 48 regions', () => [maps(), 48], 4000],
  ['fr', 'Visit your old friends in all 8 realms', () => [8 - (X.AF ? X.AF.left() : 8), 8], 800],
  ['qv', 'Make the two quiet visits (Hall of Paws, Driveway Shrine)', () => [(X.S.mow ? 1 : 0) + (X.S.minc ? 1 : 0), 2], 500],
  ['pl', 'Read the plaque on the Keeper’s Statue', () => [X.S.plq ? 1 : 0, 1], 100],
  ['rm', 'Win the rematch against THE UNDRAWN · LAST DRAFT', () => [Math.min(1, rm().n | 0), 1], 1500]];
const got = id => !!(X.S.rw && X.S.rw[id]), nGot = () => JOBS.filter(j => got(j[0])).length;
const claim = j => { const pr = j[2](); if (got(j[0]) || pr[0] < pr[1]) return false; X.S.rw = X.S.rw || {}; X.S.rw[j[0]] = 1; X.C.give({frost:j[3]}); A.sfx && A.sfx('coin');
  if (nGot() >= JOBS.length) { X.W.titles = X.W.titles || {}; X.W.titles['World Restorer'] = 1; X.C.say('Every job on the board is done. New title: World Restorer. The edges are mapped for good', 6); } else X.C.say('Restore the World: ' + nGot() + ' / ' + JOBS.length + ' · +' + j[3] + ' Frost Crystals', 3); X.C.save(); return true; };
const fmt = s => Math.floor(s/60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const open = () => X.C.openPanel(() => { const R = A.snowUmRestore.rematch, on = R && R.on(), r = rm();
  return {title:'Restore the World', sub:'The notice board by the Keeper’s Statue. ' + nGot() + ' / ' + JOBS.length + ' jobs done. Every job pays once.',
    rows:[...JOBS.map(j => { const pr = j[2](), done = pr[0] >= pr[1], g = got(j[0]); return {e:g ? '■' : done ? '◆' : '□', n:j[1], d:g ? 'Done and paid' : Math.min(pr[0], pr[1]) + ' / ' + pr[1] + ' · pays ' + j[3] + ' Frost Crystals', btn:g ? '' : 'Claim', ok:done && !g, fn:() => { claim(j); }}; }),
      {e:'◇', n:'THE REMATCH · THE UNDRAWN · LAST DRAFT', d:(r.n ? 'Won ' + r.n + ' time' + (r.n == 1 ? '' : 's') + ' · best ' + fmt(r.best) : 'Not won yet') + ' · harder: more health, faster, the ground closes every 9 s. Your knockout rule is the same as always', btn:on ? 'Call it off' : 'Wake it', ok:!!R, fn:() => { if (!R) return; if (on) R.stop(); else R.start(); X.C.closePanel(); }}]}; });
const at = () => { const a = X.AF && X.AF.at(); return a ? {x:a.x - 78, y:a.y + 10} : null; };
const board = g => { g.fillStyle = 'rgba(20,16,12,.16)'; g.beginPath(); g.ellipse(0, 10, 24, 6, 0, 0, Math.PI*2); g.fill(); g.fillStyle = '#6b4a2a'; g.fillRect(-18, -8, 4, 18); g.fillRect(14, -8, 4, 18); g.fillStyle = '#c9a36a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.rect(-24, -36, 48, 30); g.fill(); g.stroke();
  g.fillStyle = '#fbf7ec'; g.fillRect(-19, -32, 16, 20); g.fillRect(1, -31, 17, 12); g.fillStyle = '#3a2a1a'; for (let i = 0; i < 4; i++) g.fillRect(-17, -29 + i*4, 12, 1.2); g.fillRect(3, -28, 13, 1.2); g.fillRect(3, -24, 9, 1.2); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(-11, -33, 2, 0, Math.PI*2); g.arc(9, -32, 2, 0, Math.PI*2); g.fill(); };
A.snowUmRestore = {rematch:null, bind:ctx => { X = ctx; },
  on:() => !!(X && X.AF && X.AF.kind()),
  things:L => { if (!A.snowUmRestore.on()) return; const a = at(); L.push({x:a.x, y:a.y + 26, n:'Restore the World', f:open}); },
  drawWorld:g => { if (!A.snowUmRestore.on()) return; const a = at(); if (!X.C.onScreen(a.x, a.y, 80)) return; g.save(); g.translate(a.x, a.y); board(g); g.restore(); },
  adm:{state:() => X ? {zones:zones(), maps:maps(), got:{...(X.S.rw || {})}, n:nGot(), of:JOBS.length, rm:{...rm()}, at:at(), title:!!(X.W.titles || {})['World Restorer']} : null, jobs:() => JOBS.map(j => [j[0], ...j[2](), got(j[0])]), claim:id => { const j = JOBS.find(q => q[0] == id); return j ? claim(j) : null; }, open:() => { open(); return true; }}};
})();
