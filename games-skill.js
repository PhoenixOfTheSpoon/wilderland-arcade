(function(){
const A = window.Arcade, C = A.C, el = A.el, {board, btn, splash} = A.ui;

A.register('reaction', { mount(host, api){
  // 39v (Games Polish, lap 1): a drawn lantern scene in a centred wrapper that also holds the How to play card.
  // The rules are the old ones: the same waits, the same decoy chances, five rounds, score = 600 - average ms, snapshot = {times}.
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp='rx-wrap'; host.appendChild(wrap);
  const {c,g,w,h}=A.canvas(wrap); c.style.touchAction='none'; c.style.cursor='pointer';
  const INK='#2B2A26', TAU=Math.PI*2, TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), HB={x:w-140,y:342,w:126,h:30};
  const BG={idle:'#015640',done:'#015640',wait:'#B4483C',decoy:'#D9A52B',go:'#3F9B5B',early:'#C96A2B',between:'#3E6FA3'};
  const rr=(q,x,y,W,H,r)=>{ q.beginPath(); if(q.roundRect)q.roundRect(x,y,W,H,r); else q.rect(x,y,W,H); };
  let to, st='idle', t0, times=[];
  const edu=ok=>{try{api.edu&&api.edu(ok);}catch(e){}};
  // records live on this device only (like wl-pong-rec). Counts only go up, times only get shorter.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-react-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-react-rec',JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, dnR=(k,v)=>{ v=Math.max(1,Math.floor(v)); if(!rn(k)||v<rn(k))REC[k]=v; }, inc=k=>{ REC[k]=rn(k)+1; };
  const SK=[{k:'plain',n:'Camp Lantern',need:0},{k:'jar',n:'Firefly Jar',need:200},{k:'pine',n:'Pine Lamp',need:300},{k:'gold',n:'Gold Star',need:380}];   // lanterns, earned by best score
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&rn('bs')>=s.need?s.k:'plain'; };
  let t=0, overT=0, shT=0, parts=[], pops=[], lr=null, lastT=0, wasBest=false, avgT=0, scT=0, newSk='', resumed=false, fresh=false, badSnap=null, helpOpen=false, helpEl=null, forceGo=null;
  const burst=(x,y,n,sp,cols)=>{ if(A.lowFx)return; for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=sp*(.35+Math.random()*.65); parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:.4+Math.random()*.35,col:cols[i%cols.length],sz:2.5+Math.random()*2.5}); } if(parts.length>80)parts.splice(0,parts.length-80); };
  const pop=(x,y,txt,col)=>{ pops.push({x,y,txt,col,life:1.1}); if(pops.length>4)pops.shift(); };
  const rate=ms=>ms<200?'Lightning!':ms<260?'Quick!':ms<340?'Good':ms<450?'Steady':'Keep going';
  const tap=TOUCH?'Tap':'Click or press Space';
  // ---- drawing ----
  // lit: 0 dark, 1 a small flame, 2 gold (the trick), 3 bright with rays
  const lantern=(q,x,y,s,look,lit,tt)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK;
    const F=look=='jar'?'#8A5A35':look=='pine'?'#3F7A55':look=='gold'?'#E2B84A':'#6B5F55', F2=look=='jar'?'#6E4526':look=='pine'?'#2E5C40':look=='gold'?'#B98F2E':'#4E453E';
    if(lit==3){ const k=A.lowFx?0:Math.sin(tt*9)*3; for(let i=0;i<10;i++){ const a=i*TAU/10+.3, r1=56, r2=74+k+(i%2)*7; q.beginPath(); q.moveTo(Math.cos(a)*r1,-64+Math.sin(a)*r1); q.lineTo(Math.cos(a)*r2,-64+Math.sin(a)*r2); q.lineWidth=9; q.strokeStyle=INK; q.stroke(); q.lineWidth=4.5; q.strokeStyle='#FBF2C0'; q.stroke(); } q.strokeStyle=INK; }
    q.lineWidth=3; q.beginPath(); q.arc(0,-130,11,0,TAU); q.stroke();
    q.beginPath(); q.moveTo(-31,-106); q.lineTo(-20,-123); q.lineTo(20,-123); q.lineTo(31,-106); q.closePath(); q.fillStyle=F; q.fill(); q.stroke();
    rr(q,-26,-106,52,86,look=='jar'?14:6); q.fillStyle=lit==0?'#3A3F3B':lit==1?'#E9D9A0':lit==2?'#E2B84A':'#FBF2C0'; q.fill(); q.stroke();
    if(look=='jar'){ if(lit>0){ const P=[[-10,-84],[9,-70],[-6,-52],[11,-40],[-13,-36]]; P.forEach((p,i)=>{ const wx=A.lowFx?0:Math.sin(tt*2.2+i*1.7)*3, wy=A.lowFx?0:Math.cos(tt*1.8+i*2.3)*3; q.beginPath(); q.arc(p[0]+wx,p[1]+wy,lit==3?4.2:3,0,TAU); q.fillStyle=lit==2?'#FBF7EE':'#9CC63A'; q.fill(); q.lineWidth=1.8; q.stroke(); }); q.lineWidth=3; } }
    else { if(lit>0){ const f=lit==3?1.25:lit==2?.9:.7, fl=A.lowFx?0:Math.sin(tt*11)*1.5; q.save(); q.translate(0,-28); q.scale(f,f); q.beginPath(); q.moveTo(fl,-40); q.bezierCurveTo(17,-22,13,0,0,0); q.bezierCurveTo(-13,0,-17,-22,fl,-40); q.fillStyle=lit==2?'#C9772B':'#E8833A'; q.fill(); q.lineWidth=2.4; q.stroke(); q.beginPath(); q.moveTo(0,-20); q.bezierCurveTo(7,-11,6,-3,0,-3); q.bezierCurveTo(-6,-3,-7,-11,0,-20); q.fillStyle='#FBF2C0'; q.fill(); q.restore(); q.lineWidth=3; }
      q.lineWidth=2.2; q.beginPath(); q.moveTo(-13,-105); q.lineTo(-13,-21); q.moveTo(13,-105); q.lineTo(13,-21); q.stroke(); q.lineWidth=3; }
    rr(q,-33,-22,66,14,5); q.fillStyle=F; q.fill(); q.stroke(); rr(q,-25,-8,50,8,3); q.fillStyle=F2; q.fill(); q.stroke();
    if(look=='pine'){ q.beginPath(); q.moveTo(0,-121); q.lineTo(7,-109); q.lineTo(-7,-109); q.closePath(); q.fillStyle='#FBF7EE'; q.fill(); q.lineWidth=1.8; q.stroke(); }
    if(look=='gold'){ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, r=i%2?3.4:7.5; q.lineTo(Math.cos(a)*r,-114.5+Math.sin(a)*r); } q.closePath(); q.fillStyle='#FBF7EE'; q.fill(); q.lineWidth=1.8; q.stroke(); }
    q.restore(); };
  const pine=(x,by,s)=>{ g.save(); g.translate(x,by); g.scale(s,s); g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=3/s; g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(-6,-22,12,22); g.strokeRect(-6,-22,12,22);
    [[-20,46,34],[-52,38,36],[-82,30,36]].forEach(v=>{ g.beginPath(); g.moveTo(-v[1],v[0]); g.lineTo(0,v[0]-v[2]-10); g.lineTo(v[1],v[0]); g.closePath(); g.fillStyle='rgba(0,0,0,.24)'; g.fill(); g.stroke(); }); g.restore(); };
  const txt=(s,x,y,px,wt,col,mw)=>{ s=String(s); g.font=wt+' '+px+'px '+A.font; if(mw){ const k=g.measureText(s).width; if(k>mw){ px=Math.max(11,Math.floor(px*mw/k)); g.font=wt+' '+px+'px '+A.font; } } g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=Math.max(3,px/6.5); g.strokeText(s,x,y); g.fillStyle=col; A.FT(g,s,x,y); };
  const canHelp=()=>st=='idle'||st=='done'||(st=='between'&&resumed);
  const view=()=>{ const n=times.length, rd='Round '+(n+1)+' of 5';
    if(st=='idle')return ['REACTION TEST',['Red means wait','When the lantern lights up green: '+(TOUCH?'tap!':'click!'),'Five rounds. A faster average scores more',tap+' to start']];
    if(st=='wait')return lr?[lr.q,[rd,'Press only when the RIGHT answer shows']]:['WAIT FOR GREEN',[rd]];
    if(st=='decoy')return lr?[lr.v,['Not this one']]:['NOT YET',['Gold is a trick. Hold still.']];
    if(st=='go')return lr?[lr.a,[TOUCH?'TAP!':'CLICK!']]:[TOUCH?'TAP!':'CLICK!',[]];
    if(st=='early')return ['TOO EARLY',[tap+' to try this round again']];
    if(st=='between')return resumed?['SAVED TEST',[n+' of 5 rounds done',tap+' to continue']]:[lastT+' ms',[rate(lastT)+(wasBest?' Your fastest round yet!':''),'Next: '+rd.toLowerCase(),tap+' for the next round']];
    return [avgT+' ms average',['Score '+scT+' - '+rate(avgT),'Fastest round: '+Math.min.apply(null,times)+' ms',rn('ba')?'Your best average: '+rn('ba')+' ms':'',newSk?'New lantern: '+newSk+'!':'',tap+' to play again'].filter(Boolean)]; };
  const draw=()=>{ const lo=!!A.lowFx, sk=skNow(); g.save(); if(shT>0&&!lo)g.translate((Math.random()-.5)*8*shT/.25,(Math.random()-.5)*8*shT/.25);
    g.fillStyle=BG[st]||BG.idle; g.fillRect(-10,-10,w+20,h+20);
    if(st=='go'){ g.fillStyle='rgba(255,255,255,.2)'; g.beginPath(); g.arc(w/2,286,118,0,TAU); g.fill(); }
    g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(-10,388,w+20,h); g.strokeStyle=INK; g.lineWidth=3; g.beginPath(); g.moveTo(-10,388); g.lineTo(w+10,388); g.stroke();
    pine(62,392,1.15); pine(424,392,.95); pine(120,390,.6); pine(372,390,.55);
    // stump and lantern
    rr(g,196,352,88,42,8); g.fillStyle='#8A5A35'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(240,356,44,11,0,0,TAU); g.fillStyle='#C9A06A'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(240,356,24,5.5,0,0,TAU); g.lineWidth=1.8; g.stroke(); g.lineWidth=3;
    lantern(g,240,352,1.08,sk,st=='go'?3:st=='decoy'?2:(st=='wait'||st=='early')?0:1,t);
    // the five rounds
    const cur=(st=='wait'||st=='decoy'||st=='go'||st=='early')?times.length:-1;
    for(let i=0;i<5;i++){ const x=22+i*89, done=i<times.length; rr(g,x,420,80,32,10); g.fillStyle=done?'#FBF7EE':'rgba(0,0,0,.22)'; g.fill(); g.lineWidth=i==cur?4:2.5; g.strokeStyle=i==cur?'#FBF2C0':INK; g.stroke(); g.textAlign='center';
      if(done){ g.fillStyle='#015640'; g.font='800 14px '+A.font; g.fillText(times[i]+' ms',x+40,441,74); } else { g.fillStyle='rgba(255,255,255,.75)'; g.font='700 13px '+A.font; g.fillText(String(i+1),x+40,441); } }
    const v=view(); txt(v[0],w/2,84,v[0].length>16?32:40,'800',st=='done'?'#F6E3A1':'#fff',444); v[1].forEach((s2,i)=>txt(s2,w/2,113+i*21,15,'700','#fff',452));
    for(const p of parts){ g.globalAlpha=Math.min(1,p.life/.25); g.fillStyle=p.col; g.strokeStyle=INK; g.lineWidth=1.5; g.beginPath(); g.arc(p.x,p.y,p.sz,0,TAU); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const q of pops){ g.globalAlpha=Math.min(1,q.life/.3); const yy=q.y-(1.1-q.life)*26; txt(q.txt,q.x,yy,16,'800',q.col); } g.globalAlpha=1;
    if(canHelp()){ g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,HB.x,HB.y,HB.w,HB.h,15); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 14px '+A.font; g.textAlign='center'; g.fillText('How to play',HB.x+HB.w/2,HB.y+20); }
    g.restore(); g.strokeStyle=INK; g.lineWidth=5; rr(g,1.5,1.5,w-3,h-3,11); g.stroke(); };
  // ---- How to play card ----
  const closeHelp=()=>{ helpOpen=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=()=>{ if(helpOpen||!canHelp())return; helpOpen=true; const mk=(tag,css,tx)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(tx!=null)e.textContent=tx; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='rx-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:464px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>e.stopPropagation(); helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.3;margin:0 0 5px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    card.appendChild(mk('div','font-size:18px;font-weight:700;margin:0 0 6px','How to play'));
    line('Wait, then go!','Red and a dark lantern mean wait. The moment the screen turns green and the lantern lights up, '+(TOUCH?'tap anywhere.':'click anywhere or press Space.'));
    line('Too early.','A press before green costs nothing, but that round starts again. Gold is a trick (Normal and Hard): hold still.');
    line('Score.','Five rounds. Your score is 600 minus your average time in milliseconds (ms): a 250 ms average scores 350.');
    line('Learning on.','A question shows while you wait. Press only when the right answer shows on green.');
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:4px');
    [['Best average',rn('ba')?rn('ba')+' ms':'-'],['Fastest round',rn('bf')?rn('bf')+' ms':'-'],['Best score',rn('bs')],['Tests done',rn('g')],['Too early',rn('e')]].forEach(r=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px;text-align:center'); const v=mk('div','font-size:14px;font-weight:700',String(r[1])); v.dataset.rec='1'; d.append(v,mk('div','font-size:10px;line-height:1.15',r[0])); grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your lantern (a better best score earns more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:5px'), cur=skNow();
    SK.forEach(s=>{ const open=rn('bs')>=s.need, bt=mk('button','border:'+(cur==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==s.k?'#F6E3A1':'#EDE9D8')+';padding:4px 2px;font-family:'+A.font+';font-weight:700;font-size:11px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'), d=window.devicePixelRatio||1; cv.width=60*d; cv.height=52*d; cv.style.cssText='width:60px;height:52px;display:block;margin:0 auto'; const q=cv.getContext('2d'); q.scale(d,d); lantern(q,30,50,.34,s.k,open?1:0,0);
      bt.append(cv,mk('div','',s.n),mk('div','font-weight:500;font-size:10px',open?(cur==s.k?'On':'Pick'):'Score '+s.need)); bt.onclick=e=>{ e.stopPropagation(); if(!open)return; REC.pk=s.k; saveRec(); closeHelp(); openHelp(); }; row.appendChild(bt); });
    card.appendChild(row);
    const ok=mk('button','display:block;margin:9px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='rx-ok'; ok.onclick=closeHelp; card.appendChild(ok);
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a test under it
  const helpKey=e=>{ if(!helpOpen)return; if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown',helpKey,true);
  // ---- the rules (the old ones) ----
  const go=()=>{ st='go'; t0=performance.now(); A.sfx('blip'); draw(); };
  const armLearn=()=>{ st='wait'; const p=A.problem(), wrong=p.choices.filter(c2=>c2!==p.a); lr={q:A.qText(p),v:'',a:String(p.a)}; let k=0; forceGo=go;
    const step=()=>{ if(k<wrong.length&&Math.random()<.75){ lr.v=String(wrong[k++]); st='decoy'; to=setTimeout(()=>{ st='wait'; to=setTimeout(step,500+Math.random()*700); },900); }
      else go(); };
    to=setTimeout(step,1400+Math.random()*1200); };
  const arm=()=>{ resumed=false; clearTimeout(to); if(A.learnOn())return armLearn(); lr=null; st='wait'; forceGo=go; const d=1000+Math.random()*2500;
    if(Math.random()<A.D(0,.25,.5)){ to=setTimeout(()=>{ st='decoy'; to=setTimeout(()=>{ st='wait'; to=setTimeout(go,500+Math.random()*1200); },500); },d*.6); } else to=setTimeout(go,d); };
  // a saved test: one to four whole times are a real test; anything else is left in the save untouched
  { const R0=api.resume; if(R0&&R0.times!=null&&!(Array.isArray(R0.times)&&!R0.times.length)){ const okT=v=>typeof v=='number'&&v===v&&v>=0&&v<6e5; if(Array.isArray(R0.times)&&R0.times.length<5&&R0.times.every(okT)){ times=R0.times.slice(); st='between'; resumed=true; } else { badSnap=R0; console.error('[save] reaction: saved test not readable, left untouched'); } } }
  api.snap&&api.snap(()=>(st!='idle'&&st!='done'&&times.length)?{times}:((badSnap&&!fresh)?badSnap:null));
  const press=q=>{ if(helpOpen)return;
    if(q&&canHelp()&&q.x>=HB.x&&q.x<=HB.x+HB.w&&q.y>=HB.y&&q.y<=HB.y+HB.h){ openHelp(); return; }
    if(st=='idle'||st=='done'){ if(overT>0)return; times=[]; newSk=''; parts.length=0; pops.length=0; api.score(0); arm(); }
    else if(st=='wait'||st=='decoy'){ if(st=='decoy'&&lr)edu(false); clearTimeout(to); A.sfx('bad'); st='early'; inc('e'); if(!A.lowFx)shT=.25; }
    else if(st=='early')arm();
    else if(st=='go'){ if(A.learnOn())edu(true); const tm=Math.round(performance.now()-t0); times.push(tm); fresh=true; lastT=tm; A.sfx('point');
      const pf=rn('bf'); wasBest=pf>0&&tm<pf; dnR('bf',tm); inc('r');
      if(wasBest){ pop(w/2,206,'NEW FASTEST ROUND','#F6E3A1'); A.tone(1175,.1,'square',.05,.14); }
      burst(w/2,286,wasBest?24:12,240,wasBest?['#E2B84A','#FBF7EE','#F6E3A1']:['#FBF2C0','#9CC63A','#FBF7EE']);
      if(times.length>=5){ const avg=Math.round(times.reduce((a,b)=>a+b)/5), sc=Math.max(0,600-avg); st='done'; overT=.7; avgT=avg; scT=sc;
        const pb=rn('bs'); dnR('ba',avg); upR('bs',sc); inc('g'); const got=SK.filter(s=>s.need>pb&&s.need<=sc).pop(); if(got){ REC.pk=got.k; newSk=got.n; }
        saveRec(); api.score(sc); api.over(sc); A.sfx('win'); burst(w/2,150,30,320,['#E2B84A','#FBF7EE','#3F9B5B']); }
      else { st='between'; saveRec(); } }
    else if(st=='between')arm(); };
  const pos=e=>{ const b=c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height}; };
  // pointer events: a finger counts the moment it lands (the old mouse event came late on phones)
  const pd=e=>{ if(e.isPrimary===false||(e.pointerType=='mouse'&&e.button>0))return; e.preventDefault(); press(pos(e)); };
  c.addEventListener('pointerdown',pd);
  const offK=A.keys(e=>{ if((e.key==' '||e.key=='Enter')&&!e.repeat&&!helpOpen)press(null); });
  const offL=A.loop(dt=>{ t+=dt; if(overT>0)overT-=dt; if(shT>0)shT-=dt;
    for(let i=parts.length-1;i>=0;i--){ const p=parts[i]; p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=420*dt; if(p.life<=0)parts.splice(i,1); }
    for(let i=pops.length-1;i>=0;i--){ pops[i].life-=dt; if(pops[i].life<=0)pops.splice(i,1); }
    draw(); });
  draw();
  A._dbg=A._dbg||{}; A._dbg.reaction={ gp:()=>({st,times:times.slice(),overT,shT,resumed,helpOpen,HB,touch:TOUCH,rec:REC,recBad,skin:skNow(),newSk,lastT,wasBest,avgT,scT,learn:lr?{q:lr.q,v:lr.v,a:lr.a}:null,pops:pops.map(q=>q.txt),parts:parts.length,bad:!!badSnap,view:view()}),
    help:()=>openHelp(), press:()=>press(null), go:()=>{ if(st=='wait'||st=='decoy'){ clearTimeout(to); go(); } }, set:o=>{ if(o.ago!=null)t0=performance.now()-o.ago; if(o.overT!=null)overT=o.overT; if(o.st){ clearTimeout(to); st=o.st; } if(o.times)times=o.times.slice(); } };
  return()=>{ clearTimeout(to); offK(); offL(); window.removeEventListener('keydown',helpKey,true); c.removeEventListener('pointerdown',pd); closeHelp(); saveRec(); if(A._dbg)delete A._dbg.reaction; };
}});

