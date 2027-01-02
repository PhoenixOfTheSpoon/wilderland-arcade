(function(){
const A = window.Arcade, C = A.C, el = A.el, {board, btn, splash} = A.ui;

A.register('reaction', { mount(host, api){
  // 39v (Games Polish, lap 1): a drawn lantern scene in a centred wrapper that also holds the How to play card.
  // The rules are the old ones: the same waits, the same decoy chances, five rounds, score = 600 - average ms, snapshot = {times}.
  const wrap=document.createElement('div'); wrap.style.cssText='position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp='rx-wrap'; host.appendChild(wrap);
  const {c,g,w,h}=A.canvas(wrap); c.style.touchAction='none'; c.style.cursor='pointer';
  const INK='#2B2A26', TAU=Math.PI*2, TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0), HB={x:w-140,y:342,w:126,h:30};
  // 41z (Games Polish, lap 2): LANTERN PICK, a second test on the same clearing (three lanterns, press the one that lights up). It has its own records,
  // never calls the arcade score, gives no tickets and is never a saved game. The Reaction Test itself plays by its old rules.
  const MB={x:14,y:342,w:140,h:30}, NEED_P=3, PN=8, PX=[110,240,370];
  // 44c (Games Polish, lap 3): STEADY TEN, a third test (ten rounds on the one lantern, a press under 100 ms is a guess). Own records, no arcade score,
  // no tickets, no Learning question, never a saved game. Plus the Acorn Lamp, the H key and Tab / Enter on the card.
  const TB={x:14,y:306,w:140,h:30}, T_NEED=5, TN=10, T_LAMP=300, STDY=30;
  let tTimes=[], tAvg=0, tSc=0, tNew=false, tSpr=0, stdy=false, kbFoc=false;
  let mode='c', why='early', pTimes=[], pMiss=0, target=1, trick=-1, pAvg=0, pSc=0, pNew=false, helpPage=0;
  const BG={idle:'#015640',done:'#015640',wait:'#B4483C',decoy:'#D9A52B',go:'#3F9B5B',early:'#C96A2B',between:'#3E6FA3'};
  const rr=(q,x,y,W,H,r)=>{ q.beginPath(); if(q.roundRect)q.roundRect(x,y,W,H,r); else q.rect(x,y,W,H); };
  let to, st='idle', t0, times=[];
  const edu=ok=>{try{api.edu&&api.edu(ok);}catch(e){}};
  // records live on this device only (like wl-pong-rec). Counts only go up, times only get shorter.
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-react-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad)return; try{ localStorage.setItem('wl-react-rec',JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, dnR=(k,v)=>{ v=Math.max(1,Math.floor(v)); if(!rn(k)||v<rn(k))REC[k]=v; }, inc=k=>{ REC[k]=rn(k)+1; };
  // 45s (Games Polish, lap 4): MEDALS for Lantern Pick and Steady Ten, read from the best scores players already have (pb, tb): nothing new is stored.
  // A gold medal in either one opens the Crown lantern. The Reaction Test itself has no medal and plays by its old rules.
  const PMED=[200,260,310], TMED=[250,300,340], MEDN=['','Bronze','Silver','Gold'], MEDC=['','#C08552','#AEB4BA','#E0B84A'];
  const medOf=(v,L)=>v>=L[2]?3:v>=L[1]?2:v>=L[0]?1:0, medP=()=>medOf(rn('pb'),PMED), medT=()=>medOf(rn('tb'),TMED), crownOpen=()=>medP()>=3||medT()>=3;
  const medLine=(m,L)=>m>=3?'Gold medal.':m>0?MEDN[m]+' medal. '+MEDN[m+1]+' at '+L[m]+'.':'Next: Bronze medal at '+L[0]+'.';
  const endLine=(m,L,best)=>newMed?'New: '+MEDN[newMed]+' medal!'+(newMed<3?' '+MEDN[newMed+1]+' at '+L[newMed]+'.':''):(best?'Your best: '+best+'. ':'')+medLine(m,L);
  const pace=(sc,L)=>{ const m=medOf(sc,L); return m?' ('+MEDN[m].toLowerCase()+' pace)':''; };
  const avgOf=a=>Math.round(a.reduce((x,y)=>x+y)/a.length);
  let newMed=0;
  // 47o (Games Polish, lap 5): SIX MEDALS read from the records players already have (old bests count at once, nothing is announced for them), a Medals page
  // in the card, the Owl on the right pine for 6 medal points (its switch is the one new record field, ow), and End this test between rounds of the side tests.
  // The Reaction Test's rules, score and snapshot and the side tests' rules, scores and old medals are unchanged.
  const MDS=[{k:'ba',n:'Quick Average',d:'Best Reaction Test average',L:[320,270,230],lo:1,u:' ms'},{k:'g',n:'Regular',d:'Reaction Tests finished',L:[5,20,50]},{k:'pb',n:'Lantern Pick',d:'Best Lantern Pick score',L:PMED,old:1},{k:'tb',n:'Steady Ten',d:'Best Steady Ten score',L:TMED,old:1},{k:'ts',n:'Steady Hand',d:'Smallest Steady Ten spread',L:[120,80,50],lo:1,u:' ms'},{k:'sg',n:'Side Tests',d:'Lantern Pick and Steady Ten games finished',L:[3,10,25]}];
  const mdV=e=>e.k=='sg'?rn('pg')+rn('tg'):rn(e.k), mdOf=e=>{ const v=mdV(e); return !v?0:e.lo?(v<=e.L[2]?3:v<=e.L[1]?2:v<=e.L[0]?1:0):medOf(v,e.L); }, mpts=()=>MDS.reduce((x,e)=>x+mdOf(e),0);
  const OW_NEED=6, owOpen=()=>mpts()>=OW_NEED, owNow=()=>owOpen()&&REC.ow!==0;
  let md0={}, pts0=0, newMds=[], newsLine='', owNew=false, gaveUp=false;
  const mdFill=()=>{ MDS.forEach(e=>{ md0[e.k]=mdOf(e); }); pts0=mpts(); }; mdFill();
  const noNews=()=>{ newMds=[]; newsLine=''; owNew=false; olNew=false; gaveUp=false; };
  const medNews=()=>{ const got=[]; MDS.forEach(e=>{ const m=mdOf(e); if(m>md0[e.k]){ if(!e.old)got.push(e.n+', '+MEDN[m].toLowerCase()); md0[e.k]=m; } }); const pt=mpts(), ow=pts0<OW_NEED&&pt>=OW_NEED, ol=pts0<OL_NEED&&pt>=OL_NEED; pts0=pt; newMds=got; owNew=ow; olNew=ol; if(ol)REC.ol=1;
    newsLine=got.length?(got.length>1?'New medals: '+got.join(' and ')+'!':'New medal: '+got[0]+'!'):''; if(ow||ol){ const wh=ow&&ol?'The Owl and the Owlet are here!':ow?'The Owl is here!':'The Owlet is here!'; newsLine=newsLine?newsLine.replace(/!$/,'. '+wh):(ol?OL_NEED:OW_NEED)+' medal points: '+wh.charAt(0).toLowerCase()+wh.slice(1); }
    if(got.length||ow||ol){ pop(w/2,270,got.length?'NEW MEDAL':ol?'THE OWLET IS HERE':'THE OWL IS HERE','#F6E3A1'); if(ol&&got.length)pop(w/2,298,'THE OWLET IS HERE','#F6E3A1'); A.tone(988,.09,'triangle',.06,.36); A.tone(1319,.14,'triangle',.06,.45); } };
  // 50d (Games Polish, lap 6): the OWLET on the left pine for 12 medal points (its switch is the one new record field, ol; it comes on by itself only when the
  // twelfth point is earned in play), and End this test asks twice (sureT: 3 s, then the question is forgotten). Every rule and score is as before.
  const OL_NEED=12, olOpen=()=>mpts()>=OL_NEED, olNow=()=>olOpen()&&REC.ol===1;
  let olNew=false, sureT=0, hopT=0;
  const fit5=(a,i)=>{ a=a.filter(Boolean); if(a.length>5)a.splice(i,1); return a; };
  const canGive=()=>mode!='c'&&(st=='between'||st=='early')&&!helpOpen, gbR=()=>({x:14,y:mode=='p'?381:342,w:sureT>0?182:140,h:30});
  const XB={x:w-140,y:306,w:126,h:30}, canXB=()=>canHelp()&&mode!='p';   // the Medals pill above How to play (Lantern Pick has no room for it: its card has the tab)
  const SK=[{k:'plain',n:'Camp Lantern',need:0},{k:'jar',n:'Firefly Jar',need:200},{k:'pine',n:'Pine Lamp',need:300},{k:'gold',n:'Gold Star',need:380},{k:'moon',n:'Moon Lamp',need:250,m:1},{k:'acorn',n:'Acorn Lamp',need:T_LAMP,m:2},{k:'crown',n:'Crown',need:0,c:1}];   // lanterns, earned by best score (m: by the best Lantern Pick score)
  const has=s=>s.c?crownOpen():rn(s.m==2?'tb':s.m?'pb':'bs')>=s.need, pOpen=()=>rn('g')>=NEED_P, tOpen=()=>rn('g')>=T_NEED;
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&has(s)?s.k:'plain'; };
  let t=0, overT=0, shT=0, parts=[], pops=[], lr=null, lastT=0, wasBest=false, avgT=0, scT=0, newSk='', resumed=false, fresh=false, badSnap=null, helpOpen=false, helpEl=null, forceGo=null;
  const burst=(x,y,n,sp,cols)=>{ if(A.lowFx)return; for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=sp*(.35+Math.random()*.65); parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:.4+Math.random()*.35,col:cols[i%cols.length],sz:2.5+Math.random()*2.5}); } if(parts.length>80)parts.splice(0,parts.length-80); };
  const pop=(x,y,txt,col)=>{ pops.push({x,y,txt,col,life:1.1}); if(pops.length>4)pops.shift(); };
  const rate=ms=>ms<200?'Lightning!':ms<260?'Quick!':ms<340?'Good':ms<450?'Steady':'Keep going';
  const tap=TOUCH?'Tap':'Click or press Space';
  // ---- drawing ----
  // lit: 0 dark, 1 a small flame, 2 gold (the trick), 3 bright with rays
  const lantern=(q,x,y,s,look,lit,tt)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK;
    const F=look=='jar'?'#8A5A35':look=='pine'?'#3F7A55':look=='gold'?'#E2B84A':look=='moon'?'#5E7391':look=='acorn'?'#A8743F':look=='crown'?'#8E3B32':'#6B5F55', F2=look=='jar'?'#6E4526':look=='pine'?'#2E5C40':look=='gold'?'#B98F2E':look=='moon'?'#445670':look=='acorn'?'#7A5230':look=='crown'?'#6B2A24':'#4E453E';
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
    if(look=='moon'){ q.beginPath(); q.arc(0,-114.5,7,.25*Math.PI,1.75*Math.PI); q.quadraticCurveTo(-3.5,-114.5,7*Math.cos(.25*Math.PI),-114.5+7*Math.sin(.25*Math.PI)); q.closePath(); q.fillStyle='#FBF7EE'; q.fill(); q.lineWidth=1.8; q.stroke(); }
    if(look=='acorn'){ q.lineWidth=1.8; q.beginPath(); q.ellipse(0,-111.5,4.6,5.6,0,0,TAU); q.fillStyle='#FBF7EE'; q.fill(); q.stroke(); q.beginPath(); q.arc(0,-114,6.2,Math.PI,0); q.closePath(); q.fillStyle='#5A3B22'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(0,-120.2); q.lineTo(0,-122); q.stroke(); }
    if(look=='crown'){ q.lineWidth=1.8; q.beginPath(); [[-9,-108.5],[-9,-119],[-4.5,-114],[0,-121.5],[4.5,-114],[9,-119],[9,-108.5]].forEach(v=>q.lineTo(v[0],v[1])); q.closePath(); q.fillStyle='#E2B84A'; q.fill(); q.stroke(); }
    q.restore(); };
  // a drawn medal: two red ribbon tails and a disc with a star; tier 0 is a dashed ring for an empty place
  const medalAt=(q,x,y,r,tier)=>{ q.save(); q.lineJoin='round'; q.strokeStyle=INK; q.lineWidth=Math.max(1.3,r*.17);
    if(!tier){ q.globalAlpha*=.55; q.setLineDash([r*.42,r*.36]); q.beginPath(); q.arc(x,y+r*.15,r*.75,0,TAU); q.stroke(); q.restore(); return; }
    q.fillStyle='#C8553D'; for(const d of [-1,1]){ q.beginPath(); q.moveTo(x+d*r*.85,y-r*1.45); q.lineTo(x+d*r*.25,y-r*1.45); q.lineTo(x-d*r*.15,y-r*.35); q.lineTo(x+d*r*.45,y-r*.35); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle=MEDC[tier]; q.beginPath(); q.arc(x,y+r*.15,r*.75,0,TAU); q.fill(); q.stroke(); q.fillStyle='#FBF7EE'; q.lineWidth=Math.max(1,r*.1); q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, k=i%2?r*.19:r*.42; q.lineTo(x+Math.cos(a)*k,y+r*.15+Math.sin(a)*k); } q.closePath(); q.fill(); q.stroke(); q.restore(); };
  const starAt=(x,y,r)=>{ g.beginPath(); for(let i=0;i<8;i++){ const a=i*TAU/8-Math.PI/2, k=i%2?r*.4:r; g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k); } g.closePath(); g.fillStyle='#FBF2C0'; g.fill(); g.lineWidth=2; g.strokeStyle=INK; g.stroke(); };
  // the Owl (47o): eyes 0 shut (it sleeps through the wait and the gold trick), 1 open, 2 wide (green)
  const owlAt=(q,x,y,s,eyes,tt)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=2.5;
    q.fillStyle='#8A5A35'; for(const d of [-1,1]){ q.beginPath(); q.moveTo(d*3,-31); q.lineTo(d*(eyes==2?12.5:11.5),eyes==2?-39.5:-37); q.lineTo(d*12,-26); q.closePath(); q.fill(); q.stroke(); }
    q.beginPath(); q.ellipse(0,-17,13,16.5,0,0,TAU); q.fill(); q.stroke();
    q.lineWidth=1.8; q.beginPath(); q.ellipse(0,-10.5,7.5,9,0,0,TAU); q.fillStyle='#C9A06A'; q.fill(); q.stroke();
    q.beginPath(); q.moveTo(-3,-9); q.lineTo(0,-7); q.lineTo(3,-9); q.moveTo(-3,-4.5); q.lineTo(0,-2.5); q.lineTo(3,-4.5); q.lineWidth=1.4; q.stroke();
    const shut=eyes==0||(eyes==1&&!A.lowFx&&(tt%4.2)<.13);
    for(const d of [-1,1]){ if(shut){ q.lineWidth=2; q.beginPath(); q.arc(d*5.6,-24.5,3.6,.15*Math.PI,.85*Math.PI); q.stroke(); }
      else { const r=eyes==2?5.6:4.4; q.lineWidth=1.8; q.beginPath(); q.arc(d*5.6,-23.5,r,0,TAU); q.fillStyle=eyes==2?'#F6E3A1':'#FBF7EE'; q.fill(); q.stroke(); q.beginPath(); q.arc(d*5.6,-23.5,eyes==2?2.6:1.9,0,TAU); q.fillStyle=INK; q.fill(); } }
    q.lineWidth=1.5; q.beginPath(); q.moveTo(-2.4,-19.5); q.lineTo(2.4,-19.5); q.lineTo(0,-15); q.closePath(); q.fillStyle='#E2B84A'; q.fill(); q.stroke();
    q.lineWidth=2.2; q.beginPath(); q.moveTo(-5,-1.5); q.lineTo(-5,1.5); q.moveTo(5,-1.5); q.lineTo(5,1.5); q.stroke(); q.restore(); };
  // the Owlet (50d): a small grey-buff owl chick with no ear tufts and big eyes; eyes as the Owl's (0 shut, 1 open, 2 wide)
  const owletAt=(q,x,y,s,eyes,tt)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=2.8;
    q.beginPath(); q.moveTo(-3,-32); q.lineTo(-5,-38); q.moveTo(0,-33); q.lineTo(0,-40); q.moveTo(3,-32); q.lineTo(5.5,-37.5); q.stroke();
    q.fillStyle='#B9A58C'; q.beginPath(); q.ellipse(0,-17,14.5,16.5,0,0,TAU); q.fill(); q.stroke();
    q.lineWidth=2; q.beginPath(); q.ellipse(0,-9.5,8.5,8,0,0,TAU); q.fillStyle='#EFE3C8'; q.fill(); q.stroke();
    q.lineWidth=1.5; q.beginPath(); q.moveTo(-3.5,-9); q.lineTo(-1.5,-7); q.moveTo(1.5,-7); q.lineTo(3.5,-9); q.moveTo(-1,-4.5); q.lineTo(1,-4.5); q.stroke();
    const shut=eyes==0||(eyes==1&&!A.lowFx&&((tt+1.7)%3.6)<.13);
    for(const d of [-1,1]){ if(shut){ q.lineWidth=2.2; q.beginPath(); q.arc(d*6,-23.5,4.2,.15*Math.PI,.85*Math.PI); q.stroke(); }
      else { const r=eyes==2?6.6:5.6; q.lineWidth=2; q.beginPath(); q.arc(d*6,-22.5,r,0,TAU); q.fillStyle=eyes==2?'#F6E3A1':'#FBF7EE'; q.fill(); q.stroke(); q.beginPath(); q.arc(d*6,-22.5,eyes==2?3.1:2.5,0,TAU); q.fillStyle=INK; q.fill(); } }
    q.lineWidth=1.6; q.beginPath(); q.moveTo(-2.2,-17.5); q.lineTo(2.2,-17.5); q.lineTo(0,-13.5); q.closePath(); q.fillStyle='#E2B84A'; q.fill(); q.stroke();
    q.lineWidth=2.4; q.beginPath(); q.moveTo(-5,-1.5); q.lineTo(-5,1.5); q.moveTo(5,-1.5); q.lineTo(5,1.5); q.stroke(); q.restore(); };
  const stump=(x,y,s)=>{ g.save(); g.translate(x,y); g.scale(s,s); g.strokeStyle=INK; g.lineWidth=3; rr(g,-44,0,88,42,8); g.fillStyle='#8A5A35'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(0,4,44,11,0,0,TAU); g.fillStyle='#C9A06A'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(0,4,24,5.5,0,0,TAU); g.lineWidth=1.8; g.stroke(); g.restore(); };
  const lockAt=(q,x,y,s)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.lineJoin='round'; q.strokeStyle=INK; q.lineWidth=2.6; q.beginPath(); q.arc(0,-4,5.5,Math.PI,0); q.lineTo(5.5,0); q.moveTo(-5.5,-4); q.lineTo(-5.5,0); q.stroke(); rr(q,-8.5,-1,17,13,3); q.fillStyle='#E2B84A'; q.fill(); q.stroke(); q.beginPath(); q.arc(0,5.5,1.8,0,TAU); q.fillStyle=INK; q.fill(); q.restore(); };
  const pine=(x,by,s)=>{ g.save(); g.translate(x,by); g.scale(s,s); g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=3/s; g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(-6,-22,12,22); g.strokeRect(-6,-22,12,22);
    [[-20,46,34],[-52,38,36],[-82,30,36]].forEach(v=>{ g.beginPath(); g.moveTo(-v[1],v[0]); g.lineTo(0,v[0]-v[2]-10); g.lineTo(v[1],v[0]); g.closePath(); g.fillStyle='rgba(0,0,0,.24)'; g.fill(); g.stroke(); }); g.restore(); };
  const txt=(s,x,y,px,wt,col,mw)=>{ s=String(s); g.font=wt+' '+px+'px '+A.font; if(mw){ const k=g.measureText(s).width; if(k>mw){ px=Math.max(11,Math.floor(px*mw/k)); g.font=wt+' '+px+'px '+A.font; } } g.textAlign='center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=Math.max(3,px/6.5); g.strokeText(s,x,y); g.fillStyle=col; A.FT(g,s,x,y); };
  const canHelp=()=>st=='idle'||st=='done'||(st=='between'&&resumed);
  const canMB=()=>st=='idle'||st=='done';
  const oops=()=>why=='wrong'?['WRONG LANTERN',['That costs 20 points',tap+' to try this round again']]:why=='guess'?['THAT WAS A GUESS',['Nobody can see it that fast. It does not count',tap+' to try this round again']]:why=='away'?['ROUND STOPPED',['You looked away, so this round does not count',tap+' to try this round again']]:['TOO EARLY',[tap+' to try this round again']];
  const viewP=()=>{ const n=pTimes.length, rd='Round '+(n+1)+' of '+PN;
    if(st=='idle')return ['LANTERN PICK',['Three lanterns. One lights up green',TOUCH?'Tap that lantern as fast as you can':'Click it, or press 1, 2 or 3 for it',PN+' rounds. A wrong lantern costs 20 points',medLine(medP(),PMED),tap+' to start']];
    if(st=='wait')return ['WAIT FOR GREEN',[rd]];
    if(st=='decoy')return ['NOT YET',['Gold is a trick. Hold still.']];
    if(st=='go')return [TOUCH?'TAP IT!':'PICK IT!',[]];
    if(st=='early')return oops();
    if(st=='between'){ const a=avgOf(pTimes); return [lastT+' ms',['Next: '+rd.toLowerCase(),'Average so far: '+a+' ms'+pace(700-a-20*pMiss,PMED),tap+' for the next round']]; }
    return [pAvg+' ms average',fit5(['Score '+pSc+(pMiss?' ('+pMiss+' wrong: minus '+pMiss*20+')':'')+(pNew?' - a new best!':''),'Fastest round: '+Math.min.apply(null,pTimes)+' ms',endLine(medP(),PMED,rn('pb')),newSk?'New lantern: '+newSk+'!':'',newsLine,tap+' to play again'],1)]; };
  const viewT=()=>{ const n=tTimes.length, rd='Round '+(n+1)+' of '+TN;
    if(st=='idle')return ['STEADY TEN',['Ten rounds on one lantern. Stay quick every time','A press under 100 ms is a guess and does not count','Score: 600 minus your average. '+medLine(medT(),TMED),tap+' to start']];
    if(st=='wait')return ['WAIT FOR GREEN',[rd]];
    if(st=='decoy')return ['NOT YET',['Gold is a trick. Hold still.']];
    if(st=='go')return [TOUCH?'TAP!':'CLICK!',[]];
    if(st=='early')return oops();
    if(st=='between'){ const a=avgOf(tTimes); return [lastT+' ms',[rate(lastT)+(stdy?' And steady!':''),'Next: '+rd.toLowerCase(),'Average so far: '+a+' ms'+pace(600-a,TMED),tap+' for the next round']]; }
    return [tAvg+' ms average',fit5(['Score '+tSc+(tNew?' - a new best!':''),'Fastest '+Math.min.apply(null,tTimes)+' ms, slowest '+Math.max.apply(null,tTimes)+' ms (spread '+tSpr+')',endLine(medT(),TMED,rn('tb')),newSk?'New lantern: '+newSk+'!':'',newsLine,tap+' to play again'],1)]; };
  const view=()=>{ if(mode=='p')return viewP(); if(mode=='t')return viewT(); const n=times.length, rd='Round '+(n+1)+' of 5';
    if(st=='idle')return ['REACTION TEST',['Red means wait','When the lantern lights up green: '+(TOUCH?'tap!':'click!'),'Five rounds. A faster average scores more',tap+' to start']];
    if(st=='wait')return lr?[lr.q,[rd,'Press only when the RIGHT answer shows']]:['WAIT FOR GREEN',[rd]];
    if(st=='decoy')return lr?[lr.v,['Not this one']]:['NOT YET',['Gold is a trick. Hold still.']];
    if(st=='go')return lr?[lr.a,[TOUCH?'TAP!':'CLICK!']]:[TOUCH?'TAP!':'CLICK!',[]];
    if(st=='early')return oops();
    if(st=='between')return resumed?['SAVED TEST',[n+' of 5 rounds done',tap+' to continue']]:[lastT+' ms',[rate(lastT)+(wasBest?' Your fastest round yet!':''),'Next: '+rd.toLowerCase(),tap+' for the next round']];
    return [avgT+' ms average',fit5(['Score '+scT+' - '+rate(avgT),'Fastest round: '+Math.min.apply(null,times)+' ms',rn('ba')?'Your best average: '+rn('ba')+' ms':'',newSk?'New lantern: '+newSk+'!':'',newsLine,tap+' to play again'],2)]; };
  const draw=()=>{ const lo=!!A.lowFx, sk=skNow(), P=mode=='p', T=mode=='t', GY=P?362:388; g.save(); if(shT>0&&!lo)g.translate((Math.random()-.5)*8*shT/.25,(Math.random()-.5)*8*shT/.25);
    g.fillStyle=(T&&(st=='idle'||st=='done'))?'#2D4F63':(BG[st]||BG.idle); g.fillRect(-10,-10,w+20,h+20);
    const OW=owNow(); if(T)[[34,32,7],[448,30,6],[30,236,5],[452,214,6],[404,268,4],[84,272,4]].forEach((v,i)=>(OW&&i==4)||starAt(v[0],v[1],v[2]*(lo?1:1+.18*Math.sin(t*2.4+i*1.9))));
    if(st=='go'){ g.fillStyle='rgba(255,255,255,.2)'; g.beginPath(); if(P)g.arc(PX[target],283,80,0,TAU); else g.arc(w/2,286,118,0,TAU); g.fill(); }
    g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(-10,GY,w+20,h); g.strokeStyle=INK; g.lineWidth=3; g.beginPath(); g.moveTo(-10,GY); g.lineTo(w+10,GY); g.stroke();
    pine(62,GY+4,1.15); pine(424,GY+4,.95); pine(120,GY+2,.6); pine(372,GY+2,.55);
    if(OW)owlAt(g,424,GY-110,1,st=='go'?2:(st=='wait'||st=='decoy'||st=='early')?0:1,t);
    if(olNow())owletAt(g,62,GY-136-((hopT>0&&!lo)?Math.sin(Math.PI*(1-hopT/.4))*7:0),.7,st=='go'?2:(st=='wait'||st=='decoy'||st=='early')?0:1,t);
    // stump and lantern
    if(!P){ stump(240,352,1); g.lineWidth=3; lantern(g,240,352,1.08,sk,st=='go'?3:st=='decoy'?2:(st=='wait'||st=='early')?0:1,t); }
    else for(let i=0;i<3;i++){ stump(PX[i],330,.74); g.lineWidth=3; lantern(g,PX[i],330,.74,sk,st=='go'?(i==target?3:0):st=='decoy'?(i==trick?2:0):(st=='wait'||st=='early')?0:1,t+i*1.3);
      if(!TOUCH){ g.font='800 13px '+A.font; g.textAlign='center'; g.fillStyle='#FBF7EE'; g.fillText(String(i+1),PX[i],353); } }
    // the five rounds
    const TS=P?pTimes:T?tTimes:times, NP=P?PN:T?TN:5, fast=((P||T)&&st=='done'&&TS.length)?TS.indexOf(Math.min.apply(null,TS)):-1, cur=(st=='wait'||st=='decoy'||st=='go'||st=='early')?TS.length:-1;
    for(let i=0;i<NP;i++){ const x=P?14+i*57:T?10+i*46.4:22+i*89, pw=P?52:T?42:80, done=i<TS.length; rr(g,x,420,pw,32,10); g.fillStyle=i==fast?'#F6E3A1':done?'#FBF7EE':'rgba(0,0,0,.22)'; g.fill(); g.lineWidth=i==cur?4:2.5; g.strokeStyle=i==cur?'#FBF2C0':INK; g.stroke(); g.textAlign='center';
      if(done){ g.fillStyle='#015640'; g.font='800 '+(T?12:P?13:14)+'px '+A.font; g.fillText((P||T)?String(TS[i]):TS[i]+' ms',x+pw/2,441,pw-6); } else { g.fillStyle='rgba(255,255,255,.75)'; g.font='700 13px '+A.font; g.fillText(String(i+1),x+pw/2,441); } }
    if((P||T)&&(st=='idle'||st=='done')){ const m=P?medP():medT(); if(m)medalAt(g,w/2,30,13,m); }
    const v=view(); txt(v[0],w/2,84,v[0].length>16?32:40,'800',st=='done'?'#F6E3A1':'#fff',444); v[1].forEach((s2,i)=>txt(s2,w/2,113+i*21,15,'700','#fff',452));
    for(const p of parts){ g.globalAlpha=Math.min(1,p.life/.25); g.fillStyle=p.col; g.strokeStyle=INK; g.lineWidth=1.5; g.beginPath(); g.arc(p.x,p.y,p.sz,0,TAU); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const q of pops){ g.globalAlpha=Math.min(1,q.life/.3); const yy=q.y-(1.1-q.life)*26; txt(q.txt,q.x,yy,16,'800',q.col); } g.globalAlpha=1;
    if(canHelp()){ g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,HB.x,HB.y,HB.w,HB.h,15); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 14px '+A.font; g.textAlign='center'; g.fillText('How to play',HB.x+HB.w/2,HB.y+20); }
    if(canXB()){ const pt=mpts(); g.fillStyle='#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,XB.x,XB.y,XB.w,XB.h,15); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 13px '+A.font; g.textAlign='center'; g.fillText('Medals '+pt+'/'+MDS.length*3,XB.x+76,XB.y+20,88); medalAt(g,XB.x+17,XB.y+15,9,pt>=12?3:pt>=6?2:pt?1:0); }
    if(canMB()){ const lk=!P&&!pOpen(); g.fillStyle=lk?'#DDD8C4':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=3; rr(g,MB.x,MB.y,MB.w,MB.h,15); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 14px '+A.font; g.textAlign='center'; { const md=P?0:medP(); g.fillText(P?'Reaction Test':'Lantern Pick',MB.x+MB.w/2+(lk?9:md?-8:0),MB.y+20); if(lk)lockAt(g,MB.x+20,MB.y+12,1); if(md)medalAt(g,MB.x+MB.w-18,MB.y+15,9,md); }
      const lk2=!T&&!tOpen(); g.fillStyle=lk2?'#DDD8C4':'#F6E3A1'; g.strokeStyle=INK; g.lineWidth=3; rr(g,TB.x,TB.y,TB.w,TB.h,15); g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='700 14px '+A.font; g.textAlign='center'; { const md=T?0:medT(); g.fillText(T?'Reaction Test':'Steady Ten',TB.x+TB.w/2+(lk2?9:md?-8:0),TB.y+20); if(lk2)lockAt(g,TB.x+20,TB.y+12,1); if(md)medalAt(g,TB.x+TB.w-18,TB.y+15,9,md); } }
    if(canGive()){ const R=gbR(); const sr=sureT>0; g.fillStyle=sr?'#C8553D':'#FBF7EE'; g.strokeStyle=INK; g.lineWidth=3; rr(g,R.x,R.y,R.w,R.h,15); g.fill(); g.stroke(); g.fillStyle=sr?'#fff':'#015640'; g.font='700 14px '+A.font; g.textAlign='center'; g.fillText(sr?(TOUCH?'Sure? Tap again':'Sure? Press G again'):'End this test',R.x+R.w/2,R.y+20); }
    g.restore(); g.strokeStyle=INK; g.lineWidth=5; rr(g,1.5,1.5,w-3,h-3,11); g.stroke(); };
  // ---- How to play card ----
  const liv=e2=>{ e2.dataset.live='1'; e2.style.outline='none'; e2.addEventListener('focus',()=>{ if(kbFoc){ e2.style.outline='3px solid #C8553D'; e2.style.outlineOffset='1px'; } }); e2.addEventListener('blur',()=>{ e2.style.outline='none'; }); return e2; };
  const closeHelp=()=>{ helpOpen=false; kbFoc=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const reopen=(pg,sel)=>{ const kf=kbFoc; closeHelp(); openHelp(pg); kbFoc=kf; if(kf&&sel&&helpEl){ const e2=helpEl.querySelector(sel); if(e2)e2.focus(); } };
  const openHelp=pg=>{ if(helpOpen||!canHelp())return; helpOpen=true; sureT=0; helpPage=pg==3?3:pg==2?2:pg?1:0; const mk=(tag,css,tx)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(tx!=null)e.textContent=tx; return e; };
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='rx-card';
    const card=mk('div','background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:11px 14px;width:452px;max-height:464px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>{ kbFoc=false; e.stopPropagation(); }; helpEl.onclick=closeHelp;
    const line=(hd,tx)=>{ const d=mk('div','font-size:13px;line-height:1.3;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const tabs=mk('div','display:flex;gap:6px;margin:0 0 6px');
    ['How to play','Lantern Pick','Steady Ten','Medals'].forEach((n,i)=>{ const on=i==helpPage, tb=mk('button','flex:1;border:'+(on?'3px':'1.5px')+' solid '+INK+';border-radius:10px;padding:3px 1px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;color:#015640;background:'+(on?'#F6E3A1':'#EDE9D8'),n); tb.dataset.tab=String(i); tb.dataset.on=on?'1':'0'; tb.onclick=e=>{ e.stopPropagation(); if(on)return; reopen(i,'[data-tab="'+i+'"]'); }; tabs.appendChild(liv(tb)); });
    card.appendChild(tabs);
    const medRow=(L,have,id)=>{ const r=mk('div','display:flex;align-items:center;gap:6px;margin:5px 0 0;font-size:11px;line-height:1.15'); r.dataset.gp=id; r.dataset.medal=String(have); r.appendChild(mk('b','font-size:13px','Medals'));
      [1,2,3].forEach(tr=>{ const got=have>=tr, it=mk('div','display:flex;align-items:center;gap:2px;font-weight:700;white-space:nowrap;opacity:'+(got?1:.7)); it.dataset.tier=String(tr); it.dataset.got=got?'1':'0'; const cv=document.createElement('canvas'), d=window.devicePixelRatio||1; cv.width=22*d; cv.height=26*d; cv.style.cssText='width:22px;height:26px;display:block'; const q=cv.getContext('2d'); q.scale(d,d); medalAt(q,11,14,8.5,got?tr:0); it.append(cv,mk('span','',MEDN[tr]+' '+L[tr-1])); r.appendChild(it); });
      r.appendChild(mk('span','margin-left:auto;font-size:10.5px;white-space:nowrap','Gold: the Crown')); card.appendChild(r); };
    const cell=(r,key)=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:3px 2px;text-align:center'); const v=mk('div','font-size:14px;font-weight:700',String(r[1])); v.dataset[key]='1'; d.append(v,mk('div','font-size:10px;line-height:1.15',r[0])); return d; };
    if(helpPage==0){
    line('Wait, then go!','Red and a dark lantern mean wait. The moment the screen turns green and the lantern lights up, '+(TOUCH?'tap anywhere.':'click anywhere or press Space.'));
    line('Too early.','A press before green costs nothing, but that round starts again. Gold is a trick (Normal and Hard): hold still.');
    line('Score.','Five rounds. Your score is 600 minus your average time in milliseconds (ms): a 250 ms average scores 350.');
    line('Learning on.','A question shows while you wait. Press only when the right answer shows on green.');
    line('Keys.','H opens this card and Tab walks it. Enter presses the ring.');
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:6px 0 3px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:4px');
    [['Best average',rn('ba')?rn('ba')+' ms':'-'],['Fastest round',rn('bf')?rn('bf')+' ms':'-'],['Best score',rn('bs')],['Tests done',rn('g')],['Too early',rn('e')]].forEach(r=>grid.appendChild(cell(r,'rec')));
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:6px 0 3px','Your lantern (better best scores earn more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(7,1fr);gap:3px'), cur=skNow(); row.dataset.gp='rx-sks';
    SK.forEach(s=>{ const open=has(s), bt=mk('button','border:'+(cur==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur==s.k?'#F6E3A1':'#EDE9D8')+';padding:4px 0;min-width:0;font-family:'+A.font+';font-weight:700;font-size:10px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const cv=document.createElement('canvas'), d=window.devicePixelRatio||1; cv.width=44*d; cv.height=46*d; cv.style.cssText='width:44px;height:46px;display:block;margin:0 auto'; const q=cv.getContext('2d'); q.scale(d,d); lantern(q,22,44.5,.3,s.k,open?1:0,0);
      bt.append(cv,mk('div','white-space:nowrap;font-size:8.5px;letter-spacing:-.35px',s.n),mk('div','font-weight:500;font-size:9.5px;white-space:nowrap;letter-spacing:-.2px',open?(cur==s.k?'On':'Pick'):(s.c?'Gold medal':s.m==2?'Ten '+s.need:s.m?'Pick '+s.need:'Score '+s.need))); bt.onclick=e=>{ e.stopPropagation(); if(!open)return; REC.pk=s.k; saveRec(); reopen(0,'[data-sk="'+s.k+'"]'); }; if(open)liv(bt); row.appendChild(bt); });
    card.appendChild(row);
    } else if(helpPage==1){
    line('Three lanterns.','After a wait one of them lights up green: '+(TOUCH?'tap that lantern.':'click it, or press 1, 2 or 3 (or Left, Down, Right).'));
    line('Mistakes.','Before green: the round starts again. The wrong lantern costs 20 points. Under 100 ms is a lucky guess and does not count.');
    line('Score.',PN+' rounds: 700 minus your average ms, minus 20 per wrong lantern. 250 or more earns the Moon Lamp. Its records are its own: no arcade points, no tickets, never a saved game.');
    const pg=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:6px 0 0'); pg.dataset.gp='rx-prec';
    [['Best score',rn('pb')],['Best average',rn('pa')?rn('pa')+' ms':'-'],['Games done',rn('pg')],['Wrong lanterns',rn('pw')]].forEach(r=>pg.appendChild(cell(r,'prec')));
    card.appendChild(pg); medRow(PMED,medP(),'rx-pmed');
    card.appendChild(mk('div','font-size:13px;font-weight:700;margin:7px 0 4px','Your last Reaction Tests (a taller bar is a faster average)'));
    { const Hs=hist(), cv=document.createElement('canvas'), d=window.devicePixelRatio||1, CW=418, CH=62; cv.width=CW*d; cv.height=CH*d; cv.style.cssText='width:'+CW+'px;height:'+CH+'px;display:block;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;box-sizing:border-box'; cv.dataset.gp='rx-chart'; cv.dataset.n=String(Hs.length);
      const q=cv.getContext('2d'); q.scale(d,d); q.textAlign='center'; q.fillStyle='#015640';
      if(!Hs.length){ q.font='700 12px '+A.font; q.fillText('Finish a Reaction Test and it shows up here',CW/2,CH/2+4); }
      else { q.strokeStyle=INK; q.lineWidth=1.5; q.beginPath(); q.moveTo(8,46.5); q.lineTo(CW-8,46.5); q.stroke(); Hs.forEach((ms,i)=>{ const x=12+i*40, bh=5+Math.max(0,Math.min(1,(600-ms)/450))*33; q.fillStyle=i==Hs.length-1?'#E2B84A':'#3F9B5B'; rr(q,x,46-bh,32,bh,3); q.fill(); q.lineWidth=2; q.stroke(); q.fillStyle='#015640'; q.font='700 10px '+A.font; q.fillText(String(ms),x+16,58); }); }
      card.appendChild(cv); }
    const open=pOpen(), can=open&&canMB(), left=NEED_P-rn('g');
    card.appendChild(Object.assign(mk('div','font-size:12px;line-height:1.3;margin:6px 0 0;text-align:center',open?(can?'':'Finish your saved test first.'):'Locked. Finish '+left+' more Reaction Test'+(left==1?'':'s')+' to open it ('+rn('g')+' of '+NEED_P+' done).'),{}));
    card.lastChild.dataset.gp='rx-plock';
    const gb=mk('button','display:block;margin:6px auto 0;border:2px solid '+INK+';border-radius:999px;padding:6px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;background:#F6E3A1;color:#015640;cursor:'+(can?'pointer':'default')+';opacity:'+(can?1:.5),mode=='p'?'Back to the Reaction Test':'Play Lantern Pick'); gb.dataset.gp='rx-pgo'; gb.dataset.open=can?'1':'0';
    gb.onclick=e=>{ e.stopPropagation(); if(!can)return; closeHelp(); swap(mode=='p'?'c':'p'); }; if(can)liv(gb); card.appendChild(gb);
    } else if(helpPage==3){
    const bx=mk('div','display:grid;gap:3px'); bx.dataset.gp='rx-meds';
    MDS.forEach(e=>{ const m=mdOf(e), v=mdV(e), r=mk('div','display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 6px;font-size:11px;line-height:1.15'); r.dataset.md=e.k; r.dataset.m=String(m); r.dataset.v=String(v);
      const cv=document.createElement('canvas'), d=window.devicePixelRatio||1; cv.width=22*d; cv.height=26*d; cv.style.cssText='width:22px;height:26px;display:block;flex:none'; const q=cv.getContext('2d'); q.scale(d,d); medalAt(q,11,14,8.5,m);
      const tx=mk('div','flex:1;min-width:0'); tx.append(mk('div','font-weight:700;font-size:12.5px',e.n),mk('div','white-space:nowrap;overflow:hidden;text-overflow:ellipsis',e.d+': '+(v?v+(e.u||''):'-'))); r.append(cv,tx);
      [1,2,3].forEach(tr=>{ const got=m>=tr, ch=mk('div','flex:none;min-width:30px;text-align:center;font-weight:700;font-size:11px;border:1.5px solid '+INK+';border-radius:999px;padding:1px 4px;background:'+(got?MEDC[tr]:'#FBF7EE')+';opacity:'+(got?1:.7),String(e.L[tr-1])); ch.dataset.tier=String(tr); ch.dataset.got=got?'1':'0'; r.appendChild(ch); });
      bx.appendChild(r); });
    card.appendChild(bx);
    { const pt=mpts(), open=owOpen(), on=owNow(), row=mk('div','display:flex;align-items:center;gap:8px;margin:5px 0 4px');
      const cv=document.createElement('canvas'), d=window.devicePixelRatio||1; cv.width=44*d; cv.height=46*d; cv.style.cssText='width:44px;height:46px;display:block;flex:none;opacity:'+(open?1:.45); cv.dataset.gp='rx-opic'; const q=cv.getContext('2d'); q.scale(d,d); owlAt(q,22,44,1,open?1:0,1);
      const mid=mk('div','flex:1;min-width:0;font-size:12px;line-height:1.3'), pl=mk('div','font-weight:700;font-size:13px','Medal points: '+pt+' of '+MDS.length*3); pl.dataset.gp='rx-mpts'; pl.dataset.pts=String(pt);
      mid.append(pl,mk('div','',open?'The Owl sits on the right pine. It sleeps while you wait and opens its eyes on green.':'Bronze is 1 point, silver 2, gold 3. At '+OW_NEED+' points the Owl comes to the clearing.'));
      mid.lastChild.style.fontSize='11.5px'; mid.lastChild.style.lineHeight='1.2';
      const sw=mk(open?'button':'div','flex:none;border:2px solid '+INK+';border-radius:999px;padding:5px 12px;font-family:'+A.font+';font-weight:700;font-size:13px;color:#015640;background:'+(on?'#F6E3A1':'#EDE9D8')+';cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6),open?(on?'Owl: on':'Owl: off'):(OW_NEED-pt)+' more'); sw.dataset.gp='rx-owl'; sw.dataset.open=open?'1':'0'; sw.dataset.on=on?'1':'0';
      if(open){ sw.onclick=e=>{ e.stopPropagation(); REC.ow=on?0:1; saveRec(); reopen(3,'[data-gp=rx-owl]'); }; liv(sw); }
      row.append(cv,mid,sw); card.appendChild(row); row.style.margin='4px 0 2px';
      const o2=olOpen(), on2=olNow(), row2=mk('div','display:flex;align-items:center;gap:8px;margin:0 0 3px'); row2.dataset.gp='rx-olrow';
      const c2=document.createElement('canvas'); c2.width=44*d; c2.height=34*d; c2.style.cssText='width:44px;height:34px;display:block;flex:none;opacity:'+(o2?1:.45); c2.dataset.gp='rx-olpic'; const q2=c2.getContext('2d'); q2.scale(d,d); owletAt(q2,22,32,.76,o2?1:0,1);
      const m2=mk('div','flex:1;min-width:0;font-size:11.5px;line-height:1.2',o2?'The Owlet sits on the left pine and hops when a round is timed. It wakes on green, like the Owl.':'At '+OL_NEED+' points the Owlet comes to the left pine.');
      const s2=mk(o2?'button':'div','flex:none;border:2px solid '+INK+';border-radius:999px;padding:5px 12px;font-family:'+A.font+';font-weight:700;font-size:13px;color:#015640;background:'+(on2?'#F6E3A1':'#EDE9D8')+';cursor:'+(o2?'pointer':'default')+';opacity:'+(o2?1:.6),o2?(on2?'Owlet: on':'Owlet: off'):(OL_NEED-pt)+' more'); s2.dataset.gp='rx-owlet'; s2.dataset.open=o2?'1':'0'; s2.dataset.on=on2?'1':'0';
      if(o2){ s2.onclick=e=>{ e.stopPropagation(); REC.ol=on2?0:1; saveRec(); reopen(3,'[data-gp=rx-owlet]'); }; liv(s2); }
      row2.append(c2,m2,s2); card.appendChild(row2); }
    line('End this test.','Between rounds of Lantern Pick or Steady Ten the End this test button (or G) asks first, then stops the test. Nothing is counted for it.');
    card.lastChild.dataset.gp='rx-give';
    } else {
    line('One lantern, ten rounds.','The same wait and the same green as the Reaction Test, twice as long. Gold is still a trick on Normal and Hard.');
    line('No lucky presses.','A press before green starts the round again. A time under 100 ms is a guess and does not count.');
    line('Score.','600 minus your average ms over the ten rounds. '+T_LAMP+' or more earns the Acorn Lamp. Its records are its own: no arcade points, no tickets, no Learning question, never a saved game.');
    line('Steady.','Spread is your slowest round minus your fastest. A smaller spread is a steadier hand.');
    const tg=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:6px 0 0'); tg.dataset.gp='rx-trec';
    [['Best score',rn('tb')],['Best average',rn('ta')?rn('ta')+' ms':'-'],['Smallest spread',rn('ts')?rn('ts')+' ms':'-'],['Games done',rn('tg')]].forEach(r=>tg.appendChild(cell(r,'trec')));
    card.appendChild(tg); medRow(TMED,medT(),'rx-tmed');
    { const cv=document.createElement('canvas'), d=window.devicePixelRatio||1; cv.width=120*d; cv.height=56*d; cv.style.cssText='width:120px;height:56px;display:block;margin:3px auto 0'; cv.dataset.gp='rx-tpic'; const q=cv.getContext('2d'); q.scale(d,d); lantern(q,60,54,.36,'acorn',has(SK.find(s=>s.k=='acorn'))?1:0,0); card.appendChild(cv); }
    const open=tOpen(), can=open&&canMB(), left=T_NEED-rn('g');
    card.appendChild(mk('div','font-size:12px;line-height:1.3;margin:6px 0 0;text-align:center',open?(can?'':'Finish your saved test first.'):'Locked. Finish '+left+' more Reaction Test'+(left==1?'':'s')+' to open it ('+rn('g')+' of '+T_NEED+' done).'));
    card.lastChild.dataset.gp='rx-tlock';
    const gb=mk('button','display:block;margin:6px auto 0;border:2px solid '+INK+';border-radius:999px;padding:6px 20px;font-family:'+A.font+';font-weight:700;font-size:14px;background:#F6E3A1;color:#015640;cursor:'+(can?'pointer':'default')+';opacity:'+(can?1:.5),mode=='t'?'Back to the Reaction Test':'Play Steady Ten'); gb.dataset.gp='rx-tgo'; gb.dataset.open=can?'1':'0';
    gb.onclick=e=>{ e.stopPropagation(); if(!can)return; closeHelp(); swap(mode=='t'?'c':'t'); }; if(can)liv(gb); card.appendChild(gb);
    }
    const ok=mk('button','display:block;margin:9px auto 0;border:none;border-radius:999px;padding:7px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='rx-ok'; ok.onclick=closeHelp; card.appendChild(liv(ok));
    helpEl.appendChild(card); wrap.appendChild(helpEl); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a test under it
  const helpKey=e=>{ if(!helpOpen)return;
    if(e.key=='Tab'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L=helpEl?[...helpEl.querySelectorAll('[data-live]')]:[]; if(!L.length)return; const i=L.indexOf(document.activeElement); kbFoc=true; L[i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length].focus(); return; }
    if((e.key=='Enter'||e.key==' ')&&kbFoc){ const a=document.activeElement; if(a&&helpEl&&helpEl.contains(a)&&a.dataset.live){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)a.click(); return; } }
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '||e.key=='h'||e.key=='H'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown',helpKey,true);
  // ---- the rules (the old ones) ----
  const go=()=>{ st='go'; t0=performance.now(); A.sfx('blip'); draw(); };
  const armLearn=()=>{ st='wait'; const p=A.problem(), wrong=p.choices.filter(c2=>c2!==p.a); lr={q:A.qText(p),v:'',a:String(p.a)}; let k=0; forceGo=go;
    const step=()=>{ if(k<wrong.length&&Math.random()<.75){ lr.v=String(wrong[k++]); st='decoy'; to=setTimeout(()=>{ st='wait'; to=setTimeout(step,500+Math.random()*700); },900); }
      else go(); };
    to=setTimeout(step,1400+Math.random()*1200); };
  const hist=()=>Array.isArray(REC.h)?REC.h.filter(v=>typeof v=='number'&&v===v&&v>0&&v<6e5).slice(-10):[];
  const goP=tg=>{ trick=-1; target=(tg===0||tg===1||tg===2)?tg:Math.floor(Math.random()*3); go(); };
  const armP=()=>{ lr=null; st='wait'; trick=-1; forceGo=goP; const d=900+Math.random()*2300;
    if(Math.random()<A.D(0,.25,.45)){ to=setTimeout(()=>{ trick=Math.floor(Math.random()*3); st='decoy'; to=setTimeout(()=>{ st='wait'; trick=-1; to=setTimeout(goP,500+Math.random()*1200); },500); },d*.6); } else to=setTimeout(goP,d); };
  // the mode button and the card's button: never during a test, never over a waiting saved test
  const medUp=(m0,m1,c0)=>{ if(m1>m0){ newMed=m1; pop(w/2,244,MEDN[m1].toUpperCase()+' MEDAL!',MEDC[m1]); A.tone(988,.09,'triangle',.06,.2); A.tone(1319,.14,'triangle',.06,.29); burst(w/2,244,16,240,[MEDC[m1],'#FBF7EE']); } if(!c0&&crownOpen()){ REC.pk='crown'; newSk=(newSk?newSk+' and ':'')+'Crown'; } };
  const swap=m=>{ if(!canMB()||overT>0||helpOpen||m==mode||(m!='c'&&m!='p'&&m!='t')||(m=='p'&&!pOpen())||(m=='t'&&!tOpen()))return false; clearTimeout(to); newMed=0; noNews(); sureT=0; mode=m; st='idle'; times=[]; pTimes=[]; pMiss=0; pNew=false; tTimes=[]; tNew=false; stdy=false; newSk=''; lr=null; parts.length=0; pops.length=0; HB.y=MB.y=m=='p'?381:342; if(m=='p'){ TB.x=165; TB.y=381; TB.w=150; } else { TB.x=14; TB.y=306; TB.w=140; } A.sfx('blip'); return true; };
  const mbPress=()=>{ if(overT>0)return; if(mode=='p')swap('c'); else if(pOpen())swap('p'); else openHelp(1); };
  const tbPress=()=>{ if(overT>0)return; if(mode=='t')swap('c'); else if(tOpen())swap('t'); else openHelp(2); };
  const pressT=()=>{
    if(st=='idle'||st=='done'){ if(overT>0)return; tTimes=[]; tNew=false; stdy=false; newSk=''; newMed=0; noNews(); parts.length=0; pops.length=0; arm(); }
    else if(st=='wait'||st=='decoy'){ clearTimeout(to); A.sfx('bad'); st='early'; why='early'; inc('e'); if(!A.lowFx)shT=.25; }
    else if(st=='early'||st=='between')arm();
    else if(st=='go'){ const tm=Math.round(performance.now()-t0);
      if(tm<100){ A.sfx('bad'); st='early'; why='guess'; return; }
      const n0=tTimes.length; stdy=n0>0&&Math.abs(tm-tTimes[n0-1])<=STDY; tTimes.push(tm); hopT=.4; lastT=tm; wasBest=false; A.sfx('point'); A.tone(440+tTimes.length*35,.08,'triangle',.05);
      burst(w/2,286,stdy?18:12,240,stdy?['#E2B84A','#FBF7EE','#F6E3A1']:['#FBF2C0','#9CC63A','#FBF7EE']);
      if(tTimes.length==TN/2)pop(w/2,224,'HALFWAY','#F6E3A1'); else if(stdy&&tTimes.length<TN){ pop(w/2,224,'STEADY','#F6E3A1'); A.tone(880,.07,'triangle',.05,.09); }
      if(tTimes.length>=TN){ const avg=Math.round(tTimes.reduce((a,b)=>a+b)/TN), sc=Math.max(0,600-avg), tb=rn('tb'), ac=SK.find(s=>s.m==2); st='done'; overT=.7; tAvg=avg; tSc=sc; tNew=tb>0&&sc>tb; tSpr=Math.max.apply(null,tTimes)-Math.min.apply(null,tTimes); const m0=medT(), c0=crownOpen();
        upR('tb',sc); dnR('ta',avg); dnR('ts',tSpr); inc('tg'); if(tb<ac.need&&sc>=ac.need){ REC.pk=ac.k; newSk=ac.n; } medUp(m0,medT(),c0); medNews();
        saveRec(); A.sfx('win'); if(tNew)A.tone(1175,.1,'square',.05,.14); burst(w/2,150,30,320,['#E2B84A','#FBF7EE','#3F9B5B']); }
      else { st='between'; saveRec(); } } };
  // End this test (47o): only between rounds of a side test. Nothing is counted: no game, no score, no medal.
  const giveUp=()=>{ if(!canGive())return false; if(sureT<=0){ sureT=3; A.tone(330,.12,'triangle',.05); return false; } sureT=0; clearTimeout(to); st='idle'; overT=.4; pTimes=[]; pMiss=0; tTimes=[]; stdy=false; trick=-1; noNews(); gaveUp=true; pops.length=0; pop(w/2,244,'TEST ENDED','#FBF7EE'); A.sfx('blip'); return true; };
  const inR=(q,R)=>q.x>=R.x&&q.x<=R.x+R.w&&q.y>=R.y&&q.y<=R.y+R.h;
  const pressP=(q,k)=>{
    if(st=='idle'||st=='done'){ if(overT>0)return; pTimes=[]; pMiss=0; pNew=false; newSk=''; newMed=0; noNews(); parts.length=0; pops.length=0; arm(); }
    else if(st=='wait'||st=='decoy'){ clearTimeout(to); A.sfx('bad'); st='early'; why='early'; trick=-1; inc('e'); if(!A.lowFx)shT=.25; }
    else if(st=='early'||st=='between')arm();
    else if(st=='go'){ const i=k!=null?k:(q?(q.x<175?0:q.x<305?1:2):null); if(i==null)return; const tm=Math.round(performance.now()-t0);
      if(tm<100){ A.sfx('bad'); st='early'; why='guess'; return; }
      if(i!=target){ pMiss++; inc('pw'); A.sfx('bad'); st='early'; why='wrong'; if(!A.lowFx)shT=.25; saveRec(); return; }
      pTimes.push(tm); hopT=.4; lastT=tm; wasBest=false; A.sfx('point'); A.tone(520+pTimes.length*45,.08,'triangle',.05); burst(PX[i],283,12,220,['#FBF2C0','#9CC63A','#FBF7EE']);
      if(pTimes.length>=PN){ const avg=Math.round(pTimes.reduce((a,b)=>a+b)/PN), sc=Math.max(0,700-avg-20*pMiss), pb=rn('pb'), mo=SK.find(s=>s.m==1); st='done'; overT=.7; pAvg=avg; pSc=sc; pNew=pb>0&&sc>pb; const m0=medP(), c0=crownOpen();
        upR('pb',sc); dnR('pa',avg); inc('pg'); if(pb<mo.need&&sc>=mo.need){ REC.pk=mo.k; newSk=mo.n; } medUp(m0,medP(),c0); medNews();
        saveRec(); A.sfx('win'); if(pNew)A.tone(1175,.1,'square',.05,.14); burst(w/2,150,30,320,['#E2B84A','#FBF7EE','#3F9B5B']); }
      else { st='between'; saveRec(); } } };
  // leaving the window in the middle of a round: the round stops and starts again (it is not counted as too early, and no time is taken)
  const away=()=>{ if(st=='wait'||st=='decoy'||st=='go'){ clearTimeout(to); st='early'; why='away'; trick=-1; } };
  const vis=()=>{ if(document.hidden)away(); };
  window.addEventListener('blur',away); document.addEventListener('visibilitychange',vis);
  const arm=()=>{ resumed=false; sureT=0; clearTimeout(to); if(mode=='p')return armP(); if(mode!='t'&&A.learnOn())return armLearn(); lr=null; st='wait'; forceGo=go; const d=1000+Math.random()*2500;
    if(Math.random()<A.D(0,.25,.5)){ to=setTimeout(()=>{ st='decoy'; to=setTimeout(()=>{ st='wait'; to=setTimeout(go,500+Math.random()*1200); },500); },d*.6); } else to=setTimeout(go,d); };
  // a saved test: one to four whole times are a real test; anything else is left in the save untouched
  { const R0=api.resume; if(R0&&R0.times!=null&&!(Array.isArray(R0.times)&&!R0.times.length)){ const okT=v=>typeof v=='number'&&v===v&&v>=0&&v<6e5; if(Array.isArray(R0.times)&&R0.times.length<5&&R0.times.every(okT)){ times=R0.times.slice(); st='between'; resumed=true; } else { badSnap=R0; console.error('[save] reaction: saved test not readable, left untouched'); } } }
  api.snap&&api.snap(()=>(mode=='c'&&st!='idle'&&st!='done'&&times.length)?{times}:((badSnap&&!fresh)?badSnap:null));
  const press=(q,k)=>{ if(helpOpen)return;
    if(q&&canHelp()&&inR(q,HB)){ openHelp(mode=='p'?1:mode=='t'?2:0); return; }
    if(q&&canXB()&&inR(q,XB)){ openHelp(3); return; }
    if(q&&canMB()&&inR(q,MB)){ mbPress(); return; }
    if(q&&canMB()&&inR(q,TB)){ tbPress(); return; }
    if(q&&canGive()&&inR(q,gbR())){ giveUp(); return; }
    if(mode=='p')return pressP(q,k);
    if(mode=='t')return pressT();
    if(st=='idle'||st=='done'){ if(overT>0)return; times=[]; newSk=''; noNews(); parts.length=0; pops.length=0; api.score(0); arm(); }
    else if(st=='wait'||st=='decoy'){ if(st=='decoy'&&lr)edu(false); clearTimeout(to); A.sfx('bad'); st='early'; why='early'; inc('e'); if(!A.lowFx)shT=.25; }
    else if(st=='early')arm();
    else if(st=='go'){ if(A.learnOn())edu(true); const tm=Math.round(performance.now()-t0); times.push(tm); hopT=.4; fresh=true; lastT=tm; A.sfx('point');
      const pf=rn('bf'); wasBest=pf>0&&tm<pf; dnR('bf',tm); inc('r');
      if(wasBest){ pop(w/2,206,'NEW FASTEST ROUND','#F6E3A1'); A.tone(1175,.1,'square',.05,.14); }
      burst(w/2,286,wasBest?24:12,240,wasBest?['#E2B84A','#FBF7EE','#F6E3A1']:['#FBF2C0','#9CC63A','#FBF7EE']);
      if(times.length>=5){ const avg=Math.round(times.reduce((a,b)=>a+b)/5), sc=Math.max(0,600-avg); st='done'; overT=.7; avgT=avg; scT=sc;
        const pb=rn('bs'); dnR('ba',avg); upR('bs',sc); inc('g'); const got=SK.filter(s=>!s.m&&s.need>pb&&s.need<=sc).pop(); if(got){ REC.pk=got.k; newSk=got.n; } { const Hh=hist().slice(-9); Hh.push(avg); REC.h=Hh; } medNews();
        saveRec(); api.score(sc); api.over(sc); A.sfx('win'); burst(w/2,150,30,320,['#E2B84A','#FBF7EE','#3F9B5B']); }
      else { st='between'; saveRec(); } }
    else if(st=='between')arm(); };
  const pos=e=>{ const b=c.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height}; };
  // pointer events: a finger counts the moment it lands (the old mouse event came late on phones)
  const pd=e=>{ if(e.isPrimary===false||(e.pointerType=='mouse'&&e.button>0))return; e.preventDefault(); press(pos(e)); };
  c.addEventListener('pointerdown',pd);
  const PK={'1':0,'2':1,'3':2,ArrowLeft:0,ArrowDown:1,ArrowRight:2};
  const offK=A.keys(e=>{ if(e.repeat||helpOpen)return; if(e.key=='h'||e.key=='H'){ if(canHelp())openHelp(mode=='p'?1:mode=='t'?2:0); return; } if(e.key=='g'||e.key=='G'){ giveUp(); return; } if(e.key==' '||e.key=='Enter')press(null); else if(mode=='p'&&PK[e.key]!=null)press(null,PK[e.key]); });
  const offL=A.loop(dt=>{ t+=dt; if(overT>0)overT-=dt; if(shT>0)shT-=dt; if(sureT>0)sureT-=dt; if(hopT>0)hopT-=dt;
    for(let i=parts.length-1;i>=0;i--){ const p=parts[i]; p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=420*dt; if(p.life<=0)parts.splice(i,1); }
    for(let i=pops.length-1;i>=0;i--){ pops[i].life-=dt; if(pops[i].life<=0)pops.splice(i,1); }
    draw(); });
  draw();
  A._dbg=A._dbg||{}; A._dbg.reaction={ gp:()=>({st,times:times.slice(),overT,shT,resumed,helpOpen,HB,touch:TOUCH,rec:REC,recBad,skin:skNow(),newSk,lastT,wasBest,avgT,scT,learn:lr?{q:lr.q,v:lr.v,a:lr.a}:null,pops:pops.map(q=>q.txt),parts:parts.length,bad:!!badSnap,view:view(),mode,why,pTimes:pTimes.slice(),pMiss,target,trick,MB,pOpen:pOpen(),helpPage,pAvg,pSc,pNew,hist:hist(),canMB:canMB(),TB,tOpen:tOpen(),tTimes:tTimes.slice(),tAvg,tSc,tNew,tSpr,stdy,kbFoc,T_NEED,TN,T_LAMP,looks:SK.map(s=>s.k+(has(s)?1:0)).join(),PMED,TMED,medP:medP(),medT:medT(),crown:crownOpen(),newMed,medLineP:medLine(medP(),PMED),medLineT:medLine(medT(),TMED),MDS:MDS.map(e=>({k:e.k,L:e.L.slice(),lo:e.lo?1:0})),md:MDS.reduce((o,e)=>(o[e.k]=mdOf(e),o),{}),md0:Object.assign({},md0),pts0,mpts:mpts(),OW_NEED,owOpen:owOpen(),owOn:owNow(),owNew,newMds:newMds.slice(),newsLine,gaveUp,canGive:canGive(),sureT,hopT,OL_NEED,olOpen:olOpen(),olOn:olNow(),olNew,GB:gbR(),XB,canXB:canXB(),foc:(a=>a&&helpEl&&helpEl.contains(a)?(a.dataset.gp||(a.dataset.sk?'sk-'+a.dataset.sk:'tab-'+a.dataset.tab)):'')(document.activeElement)}),
    art:{medalAt,lantern,owlAt,owletAt}, give:()=>giveUp(), quiet:()=>{ mdFill(); noNews(); }, help:pg=>openHelp(pg), press:k=>press(null,k), swap:m=>swap(m), mb:()=>mbPress(), tb:()=>tbPress(), blur:()=>away(), go:tg=>{ if(st=='wait'||st=='decoy'){ clearTimeout(to); if(mode=='p')goP(tg); else go(); } }, set:o=>{ if(o.rec){ Object.assign(REC,o.rec); saveRec(); } if(o.pTimes)pTimes=o.pTimes.slice(); if(o.tTimes)tTimes=o.tTimes.slice(); if(o.pMiss!=null)pMiss=o.pMiss; if(o.ago!=null)t0=performance.now()-o.ago; if(o.overT!=null)overT=o.overT; if(o.sureT!=null)sureT=o.sureT; if(o.st){ clearTimeout(to); st=o.st; } if(o.times)times=o.times.slice(); } };
  return()=>{ clearTimeout(to); offK(); offL(); window.removeEventListener('keydown',helpKey,true); c.removeEventListener('pointerdown',pd); window.removeEventListener('blur',away); document.removeEventListener('visibilitychange',vis); closeHelp(); saveRec(); if(A._dbg)delete A._dbg.reaction; };
}});

A.register('typing', { mount(host, api){
  /* 50u Games Polish lap 6: Camp Talk (a second set of whole sentences with names, place names and question marks; nv = 1 in mode 'n'; own records qb, qst, qg, q3; pays nothing; opens at 2 finished sets of trail notes; beside Trail Notes on the Lessons page), the Blue Heron canoe for 3 finished talks, the medal line on the start and end screens is a button to the Medals page, a soft note when a slip starts, Press instead of Tap on a computer. Marked 50u below.
     48k Games Polish lap 5: Trail Notes (mode 'n': five whole sentences, capitals and full stops count, Enter hands one in; own records nb, nst, ng, n3 in wl-typing-rec; pays nothing; opens at 2 finished lessons; on the Lessons page and N), SHIFT and ENTER on the keyboard picture, Leave on the PAUSED screen of a sprint, a lesson or notes (asked twice, nothing counted), banners without repeats. Marked 48k below.
     46g Games Polish lap 4: bronze, silver and gold medals read from the records that already exist (MED; no medal is stored), a Medals page (card page 3), the Night Loon canoe for 5 medal points, MEDAL REACHED in a race, a Pause button, no banner left behind the end screen. Marked 46g below.
     44t Games Polish lap 3: Key Lessons (mode 'l': four lessons of 12 words, a finger for every key, stars l0..l3 and lg in wl-typing-rec; pays nothing), H / S / L on the screens, Tab inside the card, the Maple Leaf canoe. Marked 44t below.
     42s Games Polish lap 2: the Sprint (its own records sp_*, sg, sc in wl-typing-rec; pays nothing), the pause when you leave the window, card tabs, the Cedar Racer canoe. Marked 42s below.
     40l Games Polish lap 1: Typing Race. The rule lines are the old ones (the word lists, 45 / 30 / 25 seconds, a word is handed in with Space, 10 points a right word, 5 off a missed one at the end, the wpm stat, the snapshot's six fields).
     New: a drawn river with your canoe and the pace canoe of your best race, letter by letter feedback, a drawn keyboard that lights the next key, own screens, the How to play card, records and canoes. Plain ASCII on purpose. */
  const INK='#2B2A26', PAPER='#FBF7EE', TAU=Math.PI*2, TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const mk=(tag,css,tx)=>{ const e=document.createElement(tag); if(css)e.style.cssText=css; if(tx!=null)e.textContent=tx; return e; };
  const wrap=mk('div','position:relative;width:480px;height:480px;margin:0 auto'); wrap.dataset.gp='ty-wrap'; host.appendChild(wrap);
  const b=mk('div','width:480px;height:480px;background:#EAE4D2;border-radius:12px;position:relative;overflow:hidden;font-family:'+A.font+';user-select:none;-webkit-user-select:none;touch-action:manipulation'); wrap.appendChild(b);
  const words='trail ridge cedar valley canyon meadow summit river pine aspen boulder creek eagle ember lantern compass timber harvest trout moose ranch fence saddle hollow thicket granite marsh willow falcon glacier'.split(' ');
  const EDUW='the and you that was for are with his they have from one had word what all were when your can said there each which she how their will other about out many then them some her would make like him into time has look two more write see number could people than first water been call who now find long down day did get come made may part'.split(' ');
  const LONGW='wilderness switchback watershed backcountry thunderhead headwaters avalanche campfire trailhead woodpecker sagebrush firelight homestead riverbank wildflower'.split(' ');
  const mkPool=()=>(A.edu&&A.edu.on)?EDUW.filter(w=>w.length<=A.D(4,5,9)):A.D(words.filter(w=>w.length<=5),words,LONGW.concat(words.filter(w=>w.length>=6)));
  /* records live on this device only. Counts only go up. */
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-typing-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const saveRec=()=>{ if(recBad||A.immortal)return; try{ localStorage.setItem('wl-typing-rec',JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, addR=(k,v)=>{ REC[k]=rn(k)+Math.max(0,Math.floor(v)); };
  const SK=[{k:'birch',n:'Birch Bark',need:0},{k:'red',n:'Red Paint',need:100},{k:'lake',n:'Lake Blue',need:400},{k:'gold',n:'Gold Star',need:1200},{k:'cedar',n:'Cedar Racer',need:5,m:1},{k:'maple',n:'Maple Leaf',need:4,m:2},{k:'loon',n:'Night Loon',need:5,m:3},{k:'heron',n:'Blue Heron',need:3,m:4}];   /* 50u: m 4 = earned by finished camp talks (qg) */   /* 42s: m = earned by finished sprints (sg), not by words */
  const lDone=()=>[0,1,2,3].filter(i=>rn('l'+i)>=1).length;   /* 44t: m 2 = earned by finished lessons */
  const has=s=>(s.m==4?rn('qg'):s.m==3?mPts():s.m==2?lDone():s.m?rn('sg'):rn('w'))>=s.need;   /* canoes, earned by right words typed in all */
  const HULL={birch:'#E8DCC0',red:'#C8503C',lake:'#5B7FB5',gold:'#E2B84A',cedar:'#2F6F73',maple:'#C97B3C',loon:'#39424E',heron:'#8FA3AD'};
  const skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&has(s)?s.k:'birch'; };
  /* state */
  let st='idle', iv=null, T=30, left=30, typed=0, errs=0, line=[], wi=0, pool=[], res={}, streak=0, mxs=0, dk='n';
  let t=0, overT=0, secT=0, scroll=0, strokeT=0, shT=0, parts=[], pops=[], banQ=[], ban=null, fresh=false, badSnap=null, R0=null, helpOpen=false, helpEl=null, scr=null, askNew=0, endInfo=null, lastKey='';
  /* 42s: Sprint (25 words against a stopwatch, own records, pays nothing) and the pause when you leave the window */
  const SN=25, NEED_S=3, sOpen=()=>rn('g')>=NEED_S, fmtT=x=>(Math.floor(x)/10).toFixed(1)+' s';
  let mode='c', sT=0, sGo=false, lastNow=0, paused=false, frac=0, rt=null, helpPage=0;
  /* 46g: MEDALS. Worked out each time from records that already exist, so old bests count and nothing new is stored. lim = bronze, silver, gold; lo = lower is better (tenths of a second). They pay nothing. */
  const DKS=['e','n','h','el','nl','hl'];
  const MED=[{k:'r',n:'Race',lim:[15,25,40],v:()=>Math.max.apply(null,DKS.map(k=>rn('bw_'+k)))},
    {k:'s',n:'Sprint',lo:1,lim:[900,600,400],v:()=>{ const a=DKS.map(k=>rn('sp_'+k)).filter(Boolean); return a.length?Math.min.apply(null,a):0; }},
    {k:'l',n:'Key Lessons',lim:[4,8,12],v:()=>[0,1,2,3].reduce((s,i)=>s+Math.min(3,rn('l'+i)),0)}];
  const MN=['','Bronze','Silver','Gold'], MC=['','#C9814A','#C9CED1','#E2B84A'], LOON_NEED=5;
  const tierOf=(e,v)=>{ let m=0; if(v>0)e.lim.forEach((L,i)=>{ if(e.lo?v<=L:v>=L)m=i+1; }); return m; };
  const medalOf=e=>recBad?0:tierOf(e,e.v()), mPts=()=>MED.reduce((s,e)=>s+medalOf(e),0);
  const limTxt=(e,i)=>e.k=='r'?e.lim[i]+' WPM':e.k=='s'?fmtT(e.lim[i])+' or less':e.lim[i]+' stars';
  const medLine=e=>{ if(recBad)return ''; const m=medalOf(e); return m>=3?'You hold the gold '+e.n+' medal.':'Next medal: '+MN[m+1].toLowerCase()+' at '+limTxt(e,m)+(e.k=='r'?' in a race.':e.k=='s'?' in a sprint.':' in the four lessons.'); };
  let newMd='', loonNew=false, medSaid=0;
  /* called after a record has moved, before it is saved: says which medal is new and puts the Night Loon on when the points pass 5 */
  const gotMedal=(e,m0,p0)=>{ newMd=''; loonNew=false; if(A.immortal||recBad)return 0; const m=medalOf(e); if(m<=m0)return 0; newMd=MN[m]+' medal: '+e.n; if(p0<LOON_NEED&&mPts()>=LOON_NEED){ REC.pk='loon'; loonNew=true; }
    setTimeout(()=>{ try{ A.tone(784,.1,'triangle',.05); }catch(x){} },260); setTimeout(()=>{ try{ A.tone(1047,.18,'triangle',.05); }catch(x){} },390); return m; };
  const medalAt=(q,x,y,R,m)=>{ q.save(); q.translate(x,y); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=Math.max(1.5,R*.17);
    if(!m){ q.setLineDash([R*.4,R*.34]); q.globalAlpha=.6; q.beginPath(); q.arc(0,R*.3,R,0,TAU); q.stroke(); q.restore(); return; }
    [[-1,'#C8503C'],[1,'#5B7FB5']].forEach(v=>{ const d=v[0]; q.beginPath(); q.moveTo(d*R*.95,-R*1.45); q.lineTo(d*R*.3,-R*1.45); q.lineTo(-d*R*.15,-R*.3); q.lineTo(d*R*.5,-R*.1); q.closePath(); q.fillStyle=v[1]; q.fill(); q.stroke(); });
    q.beginPath(); q.arc(0,R*.3,R,0,TAU); q.fillStyle=MC[m]; q.fill(); q.stroke(); q.lineWidth=Math.max(1,R*.1); q.beginPath(); q.arc(0,R*.3,R*.68,0,TAU); q.stroke();
    q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, r=i%2?R*.2:R*.46; q.lineTo(Math.cos(a)*r,R*.3+Math.sin(a)*r); } q.closePath(); q.fillStyle=PAPER; q.fill(); q.stroke(); q.restore(); };
  const medCv=(m,R)=>{ const W=Math.ceil(R*2.6), H=Math.ceil(R*3.2), c=document.createElement('canvas'); c.width=W*DPR; c.height=H*DPR; c.style.cssText='display:block;width:'+W+'px;height:'+H+'px;flex:none'; const q=c.getContext('2d'); q.scale(DPR,DPR); medalAt(q,W/2,R*1.7,R,m); c.dataset.m=String(m); return c; };
  /* 44t: Key Lessons. Every word of a lesson uses only the keys of its rows (the test checks the lists). The finger for each key is the usual touch typing one. */
  const LN=12, LES=[{n:'Home row',d:'A S D F and J K L',w:'sad dad lad ask all add has had gas lag fall hall dash flag glad half flash glass salad flask shall alas'.split(' ')},
    {n:'Top row',d:'Q W E R T Y U I O P',w:'tree tire your quit tour type wire trip pipe rope riot pour poet were tower power quiet write route outer upper pretty'.split(' ')},
    {n:'Bottom row',d:'Z X C V B N M with the home row',w:'can man van bag cab jam ham calm hand land sand band bank back mask lamb clam snack black small class flank'.split(' ')},
    {n:'All keys',d:'Every row together',w:null}];
  const FN=['left little finger','left ring finger','left middle finger','left pointer finger','right pointer finger','right middle finger','right ring finger','right little finger'], FCOL=['#C8503C','#E2B84A','#3F8F5A','#5B7FB5','#5B7FB5','#3F8F5A','#E2B84A','#C8503C'];
  const FKEYS=['qaz','wsx','edc','rfvtgb','yhnujm','ik,','ol.','p;/'], fOf=ch=>FKEYS.findIndex(q=>q.indexOf(ch)>=0);
  const lOpen=i=>i==0||rn('l'+(i-1))>=1, NW=()=>mode=='n'?nTot:mode=='l'?LN:SN, starOf=e=>e==0?3:e<=3?2:1;
  let li=0, fingH='', kbFoc=false, doneAt=-9;
  /* 48k: Trail Notes. Whole sentences: the capital letter, the commas and the full stop must be typed as shown. Plain trail scenes, no facts to learn. Letters, spaces, commas and full stops only. */
  const NOTES=['The river runs past the old cedar.','We paddle before the sun is up.','A trout jumps near the canoe.','Pack the lantern and the map.','The trail climbs to the ridge.','Wind moves through the tall pines.','An eagle circles over the valley.','The campfire glows in the dark.','Fog sits low on the marsh.','Our boots are wet from the creek.','The moose stands still in the willows.','Snow still caps the far summit.','Tie the canoe to the dock.','The compass points us home.','Ravens call from the granite cliff.','We rest in the meadow at noon.','Stars come out over the lake.','The path bends at the big boulder.','Morning light fills the canyon.','Keep the tent away from the water.','The falcon dives and is gone.','Fresh tracks cross the muddy bank.','Evening is quiet on the river.','Left at the fence, then up the hill.','Sun, wind and rain in one day.','Two loons drift by, calm and slow.'];
  const NN=5, NEED_N=2, nOpen=()=>lDone()>=NEED_N, wc=x=>x.split(' ').length;
  /* 50u: Camp Talk. Names, place names, days and months keep their capitals and a question ends with a question mark. The people and places are made up; nothing here is a fact to learn. */
  const TALK=['Did Mia pack the lantern?','Sam and Ana paddle to Cedar Point.','Where does this trail go, Leo?','Is that a loon on the lake?','Ruth saw a moose at Willow Creek.','Can you see the summit yet?','Hold the canoe steady, Omar.','Who left the map in the tent?','Nora and Kai hike to Eagle Ridge.','Are the boots dry, Ben?','We camp at Loon Lake on Friday.','How far is Granite Pass?','The trout are biting, says Ana.','Will it rain on Saturday, Sam?','Leo and Ruth cook over the fire.','What made those tracks, Nora?','In June, Kai found a falcon feather.','Is Ben still by the river?','Mia, do you hear the owls?','Omar ties the tent down on Monday.','Which way is north, Ruth?','Ask Sam where the compass is.','Did Leo and Mia reach Pine Hollow?','Kai says the creek is cold in May.'];
  const NEED_T=2, HERON_NEED=3, tOpen=()=>nOpen()&&rn('ng')>=NEED_T, PRESS=TOUCH?'Tap':'Press'; let nv=0, wasBad=false;
  const slipS=bad=>{ if(bad&&!wasBad){ try{ A.tone(196,.06,'triangle',.03); }catch(x){} } wasBad=bad; };
  const TALKI='<svg viewBox="0 0 30 30" width="28" height="28" style="display:block"><path d="M6 4h18a3.5 3.5 0 0 1 3.5 3.5v10a3.5 3.5 0 0 1-3.5 3.5H15l-6.5 6v-6H6a3.5 3.5 0 0 1-3.5-3.5v-10A3.5 3.5 0 0 1 6 4z" fill="#FBF7EE" stroke="'+INK+'" stroke-width="2.2" stroke-linejoin="round"/><path d="M11.6 10.2a3.4 3.4 0 1 1 5.2 2.9c-1.1.7-1.8 1.2-1.8 2.4" fill="none" stroke="#C8503C" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="18.4" r="1.5" fill="#C8503C"/></svg>';
  let nTot=0, nW=0, nBase=0, nCh=0, nChB=0;
  const NOTE='<svg viewBox="0 0 30 30" width="28" height="28" style="display:block"><rect x="5" y="3" width="17" height="24" rx="2.5" fill="#FBF7EE" stroke="'+INK+'" stroke-width="2.2"/><path d="M9 10h9M9 15h9M9 20h5" stroke="#6B5F55" stroke-width="1.8" stroke-linecap="round"/><path d="M5 8h-2M5 15h-2M5 22h-2" stroke="'+INK+'" stroke-width="2.2" stroke-linecap="round"/><path d="M26 6l-9 15-1 5 4-3 9-15z" fill="#E2B84A" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"/><path d="M17 21l3 2" stroke="'+INK+'" stroke-width="1.6"/></svg>';
  const STAR=(n,sz)=>{ let h='<svg viewBox="0 0 66 22" width="'+sz*3+'" height="'+sz+'" style="display:block;margin:0 auto">'; for(let k=0;k<3;k++){ let d=''; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, r=i%2?4:9; d+=(i?'L':'M')+(11+k*22+Math.cos(a)*r).toFixed(1)+' '+(11.5+Math.sin(a)*r).toFixed(1); } h+='<path d="'+d+'Z" fill="'+(k<n?'#E2B84A':'#EDE9D8')+'" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'; } return h+'</svg>'; };
  const rr=(q,x,y,W,H,r)=>{ q.beginPath(); if(q.roundRect)q.roundRect(x,y,W,H,r); else q.rect(x,y,W,H); };
  /* ---- the river strip ---- */
  const SW=480, SH=124, DPR=Math.min(2,window.devicePixelRatio||1), CX=150, STEP=30;
  const cv=document.createElement('canvas'); cv.width=SW*DPR; cv.height=SH*DPR; cv.style.cssText='display:block;width:'+SW+'px;height:'+SH+'px'; cv.dataset.gp='ty-river'; b.appendChild(cv); const g=cv.getContext('2d');
  const txt=(s,x,y,px,wt,col,al)=>{ s=String(s); g.font=wt+' '+px+'px '+A.font; g.textAlign=al||'center'; g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=Math.max(3,px/5); g.strokeText(s,x,y); g.fillStyle=col; g.fillText(s,x,y); };
  const canoe=(q,x,y,s,look,ph,ghost)=>{ q.save(); q.translate(x,y); q.scale(s,s); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK; q.lineWidth=2.6;
    if(ghost){ q.globalAlpha=.5; q.setLineDash([5,4]); }
    /* the paddler */
    if(!ghost){ rr(q,-9,-25,18,22,6); q.fillStyle='#3F8F5A'; q.fill(); q.stroke();
      q.beginPath(); q.arc(0,-33,8.5,0,TAU); q.fillStyle='#F0C9A0'; q.fill(); q.stroke();
      q.beginPath(); q.moveTo(-11,-36); q.quadraticCurveTo(0,-50,11,-36); q.closePath(); q.fillStyle='#8A5A35'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(-14,-36); q.lineTo(15,-36); q.stroke();
      q.beginPath(); q.arc(4,-32,1.5,0,TAU); q.fillStyle=INK; q.fill(); }
    /* the hull */
    q.beginPath(); q.moveTo(-50,-9); q.quadraticCurveTo(-36,11,0,11); q.quadraticCurveTo(36,11,50,-9); q.lineTo(32,-4); q.lineTo(-32,-4); q.closePath(); q.fillStyle=ghost?'rgba(251,247,238,.35)':(HULL[look]||HULL.birch); q.fill(); q.stroke();
    if(!ghost){ q.lineWidth=1.8; q.beginPath(); q.moveTo(-34,2); q.quadraticCurveTo(0,8,34,2); q.stroke();
      if(look=='birch'){ [[-22,-1],[-8,3],[9,-1],[22,3]].forEach(v=>{ q.beginPath(); q.moveTo(v[0],v[1]); q.lineTo(v[0]+5,v[1]); q.stroke(); }); }
      if(look=='lake'){ q.strokeStyle=PAPER; q.beginPath(); q.moveTo(-26,-1); q.quadraticCurveTo(-20,-5,-14,-1); q.quadraticCurveTo(-8,3,-2,-1); q.stroke(); q.strokeStyle=INK; }
      if(look=='cedar'){ q.strokeStyle=PAPER; q.lineWidth=2.4; q.beginPath(); q.moveTo(-30,3); q.quadraticCurveTo(0,8,30,3); q.stroke(); q.strokeStyle=INK; q.lineWidth=2; q.beginPath(); q.moveTo(-44,-8); q.lineTo(-44,-30); q.stroke(); q.beginPath(); q.moveTo(-44,-30); q.lineTo(-27,-25); q.lineTo(-44,-20); q.closePath(); q.fillStyle='#E2B84A'; q.fill(); q.stroke(); q.lineWidth=1.8; }
      if(look=='maple'){ q.save(); q.translate(20,1); q.rotate(-.45); q.beginPath(); q.ellipse(0,0,7.5,3.8,0,0,TAU); q.fillStyle='#F6E3A1'; q.fill(); q.lineWidth=1.5; q.stroke(); q.beginPath(); q.moveTo(-10,0); q.lineTo(6,0); q.stroke(); q.restore(); q.lineWidth=1.8; }
      if(look=='loon'){ q.fillStyle=PAPER; [[-25,0],[-15,3],[-5,0],[5,3]].forEach(v=>{ q.beginPath(); q.arc(v[0],v[1],1.9,0,TAU); q.fill(); }); q.beginPath(); q.arc(23,1,5.2,0,TAU); q.fillStyle='#E2B84A'; q.fill(); q.lineWidth=1.5; q.stroke(); q.lineWidth=1.8; }   /* 46g */
      if(look=='heron'){ /* 50u: a gold bow, two pale wing feathers and a dark crest plume at the stern */ q.save(); q.beginPath(); q.moveTo(-50,-9); q.quadraticCurveTo(-36,11,0,11); q.quadraticCurveTo(36,11,50,-9); q.lineTo(32,-4); q.lineTo(-32,-4); q.closePath(); q.clip(); q.fillStyle='#E2B84A'; q.fillRect(35,-12,20,26); q.lineWidth=1.8; q.beginPath(); q.moveTo(35,-12); q.lineTo(35,14); q.stroke(); q.restore();
        q.strokeStyle=PAPER; q.lineWidth=2.3; q.beginPath(); q.moveTo(-28,0); q.quadraticCurveTo(-12,-5,6,1); q.moveTo(-20,5); q.quadraticCurveTo(-6,0,10,5); q.stroke(); q.strokeStyle=INK; q.lineWidth=2.2; q.beginPath(); q.moveTo(-47,-8); q.quadraticCurveTo(-55,-13,-56,-22); q.moveTo(-47,-8); q.quadraticCurveTo(-51,-15,-49,-23); q.stroke(); q.lineWidth=1.8; }
      if(look=='gold'){ q.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*TAU/10, r=i%2?2.6:6; q.lineTo(22+Math.cos(a)*r,1+Math.sin(a)*r); } q.closePath(); q.fillStyle=PAPER; q.fill(); q.lineWidth=1.5; q.stroke(); }
      /* the paddle: one stroke for every right word */
      const a=.35+Math.sin(ph)*.75; q.save(); q.translate(5,-17); q.rotate(a); q.lineWidth=5.4; q.strokeStyle=INK; q.beginPath(); q.moveTo(0,-12); q.lineTo(0,30); q.stroke(); q.lineWidth=2.4; q.strokeStyle='#C9A06A'; q.beginPath(); q.moveTo(0,-12); q.lineTo(0,30); q.stroke();
      q.strokeStyle=INK; q.lineWidth=2.2; q.beginPath(); q.ellipse(0,36,5,9,0,0,TAU); q.fillStyle='#C9A06A'; q.fill(); q.stroke(); q.restore();
      q.beginPath(); q.arc(5,-17,3.4,0,TAU); q.fillStyle='#F0C9A0'; q.fill(); q.lineWidth=2; q.stroke(); }
    q.restore(); };
  const pill=(x,y,W,label,val)=>{ rr(g,x,y,W,22,11); g.fillStyle=PAPER; g.fill(); g.strokeStyle=INK; g.lineWidth=2.4; g.stroke(); g.textAlign='left'; g.font='700 10px '+A.font; g.fillStyle='#6B5F55'; g.fillText(label,x+9,y+15); g.textAlign='right'; g.font='800 14px '+A.font; g.fillStyle='#015640'; g.fillText(String(val),x+W-9,y+16); };
  const gPace=()=>rn('bw_'+dk);
  const draw=()=>{ const lo=!!A.lowFx; g.setTransform(DPR,0,0,DPR,0,0); g.save(); if(shT>0&&!lo)g.translate((Math.random()-.5)*6*shT/.25,0);
    const spr=mode!='c', les=mode=='l', NWd=NW(), eve=spr?0:st=='play'&&left<=10?Math.min(1,(10-left+secT)/10):(st=='done'?1:0);
    g.fillStyle='#CFE6E0'; g.fillRect(-8,0,SW+16,SH); if(eve>0){ g.globalAlpha=eve*.75; g.fillStyle='#F0C9A0'; g.fillRect(-8,0,SW+16,70); g.globalAlpha=1; }
    /* sun, far hills, the far bank with pines */
    g.strokeStyle=INK; g.lineWidth=2.4; g.beginPath(); g.arc(404,40+eve*14,13,0,TAU); g.fillStyle=eve>0?'#E8833A':'#F6E3A1'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8,62); for(let x=-8;x<=SW+8;x+=8){ const wx=x+scroll*.2; g.lineTo(x,46-Math.sin(wx*.021)*9-Math.sin(wx*.047+1)*4); } g.lineTo(SW+8,62); g.closePath(); g.fillStyle='#9DBFA6'; g.fill(); g.stroke();
    for(let i=0;i<8;i++){ const px=((i*84+30-scroll*.5)%672+672)%672-60, hgt=22+(i*7%3)*6; g.fillStyle='#6E4526'; g.fillRect(px-2,56,4,8); g.beginPath(); g.moveTo(px-11,58); g.lineTo(px,58-hgt); g.lineTo(px+11,58); g.closePath(); g.fillStyle=i%2?'#3F7A55':'#2E5C40'; g.fill(); g.lineWidth=2; g.stroke(); }
    g.fillStyle='#7FAE6E'; g.fillRect(-8,58,SW+16,10); g.lineWidth=2.4; g.beginPath(); g.moveTo(-8,58); g.lineTo(SW+8,58); g.stroke();
    /* the river */
    g.fillStyle='#6FA8C4'; g.fillRect(-8,68,SW+16,SH-68); g.beginPath(); g.moveTo(-8,68); g.lineTo(SW+8,68); g.stroke();
    g.strokeStyle='rgba(251,247,238,.6)'; g.lineWidth=2; g.lineCap='round'; for(let i=0;i<9;i++){ const px=((i*73-scroll-(lo?0:t*8))%584+584)%584-50, py=78+(i*29)%40; g.beginPath(); g.moveTo(px,py); g.lineTo(px+16,py); g.stroke(); }
    /* a marker post every 10 words */
    g.strokeStyle=INK; const m0=Math.max(1,Math.floor((scroll-CX)/(STEP*10))); for(let m=m0;m<m0+3;m++){ const px=CX+m*10*STEP-scroll; if(px<-30||px>SW+30||(spr&&m*10>NWd))continue; g.lineWidth=2.2; g.fillStyle='#C8503C'; g.fillRect(px-3,62,6,20); g.strokeRect(px-3,62,6,20); rr(g,px-15,48,30,16,4); g.fillStyle=PAPER; g.fill(); g.stroke(); g.fillStyle='#015640'; g.font='800 11px '+A.font; g.textAlign='center'; g.fillText(String(m*10),px,60); }
    /* 42s: the finish of a sprint: a chequered flag on a post and a rope of buoys across the water */
    if(spr){ const px=CX+NWd*STEP-scroll+52; if(px>-40&&px<SW+40){ g.lineWidth=2.2; g.strokeStyle=INK; g.fillStyle='#6E4526'; g.fillRect(px-3,26,6,44); g.strokeRect(px-3,26,6,44);
        for(let i=0;i<4;i++)for(let j=0;j<3;j++){ g.fillStyle=(i+j)%2?INK:PAPER; g.fillRect(px+3+i*7,28+j*7,7,7); } g.strokeRect(px+3,28,28,21);
        for(let i=0;i<5;i++){ g.beginPath(); g.arc(px+(i%2?3:-3),76+i*11,4.2,0,TAU); g.fillStyle=i%2?PAPER:'#C8503C'; g.fill(); g.stroke(); } } }
    /* the pace canoe of your best race on this difficulty (in a sprint: of your best sprint) */
    const nts=mode=='n', pg=nts?nW:typed, sb=les||nts?0:rn('sp_'+dk), gp=spr?(sb&&sGo?1:0):gPace(), paceW=spr?(sb?Math.min(SN,SN*sT*10/sb):0):gp*(T-left+secT)/60, bob=lo?0:Math.sin(t*2.4)*1.6;
    if(gp&&st=='play'){ const gw=paceW, gx=Math.max(-70,Math.min(SW+70,CX+gw*STEP-scroll)); canoe(g,gx,90,.8,'birch',0,true);
      if(gx>-40&&gx<SW+40){ g.font='700 10px '+A.font; g.textAlign='center'; g.fillStyle='#234A3C'; g.fillText('BEST',gx,74); } }
    canoe(g,CX,102+bob,1,skNow(),strokeT>0?(1-strokeT/.3)*TAU-Math.PI/2:-Math.PI/2,false);
    for(const p of parts){ g.globalAlpha=Math.min(1,p.life/.25); g.fillStyle=p.col; g.strokeStyle=INK; g.lineWidth=1.4; g.beginPath(); g.arc(p.x,p.y,p.sz,0,TAU); g.fill(); g.stroke(); } g.globalAlpha=1;
    for(const q of pops){ g.globalAlpha=Math.min(1,q.life/.3); txt(q.txt,q.x,q.y-(1-q.life)*22,14,'800',q.col); } g.globalAlpha=1;
    /* the top line: words, words a minute, the clock */
    const wpm=nts?(sT>=1?Math.round(nCh*12/sT):0):spr?(sT>=1?Math.round(typed*60/sT):0):Math.round(typed/((T-left)||1)*60); if(spr){ pill(8,7,112,'WORDS',pg+'/'+NWd); pill(126,7,78,'WPM',st=='play'||st=='done'?wpm:0); } else { pill(8,7,96,'WORDS',typed); } if(!spr)pill(110,7,86,'WPM',st=='play'||st=='done'?wpm:0);
    rr(g,268,7,204,22,11); g.fillStyle=PAPER; g.fill(); g.strokeStyle=INK; g.lineWidth=2.4; g.stroke();
    const fr=spr?pg/NWd:Math.max(0,Math.min(1,(left-(st=='play'?secT:0))/T)), low=!spr&&st=='play'&&left<=5, blink=low&&!lo&&Math.floor(t*4)%2==0;
    if(fr>0){ rr(g,272,11,Math.max(8,146*fr),14,7); g.fillStyle=low?(blink?'#E0503C':'#B4483C'):'#3F8F5A'; g.fill(); }
    g.textAlign='right'; g.font='800 14px '+A.font; g.fillStyle=low?'#B4483C':'#015640'; g.fillText(les?(errs==1?'1 slip':errs+' slips'):spr?fmtT(sT*10):left+' s',464,23);
    if(spr&&st=='play'&&!sGo&&!paused)txt(nts?(nv?'CAMP TALK: ':'TRAIL NOTES: ')+NN+' sentences':les?'LESSON '+(li+1)+': '+LES[li].n:'SPRINT: '+SN+' words',10,46,11,'700','#F6E3A1','left');
    if(gp&&st=='play'){ const d=typed-Math.floor(paceW); g.font='700 11px '+A.font; g.textAlign='left'; txt(d>0?'Ahead of your best by '+d:d<0?'Your best is '+(-d)+' ahead':'Level with your best',10,46,11,'700',d>=0?'#F6E3A1':PAPER,'left'); }
    if(ban){ g.globalAlpha=Math.min(1,ban.life/.3,(ban.t0-ban.life)/.15+.2); txt(ban.txt,SW/2+40,50,ban.txt.length>18?15:18,'800','#F6E3A1'); g.globalAlpha=1; }
    g.restore(); };
  const burst=(x,y,n,cols)=>{ if(A.lowFx)return; for(let i=0;i<n;i++){ const a=-Math.PI*Math.random(), v=40+Math.random()*90; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.3,col:cols[i%cols.length],sz:2+Math.random()*2}); } if(parts.length>60)parts.splice(0,parts.length-60); };
  const pop=(x,y,s,col)=>{ pops.push({x,y,txt:s,col,life:1}); if(pops.length>4)pops.shift(); };
  const banner=s=>{ if((ban&&ban.txt==s)||banQ.indexOf(s)>=0)return; banQ.push(s); if(banQ.length>5)banQ.shift(); };   /* 48k: five wait, and a line that is showing or waiting is not said again */
  /* ---- the words, the box, the keyboard picture ---- */
  const wordsEl=mk('div','box-sizing:border-box;margin:6px 16px 0;padding:4px 8px;height:122px;overflow:hidden;font-size:22px;line-height:37px;font-weight:500;color:#868687;background:'+PAPER+';border:2.5px solid '+INK+';border-radius:12px'); wordsEl.dataset.gp='ty-words'; b.appendChild(wordsEl);
  const inp=mk('input','box-sizing:border-box;display:block;margin:8px 16px 0;width:448px;height:46px;font-family:'+A.font+';font-size:22px;padding:6px 14px;border-radius:12px;border:3px solid #015640;outline:none;background:#fff;color:#121313;user-select:text;-webkit-user-select:text');
  inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('autocapitalize','off'); inp.setAttribute('autocorrect','off'); inp.setAttribute('aria-label','Type the word here'); inp.dataset.gp='ty-input'; inp.disabled=true; b.appendChild(inp);
  const hint=mk('div','margin:5px 16px 0;height:18px;font-size:13px;font-weight:700;color:#015640;text-align:center;white-space:nowrap;overflow:hidden'); hint.dataset.gp='ty-hint'; b.appendChild(hint);
  const KEYEL={}; const kb=mk('div','position:relative;margin:3px auto 0;width:432px;height:128px'); kb.dataset.gp='ty-kb';
  if(!TOUCH){ ['qwertyuiop','asdfghjkl;','zxcvbnm,./'].forEach((row,r)=>{ row.split('').forEach((ch,i)=>{ const home=r==1&&i!=4&&i!=5, k=mk('div','position:absolute;box-sizing:border-box;left:'+(r*14+i*38)+'px;top:'+(r*32)+'px;width:34px;height:28px;border:2px solid '+INK+';border-radius:7px;background:'+(home?'#EDE4C8':PAPER)+';color:#015640;font-size:14px;font-weight:700;line-height:24px;text-align:center',ch.toUpperCase());
        if(ch=='f'||ch=='j')k.appendChild(mk('div','position:absolute;left:11px;bottom:2px;width:8px;height:2.5px;border-radius:2px;background:'+INK)); kb.appendChild(k); KEYEL[ch]=k; }); });
    const sp=mk('div','position:absolute;box-sizing:border-box;left:100px;top:96px;width:214px;height:26px;border:2px solid '+INK+';border-radius:7px;background:'+PAPER+';color:#015640;font-size:12px;font-weight:700;line-height:22px;text-align:center','SPACE'); kb.appendChild(sp); KEYEL[' ']=sp;
    const bk=mk('div','position:absolute;box-sizing:border-box;left:384px;top:0;width:48px;height:28px;border:2px solid '+INK+';border-radius:7px;background:'+PAPER+';color:#015640;font-size:11px;font-weight:700;line-height:24px;text-align:center','BACK'); kb.appendChild(bk); KEYEL.back=bk;
    /* 48k: SHIFT and ENTER, the two keys the trail notes need */
    const sh=mk('div','position:absolute;box-sizing:border-box;left:0;top:96px;width:94px;height:26px;border:2px solid '+INK+';border-radius:7px;background:'+PAPER+';color:#015640;font-size:11px;font-weight:700;line-height:22px;text-align:center','SHIFT'); sh.dataset.gp='ty-shift'; kb.appendChild(sh); KEYEL.shift=sh;
    const en=mk('div','position:absolute;box-sizing:border-box;left:394px;top:32px;width:38px;height:28px;border:2px solid '+INK+';border-radius:7px;background:'+PAPER+';color:#015640;font-size:9px;font-weight:700;line-height:24px;text-align:center','ENTER'); en.dataset.gp='ty-enter'; kb.appendChild(en); KEYEL.enter=en; }
  else kb.appendChild(mk('div','padding:26px 20px 0;font-size:14px;line-height:1.4;font-weight:500;color:#015640;text-align:center','Tap the white box to bring up your keyboard. Every right word paddles the canoe on.'));
  b.appendChild(kb);
  const frame=mk('div','position:absolute;inset:0;border:4px solid '+INK+';border-radius:12px;pointer-events:none;z-index:8'); b.appendChild(frame);
  /* 46g: a Pause button (a race could only be paused by leaving the window). It is the same pause: the words are hidden and no time is won. */
  const pBtn=mk('button','position:absolute;left:207px;top:7px;width:56px;height:22px;box-sizing:border-box;border:2.4px solid '+INK+';border-radius:11px;background:'+PAPER+';color:#015640;font-family:'+A.font+';font-weight:700;font-size:10px;line-height:17px;padding:0;cursor:pointer;display:none;z-index:2'); pBtn.dataset.gp='ty-pause'; pBtn.tabIndex=-1; pBtn.setAttribute('aria-label','Pause');
  pBtn.innerHTML='<svg viewBox="0 0 10 10" width="9" height="9" style="vertical-align:-1px;margin:0 4px 0 0"><rect x="1" y="0.5" width="3" height="9" rx="1" fill="'+INK+'"/><rect x="6" y="0.5" width="3" height="9" rx="1" fill="'+INK+'"/></svg>PAUSE'; pBtn.onclick=e=>{ e.stopPropagation(); if(st=='play'&&!paused)pause(); }; b.appendChild(pBtn);
  let litK=null; const light=k=>{ if(litK==k)return; if(litK&&KEYEL[litK]){ const e=KEYEL[litK], home='asdfjkl;'.indexOf(litK)>=0&&litK.length==1; e.style.background=home?'#EDE4C8':PAPER; e.style.boxShadow=fSh(litK); } litK=k; if(k&&KEYEL[k]){ KEYEL[k].style.background=k=='back'?'#F3C9BD':'#D5F367'; KEYEL[k].style.boxShadow='0 0 0 2px #E2B84A'+(fSh(k)!='none'?','+fSh(k):''); } };
  /* 44t: in a lesson every key carries the colour of its finger */
  const fSh=k=>mode=='l'&&k.length==1&&fOf(k)>=0?'inset 0 -5px 0 '+FCOL[fOf(k)]:'none', paintK=()=>{ for(const k in KEYEL)if(k!=litK)KEYEL[k].style.boxShadow=fSh(k); };
  let shOn=false; const shiftK=on=>{ on=!!on; if(on==shOn||!KEYEL.shift)return; shOn=on; KEYEL.shift.style.background=on?'#D5F367':PAPER; KEYEL.shift.style.boxShadow=on?'0 0 0 2px #E2B84A':'none'; };
  const cur=()=>line[wi]||'';
  /* 48k: the panel of a trail note: one whole sentence, letter by letter, capitals as they are */
  const refreshN=()=>{ wordsEl.textContent=''; fingH=''; const w=cur(), v=st=='play'?inp.value:''; let n=0; while(n<v.length&&n<w.length&&v[n]==w[n])n++; const bad=v.length>n, on=st=='play'&&!paused; if(on)slipS(bad);
    if(st=='play'){ nW=nBase+w.slice(0,n).split(' ').length-1; nCh=nChB+n;
      const hd=mk('div','font-size:12px;line-height:18px;font-weight:700;color:#6B5F55','Sentence '+Math.min(NN,wi+1)+' of '+NN+'. Type it as it stands, then press Enter.'); hd.dataset.gp='ty-nhead'; wordsEl.appendChild(hd);
      const s=mk('div','margin:3px 0 0;padding:2px 7px;border-radius:7px;font-size:21px;line-height:30px;font-weight:700;color:#015640;white-space:pre-wrap;background:'+(bad?'#F3C9BD':'#D5F367')+';box-shadow:0 0 0 2px '+INK); s.dataset.gp='ty-cur'; s.dataset.bad=bad?'1':'0';
      if(n)s.appendChild(mk('span','color:#3F8F5A',w.slice(0,n))); if(n<w.length){ const ch=w.charAt(n); s.appendChild(mk('span','border-bottom:3px solid '+(bad?'#B4483C':'#015640'),ch==' '?'\u00a0':ch)); s.appendChild(document.createTextNode(w.slice(n+1))); }
      wordsEl.appendChild(s); if(wi+1<line.length){ const nx=mk('div','margin:5px 0 0;padding:0 7px;font-size:14px;line-height:18px;font-weight:500;color:#868687;white-space:nowrap;overflow:hidden','Next: '+line[wi+1]); nx.dataset.gp='ty-nnext'; wordsEl.appendChild(nx); }
      if(on){ const ch=w.charAt(n), qm=ch=='?', cap=!bad&&n<w.length&&(qm||ch!=ch.toLowerCase()); light(bad?'back':n>=w.length?'enter':qm?'/':ch.toLowerCase()); shiftK(cap); inp.style.borderColor=bad?'#B4483C':'#015640';
        hint.textContent=inp.dataset.slip=='1'?'Not quite: fix the sentence, then press Enter again':bad?'A slip: Backspace takes it away':n>=w.length?'All of it: now press Enter':qm&&cap?(TOUCH?'The question mark ends the question':'Hold Shift and press / for the question mark'):cap?(TOUCH?'Tap':'Hold')+' Shift for the capital '+ch:!sGo?'The stopwatch starts with your first letter':ch=='.'?'The full stop ends the sentence':ch==','?'A comma, then a space':'Capitals, commas and full stops count'; } }
    if(!on){ light(null); shiftK(false); hint.textContent=''; } pBtn.style.display=on?'':'none'; };
  const refresh=()=>{ if(mode=='n'){ refreshN(); return; } shiftK(false); wordsEl.textContent=''; fingH=''; const a=Math.max(0,wi-2), v=st=='play'?inp.value.toLowerCase():'';
    for(let i=a;i<Math.min(line.length,wi+14);i++){ const w=line[i], s=mk('span','display:inline-block;margin:0 6px 0 0;padding:0 6px;border-radius:7px;line-height:30px');
      if(i<wi){ if(res[i]===0){ s.style.color='#B4483C'; s.style.textDecoration='line-through'; s.dataset.miss='1'; } else s.style.color='#3F8F5A'; s.textContent=w; }
      else if(i==wi&&(st=='play'||st=='saved')){ let n=0; while(n<v.length&&n<w.length&&v[n]==w[n])n++; const bad=v.length>n; s.dataset.gp='ty-cur'; s.dataset.bad=bad?'1':'0'; s.style.background=bad?'#F3C9BD':'#D5F367'; s.style.boxShadow='0 0 0 2px '+INK; s.style.color='#015640'; s.style.fontWeight='700';
        if(n)s.appendChild(mk('span','color:#3F8F5A',w.slice(0,n))); if(n<w.length){ s.appendChild(mk('span','border-bottom:3px solid '+(bad?'#B4483C':'#015640'),w.charAt(n))); s.appendChild(document.createTextNode(w.slice(n+1))); }
        if(st=='play'&&!paused){ slipS(bad); const nk=bad?'back':n>=w.length?' ':w.charAt(n); light(nk); if(mode=='l'&&!TOUCH)fingH=nk=='back'?'Back: right little finger':nk==' '?'Space: either thumb':fOf(nk)>=0?nk.toUpperCase()+': '+FN[fOf(nk)]:''; inp.style.borderColor=bad?'#B4483C':'#015640'; } }
      else s.textContent=w;
      wordsEl.appendChild(s); }
    if(st!='play'||paused)light(null); pBtn.style.display=st=='play'&&!paused?'':'none';
    hint.textContent=st!='play'||paused?'':mode=='l'&&inp.dataset.slip!='1'&&fingH?fingH:mode=='s'&&!sGo?'The stopwatch starts with your first letter':mode!='c'&&inp.dataset.slip=='1'?'Not quite: fix the word, then hand it in again':streak>=3?streak+' right in a row':TOUCH?'Type the green word, then tap space':'Type the green word, then press Space'; };
  const grow=()=>{ if(mode!='c')return; while(line.length<wi+30)line.push(pool[Math.random()*pool.length|0]); };
  /* a word is handed in (Space, or Enter): the old rule, but capital letters count the same and an empty box hands nothing in */
  /* 48k: a trail note is handed in with Enter. It must be right, capitals and all, before the canoe moves on; spaces after the full stop do not matter. */
  const submitN=()=>{ if(st!='play'||paused)return; const v=String(inp.value).replace(/\s+$/,''); if(!v)return;
    if(v===cur()){ inp.value=''; inp.dataset.slip='0'; typed++; res[wi]=1; nBase+=wc(cur()); nChB+=cur().length; nW=nBase; nCh=nChB; streak++; if(streak>mxs)mxs=streak; A.sfx('blip'); strokeT=.3; burst(CX+26,112,8,['#FBF7EE','#CFE6E0']); if(typed<NN)banner((NN-typed)+' TO GO'); wi++; if(typed>=NN)finishN(); else refresh(); }
    else { errs++; streak=0; inp.dataset.slip='1'; A.sfx('bad'); pop(CX+34,74,'TRY AGAIN','#F3C9BD'); if(!A.lowFx)shT=.25; refresh(); } };
  const submit=v=>{ if(st!='play')return; if(mode=='n'){ submitN(); return; } v=String(v).trim().toLowerCase(); const raw=String(inp.value).trim(); inp.value=''; if(!v){ refresh(); return; }
    if(mode!='c'){ const SN=NW(); /* 44t: a lesson follows the same rule with its own count.  42s: a sprint word must be right before the canoe moves on; a wrong one stays in the box to be fixed */
      if(v==cur()){ inp.dataset.slip='0'; typed++; res[wi]=1; streak++; if(streak>mxs)mxs=streak; A.sfx('blip'); strokeT=.3; burst(CX+26,112,6,['#FBF7EE','#CFE6E0']); if(typed%5==0&&typed<SN)banner((SN-typed)+' TO GO'); wi++; if(typed>=SN){ if(mode=='l')finishL(); else finishS(); } else refresh(); }
      else { errs++; streak=0; inp.value=raw; inp.dataset.slip='1'; A.sfx('bad'); pop(CX+34,74,'TRY AGAIN','#F3C9BD'); if(!A.lowFx)shT=.25; refresh(); }
      return; }
    if(v==cur()){ typed++; res[wi]=1; streak++; if(streak>mxs)mxs=streak; A.sfx('blip'); strokeT=.3; pop(CX+34,74,'+10',PAPER); burst(CX+26,112,6,['#FBF7EE','#CFE6E0']);
      if(streak%5==0){ banner(streak+' IN A ROW'); A.tone(660+Math.min(8,streak/5)*70,.09,'square',.045,.12); } if(typed%10==0)burst(CX,96,10,['#E2B84A','#FBF7EE']);
      { const m=tierOf(MED[0],Math.round(typed*60/T)); if(m>medSaid&&!A.immortal&&!recBad){ medSaid=m; banner(MN[m].toUpperCase()+' MEDAL REACHED'); A.tone(880,.1,'triangle',.05,.1); burst(CX,90,12,[MC[m],'#FBF7EE']); } } }   /* 46g: said once, only for a medal you do not hold yet */
    else { errs++; res[wi]=0; streak=0; A.sfx('bad'); pop(CX+34,74,'MISS','#F3C9BD'); if(!A.lowFx)shT=.25; }
    wi++; grow(); api.score(typed*10); refresh(); };
  inp.addEventListener('input',()=>{ if(st!='play'){ inp.value=''; return; } const v=inp.value; if(mode=='n'){ if(!sGo&&v.trim()){ sGo=true; lastNow=performance.now(); } inp.dataset.slip='0'; refresh(); return; } if(mode!='c'){ if(!sGo&&v.trim()){ sGo=true; lastNow=performance.now(); } if(inp.dataset.slip=='1'&&!/\s$/.test(v))inp.dataset.slip='0'; } if(/\s$/.test(v))submit(v); else refresh(); });
  inp.addEventListener('keydown',e=>{ if(e.key=='Enter'&&st=='play'&&!paused&&!e.repeat){ e.preventDefault(); submit(inp.value); } });
  inp.addEventListener('paste',e=>e.preventDefault()); inp.addEventListener('drop',e=>e.preventDefault());
  const refocus=e=>{ if(st=='play'&&!paused&&!helpOpen&&e.target!=inp){ e.preventDefault(); inp.focus(); } }; b.addEventListener('pointerdown',refocus);
  /* ---- screens ---- */
  const closeScr=()=>{ if(scr){ scr.remove(); scr=null; } };
  const screen=(big,lines,btns)=>{ closeScr(); scr=mk('div','position:absolute;inset:0;background:rgba(1,66,50,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:#fff;text-align:center;z-index:5;padding:0 22px;box-sizing:border-box'); scr.dataset.gp='ty-screen';
    scr.appendChild(mk('div','font-size:'+(big.length>12?32:40)+'px;font-weight:800;line-height:1.05;color:#F6E3A1;margin:0 0 4px',big));
    lines.forEach(s=>scr.appendChild(mk('div','font-size:15px;font-weight:500;line-height:1.25',s)));
    const row=mk('div','display:flex;gap:'+(btns.length>3?6:10)+'px;margin:10px 0 0;flex-wrap:wrap;justify-content:center');
    btns.forEach(q=>{ const bt=mk('button','border:3px solid '+INK+';border-radius:999px;padding:9px '+(btns.length>3?13:20)+'px;font-family:'+A.font+';font-weight:700;font-size:16px;cursor:pointer;background:'+(q[2]?PAPER:'#D5F367')+';color:#015640',q[0]); bt.dataset.gp=q[3]; if(q[4]){ bt.dataset.locked='1'; const lk=mk('span','display:inline-block;vertical-align:-3px;margin:0 6px 0 0'); lk.innerHTML=LOCK; bt.insertBefore(lk,bt.firstChild); } bt.onclick=e=>{ e.stopPropagation(); if(overT>0||helpOpen)return; q[1](bt); }; row.appendChild(bt); });
    scr.appendChild(row); b.appendChild(scr); };
  /* 46g: the medal held in this game above the title (an empty dashed ring when none) */
  const scrMedal=e=>{ if(!scr||recBad)return; const c=medCv(medalOf(e),13); c.dataset.gp='ty-endmed'; c.dataset.md=e.k; c.style.margin='0 auto -4px'; scr.insertBefore(c,scr.firstChild);
    /* 50u: the medal line is a button: it opens the Medals page */
    const want=mdLines(e,endInfo&&st=='done'?endInfo:null)[0], go=ev=>{ ev.stopPropagation(); if(overT>0||helpOpen||!canHelp())return; openHelp(3); }; c.style.cursor='pointer'; c.onclick=go;
    const d=[...scr.children].find(x=>x.tagName=='DIV'&&want&&x.textContent==want); if(d){ const bt=mk('button','border:2px solid #F6E3A1;border-radius:999px;background:rgba(251,247,238,.1);color:#fff;font-family:'+A.font+';font-size:14px;font-weight:700;line-height:1.2;padding:3px 12px;margin:1px 0;cursor:pointer',want); bt.dataset.gp='ty-mline'; bt.onclick=go; scr.replaceChild(bt,d); } };
  const mdLines=(e,i)=>[i&&i.newMd?'New: the '+i.newMd.replace(' medal: ',' ')+' medal!':medLine(e),i&&i.loon?'New canoe: Night Loon!':''];
  const tap=TOUCH?'Tap Start':'Press Enter or Space';
  const LOCK='<svg viewBox="0 0 16 18" width="14" height="16"><path d="M4.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke="'+INK+'" stroke-width="2.2" stroke-linecap="round"/><rect x="2" y="8" width="12" height="9" rx="2.5" fill="#E2B84A" stroke="'+INK+'" stroke-width="2.2"/></svg>';
  const lBtn=()=>['Lessons',()=>openHelp(2),1,'ty-lessons'], KL=TOUCH?[]:['H opens How to play, S the Sprint, L the lessons, N the notes.'];
  const sBtn=()=>sOpen()?['Sprint',()=>startS(),1,'ty-sprint']:['Sprint',()=>openHelp(1),1,'ty-sprint',1];
  const showStart=()=>{ st='idle'; screen('TYPING RACE',['Type the green word, then '+(TOUCH?'tap':'press')+' space.','Every right word paddles your canoe on: 10 points.','A missed word scores nothing and costs 5 at the end.','Easy is longer with short words. Hard is shorter with long ones.',tap+' to start. The clock starts at once.'].concat(KL,mdLines(MED[0])).filter(Boolean),[['Start',()=>start(),0,'ty-start'],sBtn(),lBtn(),['How to play',()=>openHelp(),1,'ty-help']]); scrMedal(MED[0]); refresh(); };
  const showSaved=()=>{ st='saved'; askNew=0; screen('SAVED RACE',[R0.left+' seconds left, '+R0.typed+' right words so far.',(TOUCH?'Tap Go on':'Press Enter or Space')+' and the clock runs again at once.'],[['Go on',()=>start(R0),0,'ty-resume'],['New race',bt=>{ if(t<askNew){ start(); } else { askNew=t+3; bt.textContent='Sure? '+PRESS+' again'; } },1,'ty-new'],['How to play',()=>openHelp(),1,'ty-help']]); refresh(); };
  const showEnd=()=>{ const e=endInfo; screen(e.wpm+' WPM',[e.typed+' right words, '+e.errs+' missed. Score '+e.sc+'.','Most in a row: '+e.mx+'. '+(e.acc!=null?e.acc+' in 100 words were right.':''),e.newBest?'NEW BEST for '+e.dn+'!':(e.best?'Your best for '+e.dn+': '+e.best+' WPM.':''),e.newSk?'New canoe: '+e.newSk+'!':'',e.newS?'New: the Sprint is open!':''].concat(mdLines(MED[0],e),[TOUCH?'':'Press Enter to race again.']).filter(Boolean),[['Race again',()=>start(),0,'ty-again'],sBtn(),lBtn(),['How to play',()=>openHelp(),1,'ty-help']]); scrMedal(MED[0]); };
  const showEndS=()=>{ const e=endInfo; screen(fmtT(e.tt),[SN+' words, '+(e.errs==1?'1 slip':e.errs+' slips')+'. '+e.wpm+' WPM.',e.newBest?'NEW BEST sprint for '+e.dn+'!':'Your best sprint for '+e.dn+': '+fmtT(e.best)+'.',e.newSk?'New canoe: '+e.newSk+'!':''].concat(mdLines(MED[1],e),['A sprint pays no points and no tickets.',TOUCH?'':'Press Enter to sprint again.']).filter(Boolean),[['Sprint again',()=>startS(),0,'ty-sagain'],['Race',()=>start(),1,'ty-race'],['How to play',()=>openHelp(1),1,'ty-help']]); scrMedal(MED[1]); };
  const tick=()=>{ if(st!='play'||mode!='c'||paused)return; left--; secT=0; if(left<T)fresh=true; if(left<=5&&left>0)A.tone(520,.05,'square',.03,.07); if(left==10)banner('10 SECONDS'); if(left<=0)finish(); };
  const start=R=>{ wasBad=false; mode='c'; paintK(); paused=false; clearTimeout(rt); inp.dataset.slip='0'; wordsEl.style.visibility=''; closeScr(); clearInterval(iv); pool=mkPool(); res={}; parts.length=0; pops.length=0; banQ.length=0; ban=null; endInfo=null; streak=0; mxs=0; scroll=0; secT=0;
    if(R){ T=R.T; left=R.left; typed=R.typed; errs=R.errs; line=R.line.slice(); wi=R.wi; streak=R.sk>0?Math.floor(R.sk):0; mxs=Math.max(streak,R.mx>0?Math.floor(R.mx):0); scroll=typed*STEP; }
    else { T=A.D(45,30,25); left=T; typed=0; errs=0; wi=0; line=[...Array(60)].map(()=>pool[Math.random()*pool.length|0]); }
    dk=(T>=45?'e':T>=30?'n':'h')+((A.edu&&A.edu.on)?'l':''); newMd=''; loonNew=false; medSaid=Math.max(medalOf(MED[0]),R?tierOf(MED[0],Math.round(typed*60/T)):0); R0=null; grow(); st='play'; api.score(typed*10); inp.disabled=false; inp.value=''; inp.style.borderColor='#015640'; refresh(); setTimeout(()=>{ if(st=='play'&&!helpOpen)inp.focus(); },50); try{ inp.focus(); }catch(e){}
    iv=setInterval(tick,1000); };
  /* 42s: the Sprint. No api.score, api.over or stat: it pays nothing and never touches the race's records or the saved race. */
  const startS=()=>{ if(!sOpen()||st=='saved'||st=='play')return; wasBad=false; mode='s'; paintK(); paused=false; clearTimeout(rt); clearInterval(iv); iv=null; closeScr(); wordsEl.style.visibility=''; pool=mkPool(); res={}; parts.length=0; pops.length=0; banQ.length=0; ban=null; endInfo=null; streak=0; mxs=0; scroll=0; secT=0;
    typed=0; errs=0; wi=0; sT=0; sGo=false; line=[]; while(line.length<SN){ const w=pool[Math.random()*pool.length|0]; if(pool.length<2||w!=line[line.length-1])line.push(w); }
    dk=A.D('e','n','h')+((A.edu&&A.edu.on)?'l':''); st='play'; inp.disabled=false; inp.value=''; inp.dataset.slip='0'; inp.style.borderColor='#015640'; refresh(); setTimeout(()=>{ if(st=='play'&&!helpOpen&&!paused)inp.focus(); },50); try{ inp.focus(); }catch(e){} };
  const finishS=()=>{ doneAt=t; inp.disabled=true; inp.value=''; try{ inp.blur(); }catch(e){} const tt=Math.max(10,Math.round(sT*10)), pb=rn('sp_'+dk), g0=rn('sg'), md0=medalOf(MED[1]), mp0=mPts(); st='done'; overT=.7; banQ.length=0; ban=null;
    if(!pb||tt<pb)REC['sp_'+dk]=tt; addR('sg',1); if(!errs)addR('sc',1);
    const got=SK.filter(s=>s.m==1&&s.need>g0&&s.need<=rn('sg')).pop(); if(got&&!A.immortal)REC.pk=got.k; gotMedal(MED[1],md0,mp0); saveRec();
    endInfo={s:1,newMd,loon:loonNew,tt,errs,wpm:Math.round(SN*600/tt),mx:mxs,best:pb&&pb<tt?pb:tt,newBest:!!pb&&tt<pb,newSk:got?got.n:'',dn:A.D('Easy','Normal','Hard')+(dk.length>1?' with Learning on':'')};
    A.tone(660,.09,'square',.045); setTimeout(()=>{ try{ A.tone(880,.14,'square',.045); }catch(e){} },110); burst(CX,90,endInfo.newBest||got?24:12,['#E2B84A','#FBF7EE','#3F8F5A']); refresh(); showEndS(); };
  /* 44t: Key Lessons. No api.score, api.over or stat: a lesson pays nothing, is never a saved game and never touches the race's or the sprint's records. */
  const startL=i=>{ i=i|0; if(i<0||i>3||!lOpen(i)||st=='saved'||st=='play')return; wasBad=false; mode='l'; li=i; paintK(); paused=false; clearTimeout(rt); clearInterval(iv); iv=null; closeScr(); wordsEl.style.visibility=''; pool=LES[i].w||words.filter(w=>w.length<=6); res={}; parts.length=0; pops.length=0; banQ.length=0; ban=null; endInfo=null; streak=0; mxs=0; scroll=0; secT=0;
    typed=0; errs=0; wi=0; sT=0; sGo=false; line=[]; while(line.length<LN){ const w=pool[Math.random()*pool.length|0]; if(w!=line[line.length-1])line.push(w); }
    st='play'; inp.disabled=false; inp.value=''; inp.dataset.slip='0'; inp.style.borderColor='#015640'; refresh(); setTimeout(()=>{ if(st=='play'&&!helpOpen&&!paused)inp.focus(); },50); try{ inp.focus(); }catch(e){} };
  const finishL=()=>{ doneAt=t; inp.disabled=true; inp.value=''; try{ inp.blur(); }catch(e){} const stars=starOf(errs), b0=rn('l'+li), d0=lDone(), md0=medalOf(MED[2]), mp0=mPts(); st='done'; overT=.7; banQ.length=0; ban=null;
    upR('l'+li,stars); addR('lg',1);
    const got=SK.filter(s=>s.m==2&&d0<s.need&&lDone()>=s.need).pop(); if(got&&!A.immortal)REC.pk=got.k; gotMedal(MED[2],md0,mp0); saveRec();
    endInfo={l:1,newMd,loon:loonNew,li,stars,errs,best:Math.max(b0,stars),newBest:b0>0&&stars>b0,newL:b0==0&&li<3?li+1:0,newSk:got?got.n:''};
    A.tone(660,.09,'square',.045); setTimeout(()=>{ try{ A.tone(880,.14,'square',.045); }catch(e){} },110); burst(CX,90,stars==3||got?24:12,['#E2B84A','#FBF7EE','#3F8F5A']); refresh(); paintK(); showEndL(); };
  const lNext=()=>li<3&&lOpen(li+1);
  /* 48k: Trail Notes. No api.score, api.over or stat: notes pay nothing, are never a saved game and never touch the race's, the sprint's or the lessons' records. WPM here counts five letters as a word. */
  const startN=v=>{ v=v?1:0; if(!(v?tOpen():nOpen())||st=='saved'||st=='play')return; nv=v; wasBad=false; mode='n'; paintK(); paused=false; clearTimeout(rt); clearInterval(iv); iv=null; closeScr(); wordsEl.style.visibility=''; res={}; parts.length=0; pops.length=0; banQ.length=0; ban=null; endInfo=null; streak=0; mxs=0; scroll=0; secT=0;
    typed=0; errs=0; wi=0; sT=0; sGo=false; nW=0; nBase=0; nCh=0; nChB=0; { const a=(nv?TALK:NOTES).slice(); line=[]; while(line.length<NN)line.push(a.splice(Math.random()*a.length|0,1)[0]); } nTot=line.reduce((s,x)=>s+wc(x),0);
    st='play'; inp.disabled=false; inp.value=''; inp.dataset.slip='0'; inp.style.borderColor='#015640'; refresh(); setTimeout(()=>{ if(st=='play'&&!helpOpen&&!paused)inp.focus(); },50); try{ inp.focus(); }catch(e){} };
  const finishN=()=>{ doneAt=t; inp.disabled=true; inp.value=''; try{ inp.blur(); }catch(e){} const tt=Math.max(10,Math.round(sT*10)), wpm=Math.max(1,Math.round(nChB*120/tt)), stars=starOf(errs), K=nv?['qb','qst','qg','q3']:['nb','nst','ng','n3'], b0=rn(K[0]), s0=rn(K[1]), g0=rn(K[2]), t0=tOpen(); st='done'; overT=.7; banQ.length=0; ban=null;
    upR(K[0],wpm); upR(K[1],stars); addR(K[2],1); if(!errs)addR(K[3],1);
    const got=nv?SK.filter(s=>s.m==4&&g0<s.need&&rn('qg')>=s.need).pop():null; if(got&&!A.immortal)REC.pk=got.k; saveRec();   /* 50u: the talks keep their own four records; three finished talks bring the Blue Heron */
    endInfo={n:1,nv,tt,errs,wpm,stars,best:Math.max(b0,wpm),newBest:b0>0&&wpm>b0,first:b0==0,newSk:got&&!A.immortal?got.n:'',newT:!nv&&!t0&&tOpen()};
    A.tone(660,.09,'square',.045); setTimeout(()=>{ try{ A.tone(880,.14,'square',.045); }catch(e){} },110); burst(CX,90,stars==3?24:12,['#E2B84A','#FBF7EE','#3F8F5A']); refresh(); showEndN(); };
  const showEndN=()=>{ const e=endInfo; screen(e.nv?'TALK DONE':'NOTES DONE',[NN+' sentences in '+fmtT(e.tt)+', '+(e.errs==1?'1 slip':e.errs+' slips')+'.',e.wpm+' WPM, with five letters counted as a word.',e.stars==3?'No slips: 3 stars!':e.stars==2?'2 stars. No slips at all is 3 stars.':'1 star. 3 slips or fewer is 2 stars.',e.newBest?'NEW BEST for '+(e.nv?'camp talk':'trail notes')+'!':e.first?'':'Your best: '+e.best+' WPM.',e.newT?'New: Camp Talk is open on the Lessons page!':'',e.newSk?'New canoe: '+e.newSk+'!':'',e.nv?'Camp talk pays no points and no tickets.':'Trail notes pay no points and no tickets.',TOUCH?'':e.nv?'Press Enter for a new talk.':'Press Enter for new notes.'].filter(Boolean),
    [[e.nv?'New talk':'New notes',()=>startN(e.nv),0,'ty-nagain'],['Lessons',()=>openHelp(2),1,'ty-lessons'],['Race',()=>start(),1,'ty-race']]);
    const sd=mk('div','margin:0 0 2px'); sd.dataset.gp='ty-stars'; sd.dataset.n=String(e.stars); sd.innerHTML=STAR(e.stars,34); scr.insertBefore(sd,scr.children[1]); };
  /* 48k: a paused sprint, lesson or set of notes can be left (asked twice). Nothing is counted and no record moves. */
  const leaveSide=()=>{ if(st!='play'||!paused||mode=='c')return; paused=false; clearTimeout(rt); mode='c'; paintK(); inp.disabled=true; inp.value=''; inp.dataset.slip='0'; wordsEl.style.visibility=''; line=[]; wi=0; typed=0; errs=0; sT=0; sGo=false; nW=0; scroll=0; banQ.length=0; ban=null; streak=0; showStart(); overT=.5; };
  const showEndL=()=>{ const e=endInfo, nx=lNext(); screen('LESSON '+(li+1)+' DONE',[LN+' words, '+(e.errs==1?'1 slip':e.errs+' slips')+'.',e.stars==3?'No slips: 3 stars!':e.stars==2?'2 stars. No slips at all is 3 stars.':'1 star. 3 slips or fewer is 2 stars.',e.newL?'New: Lesson '+(e.newL+1)+' is open: '+LES[e.newL].n+'.':'',e.newSk?'New canoe: '+e.newSk+'!':''].concat(mdLines(MED[2],e),['A lesson pays no points and no tickets.',TOUCH?'':'Press Enter for '+(nx?'the next lesson.':'this lesson again.')]).filter(Boolean),
    (nx?[['Next lesson',()=>startL(li+1),0,'ty-lnext']]:[]).concat([['Again',()=>startL(li),nx?1:0,'ty-lagain'],['Lessons',()=>openHelp(2),1,'ty-lessons'],['Race',()=>start(),1,'ty-race']]));
    const sd=mk('div','margin:0 0 2px'); sd.dataset.gp='ty-stars'; sd.dataset.n=String(e.stars); sd.innerHTML=STAR(e.stars,34); scr.insertBefore(sd,scr.children[1]); scrMedal(MED[2]); };
  /* 42s: leaving the window stops the clock. The words are hidden under the PAUSED screen, so a pause is never a free look ahead; the part of the second that was already gone stays gone. */
  const pause=()=>{ if(st!='play'||paused||(mode=='c'&&left<=0))return; paused=true; frac=secT; clearInterval(iv); iv=null; clearTimeout(rt); inp.disabled=true; try{ inp.blur(); }catch(e){} wordsEl.style.visibility='hidden'; light(null);
    screen('PAUSED',[mode=='n'?typed+' of '+NN+' sentences, '+fmtT(sT*10)+' on the stopwatch.':mode=='l'?typed+' of '+LN+' words of Lesson '+(li+1)+'.':mode=='s'?typed+' of '+SN+' words, '+fmtT(sT*10)+' on the stopwatch.':left+' seconds left, '+(typed==1?'1 right word':typed+' right words')+' so far.','The clock waits for you. The words are hidden until you go on.',TOUCH?'Tap Go on.':'Press Enter or Space to go on.',mode=='c'?'':TOUCH?'Leave, tapped twice, ends it. Nothing is counted.':'L, twice, leaves it. Nothing is counted.'].filter(Boolean),[['Go on',()=>resume(),0,'ty-goon']].concat(mode=='c'?[]:[['Leave',bt=>{ if(t<askNew)leaveSide(); else { askNew=t+3; bt.textContent='Sure? Again'; bt.dataset.sure='1'; } },1,'ty-leave']])); askNew=0; scr.style.background='#014232'; overT=.35; refresh(); };
  const resume=()=>{ if(!paused||st!='play')return; paused=false; closeScr(); wordsEl.style.visibility=''; inp.disabled=false; lastNow=performance.now(); refresh(); try{ inp.focus(); }catch(e){} setTimeout(()=>{ if(st=='play'&&!paused&&!helpOpen)inp.focus(); },50);
    if(mode=='c'){ clearTimeout(rt); rt=setTimeout(()=>{ rt=null; if(st!='play'||paused||mode!='c')return; tick(); if(st=='play')iv=setInterval(tick,1000); },Math.max(0,(1-frac)*1000)); } };
  const onBlur=()=>pause(), onVis=()=>{ if(document.hidden)pause(); }; window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis);
  const finish=()=>{ doneAt=t; clearInterval(iv); iv=null; inp.disabled=true; inp.value=''; try{ inp.blur(); }catch(e){} const wpm=Math.round(typed*60/T), sc=Math.max(0,typed*10-errs*5);
    const pb=rn('bw_'+dk), w0=rn('w'), g0=rn('g'), md0=medalOf(MED[0]), mp0=mPts(); st='done'; overT=.7; banQ.length=0; ban=null;   /* 46g: the last word's banner no longer shows behind the end screen */
    upR('bw_'+dk,wpm); upR('bs',sc); addR('w',typed); addR('g',1); upR('ms',mxs); if(!errs&&typed>=5)addR('cl',1);
    const got=SK.filter(s=>!s.m&&s.need>w0&&s.need<=rn('w')).pop(); if(got&&!A.immortal)REC.pk=got.k; gotMedal(MED[0],md0,mp0); saveRec();
    endInfo={newMd,loon:loonNew,wpm,sc,typed,errs,mx:mxs,acc:typed+errs?Math.round(typed*100/(typed+errs)):null,best:Math.max(pb,wpm),newBest:pb>0&&wpm>pb,newSk:got?got.n:'',newS:g0<NEED_S&&rn('g')>=NEED_S,dn:(T>=45?'Easy':T>=30?'Normal':'Hard')+(dk.length>1?' with Learning on':'')};
    api.stat&&api.stat('wpm',wpm); api.score(sc); api.over(sc); A.sfx('over'); if(endInfo.newBest||got||newMd)burst(CX,90,24,['#E2B84A','#FBF7EE','#3F8F5A']); refresh(); showEnd(); };
  /* ---- How to play card ---- */
  const canHelp=()=>st=='idle'||st=='done'||st=='saved';
  const closeHelp=()=>{ helpOpen=false; kbFoc=false; if(helpEl){ helpEl.remove(); helpEl=null; } };
  const openHelp=pg=>{ if(helpOpen||!canHelp())return; helpOpen=true; helpPage=pg==1?1:pg==2?2:pg==3?3:0;
    helpEl=mk('div','position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp='ty-card';
    const card=mk('div','background:'+PAPER+';border:3px solid '+INK+';border-radius:16px;padding:9px 13px;width:456px;max-height:468px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick=e=>e.stopPropagation(); card.onpointerdown=e=>{ e.stopPropagation(); unring(); }; helpEl.onclick=closeHelp;
    let helpAt=t; const ln2=tx=>card.appendChild(mk('div','font-size:12.5px;line-height:1.28;margin:6px 0 0;text-align:center',tx));
    const ln=(hd,tx)=>{ const d=mk('div','font-size:12.5px;line-height:1.28;margin:0 0 4px'); d.append(mk('b','',hd+' '),document.createTextNode(tx)); card.appendChild(d); };
    const okBtn=()=>{ const ok=mk('button','display:block;margin:7px auto 0;border:none;border-radius:999px;padding:6px 24px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff','Got it'); ok.dataset.gp='ty-ok'; ok.onclick=closeHelp; card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); };
    const head=mk('div','display:flex;align-items:center;justify-content:space-between;margin:0 0 5px'); head.appendChild(mk('div','font-size:18px;font-weight:700',helpPage==3?'Medals':helpPage==2?'Key Lessons':helpPage?'Sprint':'How to play'));
    const tabs=mk('div','display:flex;gap:5px'); [['How to play',0],['Sprint',1],['Lessons',2],['Medals',3]].forEach(q=>{ const on=helpPage==q[1], tb=mk('button','border:2px solid '+INK+';border-radius:999px;padding:2px 8px;white-space:nowrap;font-family:'+A.font+';font-weight:700;font-size:12px;cursor:pointer;color:#015640;background:'+(on?'#D5F367':'#EDE9D8'),q[0]); tb.dataset.tab=String(q[1]); tb.dataset.on=on?'1':'0'; tb.onclick=e=>{ e.stopPropagation(); if(on)return; reopen(q[1],'[data-tab="'+q[1]+'"]',1); }; tabs.appendChild(tb); }); head.appendChild(tabs); card.appendChild(head);
    if(helpPage==3){ /* 46g: the Medals page */
      ln('What they are.','A bronze, a silver and a gold medal for your best race, your best sprint and your lesson stars.');
      ln('Old bests count.','Medals are read from your records on this device, so a best from before is already a medal.');
      ln('No prizes.','Medals pay no points and no tickets. Bronze is 1 medal point, silver 2, gold 3.');
      MED.forEach(e=>{ const m=medalOf(e), v=recBad?0:e.v(), rw=mk('div','display:flex;align-items:center;gap:8px;margin:5px 0 0;padding:3px 8px;background:#EDE9D8;border:2px solid '+INK+';border-radius:10px'); rw.dataset.md=e.k; rw.dataset.m=String(m); rw.dataset.v=String(v);
        rw.appendChild(medCv(m,12)); const nm=mk('div','flex:1 1 0;min-width:0'); nm.append(mk('div','font-size:14px;font-weight:700',e.n),mk('div','font-size:11.5px;line-height:1.2',e.k=='r'?(v?'Best: '+v+' WPM':'No race yet'):e.k=='s'?(v?'Best: '+fmtT(v):'No sprint yet'):v+' of 12 stars')); rw.appendChild(nm);
        e.lim.forEach((L,i)=>{ const got=m>i, tc=mk('div','flex:none;width:76px;text-align:center;font-size:10.5px;font-weight:700;line-height:1.15;opacity:'+(got?1:.6)); tc.dataset.tier=String(i+1); tc.dataset.got=got?'1':'0'; const c=medCv(got?i+1:0,8); c.style.margin='0 auto'; tc.append(c,mk('div','',MN[i+1]),mk('div','font-weight:500;white-space:nowrap',limTxt(e,i))); rw.appendChild(tc); });
        card.appendChild(rw); });
      if(!recBad){ const pts=mPts(), s=SK.find(x=>x.k=='loon'), open=has(s), now=skNow(), bx=mk('div','display:flex;align-items:center;gap:10px;margin:7px 0 0');
        const pt=mk('div','flex:1 1 0;font-size:12.5px;line-height:1.3',open?'Medal points: '+pts+' of 9. The Night Loon canoe is yours.':'Medal points: '+pts+' of 9. The Night Loon canoe is yours at '+LOON_NEED+' medal points.'); pt.dataset.gp='ty-mpts'; pt.dataset.pts=String(pts); bx.appendChild(pt);
        const bt=mk('button','flex:none;width:96px;border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
        const c2=document.createElement('canvas'); c2.width=58*DPR; c2.height=38*DPR; c2.style.cssText='width:58px;height:38px;display:block;margin:0 auto'; const q=c2.getContext('2d'); q.scale(DPR,DPR); canoe(q,29,29,.5,s.k,-Math.PI/2,false);
        bt.append(c2,mk('div','',s.n),mk('div','font-weight:500;font-size:10px',open?(now==s.k?'On':'Pick'):LOON_NEED+' medal points')); bt.onclick=ev=>{ ev.stopPropagation(); if(!open)return; REC.pk=s.k; saveRec(); reopen(3,'[data-sk="'+s.k+'"]',0); }; bx.appendChild(bt);
        { /* 50u: the Blue Heron, for finished camp talks, sits beside it */ const s=SK.find(x=>x.k=='heron'), open=has(s), bt=mk('button','flex:none;width:96px;border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
          const c2=document.createElement('canvas'); c2.width=66*DPR; c2.height=38*DPR; c2.style.cssText='width:66px;height:38px;display:block;margin:0 auto'; const q=c2.getContext('2d'); q.scale(DPR,DPR); canoe(q,35,29,.5,s.k,-Math.PI/2,false);
          bt.append(c2,mk('div','',s.n),mk('div','font-weight:500;font-size:10px',open?(now==s.k?'On':'Pick'):HERON_NEED+' camp talks')); bt.onclick=ev=>{ ev.stopPropagation(); if(!open)return; REC.pk=s.k; saveRec(); reopen(3,'[data-sk="'+s.k+'"]',0); }; bx.appendChild(bt); }
        card.appendChild(bx); }
      if(recBad)ln2('Your records on this device cannot be read, so no medal is shown.');
      okBtn(); return; }
    if(helpPage==2){ /* 44t: the Key Lessons page */
      ln('What it is.','Four short lessons, one for each part of the keyboard. '+LN+' words each, and no clock.');
      ln('Fingers.','Every finger has its own keys, in the colours of the picture. The line under the box names the finger for the next key.');
      ln('Stars.','Every word must be right before the canoe moves on. No slips is 3 stars, 3 slips or fewer is 2 stars, more is 1 star.');
      ln('No prizes.','A lesson pays no points and no tickets. Each one opens the next.');
      const hc=document.createElement('canvas'); hc.width=430*DPR; hc.height=86*DPR; hc.style.cssText='display:block;box-sizing:border-box;width:424px;height:86px;margin:4px auto 0;border:2px solid '+INK+';border-radius:10px;background:#EDE9D8'; hc.dataset.gp='ty-hands'; { const q=hc.getContext('2d'); q.scale(DPR,DPR); q.lineJoin='round'; q.lineCap='round'; q.strokeStyle=INK;
        const HX=[78,112,146,180,250,284,318,352], TOP=[38,31,28,32,32,28,31,38], KS='ASDFJKL;';
        [0,1].forEach(hd=>{ const x0=HX[hd*4]-12, x1=HX[hd*4+3]+12, tx=hd?x0+4:x1-4, dx=hd?-1:1;
          q.lineWidth=19; q.strokeStyle=INK; q.beginPath(); q.moveTo(tx,76); q.lineTo(tx+dx*15,61); q.stroke(); q.lineWidth=14; q.strokeStyle='#F0C9A0'; q.beginPath(); q.moveTo(tx,76); q.lineTo(tx+dx*15,61); q.stroke(); q.strokeStyle=INK; q.lineWidth=2.4;
          for(let f=0;f<4;f++){ const i=hd*4+f; rr(q,HX[i]-9,TOP[i],18,60,9); q.fillStyle=FCOL[i]; q.fill(); q.stroke(); }
          rr(q,x0,64,x1-x0,40,14); q.fillStyle='#F0C9A0'; q.fill(); q.stroke(); });
        for(let i=0;i<8;i++){ rr(q,HX[i]-13,4,26,21,5); q.fillStyle=PAPER; q.fill(); q.lineWidth=2.2; q.stroke(); q.fillStyle=FCOL[i]; q.fillRect(HX[i]-9,19,18,3.5); q.fillStyle='#015640'; q.font='700 12px '+A.font; q.textAlign='center'; q.fillText(KS[i],HX[i],17); }
        rr(q,190,36,50,17,5); q.fillStyle=PAPER; q.fill(); q.stroke(); q.fillStyle='#015640'; q.font='700 9px '+A.font; q.fillText('SPACE',215,48);
        q.font='700 10px '+A.font; q.fillStyle='#6B5F55'; q.textAlign='left'; q.fillText('LEFT',8,80); q.textAlign='right'; q.fillText('RIGHT',422,80); }
      card.appendChild(hc);
      const lg=mk('div','display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:6px 0 0'); lg.dataset.gp='ty-lgrid';
      LES.forEach((L,i)=>{ const open=lOpen(i)&&st!='saved', bt=mk('button','border:2px solid '+INK+';border-radius:10px;background:'+(open?'#D5F367':'#EDE9D8')+';padding:3px 2px 4px;font-family:'+A.font+';font-weight:700;font-size:12px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); bt.dataset.les=String(i); bt.dataset.open=open?'1':'0'; bt.dataset.stars=String(rn('l'+i));
        const sd=mk('div','margin:2px 0'); sd.innerHTML=lOpen(i)?STAR(Math.min(3,rn('l'+i)),15):'<div style="height:15px">'+LOCK.replace('width="14" height="16"','width="13" height="15"')+'</div>';
        bt.append(mk('div','',(i+1)+'. '+L.n),sd,mk('div','font-weight:500;font-size:10px;line-height:1.15',lOpen(i)?L.d:'Finish lesson '+i+' first')); bt.onclick=e=>{ e.stopPropagation(); if(!open||t<helpAt+.35)return; closeHelp(); startL(i); }; lg.appendChild(bt); });
      card.appendChild(lg);
      { /* 48k: Trail Notes sit under the four lessons.  50u: Camp Talk sits beside them, so the row is two buttons */
        const rw=mk('div','display:flex;gap:5px;margin:5px 0 0'); rw.dataset.gp='ty-nrow';
        const half=(gpn,icon,shut,title,sub,fn)=>{ const open=!shut&&st!='saved', nb=mk('button','display:flex;align-items:center;gap:7px;flex:1 1 0;min-width:0;box-sizing:border-box;border:2px solid '+INK+';border-radius:10px;background:'+(open?'#D5F367':'#EDE9D8')+';padding:1px 7px;font-family:'+A.font+';color:#015640;text-align:left;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.6)); nb.dataset.gp=gpn; nb.dataset.open=open?'1':'0'; nb.dataset.shut=shut?'1':'0';
          const ic=mk('span','flex:none;position:relative;width:28px;height:28px'); ic.innerHTML=icon; if(shut){ const lk=mk('span','position:absolute;right:-5px;bottom:-3px'); lk.innerHTML=LOCK.replace('width="14" height="16"','width="11" height="13"'); ic.appendChild(lk); }
          const tx=mk('div','flex:1 1 0;min-width:0'); tx.append(mk('div','font-size:12.5px;line-height:1.15;font-weight:700;white-space:nowrap',title),mk('div','font-size:10.5px;line-height:1.15;font-weight:500;white-space:nowrap;overflow:hidden',sub)); tx.lastChild.dataset.sub='1';
          if(st=='saved'){ tx.lastChild.remove(); ic.style.width=ic.style.height='18px'; const sv=ic.querySelector('svg'); sv.setAttribute('width','18'); sv.setAttribute('height','18'); }   /* a waiting saved race adds a line below: the row gives its second line up so the card still fits */
          nb.append(ic,tx); nb.onclick=e=>{ e.stopPropagation(); if(!open||t<helpAt+.35)return; closeHelp(); fn(); }; rw.appendChild(nb); };
        const bl=(b,s)=>'Best '+rn(b)+' WPM, '+Math.min(3,rn(s))+(rn(s)==1?' star':' stars');
        half('ty-notes',NOTE,!nOpen(),'Trail Notes',!nOpen()?'Open at '+NEED_N+' lessons ('+lDone()+' of '+NEED_N+')':rn('nb')?bl('nb','nst'):NN+' sentences, no clock',()=>startN(0));
        half('ty-talk',TALKI,!tOpen(),'Camp Talk',!tOpen()?'Open at '+NEED_T+' trail notes ('+Math.min(NEED_T,rn('ng'))+' of '+NEED_T+')':rn('qb')?bl('qb','qst'):'Names and question marks',()=>startN(1));
        card.appendChild(rw); }
      ln2(lDone()>=4?'The Maple Leaf canoe is yours. Pick it on the How to play page.':'Finish all 4 lessons to earn the Maple Leaf canoe ('+lDone()+' of 4). Lessons done: '+rn('lg')+'.');
      if(st=='saved'){ const d=mk('div','margin:6px 0 0;font-size:13px;font-weight:700;text-align:center','A saved race is waiting. Go on with it or start a new race first.'); d.dataset.gp='ty-lbusy'; card.appendChild(d); }
      okBtn(); return; }
    if(helpPage==1){ /* the Sprint page */
      ln('What it is.',SN+' words against a stopwatch. The fastest time is your record.');
      ln('The clock.','It starts with your first letter, not before. So take a breath, find the home row, then go.');
      ln('Every word must be right.','A wrong word stays in the box: fix it with Backspace and hand it in again. Each slip is counted, and it costs you time.');
      ln('The finish.','A chequered flag stands at word '+SN+'. The pale canoe is your best sprint.');
      ln('No prizes.','A sprint pays no points and no tickets, and it does not change your race records. It is for practice and for your own best time.');
      const cs=document.createElement('canvas'); cs.width=430*DPR; cs.height=62*DPR; cs.style.cssText='display:block;box-sizing:border-box;width:424px;height:62px;margin:4px auto 0;border:2px solid '+INK+';border-radius:10px;background:#6FA8C4'; cs.dataset.gp='ty-spic'; { const q=cs.getContext('2d'); q.scale(DPR,DPR); q.fillStyle='#CFE6E0'; q.fillRect(0,0,430,20); q.fillStyle='#7FAE6E'; q.fillRect(0,16,430,8); q.strokeStyle=INK; q.lineWidth=2; q.beginPath(); q.moveTo(0,16); q.lineTo(430,16); q.moveTo(0,24); q.lineTo(430,24); q.stroke();
        q.fillStyle='#6E4526'; q.fillRect(337,2,5,24); q.strokeRect(337,2,5,24); for(let i=0;i<4;i++)for(let j=0;j<2;j++){ q.fillStyle=(i+j)%2?INK:PAPER; q.fillRect(342+i*6,3+j*6,6,6); } q.strokeRect(342,3,24,12); for(let i=0;i<3;i++){ q.beginPath(); q.arc(339+(i%2?3:-3),31+i*11,3.6,0,TAU); q.fillStyle=i%2?PAPER:'#C8503C'; q.fill(); q.stroke(); }
        canoe(q,120,52,.5,'birch',0,true); canoe(q,230,52,.5,skNow(),-Math.PI/2,false); }
      card.appendChild(cs);
      card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your sprints on this device'));
      const sg=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:4px'), sp=k=>{ const a=rn('sp_'+k), c=rn('sp_'+k+'l'), m=a&&c?Math.min(a,c):(a||c); return m?fmtT(m):'none'; };
      [['Best Easy',sp('e')],['Best Normal',sp('n')],['Best Hard',sp('h')],['Sprints',rn('sg')],['With no slip',rn('sc')]].forEach(r=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px;text-align:center'); const v=mk('div','font-size:14px;font-weight:700',String(r[1])); v.dataset.srec='1'; d.append(v,mk('div','font-size:10px;line-height:1.15',r[0])); sg.appendChild(d); });
      card.appendChild(sg);
      ln2(rn('sg')>=5?'The Cedar Racer canoe is yours. Pick it on the How to play page.':'Finish 5 sprints to earn the Cedar Racer canoe ('+rn('sg')+' so far).');
      if(!sOpen()){ const d=mk('div','margin:6px 0 0;font-size:13px;font-weight:700;text-align:center;background:#F6E3A1;border:2px solid '+INK+';border-radius:10px;padding:5px','Locked: finish '+NEED_S+' races to open the Sprint ('+rn('g')+' of '+NEED_S+').'); d.dataset.gp='ty-slock'; card.appendChild(d); }
      else if(st=='saved'){ const d=mk('div','margin:6px 0 0;font-size:13px;font-weight:700;text-align:center','A saved race is waiting. Go on with it or start a new race first.'); d.dataset.gp='ty-sbusy'; card.appendChild(d); }
      else { const go=mk('button','display:block;margin:7px auto 0;border:3px solid '+INK+';border-radius:999px;padding:6px 22px;font-family:'+A.font+';font-weight:700;font-size:15px;cursor:pointer;background:#D5F367;color:#015640','Start a sprint'); go.dataset.gp='ty-sgo'; go.onclick=e=>{ e.stopPropagation(); if(t<helpAt+.35)return; closeHelp(); startS(); }; card.appendChild(go); }
      okBtn(); return; }
    ln('Type and hand in.','Type the green word, then press Space or Enter. Capital letters count the same. Backspace fixes a slip.');
    ln('Score.','A right word is 10 points. A missed word scores nothing and takes 5 off at the end, so careful beats fast.');
    ln('The clock.','Easy 45 seconds, Normal 30, Hard 25 with long words.');
    ln('The pace canoe.','The pale canoe is your best race. Stay ahead of it!');
    ln('Home row.','Rest your fingers on A S D F and J K L ; and come back after every reach. F and J have a small bump to feel for.');
    /* a drawn home row */
    let hs='<svg viewBox="0 0 330 34" width="330" height="34" style="display:block;margin:2px auto 0" font-family="'+A.font.replace(/"/g,"'")+'" font-size="14" font-weight="700" text-anchor="middle">';
    'ASDFGHJKL;'.split('').forEach((ch,i)=>{ const hm=i!=4&&i!=5, x=3+i*33; hs+='<rect x="'+x+'" y="3" width="28" height="28" rx="6" fill="'+(hm?'#D5F367':'#EDE9D8')+'" stroke="'+INK+'" stroke-width="2.2"/><text x="'+(x+14)+'" y="21" fill="#015640">'+ch+'</text>'; if(ch=='F'||ch=='J')hs+='<rect x="'+(x+9)+'" y="25" width="10" height="2.6" rx="1.3" fill="'+INK+'"/>'; });
    const hr=mk('div',''); hr.innerHTML=hs+'</svg>'; card.appendChild(hr);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your records on this device'));
    const grid=mk('div','display:grid;grid-template-columns:repeat(4,1fr);gap:4px');
    const bw=k=>Math.max(rn('bw_'+k),rn('bw_'+k+'l'));
    [['Best WPM Easy',bw('e')],['Best WPM Normal',bw('n')],['Best WPM Hard',bw('h')],['Best score',rn('bs')],['Right words',rn('w')],['Races',rn('g')],['Most in a row',rn('ms')],['Races with no miss',rn('cl')]].forEach(r=>{ const d=mk('div','background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px;text-align:center'); const v=mk('div','font-size:14px;font-weight:700',String(r[1])); v.dataset.rec='1'; d.append(v,mk('div','font-size:10px;line-height:1.15',r[0])); grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div','font-size:12.5px;font-weight:700;margin:6px 0 3px','Your canoe (right words typed in all earn more)'));
    const row=mk('div','display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px'), now=skNow();
    SK.filter(s=>s.m!=3&&s.m!=4).forEach(s=>{ const open=has(s), bt=mk('button','border:'+(now==s.k?'3px':'1.5px')+' solid '+INK+';border-radius:10px;background:'+(now==s.k?'#F6E3A1':'#EDE9D8')+';padding:3px 0;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(open?'pointer':'default')+';opacity:'+(open?1:.55)); bt.dataset.sk=s.k; bt.dataset.open=open?'1':'0';
      const c2=document.createElement('canvas'); c2.width=58*DPR; c2.height=38*DPR; c2.style.cssText='width:58px;height:38px;display:block;margin:0 auto'; const q=c2.getContext('2d'); q.scale(DPR,DPR); canoe(q,29,29,.5,s.k,-Math.PI/2,false);
      bt.append(c2,mk('div','',s.n),mk('div','font-weight:500;font-size:10px',open?(now==s.k?'On':'Pick'):s.m==2?'4 lessons':s.need+(s.m?' sprints':' words'))); bt.onclick=e=>{ e.stopPropagation(); if(!open)return; REC.pk=s.k; saveRec(); reopen(0,'[data-sk="'+s.k+'"]',0); }; row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  /* 44t: the keyboard inside the card. Tab and Shift+Tab walk its own buttons in a ring (a red ring shows the place), a redraw keeps the place, a press with the mouse or a finger takes the ring away. */
  const unring=()=>{ kbFoc=false; if(helpEl)helpEl.querySelectorAll('button').forEach(x=>{ x.style.outline='none'; delete x.dataset.kb; }); };
  const ring=el=>{ unring(); kbFoc=true; try{ el.focus(); }catch(e){} el.style.outline='3px solid #C8503C'; el.style.outlineOffset='1px'; el.dataset.kb='1'; };
  const reopen=(pg,sel,foc)=>{ const k=kbFoc; closeHelp(); openHelp(pg); const f=helpEl&&helpEl.querySelector(sel); if(f){ if(k)ring(f); else if(foc)try{ f.focus(); }catch(e){} } };
  /* while the card is open it takes Escape / Enter / Space first, so Escape leaves the card before it leaves the game */
  const helpKey=e=>{ if(!helpOpen)return; const fa=document.activeElement;
    if(e.key=='Tab'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const L=[...helpEl.querySelectorAll('button')].filter(x=>x.dataset.open!='0'); if(!L.length)return; let i=kbFoc?L.indexOf(fa):-1; i=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?L.length-1:1))%L.length; ring(L[i]); return; }
    if(e.key=='h'||e.key=='H'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)closeHelp(); return; } if(e.key!='Escape'&&fa&&fa.tagName=='BUTTON'&&fa.dataset.open!='0'&&helpEl&&helpEl.contains(fa)){ e.stopPropagation(); e.stopImmediatePropagation(); return; }   /* 42s: Enter or Space on a focused tab or button of the card presses it */
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown',helpKey,true);
  /* keys on the screens. During a race every key belongs to the box (false = the arcade must not swallow Space). After a race only Enter starts the next one: Space is the key you were just pressing. */
  const offK=A.keys(e=>{ if(st=='play'&&paused){ if(helpOpen||e.repeat||overT>0)return; if(e.key=='Enter'||e.key==' ')resume(); else if((e.key=='l'||e.key=='L')&&mode!='c'&&scr&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ const lb=scr.querySelector('[data-gp=ty-leave]'); if(lb)lb.click(); } return; }
    if(st=='play')return false; if(helpOpen||e.repeat||overT>0)return; lastKey=e.key;
    { const k=String(e.key).toLowerCase(), late=st!='done'||t>doneAt+1.5;   /* 44t: H, S and L on the screens (never in a race; after a race they wait 1.5 s, you may still be typing) */
      if(k=='h'||k=='s'||k=='l'||k=='n'){ if(late&&canHelp()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault&&e.preventDefault(); if(k=='s'&&sOpen()&&st!='saved')startS(); else if(k=='n'&&nOpen()&&st!='saved')startN(0); else openHelp(k=='s'?1:k=='l'||k=='n'?2:(st=='done'&&(mode=='l'||mode=='n')?2:st=='done'&&mode=='s'?1:0)); } return; } }   /* 48k: N starts the trail notes, or shows the Lessons page while they are shut */
    if(st=='idle'&&(e.key=='Enter'||e.key==' '))start(); else if(st=='saved'&&(e.key=='Enter'||e.key==' '))start(R0); else if(st=='done'&&e.key=='Enter'){ if(mode=='n')startN(nv); else if(mode=='l')startL(lNext()?li+1:li); else if(mode=='s')startS(); else start(); } });
  const offL=A.loop(dt=>{ t+=dt; if(overT>0)overT-=dt; if(shT>0)shT-=dt; if(strokeT>0)strokeT-=dt; if(st=='play'&&!paused)secT=Math.min(1,secT+dt);
    { const now=performance.now(); if(st=='play'&&mode!='c'&&sGo&&!paused)sT+=Math.max(0,Math.min(.5,(now-lastNow)/1000)); lastNow=now; }
    scroll+=((mode=='n'?nW:typed)*STEP-scroll)*Math.min(1,dt*(A.lowFx?30:7));
    if(ban){ ban.life-=dt; if(ban.life<=0)ban=null; } if(!ban&&banQ.length){ { const s=banQ.shift(), L=banQ.length?1:1.3; ban={txt:s,life:L,t0:L}; } }
    for(let i=parts.length-1;i>=0;i--){ const p=parts[i]; p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=300*dt; if(p.life<=0)parts.splice(i,1); }
    for(let i=pops.length-1;i>=0;i--){ pops[i].life-=dt; if(pops[i].life<=0)pops.splice(i,1); }
    draw(); });
  /* a saved race: checked before it is offered; one that cannot be read is left in the save untouched until a new race is under way */
  { const R=api.resume; if(R&&typeof R=='object'&&R.line!=null){ const num=v=>typeof v=='number'&&v===v&&v>=0&&v<1e7;
      if(Array.isArray(R.line)&&R.line.length>0&&R.line.length<5000&&R.line.every(w=>typeof w=='string'&&w.length>0&&w.length<40)&&num(R.T)&&R.T>0&&num(R.left)&&R.left>0&&R.left<=R.T&&num(R.typed)&&num(R.errs)&&num(R.wi)&&R.wi<=R.line.length&&Math.floor(R.wi)===R.wi){ R0=R; }
      else { badSnap=R; console.error('[save] typing: saved race not readable, left untouched'); } } }
  const snapFn=()=>{ if(mode=='c'&&st=='play'&&left>0&&left<T)return {T,left,typed,errs,line,wi,sk:streak,mx:mxs}; if(st=='saved'&&R0)return R0; return (badSnap&&!fresh)?badSnap:null; }; api.snap&&api.snap(snapFn);
  if(R0){ line=R0.line.slice(); wi=R0.wi; typed=R0.typed; errs=R0.errs; T=R0.T; left=R0.left; scroll=typed*STEP; showSaved(); } else showStart();
  draw();
  A._dbg=A._dbg||{}; A._dbg.typing={ gp:()=>({st,T,left,typed,errs,wi,word:cur(),len:line.length,streak,mxs,dk,overT,helpOpen,touch:TOUCH,rec:REC,recBad,skin:skNow(),bad:!!badSnap,fresh,lit:litK,val:inp.value,pops:pops.map(q=>q.txt),ban:ban?ban.txt:'',banQ:banQ.slice(),parts:parts.length,end:endInfo,pace:gPace(),scroll,focus:document.activeElement==inp,mode,sT,sGo,paused,frac,helpPage,sOpen:sOpen(),SN,NEED_S,slip:inp.dataset.slip,line:line.slice(0,30),li,LN,fing:fingH,hint:hint.textContent,kbFoc,lOpen:[0,1,2,3].map(i=>lOpen(i)?1:0).join(''),lDone:lDone(),LES:LES.map(L=>L.w),FKEYS,FN,doneAt,t,MED:MED.map(e=>({k:e.k,lim:e.lim,lo:e.lo?1:0,v:recBad?0:e.v()})),LOON_NEED,NN,NEED_N,nOpen:nOpen(),nv,TALK,NEED_T,HERON_NEED,tOpen:tOpen(),nTot,nW,nCh,NOTES,shift:shOn,full:line.slice(),med:MED.map(e=>medalOf(e)).join(''),mpts:mPts(),newMd,loonNew,medSaid,mline:MED.map(e=>medLine(e)),pauseBtn:pBtn.style.display!='none',foc:(a=>a&&helpEl&&helpEl.contains(a)?(a.dataset.gp||(a.dataset.sk?'sk-'+a.dataset.sk:a.dataset.les?'les-'+a.dataset.les:'tab-'+a.dataset.tab)):'')(document.activeElement),keySh:Object.keys(KEYEL).filter(k=>/inset/.test(KEYEL[k].style.boxShadow)).length}),
    startS:()=>startS(), startL:i=>startL(i), startN:()=>startN(0), startT:()=>startN(1), leave:()=>leaveSide(), say:x=>banner(x), pause:()=>pause(), resume:()=>resume(), blur:()=>onBlur(), snapNow:()=>{ const f=snapFn(); return f?JSON.parse(JSON.stringify(f)):f; },
    help:pg=>openHelp(pg), tick:n=>{ for(let i=0;i<(n||1);i++)tick(); }, set:o=>{ if(o.left!=null)left=o.left; if(o.overT!=null)overT=o.overT; if(o.wi!=null){ wi=o.wi; grow(); refresh(); } if(o.typed!=null)typed=o.typed; if(o.streak!=null)streak=o.streak; if(o.sT!=null)sT=o.sT; if(o.overT2!=null)overT=o.overT2; if(o.errs!=null)errs=o.errs; if(o.doneAt!=null)doneAt=o.doneAt; if(o.rec){ Object.assign(REC,o.rec); saveRec(); } } };
  return()=>{ clearInterval(iv); clearTimeout(rt); window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); offK(); offL(); window.removeEventListener('keydown',helpKey,true); b.removeEventListener('pointerdown',refocus); closeHelp(); if(A._dbg)delete A._dbg.typing; };
}});

const SS = n => Math.min(99999999, 10*(Math.pow(2,Math.max(0,n))-1)); // 1→10, 2→30, 3→70: each round doubles
/* 39y Games Polish lap 1: Simon Says. The rule lines (the random pattern, its speed, the tones, Second Chance, Slow Motion, the Learning retry, the score SS, the hint) are the old ones; the drawn stump, keys, finger input, the status line, the card, records and looks are new. */
A.register('simon', { mount(host, api){
  const INK='#2B2A26', PAPER='#FBF7EE', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const wrap=el('div',{width:'480px',height:'480px',margin:'0 auto',position:'relative'}); wrap.dataset.gp='sm-wrap'; host.appendChild(wrap);
  const b=el('div',{width:'480px',height:'480px',background:'#234A3C',borderRadius:'12px',position:'relative',fontFamily:A.font,overflow:'hidden',userSelect:'none',webkitUserSelect:'none',touchAction:'manipulation'}); wrap.appendChild(b);
  const freqs=[330,392,494,587], NAMES=['Leaf','Berry','Sun','Drop'], KEYS=['Q','W','A','S'];
  const cx=240, cy=246, QUAD=[[-1,-1],[1,-1],[-1,1],[1,1]], f1=v=>Math.round(v*10)/10;
  const padD=(sx,sy,ro,ri,g)=>{ const a=Math.sqrt(ro*ro-g*g), c=Math.sqrt(ri*ri-g*g), s=sx*sy>0?0:1; return 'M'+f1(cx+sx*g)+' '+f1(cy+sy*a)+' A'+ro+' '+ro+' 0 0 '+s+' '+f1(cx+sx*a)+' '+f1(cy+sy*g)+' L'+f1(cx+sx*c)+' '+f1(cy+sy*g)+' A'+ri+' '+ri+' 0 0 '+(1-s)+' '+f1(cx+sx*g)+' '+f1(cy+sy*c)+' Z'; };
  /* drawn pieces (48 by 48 boxes) */
  const MARK=[
    '<path d="M8 40 C6 22 18 8 41 7 C41 29 28 42 8 40 Z"/><path d="M8 40 L31 17" fill="none"/>',
    '<path d="M24 6 V17 M24 11 L34 6" fill="none"/><circle cx="15.5" cy="25" r="8.5"/><circle cx="32.5" cy="25" r="8.5"/><circle cx="24" cy="36" r="8.5"/>',
    '<path d="M24 3 V10 M24 38 V45 M3 24 H10 M38 24 H45 M9 9 L14 14 M34 34 L39 39 M39 9 L34 14 M9 39 L14 34" fill="none" stroke-width="3.6"/><circle cx="24" cy="24" r="10"/>',
    '<path d="M24 4 C32 16 39 24 39 31 A15 15 0 0 1 9 31 C9 24 16 16 24 4 Z"/><path d="M16 31 A8 8 0 0 0 23 38" fill="none" stroke-width="2.2"/>'
  ];
  const LOCK='<path d="M14 22 V15 A10 10 0 0 1 34 15 V22" fill="none" stroke-width="4.4"/><rect x="8" y="21" width="32" height="23" rx="5"/><path d="M24 29 V36" fill="none" stroke-width="4.4"/>';
  const LOOP='<path d="M39 25 A15 15 0 1 1 30 11.2" fill="none" stroke-width="4.4"/><path d="M27 3 L32 12 L22 16" fill="none" stroke-width="4.4"/>';
  const CROSS='<path d="M8 8 L40 40 M40 8 L8 40" stroke-width="9"/><path d="M8 8 L40 40 M40 8 L8 40" stroke="#E0503C" stroke-width="4.2"/>';
  const svgI=(inner,sw)=>'<svg viewBox="0 0 48 48" width="100%" height="100%" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="'+(sw||2.8)+'" stroke-linejoin="round" stroke-linecap="round" style="display:block">'+inner+'</svg>';
  /* looks, earned by the longest pattern ever repeated */
  const SK=[{k:'plain',n:'Painted Stump',need:0},{k:'woven',n:'Woven',need:6},{k:'stone',n:'River Stones',need:10},{k:'gold',n:'Gold Star',need:15},{k:'moon',n:'Moonlit',need:6,m:1},{k:'fall',n:'Autumn',need:7,m:2},{k:'crown',n:'Crown',need:0,cr:1}]; /* 45w: cr = earned by any gold medal */ /* 42e: m = earned in Echo Back; 44f: m 2 = earned in Fresh Mix */
  const PAL={plain:['#3F8F5A','#C8503C','#E9B93A','#5B9EC9'],woven:['#4C9A78','#C2603F','#E3A93C','#6C8FC4'],stone:['#6F9A7A','#B5786A','#CDB36A','#7C9DB5'],gold:['#3F8F5A','#C8503C','#E9B93A','#5B9EC9'],moon:['#4E8A86','#A0627E','#CDB868','#6076AE'],fall:['#6F9448','#B5452E','#E2A32E','#5E86A8'],crown:['#4F9468','#BF4F4A','#E6B436','#5A8FC2']};
  const star=(x,y,r)=>{ let d=''; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.45:r; d+=(i?'L':'M')+f1(x+Math.cos(a)*q)+' '+f1(y+Math.sin(a)*q)+' '; } return '<path d="'+d+'Z" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'; };
  const art=(look,labels)=>{ const P=PAL[look]||PAL.plain, stone=look=='stone', gold=look=='gold', moon=look=='moon', fall=look=='fall', crown=look=='crown'; let s='<defs><pattern id="sm-pt-woven" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="14" fill="#FBF7EE" opacity=".2"/></pattern><pattern id="sm-pt-stone" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="7" r="2.6" fill="#2B2A26" opacity=".2"/><circle cx="19" cy="18" r="3.4" fill="#FBF7EE" opacity=".26"/><circle cx="20" cy="5" r="1.6" fill="#2B2A26" opacity=".18"/></pattern></defs>';
    /* the clearing around the stump */
    s+='<rect width="480" height="480" fill="#234A3C"/>';
    [[30,62],[452,70],[26,196],[456,214],[38,420],[440,428],[70,452],[404,458],[22,318],[460,330]].forEach(([x,y],i)=>{ s+='<path d="M'+(x-7)+' '+(y+6)+' L'+(x-3)+' '+(y-5)+' M'+x+' '+(y+6)+' L'+x+' '+(y-8)+' M'+(x+7)+' '+(y+6)+' L'+(x+3)+' '+(y-5)+'" fill="none" stroke="'+(i%2?'#3F7A55':'#56956B')+'" stroke-width="3" stroke-linecap="round"/>'; });
    [[56,96,'#E9B93A'],[430,104,'#FBF7EE'],[50,388,'#FBF7EE'],[428,392,'#E8A9A0']].forEach(([x,y,c])=>{ for(let i=0;i<5;i++){ const a=i*1.2566; s+='<circle cx="'+f1(x+Math.cos(a)*5.5)+'" cy="'+f1(y+Math.sin(a)*5.5)+'" r="3.6" fill="'+c+'" stroke="'+INK+'" stroke-width="1.6"/>'; } s+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#C9772B" stroke="'+INK+'" stroke-width="1.6"/>'; });
    /* the stump: bark, wood, heartwood with its rings */
    s+='<circle cx="'+cx+'" cy="'+(cy+5)+'" r="191" fill="#15302A"/>';
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="190" fill="'+(gold?'#E2B84A':stone?'#7D8078':moon?'#3F4A66':fall?'#8A4A2C':crown?'#6A4A86':'#6E4526')+'" stroke="'+INK+'" stroke-width="3"/>';
    for(let i=0;i<(stone?0:18);i++){ const a=i*.349+.1; s+='<path d="M'+f1(cx+Math.cos(a)*182)+' '+f1(cy+Math.sin(a)*182)+' L'+f1(cx+Math.cos(a)*189)+' '+f1(cy+Math.sin(a)*189)+'" stroke="'+INK+'" stroke-width="1.6" opacity=".55"/>'; }
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="181" fill="'+(stone?'#B9B7AB':moon?'#B4BBC9':fall?'#E6C48C':'#D9B77E')+'" stroke="'+INK+'" stroke-width="2.4"/>';
    QUAD.forEach(([sx,sy],i)=>{ const d=padD(sx,sy,176,70,7), mx=cx+sx*88, my=cy+sy*88;
      s+='<g data-pad="'+i+'" style="cursor:pointer;transform-box:fill-box;transform-origin:center;transition:transform .09s">';
      s+='<path d="'+d+'" fill="'+P[i]+'" stroke="'+INK+'" stroke-width="3.4" stroke-linejoin="round"/>';
      if(look=='woven'||stone)s+='<path d="'+d+'" fill="url(#sm-pt-'+look+')" stroke="none"/>';
      if(gold)s+='<path d="'+padD(sx,sy,168,78,15)+'" fill="none" stroke="#FBE9A8" stroke-width="3" stroke-linejoin="round"/>';
      if(crown)s+='<path d="'+padD(sx,sy,168,78,15)+'" fill="none" stroke="#FBE9A8" stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="2 9" stroke-linecap="round"/>';
      s+='<g transform="translate('+(mx-23)+' '+(my-23)+') scale(.958)" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">'+MARK[i]+'</g>';
      if(labels)s+='<text x="'+(cx+sx*118)+'" y="'+(cy+sy*118+6)+'" text-anchor="middle" font-family="'+A.font.replace(/"/g,"'")+'" font-size="17" font-weight="700" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round" opacity=".9">'+KEYS[i]+'</text>';
      s+='<path data-dim="1" d="'+d+'" fill="'+INK+'" stroke="none" style="opacity:.56;transition:opacity .06s;pointer-events:none"/>';
      s+='<path data-hi="1" d="'+padD(sx,sy,169,77,14)+'" fill="none" stroke="'+PAPER+'" stroke-width="4.5" stroke-linejoin="round" style="opacity:0;transition:opacity .06s;pointer-events:none"/>';
      s+='<g data-x="1" transform="translate('+(mx-30)+' '+(my-30)+') scale(1.25)" stroke="'+INK+'" stroke-linecap="round" fill="none" style="display:none;pointer-events:none">'+CROSS+'</g>';
      s+='</g>'; });
    s+='<circle cx="'+cx+'" cy="'+cy+'" r="62" fill="'+(stone?'#D6D4C8':moon?'#E1E4EA':'#EAD3A2')+'" stroke="'+INK+'" stroke-width="3.4"/>';
    [52,41,30].forEach(r=>{ s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+(stone?'#A9A79C':moon?'#A4ACBC':'#C9A468')+'" stroke-width="1.8"/>'; });
    if(gold)for(let i=0;i<8;i++){ const a=i*.7854+.39; s+=star(cx+Math.cos(a)*52,cy+Math.sin(a)*52,6); }
    if(moon){ s+='<path transform="translate('+cx+' '+(cy-46)+') rotate(-25)" d="M3 -9 A9 9 0 1 0 3 9 A11 11 0 0 1 3 -9 Z" fill="#F3E7B0" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"/>'; [[-36,-34,4.5],[36,-34,4.5],[-50,-8,3.4],[50,-8,3.4]].forEach(([x,y,r])=>{ s+=star(cx+x,cy+y,r); }); }
    if(fall){ /* 44f: an acorn and four fallen leaves in the heartwood */ s+='<g transform="translate('+cx+' '+(cy-45)+')" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M-6.5 -2 C-6.5 6 -2 10 0 11.5 C2 10 6.5 6 6.5 -2 Z" fill="#D9A24A"/><path d="M-8.5 -2 A8.5 6.5 0 0 1 8.5 -2 Z" fill="#8A5A2E"/><path d="M0 -8.5 V-12" fill="none"/></g>'; [[-37,-32,-20,'#B5452E'],[37,-32,110,'#E2A32E'],[-50,-6,-70,'#E2A32E'],[50,-6,160,'#B5452E']].forEach(([x,y,r,c])=>{ s+='<g transform="translate('+(cx+x)+' '+(cy+y)+') rotate('+r+') scale(.32) translate(-24 -24)" fill="'+c+'" stroke="'+INK+'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">'+MARK[0]+'</g>'; }); }
    if(crown){ /* 45w: a crown and four gems in the heartwood */ s+='<g transform="translate('+cx+' '+(cy-45)+')" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M-13 7 L-15 -7 L-7 0 L0 -10 L7 0 L15 -7 L13 7 Z" fill="#E9B93A"/><path d="M-13 7 H13 V3 H-13 Z" fill="#C8503C"/><circle cx="0" cy="-10" r="2.2" fill="'+PAPER+'"/><circle cx="-15" cy="-7" r="2.2" fill="'+PAPER+'"/><circle cx="15" cy="-7" r="2.2" fill="'+PAPER+'"/></g>'; [[-37,-32,'#5A8FC2'],[37,-32,'#BF4F4A'],[-50,-6,'#4F9468'],[50,-6,'#E6B436']].forEach(([x,y,c])=>{ s+='<path transform="translate('+(cx+x)+' '+(cy+y)+')" d="M0 -6 L5 0 L0 6 L-5 0 Z" fill="'+c+'" stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"/>'; }); }
    s+='<rect x="1.5" y="1.5" width="477" height="477" rx="11" fill="none" stroke="'+INK+'" stroke-width="3"/>';
    return s; };
  /* records: this device only; counts only go up */
  const RK='wl-simon-rec'; let REC={}, recBad=false; try{ const raw=localStorage.getItem(RK); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rn=k=>{ const v=Number(REC[k]); return v===v&&v>0&&v<1e15?Math.floor(v):0; };
  const recSave=()=>{ if(recBad||A.immortal)return; try{ localStorage.setItem(RK,JSON.stringify(REC)); }catch(e){} };
  const upR=(k,v)=>{ if(v>rn(k))REC[k]=Math.floor(v); }, inc=k=>{ REC[k]=rn(k)+1; };
  /* 45w: medals, read from the records players already have (nothing new is saved); the Crown look for any gold */
  const MEDL={c:[8,12,16],r:[5,8,11],f:[5,7,9]}, MEDK={c:'bp',r:'rb',f:'fb'}, MEDW={c:'a pattern of ',r:'an echo of ',f:'a mix of '}, MEDN=['','Bronze','Silver','Gold'], MEDC=['','#C98A4B','#C9CDD2','#E9B93A'];
  const medOf=(v,L)=>v>=L[2]?3:v>=L[1]?2:v>=L[0]?1:0, medM=m=>medOf(rn(MEDK[m]),MEDL[m]), crownOpen=()=>medM('c')==3||medM('r')==3||medM('f')==3;
  const medLine=m=>{ const t=medM(m), L=MEDL[m]; return t==3?'Gold medal: the highest there is.':(t?MEDN[t]+' medal. ':'')+MEDN[t+1]+' medal at '+MEDW[m]+L[t]+'.'; };
  const medal=(t,sz)=>'<svg viewBox="0 0 48 48" width="'+sz+'" height="'+sz+'" style="display:block;flex:0 0 auto">'+(t?'<path d="M13 3 H23 L27 20 H17 Z" fill="#C8503C" stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round"/><path d="M35 3 H25 L21 20 H31 Z" fill="#5B9EC9" stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round"/><circle cx="24" cy="31" r="14" fill="'+MEDC[t]+'" stroke="'+INK+'" stroke-width="2.8"/><circle cx="24" cy="31" r="9.6" fill="none" stroke="'+INK+'" stroke-width="1.4" opacity=".45"/>'+star(24,31,6.6):'<circle cx="24" cy="31" r="13" fill="none" stroke="'+INK+'" stroke-width="2.4" stroke-dasharray="4 4" opacity=".55"/>')+'</svg>';
  let newMed=0;
  /* 47r: medal points (bronze 1, silver 2, gold 3 in each of the three games; read from the same records) and the Squirrel, who comes to watch at 4 points. Only its switch writes a field (sq). */
  const SQ_NEED=4, mPts=()=>medM('c')+medM('r')+medM('f'), sqOpen=()=>mPts()>=SQ_NEED, sqNow=()=>sqOpen()&&REC.sq!==0; let sqNew=false;
  const sqSvg=e=>'<svg viewBox="0 0 48 48" width="100%" height="100%" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" style="display:block"><ellipse cx="27" cy="45" rx="15" ry="2.4" fill="#15302A" stroke="none" opacity=".5"/><path d="M17 43 C3 42 0 24 7 15 C12 8 22 11 21 19 C20 25 15 26 16 32 C17 37 20 40 23 43 Z" fill="#9A5A2C"/><path d="M9 20 C11 16 15 15 17 18" fill="none" stroke-width="1.6" opacity=".5"/><ellipse cx="28" cy="33" rx="9.5" ry="11" fill="#B8743A"/><ellipse cx="31" cy="35" rx="4.6" ry="7" fill="#EAD3A2" stroke-width="1.6"/><ellipse cx="31" cy="44" rx="6.5" ry="2.4" fill="#B8743A"/><path d="M27 11 L25.5 3 L32 7.5 Z" fill="#B8743A"/><circle cx="32" cy="17" r="8.6" fill="#B8743A"/>'+(e==0?'<path d="M32.4 16.4 Q34.6 18.6 36.8 16.4" fill="none" stroke-width="2"/>':'<circle cx="34.6" cy="16" r="'+(e==2?2.9:1.9)+'" fill="'+INK+'" stroke="none"/>'+(e==2?'<circle cx="35.4" cy="15.1" r=".9" fill="'+PAPER+'" stroke="none"/>':''))+'<circle cx="40.2" cy="19" r="1.3" fill="'+INK+'" stroke="none"/><path d="M29 27 L36.5 29.5" fill="none" stroke-width="3"/><path d="M36 30 C36 34 38.5 36 39.5 36.6 C40.5 36 43 34 43 30 Z" fill="#D9A24A" stroke-width="1.8"/><path d="M34.8 30 A4.7 3.6 0 0 1 44.2 30 Z" fill="#8A5A2E" stroke-width="1.8"/></svg>';
  const earned=s=>s.cr?crownOpen():rn(s.m==2?'fb':s.m?'rb':'bp')>=s.need, skNow=()=>{ const s=SK.find(x=>x.k==REC.pk); return s&&earned(s)?s:SK[0]; };
  let gone=false; const tos=new Set(), later=(fn,ms)=>{ const id=setTimeout(()=>{ tos.delete(id); if(!gone)fn(); },ms); tos.add(id); return id; };
  let seq=[], pos=0, busy=true, lost=false, retryUsed=false, secondLeft=0;
  let st='ready', overT=0, keep=null, badSnap=null, helpEl=null, ov=null, ovGo=null, ovT='', doneGap=false, newBest=false, newSk='', resumed=false, seqT=[], log=[], bq=[], bOn=false, wrongI=-1;
  /* 42e: Echo Back (the pattern backwards; own records, no score, never a save) and the pause when the window is left */
  let mode='c', awayF=false, helpPage=0; const NEED_R=3, rOpen=()=>rn('g')>=NEED_R, want=()=>mode=='r'?seq[seq.length-1-pos]:seq[pos];
  /* 44f: Fresh Mix (a brand new pattern every round; own records, no score, never a save) and the keyboard on the card */
  const NEED_F=5, F0=3, fOpen=()=>rn('g')>=NEED_F, own=()=>mode!='c', MK=()=>mode=='f'?{b:'fb',g:'fg',sk:SK[5]}:{b:'rb',g:'rg',sk:SK[4]}; let doneN=0, kbFoc=false;
  /* the board */
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 480 480'); svg.style.cssText='position:absolute;left:0;top:0;width:480px;height:480px;display:block'; svg.dataset.gp='sm-board'; b.appendChild(svg);
  let pads=[]; const paintBoard=()=>{ svg.innerHTML=art(skNow().k,!TOUCH); pads=[0,1,2,3].map(i=>{ const g=svg.querySelector('[data-pad="'+i+'"]'); return {g,dim:g.querySelector('[data-dim]'),hi:g.querySelector('[data-hi]'),x:g.querySelector('[data-x]'),on:false}; }); };
  const setLit=(i,on)=>{ const p=pads[i]; if(!p)return; p.on=on; p.dim.style.opacity=on?0:.56; p.hi.style.opacity=on?1:0; };
  const hubBox=el('div',{position:'absolute',left:(cx-58)+'px',top:(cy-58)+'px',width:'116px',height:'116px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',pointerEvents:'none',color:C.forest,zIndex:2}); b.appendChild(hubBox);
  const hubN=el('div',{fontSize:'44px',fontWeight:700,lineHeight:1,height:'46px',display:'flex',alignItems:'center',justifyContent:'center'}), hubW=el('div',{fontSize:'12.5px',fontWeight:700,letterSpacing:'.04em',margin:'2px 0 0'}); hubN.dataset.gp='sm-hub'; hubW.dataset.gp='sm-word'; hubBox.append(hubN,hubW);
  const top=el('div',{position:'absolute',left:'12px',right:'12px',top:'9px',height:'24px',display:'flex',gap:'6px',justifyContent:'center',alignItems:'center',pointerEvents:'none',zIndex:2}); b.appendChild(top);
  const pill=(k)=>{ const p=el('div',{background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'0 10px',fontSize:'12.5px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'4px',height:'20px'}); p.dataset.gp='sm-'+k; top.appendChild(p); return p; };
  const pR=pill('round'), pB=pill('best'), pM=pill('medal'), pC=pill('chance');
  const stat=el('div',{position:'absolute',left:'50%',transform:'translateX(-50%)',bottom:'8px',background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'0 12px',fontSize:'12.5px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'7px',height:'22px',pointerEvents:'none',zIndex:2}); stat.dataset.gp='sm-status'; b.appendChild(stat);
  const sqEl=el('div',{position:'absolute',left:'7px',bottom:'9px',width:'62px',height:'62px',pointerEvents:'none',zIndex:2,display:'none',transition:'transform .16s ease-out'}); sqEl.dataset.gp='sm-sq'; b.appendChild(sqEl);
  const ACORN='<svg viewBox="0 0 16 15" width="13" height="12" stroke="'+INK+'" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" style="display:block;flex:0 0 auto"><path d="M3 6 C3 11 6.5 13.4 8 14 C9.5 13.4 13 11 13 6 Z" fill="#D9A24A"/><path d="M1.6 6 A6.4 4.4 0 0 1 14.4 6 Z" fill="#8A5A2E"/><path d="M8 1.6 V.8" fill="none"/></svg>';
  const sqTag=el('div',{position:'absolute',left:'60px',bottom:'42px',background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'0 7px',fontSize:'11.5px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'none',alignItems:'center',gap:'3px',height:'17px',pointerEvents:'none',zIndex:2}); sqTag.dataset.gp='sm-acorns'; b.appendChild(sqTag); /* the acorns the Squirrel keeps: one for every round finished while it watches */
  /* 50i: the Squirrel's acorn pile, read from the acorns players already have (nothing new is saved): small at 25, bigger at 100, a golden acorn on top at 250 */
  const PILE=[25,100,250], pileOf=a=>a>=PILE[2]?3:a>=PILE[1]?2:a>=PILE[0]?1:0;
  const pileSvg=t=>{ const rows=t>=3?[4,3,2,1]:t==2?[3,2,1]:[2,1], w=rows[0]; let s='<svg viewBox="0 0 48 40" width="100%" height="100%" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" style="display:block"><ellipse cx="24" cy="37.4" rx="'+(w*5.6+3)+'" ry="2.2" fill="#15302A" stroke="none" opacity=".5"/>';
    for(let r=rows.length-1;r>=0;r--)for(let i=0;i<rows[r];i++){ const x=f1(24+(i-(rows[r]-1)/2)*11), y=f1(28-r*7.2), g=t>=3&&r==rows.length-1; s+='<g transform="translate('+x+' '+y+')"><path d="M-5 0 C-5 5.6 -1.5 8.2 0 8.8 C1.5 8.2 5 5.6 5 0 Z" fill="'+(g?'#F6D867':'#D9A24A')+'"/><path d="M-6.3 0 A6.3 4.4 0 0 1 6.3 0 Z" fill="'+(g?'#C98A2B':'#8A5A2E')+'"/><path d="M0 -4.4 V-5.8" fill="none"/></g>'; }
    return s+'</svg>'; };
  const pileEl=el('div',{position:'absolute',left:'60px',bottom:'6px',width:'41px',height:'34px',pointerEvents:'none',zIndex:1,display:'none'}); pileEl.dataset.gp='sm-pile'; pileEl.dataset.t=0; b.appendChild(pileEl);
  const acUp=()=>{ const p0=pileOf(rn('ac')); inc('ac'); const p1=pileOf(rn('ac')); if(p1>p0){ note('pile',String(p1)); banner(p1==3?'A GOLDEN ACORN ON THE PILE':'THE ACORN PILE GROWS'); } };
  const sqPaint=()=>{ const on=sqNow(), e=st=='show'?2:(st=='over'||st=='away')?0:1; sqEl.style.display=on?'block':'none'; sqEl.dataset.on=on?1:0; { const a=rn('ac'); sqTag.style.display=on&&a>0?'flex':'none'; { const pt=on?pileOf(a):0; pileEl.style.display=pt?'block':'none'; if(pileEl.dataset.t!=String(pt)){ pileEl.dataset.t=pt; pileEl.innerHTML=pt?pileSvg(pt):''; } } if(sqTag.dataset.n!=String(a)){ sqTag.dataset.n=a; sqTag.innerHTML=ACORN+'<span>'+(a>9999?Math.floor(a/1000)+'K':a)+'</span>'; } } if(sqEl.dataset.eyes!=String(e)){ sqEl.dataset.eyes=e; sqEl.innerHTML=sqSvg(e); } };
  const sqHop=()=>{ if(A.lowFx||!sqNow())return; note('hop','1'); sqEl.style.transform='translateY(-9px)'; later(()=>{ sqEl.style.transform=''; },170); };
  const hud=()=>{ sqPaint(); pR.textContent=(mode=='r'?'ECHO ':mode=='f'?'MIX ':'PATTERN ')+seq.length; pB.textContent='BEST '+rn(own()?MK().b:'bp');
    { const t=medM(mode); pM.style.display=(st=='ready'||st=='over')?'none':'flex'; pM.dataset.tier=t; pM.innerHTML=medal(t,16)+'<span>'+(t==3?'GOLD':MEDN[t+1].toUpperCase()+' AT '+MEDL[mode][t])+'</span>'; }
    const sc=A.U('second'); pC.style.display=(mode=='c'&&(sc>0||secondLeft>0))?'flex':'none'; pC.innerHTML='<div style="width:15px;height:15px">'+svgI(LOOP,4)+'</div><span>CHANCES '+secondLeft+'</span>';
    hubN.innerHTML=st=='again'?'<div style="width:40px;height:40px">'+svgI(LOOP,4)+'</div>':''; if(st!='again')hubN.textContent=seq.length?String(seq.length):'';
    hubW.textContent=st=='show'?'WATCH':st=='turn'?(mode=='r'?'BACKWARDS':'YOUR TURN'):st=='away'?'PAUSED':st=='again'?'AGAIN':st=='over'?'WRONG PAD':st=='done'?'GOOD':'';
    stat.innerHTML=''; let t='';
    if(st=='show')t=mode=='r'?'Watch, then play it backwards':mode=='f'?'A fresh pattern of '+seq.length+': watch':'Watch the pattern'; else if(st=='away')t=(TOUCH?'Tap':'Press a pad')+' to watch the pattern'; else if(st=='again')t='Second chance: watch it again'; else if(st=='over'&&wrongI>=0)t='It was the '+NAMES[want()]+' pad'; else if(st=='done')t='Pattern of '+seq.length+' done'; else if(st=='quiz')t='Answer to try again';
    else if(st=='turn'){ t=(mode=='r'?'Backwards: ':'Your turn: ')+pos+' of '+seq.length; }
    stat.style.display=t?'flex':'none'; if(!t)return; stat.appendChild(el('span',{},t));
    if(st=='turn'&&seq.length<=16){ const sm=seq.length>10&&pileEl.dataset.t!='0', dw=sm?'6px':'8px'; /* 50i: smaller dots for long patterns leave the pile in sight */ const row=el('div',{display:'flex',gap:sm?'2px':'3px'}); row.dataset.gp='sm-dots'; row.dataset.sm=sm?1:0; for(let i=0;i<seq.length;i++)row.appendChild(el('div',{width:dw,height:dw,borderRadius:'50%',boxSizing:'border-box',border:'1.8px solid '+INK,background:i<pos?'#3F8F5A':'transparent'})); stat.appendChild(row); } };
  /* effects */
  const note=(k,t)=>{ log.push(k+':'+t); if(log.length>30)log.shift(); };
  const ring=i=>{ if(A.lowFx)return; const [sx,sy]=QUAD[i], r=el('div',{position:'absolute',left:(cx+sx*88-20)+'px',top:(cy+sy*88-20)+'px',width:'40px',height:'40px',borderRadius:'50%',border:'3px solid '+PAPER,boxSizing:'border-box',pointerEvents:'none',zIndex:3,opacity:.9,transition:'transform .4s ease-out, opacity .4s ease-in'}); r.dataset.gp='sm-ring'; b.appendChild(r); requestAnimationFrame(()=>{ r.style.transform='scale(2.5)'; r.style.opacity=0; }); later(()=>r.remove(),460); };
  const sparks=()=>{ if(A.lowFx)return; const cols=PAL.plain; for(let k=0;k<12;k++){ const a=k/12*6.283+.2, d=74+Math.random()*34, s=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'9px',height:'9px',borderRadius:k%2?'50%':'2px',background:cols[k%4],border:'1.5px solid '+INK,zIndex:4,pointerEvents:'none',transition:'transform .6s cubic-bezier(.2,.7,.3,1), opacity .6s ease-in'}); s.dataset.gp='sm-spark'; b.appendChild(s); requestAnimationFrame(()=>{ s.style.transform='translate('+Math.round(Math.cos(a)*d)+'px,'+Math.round(Math.sin(a)*d)+'px) rotate(140deg)'; s.style.opacity=0; }); later(()=>s.remove(),700); } };
  const pop=txt=>{ note('pop',txt); const p=el('div',{position:'absolute',left:(cx-80)+'px',top:(cy-96)+'px',width:'160px',textAlign:'center',fontSize:'19px',fontWeight:700,color:PAPER,textShadow:'0 2px 0 '+INK+',0 -1.5px 0 '+INK+',1.5px 0 0 '+INK+',-1.5px 0 0 '+INK,zIndex:6,pointerEvents:'none',transition:'transform .8s ease-out, opacity .8s ease-in'},txt); p.dataset.gp='sm-pop'; b.appendChild(p); if(!A.lowFx)requestAnimationFrame(()=>{ p.style.transform='translateY(-22px)'; p.style.opacity=0; }); later(()=>p.remove(),A.lowFx?650:850); };
  const bShow=()=>{ if(bOn||!bq.length)return; bOn=true; const txt=bq.shift(), d=el('div',{position:'absolute',left:'50%',transform:'translateX(-50%)',top:'36px',background:C.gold,border:'2px solid '+INK,borderRadius:'8px',padding:'1px 12px',fontSize:'13px',fontWeight:700,color:INK,whiteSpace:'nowrap',zIndex:6,pointerEvents:'none'},txt); d.dataset.gp='sm-banner'; b.appendChild(d); later(()=>{ d.remove(); bOn=false; bShow(); },1250); };
  const banner=txt=>{ note('banner',txt); if(bq.indexOf(txt)<0&&bq.length<8)bq.push(txt); /* 47r: a fourth banner used to push the oldest one out */ bShow(); };
  const shake=()=>{ if(A.lowFx||!b.animate)return; note('shake','1'); try{ b.animate([{transform:'translate(0,0)'},{transform:'translate(-6px,3px)'},{transform:'translate(5px,-4px)'},{transform:'translate(-3px,2px)'},{transform:'translate(0,0)'}],{duration:320}); }catch(e){} };
  const dip=i=>{ if(A.lowFx)return; const g=pads[i].g; g.style.transform='scale(.965)'; later(()=>{ g.style.transform=''; },110); };
  /* the old rules */
  const lit=(i,d=300)=>{ setLit(i,true); A.tone(freqs[i],d/1000,'triangle',.08); later(()=>setLit(i,false),d); };
  const stopSeq=()=>{ seqT.forEach(id=>{ clearTimeout(id); tos.delete(id); }); seqT=[]; };
  const goAway=()=>{ stopSeq(); pads.forEach((p,i)=>setLit(i,false)); busy=true; pos=0; st='away'; hud(); };
  const back=()=>{ awayF=false; playSeq(); };
  const onBlur=()=>{ if(gone)return; awayF=true; if(st=='show')goAway(); }, onFocus=()=>{ if(st!='away')awayF=false; }, onVis=()=>{ if(document.hidden)onBlur(); };
  const playSeq=()=>{ if(awayF){ goAway(); return; } seqT.forEach(id=>{ clearTimeout(id); tos.delete(id); }); seqT=[]; busy=true; pos=0; st='show'; hud();
    const sp=Math.max(A.D(320,220,150),A.D(650,500,380)-seq.length*20)*(1+.12*A.U('slow'))/A.speed;
    seq.forEach((v,k)=>seqT.push(later(()=>lit(v,sp*.7),600+k*sp))); seqT.push(later(()=>{ busy=false; st='turn'; hud(); },600+seq.length*sp)); };
  const hints=A.hinter(api,()=>{ if(busy||!seq.length)return false; playSeq(); });
  const next=()=>{ if(!seq.length)secondLeft=own()?0:A.U('second'); retryUsed=false; doneGap=false;
    if(mode=='f'){ const n=seq.length?seq.length+1:F0; seq=[]; for(let i=0;i<n;i++)seq.push(Math.random()*4|0); } else seq.push(Math.random()*4|0);
    playSeq(); };
  const medUp=(m,m0,c0)=>{ const m1=medM(m); if(A.immortal||m1<=m0)return; const p1=mPts(), p0=p1-(m1-m0); newMed=m1; banner(MEDN[m1].toUpperCase()+' MEDAL!'); A.tone(660,.12,'triangle',.07); later(()=>A.tone(880,.22,'triangle',.07),130);
    if(!c0&&crownOpen()){ REC.pk='crown'; newSk=newSk?newSk+' and Crown':'Crown'; banner('NEW LOOK: CROWN'); const was=pads.map(p=>p.on); paintBoard(); was.forEach((o,i)=>o&&setLit(i,true)); }
    if(p0<SQ_NEED&&p1>=SQ_NEED&&REC.sq!==0){ sqNew=true; banner('THE SQUIRREL IS HERE'); sqPaint(); } };
  const roundDone=()=>{ const n=seq.length, m0=medM('c'), c0=crownOpen(), s0=sqNow(); st='done'; A.sfx('point'); pop('+'+A.fmt(SS(n)-SS(n-1))); sparks(); inc('rd'); if(n%5==0)banner(n+' IN A ROW');
    if(!A.immortal&&n>rn('bp')){ const before=skNow().k, had=SK.filter(s=>!s.m&&!s.cr&&earned(s)).length; if(rn('bp')>0&&!newBest){ newBest=true; banner('NEW BEST PATTERN'); } REC.bp=n;
      const got=SK.filter(s=>!s.m&&!s.cr&&earned(s)); if(got.length>had){ const s=got[got.length-1]; newSk=s.n; REC.pk=s.k; banner('NEW LOOK: '+s.n.toUpperCase()); if(before!=s.k){ const was=pads.map(p=>p.on); paintBoard(); was.forEach((o,i)=>o&&setLit(i,true)); } } }
    upR('bs',A.immortal?0:SS(n)); medUp('c',m0,c0); if(s0&&!A.immortal)acUp(); recSave(); hud(); sqHop(); };
  const roundDoneR=()=>{ const n=seq.length, K=MK(), M=K.sk, f=mode=='f', m0=medM(mode), c0=crownOpen(), s0=sqNow(); doneN=n; st='done'; A.sfx('point'); pop((f?'MIX ':'ECHO ')+n); sparks(); if(n%5==0)banner(n+(f?' FRESH':' BACKWARDS'));
    if(!A.immortal&&n>rn(K.b)){ const had=earned(M); if(rn(K.b)>0&&!newBest){ newBest=true; banner(f?'NEW BEST MIX':'NEW BEST ECHO'); } REC[K.b]=n;
      if(!had&&earned(M)){ newSk=M.n; REC.pk=M.k; banner('NEW LOOK: '+M.n.toUpperCase()); const was=pads.map(p=>p.on); paintBoard(); was.forEach((o,i)=>o&&setLit(i,true)); } medUp(mode,m0,c0); recSave(); }
    if(s0&&!A.immortal){ acUp(); recSave(); } hud(); sqHop(); };
  const medEnd=()=>newMed?'New medal: '+MEDN[newMed]+'!'+(newMed<3?' '+MEDN[newMed+1]+' at '+MEDL[mode][newMed]+'.':''):medLine(mode);
  const endScreen=()=>{ const n=seq.length-1, sc=SS(n); overT=performance.now()+700;
    if(mode=='f'){ screen('WRONG PAD',[doneN?'Longest fresh pattern this game: '+doneN+'.':'No pattern finished this time.','The pattern wanted the '+NAMES[want()]+' pad.','Longest mix ever: '+rn('fb'),medEnd(),newSk?'New look: '+newSk:sqNew?'The Squirrel has come to watch.':''],[['Try again',newGame],['Simon Says',()=>swap('c')]],'rgba(1,45,34,.86)'); return; }
    if(mode=='r'){ screen('WRONG PAD',['You echoed '+n+' backwards.','The echo wanted the '+NAMES[want()]+' pad.','Longest echo ever: '+rn('rb'),medEnd(),newSk?'New look: '+newSk:sqNew?'The Squirrel has come to watch.':''],[['Try again',newGame],['Simon Says',()=>swap('c')]],'rgba(1,45,34,.86)'); return; }
    screen('WRONG PAD',['You remembered '+n+' in a row.','Score '+A.fmt(sc),'The pattern wanted the '+NAMES[seq[pos]]+' pad.','Longest pattern ever: '+rn('bp'),medEnd(),newSk?'New look: '+newSk:sqNew?'The Squirrel has come to watch.':''],[['Try again',newGame]],'rgba(1,45,34,.86)'); };
  function press(i){ if(st=='away'){ back(); return; } if(busy)return; awayF=false; lit(i,180); dip(i);
    if(own()){ if(i!=want()){ busy=true; if(A.immortal){ seqT.push(later(playSeq,500)); return; }
        lost=true; st='over'; wrongI=i; A.sfx('over'); inc(MK().g); if(mode=='r')upR('rb',seq.length-1); recSave();
        pads[i].x.style.display=''; shake(); hud(); const w=want(); [150,450,750].forEach(ms=>later(()=>{ setLit(w,true); later(()=>setLit(w,false),170); },ms)); later(endScreen,950); return; }
      ring(i); pos++; if(pos==seq.length){ busy=true; roundDoneR(); seqT.push(later(next,500)); } else hud(); return; }
    if(i!=seq[pos]&&secondLeft>0&&!A.immortal){ secondLeft--; busy=true; st='again'; inc('sc'); recSave(); A.sfx('bad'); banner('SECOND CHANCE: '+secondLeft+' LEFT'); hud(); seqT.push(later(playSeq,700)); return; }
    if(i!=seq[pos]&&A.immortal){ busy=true; seqT.push(later(playSeq,500)); return; }
    if(i!=seq[pos]){ if(A.learnOn()&&!retryUsed){ retryUsed=true; busy=true; st='quiz'; hud(); A.quiz(b,'WRONG PAD: ANSWER TO RETRY THE PATTERN',ok=>{ try{api.edu&&api.edu(ok);}catch(e){} busy=false; st='turn'; if(ok) playSeq(); else press(i); }); return; }
      busy=true; lost=true; st='over'; wrongI=i; A.sfx('over'); const sc=SS(seq.length-1); api.over(sc);
      if(!A.immortal){ inc('g'); upR('bp',seq.length-1); upR('bs',sc); recSave(); }
      pads[i].x.style.display=''; shake(); hud(); const want=seq[pos]; [150,450,750].forEach(ms=>later(()=>{ setLit(want,true); later(()=>setLit(want,false),170); },ms));
      later(endScreen,950); return; }
    ring(i); pos++; inc('pd'); if(pos==seq.length){ busy=true; doneGap=true; api.score(SS(seq.length)); roundDone(); seqT.push(later(next,500)); } else hud(); }
  const newGame=()=>{ unscreen(); keep=null; resumed=false; doneN=0; seq=[]; lost=false; doneGap=false; newBest=false; newSk=''; newMed=0; sqNew=false; wrongI=-1; pads.forEach(p=>{ p.x.style.display='none'; }); if(mode=='c')api.score(0); hints.reset(); next(); };
  const startScreen=()=>{ if(mode=='f')screen('FRESH MIX',['Every round is a brand new pattern,','one pad longer than the last.','The first one is '+F0+' pads long.','No score, no tickets: only your longest mix.',medLine('f')],[['Start',newGame],['Simon Says',()=>swap('c')]]);
    else if(mode=='r')screen('ECHO BACK',['Watch the pads light up.','Then press them BACKWARDS:','the last pad first, the first pad last.','No score, no tickets: only your longest echo.',medLine('r')],[['Start',newGame],['Simon Says',()=>swap('c')]]);
    else screen('SIMON SAYS',['Watch the pads light up.','Then repeat the pattern.','It grows by one each round.',TOUCH?'Tap the pads.':'Click the pads, or press Q W A S.',medLine('c')],[['Start',newGame]]); };
  const swap=m=>{ if(m==mode||(m!='c'&&m!='r'&&m!='f')||helpEl||!ov||keep||performance.now()<overT||(st!='ready'&&st!='over'))return false; if(m=='r'&&!rOpen())return false; if(m=='f'&&!fOpen())return false;
    mode=m; doneN=0; seq=[]; pos=0; lost=false; doneGap=false; newBest=false; newSk=''; newMed=0; sqNew=false; wrongI=-1; st='ready'; pads.forEach(p=>{ p.x.style.display='none'; }); startScreen(); hud(); return true; };
  const resume=R=>{ unscreen(); keep=null; mode='c'; seq=R.seq.slice(); lost=false; wrongI=-1; secondLeft=typeof R.sl=='number'?Math.max(0,Math.min(A.U('second'),R.sl|0)):0; hints.reset();
    if(R.dn){ api.score(SS(seq.length)); next(); } else { retryUsed=!!R.ru; api.score(SS(seq.length-1)); playSeq(); } };
  const snapFn=()=>{ if(keep)return keep; if(own())return badSnap||null; const s=(seq.length>1&&!lost)?{seq:seq.slice(),sl:secondLeft,ru:retryUsed?1:0,dn:doneGap?1:0}:null; if(s)badSnap=null; return s||badSnap||null; }; api.snap&&api.snap(snapFn);
  /* screens */
  const screen=(big,lines,btns,tint)=>{ if(ov)ov.remove(); ovT=big; ov=el('div',{position:'absolute',inset:0,background:tint||'rgba(1,45,34,.9)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'7px',color:'#fff',textAlign:'center',zIndex:8,borderRadius:'12px',padding:'0 26px',boxSizing:'border-box'}); ov.dataset.gp='sm-screen';
    ov.appendChild(el('div',{fontSize:'32px',fontWeight:700,color:C.lime,margin:'0 0 4px'},big)); { const mt=medM(mode); if(mt)ov.lastChild.insertAdjacentHTML('afterbegin','<div data-gp="sm-scrmed" data-tier="'+mt+'" style="display:flex;justify-content:center;margin:0 0 3px">'+medal(mt,40)+'</div>'); } /* 45w: the medal held in this game, above the title */
    lines.forEach(t=>{ if(t)ov.appendChild(el('div',{fontSize:'15px',fontWeight:500,lineHeight:1.25},t)); });
    const row=el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center',margin:'8px 0 0'});
    btns.forEach(([label,fn],i)=>{ const x=btn(label,()=>{ if(performance.now()<overT)return; fn(); }); if(i){ x.style.background='transparent'; x.style.color=C.lime; x.style.boxShadow='inset 0 0 0 2px '+C.lime; } row.appendChild(x); });
    ovGo=btns[0][1]; ov.appendChild(row);
    const hb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 13px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',margin:'6px 0 0',whiteSpace:'nowrap'},'How to play'); hb.dataset.gp='sm-help'; hb.onclick=e=>{ e.stopPropagation(); hb.blur(); openHelp(0); };
    const r2=el('div',{display:'flex',gap:'8px',justifyContent:'center',alignItems:'center'}); r2.appendChild(hb); ov.appendChild(r2);
    if(mode=='c'&&!keep)[['r','Echo Back',rOpen,1,'sm-mode'],['f','Fresh Mix',fOpen,2,'sm-mode2']].forEach(([m,nm,isOpen,pg,gp])=>{ const open=isOpen(), mb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 13px',borderRadius:'999px',border:'2px solid '+INK,background:open?C.gold:PAPER,color:C.forest,cursor:'pointer',margin:'6px 0 0',display:'flex',alignItems:'center',gap:'5px',whiteSpace:'nowrap'}); mb.dataset.gp=gp; mb.dataset.open=open?1:0;
      if(!open){ const k=el('div',{width:'14px',height:'14px'}); k.innerHTML=svgI(LOCK,3.6); mb.appendChild(k); } mb.appendChild(document.createTextNode(nm));
      mb.onclick=e=>{ e.stopPropagation(); mb.blur(); if(performance.now()<overT)return; if(!isOpen()){ openHelp(pg); return; } swap(m); }; r2.appendChild(mb); });
    { /* 50i: the Medals page straight from every screen */ const mb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 11px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',margin:'6px 0 0',whiteSpace:'nowrap'},'Medals'); mb.dataset.gp='sm-medbtn'; mb.dataset.pts=mPts(); mb.onclick=e=>{ e.stopPropagation(); mb.blur(); openHelp(3); }; r2.appendChild(mb); r2.style.gap='6px'; }
    b.appendChild(ov); };
  const unscreen=()=>{ if(ov){ ov.remove(); ov=null; } ovGo=null; ovT=''; };
  /* the How to play card: only on the start, saved-game and end screens */
  const closeHelp=()=>{ if(helpEl){ helpEl.remove(); helpEl=null; } kbFoc=false; };
  const liv=(x,id)=>{ x.dataset.live=id; x.addEventListener('focus',()=>{ if(kbFoc)x.style.outline='3px solid #E0503C'; }); x.addEventListener('blur',()=>{ x.style.outline=''; }); return x; };
  const openHelp=pg=>{ if(helpEl||!ov)return; helpPage=pg==1?1:pg==2?2:pg==3?3:0;
    helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,40,30,.6)',zIndex:30,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'12px',fontFamily:A.font}); helpEl.dataset.gp='sm-card'; helpEl.onclick=closeHelp;
    const card=el('div',{background:PAPER,border:'3px solid '+INK,borderRadius:'16px',padding:'8px 13px',width:'456px',maxHeight:'476px',overflowY:'auto',color:C.forest,boxSizing:'border-box',textAlign:'left'}); card.onclick=e=>e.stopPropagation(); card.addEventListener('pointerdown',()=>{ kbFoc=false; const a=document.activeElement; if(a&&a.dataset&&a.dataset.live)a.style.outline=''; });
    const line=(h,t)=>{ const d=el('div',{fontSize:'12px',lineHeight:1.22,margin:'0 0 3px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    const tabs=el('div',{display:'flex',gap:'6px',margin:'0 0 4px'}); ['How to play','Echo Back','Fresh Mix','Medals'].forEach((n,i)=>{ const on=i==helpPage, t=el('button',{fontFamily:A.font,fontSize:'13px',fontWeight:700,padding:'2px 11px',borderRadius:'999px',border:'2px solid '+INK,background:on?C.forest:PAPER,color:on?PAPER:C.forest,cursor:'pointer'},n); t.dataset.tab=i; t.dataset.on=on?1:0; liv(t,'tab'+i); t.onclick=e=>{ e.stopPropagation(); if(i==helpPage)return; closeHelp(); openHelp(i); }; tabs.appendChild(t); }); card.appendChild(tabs);
    const lookBtn=(s,again,wide)=>{ const ok=earned(s), on=skNow().k==s.k; const x=el('button',{flex:wide?'0 0 120px':'1',fontFamily:A.font,fontSize:'11px',fontWeight:700,padding:'4px 2px',borderRadius:'10px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.55});
        x.innerHTML='<svg viewBox="44 50 392 392" width="'+(wide?64:46)+'" height="'+(wide?64:46)+'" style="display:block;margin:0 auto 1px">'+art(s.k,false).replace(/opacity:\.56/g,'opacity:0')+'</svg>';
        x.appendChild(document.createTextNode(s.n)); x.appendChild(el('div',{fontSize:'10px',fontWeight:500},ok?(on?'In use':'Use this'):s.cr?'Any gold medal':(s.m==2?'Mix of ':s.m?'Echo of ':'Pattern of ')+s.need)); x.dataset.sk=s.k; x.dataset.open=ok?1:0; if(ok)liv(x,'sk-'+s.k); else x.tabIndex=-1; x.onclick=e=>{ e.stopPropagation(); x.blur(); if(!ok)return; REC.pk=s.k; recSave(); A.sfx('blip'); again(); paintBoard(); }; return x; };
    const gotIt=()=>{ const gb=el('button',{display:'block',margin:'0 auto',fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'6px 22px',borderRadius:'999px',border:'2px solid '+INK,background:C.lime,color:C.forest,cursor:'pointer'},'Got it'); gb.dataset.gp='sm-ok'; liv(gb,'ok'); gb.onclick=e=>{ e.stopPropagation(); closeHelp(); }; card.appendChild(gb); helpEl.appendChild(card); b.appendChild(helpEl); };
    if(helpPage==3){ /* 45w: the Medals page */ const big=(h,t)=>{ const d=el('div',{fontSize:'13px',lineHeight:1.3,margin:'0 0 5px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
      big('Medals.','Each of the three games has a bronze, a silver and a gold medal for your longest pattern on this device. Medals you already earned count, and a medal is never taken away.');
      { const d=el('div',{fontSize:'13px',fontWeight:700,margin:'-2px 0 4px'},'Medal points: '+mPts()+' of 9 (bronze 1, silver 2, gold 3).'); d.dataset.gp='sm-mpts'; d.dataset.pts=mPts(); card.appendChild(d); }
      const sqBtn=again=>{ const ok=sqOpen(), on=sqNow(), x=el(ok?'button':'div',{flex:'0 0 104px',fontFamily:A.font,fontSize:'11px',fontWeight:700,padding:'4px 2px',borderRadius:'10px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.55,textAlign:'center',boxSizing:'border-box'});
        x.innerHTML='<div data-gp="sm-sqpic" style="width:64px;height:64px;margin:0 auto 1px;border-radius:50%;background:#2F5E4A">'+sqSvg(on?1:0)+'</div>'; x.appendChild(document.createTextNode('The Squirrel')); x.appendChild(el('div',{fontSize:'10px',fontWeight:500},ok?(on?'Here: send home':'Away: call back'):SQ_NEED+' medal points'));
        x.dataset.gp='sm-sqsw'; x.dataset.open=ok?1:0; x.dataset.on=on?1:0; if(ok){ liv(x,'sq'); x.onclick=e=>{ e.stopPropagation(); x.blur(); REC.sq=sqNow()?0:1; recSave(); A.sfx('blip'); again(); sqPaint(); }; } return x; };
      [['c','Simon Says','Longest pattern'],['r','Echo Back','Longest echo'],['f','Fresh Mix','Longest mix']].forEach(([m,nm,what])=>{ const t=medM(m), row=el('div',{display:'flex',alignItems:'center',gap:'8px',margin:'0 0 4px',padding:'3px 8px',border:'2px solid '+INK,borderRadius:'10px',background:'#FFFDF6'}); row.dataset.gp='sm-med-'+m; row.dataset.medal=t;
        const lab=el('div',{flex:'1',fontSize:'12.5px',lineHeight:1.25}); lab.append(el('b',{},nm),el('div',{},what+': '+rn(MEDK[m]))); row.appendChild(lab);
        [1,2,3].forEach(k=>{ const got=t>=k, c=el('div',{width:'70px',textAlign:'center',fontSize:'11px',fontWeight:700,opacity:got?1:.7}); c.dataset.tier=k; c.dataset.got=got?1:0; c.innerHTML='<div style="display:flex;justify-content:center">'+medal(got?k:0,30)+'</div>'; c.appendChild(document.createTextNode(MEDN[k]+' '+MEDL[m][k-1])); row.appendChild(c); }); card.appendChild(row); });
      const mr=el('div',{display:'flex',gap:'12px',alignItems:'center',margin:'1px 0 7px'}), paintM=()=>{ mr.innerHTML=''; const cb=lookBtn(SK[6],paintM,true); cb.style.flex='0 0 104px'; mr.appendChild(cb); mr.appendChild(sqBtn(paintM)); mr.appendChild(el('div',{fontSize:'12px',lineHeight:1.28,flex:'1'},'The Crown look is earned by a gold medal in any one of the three games. The Squirrel comes to watch at '+SQ_NEED+' medal points and keeps an acorn for every round you finish while it is here'+(sqOpen()?': '+rn('ac')+' so far.':'.'))); }; mr.dataset.gp='sm-crownrow'; mr.style.gap='9px'; paintM(); card.appendChild(mr);
      { /* 50i: the pile */ const a=rn('ac'), t=sqOpen()?pileOf(a):0, d=el('div',{display:'flex',gap:'8px',alignItems:'center',margin:'-4px 0 5px',fontSize:'11.5px',lineHeight:1.25}); d.dataset.gp='sm-pilerow'; d.dataset.t=t; d.innerHTML='<div style="flex:0 0 38px;height:31px;opacity:'+(t?1:.5)+'">'+pileSvg(t||1)+'</div>'; d.appendChild(el('div',{flex:'1'},'Acorn pile: small at '+PILE[0]+' acorns, bigger at '+PILE[1]+', a golden acorn on top at '+PILE[2]+'.'+(sqOpen()&&t<3?' Next size at '+PILE[t]+'.':'')+' Acorns buy nothing.')); card.appendChild(d); }
      gotIt(); return; }
    if(helpPage==2){ const big=(h,t)=>{ const d=el('div',{fontSize:'13px',lineHeight:1.3,margin:'0 0 7px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); }, M=SK[5];
      big('Fresh Mix.','Every round the pads play a brand new pattern, one pad longer than the last. Press the same pads in the same order. Nothing carries over from the round before, so you start remembering from nothing each time.');
      big('Rounds.','The first pattern is '+F0+' pads long, the next one '+(F0+1)+', and so on. One wrong pad ends the game.');
      big('No score.','Fresh Mix gives no score and no tickets, it is never a saved game, and Second Chance and the Learning retry stay out of it. It keeps its own records. Hint still plays the pattern again.');
      const rr=el('div',{fontSize:'13px',margin:'0 0 7px',display:'flex',gap:'0 18px'}); [['Longest mix','fb'],['Mix games','fg']].forEach(([n,k])=>{ const d=el('span',{},n+' '), v=el('b',{},String(rn(k))); v.dataset.frec=k; d.appendChild(v); rr.appendChild(d); }); card.appendChild(rr);
      const mr=el('div',{display:'flex',gap:'12px',alignItems:'center',margin:'0 0 8px'}), paintM=()=>{ mr.innerHTML=''; mr.appendChild(lookBtn(M,paintM,true)); mr.appendChild(el('div',{fontSize:'12.5px',lineHeight:1.3,flex:'1'},'The Autumn look is earned by a mix of '+M.need+'. Once it is yours, pick it here for all three games.')); }; paintM(); card.appendChild(mr);
      const foot=el('div',{fontSize:'13px',fontWeight:700,margin:'0 0 8px',textAlign:'center'});
      if(!fOpen()){ foot.dataset.gp='sm-flock'; foot.style.display='flex'; foot.style.justifyContent='center'; foot.style.alignItems='center'; foot.style.gap='6px'; const k=el('div',{width:'16px',height:'16px',flex:'0 0 16px'}); k.innerHTML=svgI(LOCK,3.6); foot.append(k,document.createTextNode('Opens when you finish '+NEED_F+' games of Simon Says: '+Math.min(NEED_F,rn('g'))+' of '+NEED_F+'.')); }
      else if(mode=='f'){ foot.textContent='You are in Fresh Mix now.'; }
      else if(mode=='r'){ foot.textContent='Go back to Simon Says first.'; }
      else if(keep){ foot.textContent='Resume or restart your saved game first.'; }
      else { const go=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'6px 20px',borderRadius:'999px',border:'2px solid '+INK,background:C.gold,color:INK,cursor:'pointer'},'Play Fresh Mix'); go.dataset.gp='sm-fgo'; liv(go,'go'); go.onclick=e=>{ e.stopPropagation(); closeHelp(); swap('f'); }; foot.appendChild(go); }
      card.appendChild(foot); gotIt(); return; }
    if(helpPage==1){ const big=(h,t)=>{ const d=el('div',{fontSize:'13px',lineHeight:1.3,margin:'0 0 7px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
      big('Echo Back.','The pads light up in a pattern, the same as always. When it stops, press them in BACKWARDS order: the last pad first, the first pad last. The pattern grows by one every round, and one wrong pad ends the game.');
      big('Example.','The pattern is Leaf, Sun, Drop. You press Drop, Sun, Leaf.');
      big('No score.','Echo Back gives no score and no tickets, it is never a saved game, and Second Chance and the Learning retry stay out of it. It keeps its own records. Hint still plays the pattern again.');
      const rr=el('div',{fontSize:'13px',margin:'0 0 7px',display:'flex',gap:'0 18px'}); [['Longest echo','rb'],['Echo games','rg']].forEach(([n,k])=>{ const d=el('span',{},n+' '), v=el('b',{},String(rn(k))); v.dataset.rrec=k; d.appendChild(v); rr.appendChild(d); }); card.appendChild(rr);
      const mr=el('div',{display:'flex',gap:'12px',alignItems:'center',margin:'0 0 8px'}), paintM=()=>{ mr.innerHTML=''; mr.appendChild(lookBtn(SK[4],paintM,true)); mr.appendChild(el('div',{fontSize:'12.5px',lineHeight:1.3,flex:'1'},'The Moonlit look is earned by an echo of '+SK[4].need+'. Once it is yours, pick it here for all three games.')); }; paintM(); card.appendChild(mr);
      const foot=el('div',{fontSize:'13px',fontWeight:700,margin:'0 0 8px',textAlign:'center'});
      if(!rOpen()){ foot.dataset.gp='sm-rlock'; foot.style.display='flex'; foot.style.justifyContent='center'; foot.style.alignItems='center'; foot.style.gap='6px'; const k=el('div',{width:'16px',height:'16px',flex:'0 0 16px'}); k.innerHTML=svgI(LOCK,3.6); foot.append(k,document.createTextNode('Opens when you finish '+NEED_R+' games of Simon Says: '+Math.min(NEED_R,rn('g'))+' of '+NEED_R+'.')); }
      else if(mode=='r'){ foot.textContent='You are in Echo Back now.'; }
      else if(mode=='f'){ foot.textContent='Go back to Simon Says first.'; }
      else if(keep){ foot.textContent='Resume or restart your saved game first.'; }
      else { const go=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'6px 20px',borderRadius:'999px',border:'2px solid '+INK,background:C.gold,color:INK,cursor:'pointer'},'Play Echo Back'); go.dataset.gp='sm-rgo'; liv(go,'go'); go.onclick=e=>{ e.stopPropagation(); closeHelp(); swap('r'); }; foot.appendChild(go); }
      card.appendChild(foot); gotIt(); return; }
    line('Goal.','The pads light up in a pattern. When it stops, press the same pads in the same order. The pattern grows by one every round.');
    line('Pads.','Each pad has its own picture and its own note: go by colour, by picture or by ear.');
    const pr=el('div',{display:'flex',gap:'6px',margin:'1px 0 3px',justifyContent:'center'}); pr.dataset.gp='sm-pics'; card.appendChild(pr);
    NAMES.forEach((n,i)=>{ const d=el('div',{width:'84px',textAlign:'center',fontSize:'11px',fontWeight:700}); d.innerHTML='<div style="width:30px;height:30px;margin:0 auto 1px;border:2px solid '+INK+';border-radius:8px;background:'+PAL.plain[i]+';display:flex;align-items:center;justify-content:center;box-sizing:border-box"><div style="width:21px;height:21px">'+svgI(MARK[i],3.2)+'</div></div>'; d.appendChild(document.createTextNode(n+(TOUCH?'':' ('+KEYS[i]+' or '+(i+1)+')'))); pr.appendChild(d); });
    line(TOUCH?'Play.':'Keys.',TOUCH?'Tap the pads. Taps do not count while the pattern is playing.':'Click the pads, or press Q W A S or 1 2 3 4. Presses do not count while the pattern is playing.');
    line('Score.','The first round pays 10 and every round pays double the one before. One wrong pad ends the game.');
    line('Card.','H opens and closes this card. Tab walks its buttons, Enter presses one.'); if(TOUCH)card.lastChild.remove();
    line('Help.','Hint plays the pattern again. A Second Chance forgives a wrong pad. With Learning on, a right answer lets you retry once each round.');
    const r1=el('div',{fontSize:'12px',margin:'0 0 3px',lineHeight:1.25,display:'flex',flexWrap:'wrap',gap:'0 14px'}); r1.dataset.gp='sm-rec';
    [['Longest pattern','bp'],['Best score','bs'],['Games','g'],['Rounds done','rd'],['Right pads','pd']].forEach(([n,k],i)=>{ const d=el('span',{},n+' '), v=el('b',{},k=='bs'?A.fmt(rn(k)):String(rn(k))); v.dataset.rec=k; d.appendChild(v); r1.appendChild(d); }); card.appendChild(el('div',{fontSize:'13px',fontWeight:700,margin:'0 0 1px'},'On this device')); card.appendChild(r1);
    card.appendChild(el('div',{fontSize:'13px',fontWeight:700,margin:'0 0 3px'},'Looks (earned by your longest pattern)'));
    const sr=el('div',{display:'flex',gap:'6px',margin:'0 0 5px'});
    const paintS=()=>{ sr.innerHTML=''; SK.forEach(s=>{ if(!s.m&&!s.cr)sr.appendChild(lookBtn(s,paintS)); }); };
    paintS(); card.appendChild(sr);
    gotIt(); };
  /* input: this game only */
  b.addEventListener('pointerdown',e=>{ if(st=='away'&&!ov&&!helpEl){ e.preventDefault(); back(); } },true);
  window.addEventListener('blur',onBlur); window.addEventListener('focus',onFocus); document.addEventListener('visibilitychange',onVis);
  svg.addEventListener('pointerdown',e=>{ if(e.button>0)return; const g=e.target.closest&&e.target.closest('[data-pad]'); if(!g)return; e.preventDefault(); press(+g.dataset.pad); });
  const KEY={q:0,w:1,a:2,s:3,'1':0,'2':1,'3':2,'4':3};
  const kd=e=>{ if(e.ctrlKey||e.metaKey||e.altKey)return; const tg=e.target&&e.target.tagName; if(tg=='INPUT'||tg=='TEXTAREA'||tg=='SELECT')return;
    const k=String(e.key).toLowerCase(), go=(k==' '||k=='enter');
    if(helpEl){ const act=document.activeElement, inC=kbFoc&&act&&act.dataset&&act.dataset.live&&helpEl.contains(act);
      if(k=='tab'){ e.preventDefault(); e.stopPropagation(); const L=[...helpEl.querySelectorAll('[data-live]')]; if(!L.length)return; let i=L.indexOf(act); i=i<0?(e.shiftKey?L.length-1:0):(i+(e.shiftKey?-1:1)+L.length)%L.length; kbFoc=true; if(act&&act.blur&&act!=L[i])act.blur(); L[i].focus(); L[i].style.outline='3px solid #E0503C'; return; }
      if(k=='h'){ e.preventDefault(); e.stopPropagation(); if(!e.repeat)closeHelp(); return; }
      if(k=='escape'||go){ e.preventDefault(); e.stopPropagation(); if(e.repeat)return;
        if(go&&inC){ const id=act.dataset.live; act.click(); if(helpEl){ kbFoc=true; const n=helpEl.querySelector('[data-live="'+id+'"]'); if(n){ n.focus(); n.style.outline='3px solid #E0503C'; } } return; }
        closeHelp(); } else if(k in KEY){ e.preventDefault(); e.stopPropagation(); } return; }
    if(st=='quiz')return;
    if(k=='h'&&ov){ e.preventDefault(); if(!e.repeat)openHelp(mode=='r'?1:mode=='f'?2:0); return; }
    if(tg=='BUTTON'&&go)return;
    if(ov){ if(go){ e.preventDefault(); if(e.repeat||performance.now()<overT)return; if(ovGo)ovGo(); } return; }
    if(st=='away'){ if(k in KEY||go){ e.preventDefault(); if(!e.repeat)back(); } return; }
    if(k in KEY){ e.preventDefault(); if(e.repeat)return; press(KEY[k]); } };
  window.addEventListener('keydown',kd,true);
  paintBoard(); hud();
  const okSave=R=>{ try{ return !!R&&Array.isArray(R.seq)&&R.seq.length>=1&&R.seq.length<=400&&R.seq.every(v=>Number.isInteger(v)&&v>=0&&v<=3); }catch(e){ return false; } };
  const RS=api.resume&&api.resume.seq!==undefined?api.resume:null;
  if(RS&&okSave(RS)){ keep=RS; resumed=true; screen('WELCOME BACK',['Your pattern is '+RS.seq.length+' long.','Watch it once more.'],[['Resume',()=>resume(RS)],['New game',newGame]]); }
  else { if(RS){ badSnap=RS; try{ console.warn('Simon Says: the saved game could not be read and was left alone'); }catch(e){} }
    startScreen(); }
  A._dbg=A._dbg||{}; A._dbg.simon={gp:()=>({st,seq:seq.slice(),pos,busy,lost,secondLeft,retryUsed,doneGap,lit:pads.map(p=>p.on?1:0).join(''),cross:pads.map(p=>p.x.style.display=='none'?0:1).join(''),rec:JSON.parse(JSON.stringify(REC)),look:skNow().k,recBad,help:!!helpEl,screen:ov?ovT:'',lines:ov?[...ov.children].map(c=>c.textContent):[],hub:hubN.textContent,word:hubW.textContent,status:stat.style.display=='none'?'':stat.textContent,log:log.slice(),sparks:b.querySelectorAll('[data-gp=sm-spark]').length,rings:b.querySelectorAll('[data-gp=sm-ring]').length,guard:performance.now()<overT,keep:!!keep,bad:!!badSnap,touch:TOUCH,resumed,newSk,mode,awayF,helpPage,rOpen:rOpen(),want:seq.length?want():-1,NEED_R,NEED_F,F0,fOpen:fOpen(),doneN,kbFoc,looks:SK.map(s=>s.k+(earned(s)?1:0)).join(),MEDL,med:{c:medM('c'),r:medM('r'),f:medM('f')},crown:crownOpen(),newMed,mpts:mPts(),SQ_NEED,sqOpen:sqOpen(),sqOn:sqNow(),sqNew,sqEyes:sqEl.dataset.eyes||'',sqShown:sqEl.style.display!='none',acorns:sqTag.style.display=='none'?'':sqTag.textContent,PILE,pile:+pileEl.dataset.t,pileShown:pileEl.style.display!='none',bq:bq.slice(),medLine:{c:medLine('c'),r:medLine('r'),f:medLine('f')},pill:pM.style.display=='none'?'':pM.textContent,foc:(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.live)||''}),
    help:openHelp, swap, blur:onBlur, focus:onFocus, snapNow:()=>snapFn(), press:i=>press(i), show:playSeq, skip:()=>{ if(st!='show')return false; seqT.forEach(id=>{ clearTimeout(id); tos.delete(id); }); seqT=[]; busy=false; st='turn'; hud(); return true; },
    set:o=>{ if(o.seq){ seq=o.seq.slice(); pos=0; } if(o.overT!=null)overT=performance.now()+o.overT; if(o.secondLeft!=null)secondLeft=o.secondLeft; if(o.bp!=null&&o.bp>rn('bp')){ REC.bp=o.bp; recSave(); paintBoard(); } if(o.rec){ Object.assign(REC,o.rec); recSave(); paintBoard(); } hud(); }, art:{sqSvg,pileSvg}, say:t=>banner(t)};
  return()=>{ gone=true; tos.forEach(clearTimeout); window.removeEventListener('keydown',kd,true); window.removeEventListener('blur',onBlur); window.removeEventListener('focus',onFocus); document.removeEventListener('visibilitychange',onVis); if(A._dbg)delete A._dbg.simon; };
}});

/* 39n Games Polish lap 1: Minesweeper. The rule lines (field sizes, the safe first tile, the Mine Scanner, the Learning quiz, the Blast Shield, the flood, both score lines, minesHard) are the old ones; drawing, keys, quick open, Flag mode, the card, records and flags are new. */
A.register('mines', { mount(host, api){
  const INK='#2B2A26', PAPER='#FBF7EE', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const wrap=el('div',{width:'480px',height:'480px',margin:'0 auto',position:'relative'}); wrap.dataset.gp='ms-wrap'; host.appendChild(wrap);
  const css=document.createElement('style'); css.textContent='@keyframes msPop{0%{transform:scale(.55);opacity:.25}100%{transform:none;opacity:1}}@keyframes msBlink{50%{opacity:.35}}[data-gp=card] button:focus-visible{outline:3px solid #E8843A;outline-offset:1px}'; wrap.appendChild(css);
  const b=el('div',{width:'480px',height:'480px',boxSizing:'border-box',background:'#2E6B4A',backgroundImage:'repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 12px,rgba(0,0,0,0) 12px 24px)',border:'3px solid '+INK,boxShadow:'inset 0 0 0 7px #8A5A35, inset 0 0 0 9.5px '+INK,borderRadius:'12px',position:'relative',fontFamily:A.font,overflow:'hidden',userSelect:'none',touchAction:'manipulation'}); wrap.appendChild(b);
  const svg=(inner,sw)=>'<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke="'+INK+'" stroke-width="'+(sw||2.8)+'" stroke-linejoin="round" stroke-linecap="round" style="display:block">'+inner+'</svg>';
  /* drawn pieces */
  const pole='<path d="M9 44 H23"/><path d="M15 5 V44" stroke-width="3.6"/>';
  const SK=[
    {k:'plain',n:'Red Pennant',need:0,art:pole+'<path d="M16 6 L41 15 L16 25 Z" fill="#C8503C"/>'},
    {k:'leaf',n:'Leaf Flag',need:3,art:pole+'<path d="M16 6 L41 15 L16 25 Z" fill="#3F8F5A"/><path d="M19 15.5 H31 M23 15.5 L26 12 M23 15.5 L26 19" stroke="#FBF7EE" stroke-width="2"/>'},
    {k:'camp',n:'Camp Banner',need:8,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#E8843A"/><path d="M21 21 L27 10 L33 21 Z" fill="#FBF7EE" stroke-width="2"/>'},
    {k:'star',n:'Gold Star',need:15,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#E9B93A"/><path d="M26 9.5 L27.9 13.6 L32.4 14 L29 17 L30 21.4 L26 19.1 L22 21.4 L23 17 L19.6 14 L24.1 13.6 Z" fill="#FBF7EE" stroke-width="1.6"/>'},
    {k:'flower',n:'Flower Flag',need:1,big:1,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#D98A9C"/><g fill="#FBF7EE" stroke-width="1.4"><circle cx="27" cy="11" r="2.7"/><circle cx="27" cy="20" r="2.7"/><circle cx="22.5" cy="15.5" r="2.7"/><circle cx="31.5" cy="15.5" r="2.7"/></g><circle cx="27" cy="15.5" r="2.3" fill="#E9B93A" stroke-width="1.4"/>'}   /* 41u: earned in the Big Meadow */
    ,{k:'sun',n:'Sun Flag',need:3,day:1,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#8FC3D8"/><path d="M26 8.4 V10.2 M26 20.8 V22.6 M19.4 15.5 H21.2 M30.8 15.5 H32.6 M21.3 10.8 L22.6 12.1 M29.4 18.9 L30.7 20.2 M30.7 10.8 L29.4 12.1 M22.6 18.9 L21.3 20.2" stroke-width="1.5"/><circle cx="26" cy="15.5" r="3.3" fill="#E9B93A" stroke-width="1.5"/>'}   /* 43x: earned by Daily Fields */
    ,{k:'crown',n:'Crown',need:0,crown:1,art:pole+'<path d="M16 6 H42 L35 15.5 L42 25 H16 Z" fill="#8E2F2B"/><path d="M20.5 20.5 V11 L24.3 15 L27.5 9.5 L30.7 15 L34.5 11 V20.5 Z" fill="#E9B93A" stroke-width="1.5"/>'}   /* 45n: opened by a gold medal */
  ];
  /* 41u Games Polish lap 2: a pause that covers the field, and the Big Meadow (14 by 14, its own records, never the arcade score or the saved field) */
  const PAUSEI='<rect x="11" y="9" width="9" height="30" rx="2" fill="'+INK+'" stroke="none"/><rect x="28" y="9" width="9" height="30" rx="2" fill="'+INK+'" stroke="none"/>';
  const LOCK='<path d="M16 22 V15 C16 5 32 5 32 15 V22" stroke-width="4"/><rect x="9" y="21" width="30" height="22" rx="4" fill="#E9B93A" stroke-width="3.4"/><circle cx="24" cy="32" r="3" fill="'+INK+'" stroke="none"/>';
  const BN=14, BM=34, M_NEED=2;
  /* 43x Games Polish lap 3: the Daily Field (one seeded 12 by 12 field a day, its own records, never the arcade score or the saved field), H / Q / Tab keys */
  const DN=12, DM=22, D_NEED=3, DS_NEED=3;
  /* 45n Games Polish lap 4: medals for the Big Meadow (by its fastest time) and the Daily Field (by days cleared), read from the records players already have; the Crown flag; Maybe marks (a ? on a tile you are not sure of, switched on in the card) */
  const MMED=[0,300,180], DMED=[1,5,12], MEDN=['','Bronze','Silver','Gold'], MEDC=['','#B87A4A','#B9BEC4','#E9B93A'];
  const MEDAL=t=>t?'<path d="M14 3 L20 20 H28 L34 3 Z" fill="#C8503C"/><circle cx="24" cy="30" r="13.5" fill="'+MEDC[t]+'"/><circle cx="24" cy="30" r="7.5" stroke-width="2"/>':'<circle cx="24" cy="30" r="13.5" stroke-dasharray="4 5" stroke-width="2.4"/>';
  const QMARK='<path d="M15 17 C15 5 33 5 33 16 C33 23 24 22 24 30" stroke-width="9.5"/><path d="M15 17 C15 5 33 5 33 16 C33 23 24 22 24 30" stroke="#FBF7EE" stroke-width="4.8"/><circle cx="24" cy="40.5" r="4" fill="#FBF7EE" stroke-width="2.4"/>';
  /* 47j Games Polish lap 5: six medals read from the records players already have, a Medals page, the Flower Meadow look for 6 medal points, End this field on the pause screen of the Big Meadow and the Daily Field, numbers whose flags are all planted turn pale */
  const MDS=[{k:'g',n:'Field Clearer',lab:'Fields cleared',lim:[3,15,40]},{k:'bw',n:'Winning Row',lab:'Most fields cleared in a row',lim:[2,4,7]},{k:'bs',n:'Sharp Eye',lab:'Best score on a field',lim:[800,1050,1250]},{k:'op',n:'Tile Turner',lab:'Tiles opened in all',lim:[500,2500,10000]},{k:'mf',n:'Meadow Keeper',lab:'Fastest Big Meadow',old:1},{k:'dc',n:'Daily Regular',lab:'Daily Fields cleared',old:1}], F_NEED=6, DIMC='#A89468';
  const FLS=c=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="'+c+'" stroke="#2B2A26" stroke-width="2"><circle cx="12" cy="6.5" r="4"/><circle cx="12" cy="17.5" r="4"/><circle cx="6.5" cy="12" r="4"/><circle cx="17.5" cy="12" r="4"/></g><circle cx="12" cy="12" r="3.4" fill="#E9B93A" stroke="#2B2A26" stroke-width="2"/></svg>')+'")', FLW=[FLS('#FBF7EE'),FLS('#F2C4CE')], FLH=i=>(Math.imul(i+3,2654435761)>>>0)%100;
  /* 49y Games Polish lap 6: the Stone Path look for 12 medal points (opened tiles become paving stones), a red ring on a number with too many flags, End this field asks twice */
  const P_NEED=12, OVC='#B3261E', STC=['#DAD3C4','#CFC7B6'];
  const STS=k=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#2B2A26" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+k+'</svg>')+'")', STW=[STS('<path d="M4 10 L10 6 L13 12 L19 9"/>'),STS('<ellipse cx="38" cy="40.5" rx="5.5" ry="3.6" fill="#A79E8C"/><ellipse cx="29" cy="43" rx="3.4" ry="2.4" fill="#BDB5A3"/>'),STS('<path d="M4 45 C3 39 7 38 8.5 41 C9 35.5 15 36.5 14 41 C17 39 19.5 42 18 45 Z" fill="#6CB368"/>')];
  const num=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
  let dayFake=null; const dfm=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const dayKey=()=>dayFake||dfm(new Date()), dayName=k=>{ const q=String(k).split('-'); return (MON[+q[1]-1]||'')+' '+(+q[2]); }, dayBefore=k=>{ const q=String(k).split('-'); return dfm(new Date(+q[0],+q[1]-1,+q[2]-1)); };
  const rng=str=>{ let h=2166136261; for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619); let a=h>>>0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
  const dailyPic=()=>{ let t=''; const k=dayKey(), r=rng('pic'+k); for(let y=0;y<12;y++)for(let x=0;x<12;x++){ const o=(x>2&&x<8&&y>4&&y<10)||(x>5&&x<10&&y>6&&y<11); t+='<rect x="'+(x*9+2)+'" y="'+(y*9+2)+'" width="9" height="9" fill="'+(o?(((x+y)&1)?'#E2CD9C':'#ECDBB1'):(((x+y)&1)?'#8FB257':'#9DBF62'))+'" stroke="'+INK+'" stroke-width=".7"/>'; }
    return '<svg viewBox="-3 -3 118 118" width="100%" height="100%" style="display:block"><rect x="-1.5" y="-1.5" width="115" height="115" rx="4" fill="#8A5A35" stroke="'+INK+'" stroke-width="3"/>'+t+'<g stroke="'+INK+'" stroke-linejoin="round" stroke-linecap="round"><path d="M83 12 V7 M83 39 V44 M65 25.5 H60 M101 25.5 H106 M70.5 13 L67 9.5 M95.5 38 L99 41.5 M95.5 13 L99 9.5 M70.5 38 L67 41.5" stroke-width="2.6"/><circle cx="83" cy="25.5" r="11" fill="#E9B93A" stroke-width="2.6"/><rect x="8" y="10" width="34" height="36" rx="4" fill="#FBF7EE" stroke-width="2.6"/><path d="M8 20 V14 Q8 10 12 10 H38 Q42 10 42 14 V20 Z" fill="#C8503C" stroke-width="2.6"/><path d="M17 7 V13 M33 7 V13" stroke-width="2.6"/></g><text x="25" y="39" text-anchor="middle" font-family="'+A.font+'" font-weight="700" font-size="17" fill="'+INK+'">'+(+k.split('-')[2]||1)+'</text></svg>'; };
  const meadowPic=()=>{ let t=''; const fl=[[2,2],[11,3],[5,11],[12,9]]; for(let y=0;y<14;y++)for(let x=0;x<14;x++){ const o=(x>3&&x<10&&y>3&&y<9)||(x>6&&x<12&&y>7&&y<12); t+='<rect x="'+x*8+'" y="'+y*8+'" width="8" height="8" fill="'+(o?(((x+y)&1)?'#E2CD9C':'#ECDBB1'):(((x+y)&1)?'#5FA65C':'#6CB368'))+'" stroke="'+INK+'" stroke-width=".7"/>'; }
    fl.forEach(([x,y])=>{ t+='<path d="M'+(x*8+2.5)+' '+(y*8+1.2)+' V'+(y*8+7)+'" stroke="'+INK+'" stroke-width="1.1"/><path d="M'+(x*8+2.5)+' '+(y*8+1.2)+' L'+(x*8+7)+' '+(y*8+2.9)+' L'+(x*8+2.5)+' '+(y*8+4.6)+' Z" fill="#C8503C" stroke="'+INK+'" stroke-width=".7" stroke-linejoin="round"/>'; });
    return '<svg viewBox="-3 -3 118 118" width="100%" height="100%" style="display:block"><rect x="-1.5" y="-1.5" width="115" height="115" rx="4" fill="#8A5A35" stroke="'+INK+'" stroke-width="3"/>'+t+'</svg>'; };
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
  const dOpen=()=>(REC.g||0)>=D_NEED, dRun=()=>{ const k=dayKey(); return (REC.dd==k||REC.dd==dayBefore(k))?(REC.ds||0):0; }, dToday=()=>(REC.dt&&REC.dt.k==dayKey()&&REC.dt.t!=null)?REC.dt.t:null;
  const medM=()=>REC.mf==null?0:REC.mf<=MMED[2]?3:REC.mf<=MMED[1]?2:1, medD=()=>{ const c=REC.dc||0; return c>=DMED[2]?3:c>=DMED[1]?2:c>=DMED[0]?1:0; }, crownOpen=()=>medM()>=3||medD()>=3;
  const medLine=dy=>{ const m=dy?medD():medM(); return m>=3?'You hold the gold medal.':dy?(m==0?'Bronze medal: clear a Daily Field.':MEDN[m+1]+' medal: '+DMED[m]+' days cleared. You have '+(REC.dc||0)+'.'):(m==0?'Bronze medal: clear the Big Meadow.':MEDN[m+1]+' medal: clear it in '+fmtT(MMED[m])+' or less.'); };
  const earned=s=>s.crown?crownOpen():s.day?(REC.dc||0)>=s.need:s.big?(REC.mc||0)>=s.need:(REC.g||0)>=s.need, mOpen=()=>(REC.g||0)>=M_NEED, skNow=()=>{ const s=SK.find(x=>x.k==REC.sk); return s&&earned(s)?s:SK[0]; };
  const mdVal=e=>e.k=='bs'?Math.max(0,...Object.keys(REC.bs||{}).map(k=>+REC.bs[k]||0)):(+REC[e.k]||0), mdOf=e=>recBad?0:e.k=='mf'?medM():e.k=='dc'?medD():(v=>v>=e.lim[2]?3:v>=e.lim[1]?2:v>=e.lim[0]?1:0)(mdVal(e)), mPts=()=>MDS.reduce((a,e)=>a+mdOf(e),0), flOpen=()=>mPts()>=F_NEED, flNow=()=>REC.fm==1&&flOpen(), spOpen=()=>mPts()>=P_NEED, spNow=()=>REC.sp==1&&spOpen();
  let flOn=flNow(), gave=false, newMd=[], flNew=false, spOn=spNow(), spNew=false, arm=0, armT=0;
  const fmtT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  let gone=false; const tos=new Set(), later=(fn,ms)=>{ const id=setTimeout(()=>{ tos.delete(id); if(!gone)fn(); },ms); tos.add(id); return id; };
  let N=10, M=14, iv, st='ready', ov=null, ovGo=null, overT=0, helpEl=null, G=null, cur=0, kb=false, fmode=false, keep=null, againEl=null, lp=null, paused=false, padT=0, big=false, helpTab=0, modeOk=false, daily=false, kbFoc=false, kbHit=false;
  /* the top line */
  const hud=el('div',{position:'absolute',left:'20px',right:'20px',top:'17px',height:'26px',display:'flex',gap:'6px',alignItems:'center',justifyContent:'center'}); b.appendChild(hud);
  const pill=(k,icon)=>{ const p=el('div',{background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'2px 10px 2px '+(icon?'5px':'10px'),fontSize:'12px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'3px',height:'18px'}); if(icon){ const d=el('div',{width:'17px',height:'17px'}); d.innerHTML=svg(icon,3.6); p.appendChild(d); } const s=el('span',{},''); s.dataset.gp='ms-'+k; p.appendChild(s); hud.appendChild(p); p._t=s; return p; };
  const hM=pill('left',MINE), hT=pill('time'), hS=pill('shield',SHIELD);
  const fb=el('button',{fontFamily:A.font,background:PAPER,border:'2px solid '+INK,borderRadius:'999px',padding:'2px 10px 2px 5px',fontSize:'12px',fontWeight:700,color:C.forest,whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'3px',height:'26px',cursor:'pointer',boxSizing:'border-box'}); fb.dataset.gp='ms-fmode';
  const fbI=el('div',{width:'17px',height:'17px'}), fbT=el('span',{},''); fb.append(fbI,fbT); hud.appendChild(fb);
  const PB=el('button',{width:'26px',height:'26px',padding:'4px',borderRadius:'50%',border:'2px solid '+INK,background:PAPER,cursor:'pointer',boxSizing:'border-box',flex:'0 0 auto'}); PB.dataset.gp='ms-pause'; PB.title='Pause'; PB.setAttribute('aria-label','Pause'); PB.innerHTML=svg(PAUSEI); hud.appendChild(PB);
  PB.onclick=e=>{ e.stopPropagation(); PB.blur(); pause(); };
  fb.onclick=e=>{ e.stopPropagation(); fb.blur(); if(st!='play'||paused)return; fmode=!fmode; A.sfx('blip'); hudShow(); };
  const gridBox=el('div',{position:'absolute',left:'32px',top:'50px',width:'416px',height:'416px'}); b.appendChild(gridBox);
  const hudShow=()=>{ const g=G; if(g&&g.dims)g.dims(); hM._t.textContent='MINES '+(g?g.M-g.flags():daily?DM:big?BM:A.D(8,14,26)); hT._t.textContent='TIME '+fmtT(g?g.t():0); const sh=g?g.shield():A.U('shield'); hS.style.display=(sh>0||A.U('shield')>0)?'flex':'none'; hS._t.textContent='x '+sh;
    fbI.innerHTML=svg(skNow().art,3.6); fbT.textContent='Flag mode: '+(fmode?'ON':'off'); fb.style.background=fmode?'#FFE9A8':PAPER; fb.style.borderColor=fmode?'#B8860B':INK; fb.style.opacity=st=='play'?1:.6; PB.style.opacity=(st=='play'&&!paused&&g&&!g.first()&&!g.dead())?1:.5; };
  /* effects */
  const pop=(i,txt,col)=>{ if(!G)return; const cw=410/G.N, x=35+(i%G.N+.5)*cw, y=53+(i/G.N|0)*cw;
    const p=el('div',{position:'absolute',left:Math.max(4,Math.min(336,x-70))+'px',top:Math.max(48,y-6)+'px',width:'140px',textAlign:'center',fontSize:'15px',fontWeight:700,color:col||PAPER,textShadow:'0 2px 0 '+INK+',0 -1px 0 '+INK+',1px 0 0 '+INK+',-1px 0 0 '+INK,zIndex:8,pointerEvents:'none',transition:'transform .8s ease-out, opacity .8s ease-in'},txt); p.dataset.gp='ms-pop'; b.appendChild(p);
    if(!A.lowFx)requestAnimationFrame(()=>{ p.style.transform='translateY(-24px)'; p.style.opacity=0; }); later(()=>p.remove(),A.lowFx?700:850); };
  const sparks=(i,col)=>{ if(A.lowFx||!G)return; const cw=410/G.N, cx=35+(i%G.N+.5)*cw, cy=53+((i/G.N|0)+.5)*cw;
    for(let k=0;k<8;k++){ const a=k/8*6.283+.3, d=34+Math.random()*20, s=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'8px',height:'8px',borderRadius:k%2?'50%':'2px',background:k%2?col:PAPER,border:'1.5px solid '+INK,zIndex:7,pointerEvents:'none',transition:'transform .6s cubic-bezier(.2,.7,.3,1), opacity .6s ease-in'}); s.dataset.gp='ms-spark';
      b.appendChild(s); requestAnimationFrame(()=>{ s.style.transform='translate('+Math.round(Math.cos(a)*d)+'px,'+Math.round(Math.sin(a)*d)+'px) rotate(140deg)'; s.style.opacity=0; }); later(()=>s.remove(),700); } };
  const shake=()=>{ if(A.lowFx||!b.animate)return; try{ b.animate([{transform:'translate(0,0)'},{transform:'translate(-6px,3px)'},{transform:'translate(5px,-4px)'},{transform:'translate(-3px,2px)'},{transform:'translate(0,0)'}],{duration:320}); }catch(e){} };
  /* screens */
  const screen=(title,lines,btns,tint,noMode,med)=>{ modeOk=!noMode; if(ov)ov.remove(); ov=el('div',{position:'absolute',inset:0,background:tint||'rgba(1,60,45,.92)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'7px',color:'#fff',textAlign:'center',zIndex:5,borderRadius:'9px',padding:'0 26px'}); ov.dataset.gp='ms-screen';
    const tt=el('div',{fontSize:med?'27px':'32px',fontWeight:700,color:C.lime,margin:'0 0 4px'},title);
    if(med){ const tw=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'7px'}), md=el('div',{width:'38px',height:'38px',flex:'0 0 auto',margin:'0 0 4px'}); md.innerHTML=svg(MEDAL(med),3); md.dataset.gp='ms-smed'; md.dataset.medal=med; tw.append(md,tt); ov.appendChild(tw); } else ov.appendChild(tt);
    lines.forEach(t=>{ if(t)ov.appendChild(el('div',{fontSize:'15px',fontWeight:500,lineHeight:1.25},t)); });
    const row=el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center',margin:'8px 0 0'});
    btns.forEach(([label,fn],i)=>{ const x=btn(label,()=>{ if(performance.now()<overT)return; fn(); }); x.dataset.bi=i; if(i){ x.style.background='transparent'; x.style.color=C.lime; x.style.boxShadow='inset 0 0 0 2px '+C.lime; } row.appendChild(x); });
    ovGo=btns[0][1]; ov.appendChild(row);
    const hb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 16px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',margin:'6px 0 0'},'How to play'); hb.dataset.gp='help'; hb.onclick=e=>{ e.stopPropagation(); hb.blur(); openHelp(); };
    const hr=el('div',{display:'flex',gap:'8px',justifyContent:'center',alignItems:'center',margin:'6px 0 0'}); hb.style.margin='0'; hr.appendChild(hb);
    if(!noMode){ const o=mOpen(), mb=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 16px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',display:'flex',alignItems:'center',gap:'5px'}); mb.dataset.gp='ms-mode'; mb.dataset.open=o?1:0;
      if(!big&&!o){ const d=el('div',{width:'14px',height:'14px'}); d.innerHTML=svg(LOCK); mb.appendChild(d); } mb.appendChild(document.createTextNode(big?'Minesweeper':'Big Meadow')); if(!big&&o){ const d=el('div',{width:'17px',height:'17px',margin:'-2px -3px -2px 0'}); d.innerHTML=svg(MEDAL(medM()),3.4); mb.appendChild(d); mb.dataset.med=medM(); }
      mb.onclick=e=>{ e.stopPropagation(); mb.blur(); if(performance.now()<overT)return; if(big)swap(false); else if(o)swap(true); else openHelp(1); }; hr.appendChild(mb);
      if(!big){ const o2=dOpen(), db=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'7px 14px',borderRadius:'999px',border:'2px solid '+INK,background:PAPER,color:C.forest,cursor:'pointer',display:'flex',alignItems:'center',gap:'5px'}); db.dataset.gp='ms-daily'; db.dataset.open=o2?1:0; hb.style.padding=mb.style.padding='7px 14px';
        if(!o2){ const d=el('div',{width:'14px',height:'14px'}); d.innerHTML=svg(LOCK); db.appendChild(d); } db.appendChild(document.createTextNode('Daily Field')); if(o2){ const d=el('div',{width:'17px',height:'17px',margin:'-2px -3px -2px 0'}); d.innerHTML=svg(MEDAL(medD()),3.4); db.appendChild(d); db.dataset.med=medD(); } if(o||o2)hb.style.padding=mb.style.padding=db.style.padding='7px 11px';
        db.onclick=e=>{ e.stopPropagation(); db.blur(); if(performance.now()<overT)return; if(o2)swap('d'); else openHelp(2); }; hr.appendChild(db); } }
    ov.appendChild(hr);
    b.appendChild(ov); };
  const unscreen=()=>{ if(ov){ ov.remove(); ov=null; } ovGo=null; if(againEl){ againEl.remove(); againEl=null; } };
  /* 41u: the pause. st stays 'play', so a paused field is saved like a running one; the solid screen means a pause is never a free look */
  const pause=()=>{ if(st!='play'||paused||!G||G.dead()||G.first()||helpEl)return; paused=true; arm=0; padT=performance.now()+350; clearTimeout(lp); curEl.style.display='none';
    const side=big||daily; screen('PAUSED',[fmtT(G.t())+' on the clock. It stands still.','The field is covered until you go on.',side?('End this field'+(TOUCH?'':' (or G)')+' leaves it. It is not counted.'):''],side?[['Go on',()=>resume()],['End this field',()=>giveUp()]]:[['Go on',()=>resume()]],'#0E4435',true); hudShow(); };
  /* 47j: leaving a Big Meadow or a Daily Field from its pause. Nothing is counted: endRun never runs. Never in Minesweeper itself, where a pause is the saved field */
  const armOff=()=>{ arm=0; const x=ov&&ov.querySelector('[data-bi="1"]'); if(x&&x.dataset.arm){ delete x.dataset.arm; x.textContent='End this field'; x.style.background='transparent'; x.style.color=C.lime; x.style.boxShadow='inset 0 0 0 2px '+C.lime; } };
  const giveUp=()=>{ if(!paused||!(big||daily)||helpEl||st!='play'||performance.now()<padT)return;
    if(!(arm&&performance.now()<arm)){ arm=performance.now()+3000; const x=ov&&ov.querySelector('[data-bi="1"]'); if(x){ x.dataset.arm=1; x.textContent=TOUCH?'Sure? Tap again':'Sure? Press G again'; x.style.background='#C8503C'; x.style.color='#fff'; x.style.boxShadow='inset 0 0 0 2px '+INK; } A.sfx('blip'); clearTimeout(armT); armT=later(()=>{ if(arm&&performance.now()>=arm-40)armOff(); },3000); return false; }   /* 49y: the first press only asks */
    arm=0; const md=daily?'d':true; paused=false; clearInterval(iv); clearTimeout(lp); st='over'; gave=true; fmode=false; curEl.style.display='none'; overT=performance.now()+700; A.sfx('blip');
    screen('FIELD LEFT',['You ended this '+(daily?'Daily Field':'Big Meadow')+'.','It is not counted. No record changed.'],[[daily?'Same field again':'New field',()=>start(null,md)]],'#0E4435'); hudShow(); };
  const resume=()=>{ if(!paused||performance.now()<padT)return; paused=false; arm=0; unscreen(); ring(); hudShow(); };
  const onBlur=()=>pause(), onVis=()=>{ if(document.hidden)pause(); };
  window.addEventListener('blur',onBlur); document.addEventListener('visibilitychange',onVis);
  const curEl=el('div',{position:'absolute',border:'3px solid '+C.gold,boxShadow:'0 0 0 2px '+INK+', inset 0 0 0 1.5px '+INK,borderRadius:'5px',boxSizing:'border-box',pointerEvents:'none',zIndex:3,display:'none'}); curEl.dataset.gp='ms-cur';
  const ring=()=>{ if(!G||!kb||st!='play'){ curEl.style.display='none'; return; } const cw=(410-(G.N-1)*2)/G.N; curEl.style.display='block'; curEl.style.left=(3+(cur%G.N)*(cw+2))+'px'; curEl.style.top=(3+(cur/G.N|0)*(cw+2))+'px'; curEl.style.width=cw+'px'; curEl.style.height=cw+'px'; };
  let hintFn=()=>false; const hints=A.hinter(api,()=>hintFn());
  let snapM=null; api.snap&&api.snap(()=>keep?keep:(snapM&&snapM()));
  const start=(R,bg)=>{ const dy=bg=='d'&&!R, md=dy?'d':(!!bg&&!R), dKey=dayKey(); bg=!!bg&&!R; big=bg; daily=dy; paused=false; gave=false; newMd=[]; flNew=false; spNew=false; arm=0; N=R?R.N:dy?DN:bg?BN:A.D(8,10,12); M=R?R.M:dy?DM:bg?BM:A.D(8,14,26); unscreen(); gridBox.innerHTML=''; let cells, first=true, dead=false, quizOn=false, opened=0, t=0, mShield=A.U('shield'), used=0, clicks=0; clearInterval(iv);
    if(R){ keep=null; if(typeof R.sh=='number'){ used=Math.max(0,R.sh|0); mShield=Math.max(0,mShield-used); } }
    snapM=()=>(!bg&&st=='play'&&!first&&(!dead||quizOn))?Object.assign({N,M,t,hard:A.diff=='hard',cells:cells.map(q=>q.m|(q.o<<1)|(q.f<<2)),sh:used,sc:cells.map((q,i)=>q.s&&q.f?i:-1).filter(i=>i>=0),cl:clicks},cells.some(q=>q.q&&!q.f&&!q.o)?{qm:cells.map((q,i)=>q.q&&!q.f&&!q.o?i:-1).filter(i=>i>=0)}:null):null;
    const look=skNow(), cw=(410-(N-1)*2)/N, fs=Math.round(cw*.56);
    const grid=el('div',{position:'absolute',inset:0,display:'grid',gridTemplateColumns:'repeat('+N+',1fr)',gridTemplateRows:'repeat('+N+',1fr)',gap:'2px',background:INK,border:'3px solid '+INK,borderRadius:'8px',boxSizing:'border-box',overflow:'hidden',touchAction:'manipulation'}); grid.dataset.gp='ms-grid'; grid.dataset.mode=dy?'d':bg?'m':'c'; gridBox.appendChild(grid); gridBox.appendChild(curEl);
    cells=[...Array(N*N)].map((_,i)=>{const c=el('div',{display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:fs+'px',lineHeight:1,cursor:'pointer',position:'relative'}); c.dataset.gp='ms-cell'; c.dataset.i=i; grid.appendChild(c); return {c,m:0,o:0,f:0,s:0,n:0};});
    const paint=i=>{ const q=cells[i], c=q.c, alt=((i%N)+(i/N|0))&1; delete c.dataset.fl; c.dataset.s=q.o?'o':q.shown?'m':q.f?(q.wrong?'w':q.sh?'h':q.s?'b':'f'):q.q?'q':'c';
      if(q.o){ q.dm=0; delete c.dataset.d; delete c.dataset.st; c.style.background=spOn?STC[alt]:alt?'#E2CD9C':'#ECDBB1'; if(spOn){ c.dataset.st=1; const v=((Math.imul(i+11,2654435761)>>>0)>>>13)%5; if(v<3){ c.style.backgroundImage=STW[v]; c.style.backgroundRepeat='no-repeat'; c.style.backgroundSize='100% 100%'; } }   /* 49y: the Stone Path, a look only */ c.style.boxShadow='none'; c.style.cursor=q.n?'pointer':'default'; c.textContent=q.n||''; c.style.color=NUMC[q.n]||INK; return; }
      c.style.background=q.boom?'#C8503C':q.shown?'#DDA08F':dy?(alt?'#8FB257':'#9DBF62'):alt?'#5FA65C':'#6CB368'; c.style.boxShadow=TURF; c.style.cursor='pointer';
      if(flOn&&!q.f&&!q.q&&!q.shown&&!q.boom&&FLH(i)<15){ c.style.backgroundImage=FLW[FLH(i)&1]; c.style.backgroundRepeat='no-repeat'; c.style.backgroundPosition='76% 74%'; c.style.backgroundSize='42%'; c.dataset.fl=1; }   /* 47j: the Flower Meadow, a look only: the place of a flower comes from the tile's number alone */
      c.innerHTML=q.shown?ic(MINE):q.f?ic(q.sh?SHIELD:q.s?SCAN:look.art)+(q.wrong?'<div style="position:absolute;inset:9%;pointer-events:none">'+svg(CROSS)+'</div>':''):q.q?ic(QMARK,64):''; };
    const fx=(i,d)=>{ if(A.lowFx)return; const c=cells[i].c; c.style.animation='none'; void c.offsetWidth; c.style.animation='msPop .2s ease-out '+(d||0)+'ms both'; };
    const nb=i=>{const x=i%N,y=i/N|0,r=[];for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){const X=x+dx,Y=y+dy;if((dx||dy)&&X>=0&&Y>=0&&X<N&&Y<N)r.push(Y*N+X);}return r;};
    const lay=safe=>{let k=0;while(k<M){const i=Math.random()*N*N|0;if(i!=safe&&!nb(safe).includes(i)&&!cells[i].m){cells[i].m=1;k++;}}};
    const dR=dy?rng('wl-daily-'+dKey):null, dS=dy?((2+(dR()*(N-4)|0))*N+2+(dR()*(N-4)|0)):-1, layD=safe=>{ let k=0, n=0; while(k<M&&n++<99999){ const i=dR()*N*N|0; if(i!=safe&&!nb(safe).includes(i)&&!cells[i].m){ cells[i].m=1; k++; } } };
    const flags=()=>cells.reduce((a,q)=>a+(q.f?1:0),0);
    const dims=()=>{ for(let j=0;j<cells.length;j++){ const q=cells[j]; if(!q.o||!q.n)continue; const f=nb(j).filter(z=>cells[z].f).length, d=f==q.n?1:f>q.n?2:0; if(d!=(q.dm|0)){ q.dm=d; q.c.style.color=d==1?(spOn?'#8F7B52':DIMC):d==2?OVC:(NUMC[q.n]||INK); q.c.style.boxShadow=d==2?'inset 0 0 0 '+Math.max(2,Math.round(cw*.09))+'px '+OVC:'none'; q.c.dataset.d=d; } } };   /* 49y: too many flags around it: a red ring */   /* 47j: a number with all its flags planted turns pale */
    hintFn=()=>{ if(dead||st!='play'||paused)return false; if(first){A.pulse(cells[(N>>1)*N+(N>>1)].c,C.gold);return;} const safe=cells.map((q,i)=>i).filter(i=>!cells[i].o&&!cells[i].m&&!cells[i].f); const front=safe.filter(i=>nb(i).some(z=>cells[z].o)); const pool=front.length?front:safe; if(!pool.length)return false; A.pulse(cells[pool[Math.random()*pool.length|0]].c,C.gold); }; hints.reset();
    const tick=()=>{ let last=performance.now(), acc=0; iv=setInterval(()=>{ const now=performance.now(), d=Math.min(1500,now-last); last=now; if(paused)return; acc+=d; let ch=false; while(acc>=1000){ acc-=1000; ++t; ch=true; } if(ch)hudShow(); },200); };   /* 41u: counts played time only */
    function flag(i){const k=cells[i];if(k.o)return;if(k.f){k.f=0;k.s=0;k.sh=0;k.q=REC.qm?1:0;}else if(k.q)k.q=0;else k.f=1;const o0=cells.filter(q=>q.dm==2).length;paint(i);fx(i);A.sfx('blip');hudShow();if(cells.filter(q=>q.dm==2).length>o0)A.tone(174,.1,'triangle',.045);}
    function open(i){ const k=cells[i]; if(k.o||k.f)return; if(first){first=false;if(!bg)keep=null;dy?layD(i):lay(i);tick(); const mm=cells.filter(q=>q.m&&!q.f).sort(()=>Math.random()-.5).slice(0,2*A.U('scan')); mm.forEach(q=>{q.f=1;q.s=1;paint(cells.indexOf(q));fx(cells.indexOf(q),120);}); }
      if(k.m&&!bg&&A.learnOn()&&!k.qz){ k.qz=1; dead=true; quizOn=true; A.quiz(b,'MINE! ANSWER TO DEFUSE IT',ok=>{ try{api.edu&&api.edu(ok);}catch(e){} dead=false; quizOn=false; if(ok){ k.f=1; paint(i); pop(i,'DEFUSED',C.lime); hudShow(); } else open(i); }); return; }
      if(k.m&&mShield>0&&!A.immortal){ mShield--; used++; k.f=1; k.sh=1; paint(i); fx(i); A.sfx('hit'); shake(); pop(i,'BLAST SHIELD! '+mShield+' left','#BFE2F5'); if(!bg){ REC.sv=(REC.sv||0)+1; recSave(); } hudShow(); return; }
      if(k.m&&A.immortal){ k.f=1; paint(i); A.sfx('blip'); hudShow(); return; }
      if(k.m){dead=true;clearInterval(iv);k.boom=1;let d=0;cells.forEach((q,j)=>{if(q.m&&!q.f){q.shown=1;paint(j);if(j!=i)fx(j,d+=45);}else if(q.f&&!q.m){q.wrong=1;paint(j);}});A.sfx('over');shake();sparks(i,'#E8843A');if(!bg)api.over(opened*5);endRun(false,opened*5,i);return;}
      const before=opened, order=[]; const flood=[i]; while(flood.length){const j=flood.pop(),q=cells[j];if(q.o||q.f)continue;const n=reveal(j);order.push(j);if(!n)nb(j).forEach(z=>flood.push(z));}
      onOpen(i,order,opened-before);
      A.sfx('flip'); if(!bg)api.score(opened*5);
      if(opened==N*N-M){dead=true;clearInterval(iv);const sc=opened*5+Math.max(0,1000-t*5);if(!bg){api.score(sc);if(A.diff=='hard'&&api.stat)api.stat('minesHard',1,'add');api.perfect&&api.perfect();api.over(sc);}A.sfx('win');endRun(true,sc,i);} }
    function reveal(j){const q=cells[j];q.o=1;q.q=0;opened++;const n=nb(j).filter(z=>cells[z].m).length;q.n=n;paint(j);return n;}
    /* new: feedback, quick open, the end */
    const onOpen=(i,order,n)=>{ const x0=i%N,y0=i/N|0; order.forEach(j=>fx(j,Math.min(320,(Math.abs(j%N-x0)+Math.abs((j/N|0)-y0))*28))); if(n>=3){ pop(i,'+'+n*5,'#FFE9A8'); A.tone(392+Math.min(n,30)*14,.12,'triangle',.05); } hudShow(); };
    const chord=i=>{ const k=cells[i]; if(!k.o||!k.n)return; const ns=nb(i), fl=ns.filter(z=>cells[z].f).length, cov=ns.filter(z=>!cells[z].o&&!cells[z].f);
      if(!cov.length)return; if(fl!=k.n){ cov.forEach(z=>{ const c=cells[z].c; c.style.filter='brightness(1.18)'; later(()=>{ c.style.filter=''; },180); }); A.tone(196,.07,'triangle',.04); return; }
      clicks++; for(const z of cov){ if(dead||st!='play')break; open(z); } };
    const act=i=>{ if(st!='play'||dead||helpEl||paused)return; const k=cells[i]; if(k.o){ chord(i); return; } clicks++; fmode?flag(i):open(i); };
    const alt=(i,long)=>{ if(st!='play'||dead||helpEl||paused)return; if(cells[i].o)return; (long&&fmode)?open(i):flag(i); };
    let pd=null, lpDone=false;
    grid.addEventListener('pointerdown',e=>{ const c=e.target.closest&&e.target.closest('[data-i]'); if(!c)return; const i=+c.dataset.i; kb=false; cur=i; ring();
      if(e.pointerType=='mouse'){ e.preventDefault(); if(e.button==2)alt(i); else if(e.button==0)act(i); return; }
      lpDone=false; pd={i,x:e.clientX,y:e.clientY}; clearTimeout(lp); lp=setTimeout(()=>{ if(gone||!pd)return; lpDone=true; alt(i,true); try{ if(navigator.vibrate)navigator.vibrate(20); }catch(e){} },420); });
    grid.addEventListener('pointermove',e=>{ if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>12){ clearTimeout(lp); pd=null; } });
    grid.addEventListener('pointerup',e=>{ if(e.pointerType=='mouse')return; clearTimeout(lp); const q=pd; pd=null; if(q&&!lpDone)act(q.i); });
    grid.addEventListener('pointercancel',()=>{ clearTimeout(lp); pd=null; });
    grid.oncontextmenu=e=>e.preventDefault();
    const endRun=(won,sc,at)=>{ st='over'; fmode=false; ring(); const k=String(N), news=[]; const b4=skNow().k, had=SK.filter(earned), m0=dy?medD():bg?medM():0, mdB=MDS.map(mdOf), p0=mPts();
      let fast=false;
      if(dy){ REC.dp=(REC.dp||0)+1; if(!REC.dt||REC.dt.k!=dKey)REC.dt={k:dKey}; if(won&&!A.immortal){ if(REC.dt.t==null){ REC.dc=(REC.dc||0)+1; REC.ds=(REC.dd==dayBefore(dKey))?(REC.ds||0)+1:1; if(REC.ds>(REC.db||0))REC.db=REC.ds; REC.dd=dKey; } if(REC.dt.t==null||t<REC.dt.t){ fast=REC.dt.t!=null; REC.dt.t=t; } if(REC.df==null||t<REC.df)REC.df=t; } if(!A.immortal&&sc>(REC.dbs||0))REC.dbs=sc; }
      else if(bg){ REC.mp=(REC.mp||0)+1; if(won&&!A.immortal){ REC.mc=(REC.mc||0)+1; if(REC.mf==null||t<REC.mf){ fast=REC.mf!=null; REC.mf=t; } } if(!A.immortal&&sc>(REC.mb||0))REC.mb=sc; }
      else { REC.pl=(REC.pl||0)+1; REC.op=(REC.op||0)+opened; if(!won)REC.bo=(REC.bo||0)+1;
      if(won&&!A.immortal){ REC.g=(REC.g||0)+1; REC.gd[k]=(REC.gd[k]||0)+1; if(REC.bt[k]==null||t<REC.bt[k]){ fast=REC.bt[k]!=null; REC.bt[k]=t; } }
      if(!A.immortal&&sc>(REC.bs[k]||0))REC.bs[k]=sc;
      if(!A.immortal){ if(won){ REC.ws=(REC.ws||0)+1; if(REC.ws>(REC.bw||0))REC.bw=REC.ws; } else REC.ws=0; } }
      if(won){ cells.forEach((q,j)=>{ if(q.m&&!q.f){ q.f=1; paint(j); } }); if(!A.lowFx)cells.forEach((q,j)=>fx(j,((j%N)+(j/N|0))*22)); sparks(at,'#E9B93A'); }
      const got=SK.filter(earned).filter(x=>!had.includes(x)); if(got.length){ const s=got[got.length-1]; if(REC.sk==b4||!REC.sk)REC.sk=s.k; got.forEach(x=>news.push('New flag: '+x.n+'!')); }
      if(!bg&&won&&(REC.g||0)==M_NEED)news.push('The Big Meadow is open!'); if(!bg&&won&&!A.immortal&&(REC.g||0)==D_NEED)news.push('The Daily Field is open!');
      const m1=dy?medD():bg?medM():0, medUp=m1>m0; if(medUp)news.unshift(MEDN[m1]+' medal!'); if(won&&(dy||bg)&&m1<3)news.push('Next: '+medLine(dy));
      const mnews=[]; if(!A.immortal&&!recBad){ newMd=MDS.filter((e,j)=>!e.old&&mdOf(e)>mdB[j]); if(newMd.length==1)mnews.push('New: '+MEDN[mdOf(newMd[0])]+' medal: '+newMd[0].n); else if(newMd.length)mnews.push('New medals: '+newMd.map(e=>MEDN[mdOf(e)]+' '+e.n).join(', '));
        if(p0<F_NEED&&mPts()>=F_NEED&&REC.fm==null){ REC.fm=1; flOn=true; flNew=true; mnews.push('New look: the Flower Meadow (see Medals in How to play)'); }
        if(p0<P_NEED&&mPts()>=P_NEED&&REC.sp==null){ REC.sp=1; spOn=true; spNew=true; mnews.push('New look: the Stone Path (see Medals in How to play)'); } }
      recSave(); hudShow();
      const left=N*N-M-opened, wrong=cells.filter(q=>q.wrong).length;
      const lines=won?(dy?[fmtT(t)+' on the clock · score '+sc, (fast?'A new best time for today!':'Best time today: '+fmtT(REC.dt&&REC.dt.t!=null?REC.dt.t:t)), 'Daily Fields cleared: '+(REC.dc||0)+((REC.ds||0)>1&&REC.dd==dKey?' · '+REC.ds+' days in a row':'')]:bg?[fmtT(t)+' on the clock · score '+sc, (fast?'A new fastest Big Meadow!':'Fastest Big Meadow: '+(REC.mf!=null?fmtT(REC.mf):fmtT(t))), 'Big Meadows cleared: '+(REC.mc||0)]:[fmtT(t)+' on the clock · score '+sc, (fast?'A new fastest time on this field!':'Fastest on this field: '+(REC.bt[k]!=null?fmtT(REC.bt[k]):fmtT(t))), 'Fields cleared: '+(REC.g||0)+((REC.ws||0)>1?' · '+REC.ws+' in a row':'')]).concat(news,mnews)
        :['Cleared '+opened+' tiles · score '+sc, left==1?'One safe tile was left.':left+' safe tiles were left.', wrong?(wrong==1?'One flag stood on a safe tile (crossed out).':wrong+' flags stood on safe tiles (crossed out).'):''].concat(mnews);
      later(()=>{ overT=performance.now()+700; const show=()=>screen(won?(dy?'DAILY FIELD CLEARED':bg?'MEADOW CLEARED':'FIELD CLEARED'):'BOOM',lines,[[dy?'Same field again':'New field',()=>start(null,md)],['See the field',()=>{ unscreen(); againEl=btn(dy?'Same field again':'New field',()=>{ if(performance.now()<overT)return; start(null,md); }); Object.assign(againEl.style,{position:'absolute',left:'50%',bottom:'22px',transform:'translateX(-50%)',zIndex:6,border:'3px solid '+INK,padding:'9px 20px'}); againEl.dataset.gp='ms-again'; b.appendChild(againEl); ovGo=()=>start(null,md); }]],won?'rgba(70,52,10,.9)':'rgba(70,22,16,.9)',false,medUp?m1:0); if(medUp||mnews.length){ A.tone(660,.14,'triangle',.06); later(()=>A.tone(880,.22,'triangle',.06),150); } show(); },won?(A.lowFx?500:1000):(A.lowFx?700:1150)); };
    if(R){ R.cells.forEach((v,i)=>{ cells[i].m=v&1; if(v&4){cells[i].f=1;} });
      if(Array.isArray(R.sc))R.sc.forEach(i=>{ if(cells[i]&&cells[i].f)cells[i].s=1; });
      if(Array.isArray(R.qm))R.qm.forEach(i=>{ if(cells[i]&&!cells[i].f&&!(R.cells[i]&2))cells[i].q=1; });
      R.cells.forEach((v,i)=>{ if(v&2)reveal(i); }); first=false; t=R.t||0; clicks=R.cl|0; tick(); }
    cells.forEach((q,i)=>{ if(!q.o)paint(i); });
    G={N,M,dims,dimN:()=>cells.filter(q=>q.dm==1).length,overN:()=>cells.filter(q=>q.dm==2).length,stN:()=>cells.filter(q=>q.c.dataset.st).length,flN:()=>cells.filter(q=>q.c.dataset.fl).length,repaint:()=>{ cells.forEach((q,i)=>paint(i)); dims(); },t:()=>t,flags,shield:()=>mShield,opened:()=>opened,first:()=>first,dead:()=>dead,bits:()=>cells.map(q=>q.m|(q.o<<1)|(q.f<<2)),marks:()=>cells.map(q=>q.c.dataset.s).join(''),nums:()=>cells.map(q=>q.o?q.n:-1),act,alt,open,nb,setT:v=>{ t=v; },lay:(list)=>{ if(!first)return false; first=false; keep=null; list.forEach(i=>{ cells[i].m=1; }); tick(); return true; },clicks:()=>clicks};
    st='play'; cur=Math.min(cur,N*N-1); if(!R||cur>=N*N)cur=(N>>1)*N+(N>>1); ring(); hudShow();
    if(!bg)api.score(R?opened*5:0);
    if(dy)open(dS);   /* the Daily Field begins with the same open patch for everyone */
  };
  /* the How to play card: only on the start, saved-game and end screens (the clock costs points) */
  const closeHelp=()=>{ if(helpEl){ helpEl.remove(); helpEl=null; kbHit=false; hudShow(); } };
  const openHelp=(tab)=>{ if(helpEl||(st=='play'&&!paused))return; helpTab=tab==1?1:tab==2?2:tab==3?3:0;
    helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,40,30,.6)',zIndex:30,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'12px',fontFamily:A.font}); helpEl.dataset.gp='card'; helpEl.onclick=closeHelp; helpEl.addEventListener('pointerdown',()=>{ kbFoc=false; kbHit=false; },true);
    const card=el('div',{background:PAPER,border:'3px solid '+INK,borderRadius:'16px',padding:'8px 13px',width:'456px',maxHeight:'478px',overflowY:'auto',color:C.forest,boxSizing:'border-box',textAlign:'left'}); card.onclick=e=>e.stopPropagation();
    const line=(h,t)=>{ const d=el('div',{fontSize:'11.5px',lineHeight:1.22,margin:'0 0 3px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    const medRow=dy=>{ const m=dy?medD():medM(), T=dy?['1 day cleared',DMED[1]+' days',DMED[2]+' days']:['clear it',fmtT(MMED[1])+' or less',fmtT(MMED[2])+' or less'], r=el('div',{display:'flex',gap:'6px',alignItems:'center',margin:'0 0 6px',fontSize:'11.5px',fontWeight:700}); r.dataset.gp=dy?'ms-dmed':'ms-mmed'; r.dataset.medal=m; r.appendChild(el('div',{fontSize:'12.5px',flex:'0 0 auto'},'Medals'));
      [1,2,3].forEach(t=>{ const d=el('div',{display:'flex',alignItems:'center',gap:'3px',flex:'1 1 0',whiteSpace:'nowrap',opacity:m>=t?1:.8}), i=el('div',{width:'24px',height:'24px',flex:'0 0 auto'}); i.innerHTML=svg(MEDAL(m>=t?t:0),3); d.dataset.tier=t; d.dataset.got=m>=t?1:0; d.append(i,document.createTextNode(MEDN[t]+': '+T[t-1])); r.appendChild(d); }); return r; };
    const fill=()=>{ card.innerHTML='';
    const tr=el('div',{display:'flex',gap:'6px',margin:'0 0 4px'}); ['How to play','Big Meadow','Daily Field','Medals'].forEach((n,i)=>{ const x=el('button',{fontFamily:A.font,fontSize:'12.5px',fontWeight:700,padding:'1px 10px',whiteSpace:'nowrap',borderRadius:'999px',border:'2px solid '+INK,background:helpTab==i?C.forest:PAPER,color:helpTab==i?PAPER:C.forest,cursor:'pointer'},n); x.dataset.tab=i; x.onclick=e=>{ e.stopPropagation(); const v=kbHit; kbHit=false; if(!v)x.blur(); if(helpTab!=i){ helpTab=i; A.sfx('blip'); fill(); if(v){ const y=card.querySelector('[data-tab="'+i+'"]'); if(y)y.focus(); } } }; tr.appendChild(x); }); card.appendChild(tr);
    if(helpTab==3){ const pts=mPts(); card.dataset.page='medals';
      const hd=el('div',{display:'flex',justifyContent:'space-between',alignItems:'baseline',margin:'5px 0 6px'}), pd=el('div',{fontSize:'13px',fontWeight:700},'Medal points: '+pts+' of 18'); pd.dataset.gp='ms-mpts'; pd.dataset.pts=pts; hd.append(el('div',{fontSize:'19px',fontWeight:700},'Medals'),pd); card.appendChild(hd);
      if(recBad){ const bd=el('div',{fontSize:'12px',fontWeight:700,margin:'0 0 6px',color:'#8E2F2B'},'The records on this device could not be read, so no medals are shown.'); bd.dataset.gp='ms-mbad'; card.appendChild(bd); }
      const box=el('div',{margin:'0 0 5px'}); box.dataset.gp='ms-meds';
      MDS.forEach(e=>{ const m=mdOf(e), v=e.k=='mf'?(REC.mf!=null&&!recBad?fmtT(REC.mf):'none yet'):num(recBad?0:mdVal(e)), T=e.k=='mf'?['clear it',fmtT(MMED[1]),fmtT(MMED[2])]:e.k=='dc'?DMED.map(String):e.lim.map(num);
        const r=el('div',{display:'flex',alignItems:'center',gap:'7px',padding:'2px 6px',margin:'0 0 3px',border:'2px solid '+INK,borderRadius:'9px',background:m?'#FFF6D6':'#F1E7CC'}); r.dataset.md=e.k; r.dataset.m=m; r.dataset.v=v;
        const i0=el('div',{width:'25px',height:'25px',flex:'0 0 auto'}); i0.innerHTML=svg(MEDAL(m),3);
        const tx=el('div',{flex:'1 1 auto',minWidth:0,lineHeight:1.15}); tx.append(el('div',{fontSize:'12.5px',fontWeight:700},e.n+(m?' · '+MEDN[m]:'')),el('div',{fontSize:'10.5px',fontWeight:500},e.lab+': '+v)); r.append(i0,tx);
        [1,2,3].forEach(t=>{ const d=el('div',{display:'flex',alignItems:'center',gap:'2px',flex:'0 0 62px',fontSize:'10.5px',fontWeight:700,whiteSpace:'nowrap',opacity:m>=t?1:.8}), i=el('div',{width:'17px',height:'17px',flex:'0 0 auto'}); i.innerHTML=svg(MEDAL(m>=t?t:0),3.4); d.dataset.tier=t; d.dataset.got=m>=t?1:0; d.append(i,document.createTextNode(T[t-1])); r.appendChild(d); });
        box.appendChild(r); }); card.appendChild(box);
      const nt=(h,t)=>{ const d=el('div',{fontSize:'11.5px',lineHeight:1.25,margin:'0 0 4px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
      if(!recBad)nt('Points.','Bronze is 1 point, silver 2, gold 3. Medals are read from your records, so old bests count. They pay no tickets.');
      const fr=el('div',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',margin:'1px 0 3px'}); fr.dataset.gp='ms-looks';
      const sw=(gp,pgp,name,o,isOn,need,word,flip,tile)=>{ const ce=el('div',{display:'flex',alignItems:'center',gap:'7px',minWidth:0}), fp=el('div',{flex:'0 0 auto',display:'flex',gap:'2px',padding:'2px',background:INK,borderRadius:'6px'}); fp.dataset.gp=pgp; [0,1].forEach(j=>fp.appendChild(tile(j)));
        const co=el('div',{flex:'1 1 auto',minWidth:0,display:'flex',flexDirection:'column',gap:'1px',alignItems:'flex-start'}); co.appendChild(el('b',{fontSize:'11.5px',lineHeight:1.1,whiteSpace:'nowrap'},name));
        const bn=el('button',{fontFamily:A.font,fontSize:'11px',lineHeight:1.15,fontWeight:700,padding:'1px 9px',borderRadius:'999px',border:'2px solid '+INK,color:C.forest,whiteSpace:'nowrap',cursor:o?'pointer':'default',opacity:o?1:.6}); bn.dataset.gp=gp; bn.dataset.open=o?1:0; if(!o){ bn.dataset.ok=0; bn.tabIndex=-1; }
        const show=()=>{ bn.textContent=o?(word+': '+(isOn()?'ON':'off')):('Opens at '+need+' points'); bn.style.background=o&&isOn()?'#FFE9A8':PAPER; bn.dataset.on=isOn()?1:0; }; show();
        bn.onclick=e=>{ e.stopPropagation(); const v=kbHit; kbHit=false; if(!v)bn.blur(); if(!o)return; flip(); recSave(); A.sfx('blip'); show(); if(G&&G.repaint&&st=='play')G.repaint(); }; co.appendChild(bn); ce.append(fp,co); fr.appendChild(ce); };
      sw('ms-flow','ms-fpic','Flower Meadow',flOpen(),()=>flOn,F_NEED,'Flowers',()=>{ REC.fm=flOn?0:1; flOn=flNow(); },j=>{ const t=el('div',{width:'28px',height:'28px',borderRadius:'3px',background:j?'#5FA65C':'#6CB368',boxShadow:TURF}); t.style.backgroundImage=FLW[j]; t.style.backgroundRepeat='no-repeat'; t.style.backgroundPosition='76% 74%'; t.style.backgroundSize='42%'; return t; });
      sw('ms-stone','ms-spic','Stone Path',spOpen(),()=>spOn,P_NEED,'Stones',()=>{ REC.sp=spOn?0:1; spOn=spNow(); },j=>{ const t=el('div',{width:'28px',height:'28px',borderRadius:'3px',background:STC[j],display:'flex',alignItems:'center',justifyContent:'center',fontSize:'16px',fontWeight:700,lineHeight:1,color:NUMC[j+1]},String(j+1)); t.style.backgroundImage=STW[j?1:2]; t.style.backgroundRepeat='no-repeat'; t.style.backgroundSize='100% 100%'; return t; });
      card.appendChild(fr);
      nt('Looks only.','Flowers for covered tiles, stones for opened ones. No clues.');
      nt('Numbers.','Pale: all its flags are planted. Red ring: too many flags.');
      const gl=el('div',{fontSize:'11.5px',lineHeight:1.25,margin:'0 0 6px'}); gl.dataset.gp='ms-give-line'; gl.append(el('b',{},'End this field. '),document.createTextNode('On the pause screen of the Big Meadow or the Daily Field, End this field'+(TOUCH?'':' (or G)')+' leaves it. It asks once more. Not counted.')); card.appendChild(gl);
      card.appendChild(gb); return; }
    if(helpTab==2){ const o=dOpen(), td=dToday(), run=dRun(); card.dataset.page='daily';
      const top=el('div',{display:'flex',gap:'14px',alignItems:'center',margin:'6px 0 7px'}), pic=el('div',{flex:'0 0 auto',width:'100px',height:'100px'}), tx=el('div',{fontSize:'13px',lineHeight:1.3}); pic.dataset.gp='ms-dpic'; pic.innerHTML=dailyPic();
      tx.append(el('div',{fontSize:'19px',fontWeight:700,margin:'0 0 5px'},'Daily Field'),el('div',{},'One new field every day: '+DN+' by '+DN+' tiles with '+DM+' mines. Today it is the field of '+dayName(dayKey())+'.')); top.append(pic,tx); card.appendChild(top);
      const big2=(h,t)=>{ const d=el('div',{fontSize:'12.5px',lineHeight:1.3,margin:'0 0 6px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
      big2('The same for everyone.','Everybody gets the same mines today, and the first patch is open already. Play it again as often as you like to beat your time.');
      big2('Its own game.','It keeps its own records. It adds nothing to your arcade score or tickets, asks no Learning question, and never changes the Minesweeper records or a saved field. It is not saved.');
      big2('Prize.','Clear the Daily Field on '+DS_NEED+' days to earn the Sun Flag. A gold medal opens the Crown flag (here or in the Big Meadow).'); card.appendChild(medRow(true));
      const rc=el('div',{fontSize:'12.5px',fontWeight:700,lineHeight:1.35,margin:'8px 0',padding:'7px 10px',border:'2px solid '+INK,borderRadius:'10px',background:'#F1E7CC'},'On this device: today '+(td!=null?'cleared in '+fmtT(td):'not cleared yet')+' · days cleared '+(REC.dc||0)+' · days in a row '+run+' (most '+(REC.db||0)+') · fastest ever '+(REC.df!=null?fmtT(REC.df):'none yet')); rc.dataset.gp='ms-drec'; card.appendChild(rc);
      if(!o){ const lk=el('div',{display:'flex',gap:'8px',alignItems:'center',fontSize:'13px',fontWeight:700,margin:'0 0 10px'}), d=el('div',{flex:'0 0 auto',width:'24px',height:'24px'}); d.innerHTML=svg(LOCK); lk.append(d,document.createTextNode('Opens when you have cleared '+D_NEED+' Minesweeper fields. You have cleared '+(REC.g||0)+'.')); lk.dataset.gp='ms-dlock'; card.appendChild(lk); }
      else if(modeOk&&!paused&&!big){ const go=el('button',{display:'block',margin:'0 auto 10px',fontFamily:A.font,fontWeight:700,fontSize:'14px',padding:'7px 22px',borderRadius:'999px',border:'2px solid '+INK,background:C.gold,color:INK,cursor:'pointer'},'Play the Daily Field'); go.dataset.gp='ms-dgo'; go.onclick=e=>{ e.stopPropagation(); if(performance.now()<overT)return; closeHelp(); swap('d'); }; card.appendChild(go); }
      card.appendChild(gb); return; }
    card.dataset.page=helpTab==1?'meadow':'how';
    if(helpTab==1){ const o=mOpen();
      const top=el('div',{display:'flex',gap:'14px',alignItems:'center',margin:'6px 0 7px'}), pic=el('div',{flex:'0 0 auto',width:'100px',height:'100px'}), tx=el('div',{fontSize:'13px',lineHeight:1.3}); pic.dataset.gp='ms-mpic'; pic.innerHTML=meadowPic();
      tx.append(el('div',{fontSize:'19px',fontWeight:700,margin:'0 0 5px'},'Big Meadow'),el('div',{},'A wide field: '+BN+' by '+BN+' tiles with '+BM+' mines. The same rules, more ground to work out.')); top.append(pic,tx); card.appendChild(top);
      const big2=(h,t)=>{ const d=el('div',{fontSize:'12.5px',lineHeight:1.3,margin:'0 0 6px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
      big2('Its own game.','It keeps its own records. It adds nothing to your arcade score or tickets, asks no Learning question, and never changes the Minesweeper records or a saved field.');
      big2('Not saved.','A Big Meadow is played in one go: closing the game ends it. Pause works.');
      big2('Help.','Flag mode, quick open, the Mine Scanner and the Blast Shield work here too.');
      big2('Prize.','Clear it once to earn the Flower Flag. A gold medal opens the Crown flag (here or in the Daily Field).'); card.appendChild(medRow(false));
      const rc=el('div',{fontSize:'12.5px',fontWeight:700,margin:'8px 0',padding:'7px 10px',border:'2px solid '+INK,borderRadius:'10px',background:'#F1E7CC'},'On this device: cleared '+(REC.mc||0)+' · fastest '+(REC.mf!=null?fmtT(REC.mf):'none yet')+' · best score '+(REC.mb||0)+' · played '+(REC.mp||0)); rc.dataset.gp='ms-mrec'; card.appendChild(rc);
      if(!o){ const lk=el('div',{display:'flex',gap:'8px',alignItems:'center',fontSize:'13px',fontWeight:700,margin:'0 0 10px'}), d=el('div',{flex:'0 0 auto',width:'24px',height:'24px'}); d.innerHTML=svg(LOCK); lk.append(d,document.createTextNode('Opens when you have cleared '+M_NEED+' Minesweeper fields. You have cleared '+(REC.g||0)+'.')); lk.dataset.gp='ms-mlock'; card.appendChild(lk); }
      else if(modeOk&&!paused&&!big){ const go=el('button',{display:'block',margin:'0 auto 10px',fontFamily:A.font,fontWeight:700,fontSize:'14px',padding:'7px 22px',borderRadius:'999px',border:'2px solid '+INK,background:C.gold,color:INK,cursor:'pointer'},'Play the Big Meadow'); go.dataset.gp='ms-mgo'; go.onclick=e=>{ e.stopPropagation(); if(performance.now()<overT)return; closeHelp(); swap(true); }; card.appendChild(go); }
      card.appendChild(gb); return; }
    line('Goal.','Open every tile that hides no mine. The first tile you open is always safe.');
    line('Numbers.','A number counts the mines in the eight tiles around it.');
    line('Flags.',TOUCH?'Press and hold a tile to flag a mine you have worked out. Or switch Flag mode on: then a tap flags and a long press opens.':'Right-click a tile to flag a mine you have worked out, or switch Flag mode on and click. A flagged tile cannot be opened by mistake.');
    line('Quick open.',(TOUCH?'Tap':'Click')+' a number that has that many flags around it and the rest around it opens. A wrong flag makes this open a mine.');
    if(!TOUCH)line('Keys.','Arrows or W A S D move, Space opens, F flags, H opens this card.');
    line('Score.','5 a tile. A cleared field adds 1,000 minus 5 for every second on the clock.');
    line('Help.','The Mine Scanner plants blue flags, a Blast Shield takes one mine, and with Learning on a right answer defuses one. Hint lights up a safe tile.');
    line('Pause.',TOUCH?'The round button stops the clock and covers the field.':'The round button or Q stops the clock and covers the field.');
    const pr=el('div',{display:'flex',gap:'4px',margin:'3px 0 3px',justifyContent:'space-between'}); pr.dataset.gp='ms-pics'; card.appendChild(pr);
    [['Covered',''],['Flag',skNow().art],['Scanner flag',SCAN],['Mine',MINE],['Blast Shield',SHIELD],['Wrong flag',skNow().art+CROSS],['Maybe mark',QMARK]].forEach(([n,g],i)=>{ const d=el('div',{width:'58px',textAlign:'center',fontSize:'8.5px',fontWeight:700}); d.innerHTML='<div style="width:26px;height:26px;margin:0 auto 1px;border:2px solid '+INK+';border-radius:5px;background:'+(i==3?'#DDA08F':'#6CB368')+';box-shadow:'+TURF+';display:flex;align-items:center;justify-content:center;box-sizing:border-box">'+(g?'<div style="width:19px;height:19px">'+svg(g,3.2)+'</div>':'')+'</div>'; d.appendChild(document.createTextNode(n)); pr.appendChild(d); });
    const r1=el('div',{fontSize:'11.5px',margin:'0 0 3px'},'On this device: fields cleared '+(REC.g||0)+' · most in a row '+(REC.bw||0)+' · tiles opened '+(REC.op||0)+' · shield saves '+(REC.sv||0)); r1.dataset.gp='ms-rec'; card.appendChild(r1);
    const tb=el('div',{display:'grid',gridTemplateColumns:'2.3fr 1fr 1fr 1fr',gap:'1px 6px',fontSize:'11.5px',margin:'0 0 4px'}); ['Field','Cleared','Fastest','Best score'].forEach(t=>tb.appendChild(el('b',{},t)));
    [[8,'8 by 8, 8 mines (Easy)'],[10,'10 by 10, 14 mines (Normal)'],[12,'12 by 12, 26 mines (Hard)']].forEach(([n,t])=>{ const k=String(n); const cell=(v,key)=>{ const d=el('div',{},v); d.dataset.rec=key+n; tb.appendChild(d); }; tb.appendChild(el('div',{},t)); cell(String(REC.gd[k]||0),'gd'); cell(REC.bt[k]!=null?fmtT(REC.bt[k]):'none yet','bt'); cell(REC.bs[k]!=null?String(REC.bs[k]):'none yet','bs'); }); card.appendChild(tb);
    const fh=el('div',{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'6px',fontSize:'13px',fontWeight:700,margin:'0 0 3px',lineHeight:1.2},'Flags'), qn=el('div',{flex:'1 1 auto',fontSize:'10.5px',fontWeight:500,textAlign:'right',whiteSpace:'nowrap'},'Not sure of a tile? A second flag press leaves a ? on it.'), qb=el('button',{fontFamily:A.font,fontSize:'10.5px',lineHeight:1.1,fontWeight:700,padding:'0 8px',flex:'0 0 auto',borderRadius:'999px',border:'2px solid '+INK,cursor:'pointer',color:C.forest}); qb.dataset.gp='ms-qm';
    const qShow=()=>{ qb.textContent='Maybe marks: '+(REC.qm?'ON':'off'); qb.style.background=REC.qm?'#FFE9A8':PAPER; qb.dataset.on=REC.qm?1:0; }; qShow(); qb.title='On: a second flag press leaves a question mark, a third clears the tile'; qb.onclick=e=>{ e.stopPropagation(); const v=kbHit; kbHit=false; if(!v)qb.blur(); REC.qm=REC.qm?0:1; recSave(); A.sfx('blip'); qShow(); }; qn.dataset.gp='ms-qnote'; fh.append(qn,qb); card.appendChild(fh);
    const sr=el('div',{display:'flex',gap:'3px',margin:'0 0 5px'});
    const paintS=()=>{ sr.innerHTML=''; SK.forEach(s=>{ const ok=earned(s), on=skNow().k==s.k; const x=el('button',{flex:'1 1 0',minWidth:0,fontFamily:A.font,fontSize:'8.6px',letterSpacing:'-.15px',fontWeight:700,padding:'4px 0',whiteSpace:'nowrap',borderRadius:'10px',border:(on?'3px solid '+C.gold:'2px solid '+INK),background:on?'#FFF6D6':PAPER,color:C.forest,cursor:ok?'pointer':'default',opacity:ok?1:.55});
        x.innerHTML='<div style="width:25px;height:25px;margin:0 auto">'+svg(s.art,3.2)+'</div>';
        x.appendChild(document.createTextNode(s.n)); x.appendChild(el('div',{fontSize:'8.6px',fontWeight:500},ok?(on?'In use':'Use this'):s.crown?'Gold medal':s.day?s.need+' Daily Fields':s.big?'1 Big Meadow':'Clear '+s.need+' fields')); x.dataset.sk=s.k; x.dataset.ok=ok?1:0; if(!ok)x.tabIndex=-1; x.onclick=e=>{ e.stopPropagation(); const v=kbHit; kbHit=false; if(!v)x.blur(); if(!ok)return; REC.sk=s.k; recSave(); A.sfx('blip'); paintS(); if(v){ const y=sr.querySelector('[data-sk="'+s.k+'"]'); if(y)y.focus(); } }; sr.appendChild(x); }); };
    paintS(); card.appendChild(sr);
    card.appendChild(gb); };
    const gb=el('button',{display:'block',margin:'0 auto',fontFamily:A.font,fontWeight:700,fontSize:'13px',padding:'6px 22px',borderRadius:'999px',border:'2px solid '+INK,background:C.lime,color:C.forest,cursor:'pointer'},'Got it'); gb.dataset.gp='gotit'; gb.onclick=e=>{ e.stopPropagation(); closeHelp(); };
    fill();
    helpEl.appendChild(card); b.appendChild(helpEl); };
  /* keys: this game only */
  const MOVE={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  const kd=e=>{ if(e.ctrlKey||e.metaKey||e.altKey)return; const tg=e.target&&e.target.tagName; if(tg=='INPUT'||tg=='TEXTAREA'||tg=='SELECT')return;
    const k=String(e.key).toLowerCase(), go=(k==' '||k=='enter');
    if(helpEl){
      if(k=='tab'){ e.preventDefault(); e.stopPropagation(); kbFoc=true; const L=[...helpEl.querySelectorAll('button')].filter(x=>x.dataset.ok!=='0'); if(!L.length)return; let j=L.indexOf(document.activeElement); j=j<0?(e.shiftKey?L.length-1:0):(j+(e.shiftKey?-1:1)+L.length)%L.length; L[j].focus(); return; }
      if(go&&kbFoc&&document.activeElement&&document.activeElement.tagName=='BUTTON'&&helpEl.contains(document.activeElement)){ e.stopPropagation(); if(e.repeat)e.preventDefault(); else kbHit=true; return; }
      if(k=='h'){ e.preventDefault(); e.stopPropagation(); if(!e.repeat)closeHelp(); return; }
      if(k=='escape'||go){ e.preventDefault(); e.stopPropagation(); if(!e.repeat)closeHelp(); } else if(MOVE[k]||k=='f'){ e.preventDefault(); e.stopPropagation(); } return; }
    if(tg=='BUTTON'&&go)return;
    if(k=='h'&&(st!='play'||paused)){ e.preventDefault(); if(e.repeat||performance.now()<overT)return; kbFoc=true; openHelp(daily?2:big?1:0); return; }
    if(paused){ if(k=='g'){ e.preventDefault(); if(!e.repeat)giveUp(); return; } if(go||k=='q'){ e.preventDefault(); if(!e.repeat)resume(); } else if(MOVE[k]||k=='f')e.preventDefault(); return; }
    if(st!='play'){ if(go){ e.preventDefault(); if(e.repeat||performance.now()<overT)return; if(ovGo)ovGo(); } return; }
    if(!G||G.dead())return;
    if(k=='q'){ e.preventDefault(); if(!e.repeat)pause(); return; }
    if(MOVE[k]){ e.preventDefault(); let x=cur%G.N, y=cur/G.N|0; x=Math.max(0,Math.min(G.N-1,x+MOVE[k][0])); y=Math.max(0,Math.min(G.N-1,y+MOVE[k][1])); cur=y*G.N+x; kb=true; ring(); return; }
    if(go){ e.preventDefault(); if(e.repeat)return; kb=true; ring(); const f=fmode; fmode=false; G.act(cur); fmode=f&&st=='play'; hudShow(); return; }
    if(k=='f'){ e.preventDefault(); if(e.repeat)return; kb=true; ring(); const f=fmode; fmode=false; G.alt(cur); fmode=f; hudShow(); } };
  window.addEventListener('keydown',kd,true);
  hudShow();
  const swap=m=>{ clearInterval(iv); G=null; gridBox.innerHTML=''; curEl.style.display='none'; paused=false; fmode=false; big=!!m; daily=m=='d'; if(!big){ intro(); hudShow(); return; } st='ready'; if(daily){ const td=dToday(); screen('DAILY FIELD',['The field of '+dayName(dayKey())+'. The same for everyone today.',DN+' by '+DN+' tiles · '+DM+' mines · the first patch is open',td!=null?'Cleared today in '+fmtT(td)+'. Can you beat it?':'Its own records. No tickets, no saved field.',medLine(true)],[['Start',()=>start(null,'d')]],'rgba(36,58,80,.94)',false,medD()); hudShow(); return; } screen('BIG MEADOW',['A wide field with the same rules.',BN+' by '+BN+' tiles · '+BM+' mines','Its own records. No tickets, no saved field.',medLine(false)],[['Start',()=>start(null,true)]],'rgba(60,44,20,.93)',false,medM()); hudShow(); };
  const intro=()=>{ st='ready'; big=false; daily=false; const n=A.D(8,10,12), m=A.D(8,14,26); screen('MINESWEEPER',['Open every tile that hides no mine.','A number counts the mines touching it.',TOUCH?'Tap to open. Press and hold to plant a flag.':'Click to open. Right-click to plant a flag.',n+' by '+n+' tiles · '+m+' mines'],[['Start',()=>start()]]); const pl=el('div',{fontSize:'11.5px',fontWeight:500,opacity:.9,margin:'5px 0 0'},'Medal points: '+mPts()+' of 18 (the Medals page of How to play)'); pl.dataset.gp='ms-pts'; if(ov)ov.appendChild(pl); };
  const okSave=R=>{ try{ if(!R||!Array.isArray(R.cells))return false; const n=R.N, m=R.M; if(!(Number.isInteger(n)&&n>=4&&n<=20&&Number.isInteger(m)&&m>0&&m<n*n))return false; if(R.cells.length!=n*n)return false;
      let mines=0, op=0; for(const v of R.cells){ if(!Number.isInteger(v)||v<0||v>7)return false; if((v&1)&&(v&2))return false; if(v&1)mines++; if(v&2)op++; } return mines==m&&op>0&&op<n*n-m&&(R.t==null||(typeof R.t=='number'&&R.t>=0)); }catch(e){ return false; } };
  const RS=api.resume&&api.resume.cells?api.resume:null;
  if(RS&&okSave(RS)){ keep=RS; const op=RS.cells.filter(v=>v&2).length; screen('WELCOME BACK',[op+' of '+(RS.N*RS.N-RS.M)+' safe tiles open · '+fmtT(RS.t||0)+' on the clock','Your saved field is waiting.'],[['Resume',()=>start(RS)],['New field',()=>start()]],null,true); }
  else { if(RS){ keep=RS; try{ console.warn('Minesweeper: the saved field could not be read and was left alone'); }catch(e){} } intro(); }
  A._dbg=A._dbg||{}; A._dbg.mines={gp:()=>({st,N:G?G.N:N,M:G?G.M:M,t:G?G.t():0,opened:G?G.opened():0,flags:G?G.flags():0,first:G?G.first():true,dead:G?G.dead():false,shield:G?G.shield():A.U('shield'),bits:G?G.bits():[],marks:G?G.marks():'',nums:G?G.nums():[],clicks:G?G.clicks():0,cur,kb,fmode,help:!!helpEl,screen:!!ov,again:!!againEl,keep:!!keep,rec:JSON.parse(JSON.stringify(REC)),look:skNow().k,recBad,paused,big,mOpen:mOpen(),helpTab,modeOk,daily,dOpen:dOpen(),dRun:dRun(),dToday:dToday(),day:dayKey(),kbFoc,DN,DM,D_NEED,DS_NEED,looks:SK.map(x=>x.k),MMED,DMED,medM:medM(),medD:medD(),crown:crownOpen(),qm:REC.qm?1:0,medLineM:medLine(false),medLineD:medLine(true),MDS,md:MDS.map(mdOf),mpts:mPts(),F_NEED,flOpen:flOpen(),flOn,gave,newMd:newMd.map(e=>e.k),flNew,dimN:G&&G.dimN?G.dimN():0,flN:G&&G.flN?G.flN():0,arm:arm&&performance.now()<arm?1:0,P_NEED,spOpen:spOpen(),spOn,spNew,overN:G&&G.overN?G.overN():0,stN:G&&G.stN?G.stN():0}),
    give:()=>giveUp(),
    daily:()=>swap('d'),
    pause, resume, blur:onBlur, meadow:()=>swap(true), back:()=>swap(false), go:(bg)=>start(null,bg), help:openHelp, snap:()=>keep?keep:(snapM&&snapM()), act:i=>G&&G.act(i), alt:(i,l)=>G&&G.alt(i,l), nb:i=>G?G.nb(i):[], lay:l=>G?G.lay(l):false, set:o=>{ if(o.t!=null&&G)G.setT(o.t); if(o.overT!=null)overT=performance.now()+o.overT; if(o.g!=null&&o.g>(REC.g||0)){ REC.g=o.g; recSave(); } if(o.padT!=null)padT=performance.now()+o.padT; if(o.arm!=null){ if(o.arm>0)arm=performance.now()+o.arm; else armOff(); } if('day' in o)dayFake=o.day||null; hudShow(); }};
  return()=>{ gone=true; clearInterval(iv); clearTimeout(lp); tos.forEach(clearTimeout); window.removeEventListener('keydown',kd,true); window.removeEventListener('blur',onBlur); document.removeEventListener('visibilitychange',onVis); if(A._dbg)delete A._dbg.mines; };
}});
})();
