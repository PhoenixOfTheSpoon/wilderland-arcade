// COMPOSED AREA MUSIC, batches 1-2 (music overhaul part 2). Original tunes written note by note for Wilderland Arcade, in the same format as the playlist songs in music.js.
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
  // ---- batch 2 ----
  M.addArea('kd_caves', {n:'Crystal Echoes', bpm:84, lead:'sine', arpW:'triangle', bassW:'sine', arp:'pad', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'Em Em C C', mel:'B5 - - - E6 - - - | - - G5 - - - - - | G5 - - - C6 - - - | - - E5 - - - - -'},
    A:{ch:'Em G C B Em G Am B', mel:'E5 - B5 - G5 - - - | D6 - - B5 - - G5 - | E6 - C6 - G5 - - - | F#5 - - B5 - - D#6 - | E6 . . . B5 - G5 - | B5 - D6 - G6 . . . | E6 - C6 - A5 - E5 - | F#5 . . . - - - -'},
    B:{ch:'C D Em Em Am B Em Em', mel:'G5 . E5 . C5 . E5 G5 | A5 . F#5 . D5 . F#5 A5 | B5 . . . G5 . E5 . | - - B4 - E5 - - - | C6 . A5 . E5 . A5 C6 | B5 . F#5 . D#5 . F#5 B5 | E6 . . . . . . . | - - - - B5 - - -'},
    C:{ch:'G D C Em G D B B', mel:'D6 - - B5 - - G5 - | A5 - - F#5 - - D5 - | E5 - G5 - C6 - E6 - | G6 . . . E6 . . . | B5 - D6 - G6 - D6 - | F#6 - - D6 - - A5 - | B5 . D#6 . F#6 . . . | B5 . . . - - - -'}}, ['caves']);
  M.addArea('kd_pass', {n:'Howling Pass March', bpm:126, lead:'sawtooth', arpW:'square', bassW:'sawtooth', arp:'stab', bass:'root8', drums:'k.hsk.hs', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'Bm Bm A F#', mel:'B4 . B4 B4 D5 . B4 . | F#5 . F#5 F#5 D5 . B4 . | A4 . A4 A4 C#5 . E5 . | F#5 . . . A#4 . C#5 .'},
    A:{ch:'Bm G A Bm Bm G F# Bm', mel:'B5 . B5 A5 B5 . D6 . | D6 . B5 . G5 . B5 . | A5 . A5 G5 A5 . C#6 . | D6 . . B5 F#5 . . . | B5 . B5 A5 B5 . F#6 . | G6 . F#6 . E6 . D6 . | C#6 . . A#5 F#5 . A#5 . | B5 . . . - - F#5 .'},
    B:{ch:'D A Em Bm G D F# F#', mel:'F#6 . . D6 A5 . D6 . | E6 . . C#6 A5 . . . | G5 . B5 . E6 . G6 . | F#6 . D6 . B5 . . . | D6 . D6 B5 G5 . B5 . | A5 . F#5 . D5 . F#5 . | A#5 . C#6 . F#6 . . . | C#6 . . . - - - -'},
    C:{ch:'Em Bm G D Em F# Bm Bm', mel:'G5 . . F#5 E5 . B4 . | D5 . . C#5 B4 . F#4 . | B4 . D5 . G5 . B5 . | A5 . . F#5 D5 . . . | G5 . . F#5 E5 . G5 . | A#5 . . C#6 F#6 . . . | F#6 . D6 . B5 . F#5 . | B5 . . . - - - -'}}, ['pass']);
  M.addArea('kd_shadow', {n:'Sorcerer’s Sneak', bpm:108, swing:.12, lead:'square', arpW:'triangle', bassW:'sawtooth', arp:'stab', bass:'funk', drums:'k.h.s.hh', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Cm Cm Ab G', mel:'C5 - D#5 - G5 - - - | - - G5 - D#5 - C5 - | G#4 - C5 - D#5 - - - | D5 . . . B4 - G4 -'},
    A:{ch:'Cm Ab Bb G Cm Ab G Cm', mel:'C5 - D#5 - G5 - D#5 - | G#5 - - G5 D#5 - C5 - | D5 - F5 - A#5 - - - | G5 . . . B4 - D5 - | C6 - - G5 D#5 - G5 - | G#5 - C6 - D#6 - - - | D6 - B5 - G5 - F5 - | D#5 . C5 . - - - -'},
    B:{ch:'Eb Bb Fm Cm Ab Eb G G', mel:'D#5 F5 G5 - A#5 - G5 - | F5 G5 A#5 - D6 - A#5 - | C6 - G#5 F5 - G#5 C6 - | D#6 . C6 . G5 - - - | C6 A#5 G#5 - D#5 - G#5 - | A#5 G5 D#5 - A#4 - D#5 - | D5 - G5 - B5 - D6 - | G5 . . . - - G4 -'},
    C:{ch:'Fm Cm Bb Eb Fm G Cm Cm', mel:'C6 - - G#5 F5 - - C5 | D#5 - - G5 C6 - - - | D6 - - A#5 F5 - - D5 | D#5 - G5 - A#5 - D#6 - | F6 - D#6 - C6 - G#5 - | G5 - B5 - D6 - G6 - | D#6 - - C6 - - G5 - | C5 . . . - - - -'}}, ['castle']);
  M.addArea('kd_aurora', {n:'Lights Over the Field', bpm:80, lead:'sine', arpW:'sine', bassW:'triangle', arp:'arp', bass:'whole', drums:'', echo:.45, form:['I','A','A','B','A','C','A'],
    I:{ch:'F C Dm Bb', mel:'A5 . . . . . C6 . | G5 . . . . . E5 . | F5 . . . A5 . . . | D5 . . . . . - -'},
    A:{ch:'F Am Bb C Dm Bb C F', mel:'C6 . . . A5 . F5 . | E5 . . . A5 . C6 . | D6 . . . . . A#5 . | G5 . . . E5 . . . | F5 . A5 . D6 . . . | F6 . . D6 A#5 . . . | G5 . . C6 E6 . . . | F6 . . . . . - -'},
    B:{ch:'Bb F Gm Dm Bb C F F', mel:'D6 . . F6 . . D6 . | C6 . . A5 . . F5 . | A#5 . . D6 . . G6 . | F6 . . . A5 . . . | A#5 . D6 . F6 . A#6 . | G6 . . E6 . . C6 . | A5 . . . C6 . . . | F5 . . . . . - -'},
    C:{ch:'Dm Am Bb F Gm Dm C C', mel:'A5 . . . D6 . . . | E6 . . . C6 . . . | D6 . . A#5 . . F5 . | A5 . . . . . C6 . | A#5 . . G5 . . D5 . | F5 . . A5 . . D6 . | E6 . . . G6 . . . | C6 . . . . . - -'}}, ['aurora']);
})();