A.register('typing', { mount(host, api){
  const b = board(host, C.cream); let iv;
  const words='trail ridge cedar valley canyon meadow summit river pine aspen boulder creek eagle ember lantern compass timber harvest trout moose ranch fence saddle hollow thicket granite marsh willow falcon glacier'.split(' ');
  let snapFn=null; api.snap&&api.snap(()=>snapFn&&snapFn());
  const EDUW='the and you that was for are with his they have from one had word what all were when your can said there each which she how their will other about out many then them some her would make like him into time has look two more write see number could people than first water been call who now find long down day did get come made may part'.split(' ');
  const start=(R)=>{ b.innerHTML=''; const T=R?R.T:A.D(45,30,25), pool=(A.edu&&A.edu.on)?EDUW.filter(w=>w.length<=A.D(4,5,9)):A.D(words.filter(w=>w.length<=5),words,'wilderness switchback watershed backcountry thunderhead headwaters avalanche campfire trailhead woodpecker sagebrush firelight homestead riverbank wildflower'.split(' ').concat(words.filter(w=>w.length>=6))); let left=R?R.left:T, typed=R?R.typed:0, errs=R?R.errs:0, line=R?R.line:[...Array(60)].map(()=>pool[Math.random()*pool.length|0]), wi=R?R.wi:0;
    snapFn=()=>left>0&&left<T?{T,left,typed,errs,line,wi}:null; if(R)api.score(typed*10);
    const hud=el('div',{display:'flex',justifyContent:'space-between',padding:'16px 20px',fontWeight:700,fontSize:'18px',color:C.forest}); const hT=el('span'),hW=el('span'); hud.append(hW,hT); b.appendChild(hud);
    const txt=el('div',{padding:'8px 24px',fontSize:'26px',lineHeight:'1.6',fontWeight:500,color:'#868687',height:'300px',overflow:'hidden'}); b.appendChild(txt);
    const inp=el('input',{margin:'0 24px',width:'432px',fontFamily:A.font,fontSize:'24px',padding:'12px 16px',borderRadius:'12px',border:'2px solid '+C.forest,outline:'none',background:'#fff',color:C.ink}); inp.autocomplete='off'; inp.spellcheck=false; b.appendChild(inp);
    const draw=()=>{txt.innerHTML='';line.slice(Math.max(0,wi-2),wi+14).forEach((w,k)=>{const i=k+Math.max(0,wi-2);const s=el('span',{marginRight:'12px',color:i<wi?C.green:i==wi?C.forest:'#868687',background:i==wi?C.lime:'transparent',borderRadius:'6px',padding:'0 4px'},w);txt.append(s,' ');});
      const wpm=Math.round(typed/((T-left)||1)*60);hW.textContent=typed+' words · '+wpm+' wpm';hT.textContent=left+'s';};
    draw(); setTimeout(()=>inp.focus(),50);
    inp.oninput=()=>{ const v=inp.value; if(v.endsWith(' ')){ if(v.trim()==line[wi]){typed++;A.sfx('blip');}else{errs++;A.sfx('bad');} wi++; inp.value=''; api.score(typed*10); draw(); }
      else inp.style.borderColor=line[wi].startsWith(v)?C.forest:C.red; };
    iv=setInterval(()=>{left--;draw();if(left<=0){clearInterval(iv);inp.disabled=true;const wpm=Math.round(typed*60/T),sc=Math.max(0,typed*10-errs*5);api.stat&&api.stat('wpm',wpm);api.score(sc);api.over(sc);A.sfx('over');splash(b,wpm+' WPM',typed+' clean words, '+errs+' misses · score '+sc,'Race again',()=>start());}},1000);
  };
  if(api.resume&&api.resume.line) A.ui.choice(b,'WELCOME BACK',api.resume.left+' seconds left · '+api.resume.typed+' words so far',[['Resume',()=>start(api.resume)],['New race',()=>start()]]);
  else splash(b,'TYPING RACE','Type each word, then press space. Easy is longer with short words; Hard is shorter with long ones.','Start',()=>start());
  return()=>clearInterval(iv);
}});

