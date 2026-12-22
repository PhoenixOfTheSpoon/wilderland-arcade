(function(){
const A = window.Arcade, C = A.C;

A.register('snake', { mount(host, api){
  if(A.edu&&A.edu.on&&A.snakeMath) return A.snakeMath(host,api);
  const {g,w,h} = A.canvas(host), COLS=20, ROWS=19, S=24, OY=24;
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
  const ITEMS = {apple:{c:C.red,pts:1}, gold:{c:C.gold,pts:3,ttl:7}, shroom:{c:'#c98bd8',pts:1,ttl:8}, berry:{c:C.sky,pts:1,ttl:8}};
  let st='ready', level=1, score=0, lives=3, eaten=0, snake=[], prev=[], dir={x:1,y:0}, q=[], acc=0, walls=new Set(), portals=[], L=LEVELS[0], items=[], slowT=0, parts=[], banner=null, flash=0, readyT=0, resumed=false, tick=0;
  const need = () => 5 + level*2;
  const K = (x,y) => x+','+y;
  const stepTime = () => Math.max(.07, A.D(.21,.17,.135) - (level-1)*.009 - eaten*.0015) * (slowT>0 ? 1.7 : 1) * (1 + .1*A.U('calm'));
  const occupied = (x,y) => walls.has(K(x,y)) || snake.some(s=>s.x==x&&s.y==y) || items.some(i=>i.x==x&&i.y==y) || portals.some(p=>p.x==x&&p.y==y);
  const freeCell = () => { for (let k=0;k<500;k++){ const x=Math.random()*COLS|0, y=Math.random()*ROWS|0; if(!occupied(x,y) && Math.abs(x-snake[0].x)+Math.abs(y-snake[0].y)>3) return {x,y}; } return {x:1,y:1}; };
  const spawn = (type) => { const c = freeCell(); items.push({...c, type, ttl: ITEMS[type].ttl||0, born: performance.now()}); };
  const loadLevel = () => { L = LEVELS[(level-1)%LEVELS.length]; walls = new Set(L.cells().map(([x,y])=>K(x,y))); for(let x=0;x<=10;x++) walls.delete(K(x,9));
    portals = []; [L.portals, L.portals2].forEach((pp,ix)=>{ if(pp) { portals.push({x:pp[0][0],y:pp[0][1],to:portals.length+1,c:ix?C.sky:C.lavender},{x:pp[1][0],y:pp[1][1],to:portals.length,c:ix?C.sky:C.lavender}); } });
    portals.forEach(p=>walls.delete(K(p.x,p.y))); };
  const placeSnake = () => { snake=[{x:6,y:9},{x:5,y:9},{x:4,y:9},{x:3,y:9}]; prev=snake.map(s=>({...s})); dir={x:1,y:0}; q=[]; acc=0; items=[]; spawn('apple'); readyT=1; };
  const reset = () => { level=1; score=0; lives=A.lives(A.D(5,3,2)+A.U('life')); eaten=0; slowT=0; resumed=false; loadLevel(); placeSnake(); api.score(0); };
  reset();
  const R = api.resume; if (R && R.v==2) { level=R.level; score=R.score; lives=R.lives; eaten=R.eaten||0; loadLevel(); placeSnake(); api.score(score); resumed=true; }
  const burst = (x,y,c,n=12) => { for(let i=0;i<n;i++){ const a=Math.random()*6.3, v=40+Math.random()*120; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.6,c}); } };
  const crash = () => { if (!A.immortal) lives--; flash=.4; A.sfx('bad'); burst(snake[0].x*S+S/2, OY+snake[0].y*S+S/2, C.red, 18);
    if (lives<=0) { st='dead'; A.sfx('over'); api.over(score); return; } banner={t:1.6,txt:'OUCH!',sub:lives+' '+(lives==1?'life':'lives')+' left'}; placeSnake(); };
  const levelUp = () => { level++; eaten=0; score+=5; api.score(score); A.sfx('win'); api.stat&&api.stat('snakeLevel',level); loadLevel(); placeSnake();
    const L2=LEVELS[(level-1)%LEVELS.length]; banner={t:2.4,txt:'LEVEL '+level+' · '+L2.name.toUpperCase(),sub:(L2.wrap?'Dashed edges wrap around':'Solid walls — don’t touch the edges')+(L2.portals?' · portals!':'')}; };
  const step = () => {
    if (q.length) { const n=q.shift(); if (n.x!=-dir.x || n.y!=-dir.y) dir=n; }
    prev = snake.map(s=>({...s}));
    let hx = snake[0].x+dir.x, hy = snake[0].y+dir.y;
    if (L.wrap) { hx=(hx+COLS)%COLS; hy=(hy+ROWS)%ROWS; } else if (hx<0||hy<0||hx>=COLS||hy>=ROWS) return crash();
    const p = portals.find(p=>p.x==hx&&p.y==hy); if (p) { const o=portals[p.to]; hx=o.x+dir.x; hy=o.y+dir.y; if (L.wrap){hx=(hx+COLS)%COLS;hy=(hy+ROWS)%ROWS;} A.tone(880,.08,'sine',.05); }
    if (walls.has(K(hx,hy)) || snake.slice(0,-1).some(s=>s.x==hx&&s.y==hy)) return crash();
    snake.unshift({x:hx,y:hy});
    const ii = items.findIndex(i=>i.x==hx&&i.y==hy);
    if (ii>=0) { const it=items.splice(ii,1)[0], D=ITEMS[it.type]; score+=D.pts; api.score(score); burst(hx*S+S/2, OY+hy*S+S/2, D.c);
      if (it.type=='apple') { eaten++; A.sfx('point'); if (eaten>=need()) return levelUp(); spawn('apple'); const r=Math.random();
        if (r<.16 && !items.some(i=>i.type=='gold')) spawn('gold'); else if (r<.24 && level>=2 && !items.some(i=>i.type=='shroom')) spawn('shroom'); else if (r<.32 && snake.length>8 && !items.some(i=>i.type=='berry')) spawn('berry'); }
      else if (it.type=='gold') { A.sfx('coin'); eaten+=3; banner={t:1,txt:'+3 GOLDEN APPLE',sub:'+3 toward the next level'}; if (eaten>=need()) return levelUp(); }
      else if (it.type=='shroom') { slowT=6; A.sfx('coin'); banner={t:1.2,txt:'SLOW-MO',sub:'6 seconds'}; snake.pop(); }
      else if (it.type=='berry') { const cut=Math.min(4,snake.length-4); snake.splice(-cut); prev.splice(-cut); A.sfx('flip'); banner={t:1,txt:'SHRINK -'+cut}; } }
    else { snake.pop(); }
  };
  const offK = A.keys(e=>{ const k=e.key.length==1?e.key.toLowerCase():e.key; const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k];
    if (k=='p' && (st=='play'||st=='paused')) { st = st=='play'?'paused':'play'; return; }
    if (st!='play') { if (k==' '||k=='Enter'||m) { if (st=='dead') reset(); if (st!='paused') st='play'; else st='play'; } if(!m) return; }
    if (m) { const last = q.length ? q[q.length-1] : dir; if ((m[0]!=-last.x||m[1]!=-last.y) && (m[0]!=last.x||m[1]!=last.y) && q.length<3) q.push({x:m[0],y:m[1]}); } });
  const rr = (x,y,ww,hh,r) => { g.beginPath(); g.roundRect ? g.roundRect(x,y,ww,hh,r) : g.rect(x,y,ww,hh); };
  const draw = (f) => {
    g.fillStyle='#0d4a35'; g.fillRect(0,0,w,h);
    for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) { g.fillStyle=(x+y)%2?'#10573f':'#0f5139'; g.fillRect(x*S,OY+y*S,S,S); }
    if (L.wrap) { g.strokeStyle='rgba(213,243,103,.35)'; g.setLineDash([6,6]); g.lineWidth=2; g.strokeRect(1,OY+1,w-2,ROWS*S-2); g.setLineDash([]); }
    else { g.strokeStyle='#8D5B1D'; g.lineWidth=4; g.strokeRect(2,OY+2,w-4,ROWS*S-4); }
    walls.forEach(key=>{ const [x,y]=key.split(',').map(Number); g.fillStyle='#6e6a5e'; rr(x*S+1,OY+y*S+1,S-2,S-2,6); g.fill(); g.fillStyle='rgba(255,255,255,.12)'; rr(x*S+4,OY+y*S+3,S-12,6,3); g.fill(); });
    portals.forEach(p=>{ const cx=p.x*S+S/2, cy=OY+p.y*S+S/2; for(let r=3;r>0;r--){ g.strokeStyle=p.c; g.globalAlpha=.25*r; g.lineWidth=2; g.beginPath(); g.arc(cx,cy,(S/2-2)*(r/3)+Math.sin(tick*4+r)*1.5,0,7); g.stroke(); } g.globalAlpha=1; g.fillStyle=p.c; g.globalAlpha=.55+.25*Math.sin(tick*5); g.beginPath(); g.arc(cx,cy,5,0,7); g.fill(); g.globalAlpha=1; g.strokeStyle=p.c; g.lineWidth=2.5; g.beginPath(); g.arc(cx,cy,S/2-2,tick*3,tick*3+4.2); g.stroke(); });
    const now = performance.now();
    items.forEach(it=>{ const cx=it.x*S+S/2, cy=OY+it.y*S+S/2, bob=Math.sin(tick*5+it.x)*1.5, D=ITEMS[it.type]; let fade=1;
      if (it.ttl) { const left=it.ttl-(now-it.born)/1000; if (left<2) fade=.4+.6*Math.abs(Math.sin(left*8)); } g.globalAlpha=fade;
      if (it.type=='shroom') { g.fillStyle='#f1e6d0'; g.fillRect(cx-3,cy+bob,6,8); g.fillStyle=D.c; g.beginPath(); g.arc(cx,cy+bob,9,Math.PI,0); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(cx-3,cy-4+bob,1.6,0,7); g.arc(cx+3,cy-3+bob,1.3,0,7); g.fill(); }
      else if (it.type=='berry') { g.fillStyle=D.c; [[-3,0],[3,0],[0,-4],[0,3]].forEach(([dx,dy])=>{ g.beginPath(); g.arc(cx+dx,cy+dy+bob,4,0,7); g.fill(); }); }
      else { g.fillStyle=D.c; g.beginPath(); g.arc(cx-3,cy+1+bob,7,0,7); g.arc(cx+3,cy+1+bob,7,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.45)'; g.beginPath(); g.arc(cx-4,cy-2+bob,2.2,0,7); g.fill();
        g.strokeStyle='#5a3a12'; g.lineWidth=2; g.beginPath(); g.moveTo(cx,cy-5+bob); g.lineTo(cx+1,cy-9+bob); g.stroke(); g.fillStyle=C.green; g.beginPath(); g.ellipse(cx+4,cy-8+bob,4,2,-.5,0,7); g.fill();
        if (it.type=='gold') { g.strokeStyle='rgba(249,191,1,.6)'; g.lineWidth=1.5; g.beginPath(); g.arc(cx,cy+bob,12+Math.sin(tick*6)*2,0,7); g.stroke(); } }
      g.globalAlpha=1; });
    const pts = snake.map((s,i)=>{ const p0=prev[i]||s; const jump=Math.abs(p0.x-s.x)+Math.abs(p0.y-s.y)>1; const fx=jump?s.x:p0.x+(s.x-p0.x)*f, fy=jump?s.y:p0.y+(s.y-p0.y)*f; return {x:fx*S+S/2, y:OY+fy*S+S/2, jump}; });
    const runs=[]; let cur=[]; pts.forEach((pt,i)=>{ if (i && Math.hypot(pt.x-pts[i-1].x,pt.y-pts[i-1].y)>S*1.5) { runs.push(cur); cur=[]; } cur.push(pt); }); runs.push(cur);
    const path = r => { g.beginPath(); r.forEach((pt,i)=>i?g.lineTo(pt.x,pt.y):g.moveTo(pt.x,pt.y)); if (r.length==1) g.lineTo(r[0].x+.1,r[0].y); };
    g.lineCap='round'; g.lineJoin='round';
    runs.forEach(r=>{ g.strokeStyle='#014a37'; g.lineWidth=S-1; path(r); g.stroke(); });
    runs.forEach(r=>{ g.strokeStyle= slowT>0 ? '#c98bd8' : '#00B451'; g.lineWidth=S-6; path(r); g.stroke(); });
    runs.forEach(r=>{ g.strokeStyle='rgba(213,243,103,.35)'; g.lineWidth=4; g.setLineDash([4,10]); path(r); g.stroke(); g.setLineDash([]); });
    const hd=pts[0]; if (hd) A.charAnim(g, hd.x, hd.y, {seed:5, box:[-S*1.15, -S*1.15, S*2.3, S*2.3], feet:S/2}, performance.now()/1000, g => { g.translate(-hd.x, -hd.y);   /* ART 5: house style (head only) */
      g.fillStyle=C.lime; g.beginPath(); g.arc(hd.x,hd.y,S/2-1,0,7); g.fill(); g.strokeStyle='#015640'; g.lineWidth=2; g.stroke();
      const ex=dir.x, ey=dir.y, px=-ey, py=ex; [1,-1].forEach(sd=>{ const cx=hd.x+ex*3+px*5*sd, cy=hd.y+ey*3+py*5*sd; g.fillStyle='#fff'; g.beginPath(); g.arc(cx,cy,3.6,0,7); g.fill(); g.fillStyle=C.ink; g.beginPath(); g.arc(cx+ex*1.3,cy+ey*1.3,1.8,0,7); g.fill(); });
      if (Math.sin(tick*7)>.3) { g.strokeStyle=C.red; g.lineWidth=2; g.beginPath(); g.moveTo(hd.x+ex*10,hd.y+ey*10); g.lineTo(hd.x+ex*16,hd.y+ey*16); g.lineTo(hd.x+ex*18+px*3,hd.y+ey*18+py*3); g.moveTo(hd.x+ex*16,hd.y+ey*16); g.lineTo(hd.x+ex*18-px*3,hd.y+ey*18-py*3); g.stroke(); } });
    parts.forEach(p=>{ g.globalAlpha=Math.max(0,p.t/.6); g.fillStyle=p.c; g.fillRect(p.x-2,p.y-2,4,4); }); g.globalAlpha=1;
    if (flash>0) { g.fillStyle='rgba(255,69,57,'+flash*.7+')'; g.fillRect(0,0,w,h); }
    g.fillStyle='#0b2e24'; g.fillRect(0,0,w,OY); g.font='700 13px '+A.font; g.textBaseline='middle';
    g.textAlign='left'; g.fillStyle=C.lime; A.FT(g, 'LV '+level+' · '+L.name.toUpperCase(),8,OY/2+1);
    const bx=190, n=need(); g.fillStyle='rgba(255,255,255,.15)'; rr(bx,7,110,10,5); g.fill(); g.fillStyle=C.red; rr(bx,7,110*Math.min(1,eaten/n),10,5); g.fill();
    g.fillStyle='#fff'; g.font='700 11px '+A.font; A.FT(g, eaten+'/'+n,bx+116,OY/2+1);
    g.textAlign='right'; g.font='700 13px '+A.font; g.fillStyle='#ffd0e8'; A.FT(g, '♥'.repeat(Math.max(0,lives)),w-70,OY/2+1); g.fillStyle='#fff'; A.FT(g, score,w-8,OY/2+1); g.textBaseline='alphabetic';
    if (slowT>0) { g.fillStyle='#c98bd8'; g.font='700 11px '+A.font; g.textAlign='right'; A.FT(g, 'SLOW '+Math.ceil(slowT),w-8,OY+16); }
    if (banner && banner.t>0) { g.globalAlpha=Math.min(1,banner.t); g.fillStyle='rgba(1,86,64,.9)'; rr(50,190,380,banner.sub?66:44,14); g.fill(); g.textAlign='center'; g.fillStyle=C.lime; g.font='700 20px '+A.font; A.FT(g, banner.txt,w/2,220,360); if (banner.sub) { g.fillStyle='#fff'; g.font='500 13px '+A.font; A.FT(g, banner.sub,w/2,243,360); } g.globalAlpha=1; }
    if (st=='play' && readyT>0) { g.textAlign='center'; g.fillStyle='rgba(255,255,255,'+Math.min(1,readyT*2)+')'; g.font='700 26px '+A.font; A.FT(g, 'READY',w/2,OY+5*S); }
    if (st=='ready') A.overlayText(g,w,h,resumed?'PAUSED':'SNAKE',resumed?'Level '+level+' · Space or an arrow to continue':'Arrows/WASD · eat apples to clear each level · Space');
    if (st=='paused') A.overlayText(g,w,h,'PAUSED','Press P to keep going');
    if (st=='dead') A.overlayText(g,w,h,'GAME OVER','Level '+level+' · score '+score+' · Space to play again');
  };
  const offL = A.loop(dt=>{ A.mood(() => ({danger: st=="play" && lives==1, boss: false})); tick+=dt;
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;p.t-=dt;}); parts=parts.filter(p=>p.t>0); flash=Math.max(0,flash-dt); if (banner) banner.t-=dt;
    if (st=='play') { if (readyT>0) readyT-=dt; else { slowT=Math.max(0,slowT-dt); const now=performance.now(); items=items.filter(i=>!i.ttl || (now-i.born)/1000<i.ttl);
        acc+=dt; const stp=stepTime(); while (acc>=stp && st=='play') { acc-=stp; step(); } } }
    draw(st=='play'&&readyT<=0 ? Math.min(1,acc/stepTime()) : 1); });
  api.snap && api.snap(()=> st=='dead' || (st=='ready' && !resumed) ? null : {v:2, level, score, lives, eaten});
  return ()=>{offK();offL();};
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
  const SK=[{k:'plain',n:'Plain',need:0},{k:'log',n:'Log',need:3},{k:'stone',n:'Mossy Stone',need:6},{k:'gold',n:'Gold Star',need:11}];   // paddles, earned by the highest level you have reached
  const skNow=()=>{ const e=SK.find(q=>q.k==REC.sk); return e&&rn('bl')>=e.need?e.k:'plain'; };
  let skin=skNow(), helpOpen=false, helpEl=null, overT=0, pops=[], trail=[], padT=0, shT=0, newSk='', runBricks=0, runPw=0, runBoss=0;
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
  const brickAt=(q,k,X,Y)=>{ const col=k.tnt?'#D9503F':colors[k.r%colors.length], x=(X==null?k.x:X)+2, y=Y==null?k.y:Y, W=bw-4;
    q.fillStyle=INK; rr(q,x-1,y-1,W+2,BH+2,5); q.fill(); q.globalAlpha=k.max>1?.5+.5*(k.hp/k.max):1; q.fillStyle=col; rr(q,x+1,y+1,W-2,BH-2,3.5); q.fill(); q.globalAlpha=1;
    q.fillStyle='rgba(255,255,255,.34)'; q.fillRect(x+4,y+3,W-8,2.5); q.fillStyle='rgba(0,0,0,.2)'; q.fillRect(x+3,y+BH-5,W-6,2.5);
    if(k.gold){ q.strokeStyle='#F6D45A'; q.lineWidth=2.5; rr(q,x+2.5,y+2.5,W-5,BH-5,3); q.stroke(); }
    if(k.max>1){ q.fillStyle=INK; q.font='700 11px '+A.font; q.textAlign='center'; A.FT(q,k.hp,x+W/2,y+13); } else if(k.tnt){ q.fillStyle='#fff'; q.font='700 10px '+A.font; q.textAlign='center'; A.FT(q,'TNT',x+W/2,y+13); } };
  const padAt=(q,cx,y,W,sk,wide)=>{ const x=cx-W/2; q.fillStyle=INK; rr(q,x-2,y-2,W+4,14,7); q.fill();
    q.fillStyle=sk=='log'?'#9A6A3A':sk=='stone'?'#8E949A':sk=='gold'?'#E0B84A':'#3FA66B'; rr(q,x,y,W,10,5); q.fill(); q.fillStyle='rgba(255,255,255,.3)'; rr(q,x+5,y+1.5,W-10,2.5,1.2); q.fill();
    if(sk=='log'){ q.strokeStyle='#6E4622'; q.lineWidth=1.3; q.beginPath(); for(let i=14;i<W-12;i+=13){ q.moveTo(x+i,y+6); q.lineTo(x+i+6,y+6); } q.stroke(); q.fillStyle='#E2C592'; for(const ex of[x+5,x+W-5]){ q.beginPath(); q.arc(ex,y+5,3.4,0,7); q.fill(); } q.strokeStyle='#6E4622'; q.lineWidth=1; for(const ex of[x+5,x+W-5]){ q.beginPath(); q.arc(ex,y+5,1.5,0,7); q.stroke(); } }
    else if(sk=='stone'){ q.fillStyle='#7FA65A'; for(let i=8;i<W-8;i+=17){ q.beginPath(); q.arc(x+i,y+1.5,4,Math.PI,0); q.fill(); } q.fillStyle='#6B7177'; for(let i=16;i<W-6;i+=19)q.fillRect(x+i,y+6,3,2); }
    else if(sk=='gold'){ q.fillStyle='#FBF7EE'; q.strokeStyle=INK; q.lineWidth=1.2; q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?2.4:5.4; q.lineTo(cx+Math.cos(a)*r,y+5+Math.sin(a)*r); } q.closePath(); q.fill(); q.stroke(); }
    if(wide){ q.fillStyle='#D5F367'; rr(q,x,y,7,10,5); q.fill(); rr(q,x+W-7,y,7,10,5); q.fill(); } };
  // the hooks the old rule lines call: they only count, draw and make sound
  const onKill=(k,pts)=>{ runBricks++; inc('br'); if(pops.length<24)pop(k.x+bw/2,k.y+4,'+'+A.fmt(pts)); };
  const onPad=(b,off)=>{ padT=.12; try{ A.tone(300+Math.abs(off)*160,.05,'triangle',.04); }catch(e){} if(!A.lowFx)for(let i=0;i<4;i++)parts.push({x:b.x,y:h-30,vx:(Math.random()-.5)*160,vy:-60-Math.random()*90,t:.3,c:'#FBF7EE'}); };
  const onGot=d=>{ runPw++; inc('pw'); if(d.k=='slow')pop(px,h-52,'SLOW',PWC.slow); if(d.k=='life')pop(px,h-52,'+1 LIFE',PWC.life); if(d.k=='multi')pop(px,h-52,'MULTIBALL',PWC.multi); };
  const onBoss=()=>{ runBoss++; inc('bo'); saveRec(); if(!A.lowFx)shT=.35; };
  const onLost=()=>{ if(!A.lowFx)shT=.25; trail=[]; };
  const onLevel=()=>{ const pb=rn('bl'); let got=null; up('bl',level); for(const e of SK) if(e.need&&level>=e.need&&pb<e.need)got=e; if(got){ REC.sk=got.k; skin=got.k; newSk=got.n; if(banner)banner.sub=(banner.sub?banner.sub+' · ':'')+'NEW PADDLE: '+got.n.toUpperCase(); banner.t=3; } saveRec(); };
  const endRun=()=>{ overT=.7; inc('g'); up('bs',score); up('bl',level); saveRec(); };
  const fx=dt=>{ overT=Math.max(0,overT-dt); padT=Math.max(0,padT-dt); shT=Math.max(0,shT-dt); pops.forEach(q=>{ q.t-=dt; q.y-=34*dt; }); pops=pops.filter(q=>q.t>0);
    if(state=='play'&&!quizzing){ up('bc',combo); if(!A.lowFx){ for(const b of balls) if(!b.stuck)trail.push({x:b.x,y:b.y,t:.22}); if(trail.length>90)trail.splice(0,trail.length-90); } } trail.forEach(q=>q.t-=dt); trail=trail.filter(q=>q.t>0); };
  const overlay=(big,lines,col)=>{ g.fillStyle='rgba(1,62,48,.86)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.fillStyle=col||'#D5F367'; g.font='700 34px '+A.font; const y0=h/2-70-lines.length*11; A.FT(g,big,w/2,y0);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s,i)=>A.FT(g,s,w/2,y0+34+i*23,w-24));
    g.fillStyle=INK; rr(g,HB.x-2.5,HB.y-2.5,HB.w+5,HB.h+5,20); g.fill(); g.fillStyle='#FBF7EE'; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',w/2,HB.y+23); };
  const closeHelp=()=>{ if(!helpOpen)return; helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=()=>{ if(helpOpen||state=='play'||quizzing)return; helpOpen=true; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    const pic=(W,H,fn)=>{ const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; cv.style.cssText='width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q=cv.getContext('2d'); q.scale(2,2); fn(q); return cv; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='bk-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:466px;max-height:476px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>e.stopPropagation(); helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:12px;line-height:1.22;margin:0 0 2px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const head=s=>card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:3px 0 2px',s));
    card.appendChild(mk('div','font-size:16px;font-weight:700;margin:0 0 3px','How to play'));
    line('Play.',(TOUCH?'Slide a finger to move the paddle and tap to launch the ball.':'Move the paddle with the mouse or the arrow keys. Space or a click launches the ball.')+' Break every brick to clear the level. Lose your last ball and a life is gone.');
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
    const row=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px'); const cur=skNow();
    SK.forEach(e=>{ const open=rn('bl')>=e.need, bt=mk('button','border:'+(cur==e.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==e.k?'#F6E3A1':'#EDE9D8')+';padding:3px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=e.k; bt.dataset.open=open?'1':'0';
      bt.append(pic(92,22,q=>padAt(q,46,6,76,e.k,false)),mk('div','',open?e.n:'Level '+e.need)); if(open)bt.onclick=()=>{ REC.sk=e.k; skin=e.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok=mk('button','display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='bk-ok'; ok.onclick=closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey=e=>{ if(!helpOpen)return; if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(e.key=='ArrowLeft'||e.key=='ArrowRight')e.stopPropagation(); };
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
    if(level%5==0){ const kind=(level/5-1)%BOSSES.length, d=BOSSES[kind], cyc=Math.floor((level/5-1)/BOSSES.length), mhp=Math.round((16+level*4)*A.D(.8,1,1.3)*(1+cyc*.5));
      boss={kind,cyc,sh:1,dashT:0,rage:cyc>0?1:0,x:w/2-d.w/2,y:kind==7?60:80,w:d.w,h:d.h,hp:mhp,max:mhp,vx:(d.s+level*4)*(Math.random()<.5?-1:1),ft:2,ft2:4,dg:0,t:0,tp:0,hitT:0,name:d.n+(cyc?' MK '+(cyc+1):'')};
      for(const k of[0,1,3,4,5,6,8,9]){const hp=1+Math.ceil(level/5); bricks.push({x:k*bw,y:190,r:2,hp,max:hp,alive:1});}
      drops=[]; banner={t:2.6,txt:'BOSS: '+d.n,sub:'“'+d.q+'”'}; return; }
    const sh=SHAPES[(level-Math.floor(level/5)-1)%SHAPES.length], rows=sh[1]||Math.min(8,4+Math.floor(level/2));
    for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){ if(!sh[0](r,k,rows)) continue;
      const hp=1+(r<Math.floor(level/2)?Math.ceil(level/3):0);
      bricks.push({x:k*bw,y:46+r*(BH+4),r,hp,max:hp,alive:1,tnt:level>=3&&Math.random()<.07,gold:Math.random()<.04,mv:(level>=8&&level%2==0&&r%2)?(40+Math.min(200,level*2))*(r%4==1?1:-1):0}); }
    drops=[]; banner={t:1.6,txt:'LEVEL '+level}; };
  const reset=()=>{px=w/2;pw=A.D(100,80,64)+10*A.U('wide');score=0;lives=A.lives(A.D(5,3,2)+A.U('life'));level=1;combo=0;comboT=0;fireT=laserT=catchT=0;bombN=0;wideT=slowT=0;wideN=0;flash=0;build();serve();api.score(0);};
  reset();
  let resumed=false; const RS=api.resume;
  if(RS&&RS.level){ level=RS.level; score=RS.score; lives=RS.lives; build(); if(level%5&&RS.bricks)bricks=RS.bricks.map(k=>Object.assign({},k,{alive:1})); serve(); api.score(score); resumed=true; banner={t:2,txt:'WELCOME BACK',sub:'Level '+level+' · '+lives+' lives'}; }
  api.snap&&api.snap(()=>state=='dead'||(state=='ready'&&!resumed)?null:{level,score,lives,bricks:bricks.filter(k=>k.alive&&!k.sum).map(({x,y,r,hp,max,tnt,gold,mv})=>({x,y,r,hp,max,tnt,gold,mv}))});
  const start=()=>{ if(helpOpen||overT>0||quizzing)return; if(state=='dead'){reset();resumed=false;runBricks=runPw=runBoss=0;newSk='';} state='play'; balls.forEach(b=>b.stuck&&launch(b)); };
  const offK=A.keys(e=>{ if((e.key=='u'||e.key=='U')&&A.infiniteHints&&state=='play'){ phaseT=2; A.sfx('coin'); banner={t:1,txt:'PHASE',sub:'2 seconds'}; } if(e.key==' '){ if(state!='play')start(); else balls.forEach(b=>b.stuck&&launch(b)); } });
  const kd=e=>{if(e.key=='ArrowLeft'||e.key=='a')left=e.type=='keydown';if(e.key=='ArrowRight'||e.key=='d')right=e.type=='keydown';};
  window.addEventListener('keydown',kd);window.addEventListener('keyup',kd);
  const mm=e=>{const b=c.getBoundingClientRect();px=(e.clientX-b.left)*w/b.width;};c.addEventListener('pointermove',mm);   /* 38t: pointer events, so a finger slides the paddle too (was mouse only) */
  const md=e=>{ if(helpOpen||quizzing)return; const b=c.getBoundingClientRect(), qx=(e.clientX-b.left)*w/b.width, qy=(e.clientY-b.top)*h/b.height;
    if(state!='play'){ if(qx>=HB.x&&qx<=HB.x+HB.w&&qy>=HB.y&&qy<=HB.y+HB.h){ openHelp(); return; } start(); if(state=='play')px=qx; return; }
    px=qx; balls.forEach(b=>b.stuck&&launch(b)); }; c.addEventListener('pointerdown',md);
  const add=n=>{score+=n;api.score(score);};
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
  const hitBrick=(k,d)=>{ k.hp-=d; combo++; comboT=4; milestone();
    if(k.hp<=0)kill(k); else { add(5*level); A.sfx('hit'); }
    if(bombN>0){ bombN--; boom(k.x+bw/2,k.y+BH/2,bw*1.6); } };
  const damageBoss=d=>{ const B=boss; if(!B||B.hp<=0)return; B.hp=Math.max(0,B.hp-d); B.hitT=.12; combo++; comboT=4; milestone(); add(20*level*Math.max(1,combo>>2)); A.sfx('hit');
    if(B.hp<=0){ const bb=500*level*(1+B.cyc); add(bb); A.sfx('win'); flash=.2; shots=[]; bricks.forEach(k=>{if(k.sum)k.alive=0;}); burst(B.x+B.w/2,B.y+B.h/2,C.gold,30); api.stat&&api.stat('bossKills',1,'add'); onBoss(); banner={t:2,txt:B.name+' DEFEATED',sub:'+'+bb}; } };
  A.admins=A.admins||{}; A.admins.breakout=[{label:'Go to level', num:10, min:1, run:n=>A.breakoutAdmin&&A.breakoutAdmin.goLevel(Math.floor(n))}, {label:'Add balls', num:5, min:1, max:200, run:n=>A.breakoutAdmin&&A.breakoutAdmin.addBalls(Math.floor(n))}, {label:'Set ball power', num:10, min:1, max:100000, run:n=>{ A.ballPower=Math.floor(n); }}];
  A.breakoutAdmin={ goLevel:n=>{ level=n; build(); serve(); if(state!='play')state='play'; }, addBalls:n=>{ const src=balls.find(b=>!b.stuck); for(let i=0;i<n;i++){ const a=-Math.PI/2+(Math.random()-.5)*1.6, v=spd(); balls.push({x:src?src.x:px,y:src?src.y:h-40,vx:Math.cos(a)*v,vy:Math.sin(a)*v}); } if(state!='play')state='play'; A.sfx('coin'); } };
  const offL=A.loop(dt=>{ A.mood(() => ({danger: lives==1, boss: !!(boss && boss.hp>0)})); fx(dt);
    if(state=='play'&&!quizzing){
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
      if(lost&&!balls.length){ const die=()=>{ if(!A.immortal) lives--; combo=0; A.sfx('bad'); flash=.3; wideT=0; wideN=0; fireT=laserT=catchT=0; bombN=0; onLost(); if(lives<=0){state='dead';A.sfx('over');endRun();api.over(score);} else serve(); };
        if(A.learnOn()){ quizzing=true; A.quiz(host,'BALL LOST · ANSWER TO KEEP YOUR LIFE',ok=>{ quizzing=false; edu(ok); if(ok){ combo=0; serve(); } else die(); }); } else die(); }
      drops.forEach(d=>{ d.y+=150*dt; if(d.y>h-34&&d.y<h-14&&Math.abs(d.x-px)<pw/2+10){ d.got=1; A.sfx('coin');
        if(d.k=='wide'){wideT=12;wideN++;banner={t:1,txt:'WIDE ×'+wideN};} if(d.k=='slow')slowT=10; if(d.k=='life')lives=A.addLife(lives,api); if(d.k=='fire'){fireT=8;banner={t:1,txt:'FIREBALL'};} if(d.k=='laser'){laserT=10;banner={t:1,txt:'LASERS'};} if(d.k=='bomb'){bombN++;banner={t:1,txt:'BOMB ×'+bombN};} if(d.k=='catch'){catchT=12;banner={t:1,txt:'MAGNET'};}
        if(d.k=='multi'){const src=balls.find(b=>!b.stuck)||balls[0]; if(src){ for(const s of[-.5,.5]){const a=Math.atan2(src.vy,src.vx)+s;balls.push({x:src.x,y:src.y,vx:Math.cos(a)*spd(),vy:Math.sin(a)*spd()});} }}
        add(50); onGot(d); } });
      drops=drops.filter(d=>!d.got&&d.y<h+20);
      if(bricks.every(k=>!k.alive)&&!(boss&&boss.hp>0)){ const bonus=250*level+lives*100; add(bonus); A.sfx('win'); level++; api.stat&&api.stat('brkLevel',level); build(); serve(); banner={t:2,txt:'LEVEL '+level,sub:'+'+bonus+' clear bonus'}; onLevel(); }
    }
    if(!bgB){bgB=document.createElement('canvas');bgB.width=w;bgB.height=h;const x=bgB.getContext('2d');const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2A4750');gr.addColorStop(.7,'#1C3238');gr.addColorStop(1,'#16282B');x.fillStyle=gr;x.fillRect(0,0,w,h);
      let sd=7; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };   /* 38t: a dusk sky over a pine ridge (the same every time) */
      for(let i=0;i<46;i++){x.fillStyle='rgba(251,247,238,'+(.1+rnd()*.3)+')';x.beginPath();x.arc(rnd()*w,rnd()*(h-130),.7+rnd()*.9,0,7);x.fill();}
      for(const [base,col,st] of[[h-62,'#1F3A3C',34],[h-30,'#172C2D',26]]){ x.fillStyle=col; x.beginPath(); x.moveTo(0,h); x.lineTo(0,base); for(let px0=0;px0<w+st;px0+=st){ const th=22+rnd()*34; x.lineTo(px0+st*.18,base); x.lineTo(px0+st*.5,base-th); x.lineTo(px0+st*.82,base); } x.lineTo(w,h); x.closePath(); x.fill(); } }
    g.drawImage(bgB,0,0); g.save(); if(shT>0&&!A.lowFx)g.translate((Math.random()-.5)*6*Math.min(1,shT*4),(Math.random()-.5)*6*Math.min(1,shT*4));
    if(flash>0){g.fillStyle='rgba(255,69,57,'+(flash)+')';g.fillRect(0,0,w,h);}
    bricks.forEach(k=>{ if(k.alive)brickAt(g,k); });
    drops.forEach(d=>pwAt(g,d.k,d.x,d.y));
    if(boss&&boss.hp>0){ const B=boss,x=B.x,y=B.y,bw2=B.w,bh=B.h,cx=x+bw2/2,hit=B.hitT>0,t=B.t||0;
      const rr=(a,b,c,d,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect?g.roundRect(a,b,c,d,r):g.rect(a,b,c,d);g.fill();};
      const tri=(pts,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();};
      g.save(); if(B.tp>0)g.globalAlpha=.35;
      if(B.kind==0){ rr(x,y,bw2,bh,4,hit?'#fff':'#b8492f'); g.fillStyle='#7a2a18';
        for(let r=1;r<3;r++)g.fillRect(x,y+r*bh/3-1,bw2,2); for(let r=0;r<3;r++)for(let k=1;k<5;k++)g.fillRect(x+k*bw2/5+(r%2?bw2/10:0)-1,y+r*bh/3,2,bh/3);
        tri([cx-56,y+14,cx-20,y+22,cx-56,y+22],C.ink); tri([cx+56,y+14,cx+20,y+22,cx+56,y+22],C.ink); g.fillStyle=C.ink; g.fillRect(cx-26,y+36,52,6); }
      else if(B.kind==1){ rr(x,y,bw2,bh,6,hit?'#fff':'#8d8f94'); g.fillStyle='#6b6d72'; g.fillRect(x+bw2*.25,y+8,10,bh-16); g.fillRect(x+bw2*.7,y+8,10,bh-16);
        tri([x+20,y,x+20,y-22,x+44,y-8,cx,y-28,x+bw2-44,y-8,x+bw2-20,y-22,x+bw2-20,y],C.gold);
        g.fillStyle=C.red; g.fillRect(cx-34,y+14,16,8); g.fillRect(cx+18,y+14,16,8); g.fillStyle=C.ink; g.fillRect(cx-20,y+34,40,5); }
      else if(B.kind==2){ g.fillStyle=hit?'#fff':C.peach; g.beginPath(); g.arc(cx,y+bh/2+4,bh/2,0,7); g.fill();
        rr(cx-bh/2-2,y-4,bh+4,18,8,C.orange); rr(cx+(B.vx>0?14:-44),y+8,30,8,4,C.orange);
        g.fillStyle=C.ink; const ey=y+bh/2; g.beginPath(); g.arc(cx-10,ey,4,0,7); g.arc(cx+10,ey,4,0,7); g.fill();
        g.lineWidth=3; g.strokeStyle=C.ink; g.beginPath(); g.arc(cx,ey+8,10,.2,Math.PI-.2); g.stroke(); }
      else if(B.kind==3){ tri([x-10,y+10,x+bw2+10,y+10,x+bw2+24,y+bh+26,x-24,y+bh+26],'#5b2a86');
        rr(x,y,bw2,bh,12,hit?'#fff':C.lavender); tri([cx-30,y,cx-30,y-30,cx-15,y-14,cx,y-38,cx+15,y-14,cx+30,y-30,cx+30,y],C.gold);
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
        tri([cx-28,y,cx-20,y-18,cx-10,y-6,cx,y-24,cx+10,y-6,cx+20,y-18,cx+28,y],C.gold); g.fillStyle=C.sky; g.beginPath(); g.arc(cx,y-10,3,0,7); g.fill();
        g.fillStyle=C.ink; g.beginPath(); g.arc(cx-20,y+20,4,0,7); g.arc(cx+20,y+20,4,0,7); g.fill(); g.fillRect(cx-12,y+34,24,4); }
      g.restore();
      const hc=['#b8492f','#8d8f94',C.orange,C.lavender,C.gold,C.peach,C.sky,'#7b4ab0','#cccccc',C.pink][B.kind]||C.red;
      g.fillStyle='#333'; g.fillRect(12,32,w-24,6); g.fillStyle=hc; g.fillRect(12,32,(w-24)*B.hp/B.max,6);
      g.fillStyle='#fff'; g.font='700 11px '+A.font; g.textAlign='center'; A.FT(g, B.name+' · '+Math.ceil(B.hp)+' HP'+(B.rage?' · RAGE':''),w/2,48); }
    shots.forEach(s=>{ if(s.laser){ if(s.t<.9){ g.fillStyle='rgba(255,80,60,'+(.15+.25*Math.abs(Math.sin(s.t*18)))+')'; g.fillRect(s.x-12,0,24,h); }
        else { g.fillStyle=C.gold; g.fillRect(s.x-14,0,28,h); g.fillStyle='#fff'; g.fillRect(s.x-5,0,10,h); } return; }
      g.fillStyle=s.c||C.orange; if(s.sq)g.fillRect(s.x-s.r,s.y-s.r,s.r*2,s.r*2); else { g.beginPath(); g.arc(s.x,s.y,s.r||5,0,7); g.fill(); }
      if(s.home){ g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.arc(s.x,s.y,s.r+3,0,7); g.stroke(); } });
    rings.forEach(q=>{g.strokeStyle=C.orange;g.globalAlpha=q.t/.3;g.lineWidth=4;g.beginPath();g.arc(q.x,q.y,q.R*(1-q.t/.3)+6,0,7);g.stroke();}); g.globalAlpha=1;
    parts.forEach(p=>{g.fillStyle=p.c;g.globalAlpha=Math.min(1,p.t*2);g.fillRect(p.x-2,p.y-2,4,4);}); g.globalAlpha=1;
    g.fillStyle=C.gold; bolts.forEach(o=>g.fillRect(o.x-2,o.y-10,4,12));
    if(A.immortal){g.fillStyle=C.gold;g.fillRect(0,h-4,w,4);}
    padAt(g,px,h-28+(padT>0?2:0),pw,skin,wideT>0); if(laserT>0){g.fillStyle=INK;g.fillRect(px-pw/2+1,h-37,10,9);g.fillRect(px+pw/2-11,h-37,10,9);g.fillStyle='#E0B84A';g.fillRect(px-pw/2+3,h-35,6,6);g.fillRect(px+pw/2-9,h-35,6,6);} if(catchT>0){g.fillStyle='#8FCDBD';g.fillRect(px-pw/2+4,h-31,pw-8,2);}
    { const bc=phaseT>0?C.sky:fireT>0?(Math.sin(performance.now()/50)>0?C.orange:C.red):slowT>0?C.lavender:'#FBF7EE'; trail.forEach(q=>{ g.globalAlpha=q.t*1.6; g.fillStyle=bc; g.beginPath(); g.arc(q.x,q.y,R*(.35+q.t*2.4),0,7); g.fill(); }); g.globalAlpha=1;
      if(phaseT>0)g.globalAlpha=.55+.35*Math.sin(performance.now()/40); balls.forEach(b=>{ g.fillStyle=INK; g.beginPath(); g.arc(b.x,b.y,R+1.8,0,7); g.fill(); g.fillStyle=bc; g.beginPath(); g.arc(b.x,b.y,R,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.75)'; g.beginPath(); g.arc(b.x-2,b.y-2,1.8,0,7); g.fill(); }); g.globalAlpha=1; }
    pops.forEach(q=>{ g.globalAlpha=Math.min(1,q.t*2.5); g.textAlign='center'; g.font='700 12px '+A.font; g.lineWidth=3; g.strokeStyle=INK; g.strokeText(q.txt,q.x,q.y); g.fillStyle=q.c; A.FT(g,q.txt,q.x,q.y); }); g.globalAlpha=1;
    g.restore(); g.strokeStyle=INK; g.lineWidth=4; rr(g,2,2,w-4,h-4,11); g.stroke();
    g.font='600 13px '+A.font;g.textAlign='left';g.fillStyle=C.lime;A.FT(g, 'LV '+level,12,24);
    { const x0=20+g.measureText('LV '+level).width, n=Math.min(lives,5); for(let i=0;i<n;i++){ g.fillStyle=INK; g.beginPath(); g.arc(x0+i*15,19,6.3,0,7); g.fill(); g.fillStyle=lives==1?'#D9503F':'#FBF7EE'; g.beginPath(); g.arc(x0+i*15,19,4.6,0,7); g.fill(); } if(lives>5){ g.fillStyle='#FBF7EE'; A.FT(g,'+'+(lives-5),x0+5*15-4,24); } }
    g.textAlign='right'; if(combo>1){ g.fillStyle=combo>=250?C.pink:combo>=50?C.orange:combo>=10?C.gold:C.lime; g.font='700 '+Math.round(Math.min(22,13+Math.log2(combo)*1.2))+'px '+A.font; A.FT(g, 'COMBO ×'+combo,w-12,22); g.fillRect(w-112,26,100*Math.max(0,comboT)/4,3); }
    { const act=[fireT>0&&'FIRE '+Math.ceil(fireT),laserT>0&&'LASER '+Math.ceil(laserT),catchT>0&&'MAGNET '+Math.ceil(catchT),bombN>0&&'BOMB ×'+bombN,wideN>0&&'WIDE ×'+wideN].filter(Boolean).join('  ·  '); if(act){g.font='600 11px '+A.font;g.textAlign='left';g.fillStyle='#fff';A.FT(g, act,12,h-8);} }
    if(state=='play'&&balls.some(b=>b.stuck)){g.textAlign='center';g.fillStyle='#fff';g.font='500 13px '+A.font;A.FT(g, TOUCH?'Tap to launch':'Space or click to launch',w/2,h-50);}
    if(state=='play'&&banner&&banner.t>0){g.globalAlpha=Math.min(1,banner.t);g.textAlign='center';g.fillStyle=C.lime;let fs=34;g.font='700 '+fs+'px '+A.font;while(g.measureText(banner.txt).width>w-24&&fs>14){fs-=2;g.font='700 '+fs+'px '+A.font;}A.FT(g, banner.txt,w/2,h/2+40);
      if(banner.sub){g.fillStyle='#fff';g.font='500 15px '+A.font;A.FT(g, banner.sub,w/2,h/2+66,w-24);} g.globalAlpha=1;}
    if(state=='ready')overlay(resumed?'PAUSED':'BREAKOUT',resumed?['Level '+level+' · '+lives+(lives==1?' life':' lives'),TOUCH?'Tap to continue':'Space or click to continue']:['Break every brick to clear the level.',TOUCH?'Slide a finger to move the paddle.':'Mouse or arrow keys move the paddle.','Catch the power-ups that fall.',TOUCH?'Tap to start':'Space or click to start']);
    if(state=='dead')overlay('GAME OVER',['Level '+level+' · score '+A.fmt(score),'Bricks '+A.fmt(runBricks)+' · power-ups '+runPw+(runBoss?' · bosses '+runBoss:''),'Best level '+(rn('bl')||1)+' · best score '+A.fmt(rn('bs'))].concat(newSk?['New paddle: '+newSk]:[],[TOUCH?'Tap to play again':'Space or click to play again']),'#F6D45A');
  });
  A._dbg=A._dbg||{}; A._dbg.breakout={ gp:()=>({st:state,level,score,lives,combo,px,pw,skin,newSk,rec:REC,recBad,HB,touch:TOUCH,helpOpen,overT,quizzing,resumed,pops:pops.map(q=>q.txt),parts:parts.length,trail:trail.length,shT,balls:balls.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,stuck:!!b.stuck})),drops:drops.map(d=>d.k),alive:bricks.filter(k=>k.alive).length,boss:boss&&boss.hp>0?boss.name:null,wideN,slowT,fireT,laserT,catchT,bombN,banTxt:banner&&banner.t>0?banner.txt+' '+(banner.sub||''):'',run:[runBricks,runPw,runBoss]}),
    help:()=>openHelp(), drop:k=>drops.push({x:px,y:h-40,k}), hit:()=>{ const k=bricks.find(q=>q.alive&&q.hp<=1&&!q.tnt); if(k)hitBrick(k,1); return !!k; }, clear:()=>{ bricks.forEach(k=>k.alive=0); if(boss)boss.hp=0; }, lose:()=>{ balls.forEach(b=>{ b.stuck=false; b.vx=0; b.vy=300; b.y=h+20; }); },
    pad:()=>{ const b=balls[0]; b.stuck=false; b.x=px+10; b.y=h-36; b.vx=0; b.vy=300; }, set:o=>{ if(o.lives!=null)lives=o.lives; if(o.overT!=null)overT=o.overT; if(o.level!=null)level=o.level; if(o.px!=null)px=o.px; } };
  return()=>{A.breakoutAdmin=null; if(A.admins) delete A.admins.breakout;offK();offL();c.removeEventListener('pointerdown',md);c.removeEventListener('pointermove',mm);window.removeEventListener('keydown',helpKey,true);closeHelp();saveRec();if(A._dbg)delete A._dbg.breakout;window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd);};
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
  const SK=[{k:'plain',n:'Sunny',need:0},{k:'blue',n:'Bluebird',need:10},{k:'red',n:'Redbird',need:25},{k:'gold',n:'Gold Star',need:50}];   // looks, earned by the most logs passed in one flight
  const SKC={plain:['#E8B83F','#F6E3A1','#D98A3A'],blue:['#6FA8CF','#EAF1F2','#4F86AD'],red:['#D9624F','#F2D2B8','#B8473A'],gold:['#E0B84A','#FBF7EE','#F6D45A']};
  const skNow=()=>{ const e=SK.find(q=>q.k==REC.sk); return e&&rn('bs')>=e.need?e.k:'plain'; };
  let skin=skNow(), helpOpen=false, helpEl=null, overT=0, pops=[], shT=0, newSk='', runFlaps=0, runSaves=0, pb0=0, saidBest=false, ban=null, banQ=[], lastFlap=0, duskT=0, nightT=0, dbgFloat=false;
  const clouds=[...Array(6)].map((_,i)=>({x:i*95+Math.random()*40,y:30+Math.random()*120,s:.6+Math.random()*.6}));
  const stars=[...Array(26)].map((_,i)=>({x:(i*73+31)%472+4,y:(i*47+13)%210+8,r:1+(i%3)*.5,p:i*1.7}));
  const reset=()=>{y=h/2;vy=0;pipes=[];score=0;t=0;resumed=false;shields=U('shield');inv=0;parts=[];api.score(0);runFlaps=0;runSaves=0;newSk='';pb0=rn('bs');saidBest=false;ban=null;banQ=[];pops=[];};reset();
  if(api.resume&&api.resume.pipes){y=api.resume.y;pipes=api.resume.pipes;score=api.resume.score;shields=api.resume.shields??U('shield');runFlaps=Math.max(0,api.resume.fl|0);runSaves=Math.max(0,api.resume.sv|0);api.score(score);resumed=true;}
  api.snap&&api.snap(()=>state=='play'||(state=='ready'&&resumed)?{y,pipes:pipes.map(p=>({...p})),score,shields,fl:runFlaps,sv:runSaves}:null);
  const pop=(x,py,txt,col)=>{ pops.push({x:Math.max(40,Math.min(w-40,x)),y:py,txt,c:col||'#FBF7EE',t:.9}); if(pops.length>12)pops.shift(); };
  const say=txt=>{ if(banQ.length<3)banQ.push(txt); };
  const flap=()=>{ if(helpOpen||overT>0)return; const now=performance.now(); if(now-lastFlap<45)return; lastFlap=now;   /* one press is one flap, even when a tap also arrives as a key */
    if(state=='dead'){reset();state='ready';return;}state='play';resumed=false;vy=-300;flapT=.18;runFlaps++;inc('fl');A.sfx('flip');for(let i=0;i<4;i++)parts.push({x:BX-10,y:y+6,vx:-60-Math.random()*60,vy:30+Math.random()*60,t:.4,c:'rgba(255,255,255,.8)',r:3});};
  const offK=A.keys(e=>{ if(e.key==' '||e.key=='ArrowUp'||e.key=='w'||e.key=='W'){ if(e.repeat&&state!='play')return; flap(); } });   /* a held key never starts or restarts a flight */
  const md=e=>{ if(helpOpen)return; const b=c.getBoundingClientRect(), qx=(e.clientX-b.left)*w/b.width, qy=(e.clientY-b.top)*h/b.height;
    if(state!='play'&&qx>=HB.x&&qx<=HB.x+HB.w&&qy>=HB.y&&qy<=HB.y+HB.h){ openHelp(); return; } flap(); };
  c.addEventListener('pointerdown',md);   /* pointer events: a finger flaps the moment it lands (was mousedown) */
  const burst=(col,n)=>{for(let i=0;i<n;i++){const a=Math.random()*7,sp=80+Math.random()*160;parts.push({x:BX,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:.6,c:col,r:2+Math.random()*3});}};
  // the hooks the old rule lines call: they only count, draw and make sound
  const onPass=()=>{ inc('lg'); let got=null; if(!A.immortal){ const pb=rn('bs'); up('bs',score); for(const e of SK) if(e.need&&score>=e.need&&pb<e.need)got=e; }
    pop(BX+34,y-30,'+1'); try{ A.tone(520+(score%10)*44,.06,'triangle',.04); }catch(e){}
    if(score%10==0)say(score+' LOGS'); if(!A.immortal&&pb0>0&&score>pb0&&!saidBest){ saidBest=true; say('NEW BEST'); }
    if(got){ REC.sk=got.k; skin=got.k; newSk=got.n; say('NEW LOOK: '+got.n.toUpperCase()); saveRec(); } };
  const onShield=()=>{ runSaves++; inc('sv'); pop(BX+40,y-34,'SHIELD! '+shields+' left','#BFE3F5'); if(!A.lowFx)shT=.2; };
  const endRun=()=>{ overT=.7; inc('g'); saveRec(); if(!A.lowFx)shT=.3; vy=-170; };
  function hit(){ if(inv>0)return; if(shields>0){shields--;inv=1.3;vy=-220;burst('#9fd8ff',22);A.sfx('hit');onShield();return;} die(); }
  function die(){if(state!='play')return;if(A.immortal){if(y>GROUND-16){y=GROUND-16;vy=-300;}if(y<0){y=1;vy=0;}return;}state='dead';burst(SKC[skin][0],26);A.sfx('over');endRun();api.over(score);}
  const mix=(a,b,k)=>{ const pa=parseInt(a.slice(1),16), pb=parseInt(b.slice(1),16), ch=s=>Math.round(((pa>>s)&255)+(((pb>>s)&255)-((pa>>s)&255))*k); return '#'+((1<<24)|(ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).slice(1); };
  const starAt=(q,x,py,R)=>{ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?R*.45:R; q.lineTo(x+Math.cos(a)*r,py+Math.sin(a)*r); } q.closePath(); };
  // the bird, drawn at 0,0 facing right (the card uses it too)
  const birdAt=(q,sk,wing,down)=>{ const [body,belly,wg]=SKC[sk]||SKC.plain; q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=2.5;
    q.fillStyle=wg; q.beginPath(); q.moveTo(-13,-3); q.lineTo(-26,-8); q.lineTo(-23,0); q.lineTo(-27,6); q.lineTo(-13,5); q.closePath(); q.fill(); q.stroke();
    if(sk=='red'){ q.fillStyle=body; q.beginPath(); q.moveTo(-6,-11); q.lineTo(-9,-22); q.lineTo(-1,-17); q.lineTo(2,-23); q.lineTo(6,-11); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle=body; q.beginPath(); q.ellipse(0,0,16,14,0,0,7); q.fill(); q.stroke();
    q.fillStyle=belly; q.beginPath(); q.ellipse(3,6,9,5.5,0,0,7); q.fill();
    q.fillStyle='#D98A3A'; q.beginPath(); q.moveTo(13,-2); q.lineTo(25,2); q.lineTo(13,7); q.closePath(); q.fill(); q.stroke();
    q.fillStyle=wg; q.beginPath(); q.ellipse(-5,1+wing*.3,9,5.5,wing/20,0,7); q.fill(); q.lineWidth=2; q.stroke();
    if(down){ q.lineWidth=2.2; q.beginPath(); q.moveTo(4.5,-8); q.lineTo(10.5,-2); q.moveTo(10.5,-8); q.lineTo(4.5,-2); q.stroke(); }
    else { q.fillStyle='#fff'; q.beginPath(); q.arc(7,-5,5,0,7); q.fill(); q.lineWidth=1.8; q.stroke(); q.fillStyle=INK; q.beginPath(); q.arc(8.6,-5,2.3,0,7); q.fill(); }
    if(sk=='gold'){ q.fillStyle='#FBF7EE'; q.lineWidth=1.3; starAt(q,-1,-15,6.5); q.fill(); q.stroke(); }
    if(sk=='blue'){ q.fillStyle='#EAF1F2'; q.beginPath(); q.arc(-1,-12.5,2.2,0,7); q.arc(4,-13,1.6,0,7); q.fill(); } };
  const bubbleAt=(q,x,py,r)=>{ q.fillStyle='rgba(191,227,245,.5)'; q.strokeStyle=INK; q.lineWidth=2; q.beginPath(); q.arc(x,py,r,0,7); q.fill(); q.stroke(); q.strokeStyle='#fff'; q.lineWidth=1.6; q.beginPath(); q.arc(x,py,r-3.5,3.5,4.6); q.stroke(); };
  const tree=(x,y0,y1,top)=>{ // an outlined log with bark and a mossy cap
    g.fillStyle=INK; g.fillRect(x+1.5,y0-4,PW-3,y1-y0+8); g.fillStyle='#9A6A3A'; g.fillRect(x+4.5,y0-4,PW-9,y1-y0+8); g.fillStyle='#B58350'; g.fillRect(x+8,y0-4,7,y1-y0+8); g.fillStyle='#7C532B'; g.fillRect(x+PW-15,y0-4,10.5,y1-y0+8);
    g.strokeStyle='#6E4622'; g.lineWidth=2; g.lineCap='round'; g.beginPath(); for(let k=y0+16;k<y1-6;k+=26){ g.moveTo(x+20,k); g.lineTo(x+29,k+7); g.moveTo(x+PW-24,k+13); g.lineTo(x+PW-18,k+18); } g.stroke();
    const cy=top?y1-18:y0; g.fillStyle=INK; rr(g,x-6.5,cy-2.5,PW+13,23,9); g.fill(); g.fillStyle='#6FA65A'; rr(g,x-4,cy,PW+8,18,7); g.fill();
    g.fillStyle='rgba(255,255,255,.3)'; rr(g,x+1,cy+3,PW-2,3.5,1.7); g.fill();
    g.fillStyle='#4F8A4A'; [9,25,42].forEach((o,i)=>{ g.beginPath(); g.arc(x+o,cy+(top?5:13),4+i%2,0,7); g.fill(); }); };
  const overlay=(big,lines,col)=>{ g.fillStyle='rgba(1,62,48,.8)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.fillStyle=col||'#D5F367'; g.font='700 34px '+A.font; const y0=h/2-70-lines.length*11; A.FT(g,big,w/2,y0);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s,i)=>A.FT(g,s,w/2,y0+34+i*23,w-24));
    g.fillStyle=INK; rr(g,HB.x-2.5,HB.y-2.5,HB.w+5,HB.h+5,20); g.fill(); g.fillStyle='#FBF7EE'; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',w/2,HB.y+23); };
  const closeHelp=()=>{ if(!helpOpen)return; helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=()=>{ if(helpOpen||state=='play')return; helpOpen=true; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    const pic=(W,H,fn)=>{ const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; cv.style.cssText='width:'+W+'px;height:'+H+'px;display:block;margin:0 auto'; const q=cv.getContext('2d'); q.scale(2,2); fn(q); return cv; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='fl-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:10px 14px;width:452px;max-height:472px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>e.stopPropagation(); helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.28;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const head=s=>card.appendChild(mk('div','font-size:13px;font-weight:700;margin:6px 0 3px',s));
    card.appendChild(mk('div','font-size:17px;font-weight:700;margin:0 0 4px','How to play'));
    line('Flap.',(TOUCH?'Every tap is one wing beat.':'Space, W, the up arrow or a click is one wing beat.')+' Stop flapping and the bird sinks. Short, steady flaps keep it level.');
    line('Logs.','Fly through the gap between each pair of logs. Every pair you pass is one point. Touch a log or the ground and the flight is over.');
    line('Bubble Shield.','If you own this upgrade, each bubble saves you from one crash. The bubbles at the top left show how many are left.');
    line('The sky.','It turns to sunset after 15 logs and to night after 30.');
    head('Your records on this device');
    const grid=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center'); grid.dataset.gp='fl-rec';
    [['Most logs',A.fmt(rn('bs')),'bs'],['Logs passed',A.fmt(rn('lg')),'lg'],['Flights',A.fmt(rn('g')),'g'],['Flaps',A.fmt(rn('fl')),'fl'],['Shield saves',A.fmt(rn('sv')),'sv']].forEach(([n,v,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 1px'); d.append(mk('div','font-size:15px;font-weight:700;line-height:1.15',String(v)),mk('div','font-size:10px;font-weight:600',n)); d.firstChild.dataset.rec=k; grid.appendChild(d); });
    card.appendChild(grid);
    head('Bird (pass more logs in one flight to earn more)');
    const row=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px'); const cur=skNow();
    SK.forEach(e=>{ const open=rn('bs')>=e.need, bt=mk('button','border:'+(cur==e.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==e.k?'#F6E3A1':'#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11.5px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=e.k; bt.dataset.open=open?'1':'0';
      bt.append(pic(70,52,q=>{ q.translate(36,29); birdAt(q,e.k,0,false); }),mk('div','',open?e.n:e.need+' logs')); if(open)bt.onclick=()=>{ REC.sk=e.k; skin=e.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok=mk('button','display:block;margin:8px auto 0;border:none;border-radius:999px;padding:6px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='fl-ok'; ok.onclick=closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a flight under it
  const helpKey=e=>{ if(!helpOpen)return; if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(e.key=='ArrowUp'||e.key=='w'||e.key=='W')e.stopPropagation(); };
  window.addEventListener('keydown',helpKey,true);
  const fx=dt=>{ overT=Math.max(0,overT-dt); shT=Math.max(0,shT-dt); pops.forEach(q=>{ q.t-=dt; q.y-=30*dt; }); pops=pops.filter(q=>q.t>0);
    if(ban){ ban.t-=dt; if(ban.t<=0)ban=null; } if(!ban&&banQ.length)ban={txt:banQ.shift(),t:1.7};
    const d1=score>=15?1:0, d2=score>=30?1:0; duskT+=Math.max(-dt*.5,Math.min(dt*.5,d1-duskT)); nightT+=Math.max(-dt*.5,Math.min(dt*.5,d2-nightT)); };
  const offL=A.loop(dt=>{
    const sp=A.D(120,150,185);
    if(state=='play'){ if(dbgFloat){ const p=pipes.find(q=>q.x+PW>BX-14); y=p?p.gy+GAP/2:h/2; vy=0; }
      vy+=900*dt;y+=vy*dt;t+=dt;inv=Math.max(0,inv-dt);if(t>1.4){t=0;pipes.push({x:w,gy:70+Math.random()*(GROUND-GAP-120),p:0});}
      pipes.forEach(p=>{p.x-=sp*dt;if(!p.p&&p.x+PW<BX-14){p.p=1;score++;api.score(score);A.sfx('point');onPass();}
        if(p.x<BX+14&&p.x+PW>BX-14&&(y-13<p.gy||y+13>p.gy+GAP))hit();});
      pipes=pipes.filter(p=>p.x>-70);if(y>GROUND-14){if(shields>0||inv>0||A.immortal){y=GROUND-14;vy=-320;if(!inv&&!A.immortal)hit();}else die();}if(y<0){y=0;vy=Math.max(vy,0);}}
    else if(state=='dead'&&y<GROUND-13){ vy+=900*dt; y=Math.min(GROUND-13,y+vy*dt); }   /* the bird drops to the grass (drawing only) */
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
    [[.25,mix(mix('#9CC7AE','#C9A37E',duskT),'#3E4D66',nightT),140,.012,0],[.5,mix(mix('#4F8A6A','#7A6A54',duskT),'#28364A',nightT),90,.02,1]].forEach(([par,col,amp,f,ink])=>{g.fillStyle=col;g.beginPath();g.moveTo(-8,GROUND);for(let x=-12;x<=w+12;x+=12){const X=x+scroll*par;g.lineTo(x,GROUND-40-amp*(.5+.5*Math.sin(X*f))*(.6+.4*Math.sin(X*f*.37)));}g.lineTo(w+8,GROUND);g.closePath();g.fill();if(ink){g.strokeStyle=INK;g.lineWidth=2.5;g.lineJoin='round';g.stroke();}});
    pipes.forEach(p=>{tree(p.x,0,p.gy,true);tree(p.x,p.gy+GAP,GROUND,false);});
    // ground
    g.fillStyle='#9A6A3A';g.fillRect(-8,GROUND,w+16,h-GROUND+8);g.fillStyle='#6FA65A';g.fillRect(-8,GROUND,w+16,9);g.fillStyle=INK;g.fillRect(-8,GROUND-1.5,w+16,3);g.fillRect(-8,GROUND+9,w+16,2);
    g.fillStyle='#6E4622';for(let x=-(scroll%28);x<w;x+=28)rr(g,x,GROUND+18,14,4,2),g.fill();
    g.strokeStyle='#4F8A4A';g.lineWidth=2;g.lineCap='round';g.beginPath();for(let x=-(scroll%56);x<w+10;x+=56){g.moveTo(x+6,GROUND-2);g.lineTo(x+3,GROUND-9);g.moveTo(x+6,GROUND-2);g.lineTo(x+7,GROUND-11);g.moveTo(x+6,GROUND-2);g.lineTo(x+11,GROUND-8);}g.stroke();
    // bird
    g.save();g.translate(BX,y);g.rotate(state=='dead'?Math.min(1.5,.4+Math.max(0,vy)/300):Math.max(-.5,Math.min(1.1,vy/520)));
    if(inv>0&&Math.floor(inv*12)%2)g.globalAlpha=.45;
    birdAt(g,skin,state=='dead'?6:flapT>0?-10:Math.sin(now*11)*4,state=='dead');g.globalAlpha=1;
    g.restore();
    if(shields>0||inv>0){ g.save(); g.globalAlpha=inv>0?.9:.75; g.setLineDash([6,5]); g.lineDashOffset=-now*14; g.strokeStyle='#EAF6FB'; g.lineWidth=3; g.beginPath(); g.arc(BX,y,25,0,7); g.stroke(); g.restore(); }
    parts.forEach(p=>{g.globalAlpha=Math.max(0,p.t*2);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();});g.globalAlpha=1;
    g.textAlign='center'; pops.forEach(q=>{ g.globalAlpha=Math.min(1,q.t*2.5); g.font='700 16px '+A.font; g.lineWidth=4; g.strokeStyle=INK; g.lineJoin='round'; g.strokeText(q.txt,q.x,q.y); g.fillStyle=q.c; A.FT(g,q.txt,q.x,q.y); }); g.globalAlpha=1;
    g.restore();
    // HUD: score pill, best, bubbles, banner, frame
    const sw=score>99?96:76; g.fillStyle=INK; rr(g,w/2-sw/2-2.5,15.5,sw+5,49,24); g.fill(); g.fillStyle='#FBF7EE'; rr(g,w/2-sw/2,18,sw,44,22); g.fill(); g.textAlign='center'; g.font='700 30px '+A.font; g.fillStyle='#015640'; A.FT(g,score,w/2,51);
    if(rn('bs')>0){ g.fillStyle=INK; rr(g,w-102.5,17.5,89,27,13); g.fill(); g.fillStyle='#F6E3A1'; rr(g,w-100,20,84,22,11); g.fill(); g.font='700 12px '+A.font; g.fillStyle='#015640'; A.FT(g,'BEST '+A.fmt(rn('bs')),w-58,35.5,78); }
    if(U('shield'))for(let i=0;i<Math.min(shields,8);i++)bubbleAt(g,26+i*24,31,9);
    if(ban){ const a=Math.min(1,ban.t*3,(1.7-ban.t)*5); g.globalAlpha=Math.max(0,a); g.font='700 17px '+A.font; const bw=Math.min(w-40,g.measureText(ban.txt).width+36); g.fillStyle=INK; rr(g,w/2-bw/2-2.5,79.5,bw+5,37,18); g.fill(); g.fillStyle='#F6D45A'; rr(g,w/2-bw/2,82,bw,32,16); g.fill(); g.fillStyle=INK; A.FT(g,ban.txt,w/2,104,bw-16); g.globalAlpha=1; }
    if(state=='ready')overlay(resumed?'PAUSED':'FLAPPER',resumed?[score+(score==1?' log':' logs')+' so far'+(shields?', '+shields+(shields==1?' bubble':' bubbles'):''),TOUCH?'Tap to continue':'Space or click to continue']:['Fly through the gaps between the logs.',TOUCH?'Every tap is one wing beat.':'Space, W, the up arrow or a click flaps.','Touch a log or the ground and it is over.',TOUCH?'Tap to start':'Space or click to start']);
    if(state=='dead'&&overT<=0)overlay('GROUNDED',['Logs '+A.fmt(score)+', most ever '+A.fmt(rn('bs')),'Flaps '+A.fmt(runFlaps)+(runSaves?', shield saves '+runSaves:'')].concat(newSk?['New bird: '+newSk]:[],[TOUCH?'Tap to go again':'Space or click to go again']),'#F6D45A');
    g.strokeStyle=INK; g.lineWidth=4; rr(g,2,2,w-4,h-4,11); g.stroke();
  });
  A._dbg=A._dbg||{}; A._dbg.flappy={ gp:()=>({st:state,score,y,vy,shields,inv,skin,newSk,rec:REC,recBad,HB,touch:TOUCH,helpOpen,overT,resumed,pops:pops.map(q=>q.txt),ban:ban?ban.txt:'',banQ:banQ.slice(),parts:parts.length,shT,duskT,nightT,pipes:pipes.map(p=>({x:p.x,gy:p.gy,p:p.p})),GAP,GROUND,BX,run:[runFlaps,runSaves]}),
    help:()=>openHelp(), float:v=>{ dbgFloat=!!v; }, pipe:(x,gy)=>pipes.push({x,gy,p:0}), set:o=>{ if(o.score!=null){score=o.score;api.score(score);} if(o.y!=null)y=o.y; if(o.vy!=null)vy=o.vy; if(o.overT!=null)overT=o.overT; if(o.shields!=null)shields=o.shields; if(o.inv!=null)inv=o.inv; if(o.t!=null)t=o.t; if(o.pipes)pipes=o.pipes; } };
  return()=>{offK();offL();c.removeEventListener('pointerdown',md);window.removeEventListener('keydown',helpKey,true);closeHelp();saveRec();if(A._dbg)delete A._dbg.flappy;};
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
  const SK=[{k:'plain',n:'Plain',need:0},{k:'log',n:'Log',need:1},{k:'moss',n:'Mossy Stone',need:3},{k:'gold',n:'Gold Star',need:7}];   // paddles, earned by matches won
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&rn('w')>=s.need?s.k:'plain'; };
  let t=0, serveT=0, overT=0, rally=0, shT=0, hitMe=-9, hitAi=-9, parts=[], pops=[], ban=null, newSk='', helpOpen=false, helpEl=null, ptrDown=false, badSnap=null, lastSp=0, mRally=0, mpT=0;
  const burst=(x,y,n,sp,cols,dir)=>{ if(A.lowFx)return; for(let i=0;i<n;i++){ const a=dir==null?Math.random()*TAU:dir+(Math.random()-.5)*2, v=sp*(.35+Math.random()*.65); parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.3,col:cols[i%cols.length],sz:2+Math.random()*2}); } if(parts.length>80)parts.splice(0,parts.length-80); };
  const pop=(x,y,txt,col)=>{ pops.push({x,y,txt,col:col||'#FBF7EE',life:.9}); if(pops.length>6)pops.shift(); };
  const banner=(txt,sub,mine)=>{ ban={txt,sub,mine,t:1.1}; };
  const star=(q,x,y,s)=>{ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r2=i%2?s*.45:s; q[i?'lineTo':'moveTo'](x+Math.cos(a)*r2,y+Math.sin(a)*r2); } q.closePath(); };
  // a paddle: x is its left edge (10 wide in the rules, drawn 12 wide with an ink outline), y its middle, H its height
  const bat=(q,x,y,H,look,kick)=>{ const X=x-1+(kick||0), Y=y-H/2; q.lineJoin='round';
    q.fillStyle='rgba(43,42,38,.2)'; rr(q,X+3,Y+4,12,H,5); q.fill();
    const fill={plain:'#3F9B5B',log:'#8A5A3C',moss:'#9A9A8C',gold:'#E2B84A',cpu:'#8E6BAE'}[look]||'#3F9B5B';
    q.fillStyle=fill; q.strokeStyle=INK; q.lineWidth=2.5; rr(q,X,Y,12,H,5); q.fill(); q.stroke();
    q.save(); rr(q,X,Y,12,H,5); q.clip(); q.lineWidth=1.5;
    if(look=='plain'||look=='cpu'){ q.fillStyle='rgba(255,255,255,.35)'; q.fillRect(X+2.5,Y+5,2.5,H-10); }
    else if(look=='log'){ q.strokeStyle='#5E3B26'; for(let i=10;i<H-4;i+=13){ q.beginPath(); q.moveTo(X+2,Y+i); q.lineTo(X+7,Y+i+3); q.stroke(); } q.fillStyle='#E9D3A6'; q.fillRect(X,Y,12,5); q.fillRect(X,Y+H-5,12,5); }
    else if(look=='moss'){ q.fillStyle='#5E8F4E'; q.beginPath(); q.arc(X+2,Y+H*.2,6,0,TAU); q.fill(); q.beginPath(); q.arc(X+11,Y+H*.55,6,0,TAU); q.fill(); q.beginPath(); q.arc(X+3,Y+H*.85,5,0,TAU); q.fill(); q.strokeStyle='#6E6E62'; q.beginPath(); q.moveTo(X+8,Y+H*.3); q.lineTo(X+4,Y+H*.42); q.stroke(); }
    else if(look=='gold'){ q.fillStyle='rgba(255,255,255,.45)'; q.fillRect(X+2.5,Y+5,2.5,H-10); q.fillStyle='#FBF7EE'; q.strokeStyle=INK; q.lineWidth=1.2; star(q,X+6,y,4.5); q.fill(); q.stroke(); }
    q.restore(); q.strokeStyle=INK; q.lineWidth=2.5; rr(q,X,Y,12,H,5); q.stroke(); };
  const paint=()=>{ const dpr=window.devicePixelRatio||1; bgP=document.createElement('canvas'); bgP.width=w*dpr; bgP.height=h*dpr; const x=bgP.getContext('2d'); x.scale(dpr,dpr);
    for(let i=0;i<10;i++){ x.fillStyle=i%2?'#4A8770':'#508F76'; x.fillRect(i*48,0,48,h); }                                   // mown stripes
    x.strokeStyle='rgba(251,247,238,.5)'; x.lineWidth=2.5; x.strokeRect(40,WALL+20,w-80,h-2*WALL-40); x.beginPath(); x.arc(w/2,h/2,60,0,TAU); x.stroke();
    x.globalAlpha=.32; x.fillStyle='#FBF7EE'; x.strokeStyle=INK; x.lineWidth=2; x.lineJoin='round'; { const cx=w/2, cy=h/2-2, s=22; x.beginPath(); x.moveTo(cx,cy-s); x.lineTo(cx+s*.55,cy-s*.2); x.lineTo(cx+s*.28,cy-s*.2); x.lineTo(cx+s*.8,cy+s*.55); x.lineTo(cx-s*.8,cy+s*.55); x.lineTo(cx-s*.28,cy-s*.2); x.lineTo(cx-s*.55,cy-s*.2); x.closePath(); x.fill(); x.stroke(); x.fillRect(cx-3,cy+s*.55,6,8); x.strokeRect(cx-3,cy+s*.55,6,8); } x.globalAlpha=1;
    x.fillStyle='rgba(251,247,238,.6)'; for(let i=WALL+6;i<h-WALL-6;i+=24)x.fillRect(w/2-2,i,4,12);                         // the net
    for(const y of [0,h-WALL]){ x.fillStyle='#8A5A3C'; x.fillRect(0,y,w,WALL); x.strokeStyle='#5E3B26'; x.lineWidth=1.5; for(let i=60;i<w;i+=60){ x.beginPath(); x.moveTo(i+(y?8:0),y+1); x.lineTo(i+(y?8:0),y+WALL-1); x.stroke(); }
      x.strokeStyle=INK; x.lineWidth=3; x.beginPath(); x.moveTo(0,y?y:WALL); x.lineTo(w,y?y:WALL); x.stroke();
      x.fillStyle='#E9D3A6'; x.strokeStyle=INK; x.lineWidth=2; rr(x,w/2-6,y?y-3:1,12,14,3); x.fill(); x.stroke(); }             // net posts
    x.strokeStyle=INK; x.lineWidth=4; rr(x,2,2,w-4,h-4,11); x.stroke(); };
  const overlay=(big,lines,tint)=>{ g.fillStyle='rgba(1,86,64,.84)'; g.fillRect(0,0,w,h); g.textAlign='center'; g.fillStyle=tint||'#D5F367'; g.font='700 36px '+A.font; A.FT(g,big,w/2,h/2-70);
    g.fillStyle='#fff'; g.font='500 15px '+A.font; lines.forEach((s2,i)=>A.FT(g,s2,w/2,h/2-36+i*23,w-28));
    g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,HB.x,HB.y,HB.w,HB.h,18); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 15px '+A.font; A.FT(g,'How to play',w/2,HB.y+23); };
  const digit=(n,x,col)=>{ g.font='800 44px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=6; g.strokeText(String(n),x,60); g.fillStyle=col; g.fillText(String(n),x,60);
    for(let i=0;i<5;i++){ g.beginPath(); g.arc(x-24+i*12,74,4,0,TAU); g.fillStyle=i<n?col:'rgba(251,247,238,.25)'; g.fill(); g.lineWidth=1.8; g.stroke(); } };
  const draw=()=>{ const lo=!!A.lowFx; if(!bgP)paint(); g.save(); if(shT>0&&!lo)g.translate((Math.random()-.5)*7*shT/.25,(Math.random()-.5)*7*shT/.25);
    g.drawImage(bgP,0,0,w,h);
    if(mpT>.01){ g.fillStyle='rgba(38,30,66,'+(.34*mpT)+')'; g.fillRect(0,0,w,h); for(const y of [WALL+4,h-WALL-4]){ g.fillStyle='rgba(246,227,161,'+(.4*mpT)+')'; g.beginPath(); g.arc(w/2,y,30,0,TAU); g.fill(); g.fillStyle='rgba(246,227,161,'+(.9*mpT)+')'; g.strokeStyle=INK; g.lineWidth=2; g.beginPath(); g.arc(w/2,y,5,0,TAU); g.fill(); g.stroke(); } }   // match point: the evening lamps on the net posts come on (looks only)
    digit(me,w/2-60,'#CFE58A'); digit(ai,w/2+60,'#CDB6E6');
    if(state=='play'&&rally>=4){ g.font='700 12px '+A.font; g.textAlign='center'; g.fillStyle='#FBF7EE'; A.FT(g,'RALLY '+rally,w/2,h-WALL-22); }
    else if(state=='play'&&(me==4||ai==4)){ g.font='800 13px '+A.font; g.textAlign='center'; g.fillStyle='#F6E3A1'; A.FT(g,'MATCH POINT',w/2,h-WALL-22); }
    bat(g,18,py,PH,skNow(),t-hitMe<.1&&!lo?-2:0); bat(g,w-28,ay,PH,'cpu',t-hitAi<.1&&!lo?2:0);
    if(!lo)trail.forEach((q,i)=>{ g.globalAlpha=i/trail.length*.28; g.fillStyle='#FBF7EE'; g.beginPath(); g.arc(q.x,q.y,3+i*.35,0,TAU); g.fill(); }); g.globalAlpha=1;
    g.fillStyle='rgba(43,42,38,.22)'; g.beginPath(); g.arc(ball.x+2,ball.y+4,7,0,TAU); g.fill();
    g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=2.5; g.beginPath(); g.arc(ball.x,ball.y,7,0,TAU); g.fill(); g.stroke(); g.fillStyle='#E2B84A'; g.beginPath(); g.arc(ball.x-2,ball.y-2,2,0,TAU); g.fill();
    if(state=='play'&&serveT>0&&!quizzing){ g.globalAlpha=Math.min(1,serveT*3); g.strokeStyle='#E2B84A'; g.lineWidth=3; g.beginPath(); g.arc(ball.x,ball.y,12+serveT*18,0,TAU); g.stroke();
      const d=Math.sign(ball.vx)||1; g.fillStyle='#E2B84A'; g.strokeStyle=INK; g.lineWidth=2; g.beginPath(); g.moveTo(ball.x+d*40,ball.y); g.lineTo(ball.x+d*28,ball.y-8); g.lineTo(ball.x+d*28,ball.y+8); g.closePath(); g.fill(); g.stroke(); g.globalAlpha=1; }   // the arrow shows which way the serve will go
    for(const q of parts){ g.globalAlpha=Math.min(1,q.life/.25); g.fillStyle=q.col; g.strokeStyle=INK; g.lineWidth=1; g.beginPath(); g.rect(q.x-q.sz,q.y-q.sz,q.sz*2,q.sz*2); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const q of pops){ g.globalAlpha=Math.min(1,q.life/.3); g.font='800 15px '+A.font; g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=4; const yy=q.y-(0.9-q.life)*26; g.strokeText(q.txt,q.x,yy); g.fillStyle=q.col; g.fillText(q.txt,q.x,yy); } g.globalAlpha=1;
    if(ban&&state=='play'){ const k=Math.min(1,(1.1-ban.t)/.12), a2=Math.min(1,ban.t/.25); g.globalAlpha=a2; g.fillStyle=ban.mine?'#E2B84A':'#F3EBD2'; g.strokeStyle=INK; g.lineWidth=3; rr(g,w/2-115*k,112,230*k,58,14); g.fill(); g.stroke();
      if(k>=1){ g.fillStyle=INK; g.textAlign='center'; g.font='800 23px '+A.font; A.FT(g,ban.txt,w/2,138); g.font='700 13px '+A.font; A.FT(g,ban.sub,w/2,158); } g.globalAlpha=1; }
    g.restore();
    if(state=='ready')overlay(resumed?'SAVED GAME':'PONG',resumed?['You '+me+', CPU '+ai,TOUCH?'Tap to continue':'Click or press Space to continue']:[TOUCH?'Slide a finger up and down to move your paddle':'Your paddle on the left follows the mouse','or use W and S or the arrow '+(TOUCH?'buttons':'keys'),'First to 5 points wins',TOUCH?'Tap to start':'Click or press Space to start']);
    if(state=='dead')overlay(me>=5?'YOU WIN!':'CPU WINS',['You '+me+', CPU '+ai+' - '+A.fmt(me*100+(me>=5?300:0))+' points',me>=5?'Win streak '+rn('s')+', '+rn('w')+(rn('w')==1?' win':' wins')+' in all':'',newSk?'New paddle: '+newSk+'!':'','Longest rally: '+mRally+(mRally==1?' hit':' hits')+' (your best: '+Math.max(mRally,rn('br'))+')',TOUCH?'Tap for a rematch':'Click or press Space for a rematch'].filter(Boolean),me>=5?'#E2B84A':null); };
  const closeHelp=()=>{ helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=()=>{ if(helpOpen||state=='play')return; helpOpen=true; const mk=(tag,css,txt)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(txt!=null)e.textContent=txt; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='pg-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:464px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>e.stopPropagation(); helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.3;margin:0 0 5px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    card.appendChild(mk('div','font-size:18px;font-weight:700;margin:0 0 6px','How to play'));
    line('Move.',TOUCH?'Slide a finger up and down anywhere on the table and your paddle on the left follows it. The arrow buttons work too.':'Your paddle on the left follows the mouse. W and S or the up and down arrow keys work too.');
    line('Score.','Get the ball past the CPU paddle on the right. The first to 5 points wins.');
    line('Points.','Every point you win is 100. Winning the match adds 300.');
    line('Angles.','Where the ball meets your paddle sets its angle: the middle sends it straight back, the tip sends it off steeply. Every paddle hit makes the ball a little faster.');
    line('Serve.','After a point the ball waits in a gold ring. The arrow shows which way it will go. At match point the evening lamps come on.');
    if(A.learnOn&&A.learnOn())line('Learning.','When the ball gets past you, a right answer blocks the point.');
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(6,1fr);gap:5px;text-align:center'); grid.dataset.gp='pg-rec';
    [['Wins','w'],['Losses','l'],['Win streak','s'],['Best streak','bs'],['Longest rally','br'],['5 to 0 wins','so']].forEach(([n,k])=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px'); d.append(mk('div','font-size:17px;font-weight:700;line-height:1.1',String(rn(k))),mk('div','font-size:10px;font-weight:600;line-height:1.1',n)); d.firstChild.dataset.rec=k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your paddle (win matches to earn more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px'); const cur=skNow();
    SK.forEach(s=>{ const open=rn('w')>=s.need, bt=mk('button','border:'+(cur==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==s.k?'#F6E3A1':'#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'); cv.width=56; cv.height=96; cv.style.cssText='width:28px;height:48px;display:block;margin:0 auto 2px'; const q=cv.getContext('2d'); q.scale(2,2); bat(q,8,23,38,s.k,0);
      bt.append(cv,mk('div','',open?s.n:s.need+(s.need==1?' win':' wins'))); if(open)bt.onclick=()=>{ REC.pk=s.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok=mk('button','display:block;margin:9px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='pg-ok'; ok.onclick=closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a match under it
  const helpKey=e=>{ if(!helpOpen)return; if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(/^(Arrow|[wsWS]$)/.test(e.key)){ e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown',helpKey,true);
  const reset=()=>{py=ay=h/2;me=ai=0;resumed=false;rally=0;mRally=0;newSk='';ban=null;parts.length=0;pops.length=0;trail.length=0;serve(1);api.score(0);};reset();
  // a saved game: only whole scores from 0 to 4 are a real game; anything else is left in the save untouched
  { const R0=api.resume; if(R0&&R0.me!=null){ const okN=v=>typeof v=='number'&&v===Math.floor(v)&&v>=0&&v<5; if(okN(R0.me)&&okN(R0.ai)){ me=R0.me;ai=R0.ai;api.score(me*100);resumed=true; } else { badSnap=R0; console.error('[save] pong: saved game not readable, left untouched'); } } }
  api.snap&&api.snap(()=>state=='dead'?null:(!resumed&&me+ai==0)?(badSnap||null):{me,ai});
  const start=()=>{ if(helpOpen||state=='play'||overT>0)return; if(state=='dead')reset(); state='play'; serveT=.6; up=dn=0; };
  const offK=A.keys(e=>{ if((e.key==' '||e.key=='Enter')&&state!='play'&&!e.repeat)start(); });
  // W / S also with Caps Lock on; keys never stick after the window loses focus
  const kd=e=>{ const k=e.key, on=e.type=='keydown'; if(k=='ArrowUp'||k=='w'||k=='W')up=on; if(k=='ArrowDown'||k=='s'||k=='S')dn=on; };
  const blur=()=>{ up=dn=0; ptrDown=false; };
  window.addEventListener('keydown',kd); window.addEventListener('keyup',kd); window.addEventListener('blur',blur);
  // mouse: the paddle follows it; finger: slide anywhere on the table (it used to be mouse only)
  const pos=e=>{ const b=c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height}; };
  const pd=e=>{ if(helpOpen)return; const q=pos(e); if(state!='play'){ if(q.x>=HB.x&&q.x<=HB.x+HB.w&&q.y>=HB.y&&q.y<=HB.y+HB.h){ openHelp(); return; } start(); return; } ptrDown=true; py=clampY(q.y); try{ c.setPointerCapture(e.pointerId); }catch(_){} };
  const pm=e=>{ if(state=='play'&&!quizzing&&(e.pointerType=='mouse'||ptrDown))py=clampY(pos(e).y); };
  const pu=()=>{ ptrDown=false; };
  c.addEventListener('pointerdown',pd); c.addEventListener('pointermove',pm); c.addEventListener('pointerup',pu); c.addEventListener('pointercancel',pu);
  const finish=()=>{ state='dead'; overT=.7; ban=null; const won=me>=5;
    if(won&&ai==0){ if(api.stat)api.stat('pongShutout',1,'add'); api.perfect&&api.perfect(); }
    if(!A.immortal){ inc('g'); if(won){ inc('w'); REC.s=rn('s')+1; upR('bs',REC.s); if(ai==0)inc('so'); const ne=SK.find(k=>k.need&&k.need==rn('w')); if(ne){ REC.pk=ne.k; newSk=ne.n; } } else { inc('l'); REC.s=0; } saveRec(); }
    won?A.sfx('win'):A.sfx('over'); if(won)burst(w/2,h/2-70,36,340,['#E2B84A','#FBF7EE','#3F9B5B']); api.over(me*100+(won?300:0)); };
  const rallyPop=()=>{ if(rally%10==0){ pop(w/2,h/2-84,'RALLY '+rally+'!','#E2B84A'); A.tone(880,.08,'square',.05,.05); A.tone(1175,.1,'square',.05,.13); } };
  const endRally=()=>{ if(rally>mRally)mRally=rally; if(!A.immortal&&rally>rn('br')){ REC.br=rally; saveRec(); } rally=0; trail.length=0; };
  const offL=A.loop(dt=>{ t+=dt; if(overT>0)overT-=dt; if(shT>0)shT-=dt; if(ban){ ban.t-=dt; if(ban.t<=0)ban=null; } mpT+=((state=='play'&&(me==4||ai==4)?1:0)-mpT)*Math.min(1,dt*2.5);
    if(state=='play'&&!quizzing){py+=((dn?1:0)-(up?1:0))*380*dt;py=clampY(py);
      ay+=Math.sign(ball.y-ay)*Math.min(Math.abs(ball.y-ay),A.D(160,250,360)*(1-.08*A.U('slowai'))*dt);ay=clampY(ay);
      if(serveT>0)serveT-=dt;
      else{ // the same rules as before, taken in small steps so a fast ball on a slow computer cannot jump through a paddle
        const N=Math.min(12,Math.max(1,Math.ceil(Math.max(Math.abs(ball.vx),Math.abs(ball.vy))*dt/6))), sdt=dt/N;
        for(let i=0;i<N;i++){ ball.x+=ball.vx*sdt;ball.y+=ball.vy*sdt;ball.vx=Math.sign(ball.vx)*Math.min(Math.abs(ball.vx),A.D(400,500,600));ball.vy=Math.max(-Math.abs(ball.vx)*.8,Math.min(Math.abs(ball.vx)*.8,ball.vy));
          if(ball.y<WALL+6){ball.y=WALL+6;ball.vy=Math.abs(ball.vy);A.sfx('blip');} if(ball.y>h-WALL-6){ball.y=h-WALL-6;ball.vy=-Math.abs(ball.vy);A.sfx('blip');}
          if(ball.x<30&&ball.x>18&&Math.abs(ball.y-py)<PH/2+6&&ball.vx<0){ball.vx=-ball.vx*1.06;ball.vy+=(ball.y-py)*5;rally++;rallyPop();hitMe=t;lastSp=Math.abs(ball.vx);A.tone(300+Math.min(420,lastSp*.7),.07,'square',.05);burst(30,ball.y,5+Math.min(5,Math.floor(lastSp/120)),150,['#FBF7EE','#3F9B5B'],0);}
          if(ball.x>w-30&&ball.x<w-18&&Math.abs(ball.y-ay)<PH/2+6&&ball.vx>0){ball.vx=-ball.vx*1.04;ball.vy+=(ball.y-ay)*4;rally++;rallyPop();hitAi=t;lastSp=Math.abs(ball.vx);A.tone(260+Math.min(420,lastSp*.7),.07,'square',.05);burst(w-30,ball.y,5+Math.min(5,Math.floor(lastSp/120)),150,['#FBF7EE','#8E6BAE'],Math.PI);}
          if(ball.x<0){ const yy=ball.y; endRally();
            if(A.learnOn()){ quizzing=true; serve(1); A.quiz(host,'ANSWER TO BLOCK THE POINT',ok=>{ quizzing=false; edu(ok); serveT=.9; if(!ok){ai++;A.sfx('bad');banner('CPU SCORES',ai==4?'Match point for the CPU':'CPU '+ai+', you '+me,false);} else banner('BLOCKED!','No point for the CPU',true); }); }
            else { if(!A.immortal)ai++;A.sfx('bad');serve(1);serveT=.9;if(!A.lowFx)shT=.25;burst(4,yy,10,220,['#F3EBD2','#8E6BAE'],0);banner('CPU SCORES',ai==4?'Match point for the CPU':'CPU '+ai+', you '+me,false); }
            break; }
          if(ball.x>w){ const yy=ball.y; endRally(); me++;api.score(me*100);A.sfx('point');serve(-1);serveT=.9;burst(w-4,yy,16,260,['#E2B84A','#FBF7EE','#3F9B5B'],Math.PI);pop(w-70,Math.max(40,Math.min(h-30,yy)),'+100','#E2B84A');banner('POINT!',me==4?'Match point for you':'You '+me+', CPU '+ai,true); break; } }
        if(!A.lowFx&&serveT<=0){ trail.push({x:ball.x,y:ball.y}); if(trail.length>10)trail.shift(); } }
      if(state=='play'&&!quizzing&&(me>=5||ai>=5))finish(); }
    for(let i=parts.length-1;i>=0;i--){ const q=parts[i]; q.life-=dt; if(q.life<=0){ parts.splice(i,1); continue; } q.x+=q.vx*dt; q.y+=q.vy*dt; q.vx*=Math.pow(.04,dt); q.vy*=Math.pow(.04,dt); }
    for(let i=pops.length-1;i>=0;i--){ pops[i].life-=dt; if(pops[i].life<=0)pops.splice(i,1); }
    draw(); });
  A._dbg=A._dbg||{}; A._dbg.pong={ gp:()=>({st:state,me,ai,py,ay,PH,ball:{...ball},serveT,overT,rally,shT,resumed,quizzing,helpOpen,HB,touch:TOUCH,rec:REC,recBad,skin:skNow(),newSk,ban:ban?ban.txt+'|'+ban.sub:'',pops:pops.map(q=>q.txt),parts:parts.length,trail:trail.length,up:!!up,dn:!!dn,bad:!!badSnap,mRally,mpT}),
    help:()=>openHelp(), start:()=>start(), set:o=>{ if(o.me!=null){me=o.me;api.score(me*100);} if(o.ai!=null)ai=o.ai; if(o.py!=null)py=o.py; if(o.ay!=null)ay=o.ay; if(o.ball)Object.assign(ball,o.ball); if(o.serveT!=null)serveT=o.serveT; if(o.overT!=null)overT=o.overT; if(o.rally!=null)rally=o.rally; } };
  return()=>{offK();offL();window.removeEventListener('keydown',kd);window.removeEventListener('keyup',kd);window.removeEventListener('blur',blur);window.removeEventListener('keydown',helpKey,true);c.removeEventListener('pointerdown',pd);c.removeEventListener('pointermove',pm);c.removeEventListener('pointerup',pu);c.removeEventListener('pointercancel',pu);closeHelp();saveRec();if(A._dbg)delete A._dbg.pong;};
}});
})();
