// Wilderland Arcade - STAR RANGER: an original alien-wave space shooter.
// Marching rows of space critters, dive-bombing swoopers, breakable rock bunkers, power-ups,
// a mini-boss every 5 waves and a big boss every 10 (with boss bars), Learn-mode questions between waves, touch controls.
// 40b (Games Polish, lap 1): drawn sky, critters, bosses, rocks, capsules and ship (house style), banners at the top, pops,
// a safety ring, own start / saved-run / end screens, How to play card, records and ship looks on this device (wl-space-rec).
// The rules (KIND, POW times, waves, bosses, shots, drops, scoring, the accuracy bonus) are the old lines.
// 42k (Games Polish, lap 2): a pause (round button, leaving the window), the wing mate flies and is hit where it is drawn, a continued run keeps its
// hit rate, Boss Rush (mode 'r': one boss after another, 3 ships, no points, tickets, stats or saves; own records rb / rg; opens after 3 games),
// card tabs, the Comet Tail ship, a dusk sky for the rush.
// 44i (Games Polish, lap 3): Captain Pincer, a third boss that only comes in a Boss Rush (every third boss; record pk), Enter pauses, H opens the card,
// Tab and Enter / Space work the card's buttons, mossy cracked rocks.
// 46a (Games Polish, lap 4): bronze, silver and gold medals read from the records already kept (highest wave, most bosses in one rush), a Medals page,
// the Red Claw ship for beating Captain Pincer (read from pk), the card opens in a pause (H or the button), bubbles pop with a ring on a rock.
// 48d (Games Polish, lap 5): Lady Glimmer, a lantern jellyfish, as boss 7 (14, 21 ...) of a Boss Rush (beams of light that are shown first; record jk),
// the Glow Wing ship for beating her, Leave this rush on a paused rush, a ring of sparks round the ship for a medal, banners that are no longer dropped.
// 50m (Games Polish, lap 6): a Medals button on every screen that has How to play, End this game on a paused Star Ranger game (asks twice),
// the ship leans into its turns, the Scout Pod wing mate for 5 rescued Wing Mates (records wm / wl), a line about Lady Glimmer after a rush of 6.
(function(){
const A = window.Arcade, C = A.C, el = A.el;
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const TAU = Math.PI*2;

A.register('space', { mount(host, api){
  const W = 480, H = 600;
  const wrap = el('div',{width:W+'px',height:H+'px',margin:'0 auto',fontFamily:A.font,userSelect:'none',position:'relative'}); wrap.dataset.gp = 'sr-wrap'; host.appendChild(wrap);
  const {c,g} = A.canvas(wrap,W,H); c.style.touchAction = 'none'; c.style.background = '#1B2140';
  const low = () => !!A.lowFx;
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  // ---------------- data ----------------
  // Space critters: bloop (basic), zapper (shoots more), shellback (tough), swooper (loves to dive)
  const KIND = {
    bloop:   {hp:1, pts:10, col:'#8DBF7A', shoot:.6,  n:'Bloop'},
    zapper:  {hp:1, pts:20, col:'#6FB6D9', shoot:1.6, n:'Zapper'},
    shell:   {hp:3, pts:40, col:'#E2B84A', shoot:.8,  n:'Shellback'},
    swooper: {hp:2, pts:30, col:'#D9799F', shoot:1, dive:2.2, n:'Swooper'},
  };
  const POW = {double:{n:'Double Shot',c:'#6FB6D9',t:15}, spread:{n:'Spread Shot',c:'#D9799F',t:12}, rapid:{n:'Rapid Fire',c:'#E2B84A',t:12}, shield:{n:'Shield',c:'#B9D98A',t:0}, rescue:{n:'Wing Mate',c:'#FBF7EE',t:0}};
  const PKEYS = Object.keys(POW);
  // ---------------- state ----------------
  let state = 'menu', wave = 0, score = 0, lives = 3, ship = {x:W/2, y:H-56, vx:0, inv:0}, wing = false, shield = 0, pw = {double:0, spread:0, rapid:0};
  let aliens = [], bullets = [], ebul = [], parts = [], drops = [], bunkers = [], stars = [], boss = null, fireT = 0, formX = 0, formDir = 1, formY = 0, stepT = 0, diveT = 3, banner = null, shake = 0, combo = 0, comboT = 0, hits = 0, shots = 0, quizOn = false;
  const keys = {}; let touchX = null, touching = false, tid = null;
  for (let i=0;i<70;i++) stars.push({x:Math.random()*W, y:Math.random()*H, z:.3+Math.random()*1.4});
  // 40b: banners wait their turn (three at most) and sit at the top, out of the way of the shots
  let banQ = [], pops = [], t = 0, clearT = 0, overT = 0, sureT = 0, kills = 0, lost = 0, bossK = 0, fin = 0, newSk = '', newBest = false, best0 = 0, helpOpen = false, helpEl = null, bgC = null, quiet = false, hold = false;
  /* 42k */ let mode = 'c', paused = false, padT = 0, readyT = 0, rN = 0, rDown = 0, rNew = false, wOff = 30, sh0 = 0, hi0 = 0, helpPage = 0, bgR = null;
  /* 46a */ let rings = [], newMed = 0, left = false;
  /* 50m */ let lean = 0, podNew = false; const POD_NEED = 5;
  const NEED_R = 3;
  /* 48d: the queue holds eight (a fourth banner was dropped) and skips words already showing or waiting */
  const say = (t2, s) => { const b = {t:t2, s, life:2.4}; if (banner && banner.life > .4) { if (banner.t == t2 || banQ.some(q => q.t == t2)) return; if (banQ.length < 8) banQ.push(b); banner.life = Math.min(banner.life, 1); } else banner = b; };
  const pop = (x, y, txt, col, big, life) => { pops.push({x:Math.max(34, Math.min(W-34, x)), y:Math.max(60, Math.min(H-50, y)), txt, col:col || '#FBF7EE', big:!!big, life:life || .9}); if (pops.length > 10) pops.shift(); };
  const lives0 = () => A.lives(A.D(7,5,3) + A.U('life'));
  const bulCap = () => Math.min(10, 3 + Math.floor(wave/3)) + (boss ? 6 : 0);   // max enemy shots on screen at once
  // ---------------- records (this device only, like wl-comets-rec). Nothing in them ever goes down. ----------------
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-space-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-space-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Ranger', need:0}, {k:'sky', n:'Sky Dart', need:2500}, {k:'ember', n:'Ember Wing', need:8000}, {k:'star', n:'Gold Star', need:20000}, {k:'comet', n:'Comet Tail', need:4, m:1}, {k:'claw', n:'Red Claw', need:1, p:1}, {k:'glow', n:'Glow Wing', need:1, j:1}];   /* ship looks, earned by your best score */
  const has = e => (e.j ? rn('jk') : e.p ? rn('pk') : e.m ? rn('rb') : rn('bs')) >= e.need;   /* 46a: a `p` look is earned by beating Captain Pincer (the count pk that was already kept) */
  /* 46a: medals are worked out from the records each time (no medal is stored): Star Ranger by the highest wave reached, Boss Rush by the most bosses in one rush */
  const WMED = [3, 6, 11], RMED = [1, 3, 6], MN = ['', 'bronze', 'silver', 'gold'], MC = ['', '#C98A52', '#C9C2AE', '#E2B84A'], MD = ['', '#9C6238', '#9A9482', '#9A7420'];
  const medOf = (v, L) => v >= L[2] ? 3 : v >= L[1] ? 2 : v >= L[0] ? 1 : 0, medW = () => medOf(rn('bw'), WMED), medR = () => medOf(rn('rb'), RMED);
  const medLine = m => { const r = m == 'r', L = r ? RMED : WMED, tr = r ? medR() : medW(); return tr >= 3 ? 'Gold medal: '+(r ? L[2]+' bosses in one rush' : 'wave '+L[2]+' reached') : 'Next: '+MN[tr+1]+' medal '+(r ? 'for '+L[tr]+(L[tr] == 1 ? ' boss' : ' bosses')+' in one rush' : 'at wave '+L[tr]); };   /* 42k: an `m` look is earned in a Boss Rush (most bosses in one rush) */
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && has(e) ? e.k : 'plain'; };
  const rOpen = () => rn('g') >= NEED_R;
  /* 50m: the Scout Pod, a wing mate with its own look, comes after 5 rescued Wing Mates (count wm); wl 0 switches back to the small copy of your ship */
  const podOpen = () => rn('wm') >= POD_NEED, podNow = () => podOpen() && REC.wl !== 0;
  /* 48d: a ring of sparks round the ship when a medal is earned in play (Animations on only) */
  const flourish = tr => { if (low() || !MC[tr]) return false; for (let i = 0; i < 18 && parts.length < 220; i++) { const a = i/18*TAU; parts.push({x:ship.x + Math.cos(a)*22, y:ship.y + Math.sin(a)*22, vx:Math.cos(a)*120, vy:Math.sin(a)*120, t:.8, c:i % 3 ? MC[tr] : '#FBF7EE'}); } rings.push({x:ship.x, y:ship.y, t:.55, T:.55, c:MC[tr], r:20, g:30}); return true; };
  const counts = () => !A.immortal && mode == 'c';   /* nothing is counted while an admin cannot be hit */
  // the best score, a new ship look, the best wave and the most critters in one game
  const track = v => { if (!counts()) return; if (wave > rn('bw')) { const m0 = medW(); REC.bw = wave; const m1 = medW(); if (m1 > m0) { newMed = m1; say(MN[m1].toUpperCase()+' MEDAL', 'Wave '+wave+' reached. See the Medals page in How to play.'); A.tone(784, .09, 'triangle', .04); flourish(m1); } } if (kills > rn('bn')) REC.bn = kills;
    if (v > rn('bs')) { const b4 = rn('bs'); REC.bs = v; if (best0 > 0 && !newBest) { newBest = true; if (state != 'over') say('NEW BEST SCORE'); } else if (!best0) newBest = true;
      const ne = SK.filter(e => !e.m && !e.p && !e.j && e.need > b4 && e.need <= v).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; if (state != 'over') say('NEW SHIP: ' + ne.n.toUpperCase(), 'Pick your ship in How to play'); saveRec(); } } };
  // ---------------- the saved run ----------------
  // 40b: a saved run stays saved until it is continued or a new game is being played; one that cannot be read is handed back untouched
  let saved = null, badSnap = null;
  { const R0 = api.resume; if (R0 != null) { const okN = (v, a, b) => typeof v == 'number' && v === v && v >= a && v <= b;
      if (typeof R0 == 'object' && (R0.wave || R0.v3) && okN(R0.wave, 0, 1e6) && okN(R0.score, 0, 1e15) && okN(R0.lives, 1, 1e3)) saved = R0; else { badSnap = R0; console.error('[save] space: a saved run that cannot be read is left alone'); } } }
  // ---------------- waves ----------------
  const makeBunkers = () => { bunkers = []; const n = A.D(4,4,3); for (let b=0;b<n;b++) { const bx = W*(b+1)/(n+1) - 24, by = H-140; const cells = [];
      for (let r=0;r<5;r++) for (let q=0;q<8;q++) { if (r==4 && q>=2 && q<=5) continue; if (r==0 && (q==0||q==7)) continue; cells.push({x:bx+q*6, y:by+r*6, hp:2, top:r==0 || (r==1 && (q==0||q==7))}); } bunkers.push(cells); } };
  const startWave = () => { if (mode == 'r') { rN++; wave = rN*5; } else wave++; sh0 = shots; hi0 = hits; aliens = []; ebul = []; boss = null; formX = 0; formY = 0; formDir = 1; diveT = 2.5; stepT = 0;
    const rk = mode == 'r' ? (rN % 7 == 0 ? 'jelly' : ['crab','mini','big'][rN % 3]) : '';   /* 48d: bosses 7, 14, 21 ... of a rush are Lady Glimmer; bosses 1 to 6 are who they were */   /* 44i: in a rush every third boss is Captain Pincer; Star Ranger itself picks by the wave as before */
    if (rk == 'jelly') { boss = {kind:'jelly', n:'Lady Glimmer', x:W/2, y:98, hp:0, max:0, t:0, shootT:1.6, beamT:3.2, beams:[]};
      boss.max = boss.hp = Math.round((60 + wave*10) * A.D(.7,1,1.4)); say('BOSS '+rN+': LADY GLIMMER', 'Fly out of the pale lanes before the light falls'); }
    else if (rk ? rk == 'big' : wave % 10 == 0) { boss = {kind:'big', n:'Grand Hive Mother', x:W/2, y:110, hp:0, max:0, t:0, phase:1, shootT:1, armT:3, spawnT:5};
      boss.max = boss.hp = Math.round((240 + wave*24) * A.D(.7,1,1.4)); say(mode == 'r' ? 'BOSS '+rN+': GRAND HIVE MOTHER' : 'WAVE '+wave+': BOSS', 'The Grand Hive Mother arrives! Hit her glowing core.'); }
    else if (rk == 'crab') { boss = {kind:'crab', n:'Captain Pincer', x:W/2, y:100, hp:0, max:0, t:0, tx:W/2, hopT:1, shootT:1.4, wallT:5, open:0, side:1};
      boss.max = boss.hp = Math.round((110 + wave*13) * A.D(.7,1,1.4)); say('BOSS '+rN+': CAPTAIN PINCER', 'Shots count double while his mouth is open'); }
    else if (rk ? rk == 'mini' : wave % 5 == 0) { boss = {kind:'mini', n:'Saucer Chief', x:W/2, y:90, hp:0, max:0, t:0, vx:90, shootT:1};
      boss.max = boss.hp = Math.round((70 + wave*10) * A.D(.7,1,1.4)); say(mode == 'r' ? 'BOSS '+rN+': SAUCER CHIEF' : 'WAVE '+wave+': MINI-BOSS', mode == 'r' ? 'He brings his escort. Clear them all.' : 'The Saucer Chief is zooming in!'); }
    const rowsN = Math.min(5, 2 + Math.floor(wave/4)), colsN = Math.min(9, 6 + Math.floor(wave/5));
    if (!boss || boss.kind=='mini') { const order = ['shell','zapper','zapper','swooper','bloop','bloop'];
      for (let r=0;r<rowsN;r++) for (let q=0;q<colsN;q++) { const k = order[Math.max(0, order.length - rowsN + r)] || 'bloop', K = KIND[k];
        aliens.push({k, K, hx:q*38 - (colsN-1)*19, hy:60 + r*34 + (boss ? 50 : 0), x:0, y:0, hp:K.hp + (wave>=8 && k!='bloop' ? 1 : 0), dive:null, flap:Math.random()*6}); } }
    if (wave==1 || wave % 4 == 1 || mode == 'r') makeBunkers();
    if (!boss) say('WAVE '+wave, wave==1 ? (TOUCH ? 'Hold a finger on the sky to fly and fire' : 'Left and Right move. Hold Space to fire.') : rowsN+' rows of space critters');
    state = 'play'; track(score); };
  const nextWave = () => { if (mode == 'c' && A.learnOn()) { state = 'quiz'; quizOn = true; A.quiz(wrap, 'BONUS ROUND: answer for a power-up', ok => { quizOn = false; try { api.edu && api.edu(ok); } catch(e){} if (ok) { grant(PKEYS[Math.random()*PKEYS.length|0]); score += 100*wave; api.score(score); } startWave(); }); }
    else startWave(); };
  const newGame = r => { left = false; podNew = false; lean = 0; saved = null; if (mode == 'c') badSnap = null; paused = false; padT = 0; readyT = 0; wOff = 30; rN = 0; rDown = 0; rNew = false; sureT = 0; banner = null; banQ.length = 0; pops.length = 0; rings.length = 0; newMed = 0; newSk = ''; newBest = false; best0 = rn('bs'); kills = r ? Math.max(0, Math.floor(+r.kills || 0)) : 0; lost = r ? Math.max(0, Math.floor(+r.lost || 0)) : 0; bossK = r ? Math.max(0, Math.floor(+r.bossK || 0)) : 0; fin = 0;
    wave = r ? r.wave : 0; score = r ? r.score : 0; lives = r ? r.lives : lives0(); ship = {x:W/2, y:H-56, vx:0, inv:2}; wing = !!(r && r.wing); shield = A.U('shield'); pw = {double: A.U('power') ? 20 : 0, spread:0, rapid:0};
    bullets = []; ebul = []; parts = []; drops = []; combo = 0;
    /* 42k: a continued run keeps its shots and hits (the good-aim bonus started again from nothing); an old save has none and starts at 0 as before */
    { const nn = v => { v = Math.floor(+v); return v === v && v > 0 && v < 1e12 ? v : 0; }; shots = r ? nn(r.shots) : 0; hits = r ? Math.min(nn(r.hits), shots*6) : 0; }
    if (mode == 'r') { wave = 0; score = 0; lives = 3; wing = false; shield = 0; pw = {double:0, spread:0, rapid:0}; kills = 0; lost = 0; bossK = 0; } else api.score(score);
    makeBunkers(); startWave(); };
  // ---------------- helpers ----------------
  const burst = (x, y, col, n) => { n = low() ? Math.min(4, n) : n; for (let i=0;i<n && parts.length < 220;i++) { const a = Math.random()*TAU, s = 40 + Math.random()*170; parts.push({x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, t:.6+Math.random()*.4, c:col}); } };
  // 40b: a Shield capsule can no longer take shields away (it set the count to 3 at most, even when the Deflector upgrade had given more)
  const grant = k => { if (k=='shield') shield = Math.max(shield, Math.min(3, shield+1)); else if (k=='rescue') { if (wing && mode == 'c') { score += 500; }   /* 50m: a rush has no points (a second Wing Mate there quietly added 500 to a score nobody sees) */ wing = true; if (!A.immortal) { const p0 = podOpen(); REC.wm = rn('wm') + 1; if (!p0 && podOpen()) { podNew = true; say('NEW WING MATE: SCOUT POD', 'See the Medals page in How to play'); } saveRec(); } } else pw[k] = POW[k].t; say(POW[k].n.toUpperCase(), k=='rescue' ? 'A rescued wing mate flies beside you: double firepower!' : k=='shield' ? 'Blocks one hit' : POW[k].t+' seconds'); A.sfx('win'); };
  const addScore = n => { if (mode == 'r') return; score += n; api.score(score); track(score); };
  const alienPos = a => { if (a.dive) return; a.x = W/2 + formX + a.hx; a.y = a.hy + formY + Math.sin(performance.now()/500 + a.hx)*2; };
  const hitBunker = (b) => { for (const B of bunkers) for (const cell of B) { if (cell.hp <= 0) continue; if (b.x > cell.x-1 && b.x < cell.x+7 && b.y > cell.y-1 && b.y < cell.y+7) { cell.hp--; if (!low()) burst(b.x, b.y, '#A9825C', 2); return true; } } return false; };
  const fire = () => { const rate = pw.rapid > 0 ? .11 : .26; if (fireT > 0) return; fireT = rate; shots++;
    const guns = wing ? [0, wOff] : [0];   /* 42k: the wing mate fires from where it is drawn */
    guns.forEach(o => { const bx = ship.x + o; if (pw.spread > 0) [-.28,0,.28].forEach(a => bullets.push({x:bx, y:ship.y-16, vx:Math.sin(a)*520, vy:-Math.cos(a)*520}));
      else if (pw.double > 0) { bullets.push({x:bx-6, y:ship.y-14, vx:0, vy:-560}); bullets.push({x:bx+6, y:ship.y-14, vx:0, vy:-560}); }
      else bullets.push({x:bx, y:ship.y-16, vx:0, vy:-560}); });
    A.tone(880, .03, 'square', .02); };
  const rFinish = () => { state = 'over'; overT = .7; A.sfx('over'); if (!A.immortal) { REC.rg = rn('rg') + 1; const b4 = rn('rb'); if (rDown > b4) { REC.rb = rDown; rNew = true; const e = SK.find(x => x.m); if (e && b4 < e.need && rDown >= e.need) { REC.sk = e.k; newSk = e.n; } } } saveRec(); };
  const endRun = () => { overT = .7; if (counts()) { REC.g = rn('g') + 1; track(fin); } saveRec(); };
  /* 50m: the end of a Star Ranger game in one place (the last ship lost, or End this game on the pause screen): the old lines */
  const gameOver = () => { state = 'over'; A.sfx('over'); const acc = shots ? hits/shots : 0; fin = Math.round(score * (1 + Math.min(.5, acc*.5))); stat(api,'spaceWave',wave,'max'); endRun(); api.over(fin); };
  const killShip = () => { if (ship.inv > 0 || A.immortal) return; if (shield > 0) { shield--; ship.inv = 1.2; burst(ship.x, ship.y, '#B9D98A', 14); pop(ship.x, ship.y-30, 'SHIELD!', '#D5F367'); A.sfx('hit'); return; }
    if (wing) { wing = false; ship.inv = 1.5; burst(ship.x+wOff, ship.y+4, '#fff', 18); say('WING MATE DOWN', 'Catch another Wing Mate capsule to rescue one'); A.sfx('bad'); return; }
    lives--; lost++; ship.inv = 2.5; ebul = []; burst(ship.x, ship.y, '#E08A4A', 30); shake = .4; A.sfx('bad'); pw = {double:0, spread:0, rapid:0}; combo = 0;
    if (lives <= 0 && mode == 'r') { rFinish(); return; }
    if (lives <= 0) { gameOver(); return; }
    pop(ship.x, ship.y-34, lives + (lives == 1 ? ' SHIP LEFT' : ' SHIPS LEFT'), '#F3C2B8', false, 1.5); saveRec();
    ship.inv = 2.5; };
  const dropPow = (x, y) => { if (Math.random() < A.D(.11,.08,.06) + (combo>=10 ? .05 : 0)) { const k = Math.random() < .12 ? 'rescue' : PKEYS[Math.random()*4|0]; drops.push({x, y, k, vy:90}); } };
  const killAlien = a => { a.dead = 1; hits++; combo++; comboT = 2.2; const bonus = a.dive ? 2 : 1, gain = (a.K.pts * bonus + Math.min(50, combo)) * wave; kills++; if (counts()) REC.n = rn('n') + 1; addScore(gain); if (mode == 'c') pop(a.x, a.y-4, '+'+A.fmt(gain), bonus == 2 ? '#E2B84A' : '#FBF7EE', bonus == 2); burst(a.x, a.y, a.K.col, 12); dropPow(a.x, a.y); A.tone(520+Math.random()*200, .05, 'triangle', .03); };
  /* 48d: Lady Glimmer's light. Six lanes across the sky; the lane the ship is in is always one of them, two lanes next to each other are never lit together.
     A lane is shown pale first (`warn` seconds), then the light falls for 0.9 s. Rocks do not stop light. */
  const castBeams = list => { if (!boss || boss.kind != 'jelly') return false; const n = boss.hp < boss.max*.5 ? 3 : 2, pick = list ? list.slice(0, 6) : [Math.max(0, Math.min(5, Math.floor(ship.x/80)))];
    if (!list) { let tries = 0; while (pick.length < n && tries++ < 40) { const i = Math.random()*6|0; if (pick.every(j => Math.abs(j - i) > 1)) pick.push(i); } }
    const wn = A.D(1.3,1.1,.9); boss.beams = pick.map(i => ({x:40 + i*80, warn:wn, w0:wn, on:.9})); A.tone(330, .1, 'sine', .04); return true; };
  // ---------------- update ----------------
  const step = dt => {
    shake = Math.max(0, shake - dt); ship.inv = Math.max(0, ship.inv - dt); fireT -= dt; comboT -= dt; if (comboT <= 0) combo = 0;
    for (const k in pw) pw[k] = Math.max(0, pw[k] - dt);
    // ship
    const sp = 300; let dir = (keys.ArrowLeft||keys.a ? -1 : 0) + (keys.ArrowRight||keys.d ? 1 : 0);
    if (touchX != null) { const d = touchX - ship.x; dir = Math.abs(d) < 4 ? 0 : Math.sign(d); if (Math.abs(d) < sp*dt) { ship.x = touchX; dir = 0; } }
    ship.x = Math.max(22, Math.min(W-22, ship.x + dir*sp*dt)); lean += ((ship.x <= 22 || ship.x >= W-22 ? 0 : dir)*.2 - lean)*Math.min(1, dt*10);   /* 50m: the ship leans into its turns (drawn only; the hit box stays) */
    { const tg = ship.x > W-58 ? -30 : ship.x < 58 ? 30 : (wOff < 0 ? -30 : 30); wOff += (tg - wOff)*Math.min(1, dt*9); }   /* 42k: the wing mate changes sides at the edge of the sky */
    if (keys[' '] || touching) fire();
    // formation march (gets faster as it thins out and as waves go up). `quiet` is only set by the tests: the critters stand still and hold their fire
    const alive = aliens.length, speed = quiet ? 0 : (26 + wave*3.5) * A.D(.8,1,1.25) * (1 + (1 - alive/Math.max(1, 60))*1.4);
    let minX = 1e9, maxX = -1e9; for (const a of aliens) if (!a.dive) { minX = Math.min(minX, a.hx); maxX = Math.max(maxX, a.hx); }
    formX += formDir * speed * dt; if (!quiet && alive && (W/2 + formX + maxX > W-20 || W/2 + formX + minX < 20)) { formDir *= -1; formY += A.D(8,12,16); formX += formDir*speed*dt*2; }
    for (const a of aliens) { a.flap += dt*8; if (a.fl > 0) a.fl -= dt; alienPos(a);
      if (a.dive) { const D = a.dive; D.t += dt; const u = D.t / D.dur; // swoop curve, then loop back to the formation
        if (u < 1) { a.x = D.x0 + Math.sin(u*Math.PI*2)*D.amp + (D.tx - D.x0)*u; a.y = D.y0 + (H + 40 - D.y0)*u; if (Math.random() < dt*.6*a.K.shoot && ebul.length < bulCap()) ebul.push({x:a.x, y:a.y+10, vx:(ship.x-a.x)*.25, vy:170+wave*3}); }
        else { a.dive = null; a.hy = Math.max(40, a.hy); } }
      else if (!quiet && ebul.length < bulCap() && Math.random() < dt * .011 * a.K.shoot * A.D(.5,1,1.4) * (1 + wave*.04)) ebul.push({x:a.x, y:a.y+10, vx:0, vy:160+wave*3});
    }
    // the formation never comes lower than this (reaching the bottom doesn't cost a life any more)
    { let low = 0; for (const a of aliens) if (!a.dive) low = Math.max(low, a.hy + formY); if (low > H-170) formY -= low - (H-170); }
    if (!quiet) diveT -= dt; if (diveT <= 0 && aliens.length) { diveT = Math.max(1.8, A.D(5.5,4.2,3) - wave*.05); const n = 1 + Math.floor(Math.random()*Math.min(2, 1 + wave/6));
      for (let i=0;i<n;i++) { const cand = aliens.filter(a => !a.dive); if (!cand.length) break; const a = cand.find(x => x.k=='swooper' && Math.random()<.7) || cand[Math.random()*cand.length|0];
        a.dive = {t:0, dur:A.D(3.4,2.8,2.2), x0:a.x, y0:a.y, tx:ship.x, amp:(60+Math.random()*80)*(Math.random()<.5?-1:1)}; } }
    // boss
    if (boss && !quiet) { boss.t += dt; if (boss.fl > 0) boss.fl -= dt;
      if (boss.kind=='mini') { boss.x += boss.vx*dt; if (boss.x < 60 || boss.x > W-60) boss.vx *= -1; boss.shootT -= dt; if (boss.shootT <= 0) { boss.shootT = A.D(2,1.6,1.1); for (const a of [-.3,0,.3]) ebul.push({x:boss.x, y:boss.y+18, vx:Math.sin(a)*180, vy:Math.cos(a)*190}); } }
      else if (boss.kind=='crab') { boss.hopT -= dt; if (boss.hopT <= 0) { boss.hopT = A.D(1.9,1.5,1.2); boss.tx = 70 + Math.random()*(W-140); } boss.x += (boss.tx - boss.x)*Math.min(1, dt*3.2);
        boss.shootT -= dt; if (boss.shootT <= 0 && !(boss.open > 0)) { boss.shootT = A.D(1.9,1.5,1.15); boss.side = -boss.side; const cx = boss.x + boss.side*58, ax = (ship.x - cx)*.55; ebul.push({x:cx, y:boss.y+10, vx:ax, vy:185, big:1}); for (const a of [-1, 1]) ebul.push({x:cx, y:boss.y+10, vx:ax + a*46, vy:176}); }
        boss.wallT -= dt; if (boss.wallT <= 0) { boss.wallT = A.D(8,6.5,5.5); boss.open = 1.5; A.tone(196, .12, 'triangle', .04); }
        /* the row of bubbles: eight places across the sky, one of them is always empty */
        if (boss.open > 0) { const o0 = boss.open; boss.open -= dt; if (o0 > .5 && boss.open <= .5) { const gap = Math.random()*8|0; boss.gap = gap; for (let i=0;i<8;i++) if (i != gap) ebul.push({x:30 + i*60, y:boss.y+34, vx:0, vy:A.D(105,120,138), big:1, bub:1}); A.tone(262, .08, 'sine', .04); } } }
      else if (boss.kind=='jelly') { boss.x = W/2 + Math.sin(boss.t*.5)*150; boss.y = 98 + Math.sin(boss.t*1.4)*7;
        boss.shootT -= dt; if (boss.shootT <= 0) { boss.shootT = A.D(2.1,1.7,1.3); for (const s of [-1, 1]) ebul.push({x:boss.x + s*24, y:boss.y+36, vx:s*(20 + Math.random()*55), vy:150}); }
        boss.beamT -= dt; if (boss.beamT <= 0 && !boss.beams.length) { boss.beamT = A.D(7,6,5); castBeams(); } }
      else { boss.x = W/2 + Math.sin(boss.t*.6)*140; boss.phase = boss.hp < boss.max*.35 ? 3 : boss.hp < boss.max*.7 ? 2 : 1;
        boss.shootT -= dt; if (boss.shootT <= 0) { boss.shootT = [0, 1.8, 1.4, 1.1][boss.phase] * A.D(1.3,1,.8); const n = 3 + boss.phase; for (let i=0;i<n;i++) { ebul.push({x:boss.x, y:boss.y+30, vx:Math.sin((i-(n-1)/2)*.22)*200, vy:190}); } }
        boss.armT -= dt; if (boss.armT <= 0) { boss.armT = 4 - boss.phase; ebul.push({x:boss.x-60, y:boss.y+10, vx:(ship.x-boss.x+60)*.5, vy:180, big:1}); ebul.push({x:boss.x+60, y:boss.y+10, vx:(ship.x-boss.x-60)*.5, vy:180, big:1}); }
        boss.spawnT -= dt; if (boss.spawnT <= 0 && aliens.length < 8) { boss.spawnT = 6 - boss.phase; for (let i=0;i<2+boss.phase;i++) { const K = KIND.swooper; aliens.push({k:'swooper', K, hx:0, hy:boss.y, x:boss.x, y:boss.y, hp:2, flap:0, dive:{t:0, dur:2.6, x0:boss.x+(i-1)*30, y0:boss.y+30, tx:ship.x, amp:70*(i%2?1:-1)}}); } } } }
    if (boss && boss.beams && boss.beams.length) { for (const m of boss.beams) { if (m.warn > 0) { m.warn -= dt; if (m.warn <= 0) A.tone(880, .12, 'sine', .03); continue; } m.on -= dt;
        if (m.on > 0 && state == 'play') { if (Math.abs(ship.x - m.x) < 34) killShip(); else if (wing && Math.abs(ship.x + wOff - m.x) < 31) killShip(); } }
      if (boss) boss.beams = boss.beams.filter(m => m.on > 0); }
    // player bullets
    for (const b of bullets) { b.x += b.vx*dt; b.y += b.vy*dt; if (b.y < -10 || b.x < -10 || b.x > W+10) { b.dead = 1; continue; }
      if (hitBunker(b)) { b.dead = 1; continue; }
      for (const a of aliens) { if (a.dead) continue; if (Math.abs(b.x-a.x) < 15 && Math.abs(b.y-a.y) < 13) { b.dead = 1; a.hp--; if (a.hp <= 0) killAlien(a); else { a.fl = .12; burst(b.x, b.y, '#fff', 3); A.tone(300, .03, 'square', .02); } break; } }
      if (!b.dead && boss) { const bw = boss.kind=='mini' ? 44 : boss.kind=='crab' ? 46 : boss.kind=='jelly' ? 40 : 90, bh = boss.kind=='mini' ? 18 : boss.kind=='crab' ? 24 : boss.kind=='jelly' ? 30 : 40;
        if (Math.abs(b.x-boss.x) < bw && Math.abs(b.y-boss.y) < bh) { b.dead = 1; const core = boss.kind=='big' && Math.abs(b.x-boss.x) < 22; const dbl = (boss.kind=='crab' && boss.open > 0) || (boss.kind=='jelly' && boss.beams.length > 0); boss.hp -= core ? 3 : dbl ? 2 : 1; hits++; boss.fl = .08; burst(b.x, b.y, core || dbl ? '#E2B84A' : '#ffffff', core || dbl ? 5 : 2);
          if (boss.hp <= 0) { const big = boss.kind=='big'; bossK++; if (counts()) REC.bk = rn('bk') + 1; addScore((big ? 5000 : 1500) * Math.ceil(wave/5)); burst(boss.x, boss.y, '#E2B84A', 60); burst(boss.x, boss.y, '#D9799F', 40); shake = .6; A.sfx('win');
            if (mode == 'r') { rDown++; const pk0 = rn('pk'); if (boss.kind == 'crab' && !A.immortal) REC.pk = pk0 + 1; pop(boss.x, boss.y, 'BOSS DOWN', '#E2B84A', true, 1.4); say(boss.n.toUpperCase()+' DEFEATED!', rDown+(rDown == 1 ? ' boss' : ' bosses')+' beaten in this rush');
              /* 46a: the Red Claw ship the first time Captain Pincer goes down; a rush medal as soon as this rush has earned it */
              if (boss.kind == 'crab' && !A.immortal && !pk0) { REC.sk = 'claw'; newSk = 'Red Claw'; say('NEW SHIP: RED CLAW', 'Pick your ship in How to play'); }
              /* 48d: Lady Glimmer is counted (jk), and the first time she goes down the Glow Wing is put on */
              if (boss.kind == 'jelly' && !A.immortal) { const jk0 = rn('jk'); REC.jk = jk0 + 1; if (!jk0) { REC.sk = 'glow'; newSk = 'Glow Wing'; say('NEW SHIP: GLOW WING', 'Pick your ship in How to play'); } }
              if (!A.immortal) { const b4 = rn('rb'), ma = medOf(Math.max(b4, rDown - 1), RMED), mb = medOf(Math.max(b4, rDown), RMED); if (mb > ma) { newMed = mb; say(MN[mb].toUpperCase()+' MEDAL', rDown+(rDown == 1 ? ' boss' : ' bosses')+' in one rush'); A.tone(784, .09, 'triangle', .04); flourish(mb); } } }
            else { stat(api,'spaceBoss',1,'add'); pop(boss.x, boss.y, '+'+A.fmt((big ? 5000 : 1500) * Math.ceil(wave/5)), '#E2B84A', true, 1.4);
            say(boss.n.toUpperCase()+' DEFEATED!', '+'+A.fmt((big ? 5000 : 1500) * Math.ceil(wave/5))+' points'); } drops.push({x:boss.x, y:boss.y, k:'rescue', vy:90}); drops.push({x:boss.x+30, y:boss.y, k:PKEYS[Math.random()*3|0], vy:80}); boss = null; saveRec(); } } } }
    // enemy bullets
    for (const b of ebul) { b.x += (b.vx||0)*dt; b.y += b.vy*dt; if (b.y > H+10) { b.dead = 1; continue; } if (hitBunker(b)) { b.dead = 1; if (b.bub) { if (!low() && rings.length < 16) rings.push({x:b.x, y:b.y, t:.32}); A.tone(740, .03, 'sine', .015); } continue; }
      const r = b.big ? 10 : 5; if (Math.abs(b.x-ship.x) < 14+r*.4 && Math.abs(b.y-ship.y) < 12+r*.4) { b.dead = 1; killShip(); }
      else if (wing && Math.abs(b.x-(ship.x+wOff)) < 11 && Math.abs(b.y-(ship.y+4)) < 10) { b.dead = 1; killShip(); } }
    for (const d of drops) { d.y += d.vy*dt; if (d.y > H+20) d.dead = 1; else if (Math.abs(d.x-ship.x) < 22 && Math.abs(d.y-ship.y) < 20) { d.dead = 1; grant(d.k); } }
    for (const p of parts) { p.x += p.vx*dt; p.y += p.vy*dt; p.vx *= .97; p.vy *= .97; p.t -= dt; }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].t -= dt; if (rings[i].t <= 0) rings.splice(i, 1); }
    for (const s of stars) { s.y += s.z*40*dt*(1+wave*.03); if (s.y > H) { s.y = 0; s.x = Math.random()*W; } }
    // compact
    const keep = arr => { let n = 0; for (const o of arr) if (!o.dead && !(o.t <= 0)) arr[n++] = o; arr.length = n; };
    keep(bullets); keep(ebul); keep(drops); keep(aliens); let n = 0; for (const p of parts) if (p.t > 0) parts[n++] = p; parts.length = n;
    // 40b: the 1.2 s before the next wave is counted by the game loop (it was a timer that also ran after the game was closed)
    if (state=='play' && !aliens.length && !boss && mode == 'r') { A.tone(660, .08, 'triangle', .04); state = 'clear'; clearT = 1.2; }
    else if (state=='play' && !aliens.length && !boss) { stat(api,'spaceWave',wave,'max'); addScore(250*wave); if (counts()) REC.wc = rn('wc') + 1; say('WAVE '+wave+' CLEARED', '+'+A.fmt(250*wave)+' points'); A.tone(660, .08, 'triangle', .04); saveRec(); state = 'clear'; clearT = 1.2; } };
  // ---------------- drawing (40b: house style, bold dark outlines, flat muted colours) ----------------
  const rr = (q, x, y, w2, h2, r) => { q.beginPath(); q.moveTo(x+r, y); q.lineTo(x+w2-r, y); q.quadraticCurveTo(x+w2, y, x+w2, y+r); q.lineTo(x+w2, y+h2-r); q.quadraticCurveTo(x+w2, y+h2, x+w2-r, y+h2); q.lineTo(x+r, y+h2); q.quadraticCurveTo(x, y+h2, x, y+h2-r); q.lineTo(x, y+r); q.quadraticCurveTo(x, y, x+r, y); q.closePath(); };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  const shieldPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x-s, y-s*.8); q.lineTo(x+s, y-s*.8); q.lineTo(x+s, y+s*.1); q.quadraticCurveTo(x+s*.8, y+s*.9, x, y+s*1.15); q.quadraticCurveTo(x-s*.8, y+s*.9, x-s, y+s*.1); q.closePath(); };
  const LOOK = {plain:['#7FA66B', '#3F6B4A', '#D9E6B0'], sky:['#6FB6D9', '#3C6E8C', '#D6ECF4'], ember:['#E08A4A', '#9C4F2E', '#F6E3A1'], star:['#E2B84A', '#9A7420', '#FBF7EE'], comet:['#8E68A8', '#5A3F73', '#E6D9F0'], claw:['#D9644A', '#3C4E7A', '#F6E3A1'], glow:['#E9A9A0', '#5F8F8A', '#FBF7EE']};
  // the ship on any canvas, nose up, drawn around (0, 0). fl = flame length 0..1
  const shipTo = (q, look, fl) => { const L = LOOK[look] || LOOK.plain; q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    if (fl > 0 && look == 'comet') { q.fillStyle = '#6FB6D9'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-7, 15); q.lineTo(-3, 22 + 6*fl); q.lineTo(0, 18 + 3*fl); q.lineTo(3, 22 + 6*fl); q.lineTo(7, 15); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.moveTo(-3, 15); q.lineTo(0, 17 + 4*fl); q.lineTo(3, 15); q.closePath(); q.fill(); }
    else if (fl > 0) { q.fillStyle = '#E08A4A'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-6, 15); q.lineTo(0, 19 + 9*fl); q.lineTo(6, 15); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#F6E3A1'; q.beginPath(); q.moveTo(-2.5, 15); q.lineTo(0, 17 + 5*fl); q.lineTo(2.5, 15); q.closePath(); q.fill(); }
    q.fillStyle = L[0]; q.lineWidth = 2.5; q.beginPath(); q.moveTo(0,-18); q.lineTo(9,4); q.lineTo(20,12); q.lineTo(20,16); q.lineTo(-20,16); q.lineTo(-20,12); q.lineTo(-9,4); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = L[2]; q.beginPath(); q.moveTo(0,-12); q.lineTo(4.5,3); q.lineTo(-4.5,3); q.closePath(); q.fill();
    q.fillStyle = L[1]; q.lineWidth = 1.5; q.beginPath(); q.rect(-20, 10, 6, 6); q.rect(14, 10, 6, 6); q.fill(); q.stroke();
    q.fillStyle = look == 'star' ? '#FBF7EE' : '#BFE3EE'; q.lineWidth = 1.4; if (look == 'star') { starPath(q, 0, 1, 5.4); } else { q.beginPath(); q.ellipse(0, -1, 3.4, 5.4, 0, 0, TAU); } q.fill(); q.stroke();
    if (look == 'comet') { q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 1; for (const sx of [-13, 13]) { starPath(q, sx, 9.5, 3.4); q.fill(); q.stroke(); } }
    /* 46a: the Red Claw has a small open claw at each wing tip and a captain's gold stripe */
    if (look == 'claw') { q.strokeStyle = INK; q.lineWidth = 1.5; for (const sx of [-1, 1]) { q.fillStyle = '#E58B6E'; q.beginPath(); q.arc(sx*19, 5, 5.2, 0, TAU); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.moveTo(sx*19 - 2.4, -1.5); q.lineTo(sx*19, 5); q.lineTo(sx*19 + 2.4, -1.5); q.closePath(); q.fill(); } q.strokeStyle = '#E2B84A'; q.lineWidth = 2; q.beginPath(); q.moveTo(-10, 12.5); q.lineTo(10, 12.5); q.stroke(); }
    /* 48d: the Glow Wing carries a small lantern on its nose and a pale spot on each wing */
    if (look == 'glow') { q.fillStyle = '#F3C2B8'; for (const sx of [-12, 12]) { q.beginPath(); q.arc(sx, 11, 2.6, 0, TAU); q.fill(); } q.strokeStyle = INK; q.lineWidth = 1.6; q.beginPath(); q.moveTo(0, -18); q.lineTo(0, -21); q.stroke(); if (fl > 0 && !low()) { q.fillStyle = 'rgba(246,227,161,.3)'; q.beginPath(); q.arc(0, -24, 7.5, 0, TAU); q.fill(); } q.fillStyle = '#F6E3A1'; q.lineWidth = 1.4; q.beginPath(); q.arc(0, -24, 3.6, 0, TAU); q.fill(); q.stroke(); }
    if (look == 'ember') { q.strokeStyle = '#F6E3A1'; q.lineWidth = 2; q.beginPath(); q.moveTo(-15, 13); q.lineTo(-9, 8); q.moveTo(15, 13); q.lineTo(9, 8); q.stroke(); } };
  /* 50m: the Scout Pod on any canvas, around (0, 0): a round cream pod with a dark visor, two orange fins, an aerial with a yellow ball and a small flame */
  const podTo = (q, fl) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    if (fl > 0) { q.fillStyle = '#6FB6D9'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-4, 10); q.lineTo(0, 13 + 6*fl); q.lineTo(4, 10); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = '#E08A4A'; q.lineWidth = 2; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*8, -1); q.lineTo(s*15, 6); q.lineTo(s*14, 11); q.lineTo(s*7, 8); q.closePath(); q.fill(); q.stroke(); }
    q.lineWidth = 2; q.beginPath(); q.moveTo(0, -10); q.lineTo(0, -15); q.stroke(); q.fillStyle = '#E2B84A'; q.lineWidth = 1.4; q.beginPath(); q.arc(0, -16.5, 2.6, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = '#FBF7EE'; q.lineWidth = 2.5; q.beginPath(); q.arc(0, 0, 10.5, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = '#C9C2AE'; q.beginPath(); q.arc(0, 0, 9.2, Math.PI*.12, Math.PI*.88); q.closePath(); q.fill();
    q.fillStyle = '#3C4E7A'; q.lineWidth = 1.6; rr(q, -7, -5.5, 14, 7.5, 3.5); q.fill(); q.stroke(); q.fillStyle = '#BFE3EE'; q.beginPath(); q.arc(-3, -1.8, 1.5, 0, TAU); q.arc(3, -1.8, 1.5, 0, TAU); q.fill();
    q.fillStyle = '#D9644A'; q.beginPath(); q.arc(0, 6, 1.6, 0, TAU); q.fill(); };
  const eyes = (q, x1, x2, y, r, pc) => { q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 1.2; for (const x of [x1, x2]) { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.stroke(); } q.fillStyle = pc || INK; for (const x of [x1, x2]) { q.beginPath(); q.arc(x + .5, y + .4, r*.45, 0, TAU); q.fill(); } };
  // one space critter on any canvas, around (0, 0). f = wings up, hot = it was just hit
  const alienTo = (q, k, f, hot) => { const col = hot ? '#FBF7EE' : KIND[k].col; q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2; q.fillStyle = col;
    if (k == 'bloop') {
      for (const s of [-1, 1]) { q.beginPath(); if (f) { q.moveTo(s*9, -5); q.lineTo(s*18, -12); q.lineTo(s*13, 2); } else { q.moveTo(s*9, -1); q.lineTo(s*19, 4); q.lineTo(s*11, 6); } q.closePath(); q.fill(); q.stroke(); }
      q.beginPath(); q.moveTo(-4, -9); q.lineTo(-7, -14); q.moveTo(4, -9); q.lineTo(7, -14); q.stroke();
      q.beginPath(); q.ellipse(0, 0, 12.5, 9.5, 0, 0, TAU); q.fill(); q.stroke(); eyes(q, -4.5, 4.5, -1, 3.4);
    } else if (k == 'zapper') {
      q.beginPath(); q.moveTo(0, -9); q.lineTo(0, -13); q.stroke(); q.fillStyle = '#F6E3A1'; q.lineWidth = 1.4; q.beginPath(); q.arc(0, -14, f ? 3 : 2.2, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2; q.fillStyle = col;
      for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*9, -2); q.lineTo(s*18, f ? -6 : 1); q.lineTo(s*10, 6); q.closePath(); q.fill(); q.stroke(); }
      q.beginPath(); q.moveTo(0, -11); q.quadraticCurveTo(12, -8, 12, 0); q.quadraticCurveTo(8, 10, 0, 11); q.quadraticCurveTo(-8, 10, -12, 0); q.quadraticCurveTo(-12, -8, 0, -11); q.closePath(); q.fill(); q.stroke();
      eyes(q, -4.5, 4.5, -1.5, 3.2); q.strokeStyle = INK; q.lineWidth = 1.4; q.beginPath(); q.moveTo(-4, 5); q.lineTo(-2, 7); q.lineTo(0, 5); q.lineTo(2, 7); q.lineTo(4, 5); q.stroke();
    } else if (k == 'shell') {
      q.fillStyle = hot ? '#FBF7EE' : '#C29B6B'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s*7, f ? 9 : 10, 4, 2.6, 0, 0, TAU); q.fill(); q.stroke(); }
      q.fillStyle = hot ? '#FBF7EE' : '#F6E3A1'; q.beginPath(); q.ellipse(0, 3, 11, 7, 0, 0, TAU); q.fill(); q.stroke();
      q.fillStyle = col; q.beginPath(); q.moveTo(-14, 1); q.quadraticCurveTo(-13, -13, 0, -13); q.quadraticCurveTo(13, -13, 14, 1); q.closePath(); q.fill(); q.stroke();
      q.lineWidth = 1.4; q.beginPath(); q.moveTo(-5, -12); q.lineTo(-6, 0); q.moveTo(5, -12); q.lineTo(6, 0); q.stroke(); eyes(q, -4, 4, 5.5, 2.5);
    } else {
      for (const s of [-1, 1]) { q.beginPath(); if (f) { q.moveTo(s*6, -3); q.lineTo(s*20, -12); q.lineTo(s*17, -4); q.lineTo(s*20, 2); q.lineTo(s*13, 1); q.lineTo(s*8, 5); } else { q.moveTo(s*6, -1); q.lineTo(s*20, -2); q.lineTo(s*16, 3); q.lineTo(s*19, 9); q.lineTo(s*12, 6); q.lineTo(s*7, 6); } q.closePath(); q.fill(); q.stroke(); }
      for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*7, -6); q.lineTo(s*8, -13); q.lineTo(s*2, -9); q.closePath(); q.fill(); q.stroke(); }
      q.beginPath(); q.arc(0, 0, 9, 0, TAU); q.fill(); q.stroke(); eyes(q, -3.6, 3.6, -1, 2.8, '#7A2E4E');
      q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = 1; for (const s of [-1.6, 1.6]) { q.beginPath(); q.moveTo(s - 1.2, 4); q.lineTo(s, 7); q.lineTo(s + 1.2, 4); q.closePath(); q.fill(); q.stroke(); }
    } };
  // a power-up capsule on any canvas
  const powTo = (q, k, x, y, r) => { q.save(); q.translate(x, y); q.scale(r/12, r/12); q.lineJoin = 'round'; q.lineCap = 'round'; q.fillStyle = POW[k].c; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(0, 0, 12, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.4;
    if (k == 'double') { q.beginPath(); q.moveTo(-3.5, -6); q.lineTo(-3.5, 6); q.moveTo(3.5, -6); q.lineTo(3.5, 6); q.stroke(); }
    else if (k == 'spread') { q.beginPath(); q.moveTo(0, 6); q.lineTo(0, -7); q.moveTo(0, 6); q.lineTo(-6, -5); q.moveTo(0, 6); q.lineTo(6, -5); q.stroke(); }
    else if (k == 'rapid') { q.beginPath(); q.moveTo(-5, 0); q.lineTo(0, -6); q.lineTo(5, 0); q.moveTo(-5, 6); q.lineTo(0, 0); q.lineTo(5, 6); q.stroke(); }
    else if (k == 'shield') { shieldPath(q, 0, -.5, 6.5); q.fillStyle = '#FBF7EE'; q.fill(); q.lineWidth = 2; q.stroke(); }
    else { q.scale(.42, .42); q.translate(0, 1); shipTo(q, 'plain', 0); }
    q.restore(); };
  /* 46a: a medal on any canvas (two ribbon tails, a disc with a ring and a star). tier 0 is a dashed empty place */
  const medalAt = (q, x, y, r, tier, dash) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineCap = 'round';
    if (!tier) { q.strokeStyle = dash || '#8C8672'; q.lineWidth = Math.max(1.4, r*.13); q.setLineDash([r*.32, r*.32]); q.beginPath(); q.arc(0, 0, r*.8, 0, TAU); q.stroke(); q.setLineDash([]); q.restore(); return; }
    q.strokeStyle = INK; q.lineWidth = Math.max(1.3, r*.13);
    for (const s of [-1, 1]) { q.fillStyle = s < 0 ? '#3C6E8C' : '#D9644A'; q.beginPath(); q.moveTo(s*r*.12, r*.3); q.lineTo(s*r*.7, r*.4); q.lineTo(s*r*.82, r*1.45); q.lineTo(s*r*.46, r*1.12); q.lineTo(s*r*.14, r*1.4); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = MC[tier]; q.beginPath(); q.arc(0, 0, r*.86, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = MD[tier]; q.lineWidth = Math.max(1, r*.09); q.beginPath(); q.arc(0, 0, r*.6, 0, TAU); q.stroke();
    q.fillStyle = '#FBF7EE'; q.strokeStyle = INK; q.lineWidth = Math.max(.9, r*.07); starPath(q, 0, 0, r*.4); q.fill(); q.stroke(); q.restore(); };
  // the sky is drawn once: dust bands, far stars, a striped planet and a moon pushed well into the background
  const mkBg = dusk => { const b = document.createElement('canvas'); b.width = W*2; b.height = H*2; const q = b.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round';
    let sd = 9241; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#1B2140'; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { q.fillStyle = i % 2 ? 'rgba(217,121,159,.07)' : 'rgba(111,182,217,.09)'; q.beginPath(); q.ellipse(rnd()*W, rnd()*H, 100 + rnd()*110, 28 + rnd()*30, .5, 0, TAU); q.fill(); }
    for (let i = 0; i < 90; i++) { q.fillStyle = 'rgba(251,247,238,'+(.18 + rnd()*.4).toFixed(2)+')'; const s2 = rnd() < .2 ? 2 : 1.2; q.fillRect(rnd()*W, rnd()*H, s2, s2); }
    const px = 468, py = 318, pr = 74; q.strokeStyle = INK; q.lineWidth = 3; q.fillStyle = '#5F8F8A'; q.beginPath(); q.arc(px, py, pr, 0, TAU); q.fill();
    q.save(); q.beginPath(); q.arc(px, py, pr, 0, TAU); q.clip(); q.fillStyle = '#7FB0A5'; q.fillRect(px - 80, py - 42, 160, 14); q.fillRect(px - 80, py + 4, 160, 19); q.fillStyle = '#4A736F'; q.fillRect(px - 80, py - 16, 160, 8); q.fillRect(px - 80, py + 40, 160, 11);
    q.fillStyle = '#D9A066'; q.beginPath(); q.ellipse(px - 34, py + 13, 14, 6, 0, 0, TAU); q.fill(); q.restore(); q.beginPath(); q.arc(px, py, pr, 0, TAU); q.stroke();
    q.fillStyle = '#D8D2BF'; q.lineWidth = 2.5; q.beginPath(); q.arc(56, 222, 19, 0, TAU); q.fill(); q.stroke(); q.fillStyle = 'rgba(43,42,38,.25)'; q.beginPath(); q.arc(49, 216, 4.5, 0, TAU); q.fill(); q.beginPath(); q.arc(62, 229, 3.5, 0, TAU); q.fill(); q.beginPath(); q.arc(61, 214, 2.2, 0, TAU); q.fill();
    for (const [x, y, s] of [[124, 98, 7], [236, 292, 5]]) { q.fillStyle = '#F6E3A1'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x, y - s); q.quadraticCurveTo(x, y, x + s, y); q.quadraticCurveTo(x, y, x, y + s); q.quadraticCurveTo(x, y, x - s, y); q.quadraticCurveTo(x, y, x, y - s); q.fill(); q.stroke(); }
    q.fillStyle = dusk ? 'rgba(58,30,52,.66)' : 'rgba(27,33,64,.64)'; q.fillRect(0, 0, W, H);
    if (dusk) { q.fillStyle = 'rgba(217,100,74,.10)'; q.fillRect(0, H-190, W, 190); q.fillStyle = 'rgba(217,100,74,.08)'; q.fillRect(0, H-100, W, 100); }
    return b; };
  const HB = {x:W/2 - 78, y:H/2 + 74, w:156, h:40}, HB2 = {x:W/2 - 162, y:H/2 + 74, w:154, h:40}, MB = {x:W/2 + 8, y:H/2 + 74, w:154, h:40}, PB = {x:20, y:22, r:13},   /* 42k: MB = Boss Rush / Star Ranger, PB = the round pause button */
    showMB = () => (state == 'menu' || state == 'over') && !saved, hb = () => showMB() ? HB2 : HB,
    lockAt = (q, x, y) => { q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(x, y - 3, 4, Math.PI, 0); q.stroke(); q.fillStyle = '#E2B84A'; q.lineWidth = 1.6; rr(q, x - 6, y - 3, 12, 9.5, 2); q.fill(); q.stroke(); q.fillStyle = INK; q.fillRect(x - 1, y, 2, 3.5); },
    NB = {x:W/2 - 118, y:H/2 + 124, w:236, h:36}, HBP = {x:W/2 - 78, y:H/2 + 34, w:156, h:40}, LB = {x:W/2 - 110, y:H/2 + 110, w:220, h:36};   /* 48d: LB = Leave this rush, on a paused rush */   /* 46a: HBP = How to play on the pause screen */   /* How to play; New game (only on the saved-run screen) */
  /* 50m: XB = Medals, under How to play on every start, saved-run and end screen */
  const XB1 = {x:W/2 - 78, y:H/2 + 120, w:156, h:34}, XB2 = {x:W/2 - 78, y:H/2 + 166, w:156, h:34}, xb = () => state == 'menu' && saved ? XB2 : XB1;
  const inBox = (q, B) => q.x >= B.x && q.x <= B.x + B.w && q.y >= B.y && q.y <= B.y + B.h;
  const drawAlien = a => { const f = Math.sin(a.flap) > 0; g.save(); g.translate(a.x, a.y); alienTo(g, a.k, f, a.fl > 0);
    if (a.hp > 1) { g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 1; const n = a.hp - 1; for (let i = 0; i < n; i++) { g.beginPath(); g.rect(-n*3 + i*6 + .5, 13, 4.5, 3.5); g.fill(); g.stroke(); } }
    g.restore(); };
  const drawBoss = (g, b) => { const hot = b.fl > 0;   /* 42k: on any canvas (the card shows both bosses) */ g.save(); g.translate(b.x, b.y); g.lineJoin = 'round'; g.strokeStyle = INK;
    if (b.kind == 'mini') { g.lineWidth = 2.5; g.fillStyle = '#9CCBDA'; g.beginPath(); g.ellipse(0, -4, 20, 15, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#8DBF7A'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -9, 6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-2.2, -10, 1.2, 0, TAU); g.arc(2.2, -10, 1.2, 0, TAU); g.fill();
      g.lineWidth = 3; g.fillStyle = hot ? '#FBF7EE' : '#C9C2AE'; g.beginPath(); g.ellipse(0, 4, 44, 13, 0, 0, TAU); g.fill(); g.stroke();
      g.lineWidth = 1.4; for (let i=-3;i<=3;i++) { g.fillStyle = (Math.floor(b.t*6)+i)%2 ? '#E2B84A' : '#D9644A'; g.beginPath(); g.arc(i*12, 6, 3, 0, TAU); g.fill(); g.stroke(); } }
    else if (b.kind == 'crab') { const sc = low() ? 0 : Math.sin(b.t*9), op = b.open > 0 ? Math.max(0, Math.min(1, (1.5 - b.open)*4, b.open*4)) : 0, red = hot ? '#FBF7EE' : '#D9644A'; g.lineCap = 'round';
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = sc*(i % 2 ? 2 : -2), leg = () => { g.beginPath(); g.moveTo(s*(20 + i*8), 12); g.lineTo(s*(31 + i*9), 22 + w); g.lineTo(s*(33 + i*9), 31 + w); g.stroke(); }; g.strokeStyle = INK; g.lineWidth = 6.5; leg(); g.strokeStyle = '#B5503C'; g.lineWidth = 2.6; leg(); }
      for (const s of [-1, 1]) { const up = b.side == s && b.shootT < .35 ? -5 : 0, arm = () => { g.beginPath(); g.moveTo(s*38, 0); g.lineTo(s*52, -9 + up); g.lineTo(s*58, 0 + up); g.stroke(); }; g.strokeStyle = INK; g.lineWidth = 9; arm(); g.strokeStyle = '#B5503C'; g.lineWidth = 4.6; arm();
        g.strokeStyle = INK; g.lineWidth = 2.5; g.fillStyle = red; g.beginPath(); g.arc(s*58, 8 + up, 11.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(s*58 - 4.5, 20 + up); g.lineTo(s*58, 9 + up); g.lineTo(s*58 + 4.5, 20 + up); g.closePath(); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s*13, -14); g.lineTo(s*14, -26); g.stroke(); }
      g.fillStyle = red; g.beginPath(); g.ellipse(0, 2, 46, 22, 0, 0, TAU); g.fill(); g.stroke(); if (!hot) { g.fillStyle = '#E58B6E'; g.beginPath(); g.ellipse(0, -7, 31, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#B5503C'; for (const [x, y, r2] of [[-30, 4, 3.2], [30, 4, 3.2], [-22, 13, 2.2], [22, 13, 2.2]]) { g.beginPath(); g.arc(x, y, r2, 0, TAU); g.fill(); } }
      eyes(g, -14, 14, -29, 5.6);
      g.strokeStyle = INK; g.lineWidth = 2.2; g.fillStyle = '#3C4E7A'; rr(g, -9, -25, 18, 9, 3); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-12, -16); g.lineTo(12, -16); g.stroke(); g.fillStyle = '#E2B84A'; g.beginPath(); g.arc(0, -20.5, 2.1, 0, TAU); g.fill();
      g.lineWidth = 2.2; g.strokeStyle = INK; if (op > 0) { g.fillStyle = INK; g.beginPath(); g.ellipse(0, 9, 4 + 9*op, 2 + 7*op, 0, 0, TAU); g.fill(); g.fillStyle = '#F6E3A1'; g.beginPath(); g.arc(0, 10, 4.5*op, 0, TAU); g.fill(); } else { g.beginPath(); g.arc(0, 4, 9, Math.PI*.2, Math.PI*.8); g.stroke(); } }
    else if (b.kind == 'jelly') { const wv = low() ? 0 : b.t, lit = !!(b.beams && b.beams.length), bell = hot ? '#FBF7EE' : '#E9A9A0'; g.lineCap = 'round';   /* 48d: Lady Glimmer, a lantern jellyfish */
      for (let i = 0; i < 5; i++) { const x0 = -26 + i*13, L2 = i % 2 ? 28 : 37, sw = Math.sin(wv*3 + i*1.3)*5, tn = () => { g.beginPath(); g.moveTo(x0, 6); g.quadraticCurveTo(x0 + sw, 6 + L2*.5, x0 - sw*.6, 6 + L2); g.stroke(); }; g.strokeStyle = INK; g.lineWidth = 7; tn(); g.strokeStyle = i % 2 ? '#D9799F' : '#C98A9E'; g.lineWidth = 3; tn(); }
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -30); g.quadraticCurveTo(13, -52, 29, -47); g.stroke();
      if (lit && !low()) { g.fillStyle = 'rgba(246,227,161,.32)'; g.beginPath(); g.arc(33, -44, 14 + Math.sin(b.t*14)*1.5, 0, TAU); g.fill(); }
      g.fillStyle = lit ? '#F6E3A1' : '#C9C2AE'; g.lineWidth = 2.4; g.beginPath(); g.arc(33, -44, 7.5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(30.5, -46.5, 2.2, 0, TAU); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = bell; g.beginPath(); g.moveTo(-40, 8); g.bezierCurveTo(-44, -46, 44, -46, 40, 8); for (let i = 0; i < 4; i++) { const xa = 40 - i*20; g.quadraticCurveTo(xa - 10, 17, xa - 20, 8); } g.closePath(); g.fill(); g.stroke();
      if (!hot) { g.fillStyle = '#F3C2B8'; g.beginPath(); g.ellipse(-13, -22, 13, 5.5, -.35, 0, TAU); g.fill(); g.fillStyle = '#D9799F'; for (const [x, y, r2] of [[20, -20, 3.4], [28, -8, 2.4], [-30, -4, 2.4]]) { g.beginPath(); g.arc(x, y, r2, 0, TAU); g.fill(); } }
      eyes(g, -12, 12, -5, 5.6); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(0, 1, 4.5, Math.PI*.15, Math.PI*.85); g.stroke(); }
    else { const pul = low() ? 0 : Math.sin(b.t*4)*3; g.lineWidth = 3; g.fillStyle = hot ? '#B79AC9' : '#6E4A86'; g.beginPath(); g.ellipse(0, 0, 90, 39, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = hot ? '#CDB7DB' : '#8E68A8'; g.beginPath(); g.ellipse(0, -12, 66, 19, 0, 0, TAU); g.fill();
      for (const sx of [-1,1]) { g.lineWidth = 2.5; g.fillStyle = '#D9799F'; g.beginPath(); g.ellipse(sx*60, 14, 16, 10, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(sx*60, 14, 4, 0, TAU); g.fill(); }
      if (!low()) { g.fillStyle = 'rgba(246,227,161,.25)'; g.beginPath(); g.arc(0, 9, 27+pul, 0, TAU); g.fill(); }
      g.fillStyle = b.phase==3 ? '#D9644A' : '#E2B84A'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 9, 15+pul, 0, TAU); g.fill(); g.stroke(); eyes(g, -22, 22, -14, 6); }
    g.restore(); };
  const btn = (B, txt, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 3; rr(g, B.x, B.y, B.w, B.h, B.h/2); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.textAlign = 'center'; g.font = '700 15px '+A.font; A.FT(g, txt, B.x + B.w/2, B.y + B.h/2 + 5, B.w - 16); };
  const overlay = (big, lines, tint, two) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, W/2, H/2 - 96, W - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, W/2, H/2 - 58 + i*23, W - 28));
    /* 46a: the medal you hold in this game above the title, and the next one (or the one just earned) under the buttons */
    { const tr = mode == 'r' ? medR() : medW(); if (tr > 0) medalAt(g, W/2, H/2 - 152, 15, tr); g.fillStyle = newMed ? '#E2B84A' : '#F6E3A1'; g.font = '600 12.5px '+A.font; g.textAlign = 'center'; A.FT(g, podNew ? 'New wing mate: the Scout Pod!' : newMed ? 'New: '+MN[newMed]+' medal!' : medLine(mode), W/2, H/2 + (two ? 235 : 189), W - 28); }
    btn(two ? XB2 : XB1, 'Medals', '#F6E3A1');
    btn(hb(), 'How to play', '#FBF7EE');
    if (showMB()) { const lk = mode == 'c' && !rOpen(); if (!lk) btn(MB, mode == 'c' ? 'Boss Rush' : 'Star Ranger', '#E2B84A'); else { g.fillStyle = '#EDE9D8'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, MB.x, MB.y, MB.w, MB.h, MB.h/2); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.textAlign = 'center'; g.font = '700 15px '+A.font; A.FT(g, 'Boss Rush', MB.x + MB.w/2 + 9, MB.y + MB.h/2 + 5, MB.w - 40); lockAt(g, MB.x + 27, MB.y + MB.h/2 + 1); } }
    if (!TOUCH) { g.fillStyle = '#D5F367'; g.font = '600 12px '+A.font; g.textAlign = 'center'; A.FT(g, 'H: How to play', W/2, H/2 + (two ? 216 : 170), W - 28); }
    if (two) btn(NB, sureT > 0 ? 'Press again: the saved run goes' : 'New game from wave 1', sureT > 0 ? '#E2B84A' : '#EDE9D8'); };
  const draw = () => { const look = skNow(); if (!bgC) bgC = mkBg(); if (mode == 'r' && !bgR) bgR = mkBg(1);
    g.save(); if (shake > 0 && !low()) g.translate((Math.random()-.5)*shake*14, (Math.random()-.5)*shake*14);
    g.fillStyle = mode == 'r' ? '#2A1B33' : '#1B2140'; g.fillRect(-10,-10,W+20,H+20); g.drawImage(mode == 'r' ? bgR : bgC, 0, 0, W, H);
    for (const s of stars) { g.fillStyle = s.z > 1.2 ? '#FBF7EE' : s.z > .8 ? '#A9B8E0' : '#5C6A96'; g.fillRect(s.x, s.y, s.z > 1 ? 2 : 1, s.z > 1 ? 2 : 1); }
    // rocks: a dark edge under every piece that is left, then the piece (a hit piece is darker)
    g.fillStyle = INK; for (const B of bunkers) for (const cell of B) if (cell.hp > 0) g.fillRect(cell.x-2, cell.y-2, 10, 10);
    for (const B of bunkers) for (const cell of B) if (cell.hp > 0) { const v = ((cell.x*7 + cell.y*13) / 6 | 0) % 4; g.fillStyle = cell.hp > 1 ? (v == 1 ? '#B48C63' : v == 2 ? '#9C7753' : '#A9825C') : '#7A6350'; g.fillRect(cell.x, cell.y, 6, 6); if (cell.hp > 1 && ((cell.x + cell.y) / 6 | 0) % 3 == 0) { g.fillStyle = '#C29B6B'; g.fillRect(cell.x + 1, cell.y + 1, 3, 2); }
      /* 44i: moss on the top stones, a crack in a stone that was hit */
      if (cell.top) { g.fillStyle = cell.hp > 1 ? '#8DBF7A' : '#6F9163'; g.fillRect(cell.x, cell.y, 6, 2.2); if (v % 2) g.fillRect(cell.x + 1, cell.y + 2, 2, 1.4); }
      if (cell.hp == 1) { g.fillStyle = INK; g.fillRect(cell.x + 1, cell.y + (cell.top ? 2.4 : 1), 1.4, 1.6); g.fillRect(cell.x + 2.4, cell.y + 2.6, 1.4, 1.6); g.fillRect(cell.x + 3.8, cell.y + 4, 1.4, 1.6); } }
    /* 48d: the lanes of light: pale with dashed edges while they warn (they blink faster as the time runs out), then a bright outlined beam */
    if (boss && boss.beams) for (const m of boss.beams) { const y1 = H - 30;
      if (m.warn > 0) { const u = 1 - m.warn/m.w0, bl = low() ? 1 : (Math.sin(t*(9 + u*24)) > -.2 ? 1 : .4); g.globalAlpha = (.10 + .14*u)*bl; g.fillStyle = '#F6E3A1'; g.fillRect(m.x - 22, 0, 44, y1);
        g.globalAlpha = .85*bl; g.strokeStyle = '#F6E3A1'; g.lineWidth = 2; g.setLineDash([7, 7]); for (const s of [-22, 22]) { g.beginPath(); g.moveTo(m.x + s, 0); g.lineTo(m.x + s, y1); g.stroke(); } g.setLineDash([]);
        g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 5; for (let pass = 0; pass < 2; pass++) { for (const yy of [y1 - 22, y1 - 12]) { g.beginPath(); g.moveTo(m.x - 9, yy - 7); g.lineTo(m.x, yy); g.lineTo(m.x + 9, yy - 7); g.stroke(); } g.strokeStyle = '#F6E3A1'; g.lineWidth = 2.2; } g.globalAlpha = 1; }
      else { const fk = low() ? 0 : Math.sin(t*44)*1.5; g.globalAlpha = Math.min(1, m.on/.15); g.fillStyle = INK; g.fillRect(m.x - 25 - fk, 0, 50 + 2*fk, y1); g.fillStyle = '#F6E3A1'; g.fillRect(m.x - 22 - fk, 0, 44 + 2*fk, y1); g.fillStyle = '#FBF7EE'; g.fillRect(m.x - 9, 0, 18, y1); g.globalAlpha = 1; } }
    for (const a of aliens) drawAlien(a);
    if (boss) drawBoss(g, boss);
    for (const b of bullets) { if (!low()) { g.fillStyle = 'rgba(213,243,103,.3)'; g.fillRect(b.x-1.5, b.y+3, 3, 12); } g.fillStyle = INK; g.fillRect(b.x-3, b.y-8.5, 6, 13); g.fillStyle = pw.rapid > 0 ? '#E2B84A' : '#D5F367'; g.fillRect(b.x-1.5, b.y-7, 3, 10); }
    for (const b of ebul) { g.fillStyle = b.bub ? '#9CCBDA' : b.big ? '#D9799F' : '#E08A4A'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, b.big ? 7.5 : 5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(b.x - (b.big ? 2 : 1.3), b.y - (b.big ? 2 : 1.3), b.big ? 2.2 : 1.5, 0, TAU); g.fill(); }
    for (const d of drops) powTo(g, d.k, d.x, d.y + (low() ? 0 : Math.sin(t*6 + d.x)*1.5), 12);
    if (state=='play' || state=='clear' || state=='quiz') { const fl = low() ? .7 : .5 + .5*Math.abs(Math.sin(t*38));
      g.save(); g.translate(ship.x, ship.y); if (!low()) g.rotate(lean); A.charAnim(g, 0, 0, {seed:3, box:[-26, -24, 52, 46], feet:16}, performance.now()/1000, g2 => shipTo(g2, look, fl)); g.restore();
      if (wing) { g.save(); g.translate(ship.x+wOff, ship.y+4); if (podNow()) { g.translate(0, low() ? 0 : Math.sin(t*5)*1.5); if (!low()) g.rotate(lean*.7); podTo(g, fl); } else { if (!low()) g.rotate(lean); g.scale(.75, .75); shipTo(g, look, fl); } g.restore(); }
      if (shield > 0) { g.strokeStyle = 'rgba(213,243,103,'+(low() ? .7 : .5+.2*Math.sin(performance.now()/120))+')'; g.lineWidth = 2.5; g.beginPath(); g.arc(ship.x, ship.y, 26, 0, TAU); g.stroke(); }
      // the dotted ring means the ship cannot be hit yet; it blinks in its last 0.8 s (the ship itself used to blink)
      if (ship.inv > 0) { g.globalAlpha = ship.inv < .8 ? (Math.sin(t*26) > 0 ? .9 : .25) : .85; g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.setLineDash([5, 6]); g.lineDashOffset = low() ? 0 : -t*18; g.beginPath(); g.arc(ship.x, ship.y, 31, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } }
    for (const p of parts) { g.globalAlpha = Math.max(0, Math.min(1, p.t)); g.fillStyle = p.c; g.fillRect(p.x, p.y, 3, 3); } g.globalAlpha = 1;
    for (const q of rings) { const u = 1 - q.t/(q.T || .32), rad = (q.r || 7) + u*(q.g || 11); g.globalAlpha = Math.max(0, 1 - u); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, rad, 0, TAU); g.stroke(); g.strokeStyle = q.c || '#D6ECF4'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, rad, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.3); g.font = '800 '+(q.big ? 19 : 14)+'px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // bottom strip: wave, score, shields, ships
    g.fillStyle = '#141A33'; g.fillRect(0, H-28, W, 28); g.fillStyle = INK; g.fillRect(0, H-30, W, 2.5); g.fillStyle = '#FBF7EE'; g.font = '700 14px '+A.font; g.textAlign = 'left';
    if (mode == 'r') { A.FT(g, 'RUSH: BOSS '+Math.max(1, rN), 12, H-9); g.fillStyle = '#E2B84A'; A.FT(g, rDown+' down', 126, H-9); g.fillStyle = '#FBF7EE'; } else { A.FT(g, 'WAVE '+wave, 12, H-9); A.FT(g, A.fmt(score)+' pts', 96, H-9); }
    { const n = Math.max(0, lives), mini = x => { g.save(); g.translate(x, H-15); g.scale(.5, .5); shipTo(g, look, 0); g.restore(); }; let lx = W - 12;
      if (n <= 5) { for (let i = 0; i < n; i++) mini(W - 20 - i*24); lx = W - 12 - n*24; } else { g.textAlign = 'right'; g.fillStyle = '#FBF7EE'; g.font = '700 14px '+A.font; const tx = 'x '+n; A.FT(g, tx, W - 10, H-9); const tw = g.measureText(tx).width; mini(W - 26 - tw); lx = W - 44 - tw; }
      if (state == 'play' && n == 1) { g.textAlign = 'right'; g.fillStyle = '#E2B84A'; g.font = '700 12px '+A.font; A.FT(g, 'LAST SHIP', lx - 2, H-10); lx -= 76; }
      if (shield > 0) { const sh = x => { g.fillStyle = '#B9D98A'; g.strokeStyle = INK; g.lineWidth = 1.6; shieldPath(g, x, H-15.5, 6.5); g.fill(); g.stroke(); };
        if (shield <= 3) { for (let i = 0; i < shield; i++) sh(lx - 10 - i*17); } else { g.textAlign = 'right'; g.fillStyle = '#FBF7EE'; g.font = '700 13px '+A.font; const tx = 'x '+shield; A.FT(g, tx, lx - 2, H-9); sh(lx - 14 - g.measureText(tx).width); } } }
    // shot capsules that are running: the capsule with a ring that empties, in the strip (the old bars sat on top of the ship)
    { let px = 206; for (const k of ['double','spread','rapid']) if (pw[k] > 0) { powTo(g, k, px, H-14.5, 7.5); g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.beginPath(); g.arc(px, H-14.5, 11, -Math.PI/2, -Math.PI/2 + TAU*Math.min(1, pw[k]/POW[k].t)); g.stroke(); px += 28; } }
    if (combo >= 5) { const left = ship.x > W/2; g.font = '800 15px '+A.font; g.textAlign = left ? 'left' : 'right'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText('COMBO x'+combo, left ? 10 : W-10, H-40); g.fillStyle = '#E2B84A'; g.fillText('COMBO x'+combo, left ? 10 : W-10, H-40); }
    if (boss) { const bw = 360, bx = (W-bw)/2; g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, bx-10, 5, bw+20, 35, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '700 12px '+A.font; g.textAlign = 'center'; A.FT(g, boss.n.toUpperCase()+(boss.kind=='big' ? ', PHASE '+boss.phase : boss.kind=='crab' && boss.open > 0 ? ': MOUTH OPEN' : boss.kind=='jelly' && boss.beams.length ? ': LANTERN LIT' : ''), W/2, 19);
      g.fillStyle = '#4A2E2A'; g.fillRect(bx, 24, bw, 10); g.fillStyle = boss.kind=='big' ? '#8E68A8' : boss.kind=='jelly' ? '#D9799F' : '#D9644A'; g.fillRect(bx, 24, bw*Math.max(0, boss.hp/boss.max), 10); g.lineWidth = 2; g.strokeRect(bx, 24, bw, 10); }
    // banners sit at the top (under the boss bar when there is one), never over the middle of the sky
    if (banner && banner.life > 0 && state != 'menu' && state != 'over') { const y0 = boss ? 44 : 6, bh = banner.s ? 37 : 26; g.globalAlpha = Math.min(.94, banner.life/.3); g.fillStyle = '#E2B84A'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, 36, y0, W-72, bh, 13); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 15px '+A.font; A.FT(g, banner.t, W/2, y0 + 17, W-96);
      if (banner.s) { g.font = '600 11.5px '+A.font; A.FT(g, banner.s, W/2, y0 + 30.5, W-96); } g.globalAlpha = 1; }
    /* 42k: the round pause button, READY after a pause, the pause screen */
    if ((state == 'play' || state == 'clear') && !paused) { g.globalAlpha = .88; g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(PB.x, PB.y, PB.r, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(PB.x - 5, PB.y - 6, 3.6, 12); g.fillRect(PB.x + 1.4, PB.y - 6, 3.6, 12);
      if (readyT > 0) { g.font = '800 30px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 6; g.strokeText('READY', W/2, H/2 - 40); g.fillStyle = '#E2B84A'; g.fillText('READY', W/2, H/2 - 40); } }
    if (paused) { g.fillStyle = 'rgba(1,86,64,.78)'; g.fillRect(0, 0, W, H); g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, W/2 - 21, H/2 - 150, 16, 44, 4); g.fill(); g.stroke(); rr(g, W/2 + 5, H/2 - 150, 16, 44, 4); g.fill(); g.stroke();
      g.textAlign = 'center'; g.fillStyle = '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, 'PAUSED', W/2, H/2 - 60, W - 24); g.fillStyle = '#fff'; g.font = '500 15px '+A.font;
      [TOUCH ? 'Tap to fly on' : 'Click, or press Enter, Space or a steering key, to fly on', 'Your run is safe: closing the game saves it'].slice(0, mode == 'r' ? 1 : 2).forEach((s2, i) => A.FT(g, s2, W/2, H/2 - 24 + i*23, W - 28));
      /* 46a: the card can be read in a pause */ btn(HBP, 'How to play', '#FBF7EE'); if (!TOUCH) { g.fillStyle = '#D5F367'; g.font = '600 12px '+A.font; g.textAlign = 'center'; A.FT(g, mode == 'r' ? 'H: How to play.  L: leave this rush' : 'H: How to play.  L: end this game', W/2, HBP.y + HBP.h + 20, W - 28); }
      if (!helpOpen) btn(LB, mode == 'r' ? (sureT > 0 ? 'Press again to leave' : 'Leave this rush') : (sureT > 0 ? (TOUCH ? 'Tap again to end' : 'Press again to end') : 'End this game'), sureT > 0 ? '#E2B84A' : '#EDE9D8'); }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, W-4, H-4, 11); g.stroke();
    const go = TOUCH ? 'Tap' : 'Click or press Space';
    if (state=='menu' && mode == 'r') overlay('BOSS RUSH', ['One boss after another. You have 3 ships.', 'The Saucer Chief brings his escort', 'No points and no tickets here:', 'your best rush is kept', (TOUCH ? 'Tap' : 'Click or press Space')+' to launch'], '#E2B84A');
    else if (state=='over' && mode == 'r') overlay(rNew ? 'NEW BEST RUSH!' : left ? 'RUSH LEFT' : 'RUSH OVER', [rDown+(rDown == 1 ? ' boss beaten' : ' bosses beaten'), 'Best rush: '+rn('rb')+(rn('rb') == 1 ? ' boss' : ' bosses'), newSk ? 'New ship: '+newSk+'!' : rDown % 7 == 6 ? 'Lady Glimmer was next: boss '+(rDown + 1) : '', go+' to rush again'].filter(Boolean), '#E2B84A');
    else if (state=='menu') { if (saved) overlay('STAR RANGER', ['Saved run: wave '+(saved.wave+1)+', '+A.fmt(saved.score)+' points', go+' to fly on'], null, true);
      else overlay('STAR RANGER', TOUCH ? ['Hold a finger on the sky:', 'the ship flies under it and fires', 'Clear every wave of space critters', 'A boss comes every 5 waves', 'Tap to launch'] : ['Left and Right (or A and D) move the ship', 'Hold Space to fire, or hold the mouse on the sky', 'Clear every wave of space critters', 'A boss comes every 5 waves', 'Click or press Space to launch']); }
    if (state=='over' && mode == 'c') { const acc = shots ? hits/shots : 0, bon = Math.round(Math.min(.5, acc*.5)*100), best = newBest && fin > 0;
      overlay(best ? 'NEW BEST!' : left ? 'GAME ENDED' : 'GAME OVER', [A.fmt(fin)+' points', bon > 0 ? 'with +'+bon+'% for good aim' : '', 'Wave '+wave+', '+kills+(kills == 1 ? ' critter' : ' critters')+(bossK ? ', '+bossK+(bossK == 1 ? ' boss' : ' bosses') : ''), 'Best score: '+A.fmt(rn('bs')), newSk ? 'New ship: '+newSk+'!' : '', go+' to fly again'].filter(Boolean), best ? '#E2B84A' : null); } };
  // ---------------- How to play ----------------
  let kbFoc = false;   /* 44i: true after Tab walked the card; then Enter / Space press the button in the ring */
  const liveBtns = () => helpEl ? [...helpEl.querySelectorAll('button')].filter(b => !b.disabled && b.dataset.open != '0') : [];
  const keyOf = b => b.dataset.tab != null ? 't'+b.dataset.tab : b.dataset.sk ? 's'+b.dataset.sk : (b.dataset.gp || '');
  const reopen = pg => { const kf = kbFoc, ae = document.activeElement, id = kf && helpEl && ae && helpEl.contains(ae) ? keyOf(ae) : ''; closeHelp(); openHelp(pg); if (kf && helpEl) { kbFoc = true; helpEl.dataset.kb = '1'; const b = liveBtns().find(x => keyOf(x) == id); if (b) b.focus(); } };
  const closeHelp = () => { helpOpen = false; kbFoc = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = pg0 => { if (helpOpen || ((state == 'play' || state == 'clear') && !paused) || state == 'quiz') return;   /* 46a: it opens in a pause too, and has a third page */ helpOpen = true; helpPage = pg0 == 1 ? 1 : pg0 == 2 ? 2 : 0; sureT = 0; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'sr-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:4px 12px;width:466px;max-height:592px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { e.stopPropagation(); kbFoc = false; if (helpEl) helpEl.dataset.kb = '0'; }; helpEl.onclick = closeHelp; helpEl.dataset.kb = '0';
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.3px;line-height:1.18;margin:0 0 1px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    const pic = (w2, h2, fn) => { const cv = document.createElement('canvas'); cv.width = w2*2; cv.height = h2*2; cv.style.cssText = 'width:'+w2+'px;height:'+h2+'px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    { const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 2px'); ['How to play', 'Boss Rush', 'Medals'].forEach((n, i) => { const on = helpPage == i, tb = mk('button', 'flex:1;border:'+(on ? '2.5px' : '1.5px')+' solid '+INK+';border-radius:999px;padding:1px 6px;font-family:'+A.font+';font-weight:700;font-size:12.5px;cursor:pointer;color:#015640;background:'+(on ? '#F6E3A1' : '#EDE9D8'), n); tb.dataset.tab = i; tb.dataset.on = on ? '1' : '0'; tb.onclick = () => reopen(i); tabs.appendChild(tb); }); card.appendChild(tabs); }
    const lookBtn = e => { const cur = skNow(), open = has(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = pic(40, 32, q => { q.translate(20, 15); q.scale(.8, .8); shipTo(q, e.k, .6); }); cv.style.margin = '0 auto';
      bt.append(cv, mk('div', '', open ? e.n : e.j ? 'Beat Lady Glimmer' : e.p ? 'Beat Captain Pincer' : e.m ? e.need+' bosses in a rush' : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = () => { REC.sk = e.k; saveRec(); reopen(helpPage); }; return bt; };
    const okBtn = () => { const ok = mk('button', 'display:block;margin:4px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'sr-ok'; ok.onclick = closeHelp; card.appendChild(ok); helpEl.appendChild(card); helpEl.appendChild(mk('style', '', '[data-gp=sr-card] button:focus{outline:none}[data-gp=sr-card][data-kb="1"] button:focus{outline:3px solid #D9644A;outline-offset:1px}')); wrap.appendChild(helpEl); };
    if (helpPage == 1) { const big = (tx) => card.appendChild(mk('div', 'font-size:12.5px;line-height:1.24;margin:0 0 4px', tx));
      const bp = mk('div', 'display:flex;justify-content:space-around;align-items:flex-end;margin:4px 0 6px;text-align:center;font-size:12px;font-weight:700'); bp.dataset.gp = 'sr-boss';
      [['Saucer Chief', 92, 46, q => { q.translate(46, 27); q.scale(.92, .92); drawBoss(q, {kind:'mini', t:0, fl:0}); }], ['Grand Hive Mother', 120, 58, q => { q.translate(60, 30); q.scale(.62, .62); drawBoss(q, {kind:'big', t:0, fl:0, phase:1}); }], ['Captain Pincer', 112, 58, q => { q.translate(56, 32); q.scale(.76, .76); drawBoss(q, {kind:'crab', x:0, y:0, t:0, fl:0, open:0, side:1, shootT:9}); }], ['Lady Glimmer', 76, 70, q => { q.translate(34, 40); q.scale(.68, .68); drawBoss(q, {kind:'jelly', x:0, y:0, t:0, fl:0, beams:[1]}); }]].forEach(([n, w2, h2, fn]) => { const d = mk('div', ''); const cv = pic(w2, h2, fn); cv.style.margin = '0 auto'; d.append(cv, mk('div', '', n)); bp.appendChild(d); });
      card.appendChild(bp);
      big('Boss Rush is one boss after another, with nothing in between. The Saucer Chief comes first and brings his escort: clear them all. Then the Grand Hive Mother. Then Captain Pincer, who only comes here. Then all three again, stronger.');
      big('Captain Pincer shoots from his claws. Before he blows a row of bubbles he opens his mouth: shots count double while it is open, and the row always has one gap to fly through.');
      { const d = mk('div', 'font-size:12.5px;line-height:1.24;margin:0 0 4px', 'Lady Glimmer, a lantern jellyfish, is boss 7 (and 14, 21 ...). When her lantern lights up, pale lanes show where light will fall: fly out of them. Rocks do not stop light. Shots count double while the lantern is lit.'); d.dataset.gp = 'sr-jelly'; card.appendChild(d); }
      big('You have 3 ships and no upgrades. Capsules fall as usual, and a beaten boss drops a Wing Mate.');
      big('A rush gives no points and no tickets, counts for no goal and is never saved. Only your best rush is kept. Your Star Ranger scores and records stay as they are.');
      const rg = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center;margin:0 0 6px'); rg.dataset.gp = 'sr-rrec';
      [['Best rush (bosses)', rn('rb'), 'rb'], ['Rushes flown', rn('rg'), 'rg']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:11px;font-weight:600', n)); d.firstChild.dataset.rrec = k; rg.appendChild(d); });
      { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', A.fmt(rn('pk'))), mk('div', 'font-size:11px;font-weight:600', 'Pincer beaten')); d.firstChild.dataset.prec = 'pk'; rg.appendChild(d); }
      { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div', 'font-size:17px;font-weight:700;line-height:1.1', A.fmt(rn('jk'))), mk('div', 'font-size:11px;font-weight:600', 'Glimmer beaten')); d.firstChild.dataset.jrec = 'jk'; rg.appendChild(d); }
      card.appendChild(rg);
      card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:2px 0 3px', 'The rush ships'));
      { const rw = mk('div', 'display:grid;grid-template-columns:104px 104px 1fr;gap:8px;align-items:center;margin:0 0 5px'); rw.dataset.gp = 'sr-rships'; rw.append(lookBtn(SK.find(x => x.m)), lookBtn(SK.find(x => x.j)), mk('div', 'font-size:12px;line-height:1.25', 'Comet Tail: 4 bosses in one rush. Glow Wing: beat Lady Glimmer. Both fly in Star Ranger too.')); card.appendChild(rw); }
      if (!rOpen()) { const lk = mk('div', 'font-size:13px;font-weight:700;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:10px;padding:6px 10px;text-align:center', 'Locked. Finish '+NEED_R+' games of Star Ranger to open Boss Rush: '+Math.min(NEED_R, rn('g'))+' of '+NEED_R+' so far.'); lk.dataset.gp = 'sr-rlock'; card.appendChild(lk); }
      else { const go2 = mk('button', 'display:block;margin:0 auto;border:2.5px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#E2B84A;color:#015640', mode == 'r' ? 'Back to Star Ranger' : 'Play Boss Rush'); go2.dataset.gp = 'sr-rgo'; go2.onclick = () => { const m = mode == 'r' ? 'c' : 'r'; closeHelp(); swap(m); }; if (saved) { go2.disabled = true; go2.style.opacity = .55; go2.textContent = 'Fly on or end your saved run first'; } else if (state == 'play' || state == 'clear') { go2.disabled = true; go2.style.opacity = .55; go2.textContent = mode == 'r' ? 'Finish this rush first' : 'Finish this game first'; } card.appendChild(go2); }
      okBtn(); return; }
    /* 46a: the Medals page */
    if (helpPage == 2) { const big = (tx, b) => card.appendChild(mk('div', 'font-size:13px;line-height:1.3;margin:0 0 6px'+(b ? ';font-weight:700' : ''), tx));
      big('Medals come from the records this device already keeps, so the ones you have earned before are here from the start. Nothing is taken away, and a medal gives no points and no tickets.');
      const mrow = (id, head, L, have, val, unit) => { card.appendChild(mk('div', 'font-size:13.5px;font-weight:700;margin:4px 0 3px', head));
        const rw = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;margin:0 0 3px'); rw.dataset.gp = id; rw.dataset.medal = have;
        [1, 2, 3].forEach(tr => { const got = have >= tr, d = mk('div', 'background:'+(got ? '#F6E3A1' : '#EDE9D8')+';border:1.5px solid '+INK+';border-radius:10px;padding:4px 2px 3px'); d.dataset.tier = tr; d.dataset.got = got ? '1' : '0';
          const cv = pic(44, 48, q => medalAt(q, 22, 19, 17, got ? tr : 0)); cv.style.margin = '0 auto'; d.append(cv, mk('div', 'font-size:12.5px;font-weight:700;line-height:1.15', MN[tr].charAt(0).toUpperCase()+MN[tr].slice(1)), mk('div', 'font-size:11.5px;font-weight:600;line-height:1.15', unit(L[tr-1]))); rw.appendChild(d); });
        card.appendChild(rw); card.appendChild(mk('div', 'font-size:12px;line-height:1.3;margin:0 0 6px', val)); };
      mrow('sr-wmed', 'Star Ranger: the highest wave you reached', WMED, medW(), 'Your highest wave: '+rn('bw')+'. '+medLine('c')+'.', v => 'wave '+v);
      mrow('sr-rmed', 'Boss Rush: the most bosses in one rush', RMED, medR(), 'Your best rush: '+rn('rb')+(rn('rb') == 1 ? ' boss' : ' bosses')+'. '+medLine('r')+'.', v => v+(v == 1 ? ' boss' : ' bosses'));
      card.appendChild(mk('div', 'font-size:13.5px;font-weight:700;margin:4px 0 3px', "Captain Pincer's ship"));
      { const rw = mk('div', 'display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:center;margin:0 0 6px'); rw.dataset.gp = 'sr-clawrow'; rw.append(lookBtn(SK.find(x => x.p)), mk('div', 'font-size:12px;line-height:1.3', 'The Red Claw is yours once you beat Captain Pincer in a Boss Rush. He is the third boss of a rush. It flies in Star Ranger too.')); card.appendChild(rw); }
      /* 50m: the wing mate's look */
      card.appendChild(mk('div', 'font-size:13.5px;font-weight:700;margin:4px 0 3px', 'Your wing mate'));
      { const open = podOpen(), on = podNow(), rw = mk('div', 'display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:center;margin:0 0 6px'); rw.dataset.gp = 'sr-podrow';
        const bt = mk('button', 'border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.gp = 'sr-pod'; bt.dataset.open = open ? '1' : '0'; bt.dataset.on = on ? '1' : '0';
        const cv = pic(40, 32, q => { q.translate(20, 18); q.scale(.95, .95); podTo(q, .6); }); cv.style.margin = '0 auto';
        bt.append(cv, mk('div', '', open ? (on ? 'Scout Pod: on' : 'Scout Pod: off') : Math.min(POD_NEED, rn('wm'))+' of '+POD_NEED+' rescued')); if (open) bt.onclick = () => { REC.wl = on ? 0 : 1; saveRec(); reopen(2); };
        rw.append(bt, mk('div', 'font-size:12px;line-height:1.3', 'Catch '+POD_NEED+' Wing Mate capsules and the Scout Pod flies beside you. '+(TOUCH ? 'Tap' : 'Click')+' it to switch between the pod and a small copy of your ship. It fires and is hit like any wing mate.')); card.appendChild(rw); }
      okBtn(); return; }
    line('Keys.', 'Left and Right (or A and D) move the ship. Hold Space to fire.');
    line('Finger or mouse.', 'Hold a finger on the sky. The ship flies under it and fires by itself.');
    line('Pause.', 'Enter or the round button at the top left pauses. So does leaving the window.');
    line('Waves.', 'Shoot every space critter to clear the wave (bonus: 250 times the wave number). They never land.');
    const cg = mk('div', 'display:grid;grid-template-columns:repeat(2,1fr);gap:2px 6px;margin:2px 0 3px'); cg.dataset.gp = 'sr-crit';
    [['bloop', '10 points, 1 hit'], ['zapper', '20, 1 hit, shoots often'], ['swooper', '30, 2 hits, dives'], ['shell', '40 points, 3 hits']].forEach(([k, tx]) => { const d = mk('div', 'font-size:11px;display:flex;align-items:center;gap:5px'); d.dataset.crit = k; d.append(pic(42, 28, q => { q.translate(21, 15.5); q.scale(.9, .9); alienTo(q, k, true, false); }), mk('span', '', '')); d.lastChild.append(mk('b', '', KIND[k].n+': '), document.createTextNode(tx)); cg.appendChild(d); });
    card.appendChild(cg);
    line('Points.', 'Points are times the wave number, and double for a critter shot while it dives. From wave 8 all but the Bloops take one more hit.');
    line('Combo.', 'Critters shot quickly one after another are worth up to 50 more each. From 10 in a row capsules fall more often.');
    line('Capsules and rocks.', 'Fly into a falling capsule to take it. Rocks stop all shots, yours too, and crumble.');
    const pg = mk('div', 'display:grid;grid-template-columns:repeat(2,1fr);gap:2px 6px;margin:2px 0 3px'); pg.dataset.gp = 'sr-pow';
    [['double', 'side by side, 15 s'], ['spread', 'a fan of three, 12 s'], ['rapid', 'much faster, 12 s'], ['shield', 'blocks a hit (up to 3)'], ['rescue', 'twice the shots. It takes the next hit. A second one pays 500.']].forEach(([k, tx], i) => { const d = mk('div', 'font-size:11px;display:flex;align-items:center;gap:5px'+(i == 4 ? ';grid-column:1 / 3' : '')); d.dataset.pow = k; d.append(pic(24, 24, q => powTo(q, k, 12, 12, 10)), mk('span', '', '')); d.lastChild.append(mk('b', '', POW[k].n+': '), document.createTextNode(tx)); pg.appendChild(d); });
    card.appendChild(pg);
    line('Bosses.', 'The Saucer Chief comes every 5 waves and the Grand Hive Mother every 10. Shots on her glowing core count three times. A beaten boss drops a Wing Mate.');
    line('Ships.', 'You start with '+lives0()+'. A hit costs one ship and your shot capsules. A dotted ring means nothing can hit you yet. It blinks just before it ends.');
    line('Good aim.', 'At the end your score grows by half your hit rate, up to 50%.');
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:2px 0 1px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'sr-rec';
    [['Best score', rn('bs'), 'bs'], ['Highest wave', rn('bw'), 'bw'], ['Most critters in a game', rn('bn'), 'bn'], ['Critters shot', rn('n'), 'n'], ['Bosses beaten', rn('bk'), 'bk'], ['Games finished', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:2px 0 1px', 'Your ship (a better best score earns more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px');
    SK.filter(e => !e.m && !e.p && !e.j).forEach(e => row.appendChild(lookBtn(e)));
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  /* 44i: Tab and Shift+Tab walk the card's buttons (tabs, the ships you have, Play, Got it) with a red ring; Enter or Space press the one in the ring; H closes the card too */
  const helpKey = e => { if (!helpOpen) return; const k = e.key, eat = () => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
    if (k == 'Tab') { eat(); const Lb = liveBtns(); if (!Lb.length) return; let i = Lb.indexOf(document.activeElement); i = i < 0 ? (e.shiftKey ? Lb.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + Lb.length) % Lb.length; kbFoc = true; helpEl.dataset.kb = '1'; Lb[i].focus(); return; }
    if ((k == 'Enter' || k == ' ') && kbFoc && helpEl && helpEl.contains(document.activeElement) && document.activeElement.tagName == 'BUTTON') { eat(); if (!e.repeat) document.activeElement.click(); return; }
    if (k == 'Escape' || k == 'Enter' || k == ' ' || k == 'h' || k == 'H') { eat(); if (e.repeat && k != 'Escape') return; closeHelp(); } };
  const helpKeyUp = e => { if (helpOpen && (e.key == 'Enter' || e.key == ' ')) e.preventDefault(); };   /* the browser's own click on a focused button would press it a second time */
  window.addEventListener('keydown', helpKey, true); window.addEventListener('keyup', helpKeyUp, true);
  // ---------------- input ----------------
  // a game starts (or the saved run goes on) unless the card is open, a question is up, or the end screen has only just appeared (0.7 s)
  /* 42k: pause and the two modes */
  const pause = () => { if (paused || helpOpen || (state != 'play' && state != 'clear')) return false; paused = true; padT = .35; sureT = 0; for (const k in keys) keys[k] = false; touching = false; touchX = null; tid = null; return true; };
  const resume = () => { if (!paused || padT > 0) return false; paused = false; readyT = .6; sureT = 0; return true; };
  /* 48d: a paused rush can be left; it asks twice and then ends as if the last ship went (counted, the best rush kept) */
  const leave = () => { if (!paused || helpOpen || padT > 0 || state != 'play' && state != 'clear') return false; if (sureT > 0) { sureT = 0; paused = false; left = true; for (const k in keys) keys[k] = false; if (mode == 'r') rFinish(); else gameOver(); return true; }   /* 50m: Star Ranger too: End this game ends it like the last ship lost (points, tickets and records as always) */ sureT = 3; A.tone(330, .06, 'triangle', .04); return false; };
  const swap = m => { if ((m != 'c' && m != 'r') || m == mode || helpOpen || (state != 'menu' && state != 'over') || overT > 0 || saved || (m == 'r' && !rOpen())) return false;
    mode = m; left = false; podNew = false; state = 'menu'; aliens = []; bullets = []; ebul = []; drops = []; parts = []; bunkers = []; boss = null; banner = null; banQ.length = 0; pops.length = 0; rings.length = 0; newMed = 0; newSk = ''; rNew = false; newBest = false; wing = false; shield = 0; pw = {double:0, spread:0, rapid:0}; combo = 0; A.tone(m == 'r' ? 392 : 523, .07, 'triangle', .04); return true; };
  const mbPress = () => { if (!showMB() || helpOpen || overT > 0) return; if (mode == 'c' && !rOpen()) openHelp(1); else swap(mode == 'c' ? 'r' : 'c'); };
  const begin = () => { if (helpOpen || state == 'quiz' || overT > 0 || (state != 'menu' && state != 'over')) return; if (state == 'menu' && saved) newGame(saved); else newGame(); };
  // a new game over a saved run asks twice
  const askNew = () => { if (helpOpen || state != 'menu' || !saved) return; if (sureT > 0) { saved = null; newGame(); } else { sureT = 3; A.tone(330, .06, 'triangle', .04); } };
  // 40b: a held Space (you were firing when the last ship went) no longer starts the next game at once
  const offK = A.keys(e => { if (helpOpen) return; const k = e.key.length==1 ? e.key.toLowerCase() : e.key;
    if (paused) { if (!e.repeat && k == 'h') { openHelp(mode == 'r' ? 1 : 0); return; }   /* 46a */ if (k == 'l') { if (!e.repeat) leave(); return; } if (!e.repeat && (k == ' ' || k == 'Enter' || k == 'ArrowLeft' || k == 'ArrowRight' || k == 'a' || k == 'd')) resume(); return; }
    if (k == 'Enter' && (state == 'play' || state == 'clear')) { if (!e.repeat) pause(); return; }   /* 44i: Enter pauses */
    keys[k] = true;
    if (state == 'menu' || state == 'over') { if (e.repeat) return; if (k == 'h') { openHelp(mode == 'r' ? 1 : 0); return; } if (k == ' ' || k == 'Enter') begin(); else if (state == 'menu' && saved && k == 'r') begin(); else if (state == 'menu' && saved && k == 'n') askNew(); } });
  const ku = e => { const k = e.key.length==1 ? e.key.toLowerCase() : e.key; keys[k] = false; }; window.addEventListener('keyup', ku);
  const blur = () => { for (const k in keys) keys[k] = false; touching = false; touchX = null; tid = null; pause(); }; window.addEventListener('blur', blur);
  const vis = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', vis);   /* no stuck keys after the window loses focus */
  const at = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height}; };
  // every finger is its own press: lifting another finger does not stop the ship
  const pd = e => { if (helpOpen || state == 'quiz') return; const q = at(e);
    if (paused) { if (inBox(q, HBP)) { openHelp(mode == 'r' ? 1 : 0); return; } if (inBox(q, LB)) { leave(); return; } resume(); return; }
    if ((state == 'play' || state == 'clear') && Math.hypot(q.x - PB.x, q.y - PB.y) < (e.pointerType == 'touch' ? 24 : 16)) { pause(); return; }
    if (state == 'menu' || state == 'over') { if (inBox(q, hb())) { openHelp(0); return; } if (inBox(q, xb())) { openHelp(2); return; } if (showMB() && inBox(q, MB)) { mbPress(); return; } if (state == 'menu' && saved && inBox(q, NB)) { askNew(); return; } begin(); return; }
    tid = e.pointerId; touching = true; touchX = q.x; try { c.setPointerCapture(e.pointerId); } catch(_){} };
  const pm = e => { if (touching && e.pointerId == tid) touchX = at(e).x; };
  const up = e => { if (e.pointerId != tid) return; touching = false; touchX = null; tid = null; };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const fxStep = dt => { if (overT > 0) overT -= dt; if (sureT > 0) sureT -= dt; if (padT > 0) padT -= dt; if (readyT > 0 && !paused) readyT -= dt; if (paused) return;
    if (banner) { banner.life -= dt; if (banner.life <= 0) { banner = banQ.length ? banQ.shift() : null; if (banner && banQ.length > 1) banner.life = 1.5; } }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 20*dt; if (pops[i].life <= 0) pops.splice(i, 1); } };
  const offL = A.loop(dt => { A.mood(() => ({danger: state=="play" && lives==1, boss: !!boss})); t += dt;
    const go = !hold && !paused && !(readyT > 0);
    if ((state=='play' || state=='clear') && go) { let left = Math.min(dt, .1); while (left > 0) { const s = Math.min(left, 1/60); step(s); left -= s; } }
    if (state == 'clear' && go) { clearT -= Math.min(dt, .1); if (clearT <= 0) nextWave(); }
    fxStep(Math.min(dt, .1)); draw(); });
  // saves from wave 1 on (resumes at the start of the wave you were on). 40b: also while the Learning question between two waves is up (it was dropped there),
  // and a loaded run that is not continued yet is handed back as it came. The snapshot gained kills / lost / bossK (for the end screen); an old one loads with zeros.
  // 42k: the snapshot gained shots / hits (as they were when the wave you will fly again began). A Boss Rush is never saved: it hands back only a kept save that could not be read.
  const snapFn = () => mode == 'r' ? (badSnap || null) : (state=='play' || state=='clear' || state=='quiz') && wave >= 1 ? {v3:1, wave: state=='play' ? wave-1 : wave, score, lives, wing, kills, lost, bossK, shots: state=='play' ? sh0 : shots, hits: state=='play' ? hi0 : hits} : state == 'menu' ? (saved || badSnap || null) : null;
  api.snap && api.snap(snapFn);
  A._space = {get: () => ({state, wave, score, lives, shots, hits, aliens: aliens.length, boss: boss ? {n:boss.n, hp:boss.hp} : null, wing, shield, pw:{...pw}}), newGame, kill: () => { aliens.forEach(a => a.dead = 1); }, hurtBoss: n => { if (boss) boss.hp = Math.min(boss.hp, n); }, jump: w => { wave = w - 1; startWave(); }};
  A._dbg = A._dbg || {}; A._dbg.space = { gp: () => ({state, wave, score, lives, shield, wing, pw:{...pw}, kills, lost, bossK, shots, hits, fin, combo, aliens:aliens.map(a => [a.k, Math.round(a.x), Math.round(a.y), a.hp, a.dive ? 1 : 0]), boss:boss ? {kind:boss.kind, x:boss.x, y:boss.y, hp:boss.hp, max:boss.max, open:boss.open || 0, gap:boss.gap, wallT:boss.wallT, beamT:boss.beamT, beams:boss.beams ? boss.beams.map(m => [m.x, +m.warn.toFixed(2), +m.on.toFixed(2)]) : null} : null, bubs:ebul.filter(q => q.bub).map(q => [Math.round(q.x), Math.round(q.y)]), kbFoc, foc:helpEl && helpEl.contains(document.activeElement) ? keyOf(document.activeElement) : '', drops:drops.map(d => [d.k, Math.round(d.x), Math.round(d.y)]), bullets:bullets.length, ebul:ebul.length, parts:parts.length, rocks:bunkers.reduce((n, B) => n + B.filter(q => q.hp > 0).length, 0),
      WMED, RMED, medW:medW(), medR:medR(), newMed, medLineW:medLine('c'), medLineR:medLine('r'), rings:rings.length, HBP, sks:SK.filter(e => !e.j).map(e => e.k+(has(e) ? 1 : 0)).join(), glow:has(SK.find(e => e.j)), left, LB, XB:xb(), lean, POD_NEED, podOpen:podOpen(), podOn:podNow(), podNew, wm:rn('wm'),
      pops:pops.map(q => q.txt), ban:banner && banner.life > 0 ? banner.t : '', banS:banner && banner.life > 0 ? (banner.s || '') : '', banQ:banQ.map(b => b.t), helpOpen, HB:hb(), NB, MB, PB, mode, paused, padT, readyT, rN, rDown, rNew, wOff, helpPage, rOpen:rOpen(), showMB:showMB(), NEED_R, rec:REC, recBad, look:skNow(), newSk, newBest, overT, clearT, sureT, saved:!!saved, bad:!!badSnap, ship:{x:ship.x, y:ship.y, inv:ship.inv}, touching, touchX, isTouch:TOUCH, quiet, hold}),
    help: pg => openHelp(pg), pause, resume, leave, grant: k => grant(k), beam: list => castBeams(list), flourish, say, blur: () => blur(), swap, mb: mbPress, snapNow: () => snapFn(),
    set: o => { if (o.lives != null) lives = o.lives; if (o.shield != null) shield = o.shield; if (o.inv != null) ship.inv = o.inv; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); track(score); } if (o.wing != null) wing = !!o.wing; if (o.quiet != null) quiet = !!o.quiet; if (o.hold != null) hold = !!o.hold; if (o.x != null) ship.x = o.x; if (o.combo != null) { combo = o.combo; comboT = 2.2; } if (o.shots != null) shots = o.shots; if (o.hits != null) hits = o.hits; if (o.pw) Object.assign(pw, o.pw); if (o.padT != null) padT = o.padT; if (o.rN != null) rN = o.rN; if (boss && o.wallT != null) boss.wallT = o.wallT; if (boss && o.beamT != null) boss.beamT = o.beamT; if (boss && o.bossHp != null) boss.hp = o.bossHp; if (o.readyT != null) readyT = o.readyT; if (o.rec) { Object.assign(REC, o.rec); saveRec(); } },
    // put still critters on the sky ([kind, x, y, hits] each); with an empty list the wave is cleared on the next frame
    put: list => { ebul = []; bullets = []; aliens = list.map(q => ({k:q[0], K:KIND[q[0]], hx:q[1] - W/2 - formX, hy:q[2] - formY, x:q[1], y:q[2], hp:q[3] || KIND[q[0]].hp, dive:null, flap:0})); },
    drop: (k, x, y) => { drops.push({x, y, k, vy:90}); }, shot: (x, y, big, bub) => { ebul.push({x, y, vx:0, vy:200, big:big ? 1 : 0, bub:bub ? 1 : 0}); }, art: {medalAt, shipTo, drawBoss, podTo}, norocks: () => { bunkers = []; } };
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); document.removeEventListener('visibilitychange', vis); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('keyup', helpKeyUp, true); c.removeEventListener('pointerdown', pd); c.removeEventListener('pointermove', pm); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); closeHelp(); saveRec(); A._space = null; try { delete A._dbg.space; } catch(e) {} };
}});
})();
