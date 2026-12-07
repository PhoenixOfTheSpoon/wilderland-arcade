// MUSIC FOR BOUNCE UP: SKYWARD, part 2 (music-bounce2.js, build 24z). An original tune for Windy Heights, written note by note in the format of music-bounce.js:
// one token per eighth note (a note name, "." holds, "-" rests, "|" is a bar line), ch = one chord per bar, a 4-bar intro, then A A B A C A.
// Nobody has listened to it yet (the same open question as the first two tracks, MORNING-REPORT 113).
(() => {
  const M = window.WLMusic; if (!M || !M.addArea) return;
  M.addArea('sky_windy', {n:'Updraft', bpm:132, lead:'square', arpW:'sine', bassW:'triangle', arp:'arp', bass:'root8', drums:'k.h.s.hh', echo:.2, form:['I','A','A','B','A','C','A'],
    I:{ch:'G C G D', mel:'D5 - G5 - B5 - D6 - | E6 - C6 - G5 - E5 - | D5 G5 B5 D6 G6 . . . | F#6 . D6 . A5 . - -'},
    A:{ch:'G Em C D G Bm C G', mel:'B5 . D6 . G6 . D6 B5 | G5 . B5 . E6 . . . | E5 G5 C6 E6 G6 . E6 . | F#6 . D6 . A5 . . . | B5 . D6 . G6 . B6 . | A6 . F#6 . D6 . B5 . | C6 E6 G6 . E6 . C6 . | G5 . . . - - D5 -'},
    B:{ch:'C D Bm Em Am D G G', mel:'E6 . G6 . E6 . C6 . | F#6 . A6 . F#6 . D6 . | D6 . F#6 . B5 . D6 . | E6 . . . B5 . G5 . | A5 . C6 . E6 . A6 . | F#6 . D6 . A5 . F#5 . | G5 B5 D6 G6 . . D6 . | G6 . . . - - - -'},
    C:{ch:'Em Bm C G Am Em D D', mel:'G5 . . B5 . . E6 . | D6 . . B5 . . F#5 . | E5 . G5 . C6 . E6 . | D6 . B5 . G5 . . . | A5 . . C6 . . E6 . | G6 . E6 . B5 . . . | A5 . F#5 . D5 . F#5 . | A5 . . . - - D5 -'}}, []);
})();
