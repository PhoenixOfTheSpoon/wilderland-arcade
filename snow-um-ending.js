// Wilderland Arcade · Snow Kingdom · THE UNMAPPED · FINALE part 2b: THE ENDINGS (snow-um-ending.js) — A.snowUmEnding(ctx)
// Load BEFORE snow-um-finale.js: the finale act hands over to this module from W.um.fin.s == 6 (both pages of the Undrawn folded).
// s6: step to the edge of the pencilled circle → one of THREE ENDINGS, decided by the pages the eight stones gave you (your eight choices):
//     6+ Ink → 'ink' THE FINISHED MAP · 6+ Warmth → 'warm' THE OPEN MAP · anything between → 'both' THE SHARED PEN.   Saved as W.um.fin.end.
// s7: go home to Old Pip's fire → the EPILOGUE: one line for each of the eight realms (it depends on the choice you made there), Bau Bau, Mau Mau, Pip
//     → rewards: title 'Keeper of the Map', W.um.skin 'keeper_<ending>' (Quill skin flag: no art yet), W.um.statue '<ending>' (Camp Cocoa statue flag: no art yet).
// s8: the Finale is DONE. Two quiet visits stay open, both optional (only when the Snow Kingdom story is finished, W.sp >= 6):
//     Little Mow at the Hall of Paws (S.mow) and Minccino at the Driveway Shrine (S.minc). Minccino never says how he died. Little Mow says "Mow."
// Lore: the sleeper who drew the world is never named or shown. The small careful hand is never named or shown, in any ending.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
const END = {
  ink:['THE FINISHED MAP', [
    'You carry more ink than anything else, so you do what a mapmaker does. You draw. Coast, ridge, river, road: every line the Blank took, you put back, and you press hard.',
    'When you lift the Quill the world is finished to its very edge, and the edge is inked so black that nothing will ever rub it out again. The shaking line stops. It does not have to hold anything up any more.',
    'Nobody will ever get lost here again. Some people will miss getting lost.']],
  warm:['THE OPEN MAP', [
    'You carry more warmth than anything else, so you do not finish it. You draw the paths home, the fires and the doors, and you leave the rest in pencil.',
    'The edge of the world stays soft. Anybody who walks out to it can add a little: a hill, a well, a name. The shaking line slows down. It is not alone at the page any more. It has a whole kingdom of bad drawers helping.',
    'The maps will never agree with each other again. The Guild will be furious. Old Pip will be delighted.']],
  both:['THE SHARED PEN', [
    'You carry ink and warmth about evenly, and you cannot make one answer out of them. So you do the only thing left. You hold the Quill out over the edge, the other way round.',
    'Something takes the other end. You do not see what. You only feel the weight of it. It is very light, and it has stopped shaking.',
    'You draw the next ring together: one bold line, one careful one. Then the Quill is back in your hand, and it is a little warmer than it was.']]};
// one epilogue line per realm: [act, first choice key, line for the first choice, line for the other]
const EPI = [
  ['a1', 'pip', 'Old Pip keeps the expedition log under his stool. He reads one page a night, and no more, to make it last.', 'In the Guild hall, Quilla’s copy of the expedition log has a shelf of its own, and a queue.'],
  ['a2', 'people', 'In the Aurora Highlands the sky bridges are crowded with people drawing new maps from memory. Most are wrong. All of them are loved.', 'In the Aurora Highlands the great library is open again, and the people who lost their homes are living in it, between the shelves.'],
  ['a3', 'homes', 'At Cinderhold the homes are standing. Children are told the story of the Emberglass, because nobody can go and look at it now.', 'At Cinderhold the Emberglass still remembers everything, and new homes are going up around it.'],
  ['a4', 'quiet', 'On Hollow Isle they are at peace. There is one bell rope nobody pulls, and nobody asks why.', 'On Hollow Isle they ring a bell every evening for someone they cannot quite remember. It is the loudest bell in the fjords.'],
  ['a5', 'boughs', 'The villages still hang from the boughs of the Eldertree. It will not seed again, so they have decided to be very careful with it.', 'The last seed of the Eldertree is in the ground. It has two leaves. Root-Warden Bryn Alder has not slept since.'],
  ['a6', 'camp', 'In the Long Quiet the winter camp is warm, and the herds are finding their own way round, slowly.', 'In the Long Quiet the herd road runs clear from stone to stone, and Sunniva Orr has built a new camp beside it.'],
  ['a7', 'rest', 'The Throneless City is quiet. Grass is coming up between the tiles, and Archivist Ilse Corvane has stopped arguing with it.', 'The copied page of the old empire hangs in the Guild hall with a card beside it: DRAWN TWICE. HANDLE GENTLY.'],
  ['a8', 'open', 'In the Starfall Wastes the hour moves on like any other, and Odile Marrow has finally seen what comes after the afternoon.', 'In the Starfall Wastes one hour sits inked shut in a crystal on Odile Marrow’s desk. She winds a clock beside it, so it has company.']];
