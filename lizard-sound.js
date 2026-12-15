// Wilderland Arcade · TAILSPIN BATTERY · sound (L5, build 35a). Loaded by lizard.js when the game opens. No audio files: everything is made with Web Audio.
// MUSIC: "Tailspin March", an ORIGINAL tune written note by note for this game (G major, 112 beats a minute, 16 bars, a plucked lead over an
//   oom-pah bass and a soft tick). It is not "Hex Pup Hustle" and shares nothing with the arcade's own songs.
// SOUNDS (window.WLLizSnd.sfx(name)): fire, break, dog, boom, snip, clang, bonk, dizzy, pop, buy, win, lose, tap.
// It is silent when the arcade is muted (window.Arcade.muted) or when the game's own Sound switch is off (setOn(false)).
// The game must work without this file: lizard.js only calls it inside try / catch.
(function () {
  'use strict';
  let ctx = null, master = null, mg = null, sg = null, timer = null, nextT = 0, stepI = 0, on = true, want = false, noiseBuf = null;
  const asked = {}, played = {}, last = {}; let steps = 0;
  const hz = m => 440*Math.pow(2, (m - 69)/12);
  const quiet = () => !on || !!(window.Arcade && window.Arcade.muted);
  // one token per eighth note: a MIDI note, 0 = rest, -1 = hold the note before
  const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 78 /* F sharp */, G5 = 79, A5 = 81, E4 = 64, D4 = 62;
  const LEAD = [
    G4, 0, B4, 0, D5, 0, B4, 0,   G4, B4, D5, G5, -1, -1, D5, 0,   E5, 0, C5, 0, G4, 0, C5, 0,   D5, -1, B4, 0, G4, 0, 0, 0,
    E4, G4, B4, E5, -1, -1, B4, 0,   C5, 0, E5, 0, G5, -1, E5, 0,   F5, 0, D5, 0, A4, 0, D5, F5,   A5, -1, -1, 0, D5, 0, 0, 0,
    G4, 0, B4, 0, D5, 0, B4, 0,   G5, -1, D5, B4, G4, 0, B4, 0,   C5, 0, E5, 0, C5, 0, A4, 0,   B4, -1, G4, 0, D4, 0, 0, 0,
    E4, 0, G4, B4, E5, 0, D5, 0,   C5, E5, G5, E5, C5, 0, A4, 0,   D5, 0, F5, 0, A5, 0, F5, D5,   G5, -1, -1, -1, 0, 0, D5, 0];
  const BASS = [43, 43, 48, 43, 40, 48, 50, 50, 43, 43, 48, 43, 40, 48, 50, 43];   /* one root a bar: G G C G Em C D D, then G G C G Em C D G */
  const BEAT = 60/112/2;   /* one eighth note */
  const start = () => { if (ctx) return true; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination); mg = ctx.createGain(); mg.gain.value = .5; mg.connect(master); sg = ctx.createGain(); sg.gain.value = 1; sg.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate*.5 | 0, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; } catch (e) { ctx = null; return false; } return true; };
  const wake = () => { try { if (ctx && ctx.state == 'suspended') ctx.resume(); } catch (e) {} };
  // a single note: wave, pitch (Hz), start, length, peak level, where to, and an optional pitch to slide to
  const tone = (wave, f, t, len, vol, out, f2) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = wave; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .03); };
  const hiss = (t, len, vol, out, freq, type) => { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noiseBuf; f.type = type || 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len + .03); };
  const tick = () => { if (!ctx || !want) return; if (quiet() || ctx.state != 'running') { nextT = 0; return; } if (nextT < ctx.currentTime) nextT = ctx.currentTime + .06;
    while (nextT < ctx.currentTime + .3) { const i = stepI % LEAD.length, n = LEAD[i], bar = i >> 3, e = i & 7; if (n > 0) { let len = 1; while (LEAD[(i + len) % LEAD.length] == -1 && len < 8) len++; tone('triangle', hz(n), nextT, BEAT*len*.92, .1, mg); tone('square', hz(n), nextT, BEAT*.5, .018, mg); }
      if (e % 2 == 0) tone('sine', hz(BASS[bar] + (e % 4 == 2 ? 7 : 0) - 12), nextT, BEAT*1.5, .16, mg);   /* oom-pah: root, fifth */ if (e % 2 == 1) hiss(nextT, .03, .02, mg, 7000, 'highpass');
      nextT += BEAT; stepI++; steps++; } };
  const FX = {
    fire:t => { tone('sine', 190, t, .22, .5, sg, 55); hiss(t, .16, .32, sg, 900); },
    tap:t => tone('triangle', 660, t, .06, .14, sg),
    pop:t => { tone('square', 520, t, .09, .1, sg, 1040); },
    break:(t, k) => { hiss(t, k == 'glass' || k == 'ice' ? .16 : .12, .26, sg, k == 'glass' || k == 'ice' ? 5200 : k == 'straw' ? 2600 : 1100, k == 'glass' || k == 'ice' ? 'highpass' : 'lowpass'); tone('triangle', k == 'glass' || k == 'ice' ? 1500 : k == 'stone' || k == 'brick' ? 110 : 210, t, .09, .16, sg, k == 'glass' || k == 'ice' ? 900 : 70); },
    dog:t => { tone('triangle', 620, t, .12, .26, sg, 700); tone('triangle', 440, t + .13, .2, .26, sg, 330); },   /* a small "a-woo" as it heads home */
    boom:t => { tone('sine', 120, t, .4, .6, sg, 35); hiss(t, .35, .45, sg, 700); },
    snip:t => { hiss(t, .04, .25, sg, 6000, 'highpass'); tone('square', 1300, t + .02, .04, .07, sg); },
    clang:t => { tone('square', 830, t, .25, .09, sg); tone('square', 1245, t, .2, .06, sg); },
    bonk:t => { tone('sine', 300, t, .16, .4, sg, 150); tone('triangle', 900, t, .05, .1, sg); },
    dizzy:t => { for (let i = 0; i < 4; i++) tone('sine', 880 - i*110, t + i*.09, .1, .14, sg); },
    buy:t => { tone('triangle', 784, t, .08, .16, sg); tone('triangle', 1175, t + .08, .16, .16, sg); },
    win:t => { [67, 71, 74, 79, 83].forEach((n, i) => tone('triangle', hz(n), t + i*.1, i == 4 ? .5 : .14, .22, sg)); },
    lose:t => { [67, 64, 60, 55].forEach((n, i) => tone('triangle', hz(n), t + i*.17, i == 3 ? .5 : .2, .2, sg)); }};
  window.WLLizSnd = {
    // start (or stop) the tune. Safe to call again and again; a browser only lets sound begin after a tap or a key, so lizard.js calls this on those too.
    music:v => { want = !!v; if (!want) { if (timer) { clearInterval(timer); timer = null; } return; } if (!start()) return; wake(); if (!timer) { nextT = 0; timer = setInterval(tick, 90); } },
    sfx:(name, k) => { asked[name] = (asked[name] | 0) + 1; if (quiet() || !FX[name] || !start()) return false; wake(); const now = ctx.currentTime; if (last[name] != null && now - last[name] < .05) return false;   /* the same sound never stacks up inside a twentieth of a second */ last[name] = now; try { FX[name](now + .005, k); } catch (e) { return false; } played[name] = (played[name] | 0) + 1; return true; },
    setOn:v => { on = !!v; }, on:() => on, quiet,
    stop:() => { want = false; if (timer) { clearInterval(timer); timer = null; } stepI = 0; try { if (ctx) ctx.suspend(); } catch (e) {} },
    _dbg:{asked, played, steps:() => steps, state:() => ctx ? ctx.state : 'none', notes:LEAD.length, tick, names:Object.keys(FX)}};
})();
