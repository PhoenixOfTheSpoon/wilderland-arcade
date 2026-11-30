// Wilderland Arcade · Snow Kingdom · HOW TO GET STRONGER (snow-guide.js)
// Press Y: a full, plain-words guide to progressing. The top row always says what to do NEXT; under it a checklist that ticks
// itself off from your save, then the rules of the game. Read-only (it never changes a save). snow-world calls A.snowGuide(C) → {open, next, steps}.
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {};
const EARLY = ['fw_wood', 'fw_targets', 'fw_mittens', 'fw_pups', 'fw_cocoa', 'fw_tracks', 'fw_goons', 'fw_ready'];
A.snowGuide = C => { const {W, PERM} = C, sqd = id => !!(W.sqD && W.sqD[id]), early = () => EARLY.filter(sqd).length, eq = () => Object.keys(PERM.eq || {}).filter(k => (PERM.gear || []).some(x => x.id == PERM.eq[k])).length;
  const fl = () => (W.saga && W.saga.flags) || {};
  // every step: [title, how, done?]
  const steps = () => [
    ['Learn the basics', 'Old Pip’s First Steps. Replay: How to play in the menu', !!(W.tut && W.tut.done)],
    ['Talk to Old Pip at Camp Cocoa', 'The penguin by the campfire starts the main quest', !!W.met],
    ['Do the camp side quests (' + early() + ' / 8)', 'Look for ! marks in camp. They pay your first gear. J = journal', early() >= 8],
    ['Wear gear in all 5 slots (' + eq() + ' / 5)', 'U = Loadout. Forge with 🔷, fuse 3 alike into a better one', eq() >= 5],
    ['Spend your skill points', 'Press K. Every class level gives points', !C.kPts()],
    ['Free Royal Guard Mau Mau', 'Caged at Howling Pass, guarded by Hex Guard Maverick', !!W.mau],
    ['Win the 3 Moon Runes (' + C.runes() + ' / 3)', 'Forest, lake and caves bosses. Follow the 🎯 goal, top-left', C.runes() >= 3],
    ['Build up Camp Cocoa', 'Press E at a building sign in camp to build rooms', ((W.base && W.base.tier) | 0) >= 1 || Object.keys((W.base && W.base.rooms) || {}).length > 0],
    ['Beat Loki and rescue Lord Emperor Bau Bau', 'Storm the Shadow Castle with the runes and Mau Mau', !!W.bau],
    ['Raise your Threat tier', 'Better gear raises Threat: tougher monsters, more loot', C.thr() >= 2],
    ['The Dumpling Saga', 'After Loki: the lands beyond and a little gecko king', !!fl().godDown],
    ['Raid Season and the Burning Winter', 'War Table in camp = raids. Burning Winter: after the Saga', !!(W.lit && W.lit.end)],
    ['Explore the Frontier', 'Four roads lead out into a world 40 times bigger', !!(W.fr && (W.fr.full || Object.keys(W.fr.part || {}).length))]];
  const RULES = [['♥', 'Hearts', 'Knocked out? You keep everything. Hearts have no cap here'],
    ['⚪', 'Snowballs', 'Click or tap to throw, HOLD for a big one. They refill'],
    ['🤸', 'Rolling', 'Shift or Roll: nothing can hit you mid-roll'],
    ['🎯', 'Auto-target', 'T turns it on. O chooses what it aims at first'],
    ['🔷', 'Frost Crystals', 'Forge gear, build rooms. From bosses, chests and quests'],
    ['❄', 'Snowflakes', 'Gear + levels and rooms. Earned in every Snowball game'],
    ['👑', 'Bosses', 'Read the tip under the boss bar. The arena is sealed'],
    ['🗺', 'Finding your way', 'M = map, gold dot = goal. Roads are faster'],
    ['⌨', 'More keys', 'U loadout · X class · O targets · 6 Arcade · 7 Treasury'],
    ['⌨', 'Keys', 'E use · Q ability · K skills · J journal · Tab more']];
  const next = () => steps().find(s => !s[2]) || null;
  const build = () => { const S = steps(), nx = S.find(s => !s[2]), n = S.filter(s => s[2]).length;
    return {title:'📘 How to get stronger', sub:n + ' of ' + S.length + ' steps done. It ticks itself off as you play. Y closes.',
      rows:[nx ? {e:'➡', n:'NEXT: ' + nx[0], d:nx[1]} : {e:'🏆', n:'Everything on this list is done!', d:'Raids, the Abyss, keeps and the Frontier never run out'},
        ...S.map(s => ({e:s[2] ? '✅' : '⬜', n:s[0], d:s[1]})),
        {e:'📌', n:'After a boss knockout: ' + (W.respAt == 'arena' ? 'get up in the arena' : W.respAt == 'camp' ? 'wake at Camp Cocoa' : 'ask me each time'), d:'Where you get back up after a boss fight', btn:'Change', ok:true, fn:() => { W.respAt = W.respAt == 'arena' ? 'camp' : W.respAt == 'camp' ? null : 'arena'; C.save(); A.sfx && A.sfx('blip'); }}, {e:'📏', n:'THE RULES', d:'The short version of how everything works'}, ...RULES.map(r => ({e:r[0], n:r[1], d:r[2]}))]}; };
  return {open:() => C.openPanel(build), next, steps, key:k => { if ((k == 'y' || k == 'Y') && C.panelIs(build)) { C.closePanel(); return true; } return false; }}; };
})();
