// THE FROSTLIGHT FESTIVAL · challenges part 2 (P3e): the Present Race and the Snowman Contest. Hooks A.snowFestival.EXTRA (rows / things / draw).
// Each run is one try against the clock; best times in W.festBest (present, snowman), small reward once a day each, cloud boards 'festPresents' and 'festSnowman'.
(function () { const A = window.Arcade = window.Arcade || {games:{}}, F = A.snowFestival; if (!F) return; const TAU = Math.PI*2, INK = '#221E1F';
  const V = F.VILLAGE, HOUSES = [[V.x - 300, V.y - 120], [V.x + 300, V.y - 120], [V.x - 250, V.y + 200], [V.x + 250, V.y + 200], [V.x, V.y + 330]];
  const PILES = () => { const c = F.FIRE; return [[c.x - 420, c.y + 260], [c.x + 10, c.y + 360], [c.x + 430, c.y + 250]]; }, STAND = () => { const c = F.FIRE; return {x:c.x + 20, y:c.y + 210}; };
  let R = null;   // the run: {k:'present'|'snowman', t0, W, got:{}, have, step}
  const sec = () => (performance.now() - R.t0)/1000;
  const finish = () => { const W = R.W, k = R.k, s = sec(), api = F.api(); R = null; W.festBest = W.festBest || {}; const pb = !W.festBest[k] || s < W.festBest[k]; if (pb) W.festBest[k] = Math.max(.1, Math.round(s*10)/10);
    const day = new Date().toDateString(), pk = 'paid_' + k, paid = W.festBest[pk] == day; if (!paid) { W.festBest[pk] = day; api.give({flakes:3000, frost:30}); } api.save(); F.postScore(k == 'present' ? 'festPresents' : 'festSnowman', s);
    api.say((k == 'present' ? 'Present Race: ' : 'Snowman Contest: ') + F.fmtS(s) + (pb ? ' (your best!)' : '') + (paid ? '' : ' · 3,000 snowflakes + 30 Frost Crystals (once a day)'), 5); if (A.sfx) A.sfx('win'); };
  const start = (W, k) => { if (R || (F.run && F.run())) return; const api = F.api(); R = {k, t0:performance.now(), W, got:{}, have:k == 'present' ? 0 : -1, step:0, size:[0, 0, 0]}; if (api.closePanel) api.closePanel();
    api.say(k == 'present' ? 'The Present Race: grab the sack by the festival tree, then deliver to 5 houses in Frostpine Village!' : 'The Snowman Contest: roll 3 snowballs at the snow piles (big, middle, small), then stack them on the stand by the fire. Go!', 4); };
  const board = (k, name) => { const T = F.top(k); return T.length ? [{e:'·', n:name + ' · top 10', d:T.slice(0, 10).map((r, i) => (i + 1) + '. ' + String(r.u || 'player').slice(0, 14) + ' ' + F.fmtS((6000 - (r.s | 0))/10)).join('   '), btn:' ', ok:false}] : []; };
  const rows = W => { const b = W.festBest || {}; return [
    {e:'·', n:'The Present Race', d:'Grab the sack by the tree and deliver 5 presents in Frostpine Village.' + (b.present ? ' Your best: ' + F.fmtS(b.present) + '.' : ''), btn:R ? 'Running' : 'Start', ok:!R, fn:() => start(W, 'present')}, ...board('festPresents', 'Present Race'),
    {e:'·', n:'The Snowman Contest', d:'Roll a big, a middle and a small snowball, then stack your snowman by the fire.' + (b.snowman ? ' Your best: ' + F.fmtS(b.snowman) + '.' : ''), btn:R ? 'Running' : 'Start', ok:!R, fn:() => start(W, 'snowman')}, ...board('festSnowman', 'Snowman Contest')]; };
  const things = (L, W) => { if (!R) return; const api = F.api();
    if (R.k == 'present') { const tr = F.tree(); if (!R.have && !R.step) L.push({x:tr.x + 70, y:tr.y + 40, n:'Grab the sack', f:() => { R.have = 5; R.step = 1; api.say('5 presents. Frostpine Village, go!', 2); }});
      if (R.have) HOUSES.forEach(([x, y], i) => { if (!R.got[i]) L.push({x, y, n:'Deliver (' + (5 - R.have) + '/5)', f:() => { R.got[i] = 1; R.have--; if (A.sfx) A.sfx('coin'); if (!R.have) finish(); else api.say((5 - R.have) + ' of 5 · ' + F.fmtS(sec()), 1.2); }}); }); }
    else { const P = PILES(), want = R.step; if (want < 3) { const [x, y] = P[want]; L.push({x, y, n:['Roll the big snowball', 'Roll the middle snowball', 'Roll the small snowball'][want] + ' (' + R.size[want] + '/3)', f:() => { R.size[want]++; if (A.sfx) A.sfx('blip'); if (R.size[want] >= 3) { R.step++; api.say(R.step < 3 ? 'Rolled! Next pile.' : 'All 3 rolled! Stack them on the stand by the fire.', 1.6); } }}); }
      else { const s = STAND(); L.push({x:s.x, y:s.y, n:'Stack the snowman', f:() => { R.step = 4; finish(); }}); } } };
  const ball = (g, x, y, r) => { g.fillStyle = '#f4fbff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
  const draw = (g, t, W, onScreen) => { if (!R) return;
    if (R.k == 'present') { if (R.have) HOUSES.forEach(([x, y], i) => { if (R.got[i] || !onScreen(x, y, 40)) return; const b = 4*Math.sin(t*4 + i); g.fillStyle = '#F9BF01'; g.globalAlpha = .35; g.beginPath(); g.arc(x, y + b, 18, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 30 + b); g.lineTo(x - 7, y - 42 + b); g.lineTo(x + 7, y - 42 + b); g.closePath(); g.fillStyle = '#FF4539'; g.fill(); g.stroke(); }); }
    else { PILES().forEach(([x, y], i) => { if (!onScreen(x, y, 40)) return; g.fillStyle = '#e9f3fb'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 30, 14, 0, 0, TAU); g.fill(); g.stroke(); if (R.size[i]) ball(g, x + 22, y - 6, [10, 8, 6][i] + R.size[i]*[5, 4, 3][i]); });
      const s = STAND(); if (onScreen(s.x, s.y, 40)) { g.fillStyle = '#8D5B1D'; g.strokeStyle = INK; g.lineWidth = 2; g.fillRect(s.x - 26, s.y - 4, 52, 8); g.strokeRect(s.x - 26, s.y - 4, 52, 8); if (R.step >= 3) { g.globalAlpha = .5 + .3*Math.sin(t*5); ball(g, s.x, s.y - 22, 18); g.globalAlpha = 1; } } } };
  F.EXTRA.push({rows, things, draw}); F.games = {run:() => R, HOUSES, PILES, STAND};
})();
