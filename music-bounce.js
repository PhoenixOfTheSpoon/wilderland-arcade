// MUSIC FOR BOUNCE UP: SKYWARD (music-bounce.js). Original tunes written note by note, in the same format as music-areas.js. Loaded only with Skyward.
// One token per eighth note: a note name, "." holds the last note, "-" is a rest, "|" is a bar line. ch = one chord per bar. A 4-bar intro, then A A B A C A (52 bars).
(() => {
  const M = window.WLMusic; if (!M || !M.addArea) return;
  M.addArea('sky_meadows', {n:'Treetop Hop', bpm:124, lead:'square', arpW:'triangle', bassW:'triangle', arp:'arp', bass:'root8', drums:'k.h.s.hh', echo:.12, form:['I','A','A','B','A','C','A'],
    I:{ch:'F Bb F C', mel:'F5 - A5 - C6 - A5 - | D6 - A#5 - F5 - A#5 - | C6 - A5 - F5 - C5 - | E5 - G5 - C6 . - -'},
    A:{ch:'F Dm Bb C F Am Bb F', mel:'C5 F5 - A5 - C6 A5 - | D6 - A5 - F5 D5 - - | D5 F5 - A#5 - D6 A#5 - | C6 - G5 - E5 . - - | C5 F5 - A5 - C6 F6 - | E6 - C6 - A5 E5 - - | D6 A#5 - F5 - D5 F5 - | F5 . . . - - C5 -'},
    B:{ch:'Bb C Am Dm Gm C F F', mel:'D6 . A#5 D6 F6 . D6 . | E6 . C6 E6 G6 . E6 . | C6 . A5 . E5 . A5 C6 | D6 . . A5 F5 . . . | A#5 . G5 A#5 D6 . A#5 . | G5 . C6 . E6 . G5 . | A5 . C6 F6 . . C6 . | F6 . . . - - - -'},
    C:{ch:'Dm Am Bb F Gm Dm C C', mel:'A5 . . D6 . . F6 . | E6 . . C6 . . A5 . | F5 . A#5 . D6 . F6 . | C6 . A5 . F5 . . . | G5 . . A#5 . . D6 . | F6 . D6 . A5 . . . | G5 . E5 . C5 . E5 . | G5 . . . - - C5 -'}}, []);
  M.addArea('sky_puffton', {n:'Puffton Afternoon', bpm:96, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'pad', bass:'walk', drums:'k...s..h', echo:.28, form:['I','A','A','B','A','C','A'],
    I:{ch:'D G D A', mel:'F#5 . . . A5 . . . | B5 . . . G5 . . . | A5 . . F#5 D5 . . . | E5 . . . - - A4 .'},
    A:{ch:'D Bm G A D F#m G D', mel:'A5 . F#5 . D5 . F#5 A5 | B5 . . . D6 . . . | G5 . B5 . G5 . E5 G5 | A5 . . . C#6 . . . | A5 . F#5 . D5 . F#5 A5 | C#6 . . A5 F#5 . . . | G5 . B5 . E6 . C#6 . | D6 . . . - - A5 .'},
    B:{ch:'G A F#m Bm Em A D D', mel:'B5 . D6 . G6 . . D6 | C#6 . E6 . A6 . . E6 | A5 . C#6 . F#6 . . C#6 | D6 . . B5 F#5 . . . | G5 . B5 . E6 . . B5 | A5 . C#6 . E6 . G6 . | F#6 . . D6 A5 . . . | D6 . . . - - - -'},
    C:{ch:'Bm F#m G D Em Bm A A', mel:'D6 . B5 . F#5 . . B5 | A5 . C#6 . . . F#5 . | G5 . D6 . B5 . . G5 | F#5 . . . A5 . D6 . | B5 . E5 . G5 . . E6 | D6 . . F#5 . . B5 . | C#6 . A5 . E5 . A5 . | E6 . . . - - A4 .'}}, []);
})();