const SS = n => Math.min(99999999, 10*(Math.pow(2,Math.max(0,n))-1)); // 1→10, 2→30, 3→70: each round doubles
A.register('simon', { mount(host, api){
  const b = board(host, C.ink); let tos=[];
  const cols=[C.green,C.red,C.gold,C.sky], freqs=[330,392,494,587];
  const grid=el('div',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px',padding:'30px',height:'100%'}); b.appendChild(grid);
  const center=el('div',{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'130px',height:'130px',borderRadius:'50%',background:C.ink,color:C.lime,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'36px',zIndex:2}); b.appendChild(center);
  let seq=[], pos=0, busy=true, lost=false, retryUsed=false, secondLeft=0;
  const pads=cols.map((c,i)=>{const p=el('div',{background:c,opacity:.35,borderRadius:['240px 12px 12px 12px','12px 240px 12px 12px','12px 12px 12px 240px','12px 12px 240px 12px'][i],cursor:'pointer',transition:'opacity .12s'});
    p.onmousedown=()=>press(i);grid.appendChild(p);return p;});
  const lit=(i,d=300)=>{pads[i].style.opacity=1;A.tone(freqs[i],d/1000,'triangle',.08);tos.push(setTimeout(()=>pads[i].style.opacity=.35,d));};
  const playSeq=()=>{busy=true;pos=0;center.textContent=seq.length;const sp=Math.max(A.D(320,220,150),A.D(650,500,380)-seq.length*20)*(1+.12*A.U('slow'))/A.speed;seq.forEach((v,k)=>tos.push(setTimeout(()=>lit(v,sp*.7),600+k*sp)));tos.push(setTimeout(()=>busy=false,600+seq.length*sp));};
  const hints=A.hinter(api,()=>{ if(busy||!seq.length)return false; playSeq(); });
  const next=()=>{if(!seq.length)secondLeft=A.U('second');retryUsed=false;seq.push(Math.random()*4|0);playSeq();};
  function press(i){ if(busy)return; lit(i,180); if(i!=seq[pos]&&secondLeft>0&&!A.immortal){ secondLeft--; busy=true; center.textContent='↺'; A.sfx('bad'); tos.push(setTimeout(playSeq,700)); return; } if(i!=seq[pos]&&A.immortal){ busy=true; tos.push(setTimeout(playSeq,500)); return; } if(i!=seq[pos]){ if(A.learnOn()&&!retryUsed){ retryUsed=true; busy=true; A.quiz(b,'WRONG PAD · ANSWER TO RETRY THE PATTERN',ok=>{ try{api.edu&&api.edu(ok);}catch(e){} busy=false; if(ok) playSeq(); else press(i); }); return; } busy=true;lost=true;A.sfx('over');const sc=SS(seq.length-1);api.over(sc);tos.push(setTimeout(()=>splash(b,'WRONG PAD','You remembered '+(seq.length-1)+' in a row · score '+sc,'Try again',()=>{seq=[];lost=false;api.score(0);hints.reset();next();}),400));return;}
    pos++; if(pos==seq.length){api.score(SS(seq.length));tos.push(setTimeout(next,500));} }
  api.snap&&api.snap(()=>seq.length>1&&!lost?{seq:seq.slice()}:null);
  if(api.resume&&api.resume.seq) A.ui.choice(b,'WELCOME BACK','Your pattern is '+api.resume.seq.length+' long. Watch it once more.',[['Resume',()=>{seq=api.resume.seq.slice();lost=false;api.score(SS(seq.length-1));hints.reset();playSeq();}],['New game',()=>{seq=[];lost=false;api.score(0);hints.reset();next();}]]);
  else splash(b,'SIMON SAYS','Watch the pattern. Repeat it back. It gets one longer each round.','Start',()=>{seq=[];lost=false;api.score(0);hints.reset();next();});
  return()=>tos.forEach(clearTimeout);
}});

/* 39n Games Polish lap 1: Minesweeper. The rule lines (field sizes, the safe first tile, the Mine Scanner, the Learning quiz, the Blast Shield, the flood, both score lines, minesHard) are the old ones; drawing, keys, quick open, Flag mode, the card, records and flags are new. */
A.register('mines', { mount(host, api){
  const INK='#2B2A26', PAPER='#FBF7EE', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const wrap=el('div',{width:'480px',height:'480px',margin:'0 auto',position:'relative'}); wrap.dataset.gp='ms-wrap'; host.appendChild(wrap);
  const css=document.createElement('style'); css.textContent='@keyframes msPop{0%{transform:scale(.55);opacity:.25}100%{transform:none;opacity:1}}@keyframes msBlink{50%{opacity:.35}}'; wrap.appendChild(css);
  const b=el('div',{width:'480px',height:'480px',boxSizing:'border-box',background:'#2E6B4A',backgroundImage:'repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 12px,rgba(0,0,0,0) 12px 24px)',border:'3px solid '+INK,boxShadow:'inset 0 0 0 7px #8A5A35, inset 0 0 0 9.5px '+INK,borderRadius:'12px',position:'relative',fontFamily:A.font,overflow:'hidden',userSelect:'none',touchAction:'manipulation'}); wrap.appendChild(b);
  const svg=(inner,sw)=>'<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke="'+INK+'" stroke-width="'+(sw||2.8)+'" stroke-linejoin="round" stroke-linecap="round" style="display:block">'+inner+'</svg>';
  /* drawn pieces */
  const pole='<path d="M9 44 H23"/><path d="M15 5 V44" stroke-width="3.6"/>';
  const SK=[
    {k:'plain',n:'Red Pennant',need:0,art:pole+'<path d="M16 6 L41 15 L16 25 Z" fill="#C8503C"/>'},
    {k:'leaf',n:'Leaf Flag',need:3,art:pole+'<path d="M16 6 L41 15 L16 25 Z" fill="#3F8F5A"/><path d="M19 15.5 H31 M23 15.5 L26 12 M23 15.5 L26 19" stroke="#FBF7EE" stroke-width="2"/>'},
    {k:'camp',n:'Camp Banner',need:8,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#E8843A"/><path d="M21 21 L27 10 L33 21 Z" fill="#FBF7EE" stroke-width="2"/>'},
    {k:'star',n:'Gold Star',need:15,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#E9B93A"/><path d="M26 9.5 L27.9 13.6 L32.4 14 L29 17 L30 21.4 L26 19.1 L22 21.4 L23 17 L19.6 14 L24.1 13.6 Z" fill="#FBF7EE" stroke-width="1.6"/>'}
  ];
  const SCAN=pole+'<path d="M16 6 L41 15 L16 25 Z" fill="#5B9EC9"/><circle cx="24" cy="15.5" r="2.6" fill="#FBF7EE" stroke-width="1.8"/>';
  const MINE='<path d="M24 4 V44 M4 24 H44 M10 10 L38 38 M38 10 L10 38" stroke-width="4.4"/><circle cx="24" cy="24" r="13" fill="#3A3A3E"/><circle cx="19" cy="19" r="3.2" fill="#FBF7EE" stroke="none"/>';
  const SHIELD='<path d="M24 4 L41 10 V23 C41 33 34 40 24 44 C14 40 7 33 7 23 V10 Z" fill="#5B9EC9"/><path d="M24 12 V35 M15 20 H33" stroke="#FBF7EE" stroke-width="3"/>';
  const CROSS='<path d="M8 8 L40 40 M40 8 L8 40" stroke-width="7.5"/><path d="M8 8 L40 40 M40 8 L8 40" stroke="#E0503C" stroke-width="3.4"/>';
  const NUMC=['','#2F6FB0','#2E7D4F','#C8503C','#5B4A8A','#8A4B2A','#1F7F86','#2B2A26','#6B7A86'];
  const TURF='inset 0 2px 0 rgba(255,255,255,.3), inset 0 -3px 0 rgba(0,0,0,.17)';
  const ic=(g,w)=>'<div style="width:'+(w||76)+'%;height:'+(w||76)+'%;pointer-events:none">'+svg(g)+'</div>';
  /* records: this device only; nothing in it ever goes down except ws, the fields cleared in a row right now */
  const RK='wl-mines-rec'; let REC={g:0,gd:{},bt:{},bs:{},op:0,bo:0,pl:0,sv:0,ws:0,bw:0,sk:'plain'}, recBad=false;
  try{ const t=localStorage.getItem(RK); if(t){ const o=JSON.parse(t); if(o&&typeof o=='object'){ REC=Object.assign(REC,o); ['gd','bt','bs'].forEach(k=>{ if(!REC[k]||typeof REC[k]!='object')REC[k]={}; }); } else recBad=true; } }catch(e){ recBad=true; }
  const recSave=()=>{ if(recBad)return; try{ localStorage.setItem(RK,JSON.stringify(REC)); }catch(e){} };
  const earned=s=>(REC.g||0)>=s.need, skNow=()=>{ const s=SK.find(x=>x.k==REC.sk); return s&&earned(s)?s:SK[0]; };
  const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  let gone=false; const tos=new Set(), later=(fn,ms)=>{ const id=setTimeout(()=>{ tos.delete(id); if(!gone)fn(); },ms); tos.add(id); return id; };
  let N=10, M=14, iv, st='ready', ov=null, ovGo=null, overT=0, helpEl=null, G=null, cur=0, kb=false, fmode=false, keep=null, againEl=null, lp=null;
  /* the top line */
  const hud=el('div',{position:'absolute',left:'20px',right:'20px',top:'17px',height:'26px',display:'flex',gap:'6px',alignItems:'center',justifyContent:'center'}); b.appendChild(hud);
  const pill=(k,icon)=>{ const p=el('div',{background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'2px 10px 2px '+(icon?'5px':'10px'),fontSize:'12px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'3px',height:'18px'}); if(icon){ const d=el('div',{width:'17px',height:'17px'}); d.innerHTML=svg(icon,3.6); p.appendChild(d); } const s=el('span',{},''); s.dataset.gp='ms-'+k; p.appendChild(s); hud.appendChild(p); p._t=s; return p; };
  const hM=pill('left',MINE), hT=pill('time'), hS=pill('shield',SHIELD);
  const fb=el('button',{fontFamily:A.font,background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'2px 10px 2px 5px',fontSize:'12px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'3px',height:'26px',cursor:'pointer',boxSizing:'border-box'}); fb.dataset.gp='ms-fmode';
  const fbI=el('div',{width:'17px',height:'17px'}), fbT=el('span',{},''); fb.append(fbI,fbT); hud.appendChild(fb);
  fb.onclick=e=>{ e.stopPropagation(); fb.blur(); if(st!='play')return; fmode=!fmode; A.sfx('blip'); hudShow(); };
  const gridBox=el('div',{position:'absolute',left:'32px',top:'50px',width:'416px',height:'416px'}); b.appendChild(gridBox);
  const hudShow=()=>{ const g=G; hM._t.textContent='MINES '+(g?g.M-g.flags():A.D(8,14,26)); hT._t.textContent='TIME '+fmtT(g?g.t():0); const sh=g?g.shield():A.U('shield'); hS.style.display=(sh>0||A.U('shield')>0)?'flex':'none'; hS._t.textContent='x '+sh;
    fbI.innerHTML=svg(skNow().art,3.6); fbT.textContent='Flag mode: '+(fmode?'ON':'off'); fb.style.background=fmode?'#FFE9A8':PAPER; fb.style.borderColor=fmode?'#B8860B':INK; fb.style.opacity=st=='play'?1:.6; };
  /* effects */
  const pop=(i,txt,col)=>{ if(!G)return; const cw=410/G.N, x=35+(i%G.N+.5)*cw, y=53+(i/G.N|0)*cw;
    const p=el('div',{position:'absolute',left:Math.max(4,Math.min(336,x-70))+'px',top:Math.max(48,y-6)+'px',width:'140px',textAlign:'center',fontSize:'15px',fontWeight:700,color:col||PAPER,textShadow:'0 2px 0 '+INK+',0 -1px 0 '+INK+',1px 0 0 '+INK+',-1px 0 0 '+INK,zIndex:8,pointerEvents:'none',transition:'transform .8s ease-out, opacity .8s ease-in'},txt); p.dataset.gp='ms-pop'; b.appendChild(p);
    if(!A.lowFx)requestAnimationFrame(()=>{ p.style.transform='translateY(-24px)'; p.style.opacity=0; }); later(()=>p.remove(),A.lowFx?700:850); };
  const sparks=(i,col)=>{ if(A.lowFx||!G)return; const cw=410/G.N, cx=35+(i%G.N+.5)*cw, cy=53+((i/G.N|0)+.5)*cw;
    for(let k=0;k<8;k++){ const a=k/8*6.283+.3, d=34+Math.random()*20, s=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'8px',height:'8px',borderRadius:k%2?'50%':'2px',background:k%2?col:PAPER,border:'1.5px solid '+INK,zIndex:7,pointerEvents:'none',transition:'transform .6s cubic-bezier(.2,.7,.3,1), opacity .6s ease-in'}); s.dataset.gp='ms-spark';
      b.appendChild(s); requestAnimationFrame(()=>{ s.style.transform='translate('+Math.round(Math.cos(a)*d)+'px,'+Math.round(Math.sin(a)*d)+'px) rotate(140deg)'; s.style.opacity=0; }); later(()=>s.remove(),700); } };
  const shake=()=>{ if(A.lowFx||!b.animate)return; try{ b.animate([{transform:'translate(0,0)'},{transform:'translate(-6px,3px)'},{transform:'translate(5px,-4px)'},{transform:'translate(-3px,2px)'},{transform:'translate(0,0)'}],{duration:320}); }catch(e){} };
  /* screens */
  const screen=(big,lines,btns,tint)=>{ if(ov)ov.remove(); ov=el('div',{position:'absolute',inset:0,background:tint||'rgba(1,60,45,.92)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'7px',color:'#fff',textAlign:'center',zIndex:5,borderRadius:'9px',padding:'0 26px'}); ov.dataset.gp='ms-screen';
    ov.appendChild(el('div',{fontSize:'32px',fontWeight:700,color:C.lime,margin:'0 0 4px'},big));
    lines.forEach(t=>{ if(t)ov.appendChild(el('div',{fontSize:'15px',fontWeight:500,lineHeight:1.25},t)); });
    const row=el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center',margin:'8px 0 0'});
    btns.forEach(([label,fn],i)=>{ const x=btn(label,()=>{ if(performance.now()<overT)return; fn(); }); if(i){ x.style.background='transparent'; x.style.color=C.lime; x.style.boxShadow='inset 0 0 0 2px '+C.lime; } row.appendChild(x); });
    ovGo=btns[0][1]; ov.appendChild(row);
    const hb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 16px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',margin:'6px 0 0'},'How to play'); hb.dataset.gp='help'; hb.onclick=e=>{ e.stopPropagation(); hb.blur(); openHelp(); }; ov.appendChild(hb);
    b.appendChild(ov); };
  const unscreen=()=>{ if(ov){ ov.remove(); ov=null; } ovGo=null; if(againEl){ againEl.remove(); againEl=null; } };
  const curEl=el('div',{position:'absolute',border:'3px solid '+C.gold,boxShadow:'0 0 0 2px '+INK+', inset 0 0 0 1.5px '+INK,borderRadius:'5px',boxSizing:'border-box',pointerEvents:'none',zIndex:3,display:'none'}); curEl.dataset.gp='ms-cur';
  const ring=()=>{ if(!G||!kb||st!='play'){ curEl.style.display='none'; return; } const cw=(410-(G.N-1)*2)/G.N; curEl.style.display='block'; curEl.style.left=(3+(cur%G.N)*(cw+2))+'px'; curEl.style.top=(3+(cur/G.N|0)*(cw+2))+'px'; curEl.style.width=cw+'px'; curEl.style.height=cw+'px'; };
  let hintFn=()=>false; const hints=A.hinter(api,()=>hintFn());
  let snapM=null; api.snap&&api.snap(()=>keep?keep:(snapM&&snapM()));
  const start=(R)=>{ N=R?R.N:A.D(8,10,12); M=R?R.M:A.D(8,14,26); unscreen(); gridBox.innerHTML=''; let cells, first=true, dead=false, quizOn=false, opened=0, t=0, mShield=A.U('shield'), used=0, clicks=0; clearInterval(iv);
    if(R){ keep=null; if(typeof R.sh=='number'){ used=Math.max(0,R.sh|0); mShield=Math.max(0,mShield-used); } }
    snapM=()=>(st=='play'&&!first&&(!dead||quizOn))?{N,M,t,hard:A.diff=='hard',cells:cells.map(q=>q.m|(q.o<<1)|(q.f<<2)),sh:used,sc:cells.map((q,i)=>q.s&&q.f?i:-1).filter(i=>i>=0),cl:clicks}:null;
    const look=skNow(), cw=(410-(N-1)*2)/N, fs=Math.round(cw*.56);
    const grid=el('div',{position:'absolute',inset:0,display:'grid',gridTemplateColumns:'repeat('+N+',1fr)',gridTemplateRows:'repeat('+N+',1fr)',gap:'2px',background:INK,border:'3px solid '+INK,borderRadius:'8px',boxSizing:'border-box',overflow:'hidden',touchAction:'manipulation'}); grid.dataset.gp='ms-grid'; gridBox.appendChild(grid); gridBox.appendChild(curEl);
    cells=[...Array(N*N)].map((_,i)=>{const c=el('div',{display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:fs+'px',lineHeight:1,cursor:'pointer',position:'relative'}); c.dataset.gp='ms-cell'; c.dataset.i=i; grid.appendChild(c); return {c,m:0,o:0,f:0,s:0,n:0};});
    const paint=i=>{ const q=cells[i], c=q.c, alt=((i%N)+(i/N|0))&1; c.dataset.s=q.o?'o':q.shown?'m':q.f?(q.wrong?'w':q.sh?'h':q.s?'b':'f'):'c';
      if(q.o){ c.style.background=alt?'#E2CD9C':'#ECDBB1'; c.style.boxShadow='none'; c.style.cursor=q.n?'pointer':'default'; c.textContent=q.n||''; c.style.color=NUMC[q.n]||INK; return; }
      c.style.background=q.boom?'#C8503C':q.shown?'#DDA08F':alt?'#5FA65C':'#6CB368'; c.style.boxShadow=TURF; c.style.cursor='pointer';
      c.innerHTML=q.shown?ic(MINE):q.f?ic(q.sh?SHIELD:q.s?SCAN:look.art)+(q.wrong?'<div style="position:absolute;inset:9%;pointer-events:none">'+svg(CROSS)+'</div>':''):''; };
    const fx=(i,d)=>{ if(A.lowFx)return; const c=cells[i].c; c.style.animation='none'; void c.offsetWidth; c.style.animation='msPop .2s ease-out '+(d||0)+'ms both'; };
    const nb=i=>{const x=i%N,y=i/N|0,r=[];for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&Y>=0&&X<N&&Y<N)r.push(Y*N+X);}return r;};
    const lay=safe=>{let k=0;while(k<M){const i=Math.random()*N*N|0;if(i!=safe&&!nb(safe).includes(i)&&!cells[i].m){cells[i].m=1;k++;}}};
    const flags=()=>cells.reduce((a,q)=>a+(q.f?1:0),0);
    hintFn=()=>{ if(dead||st!='play')return false; if(first){A.pulse(cells[(N>>1)*N+(N>>1)].c,C.gold);return;} const safe=cells.map((q,i)=>i).filter(i=>!cells[i].o&&!cells[i].m&&!cells[i].f); const front=safe.filter(i=>nb(i).some(z=>cells[z].o)); const pool=front.length?front:safe; if(!pool.length)return false; A.pulse(cells[pool[Math.random()*pool.length|0]].c,C.gold); }; hints.reset();
    const tick=()=>{ iv=setInterval(()=>{ ++t; hudShow(); },1000); };
    function flag(i){const k=cells[i];if(k.o)return;k.f^=1;if(!k.f){k.s=0;k.sh=0;}paint(i);fx(i);A.sfx('blip');hudShow();}
    function open(i){ const k=cells[i]; if(k.o||k.f)return; if(first){first=false;keep=null;lay(i);tick(); const mm=cells.filter(q=>q.m&&!q.f).sort(()=>Math.random()-.5).slice(0,2*A.U('scan')); mm.forEach(q=>{q.f=1;q.s=1;paint(cells.indexOf(q));fx(cells.indexOf(q),120);}); }
      if(k.m&&A.learnOn()&&!k.qz){ k.qz=1; dead=true; quizOn=true; A.quiz(b,'MINE! ANSWER TO DEFUSE IT',ok=>{ try{api.edu&&api.edu(ok);}catch(e){} dead=false; quizOn=false; if(ok){ k.f=1; paint(i); pop(i,'DEFUSED',C.lime); hudShow(); } else open(i); }); return; }
      if(k.m&&mShield>0&&!A.immortal){ mShield--; used++; k.f=1; k.sh=1; paint(i); fx(i); A.sfx('hit'); shake(); pop(i,'BLAST SHIELD! '+mShield+' left','#BFE2F5'); REC.sv=(REC.sv||0)+1; recSave(); hudShow(); return; }
      if(k.m&&A.immortal){ k.f=1; paint(i); A.sfx('blip'); hudShow(); return; }
      if(k.m){dead=true;clearInterval(iv);k.boom=1;let d=0;cells.forEach((q,j)=>{if(q.m&&!q.f){q.shown=1;paint(j);if(j!=i)fx(j,d+=45);}else if(q.f&&!q.m){q.wrong=1;paint(j);}});A.sfx('over');shake();sparks(i,'#E8843A');api.over(opened*5);endRun(false,opened*5,i);return;}
      const before=opened, order=[]; const flood=[i]; while(flood.length){const j=flood.pop(),q=cells[j];if(q.o||q.f)continue;const n=reveal(j);order.push(j);if(!n)nb(j).forEach(z=>flood.push(z));}
      onOpen(i,order,opened-before);
      A.sfx('flip'); api.score(opened*5);
      if(opened==N*N-M){dead=true;clearInterval(iv);const sc=opened*5+Math.max(0,1000-t*5);api.score(sc);if(A.diff=='hard'&&api.stat)api.stat('minesHard',1,'add');api.perfect&&api.perfect();api.over(sc);A.sfx('win');endRun(true,sc,i);} }
    function reveal(j){const q=cells[j];q.o=1;opened++;const n=nb(j).filter(z=>cells[z].m).length;q.n=n;paint(j);return n;}
    /* new: feedback, quick open, the end */
    const onOpen=(i,order,n)=>{ const x0=i%N,y0=i/N|0; order.forEach(j=>fx(j,Math.min(320,(Math.abs(j%N-x0)+Math.abs((j/N|0)-y0))*28))); if(n>=3){ pop(i,'+'+n*5,'#FFE9A8'); A.tone(392+Math.min(n,30)*14,.12,'triangle',.05); } hudShow(); };
    const chord=i=>{ const k=cells[i]; if(!k.o||!k.n)return; const ns=nb(i), fl=ns.filter(z=>cells[z].f).length, cov=ns.filter(z=>!cells[z].o&&!cells[z].f);
      if(!cov.length)return; if(fl!=k.n){ cov.forEach(z=>{ const c=cells[z].c; c.style.filter='brightness(1.18)'; later(()=>{ c.style.filter=''; },180); }); A.tone(196,.07,'triangle',.04); return; }
      clicks++; for(const z of cov){ if(dead||st!='play')break; open(z); } };
    const act=i=>{ if(st!='play'||dead||helpEl)return; const k=cells[i]; if(k.o){ chord(i); return; } clicks++; fmode?flag(i):open(i); };
    const alt=(i,long)=>{ if(st!='play'||dead||helpEl)return; if(cells[i].o)return; (long&&fmode)?open(i):flag(i); };
    let pd=null, lpDone=false;
    grid.addEventListener('pointerdown',e=>{ const c=e.target.closest&&e.target.closest('[data-i]'); if(!c)return; const i=+c.dataset.i; kb=false; cur=i; ring();
      if(e.pointerType=='mouse'){ e.preventDefault(); if(e.button==2)alt(i); else if(e.button==0)act(i); return; }
      lpDone=false; pd={i,x:e.clientX,y:e.clientY}; clearTimeout(lp); lp=setTimeout(()=>{ if(gone||!pd)return; lpDone=true; alt(i,true); try{ if(navigator.vibrate)navigator.vibrate(20); }catch(e){} },420); });
    grid.addEventListener('pointermove',e=>{ if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>12){ clearTimeout(lp); pd=null; } });
    grid.addEventListener('pointerup',e=>{ if(e.pointerType=='mouse')return; clearTimeout(lp); const q=pd; pd=null; if(q&&!lpDone)act(q.i); });
    grid.addEventListener('pointercancel',()=>{ clearTimeout(lp); pd=null; });
    grid.oncontextmenu=e=>e.preventDefault();
    const endRun=(won,sc,at)=>{ st='over'; fmode=false; ring(); const k=String(N), news=[]; const b4=skNow().k, had=SK.filter(earned).length;
      REC.pl=(REC.pl||0)+1; REC.op=(REC.op||0)+opened; if(!won)REC.bo=(REC.bo||0)+1;
      let fast=false; if(won&&!A.immortal){ REC.g=(REC.g||0)+1; REC.gd[k]=(REC.gd[k]||0)+1; if(REC.bt[k]==null||t<REC.bt[k]){ fast=REC.bt[k]!=null; REC.bt[k]=t; } }
      if(!A.immortal&&sc>(REC.bs[k]||0))REC.bs[k]=sc;
      if(!A.immortal){ if(won){ REC.ws=(REC.ws||0)+1; if(REC.ws>(REC.bw||0))REC.bw=REC.ws; } else REC.ws=0; }
      if(won){ cells.forEach((q,j)=>{ if(q.m&&!q.f){ q.f=1; paint(j); } }); if(!A.lowFx)cells.forEach((q,j)=>fx(j,((j%N)+(j/N|0))*22)); sparks(at,'#E9B93A'); }
      const got=SK.filter(earned); if(got.length>had){ const s=got[got.length-1]; if(REC.sk==b4||!REC.sk)REC.sk=s.k; news.push('New flag: '+s.n+'!'); }
      recSave(); hudShow();
      const left=N*N-M-opened, wrong=cells.filter(q=>q.wrong).length;
      const lines=won?[fmtT(t)+' on the clock · score '+sc, (fast?'A new fastest time on this field!':'Fastest on this field: '+(REC.bt[k]!=null?fmtT(REC.bt[k]):fmtT(t))), 'Fields cleared: '+(REC.g||0)+((REC.ws||0)>1?' · '+REC.ws+' in a row':'')].concat(news)
        :['Cleared '+opened+' tiles · score '+sc, left==1?'One safe tile was left.':left+' safe tiles were left.', wrong?(wrong==1?'One flag stood on a safe tile (crossed out).':wrong+' flags stood on safe tiles (crossed out).'):''];
      later(()=>{ overT=performance.now()+700; const show=()=>screen(won?'FIELD CLEARED':'BOOM',lines,[['New field',()=>start()],['See the field',()=>{ unscreen(); againEl=btn('New field',()=>{ if(performance.now()<overT)return; start(); }); Object.assign(againEl.style,{position:'absolute',left:'50%',bottom:'22px',transform:'translateX(-50%)',zIndex:6,border:'3px solid '+INK,padding:'9px 20px'}); againEl.dataset.gp='ms-again'; b.appendChild(againEl); ovGo=()=>start(); }]],won?'rgba(70,52,10,.9)':'rgba(70,22,16,.9)'); show(); },won?(A.lowFx?500:1000):(A.lowFx?700:1150)); };
    if(R){ R.cells.forEach((v,i)=>{ cells[i].m=v&1; if(v&4){cells[i].f=1;} });
      if(Array.isArray(R.sc))R.sc.forEach(i=>{ if(cells[i]&&cells[i].f)cells[i].s=1; });
      R.cells.forEach((v,i)=>{ if(v&2)reveal(i); }); first=false; t=R.t||0; clicks=R.cl|0; tick(); }
    cells.forEach((q,i)=>{ if(!q.o)paint(i); });
    G={N,M,t:()=>t,flags,shield:()=>mShield,opened:()=>opened,first:()=>first,dead:()=>dead,bits:()=>cells.map(q=>q.m|(q.o<<1)|(q.f<<2)),marks:()=>cells.map(q=>q.c.dataset.s).join(''),nums:()=>cells.map(q=>q.o?q.n:-1),act,alt,open,nb,setT:v=>{ t=v; },lay:(list)=>{ if(!first)return false; first=false; keep=null; list.forEach(i=>{ cells[i].m=1; }); tick(); return true; },clicks:()=>clicks};
    st='play'; cur=Math.min(cur,N*N-1); if(!R||cur>=N*N)cur=(N>>1)*N+(N>>1); ring(); hudShow();
    api.score(R?opened*5:0);
  };
  /* the How to play card: only on the start, saved-game and end screens (the clock costs points) */
  const closeHelp=()=>{ if(helpEl){ helpEl.remove(); helpEl=null; hudShow(); } };
  const openHelp=()=>{ if(helpEl||(st=='play'))return;
    helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,40,30,.6)',zIndex:30,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'12px',fontFamily:A.font}); helpEl.dataset.gp='card'; helpEl.onclick=closeHelp;
    const card=el('div',{background:PAPER,border:'3px solid '+INK,borderRadius:'16px',padding:'8px 13px',width:'456px',maxHeight:'478px',overflowY:'auto',color:C.forest,boxSizing:'border-box',textAlign:'left'}); card.onclick=e=>e.stopPropagation();
    const line=(h,t)=>{ const d=el('div',{fontSize:'11.5px',lineHeight:1.22,margin:'0 0 3px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    card.appendChild(el('div',{fontSize:'16px',fontWeight:700,margin:'0 0 3px'},'How to play'));
    line('Goal.','Open every tile that hides no mine. The first tile you open is always safe.');
    line('Numbers.','A number counts the mines in the eight tiles around it.');
    line('Flags.',TOUCH?'Press and hold a tile to flag a mine you have worked out. Or switch Flag mode on: then a tap flags and a long press opens.':'Right-click a tile to flag a mine you have worked out, or switch Flag mode on and click. A flagged tile cannot be opened by mistake.');
    line('Quick open.',(TOUCH?'Tap':'Click')+' a number that has that many flags around it and the rest around it opens. A wrong flag makes this open a mine.');
    if(!TOUCH)line('Keys.','Arrows or W A S D move a gold frame, Space or Enter opens, F flags.');
    line('Score.','5 for every open tile. A cleared field adds 1,000 minus 5 for every second on the clock.');
    line('Help.','The Mine Scanner plants blue flags, a Blast Shield takes one mine, and with Learning on a right answer defuses one. Hint lights up a safe tile.');
    const pr=el('div',{display:'flex',gap:'4px',margin:'3px 0 3px',justifyContent:'space-between'}); pr.dataset.gp='ms-pics'; card.appendChild(pr);
    [['Covered',''],['Flag',skNow().art],['Scanner flag',SCAN],['Mine',MINE],['Blast Shield',SHIELD],['Wrong flag',skNow().art+CROSS]].forEach(([n,g],i)=>{ const d=el('div',{width:'66px',textAlign:'center',fontSize:'8.5px',fontWeight:700}); d.innerHTML='<div style="width:26px;height:26px;margin:0 auto 1px;border:2px solid '+INK+';border-radius:5px;background:'+(i==3?'#DDA08F':'#6CB368')+';box-shadow:'+TURF+';display:flex;align-items:center;justify-content:center;box-sizing:border-box">'+(g?'<div style="width:19px;height:19px">'+svg(g,3.2)+'</div>':'')+'</div>'; d.appendChild(document.createTextNode(n)); pr.appendChild(d); });
    const r1=el('div',{fontSize:'11.5px',margin:'0 0 3px'},'On this device: fields cleared '+(REC.g||0)+' · most in a row '+(REC.bw||0)+' · tiles opened '+(REC.op||0)+' · shield saves '+(REC.sv||0)); r1.dataset.gp='ms-rec'; card.appendChild(r1);
    const tb=el('div',{display:'grid',gridTemplateColumns:'1.7fr 1fr 1fr 1fr',gap:'1px 6px',fontSize:'11.5px',margin:'0 0 4px'}); ['Field','Cleared','Fastest','Best score'].forEach(t=>tb.appendChild(el('b',{},t)));
    [[8,'8 by 8, 8 mines (Easy)'],[10,'10 by 10, 14 mines (Normal)'],[12,'12 by 12, 26 mines (Hard)']].forEach(([n,t])=>{ const k=String(n); const cell=(v,key)=>{ const d=el('div',{},v); d.dataset.rec=key+n; tb.appendChild(d); }; tb.appendChild(el('div',{},t)); cell(String(REC.gd[k]||0),'gd'); cell(REC.bt[k]!=null?fmtT(REC.bt[k]):'none yet','bt'); cell(REC.bs[k]!=null?String(REC.bs[k]):'none yet','bs'); }); card.appendChild(tb);
    card.appendChild(el('div',{fontSize:'13px',fontWeight:700,margin:'0 0 3px'},'Flags (earned by clearing fields)'));
    const sr=el('div',{display:'flex',gap:'6px',margin:'0 0 5px'});
    const paintS=()=>{ sr.innerHTML=''; SK.forEach(s=>{ const ok=earned(s), on=skNow().k==s.k; const x=el('button',{flex:'1',fontFamily:A.font,fontSize:'10.5px',fontWeight:700,padding:'4px 2px',borderRadius:'10px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.55});
        x.innerHTML='<div style="width:25px;height:25px;margin:0 auto">'+svg(s.art,3.2)+'</div>';
        x.appendChild(document.createTextNode(s.n)); x.appendChild(el('div',{fontSize:'9.5px',fontWeight:500},ok?(on?'In use':'Use this'):'Clear '+s.need+' fields')); x.dataset.sk=s.k; x.dataset.ok=ok?1:0; x.onclick=e=>{ e.stopPropagation(); x.blur(); if(!ok)return; REC.sk=s.k; recSave(); A.sfx('blip'); paintS(); }; sr.appendChild(x); }); };
    paintS(); card.appendChild(sr);
    const gb=el('button',{display:'block',margin:'0 auto',fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'6px 22px',borderRadius:'999px',border:'2px solid '+INK,background:C.lime,color:C.forest,cursor:'pointer'},'Got it'); gb.dataset.gp='gotit'; gb.onclick=e=>{ e.stopPropagation(); closeHelp(); }; card.appendChild(gb);
    helpEl.appendChild(card); b.appendChild(helpEl); };
  /* keys: this game only */
  const MOVE={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  const kd=e=>{ if(e.ctrlKey||e.metaKey||e.altKey)return; const tg=e.target&&e.target.tagName; if(tg=='INPUT'||tg=='TEXTAREA'||tg=='SELECT')return;
    const k=String(e.key).toLowerCase(), go=(k==' '||k=='enter');
    if(helpEl){ if(k=='escape'||go){ e.preventDefault(); e.stopPropagation(); if(!e.repeat)closeHelp(); } else if(MOVE[k]||k=='f'){ e.preventDefault(); e.stopPropagation(); } return; }
    if(tg=='BUTTON'&&go)return;
    if(st!='play'){ if(go){ e.preventDefault(); if(e.repeat||performance.now()<overT)return; if(ovGo)ovGo(); } return; }
    if(!G||G.dead())return;
    if(MOVE[k]){ e.preventDefault(); let x=cur%G.N, y=cur/G.N|0; x=Math.max(0,Math.min(G.N-1,x+MOVE[k][0])); y=Math.max(0,Math.min(G.N-1,y+MOVE[k][1])); cur=y*G.N+x; kb=true; ring(); return; }
    if(go){ e.preventDefault(); if(e.repeat)return; kb=true; ring(); const f=fmode; fmode=false; G.act(cur); fmode=f&&st=='play'; hudShow(); return; }
    if(k=='f'){ e.preventDefault(); if(e.repeat)return; kb=true; ring(); const f=fmode; fmode=false; G.alt(cur); fmode=f; hudShow(); } };
  window.addEventListener('keydown',kd,true);
  hudShow();
  const intro=()=>{ st='ready'; const n=A.D(8,10,12), m=A.D(8,14,26); screen('MINESWEEPER',['Open every tile that hides no mine.','A number counts the mines touching it.',TOUCH?'Tap to open. Press and hold to plant a flag.':'Click to open. Right-click to plant a flag.',n+' by '+n+' tiles · '+m+' mines'],[['Start',()=>start()]]); };
  const okSave=R=>{ try{ if(!R||!Array.isArray(R.cells))return false; const n=R.N, m=R.M; if(!(Number.isInteger(n)&&n>=4&&n<=20&&Number.isInteger(m)&&m>0&&m<n*n))return false; if(R.cells.length!=n*n)return false;
      let mines=0, op=0; for(const v of R.cells){ if(!Number.isInteger(v)||v<0||v>7)return false; if((v&1)&&(v&2))return false; if(v&1)mines++; if(v&2)op++; } return mines==m&&op>0&&op<n*n-m&&(R.t==null||(typeof R.t=='number'&&R.t>=0)); }catch(e){ return false; } };
  const RS=api.resume&&api.resume.cells?api.resume:null;
  if(RS&&okSave(RS)){ keep=RS; const op=RS.cells.filter(v=>v&2).length; screen('WELCOME BACK',[op+' of '+(RS.N*RS.N-RS.M)+' safe tiles open · '+fmtT(RS.t||0)+' on the clock','Your saved field is waiting.'],[['Resume',()=>start(RS)],['New field',()=>start()]]); }
  else { if(RS){ keep=RS; try{ console.warn('Minesweeper: the saved field could not be read and was left alone'); }catch(e){} } intro(); }
  A._dbg=A._dbg||{}; A._dbg.mines={gp:()=>({st,N:G?G.N:N,M:G?G.M:M,t:G?G.t():0,opened:G?G.opened():0,flags:G?G.flags():0,first:G?G.first():true,dead:G?G.dead():false,shield:G?G.shield():A.U('shield'),bits:G?G.bits():[],marks:G?G.marks():'',nums:G?G.nums():[],clicks:G?G.clicks():0,cur,kb,fmode,help:!!helpEl,screen:!!ov,again:!!againEl,keep:!!keep,rec:JSON.parse(JSON.stringify(REC)),look:skNow().k,recBad}),
    help:openHelp, snap:()=>keep?keep:(snapM&&snapM()), act:i=>G&&G.act(i), alt:(i,l)=>G&&G.alt(i,l), nb:i=>G?G.nb(i):[], lay:l=>G?G.lay(l):false, set:o=>{ if(o.t!=null&&G)G.setT(o.t); if(o.overT!=null)overT=performance.now()+o.overT; if(o.g!=null&&o.g>(REC.g||0)){ REC.g=o.g; recSave(); } hudShow(); }};
  return()=>{ gone=true; clearInterval(iv); clearTimeout(lp); tos.forEach(clearTimeout); window.removeEventListener('keydown',kd,true); if(A._dbg)delete A._dbg.mines; };
}});
})();
