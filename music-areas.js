// COMPOSED AREA MUSIC, batch 1 (music overhaul part 2). Original tunes written note by note for Wilderland Arcade, in the same format as the playlist songs in music.js.
// One token per eighth note: a note name, "." holds the last note, "-" is a rest, "|" is a bar line. ch = one chord per bar. beats:6 = a waltz bar.
// Each track: a 4-bar intro, then A A B A C A (52 bars), looping without a gap. WLMusic.addArea(mood name, track, [Snow Kingdom regions that use it]).
(() => {
  const M = window.WLMusic; if (!M || !M.addArea) return;
  M.addArea('kd_camp', {n:'Cocoa by the Fire', bpm:92, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'pad', bass:'walk', drums:'k...s...', echo:.25, form:['I','A','A','B','A','C','A'],
    I:{ch:'C F C G', mel:'E5 . . . G5 . . . | A5 . . . F5 . . . | G5 . . E5 C5 . . . | D5 . . . - - G4 .'},
    A:{ch:'C Am F G C Em F C', mel:'C5 . E5 . G5 . E5 . | A5 . . G5 E5 . C5 . | F5 . A5 . C6 . A5 . | G5 . . . D5 . . . | E5 . G5 . C6 . G5 . | B5 . . G5 E5 . . . | A5 . F5 . D5 . F5 . | E5 . . . C5 . - -'},
    B:{ch:'F G Em Am Dm G C C', mel:'A5 . C6 . A5 . F5 . | G5 . B5 . D6 . B5 . | G5 . . E5 B4 . E5 . | A5 . . . C6 . . . | F5 . D5 . F5 . A5 . | G5 . F5 . D5 . B4 . | C5 . . E5 G5 . . . | C6 . . . - - - -'},
    C:{ch:'Am Em F C Dm Am G G', mel:'E5 . . A5 C6 . . . | B5 . . G5 E5 . . . | A5 . C6 . F6 . C6 . | E6 . . . C6 . . . | D6 . . A5 F5 . . . | E5 . A5 . C6 . . . | B5 . A5 . G5 . D5 . | G5 . . . - - G4 .'}}, ['camp']);
  M.addArea('kd_meadow', {n:'Meadow Run', bpm:118, lead:'square', arpW:'triangle', bassW:'triangle', arp:'arp', bass:'root8', drums:'k.h.s.h.', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'G C G D', mel:'D5 . G5 . B5 . . . | C6 . . . E6 . . . | D6 . B5 . G5 . . . | A5 . . . D5 . F#5 .'},
    A:{ch:'G Em C D G C D G', mel:'G5 . B5 D6 . B5 G5 . | E5 . G5 B5 . G5 E5 . | C5 . E5 G5 . C6 . . | A5 . F#5 . D5 . . . | G5 . B5 D6 . G6 . . | E6 . C6 . G5 . E6 . | D6 . C6 . A5 . F#5 . | G5 . . . - - D5 .'},
    B:{ch:'C D Bm Em C D G G', mel:'E6 . . C6 G5 . . . | F#6 . . D6 A5 . . . | D6 . B5 . F#5 . B5 . | E5 . G5 . B5 . . . | C6 . E6 . G6 . E6 . | D6 . . . A5 . . . | B5 . D6 . G6 . . . | - - D6 B5 G5 . . .'},
    C:{ch:'Em Bm C G Am Em D D', mel:'B5 . . . E6 . . . | D6 . . B5 F#5 . . . | E5 . G5 . C6 . E6 . | D6 . . . B5 . . . | C6 . A5 . E5 . A5 . | B5 . G5 . E5 . . . | F#5 . A5 . D6 . . . | A5 . . . - - - -'}}, ['meadow']);
  M.addArea('kd_forest', {n:'Under the Frostpines', bpm:100, lead:'triangle', arpW:'sine', bassW:'sine', arp:'off', bass:'whole', drums:'..h...h.', echo:.35, form:['I','A','A','B','A','C','A'],
    I:{ch:'Dm C Dm A', mel:'D5 . . . F5 . . . | E5 . . . G5 . . . | A5 . . F5 D5 . . . | E5 . . . C#5 . . .'},
    A:{ch:'Dm Bb C Dm Dm Bb A Dm', mel:'D5 . F5 . A5 . . . | A#5 . . A5 F5 . D5 . | E5 . G5 . C6 . . . | A5 . . . F5 . . . | D6 . . A5 F5 . A5 . | A#5 . D6 . F6 . . . | E6 . . C#6 A5 . E5 . | D5 . . . - - - -'},
    B:{ch:'F C Gm Dm Bb F A A', mel:'C6 . A5 . F5 . A5 . | G5 . E5 . C5 . . . | A#5 . G5 . D5 . G5 . | A5 . . . D5 . . . | F5 . . D5 A#4 . D5 . | C5 . F5 . A5 . . . | C#6 . . . E6 . . . | A5 . . . - - A4 .'},
    C:{ch:'Gm Dm C F Gm A Dm Dm', mel:'G5 . A#5 . D6 . . . | F6 . . D6 A5 . . . | G5 . E5 . C5 . E5 . | F5 . A5 . C6 . . . | A#5 . . G5 D5 . . . | E5 . A5 . C#6 . . . | D6 . . . A5 . F5 . | D5 . . . - - - -'}}, ['forest']);
  M.addArea('kd_lake', {n:'Glimmer Waltz', bpm:132, beats:6, lead:'sine', arpW:'triangle', bassW:'sine', arp:'waltz', bass:'waltz', drums:'..h.h.', echo:.4, form:['I','A','A','B','A','C','A'],
    I:{ch:'A E D E', mel:'E5 . . A5 . . | G#5 . . B5 . . | F#5 . . A5 . . | B5 . . . - -'},
    A:{ch:'A F#m D E A F#m E A', mel:'C#6 . . E6 . C#6 | A5 . . C#6 . A5 | F#5 . A5 D6 . . | B5 . . G#5 . . | A5 . C#6 E6 . A6 | F#6 . . C#6 . A5 | B5 . D6 G#5 . B5 | A5 . . . - -'},
    B:{ch:'D A Bm F#m D E A A', mel:'F#6 . . D6 . A5 | E6 . . C#6 . A5 | D6 . . B5 . F#5 | C#6 . . A5 . . | A5 . D6 F#6 . . | G#6 . . E6 . B5 | C#6 . . E6 . . | A6 . . . - -'},
    C:{ch:'F#m C#m D A Bm E E E', mel:'A5 . . C#6 . F#6 | E6 . . . C#6 . | D6 . . F#6 . A6 | E6 . . . C#6 . | B5 . D6 . F#6 . | E6 . . B5 . G#5 | B5 . . . D6 . | E6 . . . - -'}}, ['lake']);
})();
