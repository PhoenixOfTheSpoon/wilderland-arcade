// COMPOSED AREA MUSIC, batches 1-14 (music overhaul part 2). Original tunes written note by note for Wilderland Arcade, in the same format as the playlist songs in music.js.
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
  // ---- batch 3 ----
  M.addArea('kd_coast', {n:'Shipwreck Shanty', bpm:150, beats:6, lead:'square', arpW:'triangle', bassW:'triangle', arp:'waltz', bass:'waltz', drums:'k.hs.h', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'D D G A', mel:'A5 . . F#5 . . | A5 . . D6 . . | B5 . . G5 . . | A5 . . . - -'},
    A:{ch:'D G D A D G A D', mel:'D5 E5 F#5 A5 . F#5 | G5 A5 B5 D6 . B5 | A5 F#5 D5 F#5 . A5 | E5 . . C#5 . . | D5 E5 F#5 A5 . D6 | B5 G5 E5 G5 . B5 | A5 C#6 E6 C#6 . A5 | D6 . . . - -'},
    B:{ch:'Bm G D A Bm G A A', mel:'F#6 . D6 B5 . D6 | G6 . D6 B5 . G5 | A5 . D6 F#6 . D6 | E6 . C#6 A5 . . | B5 D6 F#6 . D6 B5 | G5 B5 D6 . B5 G5 | E5 A5 C#6 . E6 . | A5 . . . - -'},
    C:{ch:'G D Em Bm G A D D', mel:'B5 . . G5 . B5 | A5 . . F#5 . A5 | G5 . E5 G5 . B5 | F#5 . . D5 . . | G5 . B5 D6 . G6 | E6 . C#6 A5 . C#6 | D6 . . F#6 . . | D6 . . . - -'}}, ['coast']);
  M.addArea('kd_ruins', {n:'Giants Asleep', bpm:72, lead:'sawtooth', arpW:'sine', bassW:'sawtooth', arp:'pad', bass:'whole', drums:'k.......', echo:.3, form:['I','A','A','B','A','C','A'],
    I:{ch:'Gm Gm Eb D', mel:'G4 . . . . . D5 . | A#4 . . . . . G4 . | D#5 . . . . . G4 . | F#4 . . . A4 . . .'},
    A:{ch:'Gm Eb F Gm Cm Gm D Gm', mel:'G4 . . A#4 D5 . . . | D#5 . . D5 A#4 . G4 . | A4 . . C5 F5 . . . | D5 . . . . . A#4 . | C5 . . D#5 G5 . . . | D5 . . A#4 G4 . . . | F#4 . A4 . D5 . C5 . | G4 . . . . . - -'},
    B:{ch:'Bb F Cm Gm Eb Bb D D', mel:'D5 . F5 . A#5 . . . | A5 . . F5 C5 . . . | D#5 . G5 . C6 . . . | A#5 . . . G5 . D5 . | G5 . . D#5 A#4 . . . | F5 . . D5 A#4 . . . | A4 . . . D5 . F#5 . | A5 . . . . . - -'},
    C:{ch:'Cm D Gm Eb Cm D Gm Gm', mel:'G5 . . . D#5 . C5 . | D5 . . F#5 A5 . . . | G5 . . D5 A#4 . D5 . | D#5 . . . . . G5 . | C6 . . G5 D#5 . . . | F#5 . . A5 C6 . . . | A#5 . . . G5 . D5 . | G4 . . . . . - -'}}, ['ruins']);
  M.addArea('kd_yeti', {n:'Yeti Stomp', bpm:112, lead:'square', arpW:'square', bassW:'triangle', arp:'off', bass:'funk', drums:'x..sx.xs', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Bb Bb Eb F', mel:'A#4 - A#4 - D5 - F5 - | A#4 - A#4 - D5 - A#5 - | D#5 - D#5 - G5 - A#5 - | C6 . A5 . F5 . - -'},
    A:{ch:'Bb Gm Eb F Bb Gm F Bb', mel:'A#5 - F5 A#5 - D6 - - | G5 - D5 G5 - A#5 - - | D#6 - A#5 G5 - D#5 - - | F5 - A5 C6 - - A5 - | A#5 - F5 A#5 - F6 - - | D6 - A#5 G5 - D6 - - | C6 - A5 F5 - A5 C6 - | A#5 . . . - - F5 -'},
    B:{ch:'Eb F Dm Gm Cm F Bb Bb', mel:'G5 A#5 D#6 . . A#5 G5 - | A5 C6 F6 . . C6 A5 - | F5 A5 D6 . . A5 F5 - | G5 . A#5 . D6 . . . | C6 D#6 G6 . . D#6 C6 - | A5 C6 D#6 . . C6 A5 - | A#5 . D6 . F6 . . . | A#5 . . . - - - -'},
    C:{ch:'Gm Dm Eb Bb Cm Gm F F', mel:'D6 . . A#5 - G5 - - | F5 . . A5 - D6 - - | D#6 . . A#5 - G5 - - | F5 . . D5 - A#4 - - | G5 . . D#5 - C5 - - | A#5 . . G5 - D5 - - | C6 - A5 - F5 - A5 - | C6 . . . - - - -'}}, ['yeti']);
  M.addArea('kd_hall', {n:'The Hall of Paws', bpm:88, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'arp', bass:'walk', drums:'', echo:.3, form:['I','A','A','B','A','C','A'],
    I:{ch:'Eb Bb Cm Ab', mel:'G5 . . A#5 . . D#6 . | D6 . . . A#5 . . . | C6 . . D#6 . . G6 . | D#6 . . . C6 . . .'},
    A:{ch:'Eb Cm Ab Bb Eb Gm Ab Eb', mel:'D#5 . G5 A#5 . . G5 . | C6 . . A#5 G5 . D#5 . | G#5 . C6 D#6 . . C6 . | D6 . . . A#5 . F5 . | G5 . A#5 D#6 . . G6 . | F6 . . D6 A#5 . G5 . | G#5 . A#5 C6 . D#6 . . | D#6 . . . . . - -'},
    B:{ch:'Ab Bb Gm Cm Fm Bb Eb Eb', mel:'C6 . D#6 . G#6 . D#6 . | D6 . F6 . A#6 . F6 . | A#5 . D6 . G6 . . . | D#6 . . C6 G5 . . . | F5 . G#5 . C6 . F6 . | D6 . . A#5 F5 . G#5 . | G5 . . . A#5 . . . | D#6 . . . . . - -'},
    C:{ch:'Cm Gm Ab Eb Fm Cm Bb Bb', mel:'G5 . . . C6 . D#6 . | D6 . . . A#5 . G5 . | G#5 . . . C6 . D#6 . | A#5 . . G5 D#5 . . . | F5 . . G#5 C6 . . . | D#6 . . C6 G5 . . . | F5 . . A#5 D6 . . . | F6 . . . . . - -'}}, ['hall']);
  // ---- batch 4: the four haunted places (snow-world.js asks areaFor before falling back to the shared 'story' tune) ----
  M.addArea('kd_hollow', {n:'Spirit Hollow', bpm:76, lead:'sine', arpW:'triangle', bassW:'sine', arp:'arp', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'Am Am F E', mel:'E5 . . . A5 . . . | C6 . . . B5 . A5 . | A5 . . . F5 . . . | E5 . . . G#5 . . .'},
    A:{ch:'Am F C G Am F E Am', mel:'A5 . E5 . A5 . C6 . | A5 . . . F5 . C5 . | G5 . E5 . G5 . C6 . | B5 . . . G5 . D5 . | A5 . C6 . E6 . . C6 | A5 . . F5 . . C6 . | B5 . G#5 . E5 . G#5 . | A5 . . . . . - -'},
    B:{ch:'C G Dm Am F C E E', mel:'E6 . . D6 C6 . G5 . | D6 . . C6 B5 . G5 . | F5 . A5 . D6 . F6 . | E6 . . . C6 . A5 . | A5 . C6 . F6 . . . | G6 . . E6 C6 . . . | B5 . . . E6 . . . | G#5 . . . . . - -'},
    C:{ch:'Dm Am G C Dm E Am Am', mel:'D6 . F6 . A6 . F6 . | E6 . C6 . A5 . . . | D6 . B5 . G5 . B5 . | C6 . . . E6 . G6 . | F6 . . D6 A5 . . . | E6 . . G#5 B5 . . . | C6 . . A5 E5 . . . | A5 . . . . . - -'}}, ['hollow']);
  M.addArea('kd_oldroad', {n:'The Old Road', bpm:96, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'off', bass:'walk', drums:'k...h...', echo:.25, form:['I','A','A','B','A','C','A'],
    I:{ch:'F#m F#m D C#', mel:'F#5 . . C#5 F#5 . A5 . | G#5 . . F#5 C#5 . . . | F#5 . . D5 A5 . . . | G#5 . . . F5 . . .'},
    A:{ch:'F#m D A E F#m D C# F#m', mel:'F#5 . A5 . C#6 . B5 A5 | F#5 . . D5 F#5 . A5 . | E5 . A5 . C#6 . E6 . | B5 . . G#5 E5 . . . | F#5 . A5 . C#6 . F#6 . | D6 . . A5 F#5 . D6 . | C#6 . . G#5 F5 . G#5 . | F#5 . . . . . C#5 .'},
    B:{ch:'A E Bm F#m D A C# C#', mel:'C#6 . . B5 A5 . E5 . | B5 . . G#5 E5 . . . | D6 . . B5 F#5 . B5 . | C#6 . A5 . F#5 . . . | F#5 . A5 . D6 . F#6 . | E6 . . C#6 A5 . . . | G#5 . . C#6 . . F6 . | C#6 . . . . . - -'},
    C:{ch:'Bm F#m E A Bm C# F#m F#m', mel:'F#5 . B5 . D6 . . B5 | A5 . . C#6 . . F#5 . | G#5 . B5 . E6 . . B5 | C#6 . . . A5 . E5 . | D6 . . . B5 . F#5 . | G#5 . . F5 . . C#5 . | F#5 . A5 . C#6 . A5 . | F#5 . . . . . - -'}}, ['oldroad']);
  M.addArea('kd_shrine', {n:'The Driveway Shrine', bpm:66, lead:'sine', arpW:'sine', bassW:'sine', arp:'pad', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'G G Em Em', mel:'B5 . . . . . . . | D6 . . . . . B5 . | G5 . . . . . . . | E5 . . . . . - -'},
    A:{ch:'G Em C G Am Em D G', mel:'B5 . . . D6 . . . | B5 . . G5 . . E5 . | E5 . . . G5 . . . | D5 . . . . . - - | C6 . . . E6 . . . | B5 . . G5 . . E5 . | F#5 . . . A5 . . . | G5 . . . . . - -'},
    B:{ch:'Em Bm C G Am Em D D', mel:'G5 . . B5 . . E6 . | D6 . . . . . B5 . | E5 . . G5 . . C6 . | B5 . . . . . - - | A5 . . C6 . . E6 . | G6 . . . . . E6 . | D6 . . . A5 . . . | F#5 . . . . . - -'},
    C:{ch:'C D Bm Em C D G G', mel:'E6 . . . C6 . . . | D6 . . . A5 . . . | B5 . . . F#5 . . . | G5 . . . . . E5 . | G5 . . . C6 . . . | A5 . . . D6 . . . | B5 . . . . . . . | G5 . . . . . - -'}}, ['shrine']);
  M.addArea('kd_peak', {n:'Storm Peak', bpm:90, lead:'sawtooth', arpW:'sine', bassW:'sawtooth', arp:'stab', bass:'whole', drums:'....k...', echo:.45, form:['I','A','A','B','A','C','A'],
    I:{ch:'Fm Fm Db C', mel:'C5 . . . B4 . C5 . | G#5 . . . G5 . . . | F5 . . . C#5 . . . | E5 . . . . . C5 .'},
    A:{ch:'Fm Db C Fm Bbm Fm C Fm', mel:'F5 . . G#5 . . C6 . | C#6 . . . G#5 . F5 . | E5 . . G5 . . A#5 . | G#5 . . . F5 . . . | A#5 . . C#6 . . F6 . | C6 . . . G#5 . F5 . | G5 . E5 . C5 . E5 . | F5 . . . . . - -'},
    B:{ch:'Ab Eb Bbm Fm Db Ab C C', mel:'G#5 . . . C6 . D#6 . | A#5 . . . . . G5 . | F5 . . A#5 . . C#6 . | C6 . G#5 . F5 . . . | C#6 . . . F6 . G#6 . | D#6 . . . . . C6 . | G5 . . C6 . . E6 . | C6 . . . . . - -'},
    C:{ch:'Bbm C Fm Db Bbm C Fm Fm', mel:'A#5 . C#6 . A#5 . F5 . | E5 . . . G5 . C6 . | G#5 . . F5 . . C5 . | F5 . . . C#6 . . . | F6 . . C#6 . . A#5 . | G5 . A#5 . E6 . . . | F6 . . . C6 . G#5 . | F5 . . . . . - -'}}, ['peak']);
  // ---- batch 5: the three villages (snow-world.js asks areaFor before a region's own mood) and the first outer region (same mood name as before, so nothing else changes) ----
  M.addArea('kd_village', {n:'Frostpine Village', bpm:108, lead:'square', arpW:'triangle', bassW:'triangle', arp:'off', bass:'walk', drums:'k.h.k.hs', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'F Bb F C', mel:'C5 . F5 . A5 . F5 . | D5 . F5 . A#5 . F5 . | C5 . F5 . A5 . C6 . | G5 . . E5 C5 . . .'},
    A:{ch:'F Dm Bb C F Dm C F', mel:'A5 . A5 G5 F5 . C5 . | D5 . F5 . A5 . . F5 | A#5 . A#5 A5 G5 . D5 . | E5 . G5 . C6 . . . | A5 . A5 G5 F5 . A5 . | D6 . . C6 A5 . F5 . | G5 . A#5 . E5 . G5 . | F5 . . . - - C5 .'},
    B:{ch:'Bb C Am Dm Gm C F F', mel:'D6 . . A#5 F5 . A#5 . | C6 . . G5 E5 . G5 . | A5 . C6 . E6 . C6 . | D6 . . . A5 . F5 . | G5 . A#5 . D6 . A#5 . | C6 . A#5 . G5 . E5 . | F5 . . A5 C6 . . . | F6 . . . - - - -'},
    C:{ch:'Dm Am Bb F Gm Dm C C', mel:'F5 . . A5 D6 . . . | E6 . . C6 A5 . . . | D6 . . A#5 F5 . D5 . | C5 . F5 . A5 . . . | A#5 . . G5 D5 . G5 . | A5 . . F5 D5 . . . | E5 . G5 . C6 . E6 . | G5 . . . - - - -'}}, ['village']);
  M.addArea('kd_pinev', {n:'Pinecrest Lanterns', bpm:100, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'arp', bass:'whole', drums:'..h...h.', echo:.3, form:['I','A','A','B','A','C','A'],
    I:{ch:'E E A B', mel:'G#5 . . B5 . . E6 . | D#6 . . B5 . . G#5 . | A5 . . C#6 . . E6 . | D#6 . . . B5 . . .'},
    A:{ch:'E C#m A B E G#m A E', mel:'E5 . . G#5 B5 . . G#5 | E6 . . C#6 . . G#5 . | A5 . . C#6 E6 . . C#6 | B5 . . . F#5 . D#5 . | E5 . . G#5 B5 . . E6 | D#6 . . B5 . . G#5 . | A5 . C#6 . B5 . F#5 . | E5 . . . . . - -'},
    B:{ch:'A B G#m C#m F#m B E E', mel:'C#6 . . . E6 . A6 . | F#6 . . . D#6 . B5 . | B5 . . . D#6 . G#6 . | E6 . . . C#6 . . . | A5 . . . C#6 . F#6 . | D#6 . . . B5 . F#5 . | G#5 . . B5 . . E6 . | E6 . . . . . - -'},
    C:{ch:'C#m G#m A E F#m C#m B B', mel:'G#5 . C#6 . E6 . . . | D#6 . B5 . G#5 . . . | A5 . C#6 . E6 . A6 . | G#6 . . . E6 . B5 . | F#5 . A5 . C#6 . . . | E6 . C#6 . G#5 . . . | F#5 . . B5 D#6 . . . | F#6 . . . . . - -'}}, ['pinev']);
  M.addArea('kd_emberford', {n:'Emberford Hearth', bpm:104, lead:'sawtooth', arpW:'triangle', bassW:'triangle', arp:'stab', bass:'root8', drums:'k..hs..h', echo:.15, form:['I','A','A','B','A','C','A'],
    I:{ch:'A D A E', mel:'E5 . . A5 . C#6 . . | F#5 . . A5 . D6 . . | E5 . . A5 . C#6 E6 . | B5 . . . G#5 . E5 .'},
    A:{ch:'A F#m D E A D E A', mel:'A5 . . C#6 . A5 E5 . | F#5 . . A5 . C#6 . . | D6 . . F#6 . D6 A5 . | G#5 . . B5 . E6 . . | A5 . . C#6 . E6 A6 . | F#6 . . D6 . A5 . . | B5 . . D6 . G#5 B5 . | A5 . . . - - E5 .'},
    B:{ch:'D E C#m F#m Bm E A A', mel:'F#6 . E6 D6 . A5 . . | G#6 . F#6 E6 . B5 . . | E6 . D#6 C#6 . G#5 . . | A5 . C#6 . F#6 . . . | D6 . C#6 B5 . F#5 . . | E6 . D6 B5 . G#5 . . | A5 . C#6 . E6 . . . | A6 . . . - - - -'},
    C:{ch:'F#m C#m D A Bm F#m E E', mel:'C#6 . . . A5 . F#5 . | G#5 . . . E5 . C#5 . | F#5 . . A5 D6 . . . | C#6 . . . E6 . . . | B5 . . . D6 . F#6 . | A5 . . . C#6 . F#6 . | E6 . . B5 G#5 . B5 . | E6 . . . - - - -'}}, ['emberford']);
  M.addArea('reg_pine', {n:'Pinecrest Hollow', bpm:104, lead:'square', arpW:'triangle', bassW:'triangle', arp:'arp', bass:'walk', drums:'k.h.s.h.', echo:.2, form:['I','A','A','B','A','C','A'],
    I:{ch:'Dm G Dm G', mel:'D5 . F5 . A5 . B5 . | G5 . B5 . D6 . B5 . | A5 . F5 . D5 . F5 . | G5 . . . B5 . . .'},
    A:{ch:'Dm G Dm C Dm G Am Dm', mel:'A5 . . F5 A5 . D6 . | B5 . . G5 B5 . D6 . | F6 . E6 D6 . A5 . . | E6 . . C6 G5 . . . | A5 . . F5 A5 . F6 . | D6 . . B5 G5 . B5 . | C6 . A5 . E5 . C6 . | D6 . . . - - A5 .'},
    B:{ch:'F C G Dm F C Am Am', mel:'C6 . C6 A5 F5 . A5 . | G5 . G5 E5 C5 . E5 . | B5 . B5 G5 D5 . G5 . | A5 . . . F5 . D5 . | F5 . A5 C6 . F6 . . | E6 . C6 G5 . E5 . . | A5 . . C6 E6 . . . | A5 . . . - - - -'},
    C:{ch:'Am Dm G C Am Dm G G', mel:'E6 . . . C6 . A5 . | D6 . . . A5 . F5 . | B5 . D6 . G6 . D6 . | C6 . . . E6 . . . | E5 . A5 . C6 . E6 . | F6 . . D6 . . A5 . | B5 . . D6 . . G6 . | D6 . . . - - - -'}}, []);
  // ---- batch 6: four outer regions, registered under their existing mood names ----
  M.addArea('reg_mirror', {n:'Mirrormere', bpm:84, lead:'sine', arpW:'sine', bassW:'sine', arp:'arp', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'C C F G', mel:'G6 . E6 . C6 . E6 . | G6 . E6 . C6 . G5 . | A6 . F6 . C6 . F6 . | G6 . D6 . B5 . . .'},
    A:{ch:'C Em F C Am F G C', mel:'E6 . . C6 G5 . C6 . | B5 . . G5 E5 . G5 . | A5 . . C6 F6 . . . | E6 . . . C6 . . . | C6 . . A5 E5 . A5 . | A5 . . F5 C6 . A5 . | B5 . D6 . G6 . F6 . | E6 . . . . . - -'},
    B:{ch:'F G Em Am Dm G C C', mel:'F6 . . . A6 . . G6 | D6 . . . G6 . . F6 | E6 . . . B5 . . G5 | A5 . . C6 E6 . . . | D6 . . . F6 . . E6 | D6 . . . B5 . . G5 | C6 . E6 . G6 . . . | C6 . . . . . - -'},
    C:{ch:'Am Em F C Dm Am G G', mel:'C6 . B5 A5 . . E5 . | G5 . F#5 E5 . . B4 . | A5 . G5 F5 . . C5 . | E5 . . G5 C6 . . . | F6 . E6 D6 . . A5 . | E6 . D6 C6 . . A5 . | D6 . . B5 . . G5 . | D6 . . . . . - -'}}, []);
  M.addArea('reg_north', {n:'Northwatch Cliffs', bpm:124, lead:'square', arpW:'square', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'k.hsk.hs', echo:.15, form:['I','A','A','B','A','C','A'],
    I:{ch:'Em D C B', mel:'E5 E5 . B5 . . E6 . | D5 D5 . A5 . . D6 . | C5 C5 . G5 . . C6 . | B4 B4 . F#5 . . B5 .'},
    A:{ch:'Em C D Em Em C B Em', mel:'E6 . D6 B5 . G5 B5 . | C6 . B5 G5 . E5 G5 . | A5 . F#5 D5 . F#5 A5 . | B5 . . . G5 . E5 . | E6 . D6 B5 . E6 G6 . | E6 . C6 G5 . C6 E6 . | D#6 . B5 F#5 . B5 D#6 . | E6 . . . - - B5 .'},
    B:{ch:'G D Am Em C G B B', mel:'G6 . . D6 B5 . . G5 | F#6 . . D6 A5 . . F#5 | E6 . . C6 A5 . . E5 | G5 . B5 . E6 . . . | E6 . . C6 G5 . . E5 | D6 . . B5 G5 . . D5 | F#5 . B5 . D#6 . F#6 . | B5 . . . - - - -'},
    C:{ch:'Am Em D G Am B Em Em', mel:'A5 C6 E6 . . C6 A5 . | G5 B5 E6 . . B5 G5 . | F#5 A5 D6 . . A5 F#5 . | G5 B5 D6 . . G6 . . | E6 C6 A5 . . C6 E6 . | D#6 B5 F#5 . . B5 D#6 . | E6 . . B5 G5 . E5 . | E5 . . . - - - -'}}, []);
  M.addArea('reg_raven', {n:'Ravenwatch Woods', bpm:72, lead:'triangle', arpW:'sine', bassW:'sine', arp:'', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'C#m C#m A G#', mel:'C#5 . . . . . G#5 . | E5 . . . . . . . | A5 . . . . . E5 . | D#5 . . . . . - -'},
    A:{ch:'C#m A E B C#m F#m G# C#m', mel:'G#5 . . . E5 . C#5 . | - - A5 . . . E5 . | G#5 . . B5 . . E6 . | D#6 . . . . . B5 . | C#6 . . . G#5 . E5 . | - - F#5 . A5 . C#6 . | C6 . . . G#5 . D#5 . | C#5 . . . . . - -'},
    B:{ch:'E B F#m C#m A E G# G#', mel:'B5 . . . . . G#5 . | F#5 . . . D#5 . . . | A5 . . . . . F#5 . | E5 . . . C#5 . . . | - - C#6 . . . A5 . | G#5 . . . E5 . B5 . | G#5 . . . . . C6 . | D#6 . . . . . - -'},
    C:{ch:'F#m C#m B E F#m G# C#m C#m', mel:'- - A5 . C#6 . F#6 . | E6 . . . . . C#6 . | - - B5 . D#6 . F#6 . | G#6 . . . . . E6 . | C#6 . . A5 . . F#5 . | D#5 . . G#5 . . C6 . | C#6 . . . . . G#5 . | C#5 . . . . . - -'}}, []);
  M.addArea('reg_ember', {n:'Ember Springs', bpm:112, lead:'sawtooth', arpW:'triangle', bassW:'triangle', arp:'off', bass:'funk', drums:'x.kkx.s.', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'D D G A', mel:'D5 - D5 - A5 . F#5 . | D5 - D5 - B5 . A5 . | G5 - G5 - D6 . B5 . | A5 . C#6 . E6 . . .'},
    A:{ch:'D Bm G A D Bm A D', mel:'F#6 . . D6 A5 . D6 . | F#6 . . D6 B5 . . . | G6 . . D6 B5 . D6 . | E6 . . C#6 A5 . . . | F#6 . . D6 A5 . F#6 . | A6 . . F#6 D6 . . . | E6 . C#6 . A5 . C#6 . | D6 . . . - - A5 .'},
    B:{ch:'G A F#m Bm Em A D D', mel:'B5 . D6 . G6 . . D6 | C#6 . E6 . A6 . . E6 | A5 . C#6 . F#6 . . C#6 | D6 . . . B5 . . . | G5 . B5 . E6 . . B5 | A5 . C#6 . G6 . . E6 | F#6 . . . A6 . . . | D6 . . . - - - -'},
    C:{ch:'Bm F#m G D Em Bm A A', mel:'D6 - B5 - F#5 - B5 - | C#6 - A5 - F#5 - A5 - | B5 - G5 - D5 - G5 - | A5 . . . F#5 . . . | G5 - B5 - E6 - B5 - | F#5 - B5 - D6 - F#6 - | E6 . . C#6 A5 . . . | E6 . . . - - - -'}}, []);
  // ---- batch 7: the last three outer regions and the Abyss (the Frontier realms reuse these mood names, so they get the tracks too) ----
  M.addArea('reg_tundra', {n:'Starlight Tundra', bpm:92, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'arp', bass:'whole', drums:'....h...', echo:.4, form:['I','A','A','B','A','C','A'],
    I:{ch:'G D Em C', mel:'D6 . G6 . D6 . B5 . | A5 . D6 . F#6 . D6 . | G5 . B5 . E6 . G6 . | E6 . . . C6 . . .'},
    A:{ch:'G Bm C D Em C D G', mel:'B5 . D6 . G6 . . D6 | F#6 . . D6 . . B5 . | E6 . . G6 . . C6 . | A5 . D6 . F#6 . . . | G6 . . E6 . . B5 . | C6 . E6 . G6 . . E6 | F#6 . . A5 . . D6 . | G5 . . . . . - -'},
    B:{ch:'Em Bm C G Am D G G', mel:'E6 . G6 . B6 . . . | A6 . . F#6 D6 . . . | C6 . E6 . G6 . . . | D6 . . B5 G5 . . . | A5 . C6 . E6 . . . | F#6 . . D6 A5 . C6 . | B5 . . . D6 . . . | G6 . . . . . - -'},
    C:{ch:'C G Am Em C D Em Em', mel:'G6 . . E6 . . C6 . | D6 . . B5 . . G5 . | E6 . . C6 . . A5 . | B5 . . . G5 . E5 . | C6 . . E6 . . G6 . | A6 . . F#6 . . D6 . | B5 . . . E6 . . . | E6 . . . . . - -'}}, []);
  M.addArea('reg_marsh', {n:'Old Mill Marsh', bpm:88, swing:.15, lead:'square', arpW:'triangle', bassW:'sawtooth', arp:'off', bass:'walk', drums:'k..h.k.h', echo:.2, form:['I','A','A','B','A','C','A'],
    I:{ch:'G#m G#m E D#', mel:'G#4 . B4 . D#5 . B4 . | G#4 . B4 . D#5 . F#5 . | E5 . G#5 . B5 . G#5 . | G5 . . . D#5 . A#4 .'},
    A:{ch:'G#m E B F# G#m C#m D# G#m', mel:'D#5 . . B4 G#4 . B4 . | E5 . . G#5 B5 . . . | F#5 . . D#5 B4 . D#5 . | C#5 . . F#5 A#5 . . . | B5 . . G#5 D#5 . G#5 . | C#6 . . G#5 E5 . . . | D#5 . G5 . A#5 . G5 . | G#5 . . . . . D#5 .'},
    B:{ch:'B F# C#m G#m E B D# D#', mel:'F#5 . B5 . D#6 . B5 . | A#5 . . F#5 C#5 . . . | E5 . G#5 . C#6 . G#5 . | B5 . . . G#5 . . . | G#5 . . B5 E6 . . . | D#6 . . B5 F#5 . . . | A#5 . . G5 D#5 . G5 . | A#5 . . . . . - -'},
    C:{ch:'C#m G#m F# B C#m D# G#m G#m', mel:'C#6 . . . G#5 . E5 . | D#5 . . . G#5 . B5 . | A#5 . . . F#5 . C#5 . | D#5 . F#5 . B5 . . . | E5 . . G#5 C#6 . . . | D#6 . . A#5 G5 . . . | G#5 . . D#5 B4 . . . | G#4 . . . . . - -'}}, []);
  M.addArea('reg_quarry', {n:'Shiverstone Quarry', bpm:116, lead:'square', arpW:'square', bassW:'sawtooth', arp:'stab', bass:'root8', drums:'x.h.S.hk', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Am Am G E', mel:'A4 A4 - A4 E5 - - - | A4 A4 - A4 E5 - C5 - | G4 G4 - G4 D5 - - - | E5 . G#5 . B5 . - -'},
    A:{ch:'Am G F E Am G E Am', mel:'A5 A5 - E5 A5 - C6 - | B5 B5 - G5 D5 - G5 - | A5 A5 - F5 C5 - F5 - | G#5 . B5 . E5 - - - | A5 A5 - C6 E6 - C6 - | D6 D6 - B5 G5 - B5 - | E6 - D6 - B5 - G#5 - | A5 . . . - - E5 -'},
    B:{ch:'F G C Am Dm G E E', mel:'C6 . A5 F5 - A5 C6 - | D6 . B5 G5 - B5 D6 - | E6 . G6 E6 - C6 - - | A5 . C6 . E6 . - - | F6 . D6 A5 - D6 F6 - | G6 . D6 B5 - D6 - - | E6 . . . G#5 . B5 . | E6 . . . - - - -'},
    C:{ch:'Dm Am G C Dm E Am Am', mel:'D5 F5 A5 - D6 - A5 - | C5 E5 A5 - C6 - A5 - | B4 D5 G5 - B5 - G5 - | C5 E5 G5 - C6 - - - | D6 - A5 - F5 - A5 - | B5 - G#5 - E5 - G#5 - | A5 . . E5 C5 . - - | A4 . . . - - - -'}}, []);
  M.addArea('abyss', {n:'The Abyss', bpm:80, lead:'sawtooth', arpW:'sine', bassW:'sawtooth', arp:'pad', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'Bm Bm C Bm', mel:'B4 . . . . . C5 . | B4 . . . . . F#4 . | C5 . . . E5 . G5 . | F#5 . . . . . - -'},
    A:{ch:'Bm C Bm Am Bm C Em Bm', mel:'F#5 . . . D5 . B4 . | C5 . . E5 . . G5 . | F#5 . . . . . D5 . | E5 . . C5 A4 . . . | B4 . D5 . F#5 . . B5 | G5 . . . E5 . C5 . | E5 . . G5 B5 . . . | B4 . . . . . - -'},
    B:{ch:'G Am Em Bm C G Bm Bm', mel:'D5 . . G5 . . B5 . | A5 . . E5 . . C5 . | B4 . . E5 . . G5 . | F#5 . . . D5 . . . | E5 . . G5 . . C6 . | B5 . . G5 . . D5 . | F#5 . . . B5 . . . | F#5 . . . . . - -'},
    C:{ch:'Em C Am Bm Em C Bm Bm', mel:'G5 . B5 . E6 . . . | C6 . . . G5 . E5 . | A5 . C6 . E6 . . . | D6 . . . F#5 . . . | E5 . . . B5 . G5 . | C5 . . . G5 . E5 . | D5 . . . F#5 . B5 . | B4 . . . . . - -'}}, []);
  // ---- batch 8: the first four raids (their existing mood names) ----
  M.addArea('r_library', {n:'Quiet Shelves', bpm:104, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'off', bass:'walk', drums:'..h.k.h.', echo:.2, form:['I','A','A','B','A','C','A'],
    I:{ch:'Em A Em A', mel:'E5 - G5 - B5 - C#6 - | A5 - C#6 - E6 - - - | B5 - G5 - E5 - G5 - | A5 . . . C#6 . . .'},
    A:{ch:'Em A D G Em A Bm Em', mel:'B5 - B5 C#6 D6 - B5 - | A5 - A5 B5 C#6 - A5 - | F#5 - A5 - D6 - F#6 - | D6 . B5 . G5 . - - | B5 - B5 C#6 D6 - E6 - | C#6 - E6 - A6 - E6 - | D6 - B5 - F#5 - B5 - | E5 . . . - - B4 -'},
    B:{ch:'G D A Em G D Bm Bm', mel:'D6 . B5 . G5 - B5 D6 | A5 . F#5 . D5 - F#5 A5 | E6 . C#6 . A5 - C#6 E6 | B5 . . . G5 . E5 . | G5 - B5 - D6 - G6 - | F#6 - D6 - A5 - D6 - | B5 . D6 . F#6 . . . | B5 . . . - - - -'},
    C:{ch:'A Em D Bm A Em D D', mel:'C#6 . . E6 . A5 - - | B5 . . E6 . G5 - - | A5 . . D6 . F#5 - - | F#5 . . B5 . D6 - - | E6 . . C#6 . A5 - - | G5 . . B5 . E6 - - | F#6 . E6 . D6 . A5 . | D6 . . . - - - -'}}, []);
  M.addArea('r_catacombs', {n:'Cold Stone', bpm:70, lead:'sine', arpW:'triangle', bassW:'sawtooth', arp:'pad', bass:'whole', drums:'k.......', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'Dm Dm Eb Dm', mel:'A4 . . . D5 . . . | - - F5 . . . D5 . | D#5 . . . G5 . A#5 . | A5 . . . . . - -'},
    A:{ch:'Dm Eb Dm Cm Dm Bb Eb Dm', mel:'D5 . . . . . A5 . | G5 . . D#5 . . A#4 . | A4 . . D5 . . F5 . | D#5 . . . C5 . G4 . | A4 . D5 . F5 . A5 . | A#5 . . . F5 . D5 . | D#5 . . G5 . . A#5 . | A5 . . . . . - -'},
    B:{ch:'Gm Dm Eb Bb Gm Dm Eb Eb', mel:'A#5 . . . G5 . D5 . | F5 . . . D5 . A4 . | G5 . . . D#5 . A#4 . | D5 . . F5 . . A#5 . | D6 . . . A#5 . G5 . | A5 . . . F5 . D5 . | D#5 . . . G5 . . . | A#5 . . . . . - -'},
    C:{ch:'Cm Gm Bb Dm Cm Eb Dm Dm', mel:'C5 . D#5 . G5 . . . | G5 . A#5 . D6 . . . | F5 . A#5 . D6 . F6 . | A5 . . . . . F5 . | D#5 . . C5 . . G4 . | A#4 . . D#5 . . G5 . | F5 . . . D5 . A4 . | D5 . . . . . - -'}}, []);
  M.addArea('r_labyrinth', {n:'Every Turn', bpm:160, beats:6, lead:'square', arpW:'square', bassW:'triangle', arp:'waltz', bass:'waltz', drums:'k.hk.h', echo:.15, form:['I','A','A','B','A','C','A'],
    I:{ch:'F#m F#m D C#', mel:'F#5 G#5 A5 G#5 F#5 C#5 | F#5 G#5 A5 B5 C#6 A5 | D5 F#5 A5 F#5 D5 A4 | C#5 F5 G#5 . . .'},
    A:{ch:'F#m E D C# F#m A C# F#m', mel:'C#6 B5 A5 G#5 A5 F#5 | E5 G#5 B5 G#5 E5 B4 | D5 F#5 A5 D6 A5 F#5 | F5 G#5 C#6 . G#5 . | F#5 A5 C#6 F#6 C#6 A5 | E6 C#6 A5 E5 A5 C#6 | C#6 G#5 F5 G#5 C#6 F6 | F#6 . . . - -'},
    B:{ch:'A E Bm F#m D A C# C#', mel:'E6 . C#6 A5 . C#6 | B5 . G#5 E5 . G#5 | D6 . B5 F#5 . B5 | C#6 . A5 F#5 . . | F#5 A5 D6 . A5 F#5 | E5 A5 C#6 . A5 E5 | F5 G#5 C#6 . F6 . | C#6 . . . - -'},
    C:{ch:'Bm F#m E A Bm C# F#m F#m', mel:'B5 C#6 D6 B5 F#5 B5 | A5 B5 C#6 A5 F#5 A5 | G#5 A5 B5 G#5 E5 G#5 | A5 . C#6 E6 . . | D6 C#6 B5 F#5 B5 D6 | C#6 . G#5 F5 . G#5 | F#5 A5 C#6 A5 F#5 C#5 | F#5 . . . - -'}}, []);
  M.addArea('r_citadel', {n:'Storm the Walls', bpm:144, lead:'sawtooth', arpW:'square', bassW:'sawtooth', arp:'stab', bass:'root8', drums:'x.xsx.xs', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Dm Dm C A', mel:'D5 - A5 - D6 . . . | F6 . E6 . D6 . A5 . | C6 - G5 - C5 . . . | A5 . C#6 . E6 . . .'},
    A:{ch:'Dm Bb C A Dm Bb A Dm', mel:'D6 . . A5 D6 . F6 . | D6 . . A#5 F5 . A#5 . | E6 . . C6 E6 . G6 . | E6 . . C#6 A5 . . . | D6 . . A5 D6 . A6 . | G6 . F6 . D6 . A#5 . | A5 . C#6 . E6 . G6 . | F6 . D6 . - - A5 .'},
    B:{ch:'F C Gm Dm Bb F A A', mel:'A5 . C6 F6 . . C6 . | G5 . C6 E6 . . C6 . | G5 . A#5 D6 . . A#5 . | A5 . D6 . F6 . . . | F6 . D6 A#5 . . D6 . | C6 . A5 F5 . . A5 . | C#6 . E6 . A6 . . . | E6 . . . - - - -'},
    C:{ch:'Gm Dm C F Gm A Dm Dm', mel:'A#5 . A5 G5 . D5 G5 . | A5 . G5 F5 . D5 F5 . | G5 . F5 E5 . C5 E5 . | F5 . A5 . C6 . . . | D6 . C6 A#5 . G5 A#5 . | C#6 . A5 E5 . A5 C#6 . | D6 . . F6 . . A6 . | D6 . . . - - - -'}}, []);
  // ---- batch 9: four more raids ----
  M.addArea('r_vault', {n:'The Yeti King’s Vault', bpm:120, swing:.1, lead:'square', arpW:'triangle', bassW:'sawtooth', arp:'stab', bass:'funk', drums:'k.hsk.hs', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Bbm Bbm Gb F', mel:'A#4 - C#5 - F5 - - A#4 | - - C#5 - F5 - G#5 - | F#5 - A#5 - C#6 - - - | C6 . A5 . F5 . - -'},
    A:{ch:'Bbm Gb Ab F Bbm Ebm F Bbm', mel:'F5 - A#5 - C#6 - A#5 F5 | F#5 - A#5 - C#6 - - - | G#5 - C6 - D#6 - C6 G#5 | A5 - C6 - F6 - - - | F6 - C#6 - A#5 - C#6 F6 | F#6 - D#6 - A#5 - - - | A5 - C6 - D#6 - C6 A5 | A#5 . . . - - F5 -'},
    B:{ch:'Db Ab Ebm Bbm Gb Db F F', mel:'G#5 . C#6 F5 - G#5 C#6 - | G#5 . D#5 C5 - D#5 G#5 - | F#5 . D#5 A#4 - D#5 F#5 - | F5 . . . C#5 . - - | A#5 . F#5 C#5 - F#5 A#5 - | G#5 . F5 C#5 - F5 C#6 - | C6 . . A5 F5 . A5 . | C6 . . . - - - -'},
    C:{ch:'Ebm Bbm Ab Db Ebm F Bbm Bbm', mel:'D#6 - - A#5 - - F#5 - | C#6 - - A#5 - - F5 - | C6 - - G#5 - - D#5 - | F5 - G#5 - C#6 - - - | F#5 - A#5 - D#6 - F#6 - | F6 - C6 - A5 - F5 - | A#5 . . C#6 F6 . . . | A#5 . . . - - - -'}}, []);
  M.addArea('r_kitchen', {n:'Nightmare Kitchen', bpm:138, lead:'square', arpW:'triangle', bassW:'triangle', arp:'off', bass:'walk', drums:'k.s.k.ss', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'C C G G', mel:'C5 E5 G5 E5 C5 E5 G5 C6 | B5 G5 E5 G5 B5 . . . | D5 F5 G5 B5 D6 B5 G5 F5 | E5 . G5 . C6 . - -'},
    A:{ch:'C F C G C F G C', mel:'E5 . G5 C6 . E6 . C6 | A5 . C6 F6 . A5 . . | G5 . C6 E6 . G6 . E6 | D6 . B5 . G5 . . . | E5 . G5 C6 . E6 . G6 | F6 . C6 A5 . F5 . . | G5 B5 D6 F6 . D6 B5 . | C6 . . . - - G5 .'},
    B:{ch:'Am E Am Dm G C G G', mel:'A5 . C6 . E6 . C6 . | B5 . G#5 . E5 . G#5 . | A5 . E6 . A6 . E6 . | F6 . D6 . A5 . . . | G5 . B5 . D6 . G6 . | E6 . . C6 G5 . . . | D6 . B5 G5 . B5 D6 . | G6 . . . - - - -'},
    C:{ch:'F C Dm Am F G C C', mel:'A5 A5 . C6 F6 . . . | G5 G5 . C6 E6 . . . | F5 F5 . A5 D6 . . . | E5 E5 . A5 C6 . . . | F5 A5 . C6 . F6 . A6 | G6 . D6 . B5 . G5 . | C6 . E6 . G6 . . . | C6 . . . - - - -'}}, []);
  M.addArea('r_temple', {n:'The Sunken Ice Temple', bpm:96, beats:6, lead:'sine', arpW:'sine', bassW:'sine', arp:'waltz', bass:'waltz', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'Em Em C B', mel:'E5 . . G5 . B5 | E6 . . . B5 . | C6 . . G5 . E5 | D#5 . . F#5 . .'},
    A:{ch:'Em C G D Em Am B Em', mel:'B5 . . E6 . G6 | E6 . . C6 . G5 | D6 . . B5 . G5 | A5 . . F#5 . D5 | E5 . G5 B5 . E6 | C6 . . A5 . E5 | F#5 . . B5 . D#6 | E6 . . . - -'},
    B:{ch:'G D Am Em C G B B', mel:'G6 . . D6 . B5 | F#6 . . D6 . A5 | E6 . . C6 . A5 | B5 . . G5 . E5 | E5 . G5 C6 . E6 | D6 . . B5 . G5 | F#5 . B5 D#6 . . | B5 . . . - -'},
    C:{ch:'Am Em D G Am B Em Em', mel:'C6 . . A5 . E5 | B5 . . G5 . E5 | A5 . . F#5 . D5 | G5 . B5 D6 . . | E6 . . C6 . A5 | D#6 . . B5 . F#5 | G5 . . B5 . E6 | E5 . . . - -'}}, []);
  M.addArea('r_hollow', {n:'Gecko’s Hollow', bpm:96, swing:.1, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'off', bass:'funk', drums:'k..hk.h.', echo:.25, form:['I','A','A','B','A','C','A'],
    I:{ch:'Am Am Dm E', mel:'A4 . C5 . E5 . G#5 . | A5 . . . E5 . C5 . | D5 . F5 . A5 . D6 . | B5 . . . G#5 . E5 .'},
    A:{ch:'Am E Am Dm Am F E Am', mel:'E5 . . A5 . . C6 B5 | G#5 . . B5 . . E6 D6 | C6 . . A5 . . E5 . | F5 . . A5 D6 . . . | E6 . . C6 . . A5 G#5 | A5 . . C6 . . F6 . | E6 . . D6 . . B5 . | A5 . . . - - E5 .'},
    B:{ch:'F C G Am Dm Am E E', mel:'A5 . F5 . C6 . A5 . | G5 . E5 . C6 . G5 . | B5 . G5 . D6 . B5 . | C6 . . . E6 . . . | F6 . D6 . A5 . F5 . | E6 . C6 . A5 . E5 . | G#5 . . B5 . . D6 . | E6 . . . - - - -'},
    C:{ch:'Dm G C F Dm E Am Am', mel:'D6 . . F6 . E6 D6 . | B5 . . D6 . C6 B5 . | G5 . . C6 . B5 G5 . | A5 . . C6 . F6 . . | F5 . . A5 . G5 F5 . | G#5 . . B5 . E6 . . | C6 . . A5 . E5 . . | A4 . . . - - - -'}}, []);
  // ---- batch 10: the last two raids, and the shared boss-fight and last-life music (both are chosen by WLMusic.flags and play in every game) ----
  M.addArea('r_clockwork', {n:'The Clockwork Glacier', bpm:120, lead:'square', arpW:'square', bassW:'triangle', arp:'arp', bass:'root8', drums:'h.hsh.hs', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Gm Gm D D', mel:'G5 - D5 - G5 - D5 - | A#5 - D5 - A#5 - D5 - | A5 - D5 - A5 - D5 - | F#5 - A5 - D6 - - -'},
    A:{ch:'Gm Eb Bb D Gm Cm D Gm', mel:'G5 - A#5 - D6 - A#5 - | G5 - A#5 - D#6 - A#5 - | F5 - A#5 - D6 - F6 - | F#6 - D6 - A5 - - - | G6 - D6 - A#5 - D6 - | G6 - D#6 - C6 - D#6 - | A5 - D6 - F#6 - A6 - | G6 . . . - - D6 -'},
    B:{ch:'Bb F Cm Gm Eb Bb D D', mel:'D6 D6 - F6 - D6 A#5 - | C6 C6 - F6 - C6 A5 - | D#6 D#6 - G6 - D#6 C6 - | D6 D6 - G6 - D6 A#5 - | A#5 A#5 - D#6 - G6 - - | F6 F6 - D6 - A#5 - - | A5 - C6 - D6 - F#6 - | D6 . . . - - - -'},
    C:{ch:'Cm Gm F Bb Cm D Gm Gm', mel:'C6 - G5 - D#5 - G5 - | D6 - A#5 - G5 - A#5 - | C6 - A5 - F5 - A5 - | D6 - A#5 - F5 - - - | D#6 - C6 - G5 - C6 - | F#6 - D6 - A5 - D6 - | G6 - - D6 - - A#5 - | G5 . . . - - - -'}}, []);
  M.addArea('r_void', {n:'The Void Rift', bpm:78, lead:'sine', arpW:'sine', bassW:'sine', arp:'pad', bass:'whole', drums:'', echo:.55, form:['I','A','A','B','A','C','A'],
    I:{ch:'Am Eb Am Eb', mel:'A5 . . . . . E6 . | D#6 . . . . . A#5 . | A5 . . . C6 . . . | G5 . . . . . D#5 .'},
    A:{ch:'Am Eb Gm Db Am Eb Db Am', mel:'E5 . . . A5 . . . | A#5 . . . . . G5 . | D5 . . . G5 . A#5 . | G#5 . . . . . F5 . | E5 . . A5 . . C6 . | D#6 . . . A#5 . . . | C#6 . . . G#5 . F5 . | E5 . . . . . - -'},
    B:{ch:'Gm Db Eb Am Gm Db Am Am', mel:'A#5 . . . D6 . . . | C#6 . . . . . G#5 . | G5 . . A#5 . . D#6 . | C6 . . . . . A5 . | D6 . . . A#5 . G5 . | F5 . . . G#5 . C#6 . | C6 . . . . . E5 . | A5 . . . . . - -'},
    C:{ch:'Eb Am Db Gm Eb Am Am Am', mel:'G6 . . . D#6 . . . | E6 . . . . . C6 . | F6 . . . C#6 . . . | D6 . . . . . A#5 . | A#5 . . G5 . . D#5 . | E5 . . . A5 . . . | C6 . . . . . . . | A4 . . . . . - -'}}, []);
  M.addArea('boss', {n:'Showdown', bpm:156, lead:'sawtooth', arpW:'square', bassW:'sawtooth', arp:'stab', bass:'root8', drums:'x.hSx.hS', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Em Em F Em', mel:'E5 E5 E5 - E5 E5 G5 - | E5 E5 E5 - B5 . A5 G5 | F5 F5 F5 - F5 F5 A5 - | E5 . G5 . B5 . E6 .'},
    A:{ch:'Em F Em D Em C B Em', mel:'E6 . B5 E6 . G6 F#6 E6 | F6 . C6 F6 . A6 G6 F6 | E6 . B5 E6 . G6 . B6 | A6 . F#6 . D6 . A5 . | E6 . B5 E6 . G6 F#6 E6 | E6 . C6 G5 . C6 E6 G6 | F#6 . D#6 . B5 . D#6 F#6 | E6 . . . E5 E5 E5 -'},
    B:{ch:'C D Em Em Am B Em Em', mel:'G6 . G6 E6 C6 . G5 . | A6 . A6 F#6 D6 . A5 . | B6 . . G6 E6 . B5 . | E6 G6 B6 G6 E6 . - - | A5 C6 E6 A6 . E6 C6 . | B5 D#6 F#6 B6 . F#6 D#6 . | E6 . G6 . B6 . . . | E6 . . . - - B5 .'},
    C:{ch:'G D Am Em F C B B', mel:'D6 . D6 B5 G5 . B5 D6 | D6 . D6 A5 F#5 . A5 D6 | C6 . C6 A5 E5 . A5 C6 | B5 . . . E6 . . . | A5 . C6 F6 . A6 . F6 | G6 . E6 C6 . G5 . C6 | B5 . D#6 . F#6 . A6 . | B6 . . . F#6 . D#6 .'}}, []);
  M.addArea('danger', {n:'Last Heart', bpm:168, lead:'square', arpW:'square', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'xhxSxhxS', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Fm Fm Db C', mel:'F5 G#5 C6 G#5 F5 G#5 C6 G#5 | F5 G#5 C6 G#5 F6 . . . | F5 G#5 C#6 G#5 F5 G#5 C#6 G#5 | E5 G5 C6 G5 E6 . . .'},
    A:{ch:'Fm Db Eb C Fm Db C Fm', mel:'C6 . . G#5 F5 . G#5 C6 | C#6 . . G#5 F5 . G#5 C#6 | D#6 . . A#5 G5 . A#5 D#6 | E6 . . . C6 . G5 . | F6 . . C6 G#5 . C6 F6 | G#6 . F6 . C#6 . G#5 . | G5 . A#5 . C6 . E6 . | F6 . . . - - C6 .'},
    B:{ch:'Ab Eb Bbm Fm Db Ab C C', mel:'D#6 . C6 . G#5 . C6 . | D#6 . A#5 . G5 . A#5 . | C#6 . A#5 . F5 . A#5 . | C6 . . . G#5 . F5 . | F6 . C#6 . G#5 . C#6 . | D#6 . C6 . G#5 . C6 . | E6 . . G5 . . C6 . | E6 . . . - - - -'},
    C:{ch:'Bbm Fm Eb Ab Bbm C Fm Fm', mel:'F6 . C#6 A#5 . F5 A#5 C#6 | C6 . G#5 F5 . C5 F5 G#5 | A#5 . G5 D#5 . G5 A#5 D#6 | C6 . D#6 . G#6 . . . | A#5 . C#6 F6 . C#6 . A#5 | G5 . C6 E6 . C6 . G5 | G#5 . C6 . F6 . C6 . | F5 . . . - - - -'}}, []);
  // ---- batch 11: Dumpling's theme (one tune, three intensities, as before) and the Gecko God ----
  const DUMP = {form:['I','A','A','B','A','C','A'],
    I:{ch:'Dm Dm Bb A', mel:'D5 . A5 . D5 . A5 . | D5 . A5 . F5 . D5 . | A#4 . F5 . A#4 . F5 . | A4 . C#5 . E5 . A5 .'},
    A:{ch:'Dm Bb Gm A Dm Bb A Dm', mel:'D6 . C#6 D6 . A5 F5 . | D6 . C#6 D6 . A#5 F5 . | G5 . A5 A#5 . D6 . A#5 | A5 . . C#6 E6 . . . | D6 . C#6 D6 . F6 A6 . | G6 . F6 D6 . A#5 . . | A5 . C#6 . E6 . C#6 . | D6 . . . - - A5 .'},
    B:{ch:'F C Gm Dm Bb F A A', mel:'F6 . . E6 F6 . C6 . | E6 . . D6 E6 . C6 . | D6 . . C6 D6 . A#5 . | A5 . D6 . F6 . . . | D6 . . C6 A#5 . F5 . | C6 . . A5 F5 . . . | E5 . A5 . C#6 . E6 . | A5 . . . - - - -'},
    C:{ch:'Gm Dm A Dm Gm Bb A A', mel:'A#5 . G5 . D5 . G5 A#5 | A5 . F5 . D5 . F5 A5 | G5 . E5 . C#5 . E5 G5 | F5 . . . D5 . . . | G5 . A#5 . D6 . G6 . | F6 . D6 . A#5 . . . | E6 . . C#6 A5 . E5 . | C#6 . . . E6 . . .'}};
  M.addArea('dump1', {...DUMP, n:'The Little King', bpm:128, lead:'square', arpW:'triangle', bassW:'square', arp:'arp', bass:'root8', drums:'k.h.s.h.', echo:.1}, []);
  M.addArea('dump2', {...DUMP, n:'The Little King, Louder', bpm:148, lead:'sawtooth', arpW:'square', bassW:'sawtooth', arp:'stab', bass:'root8', drums:'k.hsk.hs', echo:0}, []);
  M.addArea('dump3', {...DUMP, n:'The Little King, Loudest', bpm:170, lead:'sawtooth', arpW:'sawtooth', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'xhxSxhxS', echo:0}, []);
  M.addArea('godchoir', {n:'The Gecko God', bpm:84, lead:'sine', arpW:'triangle', bassW:'sine', arp:'pad', bass:'whole', drums:'k.......', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'Gm Gm Eb D', mel:'G5 . . . . . . . | A#5 . . . . . D6 . | D#6 . . . . . A#5 . | A5 . . . F#5 . . .'},
    A:{ch:'Gm Cm D Gm Eb Cm D Gm', mel:'D6 . . . A#5 . G5 . | C6 . . . D#6 . G6 . | F#6 . . . D6 . A5 . | A#5 . . . . . D6 . | D#6 . . . G6 . A#6 . | G6 . . . D#6 . C6 . | D6 . . F#6 . . A6 . | G6 . . . . . - -'},
    B:{ch:'Bb F Gm Eb Cm Gm D D', mel:'F6 . . . D6 . A#5 . | A5 . . . C6 . F6 . | D6 . . . A#5 . G5 . | G5 . . . A#5 . D#6 . | D#6 . . . C6 . G5 . | A#5 . . . D6 . G6 . | F#6 . . . . . D6 . | A5 . . . . . - -'},
    C:{ch:'Eb Bb Cm Gm Eb D Gm Gm', mel:'A#5 . . D#6 . . G6 . | F6 . . D6 . . A#5 . | G5 . . C6 . . D#6 . | D6 . . . . . A#5 . | G6 . . D#6 . . A#5 . | A6 . . F#6 . . D6 . | G6 . . . D6 . A#5 . | G5 . . . . . - -'}}, []);
  // ---- batch 12: Sugar Siege (it picks these three moods itself, no boss flag) and the shared story mood ----
  M.addArea('ss_build', {n:'Blueprints and Frosting', bpm:100, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'arp', bass:'walk', drums:'..h...h.', echo:.2, form:['I','A','A','B','A','C','A'],
    I:{ch:'D A G A', mel:'F#5 . A5 . D6 . A5 . | E5 . A5 . C#6 . A5 . | D5 . G5 . B5 . G5 . | E5 . . A5 C#6 . . .'},
    A:{ch:'D Bm G A D F#m G D', mel:'A5 . . F#5 D5 . F#5 A5 | B5 . . F#5 D5 . . . | B5 . . G5 D5 . G5 B5 | C#6 . . A5 E5 . . . | D6 . . A5 F#5 . A5 D6 | C#6 . . A5 F#5 . . . | B5 . D6 . G5 . B5 . | A5 . . . - - D5 .'},
    B:{ch:'G D Em Bm G A D D', mel:'G5 B5 D6 . . B5 . G5 | F#5 A5 D6 . . A5 . F#5 | E5 G5 B5 . . G5 . E5 | F#5 . . B5 D6 . . . | G5 B5 D6 . . G6 . D6 | E6 . C#6 . A5 . E5 . | F#5 . A5 . D6 . . . | D6 . . . - - - -'},
    C:{ch:'Bm F#m G D Em A A A', mel:'D6 . . . B5 . F#5 . | C#6 . . . A5 . F#5 . | B5 . . . G5 . D5 . | A5 . . F#5 . . D5 . | G5 . . B5 . . E6 . | E6 . . C#6 . . A5 . | C#6 . E6 . A6 . . . | E6 . . . - - - -'}}, []);
  M.addArea('ss_battle', {n:'Hold the Gumdrop Line', bpm:140, lead:'square', arpW:'square', bassW:'sawtooth', arp:'stab', bass:'root8', drums:'k.kSk.kS', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Cm Cm Bb G', mel:'C5 . G5 . C5 . G5 G5 | C5 . G5 . D#5 . G5 . | A#4 . F5 . A#4 . F5 F5 | G5 . B5 . D6 . . .'},
    A:{ch:'Cm Ab Bb Cm Cm Fm G Cm', mel:'G5 . G5 . C6 . . D#6 | D#6 . C6 . G#5 . . . | F5 . F5 . A#5 . . D6 | D#6 . . D6 C6 . . . | G5 . G5 . C6 . . G6 | F6 . D#6 . C6 . G#5 . | G5 . B5 . D6 . F6 . | D#6 . C6 . - - G5 .'},
    B:{ch:'Eb Bb Fm Cm Ab Eb G G', mel:'A#5 . . D#6 G6 . . . | F6 . . D6 A#5 . . . | G#5 . . C6 F6 . . . | D#6 . . C6 G5 . . . | G#5 . C6 . D#6 . G#6 . | G6 . . D#6 A#5 . . . | B5 . . D6 G6 . . . | D6 . . . - - - -'},
    C:{ch:'Fm Cm Bb Eb Fm G Cm Cm', mel:'C6 . C6 G#5 F5 . . G#5 | C6 . C6 G5 D#5 . . G5 | A#5 . A#5 F5 D5 . . F5 | G5 . A#5 . D#6 . . . | G#5 . G#5 C6 F6 . . C6 | B5 . B5 D6 G6 . . D6 | D#6 . . C6 . . G5 . | C5 . . . - - - -'}}, []);
  M.addArea('ss_boss', {n:'The Last Slice', bpm:160, lead:'sawtooth', arpW:'square', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'xhxSxhxS', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'Am Am F E', mel:'A5 . E5 A5 . C6 . A5 | A5 . E5 A5 . E6 . . | A5 . F5 A5 . C6 . A5 | G#5 . B5 . E6 . . .'},
    A:{ch:'Am F G E Am Dm E Am', mel:'E6 . . C6 A5 . . E6 | F6 . . C6 A5 . . . | D6 . . B5 G5 . . D6 | E6 . . . G#5 . B5 . | E6 . . C6 A5 . . A6 | F6 . . D6 A5 . . . | G#5 B5 E6 . D6 . B5 . | A5 . . . - - E5 .'},
    B:{ch:'C G Dm Am F C E E', mel:'G6 . E6 . C6 . . . | G6 . D6 . B5 . . . | F6 . D6 . A5 . . . | E6 . C6 . A5 . . . | A5 C6 F6 . . . C6 . | G5 C6 E6 . . . C6 . | G#5 B5 E6 . G#6 . . . | E6 . . . - - - -'},
    C:{ch:'Dm Am G C Dm E Am Am', mel:'A5 . D6 . F6 . D6 . | A5 . C6 . E6 . C6 . | G5 . B5 . D6 . B5 . | G5 . C6 . E6 . . . | F6 . . D6 . . A5 . | G#5 . . B5 . . E6 . | C6 . A5 . E5 . A5 . | A5 . . . - - - -'}}, []);
  M.addArea('story', {n:'A Quiet Page', bpm:72, lead:'triangle', arpW:'sine', bassW:'sine', arp:'pad', bass:'whole', drums:'', echo:.4, form:['I','A','A','B','A','C','A'],
    I:{ch:'Dm Dm Bb C', mel:'A5 . . . . . F5 . | D5 . . . . . . . | D5 . . . F5 . A#5 . | G5 . . . E5 . . .'},
    A:{ch:'Dm Bb F C Dm Gm C F', mel:'F5 . . A5 . . D6 . | D6 . . . A#5 . F5 . | A5 . . . C6 . . . | G5 . . . . . E5 . | F5 . . A5 . . D6 . | A#5 . . . G5 . D5 . | E5 . . G5 . . C6 . | A5 . . . . . - -'},
    B:{ch:'F C Dm Am Bb F C C', mel:'C6 . . . A5 . . . | G5 . . . C6 . E6 . | D6 . . . A5 . F5 . | E5 . . . . . A5 . | A#5 . . . D6 . F6 . | C6 . . . A5 . F5 . | G5 . . . . . C6 . | E5 . . . . . - -'},
    C:{ch:'Gm Dm Bb F Gm Am Dm Dm', mel:'D6 . . A#5 . . G5 . | A5 . . . . . F5 . | F5 . . A#5 . . D6 . | C6 . . . . . A5 . | G5 . . A#5 . . D6 . | E6 . . . C6 . A5 . | A5 . . . F5 . . . | D5 . . . . . - -'}}, []);
  // ---- batch 13: the arcade zones. 'floor' is the arcade floor itself; 'action', 'puzzle' and 'space' are shared by the arcade cabinets (MUSIC_MOOD in the html) ----
  M.addArea('floor', {n:'Wilderland Arcade', bpm:112, lead:'square', arpW:'triangle', bassW:'triangle', arp:'arp', bass:'walk', drums:'k.h.s.h.', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'C F G G', mel:'G5 . C6 . E6 . C6 . | A5 . C6 . F6 . C6 . | B5 . D6 . G6 . D6 . | G6 . F6 . D6 . B5 .'},
    A:{ch:'C Am F G C Em F C', mel:'E6 . E6 D6 C6 . G5 . | A5 . C6 . E6 . . C6 | A5 . A5 C6 F6 . E6 D6 | D6 . . B5 G5 . . . | E6 . E6 D6 C6 . E6 G6 | G6 . . E6 B5 . . . | A5 . C6 F6 . E6 D6 . | C6 . . . - - G5 .'},
    B:{ch:'F G Em Am Dm G C C', mel:'F6 . . A6 . F6 C6 . | G6 . . B6 . G6 D6 . | E6 . . G6 . E6 B5 . | C6 . E6 . A6 . . . | D6 . . F6 . D6 A5 . | B5 . . D6 . G6 F6 . | E6 . C6 . G5 . C6 . | C6 . . . - - - -'},
    C:{ch:'Am Em F C Dm Am G G', mel:'C6 . . A5 E6 . . C6 | B5 . . G5 E6 . . B5 | A5 . . F5 C6 . . A5 | G5 . C6 . E6 . . . | F6 . . D6 A6 . . F6 | E6 . . C6 A6 . . E6 | D6 . B5 . G5 . B5 D6 | G6 . . . - - - -'}}, []);
  M.addArea('action', {n:'Go Go Go', bpm:138, lead:'square', arpW:'square', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'k.hsk.hs', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'F#m F#m D E', mel:'F#5 . C#6 . F#5 . C#6 . | F#5 . C#6 . A5 . C#6 . | D5 . A5 . D5 . A5 . | E5 . G#5 . B5 . E6 .'},
    A:{ch:'F#m D A E F#m D C# F#m', mel:'C#6 . C#6 . F#6 . E6 C#6 | D6 . . A5 F#5 . A5 . | C#6 . C#6 . E6 . A6 . | G#6 . . E6 B5 . . . | C#6 . C#6 . F#6 . A6 G#6 | F#6 . . D6 A5 . D6 . | F6 . . C#6 G#5 . C#6 . | F#6 . . . - - C#6 .'},
    B:{ch:'A E Bm F#m D A C# C#', mel:'A6 . E6 . C#6 . E6 . | G#6 . E6 . B5 . E6 . | F#6 . D6 . B5 . D6 . | C#6 . . . A5 . F#5 . | D6 . F#6 . A6 . F#6 . | C#6 . E6 . A6 . E6 . | C#6 . F6 . G#6 . . . | F6 . . . - - - -'},
    C:{ch:'Bm F#m E A Bm C# F#m F#m', mel:'D6 D6 . B5 . F#5 B5 . | C#6 C#6 . A5 . F#5 A5 . | B5 B5 . G#5 . E5 G#5 . | A5 . C#6 . E6 . . . | D6 D6 . F#6 . B6 F#6 . | F6 F6 . C#6 . G#5 C#6 . | F#6 . . C#6 A5 . F#5 . | F#5 . . . - - - -'}}, []);
  M.addArea('puzzle', {n:'Think It Through', bpm:90, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'off', bass:'whole', drums:'', echo:.25, form:['I','A','A','B','A','C','A'],
    I:{ch:'Bb Eb Bb F', mel:'D5 . F5 . A#5 . . . | D#5 . G5 . A#5 . . . | D5 . F5 . A#5 . D6 . | C6 . . . A5 . . .'},
    A:{ch:'Bb Gm Eb F Bb Dm Eb Bb', mel:'A#5 . . . D6 . C6 A#5 | G5 . . . A#5 . . . | G5 . . . C6 . A#5 G5 | F5 . . . A5 . . . | A#5 . . . D6 . F6 D6 | A5 . . . F5 . . . | G5 . A#5 . D#6 . D6 . | A#5 . . . . . - -'},
    B:{ch:'Eb F Dm Gm Cm F Bb Bb', mel:'D#6 . . A#5 G5 . . . | C6 . . A5 F5 . . . | D6 . . A5 F5 . . . | A#5 . . G5 D5 . . . | C6 . . G5 D#5 . G5 . | A5 . . F5 C5 . F5 . | A#5 . . . D6 . . . | F6 . . . . . - -'},
    C:{ch:'Gm Dm Eb Bb Cm Gm F F', mel:'G5 A#5 D6 . . . A#5 . | F5 A5 D6 . . . A5 . | D#5 G5 A#5 . . . G5 . | D5 F5 A#5 . . . . . | C6 . D#6 . G6 . D#6 . | A#5 . D6 . G6 . D6 . | A5 . C6 . F6 . . . | C6 . . . . . - -'}}, []);
  M.addArea('space', {n:'Out Past the Moon', bpm:118, lead:'sawtooth', arpW:'sine', bassW:'sine', arp:'arp', bass:'root8', drums:'k...k.h.', echo:.35, form:['I','A','A','B','A','C','A'],
    I:{ch:'Ab Ab Db Eb', mel:'G#5 . . D#6 . . C6 . | G#5 . . D#6 . . G#6 . | C#6 . . F6 . . G#6 . | G6 . . D#6 . . A#5 .'},
    A:{ch:'Ab Fm Db Eb Ab Cm Db Ab', mel:'C6 . D#6 . G#6 . . G6 | F6 . . C6 G#5 . . . | F6 . G#6 . C#6 . . F6 | D#6 . . A#5 G5 . . . | C6 . D#6 . G#6 . . C6 | D#6 . . G6 C6 . . . | C#6 . F6 . G#6 . F6 . | D#6 . . . - - G#5 .'},
    B:{ch:'Db Eb Cm Fm Bbm Eb Ab Ab', mel:'G#6 . . F6 . . C#6 . | G6 . . D#6 . . A#5 . | D#6 . . C6 . . G5 . | G#5 . C6 . F6 . . . | F6 . . C#6 . . A#5 . | D#6 . . A#5 . . G5 . | G#5 . . C6 D#6 . . . | G#6 . . . - - - -'},
    C:{ch:'Fm Cm Db Ab Bbm Fm Eb Eb', mel:'F5 . C6 . F6 . C6 . | D#5 . C6 . D#6 . C6 . | C#5 . G#5 . C#6 . G#5 . | C5 . G#5 . C6 . . . | A#5 . C#6 . F6 . A#6 . | G#6 . F6 . C6 . . . | G6 . . D#6 . . A#5 . | D#6 . . . - - - -'}}, []);
  // ---- batch 14: the last two arcade zones ----
  M.addArea('mines', {n:'Down the Shaft', bpm:100, lead:'triangle', arpW:'triangle', bassW:'sawtooth', arp:'arp', bass:'walk', drums:'k..hk.h.', echo:.25, form:['I','A','A','B','A','C','A'],
    I:{ch:'Em Em C D', mel:'E5 . B5 . G5 . B5 . | E5 . B5 . G5 . E6 . | C5 . G5 . E5 . G5 . | D5 . A5 . F#5 . . .'},
    A:{ch:'Em G D Em C G Bm Em', mel:'G5 . . E5 G5 . B5 . | D6 . . B5 G5 . . . | A5 . . F#5 A5 . D6 . | B5 . . . G5 . E5 . | E6 . . C6 G5 . C6 . | D6 . . B5 G5 . D5 . | F#5 . B5 . D6 . F#6 . | E6 . . . - - B5 .'},
    B:{ch:'C D G Em Am D Em Em', mel:'E6 . G6 . E6 . C6 . | F#6 . A6 . F#6 . D6 . | G6 . . D6 B5 . G5 . | B5 . E6 . G6 . . . | C6 . E6 . A6 . E6 . | D6 . F#6 . A6 . F#6 . | G6 . . E6 B5 . . . | E6 . . . - - - -'},
    C:{ch:'Am Em D G Am Bm Em Em', mel:'A5 . . C6 . . E6 . | G5 . . B5 . . E6 . | F#5 . . A5 . . D6 . | G5 . B5 . D6 . . . | C6 . . A5 . . E5 . | D6 . . B5 . . F#5 . | G5 . . B5 E6 . . . | E5 . . . - - - -'}}, []);
  M.addArea('calm', {n:'Warm Afternoon', bpm:84, lead:'sine', arpW:'sine', bassW:'triangle', arp:'arp', bass:'whole', drums:'', echo:.3, form:['I','A','A','B','A','C','A'],
    I:{ch:'A D A E', mel:'C#6 . . . A5 . E5 . | D6 . . . A5 . F#5 . | C#6 . . . A5 . C#6 . | B5 . . . G#5 . . .'},
    A:{ch:'A F#m D E A C#m D A', mel:'E5 . A5 . C#6 . . . | C#6 . . A5 F#5 . . . | F#5 . A5 . D6 . . . | B5 . . . G#5 . E5 . | E5 . A5 . C#6 . E6 . | E6 . . C#6 G#5 . . . | F#5 . . A5 D6 . C#6 B5 | A5 . . . . . - -'},
    B:{ch:'D E C#m F#m Bm E A A', mel:'F#6 . . . D6 . A5 . | E6 . . . B5 . G#5 . | E6 . . . C#6 . G#5 . | A5 . . . C#6 . . . | D6 . . . B5 . F#5 . | B5 . . . G#5 . E5 . | A5 . C#6 . E6 . . . | A5 . . . . . - -'},
    C:{ch:'F#m C#m D A Bm F#m E E', mel:'A5 . . . C#6 . F#6 . | G#5 . . . C#6 . E6 . | F#5 . . . A5 . D6 . | C#6 . . . . . A5 . | B5 . . . D6 . F#6 . | C#6 . . . A5 . F#5 . | G#5 . . B5 . . E6 . | B5 . . . . . - -'}}, []);
  // ---- Frontier realms get tunes of their own (snow-frontier.js names the mood per realm). Realms not listed here still borrow an outer region's tune. ----
  M.addArea('fr_glacier', {n:'Shattered Glacier Expanse', bpm:108, beats:6, lead:'sawtooth', arpW:'sine', bassW:'sawtooth', arp:'waltz', bass:'waltz', drums:'k.....', echo:.4, form:['I','A','A','B','A','C','A'],
    I:{ch:'Cm Cm Ab G', mel:'G5 . . C6 . . | D#6 . . . D6 . | C6 . . G#5 . . | G5 . . B5 . .'},
    A:{ch:'Cm Ab Eb Bb Cm Fm G Cm', mel:'C6 . D6 D#6 . G6 | D#6 . . C6 . G#5 | A#5 . . G5 . D#5 | F5 . . D5 . A#4 | C5 . D#5 G5 . C6 | G#5 . . F5 . C5 | D5 . . G5 . B5 | C6 . . . - -'},
    B:{ch:'Eb Bb Fm Cm Ab Eb G G', mel:'G6 . . D#6 . A#5 | F6 . . D6 . A#5 | G#5 . C6 F6 . . | D#6 . . C6 . G5 | C6 . . G#5 . D#5 | A#5 . . G5 . D#5 | G5 . B5 D6 . . | G6 . . . - -'},
    C:{ch:'Fm Cm Bb Eb Fm G Cm Cm', mel:'G#5 . . C6 . F6 | D#6 . . C6 . G5 | D6 . . A#5 . F5 | G5 . . A#5 . D#6 | C6 . . G#5 . F5 | B5 . . D6 . G6 | D#6 . . C6 . G5 | C5 . . . - -'}}, []);
  M.addArea('fr_fjords', {n:'Drowned Fjords', bpm:78, lead:'sine', arpW:'triangle', bassW:'sine', arp:'pad', bass:'whole', drums:'', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'D C G D', mel:'A5 . . . . . F#5 . | G5 . . . . . E5 . | D5 . . . G5 . B5 . | A5 . . . . . - -'},
    A:{ch:'D C G D Am C G D', mel:'F#5 . . A5 . . D6 . | E6 . . . C6 . G5 . | B5 . . . D6 . . . | A5 . . . . . F#5 . | E5 . . A5 . . C6 . | E6 . . . C6 . G5 . | B5 . . G5 . . D6 . | D6 . . . . . - -'},
    B:{ch:'G D Em C G Am D D', mel:'D6 . . . B5 . . G5 | A5 . . . . . F#5 . | G5 . . . B5 . . E6 | E6 . . . . . C6 . | B5 . . . D6 . . G6 | E6 . . . . . C6 . | A5 . . . D6 . . . | F#6 . . . . . - -'},
    C:{ch:'Am Em C G Am C D D', mel:'C6 . . . . . A5 . | B5 . . . . . G5 . | G5 . . . C6 . E6 . | D6 . . . . . B5 . | A5 . . . C6 . E6 . | G6 . . . E6 . C6 . | F#6 . . . . . D6 . | A5 . . . . . - -'}}, []);
  M.addArea('fr_aurora', {n:'Aurora Highlands', bpm:96, lead:'sine', arpW:'triangle', bassW:'triangle', arp:'arp', bass:'whole', drums:'....h...', echo:.45, form:['I','A','A','B','A','C','A'],
    I:{ch:'Db Gb Db Ab', mel:'G#5 . C#6 . F6 . . . | A#5 . C#6 . F#6 . . . | G#5 . C#6 . F6 . G#6 . | D#6 . . . C6 . . .'},
    A:{ch:'Db Bbm Gb Ab Db Fm Gb Db', mel:'F6 . . D#6 C#6 . . G#5 | A#5 . . C#6 F6 . . . | F#6 . . F6 D#6 . . A#5 | C6 . . D#6 G#6 . . . | F6 . . D#6 C#6 . . F6 | G#6 . . F6 C6 . . . | A#5 . C#6 . F#6 . D#6 . | C#6 . . . . . - -'},
    B:{ch:'Gb Ab Fm Bbm Ebm Ab Db Db', mel:'C#6 . F#6 . A#6 . . F#6 | C6 . D#6 . G#6 . . D#6 | C6 . F6 . G#6 . . C6 | A#5 . . C#6 F6 . . . | A#5 . D#6 . F#6 . . A#6 | G#6 . . D#6 C6 . . . | F6 . . G#6 . . C#6 . | F6 . . . . . - -'},
    C:{ch:'Bbm Fm Gb Db Ebm Bbm Ab Ab', mel:'C#6 . . . . . A#5 F5 | C6 . . . . . G#5 F5 | A#5 . . . . . F#5 C#5 | F5 . . G#5 C#6 . . . | F#6 . . . . . D#6 A#5 | F6 . . . . . C#6 A#5 | C6 . . D#6 . . G#6 . | D#6 . . . . . - -'}}, []);
  M.addArea('fr_badlands', {n:'Frostfire Badlands', bpm:116, lead:'sawtooth', arpW:'triangle', bassW:'sawtooth', arp:'stab', bass:'funk', drums:'x..kx.s.', echo:.1, form:['I','A','A','B','A','C','A'],
    I:{ch:'C#m C#m A G#', mel:'C#5 . . G#5 - C#5 E5 - | C#5 . . G#5 - C#6 . . | A4 . . E5 - A4 C#5 - | G#4 . C5 . D#5 . G#5 .'},
    A:{ch:'C#m A B G# C#m F#m G# C#m', mel:'G#5 . . E5 - C#5 E5 G#5 | A5 . . E5 - C#5 . . | B5 . . F#5 - D#5 F#5 B5 | C6 . . G#5 - D#5 . . | C#6 . . G#5 - E5 G#5 C#6 | A5 . . F#5 - C#5 . . | G#5 . C6 . D#6 . C6 . | C#6 . . . - - G#5 -'},
    B:{ch:'E B F#m C#m A E G# G#', mel:'B5 . G#5 . E5 . G#5 B5 | B5 . F#5 . D#5 . F#5 B5 | A5 . F#5 . C#5 . F#5 A5 | G#5 . . . E5 . C#5 . | E6 . C#6 . A5 . C#6 E6 | E6 . B5 . G#5 . . . | D#6 . . C6 G#5 . . . | D#6 . . . - - - -'},
    C:{ch:'F#m C#m B E F#m G# C#m C#m', mel:'F#5 . . . A5 C#6 . . | E5 . . . G#5 C#6 . . | D#5 . . . F#5 B5 . . | E5 . G#5 . B5 . . . | A5 . . . C#6 F#6 . . | G#5 . . . C6 D#6 . . | E6 . . C#6 . . G#5 . | C#5 . . . - - - -'}}, []);
  M.addArea('fr_reaches', {n:'Evergreen Reaches', bpm:138, beats:6, lead:'triangle', arpW:'triangle', bassW:'triangle', arp:'waltz', bass:'waltz', drums:'k..h..', echo:.2, form:['I','A','A','B','A','C','A'],
    I:{ch:'F F Bb C', mel:'A5 . . C6 . . | F6 . . C6 . A5 | A#5 . . D6 . . | C6 . . . G5 .'},
    A:{ch:'F Dm Bb C F Am Bb F', mel:'C6 . A5 F5 . A5 | D6 . A5 F5 . . | D6 . A#5 F5 . A#5 | E6 . C6 G5 . . | F6 . C6 A5 . C6 | E6 . C6 A5 . . | D6 . F6 A#5 . D6 | C6 . . . - -'},
    B:{ch:'Dm Am Bb F Gm C F F', mel:'A5 D6 F6 . D6 . | A5 C6 E6 . C6 . | A#5 D6 F6 . . D6 | C6 . . A5 . . | G5 A#5 D6 . A#5 . | G5 C6 E6 . . C6 | F6 . . C6 . A5 | F5 . . . - -'},
    C:{ch:'Bb F Gm Dm Bb C C C', mel:'F6 . . D6 . A#5 | C6 . . A5 . F5 | A#5 . . G5 . D5 | F5 . A5 D6 . . | D6 . . F6 . A#6 | G6 . . E6 . C6 | E6 . G6 . E6 . | C6 . . . - -'}}, []);
  M.addArea('fr_tundra', {n:'Silent Tundra', bpm:64, lead:'sine', arpW:'sine', bassW:'sine', arp:'', bass:'whole', drums:'', echo:.55, form:['I','A','A','B','A','C','A'],
    I:{ch:'Eb Eb Ab Bb', mel:'A#5 . . . . . . . | - - - - G5 . . . | G#5 . . . . . . . | - - - - F5 . . .'},
    A:{ch:'Eb Cm Ab Bb Eb Gm Ab Eb', mel:'G5 . . . . . A#5 . | - - - - D#6 . . . | C6 . . . . . G#5 . | - - - - F5 . . . | G5 . . . . . D#6 . | - - - - D6 . A#5 . | C6 . . . . . G#5 . | G5 . . . . . - -'},
    B:{ch:'Ab Bb Gm Cm Fm Bb Eb Eb', mel:'D#6 . . . C6 . . . | - - D6 . . . A#5 . | - - - - G5 . . . | D#5 . . . . . G5 . | G#5 . . . C6 . . . | - - A#5 . . . F5 . | G5 . . . . . . . | - - - - A#5 . . .'},
    C:{ch:'Cm Gm Ab Eb Fm Cm Bb Bb', mel:'- - G5 . . . C6 . | D6 . . . . . - - | - - D#6 . . . C6 . | A#5 . . . . . - - | - - C6 . . . G#5 . | G5 . . . . . D#5 . | F5 . . . . . A#5 . | D6 . . . . . - -'}}, []);
  M.addArea('fr_oldk', {n:'The Old Kingdoms', bpm:68, lead:'triangle', arpW:'sine', bassW:'sawtooth', arp:'pad', bass:'whole', drums:'k.......', echo:.45, form:['I','A','A','B','A','C','A'],
    I:{ch:'Am Am Bb Am', mel:'E5 . . . . . A4 . | C5 . . . . . E5 . | F5 . . . D5 . A#4 . | A4 . . . . . - -'},
    A:{ch:'Am Bb Am Dm Am Gm Bb Am', mel:'A5 . . . E5 . . C5 | D5 . . . F5 . A#5 . | A5 . . . . . E5 . | F5 . . . D5 . A4 . | C5 . . E5 . . A5 . | A#5 . . . G5 . D5 . | F5 . . . . . D5 . | E5 . . . . . - -'},
    B:{ch:'Dm Am Gm Dm Bb Am Bb Am', mel:'D6 . . . A5 . F5 . | E5 . . . . . C6 . | A#5 . . . G5 . D5 . | F5 . . . . . A5 . | A#5 . . D6 . . F6 . | E6 . . . C6 . A5 . | A#5 . . . . . D5 . | E5 . . . . . - -'},
    C:{ch:'Gm Dm Am Am Gm Bb Am Am', mel:'G5 . . A#5 . . D6 . | A5 . . . . . F5 . | E5 . . A5 . . C6 . | B5 . . . . . E5 . | D5 . . G5 . . A#5 . | D6 . . . A#5 . F5 . | E5 . . C5 . . A4 . | A4 . . . . . - -'}}, []);
  M.addArea('fr_starfall', {n:'Starfall Wastes', bpm:104, lead:'sine', arpW:'sine', bassW:'triangle', arp:'arp', bass:'whole', drums:'..h..h..', echo:.5, form:['I','A','A','B','A','C','A'],
    I:{ch:'E C D E', mel:'B5 . E6 . G#6 . E6 . | C6 . E6 . G6 . E6 . | D6 . F#6 . A6 . F#6 . | E6 . . . B5 . . .'},
    A:{ch:'E C D E E C D E', mel:'G#6 . . E6 - - B5 . | G6 . . E6 - - C6 . | F#6 . . D6 - - A5 . | G#5 . B5 . E6 . . . | B6 . . G#6 - - E6 . | C6 . E6 . G6 . . . | A6 . . F#6 - - D6 . | E6 . . . - - B5 .'},
    B:{ch:'Am C G D Am C E E', mel:'E6 - C6 - A5 - C6 - | E6 - C6 - G5 - C6 - | D6 - B5 - G5 - B5 - | D6 - A5 - F#5 - A5 - | A5 - C6 - E6 - A6 - | G6 - E6 - C6 - - - | G#5 . . B5 . . E6 . | G#6 . . . - - - -'},
    C:{ch:'C D E E C D E E', mel:'G5 . . C6 . . E6 . | A5 . . D6 . . F#6 . | G#5 . . B5 . . E6 . | G#6 . . . . . - - | E6 . . C6 . . G5 . | F#6 . . D6 . . A5 . | G#6 . . E6 . . B5 . | E5 . . . . . - -'}}, []);
  // ---- boss families (snow-boss-tunes.js picks these for Loki and Chao Chao) ----
  M.addArea('boss_loki', {n:'The Great and Powerful Loki', bpm:160, lead:'square', arpW:'square', bassW:'sawtooth', arp:'off', bass:'walk', drums:'x.s.x.sS', echo:0, form:['I','A','A','B','A','C','A'],
    I:{ch:'G G D D', mel:'G5 A5 B5 C6 D6 . B5 . | G5 A5 B5 C6 D6 . G6 . | F#5 G5 A5 B5 C6 . A5 . | D6 . C#6 . D6 . - -'},
    A:{ch:'G Em C D G Em D G', mel:'B5 . D6 . G6 . F#6 G6 | E6 . . B5 G5 . . . | E6 . G6 . C6 . B5 C6 | D6 . . A5 F#5 . . . | B5 . D6 . G6 . A6 B6 | G6 . . E6 B5 . . . | A5 B5 C6 D6 E6 F#6 . . | G6 . . . - - D6 .'},
    B:{ch:'C D Bm Em Am D G G', mel:'E6 E6 . C6 . G5 C6 E6 | F#6 F#6 . D6 . A5 D6 F#6 | D6 D6 . B5 . F#5 B5 D6 | E6 . G6 . B6 . . . | C6 C6 . A5 . E5 A5 C6 | D6 . C6 . A5 . F#5 . | G5 B5 D6 G6 . . D6 . | G6 . . . - - - -'},
    C:{ch:'Em B Em Am D G B B', mel:'E6 . B5 . G5 . B5 . | D#6 . B5 . F#5 . B5 . | E6 . G6 . B6 . G6 . | A6 . . E6 C6 . . . | F#6 . D6 . A5 . D6 . | G6 . D6 . B5 . . . | B5 . D#6 . F#6 . A6 . | B6 . . . - - B5 .'}}, []);
  M.addArea('boss_chao', {n:'The Fallen', bpm:132, lead:'sawtooth', arpW:'sine', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'k..hk.hS', echo:.3, form:['I','A','A','B','A','C','A'],
    I:{ch:'Ebm Ebm B Bbm', mel:'D#5 . . . A#5 . . . | F#5 . . . D#5 . . . | B4 . . . F#5 . D#5 . | F5 . . . A#4 . . .'},
    A:{ch:'Ebm B Abm Bbm Ebm B Bbm Ebm', mel:'A#5 . . F#5 D#5 . . F5 | F#5 . . D#5 B4 . . . | G#5 . . B5 D#6 . . C#6 | A#5 . . F5 C#5 . . . | A#5 . . D#6 F#6 . . F6 | D#6 . . B5 F#5 . . . | F5 . A#5 . C#6 . F6 . | D#6 . . . - - A#5 .'},
    B:{ch:'Gb Db Abm Ebm B Gb Bbm Bbm', mel:'C#6 . A#5 . F#5 . . . | C#6 . G#5 . F5 . . . | B5 . G#5 . D#5 . . . | A#5 . F#5 . D#5 . . . | D#6 . B5 . F#5 . B5 . | C#6 . A#5 . F#5 . . . | F5 . . A#5 . . C#6 . | F6 . . . - - - -'},
    C:{ch:'Abm Ebm B Bbm Abm B Bbm Ebm', mel:'D#6 . . B5 . G#5 . . | D#6 . . A#5 . F#5 . . | D#6 . . B5 . F#5 . . | C#6 . . A#5 . F5 . . | B5 . . G#5 . D#5 . G#5 | B5 . . F#5 . D#5 . F#5 | A#5 . . F5 . C#5 . F5 | D#5 . . . - - - -'}}, []);
})();
