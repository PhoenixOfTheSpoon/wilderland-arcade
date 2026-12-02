// THE TOTALLY NORMAL GUY (specs/underground.md, part 1). A man in a hood, sunglasses and a crooked fake moustache who hides in a different castle room
// for each castle level 1-12. Talk to him: one deadpan line, "Find me again.", and he is gone. He turns up in the next room once the castle has that level;
// a castle that is already level 12 gets all 12 rooms one after another. Save: W.ug.guy = finds 0-12 (only ever goes up). Nothing here gives currency or power.
// The last thing he says is kept encoded (K) and is only decoded on screen from the 12th find on; do not write it out anywhere in this repo.
(() => { const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F', K = 'SGF2ZSB5b3UgZXZlciBjaGVja2VkIGJlaGluZCB0aGUgdGhyb25lPw==', NAME = 'Totally Normal Guy';
  // [room, x, y, how he is hiding]: room n must exist at castle level n + 1
  const HIDE = [['ent', 130, 250, 'in the corner'], ['cloak', 192, 56, 'between the coats'], ['banquet', 384, 130, 'between the tables'], ['cistern', 90, 200, 'by the water'], ['library', 240, 230, 'behind a book held upside down'], ['war', 180, 240, 'next to the map'], ['ballroom', 150, 240, 'against the wall'], ['solar', 100, 100, 'in the sun'], ['snack', 330, 150, 'near the snacks'], ['attic', 450, 120, 'among the boxes'], ['htower', 80, 110, 'on the stairs'], ['observatory', 160, 210, 'under the telescope']];
  const LINES = [['Hello. I am a normal guy. I am standing here normally.', 'Nice castle. Solid floor. Very… solid. Find me again.'],
    ['Me? I am a coat. No. I am a guy who likes coats. Normally.', 'Floors are interesting. Most people never ask what is under one. Find me again.'],
    ['I am here for the banquet. I have never eaten. I mean: I love eating.', 'Big castle. A lot of it goes up. Funny how nobody asks if it goes down. Find me again.'],
    ['Just looking at the water. As normal guys do.', 'Cellars are not the bottom. Cellars are what you build so people stop digging. Find me again.'],
    ['I am reading. This is how books are held.', 'There is no book in here about the people who built this place. I checked. Somebody else checked first. Find me again.'],
    ['I am not looking at the map. The map is looking at me.', 'Every room in the castle is on that table. Count them. Then ask why the stairs keep going in your dreams. Find me again.'],
    ['I was dancing. Alone. Normally.', 'The throne. Have you ever tried to lift it? Do not. It is heavy for a reason. Find me again.'],
    ['Sunlight. Wonderful. I can see in it. With my eyes. Which are normal.', 'The Emperor is a fine cat. A fine cat never looks behind things. Find me again.'],
    ['I am not hiding from the orange one. He simply has not seen me. For nine days.', 'Whoever put the throne where it is did not want it moved. That is all I am saying. I am saying a lot. Find me again.'],
    ['Old boxes. Old drawings. That one shows more towers than the castle has. Wrong way up, that drawing.', 'Turn it over and they are not towers. Find me again.'],
    ['Nearly at the top. You climb well. You would also go down well.', 'Sometimes at night you can hear cards being shuffled. From below the floor. Do not tell the cats. Find me again.'],
    ['You found me twelve times. Nobody does that. Nobody normal.', 'Pst… check behind Bau Bau’s throne.']];
  const said = () => { try { return atob(K); } catch (e) { return ''; } };
  const finds = W => Math.max(0, Math.min(12, (W.ug && W.ug.guy) | 0)), FONT = () => A.font || 'sans-serif';
  const art = (g, x, y, t, tag) => { const lean = Math.sin(t*1.3)*1.2; g.save(); g.translate(x, y); g.scale(1.4, 1.4); g.lineJoin = 'round';
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 12, 13, 4, 0, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2;
    g.fillStyle = '#4a4458'; g.beginPath(); g.moveTo(-11, 12); g.lineTo(-9, -6); g.quadraticCurveTo(0, -12, 9, -6); g.lineTo(11, 12); g.closePath(); g.fill(); g.stroke();   /* long coat */
    g.fillStyle = '#5a5468'; g.beginPath(); g.arc(lean, -15, 12, 0, TAU); g.fill(); g.stroke();   /* hood */
    g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(lean, -14, 8.5, 0, TAU); g.fill(); g.stroke();   /* face */
    g.fillStyle = INK; g.beginPath(); g.roundRect ? g.roundRect(lean - 8, -18, 7, 5, 2) : g.rect(lean - 8, -18, 7, 5); g.roundRect ? g.roundRect(lean + 1, -18, 7, 5, 2) : g.rect(lean + 1, -18, 7, 5); g.fill(); g.fillRect(lean - 1.5, -17, 3, 1.6);   /* sunglasses, indoors */
    g.save(); g.translate(lean + .5, -9.5); g.rotate(.22); g.fillStyle = '#3a2a1a'; g.beginPath(); g.ellipse(-3, 0, 3.6, 1.8, 0, 0, TAU); g.ellipse(3, 0, 3.6, 1.8, 0, 0, TAU); g.fill(); g.restore();   /* the moustache: slightly crooked */
    const n = (t*.9) % 1; g.globalAlpha = 1 - n; g.fillStyle = INK; g.font = '800 9px ' + FONT(); g.textAlign = 'center'; g.fillText('♪', 13 + n*5, -20 - n*12); g.globalAlpha = 1;   /* whistling */
    if (tag) { g.font = '800 8px ' + FONT(); const w = g.measureText(NAME).width + 10; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect ? g.roundRect(-w/2, -41, w, 12, 4) : g.rect(-w/2, -41, w, 12); g.fill(); g.lineWidth = 1.2; g.stroke(); g.fillStyle = INK; g.fillText(NAME, 0, -32); }
    g.restore(); };
  const poof = (g, x, y, u) => { g.save(); g.globalAlpha = 1 - u; g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = i*TAU/7; g.beginPath(); g.arc(x + Math.cos(a)*u*26, y - 8 + Math.sin(a)*u*20, 6*(1 - u*.5), 0, TAU); g.fill(); } g.restore(); };
  // called once by the castle each time its rooms are built
  const place = o => { const {W, lv, FL, idx, api} = o, U = W.ug = W.ug || {}; U.guy = finds(W); let gone = null;
    const cur = () => { const n = finds(W); return n < 12 && lv >= n + 1 && idx[HIDE[n][0]] != null ? n : -1; };
    const sts = HIDE.map(([k, x, y], i) => ({x, y, n:NAME, fn:() => { if (cur() != i) return; U.guy = i + 1; gone = {i, t:Date.now()}; A.sfx && A.sfx('coin'); const L = LINES[i].slice(); if (i == 11) L.push('Ask him, slowly and exactly: “' + said() + '”'); api.talk([[NAME, 'guy', L]]); sync(); }}));
    const sync = () => { const c = cur(); HIDE.forEach(([k], i) => { if (idx[k] == null) return; const S = FL[idx[k]].stations, at = S.indexOf(sts[i]); if (i == c && at < 0) S.push(sts[i]); else if (i != c && at >= 0) S.splice(at, 1); }); };
    HIDE.forEach(([k, x, y], i) => { if (idx[k] == null) return; const f = FL[idx[k]], pp = f.paint; f.paint = g => { if (pp) pp(g); if (cur() == i) art(g, x, y - 16, Date.now()/1000, true); else if (gone && gone.i == i) { const u = (Date.now() - gone.t)/700; if (u < 1) poof(g, x, y - 16, u); } }; });
    sync(); last = {W, lv, cur, sts}; };
  let last = null;
  // the journal (J, side quests tab): everything he has said so far
  const journal = W => { const n = finds(W); if (!n) return []; const rows = [{e:'▤', n:'Things the Totally Normal Guy said', d:n + ' of 12 times found' + (n < 12 ? '. He is somewhere in the castle' + (last && last.cur() < 0 ? ', once the castle is level ' + (n + 1) : '') + '.' : '.'), btn:' ', ok:false}];
    for (let i = 0; i < n; i++) rows.push({e:'·', n:'Find ' + (i + 1), d:'“' + LINES[i][1].replace(' Find me again.', '') + '”' + (i == 11 ? ' “Ask him, slowly and exactly: ' + said() + '”' : ''), btn:' ', ok:false}); return rows; };
  A.snowNormalGuy = {place, journal, finds, adm:{state:() => last ? {finds:finds(last.W), room:last.cur() < 0 ? null : HIDE[last.cur()][0], lv:last.lv} : null, rooms:() => HIDE.map(q => q[0]), set:n => { if (last) { last.W.ug.guy = Math.max(0, Math.min(12, n | 0)); } return true; }, talk:() => { if (!last || last.cur() < 0) return false; last.sts[last.cur()].fn(); return true; }}};
})();
