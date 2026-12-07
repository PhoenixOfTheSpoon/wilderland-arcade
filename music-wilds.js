// THE WILDS · music (music-wilds.js, part W1, build 25f). Two original tunes, written note by note. Minor, slow, sparse: nothing like the arcade's other music.
(() => {
  'use strict';
  const M = window.WLMusic; if (!M || !M.addArea) return;
  // "Cinder Halt": a slow walk in A minor. A town that is still there, mostly.
  M.addArea('wilds_halt', {n:'Cinder Halt', bpm:76, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'arp', bass:'root8', drums:'k...h...', echo:.3, form:['I','A','A','B','A'],
    I:{ch:'Am Am F E', mel:'A4 . . . E5 . . . | D5 . C5 . A4 . . . | F4 . A4 . C5 . . . | B4 . . . G#4 . - -'},
    A:{ch:'Am F C G Am F E Am', mel:'E5 . . D5 C5 . A4 . | C5 . . . A4 . F4 . | G4 . C5 . E5 . . . | D5 . B4 . G4 . . . | E5 . . D5 C5 . E5 . | F5 . . . C5 . A4 . | G#4 . B4 . E5 . D5 . | A4 . . . - - - -'},
    B:{ch:'Dm Am Dm E F C E E', mel:'F5 . . . D5 . A4 . | C5 . . . E5 . . . | D5 . F5 . A5 . F5 . | E5 . . . B4 . . . | A4 . C5 . F5 . . . | E5 . . . G4 . C5 . | B4 . . . G#4 . . . | E4 . . . - - - -'}}, []);
  // "The Sunk Road": D minor, a little quicker, a low pulse like something far down still working.
  M.addArea('wilds_road', {n:'The Sunk Road', bpm:104, lead:'square', arpW:'triangle', bassW:'sawtooth', arp:'arp', bass:'root8', drums:'k.h.k.hh', echo:.25, form:['I','A','B','A','C','A'],
    I:{ch:'Dm Dm Bb A', mel:'D5 . . . - - A4 . | D5 . F5 . E5 . . . | D5 . Bb4 . F4 . . . | E4 . . . C#5 . - -'},
    A:{ch:'Dm Bb F C Dm Bb A Dm', mel:'D5 . F5 . A5 . . G5 | F5 . D5 . Bb4 . . . | A4 . C5 . F5 . . E5 | E5 . C5 . G4 . . . | D5 . F5 . A5 . . G5 | F5 . . . D5 . Bb4 . | A4 . C#5 . E5 . G5 . | D5 . . . - - - -'},
    B:{ch:'Gm Dm Gm A Bb F A A', mel:'G5 . . Bb5 . . G5 . | F5 . . D5 . . A4 . | Bb4 . D5 . G5 . . . | E5 . . . C#5 . . . | D5 . F5 . Bb5 . . . | A5 . . F5 . . C5 . | C#5 . E5 . A5 . . . | E5 . . . - - - -'},
    C:{ch:'F C Dm A Bb F Gm A', mel:'A5 . . . F5 . C5 . | E5 . . . G5 . . . | F5 . D5 . A4 . D5 . | C#5 . . . E5 . . . | D5 . . F5 . . Bb5 . | A5 . . . F5 . . . | G5 . Bb5 . D6 . . . | C#6 . . . A5 . - -'}}, []);
})();
