// Wilderland Arcade · BOUNCE UP: SKYWARD · the Journal (bounce-rpg-journal.js, build 24y). Jonah: "MAKE THE NEXT STEP CLEAR".
// One page that says the ONE next step in plain words, worked out from the save. Also the short hints for the Skills page and the pause-menu badge.
// It only reads the save (never writes it). No secrets are named here, ever.
// NOTE (reported to Jonah): the Class Hall in bounce-rpg-story.js DOES wait for the Big Crow (Bellows says "Beat the Big Crow first"), so the Crow step comes
// before the class step here. Lazy-loaded by bounce-mode.js right before bounce-rpg.js.
(() => {
  const A = window.Arcade = window.Arcade || {};
  const J = A.bounceJournal = {};   // (bounce-rpg.js replaces A.bounceSky when it loads, so this lives beside bounceCore / bounceStory)
  // info: {m: the hero's height in metres now, top: the built ceiling in metres}
  J.next = (S, info) => { const beat = !!(S.boss && S.boss.crow), m = info && info.m || 0, top = info && info.top || 1500;
    if (m >= top - 20) return {k:'top', t:'The sky above ' + top.toLocaleString('en-US') + ' m is still being built.' + (info && info.next ? ' ' + info.next + ' opens in a later update.' : '')};
    if (!S.cls) return {k:beat ? 'class' : 'crow', t:'Pick a class: pause, open Skills, and choose one right there. It is free and gives 3 skill points.' + (beat ? '' : ' Then find the Big Crow at 630 m: follow the gold arrow.')};   /* 25h: a class no longer needs Puffton or the Crow */
    if (!beat) return {k:'crow', t:'The Big Crow is at 630 m, under the Meadows arena floor. Follow the gold arrow, and bounce on the floor to start him.'};
    if (false) return {k:'class', t:'Go to the Class Hall in Puffton and pick a class. Your first one is free and gives 3 skill points.'};
    if ((S.sp | 0) > 0) return {k:'sp', t:'You have ' + S.sp + ' skill point' + (S.sp == 1 ? '' : 's') + '. Open Skills from the pause menu.'};
    if (m < 1500) return {k:'climb', t:'Keep climbing. Windy Heights starts at 1,500 m, above Puffton. Bird nests save your place.'};
    return {k:'climb', t:'Keep climbing. The sky is built up to ' + top.toLocaleString('en-US') + ' m. Ride the wind lines up, and rest at every nest.'}; };
  J.skillsHint = S => !!(S.boss && S.boss.crow) ? 'Choose a class at the Class Hall in Puffton first. Your first one is free and gives 3 skill points.' : 'Skills come with a class. Beat the Big Crow at 630 m, then see Bellows at the Class Hall in Puffton. Your first class is free.';
  J.badge = S => (S && S.cls && (S.sp | 0) > 0) ? S.sp | 0 : 0;
  const wrap = (g, tx, x, y, mw, lh) => { const words = tx.split(' '); let line = '', n = 0; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > mw && line) { g.fillText(line, x, y + n*lh); n++; line = wd; } else line = t; } if (line) { g.fillText(line, x, y + n*lh); n++; } return n; };
  J.wrap = wrap;
  // the page: a card with the next step, and what you have done so far
  J.draw = (g, S, info, w, h, UI) => { g.fillStyle = '#e8dfcc'; g.fillRect(0, 0, w, h); g.fillStyle = UI.INK; g.textAlign = 'center'; g.font = '900 24px ' + UI.font; g.fillText('JOURNAL', w/2, 46);
    const nx = J.next(S, info); g.fillStyle = UI.INK; UI.rr(g, 24, 74, w - 48, 150, 16); g.fill(); g.fillStyle = '#fbf6ea'; UI.rr(g, 24, 70, w - 48, 150, 16); g.fill(); g.lineWidth = 3; g.strokeStyle = UI.INK; g.stroke();
    g.fillStyle = '#b0661a'; g.font = '900 13px ' + UI.font; g.fillText('NEXT STEP', w/2, 96); g.fillStyle = UI.INK; g.font = '700 16px ' + UI.font; wrap(g, nx.t, w/2, 124, w - 84, 22);
    const beat = !!(S.boss && S.boss.crow), rows = [['Big Crow (630 m)', beat ? 'beaten' : 'not yet'], ['Class', S.cls && UI.clsName ? UI.clsName : S.cls ? 'chosen' : 'none yet'], ['Skill points to spend', String(S.sp | 0)], ['Highest climb', Math.max(0, Math.round(info.best || info.m || 0)).toLocaleString('en-US') + ' m']];
    g.font = '700 14px ' + UI.font; rows.forEach((r, i) => { const y = 262 + i*30; g.textAlign = 'left'; g.fillStyle = UI.INK; g.fillText(r[0], 44, y); g.textAlign = 'right'; g.fillText(r[1], w - 44, y); }); g.textAlign = 'center'; };
})();