const PIPEND = {ink:'Every line where it should be. I shall never have an excuse to get lost again. ...I suppose I can bear it.', warm:'Soft at the edges, is it? Good. An expedition needs somewhere to go.', both:'You handed it the pen. And it handed the pen back. ...I should have liked to see that. No. I am glad nobody did.'};
A.snowUmEnding = ctx => { const {api, S, lair, pages, set} = ctx, {U, C, W, scene, NAR, PIP, BAU} = api, MAU = ['Royal Guard Mau Mau', 'mau'], MOW = ['Little Mow', 'mowG'], MINC = ['Minccino', 'mincG'];
  if (A.snowUmAfter) A.snowUmAfter.bind({U, C, W, TS:api.TS, S, scene, NAR});
  const AF = A.snowUmAfter || null, RS = A.snowUmRestore || null, AX = A.snowActX || null;
  if (AX) AX.bind({U, C, W, TS:api.TS, p:api.p, scene, NAR, QUILLA:api.QUILLA, fin:S});
  const AY = A.snowActXFull || null; if (AY) AY.bind({U, C, W, TS:api.TS, p:api.p, scene, NAR, BAU, QUILLA:api.QUILLA, fin:S});
  const which = () => { const i = pages('I'), w = pages('W'); return i >= 6 ? 'ink' : w >= 6 ? 'warm' : 'both'; };
  const story = () => (C.sp ? C.sp() : 0) >= 6, hall = () => C.hallAt && C.hallAt(), shrine = () => C.shrineAt && C.shrineAt();
  const edge = () => { const k = which(), e = END[k];
    scene([[...NAR, 'At the edge of the circle the small, careful line is still arriving, a little at a time. It shakes. It has been holding this page up by itself for a very long time.', ''],
      [...NAR, 'You are holding the only other pen there is.', ''], ...e[1].map(x => [...NAR, x, '']),
      [...NAR, 'Behind you the eight stones are only stones again. The way home is drawn. (Ending: ' + e[0] + ')', '']], () => { S.end = k; A.sfx && A.sfx('win'); set(7); }, lair()); };
  const home = () => { const k = S.end || which();
    scene([[...PIP, 'Sit. You look like someone who has been further than there is. Tell me nothing yet. Listen first: the kingdom has been sending word all evening.', ''],
      ...EPI.map(m => [...NAR, (U.ch[m[0]] || m[1]) == m[1] ? m[2] : m[3], '']),
      [...BAU, 'I have ruled this kingdom as far as the edge of its maps. Tonight the edge moved. Well done, Keeper of the Map.', ''],
      [...MAU, 'I guarded the supper the whole time you were away, Keeper. Nothing got past me. Some of it got into me.', ''],
      [...PIP, PIPEND[k], ''],
      [...NAR, 'THE UNMAPPED is finished. You are the Keeper of the Map: a new title, a mark on your Quill, and a place set aside at Camp Cocoa for a statue.', '']],
      () => { C.give({frost:3000, xp:3000}); W.titles = W.titles || {}; W.titles['Keeper of the Map'] = 1; U.skin = 'keeper_' + k; U.statue = k; U.relics = U.relics || {}; U.relics.fin = 1; C.quill().addInk(999); C.stat('snowUnmapped', 12, 'max'); S.end = k; S.s = 8; api.save(); A.sfx && A.sfx('win'); C.say('THE UNMAPPED: finished. Ending: ' + END[k][0], 6); }, C.pipAt()); };
  const mow = () => scene([
    [...NAR, 'At the Hall of Paws the middle candle is burning low. A very small ghost is sitting under his own name, looking down at the tag on his collar, as if he is checking that it is still there.', ''],
    [...NAR, 'Nobody knew him while he was alive. The Blank takes what nobody remembers first. He must have known that all along, better than anyone.', ''],
    [...MOW, 'Mow.', 'sad'],
    [...NAR, 'You show him the map. You find the Hall of Paws on it, and under it, in the smallest letters the Quill can make, you write LITTLE MOW. The letters stay.', ''],
    [...MOW, '...Mow.', 'peaceful'],
    [...NAR, 'It is the only thing he ever says. Tonight it sounds like thank you.', '']], () => { S.mow = 1; api.save(); }, hall());
  const minc = () => scene([
    [...NAR, 'The lanterns of the Driveway Shrine are lit. Minccino is where he always is.', ''],
    [...MINC, 'You went past the edge. I could tell. For a while the lanterns had nothing to shine on.', 'peaceful'],
    [...MINC, 'People ask me what it is like, being remembered. It is like this. A small light, and somebody who comes back to it.', 'peaceful'],
    [...MINC, 'I think the world is the same. It is not held up by whoever drew it. It is held up by whoever keeps coming back.', 'peaceful'],
    [...MINC, 'Now go and eat. My little brother will have saved you a plate. A small one. He will have eaten the big one.', 'peaceful']], () => { S.minc = 1; api.save(); }, shrine());
  const goal = () => S.s >= 8 && AX && AX.live() ? AX.goal() : S.s >= 8 && AY && AY.live() ? AY.goal() : S.s == 6 ? 'Both pages are folded. Step to the edge of the pencilled circle' : S.s == 7 ? 'The way home is drawn. Old Pip’s fire is waiting' : (story() && (!S.mow || !S.minc)) ? 'The Unmapped is finished. Two quiet visits are left if you want them: ' + [!S.mow && 'the Hall of Paws', !S.minc && 'the Driveway Shrine'].filter(Boolean).join(' and ') : (AF && AF.left() > 0) ? 'The Unmapped is finished. Old friends in ' + AF.left() + ' realm' + (AF.left() == 1 ? '' : 's') + ' would like to see the Keeper' : 'The Unmapped is finished. The map is yours to keep, Keeper';
  const hud = () => S.s == 6 ? 'The edge of the circle' : S.s == 7 ? 'Go home to Old Pip' : '';
  const things = L => { if (S.s == 6) { const a = lair(); L.push({x:a.x, y:a.y, n:'❕ The edge of the circle', f:edge}); }
    if (S.s >= 8 && AF) AF.things(L); if (S.s >= 8 && RS) RS.things(L); if (S.s >= 8 && AX) AX.things(L); if (S.s >= 8 && AY) AY.things(L);
    if (S.s >= 8 && story()) { const h = hall(), m = shrine(); if (h && !S.mow) L.push({x:h.x, y:h.y + 40, n:'❕ Little Mow', f:mow}); if (m && !S.minc) L.push({x:m.x, y:m.y, n:'❕ Minccino', f:minc}); } };
  const target = () => { const T = a => ({x:a.x, y:a.y, n:'📜'}); if (S.s == 6) return T(lair()); if (S.s == 7) return T(C.pipAt()); if (S.s >= 8 && AX && AX.live()) return AX.target(); if (S.s >= 8 && AY && AY.live()) return AY.target(); if (S.s >= 8 && story()) { const h = hall(), m = shrine(); if (h && !S.mow) return T(h); if (m && !S.minc) return T(m); } return S.s >= 8 && AF ? AF.target() : null; };
  if (RS) RS.bind({U, C, W, S, AF, story});
  return {drawWorld:(g, t) => { if (S.s >= 8 && AF) AF.drawWorld(g, t); if (S.s >= 8 && RS) RS.drawWorld(g, t); if (S.s >= 8 && AX) AX.drawWorld(g, t); if (S.s >= 8 && AY) AY.drawWorld(g, t); }, tick:dt => { if (AX) AX.tick(dt); if (AY) AY.tick(dt, !!(C.busyUI && C.busyUI())); }, erased:(x, y) => !!(AX && AX.erased(x, y)) || !!(AY && AY.erased && AY.erased(x, y)), rows:() => [AX && AX.row(), AY && AY.row()].filter(Boolean), mood:() => (S.s >= 8 && AY && AY.mood ? AY.mood() : null), goal, hud, things, target, pip:() => { if (S.s == 7) { home(); return true; } return false; }, wantsPip:() => S.s == 7, done:() => S.s >= 8,
    progress:() => S.s >= 8 ? 'Done · ending: ' + END[S.end || which()][0] : S.s == 7 ? 'The ending is chosen · go home to Old Pip' : 'Both pages folded (saved) · step to the edge of the circle',
    recap:() => S.s >= 7 ? 'FINALE: you walked out on eight stones, folded the Undrawn twice, and at the edge of the circle the map became ' + END[S.end || which()][0] + '.' + (S.s >= 8 ? ' You are the Keeper of the Map.' : '') : '',
    adm:{actx2:(k, a) => { if (!AY) return null; const q = String(k).split(':'); if (q[0] == 'ex') return AY.adm.ex(q[1], q.length > 2 ? +q[2] : undefined); if (q[0] == 'ch2' || q[0] == 'ch3' || q[0] == 'ch4' || q[0] == 'ch5' || q[0] == 'ch6' || q[0] == 'ch7' || q[0] == 'ch8') return AY.adm[q[0]](q[1], ...q.slice(2).map(Number)); return AY.adm[q[0]](...(q.length > 1 ? q.slice(1).map(Number) : [a])); },   /* 'ch2:time:50' */ actx:(k, a) => { if (!AX) return null; const q = String(k).split(':'); return AX.adm[q[0]](...(q.length > 1 ? q.slice(1).map(Number) : [a])); }   /* 'time:40', 'erased:12:-3' */, restore:(k, a) => { if (!RS) return null; const q = String(k).split(':'); return RS.adm[q[0]](q.length > 1 ? q[1] : a); }, after:(k, a) => { if (!AF) return null; const q = String(k).split(':'); return AF.adm[q[0]](q.length > 1 ? q[1] : a); },   /* 'set:ink' */ which, state:() => ({end:S.end, mow:S.mow, minc:S.minc, story:story(), skin:U.skin, statue:U.statue}), names:() => Object.keys(END).map(k => END[k][0])}}; };
})();
