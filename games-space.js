// Wilderland Arcade - STAR RANGER: an original alien-wave space shooter.
// Marching rows of space critters, dive-bombing swoopers, breakable rock bunkers, power-ups,
// a mini-boss every 5 waves and a big boss every 10 (with boss bars), Learn-mode questions between waves, touch controls.
// 40b (Games Polish, lap 1): drawn sky, critters, bosses, rocks, capsules and ship (house style), banners at the top, pops,
// a safety ring, own start / saved-run / end screens, How to play card, records and ship looks on this device (wl-space-rec).
// The rules (KIND, POW times, waves, bosses, shots, drops, scoring, the accuracy bonus) are the old lines.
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
  const say = (t2, s) => { const b = {t:t2, s, life:2.4}; if (banner && banner.life > .4) { if (banQ.length < 3) banQ.push(b); banner.life = Math.min(banner.life, 1); } else banner = b; };
  const pop = (x, y, txt, col, big, life) => { pops.push({x:Math.max(34, Math.min(W-34, x)), y:Math.max(60, Math.min(H-50, y)), txt, col:col || '#FBF7EE', big:!!big, life:life || .9}); if (pops.length > 10) pops.shift(); };
  const lives0 = () => A.lives(A.D(7,5,3) + A.U('life'));
  const bulCap = () => Math.min(10, 3 + Math.floor(wave/3)) + (boss ? 6 : 0);   // max enemy shots on screen at once
  // ---------------- records (this device only, like wl-comets-rec). Nothing in them ever goes down. ----------------
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-space-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-space-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Ranger', need:0}, {k:'sky', n:'Sky Dart', need:2500}, {k:'ember', n:'Ember Wing', need:8000}, {k:'star', n:'Gold Star', need:20000}];   /* ship looks, earned by your best score */
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && rn('bs') >= e.need ? e.k : 'plain'; };
  const counts = () => !A.immortal;   /* nothing is counted while an admin cannot be hit */
  // the best score, a new ship look, the best wave and the most critters in one game
  const track = v => { if (!counts()) return; if (wave > rn('bw')) REC.bw = wave; if (kills > rn('bn')) REC.bn = kills;
    if (v > rn('bs')) { const b4 = rn('bs'); REC.bs = v; if (best0 > 0 && !newBest) { newBest = true; if (state != 'over') say('NEW BEST SCORE'); } else if (!best0) newBest = true;
      const ne = SK.filter(e => e.need > b4 && e.need <= v).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; if (state != 'over') say('NEW SHIP: ' + ne.n.toUpperCase(), 'Pick your ship in How to play'); saveRec(); } } };
  // ---------------- the saved run ----------------
  // 40b: a saved run stays saved until it is continued or a new game is being played; one that cannot be read is handed back untouched
  let saved = null, badSnap = null;
  { const R0 = api.resume; if (R0 != null) { const okN = (v, a, b) => typeof v == 'number' && v === v && v >= a && v <= b;
      if (typeof R0 == 'object' && (R0.wave || R0.v3) && okN(R0.wave, 0, 1e6) && okN(R0.score, 0, 1e15) && okN(R0.lives, 1, 1e3)) saved = R0; else { badSnap = R0; console.error('[save] space: a saved run that cannot be read is left alone'); } } }
  // ---------------- waves ----------------
  const makeBunkers = () => { bunkers = []; const n = A.D(4,4,3); for (let b=0;b<n;b++) { const bx = W*(b+1)/(n+1) - 24, by = H-140; const cells = [];
      for (let r=0;r<5;r++) for (let q=0;q<8;q++) { if (r==4 && q>=2 && q<=5) continue; if (r==0 && (q==0||q==7)) continue; cells.push({x:bx+q*6, y:by+r*6, hp:2}); } bunkers.push(cells); } };
  const startWave = () => { wave++; aliens = []; ebul = []; boss = null; formX = 0; formY = 0; formDir = 1; diveT = 2.5; stepT = 0;
    if (wave % 10 == 0) { boss = {kind:'big', n:'Grand Hive Mother', x:W/2, y:110, hp:0, max:0, t:0, phase:1, shootT:1, armT:3, spawnT:5};
      boss.max = boss.hp = Math.round((240 + wave*24) * A.D(.7,1,1.4)); say('WAVE '+wave+': BOSS', 'The Grand Hive Mother arrives! Hit her glowing core.'); }
    else if (wave % 5 == 0) { boss = {kind:'mini', n:'Saucer Chief', x:W/2, y:90, hp:0, max:0, t:0, vx:90, shootT:1};
      boss.max = boss.hp = Math.round((70 + wave*10) * A.D(.7,1,1.4)); say('WAVE '+wave+': MINI-BOSS', 'The Saucer Chief is zooming in!'); }
    const rowsN = Math.min(5, 2 + Math.floor(wave/4)), colsN = Math.min(9, 6 + Math.floor(wave/5));
    if (!boss || boss.kind=='mini') { const order = ['shell','zapper','zapper','swooper','bloop','bloop'];
      for (let r=0;r<rowsN;r++) for (let q=0;q<colsN;q++) { const k = order[Math.max(0, order.length - rowsN + r)] || 'bloop', K = KIND[k];
        aliens.push({k, K, hx:q*38 - (colsN-1)*19, hy:60 + r*34 + (boss ? 50 : 0), x:0, y:0, hp:K.hp + (wave>=8 && k!='bloop' ? 1 : 0), dive:null, flap:Math.random()*6}); } }
    if (wave==1 || wave % 4 == 1) makeBunkers();
    if (!boss) say('WAVE '+wave, wave==1 ? (TOUCH ? 'Hold a finger on the sky to fly and fire' : 'Left and Right move. Hold Space to fire.') : rowsN+' rows of space critters');
    state = 'play'; track(score); };
  const nextWave = () => { if (A.learnOn()) { state = 'quiz'; quizOn = true; A.quiz(wrap, 'BONUS ROUND: answer for a power-up', ok => { quizOn = false; try { api.edu && api.edu(ok); } catch(e){} if (ok) { grant(PKEYS[Math.random()*PKEYS.length|0]); score += 100*wave; api.score(score); } startWave(); }); }
    else startWave(); };
  const newGame = r => { saved = null; badSnap = null; sureT = 0; banner = null; banQ.length = 0; pops.length = 0; newSk = ''; newBest = false; best0 = rn('bs'); kills = r ? Math.max(0, Math.floor(+r.kills || 0)) : 0; lost = r ? Math.max(0, Math.floor(+r.lost || 0)) : 0; bossK = r ? Math.max(0, Math.floor(+r.bossK || 0)) : 0; fin = 0;
    wave = r ? r.wave : 0; score = r ? r.score : 0; lives = r ? r.lives : lives0(); ship = {x:W/2, y:H-56, vx:0, inv:2}; wing = !!(r && r.wing); shield = A.U('shield'); pw = {double: A.U('power') ? 20 : 0, spread:0, rapid:0};
    bullets = []; ebul = []; parts = []; drops = []; hits = shots = 0; combo = 0; api.score(score); makeBunkers(); startWave(); };
  // ---------------- helpers ----------------
  const burst = (x, y, col, n) => { n = low() ? Math.min(4, n) : n; for (let i=0;i<n && parts.length < 220;i++) { const a = Math.random()*TAU, s = 40 + Math.random()*170; parts.push({x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, t:.6+Math.random()*.4, c:col}); } };
  // 40b: a Shield capsule can no longer take shields away (it set the count to 3 at most, even when the Deflector upgrade had given more)
  const grant = k => { if (k=='shield') shield = Math.max(shield, Math.min(3, shield+1)); else if (k=='rescue') { if (wing) { score += 500; } wing = true; } else pw[k] = POW[k].t; say(POW[k].n.toUpperCase(), k=='rescue' ? 'A rescued wing mate flies beside you: double firepower!' : k=='shield' ? 'Blocks one hit' : POW[k].t+' seconds'); A.sfx('win'); };
  const addScore = n => { score += n; api.score(score); track(score); };
  const alienPos = a => { if (a.dive) return; a.x = W/2 + formX + a.hx; a.y = a.hy + formY + Math.sin(performance.now()/500 + a.hx)*2; };
  const hitBunker = (b) => { for (const B of bunkers) for (const cell of B) { if (cell.hp <= 0) continue; if (b.x > cell.x-1 && b.x < cell.x+7 && b.y > cell.y-1 && b.y < cell.y+7) { cell.hp--; if (!low()) burst(b.x, b.y, '#A9825C', 2); return true; } } return false; };
  const fire = () => { const rate = pw.rapid > 0 ? .11 : .26; if (fireT > 0) return; fireT = rate; shots++;
    const guns = wing ? [-14, 14] : [0];
    guns.forEach(o => { const bx = ship.x + o; if (pw.spread > 0) [-.28,0,.28].forEach(a => bullets.push({x:bx, y:ship.y-16, vx:Math.sin(a)*520, vy:-Math.cos(a)*520}));
      else if (pw.double > 0) { bullets.push({x:bx-6, y:ship.y-14, vx:0, vy:-560}); bullets.push({x:bx+6, y:ship.y-14, vx:0, vy:-560}); }
      else bullets.push({x:bx, y:ship.y-16, vx:0, vy:-560}); });
    A.tone(880, .03, 'square', .02); };
  const endRun = () => { overT = .7; if (counts()) { REC.g = rn('g') + 1; track(fin); } saveRec(); };
  const killShip = () => { if (ship.inv > 0 || A.immortal) return; if (shield > 0) { shield--; ship.inv = 1.2; burst(ship.x, ship.y, '#B9D98A', 14); pop(ship.x, ship.y-30, 'SHIELD!', '#D5F367'); A.sfx('hit'); return; }
    if (wing) { wing = false; ship.inv = 1.5; burst(ship.x+14, ship.y, '#fff', 18); say('WING MATE DOWN', 'Catch another Wing Mate capsule to rescue one'); A.sfx('bad'); return; }
    lives--; lost++; ship.inv = 2.5; ebul = []; burst(ship.x, ship.y, '#E08A4A', 30); shake = .4; A.sfx('bad'); pw = {double:0, spread:0, rapid:0}; combo = 0;
    if (lives <= 0) { state = 'over'; A.sfx('over'); const acc = shots ? hits/shots : 0; fin = Math.round(score * (1 + Math.min(.5, acc*.5))); stat(api,'spaceWave',wave,'max'); endRun(); api.over(fin); return; }
    pop(ship.x, ship.y-34, lives + (lives == 1 ? ' SHIP LEFT' : ' SHIPS LEFT'), '#F3C2B8', false, 1.5); saveRec();
    ship.inv = 2.5; };
  const dropPow = (x, y) => { if (Math.random() < A.D(.11,.08,.06) + (combo>=10 ? .05 : 0)) { const k = Math.random() < .12 ? 'rescue' : PKEYS[Math.random()*4|0]; drops.push({x, y, k, vy:90}); } };
  const killAlien = a => { a.dead = 1; hits++; combo++; comboT = 2.2; const bonus = a.dive ? 2 : 1, gain = (a.K.pts * bonus + Math.min(50, combo)) * wave; kills++; if (counts()) REC.n = rn('n') + 1; addScore(gain); pop(a.x, a.y-4, '+'+A.fmt(gain), bonus == 2 ? '#E2B84A' : '#FBF7EE', bonus == 2); burst(a.x, a.y, a.K.col, 12); dropPow(a.x, a.y); A.tone(520+Math.random()*200, .05, 'triangle', .03); };
  // ---------------- update ----------------
  const step = dt => {
    shake = Math.max(0, shake - dt); ship.inv = Math.max(0, ship.inv - dt); fireT -= dt; comboT -= dt; if (comboT <= 0) combo = 0;
    for (const k in pw) pw[k] = Math.max(0, pw[k] - dt);
    // ship
    const sp = 300; let dir = (keys.ArrowLeft||keys.a ? -1 : 0) + (keys.ArrowRight||keys.d ? 1 : 0);
    if (touchX != null) { const d = touchX - ship.x; dir = Math.abs(d) < 4 ? 0 : Math.sign(d); if (Math.abs(d) < sp*dt) { ship.x = touchX; dir = 0; } }
    ship.x = Math.max(22, Math.min(W-22, ship.x + dir*sp*dt));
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
      else { boss.x = W/2 + Math.sin(boss.t*.6)*140; boss.phase = boss.hp < boss.max*.35 ? 3 : boss.hp < boss.max*.7 ? 2 : 1;
        boss.shootT -= dt; if (boss.shootT <= 0) { boss.shootT = [0, 1.8, 1.4, 1.1][boss.phase] * A.D(1.3,1,.8); const n = 3 + boss.phase; for (let i=0;i<n;i++) { ebul.push({x:boss.x, y:boss.y+30, vx:Math.sin((i-(n-1)/2)*.22)*200, vy:190}); } }
        boss.armT -= dt; if (boss.armT <= 0) { boss.armT = 4 - boss.phase; ebul.push({x:boss.x-60, y:boss.y+10, vx:(ship.x-boss.x+60)*.5, vy:180, big:1}); ebul.push({x:boss.x+60, y:boss.y+10, vx:(ship.x-boss.x-60)*.5, vy:180, big:1}); }
        boss.spawnT -= dt; if (boss.spawnT <= 0 && aliens.length < 8) { boss.spawnT = 6 - boss.phase; for (let i=0;i<2+boss.phase;i++) { const K = KIND.swooper; aliens.push({k:'swooper', K, hx:0, hy:boss.y, x:boss.x, y:boss.y, hp:2, flap:0, dive:{t:0, dur:2.6, x0:boss.x+(i-1)*30, y0:boss.y+30, tx:ship.x, amp:70*(i%2?1:-1)}}); } } } }
    // player bullets
    for (const b of bullets) { b.x += b.vx*dt; b.y += b.vy*dt; if (b.y < -10 || b.x < -10 || b.x > W+10) { b.dead = 1; continue; }
      if (hitBunker(b)) { b.dead = 1; continue; }
      for (const a of aliens) { if (a.dead) continue; if (Math.abs(b.x-a.x) < 15 && Math.abs(b.y-a.y) < 13) { b.dead = 1; a.hp--; if (a.hp <= 0) killAlien(a); else { a.fl = .12; burst(b.x, b.y, '#fff', 3); A.tone(300, .03, 'square', .02); } break; } }
      if (!b.dead && boss) { const bw = boss.kind=='mini' ? 44 : 90, bh = boss.kind=='mini' ? 18 : 40;
        if (Math.abs(b.x-boss.x) < bw && Math.abs(b.y-boss.y) < bh) { b.dead = 1; const core = boss.kind=='big' && Math.abs(b.x-boss.x) < 22; boss.hp -= core ? 3 : 1; hits++; boss.fl = .08; burst(b.x, b.y, core ? '#E2B84A' : '#ffffff', core ? 5 : 2);
          if (boss.hp <= 0) { const big = boss.kind=='big'; bossK++; if (counts()) REC.bk = rn('bk') + 1; addScore((big ? 5000 : 1500) * Math.ceil(wave/5)); burst(boss.x, boss.y, '#E2B84A', 60); burst(boss.x, boss.y, '#D9799F', 40); shake = .6; A.sfx('win'); stat(api,'spaceBoss',1,'add');
            pop(boss.x, boss.y, '+'+A.fmt((big ? 5000 : 1500) * Math.ceil(wave/5)), '#E2B84A', true, 1.4);
            say(boss.n.toUpperCase()+' DEFEATED!', '+'+A.fmt((big ? 5000 : 1500) * Math.ceil(wave/5))+' points'); drops.push({x:boss.x, y:boss.y, k:'rescue', vy:90}); drops.push({x:boss.x+30, y:boss.y, k:PKEYS[Math.random()*3|0], vy:80}); boss = null; saveRec(); } } } }
    // enemy bullets
    for (const b of ebul) { b.x += (b.vx||0)*dt; b.y += b.vy*dt; if (b.y > H+10) { b.dead = 1; continue; } if (hitBunker(b)) { b.dead = 1; continue; }
      const r = b.big ? 10 : 5; if (Math.abs(b.x-ship.x) < 14+r*.4 && Math.abs(b.y-ship.y) < 12+r*.4) { b.dead = 1; killShip(); }
      else if (wing && Math.abs(b.x-(ship.x+14)) < 10 && Math.abs(b.y-ship.y) < 10) { b.dead = 1; killShip(); } }
    for (const d of drops) { d.y += d.vy*dt; if (d.y > H+20) d.dead = 1; else if (Math.abs(d.x-ship.x) < 22 && Math.abs(d.y-ship.y) < 20) { d.dead = 1; grant(d.k); } }
    for (const p of parts) { p.x += p.vx*dt; p.y += p.vy*dt; p.vx *= .97; p.vy *= .97; p.t -= dt; }
    for (const s of stars) { s.y += s.z*40*dt*(1+wave*.03); if (s.y > H) { s.y = 0; s.x = Math.random()*W; } }
    // compact
    const keep = arr => { let n = 0; for (const o of arr) if (!o.dead && !(o.t <= 0)) arr[n++] = o; arr.length = n; };
    keep(bullets); keep(ebul); keep(drops); keep(aliens); let n = 0; for (const p of parts) if (p.t > 0) parts[n++] = p; parts.length = n;
    // 40b: the 1.2 s before the next wave is counted by the game loop (it was a timer that also ran after the game was closed)
    if (state=='play' && !aliens.length && !boss) { stat(api,'spaceWave',wave,'max'); addScore(250*wave); if (counts()) REC.wc = rn('wc') + 1; say('WAVE '+wave+' CLEARED', '+'+A.fmt(250*wave)+' points'); A.tone(660, .08, 'triangle', .04); saveRec(); state = 'clear'; clearT = 1.2; } };
  // ---------------- drawing (40b: house style, bold dark outlines, flat muted colours) ----------------
  const rr = (q, x, y, w2, h2, r) => { q.beginPath(); q.moveTo(x+r, y); q.lineTo(x+w2-r, y); q.quadraticCurveTo(x+w2, y, x+w2, y+r); q.lineTo(x+w2, y+h2-r); q.quadraticCurveTo(x+w2, y+h2, x+w2-r, y+h2); q.lineTo(x+r, y+h2); q.quadraticCurveTo(x, y+h2, x, y+h2-r); q.lineTo(x, y+r); q.quadraticCurveTo(x, y, x+r, y); q.closePath(); };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  const shieldPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x-s, y-s*.8); q.lineTo(x+s, y-s*.8); q.lineTo(x+s, y+s*.1); q.quadraticCurveTo(x+s*.8, y+s*.9, x, y+s*1.15); q.quadraticCurveTo(x-s*.8, y+s*.9, x-s, y+s*.1); q.closePath(); };
  const LOOK = {plain:['#7FA66B', '#3F6B4A', '#D9E6B0'], sky:['#6FB6D9', '#3C6E8C', '#D6ECF4'], ember:['#E08A4A', '#9C4F2E', '#F6E3A1'], star:['#E2B84A', '#9A7420', '#FBF7EE']};
  // the ship on any canvas, nose up, drawn around (0, 0). fl = flame length 0..1
  const shipTo = (q, look, fl) => { const L = LOOK[look] || LOOK.plain; q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK;
    if (fl > 0) { q.fillStyle = '#E08A4A'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-6, 15); q.lineTo(0, 19 + 9*fl); q.lineTo(6, 15); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#F6E3A1'; q.beginPath(); q.moveTo(-2.5, 15); q.lineTo(0, 17 + 5*fl); q.lineTo(2.5, 15); q.closePath(); q.fill(); }
    q.fillStyle = L[0]; q.lineWidth = 2.5; q.beginPath(); q.moveTo(0,-18); q.lineTo(9,4); q.lineTo(20,12); q.lineTo(20,16); q.lineTo(-20,16); q.lineTo(-20,12); q.lineTo(-9,4); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = L[2]; q.beginPath(); q.moveTo(0,-12); q.lineTo(4.5,3); q.lineTo(-4.5,3); q.closePath(); q.fill();
    q.fillStyle = L[1]; q.lineWidth = 1.5; q.beginPath(); q.rect(-20, 10, 6, 6); q.rect(14, 10, 6, 6); q.fill(); q.stroke();
    q.fillStyle = look == 'star' ? '#FBF7EE' : '#BFE3EE'; q.lineWidth = 1.4; if (look == 'star') { starPath(q, 0, 1, 5.4); } else { q.beginPath(); q.ellipse(0, -1, 3.4, 5.4, 0, 0, TAU); } q.fill(); q.stroke();
    if (look == 'ember') { q.strokeStyle = '#F6E3A1'; q.lineWidth = 2; q.beginPath(); q.moveTo(-15, 13); q.lineTo(-9, 8); q.moveTo(15, 13); q.lineTo(9, 8); q.stroke(); } };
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
  // the sky is drawn once: dust bands, far stars, a striped planet and a moon pushed well into the background
  const mkBg = () => { const b = document.createElement('canvas'); b.width = W*2; b.height = H*2; const q = b.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round';
    let sd = 9241; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#1B2140'; q.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { q.fillStyle = i % 2 ? 'rgba(217,121,159,.07)' : 'rgba(111,182,217,.09)'; q.beginPath(); q.ellipse(rnd()*W, rnd()*H, 100 + rnd()*110, 28 + rnd()*30, .5, 0, TAU); q.fill(); }
    for (let i = 0; i < 90; i++) { q.fillStyle = 'rgba(251,247,238,'+(.18 + rnd()*.4).toFixed(2)+')'; const s2 = rnd() < .2 ? 2 : 1.2; q.fillRect(rnd()*W, rnd()*H, s2, s2); }
    const px = 468, py = 318, pr = 74; q.strokeStyle = INK; q.lineWidth = 3; q.fillStyle = '#5F8F8A'; q.beginPath(); q.arc(px, py, pr, 0, TAU); q.fill();
    q.save(); q.beginPath(); q.arc(px, py, pr, 0, TAU); q.clip(); q.fillStyle = '#7FB0A5'; q.fillRect(px - 80, py - 42, 160, 14); q.fillRect(px - 80, py + 4, 160, 19); q.fillStyle = '#4A736F'; q.fillRect(px - 80, py - 16, 160, 8); q.fillRect(px - 80, py + 40, 160, 11);
    q.fillStyle = '#D9A066'; q.beginPath(); q.ellipse(px - 34, py + 13, 14, 6, 0, 0, TAU); q.fill(); q.restore(); q.beginPath(); q.arc(px, py, pr, 0, TAU); q.stroke();
    q.fillStyle = '#D8D2BF'; q.lineWidth = 2.5; q.beginPath(); q.arc(56, 222, 19, 0, TAU); q.fill(); q.stroke(); q.fillStyle = 'rgba(43,42,38,.25)'; q.beginPath(); q.arc(49, 216, 4.5, 0, TAU); q.fill(); q.beginPath(); q.arc(62, 229, 3.5, 0, TAU); q.fill(); q.beginPath(); q.arc(61, 214, 2.2, 0, TAU); q.fill();
    for (const [x, y, s] of [[124, 98, 7], [236, 292, 5]]) { q.fillStyle = '#F6E3A1'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x, y - s); q.quadraticCurveTo(x, y, x + s, y); q.quadraticCurveTo(x, y, x, y + s); q.quadraticCurveTo(x, y, x - s, y); q.quadraticCurveTo(x, y, x, y - s); q.fill(); q.stroke(); }
    q.fillStyle = 'rgba(27,33,64,.64)'; q.fillRect(0, 0, W, H);
    return b; };
  const HB = {x:W/2 - 78, y:H/2 + 74, w:156, h:40}, NB = {x:W/2 - 118, y:H/2 + 124, w:236, h:36};   /* How to play; New game (only on the saved-run screen) */
  const inBox = (q, B) => q.x >= B.x && q.x <= B.x + B.w && q.y >= B.y && q.y <= B.y + B.h;
  const drawAlien = a => { const f = Math.sin(a.flap) > 0; g.save(); g.translate(a.x, a.y); alienTo(g, a.k, f, a.fl > 0);
    if (a.hp > 1) { g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 1; const n = a.hp - 1; for (let i = 0; i < n; i++) { g.beginPath(); g.rect(-n*3 + i*6 + .5, 13, 4.5, 3.5); g.fill(); g.stroke(); } }
    g.restore(); };
  const drawBoss = () => { const b = boss, hot = b.fl > 0; g.save(); g.translate(b.x, b.y); g.lineJoin = 'round'; g.strokeStyle = INK;
    if (b.kind == 'mini') { g.lineWidth = 2.5; g.fillStyle = '#9CCBDA'; g.beginPath(); g.ellipse(0, -4, 20, 15, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#8DBF7A'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -9, 6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-2.2, -10, 1.2, 0, TAU); g.arc(2.2, -10, 1.2, 0, TAU); g.fill();
      g.lineWidth = 3; g.fillStyle = hot ? '#FBF7EE' : '#C9C2AE'; g.beginPath(); g.ellipse(0, 4, 44, 13, 0, 0, TAU); g.fill(); g.stroke();
      g.lineWidth = 1.4; for (let i=-3;i<=3;i++) { g.fillStyle = (Math.floor(b.t*6)+i)%2 ? '#E2B84A' : '#D9644A'; g.beginPath(); g.arc(i*12, 6, 3, 0, TAU); g.fill(); g.stroke(); } }
    else { const pul = low() ? 0 : Math.sin(b.t*4)*3; g.lineWidth = 3; g.fillStyle = hot ? '#B79AC9' : '#6E4A86'; g.beginPath(); g.ellipse(0, 0, 90, 39, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = hot ? '#CDB7DB' : '#8E68A8'; g.beginPath(); g.ellipse(0, -12, 66, 19, 0, 0, TAU); g.fill();
      for (const sx of [-1,1]) { g.lineWidth = 2.5; g.fillStyle = '#D9799F'; g.beginPath(); g.ellipse(sx*60, 14, 16, 10, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(sx*60, 14, 4, 0, TAU); g.fill(); }
      if (!low()) { g.fillStyle = 'rgba(246,227,161,.25)'; g.beginPath(); g.arc(0, 9, 27+pul, 0, TAU); g.fill(); }
      g.fillStyle = b.phase==3 ? '#D9644A' : '#E2B84A'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 9, 15+pul, 0, TAU); g.fill(); g.stroke(); eyes(g, -22, 22, -14, 6); }
    g.restore(); };
  const btn = (B, txt, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 3; rr(g, B.x, B.y, B.w, B.h, B.h/2); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.textAlign = 'center'; g.font = '700 15px '+A.font; A.FT(g, txt, B.x + B.w/2, B.y + B.h/2 + 5, B.w - 16); };
  const overlay = (big, lines, tint, two) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 36px '+A.font; A.FT(g, big, W/2, H/2 - 96, W - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, W/2, H/2 - 58 + i*23, W - 28));
    btn(HB, 'How to play', '#FBF7EE'); if (two) btn(NB, sureT > 0 ? 'Press again: the saved run goes' : 'New game from wave 1', sureT > 0 ? '#E2B84A' : '#EDE9D8'); };
  const draw = () => { const look = skNow(); if (!bgC) bgC = mkBg();
    g.save(); if (shake > 0 && !low()) g.translate((Math.random()-.5)*shake*14, (Math.random()-.5)*shake*14);
    g.fillStyle = '#1B2140'; g.fillRect(-10,-10,W+20,H+20); g.drawImage(bgC, 0, 0, W, H);
    for (const s of stars) { g.fillStyle = s.z > 1.2 ? '#FBF7EE' : s.z > .8 ? '#A9B8E0' : '#5C6A96'; g.fillRect(s.x, s.y, s.z > 1 ? 2 : 1, s.z > 1 ? 2 : 1); }
    // rocks: a dark edge under every piece that is left, then the piece (a hit piece is darker)
    g.fillStyle = INK; for (const B of bunkers) for (const cell of B) if (cell.hp > 0) g.fillRect(cell.x-2, cell.y-2, 10, 10);
    for (const B of bunkers) for (const cell of B) if (cell.hp > 0) { g.fillStyle = cell.hp > 1 ? '#A9825C' : '#7A6350'; g.fillRect(cell.x, cell.y, 6, 6); if (cell.hp > 1 && ((cell.x + cell.y) / 6 | 0) % 3 == 0) { g.fillStyle = '#C29B6B'; g.fillRect(cell.x + 1, cell.y + 1, 3, 2); } }
    for (const a of aliens) drawAlien(a);
    if (boss) drawBoss();
    for (const b of bullets) { if (!low()) { g.fillStyle = 'rgba(213,243,103,.3)'; g.fillRect(b.x-1.5, b.y+3, 3, 12); } g.fillStyle = INK; g.fillRect(b.x-3, b.y-8.5, 6, 13); g.fillStyle = pw.rapid > 0 ? '#E2B84A' : '#D5F367'; g.fillRect(b.x-1.5, b.y-7, 3, 10); }
    for (const b of ebul) { g.fillStyle = b.big ? '#D9799F' : '#E08A4A'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y, b.big ? 7.5 : 5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(b.x - (b.big ? 2 : 1.3), b.y - (b.big ? 2 : 1.3), b.big ? 2.2 : 1.5, 0, TAU); g.fill(); }
    for (const d of drops) powTo(g, d.k, d.x, d.y + (low() ? 0 : Math.sin(t*6 + d.x)*1.5), 12);
    if (state=='play' || state=='clear' || state=='quiz') { const fl = low() ? .7 : .5 + .5*Math.abs(Math.sin(t*38));
      g.save(); g.translate(ship.x, ship.y); A.charAnim(g, 0, 0, {seed:3, box:[-26, -24, 52, 46], feet:16}, performance.now()/1000, g2 => shipTo(g2, look, fl)); g.restore();
      if (wing) { g.save(); g.translate(ship.x+30, ship.y+4); g.scale(.75, .75); shipTo(g, look, fl); g.restore(); }
      if (shield > 0) { g.strokeStyle = 'rgba(213,243,103,'+(low() ? .7 : .5+.2*Math.sin(performance.now()/120))+')'; g.lineWidth = 2.5; g.beginPath(); g.arc(ship.x, ship.y, 26, 0, TAU); g.stroke(); }
      // the dotted ring means the ship cannot be hit yet; it blinks in its last 0.8 s (the ship itself used to blink)
      if (ship.inv > 0) { g.globalAlpha = ship.inv < .8 ? (Math.sin(t*26) > 0 ? .9 : .25) : .85; g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.setLineDash([5, 6]); g.lineDashOffset = low() ? 0 : -t*18; g.beginPath(); g.arc(ship.x, ship.y, 31, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } }
    for (const p of parts) { g.globalAlpha = Math.max(0, Math.min(1, p.t)); g.fillStyle = p.c; g.fillRect(p.x, p.y, 3, 3); } g.globalAlpha = 1;
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.3); g.font = '800 '+(q.big ? 19 : 14)+'px '+A.font; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y); } g.globalAlpha = 1;
    g.restore();
    // bottom strip: wave, score, shields, ships
    g.fillStyle = '#141A33'; g.fillRect(0, H-28, W, 28); g.fillStyle = INK; g.fillRect(0, H-30, W, 2.5); g.fillStyle = '#FBF7EE'; g.font = '700 14px '+A.font; g.textAlign = 'left';
    A.FT(g, 'WAVE '+wave, 12, H-9); A.FT(g, A.fmt(score)+' pts', 96, H-9);
    { const n = Math.max(0, lives), mini = x => { g.save(); g.translate(x, H-15); g.scale(.5, .5); shipTo(g, look, 0); g.restore(); }; let lx = W - 12;
      if (n <= 5) { for (let i = 0; i < n; i++) mini(W - 20 - i*24); lx = W - 12 - n*24; } else { g.textAlign = 'right'; g.fillStyle = '#FBF7EE'; g.font = '700 14px '+A.font; const tx = 'x '+n; A.FT(g, tx, W - 10, H-9); const tw = g.measureText(tx).width; mini(W - 26 - tw); lx = W - 44 - tw; }
      if (state == 'play' && n == 1) { g.textAlign = 'right'; g.fillStyle = '#E2B84A'; g.font = '700 12px '+A.font; A.FT(g, 'LAST SHIP', lx - 2, H-10); lx -= 76; }
      if (shield > 0) { const sh = x => { g.fillStyle = '#B9D98A'; g.strokeStyle = INK; g.lineWidth = 1.6; shieldPath(g, x, H-15.5, 6.5); g.fill(); g.stroke(); };
        if (shield <= 3) { for (let i = 0; i < shield; i++) sh(lx - 10 - i*17); } else { g.textAlign = 'right'; g.fillStyle = '#FBF7EE'; g.font = '700 13px '+A.font; const tx = 'x '+shield; A.FT(g, tx, lx - 2, H-9); sh(lx - 14 - g.measureText(tx).width); } } }
    // shot capsules that are running: the capsule with a ring that empties, in the strip (the old bars sat on top of the ship)
    { let px = 206; for (const k of ['double','spread','rapid']) if (pw[k] > 0) { powTo(g, k, px, H-14.5, 7.5); g.strokeStyle = '#FBF7EE'; g.lineWidth = 2.5; g.beginPath(); g.arc(px, H-14.5, 11, -Math.PI/2, -Math.PI/2 + TAU*Math.min(1, pw[k]/POW[k].t)); g.stroke(); px += 28; } }
    if (combo >= 5) { const left = ship.x > W/2; g.font = '800 15px '+A.font; g.textAlign = left ? 'left' : 'right'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText('COMBO x'+combo, left ? 10 : W-10, H-40); g.fillStyle = '#E2B84A'; g.fillText('COMBO x'+combo, left ? 10 : W-10, H-40); }
    if (boss) { const bw = 360, bx = (W-bw)/2; g.fillStyle = '#FBF7EE'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, bx-10, 5, bw+20, 35, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.font = '700 12px '+A.font; g.textAlign = 'center'; A.FT(g, boss.n.toUpperCase()+(boss.kind=='big' ? ', PHASE '+boss.phase : ''), W/2, 19);
      g.fillStyle = '#4A2E2A'; g.fillRect(bx, 24, bw, 10); g.fillStyle = boss.kind=='big' ? '#8E68A8' : '#D9644A'; g.fillRect(bx, 24, bw*Math.max(0, boss.hp/boss.max), 10); g.lineWidth = 2; g.strokeRect(bx, 24, bw, 10); }
    // banners sit at the top (under the boss bar when there is one), never over the middle of the sky
    if (banner && banner.life > 0 && state != 'menu' && state != 'over') { const y0 = boss ? 44 : 6, bh = banner.s ? 37 : 26; g.globalAlpha = Math.min(.94, banner.life/.3); g.fillStyle = '#E2B84A'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, 36, y0, W-72, bh, 13); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 15px '+A.font; A.FT(g, banner.t, W/2, y0 + 17, W-96);
      if (banner.s) { g.font = '600 11.5px '+A.font; A.FT(g, banner.s, W/2, y0 + 30.5, W-96); } g.globalAlpha = 1; }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, W-4, H-4, 11); g.stroke();
    const go = TOUCH ? 'Tap' : 'Click or press Space';
    if (state=='menu') { if (saved) overlay('STAR RANGER', ['Saved run: wave '+(saved.wave+1)+', '+A.fmt(saved.score)+' points', go+' to fly on'], null, true);
      else overlay('STAR RANGER', TOUCH ? ['Hold a finger on the sky:', 'the ship flies under it and fires', 'Clear every wave of space critters', 'A boss comes every 5 waves', 'Tap to launch'] : ['Left and Right (or A and D) move the ship', 'Hold Space to fire, or hold the mouse on the sky', 'Clear every wave of space critters', 'A boss comes every 5 waves', 'Click or press Space to launch']); }
    if (state=='over') { const acc = shots ? hits/shots : 0, bon = Math.round(Math.min(.5, acc*.5)*100), best = newBest && fin > 0;
      overlay(best ? 'NEW BEST!' : 'GAME OVER', [A.fmt(fin)+' points', bon > 0 ? 'with +'+bon+'% for good aim' : '', 'Wave '+wave+', '+kills+(kills == 1 ? ' critter' : ' critters')+(bossK ? ', '+bossK+(bossK == 1 ? ' boss' : ' bosses') : ''), 'Best score: '+A.fmt(rn('bs')), newSk ? 'New ship: '+newSk+'!' : '', go+' to fly again'].filter(Boolean), best ? '#E2B84A' : null); } };
  // ---------------- How to play ----------------
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = () => { if (helpOpen || state == 'play' || state == 'clear' || state == 'quiz') return; helpOpen = true; sureT = 0; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'sr-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:6px 12px;width:466px;max-height:592px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = closeHelp;
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.5px;line-height:1.2;margin:0 0 2px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    const pic = (w2, h2, fn) => { const cv = document.createElement('canvas'); cv.width = w2*2; cv.height = h2*2; cv.style.cssText = 'width:'+w2+'px;height:'+h2+'px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    card.appendChild(mk('div', 'font-size:16px;font-weight:700;margin:0 0 1px', 'How to play'));
    line('Keys.', 'Left and Right (or A and D) move the ship. Hold Space to fire.');
    line('Finger or mouse.', 'Hold a finger on the sky. The ship flies under it and fires by itself.');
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
    const row = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px'); const cur = skNow();
    SK.forEach(e => { const open = rn('bs') >= e.need, bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      const cv = pic(40, 32, q => { q.translate(20, 15); q.scale(.8, .8); shipTo(q, e.k, .6); }); cv.style.margin = '0 auto';
      bt.append(cv, mk('div', '', open ? e.n : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = () => { REC.sk = e.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok = mk('button', 'display:block;margin:4px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'sr-ok'; ok.onclick = closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return; if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);
  // ---------------- input ----------------
  // a game starts (or the saved run goes on) unless the card is open, a question is up, or the end screen has only just appeared (0.7 s)
  const begin = () => { if (helpOpen || state == 'quiz' || overT > 0 || (state != 'menu' && state != 'over')) return; if (state == 'menu' && saved) newGame(saved); else newGame(); };
  // a new game over a saved run asks twice
  const askNew = () => { if (helpOpen || state != 'menu' || !saved) return; if (sureT > 0) { saved = null; newGame(); } else { sureT = 3; A.tone(330, .06, 'triangle', .04); } };
  // 40b: a held Space (you were firing when the last ship went) no longer starts the next game at once
  const offK = A.keys(e => { if (helpOpen) return; const k = e.key.length==1 ? e.key.toLowerCase() : e.key; keys[k] = true;
    if (state == 'menu' || state == 'over') { if (e.repeat) return; if (k == ' ' || k == 'Enter') begin(); else if (state == 'menu' && saved && k == 'r') begin(); else if (state == 'menu' && saved && k == 'n') askNew(); } });
  const ku = e => { const k = e.key.length==1 ? e.key.toLowerCase() : e.key; keys[k] = false; }; window.addEventListener('keyup', ku);
  const blur = () => { for (const k in keys) keys[k] = false; touching = false; touchX = null; tid = null; }; window.addEventListener('blur', blur);   /* no stuck keys after the window loses focus */
  const at = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height}; };
  // every finger is its own press: lifting another finger does not stop the ship
  const pd = e => { if (helpOpen || state == 'quiz') return; const q = at(e);
    if (state == 'menu' || state == 'over') { if (inBox(q, HB)) { openHelp(); return; } if (state == 'menu' && saved && inBox(q, NB)) { askNew(); return; } begin(); return; }
    tid = e.pointerId; touching = true; touchX = q.x; try { c.setPointerCapture(e.pointerId); } catch(_){} };
  const pm = e => { if (touching && e.pointerId == tid) touchX = at(e).x; };
  const up = e => { if (e.pointerId != tid) return; touching = false; touchX = null; tid = null; };
  c.addEventListener('pointerdown', pd); c.addEventListener('pointermove', pm); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const fxStep = dt => { if (overT > 0) overT -= dt; if (sureT > 0) sureT -= dt;
    if (banner) { banner.life -= dt; if (banner.life <= 0) banner = banQ.length ? banQ.shift() : null; }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 20*dt; if (pops[i].life <= 0) pops.splice(i, 1); } };
  const offL = A.loop(dt => { A.mood(() => ({danger: state=="play" && lives==1, boss: !!boss})); t += dt;
    if ((state=='play' || state=='clear') && !hold) { let left = Math.min(dt, .1); while (left > 0) { const s = Math.min(left, 1/60); step(s); left -= s; } }
    if (state == 'clear' && !hold) { clearT -= Math.min(dt, .1); if (clearT <= 0) nextWave(); }
    fxStep(Math.min(dt, .1)); draw(); });
  // saves from wave 1 on (resumes at the start of the wave you were on). 40b: also while the Learning question between two waves is up (it was dropped there),
  // and a loaded run that is not continued yet is handed back as it came. The snapshot gained kills / lost / bossK (for the end screen); an old one loads with zeros.
  api.snap && api.snap(() => (state=='play' || state=='clear' || state=='quiz') && wave >= 1 ? {v3:1, wave: state=='play' ? wave-1 : wave, score, lives, wing, kills, lost, bossK} : state == 'menu' ? (saved || badSnap || null) : null);
  A._space = {get: () => ({state, wave, score, lives, shots, hits, aliens: aliens.length, boss: boss ? {n:boss.n, hp:boss.hp} : null, wing, shield, pw:{...pw}}), newGame, kill: () => { aliens.forEach(a => a.dead = 1); }, hurtBoss: n => { if (boss) boss.hp = Math.min(boss.hp, n); }, jump: w => { wave = w - 1; startWave(); }};
  A._dbg = A._dbg || {}; A._dbg.space = { gp: () => ({state, wave, score, lives, shield, wing, pw:{...pw}, kills, lost, bossK, shots, hits, fin, combo, aliens:aliens.map(a => [a.k, Math.round(a.x), Math.round(a.y), a.hp, a.dive ? 1 : 0]), boss:boss ? {kind:boss.kind, x:boss.x, y:boss.y, hp:boss.hp, max:boss.max} : null, drops:drops.map(d => [d.k, Math.round(d.x), Math.round(d.y)]), bullets:bullets.length, ebul:ebul.length, parts:parts.length, rocks:bunkers.reduce((n, B) => n + B.filter(q => q.hp > 0).length, 0),
      pops:pops.map(q => q.txt), ban:banner && banner.life > 0 ? banner.t : '', banS:banner && banner.life > 0 ? (banner.s || '') : '', banQ:banQ.map(b => b.t), helpOpen, HB, NB, rec:REC, recBad, look:skNow(), newSk, newBest, overT, clearT, sureT, saved:!!saved, bad:!!badSnap, ship:{x:ship.x, y:ship.y, inv:ship.inv}, touching, touchX, isTouch:TOUCH, quiet, hold}),
    help: () => openHelp(),
    set: o => { if (o.lives != null) lives = o.lives; if (o.shield != null) shield = o.shield; if (o.inv != null) ship.inv = o.inv; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); track(score); } if (o.wing != null) wing = !!o.wing; if (o.quiet != null) quiet = !!o.quiet; if (o.hold != null) hold = !!o.hold; if (o.x != null) ship.x = o.x; if (o.combo != null) { combo = o.combo; comboT = 2.2; } if (o.shots != null) shots = o.shots; if (o.hits != null) hits = o.hits; if (o.pw) Object.assign(pw, o.pw); },
    // put still critters on the sky ([kind, x, y, hits] each); with an empty list the wave is cleared on the next frame
    put: list => { ebul = []; bullets = []; aliens = list.map(q => ({k:q[0], K:KIND[q[0]], hx:q[1] - W/2 - formX, hy:q[2] - formY, x:q[1], y:q[2], hp:q[3] || KIND[q[0]].hp, dive:null, flap:0})); },
    drop: (k, x, y) => { drops.push({x, y, k, vy:90}); }, shot: (x, y, big) => { ebul.push({x, y, vx:0, vy:200, big:big ? 1 : 0}); }, norocks: () => { bunkers = []; } };
  return () => { offK(); offL(); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); window.removeEventListener('keydown', helpKey, true); c.removeEventListener('pointerdown', pd); c.removeEventListener('pointermove', pm); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); closeHelp(); saveRec(); A._space = null; try { delete A._dbg.space; } catch(e) {} };
}});
})();
