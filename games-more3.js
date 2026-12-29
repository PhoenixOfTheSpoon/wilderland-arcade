// Wilderland Arcade · GAMES PACK 3 — Crate Camp, Air Hockey, Carnival Toss, Word Woods, Stream Fixer, Snowball Showdown, Sprout Farm, Critter Cards.
(function(){
const A = window.Arcade, C = A.C, TAU = Math.PI*2;
const rr = (g,x,y,w,h,r) => { g.beginPath(); if (g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const pt = (c, e, w, h) => { const r = c.getBoundingClientRect(); w = c._lw || w; h = c._lh || h; return {x:(e.clientX-r.left)*w/r.width, y:(e.clientY-r.top)*h/r.height}; };
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const learn2 = (host, api, title, yes, no) => { if (!A.learnOn || !A.learnOn()) { no(); return false; } A.quiz(host, title, ok => { try { api.edu && api.edu(ok); } catch(e){} ok ? yes() : no(); }); return true; };
const keysDown = () => { const k = {}; const d = e => { k[e.key] = true; }, u = e => { k[e.key] = false; if (e.key.length == 1) k[e.key.toLowerCase()] = k[e.key.toUpperCase()] = false; }; const bl = () => { for (const q in k) k[q] = false; }; window.addEventListener('keydown', d); window.addEventListener('keyup', u); window.addEventListener('blur', bl); return {k, off:() => { window.removeEventListener('keydown', d); window.removeEventListener('keyup', u); window.removeEventListener('blur', bl); }}; };
const shuffle = a => { for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wrap = (g, s, x, y, mw, lh) => { let line = ''; s.split(' ').forEach(wd => { const t = line ? line+' '+wd : wd; if (g.measureText(t).width > mw) { A.FT(g, line, x, y); y += lh; line = wd; } else line = t; }); A.FT(g, line, x, y); };

// =====================================================================================================
// CRATE CAMP — push every crate onto a target. 12 hand-made levels, undo, fewer moves = more points.
// =====================================================================================================
A.register('sokoban', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const {c,g,w,h} = A.canvas(host, 480, 520); c.style.touchAction = 'none';
  // 39c (Games Polish, lap 1): the board is centred in a wrapper that also holds the How to play card
  const wrapEl = document.createElement('div'); wrapEl.style.cssText = 'position:relative;width:480px;height:520px;margin:0 auto'; wrapEl.dataset.gp = 'cc-wrap'; host.appendChild(wrapEl); wrapEl.appendChild(c);
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  // # wall  . target  $ crate  * crate on target  @ player  + player on target
  // Every level is checked with a Sokoban solver (same number of crates and goals, no crate starts stuck, a solution exists).
  const LV = [
    ['#####','#@$.#','#####'],
    ['######','#@ $.#','#  $.#','######'],
    ['  ###  ','  #.#  ','###$###','#.$@$.#','###$###','  #.#  ','  ###  '],
    ['#######','#.   .#','# $$$ #','#  @  #','#  .  #','#######'],
    ['########','#   #  #','# $   .#','#  $@#.#','# ##   #','#      #','########'],
    [' ##### ','##   ##','# $$  #','# $@$ #','#.....#','## $ ##',' #   # ',' ##### '],   // level 6: 5 crates for 5 goals; the bottom crate can be pushed up from below
    ['#######','#.    #','#.$ $ #','## # ##','#  $@ #','#.    #','#######'],
    ['  #####','###   #','#.@$  #','### $.#','#.##$ #','# # . ##','#$ *$$.#','#   .  #','########'],
    ['########','#  ....#','# $$$$ #','#   @  #','########'],
    ['  ####  ','  #..#  ',' ## .## ',' #  $.# ','## $  ##','#  #$$ #','#  @   #','########'],
    ['#########','#   #   #','# $ . $ #','#  .@.  #','# $ . $ #','#   #   #','#########'],
    ['##########','#    #   #','# $$ # . #','#  $   . #','## @ $ . #','#  ### . #','#        #','##########'],
  ];
  // 41m (Games Polish, lap 2): NIGHT CAMP, a second set of 8 hand-made levels. Each one is checked with the same solver (dev-tests/gp-sokoban-lap2.js runs it on all of them).
  // It pays no points and no tickets and never reaches api.score / api.over / the level unlock: it only lights lanterns in the record file.
  const LV2 = [
    [' ######','##    #','#  ## #','# $ $ #','#. @ .#','#######'],
    ['#######','#  .  #','# $#$ #','#  @  #','#  .  #','#######'],
    ['  ##### ','###   # ','#. $# ##','#. $   #','#. $ @ #','########'],
    ['  ######','###    #','#  $## #','# #  . #','#  $ #.#','## @   #',' #######'],
    ['########','#.  #  #','#  $   #','# #$## #','#  $  .#','#@   #.#','########'],
    ['  #####  ','###   ###','#  $ $  #','# #.#.# #','#  $ $  #','###.@.###','  #####  '],
    ['#########','#   #   #','# $ # ..#','# $   . #','# $ #   #','#  @#####','#####    '],
    ['##########','#   ##   #','# $    $ #','#  #..#  #','## #..# ##','#  $  $  #','#   @    #','##########'],
    // 47b (Games Polish, lap 5): DEEP NIGHT, nights 9 to 12. Each is the start that needs the most pushes for its room (found by a search backwards from the solved board; dev-tests/gp-sokoban-lap5.js checks them with the game's solver).
    ['#########','#@ #    #','#    #$ #','### .#  #','#  ..   #','#  $ #$##','#  #   # ','######## '],
    ['  ##### ','###   ##','#  $#  #','# #..  #','#  ..# #','##$$$  #',' #@ #  #',' #######'],
    ['#########','#   .$@ #','# # # # #','#. $$  .#','# # # # #','#   .$  #','#########'],
    ['########','#  #@  #','#  $$$ #','## #.# #','#  ..*##','#      #','#  #   #','########'],
  ];
  const LAMP_NEED = 8, DEEP0 = 8;   /* 47b: the Lantern look still needs the first 8 lanterns (it did before there were 12); nights from DEEP0 on are Deep Night */
  const NEED_N = 4;   /* different Crate Camp levels solved before Night Camp opens */
  let helpAt = 0, mode = 'c', keep = null, badSnap = null, helpPage = 0, oneT = 0, nbNote = 0, nDone = 0, quizUp = false, prKey = '', PR = [];
  const LVS = () => mode == 'n' ? LV2 : LV;   /* mode: 'c' Crate Camp, 'n' Night Camp, 'p' Practice (43f) */
  let lvl = 0, map, P, moves, hist, score = 0, solved = 0, st = 'ready', t = 0, swipe = null, quizUsed = false;
  // ---- 39c: records on this device (they only ever get better), camper looks, effects ----
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-crate-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o) && (o.bm == null || (typeof o.bm == 'object' && !Array.isArray(o.bm)))) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => +REC[k] || 0, bmOf = i => { const b = REC.bm ? +REC.bm[i] : 0; return b > 0 ? b : 0; }, doneN = () => { let n = 0; for (let i = 0; i < LV.length; i++) if (bmOf(i)) n++; return n; };
  const nbOf = i => { const b = REC.nb && typeof REC.nb == 'object' ? +REC.nb[i] : 0; return b > 0 ? b : 0; }, nightN = () => { let n = 0; for (let i = 0; i < LV2.length; i++) if (nbOf(i)) n++; return n; }, nightOpen = () => doneN() >= NEED_N, nlOpen = i => nightOpen() && i >= 0 && i < LV2.length && (i == 0 || nbOf(i - 1) > 0);
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-crate-rec', JSON.stringify(REC)); } catch(e) {} };
  // 43f (Games Polish, lap 3): TRAIL STARS and PRACTICE. OPT = the fewest moves any play can need on each of the 12 levels (worked out by a search over every position; dev-tests/gp-sokoban-lap3.js works it out again).
  // Stars are read from the fewest-moves record, so nothing new is saved for them: 1 = solved, 2 = at most S2 moves, 3 = at most S3 moves.
  const OPT = [1,5,7,14,32,28,17,34,19,56,28,47], S3 = i => Math.ceil(OPT[i]*1.1) + 1, S2 = i => Math.ceil(OPT[i]*1.5) + 2, STAR_NEED = 24;
  const starsFor = (i, mv) => !(mv > 0) ? 0 : mv <= S3(i) ? 3 : mv <= S2(i) ? 2 : 1, starsOf = i => starsFor(i, bmOf(i)), starN = () => { let n = 0; for (let i = 0; i < LV.length; i++) n += starsOf(i); return n; };
  // 45f (Games Polish, lap 4): MOONS for the 8 Night Camp levels, 3 each. OPT2 = the fewest moves any play can need (dev-tests/gp-sokoban-lap4.js works it out again). Moons are read from the night fewest-moves record `nb`, so nothing new is saved for them.
  const OPT2 = [15,17,24,41,31,64,42,69,51,54,46,61], N3 = i => Math.ceil(OPT2[i]*1.1) + 1, N2 = i => Math.ceil(OPT2[i]*1.5) + 2, MOON_NEED = 16;
  const moonsFor = (i, mv) => !(mv > 0) ? 0 : mv <= N3(i) ? 3 : mv <= N2(i) ? 2 : 1, moonsOf = i => moonsFor(i, nbOf(i)), moonN = () => { let n = 0; for (let i = 0; i < LV2.length; i++) n += moonsOf(i); return n; };
  const T3 = i => mode == 'n' ? N3(i) : S3(i), T2 = i => mode == 'n' ? N2(i) : S2(i);
  const typing = e => { const tg = e && e.target; return !!tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName || '') || tg.isContentEditable); };
  const nextPr = () => { for (let j = 1; j < LV.length; j++) { const i = (prLv + j) % LV.length; if (bmOf(i)) return i; } return -1; };   /* the next solved level after the one just practised */
  let prMv = 0, prGain = 0, prBest = false, prLv = 0;
  const SK = [{k:'plain', n:'Plain', need:0}, {k:'scarf', n:'Scarf', need:3}, {k:'hat', n:'Ranger Hat', need:6}, {k:'star', n:'Gold Star', need:12}, {k:'lamp', n:'Lantern', need:0, night:1}, {k:'medal', n:'Medal', need:0, stars:STAR_NEED}, {k:'moon', n:'Moon Cap', need:0, moon:MOON_NEED}, {k:'fly', n:'Firefly', need:0, deep:1}];
  const skOpen = e => e.deep ? nightN() >= LV2.length : e.moon ? moonN() >= e.moon : e.stars ? starN() >= e.stars : e.night ? nightN() >= LAMP_NEED : doneN() >= e.need;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  let won = false, loadTk = 0, face = [0, 1], aP = null, aC = null, pops = [], parts = [], pulses = [], banT = 0, banTxt = '', banQ = [], overT = 0, finT = 0, bumpT = 0, newSk = '', helpOpen = false, helpEl = null, pushes = 0;
  const HB = {x:w/2 - 78, y:h/2 + 62, w:156, h:40};    /* the How to play button on the start and end screens */
  const NB = {x:w/2 - 98, y:h/2 + 156, w:196, h:36};   /* 41m: Night Camp (opens the card on its Night Camp page) */
  const PB = {x:w/2 - 98, y:h/2 + 200, w:196, h:36};   /* 43f: Practice (opens the card on its Practice page) */
  const OB = {x:w/2 - 98, y:h/2 + 112, w:196, h:36};   /* Start at level 1 (only shown when there is a later level to continue from) */
  const inB = (b, q) => q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const burst = (x, y, n, sp, cols) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = Math.random()*TAU, v = sp*(.35 + Math.random()*.65); parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:.45 + Math.random()*.35, col:cols[i % cols.length], sz:2 + Math.random()*2.5}); } if (parts.length > 90) parts.splice(0, parts.length - 90); };
  const banner = s2 => { if (banT > 0) { if (banQ.length < 5) banQ.push(s2); } else { banTxt = s2; banT = 1.7; } };   /* 47b: the queue holds five (was three), so a new look is still said after a row of fast levels */
  const load = () => { if (__skip) { __skip = false; return; } try { if (typeof hints != 'undefined' && hints) hints.reset(); } catch(e){} map = LVS()[lvl].map(r => r.padEnd(Math.max(...LVS()[lvl].map(x => x.length)), ' ').split('')); moves = 0; hist = []; quizUsed = false;
    map.forEach((row, y) => row.forEach((ch, x) => { if (ch == '@' || ch == '+') { P = {x, y}; row[x] = ch == '+' ? '.' : ' '; } })); aP = aC = null; face = [0, 1]; };
  const isCrate = ch => ch == '$' || ch == '*', isTgt = ch => ch == '.' || ch == '*';
  const geo = () => { const S = cellSize(); return {S, ox:(w - map[0].length*S)/2, oy:50 + Math.max(0, Math.floor((h - 110 - map.length*S)/2))}; };
  // 39c: what the player sees and hears around a move (the rules themselves are in move())
  const onBump = (dx, dy) => { face = [dx, dy]; if (bumpT > 0) return; bumpT = .22; A.tone(110, .05, 'sine', .04); if (!A.lowFx) aP = {bump:1, dx, dy, t:0}; };
  const onStep = (dx, dy) => { face = [dx, dy]; aP = A.lowFx ? null : {dx, dy, t:0}; };
  const onPush = (bx, by, dx, dy, home) => { pushes++; if (mode == 'n') REC.np = rn('np') + 1; else REC.pu = rn('pu') + 1; aC = A.lowFx ? null : {x:bx, y:by, dx, dy, t:0};
    if (home) { const G = geo(), X = G.ox + bx*G.S + G.S/2, Y = G.oy + by*G.S + G.S/2, left = map.flat().filter(c2 => c2 == '$').length; A.tone(520 + 70*Math.min(6, map.flat().filter(c2 => c2 == '*').length), .09, 'triangle', .05); pulses.push({x:bx, y:by, t:0}); burst(X, Y, 10, 120, ['#F6D365', '#8FCB8A', '#FBF7EE']); if (left) pops.push({x:X, y:Y - G.S*.5, txt:left + ' to go', t:0}); } };
  const onSolved = (i, mv, gain) => { const old = bmOf(i), had = doneN(), sk0 = skNow(), st0 = starsOf(i), hadS = starN(); if (!REC.bm || typeof REC.bm != 'object') REC.bm = {}; if (!old || mv < old) REC.bm[i] = mv; REC.n = rn('n') + 1; if (score > rn('bs')) REC.bs = score;
    banner('LEVEL ' + (i + 1) + ' DONE  ·  ' + mv + ' moves  ·  +' + A.fmt(gain)); if (old && mv < old) banner('NEW BEST: ' + mv + ' moves (was ' + old + ')');
    const got = SK.filter(e => e.need > had && e.need <= doneN()).pop(); if (got) { if (REC.sk == null || REC.sk == sk0) REC.sk = got.k; newSk = got.n; banner('NEW LOOK: ' + got.n.toUpperCase()); }
    if (starsOf(i) > st0) banner('TRAIL STARS: ' + starsOf(i) + ' OF 3'); medalCheck(hadS, skNow());
    saveRec(); burst(w/2, 120, 26, 220, ['#F6D365', '#8FCB8A', '#E7A04A', '#FBF7EE']); };
  // 41m: a solved night level only writes the record file (fewest moves, lanterns); the next one comes after the same 0.9 s wait
  const nightSolved = () => { const i = lvl, old = nbOf(i), had = nightN(), sk0 = skNow(), m0 = moonsOf(i), hadM = moonN(); if (!REC.nb || typeof REC.nb != 'object' || Array.isArray(REC.nb)) REC.nb = {}; if (!old || moves < old) REC.nb[i] = moves; REC.nn = rn('nn') + 1; nDone++; A.sfx('win');
    banner('NIGHT ' + (i + 1) + ' DONE  ·  ' + moves + ' moves' + (old ? '' : '  ·  LANTERN LIT')); if (old && moves < old) banner('NEW BEST: ' + moves + ' moves (was ' + old + ')');
    if (had < LAMP_NEED && nightN() >= LAMP_NEED) { if (REC.sk == null || REC.sk == sk0) REC.sk = 'lamp'; newSk = 'Lantern'; banner('NEW LOOK: LANTERN'); }
    if (moonsOf(i) > m0) banner('MOONS: ' + moonsOf(i) + ' OF 3'); if (hadM < MOON_NEED && moonN() >= MOON_NEED) { if (REC.sk == null || REC.sk == sk0) REC.sk = 'moon'; if (newSk != 'Lantern' || had >= LAMP_NEED) newSk = 'Moon Cap'; banner('NEW LOOK: MOON CAP'); }
    if (had < LV2.length && nightN() >= LV2.length) { /* 47b: all 12 lanterns */ if (REC.sk == null || REC.sk == sk0 || REC.sk == 'lamp' || REC.sk == 'moon') REC.sk = 'fly'; newSk = 'Firefly'; banner('NEW LOOK: FIREFLY'); }
    if (i == DEEP0 - 1 && !old) { banner('DEEP NIGHT IS OPEN: 4 MORE NIGHTS'); A.tone(660, .1, 'triangle', .05); }
    saveRec(); burst(w/2, 120, 26, 220, ['#F6D365', '#FBF7EE', '#E7A04A', '#9FB8D8']);
    if (lvl + 1 >= LV2.length) { st = 'over'; overT = .7; finT = 0; } else { won = true; const tk = ++loadTk; setTimeout(() => { if (tk != loadTk) return; won = false; lvl++; load(); }, 900); } };
  // 43f: Practice plays one solved Crate Camp level again. It only writes the record file (fewest moves, and with them the stars): no points, no tickets, no level unlock, no stat, no quiz, never the saved game.
  const medalCheck = (hadS, sk0) => { if (hadS < STAR_NEED && starN() >= STAR_NEED) { if (REC.sk == null || REC.sk == sk0) REC.sk = 'medal'; newSk = 'Medal'; banner('NEW LOOK: MEDAL'); } };
  const practiceSolved = () => { const i = lvl, old = bmOf(i), st0 = starsOf(i), hadS = starN(), sk0 = skNow(); if (!REC.bm || typeof REC.bm != 'object') REC.bm = {}; prMv = moves; prBest = !old || moves < old; if (prBest) REC.bm[i] = moves; REC.pn = rn('pn') + 1; prGain = starsOf(i) - st0; A.sfx('win');
    medalCheck(hadS, sk0); saveRec(); burst(w/2, 120, 26, 220, ['#F6D365', '#8FCB8A', '#E7A04A', '#FBF7EE']); if (prGain > 0) A.tone(880, .12, 'triangle', .05); st = 'over'; overT = .7; finT = 0; };
  const practiceStart = i => { if (st == 'play' || overT > 0 || __skip || quizUp || !(i >= 0 && i < LV.length) || !bmOf(i)) return false; closeHelp(); loadTk++; won = false; newSk = ''; pops.length = 0; parts.length = 0; pulses.length = 0; banT = 0; banQ.length = 0; finT = 0; oneT = 0; pushes = 0; prMv = 0; prGain = 0; prBest = false; mode = 'p'; lvl = prLv = i; st = 'play'; load(); A.sfx('blip'); return true; };
  const nightStart = i => { if (st == 'play' || overT > 0 || __skip || quizUp || !nlOpen(i)) return false; closeHelp(); loadTk++; won = false; newSk = ''; pops.length = 0; parts.length = 0; pulses.length = 0; banT = 0; banQ.length = 0; finT = 0; oneT = 0; pushes = 0; nDone = 0; mode = 'n'; lvl = i; st = 'play'; load(); A.sfx('blip'); return true; };
  const backToClassic = () => { if (mode == 'c' || st == 'play' || overT > 0 || helpOpen) return; loadTk++; won = false; mode = 'c'; st = 'ready'; newSk = ''; banT = 0; banQ.length = 0; lvl = startLvl(); load(); overT = .3; };
  const endRun = () => { REC.g = rn('g') + 1; if (score > rn('bs')) REC.bs = score; saveRec(); overT = .7; finT = 0; };
  const move = (dx, dy) => { if (st != 'play' || won) return; let pushed = false; const nx = P.x+dx, ny = P.y+dy, ch = map[ny][nx]; if (ch == '#') { if (!hintBusy) onBump(dx, dy); return; }
    if (isCrate(ch)) { const bx = nx+dx, by = ny+dy, bc = map[by][bx]; if (bc == '#' || isCrate(bc)) { if (!hintBusy) onBump(dx, dy); return; } hist.push({P:{...P}, m:map.map(r => r.slice())}); map[by][bx] = bc == '.' ? '*' : '$'; map[ny][nx] = ch == '*' ? '.' : ' '; A.tone(220,.05,'square',.04);  pushed = true; onPush(bx, by, dx, dy, bc == '.'); }
    else hist.push({P:{...P}, m:map.map(r => r.slice())});
    P.x = nx; P.y = ny; moves++; A.sfx('step'); onStep(dx, dy);
    if (mode != 'c' && (moves == T3(lvl) + 1 || moves == T2(lvl) + 1)) { /* 43f: Practice says so when a star slips out of reach; 45f: so does Night Camp for its moons */ const G = geo(), wd = mode == 'n' ? 'moon' : 'star'; pops.push({x:G.ox + (P.x + .5)*G.S, y:G.oy + P.y*G.S, txt:moves == T3(lvl) + 1 ? '2 ' + wd + 's now' : '1 ' + wd + ' now', t:0}); A.tone(196, .07, 'sine', .04); }
    if (pushed && !hintBusy) { try { if (solveFrom(map, P, 1).dead) { hintMsg = 'That crate is stuck now · ' + (TOUCH ? 'tap Undo' : 'press Undo (Z)') + ' or ask for a Hint'; hintT = 3.5; A.sfx('bad'); } } catch(e){} }
    if (mode == 'n') { if (!map.some(r => r.includes('$'))) nightSolved(); return; }
    if (mode == 'p') { if (!map.some(r => r.includes('$'))) practiceSolved(); return; }
    if (!map.some(r => r.includes('$'))) { const par = LV[lvl].join('').split('').filter(c2 => c2 == '$' || c2 == '*').length * 8 + 6; const gain = Math.max(50, 300 + (par - moves)*10) * (1 + lvl*.25);
      score += Math.round(gain); solved++; api.score(score); A.sfx('win'); onSolved(lvl, moves, Math.round(gain)); try { const gd = api.gdata ? api.gdata() : {}; if (lvl+2 > (gd.unlocked||1)) api.setGdata && api.setGdata({unlocked: Math.min(LV.length, lvl+2)}); } catch(e){} if (A.learnOn && A.learnOn()) quizUp = learn2(host, api, 'LEVEL DONE! BONUS QUESTION FOR +150', () => { quizUp = false; score += 150; api.score(score); }, () => { quizUp = false; }); stat(api,'sokoLevel',lvl+1,'max'); lvl++; if (lvl >= LV.length) { st = 'over'; endRun(); api.over(score); }
      else { /* 39c: nothing moves until the next level is on the table (a key in this gap used to count the level again) */ won = true; const tk = ++loadTk; setTimeout(() => { if (tk != loadTk) return; won = false; load(); }, 900); } } };
  // ---- hints: a real solver works out the best next push from wherever you are, then walks you there and does it ----
  const solveFrom = (m, p0, limit) => { const Hh = m.length, Ww = m[0].length, D4 = [[1,0],[-1,0],[0,1],[0,-1]];
    const wall = new Uint8Array(Ww*Hh), goal = new Uint8Array(Ww*Hh), boxes0 = [];
    m.forEach((row, y) => row.forEach((ch, x) => { const i = y*Ww + x; if (ch == '#') wall[i] = 1; if (ch == '.' || ch == '*') goal[i] = 1; if (ch == '$' || ch == '*') boxes0.push(i); }));
    const floor = new Uint8Array(Ww*Hh), q0 = [p0.y*Ww + p0.x]; floor[q0[0]] = 1;
    while (q0.length) { const cc = q0.pop(), x = cc % Ww, y = (cc - x) / Ww; for (const [dx, dy] of D4) { const nx = x+dx, ny = y+dy; if (nx < 0 || ny < 0 || nx >= Ww || ny >= Hh) continue; const n = ny*Ww + nx; if (!wall[n] && !floor[n]) { floor[n] = 1; q0.push(n); } } }
    const live = new Uint8Array(Ww*Hh), ql = []; for (let i = 0; i < Ww*Hh; i++) if (goal[i] && floor[i]) { live[i] = 1; ql.push(i); }
    while (ql.length) { const cc = ql.pop(), x = cc % Ww, y = (cc - x) / Ww; for (const [dx, dy] of D4) { const bx = x+dx, by = y+dy, px = x+2*dx, py = y+2*dy; if (px < 0 || py < 0 || px >= Ww || py >= Hh) continue; const b = by*Ww + bx, pp = py*Ww + px; if (floor[b] && floor[pp] && !live[b]) { live[b] = 1; ql.push(b); } } }
    if (boxes0.some(b => !live[b] && !goal[b])) return {dead:true};
    const reach = (p, bs) => { const set = new Set(bs), seen = new Uint8Array(Ww*Hh), st2 = [p]; seen[p] = 1; let mn = p;
      while (st2.length) { const cc = st2.pop(), x = cc % Ww, y = (cc - x) / Ww; if (cc < mn) mn = cc; for (const [dx, dy] of D4) { const n = (y+dy)*Ww + x+dx; if (floor[n] && !seen[n] && !set.has(n)) { seen[n] = 1; st2.push(n); } } } return {seen, mn}; };
    const done = bs => bs.every(b => goal[b]);
    const start = {bs:boxes0.slice().sort((a, b) => a - b), p:p0.y*Ww + p0.x, par:null, push:null};
    if (done(start.bs)) return {path:[]};
    const key = (bs, mn) => bs.join(',') + '|' + mn, seenK = new Set([key(start.bs, reach(start.p, start.bs).mn)]); let qq = [start], n = 0;
    while (qq.length) { const nq = []; for (const nd of qq) { if (++n > limit) return {limit:true}; const R = reach(nd.p, nd.bs), set = new Set(nd.bs);
        for (const b of nd.bs) { const x = b % Ww, y = (b - x) / Ww; for (const [dx, dy] of D4) { const frm = (y-dy)*Ww + x-dx, to = (y+dy)*Ww + x+dx; if (!R.seen[frm] || !live[to] || set.has(to)) continue;
            const bs = nd.bs.map(v => v == b ? to : v).sort((a1, a2) => a1 - a2), k = key(bs, reach(b, bs).mn); if (seenK.has(k)) continue; seenK.add(k);
            const ch = {bs, p:b, par:nd, push:{bx:x, by:y, dx, dy}}; if (done(bs)) { const path = []; for (let c2 = ch; c2.par; c2 = c2.par) path.unshift(c2.push); return {path}; } nq.push(ch); } } } qq = nq; }
    return {dead:true}; };
  const walkTo = (tx, ty) => { const Hh = map.length, Ww = map[0].length, prev = {}, q = [[P.x, P.y]]; prev[P.x + ',' + P.y] = null;
    while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, kk = nx + ',' + ny; if (kk in prev || ny < 0 || ny >= Hh || nx < 0 || nx >= Ww) continue; const ch = map[ny][nx]; if (ch == '#' || isCrate(ch)) continue; prev[kk] = [x, y, dx, dy]; q.push([nx, ny]); } }
    const steps = []; let kk = tx + ',' + ty; if (!(kk in prev)) return null; while (prev[kk]) { const [x, y, dx, dy] = prev[kk]; steps.unshift([dx, dy]); kk = x + ',' + y; } return steps; };
  let hintBusy = false, hintMsg = '', hintT = 0, hintMark = null;
  const runHint = quiet => { if (st != 'play' || hintBusy || won) return false;
    let sol = solveFrom(map, P, 250000), undone = 0;
    while (sol.dead && hist.length && undone < 80) { undo(); undone++; sol = solveFrom(map, P, 250000); }
    if (sol.limit) { hintMsg = 'Too tricky to work out from here · try Restart' + (TOUCH ? '' : ' (R)'); hintT = 3; return false; }
    if (sol.dead || !sol.path || !sol.path.length) { hintMsg = sol.dead ? 'Stuck · ' + (TOUCH ? 'tap Restart' : 'press Restart (R)') : 'Already solved!'; hintT = 2.5; return false; }
    const pu = sol.path[0], steps = walkTo(pu.bx - pu.dx, pu.by - pu.dy); if (!steps) return false; steps.push([pu.dx, pu.dy]);
    hintMsg = (undone ? 'Dead end! Undid ' + undone + ' move' + (undone == 1 ? '' : 's') + ' · ' : '') + 'Push the glowing crate ' + ({'1,0':'right','-1,0':'left','0,1':'down','0,-1':'up'})[pu.dx + ',' + pu.dy] + ' · ' + sol.path.length + ' push' + (sol.path.length == 1 ? '' : 'es') + ' to go';
    hintT = 4.5; hintMark = {x:pu.bx, y:pu.by, dx:pu.dx, dy:pu.dy}; hintBusy = true; let i = 0;
    const iv = setInterval(() => { if (st != 'play' || i >= steps.length) { clearInterval(iv); hintBusy = false; hintMark = null; return; } move(...steps[i++]); }, quiet ? 60 : 140); return true; };
  const hints = A.hinter(api, q => runHint(q), A.D(8, 5, 3));
  const startLvl = () => { let u = 1; try { u = (api.gdata ? api.gdata().unlocked : 1) || 1; } catch(e){} return Math.max(0, Math.min(LV.length, u) - 1); };
  const undo = () => { const hh = hist.pop(); if (hh) { P = hh.P; map = hh.m; moves++; aP = aC = null; } };
  // 39c: Undo, Restart and Finish only act on a level that is being played (R on the start screen used to throw a saved game away)
  const undoKey = () => { if (st != 'play' || won || hintBusy) return; if (hist.length) A.tone(300, .04, 'sine', .03); const o = {x:P.x, y:P.y}, had = hist.length; undo();
    if (had && (P.x != o.x || P.y != o.y)) { /* 47b: a move taken back slides back (the camper walks backwards, a pushed crate comes with it); with Animations off it snaps as before */ const dx = P.x - o.x, dy = P.y - o.y; face = [-dx, -dy]; if (!A.lowFx) { aP = {dx, dy, t:0}; if (isCrate(map[o.y][o.x])) aC = {x:o.x, y:o.y, dx, dy, t:0}; } } };
  const restart = () => { if (st != 'play' || won || hintBusy) return; load(); };
  const finish = () => { if (st != 'play') return; if (mode != 'c') { if (finT > 0) { loadTk++; won = false; st = 'over'; overT = .7; finT = 0; } else { finT = 3; A.tone(420, .05, 'sine', .03); } return; } if (finT > 0) { st = 'over'; endRun(); api.over(score); } else { finT = 3; A.tone(420, .05, 'sine', .03); } };   /* asks once, so a stray tap cannot end the game */
  // a game starts (or a saved one goes on) unless the card is open or the end screen has only just appeared (0.7 s)
  const begin = one => { if (helpOpen || overT > 0) return; if (mode != 'c') { backToClassic(); return; }
    if (one && __skip && oneT <= 0) { oneT = 3; A.tone(420, .05, 'sine', .03); return; }   /* 41m: Start at level 1 asks once more when it would drop a saved game */
    oneT = 0; keep = null; badSnap = null; loadTk++; won = false; newSk = ''; pops.length = 0; parts.length = 0; pulses.length = 0; banT = 0; banQ.length = 0; finT = 0; pushes = 0;
    if (one) { __skip = false; lvl = 0; score = 0; solved = 0; } else if (!__skip) { lvl = startLvl(); score = 0; solved = 0; } st = 'play'; load(); api.score(score); };
  const showOne = () => st != 'play' && mode == 'c' && (__skip || startLvl() > 0);
  const nbPress = () => { if (__skip) nbNote = 3; openHelp(1); }, pbPress = () => { if (__skip) nbNote = 3; openHelp(2); };
  const offK = A.keys(e => { if (e.type != 'keydown') return; if (helpOpen) return false; const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; const m = {ArrowLeft:[-1,0], a:[-1,0], ArrowRight:[1,0], d:[1,0], ArrowUp:[0,-1], w:[0,-1], ArrowDown:[0,1], s:[0,1]}[k];
    if (k == 'h' && st != 'play' && !e.repeat && !quizUp && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e)) { /* 45f: H opens the card on the page of what you are in */ openHelp(mode == 'n' ? 1 : mode == 'p' ? 2 : 0); helpAt = 0; return; }
    if (k == 'n' && st == 'over' && mode == 'p' && !e.repeat) { if (nextPr() >= 0) practiceStart(nextPr()); return; }   /* 45f: N on the Practice end screen plays the next solved level */
    if (st != 'play' && k == '1') { begin(true); return; }
    if (st != 'play' && (k == ' ' || k == 'Enter')) { if (!e.repeat) begin(false); return; } if (m) move(...m); if (k == 'z' || k == 'u' || k == 'Backspace') undoKey(); if (k == 'r') restart(); if (k == 'n' && st == 'play' && !e.repeat) finish(); });
  c.addEventListener('pointerdown', e => { if (helpOpen) return; const q = pt(c, e, w, h); if (st != 'play') { if (inB(HB, q)) { openHelp(); return; } if (mode == 'p' && st == 'over' && nextPr() >= 0 && inB(OB, q)) { practiceStart(nextPr()); return; } if (showOne() && inB(OB, q)) { begin(true); return; } if (inB(NB, q)) { nbPress(); return; } if (inB(PB, q)) { pbPress(); return; } begin(false); return; }
    if (q.y > h - 48) { if (q.x < w/3) undoKey(); else if (q.x < 2*w/3) restart(); else finish(); return; } swipe = {x:q.x, y:q.y, cx:q.x, cy:q.y, t0:performance.now(), n:0, last:0, stop:false}; try { c.setPointerCapture(e.pointerId); } catch(e2) {} });
  // 41m: swipe and keep the finger down to keep walking (a quick swipe is still one step; a held walk stops at a wall and after one push)
  c.addEventListener('pointermove', e => { if (!swipe) return; const q = pt(c, e, w, h); swipe.cx = q.x; swipe.cy = q.y; });
  const holdWalk = () => { if (!swipe || swipe.stop || st != 'play' || won || hintBusy || helpOpen) return; const now = performance.now(), dx = swipe.cx - swipe.x, dy = swipe.cy - swipe.y; if (Math.hypot(dx, dy) < 15 || now - swipe.t0 < 350 || now - swipe.last < 170) return;
    const m0 = moves, p0 = pushes; if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy)); swipe.n++; swipe.last = now; if (moves == m0 || pushes != p0) swipe.stop = true; };
  c.addEventListener('pointerup', e => { if (!swipe) return; const walked = swipe.n > 0; const q = pt(c, e, w, h), dx = q.x - swipe.x, dy = q.y - swipe.y; swipe = null; if (walked) return;
    if (Math.hypot(dx, dy) < 15) { const G = geo(), S = G.S, tx = (q.x - G.ox)/S - .5 - P.x, ty = (q.y - G.oy)/S - .5 - P.y; if (Math.abs(tx) < .5 && Math.abs(ty) < .5) return;   /* 39c: a tap on the camper itself is not a move (it used to count one) */ if (Math.abs(tx) > Math.abs(ty)) move(Math.sign(tx), 0); else move(0, Math.sign(ty)); }
    else if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy)); });
  c.addEventListener('pointercancel', () => { swipe = null; });
  const cellSize = () => Math.min(44, Math.floor((w-20) / map[0].length), Math.floor((h-110) / map.length));
  // ---- 39c: drawn pieces (house style: bold even ink outlines, flat muted warm colours). Each one draws on any canvas, so the card uses them too ----
  const crateTo = (q, X, Y, S, home) => { q.lineJoin = 'round'; q.fillStyle = home ? '#6FAE74' : '#BC8748'; q.strokeStyle = INK; q.lineWidth = 2.5; rr(q, X+4, Y+4, S-8, S-8, 5); q.fill(); q.stroke();
    q.strokeStyle = home ? '#3F7D4C' : '#8D5B1D'; q.lineWidth = 2; q.strokeRect(X+9, Y+9, S-18, S-18);
    if (home) { q.lineCap = 'round'; const p = () => { q.beginPath(); q.moveTo(X+S*.3, Y+S*.52); q.lineTo(X+S*.44, Y+S*.66); q.lineTo(X+S*.7, Y+S*.34); q.stroke(); }; q.strokeStyle = INK; q.lineWidth = 6; p(); q.strokeStyle = '#FBF7EE'; q.lineWidth = 3; p(); q.lineCap = 'butt'; }
    else { q.beginPath(); q.moveTo(X+9, Y+9); q.lineTo(X+S-9, Y+S-9); q.moveTo(X+S-9, Y+9); q.lineTo(X+9, Y+S-9); q.stroke(); } };
  const markTo = (q, X, Y, S) => { q.beginPath(); q.arc(X+S/2, Y+S/2, S*.25, 0, TAU); q.strokeStyle = INK; q.lineWidth = 6; q.stroke(); q.strokeStyle = '#E05A46'; q.lineWidth = 3; q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(X+S/2, Y+S/2, 2.2, 0, TAU); q.fill(); };
  const wallTo = (q, X, Y, S, x, y) => { q.fillStyle = '#8E897C'; q.strokeStyle = INK; q.lineWidth = 2.5; rr(q, X+1.5, Y+1.5, S-3, S-3, 7); q.fill(); q.stroke(); q.fillStyle = '#A9A496'; rr(q, X+6, Y+5, S-12, 5, 2.5); q.fill();
    q.strokeStyle = '#6B675C'; q.lineWidth = 1.5; q.beginPath(); if ((x*7 + y*3) % 3 == 0) { q.moveTo(X+S*.3, Y+S*.55); q.lineTo(X+S*.45, Y+S*.7); q.lineTo(X+S*.4, Y+S*.84); } else if ((x*7 + y*3) % 3 == 1) { q.moveTo(X+S*.72, Y+S*.5); q.lineTo(X+S*.6, Y+S*.66); } else { q.moveTo(X+S*.25, Y+S*.78); q.lineTo(X+S*.5, Y+S*.78); } q.stroke(); };
  const star5 = (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, rad = i % 2 ? r*.45 : r; q.lineTo(x + Math.cos(a)*rad, y + Math.sin(a)*rad); } q.closePath(); };
  // the camper, drawn around (0, 0): a round body, eyes that look where it last stepped, and what it has earned
  const camperTo = (q, S, look, f) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#E0963A'; q.beginPath(); q.arc(0, 0, S*.36, 0, TAU); q.fill(); q.stroke();
    const ex = f[0]*S*.07, ey = f[1]*S*.06 - S*.04; q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(-S*.11 + ex, ey, S*.085, 0, TAU); q.arc(S*.11 + ex, ey, S*.085, 0, TAU); q.fill(); q.fillStyle = INK; q.beginPath(); q.arc(-S*.11 + ex*1.5, ey + f[1]*S*.02 + S*.01, S*.042, 0, TAU); q.arc(S*.11 + ex*1.5, ey + f[1]*S*.02 + S*.01, S*.042, 0, TAU); q.fill();
    if (look == 'scarf') { q.fillStyle = '#C8503C'; q.beginPath(); q.moveTo(-S*.24, S*.17); q.lineTo(S*.24, S*.17); q.lineTo(0, S*.4); q.closePath(); q.fill(); q.stroke(); }
    if (look == 'hat' || look == 'star') { q.fillStyle = look == 'star' ? '#3F6E55' : '#7A5A36'; rr(q, -S*.19, -S*.5, S*.38, S*.24, 4); q.fill(); q.stroke(); q.beginPath(); q.ellipse(0, -S*.27, S*.36, S*.075, 0, 0, TAU); q.fill(); q.stroke(); }
    if (look == 'lamp') lampTo(q, S*.37, S*.16, S/72, true);
    if (look == 'medal') { q.fillStyle = '#C8503C'; q.beginPath(); q.moveTo(-S*.13, S*.08); q.lineTo(S*.13, S*.08); q.lineTo(0, S*.27); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#F2C230'; q.lineWidth = 2; q.beginPath(); q.arc(0, S*.28, S*.105, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; star5(q, 0, S*.28, S*.055); q.fill(); }
    if (look == 'moon') { q.fillStyle = '#34496B'; rr(q, -S*.2, -S*.52, S*.4, S*.26, S*.1); q.fill(); q.stroke(); q.fillStyle = '#2A3B58'; rr(q, -S*.27, -S*.3, S*.54, S*.09, S*.04); q.fill(); q.stroke(); moonTo(q, 0, -S*.4, S*.085, true, 1.6); }
    if (look == 'fly') { flyTo(q, -S*.4, -S*.33, S*.085, -.5); flyTo(q, S*.43, -S*.12, S*.07, .6); }
    if (look == 'star') { q.fillStyle = '#F2C230'; q.lineWidth = 2; star5(q, 0, -S*.385, S*.11); q.fill(); q.stroke(); } };
  // 47b: a firefly (two pale wings, a dark head, a gold tail that glows), for the Firefly camper and over the Deep Night boards
  const flyTo = (q, x, y, r, rot, glow) => { q.save(); q.translate(x, y); q.rotate(rot || 0); q.lineJoin = 'round';
    if (glow > 0) { q.fillStyle = 'rgba(246,211,101,' + (.2*glow) + ')'; q.beginPath(); q.arc(0, r*.5, r*2.6, 0, TAU); q.fill(); }
    q.strokeStyle = INK; q.lineWidth = Math.max(1.2, r*.32); q.fillStyle = '#FBF7EE'; q.beginPath(); q.ellipse(-r*.95, -r*.5, r*.85, r*.45, -.6, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.ellipse(r*.95, -r*.5, r*.85, r*.45, .6, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = '#F6D365'; q.beginPath(); q.ellipse(0, r*.45, r*.72, r, 0, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#5A4028'; q.beginPath(); q.arc(0, -r*.6, r*.52, 0, TAU); q.fill(); q.stroke(); q.restore(); };
  const FLY = (() => { let s2 = 977; const r = () => (s2 = (s2*16807) % 2147483647) / 2147483647; return Array.from({length:7}, () => ({x:30 + r()*(w - 60), y:70 + r()*(h - 170), a:r()*TAU, k:.6 + r()*.8})); })();
  const fliesDraw = tt => { FLY.forEach((f, i) => { const mv = A.lowFx ? 0 : 1, x = f.x + mv*Math.sin(tt*.5*f.k + f.a)*16, y = f.y + mv*Math.cos(tt*.37*f.k + f.a*2)*11, gl = A.lowFx ? .7 : .55 + .45*Math.sin(tt*2.1*f.k + f.a*3); flyTo(g, x, y, 3.6, mv*Math.sin(tt*.5*f.k + f.a)*.4, gl); }); };
  // 41m: a lantern (Night Camp), and the camp around the board: a tent, a fire, pines and a log pile, each drawn only where the board leaves room
  const lampTo = (q, x, y, k, lit) => { q.save(); q.translate(x, y); q.scale(k, k); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(0, -11, 6, Math.PI, 0); q.stroke();
    q.fillStyle = '#7A5A36'; rr(q, -7, -12, 14, 5, 2); q.fill(); q.stroke(); q.fillStyle = lit ? '#F6D365' : '#A9A496'; rr(q, -9, -7, 18, 17, 4); q.fill(); q.stroke();
    if (lit) { q.fillStyle = '#E7833A'; q.beginPath(); q.moveTo(0, -3); q.quadraticCurveTo(5, 3, 0, 7); q.quadraticCurveTo(-5, 3, 0, -3); q.fill(); }
    q.fillStyle = '#7A5A36'; rr(q, -10, 10, 20, 5, 2); q.fill(); q.stroke(); q.restore(); };
  const tentTo = (q, x, y) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.moveTo(x, y - 24); q.lineTo(x, y - 31); q.stroke();
    q.fillStyle = '#D9A441'; q.beginPath(); q.moveTo(x - 40, y + 24); q.lineTo(x, y - 24); q.lineTo(x + 40, y + 24); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#C8843A'; q.beginPath(); q.moveTo(x + 40, y + 24); q.lineTo(x, y - 24); q.lineTo(x + 16, y + 24); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#5A4028'; q.beginPath(); q.moveTo(x - 12, y + 24); q.lineTo(x, y - 2); q.lineTo(x + 12, y + 24); q.closePath(); q.fill(); q.stroke(); q.lineCap = 'butt'; };
  const fireTo = (q, x, y, tt) => { const k = A.lowFx ? 1 : 1 + .09*Math.sin(tt*9) + .05*Math.sin(tt*14.3); q.lineJoin = 'round'; q.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a2 = i*TAU/7; q.fillStyle = i % 2 ? '#8E897C' : '#A9A496'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(x + Math.cos(a2)*20, y + 10 + Math.sin(a2)*9, 5, 0, TAU); q.fill(); q.stroke(); }
    [[-13, 14, 13, 4], [13, 14, -13, 4]].forEach(([x1, y1, x2, y2]) => { q.strokeStyle = INK; q.lineWidth = 9; q.beginPath(); q.moveTo(x + x1, y + y1); q.lineTo(x + x2, y + y2); q.stroke(); q.strokeStyle = '#8D5B1D'; q.lineWidth = 4.5; q.stroke(); });
    const fl = (hh, ww, col, line) => { q.fillStyle = col; q.beginPath(); q.moveTo(x, y + 8 - hh*k); q.quadraticCurveTo(x + ww*1.5, y + 2, x, y + 10); q.quadraticCurveTo(x - ww*1.5, y + 2, x, y + 8 - hh*k); q.closePath(); q.fill(); if (line) { q.strokeStyle = INK; q.lineWidth = 2.5; q.stroke(); } };
    fl(30, 11, '#E7833A', true); fl(17, 6, '#F6D365', false); q.lineCap = 'butt'; };
  const pineTo = (q, x, y) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#7A5A36'; rr(q, x - 4, y + 16, 8, 13, 2); q.fill(); q.stroke();
    [[20, 20, 2], [16, 6, -12], [12, -7, -24]].forEach(([hw, by, ty], i) => { q.fillStyle = i == 1 ? '#57915F' : '#4F8A5B'; q.beginPath(); q.moveTo(x - hw, y + by); q.lineTo(x, y + ty); q.lineTo(x + hw, y + by); q.closePath(); q.fill(); q.stroke(); }); };
  const logsTo = (q, x, y) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; [[-30, 2, 52], [-18, -13, 46]].forEach(([dx, dy, ln]) => { q.fillStyle = '#9A6B3A'; rr(q, x + dx, y + dy, ln, 14, 7); q.fill(); q.stroke(); q.fillStyle = '#D9B37A'; q.beginPath(); q.ellipse(x + dx + ln - 6, y + dy + 7, 4.5, 6, 0, 0, TAU); q.fill(); q.stroke(); }); };
  // 43f: a trail star (gold when earned, pale when not), a row of three, and the practice signpost
  const starTo = (q, x, y, r, on) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, r*.22); q.fillStyle = on ? '#F2C230' : '#D8D2BE'; star5(q, x, y, r); q.fill(); q.stroke(); if (on) { q.fillStyle = '#FBE9A6'; star5(q, x - r*.08, y - r*.1, r*.42); q.fill(); } };
  // 45f: a crescent moon (cream when earned, pale when not) and a row of three, for the Night Camp levels
  const moonTo = (q, x, y, r, on, lw) => { const d = Math.PI/180; q.save(); q.translate(x, y); q.rotate(-.42); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = lw || Math.max(1.5, r*.22); q.fillStyle = on ? '#F4CF4E' : '#E2DDCB'; q.beginPath(); q.arc(0, 0, r, -55*d, 55*d, true); q.arc(r*.5, 0, r*.822, 84.8*d, 275.2*d, false); q.closePath(); q.fill(); q.stroke(); q.restore(); };
  const moons3 = (q, x, y, r, n) => { for (let i = 0; i < 3; i++) moonTo(q, x + (i - 1)*r*2.35, y + (i == 1 ? -r*.25 : 0), r, i < n); };
  const stars3 = (q, x, y, r, n) => { for (let i = 0; i < 3; i++) starTo(q, x + (i - 1)*r*2.35, y + (i == 1 ? -r*.25 : 0), r, i < n); };
  const signTo = (q, x, y) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#7A5A36'; rr(q, x - 4, y - 8, 8, 38, 2); q.fill(); q.stroke(); q.fillStyle = '#D9B37A'; q.beginPath(); q.moveTo(x - 22, y - 24); q.lineTo(x + 14, y - 24); q.lineTo(x + 24, y - 13); q.lineTo(x + 14, y - 2); q.lineTo(x - 22, y - 2); q.closePath(); q.fill(); q.stroke(); starTo(q, x - 5, y - 13, 7, true); };
  const PROPS = [['tent', 62, 82, 44, 32], ['fire', 420, 84, 28, 30], ['pine', 38, 432, 22, 32], ['logs', 422, 446, 34, 18], ['pine', 32, 258, 22, 32], ['pine', 448, 250, 22, 32], ['pine', 92, 440, 22, 32], ['sign', 444, 352, 26, 32]];
  const setProps = () => { const G = geo(), x0 = G.ox - 8, y0 = G.oy - 8, x1 = G.ox + map[0].length*G.S + 8, y1 = G.oy + map.length*G.S + 8; PR = PROPS.filter(([k, x, y, hw, hh]) => (k != 'sign' || mode == 'p') && (x + hw < x0 || x - hw > x1 || y + hh < y0 || y - hh > y1)); };
  const pill = (x, y, ww, hh, fill) => { g.fillStyle = fill || 'rgba(20,32,24,.62)'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, x, y, ww, hh, hh/2); g.fill(); g.stroke(); };
  const TUFT = (() => { let s = 4242; const r = () => (s = (s*16807) % 2147483647) / 2147483647; return Array.from({length:46}, () => ({x:r()*w, y:r()*h, k:r()})); })();
  const icon = (i, x, y, col) => { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2.5; g.lineCap = 'round'; g.lineJoin = 'round';
    if (i == 0) { g.beginPath(); g.arc(x, y + 1, 7, Math.PI*1.1, Math.PI*.45); g.stroke(); g.beginPath(); g.moveTo(x - 11, y - 7); g.lineTo(x - 6.5, y - 1); g.lineTo(x - 1, y - 6.5); g.stroke(); }
    else if (i == 1) { g.beginPath(); g.arc(x, y, 7, -Math.PI*.35, Math.PI*1.35); g.stroke(); g.beginPath(); g.moveTo(x + 0.5, y - 11); g.lineTo(x + 4.5, y - 6); g.lineTo(x - 1.5, y - 3.5); g.stroke(); }
    else { g.beginPath(); g.moveTo(x - 5, y - 9); g.lineTo(x - 5, y + 9); g.stroke(); g.beginPath(); g.moveTo(x - 5, y - 8); g.lineTo(x + 8, y - 4); g.lineTo(x - 5, y); g.closePath(); g.fill(); g.stroke(); }
    g.lineCap = 'butt'; };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, w/2, h/2 - 92, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 56 + i*23, w - 28));
    g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, TOUCH ? 'How to play' : 'How to play (H)', w/2, HB.y + 25);
    if (mode == 'p' && st == 'over' && nextPr() >= 0) { g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, OB.x, OB.y, OB.w, OB.h, 18); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 14px '+A.font; A.FT(g, 'Next: level ' + (nextPr() + 1) + (TOUCH ? '' : ' (press N)'), w/2, OB.y + 23, OB.w - 14); }
    if (showOne()) { g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, OB.x, OB.y, OB.w, OB.h, 18); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 14px '+A.font; A.FT(g, oneT > 0 ? 'Again: the saved game is dropped' : 'Start at level 1' + (TOUCH ? '' : ' (press 1)'), w/2, OB.y + 23, OB.w - 14); }
    { const op = nightOpen(); g.fillStyle = op ? '#22344A' : '#EDE9D8'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, NB.x, NB.y, NB.w, NB.h, 18); g.fill(); g.stroke(); lampTo(g, NB.x + 24, NB.y + 18, .7, op); g.fillStyle = op ? '#F6E3A1' : '#015640'; g.font = '700 14px '+A.font; g.textAlign = 'center'; A.FT(g, op ? 'Night Camp  ·  ' + nightN() + '/' + LV2.length + ' lit' : 'Night Camp (locked)', w/2 + 10, NB.y + 23, NB.w - 60); }
    { const op = doneN() > 0; g.fillStyle = op ? '#F6E3A1' : '#EDE9D8'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, PB.x, PB.y, PB.w, PB.h, 18); g.fill(); g.stroke(); starTo(g, PB.x + 24, PB.y + 18, 10, op); g.fillStyle = '#015640'; g.font = '700 14px '+A.font; g.textAlign = 'center'; A.FT(g, op ? 'Practice  ·  ' + starN() + '/' + LV.length*3 + ' stars' : 'Practice (solve a level first)', w/2 + 10, PB.y + 23, PB.w - 60); } };
  const banY = () => map && geo().oy < 82 ? 6 : 46;   /* 47b: on a tall level the banner lies over the three pills for its 1.7 s (it used to cover the top wall; seen in laps 3 and 4) */
  const fxStep = dt => { if (oneT > 0) oneT -= dt; if (nbNote > 0) nbNote -= dt; if (overT > 0) overT -= dt; if (finT > 0) finT -= dt; if (bumpT > 0) bumpT -= dt; if (hintT > 0) hintT -= dt;
    if (aP && (aP.t += dt) >= (aP.bump ? .14 : .09)) aP = null; if (aC && (aC.t += dt) >= .09) aC = null;
    for (let i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > .9) pops.splice(i, 1);
    for (let i = pulses.length - 1; i >= 0; i--) if ((pulses[i].t += dt) > .45) pulses.splice(i, 1);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 260*dt; }
    if (banT > 0) { banT -= dt; if (banT <= 0 && banQ.length) { banTxt = banQ.shift(); banT = 1.7; } } };
  const offL = A.loop(dt => { t += dt; fxStep(dt); holdWalk(); const NT = mode == 'n', PT = mode == 'p';
    g.fillStyle = NT ? '#22323C' : '#2F4A38'; g.fillRect(0,0,w,h);
    g.lineCap = 'round'; g.lineWidth = 2; TUFT.forEach(q => { g.strokeStyle = NT ? (q.k < .5 ? '#2E4450' : '#1A2830') : q.k < .5 ? '#3E6149' : '#27402F'; g.beginPath(); g.moveTo(q.x - 4, q.y); g.lineTo(q.x - 2, q.y - 6 - q.k*3); g.moveTo(q.x, q.y); g.lineTo(q.x, q.y - 8 - q.k*3); g.moveTo(q.x + 4, q.y); g.lineTo(q.x + 2.5, q.y - 6 - q.k*3); g.stroke(); }); g.lineCap = 'butt';
    if (map) { const pk = mode + lvl + ':' + map.length + 'x' + map[0].length; if (pk != prKey) { prKey = pk; setProps(); } PR.forEach(([k, x, y]) => { if (k == 'tent') tentTo(g, x, y); else if (k == 'fire') fireTo(g, x, y, t); else if (k == 'pine') pineTo(g, x, y); else if (k == 'sign') signTo(g, x, y); else logsTo(g, x, y); }); }
    if (map) { const G = geo(), S = G.S, ox = G.ox, oy = G.oy;
      map.forEach((row, y) => row.forEach((ch, x) => { if (ch == '#' || (ch == ' ' && !inside(x, y))) return; const X = ox + x*S, Y = oy + y*S; g.fillStyle = NT ? ((x + y) % 2 ? '#C4B48C' : '#BBAA82') : (x + y) % 2 ? '#D9C28A' : '#D1B97E'; g.fillRect(X, Y, S, S); }));
      map.forEach((row, y) => row.forEach((ch, x) => { const X = ox + x*S, Y = oy + y*S; if (ch == '#') { wallTo(g, X, Y, S, x, y); return; } if (isTgt(ch)) markTo(g, X, Y, S); }));
      pulses.forEach(q => { const k = q.t/.45; g.strokeStyle = 'rgba(246,211,101,' + (1 - k) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(ox + q.x*S + S/2, oy + q.y*S + S/2, S*(.3 + k*.45), 0, TAU); g.stroke(); });
      map.forEach((row, y) => row.forEach((ch, x) => { if (!isCrate(ch)) return; let X = ox + x*S, Y = oy + y*S; if (aC && aC.x == x && aC.y == y) { const k = 1 - aC.t/.09; X -= aC.dx*S*k; Y -= aC.dy*S*k; } crateTo(g, X, Y, S, ch == '*'); }));
      let X = ox + P.x*S, Y = oy + P.y*S; if (aP) { if (aP.bump) { const k = Math.sin(Math.PI*aP.t/.14)*.16; X += aP.dx*S*k; Y += aP.dy*S*k; } else { const k = 1 - aP.t/.09; X -= aP.dx*S*k; Y -= aP.dy*S*k; } }
      const look = skNow(); g.fillStyle = 'rgba(43,42,38,.22)'; g.beginPath(); g.ellipse(X+S/2, Y+S*.86, S*.3, S*.09, 0, 0, TAU); g.fill();
      A.charAnim(g, X+S/2, Y+S/2, {seed:11, box:[-S*.55, -S*.62, S*1.1, S*1.2], feet:S*.36}, performance.now()/1000, g2 => { camperTo(g2, S, look, face); });   /* ART 5 */
      if (hintMark) { const HX = ox + hintMark.x*S + S/2, HY = oy + hintMark.y*S + S/2; g.strokeStyle = '#F9BF01'; g.lineWidth = 4; g.strokeRect(HX - S/2 + 2, HY - S/2 + 2, S - 4, S - 4);
        g.fillStyle = '#F9BF01'; g.beginPath(); const ax = HX + hintMark.dx*S*.75, ay = HY + hintMark.dy*S*.75; g.moveTo(ax + hintMark.dx*10, ay + hintMark.dy*10); g.lineTo(ax - hintMark.dy*9, ay + hintMark.dx*9); g.lineTo(ax + hintMark.dy*9, ay - hintMark.dx*9); g.fill(); }
      parts.forEach(p => { g.globalAlpha = Math.min(1, p.life*3); g.fillStyle = p.col; g.fillRect(p.x - p.sz/2, p.y - p.sz/2, p.sz, p.sz); }); g.globalAlpha = 1;
      pops.forEach(q => { g.globalAlpha = Math.min(1, (0.9 - q.t)*3); g.font = '700 14px '+A.font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y - q.t*26); g.fillStyle = '#FBF7EE'; g.fillText(q.txt, q.x, q.y - q.t*26); }); g.globalAlpha = 1; }
    if (NT && map && P) { /* night: one soft pool of lantern light around the camper */ const G = geo(), cx = G.ox + (P.x + .5)*G.S, cy = G.oy + (P.y + .5)*G.S, gr = g.createRadialGradient(cx, cy, 50, cx, cy, 300); gr.addColorStop(0, 'rgba(14,22,44,0)'); gr.addColorStop(1, 'rgba(14,22,44,.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (lvl >= DEEP0 && lvl < LV2.length) fliesDraw(t); }
    { const bm = NT ? nbOf(lvl) : bmOf(lvl), fl = map ? map.flat() : [], home = fl.filter(c2 => c2 == '*').length, all = home + fl.filter(c2 => c2 == '$').length;
      pill(8, 8, 104, 30); pill(118, 8, 232, 30); pill(356, 8, 116, 30); g.fillStyle = '#FBF7EE'; g.font = '700 14px '+A.font; g.textAlign = 'center';
      A.FT(g, (NT ? 'Night ' : 'Level ')+Math.min(lvl+1, LVS().length)+'/'+LVS().length, 60, 28, 96); A.FT(g, 'Moves '+(moves||0)+(bm ? '  ·  Best '+bm : '')+'  ·  Home '+home+'/'+all, 234, 28, 220); g.fillStyle = '#F6D365'; A.FT(g, NT ? (st == 'play' && lvl < LV2.length ? ((moves||0) <= N3(lvl) ? '3 moons: ' + N3(lvl) : (moves||0) <= N2(lvl) ? '2 moons: ' + N2(lvl) : '1 moon') : 'Lit ' + nightN() + '/' + LV2.length) : PT ? (st == 'play' ? ((moves||0) <= S3(lvl) ? '3 stars: ' + S3(lvl) : (moves||0) <= S2(lvl) ? '2 stars: ' + S2(lvl) : '1 star') : 'Stars ' + starN() + '/' + LV.length*3) : A.fmt(score||0), 414, 28, 104); }
    [TOUCH ? 'Undo' : 'Undo (Z)', TOUCH ? 'Restart' : 'Restart (R)', finT > 0 ? (TOUCH ? 'Tap again' : NT || PT ? 'Again to leave' : 'Again to finish') : NT || PT ? 'Back to camp' : 'Finish, cash in'].forEach((tx, i) => { const hot = i == 2 && finT > 0; pill(8 + i*w/3, h-42, w/3-16, 34, hot ? '#F6D365' : 'rgba(20,32,24,.62)'); const col = hot ? INK : '#FBF7EE'; g.font = '700 13px '+A.font; g.textAlign = 'left'; const tw = g.measureText(tx).width, x0 = i*w/3 + w/6 - (tw + 24)/2; icon(i, x0 + 8, h-25, col); g.fillStyle = col; A.FT(g, tx, x0 + 24, h-20); });
    if (hintT > 0) { const G = map ? geo() : null, tall = !!G && G.oy + map.length*G.S > h - 86, hy = tall ? h - 72 : h - 84, hh2 = tall ? 26 : 34;   /* 43f: on a tall level the line is slimmer and sits lower, so it no longer covers the bottom wall */ g.fillStyle = 'rgba(0,0,0,.75)'; rr(g, 10, hy, w - 20, hh2, 10); g.fill(); g.fillStyle = '#F9BF01'; g.textAlign = 'center'; let fs = 14; do { g.font = '700 ' + fs + 'px '+A.font; fs--; } while (fs > 9 && g.measureText(hintMsg).width > w - 36); A.FT(g, hintMsg, w/2, hy + hh2/2 + 5); }
    if (banT > 0 && st == 'play') { const k = Math.min(1, banT*4, (1.7 - banT)*6); g.globalAlpha = k; g.font = '700 15px '+A.font; const bw = Math.min(w - 24, g.measureText(banTxt).width + 36), by = banY(); pill(w/2 - bw/2, by, bw, 34, '#F6E3A1'); g.fillStyle = '#015640'; g.textAlign = 'center'; A.FT(g, banTxt, w/2, by + 22, bw - 20); g.globalAlpha = 1; }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    if (st == 'ready') overlay('CRATE CAMP', __skip ? ['Saved game: level '+(lvl+1)+', '+(moves||0)+' moves made.', (TOUCH ? 'Tap' : 'Tap or press Space')+' to go on.'] : ['Push every crate onto a red circle.', 'You can push, never pull. One crate at a time.', TOUCH ? 'Swipe, or tap beside the camper.' : 'Arrow keys or W A S D. Z takes a move back.', (TOUCH ? 'Tap' : 'Tap or press Space')+' to '+(startLvl() > 0 ? 'go on from level '+(startLvl()+1)+'.' : 'start.')]);
    if (st == 'over' && PT) { overlay(prGain > 0 ? (prGain == 1 ? 'NEW STAR!' : 'NEW STARS!') : 'PRACTICE', prMv ? ['Level ' + (prLv + 1) + ' solved in ' + prMv + ' moves' + (prBest ? '  ·  new best' : ''), starsOf(prLv) >= 3 ? 'Fewest moves: ' + bmOf(prLv) + '  ·  all 3 stars' : 'Fewest moves: ' + bmOf(prLv) + '  ·  next star at ' + (starsOf(prLv) == 2 ? S3(prLv) : S2(prLv)), newSk ? 'New look earned: ' + newSk + '!' : 'Trail stars: ' + starN() + '/' + LV.length*3, (TOUCH ? 'Tap' : 'Tap or press Space') + ' to go back to Crate Camp.'] : ['Level ' + (prLv + 1) + ' was left unsolved.', 'Trail stars: ' + starN() + '/' + LV.length*3, 'Practice pays no points and no tickets.', (TOUCH ? 'Tap' : 'Tap or press Space') + ' to go back to Crate Camp.'], '#F6D365'); stars3(g, w/2, h/2 - 152, 15, starsOf(prLv)); }
    else if (st == 'over' && NT) overlay(nightN() >= LV2.length ? 'ALL LANTERNS LIT!' : 'NIGHT CAMP', [nDone + ' night level' + (nDone == 1 ? '' : 's') + ' solved this visit', 'Lanterns lit: ' + nightN() + '/' + LV2.length + '  ·  Moons: ' + moonN() + '/' + LV2.length*3, newSk ? 'New look earned: ' + newSk + '!' : 'Night Camp pays no points and no tickets.', (TOUCH ? 'Tap' : 'Tap or press Space') + ' to go back to Crate Camp.'], '#F6D365');
    else if (st == 'over') overlay(solved >= LV.length ? 'ALL CRATES CAMPED!' : 'NICE PUSHING', [A.fmt(score||0)+' points  ·  '+solved+' level'+(solved == 1 ? '' : 's')+' this game', 'Crates ever pushed: '+A.fmt(rn('pu'))+'  ·  Levels ever solved: '+doneN()+'/'+LV.length, newSk ? 'New look earned: '+newSk+'!' : (score > 0 && score >= rn('bs') ? 'That is your best score here.' : 'Best score here: '+A.fmt(rn('bs'))), (TOUCH ? 'Tap' : 'Tap or press Space')+' to play again.'], solved >= LV.length ? '#F6D365' : null); });
  const inside = (x, y) => { let l = false, r2 = false; for (let i = 0; i < x; i++) if (map[y][i] == '#') l = true; for (let i = x+1; i < map[y].length; i++) if (map[y][i] == '#') r2 = true; return l && r2; };
  // ---- 39c: How to play card (rules, the pieces, best moves for every level, records, camper looks) ----
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = pg => { if (helpOpen || st == 'play') return; helpOpen = true; helpPage = pg == 1 || pg == 2 ? pg : 0; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'cc-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 13px;width:460px;max-height:510px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpAt = performance.now(); const fresh = () => performance.now() - helpAt < 350; helpEl.onclick = () => { if (!fresh()) closeHelp(); };   /* 41m: on a phone the tap that opened the card also clicks whatever the card put under the finger: nothing in the card listens for the first 0.35 s */
    const line = (hd, tx) => { const d = mk('div', 'font-size:12px;line-height:1.27;margin:0 0 4px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    { const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 3px'); ['How to play', 'Night Camp', 'Practice'].forEach((nm, i) => { const on = i == helpPage, tb = mk('button', 'flex:1;border:'+(on ? '2px' : '1.5px')+' solid '+INK+';border-radius:999px;padding:0 6px;line-height:1.2;font-family:'+A.font+';font-weight:700;font-size:'+(on ? 14 : 13)+'px;cursor:pointer;color:#015640;background:'+(on ? '#F6E3A1' : '#EDE9D8'), nm); tb.dataset.gp = 'cc-tab' + i; tb.onclick = ev => { if (i == helpPage || fresh()) return; closeHelp(); openHelp(i); helpAt = 0; if (ev && ev.detail === 0) { const nt = helpEl && helpEl.querySelector('[data-gp=cc-tab' + i + ']'); if (nt) nt.focus(); } }; tabs.appendChild(tb); }); card.appendChild(tabs); }
    const okBtn = () => { const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'cc-ok'; ok.onclick = () => { if (!fresh()) closeHelp(); }; card.appendChild(ok); helpEl.appendChild(card); const sty = mk('style', '', '[data-gp=cc-card] button:focus-visible{outline:3px solid #C8503C;outline-offset:1px}'); helpEl.appendChild(sty); wrapEl.appendChild(helpEl); };
    if (helpPage == 1) { const op = nightOpen(), lit = nightN();
      line('Night Camp.', LV2.length + ' more levels, played by lantern light. The rules are the same.');
      line('No points.', 'Night Camp pays no points and no tickets, and is not saved in the middle of a level. Each night you solve lights a lantern and keeps your fewest moves.');
      line('Open.', 'Solve ' + NEED_N + ' different Crate Camp levels to open it. Each night opens the next.');
      line('Deep Night.', 'Nights ' + (DEEP0 + 1) + ' to ' + LV2.length + ', the hardest, with fireflies. Night ' + DEEP0 + ' opens them.');
      line('Campers.', LAMP_NEED + ' lanterns earn the Lantern look, all ' + LV2.length + ' the Firefly look.');
      line('Moons.', 'Every night has 3 moons: 1 for solving it, 2 and 3 for fewer moves. Play a lit night again to earn more. ' + MOON_NEED + ' of the ' + LV2.length*3 + ' moons earn the Moon Cap.');
      if (!op) { const d = mk('div', 'font-size:12.5px;font-weight:700;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:4px 8px;margin:4px 0', 'Locked: ' + doneN() + ' of ' + NEED_N + ' different levels solved so far.'); d.dataset.gp = 'cc-nlock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;background:'+(nbNote > 0 ? '#F6D365' : '#F6E3A1')+';border:1.5px solid '+INK+';border-radius:8px;padding:4px 8px;margin:4px 0', 'A saved game is waiting. Go on with it or finish it first, then come back here.'); d.dataset.gp = 'cc-nwait'; card.appendChild(d); }
      const tot = mk('div', 'font-size:13px;font-weight:700;margin:4px 0 3px', 'Lanterns lit: ' + lit + '/' + LV2.length + '  ·  Moons: ' + moonN() + '/' + LV2.length*3); tot.dataset.gp = 'cc-ntot'; tot.dataset.moons = moonN(); card.appendChild(tot);
      const ng = mk('div', 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px'); ng.dataset.gp = 'cc-night';
      LV2.forEach((_, i) => { const b = nbOf(i), can = nlOpen(i) && !__skip && !quizUp, bt = mk('button', 'border:1.5px solid '+INK+';border-radius:10px;background:'+(b ? '#DCEBD0' : can ? '#F6E3A1' : '#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:'+(can ? 'pointer' : 'default')+';opacity:'+(nlOpen(i) ? 1 : .55)); bt.dataset.nl = i; if (i >= DEEP0) bt.dataset.deep = '1'; bt.dataset.open = nlOpen(i) ? '1' : '0'; bt.dataset.best = b; bt.dataset.moons = moonsOf(i);
        const cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; cv.style.cssText = 'width:30px;height:30px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(5/3, 5/3); lampTo(q, 18, 19, 1, b > 0); if (i >= DEEP0) flyTo(q, 30, 8, 3.4, .5, b > 0 ? 1 : 0);
        const mc = document.createElement('canvas'); mc.width = 120; mc.height = 40; mc.style.cssText = 'width:60px;height:20px;display:block;margin:0 auto'; const mq = mc.getContext('2d'); mq.scale(2, 2); moons3(mq, 30, 11.5, 7, moonsOf(i));
        const ms = moonsOf(i); bt.append(cv, mc, mk('div', '', 'Night ' + (i + 1)), mk('div', 'font-size:10.5px;font-weight:600;white-space:nowrap', b ? 'Best ' + b : nlOpen(i) ? 'Play' : 'Locked'), mk('div', 'font-size:10px;font-weight:600;white-space:nowrap;letter-spacing:-.2px;min-height:12px', !b ? '' : ms < 3 ? 'moon at ' + (ms == 2 ? N3(i) : N2(i)) : b <= OPT2[i] ? 'perfect' : 'can be ' + OPT2[i])); bt.dataset.perfect = b > 0 && b <= OPT2[i] ? '1' : '0'; if (can) bt.onclick = () => { if (!fresh()) nightStart(i); }; ng.appendChild(bt); });
      card.appendChild(ng); okBtn(); return; }
    if (helpPage == 2) { const tot = starN(), any = doneN() > 0;
      line('Practice.', 'Play any Crate Camp level you have solved again, as often as you like.');
      line('No points.', 'Practice pays no points and no tickets, and it is not saved in the middle of a level. It keeps your fewest moves.');
      line('Trail stars.', 'Every level has 3 stars: 1 for solving it, 2 and 3 for using fewer moves. Undo counts a move; Restart starts the count again. Stars from a normal game count too.');
      line('Medal camper.', 'Earn ' + STAR_NEED + ' of the ' + LV.length*3 + ' stars for the Medal look.');
      if (!any) { const d = mk('div', 'font-size:12.5px;font-weight:700;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:4px 8px;margin:4px 0', 'Nothing to practise yet: solve a level in Crate Camp first.'); d.dataset.gp = 'cc-plock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;background:'+(nbNote > 0 ? '#F6D365' : '#F6E3A1')+';border:1.5px solid '+INK+';border-radius:8px;padding:4px 8px;margin:4px 0', 'A saved game is waiting. Go on with it or finish it first, then come back here.'); d.dataset.gp = 'cc-pwait'; card.appendChild(d); }
      const tt = mk('div', 'font-size:13px;font-weight:700;margin:4px 0 3px', 'Trail stars: ' + tot + '/' + LV.length*3); tt.dataset.gp = 'cc-ptot'; card.appendChild(tt);
      const pg2 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); pg2.dataset.gp = 'cc-prac';
      LV.forEach((_, i) => { const bst = bmOf(i), sn = starsOf(i), can = bst > 0 && !__skip && !quizUp, bt = mk('button', 'border:1.5px solid '+INK+';border-radius:10px;background:'+(sn >= 3 ? '#DCEBD0' : bst ? '#F6E3A1' : '#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:'+(can ? 'pointer' : 'default')+';opacity:'+(bst ? 1 : .55)); bt.dataset.pl = i; bt.dataset.open = bst ? '1' : '0'; bt.dataset.stars = sn; bt.dataset.best = bst;
        const cv = document.createElement('canvas'); cv.width = 120; cv.height = 44; cv.style.cssText = 'width:60px;height:22px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); stars3(q, 30, 13, 7.5, sn);
        bt.append(cv, mk('div', '', 'Level ' + (i + 1)), mk('div', 'font-size:10.5px;font-weight:600', !bst ? 'Not solved yet' : sn >= 3 ? (bst <= OPT[i] ? 'Best ' + bst + ' · perfect' : 'Best ' + bst + ' · can be ' + OPT[i]) : 'Best ' + bst + ' · star at ' + (sn == 2 ? S3(i) : S2(i)))); if (can) bt.onclick = () => { if (!fresh()) practiceStart(i); }; pg2.appendChild(bt); });
      card.appendChild(pg2); okBtn(); return; }
    line('Goal.', 'Push every crate onto a red circle. A crate on a circle turns green and gets a tick.');
    line('Move.', TOUCH ? 'Swipe, or tap beside the camper. Hold a swipe to keep walking.' : 'Arrow keys or W A S D. With a finger: swipe (hold it to keep walking) or tap beside the camper.');
    line('Push.', 'Walk into a crate to push it. You can never pull, and never push two at once. A crate in a corner with no circle is stuck.');
    line('Undo.', (TOUCH ? 'Undo' : 'Z')+' takes back one move (it still counts as a move). '+(TOUCH ? 'Restart' : 'R')+' starts the level again. Hint walks you to the next right push.');
    line('Score.', 'Fewer moves is more points, and later levels are worth more. Finish ends the game and cashes in; it asks twice.');
    const pc = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;margin:3px 0 0'); pc.dataset.gp = 'cc-pieces';
    [['Crate', (q) => crateTo(q, 0, 0, 30, false)], ['Circle', (q) => { q.fillStyle = '#D9C28A'; q.fillRect(2, 2, 26, 26); markTo(q, 0, 0, 30); }], ['Home', (q) => crateTo(q, 0, 0, 30, true)], ['Rock wall', (q) => wallTo(q, 0, 0, 30, 0, 0)]].forEach(([n, fn]) => { const d = mk('div', 'font-size:11px;font-weight:700'), cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; cv.style.cssText = 'width:30px;height:30px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); d.dataset.piece = n; d.append(cv, document.createTextNode(n)); pc.appendChild(d); });
    card.appendChild(pc);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'Fewest moves on each level (this device)'));
    const lg = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center'); lg.dataset.gp = 'cc-lv';
    LV.forEach((_, i) => { const b = bmOf(i), d = mk('div', 'background:'+(b ? '#DCEBD0' : '#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:10px;font-weight:600', 'Level '+(i+1)), mk('div', 'font-size:14px;font-weight:700;line-height:1.1', b ? String(b) : '-')); d.lastChild.dataset.lv = i; lg.appendChild(d); });
    card.appendChild(lg);
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;margin:5px 0 0'); grid.dataset.gp = 'cc-rec';
    [['Best score', rn('bs'), 'bs'], ['Levels solved', rn('n'), 'n'], ['Crates pushed', rn('pu'), 'pu'], ['Games finished', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'Your camper (solve more different levels to earn more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat(' + SK.length + ',1fr);gap:3px'); const cur = skNow(), dn = doneN();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 1px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 72; cv.height = 72; cv.style.cssText = 'width:36px;height:36px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(18, 21); camperTo(q, 32, e.k, [0, 1]);
      bt.append(cv, mk('div', 'white-space:nowrap;font-size:9.5px;letter-spacing:-.2px', open ? e.n : e.deep ? LV2.length + ' nights' : e.moon ? e.moon + ' moons' : e.stars ? e.stars + ' stars' : e.night ? 'Night Camp' : e.need+' levels')); if (open) bt.onclick = ev => { if (fresh()) return; REC.sk = e.k; saveRec(); closeHelp(); openHelp(); helpAt = 0; if (ev && ev.detail === 0) { const nb2 = helpEl && helpEl.querySelector('[data-sk=' + e.k + ']'); if (nb2) nb2.focus(); } }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const cardBtns = () => helpEl ? [...helpEl.querySelectorAll('button')].filter(b2 => b2.dataset.open != '0') : [];
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { /* 45f: Tab and Shift+Tab go round the card's own buttons (they used to walk out into the page behind it) */ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L = cardBtns(); if (!L.length) return; const cur = L.indexOf(document.activeElement), nx = e.shiftKey ? (cur <= 0 ? L.length - 1 : cur - 1) : (cur + 1) % L.length; try { L[nx].focus({focusVisible:true}); } catch(e2) { L[nx].focus(); } return; }
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }
    if (e.key == 'Enter' || e.key == ' ') { const f = document.activeElement; if (f && helpEl && helpEl.contains(f) && f.tagName == 'BUTTON' && f.matches(':focus-visible')) { e.stopPropagation(); e.stopImmediatePropagation(); return; } }   /* 43f: Enter or Space on a card button reached with Tab presses it (they used to close the card) */ if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);
  load(); A._dbg = A._dbg || {}; A._dbg.crate = { s: () => ({st, lvl, moves, left: map ? map.flat().filter(c2 => c2 == '$').length : -1, busy: hintBusy, msg: hintMsg}), hint: () => runHint(false), solve: () => solveFrom(map, P, 250000), go: n => { loadTk++; won = false; lvl = n; st = 'play'; load(); }, move: (dx, dy) => move(dx, dy),
    gp: () => ({st, lvl, moves, score, solved, won, P:{...P}, face, map:map.map(r => r.join('')), hist:hist.length, pops:pops.map(q => q.txt), parts:parts.length, pulses:pulses.length, aP:!!aP, aC:!!aC, ban:banT > 0 ? banTxt : '', banQ:banQ.slice(), helpOpen, HB, OB, NB, PB, mode, stars:LV.map((_, i) => starsOf(i)), starN:starN(), STAR_NEED, moons:LV2.map((_, i) => moonsOf(i)), moonN:moonN(), MOON_NEED, LAMP_NEED, DEEP0, banY:banY(), flies:mode == 'n' && lvl >= DEEP0 && lvl < LV2.length ? FLY.length : 0, OPT2, N3:LV2.map((_, i) => N3(i)), N2:LV2.map((_, i) => N2(i)), nextPr:nextPr(), foc:(document.activeElement && helpEl && helpEl.contains(document.activeElement)) ? (document.activeElement.dataset.gp || (document.activeElement.dataset.sk ? 'sk-' + document.activeElement.dataset.sk : document.activeElement.dataset.nl != null ? 'nl-' + document.activeElement.dataset.nl : document.activeElement.dataset.pl != null ? 'pl-' + document.activeElement.dataset.pl : '?')) : '', fv:!!(document.activeElement && helpEl && helpEl.contains(document.activeElement) && document.activeElement.matches(':focus-visible')), S3:LV.map((_, i) => S3(i)), S2:LV.map((_, i) => S2(i)), OPT, prMv, prGain, prBest, prLv, nDone, helpPage, oneT, nbNote:nbNote > 0, keep:!!keep, bad:!!badSnap, nightOpen:nightOpen(), nightN:nightN(), props:PR.map(q => q[0]).join(), swipe:swipe ? swipe.n : -1, quizUp, one:showOne(), rec:REC, recBad, look:skNow(), newSk, overT, finT, pushes, hintT, skip:__skip, touch:TOUCH, geo:geo()}),
    help: pg => { openHelp(pg); helpAt = 0; }, art: {flyTo, camperTo}, ban: s2 => banner(s2), night: i => nightStart(i), practice: i => practiceStart(i), lv: () => LV.map(r => r.slice()), hintMsg: (m, tt) => { hintMsg = m; hintT = tt; }, back: () => backToClassic(), snapNow: () => snapFn(), lv2: () => LV2.map(r => r.slice()), solveLv: L => { const W = Math.max(...L.map(x => x.length)), m = L.map(r => r.padEnd(W, ' ').split('')); let p = null; m.forEach((row, y) => row.forEach((ch, x) => { if (ch == '@' || ch == '+') { p = {x, y}; row[x] = ch == '+' ? '.' : ' '; } })); const f = m.flat(); return {cr:f.filter(c2 => c2 == '$' || c2 == '*').length, tg:f.filter(c2 => c2 == '.' || c2 == '*').length, sol:solveFrom(m, p, 250000)}; }, set: o => { if (o.rec) { Object.assign(REC, o.rec); saveRec(); } if (o.oneT != null) oneT = o.oneT; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.finT != null) finT = o.finT; if (o.moves != null) moves = o.moves; } };
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 39c: in the short gap after a solved level the save holds the NEXT level, fresh (it used to hold the solved board under the next level's number)
  // 41m: a saved game that waits on the start screen is handed back as it was loaded (it used to be dropped there); a save that fails the check is never loaded and is handed back until a new game starts; Night Camp is not saved
  const okSnap = o => !!o && typeof o == 'object' && o.v == 1 && Number.isInteger(o.lvl) && o.lvl >= 0 && o.lvl <= LV.length && Number.isFinite(o.score) && o.score >= 0 && Number.isFinite(o.solved) && o.solved >= 0 && Number.isFinite(o.moves) && o.moves >= 0;
  const okMap = o => { const L = LV[o.lvl]; if (!L || !Array.isArray(o.map) || o.map.length != L.length || !o.P || !Number.isInteger(o.P.x) || !Number.isInteger(o.P.y)) return false; const W = Math.max(...L.map(x => x.length));
    for (let y = 0; y < L.length; y++) { const r = o.map[y]; if (!Array.isArray(r) || r.length != W) return false; for (let x = 0; x < W; x++) { const ch = r[x]; if (typeof ch != 'string' || ch.length != 1 || !'# .$*'.includes(ch) || (ch == '#') != ((L[y][x] || ' ') == '#')) return false; } }
    const pc = o.map[o.P.y] && o.map[o.P.y][o.P.x]; return pc == ' ' || pc == '.'; };
  const snapFn = () => { if (mode != 'c') return badSnap || null; if (__skip && keep) return keep; if (st != 'play') return badSnap || null; if (!won) return {v:1, lvl, score, solved, map, P, moves};
    const m = LV[lvl].map(r => r.padEnd(Math.max(...LV[lvl].map(x => x.length)), ' ').split('')); let p = {x:1, y:1}; m.forEach((row, y) => row.forEach((ch, x) => { if (ch == '@' || ch == '+') { p = {x, y}; row[x] = ch == '+' ? '.' : ' '; } })); return {v:1, lvl, score, solved, map:m, P:p, moves:0}; };
  api.snap && api.snap(snapFn);
  { const R0 = api.resume; if (R0 != null && !okSnap(R0)) badSnap = R0; else if (R0 && R0.v == 1) { try { keep = JSON.parse(JSON.stringify(R0)); const cp = JSON.parse(JSON.stringify(R0)); lvl = cp.lvl; score = cp.score; solved = cp.solved; hist = []; api.score(score); let good = false;
      if (okMap(cp)) { const f = cp.map.flat(), cr = f.filter(c2 => c2 == '$' || c2 == '*').length, tg = f.filter(c2 => c2 == '.' || c2 == '*').length; if (cr == tg && f.includes('$')) { map = cp.map; P = {x:cp.P.x, y:cp.P.y}; moves = cp.moves; aP = aC = null; good = true; } }
      if (!good) { lvl = Math.min(lvl, LV.length-1); load(); } __skip = true; st = 'ready'; } catch(e) { console.error('[save] sokoban resume failed', e); } } }
  return () => { loadTk++; offK(); offL(); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); try { delete A._dbg.crate; } catch(e) {} };
}});

// =====================================================================================================
// AIR HOCKEY — first to 7 against the computer.
// =====================================================================================================
A.register('airhockey', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const {c,g,w,h} = A.canvas(host, 400, 600); c.style.touchAction = 'none';
  // 38q (Games Polish, lap 1): the table is centred in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:400px;height:600px;margin:0 auto'; wrap.dataset.gp = 'ah-wrap'; host.appendChild(wrap); wrap.appendChild(c);
  const K = keysDown(), GOAL = 120; let st = 'ready', me, ai, puck, sMe, sAi, t = 0, quiz = false, ptr = null, serveT = 0, rally = 0, score = 0;

  // ---- 38q (Games Polish, lap 1): drawn table, goal moment, hit sparks, records, mallet badges, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  // records live on this device only (like wl-2048-rec). They only ever go up, except the running win streak, which a loss ends.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-hockey-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => Math.max(0, Math.floor(+REC[k] || 0));
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-hockey-rec', JSON.stringify(REC)); } catch(e) {} };
  const EM = [{k:'plain', n:'Plain', need:0}, {k:'leaf', n:'Leaf', need:1}, {k:'pine', n:'Pine', need:3}, {k:'star', n:'Star', need:7}, {k:'bull', n:'Bullseye', need:0, lock:'Gold medal', ok:() => rn('tm') >= 3 || rn('um') >= 3}];   /* 44x: the Bullseye badge is for a Gold medal on either range */
  const emOk = e => e.ok ? e.ok() : rn('w') >= e.need;
  const emNow = () => { const e = EM.find(x => x.k == REC.em); return e && emOk(e) ? e.k : 'plain'; };
  let gT = 0, gMine = false, gPts = 0, shT = 0, parts = [], trail = [], newEm = '', helpOpen = false, helpEl = null;
  // ---- 40z (Games Polish, lap 2): a saved match is kept until it is continued, pause, own-finger drag, puck choice, the Champion match ----
  let champ = false, paused = false, overT = 0, pend = null, badSnap = null, pid = null, pops = [], newPk = '', newBest = false, helpPage = 0;
  // ---- 42w (Games Polish, lap 3): the Bullseye Range (a solo side game with its own records), the BANK SHOT pop, the card's third page, a hidden page pauses ----
  let range = false, tg = [], tNext = 0, tDone = 0, rT = 0, rPen = 0, rWon = false, rNewBest = false, rMedal = 0, lastHit = '', bank = false;
  const RANGE_NEED = 2, RN = 12, RCAP = 180, GOLD = 30, SILVER = 45, TB = {x:w/2 - 104, y:h/2 + 180, w:208, h:40};
  const SPOT = [[90,150],[310,110],[200,215],[60,250],[340,235],[200,85],[120,95],[285,180],[70,190],[330,70],[160,250],[250,130]];
  // ---- 44x (Games Polish, lap 4): the Drift Range (the targets slide on rails; own records ub / un / um), the Bullseye badge, H and Tab on the card ----
  let drift = false, kbFoc = false, driftNew = false; const DRIFT_NEED = 1, GOLD2 = 40, SILVER2 = 60, TOUCHK = s2 => TOUCH ? '' : ' ('+s2+')';
  const SPOT2 = [[200,120],[100,190],[300,175],[200,60],[80,110],[320,150],[200,135],[140,165],[260,90],[60,180],[340,70],[200,185]];   /* no rail runs under the pause button */
  const driftOpen = () => rn('tn') >= DRIFT_NEED;
  const rangeOpen = () => rn('w') + rn('l') >= RANGE_NEED;
  // ---- 46k (Games Polish, lap 5): medals in six places (worked out from the records, NO new record field), the card's Medals page, the Dusk table (`th`), a Drift Range button on the table, OFF THE POST, hit rings ----
  const MD = [{n:'Match Wins', k:'w', lim:[1, 5, 15], u:'wins'}, {n:'Win Streak', k:'bs', lim:[2, 3, 5], u:'wins in a row'}, {n:'Long Rally', k:'br', lim:[6, 9, 12], u:'hits'}, {n:'Champion', k:'cw', lim:[1, 2, 4], u:'wins'}, {n:'Bullseye Range', k:'tm', lim:[1, 2, 3], own:1}, {n:'Drift Range', k:'um', lim:[1, 2, 3], own:1}];
  const MDN = ['', 'Bronze', 'Silver', 'Gold'], mdOf = e => { const v = rn(e.k); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; };
  const mdAll = () => MD.map(mdOf), mdPts = () => mdAll().reduce((x, y) => x + y, 0), DUSK_NEED = 6, DB = {x:w/2 - 104, y:h/2 + 228, w:208, h:40};
  const duskOpen = () => mdPts() >= DUSK_NEED, duskOn = () => duskOpen() && REC.th === 1;
  let md0 = null, newMd = '', newMdT = 0, newDusk = false, rings = [], postT = -9;
  const mdSnap = () => { md0 = mdAll(); newMd = ''; newMdT = 0; newDusk = false; rings.length = 0; };
  /* called when a match or a range ends, after its records are counted and before they are written: names the best medal this game brought; the Dusk table is put on the first time it opens */
  const mdCheck = () => { if (!md0) return; const had = md0.reduce((x, y) => x + y, 0) >= DUSK_NEED, now = mdAll(); let best = -1; now.forEach((m, i) => { if (m > md0[i] && (best < 0 || m > now[best])) best = i; });
    if (best >= 0) { newMd = MDN[now[best]]+' medal: '+MD[best].n; newMdT = now[best]; } if (!had && duskOpen()) { newDusk = true; if (REC.th == null) REC.th = 1; } md0 = now; };
  const moon = (q, x, y, s) => { q.lineJoin = 'round'; q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.13); q.beginPath(); q.arc(x, y, s, 1.1, TAU - 1.1, false); q.arc(x + s*.45, y, s*.891, -Math.PI/2, Math.PI/2, true); q.closePath(); q.fill(); q.stroke(); };
  const star4 = (q, x, y, s) => { q.lineJoin = 'round'; q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 1.5; q.beginPath(); for (let i = 0; i < 8; i++) { const a2 = -Math.PI/2 + i*Math.PI/4, r2 = i % 2 ? s*.38 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a2)*r2, y + Math.sin(a2)*r2); } q.closePath(); q.fill(); q.stroke(); };
  const medalOf = sec => sec <= (drift ? GOLD2 : GOLD) ? 3 : sec <= (drift ? SILVER2 : SILVER) ? 2 : 1;
  const bull = (q, x, y, r) => { const D = (r2, f, lw) => { q.beginPath(); q.arc(x, y, r2, 0, TAU); q.fillStyle = f; q.fill(); q.lineWidth = lw; q.strokeStyle = INK; q.stroke(); };
    D(r, '#F3EBD2', Math.max(1.5, r*.16)); D(r*.72, '#D0604E', Math.max(1, r*.09)); D(r*.44, '#F3EBD2', Math.max(1, r*.09)); D(r*.18, '#E2B84A', Math.max(1, r*.09)); };
  const medal = (q, m, x, y, s) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.2, s*.14); q.fillStyle = m ? '#4A5A78' : '#CFCBB8';
    for (const d of [-1, 1]) { q.beginPath(); q.moveTo(x + d*s*.15, y - s*.2); q.lineTo(x + d*s*.75, y - s*1.25); q.lineTo(x + d*s*.3, y - s*1.25); q.lineTo(x - d*s*.2, y - s*.3); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = ['#EDE9D8', '#C98F4E', '#CFCBB8', '#E2B84A'][m] || '#EDE9D8'; q.beginPath(); q.arc(x, y + s*.3, s*.7, 0, TAU); q.fill(); q.stroke();
    if (m) { q.lineWidth = Math.max(1, s*.09); q.beginPath(); q.arc(x, y + s*.3, s*.42, 0, TAU); q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; q.beginPath(); q.arc(x - s*.3, y + s*.02, s*.14, 0, TAU); q.fill(); } };
  const spawnT = () => { if (tNext < RN) { const sp = (drift ? SPOT2 : SPOT)[tNext++]; tg.push({x:sp[0], y:sp[1], r:17, up:true, f:0, born:t, vx:drift ? (tNext % 2 ? 1 : -1)*(44 + (tNext % 3)*16) : 0}); } };
  const endRange = won => { st = 'over'; overT = .7; rWon = won; paused = false;
    if (won) { const v = Math.max(1, Math.round(rT*10)); rT = v/10; const kb = drift ? 'ub' : 'tb', kn = drift ? 'un' : 'tn', km = drift ? 'um' : 'tm', hadB = emOk(EM[4]), hadD = driftOpen(); REC[kn] = rn(kn) + 1; if (!rn(kb) || v < rn(kb)) { REC[kb] = v; rNewBest = true; } rMedal = medalOf(v/10); if (rMedal > rn(km)) REC[km] = rMedal;
      if (!hadB && emOk(EM[4])) { REC.em = 'bull'; newEm = 'Bullseye'; } driftNew = !hadD && driftOpen(); burst(w/2, h/2 - 60, 40, 360, ['#E2B84A', '#FBF7EE', '#D0604E']); }
    mdCheck(); saveRec(); A.sfx(won ? 'win' : 'over'); };
  const rangeHit = () => { for (const q of tg) { if (!q.up || t - q.born < .25) continue; const dx = puck.x - q.x, dy = puck.y - q.y, d = Math.hypot(dx, dy); if (d >= q.r + puck.r) continue;
      q.up = false; q.f = .3; tDone++; REC.tk = rn('tk') + 1; const nx = d > 0 ? dx/d : 0, ny = d > 0 ? dy/d : 1, rv = puck.vx*nx + puck.vy*ny; if (rv < 0) { puck.vx -= 1.7*rv*nx; puck.vy -= 1.7*rv*ny; }
      A.tone(520 + tDone*40, .06, 'triangle', .05); burst(q.x, q.y, 8, 200, ['#F3EBD2', '#D0604E', '#E2B84A']); pop(tDone+' of '+RN, q.x, q.y - 26);
      if (tDone >= RN) { endRange(true); return; } spawnT(); } };
  const CHAMP_NEED = 3, CB = {x:w/2 - 104, y:h/2 + 132, w:208, h:40}, PB = {x:w - 24, y:h/2 - 76, r:14};
  const PK = [{k:'classic', n:'Classic', need:'', ok:() => true}, {k:'acorn', n:'Acorn', need:'Rally of 6', ok:() => rn('br') >= 6}, {k:'snow', n:'Snow', need:'5 wins', ok:() => rn('w') >= 5}, {k:'sun', n:'Sun', need:'Beat Champion', ok:() => rn('cw') >= 1}];
  const pkNow = () => { const e = PK.find(x => x.k == REC.pk); return e && e.ok() ? e.k : 'classic'; };
  const pkOpen = () => PK.filter(e => e.ok()).map(e => e.k);
  let pk0 = pkOpen();
  const pkCheck = () => { const ne = PK.find(e => e.ok() && !pk0.includes(e.k)); if (ne) { REC.pk = ne.k; newPk = ne.n; } pk0 = pkOpen(); };
  const puckArt = (q, k, x, y, r) => { const lw = Math.max(1.5, r*.16); q.lineCap = 'round'; q.lineJoin = 'round';
    const D = (r2, f, l2, sc) => { q.beginPath(); q.arc(x, y, r2, 0, TAU); if (f) { q.fillStyle = f; q.fill(); } if (l2) { q.lineWidth = l2; q.strokeStyle = sc || INK; q.stroke(); } };
    if (k == 'acorn') { D(r - 1, '#C98F4E', lw); q.fillStyle = '#8A5A3C'; q.beginPath(); q.arc(x, y, r - 1, Math.PI*1.08, Math.PI*1.92); q.closePath(); q.fill(); q.lineWidth = lw; q.strokeStyle = INK; q.stroke();
      q.lineWidth = lw*.6; for (const dx of [-.3, .3]) { q.beginPath(); q.moveTo(x + dx*r, y - r*.7); q.lineTo(x + dx*r, y - r*.42); q.stroke(); } q.fillStyle = '#F3EBD2'; q.beginPath(); q.arc(x - r*.3, y + r*.3, r*.14, 0, TAU); q.fill(); }
    else if (k == 'snow') { D(r - 1, '#D5E7EC', lw); q.strokeStyle = '#4F7F92'; q.lineWidth = lw*.8; for (let i = 0; i < 3; i++) { const a = i*Math.PI/3 + Math.PI/6; q.beginPath(); q.moveTo(x - Math.cos(a)*r*.6, y - Math.sin(a)*r*.6); q.lineTo(x + Math.cos(a)*r*.6, y + Math.sin(a)*r*.6); q.stroke(); } D(r*.17, '#FBF7EE', lw*.6, '#4F7F92'); }
    else if (k == 'sun') { D(r - 1, '#E2B84A', lw); q.strokeStyle = INK; q.lineWidth = lw*.6; for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; q.beginPath(); q.moveTo(x + Math.cos(a)*r*.56, y + Math.sin(a)*r*.56); q.lineTo(x + Math.cos(a)*r*.74, y + Math.sin(a)*r*.74); q.stroke(); } D(r*.36, '#F6E3A1', lw*.7); }
    else { D(r - 1, '#3A3833', lw); D(r*.62, null, r*.125, '#A7A396'); D(r*.19, '#E2B84A'); } };
  const pop = (s2, x, y) => { pops.push({s:s2, x:clamp(x, 44, w - 44), y, life:.9}); if (pops.length > 4) pops.shift(); };
  const inBox = (q, b2) => q.x >= b2.x && q.x <= b2.x + b2.w && q.y >= b2.y && q.y <= b2.y + b2.h;
  const showCB = () => st != 'play' && !__skip;
  const setPause = on => { if (st != 'play' || quiz) return; paused = !!on; ptrDown = false; pid = null; if (!paused) serveT = Math.max(serveT, .5); };
  const onBlur = () => { if (st == 'play' && !quiz) setPause(true); };
  window.addEventListener('blur', onBlur);
  const onVis = () => { if (document.hidden) onBlur(); }; document.addEventListener('visibilitychange', onVis);
  const HB = {x:w/2 - 78, y:h/2 + 84, w:156, h:40};   /* the How to play button on the start and end screens */
  const burst = (x, y, n, sp, cols, up) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = up == null ? Math.random()*TAU : up + (Math.random() - .5)*2.2, v = sp*(.35 + Math.random()*.65); parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:.45 + Math.random()*.35, max:.8, col:cols[i % cols.length], sz:2.5 + Math.random()*2.5}); } if (parts.length > 90) parts.splice(0, parts.length - 90); };
  const celebrate = (mine, pts) => { gT = 1.15; gMine = mine; gPts = pts; if (!A.lowFx) { shT = .22; burst(w/2, mine ? 14 : h - 14, 22, 300, mine ? ['#E2B84A', '#FBF7EE', '#3F9B5B'] : ['#D9523F', '#FBF7EE'], mine ? Math.PI/2 : -Math.PI/2); } };
  const emblem = (q, k, x, y, s) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.2, s*.16);
    if (k == 'leaf') { q.fillStyle = '#DCE8B0'; q.beginPath(); q.moveTo(x - s*.75, y + s*.75); q.quadraticCurveTo(x - s*.9, y - s*.7, x + s*.8, y - s*.8); q.quadraticCurveTo(x + s*.75, y + s*.85, x - s*.75, y + s*.75); q.fill(); q.stroke(); q.beginPath(); q.moveTo(x - s*.55, y + s*.55); q.lineTo(x + s*.35, y - s*.35); q.stroke(); }
    else if (k == 'pine') { q.fillStyle = '#8A5A3C'; q.beginPath(); q.rect(x - s*.16, y + s*.5, s*.32, s*.42); q.fill(); q.stroke(); q.fillStyle = '#F3EBD2'; q.beginPath(); q.moveTo(x, y - s); q.lineTo(x + s*.55, y - s*.2); q.lineTo(x + s*.28, y - s*.2); q.lineTo(x + s*.8, y + s*.55); q.lineTo(x - s*.8, y + s*.55); q.lineTo(x - s*.28, y - s*.2); q.lineTo(x - s*.55, y - s*.2); q.closePath(); q.fill(); q.stroke(); }
    else if (k == 'bull') { for (const [r2, f] of [[s, '#F3EBD2'], [s*.6, '#D0604E'], [s*.24, '#E2B84A']]) { q.fillStyle = f; q.beginPath(); q.arc(x, y, r2, 0, TAU); q.fill(); q.stroke(); } }
    else if (k == 'star') { q.fillStyle = '#E2B84A'; q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); q.fill(); q.stroke(); }
    else { q.fillStyle = 'rgba(255,255,255,.5)'; q.beginPath(); q.arc(x - s*.3, y - s*.3, s*.3, 0, TAU); q.fill(); } };
  const disc = (x, y, r, fill, lw) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.stroke(); } };
  const mallet = (m, col, dark, em) => { const hit = m.hitT != null && t - m.hitT < .12, r = m.r;
    disc(m.x + 3, m.y + 5, r, 'rgba(43,42,38,.18)'); g.strokeStyle = INK; disc(m.x, m.y, r - 1.5, col, 3);
    g.strokeStyle = dark; disc(m.x, m.y, r*.7, null, 3); g.strokeStyle = INK; disc(m.x, m.y, r*.44, dark, 2.5);
    emblem(g, em, m.x, m.y, r*.27);
    if (hit && !A.lowFx) { g.strokeStyle = 'rgba(255,255,255,.8)'; disc(m.x, m.y, r + 3, null, 3); } };
  const STREAK = [[40,70,34],[300,120,26],[90,230,22],[250,410,30],[60,500,26],[330,540,20],[180,150,18],[150,470,20]];
  const table = () => { const dusk = !range && !champ && duskOn(), ICE = dusk ? '#DAD8E6' : drift ? '#F0E4D6' : range ? '#E8EEDC' : champ ? '#EFE8D6' : '#E6EFEF'; g.fillStyle = ICE; g.fillRect(0, 0, w, h);
    if (dusk) { g.globalAlpha = .75; for (const [x, y, l] of STREAK) star4(g, x + l/2, y - l*.2, l*.24); g.globalAlpha = 1; } else { g.strokeStyle = 'rgba(111,163,181,.22)'; g.lineWidth = 2; g.lineCap = 'round'; for (const [x, y, l] of STREAK) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l*.45); g.stroke(); } }
    g.lineWidth = 3; g.strokeStyle = '#6FA3B5'; g.fillStyle = 'rgba(111,163,181,.16)'; g.beginPath(); g.arc(w/2, 0, 80, 0, Math.PI); g.fill(); g.stroke(); g.beginPath(); g.arc(w/2, h, 80, Math.PI, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#D0604E'; g.beginPath(); g.moveTo(0, h/2); g.lineTo(w, h/2); g.stroke(); disc(w/2, h/2, 50, ICE, 3);
    if (dusk) { g.globalAlpha = .6; moon(g, w/2 - 4, h/2, 22); g.globalAlpha = 1; } else { g.globalAlpha = champ ? .45 : .3; emblem(g, range ? 'leaf' : champ ? 'star' : 'pine', w/2, h/2 - 2, range ? 20 : 24); g.globalAlpha = 1; }
    if (!range) for (const [x, y] of [[84, h/2 - 150], [w - 84, h/2 - 150], [84, h/2 + 150], [w - 84, h/2 + 150]]) { g.strokeStyle = '#D0604E'; disc(x, y, 5, '#D0604E'); disc(x, y, 14, null, 2); }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    for (const y of [0, h - 9]) { g.fillStyle = INK; g.fillRect(w/2 - GOAL/2, y, GOAL, 9); for (const x of [w/2 - GOAL/2 - 9, w/2 + GOAL/2 - 1]) { g.fillStyle = '#8A5A3C'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y ? h - 14 : 1, 10, 13, 3); g.fill(); g.stroke(); } }
    if (drift) for (const q of tg) if (q.up) { g.strokeStyle = 'rgba(43,42,38,.3)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(26, q.y); g.lineTo(w - 26, q.y); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2; g.fillStyle = '#8A5A3C'; for (const x of [18, w - 26]) { rr(g, x, q.y - 6, 8, 12, 3); g.fill(); g.stroke(); } }   /* 44x: the rail each sliding target rides on */
    if (range) { g.fillStyle = '#C98F4E'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, w/2 - GOAL/2 - 6, 1, GOAL + 12, 13, 4); g.fill(); g.stroke(); g.lineWidth = 1.5; for (const x of [w/2 - 30, w/2 + 30]) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x, 12); g.stroke(); } } };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, w/2, h/2 - 60, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 24 + i*23, w - 28));
    g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play'+TOUCHK('H'), w/2, HB.y + 25);
    if (showCB()) { const open = rn('w') >= CHAMP_NEED; g.fillStyle = open ? '#E2B84A' : '#CFCBB8'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, CB.x, CB.y, CB.w, CB.h, 20); g.fill(); g.stroke(); g.fillStyle = open ? INK : '#5B5A52'; g.font = '700 '+(open ? 15 : 13)+'px '+A.font; A.FT(g, open ? 'Champion match'+TOUCHK('C') : 'Champion match: win '+CHAMP_NEED+' first', w/2, CB.y + 25, CB.w - 16);
      const op = rangeOpen(); g.fillStyle = op ? '#DCE8B0' : '#CFCBB8'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, TB.x, TB.y, TB.w, TB.h, 20); g.fill(); g.stroke(); if (op) bull(g, TB.x + 24, TB.y + 20, 11); g.textAlign = 'center'; g.fillStyle = op ? '#015640' : '#5B5A52'; g.font = '700 '+(op ? 15 : 12)+'px '+A.font; A.FT(g, op ? 'Bullseye Range'+TOUCHK('B') : 'Bullseye Range: play '+RANGE_NEED+' matches first', w/2 + (op ? 10 : 0), TB.y + 25, TB.w - 16);
      if (driftOpen()) { g.fillStyle = '#F0E4D6'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, DB.x, DB.y, DB.w, DB.h, 20); g.fill(); g.stroke(); bull(g, DB.x + 36, DB.y + 20, 11); g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round'; for (const d of [-1, 1]) { const x = DB.x + 36 + d*15; g.beginPath(); g.moveTo(x, DB.y + 20); g.lineTo(x + d*7, DB.y + 20); g.moveTo(x + d*3, DB.y + 16); g.lineTo(x + d*7, DB.y + 20); g.lineTo(x + d*3, DB.y + 24); g.stroke(); } g.textAlign = 'center'; g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'Drift Range', w/2 + 14, DB.y + 25, DB.w - 60); } }   /* 46k: the Drift Range has its own button once it is open */
    if (st == 'over' && (newMd || newDusk)) { g.textAlign = 'center'; if (range) { g.fillStyle = '#F6E3A1'; g.font = '700 13px '+A.font; A.FT(g, 'New table look: Dusk (see Medals)', w/2, h/2 - 176, w - 28); } else { medal(g, newMdT, w/2, h/2 - 166, 14); g.fillStyle = '#F6E3A1'; g.font = '800 15px '+A.font; A.FT(g, 'New: the '+newMd, w/2, h/2 - 126, w - 28); if (newDusk) { g.font = '700 13px '+A.font; A.FT(g, 'New table look: Dusk (see Medals)', w/2, h/2 - 106, w - 28); } } } };
  const fxStep = dt => { if (gT > 0) gT -= dt; if (shT > 0) shT -= dt; if (overT > 0) overT -= dt;
    for (let i = pops.length - 1; i >= 0; i--) { const q = pops[i]; q.life -= dt; if (!A.lowFx) q.y -= 26*dt; if (q.life <= 0) pops.splice(i, 1); }
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= Math.pow(.05, dt); q.vy *= Math.pow(.05, dt); }
    if (st == 'play' && puck && !A.lowFx && Math.hypot(puck.vx, puck.vy) > 520) { trail.push({x:puck.x, y:puck.y, life:.16}); if (trail.length > 10) trail.shift(); }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].life -= dt; if (rings[i].life <= 0) rings.splice(i, 1); }
    for (let i = trail.length - 1; i >= 0; i--) { trail[i].life -= dt; if (trail[i].life <= 0) trail.splice(i, 1); } };
  const draw = () => { g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*6*shT/.22, (Math.random() - .5)*6*shT/.22);
    table();
    if (gT > 0 && st == 'play' && !A.lowFx) { g.globalAlpha = Math.min(1, gT); g.fillStyle = gMine ? '#E2B84A' : '#D9523F'; g.fillRect(w/2 - GOAL/2, gMine ? 0 : h - 9, GOAL, 9); g.globalAlpha = 1; }
    // score pips (7 each) by the centre line, the old big numbers stay on the right
    if (range) { g.fillStyle = INK; g.textAlign = 'left'; g.font = '700 12px '+A.font; A.FT(g, drift ? 'DRIFT RANGE' : 'BULLSEYE RANGE', 12, h/2 - 10); A.FT(g, 'TARGETS '+tDone+' OF '+RN, 12, h/2 + 22); g.textAlign = 'right'; g.font = '800 30px '+A.font; g.globalAlpha = .45; A.FT(g, rT.toFixed(1)+' s', w - 14, h/2 + 40); g.globalAlpha = 1; } else {
    for (let i = 0; i < 7; i++) { g.strokeStyle = INK; disc(16 + i*15, h/2 - 15, 5, i < (sAi||0) ? '#D9523F' : '#F4F8F8', 2); disc(16 + i*15, h/2 + 15, 5, i < (sMe||0) ? '#3F9B5B' : '#F4F8F8', 2); }
    g.fillStyle = INK; g.font = '800 40px '+A.font; g.textAlign = 'right'; g.globalAlpha = .25; A.FT(g, String(sAi||0), w - 16, h/2 - 14); A.FT(g, String(sMe||0), w - 16, h/2 + 46); g.globalAlpha = 1; }
    if (st == 'play' && rally >= 3 && !range) { g.font = '700 12px '+A.font; g.textAlign = 'left'; g.fillStyle = INK; A.FT(g, 'RALLY '+rally+'  +'+rally*10, 12, h/2 + 38); }
    if (champ && st == 'play') { g.font = '700 12px '+A.font; g.textAlign = 'left'; g.fillStyle = INK; A.FT(g, 'CHAMPION MATCH  '+A.fmt(score), 12, h/2 - 30); }
    if (st == 'play') { g.strokeStyle = INK; disc(PB.x, PB.y, PB.r, '#FBF7EE', 2.5); g.fillStyle = INK; if (paused) { g.beginPath(); g.moveTo(PB.x - 4, PB.y - 7); g.lineTo(PB.x + 7, PB.y); g.lineTo(PB.x - 4, PB.y + 7); g.closePath(); g.fill(); } else { g.fillRect(PB.x - 6, PB.y - 6, 4, 12); g.fillRect(PB.x + 2, PB.y - 6, 4, 12); } }
    for (const q of trail) { g.globalAlpha = q.life/.16*.22; disc(q.x, q.y, 14, INK); } g.globalAlpha = 1;
    if (range) for (const q of tg) { if (q.up) { const k = Math.min(1, (t - q.born)/.2); disc(q.x + 2, q.y + 4, q.r*k, 'rgba(43,42,38,.18)'); bull(g, q.x, q.y, Math.max(2, q.r*k)); } else if (q.f > 0) { g.globalAlpha = q.f/.3; bull(g, q.x, q.y, q.r*(A.lowFx ? 1 : 1 + (.3 - q.f)*1.6)); g.globalAlpha = 1; } }
    if (puck) { disc(puck.x + 2, puck.y + 4, puck.r, 'rgba(43,42,38,.18)'); puckArt(g, pkNow(), puck.x, puck.y, puck.r);
      if (st == 'play' && serveT > 0) { g.globalAlpha = Math.min(1, serveT*2); g.strokeStyle = '#E2B84A'; disc(puck.x, puck.y, puck.r + 5 + serveT*16, null, 3); g.globalAlpha = 1; } }
    if (ai && !range) { if (champ) mallet(ai, '#4A5A78', '#33405A', 'star'); else mallet(ai, '#D9523F', '#A93A2C', 'plain'); } if (me) mallet(me, '#3F9B5B', '#2B7242', emNow());
    for (const q of parts) { g.globalAlpha = Math.min(1, q.life/.3); g.fillStyle = q.col; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.rect(q.x - q.sz, q.y - q.sz, q.sz*2, q.sz*2); g.fill(); g.stroke(); } g.globalAlpha = 1;
    for (const q of rings) { const k = 1 - q.life/.22; g.globalAlpha = 1 - k; g.strokeStyle = INK; disc(q.x, q.y, 7 + k*20, null, 4.5); g.strokeStyle = '#FBF7EE'; disc(q.x, q.y, 7 + k*20, null, 2.5); } g.globalAlpha = 1;
    if (gT > 0 && st == 'play') { const k = Math.min(1, (1.15 - gT)/.12), a2 = Math.min(1, gT/.25), y = gMine ? h/2 - 150 : h/2 + 150; g.globalAlpha = a2; g.fillStyle = gMine ? '#E2B84A' : '#F3EBD2'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, w/2 - 120*k, y - 30, 240*k, 60, 14); g.fill(); g.stroke();
      if (k >= 1) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 24px '+A.font; A.FT(g, gMine ? 'GOAL!' : 'CPU SCORES', w/2, y - 1); g.font = '700 13px '+A.font; A.FT(g, gMine ? '+'+gPts+' points' : ((sMe == 6 || sAi == 6) ? 'Match point' : 'Your serve'), w/2, y + 19); } g.globalAlpha = 1; }
    else if (st == 'play' && serveT > 0 && gT <= 0 && (sMe == 6 || sAi == 6)) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 15px '+A.font; A.FT(g, 'MATCH POINT', w/2, puck.y > h/2 ? h/2 + 110 : h/2 - 100); }
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.25); g.font = '800 14px '+A.font; g.textAlign = 'center'; g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2; const pw2 = Math.max(64, g.measureText(q.s).width + 22); rr(g, q.x - pw2/2, q.y - 12, pw2, 22, 11); g.fill(); g.stroke(); g.fillStyle = INK; A.FT(g, q.s, q.x, q.y + 4); } g.globalAlpha = 1;
    if (paused && st == 'play') { g.fillStyle = 'rgba(1,86,64,.55)'; g.fillRect(0, 0, w, h); g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, w/2 - 130, h/2 - 44, 260, 88, 16); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 26px '+A.font; A.FT(g, 'PAUSED', w/2, h/2 - 6); g.font = '600 13px '+A.font; A.FT(g, TOUCH ? 'Tap to go on' : 'Click or press Space to go on', w/2, h/2 + 22); }
    g.restore();
    if (st == 'over' && range) { overlay(rWon ? (drift ? 'DRIFT CLEARED!' : 'RANGE CLEARED!') : 'TIME IS UP', [rWon ? rT.toFixed(1)+' seconds'+(rPen ? '  \u00b7  '+rPen+' in your own goal' : '') : tDone+' of '+RN+' targets', rWon ? ['', 'Bronze medal', 'Silver medal', 'Gold medal'][rMedal]+'  \u00b7  '+(rNewBest ? 'New best time!' : 'Best '+(rn(drift ? 'ub' : 'tb')/10).toFixed(1)+' s') : 'Knock over all '+RN+' to set a time', newEm ? 'New mallet badge: '+newEm+'!' : '', driftNew ? 'New: the Drift Range (in How to play)' : '', TOUCH ? 'Tap for a normal match' : 'Click or press Space for a normal match'].filter(Boolean), rWon ? '#E2B84A' : null); if (rWon) medal(g, rMedal, w/2, h/2 - 136, 22); } else
    if (st == 'over' && champ) overlay(sMe > sAi ? 'CHAMPION BEATEN!' : 'CHAMPION WINS', [sMe+' to '+sAi+'  \u00b7  '+A.fmt(score)+' points', newBest ? 'New Champion best!' : 'Champion best: '+A.fmt(rn('cb')), newPk ? 'New puck: '+newPk+'!' : '', TOUCH ? 'Tap for a normal match' : 'Click or press Space for a normal match'].filter(Boolean), sMe > sAi ? '#E2B84A' : null); else
    if (st == 'ready') overlay('AIR HOCKEY', __skip ? ['Saved game', 'Tap or press Space to continue'] : [TOUCH ? 'Drag your green mallet with a finger' : 'Move your green mallet with the mouse', 'or use WASD or the arrow keys', 'First to 7 goals wins', TOUCH ? 'Tap to start' : 'Click or press Space to start']);
    if (st == 'over' && !champ && !range) overlay(sMe > sAi ? 'YOU WIN!' : 'CPU WINS', [sMe+' to '+sAi+'  ·  '+A.fmt(score)+' points', sMe > sAi ? 'Win streak '+rn('s')+'  ·  '+rn('w')+' wins in all' : 'Longest rally so far: '+rn('br')+' hits', newEm ? 'New mallet badge: '+newEm+'!' : '', newPk ? 'New puck: '+newPk+'!' : '', TOUCH ? 'Tap for a rematch' : 'Click or press Space for a rematch'].filter(Boolean), sMe > sAi ? '#E2B84A' : null); };
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = () => { if (helpOpen || st == 'play') return; helpOpen = true; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'ah-card';
    let card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:12px 14px;width:372px;max-height:572px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp; helpEl.addEventListener('pointerdown', () => { kbFoc = false; const fe = document.activeElement; if (fe && fe.style) fe.style.outline = ''; }, true); helpEl.addEventListener('focusin', e => { if (kbFoc && e.target.style) { e.target.style.outline = '3px solid #D0604E'; e.target.style.outlineOffset = '1px'; } }); helpEl.addEventListener('focusout', e => { if (e.target.style) e.target.style.outline = ''; });
    const line = (hd, tx) => { const d = mk('div', 'font-size:13px;line-height:1.32;margin:0 0 5px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    const head = mk('div', 'display:flex;align-items:center;gap:4px;margin:0 0 7px'); head.appendChild(mk('div', 'font-size:14px;font-weight:700;flex:1;white-space:nowrap', 'How to play'));
    ['Rules', 'Records', 'Range', 'Drift', 'Medals'].forEach((n, i) => { const tb = mk('button', 'border:'+(helpPage == i ? '2.5px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(helpPage == i ? '#F6E3A1' : '#EDE9D8')+';padding:4px 5px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;cursor:pointer', n); tb.dataset.gp = 'ah-tab'+i; tb.dataset.live = '1'; tb.onclick = () => { helpPage = i; reHelp(); }; head.appendChild(tb); });
    card.appendChild(head); const top = card, pg = [mk('div', helpPage == 0 ? '' : 'display:none'), mk('div', helpPage == 1 ? '' : 'display:none')]; pg[0].dataset.gp = 'ah-pg0'; pg[1].dataset.gp = 'ah-pg1'; top.append(pg[0], pg[1]); card = pg[0];
    line('Move.', (TOUCH ? 'Drag your green mallet with a finger. ' : 'Your green mallet follows the mouse. ') + 'WASD and the arrow keys work too. You stay on your half of the table.');
    line('Score.', 'Knock the puck into the goal at the top. The CPU aims for the goal at the bottom. The first to 7 goals wins.');
    line('Points.', 'A goal is 100 points, plus 10 for every mallet hit in that rally, so long rallies pay more. Winning the match adds 1,000.');
    line('Serve.', 'After a goal the puck waits for a moment inside a gold ring, then it is live. A puck lying still on your half is yours: it never moves by itself.');
    line('Tip.', 'The CPU follows the puck. Bounce it off a side wall so it comes at the goal from an angle. A hard shot that lands just beside the goal is OFF THE POST.');
    line('Pause.', (TOUCH ? 'Tap the round button by the centre line.' : 'Press Space or the round button by the centre line.') + ' The match also pauses by itself when you look at another window.');
    line('Pucks.', 'Play to earn new pucks: a rally of 6 hits, 5 wins, and one for beating the Champion. Pick yours under Records.');
    line('Champion match.', 'After '+CHAMP_NEED+' wins a gold button opens on the start screen'+(TOUCH ? '' : ' (or press C)')+'. The Champion is faster and reads where the puck is going. It is still first to 7, with the same points, but its best score and wins are kept apart from your normal matches.');
    card = pg[1];
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:2px 0 4px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'ah-rec';
    [['Wins', rn('w'), 'w'], ['Losses', rn('l'), 'l'], ['Win streak', rn('s'), 's'], ['Best streak', rn('bs'), 'bs'], ['Longest rally', rn('br'), 'br'], ['7 to 0 wins', rn('so'), 'so']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:8px 0 4px', 'Champion matches'));
    { const g2 = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); g2.dataset.gp = 'ah-crec'; [['Wins', rn('cw'), 'cw'], ['Losses', rn('cl'), 'cl'], ['Best score', A.fmt(rn('cb')), 'cb']].forEach(([n, v, k]) => { const d = mk('div', 'background:#F6E3A1;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.crec = k; g2.appendChild(d); }); card.appendChild(g2); }
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:8px 0 4px', 'Mallet badge (win matches to earn more; one is for a Gold medal)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat('+EM.length+',1fr);gap:4px'); const cur = emNow();
    EM.forEach(e => { const open = emOk(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.em = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 72; cv.height = 72; cv.style.cssText = 'width:36px;height:36px;display:block;margin:0 auto 2px'; const q = cv.getContext('2d'); q.scale(2, 2); q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#3F9B5B'; q.beginPath(); q.arc(18, 18, 15.5, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#2B7242'; q.lineWidth = 2; q.beginPath(); q.arc(18, 18, 9.5, 0, TAU); q.fill(); q.stroke(); emblem(q, e.k, 18, 18, 6);
      bt.append(cv, mk('div', '', open ? e.n : e.lock || e.need + (e.need == 1 ? ' win' : ' wins'))); if (open) { bt.dataset.live = '1'; bt.onclick = () => { REC.em = e.k; saveRec(); reHelp(); }; } row.appendChild(bt); });
    card.appendChild(row);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:8px 0 4px', 'Puck (play to earn more)'));
    { const r2 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px'), curP = pkNow();
      PK.forEach(e => { const open = e.ok(), bt = mk('button', 'border:'+(curP == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(curP == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.pk = e.k; bt.dataset.open = open ? '1' : '0';
        const cv = document.createElement('canvas'); cv.width = 72; cv.height = 72; cv.style.cssText = 'width:36px;height:36px;display:block;margin:0 auto 2px'; const q = cv.getContext('2d'); q.scale(2, 2); puckArt(q, e.k, 18, 18, 16);
        bt.append(cv, mk('div', '', open ? e.n : e.need)); if (open) { bt.dataset.live = '1'; bt.onclick = () => { REC.pk = e.k; saveRec(); reHelp(); }; } r2.appendChild(bt); });
      card.appendChild(r2); }
    { const p2 = mk('div', helpPage == 2 ? '' : 'display:none'); p2.dataset.gp = 'ah-pg2'; top.appendChild(p2); card = p2;
      const cv = document.createElement('canvas'); cv.width = 640; cv.height = 150; cv.style.cssText = 'width:320px;height:75px;display:block;margin:0 auto 7px'; cv.dataset.gp = 'ah-tpic'; const q = cv.getContext('2d'); q.scale(2, 2);
      q.fillStyle = '#E8EEDC'; q.strokeStyle = INK; q.lineWidth = 3; rr(q, 2, 2, 316, 71, 10); q.fill(); q.stroke(); q.strokeStyle = '#D0604E'; q.lineWidth = 2; q.beginPath(); q.moveTo(196, 4); q.lineTo(196, 71); q.stroke();
      bull(q, 44, 30, 17); bull(q, 104, 46, 17); bull(q, 158, 26, 17); puckArt(q, pkNow(), 222, 40, 12); q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#3F9B5B'; q.beginPath(); q.arc(276, 38, 19, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#2B7242'; q.lineWidth = 2; q.beginPath(); q.arc(276, 38, 9, 0, TAU); q.fill(); q.stroke();
      card.appendChild(cv);
      line('Bullseye Range.', 'A practice table with no rival. Twelve targets stand on the far half, three at a time. Knock every one over with the puck as fast as you can. Start it with the green button on the start screen'+(TOUCH ? '' : ' or press B')+'.');
      line('Stopwatch.', 'It runs while the puck is live. A puck that drops into your own goal comes back, but it adds 3 seconds. The far goal is boarded up. The range closes after 3 minutes.');
      line('Medals.', 'Clear the range for Bronze. '+SILVER+' seconds or less is Silver, '+GOLD+' seconds or less is Gold.');
      line('Kept apart.', 'The range gives no points and no tickets, and it never changes your match records or a saved match.');
      const g3 = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin-top:8px'); g3.dataset.gp = 'ah-trec';
      [['Best time', rn('tb') ? (rn('tb')/10).toFixed(1)+' s' : 'None yet', 'tb'], ['Ranges cleared', rn('tn'), 'tn'], ['Targets hit', A.fmt(rn('tk')), 'tk']].forEach(([n, v, k]) => { const d = mk('div', 'background:#DCE8B0;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:16px;font-weight:700;line-height:1.15', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.trec = k; g3.appendChild(d); });
      card.appendChild(g3);
      const mr = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin-top:7px'); mr.dataset.gp = 'ah-medals'; mr.dataset.m = String(Math.min(3, rn('tm')));
      ['Bronze', 'Silver', 'Gold'].forEach((n, i) => { const got = rn('tm') >= i + 1, d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px;font-size:11px;font-weight:700;opacity:'+(got ? 1 : .6)); const c2 = document.createElement('canvas'); c2.width = 72; c2.height = 80; c2.style.cssText = 'width:36px;height:40px;display:block;margin:0 auto'; const q2 = c2.getContext('2d'); q2.scale(2, 2); medal(q2, got ? i + 1 : 0, 18, 22, 14); d.append(c2, mk('div', '', got ? n : n+': not yet')); mr.appendChild(d); });
      card.appendChild(mr);
      if (!rangeOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:9px 0 0', 'Opens after '+RANGE_NEED+' matches, won or lost. You have played '+(rn('w') + rn('l'))+'.'); d.dataset.gp = 'ah-tlock'; card.appendChild(d); }
      else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:9px 0 0', 'Finish your saved match first.'); d.dataset.gp = 'ah-tbusy'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:9px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#DCE8B0;color:#015640', 'Play the Bullseye Range'); go.dataset.gp = 'ah-tgo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); begin('range'); }; card.appendChild(go); } }
    { const p3 = mk('div', helpPage == 3 ? '' : 'display:none'); p3.dataset.gp = 'ah-pg3'; top.appendChild(p3); card = p3;
      { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 150; cv.style.cssText = 'width:320px;height:75px;display:block;margin:0 auto 7px'; cv.dataset.gp = 'ah-dpic'; const q = cv.getContext('2d'); q.scale(2, 2);
        q.fillStyle = '#F0E4D6'; q.strokeStyle = INK; q.lineWidth = 3; rr(q, 2, 2, 316, 71, 10); q.fill(); q.stroke();
        for (const [y, x] of [[24, 96], [52, 214]]) { q.strokeStyle = 'rgba(43,42,38,.3)'; q.lineWidth = 3; q.lineCap = 'round'; q.beginPath(); q.moveTo(22, y); q.lineTo(298, y); q.stroke(); q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = '#8A5A3C'; for (const sx of [14, 298]) { rr(q, sx, y - 6, 8, 12, 3); q.fill(); q.stroke(); }
          bull(q, x, y, 14); const d = x < 160 ? 1 : -1; q.lineWidth = 2.5; q.lineJoin = 'round'; q.beginPath(); q.moveTo(x + d*24, y); q.lineTo(x + d*46, y); q.moveTo(x + d*39, y - 6); q.lineTo(x + d*46, y); q.lineTo(x + d*39, y + 6); q.stroke(); }
        card.appendChild(cv); }
      line('Drift Range.', 'A second practice table. It opens when you clear the Bullseye Range once. The rules are the same, but its twelve targets slide from side to side on rails, so you have to lead your shots. Start it here or with the Drift Range button on the start screen.');
      line('Medals.', 'Clear it for Bronze. '+SILVER2+' seconds or less is Silver, '+GOLD2+' seconds or less is Gold. A Gold medal on either range earns the Bullseye mallet badge (pick it under Records).');
      line('Kept apart.', 'It has its own best time and medal. Like the Bullseye Range it gives no points and no tickets.');
      { const dr = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin-top:7px'); dr.dataset.gp = 'ah-drec';
        [['Drift best', rn('ub') ? (rn('ub')/10).toFixed(1)+' s' : 'None yet', 'ub'], ['Drifts cleared', rn('un'), 'un'], ['Drift medal', ['None yet', 'Bronze', 'Silver', 'Gold'][Math.min(3, rn('um'))], 'um']].forEach(([n, v, k]) => { const d = mk('div', 'background:#F0E4D6;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.15', String(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.drec = k; dr.appendChild(d); }); card.appendChild(dr);
        if (!driftOpen()) { const d = mk('div', 'font-size:12px;font-weight:700;text-align:center;margin:6px 0 0', 'The Drift Range opens when you clear the Bullseye Range.'); d.dataset.gp = 'ah-dlock'; card.appendChild(d); }
        else if (__skip) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center;margin:9px 0 0', 'Finish your saved match first.'); d.dataset.gp = 'ah-dbusy'; card.appendChild(d); }
        else { const go = mk('button', 'display:block;margin:9px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F0E4D6;color:#015640', 'Play the Drift Range'); go.dataset.gp = 'ah-dgo'; go.dataset.live = '1'; go.onclick = () => { closeHelp(); begin('drift'); }; card.appendChild(go); } } }
    { const p4 = mk('div', helpPage == 4 ? '' : 'display:none'); p4.dataset.gp = 'ah-pg4'; top.appendChild(p4); card = p4; const ms = mdAll(), pts = mdPts();   /* 46k: the Medals page */
      line('Medals.', 'Bronze, silver and gold in six places. They are worked out from your records on this device, so everything you have already won counts.');
      MD.forEach((e, i) => { const d = mk('div', 'display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 8px;margin:0 0 4px'); d.dataset.md = e.k; d.dataset.m = String(ms[i]);
        const c2 = document.createElement('canvas'); c2.width = 60; c2.height = 64; c2.style.cssText = 'width:30px;height:32px;flex:none'; const q2 = c2.getContext('2d'); q2.scale(2, 2); medal(q2, ms[i], 15, 17, 10);
        const mid = mk('div', 'flex:1;min-width:0'); mid.append(mk('div', 'font-size:13px;font-weight:700;line-height:1.2', e.n), mk('div', 'font-size:11px;font-weight:600;line-height:1.2', e.own ? 'The medal you hold on that table' : e.lim[0]+' / '+e.lim[1]+' / '+e.lim[2]+' '+e.u));
        d.append(c2, mid, mk('div', 'font-size:12px;font-weight:700;text-align:right;white-space:nowrap', e.own ? (MDN[ms[i]] || 'None yet') : (MDN[ms[i]] ? MDN[ms[i]]+' \u00b7 ' : '')+'you: '+A.fmt(rn(e.k)))); card.appendChild(d); });
      { const d = mk('div', 'font-size:13px;font-weight:700;margin:7px 0 5px;text-align:center', 'Medal points: '+pts+' of '+MD.length*3+' (Bronze 1, Silver 2, Gold 3)'); d.dataset.gp = 'ah-mpts'; d.dataset.n = String(pts); card.appendChild(d); }
      { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 112; cv.style.cssText = 'width:320px;height:56px;display:block;margin:0 auto 6px'; cv.dataset.gp = 'ah-kpic'; const q = cv.getContext('2d'); q.scale(2, 2);
        q.fillStyle = '#DAD8E6'; q.strokeStyle = INK; q.lineWidth = 3; rr(q, 2, 2, 316, 52, 10); q.fill(); q.stroke(); q.strokeStyle = '#D0604E'; q.lineWidth = 2; q.beginPath(); q.moveTo(160, 4); q.lineTo(160, 52); q.stroke(); q.fillStyle = '#DAD8E6'; q.strokeStyle = '#D0604E'; q.beginPath(); q.arc(160, 28, 19, 0, TAU); q.fill(); q.stroke(); moon(q, 158, 28, 12);
        for (const [x, y, s2] of [[34, 18, 7], [84, 38, 5], [118, 14, 4], [206, 40, 6], [236, 16, 4], [296, 22, 6]]) star4(q, x, y, s2); puckArt(q, pkNow(), 62, 30, 10); q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#3F9B5B'; q.beginPath(); q.arc(268, 32, 15, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#2B7242'; q.lineWidth = 2; q.beginPath(); q.arc(268, 32, 7, 0, TAU); q.fill(); q.stroke(); card.appendChild(cv); }
      if (!duskOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;text-align:center', 'The Dusk table opens at '+DUSK_NEED+' medal points. It is a new look for your normal matches.'); d.dataset.gp = 'ah-dusklock'; card.appendChild(d); }
      else { const on = duskOn(), bt = mk('button', 'display:block;margin:0 auto;border:2.5px solid '+INK+';border-radius:999px;padding:5px 18px;font-family:'+A.font+';font-weight:700;font-size:13px;cursor:pointer;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';color:#015640', on ? 'Dusk table: on (normal matches)' : 'Dusk table: off'); bt.dataset.gp = 'ah-dusk'; bt.dataset.on = on ? '1' : '0'; bt.dataset.live = '1'; bt.onclick = () => { REC.th = on ? 0 : 1; saveRec(); reHelp(); }; card.appendChild(bt); } }
    card = top;
    const ok = mk('button', 'display:block;margin:10px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'ah-ok'; ok.dataset.live = '1'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  const liveB = () => helpEl ? [...helpEl.querySelectorAll('[data-live="1"]')].filter(e => e.offsetParent !== null) : [];
  const reHelp = () => { const i = kbFoc ? liveB().indexOf(document.activeElement) : -1; closeHelp(); openHelp(); if (i >= 0) { const a2 = liveB(); (a2[i] || a2[0]).focus(); } };   /* 44x: the ring keeps its place when the card is drawn again */
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a match under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const a2 = liveB(); if (!a2.length) return; let i = a2.indexOf(document.activeElement); i = i < 0 ? (e.shiftKey ? a2.length - 1 : 0) : (i + (e.shiftKey ? a2.length - 1 : 1)) % a2.length; kbFoc = true; a2[i].focus(); return; }   /* 44x: Tab stays in the card */
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }
    { const fe = document.activeElement; if ((e.key == 'Enter' || e.key == ' ') && fe && helpEl && helpEl.contains(fe) && fe.dataset && fe.dataset.live) { e.stopPropagation(); e.stopImmediatePropagation(); return; } } if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (/^(Arrow|[wasdWASD]$)/.test(e.key)) { e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown', helpKey, true);
  const reset = () => { newEm = ''; newPk = ''; newBest = false; gT = 0; parts.length = 0; trail.length = 0; pops.length = 0; champ = false; range = false; drift = false; driftNew = false; tg.length = 0; paused = false; pid = null; pk0 = pkOpen(); mdSnap(); if (__skip) { __skip = false; pend = null; return; } badSnap = null; me = {x:w/2, y:h-80, r:28, px:w/2, py:h-80}; ai = {x:w/2, y:80, r:28}; sMe = 0; sAi = 0; score = 0; serve(1); api.score(0); };
  const serve = toMe => { puck = {x:w/2, y:h/2 + (toMe ? 40 : -40), vx:0, vy:0, r:16}; serveT = .6; rally = 0; lastHit = ''; bank = false; };
  const begin = ch => { if (st == 'play' || (st == 'over' && overT > 0)) return false;
    if (!ch) { reset(); st = 'play'; return true; }
    if (__skip) return false;
    if (ch == 'range' || ch == 'drift') { if (!rangeOpen() || (ch == 'drift' && !driftOpen())) return false; drift = ch == 'drift'; driftNew = false;   /* 42w: the Bullseye Range: no rival, no points, never sent to the arcade's score, never the saved match */
      newEm = ''; newPk = ''; newBest = false; gT = 0; parts.length = 0; trail.length = 0; pops.length = 0; paused = false; pid = null; pk0 = pkOpen(); mdSnap(); champ = false; range = true;
      tg.length = 0; tNext = 0; tDone = 0; rT = 0; rPen = 0; rWon = false; rNewBest = false; rMedal = 0;
      me = {x:w/2, y:h-80, r:28, px:w/2, py:h-80}; ai = {x:-300, y:-300, r:28}; sMe = 0; sAi = 0; score = 0; serve(1); spawnT(); spawnT(); spawnT(); st = 'play'; return true; }
    if (rn('w') < CHAMP_NEED) return false;
    /* the Champion match: its own points, never sent to the arcade's score, never saved as the normal match */
    newEm = ''; newPk = ''; newBest = false; gT = 0; parts.length = 0; trail.length = 0; pops.length = 0; paused = false; pid = null; pk0 = pkOpen(); mdSnap(); champ = true; range = false; drift = false; tg.length = 0;
    me = {x:w/2, y:h-80, r:28, px:w/2, py:h-80}; ai = {x:w/2, y:80, r:28}; sMe = 0; sAi = 0; score = 0; serve(1); st = 'play'; return true; };
  const champGoal = mine => { if (mine) { sMe++; score += 100 + rally*10; A.sfx('win'); celebrate(true, 100 + rally*10); } else { sAi++; A.sfx('bad'); celebrate(false, 0); }
    if (sMe >= 7 || sAi >= 7) { st = 'over'; overT = .7; if (sMe > sAi) { score += 1000; REC.cw = rn('cw') + 1; if (!A.lowFx) burst(w/2, h/2 - 60, 40, 360, ['#E2B84A', '#FBF7EE', '#4A5A78']); } else REC.cl = rn('cl') + 1;
      if (score > rn('cb')) { REC.cb = score; newBest = true; } pkCheck(); mdCheck(); saveRec(); A.sfx(sMe > sAi ? 'win' : 'over'); return; }
    serve(!mine); serveT = 1.15; };
  const goal = mine => { if (mine && lastHit == 'me' && bank) pop('BANK SHOT!', w/2, 96); if (rally > rn('br')) { REC.br = rally; saveRec(); } if (champ) { champGoal(mine); return; } if (mine) { sMe++; score += 100 + rally*10; api.score(score); A.sfx('win'); celebrate(true, 100 + rally*10); } else { A.sfx('bad');
      if (A.learnOn && A.learnOn()) { quiz = true; learn2(host, api, 'GOAL AGAINST YOU! ANSWER TO BLOCK IT', () => { quiz = false; serve(true); }, () => { quiz = false; sAi++; celebrate(false, 0); check(); serve(true); if (st == 'play') serveT = 1.15; }); return; } sAi++; celebrate(false, 0); }
    check(); serve(!mine); if (st == 'play') serveT = 1.15;   /* 38q: a longer breath after a goal, the banner shows meanwhile */ };
  const check = () => { const to = 7; if (sMe >= to || sAi >= to) { st = 'over'; overT = .7; if (sMe > sAi) { score += 1000; stat(api,'hockeyWins',1,'add'); }
      { const w0 = rn('w'); if (sMe > sAi) { REC.w = w0 + 1; REC.s = rn('s') + 1; REC.bs = Math.max(rn('bs'), REC.s); if (sAi == 0) REC.so = rn('so') + 1; const ne = EM.find(e => e.need == REC.w); if (ne) { REC.em = ne.k; newEm = ne.n; } if (!A.lowFx) burst(w/2, h/2 - 60, 40, 360, ['#E2B84A', '#FBF7EE', '#3F9B5B']); } else { REC.l = rn('l') + 1; REC.s = 0; } pkCheck(); mdCheck(); saveRec(); } api.score(score); A.sfx(sMe > sAi ? 'win' : 'over'); api.over(score); } };
  const offK = A.keys(e => { if (helpOpen || e.repeat) return; const k = e.key;   /* 40z: a held key never starts a match; Space pauses during play; C starts the Champion match */
    if (k == ' ' || k == 'Enter') { if (st == 'play') { if (k == ' ') setPause(!paused); } else begin(false); }
    else if ((k == 'c' || k == 'C') && st != 'play') begin(true);
    else if ((k == 'b' || k == 'B') && st != 'play') begin('range');
    else if ((k == 'h' || k == 'H') && st != 'play' && !e.ctrlKey && !e.metaKey && !e.altKey) { kbFoc = true; openHelp(); } });
  // The mallet follows the mouse while it's over the table, or a finger while it's touching. When you let go it stays put
  // (it used to slide back to the last spot the pointer had been).
  let ptrDown = false, stuckT = 0, pinT = 0, idleT = 0;
  c.addEventListener('pointerdown', e => { if (helpOpen) return; const q = pt(c, e, w, h);
    if (st != 'play') { if (inBox(q, HB)) { openHelp(); return; } if (showCB() && inBox(q, CB)) { begin(true); return; } if (showCB() && inBox(q, TB)) { begin('range'); return; } if (showCB() && driftOpen() && inBox(q, DB)) { begin('drift'); return; } begin(false); return; }
    if (paused) { setPause(false); return; } if (Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 8) { setPause(true); return; }
    if (pid != null && e.pointerId != pid && e.pointerType != 'mouse') return;   /* a second finger does not take the mallet away */
    pid = e.pointerId; ptrDown = true; ptr = q; try { c.setPointerCapture(e.pointerId); } catch(_){} });
  c.addEventListener('pointermove', e => { if (paused) return; if (e.pointerType == 'mouse' || (ptrDown && e.pointerId == pid)) ptr = pt(c, e, w, h); });
  const ptrEnd = e => { if (e.pointerType != 'mouse' && pid != null && e.pointerId != pid) return; ptrDown = false; pid = null; if (e.pointerType != 'mouse' || e.type == 'pointerleave') ptr = null; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => c.addEventListener(k, ptrEnd));
  const walls = () => { let hit = false; const inGoal = Math.abs(puck.x - w/2) < GOAL/2;
    if (puck.x < puck.r) { puck.x = puck.r; puck.vx = Math.abs(puck.vx); hit = true; } if (puck.x > w - puck.r) { puck.x = w - puck.r; puck.vx = -Math.abs(puck.vx); hit = true; } if (hit && lastHit == 'me') bank = true;
    if ((!inGoal || range) && puck.y < puck.r) { if (!range && lastHit == 'me' && Math.abs(puck.x - w/2) < GOAL/2 + 26 && Math.abs(puck.vy) > 260 && t - postT > .6) { postT = t; pop('OFF THE POST!', puck.x, 46); A.tone(170, .09, 'triangle', .06); burst(puck.x, 8, 6, 160, ['#8A5A3C', '#FBF7EE']); }   /* 46k: your shot hit the wall right beside the goal */
      puck.y = puck.r; puck.vy = Math.abs(puck.vy); hit = true; }
    if (!inGoal) { if (puck.y > h - puck.r) { puck.y = h - puck.r; puck.vy = -Math.abs(puck.vy); hit = true; } }
    return hit; };
  const offL = A.loop(dt => { t += dt; dt = Math.min(dt, .033);
    if (st == 'play' && !quiz && !paused) { const sx = me.x, sy = me.y; const kx = (K.k.ArrowRight||K.k.d||K.k.D ? 1 : 0) - (K.k.ArrowLeft||K.k.a||K.k.A ? 1 : 0), ky = (K.k.ArrowDown||K.k.s||K.k.S ? 1 : 0) - (K.k.ArrowUp||K.k.w||K.k.W ? 1 : 0);
      me.r = 28 + 3*A.U('mallet'); let tx0 = me.x, ty0 = me.y;
      if (kx || ky) { ptr = null; tx0 += kx*420*dt; ty0 += ky*420*dt; } else if (ptr) { tx0 += (ptr.x - me.x) * Math.min(1, dt*18); ty0 += (ptr.y - me.y) * Math.min(1, dt*18); }
      { const mdx = tx0 - me.x, mdy = ty0 - me.y, md = Math.hypot(mdx, mdy), cap = 1500*dt; if (md > cap) { tx0 = me.x + mdx/md*cap; ty0 = me.y + mdy/md*cap; } }
      tx0 = clamp(tx0, me.r, w - me.r); ty0 = clamp(ty0, h/2 + me.r, h - me.r);
      // AI: hits the puck from the goal side; backs off instead of pinning it against the wall
      const aiSp = A.D(240, 330, 430) * (1 - .06*A.U('slowai')) * (champ ? 1.3 : 1); let tx = puck.y < h/2 + 60 ? puck.x : w/2, ty = puck.y < h/2 ? Math.min(puck.y - 20, h/2 - ai.r) : 80;
      if (champ && puck.y < h/2 + 60) tx = clamp(tx + clamp(puck.vx*.16, -70, 70), ai.r, w - ai.r);   /* the Champion goes where the puck is heading */
      if (puck.y < ai.r*2 + puck.r + 6) { tx = puck.x + (puck.x < w/2 ? 1 : -1) * (ai.r + puck.r + 14); ty = Math.min(h/2 - ai.r, puck.y + ai.r + puck.r + 30); }
      const adx = tx - ai.x, ady = ty - ai.y, ad = Math.hypot(adx, ady) || 1, amv = Math.min(ad, aiSp*dt);
      const ax1 = range ? ai.x : clamp(ai.x + adx/ad*amv, ai.r, w - ai.r), ay1 = range ? ai.y : clamp(ai.y + ady/ad*amv, ai.r, h/2 - ai.r);
      const mvx = (tx0 - sx)/dt, mvy = (ty0 - sy)/dt, avx = (ax1 - ai.x)/dt, avy = (ay1 - ai.y)/dt, ax0 = ai.x, ay0 = ai.y;
      if (serveT > 0) serveT -= dt; else if (range) rT += dt;
      if (range) for (let i = tg.length - 1; i >= 0; i--) { const q = tg[i]; if (!q.up) { q.f -= dt; if (q.f <= 0) tg.splice(i, 1); } else if (q.vx && serveT <= 0) { q.x += q.vx*dt; if (q.x < 44) { q.x = 44; q.vx = Math.abs(q.vx); } else if (q.x > w - 44) { q.x = w - 44; q.vx = -Math.abs(q.vx); } } }
      // small steps so a fast puck or a fast swipe can't pass through a mallet
      const pv = Math.hypot(puck.vx, puck.vy)*dt, mm = Math.max(Math.hypot(tx0 - sx, ty0 - sy), Math.hypot(ax1 - ax0, ay1 - ay0));
      const N = Math.min(12, Math.max(1, Math.ceil(Math.max(pv, mm) / 8))), sdt = dt / N; let tick = false;
      for (let i = 1; i <= N; i++) { const f = i / N; me.x = sx + (tx0 - sx)*f; me.y = sy + (ty0 - sy)*f; ai.x = ax0 + (ax1 - ax0)*f; ai.y = ay0 + (ay1 - ay0)*f;
        if (serveT <= 0) { puck.x += puck.vx*sdt; puck.y += puck.vy*sdt; }
        if (walls()) tick = true;
        if (range && serveT <= 0 && st == 'play') rangeHit();
        for (const [m, vx, vy] of [[me, mvx, mvy], [ai, avx, avy]]) { const ddx = puck.x - m.x, ddy = puck.y - m.y, dd = Math.hypot(ddx, ddy); if (dd < m.r + puck.r) { const vy0 = puck.vy; const nx = dd > 0 ? ddx/dd : 0, ny = dd > 0 ? ddy/dd : (m === me ? -1 : 1);
            puck.x = m.x + nx*(m.r + puck.r); puck.y = m.y + ny*(m.r + puck.r);
            const rv = (puck.vx - vx)*nx + (puck.vy - vy)*ny; if (rv < 0) { puck.vx -= 1.9*rv*nx; puck.vy -= 1.9*rv*ny; } const sp = Math.hypot(puck.vx, puck.vy), mx = 1100; if (sp > mx) { puck.vx *= mx/sp; puck.vy *= mx/sp; }
            // squeezed against a wall: the puck stays on the table and squirts out sideways instead of jittering
            if (walls()) { pinT += sdt; const ox = puck.x - m.x, oy = puck.y - m.y, od = Math.hypot(ox, oy) || 1; if (od < m.r + puck.r - .5) { const side = puck.x < w/2 ? 1 : -1; puck.vx += side*260; puck.vy += (puck.y < h/2 ? 1 : -1)*120; m.x -= ox/od*((m.r + puck.r) - od); m.y -= oy/od*((m.r + puck.r) - od); } }
            if (m.hitT == null || t - m.hitT > .08) { if (m === me && !range && vy0 > 380 && me.y > h - 210 && Math.abs(puck.x - w/2) < GOAL/2 + 30) pop('SAVE!', me.x, me.y - me.r - 16); rally++; lastHit = m === me ? 'me' : 'ai'; bank = false; A.tone(400 + Math.min(420, sp*.4),.03,'square',.04); burst(puck.x - nx*puck.r, puck.y - ny*puck.r, 3 + Math.min(6, Math.floor(sp/160)), 90 + sp*.18, m === me ? ['#FBF7EE', '#3F9B5B'] : ['#FBF7EE', '#D9523F']); if (!A.lowFx && sp > 420) { rings.push({x:puck.x - nx*puck.r, y:puck.y - ny*puck.r, life:.22}); if (rings.length > 6) rings.shift(); } } m.hitT = t; } } }
      if (tick) { A.tone(300,.03,'square',.03); if (Math.hypot(puck.vx, puck.vy) > 500) burst(puck.x, puck.y, 3, 120, ['#FBF7EE', '#6FA3B5']); }
      me.x = clamp(me.x, me.r, w - me.r); me.y = clamp(me.y, h/2 + me.r, h - me.r); if (!range) { ai.x = clamp(ai.x, ai.r, w - ai.r); ai.y = clamp(ai.y, ai.r, h/2 - ai.r); }
      puck.vx *= Math.pow(.6, dt); puck.vy *= Math.pow(.6, dt);
      // never let the puck sit still in a corner or against an end wall
      const nearX = puck.x < puck.r + 40 || puck.x > w - puck.r - 40, nearY = puck.y < puck.r + 40 || puck.y > h - puck.r - 40, slow = Math.hypot(puck.vx, puck.vy) < 60;
      // 33b (Jonah: "the puck moved on its own ... bounced off my puck into the goal", 3 times): a puck resting in YOUR half is yours to hit, so it is never
      // nudged (the nudge aims at the middle of the table: with your mallet in between, it bounced off the mallet into your own goal). Only the CPU's half nudges.
      const myHalf = puck.y > h/2;
      if (serveT <= 0 && !myHalf && (nearY || pinT > .25) && slow) stuckT += dt; else stuckT = 0;
      if (serveT <= 0 && !myHalf && Math.hypot(puck.vx, puck.vy) < (range ? 70 : 25)) idleT += dt; else idleT = 0;
      if (stuckT > (nearX ? .8 : 1.2) || pinT > .6 || idleT > (range ? .8 : 3)) { idleT = 0; const dx2 = w/2 - puck.x, dy2 = h/2 - puck.y, d2 = Math.hypot(dx2, dy2) || 1;
        if (myHalf) { puck.vx = (dx2 < 0 ? -1 : 1)*260; puck.vy = 0; }   /* squeezed against a wall on your side: it slides along the wall, never toward your goal */
        else { puck.vx = dx2/d2*260; puck.vy = dy2/d2*260; } stuckT = 0; pinT = 0; }
      if (pinT > 0) pinT = Math.max(0, pinT - dt*.5);
      if (range) { if (st == 'play' && puck.y > h + puck.r) { rT += 3; rPen++; A.sfx('bad'); pop('+3 seconds', w/2, h - 70); serve(1); serveT = .8; } if (st == 'play' && rT >= RCAP) endRange(false); }
      else if (puck.y < -puck.r) goal(true); else if (puck.y > h + puck.r) goal(false); }
    fxStep(dt); draw(); });
  reset(); st = 'ready'; A._dbg = A._dbg || {}; A._dbg.hockey = { s: () => ({st, me, ai, puck, sMe, sAi}), start: () => { reset(); st = 'play'; },
    begin: ch => begin(ch), pause: on => setPause(on), gp: () => ({md:mdAll(), mdPts:mdPts(), duskOpen:duskOpen(), duskOn:duskOn(), newMd, newMdT, newDusk, DB, DUSK_NEED, rings:rings.length, postT, t, range, drift, driftNew, driftOpen:driftOpen(), DRIFT_NEED, GOLD2, SILVER2, kbFoc, tg:tg.map(q => ({x:q.x, y:q.y, r:q.r, up:q.up, vx:q.vx})), tNext, tDone, rT, rPen, rWon, rNewBest, rMedal, TB, rangeOpen:rangeOpen(), helpPage, RN, RANGE_NEED, RCAP, GOLD, SILVER, lastHit, bank, champ, paused, overT, pend, badSnap, pid, pops:pops.map(q => q.s), pk:pkNow(), newPk, newBest, CB, PB, skip:__skip, st, sMe, sAi, score, rally, serveT, gT, gMine, gPts, parts:parts.length, helpOpen, HB, rec:REC, recBad, em:emNow(), newEm}), set: o => { if (o.sMe != null) sMe = o.sMe; if (o.sAi != null) sAi = o.sAi; if (o.rally != null) rally = o.rally; if (o.serveT != null) serveT = o.serveT; if (o.overT != null) overT = o.overT; if (o.rT != null) rT = o.rT; if (o.lastHit != null) lastHit = o.lastHit; if (o.bank != null) bank = o.bank; if (o.rec) { Object.assign(REC, o.rec); saveRec(); pk0 = pkOpen(); md0 = mdAll(); } }, goal: m => goal(m), help: pg => { if (pg != null) helpPage = pg; openHelp(); }, vis: () => onVis(), snapNow: () => ((__skip && pend) ? pend : (st == 'play' && !champ && !range) ? {v:1, sMe, sAi, score} : (badSnap || null)) };
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  /* 40z: a loaded match that is not continued yet is handed back as it came; a save that cannot be read is handed back untouched until a new normal match is played; the Champion match is never the saved match */
  api.snap && api.snap(() => (__skip && pend) ? pend : (st == 'play' && !champ && !range) ? {v:1, sMe, sAi, score} : (badSnap || null));
  { const R0 = api.resume, okN = (v, hi) => typeof v == 'number' && isFinite(v) && v >= 0 && v <= hi; if (R0 && !(R0.v == 1 && okN(R0.sMe, 6) && okN(R0.sAi, 6) && Math.floor(R0.sMe) == R0.sMe && Math.floor(R0.sAi) == R0.sAi && okN(R0.score, 1e12))) badSnap = R0; else if (R0 && R0.v == 1) { try { ({sMe, sAi, score} = R0); pend = R0; me = {x:w/2, y:h-80, r:28, px:w/2, py:h-80}; ai = {x:w/2, y:80, r:28}; serve(true); api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] airhockey resume failed', e); } } }
  return () => { offK(); offL(); K.off(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); if (range) saveRec(); };
}});

// =====================================================================================================
// CARNIVAL TOSS — skee-ball. Aim with the moving arrow, set power, and roll into the scoring rings.
// =====================================================================================================
A.register('skeeball', { mount(host, api){
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const {c,g,w,h} = A.canvas(host, 420, 600); c.style.touchAction = 'none';
  // 38w (Games Polish, lap 1): the booth is centred in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:420px;height:600px;margin:0 auto'; wrap.dataset.gp = 'sk-wrap'; host.appendChild(wrap); wrap.appendChild(c);
  const RINGS = [{x:210, y:120, r:22, pts:100}, {x:90, y:120, r:20, pts:100}, {x:330, y:120, r:20, pts:100}, {x:210, y:190, r:28, pts:50}, {x:210, y:250, r:38, pts:40}, {x:210, y:300, r:50, pts:30}, {x:210, y:345, r:64, pts:20}, {x:210, y:385, r:80, pts:10}];
  let st = 'ready', phase = 'aim', ang = 0, adir = 1, pow = 0, pdir = 1, ball = null, balls, score, t = 0, last = '', lastT = 0, rnd = 0, quiz = false;

  // ---- 38w (Games Polish, lap 1): drawn booth, ring numbers you can read, balls that stay where they stopped, pops, records, ball looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const RCOL = ['#E2B84A', '#E2B84A', '#E2B84A', '#D9523F', '#E08A4A', '#EBD58C', '#7FA66B', '#6FA3B5'];   /* one colour per ring, same order as RINGS */
  // records live on this device only (like wl-2048-rec). Nothing in them ever goes down.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-skee-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => Math.max(0, Math.floor(+REC[k] || 0));
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-skee-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Plain', need:0}, {k:'stripe', n:'Striped', need:300}, {k:'cone', n:'Pinecone', need:500}, {k:'star', n:'Gold Star', need:700}, {k:'dot', n:'Polka', need:0, m:2}];   /* 43b: the fifth ball is earned by a Silver medal in Ring Caller (m = the medal it needs) */
  const skHas = e => e.m ? rn('km') >= e.m : rn('bs') >= e.need;
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && skHas(e) ? e.k : 'plain'; };
  let marks = [], pops = [], parts = [], hund = 0, gut = 0, rolled = 0, strk = 0, lastPow = -1, flI = -1, flT = 0, shT = 0, overT = 0, banT = 0, banTxt = '', banQ = [], newSk = '', newBest = false, best0 = 0, helpOpen = false, helpEl = null, resumed = false, bgC = null, bgSc = 0;
  // ---- 41j (Games Polish, lap 2): Moving Lights (a second game with its own best score: no points, tickets or save), prizes on the counter, a checked save that is handed back ----
  const ML_NEED = 200, ML_BALLS = 12, MB = {x:w/2 - 96, y:h/2 + 132, w:192, h:40};
  const LIGHTS = [{y:372, r:44, pts:20, v:34, off:60, col:'#EBD58C'}, {y:268, r:34, pts:50, v:52, off:300, col:'#E08A4A'}, {y:152, r:24, pts:100, v:70, off:150, col:'#E2B84A'}];
  const PRIZES = [{k:'kite', n:'Paper Kite', need:100}, {k:'boat', n:'Toy Boat', need:200}, {k:'top', n:'Spinning Top', need:350}, {k:'lamp', n:'Paper Lantern', need:500}];
  let mode = 'c', mD = 0, mScore = 0, mHits = 0, mBalls = 0, mBest0 = 0, mNew = false, mPrize = '', mFl = -1, mbNote = 0, frz = false, keep = null, badSnap = null, helpPage = 0, bgM = null;
  const mlOpen = () => rn('bs') >= ML_NEED;
  const mSp = () => { const used = ML_BALLS - mBalls; return used >= 8 ? 1.6 : used >= 4 ? 1.3 : 1; };
  // where light i is now: it slides from wall to wall and turns round
  const lightAt = (i, d) => { const L2 = LIGHTS[i], R = L2.r*ringScale(), lo = 32 + R, span = Math.max(1, 388 - R - lo), u = (L2.off + (d == null ? mD : d)*L2.v) % (span*2); return {x:lo + (u < span ? u : span*2 - u), y:L2.y, r:R, pts:L2.pts}; };
  const lightHit = (x, y) => { let got = 0, at = -1; for (let i = 0; i < LIGHTS.length; i++) { const p2 = lightAt(i); if (Math.hypot(x - p2.x, y - p2.y) < p2.r - 4 && p2.pts > got) { got = p2.pts; at = i; } } return {got, at}; };
  // one prize on any canvas (the counter, the card). s is about half its height; lock draws it plain grey
  const prizeTo = (q, k, x, y, s, lock) => { const F = c2 => lock ? '#CFC8B4' : c2; q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.16);
    if (k == 'kite') { q.beginPath(); q.moveTo(0, s*.55); q.quadraticCurveTo(s*.5, s*.7, s*.1, s); q.stroke(); q.fillStyle = F('#C9523F'); q.beginPath(); q.moveTo(0, -s); q.lineTo(s*.62, -s*.3); q.lineTo(0, s*.55); q.lineTo(-s*.62, -s*.3); q.closePath(); q.fill(); q.stroke(); q.fillStyle = F('#EBD58C'); q.beginPath(); q.moveTo(0, -s); q.lineTo(s*.62, -s*.3); q.lineTo(0, -s*.3); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(0, -s); q.lineTo(0, s*.55); q.moveTo(-s*.62, -s*.3); q.lineTo(s*.62, -s*.3); q.stroke(); }
    else if (k == 'boat') { q.beginPath(); q.moveTo(0, -s); q.lineTo(0, s*.35); q.stroke(); q.fillStyle = F('#F6EFDC'); q.beginPath(); q.moveTo(s*.12, -s*.9); q.lineTo(s*.78, s*.15); q.lineTo(s*.12, s*.15); q.closePath(); q.fill(); q.stroke(); q.fillStyle = F('#6FA3B5'); q.beginPath(); q.moveTo(-s*.12, -s*.55); q.lineTo(-s*.62, s*.15); q.lineTo(-s*.12, s*.15); q.closePath(); q.fill(); q.stroke(); q.fillStyle = F('#A9754B'); q.beginPath(); q.moveTo(-s*.95, s*.35); q.lineTo(s*.95, s*.35); q.lineTo(s*.6, s*.95); q.lineTo(-s*.6, s*.95); q.closePath(); q.fill(); q.stroke(); }
    else if (k == 'top') { q.beginPath(); q.moveTo(0, -s); q.lineTo(0, -s*.45); q.stroke(); q.fillStyle = F('#6FA3B5'); q.beginPath(); q.moveTo(-s*.8, -s*.3); q.quadraticCurveTo(0, -s*.75, s*.8, -s*.3); q.lineTo(0, s); q.closePath(); q.fill(); q.stroke(); q.fillStyle = F('#E2B84A'); q.beginPath(); q.moveTo(-s*.8, -s*.3); q.quadraticCurveTo(0, -s*.75, s*.8, -s*.3); q.lineTo(s*.56, s*.1); q.lineTo(-s*.56, s*.1); q.closePath(); q.fill(); q.stroke(); }
    else { q.beginPath(); q.arc(0, -s*.86, s*.16, Math.PI, 0); q.stroke(); q.fillStyle = F('#E08A4A'); q.beginPath(); q.ellipse(0, s*.08, s*.72, s*.68, 0, 0, TAU); q.fill(); q.stroke(); q.lineWidth = Math.max(1, s*.1); q.beginPath(); q.ellipse(0, s*.08, s*.3, s*.68, 0, 0, TAU); q.stroke(); q.lineWidth = Math.max(1.5, s*.16); q.fillStyle = F('#8A5A3C'); q.beginPath(); q.rect(-s*.36, -s*.76, s*.72, s*.2); q.fill(); q.stroke(); q.beginPath(); q.rect(-s*.36, s*.7, s*.72, s*.2); q.fill(); q.stroke(); }
    q.restore(); };
  const beginLights = () => { if (st == 'play' || quiz || overT > 0 || helpOpen || __skip || !mlOpen()) return false; mode = 'm'; newMd = 0; newMdN = ''; festNew = false; gave = false; mD = 0; mScore = 0; mHits = 0; mBalls = ML_BALLS; mBest0 = rn('mb'); mNew = false; mPrize = ''; mFl = -1; marks = []; pops.length = 0; parts.length = 0; banT = 0; banQ.length = 0; flT = 0; phase = 'aim'; ball = null; pow = 0; lastPow = -1; st = 'play'; return true; };
  const backToClassic = () => { if (mode == 'c' || st == 'play') return false; mode = 'c'; st = 'ready'; gave = false; newMd = 0; newMdN = ''; festNew = false; marks = []; pops.length = 0; parts.length = 0; banT = 0; banQ.length = 0; overT = 0; return true; };
  // a ball has stopped in Moving Lights: it scores for the light it lies in right now. Nothing here reaches the arcade score, the tickets or the quiz.
  const mLand = () => { const x = ball.x, y = ball.y, H2 = lightHit(x, y), got = H2.got; marks.push({x, y, got}); REC.mn = rn('mn') + 1;
    if (got) { mHits++; REC.mh = rn('mh') + 1; mFl = H2.at; flT = .7; burst(x, y, got >= 100 ? 26 : got >= 50 ? 14 : 8, got >= 100 ? 260 : 170, [LIGHTS[H2.at].col, '#FBF7EE', '#E2B84A']); if (got >= 100 && !A.lowFx) shT = .2; }
    pops.push({x:clamp(x, 44, w - 44), y:Math.max(96, y - 16), txt:got ? '+'+got : 'Missed!', col:got >= 100 ? '#E2B84A' : got ? '#FBF7EE' : '#F3C2B8', big:got >= 100, life:1.25}); if (pops.length > 6) pops.shift();
    mScore += got; A.sfx(got >= 50 ? 'win' : got ? 'coin' : 'bad');
    if (mScore > rn('mb')) { const b4 = rn('mb'); REC.mb = mScore; if (mBest0 > 0 && !mNew) banner('NEW BEST SCORE'); mNew = true; const ne = PRIZES.filter(e => e.need > b4 && e.need <= mScore); if (ne.length) { mPrize = ne[ne.length - 1].n; ne.forEach(e => banner('PRIZE: ' + e.n.toUpperCase())); } }
    mBalls--; ball = null; phase = 'aim'; pow = 0;
    if (mBalls <= 0) { st = 'over'; REC.mg = rn('mg') + 1; overT = .7; } else if (ML_BALLS - mBalls == 4 || ML_BALLS - mBalls == 8) banner('THE LIGHTS SPEED UP');
    medCheck(); saveRec(); };
  const mbShown = () => st != 'play' && !quiz && !__skip;
  const mbPress = () => { if (overT > 0) return; if (mode != 'c') { backToClassic(); return; } if (!mlOpen()) { mbNote = 2.6; cbNote = 0; tbNote = 0; return; } beginLights(); };
  // ---- 43b (Games Polish, lap 3): Ring Caller (a third game: the booth calls a number, only that ring counts; own records, no points, tickets or save),
  // a pause (round button, leaving the window, a hidden page), a ball trail, drawn medals and a megaphone, the Polka ball ----
  const CALL_NEED = 300, CN = 12, CMED = [4, 7, 10], CB = {x:w/2 - 96, y:h/2 + 180, w:192, h:40}, PAUSE_AT = {x:38, y:494, r:15};
  const MEDC = ['#CFC8B4', '#B9783F', '#C9CDD2', '#E2B84A'], MEDN = ['', 'Bronze', 'Silver', 'Gold'];
  let kCalls = [], kRes = [], kI = 0, kHits = 0, kMed = 0, kNew = false, kBall = false, kBest0 = 0, cbNote = 0, paused = false, padT = 0, trail = [];
  const callOpen = () => rn('bs') >= CALL_NEED || rn('kg') > 0;
  const medOf = n => n >= CMED[2] ? 3 : n >= CMED[1] ? 2 : n >= CMED[0] ? 1 : 0;
  const kCall = () => mode == 'k' && st == 'play' ? (kCalls[kI] || 0) : 0;
  // every place a ball can stop (51 powers x 41 arrow angles) and the number it would score there, at today's ring size
  const spots = () => { const o = []; for (let i = 0; i <= 50; i++) { const row = []; for (let j = 0; j <= 40; j++) { const L2 = landing(i/50, -.5 + j*.025), k = ringAt(L2.x, L2.y); row.push(k >= 0 ? RINGS[k].pts : 0); } o.push(row); } return o; };
  // the numbers the caller may call: only rings with a fair share of those places (a ring that is nearly covered by the next one is never called)
  const reach = () => { const S = spots(), n = {}; S.forEach(row => row.forEach(v => { n[v] = (n[v] || 0) + 1; })); return [10, 20, 30, 40, 50, 100].filter(v => (n[v] || 0) >= 60); };
  const mkCalls = () => { const ok = reach(), base = []; if (!ok.length) ok.push(30); for (let i = 0; base.length < CN; i++) base.push(ok[i % ok.length]); let a = base; for (let n = 0; n < 80; n++) { a = base.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i + 1)), v = a[i]; a[i] = a[j]; a[j] = v; } if (ok.length < 2 || a.every((v, i) => !i || v != a[i - 1])) break; } return a; };
  const callTone = () => { A.tone(660, .07, 'triangle', .04); setTimeout(() => { try { if (st == 'play') A.tone(880, .09, 'triangle', .04); } catch(e) {} }, 90); };
  const beginCaller = () => { if (st == 'play' || quiz || overT > 0 || helpOpen || __skip || !callOpen()) return false; mode = 'k'; newMd = 0; newMdN = ''; festNew = false; gave = false; kCalls = mkCalls(); kRes = []; kI = 0; kHits = 0; kMed = 0; kNew = false; kBall = false; kBest0 = rn('kb'); marks = []; pops.length = 0; parts.length = 0; trail.length = 0; banT = 0; banQ.length = 0; flT = 0; flI = -1; phase = 'aim'; ball = null; pow = 0; lastPow = -1; paused = false; st = 'play'; callTone(); return true; };
  // a ball has stopped in Ring Caller: it counts only when it lies in a ring with the called number. Nothing here reaches the arcade score, the tickets or the quiz.
  const kLand = () => { const x = ball.x, y = ball.y, i = ringAt(x, y), got = i >= 0 ? RINGS[i].pts : 0, want = kCalls[kI], hit = got == want; marks.push({x, y, got:hit ? got : 0}); kRes.push(hit ? 1 : 0); REC.kn = rn('kn') + 1;
    if (hit) { kHits++; REC.kh = rn('kh') + 1; flI = i; flT = .7; burst(x, y, want >= 100 ? 26 : 14, want >= 100 ? 260 : 170, [RCOL[i] || '#E2B84A', '#FBF7EE', '#E2B84A']); if (want >= 100 && !A.lowFx) shT = .2; }
    pops.push({x:clamp(x, 88, w - 88), y:Math.max(118, y - 16), txt:hit ? 'Called it!' : got ? 'That is a '+got : 'Gutter!', col:hit ? '#E2B84A' : '#F3C2B8', big:false, life:1.25}); if (pops.length > 6) pops.shift();
    A.sfx(hit ? 'win' : 'bad'); kI++; ball = null; phase = 'aim'; pow = 0;
    if (kHits > rn('kb')) { REC.kb = kHits; if (kBest0 > 0 && !kNew) banner('NEW BEST'); kNew = true; }
    const m = medOf(kHits); if (m > kMed) { kMed = m; banner(MEDN[m].toUpperCase() + ' MEDAL'); } if (m > rn('km')) { const b4 = rn('km'); REC.km = m; if (b4 < 2 && m >= 2) { kBall = true; REC.sk = 'dot'; banner('NEW BALL: POLKA'); } }
    if (kI >= CN) { st = 'over'; REC.kg = rn('kg') + 1; overT = .7; } else callTone();
    medCheck(); saveRec(); };
  const cbShown = () => mbShown() && mode == 'c';
  const cbPress = () => { if (overT > 0) return; if (!callOpen()) { cbNote = 2.6; mbNote = 0; tbNote = 0; return; } beginCaller(); };
  // the pause: the arrow, the meter, the ball and the lights all wait. The 0.35 s guard keeps the press that paused from going on again.
  const pause = () => { if (st != 'play' || quiz || helpOpen || paused) return false; paused = true; padT = .35; return true; };
  const resume = () => { if (!paused || padT > 0) return false; paused = false; return true; };
  const onBlur = () => { pause(); }, onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  // a medal on any canvas: two ribbons, a disc, a star. on = earned (grey when not)
  const medalTo = (q, m, x, y, s, on) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.13);
    q.fillStyle = on ? '#C9523F' : '#DCD6C4'; q.beginPath(); q.moveTo(-s*.62, -s); q.lineTo(-s*.14, -s); q.lineTo(s*.2, -s*.1); q.lineTo(-s*.28, -s*.1); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = on ? '#6FA3B5' : '#DCD6C4'; q.beginPath(); q.moveTo(s*.62, -s); q.lineTo(s*.14, -s); q.lineTo(-s*.2, -s*.1); q.lineTo(s*.28, -s*.1); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = on ? MEDC[m] : MEDC[0]; q.beginPath(); q.arc(0, s*.38, s*.6, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = on ? '#FBF7EE' : '#E6E0CF'; q.lineWidth = Math.max(1, s*.08); starPath(q, 0, s*.4, s*.34); q.fill(); q.stroke(); q.restore(); };
  // the caller's megaphone
  const megaTo = (q, x, y, s) => { q.save(); q.translate(x, y); q.rotate(-.22); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.16);
    q.fillStyle = '#8A5A3C'; q.beginPath(); q.rect(-s*.5, s*.1, s*.3, s*.8); q.fill(); q.stroke();
    q.fillStyle = '#C9523F'; q.beginPath(); q.moveTo(-s*.95, -s*.28); q.lineTo(s*.62, -s*.85); q.lineTo(s*.62, s*.85); q.lineTo(-s*.95, s*.28); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#F3EBD2'; q.beginPath(); q.ellipse(s*.62, 0, s*.24, s*.85, 0, 0, TAU); q.fill(); q.stroke(); q.restore(); };
  const pauseScr = () => { g.fillStyle = '#3A2530'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); g.textAlign = 'center'; g.fillStyle = '#E2B84A'; g.font = '700 36px '+A.font; A.FT(g, 'PAUSED', w/2, h/2 - 20, w - 24);
    g.fillStyle = '#FBF7EE'; g.font = '500 15px '+A.font; A.FT(g, TOUCH ? 'Tap to go on' : 'Click, or press Space or B, to go on', w/2, h/2 + 14, w - 28); A.FT(g, 'Nothing moved while you were away', w/2, h/2 + 38, w - 28);
    if (mode != 'c') { g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, GB.x, GB.y, GB.w, GB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#7A2E22'; g.font = '700 15px '+A.font; A.FT(g, KEYS ? 'Give up (G)' : 'Give up', w/2, GB.y + 25, GB.w - 16); g.fillStyle = '#FBF7EE'; g.font = '500 13px '+A.font; A.FT(g, 'A game you give up is not counted', w/2, GB.y + 60, w - 28); } };   /* 46s */
  // ---- 45c (Games Polish, lap 4): Beat the Bell (a fourth game: 60 seconds on the clock, as many balls as you can roll; own records, no points, tickets or save),
  // H opens the card, L / C / B press the three side-game buttons, Tab walks the card in a ring, a drawn bell and three drawn rosettes ----
  const BELL_NEED = 400, BT = 60, BT_ADD = 3, TB = {x:w/2 - 96, y:h/2 + 228, w:192, h:40}, KEYS = !TOUCH;
  const ROS = [{k:'red', n:'Red Rosette', need:300, col:'#C9523F'}, {k:'blue', n:'Blue Rosette', need:500, col:'#6FA3B5'}, {k:'gold', n:'Gold Rosette', need:700, col:'#E2B84A'}];
  let tLeft = 0, tScore = 0, tN = 0, tH = 0, tBest0 = 0, tNew = false, tRos = '', tSec = 0, tbNote = 0, tRing = 0;
  const bellOpen = () => rn('bs') >= BELL_NEED || rn('tg') > 0;
  const clock = s2 => { const n = Math.max(0, Math.ceil(s2 - 1e-6)); return Math.floor(n/60) + ':' + String(n % 60).padStart(2, '0'); };
  // the booth's brass bell on any canvas (s is about half its height; rot swings it from its loop)
  const bellTo = (q, x, y, s, rot) => { q.save(); q.translate(x, y - s*.9); q.rotate(rot || 0); q.translate(0, s*.9); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.14);
    q.fillStyle = '#8A5A3C'; q.beginPath(); q.arc(0, -s*.84, s*.17, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = '#C9523F'; q.beginPath(); q.arc(0, s*.74, s*.2, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = '#E2B84A'; q.beginPath(); q.moveTo(-s*.84, s*.6); q.quadraticCurveTo(-s*.5, s*.4, -s*.48, -s*.1); q.quadraticCurveTo(-s*.46, -s*.74, 0, -s*.74); q.quadraticCurveTo(s*.46, -s*.74, s*.48, -s*.1); q.quadraticCurveTo(s*.5, s*.4, s*.84, s*.6); q.closePath(); q.fill(); q.stroke();
    q.strokeStyle = 'rgba(43,42,38,.45)'; q.lineWidth = Math.max(1, s*.08); q.beginPath(); q.moveTo(-s*.54, s*.28); q.lineTo(s*.54, s*.28); q.stroke(); q.restore(); };
  // a rosette on any canvas: two ribbon tails, a scalloped ring, a cream middle with a star. on = won (grey when not)
  const rosTo = (q, x, y, s, col, on) => { const F = c2 => on ? c2 : '#CFC8B4'; q.save(); q.translate(x, y); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.2, s*.13); q.fillStyle = F(col);
    [-1, 1].forEach(d => { q.beginPath(); q.moveTo(d*s*.55, s*.3); q.lineTo(d*s*.8, s*1.9); q.lineTo(d*s*.42, s*1.58); q.lineTo(d*s*.05, s*1.9); q.lineTo(0, s*.3); q.closePath(); q.fill(); q.stroke(); });
    for (let i = 0; i < 10; i++) { const a = i*TAU/10; q.beginPath(); q.arc(Math.cos(a)*s*.74, Math.sin(a)*s*.74, s*.27, 0, TAU); q.fill(); q.stroke(); }
    q.beginPath(); q.arc(0, 0, s*.77, 0, TAU); q.fill();
    q.fillStyle = on ? '#FBF7EE' : '#E6E0CF'; q.beginPath(); q.arc(0, 0, s*.52, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = F(col); starPath(q, 0, s*.03, s*.34); q.fill(); q.restore(); };
  const beginBell = () => { if (st == 'play' || quiz || overT > 0 || helpOpen || __skip || !bellOpen()) return false; mode = 't'; newMd = 0; newMdN = ''; festNew = false; gave = false; tLeft = BT; tScore = 0; tN = 0; tH = 0; tBest0 = rn('tb'); tNew = false; tRos = ''; tSec = BT; tRing = 0; marks = []; pops.length = 0; parts.length = 0; trail.length = 0; banT = 0; banQ.length = 0; flT = 0; flI = -1; phase = 'aim'; ball = null; pow = 0; lastPow = -1; paused = false; st = 'play'; banner(BT + ' SECONDS: GO!'); return true; };
  // the bell rings: the game is over. Nothing here reaches the arcade score, the tickets or the quiz.
  const tEnd = () => { if (st != 'play' || mode != 't') return; st = 'over'; ball = null; phase = 'aim'; pow = 0; tLeft = 0; REC.tg = rn('tg') + 1; overT = .7; tRing = 1.4; saveRec(); A.tone(1320, .22, 'triangle', .05); setTimeout(() => { try { A.tone(990, .4, 'triangle', .04); } catch(e) {} }, 170); };
  // a ball has stopped in Beat the Bell: it scores like a normal ball, and a 100 puts 3 seconds back on the clock. A ball that was rolling when the time ran out still counts.
  const tLand = () => { const x = ball.x, y = ball.y, i = ringAt(x, y), got = i >= 0 ? RINGS[i].pts : 0; marks.push({x, y, got}); if (marks.length > 10) marks.shift(); tN++; REC.tn = rn('tn') + 1;
    if (got) { flI = i; flT = .7; burst(x, y, got >= 100 ? 26 : got >= 50 ? 14 : 8, got >= 100 ? 260 : 170, [RCOL[i] || '#E2B84A', '#FBF7EE', '#E2B84A']); }
    pops.push({x:clamp(x, 44, w - 44), y:Math.max(96, y - 16), txt:got ? '+'+got : 'Gutter!', col:got >= 100 ? '#E2B84A' : got ? '#FBF7EE' : '#F3C2B8', big:got >= 100, life:1.25});
    if (got >= 100) { tH++; if (!A.lowFx) shT = .2; if (tLeft > 0) { tLeft += BT_ADD; tSec = Math.ceil(tLeft); pops.push({x:w - 62, y:66, txt:'+'+BT_ADD+' s', col:'#E2B84A', big:false, life:1.25}); } }
    while (pops.length > 6) pops.shift();
    tScore += got; A.sfx(got >= 50 ? 'win' : got ? 'coin' : 'bad'); ball = null; phase = 'aim'; pow = 0;
    if (tScore > rn('tb')) { const b4 = rn('tb'); REC.tb = tScore; if (tBest0 > 0 && !tNew) banner('NEW BEST SCORE'); tNew = true; const ne = ROS.filter(e => e.need > b4 && e.need <= tScore); if (ne.length) { tRos = ne[ne.length - 1].n; ne.forEach(e => banner(e.n.toUpperCase())); } }
    medCheck(); saveRec(); if (tLeft <= 0) tEnd(); };
  const tbPress = () => { if (overT > 0) return; if (!bellOpen()) { tbNote = 2.6; mbNote = 0; cbNote = 0; return; } beginBell(); };
  // ---- 46s (Games Polish, lap 5): medals read from the records the four games already keep (nothing new is counted), a Medals page in the card,
  // the Festival awning for 6 medal points, B pauses and goes on, Give up on the pause screen of the three side games (button or G) ----
  const MDS = [{k:'s', n:'High Roller', lab:'Best Carnival Toss score', rec:'bs', lim:[300, 500, 700]}, {k:'h', n:'Hundred Club', lab:'Most 100s in one game', rec:'bh', lim:[1, 2, 4]}, {k:'m', n:'Light Chaser', lab:'Best Moving Lights score', rec:'mb', lim:[100, 200, 350]}, {k:'k', n:'Sharp Ears', lab:'Best Ring Caller medal', rec:'km', lim:[1, 2, 3]}, {k:'t', n:'Bell Beater', lab:'Best Beat the Bell score', rec:'tb', lim:[300, 500, 700]}];
  const FEST_NEED = 6, GB = {x:w/2 - 84, y:h/2 + 74, w:168, h:40};
  const mdOf = e => { if (recBad) return 0; const v = rn(e.rec); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; };
  const mPts = () => MDS.reduce((n, e) => n + mdOf(e), 0), festOpen = () => mPts() >= FEST_NEED, festNow = () => REC.aw === 1 && festOpen();
  let md0 = MDS.map(mdOf), newMd = 0, newMdN = '', festNew = false, festOn = festNow(), gave = false;   /* md0: the medals already seen, so old bests are never announced */
  // called after a ball has been counted, before the records are written. It only reads the records, tells the player, and puts the awning up the first time.
  const medCheck = () => { let said = false; MDS.forEach((e, i) => { const m = mdOf(e); if (m > md0[i]) { md0[i] = m; if (m >= newMd) { newMd = m; newMdN = e.n; } banner(MEDN[m].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase()); said = true; } });
    if (said) { try { A.tone(784, .08, 'triangle', .04); setTimeout(() => { try { A.tone(1047, .12, 'triangle', .04); } catch(e) {} }, 100); } catch(e) {} if (festOpen() && REC.aw == null && !recBad) { REC.aw = 1; festNew = true; banner('NEW: FESTIVAL AWNING'); } const f = festNow(); if (f != festOn) { festOn = f; bgC = null; bgM = null; } } };
  // a side game is stopped from its pause screen: it is not counted as a finished game. Carnival Toss itself cannot be given up (its balls, score and tickets stay as they are).
  const giveUp = () => { if (st != 'play' || !paused || padT > 0 || mode == 'c' || quiz) return false; paused = false; gave = true; st = 'over'; ball = null; phase = 'aim'; pow = 0; trail.length = 0; overT = .7; return true; };
  // one piece of the awning on any canvas (x0 = left edge, n scallops of width sw)
  const awnTo = (q, x0, n, sw, fest) => { for (let i = 0; i < n; i++) { const x = x0 + i*sw; q.fillStyle = fest ? (i % 2 ? '#F3EBD2' : '#6FA3B5') : (i % 2 ? '#F3EBD2' : '#C9523F'); q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.moveTo(x, -4); q.lineTo(x, 26); q.arc(x + sw/2, 26, sw/2, Math.PI, 0, true); q.lineTo(x + sw, -4); q.closePath(); q.fill(); q.stroke();
      if (fest && i % 2 == 0) { q.fillStyle = '#E2B84A'; q.lineWidth = 1.5; starPath(q, x + sw/2, 25, sw*.27); q.fill(); q.stroke(); } } };
  const fvis = e => { try { return document.activeElement == e && e.matches(':focus-visible'); } catch(_) { return false; } };
  const refoc = sel => { try { const e = helpEl && helpEl.querySelector(sel); if (e) e.focus(); } catch(_) {} };
  const HB = {x:w/2 - 78, y:h/2 + 84, w:156, h:40};   /* the How to play button on the start and end screens */
  const ps = y => clamp((y - 60)/500, .62, 1);          /* a ball looks a little smaller at the far end of the board */
  const disc = (q, x, y, r, fill, lw) => { q.beginPath(); q.arc(x, y, r, 0, TAU); if (fill) { q.fillStyle = fill; q.fill(); } if (lw) { q.lineWidth = lw; q.stroke(); } };
  const burst = (x, y, n, sp, cols) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = Math.random()*TAU, v = sp*(.35 + Math.random()*.65); parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:.45 + Math.random()*.35, col:cols[i % cols.length], sz:2 + Math.random()*2.5}); } if (parts.length > 90) parts.splice(0, parts.length - 90); };
  const banner = s2 => { if (banT > 0) { if (banQ.length < 5) banQ.push(s2); } else { banTxt = s2; banT = 1.7; } };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  // one ball on any canvas (the board, the lane, the card)
  const ballTo = (q, x, y, r, look) => { q.lineJoin = 'round'; q.fillStyle = look == 'cone' ? '#A9754B' : look == 'star' ? '#E2B84A' : '#F6EFDC'; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill();
    q.save(); q.beginPath(); q.arc(x, y, r, 0, TAU); q.clip();
    if (look == 'stripe') { q.fillStyle = '#C9523F'; q.fillRect(x - r, y - r*.6, r*2, r*.4); q.fillRect(x - r, y + r*.2, r*2, r*.4); }
    else if (look == 'cone') { q.strokeStyle = '#5E3C24'; q.lineWidth = Math.max(1, r*.14); for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) { q.beginPath(); q.arc(x + j*r*.75 + (i % 2 ? r*.37 : 0), y - r*1.05 + i*r*.62, r*.42, .15*Math.PI, .85*Math.PI); q.stroke(); } }
    else if (look == 'star') { q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = Math.max(1, r*.12); starPath(q, x, y + r*.04, r*.62); q.fill(); q.stroke(); }
    else if (look == 'dot') { q.fillStyle = '#6FA3B5'; [[-.38, -.32], [.42, -.12], [-.06, .46]].forEach(d => { q.beginPath(); q.arc(x + d[0]*r, y + d[1]*r, r*.26, 0, TAU); q.fill(); }); }
    else { q.fillStyle = '#C9523F'; q.beginPath(); q.arc(x - r*.28, y - r*.28, r*.36, 0, TAU); q.fill(); }
    q.restore(); q.strokeStyle = INK; q.lineWidth = Math.max(1.5, r*.2); q.beginPath(); q.arc(x, y, r, 0, TAU); q.stroke(); };
  const boardPath = (q, d) => { q.beginPath(); q.moveTo(20 + d, 60 + d); q.lineTo(400 - d, 60 + d); q.lineTo(400 - d, 440 - d*.4); q.lineTo(296 - d*.5, 500 - d); q.lineTo(124 + d*.5, 500 - d); q.lineTo(20 + d, 440 - d*.4); q.closePath(); };
  // the booth is drawn once (and again if the ring size changes with the difficulty or the font arrives late)
  const mkBg = (sc, plain, fest) => { const b = document.createElement('canvas'); b.width = w*2; b.height = h*2; const q = b.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
    q.fillStyle = '#5B3346'; q.fillRect(0, 0, w, h); q.strokeStyle = 'rgba(43,42,38,.2)'; q.lineWidth = 2; for (let x = 35; x < w; x += 50) { q.beginPath(); q.moveTo(x, 36); q.lineTo(x, 520); q.stroke(); }
    q.fillStyle = '#7A4A36'; q.fillRect(0, 520, w, 80); q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 520); q.lineTo(w, 520); q.stroke();
    q.fillStyle = '#D2A25C'; q.beginPath(); q.moveTo(118, 602); q.lineTo(138, 470); q.lineTo(282, 470); q.lineTo(302, 602); q.closePath(); q.fill(); q.stroke();
    q.strokeStyle = '#8D5B1D'; q.lineWidth = 2; for (let i = 1; i < 6; i++) { q.beginPath(); q.moveTo(138 + i*24, 474); q.lineTo(118 + i*30.67, 600); q.stroke(); }
    q.strokeStyle = INK; q.lineWidth = 3.5; q.fillStyle = '#8A5A3C'; boardPath(q, 0); q.fill(); q.stroke(); q.lineWidth = 2; q.fillStyle = '#2F4A44'; boardPath(q, 8); q.fill(); q.stroke();
    q.textAlign = 'center'; q.font = '800 13px '+A.font;
    if (!plain) for (let i = RINGS.length - 1; i >= 0; i--) { const R = RINGS[i], rad = R.r*sc; q.strokeStyle = INK; disc(q, R.x, R.y, rad, RCOL[i], 2.5);
      if (i < 3) { q.strokeStyle = 'rgba(43,42,38,.45)'; disc(q, R.x, R.y, rad - 5, null, 1.5); }
      q.fillStyle = INK; q.fillText(String(R.pts), R.x, i < 3 ? R.y + 5 : R.y + rad - 7); }
    // striped awning with a scalloped edge
    awnTo(q, 0, 14, 30, fest);   /* 46s: the Festival awning (blue and cream with gold stars) when it is on */
    return b; };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bgC = null; bgM = null; }).catch(() => {});
  const ringAt = (x, y) => { let got = 0, at = -1; RINGS.forEach((R, i) => { if (Math.hypot(x - R.x, y - R.y) < R.r*ringScale() - 4 && R.pts > got) { got = R.pts; at = i; } }); return at; };
  // called by scoreBall() with the points it just worked out, while the ball is still where it stopped. It only counts and draws.
  const onLand = got => { const x = ball.x, y = ball.y, i = ringAt(x, y); marks.push({x, y, got}); rolled++; REC.n = rn('n') + 1;
    if (got) { strk++; if (strk > rn('ls')) REC.ls = strk; flI = i; flT = .7; burst(x, y, got >= 100 ? 26 : got >= 50 ? 14 : 8, got >= 100 ? 260 : 170, [RCOL[i] || '#E2B84A', '#FBF7EE', '#E2B84A']); } else { strk = 0; gut++; }
    if (got >= 100) { hund++; REC.h = rn('h') + 1; if (hund > rn('bh')) REC.bh = hund; if (!A.lowFx) shT = .2; }
    pops.push({x:clamp(x, 44, w - 44), y:Math.max(96, y - 16), txt:got ? '+'+got : 'Gutter!', col:got >= 100 ? '#E2B84A' : got ? '#FBF7EE' : '#F3C2B8', big:got >= 100, life:1.25}); if (pops.length > 6) pops.shift();
    const now = score + got; if (now > rn('bs')) { const b4 = rn('bs'); REC.bs = now; if (best0 > 0 && !newBest) { newBest = true; banner('NEW BEST SCORE'); } else if (!best0) newBest = true;
      const ne = SK.filter(e => e.need > b4 && e.need <= now).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; banner('NEW BALL: ' + ne.n.toUpperCase()); } }
    if (strk == 3 || strk == 6 || strk == 9) banner(strk + ' IN A ROW');
    medCheck(); saveRec(); };
  const endRun = () => { REC.g = rn('g') + 1; saveRec(); overT = .7; };
  const fxStep = dt => { if (flT > 0) flT -= dt; if (shT > 0) shT -= dt; if (overT > 0) overT -= dt; if (mbNote > 0) mbNote -= dt; if (cbNote > 0) cbNote -= dt; if (tbNote > 0) tbNote -= dt; if (tRing > 0) tRing -= dt;
    if (banT > 0) { banT -= dt; if (banT <= 0 && banQ.length) { banTxt = banQ.shift(); banT = 1.7; } }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 22*dt; if (pops[i].life <= 0) pops.splice(i, 1); }
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= Math.pow(.05, dt); q.vy *= Math.pow(.05, dt); } };
  const pill = (x, y, pw2, ph, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y, pw2, ph, ph/2); g.fill(); g.stroke(); };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, w/2, h/2 - 70, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 34 + i*23, w - 28));
    g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, KEYS ? 'How to play (H)' : 'How to play', w/2, HB.y + 25, HB.w - 14);
    if (mbShown()) { const open = mode != 'c' || mlOpen(); g.globalAlpha = open ? 1 : .6; g.fillStyle = '#E2B84A'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, MB.x, MB.y, MB.w, MB.h, 20); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '700 15px '+A.font; A.FT(g, (mode != 'c' ? 'Back to the rings' : 'Moving Lights') + (KEYS ? ' (L)' : ''), w/2, MB.y + 25, MB.w - 16); g.globalAlpha = 1;
      if (cbShown()) { const co = callOpen(); g.globalAlpha = co ? 1 : .6; g.fillStyle = '#E08A4A'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, CB.x, CB.y, CB.w, CB.h, 20); g.fill(); g.stroke(); megaTo(g, CB.x + 30, CB.y + 20, 10); g.fillStyle = INK; g.font = '700 15px '+A.font; A.FT(g, KEYS ? 'Ring Caller (C)' : 'Ring Caller', w/2 + 12, CB.y + 25, CB.w - 60); g.globalAlpha = 1;
        { const bo = bellOpen(); g.globalAlpha = bo ? 1 : .6; g.fillStyle = '#EBD58C'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, TB.x, TB.y, TB.w, TB.h, 20); g.fill(); g.stroke(); bellTo(g, TB.x + 28, TB.y + 20, 11, 0); g.fillStyle = INK; g.font = '700 15px '+A.font; A.FT(g, KEYS ? 'Beat the Bell (B)' : 'Beat the Bell', w/2 + 12, TB.y + 25, TB.w - 60); g.globalAlpha = 1;
          if (tbNote > 0 && !bo) { g.fillStyle = '#fff'; g.font = '600 13px '+A.font; A.FT(g, 'Score '+BELL_NEED+' in one game to open it', w/2, TB.y + 57, w - 28); } }
        if (cbNote > 0 && !co) { g.fillStyle = '#fff'; g.font = '600 13px '+A.font; A.FT(g, 'Score '+CALL_NEED+' in one game to open it', w/2, TB.y + 57, w - 28); } }
      if (mbNote > 0 && !open) { g.fillStyle = '#fff'; g.font = '600 13px '+A.font; A.FT(g, 'Score '+ML_NEED+' in one game to open it', w/2, TB.y + 57, w - 28); } } };
  const draw = () => { const sc = ringScale(), look = skNow(); if (!bgC || bgSc != sc) { bgC = mkBg(sc, false, festOn); bgM = null; bgSc = sc; } if (mode == 'm' && !bgM) bgM = mkBg(sc, true, festOn);
    g.save(); if (shT > 0 && !A.lowFx) g.translate((Math.random() - .5)*5*shT/.2, (Math.random() - .5)*5*shT/.2);
    g.drawImage(mode == 'm' ? bgM : bgC, 0, 0, w, h);
    { const pb = rn('mb'); PRIZES.forEach((e, i) => { if (pb >= e.need) prizeTo(g, e.k, 20 + i*27, 544, 12); }); const tb0 = rn('tb'); ROS.forEach((e, i) => { if (tb0 >= e.need) rosTo(g, 318 + i*21, 541, 8.5, e.col, true); }); }   /* 41j: the prizes you have won stand on the counter */
    for (let i = 0; i < 12; i++) { const lit = A.lowFx ? i % 3 == 0 : (flT > 0 && (mode == 'm' ? mFl == 2 : flI >= 0 && flI < 3) ? Math.floor(t*10 + i) % 2 == 0 : Math.floor(t*4 + i) % 3 == 0); g.strokeStyle = INK; disc(g, 30 + i*33, 50, 5, lit ? '#FFE27A' : '#A98447', 2); }
    if (mode == 'm') { g.textAlign = 'center'; for (let i = 0; i < LIGHTS.length; i++) { const p2 = lightAt(i); g.strokeStyle = 'rgba(251,247,238,.28)'; g.lineWidth = 2; g.setLineDash([3, 9]); g.beginPath(); g.moveTo(32, p2.y); g.lineTo(388, p2.y); g.stroke(); g.setLineDash([]); g.strokeStyle = INK; disc(g, p2.x, p2.y, p2.r, LIGHTS[i].col, 2.5); g.strokeStyle = 'rgba(43,42,38,.45)'; disc(g, p2.x, p2.y, p2.r - 5, null, 1.5); g.fillStyle = INK; g.font = '800 '+(i == 2 ? 13 : 15)+'px '+A.font; g.fillText(String(p2.pts), p2.x, p2.y + 5); if (flT > 0 && mFl == i) { g.globalAlpha = Math.min(1, flT/.5)*.8; g.strokeStyle = '#FBF7EE'; disc(g, p2.x, p2.y, p2.r - 4, null, 5); g.globalAlpha = 1; } } }
    if (mode == 'k' && st == 'play') { const want = kCall(); g.strokeStyle = '#FBF7EE'; g.lineWidth = 3.5; g.setLineDash([7, 7]); g.lineDashOffset = A.lowFx ? 0 : -t*16; RINGS.forEach(R => { if (R.pts == want) disc(g, R.x, R.y, R.r*sc - 1, null, 3.5); }); g.setLineDash([]); g.lineDashOffset = 0;
      for (let i = 0; i < CN; i++) { g.strokeStyle = INK; disc(g, 122 + i*16, 78, i == kI ? 6 : 5, i < kRes.length ? (kRes[i] ? '#E2B84A' : '#7A4A36') : i == kI ? '#FBF7EE' : '#48655E', 2); } }
    if (mode != 'm' && flT > 0 && flI >= 0) { const R = RINGS[flI]; g.globalAlpha = Math.min(1, flT/.5)*.8; g.strokeStyle = '#FBF7EE'; disc(g, R.x, R.y, R.r*sc - 4, null, 5); g.globalAlpha = 1; }
    for (const m of marks) { const r2 = 12*ps(m.y); disc(g, m.x + 1.5, m.y + 2.5, r2, 'rgba(43,42,38,.25)'); ballTo(g, m.x, m.y, r2, look); }
    if (st == 'play' && phase != 'roll' && A.diff == 'easy') { const L2 = landing(phase == 'aim' ? .5 : pow, ang); g.strokeStyle = 'rgba(251,247,238,.6)'; g.setLineDash([5,7]); g.lineWidth = 2; g.beginPath(); g.moveTo(210, 545); g.lineTo(L2.x, L2.y); g.stroke(); g.setLineDash([]); g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.beginPath(); g.arc(L2.x, L2.y, 10, 0, TAU); g.stroke(); }
    if (st == 'play' && phase != 'roll') { g.save(); g.translate(210, 560); g.rotate(ang); g.fillStyle = phase == 'power' ? '#E2B84A' : '#D5F367'; g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -84); g.lineTo(-13, -60); g.lineTo(-4.5, -60); g.lineTo(-4.5, -20); g.lineTo(4.5, -20); g.lineTo(4.5, -60); g.lineTo(13, -60); g.closePath(); g.fill(); g.stroke(); g.restore();
      disc(g, 211.5, 562.5, 12, 'rgba(43,42,38,.25)'); ballTo(g, 210, 560, 12, look);
      // power meter, with a small mark where the last roll was let go
      g.globalAlpha = phase == 'aim' ? .55 : 1; g.fillStyle = '#3A2530'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, 372, 456, 22, 120, 9); g.fill(); g.stroke();
      if (pow > .02) { g.fillStyle = pow > .85 ? '#D9523F' : '#7FA66B'; rr(g, 374.5, 458.5 + 115*(1 - pow), 17, 115*pow, 7); g.fill(); }
      if (lastPow >= 0) { const y = 458.5 + 115*(1 - lastPow); g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(370, y); g.lineTo(361, y - 5.5); g.lineTo(361, y + 5.5); g.closePath(); g.fill(); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#FBF7EE'; g.font = '700 10px '+A.font; g.textAlign = 'center'; A.FT(g, 'POWER', 383, 591);
      pill(112, 579, 196, 19, '#FBF7EE'); g.fillStyle = INK; g.font = '700 12px '+A.font; A.FT(g, phase == 'aim' ? (TOUCH ? 'TAP to lock the aim' : 'SPACE or CLICK: lock the aim') : (TOUCH ? 'TAP to roll!' : 'SPACE or CLICK: roll!'), 210, 593); }
    if (ball && !A.lowFx) for (let i = 0; i < trail.length; i++) { g.globalAlpha = .05 + .22*i/trail.length; disc(g, trail[i][0], trail[i][1], 12*ps(trail[i][1])*(.45 + .5*i/trail.length), '#FBF7EE'); } g.globalAlpha = 1;
    if (ball) { const r2 = ball.r*ps(ball.y); disc(g, ball.x + 1.5, ball.y + 2.5, r2, 'rgba(43,42,38,.25)'); ballTo(g, ball.x, ball.y, r2, look); }
    for (const q of parts) { g.globalAlpha = Math.min(1, q.life/.3); g.fillStyle = q.col; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.rect(q.x - q.sz, q.y - q.sz, q.sz*2, q.sz*2); g.fill(); g.stroke(); } g.globalAlpha = 1;
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.35); g.font = '800 '+(q.big ? 30 : 22)+'px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 5; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // score and balls
    g.font = '700 15px '+A.font; pill(8, 6, 108, 26, '#FBF7EE'); g.fillStyle = INK; g.textAlign = 'center'; A.FT(g, mode == 'k' ? kHits+' of '+CN : A.fmt((mode == 'm' ? mScore : mode == 't' ? tScore : score)||0)+' pts', 62, 24, 96);
    if (mode == 'k' && st == 'play') { pill(124, 6, 172, 26, '#E2B84A'); megaTo(g, 146, 19, 8); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 15px '+A.font; A.FT(g, 'ROLL A '+kCall(), 222, 24, 118); }
    if (st == 'play' && !quiz) { g.strokeStyle = INK; disc(g, PAUSE_AT.x, PAUSE_AT.y, PAUSE_AT.r, '#FBF7EE', 2.5); g.fillStyle = INK; g.fillRect(PAUSE_AT.x - 6, PAUSE_AT.y - 7, 4.5, 14); g.fillRect(PAUSE_AT.x + 1.5, PAUSE_AT.y - 7, 4.5, 14); if (KEYS) { g.fillStyle = '#FBF7EE'; g.textAlign = 'center'; g.font = '700 10px '+A.font; A.FT(g, 'B', PAUSE_AT.x + 24, PAUSE_AT.y + 4, 12); } }
    if (mode == 't') { const low = st == 'play' && tLeft <= 10; pill(w - 116, 6, 108, 26, low ? '#E2B84A' : '#FBF7EE'); bellTo(g, w - 96, 19, 8.5, low && !A.lowFx ? Math.sin(t*16)*.3 : 0); g.fillStyle = INK; g.textAlign = 'center'; g.font = '700 15px '+A.font; A.FT(g, clock(tLeft), w - 50, 24, 66); }
    else { const bNow = mode == 'k' ? CN - kI : mode == 'm' ? mBalls : (balls||0), lastB = st == 'play' && bNow == 1; pill(w - 116, 6, 108, 26, lastB ? '#E2B84A' : '#FBF7EE'); g.fillStyle = INK; if (lastB) { g.font = '700 13px '+A.font; A.FT(g, 'LAST BALL', w - 62, 24, 96); } else { ballTo(g, w - 98, 19, 8, look); g.font = '700 15px '+A.font; g.fillStyle = INK; A.FT(g, 'Balls '+bNow, w - 52, 24, 70); } }
    if (banT > 0 && st == 'play') { const k = Math.min(1, (1.7 - banT)/.12), a2 = Math.min(1, banT/.25); g.globalAlpha = a2; pill(w/2 - 115*k, 62, 230*k, 28, '#E2B84A'); if (k >= 1) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 14px '+A.font; A.FT(g, banTxt, w/2, 81, 214); } g.globalAlpha = 1; }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    const go = TOUCH ? 'Tap' : 'Click or press Space';
    if (st == 'ready') overlay('CARNIVAL TOSS', __skip ? ['Saved game', go+' to continue'] : [go+' to lock the swinging arrow,', 'then again to set the power and roll', 'Stop the ball inside a ring to score', (9 + A.U('balls'))+' balls  ·  '+go+' to start']);
    if (st == 'over' && gave) overlay('STOPPED EARLY', [mode == 'k' ? kHits+' called rings' : A.fmt(mode == 'm' ? mScore : tScore)+' points', 'This game was not counted', mode == 'k' ? 'Best game: '+rn('kb')+' of '+CN : 'Best score: '+A.fmt(rn(mode == 'm' ? 'mb' : 'tb')), go+' to play again']);
    else if (st == 'over' && mode == 'k') { overlay(kNew ? 'NEW BEST!' : 'ALL CALLED', [kHits+' of '+CN+' called rings', kMed ? MEDN[kMed]+' medal' : 'Bronze medal at '+CMED[0]+' rings', 'Best game: '+rn('kb')+' of '+CN, kBall ? 'New ball: Polka!' : '', go+' to play again'].filter(Boolean), kNew ? '#E2B84A' : null); if (kMed) medalTo(g, kMed, w/2, h/2 - 142, 26, true); }
    else if (st == 'over' && mode == 't') { overlay(tNew ? 'NEW BEST!' : 'THE BELL RANG', [A.fmt(tScore)+' points', tN+(tN == 1 ? ' ball' : ' balls')+'  ·  '+tH+(tH == 1 ? ' hundred' : ' hundreds'), 'Best score: '+A.fmt(rn('tb')), tRos ? 'New: '+tRos+'!' : '', go+' to play again'].filter(Boolean), tNew ? '#E2B84A' : null); bellTo(g, w/2, h/2 - 140, 24, A.lowFx ? 0 : Math.sin(t*15)*.4*Math.max(0, tRing)/1.4); }
    else if (st == 'over' && mode == 'm') overlay(mNew ? 'NEW BEST!' : 'LIGHTS OUT', [A.fmt(mScore)+' points', mHits+' of '+ML_BALLS+' balls stopped in a light', 'Best score: '+A.fmt(rn('mb')), mPrize ? 'New prize: '+mPrize+'!' : '', go+' to play again'].filter(Boolean), mNew ? '#E2B84A' : null);
    else if (st == 'over') overlay(newBest && score > 0 ? 'NEW BEST!' : 'NICE ROLLING', [A.fmt(score)+' points', hund+(hund == 1 ? ' hundred' : ' hundreds')+'  ·  '+gut+(gut == 1 ? ' gutter' : ' gutters'), 'Best score: '+A.fmt(rn('bs')), newSk ? 'New ball: '+newSk+'!' : '', go+' to play again'].filter(Boolean), newBest && score > 0 ? '#E2B84A' : null);
    if (st == 'over' && newMd && !helpOpen) { if (mode != 'k') medalTo(g, newMd, mode == 't' ? w/2 + 64 : w/2, h/2 - 142, mode == 't' ? 20 : 26, true); g.fillStyle = '#FBF7EE'; g.textAlign = 'center'; g.font = '700 13px '+A.font; A.FT(g, MEDN[newMd]+' medal: '+newMdN+(festNew ? '  ·  new awning!' : ''), w/2, h/2 - 106, w - 28); }   /* 46s */
    if (paused) pauseScr(); };
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = pg => { if (helpOpen || st == 'play') return; helpOpen = true; if (pg === 0 || pg === 1 || pg === 2 || pg === 3 || pg === 4) helpPage = pg; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'sk-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 13px;width:396px;max-height:580px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); { let dn = false; helpEl.onpointerdown = e => { dn = e.target == helpEl; }; helpEl.onclick = e => { if (dn && e.target == helpEl) closeHelp(); dn = false; }; }   /* 41j: only a press that began on the backdrop closes the card */
    const line = (hd, tx) => { const d = mk('div', 'font-size:12px;line-height:1.27;margin:0 0 4px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    { const top = mk('div', 'display:flex;align-items:center;justify-content:center;gap:5px;margin:0 0 5px');   /* 45c: four tabs, so the big title is gone */
      ['Carnival Toss', 'Moving Lights', 'Ring Caller', 'Beat the Bell'].forEach((n, i) => { const tb = mk('button', 'border:'+(helpPage == i ? '2.5px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(helpPage == i ? '#F6E3A1' : '#EDE9D8')+';padding:3px 7px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:pointer', n); tb.dataset.gp = 'sk-tab'+i; tb.dataset.live = '1'; tb.onclick = () => { const kb = fvis(tb); closeHelp(); openHelp(i); if (kb) refoc('[data-gp=sk-tab'+i+']'); }; top.appendChild(tb); }); card.appendChild(top); }
    if (!helpPage) {
    line('Aim.', 'An arrow swings left and right. '+(TOUCH ? 'Tap' : 'Click, or press Space or Enter,')+' to lock it.');
    line('Power.', 'Then the meter on the right fills and empties. '+(TOUCH ? 'Tap' : 'Click or press Space')+' again to roll. More power rolls farther: about half reaches the middle rings, about 85% the gold 100s at the back. Full power rolls past everything.');
    line('Score.', 'The ball scores for the ring it stops in. Where rings overlap, the higher number counts. Outside every ring is the gutter: no points.');
    line('Sideways.', 'The ball drifts less than the arrow leans. For a corner 100, lean it almost all the way.');
    line('Balls.', 'You get '+(9 + A.U('balls'))+' balls. Stopped balls stay on the board. The small mark beside the meter is the power of your last roll.');
    line('Easy.', 'On Easy the rings are biggest and a dotted line shows where the ball will stop.');
    if (KEYS) line('Keys.', 'H: this card. L, C, B: the side games. In a game B pauses.');
    const rg = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;margin:4px 0 0'); rg.dataset.gp = 'sk-rings';
    [7, 6, 5, 4, 3, 0].forEach(i => { const d = mk('div', 'font-size:11px;font-weight:700'), cv = document.createElement('canvas'); cv.width = 52; cv.height = 52; cv.style.cssText = 'width:26px;height:26px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); q.strokeStyle = INK; disc(q, 13, 13, 11, RCOL[i], 2.5); d.dataset.ring = RINGS[i].pts; d.append(cv, document.createTextNode(String(RINGS[i].pts))); rg.appendChild(d); });
    card.appendChild(rg);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'sk-rec';
    [['Best score', rn('bs'), 'bs'], ['Most 100s in a game', rn('bh'), 'bh'], ['Scoring balls in a row', rn('ls'), 'ls'], ['100s in all', rn('h'), 'h'], ['Balls rolled', rn('n'), 'n'], ['Games finished', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'Your ball (a better best score earns more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat('+SK.length+',1fr);gap:4px'); const cur = skNow();
    SK.forEach(e => { const open = skHas(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 1px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; cv.style.cssText = 'width:30px;height:30px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); ballTo(q, 15, 15, 12, e.k);
      bt.append(cv, mk('div', '', open ? e.n : e.m ? 'Silver caller' : e.need+' points')); if (open) bt.dataset.live = '1'; if (open) bt.onclick = () => { const kb = fvis(bt); REC.sk = e.k; saveRec(); closeHelp(); openHelp(); if (kb) refoc('[data-sk='+e.k+']'); }; row.appendChild(bt); });
    card.appendChild(row);
    } else if (helpPage == 1) {
      const big = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.32;margin:0 0 5px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
      big('The lights.', 'Three round lights slide from side to side across the board: a wide 20 at the front, a 50 in the middle and a small 100 at the back.');
      big('Score.', 'A ball scores when it stops inside a light. The ball takes a moment to roll, so aim for where the light WILL be.');
      big('Balls.', 'Every game has '+ML_BALLS+' balls. After 4 balls the lights speed up, and again after 8.');
      big('Just for fun.', 'Moving Lights keeps its own best score. It gives no arcade points and no tickets, and it never changes a saved Carnival Toss game.');
      card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:6px 0 3px', 'Your Moving Lights records on this device'));
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'sk-mrec';
      [['Best score', rn('mb'), 'mb'], ['Balls in a light', rn('mh'), 'mh'], ['Games finished', rn('mg'), 'mg']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.mrec = k; grid.appendChild(d); });
      card.appendChild(grid);
      card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:7px 0 3px', 'Prizes (a better Moving Lights best wins more)'));
      const sh = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center;background:#EDE9D8;border:1.5px solid '+INK+';border-bottom:5px solid #8A5A3C;border-radius:8px;padding:5px 2px 3px'); sh.dataset.gp = 'sk-shelf';
      PRIZES.forEach(e => { const won = rn('mb') >= e.need, d = mk('div', 'font-size:11px;font-weight:700'), cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; cv.style.cssText = 'width:48px;height:48px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); prizeTo(q, e.k, 24, 24, 19, !won); d.dataset.prize = e.k; d.dataset.won = won ? '1' : '0'; d.append(cv, document.createTextNode(won ? e.n : e.need+' points')); sh.appendChild(d); });
      card.appendChild(sh);
      card.appendChild(mk('div', 'font-size:11.5px;margin:4px 0 0', 'Prizes you have won stand on the counter of the booth.'));
      if (mlOpen() && !__skip && !quiz && mode == 'c') { const go2 = mk('button', 'display:block;margin:8px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#E2B84A;color:'+INK, 'Play Moving Lights'); go2.dataset.gp = 'sk-mgo'; go2.dataset.live = '1'; go2.onclick = () => { closeHelp(); overT = 0; beginLights(); }; card.appendChild(go2); }
      else if (!mlOpen()) { const lk = mk('div', 'font-size:12.5px;font-weight:700;margin:8px 0 0;text-align:center', 'Opens when your best Carnival Toss score reaches '+ML_NEED+'.'); lk.dataset.gp = 'sk-mlock'; card.appendChild(lk); }
      else if (__skip) { const lk = mk('div', 'font-size:12.5px;font-weight:700;margin:8px 0 0;text-align:center', 'Finish your saved game first.'); lk.dataset.gp = 'sk-mwait'; card.appendChild(lk); }
    } else if (helpPage == 2) {
      const big = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.32;margin:0 0 5px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
      { const pic = document.createElement('canvas'); pic.width = 120; pic.height = 96; pic.style.cssText = 'width:60px;height:48px;float:right;margin:0 0 2px 8px'; pic.dataset.gp = 'sk-kpic'; const q = pic.getContext('2d'); q.scale(2, 2); megaTo(q, 28, 24, 19); card.appendChild(pic); }
      big('The caller.', 'The booth calls a number. Stop your ball in a ring with that number. The called ring wears a dotted white line.');
      big('Only that ring.', 'Any other ring counts for nothing, even a higher one. Where rings overlap, the higher number still wins the ball, so a low ring is only open at its edge: roll softly and lean the arrow.');
      big('Calls.', 'Every game has '+CN+' calls, one ball each. The row of dots at the top of the board shows which calls you landed.');
      big('Medals.', 'Bronze for '+CMED[0]+' called rings in one game, Silver for '+CMED[1]+', Gold for '+CMED[2]+'. Silver earns the Polka ball.');
      big('Just for fun.', 'Ring Caller keeps its own records. It gives no arcade points and no tickets, and it never changes a saved Carnival Toss game.');
      const ms = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin:6px 0 0;clear:both'); ms.dataset.gp = 'sk-meds'; ms.dataset.m = rn('km');
      [1, 2, 3].forEach(m => { const got = rn('km') >= m, d = mk('div', 'font-size:11px;font-weight:700;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:4px 2px 3px'), cv = document.createElement('canvas'); cv.width = 88; cv.height = 88; cv.style.cssText = 'width:44px;height:44px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, m, 22, 22, 18, got); d.dataset.medal = m; d.dataset.got = got ? '1' : '0'; d.append(cv, document.createTextNode(MEDN[m]+': '+CMED[m - 1]+' rings')); ms.appendChild(d); });
      card.appendChild(ms);
      card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:7px 0 3px', 'Your Ring Caller records on this device'));
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'sk-krec';
      [['Best game (of '+CN+')', rn('kb'), 'kb'], ['Called rings in all', rn('kh'), 'kh'], ['Games finished', rn('kg'), 'kg']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.krec = k; grid.appendChild(d); });
      card.appendChild(grid);
      if (callOpen() && !__skip && !quiz && mode != 'm') { const go2 = mk('button', 'display:block;margin:8px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#E08A4A;color:'+INK, 'Play Ring Caller'); go2.dataset.gp = 'sk-kgo'; go2.dataset.live = '1'; go2.onclick = () => { closeHelp(); overT = 0; if (mode == 'k') st = 'over'; beginCaller(); }; card.appendChild(go2); }
      else if (!callOpen()) { const lk = mk('div', 'font-size:12.5px;font-weight:700;margin:8px 0 0;text-align:center', 'Opens when your best Carnival Toss score reaches '+CALL_NEED+'.'); lk.dataset.gp = 'sk-klock'; card.appendChild(lk); }
      else if (__skip) { const lk = mk('div', 'font-size:12.5px;font-weight:700;margin:8px 0 0;text-align:center', 'Finish your saved game first.'); lk.dataset.gp = 'sk-kwait'; card.appendChild(lk); }
    } else if (helpPage == 4) {
      // 46s: the Medals page
      card.appendChild(mk('div', 'font-size:16px;font-weight:700;text-align:center;margin:0 0 3px', 'Medals'));
      card.appendChild(mk('div', 'font-size:12px;line-height:1.3;margin:0 0 5px', 'Medals come from your records in all four games. A medal you have earned is never taken away. Every Bronze is 1 medal point, Silver 2, Gold 3.'));
      if (recBad) { const bad = mk('div', 'font-size:12px;font-weight:700;margin:0 0 5px;color:#7A2E22', 'Your records could not be read on this device, so no medals can be shown. Nothing was deleted.'); bad.dataset.gp = 'sk-mbad'; card.appendChild(bad); }
      MDS.forEach(e => { const m = mdOf(e), rw = mk('div', 'display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 6px;margin:0 0 4px'); rw.dataset.md = e.k; rw.dataset.m = m; rw.dataset.v = rn(e.rec);
        const tx = mk('div', 'flex:1;min-width:0'); tx.append(mk('div', 'font-size:13px;font-weight:700;line-height:1.15', e.n), mk('div', 'font-size:11px;line-height:1.2', e.lab + (e.k == 'k' ? '' : ': ' + A.fmt(rn(e.rec))))); rw.appendChild(tx);
        [1, 2, 3].forEach(tr => { const got = m >= tr, d = mk('div', 'font-size:10px;font-weight:700;text-align:center;width:46px'), cv = document.createElement('canvas'); cv.width = 68; cv.height = 68; cv.style.cssText = 'width:34px;height:34px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, tr, 17, 17, 14, got); d.dataset.tier = tr; d.dataset.got = got ? '1' : '0'; d.append(cv, document.createTextNode(e.k == 'k' ? MEDN[tr] : A.fmt(e.lim[tr - 1]))); rw.appendChild(d); });
        card.appendChild(rw); });
      { const pts = mPts(), open = festOpen(), on = festNow(), pl = mk('div', 'font-size:13px;font-weight:700;margin:5px 0 3px', 'Medal points: '+pts+' of '+(MDS.length*3)); pl.dataset.gp = 'sk-mpts'; pl.dataset.pts = pts; card.appendChild(pl);
        const fb = mk('button', 'display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:4px 8px;font-family:'+A.font+';font-weight:700;font-size:12.5px;color:#015640;text-align:left;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .6)); fb.dataset.gp = 'sk-fest'; fb.dataset.open = open ? '1' : '0'; fb.dataset.on = on ? '1' : '0';
        const cv = document.createElement('canvas'); cv.width = 184; cv.height = 76; cv.style.cssText = 'width:92px;height:38px;flex:none;border:1.5px solid '+INK+';border-radius:6px;background:#5B3346'; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(1, 0); q.scale(.75, .75); awnTo(q, 0, 4, 30, true);
        fb.append(cv, mk('span', '', open ? (on ? 'Festival awning: ON. Press to hang the red one.' : 'Festival awning: off. Press to hang it up.') : 'Festival awning: opens at '+FEST_NEED+' medal points.'));
        if (open) { fb.dataset.live = '1'; fb.onclick = () => { const kb = fvis(fb); REC.aw = on ? 0 : 1; saveRec(); festOn = festNow(); bgC = null; bgM = null; closeHelp(); openHelp(4); if (kb) refoc('[data-gp=sk-fest]'); }; } else fb.tabIndex = -1;
        card.appendChild(fb); }
    } else {
      const big = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.32;margin:0 0 5px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
      { const pic = document.createElement('canvas'); pic.width = 112; pic.height = 112; pic.style.cssText = 'width:56px;height:56px;float:right;margin:0 0 2px 8px'; pic.dataset.gp = 'sk-tpic'; const q = pic.getContext('2d'); q.scale(2, 2); bellTo(q, 28, 29, 24, .12); card.appendChild(pic); }
      big('The clock.', 'You have '+BT+' seconds and as many balls as you can roll. The clock is at the top right. When it runs out the bell rings.');
      big('Score.', 'Every ball scores for the ring it stops in, just like Carnival Toss. A ball that is still rolling when the bell rings counts too.');
      big('More time.', 'Every 100 puts '+BT_ADD+' seconds back on the clock.');
      big('Fast or sure?', 'A quick roll saves time, a careful one scores more. The arrow and the meter move at their plain speed here, whatever your upgrades. The pause button'+(KEYS ? ' (or B)' : '')+' stops the clock.');
      big('Just for fun.', 'Beat the Bell keeps its own best score. It gives no arcade points and no tickets, and it never changes a saved Carnival Toss game.');
      card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:6px 0 3px;clear:both', 'Rosettes (a better Beat the Bell best wins more)'));
      const sh = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:5px 2px 3px'); sh.dataset.gp = 'sk-ros';
      ROS.forEach(e => { const won = rn('tb') >= e.need, d = mk('div', 'font-size:11px;font-weight:700'), cv = document.createElement('canvas'); cv.width = 96; cv.height = 112; cv.style.cssText = 'width:48px;height:56px;display:block;margin:0 auto 1px'; const q = cv.getContext('2d'); q.scale(2, 2); rosTo(q, 24, 20, 16, e.col, won); d.dataset.ros = e.k; d.dataset.won = won ? '1' : '0'; d.append(cv, document.createTextNode(won ? e.n : e.need+' points')); sh.appendChild(d); });
      card.appendChild(sh);
      card.appendChild(mk('div', 'font-size:11.5px;margin:4px 0 0', 'Rosettes you have won are pinned up on the counter of the booth.'));
      card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:7px 0 3px', 'Your Beat the Bell records on this device'));
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp = 'sk-trec';
      [['Best score', rn('tb'), 'tb'], ['Balls rolled', rn('tn'), 'tn'], ['Games finished', rn('tg'), 'tg']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.trec = k; grid.appendChild(d); });
      card.appendChild(grid);
      if (bellOpen() && !__skip && !quiz && (mode == 'c' || mode == 't')) { const go2 = mk('button', 'display:block;margin:8px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#EBD58C;color:'+INK, 'Play Beat the Bell'); go2.dataset.gp = 'sk-tgo'; go2.dataset.live = '1'; go2.onclick = () => { closeHelp(); overT = 0; beginBell(); }; card.appendChild(go2); }
      else if (!bellOpen()) { const lk = mk('div', 'font-size:12.5px;font-weight:700;margin:8px 0 0;text-align:center', 'Opens when your best Carnival Toss score reaches '+BELL_NEED+'.'); lk.dataset.gp = 'sk-tlock'; card.appendChild(lk); }
      else if (__skip) { const lk = mk('div', 'font-size:12.5px;font-weight:700;margin:8px 0 0;text-align:center', 'Finish your saved game first.'); lk.dataset.gp = 'sk-twait'; card.appendChild(lk); }
    }
    const foot = mk('div', 'display:flex;justify-content:center;gap:8px;margin:7px 0 0'), ok = mk('button', 'border:none;border-radius:999px;padding:6px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'sk-ok'; ok.dataset.live = '1'; ok.onclick = closeHelp;
    { const to4 = helpPage != 4, mb2 = mk('button', 'border:2.5px solid '+INK+';border-radius:999px;padding:4px 16px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640', to4 ? 'Medals' : 'How to play'); mb2.dataset.gp = to4 ? 'sk-tomed' : 'sk-tohelp'; mb2.dataset.live = '1'; mb2.onclick = () => { const kb = fvis(mb2), pg2 = to4 ? 4 : (mode == 'k' ? 2 : mode == 'm' ? 1 : mode == 't' ? 3 : 0); closeHelp(); openHelp(pg2); if (kb) refoc('[data-gp='+(to4 ? 'sk-tohelp' : 'sk-tomed')+']'); }; foot.append(mb2, ok); card.appendChild(foot); }   /* 46s: the Medals page and the way back */
    helpEl.appendChild(card); { const ss = mk('style'); ss.textContent = '[data-gp=sk-card] button:focus-visible{outline:3px solid #B5524A;outline-offset:1px}'; helpEl.appendChild(ss); }   /* 45c: the ring of a button reached with Tab (after the card, so the card stays the first child) */ wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const bs = helpEl ? [...helpEl.querySelectorAll('button')].filter(q => q.dataset.live == '1') : []; if (!bs.length) return; let i = bs.indexOf(document.activeElement); i = i < 0 ? (e.shiftKey ? bs.length - 1 : 0) : (i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length; try { bs[i].focus(); } catch(_) {} return; }   /* 45c: Tab and Shift+Tab walk the card's own open buttons in a ring and never leave it */
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }   /* 45c: H closes it again */
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { const f = document.activeElement; let live = false; try { live = e.key != 'Escape' && !!f && !!helpEl && helpEl.contains(f) && !!f.dataset.live && f.matches(':focus-visible'); } catch(e2) {}
    if (live) { e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* 43b: Enter or Space presses a card button reached with Tab */
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  const reset = () => { newMd = 0; newMdN = ''; festNew = false; gave = false; newSk = ''; pops.length = 0; parts.length = 0; banT = 0; banQ.length = 0; flT = 0; newBest = false; best0 = rn('bs'); if (__skip) { __skip = false; keep = null; return; } badSnap = null; balls = 9 + A.U('balls'); score = 0; phase = 'aim'; rnd++; api.score(0); marks = []; hund = 0; gut = 0; rolled = 0; strk = 0; lastPow = -1; };
  // a game starts (or a saved one goes on) unless the card is open, a question is up, or the end screen has only just appeared (0.7 s)
  const begin = () => { if (helpOpen || quiz || overT > 0) return; if (mode == 'm') { beginLights(); return; } if (mode == 'k') { beginCaller(); return; } if (mode == 't') { beginBell(); return; } reset(); st = 'play'; };
  const press = () => { if (paused) { resume(); return; } if (st != 'play') { begin(); return; } if (quiz) return;
    if (phase == 'aim') { phase = 'power'; A.tone(520,.04,'square',.03); } else if (phase == 'power') { const sp = launchSpeed(pow); ball = {x:210, y:560, vx:Math.sin(ang)*sp*.35, vy:-sp, r:12, z:0}; phase = 'roll'; lastPow = pow; A.tone(200,.2,'triangle',.05); } };
  // stopping distance grows evenly with power (decel 260 px/s², ball scores when it slows to 40 px/s)
  const GRAV = 260, stopDist = pw => 150 + pw*340, launchSpeed = pw => Math.sqrt(2*GRAV*stopDist(pw) + 40*40);
  const ringScale = () => A.D(1.3, 1.15, 1);
  const landing = (pw, a) => { const sp = launchSpeed(pw), t2 = (sp - 40)/GRAV; let x = 210 + Math.sin(a)*sp*.35*t2*Math.pow(.2, Math.max(0, t2 - 0.4)*0); return {x: Math.max(30, Math.min(390, x)), y: 560 - stopDist(pw)}; };
  // 38w: a held key no longer counts as a second press (holding Space used to lock the aim and roll at once with almost no power)
  const offK = A.keys(e => { if (e.type != 'keydown' || e.repeat) return; if (e.key == ' ' || e.key == 'Enter') { press(); return; }
    // 46s: in a game B pauses and goes on (the guard still holds); on the pause screen of a side game G gives up. Neither is an arcade-wide key.
    if (st == 'play' && !quiz && !helpOpen && !e.ctrlKey && !e.metaKey && !e.altKey) { const tg0 = e.target && e.target.tagName; if (tg0 != 'INPUT' && tg0 != 'TEXTAREA' && tg0 != 'SELECT') { const k0 = String(e.key || '').toLowerCase(); if (k0 == 'b') { if (paused) resume(); else pause(); return; } if (k0 == 'g' && paused) { giveUp(); return; } } }
    // 45c: H opens the card, L / C / B press the three side-game buttons (only on the start and end screens; none of them is an arcade-wide key)
    if (e.ctrlKey || e.metaKey || e.altKey || helpOpen || paused || quiz || st == 'play') return; const tg = e.target && e.target.tagName; if (tg == 'INPUT' || tg == 'TEXTAREA' || tg == 'SELECT') return; const k = String(e.key || '').toLowerCase();
    if (k == 'h') openHelp(mode == 'k' ? 2 : mode == 'm' ? 1 : mode == 't' ? 3 : 0); else if (k == 'l') { if (mbShown()) mbPress(); } else if (k == 'c') { if (cbShown()) cbPress(); } else if (k == 'b') { if (cbShown()) tbPress(); } });
  c.addEventListener('pointerdown', e => { if (helpOpen) return; if (paused) { if (mode != 'c') { const q = pt(c, e, w, h); if (q.x >= GB.x && q.x <= GB.x + GB.w && q.y >= GB.y && q.y <= GB.y + GB.h) { giveUp(); return; } } resume(); return; } if (st == 'play' && !quiz) { const q = pt(c, e, w, h); if (Math.hypot(q.x - PAUSE_AT.x, q.y - PAUSE_AT.y) <= PAUSE_AT.r + 4) { pause(); return; } }
    if (st != 'play') { const q = pt(c, e, w, h); if (cbShown() && q.x >= CB.x && q.x <= CB.x + CB.w && q.y >= CB.y && q.y <= CB.y + CB.h) { cbPress(); return; } if (cbShown() && q.x >= TB.x && q.x <= TB.x + TB.w && q.y >= TB.y && q.y <= TB.y + TB.h) { tbPress(); return; } if (q.x >= HB.x && q.x <= HB.x + HB.w && q.y >= HB.y && q.y <= HB.y + HB.h) { openHelp(mode == 'k' ? 2 : mode == 'm' ? 1 : mode == 't' ? 3 : 0); return; } if (mbShown() && q.x >= MB.x && q.x <= MB.x + MB.w && q.y >= MB.y && q.y <= MB.y + MB.h) { mbPress(); return; } } press(); });
  const scoreBall = () => { trail.length = 0; if (mode == 'k') { kLand(); return; } if (mode == 'm') { mLand(); return; } if (mode == 't') { tLand(); return; } let got = 0; for (const R of RINGS) if (Math.hypot(ball.x - R.x, ball.y - R.y) < R.r*ringScale() - 4) { got = Math.max(got, R.pts); }
    onLand(got);
    score += got; api.score(score); last = got ? '+'+got : 'Gutter!'; lastT = 1.2; A.sfx(got >= 50 ? 'win' : got ? 'coin' : 'bad'); balls--; ball = null; phase = 'aim'; pow = 0;
    if (balls <= 0) { quiz = learn2(host, api, 'OUT OF BALLS · ANSWER FOR ONE BONUS BALL', () => { quiz = false; balls = 1; }, () => { quiz = false; st = 'over'; endRun(); stat(api,'skeeBest',score,'max'); api.over(score); }); } };
  const offL = A.loop(dt => { if (paused) { padT = Math.max(0, padT - dt); draw(); return; } t += dt; lastT = Math.max(0, lastT - dt);
    if (st == 'play' && !quiz) { if (mode == 'm' && !frz) mD += dt*mSp(); const aimSp = A.D(.7, .9, 1.25) * (mode == 't' ? 1 : 1 - .08*A.U('steady'));
      if (phase == 'aim') { ang += adir*aimSp*dt; if (Math.abs(ang) > .5) { ang = Math.sign(ang)*.5; adir *= -1; } }
      if (phase == 'power') { pow += pdir*aimSp*.7*dt; if (pow > 1) { pow = 1; pdir = -1; } if (pow < 0) { pow = 0; pdir = 1; } }
      if (phase == 'roll' && ball) { ball.x += ball.vx*dt; ball.y += ball.vy*dt; ball.vy += GRAV*dt; if ((ball.x < 30 && ball.vx < 0) || (ball.x > 390 && ball.vx > 0)) ball.vx *= -1; if (!A.lowFx) { trail.push([ball.x, ball.y]); if (trail.length > 10) trail.shift(); }
        if (ball && (ball.vy > -40 || ball.y < 70)) scoreBall(); }
      // 45c: the clock of Beat the Bell. It ticks in the last ten seconds; a ball that is still rolling at zero is allowed to stop first.
      if (mode == 't' && st == 'play' && !frz) { tLeft -= dt; const s2 = Math.ceil(tLeft); if (s2 != tSec) { if (s2 < tSec && s2 <= 10 && s2 > 0) A.tone(880, .04, 'square', .03); tSec = s2; } if (tLeft <= 0) { tLeft = 0; if (phase != 'roll') tEnd(); } } }
    fxStep(dt); draw(); });
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // 38w: the snapshot gained the stopped balls and this game's counters; an old one without them loads with an empty board and zeros
  // 41j: a saved game that is waiting on the start screen is handed back as it was (it used to be dropped when the game was closed without playing);
  // a save that cannot be read is never used and never thrown away: it is handed back until a new Carnival Toss game starts. Moving Lights never saves.
  const okSnap = o => !!o && typeof o == 'object' && o.v == 1 && Number.isFinite(o.balls) && o.balls >= 0 && o.balls <= 500 && Number.isFinite(o.score) && o.score >= 0;
  const snapFn = () => mode != 'c' ? (badSnap || null) : (__skip && keep) ? keep : (st == 'play' || st == 'quiz') ? {v:1, balls, score, hund, gut, rolled, strk, marks:marks.map(m => [Math.round(m.x), Math.round(m.y), m.got])} : (badSnap || null);
  api.snap && api.snap(snapFn);
  { const R0 = api.resume; if (R0 != null && !okSnap(R0)) badSnap = R0; else if (R0 && R0.v == 1) { try { keep = JSON.parse(JSON.stringify(R0)); ({balls, score} = R0); phase = 'aim'; ball = null; api.score(score); __skip = true; st = 'ready'; resumed = true;
      const n0 = k => Math.max(0, Math.floor(+R0[k] || 0)); hund = n0('hund'); gut = n0('gut'); rolled = n0('rolled'); strk = n0('strk');
      if (Array.isArray(R0.marks)) marks = R0.marks.filter(m => Array.isArray(m) && isFinite(m[0]) && isFinite(m[1])).slice(0, 60).map(m => ({x:+m[0], y:+m[1], got:+m[2] || 0})); } catch(e) { console.error('[save] skeeball resume failed', e); } } }
  A._dbg = A._dbg || {}; A._dbg.skee = { gp: () => ({st, phase, ang, pow, balls, score, ball:ball && {x:ball.x, y:ball.y}, marks:marks.map(m => [Math.round(m.x), Math.round(m.y), m.got]), hund, gut, rolled, strk, pops:pops.map(q => q.txt), parts:parts.length, helpOpen, HB, rec:REC, recBad, look:skNow(), newSk, newBest, overT, lastPow, mode, mScore, mBalls, mHits, mD, mNew, mPrize, MB, mbNote:mbNote > 0, mbShown:mbShown(), mlOpen:mlOpen(), helpPage, keep:!!keep, bad:!!badSnap, skip:__skip, bans:[banT > 0 ? banTxt : ''].concat(banQ), ban:banT > 0 ? banTxt : '', sc:ringScale(), flI:flT > 0 ? flI : -1, shT, resumed, quiz:!!quiz, touch:TOUCH, paused, padT, kCalls, kRes, kI, kHits, kMed, kNew, kBall, call:kCall(), CB, cbShown:cbShown(), cbNote:cbNote > 0, callOpen:callOpen(), CN, CALL_NEED, CMED, PAUSE_AT, trail:trail.length, looks:SK.map(e => e.k + (skHas(e) ? 1 : 0)).join(','), tLeft, tScore, tN, tH, tNew, tRos, TB, tbNote:tbNote > 0, bellOpen:bellOpen(), BELL_NEED, BT, BT_ADD, keys:KEYS, MDS:MDS.map(e => ({k:e.k, n:e.n, rec:e.rec, lim:e.lim})), md:MDS.map(mdOf), mpts:mPts(), FEST_NEED, festOpen:festOpen(), festOn, newMd, newMdN, festNew, gave, GB, ros:ROS.map(e => e.k + (rn('tb') >= e.need ? 1 : 0)).join(','), foc:(() => { const e = document.activeElement, d = e && e.dataset ? e.dataset : {}; let fv = false; try { fv = !!(e && e.matches && e.matches(':focus-visible')); } catch(_) {} return (d.gp || (d.sk ? 'sk:'+d.sk : '')) + (fv ? '*' : ''); })()}),
    bell: () => beginBell(), giveUp: () => giveUp(), medCard: () => openHelp(4), art: {awnTo, medalTo},
    caller: () => beginCaller(), pause: () => pause(), resume: () => resume(), blur: () => onBlur(), vis: () => onVis(), reach: () => reach(), medOf: n => medOf(n),
    // the middle of the widest patch of places that score exactly pts: {pw, a, n} (n = how many of the 2091 places score it)
    aimRing: pts => { const S = spots(); let bi = -1, bj = -1, bs2 = -1, n = 0; for (let i = 0; i <= 50; i++) for (let j = 0; j <= 40; j++) { if (S[i][j] != pts) continue; n++; let k = 0; for (let di = -3; di <= 3; di++) for (let dj = -3; dj <= 3; dj++) if (S[i + di] && S[i + di][j + dj] == pts) k++; if (k > bs2) { bs2 = k; bi = i; bj = j; } } return bi < 0 ? null : {pw:bi/50, a:-.5 + bj*.025, n}; },
    help: pg => openHelp(pg), lights: () => beginLights(), back: () => backToClassic(), snapNow: () => snapFn(), light: (i, d) => lightAt(i, d), prizes: () => PRIZES.map(e => e.k + (rn('mb') >= e.need ? 1 : 0)).join(','),
    set: o => { if (o.padT != null) padT = o.padT; if (o.tLeft != null) tLeft = o.tLeft; if (o.kCalls) kCalls = o.kCalls.slice(); if (o.frz != null) frz = !!o.frz; if (o.mD != null) mD = o.mD; if (o.mBalls != null) mBalls = o.mBalls; if (o.rec) { Object.assign(REC, o.rec); saveRec(); } if (o.quiet) { md0 = MDS.map(mdOf); festOn = festNow(); bgC = null; bgM = null; } if (o.balls != null) balls = o.balls; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.ang != null) ang = o.ang; if (o.pow != null) pow = o.pow; if (o.phase) phase = o.phase; },
    // where to let go so the ball stops at (x, y): the power and the arrow angle
    aimFor: (x, y) => { const pw = (410 - y)/340, sp = launchSpeed(pw), t2 = (sp - 40)/GRAV; return {pw, a:Math.asin(clamp((x - 210)/(sp*.35*t2), -1, 1))}; },
    roll: (pw, a) => { if (st != 'play' || phase == 'roll' || quiz) return false; ang = a; pow = pw; phase = 'power'; press(); return true; } };
  return () => { offK(); offL(); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); try { delete A._dbg.skee; } catch(e) {} };
}});

// =====================================================================================================
// WORD WOODS — word search. Drag across letters to find the hidden nature words before time runs out.
// =====================================================================================================
A.register('words', { mount(host, api){
  // 40s (Games Polish, lap 1): a drawn page and sign, a centred wrapper that also holds the How to play card, own start / saved / end screens,
  // drags that snap to a straight line, first-letter-then-last-letter taps, keys for the whole game, pops and sparks, records, markers and a word
  // journal on this device, and save fixes. The word bank, page sizes, directions, the clock and every score line are the old lines.
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:460px;height:580px;margin:0 auto'; wrap.dataset.gp = 'ww-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 460, 580); c.style.touchAction = 'none';
  const INK = '#2B2A26', PAPER = '#FBF7EE', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), TAP = TOUCH ? 'Tap' : 'Click';
  const BANK = ['FOX','OWL','BEAR','DEER','MOOSE','TROUT','EAGLE','HAWK','PINE','ASPEN','RIVER','LAKE','STONE','MOSS','FERN','ACORN','CEDAR','CLOUD','STORM','RAIN','SNOW','FROG','TOAD','WOLF','ELK','BISON','OTTER','BEAVER','MAPLE','BIRCH','PEAK','TRAIL','CAMP','TENT','STAR','MOON','COMET','ROBIN','WREN','HERON','SAGE','CACTUS','LIZARD','SNAKE','BADGER','SKUNK','RACCOON','CANYON','MEADOW','GLACIER','BOULDER','CRYSTAL','SPRUCE','LUPINE','COYOTE','MARMOT','PIKA','FALCON','SALMON','BEETLE','SPIDER','MAGPIE'];
  let st = 'ready', N, grid, words, found, sel = null, score = 0, round = 1, timeLeft = 0, t = 0, quiz = false;
  let resumed = false, badSnap = null, overT = 0, nextT = 0, tMax = 1, wf = 0, anchor = null, kb = false, cx = 0, cy = 0, pops = [], parts = [], bq = [], ban = null, wrongL = null, shake = 0, helpOpen = false, helpEl = null, newSk = '', saidBest = false, best0 = 0, newBest = false, askNew = 0, msg = '', msgT = 0, lastSec = 99, bgC = null, calm = false, cw = 0, cp = 0, peek = false, lockT = 0, paused = false, padT = 0, trail = false, tT = 0, tV = 0, tDone = 0, tHints = 0, hl = 0, tWon = false, tNew = false, tSk = '', lockM = '', helpPage = 0;
  let hunt = false, hTheme = 0, hHints = 0, hRev = {}, mkTry = 0, kbFoc = false, focId = '';   // 44v
  // 48m (Games Polish, lap 5): the DAILY PAGE. One page of 8 words on a 9 by 9 board, laid out from the device's date by a seeded generator, so it is
  // the same all day on every device with that date and on every difficulty (across, down, slanted; never backwards). A stopwatch, no hints: one star
  // for finishing, two for 3:00 or less, three for 1:30 or less. It opens after 1 finished hidden list, calls no score, over, stat or edu hook, pays
  // nothing and is never the saved game. Records in wl-words-rec: dd (day of the last finished page, yyyymmdd), ds and db (that day's stars and best
  // time; they start again with the next day's page), and the totals dg (days done), dt (stars in all), d3 (three-star days), dn (pages finished),
  // dw (words found), dh (best time ever). Also: a line in the bottom strip is not said twice, and the best score is banked at every word.
  let day = false, dKey = 0, dStars = 0, dNewS = 0, dayFix = 0;
  const DAY_NEED = 1, DN = 8, DSTAR = [1800, 900], dayOpen = () => rn('hg') >= DAY_NEED, dStarOf = v => v <= DSTAR[1] ? 3 : v <= DSTAR[0] ? 2 : 1;
  const dayNo = () => { if (dayFix) return dayFix; const d = new Date(); return d.getFullYear()*10000 + (d.getMonth() + 1)*100 + d.getDate(); };
  const dToday = () => rn('dd') == dayNo() ? {s:Math.min(3, rn('ds')), b:rn('db')} : {s:0, b:0};
  const dayPlan = key => { let sd = key >>> 0; const rnd = () => { sd = (sd + 0x6D2B79F5) >>> 0; let z = sd; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0)/4294967296; }; for (let i = 0; i < 5; i++) rnd();
    const n = 9, gr = Array.from({length:n}, () => Array(n).fill('')), ws = [], DD = [[1,0],[0,1],[1,1],[1,-1]], pool = BANK.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd()*(i + 1)), x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
    for (const wd of pool) { if (ws.length >= DN) break; for (let tries = 0; tries < 120; tries++) { const dd = DD[Math.floor(rnd()*4)], dx = dd[0], dy = dd[1], x0 = Math.floor(rnd()*n), y0 = Math.floor(rnd()*n), x1 = x0 + dx*(wd.length-1), y1 = y0 + dy*(wd.length-1); if (x1 < 0 || x1 >= n || y1 < 0 || y1 >= n) continue;
        let ok = true; for (let i = 0; i < wd.length; i++) { const ch = gr[y0+dy*i][x0+dx*i]; if (ch && ch != wd[i]) { ok = false; break; } } if (!ok) continue; for (let i = 0; i < wd.length; i++) gr[y0+dy*i][x0+dx*i] = wd[i]; ws.push({wd, x0, y0, dx, dy}); break; } }
    const AB = 'ABCDEFGHIJKLMNOPRSTUWY'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!gr[y][x]) gr[y][x] = AB[Math.floor(rnd()*AB.length)]; return {n, grid:gr, words:ws}; };
  const CALM_NEED = 3, calmOpen = () => rn('rc') >= CALM_NEED;   // the Quiet walk: no clock, no points, pays nothing, never the saved game; opens after 3 cleared pages
  // 42u (Games Polish, lap 2): a pause that hides the page (round button, leaving the window), and the CLUE TRAIL: the sign gives one clue at a time,
  // 12 clues on two pages against a stopwatch, hints cost seconds. It opens after 3 finished timed games, calls no score, over, stat or edu hook,
  // pays nothing and is never the saved game. Own records in wl-words-rec (tb, tg, tn, tw). 3 finished trails earn the Lantern marker.
  const TN = 12, TRAIL_NEED = 3, LANT_NEED = 3, trailOpen = () => rn('g') >= TRAIL_NEED, side = () => calm || trail || hunt || day;
  // 44v (Games Polish, lap 3): the HIDDEN LIST. The sign names a theme, not the words: six words of that theme hide in the letters. A stopwatch, a best
  // time for each theme (hb0..hb4), a hint costs seconds. It opens after 1 finished clue trail, calls no score, over, stat or edu hook, pays nothing and is
  // never the saved game. One finished hunt in every theme earns the Fern marker. Keys on the screens (H, Q, C, L) and Tab inside the card.
  const HN = 6, HUNT_NEED = 1, huntOpen = () => rn('tg') >= HUNT_NEED;
  const TH = [{n:'Mammals', w:['FOX','BEAR','DEER','MOOSE','WOLF','ELK','BISON','OTTER','BEAVER','BADGER','SKUNK','RACCOON','COYOTE','MARMOT','PIKA']}, {n:'Birds', w:['OWL','EAGLE','HAWK','ROBIN','WREN','HERON','FALCON','MAGPIE']}, {n:'Trees and plants', w:['PINE','ASPEN','MOSS','FERN','CEDAR','MAPLE','BIRCH','SAGE','CACTUS','SPRUCE','LUPINE']}, {n:'Sky and weather', w:['CLOUD','STORM','RAIN','SNOW','STAR','MOON','COMET']}, {n:'Land and water', w:['RIVER','LAKE','STONE','PEAK','CANYON','MEADOW','GLACIER','BOULDER']}];
  const fernOK = () => TH.every((x, i) => rn('hb' + i) > 0), D8 = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  // true when the filler letters spell a word of the theme that is not one of the six (it would look like a find that does not count)
  const stray = () => { for (const wd of TH[hTheme].w) { if (words.some(q => q.wd == wd)) continue; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [dx, dy] of D8) { let k = 0; while (k < wd.length && (grid[y + dy*k] || [])[x + dx*k] == wd[k]) k++; if (k == wd.length) return true; } } return false; };
  const CLUE = {FOX:'A small wild member of the dog family with a bushy tail.',OWL:'A bird that hunts at night and can turn its head far around.',BEAR:'A big furry animal. Many kinds sleep in a den through the winter.',DEER:'A hoofed animal of the woods. The males grow new antlers every year.',MOOSE:'The largest member of the deer family.',TROUT:'A freshwater fish that likes cold, clear streams and lakes.',EAGLE:'A very large bird of prey with a hooked beak and sharp eyes.',HAWK:'A bird of prey that is mostly smaller than an eagle.',PINE:'An evergreen tree with long needles and woody cones.',ASPEN:'A tree with pale bark and leaves that tremble in the wind.',RIVER:'A large stream of water that flows to a lake or the sea.',LAKE:'A large body of water with land all around it.',STONE:'A small piece of rock.',MOSS:'A soft green plant with no flowers that grows in damp, shady places.',FERN:'A plant with feathery fronds that makes spores, not seeds.',ACORN:'The nut of an oak tree.',CEDAR:'An evergreen tree with sweet-smelling wood.',CLOUD:'Tiny drops of water or ice floating together in the sky.',STORM:'Rough weather with strong wind and often rain, thunder or snow.',RAIN:'Drops of water that fall from the sky.',SNOW:'Ice crystals that fall from the sky as white flakes.',FROG:'An amphibian with smooth, wet skin and strong legs for jumping.',TOAD:'An amphibian with dry, bumpy skin and short legs.',WOLF:'A wild member of the dog family that lives and hunts in a pack.',ELK:'A large deer of North America. The males bugle in autumn.',BISON:'The largest land animal of North America, with a shaggy coat and a hump.',OTTER:'A playful swimming mammal with thick fur and webbed feet.',BEAVER:'A rodent that cuts down trees with its teeth and builds dams.',MAPLE:'A tree whose sap can be boiled into syrup.',BIRCH:'A tree with thin bark that peels like paper.',PEAK:'The pointed top of a mountain.',TRAIL:'A path through the woods or the hills.',CAMP:'A place where people sleep outdoors for a while.',TENT:'A shelter of cloth held up by poles.',STAR:'A huge ball of hot, glowing gas far out in space. The Sun is one.',MOON:'It circles the Earth about once a month.',COMET:'A ball of ice and dust that grows a tail near the Sun.',ROBIN:'A songbird with a red or orange breast.',WREN:'A very small brown songbird with a loud song.',HERON:'A tall wading bird with long legs and a long neck that catches fish.',SAGE:'A grey-green plant with a strong smell.',CACTUS:'A desert plant with spines that stores water in its stem.',LIZARD:'A scaly reptile. Most kinds have four legs and a long tail.',SNAKE:'A reptile with no legs.',BADGER:'A strong digger with short legs and a striped face.',SKUNK:'A black and white animal that sprays a strong smell to defend itself.',RACCOON:'An animal with a black mask on its face and rings on its tail.',CANYON:'A deep valley with steep sides, often cut by a river.',MEADOW:'An open field of grass and wildflowers.',GLACIER:'A huge body of ice that moves very slowly.',BOULDER:'A very large rock.',CRYSTAL:'A solid with flat faces and a regular shape, like quartz or salt.',SPRUCE:'An evergreen tree with short, sharp needles and hanging cones.',LUPINE:'A wildflower with tall spikes of flowers, often blue or purple.',COYOTE:'A wild dog of North America, smaller than a wolf, known for its yips and howls.',MARMOT:'A large ground squirrel of the mountains that whistles at danger.',PIKA:'A small relative of rabbits with round ears that lives among mountain rocks.',FALCON:'A bird of prey with pointed wings. One kind is the fastest animal in a dive.',SALMON:'A fish that swims from the sea up rivers to lay its eggs.',BEETLE:'An insect with hard wing cases.',SPIDER:'It has eight legs, and many kinds spin webs.',MAGPIE:'A black and white bird with a long tail, in the crow family.'};
  const fmtT = v => { v = Math.max(0, Math.round(v)); const m = Math.floor(v/600), s = Math.floor(v/10) % 60; return m + ':' + (s < 10 ? '0' : '') + s + '.' + (v % 10); };
  const curW = () => trail && words && found ? words.find(x => !found.includes(x.wd)) || null : null;
  // records live on this device only (like wl-pipes-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-words-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  let medSeen = null, pkSeen = REC.pk, gotMed = 0, ribNew = false;
  // a medal or the Ribbon that a record has just earned: said once, the Ribbon is put on
  const medSync = () => { if (!medSeen || A.immortal) { pkSeen = REC.pk; return; } const p0 = medSeen.reduce((n, v) => n + v, 0); MED.forEach((m, i) => { const lv = mLv(i); if (lv <= medSeen[i]) return; medSeen[i] = lv; A.tone(784,.1,'triangle',.05,.3); A.tone(1047,.14,'triangle',.05,.44);
      if (st != 'ready' && i == gameI()) { gotMed = lv; if (st == 'play') later(MN[lv].toUpperCase() + ' MEDAL: ' + m.n.toUpperCase(), 2.2); } });
    if (p0 < RIB_NEED && mPts() >= RIB_NEED) { if (REC.pk === pkSeen) REC.pk = 'ribbon';   /* a marker earned in the same moment (Fern, Lantern, Gold Star) stays on; the Ribbon waits on the Medals page */ ribNew = true; if (st == 'play') later('NEW MARKER: RIBBON'); } pkSeen = REC.pk; };
  const saveRec = () => { if (recBad) return; medSync(); try { localStorage.setItem('wl-words-rec', JSON.stringify(REC)); } catch(e) {} };
  const inc = (k, n) => { REC[k] = rn(k) + (n == null ? 1 : n); };
  const jr = () => Array.isArray(REC.j) ? REC.j.filter((x, i, a) => typeof x == 'string' && BANK.includes(x) && a.indexOf(x) == i) : [];   // the word journal: every different word ever found
  // 46i (Games Polish, lap 4): MEDALS. Bronze, silver and gold for the four games, worked out each time from records that already exist (bs, qp, tb,
  // hb0..hb4), so old bests count and no medal is stored. Bronze 1, silver 2, gold 3 medal points; 6 points earn the Ribbon marker (pk may be 'ribbon').
  // Medals pay no points and no tickets. B pauses a game with a clock or a stopwatch (Space and Enter mark letters, P is the arcade's).
  const RIB_NEED = 6, HGOLD = 1200, MN = ['', 'Bronze', 'Silver', 'Gold'], MC = ['', '#C98B5A', '#C9CCD1', '#F2C230'];
  const MED = [{n:'Timed game', lim:[1500, 4000, 8000], v:() => rn('bs')}, {n:'Quiet walk', lim:[2, 6, 15], v:() => rn('qp')}, {n:'Clue trail', lim:[4800, 3000, 1800], low:1, v:() => rn('tb')}, {n:'Hidden list', lim:[1, TH.length, TH.length], v:() => TH.filter((x, i) => rn('hb' + i) > 0).length}];
  const mLv = i => { const m = MED[i], v = m.v(); if (i == 3) return v >= TH.length ? (TH.every((x, k) => rn('hb' + k) <= HGOLD) ? 3 : 2) : v >= 1 ? 1 : 0; if (m.low) return !v ? 0 : v <= m.lim[2] ? 3 : v <= m.lim[1] ? 2 : v <= m.lim[0] ? 1 : 0; return v >= m.lim[2] ? 3 : v >= m.lim[1] ? 2 : v >= m.lim[0] ? 1 : 0; };
  const mPts = () => MED.reduce((n, m, i) => n + mLv(i), 0), gameI = () => hunt ? 3 : trail ? 2 : calm ? 1 : 0;
  const mNext = i => { const lv = mLv(i); if (lv >= 3) return 'Gold medal held.'; const nm = 'Next: ' + MN[lv + 1] + ' medal ', L = MED[i].lim[lv];
    return nm + (i == 0 ? 'at ' + A.fmt(L) + ' points.' : i == 1 ? 'at ' + L + ' cleared pages in all.' : i == 2 ? 'for a trail in ' + fmtT(L).slice(0, -2) + ' or less.' : lv == 0 ? 'for one finished theme.' : lv == 1 ? 'for a hunt in every theme.' : 'for every theme in ' + fmtT(HGOLD).slice(0, -2) + ' or less.'); };
  const SK = [{k:'leaf',n:'Leaf Green',need:0,c:'#BFE3A8'},{k:'berry',n:'Berry',need:40,c:'#F2B8B0'},{k:'lake',n:'Lake Blue',need:150,c:'#B5D8EA'},{k:'gold',n:'Gold Star',need:400,c:'#F6DC8A'},{k:'lantern',n:'Lantern',need:LANT_NEED,m:1,c:'#F5C48A'},{k:'fern',n:'Fern',need:TH.length,m:2,c:'#CFE5B8'},{k:'ribbon',n:'Ribbon',need:RIB_NEED,m:3,c:'#EDB1A6'}];
  const has = s => s.m == 3 ? mPts() >= s.need : s.m == 2 ? fernOK() : s.m ? rn('tg') >= s.need : rn('w') >= s.need;   /* the Lantern is earned by finished clue trails */   // markers, earned by words found in all
  medSeen = MED.map((m, i) => mLv(i));
  const skNow = () => { const s = SK.find(x => x.k == REC.pk); return s && has(s) ? s : SK[0]; };
  const say = (s2, tt) => { msg = s2; msgT = tt || 2.2; }, later = (s2, tt) => { if ((ban && ban.txt == s2) || bq.some(b => b[0] == s2)) return;   /* 48m: a line that is showing or waiting is not said twice */ bq.push([s2, tt || 1.8]); if (bq.length > 5) bq.shift(); };   /* 46i: room for a medal line beside the page, best score and marker lines */
  const pop = (x, y, txt, col) => { pops.push({x, y, txt, col:col || PAPER, life:1.1}); if (pops.length > 8) pops.shift(); };
  const burst = (x, y, col, n) => { if (A.lowFx) return; for (let i = 0; i < (n || 6); i++) { const a = Math.random()*Math.PI*2, v = 30 + Math.random()*90; parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 40, t:.55, c:col}); } if (parts.length > 110) parts.splice(0, parts.length - 110); };
  const bank = () => { if (A.immortal) return; if (round > rn('br')) REC.br = round; const old = rn('bs'); if (score > old) { if (best0 > 0 && score > best0 && !saidBest) { saidBest = true; newBest = true; later('NEW BEST SCORE: your old best was ' + A.fmt(best0)); } REC.bs = score; } saveRec(); };
  const DIRS = () => A.D([[1,0],[0,1]], [[1,0],[0,1],[1,1]], [[1,0],[0,1],[1,1],[-1,0],[0,-1],[1,-1]]);
  const make = () => { N = A.D(8,9,10); const count = hunt ? HN : trail ? 6 : A.D(5,6,8); grid = Array.from({length:N}, () => Array(N).fill('')); words = []; found = [];
    const pool = shuffle((hunt ? TH[hTheme].w : BANK).filter(x => x.length <= N)); for (const wd of pool) { if (words.length >= count) break; for (let tries = 0; tries < 80; tries++) { const [dx, dy] = DIRS()[Math.floor(Math.random()*DIRS().length)], x0 = Math.floor(Math.random()*N), y0 = Math.floor(Math.random()*N), x1 = x0 + dx*(wd.length-1), y1 = y0 + dy*(wd.length-1);
        if (x1 < 0 || x1 >= N || y1 < 0 || y1 >= N) continue; let ok = true; for (let i = 0; i < wd.length; i++) { const ch = grid[y0+dy*i][x0+dx*i]; if (ch && ch != wd[i]) { ok = false; break; } } if (!ok) continue;
        for (let i = 0; i < wd.length; i++) grid[y0+dy*i][x0+dx*i] = wd[i]; words.push({wd, x0, y0, dx, dy}); break; } }
    const AB = 'ABCDEFGHIJKLMNOPRSTUWY', base = grid.map(r => r.slice()), fill = () => { grid = base.map(r => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!grid[y][x]) grid[y][x] = AB[Math.floor(Math.random()*AB.length)]; }; fill();
    if (hunt) { if (words.length < HN && mkTry++ < 8) { make(); return; } for (let i = 0; i < 30 && stray(); i++) fill(); if (stray() && mkTry++ < 8) { make(); return; } mkTry = 0; }   /* 44v */
    timeLeft = A.D(150, 120, 100) + 10*A.U('time'); tMax = timeLeft; anchor = null; sel = null; wrongL = null; cx = Math.min(cx, N - 1); cy = Math.min(cy, N - 1); lastSec = 99; hl = 0; };
  const S = () => Math.floor(Math.min(w - 20, 420) / N), OX = () => (w - S()*N)/2, OY = 54;
  const inG = q => q.x >= 0 && q.y >= 0 && q.x < N && q.y < N;
  const cellAt = q => ({x: Math.floor((q.x - OX())/S()), y: Math.floor((q.y - OY)/S())});
  const mid = q => [OX() + (q.x + .5)*S(), OY + (q.y + .5)*S()];
  const line = (a, b) => { const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y), len = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)); if (!(dx == 0 || dy == 0 || Math.abs(b.x - a.x) == Math.abs(b.y - a.y))) return null; const out = []; for (let i = 0; i <= len; i++) out.push({x:a.x+dx*i, y:a.y+dy*i}); return out; };
  // a drag follows the straight line (across, down or slanted) nearest to the finger, so a shaky drag still marks a word
  const snapTo = (a, q) => { const fx = (q.x - OX())/S() - .5 - a.x, fy = (q.y - OY)/S() - .5 - a.y; if (Math.abs(fx) < .5 && Math.abs(fy) < .5) return {x:a.x, y:a.y};
    const o = (Math.round(Math.atan2(fy, fx)/(Math.PI/4)) + 8) % 8, ux = [1,1,0,-1,-1,-1,0,1][o], uy = [0,1,1,1,0,-1,-1,-1][o]; let len = Math.round(ux && uy ? (Math.abs(fx) + Math.abs(fy))/2 : Math.max(Math.abs(fx), Math.abs(fy)));
    while (len > 0 && !inG({x:a.x + ux*len, y:a.y + uy*len})) len--; return {x:a.x + ux*len, y:a.y + uy*len}; };
  const miss = (a, b, why) => { A.tone(180,.05,'square',.03); const [x1, y1] = mid(a), [x2, y2] = mid(b); wrongL = {x1, y1, x2, y2, t:.45}; if (!A.lowFx) shake = .18; if (why) say(why); };
  const hit = L => { const s1 = L.map(p => (grid[p.y]||[])[p.x] || '').join(''), s2 = s1.split('').reverse().join('');
    const wd = words.find(x => !found.includes(x.wd) && (x.wd == s1 || x.wd == s2)); if (!wd) { miss(L[0], L[L.length-1], found.includes(s1) || found.includes(s2) ? 'You already found that one.' : ''); return false; }
    if (trail && wd != curW()) { miss(L[0], L[L.length-1], 'That is ' + wd.wd + '. This clue asks for another word.'); return false; }
    { const p0 = wd.wd == s1 ? L[0] : L[L.length-1], p1 = wd.wd == s1 ? L[L.length-1] : L[0]; wd.x0 = p0.x; wd.y0 = p0.y; wd.dx = Math.sign(p1.x - p0.x); wd.dy = Math.sign(p1.y - p0.y); }   // the mark goes where the word was really found
    if (trail) { found.push(wd.wd); tDone++; hl = 0; A.sfx('coin'); A.tone(520 + found.length*60, .07, 'triangle', .04, .05); const [mx, my] = mid(L[Math.floor(L.length/2)]); pop(mx, my - S()*.5, 'Found!'); for (const p of L) { const [px, py] = mid(p); burst(px, py, skNow().c, 4); }
      if (!A.immortal) { inc('tw'); const j = jr(); if (!j.includes(wd.wd)) { j.push(wd.wd); REC.j = j; if (j.length == BANK.length) later('WORD JOURNAL FULL: ALL ' + BANK.length + ' WORDS'); } saveRec(); }
      if (tDone >= TN) endTrail(true); else if (found.length == words.length) { A.sfx('win'); later('PAGE CLEARED: ' + (TN - tDone) + ' CLUES TO GO'); round++; nextT = .9; } return true; }
    if (hunt) { found.push(wd.wd); A.sfx('coin'); A.tone(520 + found.length*60, .07, 'triangle', .04, .05); const [mx, my] = mid(L[Math.floor(L.length/2)]); pop(mx, my - S()*.5, 'Found!'); for (const p of L) { const [px, py] = mid(p); burst(px, py, skNow().c, 4); }
      if (!A.immortal) { inc('hw'); const j = jr(); if (!j.includes(wd.wd)) { j.push(wd.wd); REC.j = j; if (j.length == BANK.length) later('WORD JOURNAL FULL: ALL ' + BANK.length + ' WORDS'); } saveRec(); }
      if (found.length == words.length) endHunt(true); else say(found.length + ' of ' + words.length + ' found.', 1.6); return true; }
    if (day) { found.push(wd.wd); A.sfx('coin'); A.tone(520 + found.length*60, .07, 'triangle', .04, .05); const [mx, my] = mid(L[Math.floor(L.length/2)]); pop(mx, my - S()*.5, 'Found!'); for (const p of L) { const [px, py] = mid(p); burst(px, py, skNow().c, 4); }
      if (!A.immortal) { inc('dw'); const j = jr(); if (!j.includes(wd.wd)) { j.push(wd.wd); REC.j = j; if (j.length == BANK.length) later('WORD JOURNAL FULL: ALL ' + BANK.length + ' WORDS'); } saveRec(); }
      if (found.length == words.length) endDay(true); else say(found.length + ' of ' + words.length + ' found.', 1.6); return true; }
    if (calm) { found.push(wd.wd); cw++; A.sfx('coin'); A.tone(520 + found.length*60, .07, 'triangle', .04, .05); const [mx, my] = mid(L[Math.floor(L.length/2)]); pop(mx, my - S()*.5, 'Found!'); for (const p of L) { const [px, py] = mid(p); burst(px, py, skNow().c, 4); }
      if (!A.immortal) { inc('qw'); const j = jr(); if (!j.includes(wd.wd)) { j.push(wd.wd); REC.j = j; if (j.length == BANK.length) later('WORD JOURNAL FULL: ALL ' + BANK.length + ' WORDS'); } }
      if (found.length == words.length) { cp++; if (!A.immortal) inc('qp'); A.sfx('win'); later('PAGE CLEARED'); round++; nextT = .9; } if (!A.immortal) saveRec(); return true; }
    found.push(wd.wd); wf++; const gain = wd.wd.length*20 + Math.floor(timeLeft); score += gain; api.score(score); A.sfx('coin'); A.tone(520 + found.length*60, .07, 'triangle', .04, .05);
    const [mx, my] = mid(L[Math.floor(L.length/2)]); pop(mx, my - S()*.5, '+' + A.fmt(gain)); for (const p of L) { const [px, py] = mid(p); burst(px, py, skNow().c, 4); }
    if (!A.immortal) { const was = rn('w'); inc('w'); const j = jr(); if (!j.includes(wd.wd)) { j.push(wd.wd); REC.j = j; if (j.length == BANK.length) later('WORD JOURNAL FULL: ALL ' + BANK.length + ' WORDS'); }
      const ne = SK.filter(s2 => !s2.m && s2.need > was && s2.need <= was + 1).pop(); if (ne) { REC.pk = ne.k; newSk = ne.n; later('NEW MARKER: ' + ne.n.toUpperCase()); A.tone(784,.1,'triangle',.05,.15); } bank();   /* 48m: the best score is banked at every word (was: at a cleared page), so a medal is said the moment it is earned */ }
    if (found.length == words.length) { const bonus = 300 * round; score += bonus; api.score(score); A.sfx('win'); later('PAGE ' + round + ' CLEARED: +' + A.fmt(bonus)); round++; nextT = .9; if (!A.immortal) inc('rc'); bank(); }
    return true; };
  const endGame = () => { quiz = false; st = 'over'; overT = .7; sel = null; anchor = null; A.sfx('over'); if (!A.immortal) inc('g'); bank(); stat(api,'wordsFound',found.length,'add'); api.over(score); };
  const endTrail = won => { st = 'over'; overT = .7; sel = null; anchor = null; nextT = 0; paused = false; tWon = !!won; tNew = false; tSk = ''; tV = Math.max(1, Math.round(tT*10));
    if (!won) { A.sfx('blip'); return; } A.sfx('win'); A.tone(660,.1,'triangle',.05,.12); A.tone(880,.14,'triangle',.05,.26); for (let i = 0; i < 5; i++) burst(60 + i*85, 190 + (i % 2)*70, '#F5C48A', 8);
    if (!A.immortal) { const old = rn('tb'), hadL = has(SK[4]); if (!old || tV < old) { REC.tb = tV; tNew = old > 0; } inc('tg'); if (!tHints) inc('tn'); if (!hadL && has(SK[4])) { REC.pk = 'lantern'; tSk = 'Lantern'; } saveRec(); } };
  const endHunt = won => { st = 'over'; overT = .7; sel = null; anchor = null; nextT = 0; paused = false; tWon = !!won; tNew = false; tSk = ''; tV = Math.max(1, Math.round(tT*10));
    if (!won) { A.sfx('blip'); return; } A.sfx('win'); A.tone(660,.1,'triangle',.05,.12); A.tone(990,.14,'triangle',.05,.26); for (let i = 0; i < 5; i++) burst(60 + i*85, 190 + (i % 2)*70, '#CFE5B8', 8);
    if (!A.immortal) { const k = 'hb' + hTheme, old = rn(k), hadF = fernOK(); if (!old || tV < old) { REC[k] = tV; tNew = old > 0; } inc('hg'); if (!hadF && fernOK()) { REC.pk = 'fern'; tSk = 'Fern'; } saveRec(); } };
  const endDay = won => { st = 'over'; overT = .7; sel = null; anchor = null; nextT = 0; paused = false; tWon = !!won; tNew = false; tSk = ''; dNewS = 0; tV = Math.max(1, Math.round(tT*10)); dStars = won ? dStarOf(tV) : 0;
    if (!won) { A.sfx('blip'); return; } A.sfx('win'); A.tone(660,.1,'triangle',.05,.12); A.tone(1047,.14,'triangle',.05,.26); if (dStars == 3) A.tone(1319,.16,'triangle',.05,.42); for (let i = 0; i < 5; i++) burst(60 + i*85, 190 + (i % 2)*70, '#F9BF01', 8);
    if (!A.immortal && !recBad) { if (rn('dd') != dKey) { if (dKey > rn('dd')) inc('dg'); REC.dd = dKey; REC.ds = 0; REC.db = 0; } const s0 = Math.min(3, rn('ds')), b0 = rn('db'); if (dStars > s0) { dNewS = dStars - s0; inc('dt', dNewS); if (dStars == 3) inc('d3'); REC.ds = dStars; }
      if (!b0 || tV < b0) { REC.db = tV; tNew = b0 > 0; } if (!rn('dh') || tV < rn('dh')) REC.dh = tV; inc('dn'); saveRec(); } };
  const hintW = () => hunt && words ? words.find(x => !found.includes(x.wd) && !hRev[x.wd]) || null : null;
  const pause = () => { if (st != 'play' || calm || quiz || paused || helpOpen) return; paused = true; padT = .35; sel = null; anchor = null; A.tone(330,.05,'triangle',.03); };
  const resume = () => { if (!paused || padT > 0) return false; paused = false; A.sfx('blip'); return true; };
  const hint = () => { if (hunt) { const x = st == 'play' && !paused ? hintW() : null; if (!x) return; hRev[x.wd] = 1; hHints++; tT += 10; A.tone(440,.06,'triangle',.04); say('A first letter is on the sign: 10 seconds added.', 2.6); return; } if (!trail || st != 'play' || paused || nextT > 0 || hl >= 2 || !curW()) return; hl++; tHints++; tT += hl == 1 ? 10 : 20; A.tone(440,.06,'triangle',.04); say(hl == 1 ? 'The first letter has a gold ring: 10 seconds added.' : 'The word is on the sign now: 20 seconds added.', 2.6); };
  const endCalm = () => { if (!side() || st != 'play') return; if (day) { endDay(false); return; } if (hunt) { endHunt(false); return; } if (trail) { endTrail(false); return; } st = 'over'; overT = .7; sel = null; anchor = null; nextT = 0; A.sfx('blip'); saveRec(); };
  const go = (cm, tr, hn, dy) => { if (helpOpen || overT > 0 || quiz) return false; if (cm == null && tr == null && hn == null && dy == null) { cm = st == 'over' && calm; tr = st == 'over' && trail; hn = st == 'over' && hunt ? hTheme : null; dy = st == 'over' && day; } if (resumed) { resumed = false; calm = false; trail = false; hunt = false; day = false; } else { hunt = typeof hn == 'number' && !!TH[hn] && huntOpen(); if (hunt) hTheme = hn; hHints = 0; hRev = {}; mkTry = 0; day = !hunt && !!dy && dayOpen(); trail = !hunt && !day && !!tr && trailOpen(); calm = !hunt && !trail && !day && !!cm && calmOpen(); score = 0; round = 1; wf = 0; cw = 0; cp = 0; tT = 0; tV = 0; tDone = 0; tHints = 0; tWon = false; tNew = false; tSk = ''; dStars = 0; dNewS = 0; make(); if (day) { dKey = dayNo(); const pl = dayPlan(dKey); N = pl.n; grid = pl.grid; words = pl.words; found = []; cx = Math.min(cx, N - 1); cy = Math.min(cy, N - 1); } if (!side()) api.score(0); }
    st = 'play'; paused = false; peek = false; lockT = 0; if (!side()) badSnap = null; pops = []; parts = []; bq.length = 0; ban = null; gotMed = 0; ribNew = false; newSk = ''; saidBest = false; newBest = false; best0 = rn('bs'); nextT = 0; askNew = 0; msgT = 0; sel = null; anchor = null; A.sfx('blip'); if (day) later('THREE STARS: ' + fmtT(DSTAR[1]).slice(0, -2) + ' OR LESS', 2.2); return true; };
  const btns = () => { if (st == 'play') return []; const a = resumed ? [['new', askNew > 0 ? (TOUCH ? 'Sure? Tap again' : 'Sure? Again') : 'New game' + (TOUCH ? '' : ' (N)')], ['help', 'How to play']] : st == 'over' && peek ? [] : [...(st == 'over' ? [['see', 'See the page']] : []), side() && st == 'over' ? ['timed', 'Timed game'] : ['calm', 'Quiet walk'], ['help', 'How to play']];
    const bw = a.length == 3 ? 140 : 160, gap = 10, x0 = (w - (a.length*bw + (a.length-1)*gap))/2; const out = a.map(([k, tx], i) => ({k, tx, x:x0 + i*(bw+gap), y:h/2 + 84, w:bw, h:38}));
    if (!resumed && a.length) { const k2 = trail && st == 'over' ? ['calm', 'Quiet walk'] : ['trail', 'Clue trail']; [k2, ['hunt', 'Hidden list']].forEach((b2, i) => out.push({k:b2[0], tx:b2[1], x:(w - 330)/2 + i*170, y:h/2 + 130, w:160, h:38})); out.push({k:'day', tx:'Daily page', x:(w - 160)/2, y:h/2 + 176, w:160, h:38});   /* 48m: the third row */ }
    if (!TOUCH) for (const b2 of out) { const kk = {help:'H', calm:'Q', trail:'C', hunt:'L', day:'D'}[b2.k]; if (kk) b2.tx += ' (' + kk + ')'; }   /* 44v: every button names its key */   /* 42u: the second row */ return out; };
  const press = k => { if (k == 'help') { openHelp(); return; } if (k == 'hunt') { if (overT <= 0) openHelp(2); return; } if (overT > 0) return;
    if (k == 'day') { if (dayOpen()) go(false, false, null, true); else openHelp(4); return; }
    if (k == 'see') { if (st == 'over') { peek = true; A.sfx('blip'); } return; } if (k == 'timed') { go(false); return; }
    if (k == 'calm') { if (calmOpen()) go(true); else { lockT = 3; lockM = 'A quiet walk opens after ' + CALM_NEED + ' cleared pages. You have ' + rn('rc') + '.'; A.tone(300,.05,'triangle',.04); } return; }
    if (k == 'trail') { if (trailOpen()) go(false, true); else { lockT = 3; lockM = 'The clue trail opens after ' + TRAIL_NEED + ' finished timed games. You have ' + rn('g') + '.'; A.tone(300,.05,'triangle',.04); } return; }
    if (k == 'new') { if (!resumed) return; if (askNew > 0) { askNew = 0; badSnap = mkSnap(); resumed = false; A.sfx('blip'); } else { askNew = 3; A.tone(300,.05,'triangle',.04); } } };
  const setAnchor = q => { anchor = {x:q.x, y:q.y}; A.tone(520,.03,'triangle',.03); };
  const offK = A.keys(e => { if (helpOpen) return false; if (e.ctrlKey || e.metaKey || e.altKey) return false; const k = e.key.length == 1 ? e.key.toLowerCase() : e.key;
    if (paused) { if ((k == ' ' || k == 'Enter' || k == 'b') && !e.repeat) resume(); return; }
    if (st != 'play') { if ((k == ' ' || k == 'Enter') && !e.repeat) go(); else if (k == 'n' && !e.repeat) press('new'); else if (!e.repeat && overT <= 0) { const kk = {h:'help', q:'calm', c:'trail', l:'hunt', d:'day'}[k]; if (kk == 'help' || kk && btns().some(b => b.k == kk)) press(kk); }   /* 44v: the screens' own keys */ return; }
    if (quiz) return false; if (k == 'b') { if (!e.repeat) pause(); return; }   /* 46i: a pause for the keyboard */ if (k == 'f' && side() && !e.repeat) { endCalm(); return; } if (k == 'h' && (trail || hunt)) { if (!e.repeat) hint(); return; } if (nextT > 0) return;
    const mv = {ArrowLeft:[-1,0], a:[-1,0], ArrowRight:[1,0], d:[1,0], ArrowUp:[0,-1], w:[0,-1], ArrowDown:[0,1], s:[0,1]}[k];
    if (mv) { if (kb) { cx = Math.max(0, Math.min(N - 1, cx + mv[0])); cy = Math.max(0, Math.min(N - 1, cy + mv[1])); } kb = true; return; }
    if ((k == ' ' || k == 'Enter') && !e.repeat) { kb = true; const q = {x:cx, y:cy}; if (!anchor) setAnchor(q); else if (anchor.x == cx && anchor.y == cy) anchor = null; else { const a0 = anchor, L = line(a0, q); anchor = null; if (L) hit(L); else miss(a0, q, 'A word runs in a straight line.'); } } });
  const pd = e => { if (helpOpen) return; if (paused) { resume(); return; } const q = pt(c, e, w, h);
    if (st != 'play') { const b = btns().find(b2 => q.x >= b2.x && q.x <= b2.x + b2.w && q.y >= b2.y && q.y <= b2.y + b2.h); if (b) press(b.k); else go(); return; }
    if (side() && q.x >= 354 && q.x <= 450 && q.y >= 6 && q.y <= 36) { endCalm(); return; }
    if (!calm && !quiz && Math.hypot(q.x - 333, q.y - 21) <= 17) { pause(); return; }
    if ((trail && hl < 2 || hunt && hintW()) && nextT <= 0 && q.x >= 358 && q.x <= 446 && q.y >= 484 && q.y <= 512) { hint(); return; }
    if (quiz || nextT > 0 || sel) return; const cc = cellAt(q); if (!inG(cc)) return; kb = false; sel = {a:cc, b:cc, id:e.pointerId, moved:false}; try { c.setPointerCapture(e.pointerId); } catch(e2) {} };
  const pm = e => { if (!sel || e.pointerId != sel.id) return; const nb = snapTo(sel.a, pt(c, e, w, h)); if (nb.x != sel.b.x || nb.y != sel.b.y) { sel.b = nb; sel.moved = true; } };
  const pu = e => { if (!sel || e.pointerId != sel.id) return; const s0 = sel; sel = null; if (st != 'play' || quiz || nextT > 0) return;
    if (s0.a.x == s0.b.x && s0.a.y == s0.b.y) { if (s0.moved) return;   /* dragged out and back: nothing is marked */
      if (anchor && (anchor.x != s0.a.x || anchor.y != s0.a.y)) { const a0 = anchor, L = line(a0, s0.a); anchor = null; if (L) hit(L); else miss(a0, s0.a, 'A word runs in a straight line.'); } else if (anchor) anchor = null; else setAnchor(s0.a); return; }
    anchor = null; hit(line(s0.a, s0.b)); };
  const pc = e => { if (sel && e.pointerId == sel.id) sel = null; }, onBlur = () => { sel = null; pause(); }, onVis = () => { if (document.hidden) pause(); };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pc); window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  // ---- drawing ----
  const rr = (q, x, y, ww, hh, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + ww, y, x + ww, y + hh, r); q.arcTo(x + ww, y + hh, x, y + hh, r); q.arcTo(x, y + hh, x, y, r); q.arcTo(x, y, x + ww, y, r); q.closePath(); };
  const box = (q, x, y, ww, hh, r, fill, lw) => { rr(q, x, y, ww, hh, r); q.fillStyle = fill; q.fill(); q.lineWidth = lw || 2.5; q.strokeStyle = INK; q.stroke(); };
  const star = (q, x, y, r, fill) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, rad = i % 2 ? r*.45 : r; q.lineTo(x + Math.cos(a)*rad, y + Math.sin(a)*rad); } q.closePath(); q.fillStyle = fill; q.fill(); q.lineWidth = 1.5; q.strokeStyle = INK; q.stroke(); };
  const pine = (q, x, y, s) => { q.fillStyle = '#8A6A45'; q.strokeStyle = INK; q.lineWidth = 2; q.fillRect(x - s*.09, y - s*.2, s*.18, s*.2); q.strokeRect(x - s*.09, y - s*.2, s*.18, s*.2);
    for (let i = 0; i < 3; i++) { const yy = y - s*.2 - i*s*.24, ww = s*(.5 - i*.11); q.beginPath(); q.moveTo(x - ww, yy); q.lineTo(x, yy - s*.42); q.lineTo(x + ww, yy); q.closePath(); q.fillStyle = i == 2 ? '#6FA372' : '#5B8F63'; q.fill(); q.stroke(); } };
  // 42u: a small lantern (the ends of the Lantern marker, the card), a lock for a closed button, the round pause button, the PAUSED screen, the clue on the sign
  const lantAt = (q, x, y, s) => { q.lineWidth = Math.max(1.2, s*.16); q.strokeStyle = INK; q.beginPath(); q.arc(x, y - s*.62, s*.3, Math.PI, 0); q.stroke(); q.fillStyle = '#8A6A45'; q.fillRect(x - s*.42, y - s*.66, s*.84, s*.22); q.strokeRect(x - s*.42, y - s*.66, s*.84, s*.22);
    rr(q, x - s*.5, y - s*.44, s, s*1.1, s*.2); q.fillStyle = '#F5C48A'; q.fill(); q.stroke(); q.beginPath(); q.arc(x, y + s*.14, s*.24, 0, 7); q.fillStyle = '#F9D64A'; q.fill(); q.fillStyle = '#8A6A45'; q.fillRect(x - s*.5, y + s*.58, s, s*.18); q.strokeRect(x - s*.5, y + s*.58, s, s*.18); };
  const lockAt = (q, x, y, s) => { q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(x, y - s*.2, s*.32, Math.PI, 0); q.lineTo(x + s*.32, y); q.moveTo(x - s*.32, y - s*.2); q.lineTo(x - s*.32, y); q.stroke(); rr(q, x - s*.5, y - s*.05, s, s*.75, 3); q.fillStyle = '#F6DC8A'; q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x, y + s*.3, s*.11, 0, 7); q.fill(); };
  // 46i: a medal (two ribbon tails, a bronze, silver or gold disc with an inner ring and a pale star); with no medal, an empty dashed ring
  const medalAt = (q, x, y, s, lv) => { q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.13);
    if (!lv) { q.strokeStyle = '#B9B4A6'; q.setLineDash([s*.34, s*.3]); q.beginPath(); q.arc(x, y, s, 0, 7); q.stroke(); q.setLineDash([]); q.lineJoin = 'miter'; return; }
    for (const [sg, col] of [[-1, '#C8553D'], [1, '#4E8FB0']]) { q.beginPath(); q.moveTo(x + sg*s*1.05, y - s*2.1); q.lineTo(x + sg*s*.4, y - s*2.1); q.lineTo(x - sg*s*.15, y - s*.5); q.lineTo(x + sg*s*.55, y - s*.5); q.closePath(); q.fillStyle = col; q.fill(); q.stroke(); }
    q.beginPath(); q.arc(x, y, s, 0, 7); q.fillStyle = MC[lv]; q.fill(); q.stroke(); q.beginPath(); q.arc(x, y, s*.7, 0, 7); q.lineWidth = Math.max(1, s*.08); q.stroke(); star(q, x, y, s*.44, PAPER); q.lineJoin = 'miter'; };
  // 48m: a sun (the daily page's picture on the card)
  const sunAt = (q, x, y, s) => { q.strokeStyle = INK; q.lineCap = 'round'; q.lineWidth = Math.max(2, s*.16); for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; q.beginPath(); q.moveTo(x + Math.cos(a)*s*1.3, y + Math.sin(a)*s*1.3); q.lineTo(x + Math.cos(a)*s*1.75, y + Math.sin(a)*s*1.75); q.stroke(); } q.lineCap = 'butt'; q.beginPath(); q.arc(x, y, s, 0, 7); q.fillStyle = '#F9BF01'; q.fill(); q.stroke(); q.beginPath(); q.arc(x, y, s*.62, .5, 2.4); q.lineWidth = Math.max(1.5, s*.1); q.strokeStyle = '#E89A3C'; q.stroke(); };
  const pauseAt = (q, x, y) => { q.beginPath(); q.arc(x, y, 13, 0, 7); q.fillStyle = PAPER; q.fill(); q.lineWidth = 2; q.strokeStyle = INK; q.stroke(); q.fillStyle = INK; q.fillRect(x - 5, y - 6, 3.6, 12); q.fillRect(x + 1.4, y - 6, 3.6, 12); };
  const pauseScr = () => { rr(g, 3, 3, w - 6, h - 6, 10); g.fillStyle = '#014A38'; g.fill(); g.beginPath(); g.arc(w/2, h/2 - 118, 30, 0, 7); g.fillStyle = PAPER; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(w/2 - 12, h/2 - 132, 8, 28); g.fillRect(w/2 + 4, h/2 - 132, 8, 28);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#D5F367'; g.font = '700 34px ' + A.font; g.fillText('PAUSED', w/2, h/2 - 44); g.fillStyle = '#fff'; g.font = '500 15.5px ' + A.font;
    [day ? 'Daily page: ' + found.length + ' of ' + words.length + ' found, ' + fmtT(tT*10) + '.' : hunt ? TH[hTheme].n + ': ' + found.length + ' of ' + words.length + ' found, ' + fmtT(tT*10) + '.' : trail ? 'Clue ' + Math.min(TN, tDone + 1) + ' of ' + TN + ', ' + fmtT(tT*10) + ' on the stopwatch.' : 'Page ' + round + ', ' + A.fmt(score) + ' points, ' + Math.ceil(timeLeft) + ' seconds left.', 'The page is hidden and the clock waits.', padT > 0 ? '' : (TOUCH ? 'Tap' : 'Click, or press Space or B,') + ' to go on.'].forEach((l, i) => g.fillText(l, w/2, h/2 - 6 + i*24, w - 30)); };
  const wrapT = (q, tx, mw) => { const out = []; let l = ''; for (const x of tx.split(' ')) { const n = l ? l + ' ' + x : x; if (l && q.measureText(n).width > mw) { out.push(l); l = x; } else l = n; } if (l) out.push(l); return out; };
  const signT = () => { const cur = curW(); g.textBaseline = 'middle'; g.textAlign = 'center';
    if (st == 'over') { g.font = '700 14px ' + A.font; g.fillStyle = INK; g.fillText(tWon ? 'All ' + TN + ' clues found.' : tDone + ' of ' + TN + ' clues found.', w/2, 516); return; } if (!cur) return;
    g.font = '700 13px ' + A.font; g.fillStyle = '#6B4A22'; g.fillText('CLUE ' + (tDone + 1) + ' OF ' + TN + ':  ' + (hl >= 2 ? cur.wd : cur.wd.length + ' LETTERS'), hl < 2 ? 190 : w/2, 499);
    if (hl < 2) { box(g, 362, 487, 80, 22, 11, '#F6E3A1', 2); g.fillStyle = INK; g.font = '700 11.5px ' + A.font; g.fillText(hl ? 'Word +20 s' : 'Hint +10 s', 402, 499); }
    g.font = '600 13.5px ' + A.font; g.fillStyle = INK; const ls = wrapT(g, CLUE[cur.wd] || '', 404).slice(0, 2); ls.forEach((l, i) => g.fillText(l, w/2, (ls.length > 1 ? 519 : 527) + i*17)); };
  // 44v: a leaf (the ends of the Fern marker), the five theme pictures (paw, feather, leaf, cloud and star, peak and water), the sign of a hidden list
  const leafAt = (q, x, y, s) => { q.beginPath(); q.moveTo(x, y - s); q.quadraticCurveTo(x + s*.95, y - s*.1, x, y + s); q.quadraticCurveTo(x - s*.95, y - s*.1, x, y - s); q.closePath(); q.fillStyle = '#7FB069'; q.fill(); q.lineWidth = Math.max(1.2, s*.16); q.strokeStyle = INK; q.stroke(); q.beginPath(); q.moveTo(x, y - s*.55); q.lineTo(x, y + s*.7); q.stroke(); };
  const icAt = (q, i, x, y, s) => { q.strokeStyle = INK; q.lineWidth = Math.max(1.5, s*.13); q.lineJoin = 'round';
    if (i == 0) { q.fillStyle = '#8A6A45'; q.beginPath(); q.ellipse(x, y + s*.34, s*.5, s*.4, 0, 0, 7); q.fill(); q.stroke(); for (const [ax, ay] of [[-.66,-.1],[-.25,-.55],[.25,-.55],[.66,-.1]]) { q.beginPath(); q.ellipse(x + ax*s, y + ay*s, s*.17, s*.22, 0, 0, 7); q.fill(); q.stroke(); } }
    else if (i == 1) { q.save(); q.translate(x, y); q.rotate(.6); q.beginPath(); q.ellipse(0, -s*.15, s*.36, s*.8, 0, 0, 7); q.fillStyle = '#B5D8EA'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(0, -s*.7); q.lineTo(0, s*1.05); q.stroke(); q.restore(); }
    else if (i == 2) leafAt(q, x, y, s*.9);
    else if (i == 3) { q.fillStyle = PAPER; q.beginPath(); q.arc(x - s*.42, y + s*.3, s*.36, Math.PI*.5, Math.PI*1.5); q.arc(x - s*.05, y - s*.05, s*.44, Math.PI*1.1, Math.PI*1.9); q.arc(x + s*.46, y + s*.28, s*.38, Math.PI*1.5, Math.PI*.5); q.closePath(); q.fill(); q.stroke(); star(q, x + s*.6, y - s*.6, s*.38, '#F9BF01'); }
    else { q.beginPath(); q.moveTo(x - s*.95, y + s*.6); q.lineTo(x - s*.05, y - s*.9); q.lineTo(x + s*.95, y + s*.6); q.closePath(); q.fillStyle = '#B9B4A6'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(x - s*.41, y - s*.3); q.lineTo(x - s*.05, y - s*.9); q.lineTo(x + s*.35, y - s*.3); q.lineTo(x + s*.12, y - s*.08); q.lineTo(x - s*.06, y - s*.32); q.lineTo(x - s*.24, y - s*.08); q.closePath(); q.fillStyle = '#fff'; q.fill(); q.stroke();
      q.beginPath(); q.moveTo(x - s*.95, y + s*.92); q.quadraticCurveTo(x - s*.5, y + s*.68, x, y + s*.92); q.quadraticCurveTo(x + s*.5, y + s*1.16, x + s*.95, y + s*.92); q.lineWidth = Math.max(2, s*.17); q.strokeStyle = '#4E8FB0'; q.stroke(); } q.lineJoin = 'miter'; };
  const signH = () => { const th = TH[hTheme], hb = st == 'play' && !!hintW(); icAt(g, hTheme, 36, 499, 8.5); g.textBaseline = 'middle'; g.textAlign = 'center';
    g.font = '700 13px ' + A.font; g.fillStyle = '#6B4A22'; g.fillText(th.n.toUpperCase() + ':  ' + found.length + ' OF ' + words.length + ' FOUND', hb ? 202 : w/2, 499);
    if (hb) { box(g, 362, 487, 80, 22, 11, '#F6E3A1', 2); g.fillStyle = INK; g.font = '700 11.5px ' + A.font; g.fillText('Hint +10 s', 402, 499); }
    g.font = '700 13.5px ' + A.font; words.forEach((x, i) => { const f = found.includes(x.wd), X = 85 + (i % 3)*145, Y = 517 + Math.floor(i/3)*16; g.fillStyle = f ? INK : '#6B4A22'; g.fillText(f || st == 'over' && peek ? x.wd : x.wd.split('').map((ch, k) => k == 0 && hRev[x.wd] ? ch : '-').join(' '), X, Y); }); };
  // a marked word: an outlined band in the marker's colour (the Gold Star marker has a small star at each end)
  const cap = (q, x1, y1, x2, y2, s, col, look, dash) => { q.lineCap = 'round'; if (x1 == x2 && y1 == y2) x2 += .01; q.strokeStyle = INK; q.lineWidth = s*.72; if (dash) q.setLineDash([1, s*.9]); q.beginPath(); q.moveTo(x1, y1); q.lineTo(x2, y2); q.stroke(); q.setLineDash([]);
    q.strokeStyle = col; q.lineWidth = s*.72 - 5; q.beginPath(); q.moveTo(x1, y1); q.lineTo(x2, y2); q.stroke(); q.lineCap = 'butt';
    if (look == 'lantern') { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1)/d, uy = (y2 - y1)/d, o = s*.36; lantAt(q, x1 - ux*o, y1 - uy*o, s*.2); lantAt(q, x2 + ux*o, y2 + uy*o, s*.2); }
    if (look == 'ribbon') { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1)/d, uy = (y2 - y1)/d, o = s*.36; for (const [mx, my] of [[x1 - ux*o, y1 - uy*o], [x2 + ux*o, y2 + uy*o]]) { q.beginPath(); q.arc(mx, my, s*.15, 0, 7); q.fillStyle = '#F2C230'; q.fill(); q.lineWidth = 1.5; q.strokeStyle = INK; q.stroke(); q.beginPath(); q.arc(mx, my, s*.06, 0, 7); q.fillStyle = PAPER; q.fill(); } }
    if (look == 'fern') { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1)/d, uy = (y2 - y1)/d, o = s*.36; leafAt(q, x1 - ux*o, y1 - uy*o, s*.2); leafAt(q, x2 + ux*o, y2 + uy*o, s*.2); }
    if (look == 'gold') { const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1)/d, uy = (y2 - y1)/d, o = s*.36; star(q, x1 - ux*o, y1 - uy*o, s*.13, '#F9BF01'); star(q, x2 + ux*o, y2 + uy*o, s*.13, '#F9BF01'); } };
  const tick = (q, x, y, s, col) => { q.strokeStyle = col; q.lineWidth = 2.5; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(x - s*.5, y); q.lineTo(x - s*.1, y + s*.4); q.lineTo(x + s*.55, y - s*.45); q.stroke(); q.lineCap = 'butt'; q.lineJoin = 'miter'; };
  const bgs = [null, null, null, null], bg = dk => { dk = dk == 3 ? 3 : dk == 2 ? 2 : dk ? 1 : 0;   /* 48m: 3 = the dawn meadow of the daily page */   /* 44v: 2 = the dry summer meadow of a hidden list */ if (bgs[dk]) return bgs[dk]; const d = window.devicePixelRatio || 1; bgC = bgs[dk] = document.createElement('canvas');   /* 42u: 1 = the evening meadow of the clue trail */ bgC.width = w*d; bgC.height = h*d; const q = bgC.getContext('2d'); q.scale(d, d);
    q.fillStyle = dk == 3 ? '#F0DCC0' : dk == 2 ? '#DDD3A2' : dk ? '#A9BFA8' : '#C9DCB0'; q.fillRect(0, 0, w, h); let sd = 7; const rnd = () => { sd = (sd*16807 + 11) % 2147483647; return sd/2147483647; };
    for (let i = 0; i < 90; i++) { const x = rnd()*w, y = rnd()*h; q.strokeStyle = dk == 3 ? (i % 3 ? '#DDBE96' : '#CDA67C') : dk == 2 ? (i % 3 ? '#C4B87C' : '#AFA266') : dk ? (i % 3 ? '#8FAA8C' : '#7C9A7E') : i % 3 ? '#A9C58E' : '#8FB37A'; q.lineWidth = 2; q.lineCap = 'round'; q.beginPath(); q.moveTo(x - 3, y); q.lineTo(x - 4, y - 5); q.moveTo(x, y); q.lineTo(x, y - 7); q.moveTo(x + 3, y); q.lineTo(x + 4, y - 5); q.stroke(); }
    for (let i = 0; i < 14; i++) { const x = rnd()*w, y = rnd()*h; q.fillStyle = i % 2 ? '#F2B8B0' : '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 1.2; q.beginPath(); q.arc(x, y, 3, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#F9BF01'; q.beginPath(); q.arc(x, y, 1.1, 0, 7); q.fill(); }
    if (dk == 1) for (let i = 0; i < 16; i++) { const sd2 = rnd() < .5, x = i % 2 ? (sd2 ? 6 + rnd()*5 : w - 11 + rnd()*5) : (sd2 ? 30 + rnd()*40 : w - 70 + rnd()*40), y = i % 2 ? 50 + rnd()*420 : 554 + rnd()*18; q.fillStyle = 'rgba(249,214,74,.35)'; q.beginPath(); q.arc(x, y, 5, 0, 7); q.fill(); q.fillStyle = '#F9D64A'; q.strokeStyle = INK; q.lineWidth = 1; q.beginPath(); q.arc(x, y, 2.2, 0, 7); q.fill(); q.stroke(); }   /* fireflies */
    q.lineCap = 'butt'; pine(q, 22, 574, 44); pine(q, 438, 574, 44); pine(q, 52, 578, 30); pine(q, 410, 578, 30);
    // the wooden sign the word list hangs on
    q.fillStyle = '#8A6A45'; q.strokeStyle = INK; q.lineWidth = 2; q.fillRect(64, 546, 10, 30); q.strokeRect(64, 546, 10, 30); q.fillRect(386, 546, 10, 30); q.strokeRect(386, 546, 10, 30);
    box(q, 12, 482, 436, 68, 9, '#D9B57F', 2.5); q.strokeStyle = '#C39C63'; q.lineWidth = 1.5; q.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = 24 + rnd()*380, y = 488 + rnd()*56; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 12 + rnd()*22, y); q.stroke(); } q.lineCap = 'butt';
    q.fillStyle = INK; for (const x of [22, 438]) { q.beginPath(); q.arc(x, 490, 2, 0, 7); q.fill(); q.beginPath(); q.arc(x, 542, 2, 0, 7); q.fill(); }
    rr(q, 1.5, 1.5, w - 3, h - 3, 12); q.lineWidth = 3; q.strokeStyle = INK; q.stroke(); return bgC; };
  const pill = (x, y, ww, txt, fill, col, al) => { box(g, x, y, ww, 26, 13, fill || PAPER, 2); g.fillStyle = col || INK; g.font = '700 13px ' + A.font; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(txt, al == 'left' ? x + 10 : x + ww/2, y + 14); g.textBaseline = 'alphabetic'; };
  const draw = () => { g.save(); if (shake > 0 && !A.lowFx) g.translate(Math.sin(t*90)*shake*14, 0); g.drawImage(bg(day ? 3 : hunt ? 2 : trail), 0, 0, w, h);
    const low = st == 'play' && timeLeft < 20, red = low && Math.floor(t*3) % 2 == 0;
    if (calm) { pill(10, 8, 96, 'QUIET WALK'); pill(114, 8, 232, cw + ' word' + (cw == 1 ? '' : 's') + ', ' + cp + ' page' + (cp == 1 ? '' : 's') + ' cleared'); pill(354, 8, 96, st == 'play' ? 'End walk' : 'Walk over', '#F6E3A1'); box(g, 12, 39, 436, 7, 3.5, '#A9C58E', 1.5); }
    else if (day) { const tv = st == 'over' ? tV : tT*10, can = st == 'over' ? dStars : dStarOf(tv); pill(10, 8, 96, 'DAILY PAGE'); pill(114, 8, 200, found.length + ' of ' + words.length + '    ' + fmtT(tv), null, null, 'left'); for (let i = 0; i < 3; i++) star(g, 254 + i*19, 21, 7.5, i < can ? '#F9BF01' : '#EDE9D8');   /* the stars this time can still earn */ pauseAt(g, 333, 21); pill(354, 8, 96, st == 'play' ? 'End page' : 'Page over', '#F6E3A1');
      box(g, 12, 39, 436, 7, 3.5, '#EDE9D8', 1.5); { const f = Math.min(1, found.length/(words.length || 1)); if (f > .01) { rr(g, 13, 40, 434*f, 5, 2.5); g.fillStyle = '#E89A3C'; g.fill(); } } }
    else if (hunt) { pill(10, 8, 96, 'HIDDEN LIST'); pill(114, 8, 200, TH[hTheme].n + '    ' + fmtT(st == 'over' ? tV : tT*10)); pauseAt(g, 333, 21); pill(354, 8, 96, st == 'play' ? 'End hunt' : 'Hunt over', '#F6E3A1');
      box(g, 12, 39, 436, 7, 3.5, '#EDE9D8', 1.5); { const f = Math.min(1, found.length/(words.length || 1)); if (f > .01) { rr(g, 13, 40, 434*f, 5, 2.5); g.fillStyle = '#7FB069'; g.fill(); } } }
    else if (trail) { pill(10, 8, 96, 'CLUE TRAIL'); pill(114, 8, 200, (st == 'play' ? 'Clue ' + Math.min(TN, tDone + 1) + ' of ' + TN : tDone + ' of ' + TN + ' clues') + '    ' + fmtT(st == 'over' ? tV : tT*10)); pauseAt(g, 333, 21); pill(354, 8, 96, st == 'play' ? 'End trail' : 'Trail over', '#F6E3A1');
      box(g, 12, 39, 436, 7, 3.5, '#EDE9D8', 1.5); { const f = Math.min(1, tDone/TN); if (f > .01) { rr(g, 13, 40, 434*f, 5, 2.5); g.fillStyle = '#E89A3C'; g.fill(); } } }
    else { pill(10, 8, 96, 'PAGE ' + (round || 1)); pill(114, 8, 200, A.fmt(score || 0) + ' points'); pauseAt(g, 333, 21); box(g, 354, 8, 96, 26, 13, low ? '#F6C7B8' : PAPER, 2);
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(372, 21, 7.5, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(372, 16); g.lineTo(372, 21); g.lineTo(376, 23); g.stroke();
    g.fillStyle = low ? '#A32A20' : INK; g.font = '700 14px ' + A.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.ceil(timeLeft || 0) + ' s', 412, 22); g.textBaseline = 'alphabetic';
    box(g, 12, 39, 436, 7, 3.5, '#EDE9D8', 1.5); { const f = Math.max(0, Math.min(1, (timeLeft || 0)/(tMax || 1))); if (f > .01) { rr(g, 13, 40, 434*f, 5, 2.5); g.fillStyle = red ? '#E2574C' : low ? '#E89A3C' : '#6FA372'; g.fill(); } } }
    if (grid) { const s = S(), ox = OX(), sk = skNow();
      g.fillStyle = 'rgba(43,42,38,.18)'; rr(g, ox - 3, OY - 2, s*N + 10, s*N + 10, 8); g.fill(); box(g, ox - 5, OY - 5, s*N + 10, s*N + 10, 8, PAPER, 2.5);
      g.strokeStyle = '#ECE5D2'; g.lineWidth = 1; for (let i = 1; i < N; i++) { g.beginPath(); g.moveTo(ox + i*s, OY + 2); g.lineTo(ox + i*s, OY + s*N - 2); g.moveTo(ox + 2, OY + i*s); g.lineTo(ox + s*N - 2, OY + i*s); g.stroke(); }
      words.forEach(x => { if (!found.includes(x.wd)) return; const a = mid({x:x.x0, y:x.y0}), b = mid({x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)}); cap(g, a[0], a[1], b[0], b[1], s, sk.c, sk.k); });
      if (st == 'over' && peek) words.forEach(x => { if (found.includes(x.wd)) return; const a = mid({x:x.x0, y:x.y0}), b = mid({x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)}); cap(g, a[0], a[1], b[0], b[1], s, '#DDD6C4'); });   /* the words that were missed, in grey */
      const pv = sel ? [sel.a, sel.b] : anchor && kb && line(anchor, {x:cx, y:cy}) ? [anchor, {x:cx, y:cy}] : anchor ? [anchor, anchor] : null;
      if (pv) { const a = mid(pv[0]), b = mid(pv[1]); cap(g, a[0], a[1], b[0], b[1], s, '#FBE9A6'); }
      if (wrongL) { g.globalAlpha = Math.min(1, wrongL.t/.3); cap(g, wrongL.x1, wrongL.y1, wrongL.x2, wrongL.y2, s, '#F2A79C'); g.globalAlpha = 1; }
      g.fillStyle = '#1a3a2a'; g.font = '700 ' + Math.floor(s*.55) + 'px ' + A.font; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) A.FT(g, grid[y][x], ox + (x+.5)*s, OY + (y+.5)*s + 1);
      if (trail && hl >= 1 && st == 'play') { const cur = curW(); if (cur) { const m0 = mid({x:cur.x0, y:cur.y0}); g.beginPath(); g.arc(m0[0], m0[1], s*.42, 0, 7); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#F9BF01'; g.stroke(); } }   /* the hint: a gold ring on the first letter */
      if (kb && st == 'play') { g.strokeStyle = '#D99A00'; g.lineWidth = 3.5; rr(g, ox + cx*s + 2, OY + cy*s + 2, s - 4, s - 4, 7); g.stroke(); g.strokeStyle = INK; g.lineWidth = 1; rr(g, ox + cx*s + .5, OY + cy*s + .5, s - 1, s - 1, 8); g.stroke(); }
      // the word list on the sign: a found word gets a drawn tick and a line through it
      if (hunt) signH(); else if (trail) signT(); else { g.textBaseline = 'middle'; g.font = '700 14px ' + A.font; words.forEach((x, i) => { const col = i % 3, row = Math.floor(i/3), X = 85 + col*145, Y = (words.length <= 6 ? 508 : 499) + row*17, f = found.includes(x.wd); g.textAlign = 'center'; g.fillStyle = f ? '#8A6A45' : INK; g.fillText(x.wd, X + (f ? 7 : 0), Y + 1);
        if (f) { const tw = g.measureText(x.wd).width; tick(g, X - tw/2 - 3, Y, 7, '#2F6B45'); g.strokeStyle = '#8A6A45'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X + 7 - tw/2, Y + 1); g.lineTo(X + 7 + tw/2, Y + 1); g.stroke(); } }); } g.textBaseline = 'alphabetic'; }
    for (const o of parts) { g.globalAlpha = Math.min(1, o.t/.3); g.fillStyle = o.c; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(o.x, o.y, 3, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1;
    for (const o of pops) { g.globalAlpha = Math.min(1, o.life/.4); g.font = '700 17px ' + A.font; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; const y = o.y - (1.1 - o.life)*26; g.strokeText(o.txt, o.x, y); g.fillStyle = o.col; g.fillText(o.txt, o.x, y); } g.globalAlpha = 1; g.lineJoin = 'miter';
    // the bottom strip: a banner, a short message or the next thing to do
    if (st == 'play') { g.textAlign = 'center'; g.textBaseline = 'middle'; if (ban) { g.font = '700 12.5px ' + A.font; const tw = Math.min(330, g.measureText(ban.txt).width + 24); box(g, (w - tw)/2, 554, tw, 22, 11, '#F6E3A1', 2); g.fillStyle = INK; g.fillText(ban.txt, w/2, 566, 310); }
      else { const tx = msgT > 0 ? msg : anchor ? 'Now ' + (kb ? 'move to' : TAP.toLowerCase()) + ' the last letter of the word.' : TOUCH ? 'Drag across a word, or tap its first and last letter.' : kb ? 'Space marks the first letter, then the last.' : 'Drag across a word, or click its first and last letter.'; g.font = '600 12.5px ' + A.font; g.fillStyle = '#2B4A33'; g.fillText(tx, w/2, 566, 300); } g.textBaseline = 'alphabetic'; }
    if (st == 'over' && peek) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 12.5px ' + A.font; g.fillStyle = '#2B4A33'; g.fillText('Missed words are in grey. ' + (TOUCH ? 'Tap' : 'Click or press Space') + ' to play again.', w/2, 566, 300); g.textBaseline = 'alphabetic'; }
    g.restore();
    if (st != 'play' && !(st == 'over' && peek)) { const B = (title, lines) => { g.fillStyle = 'rgba(1,60,45,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 34px ' + A.font; g.fillText(title, w/2, h/2 - 96);
        if (st == 'over' && day) { for (let i = 0; i < 3; i++) star(g, w/2 - 34 + i*34, h/2 - 166, 14, i < dStars ? '#F9BF01' : '#2F6B55'); g.font = '700 12.5px ' + A.font; g.fillStyle = dNewS ? '#F9D64A' : '#D7E8D0'; const td = dToday(); g.fillText(dNewS ? 'NEW: ' + ['', 'ONE STAR', 'TWO STARS', 'THREE STARS'][dStars] + ' TODAY' : 'Today: ' + td.s + ' of 3 stars.', w/2, h/2 - 136, w - 30); } else
        { const gi = st == 'over' ? gameI() : 0, lv = mLv(gi), nw = st == 'over' && gotMed > 0; medalAt(g, w/2, h/2 - 168, 14, lv); g.font = '700 12.5px ' + A.font; g.fillStyle = nw || lv == 3 ? '#F9D64A' : '#D7E8D0'; g.fillText(nw ? 'NEW: ' + MN[gotMed].toUpperCase() + ' MEDAL' + (ribNew ? ' AND THE RIBBON MARKER' : '') : mNext(gi), w/2, h/2 - 136, w - 30); }   /* 46i: the medal held in this game */
        g.fillStyle = '#fff'; g.font = '500 15.5px ' + A.font; lines.forEach((l, i) => { if (/^NEW /.test(l)) { g.fillStyle = '#F9D64A'; g.font = '700 15.5px ' + A.font; } else { g.fillStyle = '#fff'; g.font = '500 15.5px ' + A.font; } g.fillText(l, w/2, h/2 - 58 + i*24, w - 30); });
        for (const b of btns()) { const lk = b.k == 'calm' && !calmOpen() || b.k == 'trail' && !trailOpen() || b.k == 'hunt' && !huntOpen() || b.k == 'day' && !dayOpen(); g.globalAlpha = lk ? .6 : 1; box(g, b.x, b.y, b.w, b.h, 19, b.k == 'new' && askNew > 0 ? '#F6C7B8' : PAPER, 2.5); g.fillStyle = '#015640'; g.font = '700 14px ' + A.font; g.textBaseline = 'middle'; g.fillText(b.tx, b.x + b.w/2 + (lk ? 9 : 0), b.y + b.h/2 + 1); if (lk) lockAt(g, b.x + b.w/2 - g.measureText(b.tx).width/2 - 6, b.y + b.h/2 - 3, 13); g.textBaseline = 'alphabetic'; g.globalAlpha = 1; }
        if (lockT > 0) { g.fillStyle = '#F9D64A'; g.font = '600 13.5px ' + A.font; g.fillText(lockM, w/2, h/2 + 236, w - 30); } };
      const how = TOUCH ? 'Tap' : 'Click, or press Space,';
      if (st == 'over' && day) B(tWon ? 'PAGE DONE' : 'PAGE ENDED', tWon ? ['Your time: ' + fmtT(tV) + '. Best today: ' + fmtT(dToday().b || tV) + '.', dStars == 3 ? 'Three stars. A new page comes tomorrow.' : (dStars == 2 ? 'Three stars: ' + fmtT(DSTAR[1]) : 'Two stars: ' + fmtT(DSTAR[0])).slice(0, -2) + ' or less.', ...(tNew ? ['NEW BEST TIME'] : []), 'The daily page pays no points and no tickets.', overT > 0 ? '' : how + ' to play it again.']
        : [found.length + ' of ' + words.length + ' words found.', 'An unfinished page earns no star.', overT > 0 ? '' : how + ' to try again.']);
      else if (st == 'over' && hunt) B(tWon ? 'LIST FOUND' : 'HUNT ENDED', tWon ? [TH[hTheme].n + ': ' + fmtT(tV) + (hHints ? ' with ' + hHints + ' hint' + (hHints == 1 ? '' : 's') + '.' : ' with no hints.'), 'Best time: ' + fmtT(rn('hb' + hTheme) || tV) + '.', ...(tNew ? ['NEW BEST TIME'] : []), ...(tSk ? ['NEW MARKER: ' + tSk.toUpperCase()] : []), 'A hidden list pays no points and no tickets.', overT > 0 ? '' : how + ' to hunt again.']
        : [found.length + ' of ' + words.length + ' words found.', 'An unfinished hunt sets no record.', overT > 0 ? '' : how + ' to try again.']);
      else if (st == 'over' && trail) B(tWon ? 'TRAIL DONE' : 'TRAIL ENDED', tWon ? ['Your time: ' + fmtT(tV) + (tHints ? ' with ' + tHints + ' hint' + (tHints == 1 ? '' : 's') + '.' : ' with no hints.'), 'Best time: ' + fmtT(rn('tb') || tV) + '.', ...(tNew ? ['NEW BEST TIME'] : []), ...(tSk ? ['NEW MARKER: ' + tSk.toUpperCase()] : []), 'A clue trail pays no points and no tickets.', overT > 0 ? '' : how + ' to walk it again.']
        : [tDone + ' of ' + TN + ' clues found.', 'An unfinished trail sets no record.', overT > 0 ? '' : how + ' to try again.']);
      else if (st == 'over' && calm) B('WALK OVER', [cw + ' word' + (cw == 1 ? '' : 's') + ' found, ' + cp + ' page' + (cp == 1 ? '' : 's') + ' cleared.', 'A quiet walk pays no points and no tickets.', overT > 0 ? '' : how + ' to walk again.']);
      else if (st == 'over') B('TIME IS UP', [A.fmt(score || 0) + ' points on page ' + (round || 1) + '.', wf + ' word' + (wf == 1 ? '' : 's') + ' found. Best score: ' + A.fmt(Math.max(rn('bs'), A.immortal ? 0 : score || 0)) + '.', ...(newBest ? ['NEW BEST SCORE'] : []), ...(newSk ? ['NEW MARKER: ' + newSk.toUpperCase()] : []), overT > 0 ? '' : how + ' to search again.']);
      else if (resumed) B('SAVED GAME', ['Page ' + round + ', ' + A.fmt(score) + ' points, ' + Math.ceil(timeLeft) + ' seconds left.', found.length + ' of ' + words.length + ' words found on this page.', how + ' to go on. The clock starts at once.']);
      else B('WORD WOODS', ['Forest words hide in the letters.', (TOUCH ? 'Drag a finger' : 'Drag') + ' across a word to mark it,', 'or ' + TAP.toLowerCase() + ' its first letter and then its last.', 'Find them all before the clock runs out.', how + ' to start.']); }
    if (paused && st == 'play') pauseScr(); };
  // ---- the How to play card ----
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  // 44v: the keyboard's place in the card (Tab walks the card's own buttons; the ring is the data-kb outline) is kept over a redraw
  const ringOn = el => { if (helpEl) helpEl.querySelectorAll('[data-kb]').forEach(x => x.removeAttribute('data-kb')); el.dataset.kb = '1'; try { el.focus(); } catch(e) {} };
  const reopen = pg => { const k = kbFoc, f = focId; closeHelp(); openHelp(pg); kbFoc = k; focId = f; if (k && f && helpEl) { const el = helpEl.querySelector('[data-fid="' + f + '"]'); if (el) ringOn(el); } };
  const openHelp = pg => { if (helpOpen || st == 'play') return; helpOpen = true; helpPage = pg === 1 ? 1 : pg === 2 ? 2 : pg === 3 ? 3 : pg === 4 ? 4 : 0; kbFoc = false; focId = ''; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'ww-card';
    const card = mk('div', 'background:' + PAPER + ';border:3px solid ' + INK + ';border-radius:16px;padding:9px 12px;width:446px;max-height:572px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:' + A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { e.stopPropagation(); kbFoc = false; focId = ''; card.querySelectorAll('[data-kb]').forEach(x => x.removeAttribute('data-kb')); }; helpEl.onclick = closeHelp; const tp = TAP.toLowerCase();
    const ln = (hd, tx) => { const d = mk('div', 'font-size:12.5px;line-height:1.25;margin:0 0 2px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
    { const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 4px'); ['How to play', 'Clue trail', 'Hidden list', 'Medals', 'Daily'].forEach((n2, i) => { const on = i == helpPage, bt = mk('button', 'flex:1;min-width:0;white-space:nowrap;border:' + (on ? '3px' : '1.5px') + ' solid ' + INK + ';border-radius:999px;background:' + (on ? '#F6E3A1' : '#EDE9D8') + ';padding:' + (on ? '2px' : '3.5px') + ' 0;font-family:' + A.font + ';font-weight:700;font-size:12px;color:#015640;cursor:pointer', n2);
        bt.dataset.tab = i; bt.dataset.on = on ? '1' : '0'; bt.dataset.live = '1'; bt.dataset.fid = 'tab' + i; bt.onclick = () => reopen(i); tabs.appendChild(bt); }); card.appendChild(tabs); }
    if (helpPage == 4) { const big = (hd, tx) => { const d = mk('div', 'font-size:13.5px;line-height:1.3;margin:0 0 6px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); }, td = dToday(), T0 = fmtT(DSTAR[0]).slice(0, -2), T1 = fmtT(DSTAR[1]).slice(0, -2);
      const cv = document.createElement('canvas'); cv.width = 820; cv.height = 180; cv.style.cssText = 'width:410px;height:90px;display:block;margin:2px auto 7px'; cv.dataset.gp = 'ww-dpic'; cv.dataset.s = td.s; { const qx = cv.getContext('2d'); qx.scale(2, 2); rr(qx, 1.5, 1.5, 407, 87, 10); qx.fillStyle = '#F0DCC0'; qx.fill(); qx.lineWidth = 2.5; qx.strokeStyle = INK; qx.stroke();
        sunAt(qx, 50, 45, 18); box(qx, 98, 10, 150, 70, 7, PAPER, 2.5); cap(qx, 125, 45, 221, 45, 40, skNow().c, skNow().k); qx.fillStyle = '#1a3a2a'; qx.font = '700 22px ' + A.font; qx.textAlign = 'center'; qx.textBaseline = 'middle'; 'FERN'.split('').forEach((ch, i) => qx.fillText(ch, 125 + i*32, 46));
        for (let i = 0; i < 3; i++) star(qx, 288 + i*40, 38, 16, i < td.s ? '#F9BF01' : '#EDE9D8'); qx.fillStyle = '#6B4A22'; qx.font = '700 11.5px ' + A.font; qx.fillText(td.s ? 'TODAY: ' + td.s + ' OF 3' : 'TODAY: NO STAR YET', 328, 70); }
      card.appendChild(cv);
      big('Daily page.', 'One page of ' + DN + ' words that is new every day and the same for everyone on that day. The words run across, down or slanted, never backwards.');
      big('Stars.', 'Find all ' + DN + ' words for one star. Two stars for ' + T0 + ' or less, three for ' + T1 + ' or less. The stars on the stopwatch are the ones you can still earn. There are no hints.');
      big('Good to know.', 'You can play the page again for a better time. It pays no points and no tickets and is not saved. Its words go in your journal. The stars start again with the next day\'s page; the totals below stay.');
      { const tl = mk('div', 'font-size:12.5px;font-weight:700;margin:3px 0 2px', 'Today: ' + td.s + ' of 3 stars' + (td.b ? ', best time ' + fmtT(td.b) + '.' : '.')); tl.dataset.gp = 'ww-dtoday'; tl.dataset.s = td.s; tl.dataset.b = td.b; card.appendChild(tl); }
      const gr = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center'); gr.dataset.gp = 'ww-drec';
      [['Days done', A.fmt(rn('dg')), rn('dg')], ['Stars in all', A.fmt(rn('dt')), rn('dt')], ['Three-star days', A.fmt(rn('d3')), rn('d3')], ['Best time ever', rn('dh') ? fmtT(rn('dh')) : 'none', rn('dh')]].forEach(([n2, tx, v]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid ' + INK + ';border-radius:8px;padding:4px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', tx), mk('div', 'font-size:10px;font-weight:600;line-height:1.1', n2)); d.firstChild.dataset.drec = v; gr.appendChild(d); });
      card.appendChild(gr);
      if (resumed) { const d = mk('div', 'font-size:13px;font-weight:700;text-align:center;margin:9px 0 2px;color:#8A3A22', 'A saved game is waiting. Go on with it or put it away first.'); d.dataset.gp = 'ww-dbusy'; card.appendChild(d); }
      else if (!dayOpen()) { const d = mk('div', 'font-size:13px;font-weight:700;text-align:center;margin:9px 0 2px;color:#8A3A22', 'Opens after ' + DAY_NEED + ' finished hidden list. You have ' + rn('hg') + '.'); d.dataset.gp = 'ww-dlock'; card.appendChild(d); }
      else { const bt = mk('button', 'display:block;margin:9px auto 2px;border:2.5px solid ' + INK + ';border-radius:999px;padding:6px 22px;font-family:' + A.font + ';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640', 'Play today\'s page'); bt.dataset.gp = 'ww-dgo'; bt.dataset.live = '1'; bt.dataset.fid = 'dgo'; bt.onclick = () => { closeHelp(); go(false, false, null, true); }; card.appendChild(bt); }
    } else if (helpPage == 3) { const pts = mPts(), d0 = mk('div', 'font-size:13.5px;line-height:1.3;margin:0 0 6px'); d0.append(mk('b', '', 'Medals. '), document.createTextNode('Each of the four games has a bronze, a silver and a gold medal. They are worked out from your records on this device, so your old bests count. Medals pay no points and no tickets.')); card.appendChild(d0);
      const hbs = TH.map((x, i) => rn('hb' + i)), hn = hbs.filter(v => v > 0).length;
      const rows = [[rn('bs') ? 'Best score: ' + A.fmt(rn('bs')) + ' points.' : 'No score yet.', MED[0].lim.map((v, k) => MN[k + 1] + ' ' + A.fmt(v)).join(' / ') + ' points'], ['Pages cleared in all: ' + A.fmt(rn('qp')) + '.', MED[1].lim.map((v, k) => MN[k + 1] + ' ' + v).join(' / ') + ' pages'], [rn('tb') ? 'Best time: ' + fmtT(rn('tb')) + '.' : 'No finished trail yet.', MED[2].lim.map((v, k) => MN[k + 1] + ' ' + fmtT(v).slice(0, -2)).join(' / ') + ' or less'], ['Themes finished: ' + hn + ' of ' + TH.length + (hn == TH.length ? '. Slowest: ' + fmtT(Math.max(...hbs)) + '.' : '.'), 'Bronze 1 theme / Silver all ' + TH.length + ' / Gold all ' + TH.length + ' in ' + fmtT(HGOLD).slice(0, -2) + ' or less']];
      MED.forEach((m, i) => { const lv = mLv(i), rw = mk('div', 'display:flex;align-items:center;gap:9px;background:#EDE9D8;border:1.5px solid ' + INK + ';border-radius:10px;padding:3px 9px;margin:0 0 5px'); rw.dataset.med = i; rw.dataset.lv = lv;
        const cv = document.createElement('canvas'); cv.width = 92; cv.height = 116; cv.style.cssText = 'width:46px;height:58px;flex:none'; const qx = cv.getContext('2d'); qx.scale(2, 2); medalAt(qx, 23, 38, 15, lv);
        const tx = mk('div', 'flex:1;min-width:0'); tx.append(mk('div', 'font-size:13.5px;font-weight:700;line-height:1.25', m.n + ': ' + (lv ? MN[lv] + ' medal' : 'no medal yet')), mk('div', 'font-size:12px;font-weight:600;line-height:1.25;color:#1a3a2a', rows[i][0] + ' ' + (lv < 3 ? mNext(i) : '')), mk('div', 'font-size:11px;font-weight:600;line-height:1.25;color:#6B4A22', rows[i][1])); rw.append(cv, tx); card.appendChild(rw); });
      const pl = mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 4px', 'Medal points: ' + pts + ' of ' + MED.length*3 + ' (bronze 1, silver 2, gold 3). ' + RIB_NEED + ' points earn the Ribbon marker.'); pl.dataset.gp = 'ww-mpts'; pl.dataset.v = pts; card.appendChild(pl);
      { const s = SK.find(x => x.k == 'ribbon'), open = has(s), on = skNow().k == s.k, bt = mk('button', 'display:block;margin:0 auto;border:' + (on ? '3px' : '1.5px') + ' solid ' + INK + ';border-radius:10px;background:' + (on ? '#F6E3A1' : '#EDE9D8') + ';padding:4px 14px;font-family:' + A.font + ';font-weight:700;font-size:12px;color:#015640;cursor:' + (open ? 'pointer' : 'default') + ';opacity:' + (open ? 1 : .55)); bt.dataset.rib = open ? '1' : '0'; bt.dataset.on = on ? '1' : '0'; bt.dataset.fid = 'rib';
        const cv = document.createElement('canvas'); cv.width = 232; cv.height = 64; cv.style.cssText = 'width:116px;height:32px;display:block;margin:0 auto 1px'; const qx = cv.getContext('2d'); qx.scale(2, 2); cap(qx, 30, 16, 86, 16, 30, s.c, s.k); qx.fillStyle = '#1a3a2a'; qx.font = '700 16px ' + A.font; qx.textAlign = 'center'; qx.textBaseline = 'middle'; 'OWL'.split('').forEach((ch, i) => qx.fillText(ch, 32 + i*26, 17));
        bt.append(cv, mk('div', '', open ? (on ? 'Ribbon marker (on)' : 'Put on the Ribbon marker') : 'Ribbon marker: ' + RIB_NEED + ' medal points')); if (open) { bt.dataset.live = '1'; bt.onclick = () => { REC.pk = s.k; saveRec(); reopen(3); }; } card.appendChild(bt); }
    } else if (helpPage == 2) { const big = (hd, tx) => { const d = mk('div', 'font-size:13.5px;line-height:1.3;margin:0 0 6px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
      big('Hidden list.', 'The sign names a theme, not the words. ' + HN + ' words of that theme hide in the letters. Each one you find is written on the sign.');
      big('Stopwatch.', 'It runs from the start and waits while the game is paused. Your best time for each theme is kept.');
      big('Hints.', 'The Hint button on the sign' + (TOUCH ? '' : ' (or H)') + ' writes the first letter of one hidden word on the sign and adds 10 seconds.');
      big('Good to know.', 'A hidden list pays no points and no tickets and is not saved. Its words go in your journal. One finished hunt in every theme earns the Fern marker.');
      const rc = mk('div', 'font-size:12.5px;font-weight:700;margin:3px 0 4px', 'Pick a theme. Hunts finished: ' + A.fmt(rn('hg')) + '. Words found: ' + A.fmt(rn('hw')) + '.'); rc.dataset.gp = 'ww-hrec'; rc.dataset.hg = rn('hg'); rc.dataset.hw = rn('hw'); card.appendChild(rc);
      const can = huntOpen() && !resumed, gr = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:5px'); gr.dataset.gp = 'ww-themes';
      TH.forEach((th, i) => { const bt = mk('button', 'border:1.5px solid ' + INK + ';border-radius:10px;background:#EDE9D8;padding:4px 2px;font-family:' + A.font + ';font-weight:700;font-size:11px;line-height:1.15;color:#015640;cursor:' + (can ? 'pointer' : 'default') + ';opacity:' + (can ? 1 : .6)); bt.dataset.th = i; bt.dataset.best = rn('hb' + i); bt.dataset.fid = 'th' + i;
        const cv = document.createElement('canvas'); cv.width = 112; cv.height = 84; cv.style.cssText = 'width:56px;height:42px;display:block;margin:0 auto 1px'; const qx = cv.getContext('2d'); qx.scale(2, 2); icAt(qx, i, 28, 20, 15);
        bt.append(cv, mk('div', '', th.n), mk('div', 'font-weight:600;font-size:10.5px;color:#6B4A22', rn('hb' + i) ? fmtT(rn('hb' + i)) : 'no time yet')); if (can) { bt.dataset.live = '1'; bt.onclick = () => { closeHelp(); go(false, false, i); }; } gr.appendChild(bt); });
      card.appendChild(gr);
      if (resumed) { const d = mk('div', 'font-size:13px;font-weight:700;text-align:center;margin:9px 0 2px;color:#8A3A22', 'A saved game is waiting. Go on with it or put it away first.'); d.dataset.gp = 'ww-hbusy'; card.appendChild(d); }
      else if (!huntOpen()) { const d = mk('div', 'font-size:13px;font-weight:700;text-align:center;margin:9px 0 2px;color:#8A3A22', 'Opens after ' + HUNT_NEED + ' finished clue trail. You have ' + rn('tg') + '.'); d.dataset.gp = 'ww-hlock'; card.appendChild(d); }
    } else if (helpPage == 1) { const big = (hd, tx) => { const d = mk('div', 'font-size:13.5px;line-height:1.3;margin:0 0 6px'); d.append(mk('b', '', hd + ' '), document.createTextNode(tx)); card.appendChild(d); };
      const cv = document.createElement('canvas'); cv.width = 820; cv.height = 180; cv.style.cssText = 'width:410px;height:90px;display:block;margin:2px auto 7px';   /* 48m: was 422 px wide, 6 more than the card has, so the page could be pushed sideways */ cv.dataset.gp = 'ww-tpic'; { const qx = cv.getContext('2d'); qx.scale(2, 2); rr(qx, 1.5, 1.5, 407, 87, 10); qx.fillStyle = '#A9BFA8'; qx.fill(); qx.lineWidth = 2.5; qx.strokeStyle = INK; qx.stroke();
        box(qx, 16, 10, 150, 70, 7, PAPER, 2.5); cap(qx, 43, 45, 139, 45, 40, '#F5C48A', 'lantern'); qx.fillStyle = '#1a3a2a'; qx.font = '700 22px ' + A.font; qx.textAlign = 'center'; qx.textBaseline = 'middle'; 'OWL'.split('').forEach((ch, i) => qx.fillText(ch, 61 + i*30, 46));
        box(qx, 180, 18, 214, 54, 8, '#D9B57F', 2.5); qx.fillStyle = '#6B4A22'; qx.font = '700 11px ' + A.font; qx.fillText('CLUE 1 OF ' + TN + ':  3 LETTERS', 287, 31); qx.fillStyle = INK; qx.font = '600 11px ' + A.font; wrapT(qx, CLUE.OWL, 200).slice(0, 2).forEach((l, i) => qx.fillText(l, 287, 46 + i*13)); }
      card.appendChild(cv);
      big('Clue trail.', 'The sign gives one clue at a time. Find the word it means in the letters and mark it. ' + TN + ' clues on two pages finish a trail.');
      big('Stopwatch.', 'It runs from the start and waits while the game is paused. Your best time is kept.');
      big('Hints.', 'The Hint button on the sign' + (TOUCH ? '' : ' (or H)') + ' puts a gold ring on the first letter and adds 10 seconds. Asked again, it writes the word on the sign and adds 20 more.');
      big('Good to know.', 'A clue trail pays no points and no tickets and is not saved. Its words go in your journal. ' + LANT_NEED + ' finished trails earn the Lantern marker.');
      card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:3px 0 2px', 'Your clue trails on this device'));
      const gr = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center'); gr.dataset.gp = 'ww-trec';
      [['Best time', rn('tb') ? fmtT(rn('tb')) : 'none', rn('tb')], ['Trails finished', A.fmt(rn('tg')), rn('tg')], ['With no hint', A.fmt(rn('tn')), rn('tn')], ['Clues found', A.fmt(rn('tw')), rn('tw')]].forEach(([n2, tx, v]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid ' + INK + ';border-radius:8px;padding:4px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', tx), mk('div', 'font-size:10px;font-weight:600;line-height:1.1', n2)); d.firstChild.dataset.trec = v; gr.appendChild(d); });
      card.appendChild(gr);
      if (resumed) { const d = mk('div', 'font-size:13px;font-weight:700;text-align:center;margin:9px 0 2px;color:#8A3A22', 'A saved game is waiting. Go on with it or put it away first.'); d.dataset.gp = 'ww-tbusy'; card.appendChild(d); }
      else if (!trailOpen()) { const d = mk('div', 'font-size:13px;font-weight:700;text-align:center;margin:9px 0 2px;color:#8A3A22', 'Opens after ' + TRAIL_NEED + ' finished timed games. You have ' + rn('g') + '.'); d.dataset.gp = 'ww-tlock'; card.appendChild(d); }
      else { const bt = mk('button', 'display:block;margin:9px auto 2px;border:2.5px solid ' + INK + ';border-radius:999px;padding:6px 22px;font-family:' + A.font + ';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640', 'Walk a clue trail'); bt.dataset.gp = 'ww-tgo'; bt.dataset.live = '1'; bt.dataset.fid = 'tgo'; bt.onclick = () => { closeHelp(); go(false, true); }; card.appendChild(bt); }
    } else {
    ln('Find.', 'Every word on the sign hides in the letters: across and down on Easy, also slanted on Normal, also backwards on Hard.');
    ln('Mark.', (TOUCH ? 'Drag a finger' : 'Drag') + ' from one end of the word to the other, or ' + tp + ' its first letter and then its last. A wrong try costs nothing.');
    ln('Points.', '20 for every letter plus the seconds left. A cleared page pays 300 times its number and brings a full clock (Easy 150 seconds, Normal 120, Hard 100; the Extra Time upgrade adds more).');
    ln('Quiet walk.', 'No clock, no points, pays nothing and is not saved; its words go in your journal. Opens after ' + CALM_NEED + ' cleared pages. So far: ' + rn('qw') + ' words, ' + rn('qp') + ' pages.');
    ln('Pause.', 'The round button by the points' + (TOUCH ? '' : ' or B') + ', or leaving the window. The page is hidden. Medals have their own page.');
    if (!TOUCH) ln('Keys.', 'Arrows or W A S D move a gold frame. Space or Enter marks the first letter, then the last. F ends a quiet walk.');
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:3px 0 2px', 'Your records on this device'));
    const j = jr(), gr = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:5px;text-align:center'); gr.dataset.gp = 'ww-rec';
    [['Best score', rn('bs')], ['Top page', rn('br')], ['Words found', rn('w')], ['Pages cleared', rn('rc')], ['Games', rn('g')], ['Journal', j.length]].forEach(([n2, v], i) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid ' + INK + ';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10px;font-weight:600;line-height:1.1', n2)); d.firstChild.dataset.rec = i; d.firstChild.dataset.v = v; gr.appendChild(d); });
    card.appendChild(gr);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:3px 0 2px', 'Your marker (finding more words earns more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:4px'), now = skNow().k;
    SK.filter(s => s.m != 3).forEach(s => { const open = has(s), bt = mk('button', 'border:' + (now == s.k ? '3px' : '1.5px') + ' solid ' + INK + ';border-radius:10px;background:' + (now == s.k ? '#F6E3A1' : '#EDE9D8') + ';padding:3px 2px;font-family:' + A.font + ';font-weight:700;font-size:11px;min-width:0;color:#015640;cursor:' + (open ? 'pointer' : 'default') + ';opacity:' + (open ? 1 : .55)); bt.dataset.sk = s.k; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 176; cv.height = 60; cv.style.cssText = 'width:58px;height:20px;display:block;margin:0 auto 1px'; const qx = cv.getContext('2d'); qx.scale(2, 2); cap(qx, 22, 15, 66, 15, 26, s.c, s.k); qx.fillStyle = '#1a3a2a'; qx.font = '700 14px ' + A.font; qx.textAlign = 'center'; qx.textBaseline = 'middle'; 'OWL'.split('').forEach((ch, i) => qx.fillText(ch, 24 + i*20, 16));
      bt.append(cv, mk('div', '', open ? s.n : s.need + (s.m == 2 ? ' themes' : s.m ? ' trails' : ' words'))); if (open) bt.dataset.live = '1'; bt.dataset.fid = 'sk-' + s.k; if (open) bt.onclick = () => { REC.pk = s.k; saveRec(); reopen(0); }; row.appendChild(bt); });
    card.appendChild(row);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:3px 0 2px', 'Word journal: ' + j.length + ' of ' + BANK.length + ' different words found'));
    const jg = mk('div', 'display:grid;grid-template-columns:repeat(9,1fr);gap:2px 3px'); jg.dataset.gp = 'ww-journal';
    BANK.slice().sort().forEach(wd => { const f = j.includes(wd), d = mk('div', 'font-size:9px;font-weight:700;line-height:12px;text-align:center;border-radius:4px;overflow:hidden;' + (f ? 'background:#DCEBC6;color:#1a3a2a' : 'background:#EDE9D8;color:#A9A498'), f ? wd : wd.replace(/./g, '-')); d.dataset.jw = f ? '1' : '0'; jg.appendChild(d); });
    card.appendChild(jg); }
    const ok = mk('button', 'display:block;margin:6px auto 0;border:none;border-radius:999px;padding:6px 24px;font-family:' + A.font + ';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'ww-ok'; ok.dataset.live = '1'; ok.dataset.fid = 'ok'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); helpEl.appendChild(mk('style', '', '[data-gp="ww-card"] [data-kb="1"]{outline:3px solid #C0392B;outline-offset:1px}')); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const a = helpEl ? [...helpEl.querySelectorAll('[data-live="1"]')] : []; if (!a.length) return; let i = a.indexOf(document.activeElement); i = i < 0 ? (e.shiftKey ? a.length - 1 : 0) : (i + (e.shiftKey ? a.length - 1 : 1)) % a.length; kbFoc = true; focId = a[i].dataset.fid || ''; ringOn(a[i]); return; }
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }
    if ((e.key == 'Enter' || e.key == ' ') && e.target && e.target.dataset && e.target.dataset.live) { e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* a focused tab or button of the card is pressed, not the card closed */ if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (/^(Arrow|[wasdnfhqclWASDNFHQCL]$)/.test(e.key)) { e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown', helpKey, true);
  const step = dt => { t += dt; if (paused) { if (padT > 0) padT -= dt; return; }   /* 42u: nothing moves in a pause */ msgT = Math.max(0, msgT - dt); if (overT > 0) overT -= dt; if (askNew > 0) askNew -= dt; if (lockT > 0) lockT -= dt; if (shake > 0) shake -= dt; if (wrongL) { wrongL.t -= dt; if (wrongL.t <= 0) wrongL = null; }
    for (const o of pops) o.life -= dt; pops = pops.filter(o => o.life > 0); for (const o of parts) { o.t -= dt; o.x += o.vx*dt; o.y += o.vy*dt; o.vy += 260*dt; } parts = parts.filter(o => o.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && bq.length && st == 'play') { const b = bq.shift(); ban = {txt:b[0], t:b[1]}; }
    if (st == 'play' && nextT > 0) { nextT -= dt; if (nextT <= 0) { nextT = 0; make(); } }   /* the cleared page stays in view for a moment; the clock waits */
    else if (st == 'play' && (trail || hunt || day)) tT += dt;
    else if (st == 'play' && !quiz && !calm) { timeLeft -= dt; const sec = Math.ceil(timeLeft); if (sec != lastSec) { if (sec == 10 && lastSec > 10) later('10 SECONDS LEFT', 1.4); if (sec <= 5 && sec > 0 && sec < lastSec) A.tone(880,.03,'square',.02); lastSec = sec; }
      if (timeLeft <= 0) { timeLeft = 0; sel = null; anchor = null; quiz = learn2(host, api, 'TIME\'S UP! ANSWER FOR 30 MORE SECONDS', () => { quiz = false; timeLeft = 30; tMax = Math.max(tMax, 30); lastSec = 99; }, endGame); } } };
  const offL = A.loop(dt => { step(dt); draw(); });
  // ---- save & resume (Save & leave, reloads, closing the browser). The old fields (v:1), plus wf (words found this game). ----
  const mkSnap = () => ({v:1, N, grid:grid.map(r => r.slice()), words:words.map(x => ({...x})), found:found.slice(), score, round, timeLeft, wf});
  // a loaded game that is not continued yet stays saved; a save that cannot be read is handed back untouched until a new game is being played
  const snapFn = () => { if (side() && st != 'ready') return badSnap || null;   /* a quiet walk or a clue trail is never the saved game */ if (st == 'play' && grid) { if (nextT > 0) { nextT = 0; make(); } return mkSnap(); } if (st == 'ready' && resumed) return mkSnap(); return st == 'ready' ? (badSnap || null) : null; }; api.snap && api.snap(snapFn);
  { const R0 = api.resume, num = v => typeof v == 'number' && v === v && v >= 0 && v < 1e12, int = v => num(v) && Math.floor(v) === v;
    if (R0 != null) { let good = false; try { good = R0.v == 1 && int(R0.N) && R0.N >= 4 && R0.N <= 12 && Array.isArray(R0.grid) && R0.grid.length == R0.N && R0.grid.every(r => Array.isArray(r) && r.length == R0.N && r.every(ch => typeof ch == 'string' && ch.length == 1))
          && Array.isArray(R0.words) && R0.words.length > 0 && R0.words.every(x => x && typeof x.wd == 'string' && x.wd.length > 1 && int(x.x0) && int(x.y0) && [-1,0,1].includes(x.dx) && [-1,0,1].includes(x.dy) && (x.dx || x.dy) && x.x0 < R0.N && x.y0 < R0.N && int(x.x0 + x.dx*(x.wd.length-1)) && int(x.y0 + x.dy*(x.wd.length-1)) && x.x0 + x.dx*(x.wd.length-1) < R0.N && x.y0 + x.dy*(x.wd.length-1) < R0.N)
          && Array.isArray(R0.found) && R0.found.every(x => typeof x == 'string') && R0.found.length < R0.words.length && num(R0.score) && int(R0.round) && R0.round >= 1 && num(R0.timeLeft); } catch(e) { good = false; }
      if (good) { N = R0.N; grid = R0.grid.map(r => r.slice()); words = R0.words.map(x => ({wd:x.wd, x0:x.x0, y0:x.y0, dx:x.dx, dy:x.dy})); found = R0.found.filter(x => words.some(q => q.wd == x)); score = R0.score; round = R0.round; timeLeft = R0.timeLeft; tMax = Math.max(timeLeft, A.D(150, 120, 100) + 10*A.U('time')); wf = num(R0.wf) ? Math.floor(R0.wf) : found.length; api.score(score); resumed = true; st = 'ready'; }
      else { badSnap = R0; console.error('[save] words: saved game not readable, left untouched'); } } }
  A._dbg = A._dbg || {}; A._dbg.words = () => ({
    gp: () => ({day, dKey, dStars, dNewS, dayOpen:dayOpen(), dayNo:dayNo(), DN, DSTAR, DAY_NEED, dToday:dToday(), med:MED.map((m, i) => mLv(i)), mPts:mPts(), gotMed, ribNew, medSeen:medSeen.slice(), mNext:MED.map((m, i) => mNext(i)), RIB_NEED, st, hunt, hTheme, hHints, hRev:{...hRev}, huntOpen:huntOpen(), HN, HUNT_NEED, TH:TH.map(x => ({n:x.n, w:x.w.slice()})), fernOK:fernOK(), kbFoc, focId, foc:document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fid || '' : '', hintW:hintW() ? hintW().wd : '', stray:hunt && grid ? stray() : false, bank:BANK.slice(), paused, padT, trail, tT, tV, tDone, tHints, hl, tWon, tNew, tSk, trailOpen:trailOpen(), helpPage, TN, TRAIL_NEED, LANT_NEED, cur:curW() && {...curW()}, clues:Object.keys(CLUE).length, clueBad:BANK.filter(x => !CLUE[x] || CLUE[x].toUpperCase().split(/[^A-Z]+/).includes(x) || CLUE[x].length > 84), lockM, calm, cw, cp, peek, lockT, calmOpen:calmOpen(), N, score, round, timeLeft, tMax, wf, quiz:!!quiz, resumed, helpOpen, touch:TOUCH, rec:REC, recBad, look:skNow().k, newSk, newBest, msg:msgT > 0 ? msg : '', ban:ban ? ban.txt : '', bq:bq.map(b => b[0]), pops:pops.map(o => o.txt), parts:parts.length, bad:!!badSnap, overT, nextT, kb, cx, cy, anchor, sel:sel && {a:sel.a, b:sel.b}, wrong:!!wrongL, shake, askNew, S:grid ? S() : 0, OX:grid ? OX() : 0, OY, btns:btns(), HB:btns().find(b => b.k == 'help') || null,
      grid:grid ? grid.map(r => r.join('')) : null, words:words ? words.map(x => ({...x, f:found.includes(x.wd)})) : null, found:found ? found.slice() : null, journal:jr()}),
    help:openHelp, go, huntGo:i => go(false, false, i), dayGo:() => go(false, false, null, true), plan:dayPlan, later, art:{sunAt, star}, press, endCalm, pause, resume, blur:onBlur, vis:onVis, hint, snapNow:() => snapFn(), clue:k => CLUE[k], hit:(a, b) => { const L = line(a, b); return L ? hit(L) : false; }, sim:s2 => { for (let k = 0; k < Math.round(s2/.05); k++) step(.05); },
    set:o => { if (o.day != null) dayFix = o.day; if (o.padT != null) padT = o.padT; if (o.tT != null) tT = o.tT; if (o.rec) { Object.assign(REC, o.rec); saveRec(); } if (o.timeLeft != null) timeLeft = o.timeLeft; if (o.score != null) { score = o.score; api.score(score); } if (o.overT != null) overT = o.overT; if (o.w != null) REC.w = o.w; if (o.rc != null) REC.rc = o.rc; if (o.bs != null) REC.bs = o.bs; if (o.best0 != null) best0 = o.best0; if (o.cell) grid[o.cell.y][o.cell.x] = o.cell.ch; }});
  return () => { offK(); offL(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); c.removeEventListener('pointerdown', pd); c.removeEventListener('pointermove', pm); c.removeEventListener('pointerup', pu); c.removeEventListener('pointercancel', pc); closeHelp(); saveRec(); try { delete A._dbg.words; } catch(e) {} };
}});

// =====================================================================================================
// STREAM FIXER: turn pipes so the springs' water reaches every pond and flows through every tree, then release it. No timer:
// beavers, rocks, frozen pipes, sludge and leaks make it tricky. Every level is generated from a real solution.
// =====================================================================================================
A.register('pipes', { mount(host, api){
  // 40c (Games Polish, lap 1): everything is drawn (no emoji), a centred wrapper that also holds the How to play card, real buttons on the start
  // screen (they were invisible zones), keys for the whole game, pops and sparks, an end screen guard, records and pipe looks on this device, and
  // save fixes (a loaded game that was closed again was lost; a save that cannot be read was thrown away; the wait before the next level is counted
  // by the game loop). The level generator, the water rules, the dangers and every score line are the old lines.
  // 42n (Games Polish, lap 2): a turn the other way (right-click, a held finger, Shift and Space), a Speedrun clock that stops (round button, or when
  // the window is left), and DRY SEASON: boards with a turn budget, no troubles, no points, its own records, opens after 5 fixed streams.
  // 44j (Games Polish, lap 3): the keyboard opens the card (H), picks the other games (D, B) and stops the Speedrun clock (Q); Tab and Enter work on the card;
  // the DAILY BOARD: one generated board a day (the same for everyone), turns counted against par, stamps, kept on this device, opens after 3 fixed streams.
  // 46b (Games Polish, lap 4): the card can be read in a game (H, a round button beside the board, the PAUSED screen of a Speedrun); bronze, silver and gold
  // medals read from the records already kept (top level, best Dry Season row, days fixed), a Medals page, the Glass pipes for 5 medal points, days in a row.
  // 48e (Games Polish, lap 5): MILL STREAM, twelve boards where pipes with a numbered cog turn their twin the other way, water wheels, the Moss pipes;
  // the banner queue holds six and skips repeats; fixing level 5 no longer calls out pipes that were not earned; the suns moved off the round button.
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:600px;margin:0 auto'; wrap.dataset.gp='sf-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 480, 600); c.style.touchAction = 'none';
  const INK='#2B2A26', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), TAP=TOUCH?'Tap':'Click';
  // Sides: 1 up, 2 right, 4 down, 8 left. Tiles: {k, m, sol, ...}
  //  k: 'pipe' (straight/elbow/T/cross by mask), 'src' spring, 'pond' goal end, 'tree' goal pipe the water flows THROUGH,
  //     'bridge' over/under crossing (two separate straight pipes), 'valve' straight pipe you open/close by tapping.
  // Dangers (no timer): beavers block a pipe, rocks fall on tiles, frozen pipes can't turn for a few moves, sludge must be filtered,
  // and releasing water while pipes leak costs a heart.
  const DIRS = [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]], OPP = {1:4,2:8,4:1,8:2}, DV = {1:[0,-1],2:[1,0],4:[0,1],8:[-1,0]};
  const rot = m => ((m << 1) | (m >> 3)) & 15, bits = m => [1,2,4,8].filter(b => m & b);
  const rng = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
  let st = 'ready', N, T, level = 1, score = 0, hearts = 3, moves = 0, srcs = [], flow = null, release = null, msg = '', msgT = 0, t = 0, speed = false, runT = 0, events = 0, quiz = false;
  let resumed=false, badSnap=null, overT=0, nextT=0, pops=[], parts=[], bq=[], helpOpen=false, helpEl=null, newSk='', saidBest=false, best0=0, kb=false, hov=null, shake=0, askRe=0, askNew=0, runLv=0, fails=0, bgP=null, bgN=-1, fdt=0, danT=null, dryT=0, mode='c', dN=1, dBud=0, dDone=0, dNew=false, dEnd=0, dWhy='', paused=false, padT=0, hold=null, helpPage=0, bgK='', tNeed=0, tDay=0, tPar=false, tNew=false, tBest=false, dOff=0, newMed=0, wN=1, wDone=0, wNeed=0, wPar=false, wNew=false, wWhy='', twins=[];
  const NEED_D=5, STONE=5, NEED_T=3, BIRCH=3, NEED_W=8, WB=12, MOSS=12, MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const rotA = new WeakMap(), twOf = new WeakMap();
  // records live on this device only (like wl-farm-rec). They only ever go up.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-pipes-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-pipes-rec',JSON.stringify(REC)); }catch(e){} };
  const inc=(k,n)=>{ REC[k]=rn(k)+(n==null?1:n); };
  // 46b medals: nothing new is stored. They are worked out from the records each time (tl top level fixed, db best Dry Season row, yd days fixed on the Daily Board).
  const CMED=[4,8,12], DMED=[2,4,7], TMED=[1,4,10], GLASS=5, MN=['','Bronze','Silver','Gold'], MC=['','#C98B5A','#C9CCD1','#F2C14E'], MD=['','#8E5A33','#8A8E96','#B98F23'];
  const medOf=(v,L)=>v>=L[2]?3:v>=L[1]?2:v>=L[0]?1:0, medL=m=>m=='d'?DMED:m=='t'?TMED:CMED, medV=m=>rn(m=='d'?'db':m=='t'?'yd':'tl'), medM=m=>medOf(medV(m),medL(m)), medPts=()=>medM('c')+medM('d')+medM('t');
  const medWhat=(m,n)=>m=='d'?'fix '+n+' boards in one round':m=='t'?'fix the board on '+n+(n==1?' day':' days'):'fix level '+n;
  const medLine=m=>{ const t2=medM(m), L=medL(m); return (newMed&&st=='over'?'New: the '+MN[newMed]+' medal! ':'')+(t2>=3?'You hold the Gold medal here.':(t2?'Next, ':'')+MN[t2+1]+' medal: '+medWhat(m,L[t2])); };
  const rowDays=()=>{ const yh=days('yh'), td=dayIx(); let d=yh.includes(td)?td:td-1, n=0; while(yh.includes(d)){ n++; d--; } return n; };
  const medUp=(m0,m1,p0,dl)=>{ if(m1<=m0||A.immortal)return false; newMed=m1; A.tone(880,.09,'triangle',.05,dl||0); A.tone(1175,.14,'triangle',.05,(dl||0)+.1); if(p0<GLASS&&medPts()>=GLASS){ REC.pk='glass'; newSk='Glass'; } return true; };
  const SK=[{k:'clay',n:'Clay Pipes',need:0},{k:'bamboo',n:'Bamboo',need:3},{k:'copper',n:'Copper',need:6},{k:'gold',n:'Gold Star',need:10},{k:'stone',n:'Stone',need:STONE,m:1},{k:'birch',n:'Birch',need:BIRCH,y:1},{k:'glass',n:'Glass',need:GLASS,g:1},{k:'moss',n:'Moss',need:MOSS,w:1}];   // pipe looks, earned by the highest level fixed
  const has=s=>(s.w?rn('wt'):s.g?medPts():s.y?rn('yd'):s.m?rn('db'):rn('tl'))>=s.need, dOpen=()=>rn('lv')>=NEED_D, tOpen=()=>rn('lv')>=NEED_T, wOpen=()=>rn('lv')>=NEED_W;
  // 44j the Daily Board: the day is the player's own calendar day, counted in whole days; the stamps are two lists of days in the records
  const dayIx=()=>{ const d=new Date(); return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)+dOff; }, dayName=ix=>{ const d=new Date(ix*864e5); return MON[d.getUTCMonth()]+' '+d.getUTCDate(); };
  const days=k=>Array.isArray(REC[k])?REC[k].filter(v=>typeof v=='number'&&v===v&&v>0&&v<1e7).map(Math.floor):[];
  const tBestNow=()=>rn('ytd')==dayIx()?rn('ytt'):0;
  const tune=()=>{ [523,659,784,1047].forEach((f,i)=>A.tone(f,.1,'triangle',.04,.3+i*.09)); };
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&has(s)?s.k:'clay'; };
  const say = (s2, tt) => { msg = s2; msgT = tt || 3; }, later = (s2, tt) => { if ((msgT > 0 && msg == s2) || bq.some(b => b[0] == s2)) return; bq.push([s2, tt || 1.8]); if (bq.length > 6) bq.shift(); };   /* 48e: six wait (were three), a line already showing or waiting is not added again */
  const pop=(x,y,txt,col,big)=>{ pops.push({x,y,txt,col:col||'#FBF7EE',life:big?1.4:1,big:!!big}); if(pops.length>8)pops.shift(); };
  const burst=(x,y,col,n)=>{ if(A.lowFx)return; for(let i=0;i<(n||10);i++){ const a=Math.random()*Math.PI*2, v=40+Math.random()*110; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:.55,c:col}); } if(parts.length>110)parts.splice(0,parts.length-110); };
  const bank=()=>{ if(A.immortal)return; const old=rn('bs'); if(score<=old)return; if(best0>0&&score>best0&&!saidBest){ saidBest=true; later('NEW BEST SCORE: your old best was '+A.fmt(best0)); } REC.bs=score; saveRec(); };
  // ---------- level generator: always solvable (the scrambled tiles are a real solution turned around) ----------
  const make = (lv, alt) => { const R = rng(lv * 7919 + 13 + (alt ? alt * 104729 : 0)); N = Math.min(8, 4 + Math.floor((lv+1)/2)); const nS = Math.min(3, 1 + Math.floor((lv-1)/3));
    T = Array.from({length:N}, () => Array.from({length:N}, () => ({k:'pipe', m:0})));
    const seen = new Set(), front = []; srcs = [];
    const edgeCells = []; for (let i = 0; i < N; i++) edgeCells.push([0,i],[N-1,i],[i,0],[i,N-1]);
    while (srcs.length < nS) { const [x,y] = edgeCells[Math.floor(R()*edgeCells.length)]; if (srcs.some(s2 => Math.abs(s2.x-x) + Math.abs(s2.y-y) < 3)) { if (R() < .98) continue; } srcs.push({x,y}); seen.add(x+','+y); T[y][x].k = 'src'; }
    // long winding paths (depth-first) from every spring; when a path is boxed in it may hop over a straight pipe with a bridge
    const stacks = srcs.map(s2 => [[s2.x, s2.y]]);
    const nbrs = (x, y) => DIRS.map(([b,dx,dy]) => [b, x+dx, y+dy]).filter(([, nx, ny]) => nx>=0&&ny>=0&&nx<N&&ny<N&&!seen.has(nx+','+ny));
    let guard = 0;
    while (stacks.some(sk => sk.length) && guard++ < 5000) { const live = stacks.filter(sk => sk.length), sk = live[Math.floor(R()*live.length)], [x, y] = sk[sk.length-1], opts = nbrs(x, y);
      if (opts.length) { const [b, nx, ny] = opts[Math.floor(R()*opts.length)]; T[y][x].m |= b; T[ny][nx].m |= OPP[b]; seen.add(nx+','+ny); sk.push([nx, ny]); continue; }
      let hopped = false;
      if (lv >= 3 && T[y][x].k == 'pipe') for (const [b, dx, dy] of DIRS.slice().sort(() => R() - .5)) { const bx = x+dx, by = y+dy, cx2 = x+2*dx, cy2 = y+2*dy; if (cx2<0||cy2<0||cx2>=N||cy2>=N || seen.has(cx2+','+cy2)) continue; const B = T[by][bx], perp = (b == 2 || b == 8) ? 5 : 10;
        if (B.k == 'pipe' && B.m == perp) { T[y][x].m |= b; B.k = 'bridge'; B.m = 15; T[cy2][cx2].m |= OPP[b]; seen.add(cx2+','+cy2); sk.push([cx2, cy2]); hopped = true; break; } }
      if (!hopped) sk.pop(); }
    // 4-way splitters: some T-junctions get their 4th side joined to a neighbour (a small loop never leaks)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const Ti = T[y][x]; if (Ti.k != 'pipe' || bits(Ti.m).length != 3 || R() > (lv >= 2 ? .45 : .2)) continue; const b = [1,2,4,8].find(b2 => !(Ti.m & b2)), [, dx, dy] = DIRS.find(d => d[0] == b), nx = x+dx, ny = y+dy;
      if (nx<0||ny<0||nx>=N||ny>=N) continue; const Tn = T[ny][nx], dn = bits(Tn.m).length; if (Tn.k == 'pipe' && dn >= 2 && dn <= 3) { Ti.m |= b; Tn.m |= OPP[b]; } }
    // goals: every dead end is a pond; some pipes become trees (water flows through and they bloom)
    const pipes2 = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const Ti = T[y][x]; if (Ti.k != 'pipe') continue; const d = bits(Ti.m).length; if (d == 1) Ti.k = 'pond'; else if (d == 2) pipes2.push(Ti); }
    for (let k = 0, want = Math.min(pipes2.length, 1 + Math.ceil(lv/2)); k < want; k++) { const i = Math.floor(R()*pipes2.length); pipes2.splice(i,1)[0].k = 'tree'; }
    // some straight pipes become valves (start closed sometimes)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const Ti = T[y][x]; if (Ti.k == 'pipe' && (Ti.m == 5 || Ti.m == 10) && lv >= 3 && R() < .12) { Ti.k = 'valve'; Ti.open = R() < .5; } }
    // remember the solution, then scramble rotations
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const Ti = T[y][x]; Ti.sol = Ti.m; if (Ti.k != 'src' && Ti.k != 'bridge' && Ti.k != 'valve' && Ti.m != 15) {   /* 33d: a valve cannot be turned (a tap opens or closes it), so it is never scrambled */ const k = Math.floor(R()*4); for (let q = 0; q < k; q++) Ti.m = rot(Ti.m); } }
    moves = 0; events = 0; runT = 0; release = null; danT = null; dryT = 0; cx = clamp(cx, 0, N-1); cy = clamp(cy, 0, N-1); compute(); };
  // 42n Dry Season: board dN is its own generated board; the budget is the turns its known answer needs (either way round) plus a margin that shrinks
  const makeD = () => { make(Math.min(dN, 14), dN); let need = 0; for (const row of T) for (const Ti of row) { if (Ti.k == 'valve') { if (!Ti.open) need++; continue; } let k = 0, m = Ti.m; while (m != Ti.sol && k < 4) { m = rot(m); k++; } need += Math.min(k, 4 - k); }
    dBud = need + Math.max(2, Math.ceil(need * Math.max(.15, .6 - .1*(dN-1)))); dEnd = 0; hold = null; };
  // 44j Daily Board: today's board (the old generator, a seed from the day), par = the turns its known answer needs either way round. Turns made today are kept in the records (`yp`) and put back.
  const makeT = fresh => { tDay = dayIx(); make(4 + tDay % 5, 5000 + tDay % 200000); let need = 0; for (const row of T) for (const Ti of row) { if (Ti.k == 'valve') { if (!Ti.open) need++; continue; } let k = 0, m = Ti.m; while (m != Ti.sol && k < 4) { m = rot(m); k++; } need += Math.min(k, 4 - k); } tNeed = need; dEnd = 0; hold = null;
    const P = REC.yp, fl = T.flat(), turns = Ti => Ti.k != 'src' && Ti.k != 'bridge' && Ti.k != 'valve' && Ti.sol != 15; if (fresh || !P || typeof P != 'object' || P.d !== tDay || !Array.isArray(P.m) || P.m.length != fl.length || typeof P.mv != 'number' || !(P.mv >= 0 && P.mv < 1e6)) return;
    const fits = (Ti, v) => { if (Ti.k == 'valve') return v === 0 || v === 1; if (!turns(Ti)) return true; let m = Ti.sol; for (let k = 0; k < 4; k++) { if (m === v) return true; m = rot(m); } return false; }; if (!fl.every((Ti, i) => fits(Ti, P.m[i]))) return;
    fl.forEach((Ti, i) => { if (Ti.k == 'valve') Ti.open = !!P.m[i]; else if (turns(Ti)) Ti.m = P.m[i]; }); moves = Math.floor(P.mv); compute(); };
  // 48e Mill Stream: board wN of 12 is its own generated board. Some plain pipes are twins (the same number on a cog): a turn of one turns the other the opposite way.
  // They are mixed up together from the answer, so the answer can always be reached. Some trees are water wheels (only the picture differs). Par is counted like the Daily Board.
  const wNext = () => { const wt = rn('wt'); if (wt < WB) return wt + 1; const wq = days('wq'); for (let i = 1; i <= WB; i++) if (!wq.includes(i)) return i; return 1; };
  const makeW = () => { make(Math.ceil(wN/2) + 1, 9000 + wN); const R = rng(wN*4447 + 71), fl = T.flat(), tr = fl.filter(Ti => Ti.k == 'tree'), pp = fl.filter(Ti => Ti.k == 'pipe' && Ti.sol != 15);
    for (let i = 0, n = Math.min(tr.length, 1 + Math.floor(wN/4)); i < n; i++) tr.splice(Math.floor(R()*tr.length), 1)[0].wh = 1;
    twins = []; for (let i = 0, n = Math.min(6, 1 + Math.floor(wN/2)); i < n && pp.length >= 2; i++) { const a = pp.splice(Math.floor(R()*pp.length), 1)[0], b = pp.splice(Math.floor(R()*pp.length), 1)[0], k = 1 + Math.floor(R()*3); a.m = a.sol; b.m = b.sol; for (let q = 0; q < k; q++) { a.m = rot(a.m); b.m = rot(rot(rot(b.m))); } a.tw = b.tw = i + 1; twOf.set(a, b); twOf.set(b, a); twins.push([a, b]); }
    let need = 0; for (const Ti of fl) { if (Ti.k == 'valve') { if (!Ti.open) need++; continue; } if (Ti.tw) continue; let k = 0, m = Ti.m; while (m != Ti.sol && k < 4) { m = rot(m); k++; } need += Math.min(k, 4 - k); }
    for (const [a, b] of twins) { let best = 4; for (let j = 0; j < 4; j++) { let ma = a.m, mb = b.m; for (let q = 0; q < j; q++) { ma = rot(ma); mb = rot(rot(rot(mb))); } if (ma == a.sol && mb == b.sol) best = Math.min(best, j, 4 - j); } need += best; }
    wNeed = need; dEnd = 0; hold = null; compute(); };
  const keepT = () => { if (mode != 't' || A.immortal || !T) return; REC.yp = {d:tDay, mv:moves, m:T.flat().map(Ti => Ti.k == 'valve' ? (Ti.open ? 1 : 0) : Ti.m)}; saveRec(); };
  const chk = () => { if (mode != 'd') return; if (dBud - moves <= 0 && !flow.done) { if (dEnd <= 0) dEnd = .8; } else dEnd = 0; };
  // ---------- water flow (used for the live preview and for the release) ----------
  const blocked = Ti => Ti.beaver || Ti.rock || (Ti.k == 'valve' && !Ti.open);
  const compute = () => { const wet = new Map(), leaks = [], order = []; const q = [];
    srcs.forEach(s2 => { const Ti = T[s2.y][s2.x]; wet.set(s2.x+','+s2.y, {clean:true}); order.push([s2.x,s2.y]); bits(Ti.m).forEach(b => q.push([s2.x, s2.y, b, true])); });
    const seenS = new Set();
    while (q.length) { const [x,y,b,clean] = q.shift(), [, dx, dy] = DIRS.find(d => d[0] == b), nx = x+dx, ny = y+dy;
      if (nx<0||ny<0||nx>=N||ny>=N) { leaks.push([x,y,b]); continue; }
      const Tn = T[ny][nx], ent = OPP[b]; if (!(Tn.m & ent) || blocked(Tn)) { if (!blocked(Tn)) leaks.push([x,y,b]); continue; }
      const key = nx+','+ny+','+ent; if (seenS.has(key)) continue; seenS.add(key);
      const cl = clean && !(Tn.dirty && !Tn.filter); const prev = wet.get(nx+','+ny); wet.set(nx+','+ny, {clean: cl || (prev && prev.clean), ax: Tn.k == 'bridge' ? ((prev && prev.ax) || 0) | (ent == 1 || ent == 4 ? 1 : 2) : 0}); order.push([nx,ny]);
      const outs = Tn.k == 'bridge' ? [OPP[ent]] : bits(Tn.m).filter(o => o != ent); outs.forEach(o => q.push([nx, ny, o, cl])); }
    const goals = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (T[y][x].k == 'pond' || T[y][x].k == 'tree') goals.push({x, y, ok: !!(wet.get(x+','+y) || {}).clean});
    flow = {wet, leaks, goals, order, done: goals.every(g2 => g2.ok) && !leaks.length}; return flow; };
  const S = () => Math.floor(Math.min(w - 40, h - 190) / (N || 4)), OX = () => (w - S()*(N || 4))/2, OY = 64;
  const tc = (x, y) => [OX() + (x + .5)*S(), OY + (y + .5)*S()];
  // ---------- dangers (every few moves on harder levels; they only block or slow, nothing is ever lost) ----------
  const freeze = Ti => { Ti.frozen = 3; say('A pipe froze: it cannot turn for 3 moves.'); return 'Frozen'; };
  const danger = () => { if (level < 2) return; events++; const R = Math.random(), cells = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const Ti = T[y][x]; if (Ti.k != 'src' && !Ti.beaver && !Ti.rock) cells.push([Ti, x, y]); } if (!cells.length) return; const [Ti, x, y] = cells[Math.floor(Math.random()*cells.length)]; let nm;
    if (R < .3) { Ti.beaver = true; nm = 'Beaver'; say('A beaver plugged a pipe! '+TAP+' it to shoo it away.'); }
    else if (R < .55 && level >= 3) { Ti.rock = 2; nm = 'Rock'; say('A rock fell! '+TAP+' it twice to break it.'); }
    else if (R < .8) nm = freeze(Ti);
    else if (level >= 4) { Ti.dirty = true; Ti.filter = false; nm = 'Sludge'; say('Sludge! '+TAP+' the sludgy pipe to add a filter.'); }
    else nm = freeze(Ti);
    A.tone(160,.15,'sawtooth',.04); const [px, py] = tc(x, y); pop(px, py - S()*.32, nm, '#F6C7B8'); danT = {x, y, t:1.4}; };
  const every = () => A.D(12, 9, 7);
  const tapTile = (x, y, ccw) => { const Ti = T && T[y] && T[y][x]; if (!Ti || release || nextT > 0 || paused || (mode == 'd' && dBud - moves <= 0)) return; let did = 0; const [px, py] = tc(x, y), s = S(), up = py - s*.32;
    if (Ti.beaver) { Ti.beaver = false; A.sfx('blip'); pop(px, up, 'Shoo!'); burst(px, py, '#A47548', 8); }
    else if (Ti.rock) { Ti.rock--; A.tone(120,.06,'square',.05); pop(px, up, Ti.rock ? 'Once more' : 'Broken!'); burst(px, py, '#A9A498', Ti.rock ? 5 : 10); }
    else if (Ti.dirty && !Ti.filter) { Ti.filter = true; A.sfx('coin'); pop(px, up, 'Filter on'); burst(px, py, '#C3CB7A', 8); }
    else if (Ti.k == 'valve') { Ti.open = !Ti.open; A.tone(500,.05,'square',.04); say(Ti.open ? 'Valve OPEN: water goes through.' : 'Valve CLOSED: water stops here.'); }
    else if (Ti.frozen) { A.sfx('bad'); say('That pipe is frozen for '+Ti.frozen+' more move'+(Ti.frozen > 1 ? 's' : '')+'.'); return; }
    else if (Ti.k == 'src' || Ti.k == 'bridge' || Ti.m == 15) { A.sfx('bad'); pop(px, up, Ti.k == 'src' ? 'A spring cannot turn' : Ti.k == 'bridge' ? 'A bridge cannot turn' : 'A cross cannot turn', '#F6C7B8'); return; }
    else { Ti.m = ccw ? rot(rot(rot(Ti.m))) : rot(Ti.m); if (!A.lowFx) rotA.set(Ti, ccw ? Math.PI/2 : -Math.PI/2); const tw = mode == 'w' ? twOf.get(Ti) : null; if (tw) { tw.m = ccw ? rot(tw.m) : rot(rot(rot(tw.m))); if (!A.lowFx) rotA.set(tw, ccw ? -Math.PI/2 : Math.PI/2); } did = 1; A.tone((ccw ? 330 : 380) + flow.wet.size*12, .04, 'triangle', .04); }
    moves++; for (const row of T) for (const T2 of row) if (T2.frozen && T2 !== Ti) T2.frozen--;
    if (mode == 'c' && moves % every() == 0) danger(); const was = flow.done; compute(); if (flow.done && !was) { A.tone(660,.06,'triangle',.04); A.tone(880,.08,'triangle',.04,.07); say('Every plant is reached and nothing leaks: release the water!', 2.2); } chk(); keepT(); return did; };
  // ---------- release the water ----------
  const doRelease = () => { if (release || st != 'play' || nextT > 0 || quiz || paused) return; compute();
    if (mode != 'c' && !flow.done) { const dry = flow.goals.filter(g2 => !g2.ok).length, nl = flow.leaks.length; dryT = 2; A.tone(240,.08,'triangle',.04); say('Not yet: '+(dry ? dry+(dry == 1 ? ' plant is' : ' plants are')+' dry' : '')+(dry && nl ? ', ' : '')+(nl ? nl+(nl == 1 ? ' open end' : ' open ends') : '')+'. This costs nothing.'); return; } release = {t:0, n:flow.order.length, hit:new Set()}; askRe = 0; A.tone(300,.3,'sine',.05); };
  const endGame = () => { quiz = false; st = 'over'; overT = .7; bq.length = 0; A.sfx('over'); if (!A.immortal) inc('g'); bank(); if (!A.immortal) saveRec(); api.over(score); };
  const endW = why => { st = 'over'; overT = .7; wWhy = why; hold = null; bq.length = 0; A.sfx('over'); };
  const endD = why => { st = 'over'; overT = .7; dWhy = why; dEnd = 0; hold = null; bq.length = 0; A.sfx('over'); if (!A.immortal) { inc('dg'); saveRec(); } };
  const finishRelease = () => { const f = compute(); release = null;
    if (mode == 't') { if (!f.done) return; A.sfx('win'); tune(); tPar = moves <= tNeed; tNew = false; tBest = false; pop(w/2, OY + S()*N/2, 'Today is fixed', '#F6E3A1', true);
      if (!A.immortal) { const yh = days('yh'), yq = days('yq'), old = tBestNow(); if (!yh.includes(tDay)) { tNew = true; yh.push(tDay); REC.yh = yh.slice(-40); const was = rn('yd'), p0 = medPts(); inc('yd'); if (was < BIRCH && was + 1 >= BIRCH) { REC.pk = 'birch'; newSk = 'Birch'; A.tone(784,.09,'square',.05,.7); A.tone(1047,.12,'square',.05,.8); } medUp(medOf(was, TMED), medOf(was + 1, TMED), p0, 1); }
        if (tPar && !yq.includes(tDay)) { yq.push(tDay); REC.yq = yq.slice(-40); inc('yg'); } if (!old || moves < old) { tBest = old > 0; REC.ytd = tDay; REC.ytt = Math.max(1, moves); } delete REC.yp; saveRec(); }
      if (tPar) burst(w/2, OY + S()*N/2, '#F2C14E', 16); st = 'over'; overT = .7; bq.length = 0; hold = null; return; }
    if (mode == 'w') { if (!f.done) return; wPar = moves <= wNeed; wDone++; A.sfx('win'); tune(); pop(w/2, OY + S()*N/2, 'Board '+wN+' fixed', '#F6E3A1', true); say('Fixed in '+moves+(moves == 1 ? ' turn' : ' turns')+'. Par is '+wNeed+'.'+(wPar ? ' At par!' : ''), 2); if (wPar) burst(w/2, OY + S()*N/2, '#F2C14E', 16);
      if (!A.immortal) { inc('wf'); const old = rn('wt'); if (wN > old) { REC.wt = wN; wNew = true; if (old < MOSS && wN >= MOSS) { REC.pk = 'moss'; newSk = 'Moss'; A.tone(784,.09,'square',.05,.7); A.tone(1047,.12,'square',.05,.8); } } if (wPar) { const wq = days('wq'); if (!wq.includes(wN)) { wq.push(wN); REC.wq = wq.slice(-40); } } saveRec(); }
      if (wN >= WB) { st = 'over'; overT = .7; wWhy = 'all'; bq.length = 0; hold = null; return; } wN++; nextT = .9; return; }
    if (mode == 'd') { if (!f.done) return; const left = dBud - moves; dDone++; A.sfx('win'); pop(w/2, OY + S()*N/2, 'Board '+dN+' fixed', '#F6E3A1', true); say('Fixed with '+left+(left == 1 ? ' turn' : ' turns')+' to spare.', 1.8);
      if (!A.immortal) { inc('dt'); const old = rn('db'), p0 = medPts(); if (dDone > old) { REC.db = dDone; dNew = true; if (old < STONE && dDone >= STONE) { REC.pk = 'stone'; newSk = 'Stone'; later('NEW PIPES: STONE'); A.tone(784,.09,'square',.05,.25); A.tone(1047,.12,'square',.05,.35); } const g0 = newSk; if (medUp(medOf(old, DMED), medOf(dDone, DMED), p0, .5)) { later(MN[newMed].toUpperCase()+' MEDAL: '+dDone+' boards in a row'); if (newSk == 'Glass' && g0 != 'Glass') later('NEW PIPES: GLASS'); } } saveRec(); }
      dN++; nextT = .9; return; }
    if (f.done) { const par = N*N, fast = speed && runT < par*2, trees = f.goals.filter(g2 => T[g2.y][g2.x].k == 'tree').length, gain = Math.round((400 + 100*level + trees*60 + Math.max(0, par - moves)*8) * (fast ? 1.5 : 1));
      score += gain; api.score(score); A.sfx('win'); tune(); say('All watered! +'+gain+(fast ? ' (speedrun: 1.5 times)' : ''), 1.8); pop(w/2, OY + S()*N/2, '+'+A.fmt(gain), '#F6E3A1', true); stat(api,'pipesLevel',level,'max');
      if (!A.immortal) { inc('lv'); inc('pd', f.goals.length - trees); inc('tr', trees); if (!fails) inc('cl'); const old = rn('tl'), p0 = medPts(); if (level > old) { REC.tl = level; const ne = SK.filter(s2 => !s2.m && !s2.y && !s2.g && !s2.w && s2.need > old && s2.need <= level).pop(); if (ne) { REC.pk = ne.k; newSk = ne.n; later('NEW PIPES: '+ne.n.toUpperCase()); A.tone(784,.09,'square',.05,.25); A.tone(1047,.12,'square',.05,.35); } const g0 = newSk; if (medUp(medOf(old, CMED), medOf(level, CMED), p0, .5)) { later(MN[newMed].toUpperCase()+' MEDAL: level '+level+' fixed'); if (newSk == 'Glass' && g0 != 'Glass') later('NEW PIPES: GLASS'); } } }
      runLv++; fails = 0; bank(); if (!A.immortal) saveRec();
      level++; try { const gd = api.gdata ? api.gdata() : {}; if (level > (gd.unlocked||1)) api.setGdata && api.setGdata({unlocked:level}); } catch(e){} nextT = .9; return; }
    if (f.leaks.length) { hearts--; fails++; A.sfx('bad'); shake = .3; const s = S(); for (const [x, y, b] of f.leaks) { const [px, py] = tc(x, y); burst(px + DV[b][0]*s*.5, py + DV[b][1]*s*.5, '#5FB4D6', 9); }
      say(f.leaks.length+' leak'+(f.leaks.length > 1 ? 's' : '')+'! You lost a heart. Fix the open pipe ends.');
      if (hearts <= 0 && !A.immortal) { quiz = true; learn2(host, api, 'OUT OF HEARTS! ANSWER FOR ONE MORE', () => { quiz = false; hearts = 1; }, endGame); }
      else if (hearts == 1) later('LAST HEART: check for open ends before you release', 2.2); }
    else { dryT = 2; A.tone(240,.08,'triangle',.04); say('No leaks, but some plants are still dry ('+f.goals.filter(g2 => !g2.ok).length+' left).'); } };
  const startLvl = () => { let u = 1; try { u = (api.gdata ? api.gdata().unlocked : 1) || 1; } catch(e){} return Math.max(1, u); };
  const reset = (lv) => { level = lv || 1; score = 0; hearts = A.lives(3 + A.U('time')); make(level); api.score(0); runLv = 0; fails = 0; };
  const start = (lv, sp) => { if (helpOpen || overT > 0 || quiz) return false; mode = 'c'; paused = false; dEnd = 0; hold = null; if (resumed) resumed = false; else { speed = !!sp; reset(lv); }
    st = 'play'; badSnap = null; pops = []; parts = []; bq.length = 0; newSk = ''; newMed = 0; saidBest = false; best0 = rn('bs'); nextT = 0; askRe = 0; askNew = 0; msgT = 0; A.sfx('blip'); return true; };
  const startD = () => { if (helpOpen || overT > 0 || quiz || resumed || !dOpen()) return false; mode = 'd'; speed = false; paused = false; dN = 1; dDone = 0; dNew = false; makeD();
    st = 'play'; pops = []; parts = []; bq.length = 0; newSk = ''; newMed = 0; nextT = 0; askRe = 0; askNew = 0; A.sfx('blip'); say('Board 1: '+dBud+' turns. '+(TOUCH ? 'Hold a pipe' : 'Right-click a pipe')+' to turn it the other way.', 4.5); return true; };
  const startT = () => { if (helpOpen || overT > 0 || quiz || resumed || !tOpen()) return false; mode = 't'; speed = false; paused = false; tPar = false; tNew = false; tBest = false; makeT();
    st = 'play'; pops = []; parts = []; bq.length = 0; newSk = ''; newMed = 0; nextT = 0; askRe = 0; askNew = 0; A.sfx('blip'); say(moves > 0 ? 'Today, as you left it: '+moves+(moves == 1 ? ' turn' : ' turns')+' so far. Par is '+tNeed+'.' : 'Today: par is '+tNeed+' turns. Take your time.', 4.5); return true; };
  const startW = () => { if (helpOpen || overT > 0 || quiz || resumed || !wOpen()) return false; mode = 'w'; speed = false; paused = false; wN = wNext(); wDone = 0; wNew = false; wPar = false; makeW();
    st = 'play'; pops = []; parts = []; bq.length = 0; newSk = ''; newMed = 0; nextT = 0; askRe = 0; askNew = 0; A.sfx('blip'); say('Board '+wN+': par is '+wNeed+' turns. A cog pipe turns its twin the other way.', 5); return true; };
  const go1 = () => mode == 'w' ? startW() : mode == 'd' ? startD() : mode == 't' ? startT() : start(startLvl(), false);
  const swap = m => { if (st == 'play' || helpOpen || overT > 0 || quiz || resumed || (m != 'c' && m != 'd' && m != 't' && m != 'w') || (m == 'w' && !wOpen()) || (m == 'd' && !dOpen()) || (m == 't' && !tOpen())) return false; mode = m; st = 'ready'; newSk = ''; newMed = 0; askNew = 0; return true; };
  const showMB = () => st != 'play' && !resumed && !quiz, MB = {x:w/2 - 95, y:h/2 + 110, w:190, h:38}, MB2 = {x:w/2 - 95, y:h/2 + 156, w:190, h:38}, MB3 = {x:w/2 - 95, y:h/2 + 202, w:190, h:38}, PB = {x:w - 24, y:38, r:11};
  const mbPress = m => { m = m == 't' ? 't' : m == 'w' ? 'w' : 'd'; if (helpOpen || overT > 0) return; if (m == 'd' ? !dOpen() : m == 'w' ? !wOpen() : !tOpen()) { openHelp(m == 'd' ? 1 : m == 'w' ? 4 : 2); return; } if (swap(mode == m ? 'c' : m)) A.sfx('blip'); };
  // 46b the card in a game: nothing runs in a game without the clock, so the card may open over it; a Speedrun stops its clock first. Not while water is running or a board is ending.
  const hpg = () => mode == 'w' ? 4 : mode == 'd' ? 1 : mode == 't' ? 2 : 0, clock = () => mode == 'c' && speed, canHelp = () => st != 'play' || (!release && nextT <= 0 && !quiz && dEnd <= 0);
  const helpPlay = () => { if (st != 'play' || helpOpen || !canHelp()) return false; if (clock() && !paused && !pause()) return false; hold = null; hov = null; openHelp(hpg()); return helpOpen; };
  const pause = () => { if (st != 'play' || mode != 'c' || !speed || paused || quiz) return false; paused = true; padT = .35; hold = null; return true; };
  const resume = () => { if (!paused || padT > 0) return false; paused = false; A.sfx('blip'); return true; };
  const onBlur = () => { pause(); }, onVis = () => { if (document.hidden) pause(); }; window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  const restart = () => { if (release || nextT > 0 || paused || dEnd > 0) return; if (askRe > 0) { askRe = 0; if (mode == 'd') { endD('quit'); return; } if (mode == 'w') { endW('quit'); return; } if (mode == 't') { makeT(true); keepT(); say('Board started over: par is '+tNeed+' turns.'); return; } make(level); say('Level restarted.'); } else { askRe = 3; A.tone(300,.05,'triangle',.04); say(mode == 'd' || mode == 'w' ? (TOUCH ? 'Tap End round again to stop here.' : 'Press Z or click End round again to stop here.') : mode == 't' ? (TOUCH ? 'Tap Start over again to put every pipe back.' : 'Press Z or click Start over again to put every pipe back.') : TOUCH ? 'Tap Restart again to start this level over.' : 'Press Z or click Restart again to start this level over.'); } };
  // ---------- input: a finger or the mouse taps; arrows or W A S D move a gold frame, Space turns, Enter releases, Z restarts ----------
  let cx = 0, cy = 0;
  const btns = () => { const y = h/2 + 62, HL = 'How to play'+(TOUCH ? '' : ' (H)'); if (st == 'play') return paused ? [{k:'help', tx:HL, x:w/2 - 72, y, w:144, h:38}] : []; const a = mode != 'c' ? [['help', HL]] : resumed ? [['new', askNew > 0 ? (TOUCH ? 'Sure? Tap again' : 'Sure? Again') : 'New game'+(TOUCH ? '' : ' (N)')], ['help', HL]] : [...(startLvl() > 1 ? [['l1', 'Level 1'+(TOUCH ? '' : ' (1)')]] : []), ['sp', 'Speedrun'+(TOUCH ? '' : ' (S)')], ['help', HL]];
    const bw = 144, gap = 8, x0 = (w - (a.length*bw + (a.length-1)*gap))/2; return a.map(([k, tx], i) => ({k, tx, x:x0 + i*(bw+gap), y, w:bw, h:38})); };
  const press = k => { if (k == 'help') { openHelp(hpg()); return; } if (overT > 0) return;
    if (k == 'new') { if (!resumed) return; if (askNew > 0) { askNew = 0; badSnap = mkSnap(); resumed = false; A.sfx('blip'); } else { askNew = 3; A.tone(300,.05,'triangle',.04); } return; }
    if (k == 'l1') start(1, false); else if (k == 'sp') start(startLvl(), true); };
  const pos = e => { const b = c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width, y:(e.clientY-b.top)*h/b.height}; };
  const pd = e => { if (helpOpen || e.isPrimary === false) return; const rc = e.pointerType == 'mouse' && e.button == 2; if (e.pointerType == 'mouse' && e.button && !rc) return; const o = pos(e); kb = false; hold = null;
    if (st != 'play') { if (quiz || rc) return; const b = btns().find(b2 => o.x >= b2.x && o.x <= b2.x + b2.w && o.y >= b2.y && o.y <= b2.y + b2.h); if (b) { press(b.k); return; }
      if (showMB()) for (const [b2, m2] of [[MB, 'd'], [MB2, 't'], [MB3, 'w']]) if (o.x >= b2.x && o.x <= b2.x + b2.w && o.y >= b2.y && o.y <= b2.y + b2.h) { mbPress(m2); return; } go1(); return; }
    if (paused) { if (rc) return; const b = btns()[0]; if (b && o.x >= b.x && o.x <= b.x + b.w && o.y >= b.y && o.y <= b.y + b.h) { helpPlay(); return; } resume(); return; }
    if (quiz || nextT > 0) return; if (!rc && Math.hypot(o.x - PB.x, o.y - PB.y) <= PB.r + 9) { if (clock()) pause(); else helpPlay(); return; }
    if (o.y > h - 64) { if (rc) return; if (o.x < w/2) doRelease(); else restart(); return; }
    const x = Math.floor((o.x - OX())/S()), y = Math.floor((o.y - OY)/S()); if (x >= 0 && y >= 0 && x < N && y < N) { cx = x; cy = y; if (tapTile(x, y, rc) && !rc) hold = {Ti:T[y][x], x, y, t:0}; } };
  const pu = () => { hold = null; }, noMenu = e => e.preventDefault();
  const pm = e => { if (hold) { const o2 = pos(e); if (Math.floor((o2.x - OX())/S()) != hold.x || Math.floor((o2.y - OY)/S()) != hold.y) hold = null; } if (e.pointerType != 'mouse' || st != 'play' || !T) { hov = null; return; } const o = pos(e), x = Math.floor((o.x - OX())/S()), y = Math.floor((o.y - OY)/S()); hov = x >= 0 && y >= 0 && x < N && y < N ? {x, y} : null; }, pl = () => { hov = null; hold = null; };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerleave', pl); c.addEventListener('pointerup', pu); c.addEventListener('pointercancel', pu); c.addEventListener('contextmenu', noMenu);
  const KD = {arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
  const offK = A.keys(e => { if (e.type != 'keydown' || helpOpen || quiz || e.ctrlKey || e.metaKey || e.altKey) return false; const k = String(e.key).toLowerCase();
    if (st != 'play') { if (e.repeat) return; if (k == ' ' || k == 'enter') { go1(); return; } if (k == 'h') { openHelp(hpg()); return; } if (k == 'd' || k == 'b' || k == 'l') { if (showMB() && !e.shiftKey) mbPress(k == 'b' ? 't' : k == 'l' ? 'w' : 'd'); return; } if (mode != 'c') return false; if (resumed) { if (k == 'n') press('new'); return false; } if (k == '1') { start(1, false); return; } if (k == 's') { start(startLvl(), true); return; } return false; }
    if (k == 'h') { if (!e.repeat) helpPlay(); return; }
    if (paused) { if (k == ' ' || k == 'enter' || k == 'q') { if (!e.repeat) resume(); return; } return false; } if (k == 'q' && mode == 'c' && speed) { if (!e.repeat) pause(); return; } if (nextT > 0) return; const d = KD[k]; if (d) { kb = true; cx = clamp(cx + d[0], 0, N-1); cy = clamp(cy + d[1], 0, N-1); return; }
    if (k == ' ') { if (!e.repeat) { kb = true; tapTile(cx, cy, e.shiftKey); } return; } if (e.repeat) return false;
    if (k == 'enter' || k == 'r') { doRelease(); return; } if (k == 'z') { restart(); return; } return false; });
  // ---------- drawing ----------
  const ol=(q,lw)=>{ q.lineWidth=lw||2.5; q.strokeStyle=INK; q.lineJoin='round'; q.lineCap='round'; };
  const heart=(q,x,y,s,col)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.beginPath(); q.moveTo(0,7); q.bezierCurveTo(-13,-2,-7,-11,0,-4); q.bezierCurveTo(7,-11,13,-2,0,7); q.closePath(); q.fillStyle=col; q.fill(); q.lineWidth=2.2/s; q.strokeStyle=INK; q.lineJoin='round'; q.stroke(); q.restore(); };
  const drop=(q,x,y,s,col)=>{ q.save(); q.translate(x,y); q.scale(s,s); ol(q,2.2/Math.max(.6,s)); q.fillStyle=col||'#5FB4D6'; q.beginPath(); q.moveTo(0,-11); q.bezierCurveTo(10,1,8,10,0,10); q.bezierCurveTo(-8,10,-10,1,0,-11); q.closePath(); q.fill(); q.stroke(); q.restore(); };
  const PC={clay:['#D2AE78','#A9824F'],bamboo:['#BCC77E','#8FA05A'],copper:['#D48E60','#A8643C'],gold:['#E8C24A','#B98F23'],stone:['#BDB8A8','#8C8778'],birch:['#E8E1CB','#B9AD90'],glass:['#CFE6EA','#8FB7C2'],moss:['#A9BD8C','#748A5C']};
  const lockAt=(q,x,y,s)=>{ q.save(); q.translate(x,y); q.scale(s,s); ol(q,2.4/s); q.beginPath(); q.arc(0,-3,5,Math.PI,0); q.stroke(); q.fillStyle='#F2C14E'; rr(q,-7.5,-3,15,12,3); q.fill(); q.stroke(); q.fillStyle=INK; q.beginPath(); q.arc(0,2.5,1.8,0,Math.PI*2); q.fill(); q.restore(); };
  // one pipe piece around (0,0): ink edge, colour, a collar at every end, then the water (1 / 2 = dashed preview clean / sludgy, 3 / 4 = released clean / sludgy)
  const pipeArt=(q,m,s,look,wat,tt)=>{ const W=s*.3, L=clamp(s*.035,1.8,3), col=PC[look]||PC.clay, E=bits(m).map(b=>DV[b]);
    const segs=()=>{ q.beginPath(); for(const [dx,dy] of E){ q.moveTo(0,0); q.lineTo(dx*s/2,dy*s/2); } q.stroke(); }, dot=r=>{ q.beginPath(); q.arc(0,0,r,0,Math.PI*2); q.fill(); };
    q.setLineDash([]); q.lineCap='butt'; q.lineJoin='round'; q.strokeStyle=INK; q.lineWidth=W; segs(); q.fillStyle=INK; dot(W/2);
    q.strokeStyle=col[0]; q.lineWidth=W-2*L; segs(); q.fillStyle=col[0]; dot(W/2-L);
    for(const [dx,dy] of E){ const th=s*.1, hw=W/2+L*.6, a=s/2-th, X=dx?(dx>0?a:-s/2):-hw, Y=dy?(dy>0?a:-s/2):-hw, ww=dx?th:hw*2, hh=dy?th:hw*2; q.fillStyle=col[1]; q.strokeStyle=INK; q.lineWidth=L*.7; q.fillRect(X,Y,ww,hh); q.strokeRect(X,Y,ww,hh);
      if(look=='stone'){ q.fillStyle='rgba(43,42,38,.42)'; for(const u of [.14,.3]){ q.beginPath(); q.arc(dx*s*u+dy*W*.14*(u>.2?1:-1),dy*s*u+dx*W*.14*(u>.2?1:-1),L*.55,0,Math.PI*2); q.fill(); } }
      if(look=='moss'){ q.fillStyle='#5E7A4E'; for(const [u,v] of [[.13,-.5],[.22,.45],[.32,-.2]]){ q.beginPath(); q.arc(dx*s*u+dy*W*.3*v,dy*s*u+dx*W*.3*v,L*.6,0,Math.PI*2); q.fill(); } }
      if(look=='birch'){ const r=W/2-L; q.lineWidth=L*.6; q.strokeStyle=INK; q.lineCap='round'; q.beginPath(); for(const [u,a2,b2] of [[.16,-1,.1],[.29,-.15,1]]){ q.moveTo(dx*s*u-dy*r*a2,dy*s*u-dx*r*a2); q.lineTo(dx*s*u-dy*r*b2,dy*s*u-dx*r*b2); } q.stroke(); q.lineCap='butt'; }
      if(look=='glass'){ const r=(W/2-L)*.62; q.lineWidth=L*.7; q.strokeStyle='#FBF7EE'; q.lineCap='round'; q.beginPath(); q.moveTo(dx*s*.12-dy*r,dy*s*.12-dx*r); q.lineTo(dx*s*.3-dy*r,dy*s*.3-dx*r); q.stroke(); q.lineCap='butt'; }
      if(look=='bamboo'||look=='gold'){ const r=W/2-L, u=s*.24; q.lineWidth=L*.6; q.strokeStyle=look=='gold'?'#FBF7EE':INK; q.beginPath(); q.moveTo(dx*u-dy*r,dy*u-dx*r); q.lineTo(dx*u+dy*r,dy*u+dx*r); q.stroke(); } }
    if(wat){ const dirty=wat==2||wat==4, full=wat>=3; q.strokeStyle=q.fillStyle=dirty?'#8E9440':'#4FA8CE'; if(full){ q.lineWidth=W*.44; segs(); dot(W*.22); } else { q.lineWidth=W*.3; q.lineCap='round'; q.setLineDash([s*.07,s*.15]); q.lineDashOffset=-(tt||0)*s*.3; segs(); q.setLineDash([]); q.lineCap='butt'; } } };
  // one whole tile around (0,0). o: look, wat, wv / wh (bridge: water on the upright and the level pipe), ok (a pond or tree that has its water), tt (time, 0 when Animations are off)
  const tileArt=(q,Ti,s,o)=>{ const k=Ti.k, W=s*.3, L=clamp(s*.035,1.8,3), look=o.look, tt=o.tt||0, P2=Math.PI*2; q.lineJoin='round';
    if(k=='bridge'){ pipeArt(q,10,s,look,o.wh||0,tt); q.fillStyle='rgba(43,42,38,.34)'; q.fillRect(-W/2-L*1.8,-s*.25,W+L*3.6,s*.5); pipeArt(q,5,s,look,o.wv||0,tt); }
    else pipeArt(q,Ti.m,s,look,k=='src'?3:o.wat||0,tt);
    if(k=='pipe'&&Ti.m==15){ q.fillStyle=(PC[look]||PC.clay)[1]; ol(q,L*.8); q.beginPath(); q.arc(0,0,s*.075,0,P2); q.fill(); q.stroke(); }
    if(k=='src'){ ol(q,L); q.fillStyle='#CFC8B5'; q.beginPath(); q.arc(0,0,s*.33,0,P2); q.fill(); q.stroke(); q.fillStyle='#4FA8CE'; q.beginPath(); q.arc(0,0,s*.22,0,P2); q.fill(); q.stroke(); const u=tt?(tt*.6)%1:.4; q.strokeStyle='#FBF7EE'; q.lineWidth=L*.8; q.globalAlpha=1-u; q.beginPath(); q.arc(0,0,s*(.05+.13*u),0,P2); q.stroke(); q.globalAlpha=1; }
    if(k=='pond'){ ol(q,L); q.fillStyle=o.ok?'#4FA8CE':'#9B8560'; q.beginPath(); q.ellipse(0,0,s*.37,s*.28,0,0,P2); q.fill(); q.stroke();
      if(o.ok){ q.fillStyle='#6FA86A'; ol(q,L*.7); q.beginPath(); q.ellipse(-s*.19,s*.11,s*.1,s*.065,0,.6,P2); q.lineTo(-s*.19,s*.11); q.closePath(); q.fill(); q.stroke();
        const fx=s*.07, fy=0; q.fillStyle='#8CC06E'; for(const sx of [-1,1]){ q.beginPath(); q.arc(fx+sx*s*.075,fy-s*.085,s*.052,0,P2); q.fill(); q.stroke(); } q.beginPath(); q.ellipse(fx,fy,s*.145,s*.105,0,0,P2); q.fill(); q.stroke();
        q.fillStyle=INK; for(const sx of [-1,1]){ q.beginPath(); q.arc(fx+sx*s*.075,fy-s*.09,s*.02,0,P2); q.fill(); } q.beginPath(); q.arc(fx,fy,s*.065,.35,Math.PI-.35); q.stroke(); }
      else { q.strokeStyle='rgba(43,42,38,.45)'; q.lineWidth=L*.6; q.beginPath(); q.moveTo(-s*.15,-s*.05); q.lineTo(-s*.03,s*.03); q.lineTo(-s*.08,s*.12); q.moveTo(s*.05,-s*.12); q.lineTo(s*.12,0); q.lineTo(s*.2,s*.03); q.stroke(); } }
    if(k=='tree'&&Ti.wh){ const r=s*.3, a0=o.ok&&tt?tt*2.2:.3; ol(q,L); q.fillStyle=o.ok?'#C99A5B':'#A98C64'; q.beginPath(); q.arc(0,0,r,0,P2); q.fill(); q.stroke(); q.fillStyle=o.ok?'#4FA8CE':'#8A6A3B'; q.beginPath(); q.arc(0,0,r*.64,0,P2); q.fill(); q.stroke();
      ol(q,L*.9); q.beginPath(); for(let i=0;i<8;i++){ const a=a0+i*P2/8; q.moveTo(Math.cos(a)*r*.2,Math.sin(a)*r*.2); q.lineTo(Math.cos(a)*r*1.14,Math.sin(a)*r*1.14); } q.stroke(); q.fillStyle='#F3EBD2'; ol(q,L*.8); q.beginPath(); q.arc(0,0,r*.22,0,P2); q.fill(); q.stroke(); }   /* 48e a water wheel: it turns when the water runs through */
    if(k=='tree'&&!Ti.wh){ ol(q,L); q.fillStyle='#8A6A3B'; q.beginPath(); q.rect(-s*.045,0,s*.09,s*.22); q.fill(); q.stroke(); const r=o.ok?s*.22:s*.19, cy2=-s*.1; q.fillStyle=o.ok?'#4F9A57':'#A3A65C'; q.beginPath(); q.arc(0,cy2,r,0,P2); q.fill(); q.stroke();
      if(o.ok){ q.fillStyle='#EFA9C0'; ol(q,L*.5); for(let i=0;i<5;i++){ const a=i*P2/5+.3; q.beginPath(); q.arc(Math.cos(a)*r*.55,cy2+Math.sin(a)*r*.55,s*.042,0,P2); q.fill(); q.stroke(); } }
      else { q.strokeStyle='rgba(43,42,38,.45)'; q.lineWidth=L*.6; q.beginPath(); q.moveTo(-s*.08,cy2-s*.04); q.lineTo(0,cy2+s*.03); q.lineTo(s*.08,cy2-s*.05); q.stroke(); } }
    if(k=='valve'){ const vert=Ti.m==5, along=Ti.open==vert;   /* 33d (Jonah: "there is no clear idea to valves"): OPEN = green wheel, handle in line with the pipe; CLOSED = red wheel, a bar across the pipe */
      if(!Ti.open){ q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=s*.2; q.beginPath(); if(vert){ q.moveTo(-s*.3,0); q.lineTo(s*.3,0); } else { q.moveTo(0,-s*.3); q.lineTo(0,s*.3); } q.stroke(); q.strokeStyle='#D4553F'; q.lineWidth=s*.11; q.stroke(); }
      q.fillStyle=Ti.open?'#4F9A57':'#D4553F'; ol(q,L); q.beginPath(); q.arc(0,0,s*.2,0,P2); q.fill(); q.stroke();
      q.strokeStyle='#FBF7EE'; q.lineWidth=Math.max(3,s*.05); q.lineCap='round'; q.beginPath(); if(along){ q.moveTo(0,-s*.12); q.lineTo(0,s*.12); } else { q.moveTo(-s*.12,0); q.lineTo(s*.12,0); } q.stroke(); q.lineCap='butt'; }
    if(Ti.dirty&&!Ti.filter){ ol(q,L); q.fillStyle='rgba(142,148,64,.88)'; q.beginPath(); q.ellipse(0,s*.03,s*.4,s*.3,0,0,P2); q.fill(); q.stroke(); q.fillStyle='#C3CB7A'; ol(q,L*.6); for(const [a,b,r] of [[-.16,.02,.07],[.1,-.06,.09],[.14,.15,.05]]){ const bob=tt?Math.sin(tt*3+a*20)*s*.015:0; q.beginPath(); q.arc(a*s,b*s+bob,r*s,0,P2); q.fill(); q.stroke(); } }
    else if(Ti.dirty){ ol(q,L); q.fillStyle='#F3EBD2'; rr(q,-s*.17,-s*.17,s*.34,s*.34,s*.05); q.fill(); q.stroke(); q.lineWidth=L*.5; q.beginPath(); for(const v of [-.06,.06]){ q.moveTo(v*s,-s*.17); q.lineTo(v*s,s*.17); q.moveTo(-s*.17,v*s); q.lineTo(s*.17,v*s); } q.stroke(); }
    if(Ti.frozen){ q.fillStyle='rgba(205,232,244,.62)'; rr(q,-s/2+3,-s/2+3,s-6,s-6,s*.1); q.fill(); q.strokeStyle='#8CC3DA'; q.lineWidth=L; q.stroke(); const fx=s*.28, fy=-s*.27, r=s*.11; q.strokeStyle=INK; q.lineWidth=L*.7; q.lineCap='round'; q.beginPath(); for(let i=0;i<3;i++){ const a=i*Math.PI/3; q.moveTo(fx-Math.cos(a)*r,fy-Math.sin(a)*r); q.lineTo(fx+Math.cos(a)*r,fy+Math.sin(a)*r); } q.stroke();
      q.fillStyle=INK; q.font='800 '+Math.floor(s*.24)+'px '+A.font; q.textAlign='center'; q.textBaseline='middle'; q.fillText(String(Ti.frozen),-s*.28,-s*.25); q.textBaseline='alphabetic'; }
    if(Ti.beaver){ ol(q,L); q.fillStyle='#8A5F3C'; for(const sx of [-1,1]){ q.beginPath(); q.arc(sx*s*.2,-s*.2,s*.075,0,P2); q.fill(); q.stroke(); } q.fillStyle='#A47548'; q.beginPath(); q.arc(0,0,s*.28,0,P2); q.fill(); q.stroke(); q.fillStyle='#E6CFA8'; q.beginPath(); q.ellipse(0,s*.09,s*.15,s*.11,0,0,P2); q.fill(); q.stroke();
      q.fillStyle='#FBF7EE'; ol(q,L*.6); q.beginPath(); q.rect(-s*.05,s*.1,s*.1,s*.1); q.fill(); q.stroke(); q.beginPath(); q.moveTo(0,s*.1); q.lineTo(0,s*.2); q.stroke(); q.fillStyle=INK; q.beginPath(); q.ellipse(0,s*.04,s*.055,s*.04,0,0,P2); q.fill(); for(const sx of [-1,1]){ q.beginPath(); q.arc(sx*s*.11,-s*.08,s*.03,0,P2); q.fill(); } }
    if(Ti.tw){ const r=s*.19; ol(q,L*.8); q.fillStyle=['#FBF7EE','#E58A76','#8CC9E0','#F2C14E','#A9D08A','#D3AEDB','#F0B27A'][Ti.tw]||'#FBF7EE'; q.beginPath(); for(let i=0;i<24;i++){ const a=(i+.5)*P2/24, r2=(i>>1)%2?r*1.04:r*.74, X=Math.cos(a)*r2, Y=Math.sin(a)*r2; if(i)q.lineTo(X,Y); else q.moveTo(X,Y); } q.closePath(); q.fill(); q.stroke();
      q.fillStyle=INK; q.font='800 '+Math.max(10,Math.floor(s*.2))+'px '+A.font; q.textAlign='center'; q.textBaseline='middle'; q.fillText(String(Ti.tw),0,s*.012); q.textBaseline='alphabetic'; }   /* 48e a twin's cog and its number */
    if(Ti.rock){ ol(q,L); q.fillStyle='#A9A498'; q.beginPath(); [[-1,.3],[-.7,-.6],[-.1,-.95],[.7,-.7],[1,.1],[.6,.8],[-.5,.85]].forEach(([a,b],i)=>{ const X=a*s*.34, Y=b*s*.32; if(i)q.lineTo(X,Y); else q.moveTo(X,Y); }); q.closePath(); q.fill(); q.stroke();
      q.lineWidth=L*.6; q.beginPath(); q.moveTo(-s*.1,-s*.2); q.lineTo(0,-s*.05); q.lineTo(-s*.06,s*.08); if(Ti.rock<2){ q.moveTo(0,-s*.05); q.lineTo(s*.16,s*.02); q.lineTo(s*.12,s*.2); q.moveTo(-s*.06,s*.08); q.lineTo(-s*.2,s*.14); } q.stroke(); } };
  // 46b a medal: two ribbon tails and a disc with a drop on it. tier 0 is the empty dashed place; dash is its colour on a dark screen.
  const medalAt=(q,x,y,r,tier,dash)=>{ q.save(); q.translate(x,y); q.lineJoin='round'; q.setLineDash([]);
    if(!tier){ q.setLineDash([r*.3,r*.3]); q.strokeStyle=dash||'rgba(43,42,38,.55)'; q.lineWidth=Math.max(1.6,r*.14); q.beginPath(); q.arc(0,0,r,0,Math.PI*2); q.stroke(); q.setLineDash([]); q.restore(); return; }
    ol(q,Math.max(1.6,r*.16)); for(const sx of [-1,1]){ q.fillStyle=sx<0?'#C9705A':'#9A4F45'; q.beginPath(); q.moveTo(sx*r*.15,-r*.5); q.lineTo(sx*r*.95,-r*1.75); q.lineTo(sx*r*.35,-r*1.75); q.lineTo(-sx*r*.3,-r*.75); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle=MC[tier]; q.beginPath(); q.arc(0,0,r,0,Math.PI*2); q.fill(); q.stroke(); q.strokeStyle=MD[tier]; q.lineWidth=Math.max(1.2,r*.1); q.beginPath(); q.arc(0,0,r*.7,0,Math.PI*2); q.stroke(); drop(q,0,r*.02,r/26,'#FBF7EE'); q.restore(); };
  // a day's stamp: 0 an empty dashed ring, 1 fixed (a drop), 2 at par or under (a star)
  const stampArt=(q,x,y,r,kind,now)=>{ q.save(); q.translate(x,y); q.lineJoin='round'; if(!kind){ q.setLineDash([4,4]); q.strokeStyle='rgba(43,42,38,.55)'; q.lineWidth=2; q.beginPath(); q.arc(0,0,r,0,Math.PI*2); q.stroke(); q.setLineDash([]); }
    else { q.fillStyle=kind==2?'#F2C14E':'#8CC9E0'; ol(q,2.4); q.beginPath(); q.arc(0,0,r,0,Math.PI*2); q.fill(); q.stroke(); if(kind==2){ q.fillStyle='#FBF7EE'; ol(q,1.8); q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr2=i%2?r*.3:r*.66; if(i)q.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2); else q.moveTo(Math.cos(a)*rr2,Math.sin(a)*rr2); } q.closePath(); q.fill(); q.stroke(); } else drop(q,0,0,r/17,'#FBF7EE'); }
    if(now){ q.strokeStyle=INK; q.lineWidth=2; q.beginPath(); q.arc(0,0,r+4.5,0,Math.PI*2); q.stroke(); } q.restore(); };
  const paint=()=>{ const dpr=window.devicePixelRatio||1, dry=mode=='d', day=mode=='t', mil=mode=='w'; bgP=document.createElement('canvas'); bgP.width=w*dpr; bgP.height=h*dpr; bgN=N||0; bgK=(N||0)+mode; const q=bgP.getContext('2d'); q.scale(dpr,dpr);
    q.fillStyle=dry?'#DCCB8C':day?'#B7D3A0':mil?'#A6CDB8':'#9CCB8B'; q.fillRect(0,0,w,h); let sd=11; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    q.strokeStyle=dry?'#B59E55':day?'#86B07C':mil?'#76A98F':'#6FA86A'; q.lineWidth=2; q.lineCap='round'; for(let i=0;i<(dry?46:80);i++){ const x=rnd()*w, y=62+rnd()*(h-70); q.beginPath(); q.moveTo(x-3,y); q.lineTo(x-4,y-5); q.moveTo(x,y); q.lineTo(x,y-7); q.moveTo(x+3,y); q.lineTo(x+4,y-5); q.stroke(); }
    if(dry){ q.strokeStyle='rgba(43,42,38,.3)'; q.lineWidth=1.6; q.lineJoin='round'; for(let i=0;i<12;i++){ const x=14+rnd()*(w-28), y=i<8?486+rnd()*44:70+rnd()*400, sx=i<8?1:.5; q.beginPath(); q.moveTo(x-9*sx,y-3); q.lineTo(x-2*sx,y+2); q.lineTo(x+3*sx,y-2); q.lineTo(x+10*sx,y+3); q.moveTo(x-2*sx,y+2); q.lineTo(x-4*sx,y+8); q.stroke(); } }
    else for(let i=0;i<10;i++){ const x=8+rnd()*(w-16), y=486+rnd()*46; q.fillStyle=day?(i%2?'#EFA9C0':'#FBF7EE'):mil?(i%2?'#D3AEDB':'#FBF7EE'):i%2?'#F6E3A1':'#F3EBD2'; q.strokeStyle=INK; q.lineWidth=1.2; q.beginPath(); q.arc(x,y,2.6,0,Math.PI*2); q.fill(); q.stroke(); }
    q.fillStyle=dry?'#7A4B1E':day?'#9A4F45':mil?'#3F5578':'#015640'; q.fillRect(0,0,w,52);
    if(mil){ const sx=w-92, sy=54, r=30; q.save(); q.beginPath(); q.rect(0,0,w,52); q.clip(); ol(q,2.4); q.fillStyle='#C99A5B'; q.beginPath(); q.arc(sx,sy,r,0,Math.PI*2); q.fill(); q.stroke(); q.fillStyle='#3F5578'; q.beginPath(); q.arc(sx,sy,r*.66,0,Math.PI*2); q.fill(); q.stroke(); q.beginPath(); for(let i=0;i<10;i++){ const a=.2+i*Math.PI/5; q.moveTo(sx+Math.cos(a)*6,sy+Math.sin(a)*6); q.lineTo(sx+Math.cos(a)*(r+5),sy+Math.sin(a)*(r+5)); } q.stroke(); q.fillStyle='#F3EBD2'; q.beginPath(); q.arc(sx,sy,6,0,Math.PI*2); q.fill(); q.stroke(); q.restore(); }
    if(day){ const sx=w-96, sy=52; q.save(); q.beginPath(); q.rect(0,0,w,52); q.clip(); q.fillStyle='#C9705A'; q.beginPath(); q.arc(sx,sy,44,0,Math.PI*2); q.fill(); ol(q,2.4); q.beginPath(); for(let i=1;i<6;i++){ const a=Math.PI+i*Math.PI/6; q.moveTo(sx+Math.cos(a)*27,sy+Math.sin(a)*27); q.lineTo(sx+Math.cos(a)*35,sy+Math.sin(a)*35); } q.stroke(); q.fillStyle='#F2C14E'; q.beginPath(); q.arc(sx,sy,20,0,Math.PI*2); q.fill(); q.stroke(); q.restore(); }
    ol(q,3); q.beginPath(); q.moveTo(0,52); q.lineTo(w,52); q.stroke();
    if(dry){ const sx=w-64, sy=26; ol(q,2.4); q.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4; q.moveTo(sx+Math.cos(a)*14,sy+Math.sin(a)*14); q.lineTo(sx+Math.cos(a)*19,sy+Math.sin(a)*19); } q.stroke(); q.strokeStyle='#F2C14E'; q.lineWidth=1.2; q.stroke(); ol(q,2.4); q.fillStyle='#F2C14E'; q.beginPath(); q.arc(sx,sy,10,0,Math.PI*2); q.fill(); q.stroke(); }
    if(N){ const s=S(), ox=OX(), bw=s*N; q.fillStyle='#8A6A3B'; ol(q,3); rr(q,ox-7,OY-7,bw+14,bw+14,9); q.fill(); q.stroke();
      for(let y=0;y<N;y++) for(let x=0;x<N;x++){ q.fillStyle=(x+y)%2?'#9C7448':'#A8804F'; q.fillRect(ox+x*s,OY+y*s,s,s); }
      q.strokeStyle='rgba(43,42,38,.3)'; q.lineWidth=1.5; q.beginPath(); for(let i=1;i<N;i++){ q.moveTo(ox+i*s,OY); q.lineTo(ox+i*s,OY+bw); q.moveTo(ox,OY+i*s); q.lineTo(ox+bw,OY+i*s); } q.stroke(); ol(q,2.5); q.strokeRect(ox,OY,bw,bw); }
    ol(q,4); q.strokeRect(0,0,w,h); };
  const overlay=(big,lines)=>{ g.fillStyle=mode=='d'?'rgba(96,60,22,.9)':mode=='t'?'rgba(120,58,50,.92)':mode=='w'?'rgba(46,62,96,.93)':'rgba(1,86,64,.88)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.textBaseline='alphabetic'; g.fillStyle='#D5F367'; g.font='700 34px '+A.font; A.FT(g,big,w/2,h/2-104,w-24);
    if(st!='play'){ if(mode!='w')medalAt(g,w/2,h/2-150,13,medM(mode),'rgba(251,247,238,.6)'); g.fillStyle='#FBF7EE'; g.font='600 13px '+A.font; g.textAlign='center'; A.FT(g,mode=='w'?'Boards fixed: '+Math.min(WB,rn('wt'))+' of '+WB+', at par: '+days('wq').length:medLine(mode),w/2,h/2+262,w-28); }   /* 46b the medal held in this game, and the next one */
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s2,i)=>A.FT(g,s2,w/2,h/2-66+i*24,w-28));
    for(const b of btns()){ g.fillStyle=b.k=='new'&&askNew>0?'#F6C7B8':'#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,b.x,b.y,b.w,b.h,19); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 14px '+A.font; A.FT(g,b.tx,b.x+b.w/2,b.y+24,b.w-14); }
    if(showMB()) for(const [b,m2,nm,ky] of [[MB,'d','Dry Season','D'],[MB2,'t','Daily Board','B'],[MB3,'w','Mill Stream','L']]){ const open=m2=='d'?dOpen():m2=='w'?wOpen():tOpen(); g.fillStyle=open?'#F6E3A1':'#E4DFCF'; g.strokeStyle=INK; g.lineWidth=3; rr(g,b.x,b.y,b.w,b.h,19); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 14px '+A.font; g.textAlign='center';
      if(open)A.FT(g,(mode==m2?'Back to Stream Fixer':m2=='d'?'Play Dry Season':m2=='w'?'Mill Stream':'Daily Board')+(TOUCH?'':' ('+ky+')'),b.x+b.w/2,b.y+24,b.w-14); else { lockAt(g,b.x+26,b.y+19,1.05); A.FT(g,nm,b.x+b.w/2+10,b.y+24,b.w-60); } } };
  const draw=()=>{ const lo=!!A.lowFx, look=skNow(); if(!bgP||bgK!=(N||0)+mode)paint(); g.save(); if(shake>0&&!lo)g.translate((Math.random()-.5)*7,(Math.random()-.5)*7); g.drawImage(bgP,0,0,w,h); g.textBaseline='alphabetic';
    if(T&&flow){ const s=S(), ox=OX(), dur=release?Math.min(1.6,.25+release.n*.06):1, shown=release?Math.floor(release.t/dur*release.n):-1, shownSet=release?new Set(flow.order.slice(0,shown+1).map(([x,y])=>x+','+y)):null;
      for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const Ti=T[y][x], mx=ox+(x+.5)*s, my=OY+(y+.5)*s, key=x+','+y, wv=flow.wet.get(key), isW=release?shownSet.has(key):false;
        let a=rotA.get(Ti); if(a){ a=a<0?Math.min(0,a+fdt*15):Math.max(0,a-fdt*15); rotA.set(Ti,a); }
        const gl=(Ti.k=='pond'||Ti.k=='tree')?flow.goals.find(q=>q.x==x&&q.y==y):null, ok=!!(gl&&gl.ok&&(!release||isW)), md=cl=>release?(cl?3:4):(cl?1:2), vis=wv&&(!release||isW);
        g.save(); g.translate(mx,my); if(a&&!lo)g.rotate(a);
        tileArt(g,Ti,s,{look,ok,tt:lo?0:t,wat:vis?md(wv.clean):0,wv:vis&&(wv.ax&1)?md(wv.clean):0,wh:vis&&(wv.ax&2)?md(wv.clean):0}); g.restore();
        if(release&&ok&&!release.hit.has(key)){ release.hit.add(key); burst(mx,my,Ti.k=='tree'?'#EFA9C0':'#4FA8CE',8); A.tone(500+release.hit.size*40,.05,'triangle',.03); }
        if(st=='play'&&x==cx&&y==cy&&kb){ g.setLineDash([8,5]); g.lineDashOffset=lo?0:-t*16; g.strokeStyle=INK; g.lineWidth=5; rr(g,mx-s/2+2,my-s/2+2,s-4,s-4,7); g.stroke(); g.strokeStyle='#F2C14E'; g.lineWidth=2.5; g.stroke(); g.setLineDash([]); }
        else if(st=='play'&&hov&&hov.x==x&&hov.y==y&&!kb){ g.strokeStyle='rgba(251,247,238,.8)'; g.lineWidth=2.5; rr(g,mx-s/2+2,my-s/2+2,s-4,s-4,7); g.stroke(); } }
      // open ends in the preview: a blinking drop where the water would spill
      if(!release) for(const [x,y,b] of flow.leaks){ const X=ox+(x+.5+DV[b][0]*.5)*s, Y=OY+(y+.5+DV[b][1]*.5)*s; drop(g,X,Y,s/85*(lo?1:1+.18*Math.sin(t*8)),'#4FA8CE'); }
      if(dryT>0&&!release) for(const q2 of flow.goals) if(!q2.ok){ const [X,Y]=tc(q2.x,q2.y); g.setLineDash([6,5]); g.strokeStyle=INK; g.lineWidth=5; g.beginPath(); g.arc(X,Y,s*.42,0,Math.PI*2); g.stroke(); g.strokeStyle='#F2C14E'; g.lineWidth=2.5; g.stroke(); g.setLineDash([]); }   // after a release that left plants dry, the dry ones are ringed for two seconds
      if(danT&&danT.t>0&&!lo){ const [X,Y]=tc(danT.x,danT.y), u=1-danT.t/1.4; g.globalAlpha=1-u; g.strokeStyle='#D4553F'; g.lineWidth=4; g.beginPath(); g.arc(X,Y,s*(.35+.5*u),0,Math.PI*2); g.stroke(); g.globalAlpha=1; } }
    // top line: level, points, moves, hearts; under it what the preview says
    g.textAlign='left'; let hx=10; const lab=(a,b)=>{ g.fillStyle='#D5F367'; g.font='700 11px '+A.font; A.FT(g,a,hx,22); hx+=g.measureText(a).width+6; g.fillStyle='#FBF7EE'; g.font='700 16px '+A.font; A.FT(g,b,hx,23); hx+=g.measureText(b).width+14; };
    if(mode=='d'){ const left=Math.max(0,dBud-moves); lab('BOARD',String(dN)); g.fillStyle='#D5F367'; g.font='700 11px '+A.font; A.FT(g,'TURNS LEFT',hx,22); hx+=g.measureText('TURNS LEFT').width+6; g.fillStyle=left<=2?'#F6A08A':'#FBF7EE'; g.font='700 16px '+A.font; A.FT(g,String(left),hx,23); hx+=g.measureText(String(left)).width+14; lab('BEST ROW',String(Math.max(rn('db'),dDone))); }
    else if(mode=='w'){ lab('BOARD',wN+' of '+WB); lab('TURNS',String(moves)); lab('PAR',String(wNeed)); }
    else if(mode=='t'){ lab('DAILY',dayName(tDay||dayIx())); lab('TURNS',String(moves)); lab('PAR',String(tNeed)); const bt=tBestNow(); if(bt)lab('TODAY',String(bt)); }
    else { lab('LEVEL',String(level)); lab('POINTS',A.fmt(score||0)); lab('MOVES',String(moves)); }
    const hn=mode!='c'?0:clamp(hearts,0,99); if(hn<=5) for(let i=0;i<hn;i++) heart(g,w-18-i*24,17,.95,'#D4553F'); else { heart(g,w-56,17,.95,'#D4553F'); g.fillStyle='#FBF7EE'; g.font='700 15px '+A.font; g.textAlign='left'; A.FT(g,'x '+hn,w-42,23); }
    if(flow&&st=='play'){ const ok=flow.goals.filter(g2=>g2.ok).length, nl=flow.leaks.length; g.textAlign='left'; g.font='600 12px '+A.font; g.fillStyle=flow.done?'#D5F367':'#FBF7EE'; A.FT(g,'Plants reached '+ok+' of '+flow.goals.length+(nl?', '+nl+' leak'+(nl==1?'':'s'):', no leaks'),10,43);
      if(speed){ const par=N*N*2, late=runT>=par; g.textAlign='right'; g.fillStyle=late?'#F6A08A':'#D5F367'; A.FT(g,'SPEEDRUN '+runT.toFixed(1)+' s'+(late?' (too slow)':' of '+par),w-42,43);
        g.fillStyle='#FBF7EE'; ol(g,2.4); g.beginPath(); g.arc(PB.x,PB.y,PB.r,0,Math.PI*2); g.fill(); g.stroke(); g.fillStyle=INK; g.fillRect(PB.x-4.5,PB.y-5,3.2,10); g.fillRect(PB.x+1.3,PB.y-5,3.2,10); } }
    if(st=='play'&&!clock()){ g.fillStyle='#FBF7EE'; ol(g,2.4); g.beginPath(); g.arc(PB.x,PB.y,PB.r,0,Math.PI*2); g.fill(); g.stroke(); g.fillStyle=INK; g.font='800 15px '+A.font; g.textAlign='center'; g.fillText('?',PB.x,PB.y+5.5); }   /* 46b How to play in a game */
    if(st=='play'){ const by=h-58, rdy=flow&&flow.done; g.fillStyle=rdy?'#D5F367':'#8CC9E0'; rr(g,10,by,w/2-20,48,14); g.fill(); ol(g,rdy?4:3); g.stroke(); drop(g,32,by+24,.85,'#FBF7EE'); g.fillStyle=INK; g.font='700 14px '+A.font; g.textAlign='center'; A.FT(g,'Release water'+(TOUCH?'':' (Enter)'),w/4+12,by+29,w/2-70);
      const X=w/2+10; g.fillStyle=askRe>0?'#F6C7B8':'#F3EBD2'; rr(g,X,by,w/2-20,48,14); g.fill(); ol(g,3); g.stroke(); ol(g,2.6); g.beginPath(); g.arc(X+24,by+24,8,.9,Math.PI*2-.3); g.stroke(); g.fillStyle=INK; g.beginPath(); g.moveTo(X+35,by+16); g.lineTo(X+33,by+26); g.lineTo(X+26,by+19); g.closePath(); g.fill();
      g.font='700 14px '+A.font; A.FT(g,mode=='d'||mode=='w'?(askRe>0?(TOUCH?'Tap again to stop':'Again to stop'):'End round'+(TOUCH?'':' (Z)')):askRe>0?(TOUCH?'Tap again to restart':'Again to restart'):(mode=='t'?'Start over':'Restart level')+(TOUCH?'':' (Z)'),X+(w/2-20)/2+12,by+29,w/2-70); }
    if(msgT>0&&st=='play'){ g.globalAlpha=Math.min(1,msgT*3); g.fillStyle='#F3EBD2'; ol(g,3); rr(g,14,h-106,w-28,38,14); g.fill(); g.stroke(); g.fillStyle=INK; g.font='700 13px '+A.font; g.textAlign='center'; A.FT(g,msg,w/2,h-82,w-48); g.globalAlpha=1; }
    for(const p of parts){ g.globalAlpha=clamp(p.t/.3,0,1); g.fillStyle=p.c; g.strokeStyle=INK; g.lineWidth=1.2; g.beginPath(); g.arc(p.x,p.y,3,0,Math.PI*2); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const o of pops){ g.globalAlpha=clamp(o.life*2.5,0,1); g.font='800 '+(o.big?30:o.txt.length>9?13:16)+'px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=o.big?6:4; const hw2=g.measureText(o.txt).width/2+6, px=clamp(o.x,hw2,w-hw2), py=Math.max(70,o.y-(1-o.life)*24); g.strokeText(o.txt,px,py); g.fillStyle=o.col; g.fillText(o.txt,px,py); } g.globalAlpha=1;
    g.restore();
    const P=n=>A.fmt(n)+(n==1?' point':' points'), go=TOUCH?'Tap':'Press Space or click';
    if(st=='play'&&paused) overlay('PAUSED',['The speedrun clock is stopped.',go+' to go on','How to play can be read here.']);
    if(mode=='t'){ const tb=tBestNow(), tn=(n,x)=>n+(n==1?' turn':' turns')+(x||'');
      if(st=='ready') overlay('DAILY BOARD',['One new board every day, the same for everyone.','No troubles, no hearts, no points, no tickets.',tb?'Today ('+dayName(dayIx())+') is fixed in '+tn(tb)+'. Again?':'Fix today ('+dayName(dayIx())+') in as few turns as you can.',go+' to start']);
      if(st=='over') overlay('TODAY IS FIXED',['In '+tn(moves)+'. Par is '+tNeed+'.',newSk?'New pipes: '+newSk+'!':tPar?'At par or under: a gold stamp for today!':'A blue stamp for today. Par or under is gold.',tBest?'That beats your '+tn(Math.max(tb,moves))+' from before.':tNew?'Days fixed so far: '+rn('yd'):'Today\'s best: '+tn(tb||moves),'A new board comes tomorrow.',go+' to play today again']); return; }
    if(mode=='w'){ const nx=wNext(), all=rn('wt')>=WB;
      if(st=='ready') overlay('MILL STREAM',['Some pipes wear a cog with a number. Turn one,','and its twin turns the other way.','Twelve boards, turns counted against par.','No troubles, no hearts, no points, no tickets.',go+' to start board '+nx]);
      if(st=='over') overlay(wWhy=='all'?'THE MILL TURNS':'ROUND OVER',['You fixed '+wDone+(wDone==1?' board':' boards')+' this round',newSk?'New pipes: '+newSk+'!':wNew?'Boards fixed: '+Math.min(WB,rn('wt'))+' of '+WB:all?'All twelve boards are fixed.':'Boards fixed: '+rn('wt')+' of '+WB,all&&days('wq').length>=WB?'Every board is fixed at par!':all?'Board '+nx+' is not at par yet.':'Board '+nx+' is next.',go+' to play board '+nx]); return; }
    if(mode=='d'){ if(st=='ready') overlay('DRY SEASON',['Water is short: every board has only so many turns.','Fix board after board. No troubles, no hearts,','no points and no tickets: just your best row.',go+' to start']);
      if(st=='over') overlay(dWhy=='quit'?'ROUND OVER':'OUT OF TURNS',['You fixed '+dDone+(dDone==1?' board':' boards')+' in a row',newSk?'New pipes: '+newSk+'!':dNew?'That is your new best row!':'Your best row: '+rn('db'),'Every round starts with the same first board.',go+' to try again']); return; }
    if(st=='ready') overlay(resumed?'SAVED STREAM':'STREAM FIXER', resumed?['Level '+level+', '+P(score)+', '+Math.max(0,hearts)+(hearts==1?' heart':' hearts'),'Your pipes are as you left them',go+' to go on']:['Turn the pipes so the water reaches every pond','and runs through every tree.','Then release the water. No clock: take your time.',go+' to start at level '+startLvl()]);
    if(st=='over') overlay('THE STREAM IS STUCK',[P(score),'You got to level '+level+' and fixed '+runLv+(runLv==1?' stream':' streams'),newSk?'New pipes: '+newSk+'!':'Your best score: '+A.fmt(Math.max(score,rn('bs'))),go+' to try again at level '+startLvl()]); };
  // ---------- How to play card ----------
  const closeHelp=()=>{ helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=pg=>{ if(helpOpen||!canHelp()||(st=='play'&&clock()&&!paused))return; helpOpen=true; helpPage=pg===1?1:pg===2?2:pg===3?3:pg===4?4:0; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='sf-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:10px 13px;width:462px;max-height:590px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>e.stopPropagation(); const hAt=performance.now(); helpEl.onclick=()=>{ if(performance.now()-hAt<450)return; closeHelp(); };   /* 46b: the tap that opened the card from the round button lands on the edge around it as a click: it must not close it again */
    const tp=TAP.toLowerCase();
    const line=(hd,tx)=>{ const d=mk('div','font-size:12.5px;line-height:1.27;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const okBtn=()=>{ const ok=mk('button','display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='sf-ok'; ok.onclick=closeHelp; card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); };
    const tabs=mk('div','display:flex;gap:6px;margin:0 0 4px'); ['How to play','Dry Season','Daily Board','Medals','Mill Stream'].forEach((n2,i)=>{ const on=helpPage==i, bt=mk('button','flex:1;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 1px;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;cursor:pointer',n2); bt.dataset.tab=i; bt.dataset.on=on?'1':'0'; bt.onclick=()=>{ if(!on){ const kf=kbOn(bt); closeHelp(); openHelp(i); if(kf&&helpEl){ const nb=helpEl.querySelector('[data-tab="'+i+'"]'); if(nb)nb.focus(); } } }; tabs.appendChild(bt); }); card.appendChild(tabs);
    if(helpPage==2){ const open=tOpen(), today=dayIx(), yh=days('yh'), yq=days('yq'), L2=(hd,tx)=>{ const d=mk('div','font-size:13.5px;line-height:1.33;margin:0 0 6px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
      L2('One board a day.','Every day brings one new board, the same for everyone. It stays all day and can be played again and again.');
      L2('Count your turns.','Par is the number of turns the board was mixed up by. Any fix earns a blue stamp for the day, par or under a gold one.'+(TOUCH?' Hold a pipe':' A right-click')+' turns the other way.');
      L2('Calm water.','No beavers, rocks, frost or sludge, no hearts and no clock. There are no points and no tickets: it is played for the stamps.');
      L2('Kept for you.','Leave and come back the same day: your turns are kept on this device.');
      L2('Birch pipes.','Fix the board on '+BIRCH+' different days to earn them.');
      const sv=document.createElement('canvas'); sv.width=840; sv.height=132; sv.style.cssText='width:420px;height:66px;display:block;margin:0 auto 6px'; sv.dataset.gp='sf-stamps'; const sq=sv.getContext('2d'); sq.scale(2,2); let sk='';
      for(let i=0;i<7;i++){ const dx2=today-6+i, kind=yq.includes(dx2)?2:yh.includes(dx2)?1:0, X=30+i*60; sk+=kind; stampArt(sq,X,24,17,kind,i==6); sq.fillStyle='#015640'; sq.font=(i==6?'800':'600')+' 11px '+A.font; sq.textAlign='center'; sq.fillText(i==6?'Today':dayName(dx2),X,60); } sv.dataset.v=sk; card.appendChild(sv);
      const dg=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;margin:0 0 8px'); dg.dataset.gp='sf-trec';
      [['Days fixed',rn('yd')],['Gold stamps',rn('yg')],['Fewest turns today',tBestNow()]].forEach(([n2,v],i)=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:6px 2px'); d.append(mk('div','font-size:19px;font-weight:700;line-height:1.1',i==2&&!v?'none yet':A.fmt(v)),mk('div','font-size:11px;font-weight:600;line-height:1.15',n2)); d.firstChild.dataset.trec=v; dg.appendChild(d); }); card.appendChild(dg);
      if(open){ if(st=='play'){ const nt=mk('div','font-size:13px;font-weight:700;text-align:center','You are in a game: pick this on the start screen.'); nt.dataset.gp='sf-ingame'; card.appendChild(nt); } else if(!resumed&&!quiz){ const go=mk('button','display:block;margin:0 auto;border:3px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640',mode=='t'?'The Daily Board is chosen':'Play the Daily Board'); go.dataset.gp='sf-tgo'; go.onclick=()=>{ closeHelp(); overT=0; swap('t'); }; card.appendChild(go); }
        else card.appendChild(mk('div','font-size:13px;font-weight:700;text-align:center','Finish or start over your saved game first.')); }
      else { const lk=mk('div','font-size:13.5px;font-weight:700;text-align:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:7px 6px','Locked. Fix '+NEED_T+' streams in Stream Fixer to open it ('+Math.min(rn('lv'),NEED_T)+' of '+NEED_T+' so far).'); lk.dataset.gp='sf-tlock'; card.appendChild(lk); }
      okBtn(); return; }
    if(helpPage==3){ const L2=(hd,tx)=>{ const d=mk('div','font-size:13.5px;line-height:1.33;margin:0 0 7px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
      L2('Three medals in each game.','Bronze, silver and gold. They are read from your records on this device, so what you have already done counts. Medals pay no points and no tickets.');
      [['c','Stream Fixer','Top level fixed',n=>'level '+n],['d','Dry Season','Best row of boards',n=>n+' in a row'],['t','Daily Board','Days fixed',n=>n+(n==1?' day':' days')]].forEach(([m,nm,rc,lb])=>{ const have=medM(m), L=medL(m), rw=mk('div','display:grid;grid-template-columns:118px repeat(3,1fr);gap:6px;align-items:stretch;margin:0 0 7px'); rw.dataset.gp='sf-med-'+m; rw.dataset.medal=have;
        const hd=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:6px 6px'); hd.append(mk('div','font-size:13.5px;font-weight:700;line-height:1.15',nm),mk('div','font-size:11px;font-weight:600;line-height:1.2;margin-top:3px',rc+': '+A.fmt(medV(m)))); rw.appendChild(hd);
        for(let i=1;i<=3;i++){ const got=have>=i, d=mk('div','background:'+(got?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:4px 2px;text-align:center'); d.dataset.tier=i; d.dataset.got=got?'1':'0';
          const cv=document.createElement('canvas'); cv.width=88; cv.height=88; cv.style.cssText='width:44px;height:44px;display:block;margin:0 auto'; const qx=cv.getContext('2d'); qx.scale(2,2); medalAt(qx,22,28,13,got?i:0);
          d.append(cv,mk('div','font-size:11px;font-weight:700;line-height:1.15',MN[i]),mk('div','font-size:10.5px;line-height:1.15',lb(L[i-1]))); rw.appendChild(d); } card.appendChild(rw); });
      const rd=rowDays(), rl=mk('div','font-size:13px;font-weight:700;margin:0 0 7px','Days in a row on the Daily Board: '+rd+(rd?'':' (fix today\'s board to start a row)')); rl.dataset.gp='sf-row'; rl.dataset.v=rd; card.appendChild(rl);
      const gs=SK.find(x=>x.g), gOpen=has(gs), gNow=skNow()=='glass', pts=medPts(), gb=mk('button','display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;border:'+(gNow?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(gNow?'#F6E3A1':'#EDE9D8')+';padding:5px 10px;font-family:'+A.font+';font-weight:700;font-size:13px;line-height:1.25;color:#015640;text-align:left;cursor:'+(gOpen?'pointer':'default')+';opacity:'+(gOpen?1:.7)); gb.dataset.sk='glass'; gb.dataset.open=gOpen?'1':'0'; gb.dataset.pts=pts;
      const gc=document.createElement('canvas'); gc.width=96; gc.height=96; gc.style.cssText='width:48px;height:48px;flex:none;border-radius:6px;background:#A8804F;border:1.5px solid '+INK; const gq=gc.getContext('2d'); gq.translate(48,48); pipeArt(gq,6,92,'glass',1,0);
      gb.append(gc,mk('div','',gOpen?(gNow?'Glass pipes: you are using them.':'Glass pipes: '+tp+' to use them.')+' You have '+pts+' of 9 medal points.':'Glass pipes: earn '+GLASS+' medal points (bronze 1, silver 2, gold 3). You have '+pts+'.'));
      if(gOpen)gb.onclick=()=>{ const kf=kbOn(gb); REC.pk='glass'; saveRec(); closeHelp(); openHelp(3); if(kf&&helpEl){ const nb=helpEl.querySelector('[data-sk=glass]'); if(nb)nb.focus(); } }; card.appendChild(gb);
      okBtn(); return; }
    if(helpPage==4){ const open=wOpen(), L2=(hd,tx)=>{ const d=mk('div','font-size:13.5px;line-height:1.33;margin:0 0 6px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
      L2('Twin pipes.','A pipe with a cog has a twin with the same number. Turn one and its twin turns too, the other way. Think about both before you turn.');
      L2('Water wheels.','Run the water through every wheel, as through a tree. A wheel that has its water turns.');
      L2('Twelve boards.','Each fixed board brings the next one, with more twins. Turns are counted against par; a turn of a twin pair counts once. End round stops; the boards you fixed stay fixed.');
      L2('Calm water.','No beavers, rocks, frost or sludge, no hearts and no clock. Releasing too early costs nothing. There are no points and no tickets.');
      L2('Moss pipes.','Fix all '+WB+' boards to earn them.');
      const pg=mk('div','display:grid;grid-template-columns:repeat(3,64px) repeat(3,1fr);gap:6px;text-align:center;align-items:stretch;margin:2px 0 8px'); pg.dataset.gp='sf-wrec';
      [[{k:'pipe',m:6,tw:1}],[{k:'pipe',m:10,tw:1}],[{k:'tree',m:10,wh:1},1]].forEach(([Ti,ok])=>{ const cv=document.createElement('canvas'); cv.width=120; cv.height=120; cv.style.cssText='width:60px;height:60px;display:block;margin:0 auto;border-radius:6px;background:#A8804F;border:1.5px solid '+INK; const qx=cv.getContext('2d'); qx.translate(60,60); tileArt(qx,Ti,112,{look:skNow(),ok:!!ok,wat:ok?3:1,tt:0}); pg.appendChild(cv); });
      [['Boards fixed',Math.min(WB,rn('wt'))+' of '+WB,'wt'],['Fixed at par',String(days('wq').length),'wq'],['Fixes in all',A.fmt(rn('wf')),'wf']].forEach(([n2,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:8px 2px'); d.append(mk('div','font-size:17px;font-weight:700;line-height:1.1',v),mk('div','font-size:11px;font-weight:600;line-height:1.15',n2)); d.firstChild.dataset.wrec=k; d.firstChild.dataset.v=k=='wq'?days('wq').length:rn(k); pg.appendChild(d); }); card.appendChild(pg);
      const ms=SK.find(x=>x.w), mOpen=has(ms), mNow=skNow()=='moss', mb=mk('button','display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;border:'+(mNow?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(mNow?'#F6E3A1':'#EDE9D8')+';padding:4px 10px;margin:0 0 7px;font-family:'+A.font+';font-weight:700;font-size:13px;line-height:1.25;color:#015640;text-align:left;cursor:'+(mOpen?'pointer':'default')+';opacity:'+(mOpen?1:.7)); mb.dataset.sk='moss'; mb.dataset.open=mOpen?'1':'0';
      const mc=document.createElement('canvas'); mc.width=88; mc.height=88; mc.style.cssText='width:44px;height:44px;flex:none;border-radius:6px;background:#A8804F;border:1.5px solid '+INK; const mq=mc.getContext('2d'); mq.translate(44,44); pipeArt(mq,6,84,'moss',1,0);
      mb.append(mc,mk('div','',mOpen?(mNow?'Moss pipes: you are using them.':'Moss pipes: '+tp+' to use them.'):'Moss pipes: fix all '+WB+' boards. You have fixed '+Math.min(WB,rn('wt'))+'.')); if(mOpen)mb.onclick=()=>{ const kf=kbOn(mb); REC.pk='moss'; saveRec(); closeHelp(); openHelp(4); if(kf&&helpEl){ const nb=helpEl.querySelector('[data-sk=moss]'); if(nb)nb.focus(); } }; card.appendChild(mb);
      if(open){ if(st=='play'){ const nt=mk('div','font-size:13px;font-weight:700;text-align:center','You are in a game: pick this on the start screen.'); nt.dataset.gp='sf-ingame'; card.appendChild(nt); } else if(!resumed&&!quiz){ const go=mk('button','display:block;margin:0 auto;border:3px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640',mode=='w'?'Mill Stream is chosen':'Play Mill Stream'); go.dataset.gp='sf-wgo'; go.onclick=()=>{ closeHelp(); overT=0; swap('w'); }; card.appendChild(go); }
        else card.appendChild(mk('div','font-size:13px;font-weight:700;text-align:center','Finish or start over your saved game first.')); }
      else { const lk=mk('div','font-size:13.5px;font-weight:700;text-align:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:7px 6px','Locked. Fix '+NEED_W+' streams in Stream Fixer to open it ('+Math.min(rn('lv'),NEED_W)+' of '+NEED_W+' so far).'); lk.dataset.gp='sf-wlock'; card.appendChild(lk); }
      okBtn(); return; }
    if(helpPage==1){ const open=dOpen(), L2=(hd,tx)=>{ const d=mk('div','font-size:13.5px;line-height:1.35;margin:0 0 7px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
      L2('Water is short.','Every board gives you a set number of turns, shown at the top. Fix the board before they run out, then release the water.');
      L2('A row of boards.','Each fixed board brings the next one, with a little less to spare. Out of turns and the round is over. Your best row of boards is kept.');
      L2('The other way.',(TOUCH?'Hold a finger on a pipe':'Right-click a pipe, or press Shift and Space,')+' to turn it the other way: one turn where it would take three. This works in Stream Fixer too.');
      L2('Calm water.','No beavers, rocks, frost or sludge here, and no hearts. Releasing too early costs nothing. There are no points and no tickets: it is played for the record.');
      L2('Stone pipes.','Fix '+STONE+' boards in one round to earn them.');
      const dg=mk('div','display:grid;grid-template-columns:76px repeat(3,1fr);gap:6px;text-align:center;align-items:stretch;margin:2px 0 8px'); dg.dataset.gp='sf-drec';
      const cv=document.createElement('canvas'); cv.width=120; cv.height=120; cv.style.cssText='width:60px;height:60px;display:block;margin:0 auto;border-radius:6px;background:#A8804F;border:1.5px solid '+INK; const qx=cv.getContext('2d'); qx.translate(60,60); pipeArt(qx,6,112,'stone',1,0); dg.appendChild(cv);
      [['Best row of boards','db'],['Rounds played','dg'],['Boards fixed','dt']].forEach(([n2,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:8px 2px'); d.append(mk('div','font-size:19px;font-weight:700;line-height:1.1',A.fmt(rn(k))),mk('div','font-size:11px;font-weight:600;line-height:1.15',n2)); d.firstChild.dataset.drec=k; d.firstChild.dataset.v=rn(k); dg.appendChild(d); }); card.appendChild(dg);
      if(open){ if(st=='play'){ const nt=mk('div','font-size:13px;font-weight:700;text-align:center','You are in a game: pick this on the start screen.'); nt.dataset.gp='sf-ingame'; card.appendChild(nt); } else if(!resumed&&!quiz){ const go=mk('button','display:block;margin:0 auto;border:3px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640',mode=='d'?'Dry Season is chosen':'Play Dry Season'); go.dataset.gp='sf-dgo'; go.onclick=()=>{ closeHelp(); overT=0; swap('d'); }; card.appendChild(go); }
        else card.appendChild(mk('div','font-size:13px;font-weight:700;text-align:center','Finish or start over your saved game first.')); }
      else { const lk=mk('div','font-size:13.5px;font-weight:700;text-align:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:7px 6px','Locked. Fix '+NEED_D+' streams in Stream Fixer to open it ('+Math.min(rn('lv'),NEED_D)+' of '+NEED_D+' so far).'); lk.dataset.gp='sf-dlock'; card.appendChild(lk); }
      okBtn(); return; }
    line('Turn.',TAP+' a pipe to turn it'+(TOUCH?' (hold it':' (right-click')+' for the other way). The dashed line shows where the water will go.');
    line('Goal.','Bring water to every pond and through every tree, and leave no open pipe end (a blinking drop marks one). Then press Release water.');
    line('Hearts.','Releasing with an open end costs a heart. Releasing with dry plants costs nothing: fix it and try again. There is no clock.');
    line('Points.','Higher levels, more trees and fewer turns pay more. In a Speedrun a level fixed in time pays 1.5 times; its round button stops the clock'+(TOUCH?'':' (so does Q)')+'.');
    if(!TOUCH) line('Keys.','Arrows or W A S D move a gold frame, Space turns the pipe, Enter releases the water, Z restarts the level, H opens this card.');
    const fg=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:5px 0 0'); fg.dataset.gp='sf-pics';
    [['Spring','water starts here',{k:'src',m:2}],['Pond','fill it',{k:'pond',m:8},1],['Tree','water runs through',{k:'tree',m:10},1],['Bridge','two streams cross',{k:'bridge',m:15}],['Open valve',tp+' to close',{k:'valve',m:10,open:true}],['Closed valve',tp+' to open',{k:'valve',m:10,open:false}],
     ['Beaver',tp+' to shoo',{k:'pipe',m:10,beaver:true}],['Rock',tp+' twice',{k:'pipe',m:10,rock:2}],['Frozen','wait 3 moves',{k:'pipe',m:10,frozen:3}],['Sludge',tp+' for a filter',{k:'pipe',m:10,dirty:true}]].forEach(([n2,sub,Ti,ok])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px 4px;text-align:center'); d.dataset.pic=n2;
      const cv=document.createElement('canvas'); cv.width=88; cv.height=88; cv.style.cssText='width:30px;height:30px;display:block;margin:0 auto;border-radius:5px;background:#A8804F'; const qx=cv.getContext('2d'); qx.translate(44,44); tileArt(qx,Ti,84,{look:skNow(),ok:!!ok,wat:ok?3:0,tt:0});
      d.append(cv,mk('div','font-size:11px;font-weight:700;line-height:1.15;margin-top:2px',n2),mk('div','font-size:10px;line-height:1.15',sub)); fg.appendChild(d); });
    card.appendChild(fg);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:4px 0 2px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:5px;text-align:center'); grid.dataset.gp='sf-rec';
    [['Top level','tl'],['Best score','bs'],['Streams fixed','lv'],['No-leak levels','cl'],['Ponds filled','pd'],['Trees watered','tr']].forEach(([n2,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.1',A.fmt(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n2)); d.firstChild.dataset.rec=k; d.firstChild.dataset.v=rn(k); grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:4px 0 2px','Your pipes (fixing a higher level earns more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:4px'); const now=skNow();
    SK.filter(s=>!s.g&&!s.w).forEach(s=>{ const open=has(s), bt=mk('button','border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 1px;font-family:'+A.font+';font-weight:700;font-size:10.5px;line-height:1.1;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'); cv.width=88; cv.height=88; cv.style.cssText='width:28px;height:28px;display:block;margin:0 auto 1px'; const qx=cv.getContext('2d'); qx.translate(44,44); pipeArt(qx,6,84,s.k,1,0);
      bt.append(cv,mk('div','',open?s.n:s.y?'Daily: '+s.need+' days':s.m?'Dry Season: '+s.need:'Fix level '+s.need)); if(open)bt.onclick=()=>{ const kf=kbOn(bt); REC.pk=s.k; saveRec(); closeHelp(); openHelp(0); if(kf&&helpEl){ const nb=helpEl.querySelector('[data-sk='+s.k+']'); if(nb)nb.focus(); } }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const kbOn=el=>{ if(!el||document.activeElement!==el)return false; try{ return el.matches(':focus-visible'); }catch(x){ return true; } };   /* a card button that has the keyboard's focus (reached with Tab) */
  const helpKey=e=>{ if(!helpOpen)return; const fe=document.activeElement;
    if(e.key=='Tab'&&helpEl){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const bs=[...helpEl.querySelectorAll('button')].filter(b2=>b2.dataset.open!='0'); if(!bs.length)return; let i=bs.indexOf(fe); i=i<0?(e.shiftKey?bs.length-1:0):(i+(e.shiftKey?-1:1)+bs.length)%bs.length; bs[i].focus(); return; }   /* 44j: Tab and Shift+Tab walk the card's buttons and stay in the card */
    if((e.key=='Enter'||e.key==' ')&&fe&&fe.tagName=='BUTTON'&&fe.dataset.open!='0'&&helpEl&&helpEl.contains(fe)&&kbOn(fe)){ e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* 44j: Enter or Space presses the card button the keyboard is on */
    if(e.key=='h'||e.key=='H'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)closeHelp(); return; }
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(/^(Arrow|[wasdzrnbqlWASDZRNBQL1]$)/.test(e.key)){ e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown',helpKey,true);
  const step = dt => { t += dt; fdt = dt; msgT = Math.max(0, msgT - dt); if (overT > 0) overT -= dt; if (askRe > 0) askRe -= dt; if (askNew > 0) askNew -= dt; if (shake > 0) shake -= dt; if (dryT > 0) dryT -= dt; if (danT) { danT.t -= dt; if (danT.t <= 0) danT = null; }
    if (padT > 0) padT -= dt; if (st == 'play' && !quiz && !paused) runT += dt;
    if (hold && st == 'play') { hold.t += dt; if (hold.t >= .5) { const hd = hold; hold = null; if (!release && nextT <= 0 && !paused && !quiz) { hd.Ti.m = rot(rot(hd.Ti.m)); if (!A.lowFx) rotA.set(hd.Ti, Math.PI/2); const tw = mode == 'w' ? twOf.get(hd.Ti) : null; if (tw) { tw.m = rot(rot(tw.m)); if (!A.lowFx) rotA.set(tw, -Math.PI/2); } compute(); chk(); const [px, py] = tc(hd.x, hd.y); pop(px, py - S()*.32, 'Other way'); A.tone(300,.04,'triangle',.04); keepT(); } } }   /* a held finger: the turn it made becomes a turn the other way (still one move) */
    if (dEnd > 0 && st == 'play' && mode == 'd') { dEnd -= dt; if (dEnd <= 0) endD('turns'); }
    if (paused) { for (const o of pops) o.life -= dt; pops = pops.filter(o => o.life > 0); return; }
    if (release) { release.t += dt; if (release.t > Math.min(1.6, .25 + release.n*.06)) finishRelease(); }
    if (nextT > 0 && st == 'play') { nextT -= dt; if (nextT <= 0) { nextT = 0; if (mode == 'd') { makeD(); say('Board '+dN+': '+dBud+' turns.', 2.5); } else if (mode == 'w') { moves = 0; makeW(); say('Board '+wN+' of '+WB+': par is '+wNeed+' turns.', 2.5); } else make(level); } }   // the next level comes from the game loop (it was a timer that also ran after the game was closed)
    if (st == 'play' && msgT <= 0 && bq.length && !release) { const b = bq.shift(); say(b[0], b[1]); }
    for (const o of pops) o.life -= dt; pops = pops.filter(o => o.life > 0); for (const p of parts) { p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 260*dt; p.t -= dt; } parts = parts.filter(p => p.t > 0); };
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && hearts==1, boss: false})); step(dt); draw(); });
  // ---- save & resume. The old fields (v:2), plus rl / rf (streams fixed this game, failed releases on this level). ----
  const mkSnap = () => ({v:2, level, score, hearts, moves, events, N, T:T.map(r => r.map(Ti => ({...Ti}))), srcs:srcs.map(s2 => ({x:s2.x, y:s2.y})), speed, runT, rl:runLv, rf:fails});
  const snapFn = () => { if (mode != 'c') return badSnap || null; if (st == 'play' && T) { if (nextT > 0) { nextT = 0; make(level); } return mkSnap(); } if (st == 'ready' && resumed) return mkSnap(); return st == 'ready' ? (badSnap || null) : null; }; api.snap && api.snap(snapFn);
  { const R0 = api.resume, num = v => typeof v == 'number' && v === v && v >= 0 && v < 1e12, int = v => num(v) && Math.floor(v) === v, cnt = v => num(v) ? Math.floor(v) : 0, KS = ['pipe','src','pond','tree','bridge','valve'];
    if (R0 != null) { let good = false; try { good = R0.v == 2 && int(R0.level) && R0.level >= 1 && num(R0.score) && typeof R0.hearts == 'number' && R0.hearts === R0.hearts && num(R0.moves) && int(R0.N) && R0.N >= 4 && R0.N <= 8 && Array.isArray(R0.T) && R0.T.length == R0.N
          && R0.T.every(r => Array.isArray(r) && r.length == R0.N && r.every(Ti => Ti && typeof Ti == 'object' && KS.includes(Ti.k) && int(Ti.m) && Ti.m <= 15)) && Array.isArray(R0.srcs) && R0.srcs.length > 0 && R0.srcs.every(s2 => s2 && int(s2.x) && int(s2.y) && s2.x < R0.N && s2.y < R0.N); } catch(e) { good = false; }
      if (good) { level = R0.level; score = R0.score; hearts = R0.hearts; moves = R0.moves; events = cnt(R0.events); N = R0.N; T = R0.T.map(r => r.map(Ti => ({...Ti}))); srcs = R0.srcs.map(s2 => ({x:s2.x, y:s2.y})); speed = !!R0.speed; runT = num(R0.runT) ? R0.runT : 0; runLv = cnt(R0.rl); fails = cnt(R0.rf);
        for (const row of T) for (const Ti of row) if (Ti.k == 'valve' && Ti.sol != null) Ti.m = Ti.sol;   /* 33d: a saved level with a valve facing the wrong way is put right */
        compute(); api.score(score); resumed = true; st = 'ready'; }
      else { badSnap = R0; console.error('[save] pipes: saved game not readable, left untouched'); } } }
  A._dbg = A._dbg || {}; A._dbg.pipes = () => ({T, N, level, flow, st, make, compute, solve: () => { for (const row of T) for (const Ti of row) { Ti.m = Ti.sol; Ti.beaver = false; Ti.rock = 0; Ti.frozen = 0; if (Ti.k == 'valve') Ti.open = true; if (Ti.dirty) Ti.filter = true; } return compute(); }, release: doRelease,
    gp:() => ({st, level, score, hearts, moves, events, N, speed, runT, quiz:!!quiz, resumed, helpOpen, touch:TOUCH, rec:REC, recBad, skin:skNow(), newSk, msg:msgT > 0 ? msg : '', bq:bq.map(b => b[0]), pops:pops.map(o => o.txt), parts:parts.length, bad:!!badSnap, overT, nextT, kb, cx, cy, askRe, askNew, rel:!!release, fails, runLv, dryT, S:S(), OX:OX(), OY, btns:btns(), HB:btns().find(b => b.k == 'help') || null, mode, dN, dBud, dDone, dNew, dEnd, dWhy, paused, padT, hold:!!hold, helpPage, dOpen:dOpen(), showMB:showMB(), MB, PB, NEED_D, STONE, MB2, NEED_T, BIRCH, tOpen:tOpen(), tNeed, tDay, tPar, tNew, tBest, today:dayIx(), tb:tBestNow(), yh:days('yh'), yq:days('yq'), CMED, DMED, TMED, GLASS, med:{c:medM('c'), d:medM('d'), t:medM('t')}, medPts:medPts(), newMed, medLine:medLine(mode), row:rowDays(), MB3, NEED_W, WB, MOSS, wOpen:wOpen(), wN, wDone, wNeed, wPar, wNew, wWhy, wNext:wNext(), twins:T ? twins.map(([a2, b2]) => [a2, b2].map(Ti => { const i = T.flat().indexOf(Ti); return i < 0 ? null : {x:i % N, y:Math.floor(i / N)}; })) : [], clock:clock(), canHelp:canHelp(),
      done:flow ? flow.done : false, leaks:flow ? flow.leaks.length : 0, goals:flow ? flow.goals.length : 0, reached:flow ? flow.goals.filter(q => q.ok).length : 0, tiles:T ? T.map(r => r.map(Ti => ({...Ti}))) : null, rotating:T ? T.flat().filter(Ti => rotA.get(Ti)).length : 0, unl:startLvl()}),
    help:openHelp, helpPlay, art:{medalAt, pipeArt}, start, tap:tapTile, danger, restart, startD, swap, mb:mbPress, pause, resume, blur:onBlur, snapNow:snapFn, makeD, startT, makeT, startW, makeW, later, sim:s2 => { for (let k = 0; k < Math.round(s2/.05); k++) step(.05); },
    set:o => { if (o.hearts != null) hearts = o.hearts; if (o.score != null) { score = o.score; api.score(score); } if (o.overT != null) overT = o.overT; if (o.moves != null) moves = o.moves; if (o.runT != null) runT = o.runT; if (o.speed != null) speed = !!o.speed; if (o.level != null) { level = o.level; make(level); } if (o.tl != null) REC.tl = o.tl; if (o.rec) Object.assign(REC, o.rec); if (o.padT != null) padT = o.padT; if (o.dBud != null) dBud = o.dBud; if (o.dN != null) dN = o.dN; if (o.dDone != null) dDone = o.dDone; if (o.bs != null) REC.bs = o.bs; if (o.dayOff != null) dOff = o.dayOff; if (o.wN != null) wN = o.wN; if (o.tile) { Object.assign(T[o.tile.y][o.tile.x], o.tile.p); compute(); } }});
  return () => { offK(); offL(); window.removeEventListener('keydown',helpKey,true); c.removeEventListener('pointerdown',pd); c.removeEventListener('pointermove',pm); c.removeEventListener('pointerleave',pl); c.removeEventListener('pointerup',pu); c.removeEventListener('pointercancel',pu); c.removeEventListener('contextmenu',noMenu); window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); closeHelp(); saveRec(); if (A._dbg) delete A._dbg.pipes; };
}});

// =====================================================================================================
// SNOWBALL SHOWDOWN 2.0 — wave survival snow fight. Your throws LOB over your own walls; enemy throws are blocked by them.
// Duck behind walls, pack big snowballs, keep your ammo up, heal with cocoa / Warm Up / a campfire, build forts, turrets,
// trap pits and ice, hire named teammates, beat 4 bosses, and play Endless, Boss Rush or the Daily Challenge.
// =====================================================================================================
A.register('snowball', { mount(host, api){
  let __skip = false, tutA = null;
  const {c,g,w,h} = A.canvas(host, 600, 720); c.style.touchAction = 'none';
  const K = keysDown(), MID = 300, FIELD = 620, PY = 566, BAR = FIELD;
  const low = () => !!A.lowFx;
  // ---------- permanent progress (kept between games, saved with your profile) ----------
  const PERM = Object.assign({cr:0, up:{}, best:0, bosses:0}, (api.gdata && api.gdata().sb) || {});
  const PU = k => PERM.up[k] || 0;
  const curM = () => PERM.og ? 2.5 : 1;   // OG code: permanent ×2.5 on every Snowball Showdown currency earned
  const savePerm = () => { try { api.setGdata && api.setGdata({sb:PERM}); } catch(e){} };
  if (PERM.tutA == null && (PERM.best > 0 || PERM.ow)) PERM.tutA = 3;   // 16u: players who've already played never see the first-game hints
  const PUPS = [{k:'coat', n:'Warm Coat', d:'+1 max heart (never above 50)', b:20, max:10}, {k:'pockets', n:'Big Pockets', d:'Carry 2 more snowballs', b:15, max:5},
    {k:'arm', n:'Power Arm', d:'Snowballs hit 15% harder', b:25, max:10}, {k:'pack', n:'Quick Packing', d:'Pack big snowballs 12% faster', b:20, max:5},
    {k:'walls', n:'Thick Walls', d:'Your walls get +2 strength', b:20, max:5}, {k:'mitts', n:'Warm Mittens', d:'Campfires heal faster, more cocoa drops', b:20, max:5},
    {k:'stash', n:'Snowflake Stash', d:'Start with 15 more ❄', b:15, max:10}, {k:'captain', n:'Team Captain', d:'Teammates start 1 level higher', b:30, max:4},
    {k:'boots', n:'Snow Boots', d:'Move 8% faster', b:15, max:5}, {k:'rollcd', n:'Quick Roll', d:'Dodge-roll comes back 10% sooner', b:20, max:5},
    {k:'scoop', n:'Fast Scoop', d:'Scoop and regrow snowballs 12% faster', b:15, max:10}, {k:'crit', n:'Lucky Throw', d:'5% chance per level to hit for double', b:25, max:6},
    {k:'magnet', n:'Snow Magnet', d:'Grab cocoa and power-ups from farther away', b:15, max:5}, {k:'turret', n:'Turret Training', d:'Your turrets throw 12% faster', b:25, max:5},
    {k:'thermos', n:'Cocoa Thermos', d:'Heal 1 heart at the start of every wave', b:40, max:3}, {k:'shield', n:'Snow Shield', d:'Start every wave with a shield', b:60, max:1},
    {k:'mates', n:'Snow Friends', d:'Start with one more teammate', b:50, max:2},
    {k:'abcd', n:'Hero Training', d:'Your class ability comes back 6% sooner', b:30, max:5}, {k:'boss', n:'Boss Hunter', d:'+10% damage to bosses', b:30, max:5},
    {k:'regen', n:'Cocoa Flask', d:'Heal 1 heart every 35 s (5 s sooner per level)', b:40, max:4}, {k:'flakes', n:'Flake Magnet', d:'+10% snowflakes from everything', b:25, max:5},
    {k:'frost', n:'Frost Finder', d:'+1 Frost Crystal from every boss and chest', b:40, max:5}, {k:'armor', n:'Puffy Jacket', d:'6% chance to shrug off a hit', b:35, max:5},
    {k:'machine', n:'Snow Machine', d:'Snowballs refill by themselves anywhere · +20% regen in the Kingdom', b:30, max:5}];
  const pcost = u => Math.ceil(u.b * Math.pow(1.6, PU(u.k)));
  // ======== WINTER WAR: classes, skill trees, gear and special snowballs (all saved in PERM) ========
  PERM.cls = PERM.cls || 'slinger'; PERM.cx = PERM.cx || {}; PERM.sk = PERM.sk || {}; PERM.gear = PERM.gear || []; PERM.eq = PERM.eq || {}; PERM.frost = PERM.frost || 0; PERM.bank = PERM.bank || 0; PERM.balls = PERM.balls || {snow:1, shard:1, slush:1}; PERM.ball = PERM.ball || 'snow'; PERM.gid = PERM.gid || 1;
  const CLASSES = {
    slinger: {n:'Slinger', e:'🎯', col:'#00B451', hat:'#F9BF01', d:'Fast throws and a bigger pouch', ab:'Flurry', abD:'Throws 5 snowballs at once', cd:12, hp:0, ammo:4, pack:1.4},
    builder: {n:'Builder', e:'🔨', col:'#ff8a3c', hat:'#F9BF01', d:'Builds 30% cheaper, walls 50% stronger', ab:'Instant Fort', abD:'Drops a full snow fort in front of you', cd:30, hp:1},
    medic:   {n:'Medic', e:'➕', col:'#ff9ad5', hat:'#ffffff', d:'Teammates heal and revive faster', ab:'Cocoa Break', abD:'Heals you +2 and every teammate nearby, and picks up knocked-out friends', cd:25, hp:1},
    tank:    {n:'Tank', e:'🛡', col:'#5a6a80', hat:'#9ec4e8', d:'+3 hearts, a little slower', ab:'Snow Shield', abD:'Nothing can hurt you for 4 seconds', cd:20, hp:3, slow:.9},
    sniper:  {n:'Sniper', e:'🔭', col:'#2f6a3a', hat:'#121313', d:'Packed throws hit 50% harder and fly faster', ab:'Eagle Eye', abD:'Reveals hidden enemies and clears whiteouts for 6 seconds', cd:18, hp:0, snipe:1.5},
    trapper: {n:'Trapper', e:'🕳', col:'#8D5B1D', hat:'#7fe6ff', d:'A free ice patch and trap pit every break', ab:'Avalanche', abD:'Knocks every enemy back and stuns them', cd:22, hp:0}};
  const CLS_K = Object.keys(CLASSES);
  // 3 branches per class, 3 ranks each: power (+8% damage), focus (ability cooldown −10%), grit (+1 heart)
  const BRANCH = {slinger:['Arm Power', 'Quick Flurry', 'Snow Grit'], builder:['Hammer Power', 'Fast Fort', 'Sturdy Boots'], medic:['Snowball Power', 'Hot Cocoa', 'Warm Heart'], tank:['Heavy Arm', 'Shield Wall', 'Iron Belly'], sniper:['Long Shot', 'Sharp Eye', 'Camo Coat'], trapper:['Trap Power', 'Rumble', 'Thick Fur']};
  const clsXp = k => PERM.cx[k] || 0, LVMAX = 60, clsLv = k => Math.min(LVMAX, 1 + Math.floor(Math.sqrt(clsXp(k) / 60)));   /* 18o: class max level 30 → 60 (same XP curve) */
  const skR = (k, b) => ((PERM.sk[k] || {})[b] || 0), skUsed = k => [0, 1, 2].reduce((a, b) => a + skR(k, b), 0), skFree = k => (clsLv(k) - 1) - skUsed(k) - subUsed(k);
  // 18n: each branch goes to 10 ranks (was 3, so a level-30 class had 20 points and nowhere to spend them). Ranks 1-3 are exactly as before; ranks 4-10 give smaller steps.
  const SKMAX = 10, skD = r => .08*Math.min(3, r) + .03*Math.max(0, r - 3), skC = r => .1*Math.min(3, r) + .02*Math.max(0, r - 3), skH = r => Math.min(3, r) + Math.floor(Math.max(0, r - 3)/2), skTxt = (bi, r) => bi == 0 ? '+' + Math.round(skD(r)*100) + '% damage' : bi == 1 ? '−' + Math.round(skC(r)*100) + '% ability cooldown' : '+' + skH(r) + ' heart' + (skH(r) == 1 ? '' : 's');
  // ANCHOR: SUBCLASSES + PATHS (18o). From class level 10 pick one of two subclasses (switch any time, free; each keeps its own path ranks).
  // A subclass = one passive + three PATHS of 10 ranks. Paths use the same skill points as the three core branches. Save: PERM.sub {cls:subId}, PERM.sp {cls:{subId:{0,1,2}}}.
  const SUBLV = 10, PSTAT = {dmg:[.03, r => '+' + Math.round(r*3) + '% damage'], cd:[.015, r => '−' + (r*1.5) + '% ability cooldown'], hp:[.5, r => '+' + Math.floor(r/2) + ' heart' + (Math.floor(r/2) == 1 ? '' : 's')], ammo:[1, r => '+' + r + ' snowball pouch'], spd:[.015, r => '+' + (r*1.5) + '% speed'], crit:[.2, r => '+' + r + '% lucky hits']};
  const SUBS = {
    slinger:[{id:'gunner', n:'Gunner', d:'+4 snowball pouch', pas:{ammo:4}, paths:[['Deep Pockets', 'ammo'], ['Hot Hands', 'cd'], ['Heavy Pitch', 'dmg']]}, {id:'trick', n:'Trickshot', d:'+5% lucky hits', pas:{crit:1}, paths:[['Lucky Aim', 'crit'], ['Quick Feet', 'spd'], ['Curveball', 'dmg']]}],
    builder:[{id:'mason', n:'Mason', d:'+2 hearts', pas:{hp:2}, paths:[['Thick Walls', 'hp'], ['Heavy Hammer', 'dmg'], ['Fast Hands', 'cd']]}, {id:'engineer', n:'Engineer', d:'Ability comes back 15% sooner', pas:{cd:.15}, paths:[['Blueprints', 'cd'], ['Tool Belt', 'ammo'], ['Work Boots', 'spd']]}],
    medic:[{id:'field', n:'Field Medic', d:'+2 hearts', pas:{hp:2}, paths:[['Warm Scarf', 'hp'], ['Steady Hands', 'cd'], ['Running Shoes', 'spd']]}, {id:'alchemist', n:'Alchemist', d:'+10% damage', pas:{dmg:.1}, paths:[['Fizz', 'dmg'], ['Extra Vials', 'ammo'], ['Lucky Brew', 'crit']]}],
    tank:[{id:'bulwark', n:'Bulwark', d:'+3 hearts', pas:{hp:3}, paths:[['Iron Skin', 'hp'], ['Shield Drill', 'cd'], ['Big Arm', 'dmg']]}, {id:'charger', n:'Charger', d:'+8% speed', pas:{spd:.08}, paths:[['Sprint', 'spd'], ['Heavy Hitter', 'dmg'], ['Second Wind', 'hp']]}],
    sniper:[{id:'marksman', n:'Marksman', d:'+10% lucky hits', pas:{crit:2}, paths:[['Sharp Eye', 'crit'], ['Long Shot', 'dmg'], ['Steady Breath', 'cd']]}, {id:'scout', n:'Scout', d:'+10% speed', pas:{spd:.1}, paths:[['Light Feet', 'spd'], ['Spare Pouch', 'ammo'], ['Keen Eye', 'crit']]}],
    trapper:[{id:'hunter', n:'Hunter', d:'+10% damage', pas:{dmg:.1}, paths:[['Sharp Traps', 'dmg'], ['Tracker', 'spd'], ['Lucky Snare', 'crit']]}, {id:'warden', n:'Warden', d:'Ability comes back 15% sooner', pas:{cd:.15}, paths:[['Rumble Drill', 'cd'], ['Thick Hide', 'hp'], ['Deep Pockets', 'ammo']]}]};
  const subOf = k => { PERM.sub = PERM.sub || {}; return clsLv(k) >= SUBLV ? (SUBS[k] || []).find(q => q.id == PERM.sub[k]) || null : null; }, spR = (k, i) => { const S2 = subOf(k); return S2 ? (((PERM.sp || {})[k] || {})[S2.id] || {})[i] | 0 : 0; }, subUsed = k => [0, 1, 2].reduce((a, i) => a + spR(k, i), 0);
  const SS = (st, k) => { k = k || PERM.cls; const S2 = subOf(k); if (!S2) return 0; let v = S2.pas[st] || 0; S2.paths.forEach((q, i) => { if (q[1] == st) v += PSTAT[st][0]*spR(k, i); }); return v; };
  const cdMul = k => Math.max(.35, (1 - skC(skR(k, 1))) * (1 - SS('cd', k)));   // the ability never comes back faster than 35% of its base time
  const CL = () => CLASSES[PERM.cls] || CLASSES.slinger;
  // gear: five slots, six rarities (prize counter colors), upgrade with banked snowflakes + Frost Crystals
  const GRAR = [{n:'Common', c:'#c9ccd1'}, {n:'Uncommon', c:'#7fe08a'}, {n:'Rare', c:'#64CDF5'}, {n:'Epic', c:'#E9B9F7'}, {n:'Legendary', c:'#F9BF01'}, {n:'Mythic', c:'#ff6ad5'}, {n:'Snow', c:'#e6fbff', snow:1}, {n:'Celestial', c:'#b9a8ff', cel:1}, {n:'Phoenix', c:'#ff9a3c', phx:1}];   // Snow and up: only by fusing 3 of the grade below
  const GMAX = 20;   // the highest grade: Phoenix +12 (fusing 3-into-1 stops there)
  const PURE = 21;   // PURE: NINE Phoenix +12 of one slot fuse into one PURE piece (born at max level) and that slot is MAXED for good
  const gr = r => r >= PURE ? {n:'PURE', c:'#ffffff', pure:1} : GRAR[r] || {n:'Phoenix +' + (r - 8), c:'#ffb347', phx:1};   // past Phoenix: Phoenix +1, +2… up to +12
  const slotPure = sl => PERM.gear.some(x => x.slot == sl && x.rar >= PURE);
  const gGlow = g => g.pure ? '0 0 14px #ffffff, 0 0 6px #b9f3ff, 0 0 22px #ffb8ef' : g.phx ? '0 0 10px #ff6a00, 0 0 3px #ffd36a' : g.cel ? '0 0 9px #8f7bff, 0 0 2px #fff' : g.snow ? '0 0 8px #7fe6ff, 0 0 2px #fff' : '';
  const gIcon = g => g.pure ? '◇ ' : g.phx ? '🔥 ' : g.cel ? '✦ ' : g.snow ? '❄ ' : '';
  // fusing gives back everything spent on + levels (snowflakes and Frost Crystals)
  const gSpent = it => { const t = it.lv*(it.lv + 1)/2; const GB = (A.SB && A.SB.gear) || {lvFrost:1, lvFlakes:40}; return {flakes:Math.ceil(GB.lvFlakes*(1 + it.rar)*t), frost:Math.ceil(GB.lvFrost*(it.rar + 1)*t)}; };
  const fuseRefund = use => use.reduce((a, x) => { const s2 = gSpent(x); a.flakes += s2.flakes; a.frost += s2.frost; return a; }, {flakes:0, frost:0});
  const payRefund = rf => { PERM.bank += rf.flakes; PERM.frost += rf.frost; return rf.flakes || rf.frost ? ' · refunded ' + A.fmt(rf.flakes) + ' ❄ + ' + A.fmt(rf.frost) + ' 🔷 from + levels' : ''; };
  const gTop = sl => Math.max(0, ...PERM.gear.filter(x => x.slot == sl).map(x => x.rar));
  const GSLOT = {gloves:{n:'Gloves', e:'🧤', base:['Mittens', 'Gloves', 'Grips', 'Snow Paws'], stat:'throws faster'}, boots:{n:'Boots', e:'🥾', base:['Boots', 'Snow Treads', 'Ice Skids', 'Trekkers'], stat:'moves faster, grips ice'},
    hat:{n:'Hat', e:'🎩', base:['Beanie', 'Earmuffs', 'Bobble Hat', 'Helmet'], stat:'extra hearts'}, scarf:{n:'Scarf', e:'🧣', base:['Scarf', 'Neck Warmer', 'Wrap', 'Cowl'], stat:'resists freezing'}, pack:{n:'Backpack', e:'🎒', base:['Backpack', 'Satchel', 'Snow Sack', 'Rucksack'], stat:'carries more snowballs'}};
  const GPRE = ['Frosty', 'Polar', 'Glacier', 'Blizzard', 'Aurora', 'Crystal', 'Northern', 'Snowdrift', 'Icicle', 'Tundra'], GSUF = ['of the Yeti King', 'of the Frost Dragon', 'of Queen Glacia', 'of the Snowplow', 'of the Blizzard Witch', 'of Winter', 'of the North Wind', 'of the Penguin Squire'];
  const makeGear = (minR, slot0) => { const r0 = Math.random(), rar = Math.min(Math.max(5, minR || 0), Math.max(minR || 0, r0 < .45 ? 0 : r0 < .72 ? 1 : r0 < .88 ? 2 : r0 < .96 ? 3 : r0 < .99 ? 4 : 5)); const slots = Object.keys(GSLOT), freeS = slots.filter(q => !slotPure(q)), slot = slot0 || (freeS.length ? freeS : slots)[Math.floor(Math.random()*(freeS.length || slots.length))], S2 = GSLOT[slot];
    const base = S2.base[Math.floor(Math.random()*S2.base.length)], name = rar >= PURE ? 'PURE ' + base + ' of the First Snow' : rar >= 8 ? 'Phoenix ' + base + ' of the Rising Flame' : rar >= 7 ? 'Celestial ' + base + ' of the Starfall' : rar >= 6 ? 'Snow ' + base + ' of the Endless Winter' : rar >= 3 ? (S2.base[0] == base ? base : base) + ' ' + GSUF[Math.floor(Math.random()*GSUF.length)] : GPRE[Math.floor(Math.random()*GPRE.length)] + (rar >= 2 ? ' Pathfinder ' : ' ') + base;
    const it = {id:PERM.gid++, slot, rar, lv:0, name}; if (slotPure(slot) && (minR || 0) < PURE) { it.gone = 1; return it; }   /* a PURE slot is maxed: nothing new goes into it */ PERM.gear.push(it); if (PERM.gear.length > 60) { const worst = PERM.gear.filter(x => x.rar < 8 && !Object.values(PERM.eq).includes(x.id)).sort((a, b) => a.rar - b.rar || a.lv - b.lv)[0]; if (worst) PERM.gear = PERM.gear.filter(x => x !== worst); } if (!PERM.eq[slot]) PERM.eq[slot] = it.id; savePerm(); return it; };
  // PURE cleanup: once a slot is PURE, every other piece of that slot is removed (+ levels refunded). All 5 slots PURE = 5 items
  const purgePure = () => { const out = []; Object.keys(GSLOT).forEach(sl => { const pu = PERM.gear.filter(x => x.slot == sl && x.rar >= PURE); if (!pu.length) return; const keep = pu.find(x => PERM.eq[sl] == x.id) || pu[0], gone = PERM.gear.filter(x => x.slot == sl && x !== keep); if (gone.length) { out.push(...gone); PERM.gear = PERM.gear.filter(x => !gone.includes(x)); } PERM.eq[sl] = keep.id; });
    if (!out.length) return ''; const rf = payRefund(fuseRefund(out)); savePerm(); return ' · cleared ' + out.length + ' old piece' + (out.length == 1 ? '' : 's') + ' from PURE slots' + rf; };
  let pureNote = purgePure();   // old saves: clean up once on load
  const gpow = it => it ? (it.rar >= PURE ? 13 : 1 + it.rar*.5) * (1 + .15*it.lv) : 0;
  const eqd = slot => PERM.gear.find(x => x.id == PERM.eq[slot]);
  const gStat = slot => gpow(eqd(slot));
  // gear also raises snowball damage in the Snow Kingdom and raids: +12% per point of gear power, every equipped piece adds up (no cap)
  const gDmg = () => 1 + .12*Object.keys(GSLOT).reduce((a, s) => a + gStat(s), 0);
  const gearTxt = it => { const v = gpow(it); return {gloves:'+' + Math.round(6*v) + '% throw & pack speed', boots:'+' + Math.round(5*v) + '% speed, better grip', hat:'+' + Math.max(1, Math.round(v*.8)) + ' heart' + (Math.round(v*.8) > 1 ? 's' : ''), scarf:'−' + Math.min(80, Math.round(12*v)) + '% freeze time', pack:'+' + Math.round(2*v) + ' snowballs'}[it.slot] + ' · +' + Math.round(12*v) + '% Kingdom damage'; };
  const gUpCost = it => ({flakes:Math.ceil(((A.SB && A.SB.gear.lvFlakes) || 40)*(it.lv + 1)*(1 + it.rar)), frost:Math.ceil(((A.SB && A.SB.gear.lvFrost) || 1)*(it.lv + 1)*(it.rar + 1))});
  // special snowballs
  const BALLS = {snow:{n:'Snowball', e:'⚪', d:'The classic', cost:0}, shard:{n:'Ice Shard', e:'🔷', d:'Flies straight and pierces through every enemy in its path', cost:0}, slush:{n:'Slushball', e:'💧', d:'Slows whatever it hits', cost:0},
    sparkle:{n:'Sparkleball', e:'✨', d:'Big sparkly splash', cost:30}, boomer:{n:'Boomerball', e:'🪃', d:'Lands, then flies back and hits again', cost:50}, boulder:{n:'Mega Boulder', e:'🪨', d:'Huge damage, uses 3 snowballs', cost:120}};
  // ---------- seeded random (Daily Challenge uses the same seed for everyone) ----------
  let seed = 1; const R = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const today = () => { const d = new Date(); return d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(); };
  // ---------- arenas ----------
  const ARENAS = [
    {k:'lake', n:'Frozen Lake', bg:'#e3f3ff', bg2:'#c9e6fa', slip:true, hz:'Slippery ice: you slide!', cover:[]},
    {k:'village', n:'Snowy Village', bg:'#f2f7fb', bg2:'#dfe9f2', icicles:true, hz:'Watch out for falling icicles!', cover:[{x:70, y:140, w:80, h:56, house:1}, {x:450, y:140, w:80, h:56, house:1}]},
    {k:'pass', n:'Mountain Pass', bg:'#edf2f6', bg2:'#d3dde6', aval:true, hz:'Avalanches roll down the mountain!', cover:[{x:250, y:120, w:100, h:40, rock:1}]},
    {k:'castle', n:'Ice Castle', bg:'#e6f0ff', bg2:'#c6d8f5', wind:true, hz:'Wind bends every throw!', cover:[{x:40, y:200, w:90, h:44, ice:1}, {x:470, y:200, w:90, h:44, ice:1}]},
  ];
  // ---------- enemies ----------
  const TYPES = {
    thrower: {hp:1, sp:55, cool:[2.8,2.3,1.9], col:'#FF4539', pts:50, cover:1},
    fast:    {hp:1, sp:110, cool:[1.9,1.5,1.2], col:'#F9BF01', pts:70},
    golem:   {hp:6, sp:30, cool:[3.2,2.8,2.4], col:'#e8f0f8', pts:150, big:1},
    flanker: {hp:2, sp:110, cool:[2.2,1.8,1.4], col:'#b48cff', pts:90, flank:1},
    builder: {hp:2, sp:60, cool:[3.2,2.8,2.4], col:'#64CDF5', pts:90, build:1},
    sniper:  {hp:2, sp:50, cool:[3.4,2.8,2.2], col:'#2f6a3a', pts:120, snipe:1, cover:1},
    sledder: {hp:2, sp:150, cool:[9,9,9], col:'#ff8a3c', pts:100, sled:1},
    medic:   {hp:2, sp:60, cool:[3,3,3], col:'#ffffff', pts:110, medic:1},
    catapult:{hp:4, sp:25, cool:[4.6,3.8,3.2], col:'#8D5B1D', pts:140, cat:1},
    iceman:  {hp:2, sp:80, cool:[2.6,2.2,1.8], col:'#7fe6ff', pts:100, ice:1},
  };
  const TNAME = {thrower:'Thrower', fast:'Speedy', golem:'Snow Golem', flanker:'Flanker', builder:'Builder', sniper:'Sniper', sledder:'Sledder', medic:'Medic', catapult:'Catapult crew', iceman:'Ice thrower'};
  const BOSSES = {yeti:{n:'THE YETI KING', hp:60, col:'#f4f8ff'}, plow:{n:'THE SNOWPLOW BOT', hp:70, col:'#ff8a3c'}, witch:{n:'THE BLIZZARD WITCH', hp:70, col:'#6a4ab8'}, dragon:{n:'THE FROST DRAGON', hp:150, col:'#9fe8ff'}};
  const MATE_NAMES = ['Maya', 'Leo', 'Ava', 'Sam', 'Zoe', 'Kai', 'Mia', 'Ben', 'Ivy', 'Max'];
  // ---------- state ----------
  let st = 'ready', mode = 'endless', phase = 'fight', me, foes = [], balls = [], walls = [], builds = [], mates = [], drops = [], fx = [], nums = [], prints = [];
  let score = 0, wave = 0, flakes = 0, t = 0, quiz = false, boss = null, arena = 0, pw = {icy:0, mega:0, rapid:0, shield:0}, msg = '', msgT = 0, shake = 0, combo = 0, comboT = 0, waveHurt = false, bossesBeat = 0;
  let aim = {x:300, y:150}, aiming = false, packing = false, packT = 0, mouseOn = false, tool = 0, guide = false, upOpen = false, white = 0, hazT = 0, haz = null, cheerT = 0, builtN = 0;
  const touch = {l:false, r:false, duck:false};
  const snow = []; for (let i = 0; i < 70; i++) snow.push({x:Math.random()*600, y:Math.random()*620, s:.5 + Math.random()});
  const D3 = a => A.D(a[0], a[1], a[2]);
  const say = (s2, d = 2.5) => { msg = s2; msgT = d; };
  const AR = () => ARENAS[arena % ARENAS.length];
  const armM = () => (1 + .15*PU('arm')) * (1 + skD(skR(PERM.cls, 0))) * (1 + SS('dmg'));
  const maxAmmo = () => 10 + 2*PU('pockets') + (CL().ammo || 0) + Math.round(SS('ammo')) + Math.round(2*gStat('pack'));
  const rollCD = () => 1.6 * (1 - .1*PU('rollcd'));
  const wallHp = k => ((k == 'reinforced' ? 16 : k == 'ice' ? 10 : 6) + 2*PU('walls')) * (PERM.cls == 'builder' ? 1.5 : 1);
  // ---------- setup ----------
  const startGame = m => { mode = m || mode; seed = mode == 'daily' ? today() : (Math.random()*1e9)|0;
    const hp = A.lives(A.D(6,5,4) + A.U('life') + PU('coat') + (CL().hp || 0) + skH(skR(PERM.cls, 2)) + Math.floor(SS('hp')) + (eqd('hat') ? Math.max(1, Math.round(gStat('hat')*.8)) : 0));
    me = {x:300, y:PY, vx:0, hp, max:hp, inv:0, duck:false, roll:0, rollCd:0, rdir:1, freeze:0, ammo:maxAmmo(), throwT:0, hitT:0, face:1, scoop:0, ab:0, shieldT:0, eye:0, cls:PERM.cls};
    balls = []; drops = []; builds = []; mates = []; fx = []; nums = []; score = 0; wave = 0; flakes = 20 + 15*PU('stash'); arena = mode == 'daily' ? today() % 4 : 0; pw = {icy:0, mega:0, rapid:0, shield:0}; boss = null; bossesBeat = 0; builtN = 0; combo = 0;
    walls = [{x:150, y:476, w:80, h:24, hp:wallHp('snow'), max:wallHp('snow'), mine:1, kind:'snow'}, {x:370, y:476, w:80, h:24, hp:wallHp('snow'), max:wallHp('snow'), mine:1, kind:'snow'}];
    for (let i = 0; i < Math.min(4, A.U('mate') + PU('mates') + lodgeN()); i++) addMate(['thrower', 'builder', 'medic'][i % 3]);
    rewarded = false; st = 'play'; nextWave(); api.score(0); };
  const lodgeLv = () => ((((PERM.ow || {}).base || {}).rooms || {}).lodge | 0), lodgeN = () => Math.min(3, lodgeLv()), lodgeUp = () => Math.max(0, lodgeLv() - 3);   // Snow Friends Lodge (Snow Kingdom base, Frost Crystals)
  const addMate = role => { if (mates.length >= 4) return false; const lv = 1 + PU('captain') + lodgeUp(); mates.push({name:MATE_NAMES[(mates.length + wave) % MATE_NAMES.length], role, lv, xp:0, x:80 + mates.length*140, y:PY + 6, hp:2 + lv, max:2 + lv, ko:false, rev:0, cool:1 + Math.random(), tx:0, duck:false, job:0}); return true; };
  const spawn = (k, x, y) => { const T = TYPES[k], hp = T.hp + Math.floor(wave/5) + Math.max(0, Math.floor((wave - 20)/2)); foes.push({k, x: x == null ? 60 + R()*480 : x, y: y == null ? 40 + R()*140 : y, hp, max:hp, cool:1 + R()*2, tx:0, ty:0, rt:0, slow:0, kb:0, kx:0, duck:false, dt:0, act:0}); };
  const bossFor = wv => mode == 'rush' ? ['yeti', 'plow', 'witch', 'dragon'][(wv - 1) % 4] : wv % 20 == 0 ? 'dragon' : ['yeti', 'plow', 'witch'][(wv/5 - 1) % 3];
  const nextWave = () => { wave++; foes = []; balls = []; phase = 'fight'; waveHurt = false; haz = null; hazT = 4 + R()*4;
    if (me && wave > 1 && PU('thermos')) me.hp = Math.min(me.max, me.hp + PU('thermos')); if (PU('shield')) pw.shield = 1;
    if (mode == 'endless' && (wave - 1) % 3 == 0 && wave > 1) { arena++; say('New arena: ' + AR().n + '! ' + AR().hz, 3.5); } else if (wave == 1) say(AR().n + ' · ' + AR().hz, 3);
    walls = walls.filter(W2 => W2.mine);   // enemy walls melt between waves
    // the enemy side always gets a little cover to hide behind
    const nW = 1 + Math.min(3, Math.floor(wave/3)); for (let i = 0; i < nW; i++) walls.push({x:40 + R()*440, y:170 + R()*70, w:70, h:20, hp:4 + Math.floor(wave/4), max:4 + Math.floor(wave/4), mine:0, kind:'snow'});
    const isBoss = mode == 'rush' || wave % 5 == 0;
    if (isBoss) { const k = bossFor(wave), B = BOSSES[k], sc = (1 + (wave/5 - 1)*.45) * A.D(.8, 1, 1.25) * (mode == 'rush' ? .7 + wave*.15 : 1);
      boss = {k, n:B.n, x:300, y:k == 'dragon' ? 118 : 100, hp:B.hp*sc, max:B.hp*sc, cool:2, vx:90, charge:0, col:B.col, ph:1, tp:0, kb:0}; say(B.n + ' appears!', 3); A.sfx('bad');
      for (let i = 0; i < 1 + Math.floor(wave/10); i++) spawn('thrower'); return; }
    const n = Math.min(12 + Math.floor(Math.max(0, wave - 15)/3), 22, 2 + Math.floor(wave*.8)), pool = ['thrower', 'thrower'];
    if (wave >= 2) pool.push('fast'); if (wave >= 3) pool.push('builder', 'sniper'); if (wave >= 4) pool.push('golem', 'flanker', 'sledder'); if (wave >= 6) pool.push('medic', 'iceman'); if (wave >= 8) pool.push('catapult', 'fast', 'flanker', 'golem'); if (wave >= 12) pool.push('catapult', 'sniper', 'iceman');
    for (let i = 0; i < n; i++) spawn(pool[Math.floor(R()*pool.length)]); };
  // ---------- throwing ----------
  // straight throw (enemies) and lob (you, teammates, turrets, catapults: flies over walls and lands on the target)
  const straight = (from, tx, ty, o) => { const d = Math.hypot(tx - from.x, ty - from.y) || 1, sp = o.sp || 300; balls.push({x:from.x, y:from.y, vx:(tx - from.x)/d*sp, vy:(ty - from.y)/d*sp, mine:o.mine, dmg:o.dmg || 1, r:o.r || 5, ice:o.ice, life:3}); };
  const lob = (from, tx, ty, o) => { const d = Math.hypot(tx - from.x, ty - from.y), sp = o.sp || 480, wind = AR().wind ? Math.sin(t*.4)*60 : 0;
    balls.push({lob:1, x0:from.x, y0:from.y - 20, x1:tx + (o.mine ? wind*d/600 : 0), y1:ty, t:0, T:Math.max(.35, d/sp), mine:o.mine, dmg:o.dmg || 1, r:o.r || 5, big:o.big, kind:o.kind || 'n', ice:o.ice, tur:o.tur, x:from.x, y:from.y, z:0, life:9}); };
  const nearestFoe = (x, y) => { let best = null, bd = 1e9; for (const f of foes) { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } } if (boss) { const d = Math.hypot(boss.x - x, boss.y - y); if (d < bd) best = boss; } return best; };
  const throwMine = () => { if (!me || me.ammo <= 0) { say('Out of snowballs! Stand on a ❄ snow pile or duck behind a wall to scoop more', 2); A.sfx('bad'); packing = false; packT = 0; return; }
    const p2 = Math.min(1, packT), small = packT < .12, nf = nearestFoe(me.x, me.y), tgt = mouseOn || aiming ? aim : nf ? {x:nf.x + Math.sign((nf.tx || nf.x) - nf.x)*20, y:nf.y} : {x:me.x, y:120};
    const bk = PERM.balls[PERM.ball] ? PERM.ball : 'snow'; if (bk == 'boulder' && me.ammo < 3) { say('The Mega Boulder needs 3 snowballs', 1.4); A.sfx('bad'); packing = false; packT = 0; return; }
    const crit = Math.random() < .05*PU('crit'), snipeM = !small && CL().snipe ? CL().snipe : 1, ballM = {snow:1, shard:.85, slush:.85, sparkle:.75, boomer:.7, boulder:4}[bk];
    const dmg = (small ? 1 : 1 + 2*p2) * armM() * (pw.mega > 0 ? 2 : 1) * (crit ? 2 : 1) * snipeM * ballM, r = (small ? 5 : 5 + 5*p2) + (pw.mega > 0 ? 3 : 0) + (bk == 'boulder' ? 8 : 0), sp = (small ? 760 : 640 - 220*p2) * (snipeM > 1 ? 1.3 : 1);
    if (bk == 'shard') { straight(me, tgt.x, Math.min(MID - 4, tgt.y), {mine:1, dmg, r:5, sp:620}); balls[balls.length - 1].pierce = 1; balls[balls.length - 1].shard = 1; }
    else lob(me, tgt.x, Math.min(MID - 4, tgt.y), {mine:1, dmg, r, sp:sp * (pw.rapid > 0 ? 1.3 : 1), big:p2 >= .6 || pw.mega > 0 || bk == 'boulder', kind:pw.mega > 0 || bk == 'sparkle' || bk == 'boulder' ? 'mega' : pw.icy > 0 || bk == 'slush' ? 'icy' : 'n'});
    if (bk == 'boomer' && balls.length) balls[balls.length - 1].boomer = 1; if (bk == 'boulder') me.ammo -= 2;
    if (crit) addNum(me.x, me.y - 50, 'LUCKY ×2!', '#F9BF01'); me.ammo--; me.throwT = .22; me.duck = false; packing = false; packT = 0; A.tone(small ? 640 : 420, .05, 'triangle', .04); };
  // ---------- class abilities (Q, F or the ⭐ button) ----------
  const abCd = () => CL().cd * cdMul(PERM.cls) * (1 - .06*PU('abcd'));
  const useAbility = () => { if (!me || st != 'play' || phase != 'fight' || me.ab > 0 || me.freeze > 0) return; const C2 = CL(); me.ab = abCd(); A.sfx('win'); say('⭐ ' + C2.ab + '!', 1.6); cheerT = .6;
    if (PERM.cls == 'slinger') { const tg = mouseOn ? aim : (nearestFoe(me.x, me.y) || {x:300, y:120}); for (let k2 = -2; k2 <= 2; k2++) lob(me, tg.x + k2*40, Math.min(MID - 4, tg.y + Math.abs(k2)*10), {mine:1, dmg:1.5*armM(), r:7, sp:700, big:true}); }
    else if (PERM.cls == 'builder') { const y = Math.max(MID + 40, me.y - 70); walls.push({x:Math.max(10, Math.min(470, me.x - 60)), y:y - 14, w:120, h:28, hp:wallHp('snow')*1.5, max:wallHp('snow')*1.5, mine:1, kind:'snow', fort:1}); splat(me.x, y, 20); stat(api, 'snowBuild', 1, 'add'); }
    else if (PERM.cls == 'medic') { me.hp = Math.min(me.max, me.hp + 2); addNum(me.x, me.y - 40, '+2 ♥', '#00B451'); for (const m of mates) { if (Math.hypot(m.x - me.x, m.y - me.y) < 220) { if (m.ko) m.ko = false; m.hp = m.max; addNum(m.x, m.y - 30, '+♥', '#00B451'); } } }
    else if (PERM.cls == 'tank') { me.shieldT = 4; }
    else if (PERM.cls == 'sniper') { me.eye = 6; white = 0; }
    else if (PERM.cls == 'trapper') { shake = .5; for (const f of foes) { f.y = Math.max(30, f.y - 120); f.ty = f.y; f.slow = 3; f.kb = .4; f.hp -= 1; if (f.hp <= 0) killFoe(f); } if (boss) hitBoss(3, boss.x, boss.y); splat(300, 200, 40); } };
  // ---------- hurting ----------
  const hurtMe = (dmg, ice) => { if (!me || me.inv > 0 || me.roll > 0 || me.shieldT > 0 || A.immortal) return; if (Math.random() < .06*PU('armor')) { me.inv = .4; addNum(me.x, me.y - 40, 'Shrugged off!', '#2f8ad8'); return; } if (pw.shield > 0) { pw.shield = 0; me.inv = .6; A.tone(900,.1,'sine',.05); return; }
    me.hp -= dmg; me.inv = .8; me.hitT = .3; waveHurt = true; shake = Math.max(shake, .15); A.sfx('bad'); if (ice) { me.freeze = 1 * (1 - Math.min(.8, .12*gStat('scarf'))); if (me.freeze > .25) say('🥶 Frozen for a moment!', 1.2); }
    if (me.hp <= 0) { quiz = learn2(host, api, 'SPLAT! ANSWER TO SHAKE OFF THE SNOW', () => { quiz = false; me.hp = Math.ceil(me.max/2); me.inv = 2; }, () => { quiz = false; gameOver(); }); } };
  let rewarded = false;
  const endRewards = () => { if (rewarded) return 0; rewarded = true; stat(api,'snowWave',wave,'max'); const cr = Math.floor((wave*1.5 + bossesBeat*5)*curM()); PERM.cr += cr; PERM.bank += Math.floor(flakes/2*curM()); PERM.best = Math.max(PERM.best, wave); savePerm(); return cr; };
  A.onCash = A.onCash || {}; A.onCash.snowball = () => { if (st == 'play' && wave > 0) { const cr = endRewards(); A.toast && A.toast('+' + cr + ' ice crystals · +' + Math.floor(flakes/2*curM()) + ' banked snowflakes'); } };
  const gameOver = () => { st = 'over'; A.sfx('over'); const cr = endRewards(); say('+' + cr + ' 🧊 ice crystals for permanent upgrades', 5); api.over(score); };
  const addNum = (x, y, txt, col) => { if (nums.length < 40) nums.push({x, y, txt, col:col || '#14204a', t:1}); };
  const SP = window.WLSnow || null; if (SP) ['icons', 'balls', 'impacts', 'effects', 'rooms'].forEach(SP.sheet);   /* 40i: Jonah's Wilderland-Giant-V2 snow pictures (snow-paint.js) */
  const splat = (x, y, n, col) => { if (SP && n >= 5) SP.hit('snow', 'ball', x, y, 30 + n*2); const k = low() ? Math.ceil(n/3) : n; for (let i = 0; i < k; i++) fx.push({x, y, vx:(Math.random() - .5)*160, vy:(Math.random() - .8)*140, t:.5 + Math.random()*.3, col:col || '#ffffff', r:1.5 + Math.random()*2.5}); };
  const killFoe = f => { if (f.dead) return; f.dead = 1; const T = TYPES[f.k]; score += T.pts + wave*10; flakes += Math.round(10*(1 + .1*PU('flakes'))); api.score(score); splat(f.x, f.y, 14);
    const r = Math.random(), cocoa = .2 + .04*PU('mitts');
    if (r < cocoa) drops.push({x:Math.max(30, Math.min(570, f.x)), y:MID + 20, vy:60, k:'cocoa', life:14});
    else if (r < cocoa + .2) drops.push({x:Math.max(30, Math.min(570, f.x)), y:MID + 20, vy:60, k:['icy','mega','rapid','shield'][Math.floor(Math.random()*4)], life:12}); };
  const hitBoss = (dmg, x, y, quiet) => { if (!boss) return; dmg *= 1 + .1*PU('boss'); boss.hp -= dmg; boss.kb = .15; if (!quiet) addNum(x, y - 30, '-' + Math.round(dmg*10)/10, '#FF4539');
    const ph = boss.hp < boss.max/3 ? 3 : boss.hp < boss.max*2/3 ? 2 : 1; if (ph > boss.ph) { boss.ph = ph; say(boss.n + (ph == 2 ? ' gets angry!' : ' goes WILD!'), 2.5); shake = .4; A.sfx('bad'); }
    if (boss.hp <= 0) { score += 1500 + wave*100; flakes += 80; bossesBeat++; PERM.bosses++; { const fr = Math.round((10 + Math.floor(wave/2) + PU('frost'))*curM()); PERM.frost += fr; const it = makeGear(2); setTimeout(() => say('🎁 ' + gr(it.rar).n + ' gear: ' + it.name + ' · +' + fr + ' ❄ Frost Crystals', 3.5), 2600); PERM.cx[PERM.cls] = clsXp(PERM.cls) + 60; } api.score(score); A.sfx('win'); stat(api,'snowBoss',1,'add'); say(boss.n + ' is defeated!', 3); shake = .5; splat(boss.x, boss.y, 40); boss = null; } };
  // ---------- build menu ----------
  const TOOLS = [{k:'wall', n:'Wall', e:'🧱', cost:10}, {k:'upgrade', n:'Upgrade wall', e:'⬆', cost:15}, {k:'fort', n:'Snow fort', e:'🏰', cost:40}, {k:'turret', n:'Turret', e:'🎯', cost:35},
    {k:'pit', n:'Trap pit', e:'🕳', cost:20}, {k:'ice', n:'Ice patch', e:'🧊', cost:15}, {k:'fire', n:'Campfire', e:'🔥', cost:40}, {k:'repair', n:'Repair all', e:'🔧', cost:0},
    {k:'cocoa', n:'Warm Up +♥', e:'☕', cost:15}, {k:'mate', n:'Teammate', e:'🧒', cost:0}, {k:'role', n:'Mate role', e:'🔁', cost:0}, {k:'undo', n:'Undo (Z)', e:'↩', cost:0}, {k:'remove', n:'Remove', e:'🗑', cost:0}, {k:'go', n:'Next wave', e:'▶', cost:0}];
  const PLACE = ['wall', 'fort', 'turret', 'pit', 'ice', 'fire', 'upgrade', 'remove']; let placed = [], freeTrap = {};   // what you built this break, newest last (for Undo); the Trapper's free pit + ice each break
  const toolCost = k => (PERM.cls == 'builder' && ['wall', 'fort', 'turret', 'pit', 'ice', 'fire', 'upgrade'].includes(k) ? .7 : 1) * (PERM.cls == 'trapper' && freeTrap[k] ? 0 : 1) * toolCost0(k);
  const toolCost0 = k => k == 'repair' ? walls.filter(W2 => W2.mine).reduce((a, W2) => a + Math.ceil(W2.max - W2.hp), 0) * 2 : k == 'mate' ? (mates.length >= 4 ? Infinity : 40 + mates.length*40) : (TOOLS.find(T2 => T2.k == k) || {cost:0}).cost;
  // the wall under your finger: one whose box contains the tap wins (the last drawn is on top), otherwise the nearest one close by
  const pickWall = (x, y) => { let best = null, bd = 1e9; walls.forEach((W3, i) => { if (!W3.mine || W3.hp <= 0) return; const dx = Math.max(W3.x - x, 0, x - (W3.x + W3.w)), dy = Math.max(W3.y - y, 0, y - (W3.y + W3.h)), d = Math.hypot(dx, dy) - i*1e-6; if (d < 30 && d < bd) { bd = d; best = W3; } }); return best; };
  const CAPS = {wall:12, fort:12, turret:6, pit:6, ice:6};
  const capN = k => k == 'wall' || k == 'fort' ? walls.filter(W3 => W3.mine).length : builds.filter(B3 => B3.k == k).length;
  const useTool = (k, x, y) => { if (k == 'go') { placed = []; nextWave(); return; } const cost = toolCost(k);
    if (k == 'undo') { const last = placed.pop(); if (!last) return say('Nothing to undo'); if (last.up) { last.ref.kind = last.up.kind; last.ref.max = last.up.max; last.ref.hp = Math.min(last.ref.hp, last.ref.max); } else { walls = walls.filter(W2 => W2 !== last.ref); builds = builds.filter(B2 => B2 !== last.ref); } flakes += last.cost; A.sfx('blip'); say('↩ Undone · +' + last.cost + ' ❄ back', 1.4); return; }
    if (k == 'remove') { y = y == null ? me.y - 60 : y; x = x == null ? me.x : x; const W2 = pickWall(x, y), B2 = !W2 && builds.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).find(B3 => Math.hypot(B3.x - x, B3.y - y) < 44);
      const it = W2 || B2; if (!it) return say('Tap one of your walls or buildings to remove it'); const was = placed.find(p2 => p2.ref === it && !p2.up); const back = was ? was.cost : Math.floor(((TOOLS.find(T2 => T2.k == (W2 ? (W2.fort ? 'fort' : 'wall') : B2.k)) || {cost:10}).cost) / 2);
      walls = walls.filter(W3 => W3 !== it); builds = builds.filter(B3 => B3 !== it); placed = placed.filter(p2 => p2.ref !== it); flakes += back; A.sfx('blip'); say('🗑 Removed · +' + back + ' ❄ back', 1.4); return; }
    if (k == 'role') { const m = mates.find(m2 => !m2.ko && m2.role == 'thrower') || mates[0]; if (!m) return say('Hire a teammate first'); const order = ['thrower', 'builder', 'medic']; m.role = order[(order.indexOf(m.role) + 1) % 3]; say(m.name + ' is now a ' + m.role, 1.6); return; }
    if (!isFinite(cost)) return say('Your team is full (4)!'); if (flakes < cost) { A.sfx('bad'); say('Need ' + cost + ' ❄'); return; }
    if (k == 'repair') { if (!cost) return say('Your walls are fine!'); walls.forEach(W2 => { if (W2.mine) W2.hp = W2.max; }); }
    else if (k == 'cocoa') { if (me.hp >= me.max) return say('Your hearts are full!'); me.hp = Math.min(me.max, me.hp + 1); say('☕ Warm cocoa: +1 heart', 1.4); }
    else if (k == 'mate') { const role = ['thrower', 'builder', 'medic'][mates.length % 3]; addMate(role); say('Hired ' + mates[mates.length - 1].name + ' the ' + role + '!', 2); }
    else { const x0 = x, y0 = y; y = Math.max(MID + 30, Math.min(PY - 50, y)); x = Math.max(30, Math.min(570, x));
      if (CAPS[k] && capN(k) >= CAPS[k]) { A.sfx('bad'); return say('Max ' + CAPS[k] + ' ' + (k == 'wall' || k == 'fort' ? 'walls and forts' : k == 'turret' ? 'turrets' : k == 'pit' ? 'trap pits' : 'ice patches') + '! Upgrade or remove one to build more', 2.2); }
      if (k == 'upgrade') { const W2 = pickWall(x0, y0); if (!W2) return say('Tap one of your walls to upgrade it'); if (W2.kind == 'reinforced') return say('That wall is already reinforced!');
        placed.push({ref:W2, cost, up:{kind:W2.kind, max:W2.max}}); W2.kind = W2.kind == 'snow' ? 'ice' : 'reinforced'; const m = wallHp(W2.kind); W2.max = W2.fort ? m*1.5 : m; W2.hp = W2.max; say('Upgraded to ' + (W2.kind == 'ice' ? 'an ice wall' : 'a reinforced wall') + '!', 1.6); }
      else if (k == 'wall') { walls.push({x:x - 40, y:y - 12, w:80, h:24, hp:wallHp('snow'), max:wallHp('snow'), mine:1, kind:'snow'}); placed.push({ref:walls[walls.length - 1], cost}); }
      else if (k == 'fort') { walls.push({x:x - 60, y:y - 14, w:120, h:28, hp:wallHp('snow')*1.5, max:wallHp('snow')*1.5, mine:1, kind:'snow', fort:1}); placed.push({ref:walls[walls.length - 1], cost}); }
      else if (k == 'fire') { if (builds.some(b => b.k == 'fire')) return say('Only one campfire at a time · remove it to move it'); builds.push({k, x, y:Math.max(y, PY - 60), hp:4}); placed.push({ref:builds[builds.length - 1], cost}); }
      else { builds.push({k, x, y, hp:k == 'turret' ? 5 : 3, cool:1, r:k == 'pit' ? 26 : 40}); placed.push({ref:builds[builds.length - 1], cost}); if (freeTrap[k]) freeTrap[k] = 0; } builtN++; stat(api, 'snowBuild', 1, 'add'); }
    flakes -= cost; A.sfx('coin'); };
  // ---------- input ----------
  // ---------- Class & skills / Loadout & gear panels (HTML, scrollable) ----------
  let panelEl = null;
  const closePanelS = () => { if (panelEl) { panelEl.remove(); panelEl = null; } };
  const openPanel = tab => { const keepY = panelEl && panelEl._tab == tab && panelEl._body ? panelEl._body.scrollTop : 0; closePanelS(); const el = A.el; panelEl = el('div', {position:'absolute', left:'0', top:'0', width:'600px', height:'720px', background:'rgba(10,20,50,.97)', color:'#fff', zIndex:6, display:'flex', flexDirection:'column', padding:'14px', boxSizing:'border-box', font:'600 14px '+A.font});
    if (wm) { panelEl.style.left = '50%'; panelEl.style.transform = 'translateX(-50%)'; panelEl.style.maxWidth = '100%'; panelEl.style.maxHeight = '100%'; }   /* 16w: centred over the Kingdom */ panelEl.addEventListener('pointerdown', e => e.stopPropagation()); host.style.position = host.style.position || 'relative'; host.appendChild(panelEl); { const pe = panelEl; Promise.resolve().then(() => { try { if (A.icon && A.icon.swap && pe.isConnected) A.icon.swap(pe); } catch (e) {} }); }   /* P2e: emoji → hand-drawn icons in this panel */
    const top = el('div', {display:'flex', gap:'6px', alignItems:'center', marginBottom:'8px'}); panelEl.appendChild(top);
    const B = (txt, fn, bg, fg) => { const b = el('button', {background:bg || '#3f8fd8', color:fg || '#fff', border:'none', borderRadius:'999px', padding:'7px 12px', font:'800 13px '+A.font, cursor:'pointer'}, txt); b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
    [['class', '🎽 Class & skills'], ['loadout', '🎒 Loadout & gear']].forEach(([k, n]) => top.appendChild(B(n, () => openPanel(k), tab == k ? '#D5F367' : 'rgba(255,255,255,.14)', tab == k ? '#14204a' : '#fff')));
    const picB = b => { if (SP) { const e = SP.el(b.textContent, 20); if (e) { e.style.margin = '-3px 5px -3px -4px'; b.insertBefore(e, b.firstChild); } } return b; };
    const x = B('✕ Done', closePanelS, '#ffffff', '#14204a'); x.style.marginLeft = 'auto'; top.appendChild(x);
    const body = el('div', {overflowY:'auto', flex:'1', display:'flex', flexDirection:'column', gap:'8px'}); panelEl.appendChild(body); panelEl._tab = tab; panelEl._body = body; if (keepY) Promise.resolve().then(() => { body.scrollTop = keepY; });   // stay where you were after Upgrade / Equip / Fuse
    const card = () => { const r = el('div', {background:'rgba(255,255,255,.07)', borderRadius:'12px', padding:'10px 12px', display:'flex', flexDirection:'column', gap:'6px'}); body.appendChild(r); return r; };
    if (tab == 'class') { CLS_K.forEach(k => { const C2 = CLASSES[k], on = PERM.cls == k, r = card(); if (on) r.style.boxShadow = 'inset 0 0 0 2px #D5F367';
        const h = el('div', {display:'flex', alignItems:'center', gap:'8px'}); { const e = SP && SP.charEl('c-' + k, 58); if (e) { e.style.margin = '-6px 0'; h.appendChild(e); } } h.appendChild(el('div', {font:'800 17px '+A.font, color:on ? '#D5F367' : '#fff', flex:'1'}, C2.e + ' ' + C2.n + ' · Lv ' + clsLv(k) + (on ? ' · playing' : ''))); if (!on) h.appendChild(B('Pick', () => { PERM.cls = k; savePerm(); openPanel('class'); }, '#00B451')); r.appendChild(h);
        r.appendChild(el('div', {font:'500 12px '+A.font, color:'#cfe3f5'}, C2.d + ' · ⭐ ' + C2.ab + ': ' + C2.abD + ' (every ' + +(C2.cd*cdMul(k)*(1 - .06*PU('abcd'))).toFixed(1) + ' s' + (cdMul(k) < 1 ? ', was ' + C2.cd + ' s' : '') + ')'));
        const nx = Math.pow(clsLv(k), 2)*60; r.appendChild(el('div', {font:'600 11px '+A.font, color:'#9fe8ff'}, 'Class XP ' + clsXp(k) + (clsLv(k) < LVMAX ? ' / ' + nx + ' for level ' + (clsLv(k) + 1) : ' (max level ' + LVMAX + ')') + ' · ' + skFree(k) + ' skill point' + (skFree(k) == 1 ? '' : 's') + ' to spend'));
        const tr = el('div', {display:'flex', gap:'6px', flexWrap:'wrap'}); BRANCH[k].forEach((bn, bi) => { const rk = skR(k, bi), can = skFree(k) > 0 && rk < SKMAX; const b = B(bn + ' ' + rk + '/' + SKMAX + ' · ' + skTxt(bi, rk), () => { if (!can) { A.sfx('bad'); return; } PERM.sk[k] = PERM.sk[k] || {}; PERM.sk[k][bi] = rk + 1; savePerm(); A.sfx('coin'); openPanel('class'); }, can ? '#3f8fd8' : 'rgba(255,255,255,.1)'); b.title = rk < SKMAX ? 'Next rank: ' + skTxt(bi, rk + 1) : 'Max rank'; tr.appendChild(picB(b)); }); r.appendChild(tr);
        { const S2 = subOf(k), sr = el('div', {display:'flex', gap:'6px', flexWrap:'wrap', marginTop:'6px', alignItems:'center'}); if (clsLv(k) < SUBLV) sr.appendChild(el('div', {font:'600 11px '+A.font, color:'#8fb9c9'}, '🔒 Subclasses unlock at class level ' + SUBLV + ': ' + SUBS[k].map(q => q.n).join(' or '))); else { sr.appendChild(el('div', {font:'800 12px '+A.font, color:'#F9BF01'}, 'Subclass:')); SUBS[k].forEach(q => { const on2 = S2 && S2.id == q.id, b = B((on2 ? '✔ ' : '') + q.n + ' · ' + q.d, () => { PERM.sub = PERM.sub || {}; PERM.sub[k] = q.id; savePerm(); A.sfx('coin'); openPanel('class'); }, on2 ? '#F9BF01' : '#5a4a8a'); if (on2) b.style.color = '#121313'; b.title = 'Paths: ' + q.paths.map(z => z[0]).join(', ') + '. Switch any time; each subclass keeps its own path ranks.'; { const e = SP && SP.charEl('c-' + q.id, 34); if (e) { e.style.margin = '-7px 4px -7px -6px'; e.style.verticalAlign = 'middle'; b.insertBefore(e, b.firstChild); } } sr.appendChild(b); }); } r.appendChild(sr);
          if (S2) { const pr = el('div', {display:'flex', gap:'6px', flexWrap:'wrap', marginTop:'6px'}); S2.paths.forEach((q, i) => { const rk = spR(k, i), can = skFree(k) > 0 && rk < SKMAX, b = B(q[0] + ' ' + rk + '/' + SKMAX + ' · ' + PSTAT[q[1]][1](rk), () => { if (!can) { A.sfx('bad'); return; } PERM.sp = PERM.sp || {}; PERM.sp[k] = PERM.sp[k] || {}; PERM.sp[k][S2.id] = PERM.sp[k][S2.id] || {}; PERM.sp[k][S2.id][i] = rk + 1; savePerm(); A.sfx('coin'); openPanel('class'); }, can ? '#8a5cf0' : 'rgba(255,255,255,.1)'); b.title = rk < SKMAX ? 'Next rank: ' + PSTAT[q[1]][1](rk + 1) : 'Max rank'; pr.appendChild(picB(b)); }); r.appendChild(pr); } else if (clsLv(k) >= SUBLV) r.appendChild(el('div', {font:'600 11px '+A.font, color:'#E9B9F7'}, 'Pick a subclass to open its three paths (10 ranks each).')); }
        r.appendChild(el('div', {font:'500 11px '+A.font, color:'#8fb9c9'}, 'Each branch goes to rank ' + SKMAX + '. Ranks 1-3: +8% damage · −10% ability cooldown · +1 heart. Ranks 4-10: +3% damage · −2% cooldown · +1 heart every 2 ranks. Tap a branch to spend a point.')); }); }
    if (tab == 'loadout') { const r0 = card(); r0.appendChild(el('div', {font:'800 15px '+A.font, color:'#D5F367'}, '🔷 ' + A.fmt(PERM.frost) + ' Frost Crystals · ❄ ' + A.fmt(PERM.bank) + ' banked snowflakes (half of what you have left at the end of each game) · 🧊 ' + A.fmt(PERM.cr) + ' ice crystals')); r0.appendChild(el('div', {font:'800 13px '+A.font, color:'#ffb347'}, '💥 Gear damage ×' + gDmg().toFixed(2) + ' in the Snow Kingdom and raids (every equipped piece adds to it)')); if (PERM.og) r0.appendChild(el('div', {font:'800 13px '+A.font, color:'#F9BF01'}, '⭐ OG player: ×2.5 on every Snowball Showdown currency you earn'));
      const cr0 = el('div', {display:'flex', gap:'6px', alignItems:'center', flexWrap:'wrap'}); const inp = el('input', {flex:'1', minWidth:'140px', padding:'7px 10px', borderRadius:'999px', border:'none', font:'700 13px '+A.font}); inp.placeholder = 'Have a reward code?'; inp.addEventListener('keydown', e => e.stopPropagation());
      const cmsg = el('div', {font:'600 12px '+A.font, color:'#9fe8ff'}); cr0.appendChild(inp); cr0.appendChild(B('Redeem', () => redeem(inp.value, m => { cmsg.textContent = m; }), '#00B451')); r0.appendChild(cr0); r0.appendChild(cmsg);
      const rb = card(); rb.appendChild(el('div', {font:'800 15px '+A.font}, 'Special snowball')); const bw = el('div', {display:'flex', gap:'6px', flexWrap:'wrap'}); rb.appendChild(bw);
      Object.keys(BALLS).forEach(k => { const BL = BALLS[k], have = PERM.balls[k], on = PERM.ball == k; const b = B(BL.e + ' ' + BL.n + (have ? '' : ' · 🔷 ' + BL.cost), () => { if (!have) { if (PERM.frost < BL.cost) { A.sfx('bad'); return; } PERM.frost -= BL.cost; PERM.balls[k] = 1; } PERM.ball = k; savePerm(); A.sfx('coin'); openPanel('loadout'); }, on ? '#D5F367' : have ? '#3f8fd8' : 'rgba(255,255,255,.12)', on ? '#14204a' : '#fff'); b.title = BL.d; { const e = SP && SP.ballEl(k, 22); if (e) { e.style.margin = '-4px 5px -4px -4px'; b.textContent = b.textContent.replace(BL.e + ' ', ''); b.insertBefore(e, b.firstChild); } } bw.appendChild(b); });
      rb.appendChild(el('div', {font:'500 12px '+A.font, color:'#cfe3f5'}, (BALLS[PERM.ball] || BALLS.snow).d)); rb.appendChild(el('div', {font:'600 12px '+A.font, color:'#D5F367'}, 'In the Snow Kingdom: press 0 (zero) for the Snowball Codex (200+ more types, your belt, upgrades). These six are also the ones the arcade modes use.'));
      { const fl = ((PERM.ow && PERM.ow.base && PERM.ow.base.rooms) || {}).forge | 0, fc = el('div'), fr = card(); fr.appendChild(el('div', {font:'800 15px '+A.font}, '⚒️ Forge · ' + (fl ? 'Forge level ' + fl + ': ' + GRAR[Math.min(5, 1 + Math.floor(fl/3))].n + ' to ' + GRAR[Math.min(5, 1 + fl)].n + ' (Snow grade is fusing only)' : 'no Forge yet (build one at your Ice Fort in the Snow Kingdom for rarer gear)')));
        // FORGE MAX room: forge up to Snow … Phoenix +9 (Phoenix +10..+12 stay fusing-only). Modes: normal / random up to max / at max
        const fmx = ((PERM.ow && PERM.ow.base && PERM.ow.base.rooms) || {}).forgemax | 0, FMX = fmx ? 5 + Math.min(12, fmx) : 0, cG = r => A.SB ? A.SB.forgeCost(r) : r <= 5 ? 25 : Math.round(25*Math.pow(2.2, r - 5)), lo = Math.min(5, 1 + Math.floor(fl/3));
        const fmode = FMX && ['std', 'rand', 'max'].includes(PERM.fmode) ? PERM.fmode : 'std', roll = () => fmode == 'max' ? FMX : fmode == 'rand' ? lo + Math.floor(Math.pow(Math.random(), 2.2)*(FMX - lo + 1)) : forgeRoll(fl);
        if (FMX) { const g2 = gr(FMX); fr.appendChild(el('div', {font:'800 13px '+A.font, color:g2.c}, '🔥 Forge Max level ' + fmx + ': forges up to ' + g2.n + (fmx < 12 ? ' · next level: ' + gr(FMX + 1).n : ' · Phoenix +10 to +12 are fusing only')));
          const mr = el('div', {display:'flex', gap:'6px', flexWrap:'wrap'}); [['std', 'Normal forge · ' + A.fmt(cG(0)) + ' 🔷'], ['rand', 'Random up to ' + g2.n + ' · ' + A.fmt(Math.max(cG(0), Math.round(cG(FMX)*((A.SB && A.SB.gear.randShare) || .35)))) + ' 🔷'], ['max', 'At max rarity (' + g2.n + ') · ' + A.fmt(cG(FMX)) + ' 🔷']].forEach(([k, n]) => mr.appendChild(B(n, () => { PERM.fmode = k; savePerm(); openPanel('loadout'); }, fmode == k ? '#D5F367' : 'rgba(255,255,255,.14)', fmode == k ? '#14204a' : '#fff'))); fr.appendChild(mr); }
        else if (((PERM.ow && PERM.ow.base) || {}).tier >= 7) fr.appendChild(el('div', {font:'600 12px '+A.font, color:'#ffcf9a'}, '🔥 Build FORGE MAX at your castle to forge Snow, Celestial and Phoenix gear.'));
        const fw = el('div', {display:'flex', gap:'6px', flexWrap:'wrap'}); fr.appendChild(fw); const cost = fmode == 'max' ? cG(FMX) : fmode == 'rand' ? Math.max(cG(0), Math.round(cG(FMX)*((A.SB && A.SB.gear.randShare) || .35))) : cG(0);
        const QS = [1, 10, 50, 250, 'max'], fq = QS.includes(PERM.fq) ? PERM.fq : 1, qn = fq == 'max' ? Math.min(2000, Math.floor(PERM.frost/cost)) : fq, qrow = el('div', {display:'flex', gap:'6px', flexWrap:'wrap', alignItems:'center'});
        qrow.appendChild(el('div', {font:'700 12px '+A.font, color:'#cfe3f5'}, 'How many:')); QS.forEach(q => qrow.appendChild(B(q == 'max' ? 'MAX (' + A.fmt(Math.min(2000, Math.floor(PERM.frost/cost))) + ')' : '×' + q, () => { PERM.fq = q; savePerm(); openPanel('loadout'); }, fq == q ? '#D5F367' : 'rgba(255,255,255,.14)', fq == q ? '#14204a' : '#fff')));
        qrow.appendChild(B((PERM.faf !== 0 ? '✅' : '⬜') + ' Auto-fuse while forging', () => { PERM.faf = PERM.faf === 0 ? 1 : 0; savePerm(); openPanel('loadout'); }, 'rgba(255,255,255,.14)')); fr.insertBefore(qrow, fw);
        const doForge = sls => { if (PERM.frost < cost) { A.sfx('bad'); return; } if (qn == 1 && sls.length == 1) { PERM.frost -= cost; const it = makeGear(roll(), sls[0]); savePerm(); A.sfx('coin'); fmsg = '⚒️ Forged ' + it.name + ' (' + gr(it.rar).n + ')'; openPanel('loadout'); return; }
          const R2 = forgeMany(sls, qn, fl, cost, roll); savePerm(); A.sfx('win'); fmsg = '⚒️ Forged ' + R2.made + ' piece' + (R2.made == 1 ? '' : 's') + ' for ' + A.fmt(R2.made*cost) + ' 🔷' + (R2.fu ? ' · ⚡ ' + R2.fu + ' fusions' : '') + (R2.best >= 0 ? ' · best: ' + gr(R2.best).n : '') + R2.rf; openPanel('loadout'); };
        Object.keys(GSLOT).forEach(sl => { if (slotPure(sl)) { fw.appendChild(B('◇ ' + GSLOT[sl].e + ' ' + GSLOT[sl].n + ': PURE · maxed', () => {}, 'rgba(255,255,255,.9)', '#14204a')); return; } const ok = PERM.frost >= cost; fw.appendChild(B('Forge ' + GSLOT[sl].e + ' ' + GSLOT[sl].n + (qn > 1 ? ' ×' + A.fmt(qn) : '') + ' · ' + A.fmt(cost*Math.max(1, qn)) + ' 🔷', () => doForge([sl]), ok ? '#3f8fd8' : 'rgba(255,255,255,.1)')); });
        if (qn > 1) fw.appendChild(B('⚒️ Forge ×' + A.fmt(qn) + ' across ALL slots · ' + A.fmt(cost*qn) + ' 🔷', () => doForge(Object.keys(GSLOT).filter(sl => !slotPure(sl))), PERM.frost >= cost ? '#8a4be0' : 'rgba(255,255,255,.1)'));
        const fz = el('div', {display:'flex', gap:'6px', flexWrap:'wrap'}); fr.appendChild(el('div', {font:'600 12px '+A.font, color:'#cfe3f5'}, 'Fuse: 3 pieces of the same slot and grade become 1 piece one grade higher (free): … Mythic → ❄ Snow → ✦ Celestial → 🔥 Phoenix → Phoenix +1 … up to Phoenix +12. Then NINE Phoenix +12 of one slot fuse into ◇ PURE, which maxes that slot for good. Every snowflake and Frost Crystal spent on + levels is refunded. ⚡ Fuse ALL keeps fusing until nothing is left to fuse.')); fr.appendChild(fz);
        const pureFuse = sl => { const use = PERM.gear.filter(x => x.slot == sl && x.rar == GMAX).sort((a, b) => (PERM.eq[sl] == a.id) - (PERM.eq[sl] == b.id) || a.lv - b.lv).slice(0, 9); if (use.length < 9 || slotPure(sl)) return null; const rf = payRefund(fuseRefund(use)); PERM.gear = PERM.gear.filter(x => !use.includes(x)); const it = makeGear(PURE, sl); it.rar = PURE; it.lv = 10; PERM.eq[sl] = it.id; return {it, rf}; };
        Object.keys(GSLOT).forEach(sl => { if (slotPure(sl) || PERM.gear.filter(x => x.slot == sl && x.rar == GMAX).length < 9) return; fz.appendChild(B('◇ Fuse 9 Phoenix +12 ' + GSLOT[sl].e + ' → PURE (maxes this slot)', () => { const R3 = pureFuse(sl); if (!R3) return; savePerm(); A.sfx('win'); fmsg = '◇ PURE! ' + R3.it.name + ': your ' + GSLOT[sl].n + ' slot is maxed' + R3.rf + purgePure(); openPanel('loadout'); }, '#ffffff', '#14204a')); });
        Object.keys(GSLOT).forEach(sl => { if (slotPure(sl)) return; for (let r = 0, rt = Math.min(gTop(sl), GMAX - 1); r <= rt; r++) { const spare = PERM.gear.filter(x => x.slot == sl && x.rar == r).sort((a, b) => (PERM.eq[sl] == a.id) - (PERM.eq[sl] == b.id) || a.lv - b.lv); if (spare.length < 3) continue;
          fz.appendChild(B('Fuse 3 ' + gr(r).n + ' ' + GSLOT[sl].e + ' → ' + gr(r + 1).n, () => { const use = spare.slice(0, 3), wasEq = use.some(x => PERM.eq[sl] == x.id), rf = payRefund(fuseRefund(use)); PERM.gear = PERM.gear.filter(x => !use.includes(x)); const e0 = PERM.eq[sl], it = makeGear(r + 1, sl); it.rar = r + 1; if (wasEq) PERM.eq[sl] = it.id; else if (e0 != null) PERM.eq[sl] = e0; savePerm(); A.sfx('win'); fmsg = '✨ Fused into ' + it.name + ' (' + gr(it.rar).n + ')' + rf; openPanel('loadout'); }, '#00B451')); } });
        if (!fz.children.length) fz.appendChild(el('div', {font:'500 11px '+A.font, color:'#8fb9c9'}, 'Nothing to fuse yet.'));
        else fz.prepend(B('⚡ Fuse ALL the way up', () => { const R2 = fuseAllCore(); const pn = purgePure(); savePerm(); A.sfx('win'); fmsg = pn + '⚡ ' + R2.n + ' fusion' + (R2.n == 1 ? '' : 's') + (R2.top >= 0 ? ' · best result: ' + gr(R2.top).n : '') + R2.rf; openPanel('loadout'); }, '#F9BF01', '#14204a'));
        if (PERM.ow && PERM.ow.fx && PERM.ow.fx.frost) { const fc2 = 30, okF = PERM.frost >= fc2; fr.appendChild(el('div', {font:'600 12px '+A.font, color:'#9fe8ff'}, '❄ Frostforged Snowballs: packed with Frost Crystals, they last much longer in heat (used up automatically when you throw into heat). You have ' + (PERM.ffb|0) + '.'));
          fr.appendChild(B('Craft 10 Frostforged · ' + fc2 + ' 🔷', () => { if (!okF) { A.sfx('bad'); return; } PERM.frost -= fc2; PERM.ffb = (PERM.ffb|0) + 10; savePerm(); A.sfx('coin'); fmsg = '❄ +10 Frostforged Snowballs'; openPanel('loadout'); }, okF ? '#3f8fd8' : 'rgba(255,255,255,.1)')); }
        { const pn = purgePure() || pureNote; pureNote = ''; if (pn) fmsg = (fmsg ? fmsg : '◇ PURE slots are maxed') + pn; } if (fmsg) { fr.appendChild(el('div', {font:'800 13px '+A.font, color:'#D5F367'}, fmsg)); fmsg = ''; } }
      Object.keys(GSLOT).forEach(sl => { const S2 = GSLOT[sl], cur = eqd(sl), r = card(); { const hd = el('div', {font:'800 15px '+A.font}, S2.e + ' ' + S2.n + ' · ' + S2.stat), e = SP && SP.el(S2.n, 34); if (e) { e.style.marginRight = '8px'; hd.insertBefore(e, hd.firstChild); } r.appendChild(hd); }
        const items = PERM.gear.filter(x => x.slot == sl).sort((a, b) => b.rar - a.rar || b.lv - a.lv); if (!items.length) r.appendChild(el('div', {font:'500 12px '+A.font, color:'#8fb9c9'}, 'No ' + S2.n.toLowerCase() + ' yet: gear drops from bosses and every few waves.'));
        items.forEach(it => { const row = el('div', {display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap'}), on = cur && cur.id == it.id, uc = gUpCost(it);
          { const e = SP && SP.el(gr(it.rar).n, 30); if (e) row.appendChild(e); } const nm = el('div', {flex:'1', minWidth:'200px'}); nm.appendChild(el('div', {font:'800 13px '+A.font, color:gr(it.rar).c, textShadow:gGlow(gr(it.rar))}, gIcon(gr(it.rar)) + it.name + (it.lv ? ' +' + it.lv : ''))); nm.appendChild(el('div', {font:'500 11px '+A.font, color:'#cfe3f5'}, gr(it.rar).n + ' · ' + gearTxt(it))); row.appendChild(nm);
          row.appendChild(B(on ? 'Equipped' : 'Equip', () => { PERM.eq[sl] = it.id; savePerm(); openPanel('loadout'); }, on ? '#D5F367' : '#00B451', on ? '#14204a' : '#fff'));
          const can = PERM.bank >= uc.flakes && PERM.frost >= uc.frost && it.lv < 10; row.appendChild(B(it.lv >= 10 ? 'MAX' : 'Upgrade · ' + A.fmt(uc.flakes) + ' ❄ + ' + uc.frost + ' 🔷', () => { if (!can) { A.sfx('bad'); return; } PERM.bank -= uc.flakes; PERM.frost -= uc.frost; it.lv++; savePerm(); A.sfx('coin'); openPanel('loadout'); }, can ? '#3f8fd8' : 'rgba(255,255,255,.1)'));
          if (!on && it.rar < 8) row.appendChild(B('Salvage +' + (it.rar + 1) + ' 🔷', () => { PERM.gear = PERM.gear.filter(x => x !== it); PERM.frost += it.rar + 1; savePerm(); openPanel('loadout'); }, 'rgba(255,255,255,.1)')); r.appendChild(row); }); }); } };
  let fmsg = '';
  // fuse everything that can be fused (used by ⚡ Fuse ALL and by mass forging)
  const fuseAllCore = () => { let n = 0, top = -1, go = true; const rfA = {flakes:0, frost:0}; while (go) { go = false; Object.keys(GSLOT).forEach(sl => { if (slotPure(sl)) return; for (let r = 0; r <= Math.min(gTop(sl), GMAX - 1); r++) { const spare = PERM.gear.filter(x => x.slot == sl && x.rar == r).sort((a, b) => (PERM.eq[sl] == a.id) - (PERM.eq[sl] == b.id) || a.lv - b.lv); while (spare.length >= 3) { const use = spare.splice(0, 3), wasEq = use.some(x => PERM.eq[sl] == x.id), rf1 = fuseRefund(use); rfA.flakes += rf1.flakes; rfA.frost += rf1.frost; PERM.gear = PERM.gear.filter(x => !use.includes(x)); const e0 = PERM.eq[sl]; const it = makeGear(r + 1, sl); if (wasEq) PERM.eq[sl] = it.id; else if (e0 == null) delete PERM.eq[sl]; else PERM.eq[sl] = e0; it.rar = r + 1; n++; top = Math.max(top, it.rar); go = true; } } }); }
    Object.keys(GSLOT).forEach(sl => { if (slotPure(sl)) return; const use = PERM.gear.filter(x => x.slot == sl && x.rar == GMAX).sort((a, b) => a.lv - b.lv).slice(0, 9); if (use.length < 9) return; const rf1 = fuseRefund(use); rfA.flakes += rf1.flakes; rfA.frost += rf1.frost; PERM.gear = PERM.gear.filter(x => !use.includes(x)); const it = makeGear(PURE, sl); it.rar = PURE; it.lv = 10; PERM.eq[sl] = it.id; n++; top = PURE; });   // nine +12s → PURE
    Object.keys(GSLOT).forEach(sl => { if (PERM.eq[sl] == null || !PERM.gear.some(x => x.id == PERM.eq[sl])) { const best = PERM.gear.filter(x => x.slot == sl).sort((a, b) => b.rar - a.rar || b.lv - a.lv)[0]; if (best) PERM.eq[sl] = best.id; } });
    return {n, top, rf:payRefund(rfA)}; };
  // mass forging: forge many pieces at once (one slot or every slot), fusing as it goes so the 60-piece bag never throws good gear away
  const forgeRoll = fl => { const r1 = Math.min(5, 1 + Math.floor(fl/3)), r2 = Math.min(5, 1 + fl); return fl ? r1 + Math.floor(Math.random()*(r2 - r1 + 1)) : 0; };
  const forgeMany = (sls, want, fl, cost, roll) => { const n = Math.min(want, Math.floor(PERM.frost/cost), 2000), auto = PERM.faf !== 0; let made = 0, best = -1, fu = 0, rfT = '';
    for (let i = 0; i < n; i++) { const sl = sls[i % sls.length]; PERM.frost -= cost; const it = makeGear(roll ? roll() : forgeRoll(fl), sl); made++; best = Math.max(best, it.rar); if (auto && PERM.gear.length >= 54) { const R2 = fuseAllCore(); fu += R2.n; best = Math.max(best, R2.top); } }
    if (auto && made) { const R2 = fuseAllCore(); fu += R2.n; best = Math.max(best, R2.top); rfT = R2.rf; } return {made, fu, best, rf:rfT}; };
  const CODES = {'85f4ccef843fa20f5535ac16bb419881b0efed921e57c3bfd25704312a27236a':{chips:690, n:'the Shadiest Deal run a reload took away'}, '3ebf1e1837e7cc2aea800115abcc82b95d7f865f2a2cd342b1589a4b8ec4f93c':{cr:62, bank:226, n:'the wave 25 run that cashed out without its rewards'}, '481443dba1f9def61a2c566cd150f2df45e22ade7442f5bbb155344ab817c937':{cr:50, bank:25000, frost:500, n:'all hail Lord Emperor Bau Bau'},
    'f36a65bcd1300eb9dd8d8e2d7bddb02c30beb5c298ef5856b6353aaebb92fe9b':{cr:1000, bank:1000000, frost:10000, og:1, until:new Date(2027, 0, 1).getTime(), n:'being an OG player. ⭐ ×2.5 on every Snowball Showdown currency, forever'},
    '5efe65ca078e472584d4075a0dd5b21bbc84e47692a61803bee954e7b55524c1':{admin:1, pure:1}};   // admin account only: full PURE gear (anyone else gets the normal wrong-code message)
  // the signed-in ADMIN ACCOUNT (the same check the admin events use), never a name typed into the client
  const isAdminAcct = () => { try { return !!(window.WLLive && window.WLLive.isAdmin && window.WLLive.isAdmin()); } catch (e) { return false; } };
  // full PURE gear: one normal PURE piece (made exactly like pureFuse makes them) in every slot that isn't PURE yet, all equipped; nothing owned is deleted or downgraded here, then the normal PURE cleanup runs
  const givePure = () => { Object.keys(GSLOT).forEach(sl => { let it = PERM.gear.find(x => x.slot == sl && x.rar >= PURE); if (!it) { it = makeGear(PURE, sl); it.rar = PURE; it.lv = 10; } PERM.eq[sl] = it.id; }); const note = purgePure(); savePerm(); try { api.flush && api.flush(); } catch (e) {} if (wm && wm.refresh) wm.refresh(); return note; };
  const redeem = async (code, show) => { try { const hb = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(code).trim().toLowerCase())), hx = [...new Uint8Array(hb)].map(b2 => b2.toString(16).padStart(2, '0')).join(''), RW = CODES[hx];
      PERM.codes = PERM.codes || {}; if (!RW || (RW.admin && !isAdminAcct())) { A.sfx('bad'); return show('That code doesn’t work.'); } if (PERM.codes[hx]) { A.sfx('bad'); return show('You already used that code.'); } if (RW.until && Date.now() >= RW.until) { A.sfx('bad'); return show('That code has expired.'); }
      if (RW.pure) { PERM.codes[hx] = 1; givePure(); A.sfx('win'); show('◇ Full PURE gear restored in every slot!'); setTimeout(() => panelEl && openPanel('loadout'), 1800); return; }
      PERM.codes[hx] = 1; PERM.cr += RW.cr || 0; PERM.bank += RW.bank || 0; PERM.frost += RW.frost || 0; if (RW.og) PERM.og = 1; if (RW.chips) { const ow = PERM.ow = PERM.ow || {}, ug = ow.ug = ow.ug || {}; ug.chips = Math.max(0, ug.chips | 0) + RW.chips; } savePerm(); A.sfx('win'); show('🎉 +' + A.fmt(RW.cr || 0) + ' ice crystals, +' + A.fmt(RW.bank || 0) + ' banked snowflakes' + (RW.frost ? ', +' + A.fmt(RW.frost) + ' Frost Crystals' : '') + (RW.chips ? ', +' + A.fmt(RW.chips) + ' Shady Chips' : '') + ' for ' + RW.n + '!'); setTimeout(() => panelEl && openPanel('loadout'), 1800); } catch(e) { show('Could not check the code here. Try again.'); } };
  const inBar = q => q.y > BAR;
  const barBtn = q => { const cols = phase == 'build' ? 7 : 5, row = phase == 'build' ? Math.floor((q.y - BAR) / 50) : 0, col = Math.floor(q.x / (600/cols)); return row*cols + col; };
  const MENU = [['world', '🗺 Kingdom Quest · open world'], ['endless', '♾ Endless Waves'], ['rush', '👑 Boss Rush'], ['daily', '📅 Daily Challenge'], ['class', '🎽 Class & skills'], ['loadout', '🎒 Loadout & gear'], ['up', '🧊 Upgrades'], ['guide', '❓ How to play']];
  const menuHit = q => { for (let i = 0; i < MENU.length; i++) { const bx = 150, by = 210 + i*54; if (q.x > bx && q.x < bx + 300 && q.y > by && q.y < by + 48) return MENU[i][0]; } return null; };
  const upBox = i => ({x:i < 12 ? 12 : 304, y:108 + (i % 12)*43}); const upHit = q => { for (let i = 0; i < PUPS.length; i++) { const B2 = upBox(i); if (q.x > B2.x && q.x < B2.x + 284 && q.y > B2.y && q.y < B2.y + 40) return PUPS[i]; } return q.y > 640 && q.y < 690 ? 'close' : null; };
  // ---------- Kingdom Quest: the open world lives in snow-world.js and borrows this canvas, your class and your gear ----------
  let wm = null;
  const openWorld = () => { if (!A.snowWorld) { say('The Snow Kingdom is still loading, try again in a second'); return; } closePanelS();
    wm = A.snowWorld({host, api, c, K, PERM, savePerm, stat:(k2, v, m2) => stat(api, k2, v, m2), learn2:(t2, y2, n2) => learn2(host, api, t2, y2, n2), PU,
      maxHp:() => Math.max(1, Math.floor(A.D(6,5,4) + A.U('life') + PU('coat') + (CL().hp || 0) + skH(skR(PERM.cls, 2)) + Math.floor(SS('hp')) + (eqd('hat') ? Math.max(1, Math.round(gStat('hat')*.8)) : 0))),   // no heart cap in the Snow Kingdom
      maxAmmo, armM, CL, abCd, gStat, gDmg, curM, makeGear, lv:() => clsLv(PERM.cls), xpInfo:() => { const k = PERM.cls, lv = clsLv(k), xp = clsXp(k); return {lv, xp, a:60*(lv - 1)*(lv - 1), b:60*lv*lv, max:lv >= LVMAX, n:CL().n}; }, addXp:n => { PERM.cx[PERM.cls] = clsXp(PERM.cls) + n; stat(api, 'snowClass_' + PERM.cls, clsLv(PERM.cls), 'max'); }, crit:() => PU('crit') + SS('crit'), ballK:() => PERM.ball,
      spd:() => (1 + .05*A.U('boots')) * (1 + .08*PU('boots')) * (1 + .05*gStat('boots')) * (CL().slow || 1) * (1 + SS('spd')), scoop:() => (1 + .12*PU('scoop')) * (1 + .2*PU('machine')), mates:() => ({n:Math.min(4, A.U('mate') + PU('mates') + lodgeN()), lv:1 + PU('captain') + lodgeUp(), names:MATE_NAMES}), exit:() => { wm = null; st = 'ready'; mode = 'endless'; }, openTab:tab => openPanel(tab),
      arc:{best:() => PERM.best, cr:() => PERM.cr, saved:() => !!__skip, modes:() => [['endless', '♾ Endless Waves', 'How many waves can you last?'], ['rush', '👑 Boss Rush', 'Every boss, one after another'], ['daily', '📅 Daily Challenge', 'The same waves for everyone today']],
        ups:() => PUPS.map(u => ({k:u.k, n:u.n, d:u.d, max:u.max, lv:PU(u.k), cost:pcost(u)})), buy:k => { const u = PUPS.find(q => q.k == k); if (!u || (u.max != null && PU(k) >= u.max) || PERM.cr < pcost(u)) return false; PERM.cr -= pcost(u); PERM.up[k] = PU(k) + 1; savePerm(); return true; },
        start:k => { if (__skip) { __skip = false; st = 'play'; } else startGame(k || 'endless'); }}});   /* 16x: the Arcade Tent (snow-arcade.js) */   /* 16w: Loadout (U) and Class (X) open inside the Kingdom */
    st = 'world'; mode = 'world'; A.sfx('win'); };
  const onMenu = k => { if (k == 'world') { openWorld(); return; } if (k == 'guide') { guide = true; return; } if (k == 'up') { upOpen = true; return; } if (k == 'class' || k == 'loadout') { openPanel(k); return; } if (k) startGame(k); };
  const offK = A.keys(e => { if (wm) { if (panelEl) { if (e.key == 'u' || e.key == 'U' || e.key == 'x' || e.key == 'X') closePanelS(); return; } wm.key(e); return; } if (guide) { guide = false; return; } if (upOpen) { if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') upOpen = false; return; }
    if ((e.key == ' ' || e.key == 'Enter') && st != 'play' && !quiz) { if (__skip) { __skip = false; st = 'play'; return; } startGame(mode); return; } if (st != 'play') return;
    if (e.key == 'h' || e.key == 'H' || e.key == '?') { guide = true; return; }
    if (phase == 'build') { if (e.key == 'z' || e.key == 'Z') { useTool('undo'); return; } const n = e.key == '0' ? 10 : +e.key; if (n >= 1 && n <= TOOLS.length) { tool = n - 1; if (!PLACE.includes(TOOLS[tool].k)) useTool(TOOLS[tool].k); } if (e.key == 'Enter') nextWave(); if (e.key == ' ' && PLACE.includes(TOOLS[tool].k)) useTool(TOOLS[tool].k, me.x, me.y - 70); return; }
    if (['q', 'Q', 'f', 'F'].includes(e.key)) { useAbility(); return; }
    if ((e.key == 'e' || e.key == 'E') && me.rollCd <= 0 && !me.freeze) { me.roll = .3; me.rollCd = rollCD(); me.rdir = me.face; A.tone(300, .06, 'sine', .04); } });
  let lastTapX = -99, lastTapT = -9;
  c.addEventListener('pointerdown', e => { const q = pt(c, e, w, h); if (wm) { wm.down(q, e); return; } aim = q; mouseOn = true;
    if (guide) { guide = false; if (q.x > 150 && q.x < 450 && q.y > h - 96 && q.y < h - 48) { PERM.ow = PERM.ow || {}; PERM.ow.tut = {i:0, replay:1}; openWorld(); }   /* 16u: replay Old Pip's first steps */ return; } if (upOpen) { const u = upHit(q); if (u == 'close') upOpen = false; else if (u && (u.max == null || PU(u.k) < u.max) && PERM.cr >= pcost(u)) { PERM.cr -= pcost(u); PERM.up[u.k] = PU(u.k) + 1; savePerm(); A.sfx('coin'); } else if (u) A.sfx('bad'); return; }
    if (st != 'play') { if (quiz) return; if (__skip) { const k = menuHit(q); if (k == 'world' || k == 'guide' || k == 'up' || k == 'class' || k == 'loadout') { onMenu(k); return; }   /* 16t: the menu is there with a saved game too (it used to show only after cashing out) */ __skip = false; st = 'play'; return; } onMenu(menuHit(q) || (st == 'over' ? null : null)); return; }
    if (q.x > 548 && q.y < 44) { guide = true; return; }
    if (phase == 'build') { if (inBar(q)) { const i = barBtn(q); if (i < TOOLS.length) { tool = i; if (!PLACE.includes(TOOLS[i].k)) useTool(TOOLS[i].k); } return; } if (q.y > MID) useTool(TOOLS[tool].k, q.x, q.y); return; }
    if (inBar(q)) { const i = barBtn(q); if (i == 0) touch.l = true; else if (i == 1) touch.r = true; else if (i == 2) touch.duck = true; else if (i == 3 && me.rollCd <= 0) { me.roll = .3; me.rollCd = rollCD(); me.rdir = me.face; } else if (i == 4) useAbility(); return; }
    if (q.y < MID) { aiming = true; packing = true; packT = 0; return; }
    // tap your own side to walk there (double tap = dodge roll)
    if (t - lastTapT < .3 && Math.abs(q.x - lastTapX) < 60 && me.rollCd <= 0) { me.roll = .3; me.rollCd = rollCD(); me.rdir = q.x > me.x ? 1 : -1; } lastTapT = t; lastTapX = q.x; me.tx = q.x; me.ty = q.y; });
  c.addEventListener('pointermove', e => { const q = pt(c, e, w, h); if (wm) { wm.move(q, e); return; } if (q.y < MID || aiming) aim = q; mouseOn = true; if (e.buttons && st == 'play' && phase == 'fight' && q.y >= MID && !aiming && !inBar(q)) { me.tx = q.x; me.ty = q.y; } });
  const pu = () => { touch.l = touch.r = touch.duck = false; if (aiming && packing && st == 'play' && phase == 'fight') throwMine(); aiming = false; };
  c.addEventListener('pointerup', e => { if (wm) { wm.up(e); return; } pu(); }); c.addEventListener('pointercancel', e => { if (wm) { wm.up(e); return; } touch.l = touch.r = touch.duck = false; aiming = false; packing = false; packT = 0; });
  c.addEventListener('pointerleave', () => { mouseOn = false; });
  let spaceWas = false; const duckK = {};
  const dkd = e => { if (['ShiftLeft', 'ShiftRight', 'KeyC'].includes(e.code)) duckK[e.code] = true; }, dku = e => { if (['ShiftLeft', 'ShiftRight', 'KeyC'].includes(e.code)) duckK[e.code] = false; }, dbl = () => { for (const k in duckK) duckK[k] = false; touch.l = touch.r = touch.duck = false; for (const k in K.k) K.k[k] = false; };
  window.addEventListener('keydown', dkd); window.addEventListener('keyup', dku); window.addEventListener('blur', dbl);
  // ---------- helpers ----------
  const covering = (x, y) => walls.find(W2 => W2.mine && W2.hp > 0 && x > W2.x - 8 && x < W2.x + W2.w + 8 && W2.y < y && y - W2.y < 110);
  const enemyCover = f => walls.find(W2 => !W2.mine && W2.hp > 0 && f.x > W2.x - 6 && f.x < W2.x + W2.w + 6 && f.y < W2.y && W2.y - f.y < 40);
  const inWall = (x, y, mine) => walls.find(W2 => W2.hp > 0 && !!W2.mine == mine && x > W2.x && x < W2.x + W2.w && y > W2.y && y < W2.y + W2.h) || AR().cover.find(C2 => x > C2.x && x < C2.x + C2.w && y > C2.y && y < C2.y + C2.h);
  const weakestWall = () => walls.filter(W2 => W2.mine && W2.hp > 0).sort((a, b) => a.hp/a.max - b.hp/b.max)[0];
  const underRoof = x => walls.find(W2 => W2.mine && W2.fort && W2.hp > 0 && x > W2.x && x < W2.x + W2.w);
  const landHit = (b, x, y) => { // a lob lands
    if (b.mine) { let hit = 0; const rad = (b.kind == 'mega' ? 56 : b.r + 22);
      const W2 = inWall(x, y, false); if (W2 && W2.hp != null) { W2.hp -= b.dmg; addNum(x, y - 10, '🧱', '#5a7a9a'); }
      for (const f of foes) { if (f.dead || Math.hypot(f.x - x, f.y - y) > rad + (TYPES[f.k].big ? 10 : 0)) continue;
        if (f.duck && enemyCover(f) && !b.big && !(me.eye > 0)) { const C2 = enemyCover(f); C2.hp -= b.dmg*.5; continue; }   // hiding behind their wall: only big snowballs get through
        f.hp -= b.dmg; f.kb = .25; f.kx = (f.x - x) * .3; hit++; if (!b.tur) addNum(f.x, f.y - 26, '-' + Math.round(b.dmg*10)/10, '#FF4539'); if (b.kind == 'icy' || b.ice) f.slow = 3; if (f.hp <= 0) killFoe(f); }
      if (boss && Math.hypot(boss.x - x, boss.y - y) < (boss.k == 'dragon' ? 85 : 62) + (b.kind == 'mega' ? 30 : 0)) { hitBoss(b.dmg, x, y, b.tur); hit++; }
      for (const f of foes) if (f.k == 'medic' && f.dead) {}
      if (hit && b.tur) { flakes += 1; splat(x, y, 3); return; }   // turret hits: a flake each, but no combo (combos are for your own throws)
      if (hit) { combo = t - comboT < 2.5 ? combo + 1 : 1; comboT = t; flakes += 1 + Math.min(5, Math.floor(combo/3)); A.sfx('hit'); if (b.big) shake = Math.max(shake, .2); }
      splat(x, y, b.tur ? 3 : b.big ? 14 : 7); return; }
    // enemy lob (catapults, bosses)
    splat(x, y, 10, '#e8f4ff'); if (underRoof(x) && y > MID + 60) { const W2 = underRoof(x); W2.hp -= b.dmg*.5; return; }
    if (Math.abs(me.x - x) < 26 + b.r && Math.abs(me.y - y) < 40) hurtMe(b.dmg, b.ice);
    for (const m of mates) if (!m.ko && Math.abs(m.x - x) < 24 && Math.abs(m.y - y) < 40) hurtMate(m);
    for (const B2 of builds) if (Math.hypot(B2.x - x, B2.y - y) < 30 && B2.k != 'pit' && B2.k != 'ice') B2.hp -= 1;
    const W2 = inWall(x, y, true); if (W2) W2.hp -= b.dmg; };
  const hurtMate = m => { if (m.ko) return; m.hp--; if (m.hp <= 0) { m.ko = true; m.rev = 0; say(m.name + ' is knocked out! Stand next to them to help them up', 2.4); } };
  // ---------- main loop ----------
  let wmPanel = false; const offL = A.loop(dt => { if (wm) { if (panelEl) { wmPanel = true; wm.paint && wm.paint(); return; }   /* the Kingdom waits while Loadout/Class is open */ if (wmPanel) { wmPanel = false; wm.refresh && wm.refresh(); } wm.frame(Math.min(dt, .033)); return; } A.mood(() => ({danger: st=="play" && me && me.hp==1, boss: st=="play" && !!boss})); t += dt; dt = Math.min(dt, .033); msgT = Math.max(0, msgT - dt); shake = Math.max(0, shake - dt); white = Math.max(0, white - dt); cheerT = Math.max(0, cheerT - dt);
    for (const f of snow) { f.y += 24*f.s*dt; f.x += (AR().wind ? 50*Math.sin(t*.4) : Math.sin(t + f.y*.02)*6)*dt; if (f.y > FIELD) f.y = 0; if (f.x > w) f.x = 0; if (f.x < 0) f.x = w; }
    for (const p2 of fx) { p2.x += p2.vx*dt; p2.y += p2.vy*dt; p2.vy += 300*dt; p2.t -= dt; } fx = fx.filter(p2 => p2.t > 0);
    for (const n of nums) { n.y -= 30*dt; n.t -= dt; } nums = nums.filter(n => n.t > 0);
    for (const p2 of prints) p2.t -= dt; prints = prints.filter(p2 => p2.t > 0);
    if (st == 'play' && !quiz && !guide) {
      // ----- you -----
      const space = !!K.k[' ']; const duckKey = duckK.ShiftLeft || duckK.ShiftRight || duckK.KeyC || touch.duck;
      me.ab = Math.max(0, (me.ab || 0) - dt); me.shieldT = Math.max(0, (me.shieldT || 0) - dt); me.eye = Math.max(0, (me.eye || 0) - dt); if (me.eye > 0) white = 0;
      me.inv = Math.max(0, me.inv - dt); me.throwT = Math.max(0, me.throwT - dt); me.hitT = Math.max(0, me.hitT - dt); me.rollCd = Math.max(0, me.rollCd - dt); me.freeze = Math.max(0, me.freeze - dt);
      for (const key in pw) pw[key] = Math.max(0, pw[key] - (key == 'shield' ? 0 : dt));
      if (PU('regen') && phase == 'fight' && me.hp < me.max) { me.regT = (me.regT || 0) + dt; if (me.regT >= 40 - 5*PU('regen')) { me.regT = 0; me.hp++; addNum(me.x, me.y - 40, '☕ +♥', '#8D5B1D'); } }
      const mx = (K.k.ArrowRight || K.k.d || K.k.D || touch.r ? 1 : 0) - (K.k.ArrowLeft || K.k.a || K.k.A || touch.l ? 1 : 0), my = (K.k.ArrowDown || K.k.s || K.k.S ? 1 : 0) - (K.k.ArrowUp || K.k.w || K.k.W ? 1 : 0);
      let want = 0, wantY = 0; if (mx || my) { want = mx; wantY = my; me.tx = null; me.ty = null; }
      else if (me.tx != null) { const d = me.tx - me.x, dy2 = (me.ty == null ? me.y : me.ty) - me.y, L2 = Math.hypot(d, dy2); if (L2 < 6) { me.tx = null; me.ty = null; } else { want = d / L2; wantY = dy2 / L2; } }
      if (Math.abs(want) > .2) me.face = Math.sign(want);
      const spd = 220 * (1 + .05*A.U('boots')) * (1 + .08*PU('boots')) * (1 + .05*gStat('boots')) * (CL().slow || 1) * (me.duck ? .35 : 1) * (me.freeze > 0 ? 0 : 1);
      me.vy = me.vy || 0; if (me.roll > 0) { me.roll -= dt; me.vx = me.rdir * 420; me.vy = 0; } else { const k = AR().slip ? 3 + 1.2*gStat('boots') : 14; me.vx += (want*spd - me.vx) * Math.min(1, k*dt); me.vy += (wantY*spd - me.vy) * Math.min(1, k*dt); }
      // walk anywhere on your half, but not through your own walls (bump off the edges instead of sticking)
      const ox = me.x, oy = me.y, nx = Math.max(16, Math.min(584, me.x + me.vx*dt)), ny = Math.max(MID + 34, Math.min(PY + 14, me.y + me.vy*dt));
      const blocked = (x, y) => walls.some(W2 => W2.mine && W2.hp > 0 && x > W2.x - 10 && x < W2.x + W2.w + 10 && y > W2.y - 6 && y < W2.y + W2.h + 18);
      if (!blocked(nx, me.y)) me.x = nx; else me.vx = 0; if (!blocked(me.x, ny)) me.y = ny; else me.vy = 0;
      if (blocked(me.x, me.y)) me.y = Math.min(PY + 14, me.y + 60*dt);   // never get stuck inside a wall
      if (me.x <= 16 || me.x >= 584) me.vx = 0;
      if (Math.hypot(me.x - ox, me.y - oy) > .5 && Math.floor(t*8) != Math.floor((t - dt)*8)) prints.push({x:me.x, y:me.y + 22, t:4});
      me.duck = !!duckKey && me.roll <= 0 && !(packing && aiming);
      // scoop more snow: from the snow piles, or while ducking behind a wall
      if (PU('machine') && me.ammo < maxAmmo()) { me.mach = (me.mach || 0) + dt; const iv = (3.6 - .6*PU('machine')) / (1 + .12*PU('scoop')); if (me.mach >= iv) { me.mach = 0; me.ammo++; } }
      me.scoop -= dt; const onPile = Math.hypot(me.x - 60, me.y - PY - 10) < 42 || Math.hypot(me.x - 540, me.y - PY - 10) < 42;
      if ((onPile || (me.duck && covering(me.x, me.y))) && me.ammo < maxAmmo() && me.scoop <= 0) { me.ammo++; me.scoop = (onPile ? .3 : .55) / (1 + .12*PU('scoop')); A.tone(220, .03, 'sine', .02); }
      if (phase == 'fight') {
        // packing with Space (aim with the mouse, or the nearest enemy)
        if (space && !spaceWas && !me.duck && me.freeze <= 0) { packing = true; packT = 0; }
        if (!space && spaceWas && packing && !aiming) throwMine(); spaceWas = space;
        if (packing && me.freeze <= 0) packT += dt / (.9 * Math.pow(.88, PU('pack')) / (CL().pack || 1) / (1 + .06*gStat('gloves')));
        // ----- teammates -----
        const target = nearestFoe(300, 150);
        for (const m of mates) { if (m.ko) { if (Math.hypot(me.x - m.x, me.y - m.y) < 40) { m.rev += dt * (PERM.cls == 'medic' ? 2 : 1); if (m.rev >= 1.5) { m.ko = false; m.hp = Math.ceil(m.max/2); say(m.name + ' is back up!', 1.5); A.sfx('coin'); } } else m.rev = Math.max(0, m.rev - dt*.5); continue; }
          m.cool -= dt; m.job -= dt; const cov = covering(m.x, m.y); m.duck = !!cov && m.cool > .6;
          if (m.role == 'thrower' && target && m.cool <= 0) { m.cool = 1.8 / (1 + .2*(m.lv - 1)); lob(m, target.x + (Math.random() - .5)*30, target.y, {mine:1, sp:440, dmg:(.8 + .2*m.lv) * armM()}); }
          if (m.role == 'builder' && m.job <= 0) { m.job = 4 / m.lv; const W2 = weakestWall(); if (W2 && W2.hp < W2.max) { W2.hp = Math.min(W2.max, W2.hp + 1); addNum(W2.x + W2.w/2, W2.y - 8, '+🧱', '#2fa8e0'); } }
          if (m.role == 'medic' && m.job <= 0) { m.job = (11 - m.lv) * (PERM.cls == 'medic' ? .5 : 1); if (me.hp < me.max) { me.hp++; addNum(me.x, me.y - 40, '+♥', '#00B451'); } }
          if (!m.tx || Math.random() < dt*.25) m.tx = 40 + Math.random()*520; m.x += Math.max(-60*dt, Math.min(60*dt, m.tx - m.x)); }
        // ----- your buildings -----
        for (const B2 of builds) { if (B2.k == 'turret' && target) { B2.cool -= dt; if (B2.cool <= 0) { B2.cool = 1.4 * (1 - .12*PU('turret')); lob(B2, target.x, target.y, {mine:1, sp:460, dmg:armM(), tur:1}); } }
          if (B2.k == 'fire' && Math.hypot(me.x - B2.x, (me.y - B2.y)*1.6) < 80) { B2.heal = (B2.heal || 0) + dt * (1 + .25*PU('mitts')); if (B2.heal >= 4) { B2.heal = 0; if (me.hp < me.max) { me.hp++; addNum(me.x, me.y - 40, '+♥', '#FF8A3C'); A.tone(700, .08, 'sine', .04); } } } }
        // ----- enemies -----
        const AIc = Math.min(3, 1 + wave*.04);
        for (const f of foes) { const T = TYPES[f.k], spd2 = T.sp * (f.slow > 0 ? .4 : 1); f.slow = Math.max(0, f.slow - dt); f.kb = Math.max(0, f.kb - dt); f.rt -= dt; f.act -= dt;
          if (T.sled) { // rush down to your weakest wall and smash it (trap pits and ice patches stop them)
            const W2 = weakestWall(); const tx = W2 ? W2.x + W2.w/2 : me.x, ty = W2 ? W2.y - 14 : PY - 40; f.x += Math.max(-spd2*dt, Math.min(spd2*dt, tx - f.x)); if (!f.spin) f.y += Math.max(-spd2*dt, Math.min(spd2*dt, ty - f.y));
            f.spin = Math.max(0, (f.spin || 0) - dt);
            for (const B2 of builds) { if (B2.k == 'pit' && Math.hypot(B2.x - f.x, B2.y - f.y) < B2.r) { killFoe(f); B2.hp--; say('🕳 A sledder fell in your trap!', 1.4); } if (B2.k == 'ice' && !f.spin && Math.hypot(B2.x - f.x, B2.y - f.y) < B2.r) { f.spin = 2; f.slow = 3; } }
            if (W2 && Math.abs(f.x - tx) < 12 && Math.abs(f.y - ty) < 14) { W2.hp -= 3; shake = .2; splat(f.x, f.y, 16); f.dead = 1; addNum(tx, ty, '-3 🧱', '#5a7a9a'); }
            else if (!W2 && f.y > PY - 50) { hurtMe(1); f.dead = 1; }
            continue; }
          if (f.rt <= 0) { f.rt = 2.2 + R()*2.2;
            const cov = walls.filter(W2 => !W2.mine && W2.hp > 0);
            if (T.flank) { f.tx = R() < .5 ? 30 : 570; f.ty = MID - 40; }
            else if ((T.cover || T.snipe) && cov.length) { const W2 = cov[Math.floor(R()*cov.length)]; f.tx = W2.x + 10 + R()*(W2.w - 20); f.ty = W2.y - 16; }
            else if (T.medic) { f.tx = 60 + R()*480; f.ty = 40 + R()*70; }
            else { f.tx = 40 + R()*520; f.ty = 30 + R()*(MID - 120); } }
          f.x += Math.max(-spd2*dt, Math.min(spd2*dt, f.tx - f.x)); f.y += Math.max(-spd2*dt, Math.min(spd2*dt, f.ty - f.y));
          // hiders duck behind their wall between throws
          f.duck = (T.cover || T.snipe) && !!enemyCover(f) && f.cool > 1.2;
          if (T.medic && f.act <= 0) { f.act = 3; const hurt = foes.filter(o => !o.dead && o !== f && o.hp < o.max && Math.hypot(o.x - f.x, o.y - f.y) < 160); if (hurt[0]) { hurt[0].hp++; addNum(hurt[0].x, hurt[0].y - 26, '+1', '#00B451'); } }
          f.cool -= dt * (f.slow > 0 ? .5 : 1); if (f.cool <= 0 && !T.medic) { f.cool = D3(T.cool) * (.8 + R()*.4) / AIc;
            if (T.build && R() < .5) walls.push({x:Math.max(10, Math.min(520, f.x - 35)), y:Math.min(MID - 40, f.y + 24), w:70, h:20, hp:4, max:4, mine:0, kind:'snow'});
            else if (T.cat) { const W2 = weakestWall(), tx = R() < .5 && W2 ? W2.x + W2.w/2 : me.x, ty = R() < .5 && W2 ? W2.y + 10 : me.y; lob(f, tx, ty, {mine:0, sp:260, dmg:2, r:9}); balls[balls.length - 1].warn = 1; }
            else { const lead = Math.min(1, wave/8), tt = Math.hypot(me.x - f.x, me.y - f.y) / 300; const tx = me.x + me.vx*tt*lead + (T.snipe ? 0 : (R() - .5)*(wave < 5 ? 80 : 40));
              straight(f, tx, me.y, {sp: T.snipe ? 520 : T.big ? 230 : A.D(250, 290, 330) + wave*4, r: T.big ? 9 : 5, dmg: T.big ? 2 : 1, ice:T.ice}); } } }
        // ----- bosses (3 phases each) -----
        if (boss) { const B = boss, ph = B.ph; B.cool -= dt; B.kb = Math.max(0, B.kb - dt);
          if (B.k == 'plow') { B.x += B.vx*dt*(B.charge > 0 ? 3 : 1)*(ph == 3 ? 1.3 : 1); if (B.x < 70 || B.x > 530) B.vx *= -1; B.charge = Math.max(0, B.charge - dt); if (Math.random() < dt*.3) B.charge = 1.2;
            walls.forEach(W2 => { if (!W2.mine && Math.abs(W2.x + W2.w/2 - B.x) < 50 && Math.abs(W2.y - B.y) < 60) W2.hp = 0; });
            if (B.cool <= 0) { B.cool = A.D(1.8, 1.5, 1.2) / (ph == 3 ? 1.3 : 1); for (let k2 = -1; k2 <= 1; k2++) straight(B, me.x + k2*60, me.y, {sp:300, r:6}); if (ph >= 2) lob(B, me.x, me.y, {mine:0, sp:240, dmg:2, r:9}); } }
          else if (B.k == 'witch') { B.tp -= dt; if (B.tp <= 0) { B.tp = 5 - ph; B.x = 80 + Math.random()*440; B.y = 60 + Math.random()*120; splat(B.x, B.y, 12, '#b48cff'); }
            if (B.cool <= 0) { B.cool = A.D(2.2, 1.8, 1.4) / (1 + .2*(ph - 1)); for (let k2 = -1; k2 <= 1; k2++) straight(B, me.x + k2*50, me.y, {sp:280, r:6, ice:k2 == 0});
              if (Math.random() < .25 + .1*ph) { white = 3; say('❄ WHITEOUT! The Blizzard Witch hides her helpers', 2); } if (ph >= 2 && foes.length < 6 && Math.random() < .3) { spawn('thrower', B.x, B.y + 40); spawn('iceman', B.x + 30, B.y + 40); } } }
          else if (B.k == 'dragon') { B.x = 300 + Math.sin(t*.32*(1 + .15*ph))*210; B.y = 118 + Math.sin(t*1.3)*16;
            if (B.cool <= 0) { B.cool = A.D(3, 2.5, 2) / (1 + .25*(ph - 1)); const sweep = Math.random() < .5 ? 1 : -1; for (let k2 = 0; k2 < 7; k2++) setTimeout(() => { if (boss === B && st == 'play') straight(B, 300 + sweep*(k2 - 3)*80, PY, {sp:340, r:7, ice:true}); }, k2*110);
              if (ph >= 2) for (let k2 = 0; k2 < ph; k2++) lob(B, 80 + Math.random()*440, PY - Math.random()*60, {mine:0, sp:250, dmg:2, r:10}); } }
          else { B.x += Math.sin(t*.7)*80*dt*(ph == 3 ? 1.6 : 1); if (B.cool <= 0) { B.cool = A.D(2.2, 1.8, 1.4) / (1 + .2*(ph - 1)); const fan = ph >= 2 ? 3 : 2; for (let k2 = -fan; k2 <= fan; k2++) straight(B, me.x + k2*50, me.y, {sp:260, r:8, dmg:k2 == 0 ? 2 : 1});
              if (ph == 3) for (let k2 = 0; k2 < 2; k2++) lob(B, me.x + (k2 ? 60 : -60), me.y, {mine:0, sp:240, dmg:2, r:10}); if (Math.random() < .3 && foes.length < 6) { spawn('golem', B.x, B.y + 40); say('The Yeti King calls a snow golem!'); } } } }
        if (boss) { boss.x = Math.max(70, Math.min(530, boss.x)); boss.y = Math.max(60, Math.min(MID - 60, boss.y)); }   // bosses never wander off the screen
        // ----- arena hazards -----
        hazT -= dt; if (hazT <= 0) { hazT = AR().aval ? 16 : AR().icicles ? 5 : 999;
          if (AR().icicles) haz = {k:'icicle', x:40 + R()*520, y:R() < .6 ? PY : 60 + R()*200, t:1.2};
          if (AR().aval) { haz = {k:'aval', side:R() < .5 ? 0 : 1, t:2.5}; say('⚠ AVALANCHE coming down the ' + (haz.side ? 'right' : 'left') + ' side!', 2); } }
        if (haz) { haz.t -= dt; if (haz.t <= 0) {
            if (SP) SP.fxAt(haz.k == 'icicle' ? 'ice' : 'wave', haz.k == 'icicle' ? haz.x : haz.side ? 450 : 150, haz.k == 'icicle' ? haz.y : 330, haz.k == 'icicle' ? 80 : 300, .7); if (haz.k == 'icicle') { splat(haz.x, haz.y, 12, '#bfe9ff'); if (Math.abs(me.x - haz.x) < 24 && Math.abs(haz.y - me.y) < 30) hurtMe(1); for (const f of foes) if (Math.hypot(f.x - haz.x, f.y - haz.y) < 26) { f.hp--; if (f.hp <= 0) killFoe(f); } }
            else { const x0 = haz.side ? 300 : 0; shake = .5; for (const f of foes) if (f.x >= x0 && f.x < x0 + 300) { f.hp -= 2; if (f.hp <= 0) killFoe(f); } walls.forEach(W2 => { if (W2.x + W2.w/2 >= x0 && W2.x + W2.w/2 < x0 + 300) W2.hp -= 2; });
              if (me.x >= x0 && me.x < x0 + 300 && !(me.duck && covering(me.x, me.y))) hurtMe(1); }
            haz = null; } }
        // ----- snowballs -----
        for (const b of balls) { if (b.lob) { b.t += dt; const k2 = Math.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0)*k2; b.y = b.y0 + (b.y1 - b.y0)*k2; b.z = Math.sin(k2*Math.PI) * Math.min(160, 40 + b.T*120); if (k2 >= 1) { b.life = 0; landHit(b, b.x1, b.y1); if (b.boomer && !b.back) { lob({x:b.x1, y:b.y1 + 20}, (b.x0 + b.x1)/2, Math.min(MID - 4, (b.y0 + b.y1)/2), {mine:1, dmg:b.dmg, r:b.r, sp:520}); balls[balls.length - 1].back = 1; } } continue; }
          b.x += b.vx*dt; b.y += b.vy*dt; b.life -= dt; if (AR().wind) b.vx += Math.sin(t*.4)*30*dt;
          if (b.shard) { for (const f of foes) { if (f.dead || (b.hitIds || (b.hitIds = new Set())).has(f) || Math.hypot(f.x - b.x, f.y - b.y) > 18) continue; b.hitIds.add(f); f.hp -= b.dmg; f.kb = .2; addNum(f.x, f.y - 26, '-' + Math.round(b.dmg*10)/10, '#7fe6ff'); if (f.hp <= 0) killFoe(f); } if (boss && Math.hypot(boss.x - b.x, boss.y - b.y) < 50 && !b.hitB) { b.hitB = 1; hitBoss(b.dmg, b.x, b.y); } if (b.y < 10) b.life = 0; continue; }
          const W2 = inWall(b.x, b.y, !b.mine); if (W2) { if (W2.hp != null) W2.hp -= b.dmg; b.life = 0; splat(b.x, b.y, 5); A.tone(150,.03,'square',.02); continue; }
          const tb = builds.find(B2 => (B2.k == 'turret' || B2.k == 'fire') && Math.hypot(B2.x - b.x, B2.y - b.y) < 16); if (tb) { tb.hp--; b.life = 0; splat(b.x, b.y, 5); continue; }
          const hm = mates.find(m => !m.ko && !m.duck && Math.hypot(m.x - b.x, m.y - 10 - b.y) < 16); if (hm) { b.life = 0; hurtMate(hm); continue; }
          if (Math.abs(me.x - b.x) < 16 + b.r && Math.abs(me.y - 14 - b.y) < 24) { if (me.duck && covering(me.x, me.y)) continue; b.life = 0; splat(b.x, b.y, 8); hurtMe(b.dmg, b.ice); } }
        balls = balls.filter(b => b.life > 0 && (b.lob || (b.x > -20 && b.x < w + 20 && b.y > -20 && b.y < FIELD + 20)));
        foes = foes.filter(f => !f.dead); walls = walls.filter(W2 => W2.hp > 0); builds = builds.filter(B2 => B2.hp > 0);
        for (const d of drops) { d.life -= dt; if (d.y < (d.ty || (d.ty = MID + 60 + Math.random()*(PY - MID - 60)))) d.y += d.vy*dt; if (Math.hypot(d.x - me.x, d.y - me.y) < 34 + 12*PU('magnet')) { d.life = 0;
            if (d.k == 'cocoa') { if (me.hp < me.max) me.hp++; addNum(me.x, me.y - 40, '☕ +♥', '#8D5B1D'); } else if (d.k == 'shield') pw.shield = 1; else pw[d.k] = 10;
            A.sfx('coin'); if (d.k != 'cocoa') say({icy:'❄ Icy snowballs: hits slow enemies!', mega:'💥 Mega snowballs: big splash!', rapid:'⚡ Rapid throws!', shield:'🛡 Shield: blocks the next hit'}[d.k], 1.6); } } drops = drops.filter(d => d.life > 0);
        if (!foes.length && !boss) { score += 200*wave; flakes += 15 + wave*2; if (!waveHurt) { score += 300; flakes += 10; stat(api, 'snowPerfect', 1, 'add'); say('✨ PERFECT wave ' + wave + '! No hits taken · +300', 3); } else say('Wave ' + wave + ' cleared! Build, heal and hire before the next one.', 3);
          api.score(score); A.sfx('win'); stat(api, 'snowWave', wave, 'max'); phase = 'build'; balls = []; cheerT = 2; tool = 0;
          { const lv0 = clsLv(PERM.cls); PERM.cx[PERM.cls] = clsXp(PERM.cls) + 10 + wave*4; if (clsLv(PERM.cls) > lv0) setTimeout(() => say('⭐ ' + CL().n + ' reached level ' + clsLv(PERM.cls) + '! New skill point', 3), 1800);
            if (wave % 3 == 0 && Math.random() < .4) { const it = makeGear(0); setTimeout(() => say('🎁 New gear: ' + it.name + ' (' + gr(it.rar).n + ')', 3), 3200); } stat(api, 'snowClass_' + PERM.cls, clsLv(PERM.cls), 'max'); savePerm(); }
          if (PERM.cls == 'trapper') freeTrap = {pit:1, ice:1};
          if (A.learnOn && A.learnOn()) setTimeout(() => { if (st == 'play' && phase == 'build' && !quiz) quiz = learn2(host, api, 'BONUS QUESTION · RIGHT = +25 ❄', () => { quiz = false; flakes += 25; say('+25 ❄ for the right answer!', 2); }, () => { quiz = false; }); }, 900);
          for (const m of mates) { m.xp++; if (m.xp >= 2 && m.lv < 5) { m.xp = 0; m.lv++; m.max++; m.hp = m.max; say(m.name + ' reached level ' + m.lv + '!', 2); } if (m.ko) { m.ko = false; m.hp = 1; } }
          if (mode == 'daily' && wave >= 15) { say('📅 Daily Challenge complete!', 4); gameOver(); } } } }
    // ======================= DRAW =======================
    g.save(); if (shake > 0 && !low()) g.translate((Math.random() - .5)*shake*16, (Math.random() - .5)*shake*16);
    const A0 = AR(), bgG = g.createLinearGradient(0, 0, 0, FIELD); bgG.addColorStop(0, A0.bg2); bgG.addColorStop(1, A0.bg); g.fillStyle = bgG; g.fillRect(-10, -10, w + 20, FIELD + 10);
    if (!low()) { g.fillStyle = 'rgba(160,190,220,.18)'; for (let i = 0; i < 90; i++) { const x = (i*137) % 600, y = (i*89) % FIELD; g.beginPath(); g.ellipse(x, y, 14, 4, 0, 0, TAU); g.fill(); } }
    if (A0.slip) { g.fillStyle = 'rgba(180,220,250,.55)'; g.beginPath(); g.ellipse(300, 410, 280, 120, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let k2 = 0; k2 < 6; k2++) { g.beginPath(); g.moveTo(90 + k2*80, 340); g.lineTo(140 + k2*70, 480); g.stroke(); } }
    if (A0.k == 'castle') { g.fillStyle = '#b8cdf0'; for (let k2 = 0; k2 < 6; k2++) g.fillRect(k2*110 + 10, 0, 60, 40 + (k2 % 2)*20); }
    g.fillStyle = 'rgba(90,130,180,.25)'; g.fillRect(0, MID - 2, w, 4);
    // snow piles (scoop more ammo here)
    for (const px of [60, 540]) { if (!(window.WLArt && window.WLArt.draw(g, 'snow', 'snow-pile', px, PY - 2, 62))) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(px, PY + 16, 34, 16, 0, Math.PI, TAU); g.fill(); } g.fillStyle = '#9ec4e8'; g.font = '700 10px '+A.font; g.textAlign = 'center'; A.FT(g, '❄ pile', px, PY + 30); }
    for (const p2 of prints) { g.fillStyle = 'rgba(120,150,190,' + Math.min(.4, p2.t/6) + ')'; g.beginPath(); g.ellipse(p2.x, p2.y, 4, 2, 0, 0, TAU); g.fill(); }
    for (const C2 of A0.cover) { if (C2.house) { g.fillStyle = '#a0603a'; g.fillRect(C2.x, C2.y + 16, C2.w, C2.h - 16); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(C2.x - 8, C2.y + 18); g.lineTo(C2.x + C2.w/2, C2.y - 10); g.lineTo(C2.x + C2.w + 8, C2.y + 18); g.fill(); g.fillStyle = '#ffe9b0'; g.fillRect(C2.x + C2.w/2 - 8, C2.y + 28, 16, 14); }
      else if (C2.rock) { g.fillStyle = '#8a8e94'; rr(g, C2.x, C2.y, C2.w, C2.h, 12); g.fill(); g.fillStyle = '#fff'; rr(g, C2.x, C2.y, C2.w, 12, 6); g.fill(); }
      else { g.fillStyle = '#bfe0ff'; g.fillRect(C2.x, C2.y, C2.w, C2.h); g.fillStyle = '#e8f4ff'; for (let k2 = 0; k2 < C2.w; k2 += 18) g.fillRect(C2.x + k2, C2.y - 10, 10, 10); } }
    if (haz && haz.k == 'icicle') { g.fillStyle = 'rgba(20,40,80,' + (.15 + .25*(1 - haz.t/1.2)) + ')'; g.beginPath(); g.ellipse(haz.x, haz.y + 18, 22, 7, 0, 0, TAU); g.fill(); }
    if (haz && haz.k == 'aval') { g.fillStyle = 'rgba(255,255,255,' + (.2 + .4*(1 - haz.t/2.5)) + ')'; g.fillRect(haz.side ? 300 : 0, 0, 300, FIELD); }
    // buildings on the ground
    for (const B2 of builds) { if (B2.k == 'pit') { g.fillStyle = '#5a6a80'; g.beginPath(); g.ellipse(B2.x, B2.y, B2.r, B2.r*.45, 0, 0, TAU); g.fill(); g.fillStyle = '#2a3440'; g.beginPath(); g.ellipse(B2.x, B2.y + 2, B2.r*.75, B2.r*.3, 0, 0, TAU); g.fill(); }
      if (B2.k == 'ice') { g.fillStyle = 'rgba(160,220,255,.6)'; g.beginPath(); g.ellipse(B2.x, B2.y, B2.r, B2.r*.5, 0, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(B2.x - 20, B2.y - 4); g.lineTo(B2.x + 14, B2.y + 6); g.stroke(); } }
    // walls with damage stages (cracks, then crumbling) and upgrades
    for (const W2 of walls) { const fr = W2.hp / W2.max, base = W2.mine ? (W2.kind == 'reinforced' ? '#c8d4e0' : W2.kind == 'ice' ? '#bfe9ff' : '#ffffff') : '#e4f2ff';
      const iw = W2.kind == 'ice' && fr >= .33 && window.WLArt && window.WLArt.stamp('snow', 'ice-wall', 192); if (iw) g.drawImage(iw, 5, 55, 182, 84, W2.x - 3, W2.y - 11, W2.w + 6, W2.h + 13); else {   /* 39r: painted ice wall; a crumbling one keeps the old drawing */
      g.fillStyle = base; g.beginPath(); g.moveTo(W2.x, W2.y + W2.h); if (fr < .33) { for (let x = 0; x <= W2.w; x += 10) g.lineTo(W2.x + x, W2.y + 6 + ((x/10) % 2)*7); } else { g.lineTo(W2.x, W2.y + 6); g.quadraticCurveTo(W2.x + W2.w/2, W2.y - 6, W2.x + W2.w, W2.y + 6); } g.lineTo(W2.x + W2.w, W2.y + W2.h); g.closePath(); g.fill();
      g.strokeStyle = W2.mine ? (W2.kind == 'reinforced' ? '#6a7a8a' : '#9ec4e8') : '#9ec4e8'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(150,180,210,.6)'; g.lineWidth = 1; for (let x = 16; x < W2.w; x += 20) { g.beginPath(); g.moveTo(W2.x + x, W2.y + 8); g.lineTo(W2.x + x, W2.y + W2.h - 2); g.stroke(); } }
      if (W2.kind == 'reinforced') { g.fillStyle = '#6a7a8a'; for (let x = 6; x < W2.w; x += 22) g.fillRect(W2.x + x, W2.y + W2.h/2 - 2, 8, 4); }
      if (fr < .66) { g.strokeStyle = '#5a7a9a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W2.x + W2.w*.3, W2.y + 4); g.lineTo(W2.x + W2.w*.38, W2.y + W2.h*.6); g.lineTo(W2.x + W2.w*.3, W2.y + W2.h); g.moveTo(W2.x + W2.w*.7, W2.y + 6); g.lineTo(W2.x + W2.w*.64, W2.y + W2.h*.7); g.stroke(); }
      if (W2.fort) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(W2.x - 6, W2.y - 26); g.lineTo(W2.x + W2.w + 6, W2.y - 26); g.lineTo(W2.x + W2.w - 4, W2.y - 40); g.lineTo(W2.x + 4, W2.y - 40); g.fill(); g.strokeStyle = '#9ec4e8'; g.stroke(); [W2.x + 4, W2.x + W2.w - 10].forEach(x => { g.fillStyle = '#ffffff'; g.fillRect(x, W2.y - 26, 6, 26); }); } }
    for (const B2 of builds) { if (B2.k == 'turret') { g.fillStyle = '#ffffff'; rr(g, B2.x - 14, B2.y - 22, 28, 30, 8); g.fill(); g.strokeStyle = '#9ec4e8'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#14204a'; g.beginPath(); g.arc(B2.x, B2.y - 12, 7, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(B2.x, B2.y - 14, 3, 0, TAU); g.fill(); }
      if (B2.k == 'fire') { g.fillStyle = '#6b4a2b'; g.fillRect(B2.x - 16, B2.y + 4, 32, 6); for (let k2 = 0; k2 < 3; k2++) { const fl = Math.sin(t*12 + k2)*3; g.fillStyle = ['#FF4539', '#ff8a3c', '#F9BF01'][k2]; g.beginPath(); g.moveTo(B2.x - 12 + k2*4, B2.y + 4); g.quadraticCurveTo(B2.x, B2.y - 28 + k2*7 + fl, B2.x + 12 - k2*4, B2.y + 4); g.fill(); }
        if (Math.hypot(me.x - B2.x, (me.y - B2.y)*1.6) < 80 && st == 'play') { g.strokeStyle = 'rgba(255,138,60,.4)'; g.lineWidth = 2; g.beginPath(); g.ellipse(B2.x, B2.y + 6, 70, 18, 0, 0, TAU); g.stroke(); } } }
    for (const d of drops) { g.font = '22px '+A.font; g.textAlign = 'center'; g.globalAlpha = d.life < 2 ? .5 + .5*Math.sin(t*20) : 1; if (SP) SP.fxStill(g, 'p:' + d.k, d.x, d.y - 6 + Math.sin(t*4)*3, d.k == 'cocoa' ? 44 : 62, t); if (!(SP && d.k == 'cocoa' && SP.ready('effects'))) A.FT(g, {cocoa:'☕', icy:'❄', mega:'💥', rapid:'⚡', shield:'🛡'}[d.k], d.x, d.y + Math.sin(t*4)*3); g.globalAlpha = 1; }
    // ----- characters: bigger, with wind-up, throw, duck, hit and cheer poses -----
    /* 39r: Jonah's painted kids, snow piles and ice wall (new-art.js). The clothes are repainted in the class, teammate or enemy colour; giants and bosses keep their own drawings. */
    const NA = window.WLArt, paintKid = (g, col, o, s2) => { if (!NA || o.big || !NA.ready('snow')) return false; const foe = !!o.foe, pose = o.roll ? 'hero-roll' : o.duck ? 'hero-duck' : o.wind || o.throwT > 0 || (o.cheer && Math.sin(t*10) > 0) ? (foe ? 'rival-throw' : 'hero-throw') : foe ? 'rival-idle' : 'hero-idle';
      const base = pose.startsWith('hero') ? '#00B451' : '#ff4539', D = 66, tint = col.toLowerCase() == base.toLowerCase() || col[0] != '#' || col.length != 7 ? '' : col;
      if (!(o.go && pose.endsWith('-idle') && NA.anim(g, foe ? 'rival-walk' : 'hero-walk', 0, Math.floor(t*11 + col.length), 0, 20 - D*.44, D, tint))) NA.draw(g, 'snow', pose, 0, 20 - D*.44, D, tint);   /* 39u: they walk when they move */
      if (o.wind && o.pack > .1) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-D*.34, 20 - D*.6, 5 + 6*Math.min(1, o.pack), 0, TAU); g.fill(); g.strokeStyle = '#9ec4e8'; g.lineWidth = 1.5; g.stroke(); }
      if (o.medic) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 8, 8, 0, TAU); g.fill(); g.fillStyle = '#FF4539'; g.fillRect(-2, 3, 4, 10); g.fillRect(-5, 6, 10, 4); } return true; };
    const kid = (x, y, col, o) => { o = o || {}; if (o.e) { const q = o.e._kd || (o.e._kd = {x, y, g:0}); if (Math.abs(x - q.x) + Math.abs(y - q.y) > .15) q.g = t; q.x = x; q.y = y; o.go = t - q.g < .12 && t >= q.g; } const art = NA && !o.big && NA.ready('snow'), s2 = (o.big ? 1.6 : 1.25) * (o.duck && !art ? .7 : 1), dy = o.duck && !art ? 10 : 0, cheer = o.cheer && Math.sin(t*10) > 0;
      g.save(); g.translate(x + (o.kx || 0), y + dy); if (o.hit) g.globalAlpha = .6;
      g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(0, 16*s2 - dy, 14*s2, 4*s2, 0, 0, TAU); g.fill();
      if (kT !== t) { kT = t; kN = 0; }   /* ART 5: house style — breathing + soft outline; only the first 10 kids each frame get the outline buffer */
      A.charAnim(g, 0, 0, {seed:col.length + (o.big ? 2 : 0) + (o.duck ? 1 : 0), box:[-32*s2, -36*s2, 64*s2, 54*s2], feet:16*s2, fast:1, plain:kN++ >= 10, noOutline:!!(NA && !o.big && NA.ready('snow'))}, t, g => { if (paintKid(g, col, o, s2)) return;
      g.fillStyle = o.boots || '#3a4a6a'; g.fillRect(-9*s2, 8*s2, 7*s2, 8*s2); g.fillRect(2*s2, 8*s2, 7*s2, 8*s2);
      g.fillStyle = col; rr(g, -12*s2, -8*s2, 24*s2, 20*s2, 8*s2); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-12*s2, 2*s2, 24*s2, 3*s2);
      const armA = o.wind ? -2.4 : o.throwT > 0 ? .4 : cheer ? -2.6 : o.big ? .3 : .6; g.strokeStyle = col; g.lineWidth = 5*s2; g.lineCap = 'round'; g.beginPath(); g.moveTo(10*s2, -4*s2); g.lineTo(10*s2 + Math.cos(armA)*12*s2, -4*s2 + Math.sin(armA)*12*s2); g.stroke(); g.beginPath(); g.moveTo(-10*s2, -4*s2); g.lineTo(-10*s2 - Math.cos(cheer ? -2.6 : .6)*12*s2, -4*s2 + Math.sin(cheer ? -2.6 : .6)*12*s2); g.stroke();
      if (o.wind) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(10*s2 + Math.cos(armA)*14*s2, -4*s2 + Math.sin(armA)*14*s2, 4 + 5*Math.min(1, o.pack || 0), 0, TAU); g.fill(); g.strokeStyle = '#9ec4e8'; g.lineWidth = 1; g.stroke(); }
      g.fillStyle = o.big ? '#dfe8f0' : '#f2c9a0'; g.beginPath(); g.arc(0, -15*s2, 9*s2, 0, TAU); g.fill();
      if (o.big) { g.fillStyle = '#121313'; g.beginPath(); g.arc(-4*s2, -17*s2, 2*s2, 0, TAU); g.arc(4*s2, -17*s2, 2*s2, 0, TAU); g.fill(); g.fillStyle = '#FF8A3C'; g.fillRect(-1*s2, -15*s2, 7*s2, 3*s2); }
      else { g.fillStyle = col; g.beginPath(); g.arc(0, -18*s2, 9*s2, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -27*s2, 3.5*s2, 0, TAU); g.fill(); g.fillStyle = '#121313'; g.beginPath(); g.arc(-3*s2, -14*s2, 1.4*s2, 0, TAU); g.arc(3*s2, -14*s2, 1.4*s2, 0, TAU); g.fill(); if (o.medic) { g.fillStyle = '#FF4539'; g.fillRect(-2*s2, -4*s2, 4*s2, 12*s2); g.fillRect(-6*s2, 0, 12*s2, 4*s2); } }
      }); g.restore(); };
    let kT = -1, kN = 0;
    const hidden = white > 0 && !(me && me.eye > 0);
    for (const f of foes) { if (hidden && Math.random() < .9) continue; const T = TYPES[f.k];
      /* 40i: every kind of enemy has its own moving picture; half of the plain throwers are the painted rivals */
      if (SP && !(f.k == 'thrower' && (f._v = f._v == null ? Math.random() : f._v) < .5) && (() => { g.save(); if (f.duck) { g.translate(0, (f.y + 18)*.28); g.scale(1, .72); } const ok = SP.foe(g, f, {r:T.big ? 22 : 13}, t, null, {pre:'a', dy:T.big ? 0 : 3, hurt:f.kb > 0, atk:f.cool < .4 && !T.medic && !T.sled ? 1 - f.cool/.4 : 0}); g.restore(); return ok; })()) {} else {
      if (T.cat) { g.fillStyle = '#8D5B1D'; g.fillRect(f.x - 22, f.y + 4, 44, 8); g.strokeStyle = '#6b4a2b'; g.lineWidth = 4; g.beginPath(); g.moveTo(f.x, f.y + 6); g.lineTo(f.x + 18*Math.cos(-1 - (f.cool < .4 ? 1 : 0)), f.y + 6 + 18*Math.sin(-1 - (f.cool < .4 ? 1 : 0))); g.stroke(); }
      if (T.sled) { g.fillStyle = '#c84a2a'; rr(g, f.x - 16, f.y + 8, 32, 8, 4); g.fill(); }
      kid(f.x, f.y, T.col, {e:f, foe:1, big:T.big, duck:f.duck, kx:f.kb > 0 ? f.kx : 0, hit:f.kb > 0, wind:f.cool < .35 && !T.medic && !T.sled, medic:T.medic}); }
      if (f.slow > 0) { g.strokeStyle = '#64CDF5'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y - 8, 22, 0, TAU); g.stroke(); }
      if (f.max > 1) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(f.x - 14, f.y + 24, 28, 3); g.fillStyle = '#FF4539'; g.fillRect(f.x - 14, f.y + 24, 28*f.hp/f.max, 3); } }
    if (boss) { const B = boss; g.save(); const pic = SP && !(B.k == 'dragon' && A.frostDragon) && SP.boss(g, B, t, null, {key:'ab-' + B.k, d:158, feet:B.y + 50, hurt:B.kb > 0}); g.translate(B.x + (B.kb > 0 ? (Math.random() - .5)*6 : 0), B.y);
      if (pic) {} else if (B.k == 'yeti') { g.fillStyle = B.col; g.beginPath(); g.ellipse(0, 0, 44, 50, 0, 0, TAU); g.fill(); g.fillStyle = '#9ec4e8'; g.beginPath(); g.ellipse(0, -10, 24, 18, 0, 0, TAU); g.fill(); g.fillStyle = B.ph >= 2 ? '#FF4539' : '#121313'; g.beginPath(); g.arc(-8, -14, 3.5, 0, TAU); g.arc(8, -14, 3.5, 0, TAU); g.fill(); g.fillStyle = '#F9BF01'; g.beginPath(); g.moveTo(-20, -44); g.lineTo(-12, -60); g.lineTo(0, -46); g.lineTo(12, -60); g.lineTo(20, -44); g.fill(); }
      else if (B.k == 'plow') { g.fillStyle = B.col; rr(g, -48, -28, 96, 56, 10); g.fill(); g.fillStyle = '#c9ccd1'; g.fillRect(-58, 16, 116, 14); g.fillStyle = '#64CDF5'; g.fillRect(-28, -20, 56, 18); g.fillStyle = B.charge > 0 ? '#FF4539' : '#fff'; g.beginPath(); g.arc(-32, -20, 5, 0, TAU); g.arc(32, -20, 5, 0, TAU); g.fill(); }
      else if (B.k == 'witch') { g.fillStyle = B.col; g.beginPath(); g.moveTo(-30, 30); g.lineTo(0, -30); g.lineTo(30, 30); g.fill(); g.fillStyle = '#dfe8f0'; g.beginPath(); g.arc(0, -30, 13, 0, TAU); g.fill(); g.fillStyle = '#3a2a6a'; g.beginPath(); g.moveTo(-18, -38); g.lineTo(0, -78); g.lineTo(18, -38); g.fill(); g.fillStyle = '#7df9ff'; g.beginPath(); g.arc(-5, -32, 2.5, 0, TAU); g.arc(5, -32, 2.5, 0, TAU); g.fill(); g.strokeStyle = '#8D5B1D'; g.lineWidth = 4; g.beginPath(); g.moveTo(26, 30); g.lineTo(40, -20); g.stroke(); g.fillStyle = '#9fe8ff'; g.beginPath(); g.arc(40, -24, 7, 0, TAU); g.fill(); }
      else if (A.frostDragon) A.frostDragon(g, B, t);   /* 25d: the new dragon (snowball-dragon.js); the old drawing below stays only as a fallback if that file fails to load */
      else { const fl = Math.sin(t*6)*.5; g.fillStyle = B.col; g.beginPath(); g.ellipse(0, 0, 60, 26, 0, 0, TAU); g.fill(); g.fillStyle = '#7fd0f0'; g.beginPath(); g.moveTo(-20, -8); g.lineTo(-90, -40 - fl*30); g.lineTo(-50, 6); g.fill(); g.beginPath(); g.moveTo(20, -8); g.lineTo(90, -40 - fl*30); g.lineTo(50, 6); g.fill(); g.fillStyle = B.col; g.beginPath(); g.ellipse(0, 26, 22, 18, 0, 0, TAU); g.fill(); g.fillStyle = B.ph >= 2 ? '#FF4539' : '#14204a'; g.beginPath(); g.arc(-8, 26, 3, 0, TAU); g.arc(8, 26, 3, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-12, -20); g.lineTo(-6, -36); g.lineTo(0, -20); g.lineTo(6, -36); g.lineTo(12, -20); g.fill(); }
      g.restore(); }
    if (SP) SP.afterLife(g, t);
    for (const m of mates) { const mk = 'm-' + String(m.name).toLowerCase(), mp = SP && SP.D.chars[mk] && SP.sheet(mk).im; if (m.ko && mp) { SP.char(g, mk, m.x, m.y + 20, 72, {down:.99}, t); if (m.rev > 0) { g.strokeStyle = '#00B451'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, 20, -Math.PI/2, -Math.PI/2 + TAU*m.rev/1.5); g.stroke(); } } else if (m.ko) { g.fillStyle = '#2fa8e0'; rr(g, m.x - 16, m.y + 6, 32, 12, 6); g.fill(); g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(m.x + 18, m.y + 10, 7, 0, TAU); g.fill(); g.font = '12px '+A.font; g.textAlign = 'center'; A.FT(g, '💫', m.x, m.y - 4);
        if (m.rev > 0) { g.strokeStyle = '#00B451'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, 20, -Math.PI/2, -Math.PI/2 + TAU*m.rev/1.5); g.stroke(); } }
      else if (mp) { const q = m._kd || (m._kd = {x:m.x, s:0, g:-9}); if (Math.abs(m.x - q.x) > .15) { q.s += Math.abs(m.x - q.x); q.g = t; } q.x = m.x; g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(m.x, m.y + 20, 17, 5, 0, 0, TAU); g.fill(); g.save(); if (m.duck) { g.translate(0, (m.y + 20)*.28); g.scale(1, .72); } SP.char(g, mk, m.x, m.y + 20 - (cheerT > 0 ? Math.abs(Math.sin(t*10))*7 : 0), 72, {walk:t - q.g < .12 ? 1 + q.s*.14 : 0, atk:m.cool < .4 && m.role == 'thrower' ? Math.max(0, 1 - m.cool/.4)*.99 : null}, t); g.restore(); }
      else kid(m.x, m.y, {thrower:'#2fa8e0', builder:'#64CDF5', medic:'#ff9ad5'}[m.role], {e:m, duck:m.duck, cheer:cheerT > 0, wind:m.cool < .35 && m.role == 'thrower'});
      g.fillStyle = '#14204a'; g.font = '700 10px '+A.font; g.textAlign = 'center'; A.FT(g, m.name + ' · ' + {thrower:'🎯', builder:'🔨', medic:'➕'}[m.role] + ' Lv' + m.lv, m.x, m.y + 34); }
    if (me && st != 'ready' && !(me.inv > 0 && Math.sin(t*25) > 0)) { kid(me.x, me.y, me.freeze > 0 ? '#7fe6ff' : CL().col, {e:me, roll:me.roll > 0, duck:me.duck, wind:packing && phase == 'fight', pack:packT, throwT:me.throwT, hit:me.hitT > 0, cheer:cheerT > 0, boots:'#14204a'});
      if (me.shieldT > 0) { g.strokeStyle = 'rgba(255,233,120,' + (.5 + .4*Math.sin(t*12)) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(me.x, me.y - 8, 34, 0, TAU); g.stroke(); }
      if (me.eye > 0) { g.fillStyle = '#2f6a3a'; g.font = '700 11px '+A.font; g.textAlign = 'center'; A.FT(g, '🔭 Eagle Eye', me.x, me.y - 52); }
      if (me.roll > 0) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(me.x, me.y - 6, 24, 0, TAU); g.stroke(); }
      if (pw.shield > 0) { g.strokeStyle = 'rgba(100,200,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(me.x, me.y - 8, 28, 0, TAU); g.stroke(); }
      if (me.duck && covering(me.x, me.y)) { g.fillStyle = '#00B451'; g.font = '700 11px '+A.font; g.textAlign = 'center'; A.FT(g, 'safe behind wall · scooping', me.x, me.y + 36); } }
    // aim arc preview
    if (st == 'play' && phase == 'fight' && me && (packing || (mouseOn && aim.y < MID))) { const tx = aim.x, ty = Math.min(MID - 4, aim.y), d = Math.hypot(tx - me.x, ty - me.y), hz = Math.min(160, 40 + d/520*120);
      g.strokeStyle = 'rgba(20,32,74,' + (packing ? .5 : .2) + ')'; g.setLineDash([5, 7]); g.lineWidth = 2; g.beginPath(); for (let k2 = 0; k2 <= 20; k2++) { const q = k2/20; g.lineTo(me.x + (tx - me.x)*q, me.y - 20 + (ty - me.y + 20)*q - Math.sin(q*Math.PI)*hz); } g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(255,69,57,.6)'; g.beginPath(); g.arc(tx, ty, 8 + 6*Math.min(1, packT), 0, TAU); g.stroke(); }
    // snowballs (lobs fly high with a shadow; enemy lobs show where they'll land)
    for (const b of balls) { if (hidden && !b.mine && Math.random() < .7) continue; const bid = SP ? (b.boomer || b.back ? 'boomer' : b.shard ? 'shard' : b.kind && SP.D.balls[b.kind] != null ? b.kind : b.ice || b.kind == 'icy' ? 'shard' : b.r >= 9 ? 'boulder' : 'snow') : '';
      if (b.lob) { if (b.warn || !b.mine) { g.strokeStyle = 'rgba(255,69,57,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(b.x1, b.y1 + 6, 16, 6, 0, 0, TAU); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(b.x, b.y + 4, b.r, b.r*.4, 0, 0, TAU); g.fill(); g.fillStyle = b.kind == 'icy' || b.ice ? '#aee6ff' : '#fff'; g.strokeStyle = b.mine ? '#a0b8d0' : '#d08080'; g.lineWidth = 1; g.beginPath(); g.arc(b.x, b.y - b.z, b.r, 0, TAU); if (SP && SP.ball(g, bid, 'ball', b.x, b.y - b.z, b.r)) { if (!b.mine) { g.strokeStyle = '#e0483c'; g.lineWidth = 2; g.stroke(); } } else { g.fill(); g.stroke(); } continue; }
      g.fillStyle = b.ice ? '#aee6ff' : '#fff'; g.strokeStyle = b.mine ? '#a0b8d0' : '#d08080'; g.lineWidth = 1; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); if (SP && SP.ball(g, bid, 'ball', b.x, b.y, b.r)) { if (!b.mine) { g.strokeStyle = '#e0483c'; g.lineWidth = 2; g.stroke(); } } else { g.fill(); g.stroke(); } }
    if (SP) SP.drawFx(g, t);
    for (const p2 of fx) { g.fillStyle = p2.col; g.globalAlpha = Math.min(1, p2.t*2); g.beginPath(); g.arc(p2.x, p2.y, p2.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    for (const n of nums) { g.globalAlpha = Math.min(1, n.t*2); g.fillStyle = n.col; g.font = '800 14px '+A.font; g.textAlign = 'center'; A.FT(g, n.txt, n.x, n.y); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.9)'; for (const f of snow) { if (low() && f.s < 1) continue; g.fillRect(f.x, f.y, 2*f.s, 2*f.s); }
    if (white > 0) { g.fillStyle = 'rgba(245,250,255,' + Math.min(.85, white*.5) + ')'; g.fillRect(0, 0, w, MID + 20); }
    g.restore();
    // ----- HUD -----
    if (boss) { g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, 150, 8, 300, 16, 8); g.fill(); g.fillStyle = boss.ph == 3 ? '#8a0000' : boss.ph == 2 ? '#ff6a3c' : '#FF4539'; rr(g, 150, 8, 300*Math.max(0, boss.hp)/boss.max, 16, 8); g.fill(); g.fillStyle = '#fff'; g.fillRect(250, 8, 2, 16); g.fillRect(350, 8, 2, 16); if (SP) SP.char(g, 'ab-' + boss.k, 130, 40, 46, {}, t);
      g.fillStyle = '#14204a'; g.font = '800 12px '+A.font; g.textAlign = 'center'; A.FT(g, boss.n + ' · phase ' + boss.ph, 300, 38); }
    if (st != 'ready' && SP) SP.cell(g, 'rooms', SP.D.arenas[AR().k], 30, boss ? 104 : 68, 38);   /* the arena's picture under the score */
    if (st != 'ready') { g.fillStyle = '#14204a'; g.font = '700 15px '+A.font; g.textAlign = 'left'; A.FT(g, 'Wave ' + (wave||0) + ' · ' + AR().n + (mode == 'rush' ? ' · Boss Rush' : mode == 'daily' ? ' · Daily' : ''), 10, boss ? 58 : 22); A.FT(g, A.fmt(score||0) + ' pts', 10, boss ? 78 : 42);
      g.textAlign = 'right'; A.FT(g, '❄ ' + (flakes||0) + '   ♥ ' + (me ? Math.max(0, me.hp) : 0) + '/' + (me ? me.max : 0), 540, boss ? 58 : 22);
      if (me) { A.FT(g, '⚪ ' + me.ammo + '/' + maxAmmo() + (me.rollCd > 0 ? '   🤸 ' + me.rollCd.toFixed(1) : '   🤸 ready'), 540, boss ? 78 : 42); }
      if (combo >= 3 && t - comboT < 2.5) { g.fillStyle = '#b48cff'; g.font = '800 18px '+A.font; g.textAlign = 'center'; A.FT(g, 'COMBO ×' + combo, 300, MID - 34); }
      const act = Object.keys(pw).filter(k2 => pw[k2] > 0).map(k2 => ({icy:'❄', mega:'💥', rapid:'⚡', shield:'🛡'}[k2] + (k2 == 'shield' ? '' : Math.ceil(pw[k2])))).join('  '); if (act) { g.textAlign = 'left'; g.font = '700 14px '+A.font; A.FT(g, act, 10, FIELD - 10); }
      if (packing && phase == 'fight') { g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, me.x - 30, me.y + 40, 60, 7, 3); g.fill(); g.fillStyle = packT >= .6 ? '#FF4539' : '#64CDF5'; rr(g, me.x - 30, me.y + 40, 60*Math.min(1, packT), 7, 3); g.fill(); } }
    g.fillStyle = '#14204a'; g.beginPath(); g.arc(574, 22, 15, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '800 16px '+A.font; g.textAlign = 'center'; A.FT(g, '?', 574, 28);
    // ----- bottom bar: touch controls in a fight, the build menu between waves -----
    g.fillStyle = '#14204a'; g.fillRect(0, BAR, w, h - BAR);
    if (st == 'play' && phase == 'build') { const cols = 7; TOOLS.forEach((T2, i) => { const x = (i % cols)*w/cols, y = BAR + Math.floor(i/cols)*50, cost = toolCost(T2.k), can = ['go', 'role', 'undo', 'remove'].includes(T2.k) || flakes >= cost;
        g.fillStyle = tool == i ? '#D5F367' : can ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; rr(g, x + 3, y + 4, w/cols - 6, 42, 9); g.fill(); g.fillStyle = tool == i ? '#14204a' : '#fff'; g.textAlign = 'center';
        g.font = '15px '+A.font; if (!(SP && SP.cell(g, 'icons', SP.D.tools[T2.k], x + w/cols/2, y + 16, 25))) A.FT(g, T2.e, x + w/cols/2, y + 22); g.font = '700 10px '+A.font; A.FT(g, T2.n + (['go', 'role', 'undo', 'remove'].includes(T2.k) ? '' : CAPS[T2.k] && capN(T2.k) >= CAPS[T2.k] ? ' · max' : isFinite(cost) ? ' · ' + cost + '❄' : ' · full'), x + w/cols/2, y + 38); });
      g.fillStyle = '#14204a'; g.font = '700 13px '+A.font; g.textAlign = 'center'; A.FT(g, PLACE.includes(TOOLS[tool].k) ? (TOOLS[tool].k == 'remove' ? 'BUILD TIME · tap one of your walls or buildings to remove it (refund)' : 'BUILD TIME · tap your side to place ' + TOOLS[tool].e + ' ' + TOOLS[tool].n + ' · Z undoes') : 'BUILD TIME · pick something below, then ▶ Next wave', 300, MID + 40); }
    else if (st == 'play') { const L = [['◀', touch.l], ['▶', touch.r], ['🦆 Duck', touch.duck || me.duck], ['🤸 Roll', me.roll > 0], [me.ab > 0 ? '⭐ ' + Math.ceil(me.ab) + 's' : '⭐ ' + CL().ab, me.ab <= 0]]; L.forEach(([tx2, on], i) => { const x = i*w/5; g.fillStyle = on ? '#D5F367' : 'rgba(255,255,255,.16)'; rr(g, x + 5, BAR + 12, w/5 - 10, 76, 14); g.fill(); g.fillStyle = on ? '#14204a' : '#fff'; g.font = '800 18px '+A.font; g.textAlign = 'center'; A.FT(g, tx2, x + w/10, BAR + 58); }); }
    // 16u: first-game hints (move → throw → duck), one at a time; each goes away when you do it. Saved in PERM.tutA.
    if (st == 'play' && me && (PERM.tutA|0) < 3 && !quiz) { const i = PERM.tutA|0, tu = tutA || (tutA = {x:me.x, y:me.y, d:0}); tu.d += Math.hypot(me.x - tu.x, me.y - tu.y); tu.x = me.x; tu.y = me.y;
      const ok2 = i == 0 ? tu.d > 120 : i == 1 ? balls.some(b => b.mine) : !!me.duck; if (ok2) { PERM.tutA = i + 1; tutA = null; A.sfx('coin'); savePerm(); }
      else { const tc = (() => { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { return false; } })(), tx3 = [tc ? 'Tap where you want to walk' : 'Move with W A S D or the arrow keys', tc ? 'Tap the top half to throw · HOLD for a bigger snowball' : 'Click the top half to throw · HOLD for a bigger snowball', tc ? 'Tap Duck behind a wall: straight throws can’t hit you' : 'Hold Shift or C behind a wall to duck: straight throws can’t hit you'][i];
        g.font = '800 14px '+A.font; const tw = Math.min(w - 30, g.measureText(tx3).width + 96); g.fillStyle = 'rgba(20,32,74,.92)'; rr(g, w/2 - tw/2, MID + 34, tw, 34, 17); g.fill(); g.strokeStyle = '#D5F367'; g.lineWidth = 2; rr(g, w/2 - tw/2, MID + 34, tw, 34, 17); g.stroke();
        g.fillStyle = '#D5F367'; g.textAlign = 'left'; g.font = '800 11px '+A.font; A.FT(g, (i + 1) + ' / 3', w/2 - tw/2 + 14, MID + 56); g.fillStyle = '#fff'; g.font = '800 14px '+A.font; g.textAlign = 'center'; A.FT(g, tx3, w/2 + 20, MID + 56); } }
    if (msgT > 0 && st == 'play') { g.fillStyle = 'rgba(20,32,74,.85)'; rr(g, 30, MID - 22, w - 60, 40, 12); g.fill(); g.fillStyle = '#fff'; g.font = '700 14px '+A.font; g.textAlign = 'center'; A.FT(g, msg, 300, MID + 3); }
    // ----- menus -----
    if (st != 'play') { g.fillStyle = 'rgba(20,32,74,.8)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 34px '+A.font; A.FT(g, st == 'over' ? 'SNOWED UNDER' : 'SNOWBALL SHOWDOWN', 300, 130);
      g.font = '600 15px '+A.font; g.fillStyle = '#cfe3f5'; A.FT(g, st == 'over' ? A.fmt(score||0) + ' points · wave ' + wave + (msgT > 0 ? ' · ' + msg : '') : __skip ? 'Saved game · press Space or tap a game mode to keep going' : 'Best wave ' + PERM.best + ' · 🧊 ' + A.fmt(PERM.cr) + ' ice crystals', 300, 170);
      g.font = '700 14px '+A.font; g.fillStyle = '#D5F367'; A.FT(g, CL().e + ' ' + CL().n + ' · level ' + clsLv(PERM.cls) + ' · ' + (BALLS[PERM.ball] || BALLS.snow).e + ' ' + (BALLS[PERM.ball] || BALLS.snow).n + ' · ❄ ' + PERM.frost + ' Frost Crystals', 300, 196);
      MENU.forEach(([k, n], i) => { const by = 210 + i*54; g.fillStyle = k == mode && (st == 'over' || __skip) ? '#D5F367' : k == 'world' ? '#ffd08a' : k == 'up' ? '#64CDF5' : k == 'class' || k == 'loadout' ? '#ffe9a0' : k == 'guide' ? 'rgba(255,255,255,.2)' : '#ffffff'; rr(g, 150, by, 300, 48, 14); g.fill(); g.fillStyle = '#14204a'; g.font = '800 18px '+A.font; A.FT(g, __skip && k == mode ? '▶ Continue saved game' : n, 300, by + 31); }); }
    if (upOpen) { g.fillStyle = 'rgba(10,20,50,.95)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 26px '+A.font; A.FT(g, '🧊 Permanent upgrades', 300, 70); g.font = '600 14px '+A.font; g.fillStyle = '#9fe8ff'; A.FT(g, 'You have ' + PERM.cr + ' ice crystals · tap an upgrade to buy it · earn crystals every game', 300, 96);
      PUPS.forEach((u, i) => { const B2 = upBox(i), L = PU(u.k), mx2 = L >= u.max, cst = pcost(u), can = !mx2 && PERM.cr >= cst; g.fillStyle = can ? 'rgba(0,180,81,.22)' : 'rgba(255,255,255,.08)'; rr(g, B2.x, B2.y, 284, 40, 10); g.fill();
        g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '800 13px '+A.font; const px0 = SP && SP.cell(g, 'icons', SP.D.ups[u.k], B2.x + 22, B2.y + 20, 30) ? 42 : 10; A.FT(g, u.n + ' · ' + L + '/' + u.max, B2.x + px0, B2.y + 16); g.font = '500 11px '+A.font; g.fillStyle = '#cfe3f5'; { const ws = Math.min(1, (278 - px0)/g.measureText(u.d).width); g.save(); g.translate(B2.x + px0, B2.y + 32); g.scale(ws, ws); A.FT(g, u.d, 0, 0); g.restore(); }
        g.textAlign = 'right'; g.font = '800 13px '+A.font; g.fillStyle = mx2 ? '#D5F367' : can ? '#7fe08a' : '#9fb8d0'; A.FT(g, mx2 ? 'MAX' : '🧊 ' + cst, B2.x + 274, B2.y + 16); });
      g.fillStyle = '#ffffff'; rr(g, 200, 644, 200, 44, 12); g.fill(); g.fillStyle = '#14204a'; g.textAlign = 'center'; g.font = '800 16px '+A.font; A.FT(g, 'Done', 300, 672); }
    if (guide) { g.fillStyle = 'rgba(10,20,50,.95)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '900 26px '+A.font; A.FT(g, '❓ How to play', 30, 60);
      [['🎯', 'Aim at the top half and HOLD to pack a bigger snowball, let go to throw. Quick taps = small fast ones.'], ['🧱', 'Your snowballs fly OVER your own walls. Enemy snowballs hit your walls.'], ['🦆', 'Duck (Shift, C or the Duck button) behind a wall: straight throws can’t hit you.'],
       ['⚪', 'You carry 10 snowballs. Scoop more on the ❄ piles or while ducking behind a wall.'], ['🤸', 'Move anywhere on your side with WASD / arrows, or tap where to walk. Dodge-roll with E, Roll, or double-tap.'], ['☕', 'Heal: cocoa drops, ☕ Warm Up between waves, or stand near your 🔥 campfire.'],
       ['🏰', 'Between waves build walls, forts (roof stops catapults), turrets, trap pits, ice and a campfire.'], ['🧒', 'Teammates: throwers, builders (fix walls) and medics. Stand next to a knocked-out one to help them up.'], ['👑', 'Bosses every 5 waves (the Frost Dragon every 20). Each has 3 phases.']]
        .forEach(([e2, tx2], i) => { const y = 110 + i*58; g.font = '28px '+A.font; A.FT(g, e2, 30, y + 14); g.fillStyle = '#e8f4ff'; g.font = '600 14px '+A.font; const words = tx2.split(' '); let line = '', ly = y; words.forEach(wd => { if (g.measureText(line + wd).width > 480) { A.FT(g, line, 80, ly); line = ''; ly += 18; } line += wd + ' '; }); A.FT(g, line, 80, ly); g.fillStyle = '#fff'; });
      g.fillStyle = '#ffd08a'; rr(g, 150, h - 96, 300, 48, 14); g.fill(); g.fillStyle = '#14204a'; g.textAlign = 'center'; g.font = '800 16px '+A.font; A.FT(g, '🎓 Replay the Kingdom tutorial', 300, h - 66);
      g.font = '700 13px '+A.font; g.fillStyle = '#D5F367'; A.FT(g, 'Tap anywhere else to close', 300, h - 26); } });
  // ---- admin controls (only in this game) ----
  A.admins = A.admins || {}; A.admins.snowball = [
    ...(isAdminAcct() ? [{label:'Kingdom: Give me max PURE gear (every slot, equipped)', run:() => { givePure(); say('◇ Full PURE gear restored in every slot!'); }}] : []),
    ...(A.snowFestival ? [{label:'Frostlight Festival: start now', run:() => { PERM.ow = PERM.ow || {}; A.snowFestival.adm(PERM.ow, 'start'); savePerm(); say('Festival on'); }}, {label:'Frostlight Festival: stop', run:() => { PERM.ow = PERM.ow || {}; A.snowFestival.adm(PERM.ow, 'stop'); savePerm(); say('Festival off'); }}, {label:'Frostlight Festival: back to its dates (Dec 3 to Jan 2)', run:() => { PERM.ow = PERM.ow || {}; A.snowFestival.adm(PERM.ow, 'auto'); savePerm(); say('Festival follows its dates'); }}, {label:'Frostlight Festival: extend (days)', num:7, min:1, run:n => { PERM.ow = PERM.ow || {}; const r = A.snowFestival.adm(PERM.ow, 'extend', n); savePerm(); say('Festival extended to ' + r.until); }}, {label:'Frostlight Festival: move the calendar day (+/- days)', num:1, min:-40, run:n => { PERM.ow = PERM.ow || {}; A.snowFestival.adm(PERM.ow, 'day', n); savePerm(); say('Calendar day moved ' + n); }}, {label:'Frostlight Festival: give me every festival item', run:() => { PERM.ow = PERM.ow || {}; A.snowFestival.adm(PERM.ow, 'items'); savePerm(); say('Festival items given'); }}] : []),
    ...(A.snowBelowAdmin ? A.snowBelowAdmin({open:() => { if (!wm) openWorld(); }}) : []),   /* the Warm Below (snow-below.js): Snow Kingdom admin only */
    {label:'Go to wave', num:10, min:1, run:n => { if (st != 'play') startGame(mode); wave = Math.floor(n) - 1; boss = null; foes = []; nextWave(); }},
    {label:'Add snowflakes', num:500, min:1, run:n => { flakes += Math.floor(n); }},
    {label:'Add hearts', num:5, min:1, max:50, run:n => { if (me) { me.max = A.lives(me.max + Math.floor(n)); me.hp = me.max; } }},
    {label:'Spawn boss', run:() => { if (st != 'play') startGame(mode); const k = ['yeti', 'plow', 'witch', 'dragon'][Math.floor(Math.random()*4)], B = BOSSES[k]; boss = {k, n:B.n, x:300, y:k == 'dragon' ? 118 : 100, hp:B.hp, max:B.hp, cool:2, vx:90, charge:0, col:B.col, ph:1, tp:0, kb:0}; phase = 'fight'; say(B.n + ' appears!', 2); }},
    {label:'Add ice crystals', num:100, min:1, run:n => { PERM.cr += Math.floor(n); savePerm(); }},
    {label:'Add Frost Crystals', num:100, min:1, run:n => { PERM.frost += Math.floor(n); savePerm(); }},
    {label:'Give gear (rarity 0-5)', num:4, min:0, max:5, run:n => { makeGear(Math.floor(n)); }},
    {label:'Kingdom: reveal whole map', run:() => { if (!wm) openWorld(); wm && wm.admin.reveal(); }},
    {label:'Kingdom: give runes + free Mau Mau', run:() => { if (!wm) openWorld(); wm && wm.admin.quest(); }},
    {label:'Kingdom: teleport to region (1 camp 2 forest 3 lake 4 caves 5 pass 6 castle 7 village 8 aurora 9 coast 10 ruins 11 yeti 12 hollow 13 old road 14 shrine 15 hall 16 peak)', num:1, min:1, max:16, run:n => { if (!wm) openWorld(); wm && wm.adm.tp(['camp','forest','lake','caves','pass','castle','village','aurora','coast','ruins','yeti','hollow','oldroad','shrine','hall','peak'][Math.floor(n) - 1]); }},
    {label:'Kingdom: Frontier teleport (1 north glacier, 2 aurora, 3 badlands, 4 fjords, 5 reaches, 6 tundra, 7 old kingdoms, 8 starfall, 9 the Edge)', num:1, min:1, max:9, run:n => { if (!wm) openWorld(); wm && wm.adm.frontier('tp', n - 1); }},
    {label:'Kingdom: Frontier back to camp', run:() => { if (!wm) openWorld(); wm && wm.adm.frontier('home'); }},
    {label:'Kingdom: The Unmapped · unlock the story (as if Lit’s finale is done)', run:() => { if (!wm) openWorld(); wm && wm.adm.um('unlock'); }},
    {label:'Kingdom: The Unmapped · jump to prologue step (0 start, 1 search, 2 Quilla, 3 bridge, 4 fight, 5 page, 6 Pip, 7 done)', num:0, min:0, max:7, run:n => { if (!wm) openWorld(); if (wm) { wm.adm.um('unlock'); wm.adm.um('step', n); if (n >= 1 && n <= 5) wm.adm.um('tp', 0, 6); } }},
    {label:'Kingdom: The Unmapped · Act I jump to step (0 council, 1 find Ilsa, 2 relics, 3 report, 4 rope line, 6 far end, 7 deliver the log, 8 done so far)', num:0, min:0, max:8, run:n => { if (!wm) openWorld(); if (wm) { wm.adm.um('unlock'); wm.adm.um('step', 7); wm.adm.um('act', 'a1', 'step', n); } }},
    {label:'Kingdom: The Unmapped · Act II jump to step (0 Quilla, 1 find Oriel, 2 anchors, 3 report, 4 the Kestrel, 5 the choice, 6 boss, 7 done)', num:0, min:0, max:7, run:n => { if (!wm) openWorld(); if (wm) { wm.adm.um('unlock'); wm.adm.um('step', 7); wm.adm.um('act', 'a1', 'step', 9); wm.adm.um('act', 'a2', 'step', n); wm.adm.quill('give'); } }},
    {label:'Kingdom: The Unmapped · give the Quill and refill ink', run:() => { if (!wm) openWorld(); if (wm) { wm.adm.quill('give'); wm.adm.quill('ink'); } }},
    {label:'Kingdom: Frontier stats (chunks, explored, save size)', run:() => { if (!wm) openWorld(); wm && wm.adm.frontier('say'); }},
    {label:'Kingdom: add snowflakes', num:1000, min:1, run:n => { if (!wm) openWorld(); wm && wm.adm.flakes(n); }},
    {label:'Dumpling Saga: teleport to region (1 Frostfang 2 Glaciers 3 Sunken Temple 4 Whisperwood 5 Sky Islands 6 Crystal Desert 7 Gecko’s Hollow 8 Citadel 9 Forbidden Temple 10 Sky Above 11 Frozen Void)', num:1, min:1, max:11, run:n => { if (!wm) openWorld(); const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.region(S2.adm.regions()[Math.floor(n) - 1]); }},
    {label:'Dumpling Saga: jump to chapter (1-9)', num:1, min:1, max:9, run:n => { if (!wm) openWorld(); const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.chapter(n); }},
    {label:'Dumpling Saga: jump to Dumpling fight (1-6)', num:1, min:1, max:6, run:n => { if (!wm) openWorld(); const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.fight(n); }},
    {label:'Dumpling Saga: start the post-game (Cat Gone Missing)', run:() => { if (!wm) openWorld(); const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.post && S2.adm.post(); }},
    {label:'Dumpling Saga: jump to godlike fight (1-3) or the Gecko God (4)', num:4, min:1, max:4, run:n => { if (!wm) openWorld(); const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.god && S2.adm.god(n); }},
    {label:'Dumpling Saga: skip boss phase', run:() => { const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.phase(); }},
    {label:'Dumpling Saga: add stamina', num:50, min:1, run:n => { if (!wm) openWorld(); const S2 = A.SAGA && A.SAGA.story; S2 && S2.adm.stamina(n); }},
    {label:'Kingdom: add Frost', num:100, min:1, run:n => { if (!wm) openWorld(); wm && wm.adm.frost(n); }},
    {label:'Kingdom: give item (rarity 0-5)', num:4, min:0, max:5, run:n => { if (!wm) openWorld(); wm && wm.adm.item(n); }},
    {label:'Kingdom: add hearts', num:5, min:1, max:500, run:n => { if (!wm) openWorld(); wm && wm.adm.hearts(n); }},
    {label:'Kingdom: spawn boss (1 Grumblebark 2 Icefang 3 Crystal Golem 4 Maverick 5 Loki 6 Frost Wraith 7 Storm Golem 8 Lonely Fog 9 Storm Elite 10 Chao Chao 11 Storm Echo 12 Yeti King 13 Ice Giant 14 Frostbeard 15 Aurora Serpent)', num:5, min:1, max:15, run:n => { if (!wm) openWorld(); wm && wm.adm.boss(['grumble','icefang','crystal','rufus','loki','wraith','guardian','fog','elite_hurt','chao','echo','yeti','giant','frostbeard','serpent'][Math.floor(n) - 1]); }},
    {label:'Kingdom: complete current quest step', run:() => { if (!wm) openWorld(); wm && wm.adm.quest(); }},
    {label:'Kingdom: jump to story chapter (0 before · 1-5 chapters · 6 epilogue)', num:1, min:0, max:6, run:n => { if (!wm) openWorld(); wm && wm.adm.chapter(n); }},
    {label:'Kingdom: start a village siege', run:() => { if (!wm) openWorld(); wm && wm.adm.siege(); }},
    {label:'Raids: start a raid on Normal (1 Library 2 Catacombs 3 Labyrinth 4 Citadel 5 Vault 6 Kitchen 7 Temple 8 Hollow 9 Clockwork 10 Void)', num:1, min:1, max:10, run:n => { if (!wm) openWorld(); wm && wm.adm.raid(n, 0); }},
    {label:'Raids: start a raid on Mythic (1-10)', num:1, min:1, max:10, run:n => { if (!wm) openWorld(); wm && wm.adm.raid(n, 2); }},
    {label:'Raids: teleport to raid floor', num:1, min:1, max:8, run:n => { const R2 = wm && wm.adm.raids(); R2 && R2.floor(n); }},
    {label:'Raids: spawn the raid boss (jumps to the last floor)', run:() => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); R2 && R2.boss(); }},
    {label:'Raids: skip boss phase (or finish the floor)', run:() => { const R2 = wm && wm.adm.raids(); R2 && R2.skip(); }},
    {label:'Raids: give a raid set piece (Legendary)', run:() => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); R2 && R2.gear(); }},
    {label:'Raids: set every raid key level', num:5, min:0, run:n => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); R2 && R2.key(n); }},
    {label:'Raids: reset weekly lockouts', run:() => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); R2 && R2.resetLock(); }},
    {label:'Raids: unlock every difficulty', run:() => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); R2 && R2.unlockAll(); }},
    {label:'Raids: add Raid Tokens', num:500, min:1, run:n => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); R2 && R2.tokens(n); }},
    {label:'Raids: toggle boss hints', run:() => { if (!wm) openWorld(); const R2 = wm && wm.adm.raids(); if (R2) { const RS = wm.adm.raids && window.Arcade._dbg && window.Arcade._dbg.snow().wm().dbg().W.rs; if (RS) RS.hints = RS.hints ? 0 : 1; } }},
    {label:'Kingdom: add kingdom XP', num:1000, min:1, run:n => { if (!wm) openWorld(); wm && wm.adm.kxp(n); }},
    {label:'Kingdom: max base (Level 12 + all rooms 12)', run:() => { if (!wm) openWorld(); wm && wm.adm.base(); }},
    {label:'Kingdom: set base level (1-12)', num:12, min:1, max:12, run:n => { if (!wm) openWorld(); wm && wm.adm.baseLv(n); }},
    {label:'Kingdom: set every open room to level (0-12, up to base level)', num:12, min:0, max:12, run:n => { if (!wm) openWorld(); wm && wm.adm.roomLv(n); }},
    {label:'Kingdom: base level rewards can be earned again', run:() => { if (!wm) openWorld(); wm && wm.adm.mileReset(); }},
    {label:'Kingdom: spawn the Kindled (one of each)', run:() => { if (!wm) openWorld(); wm && wm.adm.kindled(); }},
    {label:'Kingdom: spawn the wild creatures (one of each)', run:() => { if (!wm) openWorld(); wm && wm.adm.wild(); }},
    {label:'Kingdom: ⚔ Jump the current boss to phase (1-10)', num:1, min:1, max:10, run:n => { if (!wm) openWorld(); wm && wm.adm.bossPhase(n); }},
    {label:'Kingdom: 🔍 Show boss stagger method + variety penalty', run:() => { if (!wm) openWorld(); wm && wm.adm.phDbg(); }},
    {label:'Kingdom: 😡 Show boss Fury + healing per 10 s (toggle)', run:() => { if (!wm) openWorld(); wm && wm.adm.furyShow(); }},
    {label:'Kingdom: 😡 Force boss Fury % (0-100, -1 = follow healing)', num:-1, min:-1, max:100, run:n => { if (!wm) openWorld(); wm && wm.adm.furySet(n); }},
    {label:'Kingdom: 😡 Boss Fury on/off (testing)', run:() => { if (!wm) openWorld(); wm && wm.adm.furyOff(); }},
    {label:'Kingdom: 🏕 Camp layout view (toggle; red = overlap)', run:() => { if (!wm) openWorld(); wm && wm.adm.campdir('layout'); }},
    {label:'Kingdom: 🏗 Preview every room at level 12 (toggle; temporary, save untouched)', run:() => { if (!wm) openWorld(); wm && wm.adm.campdir('preview'); }},
    {label:'Kingdom: 🏠 Teleport to a building', run:() => { if (!wm) openWorld(); wm && wm.adm.campdir('tp'); }},
    {label:'Kingdom: 🚪 Enter the Forge interior at level (2-12)', num:2, min:2, max:12, run:n => { if (!wm) openWorld(); wm && wm.adm.interior('enter', 'forge', n); }},
    {label:'Kingdom: 🚪 Enter interior number (1-20: next building each number; level 12)', num:1, min:1, max:20, run:n => { if (!wm) openWorld(); if (wm) { const L = wm.adm.interior('list'); wm.adm.interior('enter', L[(n - 1) % L.length], 12); } }},
    {label:'Kingdom: 💰 Trigger payday now (skips to the next dusk; building tills only)', run:() => { wm && wm.adm.workers('skip', 1); }},
    {label:'Kingdom: 👷 Set workers per building (0-12, -1 = normal)', num:-1, min:-1, max:12, run:n => { wm && wm.adm.workers('set', n); }},
    {label:'Kingdom: 🚪 Leave the interior', run:() => { wm && wm.adm.interior('leave'); }},
    {label:'Kingdom: 🚪 Show door / station / wall boxes indoors (toggle)', run:() => { wm && wm.adm.interior('boxes'); }},
    {label:'Kingdom: 🚪 “Can enter” override for testing (toggle on)', run:() => { wm && wm.adm.interior('can', true); }},
    {label:'Kingdom: 🎒 Snowballs: unlock ALL types', run:() => { if (!wm) openWorld(); wm && wm.adm.balls('unlockAll'); }},
    {label:'Kingdom: 🎒 Snowballs: lock all new types (the original six always stay)', run:() => { wm && wm.adm.balls('lockAll'); }},
    {label:'Kingdom: 🎒 Snowball in hand: set every track to level (0-25)', num:25, min:0, max:25, run:n => { wm && wm.adm.balls('curTrack', n); }},
    {label:'Kingdom: 🎒 Snowball in hand: set mastery XP (0-4000)', num:4000, min:0, max:4000, run:n => { wm && wm.adm.balls('curMastery', n); }},
    {label:'Kingdom: 🎒 Snowball in hand: give duplicates (1-250)', num:10, min:1, max:250, run:n => { wm && wm.adm.balls('curDup', n); }},
    {label:'Kingdom: 🎯 DPS dummy: set up / next trait (none → Armored → Swarm → Fast → Shielded → Kindled → Flying)', run:() => { if (!wm) openWorld(); wm && wm.adm.balls('dummyNext'); }},
    {label:'Kingdom: 📊 Show damage per snowball type (table)', run:() => { if (!wm) openWorld(); wm && wm.adm.balls('table'); }},
    {label:'Kingdom: 🧱 Show collision (toggle)', run:() => { if (!wm) openWorld(); wm && wm.adm.colShow(); }},
    {label:'Kingdom: 🔲 Show chunk borders (toggle)', run:() => { if (!wm) openWorld(); wm && wm.adm.chunkShow(); }},
    {label:'Kingdom: Music test: list the tracks (numbers for the next button)', run:() => { if (!wm) openWorld(); wm && wm.adm.music('list'); }},
    {label:'Kingdom: Music test: play track number (0 = back to normal)', num:1, min:0, max:99, run:n => { if (!wm) openWorld(); wm && wm.adm.music(n); }},
    {label:'Kingdom: 🗿 Landmarks: list (numbers for the next button)', run:() => { if (!wm) openWorld(); wm && wm.adm.lmList(); }},
    {label:'Kingdom: 🗿 Teleport to landmark (1-48)', num:1, min:1, max:48, run:n => { if (!wm) openWorld(); wm && wm.adm.lmTp(n); }},
    {label:'Kingdom: 🕳 Abyssal Descent: start at floor (1-200)', num:1, min:1, max:200, run:n => { if (!wm) openWorld(); wm && wm.adm.abyss('abyss', n); }},
    {label:'Kingdom: 🕳 Abyssal Descent: god mode (toggle, during a run)', run:() => { if (!wm) openWorld(); wm && wm.adm.abyss('abyGod'); }},
    {label:'Kingdom: 🕳 Abyssal Descent: show next floor’s rewards', run:() => { if (!wm) openWorld(); wm && wm.adm.abyss('abyNextPay'); }},
    {label:'Kingdom: 🕳 Abyssal Descent: unlock (skip Endless floor 10)', run:() => { if (!wm) openWorld(); wm && wm.adm.abyss('abyOpen'); }},
    {label:'Kingdom: 🛒 Supply Post: give drone + 20 of every item', run:() => { if (!wm) openWorld(); wm && wm.adm.shop('give'); }},
    {label:'Kingdom: 🛒 Supply Post: go there', run:() => { if (!wm) openWorld(); wm && wm.adm.shop('tp'); }},
    {label:'Kingdom: 🛒 Supply Post: open the shop', run:() => { if (!wm) openWorld(); wm && wm.adm.shop('open'); }},
    {label:'Kingdom: 🦎 Dumpling lick test (every variant, any size/direction, sound on/off)', run:() => { if (!wm) openWorld(); wm && wm.adm.lickPanel(); }},
    {label:'Kingdom: 🕶 Shady Dude: summon him nearby', run:() => { if (!wm) openWorld(); wm && wm.adm.shady('summon'); }},
    {label:'Kingdom: 🕶 Shady Dude: open his deals', run:() => { if (!wm) openWorld(); wm && wm.adm.shady('panel'); }},
    {label:'Kingdom: 🕶 Shady Dude: clear all blessings & curses', run:() => { if (!wm) openWorld(); wm && wm.adm.shady('clear'); }},
    {label:'Kingdom: 🔥 Set Forge Max level (0-12)', num:12, min:0, max:12, run:n => { if (!wm) openWorld(); wm && wm.adm.forgemax(n); }},
    {label:'Kingdom: 🏰 Keeps: list (numbers for the next buttons)', run:() => { if (!wm) openWorld(); wm && wm.adm.keeps('list'); }},
    {label:'Kingdom: 🏰 Go to keep (1-8)', num:1, min:1, max:8, run:n => { if (!wm) openWorld(); wm && wm.adm.keeps('tp', n); }},
    {label:'Kingdom: 🏰 Keep ready for its Lord (1-8)', num:1, min:1, max:8, run:n => { if (!wm) openWorld(); wm && wm.adm.keeps('ready', n); }},
    {label:'Kingdom: 🏰 Capture keep (1-8)', num:1, min:1, max:8, run:n => { if (!wm) openWorld(); wm && wm.adm.keeps('capture', n); }},
    {label:'Kingdom: 🏰 Reset keep (1-8)', num:1, min:1, max:8, run:n => { if (!wm) openWorld(); wm && wm.adm.keeps('reset', n); }},
    {label:'Kingdom: ⚔ Start an outpost counterattack now', run:() => { if (!wm) openWorld(); wm && wm.adm.keeps('attack'); }},
    {label:'Kingdom: 🔥 Unlock Lit story (The Burning Winter)', run:() => { if (!wm) openWorld(); wm && wm.adm.lit('unlock'); }},
    {label:'Kingdom: 🔥 Lit story: jump to chapter (1-10, 11 = after the end)', num:1, min:1, max:11, run:n => { if (!wm) openWorld(); wm && wm.adm.lit('ch', n); }},
    {label:'Kingdom: 🔥 Lit story: finish this step', run:() => { if (!wm) openWorld(); wm && wm.adm.lit('next'); }},
    {label:'Kingdom: 🌡 World Heat +1 (wraps at 9)', run:() => { if (!wm) openWorld(); wm && wm.adm.lit('heat'); }},
    {label:'Kingdom: 🌨 Lit story: play the ending (world heals)', run:() => { if (!wm) openWorld(); wm && wm.adm.lit('end'); }},
    {label:'Kingdom: 🔥 Lit sighting now', run:() => { if (!wm) openWorld(); wm && wm.adm.lit('sight'); }},
    {label:'Kingdom: 🔥 start fires around me', run:() => { if (!wm) openWorld(); wm && wm.adm.fireHere(); }},
    {label:'Kingdom: 💧 put out all fires', run:() => { if (!wm) openWorld(); wm && wm.adm.fireOut(); }},
    {label:'Kingdom: ❄ unlock all fire tools (+50 Frostforged)', run:() => { if (!wm) openWorld(); wm && wm.adm.fireTools(); }},
    {label:'Kingdom: Threat · force a tier (0 Calm … 7 Wilderland, 8 Abyssal 9 Eclipse 10 Cataclysm 11 Godfrost 12 Eternal 13 Primordial 14 Infinite, 15+ Infinite II, III… · -1 = follow gear) and show Gear Score', num:-1, min:-1, max:39, run:n => { if (!wm) openWorld(); wm && wm.adm.threat(n); }},
    {label:'Kingdom: hearts after a boss-fight knockout (%)', num:50, min:1, max:100, run:n => { if (!wm) openWorld(); wm && wm.adm.koPct(n); }},
    {label:'Kingdom: reset a boss to full health (0 = all bosses · number from the boss list in the Snow Kingdom admin message)', num:0, min:0, max:200, run:n => { if (!wm) openWorld(); if (wm) { if (n > 0) wm.adm.bossReset(n); else wm.adm.bossReset(0); } }},
    {label:'Kingdom: list boss numbers (for reset)', run:() => { if (!wm) openWorld(); wm && wm.adm.bossListSay(); }},
    {label:'Kingdom: jump the current boss to phase', num:2, min:1, max:60, run:n => { if (!wm) openWorld(); wm && wm.adm.bossPhase(n); }},
    {label:'Kingdom: Gecko God Ascended on/off (for testing)', run:() => { if (!wm) openWorld(); wm && wm.adm.ggAsc('toggle'); }},
    {label:'Kingdom: Gecko God Ascended · health × (default 10)', num:10, min:1, max:50, run:n => { if (!wm) openWorld(); wm && wm.adm.ggAsc('set', {hp:n}); }},
    {label:'Kingdom: Gecko God Ascended · damage × (default 4)', num:4, min:1, max:20, run:n => { if (!wm) openWorld(); wm && wm.adm.ggAsc('set', {dmg:n}); }},
    {label:'Kingdom: Gecko God Ascended · attack speed % (default 140)', num:140, min:50, max:300, run:n => { if (!wm) openWorld(); wm && wm.adm.ggAsc('set', {spd:n/100}); }},
    {label:'Kingdom: Gecko God Ascended · vampire % of max per heart ×100 (default 30 = 0.3%)', num:30, min:0, max:300, run:n => { if (!wm) openWorld(); wm && wm.adm.ggAsc('set', {vamp:n/10000}); }},
    {label:'Kingdom: Gecko God Ascended · reset tuning to default', run:() => { if (!wm) openWorld(); wm && wm.adm.ggAsc('reset'); }},
    {label:'Kingdom: Gecko God Ascended · heals in the last minute', run:() => { if (!wm) openWorld(); wm && wm.adm.ggAsc('heals'); }},
        {label:'Kingdom: side story — finish the current step (or start the next one)', run:() => { if (!wm) openWorld(); wm && wm.adm.sq(); }},
    {label:'Kingdom: finish every available side story', run:() => { if (!wm) openWorld(); wm && wm.adm.sqAll(); }}];
  // ---- save & resume (old v2 saves still load) ----
  api.snap && api.snap(() => (st == 'play') ? {v:3, mode, seed, me, foes, walls, builds, mates, drops, score, wave, flakes, boss, phase, arena, pw, bossesBeat} : null);
  { const R0 = api.resume; if (R0 && (R0.v == 2 || R0.v == 3)) { try {
      if (R0.v == 3) ({mode, seed, me, foes, walls, builds, mates, drops, score, wave, flakes, boss, phase, arena, pw, bossesBeat} = R0);
      else { startGame('endless'); score = R0.score || 0; wave = R0.wave || 1; flakes = R0.flakes || 20; arena = R0.arena || 0; phase = 'build'; foes = []; boss = null; if (R0.me) { me.hp = R0.me.hp; me.max = R0.me.max; } }
      me.ammo = me.ammo == null ? maxAmmo() : me.ammo; me.y = PY; balls = []; api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] snowball resume failed', e); } } }
  A._dbg = A._dbg || {}; A._dbg.snow = () => ({redeem, givePure, isAdminAcct, wm:() => wm, openWorld, PERM, useAbility, makeGear, openPanel, CLS_K, me, foes, boss, wave, phase, walls, builds, mates, flakes, st, mode, balls, PERM, set:o => { if (o.wave != null) wave = o.wave; if (o.flakes != null) flakes = o.flakes; }, nextWave, useTool, startGame, throwAt:(x, y, p) => { aim = {x, y}; packT = p || 0; mouseOn = true; throwMine(); }});
  return () => { if (wm) { wm.close(); wm = null; } closePanelS(); offK(); offL(); K.off(); window.removeEventListener('keydown', dkd); window.removeEventListener('keyup', dku); window.removeEventListener('blur', dbl); if (A.admins) delete A.admins.snowball; if (A.onCash) delete A.onCash.snowball; };
}});

// =====================================================================================================
// SPROUT FARM — a busy 2-minute day in the garden: plant, water, harvest, fill orders. (Played actively — no passive income.)
// =====================================================================================================
A.register('farm', { mount(host, api){
  // 40a (Games Polish, lap 1): drawn crops, beds, order board and seed crate (no emoji), a centred wrapper that also holds the How to play card,
  // keys for the whole game, pops and sparks, end screen guard, records and bed looks on this device, and three save fixes
  // (a continued day lost its basket; a loaded day that was closed again was lost; a save that cannot be read was thrown away).
  // 42h (lap 2): a pause (round button, window blur, hidden tab), the GREENHOUSE (a second game: 10 orders against a stopwatch, own records, opens after 3 days),
  // card tabs, the Glass Frame look. The day itself (crops, times, points, orders, snapshot v:1) is unchanged.
  // 44h (lap 3): orders keep their place on the board (a slot `s` per order), H opens the card (also in a pause), Tab / Enter on the card,
  // the MOON GARDEN (the Greenhouse at night: five crops of its own, every order asks for three, own records `mb` / `mg`, opens after 2 lists), the Moonstone look.
  // 48b (lap 5): the farm cat (comes after 30 orders sold in all; a switch on the Medals page, `ct`), and a banner queue that no longer drops banners.
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:560px;margin:0 auto'; wrap.dataset.gp='fm-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 480, 560); c.style.touchAction = 'none';
  const INK='#2B2A26', TAU=Math.PI*2, TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), BY=h/2+92, MB={x:w/2+6,y:BY,w:144,h:36}, PB={x:150,y:17,r:12}, NEED_R=3, GN=10, NEED_M=2, M_LOOK=3, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const CROPS = [{k:'carrot',n:'Carrot',grow:6,pts:20,col:'#E08A3C'},{k:'corn',n:'Corn',grow:9,pts:35,col:'#E9C349'},{k:'tomato',n:'Tomato',grow:8,pts:30,col:'#D4553F'},{k:'pumpkin',n:'Pumpkin',grow:14,pts:70,col:'#E3922E'},{k:'berry',n:'Strawberry',grow:7,pts:25,col:'#D9455F'}];
  const NC = [{k:'beet',n:'Beet',grow:6,pts:20,col:'#A8456B'},{k:'peas',n:'Peas',grow:7,pts:25,col:'#7FAF5B'},{k:'blue',n:'Blueberry',grow:8,pts:30,col:'#5B6FA8'},{k:'pepper',n:'Pepper',grow:9,pts:35,col:'#D4553F'},{k:'egg',n:'Eggplant',grow:12,pts:60,col:'#6B4A8A'}];   // 44h: grow only in the Moon Garden
  const CK = k => CROPS.find(cc => cc.k == k), CKA = k => CK(k) || NC.find(cc => cc.k == k);
  let gv=0, kbFoc=false, bgN=null, mode='c', paused=false, padT=0, gT=0, gDone=0, gNew=false, helpPage=0, bgR=null;
  let st='ready', plots=null, seed=0, orders=null, score=0, timeLeft=0, t=0, quiz=false, resumed=false, badSnap=null;
  let sold=0, picked=0, wilted=0, overT=0, pops=[], parts=[], flies=[], banner=null, bq=[], bgP=null, helpOpen=false, helpEl=null, newSk='', saidBest=false, hold=false, kb=false, cur={z:'p',i:0}, hov=-1, nudge={i:-1,t:0}, warned=0, best0=0;
  const inv = {}, ox = new WeakMap(), ORD_T = () => A.D(55, 45, 35), WILT = () => A.D(8, 6, 4), dayLen = () => 120 + 10*A.U('time');
  const rOpen=()=>rn('g')>=NEED_R, showMB=()=>st!='play'&&!resumed, hb=()=>showMB()?{x:w/2-150,y:BY,w:144,h:36}:{x:w/2-72,y:BY,w:144,h:36}, inB=(o,B)=>o.x>=B.x&&o.x<=B.x+B.w&&o.y>=B.y&&o.y<=B.y+B.h;
  const PX = (i) => 20 + (i % 4) * 112, PY = (i) => 170 + Math.floor(i / 4) * 110;
  // records live on this device only (like wl-snake-rec). They only ever go up.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-farm-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-farm-rec',JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, inc=(k,n)=>{ REC[k]=rn(k)+(n||1); };
  const CL=()=>mode=='r'&&gv?NC:CROPS, mOpen=()=>rn('gg')>=NEED_M, gvNow=()=>mOpen()&&Number(REC.gv)==1?1:0, RK=()=>gv?['mg','mb']:['gg','gb'];
  // 45y (lap 4): bronze, silver and gold medals read from the records players already have (bs, gb, mb: no new field), a Medals page in the card,
  // the Sunflower look for 5 medal points, the pace of your best list as a ring on the Greenhouse top line, the night crops' pictures on the card.
  const DMED=[1000,2500,4000], GMED=[150,110,80], MMED=[170,125,90], MN=['Bronze','Silver','Gold'], MC=['#C98A5A','#CFC8B5','#E2B93B'], SUN=5; let newMed='';
  const medOf=m=>{ if(!m)return DMED.filter(v=>rn('bs')>=v).length; const b=rn(m==2?'mb':'gb'); return b?(m==2?MMED:GMED).filter(v=>b<=v*10).length:0; }, medPts=()=>medOf(0)+medOf(1)+medOf(2), mNow=()=>mode=='r'?(gv?2:1):0;
  const nextMed=m=>{ const n=medOf(m); return n>=3?'All three medals are yours':'Next medal: '+MN[n]+(m?' in '+(m==2?MMED:GMED)[n]+' seconds or less':' at '+A.fmt(DMED[n])+' points'); };
  // 48b (lap 5): the farm cat. It moves in when 30 orders have been sold in all (read from the record `o`: no new field for that), walks to the plant that
  // needs you most (a dry one first, then a ripe one), hops at a sale and sleeps in a pause. It changes no rule and no number. `ct` (0 | 1) is its switch on the Medals page.
  const CAT_NEED=30, HX=21, HY=160, catOpen=()=>rn('o')>=CAT_NEED, catNow=()=>catOpen()&&REC.ct!==0; let cat=null, catNew=false;
  const SK=[{k:'plain',n:'Plain Beds',need:0},{k:'log',n:'Log Border',need:1500},{k:'stone',n:'Stone Edge',need:3000},{k:'gold',n:'Gold Star',need:5000},{k:'glass',n:'Glass Frame',need:3,m:1},{k:'moon',n:'Moonstone',need:M_LOOK,m:2},{k:'sun',n:'Sunflower',need:SUN,m:3}];   // m: earned by finished Greenhouse lists (gg), not by best score   // bed looks, earned by best score
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&has(s)?s.k:'plain'; }, has=s=>s.m==3?medPts()>=s.need:s.m==2?rn('mg')>=s.need:s.m?rn('gg')>=s.need:rn('bs')>=s.need;
  const say=(txt,tt)=>{ banner={t:tt||1.3,txt}; }, later=(txt,tt)=>{ if(bq.some(b=>b[0]==txt)||(banner&&banner.txt==txt))return; bq.push([txt,tt]); if(bq.length>8)bq.shift(); };   // 48b: holds eight (it dropped the oldest after three) and never takes the same words twice
  const pop=(x,y,txt,col)=>{ pops.push({x,y,txt,col:col||'#FBF7EE',life:1}); if(pops.length>8)pops.shift(); };
  const burst=(x,y,col,n)=>{ if(A.lowFx)return; for(let i=0;i<(n||10);i++){ const a=Math.random()*TAU, v=40+Math.random()*110; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:.55,c:col}); } if(parts.length>90)parts.splice(0,parts.length-90); };
  // the best score and the look it earns are written the moment the score goes up
  const bank=()=>{ if(A.immortal)return; const old=rn('bs'); if(score<=old)return; const md0=medOf(0), mp0=medPts(); if(best0>0&&score>best0&&!saidBest){ saidBest=true; later('NEW BEST DAY: your old best was '+A.fmt(best0),1.5); }
    REC.bs=score; const ne=SK.filter(s=>!s.m&&s.need>old&&s.need<=score).pop(); if(ne){ REC.pk=ne.k; newSk=ne.n; later('NEW LOOK: '+ne.n.toUpperCase(),1.7); A.tone(784,.09,'square',.05,.05); A.tone(1047,.12,'square',.05,.15); }
    const md1=medOf(0); if(md1>md0){ newMed=MN[md1-1]; later(MN[md1-1].toUpperCase()+' MEDAL: '+A.fmt(DMED[md1-1])+' POINTS',1.7); A.tone(659,.08,'triangle',.05,.02); A.tone(988,.14,'triangle',.05,.12); if(mp0<SUN&&medPts()>=SUN){ REC.pk='sun'; newSk='Sunflower'; later('NEW LOOK: SUNFLOWER',1.7); } } saveRec(); };
  // ---- rules (the old lines: same crops, times, points and orders) ----
  const slotOf = i => orders ? orders.find(o => o.s === i) : null, freeS = () => [0,1,2].find(i => !orders.some(o => o.s === i));
  const fixS = () => { const seen = {}; orders.forEach(o => { if (!(o.s === 0 || o.s === 1 || o.s === 2) || seen[o.s]) o.s = -1; else seen[o.s] = 1; }); orders.forEach(o => { if (o.s < 0) { const f = freeS(); o.s = f == null ? -1 : f; } }); };   // 44h: every order has its own place (0 to 2) and keeps it
  const addOrder = () => { const L = CL(), big = mode == 'r' && gv, n = big ? 3 : 2 + Math.floor(Math.random()*2), need = {}; for (let i = 0; i < n; i++) { const cr = L[Math.floor(Math.random()*L.length)]; need[cr.k] = (need[cr.k]||0) + 1; } const f = freeS(); orders.push({need, t:ORD_T(), s:f == null ? -1 : f}); };
  const reset = () => { plots = Array.from({length:12}, () => ({c:null, g:0, water:0, wilt:0})); orders = []; score = 0; timeLeft = dayLen(); for (const k in inv) inv[k] = 0; sold = 0; picked = 0; wilted = 0; paused = false; if (mode == 'r') { gT = 0; gDone = 0; gNew = false; addOrder(); addOrder(); addOrder(); return; } addOrder(); addOrder(); api.score(0); };
  const can = o => Object.keys(o.need).every(k => (inv[k]||0) >= o.need[k]);
  const pay = o => { let pts = 0; for (const k in o.need) pts += o.need[k] * CKA(k).pts; return Math.round(pts * 2 * (1 + .1*A.U('market'))); };
  const start = () => { if (helpOpen || overT > 0 || quiz) return false; if (resumed) resumed = false; else reset(); st = 'play'; paused = false; if (mode == 'c') badSnap = null; banner = null; bq.length = 0; pops = []; parts = []; flies = []; newSk = ''; newMed = ''; catNew = false; saidBest = false; best0 = rn('bs'); warned = timeLeft <= 10 ? 2 : timeLeft <= 30 ? 1 : 0; if (medOf(mNow()) < 3) later(nextMed(mNow()).toUpperCase(), 1.8); A.sfx('blip'); return true; };
  // ---- 42h: pause. The clock, the plants and the orders all wait; the press that goes on is never a tap on the garden. ----
  const pause = () => { if (st != 'play' || paused || quiz) return; paused = true; padT = .35; hov = -1; A.tone(330,.05,'triangle',.04); };
  const resume = () => { if (!paused) return; paused = false; padT = .2; A.tone(440,.05,'triangle',.04); };
  const onBlur = () => pause(), onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  // ---- 42h: the Greenhouse. 10 orders against a stopwatch. Nothing wilts, no order leaves, one watering waters the whole row.
  // It never calls the arcade score, gives no tickets, touches no stat and is never a saved game. Fixed speeds (no difficulty, no upgrades) so times compare. ----
  const swap = m => { if (st == 'play' || resumed || helpOpen || quiz || (m == 'r' && !rOpen())) return false; mode = m; gv = m == 'r' ? gvNow() : 0; seed = 0; st = 'ready'; plots = null; orders = null; for (const k in inv) inv[k] = 0; newSk = ''; newMed = ''; catNew = false; A.sfx('blip'); return true; };
  const rFinish = () => { st = 'over'; overT = .7; paused = false; banner = null; bq.length = 0; A.sfx('win'); if (A.immortal) return; const K = RK(), was = rn(K[0]), tn = Math.max(1, Math.round(gT*10)), md0 = medOf(mNow()), mp0 = medPts(); inc(K[0]); gNew = !rn(K[1]) || tn < rn(K[1]); if (gNew) REC[K[1]] = tn;
    const ne = SK.find(s => s.m == (gv ? 2 : 1) && was < s.need && rn(K[0]) >= s.need); if (ne) { REC.pk = ne.k; newSk = ne.n; } const md1 = medOf(mNow()); newMed = md1 > md0 ? MN[md1-1] : ''; if (mp0 < SUN && medPts() >= SUN) { REC.pk = 'sun'; newSk = 'Sunflower'; } if (newMed) { A.tone(659,.08,'triangle',.05,.3); A.tone(988,.14,'triangle',.05,.4); } saveRec(); };
  const rSell = o => { const x = 10 + o.s*155 + 74; for (const k in o.need) inv[k] -= o.need[k]; orders.splice(orders.indexOf(o), 1); gDone++; sold++; if (cat) cat.hop = .35; A.sfx('win'); pop(x, 96, gDone+' of '+GN, '#F6E3A1'); burst(x, 90, '#E2B93B', 16);
    if (gDone >= GN) { rFinish(); return; } fixS(); while (orders.length < Math.min(3, GN - gDone)) addOrder(); };
  const simR = dt => { gT += dt; plots.forEach((p, i) => { if (!p.c || p.g >= 1 || p.water <= 0) return; p.g += dt / p.c.grow; p.water -= dt / 7; if (p.g >= 1) { A.tone(880,.05,'triangle',.035); burst(PX(i) + 50, PY(i) + 46, p.c.col, 7); } }); };
  const sell = (o) => { const pts = pay(o), x = 10 + o.s*155 + 74; for (const k in o.need) inv[k] -= o.need[k]; score += pts; api.score(score); orders.splice(orders.indexOf(o), 1); fixS(); A.sfx('win'); pop(x, 96, '+'+pts, '#F6E3A1'); burst(x, 90, '#E2B93B', 16); stat(api,'farmOrders',1,'add'); sold++;
    if (!A.immortal) { const c0 = catOpen(); inc('o'); upR('bp', pts); upR('bo', sold); if (!c0 && catOpen()) { catNew = true; later('THE FARM CAT HAS MOVED IN', 1.8); A.tone(523,.08,'triangle',.05,.05); A.tone(784,.12,'triangle',.05,.16); } } if (cat) cat.hop = .35; bank(); if (!A.immortal) saveRec(); if (orders.length < 3) addOrder(); };   /* 19b: a sold order is replaced right away */
  const lacking = o => { for (const k in o.need) { const d = o.need[k] - (inv[k]||0); if (d > 0) return 'Need '+d+' more '+CKA(k).n.toLowerCase(); } return ''; };
  const actOrder = (i) => { const o = slotOf(i); if (!o) return; if (can(o)) (mode == 'r' ? rSell : sell)(o); else { nudge = {i, t:.35}; A.tone(180,.07,'triangle',.05); pop(10 + i*155 + 74, 150, lacking(o), '#F6C7B8'); } };
  const actPlot = (i) => { const p = plots[i], X = PX(i) + 50, Y = PY(i);
    if (!p.c) { p.c = CL()[seed]; p.g = 0; p.water = 1; p.wilt = 0; A.tone(400,.05,'triangle',.04); burst(X, Y + 78, '#8A5A33', 6); }
    else if (p.g >= 1) { const cr = p.c; inv[cr.k] = (inv[cr.k]||0) + 1; if (mode == 'c') { score += 5; api.score(score); pop(X, Y + 24, '+5'); } if (!A.lowFx) flies.push({k:cr.k, x0:X, y0:Y + 48, x1:CL().indexOf(cr)*w/7 + w/14, y1:h - 30, t:0}); burst(X, Y + 48, cr.col, 8); p.c = null; A.sfx('coin'); picked++; if (mode == 'c') { if (!A.immortal) inc('cp'); bank(); if (!A.immortal) saveRec(); } }
    else if (mode == 'r') { const r0 = i - i % 4; A.tone(p.water <= 0 ? 760 : 700,.04,'sine',.04); for (let k = r0; k < r0 + 4; k++) { const q2 = plots[k]; if (q2.c && q2.g < 1) { q2.water = 1; burst(PX(k) + 50, PY(k) + 60, '#7DBCD6', 5); } } }
    else { const dry = p.water <= 0; p.water = 1; A.tone(dry ? 760 : 700,.04,'sine',.04); burst(X, Y + 60, '#7DBCD6', dry ? 9 : 5); } };
  const tap = q => {
    if (q.y > h - 60) { const i = Math.floor(q.x / (w/7)); if (i >= 0 && i < 5) { seed = i; A.sfx('blip'); } return; }
    if (q.y < 140) { actOrder(Math.floor((q.x - 10) / 155)); return; }
    const i = plots.findIndex((p, k) => q.x > PX(k) && q.x < PX(k) + 100 && q.y > PY(k) && q.y < PY(k) + 100); if (i < 0) return; cur = {z:'p', i}; actPlot(i); };
  const finish = () => { quiz = false; st = 'over'; overT = .7; banner = null; bq.length = 0; A.sfx('win'); stat(api,'farmBest',score,'max'); if (!A.immortal) { inc('g'); upR('bo', sold); } bank(); if (!A.immortal) saveRec(); api.over(score); };
  const sim = dt => { if (mode == 'r') { simR(dt); return; } timeLeft -= dt;
    plots.forEach((p, i) => { if (!p.c) return; if (p.g < 1) { if (p.water > 0) { p.g += dt / p.c.grow * A.D(1.3, 1, .85) * (1 + .1*A.U('soil')); p.water -= dt / (A.D(9, 7, 5)); if (p.g >= 1) { A.tone(880,.05,'triangle',.035); burst(PX(i) + 50, PY(i) + 46, p.c.col, 7); } } else { p.wilt += dt; if (p.wilt > WILT()) { p.c = null; A.sfx('bad'); wilted++; pop(PX(i) + 50, PY(i) + 44, 'Wilted', '#F6C7B8'); burst(PX(i) + 50, PY(i) + 60, '#B8A060', 8); } } } else { p.wilt += dt * .5; if (p.wilt > 18) { p.c = null; wilted++; pop(PX(i) + 50, PY(i) + 44, 'Too late', '#F6C7B8'); } } });
    let lost = 0; orders.forEach((o, i) => { o.t -= dt; if (o.t <= 0) { lost++; pop(10 + Math.max(0, o.s)*155 + 74, 150, 'Order left', '#F6C7B8'); } }); if (lost) { orders = orders.filter(o => o.t > 0); fixS(); A.sfx('bad'); }
    if (orders.length < 3 && Math.random() < dt / 3.5) addOrder(); if (!orders.length) addOrder();   /* 19b: the order board fills in about 3.5 s per empty slot (was 9 s) */
    if (warned < 1 && timeLeft <= 30 && timeLeft > 10) { warned = 1; say('30 SECONDS OF DAYLIGHT LEFT', 1.4); } if (warned < 2 && timeLeft <= 10 && timeLeft > 0) { warned = 2; say('10 SECONDS: SELL WHAT YOU CAN', 1.4); A.tone(520,.08,'square',.04); }
    if (timeLeft <= 0) { timeLeft = 0; quiz = learn2(host, api, 'SUNSET! ANSWER FOR 20 MORE SECONDS OF DAYLIGHT', () => { quiz = false; timeLeft = 20; warned = 1; }, finish); } };
  // ---- input: fingers and the mouse tap; arrows or W A S D move a frame, Space or Enter is a tap on it, 1 to 5 pick a seed ----
  const pos=e=>{ const b=c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height}; };
  const pd=e=>{ if(helpOpen)return; const o=pos(e); kb=false; if(st!='play'){ if(inB(o,hb())){ openHelp(mode=='r'?1:0,1); return; } if(showMB()&&inB(o,MB)){ if(mode=='r')swap('c'); else if(rOpen())swap('r'); else openHelp(1,1); return; } start(); return; } if(quiz)return;
    if(paused){ if(padT<=0)resume(); return; } if(padT>0)return; if(Math.abs(o.x-PB.x)<=22&&o.y<=38){ pause(); return; } tap(o); };
  const pm=e=>{ if(e.pointerType!='mouse'||st!='play'||paused||!plots){ hov=-1; return; } const o=pos(e); hov=plots.findIndex((p,k)=>o.x>PX(k)&&o.x<PX(k)+100&&o.y>PY(k)&&o.y<PY(k)+100); }, pl=()=>{ hov=-1; };
  c.addEventListener('pointerdown',pd); c.addEventListener('pointermove',pm); c.addEventListener('pointerleave',pl);
  const move=(dx,dy)=>{ kb=true; if(cur.z=='b'){ if(dy>0)cur={z:'o',i:0}; return; }   // 48b: up from an order is the pause button, so the keyboard can pause too
    if(cur.z=='o'){ if(dx)cur.i=clamp(cur.i+dx,0,2); else if(dy>0)cur={z:'p',i:Math.min(3,Math.round(cur.i*1.5))}; else if(dy<0)cur={z:'b',i:0}; return; }
    const cx=cur.i%4, cy=Math.floor(cur.i/4); if(dy<0&&cy==0){ cur={z:'o',i:Math.min(2,Math.floor(cx*3/4))}; return; } cur.i=clamp(cy+dy,0,2)*4+clamp(cx+dx,0,3); };
  const DIRS={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
  const offK = A.keys(e => { if (e.type != 'keydown' || helpOpen || quiz || e.ctrlKey || e.metaKey || e.altKey) return false; const k = String(e.key).toLowerCase();
    if (k == 'h') { if (st == 'play' && !paused) return false; if (!e.repeat) openHelp(mode == 'r' ? 1 : 0); return; }   // 44h: H opens the card on every screen that is not a running day
    if (st == 'play' && paused) { if (k == ' ' || k == 'enter' || DIRS[k]) { if (!e.repeat && padT <= 0) resume(); return; } return false; }
    if (k == ' ' || k == 'enter') { if (e.repeat) return; if (st != 'play') { start(); return; } kb = true; if (cur.z == 'b') pause(); else if (cur.z == 'o') actOrder(cur.i); else actPlot(cur.i); return; }
    if (st != 'play') return false; const n = +e.key; if (n >= 1 && n <= 5) { seed = n - 1; A.sfx('blip'); return; }
    const d = DIRS[k]; if (d) { move(d[0], d[1]); return; } return false; });
  // ---- drawing ----
  const ol=(q,lw)=>{ q.lineWidth=lw||2.5; q.strokeStyle=INK; q.lineJoin='round'; q.lineCap='round'; };
  const crop=(q,k,x,y,s)=>{ q.save(); q.translate(x,y); q.scale(s,s); ol(q,2.5/Math.sqrt(s));
    if(k=='carrot'){ q.fillStyle='#5E9E5A'; for(const a of [-.6,.6,0]){ q.beginPath(); q.ellipse(Math.sin(a)*7,-13-Math.cos(a)*5,3.5,8,a,0,TAU); q.fill(); q.stroke(); }
      q.fillStyle='#E08A3C'; q.beginPath(); q.moveTo(-9,-9); q.quadraticCurveTo(0,-14,9,-9); q.quadraticCurveTo(6,10,0,19); q.quadraticCurveTo(-6,10,-9,-9); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(-5,-2); q.lineTo(-1,-1); q.moveTo(1,6); q.lineTo(4,5); q.stroke(); }
    else if(k=='corn'){ q.fillStyle='#E9C349'; q.beginPath(); q.ellipse(0,-2,8,16,0,0,TAU); q.fill(); q.stroke(); q.save(); q.lineWidth*=.45; q.beginPath(); for(const yy of [-10,-4,2]){ q.moveTo(-7,yy); q.lineTo(7,yy); } q.moveTo(0,-17); q.lineTo(0,6); q.stroke(); q.restore();
      q.fillStyle='#7FAF5B'; for(const sx of [-1,1]){ q.beginPath(); q.moveTo(0,18); q.quadraticCurveTo(sx*18,10,sx*10,-8); q.quadraticCurveTo(sx*5,6,0,18); q.closePath(); q.fill(); q.stroke(); } }
    else if(k=='tomato'){ q.fillStyle='#D4553F'; q.beginPath(); q.ellipse(0,2,15,13.5,0,0,TAU); q.fill(); q.stroke(); q.fillStyle='rgba(255,255,255,.4)'; q.beginPath(); q.ellipse(-7,0,2.5,4.5,.5,0,TAU); q.fill();
      q.fillStyle='#5E9E5A'; q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, r=i%2?3.5:10; q.lineTo(Math.cos(a)*r,-10+Math.sin(a)*r*.6); } q.closePath(); q.fill(); q.stroke(); }
    else if(k=='pumpkin'){ q.fillStyle='#8A6A3B'; rr(q,-3,-18,6,9,2); q.fill(); q.stroke(); q.fillStyle='#E3922E'; q.beginPath(); q.ellipse(0,3,18,13.5,0,0,TAU); q.fill(); q.stroke(); q.save(); q.lineWidth*=.7; q.beginPath(); q.ellipse(0,3,8,13.5,0,0,TAU); q.stroke(); q.restore(); }
    else if(k=='beet'){ q.fillStyle='#5E9E5A'; for(const a of [-.55,.55]){ q.beginPath(); q.ellipse(Math.sin(a)*9,-12,4.5,9,a,0,TAU); q.fill(); q.stroke(); } q.save(); q.strokeStyle='#A8456B'; q.lineWidth*=.6; q.beginPath(); q.moveTo(-4,-8); q.lineTo(-6,-17); q.moveTo(4,-8); q.lineTo(6,-17); q.stroke(); q.restore();
      q.fillStyle='#A8456B'; q.beginPath(); q.moveTo(-13,0); q.bezierCurveTo(-13,-12,13,-12,13,0); q.bezierCurveTo(13,9,4,12,0,20); q.bezierCurveTo(-4,12,-13,9,-13,0); q.closePath(); q.fill(); q.stroke(); q.save(); q.lineWidth*=.5; q.beginPath(); q.arc(0,0,7,.3,2.2); q.stroke(); q.restore(); }
    else if(k=='peas'){ q.save(); q.rotate(-.5); q.fillStyle='#7FAF5B'; q.beginPath(); q.moveTo(-19,0); q.bezierCurveTo(-10,-11,10,-11,19,0); q.bezierCurveTo(10,11,-10,11,-19,0); q.closePath(); q.fill(); q.stroke(); q.fillStyle='#B5D987'; q.lineWidth*=.7; for(const xx of [-9,0,9]){ q.beginPath(); q.arc(xx,0,4.3,0,TAU); q.fill(); q.stroke(); } q.beginPath(); q.moveTo(19,0); q.quadraticCurveTo(24,-2,25,-7); q.stroke(); q.restore(); }
    else if(k=='blue'){ q.fillStyle='#5E9E5A'; q.beginPath(); q.ellipse(8,-13,8,4,-.5,0,TAU); q.fill(); q.stroke(); q.fillStyle='#5B6FA8'; for(const [a,b2] of [[-8,-2],[8,1],[-1,9]]){ q.beginPath(); q.arc(a,b2,8.5,0,TAU); q.fill(); q.stroke(); q.save(); q.lineWidth*=.55; q.beginPath(); q.moveTo(a-2.5,b2-1); q.lineTo(a,b2+1.5); q.lineTo(a+2.5,b2-1); q.stroke(); q.restore(); } }
    else if(k=='pepper'){ q.fillStyle='#5E9E5A'; rr(q,-3,-19,6,9,2); q.fill(); q.stroke(); q.fillStyle='#D4553F'; q.beginPath(); q.moveTo(-13,-8); q.bezierCurveTo(-8,-13,-3,-11,0,-9); q.bezierCurveTo(3,-11,8,-13,13,-8); q.bezierCurveTo(17,2,11,17,6,18); q.quadraticCurveTo(0,15,-6,18); q.bezierCurveTo(-11,17,-17,2,-13,-8); q.closePath(); q.fill(); q.stroke(); q.fillStyle='rgba(255,255,255,.4)'; q.beginPath(); q.ellipse(-7,0,2.2,5,.2,0,TAU); q.fill(); }
    else if(k=='egg'){ q.fillStyle='#6B4A8A'; q.beginPath(); q.moveTo(0,-11); q.bezierCurveTo(9,-11,16,4,13,12); q.bezierCurveTo(10,21,-10,21,-13,12); q.bezierCurveTo(-16,4,-9,-11,0,-11); q.closePath(); q.fill(); q.stroke(); q.fillStyle='rgba(255,255,255,.3)'; q.beginPath(); q.ellipse(-6,7,2.2,5,.3,0,TAU); q.fill();
      q.fillStyle='#5E9E5A'; q.beginPath(); q.moveTo(-9,-8); q.lineTo(-3,-12); q.lineTo(-2,-19); q.lineTo(3,-19); q.lineTo(3,-12); q.lineTo(9,-8); q.lineTo(0,-5); q.closePath(); q.fill(); q.stroke(); }
    else { q.fillStyle='#D9455F'; q.beginPath(); q.moveTo(0,18); q.bezierCurveTo(-21,4,-14,-12,0,-8); q.bezierCurveTo(14,-12,21,4,0,18); q.closePath(); q.fill(); q.stroke(); q.fillStyle='#F6E3A1'; for(const [a,b] of [[-6,-1],[5,-2],[0,5],[-4,10],[6,7]]){ q.beginPath(); q.arc(a,b,1.4,0,TAU); q.fill(); }
      q.fillStyle='#5E9E5A'; q.beginPath(); q.moveTo(-10,-9); q.lineTo(-3,-12); q.lineTo(0,-17); q.lineTo(3,-12); q.lineTo(10,-9); q.lineTo(0,-5); q.closePath(); q.fill(); q.stroke(); }
    q.restore(); };
  const drop=(q,x,y,s)=>{ q.save(); q.translate(x,y); q.scale(s,s); ol(q,2.2); q.fillStyle='#7DBCD6'; q.beginPath(); q.moveTo(0,-11); q.bezierCurveTo(10,1,8,10,0,10); q.bezierCurveTo(-8,10,-10,1,0,-11); q.closePath(); q.fill(); q.stroke(); q.restore(); };
  const star=(q,x,y,r)=>{ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, rd=i%2?r*.45:r; q.lineTo(x+Math.cos(a)*rd,y+Math.sin(a)*rd); } q.closePath(); };
  const bed=(q,X,Y,look,wet)=>{ ol(q,3); if(look=='glass'){ q.fillStyle='#BFDDE0'; rr(q,X-4,Y-4,108,108,17); q.fill(); q.stroke(); q.strokeStyle='#FBF7EE'; q.lineWidth=2; q.beginPath(); for(const [a,b2] of [[8,-1],[60,-1],[8,101],[60,101]]){ q.moveTo(X+a,Y+b2); q.lineTo(X+a+22,Y+b2); } q.stroke(); ol(q,3); }
    if(look=='log'||look=='gold'||look=='moon'||look=='sun'){ q.fillStyle=look=='gold'?'#E2B93B':look=='moon'?'#7C93AD':look=='sun'?'#8DB26A':'#B98A55'; rr(q,X-4,Y-4,108,108,17); q.fill(); q.stroke(); if(look=='log'){ q.lineWidth=1.5; q.beginPath(); for(const a of [28,74]){ q.moveTo(X+a,Y-4); q.lineTo(X+a,Y); q.moveTo(X+a,Y+100); q.lineTo(X+a,Y+104); q.moveTo(X-4,Y+a); q.lineTo(X,Y+a); q.moveTo(X+100,Y+a); q.lineTo(X+104,Y+a); } q.stroke(); ol(q,3); } }
    q.fillStyle=wet?'#6E4A2B':'#A6764A'; rr(q,X,Y,100,100,14); q.fill(); q.stroke(); q.lineWidth=2; q.strokeStyle='rgba(43,42,38,.26)'; q.beginPath(); for(let r=1;r<4;r++){ q.moveTo(X+10,Y+r*25); q.lineTo(X+90,Y+r*25); } q.stroke();
    if(look=='stone'){ ol(q,1.8); q.fillStyle='#CFC8B5'; for(let i=0;i<4;i++) for(const [a,b] of [[14+i*24,0],[14+i*24,100],[0,14+i*24],[100,14+i*24]]){ q.beginPath(); q.ellipse(X+a,Y+b,5.5,4.5,(i*1.3+a)%3,0,TAU); q.fill(); q.stroke(); } }
    if(look=='gold'){ ol(q,1.8); q.fillStyle='#F6E3A1'; star(q,X+14,Y+14,8); q.fill(); q.stroke(); }
    if(look=='sun'){ ol(q,1.5); for(const [a,b2] of [[14,14],[86,86]]){ q.fillStyle='#F2C14E'; for(let i=0;i<8;i++){ const an=i*TAU/8; q.beginPath(); q.ellipse(X+a+Math.cos(an)*6.5,Y+b2+Math.sin(an)*6.5,3.8,2.5,an,0,TAU); q.fill(); q.stroke(); } q.fillStyle='#8A5A33'; q.beginPath(); q.arc(X+a,Y+b2,4.4,0,TAU); q.fill(); q.stroke(); } }
    if(look=='moon'){ ol(q,1.8); q.fillStyle='#F3EBD2'; q.beginPath(); q.arc(X+14,Y+14,8,.6,TAU-1.2); q.quadraticCurveTo(X+13,Y+14,X+14+Math.cos(.6)*8,Y+14+Math.sin(.6)*8); q.closePath(); q.fill(); q.stroke(); q.fillStyle='#F6E3A1'; for(const [a,b2] of [[86,12],[12,88],[88,88]]){ q.beginPath(); q.arc(X+a,Y+b2,2.6,0,TAU); q.fill(); q.stroke(); } } };
  const plant=(q,p,X,Y,tt)=>{ const s=clamp(p.g,.15,1), wl=p.wilt/WILT(), dry=p.water<=0, col=wl>.5?'#B8A060':(wl>.02||dry)?'#8CA85A':'#4F9A57', top=Y+78-40*s; q.lineCap='round';
    q.strokeStyle=INK; q.lineWidth=7; q.beginPath(); q.moveTo(X+50,Y+80); q.lineTo(X+50,top); q.stroke(); q.strokeStyle=col; q.lineWidth=3.5; q.stroke();
    ol(q,2.2); q.fillStyle=col; for(const sx of [-1,1]){ q.beginPath(); q.ellipse(X+50+sx*(7+6*s),top+(sx>0?4:0)+(dry?4:0),8*s+3,4*s+2.5,sx*(dry?.9:.5),0,TAU); q.fill(); q.stroke(); }
    if(p.g>=.55) crop(q,p.c.k,X+50,top-6,.42);
    ol(q,2); q.fillStyle='#3A2A1C'; rr(q,X+10,Y+86,80,8,4); q.fill(); q.stroke(); q.fillStyle='#F2C14E'; rr(q,X+11.5,Y+87.5,Math.max(4,77*clamp(p.g,0,1)),5,2.5); q.fill();
    if(dry&&(wl<.5||Math.sin(tt*14)>-.3)){ drop(q,X+80,Y+22,Math.sin(tt*8)>0?1:.88); q.fillStyle=INK; q.font='800 12px '+A.font; q.textAlign='center'; q.fillText('!',X+80,Y+28); } };
  const paint=(gh)=>{ const dpr=window.devicePixelRatio||1, cv=document.createElement('canvas'); const N=gh==2; if(N)bgN=cv; else if(gh)bgR=cv; else bgP=cv; cv.width=w*dpr; cv.height=h*dpr; const q=cv.getContext('2d'); q.scale(dpr,dpr);
    q.fillStyle=N?'#3E5A60':gh?'#C5DCCB':'#9CCB8B'; q.fillRect(0,0,w,h); let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    if(gh){ // glass panes behind the beds, a stone floor line, and a water pipe with four nozzles over every row
      q.fillStyle=N?'#2F4560':'#D9ECEA'; q.fillRect(0,138,w,360);
      if(N){ q.fillStyle='#F6E3A1'; for(let i=0;i<46;i++){ const x=6+rnd()*(w-12), y=142+rnd()*350, r=rnd()<.25?1.9:1.1; q.beginPath(); q.arc(x,y,r,0,TAU); q.fill(); } ol(q,2.5); q.fillStyle='#F3EBD2'; q.beginPath(); q.arc(64,149,8.5,0,TAU); q.fill(); q.stroke(); q.fillStyle='rgba(43,42,38,.16)'; q.beginPath(); q.arc(61.5,147,2.4,0,TAU); q.arc(67,152,1.6,0,TAU); q.fill(); }
      q.strokeStyle=N?'rgba(251,247,238,.28)':'rgba(251,247,238,.9)'; q.lineWidth=3; q.lineCap='round'; q.beginPath(); for(let i=0;i<4;i++) for(let r=0;r<3;r++){ const x=14+i*112+(r%2)*30, y=178+r*110; q.moveTo(x+30,y); q.lineTo(x+10,y+34); q.moveTo(x+44,y+4); q.lineTo(x+32,y+24); } q.stroke();
      q.strokeStyle=N?'rgba(20,24,32,.75)':'rgba(43,42,38,.55)'; q.lineWidth=2; q.beginPath(); for(let i=1;i<4;i++){ q.moveTo(13+i*112,140); q.lineTo(13+i*112,496); } for(const y of [274,384]){ q.moveTo(2,y+1); q.lineTo(w-2,y+1); } q.stroke();
      for(const y of [158,268,378]){ ol(q,2.5); q.fillStyle='#8FA3A8'; rr(q,6,y,w-12,7,3.5); q.fill(); q.stroke(); for(let i=0;i<4;i++){ q.fillStyle='#6E8388'; rr(q,PX(i)+45,y+5,10,6,2); q.fill(); q.stroke(); } } }
    else {
    q.strokeStyle='#6FA86A'; q.lineWidth=2; q.lineCap='round'; for(let i=0;i<70;i++){ const x=rnd()*w, y=142+rnd()*350; q.beginPath(); q.moveTo(x-3,y); q.lineTo(x-4,y-5); q.moveTo(x,y); q.lineTo(x,y-7); q.moveTo(x+3,y); q.lineTo(x+4,y-5); q.stroke(); }
    for(let i=0;i<9;i++){ const x=8+rnd()*(w-16), y=146+rnd()*16; q.fillStyle=i%2?'#F6E3A1':'#F3EBD2'; q.strokeStyle=INK; q.lineWidth=1.2; q.beginPath(); q.arc(x,y,2.6,0,TAU); q.fill(); q.stroke(); } }
    q.fillStyle='#015640'; q.fillRect(0,0,w,34); ol(q,3); q.beginPath(); q.moveTo(0,34); q.lineTo(w,34); q.stroke();
    for(const x of [22,w-30]){ q.fillStyle='#8A6A3B'; q.fillRect(x,120,8,24); q.strokeRect(x,120,8,24); }   // the order board on two posts
    q.fillStyle='#B98A55'; rr(q,3,36,w-6,100,10); q.fill(); q.stroke(); q.lineWidth=1.5; q.strokeStyle='rgba(43,42,38,.3)'; q.beginPath(); for(const y of [69,103]){ q.moveTo(8,y); q.lineTo(w-8,y); } q.stroke();
    ol(q,3); q.fillStyle='#B98A55'; q.fillRect(0,497,w,63); q.beginPath(); q.moveTo(0,497); q.lineTo(w,497); q.stroke(); q.lineWidth=1.5; q.strokeStyle='rgba(43,42,38,.3)'; q.beginPath(); q.moveTo(0,528); q.lineTo(w,528); q.stroke();
    ol(q,4); q.strokeRect(0,0,w,h); };
  // ---- 48b: the farm cat ----
  const catWant=()=>{ if(!plots||st!='play')return -1; let b=-1, bv=-1; plots.forEach((p,i)=>{ if(p.c&&p.g<1&&p.water<=0&&p.wilt>bv){ bv=p.wilt; b=i; } }); if(b>=0)return b; plots.forEach((p,i)=>{ if(p.c&&p.g>=1&&p.wilt>bv){ bv=p.wilt; b=i; } }); return b; };
  const catBusy=i=>{ const p=plots&&plots[i]; return !!(p&&p.c&&(p.g>=1||p.water<=0)); };
  const catStep=dt=>{ if(!catNow()){ cat=null; return; } if(!cat)cat={x:HX,y:HY,i:-1,sit:9,hop:0,dir:1,mv:false,ph:0}; if(cat.hop>0)cat.hop-=dt; if(st=='play'&&(paused||quiz))return;
    if(st!='play')cat.i=-1; else { const wn=catWant(); if(wn!=cat.i&&(cat.i<0?(wn>=0&&(cat.sit>=.4||cat.mv)):(!catBusy(cat.i)?(wn>=0||cat.sit>=1.5):cat.sit>=.7)))cat.i=wn; }
    const tx=cat.i<0?HX:PX(cat.i)+17, ty=cat.i<0?HY:PY(cat.i)+26, dx=tx-cat.x, dy=ty-cat.y, d=Math.hypot(dx,dy);
    if(d>1){ const stp=A.lowFx?d:Math.min(d,200*dt); cat.x+=dx/d*stp; cat.y+=dy/d*stp; if(Math.abs(dx)>2)cat.dir=dx>0?1:-1; cat.mv=stp<d; cat.sit=0; cat.ph+=dt*16; } else { cat.x=tx; cat.y=ty; cat.mv=false; cat.sit+=dt; } };
  // pose 0 sits (eyes: 1 open, 0 shut), 1 walks (ph swings the legs), 2 sleeps curled up. (x, y) is the ground under its feet.
  const catArt=(q,x,y,s,pose,eyes,dir,ph)=>{ const C='#D9914A', C2='#B5692E', CR='#F3EBD2'; q.save(); q.translate(x,y); q.scale(s*(dir<0?-1:1),s); q.lineJoin='round'; q.lineCap='round';
    const line2=(f,wd)=>{ q.strokeStyle=INK; q.lineWidth=wd+3.2; q.beginPath(); f(); q.stroke(); q.strokeStyle=C; q.lineWidth=wd; q.stroke(); };
    const ears=(cx,cy)=>{ ol(q,2); q.fillStyle=C; for(const sx of [-1,1]){ q.beginPath(); q.moveTo(cx+sx*8.4,cy-2); q.lineTo(cx+sx*7.2,cy-11.5); q.lineTo(cx+sx*1.6,cy-5.5); q.closePath(); q.fill(); q.stroke(); } };
    const face=(cx,cy,open)=>{ q.strokeStyle=C2; q.lineWidth=1.5; q.beginPath(); q.moveTo(cx-2.4,cy-6.6); q.lineTo(cx-2.4,cy-4); q.moveTo(cx+2.4,cy-6.6); q.lineTo(cx+2.4,cy-4); q.stroke(); q.fillStyle=INK; q.strokeStyle=INK; q.lineWidth=1.4;
      for(const sx of [-1,1]){ q.beginPath(); if(open){ q.arc(cx+sx*3.7,cy-.4,1.55,0,TAU); q.fill(); } else { q.arc(cx+sx*3.7,cy-1.2,1.9,.25,Math.PI-.25); q.stroke(); } } q.fillStyle='#C8553D'; q.beginPath(); q.moveTo(cx-1.5,cy+1.8); q.lineTo(cx+1.5,cy+1.8); q.lineTo(cx,cy+3.6); q.closePath(); q.fill(); };
    q.fillStyle='rgba(43,42,38,.2)'; q.beginPath(); q.ellipse(0,0,pose==0?11:14,2.6,0,0,TAU); q.fill();
    if(pose==1){ line2(()=>{ q.moveTo(-11,-11); q.quadraticCurveTo(-18,-13,-17,-22); },2.6); const sw=Math.sin(ph)*3; line2(()=>{ q.moveTo(-7,-7); q.lineTo(-7+sw,-1.5); q.moveTo(7,-7); q.lineTo(7-sw,-1.5); },2.4); line2(()=>{ q.moveTo(-3,-7); q.lineTo(-3-sw,-1.5); q.moveTo(10,-7); q.lineTo(10+sw,-1.5); },2.4);
      ol(q,2); q.fillStyle=C; q.beginPath(); q.ellipse(0,-11,12.5,6.3,0,0,TAU); q.fill(); q.stroke(); q.strokeStyle=C2; q.lineWidth=1.5; q.beginPath(); for(const xx of [-5,-1,3]){ q.moveTo(xx,-16.6); q.lineTo(xx,-13.4); } q.stroke();
      ears(11,-19); ol(q,2); q.fillStyle=C; q.beginPath(); q.ellipse(11,-17,8,6.6,0,0,TAU); q.fill(); q.stroke(); face(12.5,-17,1); }
    else if(pose==2){ ol(q,2); q.fillStyle=C; q.beginPath(); q.ellipse(1,-7,14,7.2,0,0,TAU); q.fill(); q.stroke(); q.strokeStyle=C2; q.lineWidth=1.5; q.beginPath(); for(const xx of [3,7,11]){ q.moveTo(xx,-13.6); q.lineTo(xx,-10.6); } q.stroke();
      ears(-7,-10); ol(q,2); q.fillStyle=C; q.beginPath(); q.ellipse(-7,-7.5,8,6.4,0,0,TAU); q.fill(); q.stroke(); face(-7,-7.5,0); line2(()=>{ q.moveTo(13,-5); q.quadraticCurveTo(9,1.5,-3,-1.2); },2.6); }
    else { line2(()=>{ q.moveTo(7,-3.5); q.quadraticCurveTo(17.5,-3,14.5,-13); },2.6); ol(q,2); q.fillStyle=C; q.beginPath(); q.ellipse(0,-8.5,9.2,9,0,0,TAU); q.fill(); q.stroke(); q.fillStyle=CR; q.beginPath(); q.ellipse(0,-7,4.2,5.4,0,0,TAU); q.fill();
      ears(0,-20); ol(q,2); q.fillStyle=C; q.beginPath(); q.ellipse(0,-19.5,9.6,7.6,0,0,TAU); q.fill(); q.stroke(); face(0,-19.5,eyes); ol(q,1.6); q.fillStyle=CR; for(const sx of [-1,1]){ q.beginPath(); q.ellipse(sx*3.6,-1.8,3,2.1,0,0,TAU); q.fill(); q.stroke(); } }
    q.restore(); };
  const catDraw=()=>{ if(!cat)return; const lo=!!A.lowFx, hp=cat.hop>0&&!lo?Math.sin(clamp(cat.hop/.35,0,1)*Math.PI)*7:0, zz=st=='play'&&paused; catArt(g,cat.x,cat.y-hp,1.15,zz?2:cat.mv?1:0,st=='over'?0:(cat.hop>0||(t%4.2)<.16)?0:1,cat.dir,cat.ph); };
  const medal=(q,x,y,r,tier,on)=>{ ol(q,Math.max(1.6,r*.17)); q.fillStyle=on?'#C8553D':'#B9B4A4'; q.beginPath(); q.moveTo(x-r*.62,y-r*.5); q.lineTo(x-r*.98,y-r*1.75); q.lineTo(x-r*.22,y-r*1.75); q.lineTo(x,y-r*1.15); q.lineTo(x+r*.22,y-r*1.75); q.lineTo(x+r*.98,y-r*1.75); q.lineTo(x+r*.62,y-r*.5); q.closePath(); q.fill(); q.stroke();
    q.fillStyle=on?MC[tier]:'#D9D4C2'; q.beginPath(); q.arc(x,y,r,0,TAU); q.fill(); q.stroke(); q.save(); q.lineWidth*=.55; q.strokeStyle='rgba(43,42,38,.4)'; q.beginPath(); q.arc(x,y,r*.7,0,TAU); q.stroke(); q.restore();
    if(on){ q.save(); q.lineWidth*=.7; q.beginPath(); q.moveTo(x,y+r*.42); q.lineTo(x,y-r*.1); q.stroke(); q.fillStyle='#5E9E5A'; for(const sx of [-1,1]){ q.beginPath(); q.ellipse(x+sx*r*.27,y-r*.2,r*.3,r*.17,sx*-.6,0,TAU); q.fill(); q.stroke(); } q.restore(); } };
  const medRow=()=>{ const m=mNow(), n=medOf(m); for(let i=0;i<3;i++) medal(g,w/2-50+i*50,BY+76,12,i,i<n); g.fillStyle='#fff'; g.font='600 13px '+A.font; g.textAlign='center'; A.FT(g,newMed&&st=='over'?'New medal: '+newMed+'!':nextMed(m),w/2,BY+110,w-28); };
  const lockAt=(q,x,y)=>{ ol(q,2); q.beginPath(); q.arc(x,y-4,4.5,Math.PI,0); q.stroke(); q.fillStyle='#E2B93B'; rr(q,x-7,y-4,14,11,3); q.fill(); q.stroke(); };
  const overlay=(big,lines,bare)=>{ g.fillStyle='rgba(1,86,64,.86)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.textBaseline='alphabetic'; g.fillStyle='#D5F367'; g.font='700 36px '+A.font; A.FT(g,big,w/2,h/2-84);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s2,i)=>A.FT(g,s2,w/2,h/2-48+i*24,w-28)); if(bare)return; const HB=hb();
    g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',HB.x+HB.w/2,HB.y+23);
    if(showMB()){ const lk=mode=='c'&&!rOpen(); g.fillStyle=lk?'#D9D4C2':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=3; rr(g,MB.x,MB.y,MB.w,MB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,mode=='r'?'Sprout Farm':'Greenhouse',MB.x+MB.w/2+(lk?9:0),MB.y+23); if(lk)lockAt(g,MB.x+22,MB.y+19); } medRow(); catDraw(); };
  const hint=()=>{ if(!plots)return ['','']; const T=TOUCH?'tap':'click'; if(orders.some(can))return ['An order is ready:',T+' it to sell']; if(plots.some(p=>p.c&&p.g<1&&p.water<=0))return mode=='r'?['A row is dry:',T+' a plant in it']:['A plant is dry:',T+' it to water']; if(plots.some(p=>p.c&&p.g>=1))return ['Ripe crops:',T+' to pick them']; return ['Pick a seed, then',T+' a bed to plant']; };
  const draw=()=>{ const lo=!!A.lowFx, look=skNow(), R=mode=='r'; const NG=R&&!!gv; if(NG){ if(!bgN)paint(2); } else if(R){ if(!bgR)paint(1); } else if(!bgP)paint(); g.drawImage(NG?bgN:R?bgR:bgP,0,0,w,h); g.textBaseline='alphabetic';
    // top line: points, the day with its sun, seconds
    g.textAlign='left'; g.fillStyle='#D5F367'; g.font='700 11px '+A.font; A.FT(g,R?'ORDERS':'POINTS',10,22); g.fillStyle='#FBF7EE'; g.font='700 16px '+A.font; A.FT(g,R?gDone+' of '+GN:A.fmt(score||0),R?62:58,23);
    const fr=R?clamp(gDone/GN,0,1):clamp(1-(timeLeft||0)/dayLen(),0,1), sx0=186, sx1=350; g.strokeStyle='rgba(251,247,238,.5)'; g.lineWidth=3; g.lineCap='round'; g.beginPath(); g.moveTo(sx0,17); g.lineTo(sx1,17); g.stroke();
    if(R&&st=='play'){ const bt=rn(RK()[1]); if(bt){ const gx=sx0+(sx1-sx0)*clamp(gT*10/bt,0,1); g.fillStyle='#015640'; g.strokeStyle='#D5F367'; g.lineWidth=2.5; g.beginPath(); g.arc(gx,17,5.5,0,TAU); g.fill(); g.stroke(); } }   // 45y: the pace of your best list
    const sxx=sx0+(sx1-sx0)*fr; ol(g,2); g.beginPath(); for(let i=0;i<8;i++){ const a=i*TAU/8+t*.4; g.moveTo(sxx+Math.cos(a)*10,17+Math.sin(a)*10); g.lineTo(sxx+Math.cos(a)*13,17+Math.sin(a)*13); } g.strokeStyle=NG?'rgba(0,0,0,0)':'#F2C14E'; g.stroke(); ol(g,2); g.fillStyle=NG?'#F3EBD2':fr>.8?'#E58B4A':'#F2C14E'; g.beginPath(); g.arc(sxx,17,8,0,TAU); g.fill(); g.stroke(); if(NG){ g.fillStyle='rgba(43,42,38,.2)'; g.beginPath(); g.arc(sxx-2.5,15,2.2,0,TAU); g.arc(sxx+3,19.5,1.5,0,TAU); g.fill(); }
    const low=!R&&st=='play'&&timeLeft<=15; g.textAlign='right'; g.fillStyle=low&&Math.sin(t*10)>0?'#F6A08A':'#FBF7EE'; g.font='700 16px '+A.font; A.FT(g,R?gT.toFixed(1)+' s':Math.ceil(timeLeft||0)+' s',w-10,23); g.fillStyle='#D5F367'; g.font='700 11px '+A.font; A.FT(g,R?'TIME':'DAY',R?w-76:w-58,22);
    if(st=='play'){ ol(g,2.2); g.fillStyle=paused?'#F6E3A1':'#FBF7EE'; g.beginPath(); g.arc(PB.x,PB.y,PB.r,0,TAU); g.fill(); g.stroke(); g.fillStyle=INK; g.fillRect(PB.x-5,PB.y-5.5,3.6,11); g.fillRect(PB.x+1.4,PB.y-5.5,3.6,11); }
    // the order board
    for(let i=0;i<3;i++){ const o=slotOf(i), tx=10+i*155; if(!o){ g.setLineDash([5,5]); g.strokeStyle='rgba(43,42,38,.45)'; g.lineWidth=2; rr(g,tx+2,42,144,88,10); g.stroke(); g.setLineDash([]); if(st=='play'&&!R){ g.fillStyle='rgba(43,42,38,.6)'; g.font='600 11px '+A.font; g.textAlign='center'; A.FT(g,'Next order soon',tx+74,90); } continue; }
      let x=ox.get(o); if(x==null||lo)x=x==null&&!lo?tx+26:tx; x+=(tx-x)*(lo?1:Math.min(1,.28)); if(Math.abs(x-tx)<.5)x=tx; ox.set(o,x); if(nudge.i==i&&nudge.t>0&&!lo)x+=Math.sin(nudge.t*50)*4;
      const ok=can(o), hot=!R&&o.t<=10; g.fillStyle=ok?'#eefbe8':'#fff8e8'; rr(g,x,40,148,92,10); g.fill(); ol(g,ok?3.5:2.5); if(ok)g.strokeStyle='#1F8A4C'; g.stroke();
      if(!R){ g.fillStyle='rgba(43,42,38,.18)'; rr(g,x+10,45,128,4,2); g.fill(); g.fillStyle=hot?'#C8553D':'#6FA86A'; rr(g,x+10,45,128*clamp(o.t/ORD_T(),0,1),4,2); g.fill(); }
      g.textAlign='left'; g.font='700 12px '+A.font; g.fillStyle=ok?'#1F8A4C':'#5a3a1a'; A.FT(g,ok?'SELL NOW':'ORDER',x+10,64); g.fillStyle=hot&&Math.sin(t*10)>0?'#C8553D':'#5a3a1a'; g.font='600 11px '+A.font; if(!R)A.FT(g,Math.ceil(o.t)+' s',x+(ok?77:56),64);
      g.textAlign='right'; g.fillStyle='#1F8A4C'; g.font='800 12px '+A.font; if(!R)A.FT(g,'+'+pay(o),x+140,64); let k2=0; for(const k in o.need){ const cx=x+26+k2*46, have=inv[k]||0; crop(g,k,cx,87,.62); g.textAlign='center'; g.font='700 12px '+A.font; g.fillStyle=have>=o.need[k]?'#1F8A4C':'#5a3a1a'; A.FT(g,Math.min(have,99)+'/'+o.need[k],cx,118); k2++; } }
    // the beds
    if(plots) plots.forEach((p,i)=>{ const X=PX(i), Y=PY(i); bed(g,X,Y,look,!!(p.c&&p.water>0));
      if(p.c){ if(p.g<1) plant(g,p,X,Y,t+i); else { const late=p.wilt>12; crop(g,p.c.k,X+50,Y+46,1.35+(lo?0:Math.sin(t*5+i)*.06)); g.fillStyle=late&&Math.sin(t*10)>0?'#F6C7B8':'#FBF7EE'; ol(g,2); rr(g,X+26,Y+78,48,17,8.5); g.fill(); g.stroke(); g.fillStyle=INK; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g,'PICK',X+50,Y+91); } }
      else if(st=='play'){ g.globalAlpha=.4; crop(g,CL()[seed].k,X+50,Y+44,.8); g.globalAlpha=1; g.fillStyle='rgba(251,247,238,.85)'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g,'PLANT',X+50,Y+84); }
      if(hov==i&&!kb&&st=='play'){ g.strokeStyle='rgba(251,247,238,.8)'; g.lineWidth=3; rr(g,X+3,Y+3,94,94,11); g.stroke(); } });
    if(st=='play') catDraw();
    if(NG&&!lo&&st=='play'){ for(let i=0;i<7;i++){ const fx=40+i*62+Math.sin(t*.7+i*2.1)*26, fy=160+((i*97)%300)+Math.cos(t*.9+i*1.3)*16, al=.45+.45*Math.sin(t*2.2+i*1.7); g.globalAlpha=clamp(al,0,1)*.35; g.fillStyle='#F6E3A1'; g.beginPath(); g.arc(fx,fy,6,0,TAU); g.fill(); g.globalAlpha=clamp(al,0,1); g.beginPath(); g.arc(fx,fy,2.2,0,TAU); g.fill(); } g.globalAlpha=1; }   // 44h: fireflies (Animations on only)
    if(st=='play'&&!R&&timeLeft<20){ g.fillStyle='rgba(226,120,60,'+(.2*(1-timeLeft/20)).toFixed(3)+')'; g.fillRect(2,138,w-4,358); }
    // the seed crate
    CL().forEach((cr,i)=>{ const X=i*w/7, on=seed==i; g.fillStyle=on?'#D5F367':'#F3EBD2'; rr(g,X+4,h-57,w/7-8,51,10); g.fill(); ol(g,on?3.5:2); g.stroke(); crop(g,cr.k,X+w/14-(TOUCH?0:6),h-33,.7); const n=inv[cr.k]||0;
      if(!TOUCH){ g.fillStyle='#5a3a1a'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g,String(i+1),X+w/7-14,h-12); }
      if(n>0){ g.fillStyle='#015640'; ol(g,1.8); g.beginPath(); g.arc(X+w/7-13,h-45,9,0,TAU); g.fill(); g.stroke(); g.fillStyle='#fff'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g,String(Math.min(n,99)),X+w/7-13,h-41); } });
    g.fillStyle='#F3EBD2'; rr(g,5*w/7+4,h-57,2*w/7-8,51,10); g.fill(); ol(g,2); g.stroke(); const hn=hint(); g.fillStyle='#5a3a1a'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g,hn[0],6*w/7,h-36,122); A.FT(g,hn[1],6*w/7,h-20,122);
    // the key frame, flying crops, sparks, pops, banner
    if(kb&&st=='play'){ const b=cur.z=='b'?{x:PB.x-17,y:1,w:34,h:32}:cur.z=='o'?{x:10+cur.i*155-3,y:37,w:154,h:98}:{x:PX(cur.i)-5,y:PY(cur.i)-5,w:110,h:110}; g.setLineDash([9,6]); g.lineDashOffset=lo?0:-t*18; g.strokeStyle=INK; g.lineWidth=6; rr(g,b.x,b.y,b.w,b.h,16); g.stroke(); g.strokeStyle='#F2C14E'; g.lineWidth=3; g.stroke(); g.setLineDash([]); }
    for(const f of flies){ const u=clamp(f.t/.38,0,1), e=u*u*(3-2*u); crop(g,f.k,f.x0+(f.x1-f.x0)*e,f.y0+(f.y1-f.y0)*e-Math.sin(u*Math.PI)*40,1.2-.5*u); }
    for(const p of parts){ g.globalAlpha=clamp(p.t/.3,0,1); g.fillStyle=p.c; g.strokeStyle=INK; g.lineWidth=1.2; g.beginPath(); g.arc(p.x,p.y,3,0,TAU); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const o of pops){ g.globalAlpha=clamp(o.life*2.5,0,1); g.font='800 '+(o.txt.length>6?14:19)+'px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=4; const px=clamp(o.x,70,w-70), py=o.y-(1-o.life)*26; g.strokeText(o.txt,px,py); g.fillStyle=o.col; g.fillText(o.txt,px,py); } g.globalAlpha=1;
    if(banner&&banner.t>0&&st=='play'){ g.globalAlpha=Math.min(1,banner.t*3); g.fillStyle='#F3EBD2'; ol(g,3); rr(g,40,139,400,27,13.5); g.fill(); g.stroke(); g.fillStyle=INK; g.font='800 13px '+A.font; g.textAlign='center'; A.FT(g,banner.txt,w/2,157,380); g.globalAlpha=1; }
    const P=n=>A.fmt(n)+(n==1?' point':' points');
    const TG=TOUCH?'Tap to go on':'Press Space or click to go on';
    if(st=='play'&&paused) overlay('PAUSED', R?['Orders '+gDone+' of '+GN+', '+gT.toFixed(1)+' seconds','The stopwatch waits for you',TG]:[P(score)+', '+Math.ceil(timeLeft)+' seconds of daylight left','The clock and the garden wait for you',TG], true);
    if(R){ const sec=n=>(n/10).toFixed(1)+' seconds';
      if(st=='ready') overlay(gv?'MOON GARDEN':'GREENHOUSE',['Fill '+GN+' orders as fast as you can',gv?'Five night crops, and every order asks for three':'Nothing wilts and no order leaves','Water one plant and its whole row is watered',TOUCH?'Tap to start':'Press Space or click to start']);
      if(st=='over') overlay('ALL '+GN+' SOLD!',['Your time: '+gT.toFixed(1)+' seconds',gNew?'That is your best time!':'Your best time: '+sec(rn(RK()[1])),newSk?'New look: '+newSk+'!':(gv?'Moon Garden':'Greenhouse')+' lists finished: '+rn(RK()[0]),TOUCH?'Tap to go again':'Press Space or click to go again']); return; }
    if(st=='ready') overlay(resumed?'SAVED DAY':'SPROUT FARM', resumed?[P(score)+', '+Math.ceil(timeLeft)+' seconds of daylight left','Your beds and your basket are as you left them',TOUCH?'Tap to go on':'Press Space or click to go on']:['One busy day in the garden','Plant seeds and keep them watered','Pick what is ripe and fill the orders on the board',TOUCH?'Tap to start':'Press Space or click to start']);
    if(st=='over') overlay('WHAT A DAY!',[P(score),'Orders sold '+sold+', crops picked '+picked,wilted?'Plants lost '+wilted:'No plant was lost',newSk?'New look: '+newSk+'!':catNew?'The farm cat has moved in.':'Your best day: '+A.fmt(Math.max(score,rn('bs'))),TOUCH?'Tap to farm again':'Press Space or click to farm again']); };
  // ---- How to play card ----
  const closeHelp=()=>{ helpOpen=false; kbFoc=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  // 44h: a card button the keyboard can reach (Tab walks them with a red ring, Enter or Space presses the one in the ring)
  const liv=(el,id)=>{ el.dataset.live=id; el.style.outline='none'; el.addEventListener('focus',()=>{ el.style.outline=kbFoc?'3px solid #C8553D':'none'; el.style.outlineOffset='2px'; }); el.addEventListener('blur',()=>{ el.style.outline='none'; }); return el; };
  const reopen=(pg)=>{ const kf=kbFoc, a=document.activeElement, id=a&&a.dataset?a.dataset.live:''; closeHelp(); openHelp(pg); if(kf&&id&&helpEl){ const el=helpEl.querySelector('[data-live="'+id+'"]'); if(el){ kbFoc=true; el.focus(); } } };
  const openHelp=(pg,ptr)=>{ if(helpOpen||quiz||(st=='play'&&!paused))return; helpOpen=true; helpPage=pg==2?2:pg?1:0; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='fm-card';
    if(ptr){ const t0=performance.now(); helpEl.addEventListener('click',e=>{ if(e.isTrusted&&performance.now()-t0<300){ e.stopPropagation(); e.preventDefault(); } },true); }   // 44h: the tap that opened the card is never also a press on a card button under the finger
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:10px 13px;width:460px;max-height:548px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>{ e.stopPropagation(); kbFoc=false; const a=document.activeElement; if(a&&a.dataset&&a.dataset.live)a.style.outline='none'; }; helpEl.onclick=closeHelp; const T=TOUCH?'Tap':'Click';
    const line=(hd,tx)=>{ const d=mk('div','font-size:12.5px;line-height:1.27;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const tabs=mk('div','display:flex;gap:6px;margin:0 0 6px'); ['How to play','Greenhouse','Medals'].forEach((n2,i)=>{ const on=helpPage==i, tb=mk('button','flex:1;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:14px;color:#015640;cursor:pointer',n2); tb.dataset.tab=i; tb.dataset.on=on?'1':'0'; tb.onclick=()=>{ if(!on)reopen(i); }; liv(tb,'t'+i); tabs.appendChild(tb); }); card.appendChild(tabs);
    const okBtn=()=>{ const ok=mk('button','display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='fm-ok'; ok.onclick=closeHelp; liv(ok,'ok'); card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); };
    const lookBtn=(s,now)=>{ const open=has(s), bt=mk('button','border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'); cv.width=116; cv.height=116; cv.style.cssText='width:46px;height:46px;display:block;margin:0 auto 1px'; const qx=cv.getContext('2d'); bed(qx,8,8,s.k,true); crop(qx,'tomato',58,54,1.3);
      bt.append(cv,mk('div','',open?s.n:s.m==3?medPts()+' of '+s.need+' points':s.m==2?s.need+' at night':s.m?s.need+' lists':'Score '+A.fmt(s.need))); if(open){ liv(bt,'k'+s.k); bt.onclick=()=>{ REC.pk=s.k; saveRec(); reopen(helpPage); }; } return bt; };
    const cropGrid=(Ls,id)=>{ const fg=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:5px 0 0'); fg.dataset.gp=id;
      Ls.forEach(cr=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px 4px;text-align:center'); const cv=document.createElement('canvas'); cv.width=72; cv.height=72; cv.style.cssText='width:36px;height:36px;display:block;margin:0 auto'; const qx=cv.getContext('2d'); qx.scale(2,2); crop(qx,cr.k,18,19,.8);
        d.append(cv,mk('div','font-size:11px;font-weight:700;line-height:1.1',cr.n),mk('div','font-size:10px;line-height:1.2','grows in '+cr.grow+' s'),mk('div','font-size:10px;line-height:1.2','worth '+cr.pts)); fg.appendChild(d); }); card.appendChild(fg); };
    if(helpPage==2){ const sec=k=>rn(k)?(rn(k)/10).toFixed(1)+' s':'none yet';
      line('Medals.','Bronze, silver and gold for your best day, your best Greenhouse time and your best Moon Garden time. They are read from the records you already have, so an old best counts.');
      const mg=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;margin:5px 0 6px'); mg.dataset.gp='fm-med';
      [['Best day',0,rn('bs')?A.fmt(rn('bs')):'none yet',DMED.map(v=>A.fmt(v)).join(', '),'points or more'],['Greenhouse',1,sec('gb'),GMED.join(', '),'seconds or less'],['Moon Garden',2,sec('mb'),MMED.join(', '),'seconds or less']].forEach(([n2,m,v,th,un])=>{ const n=medOf(m), d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:4px 2px'); d.dataset.med=m; d.dataset.n=n;
        const cv=document.createElement('canvas'); cv.width=240; cv.height=92; cv.style.cssText='width:120px;height:46px;display:block;margin:2px auto 1px'; const qx=cv.getContext('2d'); qx.scale(2,2); for(let i=0;i<3;i++) medal(qx,24+i*36,29,12.5,i,i<n);
        d.append(mk('div','font-size:12.5px;font-weight:700;line-height:1.15',n2),cv,mk('div','font-size:10.5px;line-height:1.2',th),mk('div','font-size:10.5px;line-height:1.2',un),mk('div','font-size:11px;font-weight:700;line-height:1.3','Your best: '+v)); mg.appendChild(d); }); card.appendChild(mg);
      line('Medal points.','Bronze is 1, silver is 2 and gold is 3. You have '+medPts()+' of 9. The Sunflower beds open at '+SUN+'.');
      line('The farm cat.','It moves in when you have sold '+CAT_NEED+' orders in Sprout Farm, counting every day (you have '+A.fmt(rn('o'))+'). It walks to the plant that needs you most: a dry one first, then a ripe one.');
      const rw=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); rw.dataset.gp='fm-sun'; rw.appendChild(lookBtn(SK.find(s=>s.m==3),skNow()));
      { const open=catOpen(), on=catNow(), bt=mk(open?'button':'div','border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;text-align:center;box-sizing:border-box;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.gp='fm-catsw'; bt.dataset.open=open?'1':'0'; bt.dataset.on=on?'1':'0';
        const cv=document.createElement('canvas'); cv.width=116; cv.height=116; cv.style.cssText='width:46px;height:46px;display:block;margin:0 auto 1px'; const qx=cv.getContext('2d'); qx.fillStyle='#9CCB8B'; rr(qx,6,6,104,104,16); qx.fill(); ol(qx,5); qx.stroke(); catArt(qx,54,98,2.9,open&&!on?2:0,1,1,0);
        bt.append(cv,mk('div','',open?(on?'Here: send home':'Away: call back'):Math.min(rn('o'),CAT_NEED)+' of '+CAT_NEED+' orders')); if(open){ liv(bt,'cat'); bt.onclick=()=>{ REC.ct=on?0:1; saveRec(); reopen(2); }; } rw.appendChild(bt); }
      card.appendChild(rw);
      card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 0','The five crops of the Moon Garden')); cropGrid(NC,'fm-ncrops');
      okBtn(); return; }
    if(helpPage==1){ const open=rOpen(), big=mk('div','font-size:13px;line-height:1.35;margin:0 0 5px');
      line('The Greenhouse.','A second game in the same garden: fill '+GN+' orders as fast as you can. A stopwatch runs instead of the day.');
      line('Calm rules.','Nothing wilts, no ripe crop is lost and no order leaves. A dry plant only waits for water.');
      line('The pipes.',T+' one growing plant and the pipe waters its whole row.');
      line('Fair times.','Every list grows at the same speed, so times compare. The ring on the top line is the pace of your best list. No points, no tickets, not saved when you leave.');
      line('The Moon Garden.','The Greenhouse at night, open after '+NEED_M+' finished lists. Five crops grow only there, every order asks for three, and it keeps its own best time.');
      card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your Greenhouse records on this device'));
      const grid=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center'); grid.dataset.gp='fm-rrec';
      [['Best time',rn('gb')?(rn('gb')/10).toFixed(1)+' s':'none yet','gb'],['Lists finished',A.fmt(rn('gg')),'gg'],['Moon best',rn('mb')?(rn('mb')/10).toFixed(1)+' s':'none yet','mb'],['Moon lists',A.fmt(rn('mg')),'mg']].forEach(([n2,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:4px 2px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.1',v),mk('div','font-size:10.5px;font-weight:600;line-height:1.1',n2)); d.firstChild.dataset.rrec=k; d.firstChild.dataset.v=rn(k); grid.appendChild(d); }); card.appendChild(grid);
      card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Day or night, and the garden bed looks earned here'));
      const rw=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); rw.dataset.gp='fm-gvs'; const gN=gvNow();
      [0,1].forEach(v=>{ const op=v==0||mOpen(), on=gN==v, bt=mk('button','border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(op?'pointer':'default')+';opacity:'+(op?1:.55)); bt.dataset.gv=v; bt.dataset.open=op?'1':'0'; bt.dataset.on=on?'1':'0';
        const cv=document.createElement('canvas'); cv.width=116; cv.height=116; cv.style.cssText='width:46px;height:46px;display:block;margin:0 auto 1px'; const qx=cv.getContext('2d'); qx.fillStyle=v?'#2F4560':'#D9ECEA'; rr(qx,6,6,104,104,16); qx.fill(); ol(qx,5); qx.stroke(); if(v){ qx.fillStyle='#F6E3A1'; for(const [a,b2] of [[24,26],[88,20],[96,74],[20,84]]){ qx.beginPath(); qx.arc(a,b2,3,0,TAU); qx.fill(); } } crop(qx,v?'egg':'tomato',58,60,1.7);
        bt.append(cv,mk('div','',v?(op?'Moon Garden':NEED_M+' lists'):'By day')); if(op){ liv(bt,'g'+v); bt.onclick=()=>{ REC.gv=v; saveRec(); if(mode=='r'&&st!='play'&&gv!=v){ gv=v; st='ready'; plots=null; orders=null; seed=0; for(const k in inv)inv[k]=0; newSk=''; } reopen(1); }; } rw.appendChild(bt); });
      SK.filter(s=>s.m==1||s.m==2).forEach(s=>rw.appendChild(lookBtn(s,skNow()))); card.appendChild(rw);
      if(open){ if(mode=='c'&&!resumed&&st!='play'){ const go=mk('button','display:block;margin:8px auto 0;border:3px solid '+INK+';border-radius:999px;padding:5px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640','Open the Greenhouse'); go.dataset.gp='fm-rgo'; go.onclick=()=>{ closeHelp(); swap('r'); }; liv(go,'go'); card.appendChild(go); } }
      else { const lk=mk('div','font-size:13px;font-weight:700;margin:8px 0 0;text-align:center;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:6px','Locked: finish '+NEED_R+' days in Sprout Farm to open it ('+Math.min(rn('g'),NEED_R)+' of '+NEED_R+')'); lk.dataset.gp='fm-rlock'; card.appendChild(lk); }
      okBtn(); return; }
    line('Plant.',TOUCH?'Tap a seed in the crate at the bottom, then tap an empty bed.':'Click a seed in the crate at the bottom (or press 1 to 5), then click an empty bed.');
    line('Water.','A new plant is watered once. Light soil and a blinking drop mean it is dry and has stopped growing: '+T.toLowerCase()+' it to water it. Left dry for too long, it wilts away.');
    line('Pick.',T+' a ripe crop: 5 points, and it goes into your basket (the number on its seed). A ripe crop left for a long time is lost.');
    line('Sell.','When your basket holds everything on an order, it turns green: '+T.toLowerCase()+' it to sell. An order pays double what its crops are worth, and leaves when its bar runs out.');
    if(!TOUCH) line('Keys.','Arrows or W A S D move a gold frame, Space or Enter is a click on it. Up from an order: pause. H opens this card, Tab walks its buttons.');
    const fg=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:5px 0 0'); fg.dataset.gp='fm-crops';
    CROPS.forEach(cr=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px 4px;text-align:center'); const cv=document.createElement('canvas'); cv.width=72; cv.height=72; cv.style.cssText='width:36px;height:36px;display:block;margin:0 auto'; const qx=cv.getContext('2d'); qx.scale(2,2); crop(qx,cr.k,18,19,.8);
      d.append(cv,mk('div','font-size:11px;font-weight:700;line-height:1.1',cr.n),mk('div','font-size:10px;line-height:1.2','grows in '+cr.grow+' s'),mk('div','font-size:10px;line-height:1.2','worth '+cr.pts)); fg.appendChild(d); });
    card.appendChild(fg);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:5px;text-align:center'); grid.dataset.gp='fm-rec';
    [['Best day','bs'],['Most orders','bo'],['Best sale','bp'],['Orders','o'],['Crops','cp'],['Days','g']].forEach(([n2,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.1',A.fmt(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n2)); d.firstChild.dataset.rec=k; d.firstChild.dataset.v=rn(k); grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your garden beds (a better best day earns more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); const now=skNow();
    SK.filter(s=>!s.m).forEach(s=>{ const open=rn('bs')>=s.need, bt=mk('button','border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'); cv.width=116; cv.height=116; cv.style.cssText='width:46px;height:46px;display:block;margin:0 auto 1px'; const qx=cv.getContext('2d'); qx.scale(1,1); bed(qx,8,8,s.k,true); crop(qx,'tomato',58,54,1.3);
      bt.append(cv,mk('div','',open?s.n:'Score '+A.fmt(s.need))); if(open){ liv(bt,'k'+s.k); bt.onclick=()=>{ REC.pk=s.k; saveRec(); reopen(0); }; } row.appendChild(bt); });
    card.appendChild(row);
    const ok=mk('button','display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='fm-ok'; ok.onclick=closeHelp; liv(ok,'ok'); card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a day under it
  const helpKey=e=>{ if(!helpOpen)return; const stop=()=>{ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
    if(e.key=='Tab'){ stop(); const L=[...helpEl.querySelectorAll('[data-live]')]; if(!L.length)return; let i=L.indexOf(document.activeElement); i=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length; kbFoc=true; L[i].focus(); return; }
    if((e.key=='Enter'||e.key==' ')&&kbFoc){ const a=document.activeElement; if(a&&helpEl.contains(a)&&a.dataset.live){ stop(); if(!e.repeat)a.click(); return; } }
    if((e.key=='h'||e.key=='H')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ stop(); if(!e.repeat)closeHelp(); return; }
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(/^(Arrow|[wasdWASD1-5]$)/.test(e.key)){ e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown',helpKey,true);
  const offL = A.loop(dt => { t += dt; if (overT > 0) overT -= dt; if (padT > 0) padT -= dt; if (nudge.t > 0) nudge.t -= dt;
    for (const o of pops) o.life -= dt; pops = pops.filter(o => o.life > 0); for (const p of parts) { p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 260*dt; p.t -= dt; } parts = parts.filter(p => p.t > 0); for (const f of flies) f.t += dt; flies = flies.filter(f => f.t < .38);
    if (st == 'play' && !paused) { if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; } if (!banner && bq.length) { const b = bq.shift(); say(b[0], b[1]); } if (!quiz && !hold) sim(dt); }
    catStep(dt); draw(); });
  // ---- save & resume (Save & leave, reloads, closing the browser). The old fields, plus so / pk / wl (this day's counts for the end screen). ----
  const mkSnap = () => ({v:1, inv:{...inv}, orders:orders.map(o => ({need:{...o.need}, t:o.t, s:o.s})), score, timeLeft, plots:plots.map(p2 => p2.c ? {c:p2.c.k, g:p2.g, water:p2.water, wilt:p2.wilt} : {c:null, g:0, water:0, wilt:0}), so:sold, pk:picked, wl:wilted});
  api.snap && api.snap(() => mode == 'r' ? (badSnap || null) : st == 'play' || (st == 'ready' && resumed) ? mkSnap() : st == 'ready' ? (badSnap || null) : null);
  { const R0 = api.resume, num = v => typeof v == 'number' && v === v && v >= 0 && v < 1e12, cnt = v => num(v) ? Math.floor(v) : 0;
    if (R0 != null) { let good = false; try { good = R0.v == 1 && num(R0.score) && num(R0.timeLeft) && Array.isArray(R0.plots) && R0.plots.length == 12 && R0.plots.every(p2 => p2 && typeof p2 == 'object' && (p2.c == null || CK(p2.c)) && (p2.c == null || (num(p2.g) && typeof p2.water == 'number' && p2.water === p2.water && num(p2.wilt))))
          && Array.isArray(R0.orders) && R0.orders.length <= 6 && R0.orders.every(o => o && typeof o.t == 'number' && o.t === o.t && o.need && typeof o.need == 'object' && Object.keys(o.need).length > 0 && Object.keys(o.need).every(k => CK(k) && num(o.need[k]) && o.need[k] >= 1)); } catch(e) { good = false; }
      if (good) { orders = R0.orders.map(o => ({need:{...o.need}, t:o.t, s:o.s})); fixS(); score = R0.score; timeLeft = R0.timeLeft; const I = R0.inv && typeof R0.inv == 'object' ? R0.inv : {}; for (const cr of CROPS) inv[cr.k] = cnt(I[cr.k]);
        plots = R0.plots.map(p2 => p2.c == null ? {c:null, g:0, water:0, wilt:0} : {c:CK(p2.c), g:p2.g, water:p2.water, wilt:p2.wilt}); sold = cnt(R0.so); picked = cnt(R0.pk); wilted = cnt(R0.wl); api.score(score); resumed = true; st = 'ready'; }
      else { badSnap = R0; console.error('[save] farm: saved game not readable, left untouched'); } } }
  A._dbg = A._dbg || {}; A._dbg.farm = { pause, resume, blur:onBlur, swap, slotOf, act:(z, i) => { if (st != 'play' || paused) return; if (z == 'o') actOrder(i); else if (z == 'p') actPlot(i); }, later, catStep, art:{catArt}, gp:() => ({CAT_NEED, catOpen:catOpen(), catOn:catNow(), catNew, cat:cat ? {x:cat.x, y:cat.y, i:cat.i, mv:cat.mv, sit:cat.sit, hop:cat.hop, home:[HX, HY]} : null, catWant:catWant(), med:[medOf(0), medOf(1), medOf(2)], medPts:medPts(), newMed, DMED, GMED, MMED, SUN, next:nextMed(mNow()), gv, kbFoc, mOpen:mOpen(), NEED_M, M_LOOK, foc:(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.live)||'', crops:CL().map(c2=>c2.k), mode, paused, padT, gT, gDone, gNew, helpPage, rOpen:rOpen(), showMB:showMB(), MB, PB, NEED_R, GN, HB:hb(), st, score, timeLeft, seed, quiz:!!quiz, resumed, helpOpen, touch:TOUCH, rec:REC, recBad, skin:skNow(), newSk, ban:banner ? banner.txt : '', bq:bq.map(b => b[0]), pops:pops.map(o => o.txt), parts:parts.length, flies:flies.length, bad:!!badSnap, sold, picked, wilted, overT, kb, cur:{...cur}, hold, inv:{...inv}, dayLen:dayLen(), ordT:ORD_T(), wiltT:WILT(),
      plots:plots ? plots.map(p => ({c:p.c ? p.c.k : null, g:p.g, water:p.water, wilt:p.wilt})) : null, orders:orders ? orders.map(o => ({need:{...o.need}, t:o.t, s:o.s, can:can(o), pay:pay(o)})) : null, px:[0,1,2,3,4,5,6,7,8,9,10,11].map(i => [PX(i) + 50, PY(i) + 50])}),
    help:openHelp, start, sim:(s) => { for (let k = 0; k < Math.round(s/.05) && st == 'play' && !quiz; k++) sim(.05); },
    set:o => { if (o.rec) Object.assign(REC, o.rec); if (o.gT != null) gT = o.gT; if (o.gDone != null) gDone = o.gDone; if (o.padT != null) padT = o.padT; if (o.hold != null) hold = !!o.hold; if (o.timeLeft != null) { timeLeft = o.timeLeft; warned = timeLeft <= 10 ? 2 : timeLeft <= 30 ? 1 : 0; } if (o.warned != null) warned = o.warned; if (o.score != null) { score = o.score; api.score(score); } if (o.overT != null) overT = o.overT; if (o.seed != null) seed = o.seed; if (o.bs != null) REC.bs = o.bs;
      if (o.inv) for (const k in o.inv) inv[k] = o.inv[k]; if (o.orders) { orders = o.orders.map((q, i) => ({need:{...q.need}, t:q.t == null ? ORD_T() : q.t, s:q.s == null ? i : q.s})); fixS(); } if (o.plots) for (const q of o.plots) { const p = plots[q.i]; p.c = q.c ? CKA(q.c) : null; p.g = q.g || 0; p.water = q.water == null ? 1 : q.water; p.wilt = q.wilt || 0; } } };
  return () => { offK(); offL(); window.removeEventListener('keydown',helpKey,true); window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); c.removeEventListener('pointerdown',pd); c.removeEventListener('pointermove',pm); c.removeEventListener('pointerleave',pl); closeHelp(); saveRec(); if (A._dbg) delete A._dbg.farm; };
}});

// =====================================================================================================
// CRITTER CARDS — memory battle. Each pair you match makes your critter attack; every miss lets the rival attack.
// =====================================================================================================
A.register('cardbattle', { mount(host, api){
  // 39d (Games Polish lap 1): drawn critters and rivals (no emoji), flip and hit animation, How to play card, records, card backs,
  // the two soft-locks fixed (a card flipped while the next rival was on its way; a save made while two cards were face up).
  // The rules, numbers and score lines are what they were; new code hangs off them (onMatch, onBeat, onBlock, onHurt, onDeal, endRun).
  // 41n (Games Polish lap 2): the Moon Trail (four night rivals with a twist each, a first look at the cards, the Firefly card, own best score, no tickets),
  // the Moon card back, critters fly at the rival, pairs in a row, a waiting save is handed back, a save is checked before it is used.
  // 43k (Games Polish lap 3): the Dawn Trail (four dawn rivals with new twists, the Otter card, own best score, no tickets, opened by finishing the Moon Trail),
  // the Sun card back, swapped cards trade places, H opens How to play, Enter / Space press a focused card button, a third card page.
  // 45g (Games Polish lap 4): trail medals (bronze for a finish, silver and gold for few misses; old finishes count as bronze), the Crown card back,
  // N / D start the trails from the keyboard, Tab stays inside the card and walks its open buttons, H closes the card.
  // 47c (Games Polish lap 5): medals in six places read from the records players already have (MDS), a Medals page (fourth tab), the Ribbon card back for 6 medal points,
  // Leave trail (a pill at the top left, or G; it asks twice and ends the trail like a lost one), the banner queue holds five.
  let __skip = false;   // set when a saved game was restored: the next start continues it instead of resetting
  const {c,g,w,h} = A.canvas(host, 480, 580); c.style.touchAction = 'none';
  const wrapEl = document.createElement('div'); wrapEl.style.cssText = 'position:relative;width:480px;height:580px;margin:0 auto'; wrapEl.dataset.gp = 'cb-wrap'; host.appendChild(wrapEl); wrapEl.appendChild(c);
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const CARDS = [{n:'Fox',dmg:2},{n:'Bear',dmg:3},{n:'Owl',dmg:2},{n:'Wolf',dmg:3},{n:'Deer',dmg:2},{n:'Eagle',dmg:3},{n:'Frog',dmg:1,heal:2},{n:'Hedgehog',dmg:1,shield:1},{n:'Dragon',dmg:5},{n:'Unicorn',dmg:2,heal:3}];
  const FOES = [{n:'Sneaky Raccoon',hp:10,atk:2},{n:'Grumpy Boar',hp:14,atk:2},{n:'Desert Scorpion',hp:16,atk:3},{n:'Swamp Gator',hp:20,atk:3},{n:'Rex the Mighty',hp:26,atk:4},{n:'Pixel Phantom',hp:32,atk:4}];
  let st = 'ready', deck, open = [], foe, foeHp, myHp, myMax, shield, score, stage, lock = 0, t = 0, fx = [], quiz = false, turnMsg = '';
  let pend = null, won = false, nextT = 0, overT = 0, pairs = 0, misses = 0, beat = 0, parts = [], banTxt = '', banT = 0, banQ = [], hitT = 0, atkT = 0, hurtT = 0, blockT = 0, healT = 0, foeIn = 0, beatT = 0, dFoe = 1, dMy = 1, newSk = '', helpOpen = false, helpEl = null, cur = 0, bgCv = null;
  let moon = false, mDone = false, peekT = 0, keep = null, badSnap = null, helpPage = 0, flyers = [], streak = 0, bgN = null, swT = 0, swA = -1, swB = -1, dawn = false, guard = false, cheer = false, missRow = 0, bgD = null, medGot = 0, medUp = false, newMd = '', newMdN = 0, leaveT = 0, left = false;
  const HB = {x:w/2 - 80, y:h/2 + 62, w:160, h:38}, MB = {x:w/2 - 80, y:h/2 + 108, w:160, h:38}, DB = {x:w/2 - 80, y:h/2 + 154, w:160, h:38}, LV = {x:10, y:42, w:92, h:24};
  // 41n: the Moon Trail rivals (tw = the twist) and the card that only the trail deals
  const MOON = [{n:'Trickster Squirrel',hp:12,atk:2,tw:'swap',d:'Swaps two cards after every miss'},{n:'Iron Tortoise',hp:16,atk:2,tw:'armour',d:'Armour: every attack does 1 less'},{n:'Hungry Badger',hp:20,atk:3,tw:'heal',d:'Heals 2 after every miss'},{n:'Moon Owl',hp:24,atk:3,tw:'both',d:'Swaps two cards and heals 1 after a miss'}];
  const FIREFLY = {n:'Firefly', dmg:1, peek:1};
  // 43k: the Dawn Trail rivals and the card that only this trail deals. `moon` stays true on both trails (no tickets, not saved); `dawn` says which one.
  const DAWN = [{n:'Misty Heron',hp:14,atk:2,tw:'fog',d:'Mist: you see the cards only half as long'},{n:'Bramble Hare',hp:18,atk:2,tw:'guard',d:'After a miss it hides: your next attack is halved'},{n:'Thunder Ram',hp:22,atk:3,tw:'rage',d:'Two misses in a row and it hits for 1 more'},{n:'Sun Lynx',hp:26,atk:3,tw:'dazzle',d:'A short look, and it swaps two cards after a miss'}];
  const OTTER = {n:'Otter', dmg:2, cheer:1};
  const TRL = () => dawn ? DAWN : MOON, dawnOpen = () => rn('mw') >= 1;
  const moonOpen = () => rn('bst') >= 3;
  const foeMax = () => { const s = won ? stage - 1 : stage; return moon ? TRL()[clamp(s, 0, TRL().length-1)].hp : hpOf(s); };
  const hpOf = s => FOES[Math.min(s, FOES.length-1)].hp + Math.max(0, s - FOES.length + 1)*8;
  // ---- records on this device (they only go up) ----
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-cards-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => Math.max(0, Number(REC[k]) || 0);
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-cards-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Paw', need:0}, {k:'leaf', n:'Leaf', need:3}, {k:'pine', n:'Pine', need:5}, {k:'star', n:'Gold Star', need:7}, {k:'moon', n:'Moon', need:0, moon:1}, {k:'sun', n:'Sun', need:0, sun:1}, {k:'crown', n:'Crown', need:0, crown:1}, {k:'ribbon', n:'Ribbon', need:0, rib:1}];
  // 45g: trail medals. 1 bronze (finished), 2 silver, 3 gold, by the misses of the whole trail. A trail finished before medals existed counts as bronze.
  const MED_GOLD = 2, MED_SILVER = 5, MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = ['#B9B3A0', '#C08A5A', '#C9CDD2', '#F6D365'];
  const medFor = ms => ms <= MED_GOLD ? 3 : ms <= MED_SILVER ? 2 : 1, medOf = D => Math.min(3, Math.max(rn(D ? 'dmd' : 'mmd'), rn(D ? 'dw' : 'mw') >= 1 ? 1 : 0));
  // 47c: medals read from the records that already exist (nothing new is written for them). 1 point for bronze, 2 silver, 3 gold; the two trail rows use the trail medals of 45g.
  const MDS = [{k:'bs', n:'High Scorer', lab:'Best score in a battle', lim:[1500, 4000, 8000]}, {k:'bst', n:'Far Traveller', lab:'Best stage reached', lim:[3, 5, 7]}, {k:'f', n:'Rival Tamer', lab:'Rivals beaten in all', lim:[10, 40, 120]}, {k:'p', n:'Pair Finder', lab:'Pairs found in all', lim:[50, 250, 1000]}, {k:'mmd', n:'Moon Walker', lab:'Moon Trail', trail:0}, {k:'dmd', n:'Dawn Walker', lab:'Dawn Trail', trail:1}];
  const mdOf = e => { if (recBad) return 0; if (e.trail != null) return medOf(!!e.trail); const v = rn(e.k); return v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0; };
  const mPts = () => MDS.reduce((s2, e) => s2 + mdOf(e), 0), RIB_NEED = 6;
  const skOpen = e => e.rib ? mPts() >= RIB_NEED : e.crown ? Math.max(rn('mmd'), rn('dmd')) >= 3 : e.sun ? rn('dw') >= 1 : e.moon ? rn('mw') >= 1 : rn('bst') >= e.need;
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  const mTrack = () => { const K = dawn ? ['db', 'dm', 'dn'] : ['mb', 'mm', 'mn']; if (score > rn(K[0])) REC[K[0]] = score; if (stage + 1 > rn(K[1])) REC[K[1]] = Math.min(TRL().length, stage + 1); if (beat > rn(K[2])) REC[K[2]] = beat; saveRec(); };
  const track = () => { const was = rn('bst'); if (score > rn('bs')) REC.bs = score; if (stage + 1 > was) { REC.bst = stage + 1; const e = SK.filter(q => q.need > was && q.need <= stage + 1).pop(); if (e) { REC.sk = e.k; newSk = e.n; banner('NEW CARD BACK: ' + e.n.toUpperCase()); } } saveRec(); };
  const banner = s2 => { if (banT > 0) { if (banQ.length < 5) banQ.push(s2); } else { banTxt = s2; banT = 1.6; } };
  // 47c: medals are handed out here. md0 holds the tiers already seen (filled when the game opens, so old bests are never announced).
  let md0 = MDS.map(e => mdOf(e)), pts0 = mPts();
  const medCheck = keepLook => { let said = false; MDS.forEach((e, i) => { const lv = mdOf(e); if (lv > md0[i]) { md0[i] = lv; newMd = MEDN[lv] + ' medal: ' + e.n; newMdN++; banner(MEDN[lv].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase()); said = true; } }); if (!said) return;
    A.tone(784, .1, 'triangle', .05); A.tone(1047, .14, 'triangle', .05, .1); const pN = mPts(); if (pts0 < RIB_NEED && pN >= RIB_NEED) { if (!keepLook) REC.sk = 'ribbon';   /* a back earned in the same moment (Moon, Sun, Crown) stays on */ newSk = newSk ? newSk + ' and Ribbon' : 'Ribbon'; banner('NEW CARD BACK: RIBBON'); } pts0 = pN; saveRec(); };
  const burst = (x, y, n, sp, cols) => { if (A.lowFx) return; for (let i = 0; i < n; i++) { const a = Math.random()*TAU, v = sp*(.35 + Math.random()*.65); parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:.45 + Math.random()*.35, col:cols[i % cols.length], sz:2 + Math.random()*2.5}); } if (parts.length > 90) parts.splice(0, parts.length - 90); };
  const pop = (txt, x, y, col) => { fx.push({t:.9, txt, x, y, col}); if (fx.length > 8) fx.shift(); };
  // ---- the rules (unchanged) ----
  const deal = () => { const n = A.D(6, 8, 10); const pick = moon ? shuffle(CARDS.slice()).slice(0, n/2 - 1).concat([dawn ? OTTER : FIREFLY]) : shuffle(CARDS.slice()).slice(0, n/2 + (n > 8 ? 1 : 0)).slice(0, n/2); deck = shuffle([...pick, ...pick].map(cd => ({...cd, up:false, gone:false}))); open = []; pend = null; cur = 0; peekT = moon ? (foe && (foe.tw == 'fog' || foe.tw == 'dazzle') ? .9 : 1.8) : 0; swT = 0; };
  const reset = () => { if (__skip) { __skip = false; keep = null; return; } badSnap = null; streak = 0; flyers.length = 0; stage = 0; score = 0; pairs = 0; misses = 0; beat = 0; newSk = ''; newMd = ''; newMdN = 0; left = false; leaveT = 0; won = false; nextT = 0; myMax = A.D(14, 12, 10) + 2*A.U('life'); myHp = myMax; shield = 0; nextFoe(); api.score(0); };
  const nextFoe = () => { guard = false; missRow = 0; foe = moon ? TRL()[Math.min(stage, TRL().length-1)] : FOES[Math.min(stage, FOES.length-1)]; foeHp = moon ? foe.hp : hpOf(stage); deal(); turnMsg = foe.n+' appears!'; won = false; beatT = 0; dFoe = 1; foeIn = A.lowFx ? 0 : .45; if (moon) mTrack(); else track(); medCheck(); };
  const layout = () => { const n = deck.length, cols = n <= 8 ? 4 : 5, rows = Math.ceil(n / cols), cw = Math.min(88, (w - 40) / cols - 8), ch = cw * 1.25; return {cols, cw, ch, ox:(w - cols*(cw+8))/2 + 4, oy:250}; };
  const mid = cd => { const L = layout(), i = deck.indexOf(cd); return i < 0 ? {x:w/2, y:330} : {x:L.ox + (i % L.cols)*(L.cw+8) + L.cw/2, y:L.oy + Math.floor(i / L.cols)*(L.ch+8) + L.ch/2}; };
  const onMatch = (a, b, dmg) => { pairs++; streak++; if (streak >= 3) pop(streak + ' in a row!', w/2, 222, '#F6D365'); REC.p = rn('p') + 1; hitT = .32; pop('-'+Math.round(dmg*10)/10, w/2 + 62, 84, '#FF8A7A'); A.tone(620 + 60*Math.min(6, a.dmg) + 40*Math.min(6, streak - 1), .09, 'triangle', .05, .05);
    [a, b].forEach(cd => { const m = mid(cd); burst(m.x, m.y, 8, 130, ['#F6D365', '#FBF7EE', '#E0963A']); });
    if (a.heal) { healT = .5; pop('+'+a.heal, w/2 + 128, 206, '#9BE08A'); } if (a.shield) { blockT = .5; pop('+shield', w/2 + 128, 206, '#A9D2E8'); } };
  const onBeat = (f, bonus) => { beat++; if (!moon) REC.f = rn('f') + 1; beatT = .7; banner(f.n.toUpperCase() + ' BEATEN +' + A.fmt(bonus)); burst(w/2, 84, 22, 190, ['#F6D365', '#FBF7EE', '#E0963A', '#8FCB8A']); };
  const onBlock = () => { misses++; streak = 0; blockT = .5; atkT = .3; A.tone(700, .08, 'triangle', .05); pop('Blocked!', w/2, 222, '#A9D2E8'); };
  const onHurt = n => { misses++; streak = 0; atkT = .3; hurtT = .45; pop('-'+n, w/2 + 128, 206, '#FFB07A'); };
  const onDeal = () => { banner('FRESH CARDS'); A.tone(440, .06, 'sine', .04); };
  const endRun = () => { overT = .7; REC.g = rn('g') + 1; track(); medCheck(); };
  // 41n: the Moon Trail. Its points never reach api.score / api.over (no tickets, no stats); its records are mb, mn, mm, mw.
  const moonStart = d => { d = d === true; if (st == 'play' || quiz || overT > 0 || __skip || !moonOpen() || (d && !dawnOpen())) return false; closeHelp(); moon = true; dawn = d; guard = false; cheer = false; missRow = 0; mDone = false; medGot = 0; medUp = false; stage = 0; score = 0; pairs = 0; misses = 0; beat = 0; streak = 0; newSk = ''; newMd = ''; newMdN = 0; left = false; leaveT = 0; won = false; nextT = 0; flyers.length = 0; fx.length = 0; parts.length = 0; banT = 0; banQ.length = 0;
    myMax = A.D(14, 12, 10) + 2*A.U('life'); myHp = myMax; shield = 0; nextFoe(); st = 'play'; A.tone(dawn ? 523 : 392, .12, 'sine', .05); return true; };
  const moonEnd = done => { const sk0 = REC.sk; overT = .7; mDone = done; if (done) { const k = dawn ? 'dw' : 'mw'; REC[k] = rn(k) + 1; if (rn(k) == 1) { REC.sk = dawn ? 'sun' : 'moon'; newSk = dawn ? 'Sun' : 'Moon'; }
    const mk2 = dawn ? 'dmd' : 'mmd', had = rn(k) > 1 ? medOf(dawn) : 0, crownHad = Math.max(rn('mmd'), rn('dmd')) >= 3; medGot = medFor(misses); medUp = medGot > had; if (medGot > rn(mk2)) REC[mk2] = medGot; if (medGot == 3 && !crownHad) { REC.sk = 'crown'; newSk = newSk ? newSk + ' and Crown' : 'Crown'; } if (medUp && !A.lowFx) burst(w/2, 150, 18, 170, [MEDC[medGot], '#FBF7EE']); } else { medGot = 0; medUp = false; } mTrack(); medCheck(REC.sk != sk0); };
  // 47c: leaving a trail early. The first press arms it for 3 s, the second ends the trail the way a lost one ends (nothing is paid on a trail anyway).
  const leaveTap = () => { if (!moon || st != 'play' || quiz || won || helpOpen) return false; if (leaveT <= 0) { leaveT = 3; A.tone(330, .06, 'sine', .04); return false; } leaveT = 0; left = true; pend = null; open = []; lock = 0; peekT = 0; flyers.length = 0; if (deck) deck.forEach(cd => { cd.up = false; }); st = 'over'; moonEnd(false); A.tone(262, .12, 'sine', .05); return true; };
  const twist = () => { const tw = foe.tw; if (tw == 'guard' && !guard) { guard = true; turnMsg = foe.n + ' hides in the brambles!'; A.tone(260, .08, 'square', .03); }
    if (tw == 'swap' || tw == 'both' || tw == 'dazzle') { const live = shuffle(deck.map((cd, i) => i).filter(i => !deck[i].gone)), i = live[0], j = live.find(k => k != i && deck[k].n != deck[i].n);
      if (j != null) { const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp; swA = i; swB = j; swT = 1.2; if (!A.lowFx) lock = Math.max(lock, .35); turnMsg = foe.n + ' swaps two cards!'; A.tone(300, .08, 'square', .03); } }
    if (tw == 'heal' || tw == 'both') { const n = tw == 'heal' ? 2 : 1, was = foeHp; foeHp = Math.min(foe.hp, foeHp + n); if (foeHp > was) pop('+' + n, w/2 + 62, 84, '#9BE08A'); } };
  const flip = i => { if (st != 'play' || lock > 0 || quiz || won || pend || peekT > 0) return; const cd = deck[i]; if (!cd || cd.up || cd.gone) return; cd.up = true; open.push(cd); A.tone(500,.04,'triangle',.04);
    if (open.length == 2) { lock = .7; const m = open[0].n == open[1].n; pend = {a:open[0], b:open[1], m, t: m ? .45 : .65}; if (m && !A.lowFx) open.forEach(cd => { const q = mid(cd); flyers.push({n:cd.n, x:q.x, y:q.y, t:0}); }); } };
  // what used to run in a timeout now runs from the game loop, so nothing fires after the game is closed
  const settle = () => { const {a, b, m} = pend; pend = null;
    if (m) { a.gone = b.gone = true; let dmg = a.dmg * (1 + .15*A.U('power')), dbl = false, hid = false; if (moon && cheer) { dmg *= 2; cheer = false; dbl = true; } if (moon && foe.tw == 'armour') dmg = Math.max(1, dmg - 1); if (moon && guard) { dmg = Math.max(1, dmg/2); guard = false; hid = true; } missRow = 0; foeHp -= dmg; if (a.heal) myHp = Math.min(myMax, myHp + a.heal); if (a.shield) shield += a.shield; score += Math.round(dmg*30); if (!moon) api.score(score); turnMsg = a.n+' attacks!'+(a.heal?' +'+a.heal+' health':'')+(a.shield?' +shield':'')+(a.peek?' The cards show again':'')+(a.cheer?' The next pair hits twice as hard':''); A.sfx('hit'); onMatch(a, b, dmg); if (dbl) pop('x2!', w/2 - 62, 84, '#F6D365'); if (hid) pop('Brambles!', w/2, 222, '#9BE08A'); if (a.cheer && moon) cheer = true;
      if (foeHp <= 0) { const bonus = 300*(stage+1); score += bonus; if (!moon) { api.score(score); stat(api,'cardFoes',1,'add'); } A.sfx('win'); onBeat(foe, bonus); stage++; won = true; nextT = .7; } else if (deck.every(x => x.gone)) { deal(); onDeal(); } else if (a.peek) peekT = 1.3; open = []; medCheck(); }
    else { a.up = b.up = false; open = []; if (shield > 0) { shield--; turnMsg = 'Your Hedgehog blocks the attack!'; onBlock(); } else { const hit = foe.atk + (moon && foe.tw == 'rage' && missRow >= 1 ? 1 : 0); myHp -= hit; turnMsg = hit > foe.atk ? foe.n+' is angry: it hits for '+hit+'!' : foe.n+' strikes back!'; A.sfx('bad'); onHurt(hit); } missRow++;
      if (moon) { if (myHp <= 0 && !A.immortal) { st = 'over'; moonEnd(false); A.sfx('over'); } else twist(); }
      else if (myHp <= 0 && !A.immortal) quiz = learn2(host, api, 'YOUR CRITTERS ARE TIRED! ANSWER TO HEAL', () => { quiz = false; myHp = Math.ceil(myMax/2); }, () => { quiz = false; st = 'over'; endRun(); A.sfx('over'); api.over(score); }); } };
  const begin = () => { if (helpOpen || quiz || overT > 0) return; if (!__skip) { moon = false; dawn = false; cheer = false; guard = false; } reset(); st = 'play'; };
  const inB = (b, q) => q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const cardAt = q => { const L = layout(); let hit = -1; deck.forEach((cd, i) => { const x = L.ox + (i % L.cols)*(L.cw+8), y = L.oy + Math.floor(i / L.cols)*(L.ch+8); if (q.x > x && q.x < x + L.cw && q.y > y && q.y < y + L.ch) hit = i; }); return hit; };
  c.addEventListener('pointerdown', e => { if (helpOpen) return; const q = pt(c, e, w, h); if (st != 'play') { if (inB(HB, q)) { openHelp(0); return; } if (inB(MB, q)) { if (overT <= 0 && !moonStart()) openHelp(1); return; } if (inB(DB, q) && moonOpen() && !__skip) { if (overT <= 0 && !moonStart(true)) openHelp(2); return; } begin(); return; } if (moon && inB(LV, q)) { leaveTap(); return; } const i = cardAt(q); if (i >= 0) { cur = i; flip(i); } });
  c.addEventListener('pointermove', e => { if (e.pointerType != 'mouse' || st != 'play' || helpOpen || !deck) return; const i = cardAt(pt(c, e, w, h)); if (i >= 0 && !deck[i].gone) cur = i; });
  const step = m => { let n = cur + m; while (n >= 0 && n < deck.length && deck[n].gone) n += m; if (n >= 0 && n < deck.length) cur = n; else { const k = clamp(cur + m, 0, deck.length-1); if (!deck[k].gone) cur = k; } };
  const offK = A.keys(e => { if (e.type != 'keydown' || helpOpen) return; const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable), plain = st != 'play' && !quiz && !typing && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (k == 'h' && plain) { openHelp(0, true); return; }
    if (k == 'n' && plain) { if (overT <= 0 && !moonStart()) openHelp(1, true); return; }   /* 45g: N starts the Moon Trail (or opens its page while it is locked), D the Dawn Trail */
    if (k == 'd' && plain && moonOpen() && !__skip) { if (overT <= 0 && !moonStart(true)) openHelp(2, true); return; } if ((k == ' ' || k == 'Enter') && st != 'play') { if (!e.repeat) begin(); return; } if (st != 'play') return;
    if (k == 'g' && moon && !e.repeat && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { leaveTap(); return; }   /* 47c: G, twice, leaves a trail */
    const L = layout(), m = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-L.cols, ArrowDown:L.cols, a:-1, d:1, w:-L.cols, s:L.cols}[k]; if (m) step(m); if ((k == ' ' || k == 'Enter') && !e.repeat) flip(cur); });
  // ---- drawn art ----
  const FACES = {Fox:{c:'#D9743A', ear:'tri', inr:'#4A342C', muz:'#FBF7EE'}, Bear:{c:'#8A5A3A', ear:'round', inr:'#D9B98A', muz:'#D9B98A'}, Owl:{c:'#9A7B5A', ear:'tuft', big:1, beak:'#E0A63A', nose:0}, Wolf:{c:'#8E8F96', ear:'tri', inr:'#E3E0D6', muz:'#E3E0D6'},
    Deer:{c:'#C49A62', ear:'leaf', antler:'#8A6A44', muz:'#F1E2C4'}, Eagle:{c:'#FBF7EE', beak:'#E0A63A', nose:0, back:'#5A4632', brow:1}, Frog:{c:'#7FB069', top:1, nose:0, smile:1}, Hedgehog:{c:'#E3C9A0', spikes:'#6B5440', muz:'#F1E2C4'},
    Dragon:{c:'#C2554A', horn:'#F1E2C4', ear:'fin', inr:'#E0A63A', muz:'#EBC06A', nostril:1, nose:0, fang:1}, Unicorn:{c:'#FBF7EE', uni:'#E0A63A', ear:'tri', inr:'#E9B8C2', mane:'#B88AC2', muz:'#F4DDE0'},
    'Sneaky Raccoon':{c:'#A3A19A', ear:'round', inr:'#3A3A40', mask:'#3A3A40', muz:'#EDEAE0'}, 'Grumpy Boar':{c:'#7A5648', ear:'tri', inr:'#C99A8A', muz:'#C99A8A', tusk:1, nostril:1, nose:0}, 'Desert Scorpion':{kind:'scorp'},
    'Swamp Gator':{c:'#5E8A5A', top:1, nose:0, teeth:2, mw:.86, muz:'#9CC08A', nostril:1}, 'Rex the Mighty':{c:'#C2863A', teeth:1, muz:'#EBCB8E', nostril:1, nose:0, ridge:1, horn:'#F1E2C4'}, 'Pixel Phantom':{kind:'pix'},
    Firefly:{kind:'fly'}, 'Trickster Squirrel':{c:'#B8703A', ear:'tuft', muz:'#F1E2C4', teeth:0, buck:1}, 'Iron Tortoise':{c:'#8FAE72', back:'#5E6B70', helm:'#8E979C', nose:0, nostril:1, muz:'#B5CC9A'}, 'Hungry Badger':{c:'#EDEAE0', ear:'round', inr:'#3A3A40', stripe:'#3A3A40', muz:'#EDEAE0', fang:1},
    'Moon Owl':{c:'#5A5F8A', ear:'tuft', big:1, beak:'#E0A63A', nose:0, crest:'#F1E2C4'},
    Otter:{c:'#7A5238', ear:'small', inr:'#4A2F20', muz:'#F4E6CC', mw:.8, whisk:1}, 'Misty Heron':{c:'#D5DCDF', beak:'#E0A63A', beakL:1, nose:0, plume:'#3A3F4A'}, 'Bramble Hare':{c:'#C9A77A', ear:'long', inr:'#E9B8C2', muz:'#F4E6CC', buck:1, whisk:1},
    'Thunder Ram':{c:'#E3DCCB', curl:'#B08A5A', muz:'#CDB89A', nostril:1, nose:0, wool:'#FBF7EE'}, 'Sun Lynx':{c:'#E0A85A', ear:'tri', inr:'#4A342C', tip:1, ruff:'#F1D9A0', muz:'#FBF3DE', whisk:1}};
  const faceTo = (q, name, S, angry) => { const F = FACES[name] || FACES.Fox, r = S*.33, LW = Math.max(1.5, S*.045); q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = LW;
    const fs = col => { q.fillStyle = col; q.fill(); q.stroke(); }, ci = (x, y, rad, col) => { q.beginPath(); q.arc(x*r, y*r, rad*r, 0, TAU); fs(col); }, el = (x, y, rx, ry, col, rot) => { q.beginPath(); q.ellipse(x*r, y*r, rx*r, ry*r, rot||0, 0, TAU); fs(col); },
      po = (pts, col) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0]*r, p[1]*r) : q.moveTo(p[0]*r, p[1]*r)); q.closePath(); fs(col); }, dot = (x, y, rad, col) => { q.beginPath(); q.arc(x*r, y*r, rad*r, 0, TAU); q.fillStyle = col || INK; q.fill(); },
      ln = (pts, wd, col) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0]*r, p[1]*r) : q.moveTo(p[0]*r, p[1]*r)); q.lineWidth = wd; q.strokeStyle = col || INK; q.stroke(); q.lineWidth = LW; q.strokeStyle = INK; },
      both = fn => { fn(1); fn(-1); }, eye = (x, y, rad) => { ci(x, y, rad, '#FBF7EE'); dot(x + (x > 0 ? -.04 : .04), y + .03, rad*.5); }, brows = y => both(s => ln([[s*.66, y - .12], [s*.2, y + .1]], LW*1.5));
    if (F.kind == 'scorp') { const tail = (wd, col) => { q.beginPath(); q.moveTo(0, -r*.2); q.quadraticCurveTo(-r*1.5, -r*.7, -r*.55, -r*1.3); q.quadraticCurveTo(r*.05, -r*1.6, r*.4, -r*1.12); q.lineWidth = wd; q.strokeStyle = col; q.stroke(); q.lineWidth = LW; q.strokeStyle = INK; };
      tail(r*.4 + LW*2, INK); tail(r*.4, '#B8742E'); po([[.22,-1.2],[.68,-.72],[.58,-1.22]], '#5A3A26');
      both(s => { ln([[s*.6,.35],[s*1.15,.6]], LW); ln([[s*.6,.55],[s*1.05,.95]], LW); ln([[s*.5,.1],[s*.95,-.1]], LW*2.4); ln([[s*.5,.1],[s*.95,-.1]], LW*1.2, '#B8742E'); ci(s*1.08, -.28, .34, '#D08A3A'); po([[s*1.02,-.42],[s*1.3,-.72],[s*1.36,-.34]], '#FBF7EE'); });
      el(0, .38, .74, .6, '#D08A3A'); ln([[-.5,.62],[.5,.62]], LW*.8); eye(-.28, .22, .19); eye(.28, .22, .19); if (angry) brows(.02); q.restore(); return; }
    if (F.kind == 'pix') { const rows = ['..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XXoXXXoXX', 'XXoXXXoXX', 'XXXXXXXXX', 'XXX...XXX', 'XXXXXXXXX', 'X.XX.XX.X'], cs = r*2.3/9, x0 = -cs*4.5, y0 = -cs*4.7;
      q.fillStyle = INK; rows.forEach((s, y) => [...s].forEach((ch, x) => { if (ch != '.' || (y == 6)) q.fillRect(x0 + x*cs - LW, y0 + y*cs - LW, cs + LW*2, cs + LW*2); }));
      rows.forEach((s, y) => [...s].forEach((ch, x) => { if (ch == '.' && y != 6) return; q.fillStyle = ch == 'o' ? '#FBF7EE' : ch == '.' ? '#3A2A52' : (y < 2 ? '#A98AD6' : '#8A6BC2'); q.fillRect(x0 + x*cs - .3, y0 + y*cs - .3, cs + .6, cs + .6); }));
      q.fillStyle = INK; q.fillRect(x0 + 2*cs + cs*.3, y0 + 4*cs, cs*.7, cs); q.fillRect(x0 + 6*cs, y0 + 4*cs, cs*.7, cs); q.restore(); return; }
    if (F.kind == 'fly') { q.globalAlpha = .4; dot(0, .66, 1.0, '#F6D365'); q.globalAlpha = 1; both(s => el(s*.74, -.08, .64, .34, '#DDEBF0', s*.5)); el(0, .66, .5, .56, '#F6D365'); ln([[-.4,.66],[.4,.66]], LW*.8); el(0, -.02, .46, .5, '#6B4A32'); both(s => ln([[s*.2,-1.02],[s*.52,-1.5]], LW)); ci(0, -.7, .44, '#4A342C'); eye(-.2, -.72, .16); eye(.2, -.72, .16); q.restore(); return; }
    if (F.back) el(0, 1.05, 1.05, .6, F.back);
    if (F.spikes) for (let i = 0; i < 9; i++) { const ang = -Math.PI/2 + (i - 4)*.36; po([[Math.cos(ang - .2)*.9, Math.sin(ang - .2)*.9], [Math.cos(ang)*1.5, Math.sin(ang)*1.5], [Math.cos(ang + .2)*.9, Math.sin(ang + .2)*.9]], F.spikes); }
    if (F.mane) el(-.82, .15, .42, 1.0, F.mane, .2);
    if (F.uni) po([[-.17,-.8],[.06,-1.9],[.24,-.8]], F.uni);
    if (F.antler) both(s => { const p1 = [[s*.38,-.8],[s*.62,-1.6]], p2 = [[s*.52,-1.2],[s*.98,-1.42]]; ln(p1, LW*2.6); ln(p2, LW*2.6); ln(p1, LW*1.1, F.antler); ln(p2, LW*1.1, F.antler); });
    if (F.horn) both(s => po([[s*.75,-.55],[s*.98,-1.55],[s*.3,-.88]], F.horn));
    if (F.ridge) both(s => ci(s*.46, -.72, .34, F.c));
    if (F.ruff) both(s => po([[s*.7,.1],[s*1.5,.42],[s*1.0,.62],[s*1.34,1.0],[s*.4,.92]], F.ruff));
    if (F.curl) both(s => { ci(s*1.0, -.3, .56, F.curl); q.beginPath(); q.arc(s*1.0*r, -.3*r, .27*r, 0, TAU); q.stroke(); });
    if (F.ear == 'long') both(s => { el(s*.46, -1.2, .27, .66, F.c, s*.16); q.beginPath(); q.ellipse(s*.46*r, -1.2*r, .11*r, .44*r, s*.16, 0, TAU); q.fillStyle = F.inr; q.fill(); });
    if (F.ear == 'small') both(s => { ci(s*.82, -.62, .26, F.c); dot(s*.82, -.62, .11, F.inr); });
    if (F.tip) both(s => ln([[s*.86,-1.4],[s*1.0,-1.82]], LW*1.7));
    if (F.ear == 'tri') both(s => { po([[s*.98,-.25],[s*.86,-1.42],[s*.15,-.9]], F.c); q.beginPath(); q.moveTo(s*.8*r, -.6*r); q.lineTo(s*.78*r, -1.08*r); q.lineTo(s*.46*r, -.86*r); q.closePath(); q.fillStyle = F.inr; q.fill(); });
    if (F.ear == 'round') both(s => { ci(s*.74, -.74, .4, F.c); dot(s*.74, -.74, .19, F.inr); });
    if (F.ear == 'leaf') both(s => el(s*1.02, -.5, .48, .22, F.c, -s*.5));
    if (F.ear == 'fin') both(s => po([[s*.86,-.4],[s*1.62,-.5],[s*.96,.25]], F.inr));
    if (F.ear == 'tuft') both(s => po([[s*.9,-.42],[s*.84,-1.28],[s*.22,-.88]], F.c));
    ci(0, 0, 1, F.c);
    if (F.mane) el(-.2, -.88, .46, .24, F.mane, -.25);
    if (F.wool) { [[-.5,-.74,.3],[0,-.88,.34],[.5,-.74,.3]].forEach(([x, y, rad]) => ci(x, y, rad, F.wool)); }
    if (F.plume) { q.beginPath(); q.moveTo(-.55*r, -.84*r); q.quadraticCurveTo(.3*r, -1.25*r, 1.5*r, -.95*r); q.quadraticCurveTo(.6*r, -.72*r, .5*r, -.62*r); q.quadraticCurveTo(0, -.9*r, -.55*r, -.84*r); q.closePath(); fs(F.plume); }
    if (F.helm) { q.beginPath(); q.arc(0, 0, 1.03*r, Math.PI*1.12, Math.PI*1.88); q.closePath(); fs(F.helm); dot(0, -.72, .09); }
    if (F.stripe) both(s => { q.beginPath(); q.ellipse(s*.42*r, -.24*r, .21*r, .6*r, s*.12, 0, TAU); q.fillStyle = F.stripe; q.fill(); });
    if (F.crest) { q.beginPath(); q.arc(0, -.62*r, .2*r, 0, TAU); q.fillStyle = F.crest; q.fill(); q.beginPath(); q.arc(.09*r, -.66*r, .17*r, 0, TAU); q.fillStyle = F.c; q.fill(); }
    if (F.mask) both(s => { q.beginPath(); q.ellipse(s*.42*r, -.14*r, .4*r, .3*r, s*.3, 0, TAU); q.fillStyle = F.mask; q.fill(); });
    if (F.muz) el(0, .44, F.mw || .54, .4, F.muz);
    if (F.top) { both(s => ci(s*.5, -.78, .36, F.c)); eye(-.5, -.8, .19); eye(.5, -.8, .19); if (angry) brows(-1.12); }
    else if (F.big) { both(s => ci(s*.42, -.12, .4, '#F1E2C4')); dot(-.42, -.12, .17); dot(.42, -.12, .17); }
    else { eye(-.4, -.14, .2); eye(.4, -.14, .2); if (angry || F.brow) brows(-.42); }
    if (F.beak) po(F.beakL ? [[-.2,.06],[.2,.06],[.05,1.3]] : [[-.2,.08],[.2,.08],[0,.62]], F.beak);
    if (F.nose !== 0) { q.beginPath(); q.ellipse(0, .24*r, .14*r, .1*r, 0, 0, TAU); q.fillStyle = INK; q.fill(); ln([[0,.3],[0,.5]], LW*.8); }
    if (F.whisk) both(s => { ln([[s*.5,.4],[s*1.3,.26]], LW*.7); ln([[s*.5,.54],[s*1.3,.66]], LW*.7); });
    if (F.nostril) both(s => dot(s*.16, .3, .06));
    if (F.smile) { q.beginPath(); q.arc(0, .05*r, .6*r, .2*Math.PI, .8*Math.PI); q.stroke(); }
    if (F.teeth) for (let i = -F.teeth; i <= F.teeth; i++) po([[i*.3 - .14, .52], [i*.3 + .14, .52], [i*.3, .86]], '#FBF7EE');
    if (F.buck) { po([[-.17,.5],[0,.5],[0,.84],[-.17,.84]], '#FBF7EE'); po([[0,.5],[.17,.5],[.17,.84],[0,.84]], '#FBF7EE'); }
    if (F.fang) both(s => po([[s*.34,.6],[s*.16,.6],[s*.25,.9]], '#FBF7EE'));
    if (F.tusk) both(s => po([[s*.44,.6],[s*.28,.6],[s*.42,.12]], '#FBF7EE'));
    q.restore(); };
  // small signs: 0 claw (attack), 1 heart (heal), 2 shield, 3 eye (shows the cards again), 4 two chevrons (the next pair hits twice as hard)
  const sign = (q, k, x, y, s) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round';
    if (k == 0) { const d = () => { for (let i = -1; i <= 1; i++) { q.beginPath(); q.moveTo(i*s*.32 + s*.2, -s*.42); q.lineTo(i*s*.32 - s*.2, s*.42); q.stroke(); } }; q.strokeStyle = INK; q.lineWidth = s*.3; d(); q.strokeStyle = '#D9604A'; q.lineWidth = s*.14; d(); }
    else if (k == 4) { const d = () => { [-.02, .4].forEach(o => { q.beginPath(); q.moveTo(-s*.42, o*s); q.lineTo(0, (o - .42)*s); q.lineTo(s*.42, o*s); q.stroke(); }); }; q.strokeStyle = INK; q.lineWidth = s*.34; d(); q.strokeStyle = '#E0963A'; q.lineWidth = s*.16; d(); }
    else if (k == 3) { q.beginPath(); q.moveTo(-s*.6, 0); q.quadraticCurveTo(0, -s*.62, s*.6, 0); q.quadraticCurveTo(0, s*.62, -s*.6, 0); q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = s*.14; q.fill(); q.stroke(); q.beginPath(); q.arc(0, 0, s*.2, 0, TAU); q.fillStyle = INK; q.fill(); }
    else if (k == 1) { q.beginPath(); q.moveTo(0, s*.42); q.bezierCurveTo(-s*.75, -s*.05, -s*.4, -s*.62, 0, -s*.22); q.bezierCurveTo(s*.4, -s*.62, s*.75, -s*.05, 0, s*.42); q.fillStyle = '#E0607A'; q.strokeStyle = INK; q.lineWidth = s*.14; q.fill(); q.stroke(); }
    else { q.beginPath(); q.moveTo(-s*.42, -s*.4); q.lineTo(s*.42, -s*.4); q.lineTo(s*.42, 0); q.quadraticCurveTo(s*.38, s*.36, 0, s*.5); q.quadraticCurveTo(-s*.38, s*.36, -s*.42, 0); q.closePath(); q.fillStyle = '#7FB3D0'; q.strokeStyle = INK; q.lineWidth = s*.14; q.fill(); q.stroke(); }
    q.restore(); };
  const backTo = (q, x, y, cw, ch, look) => { const cols = {plain:['#6B4A8A', '#8A6BA8'], leaf:['#4E7F5A', '#7FB069'], pine:['#2F5D4E', '#5E8A6A'], star:['#8A6A2E', '#F6D365'], moon:['#2A3358', '#F1E2C4'], sun:['#B8553A', '#F6D365'], crown:['#7A2E3A', '#F6D365'], ribbon:['#3F6B7A', '#F6D365']}[look] || ['#6B4A8A', '#8A6BA8']; q.lineJoin = 'round';
    q.fillStyle = cols[0]; q.strokeStyle = INK; q.lineWidth = 2.5; rr(q, x, y, cw, ch, 9); q.fill(); q.stroke(); q.strokeStyle = cols[1]; q.lineWidth = 1.5; rr(q, x + 5, y + 5, cw - 10, ch - 10, 6); q.stroke();
    const cx = x + cw/2, cy = y + ch/2, s = cw*.2; q.fillStyle = cols[1]; q.strokeStyle = INK; q.lineWidth = 2;
    if (look == 'leaf') { q.beginPath(); q.moveTo(cx, cy - s*1.3); q.quadraticCurveTo(cx + s*1.3, cy - s*.2, cx, cy + s*1.3); q.quadraticCurveTo(cx - s*1.3, cy - s*.2, cx, cy - s*1.3); q.fill(); q.stroke(); q.beginPath(); q.moveTo(cx, cy - s*.8); q.lineTo(cx, cy + s*1.6); q.stroke(); }
    else if (look == 'pine') { q.fillStyle = '#8A6A44'; q.fillRect(cx - s*.18, cy + s*.8, s*.36, s*.7); q.strokeRect(cx - s*.18, cy + s*.8, s*.36, s*.7); q.fillStyle = cols[1]; q.beginPath(); q.moveTo(cx, cy - s*1.5); q.lineTo(cx + s*1.1, cy + s*.9); q.lineTo(cx - s*1.1, cy + s*.9); q.closePath(); q.fill(); q.stroke(); }
    else if (look == 'moon') { const R = s*1.3; q.beginPath(); q.arc(cx - s*.2, cy, R, 1, TAU - 1); q.arc(cx - s*.2 + R*.438, cy, R*.8476, TAU - 1.45, 1.45, true); q.closePath(); q.fill(); q.stroke(); }
    else if (look == 'sun') { for (let i = 0; i < 8; i++) { const a2 = i*Math.PI/4; q.beginPath(); q.moveTo(cx + Math.cos(a2 - .2)*s*.9, cy + Math.sin(a2 - .2)*s*.9); q.lineTo(cx + Math.cos(a2)*s*1.55, cy + Math.sin(a2)*s*1.55); q.lineTo(cx + Math.cos(a2 + .2)*s*.9, cy + Math.sin(a2 + .2)*s*.9); q.closePath(); q.fill(); q.stroke(); } q.beginPath(); q.arc(cx, cy, s*.82, 0, TAU); q.fill(); q.stroke(); }
    else if (look == 'crown') { q.beginPath(); q.moveTo(cx - s*1.3, cy + s*.9); q.lineTo(cx - s*1.45, cy - s*.7); q.lineTo(cx - s*.62, cy + s*.05); q.lineTo(cx, cy - s*1.15); q.lineTo(cx + s*.62, cy + s*.05); q.lineTo(cx + s*1.45, cy - s*.7); q.lineTo(cx + s*1.3, cy + s*.9); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(cx - s*1.2, cy + s*.42); q.lineTo(cx + s*1.2, cy + s*.42); q.stroke(); }
    else if (look == 'ribbon') { [-1, 1].forEach(sd => { q.beginPath(); q.moveTo(cx + sd*s*.15, cy + s*.3); q.lineTo(cx + sd*s*1.05, cy + s*1.75); q.lineTo(cx + sd*s*.5, cy + s*1.5); q.lineTo(cx + sd*s*.1, cy + s*1.85); q.closePath(); q.fillStyle = sd < 0 ? '#C2554A' : '#D9743A'; q.fill(); q.stroke(); }); q.fillStyle = cols[1]; for (let i = 0; i < 8; i++) { const a2 = i*Math.PI/4; q.beginPath(); q.arc(cx + Math.cos(a2)*s*.82, cy - s*.3 + Math.sin(a2)*s*.82, s*.36, 0, TAU); q.fill(); q.stroke(); } q.beginPath(); q.arc(cx, cy - s*.3, s*.86, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.arc(cx, cy - s*.3, s*.42, 0, TAU); q.fillStyle = '#FBF7EE'; q.fill(); q.stroke(); }
    else if (look == 'star') { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, rad = i % 2 ? s*.6 : s*1.4; q.lineTo(cx + Math.cos(a)*rad, cy + Math.sin(a)*rad); } q.closePath(); q.fill(); q.stroke(); }
    else { q.beginPath(); q.ellipse(cx, cy + s*.45, s*.8, s*.62, 0, 0, TAU); q.fill(); q.stroke(); [[-.95, -.35], [-.33, -.95], [.33, -.95], [.95, -.35]].forEach(([ax, ay]) => { q.beginPath(); q.ellipse(cx + ax*s, cy + ay*s, s*.3, s*.36, 0, 0, TAU); q.fill(); q.stroke(); }); } };
  // 45g: a medal on a ribbon (tier 0 is an empty place)
  const medalTo = (q, x, y, r, tier) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.5, r*.13);
    if (!tier) { q.setLineDash([r*.3, r*.3]); q.beginPath(); q.arc(0, r*.25, r*.78, 0, TAU); q.stroke(); q.setLineDash([]); q.restore(); return; }
    [-1, 1].forEach(s => { q.beginPath(); q.moveTo(s*r*.1, -r*.2); q.lineTo(s*r*.62, -r*1.25); q.lineTo(s*r*.98, -r*1.05); q.lineTo(s*r*.6, r*.1); q.closePath(); q.fillStyle = s < 0 ? '#C2554A' : '#D9743A'; q.fill(); q.stroke(); });
    q.beginPath(); q.arc(0, r*.25, r*.78, 0, TAU); q.fillStyle = MEDC[tier]; q.fill(); q.stroke(); q.beginPath(); q.arc(0, r*.25, r*.52, 0, TAU); q.lineWidth = Math.max(1, r*.08); q.stroke();
    q.beginPath(); for (let i = 0; i < 10; i++) { const a2 = -Math.PI/2 + i*Math.PI/5, rad = i % 2 ? r*.16 : r*.38; q.lineTo(Math.cos(a2)*rad, r*.25 + Math.sin(a2)*rad); } q.closePath(); q.fillStyle = '#FBF7EE'; q.fill(); q.stroke(); q.restore(); };
  const frontTo = (q, cd, x, y, cw, ch) => { q.lineJoin = 'round'; q.fillStyle = '#FBF3DE'; q.strokeStyle = INK; q.lineWidth = 2.5; rr(q, x, y, cw, ch, 9); q.fill(); q.stroke(); q.fillStyle = cd.cheer ? '#F6DCC0' : cd.peek ? '#F3E9B8' : cd.heal ? '#DDEBD0' : cd.shield ? '#D6E4EC' : cd.dmg >= 5 ? '#F3D2C0' : '#F1E2C4'; rr(q, x + 5, y + 5, cw - 10, ch*.56, 6); q.fill();
    q.save(); q.translate(x + cw/2, y + ch*.36); faceTo(q, cd.n, cw*.62); q.restore();
    q.fillStyle = '#3A2A1A'; q.font = '700 11px '+A.font; q.textAlign = 'center'; q.fillText(cd.n, x + cw/2, y + ch*.56 + 19, cw - 8);
    const its = [[0, String(cd.dmg)]]; if (cd.heal) its.push([1, '+'+cd.heal]); if (cd.shield) its.push([2, '+'+cd.shield]); if (cd.peek) its.push([3, 'look']); if (cd.cheer) its.push([4, 'x2']); q.font = '700 12px '+A.font; q.textAlign = 'left'; const ws = its.map(it => 14 + q.measureText(it[1]).width), tot = ws.reduce((s2, v) => s2 + v, 0) + (its.length - 1)*6; let X = x + cw/2 - tot/2; const Y = y + ch - 11;
    its.forEach((it, i) => { sign(q, it[0], X + 5, Y - 4, 11); q.fillStyle = '#3A2A1A'; q.fillText(it[1], X + 13, Y); X += ws[i] + 6; }); };
  const mkBg = mode => { const night = mode == 1, dw = mode == 2, cv = document.createElement('canvas'); cv.width = w*2; cv.height = h*2; const q = cv.getContext('2d'); q.scale(2, 2); let sd = 71; const R = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    const gr = q.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, night ? '#1C2240' : dw ? '#6A5A8E' : '#3A2A52'); gr.addColorStop(dw ? .62 : 1, night ? '#3A416E' : dw ? '#F0A873' : '#6B4A6A'); if (dw) gr.addColorStop(1, '#F6D365'); q.fillStyle = gr; q.fillRect(0, 0, w, 240);
    q.fillStyle = '#F1E2C4'; for (let i = 0; i < (night ? 44 : dw ? 9 : 26); i++) { q.globalAlpha = .35 + R()*.5; q.beginPath(); q.arc(R()*w, R()*110, .8 + R()*1.1, 0, TAU); q.fill(); } q.globalAlpha = 1;
    if (night) { q.globalAlpha = .16; q.fillStyle = '#F1E2C4'; q.beginPath(); q.arc(404, 72, 44, 0, TAU); q.fill(); q.globalAlpha = 1; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(404, 72, 27, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#D9C9A4'; [[395, 64, 6], [414, 78, 4.5], [402, 84, 3]].forEach(([x, y, rad]) => { q.beginPath(); q.arc(x, y, rad, 0, TAU); q.fill(); }); }
    if (dw) { q.fillStyle = '#F6D365'; [58, 40].forEach((rad, i) => { q.globalAlpha = i ? .3 : .16; q.beginPath(); q.arc(96, 118, rad, 0, TAU); q.fill(); }); q.globalAlpha = 1; q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#F6D365'; q.beginPath(); q.arc(96, 118, 27, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 2; [[300, 46, 1], [392, 84, .8]].forEach(([x, y, k]) => { q.beginPath(); q.arc(x - 16*k, y, 9*k, Math.PI*.5, Math.PI*1.5); q.arc(x - 4*k, y - 6*k, 12*k, Math.PI, TAU); q.arc(x + 14*k, y, 9*k, Math.PI*1.5, Math.PI*.5); q.closePath(); q.fill(); q.stroke(); }); }
    q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = night ? '#24383E' : dw ? '#3F6650' : '#2F4A45'; for (let i = 0; i < 13; i++) { const x = -10 + i*42 + R()*14, hh = 46 + R()*44; if (x > 150 && x < 330) continue; q.beginPath(); q.moveTo(x, 172 - hh); q.lineTo(x + 20, 176); q.lineTo(x - 20, 176); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = night ? '#33505A' : dw ? '#6E9460' : '#3F5F4A'; q.beginPath(); q.moveTo(0, 176); q.quadraticCurveTo(w/2, 150, w, 176); q.lineTo(w, 244); q.lineTo(0, 244); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#8A6A44'; q.beginPath(); q.ellipse(w/2, 128, 78, 15, 0, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#C9A46A'; q.beginPath(); q.ellipse(w/2, 124, 78, 14, 0, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = '#8A6A44'; q.lineWidth = 1.5; q.beginPath(); q.ellipse(w/2, 124, 48, 8, 0, 0, TAU); q.stroke(); q.beginPath(); q.ellipse(w/2, 124, 22, 3.5, 0, 0, TAU); q.stroke();
    q.strokeStyle = INK; q.lineWidth = 2.5; q.fillStyle = '#6B4A32'; q.fillRect(0, 240, w, h - 240); for (let i = 0; i < 6; i++) { q.fillStyle = i % 2 ? '#74523A' : '#6B4A32'; q.fillRect(0, 240 + i*57, w, 57); q.strokeStyle = '#4A3222'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(0, 240 + i*57); q.lineTo(w, 240 + i*57); q.stroke(); for (let k = 0; k < 3; k++) { const x = R()*w, y = 250 + i*57 + R()*36; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 20 + R()*40, y); q.stroke(); } }
    if (night) { q.fillStyle = 'rgba(28,34,80,.3)'; q.fillRect(0, 240, w, h - 240); } if (dw) { q.fillStyle = 'rgba(246,190,120,.16)'; q.fillRect(0, 240, w, h - 240); }
    q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 240); q.lineTo(w, 240); q.stroke(); return cv; };
  const brambleTo = (q, x, y) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round'; const stem = (wd, col) => { q.beginPath(); q.moveTo(-60, 8); q.bezierCurveTo(-34, -24, -12, 18, 12, -6); q.bezierCurveTo(28, -22, 44, 12, 60, -4); q.lineWidth = wd; q.strokeStyle = col; q.stroke(); }; stem(10, INK); stem(5.5, '#4E7F5A');
    [[-44, -4, -1], [-22, 2, 1], [0, 2, -1], [24, -10, 1], [46, 4, -1]].forEach(([tx, ty, s]) => { q.beginPath(); q.moveTo(tx - 6, ty); q.lineTo(tx + 1, ty - 13*s); q.lineTo(tx + 6, ty); q.closePath(); q.fillStyle = '#8FCB8A'; q.strokeStyle = INK; q.lineWidth = 2; q.fill(); q.stroke(); }); q.restore(); };
  const txt = (s2, x, y, col, mw) => { g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = INK; g.strokeText(s2, x, y, mw); g.fillStyle = col; g.fillText(s2, x, y, mw); };
  const pill = (x, y, ww, hh, fill) => { g.fillStyle = fill || 'rgba(20,32,24,.62)'; g.strokeStyle = INK; g.lineWidth = 2; rr(g, x, y, ww, hh, hh/2); g.fill(); g.stroke(); };
  const bar = (y, frac, col, low) => { g.fillStyle = '#2B2A26'; rr(g, w/2 - 112, y - 2, 224, 16, 8); g.fill(); g.fillStyle = '#4A4438'; rr(g, w/2 - 110, y, 220, 12, 6); g.fill(); if (frac > 0.005) { g.fillStyle = low && Math.sin(t*10) > 0 ? '#FFD27A' : col; rr(g, w/2 - 110, y, Math.max(8, 220*clamp(frac, 0, 1)), 12, 6); g.fill(); } };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.86)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, w/2, h/2 - 92, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.filter(Boolean).forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 56 + i*23, w - 28));
    g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 19); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, TOUCH ? 'How to play' : 'How to play (H)', w/2, HB.y + 25);
    const mo = moonOpen() && !__skip; g.fillStyle = mo ? '#2A3358' : '#6E7186'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, MB.x, MB.y, MB.w, MB.h, 19); g.fill(); g.stroke(); backTo(g, MB.x + 13, MB.y + 7, 18, 24, 'moon'); g.fillStyle = '#F1E2C4'; g.font = '700 15px '+A.font; A.FT(g, (moon && !dawn && st == 'over' ? 'Trail again' : 'Moon Trail') + (TOUCH ? '' : ' (N)'), w/2 + 14, MB.y + 25, 116);
    if (mo) { const dn = dawnOpen(); g.fillStyle = dn ? '#B8553A' : '#6E7186'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, DB.x, DB.y, DB.w, DB.h, 19); g.fill(); g.stroke(); backTo(g, DB.x + 13, DB.y + 7, 18, 24, 'sun'); g.fillStyle = '#FBF3DE'; g.font = '700 15px '+A.font; A.FT(g, (moon && dawn && st == 'over' ? 'Trail again' : 'Dawn Trail') + (TOUCH ? '' : ' (D)'), w/2 + 14, DB.y + 25, 116); if (!dn) { g.font = '600 12px '+A.font; g.fillStyle = '#fff'; A.FT(g, 'Opens when you finish the Moon Trail', w/2, DB.y + DB.h + 18, w - 28); } }
    if (!mo) { g.font = '600 12px '+A.font; g.fillStyle = '#fff'; A.FT(g, __skip ? 'Finish your saved game first' : 'Opens when you reach stage 3', w/2, MB.y + MB.h + 18, w - 28); } };
  const fxStep = dt => { if (overT > 0) overT -= dt; leaveT = Math.max(0, leaveT - dt); hitT = Math.max(0, hitT - dt); atkT = Math.max(0, atkT - dt); hurtT = Math.max(0, hurtT - dt); blockT = Math.max(0, blockT - dt); healT = Math.max(0, healT - dt); foeIn = Math.max(0, foeIn - dt); beatT = Math.max(0, beatT - dt); swT = Math.max(0, swT - dt); for (const f of flyers) f.t += dt; flyers = flyers.filter(f => f.t < .45);
    if (banT > 0) { banT -= dt; if (banT <= 0 && banQ.length) { banTxt = banQ.shift(); banT = 1.6; } }
    for (const f of fx) f.t -= dt; fx = fx.filter(f => f.t > 0); for (const p of parts) { p.life -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 260*dt; } parts = parts.filter(p => p.life > 0);
    if (deck) for (const cd of deck) { const tg = cd.up || peekT > 0 ? 1 : 0; if (cd._f == null) cd._f = tg; cd._f = A.lowFx ? tg : (cd._f < tg ? Math.min(tg, cd._f + dt*7) : Math.max(tg, cd._f - dt*7)); if (cd.gone) cd._g = A.lowFx ? 1 : Math.min(1, (cd._g || 0) + dt*3.5); }
    if (foe) { const k = Math.min(1, dt*9), fm = foeMax(), a = clamp(foeHp/fm, 0, 1), b = clamp(myHp/myMax, 0, 1); dFoe = A.lowFx ? a : dFoe + (a - dFoe)*k; dMy = A.lowFx ? b : dMy + (b - dMy)*k; } };
  const draw = () => { if (!bgCv) bgCv = mkBg(0); if (moon && !dawn && !bgN) bgN = mkBg(1); if (moon && dawn && !bgD) bgD = mkBg(2); g.save(); if (hurtT > 0 && !A.lowFx) g.translate(Math.sin(t*70)*4*hurtT/.45, 0); g.drawImage(moon ? (dawn ? bgD : bgN) : bgCv, 0, 0, w, h);
    if (foe) { const sx = hitT > 0 && !A.lowFx ? Math.sin(t*75)*7*hitT/.32 : 0, lunge = atkT > 0 && !A.lowFx ? Math.sin((1 - atkT/.3)*Math.PI)*20 : 0, drop = foeIn > 0 ? -Math.pow(foeIn/.45, 2)*150 : 0, bob = Math.sin(t*3)*2.5;
      g.fillStyle = 'rgba(20,20,20,.28)'; g.beginPath(); g.ellipse(w/2, 122, 40, 7, 0, 0, TAU); g.fill();
      g.save(); g.translate(w/2 + sx, 76 + bob + lunge + drop); if (beatT > 0 || won) { const k = won ? 1 - beatT/.7 : 0; g.globalAlpha = Math.max(0, 1 - k); if (!A.lowFx) { g.rotate(k*1.2); g.translate(0, k*30); } } if (hitT > 0) g.scale(1 + hitT*.25, 1 - hitT*.25); faceTo(g, foe.n, 104, true); g.restore(); if (moon && guard && !won) brambleTo(g, w/2, 104);
      g.textAlign = 'center'; g.font = '700 14px '+A.font; txt(foe.n+(moon ? ' · rival '+Math.min(TRL().length, stage + (won ? 0 : 1))+' of '+TRL().length : ' · stage '+(stage + (won ? 0 : 1)))+' · hits for '+foe.atk, w/2, 151, '#FBF7EE', w - 150);
      bar(158, dFoe, '#E0563F'); g.font = '700 10px '+A.font; g.fillStyle = '#FBF7EE'; g.fillText(Math.max(0, Math.ceil(foeHp*10)/10)+' / '+foeMax(), w/2, 168);
      if (banT > 0) { g.font = '700 14px '+A.font; const bw = Math.min(w - 30, g.measureText(banTxt).width + 30); pill(w/2 - bw/2, 178, bw, 24, '#F6D365'); g.fillStyle = INK; g.fillText(banTxt, w/2, 195, w - 50); } else { g.font = '600 13px '+A.font; txt(turnMsg, w/2, 195, '#FBF7EE', w - 30); }
      bar(206, dMy, healT > 0 ? '#9BE08A' : '#4FAE5F', st == 'play' && myHp > 0 && myHp <= foe.atk && !shield); if (hurtT > 0) { g.globalAlpha = hurtT/.45*.6; g.fillStyle = '#E0563F'; rr(g, w/2 - 110, 206, 220, 12, 6); g.fill(); g.globalAlpha = 1; }
      g.font = '700 10px '+A.font; g.fillStyle = '#FBF7EE'; g.fillText(Math.max(0, Math.round(myHp))+' / '+myMax, w/2, 216);
      g.font = '700 12px '+A.font; const lab = 'YOUR CRITTERS', n = Math.min(shield || 0, 6), lw2 = g.measureText(lab).width, tw = lw2 + (n ? 8 + n*15 : 0); g.textAlign = 'left'; txt(lab, w/2 - tw/2, 236, '#D5F367'); for (let i = 0; i < n; i++) sign(g, 2, w/2 - tw/2 + lw2 + 14 + i*15, 232 - (blockT > 0 && i == n - 1 ? Math.sin(blockT*12)*2 : 0), 12); if (moon && cheer) { sign(g, 4, w/2 - tw/2 - 34, 231 + Math.sin(t*6)*1.5, 13); g.font = '700 11px '+A.font; txt('x2', w/2 - tw/2 - 25, 236, '#F6D365'); } g.textAlign = 'center'; }
    if (deck) { const L = layout(), look = skNow(); deck.forEach((cd, i) => { let x = L.ox + (i % L.cols)*(L.cw+8), y = L.oy + Math.floor(i / L.cols)*(L.ch+8); const f = cd._f == null ? (cd.up ? 1 : 0) : cd._f, gn = cd.gone ? (cd._g == null ? 1 : cd._g) : 0; if (gn >= 1) { g.strokeStyle = 'rgba(43,42,38,.35)'; g.lineWidth = 1.5; g.setLineDash([4, 5]); rr(g, x + 3, y + 3, L.cw - 6, L.ch - 6, 8); g.stroke(); g.setLineDash([]); return; }
        if (swT > .85 && !A.lowFx && (i == swA || i == swB)) { const o = i == swA ? swB : swA, k = (swT - .85)/.35, e = k*k*(3 - 2*k); x += ((o % L.cols) - (i % L.cols))*(L.cw+8)*e; y += (Math.floor(o / L.cols) - Math.floor(i / L.cols))*(L.ch+8)*e + (i == swA ? -1 : 1)*Math.sin(e*Math.PI)*16; }   /* 43k: the two swapped cards trade places */
        const sc = Math.max(.04, Math.abs(1 - 2*f)); g.save(); g.translate(x + L.cw/2, y + L.ch/2); g.scale(sc*(1 + gn*.18), 1 + gn*.18); g.globalAlpha = 1 - gn; g.translate(-L.cw/2, -L.ch/2); if (f > .5) frontTo(g, cd, 0, 0, L.cw, L.ch); else backTo(g, 0, 0, L.cw, L.ch, look);
        if (i == cur && st == 'play' && !cd.gone) { g.strokeStyle = '#D5F367'; g.lineWidth = 3; rr(g, -3, -3, L.cw + 6, L.ch + 6, 11); g.stroke(); }
        if (swT > 0 && (i == swA || i == swB)) { g.strokeStyle = '#FF9A5A'; g.lineWidth = 3.5; g.setLineDash([7, 5]); rr(g, -5, -5, L.cw + 10, L.ch + 10, 12); g.stroke(); g.setLineDash([]); } g.restore(); }); }
    for (const f of flyers) { const k = clamp((f.t - .14)/.3, 0, 1), e = k*k*(3 - 2*k), x = f.x + (w/2 - f.x)*e, y = f.y + (84 - f.y)*e - Math.sin(e*Math.PI)*34; if (k <= 0) continue; g.save(); g.translate(x, y); g.globalAlpha = k > .85 ? (1 - k)/.15 : 1; faceTo(g, f.n, 40 - 10*e); g.restore(); }
    for (const p of parts) { g.globalAlpha = Math.min(1, p.life*2.5); g.fillStyle = p.col; g.fillRect(p.x - p.sz/2, p.y - p.sz/2, p.sz, p.sz); } g.globalAlpha = 1;
    for (const f of fx) { g.globalAlpha = Math.min(1, f.t*2.4); g.font = '800 '+(f.txt.length > 4 ? 16 : 24)+'px '+A.font; g.textAlign = 'center'; txt(f.txt, f.x, f.y - (.9 - f.t)*30, f.col); } g.globalAlpha = 1;
    g.textAlign = 'center'; g.font = '700 14px '+A.font; const sT = A.fmt(score||0), sw = Math.max(64, g.measureText(sT).width + 26); pill(10, 10, sw, 26); g.fillStyle = '#FBF7EE'; g.fillText(sT, 10 + sw/2, 28); const rT = moon ? (dawn ? 'Dawn Trail ' : 'Moon Trail ') + (beat||0) + ' / ' + TRL().length : 'Rivals beaten ' + (beat||0); const rw = g.measureText(rT).width + 26; pill(w - 10 - rw, 10, rw, 26); g.fillStyle = '#FBF7EE'; g.fillText(rT, w - 10 - rw/2, 28);
    if (st == 'play') { g.font = '600 12px '+A.font; g.fillStyle = '#F1E2C4'; g.fillText(moon ? (peekT > 0 ? 'Look at the cards...' : 'Twist: ' + foe.d) : TOUCH ? 'Tap two cards to find a pair' : 'Click two cards, or arrow keys and Space', w/2, 520, w - 24); const leg = moon && dawn ? [[0, 'attack'], [1, 'heal'], [2, 'block'], [4, 'next pair x2']] : moon ? [[0, 'attack'], [1, 'heal'], [2, 'block'], [3, 'shows the cards']] : [[0, 'attack'], [1, 'heal'], [2, 'blocks one hit']]; g.textAlign = 'left'; const ws = leg.map(it => 18 + g.measureText(it[1]).width), tot = ws.reduce((s2, v) => s2 + v, 0) + 28; let X = w/2 - tot/2; leg.forEach((it, i) => { sign(g, it[0], X + 6, 542, 12); g.fillStyle = '#F1E2C4'; g.fillText(it[1], X + 17, 546); X += ws[i] + 14; }); g.textAlign = 'center'; g.fillText('Pairs ' + pairs + ' · Misses ' + misses, w/2, 568);
      if (moon && !won) { g.font = '700 12px '+A.font; pill(LV.x, LV.y, LV.w, LV.h, leaveT > 0 ? '#F6D365' : undefined); g.fillStyle = leaveT > 0 ? INK : '#FBF7EE'; g.fillText(leaveT > 0 ? (TOUCH ? 'Tap again' : 'Again? (G)') : (TOUCH ? 'Leave trail' : 'Leave trail (G)'), LV.x + LV.w/2, LV.y + 16, LV.w - 12); } }
    g.restore(); g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    if (st == 'ready') overlay('CRITTER CARDS', __skip ? ['Saved game', TOUCH ? 'Tap to continue' : 'Click or press Space to continue'] : ['Flip two cards to find a pair.', 'A pair makes that critter attack the rival.', 'A miss lets the rival hit back.', TOUCH ? 'Tap to start' : 'Click or press Space to start']);
    if (st == 'over' && moon) { overlay(mDone ? 'TRAIL DONE' : left ? 'TRAIL LEFT' : 'TRAIL OVER', [A.fmt(score||0)+' trail points · rivals beaten '+beat+' of '+TRL().length, 'Pairs ' + pairs + ' · misses ' + misses + (mDone ? ' · health bonus added' : ''), mDone && medGot ? MEDN[medGot] + ' medal' + (medUp ? ' (new)' : '') + (medGot == 3 ? ' · ' + MED_GOLD + ' misses or fewer' : medGot == 2 ? ' · gold needs ' + MED_GOLD + ' misses or fewer' : ' · silver needs ' + MED_SILVER + ' misses or fewer') : '', newSk ? 'New card back: ' + newSk : newMd ? (newMdN > 1 ? newMdN + ' new medals (see the Medals page)' : 'New: ' + newMd) : (score > 0 && score >= rn(dawn ? 'db' : 'mb') ? 'Your best trail on this device' : ''), overT > 0 ? '' : (TOUCH ? 'Tap for a classic battle' : 'Click or press Space for a classic battle')], dawn ? '#F6D365' : '#F1E2C4'); if (mDone && medGot) medalTo(g, w/2, 138 + (A.lowFx ? 0 : Math.sin(t*3)*2), 22, medGot); }
    else if (st == 'over') overlay('BATTLE OVER', [A.fmt(score||0)+' points · reached stage '+(stage+1), 'Rivals beaten ' + beat + ' · pairs ' + pairs + ' · misses ' + misses, newMd ? (newMdN > 1 ? newMdN + ' new medals (see the Medals page)' : 'New: ' + newMd) : '', newSk ? 'New card back: ' + newSk : (score > 0 && score >= rn('bs') ? 'Your best score on this device' : ''), overT > 0 ? '' : (TOUCH ? 'Tap to battle again' : 'Click or press Space to battle again')]); };
  const offL = A.loop(dt => { A.mood(() => ({danger: st=="play" && foe && myHp>0 && myHp<=foe.atk, boss: false})); t += dt; lock = Math.max(0, lock - dt);
    if (st == 'play' && !quiz) { if (pend && (pend.t -= dt) <= 0) settle(); if (peekT > 0) peekT = Math.max(0, peekT - dt); if (nextT > 0 && (nextT -= dt) <= 0) { nextT = 0; if (moon && stage >= TRL().length) { score += 50*Math.max(0, Math.round(myHp)); st = 'over'; moonEnd(true); } else nextFoe(); } }
    fxStep(dt); draw(); });
  // ---- How to play card (rules, the ten critters, the rivals met, records, card backs) ----
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = (pg, kb) => { if (helpOpen || st == 'play') return; helpOpen = true; helpPage = pg == 3 ? 3 : pg == 2 ? 2 : pg == 1 ? 1 : 0; const mk = (tag, css, s2) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (s2 != null) e.textContent = s2; return e; };
    const cvs = (px, fn) => { const cv = document.createElement('canvas'); cv.width = px*2; cv.height = px*2; cv.style.cssText = 'width:'+px+'px;height:'+px+'px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'cb-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:462px;max-height:576px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp; card.tabIndex = -1; card.style.outline = 'none'; if (kb) setTimeout(() => { try { if (helpEl && helpEl.contains(card) && !helpEl.contains(document.activeElement)) card.focus({preventScroll:true}); } catch(e2) {} }, 0);   /* 43k: opened with H, the next Tab lands on the card's first button */
    const finish = () => { helpEl.appendChild(card); const stl = mk('style', '', '[data-gp=cb-card] button:focus-visible{outline:3px solid #D9604A;outline-offset:1px}'); helpEl.appendChild(stl); wrapEl.appendChild(helpEl); };   /* the style sits AFTER the card: helpEl.firstChild is still the card */
    const line = (hd, tx) => { const d = mk('div', 'font-size:12px;line-height:1.25;margin:0 0 3px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    { const hd = mk('div', 'display:flex;align-items:center;gap:6px;margin:0 0 3px'); hd.appendChild(mk('div', 'font-size:17px;font-weight:700;flex:1;line-height:1.15', helpPage == 3 ? 'Medals' : helpPage == 2 ? 'Dawn Trail' : helpPage ? 'Moon Trail' : 'How to play'));
      [['How to play', 0], ['Moon Trail', 1], ['Dawn Trail', 2], ['Medals', 3]].forEach(([n, i]) => { const tb = mk('button', 'border:1.5px solid '+INK+';border-radius:999px;padding:1px 8px;font-family:'+A.font+';font-weight:700;font-size:11.5px;line-height:1.3;white-space:nowrap;cursor:pointer;color:'+(helpPage == i ? '#fff' : '#015640')+';background:'+(helpPage == i ? '#015640' : '#EDE9D8'), n); tb.dataset.gp = 'cb-tab' + i; tb.dataset.live = '1'; tb.onclick = () => { let kb = false; try { kb = tb.matches(':focus-visible'); } catch(e2) {} closeHelp(); openHelp(i); if (kb && helpEl) { const nb = helpEl.querySelector('[data-gp=cb-tab' + i + ']'); if (nb) nb.focus(); } }; hd.appendChild(tb); }); card.appendChild(hd); }
    if (helpPage == 3) {   /* 47c: the Medals page */
      card.appendChild(mk('div', 'font-size:12px;line-height:1.3;margin:0 0 5px', 'Medals come from your records on this device, so the ones you earned before are already here. Bronze is 1 medal point, silver 2, gold 3.'));
      if (recBad) { const bd = mk('div', 'font-size:12px;font-weight:700;color:#7A3B2E;margin:0 0 5px', 'Your records could not be read, so no medals are shown. Nothing was changed.'); bd.dataset.gp = 'cb-mbad'; card.appendChild(bd); }
      const bx = mk('div', 'display:grid;gap:4px'); bx.dataset.gp = 'cb-meds';
      MDS.forEach(e => { const lv = mdOf(e), tr0 = e.trail != null, val = tr0 ? lv : rn(e.k), d = mk('div', 'display:flex;align-items:center;gap:6px;background:'+(lv ? '#F6EFD2' : '#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:2px 8px'); d.dataset.md = e.k; d.dataset.m = String(lv); d.dataset.v = String(val);
        const tx = mk('div', 'flex:1;min-width:0'); tx.append(mk('div', 'font-size:13px;font-weight:700;line-height:1.15', e.n), mk('div', 'font-size:11px;font-weight:600;line-height:1.2', e.lab + ': ' + (tr0 ? (lv ? MEDN[lv] + ' medal' : (e.trail ? dawnOpen() : moonOpen()) ? 'not finished yet' : 'not open yet') : A.fmt(val)))); d.appendChild(tx);
        [1, 2, 3].forEach(tr => { const got = lv >= tr, cell = mk('div', 'width:70px;text-align:center;flex:none'); cell.dataset.tier = String(tr); cell.dataset.got = got ? '1' : '0'; cell.append(cvs(30, q => medalTo(q, 15, 14, 11, got ? tr : 0)), mk('div', 'font-size:10px;font-weight:700;line-height:1.1;white-space:nowrap', tr0 ? (tr == 1 ? 'finish it' : (tr == 2 ? MED_SILVER : MED_GOLD) + ' misses') : A.fmt(e.lim[tr - 1]))); d.appendChild(cell); });
        bx.appendChild(d); });
      card.appendChild(bx);
      { const pN = mPts(), has = pN >= RIB_NEED, pr = mk('div', 'display:flex;align-items:center;gap:8px;margin:5px 0 0;background:#DCE8EC;border:1.5px solid '+INK+';border-radius:8px;padding:2px 8px;font-size:12px;line-height:1.25'); pr.dataset.gp = 'cb-mpts'; pr.dataset.pts = String(pN); pr.dataset.rib = has ? '1' : '0'; const rc = cvs(34, q => backTo(q, 6, 2, 22, 29, 'ribbon')); rc.style.margin = '0'; rc.style.opacity = has ? '1' : '.55';
        const tx = mk('div', 'flex:1'); tx.append(mk('b', '', 'Medal points: ' + pN + ' of ' + MDS.length*3 + '. '), document.createTextNode(has ? 'You have the Ribbon card back. Pick it on the How to play page.' : RIB_NEED + ' medal points earn the Ribbon card back.')); pr.append(rc, tx); card.appendChild(pr); }
      const ok3 = mk('button', 'display:block;margin:6px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok3.dataset.gp = 'cb-ok'; ok3.dataset.live = '1'; ok3.onclick = closeHelp; card.appendChild(ok3);
      finish(); return; }
    if (helpPage >= 1) { const D = helpPage == 2, open2 = D ? dawnOpen() : moonOpen(), TR = D ? DAWN : MOON, kk = D ? {b:'db', n:'dn', m:'dm', w:'dw'} : {b:'mb', n:'mn', m:'mm', w:'mw'};
      const MEDLINE = 'Finish a trail for a bronze medal. ' + MED_SILVER + ' misses or fewer is silver, ' + MED_GOLD + ' or fewer is gold. A gold medal earns the Crown card back.';
      if (D) { line('Trail.', 'Four dawn rivals in a row with new twists. It opens when you finish the Moon Trail. You get a first look at the cards here too.');
        line('Otter.', 'This card is only dealt on this trail. A pair of Otters cheers your critters on: the next pair you find hits twice as hard.');
        line('Points.', 'Dawn points have their own best score and earn no tickets. Finish the trail and each health point left is worth 50.');
        line('Medals.', MEDLINE);
        line('Leaving.', (TOUCH ? 'Leave trail at the top left, tapped twice, ends a trail early.' : 'Leave trail at the top left (or G), pressed twice, ends a trail early.') + ' A trail is not saved. Your battles are, as before.'); }
      else { line('Trail.', 'Four night rivals in a row, and each one has a twist. Every time cards are dealt you see them for a moment before they turn over.');
        line('Firefly.', 'This card is only dealt on the trail. A pair of Fireflies shows you the cards that are left one more time.');
        line('Points.', 'Trail points are kept apart from battles: they have their own best score and earn no tickets. Finish the trail and each health point left is worth 50.');
        line('Medals.', MEDLINE);
        line('Leaving.', (TOUCH ? 'Leave trail at the top left, tapped twice, ends a trail early.' : 'Leave trail at the top left (or G), pressed twice, ends a trail early.') + ' A trail is not saved. Your battles are, as before.'); }
      card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'The ' + (D ? 'dawn' : 'night') + ' rivals (you see one here after you meet it)'));
      const mg = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); mg.dataset.gp = D ? 'cb-dawn' : 'cb-moon'; const mm = rn(kk.m);
      TR.forEach((f, i) => { const met = mm > i, d = mk('div', 'background:'+(met ? (D ? '#F6E3C8' : '#DCDFEE') : '#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px 3px;font-size:10.5px;font-weight:700;line-height:1.15'); d.dataset.mfoe = met ? '1' : '0';
        d.append(cvs(40, q => { q.translate(20, 23); if (met) faceTo(q, f.n, D ? 34 : 38, true); else { q.fillStyle = '#B9B3A0'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(0, -2, 12, 0, TAU); q.fill(); q.stroke(); q.fillStyle = INK; q.font = '700 16px '+A.font; q.textAlign = 'center'; q.fillText('?', 0, 4); } }), mk('div', '', met ? f.n : 'Rival ' + (i + 1)), mk('div', 'font-weight:600', met ? f.hp + ' health, hits for ' + f.atk : 'not met'), mk('div', 'font-weight:600;color:#7A3B2E', met ? f.d : '')); mg.appendChild(d); });
      card.appendChild(mg);
      const fr = mk('div', 'display:flex;align-items:center;gap:8px;margin:5px 0 0;background:'+(D ? '#F6DCC0' : '#F3E9B8')+';border:1.5px solid '+INK+';border-radius:8px;padding:2px 8px;font-size:12px;line-height:1.25'); fr.dataset.gp = D ? 'cb-otter' : 'cb-fly'; const fc = cvs(34, q => { q.translate(17, 18); faceTo(q, D ? 'Otter' : 'Firefly', 30); }); fc.style.margin = '0'; fr.append(fc, mk('div', '', D ? 'Otter: attack 2, and the next pair hits twice as hard.' : 'Firefly: attack 1, and a pair shows the cards again.')); card.appendChild(fr);
      const g2 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;margin:5px 0 0'); g2.dataset.gp = 'cb-mrec';
      [['Best trail score', A.fmt(rn(kk.b)), kk.b], ['Most rivals beaten', Math.min(TR.length, rn(kk.n)) + ' of ' + TR.length, kk.n], ['Trails finished', A.fmt(rn(kk.w)), kk.w]].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', v), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.mrec = k; g2.appendChild(d); });
      { const md = medOf(D), d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px;display:flex;align-items:center;justify-content:center;gap:5px'), mc = cvs(26, q => medalTo(q, 13, 12, 9.5, md)); mc.style.margin = '0'; d.append(mc, mk('div', 'font-size:10.5px;font-weight:700;line-height:1.15;text-align:left', md ? MEDN[md] + ' medal' : 'No medal yet')); d.dataset.gp = 'cb-medal'; d.dataset.medal = String(md); g2.appendChild(d); }
      card.appendChild(g2);
      const can = open2 && !__skip && overT <= 0, sb = mk('button', 'display:block;margin:7px auto 0;border:2px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:'+(can ? 'pointer' : 'default')+';background:'+(can ? (D ? '#B8553A' : '#2A3358') : '#B9B3A0')+';color:#FBF3DE', D ? 'Start the Dawn Trail' : 'Start the Moon Trail'); sb.dataset.gp = 'cb-mstart'; sb.dataset.live = '1'; sb.dataset.open = can ? '1' : '0'; if (can) sb.onclick = () => { moonStart(D); }; card.appendChild(sb);
      const nt = mk('div', 'font-size:12px;font-weight:600;text-align:center;margin:3px 0 0', D ? (!open2 ? 'Finish the Moon Trail to open the Dawn Trail.' : __skip ? 'You have a saved battle waiting. Finish it first.' : rn('dw') >= 1 ? 'You finished the Dawn Trail and have the Sun card back.' : 'Finish this trail once to earn the Sun card back.') : (!open2 ? 'Reach stage 3 in a battle to open the Moon Trail.' : __skip ? 'You have a saved battle waiting. Finish it first.' : rn('mw') >= 1 ? 'You finished the trail and have the Moon card back.' : 'Finish the trail once to earn the Moon card back.')); nt.dataset.gp = 'cb-mnote'; card.appendChild(nt);
      const ok1 = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok1.dataset.gp = 'cb-ok'; ok1.dataset.live = '1'; ok1.onclick = closeHelp; card.appendChild(ok1);
      finish(); return; }
    line('Goal.', 'Beat rival after rival. Each one is tougher and worth a bigger bonus.');
    line('Flip.', (TOUCH ? 'Tap two cards.' : 'Click two cards, or move with the arrow keys and flip with Space.') + ' If they are the same critter, it attacks the rival and the pair leaves the table.');
    line('Miss.', 'If they are different they turn back over and the rival hits you. Remember where they were.');
    line('Signs.', 'Claws are the attack. A heart heals your critters. A shield blocks the next hit, then it is used up.');
    line('End.', 'The battle ends when your critters have no health left. When every pair is found, fresh cards are dealt.');
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:3px 0 2px', 'The critters'));
    const cg = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:3px;text-align:center'); cg.dataset.gp = 'cb-crit';
    CARDS.forEach(cd => { const d = mk('div', 'background:#F1E2C4;border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px 2px;font-size:10.5px;font-weight:700;line-height:1.15'); d.dataset.crit = cd.n; d.append(cvs(28, q => { q.translate(14, 16); faceTo(q, cd.n, 28); }), mk('div', '', cd.n), mk('div', 'font-weight:600', 'attack ' + cd.dmg + (cd.heal ? ', heal ' + cd.heal : '') + (cd.shield ? ', shield' : ''))); cg.appendChild(d); });
    card.appendChild(cg);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'The rivals (you see one here after you meet it)'));
    const fg = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:3px;text-align:center'); fg.dataset.gp = 'cb-foes'; const bst = rn('bst');
    FOES.forEach((f, i) => { const met = bst > i, d = mk('div', 'background:'+(met ? '#E6DCEB' : '#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:1px 1px 2px;font-size:10px;font-weight:700;line-height:1.12'); d.dataset.foe = met ? '1' : '0';
      d.append(cvs(28, q => { q.translate(14, 16); if (met) faceTo(q, f.n, 27, true); else { q.fillStyle = '#B9B3A0'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(0, -2, 9, 0, TAU); q.fill(); q.stroke(); q.fillStyle = INK; q.font = '700 13px '+A.font; q.textAlign = 'center'; q.fillText('?', 0, 3); } }), mk('div', '', met ? f.n.replace(/^(Sneaky|Grumpy|Desert|Swamp|Pixel) | the Mighty$/g, '') : 'Stage ' + (i + 1)), mk('div', 'font-weight:600', met ? f.hp + ' health' : 'not met'), mk('div', 'font-weight:600', met ? 'hits for ' + f.atk : '')); fg.appendChild(d); });
    card.appendChild(fg);
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:3px;text-align:center;margin:5px 0 0'); grid.dataset.gp = 'cb-rec';
    [['Best score', rn('bs'), 'bs'], ['Best stage', rn('bst'), 'bst'], ['Rivals beaten', rn('f'), 'f'], ['Pairs found', rn('p'), 'p'], ['Battles', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px'); d.append(mk('div', 'font-size:15px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:13px;font-weight:700;margin:4px 0 2px', 'Your card back (stages, trails and medals earn more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat('+SK.length+',1fr);gap:4px'); const now = skNow();
    SK.forEach(e => { const ok2 = skOpen(e), bt = mk('button', 'border:'+(now == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(now == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:9px;color:#015640;cursor:'+(ok2 ? 'pointer' : 'default')+';opacity:'+(ok2 ? 1 : .55)); bt.dataset.sk = e.k; if (ok2) bt.dataset.live = '1'; bt.dataset.open = ok2 ? '1' : '0';
      bt.append(cvs(30, q => backTo(q, 5, 2, 20, 26, e.k)), mk('div', 'white-space:nowrap', ok2 ? e.n : e.rib ? RIB_NEED + ' points' : e.crown ? 'Gold medal' : e.sun ? 'Dawn Trail' : e.moon ? 'Moon Trail' : 'Stage ' + e.need)); if (ok2) bt.onclick = () => { REC.sk = e.k; saveRec(); closeHelp(); openHelp(0); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'cb-ok'; ok.dataset.live = '1'; ok.onclick = closeHelp; card.appendChild(ok);
    finish(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const cardBtns = () => helpEl ? [...helpEl.querySelectorAll('[data-live]')].filter(b2 => b2.dataset.open != '0') : [];
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { const L2 = cardBtns(); e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!L2.length) return; const i = L2.indexOf(document.activeElement), n = i < 0 ? (e.shiftKey ? L2.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + L2.length) % L2.length; try { L2[n].focus({preventScroll:true}); } catch(e2) {} return; }   /* 45g: Tab and Shift+Tab go round the card's open buttons and never leave it */
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat) closeHelp(); return; }
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { const f = document.activeElement; let live = false; try { live = e.key != 'Escape' && !!f && !!helpEl && helpEl.contains(f) && !!f.dataset.live && f.matches(':focus-visible'); } catch(e2) {}
    if (live) { e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* 43k: Enter or Space on a card button reached with Tab presses it (they used to close the card) */
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);
  A._dbg = A._dbg || {}; A._dbg.cards = { gp: () => ({st, stage, score, foe: foe && foe.n, foeHp, myHp, myMax, shield, pairs, misses, beat, won, lock, pend: pend ? (pend.m ? 'match' : 'miss') : '', open: open.length, cur, deck: deck ? deck.map(cd => ({n:cd.n, up:cd.up, gone:cd.gone})) : null, L: deck ? layout() : null, pops: fx.map(f => f.txt), parts: parts.length, ban: banT > 0 ? banTxt : '', banQ: banQ.slice(), helpOpen, HB, rec: REC, recBad, look: skNow(), newSk, overT, skip: __skip, touch: TOUCH, quiz: !!quiz, hitT, hurtT, moon, mDone, peekT, keep: !!keep, bad: !!badSnap, MB, swT, swA, swB, flyers: flyers.length, streak, moonOpen: moonOpen(), helpPage, dawn, guard, cheer, missRow, DB, dawnOpen: dawnOpen(), medGot, medUp, medM: medOf(false), medD: medOf(true), MED_GOLD, MED_SILVER, MDS, md: MDS.map(e => mdOf(e)), mpts: mPts(), RIB_NEED, newMd, newMdN, leaveT, left, LV, foc: document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.gp || document.activeElement.dataset.sk || '') : '', twist: foe && foe.tw || '', flips: deck ? deck.map(cd => cd._f || 0) : null}),
    help: pg => openHelp(pg), leave: () => leaveTap(), moon: () => moonStart(), dawn: () => moonStart(true), flip: i => flip(i), set: o => { if (o.overT != null) overT = o.overT; if (o.myHp != null) myHp = o.myHp; if (o.foeHp != null) foeHp = o.foeHp; if (o.shield != null) shield = o.shield; if (o.stage != null) stage = o.stage; if (o.lock != null) lock = o.lock; if (o.score != null) { score = o.score; if (!moon) api.score(score); } if (o.peekT != null) peekT = o.peekT; if (o.guard != null) guard = !!o.guard; if (o.cheer != null) cheer = !!o.cheer; if (o.missRow != null) missRow = o.missRow; if (o.misses != null) misses = o.misses; if (o.rec) { Object.assign(REC, o.rec); saveRec(); } if (o.leaveT != null) leaveT = o.leaveT; if (o.quiet) { md0 = MDS.map(e => mdOf(e)); pts0 = mPts(); } }, snap: () => snapNow(), art: {faceTo, backTo, frontTo, sign, brambleTo, medalTo} };
  // ---- save & resume (Save & leave, reloads, closing the browser) ----
  // Cards are saved face down (two cards caught face up used to stay up for good), and a save made while the next rival is on its way holds that rival fresh.
  // 41n: a save that waits on the start screen is handed back as it was (it used to be dropped when the game was closed there); a save that fails the check is never used and never written over until a new battle starts; the Moon Trail is not saved.
  const okSnap = o => !!o && typeof o == 'object' && o.v == 1 && Array.isArray(o.deck) && o.deck.every(cd => cd && typeof cd == 'object') && Number.isInteger(o.stage) && o.stage >= 0 && [o.foeHp, o.myHp, o.myMax, o.score].every(Number.isFinite) && o.myMax > 0 && o.score >= 0 && (o.shield == null || (Number.isFinite(o.shield) && o.shield >= 0));
  const snapNow = () => moon ? (badSnap || null) : (__skip && keep) ? keep : (st == 'play' || st == 'quiz') ? {v:1, deck: won ? [] : deck.map(cd => { const o = {n:cd.n, dmg:cd.dmg, up:false, gone:!!cd.gone}; if (cd.heal) o.heal = cd.heal; if (cd.shield) o.shield = cd.shield; return o; }), stage, foeHp: won ? hpOf(stage) : foeHp, myHp, myMax, shield, score, pairs, misses, beat} : (badSnap || null);
  api.snap && api.snap(snapNow);
  { const R0 = api.resume; if (R0 != null && !okSnap(R0)) badSnap = R0; else if (R0 && R0.v == 1) { try { keep = JSON.parse(JSON.stringify(R0)); ({deck, stage, foeHp, myHp, myMax, shield, score} = JSON.parse(JSON.stringify(R0))); shield = shield || 0; if (!(myHp > 0)) myHp = 1; pairs = R0.pairs || 0; misses = R0.misses || 0; beat = R0.beat || 0; foe = FOES[Math.min(stage, FOES.length-1)]; open = []; deck = (deck || []).map(cd => ({...cd, up:false})); if (!(foeHp > 0)) foeHp = hpOf(stage); if (!deck.length || deck.every(cd => cd.gone) || deck.some(cd => !FACES[cd.n])) deal(); turnMsg = foe.n+' is waiting'; dFoe = clamp(foeHp/hpOf(stage), 0, 1); dMy = clamp(myHp/myMax, 0, 1); api.score(score); __skip = true; st = 'ready'; } catch(e) { console.error('[save] cardbattle resume failed', e); badSnap = R0; keep = null; __skip = false; deck = null; foe = null; st = 'ready'; } } }
  return () => { offK(); offL(); window.removeEventListener('keydown', helpKey, true); closeHelp(); saveRec(); try { delete A._dbg.cards; } catch(e) {} };
}});
})();
