(function(){
const A = window.Arcade, C = A.C;

A.register('snake', { mount(host, api){
  if(A.edu&&A.edu.on&&A.snakeMath) return A.snakeMath(host,api);
  // 39z (Games Polish, lap 1): the board sits in a centred wrapper that also holds the How to play card. The Learning-on version (games-edu.js snakeMath) is not changed.
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp='sn-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap), COLS=20, ROWS=19, S=24, OY=24;
  const LEVELS = [
    {name:'Meadow', wrap:true, cells:()=>[]},
    {name:'Fence Posts', wrap:false, cells:()=>{ const c=[]; for(const [x,y] of [[4,4],[15,4],[4,14],[15,14]]) for(let k=0;k<3;k++){ c.push([x+k*(x<10?1:-1),y],[x,y+k*(y<10?1:-1)]); } return c; }},
    {name:'Crossroads', wrap:true, cells:()=>{ const c=[]; for(let k=3;k<17;k++) if(k<8||k>11) c.push([k,4],[k,14]); for(let k=6;k<13;k++) if(k!=9) c.push([10,k]); return c; }},
    {name:'Boulder Field', wrap:false, cells:()=>{ const c=[]; for(let x=3;x<COLS-2;x+=4) for(let y=3;y<ROWS-2;y+=4) if(!(y>=7&&y<=11&&x<=8)) c.push([x,y],[x+1,y],[x,y+1],[x+1,y+1]); return c; }},
    {name:'Canyon Walls', wrap:true, cells:()=>{ const c=[]; for(let y=0;y<ROWS;y++){ if(y<6||y>12){ c.push([6,y],[13,y]); } } for(let x=0;x<COLS;x++) if(x<3||x>16) c.push([x,3],[x,15]); return c; }},
    {name:'Portal Grove', wrap:false, portals:[[3,3],[16,15]], cells:()=>{ const c=[]; for(let k=0;k<7;k++) c.push([6+k,6],[6+k,12]); for(let k=7;k<12;k++) c.push([6,k],[12,k]); return c.filter(([x,y])=>!(x==6&&y==9)); }},
    {name:'The Maze', wrap:false, cells:()=>{ const c=[]; for(let x=2;x<18;x++){ if(x!=9&&x!=10) c.push([x,5]); if(x!=4&&x!=15) c.push([x,13]); } for(let y=6;y<13;y++) if(y!=9) c.push([2,y],[17,y]); return c; }},
    {name:'Twin Portals', wrap:true, portals:[[2,2],[17,16]], portals2:[[17,2],[2,16]], cells:()=>{ const c=[]; for(let y=2;y<17;y++) if(y<7||y>11) c.push([10,y],[9,y]); return c; }},
  ];
  const ITEMS = {apple:{c:'#C8553D',pts:1}, gold:{c:'#E2B84A',pts:3,ttl:7}, shroom:{c:'#A77BB5',pts:1,ttl:8}, berry:{c:'#5E8FB5',pts:1,ttl:8}};
  let st='ready', level=1, score=0, lives=3, eaten=0, snake=[], prev=[], dir={x:1,y:0}, q=[], acc=0, walls=new Set(), portals=[], L=LEVELS[0], items=[], slowT=0, parts=[], banner=null, flash=0, readyT=0, resumed=false, tick=0;
  // ---- 39z (Games Polish, lap 1): drawn meadow, rocks, food and snake, a dazed moment after a bump, pops, records, looks, How to play card ----
  const INK='#2B2A26', TAU=Math.PI*2, TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), HB={x:w/2-72,y:h/2+74,w:144,h:36};
  let dazeT=0, overT=0, shT=0, pops=[], bq=[], bgP=null, helpOpen=false, helpEl=null, badSnap=null, newSk='', saidBest=false, ap=0, gd=0, mx=4, hold=false, lastMs=performance.now(), whyEnd='';
  // ---- 42f (Games Polish, lap 2): Apple Rush (a second game with its own best, never a save, no arcade score), a pause button and a pause when the window is left, card tabs, a tail that tapers, the Blossom look ----
  let mode='c', rT=0, rSc=0, rGd=0, rBumps=0, rNew=false, rSk='', padT=0, helpPage=0, freeT=true, played=false, lastSec=0;
  const NEED_R=3, RT=60, MB={x:w/2+6,y:h/2+74,w:144,h:36}, PB={x:18,y:OY+18,r:12};
  // ---- 44g (Games Polish, lap 3): H opens the card and Tab / Enter work in it, stumps, logs and a hedge instead of rocks in some places, the Pond Orchard (a second orchard for Apple Rush with its own best) ----
  let kbFoc=false, orch=0;
  // ---- 45x (Games Polish, lap 4): the Hedgehog Orchard (a third orchard for Apple Rush: three slow hedgehogs walk fixed paths, turn round when the snake is in the way and only daze), with its own best; the end screen says when an orchard opens ----
  let hogs=[], rOpenMsg='';
  const NEED_H=15, HSTEP=.42, RBK=['rb','pb','hb'], RGK=['rg','pg','hg'], ORN=['Old Orchard','Pond Orchard','Hedgehog Orchard'];
  // ---- 47s (Games Polish, lap 5): bronze / silver / gold medals read from the records players already have (Snake and each orchard), medal points, a Medals page in the card, the Starlight look for 5 medal points, a way to leave a paused rush, banners that are no longer dropped ----
  let rMed='', newMed='';
  const MD=[{k:'bs',n:'Snake',u:'points in one game',t:[10,30,60]},{k:'rb',n:'Old Orchard',u:'points in one rush',t:[10,20,30]},{k:'pb',n:'Pond Orchard',u:'points in one rush',t:[10,20,30]},{k:'hb',n:'Hedgehog Orchard',u:'points in one rush',t:[10,20,30]}], MDN=['Bronze','Silver','Gold'], MP_STAR=5, LB={x:w/2-95,y:h/2+74,w:190,h:36};
  // ---- 50j (Games Polish, lap 6): a Medals button on the start, saved-game and end screens, End this game on Snake's own pause screen (it asks twice), the Ladybird that rides on the tail for 8 medal points ----
  let endT=0, ladyNew=false, rLady=false, hopT=0;
  const XB={x:w/2-72,y:h/2+116,w:144,h:36}, LADY_NEED=8, ladyOpen=()=>mpNow()>=LADY_NEED, ladyNow=()=>REC.lb===1&&ladyOpen();
  const RL3={name:'Hedgehog Orchard', wrap:true, hog:true, cells:()=>[[9,2],[10,2],[9,16],[10,16]], paths:[{x:2,y:4,dx:1,dy:0,a:2,b:17},{x:17,y:14,dx:-1,dy:0,a:2,b:17},{x:15,y:6,dx:0,dy:1,a:6,b:12}]};
  const NEED_P=15, OB=['rock','stump','log','rock','rock','stump','hedge','rock'], OBN={rock:'You hit a rock',stump:'You hit a stump',log:'You hit a log',hedge:'You ran into the hedge'}, obNow=()=>OB[(level-1)%LEVELS.length];
  const RL2={name:'Pond Orchard', wrap:true, pond:true, cells:()=>[[9,3],[10,3],[9,4],[10,4],[9,14],[10,14],[9,15],[10,15],[3,5],[3,6],[4,6],[16,12],[16,13],[15,12],[15,5],[16,5],[3,13],[4,13]]};
  const RL={name:'Orchard', wrap:true, cells:()=>[[4,4],[5,4],[14,4],[15,4],[4,14],[5,14],[14,14],[15,14],[9,2],[10,16]]};
  const rr = (qx,x,y,ww,hh,r) => { qx.beginPath(); qx.roundRect ? qx.roundRect(x,y,ww,hh,r) : qx.rect(x,y,ww,hh); };
  // records live on this device only (like wl-pong-rec). They only ever go up.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-snake-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-snake-rec',JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, inc=(k,n)=>{ REC[k]=rn(k)+(n||1); };
  const SK=[{k:'plain',n:'Plain',need:0},{k:'stripe',n:'Striped',need:15},{k:'ring',n:'Coral Rings',need:35},{k:'gold',n:'Gold Star',need:70},{k:'blossom',n:'Blossom',need:35,m:1},{k:'star',n:'Starlight',need:MP_STAR,mp:1}];   // looks, earned by best score
  // a medal is 0 (none) to 3 (gold); medal points are their sum over Snake and the three orchards (0 to 12). Nothing is saved for them.
  const medOf=(m,v)=>{ v=v==null?rn(m.k):v; return v>=m.t[2]?3:v>=m.t[1]?2:v>=m.t[0]?1:0; }, mpNow=()=>MD.reduce((n2,m)=>n2+medOf(m),0);
  const rBest=()=>Math.max(rn('rb'),rn('pb'),rn('hb')), pOpen=()=>rn('rb')>=NEED_P, hOpen=()=>rn('pb')>=NEED_H, has=s=>s.mp?mpNow()>=s.need:(s.m?rBest():rn('bs'))>=s.need, rOpen=()=>rn('g')>=NEED_R, showMB=()=>!helpOpen&&((st=='ready'&&!resumed)||st=='dead');   // looks with m are earned in Apple Rush
  if(REC.po==1&&pOpen()) orch=1; else if(REC.po==2&&hOpen()) orch=2;
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&has(s)?s.k:'plain'; };
  const say=(txt,sub,t)=>{ banner={t:t||1.2,t0:t||1.2,txt,sub:sub||'',top:!snake[0]||snake[0].y>=9}; };
  const later=(txt,sub,t)=>{ if(bq.some(q2=>q2[0]==txt)||(banner&&banner.txt==txt))return; bq.push([txt,sub,t]); if(bq.length>8)bq.shift(); };   // 47s: the queue holds eight (it dropped the oldest after three) and never takes the same words twice
  const pop=(x,y,txt,col)=>{ pops.push({x,y,txt,col:col||'#FBF7EE',life:.9}); if(pops.length>6)pops.shift(); };
  // the best score and the looks it earns are written the moment the score goes up
  const bank=()=>{ if(A.immortal)return; const old=rn('bs'); if(score<=old)return; if(old>0&&!saidBest){ saidBest=true; later('NEW BEST SCORE','Your old best was '+old,1.3); }
    const m0=medOf(MD[0],old), mp0=mpNow();
    REC.bs=score; const ne=SK.filter(s=>!s.m&&!s.mp&&s.need>old&&s.need<=score).pop(); if(ne){ REC.pk=ne.k; newSk=ne.n; later('NEW LOOK: '+ne.n.toUpperCase(),'Pick your look in How to play',1.6); A.tone(784,.09,'square',.05,.05); A.tone(1047,.12,'square',.05,.15); }
    const m1=medOf(MD[0],score); if(m1>m0){ newMed=MDN[m1-1]; later(MDN[m1-1].toUpperCase()+' MEDAL','Snake: '+MD[0].t[m1-1]+' points in one game',1.5); A.tone(659,.08,'triangle',.05,.02); A.tone(988,.12,'triangle',.05,.12);
      if(mp0<MP_STAR&&mpNow()>=MP_STAR){ REC.pk='star'; newSk='Starlight'; later('NEW LOOK: STARLIGHT','For '+MP_STAR+' medal points: see Medals',1.6); }
      if(mp0<LADY_NEED&&mpNow()>=LADY_NEED){ REC.lb=1; ladyNew=true; later('A LADYBIRD RIDES ALONG','For '+LADY_NEED+' medal points: see Medals',1.6); } } saveRec(); };
  const need = () => 5 + level*2;
  const K = (x,y) => x+','+y;
  const stepTime = () => mode=='r' ? Math.max(.08, A.D(.16,.135,.115) - eaten*.001) : Math.max(.07, A.D(.21,.17,.135) - (level-1)*.009 - eaten*.0015) * (slowT>0 ? 1.7 : 1) * (1 + .1*A.U('calm'));
  const occupied = (x,y) => walls.has(K(x,y)) || snake.some(s=>s.x==x&&s.y==y) || items.some(i=>i.x==x&&i.y==y) || portals.some(p=>p.x==x&&p.y==y) || hogs.some(o=>o.x==x&&o.y==y);
  const freeCell = () => { for (let k=0;k<500;k++){ const x=Math.random()*COLS|0, y=Math.random()*ROWS|0; if(!occupied(x,y) && Math.abs(x-snake[0].x)+Math.abs(y-snake[0].y)>3) return {x,y}; } return {x:1,y:1}; };
  const spawn = (type) => { const c = freeCell(); items.push({...c, type, ttl: ITEMS[type].ttl||0, age:0}); };   // age counts only while the snake moves, so a pause no longer uses up a golden apple
  const loadLevel = () => { L = mode=='r' ? [RL,RL2,RL3][orch] : LEVELS[(level-1)%LEVELS.length]; walls = new Set(L.cells().map(([x,y])=>K(x,y))); for(let x=0;x<=10;x++) walls.delete(K(x,9));
    portals = []; [L.portals, L.portals2].forEach((pp,ix)=>{ if(pp) { portals.push({x:pp[0][0],y:pp[0][1],to:portals.length+1,c:ix?'#5E8FB5':'#A77BB5',ix},{x:pp[1][0],y:pp[1][1],to:portals.length,c:ix?'#5E8FB5':'#A77BB5',ix}); } });
    portals.forEach(p=>walls.delete(K(p.x,p.y))); bgP=null;
    hogs = (mode=='r'&&L.hog) ? L.paths.map(o=>({x:o.x,y:o.y,px:o.x,py:o.y,dx:o.dx,dy:o.dy,a:o.a,b:o.b,t:0,c:0,f:o.dx<0?-1:1})) : []; };
  const placeSnake = () => { snake=[{x:6,y:9},{x:5,y:9},{x:4,y:9},{x:3,y:9}]; prev=snake.map(s=>({...s})); dir={x:1,y:0}; q=[]; acc=0; items=[]; spawn('apple'); readyT=1; };
  const reset = () => { endT=0; ladyNew=false; level=1; score=0; lives=A.lives(A.D(5,3,2)+A.U('life')); eaten=0; slowT=0; resumed=false; dazeT=0; ap=0; gd=0; mx=4; newSk=''; newMed=''; saidBest=false; whyEnd=''; banner=null; bq.length=0; pops.length=0; parts.length=0; loadLevel(); placeSnake(); api.score(0); };
  // Apple Rush: 60 seconds in one open orchard. No lives, no levels, no arcade score, no tickets, never a saved game.
  const rReset = () => { endT=0; rLady=false; level=1; rSc=0; rT=RT; rGd=0; rBumps=0; rNew=false; rSk=''; rMed=''; rOpenMsg=''; eaten=0; slowT=0; dazeT=0; mx=4; whyEnd=''; freeT=true; lastSec=0; banner=null; bq.length=0; pops.length=0; parts.length=0; loadLevel(); placeSnake(); spawn('apple'); spawn('apple'); };
  const rPlace = () => { snake=[{x:6,y:9},{x:5,y:9},{x:4,y:9},{x:3,y:9}]; prev=snake.map(s=>({...s})); dir={x:1,y:0}; q=[]; acc=0; readyT=.6; items=items.filter(i=>!(i.y==9&&i.x<=10)); while(items.filter(i=>i.type=='apple').length<3) spawn('apple'); };
  const rFinish = () => { st='dead'; overT=.7; banner=null; bq.length=0; rT=0; A.sfx('win'); if(!A.immortal){ const bk=RBK[orch], old=rn(bk), oldAll=rBest(), p0=pOpen(), h0=hOpen(); inc(RGK[orch]); upR('rl',mx); if(rSc>old){ const md=MD[orch+1], m0=medOf(md,old), mp0=mpNow(); rNew=old>0; REC[bk]=rSc; const ne=SK.filter(s=>s.m&&s.need>oldAll&&s.need<=rSc).pop(); if(ne){ REC.pk=ne.k; rSk=ne.n; }
      { const m1=medOf(md,rSc); if(m1>m0){ rMed=MDN[m1-1]+' medal for '+md.t[m1-1]+' points!'; if(mp0<MP_STAR&&mpNow()>=MP_STAR){ REC.pk='star'; rSk='Starlight'; } if(mp0<LADY_NEED&&mpNow()>=LADY_NEED){ REC.lb=1; rLady=true; } } } if(!p0&&pOpen()) rOpenMsg='The Pond Orchard is open: see How to play'; else if(!h0&&hOpen()) rOpenMsg='The Hedgehog Orchard is open: see How to play'; } saveRec(); } };
  // the other game is only offered on a start or end screen, never over a waiting saved game
  const swap = (m) => { if((m!='c'&&m!='r')||m==mode||st=='play'||st=='paused'||overT>0||resumed||(m=='r'&&!rOpen())) return false; mode=m; st='ready'; if(m=='r') rReset(); else reset(); return true; };
  const pause = () => { if(st!='play') return false; st='paused'; padT=.35; endT=0; return true; };
  // 50j: End this game on Snake's own pause screen. The first press only asks (3 s); the second ends the game like a last life does: the points are banked and paid as always.
  const endGame = () => { if(mode!='c'||st!='paused'||padT>0) return false; if(endT<=0){ endT=3; return 'ask'; } endT=0; whyEnd='You ended the game'; finish(); return true; };
  const leaveRush = () => { if(mode!='r'||st!='paused'||padT>0) return false; st='ready'; overT=.4; rReset(); return true; };   // 47s: back to the rush's start screen; nothing is counted
  const resume = () => { if(st!='paused'||padT>0) return false; endT=0; st='play'; readyT=Math.max(readyT,.6); if(mode=='r'&&dazeT<=0) freeT=true; return true; };
  const hogWalk = (dt) => { for(const o of hogs){ if(o.c>0){ o.c-=dt; continue; } o.t+=dt; if(o.t<HSTEP) continue; o.t-=HSTEP; o.px=o.x; o.py=o.y;
      const at=(sx,sy)=>snake.some(s=>s.x==sx&&s.y==sy), end=d=>{ const v=(o.dx?o.x:o.y)+d; return v<o.a||v>o.b; };
      let d=o.dx||o.dy; if(end(d)) d=-d; if(at(o.x+(o.dx?d:0),o.y+(o.dy?d:0))){ d=-d; if(end(d)||at(o.x+(o.dx?d:0),o.y+(o.dy?d:0))) continue; A.tone(330,.05,'triangle',.03); }
      if(o.dx){ o.dx=d; o.x+=d; o.f=d; } else { o.dy=d; o.y+=d; } } };
  reset();
  // a saved game: only whole numbers in range are a real game; anything else (also a save from the Learning version) is left in the save untouched
  { const R = api.resume; if (R) { const int=(v,lo,hi)=>typeof v=='number'&&v===Math.floor(v)&&v>=lo&&v<=hi;
      if (R.v==2 && int(R.level,1,9999) && int(R.score,0,1e9) && int(R.lives,1,A.MAXLIVES||50) && (R.eaten==null||int(R.eaten,0,1e5))) { level=R.level; score=R.score; lives=R.lives; eaten=R.eaten||0; ap=int(R.ap,0,1e9)?R.ap:0; gd=int(R.gd,0,1e9)?R.gd:0; mx=int(R.mx,4,400)?R.mx:4; loadLevel(); placeSnake(); api.score(score); resumed=true; }
      else { badSnap=R; if(!R.edu) console.error('[save] snake: saved game not readable, left untouched'); } } }
  const burst = (x,y,c,n=12) => { if(A.lowFx)return; for(let i=0;i<n;i++){ const a=Math.random()*6.3, v=40+Math.random()*120; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.6,c}); } if(parts.length>90)parts.splice(0,parts.length-90); };
  const finish = () => { st='dead'; overT=.7; banner=null; bq.length=0; A.sfx('over'); if(!A.immortal){ inc('g'); upR('bl',level); upR('ln',mx); saveRec(); } bank(); api.over(score); };
  const crash = (why) => { if(mode=='r'){ rBumps++; flash=.4; A.sfx('bad'); burst(snake[0].x*S+S/2, OY+snake[0].y*S+S/2, L.pond&&/pond/.test(why||'')?'#6FA3BF':'#C8553D', 14); if(!A.lowFx)shT=.3; whyEnd=why||''; dazeT=.7; pop(snake[0].x*S+S/2, Math.max(OY+30, OY+snake[0].y*S-6), 'OUCH!', '#F3B0A0'); return; }
    if (!A.immortal) lives--; flash=.4; A.sfx('bad'); burst(snake[0].x*S+S/2, OY+snake[0].y*S+S/2, '#C8553D', 18); if(!A.lowFx)shT=.3; whyEnd=why||''; if(!A.immortal){ upR('ln',mx); saveRec(); }
    if (lives<=0) { finish(); return; } dazeT=.7; pop(snake[0].x*S+S/2, Math.max(OY+30, OY+snake[0].y*S-6), 'OUCH!', '#F3B0A0'); };
  // 0.7 s after a bump the snake is put back at the start of the level (it used to jump there in the same instant)
  const recover = () => { if(mode=='r'){ rPlace(); say('BACK TO THE START', whyEnd, 1.2); return; } placeSnake(); say(lives==1?'LAST LIFE':lives+' LIVES LEFT', whyEnd, 1.5); };
  const levelUp = () => { level++; eaten=0; score+=5; api.score(score); A.sfx('win'); api.stat&&api.stat('snakeLevel',level); if(!A.immortal){ inc('lv'); upR('bl',level); upR('ln',mx); saveRec(); } bank(); loadLevel(); placeSnake();
    const L2=LEVELS[(level-1)%LEVELS.length]; say('LEVEL '+level+': '+L2.name.toUpperCase(),(L2.wrap?'Dashed edges let you through':'The fence is solid: stay inside')+(L2.portals?', with portals':''),2.4); };
  const step = () => {
    if (q.length) { const n=q.shift(); if (n.x!=-dir.x || n.y!=-dir.y) dir=n; }
    prev = snake.map(s=>({...s}));
    let hx = snake[0].x+dir.x, hy = snake[0].y+dir.y;
    if (L.wrap) { hx=(hx+COLS)%COLS; hy=(hy+ROWS)%ROWS; } else if (hx<0||hy<0||hx>=COLS||hy>=ROWS) return crash('You hit the fence');
    const p = portals.find(p=>p.x==hx&&p.y==hy); if (p) { const o=portals[p.to]; hx=o.x+dir.x; hy=o.y+dir.y; if (L.wrap){hx=(hx+COLS)%COLS;hy=(hy+ROWS)%ROWS;} A.tone(880,.08,'sine',.05); burst(o.x*S+S/2, OY+o.y*S+S/2, p.c, 8); }
    { const ho=hogs.find(o=>o.x==hx&&o.y==hy); if (ho) { ho.c=1.3; ho.px=ho.x; ho.py=ho.y; ho.t=0; return crash('You bumped into a hedgehog'); } }   // the hedgehog curls up for a moment, unhurt
    if (walls.has(K(hx,hy))) return crash(mode=='r'?(L.pond?'You splashed into a pond':'You ran into a bush'):OBN[obNow()]); if (snake.slice(0,-1).some(s=>s.x==hx&&s.y==hy)) return crash('You bit your own tail');
    snake.unshift({x:hx,y:hy});
    const ii = items.findIndex(i=>i.x==hx&&i.y==hy);
    if (ii>=0) { const it=items.splice(ii,1)[0], D=ITEMS[it.type], px=hx*S+S/2, py=OY+hy*S+S/2; hopT=.35;
      if(mode=='r'){ rSc+=D.pts; burst(px, py, D.c); pop(px, Math.max(OY+30,py-14), '+'+D.pts, it.type=='gold'?'#F6E3A1':'#FBF7EE'); if(snake.length>mx)mx=snake.length;
        if(it.type=='apple'){ eaten++; A.tone(392*Math.pow(1.06,eaten%12),.07,'square',.05); } else { rGd++; rT=Math.min(RT,rT+3); A.sfx('coin'); say('GOLDEN APPLE +3','and 3 more seconds',1); }
        while(items.filter(i=>i.type=='apple').length<3) spawn('apple'); if(it.type=='apple'&&Math.random()<.18&&!items.some(i=>i.type=='gold')) spawn('gold'); return; }
      score+=D.pts; api.score(score); burst(px, py, D.c); pop(px, Math.max(OY+30,py-14), '+'+D.pts, it.type=='gold'?'#F6E3A1':'#FBF7EE'); if(snake.length>mx)mx=snake.length;
      if (it.type=='apple') { eaten++; ap++; if(!A.immortal)inc('ap'); bank(); A.tone(392*Math.pow(1.06,Math.min(eaten,16)),.07,'square',.05); if (eaten>=need()) return levelUp(); spawn('apple'); const r=Math.random();
        if (r<.16 && !items.some(i=>i.type=='gold')) spawn('gold'); else if (r<.24 && level>=2 && !items.some(i=>i.type=='shroom')) spawn('shroom'); else if (r<.32 && snake.length>8 && !items.some(i=>i.type=='berry')) spawn('berry'); }
      else if (it.type=='gold') { A.sfx('coin'); eaten+=3; gd++; if(!A.immortal)inc('gd'); bank(); say('GOLDEN APPLE +3','3 steps toward the next level',1); if (eaten>=need()) return levelUp(); }
      else if (it.type=='shroom') { slowT=6; A.sfx('coin'); bank(); say('SLOW TIME','6 seconds',1.2); snake.pop(); }
      else if (it.type=='berry') { const cut=Math.min(4,snake.length-4); snake.splice(-cut); prev.splice(-cut); A.sfx('flip'); bank(); say('SHORTER BY '+cut,'',1); } }
    else { snake.pop(); }
  };
  const turn = (ax,ay) => { const last = q.length ? q[q.length-1] : dir; if ((ax!=-last.x||ay!=-last.y) && (ax!=last.x||ay!=last.y) && q.length<3) { q.push({x:ax,y:ay}); return true; } return false; };
  // a held key never starts a game, and nothing starts in the 0.7 s after a game ends (the last arrow press used to skip the end screen)
  const start = () => { if (helpOpen||overT>0||st=='play') return false; if (st=='paused') return resume(); if (st=='dead') { if(mode=='r') rReset(); else reset(); } st='play'; if(mode=='c') played=true; return true; };
  const offK = A.keys(e=>{ const k=e.key.length==1?e.key.toLowerCase():e.key; const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k];
    if (k=='p' && (st=='play'||st=='paused')) { if(!e.repeat){ if(st=='play') pause(); else resume(); } return; }
    if (k=='q' && st=='paused' && mode=='r') { if(!e.repeat) leaveRush(); return; }
    if (k=='g' && st=='paused' && mode=='c') { if(!e.repeat) endGame(); return; }
    if (k=='h' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && st!='play' && st!='paused') { openHelp(mode=='r'?1:0); return; }
    if (st!='play') { if ((k==' '||k=='Enter'||m) && !e.repeat) start(); if(!m||st!='play') return; }
    if (m && dazeT<=0) turn(m[0],m[1]); });
  // a click or tap starts the game or opens the card; while playing, a mouse click turns the snake toward the click (fingers swipe, as before)
  const hbx=()=>{ HB.x = showMB() ? w/2-150 : w/2-72; };
  const pos=e=>{ const b=c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height}; };
  const mbPress=()=>{ if(!showMB()||overT>0) return false; if(mode=='r') return swap('c'); if(rOpen()) return swap('r'); openHelp(1); return true; };
  const pd=e=>{ if(helpOpen)return; const o=pos(e); hbx();
    if(st=='play'&&Math.hypot(o.x-PB.x,o.y-PB.y)<=PB.r+7){ pause(); return; }
    if(showMB()&&o.x>=MB.x&&o.x<=MB.x+MB.w&&o.y>=MB.y&&o.y<=MB.y+MB.h){ mbPress(); return; }
    if(st=='paused'&&mode=='r'&&o.x>=LB.x&&o.x<=LB.x+LB.w&&o.y>=LB.y&&o.y<=LB.y+LB.h){ leaveRush(); return; }
    if(st=='paused'&&mode=='c'&&o.x>=LB.x&&o.x<=LB.x+LB.w&&o.y>=LB.y&&o.y<=LB.y+LB.h){ endGame(); return; }
    if(st!='play'){ if(o.x>=HB.x&&o.x<=HB.x+HB.w&&o.y>=HB.y&&o.y<=HB.y+HB.h&&st!='paused'){ openHelp(); return; } if(o.x>=XB.x&&o.x<=XB.x+XB.w&&o.y>=XB.y&&o.y<=XB.y+XB.h&&st!='paused'){ openHelp(2); return; } start(); return; }
    if(e.pointerType!='mouse'||dazeT>0||!snake[0])return; const dx=o.x-(snake[0].x*S+S/2), dy=o.y-(OY+snake[0].y*S+S/2), a=[Math.sign(dx),0], b=[0,Math.sign(dy)], first=Math.abs(dx)>=Math.abs(dy)?[a,b]:[b,a];
    for(const m of first){ if((m[0]||m[1])&&turn(m[0],m[1]))break; } };
  c.addEventListener('pointerdown',pd);
  // ---- drawing ----
  const heart=(qx,x,y,s)=>{ qx.beginPath(); qx.moveTo(x,y+s*.9); qx.bezierCurveTo(x-s*1.4,y,x-s*.7,y-s*1.05,x,y-s*.3); qx.bezierCurveTo(x+s*.7,y-s*1.05,x+s*1.4,y,x,y+s*.9); qx.closePath(); };
  const star=(qx,x,y,s)=>{ qx.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r2=i%2?s*.45:s; qx[i?'lineTo':'moveTo'](x+Math.cos(a)*r2,y+Math.sin(a)*r2); } qx.closePath(); };
  const food=(qx,type,cx,cy)=>{ qx.lineJoin='round'; qx.lineCap='round'; qx.strokeStyle=INK; qx.lineWidth=2; qx.setLineDash([]);
    if(type=='shroom'){ qx.fillStyle='#F3EBD2'; rr(qx,cx-3.5,cy-1,7,10,2.5); qx.fill(); qx.stroke(); qx.fillStyle='#A77BB5'; qx.beginPath(); qx.arc(cx,cy,9.5,Math.PI,0); qx.closePath(); qx.fill(); qx.stroke(); qx.fillStyle='#F3EBD2'; qx.beginPath(); qx.arc(cx-4,cy-4,1.7,0,TAU); qx.fill(); qx.beginPath(); qx.arc(cx+3,cy-5,1.4,0,TAU); qx.fill(); }
    else if(type=='berry'){ [[-4.5,3],[4.5,3],[0,-4]].forEach(([dx,dy])=>{ qx.fillStyle='#5E8FB5'; qx.beginPath(); qx.arc(cx+dx,cy+dy,4.8,0,TAU); qx.fill(); qx.stroke(); qx.fillStyle='rgba(255,255,255,.55)'; qx.beginPath(); qx.arc(cx+dx-1.5,cy+dy-1.5,1.2,0,TAU); qx.fill(); }); }
    else { qx.beginPath(); qx.moveTo(cx,cy-6); qx.lineTo(cx+1.5,cy-10.5); qx.stroke(); qx.fillStyle='#5E8F4E'; qx.lineWidth=1.5; qx.beginPath(); qx.ellipse(cx+5.5,cy-9,4,2.2,-.5,0,TAU); qx.fill(); qx.stroke();
      qx.lineWidth=2; qx.fillStyle=type=='gold'?'#E2B84A':'#C8553D'; qx.beginPath(); qx.arc(cx,cy+1.5,8,0,TAU); qx.fill(); qx.stroke();
      if(type=='gold'){ qx.fillStyle='#FBF7EE'; qx.lineWidth=1; star(qx,cx,cy+1.5,4); qx.fill(); qx.stroke(); } else { qx.fillStyle='rgba(255,255,255,.5)'; qx.beginPath(); qx.arc(cx-3,cy-1.5,2,0,TAU); qx.fill(); } } };
  const LOOKS={plain:['#3F8F56','#6DB56E'],stripe:['#3F8F56','#6DB56E'],ring:['#C8553D','#E58B73'],gold:['#E2B84A','#F1D27A'],blossom:['#D98AA0','#F2C2CC'],star:['#34507A','#6F8FBF']};
  // the snake: pts are board points from the head back; d is the way the head looks
  const snakeArt=(qx,pts,d,look,o)=>{ o=o||{}; const runs=[]; let cur=[]; pts.forEach((pt,i)=>{ if (i && Math.hypot(pt.x-pts[i-1].x,pt.y-pts[i-1].y)>S*1.5) { runs.push(cur); cur=[]; } cur.push(pt); }); runs.push(cur);
    const path = r => { qx.beginPath(); r.forEach((pt,i)=>i?qx.lineTo(pt.x,pt.y):qx.moveTo(pt.x,pt.y)); if (r.length==1) qx.lineTo(r[0].x+.1,r[0].y); };
    const col=LOOKS[look]||LOOKS.plain, body=o.slow?'#A77BB5':col[0], head=o.slow?'#C9A6D4':col[1];
    qx.lineCap='round'; qx.lineJoin='round'; qx.setLineDash([]);
    // the tail tapers: the last piece is drawn thinner, under the body
    const nP=pts.length; if(nP>=3 && Math.hypot(pts[nP-1].x-pts[nP-2].x,pts[nP-1].y-pts[nP-2].y)<=S*1.5){ const t1=pts[nP-2], t2=pts[nP-1]; qx.beginPath(); qx.moveTo(t1.x,t1.y); qx.lineTo(t2.x+.1,t2.y); qx.strokeStyle=INK; qx.lineWidth=S-10; qx.stroke(); qx.strokeStyle=body; qx.lineWidth=S-15; qx.stroke(); const lr=runs[runs.length-1]; if(lr.length>1) lr.pop(); }
    runs.forEach(r=>{ qx.strokeStyle=INK; qx.lineWidth=S-2; path(r); qx.stroke(); });
    runs.forEach(r=>{ qx.strokeStyle=body; qx.lineWidth=S-7; path(r); qx.stroke(); });
    runs.forEach(r=>{ if(look=='stripe'||look=='ring'||look=='gold'){ qx.lineCap='butt'; qx.strokeStyle=o.slow?'#7E5A8C':look=='stripe'?'#2B5E3F':look=='ring'?'#F3EBD2':'#B8862B'; qx.lineWidth=S-8; qx.setLineDash(look=='stripe'?[5,9]:look=='ring'?[4,12]:[3,11]); path(r); qx.stroke(); qx.lineCap='round'; }
      else if(look=='blossom'&&!o.slow){ qx.strokeStyle='#FBF7EE'; qx.lineWidth=6; qx.setLineDash([.1,13.9]); path(r); qx.stroke(); qx.strokeStyle='#E2B84A'; qx.lineWidth=2.4; path(r); qx.stroke(); }
      else if(look=='star'&&!o.slow){ qx.strokeStyle='#F6E3A1'; qx.lineWidth=3.8; qx.setLineDash([.1,12.9]); path(r); qx.stroke(); }
      else { qx.strokeStyle='rgba(251,247,238,.55)'; qx.lineWidth=3.5; qx.setLineDash([.1,11.9]); path(r); qx.stroke(); } qx.setLineDash([]); });
    const hd=pts[0]; if(!hd)return; const ex=d.x, ey=d.y, px=-ey, py=ex;
    if (o.tongue && !o.dazed) { qx.strokeStyle='#C8553D'; qx.lineWidth=2; qx.beginPath(); qx.moveTo(hd.x+ex*10,hd.y+ey*10); qx.lineTo(hd.x+ex*16,hd.y+ey*16); qx.lineTo(hd.x+ex*19+px*3,hd.y+ey*19+py*3); qx.moveTo(hd.x+ex*16,hd.y+ey*16); qx.lineTo(hd.x+ex*19-px*3,hd.y+ey*19-py*3); qx.stroke(); }
    qx.fillStyle=head; qx.strokeStyle=INK; qx.lineWidth=2.5; qx.beginPath(); qx.arc(hd.x,hd.y,S/2-.5,0,TAU); qx.fill(); qx.stroke();
    if(look=='gold'&&!o.slow){ qx.fillStyle='#FBF7EE'; qx.lineWidth=1; star(qx,hd.x-ex*5,hd.y-ey*5,3.6); qx.fill(); qx.stroke(); }
    if(look=='star'&&!o.slow){ const ux=hd.x-ex*5.5, uy=hd.y-ey*5.5; qx.fillStyle='#F6E3A1'; qx.beginPath(); qx.arc(ux,uy,3.9,0,TAU); qx.fill(); qx.fillStyle=head; qx.beginPath(); qx.arc(ux+1.9,uy-1.3,3.2,0,TAU); qx.fill(); }   // a small crescent moon behind the eyes
    [1,-1].forEach(sd=>{ const cx=hd.x+ex*3+px*5*sd, cy=hd.y+ey*3+py*5*sd;
      if(o.dazed){ qx.strokeStyle=INK; qx.lineWidth=2; qx.beginPath(); qx.moveTo(cx-2.6,cy-2.6); qx.lineTo(cx+2.6,cy+2.6); qx.moveTo(cx+2.6,cy-2.6); qx.lineTo(cx-2.6,cy+2.6); qx.stroke(); }
      else { qx.fillStyle='#FBF7EE'; qx.strokeStyle=INK; qx.lineWidth=1.3; qx.beginPath(); qx.arc(cx,cy,3.7,0,TAU); qx.fill(); qx.stroke(); qx.fillStyle=INK; qx.beginPath(); qx.arc(cx+ex*1.3,cy+ey*1.3,1.9,0,TAU); qx.fill(); } }); };
  // 42f drawn pieces: a bush (the orchard's only obstacle), the pause button, a lock
  const bushAt=(qx,cx,cy,alt)=>{ qx.lineJoin='round'; qx.strokeStyle=INK; qx.lineWidth=2; qx.fillStyle=alt?'#5E8F4E':'#4F8250'; qx.beginPath(); for(let i=0;i<6;i++){ const a=i*TAU/6-.5; qx.arc(cx+Math.cos(a)*5.2,cy+Math.sin(a)*5.2,5.6,a-1.25,a+1.25); } qx.closePath(); qx.fill(); qx.stroke();
    qx.fillStyle='rgba(255,255,255,.22)'; qx.beginPath(); qx.arc(cx-3,cy-4,3,0,TAU); qx.fill(); [[4,2],[-4,4],[1,-5]].forEach(([dx,dy],i)=>{ if(alt&&i==2)return; qx.fillStyle='#C8553D'; qx.lineWidth=1.2; qx.beginPath(); qx.arc(cx+dx,cy+dy,2.1,0,TAU); qx.fill(); qx.stroke(); }); };
  // 45x: a hedgehog, seen from the side; f is the way it looks (1 right, -1 left), wig moves the feet
  const hogAt=(qx,cx,cy,f,wig,curl)=>{ qx.save(); qx.translate(cx,cy); qx.scale(f<0?-1:1,1); qx.lineJoin='round'; qx.lineCap='round'; qx.setLineDash([]); qx.strokeStyle=INK;
    qx.fillStyle='rgba(43,42,38,.22)'; qx.beginPath(); qx.ellipse(0,9.5,10,2.6,0,0,TAU); qx.fill();
    if(curl){ qx.fillStyle='#8A5A3C'; qx.lineWidth=2; qx.beginPath(); for(let i=0;i<20;i++){ const a=i*TAU/20, r2=i%2?7.6:11; qx[i?'lineTo':'moveTo'](Math.cos(a)*r2,Math.sin(a)*r2); } qx.closePath(); qx.fill(); qx.stroke(); qx.strokeStyle='#5E3D28'; qx.lineWidth=1.3; qx.beginPath(); qx.arc(0,0,3.6,.4,TAU-.9); qx.stroke(); qx.restore(); return; }
    qx.fillStyle='#5E3D28'; qx.lineWidth=1.6; [[-5,wig],[3,-wig]].forEach(([fx,k])=>{ qx.beginPath(); qx.ellipse(fx+k*1.6,8,2.6,1.9,0,0,TAU); qx.fill(); qx.stroke(); });
    qx.fillStyle='#E9D3A6'; qx.lineWidth=2; qx.beginPath(); qx.moveTo(1,-3); qx.quadraticCurveTo(8,-4,11.5,3.5); qx.quadraticCurveTo(8,8,0,7.5); qx.closePath(); qx.fill(); qx.stroke();
    qx.fillStyle='#8A5A3C'; qx.beginPath(); qx.moveTo(4.5,6.5); qx.lineTo(-8,7.5); qx.lineTo(-11,3.5); qx.lineTo(-9,1.5); qx.lineTo(-11.5,-1.5); qx.lineTo(-8,-3); qx.lineTo(-9,-7); qx.lineTo(-5,-6.5); qx.lineTo(-4,-10.5); qx.lineTo(-1,-8); qx.lineTo(1.5,-10.5); qx.lineTo(3,-7); qx.lineTo(6.5,-7.5); qx.lineTo(5,-3); qx.quadraticCurveTo(2,2,4.5,6.5); qx.closePath(); qx.fill(); qx.stroke();
    qx.strokeStyle='#5E3D28'; qx.lineWidth=1.3; qx.beginPath(); qx.moveTo(-6,1); qx.lineTo(-4,-2); qx.moveTo(-2,2.5); qx.lineTo(0,-1); qx.moveTo(-6.5,5); qx.lineTo(-5,3); qx.stroke();
    qx.fillStyle=INK; qx.beginPath(); qx.arc(11.5,3.5,1.7,0,TAU); qx.fill(); qx.beginPath(); qx.arc(6.5,.5,1.3,0,TAU); qx.fill(); qx.restore(); };
  // 47s: a medal (ribbon and disc with its number); tier 0 bronze, 1 silver, 2 gold; one that is not earned yet is pale with a dashed rim
  const medalAt=(qx,cx,cy,tier,on,num)=>{ const col=[['#C08A5A','#8A5A3C'],['#CFD2C8','#8E8E80'],['#E2B84A','#B8862B']][tier]; qx.lineJoin='round'; qx.lineCap='round'; qx.setLineDash([]); qx.strokeStyle=INK; qx.globalAlpha=on?1:.55; qx.lineWidth=1.6;
    [[-1,'#C8553D'],[1,'#5E8FB5']].forEach(([sd,rc])=>{ qx.fillStyle=on?rc:'#D8D3C0'; qx.beginPath(); qx.moveTo(cx+sd*4,cy-21); qx.lineTo(cx+sd*11,cy-21); qx.lineTo(cx+sd*4,cy-7); qx.lineTo(cx-sd*3,cy-7); qx.closePath(); qx.fill(); qx.stroke(); });
    qx.fillStyle=on?col[0]:'#EDE9D8'; qx.lineWidth=2; if(!on)qx.setLineDash([3,3]); qx.beginPath(); qx.arc(cx,cy+3,12,0,TAU); qx.fill(); qx.stroke(); qx.setLineDash([]);
    if(on){ qx.strokeStyle=col[1]; qx.lineWidth=1.4; qx.beginPath(); qx.arc(cx,cy+3,8.8,0,TAU); qx.stroke(); qx.fillStyle='rgba(255,255,255,.4)'; qx.beginPath(); qx.arc(cx-5,cy-3,2.2,0,TAU); qx.fill(); }
    qx.fillStyle=INK; qx.font='800 10px '+A.font; qx.textAlign='center'; qx.textBaseline='middle'; qx.fillText(String(num),cx,cy+3.5); qx.globalAlpha=1; };
  // 50j: a ladybird seen from above; a is the way it looks, hop (0 to 1) lifts it off its shadow and opens the wing cases
  const bugAt=(qx,cx,cy,a,hop,sc)=>{ hop=hop||0; qx.save(); qx.translate(cx,cy); qx.scale(sc||1,sc||1); qx.lineJoin='round'; qx.lineCap='round'; qx.setLineDash([]);
    qx.strokeStyle=INK; qx.fillStyle='#A9CF8E'; qx.lineWidth=1.5; qx.beginPath(); qx.ellipse(0,0,7.6,6.6,0,0,TAU); qx.fill(); qx.stroke(); qx.fillStyle='rgba(43,42,38,.3)'; qx.beginPath(); qx.ellipse(0,1,4.6,3.8,0,0,TAU); qx.fill(); qx.translate(0,-hop*5); qx.rotate(a);   // it sits on a pale leaf so that it shows on every look
   
    qx.lineWidth=1.2; qx.beginPath(); qx.moveTo(5,-1.5); qx.lineTo(8.2,-3.4); qx.moveTo(5,1.5); qx.lineTo(8.2,3.4); qx.stroke();
    qx.fillStyle=INK; qx.beginPath(); qx.arc(3.6,0,3.3,0,TAU); qx.fill();
    [1,-1].forEach(sd=>{ qx.save(); qx.rotate(sd*hop*.5); qx.fillStyle='#C8553D'; qx.lineWidth=1.6; qx.beginPath(); qx.moveTo(3.2,0); qx.arc(-.6,0,5.4,0,sd*Math.PI,sd<0); qx.closePath(); qx.fill(); qx.stroke();
      qx.fillStyle=INK; [[.8,2.7,1.2],[-2.8,2.4,1.2]].forEach(([dx,dy,r2])=>{ qx.beginPath(); qx.arc(dx-.6,sd*dy,r2,0,TAU); qx.fill(); }); qx.restore(); });
    qx.fillStyle='#FBF7EE'; qx.beginPath(); qx.arc(5,-1.5,.8,0,TAU); qx.fill(); qx.beginPath(); qx.arc(5,1.5,.8,0,TAU); qx.fill(); qx.restore(); };
  const pauseAt=(qx,cx,cy,r)=>{ qx.fillStyle='rgba(251,247,238,.86)'; qx.strokeStyle=INK; qx.lineWidth=2; qx.beginPath(); qx.arc(cx,cy,r,0,TAU); qx.fill(); qx.stroke(); qx.fillStyle=INK; rr(qx,cx-5,cy-5.5,3.6,11,1); qx.fill(); rr(qx,cx+1.4,cy-5.5,3.6,11,1); qx.fill(); };
  const lockAt=(qx,cx,cy)=>{ qx.strokeStyle=INK; qx.lineWidth=2.2; qx.beginPath(); qx.arc(cx,cy-3,4,Math.PI,0); qx.stroke(); qx.fillStyle='#E2B84A'; qx.lineWidth=1.8; rr(qx,cx-6,cy-3,12,9.5,2); qx.fill(); qx.stroke(); qx.fillStyle=INK; qx.beginPath(); qx.arc(cx,cy+1.6,1.4,0,TAU); qx.fill(); };
  // the ground, the edge and the rocks are drawn once for every level
  const paint=()=>{ const dpr=window.devicePixelRatio||1; bgP=document.createElement('canvas'); bgP.width=w*dpr; bgP.height=h*dpr; const x=bgP.getContext('2d'); x.scale(dpr,dpr);
    const pal=[['#8DB877','#84B06F','#5E8F4E'],['#D9C48F','#D1BB85','#A38C56'],['#A3B992','#9AB089','#6E8A62'],['#86A9A5','#7EA19D','#547A77']][[0,0,1,2,1,3,2,3][(level-1)%LEVELS.length]];
    if(mode=='r'){ pal[0]='#B7C37C'; pal[1]='#AEBB73'; pal[2]='#7C8C48'; if(L.pond){ pal[0]='#A6C48A'; pal[1]='#9DBB81'; pal[2]='#64884F'; } if(L.hog){ pal[0]='#C9BC84'; pal[1]='#C0B37A'; pal[2]='#8C7E4A'; } }   // the orchard has its own ground   // the ground changes with the place: meadow green, sand, sage, dusk (looks only)
    x.fillStyle='#2B4A3A'; x.fillRect(0,0,w,h);
    for (let cy=0;cy<ROWS;cy++) for (let cx=0;cx<COLS;cx++) { x.fillStyle=(cx+cy)%2?pal[0]:pal[1]; x.fillRect(cx*S,OY+cy*S,S,S); }
    let sd=((level-1)%LEVELS.length)*7919+101; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
    x.lineCap='round'; x.lineJoin='round';
    for(let i=0;i<34;i++){ const cx=rnd()*COLS|0, cy=rnd()*ROWS|0, ox=cx*S+7+rnd()*10, oy=OY+cy*S+9+rnd()*9; if(walls.has(K(cx,cy))||portals.some(p=>p.x==cx&&p.y==cy))continue;
      if(i%5==0){ x.fillStyle=i%2?'#F3EBD2':'#F0C9C0'; x.strokeStyle=INK; x.lineWidth=1.2; x.beginPath(); x.arc(ox,oy,3.2,0,TAU); x.fill(); x.stroke(); x.fillStyle='#E2B84A'; x.beginPath(); x.arc(ox,oy,1.2,0,TAU); x.fill(); }
      else { x.strokeStyle=pal[2]; x.lineWidth=1.8; x.beginPath(); x.moveTo(ox-3,oy+3); x.lineTo(ox-4,oy-2); x.moveTo(ox,oy+3); x.lineTo(ox,oy-4); x.moveTo(ox+3,oy+3); x.lineTo(ox+4,oy-2); x.stroke(); } }
    if (L.wrap) { x.strokeStyle='rgba(251,247,238,.75)'; x.setLineDash([7,7]); x.lineWidth=2.5; x.strokeRect(3,OY+3,w-6,ROWS*S-6); x.setLineDash([]); }
    else { x.strokeStyle=INK; x.lineWidth=8; x.strokeRect(4,OY+4,w-8,ROWS*S-8); x.strokeStyle='#8A5A3C'; x.lineWidth=4.5; x.strokeRect(4,OY+4,w-8,ROWS*S-8);
      x.fillStyle='#E9D3A6'; x.strokeStyle=INK; x.lineWidth=1.5; for(let i=0;i<=10;i++){ for(const yy of [OY+4,OY+ROWS*S-4]){ rr(x,i*47.2+.5,yy-4,7,8,2); x.fill(); x.stroke(); } } for(let i=1;i<10;i++){ for(const xx of [4,w-4]){ rr(x,xx-3.5,OY+i*45.6-4,7,8,2); x.fill(); x.stroke(); } } }
    if(mode=='r'&&L.hog){ x.strokeStyle='rgba(94,61,40,.3)'; x.lineWidth=9; x.setLineDash([2,10]); L.paths.forEach(o=>{ x.beginPath(); if(o.dx){ x.moveTo(o.a*S+S/2,OY+o.y*S+S/2); x.lineTo(o.b*S+S/2,OY+o.y*S+S/2); } else { x.moveTo(o.x*S+S/2,OY+o.a*S+S/2); x.lineTo(o.x*S+S/2,OY+o.b*S+S/2); } x.stroke(); }); x.setLineDash([]); }
    // 44g: the ponds of the Pond Orchard: one ink shape under joined water, then ripples and lily pads
    if(mode=='r'&&L.pond){ const cs=[...walls].map(k=>k.split(',').map(Number)); x.fillStyle=INK; cs.forEach(([cx,cy])=>{ rr(x,cx*S-1.5,OY+cy*S-1.5,S+3,S+3,9); x.fill(); });
      x.fillStyle='#6FA3BF'; cs.forEach(([cx,cy])=>{ const X=cx*S, Y=OY+cy*S; rr(x,X+1,Y+1,S-2,S-2,7); x.fill(); if(walls.has(K(cx+1,cy))) x.fillRect(X+S-8,Y+1,16,S-2); if(walls.has(K(cx,cy+1))) x.fillRect(X+1,Y+S-8,S-2,16); if(walls.has(K(cx+1,cy))&&walls.has(K(cx,cy+1))&&walls.has(K(cx+1,cy+1))) x.fillRect(X+S-8,Y+S-8,16,16); });
      cs.forEach(([cx,cy],i)=>{ const X=cx*S, Y=OY+cy*S; x.strokeStyle='rgba(251,247,238,.6)'; x.lineWidth=1.6; x.lineCap='round'; x.beginPath(); x.moveTo(X+5,Y+8+(i%3)*4); x.lineTo(X+12,Y+8+(i%3)*4); x.stroke();
        if(i%3==0){ x.fillStyle='#5E8F4E'; x.strokeStyle=INK; x.lineWidth=1.4; x.beginPath(); x.moveTo(X+15,Y+15); x.arc(X+15,Y+15,4.6,.5,TAU-.3); x.closePath(); x.fill(); x.stroke(); if(i%6==0){ x.fillStyle='#F0C9C0'; x.lineWidth=1; x.beginPath(); x.arc(X+14.5,Y+15,1.7,0,TAU); x.fill(); x.stroke(); } } }); }
    walls.forEach(key=>{ const [cx,cy]=key.split(',').map(Number), X=cx*S, Y=OY+cy*S; if(!(mode=='r'&&L.pond)){ x.fillStyle='rgba(43,42,38,.22)'; rr(x,X+3,Y+5,S-4,S-4,8); x.fill(); }
      if(mode=='r'&&L.pond) return;
      if(mode=='r'){ bushAt(x,X+S/2,Y+S/2,(cx+cy)%2); return; }
      const ob=obNow(), mx2=X+S/2, my2=Y+S/2; x.strokeStyle=INK; x.lineWidth=2; x.lineJoin='round'; x.lineCap='round';
      if(ob=='stump'){ x.fillStyle='#8A5A3C'; x.beginPath(); x.arc(mx2,my2,10,0,TAU); x.fill(); x.stroke(); x.fillStyle='#E9D3A6'; x.lineWidth=1.5; x.beginPath(); x.arc(mx2,my2-.5,6.8,0,TAU); x.fill(); x.stroke(); x.strokeStyle='#B98A5A'; x.lineWidth=1.3; x.beginPath(); x.arc(mx2,my2-.5,3.6,0,TAU); x.stroke(); x.fillStyle='#B98A5A'; x.beginPath(); x.arc(mx2,my2-.5,1.1,0,TAU); x.fill(); x.strokeStyle=INK; x.beginPath(); x.moveTo(mx2+3,my2-.5); x.lineTo(mx2+6.6,my2+(cx%2?1.5:-2)); x.stroke(); return; }
      if(ob=='log'){ const hz=walls.has(K(cx-1,cy))||walls.has(K(cx+1,cy)); x.fillStyle=(cx+cy)%2?'#9A6B45':'#8A5A3C'; if(hz) rr(x,X+.5,Y+3.5,S-1,S-7,7); else rr(x,X+3.5,Y+.5,S-7,S-1,7); x.fill(); x.stroke(); x.strokeStyle='#5E3D28'; x.lineWidth=1.4; x.beginPath(); if(hz){ x.moveTo(X+6,Y+9); x.lineTo(X+13,Y+9); x.moveTo(X+10,Y+15); x.lineTo(X+18,Y+15); } else { x.moveTo(X+9,Y+6); x.lineTo(X+9,Y+13); x.moveTo(X+15,Y+10); x.lineTo(X+15,Y+18); } x.stroke(); x.fillStyle='rgba(255,255,255,.2)'; if(hz) rr(x,X+4,Y+5.5,S-9,2.6,1.3); else rr(x,X+5.5,Y+4,2.6,S-9,1.3); x.fill(); return; }
      if(ob=='hedge'){ x.fillStyle=(cx+cy)%2?'#4F8250':'#467748'; rr(x,X+1.5,Y+1.5,S-3,S-3,7); x.fill(); x.stroke(); [[7,8],[15,7],[11,14],[17,16],[6,17]].forEach(([dx,dy],i)=>{ x.fillStyle=i%2?'#7FB07A':'#6DA468'; x.beginPath(); x.ellipse(X+dx,Y+dy,2.8,1.7,i*.9,0,TAU); x.fill(); }); return; }
      x.fillStyle=(cx*3+cy*5)%4==0?'#8E8E80':'#9A9A8C'; x.strokeStyle=INK; x.lineWidth=2; rr(x,X+1.5,Y+1.5,S-3,S-3,8); x.fill(); x.stroke();
      x.fillStyle='rgba(255,255,255,.3)'; rr(x,X+5,Y+4.5,S-13,4,2); x.fill(); if((cx+cy*2)%3==0){ x.strokeStyle='#6E6E62'; x.lineWidth=1.5; x.beginPath(); x.moveTo(X+15,Y+10); x.lineTo(X+11,Y+15); x.lineTo(X+14,Y+19); x.stroke(); } });
    x.strokeStyle=INK; x.lineWidth=2; x.beginPath(); x.moveTo(0,OY); x.lineTo(w,OY); x.stroke(); x.lineWidth=4; rr(x,2,2,w-4,h-4,11); x.stroke(); };
  const overlay=(big,lines,tint)=>{ g.fillStyle='rgba(1,86,64,.84)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.textBaseline='alphabetic'; g.fillStyle=tint||'#D5F367'; g.font='700 36px '+A.font; A.FT(g,big,w/2,h/2-76);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s2,i)=>A.FT(g,s2,w/2,h/2-42+i*23,w-28));
    if(st=='paused'){ if(mode=='r'){ g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,LB.x,LB.y,LB.w,LB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'Leave this rush',LB.x+LB.w/2,LB.y+23); } else { const ask=endT>0; g.fillStyle=ask?'#C8553D':'#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,LB.x,LB.y,LB.w,LB.h,18); g.fill(); g.stroke(); g.fillStyle=ask?'#fff':'#015640'; g.font='700 15px '+A.font; A.FT(g,ask?(TOUCH?'Sure? Tap again':'Sure? Press G again'):'End this game',LB.x+LB.w/2,LB.y+23); } return; } hbx(); g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',HB.x+HB.w/2,HB.y+23);
    g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,XB.x,XB.y,XB.w,XB.h,18); g.fill(); g.stroke(); g.fillStyle='#E2B84A'; g.lineWidth=1.8; g.beginPath(); g.arc(XB.x+36,XB.y+18,7,0,TAU); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'Medals',XB.x+XB.w/2+10,XB.y+23);
    if(showMB()){ const open=mode=='r'||rOpen(); g.fillStyle=open?'#F6E3A1':'#E4DFCC'; g.strokeStyle=INK; g.lineWidth=3; rr(g,MB.x,MB.y,MB.w,MB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,mode=='r'?'Back to Snake':'Apple Rush',MB.x+MB.w/2+(open?0:10),MB.y+23); if(!open) lockAt(g,MB.x+22,MB.y+18); } };
  const draw = (f) => { const lo=!!A.lowFx; if(!bgP)paint(); g.save(); if(shT>0&&!lo)g.translate((Math.random()-.5)*8*shT/.3,(Math.random()-.5)*8*shT/.3);
    g.drawImage(bgP,0,0,w,h);
    portals.forEach(p=>{ const cx=p.x*S+S/2, cy=OY+p.y*S+S/2; g.fillStyle='rgba(43,42,38,.55)'; g.beginPath(); g.arc(cx,cy,S/2-2,0,TAU); g.fill(); g.strokeStyle=INK; g.lineWidth=5.5; g.beginPath(); g.arc(cx,cy,S/2-2.5,0,TAU); g.stroke(); g.strokeStyle=p.c; g.lineWidth=3; g.beginPath(); g.arc(cx,cy,S/2-2.5,0,TAU); g.stroke();
      g.strokeStyle='#FBF7EE'; g.lineWidth=2; g.beginPath(); g.arc(cx,cy,S/2-2.5,lo?0:tick*3,(lo?0:tick*3)+1.6); g.stroke(); g.fillStyle=p.c; g.strokeStyle=INK; g.lineWidth=1.3; if(p.ix){ g.beginPath(); g.rect(cx-3,cy-3,6,6); } else { g.beginPath(); g.arc(cx,cy,3.5,0,TAU); } g.fill(); g.stroke(); });   // the second pair has a square in the middle, so colour is not the only sign
    items.forEach(it=>{ const cx=it.x*S+S/2, cy=OY+it.y*S+S/2, bob=lo?0:Math.sin(tick*5+it.x)*1.5; let fade=1;
      if (it.ttl) { const left=it.ttl-it.age; if (left<2) fade=.4+.6*Math.abs(Math.sin(left*8)); } g.globalAlpha=fade;
      if (it.type=='gold') { g.strokeStyle='rgba(246,227,161,.85)'; g.lineWidth=1.8; g.beginPath(); g.arc(cx,cy+bob,13+(lo?0:Math.sin(tick*6)*2),0,TAU); g.stroke(); }
      food(g,it.type,cx,cy+bob); g.globalAlpha=1; });
    hogs.forEach(o=>{ const k=Math.min(1,o.t/HSTEP), fx=o.px+(o.x-o.px)*k, fy=o.py+(o.y-o.py)*k; hogAt(g,fx*S+S/2,OY+fy*S+S/2,o.f,lo||st!='play'?0:Math.sin(tick*11+o.a),o.c>0); });
    const pts = snake.map((s,i)=>{ const p0=prev[i]||s; const jump=Math.abs(p0.x-s.x)+Math.abs(p0.y-s.y)>1; const fx=jump?s.x:p0.x+(s.x-p0.x)*f, fy=jump?s.y:p0.y+(s.y-p0.y)*f; return {x:fx*S+S/2, y:OY+fy*S+S/2, jump}; });
    snakeArt(g,pts,dir,skNow(),{slow:slowT>0,dazed:dazeT>0||st=='dead',tongue:Math.sin(tick*7)>.3});
    if(ladyNow()&&pts.length>=3){ const n2=pts.length, t1=pts[n2-2], t2=pts[n2-1], near=Math.hypot(t1.x-t2.x,t1.y-t2.y)<=S*1.5; bugAt(g,t1.x,t1.y,near?Math.atan2(t1.y-t2.y,t1.x-t2.x):Math.atan2(dir.y,dir.x),lo?0:Math.sin(Math.max(0,hopT)/.35*Math.PI),1.15); }
    if(dazeT>0&&!lo&&pts[0]){ for(let i=0;i<3;i++){ const a=tick*6+i*TAU/3; g.fillStyle='#F6E3A1'; g.strokeStyle=INK; g.lineWidth=1; star(g,pts[0].x+Math.cos(a)*15,pts[0].y-13+Math.sin(a)*4,3.4); g.fill(); g.stroke(); } }
    parts.forEach(p=>{ g.globalAlpha=Math.max(0,p.t/.6); g.fillStyle=p.c; g.strokeStyle=INK; g.lineWidth=1; g.beginPath(); g.rect(p.x-2.5,p.y-2.5,5,5); g.fill(); g.stroke(); }); g.globalAlpha=1;
    for(const o of pops){ g.globalAlpha=Math.min(1,o.life/.3); g.font='800 15px '+A.font; g.textAlign='center'; g.textBaseline='alphabetic'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=4; const yy=o.y-(0.9-o.life)*24; g.strokeText(o.txt,o.x,yy); g.fillStyle=o.col; g.fillText(o.txt,o.x,yy); } g.globalAlpha=1;
    if (flash>0) { g.fillStyle='rgba(200,85,61,'+flash*.6+')'; g.fillRect(0,OY,w,h-OY); }
    g.restore();
    // top line: level, the apple bar, lives as drawn hearts, score
    if(mode=='r'){ g.font='700 12px '+A.font; g.textBaseline='middle'; g.textAlign='left'; g.fillStyle='#D5F367'; A.FT(g,['APPLE RUSH','POND ORCHARD','HEDGEHOGS'][orch],10,OY/2+1,108); const bx=120, bw=240, fr=Math.max(0,Math.min(1,rT/RT)); g.fillStyle='rgba(251,247,238,.22)'; rr(g,bx,7,bw,10,5); g.fill(); if(fr>0){ g.fillStyle=rT<=10?'#C8553D':'#E2B84A'; rr(g,bx,7,Math.max(10,bw*fr),10,5); g.fill(); } g.strokeStyle=INK; g.lineWidth=1.5; rr(g,bx,7,bw,10,5); g.stroke();
      g.fillStyle='#FBF7EE'; g.font='700 11px '+A.font; A.FT(g,Math.ceil(Math.max(0,rT))+' s',bx+bw+7,OY/2+1); g.textAlign='right'; g.font='700 13px '+A.font; A.FT(g,String(rSc),w-10,OY/2+1); g.textBaseline='alphabetic'; } else {
    g.font='700 12px '+A.font; g.textBaseline='middle'; g.textAlign='left'; g.fillStyle='#D5F367'; A.FT(g, 'LV '+level+'  '+L.name.toUpperCase(),10,OY/2+1,150);
    const bx=170, n=need(); g.fillStyle='rgba(251,247,238,.22)'; rr(g,bx,7,96,10,5); g.fill(); if(eaten>0){ g.fillStyle='#C8553D'; rr(g,bx,7,Math.max(10,96*Math.min(1,eaten/n)),10,5); g.fill(); } g.strokeStyle=INK; g.lineWidth=1.5; rr(g,bx,7,96,10,5); g.stroke();
    g.fillStyle='#FBF7EE'; g.font='700 11px '+A.font; A.FT(g, eaten+'/'+n,bx+102,OY/2+1);
    const hx=318, nl=Math.max(0,lives); g.strokeStyle=INK; g.lineWidth=1.5; g.lineJoin='round';
    if(nl<=5){ for(let i=0;i<nl;i++){ g.fillStyle='#E58B73'; heart(g,hx+i*15,OY/2,6); g.fill(); g.stroke(); } } else { g.fillStyle='#E58B73'; heart(g,hx,OY/2,6); g.fill(); g.stroke(); g.fillStyle='#FBF7EE'; g.font='700 12px '+A.font; A.FT(g,'x '+nl,hx+11,OY/2+1); }
    g.textAlign='right'; g.font='700 13px '+A.font; g.fillStyle='#FBF7EE'; A.FT(g, String(score),w-10,OY/2+1); g.textBaseline='alphabetic'; }
    if(st=='play') pauseAt(g,PB.x,PB.y,PB.r);
    if (slowT>0&&st!='dead') { g.fillStyle='#F3EBD2'; g.strokeStyle=INK; g.lineWidth=2; rr(g,w-76,OY+8,66,20,10); g.fill(); g.stroke(); g.fillStyle='#6B4A7A'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g, 'SLOW '+Math.ceil(slowT),w-43,OY+22); }
    // banners sit at the top or the bottom, away from the snake's head (they used to cover the middle of the board, right where the snake starts; a banner the head swims under turns see-through)
    if (banner && banner.t>0 && st=='play') { const by=banner.top?OY+12:h-(banner.sub?66:48)-10, bh=banner.sub?58:40; const hy=snake[0]?OY+snake[0].y*S+S/2:-99, under=hy>by-S&&hy<by+bh+S; g.globalAlpha=Math.min(1,banner.t*3)*(under?.4:1); g.fillStyle='#F3EBD2'; g.strokeStyle=INK; g.lineWidth=3; rr(g,70,by,340,bh,14); g.fill(); g.stroke(); g.textAlign='center'; g.fillStyle=INK; g.font='800 18px '+A.font; A.FT(g, banner.txt,w/2,by+25,320); if (banner.sub) { g.font='600 12px '+A.font; A.FT(g, banner.sub,w/2,by+44,320); } g.globalAlpha=1; }
    if (st=='play' && readyT>0 && dazeT<=0) { g.textAlign='center'; g.globalAlpha=Math.min(1,readyT*2); g.font='800 26px '+A.font; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=5; g.strokeText('READY',w/2,OY+7*S); g.fillStyle='#FBF7EE'; g.fillText('READY',w/2,OY+7*S); g.globalAlpha=1; }
    if (mode=='r') { if (st=='ready') overlay(orch?ORN[orch].toUpperCase():'APPLE RUSH',[['60 seconds in the orchard: eat all you can','60 seconds in the Pond Orchard: eat all you can','60 seconds in the Hedgehog Orchard: eat all you can'][orch],'Three apples are always out. Golden: 3 more seconds',['A bush or your own tail only costs time','A pond or your own tail only costs time','A hedgehog, a bush or your tail only costs time'][orch],(orch?'Your best here: ':'Your best: ')+rn(RBK[orch]),TOUCH?'Tap to start':'Press Space or click to start']);
      else if (st=='paused') overlay('PAUSED',[rSc+(rSc==1?' point, ':' points, ')+Math.ceil(rT)+' seconds left',TOUCH?'Tap to go on':'Press P, Space or click to go on',TOUCH?'The button leaves this rush: nothing is counted':'Q or the button leaves this rush: nothing is counted']);
      else if (st=='dead') overlay('TIME IS UP',[rSc+(rSc==1?' point':' points'),'Golden apples '+rGd+', longest snake '+mx+', bumps '+rBumps,rMed?rMed+(rLady?' A ladybird rides along!':rSk?' New look: '+rSk:''):rSk?'New look: '+rSk+'!':rNew?'A new best!':(orch?'Your best here: ':'Your best: ')+rn(RBK[orch]),rOpenMsg||'No tickets here: Apple Rush is for the record',TOUCH?'Tap to play again':'Press Space or click to play again']); return; }
    if (st=='ready') overlay(resumed?'SAVED GAME':'SNAKE', resumed?['Level '+level+', '+score+(score==1?' point, ':' points, ')+lives+(lives==1?' life':' lives'),'The level starts with a short snake',TOUCH?'Tap to continue':'Press Space or click to continue']:['Eat apples to fill the bar and clear the level',TOUCH?'Swipe or use the arrow buttons to turn':'Turn with the arrow keys or W A S D','Rocks, fences and your own tail cost a life',TOUCH?'Tap to start':'Press Space or click to start']);
    if (st=='paused') overlay('PAUSED',['Level '+level+', '+score+(score==1?' point, ':' points, ')+lives+(lives==1?' life':' lives'),TOUCH?'Tap to go on':'Press P, Space or click to go on',TOUCH?'The button ends this game: your points count':'G or the button ends this game: your points count']);
    if (st=='dead') overlay('GAME OVER',[whyEnd,'Level '+level+', '+score+(score==1?' point':' points'),'Apples '+ap+', golden '+gd+', longest snake '+mx,newMed?newMed+' medal!'+(ladyNew?' A ladybird rides along!':newSk?' New look: '+newSk:''):newSk?'New look: '+newSk+'!':'Your best score: '+Math.max(score,rn('bs')),TOUCH?'Tap to play again':'Press Space or click to play again'].filter(Boolean));
  };
  // ---- How to play card ----
  const closeHelp=()=>{ helpOpen=false; kbFoc=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=(pg)=>{ if(helpOpen||st=='play'||st=='paused')return; helpOpen=true; helpPage=pg==1?1:pg==2?2:0; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='sn-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 13px;width:460px;max-height:470px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>{ e.stopPropagation(); if(kbFoc){ kbFoc=false; helpEl&&helpEl.querySelectorAll('[data-live]').forEach(b=>{ b.style.outline='none'; }); } }; helpEl.onclick=closeHelp;
    // 44g: buttons the keyboard can reach get a red ring while Tab is in use
    const liv=(el,id)=>{ el.dataset.live=id; el.onfocus=()=>{ el.style.outline=kbFoc?'3px solid #C8553D':'none'; el.style.outlineOffset='1px'; }; el.onblur=()=>{ el.style.outline='none'; }; return el; };
    const line=(hd,tx)=>{ const d=mk('div','font-size:12.5px;line-height:1.25;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const tabs=mk('div','display:flex;gap:6px;margin:0 0 5px'); ['How to play','Apple Rush','Medals'].forEach((n2,i)=>{ const on=helpPage==i, tb=mk('button','flex:1;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:13.5px;color:#015640;cursor:pointer',n2); tb.dataset.tab=String(i); tb.dataset.on=on?'1':'0'; liv(tb,'tab'+i); tb.onclick=()=>{ if(helpPage!=i){ closeHelp(); openHelp(i); } }; tabs.appendChild(tb); }); card.appendChild(tabs);
    const okBtn=()=>{ const ok=mk('button','display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='sn-ok'; liv(ok,'ok'); ok.onclick=closeHelp; card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); };
    if(helpPage==2){ const mp=mpNow(), hdl=mk('div','font-size:12.5px;line-height:1.3;margin:0 0 5px'); hdl.append(mk('b','','Medals. '),document.createTextNode('Your best in Snake and in each orchard earns bronze, silver and gold. They are read from your records, so an old best counts. Bronze is 1 medal point, silver 2, gold 3.')); card.appendChild(hdl);
      const pl=mk('div','font-size:14px;font-weight:700;margin:0 0 5px;text-align:center;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:8px;padding:3px','Medal points: '+mp+' of 12'); pl.dataset.gp='sn-mp'; card.appendChild(pl);
      MD.forEach((m,i)=>{ const got=medOf(m), shut=i==0?'':!rOpen()?'Opens after '+NEED_R+' Snake games':i==2&&!pOpen()?'Opens at '+NEED_P+' in the Old Orchard':i==3&&!hOpen()?'Opens at '+NEED_H+' in the Pond Orchard':'';
        const rw=mk('div','display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 8px;margin:0 0 4px'); rw.dataset.med=m.k; rw.dataset.got=String(got);
        const tx=mk('div','flex:1;min-width:0'); tx.append(mk('div','font-size:13px;font-weight:700;line-height:1.2',m.n),mk('div','font-size:11px;font-weight:600;line-height:1.2',shut||('Best '+rn(m.k)+'. '+(got>=3?'All three medals are yours.':'Next: '+MDN[got].toLowerCase()+' at '+m.t[got]+' '+m.u+'.'))));
        const cv=document.createElement('canvas'); cv.width=300; cv.height=88; cv.style.cssText='width:130px;height:38px;display:block;flex:none'; const qx=cv.getContext('2d'); qx.scale(2,2); m.t.forEach((n2,j)=>medalAt(qx,25+j*50,25,j,got>j,n2)); rw.append(tx,cv); card.appendChild(rw); });
      { const st2=SK.find(s=>s.k=='star'), open=has(st2), on=skNow()=='star', rw=mk('div','display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 8px;margin:0 0 4px'); rw.dataset.gp='sn-star'; rw.dataset.open=open?'1':'0'; rw.dataset.on=on?'1':'0';
        const cv=document.createElement('canvas'); cv.width=180; cv.height=76; cv.style.cssText='width:76px;height:32px;display:block;flex:none;opacity:'+(open?1:.55); const qx=cv.getContext('2d'); qx.scale(2,2); snakeArt(qx,[{x:68,y:14},{x:44,y:14},{x:44,y:25},{x:20,y:25}],{x:1,y:0},'star',{tongue:true});
        const tx=mk('div','flex:1;min-width:0'); tx.append(mk('div','font-size:13px;font-weight:700;line-height:1.2','The Starlight look'),mk('div','font-size:11px;font-weight:600;line-height:1.2',open?'Yours for '+MP_STAR+' medal points. The other looks are on How to play.':'A night-blue snake with stars. It comes at '+MP_STAR+' medal points ('+mp+' so far).')); rw.append(cv,tx);
        if(open){ const bt=mk('button','flex:none;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#FBF7EE')+';padding:5px 9px;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:pointer',on?'Wearing it: take off':'Wear it'); bt.dataset.gp='sn-starb'; liv(bt,'star'); bt.onclick=()=>{ REC.pk=skNow()=='star'?'plain':'star'; saveRec(); closeHelp(); openHelp(2); }; rw.appendChild(bt); }
        card.appendChild(rw); }
      { const open=ladyOpen(), on=ladyNow(), rw=mk('div','display:flex;align-items:center;gap:8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 8px;margin:0'); rw.dataset.gp='sn-ladyrow'; rw.dataset.open=open?'1':'0'; rw.dataset.on=on?'1':'0';
        const cv=document.createElement('canvas'); cv.width=180; cv.height=76; cv.style.cssText='width:76px;height:32px;display:block;flex:none;opacity:'+(open?1:.55); cv.dataset.gp='sn-ladypic'; const qx=cv.getContext('2d'); qx.scale(2,2); snakeArt(qx,[{x:104,y:19},{x:80,y:19},{x:56,y:19},{x:32,y:19},{x:12,y:19}],{x:1,y:0},skNow(),{}); bugAt(qx,32,19,0,0,1.25);
        const tx=mk('div','flex:1;min-width:0'); tx.append(mk('div','font-size:13px;font-weight:700;line-height:1.2','The Ladybird'),mk('div','font-size:11px;font-weight:600;line-height:1.2',open?'It rides on the tail and hops when you eat. A look only.':'Rides on the tail. It comes at '+LADY_NEED+' medal points ('+mp+' so far).')); rw.append(cv,tx);
        if(open){ const bt=mk('button','flex:none;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#FBF7EE')+';padding:5px 9px;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:pointer',on?'Riding: send home':'Call it'); bt.dataset.gp='sn-lady'; liv(bt,'lady'); bt.onclick=()=>{ REC.lb=ladyNow()?0:1; saveRec(); closeHelp(); openHelp(2); }; rw.appendChild(bt); }
        card.appendChild(rw); }
      okBtn(); return; }
    if(helpPage==1){ const big=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.3;margin:0 0 6px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
      big('The game.','60 seconds in the orchard. Every apple is 1 point, and three apples are always out. No levels, no lives, open edges.');
      big('Golden apple.','3 points and 3 more seconds on the clock (never over 60).');
      big('Bumps.','A bush, a pond, a hedgehog or your own tail takes no life: the snake is dazed, then starts short on the left as the clock runs on. Hedgehogs keep to the worn paths and turn round for you.');
      big('Pause.',TOUCH?'The round button at the top left of the board stops the clock.':'P or the round button at the top left stops the clock.');
      big('For the record.','No tickets, no saved game, and it does not count for your Snake best score.');
      card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your Apple Rush records on this device'));
      const g2=mk('div','display:grid;grid-template-columns:repeat(3,1fr) 1.5fr;gap:5px;text-align:center;align-items:stretch'); g2.dataset.gp='sn-rrec';
      [['Best rush','rb'],['Rushes','rg'],['Longest','rl']].forEach(([n2,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:6px 2px'); d.append(mk('div','font-size:18px;font-weight:700;line-height:1.1',String(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n2)); d.firstChild.dataset.rrec=k; g2.appendChild(d); });
      { const bs=SK.find(s=>s.k=='blossom'), d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 2px 3px'); const cv=document.createElement('canvas'); cv.width=180; cv.height=76; cv.style.cssText='width:90px;height:38px;display:block;margin:0 auto'; const qx=cv.getContext('2d'); qx.scale(2,2); snakeArt(qx,[{x:68,y:14},{x:44,y:14},{x:44,y:25},{x:20,y:25}],{x:1,y:0},'blossom',{tongue:true}); d.append(cv,mk('div','font-size:10px;font-weight:600;line-height:1.1',has(bs)?'Blossom look: yours':'Blossom look: '+bs.need+' in one rush')); g2.appendChild(d); }
      card.appendChild(g2);
      { const orow=mk('div','display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin:5px 0 0'); orow.dataset.gp='sn-orch';
        [['Old Orchard','bushes, best '+rn('rb'),true],['Pond Orchard',pOpen()?'ponds, own best '+rn('pb'):'opens at '+NEED_P+' in one rush',pOpen()],['Hedgehog Orchard',hOpen()?'best '+rn('hb'):NEED_H+' in the Pond Orchard',hOpen()]].forEach(([n2,tx,open],i)=>{ const on=orch==i, bt=mk('button','border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 4px;font-family:'+A.font+';color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); bt.dataset.orch=String(i); bt.dataset.open=open?'1':'0'; bt.dataset.on=on?'1':'0';
          bt.append(mk('div','font-size:12px;font-weight:700;line-height:1.15',n2),mk('div','font-size:10.5px;font-weight:600;line-height:1.15',tx)); if(open){ liv(bt,'orch'+i); bt.onclick=()=>{ if(orch!=i){ orch=i; REC.po=i; saveRec(); if(mode=='r'){ overT=0; st='ready'; rReset(); } } closeHelp(); openHelp(1); }; } else bt.tabIndex=-1; orow.appendChild(bt); });
        card.appendChild(orow); }
      if(mode=='c'&&!rOpen()){ const lk=mk('div','font-size:13px;font-weight:700;margin:9px 0 0;text-align:center;background:#EDE9D8;border:1.5px dashed '+INK+';border-radius:8px;padding:7px','Locked: finish 3 Snake games to open Apple Rush ('+Math.min(NEED_R,rn('g'))+' of '+NEED_R+')'); lk.dataset.gp='sn-rlock'; card.appendChild(lk); }
      else if(!resumed){ const go=mk('button','display:block;margin:9px auto 0;border:3px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640',mode=='r'?'Back to Snake':'Play Apple Rush'); go.dataset.gp='sn-rgo'; liv(go,'go'); go.onclick=()=>{ closeHelp(); overT=0; swap(mode=='r'?'c':'r'); }; card.appendChild(go); }
      okBtn(); return; }
    line('Move.',TOUCH?'Swipe on the board or use the arrow buttons. It never stops and cannot turn straight back. The round button pauses.':'Arrow keys or W A S D, or click where it should turn. It never stops and cannot turn back. P or the round button pauses. H opens this card.');
    line('Goal.','Every apple is 1 point and a step on the bar. A full bar clears the level: 5 points and a new place. After 8 places they come again, faster.');
    line('Lives.','A rock, stump, log, hedge, wooden fence or your own tail costs a life and the snake starts short. A dashed edge is open to the other side.');
    line('Portals.','From level 6. Go into a ring and you come out of its twin (same colour and middle).');
    const fg=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:5px 0 0'); fg.dataset.gp='sn-food';
    [['apple','Apple','1 point, the snake grows'],['gold','Golden apple','3 points, 3 steps. Stays 7 seconds'],['shroom','Mushroom','1 point, slow time for 6 seconds'],['berry','Blueberries','1 point, up to 4 shorter']].forEach(([k,n2,tx])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 3px 4px;text-align:center');
      const cv=document.createElement('canvas'); cv.width=60; cv.height=56; cv.style.cssText='width:30px;height:28px;display:block;margin:0 auto'; const qx=cv.getContext('2d'); qx.scale(2,2); food(qx,k,15,16); d.append(cv,mk('div','font-size:11px;font-weight:700;line-height:1.1',n2),mk('div','font-size:10px;line-height:1.15',tx)); fg.appendChild(d); });
    card.appendChild(fg);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:5px;text-align:center'); grid.dataset.gp='sn-rec';
    [['Best score','bs'],['Top level','bl'],['Longest','ln'],['Apples','ap'],['Golden','gd'],['Games','g']].forEach(([n2,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:16px;font-weight:700;line-height:1.1',String(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n2)); d.firstChild.dataset.rec=k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your snake (a better best score earns more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px'); const cur=skNow();
    SK.filter(s=>!s.mp).forEach(s=>{ const open=has(s), bt=mk('button','border:'+(cur==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'); cv.width=180; cv.height=76; cv.style.cssText='width:100%;max-width:78px;height:auto;display:block;margin:0 auto 1px'; const qx=cv.getContext('2d'); qx.scale(2,2); snakeArt(qx,[{x:68,y:14},{x:44,y:14},{x:44,y:25},{x:20,y:25}],{x:1,y:0},s.k,{tongue:true});
      bt.append(cv,mk('div','',open?s.n:(s.m?'Rush ':'Score ')+s.need)); if(open)liv(bt,'sk-'+s.k); else bt.tabIndex=-1; if(open)bt.onclick=()=>{ REC.pk=s.k; saveRec(); closeHelp(); openHelp(0); }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey=e=>{ if(!helpOpen)return; const stopE=()=>{ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
    if(e.key=='Tab'){ stopE(); const ls=helpEl?[...helpEl.querySelectorAll('[data-live]')]:[]; if(!ls.length)return; const i=ls.indexOf(document.activeElement); kbFoc=true; ls[i<0?(e.shiftKey?ls.length-1:0):(i+(e.shiftKey?ls.length-1:1))%ls.length].focus(); return; }
    if((e.key=='Enter'||e.key==' ')&&kbFoc&&helpEl&&helpEl.contains(document.activeElement)&&document.activeElement.dataset.live){ stopE(); if(e.repeat)return; const id=document.activeElement.dataset.live; document.activeElement.click(); if(helpOpen&&helpEl){ kbFoc=true; const nb=helpEl.querySelector('[data-live="'+id+'"]'); if(nb)nb.focus(); } return; }
    if((e.key=='h'||e.key=='H')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ stopE(); if(!e.repeat)closeHelp(); return; }
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ stopE(); closeHelp(); } else if(/^(Arrow|[wasdpWASDP]$)/.test(e.key)){ e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown',helpKey,true);
  const offL = A.loop(dt=>{ A.mood(() => ({danger: st=="play" && (mode=='r' ? rT<10 : lives==1), boss: false})); if(padT>0)padT-=dt; if(hopT>0)hopT-=dt; if(endT>0)endT-=dt; tick+=dt; const nowMs=performance.now(), rdt=Math.min(.1,Math.max(0,(nowMs-lastMs)/1000)); lastMs=nowMs;
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;p.t-=dt;}); parts=parts.filter(p=>p.t>0); flash=Math.max(0,flash-dt); if(shT>0)shT-=dt; if(overT>0)overT-=dt;
    for(let i=pops.length-1;i>=0;i--){ pops[i].life-=dt; if(pops[i].life<=0)pops.splice(i,1); }
    if (st=='play') { if (banner) { banner.t-=dt; if(banner.t<=0)banner=null; } if(!banner&&bq.length&&dazeT<=0){ const b=bq.shift(); say(b[0],b[1],b[2]); }
      // Apple Rush clock: it waits through the first READY and the READY after a pause, and runs on through a bump
      if (mode=='r') { if (freeT && readyT<=0) freeT=false; if (!freeT && !hold) { rT-=dt; const sc=Math.ceil(rT); if(sc!=lastSec){ lastSec=sc; if(sc<=5&&sc>0) A.tone(660,.05,'square',.04); } if (rT<=0) rFinish(); } if (st=='play' && hogs.length && readyT<=0 && !hold) hogWalk(dt); }
      if (st!='play') {}
      else if (dazeT>0) { dazeT-=dt; if (dazeT<=0) recover(); }
      else if (readyT>0) readyT-=dt; else if(!hold) { slowT=Math.max(0,slowT-dt); items.forEach(i=>{ if(i.ttl)i.age+=rdt; }); items=items.filter(i=>!i.ttl || i.age<i.ttl);
        acc+=dt; const stp=stepTime(); while (acc>=stp && st=='play' && dazeT<=0) { acc-=stp; step(); } } }
    draw(st=='play'&&readyT<=0&&dazeT<=0&&!hold ? Math.min(1,acc/stepTime()) : 1); });
  // a save that could not be read is handed back untouched until a new Snake game is played; Apple Rush is never a saved game
  const snapFn=()=> mode=='r' ? ((badSnap&&!played)?badSnap:null) : st=='dead' ? null : (st=='ready' && !resumed) ? ((badSnap&&!played)?badSnap:null) : {v:2, level, score, lives, eaten, ap, gd, mx};
  api.snap && api.snap(snapFn);
  // leaving the window or hiding the tab pauses a running game
  const onBlur=()=>{ pause(); }, onVis=()=>{ if(document.hidden) pause(); };
  window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis);
  A._dbg=A._dbg||{}; A._dbg.snake={ leave:()=>leaveRush(), later:(a2,b2,c2)=>later(a2,b2,c2), end:()=>endGame(), art:{bugAt}, gp:()=>({endT,XB,LADY_NEED,ladyOpen:ladyOpen(),ladyOn:ladyNow(),ladyNew,rLady,hopT,mp:mpNow(),med:MD.map(m=>medOf(m)),rMed,newMed,LB,MP_STAR,orch,pOpen:pOpen(),NEED_P,hOpen:hOpen(),NEED_H,HSTEP,rOpenMsg,hogs:hogs.map(o=>({x:o.x,y:o.y,dx:o.dx,dy:o.dy,f:o.f,c:o.c})),kbFoc,ob:obNow(),foc:(helpEl&&helpEl.contains(document.activeElement)&&document.activeElement.dataset.live)||'',st,level,score,lives,eaten,need:need(),snake:snake.map(s=>[s.x,s.y]),dir:{...dir},ql:q.length,items:items.map(i=>({t:i.type,x:i.x,y:i.y,age:i.age})),slowT,readyT,dazeT,overT,shT,resumed,helpOpen,HB,touch:TOUCH,rec:REC,recBad,skin:skNow(),newSk,ban:banner?banner.txt+'|'+banner.sub+'|'+(banner.top?'top':'bottom'):'',bq:bq.map(b=>b[0]),pops:pops.map(o=>o.txt),parts:parts.length,bad:!!badSnap,walls:walls.size,wrap:!!L.wrap,name:L.name,portals:portals.length,ap,gd,mx,whyEnd,hold,stepTime:stepTime(),mode,rT,rSc,rGd,rBumps,rNew,rSk,padT,helpPage,freeT,played,rOpen:rOpen(),showMB:showMB(),MB,PB,NEED_R,RT}),
    pause:()=>pause(), resume:()=>resume(), blur:()=>onBlur(), swap:m=>swap(m), mb:()=>mbPress(), snapNow:()=>snapFn(),
    help:pg=>openHelp(pg), start:()=>start(), step:()=>{ if(st=='play'&&dazeT<=0)step(); },
    set:o=>{ if(o.level!=null){ level=o.level; loadLevel(); } if(o.snake){ snake=o.snake.map(s=>({x:s[0],y:s[1]})); prev=snake.map(s=>({...s})); q=[]; acc=0; } if(o.dir)dir={x:o.dir[0],y:o.dir[1]}; if(o.items)items=o.items.map(i=>({x:i.x,y:i.y,type:i.t,ttl:ITEMS[i.t].ttl||0,age:i.age||0})); if(o.score!=null){ score=o.score; api.score(score); } if(o.lives!=null)lives=o.lives; if(o.eaten!=null)eaten=o.eaten; if(o.readyT!=null)readyT=o.readyT; if(o.overT!=null)overT=o.overT; if(o.dazeT!=null)dazeT=o.dazeT; if(o.slowT!=null)slowT=o.slowT; if(o.hold!=null)hold=!!o.hold; if(o.bs!=null)REC.bs=o.bs; if(o.rT!=null)rT=o.rT; if(o.rSc!=null)rSc=o.rSc; if(o.padT!=null)padT=o.padT; if(o.endT!=null)endT=o.endT; if(o.freeT!=null)freeT=!!o.freeT; if(o.rec)Object.assign(REC,o.rec); if(o.hogs)o.hogs.forEach((v,i)=>{ if(hogs[i]&&v){ Object.assign(hogs[i],{x:v[0],y:v[1],px:v[0],py:v[1],t:0,c:0}); if(v[2]!=null){ if(hogs[i].dx)hogs[i].dx=v[2]; else hogs[i].dy=v[2]; } } }); }, hogWalk:dt=>hogWalk(dt) };
  return ()=>{offK();offL();window.removeEventListener('keydown',helpKey,true);c.removeEventListener('pointerdown',pd);window.removeEventListener('blur',onBlur);document.removeEventListener('visibilitychange',onVis);closeHelp();saveRec();if(A._dbg)delete A._dbg.snake;};
}});

A.register('breakout', { mount(host, api){
  // 38t (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp='bk-wrap'; host.appendChild(wrap);
  const {c,g,w,h}=A.canvas(wrap), R=6, cols=10, bw=w/cols, BH=18; c.style.touchAction='none';
  const colors=['#D9628F','#D98A3A','#E0B84A','#A9C25A','#6FB3CF','#B79AD6','#8FCDBD','#E8A98C'];
  const PW={wide:{c:C.lime,t:'W'},multi:{c:C.sky,t:'M'},life:{c:C.pink,t:'+'},slow:{c:C.lavender,t:'S'},fire:{c:C.red,t:'F'},laser:{c:C.gold,t:'L'},bomb:{c:C.orange,t:'B'},catch:{c:C.mint,t:'C'}};
  let quizzing=false; const edu=ok=>{try{api.edu&&api.edu(ok);}catch(e){}};
  let bgB=null,boss=null,shots=[],shrinkT=0,phaseT=0,fireT=0,laserT=0,catchT=0,bombN=0,boltT=0,bolts=[],parts=[],rings=[],comboT=0,px,pw,balls,bricks,drops,score,lives,level,combo,state='ready',left=0,right=0,wideT,wideN=0,slowT,flash,banner;
  // ---- 38t (Games Polish, lap 1): drawn wall, paddle and power-ups, finger control, hit feel, records, paddles, How to play card ----
  const INK='#2B2A26', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), HB={x:w/2-72,y:h-128,w:144,h:36};
  const rr=(q,x,y,W,H,r)=>{ q.beginPath(); if(q.roundRect)q.roundRect(x,y,W,H,r); else q.rect(x,y,W,H); };
  // records live on this device only (like wl-2048-rec, wl-hockey-rec, wl-rhythm-rec, wl-bounce-rec). They only ever go up.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-breakout-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-breakout-rec',JSON.stringify(REC)); }catch(e){} };
  const up=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, inc=k=>{ REC[k]=rn(k)+1; };
  // ---- 41h (Games Polish, lap 2): pause and count-in, Picture Walls (own score, no tickets, never saved), the Pine paddle, a checked save ----
  let mode='c', wallRun=0, wallsAll=false, paused=false, cntT=0, badSnap=null, freshT=0, helpPage=0;
  // ---- 42z (Games Polish, lap 3): Brick Rush (90 s, own records, no tickets, never saved), medals, the Ember paddle, cracked bricks, outlined bosses, a hidden page pauses ----
  let rT=0, rBr=0, rMed=0, rNew=false, rTick=0;
  const RB={x:w/2-110,y:h-42,w:220,h:34}, RUSH_NEED=2, RUSH_T=90, RUSH_CAP=120, RMED=[20,40,70], rushOpen=()=>rn('bl')>=RUSH_NEED, medOf=n=>n>=RMED[2]?3:n>=RMED[1]?2:n>=RMED[0]?1:0;
  const MEDC=['#EDE9D8','#C98A4B','#C9CED2','#E0B84A'], MEDN=['No medal','Bronze','Silver','Gold'];
  const medal=(q,m,x,y,s)=>{ q.save(); q.translate(x,y); q.scale(s||1,s||1); q.fillStyle=INK; q.beginPath(); q.moveTo(-8.5,-16); q.lineTo(8.5,-16); q.lineTo(5.5,-2); q.lineTo(-5.5,-2); q.closePath(); q.fill(); q.fillStyle=m?'#D9503F':'#CFCABA'; q.beginPath(); q.moveTo(-6,-14); q.lineTo(6,-14); q.lineTo(3.6,-3); q.lineTo(-3.6,-3); q.closePath(); q.fill(); q.fillStyle='#FBF7EE'; q.fillRect(-1.2,-14,2.4,10);
    q.fillStyle=INK; q.beginPath(); q.arc(0,5,10.5,0,7); q.fill(); q.fillStyle=MEDC[m]; q.beginPath(); q.arc(0,5,8.4,0,7); q.fill(); q.fillStyle='rgba(255,255,255,.45)'; q.beginPath(); q.arc(-3,2,2.4,0,7); q.fill();
    if(m){ q.fillStyle=INK; q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?1.9:4.6; q.lineTo(Math.cos(a)*r,5.4+Math.sin(a)*r); } q.closePath(); q.fill(); } q.restore(); };
  const clockAt=(q,x,y,f,red)=>{ q.fillStyle=INK; q.fillRect(x-2.5,y-12,5,5); q.beginPath(); q.arc(x,y,8.6,0,7); q.fill(); q.fillStyle=red?'#F2B8AC':'#FBF7EE'; q.beginPath(); q.arc(x,y,6.4,0,7); q.fill(); q.fillStyle=red?'#D9503F':'#E0B84A'; q.beginPath(); q.moveTo(x,y); q.arc(x,y,6.4,-Math.PI/2,-Math.PI/2+Math.max(0,Math.min(1,f))*Math.PI*2); q.closePath(); q.fill(); q.fillStyle=INK; q.beginPath(); q.arc(x,y,1.3,0,7); q.fill(); };
  const WB={x:w/2-110,y:h-84,w:220,h:36}, PB={x:w/2-16,y:4,w:32,h:24}, WALL_NEED=3;
  const WCOL={g:'#7FA65A',G:'#4F7D4A',b:'#9A6A3A',r:'#D9503F',w:'#FBF7EE',y:'#E0B84A',o:'#D98A3A',s:'#6FB3CF',k:'#8E949A',K:'#6B7177',T:'#D9503F','*':'#E0B84A'};
  const WALLS=[['Pine',['....GG....','...GggG...','..GggggG..','...GggG...','..GggggG..','.GggggggG.','....bb....','....bb....']],['Mushroom',['...rrrr...','..rwrrwr..','.rrrrrrrr.','.rwrrrrwr.','.rrrrrrrr.','...wwww...','...wwww...','..kwwwwk..']],['Campfire',['....o.....','...oyo....','...oyyo...','..oyyyyo..','..oyTTyo..','...oyyo...','.bbbbbbbb.','kk.bbbb.kk']],['Tent',['....**....','....oo....','...oooo...','..ooKKoo..','.oooKKooo.','ooooKKoooo','gggggggggg']],['Fish',['..ssss...s','.ssssss.ss','swsssssss.','sssssssss.','.ssssss.ss','..ssss...s']],['Mountain',['....ww....','...wwww...','..kwwwwk..','..kkkkkk..','.kkkkkkkk.','kkkkTTkkkk','GgGgGgGgGg']],['Star',['....yy....','....yy....','yyyy**yyyy','.yyyyyyyy.','..yyyyyy..','..yyyyyy..','.yyy..yyy.','.yy....yy.']],['Stone Keep',['K.K.KK.K.K','KKKKKKKKKK','KkkkkkkkkK','Kkk*TT*kkK','KkkbbbbkkK','KkkbbbbkkK']]];
  const WALL_ALL=(1<<WALLS.length)-1, wallsOpen=()=>rn('bl')>=WALL_NEED, wallDone=i=>!!(rn('wc')&(1<<i)), skOpen=e=>e.rush?rn('rm')>=e.rush:e.walls?(rn('wc')&WALL_ALL)==WALL_ALL:rn('bl')>=e.need;
  const inB=(B,x,y)=>x>=B.x&&x<=B.x+B.w&&y>=B.y&&y<=B.y+B.h, wbShown=()=>state=='dead'||(state=='ready'&&!resumed), rbShown=()=>wbShown()&&mode=='c';
  const wallAt=(q,i,x,y,cw,ch,S)=>{ (S||WALLS)[i][1].forEach((row,r)=>{ for(let k=0;k<cols;k++){ const cc=WCOL[row[k]]; if(!cc)continue; q.fillStyle=INK; q.fillRect(x+k*cw-.6,y+r*ch-.6,cw+1.2,ch+1.2); q.fillStyle=cc; q.fillRect(x+k*cw+.6,y+r*ch+.6,cw-1.2,ch-1.2); } }); };
  const SK=[{k:'plain',n:'Plain',need:0},{k:'log',n:'Log',need:3},{k:'stone',n:'Mossy Stone',need:6},{k:'gold',n:'Gold Star',need:11},{k:'pine',n:'Pine',need:0,walls:1},{k:'ember',n:'Ember',need:0,rush:2}];   // paddles, earned by the highest level you have reached
  const skNow=()=>{ const e=SK.find(q=>q.k==REC.sk); return e&&skOpen(e)?e.k:'plain'; };
  let skin=skNow(), helpOpen=false, helpEl=null, overT=0, pops=[], trail=[], padT=0, shT=0, newSk='', runBricks=0, runPw=0, runBoss=0;
  // ---- 45a (Games Polish, lap 4): a ball choice (looks only, earned by playing), H opens the card, Tab walks it, lives pops, outlined crowns ----
  const WALLS2=[['Acorn',['....bb....','..bbbbbb..','.bbbbbbbb.','..oooooo..','.oooooooo.','.oooooooo.','..oooooo..','....oo....']],['Canoe',['r........r','rr......rr','.rrrrrrrr.','..rrrrrr..','ssssssssss','s.ss.ss.ss']],['Moon',['...yyy...*','..yyy.....','.yyy....w.','.yyy......','.yyy..w...','..yyy.....','...yyy..w.']],['Owl',['.bb....bb.','.bbbbbbbb.','.bwwbbwwb.','.bwKbbKwb.','.bbbyybbb.','.bbbbbbbb.','..bbbbbb..','...o..o...']],['Flower',['..rr..rr..','.rrrrrrrr.','.rrryyrrr.','..rryyrr..','.rrrrrrrr.','....gg....','.gg.gg.gg.','..gggggg..']],['Lantern',['....kk....','...kkkk...','..KyyyyK..','..KyTTyK..','..KyyyyK..','..KyyyyK..','...kkkk...']],['Cabin',['....rr....','...rrrr...','..rrrrrr..','.rrrrrrrr.','.bbbbbbbb.','.bwwbbKKb.','.bwwbbKKb.','.bbbbbKKb.']],['Snowflake',['w...ww...w','.w..ww..w.','..w.ww.w..','wwww**wwww','wwww**wwww','..w.ww.w..','.w..ww..w.','w...ww...w']]];   /* 45a: Camp Walls, a second set of eight hand-made walls with its own records */
  const WALLS3=[['Boot',['...bbb....','...bbb....','...byb....','...bbb....','...bbbbb..','..bbbbbbb.','..KKKKKKK.']],['Compass',['...kkkk...','..kwwwwk..','.kwwrwwwk.','.kwwr*wwk.','.kwwwswwk.','..kwwwwk..','...kkkk...']],['Stone Bridge',['..kkkkkk..','.kkkkkkkk.','kkk....kkk','kk......kk','kk......kk','ssssssssss']],['Backpack',['...kkkk...','..rrrrrr..','.rrrrrrrr.','.rryyyyrr.','.rryTTyrr.','.rryyyyrr.','.rrrrrrrr.','..rrrrrr..']],['Paw Print',['.bb.bb.bb.','.bb.bb.bb.','...bbbb...','..bbbbbb..','.bbbbbbbb.','.bbb**bbb.','..bbbbbb..']],['Kettle',['....kk....','..kkkkkk..','.kkkkkkkkk','.kkkkkkkk.','..kkkkkk..','..oyyyyo..','...oyyo...']],['Signpost',['....bb....','.yyyyyyyy.','.yyyyyyyyy','....bb....','yyyyyyyy..','.yyyyyyy..','....bb....','ggggbbgggg']],['Sunrise',['....yy....','y..yyyy..y','.y.y**y.y.','..yyyyyy..','oooooooooo','GgGgGgGgGg','kkkkkkkkkk']]];   /* 46n: Trail Walls, a third set of eight hand-made walls with its own records (`we`, `ws3`, `wb3`), open once 4 Camp Walls have ever been cleared */
  let wset=0, hSet=0, reSet=false; const CAMP_NEED=4, campOpen=()=>pc(rn('wc'))>=CAMP_NEED, TRAIL_NEED=4, trailOpen=()=>campOpen()&&pc(rn('wd'))>=TRAIL_NEED, setOf=q=>q==2&&trailOpen()?2:q>=1&&campOpen()?1:0, WSETS=[WALLS,WALLS2,WALLS3], WSET=()=>WSETS[wset]||WALLS, WK=(k,st)=>{ const q=st==null?wset:st; return q==2?({wc:'we',ws:'ws3',wb:'wb3'})[k]:q?({wc:'wd',ws:'ws2',wb:'wb2'})[k]:k; }, SETN=['Picture Walls','Camp Walls','Trail Walls'];
  const pc=n=>{ let q=0; for(let i=0;i<WALLS.length;i++) if(n&(1<<i))q++; return q; }, BALL_BR=500, BALL_BO=3, BALL_WC=4;
  const BL=[{k:'plain',n:'Plain',how:'Yours from the start',ok:()=>true},{k:'acorn',n:'Acorn',how:BALL_BR+' bricks in all',ok:()=>rn('br')>=BALL_BR},{k:'snow',n:'Snowball',how:'Beat '+BALL_BO+' bosses',ok:()=>rn('bo')>=BALL_BO},{k:'berry',n:'Berry',how:'Clear '+BALL_WC+' Picture Walls',ok:()=>pc(rn('wc'))>=BALL_WC},{k:'star',n:'Gold Star',how:'Gold medal in Brick Rush',ok:()=>rn('rm')>=3},{k:'lamp',n:'Lantern',how:'Clear all 8 Camp Walls',ok:()=>(rn('wd')&WALL_ALL)==WALL_ALL},{k:'compass',n:'Compass',how:'Clear all 8 Trail Walls',ok:()=>(rn('we')&WALL_ALL)==WALL_ALL}];
  const BALC={plain:'#FBF7EE',acorn:'#C98A4B',snow:'#EAF3F6',berry:'#D9628F',star:'#E0B84A',lamp:'#F6D45A',compass:'#F6E3A1'}, blNow=()=>{ const e=BL.find(q=>q.k==REC.bk); return e&&e.ok()?e.k:'plain'; };
  let ball=blNow(), newBl='', blHad=BL.map(e=>e.ok());
  const ballNews=()=>{ BL.forEach((e,i)=>{ if(!blHad[i]&&e.ok()){ blHad[i]=true; REC.bk=e.k; ball=e.k; newBl=e.n; pops.push({x:w/2,y:h/2-6,txt:'NEW BALL: '+e.n.toUpperCase(),c:'#F6D45A',t:1.8}); saveRec(); } }); };
  // ---- 46n (Games Polish, lap 5): medals in six places (read from the records players already have, no new record), a Medals page, the Dawn sky for 6 medal points, W and B keys, a trail in the ball's colour ----
  const MD=[{k:'l',n:'High Level',lab:'Best level',lim:[3,6,11],v:()=>rn('bl')},{k:'c',n:'Big Combo',lab:'Best combo',lim:[10,30,75],v:()=>rn('bc')},{k:'k',n:'Brick Breaker',lab:'Bricks in all',lim:[300,1500,5000],v:()=>rn('br')},{k:'b',n:'Boss Beater',lab:'Bosses beaten',lim:[1,3,6],v:()=>rn('bo')},{k:'w',n:'Wall Painter',lab:'Walls cleared, all three sets',lim:[4,8,16],v:()=>pc(rn('wc'))+pc(rn('wd'))+pc(rn('we'))},{k:'r',n:'Brick Rush',lab:'Most bricks in a rush',lim:RMED,rm:1,v:()=>rn('rk')}];
  const mdOf=e=>{ if(recBad)return 0; if(e.rm)return Math.min(3,rn('rm')); const v=e.v(); return v>=e.lim[2]?3:v>=e.lim[1]?2:v>=e.lim[0]?1:0; }, mPts=()=>MD.reduce((q,e)=>q+mdOf(e),0), SKY_NEED=6, skyOpen=()=>mPts()>=SKY_NEED, skyNow=()=>REC.sky===1&&skyOpen();
  let md0=MD.map(mdOf), skyHad=skyOpen(), skyOn=skyNow(), newMd=0, newMdN='', skyNew=false, bgD=null;
  // medals already earned by old records are never announced (md0 is filled at mount); the sky is put on the first time it opens
  const medCheck=()=>{ let got=false; MD.forEach((e,i)=>{ const m=mdOf(e); if(m<=md0[i])return; md0[i]=m; got=true; if(m>=newMd){ newMd=m; newMdN=e.n; } pops.push({x:w/2,y:h/2+14,txt:MEDN[m].toUpperCase()+' MEDAL: '+e.n.toUpperCase(),c:m==1?'#E8A66B':m==2?'#E6EAEC':'#F6D45A',t:2}); try{ A.tone(660,.09,'triangle',.05); setTimeout(()=>{ try{ A.tone(880+m*110,.14,'triangle',.05); }catch(x){} },110); }catch(x){} });
    if(got&&!skyHad&&skyOpen()){ skyHad=true; if(REC.sky==null){ REC.sky=1; skyNew=true; pops.push({x:w/2,y:h/2-54,txt:'NEW LOOK: DAWN SKY',c:'#F6D45A',t:2.2}); } skyOn=skyNow(); } if(got)saveRec(); };
  // ---- 48r (Games Polish, lap 6): End this run on a paused wall run or rush (asks twice), start a wall run at any wall you have reached (practice: walls count, the score does not), the Compass ball for all 8 Trail Walls, medal points on the start screen, a ring when a power-up is caught ----
  let sureT=0, wallFrom=1; const LB={x:w/2-110,y:h-84,w:220,h:36}, sideP=()=>state=='ready'&&resumed&&paused&&mode!='c';
  const canFrom=(st,i)=>i>=0&&i<WALLS.length&&(i==0||!!(rn(WK('wc',st))&(1<<(i-1))));
  const endSide=()=>{ if(!sideP()||helpOpen||quizzing)return false; if(sureT<=0){ sureT=3; return false; } sureT=0; paused=false; left=right=0; if(mode=='r')endRush(); else { state='dead'; try{ A.sfx('over'); }catch(e){} endWalls(); } return true; };
  const ridges=(x,W,H,rnd,cols)=>{ const k=H/480; for(const [base,col,st] of[[H-62*k,cols[0],34*k],[H-30*k,cols[1],26*k]]){ x.fillStyle=col; x.beginPath(); x.moveTo(0,H); x.lineTo(0,base); for(let p0=0;p0<W+st;p0+=st){ const th=(22+rnd()*34)*k; x.lineTo(p0+st*.18,base); x.lineTo(p0+st*.5,base-th); x.lineTo(p0+st*.82,base); } x.lineTo(W,H); x.closePath(); x.fill(); } };
  const dawnAt=(x,W,H)=>{ const k=H/480, gr=x.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#2E3350'); gr.addColorStop(.42,'#5B4566'); gr.addColorStop(.7,'#A65F5C'); gr.addColorStop(.86,'#D98A3A'); gr.addColorStop(1,'#E0B84A'); x.fillStyle=gr; x.fillRect(0,0,W,H);
    let sd=11; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
    for(let i=0;i<18;i++){ x.fillStyle='rgba(251,247,238,'+(.1+rnd()*.22)+')'; x.beginPath(); x.arc(rnd()*W,rnd()*H*.34,(.7+rnd()*.8)*k,0,7); x.fill(); }
    x.fillStyle='rgba(232,169,140,.3)'; for(const [cx,cy,cw] of[[.2,.47,.3],[.62,.4,.24],[.86,.55,.2],[.36,.6,.2]]){ rr(x,(cx-cw/2)*W,cy*H,cw*W,7*k,3.5*k); x.fill(); rr(x,(cx-cw/3)*W,cy*H-5*k,cw*W*.5,7*k,3.5*k); x.fill(); }
    const sx=W*.68, sy=H-70*k; x.fillStyle='rgba(246,212,90,.22)'; x.beginPath(); x.arc(sx,sy,78*k,0,7); x.fill(); x.fillStyle=INK; x.beginPath(); x.arc(sx,sy,49*k,0,7); x.fill(); x.fillStyle='#F6D45A'; x.beginPath(); x.arc(sx,sy,46*k,0,7); x.fill(); x.fillStyle='#FBE9A6'; x.beginPath(); x.arc(sx-9*k,sy-12*k,24*k,0,7); x.fill();
    x.strokeStyle=INK; x.lineWidth=2.2*k; x.lineCap='round'; x.lineJoin='round'; for(const [bx,by,bs] of[[.22,.66,1],[.3,.62,.75],[.16,.61,.6]]){ x.beginPath(); x.moveTo(bx*W-8*k*bs,by*H-3*k*bs); x.quadraticCurveTo(bx*W-4*k*bs,by*H-7*k*bs,bx*W,by*H); x.quadraticCurveTo(bx*W+4*k*bs,by*H-7*k*bs,bx*W+8*k*bs,by*H-3*k*bs); x.stroke(); }
    ridges(x,W,H,rnd,['#3A3148','#251F30']); };
  const dawn=()=>{ if(!bgD){ bgD=document.createElement('canvas'); bgD.width=w; bgD.height=h; dawnAt(bgD.getContext('2d'),w,h); } return bgD; };
  const news=()=>(newMd?['New: the '+MEDN[newMd]+' medal: '+newMdN]:[]).concat(skyNew?['New look: the Dawn sky (see Medals)']:[],newSk?['New paddle: '+newSk]:[],newBl?['New ball: '+newBl]:[]);
  const ballAt=(q,x,y,k,bc,s)=>{ const dot=(dx,dy,r)=>{ q.beginPath(); q.arc(dx,dy,r,0,7); q.fill(); }; q.save(); q.translate(x,y); q.scale(s||1,s||1); q.fillStyle=INK; dot(0,0,R+1.8); q.fillStyle=bc||BALC[k]||BALC.plain; dot(0,0,R);
    if(k=='acorn'){ q.fillStyle='#7A4E2A'; q.beginPath(); q.arc(0,-.4,R,Math.PI,0); q.closePath(); q.fill(); q.fillStyle=INK; q.fillRect(-R,-.9,R*2,1.1); q.fillRect(-.9,-R-2.8,1.8,2.8); }
    else if(k=='snow'){ q.fillStyle='#9CC3D4'; dot(2,2.3,1.5); dot(-2.5,2.6,1); dot(2.7,-1.9,.9); }
    else if(k=='berry'){ q.fillStyle=INK; q.beginPath(); q.ellipse(1.8,-R+.4,4.2,2.4,-.5,0,7); q.fill(); q.fillStyle='#7FA65A'; q.beginPath(); q.ellipse(1.8,-R+.4,3.1,1.4,-.5,0,7); q.fill(); q.fillStyle='#8E2F58'; dot(-1.8,1.8,.9); dot(2,2.6,.9); dot(.6,-.6,.9); }
    else if(k=='star'){ q.fillStyle='#FBF7EE'; q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r2=i%2?1.7:4.3; q.lineTo(Math.cos(a)*r2,.4+Math.sin(a)*r2); } q.closePath(); q.fill(); }
    else if(k=='lamp'){ q.fillStyle='#FBF7EE'; dot(0,.3,2.6); q.fillStyle=INK; q.fillRect(-4.4,-4.3,8.8,1.5); q.fillRect(-4.4,3.1,8.8,1.5); q.fillRect(-.7,-3,1.4,6.4); q.strokeStyle=INK; q.lineWidth=1.3; q.beginPath(); q.arc(0,-R-.6,2.2,Math.PI,0); q.stroke(); }
    else if(k=='compass'){ q.strokeStyle=INK; q.lineWidth=.9; q.beginPath(); q.arc(0,0,R-1.5,0,7); q.stroke(); q.save(); q.rotate(.55); q.fillStyle=INK; q.beginPath(); q.moveTo(0,-5.2); q.lineTo(2.5,0); q.lineTo(0,5.2); q.lineTo(-2.5,0); q.closePath(); q.fill(); q.fillStyle='#D9503F'; q.beginPath(); q.moveTo(0,-4.1); q.lineTo(1.5,-.2); q.lineTo(-1.5,-.2); q.closePath(); q.fill(); q.fillStyle='#FBF7EE'; q.beginPath(); q.moveTo(0,4.1); q.lineTo(1.5,.2); q.lineTo(-1.5,.2); q.closePath(); q.fill(); q.restore(); }   /* 48r */
    q.fillStyle='rgba(255,255,255,.75)'; dot(-2.2,-2.2,k=='star'||k=='acorn'||k=='lamp'?1.2:k=='compass'?.9:1.8); q.restore(); };
  const PWN={wide:['Wide','Wider paddle, 12 s'],multi:['Multiball','Two more balls'],life:['Extra life','One more life'],slow:['Slow','Slower ball, 10 s'],fire:['Fireball','Burns through bricks'],laser:['Lasers','Paddle shoots, 10 s'],bomb:['Bomb','Next hit explodes'],catch:['Magnet','Ball sticks, launch again']};
  const PWC={wide:'#A9C25A',multi:'#6FB3CF',life:'#D9628F',slow:'#B79AD6',fire:'#D9503F',laser:'#E0B84A',bomb:'#D98A3A',catch:'#8FCDBD'};
  const pop=(x,y,txt,col)=>{ pops.push({x:Math.max(30,Math.min(w-30,x)),y,txt,c:col||'#FBF7EE',t:.8}); if(pops.length>24)pops.shift(); };
  const pwAt=(q,k,x,y,s)=>{ q.save(); q.translate(x,y); q.scale(s||1,s||1); q.fillStyle=INK; rr(q,-16,-10,32,20,10); q.fill(); q.fillStyle=PWC[k]; rr(q,-14,-8,28,16,8); q.fill(); q.fillStyle='rgba(255,255,255,.35)'; rr(q,-10,-6.5,20,3,1.5); q.fill();
    q.fillStyle=INK; q.strokeStyle=INK; q.lineWidth=2; q.lineCap='round'; q.lineJoin='round'; q.beginPath();
    if(k=='wide'){ q.moveTo(-8,1); q.lineTo(8,1); q.moveTo(-5,-2.5); q.lineTo(-8.5,1); q.lineTo(-5,4.5); q.moveTo(5,-2.5); q.lineTo(8.5,1); q.lineTo(5,4.5); q.stroke(); }
    else if(k=='multi'){ q.arc(-6,3,2.6,0,7); q.moveTo(2.6,-2); q.arc(0,-2,2.6,0,7); q.moveTo(8.6,3); q.arc(6,3,2.6,0,7); q.fill(); }
    else if(k=='life'){ q.moveTo(0,5.5); q.bezierCurveTo(-9,-1,-4.5,-6.5,0,-2); q.bezierCurveTo(4.5,-6.5,9,-1,0,5.5); q.fill(); }
    else if(k=='slow'){ q.moveTo(-4.5,-4.5); q.lineTo(4.5,-4.5); q.lineTo(-4.5,5.5); q.lineTo(4.5,5.5); q.closePath(); q.stroke(); }
    else if(k=='fire'){ q.moveTo(0,-6); q.bezierCurveTo(6,-1,5.5,6,0,6); q.bezierCurveTo(-5.5,6,-5,1,-2,-1); q.bezierCurveTo(-1,1,0,-2,0,-6); q.fill(); }
    else if(k=='laser'){ q.moveTo(-5,5); q.lineTo(-5,-3); q.moveTo(5,5); q.lineTo(5,-3); q.stroke(); q.beginPath(); q.moveTo(-8,-2); q.lineTo(-5,-6.5); q.lineTo(-2,-2); q.moveTo(2,-2); q.lineTo(5,-6.5); q.lineTo(8,-2); q.fill(); }
    else if(k=='bomb'){ q.arc(-1,2,4.6,0,7); q.fill(); q.beginPath(); q.moveTo(2,-2); q.lineTo(5,-5); q.stroke(); q.beginPath(); q.arc(6.5,-5.5,1.6,0,7); q.fill(); }
    else { q.lineWidth=3.4; q.arc(0,-.5,4.6,0,Math.PI); q.moveTo(-4.6,-.5); q.lineTo(-4.6,-5); q.moveTo(4.6,-.5); q.lineTo(4.6,-5); q.stroke(); }
    q.restore(); };
  const brickAt=(q,k,X,Y)=>{ const col=k.tnt?'#D9503F':k.col||colors[k.r%colors.length], x=(X==null?k.x:X)+2, y=Y==null?k.y:Y, W=bw-4;
    q.fillStyle=INK; rr(q,x-1,y-1,W+2,BH+2,5); q.fill(); q.globalAlpha=k.max>1?.5+.5*(k.hp/k.max):1; q.fillStyle=col; rr(q,x+1,y+1,W-2,BH-2,3.5); q.fill(); q.globalAlpha=1;
    q.fillStyle='rgba(255,255,255,.34)'; q.fillRect(x+4,y+3,W-8,2.5); q.fillStyle='rgba(0,0,0,.2)'; q.fillRect(x+3,y+BH-5,W-6,2.5);
    if(k.max>1&&k.hp<k.max){ q.strokeStyle=INK; q.lineWidth=1.4; q.lineJoin='round'; q.lineCap='round'; q.beginPath(); q.moveTo(x+W*.3,y+1.5); q.lineTo(x+W*.38,y+6); q.lineTo(x+W*.27,y+10); if(k.hp/k.max<=.5){ q.lineTo(x+W*.33,y+BH-1.5); q.moveTo(x+W*.75,y+BH-1.5); q.lineTo(x+W*.68,y+11); q.lineTo(x+W*.79,y+7); } q.stroke(); }   /* 42z: a hit brick cracks */
    if(k.ht&&!A.lowFx&&performance.now()-k.ht<90){ q.fillStyle='rgba(255,255,255,.55)'; rr(q,x+1,y+1,W-2,BH-2,3.5); q.fill(); }
    if(k.gold){ q.strokeStyle='#F6D45A'; q.lineWidth=2.5; rr(q,x+2.5,y+2.5,W-5,BH-5,3); q.stroke(); }
    if(k.max>1){ q.fillStyle=INK; q.font='700 11px '+A.font; q.textAlign='center'; A.FT(q,k.hp,x+W/2,y+13); } else if(k.tnt){ q.fillStyle='#fff'; q.font='700 10px '+A.font; q.textAlign='center'; A.FT(q,'TNT',x+W/2,y+13); } };
  const padAt=(q,cx,y,W,sk,wide)=>{ const x=cx-W/2; q.fillStyle=INK; rr(q,x-2,y-2,W+4,14,7); q.fill();
    q.fillStyle=sk=='log'?'#9A6A3A':sk=='stone'?'#8E949A':sk=='gold'?'#E0B84A':sk=='pine'?'#4F7D4A':sk=='ember'?'#D9503F':'#3FA66B'; rr(q,x,y,W,10,5); q.fill(); q.fillStyle='rgba(255,255,255,.3)'; rr(q,x+5,y+1.5,W-10,2.5,1.2); q.fill();
    if(sk=='log'){ q.strokeStyle='#6E4622'; q.lineWidth=1.3; q.beginPath(); for(let i=14;i<W-12;i+=13){ q.moveTo(x+i,y+6); q.lineTo(x+i+6,y+6); } q.stroke(); q.fillStyle='#E2C592'; for(const ex of[x+5,x+W-5]){ q.beginPath(); q.arc(ex,y+5,3.4,0,7); q.fill(); } q.strokeStyle='#6E4622'; q.lineWidth=1; for(const ex of[x+5,x+W-5]){ q.beginPath(); q.arc(ex,y+5,1.5,0,7); q.stroke(); } }
    else if(sk=='stone'){ q.fillStyle='#7FA65A'; for(let i=8;i<W-8;i+=17){ q.beginPath(); q.arc(x+i,y+1.5,4,Math.PI,0); q.fill(); } q.fillStyle='#6B7177'; for(let i=16;i<W-6;i+=19)q.fillRect(x+i,y+6,3,2); }
    else if(sk=='gold'){ q.fillStyle='#FBF7EE'; q.strokeStyle=INK; q.lineWidth=1.2; q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?2.4:5.4; q.lineTo(cx+Math.cos(a)*r,y+5+Math.sin(a)*r); } q.closePath(); q.fill(); q.stroke(); }
    else if(sk=='pine'){ q.fillStyle='#A9C25A'; for(let i=10;i<W-9;i+=13){ q.beginPath(); q.moveTo(x+i,y+8.5); q.lineTo(x+i+4,y+2); q.lineTo(x+i+8,y+8.5); q.closePath(); q.fill(); } }
    else if(sk=='ember'){ q.fillStyle='#F6D45A'; for(let i=9;i<W-9;i+=12){ q.beginPath(); q.moveTo(x+i,y+9); q.quadraticCurveTo(x+i+.5,y+4.5,x+i+4,y+1.5); q.quadraticCurveTo(x+i+7.5,y+4.5,x+i+8,y+9); q.closePath(); q.fill(); } }
    if(wide){ q.fillStyle='#D5F367'; rr(q,x,y,7,10,5); q.fill(); rr(q,x+W-7,y,7,10,5); q.fill(); } };
  // the hooks the old rule lines call: they only count, draw and make sound
  const onKill=(k,pts)=>{ runBricks++; if(mode=='r')rBr++; inc('br'); if(pops.length<24)pop(k.x+bw/2,k.y+4,'+'+A.fmt(pts)); ballNews(); };
  const onPad=(b,off)=>{ padT=.12; try{ A.tone(300+Math.abs(off)*160,.05,'triangle',.04); }catch(e){} if(!A.lowFx)for(let i=0;i<4;i++)parts.push({x:b.x,y:h-30,vx:(Math.random()-.5)*160,vy:-60-Math.random()*90,t:.3,c:'#FBF7EE'}); };
  const onGot=d=>{ runPw++; inc('pw'); if(!A.lowFx)rings.push({x:d.x,y:h-24,R:30,t:.3,c:PWC[d.k]}); if(d.k=='slow')pop(px,h-52,'SLOW',PWC.slow); if(d.k=='life')pop(px,h-52,mode=='r'?'+5 SECONDS':'+1 LIFE',PWC.life); if(d.k=='multi')pop(px,h-52,'MULTIBALL',PWC.multi); };
  const onBoss=()=>{ runBoss++; inc('bo'); ballNews(); saveRec(); if(!A.lowFx)shT=.35; };
  const onLost=()=>{ if(!A.lowFx)shT=.25; trail=[]; };
  const onLevel=()=>{ const pb=rn('bl'); let got=null; up('bl',level); for(const e of SK) if(e.need&&level>=e.need&&pb<e.need)got=e; if(got){ REC.sk=got.k; skin=got.k; newSk=got.n; if(banner)banner.sub=(banner.sub?banner.sub+' · ':'')+'NEW PADDLE: '+got.n.toUpperCase(); banner.t=3; } saveRec(); };
  const endRun=()=>{ overT=.7; inc('g'); up('bs',score); up('bl',level); saveRec(); };
  const fx=dt=>{ medCheck(); sureT=Math.max(0,sureT-dt); overT=Math.max(0,overT-dt); padT=Math.max(0,padT-dt); shT=Math.max(0,shT-dt); pops.forEach(q=>{ q.t-=dt; q.y-=34*dt; }); pops=pops.filter(q=>q.t>0);
    if(state=='play')cntT=Math.max(0,cntT-dt); if(badSnap&&state=='play'&&mode=='c'&&!quizzing){ freshT+=dt; if(freshT>1)badSnap=null; }
    if(state=='play'&&!quizzing&&cntT<=0){ if(mode=='c')up('bc',combo); if(!A.lowFx){ for(const b of balls) if(!b.stuck)trail.push({x:b.x,y:b.y,t:.22}); if(trail.length>90)trail.splice(0,trail.length-90); } } trail.forEach(q=>q.t-=dt); trail=trail.filter(q=>q.t>0); };
  const overlay=(big,lines,col)=>{ g.fillStyle='rgba(1,62,48,.86)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.fillStyle=col||'#D5F367'; g.font='700 34px '+A.font; const y0=h/2-70-lines.length*11; A.FT(g,big,w/2,y0);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s,i)=>A.FT(g,s,w/2,y0+34+i*23,w-24));
    g.fillStyle=INK; rr(g,HB.x-2.5,HB.y-2.5,HB.w+5,HB.h+5,20); g.fill(); g.fillStyle='#FBF7EE'; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,TOUCH?'How to play':'How to play (H)',w/2,HB.y+23);
    if(sideP()){ const arm=sureT>0; g.fillStyle=INK; rr(g,LB.x-2.5,LB.y-2.5,LB.w+5,LB.h+5,20); g.fill(); g.fillStyle=arm?'#F6D45A':'#EDE9D8'; rr(g,LB.x,LB.y,LB.w,LB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,arm?(TOUCH?'Tap again to end it':'Press again to end it'):'End this run'+(TOUCH?'':' (L)'),w/2,LB.y+23,LB.w-14); }   /* 48r */
    if(wbShown()){ const open=wallsOpen()||mode!='c'; g.globalAlpha=open?1:.6; g.fillStyle=INK; rr(g,WB.x-2.5,WB.y-2.5,WB.w+5,WB.h+5,20); g.fill(); g.fillStyle=open?'#F6E3A1':'#EDE9D8'; rr(g,WB.x,WB.y,WB.w,WB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 '+(open?15:12.5)+'px '+A.font; A.FT(g,(mode!='c'?'Back to Breakout':open?SETN[pickSet()]:'Picture Walls: reach level '+WALL_NEED)+(TOUCH||(!open&&mode=='c')?'':' (W)'),w/2,WB.y+23,WB.w-14); g.globalAlpha=1; }
    if(rbShown()){ const open=rushOpen(); g.globalAlpha=open?1:.6; g.fillStyle=INK; rr(g,RB.x-2.5,RB.y-2.5,RB.w+5,RB.h+5,20); g.fill(); g.fillStyle=open?'#F2B8AC':'#EDE9D8'; rr(g,RB.x,RB.y,RB.w,RB.h,17); g.fill(); if(open)clockAt(g,RB.x+(TOUCH?50:38),RB.y+18,.75,false); g.fillStyle='#015640'; g.font='700 '+(open?15:12.5)+'px '+A.font; A.FT(g,open?'Brick Rush'+(TOUCH?'':' (B)'):'Brick Rush: reach level '+RUSH_NEED,w/2+(open?8:0),RB.y+22,RB.w-14); g.globalAlpha=1; } };
  const pickSet=()=>setOf(rn('wp'));
  const closeHelp=()=>{ if(!helpOpen)return; helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=pg=>{ if(helpOpen||state=='play'||quizzing)return; helpOpen=true; helpPage=pg==1?1:pg==2?2:pg==3?3:pg==4?4:0; if(helpPage==1&&!reSet)hSet=mode=='w'?wset:pickSet(); reSet=false; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    const pic=(W,H,fn)=>{ const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; cv.style.cssText='width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q=cv.getContext('2d'); q.scale(2,2); fn(q); return cv; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='bk-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:466px;max-height:476px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>e.stopPropagation(); helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:12px;line-height:1.22;margin:0 0 2px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const head=s=>card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:3px 0 2px',s));
    { const tabs=mk('div','display:flex;gap:4px;margin:0 0 4px'); ['How to play','Picture Walls','Brick Rush','Balls','Medals'].forEach((t,i)=>{ const bt=mk('button','flex:1 1 auto;white-space:nowrap;border:2px solid '+INK+';border-radius:999px;padding:2px 4px;font-family:'+A.font+';font-weight:700;font-size:12px;cursor:pointer;color:'+(helpPage==i?'#fff':'#015640')+';background:'+(helpPage==i?'#015640':'#EDE9D8'),t); bt.dataset.gp='bk-tab'+i; bt.dataset.live='1'; bt.onclick=ev=>{ if(helpPage!=i){ closeHelp(); openHelp(i); if(ev&&ev.detail===0){ const nb=helpEl&&helpEl.querySelector('[data-gp=bk-tab'+i+']'); if(nb)nb.focus(); } } }; tabs.appendChild(bt); }); card.appendChild(tabs); }
    const okBtn=()=>{ const ok=mk('button','display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='bk-ok'; ok.dataset.live='1'; ok.onclick=closeHelp; card.appendChild(ok); helpEl.appendChild(card); helpEl.appendChild(mk('style','','[data-gp=bk-card] button:focus-visible{outline:3px solid #D9503F;outline-offset:1px}')); wrap.appendChild(helpEl); };   /* 45a: the ring's style sits after the card, so firstChild is still the card */
    const big=(hd,tx)=>{ const d=mk('div','font-size:12.5px;line-height:1.3;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    if(helpPage==4){   /* 46n: the Medals page */
      big('Medals.','Bronze, silver and gold in six places. They are worked out from the records you already have, so your old games count. Medals give no tickets.');
      if(recBad){ const bd=mk('div','font-size:12.5px;font-weight:700;margin:6px 0','Your records on this device could not be read, so no medals are shown and nothing is changed.'); bd.dataset.gp='bk-mbad'; card.appendChild(bd); }
      const ml=mk('div','display:grid;gap:3px;margin:4px 0'); ml.dataset.gp='bk-mlist';
      MD.forEach(e=>{ const m=mdOf(e), v=e.v(), d=mk('div','display:grid;grid-template-columns:34px 1fr auto;gap:7px;align-items:center;background:'+(m?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:1px 6px'); d.dataset.md=e.k; d.dataset.m=String(m); d.dataset.v=String(v);
        const tx=mk('div',''); tx.append(mk('div','font-size:12.5px;font-weight:700;line-height:1.15',e.n),mk('div','font-size:10.5px;font-weight:600;line-height:1.15',e.lab+': '+A.fmt(v)));
        const ch=mk('div','display:flex;gap:3px'); [1,2,3].forEach(i=>{ const got=m>=i, c2=mk('div','font-size:10px;font-weight:700;line-height:1.12;text-align:center;border:1.5px solid '+INK+';border-radius:6px;padding:2px 3px;width:46px;box-sizing:border-box;background:'+(got?MEDC[i]:'#FBF7EE')+';opacity:'+(got?1:.65)); c2.dataset.tier=String(i); c2.dataset.got=got?'1':'0'; c2.append(mk('div','',MEDN[i]),mk('div','font-weight:600',A.fmt(e.lim[i-1]))); ch.appendChild(c2); });
        d.append(pic(34,34,q=>medal(q,m,17,19,.95)),tx,ch); ml.appendChild(d); });
      card.appendChild(ml);
      const pts=mPts(), pl=mk('div','font-size:12.5px;font-weight:700;margin:4px 0 3px;text-align:center','Medal points: '+pts+' of '+MD.length*3+' (bronze 1, silver 2, gold 3)'); pl.dataset.gp='bk-mpts'; pl.dataset.pts=String(pts); card.appendChild(pl);
      { const open=skyOpen(), on=skyNow(), sb=mk('button','display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 8px;text-align:left;font-family:'+A.font+';color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.7)); sb.dataset.gp='bk-sky'; sb.dataset.open=open?'1':'0'; sb.dataset.on=on?'1':'0'; if(open)sb.dataset.live='1';
        const pv=pic(132,44,q=>{ q.fillStyle=INK; rr(q,0,0,132,44,6); q.fill(); q.save(); rr(q,2,2,128,40,4); q.clip(); q.drawImage(dawn(),0,h-175,w,160,2,2,128,40); q.restore(); }); pv.style.margin='0'; pv.style.flex='none';
        const tx=mk('div',''); tx.append(mk('div','font-size:13px;font-weight:700;line-height:1.2','Dawn sky'+(open?(on?': on':': off'):'')),mk('div','font-size:11px;font-weight:600;line-height:1.2',open?'A look for the board in every Breakout game. Press here to turn it '+(on?'off':'on')+'.':'Earn '+SKY_NEED+' medal points to open this look for the board.'));
        sb.append(pv,tx); if(open)sb.onclick=ev=>{ REC.sky=on?0:1; skyOn=skyNow(); saveRec(); reHelp(4,ev,'[data-gp=bk-sky]'); }; card.appendChild(sb); }
      if(!TOUCH)card.appendChild(mk('div','font-size:11.5px;line-height:1.25;margin:5px 0 0','Keys on the start and end screens: W presses the wall button and B starts Brick Rush.'));
      okBtn(); return; }
    if(helpPage==3){   /* 45a: the Balls page */
      big('Balls.','Pick the ball you play with. It is only a look: every ball flies, bounces and scores the same, in Breakout, Picture Walls and Brick Rush.');
      big('How to earn them.','Just play. A new ball is put on the moment you earn it, and you can change it here at any time.');
      const bg2=mk('div','display:grid;grid-template-columns:repeat('+BL.length+',1fr);gap:4px;margin:6px 0'); bg2.dataset.gp='bk-balls'; const cb=blNow();
      BL.forEach(e=>{ const open=e.ok(), bt=mk('button','border:'+(cb==e.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cb==e.k?'#F6E3A1':'#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:12px;line-height:1.15;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); bt.dataset.bl=e.k; bt.dataset.open=open?'1':'0'; if(open)bt.dataset.live='1';
        bt.append(pic(48,44,q=>{ q.fillStyle='#1C3238'; rr(q,1,2,46,40,7); q.fill(); ballAt(q,24,23,e.k,null,2.3); }),mk('div','margin-top:2px',e.n),mk('div','font-size:9.5px;font-weight:600;line-height:1.15;min-height:22px',open?(cb==e.k?'In use':'Earned'):e.how));
        if(open)bt.onclick=ev=>{ REC.bk=e.k; ball=e.k; saveRec(); reHelp(3,ev,'[data-bl='+e.k+']'); }; bg2.appendChild(bt); });
      card.appendChild(bg2);
      const g4=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center'); g4.dataset.gp='bk-brec';
      [['Bricks in all',A.fmt(rn('br')),'br'],['Bosses beaten',A.fmt(rn('bo')),'bo'],['Picture Walls',pc(rn('wc'))+' of '+WALLS.length,'wc'],['Best rush medal',MEDN[Math.min(3,rn('rm'))],'rm']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:14px;font-weight:700;line-height:1.15',String(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.brec=k; g4.appendChild(d); });
      card.appendChild(g4);
      if(!TOUCH)card.appendChild(mk('div','font-size:12px;line-height:1.3;margin:7px 0 0','Keys: H opens and closes this card. Tab walks its buttons, and Enter or Space presses the one in the red ring.'));
      okBtn(); return; }
    if(helpPage==2){   /* 42z: the Brick Rush page */
      big('Brick Rush.','You have '+RUSH_T+' seconds. Break as many bricks as you can. The clock only runs while a ball is flying.');
      big('Time.','A lost ball costs 5 seconds, never a life. A cleared wall gives 8 seconds, and the heart power-up gives 5.');
      big('Its own score.','Brick Rush has its own records here. It gives no tickets, never changes your Breakout score or your saved game, and is not saved when you leave.');
      if(!rushOpen())big('Locked.','Reach level '+RUSH_NEED+' in Breakout to open Brick Rush.');
      const mg=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;margin:6px 0'); mg.dataset.gp='bk-medals'; mg.dataset.m=String(rn('rm')>3?3:rn('rm'));
      [1,2,3].forEach(i=>{ const got=rn('rm')>=i, d=mk('div','background:'+(got?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:5px 2px 4px'); d.dataset.medal=i; d.dataset.got=got?'1':'0'; d.append(pic(60,48,q=>medal(q,got?i:0,30,26,1.45)),mk('div','font-size:12.5px;font-weight:700;line-height:1.15;margin-top:2px',MEDN[i]),mk('div','font-size:10.5px;font-weight:600;line-height:1.2',RMED[i-1]+' bricks'+(got?' · earned':''))); mg.appendChild(d); });
      card.appendChild(mg);
      const g3=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center'); g3.dataset.gp='bk-rrec';
      [['Most bricks in a rush',rn('rk'),'rk'],['Best rush score',A.fmt(rn('rs')),'rs'],['Rushes',A.fmt(rn('rg')),'rg']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.15',String(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.rrec=k; g3.appendChild(d); });
      card.appendChild(g3);
      card.appendChild(mk('div','font-size:12px;font-weight:600;margin:6px 0 0;text-align:center',skOpen(SK[5])?'You earned Silver: the Ember paddle is yours.':'Earn a Silver medal to get the Ember paddle.'));
      if(rushOpen()&&rbShown()){ const go=mk('button','display:block;margin:6px auto 0;border:2px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F2B8AC;color:#015640','Play Brick Rush'); go.dataset.gp='bk-rgo'; go.dataset.live='1'; go.onclick=()=>{ closeHelp(); beginRush(); }; card.appendChild(go); }
      okBtn(); return; }
    if(helpPage==1){ const hs=setOf(hSet), HW=WSETS[hs];
      { const tg=mk('div','display:flex;gap:6px;margin:0 0 4px'); tg.dataset.gp='bk-sets'; [0,1,2].forEach(i=>{ const open=i==0||(i==1?campOpen():trailOpen()), bt=mk('button','flex:1 1 auto;white-space:nowrap;border:1.5px solid '+INK+';border-radius:8px;padding:1px 3px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)+';background:'+(hs==i?'#F6E3A1':'#EDE9D8'),i==0?'1: Picture Walls':i==1?(open?'2: Camp Walls':'2: Camp Walls (clear '+CAMP_NEED+' walls)'):open?'3: Trail Walls':'3: Trail Walls ('+TRAIL_NEED+' Camp Walls)'); bt.dataset.set=i; bt.dataset.open=open?'1':'0'; bt.dataset.on=hs==i?'1':'0'; if(open){ bt.dataset.live='1'; bt.onclick=ev=>{ if(hs==i)return; hSet=i; REC.wp=i; saveRec(); reHelp(1,ev,'[data-set="'+i+'"]'); }; } tg.appendChild(bt); }); card.appendChild(tg); }
      big(SETN[hs]+'.','Eight hand-made walls in a row, with 3 lives for the whole run. No bosses and no questions. Grey stone needs 2 or 3 hits.');
      big('Its own score.','Each set has its own best score. A wall run gives no tickets, never changes your Breakout game, and is not saved when you leave.');
      if(!wallsOpen())big('Locked.','Reach level '+WALL_NEED+' in Breakout to open Picture Walls.'); else line('Start anywhere.','Press a wall to start there, once the wall before it is cleared. Only a run from wall 1 counts for the best score.');
      const canGo=wallsOpen()&&wbShown(); const wg=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;margin:3px 0'); wg.dataset.gp='bk-walls';
      HW.forEach((W,i)=>{ const dn=!!(rn(WK('wc',hs))&(1<<i)), go=canGo&&canFrom(hs,i), d=mk(go?'button':'div','background:'+(dn?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:4px 2px 3px;font-family:'+A.font+';color:#015640;text-align:center;box-sizing:border-box;min-width:0'+(go?';cursor:pointer':'')); d.dataset.wall=i; d.dataset.done=dn?'1':'0'; d.dataset.go=go?'1':'0'; if(go){ d.dataset.live='1'; d.onclick=()=>{ closeHelp(); beginWalls(hs,i+1); }; } const cvs=pic(100,46,q=>{ q.fillStyle='#1C3238'; rr(q,0,0,100,46,5); q.fill(); wallAt(q,i,10,(46-W[1].length*5.2)/2,8,5.2,HW); });
        d.append(cvs,mk('div','font-size:11.5px;font-weight:700;line-height:1.15;margin-top:2px',(i+1)+'. '+W[0]),mk('div','font-size:10px;font-weight:600;line-height:1.15',dn?'Cleared':go?'Start here':'Not yet')); wg.appendChild(d); });
      card.appendChild(wg);
      const g2=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); g2.dataset.gp='bk-wrec';
      [['Best wall score',A.fmt(rn(WK('ws',hs))),'ws'],['Most walls in a run',rn(WK('wb',hs)),'wb'],['Wall runs',A.fmt(rn('wg')),'wg']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.15',String(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.wrec=k; g2.appendChild(d); });
      card.appendChild(g2);
      card.appendChild(mk('div','font-size:12px;font-weight:600;margin:5px 0 0;text-align:center',hs==2?(BL[6].ok()?'You cleared every Trail Wall: the Compass ball is yours.':'Clear all eight Trail Walls (in any runs) to earn the Compass ball.'):hs?(BL[5].ok()?'You cleared every Camp Wall: the Lantern ball is yours.':'Clear all eight Camp Walls (in any runs) to earn the Lantern ball.'):skOpen(SK[4])?'You cleared every wall: the Pine paddle is yours.':'Clear all eight walls (in any runs) to earn the Pine paddle.'));
      if(wallsOpen()&&wbShown()){ const go=mk('button','display:block;margin:6px auto 0;border:2px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640','Play '+SETN[hs]); go.dataset.gp='bk-wgo'; go.dataset.live='1'; go.onclick=()=>{ closeHelp(); beginWalls(hs); }; card.appendChild(go); }
      okBtn(); return; }
    line('Play.',(TOUCH?'Slide a finger to move the paddle and tap to launch the ball.':'Move the paddle with the mouse or the arrow keys. Space or a click launches the ball.')+' Break every brick to clear the level. Lose your last ball and a life is gone. '+(TOUCH?'The button at the top pauses.':'The button at the top pauses, and so does Space while the ball flies.'));
    line('Bricks.','A brick with a number needs that many hits. TNT blows up the bricks around it. A brick with a gold edge always drops a power-up. Quick hits build a combo that multiplies the points.');
    line('Bosses.','Every fifth level is a boss. Its shots never hurt you: they only shrink your paddle for a few seconds.');
    head('Power-ups: catch them with the paddle');
    const prow=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); prow.dataset.gp='bk-pw';
    Object.keys(PW).forEach(k=>{ const b=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); b.dataset.pw=k; b.append(pic(44,26,q=>pwAt(q,k,22,13,1.15)),mk('div','font-size:11px;font-weight:700;line-height:1.1',PWN[k][0]),mk('div','font-size:9.5px;font-weight:600;line-height:1.12',PWN[k][1])); prow.appendChild(b); });
    card.appendChild(prow);
    head('Your records on this device');
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center'); grid.dataset.gp='bk-rec';
    [['Best level',rn('bl')||1,'bl'],['Best score',A.fmt(rn('bs')),'bs'],['Best combo',A.fmt(rn('bc')),'bc'],['Bricks',A.fmt(rn('br')),'br'],['Bosses',A.fmt(rn('bo')),'bo'],['Power-ups',A.fmt(rn('pw')),'pw']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div','font-size:14px;font-weight:700;line-height:1.15',String(v)),mk('div','font-size:9.5px;font-weight:600',n)); d.firstChild.dataset.rec=k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Paddle (reach a higher level to earn more)');
    const row=mk('div','display:grid;grid-template-columns:repeat('+SK.length+',1fr);gap:3px'); const cur=skNow();
    SK.forEach(e=>{ const open=skOpen(e), bt=mk('button','border:'+(cur==e.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==e.k?'#F6E3A1':'#EDE9D8')+';padding:3px 1px;font-family:'+A.font+';font-weight:700;font-size:10px;line-height:1.1;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=e.k; if(open)bt.dataset.live='1'; bt.dataset.open=open?'1':'0';
      bt.append(pic(64,22,q=>padAt(q,32,6,54,e.k,false)),mk('div','',open?e.n:e.rush?'Rush Silver':e.walls?'All 8 walls':'Level '+e.need)); if(open)bt.onclick=ev=>{ REC.sk=e.k; skin=e.k; saveRec(); reHelp(0,ev,'[data-sk='+e.k+']'); }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const reHelp=(pg,ev,sel)=>{ closeHelp(); reSet=true; openHelp(pg); if(ev&&ev.detail===0){ const nb=helpEl&&helpEl.querySelector(sel); if(nb)nb.focus(); } };   /* 45a: a button pressed by keyboard keeps the ring over the redraw */
  const helpKey=e=>{ if(!helpOpen)return;
    if(e.key=='Tab'){ e.preventDefault(); e.stopPropagation(); const L=helpEl?[...helpEl.querySelectorAll('[data-live]')]:[]; if(L.length){ let i=L.indexOf(document.activeElement); i=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length; L[i].focus(); } return; }   /* 45a: Tab stays in the card */
    if((e.key=='h'||e.key=='H')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)closeHelp(); return; }
    if(e.key=='Enter'||e.key==' '){ const a=document.activeElement; let fv=true; try{ fv=!a||!a.matches||a.matches(':focus-visible'); }catch(x){} if(fv&&a&&a.dataset&&a.dataset.live&&helpEl&&helpEl.contains(a)){ e.stopPropagation(); return; } }   /* 42z: Enter or Space presses a focused card button */
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(e.key=='ArrowLeft'||e.key=='ArrowRight')e.stopPropagation(); };
  window.addEventListener('keydown',helpKey,true);
  const spd=()=>Math.min(A.D(460,560,640),A.D(240,300,370)+level*A.D(16,22,28))*(slowT>0?.7:1);
  const serve=()=>{balls=[{x:px,y:h-40,vx:0,vy:0,stuck:true}];};
  const launch=b=>{const a=(-Math.PI/2)+(Math.random()-.5)*.8,v=spd();b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.stuck=false;};
  const bm=rows=>[(r,k)=>rows[r]&&rows[r][k]=='1',8];
  const SHAPES=[[()=>true],[(r,k)=>(r+k)%2==0],[(r,k)=>Math.abs(k-4.5)<=r+.5],[(r,k,n)=>Math.abs(k-4.5)<=n-r-.5],
    [(r,k,n)=>Math.abs(k-4.5)/5+Math.abs(r-(n-1)/2)/(n/2)<=1.05],
    bm(['0011111100','0111111110','1101111011','1111111111','0110000110','0011001100','0110000110','1000000001']),
    [(r,k,n)=>r==0||r==n-1||k==0||k==9||(r==(n>>1)&&k>2&&k<7)],[(r,k)=>(k!=2&&k!=7)||r==0],[(r,k)=>(k+r)%4<2],
    bm(['0110000110','1111001111','1111111111','1111111111','0111111110','0011111100','0001111000','0000110000']),
    [(r,k,n)=>Math.abs((k-4.5)-(r-(n-1)/2)*1.25)<1.3||Math.abs((k-4.5)+(r-(n-1)/2)*1.25)<1.3],
    [(r,k,n)=>{const d=Math.hypot((k-4.5)/1.25,r-(n-1)/2); return (d>1.6&&d<3.4)||d<.8;}],
    bm(['1000000001','1100000011','1110000111','1111111111','1111111111','0111111110','0011111100','0001111000'])];
  const BOSSES=[{n:'BIG BRICK',w:200,h:52,s:60,q:'Built to block.'},{n:'KING CINDERBLOCK',w:170,h:48,s:80,q:'Kneel before the wall!'},{n:'TIMMY',w:110,h:56,s:150,q:"Bet you can't hit me!"},{n:'LORD EMPEROR BAU BAU',w:160,h:50,s:90,q:'You dare approach the throne?'},{n:'THE TIMMY',w:190,h:60,s:110,q:'There is only one.'},{n:'LITTLE TIMMY',w:80,h:40,s:200,q:'Catch me if you can!'},{n:'JIMMY',w:150,h:46,s:90,q:'My shield, my rules.'},{n:'THE VOID',w:110,h:110,s:40,q:'Everything falls in.'},{n:'MIRROR MAX',w:130,h:32,s:0,q:'Whatever you do, I do.'},{n:'THE BRICK QUEEN',w:150,h:50,s:70,q:'Rise, my bricks!'}];
  const build=()=>{ bricks=[]; shots=[]; bolts=[]; boss=null; shrinkT=0;
    if(mode=='w'){ const W=WSET()[(level-1)%WALLS.length]; W[1].forEach((row,r)=>{ for(let k=0;k<cols;k++){ const ch=row[k]; if(!WCOL[ch])continue; const hp=ch=='k'?2:ch=='K'?3:1; bricks.push({x:k*bw,y:46+r*(BH+4),r,hp,max:hp,alive:1,tnt:ch=='T',gold:ch=='*',mv:0,col:WCOL[ch]}); } }); drops=[]; banner={t:1.8,txt:'WALL '+level+' OF '+WALLS.length,sub:W[0]}; return; }
    if(mode=='r'){ const sh=SHAPES[(level-1)%SHAPES.length], rows=sh[1]||5; for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){ if(!sh[0](r,k,rows))continue; const hp=1+(r<Math.min(3,Math.floor(level/3))?1:0); bricks.push({x:k*bw,y:46+r*(BH+4),r,hp,max:hp,alive:1,tnt:Math.random()<.08,gold:Math.random()<.06,mv:0}); } drops=[]; banner={t:1.4,txt:'RUSH WALL '+level}; return; }
    if(level%5==0){ const kind=(level/5-1)%BOSSES.length, d=BOSSES[kind], cyc=Math.floor((level/5-1)/BOSSES.length), mhp=Math.round((16+level*4)*A.D(.8,1,1.3)*(1+cyc*.5));
      boss={kind,cyc,sh:1,dashT:0,rage:cyc>0?1:0,x:w/2-d.w/2,y:kind==7?60:80,w:d.w,h:d.h,hp:mhp,max:mhp,vx:(d.s+level*4)*(Math.random()<.5?-1:1),ft:2,ft2:4,dg:0,t:0,tp:0,hitT:0,name:d.n+(cyc?' MK '+(cyc+1):'')};
      for(const k of[0,1,3,4,5,6,8,9]){const hp=1+Math.ceil(level/5); bricks.push({x:k*bw,y:190,r:2,hp,max:hp,alive:1});}
      drops=[]; banner={t:2.6,txt:'BOSS: '+d.n,sub:'“'+d.q+'”'}; return; }
    const sh=SHAPES[(level-Math.floor(level/5)-1)%SHAPES.length], rows=sh[1]||Math.min(8,4+Math.floor(level/2));
    for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){ if(!sh[0](r,k,rows)) continue;
      const hp=1+(r<Math.floor(level/2)?Math.ceil(level/3):0);
      bricks.push({x:k*bw,y:46+r*(BH+4),r,hp,max:hp,alive:1,tnt:level>=3&&Math.random()<.07,gold:Math.random()<.04,mv:(level>=8&&level%2==0&&r%2)?(40+Math.min(200,level*2))*(r%4==1?1:-1):0}); }
    drops=[]; banner={t:1.6,txt:'LEVEL '+level}; };
  const fresh0=()=>{px=w/2;pw=A.D(100,80,64)+10*A.U('wide');score=0;lives=A.lives(A.D(5,3,2)+A.U('life'));level=1;combo=0;comboT=0;fireT=laserT=catchT=0;bombN=0;wideT=slowT=0;wideN=0;flash=0;cntT=0;paused=false;build();serve();}, reset=()=>{ fresh0(); api.score(0); };
  reset();
  let resumed=false; const RS=api.resume;
  const okSnap=o=>!!o&&typeof o=='object'&&Number.isFinite(o.level)&&o.level>=1&&o.level<1e6&&Number.isFinite(o.score)&&o.score>=0&&Number.isFinite(o.lives)&&o.lives>=1&&(o.bricks==null||(Array.isArray(o.bricks)&&o.bricks.every(k=>k&&Number.isFinite(k.x)&&Number.isFinite(k.y)&&Number.isFinite(k.hp)&&k.hp>=1)));
  if(RS&&RS.level&&!okSnap(RS)){ badSnap=RS; try{ console.warn('breakout: a saved game could not be read and was left alone'); }catch(e){} }   /* 41h: never half-load a save; it is handed back untouched until a new game is a second old */
  else if(RS&&RS.level){ level=Math.floor(RS.level); score=RS.score; lives=RS.lives; build(); if(level%5&&RS.bricks)bricks=RS.bricks.map(k=>Object.assign({},k,{alive:1})); serve(); api.score(score); resumed=true; banner={t:2,txt:'WELCOME BACK',sub:'Level '+level+' · '+lives+' lives'}; }
  const snapFn=()=>badSnap?badSnap:mode!='c'||state=='dead'||(state=='ready'&&!resumed)?null:{level,score,lives,bricks:bricks.filter(k=>k.alive&&!k.sum).map(({x,y,r,hp,max,tnt,gold,mv})=>({x,y,r,hp,max,tnt,gold,mv}))}; api.snap&&api.snap(snapFn);
  const start=()=>{ if(helpOpen||overT>0||quizzing)return; sureT=0; if(state=='dead'){ if(mode=='w'){ beginWalls(wset,wallFrom); return; } if(mode=='r'){ beginRush(); return; } reset();resumed=false;runBricks=runPw=runBoss=0;newSk='';newBl='';newMd=0;newMdN='';skyNew=false;} state='play';
    if(paused){ paused=false; if(balls.some(b=>!b.stuck))cntT=.9; return; }   /* 41h: after a pause the ball waits a moment, and a ball on the paddle stays there */
    balls.forEach(b=>b.stuck&&launch(b)); };
  const setPause=()=>{ if(state!='play'||quizzing)return false; sureT=0; paused=true; resumed=true; state='ready'; left=right=0; return true; };
  const beginWalls=(st,from)=>{ if(helpOpen||overT>0||quizzing||state=='play'||(state=='ready'&&resumed)||!wallsOpen())return false; wset=setOf(st); from=Math.floor(Number(from))||1; wallFrom=from>1&&wset==setOf(st)&&st==wset&&canFrom(wset,from-1)?from:1; mode='w'; wallRun=0; wallsAll=false; resumed=false; runBricks=runPw=runBoss=0; newSk='';newBl='';newMd=0;newMdN='';skyNew=false; fresh0(); lives=3; if(wallFrom>1)level=wallFrom; build(); serve(); state='play'; return true; };
  const backToClassic=()=>{ if(mode=='c'||state!='dead'||overT>0)return false; mode='c'; resumed=false; runBricks=runPw=runBoss=0; newSk='';newBl='';newMd=0;newMdN='';skyNew=false; reset(); state='ready'; return true; };
  const beginRush=()=>{ if(helpOpen||overT>0||quizzing||state=='play'||(state=='ready'&&resumed)||!rushOpen())return false; mode='r'; wallRun=0; wallsAll=false; resumed=false; runBricks=runPw=runBoss=0; newSk='';newBl='';newMd=0;newMdN='';skyNew=false; fresh0(); lives=1; rT=RUSH_T; rBr=0; rMed=0; rNew=false; rTick=0; state='play'; return true; };
  const rushClear=()=>{ const bonus=250*level; add(bonus); A.sfx('win'); rT=Math.min(RUSH_CAP,rT+8); level++; build(); serve(); banner.sub='+8 seconds · +'+bonus; banner.t=1.8; };
  const endRush=()=>{ overT=.7; state='dead'; rT=0; left=right=0; A.sfx('over'); rMed=medOf(rBr); rNew=score>rn('rs'); const had=skOpen(SK[5]); up('rs',score); up('rk',rBr); up('rm',rMed); inc('rg'); if(!had&&skOpen(SK[5])){ REC.sk='ember'; skin='ember'; newSk='Ember'; } ballNews(); saveRec(); };
  const endWalls=()=>{ overT=.7; if(wallFrom==1)up(WK('ws'),score); inc('wg'); saveRec(); };
  const wallClear=()=>{ const bonus=250*level+lives*100; add(bonus); A.sfx('win'); const had=skOpen(SK[4]), camp0=campOpen(), trail0=trailOpen(); REC[WK('wc')]=rn(WK('wc'))|(1<<(level-1)); wallRun++; if(wallFrom==1)up(WK('wb'),wallRun); if(!camp0&&campOpen())pops.push({x:w/2,y:h/2-30,txt:'NEW: CAMP WALLS',c:'#F6D45A',t:2}); if(!trail0&&trailOpen())pops.push({x:w/2,y:h/2-30,txt:'NEW: TRAIL WALLS',c:'#F6D45A',t:2}); ballNews();
    if(!had&&skOpen(SK[4])){ REC.sk='pine'; skin='pine'; newSk='Pine'; }
    if(level>=WALLS.length){ wallsAll=true; state='dead'; endWalls(); return; }
    level++; build(); serve(); banner.sub=WSET()[level-1][0]+' · +'+bonus+' clear bonus'; banner.t=2.2; saveRec(); };
  const rbPress=()=>{ if(rushOpen())beginRush(); else openHelp(2); }, wbPress=()=>{ if(mode!='c')backToClassic(); else if(wallsOpen())beginWalls(pickSet()); else openHelp(1); };
  const onBlur=()=>{ left=right=0; setPause(); }; window.addEventListener('blur',onBlur);
  const onVis=()=>{ if(document.hidden)onBlur(); }; document.addEventListener('visibilitychange',onVis);   /* 42z: a hidden page pauses */
  const offK=A.keys(e=>{ if((e.key=='h'||e.key=='H')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!helpOpen&&state!='play'&&!quizzing&&overT<=0){ openHelp(mode=='w'?1:mode=='r'?2:0); return; }   /* 45a: H opens the card on the start, pause and end screens (never an arcade-wide key) */
    if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!helpOpen&&state!='play'&&!quizzing&&overT<=0){ const k=e.key&&e.key.length==1?e.key.toLowerCase():'';   /* 46n: W presses the wall button and B the Brick Rush button, only where those buttons are shown */
      if(k=='l'&&sideP()){ endSide(); return; } if(k=='w'&&wbShown()){ wbPress(); return; } if(k=='b'&&rbShown()){ rbPress(); return; } }
    if((e.key=='u'||e.key=='U')&&A.infiniteHints&&state=='play'){ phaseT=2; A.sfx('coin'); banner={t:1,txt:'PHASE',sub:'2 seconds'}; } if(e.key==' '){ if(helpOpen)return; if(state!='play'){ if(!e.repeat)start(); } else if(cntT>0){} else if(balls.some(b=>b.stuck))balls.forEach(b=>b.stuck&&launch(b)); else if(!e.repeat)setPause(); } });
  const kd=e=>{ const k=e.key&&e.key.length==1?e.key.toLowerCase():e.key; if(k=='ArrowLeft'||k=='a')left=e.type=='keydown';if(k=='ArrowRight'||k=='d')right=e.type=='keydown';};   /* 41h: A and D work with Caps Lock on */
  window.addEventListener('keydown',kd);window.addEventListener('keyup',kd);
  const mm=e=>{const b=c.getBoundingClientRect();px=(e.clientX-b.left)*w/b.width;};c.addEventListener('pointermove',mm);   /* 38t: pointer events, so a finger slides the paddle too (was mouse only) */
  const md=e=>{ if(helpOpen||quizzing)return; const b=c.getBoundingClientRect(), qx=(e.clientX-b.left)*w/b.width, qy=(e.clientY-b.top)*h/b.height;
    if(state!='play'){ if(inB(HB,qx,qy)){ openHelp(); return; }
      if(sideP()&&inB(LB,qx,qy)){ endSide(); return; }
      if(rbShown()&&inB(RB,qx,qy)){ rbPress(); return; }
      if(wbShown()&&inB(WB,qx,qy)){ wbPress(); return; }
      start(); if(state=='play')px=qx; return; }
    if(inB(PB,qx,qy)){ setPause(); return; }
    px=qx; if(cntT<=0)balls.forEach(b=>b.stuck&&launch(b)); }; c.addEventListener('pointerdown',md);
  const add=n=>{score+=n; if(mode=='c')api.score(score);};   /* 41h: a Picture Walls run keeps its own score */
  const pmul=()=>(A.infiniteHints&&A.ballPower)||1;
  const burst=(x,y,c,n=6)=>{for(let i=0;i<n;i++){const a=Math.random()*7,v=60+Math.random()*180;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:.6,c});}};
  const MS=[10,25,50,100,250,500,1000,2500,5000,10000],MN=['NICE','GREAT','AMAZING','UNSTOPPABLE','LEGENDARY','MYTHIC','WILDERLAND','COSMIC','GODLIKE','BEYOND'];
  const milestone=()=>{ let nm=MN[MS.indexOf(combo)]; if(!nm&&combo>10000&&combo%10000==0)nm='BEYOND'; if(!nm)return; const bb=50*combo*level; add(bb); A.sfx('win'); banner={t:1.6,txt:'COMBO ×'+combo,sub:nm+'! +'+bb}; };
  const boom=(x,y,rad)=>{ flash=Math.max(flash,.08); A.tone(80,.2,'sawtooth',.06); burst(x,y,C.orange,14); rings.push({x,y,R:rad,t:.3});
    for(const q of bricks) if(q.alive&&Math.hypot(q.x+bw/2-x,q.y+BH/2-y)<rad){ q.hp=0; kill(q); }
    if(boss&&boss.hp>0&&Math.hypot(boss.x+boss.w/2-x,boss.y+boss.h/2-y)<rad+boss.w/2)damageBoss(10*pmul()); };
  const kill=k=>{ if(!k.alive)return; k.alive=0; const pts=10*(k.r<4?5-k.r:1)*level*Math.max(1,combo); add(pts); onKill(k,pts); A.sfx('point'); burst(k.x+bw/2,k.y+BH/2,k.tnt?C.red:colors[k.r%colors.length]);
    if(k.gold||Math.random()<.13){const keys=Object.keys(PW);drops.push({x:k.x+bw/2,y:k.y+BH/2,k:keys[Math.random()*keys.length|0]});}
    if(k.tnt)boom(k.x+bw/2,k.y+BH/2,bw*1.6); };
  const hitBrick=(k,d)=>{ k.hp-=d; k.ht=performance.now(); combo++; comboT=4; milestone();
    if(k.hp<=0)kill(k); else { add(5*level); A.sfx('hit'); }
    if(bombN>0){ bombN--; boom(k.x+bw/2,k.y+BH/2,bw*1.6); } };
  const damageBoss=d=>{ const B=boss; if(!B||B.hp<=0)return; B.hp=Math.max(0,B.hp-d); B.hitT=.12; combo++; comboT=4; milestone(); add(20*level*Math.max(1,combo>>2)); A.sfx('hit');
    if(B.hp<=0){ const bb=500*level*(1+B.cyc); add(bb); A.sfx('win'); flash=.2; shots=[]; bricks.forEach(k=>{if(k.sum)k.alive=0;}); burst(B.x+B.w/2,B.y+B.h/2,C.gold,30); api.stat&&api.stat('bossKills',1,'add'); onBoss(); banner={t:2,txt:B.name+' DEFEATED',sub:'+'+bb}; } };
  A.admins=A.admins||{}; A.admins.breakout=[{label:'Go to level', num:10, min:1, run:n=>A.breakoutAdmin&&A.breakoutAdmin.goLevel(Math.floor(n))}, {label:'Add balls', num:5, min:1, max:200, run:n=>A.breakoutAdmin&&A.breakoutAdmin.addBalls(Math.floor(n))}, {label:'Set ball power', num:10, min:1, max:100000, run:n=>{ A.ballPower=Math.floor(n); }}];
  A.breakoutAdmin={ goLevel:n=>{ level=n; build(); serve(); if(state!='play')state='play'; }, addBalls:n=>{ const src=balls.find(b=>!b.stuck); for(let i=0;i<n;i++){ const a=-Math.PI/2+(Math.random()-.5)*1.6, v=spd(); balls.push({x:src?src.x:px,y:src?src.y:h-40,vx:Math.cos(a)*v,vy:Math.sin(a)*v}); } if(state!='play')state='play'; A.sfx('coin'); } };
  const offL=A.loop(dt=>{ A.mood(() => ({danger: lives==1, boss: !!(boss && boss.hp>0)})); fx(dt);
    if(state=='play'&&!quizzing&&cntT<=0){
      wideT=Math.max(0,wideT-dt); if(wideT<=0)wideN=0; slowT=Math.max(0,slowT-dt); flash=Math.max(0,flash-dt); fireT=Math.max(0,fireT-dt); catchT=Math.max(0,catchT-dt); if(combo>0){comboT-=dt; if(comboT<=0)combo=0;} if(banner)banner.t-=dt;
      const pb=A.D(100,80,64),tw=Math.min(w-20,pb+50*wideN)*(shrinkT>0?.6:1); pw+=(tw-pw)*Math.min(1,dt*10);
      px+=((right?1:0)-(left?1:0))*480*dt; px=Math.max(pw/2,Math.min(w-pw/2,px));
      for(const b of balls){
        if(b.stuck){b.x=px+(b.ox||0);b.y=h-40;continue;}
        const v=Math.hypot(b.vx,b.vy),tv=spd(); b.vx*=tv/v; b.vy*=tv/v;
        const steps=Math.ceil(v*dt/4);
        for(let i=0;i<steps&&!b.out;i++){ const sdt=dt/steps; b.x+=b.vx*sdt; b.y+=b.vy*sdt;
          if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);A.sfx('blip');} if(b.x>w-R){b.x=w-R;b.vx=-Math.abs(b.vx);A.sfx('blip');}
          if(b.y<R){b.y=R;b.vy=Math.abs(b.vy);A.sfx('blip');}
          if(b.vy>0&&b.y>h-34&&b.y<h-20&&Math.abs(b.x-px)<pw/2+R){ const off=(b.x-px)/(pw/2), a=-Math.PI/2+off*1.05; b.vx=Math.cos(a)*v; b.vy=Math.sin(a)*v; b.y=h-34; if(catchT>0){b.stuck=true;b.ox=b.x-px;} A.sfx('hit'); onPad(b,off); }
          if(A.immortal&&b.y>h-R){b.y=h-R;b.vy=-Math.abs(b.vy);A.sfx('blip');}
          if(b.y>h+10){b.out=true;}
          for(const k of bricks){ if(!k.alive)continue;
            if(b.x+R>k.x+1&&b.x-R<k.x+bw-1&&b.y+R>k.y&&b.y-R<k.y+BH){
              const ox=Math.min(b.x+R-k.x,k.x+bw-(b.x-R)), oy=Math.min(b.y+R-k.y,k.y+BH-(b.y-R));
              if(phaseT<=0&&fireT<=0){ if(ox<oy)b.vx*=-1; else b.vy*=-1; }
              hitBrick(k,pmul()*(fireT>0?2:1));
              break; } } } }
      if(boss&&boss.hp>0){ const B=boss,D=A.D(1.4,1,.75),rg=B.rage?1.6:1,sv=(190+level*5)/D,cx=B.x+B.w/2,by=B.y+B.h;
        const fire=(x,y,vx,vy,o)=>shots.push(Object.assign({x,y,vx,vy,c:C.orange,r:5},o));
        const aim=(x,y,v,o)=>{const a=Math.atan2(h-23-y,px-x);fire(x,y,Math.cos(a)*v,Math.sin(a)*v,o);};
        B.t+=dt; B.hitT=Math.max(0,B.hitT-dt); B.ft-=dt*rg; B.ft2-=dt*rg; B.tp=Math.max(0,B.tp-dt); B.dg-=dt;
        if(B.kind==2){ if(Math.random()<dt*1.5)B.vx*=-1; B.y=80+Math.sin(B.t*3)*22;
          if(B.dg<=0)for(const b of balls){ if(!b.stuck&&b.vy<0&&b.y>by&&b.y-by<110&&Math.abs(b.x-cx)<B.w*.7){B.vx=(cx>b.x?1:-1)*Math.abs(B.vx);B.dg=.8*D;break;} } }
        if(B.kind==4)B.y=80+Math.sin(B.t*1.3)*14;
        B.dashT=Math.max(0,B.dashT-dt); B.x+=B.vx*dt*rg*(B.dashT>0?3:1); if(B.x<0){B.x=0;B.vx=Math.abs(B.vx);} if(B.x+B.w>w){B.x=w-B.w;B.vx=-Math.abs(B.vx);}
        if(B.kind==8)B.x=Math.max(0,Math.min(w-B.w,B.x+((w-px-B.w/2)-B.x)*Math.min(1,dt*5)));
        if(B.kind==7)for(const b of balls){ if(b.stuck)continue; const dx=cx-b.x,dy=B.y+B.h/2-b.y,d=Math.hypot(dx,dy)||1; if(d<260){b.vx+=dx/d*560*dt;b.vy+=dy/d*560*dt;} }
        if(B.kind==6){ const sx=B.sh<0?B.x:B.x+B.w/2, sy=by+4; for(const b of balls){ if(!b.stuck&&b.vy<0&&b.x>sx&&b.x<sx+B.w/2&&b.y-R<sy+10&&b.y>sy-4){ b.vy=Math.abs(b.vy); b.y=sy+10+R; A.sfx('blip'); } } }
        if(B.kind==9){ const n=bricks.filter(k=>k.alive&&k.sum).length; if(n)B.hp=Math.min(B.max,B.hp+B.max*.004*n*dt); }
        if(B.ft<=0){
          if(B.kind==0){ B.ft=1.8*D; for(const a of[-.35,0,.35])fire(cx,by,Math.sin(a)*sv,Math.cos(a)*sv,{r:7,c:'#c0603f'}); }
          else if(B.kind==1){ B.ft=1.3*D; aim(cx,by,sv*1.1,{c:'#bbb'}); }
          else if(B.kind==2){ B.ft=1.6*D; for(let i=0;i<3;i++)aim(cx,by-i*16,sv*1.25,{c:C.peach,r:4}); }
          else if(B.kind==3){ B.ft=2*D; for(let i=-2;i<=2;i++)fire(cx,by,Math.sin(i*.28)*sv,Math.cos(i*.28)*sv,{c:C.lavender,wob:Math.random()*6}); }
          else if(B.kind==4){ B.ft=1.4*D; fire(cx,by,0,sv*.8,{c:C.gold,r:7,home:1}); }
          else if(B.kind==5){ B.ft=1.1*D; for(const a of[-.6,.6])fire(cx,by,Math.sin(a)*sv,Math.cos(a)*sv,{c:C.peach,r:5,bnc:1}); }
          else if(B.kind==6){ B.ft=1.2*D; aim(cx-20,by,sv,{c:C.sky}); aim(cx+20,by,sv,{c:C.sky}); }
          else if(B.kind==7){ B.ft=2.2*D; for(let i=0;i<7;i++){const a=-1.2+i*.4;fire(cx,B.y+B.h/2,Math.sin(a)*sv*.8,Math.cos(a)*sv*.8,{c:C.lavender,r:6});} }
          else if(B.kind==8){ B.ft=.55*D; fire(cx,by,0,sv*1.2,{c:'#d9d9d9',r:4}); }
          else { B.ft=1.7*D; for(const a of[-.3,0,.3])fire(cx,by,Math.sin(a)*sv,Math.cos(a)*sv,{c:C.pink,wob:Math.random()*6}); }
          A.tone(160,.08,'square',.05); }
        if(B.ft2<=0){
          if(B.kind==0){ B.ft2=6*D; for(let i=0;i<4;i++)fire(20+Math.random()*(w-40),20,0,sv*.7,{r:9,c:'#c0603f',sq:1}); }
          else if(B.kind==1){ B.ft2=5*D; const hp=1+Math.ceil(level/10); for(let k=Math.floor(B.x/bw);k<=Math.floor((B.x+B.w)/bw)&&k<cols;k++){ if(!bricks.some(q=>q.alive&&q.x==k*bw&&q.y==by+12))bricks.push({x:k*bw,y:by+12,r:5,hp,max:hp,alive:1,sum:1}); } A.sfx('blip'); }
          else if(B.kind==2) B.ft2=99;
          else if(B.kind==3){ B.ft2=4*D; B.tp=.35; B.x=Math.random()*(w-B.w); A.tone(620,.1,'sine',.05); }
          else if(B.kind==4){ B.ft2=(B.rage?3:5)*D; shots.push({laser:1,x:px,y:0,t:0}); A.tone(90,.3,'sawtooth',.05); }
          else if(B.kind==5){ B.ft2=3.5*D; B.dashT=1; A.tone(700,.08,'square',.04); }
          else if(B.kind==6){ B.ft2=2.5*D; B.sh=-B.sh; }
          else if(B.kind==7){ B.ft2=5*D; for(let i=0;i<3;i++)fire(cx+(i-1)*30,by,0,sv*.6,{c:'#5b2a86',r:7,home:1}); }
          else if(B.kind==8){ B.ft2=4*D; for(let i=0;i<5;i++)fire(20+Math.random()*(w-40),20,0,sv*.8,{c:'#d9d9d9',r:6,sq:1}); }
          else { B.ft2=5*D; const hp=1+Math.ceil(level/10); for(let i=0;i<4;i++){ const kx=(Math.random()*cols|0)*bw, ky=140+(Math.random()*2|0)*22; if(!bricks.some(q=>q.alive&&q.x==kx&&q.y==ky))bricks.push({x:kx,y:ky,r:3,hp,max:hp,alive:1,sum:1}); } A.sfx('blip'); } }
        if(B.kind==4&&!B.rage&&B.hp<B.max/2){ B.rage=1; banner={t:2,txt:'THE TIMMY IS FURIOUS',sub:'Rage mode'}; A.sfx('bad'); }
        for(const b of balls){ if(b.stuck||boss.hp<=0||phaseT>0)continue; if(b.x+R>boss.x&&b.x-R<boss.x+boss.w&&b.y+R>boss.y&&b.y-R<boss.y+boss.h){
          const ox=Math.min(b.x+R-boss.x,boss.x+boss.w-(b.x-R)), oy=Math.min(b.y+R-boss.y,boss.y+boss.h-(b.y-R));
          if(ox<oy){ const lft=b.x<boss.x+boss.w/2; b.vx=lft?-Math.abs(b.vx):Math.abs(b.vx); b.x=lft?boss.x-R:boss.x+boss.w+R; }
          else { const up=b.y<boss.y+boss.h/2; b.vy=up?-Math.abs(b.vy):Math.abs(b.vy); b.y=up?boss.y-R:boss.y+boss.h+R; }
          damageBoss(pmul()*(fireT>0?2:1));
          } } }
      shots.forEach(s=>{ if(s.laser){ s.t+=dt; if(s.t>.9&&s.t<1.4&&!s.hit&&Math.abs(s.x-px)<pw/2+12){s.hit=1;shrinkT=6;A.sfx('bad');} if(s.t>1.4)s.dead=1; return; }
        if(s.bnc&&(s.x<6&&s.vx<0||s.x>w-6&&s.vx>0))s.vx*=-1; if(s.home)s.vx+=Math.sign(px-s.x)*160*dt; if(s.wob!=null)s.x+=Math.sin(s.y/30+s.wob)*90*dt;
        s.x+=s.vx*dt; s.y+=s.vy*dt; if(s.y>h-34&&s.y<h-14&&Math.abs(s.x-px)<pw/2+s.r){ s.dead=1; shrinkT=4; A.sfx('bad'); } });
      shots=shots.filter(s=>!s.dead&&s.y<h+10&&s.x>-20&&s.x<w+20);
      if(shrinkT>0)shrinkT-=dt; if(phaseT>0)phaseT-=dt;
      if(laserT>0){ laserT-=dt; boltT-=dt; if(boltT<=0){ boltT=.28; bolts.push({x:px-pw/2+6,y:h-30},{x:px+pw/2-6,y:h-30}); A.tone(900,.03,'square',.02);} }
      bolts.forEach(o=>{ o.y-=640*dt; for(const k of bricks){ if(k.alive&&o.x>k.x&&o.x<k.x+bw&&o.y>k.y&&o.y<k.y+BH){ o.dead=1; hitBrick(k,pmul()); break; } }
        if(!o.dead&&boss&&boss.hp>0&&o.x>boss.x&&o.x<boss.x+boss.w&&o.y>boss.y&&o.y<boss.y+boss.h){ o.dead=1; damageBoss(pmul()); } });
      bolts=bolts.filter(o=>!o.dead&&o.y>0);
      bricks.forEach(k=>{ if(k.alive&&k.mv){ k.x+=k.mv*dt; if(k.x>w)k.x-=w+bw; if(k.x<-bw)k.x+=w+bw; } });
      parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.t-=dt;}); parts=parts.filter(p=>p.t>0); if(parts.length>400)parts.splice(0,parts.length-400);
      rings.forEach(q=>q.t-=dt); rings=rings.filter(q=>q.t>0);
      const lost=balls.filter(b=>b.out).length; balls=balls.filter(b=>!b.out);
      if(lost&&!balls.length){ const die=()=>{ if(!A.immortal) lives--; combo=0; A.sfx('bad'); flash=.3; wideT=0; wideN=0; fireT=laserT=catchT=0; bombN=0; onLost(); if(lives<=0){state='dead';A.sfx('over'); if(mode=='w')endWalls(); else { endRun();api.over(score); } } else { serve(); if(!A.immortal)pop(px,h-60,lives==1?'LAST LIFE':lives+' LIVES LEFT','#F2B8AC'); } };
        if(mode=='r'){ rT=Math.max(0,rT-5); combo=0; A.sfx('bad'); flash=.3; wideT=0; wideN=0; fireT=laserT=catchT=0; bombN=0; onLost(); pop(px,h-52,'-5 SECONDS','#F2B8AC'); serve(); }   /* 42z: a lost ball in a rush only costs time */
        else if(mode=='c'&&A.learnOn()){ quizzing=true; A.quiz(host,'BALL LOST · ANSWER TO KEEP YOUR LIFE',ok=>{ quizzing=false; edu(ok); if(ok){ combo=0; serve(); } else die(); }); } else die(); }
      drops.forEach(d=>{ d.y+=150*dt; if(d.y>h-34&&d.y<h-14&&Math.abs(d.x-px)<pw/2+10){ d.got=1; A.sfx('coin');
        if(d.k=='wide'){wideT=12;wideN++;banner={t:1,txt:'WIDE ×'+wideN};} if(d.k=='slow')slowT=10; if(d.k=='life'){ if(mode=='r')rT=Math.min(RUSH_CAP,rT+5); else lives=mode=='w'?Math.min(A.MAXLIVES,lives+1):A.addLife(lives,api); } if(d.k=='fire'){fireT=8;banner={t:1,txt:'FIREBALL'};} if(d.k=='laser'){laserT=10;banner={t:1,txt:'LASERS'};} if(d.k=='bomb'){bombN++;banner={t:1,txt:'BOMB ×'+bombN};} if(d.k=='catch'){catchT=12;banner={t:1,txt:'MAGNET'};}
        if(d.k=='multi'){const src=balls.find(b=>!b.stuck)||balls[0]; if(src){ for(const s of[-.5,.5]){const a=Math.atan2(src.vy,src.vx)+s;balls.push({x:src.x,y:src.y,vx:Math.cos(a)*spd(),vy:Math.sin(a)*spd()});} }}
        add(50); onGot(d); } });
      drops=drops.filter(d=>!d.got&&d.y<h+20);
      if(bricks.every(k=>!k.alive)&&!(boss&&boss.hp>0)&&mode=='r')rushClear();
      else if(bricks.every(k=>!k.alive)&&!(boss&&boss.hp>0)&&mode=='w')wallClear();
      else if(bricks.every(k=>!k.alive)&&!(boss&&boss.hp>0)){ const bonus=250*level+lives*100; add(bonus); A.sfx('win'); level++; api.stat&&api.stat('brkLevel',level); build(); serve(); banner={t:2,txt:'LEVEL '+level,sub:'+'+bonus+' clear bonus'}; onLevel(); }
      if(mode=='r'&&state=='play'){ if(balls.some(b=>!b.stuck)){ rT-=dt; const tk=Math.ceil(rT); if(rT<=5&&rT>0&&tk!=rTick){ rTick=tk; try{ A.tone(660,.05,'square',.03); }catch(e){} } } if(rT<=0)endRush(); }
    }
    if(!bgB){bgB=document.createElement('canvas');bgB.width=w;bgB.height=h;const x=bgB.getContext('2d');const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2A4750');gr.addColorStop(.7,'#1C3238');gr.addColorStop(1,'#16282B');x.fillStyle=gr;x.fillRect(0,0,w,h);
      let sd=7; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };   /* 38t: a dusk sky over a pine ridge (the same every time) */
      for(let i=0;i<46;i++){x.fillStyle='rgba(251,247,238,'+(.1+rnd()*.3)+')';x.beginPath();x.arc(rnd()*w,rnd()*(h-130),.7+rnd()*.9,0,7);x.fill();}
      for(const [base,col,st] of[[h-62,'#1F3A3C',34],[h-30,'#172C2D',26]]){ x.fillStyle=col; x.beginPath(); x.moveTo(0,h); x.lineTo(0,base); for(let px0=0;px0<w+st;px0+=st){ const th=22+rnd()*34; x.lineTo(px0+st*.18,base); x.lineTo(px0+st*.5,base-th); x.lineTo(px0+st*.82,base); } x.lineTo(w,h); x.closePath(); x.fill(); } }
    g.drawImage(skyOn?dawn():bgB,0,0); g.save(); if(shT>0&&!A.lowFx)g.translate((Math.random()-.5)*6*Math.min(1,shT*4),(Math.random()-.5)*6*Math.min(1,shT*4));
    if(flash>0){g.fillStyle='rgba(255,69,57,'+(flash)+')';g.fillRect(0,0,w,h);}
    bricks.forEach(k=>{ if(k.alive)brickAt(g,k); });
    drops.forEach(d=>pwAt(g,d.k,d.x,d.y));
    if(boss&&boss.hp>0){ const B=boss,x=B.x,y=B.y,bw2=B.w,bh=B.h,cx=x+bw2/2,hit=B.hitT>0,t=B.t||0;
      const rr=(a,b,c,d,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect?g.roundRect(a,b,c,d,r):g.rect(a,b,c,d);g.fill();};
      const tri=(pts,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();};
      const crown=(pts,f)=>{ tri(pts,f); g.strokeStyle=INK; g.lineWidth=2.4; g.lineJoin='round'; g.stroke(); };   /* 45a: crowns get an ink edge */
      g.save(); if(B.tp>0)g.globalAlpha=.35;
      if(B.kind==2||B.kind==5){ g.fillStyle=INK; g.beginPath(); g.arc(cx,y+bh/2+(B.kind==2?4:2),bh/2+3,0,7); g.fill(); } else if(B.kind==4)rr(x-6,y-6,bw2+12,bh+12,17,INK); else if(B.kind!=7)rr(x-3,y-3,bw2+6,bh+6,[7,9,0,15,0,0,13,0,9,11][B.kind],INK);   /* 42z: an ink rim around every boss */
      if(B.kind==0){ rr(x,y,bw2,bh,4,hit?'#fff':'#b8492f'); g.fillStyle='#7a2a18';
        for(let r=1;r<3;r++)g.fillRect(x,y+r*bh/3-1,bw2,2); for(let r=0;r<3;r++)for(let k=1;k<5;k++)g.fillRect(x+k*bw2/5+(r%2?bw2/10:0)-1,y+r*bh/3,2,bh/3);
        tri([cx-56,y+14,cx-20,y+22,cx-56,y+22],C.ink); tri([cx+56,y+14,cx+20,y+22,cx+56,y+22],C.ink); g.fillStyle=C.ink; g.fillRect(cx-26,y+36,52,6); }
      else if(B.kind==1){ rr(x,y,bw2,bh,6,hit?'#fff':'#8d8f94'); g.fillStyle='#6b6d72'; g.fillRect(x+bw2*.25,y+8,10,bh-16); g.fillRect(x+bw2*.7,y+8,10,bh-16);
        crown([x+20,y,x+20,y-22,x+44,y-8,cx,y-28,x+bw2-44,y-8,x+bw2-20,y-22,x+bw2-20,y],C.gold);
        g.fillStyle=C.red; g.fillRect(cx-34,y+14,16,8); g.fillRect(cx+18,y+14,16,8); g.fillStyle=C.ink; g.fillRect(cx-20,y+34,40,5); }
      else if(B.kind==2){ g.fillStyle=hit?'#fff':C.peach; g.beginPath(); g.arc(cx,y+bh/2+4,bh/2,0,7); g.fill();
        rr(cx-bh/2-2,y-4,bh+4,18,8,C.orange); rr(cx+(B.vx>0?14:-44),y+8,30,8,4,C.orange);
        g.fillStyle=C.ink; const ey=y+bh/2; g.beginPath(); g.arc(cx-10,ey,4,0,7); g.arc(cx+10,ey,4,0,7); g.fill();
        g.lineWidth=3; g.strokeStyle=C.ink; g.beginPath(); g.arc(cx,ey+8,10,.2,Math.PI-.2); g.stroke(); }
      else if(B.kind==3){ tri([x-10,y+10,x+bw2+10,y+10,x+bw2+24,y+bh+26,x-24,y+bh+26],'#5b2a86');
        rr(x,y,bw2,bh,12,hit?'#fff':C.lavender); crown([cx-30,y,cx-30,y-30,cx-15,y-14,cx,y-38,cx+15,y-14,cx+30,y-30,cx+30,y],C.gold);
        g.fillStyle=C.red; g.beginPath(); g.arc(cx,y-14,4,0,7); g.fill();
        g.fillStyle=C.ink; g.beginPath(); g.arc(cx-22,y+20,4,0,7); g.fill(); g.lineWidth=2; g.strokeStyle=C.gold; g.beginPath(); g.arc(cx+22,y+20,8,0,7); g.stroke();
        g.fillStyle=C.ink; g.beginPath(); g.arc(cx+22,y+20,3,0,7); g.fill(); tri([cx,y+32,cx-32,y+40,cx-16,y+34],C.ink); tri([cx,y+32,cx+32,y+40,cx+16,y+34],C.ink); }
      else if(B.kind==4){ const glow=B.rage?(Math.sin(t*20)>0?C.red:'#ff7a5c'):C.gold;
        rr(x-3,y-3,bw2+6,bh+6,14,glow); rr(x,y,bw2,bh,12,hit?'#fff':'#141414');
        g.fillStyle=glow; g.fillRect(x+10,y+8,bw2-20,3);
        g.shadowColor=glow; g.shadowBlur=14; g.fillStyle=B.rage?C.red:C.gold; tri([cx-50,y+18,cx-14,y+26,cx-50,y+32],g.fillStyle); tri([cx+50,y+18,cx+14,y+26,cx+50,y+32],B.rage?C.red:C.gold);
        g.shadowBlur=0; g.fillStyle=glow; for(let i=0;i<6;i++)tri([cx-36+i*12,y+42,cx-30+i*12,y+50,cx-24+i*12,y+42],glow); }
      else if(B.kind==5){ g.fillStyle=hit?'#fff':C.peach; g.beginPath(); g.arc(cx,y+bh/2+2,bh/2,0,7); g.fill(); rr(cx-bh/2,y-6,bh,12,6,C.sky); rr(cx+(B.vx>0?8:-26),y,18,6,3,C.sky);
        g.fillStyle=C.ink; g.beginPath(); g.arc(cx-7,y+bh/2,3,0,7); g.arc(cx+7,y+bh/2,3,0,7); g.fill(); g.fillStyle=C.orange; for(const f of[-12,-9,9,12])g.fillRect(cx+f-1,y+bh/2+7,2,2);
        if(B.dashT>0){g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-B.vx*.15,y,bw2,bh);} }
      else if(B.kind==6){ rr(x,y,bw2,bh,10,hit?'#fff':C.sky); g.lineWidth=3; g.strokeStyle=C.ink; g.beginPath(); g.arc(cx-22,y+20,10,0,7); g.moveTo(cx+32,y+20); g.arc(cx+22,y+20,10,0,7); g.moveTo(cx-12,y+20); g.lineTo(cx+12,y+20); g.stroke();
        g.fillStyle=C.ink; g.fillRect(cx-14,y+36,28,4); const sx=B.sh<0?x:x+bw2/2; rr(sx,y+bh+4,bw2/2,10,5,C.gold); g.fillStyle='#fff'; g.fillRect(sx+6,y+bh+6,bw2/2-12,2); }
      else if(B.kind==7){ const r0=bw2/2; g.strokeStyle='rgba(180,160,255,.15)'; g.lineWidth=2; g.beginPath(); g.arc(cx,y+bh/2,260,0,7); g.stroke();
        g.fillStyle='#000'; g.beginPath(); g.arc(cx,y+bh/2,r0,0,7); g.fill(); g.lineWidth=3;
        for(let i=0;i<3;i++){ const sp=t*2*(i%2?-1:1)+i; g.strokeStyle=i%2?C.lavender:'#7b4ab0'; g.beginPath(); g.arc(cx,y+bh/2,r0-8-i*12,sp,sp+4); g.stroke(); }
        g.fillStyle=hit?'#fff':C.lavender; g.beginPath(); g.arc(cx,y+bh/2,8,0,7); g.fill(); }
      else if(B.kind==8){ const gr=g.createLinearGradient(x,y,x+bw2,y); gr.addColorStop(0,'#99aaaa'); gr.addColorStop(.5,'#ffffff'); gr.addColorStop(1,'#99aaaa'); rr(x,y,bw2,bh,6,hit?'#fff':gr);
        g.fillStyle=C.ink; g.fillRect(cx-24,y+10,10,8); g.fillRect(cx+14,y+10,10,8); g.fillStyle='rgba(255,255,255,.6)'; g.fillRect(x+8,y+4,bw2*.3,3); }
      else if(B.kind==9){ g.strokeStyle='rgba(255,140,190,.4)'; g.lineWidth=1; for(const k of bricks)if(k.alive&&k.sum){g.beginPath();g.moveTo(cx,y+bh);g.lineTo(k.x+bw/2,k.y);g.stroke();}
        rr(x,y,bw2,bh,8,hit?'#fff':C.pink); g.fillStyle='rgba(0,0,0,.15)'; for(let q=1;q<3;q++)g.fillRect(x,y+q*bh/3,bw2,2);
        crown([cx-28,y,cx-20,y-18,cx-10,y-6,cx,y-24,cx+10,y-6,cx+20,y-18,cx+28,y],C.gold); g.fillStyle=C.sky; g.beginPath(); g.arc(cx,y-10,3,0,7); g.fill();
        g.fillStyle=C.ink; g.beginPath(); g.arc(cx-20,y+20,4,0,7); g.arc(cx+20,y+20,4,0,7); g.fill(); g.fillRect(cx-12,y+34,24,4); }
      g.restore();
      const hc=['#b8492f','#8d8f94',C.orange,C.lavender,C.gold,C.peach,C.sky,'#7b4ab0','#cccccc',C.pink][B.kind]||C.red;
      rr(9.5,29.5,w-19,11,4,INK); g.fillStyle='#333'; g.fillRect(12,32,w-24,6); g.fillStyle=hc; g.fillRect(12,32,(w-24)*B.hp/B.max,6);
      g.fillStyle='#fff'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g, B.name+' · '+Math.ceil(B.hp)+' HP'+(B.rage?' · RAGE':''),w/2,48); }
    shots.forEach(s=>{ if(s.laser){ if(s.t<.9){ g.fillStyle='rgba(255,80,60,'+(.15+.25*Math.abs(Math.sin(s.t*18)))+')'; g.fillRect(s.x-12,0,24,h); }
        else { g.fillStyle=C.gold; g.fillRect(s.x-14,0,28,h); g.fillStyle='#fff'; g.fillRect(s.x-5,0,10,h); } return; }
      { const r=s.r||5; g.fillStyle=INK; if(s.sq){ rr(g,s.x-r-2,s.y-r-2,r*2+4,r*2+4,3); g.fill(); } else { g.beginPath(); g.moveTo(s.x-r*.75,s.y-r*.4); g.lineTo(s.x-(s.vx||0)*.05,s.y-(s.vy||0)*.05-r*.2); g.lineTo(s.x+r*.75,s.y-r*.4); g.closePath(); g.fill(); g.beginPath(); g.arc(s.x,s.y,r+2,0,7); g.fill(); }   /* 41h: boss shots are drawn (ink rim, a short tail, a shine) */
        g.fillStyle=s.c||C.orange; if(s.sq){ rr(g,s.x-r,s.y-r,r*2,r*2,2); g.fill(); g.fillStyle='rgba(0,0,0,.22)'; g.fillRect(s.x-r+1.5,s.y+r-3.5,r*2-3,2); } else { g.beginPath(); g.arc(s.x,s.y,r,0,7); g.fill(); }
        g.fillStyle='rgba(255,255,255,.6)'; g.beginPath(); g.arc(s.x-r*.35,s.y-r*.35,Math.max(1.2,r*.28),0,7); g.fill(); }
      if(s.home){ g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.arc(s.x,s.y,s.r+3,0,7); g.stroke(); } });
    rings.forEach(q=>{g.strokeStyle=q.c||C.orange;g.globalAlpha=q.t/.3;g.lineWidth=4;g.beginPath();g.arc(q.x,q.y,q.R*(1-q.t/.3)+6,0,7);g.stroke();}); g.globalAlpha=1;
    parts.forEach(p=>{g.fillStyle=p.c;g.globalAlpha=Math.min(1,p.t*2);g.fillRect(p.x-2,p.y-2,4,4);}); g.globalAlpha=1;
    bolts.forEach(o=>{ g.fillStyle=INK; g.fillRect(o.x-3.5,o.y-11.5,7,15); g.fillStyle=C.gold; g.fillRect(o.x-2,o.y-10,4,12); });
    if(A.immortal){g.fillStyle=C.gold;g.fillRect(0,h-4,w,4);}
    padAt(g,px,h-28+(padT>0?2:0),pw,skin,wideT>0); if(laserT>0){g.fillStyle=INK;g.fillRect(px-pw/2+1,h-37,10,9);g.fillRect(px+pw/2-11,h-37,10,9);g.fillStyle='#E0B84A';g.fillRect(px-pw/2+3,h-35,6,6);g.fillRect(px+pw/2-9,h-35,6,6);} if(catchT>0){g.fillStyle='#8FCDBD';g.fillRect(px-pw/2+4,h-31,pw-8,2);}
    { const bc=phaseT>0?C.sky:fireT>0?(Math.sin(performance.now()/50)>0?C.orange:C.red):slowT>0?C.lavender:'#FBF7EE'; const tc=bc=='#FBF7EE'?(BALC[ball]||bc):bc; trail.forEach(q=>{ g.globalAlpha=q.t*1.6; g.fillStyle=tc; g.beginPath(); g.arc(q.x,q.y,R*(.35+q.t*2.4),0,7); g.fill(); }); g.globalAlpha=1;
      if(phaseT>0)g.globalAlpha=.55+.35*Math.sin(performance.now()/40); balls.forEach(b=>ballAt(g,b.x,b.y,ball,bc=='#FBF7EE'?null:bc)); g.globalAlpha=1; }
    pops.forEach(q=>{ g.globalAlpha=Math.min(1,q.t*2.5); g.textAlign='center'; g.font='700 12px '+A.font; g.lineWidth=3; g.strokeStyle=INK; g.strokeText(q.txt,q.x,q.y); g.fillStyle=q.c; A.FT(g,q.txt,q.x,q.y); }); g.globalAlpha=1;
    g.restore(); g.strokeStyle=INK; g.lineWidth=4; rr(g,2,2,w-4,h-4,11); g.stroke();
    g.font='600 13px '+A.font;g.textAlign='left';const lvT=mode=='w'?'WALL '+level+'/'+WALLS.length:mode=='r'?'RUSH '+level:'LV '+level; g.fillStyle=C.lime;A.FT(g, lvT,12,24);
    if(mode=='r'){ const x0=26+g.measureText(lvT).width, red=rT<=10; clockAt(g,x0,19,rT/RUSH_T,red); g.fillStyle=red&&Math.sin(performance.now()/120)>0?'#F2B8AC':'#FBF7EE'; g.font='700 14px '+A.font; A.FT(g,Math.ceil(rT)+' s',x0+13,24); }
    else { const x0=20+g.measureText(lvT).width, n=Math.min(lives,5); for(let i=0;i<n;i++){ g.fillStyle=INK; g.beginPath(); g.arc(x0+i*15,19,6.3,0,7); g.fill(); g.fillStyle=lives==1?'#D9503F':'#FBF7EE'; g.beginPath(); g.arc(x0+i*15,19,4.6,0,7); g.fill(); } if(lives>5){ g.fillStyle='#FBF7EE'; A.FT(g,'+'+(lives-5),x0+5*15-4,24); } }
    g.textAlign='right'; if(combo>1){ g.fillStyle=combo>=250?C.pink:combo>=50?C.orange:combo>=10?C.gold:C.lime; g.font='700 '+Math.round(Math.min(22,13+Math.log2(combo)*1.2))+'px '+A.font; A.FT(g, 'COMBO ×'+combo,w-12,22); g.fillRect(w-112,26,100*Math.max(0,comboT)/4,3); }
    { const act=[fireT>0&&'FIRE '+Math.ceil(fireT),laserT>0&&'LASER '+Math.ceil(laserT),catchT>0&&'MAGNET '+Math.ceil(catchT),bombN>0&&'BOMB ×'+bombN,wideN>0&&'WIDE ×'+wideN].filter(Boolean).join('  ·  '); if(act){g.font='600 11px '+A.font;g.textAlign='left';g.fillStyle='#fff';A.FT(g, act,12,h-8);} }
    if(mode!='c'){ g.font='600 12px '+A.font; g.textAlign='right'; g.fillStyle='#FBF7EE'; A.FT(g,mode=='r'?'BRICKS '+rBr+' · RUSH SCORE '+A.fmt(score):'WALL SCORE '+A.fmt(score),w-12,h-8); }
    if(state=='play'){ g.fillStyle=INK; rr(g,PB.x,PB.y,PB.w,PB.h,8); g.fill(); g.fillStyle='#FBF7EE'; rr(g,PB.x+2,PB.y+2,PB.w-4,PB.h-4,6); g.fill(); g.fillStyle=INK; rr(g,PB.x+10,PB.y+6.5,4,11,1.5); g.fill(); rr(g,PB.x+18,PB.y+6.5,4,11,1.5); g.fill(); }
    if(state=='play'&&cntT>0){ const cx=w/2, cy=h/2-24, f=cntT/.9; g.fillStyle=INK; g.beginPath(); g.arc(cx,cy,31,0,7); g.fill(); g.fillStyle='#FBF7EE'; g.beginPath(); g.arc(cx,cy,27,0,7); g.fill(); g.fillStyle='#E0B84A'; g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,27,-Math.PI/2,-Math.PI/2+f*Math.PI*2); g.closePath(); g.fill(); g.fillStyle='#FBF7EE'; g.beginPath(); g.arc(cx,cy,17,0,7); g.fill(); g.fillStyle='#015640'; g.font='700 13px '+A.font; g.textAlign='center'; A.FT(g,'GO',cx,cy+5); }
    if(state=='play'&&cntT<=0&&balls.some(b=>b.stuck)){g.textAlign='center';g.fillStyle='#fff';g.font='500 13px '+A.font;A.FT(g, TOUCH?'Tap to launch':'Space or click to launch',w/2,h-50);}
    if(state=='play'&&banner&&banner.t>0){g.globalAlpha=Math.min(1,banner.t);g.textAlign='center';g.fillStyle=C.lime;let fs=34;g.font='700 '+fs+'px '+A.font;while(g.measureText(banner.txt).width>w-24&&fs>14){fs-=2;g.font='700 '+fs+'px '+A.font;}A.FT(g, banner.txt,w/2,h/2+40);
      if(banner.sub){g.fillStyle='#fff';g.font='500 15px '+A.font;A.FT(g, banner.sub,w/2,h/2+66,w-24);} g.globalAlpha=1;}
    if(state=='ready')overlay(resumed?'PAUSED':'BREAKOUT',resumed?[mode=='r'?'Brick Rush · '+Math.ceil(rT)+' s left · '+rBr+(rBr==1?' brick':' bricks')+' so far':(mode=='w'?'Wall '+level+' of '+WALLS.length:'Level '+level)+' · '+lives+(lives==1?' life':' lives'),TOUCH?'Tap to continue':'Space or click to continue']:['Break every brick to clear the level.',TOUCH?'Slide a finger to move the paddle.':'Mouse or arrow keys move the paddle.','Catch the power-ups that fall.',TOUCH?'Tap to start':'Space or click to start']);
    if(state=='ready'&&!resumed&&mode=='c'&&!helpOpen&&!recBad&&mPts()>0){ const pt=mPts(), tx='Medal points '+pt+' of '+MD.length*3; g.font='700 13px '+A.font; const tw=g.measureText(tx).width, x0=w/2-(tw+22)/2; medal(g,Math.max.apply(null,MD.map(mdOf)),x0+8,h/2+60,.62); g.textAlign='left'; g.fillStyle='#F6E3A1'; A.FT(g,tx,x0+22,h/2+68); g.textAlign='center'; }   /* 48r: the medal points on the start screen */
    if(state=='dead'&&mode=='r'){ const L=['Bricks '+rBr+' · rush score '+A.fmt(score)+(rNew?' · NEW BEST':''),rMed>=3?'Gold medal':rMed?MEDN[rMed]+' medal · '+MEDN[rMed+1]+' at '+RMED[rMed]+' bricks':'Bronze medal at '+RMED[0]+' bricks','Most bricks '+rn('rk')+' · best rush score '+A.fmt(rn('rs'))].concat(news(),[TOUCH?'Tap to try again':'Space or click to try again']); overlay('TIME IS UP',L,'#F6D45A'); medal(g,rMed,w/2,h/2-70-L.length*11-52,1.5); }
    else if(state=='dead'&&mode=='w'){ const L=['Walls cleared '+wallRun+' of '+(WALLS.length-wallFrom+1)+' · wall score '+A.fmt(score)].concat(wallFrom>1?['Started at wall '+wallFrom+': walls count, the score does not']:[],['Best run '+rn(WK('wb'))+(rn(WK('wb'))==1?' wall':' walls')+' · best wall score '+A.fmt(rn(WK('ws')))],news(),[TOUCH?'Tap to try again':'Space or click to try again']); overlay(wallsAll?(wallFrom>1?'LAST WALL CLEARED':'EVERY WALL CLEARED'):SETN[wset].toUpperCase(),L,'#F6D45A'); if(newMd)medal(g,newMd,w/2,h/2-70-L.length*11-50,1.3); }
    else if(state=='dead'){ const L=['Level '+level+' · score '+A.fmt(score),'Bricks '+A.fmt(runBricks)+' · power-ups '+runPw+(runBoss?' · bosses '+runBoss:''),'Best level '+(rn('bl')||1)+' · best score '+A.fmt(rn('bs'))].concat(news(),[TOUCH?'Tap to play again':'Space or click to play again']); overlay('GAME OVER',L,'#F6D45A'); if(newMd)medal(g,newMd,w/2,h/2-70-L.length*11-50,1.3); }
  });
  A._dbg=A._dbg||{}; A._dbg.breakout={ gp:()=>({sureT,wallFrom,LB,sideP:sideP(),rings:rings.length,trailOpen:trailOpen(),TRAIL_NEED,MD:MD.map(e=>e.k+':'+e.lim.join('/')).join(' '),md:MD.map(mdOf).join(''),mpts:mPts(),SKY_NEED,skyOpen:skyOpen(),skyOn,newMd,newMdN,skyNew,nws:news(),wset,hSet,campOpen:campOpen(),CAMP_NEED,ball,newBl,bl:BL.map(e=>e.k+(e.ok()?1:0)).join(),BALL_BR,BALL_BO,BALL_WC,foc:(document.activeElement&&document.activeElement.dataset&&(document.activeElement.dataset.gp||document.activeElement.dataset.sk||document.activeElement.dataset.bl))||'',fv:(()=>{ try{ return !!document.activeElement.matches(':focus-visible'); }catch(e){ return false; } })(),rT,rBr,rMed,rNew,RB,rushOpen:rushOpen(),RUSH_T,RUSH_NEED,RUSH_CAP,RMED,cracked:bricks.filter(k=>k.alive&&k.max>1&&k.hp<k.max).length,mode,paused,cntT,wallRun,wallsAll,bad:!!badSnap,PB,WB,helpPage,shots:shots.length,wallsOpen:wallsOpen(),st:state,level,score,lives,combo,px,pw,skin,newSk,rec:REC,recBad,HB,touch:TOUCH,helpOpen,overT,quizzing,resumed,pops:pops.map(q=>q.txt),parts:parts.length,trail:trail.length,shT,balls:balls.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,stuck:!!b.stuck})),drops:drops.map(d=>d.k),alive:bricks.filter(k=>k.alive).length,boss:boss&&boss.hp>0?boss.name:null,wideN,slowT,fireT,laserT,catchT,bombN,banTxt:banner&&banner.t>0?banner.txt+' '+(banner.sub||''):'',run:[runBricks,runPw,runBoss]}),
    help:pg=>openHelp(pg), end:()=>endSide(), art:{dawnAt,medal,ballAt}, rush:()=>beginRush(), vis:()=>onVis(), dmg:()=>{ const k=bricks.find(q=>q.alive&&q.max>1&&q.hp>1); if(k)hitBrick(k,1); return k?{hp:k.hp,max:k.max}:null; }, walls:(st,from)=>beginWalls(st,from), w2:()=>WALLS2, w3:()=>WALLS3, back:()=>backToClassic(), pause:()=>setPause(), snapNow:()=>snapFn(), shoot:()=>{ shots.push({x:150,y:200,vx:0,vy:40,c:C.orange,r:7},{x:240,y:200,vx:30,vy:40,c:C.lavender,r:5},{x:330,y:200,vx:0,vy:40,c:'#c0603f',r:9,sq:1}); bolts.push({x:200,y:300}); }, drop:k=>drops.push({x:px,y:h-40,k}), hit:()=>{ const k=bricks.find(q=>q.alive&&q.hp<=1&&!q.tnt); if(k)hitBrick(k,1); return !!k; }, clear:()=>{ bricks.forEach(k=>k.alive=0); if(boss)boss.hp=0; }, lose:()=>{ balls.forEach(b=>{ b.stuck=false; b.vx=0; b.vy=300; b.y=h+20; }); },
    pad:()=>{ const b=balls[0]; b.stuck=false; b.x=px+10; b.y=h-36; b.vx=0; b.vy=300; }, set:o=>{ if(o.lives!=null)lives=o.lives; if(o.overT!=null)overT=o.overT; if(o.level!=null)level=o.level; if(o.px!=null)px=o.px; if(o.cntT!=null)cntT=o.cntT; if(o.sureT!=null)sureT=o.sureT; if(o.rT!=null)rT=o.rT; if(o.rBr!=null)rBr=o.rBr; if(o.rec)Object.assign(REC,o.rec); if(o.ball)ball=o.ball; if(o.quiet){ md0=MD.map(mdOf); skyHad=skyOpen(); skyOn=skyNow(); } if(o.combo!=null)combo=o.combo; }, news:()=>ballNews(), boss:()=>onBoss() };
  return()=>{A.breakoutAdmin=null; if(A.admins) delete A.admins.breakout;offK();offL();window.removeEventListener('blur',onBlur);document.removeEventListener('visibilitychange',onVis);c.removeEventListener('pointerdown',md);c.removeEventListener('pointermove',mm);window.removeEventListener('keydown',helpKey,true);closeHelp();saveRec();if(A._dbg)delete A._dbg.breakout;window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd);};
}});

A.register('flappy', { mount(host, api){
  if(A.edu&&A.edu.on&&A.flapMath) return A.flapMath(host,api);
  // 39h (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp='fl-wrap'; host.appendChild(wrap);
  const U = k => (A.upg && A.upg[k]) || 0;
  const {c,g,w,h}=A.canvas(wrap), GAP=A.D(175,140,112)+14*U('gap'), PW=56, BX=110, GROUND=h-34; c.style.touchAction='none';
  let y,vy,pipes,score,t,state='ready',resumed=false,shields=0,inv=0,parts=[],scroll=0,flapT=0;
  // ---- 39h (Games Polish, lap 1): drawn sky, logs and bird, finger flap, hit feel, records, looks, How to play card ----
  const INK='#2B2A26', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), HB={x:w/2-72,y:h-128,w:144,h:36};
  const rr=(q,x,y,W,H,r)=>{ q.beginPath(); if(q.roundRect)q.roundRect(x,y,W,H,r); else q.rect(x,y,W,H); };
  // records live on this device only (like wl-breakout-rec, wl-cross-rec). They only ever go up.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-flappy-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-flappy-rec',JSON.stringify(REC)); }catch(e){} };
  const up=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, inc=k=>{ REC[k]=rn(k)+1; };
  // ---- 45i (Games Polish, lap 4): MEDALS for Firefly Night and Windy Ridge (read from the best scores players already have: no new save field), the Crown bird, leaves in the wind, Tab stays inside the card, H closes it ----
  const NMED=[8,20,40], WMED=[6,15,30], MEDN=['Bronze','Silver','Gold'], MEDC=[['#C08552','#E6BE9A'],['#AEB4BA','#EEF0F1'],['#E0B84A','#FBF0C4']]; let newMed='';
  const medOf=(v,L)=>v>=L[2]?3:v>=L[1]?2:v>=L[0]?1:0, medN=()=>medOf(rn('nb'),NMED), medW=()=>medOf(rn('wb'),WMED), crownOpen=()=>medN()>=3||medW()>=3;
  const medLine=(m,L)=>newMed?'New medal: '+newMed+'!':m>=3?'Gold medal':(m?MEDN[m-1]+' medal. ':'')+MEDN[m]+' medal at '+L[m]+' points';
  const medUp=(m0,m1,c0)=>{ if(m1<=m0)return; newMed=MEDN[m1-1]; say(newMed.toUpperCase()+' MEDAL'); try{ A.tone(784,.09,'triangle',.05); A.tone(1047,.13,'triangle',.045); }catch(e){}
    if(!c0&&crownOpen()){ REC.sk='crown'; skin='crown'; newSk='Crown'; say('NEW LOOK: CROWN'); } saveRec(); };
  const leaves=[...Array(7)].map((_,i)=>({x:(i*83+20)%520,y:60+((i*131)%330),r:i*1.3,vy:0,c:['#C8703F','#D9A03F','#9A6A3A'][i%3]}));
  const SK=[{k:'plain',n:'Sunny',need:0},{k:'blue',n:'Bluebird',need:10},{k:'red',n:'Redbird',need:25},{k:'gold',n:'Gold Star',need:50},{k:'glow',n:'Glow Wing',night:15},{k:'scarf',n:'Red Scarf',wind:12},{k:'crown',n:'Crown',crown:1}];   // looks, earned by the most logs passed in one flight
  const SKC={plain:['#E8B83F','#F6E3A1','#D98A3A'],blue:['#6FA8CF','#EAF1F2','#4F86AD'],red:['#D9624F','#F2D2B8','#B8473A'],gold:['#E0B84A','#FBF7EE','#F6D45A'],glow:['#5B5578','#F6E58A','#3F3A5C'],scarf:['#E9D9A6','#FBF7EE','#B9A26A'],crown:['#A6789B','#F2E3D0','#7E5676']};
  const skOpen=e=>e.crown?crownOpen():e.wind?rn('wb')>=e.wind:e.night?rn('nb')>=e.night:rn('bs')>=e.need;   /* 41p: the fifth look is earned in Firefly Night */
  const skNow=()=>{ const e=SK.find(q=>q.k==REC.sk); return e&&skOpen(e)?e.k:'plain'; };
  let skin=skNow(), helpOpen=false, helpEl=null, overT=0, pops=[], shT=0, newSk='', runFlaps=0, runSaves=0, pb0=0, saidBest=false, ban=null, banQ=[], lastFlap=0, duskT=0, nightT=0, dbgFloat=false;
  // ---- 41p (Games Polish, lap 2): FIREFLY NIGHT (a second course with its own score), pause, checked save, card tabs ----
  // mode 'c' is Flapper as it always was. Mode 'n' never reaches api.score / api.over, pays nothing and is never the saved flight.
  let mode='c', flies=[], runFlies=0, nLogs=0, nSeen=0, tm=0, badSnap=null, paused=false, helpAt=0, helpPage=0;
  const NEED_N=10, NB={x:w/2-72,y:h-84,w:144,h:36}, PB={x:w/2+74,y:40,r:15};
  const nightOpen=()=>rn('bs')>=NEED_N, sc=v=>{ if(mode=='c')api.score(v); }, fresh=()=>performance.now()-helpAt<350;
  const inB=(B,qx,qy)=>qx>=B.x&&qx<=B.x+B.w&&qy>=B.y&&qy<=B.y+B.h;
  const showNB=()=>state!='play'&&!(state=='ready'&&resumed)&&!(state=='dead'&&overT>0);
  // ---- 43p (Games Polish, lap 3): WINDY RIDGE (a third course: gusts push the bird, own best score, no tickets), H / Enter keys, close calls, the Red Scarf bird ----
  // mode 'w' is like 'n': it never reaches api.score / api.over, pays nothing and is never the saved flight.
  const WIND_NEED=10, WIND_LOOK=12, GUST_PUSH=330, WB={x:w/2-72,y:h-172,w:144,h:36};
  let kbFoc=false, gPh=0, gT=3.5, gDir=1, gLast=0, gSame=0, runGusts=0, closeN=0; const streaks=[...Array(9)].map((_,i)=>({x:(i*67)%480,y:36+((i*113)%370),l:26+(i%3)*12}));
  const windOpen=()=>rn('nb')>=WIND_NEED, showWB=()=>showNB()&&mode=='c'&&nightOpen(), pgOf=()=>mode=='n'?1:mode=='w'?2:0;
  // ---- 47e (Games Polish, lap 5): a MEDALS page (six medals read from the records players already have), the Ribbon Trail for 6 medal points, Give up on the pause screen of the two side courses, five banners can wait ----
  const MDS=[{k:'bs',n:'Log Hopper',lab:'Most logs in a flight',lim:[10,25,50]},{k:'lg',n:'Long Hauler',lab:'Logs passed in all',lim:[100,400,1500]},{k:'cl',n:'Close Shaver',lab:'Close calls',lim:[5,25,100]},{k:'nb',n:'Night Flier',lab:'Best on Firefly Night',lim:NMED,old:1},{k:'nf',n:'Firefly Friend',lab:'Fireflies caught',lim:[10,50,200]},{k:'wb',n:'Ridge Rider',lab:'Best on Windy Ridge',lim:WMED,old:1}];
  const TRAIL_NEED=6, GV={x:w/2-72,y:h-84,w:144,h:36}, mdOf=e=>recBad?0:medOf(rn(e.k),e.lim), mPts=()=>MDS.reduce((n,e)=>n+mdOf(e),0), trailOpen=()=>mPts()>=TRAIL_NEED, trailNow=()=>trailOpen()&&rn('tr')==1;
  let md0=MDS.map(mdOf), trailOn=trailNow(), trail=[], gave=false, newMd='', trailNew=false;   /* md0: the steps already seen, filled at mount, so old bests are never announced */
  const medCheck=()=>{ let ch=false; MDS.forEach((e,i)=>{ const m=mdOf(e); if(m<=md0[i])return; md0[i]=m; ch=true; if(e.old)return;   /* the two side-course medals are announced by medUp, as before */
      newMd=MEDN[m-1]+' medal: '+e.n; say(MEDN[m-1].toUpperCase()+' MEDAL: '+e.n.toUpperCase()); try{ A.tone(784,.09,'triangle',.05); A.tone(1047,.13,'triangle',.045); }catch(e2){} });
    if(ch&&REC.tr==null&&trailOpen()){ REC.tr=1; trailOn=true; trailNew=true; say('NEW: RIBBON TRAIL'); }
    if(ch&&REC.sn==null&&snowOpen()){ REC.sn=1; snowOn=true; snowNew=true; say('NEW: SNOWY HILLS'); } if(ch)saveRec(); };   /* 49t */
  const ribTo=(q,P,ph)=>{ if(P.length<2)return; q.lineCap='round'; q.lineJoin='round'; for(let k=0;k<2;k++){ q.strokeStyle=k?'#C8503F':INK; q.lineWidth=k?4.6:8.6; q.beginPath(); P.forEach((p,i)=>{ const yy=p.y+Math.sin(ph+p.x*.11)*Math.min(3.4,(P[0].x-p.x)*.09); if(i)q.lineTo(p.x,yy); else q.moveTo(p.x,yy); }); q.stroke(); } };
  // give up: only a paused flight of a side course, after the pause's own 0.35 s. It ends that flight and counts nothing (the best score a flight already reached stays).
  const giveUp=()=>{ if(!(state=='ready'&&paused&&mode!='c')||overT>0||helpOpen)return false; gave=true; state='dead'; paused=false; resumed=false; overT=.7; vy=0; trail=[]; saveRec(); return true; };
  // ---- 49t (Games Polish, lap 6): SNOWY HILLS (a winter ground for 9 medal points, a switch on the Medals page), a BEST sign on the pair of logs that beats your record, a 'next' line on the end screen ----
  const SNOW_NEED=9, snowOpen=()=>mPts()>=SNOW_NEED, snowNow=()=>snowOpen()&&rn('sn')==1;
  let snowOn=snowNow(), snowNew=false; const flakes=[...Array(24)].map((_,i)=>({x:(i*97+13)%480,y:(i*61+7)%440,r:1.5+(i%3)*.7,p:i*1.3}));
  // the pair that would be a new best: the k-th pair not yet passed, k = best - score (Flapper only; nothing is stored on the logs, so the save is as before)
  const bestPipe=()=>{ if(mode!='c'||pb0<=0||A.immortal||state=='dead')return null; const k=pb0-score; if(k<0)return null; return pipes.filter(p=>!p.p)[k]||null; };
  const signAt=(q,x,py)=>{ q.lineJoin='round'; q.fillStyle=INK; rr(q,x-24.5,py-11.5,49,23,6); q.fill(); q.fillStyle='#F6E3A1'; rr(q,x-22,py-9,44,18,4); q.fill(); q.fillStyle=INK; q.beginPath(); q.arc(x-17,py,1.6,0,7); q.arc(x+17,py,1.6,0,7); q.fill(); q.fillStyle='#015640'; q.font='700 11px '+A.font; q.textAlign='center'; q.fillText('BEST',x,py+4); };
  const nextLine=()=>{ if(recBad||A.immortal)return ''; const bs=rn('bs'), e=SK.find(q=>q.need&&bs<q.need); return e?'Next bird: '+e.n+' at '+e.need+' logs':'Medal points: '+mPts()+' of '+MDS.length*3; };
  const sumLine=()=>'Flaps '+A.fmt(runFlaps)+(runSaves?', shield saves '+runSaves:'')+(closeN?', close calls '+closeN:'');   /* the end screen's second line: close calls are new */
  const clouds=[...Array(6)].map((_,i)=>({x:i*95+Math.random()*40,y:30+Math.random()*120,s:.6+Math.random()*.6}));
  const stars=[...Array(26)].map((_,i)=>({x:(i*73+31)%472+4,y:(i*47+13)%210+8,r:1+(i%3)*.5,p:i*1.7}));
  const reset=()=>{y=h/2;vy=0;pipes=[];score=0;t=0;resumed=false;shields=U('shield');inv=0;parts=[];sc(0);runFlaps=0;runSaves=0;newSk='';newMed='';pb0=rn(mode=='n'?'nb':mode=='w'?'wb':'bs');gPh=0;gT=3.5;gLast=0;gSame=0;runGusts=0;closeN=0;flies=[];runFlies=0;nLogs=0;nSeen=0;tm=0;paused=false;saidBest=false;ban=null;banQ=[];pops=[];gave=false;newMd='';trailNew=false;trail=[];snowNew=false;};reset();
  // 41p: a save is checked before it is used. One that fails is never played and never thrown away: it is handed back as it was until a new Flapper flight starts.
  const okSnap=o=>{ if(!o||typeof o!='object'||Array.isArray(o))return false; const f=v=>typeof v=='number'&&v===v&&Math.abs(v)<1e7;
    if(!f(o.y)||o.y<-60||o.y>h+60)return false; if(!f(o.score)||o.score<0||o.score!=Math.floor(o.score))return false; if(o.shields!=null&&(!f(o.shields)||o.shields<0||o.shields>99))return false;
    return Array.isArray(o.pipes)&&o.pipes.length<=40&&o.pipes.every(p=>p&&typeof p=='object'&&f(p.x)&&f(p.gy)); };
  if(api.resume){ if(okSnap(api.resume)){ const R=api.resume; y=R.y;pipes=R.pipes.map(p=>({x:p.x,gy:p.gy,p:p.p?1:0}));score=R.score;shields=R.shields??U('shield');runFlaps=Math.max(0,R.fl|0);runSaves=Math.max(0,R.sv|0);api.score(score);resumed=true; } else badSnap=api.resume; }
  const snapFn=()=>mode!='c'?(badSnap||null):badSnap?badSnap:state=='play'||(state=='ready'&&resumed)?{y,pipes:pipes.map(p=>({x:p.x,gy:p.gy,p:p.p})),score,shields,fl:runFlaps,sv:runSaves}:null;
  api.snap&&api.snap(snapFn);
  const pop=(x,py,txt,col)=>{ pops.push({x:Math.max(40,Math.min(w-40,x)),y:py,txt,c:col||'#FBF7EE',t:.9}); if(pops.length>12)pops.shift(); };
  const say=txt=>{ if(banQ.length<5)banQ.push(txt); };   /* 47e: five can wait (three used to, and a medal, a new best and a new look in one second lost one) */
  const flap=()=>{ if(helpOpen||overT>0)return; const now=performance.now(); if(now-lastFlap<45)return; lastFlap=now;   /* one press is one flap, even when a tap also arrives as a key */
    if(state=='dead'){reset();state='ready';return;}if(state!='play'&&mode=='c')badSnap=null;state='play';resumed=false;paused=false;vy=-300;flapT=.18;runFlaps++;if(mode=='c')inc('fl');A.sfx('flip');for(let i=0;i<4;i++)parts.push({x:BX-10,y:y+6,vx:-60-Math.random()*60,vy:30+Math.random()*60,t:.4,c:'rgba(255,255,255,.8)',r:3});};
  const offK=A.keys(e=>{ if(e.key==' '||e.key=='ArrowUp'||e.key=='w'||e.key=='W'){ if(e.repeat)return; flap(); }
    else if((e.key=='h'||e.key=='H')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ if(state!='play'&&!helpOpen&&overT<=0)openHelp(pgOf(),0,true); }   /* 43p: H opens How to play (start, paused and end screens; read inside this game only) */
    else if((e.key=='g'||e.key=='G')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)giveUp();   /* 47e: G gives up a paused side-course flight (read inside this game only) */
    else if(e.key=='Enter'&&!e.repeat){ if(state=='play')pause(); else if(state=='ready'&&paused&&overT<=0)flap(); } });   /* 43p: Enter pauses, and goes on from a pause */   /* a held key never starts or restarts a flight, and (41p) it is one flap, not a stream of them */
  const md=e=>{ if(helpOpen)return; const b=c.getBoundingClientRect(), qx=(e.clientX-b.left)*w/b.width, qy=(e.clientY-b.top)*h/b.height;
    if(state=='play'&&Math.hypot(qx-PB.x,qy-PB.y)<=PB.r+7){ pause(); return; }
    if(state=='ready'&&paused&&mode!='c'&&inB(GV,qx,qy)){ giveUp(); return; }
    if(state!='play'&&inB(HB,qx,qy)){ openHelp(pgOf()); return; }
    if(showWB()&&inB(WB,qx,qy)){ wbPress(); return; }
    if(showNB()&&inB(NB,qx,qy)){ nbPress(); return; } flap(); };
  // 41p: pause (the PAUSED screen a loaded flight already had). The button, or leaving the window or the tab, pauses; the next press goes on after 0.35 s.
  const pause=()=>{ if(state!='play')return false; state='ready'; resumed=true; paused=true; overT=.35; return true; };
  const onBlur=()=>{ pause(); }, onVis=()=>{ if(document.hidden)pause(); };
  window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis);
  // 41p: Firefly Night. Both are refused in a flight, in the end screen's wait, under the card, or while a paused or loaded flight waits.
  const nightStart=()=>{ if(state=='play'||overT>0||helpOpen||resumed||!nightOpen())return false; mode='n'; reset(); state='ready'; duskT=1; nightT=1; return true; };
  const nightBack=()=>{ if(state=='play'||overT>0||helpOpen||resumed||mode=='c')return false; mode='c'; reset(); state='ready'; duskT=0; nightT=0; return true; };
  const windStart=()=>{ if(state=='play'||overT>0||helpOpen||resumed||mode=='w'||!windOpen())return false; mode='w'; reset(); state='ready'; duskT=1; nightT=0; return true; };
  const wbPress=()=>{ if(windOpen())windStart(); else openHelp(2); };
  const wGain=()=>{ if(A.immortal)return; const pb=rn('wb'), e=SK[5], m0=medOf(pb,WMED), c0=crownOpen(); up('wb',score); medUp(m0,medW(),c0); if(score>=e.wind&&pb<e.wind){ REC.sk=e.k; skin=e.k; newSk=e.n; say('NEW LOOK: '+e.n.toUpperCase()); saveRec(); }
    if(pb0>0&&score>pb0&&!saidBest){ saidBest=true; say('NEW RIDGE BEST'); } medCheck(); };
  const onPassW=()=>{ nLogs++; pop(BX+34,y-30,'+1'); try{ A.tone(480+(nLogs%10)*40,.06,'triangle',.04); }catch(e){} wGain(); };
  const onGust=()=>{ runGusts++; score++; if(!A.immortal)inc('wg'); pop(BX+44,y-36,'GUST +1','#F6D9A8'); try{ A.tone(660,.07,'sine',.05); A.tone(990,.09,'sine',.04); }catch(e){} wGain(); };
  const gustTick=dt=>{ tm+=dt; gT-=dt; if(gPh==2)vy+=gDir*GUST_PUSH*dt; if(gT>0)return;
    if(gPh==0){ let d=Math.random()<.5?-1:1; if(d==gLast&&gSame>=1)d=-d; gSame=d==gLast?gSame+1:0; gLast=d; gDir=d; gPh=1; gT=1; try{ A.tone(d<0?560:300,.14,'sine',.04); }catch(e){} }   /* a warning second first; never three gusts the same way in a row */
    else if(gPh==1){ gPh=2; gT=1.6; } else { gPh=0; gT=2.6+Math.random()*1.6; onGust(); } };
  // 43p: a close call (the bird came within 9 px of a log and got through): a pop and a count, nothing else
  const onClose=()=>{ closeN++; if(!A.immortal&&mode=='c')inc('cl'); pop(BX+30,y+40,'CLOSE!','#F6D45A'); try{ A.tone(1040,.05,'triangle',.035); }catch(e){} if(!A.lowFx)for(let i=0;i<5;i++)parts.push({x:BX+6,y,vx:-40-Math.random()*90,vy:(Math.random()-.5)*160,t:.35,c:'#F6D45A',r:2}); medCheck(); };
  const nbPress=()=>{ if(mode!='c')nightBack(); else if(nightOpen())nightStart(); else openHelp(1); };
  const mkN=()=>{ const n=nSeen++, a=n<2?0:Math.min(46,10+n*3), room=Math.max(0,GROUND-GAP-120-2*a), g0=70+a+Math.random()*room;   /* the first two pairs stand still */
    flies.push({x:w+PW/2+A.D(120,150,185)*.7,y:Math.max(64,Math.min(GROUND-64,g0+GAP/2+(Math.random()-.5)*150)),ph:Math.random()*7});
    return {x:w,gy:g0,g0,a,ph:Math.random()*7,p:0}; };
  const nGain=()=>{ if(A.immortal)return; const pb=rn('nb'), e=SK[4], m0=medOf(pb,NMED), c0=crownOpen(); up('nb',score); medUp(m0,medN(),c0); if(score>=e.night&&pb<e.night){ REC.sk=e.k; skin=e.k; newSk=e.n; say('NEW LOOK: '+e.n.toUpperCase()); saveRec(); }
    if(pb0>0&&score>pb0&&!saidBest){ saidBest=true; say('NEW NIGHT BEST'); } medCheck(); };
  const onPassN=()=>{ nLogs++; pop(BX+34,y-30,'+1'); try{ A.tone(440+(nLogs%10)*40,.06,'triangle',.04); }catch(e){} nGain(); };
  const onFly=f=>{ runFlies++; score+=2; if(!A.immortal)inc('nf'); pop(f.x,f.y-16,'+2','#F6E58A'); try{ A.tone(880,.07,'sine',.05); A.tone(1175,.09,'sine',.04); }catch(e){}
    if(!A.lowFx)for(let i=0;i<9;i++){ const an=Math.random()*7, s2=50+Math.random()*90; parts.push({x:f.x,y:f.y,vx:Math.cos(an)*s2,vy:Math.sin(an)*s2-40,t:.5,c:'#F6E58A',r:2+Math.random()*2}); } nGain(); };
  c.addEventListener('pointerdown',md);   /* pointer events: a finger flaps the moment it lands (was mousedown) */
  const burst=(col,n)=>{for(let i=0;i<n;i++){const a=Math.random()*7,sp=80+Math.random()*160;parts.push({x:BX,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:.6,c:col,r:2+Math.random()*3});}};
  // the hooks the old rule lines call: they only count, draw and make sound
  const onPass=()=>{ inc('lg'); let got=null; if(!A.immortal){ const pb=rn('bs'); up('bs',score); for(const e of SK) if(e.need&&score>=e.need&&pb<e.need)got=e; }
    pop(BX+34,y-30,'+1'); try{ A.tone(520+(score%10)*44,.06,'triangle',.04); }catch(e){}
    if(score%10==0)say(score+' LOGS'); if(!A.immortal&&pb0>0&&score>pb0&&!saidBest){ saidBest=true; say('NEW BEST'); }
    if(got){ REC.sk=got.k; skin=got.k; newSk=got.n; say('NEW LOOK: '+got.n.toUpperCase()); saveRec(); } medCheck(); };
  const onShield=()=>{ runSaves++; if(mode=='c')inc('sv'); pop(BX+40,y-34,'SHIELD! '+shields+' left','#BFE3F5'); if(!A.lowFx)shT=.2; };
  const endRun=()=>{ overT=.7; inc(mode=='c'?'g':mode=='w'?'wf':'ng'); saveRec(); if(!A.lowFx){ shT=.3; for(let i=0;i<7;i++)parts.push({x:BX,y,vx:(Math.random()-.5)*220,vy:-60-Math.random()*150,t:.9,c:SKC[skin][2],r:5,f:1+Math.random()*5}); } vy=-170; };   /* 41p: feathers fly off */
  function hit(){ if(inv>0)return; if(shields>0){shields--;inv=1.3;vy=-220;burst('#9fd8ff',22);A.sfx('hit');onShield();return;} die(); }
  function die(){if(state!='play')return;if(A.immortal){if(y>GROUND-16){y=GROUND-16;vy=-300;}if(y<0){y=1;vy=0;}return;}state='dead';burst(SKC[skin][0],26);A.sfx('over');endRun();if(mode=='c')api.over(score);}
  const mix=(a,b,k)=>{ const pa=parseInt(a.slice(1),16), pb=parseInt(b.slice(1),16), ch=s=>Math.round(((pa>>s)&255)+(((pb>>s)&255)-((pa>>s)&255))*k); return '#'+((1<<24)|(ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).slice(1); };
  const starAt=(q,x,py,R)=>{ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?R*.45:R; q.lineTo(x+Math.cos(a)*r,py+Math.sin(a)*r); } q.closePath(); };
  // the bird, drawn at 0,0 facing right (the card uses it too)
  const birdAt=(q,sk,wing,down)=>{ const [body,belly,wg]=SKC[sk]||SKC.plain; q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=2.5;
    if(sk=='glow'){ q.fillStyle='rgba(246,229,138,.3)'; q.beginPath(); q.arc(0,3,23,0,7); q.fill(); }
    q.fillStyle=wg; q.beginPath(); q.moveTo(-13,-3); q.lineTo(-26,-8); q.lineTo(-23,0); q.lineTo(-27,6); q.lineTo(-13,5); q.closePath(); q.fill(); q.stroke();
    if(sk=='red'){ q.fillStyle=body; q.beginPath(); q.moveTo(-6,-11); q.lineTo(-9,-22); q.lineTo(-1,-17); q.lineTo(2,-23); q.lineTo(6,-11); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle=body; q.beginPath(); q.ellipse(0,0,16,14,0,0,7); q.fill(); q.stroke();
    q.fillStyle=belly; q.beginPath(); q.ellipse(3,6,9,5.5,0,0,7); q.fill();
    q.fillStyle='#D98A3A'; q.beginPath(); q.moveTo(13,-2); q.lineTo(25,2); q.lineTo(13,7); q.closePath(); q.fill(); q.stroke();
    q.fillStyle=wg; q.beginPath(); q.ellipse(-5,1+wing*.3,9,5.5,wing/20,0,7); q.fill(); q.lineWidth=2; q.stroke();
    if(sk=='scarf'){ q.fillStyle='#C8503F'; q.lineWidth=2; q.beginPath(); q.moveTo(-3,6); q.lineTo(-21,9+wing*.35); q.lineTo(-17,13.5+wing*.2); q.lineTo(-23,18+wing*.35); q.lineTo(-3,12.5); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(-6,5.5); q.quadraticCurveTo(4,11,13.5,7); q.lineTo(12,12.5); q.quadraticCurveTo(3,16,-6,11.5); q.closePath(); q.fill(); q.stroke(); }
    if(down){ q.lineWidth=2.2; q.beginPath(); q.moveTo(4.5,-8); q.lineTo(10.5,-2); q.moveTo(10.5,-8); q.lineTo(4.5,-2); q.stroke(); }
    else { q.fillStyle='#fff'; q.beginPath(); q.arc(7,-5,5,0,7); q.fill(); q.lineWidth=1.8; q.stroke(); q.fillStyle=INK; q.beginPath(); q.arc(8.6,-5,2.3,0,7); q.fill(); }
    if(sk=='gold'){ q.fillStyle='#FBF7EE'; q.lineWidth=1.3; starAt(q,-1,-15,6.5); q.fill(); q.stroke(); }
    if(sk=='crown'){ q.fillStyle='#E0B84A'; q.lineWidth=1.8; q.beginPath(); q.moveTo(-9.5,-12); q.lineTo(-11.5,-23); q.lineTo(-6,-18); q.lineTo(-1,-25.5); q.lineTo(4,-18); q.lineTo(9.5,-23); q.lineTo(7.5,-12); q.closePath(); q.fill(); q.stroke(); q.fillStyle='#C8503F'; q.beginPath(); q.arc(-1,-16,1.8,0,7); q.fill(); }
    if(sk=='blue'){ q.fillStyle='#EAF1F2'; q.beginPath(); q.arc(-1,-12.5,2.2,0,7); q.arc(4,-13,1.6,0,7); q.fill(); } };
  const bubbleAt=(q,x,py,r)=>{ q.fillStyle='rgba(191,227,245,.5)'; q.strokeStyle=INK; q.lineWidth=2; q.beginPath(); q.arc(x,py,r,0,7); q.fill(); q.stroke(); q.strokeStyle='#fff'; q.lineWidth=1.6; q.beginPath(); q.arc(x,py,r-3.5,3.5,4.6); q.stroke(); };
  // 45i art: a medal (two ribbon tails, a disc with a star; lv 1 bronze, 2 silver, 3 gold, 0 a dashed empty place) and a leaf
  const medalAt=(q,x,py,s,lv)=>{ q.save(); q.translate(x,py); q.scale(s,s); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK;
    if(!lv){ q.lineWidth=2; q.setLineDash([3.5,3.5]); q.beginPath(); q.arc(0,3,9,0,7); q.stroke(); q.setLineDash([]); q.restore(); return; }
    q.lineWidth=2; q.fillStyle='#C8503F'; q.beginPath(); q.moveTo(-9,-13); q.lineTo(-2.5,-13); q.lineTo(2,-2); q.lineTo(-4.5,-2); q.closePath(); q.fill(); q.stroke(); q.fillStyle='#4F86AD'; q.beginPath(); q.moveTo(9,-13); q.lineTo(2.5,-13); q.lineTo(-2,-2); q.lineTo(4.5,-2); q.closePath(); q.fill(); q.stroke();
    q.fillStyle=MEDC[lv-1][0]; q.beginPath(); q.arc(0,4,9.5,0,7); q.fill(); q.stroke(); q.fillStyle=MEDC[lv-1][1]; q.lineWidth=1.2; starAt(q,0,4,5.6); q.fill(); q.stroke(); q.restore(); };
  const leafAt=(q,col)=>{ q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=1.8; q.fillStyle=col; q.beginPath(); q.moveTo(-8,0); q.quadraticCurveTo(0,-8,9,0); q.quadraticCurveTo(0,8,-8,0); q.closePath(); q.fill(); q.stroke(); q.lineWidth=1.3; q.beginPath(); q.moveTo(-12,0); q.lineTo(5,0); q.stroke(); };
  // 41p art: a firefly (drawn at 0,0), the two arrows that mark a sliding log, the pause button
  const flyAt=(q,gl)=>{ q.lineJoin='round'; q.fillStyle='rgba(246,229,138,'+(.16+.14*gl)+')'; q.beginPath(); q.arc(-3,2,17+3*gl,0,7); q.fill(); q.fillStyle='rgba(246,229,138,'+(.25+.2*gl)+')'; q.beginPath(); q.arc(-4,2,10,0,7); q.fill();
    q.strokeStyle=INK; q.lineWidth=1.8; q.fillStyle='rgba(234,241,242,.85)'; q.beginPath(); q.ellipse(-2,-7,7,3.6,-.5,0,7); q.fill(); q.stroke(); q.beginPath(); q.ellipse(4,-7,6,3.2,.4,0,7); q.fill(); q.stroke();
    q.lineWidth=2; q.fillStyle='#F6E58A'; q.beginPath(); q.ellipse(-5,2,6.5,5,0,0,7); q.fill(); q.stroke(); q.fillStyle='#5A4636'; q.beginPath(); q.ellipse(3,1,6,4.6,0,0,7); q.fill(); q.stroke();
    q.fillStyle=INK; q.beginPath(); q.arc(9.5,0,3.4,0,7); q.fill(); q.fillStyle='#fff'; q.beginPath(); q.arc(10.6,-.8,1.1,0,7); q.fill(); };
  const arrows=(q,x,py)=>{ q.strokeStyle=INK; q.lineWidth=5.5; q.lineCap='round'; q.lineJoin='round'; for(let k=0;k<2;k++){ q.strokeStyle=k?'#F6E58A':INK; q.lineWidth=k?2.6:6; q.beginPath(); q.moveTo(x-7,py-5); q.lineTo(x,py-12); q.lineTo(x+7,py-5); q.moveTo(x-7,py+5); q.lineTo(x,py+12); q.lineTo(x+7,py+5); q.stroke(); } };
  // 43p art: two chevrons that show which way a gust blows (dir -1 up, 1 down), and a small wind curl
  const chev=(q,x,py,dir,s,col)=>{ q.lineCap='round'; q.lineJoin='round'; for(let k=0;k<2;k++){ q.strokeStyle=k?(col||'#F6D9A8'):INK; q.lineWidth=(k?3.2:7.4)*s; q.beginPath(); for(let j=0;j<2;j++){ const yy=py+dir*(j*11-5)*s; q.moveTo(x-9*s,yy-dir*7*s); q.lineTo(x,yy+dir*2*s); q.lineTo(x+9*s,yy-dir*7*s); } q.stroke(); } };
  const curlAt=(q,x,py,s)=>{ q.lineCap='round'; q.lineJoin='round'; for(let k=0;k<2;k++){ q.strokeStyle=k?'#FBF7EE':INK; q.lineWidth=(k?2.2:5.4)*s; q.beginPath(); q.moveTo(x-10*s,py-3*s); q.lineTo(x+3*s,py-3*s); q.arc(x+3*s,py-6.5*s,3.5*s,Math.PI/2,-Math.PI*.8,true); q.moveTo(x-7*s,py+4*s); q.lineTo(x+8*s,py+4*s); q.arc(x+8*s,py+7.5*s,3.5*s,-Math.PI/2,Math.PI*.8,false); q.stroke(); } };
  const btnTo=(B,txt,fill,lk,md)=>{ g.fillStyle=INK; rr(g,B.x-2.5,B.y-2.5,B.w+5,B.h+5,20); g.fill(); g.fillStyle=fill; rr(g,B.x,B.y,B.w,B.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font; g.textAlign='center'; A.FT(g,txt,w/2+(lk?9:md?-9:0),B.y+23); if(lk)lockAt(g,B.x+22,B.y+19); else if(md)medalAt(g,B.x+B.w-19,B.y+17,.82,md); };
  const lockAt=(q,x,py)=>{ q.strokeStyle='#015640'; q.lineWidth=2.2; q.beginPath(); q.arc(x,py-3,4,Math.PI,0); q.stroke(); q.fillStyle='#015640'; rr(q,x-6,py-3,12,9,2); q.fill(); };
  const tree=(x,y0,y1,top)=>{ // an outlined log with bark and a mossy cap
    g.fillStyle=INK; g.fillRect(x+1.5,y0-4,PW-3,y1-y0+8); g.fillStyle='#9A6A3A'; g.fillRect(x+4.5,y0-4,PW-9,y1-y0+8); g.fillStyle='#B58350'; g.fillRect(x+8,y0-4,7,y1-y0+8); g.fillStyle='#7C532B'; g.fillRect(x+PW-15,y0-4,10.5,y1-y0+8);
    g.strokeStyle='#6E4622'; g.lineWidth=2; g.lineCap='round'; g.beginPath(); for(let k=y0+16;k<y1-6;k+=26){ g.moveTo(x+20,k); g.lineTo(x+29,k+7); g.moveTo(x+PW-24,k+13); g.lineTo(x+PW-18,k+18); } g.stroke();
    const cy=top?y1-18:y0; g.fillStyle=INK; rr(g,x-6.5,cy-2.5,PW+13,23,9); g.fill(); g.fillStyle=snowOn?'#F4F1E6':'#6FA65A'; rr(g,x-4,cy,PW+8,18,7); g.fill();
    g.fillStyle='rgba(255,255,255,.3)'; rr(g,x+1,cy+3,PW-2,3.5,1.7); g.fill();
    g.fillStyle=snowOn?'#CBDCE6':'#4F8A4A'; [9,25,42].forEach((o,i)=>{ g.beginPath(); g.arc(x+o,cy+(top?5:13),4+i%2,0,7); g.fill(); }); };
  const overlay=(big,lines,col,med)=>{ g.fillStyle='rgba(1,62,48,.8)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.fillStyle=col||'#D5F367'; g.font='700 34px '+A.font; const y0=h/2-70-lines.length*11; A.FT(g,big,w/2,y0); if(med)medalAt(g,w/2-Math.min(w-110,g.measureText(big).width)/2-25,y0-10,1.5,med);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s,i)=>A.FT(g,s,w/2,y0+34+i*23,w-24));
    g.fillStyle=INK; rr(g,HB.x-2.5,HB.y-2.5,HB.w+5,HB.h+5,20); g.fill(); g.fillStyle='#FBF7EE'; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',w/2,HB.y+23);
    if(showNB()){ const lk=mode=='c'&&!nightOpen(); g.fillStyle=INK; rr(g,NB.x-2.5,NB.y-2.5,NB.w+5,NB.h+5,20); g.fill(); g.fillStyle=mode!='c'?'#FBF7EE':lk?'#C9C6B4':'#F6E58A'; rr(g,NB.x,NB.y,NB.w,NB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font;
      const md=mode=='c'&&!lk?medN():0; A.FT(g,mode!='c'?'Back to Flapper':'Firefly Night',w/2+(lk?9:md?-9:0),NB.y+23); if(lk)lockAt(g,NB.x+22,NB.y+19); else if(md)medalAt(g,NB.x+NB.w-19,NB.y+17,.82,md); }
    if(showWB()){ const lk=!windOpen(); btnTo(WB,'Windy Ridge',lk?'#C9C6B4':'#F6D9A8',lk,lk?0:medW()); } };
  const closeHelp=()=>{ if(!helpOpen)return; helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=(pg,t0,foc)=>{ if(helpOpen||state=='play')return; helpOpen=true; helpPage=pg==3?3:pg==2?2:pg?1:0; helpAt=t0||performance.now(); const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    const pic=(W,H,fn)=>{ const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; cv.style.cssText='width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q=cv.getContext('2d'); q.scale(2,2); fn(q); return cv; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='fl-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:10px 14px;width:452px;max-height:472px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>{ kbFoc=false; e.stopPropagation(); }; if(foc===undefined)kbFoc=false; helpEl.onclick=()=>{ if(!fresh())closeHelp(); };   /* 41p: the card ignores presses for its first 0.35 s (the tap that opened it) */
    const line=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const head=s=>card.appendChild(mk('div','font-size:13px;font-weight:700;margin:6px 0 3px',s));
    const medRow=(gr,m,L)=>{ gr.style.gridTemplateColumns='repeat(6,1fr)'; L.forEach((v,i)=>{ const got=m>i, d=mk('div','background:'+(got?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px 3px'); d.dataset.med=got?'1':'0'; d.append(pic(26,25,q=>medalAt(q,13,13.5,.9,got?i+1:0)),mk('div','font-size:10px;font-weight:600;line-height:1.15',MEDN[i]+' '+v)); gr.appendChild(d); }); };   /* 45i: the three medals sit beside the three records */
    const top=mk('div','display:flex;align-items:center;gap:4px;margin:0 0 4px'); top.appendChild(mk('div','font-size:17px;font-weight:700;flex:1','How to play'));
    ['Flapper','Firefly Night','Windy Ridge','Medals'].forEach((n,i)=>{ const tb=mk('button','border:'+(helpPage==i?'3px':'1.5px')+' solid '+INK+';border-radius:999px;background:'+(helpPage==i?'#F6E3A1':'#EDE9D8')+';padding:2px 7px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:pointer',n); tb.dataset.gp='fl-tab'+i; tb.dataset.live='1'; tb.onclick=()=>{ if(helpPage==i)return; const t0=helpAt; closeHelp(); openHelp(i,t0,i); }; top.appendChild(tb); });
    card.appendChild(top);
    const okBtn=()=>{ const ok=mk('button','display:block;margin:8px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='fl-ok'; ok.dataset.live='1'; ok.onclick=()=>{ if(!fresh())closeHelp(); }; card.appendChild(ok); helpEl.appendChild(card); helpEl.appendChild(mk('style','','[data-gp=fl-card] button:focus-visible{outline:3px solid #E8823A;outline-offset:1px}')); wrap.appendChild(helpEl);
      try{ if(foc===true){ card.tabIndex=-1; card.style.outline='none'; card.focus({preventScroll:true}); } else if(typeof foc=='number'){ const t=card.querySelector('[data-gp=fl-tab'+foc+']'); if(t)t.focus({preventScroll:true}); } else if(typeof foc=='string'){ const t=card.querySelector('[data-sk='+foc+']'); if(t)t.focus({preventScroll:true}); } else if(foc&&foc.gp){ const t=card.querySelector('[data-gp='+foc.gp+']'); if(t)t.focus({preventScroll:true}); } }catch(e){} };   /* 43p: opened with H the card takes the focus, so Tab lands on its first button */
    if(helpPage==3){   /* 47e: the Medals page */
      line('Medals.','Six medals, read from the records this device already has. Each one has a bronze, a silver and a gold step, and every step is one medal point.');
      const bx=mk('div','display:grid;grid-template-columns:1fr 1fr;gap:4px'); bx.dataset.gp='fl-meds';
      MDS.forEach(e=>{ const m=mdOf(e), v=rn(e.k), d=mk('div','display:flex;align-items:center;gap:6px;min-width:0;background:'+(m?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:4px 6px'); d.dataset.md=e.k; d.dataset.m=m; d.dataset.v=v;
        const pc=pic(30,29,q=>medalAt(q,15,15.5,1.05,m)); pc.style.margin='0'; pc.style.flex='none';
        const tx=mk('div','min-width:0;flex:1'); tx.append(mk('div','font-size:12.5px;font-weight:700;line-height:1.15',e.n),mk('div','font-size:10.5px;font-weight:600;line-height:1.2;white-space:nowrap',e.lab+': '+A.fmt(v)));
        const ch=mk('div','display:flex;gap:3px;margin-top:3px'); e.lim.forEach((L,i)=>{ const sp2=mk('span','font-size:10px;font-weight:700;line-height:1.3;border:1.3px solid '+INK+';border-radius:999px;padding:0 6px;background:'+(m>i?MEDC[i][0]:'#FBF7EE'),A.fmt(L)); sp2.dataset.tier=i+1; sp2.dataset.got=m>i?'1':'0'; ch.appendChild(sp2); });
        tx.appendChild(ch); d.append(pc,tx); bx.appendChild(d); });
      card.appendChild(bx);
      const pts=mPts(), top2=MDS.length*3, mp=mk('div','font-size:13px;font-weight:700;text-align:center;margin:5px 0 1px','Medal points: '+pts+' of '+top2); mp.dataset.gp='fl-mpts'; mp.dataset.pts=pts; card.appendChild(mp);
      if(recBad){ const bd=mk('div','font-size:12px;font-weight:600;text-align:center;margin:0 0 3px','The records on this device cannot be read just now, so no medals are shown. Nothing is lost.'); bd.dataset.gp='fl-mbad'; card.appendChild(bd); }
      card.appendChild(pic(200,40,q=>{ ribTo(q,[...Array(17)].map((_,i)=>({x:118-i*6,y:23+Math.sin(i*.5)*5})),1); q.save(); q.translate(132,20); q.rotate(-.12); birdAt(q,skNow(),-6,false); q.restore(); })); card.lastChild.dataset.gp='fl-tpic'; card.lastChild.style.width='160px'; card.lastChild.style.height='32px';   /* 49t: a little smaller, so the second switch fits */
      line('Ribbon Trail.','A red ribbon that streams behind the bird on every course. It opens at '+TRAIL_NEED+' medal points and can be put on and taken off here.');
      const op=trailOpen(), on=trailNow(), tb=mk('button','display:block;margin:5px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;background:'+(op?(on?'#F6E3A1':'#FBF7EE'):'#C9C6B4')+';color:#015640;cursor:'+(op?'pointer':'default')+';opacity:'+(op?1:.6),op?('Ribbon Trail: '+(on?'on':'off')):('Ribbon Trail at '+TRAIL_NEED+' medal points')); tb.dataset.gp='fl-trail'; tb.dataset.live='1'; tb.dataset.open=op?'1':'0'; tb.dataset.on=on?'1':'0';
      tb.onclick=()=>{ if(fresh()||!op||recBad)return; const t0=helpAt; REC.tr=on?0:1; trailOn=trailNow(); trail=[]; saveRec(); closeHelp(); openHelp(3,t0,kbFoc?{gp:'fl-trail'}:undefined); };
      /* 49t: Snowy Hills, the second switch; the two sit side by side */
      card.lastChild.append(mk('b','',' Snowy Hills. '),document.createTextNode('Snow on every course, at '+SNOW_NEED+' medal points.'));
      const sop=snowOpen(), son=snowNow(), sb=mk('button','border:2.5px solid '+INK+';border-radius:999px;padding:5px 12px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:13px;background:'+(sop?(son?'#F6E3A1':'#FBF7EE'):'#C9C6B4')+';color:#015640;cursor:'+(sop?'pointer':'default')+';opacity:'+(sop?1:.6),sop?('Snowy Hills: '+(son?'on':'off')):('Snowy Hills at '+SNOW_NEED+' points')); sb.dataset.gp='fl-snow'; sb.dataset.live='1'; sb.dataset.open=sop?'1':'0'; sb.dataset.on=son?'1':'0';
      sb.onclick=()=>{ if(fresh()||!sop||recBad)return; const t0=helpAt; REC.sn=son?0:1; snowOn=snowNow(); saveRec(); closeHelp(); openHelp(3,t0,kbFoc?{gp:'fl-snow'}:undefined); };
      tb.style.display='block'; tb.style.margin='0'; tb.style.padding='5px 12px'; tb.style.fontSize='13px'; tb.style.whiteSpace='nowrap'; const sw2=mk('div','display:flex;justify-content:center;gap:6px;margin:3px 0 0'); sw2.dataset.gp='fl-sw'; sw2.append(tb,sb); card.appendChild(sw2);
      okBtn(); return; }
    if(helpPage==2){
      card.appendChild(pic(420,70,q=>{ const sk2=q.createLinearGradient(0,0,0,70); sk2.addColorStop(0,'#D98A6B'); sk2.addColorStop(1,'#F6D9A8'); q.fillStyle=INK; rr(q,0,0,420,70,10); q.fill(); q.save(); rr(q,2.5,2.5,415,65,8); q.clip(); q.fillStyle=sk2; q.fillRect(0,0,420,70);
        q.fillStyle=INK; q.beginPath(); q.arc(372,58,22.5,0,7); q.fill(); q.fillStyle='#E8A05A'; q.beginPath(); q.arc(372,58,20,0,7); q.fill(); q.fillStyle='#7A6A54'; q.strokeStyle=INK; q.lineWidth=2.5; q.beginPath(); q.moveTo(-5,70); for(let x=-5;x<=425;x+=10)q.lineTo(x,56-9*Math.sin(x*.021)-4*Math.sin(x*.05)); q.lineTo(425,70); q.closePath(); q.fill(); q.stroke();
        q.strokeStyle='rgba(251,247,238,.8)'; q.lineWidth=2.5; q.lineCap='round'; q.beginPath(); [[20,16],[96,40],[150,12],[214,30],[300,14],[330,42]].forEach(([sx,sy])=>{ q.moveTo(sx,sy); q.lineTo(sx+34,sy-10); }); q.stroke();
        [[262,0,10],[262,58,70]].forEach(([lx,ya,yb])=>{ q.fillStyle=INK; q.fillRect(lx,ya,34,yb-ya); q.fillStyle='#9A6A3A'; q.fillRect(lx+2.5,ya,29,yb-ya); q.fillStyle='#7C532B'; q.fillRect(lx+22,ya,9.5,yb-ya); const cy=ya?ya:yb-10; q.fillStyle=INK; rr(q,lx-5,cy-2,44,13,6); q.fill(); q.fillStyle='#6FA65A'; rr(q,lx-3,cy,40,9,4.5); q.fill(); });
        chev(q,128,32,-1,1.1); q.save(); q.translate(72,38); q.rotate(-.2); birdAt(q,'scarf',-6,false); q.restore(); curlAt(q,196,44,1.2); q.restore(); }));
      card.lastChild.dataset.gp='fl-wpic'; card.lastChild.style.margin='2px auto 5px';
      line('Windy Ridge.','A third course at sunset. It opens with '+WIND_NEED+' points on Firefly Night.');
      line('Gusts.','Every few seconds the wind pushes the bird up or down for a moment. Riding a gust out is 1 point, and so is a pair of logs.');
      line('Arrows.','Two arrows by the bird blink for one second first and show which way it will blow.');
      line('Kept apart.','Windy Ridge has its own best score. It gives no tickets, it is not saved when you leave, and it does not count for your Flapper records. Reach '+WIND_LOOK+' points there for the Red Scarf bird.');
      head('Your Windy Ridge records and medals (gold opens the Crown bird)');
      const g3=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); g3.dataset.gp='fl-wrec';
      [['Best score',rn('wb'),'wb'],['Gusts ridden out',rn('wg'),'wg'],['Ridge flights',rn('wf'),'wf']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.15',A.fmt(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.wrec=k; g3.appendChild(d); });
      card.appendChild(g3); medRow(g3,medW(),WMED);
      const op=windOpen(), wait=resumed, nt=mk('div','font-size:12.5px;font-weight:600;text-align:center;margin:5px 0 0',!op?(nightOpen()?'Locked. Score '+WIND_NEED+' points on Firefly Night to open it. Best there so far: '+A.fmt(rn('nb'))+'.':'Locked. Open Firefly Night first, then score '+WIND_NEED+' points there.'):wait?'Continue or finish your waiting flight first.':mode=='w'?'You are on Windy Ridge now.':'Open. It is also on the start screen.'); nt.dataset.gp='fl-wnote'; card.appendChild(nt);
      const go=mk('button','display:block;margin:6px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;background:'+(op&&!wait?'#F6D9A8':'#C9C6B4')+';color:#015640;cursor:'+(op&&!wait?'pointer':'default')+';opacity:'+(op&&!wait?1:.6),mode=='w'?'Back to Flapper':'Fly Windy Ridge'); go.dataset.gp='fl-wstart'; go.dataset.live='1'; go.dataset.open=op&&!wait?'1':'0';
      go.onclick=()=>{ if(fresh()||!op||wait)return; const back=mode=='w'; closeHelp(); if(back)nightBack(); else windStart(); }; card.appendChild(go);
      okBtn(); return; }
    if(helpPage==1){
      card.appendChild(pic(420,70,q=>{ const sk2=q.createLinearGradient(0,0,0,70); sk2.addColorStop(0,'#27314F'); sk2.addColorStop(1,'#6A6488'); q.fillStyle=INK; rr(q,0,0,420,70,10); q.fill(); q.save(); rr(q,2.5,2.5,415,65,8); q.clip(); q.fillStyle=sk2; q.fillRect(0,0,420,70); q.translate(0,-13);
        q.fillStyle='#FBF7EE'; [[30,18],[88,40],[150,14],[236,30],[300,12],[352,44],[398,22]].forEach(([sx,sy])=>{ q.beginPath(); q.arc(sx,sy,1.4,0,7); q.fill(); }); q.fillStyle=INK; q.beginPath(); q.arc(380,36,15.5,0,7); q.fill(); q.fillStyle='#F4EBCB'; q.beginPath(); q.arc(380,36,13,0,7); q.fill();
        [[250,0,28],[250,70,96]].forEach(([lx,ya,yb])=>{ q.fillStyle=INK; q.fillRect(lx,ya,34,yb-ya); q.fillStyle='#9A6A3A'; q.fillRect(lx+2.5,ya,29,yb-ya); q.fillStyle='#7C532B'; q.fillRect(lx+22,ya,9.5,yb-ya); const cy=ya?ya:yb-10; q.fillStyle=INK; rr(q,lx-5,cy-2,44,13,6); q.fill(); q.fillStyle='#6FA65A'; rr(q,lx-3,cy,40,9,4.5); q.fill(); });
        arrows(q,222,48); q.save(); q.translate(70,50); q.rotate(-.15); birdAt(q,'glow',-6,false); q.restore(); q.save(); q.translate(160,40); flyAt(q,1); q.restore(); q.save(); q.translate(330,58); flyAt(q,.3); q.restore(); q.restore(); }));
      card.lastChild.dataset.gp='fl-npic'; card.lastChild.style.margin='2px auto 4px'; card.lastChild.style.width='372px'; card.lastChild.style.height='62px';   /* 45i: a little smaller, so the medals fit */
      line('Firefly Night.','A second course under the moon. It opens when you pass '+NEED_N+' logs in one flight of Flapper.');
      line('Sliding gaps.','From the third pair of logs on, the gap slides up and down. Two small arrows on a log mean it moves. Watch it for a moment before you fly in.');
      line('Fireflies.','One waits between every two pairs of logs. Fly into it for 2 points. A pair of logs is 1 point. Missing a firefly costs nothing.');
      line('Kept apart.','Firefly Night has its own best score. It gives no tickets, it is not saved when you leave, and it does not count for your Flapper records. Reach '+SK[4].night+' points there for the Glow Wing bird.');
      head('Your Firefly Night records and medals (gold opens the Crown bird)');
      const g2=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); g2.dataset.gp='fl-nrec';
      [['Best score',rn('nb'),'nb'],['Fireflies caught',rn('nf'),'nf'],['Night flights',rn('ng'),'ng']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.15',A.fmt(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.nrec=k; g2.appendChild(d); });
      card.appendChild(g2); medRow(g2,medN(),NMED);
      const op=nightOpen(), wait=resumed, nt=mk('div','font-size:12.5px;font-weight:600;text-align:center;margin:5px 0 0',!op?'Locked. Pass '+NEED_N+' logs in one flight of Flapper to open it. Most so far: '+A.fmt(rn('bs'))+'.':wait?'Continue or finish your waiting flight first.':mode=='n'?'You are on Firefly Night now.':'Open. It is also on the start screen.'); nt.dataset.gp='fl-nnote'; card.appendChild(nt);
      const go=mk('button','display:block;margin:6px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;background:'+(op&&!wait?'#F6E58A':'#C9C6B4')+';color:#015640;cursor:'+(op&&!wait?'pointer':'default')+';opacity:'+(op&&!wait?1:.6),mode=='n'?'Back to Flapper':'Fly Firefly Night'); go.dataset.gp='fl-nstart'; go.dataset.live='1'; go.dataset.open=op&&!wait?'1':'0';
      go.onclick=()=>{ if(fresh()||!op||wait)return; const back=mode=='n'; closeHelp(); if(back)nightBack(); else nightStart(); }; card.appendChild(go);
      okBtn(); return; }
    line('Flap.',(TOUCH?'Every tap is one wing beat.':'Space, W, the up arrow or a click is one wing beat.')+' Stop flapping and the bird sinks. Short, steady flaps keep it level.'+(TOUCH?'':' Enter pauses and H opens this card.'));
    line('Logs.','Fly through the gap between each pair of logs. Every pair you pass is one point. Touch a log or the ground and the flight is over.');
    line('Bubble Shield.','If you own this upgrade, each bubble saves you from one crash. The bubbles at the top left show how many are left.');
    line('The sky.','It turns to sunset after 15 logs and to night after 30.');
    head('Your records on this device');
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center'); grid.dataset.gp='fl-rec';
    [['Most logs',A.fmt(rn('bs')),'bs'],['Logs passed',A.fmt(rn('lg')),'lg'],['Flights',A.fmt(rn('g')),'g'],['Flaps',A.fmt(rn('fl')),'fl'],['Shield saves',A.fmt(rn('sv')),'sv'],['Close calls',A.fmt(rn('cl')),'cl']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.15',String(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.rec=k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Bird (pass more logs, or win a gold medal on a side course)');
    const row=mk('div','display:grid;grid-template-columns:repeat('+SK.length+',1fr);gap:4px'); const cur=skNow();
    SK.forEach(e=>{ const open=skOpen(e), bt=mk('button','border:'+(cur==e.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==e.k?'#F6E3A1':'#EDE9D8')+';padding:4px 0;min-width:0;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:9px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=e.k; bt.dataset.live='1'; bt.dataset.open=open?'1':'0';
      bt.append(pic(50,48,q=>{ q.translate(27,27); q.scale(.84,.84); birdAt(q,e.k,0,false); }),mk('div','',open?e.n:e.crown?'Gold medal':e.wind?e.wind+' on ridge':e.night?e.night+' at night':e.need+' logs')); if(open)bt.onclick=()=>{ if(fresh())return; const t0=helpAt; REC.sk=e.k; skin=e.k; saveRec(); closeHelp(); openHelp(0,t0,e.k); }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a flight under it
  const helpKey=e=>{ if(!helpOpen)return;
    if(e.key=='Tab'){ kbFoc=true; let L=[]; try{ L=[...helpEl.querySelectorAll('button')].filter(q=>q.dataset.open!='0'); }catch(e2){}   /* 45i: Tab and Shift+Tab go round inside the card; shut buttons are skipped */
      if(L.length){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); let i=L.indexOf(document.activeElement); i=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length; try{ L[i].focus({preventScroll:true}); }catch(e2){} } return; }
    if(e.key=='Enter'||e.key==' '){ const f=document.activeElement; let lv=false; try{ lv=kbFoc&&!!f&&!!helpEl&&helpEl.contains(f)&&!!f.dataset.live; }catch(e2){} if(lv){ e.stopPropagation(); e.stopImmediatePropagation(); return; } }   /* 43p: Enter or Space on a card button reached with Tab presses it (they used to close the card); kbFoc is true only while the focus was moved with Tab, so after a mouse click they still close it */
    if(/^[hH]$/.test(e.key)){ e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!fresh())closeHelp(); return; }   /* 45i: H closes the card too */
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(e.key=='ArrowUp'||e.key=='w'||e.key=='W')e.stopPropagation(); };
  window.addEventListener('keydown',helpKey,true);
  const fx=dt=>{ overT=Math.max(0,overT-dt); shT=Math.max(0,shT-dt); pops.forEach(q=>{ q.t-=dt; q.y-=30*dt; }); pops=pops.filter(q=>q.t>0);
    if(ban){ ban.t-=dt; if(ban.t<=0)ban=null; } if(!ban&&banQ.length)ban={txt:banQ.shift(),t:1.7};
    const d1=mode!='c'||score>=15?1:0, d2=mode=='n'||(mode=='c'&&score>=30)?1:0; duskT+=Math.max(-dt*.5,Math.min(dt*.5,d1-duskT)); nightT+=Math.max(-dt*.5,Math.min(dt*.5,d2-nightT)); };
  const offL=A.loop(dt=>{
    const sp=A.D(120,150,185);
    if(state=='play'){ if(dbgFloat){ const p=pipes.find(q=>q.x+PW>BX-14); y=p?p.gy+GAP/2:h/2; vy=0; }
      vy+=900*dt;y+=vy*dt;t+=dt;inv=Math.max(0,inv-dt);if(t>1.4){t=0;pipes.push(mode=='n'?mkN():{x:w,gy:70+Math.random()*(GROUND-GAP-120),p:0});}
      if(mode=='n'){ tm+=dt; pipes.forEach(p=>{ if(p.a)p.gy=p.g0+p.a*Math.sin(p.ph+tm*1.5); }); flies.forEach(f=>{ f.x-=sp*dt; if(!f.got&&Math.hypot(f.x-BX,f.y+Math.sin(tm*3+f.ph)*5-y)<28){ f.got=1; onFly(f); } }); flies=flies.filter(f=>!f.got&&f.x>-40); }
      if(mode=='w')gustTick(dt);
      pipes.forEach(p=>{p.x-=sp*dt;if(!p.p&&p.x+PW<BX-14){p.p=1;score++;A.sfx('point');if(mode=='c'){api.score(score);onPass();}else if(mode=='w')onPassW();else onPassN();if(p.m!=null&&p.m>=0&&p.m<9&&!p.sh)onClose();}
        if(p.x<BX+14&&p.x+PW>BX-14){ const cl=Math.min(y-13-p.gy,p.gy+GAP-y-13); if(p.m==null||cl<p.m)p.m=cl; if(inv>0)p.sh=1; }
        if(p.x<BX+14&&p.x+PW>BX-14&&(y-13<p.gy||y+13>p.gy+GAP))hit();});
      pipes=pipes.filter(p=>p.x>-70);if(y>GROUND-14){if(shields>0||inv>0||A.immortal){y=GROUND-14;vy=-320;if(!inv&&!A.immortal)hit();}else die();}if(y<0){y=0;vy=Math.max(vy,0);}}
    else if(state=='dead'&&!gave&&y<GROUND-13){ vy+=900*dt; y=Math.min(GROUND-13,y+vy*dt); }   /* the bird drops to the grass (drawing only) */
    if(trailOn&&state!='dead'){ const v=sp*dt*(state=='play'?1:.3); trail.forEach(q=>{ q.x-=v; }); if(!trail.length||trail[0].x<=BX-18)trail.unshift({x:BX-13,y:y+3}); while(trail.length&&trail[trail.length-1].x<BX-100)trail.pop(); }   /* 47e: the ribbon is the path the bird flew */
    if(state!='dead')scroll+=sp*dt*(state=='play'?1:.3); flapT=Math.max(0,flapT-dt); fx(dt);
    parts.forEach(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;});parts=parts.filter(p=>p.t>0);
    const now=performance.now()/1000;
    g.save(); if(shT>0&&!A.lowFx)g.translate((Math.random()-.5)*7*shT/.3,(Math.random()-.5)*7*shT/.3);
    // sky: day, then sunset after 15 logs, then night after 30
    const sky=g.createLinearGradient(0,0,0,GROUND);sky.addColorStop(0,mix(mix('#7FC4DE','#D98A6B',duskT),'#27314F',nightT));sky.addColorStop(1,mix(mix('#DCEFEA','#F6D9A8',duskT),'#6A6488',nightT));g.fillStyle=sky;g.fillRect(-8,-8,w+16,h+16);
    if(nightT>0){ stars.forEach(s=>{ g.globalAlpha=nightT*(.55+.45*Math.sin(now*2+s.p)); g.fillStyle='#FBF7EE'; g.beginPath(); g.arc(s.x,s.y,s.r,0,7); g.fill(); }); g.globalAlpha=nightT; g.fillStyle=INK; g.beginPath(); g.arc(w-70,70,28.5,0,7); g.fill(); g.fillStyle='#F4EBCB'; g.beginPath(); g.arc(w-70,70,26,0,7); g.fill(); g.fillStyle='#DCCFA4'; g.beginPath(); g.arc(w-78,64,5,0,7); g.arc(w-62,80,3.5,0,7); g.arc(w-60,62,2.5,0,7); g.fill(); g.globalAlpha=1; }
    if(nightT<1){ const sy=70+duskT*150; g.globalAlpha=1-nightT; g.fillStyle=INK; g.beginPath(); g.arc(w-70,sy,32.5,0,7); g.fill(); g.fillStyle=mix('#F6E3A1','#E8A05A',duskT); g.beginPath(); g.arc(w-70,sy,30,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.35)'; g.beginPath(); g.arc(w-78,sy-9,9,0,7); g.fill(); g.globalAlpha=1; }
    const cc=mix(mix('#FBF7EE','#F9E3CF',duskT),'#8D8CA8',nightT), co=mix(mix('#7FA9BA','#B9785C',duskT),'#3A3F5E',nightT);
    clouds.forEach(cl=>{const x=((cl.x-scroll*.15*cl.s)%(w+120)+w+120)%(w+120)-60; const blob=o=>{ g.beginPath(); g.arc(x,cl.y,18*cl.s+o,0,7); g.arc(x+20*cl.s,cl.y-8*cl.s,22*cl.s+o,0,7); g.arc(x+42*cl.s,cl.y,16*cl.s+o,0,7); g.fill(); }; g.fillStyle=co; blob(2); g.fillStyle=cc; blob(0); });
    // hills (parallax), the nearer one with an ink ridge
    [[.25,mix(mix('#9CC7AE','#C9A37E',duskT),'#3E4D66',nightT),140,.012,0],[.5,mix(mix('#4F8A6A','#7A6A54',duskT),'#28364A',nightT),90,.02,1]].forEach(([par,col,amp,f,ink])=>{g.fillStyle=snowOn?mix(col,ink?'#DDE7EA':'#FBF7EE',ink?.62:.8):col;g.beginPath();g.moveTo(-8,GROUND);for(let x=-12;x<=w+12;x+=12){const X=x+scroll*par;g.lineTo(x,GROUND-40-amp*(.5+.5*Math.sin(X*f))*(.6+.4*Math.sin(X*f*.37)));}g.lineTo(w+8,GROUND);g.closePath();g.fill();if(ink){g.strokeStyle=INK;g.lineWidth=2.5;g.lineJoin='round';g.stroke();}});
    const bp=bestPipe(); pipes.forEach(p=>{tree(p.x,0,p.gy,true);tree(p.x,p.gy+GAP,GROUND,false);if(p===bp){ if(GROUND-p.gy-GAP>=52)signAt(g,p.x+PW/2,p.gy+GAP+34); else signAt(g,p.x+PW/2,p.gy-34); }if(p.a){ if(p.gy>70)arrows(g,p.x+PW/2,p.gy-42); if(GROUND-p.gy-GAP>70)arrows(g,p.x+PW/2,p.gy+GAP+42); }});
    if(mode=='w'&&!A.lowFx)leaves.forEach(l=>{ if(state=='play'){ const gu=gPh==2; l.vy+=((gu?gDir*230:14)-l.vy)*Math.min(1,dt*3.5); l.x-=(sp*.9+(gu?170:0))*dt; l.y+=l.vy*dt; l.r+=dt*(gu?7:1.6); if(l.x<-20){ l.x+=w+40; l.y=50+Math.random()*(GROUND-100); } if(l.y<24)l.y+=GROUND-60; if(l.y>GROUND-24)l.y-=GROUND-60; }
      g.save(); g.translate(l.x,l.y); g.rotate(l.r); leafAt(g,l.c); g.restore(); });   /* 45i: leaves ride the wind and show which way a gust blows (Animations on only) */
    if(mode=='w'&&gPh>0){ if(!A.lowFx){ g.strokeStyle='rgba(251,247,238,'+(gPh==2?.75:.3)+')'; g.lineWidth=2.5; g.lineCap='round'; g.beginPath(); streaks.forEach(s=>{ if(state=='play'){ s.x-=(gPh==2?520:200)*dt; if(gPh==2)s.y+=gDir*150*dt; if(s.x<-60)s.x+=w+90; if(s.y<20)s.y+=GROUND-40; if(s.y>GROUND-20)s.y-=GROUND-40; } g.moveTo(s.x,s.y); g.lineTo(s.x+s.l,s.y-gDir*s.l*.3); }); g.stroke(); }
      if(gPh==2||Math.floor(now*6)%2==0){ g.globalAlpha=gPh==2?.95:1; chev(g,BX+54,Math.max(60,Math.min(GROUND-40,y)),gDir,1.25,gPh==2?'#F6D45A':'#F6D9A8'); g.globalAlpha=1; } }
    if(mode=='n')flies.forEach(f=>{ g.save(); g.translate(f.x,f.y+Math.sin(tm*3+f.ph)*5); flyAt(g,.5+.5*Math.sin(now*5+f.ph)); g.restore(); });
    // ground
    g.fillStyle='#9A6A3A';g.fillRect(-8,GROUND,w+16,h-GROUND+8);g.fillStyle=snowOn?'#F4F1E6':'#6FA65A';g.fillRect(-8,GROUND,w+16,9);g.fillStyle=INK;g.fillRect(-8,GROUND-1.5,w+16,3);g.fillRect(-8,GROUND+9,w+16,2);
    g.fillStyle='#6E4622';for(let x=-(scroll%28);x<w;x+=28)rr(g,x,GROUND+18,14,4,2),g.fill();
    if(snowOn){ g.fillStyle='#F4F1E6'; g.strokeStyle=INK; g.lineWidth=2; for(let x=-(scroll%112);x<w+30;x+=112){ g.beginPath(); g.moveTo(x-2,GROUND-1); g.quadraticCurveTo(x+14,GROUND-13,x+30,GROUND-1); g.fill(); g.stroke(); } }
    g.strokeStyle='#4F8A4A';g.lineWidth=2;g.lineCap='round';g.beginPath();if(!snowOn)for(let x=-(scroll%56);x<w+10;x+=56){g.moveTo(x+6,GROUND-2);g.lineTo(x+3,GROUND-9);g.moveTo(x+6,GROUND-2);g.lineTo(x+7,GROUND-11);g.moveTo(x+6,GROUND-2);g.lineTo(x+11,GROUND-8);}g.stroke();
    // bird
    if(trailOn&&state!='dead')ribTo(g,[{x:BX-11,y:y+3}].concat(trail),now*8);
    g.save();g.translate(BX,y);g.rotate(gave?0:state=='dead'?Math.min(1.5,.4+Math.max(0,vy)/300):Math.max(-.5,Math.min(1.1,vy/520)));
    if(inv>0&&Math.floor(inv*12)%2)g.globalAlpha=.45;
    birdAt(g,skin,gave?Math.sin(now*11)*4:state=='dead'?6:flapT>0?-10:Math.sin(now*11)*4,state=='dead'&&!gave);g.globalAlpha=1;
    g.restore();
    if(shields>0||inv>0){ g.save(); g.globalAlpha=inv>0?.9:.75; g.setLineDash([6,5]); g.lineDashOffset=-now*14; g.strokeStyle='#EAF6FB'; g.lineWidth=3; g.beginPath(); g.arc(BX,y,25,0,7); g.stroke(); g.restore(); }
    parts.forEach(p=>{g.globalAlpha=Math.max(0,Math.min(1,p.t*2));g.fillStyle=p.c;g.beginPath();if(p.f){g.ellipse(p.x,p.y,7,3,p.f+p.t*5,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=1.6;g.stroke();}else{g.arc(p.x,p.y,p.r,0,7);g.fill();}});g.globalAlpha=1;
    if(snowOn){ g.fillStyle='#FBF7EE'; flakes.forEach(f=>{ if(!A.lowFx&&state!='dead'){ f.y+=(24+f.r*12)*dt; f.x-=sp*.22*dt*(state=='play'?1:.3); if(f.y>GROUND-4){ f.y=-6; f.x=Math.random()*(w+40); } if(f.x<-8)f.x+=w+16; } g.globalAlpha=.88; g.beginPath(); g.arc(f.x+(A.lowFx?0:Math.sin(now*1.6+f.p)*5),f.y,f.r,0,7); g.fill(); }); g.globalAlpha=1; }   /* 49t: the flakes fall with Animations on and stand still with them off */
    g.textAlign='center'; pops.forEach(q=>{ g.globalAlpha=Math.min(1,q.t*2.5); g.font='700 16px '+A.font; g.lineWidth=4; g.strokeStyle=INK; g.lineJoin='round'; g.strokeText(q.txt,q.x,q.y); g.fillStyle=q.c; A.FT(g,q.txt,q.x,q.y); }); g.globalAlpha=1;
    g.restore();
    // HUD: score pill, best, bubbles, banner, frame
    const sw=score>99?96:76; g.fillStyle=INK; rr(g,w/2-sw/2-2.5,15.5,sw+5,49,24); g.fill(); g.fillStyle='#FBF7EE'; rr(g,w/2-sw/2,18,sw,44,22); g.fill(); g.textAlign='center'; g.font='700 30px '+A.font; g.fillStyle='#015640'; A.FT(g,score,w/2,51);
    const bk=mode=='n'?'nb':mode=='w'?'wb':'bs'; if(rn(bk)>0){ g.fillStyle=INK; rr(g,w-102.5,17.5,89,27,13); g.fill(); g.fillStyle='#F6E3A1'; rr(g,w-100,20,84,22,11); g.fill(); g.font='700 12px '+A.font; g.fillStyle='#015640'; A.FT(g,'BEST '+A.fmt(rn(bk)),w-58,35.5,78); }
    if(mode=='n'){ g.fillStyle=INK; rr(g,11.5,51.5,72,29,14); g.fill(); g.fillStyle='#3F3A5C'; rr(g,14,54,67,24,12); g.fill(); g.save(); g.translate(31,66); g.scale(.78,.78); flyAt(g,.6); g.restore(); g.textAlign='left'; g.font='700 13px '+A.font; g.fillStyle='#F6E58A'; A.FT(g,'x '+runFlies,46,70.5); g.textAlign='center'; }
    if(mode=='w'){ g.fillStyle=INK; rr(g,11.5,51.5,72,29,14); g.fill(); g.fillStyle=gPh?'#F6D45A':'#B9785C'; rr(g,14,54,67,24,12); g.fill(); if(gPh)chev(g,30,66,gDir,.62,'#FBF7EE'); else curlAt(g,31,65,.8); g.textAlign='left'; g.font='700 13px '+A.font; g.fillStyle=gPh?INK:'#FBF7EE'; A.FT(g,gPh?(gDir<0?'UP':'DOWN'):'x '+runGusts,gPh?42:46,70.5); g.textAlign='center'; }
    if(state=='play'){ g.fillStyle=INK; g.beginPath(); g.arc(PB.x,PB.y,PB.r+2.5,0,7); g.fill(); g.fillStyle='#FBF7EE'; g.beginPath(); g.arc(PB.x,PB.y,PB.r,0,7); g.fill(); g.fillStyle='#015640'; rr(g,PB.x-6,PB.y-7,4.5,14,1.5); g.fill(); rr(g,PB.x+1.5,PB.y-7,4.5,14,1.5); g.fill(); }
    if(U('shield'))for(let i=0;i<Math.min(shields,8);i++)bubbleAt(g,26+i*24,31,9);
    if(ban){ const a=Math.min(1,ban.t*3,(1.7-ban.t)*5); g.globalAlpha=Math.max(0,a); g.font='700 17px '+A.font; const bw=Math.min(w-40,g.measureText(ban.txt).width+36); g.fillStyle=INK; rr(g,w/2-bw/2-2.5,79.5,bw+5,37,18); g.fill(); g.fillStyle='#F6D45A'; rr(g,w/2-bw/2,82,bw,32,16); g.fill(); g.fillStyle=INK; A.FT(g,ban.txt,w/2,104,bw-16); g.globalAlpha=1; }
    const x5=(newMd?['New: '+newMd]:[]).concat(trailNew?['New: the Ribbon Trail (see Medals)']:[],snowNew?['New: Snowy Hills (see Medals)']:[]), nx=newSk?'':nextLine();
    if(gave&&state=='dead'){ if(overT<=0)overlay('STOPPED',['Points '+A.fmt(score)+', best '+A.fmt(rn(mode=='w'?'wb':'nb')),'You gave up. This flight is not counted.'].concat(x5,[TOUCH?'Tap to go again':'Space or click to go again']),mode=='w'?'#F6D9A8':'#F6E58A'); }
    else if(mode=='w'&&state=='ready')overlay(resumed?'PAUSED':'WINDY RIDGE',resumed?[score+(score==1?' point':' points')+' so far',TOUCH?'Tap to continue':'Space or click to continue']:['Gusts of wind push the bird up or down.','Two arrows blink first and show the way.','Own best score. No tickets on this course.',TOUCH?'Tap to start':'Space or click to start'],resumed?null:'#F6D9A8',resumed?0:medW());
    else if(mode=='w'&&state=='dead'&&overT<=0)overlay('GROUNDED',['Points '+A.fmt(score)+', best '+A.fmt(rn('wb')),'Logs '+A.fmt(nLogs)+', gusts '+A.fmt(runGusts),medLine(medW(),WMED)].concat(newSk?['New bird: '+newSk]:[],x5,[TOUCH?'Tap to go again':'Space or click to go again']),'#F6D9A8',medW());
    else if(mode=='w'){}
    else if(mode=='n'&&state=='ready')overlay(resumed?'PAUSED':'FIREFLY NIGHT',resumed?[score+(score==1?' point':' points')+' so far',TOUCH?'Tap to continue':'Space or click to continue']:['The gaps slide up and down here.','A firefly is 2 points, a pair of logs is 1.','Own best score. No tickets on this course.',TOUCH?'Tap to start':'Space or click to start'],resumed?null:'#F6E58A',resumed?0:medN());
    else if(mode=='n'&&state=='dead'&&overT<=0)overlay('GROUNDED',['Points '+A.fmt(score)+', best '+A.fmt(rn('nb')),'Logs '+A.fmt(nLogs)+', fireflies '+A.fmt(runFlies),medLine(medN(),NMED)].concat(newSk?['New bird: '+newSk]:[],x5,[TOUCH?'Tap to go again':'Space or click to go again']),'#F6E58A',medN());
    else if(mode=='n'){}
    else if(state=='ready')overlay(resumed?'PAUSED':'FLAPPER',resumed?[score+(score==1?' log':' logs')+' so far'+(shields?', '+shields+(shields==1?' bubble':' bubbles'):''),TOUCH?'Tap to continue':'Space or click to continue']:['Fly through the gaps between the logs.',TOUCH?'Every tap is one wing beat.':'Space, W, the up arrow or a click flaps.','Touch a log or the ground and it is over.',TOUCH?'Tap to start':'Space or click to start']);
    if(mode=='c'&&state=='dead'&&overT<=0)overlay('GROUNDED',['Logs '+A.fmt(score)+', most ever '+A.fmt(rn('bs')),sumLine()].concat(newSk?['New bird: '+newSk]:[],x5,nx?[nx]:[],[TOUCH?'Tap to go again':'Space or click to go again']),'#F6D45A');
    if(state=='ready'&&paused&&mode!='c'){ btnTo(GV,'Give up','#F6D9A8'); if(!TOUCH){ g.fillStyle='#fff'; g.font='500 12px '+A.font; g.textAlign='center'; A.FT(g,'or press G',w/2,GV.y+54); } }
    g.strokeStyle=INK; g.lineWidth=4; rr(g,2,2,w-4,h-4,11); g.stroke();
  });
  A._dbg=A._dbg||{}; A._dbg.flappy={ gp:()=>({st:state,score,y,vy,shields,inv,skin,newSk,rec:REC,recBad,HB,touch:TOUCH,helpOpen,overT,resumed,pops:pops.map(q=>q.txt),ban:ban?ban.txt:'',banQ:banQ.slice(),parts:parts.length,feath:parts.filter(q=>q.f).length,shT,duskT,nightT,pipes:pipes.map(p=>({x:p.x,gy:p.gy,p:p.p,a:p.a||0})),GAP,GROUND,BX,run:[runFlaps,runSaves],mode,flies:flies.map(f=>({x:f.x,y:f.y})),nLogs,runFlies,paused,bad:!!badSnap,NB,PB,helpPage,open:nightOpen(),showNB:showNB(),gPh,gT,gDir,runGusts,closeN,WB,showWB:showWB(),windOpen:windOpen(),WIND_NEED,WIND_LOOK,GUST_PUSH,med:[medN(),medW()],crown:crownOpen(),newMed,NMED,WMED,endMed:mode=='w'?medLine(medW(),WMED):mode=='n'?medLine(medN(),NMED):'',leaves:leaves.map(l=>({x:l.x,y:l.y,vy:l.vy})),MDS:MDS.map(e=>({k:e.k,n:e.n,lim:e.lim})),md:MDS.map(mdOf),md0:md0.slice(),mpts:mPts(),TRAIL_NEED,trailOpen:trailOpen(),trailOn,trailN:trail.length,trailX:trail.map(q=>Math.round(q.x)),newMd,trailNew,gave,GV,SNOW_NEED,snowOpen:snowOpen(),snowOn,snowNew,pb0,best:(()=>{ const q=bestPipe(); return q?{x:q.x,gy:q.gy,i:pipes.indexOf(q),low:GROUND-q.gy-GAP>=52}:null; })(),next:nextLine(),sum:sumLine(),flakeY:flakes.map(f=>f.y)}),
    giveUp:()=>giveUp(), medCard:()=>openHelp(3),
    wind:()=>windStart(), gust:d=>{ gDir=d<0?-1:1; gLast=gDir; gPh=1; gT=1; }, helpK:pg=>openHelp(pg,0,true), art:{chev,curlAt,birdAt,medalAt,leafAt,ribTo,signAt},
    help:pg=>openHelp(pg), night:()=>nightStart(), back:()=>nightBack(), pause:()=>pause(), snapNow:()=>snapFn(), fly:(x,fy)=>flies.push({x,y:fy,ph:0}), float:v=>{ dbgFloat=!!v; }, pipe:(x,gy,a)=>pipes.push(a?{x,gy,g0:gy,a,ph:0,p:0}:{x,gy,p:0}), set:o=>{ if(o.score!=null){score=o.score;sc(score);} if(o.y!=null)y=o.y; if(o.vy!=null)vy=o.vy; if(o.overT!=null)overT=o.overT; if(o.shields!=null)shields=o.shields; if(o.inv!=null)inv=o.inv; if(o.t!=null)t=o.t; if(o.pipes)pipes=o.pipes; if(o.rec)Object.assign(REC,o.rec); if(o.flies)flies=o.flies; if(o.gT!=null)gT=o.gT; if(o.gPh!=null)gPh=o.gPh; if(o.rec||o.quiet){ trailOn=trailNow(); snowOn=snowNow(); } if(o.pb0!=null)pb0=o.pb0; if(o.quiet)md0=MDS.map(mdOf); } };
  return()=>{offK();offL();window.removeEventListener('blur',onBlur);document.removeEventListener('visibilitychange',onVis);c.removeEventListener('pointerdown',md);window.removeEventListener('keydown',helpKey,true);closeHelp();saveRec();if(A._dbg)delete A._dbg.flappy;};
}});

A.register('pong', { mount(host, api){
  // 39s (Games Polish, lap 1): the table sits in a centred wrapper that also holds the How to play card
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp='pg-wrap'; host.appendChild(wrap);
  const {c,g,w,h}=A.canvas(wrap), PH=70+10*A.U('paddle'), WALL=12; c.style.touchAction='none';
  let py,ay,ball,me,ai,state='ready',up=0,dn=0,quizzing=false,bgP=null,trail=[]; const edu=ok=>{try{api.edu&&api.edu(ok);}catch(e){}};
  const serve=d=>{ball={x:w/2,y:h/2,vx:A.D(220,260,320)*d,vy:(Math.random()-.5)*260};};
  let resumed=false;
  // ---- 39s (Games Polish, lap 1): drawn table, finger play, serve pause, point banner, sparks, records, paddles, How to play card ----
  const INK='#2B2A26', TAU=Math.PI*2, TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), HB={x:w/2-72,y:h/2+70,w:144,h:36};
  const clampY=v=>Math.max(WALL+PH/2,Math.min(h-WALL-PH/2,v));
  const rr=(q,x,y,W,H,r)=>{ q.beginPath(); if(q.roundRect)q.roundRect(x,y,W,H,r); else q.rect(x,y,W,H); };
  // records live on this device only (like wl-hockey-rec). They only ever go up, except the running win streak, which a loss ends.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-pong-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-pong-rec',JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, inc=k=>{ REC[k]=rn(k)+1; };
  // ---- 45r (Games Polish, lap 4): medals read from the records players already have (Wall Rally by its best score `wb`, the Champion Match by its wins `cw`; nothing new is stored), the Crown paddle for a gold medal ----
  const WMED=[10,25,40], XMED=[1,3,6], MEDN=['','Bronze','Silver','Gold'], MEDC=['','#B9774A','#B9B4A2','#E2B84A'];
  const medOf=(v,L)=>v>=L[2]?3:v>=L[1]?2:v>=L[0]?1:0, medW=()=>medOf(rn('wb'),WMED), medX=()=>medOf(rn('cw'),XMED), crownOpen=()=>medW()>=3||medX()>=3;
  let wMedNew=0, xMedNew=0, wMedLive=0, xSk='';
  const medLine=x=>{ const tr=x?medX():medW(), L=x?XMED:WMED, nw=x?xMedNew:wMedNew, at=i=>MEDN[i+1]+' at '+L[i]+(x?(L[i]==1?' win':' wins'):' points');
    return nw?'New: '+MEDN[nw]+' medal!'+(tr<3?' '+at(tr)+'.':''):tr?MEDN[tr]+' medal.'+(tr<3?' '+at(tr)+'.':''):'Next: '+MEDN[1]+' medal at '+L[0]+(x?' win':' points')+'.'; };
  const medBar=()=>{ if(mode!='w')return null; const tr=medOf(wHits,WMED); return {tier:tr,frac:tr>=3?1:(wHits-(tr?WMED[tr-1]:0))/(WMED[tr]-(tr?WMED[tr-1]:0))}; };
  // a medal: two ribbon tails and a disc with a star; tier 0 is a dashed ring for an empty place
  const medalAt=(q,x,y,r,tier)=>{ q.save(); q.lineJoin='round'; q.strokeStyle=INK; q.lineWidth=Math.max(1.3,r*.17);
    if(!tier){ q.globalAlpha*=.55; q.setLineDash([r*.42,r*.36]); q.beginPath(); q.arc(x,y+r*.15,r*.75,0,TAU); q.stroke(); q.restore(); return; }
    q.fillStyle='#C8553D'; for(const d of [-1,1]){ q.beginPath(); q.moveTo(x+d*r*.85,y-r*1.45); q.lineTo(x+d*r*.25,y-r*1.45); q.lineTo(x-d*r*.15,y-r*.35); q.lineTo(x+d*r*.45,y-r*.35); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle=MEDC[tier]; q.beginPath(); q.arc(x,y+r*.15,r*.75,0,TAU); q.fill(); q.stroke(); q.fillStyle='#FBF7EE'; q.lineWidth=Math.max(1,r*.1); star(q,x,y+r*.15,r*.42); q.fill(); q.stroke(); q.restore(); };
  const wMedChk=()=>{ if(A.immortal)return; const m=medOf(wHits,WMED); if(m<=wMedLive)return; wMedLive=m; if(m>medW()){ pop(w/2,h/2-112,MEDN[m].toUpperCase()+' MEDAL!',MEDC[m]); A.tone(988,.09,'triangle',.06); A.tone(1319,.14,'triangle',.06,.09); burst(w/2,h/2-112,14,220,[MEDC[m],'#FBF7EE']); } };
  const SK=[{k:'plain',n:'Plain',need:0},{k:'log',n:'Log',need:1},{k:'moss',n:'Mossy Stone',need:3},{k:'gold',n:'Gold Star',need:7},{k:'birch',n:'Birch',need:25,m:1},{k:'crown',n:'Crown',need:0,c:1}];   // paddles, earned by matches won
  const has=s=>s.c?crownOpen():(s.m?rn('wb'):rn('w'))>=s.need;   // 41y: the Birch paddle is earned on the wall (m), the others by matches won
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&has(s)?s.k:'plain'; };
  let t=0, serveT=0, overT=0, rally=0, shT=0, hitMe=-9, hitAi=-9, parts=[], pops=[], ban=null, newSk='', helpOpen=false, helpEl=null, ptrDown=false, badSnap=null, lastSp=0, mRally=0, mpT=0;
  // ---- 41y (Games Polish, lap 2): Wall Rally (its own best in wl-pong-rec, never a save, no arcade score), pause, card tabs, Birch paddle ----
  let mode='c', paused=false, padT=0, helpPage=0, wHits=0, wBalls=3, wBells=0, bellY=h/2, bellT=-9, wallT=-9, wNew=false, wSk='';
  const NEED_W=2, WX=w-22, BELL=30, MB={x:w/2-72,y:h/2+114,w:144,h:36}, PB={x:w/2,y:46,r:14};
  const wOpen=()=>rn('g')>=NEED_W, showMB=()=>!paused&&!resumed, cap=()=>A.D(400,500,600)+(mode=='w'?Math.min(160,wHits*2):0);
  // ---- 44b (Games Polish, lap 3): Champion Match (mode 'x': a faster rival, spin, its own records in wl-pong-rec, never a save, no arcade score), balls to earn, H / Tab / Enter on the card ----
  let pvy=0, lpy=h/2, kbFoc=false, xNew='', spinT=-9;
  const X_NEED=3, SPIN=320, CB={x:w/2-72,y:h/2+158,w:144,h:36}, BK=[{k:'plain',n:'Plain',need:0},{k:'cone',n:'Pinecone',need:1},{k:'acorn',n:'Acorn',need:3}];   // balls, earned by Champion Matches won
  const xOpen=()=>rn('w')>=X_NEED, duo=()=>mode!='w', hasB=e=>rn('cw')>=e.need, bkNow=()=>{ const e=BK.find(x=>x.k==REC.bk); return e&&hasB(e)?e.k:'plain'; }, pgOf=()=>mode=='w'?1:mode=='x'?2:0;
  const ballAt=(q,x,y,look)=>{ q.fillStyle='rgba(43,42,38,.22)'; q.beginPath(); q.arc(x+2,y+4,7,0,TAU); q.fill(); q.lineJoin='round'; q.strokeStyle=INK; q.lineWidth=2.5;
    if(look=='cone'){ q.fillStyle='#8A5A3C'; q.beginPath(); q.arc(x,y,7,0,TAU); q.fill(); q.stroke(); q.save(); q.beginPath(); q.arc(x,y,6,0,TAU); q.clip(); q.strokeStyle='#E9D3A6'; q.lineWidth=1.4; for(const [dx,dy] of [[-3.5,-3],[3.5,-3],[0,0.5],[-3.5,4],[3.5,4]]){ q.beginPath(); q.arc(x+dx,y+dy-2.5,3,.5,Math.PI-.5); q.stroke(); } q.restore(); }
    else if(look=='acorn'){ q.fillStyle='#D9A766'; q.beginPath(); q.arc(x,y,7,0,TAU); q.fill(); q.stroke(); q.fillStyle='#5E3B26'; q.beginPath(); q.arc(x,y,7,Math.PI,0); q.closePath(); q.fill(); q.stroke(); q.lineWidth=2; q.beginPath(); q.moveTo(x,y-7); q.lineTo(x+1.5,y-10.5); q.stroke(); q.fillStyle='rgba(255,255,255,.5)'; q.beginPath(); q.arc(x-2.5,y+2.5,1.5,0,TAU); q.fill(); }
    else { q.fillStyle='#FBF7EE'; q.beginPath(); q.arc(x,y,7,0,TAU); q.fill(); q.stroke(); q.fillStyle='#E2B84A'; q.beginPath(); q.arc(x-2,y-2,2,0,TAU); q.fill(); } };
  const cupAt=(q,x,y,s,on)=>{ q.lineJoin='round'; q.strokeStyle=INK; q.lineWidth=2.2; q.beginPath(); q.arc(x-s*.6,y-s*.3,s*.28,0,TAU); q.stroke(); q.beginPath(); q.arc(x+s*.6,y-s*.3,s*.28,0,TAU); q.stroke();
    q.fillStyle=on?'#E2B84A':'#B9B4A2'; q.beginPath(); q.moveTo(x-s*.6,y-s*.75); q.lineTo(x+s*.6,y-s*.75); q.quadraticCurveTo(x+s*.55,y+s*.2,x,y+s*.25); q.quadraticCurveTo(x-s*.55,y+s*.2,x-s*.6,y-s*.75); q.closePath(); q.fill(); q.stroke();
    q.beginPath(); q.rect(x-s*.1,y+s*.25,s*.2,s*.3); q.fill(); q.stroke(); rr(q,x-s*.45,y+s*.55,s*.9,s*.25,2); q.fill(); q.stroke(); if(on){ q.fillStyle='#FBF7EE'; q.lineWidth=1.2; star(q,x,y-s*.3,s*.26); q.fill(); q.stroke(); } };
  const newBell=()=>{ let y; do{ y=WALL+BELL+14+Math.random()*(h-2*WALL-2*BELL-28); }while(Math.abs(y-bellY)<90); bellY=y; };
  const lockAt=(q,x,y)=>{ q.strokeStyle=INK; q.lineWidth=2.2; q.beginPath(); q.arc(x,y-3,4,Math.PI,0); q.stroke(); q.fillStyle='#E2B84A'; q.lineWidth=2; rr(q,x-6,y-3,12,10,2.5); q.fill(); q.stroke(); q.fillStyle=INK; q.fillRect(x-1,y,2,4); };
  const pauseAt=(q,x,y,r)=>{ q.fillStyle='#FBF7EE'; q.strokeStyle=INK; q.lineWidth=2.5; q.beginPath(); q.arc(x,y,r,0,TAU); q.fill(); q.stroke(); q.fillStyle='#015640'; rr(q,x-5.5,y-6,4,12,1.5); q.fill(); rr(q,x+1.5,y-6,4,12,1.5); q.fill(); };
  const bellAt=(q,x,y,s)=>{ q.lineJoin='round'; q.fillStyle='#E2B84A'; q.strokeStyle=INK; q.lineWidth=2; q.beginPath(); q.moveTo(x-s,y+s*.6); q.quadraticCurveTo(x-s*.7,y+s*.2,x-s*.7,y-s*.2); q.quadraticCurveTo(x-s*.7,y-s,x,y-s); q.quadraticCurveTo(x+s*.7,y-s,x+s*.7,y-s*.2); q.quadraticCurveTo(x+s*.7,y+s*.2,x+s,y+s*.6); q.closePath(); q.fill(); q.stroke(); q.fillStyle='#8A5A3C'; q.beginPath(); q.arc(x,y+s*.85,s*.28,0,TAU); q.fill(); q.stroke(); };
  // the wooden wall on the right (Wall Rally): planks, knots, an ink edge, and the gold bell plate that moves after every ring
  const wallAt=()=>{ const k=t-wallT<.1&&!A.lowFx?2:0, X=WX+k; g.fillStyle='rgba(43,42,38,.2)'; g.fillRect(X-4,WALL,6,h-2*WALL); g.fillStyle='#8A5A3C'; g.fillRect(X,WALL,w-X,h-2*WALL); g.strokeStyle='#5E3B26'; g.lineWidth=1.5;
    for(let y=WALL+38;y<h-WALL-8;y+=38){ g.beginPath(); g.moveTo(X+1,y); g.lineTo(w-3,y); g.stroke(); } g.fillStyle='#5E3B26'; for(let i=0;i<6;i++){ g.beginPath(); g.arc(X+7+(i%2)*7,WALL+24+i*74,2.2,0,TAU); g.fill(); }
    g.strokeStyle=INK; g.lineWidth=3; g.beginPath(); g.moveTo(X,WALL); g.lineTo(X,h-WALL); g.stroke();
    const lit=t-bellT<.25; g.fillStyle=lit?'#FBF7EE':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=2.5; rr(g,X-5,bellY-BELL,12,BELL*2,5); g.fill(); g.stroke(); bellAt(g,X+11,bellY,7); };
  const burst=(x,y,n,sp,cols,dir)=>{ if(A.lowFx)return; for(let i=0;i<n;i++){ const a=dir==null?Math.random()*TAU:dir+(Math.random()-.5)*2, v=sp*(.35+Math.random()*.65); parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.3,col:cols[i%cols.length],sz:2+Math.random()*2}); } if(parts.length>80)parts.splice(0,parts.length-80); };
  const pop=(x,y,txt,col,life)=>{ pops.push({x,y,txt,col:col||'#FBF7EE',life:life||.9}); if(pops.length>6)pops.shift(); };
  const banner=(txt,sub,mine)=>{ ban={txt,sub,mine,t:1.1}; };
  const star=(q,x,y,s)=>{ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r2=i%2?s*.45:s; q[i?'lineTo':'moveTo'](x+Math.cos(a)*r2,y+Math.sin(a)*r2); } q.closePath(); };
  // ---- 47n (Games Polish, lap 5): six medals read from the records players already have (four for Pong itself; Wall Rally's and the Champion's are lap 4's), a Medals page, the Autumn Table for 6 medal points, End this game on the pause screen of Wall Rally and the Champion Match ----
  const MDS=[{k:'w',n:'Match Winner',d:'Pong matches won',L:[1,5,15]},{k:'bs',n:'Winning Row',d:'Pong wins in a row',L:[2,3,5]},{k:'br',n:'Long Rally',d:'Hits in one Pong rally',L:[8,14,22]},{k:'so',n:'Clean Sheet',d:'Pong wins by 5 to 0',L:[1,3,8]},{k:'wb',n:'Wall Rally',d:'Points in one Wall Rally game',L:WMED,old:1},{k:'cw',n:'Champion',d:'Champion Matches won',L:XMED,old:1}];
  const AT_NEED=6, GB={x:w/2-88,y:h/2+114,w:176,h:36}, mdOf=e=>recBad?0:medOf(rn(e.k),e.L), mPts=()=>MDS.reduce((a,e)=>a+mdOf(e),0), atOpen=()=>mPts()>=AT_NEED, atNow=()=>REC.at==1&&atOpen();
  let md0={}, pts0=0, atOn=false, atNew=false, newMds=[], gaveUp=false;
  // ---- 50c (Games Polish, lap 6): the Pennants for 12 medal points (a look only, on either table, in all three games; `pn` in wl-pong-rec), End this game / End this match asks twice ----
  const PN_NEED=12, GA={x:w/2-104,y:h/2+114,w:208,h:36}, PCOL=['#C8553D','#E2B84A','#FBF7EE'], pnOpen=()=>mPts()>=PN_NEED, pnNow=()=>REC.pn==1&&pnOpen();
  let pnOn=false, pnNew=false, askT=0, railT=[-9,-9], railX=[0,0];
  // a pennant: a small flag on the rail's string, its tip towards the table (d: 1 under the top rail, -1 over the bottom one; sx: how far the tip swings)
  const pennAt=(q,x,y,d,sx,col)=>{ q.lineJoin='round'; q.fillStyle=col; q.strokeStyle=INK; q.lineWidth=1.6; q.beginPath(); q.moveTo(x-6,y); q.lineTo(x+6,y); q.lineTo(x+sx,y+d*10); q.closePath(); q.fill(); q.stroke(); };
  const pennants=lo=>{ for(const r of [0,1]){ const y=r?h-WALL-1:WALL+1, d=r?-1:1, age=t-railT[r];
    for(const sd of [-1,1])for(let k=0;k<11;k++){ const off=22+19*k, x=w/2+sd*off; if(mode=='x'&&!r&&Math.abs(off-60)<27)continue; if(mode=='w'&&x>WX-10)continue;
      let sx=0; if(!lo){ sx=Math.sin(t*1.8+k*.9+r*2+sd)*1; if(age<.6){ const dd=Math.abs(x-railX[r]); if(dd<70)sx+=Math.sin(age*26)*4*(1-age/.6)*(1-dd/70); } }
      pennAt(g,x,y,d,sx,PCOL[(k+r+(sd>0?1:0))%3]); } } };
  // md0 / pts0: what was already there when the game opened, so old bests are never announced
  const mdFill=()=>{ MDS.forEach(e=>{ md0[e.k]=mdOf(e); }); pts0=mPts(); const o=atNow(); if(o!=atOn){ atOn=o; bgP=null; } pnOn=pnNow(); };
  const medNews=()=>{ if(A.immortal||recBad)return; let ch=false;
    MDS.forEach(e=>{ const m=mdOf(e); if(m>(md0[e.k]||0)){ md0[e.k]=m; ch=true; if(!e.old){ newMds.push(MEDN[m]+' medal: '+e.n); if(state=='play'){ pop(w/2,200,MEDN[m].toUpperCase()+' MEDAL: '+e.n.toUpperCase(),MEDC[m],1.8); A.tone(988,.09,'triangle',.06); A.tone(1319,.14,'triangle',.06,.09); } } } });
    if(ch&&REC.at==null&&pts0<AT_NEED&&mPts()>=AT_NEED){ REC.at=1; atOn=true; atNew=true; bgP=null; saveRec(); if(state=='play')pop(w/2,228,'NEW: THE AUTUMN TABLE','#E2B84A',1.8); }
    if(ch&&REC.pn==null&&pts0<PN_NEED&&mPts()>=PN_NEED){ REC.pn=1; pnOn=true; pnNew=true; saveRec(); if(state=='play')pop(w/2,atNew?256:228,'NEW: THE PENNANTS','#E2B84A',1.8); } };
  const newsLine=()=>{ const a=newMds.length==1?'New: '+newMds[0]:newMds.length?'New: '+newMds.length+' medals':''; const lk=[atNew?'the Autumn Table':'',pnNew?'the Pennants':''].filter(Boolean).join(' and '); return lk?(a?a+', and '+lk:'New: '+lk):a; };
  // a fallen leaf: a pointed blade with a midrib that runs on into the stem
  const leafAt=(q,x,y,s,a,col)=>{ q.save(); q.translate(x,y); q.rotate(a); q.lineJoin='round'; q.lineCap='round'; q.fillStyle=col; q.strokeStyle=INK; q.lineWidth=Math.max(1.2,s*.17); q.beginPath(); q.moveTo(0,-s); q.quadraticCurveTo(s*.95,-s*.3,0,s*.7); q.quadraticCurveTo(-s*.95,-s*.3,0,-s); q.closePath(); q.fill(); q.stroke(); q.lineWidth=Math.max(1,s*.12); q.beginPath(); q.moveTo(0,-s*.45); q.lineTo(0,s*1.2); q.stroke(); q.restore(); };
  const LEAVES=[[70,52,8,.6,'#C8553D'],[150,432,7,-1,'#E2B84A'],[396,58,8,2.2,'#E2B84A'],[432,402,9,.3,'#C8553D'],[98,300,7,2.6,'#7E8F4E'],[318,440,7,1.2,'#C8553D'],[262,36,6,-.5,'#7E8F4E'],[378,238,7,-2,'#E2B84A'],[176,150,6,1.9,'#C8553D']];
  const canGive=()=>state=='play'&&paused&&mode!='c'&&!helpOpen&&!quizzing;
  const giveUp=()=>{ if(!canGive()||padT>0)return false; if(askT<=0){ askT=3; A.tone(330,.12,'triangle',.05); return 'ask'; } askT=0; gaveUp=true; paused=false; up=dn=0; if(mode=='w')finishW(); else { state='dead'; overT=.7; ban=null; A.sfx('over'); } return true; };   // Wall Rally keeps the points it has (the same end as the last ball); a Champion Match that is ended is not counted
  mdFill();
  // a paddle: x is its left edge (10 wide in the rules, drawn 12 wide with an ink outline), y its middle, H its height
  const bat=(q,x,y,H,look,kick)=>{ const X=x-1+(kick||0), Y=y-H/2; q.lineJoin='round';
    q.fillStyle='rgba(43,42,38,.2)'; rr(q,X+3,Y+4,12,H,5); q.fill();
    const fill={plain:'#3F9B5B',log:'#8A5A3C',moss:'#9A9A8C',gold:'#E2B84A',cpu:'#8E6BAE',birch:'#EFE6CF',champ:'#C8553D',crown:'#7A2E3A'}[look]||'#3F9B5B';
    q.fillStyle=fill; q.strokeStyle=INK; q.lineWidth=2.5; rr(q,X,Y,12,H,5); q.fill(); q.stroke();
    q.save(); rr(q,X,Y,12,H,5); q.clip(); q.lineWidth=1.5;
    if(look=='plain'||look=='cpu'){ q.fillStyle='rgba(255,255,255,.35)'; q.fillRect(X+2.5,Y+5,2.5,H-10); }
    else if(look=='log'){ q.strokeStyle='#5E3B26'; for(let i=10;i<H-4;i+=13){ q.beginPath(); q.moveTo(X+2,Y+i); q.lineTo(X+7,Y+i+3); q.stroke(); } q.fillStyle='#E9D3A6'; q.fillRect(X,Y,12,5); q.fillRect(X,Y+H-5,12,5); }
    else if(look=='moss'){ q.fillStyle='#5E8F4E'; q.beginPath(); q.arc(X+2,Y+H*.2,6,0,TAU); q.fill(); q.beginPath(); q.arc(X+11,Y+H*.55,6,0,TAU); q.fill(); q.beginPath(); q.arc(X+3,Y+H*.85,5,0,TAU); q.fill(); q.strokeStyle='#6E6E62'; q.beginPath(); q.moveTo(X+8,Y+H*.3); q.lineTo(X+4,Y+H*.42); q.stroke(); }
    else if(look=='birch'){ q.strokeStyle=INK; q.lineWidth=1.6; for(let i=7;i<H-4;i+=9){ const L=(i/9|0)%2; q.beginPath(); q.moveTo(X+(L?1:6),Y+i); q.lineTo(X+(L?6:11),Y+i); q.stroke(); } q.fillStyle='#5E3B26'; q.beginPath(); q.arc(X+6,Y+H*.5,1.8,0,TAU); q.fill(); }
    else if(look=='champ'){ q.fillStyle='#FBF7EE'; for(let i=7;i<H-6;i+=15)q.fillRect(X,Y+i,12,5); q.fillStyle='#E2B84A'; q.strokeStyle=INK; q.lineWidth=1.2; star(q,X+6,y,4.5); q.fill(); q.stroke(); }
    else if(look=='crown'){ q.fillStyle='#E2B84A'; q.fillRect(X,Y,12,5); q.fillRect(X,Y+H-5,12,5); q.strokeStyle=INK; q.lineWidth=1.2; q.beginPath(); q.moveTo(X+1.5,y+4); q.lineTo(X+1.5,y-3); q.lineTo(X+4,y-.5); q.lineTo(X+6,y-4.5); q.lineTo(X+8,y-.5); q.lineTo(X+10.5,y-3); q.lineTo(X+10.5,y+4); q.closePath(); q.fill(); q.stroke(); }
    else if(look=='gold'){ q.fillStyle='rgba(255,255,255,.45)'; q.fillRect(X+2.5,Y+5,2.5,H-10); q.fillStyle='#FBF7EE'; q.strokeStyle=INK; q.lineWidth=1.2; star(q,X+6,y,4.5); q.fill(); q.stroke(); }
    q.restore(); q.strokeStyle=INK; q.lineWidth=2.5; rr(q,X,Y,12,H,5); q.stroke(); };
  const paint=()=>{ const dpr=window.devicePixelRatio||1; bgP=document.createElement('canvas'); bgP.width=w*dpr; bgP.height=h*dpr; const x=bgP.getContext('2d'); x.scale(dpr,dpr);
    for(let i=0;i<10;i++){ x.fillStyle=atOn?(i%2?'#BD875A':'#C79464'):(i%2?'#4A8770':'#508F76'); x.fillRect(i*48,0,48,h); }                                   // mown stripes
    x.strokeStyle='rgba(251,247,238,.5)'; x.lineWidth=2.5; x.strokeRect(40,WALL+20,w-80,h-2*WALL-40); x.beginPath(); x.arc(w/2,h/2,60,0,TAU); x.stroke();
    if(atOn){ x.globalAlpha=.36; leafAt(x,w/2,h/2-3,24,.35,'#FBF7EE'); x.globalAlpha=.8; for(const [lx,ly,ls,la,lc] of LEAVES)leafAt(x,lx,ly,ls,la,lc); x.globalAlpha=1; }   // 47n: the Autumn Table: clay stripes, a leaf in the centre circle, fallen leaves (looks only)
    else { x.globalAlpha=.32; x.fillStyle='#FBF7EE'; x.strokeStyle=INK; x.lineWidth=2; x.lineJoin='round'; { const cx=w/2, cy=h/2-2, s=22; x.beginPath(); x.moveTo(cx,cy-s); x.lineTo(cx+s*.55,cy-s*.2); x.lineTo(cx+s*.28,cy-s*.2); x.lineTo(cx+s*.8,cy+s*.55); x.lineTo(cx-s*.8,cy+s*.55); x.lineTo(cx-s*.28,cy-s*.2); x.lineTo(cx-s*.55,cy-s*.2); x.closePath(); x.fill(); x.stroke(); x.fillRect(cx-3,cy+s*.55,6,8); x.strokeRect(cx-3,cy+s*.55,6,8); } x.globalAlpha=1; }
    x.fillStyle='rgba(251,247,238,.6)'; for(let i=WALL+6;i<h-WALL-6;i+=24)x.fillRect(w/2-2,i,4,12);                         // the net
    for(const y of [0,h-WALL]){ x.fillStyle='#8A5A3C'; x.fillRect(0,y,w,WALL); x.strokeStyle='#5E3B26'; x.lineWidth=1.5; for(let i=60;i<w;i+=60){ x.beginPath(); x.moveTo(i+(y?8:0),y+1); x.lineTo(i+(y?8:0),y+WALL-1); x.stroke(); }
      x.strokeStyle=INK; x.lineWidth=3; x.beginPath(); x.moveTo(0,y?y:WALL); x.lineTo(w,y?y:WALL); x.stroke();
      x.fillStyle='#E9D3A6'; x.strokeStyle=INK; x.lineWidth=2; rr(x,w/2-6,y?y-3:1,12,14,3); x.fill(); x.stroke(); }             // net posts
    x.strokeStyle=INK; x.lineWidth=4; rr(x,2,2,w-4,h-4,11); x.stroke(); };
  const overlay=(big,lines,tint)=>{ g.fillStyle='rgba(1,86,64,.84)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.fillStyle=tint||'#D5F367'; g.font='700 36px '+A.font; A.FT(g,big,w/2,h/2-70);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s2,i)=>A.FT(g,s2,w/2,h/2-36+i*23,w-28));
    g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',w/2,HB.y+23);
    if(state=='play'&&paused&&mode!='c'){ const B=askT>0?GA:GB; g.fillStyle=askT>0?'#C8553D':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=3; rr(g,B.x,B.y,B.w,B.h,18); g.fill(); g.stroke(); g.fillStyle=askT>0?'#FBF7EE':'#015640'; g.font='700 15px '+A.font; g.textAlign='center'; A.FT(g,askT>0?(TOUCH?'Sure? Tap again':'Sure? Press G again'):(mode=='w'?'End this game':'End this match')+(TOUCH?'':' (G)'),w/2,B.y+23,B.w-18); }   // 47n
    if(showMB()){ const open=mode=='w'||wOpen(); g.fillStyle=mode=='w'?'#FBF7EE':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=3; rr(g,MB.x,MB.y,MB.w,MB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; g.textAlign='center'; const wm=mode!='w'&&open?medW():0; A.FT(g,mode=='w'?'Back to Pong':'Wall Rally',w/2+(open?0:9)-(wm?9:0),MB.y+23); if(!open)lockAt(g,w/2-50,MB.y+18); if(wm)medalAt(g,MB.x+MB.w-22,MB.y+21,9,wm);
      const xo=mode=='x'||xOpen(); g.fillStyle=mode=='x'?'#FBF7EE':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=3; rr(g,CB.x,CB.y,CB.w,CB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; g.textAlign='center'; const xm=mode!='x'&&xo?medX():0; A.FT(g,mode=='x'?'Back to Pong':'Champion',w/2+(xo?0:9)-(xm?9:0),CB.y+23); if(!xo)lockAt(g,w/2-50,CB.y+18); if(xm)medalAt(g,CB.x+CB.w-22,CB.y+21,9,xm); } };
  const digit=(n,x,col)=>{ g.font='800 44px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=6; g.strokeText(String(n),x,60); g.fillStyle=col; g.fillText(String(n),x,60);
    for(let i=0;i<5;i++){ g.beginPath(); g.arc(x-24+i*12,74,4,0,TAU); g.fillStyle=i<n?col:'rgba(251,247,238,.25)'; g.fill(); g.lineWidth=1.8; g.stroke(); } };
  const draw=()=>{ const lo=!!A.lowFx; if(!bgP)paint(); g.save(); if(shT>0&&!lo)g.translate((Math.random()-.5)*7*shT/.25,(Math.random()-.5)*7*shT/.25);
    g.drawImage(bgP,0,0,w,h); if(pnOn)pennants(lo);
    if(mpT>.01){ g.fillStyle='rgba(38,30,66,'+(.34*mpT)+')'; g.fillRect(0,0,w,h); for(const y of [WALL+4,h-WALL-4]){ g.fillStyle='rgba(246,227,161,'+(.4*mpT)+')'; g.beginPath(); g.arc(w/2,y,30,0,TAU); g.fill(); g.fillStyle='rgba(246,227,161,'+(.9*mpT)+')'; g.strokeStyle=INK; g.lineWidth=2; g.beginPath(); g.arc(w/2,y,5,0,TAU); g.fill(); g.stroke(); } }   // match point: the evening lamps on the net posts come on (looks only)
    if(duo()){ digit(me,w/2-60,'#CFE58A'); digit(ai,w/2+60,mode=='x'?'#EFA08C':'#CDB6E6'); if(mode=='x'){ g.font='700 11px '+A.font; g.textAlign='center'; g.fillStyle='#FBF7EE'; A.FT(g,'YOU',w/2-60,24); A.FT(g,'CHAMP',w/2+60,24); } }
    else { g.font='800 44px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=6; g.strokeText(String(wHits),w/2-70,60); g.fillStyle='#CFE58A'; g.fillText(String(wHits),w/2-70,60);
      g.font='700 12px '+A.font; g.fillStyle='#FBF7EE'; A.FT(g,'BEST '+Math.max(wHits,rn('wb')),w/2+70,40);
      for(let i=0;i<3;i++){ g.beginPath(); g.arc(w/2+52+i*18,58,6,0,TAU); g.fillStyle=i<wBalls?'#FBF7EE':'rgba(251,247,238,.22)'; g.strokeStyle=INK; g.lineWidth=2; g.fill(); g.stroke(); }
      if(state=='play'){ const mb=medBar(); g.fillStyle='rgba(43,42,38,.45)'; g.strokeStyle=INK; g.lineWidth=2; rr(g,w/2-96,70,60,8,4); g.fill(); g.stroke(); if(mb.frac>0){ g.fillStyle=MEDC[Math.min(3,mb.tier+1)]; rr(g,w/2-95,71,Math.max(4,58*Math.min(1,mb.frac)),6,3); g.fill(); } medalAt(g,w/2-110,72,7,mb.tier); } }   // 45r: the bar fills towards the next medal, the small medal is what this game has reached
    if(state=='play'&&rally>=4){ g.font='700 12px '+A.font; g.textAlign='center'; g.fillStyle='#FBF7EE'; A.FT(g,'RALLY '+rally,w/2,h-WALL-22); }
    else if(state=='play'&&(me==4||ai==4)){ g.font='800 13px '+A.font; g.textAlign='center'; g.fillStyle='#F6E3A1'; A.FT(g,'MATCH POINT',w/2,h-WALL-22); }
    bat(g,18,py,PH,skNow(),t-hitMe<.1&&!lo?-2:0); if(duo())bat(g,w-28,ay,PH,mode=='x'?'champ':'cpu',t-hitAi<.1&&!lo?2:0); else wallAt();
    if(!lo)trail.forEach((q,i)=>{ g.globalAlpha=i/trail.length*.28; g.fillStyle='#FBF7EE'; g.beginPath(); g.arc(q.x,q.y,3+i*.35,0,TAU); g.fill(); }); g.globalAlpha=1;
    ballAt(g,ball.x,ball.y,bkNow());
    if(mode=='x'&&!lo&&state=='play'&&Math.abs(ball.sp||0)>40){ const a0=t*14*Math.sign(ball.sp); g.strokeStyle='#E2B84A'; g.lineWidth=2.5; g.lineCap='round'; for(const o of [0,Math.PI]){ g.beginPath(); g.arc(ball.x,ball.y,11.5,a0+o,a0+o+1.3); g.stroke(); } g.lineCap='butt'; }   // spin: two gold arcs turn round the ball
    if(state=='play'&&!paused&&!quizzing)pauseAt(g,PB.x,PB.y,PB.r);
    if(state=='play'&&serveT>0&&!quizzing){ g.globalAlpha=Math.min(1,serveT*3); g.strokeStyle='#E2B84A'; g.lineWidth=3; g.beginPath(); g.arc(ball.x,ball.y,12+serveT*18,0,TAU); g.stroke();
      const d=Math.sign(ball.vx)||1; g.fillStyle='#E2B84A'; g.strokeStyle=INK; g.lineWidth=2; g.beginPath(); g.moveTo(ball.x+d*40,ball.y); g.lineTo(ball.x+d*28,ball.y-8); g.lineTo(ball.x+d*28,ball.y+8); g.closePath(); g.fill(); g.stroke(); g.globalAlpha=1; }   // the arrow shows which way the serve will go
    for(const q of parts){ g.globalAlpha=Math.min(1,q.life/.25); g.fillStyle=q.col; g.strokeStyle=INK; g.lineWidth=1; g.beginPath(); g.rect(q.x-q.sz,q.y-q.sz,q.sz*2,q.sz*2); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const q of pops){ g.globalAlpha=Math.min(1,q.life/.3); g.font='800 15px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=4; const yy=q.y-(0.9-q.life)*26; g.strokeText(q.txt,q.x,yy); g.fillStyle=q.col; g.fillText(q.txt,q.x,yy); } g.globalAlpha=1;
    if(ban&&state=='play'&&!paused){ const k=Math.min(1,(1.1-ban.t)/.12), a2=Math.min(1,ban.t/.25); g.globalAlpha=a2; g.fillStyle=ban.mine?'#E2B84A':'#F3EBD2'; g.strokeStyle=INK; g.lineWidth=3; rr(g,w/2-115*k,112,230*k,58,14); g.fill(); g.stroke();
      if(k>=1){ g.fillStyle=INK; g.textAlign='center'; g.font='800 23px '+A.font; A.FT(g,ban.txt,w/2,138); g.font='700 13px '+A.font; A.FT(g,ban.sub,w/2,158); } g.globalAlpha=1; }
    g.restore();
    if(state=='play'&&paused)overlay('PAUSED',[mode=='w'?wHits+(wHits==1?' point, ':' points, ')+wBalls+(wBalls==1?' ball left':' balls left'):'You '+me+(mode=='x'?', Champ ':', CPU ')+ai,TOUCH?'Tap to go on':'Click or press Space or Enter to go on']);
    if(mode=='w'){ if(state=='ready')overlay('WALL RALLY',['Send the ball back off the wooden wall','Every return is 1 point, the gold bell adds 2','You have 3 balls and the ball keeps getting faster',medLine(0),TOUCH?'Tap to start':'Click or press Space to start']);
      if(state=='dead')overlay(wNew?'NEW BEST!':'WALL RALLY',[wHits+(wHits==1?' point':' points')+' - your best: '+Math.max(wHits,rn('wb')),gaveUp?'You ended this game. Your points count.':'Bells rung: '+wBells,medLine(0),wSk?'New paddle: '+wSk+'!':'',newsLine(),TOUCH?'Tap to play again':'Click or press Space to play again'].filter(Boolean).filter((s2,i,a)=>a.length<6||i!=1),wNew?'#E2B84A':null);
      if(state!='play'&&medW())medalAt(g,w/2,h/2-124,15,medW()); return; }
    if(mode=='x'){ if(state=='ready')overlay('CHAMPION MATCH',['The Champ is faster and puts spin on the ball','Move your paddle as you hit to spin it back','First to 5 wins. No points and no tickets here',medLine(1),TOUCH?'Tap to start':'Click or press Space to start']);
      if(state=='dead'&&gaveUp)overlay('MATCH ENDED',['You ended this match. It is not counted.','You '+me+', Champ '+ai,'Champion wins: '+rn('cw')+'. '+medLine(1),TOUCH?'Tap for a new match':'Click or press Space for a new match']);
      else if(state=='dead')overlay(me>=5?'CHAMP BEATEN!':'THE CHAMP WINS',['You '+me+', Champ '+ai,'Champion wins: '+rn('cw')+'. '+medLine(1),xNew?'New ball: '+xNew+'!':xSk?'New paddle: '+xSk+'!':'',newsLine(),'Longest rally: '+mRally+(mRally==1?' hit':' hits'),TOUCH?'Tap for a rematch':'Click or press Space for a rematch'].filter(Boolean).filter((s2,i,a)=>a.length<6||i!=a.length-2),me>=5?'#E2B84A':null);
      if(state!='play'){ cupAt(g,w/2,h/2-124,24,rn('cw')>0); if(medX())medalAt(g,w/2+44,h/2-122,11,medX()); } return; }
    if(state=='ready')overlay(resumed?'SAVED GAME':'PONG',resumed?['You '+me+', CPU '+ai,TOUCH?'Tap to continue':'Click or press Space to continue']:[TOUCH?'Slide a finger up and down to move your paddle':'Your paddle on the left follows the mouse','or use W and S or the arrow '+(TOUCH?'buttons':'keys'),'First to 5 points wins',recBad?'':'Medal points: '+mPts()+' of 18 (Medals in How to play)',TOUCH?'Tap to start':'Click or press Space to start'].filter(Boolean));
    if(state=='dead'){ const nw=newsLine(), sk=newSk?'New paddle: '+newSk+'!':'', n5=(nw?1:0)+(sk?1:0);   // 47n: never more than five lines over the How to play button: the streak line gives way when a new paddle and medal news come together
      overlay(me>=5?'YOU WIN!':'CPU WINS',['You '+me+', CPU '+ai+' - '+A.fmt(me*100+(me>=5?300:0))+' points',me>=5&&n5<2?'Win streak '+rn('s')+', '+rn('w')+(rn('w')==1?' win':' wins')+' in all':'',sk,nw,'Longest rally: '+mRally+(mRally==1?' hit':' hits')+' (your best: '+Math.max(mRally,rn('br'))+')',TOUCH?'Tap for a rematch':'Click or press Space for a rematch'].filter(Boolean),me>=5?'#E2B84A':null); } };
  const closeHelp=()=>{ helpOpen=false; kbFoc=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  // 44b: a button the keyboard can reach on the card (Tab walks these); the red ring shows only when the keyboard is in use
  const liv=el=>{ el.dataset.live='1'; el.style.outline='none'; el.addEventListener('focus',()=>{ if(kbFoc){ el.style.outline='3px solid #C8553D'; el.style.outlineOffset='1px'; } }); el.addEventListener('blur',()=>{ el.style.outline='none'; }); return el; };
  const reopen=(pg,sel)=>{ const kf=kbFoc; closeHelp(); openHelp(pg); kbFoc=kf; if(kf&&sel&&helpEl){ const e=helpEl.querySelector(sel); if(e)e.focus(); } };
  const openHelp=pg=>{ if(helpOpen||(state=='play'&&!paused))return; if(pg==0||pg==1||pg==2||pg==3)helpPage=pg; helpOpen=true; askT=0; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='pg-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:9px 14px;width:452px;max-height:464px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>{ e.stopPropagation(); kbFoc=false; }; helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.3;margin:0 0 5px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    { const tabs=mk('div','display:flex;gap:6px;margin:0 0 7px'); ['How to play','Wall Rally','Champion','Medals'].forEach((n,i)=>{ const tb=mk('button','flex:1;border:'+(helpPage==i?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(helpPage==i?'#F6E3A1':'#EDE9D8')+';padding:5px 1px;font-family:'+A.font+';font-weight:700;font-size:13px;white-space:nowrap;color:#015640;cursor:pointer',n); tb.dataset.tab=String(i); tb.onclick=()=>{ if(helpPage!=i)reopen(i,'[data-tab="'+i+'"]'); }; liv(tb); tabs.appendChild(tb); }); card.appendChild(tabs); }
    const okBtn=()=>{ const ok=mk('button','display:block;margin:9px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='pg-ok'; ok.onclick=closeHelp; liv(ok); card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); };
    const medRow=(L,tr,unit,id)=>{ const r=mk('div','display:flex;align-items:center;gap:5px;margin:6px 0 0'); r.dataset.gp=id; r.dataset.medal=String(tr); r.appendChild(mk('div','font-size:13px;font-weight:700;margin-right:2px','Medals'));
      L.forEach((v,i)=>{ const got=tr>i, d=mk('div','flex:1;display:flex;align-items:center;justify-content:center;gap:4px;background:'+(got?'#F6E3A1':'#EDE9D8')+';border:1.5px solid '+INK+';border-radius:8px;padding:1px 4px;font-size:11px;font-weight:700;line-height:1.1;white-space:nowrap'); d.dataset.tier=String(i+1); d.dataset.got=got?'1':'0';
        const cv=document.createElement('canvas'); cv.width=40; cv.height=44; cv.style.cssText='width:20px;height:22px;display:block;flex:none'; const q=cv.getContext('2d'); q.scale(2,2); medalAt(q,10,12,7,got?i+1:0); d.append(cv,mk('div','',MEDN[i+1]+': '+v+unit(v))); r.appendChild(d); }); card.appendChild(r); };
    if(helpPage==3){   // 47n: the Medals page
      if(!recBad)line('Medals.','Bronze, silver, gold. Old matches count too.');
      if(recBad){ const nt=mk('div','font-size:13px;font-weight:700;margin:0 0 5px;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:8px;padding:5px 8px','Your records could not be read on this device, so no medals are shown. Nothing was changed.'); nt.dataset.gp='pg-mbad'; card.appendChild(nt); }
      const box=mk('div','display:grid;gap:3px'); box.dataset.gp='pg-meds';
      MDS.forEach(e=>{ const m=mdOf(e), v=recBad?0:rn(e.k), r=mk('div','display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 6px'); r.dataset.md=e.k; r.dataset.m=String(m); r.dataset.v=String(v);
        const cv=document.createElement('canvas'); cv.width=44; cv.height=52; cv.style.cssText='width:22px;height:26px;display:block;flex:none'; const q=cv.getContext('2d'); q.scale(2,2); medalAt(q,11,14,8,m);
        const tx=mk('div','flex:1;min-width:0;line-height:1.15'); tx.append(mk('div','font-size:12.5px;font-weight:700;white-space:nowrap',e.n),mk('div','font-size:10.5px;font-weight:600;white-space:nowrap',e.d+': '+v)); r.append(cv,tx);
        e.L.forEach((lim,i)=>{ const got=m>i, ch=mk('div','flex:none;width:34px;text-align:center;background:'+(got?MEDC[i+1]:'#FBF7EE')+';border:1.5px solid '+INK+';border-radius:7px;padding:2px 0;font-size:11.5px;font-weight:700;color:'+INK+';opacity:'+(got?1:.6),String(lim)); ch.dataset.tier=String(i+1); ch.dataset.got=got?'1':'0'; r.appendChild(ch); }); box.appendChild(r); });
      card.appendChild(box);
      const pts=mPts(), op=atOpen(), on=atNow(), sw=mk(op?'button':'div','display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;margin:5px 0 0;text-align:left;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on?'#F6E3A1':'#EDE9D8')+';padding:3px 8px;font-family:'+A.font+';font-size:12.5px;font-weight:700;line-height:1.2;color:#015640;cursor:'+(op?'pointer':'default'));
      sw.dataset.gp='pg-autm'; sw.dataset.open=op?'1':'0'; sw.dataset.on=on?'1':'0';
      { const cv=document.createElement('canvas'); cv.width=112; cv.height=72; cv.style.cssText='width:56px;height:36px;display:block;flex:none;opacity:'+(op?1:.6); cv.dataset.gp='pg-apic'; const q=cv.getContext('2d'); q.scale(2,2); q.save(); rr(q,2,2,52,32,5); q.clip(); for(let i=0;i<5;i++){ q.fillStyle=i%2?'#BD875A':'#C79464'; q.fillRect(2+i*10.4,2,10.4,32); } q.fillStyle='#8A5A3C'; q.fillRect(2,2,52,4); q.fillRect(2,30,52,4); q.fillStyle='rgba(251,247,238,.7)'; for(let y=8;y<28;y+=6)q.fillRect(27,y,2,3); leafAt(q,15,19,5.5,.5,'#C8553D'); leafAt(q,41,16,5,-1,'#E2B84A'); leafAt(q,36,25,4,2,'#7E8F4E'); q.restore(); q.strokeStyle=INK; q.lineWidth=2.2; rr(q,2,2,52,32,5); q.stroke();
        const tx=mk('div','flex:1;min-width:0'); const pl=mk('span','',' Medal points: '+pts+' of 18.'); pl.dataset.gp='pg-mpts'; pl.dataset.pts=String(pts);
        tx.append(document.createTextNode(op?(on?'The Autumn Table is on. Press to switch it off.':'The Autumn Table is off. Press to switch it on.'):'The Autumn Table opens at '+AT_NEED+' medal points.'),pl); sw.append(cv,tx); }
      if(op){ sw.onclick=()=>{ REC.at=atNow()?0:1; saveRec(); atOn=atNow(); bgP=null; reopen(3,'[data-gp=pg-autm]'); }; liv(sw); }
      card.appendChild(sw);
      { const op2=pnOpen(), on2=pnNow(), s2=mk(op2?'button':'div','display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;margin:4px 0 0;text-align:left;border:'+(on2?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(on2?'#F6E3A1':'#EDE9D8')+';padding:3px 8px;font-family:'+A.font+';font-size:12.5px;font-weight:700;line-height:1.2;color:#015640;cursor:'+(op2?'pointer':'default'));   // 50c: the Pennants
        s2.dataset.gp='pg-penn'; s2.dataset.open=op2?'1':'0'; s2.dataset.on=on2?'1':'0';
        const cv=document.createElement('canvas'); cv.width=112; cv.height=56; cv.style.cssText='width:56px;height:28px;display:block;flex:none;opacity:'+(op2?1:.6); cv.dataset.gp='pg-ppic'; const q=cv.getContext('2d'); q.scale(2,2); q.save(); rr(q,2,2,52,24,5); q.clip(); for(let i=0;i<5;i++){ q.fillStyle=i%2?'#4A8770':'#508F76'; q.fillRect(2+i*10.4,2,10.4,24); } q.fillStyle='#8A5A3C'; q.fillRect(2,2,52,7); q.strokeStyle=INK; q.lineWidth=1.6; q.beginPath(); q.moveTo(2,9); q.lineTo(54,9); q.stroke(); for(let i=0;i<4;i++)pennAt(q,10+i*12,9.5,1,i%2?1:-1,PCOL[i%3]); q.restore(); q.strokeStyle=INK; q.lineWidth=2.2; rr(q,2,2,52,24,5); q.stroke();
        s2.append(cv,mk('div','flex:1;min-width:0',op2?(on2?'The Pennants are on. Press to switch them off.':'The Pennants are off. Press to switch them on.'):'The Pennants open at '+PN_NEED+' medal points.'));
        if(op2){ s2.onclick=()=>{ REC.pn=pnNow()?0:1; saveRec(); pnOn=pnNow(); reopen(3,'[data-gp=pg-penn]'); }; liv(s2); }
        card.appendChild(s2); }
      if(!recBad){ const d=mk('div','font-size:12.5px;line-height:1.3;margin:5px 0 0'); d.dataset.gp='pg-give'; d.append(mk('b','','Ending early. '),document.createTextNode('The End button on a Wall Rally or Champion pause asks twice. Wall Rally keeps its points, a Champion Match is not counted.')); card.appendChild(d); }
      okBtn(); return; }
    if(helpPage==1){ const open=wOpen();
      line('Wall Rally.','A practice game against a wooden wall. There is no rival: keep the ball going as long as you can.');
      line('Points.','Every time your paddle sends the ball back is 1 point. Hit the gold bell plate on the wall for 2 more. The bell moves after every ring.');
      line('Balls.','You have 3 balls. A ball that gets past you is gone. The ball gets faster with every hit, and faster still as your points grow.');
      line('Apart from Pong.','Wall Rally has its own best score. It gives no arcade points and no tickets, and it is never a saved game. Your Pong matches and records stay as they are.');
      line('Paddles.','Reach 25 points in one game for the Birch paddle. A gold medal here or against the Champ opens the Crown paddle.');
      card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your Wall Rally records on this device'));
      const grid=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp='pg-wrec';
      [['Best score','wb'],['Games','wg'],['Bells rung','wl']].forEach(([n,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:17px;font-weight:700;line-height:1.1',String(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n)); d.firstChild.dataset.wrec=k; grid.appendChild(d); }); card.appendChild(grid); medRow(WMED,medW(),v=>' points','pg-wmed');
      if(!open){ const nt=mk('div','font-size:13px;font-weight:700;margin:8px 0 0;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:8px;padding:6px 8px','Locked: finish '+NEED_W+' Pong matches to open Wall Rally ('+Math.min(rn('g'),NEED_W)+' of '+NEED_W+' so far). Winning or losing both count.'); nt.dataset.gp='pg-wlock'; card.appendChild(nt); }
      else if(state!='play'&&!resumed){ const go=mk('button','display:block;margin:9px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640',mode=='w'?'Back to Pong':'Play Wall Rally'); go.dataset.gp='pg-wgo'; go.onclick=()=>{ closeHelp(); swap(mode=='w'?'c':'w'); }; liv(go); card.appendChild(go); }
      okBtn(); return; }
    if(helpPage==2){ const open=xOpen();
      line('Champion Match.','A match against the Champ, a faster rival with a red paddle. The first to 5 points wins.');
      line('Spin.','The Champ puts spin on the ball, so it curves on its way to you. Gold arcs turn round a spinning ball. Move your paddle up or down as you hit and you spin it back.');
      line('Apart from Pong.','No arcade points, no tickets, no Learning question, and never a saved game. Your Pong records stay as they are.');
      card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your Champion records on this device'));
      const grid=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center'); grid.dataset.gp='pg-xrec';
      [['Wins','cw'],['Losses','cl'],['Matches','cg']].forEach(([n,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:17px;font-weight:700;line-height:1.1',String(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n)); d.firstChild.dataset.xrec=k; grid.appendChild(d); }); card.appendChild(grid); medRow(XMED,medX(),v=>v==1?' win':' wins','pg-xmed');
      card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your ball (beat the Champ to earn more)'));
      const row=mk('div','display:grid;grid-template-columns:repeat(3,1fr);gap:5px'); row.dataset.gp='pg-bks'; const cur=bkNow();
      BK.forEach(e=>{ const op=hasB(e), bt=mk('button','border:'+(cur==e.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==e.k?'#F6E3A1':'#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(op?'pointer':'default')+';opacity:'+(op?1:.55)); bt.dataset.bk=e.k; bt.dataset.open=op?'1':'0';
        const cv=document.createElement('canvas'); cv.width=64; cv.height=56; cv.style.cssText='width:32px;height:28px;display:block;margin:0 auto 2px'; const q=cv.getContext('2d'); q.scale(2,2); ballAt(q,15,13,e.k);
        bt.append(cv,mk('div','',op?e.n:e.need+(e.need==1?' win':' wins'))); if(op){ bt.onclick=()=>{ REC.bk=e.k; saveRec(); reopen(2,'[data-bk="'+e.k+'"]'); }; liv(bt); } else bt.tabIndex=-1; row.appendChild(bt); });
      card.appendChild(row);
      if(!open){ const nt=mk('div','font-size:13px;font-weight:700;margin:8px 0 0;background:#F6E3A1;border:1.5px solid '+INK+';border-radius:8px;padding:6px 8px','Locked: win '+X_NEED+' Pong matches to meet the Champ ('+Math.min(rn('w'),X_NEED)+' of '+X_NEED+' so far).'); nt.dataset.gp='pg-xlock'; card.appendChild(nt); }
      else if(state!='play'&&!resumed){ const go=mk('button','display:block;margin:9px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:6px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640',mode=='x'?'Back to Pong':'Play the Champ'); go.dataset.gp='pg-xgo'; go.onclick=()=>{ closeHelp(); swap(mode=='x'?'c':'x'); }; liv(go); card.appendChild(go); }
      okBtn(); return; }
    line('Move.',TOUCH?'Slide a finger up and down anywhere on the table and your paddle on the left follows it. The arrow buttons work too.':'Your paddle on the left follows the mouse. W and S or the up and down arrow keys work too.');
    line('Score.','Get the ball past the CPU paddle on the right. The first to 5 points wins. Every point you win is 100. Winning the match adds 300.');
    line('Angles.','Where the ball meets your paddle sets its angle: the middle sends it straight back, the tip steeply. Every hit makes the ball faster.');
    line('Serve.','After a point the ball waits in a gold ring and an arrow shows which way it will go. At match point the evening lamps come on.');
    line('Pause.',TOUCH?'Tap the round button at the top of the table.':'Press Enter or the round button at the top of the table. H opens this card and Tab walks it.');
    if(A.learnOn&&A.learnOn())line('Learning.','When the ball gets past you, a right answer blocks the point.');
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:5px;text-align:center'); grid.dataset.gp='pg-rec';
    [['Wins','w'],['Losses','l'],['Win streak','s'],['Best streak','bs'],['Best rally','br'],['5 to 0 wins','so']].forEach(([n,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:17px;font-weight:700;line-height:1.1',String(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n)); d.firstChild.dataset.rec=k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your paddle (win matches to earn more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:5px'); row.dataset.gp='pg-sks'; const cur=skNow();
    SK.forEach(s=>{ const open=has(s), bt=mk('button','border:'+(cur==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==s.k?'#F6E3A1':'#EDE9D8')+';padding:4px 1px;font-family:'+A.font+';font-weight:700;font-size:9.5px;white-space:nowrap;overflow:hidden;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'); cv.width=56; cv.height=96; cv.style.cssText='width:28px;height:48px;display:block;margin:0 auto 2px'; const q=cv.getContext('2d'); q.scale(2,2); bat(q,8,23,38,s.k,0);
      bt.append(cv,mk('div','',open?s.n:s.c?'Gold medal':s.m?'Wall: '+s.need:s.need+(s.need==1?' win':' wins'))); if(open){ bt.onclick=()=>{ REC.pk=s.k; saveRec(); reopen(0,'[data-sk="'+s.k+'"]'); }; liv(bt); } else bt.tabIndex=-1; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a match under it
  const helpKey=e=>{ if(!helpOpen)return;
    if(e.key=='Tab'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L=helpEl?[...helpEl.querySelectorAll('[data-live]')]:[]; if(!L.length)return; const i=L.indexOf(document.activeElement); kbFoc=true; L[i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length].focus(); return; }
    if((e.key=='Enter'||e.key==' ')&&kbFoc){ const a=document.activeElement; if(a&&helpEl&&helpEl.contains(a)&&a.dataset.live){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)a.click(); return; } }
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '||e.key=='h'||e.key=='H'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(/^(Arrow|[wsWS]$)/.test(e.key)){ e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown',helpKey,true);
  const reset=()=>{py=ay=h/2;me=ai=0;resumed=false;rally=0;mRally=0;newSk='';ban=null;parts.length=0;pops.length=0;trail.length=0;serve(1);wHits=0;wBalls=3;wBells=0;wNew=false;wSk='';xNew='';wMedNew=0;xMedNew=0;wMedLive=0;xSk='';newMds=[];atNew=false;pnNew=false;askT=0;gaveUp=false;pvy=0;lpy=py;paused=false;if(mode=='c')api.score(0);};reset();
  // a saved game: only whole scores from 0 to 4 are a real game; anything else is left in the save untouched
  { const R0=api.resume; if(R0&&R0.me!=null){ const okN=v=>typeof v=='number'&&v===Math.floor(v)&&v>=0&&v<5; if(okN(R0.me)&&okN(R0.ai)){ me=R0.me;ai=R0.ai;api.score(me*100);resumed=true; if(typeof R0.mr=='number'&&R0.mr===Math.floor(R0.mr)&&R0.mr>0&&R0.mr<1e6)mRally=R0.mr; } else { badSnap=R0; console.error('[save] pong: saved game not readable, left untouched'); } } }
  // 41y: the snapshot gained `mr` (the longest rally of this match so far); Wall Rally is never a save, so there a save that could not be read is still handed back
  const snapFn=()=>mode!='c'?(badSnap||null):state=='dead'?null:(!resumed&&me+ai==0)?(badSnap||null):{me,ai,mr:Math.max(mRally,rally)};
  api.snap&&api.snap(snapFn);
  const swap=m=>{ if(m==mode||(m!='c'&&m!='w'&&m!='x')||state=='play'||helpOpen||overT>0||resumed||(m=='w'&&!wOpen())||(m=='x'&&!xOpen()))return false; mode=m; state='ready'; reset(); bellY=h/2; return true; };
  const mbPress=()=>{ if(mode=='w')swap('c'); else if(wOpen())swap('w'); else openHelp(1); };
  const cbPress=()=>{ if(mode=='x')swap('c'); else if(xOpen())swap('x'); else openHelp(2); };
  const pause=()=>{ if(state!='play'||paused||quizzing||helpOpen)return; paused=true; padT=.35; askT=0; up=dn=0; ptrDown=false; };
  const resume=()=>{ if(!paused||padT>0||helpOpen)return; paused=false; askT=0; up=dn=0; serveT=Math.max(serveT,.6); };
  const vis=()=>{ if(document.hidden)pause(); };
  document.addEventListener('visibilitychange',vis);
  const start=()=>{ if(helpOpen||state=='play'||overT>0)return; if(state=='dead')reset(); state='play'; serveT=.6; up=dn=0; };
  const offK=A.keys(e=>{ if(e.repeat||(e.key!=' '&&e.key!='Enter'))return; if(state!='play')start(); else if(paused)resume(); else if(e.key=='Enter')pause(); });
  // W / S also with Caps Lock on; keys never stick after the window loses focus
  const kd=e=>{ const k=e.key, on=e.type=='keydown'; if(k=='ArrowUp'||k=='w'||k=='W')up=on; if(k=='ArrowDown'||k=='s'||k=='S')dn=on;
    if(on&&(k=='h'||k=='H')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||''))openHelp(pgOf());
    if(on&&(k=='g'||k=='G')&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)giveUp(); };   // 47n: G ends a paused Wall Rally game or Champion Match (it does nothing anywhere else). 44b: H opens the card on the page of the game you are in (never during play)
  const blur=()=>{ up=dn=0; ptrDown=false; pause(); };
  window.addEventListener('keydown',kd); window.addEventListener('keyup',kd); window.addEventListener('blur',blur);
  // mouse: the paddle follows it; finger: slide anywhere on the table (it used to be mouse only)
  const pos=e=>{ const b=c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height}; };
  const inB=(q,B)=>q.x>=B.x&&q.x<=B.x+B.w&&q.y>=B.y&&q.y<=B.y+B.h;
  const pd=e=>{ if(helpOpen)return; const q=pos(e); if(state!='play'||paused){ if(inB(q,HB)){ openHelp(); return; } if(paused&&mode!='c'&&inB(q,askT>0?GA:GB)){ giveUp(); return; } if(showMB()&&inB(q,MB)){ mbPress(); return; } if(showMB()&&inB(q,CB)){ cbPress(); return; } if(paused)resume(); else start(); return; } if(!quizzing&&Math.hypot(q.x-PB.x,q.y-PB.y)<=PB.r+7){ pause(); return; } ptrDown=true; py=clampY(q.y); try{ c.setPointerCapture(e.pointerId); }catch(_){} };
  const pm=e=>{ if(state=='play'&&!quizzing&&!paused&&(e.pointerType=='mouse'||ptrDown))py=clampY(pos(e).y); };
  const pu=()=>{ ptrDown=false; };
  c.addEventListener('pointerdown',pd); c.addEventListener('pointermove',pm); c.addEventListener('pointerup',pu); c.addEventListener('pointercancel',pu);
  const finish=()=>{ state='dead'; overT=.7; ban=null; const won=me>=5;
    if(won&&ai==0){ if(api.stat)api.stat('pongShutout',1,'add'); api.perfect&&api.perfect(); }
    if(!A.immortal){ inc('g'); if(won){ inc('w'); REC.s=rn('s')+1; upR('bs',REC.s); if(ai==0)inc('so'); const ne=SK.find(k=>k.need&&!k.m&&k.need==rn('w')); if(ne){ REC.pk=ne.k; newSk=ne.n; } } else { inc('l'); REC.s=0; } saveRec(); medNews(); }
    won?A.sfx('win'):A.sfx('over'); if(won)burst(w/2,h/2-70,36,340,['#E2B84A','#FBF7EE','#3F9B5B']); api.over(me*100+(won?300:0)); };
  const finishX=()=>{ state='dead'; overT=.7; ban=null; const won=me>=5, m0=medX(), c0=crownOpen(); xNew='';   // 44b: a Champion Match ends: its own counts only, no arcade score, no stat
    if(!A.immortal){ inc('cg'); if(won){ inc('cw'); const nb=BK.find(e=>e.need&&e.need==rn('cw')); if(nb){ REC.bk=nb.k; xNew=nb.n; } if(medX()>m0)xMedNew=medX(); if(!c0&&crownOpen()){ REC.pk='crown'; xSk='Crown'; } } else inc('cl'); saveRec(); medNews(); }
    won?A.sfx('win'):A.sfx('over'); if(won)burst(w/2,h/2-70,36,340,['#E2B84A','#FBF7EE','#C8553D']); };
  const finishW=()=>{ state='dead'; overT=.7; ban=null; const was=rn('wb'), m0=medW(), c0=crownOpen(); wNew=wHits>was;
    if(!A.immortal){ inc('wg'); upR('wb',wHits); REC.wl=rn('wl')+wBells; if(was<25&&wHits>=25){ REC.pk='birch'; wSk='Birch'; } if(medW()>m0)wMedNew=medW(); if(!c0&&crownOpen()){ REC.pk='crown'; wSk=wSk?wSk+' and Crown':'Crown'; } saveRec(); medNews(); }
    wNew?A.sfx('win'):A.sfx('over'); if(wNew)burst(w/2,h/2-70,36,340,['#E2B84A','#FBF7EE','#3F9B5B']); };
  const rallyPop=()=>{ if(rally%10==0){ pop(w/2,h/2-84,'RALLY '+rally+'!','#E2B84A'); A.tone(880,.08,'square',.05,.05); A.tone(1175,.1,'square',.05,.13); } };
  const endRally=()=>{ if(rally>mRally)mRally=rally; if(mode=='c'&&!A.immortal&&rally>rn('br')){ REC.br=rally; saveRec(); medNews(); } rally=0; trail.length=0; };
  const offL=A.loop(dt=>{ t+=dt; if(padT>0)padT-=dt; if(askT>0)askT-=dt; if(overT>0)overT-=dt; if(shT>0)shT-=dt; if(ban){ ban.t-=dt; if(ban.t<=0)ban=null; } mpT+=((state=='play'&&(me==4||ai==4)?1:0)-mpT)*Math.min(1,dt*2.5);
    if(state=='play'&&!quizzing&&!paused){py+=((dn?1:0)-(up?1:0))*380*dt;py=clampY(py); pvy+=((py-lpy)/Math.max(dt,.004)-pvy)*Math.min(1,dt*18); lpy=py;
      if(duo())ay+=Math.sign(ball.y-ay)*Math.min(Math.abs(ball.y-ay),A.D(160,250,360)*(mode=='x'?1.3:1)*(1-.08*A.U('slowai'))*dt);ay=clampY(ay);
      if(serveT>0)serveT-=dt;
      else{ // the same rules as before, taken in small steps so a fast ball on a slow computer cannot jump through a paddle
        const N=Math.min(12,Math.max(1,Math.ceil(Math.max(Math.abs(ball.vx),Math.abs(ball.vy))*dt/6))), sdt=dt/N;
        for(let i=0;i<N;i++){ if(mode=='x'&&ball.sp){ ball.vy+=ball.sp*sdt; ball.sp*=Math.pow(.3,sdt); } ball.x+=ball.vx*sdt;ball.y+=ball.vy*sdt;ball.vx=Math.sign(ball.vx)*Math.min(Math.abs(ball.vx),cap());ball.vy=Math.max(-Math.abs(ball.vx)*.8,Math.min(Math.abs(ball.vx)*.8,ball.vy));
          if(ball.y<WALL+6){ball.y=WALL+6;ball.vy=Math.abs(ball.vy);A.sfx('blip');railT[0]=t;railX[0]=ball.x;} if(ball.y>h-WALL-6){ball.y=h-WALL-6;ball.vy=-Math.abs(ball.vy);A.sfx('blip');railT[1]=t;railX[1]=ball.x;}
          if(ball.x<30&&ball.x>18&&Math.abs(ball.y-py)<PH/2+6&&ball.vx<0){ball.vx=-ball.vx*1.06;ball.vy+=(ball.y-py)*5;if(mode=='w'){wHits++;if(wHits%10==0){pop(w/2,h/2-84,wHits+' POINTS!','#E2B84A');A.tone(880,.08,'square',.05,.05);}wMedChk();}else{rally++;rallyPop();}if(mode=='x'){ball.sp=Math.max(-SPIN,Math.min(SPIN,pvy*.8));if(Math.abs(ball.sp)>120&&t-spinT>.5){spinT=t;pop(64,Math.max(40,Math.min(h-30,ball.y-18)),'SPIN!','#E2B84A');A.tone(660,.06,'triangle',.05,.04);}}hitMe=t;lastSp=Math.abs(ball.vx);A.tone(300+Math.min(420,lastSp*.7),.07,'square',.05);burst(30,ball.y,5+Math.min(5,Math.floor(lastSp/120)),150,['#FBF7EE','#3F9B5B'],0);}
          if(duo()&&ball.x>w-30&&ball.x<w-18&&Math.abs(ball.y-ay)<PH/2+6&&ball.vx>0){ball.vx=-ball.vx*1.04;ball.vy+=(ball.y-ay)*4;rally++;rallyPop();if(mode=='x')ball.sp=(ball.y>py?1:ball.y<py?-1:Math.random()<.5?1:-1)*A.D(140,210,280);hitAi=t;lastSp=Math.abs(ball.vx);A.tone(260+Math.min(420,lastSp*.7),.07,'square',.05);burst(w-30,ball.y,5+Math.min(5,Math.floor(lastSp/120)),150,['#FBF7EE',mode=='x'?'#C8553D':'#8E6BAE'],Math.PI);}
          if(mode=='w'&&ball.x>WX-7&&ball.vx>0){ ball.x=WX-7; ball.vx=-ball.vx; wallT=t;
            if(Math.abs(ball.y-bellY)<=BELL+5){ wHits+=2; wBells++; bellT=t; wMedChk(); pop(WX-46,Math.max(40,Math.min(h-30,ball.y)),'BELL! +2','#E2B84A'); A.tone(1319,.09,'triangle',.06); A.tone(1760,.14,'triangle',.05,.07); burst(WX-8,ball.y,10,200,['#E2B84A','#FBF7EE'],Math.PI); newBell(); }
            else { A.sfx('blip'); burst(WX-8,ball.y,4,130,['#E9D3A6','#8A5A3C'],Math.PI); } }
          if(mode=='w'&&ball.x<0){ const yy=ball.y; trail.length=0; if(!A.immortal)wBalls--; A.sfx('bad'); serve(1); serveT=.9; if(!A.lowFx)shT=.25; burst(4,yy,10,220,['#F3EBD2','#8A5A3C'],0); if(wBalls>0)banner('MISSED',wBalls+(wBalls==1?' ball left':' balls left'),false); break; }
          if(mode=='x'&&ball.x<0){ const yy=ball.y; endRally(); if(!A.immortal)ai++; A.sfx('bad'); serve(1); serveT=.9; if(!A.lowFx)shT=.25; burst(4,yy,10,220,['#F3EBD2','#C8553D'],0); banner('CHAMP SCORES',ai==4?'Match point for the Champ':'Champ '+ai+', you '+me,false); break; }
          if(mode=='x'&&ball.x>w){ const yy=ball.y; endRally(); me++; A.sfx('point'); serve(-1); serveT=.9; burst(w-4,yy,16,260,['#E2B84A','#FBF7EE','#3F9B5B'],Math.PI); banner('POINT!',me==4?'Match point for you':'You '+me+', Champ '+ai,true); break; }
          if(ball.x<0){ const yy=ball.y; endRally();
            if(A.learnOn()){ quizzing=true; serve(1); A.quiz(host,'ANSWER TO BLOCK THE POINT',ok=>{ quizzing=false; edu(ok); serveT=.9; if(!ok){ai++;A.sfx('bad');banner('CPU SCORES',ai==4?'Match point for the CPU':'CPU '+ai+', you '+me,false);} else banner('BLOCKED!','No point for the CPU',true); }); }
            else { if(!A.immortal)ai++;A.sfx('bad');serve(1);serveT=.9;if(!A.lowFx)shT=.25;burst(4,yy,10,220,['#F3EBD2','#8E6BAE'],0);banner('CPU SCORES',ai==4?'Match point for the CPU':'CPU '+ai+', you '+me,false); }
            break; }
          if(ball.x>w){ const yy=ball.y; endRally(); me++;api.score(me*100);A.sfx('point');serve(-1);serveT=.9;burst(w-4,yy,16,260,['#E2B84A','#FBF7EE','#3F9B5B'],Math.PI);pop(w-70,Math.max(40,Math.min(h-30,yy)),'+100','#E2B84A');banner('POINT!',me==4?'Match point for you':'You '+me+', CPU '+ai,true); break; } }
        if(!A.lowFx&&serveT<=0){ trail.push({x:ball.x,y:ball.y}); if(trail.length>10)trail.shift(); } }
      if(state=='play'&&!quizzing&&mode=='c'&&(me>=5||ai>=5))finish();
      if(state=='play'&&mode=='x'&&(me>=5||ai>=5))finishX();
      if(state=='play'&&mode=='w'&&wBalls<=0)finishW(); }
    for(let i=parts.length-1;i>=0;i--){ const q=parts[i]; q.life-=dt; if(q.life<=0){ parts.splice(i,1); continue; } q.x+=q.vx*dt; q.y+=q.vy*dt; q.vx*=Math.pow(.04,dt); q.vy*=Math.pow(.04,dt); }
    for(let i=pops.length-1;i>=0;i--){ pops[i].life-=dt; if(pops[i].life<=0)pops.splice(i,1); }
    draw(); });
  A._dbg=A._dbg||{}; A._dbg.pong={ gp:()=>({st:state,me,ai,py,ay,PH,ball:{...ball},serveT,overT,rally,shT,resumed,quizzing,helpOpen,HB,touch:TOUCH,rec:REC,recBad,skin:skNow(),newSk,ban:ban?ban.txt+'|'+ban.sub:'',pops:pops.map(q=>q.txt),parts:parts.length,trail:trail.length,up:!!up,dn:!!dn,bad:!!badSnap,mRally,mpT,mode,paused,padT,helpPage,wHits,wBalls,wBells,bellY,wNew,wSk,wOpen:wOpen(),showMB:showMB(),MB,PB,WX,BELL,cap:cap(),kbFoc,xOpen:xOpen(),CB,sp:ball.sp||0,pvy,bk:bkNow(),xNew,X_NEED,SPIN,balls:BK.map(e=>e.k+(hasB(e)?1:0)).join(),WMED,XMED,medW:medW(),medX:medX(),crown:crownOpen(),wMedNew,xMedNew,xSk,medBar:medBar(),medLineW:medLine(0),medLineX:medLine(1),sks:SK.map(e=>e.k+(has(e)?1:0)).join(),MDS:MDS.map(e=>e.k+':'+e.L.join('/')).join(),md:MDS.map(e=>mdOf(e)).join(''),md0:MDS.map(e=>md0[e.k]).join(''),pts0,mpts:mPts(),AT_NEED,atOpen:atOpen(),atOn,atNew,newMds:newMds.slice(),newsLine:newsLine(),gaveUp,canGive:canGive(),GB,GA,askT,PN_NEED,pnOpen:pnOpen(),pnOn,pnNew,railAge:[t-railT[0],t-railT[1]],railX:railX.slice(),foc:(a=>a&&helpEl&&helpEl.contains(a)?(a.dataset.gp||(a.dataset.sk?'sk-'+a.dataset.sk:a.dataset.bk?'bk-'+a.dataset.bk:'tab-'+a.dataset.tab)):'')(document.activeElement)}),
    help:pg=>openHelp(pg), start:()=>start(), pause:()=>pause(), resume:()=>resume(), blur:()=>blur(), swap:m=>swap(m), mb:()=>mbPress(), cb:()=>cbPress(), art:{medalAt,bat,leafAt,pennAt}, give:()=>giveUp(), quiet:()=>mdFill(), snapNow:()=>snapFn(), set:o=>{ if(o.me!=null){me=o.me;api.score(me*100);} if(o.ai!=null)ai=o.ai; if(o.py!=null)py=o.py; if(o.ay!=null)ay=o.ay; if(o.ball)Object.assign(ball,o.ball); if(o.serveT!=null)serveT=o.serveT; if(o.overT!=null)overT=o.overT; if(o.rally!=null)rally=o.rally; if(o.padT!=null)padT=o.padT; if(o.askT!=null)askT=o.askT; if(o.wHits!=null)wHits=o.wHits; if(o.wBalls!=null)wBalls=o.wBalls; if(o.bellY!=null)bellY=o.bellY; if(o.pvy!=null)pvy=o.pvy; if(o.rec){ Object.assign(REC,o.rec); saveRec(); } } };
  return()=>{offK();offL();window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',vis);window.removeEventListener('keydown',helpKey,true);c.removeEventListener('pointerdown',pd);c.removeEventListener('pointermove',pm);c.removeEventListener('pointerup',pu);c.removeEventListener('pointercancel',pu);closeHelp();saveRec();if(A._dbg)delete A._dbg.pong;};
}});
})();
