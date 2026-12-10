// Wilderland Arcade · SUGAR SIEGE's own pop tune (sugar-pop.js, 29x). Jonah, Dec 9 (kids' suggestions, approved): "an original pop tune" (no Taylor Swift, no real songs).
// "Sprinkle Pop": melody and chords written note by note for Sugar Siege, in the same format as music-areas.js (one token per eighth note,
// "." holds the last note, "-" is a rest, "|" is a bar line; ch = one chord per bar). Intro, verse (A), chorus (B), bridge (C), looping.
// It plays on the Sugar Map, the title and the win screen (sugar-siege.js mood()); building and battle keep their own tunes.
// It plays through WLMusic like every other tune, so the arcade's music setting turns it off; the pause panel has a Music on/off row too.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {};
const SONG = {n:'Sprinkle Pop', bpm:120, lead:'square', arpW:'triangle', bassW:'triangle', arp:'stab', bass:'root8', drums:'k.hsk.hs', echo:.12, form:['I','A','A','B','A','B','C','B'],
  I:{ch:'C G Am F', mel:'C5 . E5 G5 C6 . G5 E5 | D5 . G5 B5 D6 . B5 G5 | C5 . E5 A5 C6 . A5 E5 | F5 . A5 C6 . - G5 .'},
  A:{ch:'C Am F G C Am F G', mel:'E5 E5 G5 . E5 D5 C5 . | A4 . C5 . E5 . D5 . | F5 F5 A5 . G5 F5 E5 . | D5 . . . G4 . B4 D5 | E5 E5 G5 . A5 G5 E5 . | C6 . A5 . E5 . C5 . | D5 . F5 . A5 . C6 . | B5 . . . - - G5 .'},
  B:{ch:'F G Em Am F G C C', mel:'A5 . C6 . C6 . A5 C6 | D6 . B5 . G5 . B5 D6 | E6 . . D6 B5 . G5 . | C6 . . . A5 . . . | A5 C6 F6 . E6 . C6 . | D6 . B5 . G5 . D6 . | E6 . . . C6 . G5 . | C6 . . . - - G5 .'},
  C:{ch:'Am Em F C Dm Am G G', mel:'C6 . B5 A5 . . E5 . | G5 . . B5 . . E5 . | A5 . G5 F5 . . C5 . | E5 . G5 . C6 . . . | F5 . A5 . D6 . F6 . | E6 . C6 . A5 . . . | B5 . D6 . G6 . F6 . | D6 . . . B5 . G5 .'}};
const P = SS.pop = {SONG, ok:false};
const add = () => { const M = window.WLMusic; if (!M || !M.addArea) return false; P.ok = M.addArea('ss_pop', SONG, []); return P.ok; };
if (!add()) { let n = 0; const tm = setInterval(() => { if (add() || ++n > 40) clearInterval(tm); }, 250); }
// the mood name sugar-siege.js asks for off the battlefield
P.mood = () => P.ok ? 'ss_pop' : 'ss_build';
// pause panel row: music on / off (the arcade's own music setting)
P.row = (c, ui) => { const M = window.WLMusic; if (!M || !M.setOn || !M.on) return; const on = !!M.on();
  c.append(ui.row('Music', on ? 'On: "Sprinkle Pop" on the Sugar Map, its own tunes in battle' : 'Off', [ui.B(on ? 'Turn off' : 'Turn on', () => { try { M.setOn(!on); } catch (e) {} ui.renderUI(); }, {background:'#8a4be0'})])); };
})();
