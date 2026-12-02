// THE DEALER: STORY CONTRACTS (secret update; never named in What's New). A contract on a story boss you have already beaten:
// the boss comes back at its old lair with more health, and winning pays Shady Chips. Nothing in the story is replayed or paid twice.
// Only the four first-story lair bosses (the three rune keepers and Hex Guard Maverick). Loki keeps his own rematch and is not offered here.
// snow-world.js asks three things: want(k) (wake this beaten boss?), hpX(k) (health multiplier), down(B) (was this a contract boss? then I pay and the story code is skipped).
// Save (inside W.ug): sb = the open story contract {k, lv, pay}, sbs = story contracts won. In-game currency only. No gear, no tickets.
(() => {
  const A = window.Arcade = window.Arcade || {};
  const C = () => A.snowDealer && A.snowDealer.api();
  const NAME = 'The Shady Dealer';
  const WHO = {grumble:['Grumblebark the Frost Ent', 'the forest'], icefang:['Captain Icefang', 'the frozen lake'], crystal:['the Crystal Golem', 'the caves'], rufus:['Hex Guard Maverick', 'the mountain pass']};
  const KEYS = Object.keys(WHO);
  // [label, health multiplier, Shady Chips]. Proposed numbers (MORNING-REPORT question 82): Jonah can change them here.
  const LV = [['Heavy', 1.5, 8], ['Heavier', 2, 14], ['Heaviest', 3, 24]];
  let liveK = null, sel = {b:0, lv:0};
  const U = () => { const c = C(), W = c.W; W.ug = W.ug || {}; return W.ug; };
  const beaten = k => { const c = C(); return !!(c && c.W.down && c.W.down[k]); };
  const open = () => KEYS.filter(beaten);
  const cur = () => { const c = C(); if (!c) return null; const s = U().sb; return s && WHO[s.k] && LV[s.lv] && beaten(s.k) ? s : null; };
  const want = k => { const s = cur(); return !!(s && s.k == k); };
  const hpX = k => { const s = cur(); if (!s || s.k != k) return 1; liveK = k; C().say('The Dealer’s paper: ' + WHO[k][0] + ' is back · health ×' + LV[s.lv][1] + ' · ' + s.pay + ' Shady Chips if you win', 4.5); return LV[s.lv][1]; };
  const down = B => { if (!B || !WHO[B.k]) return false; const s = cur(), mine = liveK == B.k || (s && s.k == B.k); if (!mine) return false; liveK = null; const c = C(), u = U();
    if (s && s.k == B.k) { u.chips = (u.chips | 0) + (s.pay | 0); u.sbs = (u.sbs | 0) + 1; u.sb = null; c.say('Story contract won: +' + s.pay + ' Shady Chips. ' + WHO[B.k][0] + ' goes back to resting.', 4.5); }
    else c.say('The contract was torn up, so nothing is paid.', 3.5);
    c.save(); return true; };
  const panel = () => { const c = C(); if (!c) return; c.openPanel(() => { const u = U(), s = cur(), L = open();
    if (s) return {title:'Your story contract', sub:'Go to the old lair. It stays open until you win it or tear it up. Losing costs nothing.', rows:[
      {e:'·', n:WHO[s.k][0] + ' · ' + LV[s.lv][0], d:'Waiting at the old lair in ' + WHO[s.k][1] + ' · health ×' + LV[s.lv][1] + ' · pays ' + s.pay + ' Shady Chips', btn:' ', ok:false},
      {e:'·', n:'Tear it up', d:'No cost. He laughs anyway.', btn:'Nope', ok:true, fn:() => { u.sb = null; c.save(); }}]};
    if (!L.length) return {title:'Story contracts', sub:'“Paper on somebody you have not even beaten yet? No, no, no. Beat one first!”', rows:[{e:'·', n:'Nope', d:'Walk away. Always allowed.', btn:'Nope', ok:true, fn:() => c.closePanel()}]};
    const k = L[sel.b % L.length], lv = LV[sel.lv % LV.length];
    return {title:'Story contracts', sub:'Terms, up front: somebody you already beat comes back at the old lair with more health. Win and the chips are yours. No story reward is paid twice. Losing costs nothing. ' + (u.sbs | 0) + ' won so far.', rows:[
      {e:'·', n:'Who: ' + WHO[k][0], d:'Old lair: ' + WHO[k][1] + '. Tap to pick another.', btn:'Next', ok:L.length > 1, fn:() => { sel.b = (sel.b + 1) % L.length; }},
      {e:'·', n:'Weight: ' + lv[0], d:'Health ×' + lv[1] + ' · pays ' + lv[2] + ' Shady Chips. Tap to change.', btn:'Next', ok:true, fn:() => { sel.lv = (sel.lv + 1) % LV.length; }},
      {e:'·', n:'Sign: ' + lv[2] + ' Shady Chips if you win', d:WHO[k][0] + ', ' + lv[0].toLowerCase() + '.', btn:'Sign', ok:true, fn:() => { u.sb = {k, lv:sel.lv % LV.length, pay:lv[2]}; c.save(); c.closePanel(); c.talk([[NAME, 'dealer', 'SIGNED! Ha! ' + WHO[k][0] + ', back at the old lair in ' + WHO[k][1] + '. Do not tell them I sent you. Tell them I sent you!']]); }},
      {e:'·', n:'Nope', d:'Walk away. Always allowed.', btn:'Nope', ok:true, fn:() => c.closePanel()}]}; }); };
  const row = () => { const s = cur(), n = C() ? open().length : 0; return {e:s ? '◉' : '·', n:'Story contracts', d:s ? 'One is open: ' + WHO[s.k][0] + ' (' + LV[s.lv][0] + ').' : n ? 'Somebody you already beat, back at the old lair with more health.' : 'Nothing yet. Beat somebody first.', btn:'Open', ok:true, fn:panel}; };
  A.snowDealerStory = {want, hpX, down, row, panel, LV, WHO, adm:{state:() => { const u = U(); return {sb:u.sb ? {...u.sb} : null, sbs:u.sbs | 0, chips:u.chips | 0, live:liveK, open:open()}; }, sign:(k, lv) => { if (!WHO[k] || !beaten(k)) return false; const l = LV[lv | 0] || LV[0]; U().sb = {k, lv:LV.indexOf(l), pay:l[2]}; C().save(); return true; }, tear:() => { U().sb = null; C().save(); return true; }}};
})();
