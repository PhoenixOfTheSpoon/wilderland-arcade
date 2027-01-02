(function(){
const A = window.Arcade, C = A.C, el = A.el, {board, splash} = A.ui;

// ---------- 2048 family: sizes 3–6, pairs (×2) or triples (×3), three move styles ----------
A.register('2048', { mount(host, api){
  // Scores build 10× slower than before (each merge is worth a tenth of the old points) and are capped so they can't run away.
  { const a0 = api; api = {...a0, score: n => a0.score(Math.floor(n)), over: n => a0.over(Math.floor(n))}; }
  const b = board(host, C.sand);
  const PAL=['#EDE9D8','#e4f7a8',C.lime,'#9fe07a',C.green,'#028a4e',C.forest,C.sky,C.blue,C.pink,C.gold,'#AB2372',C.orange,C.ink];
  let cfg={size:4,base:2,mode:'smooth'}; try{Object.assign(cfg,JSON.parse(localStorage.getItem('wl-2048-cfg'))||{});}catch(e){}
  if(![3,4,5,6].includes(cfg.size))cfg.size=4; if(![2,3,4,5].includes(cfg.base))cfg.base=2; if(!['crawl','glide','smooth','fast'].includes(cfg.mode))cfg.mode='smooth'; if(cfg.th!==1&&cfg.th!==2)cfg.th=0;   /* 50x: 2 = the Autumn bed */   /* 42v: a setting that cannot be read is the usual one */
  const saveCfg=()=>{try{localStorage.setItem('wl-2048-cfg',JSON.stringify(cfg));}catch(e){}};
  const segs=[];
  const seg=(label,key,opts,host,onChange,guard)=>{ const wrap=el('div',{display:'flex',alignItems:'center',gap:'6px',flexShrink:0});
    const s=el('div',{display:'flex',background:'rgba(1,86,64,.15)',borderRadius:'999px',padding:'3px',gap:'2px'});
    const bs=opts.map(([v,t])=>{const x=el('button',{border:'none',borderRadius:'999px',padding:'4px 8px',fontFamily:A.font,fontWeight:700,fontSize:'12px',cursor:'pointer',whiteSpace:'nowrap'},t);
      x.onclick=()=>{ if(cfg[key]===v)return; if(guard&&!guard(key+v)){ x.blur(); return; } cfg[key]=v; saveCfg(); paint(); x.blur(); A.sfx('blip'); onChange&&onChange(); }; s.appendChild(x); return [v,x];});
    const paint=()=>bs.forEach(([v,x])=>{const on=cfg[key]===v;x.style.background=on?C.forest:'transparent';x.style.color=on?'#fff':C.forest;});
    segs.push(paint); wrap.append(el('div',{fontSize:'11px',fontWeight:700,color:C.forest,letterSpacing:'.1em',whiteSpace:'nowrap'},label),s); host.appendChild(wrap); paint(); };
  const row1=el('div',{position:'absolute',top:'8px',left:'16px',right:'16px',display:'flex',justifyContent:'space-between',alignItems:'center'});
  const row2=el('div',{position:'absolute',top:'38px',left:'16px',right:'16px',display:'flex',justifyContent:'space-between',alignItems:'center'});
  b.append(row1,row2);
  const goal=el('div',{fontSize:'12px',fontWeight:700,color:C.forest,whiteSpace:'nowrap'});
  seg('SIZE','size',[[3,'3'],[4,'4'],[5,'5'],[6,'6']],row1,()=>reset(),k=>guardNew(k));
  seg('MOVE','mode',[['crawl','Crawl'],['glide','Glide'],['smooth','Smooth'],['fast','Fast']],row1);
  seg('BASE','base',[[2,'2s'],[3,'3s'],[4,'4s'],[5,'5s']],row2,()=>reset(),k=>guardNew(k));
  row2.appendChild(goal);
  const S=388, top=68, left=46;   /* 38p: 388 (was 400) so the bottom line has its own strip */
  const area=el('div',{position:'absolute',left:left+'px',top:top+'px',width:S+'px',height:S+'px',background:'#B79A6E',borderRadius:'14px',overflow:'hidden',boxShadow:'inset 0 0 0 2px #221E1F, inset 0 0 0 5px #A8683A, inset 0 0 0 6.5px #221E1F',touchAction:'none'}); area.dataset.gp='area'; b.appendChild(area);
  let N, P, G, CELL, at, tiles=[], score=0, over=false, pending=null, movedAny=false, chances=3, hist=[], undos=0, goalV=2048, goalDone=false, helpOpen=false;
  const U2=k=>(A.upg&&A.upg[k])||0;
  const undoB=el('button',{border:'none',borderRadius:'999px',padding:'4px 10px',fontFamily:A.font,fontWeight:700,fontSize:'12px',cursor:'pointer',background:C.forest,color:'#fff',marginLeft:'8px',display:U2('undo')?'':'none'});
  const paintUndo=()=>{undoB.innerHTML=''; const ic=el('span',{display:'inline-block',width:'13px',height:'13px',verticalAlign:'-2px',marginRight:'4px'}); ic.innerHTML=UNDO_ART; undoB.append(ic,document.createTextNode('Undo '+undos+(TOUCH?'':' (Z)'))); undoB.style.opacity=undos&&hist.length?1:.5;};
  const undo=()=>{ if(!undos||!hist.length)return; settle(); const h=hist.pop(); undos--; tiles.forEach(t=>t.el.remove()); tiles=[]; h.cells.forEach(x=>make(x.r,x.c,x.v)); score=h.score; over=false; api.score(score); [...b.children].forEach(x=>{ if(x.dataset&&x.dataset.splash)x.remove(); }); A.sfx('flip'); paintUndo(); };
  undoB.onclick=e=>{e.stopPropagation(); if(puz)pzBack(); else undo(); undoB.blur();};   /* 50x: in a puzzle it is Take back */ row2.appendChild(undoB);
  // ---- 38p (Games Polish, lap 1): growth badges, merge feel, the goal moment, best tiles and a How to play card ----
  const INK='#221E1F', sv=x=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" style="display:block;overflow:visible" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+x+'</svg>';
  const GROW_ART=[
    '<path d="M4 20h16" fill="none"/><ellipse cx="12" cy="15" rx="5" ry="3.6" fill="#A8683A"/>',
    '<path d="M4 20h16M12 20v-8" fill="none"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z" fill="#8FBF5A"/>',
    '<path d="M4 20h16M12 20v-9" fill="none"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z" fill="#8FBF5A"/><path d="M12 14c0-3-2.5-5-6.5-5 0 3 2.5 5 6.5 5z" fill="#6FA35A"/>',
    '<path d="M4 21h16" fill="none"/><path d="M10.5 21v-7h3v7z" fill="#A8683A"/><circle cx="12" cy="9.5" r="6" fill="#6FA35A"/>',
    '<path d="M4 21h16" fill="none"/><path d="M10.5 21v-5h3v5z" fill="#A8683A"/><path d="M12 3l7 13H5z" fill="#3F8F5F"/>',
    '<path d="M4 22h16" fill="none"/><path d="M10.5 22v-4h3v4z" fill="#A8683A"/><path d="M12 8l7.5 10h-15z" fill="#2F7D55"/><path d="M12 2l5.5 8.5h-11z" fill="#3F8F5F"/>',
    '<path d="M4 22h16" fill="none"/><path d="M10.5 22v-4h3v4z" fill="#A8683A"/><path d="M12 8l7.5 10h-15z" fill="#E0A520"/><path d="M12 2l5.5 8.5h-11z" fill="#F9BF01"/><path d="M12 11.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill="#FBF7EE" stroke-width="1.2"/>'];
  const GROW=i=>sv(GROW_ART[i]);
  const goalL=()=>Math.round(Math.log(goalV)/Math.log(cfg.base));
  const stageOf=v=>{ const L=Math.round(Math.log(v)/Math.log(cfg.base)), gl=goalL(); return L>=gl?6:Math.min(5,Math.floor((L-1)/Math.max(1,gl-1)*6)); };
  const mergeSound=L=>{ try{ const f=392*Math.pow(2,Math.min(L,16)/8); A.tone(f,.07); A.tone(f*1.5,.09,'square',.05,.06); }catch(e){ A.sfx('point'); } };
  const popUp=t=>{ if(A.lowFx||puz)return; const gain=Math.max(1,Math.floor(t.v/10)), e=el('div',{position:'absolute',left:at(t.c)+'px',top:at(t.r)+'px',width:CELL+'px',textAlign:'center',fontSize:Math.round(Math.max(13,CELL*.2))+'px',fontWeight:700,color:C.forest,textShadow:'0 1px 0 #fff, 0 0 4px #fff',zIndex:7,pointerEvents:'none',transition:'transform .6s ease-out, opacity .6s ease-in'},'+'+gain);
    e.dataset.gp='pop'; area.appendChild(e); requestAnimationFrame(()=>{ e.style.transform='translateY(-'+Math.round(CELL*.45)+'px)'; e.style.opacity=0; }); setTimeout(()=>e.remove(),700); };
  // best tile per board (size x base), kept on this device; a save that cannot be read is never written over
  let REC={}, recBad=false; try{ const raw=localStorage.getItem('wl-2048-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object')REC=o; else recBad=true; } }catch(e){ recBad=true; }
  const rk=()=>cfg.size+'x'+cfg.base;
  const saveRec=()=>{ if(recBad)return; try{localStorage.setItem('wl-2048-rec',JSON.stringify(REC));}catch(e){} };
  const bestL=el('div',{fontSize:'11px',fontWeight:700,color:C.forest,letterSpacing:'.06em',whiteSpace:'nowrap'}); bestL.dataset.gp='best';
  const paintBest=()=>{ const r=REC[rk()]; bestL.textContent=r&&r.t?'BEST TILE '+r.t:''; };
  const noteBest=v=>{ const k=rk(), M0=medT(), r=REC[k]||(REC[k]={t:0}); let ch=false; if(v>(r.t||0)){ if(best0>=cfg.base*cfg.base*cfg.base&&v>best0&&v<goalV){ note('NEW BEST TILE '+v); area.dataset.newbest=v; } r.t=v; ch=true; } if(v>=goalV&&!r.g){ r.g=1; ch=true; } if(ch){ saveRec(); paintBest(); medNote(M0); } };
  const goalParty=t=>{ A.sfx('win'); const ban=el('div',{position:'absolute',left:'50%',[t.r==0?'bottom':'top']:'10px',transform:'translateX(-50%)',background:C.forest,color:'#fff',borderRadius:'999px',padding:'7px 16px',fontSize:'14px',fontWeight:700,whiteSpace:'nowrap',zIndex:8,pointerEvents:'none',boxShadow:'0 3px 0 rgba(0,0,0,.2)',transition:'opacity .5s',display:'flex',alignItems:'center',gap:'8px'});
    const ic=el('div',{width:'22px',height:'22px',flexShrink:0}); ic.innerHTML=GROW(6); ban.append(ic,el('span',{},'GOAL TILE '+goalV+'! Keep going for a bigger one')); ban.dataset.gp='goal'; area.appendChild(ban);
    setTimeout(()=>ban.style.opacity=0,2800); setTimeout(()=>ban.remove(),3400);
    if(!A.lowFx){ const cx=at(t.c)+CELL/2, cy=at(t.r)+CELL/2; for(let i=0;i<14;i++){ const a=i/14*6.283, d=CELL*(.8+Math.random()*.6), s2=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'8px',height:'8px',borderRadius:i%2?'50%':'2px',background:i%2?C.gold:'#FBF7EE',border:'1.5px solid '+INK,zIndex:7,pointerEvents:'none',transition:'transform .7s cubic-bezier(.2,.7,.3,1), opacity .7s ease-in'});
        area.appendChild(s2); requestAnimationFrame(()=>{ s2.style.transform='translate('+Math.round(Math.cos(a)*d)+'px,'+Math.round(Math.sin(a)*d)+'px) rotate(140deg)'; s2.style.opacity=0; }); setTimeout(()=>s2.remove(),800); } } };
  // ---- 40y (Games Polish, lap 2): a garden backdrop, mouse drag, ask twice before a new board, and the Seed Sprint (its own best score, pays nothing) ----
  const UNDO_ART='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5L4 10l5 5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/></svg>';
  { const pine=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-2.5 0v-7h5v7z" fill="#A8683A"/><path d="M0 -22l11 15h-22z" fill="#2F7D55"/><path d="M0 -34l8.5 13h-17z" fill="#3F8F5F"/></g>';
    const tuft=(x,y)=>'<path d="M'+(x-5)+' '+y+'l2-7 2 6 2-9 2 9 2-6 2 7" fill="#8FBF5A"/>';
    const flower=(x,y,c)=>'<path d="M'+x+' '+y+'v-8" fill="none"/><circle cx="'+x+'" cy="'+(y-10)+'" r="3.4" fill="'+c+'"/>';
    const bg=el('div',{position:'absolute',inset:0,pointerEvents:'none',zIndex:0}); bg.dataset.gp='bg';
    bg.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="100%" height="100%" preserveAspectRatio="none" stroke="#221E1F" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
      +pine(23,150,.95)+tuft(22,196)+flower(14,258,'#F9BF01')+flower(30,266,'#FBF7EE')+tuft(24,322)+pine(22,410,1.1)+tuft(24,448)
      +pine(458,236,1.1)+tuft(457,122)+flower(450,300,'#FBF7EE')+flower(465,310,'#E58BB0')+tuft(456,372)+pine(457,440,.9)+'</svg>';
    b.insertBefore(bg,b.firstChild); }
  let noteEl=null, noteTo=0;
  const note=m=>{ if(noteEl)noteEl.remove(); clearTimeout(noteTo); noteEl=el('div',{position:'absolute',left:'50%',bottom:'12px',transform:'translateX(-50%)',background:'#FBF7EE',color:INK,border:'2px solid '+INK,borderRadius:'999px',padding:'5px 14px',fontSize:'13px',fontWeight:700,whiteSpace:'nowrap',zIndex:9,pointerEvents:'none'},m); noteEl.dataset.gp='note'; area.appendChild(noteEl); const mine=noteEl; noteTo=setTimeout(()=>{ mine.remove(); if(noteEl===mine)noteEl=null; },2400); };
  let sureK='', sureAt=0;
  const sure=(k,m)=>{ const now=Date.now(); if(sureK===k&&now-sureAt<3000){ sureK=''; return true; } sureK=k; sureAt=now; note(m); A.sfx('blip'); return false; };
  const guardNew=k=>{ if(sprint){ note(puz?'Leave the puzzle first':daily?'Leave the daily garden first':dash?'End the dash first':'End the sprint first'); return false; } if(!movedAny||over||score<=0)return true; return sure(k,'Tap again to start a new board'); };
  const goalTxt=()=>cfg.base+'+'+cfg.base+'='+(cfg.base*cfg.base)+' · goal '+goalV;
  // mouse or pen drag on the board is a swipe (fingers already swipe through the arcade)
  let drag=null;
  area.addEventListener('pointerdown',e=>{ if(e.pointerType=='touch'||e.button)return; drag={id:e.pointerId,x:e.clientX,y:e.clientY}; });
  const dragUp=e=>{ if(!drag||e.pointerId!==drag.id)return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag=null; if(e.type!='pointerup'||Math.max(Math.abs(dx),Math.abs(dy))<24)return; move(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U')); };
  window.addEventListener('pointerup',dragUp,true); window.addEventListener('pointercancel',dragUp,true);
  // Seed Sprint: 60 moves on the board you have picked. It calls no score, over, stat or edu hook and is never the saved game.
  const SPN=60; let sprint=false, spLeft=0, kept=null, spEnd=null, spEndAt=0;
  let dash=false, tLeft=0, tRun=false, tLast=0, dashMv=0, tTick=0, kbd=false, best0=0;   /* 44w */
  const spOpen=()=>Object.keys(REC).some(k=>REC[k]&&REC[k].t>=64);
  const clearEnd=()=>{ if(spEnd){ spEnd.remove(); spEnd=null; } };
  const paintSprint=()=>{ const lk0=lookOn(); area.style.background=puz?'#A9B48C':daily?'#C7A56C':dash?'#BF9577':lk0==1?'#8C93A6':lk0==2?'#B9713F':'#B79A6E'; area.dataset.look=sprint?0:lk0; moonEl.style.display=!sprint&&lk0==1?'':'none'; leafEl.style.display=leaf2El.style.display=!sprint&&lk0==2?'':'none'; sunEl.style.display=daily?'':'none'; duskEl.style.display=dash?'':'none'; pzEl.style.display=puz?'':'none'; endB.textContent=daily||puz?'My board':dash?'End dash':'End sprint';
    if(puz){ hint.textContent='MAKE '+pzT+' \u00b7 '+pzLeft+(pzLeft==1?' MOVE':' MOVES')+' LEFT'; hint.style.color=pzLeft<=1&&!pzWon?'#B23A2E':C.forest; goal.textContent='PUZZLE '+pzN+' OF '+PZN; bestL.textContent='STARS '+pzTot(); endB.style.display=''; undoB.style.display=''; paintBk(); }
    else if(daily){ hint.textContent='DAILY GARDEN: '+dMoves+(dMoves==1?' MOVE':' MOVES'); hint.style.color=C.forest; goal.textContent='DAILY SCORE '+Math.floor(score); const r=REC[rk()]; bestL.textContent='TODAY BEST '+((r&&r.dd===dDate&&r.dt)||0); endB.style.display=''; undoB.style.display='none'; }
    else if(dash){ const sL=Math.ceil(tLeft-1e-6); hint.textContent=tRun||over?'SUNDOWN IN '+sL+' S':'MOVE TO START THE CLOCK'; hint.style.color=tRun&&sL<=10?'#B23A2E':C.forest; goal.textContent='DASH SCORE '+Math.floor(score); const r=REC[rk()]; bestL.textContent='DASH BEST '+((r&&r.tb)||0); endB.style.display=''; undoB.style.display='none'; duskEl.style.top=Math.round(74+(1-tLeft/DASH_S)*DUSK_RUN)+'px'; }
    else if(sprint){ hint.textContent=spLeft+(spLeft==1?' MOVE':' MOVES')+' LEFT'; hint.style.color=spLeft<=5?'#B23A2E':C.forest; goal.textContent='SPRINT SCORE '+Math.floor(score); const r=REC[rk()]; bestL.textContent='SPRINT BEST '+((r&&r.sp)||0); endB.style.display=''; undoB.style.display='none'; }
    else { hint.textContent=HINT_TXT; hint.style.color=C.forest; goal.textContent=goalTxt(); paintBest(); endB.style.display='none'; undoB.style.display=U2('undo')?'':'none'; } };
  const newSprint=()=>{ clearEnd(); if(pending){clearTimeout(pending.to);pending=null;} tiles.forEach(t=>t.el.remove()); tiles=[]; score=0; over=false; hist=[]; undos=0; spLeft=SPN; spawn(); spawn(); if(N>=5)spawn(); paceT=0; paintSprint(); note('SEED SPRINT: '+SPN+' moves'); A.sfx('blip'); };
  const startSprint=()=>{ if(sprint||!spOpen())return; if(pending)settle(); if(over)return; closeHelp();
    kept={score,vals:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v]),hist,undos,chances,movedAny,goalDone}; sprint=true; newSprint(); };
  const leaveSprint=()=>{ if(!sprint)return; if(pending){ if(daily)settle(); else {clearTimeout(pending.to);pending=null;} } const wasD=daily&&!over; clearEnd(); tiles.forEach(t=>t.el.remove()); tiles=[]; const k=kept; kept=null; sprint=false; daily=false; dash=false; puz=false; tRun=false;
    k.vals.forEach(([r,c,v])=>make(r,c,v)); score=k.score; hist=k.hist; undos=k.undos; chances=k.chances; movedAny=k.movedAny; goalDone=k.goalDone; over=false; paintUndo(); paintSprint(); note(wasD&&!dayBad?'Your daily garden waits until midnight':'Back on your own board'); };
  const endSprint=()=>{ over=true; const M0=medT(), sc=Math.floor(score), used=SPN-spLeft, k=rk(), r=REC[k]||(REC[k]={t:0}), old=r.sp||0, nb=sc>old; if(nb)r.sp=sc; r.sn=(r.sn||0)+1; saveRec(); paintSprint(); A.sfx(nb?'win':'over'); spEndAt=Date.now();
    spEnd=el('div',{position:'absolute',left:'8px',right:'8px',bottom:'8px',background:'#FBF7EE',border:'3px solid '+INK,borderRadius:'14px',padding:'9px 10px 10px',zIndex:10,textAlign:'center',color:C.forest,boxShadow:'0 4px 0 rgba(0,0,0,.25)'}); spEnd.dataset.gp='sp-done';
    spEnd.append(el('div',{fontSize:'17px',fontWeight:700},nb?'NEW BEST SPRINT':'SPRINT DONE'), el('div',{fontSize:'13px',fontWeight:700,margin:'3px 0 7px'},sc+' points in '+used+' moves'+(spLeft>0?' (the board filled up)':'')+(nb?(old?', was '+old:''):', best '+old)));
    const mk=(t,gp,bgc,fg,fn)=>{ const x=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'5px 14px',margin:'0 4px',fontFamily:A.font,fontWeight:700,fontSize:'13px',cursor:'pointer',background:bgc,color:fg},t); x.dataset.gp=gp; x.onclick=e=>{ e.stopPropagation(); if(Date.now()-spEndAt<700)return; fn(); }; return x; };
    spEnd.append(medRow(MED[1],M0), mk('Sprint again','sp-again',C.gold,INK,newSprint), mk('Back to my board','sp-back',C.forest,'#fff',leaveSprint)); area.appendChild(spEnd); };
  // ---- 44w (Games Polish, lap 4): the Sundown Dash. 90 seconds on the board you have picked; the clock starts with the first move and stands
  // still while the card is open or the window is away. A side game like the sprint (sprint is true while it runs): no score, over, stat or edu
  // hook, no tickets, never the saved game. Own best per board (`tb`, and `tn` = dashes finished, in `wl-2048-rec`).
  const DASH_S=90, DASH_NEED=256, DUSK_RUN=300;
  const DUSK_ART='<path d="M2 19h20" fill="none"/><path d="M6 19a6 6 0 0 1 12 0z" fill="#E8823A"/><path d="M12 10V7M7.2 12.6L5 10.4M16.8 12.6L19 10.4M4.5 22h8M15.5 22h4" fill="none"/>';
  const LOWSUN_ART='<path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" fill="none"/><circle cx="12" cy="12" r="5.6" fill="#E8823A"/>';
  const BLOOM_ART='<path d="M12 22v-9" fill="none"/><path d="M12 18c0-2.6 2-4 5-4 0 2.6-2 4-5 4z" fill="#6FA35A"/><circle cx="12" cy="4.6" r="2.6" fill="#F9BF01"/><circle cx="16.2" cy="7.6" r="2.6" fill="#F9BF01"/><circle cx="14.6" cy="12.2" r="2.6" fill="#F9BF01"/><circle cx="9.4" cy="12.2" r="2.6" fill="#F9BF01"/><circle cx="7.8" cy="7.6" r="2.6" fill="#F9BF01"/><circle cx="12" cy="8.6" r="2.7" fill="#A8683A"/>';
  const duskEl=el('div',{position:'absolute',left:'5px',top:'74px',width:'36px',height:'36px',pointerEvents:'none',zIndex:0,display:'none'}); duskEl.dataset.gp='ds-sun'; duskEl.innerHTML=sv(LOWSUN_ART); b.insertBefore(duskEl,b.firstChild);   /* under the drawn pines: it sets behind them */
  const dashOpen=()=>Object.keys(REC).some(k=>REC[k]&&REC[k].t>=DASH_NEED);
  const newDash=()=>{ clearEnd(); if(pending){clearTimeout(pending.to);pending=null;} tiles.forEach(t=>t.el.remove()); tiles=[]; score=0; over=false; hist=[]; undos=0; spLeft=SPN; tLeft=DASH_S; tRun=false; dashMv=0; spawn(); spawn(); if(N>=5)spawn(); paceT=0; paintSprint(); note('SUNDOWN DASH: '+DASH_S+' seconds'); A.sfx('blip'); };
  const startDash=()=>{ if(sprint||!dashOpen())return; if(pending)settle(); if(over)return; closeHelp();
    kept={score,vals:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v]),hist,undos,chances,movedAny,goalDone}; sprint=true; dash=true; newDash(); };
  const endDash=()=>{ over=true; tRun=false; const M0=medT(), sc=Math.floor(score), k=rk(), r=REC[k]||(REC[k]={t:0}), old=r.tb||0, nb=sc>old; if(nb)r.tb=sc; r.tn=(r.tn||0)+1; saveRec(); paintSprint(); A.sfx(nb?'win':'over'); spEndAt=Date.now();
    spEnd=el('div',{position:'absolute',left:'8px',right:'8px',bottom:'8px',background:'#FBF7EE',border:'3px solid '+INK,borderRadius:'14px',padding:'9px 10px 10px',zIndex:10,textAlign:'center',color:C.forest,boxShadow:'0 4px 0 rgba(0,0,0,.25)'}); spEnd.dataset.gp='ds-done';
    const hd=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'7px',fontSize:'17px',fontWeight:700}), ic=el('div',{width:'22px',height:'22px',flexShrink:0}); ic.innerHTML=sv(DUSK_ART); hd.append(ic,el('span',{},nb?'NEW BEST DASH':tLeft>0?'THE BOARD FILLED UP':'SUNDOWN'));
    spEnd.append(hd, el('div',{fontSize:'13px',fontWeight:700,margin:'3px 0 7px'},sc+(sc==1?' point in ':' points in ')+dashMv+(dashMv==1?' move':' moves')+(tLeft>0?' with '+Math.ceil(tLeft)+' s left':'')+(nb?(old?', was '+old:''):', best '+old)));
    const mk=(t,gp,bgc,fg,fn)=>{ const x=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'5px 14px',margin:'0 4px',fontFamily:A.font,fontWeight:700,fontSize:'13px',cursor:'pointer',background:bgc,color:fg},t); x.dataset.gp=gp; x.onclick=e=>{ e.stopPropagation(); if(Date.now()-spEndAt<700)return; fn(); }; return x; };
    spEnd.append(medRow(MED[3],M0), mk('Dash again','ds-again',C.gold,INK,newDash), mk('Back to my board','ds-back',C.forest,'#fff',leaveSprint)); area.appendChild(spEnd); };
  const dashTick=()=>{ const now=Date.now(), dt=Math.min(250,now-tLast); tLast=now; if(!dash||!tRun||over||helpOpen||document.hidden)return; const was=Math.ceil(tLeft); tLeft=Math.max(0,tLeft-dt/1000);
    if(tLeft<=0){ if(pending)settle(); if(!over)endDash(); return; } const sL=Math.ceil(tLeft); if(sL!=was&&sL<=10){ try{ A.tone(sL<=3?880:660,.05,'sine',.05); }catch(e){} } paintSprint(); };
  const dashIv=setInterval(dashTick,100);
  // a merge of two or more pairs in one move: a short word and a rising pair of notes (Animations on only)
  const chain=n=>{ if(A.lowFx||n<2)return; const e=el('div',{position:'absolute',left:'50%',top:'38%',transform:'translate(-50%,-50%) scale(.6)',fontSize:'30px',fontWeight:700,color:'#FBF7EE',textShadow:'-2px 0 '+INK+', 2px 0 '+INK+', 0 -2px '+INK+', 0 2px '+INK+', 0 4px 0 rgba(34,30,31,.35)',letterSpacing:'.04em',whiteSpace:'nowrap',zIndex:8,pointerEvents:'none',opacity:1,transition:'transform .22s cubic-bezier(.3,1.6,.5,1), opacity .35s ease-in .45s'},n==2?'DOUBLE!':n==3?'TRIPLE!':n+' MERGES!');
    e.dataset.gp='chain'; e.dataset.n=n; area.dataset.chains=(+area.dataset.chains||0)+1; area.appendChild(e); requestAnimationFrame(()=>{ e.style.transform='translate(-50%,-50%) scale(1)'; e.style.opacity=0; }); setTimeout(()=>e.remove(),900); try{ A.tone(660,.07,'triangle',.05,.1); A.tone(880,.09,'triangle',.05,.18); }catch(x){} };
  // day streak of the Daily Garden: one entry for all boards under `_d` in `wl-2048-rec` ({l: last day finished, n: days in a row, b: best row})
  const prevDay=s=>{ const d=new Date(+s.slice(0,4),(+s.slice(5,7)||1)-1,(+s.slice(8,10)||1)-1), z=n=>(n<10?'0':'')+n; return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); };
  const strk=()=>{ const q=REC._d, t=today(); return q&&typeof q=='object'&&q.n>0?{n:(q.l===t||q.l===prevDay(t))?q.n:0,b:Math.max(q.b||0,q.n),done:q.l===t}:{n:0,b:0,done:false}; };
  // ---- 42v (Games Polish, lap 3): the Daily Garden. One garden a day per board: the same start and the same luck for everyone (a seeded
  // generator picks every new tile). It is a side game like the sprint (sprint is true while it runs): no score, over, stat or edu hook, no
  // tickets, never the saved game. It has no move limit and its unfinished board waits in `wl-2048-day` until the day is over.
  const DAY_NEED=128, DKEY='wl-2048-day', MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let daily=false, dGoal=false, dMoves=0, dSeed=0, dDate='', dayBad=false, dayFake='';
  const SUN_ART='<path d="M2 20h20" fill="none"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0z" fill="#F9BF01"/><path d="M12 9.5V6M6 12.5L3.8 10.3M18 12.5l2.2-2.2" fill="none"/>';
  const dayOpen=()=>Object.keys(REC).some(k=>REC[k]&&REC[k].t>=DAY_NEED);
  const today=()=>{ if(dayFake)return dayFake; const d=new Date(), z=n=>(n<10?'0':'')+n; return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()); };
  const dayName=s=>MON[(+s.slice(5,7)||1)-1]+' '+(+s.slice(8,10)||1);
  const seedOf=t=>{ let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
  const drnd=()=>{ dSeed=(dSeed+0x6D2B79F5)>>>0; let t=dSeed; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
  // a board that can be played: used for the arcade's saved game and for the waiting daily garden
  const okBoard=q=>{ try{ if(!q||typeof q!='object'||!Array.isArray(q.vals))return false; if(![3,4,5,6].includes(q.size)||![2,3,4,5].includes(q.base))return false;
      if(typeof q.score!='number'||!isFinite(q.score)||q.score<0||q.score>2e6)return false; if(!q.vals.length||q.vals.length>q.size*q.size)return false; const seen={};
      for(const x of q.vals){ if(!Array.isArray(x)||x.length<3)return false; const r=x[0],c=x[1],v=x[2]; if(!Number.isInteger(r)||!Number.isInteger(c)||r<0||c<0||r>=q.size||c>=q.size)return false;
        if(seen[r+','+c])return false; seen[r+','+c]=1; if(!Number.isInteger(v)||v<q.base)return false; let w=v; while(w>1&&w%q.base==0)w/=q.base; if(w!=1)return false; }
      return true; }catch(e){ return false; } };
  const readDay=()=>{ try{ const raw=localStorage.getItem(DKEY); if(!raw)return null; const o=JSON.parse(raw); if(!o||typeof o!='object'||typeof o.d!='string'||!o.b||typeof o.b!='object'){ if(!dayBad)console.warn('2048: the waiting daily garden cannot be read; it is left alone'); dayBad=true; return null; } return o; }catch(e){ if(!dayBad)console.warn('2048: the waiting daily garden cannot be read; it is left alone'); dayBad=true; return null; } };
  const writeDay=o=>{ if(dayBad)return; try{ localStorage.setItem(DKEY,JSON.stringify(o)); }catch(e){} };
  const dayWait=()=>{ const o=readDay(), q=o&&o.d===today()&&o.b[rk()]; if(!q)return null; const z={size:cfg.size,base:cfg.base,score:q.score,vals:q.vals}; return okBoard(z)&&Number.isInteger(q.mv)&&q.mv>=0&&Number.isInteger(q.rs)&&q.rs>=0?q:null; };
  const saveDay=done=>{ if(!daily)return; let o=readDay(); if(dayBad)return; if(!o||o.d!==dDate)o={d:dDate,b:{}}; if(done)delete o.b[rk()]; else o.b[rk()]={vals:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v]),score,mv:dMoves,rs:dSeed}; writeDay(o); };
  const newDaily=fresh=>{ clearEnd(); if(pending){clearTimeout(pending.to);pending=null;} tiles.forEach(t=>t.el.remove()); tiles=[]; hist=[]; undos=0; over=false; const q=fresh?null:dayWait();
    if(q){ q.vals.forEach(x=>make(x[0],x[1],x[2])); score=q.score; dMoves=q.mv; dSeed=q.rs; if(!canMove()){ score=0; dMoves=0; tiles.forEach(t=>t.el.remove()); tiles=[]; dSeed=seedOf(dDate+'|'+rk()); spawn(); spawn(); if(N>=5)spawn(); } else note('DAILY GARDEN: going on'); }
    else { score=0; dMoves=0; dSeed=seedOf(dDate+'|'+rk()); spawn(); spawn(); if(N>=5)spawn(); note('DAILY GARDEN of '+dayName(dDate)); }
    dGoal=tiles.some(t=>!t.dead&&t.v>=goalV); paceT=paceOf(MED[2]); saveDay(); paintSprint(); A.sfx('blip'); };
  const startDaily=()=>{ if(sprint||!dayOpen())return; if(pending)settle(); if(over)return; closeHelp();
    kept={score,vals:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v]),hist,undos,chances,movedAny,goalDone}; sprint=true; daily=true; dDate=today(); newDaily(false); };
  const endDaily=()=>{ over=true; const M0=medT(), sc=Math.floor(score), k=rk(), r=REC[k]||(REC[k]={t:0}), tOld=r.dd===dDate?(r.dt||0):0, aOld=r.db||0, nb=sc>aOld, nt=sc>tOld;
    if(r.dd!==dDate){ if(r.dd){ r.yd=r.dd; r.yt=r.dt||0; } r.dd=dDate; r.dt=sc; r.dc=(r.dc||0)+1; } else if(nt)r.dt=sc; if(nb)r.db=sc; r.dn=(r.dn||0)+1;
    { let q=REC._d; if(!q||typeof q!='object')q=REC._d={l:'',n:0,b:0}; if(q.l!==dDate){ q.n=q.l===prevDay(dDate)?(q.n||0)+1:1; q.l=dDate; if(q.n>(q.b||0))q.b=q.n; } } saveRec(); saveDay(true); paintSprint(); A.sfx(nb||nt?'win':'over'); spEndAt=Date.now();
    spEnd=el('div',{position:'absolute',left:'8px',right:'8px',bottom:'8px',background:'#FBF7EE',border:'3px solid '+INK,borderRadius:'14px',padding:'9px 10px 10px',zIndex:10,textAlign:'center',color:C.forest,boxShadow:'0 4px 0 rgba(0,0,0,.25)'}); spEnd.dataset.gp='dy-done';
    const hd=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'7px',fontSize:'17px',fontWeight:700}), ic=el('div',{width:'22px',height:'22px',flexShrink:0}); ic.innerHTML=sv(SUN_ART); hd.append(ic,el('span',{},nb?'NEW BEST DAILY GARDEN':nt&&tOld?'YOUR BEST OF TODAY':'DAILY GARDEN DONE'));
    spEnd.append(hd, el('div',{fontSize:'13px',fontWeight:700,margin:'3px 0 7px'},sc+(sc==1?' point in ':' points in ')+dMoves+(dMoves==1?' move':' moves')+'. Today '+Math.max(sc,tOld)+', all days '+Math.max(sc,aOld)+'. Day streak '+strk().n+'.'));
    const mk=(t,gp,bgc,fg,fn)=>{ const x=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'5px 14px',margin:'0 4px',fontFamily:A.font,fontWeight:700,fontSize:'13px',cursor:'pointer',background:bgc,color:fg},t); x.dataset.gp=gp; x.onclick=e=>{ e.stopPropagation(); if(Date.now()-spEndAt<700)return; fn(); }; return x; };
    spEnd.append(medRow(MED[2],M0), mk('Same garden again','dy-again',C.gold,INK,()=>newDaily(true)), mk('Back to my board','dy-back',C.forest,'#fff',leaveSprint)); area.appendChild(spEnd); };
  // a move that moves nothing: the board gives a small nudge (Animations on only)
  const sunEl=el('div',{position:'absolute',left:'5px',top:'74px',width:'36px',height:'36px',pointerEvents:'none',zIndex:1,display:'none'}); sunEl.dataset.gp='dy-sun'; sunEl.innerHTML=sv(SUN_ART); b.appendChild(sunEl);
  let nudgeAt=0;
  const nudge=d=>{ const now=Date.now(); if(A.lowFx||now-nudgeAt<260)return; nudgeAt=now; const dx=d=='L'?-5:d=='R'?5:0, dy=d=='U'?-5:d=='D'?5:0; area.dataset.nudge=(+area.dataset.nudge||0)+1;
    try{ area.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:150,easing:'ease-out'}); A.tone(150,.05,'sine',.04); }catch(e){} };
  // ---- 46j (Games Polish, lap 5): medals. Bronze, silver and gold in five places, worked out each time from the records that already exist
  // in `wl-2048-rec` (nothing new is stored there). A medal is the best one over all 16 boards. Every base is the same game with other numbers,
  // so the limits of the 2s boards are turned into the same merges on the 3s, 4s and 5s boards (conv). 5 medal points open the Moonlit bed
  // (a look for your own board; `th` in `wl-2048-cfg`). Medals give no points and no tickets.
  const MNM=['','Bronze','Silver','Gold'], MFILL=['#EDE9D8','#C98A4B','#C9CED6','#F9BF01'], TH_NEED=5;
  const MEDAL=m=>sv('<path d="M6.5 1.5h4.5l2.5 8H9z" fill="'+(m?'#B23A2E':'#D9D4C3')+'"/><path d="M17.5 1.5H13l-2.5 8H15z" fill="'+(m?'#3E6FA3':'#D9D4C3')+'"/><circle cx="12" cy="15" r="7" fill="'+MFILL[m]+'"'+(m?'':' stroke-dasharray="2.4 3"')+'/>'+(m?'<circle cx="12" cy="15" r="4.7" fill="none" stroke-width="1"/><path d="M12 12l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z" fill="#FBF7EE" stroke-width="1"/>':''));
  const MOON_ART='<path d="M14.5 3.5a8.6 8.6 0 1 0 6.3 14.2A7.6 7.6 0 0 1 14.5 3.5z" fill="#F6E3A1"/><path d="M4.5 3.5v3M3 5h3M20 5.5v2.4M18.8 6.7h2.4" fill="none"/>';
  const F2=(bs,L)=>{ let q=0; for(let j=2;j<=L;j++)q+=Math.pow(2,L-j)*Math.pow(bs,j)/10; return q; };
  const conv=(T,bs)=>{ if(bs==2)return T; let out=0; for(let L=16;L>=2;L--){ const f=F2(2,L); while(T>=f-1e-9){ T-=f; out+=F2(bs,L); } } return Math.min(2e6,Math.round(out)); };   /* a score never goes over 2,000,000 */
  const rv=(n,bs,f)=>{ const r=REC[n+'x'+bs], v=r&&typeof r=='object'?+r[f]:0; return isFinite(v)&&v>0?v:0; };
  const LV={3:[6,7,8],4:[8,9,10],5:[9,10,11],6:[10,11,12]}, GL2={3:[28,65,150],4:[150,350,780],5:[350,780,1740],6:[780,1740,3800]};
  const MED=[
    {k:'tile',n:'Tall Pines',d:'the biggest tile on your own board',lim:(n,bs)=>LV[n].map(L=>Math.pow(bs,L)),val:(n,bs)=>rv(n,bs,'t')},
    {k:'sp',n:'Seed Sprint',d:'your best sprint',lim:(n,bs)=>[40,48,54].map(x=>conv(x,bs)),val:(n,bs)=>rv(n,bs,'sp')},
    {k:'day',n:'Daily Garden',d:'your best garden of all days',lim:(n,bs)=>GL2[n].map(x=>conv(x,bs)),val:(n,bs)=>rv(n,bs,'db')},
    {k:'dash',n:'Sundown Dash',d:'your best dash',lim:(n,bs)=>[100,200,350].map(x=>conv(x,bs)),val:(n,bs)=>rv(n,bs,'tb')},
    {k:'streak',n:'Day Streak',d:'your longest row of garden days',one:1,lim:()=>[2,4,7],val:()=>{ const q=REC._d; if(!q||typeof q!='object')return 0; const v=Math.max(+q.b||0,+q.n||0); return isFinite(v)&&v>0?v:0; }}];
  const tierOn=(e,n,bs)=>{ const v=e.val(n,bs), l=e.lim(n,bs); return v>=l[2]?3:v>=l[1]?2:v>=l[0]?1:0; };
  const medalOf=e=>{ if(e.one)return tierOn(e,4,2); let m=0; for(const n of [3,4,5,6])for(const bs of [2,3,4,5])m=Math.max(m,tierOn(e,n,bs)); return m; };
  const medT=()=>MED.map(medalOf), mPts=()=>medT().reduce((a,x)=>a+x,0);
  // 50x (Games Polish, lap 7): a second look, the Autumn bed, for 10 medal points (`th` 2 in `wl-2048-cfg`); one look at a time
  const TH2_NEED=10, lookOn=()=>{ if(cfg.th!==1&&cfg.th!==2)return 0; const p=mPts(); return cfg.th===2?(p>=TH2_NEED?2:0):(p>=TH_NEED?1:0); };
  const themeOn=()=>lookOn()==1;
  const LEAF_ART='<path d="M12 22.5v-7" fill="none"/><path d="M12 16l-5.6 1.2 1.3-3.4L3 11l3.9-1.2L5.8 5.2l3.9 2L12 1.8l2.3 5.4 3.9-2-1.1 4.6L21 11l-4.7 2.8 1.3 3.4z" fill="#D9772E"/><path d="M12 15.5V8" fill="none" stroke-width="1.2"/>';
  const LEAF1='<path d="M2.5 2.5c6-1.4 10.4 1.6 10.6 7.4C7 11.2 2.8 8.3 2.5 2.5z" fill="#E0A520"/><path d="M4.6 4.4l6.2 4.2" fill="none" stroke-width="1.1"/>', LEAF2_ART=LEAF1+'<path d="M21.5 11.5c-5.8-.8-9.8 2.4-9.6 8 5.8.8 9.8-2.4 9.6-8z" fill="#C2592B"/><path d="M19.5 13.5l-5.6 4.4" fill="none" stroke-width="1.1"/>';
  // with the Autumn bed on, a merge on your own board lets one small leaf drift down (Animations on only)
  const leafFall=t=>{ if(A.lowFx||sprint||area.dataset.look!='2')return; const side=Math.random()<.5?-1:1, e=el('div',{position:'absolute',left:Math.round(at(t.c)+CELL/2-9)+'px',top:Math.round(at(t.r)+CELL*.1)+'px',width:'18px',height:'18px',zIndex:7,pointerEvents:'none',transition:'transform .9s ease-in, opacity .9s ease-in'}); e.dataset.gp='leaf-fx'; e.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 13" width="100%" height="100%" style="display:block;overflow:visible" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+LEAF1+'</svg>';
    area.dataset.leaves=(+area.dataset.leaves||0)+1; area.appendChild(e); requestAnimationFrame(()=>{ e.style.transform='translate('+side*Math.round(CELL*.25)+'px,'+Math.round(CELL*.6)+'px) rotate('+side*150+'deg)'; e.style.opacity=0; }); setTimeout(()=>e.remove(),1000); };
  const leafEl=el('div',{position:'absolute',left:'439px',top:'72px',width:'36px',height:'36px',pointerEvents:'none',zIndex:1,display:'none'}); leafEl.dataset.gp='md-leaf'; leafEl.innerHTML=sv(LEAF_ART); b.appendChild(leafEl);
  const leaf2El=el('div',{position:'absolute',left:'5px',top:'74px',width:'36px',height:'36px',pointerEvents:'none',zIndex:1,display:'none'}); leaf2El.dataset.gp='md-leaf2'; leaf2El.innerHTML=sv(LEAF2_ART); b.appendChild(leaf2El);
  const moonEl=el('div',{position:'absolute',left:'439px',top:'72px',width:'36px',height:'36px',pointerEvents:'none',zIndex:1,display:'none'}); moonEl.dataset.gp='md-moon'; moonEl.innerHTML=sv(MOON_ART); b.appendChild(moonEl);
  // the tiers are read BEFORE a record moves (M0); returns the medals that went up, and sounds two notes for them
  const medSay=M0=>{ const M1=medT(), ups=[]; MED.forEach((e,i)=>{ if(M1[i]>M0[i])ups.push([e,M1[i]]); }); if(ups.length){ area.dataset.medal=ups.map(u=>u[0].k+u[1]).join(','); const p0=M0.reduce((a,x)=>a+x,0), p1=M1.reduce((a,x)=>a+x,0); ups.open=p0<TH_NEED&&p1>=TH_NEED; ups.open2=p0<TH2_NEED&&p1>=TH2_NEED; try{ A.tone(660,.1,'triangle',.05,.25); A.tone(990,.16,'triangle',.05,.37); }catch(x){} } return ups; };
  const medNote=M0=>{ const ups=medSay(M0); if(!ups.length)return; note(MNM[ups[0][1]].toUpperCase()+' MEDAL: '+ups[0][0].n.toUpperCase()); if(ups.open||ups.open2){ const nm=ups.open2?'Autumn':'Moonlit'; setTimeout(()=>{ if(!sprint&&!helpOpen)note('NEW: the '+nm+' bed, on the Medals page'); },2500); } };
  const medLine=e=>{ const m=medalOf(e), l=e.lim(cfg.size,cfg.base); return m>=3?'Gold medal.':(m?MNM[m]+' medal. ':'')+MNM[m+1]+' at '+l[m]+(e.one?' days.':' on this board.'); };
  // the medal line of an end card: the medal of that side game, and what is new
  const medRow=(e,M0)=>{ const ups=medSay(M0), mine=ups.find(u=>u[0]===e), other=ups.filter(u=>u[0]!==e).map(u=>' '+u[0].n+': '+MNM[u[1]]+' medal!').join('');
    const d=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'6px',fontSize:'12.5px',fontWeight:700,margin:'-2px 0 7px'}), ic=el('div',{width:'20px',height:'20px',flexShrink:0}); ic.innerHTML=MEDAL(medalOf(e)); d.dataset.gp='md-row'; d.dataset.m=medalOf(e); d.dataset.fresh=mine?1:0;
    d.append(ic,el('span',{},(mine?'New: the '+MNM[mine[1]]+' medal!':medLine(e))+other+(ups.open2?' The Autumn bed is open (Medals page).':ups.open?' The Moonlit bed is open (Medals page).':''))); return d; };
  // ---- 48n (Games Polish, lap 6): Pine Puzzles. Twelve puzzles on every board (size and base you have picked): a set start, NO new tiles,
  // make the tile the puzzle asks for before the moves run out. A puzzle is made from its number and the board by a seeded generator and a
  // small search (pzBfs) that finds the biggest tile within its depth and the fewest moves to it, so every puzzle can be solved and the fewest
  // moves are known. You get the fewest + 2 moves; 3 / 2 / 1 stars. A side game like the sprint (sprint is true while it runs): no score, over,
  // stat or edu hook, no tickets, no medal, never the saved game. Stars per board in `pz` (an array of 12) in `wl-2048-rec`, only gained.
  const PZN=12, PZ_NEED=32;
  let puz=false, pzN=0, pzT=0, pzMin=0, pzLeft=0, pzUsed=0, pzWon=false, paceT=0, pzHist=[], pzBk=0;   /* 50x: pzHist = the boards before each move of this try */
  const PUZ_ART='<path d="M3 22h18M12 22V3" fill="none"/><path d="M5 4.5h11l3.5 4-3.5 4H5z" fill="#A8683A"/><path d="M10 5.9l.8 1.6 1.7.2-1.3 1.2.3 1.7-1.5-.8-1.5.8.3-1.7-1.3-1.2 1.7-.2z" fill="#F9BF01" stroke-width="1"/><path d="M8 22c0-2 1.2-3.2 3-3.6M16.5 22c0-1.4-.6-2.4-1.6-2.9" fill="none"/>';
  const STAR=on=>sv('<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="'+(on?'#F9BF01':'#EDE9D8')+'"/>');
  const LOCK_ART='<path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none"/><rect x="5" y="11" width="14" height="10" rx="2" fill="#C9CED6"/>';
  const pzEl=el('div',{position:'absolute',left:'5px',top:'74px',width:'36px',height:'36px',pointerEvents:'none',zIndex:1,display:'none'}); pzEl.dataset.gp='pz-post'; pzEl.innerHTML=sv(PUZ_ART); b.appendChild(pzEl);
  const pzOpen=()=>Object.keys(REC).some(k=>REC[k]&&REC[k].t>=PZ_NEED);
  const pzArr=()=>{ const r=REC[rk()], a=r&&typeof r=='object'&&Array.isArray(r.pz)?r.pz:[]; return [...Array(PZN)].map((_,i)=>{ const v=Math.floor(+a[i]); return v>=1&&v<=3?v:0; }); };
  const pzTot=()=>pzArr().reduce((a,x)=>a+x,0);
  const pzCan=k=>k>=1&&k<=PZN&&(k==1||pzArr()[k-2]>0);
  // breadth first over the boards a start can become (no new tiles, so there are few): the biggest tile within maxD moves, the fewest moves
  // to it and the first move of that way. With T it stops at the first board that has a T tile or bigger.
  const pzBfs=(V0,maxD,n,bs,T)=>{ const mxOf=V=>{ let m=0; for(const r of V)for(const v of r)if(v>m)m=v; return m; }; let fr=[{V:V0,f:''}], cnt=0; const seen={}; seen[V0.join('|')]=1; const best={mx:mxOf(V0),d:0,f:''}; if(T&&best.mx>=T)return best;
    for(let d=1;d<=maxD&&fr.length&&cnt<5000;d++){ const nx=[]; for(const s of fr)for(const dir of ['U','L','R','D']){ const m=simMove(s.V,dir,n,bs); if(!m.moved)continue; const key=m.out.join('|'); if(seen[key])continue; seen[key]=1; cnt++; const f=s.f||dir, mx=mxOf(m.out); if(mx>best.mx){ best.mx=mx; best.d=d; best.f=f; if(T&&mx>=T)return best; } nx.push({V:m.out,f}); } fr=nx; } if(cnt>=5000)best.cap=1; return best; };
  const pzCache={};
  const pzGen=(k,n,bs)=>{ const id=n+'x'+bs+'#'+k; if(pzCache[id])return pzCache[id]; const D=3+((k-1)>>1), cells=n*n, fill=Math.min(cells-2,Math.round(cells*(.42+.02*k))); let pick=null;
    for(let t=0;t<24;t++){ let s=seedOf('pz|'+id+'|'+t); const rnd=()=>{ s=(s+0x6D2B79F5)>>>0; let x=s; x=Math.imul(x^(x>>>15),x|1); x^=x+Math.imul(x^(x>>>7),x|61); return ((x^(x>>>14))>>>0)/4294967296; };
      const V=[...Array(n)].map(()=>Array(n).fill(0)), pos=[]; for(let i=0;i<cells;i++)pos.push(i); for(let i=cells-1;i>0;i--){ const j=rnd()*(i+1)|0, x=pos[i]; pos[i]=pos[j]; pos[j]=x; }
      let m0=0; for(let i=0;i<fill;i++){ const q=rnd(), L=q<.5?1:q<.8?2:(q<.95||k<5)?3:4, v=Math.pow(bs,L); V[pos[i]/n|0][pos[i]%n]=v; if(v>m0)m0=v; }
      const r=pzBfs(V,D,n,bs); if(r.mx<=m0||r.d<1)continue; const sc=(r.d==D?1000:0)+r.d*10+Math.round(Math.log(r.mx/m0)/Math.log(bs)); if(!pick||sc>pick.sc)pick={sc,V,T:r.mx,min:r.d}; if(r.d==D)break; }
    if(!pick){ const V=[...Array(n)].map(()=>Array(n).fill(0)); V[0][0]=bs; V[0][n-1]=bs; V[n-1][0]=bs*bs; pick={V,T:bs*bs*bs,min:2}; }
    const vals=[]; pick.V.forEach((r,ri)=>r.forEach((v,ci)=>{ if(v)vals.push([ri,ci,v]); })); return pzCache[id]={vals,T:pick.T,min:pick.min}; };
  const newPuz=()=>{ clearEnd(); if(pending){clearTimeout(pending.to);pending=null;} tiles.forEach(t=>t.el.remove()); tiles=[]; score=0; over=false; hist=[]; undos=0; pzWon=false; pzHist=[]; const q=pzGen(pzN,N,cfg.base); q.vals.forEach(x=>make(x[0],x[1],x[2])); pzT=q.T; pzMin=q.min; pzLeft=q.min+2; pzUsed=0; paintSprint(); note('PUZZLE '+pzN+': make a '+pzT+' tile'); A.sfx('blip'); };
  const startPuz=k=>{ if(sprint||!pzOpen()||!pzCan(k))return; if(pending)settle(); if(over)return; closeHelp();
    kept={score,vals:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v]),hist,undos,chances,movedAny,goalDone}; sprint=true; puz=true; pzN=k; newPuz(); };
  // 50x: Take back in a puzzle (Z or the button at the top; also from a lost end card): the board, the moves used and the moves left of
  // before your last move come back, as often as you like. A solved puzzle is done: nothing is taken back there. Nothing is saved by it.
  const paintBk=()=>{ undoB.innerHTML=''; const ic=el('span',{display:'inline-block',width:'13px',height:'13px',verticalAlign:'-2px',marginRight:'4px'}); ic.innerHTML=UNDO_ART; const can=pzHist.length>0&&!pzWon; undoB.append(ic,document.createTextNode('Take back'+(TOUCH?'':' (Z)'))); undoB.style.opacity=can?1:.5; undoB.dataset.pzb=can?1:0; };
  const pzBack=()=>{ if(!puz||pzWon||!pzHist.length)return false; if(pending){ clearTimeout(pending.to); pending=null; } clearEnd(); const h=pzHist.pop(); tiles.forEach(t=>t.el.remove()); tiles=[]; h.cells.forEach(x=>make(x.r,x.c,x.v)); score=h.score; over=false; pzUsed=h.used; pzLeft=h.left; pzBk++; area.dataset.pzback=pzBk; paintSprint(); A.sfx('flip'); return true; };
  const endPuz=(won,stuck)=>{ over=true; pzWon=won; const st=won?(pzUsed<=pzMin?3:pzUsed==pzMin+1?2:1):0, k=rk(), old=pzArr()[pzN-1], nb=st>old;
    if(nb){ const r=REC[k]||(REC[k]={t:0}); if(r.pz===undefined||Array.isArray(r.pz)){ const a=Array.isArray(r.pz)?r.pz.slice():[]; while(a.length<PZN)a.push(0); a[pzN-1]=st; r.pz=a; saveRec(); } }
    paintSprint(); A.sfx(won?'win':'over'); spEndAt=Date.now();
    if(won&&!A.lowFx){ const t=tiles.filter(x=>!x.dead).sort((x,y)=>y.v-x.v)[0], cx=at(t.c)+CELL/2, cy=at(t.r)+CELL/2; for(let i=0;i<12;i++){ const an=i/12*6.283, d=CELL*(.7+Math.random()*.5), s2=el('div',{position:'absolute',left:(cx-4)+'px',top:(cy-4)+'px',width:'8px',height:'8px',borderRadius:i%2?'50%':'2px',background:i%2?C.gold:'#FBF7EE',border:'1.5px solid '+INK,zIndex:7,pointerEvents:'none',transition:'transform .7s cubic-bezier(.2,.7,.3,1), opacity .7s ease-in'});
        area.appendChild(s2); requestAnimationFrame(()=>{ s2.style.transform='translate('+Math.round(Math.cos(an)*d)+'px,'+Math.round(Math.sin(an)*d)+'px) rotate(140deg)'; s2.style.opacity=0; }); setTimeout(()=>s2.remove(),800); } }
    spEnd=el('div',{position:'absolute',left:'8px',right:'8px',bottom:'8px',background:'#FBF7EE',border:'3px solid '+INK,borderRadius:'14px',padding:'9px 8px 10px',zIndex:10,textAlign:'center',color:C.forest,boxShadow:'0 4px 0 rgba(0,0,0,.25)'}); spEnd.dataset.gp='pz-done'; spEnd.dataset.s=st; spEnd.dataset.won=won?1:0; spEnd.dataset.fresh=nb?1:0; spEnd.dataset.stuck=stuck?1:0;
    const hd=el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'3px',fontSize:'17px',fontWeight:700}); [1,2,3].forEach(i=>{ const ic=el('div',{width:'20px',height:'20px',flexShrink:0}); ic.innerHTML=STAR(st>=i); hd.appendChild(ic); }); hd.appendChild(el('span',{marginLeft:'6px'},won?(nb&&old?'A BETTER WAY':'PUZZLE '+pzN+' SOLVED'):stuck?'NO WAY LEFT':'OUT OF MOVES'));
    const all=won&&pzArr().every(x=>x>0);
    spEnd.append(hd, el('div',{fontSize:'13px',fontWeight:700,margin:'3px 0 7px'},won?'A '+pzT+' tile in '+pzUsed+(pzUsed==1?' move. ':' moves. ')+(st==3?'That is the fewest there is.':'The fewest is '+pzMin+'.')+(all?' All '+PZN+' are solved here: '+pzTot()+' of '+PZN*3+' stars.':''):(stuck?'No '+pzT+' tile can be made in the '+pzLeft+(pzLeft==1?' move':' moves')+' that '+(pzLeft==1?'is':'are')+' left.':'No '+pzT+' tile this time.')+' A puzzle starts the same every time: try another way.'));
    const mk=(t,gp,bgc,fg,fn)=>{ const x=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'5px 11px',margin:'0 3px',fontFamily:A.font,fontWeight:700,fontSize:'13px',cursor:'pointer',background:bgc,color:fg,whiteSpace:'nowrap'},t); x.dataset.gp=gp; x.onclick=e=>{ e.stopPropagation(); if(Date.now()-spEndAt<700)return; fn(); }; return x; };
    if(won&&pzN<PZN)spEnd.append(mk('Next puzzle','pz-next',C.gold,INK,()=>{ pzN++; newPuz(); }), mk('Try again','pz-again','#EDE9D8',INK,newPuz)); else { if(!won&&pzHist.length)spEnd.append(mk('Take back','pz-undo',C.gold,INK,pzBack)); spEnd.append(mk('Try again','pz-again',!won&&pzHist.length?'#EDE9D8':C.gold,INK,newPuz)); }
    spEnd.append(mk('Back to my board','pz-back',C.forest,'#fff',leaveSprint)); area.appendChild(spEnd); };
  // the Puzzles page of the card
  const pzPage=(card,ok)=>{ const A0=pzArr(), bd=cfg.size+' x '+cfg.size+', '+cfg.base+'s', open=pzOpen(), free=open&&!over&&!sprint;
    const line=(h,t)=>{ const d=el('div',{fontSize:'12.5px',lineHeight:1.3,margin:'0 0 5px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    const pic=el('div',{display:'flex',alignItems:'center',gap:'10px',margin:'0 0 7px',background:'#DDE3C4',border:'2px solid '+INK,borderRadius:'12px',padding:'6px 10px'}), ic=el('div',{width:'38px',height:'38px',flexShrink:0}); ic.innerHTML=sv(PUZ_ART); pic.dataset.gp='pz-pic';
    pic.append(ic,el('div',{fontSize:'13px',fontWeight:700,lineHeight:1.3},PZN+' puzzles on the '+bd+' board. No new tiles come in a puzzle: only your moves count.')); card.appendChild(pic);
    line('Goal.','Make the tile the puzzle asks for before the moves run out. A bigger tile counts too. A try that cannot make it any more ends at once.');
    line('Stars.','Three for the fewest moves there are, two for one move more, one for two more. A puzzle starts the same every time, so you can try it again and again.');
    line('Take back.',(TOUCH?'The Take back button at the top':'Z or the Take back button at the top')+' gives you your last move again, as often as you like, also after a try that did not work.');
    line('Fair.','No points and no tickets. The Hint shows a move that still works. Your own board waits for you.');
    const stt=el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 5px'},'Stars on this board: '+pzTot()+' of '+PZN*3+'. Solve a puzzle to open the next one.'); stt.dataset.gp='pz-status'; card.appendChild(stt);
    const grid=el('div',{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:'5px'}); grid.dataset.gp='pz-grid';
    for(let k=1;k<=PZN;k++){ const can=pzCan(k), go=free&&can, x=el('button',{border:(puz&&pzN==k?'2.5px':'1.5px')+' solid '+INK,borderRadius:'10px',padding:'3px 0 4px',fontFamily:A.font,fontWeight:700,fontSize:'14px',lineHeight:'17px',cursor:go?'pointer':'default',background:A0[k-1]?'#F6E3A1':can?'#FBF7EE':'#EDE9D8',color:INK,opacity:can?1:.55,display:'flex',flexDirection:'column',alignItems:'center',gap:'1px'});
      x.dataset.pz=k; x.dataset.s=A0[k-1]; x.dataset.can=can?1:0; x.dataset.go=go?1:0; if(go)x.dataset.live=1; x.appendChild(el('div',{},String(k)));
      const sr=el('div',{display:'flex',gap:'1px',height:'14px',alignItems:'center'}); if(can)[1,2,3].forEach(i=>{ const s1=el('div',{width:'13px',height:'13px'}); s1.innerHTML=STAR(A0[k-1]>=i); sr.appendChild(s1); }); else { const lk=el('div',{width:'14px',height:'14px'}); lk.innerHTML=sv(LOCK_ART); sr.appendChild(lk); }
      x.appendChild(sr); x.onclick=e=>{ e.stopPropagation(); if(go)startPuz(k); }; grid.appendChild(x); }
    card.appendChild(grid);
    const why=!open?'They open when you make a '+PZ_NEED+' tile or bigger on any board.':puz?'Puzzle '+pzN+' is on. Leave it with My board to pick another.':daily?'Leave the garden first.':dash?'End the dash first.':sprint?'End the sprint first.':over?'Start a new board first.':'';
    if(why){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,margin:'7px 0 0',color:'#8A4B2A'},why); lk.dataset.gp='pz-lock'; card.appendChild(lk); }
    const rw=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'8px 0 0'}); rw.append(ok); card.appendChild(rw); };
  // a side game score that passes a medal limit of this board for the first time says so at once (the medal itself still comes at the end)
  const paceOf=e=>{ const l=e.lim(cfg.size,cfg.base), sc=Math.floor(score); return sc>=l[2]?3:sc>=l[1]?2:sc>=l[0]?1:0; };
  const pace=e=>{ const tr=paceOf(e); if(tr<=paceT)return; paceT=tr; if(tr<=tierOn(e,cfg.size,cfg.base))return; area.dataset.pace=e.k+tr; note(MNM[tr].toUpperCase()+' SCORE ON THIS BOARD'); try{ A.tone(660,.08,'triangle',.05,.05); A.tone(880,.1,'triangle',.05,.15); }catch(x){} };
  let helpEl=null, helpPage=0;
  const closeHelp=()=>{ helpOpen=false; if(helpEl){helpEl.remove();helpEl=null;} };
  const ring=x=>{ if(!helpEl)return; helpEl.querySelectorAll('[data-live]').forEach(q=>{ q.style.outline=q===x?'3px solid #B23A2E':'none'; q.style.outlineOffset='2px'; q.dataset.ring=q===x?1:0; }); if(x){ try{x.focus();}catch(e){} } else { const fe=document.activeElement; if(fe&&helpEl.contains(fe)){ try{fe.blur();}catch(e){} } } };
  const openHelp=pg=>{ if(helpOpen)return; if(pending)settle(); helpOpen=true; helpPage=pg==1?1:pg==2?2:pg==3?3:pg==4?4:0;
    helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,40,30,.55)',zIndex:30,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'inherit'}); helpEl.dataset.gp='card';
    const card=el('div',{background:'#FBF7EE',border:'3px solid '+INK,borderRadius:'16px',padding:'10px 14px',width:'456px',maxHeight:'470px',overflowY:'auto',color:C.forest,boxSizing:'border-box',textAlign:'left'});
    card.onclick=e=>e.stopPropagation(); helpEl.onclick=closeHelp; helpEl.addEventListener('pointerdown',()=>{ kbd=false; ring(null); });
    const line=(h,t)=>{ const d=el('div',{fontSize:'12.5px',lineHeight:1.3,margin:'0 0 5px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    { const head=el('div',{display:'flex',alignItems:'center',justifyContent:'space-between',margin:'0 0 5px'}), tabs=el('div',{display:'flex',background:'rgba(1,86,64,.15)',borderRadius:'999px',padding:'2px',gap:'2px'});
      [['Rules',0],['Garden',1],['Dash',2],['Medals',3],['Puzzles',4]].forEach(([t,i])=>{ const on=helpPage==i, x=el('button',{border:'none',borderRadius:'999px',padding:'2px 8px',fontFamily:A.font,fontWeight:700,fontSize:'12px',lineHeight:'16px',cursor:'pointer',whiteSpace:'nowrap',background:on?C.forest:'transparent',color:on?'#fff':C.forest},t); x.dataset.tab=i; x.dataset.on=on?1:0; x.dataset.live=1; x.onclick=e=>{ e.stopPropagation(); if(helpPage==i)return; const kb=kbd; closeHelp(); openHelp(i); A.sfx('blip'); if(kb){ kbd=true; ring(helpEl.querySelector('[data-tab="'+i+'"]')); } }; tabs.appendChild(x); });
      head.append(el('div',{fontSize:'17px',fontWeight:700,lineHeight:'20px'},helpPage==4?'Pine Puzzles':helpPage==3?'Medals':helpPage==2?'Sundown Dash':helpPage?'Daily Garden':'How to play'),tabs); card.appendChild(head); }
    const ok=el('button',{border:'none',borderRadius:'999px',padding:'6px 22px',fontFamily:A.font,fontWeight:700,fontSize:'14px',cursor:'pointer',background:C.forest,color:'#fff'},'Got it'); ok.dataset.gp='ok'; ok.dataset.live=1; ok.onclick=closeHelp;
    if(helpPage==1){ const td=today(), r=REC[rk()]||{}, w=dayOpen()?dayWait():null, bd=cfg.size+' x '+cfg.size+', '+cfg.base+'s';
      const pic=el('div',{display:'flex',alignItems:'center',gap:'10px',margin:'0 0 7px',background:'#F6E3A1',border:'2px solid '+INK,borderRadius:'12px',padding:'6px 10px'}), ic=el('div',{width:'38px',height:'38px',flexShrink:0}); ic.innerHTML=sv(SUN_ART); pic.dataset.gp='dy-pic';
      pic.append(ic,el('div',{fontSize:'13px',fontWeight:700,lineHeight:1.3},'The garden of '+dayName(td)+' on the '+bd+' board. A new one comes every day.')); card.appendChild(pic);
      line('Same for everyone.','Everybody on this board today starts with the same tiles and gets the same luck. Only your moves differ.');
      line('No hurry.','No move limit: it ends when the board is full. If you leave, it waits for you until midnight.');
      line('Fair.','Same points per merge, no undo, no tickets, its own best scores. Your own board waits for you.');
      const stt=el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},w?'Today here: waiting for you at '+Math.floor(w.score)+' points after '+w.mv+' moves.':(r.dd===td?'Today here: your best is '+(r.dt||0)+'.':'Today here: not played yet.')+(r.dc?' Days played here: '+r.dc+'.':'')+(r.dd===td?(r.yd?' Last time ('+dayName(r.yd)+'): '+(r.yt||0)+'.':''):(r.dd?' Last time ('+dayName(r.dd)+'): '+(r.dt||0)+'.':''))); stt.dataset.gp='dy-status'; card.appendChild(stt);
      if(dayOpen()){ const q=strk(), sr=el('div',{display:'flex',alignItems:'center',gap:'6px',fontSize:'12.5px',fontWeight:700,margin:'0 0 4px'}), si=el('div',{width:'20px',height:'20px',flexShrink:0}); si.innerHTML=sv(BLOOM_ART); sr.dataset.gp='dy-streak'; sr.dataset.n=q.n;
        sr.append(si,el('span',{},q.n?'Day streak: '+q.n+(q.n==1?' day':' days')+(q.done?'':' (finish a garden today to keep it)')+'. Longest: '+q.b+'.':q.b?'Day streak: none right now. Longest: '+q.b+'.':'Day streak: finish a garden on days in a row, on any board.')); card.appendChild(sr); }
      card.appendChild(el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},'Best Seed Sprint / best Daily Garden on each board'));
      const grid=el('div',{display:'grid',gridTemplateColumns:'44px repeat(4,1fr)',gap:'4px',fontSize:'12px',fontWeight:700,textAlign:'center',alignItems:'center'});
      grid.appendChild(el('div')); [3,4,5,6].forEach(n=>grid.appendChild(el('div',{},n+' x '+n)));
      [2,3,4,5].forEach(bs=>{ grid.appendChild(el('div',{},bs+'s')); [3,4,5,6].forEach(n=>{ const q=REC[n+'x'+bs]||{}, here=(n==cfg.size&&bs==cfg.base);
        const c=el('div',{background:q.db?'#F6E3A1':'#EDE9D8',border:(here?'2.5px':'1.5px')+' solid '+INK,borderRadius:'8px',height:'21px',display:'flex',alignItems:'center',justifyContent:'center'},(q.sp||'-')+' / '+(q.db||'-')); c.dataset.drec=n+'x'+bs; grid.appendChild(c); }); });
      card.appendChild(grid);
      if(!dayOpen()){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,margin:'7px 0 0',color:'#8A4B2A'},'It opens when you make a '+DAY_NEED+' tile or bigger on any board.'); lk.dataset.gp='dy-lock'; card.appendChild(lk); }
      const can=dayOpen()&&!over&&!sprint, db=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'4px 16px',fontFamily:A.font,fontWeight:700,fontSize:'14px',cursor:can?'pointer':'default',background:can?C.gold:'#EDE9D8',color:INK,opacity:can?1:.6},daily?'The garden is on':puz?'Leave the puzzle first':dash?'End the dash first':sprint?'End the sprint first':!dayOpen()?'Daily Garden: locked':over?'Start a new board first':w?"Go on with today's garden":"Play today's garden"); db.dataset.gp='dy-start'; db.dataset.can=can?1:0; if(can)db.dataset.live=1; db.onclick=()=>{ if(can)startDaily(); };
      const rw=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'8px 0 0'}); rw.append(ok,db); card.appendChild(rw);
      helpEl.appendChild(card); b.appendChild(helpEl); return; }
    if(helpPage==2){ const r=REC[rk()]||{}, bd=cfg.size+' x '+cfg.size+', '+cfg.base+'s';
      const pic=el('div',{display:'flex',alignItems:'center',gap:'10px',margin:'0 0 7px',background:'#F3D2B0',border:'2px solid '+INK,borderRadius:'12px',padding:'6px 10px'}), ic=el('div',{width:'38px',height:'38px',flexShrink:0}); ic.innerHTML=sv(DUSK_ART); pic.dataset.gp='ds-pic';
      pic.append(ic,el('div',{fontSize:'13px',fontWeight:700,lineHeight:1.3},DASH_S+' seconds on the '+bd+' board before the sun goes down. How many points can you grow?')); card.appendChild(pic);
      line('The clock.','It starts with your first move and stands still while this card is open. The sun at the left sinks with it.');
      line('The end.','When the sun is down, or sooner if the board is full.');
      line('Fair.','Same points per merge, no undo, no tickets, its own best scores. Your own board waits for you.');
      const stt=el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},(r.tb?'Your best here: '+r.tb+'.':'Not played here yet.')+(r.tn?' Dashes finished here: '+r.tn+'.':'')); stt.dataset.gp='ds-status'; card.appendChild(stt);
      card.appendChild(el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},'Best Sundown Dash on each board'));
      const grid=el('div',{display:'grid',gridTemplateColumns:'44px repeat(4,1fr)',gap:'4px',fontSize:'12px',fontWeight:700,textAlign:'center',alignItems:'center'});
      grid.appendChild(el('div')); [3,4,5,6].forEach(n=>grid.appendChild(el('div',{},n+' x '+n)));
      [2,3,4,5].forEach(bs=>{ grid.appendChild(el('div',{},bs+'s')); [3,4,5,6].forEach(n=>{ const q=REC[n+'x'+bs]||{}, here=(n==cfg.size&&bs==cfg.base);
        const c=el('div',{background:q.tb?'#F3D2B0':'#EDE9D8',border:(here?'2.5px':'1.5px')+' solid '+INK,borderRadius:'8px',height:'24px',display:'flex',alignItems:'center',justifyContent:'center'},String(q.tb||'-')); c.dataset.trec=n+'x'+bs; grid.appendChild(c); }); });
      card.appendChild(grid);
      if(!dashOpen()){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,margin:'7px 0 0',color:'#8A4B2A'},'It opens when you make a '+DASH_NEED+' tile or bigger on any board.'); lk.dataset.gp='ds-lock'; card.appendChild(lk); }
      const can=dashOpen()&&!over&&!sprint, db=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'4px 16px',fontFamily:A.font,fontWeight:700,fontSize:'14px',cursor:can?'pointer':'default',background:can?C.gold:'#EDE9D8',color:INK,opacity:can?1:.6},dash?'The dash is on':puz?'Leave the puzzle first':daily?'Leave the garden first':sprint?'End the sprint first':!dashOpen()?'Sundown Dash: locked':over?'Start a new board first':'Start a Sundown Dash'); db.dataset.gp='ds-start'; db.dataset.can=can?1:0; if(can)db.dataset.live=1; db.onclick=()=>{ if(can)startDash(); };
      const rw=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'8px 0 0'}); rw.append(ok,db); card.appendChild(rw);
      helpEl.appendChild(card); b.appendChild(helpEl); return; }
    if(helpPage==3){ const M=medT(), pts=M.reduce((a,x)=>a+x,0), bd=cfg.size+' x '+cfg.size+', '+cfg.base+'s';
      const pic=el('div',{display:'flex',alignItems:'center',gap:'10px',margin:'0 0 6px',background:'#F6E3A1',border:'2px solid '+INK,borderRadius:'12px',padding:'5px 10px'}), ic=el('div',{width:'34px',height:'34px',flexShrink:0}); ic.innerHTML=MEDAL(3); pic.dataset.gp='md-pic';
      pic.append(ic,el('div',{fontSize:'12.5px',fontWeight:700,lineHeight:1.3},'Bronze, silver and gold in five places. They come from your records on this device, so what you did before counts. No points, no tickets.')); card.appendChild(pic);
      MED.forEach((e,i)=>{ const m=M[i], l=e.lim(cfg.size,cfg.base), v=e.val(cfg.size,cfg.base), row=el('div',{display:'flex',alignItems:'center',gap:'8px',background:'#EDE9D8',border:'1.5px solid '+INK,borderRadius:'10px',padding:'3px 8px',margin:'0 0 3px'}), mi=el('div',{width:'28px',height:'28px',flexShrink:0}), tx=el('div',{fontSize:'12px',lineHeight:1.3,minWidth:0});
        mi.innerHTML=MEDAL(m); row.dataset.md=e.k; row.dataset.m=m; row.dataset.v=v; row.dataset.lim=l.join(',');
        const h=el('div',{}); h.append(el('b',{},e.n+': '+(m?MNM[m]+' medal':'no medal yet')),document.createTextNode(' for '+e.d+'.'));
        tx.append(h,el('div',{},e.one?'Days in a row: '+l.join(' / ')+'. Your longest: '+(v||'-')+'.':'On the '+bd+' board: '+l.join(' / ')+'. Your best here: '+(v||'-')+'.')); row.append(mi,tx); card.appendChild(row); });
      const lookRow=(id,need,art,nm,say,g1,g2)=>{ const can=pts>=need, on=lookOn()==id, pr=el('div',{display:'flex',alignItems:'center',gap:'8px',fontSize:'12.5px',fontWeight:700,margin:id==1?'5px 0 0':'2px 0 0'}), mo=el('div',{width:'24px',height:'24px',flexShrink:0}); mo.innerHTML=sv(art); pr.dataset.gp=g1; pr.dataset.n=pts;
        const tb=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'3px 12px',fontFamily:A.font,fontWeight:700,fontSize:'12.5px',cursor:can?'pointer':'default',background:can?(on?C.forest:C.gold):'#EDE9D8',color:can&&on?'#fff':INK,opacity:can?1:.6,whiteSpace:'nowrap',marginLeft:'auto'},can?(on?nm+': on':nm+': off'):nm+': '+need+' medal points'); tb.dataset.gp=g2; tb.dataset.can=can?1:0; tb.dataset.on=on?1:0; if(can)tb.dataset.live=1;
        tb.onclick=e=>{ e.stopPropagation(); if(!can)return; cfg.th=on?0:id; saveCfg(); paintSprint(); const kb=kbd; closeHelp(); openHelp(3); A.sfx('blip'); if(kb){ kbd=true; ring(helpEl.querySelector('[data-gp="'+g2+'"]')); } };
        pr.append(mo,el('span',{},say),tb); card.appendChild(pr); };
      lookRow(1,TH_NEED,MOON_ART,'Moonlit bed','Medal points: '+pts+' of '+MED.length*3+'. A night look for your own board.','md-pts','md-theme');
      lookRow(2,TH2_NEED,LEAF_ART,'Autumn bed','An autumn look, one look at a time.','md-pts2','md-theme2');   /* 50x */
      const rw=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'6px 0 0'}); rw.append(ok); card.appendChild(rw);
      helpEl.appendChild(card); b.appendChild(helpEl); return; }
    if(helpPage==4){ pzPage(card,ok); helpEl.appendChild(card); b.appendChild(helpEl); return; }
    line('Move.',(TOUCH?'Swipe the board, or use the arrow keys, W A S D or I J K L.':'Arrow keys, W A S D, I J K L, or drag the board with the mouse.')+' Tiles slide as far as they can.'+(U2('undo')&&!TOUCH?' Z takes a move back.':''));
    line('Merge.','Two tiles with the same number that bump together become one tile, '+cfg.base+' times as big. Each merge scores a tenth of the new tile.');
    line('Goal.','Make the goal tile shown at the top right, then keep going. The game ends when the board is full and nothing can merge.');
    line('Boards.','SIZE and BASE start a new board (small is harder). MOVE only changes how fast the tiles slide.');
    line('Growing.','The picture on a tile grows from a seed into a golden pine.');
    { const r=REC[rk()]; line('Seed Sprint.',SPN+' moves, as many points as you can. Own best score, no tickets. Your board waits for you.'+(r&&r.sp?' Your best here: '+r.sp+'.':'')+(spOpen()?'':' It opens when you make a 64 tile or bigger.')); }
    card.appendChild(el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},'Your best tile on each board (golden pine = goal reached)'));
    const grid=el('div',{display:'grid',gridTemplateColumns:'44px repeat(4,1fr)',gap:'4px',fontSize:'12px',fontWeight:700,textAlign:'center',alignItems:'center'});
    grid.appendChild(el('div')); [3,4,5,6].forEach(n=>grid.appendChild(el('div',{},n+' x '+n)));
    [2,3,4,5].forEach(bs=>{ grid.appendChild(el('div',{},bs+'s')); [3,4,5,6].forEach(n=>{ const r=REC[n+'x'+bs], here=(n==cfg.size&&bs==cfg.base);
      const c=el('div',{background:r&&r.g?'#F6E3A1':'#EDE9D8',border:(here?'2.5px':'1.5px')+' solid '+INK,borderRadius:'8px',height:'22px',display:'flex',alignItems:'center',justifyContent:'center',gap:'3px'}); c.dataset.rec=n+'x'+bs;
      if(r&&r.g){ const ic=el('div',{width:'16px',height:'16px'}); ic.innerHTML=GROW(6); c.appendChild(ic); } c.appendChild(el('span',{},r&&r.t?String(r.t):'-')); grid.appendChild(c); }); });
    card.appendChild(grid);
    { const can=spOpen()&&!over&&!sprint, sb=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'4px 16px',fontFamily:A.font,fontWeight:700,fontSize:'14px',cursor:can?'pointer':'default',background:can?C.gold:'#EDE9D8',color:INK,opacity:can?1:.6},puz?'Leave the puzzle first':daily?'Leave the garden first':dash?'End the dash first':sprint?'Sprint is on':!spOpen()?'Sprint: locked':over?'Sprint: start a new board first':'Start a Seed Sprint'); sb.dataset.gp='sp-start'; sb.dataset.can=can?1:0; if(can)sb.dataset.live=1; sb.onclick=()=>{ if(can)startSprint(); };
      const rw=el('div',{display:'flex',justifyContent:'center',alignItems:'center',gap:'10px',margin:'8px 0 0'}); rw.append(ok,sb); card.appendChild(rw); }
    helpEl.appendChild(card); b.appendChild(helpEl); };
  const lvl=v=>Math.round(Math.log(v)/Math.log(cfg.base));
  const look=t=>{const L=lvl(t.v),digits=String(t.v).length;t.num.textContent=t.v;t.inner.style.background=PAL[Math.min(L-1,PAL.length-1)];t.inner.style.color=L>=5?'#fff':C.forest;
    t.inner.style.fontSize=Math.round(Math.min(CELL*.42,CELL*(digits>=4?1.4:1.55)/Math.max(digits,2)))+'px';
    const st=stageOf(t.v); if(t.st!==st){ t.st=st; if(!t.badge){ t.badge=el('div',{position:'absolute',right:'4%',bottom:'3%',width:'27%',height:'27%',pointerEvents:'none'}); t.badge.dataset.gp='badge'; t.inner.appendChild(t.badge); } t.badge.dataset.stage=st; t.badge.innerHTML=GROW(st); } };
  const dur=()=>cfg.mode=='crawl'?1100:cfg.mode=='glide'?320:cfg.mode=='smooth'?150:55;
  const place=(t,d)=>{t.el.style.transition=d?`transform ${d}ms ${cfg.mode=='glide'||cfg.mode=='crawl'?'cubic-bezier(.45,0,.25,1)':'cubic-bezier(.25,.8,.35,1)'}`:'none';t.el.style.transform=`translate(${at(t.c)}px,${at(t.r)}px)`;};
  const bump=(t,from)=>{t.inner.style.transition='none';t.inner.style.transform=`scale(${from})`;void t.inner.offsetWidth;t.inner.style.transition=`transform ${cfg.mode=='fast'?90:cfg.mode=='crawl'?420:cfg.mode=='glide'?240:160}ms cubic-bezier(.3,1.6,.5,1)`;t.inner.style.transform='scale(1)';};
  const make=(r,c,v)=>{const e=el('div',{position:'absolute',left:0,top:0,width:CELL+'px',height:CELL+'px',zIndex:2});
    const inner=el('div',{position:'relative',width:'100%',height:'100%',borderRadius:N>=5?'8px':'10px',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,boxShadow:'0 3px 0 rgba(34,30,31,.3), inset 0 0 0 2px #221E1F, inset 0 '+(N>=5?5:6)+'px 0 0 rgba(255,255,255,.3)'});   /* 42v: an ink edge and a light band, like a painted block */
    e.appendChild(inner);area.appendChild(e);const t={r,c,v,el:e,inner};inner.appendChild(t.num=el('span'));look(t);place(t,0);bump(t,.2);tiles.push(t);return t;};
  const cellAt=(r,c)=>tiles.find(t=>!t.dead&&t.r==r&&t.c==c);
  const spawn=()=>{const e=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!cellAt(r,c))e.push([r,c]);if(e.length){const R=daily?drnd:Math.random, x=e[R()*e.length|0], small=R()<(daily?.9:A.D(.97,.9,.72));make(x[0],x[1],small?cfg.base:cfg.base*cfg.base);}};
  const canMove=()=>{ const n=2; const v=(r,c)=>{const t=cellAt(r,c);return t?t.v:0;};
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){ if(!v(r,c))return true;
      for(const[dr,dc]of[[0,1],[1,0]]){let ok=true;for(let k=1;k<n;k++){const rr=r+dr*k,cc=c+dc*k;if(rr>=N||cc>=N||v(rr,cc)!=v(r,c)){ok=false;break;}}if(ok)return true;} } return false; };
  const settle=()=>{ if(!pending)return; clearTimeout(pending.to); const {merged}=pending; pending=null;
    tiles.filter(t=>t.dead).forEach(t=>t.el.remove()); tiles=tiles.filter(t=>!t.dead);
    merged.forEach(t=>{t.v*=cfg.base;look(t);bump(t,1.22);t.el.style.zIndex=2;});
    if(merged.length){ const mL=Math.max(...merged.map(t=>lvl(t.v))); mergeSound(mL); merged.forEach(popUp); chain(merged.length); if(!sprint){ leafFall(merged[0]); api.stat&&api.stat('tileLvl',mL); noteBest(Math.max(...merged.map(t=>t.v))); const gt=merged.find(t=>t.v>=goalV); if(gt&&!goalDone){ goalDone=true; goalParty(gt); } } else if(daily){ const gt=merged.find(t=>t.v>=goalV); if(gt&&!dGoal){ dGoal=true; goalParty(gt); } } }
    if(!puz)spawn(); if(sprint){ if(puz){ paintSprint(); const won=tiles.some(t=>!t.dead&&t.v>=pzT); let stuck=false; if(!won&&pzLeft>0&&canMove()){ const V=[...Array(N)].map((_,r)=>[...Array(N)].map((_,c)=>{const t=cellAt(r,c);return t?t.v:0;})), q=pzBfs(V,pzLeft,N,cfg.base,pzT); stuck=q.mx<pzT&&!q.cap; }   /* a try that cannot make the tile any more ends at once, so no moves have to be used up */
      if(won||stuck||pzLeft<=0||!canMove())endPuz(won,stuck); return; } if(daily){ saveDay(); paintSprint(); pace(MED[2]); if(!canMove())endDaily(); return; } paintSprint(); if(dash){ pace(MED[3]); if(!canMove())endDash(); return; } pace(MED[1]); if(spLeft<=0||!canMove())endSprint(); return; } api.score(score);
    if(!canMove()&&A.learnOn()&&chances>0){ chances--; over=true; A.quiz(b,'STUCK! ANSWER TO CLEAR YOUR TWO SMALLEST TILES',ok=>{ try{api.edu&&api.edu(ok);}catch(e){} if(ok){ tiles.filter(t=>!t.dead).sort((a,c)=>a.v-c.v).slice(0,2).forEach(t=>{t.dead=true;t.el.remove();}); tiles=tiles.filter(t=>!t.dead); over=false; } else { A.sfx('over'); api.over(score); setTimeout(()=>splash(b,'NO MOVES LEFT','Score '+score,'New board',reset),300); } }); return; }
    if(!canMove()&&undos>0&&hist.length&&!A.learnOn()){ over=true; A.ui.choice(b,'STUCK!','Spend an undo? You have '+undos+' left.',[['Undo',()=>undo()],['End game',()=>{ over=false; endNow(); }]]); return; }
    endNow(); };
  const endNow=()=>{
    if(!canMove()){over=true;A.sfx('over');if(tiles.some(t=>!t.dead&&t.v>=2048))api.perfect&&api.perfect();api.over(score);setTimeout(()=>splash(b,'NO MOVES LEFT','Score '+Math.floor(score)+' · best tile '+Math.max(...tiles.map(t=>t.v)),'New board',reset),400);} };
  const move=d=>{ if(over||helpOpen)return; if(pending&&(cfg.mode=='glide'||cfg.mode=='crawl'))return; settle(); const snapB=tiles.filter(t=>!t.dead).map(t=>({r:t.r,c:t.c,v:t.v})), scB=score;
    const n=2, D=dur(); let moved=false; const merged=[];
    for(let k=0;k<N;k++){ let line=[...Array(N)].map((_,j)=>d=='L'||d=='R'?[k,j]:[j,k]); if(d=='R'||d=='D')line.reverse();
      const list=line.map(([r,c])=>cellAt(r,c)).filter(Boolean); let t=0,i=0;
      while(i<list.length){ const run=list.slice(i,i+n);
        const [nr,nc]=line[t];
        if(run.length==n&&run.every(x=>x.v==run[0].v)){ run.forEach((x,j)=>{ if(x.r!=nr||x.c!=nc)moved=true; x.r=nr;x.c=nc; if(j){x.dead=true;x.el.style.zIndex=1;} });
          run[0].el.style.zIndex=3; merged.push(run[0]); score=Math.min(2e6, score+run[0].v*cfg.base/10); moved=true; i+=n; }
        else { const x=list[i]; if(x.r!=nr||x.c!=nc)moved=true; x.r=nr;x.c=nc; i++; }
        t++; } }
    if(!moved){ nudge(d); return; } if(sprint){ if(puz){ pzHist.push({cells:snapB,score:scB,used:pzUsed,left:pzLeft}); pzUsed++; pzLeft--; } else if(daily)dMoves++; else if(dash){ dashMv++; if(!tRun){ tRun=true; tLast=Date.now(); } } else spLeft--; paintSprint(); } else { movedAny=true; badRS=null; hist.push({cells:snapB,score:scB}); if(hist.length>30)hist.shift(); paintUndo(); }
    tiles.forEach(t=>place(t,D)); A.sfx('blip');
    pending={merged,to:setTimeout(settle,D)}; };
  const simMove=(V,d,n0,b0)=>{ const n=2, N=n0||cfg.size, BB=b0||cfg.base; let gain=0, moved=false; const out=V.map(r=>r.slice());   /* 48n: n0, b0 = another board (the puzzles are made with it) */
    for(let k=0;k<N;k++){ let line=[...Array(N)].map((_,j)=>d=='L'||d=='R'?[k,j]:[j,k]); if(d=='R'||d=='D')line.reverse();
      const vals=line.map(([r,c])=>V[r][c]).filter(Boolean), res=[]; let i=0;
      while(i<vals.length){ const run=vals.slice(i,i+n); if(run.length==n&&run.every(x=>x==run[0])){res.push(run[0]*BB);gain+=run[0]*BB;i+=n;} else {res.push(vals[i]);i++;} }
      line.forEach(([r,c],j)=>{const v=res[j]||0; if(out[r][c]!=v)moved=true; out[r][c]=v;}); }
    return {out,gain,moved}; };
  const showArrow=d=>{ const a=el('div',{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',opacity:0,zIndex:6,pointerEvents:'none',transition:'opacity .25s'}); a.dataset.gp='arrow'; { const w=el('div',{width:'170px',height:'170px',transform:'rotate('+({U:0,R:90,D:180,L:270}[d])+'deg)'}); w.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 2.5l8 9h-5v10H9v-10H4z" fill="#F9BF01" stroke="#221E1F" stroke-width="1.6" stroke-linejoin="round"/></svg>'; a.appendChild(w); } area.appendChild(a); requestAnimationFrame(()=>a.style.opacity=.6); setTimeout(()=>a.style.opacity=0,900); setTimeout(()=>a.remove(),1300); };
  const hints=A.hinter(api,()=>{ if(over||pending)return false; const V=[...Array(N)].map((_,r)=>[...Array(N)].map((_,c)=>{const t=cellAt(r,c);return t?t.v:0;}));
    if(puz){ const s=pzBfs(V,pzLeft,N,cfg.base,pzT); if(s.mx<pzT||!s.f){ note('This try cannot make it any more'); return false; } showArrow(s.f); return; }   /* 48n: in a puzzle the Hint shows a move that still works */
    let best=null; for(const d of ['U','L','R','D']){ const m=simMove(V,d); if(!m.moved)continue; const flat=m.out.flat(), mx=Math.max(...flat);
      const corner=[m.out[0][0],m.out[0][N-1],m.out[N-1][0],m.out[N-1][N-1]].includes(mx)?mx:0; let look=0;
      for(const d2 of ['U','L','R','D']){const m2=simMove(m.out,d2); if(m2.moved) look=Math.max(look,m2.gain*.5+m2.out.flat().filter(v=>!v).length*4);}
      const sc=m.gain+flat.filter(v=>!v).length*8+corner*.5+look; if(!best||sc>best.sc)best={d,sc}; }
    if(!best)return false; showArrow(best.d); }, A.D(8,5,2));
  const reset=()=>{ if(pending){clearTimeout(pending.to);pending=null;} tiles.forEach(t=>t.el.remove()); tiles=[]; score=0; over=false; movedAny=false; chances=3; hist=[]; undos=U2('undo'); paintUndo();
    [...area.children].forEach(x=>x.remove());
    N=cfg.size; P=N>=5?7:10; G=N>=5?7:10; CELL=(S-2*P-(N-1)*G)/N; at=i=>P+i*(CELL+G);
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)area.appendChild(el('div',{position:'absolute',left:at(c)+'px',top:at(r)+'px',width:CELL+'px',height:CELL+'px',borderRadius:N>=5?'8px':'10px',background:'rgba(251,247,238,.42)',boxShadow:'inset 0 0 0 1.5px rgba(34,30,31,.28)'}));
    { let gv=cfg.base; while(gv<2000)gv*=cfg.base; goalV=gv; goalDone=false; goal.textContent=goalTxt(); paintBest(); best0=(REC[rk()]&&REC[rk()].t)||0; }
    spawn(); spawn(); if(N>=5)spawn(); api.score(0); hints.reset(); };
  const kmap={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D',j:'L',l:'R',i:'U',k:'D',a:'L',d:'R',w:'U',s:'D'};
  const kd=e=>{ if(helpOpen){ const fe=document.activeElement; if((e.key=='Enter'||e.key==' ')&&fe&&fe.dataset&&fe.dataset.live&&helpEl&&helpEl.contains(fe))return; if(e.key=='Tab'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const Ls=[...helpEl.querySelectorAll('[data-live]')]; if(!Ls.length)return; let i=Ls.indexOf(fe); i=i<0?(e.shiftKey?Ls.length-1:0):(i+(e.shiftKey?-1:1)+Ls.length)%Ls.length; kbd=true; ring(Ls[i]); return; }
    if(e.key=='Escape'||e.key=='Enter'||((e.key=='h'||e.key=='H')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat)){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if(kmap[e.key.length==1?e.key.toLowerCase():e.key]){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } return; }
    if((e.key=='h'||e.key=='H')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){ if(e.repeat||(over&&!sprint))return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); openHelp(puz?4:daily?1:dash?2:0); kbd=true; ring(helpEl&&helpEl.querySelector('[data-gp=ok]')); return; }   /* 44w: H is read inside this game only; not over a Learning question or the end screen */
    if(sprint&&over){ if(puz&&!pzWon&&(e.key=='z'||e.key=='Z')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)pzBack(); return; } if(e.key=='Enter'||e.key=='Escape'){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(e.repeat||Date.now()-spEndAt<700)return; if(e.key=='Enter'){ if(puz){ if(pzWon&&pzN<PZN)pzN++; newPuz(); } else if(daily)newDaily(true); else if(dash)newDash(); else newSprint(); } else leaveSprint(); } return; }
    if(e.metaKey||e.ctrlKey||e.altKey)return; if(e.key=='z'||e.key=='Z'){ if(puz){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)pzBack(); return; } if(sprint||over||!U2('undo'))return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat)undo(); return; }   /* 46j: Z is read inside this game only, with the Undo upgrade */
    const d=kmap[e.key.length==1?e.key.toLowerCase():e.key]; if(!d)return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat||(cfg.mode!='glide'&&cfg.mode!='crawl'))move(d); };
  window.addEventListener('keydown',kd,true);
  const TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const row3=el('div',{position:'absolute',bottom:'2px',left:'16px',right:'16px',height:'22px',display:'flex',justifyContent:'space-between',alignItems:'center',gap:'6px'});
  const hint=el('div',{flex:'1',textAlign:'center',fontSize:'11px',fontWeight:700,color:C.forest,letterSpacing:'.08em',whiteSpace:'nowrap'},TOUCH?'SWIPE OR ARROW KEYS':'ARROW KEYS, W A S D OR I J K L');
  const helpB=el('button',{border:'none',borderRadius:'999px',padding:'3px 10px',fontFamily:A.font,fontWeight:700,fontSize:'11px',cursor:'pointer',background:C.forest,color:'#fff',whiteSpace:'nowrap',flexShrink:0},TOUCH?'How to play':'How to play (H)');   /* 44w: H opens and closes the card on a computer */
  helpB.dataset.gp='help'; helpB.onclick=e=>{e.stopPropagation();helpB.blur();openHelp(0);};
  const HINT_TXT=hint.textContent;
  const endB=el('button',{border:'none',borderRadius:'999px',padding:'3px 10px',fontFamily:A.font,fontWeight:700,fontSize:'11px',cursor:'pointer',background:'#A8683A',color:'#fff',whiteSpace:'nowrap',flexShrink:0,display:'none'},'End sprint'); endB.dataset.gp='sp-end';
  endB.onclick=e=>{ e.stopPropagation(); endB.blur(); if(!sprint)return; if(daily||puz){ leaveSprint(); return; } if(dash){ if(over||!tRun||sure('end','Tap again to end the dash'))leaveSprint(); return; } if(over||spLeft>=SPN||sure('end','Tap again to end the sprint'))leaveSprint(); };
  bestL.style.minWidth='96px'; row3.append(bestL,hint,endB,helpB); b.appendChild(row3);
  let badRS=null;   /* 42v: a saved board that cannot be played is never used and never thrown away: it is handed back until a new board has a move */
  api.snap&&api.snap(()=>{ if(sprint)return kept&&kept.movedAny?{size:N,base:cfg.base,score:kept.score,vals:kept.vals}:(badRS||null); if(!movedAny)return badRS||null; if(over)return null; if(pending)settle(); return over?null:{size:N,base:cfg.base,score,vals:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v])}; });
  const RS=api.resume;
  if(RS&&!okBoard(RS)){ badRS=RS; try{console.warn('2048: the saved board cannot be read; it is kept as it is');}catch(e){} reset(); }
  else if(RS&&RS.vals){ cfg.size=RS.size; cfg.base=RS.base; segs.forEach(p=>p()); reset(); tiles.forEach(t=>t.el.remove()); tiles=[]; RS.vals.forEach(([r,c,v])=>make(r,c,v)); score=RS.score; api.score(score); movedAny=true; goalDone=tiles.some(t=>t.v>=goalV); if(tiles.length)noteBest(Math.max(...tiles.map(t=>t.v))); }
  else reset();
  paintSprint();
  A._dbg=A._dbg||{}; A._dbg.g2048=()=>({size:N,base:cfg.base,score,over,goalV,goalDone,helpOpen,rec:REC,recKey:rk(),sprint,spLeft,spOpen:spOpen(),movedAny,daily,dGoal,dMoves,dSeed,dDate,dayBad,dayOpen:dayOpen(),helpPage,today:today(),badRS:!!badRS,nudges:+area.dataset.nudge||0,dash,tLeft,tRun,dashMv,dashOpen:dashOpen(),chains:+area.dataset.chains||0,newBest:+area.dataset.newbest||0,streak:strk(),kbd,puz,pzN,pzT,pzMin,pzLeft,pzUsed,pzWon,pzOpen:pzOpen(),pzStars:pzArr(),pzTot:pzTot(),PZN,PZ_NEED,paceT,pzGen:(k,n,bs)=>pzGen(k,n,bs),startPuz:k=>startPuz(k),medals:medT(),pts:mPts(),theme:themeOn(),th:cfg.th,look:lookOn(),TH2_NEED,pzHist:pzHist.length,pzBk,pzBack:()=>pzBack(),leaves:+area.dataset.leaves||0,lims:MED.map(e=>e.lim(cfg.size,cfg.base)),undo:()=>undo(),startDash:()=>startDash(),setT:n=>{ tLeft=n; paintSprint(); },setDay:t=>{ dayFake=t; },startDaily:()=>startDaily(),help:pg=>{ closeHelp(); openHelp(pg); },setLeft:n=>{ spLeft=n; paintSprint(); },move:d=>move(d),tiles:tiles.filter(t=>!t.dead).map(t=>[t.r,t.c,t.v,t.st]),
    set:vals=>{ if(pending)settle(); tiles.forEach(t=>t.el.remove()); tiles=[]; vals.forEach(([r,c,v])=>make(r,c,v)); over=false; movedAny=true; }});
  return ()=>{window.removeEventListener('keydown',kd,true); window.removeEventListener('pointerup',dragUp,true); window.removeEventListener('pointercancel',dragUp,true); if(pending)clearTimeout(pending.to); clearInterval(dashIv); if(A._dbg)delete A._dbg.g2048;};
}});

// ---------- Connect 4 ----------
(()=>{ if(document.getElementById('wl-c4-fx'))return; const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Creepster&family=Cinzel+Decorative:wght@900&display=swap'; document.head.appendChild(l);
  const s=document.createElement('style'); s.id='wl-c4-fx'; s.textContent='@keyframes wlDrip{0%{height:0}100%{height:var(--h)}}@keyframes wlSlam{0%{transform:scale(2.2) rotate(-4deg);opacity:0}60%{transform:scale(.95);opacity:1}100%{transform:none;opacity:1}}@keyframes wlBub{0%{transform:translateY(6px);opacity:0}100%{transform:none;opacity:1}}'; document.head.appendChild(s); })();
const C4AI={easy:{name:'Easy',d:0,n:40},normal:{name:'Normal',d:3,n:2},hard:{name:'Hard',d:6,n:0,t:700},
  littletimmy:{name:'Little Timmy',d:4,n:6,col:'#64CDF5',ini:'LT'},jimmy:{name:'Jimmy',d:7,n:0,t:800,col:'#F9BF01',ini:'J'},
  timmy:{name:'Timmy',d:8,n:0,t:1000,col:'#B3001B',ini:'T'},baubau:{name:'Lord Emperor Bau Bau',d:24,n:0,t:2000,col:'#5B2A86',ini:'♛'},thetimmy:{name:'THE TIMMY',d:30,n:0,t:3200,col:'#121313',ini:'TT'}};
const C4LINES={
  thetimmy:{start:["I am not Timmy. I am THE TIMMY.","This lawn? This lawn is the whole world.","Every column. Every row. Mine."],
    move:["Inevitable.","THE TIMMY does not miss.","Already calculated.","You're playing checkers. I'm playing Connect.","Off. My. Lawn."],
    threat:["It's over. You just don't know it yet.","Feel that? That's the lawn closing in."],win:["THE TIMMY HAS SPOKEN."],lose:["...Rematch. Now."]},
  littletimmy:{start:["Hi! I'm Little Timmy! I'm five and a half!","My big brother Timmy taught me this!","I'm gonna win and get a juice box!"],
    move:["Is it my turn? It's my turn!","I like the pink ones.","Wheee!","Mommy says I'm a genius.","Plop!"],threat:["Ooh ooh ooh, I see something!"],
    win:["I WON! I'm telling Timmy!","Yay! Juice box time!"],lose:["Waaah! Rematch!","That's not fair, you're bigger!"]},
  jimmy:{start:["Name's Jimmy. Timmy's my cousin. I'm the nice one.","Let's keep it friendly, pal."],
    move:["Hmm, interesting.","Nice try, pal.","I've got a plan. Probably.","Jimmy's on it.","Ooh, spicy column."],threat:["Better watch that spot, buddy."],
    win:["Good game! ...For me.","Don't tell Timmy I went easy. I didn't."],lose:["Well played, champ.","Okay, okay. You got me."]},
  timmy:{start:["Yeah, it's dangerous to get out of my lawn.","You're on Timmy's turf now.","Step onto my lawn. I dare you."],
    move:["I've been playing this since before you were born.","Cute move.","Keep off the grass.","That column? Bold.","Timmy sees everything.","You hear that? That's my lawn growing."],
    threat:["Look at that. Look. At. That.","You're running out of lawn."],bow:["Y-yes, Your Majesty. Of course, Your Majesty.","Your Majesty can walk on my lawn any time."],win:["Get off my lawn."],lose:["...The sprinklers were on. Doesn't count.","Lucky. Real lucky."]},
  baubau:{start:["Kneel before Lord Emperor Bau Bau.","The Empire accepts your challenge, peasant.","Timmy? Timmy is my squire."],
    move:["Bau Bau has foreseen this.","Your columns belong to the Empire.","A futile gesture.","How quaint.","The throne is patient."],
    threat:["The prophecy unfolds.","Surrender is still an option."],win:["Bow."],lose:["...Impossible. Guards! GUARDS!","The Empire will remember this."]}};
// ---- 41l (Games Polish, lap 2): Leaf Puzzles (their own progress in wl-c4-rec `pz`; no score, no tickets, never the saved game), a Mushroom disc,
// a saved game that cannot be shown right now is handed back as it was, a save that fails the field check is never used and never thrown away ----
let c4Pz=-1, c4Keep=null, c4Pend=null, c4Bad=null;
// 43e (Games Polish, lap 3): two players on one device (no score, no tickets, never the saved game; its own tally in wl-c4-rec `tp`), Take back, a drawn backdrop, a third card page
let c4Two=[0,0,0], c4TwoN=0;
const C4TWO_DISC=5;
const C4PZ_NEED=2, C4PZ_DISC=6;
// 45e (Games Polish, lap 4): PINE PUZZLES, six boards won in 3 drops (same writing as C4PZ; exactly one first drop works whatever the rival answers, checked by dev-tests/gp-connect4-lap4.js). They open after C4PZ3_NEED Leaf Puzzles. Their own progress: `pz3` in wl-c4-rec. Index in c4Pz: C4PZ.length + i.
const C4PZ3=[['2/1121//211/12/2/2',3],['/2/221112/12/2/11/',3],['2/21/211/121/12//2',3],['2/1/21/12/1112/221/2',3],['2/21/1/12122/1112/221/',3],['11212/211/21/22/11/12/22',3]], C4PZ3_NEED=6;
// a board is seven columns, left to right, each written from the bottom up (1 = you, 2 = the rival); the number is the drops you get. Every board has exactly one first drop that works (checked by dev-tests/gp-connect4-lap2.js).
const C4PZ=[['///111/2/2/2',1],['/11/1/122/2/2/',1],['/1/21/121122/212/2/1',1],['/12//112122/22/211/1',1],
  ['2/2/2/11/11/2/',2],['/2//12/121//',2],['22///11/1//2',2],['/1/21/21/2/1/2',2],['//112/122//21/',2],['/12/2/21/112/2/1',2],['//22/1112/21/121/2',2],['1/2212/1121/2/2/11212/',2]];
// 46v (Games Polish, lap 5): MEDALS in five places, all read from records that already exist (nothing new is saved), a fourth card page (Medals), the Ribbon disc for C4RIB_NEED medal points,
// a hint in a puzzle after C4PZ_HINT tries that did not work (it shows the first drop; the count is for this visit only), the top line says who won
const C4RIB_NEED=6, C4PZ_HINT=3;
let c4Fail={};
// 49n (Games Polish, lap 6): PRACTICE, a fourth Mode (the same rival, no score, no tickets, no stat, no Learning question, never the saved game; its own tally `pr` in wl-c4-rec),
// Take back there lifts your last disc and the rival's answer, a drawn sign marks a hole where the rival would win with its next disc; a half-played 2 players or Practice round
// that is left by a tap on Mode, Board, Connect or Puzzles waits for this visit (`c4Side`) and comes back on its own board
let c4Side=null;
const c4Mount=(host,api,remount)=>{
  let V={size:'7x6',n:4}; try{Object.assign(V,JSON.parse(localStorage.getItem('wl-c4-var'))||{});}catch(e){}
  if(!/^(7x6|8x8|9x9|10x10)$/.test(V.size))V.size='7x6'; if(!(V.n>=1&&V.n<=6))V.n=4;
  if(!api._c4used){ c4Pz=-1; c4Keep=null; c4Pend=null; c4Bad=null; c4Two=[0,0,0]; c4TwoN=0; c4Fail={}; c4Side=null; }
  const PZALL=C4PZ.concat(C4PZ3), PZI=c4Pz, PZ=PZI>=0?PZALL[PZI]:null, PINE=!!PZ&&PZI>=C4PZ.length, PJ=PZI-C4PZ.length; if(PZ)V={size:'7x6',n:4};
  const [K,R]=V.size.split('x').map(Number), N=Math.min(V.n,R,K);
  const CS=Math.min(58,Math.floor(420/K),Math.floor(420/R)), DS=CS-10, W=K*CS, H=R*CS, L=(480-W)/2, TOP=104;
  const b = board(host, C.cream); b.style.height=(TOP+H+184)+'px';
  let raf, tos=[], live=true;
  const P1=C.lime, P2=C.pink, order=[...Array(K).keys()].sort((a,c)=>Math.abs(a-(K-1)/2)-Math.abs(c-(K-1)/2)), pinkId=C4AI[A.diff]?A.diff:'normal';
  let first=true, mode='play', limeId='hard'; try{ first=localStorage.getItem('wl-c4-first')!=='0'; mode=localStorage.getItem('wl-c4-mode')||'play'; limeId=localStorage.getItem('wl-c4-lime')||'hard'; if(!C4AI[limeId])limeId='hard'; }catch(e){}
  if(mode!='play'&&mode!='watch'&&mode!='two'&&mode!='prac')mode='play';
  if(PZ)mode='play';
  const store=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
  // ---- 39b (Games Polish, lap 1): drawn discs with a mark each, inked board on a wooden stand, landing preview, last-move ring, win rings, records, disc looks, How to play card ----
  const INK='#221E1F', TOUCH=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  const sv=x=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" style="display:block;overflow:visible" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+x+'</svg>';
  const MARK={leaf:'<path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14z" fill="#8FBF5A"/><path d="M5 19l8-8" fill="none"/>',
    acorn:'<path d="M7 11c0 6 2.5 9 5 10 2.5-1 5-4 5-10z" fill="#C98A4B"/><path d="M5.5 11c0-4 3-6 6.5-6s6.5 2 6.5 6z" fill="#8A5A2B"/><path d="M12 5V2.5" fill="none"/>',
    pine:'<path d="M10.5 21v-4h3v4z" fill="#A8683A"/><path d="M12 8l7 9H5z" fill="#2F7D55"/><path d="M12 2.5l5 7.5H7z" fill="#3F8F5F"/>',
    star:'<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z" fill="#F9BF01"/>',
    shroom:'<path d="M9.5 12.5v6.5c0 1.2 1 2 2.5 2s2.5-.8 2.5-2v-6.5z" fill="#FBF7EE"/><path d="M3 13c0-6 4-10 9-10s9 4 9 10z" fill="#C8553D"/><circle cx="8.6" cy="8.6" r="1.5" fill="#FBF7EE" stroke-width="1.2"/><circle cx="14.6" cy="9.4" r="1.3" fill="#FBF7EE" stroke-width="1.2"/>',
    clover:'<path d="M12 13q1 5 4.5 8" fill="none"/><circle cx="8" cy="8" r="4.2" fill="#6FA85A"/><circle cx="16" cy="8" r="4.2" fill="#6FA85A"/><circle cx="8" cy="15" r="4.2" fill="#6FA85A"/><circle cx="16" cy="15" r="4.2" fill="#6FA85A"/><circle cx="12" cy="11.5" r="1.6" fill="#F6E3A1" stroke-width="1.2"/>',
    ribbon:'<path d="M8 12.5L5.5 21.5l3.8-1.5 2.2 3 1.5-9.5z" fill="#C8553D"/><path d="M16 12.5l2.5 9-3.8-1.5-2.2 3-1.5-9.5z" fill="#C8553D"/><circle cx="12" cy="9" r="6.8" fill="#F9BF01"/><circle cx="12" cy="9" r="2.7" fill="#FBF7EE" stroke-width="1.4"/>',
    flower:'<circle cx="12" cy="6.5" r="3.4" fill="#FBF7EE"/><circle cx="17.2" cy="10.3" r="3.4" fill="#FBF7EE"/><circle cx="15.2" cy="16.5" r="3.4" fill="#FBF7EE"/><circle cx="8.8" cy="16.5" r="3.4" fill="#FBF7EE"/><circle cx="6.8" cy="10.3" r="3.4" fill="#FBF7EE"/><circle cx="12" cy="12" r="2.8" fill="#F9BF01"/>'};
  // 41l: rival faces for the speech bubble (cream features so they read on every head colour)
  const FACE=(()=>{ const CR='#FBF7EE', eye=(y,r,c)=>'<circle cx="8.3" cy="'+y+'" r="'+r+'" fill="'+(c||CR)+'" stroke="none"/><circle cx="15.7" cy="'+y+'" r="'+r+'" fill="'+(c||CR)+'" stroke="none"/>', ln=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+(c||CR)+'" stroke-width="'+(w||2)+'"/>';
    return {littletimmy:eye(11.5,2.3)+ln('M7.5 15.5q4.5 4.5 9 0')+ln('M12 3.5q1-4 4.5-2.5',INK,2.2),
      jimmy:eye(12.5,1.8)+ln('M8 16.5q4 3 8 0')+'<path d="M3.5 8.5q8.5-9 17 0z" fill="#A8683A"/><path d="M14 8.5h8" fill="none"/>',
      timmy:eye(12.5,1.8)+ln('M5.5 8l5 2.2M18.5 8l-5 2.2')+ln('M8.5 17h7'),
      baubau:ln('M6.5 12.5h3.6M13.9 12.5h3.6')+ln('M9 17q3 1.6 6 0')+'<path d="M5.5 7.5V1.5l3.2 3L12 .8l3.3 3.7 3.2-3v6z" fill="#F9BF01"/>',
      thetimmy:eye(12.5,1.9,'#F9BF01')+ln('M5 7.5l5.5 2.6M19 7.5l-5.5 2.6')+ln('M8 18q4-3.4 8 0')}; })();
  const LOOKS=[['leaf','Leaf',0],['acorn','Acorn',3],['pine','Pine',8],['star','Gold Star',15],['shroom','Mushroom',0,C4PZ_DISC],['clover','Clover',0,0,C4TWO_DISC],['ribbon','Ribbon',0,0,0,C4RIB_NEED]];
  // records on this device; a save that cannot be read is never written over
  let REC={w:0,w4:0,l:0,d:0,bs:0,fast:0,g:0,beat:{},look:'leaf'}, recBad=false;
  try{ const raw=localStorage.getItem('wl-c4-rec'); if(raw){ const o=JSON.parse(raw); if(o&&typeof o=='object'&&!Array.isArray(o))Object.assign(REC,o); else recBad=true; } }catch(e){ recBad=true; }
  if(!REC.beat||typeof REC.beat!='object')REC.beat={}; if(!REC.pz||typeof REC.pz!='object')REC.pz={}; if(!REC.pz3||typeof REC.pz3!='object'||Array.isArray(REC.pz3))REC.pz3={};
  const pracG=()=>(REC.pr&&typeof REC.pr=='object'&&REC.pr.g>0)?REC.pr.g:0;
  const twoG=()=>(REC.tp&&typeof REC.tp=='object'&&REC.tp.g>0)?REC.tp.g:0;
  const pzCount=()=>C4PZ.filter((x,i)=>REC.pz[i]).length, pzOpen=()=>(REC.w||0)>=C4PZ_NEED;
  const pz3Count=()=>C4PZ3.filter((x,i)=>REC.pz3[i]).length, pz3Open=()=>pzOpen()&&pzCount()>=C4PZ3_NEED, pzCan=i=>i<C4PZ.length?pzOpen():pz3Open();
  // 46v: the medals. Each row reads one record; `lo` = lower is better. A record file that cannot be read gives no medals (and is left alone).
  const MED=[{k:'w',n:'Winner',lab:'Rounds won against the rival',lim:[3,15,40],v:()=>REC.w,say:v=>v+(v==1?' win':' wins')},
    {k:'bs',n:'Streak Keeper',lab:'Most wins in a row',lim:[2,4,6],v:()=>REC.bs,say:v=>v+' in a row'},
    {k:'fast',n:'Quick Four',lab:'Fewest of your discs to win (7 x 6, Connect 4)',lim:[12,9,7],lo:1,v:()=>REC.fast,say:v=>v+' discs'},
    {k:'beat',n:'Rival Tamer',lab:'Different rivals beaten',lim:[2,4,6],v:()=>Object.keys(REC.beat).filter(k=>C4AI[k]&&REC.beat[k]>0).length,say:v=>v+' of '+Object.keys(C4AI).length},
    {k:'pz',n:'Puzzle Solver',lab:'Leaf and Pine Puzzles solved',lim:[4,12,18],v:()=>pzCount()+pz3Count(),say:v=>v+' of '+(C4PZ.length+C4PZ3.length)}];
  const medVal=e=>{ let v=0; try{ v=+e.v(); }catch(x){} return (v>0&&isFinite(v))?Math.floor(v):0; };
  const medLv=e=>{ if(recBad)return 0; const v=medVal(e); if(!v)return 0; let n=0; e.lim.forEach(x=>{ if(e.lo?v<=x:v>=x)n++; }); return n; };
  const medPts=()=>MED.reduce((s,e)=>s+medLv(e),0);
  const TIER=['','Bronze','Silver','Gold'], TCOL=['#EDE9D8','#C98A4B','#C9CED1','#F9BF01'];
  const medalSv=(t,got)=>sv('<path d="M7.5 2.5h9l-2.5 8h-4z" fill="'+(got?'#C8553D':'#EDE9D8')+'"/><circle cx="12" cy="15" r="6.5" fill="'+(got?TCOL[t]:'#EDE9D8')+'"/>'+(got?'<path d="M12 11.6l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#FBF7EE" stroke-width="1.1"/>':''));
  const saveRec=()=>{ if(recBad)return; try{localStorage.setItem('wl-c4-rec',JSON.stringify(REC));}catch(e){} };
  const lookOk=id=>{ const k=LOOKS.find(x=>x[0]==id); return !!k&&(REC.w4||0)>=k[2]&&(!k[3]||pzCount()>=k[3])&&(!k[4]||twoG()>=k[4])&&(!k[5]||medPts()>=k[5]); };
  const myLook=()=>lookOk(REC.look)?REC.look:'leaf';
  const markOf=p=>p==1?(mode!='watch'?myLook():'leaf'):'flower';
  const setMark=(d,p)=>{ const m=d.firstChild, k=markOf(p); if(m.dataset.mark!=k){ m.dataset.mark=k; m.innerHTML=sv(MARK[k]); } };
  const mkDisc=(p,x)=>{ const d=el('div',{position:'absolute',left:x+'px',top:'0px',width:DS+'px',height:DS+'px',borderRadius:'50%',background:p==1?P1:P2,border:'2.5px solid '+INK,boxSizing:'border-box',boxShadow:'inset 0 -4px 0 rgba(0,0,0,.15)'});
    const m=el('div',{position:'absolute',left:'22%',top:'19%',width:'56%',height:'56%',pointerEvents:'none'}); m.dataset.gp='mark'; d.appendChild(m); d.dataset.p=p; setMark(d,p); return d; };
  { // 43e: a drawn backdrop behind the stand (two hills, pines, a sun, clouds, a plank table); a picture only, it takes no presses
    const hh=H+74, gy=H+34, bgd=el('div',{position:'absolute',left:0,top:'52px',width:'480px',height:hh+'px',zIndex:0,pointerEvents:'none'}); bgd.dataset.gp='backdrop'; bgd.dataset.dusk=PINE?1:0;
    const pine=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-3 0v-9h6v9z" fill="#A8683A"/><path d="M0 -30l14 21h-28z" fill="#2F7D55"/><path d="M0 -44l10 17h-20z" fill="#3F8F5F"/></g>';
    const cloud=(x,y)=>'<path d="M'+x+' '+y+'h34a7 7 0 0 0 0-14a6 6 0 0 0-9-5a10 10 0 0 0-19 3a8 8 0 0 0-6 16z" fill="#FBF7EE"/>';
    bgd.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="'+hh+'" viewBox="0 0 480 '+hh+'" style="display:block" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><defs><clipPath id="c4bgc"><rect x="7" y="2" width="466" height="'+(hh-4)+'" rx="13"/></clipPath></defs>'
      +'<rect x="7" y="2" width="466" height="'+(hh-4)+'" rx="13" fill="'+(PINE?'#F3DCC2':'#DDEBE0')+'"/><g clip-path="url(#c4bgc)">'
      +(PINE?'<circle cx="418" cy="31" r="17" fill="#E9A15B"/><path d="M150 20h44M166 30h52" fill="none" stroke="#C98A4B" stroke-width="2"/>':'<circle cx="418" cy="30" r="15" fill="#F6E3A1"/>')+cloud(60,34)+cloud(300,26)
      +'<g data-gp="prac-kite" style="display:none"><path d="M176 40q-14 8-8 20t-10 22" fill="none" stroke-width="1.8"/><path d="M164 55l7 1-4 5zM160 71l7-1-3 6z" fill="#F6E3A1" stroke-width="1.6"/><path d="M192 6l14 15-24 22-8-22z" fill="#C8553D"/><path d="M192 6l-10 37M174 21l32 0" fill="none" stroke-width="1.8"/></g>'
      +'<path d="M0 '+(gy-70)+'Q90 '+(gy-150)+' 210 '+(gy-84)+'T490 '+(gy-110)+'V'+hh+'H0z" fill="#BCD4A8"/>'
      +'<path d="M0 '+(gy-20)+'Q130 '+(gy-74)+' 260 '+(gy-30)+'T490 '+(gy-46)+'V'+hh+'H0z" fill="#9CC27A"/>'
      +pine(21,gy-18,1.15)+pine(461,gy-26,1.25)+pine(40,gy-4,.8)+pine(444,gy-6,.75)
      +'<path d="M0 '+gy+'H480V'+hh+'H0z" fill="#D9B98A"/><path d="M0 '+(gy+14)+'H480M150 '+gy+'v14M330 '+gy+'v14M70 '+(gy+14)+'v30M250 '+(gy+14)+'v30M410 '+(gy+14)+'v30" fill="none" stroke-width="1.6" stroke-opacity=".45"/>'
      +'<rect x="'+L+'" y="52" width="'+W+'" height="'+H+'" fill="#E9F1E6" stroke="none"/>'
      +'</g><rect x="7" y="2" width="466" height="'+(hh-4)+'" rx="13" fill="none"/></svg>'; b.appendChild(bgd); }
  const under=el('div',{position:'absolute',left:L+'px',top:TOP+'px',width:W+'px',height:H+'px',zIndex:1,pointerEvents:'none'}); b.appendChild(under);
  const colHi=el('div',{position:'absolute',top:0,width:CS+'px',height:H+'px',background:'rgba(249,191,1,.34)',opacity:0,transition:'opacity .15s'}); colHi.dataset.gp='col';
  const landP=el('div',{position:'absolute',width:DS+'px',height:DS+'px',borderRadius:'50%',background:P1,opacity:0,transition:'opacity .15s'}); landP.dataset.gp='land'; under.append(colHi,landP);
  const status=el('div',{position:'absolute',top:'10px',left:L+'px',right:L+'px',display:'flex',justifyContent:'space-between',fontWeight:700,fontSize:'16px',color:C.forest}); b.appendChild(status);
  const sL=el('span'); status.append(sL);
  // 45e: in a puzzle, one small disc for every drop you still have
  const pips=el('span',{display:PZ?'flex':'none',gap:'4px',alignItems:'center'}); pips.dataset.gp='pz-pips'; status.append(pips);
  const paintPips=()=>{ if(!PZ)return; const left=Math.max(0,PZ[1]-(moves||0)); pips.dataset.left=left; pips.innerHTML=''; pips.title='Drops left: '+left;
    for(let i=0;i<PZ[1];i++)pips.appendChild(el('span',{width:'14px',height:'14px',borderRadius:'50%',boxSizing:'border-box',border:'2px solid '+INK,background:i<left?P1:'transparent',opacity:i<left?1:.35})); };
  const help=el('div',{position:'absolute',top:'30px',left:L+'px',color:'#666',fontWeight:500,fontSize:'12px',lineHeight:1},(PZ?(PINE?'Pine puzzle '+(PJ+1)+' of '+C4PZ3.length:'Puzzle '+(PZI+1)+' of '+C4PZ.length)+' · win in '+PZ[1]+(PZ[1]>1?' drops':' drop'):'Connect '+N+' on '+K+' x '+R)+(TOUCH?' · tap a column to drop a disc':' · click a column, or Left / Right and Space')); help.dataset.gp='line'; b.appendChild(help);
  const layer=el('div',{position:'absolute',left:L+'px',top:TOP+'px',width:W+'px',height:H+'px',zIndex:1}); b.appendChild(layer);
  const plate=el('div',{position:'absolute',left:L+'px',top:TOP+'px',width:W+'px',height:H+'px',zIndex:2,borderRadius:'12px',
    backgroundImage:'radial-gradient(circle at center, transparent '+(DS/2-2.5)+'px, '+INK+' '+(DS/2-1.5)+'px, '+INK+' '+(DS/2+.5)+'px, '+C.blue+' '+(DS/2+1.5)+'px)',backgroundSize:CS+'px '+CS+'px',boxShadow:'0 8px 0 #01335e'}); b.appendChild(plate);
  b.appendChild(el('div',{position:'absolute',left:(L-3)+'px',top:(TOP-3)+'px',width:(W+6)+'px',height:(H+6)+'px',border:'3px solid '+INK,borderRadius:'15px',boxSizing:'border-box',zIndex:3,pointerEvents:'none'}));
  const fx=el('div',{position:'absolute',left:L+'px',top:TOP+'px',width:W+'px',height:H+'px',zIndex:3,pointerEvents:'none'}); b.appendChild(fx);
  const lastR=el('div',{position:'absolute',width:(DS-10)+'px',height:(DS-10)+'px',borderRadius:'50%',border:'3px solid #FBF7EE',boxSizing:'border-box',opacity:0,transition:'opacity .2s'}); lastR.dataset.gp='last'; fx.appendChild(lastR);
  { const base=el('div',{position:'absolute',left:(L-14)+'px',top:(TOP+H+2)+'px',width:(W+28)+'px',height:'17px',background:'#A8683A',border:'3px solid '+INK,boxSizing:'border-box',borderRadius:'4px 4px 10px 10px',zIndex:3,backgroundImage:'linear-gradient(90deg, transparent 0 31%, rgba(34,30,31,.35) 31% 31.6%, transparent 31.6% 68%, rgba(34,30,31,.35) 68% 68.6%, transparent 68.6%)'}); base.dataset.gp='stand'; b.appendChild(base);
    b.appendChild(el('div',{position:'absolute',inset:0,border:'3px solid '+INK,borderRadius:'12px',boxSizing:'border-box',zIndex:6,pointerEvents:'none'})); }
  const ghost=mkDisc(1,0); Object.assign(ghost.style,{top:(TOP-DS-12)+'px',left:'',zIndex:3,transition:'left .16s cubic-bezier(.3,.8,.4,1), opacity .2s'}); ghost.dataset.gp='ghost'; b.appendChild(ghost);
  const hit=el('div',{position:'absolute',left:L+'px',top:(TOP-70)+'px',width:W+'px',height:(H+70)+'px',zIndex:4,cursor:'pointer',touchAction:'none'}); hit.dataset.gp='hit'; b.appendChild(hit);
  // speech + controls
  const bub=el('div',{position:'absolute',left:(L-14)+'px',right:(L-14)+'px',top:(TOP+H+24)+'px',height:'36px',display:'flex',alignItems:'center',gap:'8px',opacity:0,transition:'opacity .4s'}); b.appendChild(bub);
  const ctl=el('div',{position:'absolute',left:(L-14)+'px',right:(L-14)+'px',top:(TOP+H+68)+'px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'8px',fontSize:'13px',fontWeight:700,color:C.forest}); b.appendChild(ctl);
  const segBox=(opts,get,set,after,pad)=>{ const s=el('div',{display:'flex',background:'#fff',borderRadius:'999px',padding:'2px',gap:'2px'});
    const bs=opts.map(([t,v])=>{ const x=el('button',{border:'none',borderRadius:'999px',padding:pad||'4px 11px',fontFamily:A.font,fontWeight:700,fontSize:'12px',cursor:'pointer',whiteSpace:'nowrap'},t); x.onclick=e=>{e.stopPropagation(); if(get()==v)return; set(v); paint(); A.sfx('blip'); (after||restart)();}; s.appendChild(x); return [x,v]; });
    const paint=()=>bs.forEach(([x,v])=>{x.style.background=get()==v?C.forest:'transparent'; x.style.color=get()==v?'#fff':C.forest;}); paint(); return s; };
  const grp=(label,node)=>{ const w=el('div',{display:'flex',alignItems:'center',gap:'6px'}); w.append(el('span',{color:'#666',fontWeight:500},label),node); return w; };
  const right=el('div',{display:'flex',alignItems:'center',gap:'6px'});
  ctl.append(grp('Mode',segBox([['Play','play'],['Practice','prac'],['2 players','two'],['Watch AIs','watch']],()=>mode,v=>{ const sn=liveSnap(); if(sn)c4Pend=sn; keepSide(); mode=v;store('wl-c4-mode',v);},null,'4px 8px')),right); ctl.dataset.gp='ctl'; ctl.style.left=ctl.style.right='10px'; ctl.style.gap='4px'; ctl.firstChild.style.gap='4px'; [...ctl.firstChild.querySelectorAll('button')].forEach(x=>{ x.dataset.mode=x.textContent=='Practice'?'prac':x.textContent=='Play'?'play':x.textContent=='2 players'?'two':'watch'; });
  const vrow=el('div',{position:'absolute',left:'12px',right:'12px',top:(TOP+H+106)+'px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'6px',fontSize:'13px',fontWeight:700,color:C.forest}); b.appendChild(vrow);
  const saveV=()=>store('wl-c4-var',JSON.stringify(V));
  vrow.append(grp('Board',segBox([['7×6','7x6'],['8×8','8x8'],['9×9','9x9'],['10×10','10x10']],()=>V.size,v=>{V.size=v;saveV();},()=>swapBoard(),'4px 7px')),
    grp('Connect',segBox([['1',1],['2',2],['3',3],['4',4],['5',5],['6',6]],()=>V.n,v=>{V.n=v;saveV();},()=>swapBoard(),'4px 8px')));
  vrow.dataset.gp='vrow';
  const row4=el('div',{position:'absolute',left:'12px',right:'12px',top:(TOP+H+144)+'px',height:'26px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'8px'}); b.appendChild(row4);
  const recL=el('div',{fontSize:'11px',fontWeight:700,color:C.forest,letterSpacing:'.06em',whiteSpace:'nowrap'}); recL.dataset.gp='rec';
  const helpB=el('button',{border:'none',borderRadius:'999px',padding:'5px 12px',fontFamily:A.font,fontWeight:700,fontSize:'12px',cursor:'pointer',background:C.forest,color:'#fff',whiteSpace:'nowrap',flexShrink:0},TOUCH?'How to play':'How to play (H)'); helpB.dataset.gp='help';
  const pzB=el('button',{border:'none',borderRadius:'999px',padding:'5px 12px',fontFamily:A.font,fontWeight:700,fontSize:'12px',cursor:'pointer',background:'#A8683A',color:'#fff',whiteSpace:'nowrap',flexShrink:0,marginLeft:'auto'},'Puzzles'); pzB.dataset.gp='pz-btn';
  row4.append(recL,pzB,helpB);
  if(PZ){ ctl.style.display='none'; vrow.style.display='none'; pzB.style.display='none';
    const prow=el('div',{position:'absolute',left:(L-14)+'px',right:(L-14)+'px',top:(TOP+H+68)+'px',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}); prow.dataset.gp='pz-row';
    const pb=(t,k,bg,fn)=>{ const x=el('button',{border:'none',borderRadius:'999px',padding:'6px 14px',fontFamily:A.font,fontWeight:700,fontSize:'13px',cursor:'pointer',background:bg,color:'#fff',whiteSpace:'nowrap'},t); x.dataset.gp=k; x.onclick=e=>{ e.stopPropagation(); x.blur(); fn(); }; return x; };
    prow.append(pb('Back to game','pz-back',C.forest,()=>pzBack()),pb('Start again','pz-retry','#A8683A',()=>{ A.sfx('blip'); restart(); }),pb('All puzzles','pz-all','#A8683A',()=>openHelp(1))); b.appendChild(prow);
    const pn=el('div',{position:'absolute',left:'12px',right:'12px',top:(TOP+H+108)+'px',textAlign:'center',fontSize:'12px',fontWeight:500,color:'#666',lineHeight:1.3},'Puzzles give no score and no tickets. A game you were in the middle of is kept.'); pn.dataset.gp='pz-note'; b.appendChild(pn); }
  const paintRec=()=>{ recL.textContent=PINE?'PINE PUZZLES SOLVED '+pz3Count()+' OF '+C4PZ3.length:PZ?'PUZZLES SOLVED '+pzCount()+' OF '+C4PZ.length:mode=='two'?'LIME '+c4Two[0]+' · PINK '+c4Two[1]+' · NO SCORE':mode=='prac'?'PRACTICE · NO SCORE · ROUNDS '+pracG():mode=='play'?'WINS '+(REC.w||0)+' · STREAK '+(streak||0)+' · BEST STREAK '+(REC.bs||0):'WATCHING · NO SCORE'; };
  const firstSeg=grp('You go',segBox([['1st',true],['2nd',false]],()=>first,v=>{first=v;store('wl-c4-first',v?'1':'0');}));
  const sel=el('select',{border:'none',borderRadius:'999px',padding:'5px 8px',fontFamily:A.font,fontWeight:700,fontSize:'12px',color:C.forest,background:'#fff',cursor:'pointer',maxWidth:'132px'});
  Object.entries({easy:'Easy CPU',normal:'Normal CPU',hard:'Hard CPU',littletimmy:'Little Timmy',jimmy:'Jimmy',timmy:'Timmy',baubau:'Lord Emperor Bau Bau',thetimmy:'THE TIMMY'}).forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.appendChild(o);});
  sel.value=limeId; sel.onchange=()=>{limeId=sel.value;store('wl-c4-lime',limeId);A.sfx('blip');restart();}; sel.onkeydown=e=>e.stopPropagation();
  const limeGrp=grp('Lime',sel);
  const undoB=el('button',{border:'none',borderRadius:'999px',padding:'5px 12px',fontFamily:A.font,fontWeight:700,fontSize:'12px',cursor:'pointer',background:'#A8683A',color:'#fff',whiteSpace:'nowrap'},'Take back'); undoB.dataset.gp='undo'; { const ar=el('span',{display:'inline-block',width:'14px',height:'14px',verticalAlign:'-2px',marginRight:'5px'}); ar.dataset.gp='undo-art'; ar.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%" style="display:block;overflow:visible" fill="none" stroke="#FBF7EE" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5L3.5 10.5 9 16"/><path d="M4 10.5h10a6.5 6.5 0 0 1 0 13H9"/></svg>'; undoB.insertBefore(ar,undoB.firstChild); } undoB.onclick=e=>{ e.stopPropagation(); undoB.blur(); undo(); };
  const canUndo=()=>mode=='two'?(!done&&hist.length>0):mode=='prac'?(!done&&turn==1&&histW.indexOf(1)>=0):false;
  const paintUndo=()=>{ const on=canUndo(); undoB.style.opacity=on?1:.45; undoB.style.cursor=on?'pointer':'default'; undoB.dataset.on=on?1:0; };
  const paintCtl=()=>{ right.innerHTML=''; right.appendChild(mode=='play'?firstSeg:(mode=='two'||mode=='prac')?undoB:limeGrp); sel.style.maxWidth='116px'; { const kt=b.querySelector('[data-gp=prac-kite]'); if(kt)kt.style.display=mode=='prac'?'':'none'; } help.style.display=mode!='watch'?'':'none'; paintUndo(); };
  let bubT;
  const talk=(id,kind,chance=1)=>{ const Ls=C4LINES[id]; if(!Ls||!Ls[kind]||Math.random()>chance)return; const ai=C4AI[id], line=Ls[kind][Math.random()*Ls[kind].length|0];
    bub.innerHTML=''; const av=el('div',{width:'36px',height:'36px',flexShrink:0,borderRadius:'50%',background:ai.col,border:'2.5px solid '+INK,boxSizing:'border-box',position:'relative'}); av.dataset.gp='face'; av.dataset.who=id;
    { const f=el('div',{position:'absolute',left:'8%',top:'8%',width:'84%',height:'84%'}); f.innerHTML=sv(FACE[id]||FACE.jimmy); av.appendChild(f); }   // 41l: a drawn face instead of initials
    bub.append(av,
      el('div',{background:'#fff',borderRadius:'14px',padding:'7px 12px',fontSize:'13px',fontWeight:500,color:C.ink,animation:'wlBub .25s ease-out',minWidth:0,overflowWrap:'anywhere'},'')); 
    const tx=bub.lastChild; tx.append(el('span',{fontWeight:700,color:ai.col,marginRight:'6px'},ai.name+':'),document.createTextNode(line));
    bub.style.opacity=1; clearTimeout(bubT); bubT=setTimeout(()=>bub.style.opacity=0,3600); };
  let g, aim=3, turn, busy, moves, done, streak=0, sides, quizUp=false, pzEl=null, pzAt=0, hist=[], histW=[], prCnt=false;
  // 46v: medals earned in play are said once (the tiers you already had when the game opened are never announced)
  let md0=MED.map(medLv), pts0=medPts(), medSaid=[];
  const medNews=()=>{ const out=[]; MED.forEach((e,i)=>{ const lv=medLv(e); if(lv>md0[i]){ out.push(TIER[lv].toUpperCase()+' MEDAL: '+e.n.toUpperCase()); md0[i]=lv; } });
    const pts=medPts(); if(pts0<C4RIB_NEED&&pts>=C4RIB_NEED)out.push('New disc: Ribbon (pick it in How to play)'); pts0=Math.max(pts0,pts);
    if(out.length){ medSaid=out.slice(); const box=el('div',{position:'absolute',left:0,right:0,top:(TOP+H+26)+'px',zIndex:25,display:'flex',flexDirection:'column',alignItems:'center',gap:'4px',pointerEvents:'none'}); box.dataset.gp='c4-medal';
      out.slice(0,3).forEach(t=>{ const pill=el('div',{display:'flex',alignItems:'center',gap:'6px',background:'#F6E3A1',border:'2.5px solid '+INK,borderRadius:'999px',padding:'3px 14px 3px 6px',fontSize:'13px',fontWeight:700,color:INK,animation:'wlBub .25s ease-out'});
        const ic=el('div',{width:'24px',height:'24px',flexShrink:0}); ic.innerHTML=/^New disc/.test(t)?sv(MARK.ribbon):medalSv(/^GOLD/.test(t)?3:/^SILVER/.test(t)?2:1,true); pill.append(ic,el('span',{},t)); box.appendChild(pill); });
      b.appendChild(box); A.tone(660,.12,'triangle',.08); setTimeout(()=>{ if(live)A.tone(880,.18,'triangle',.08); },130); setTimeout(()=>box.remove(),5200); }
    return out; };
  // the one first drop that wins a puzzle whatever the rival answers (the same search as the tests)
  const pzSol=()=>{ if(!PZ)return -1; const bd=pzBoard(PZ[0]); const can=n=>{ for(let c=0;c<K;c++)if(wk(c,n))return true; return false; };
    const wk=(m,n)=>{ const r=lowest(bd,m); if(r<0)return false; bd[r][m]=1; let res; if(winAt(bd,1,r,m))res=true; else if(n<=1)res=false; else { res=true; let any=false;
        for(let c=0;c<K&&res;c++){ const r2=lowest(bd,c); if(r2<0)continue; any=true; bd[r2][c]=2; res=!winAt(bd,2,r2,c)&&can(n-1); bd[r2][c]=0; } if(!any)res=false; } bd[r][m]=0; return res; };
    for(let c=0;c<K;c++)if(wk(c,PZ[1]))return c; return -1; };
  const pzHint=()=>{ if(!PZ||(c4Fail[PZI]||0)<C4PZ_HINT)return false; restart(); const c=pzSol(); if(c<0)return false; aimAt(c); A.sfx('blip');
    const col=el('div',{position:'absolute',left:(L+c*CS)+'px',top:TOP+'px',width:CS+'px',height:H+'px',background:'rgba(249,191,1,.5)',zIndex:3,borderRadius:'10px',pointerEvents:'none',transition:'opacity .6s',boxSizing:'border-box',border:'3px dashed '+INK}); col.dataset.gp='pz-hintcol'; col.dataset.c=c; b.appendChild(col);
    tos.push(setTimeout(()=>col.style.opacity=0,2400)); tos.push(setTimeout(()=>col.remove(),3100)); sL.textContent='Hint: the first drop goes here'; return true; };
  const pzBoard=s=>{ const bd=[...Array(R)].map(()=>Array(K).fill(0)); s.split('/').forEach((col,c)=>[...col].forEach((ch,i)=>{ bd[R-1-i][c]=+ch; })); return bd; };
  // field check for a saved game: a board of a size this game has, only 0 / 1 / 2, no disc hanging over a hole
  const okSnap=o=>{ try{ if(!o||typeof o!='object'||!Array.isArray(o.g))return false; const rr=o.g.length, kk=Array.isArray(o.g[0])?o.g[0].length:0; if(!['7x6','8x8','9x9','10x10'].includes(kk+'x'+rr))return false;
      for(let r=0;r<rr;r++){ const row=o.g[r]; if(!Array.isArray(row)||row.length!=kk)return false; for(let c=0;c<kk;c++){ const v=row[c]; if(v!==0&&v!==1&&v!==2)return false; if(v&&r<rr-1&&!o.g[r+1][c])return false; } }
      const num=v=>v==null||(typeof v=='number'&&isFinite(v)&&v>=0); return num(o.moves)&&num(o.streak)&&num(o.n)&&(o.turn==null||o.turn===1||o.turn===2); }catch(e){ return false; } };
  const fits=o=>o.g.length==R&&o.g[0].length==K&&(o.n==null||o.n==N);
  const liveSnap=()=>mode=='play'&&!PZ&&!done&&moves>0&&g?{g:g.map(r=>r.slice()),moves,streak,turn:busy?3-turn:turn,n:N}:null;
  const snapFn=()=>PZ?((c4Keep&&c4Keep.snap)||c4Pend||c4Bad||null):(liveSnap()||c4Pend||c4Bad||null);
  // 49n: a half-played 2 players or Practice round waits for this visit (never saved, never the arcade's saved game)
  const sideSnap=()=>{ if((mode!='two'&&mode!='prac')||PZ||done||!g||!hist.length)return null; let t=turn; if(busy){ const c=hist[hist.length-1], r=lowest(g,c)+1, p=r<R?g[r][c]:0; if(!p||winAt(g,p,r,c)||g[0].every(x=>x))return null; t=3-p; }
    return {mode,K,R,N,g:g.map(r=>r.slice()),hist:hist.slice(),histW:histW.slice(),moves,turn:t}; };
  const keepSide=()=>{ const s=sideSnap(); if(s)c4Side=s; };
  const swapBoard=()=>{ const sn=liveSnap(); if(sn)c4Pend=sn; keepSide(); remount(); };   // 41l: the game you leave waits on its own board
  const pzGo=i=>{ if(quizUp||!PZALL[i]||!pzCan(i))return false; if(c4Pz<0){ c4Keep={snap:liveSnap(),streak}; keepSide(); } c4Pz=i; A.sfx('blip'); remount(); return true; };
  const pzBack=()=>{ if(!PZ)return; c4Pz=-1; A.sfx('blip'); remount(); };
  const pzDone=who=>{ const won=who==1; let note='';
    let note2='';
    if(won){ A.sfx('win'); if(PINE){ if(!REC.pz3[PJ]){ REC.pz3[PJ]=1; saveRec(); medNews(); if(pz3Count()>=C4PZ3.length)note='Every Pine Puzzle solved: the pine badge is on the Puzzles page'; } }
      else if(!REC.pz[PZI]){ const was=pzCount(); REC.pz[PZI]=1; saveRec(); medNews(); if(was<C4PZ_DISC&&pzCount()>=C4PZ_DISC)note='New disc: Mushroom (pick it in How to play)'; if(was<C4PZ3_NEED&&pzCount()>=C4PZ3_NEED)note2='The Pine Puzzles are open: six boards won in 3 drops'; } } else { A.sfx('over'); c4Fail[PZI]=(c4Fail[PZI]||0)+1; }
    paintRec(); tos.push(setTimeout(()=>{ if(!live)return;
      const o=el('div',{position:'absolute',inset:0,background:'rgba(1,86,64,.9)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'10px',color:'#fff',textAlign:'center',zIndex:5,padding:'20px',boxSizing:'border-box',borderRadius:'inherit'}); o.dataset.ov=1; o.dataset.gp='pz-end'; o.dataset.won=won?1:0;
      o.append(el('div',{fontSize:'34px',fontWeight:700,lineHeight:1.05},won?'SOLVED':'NOT THIS TIME'),
        el('div',{fontSize:'15px',fontWeight:500,maxWidth:'380px',lineHeight:1.35},won?(PINE?'Pine puzzle '+(PJ+1)+' · '+pz3Count()+' of '+C4PZ3.length+' solved'+(pz3Count()>=C4PZ3.length?' · that is every one':''):'Puzzle '+(PZI+1)+' · '+pzCount()+' of '+C4PZ.length+' solved'+(pzCount()>=C4PZ.length?' · that is every one':'')):who==2?'The rival got four in a row first.':'That drop does not win in '+PZ[1]+(PZ[1]>1?' drops.':' drop.')+' The board is put back as it was.'));
      if(note)o.append(el('div',{fontSize:'14px',fontWeight:700,color:'#F9BF01'},note)); if(note2){ const n2=el('div',{fontSize:'14px',fontWeight:700,color:'#F9BF01'},note2); n2.dataset.gp='pz-note2'; o.append(n2); }
      const ob=(t,k,bg,col,fn)=>{ const x=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'15px',padding:'10px 20px',borderRadius:'999px',border:'none',background:bg,color:col,cursor:'pointer'},t); x.dataset.gp=k; x.onclick=e=>{ e.stopPropagation(); fn(); }; return x; };
      const nx=pzCan(PZI+1)&&PZALL[PZI+1]?PZI+1:PINE?C4PZ.length:0, rowB=el('div',{display:'flex',gap:'8px',flexWrap:'wrap',justifyContent:'center',marginTop:'8px'});
      if(won)rowB.append(ob('Next puzzle','pz-next',C.lime,C.forest,()=>pzGo(nx))); else { rowB.append(ob('Try again','pz-again',C.lime,C.forest,()=>{ A.sfx('blip'); restart(); })); if((c4Fail[PZI]||0)>=C4PZ_HINT)rowB.append(ob('Show the first drop','pz-hint','#F9BF01',C.forest,()=>pzHint())); else { const hn=el('div',{fontSize:'12.5px',fontWeight:500,opacity:.85},'A hint opens after '+C4PZ_HINT+' tries that did not work ('+(c4Fail[PZI]||0)+' so far).'); hn.dataset.gp='pz-hintnote'; o.append(hn); } }
      rowB.append(ob('All puzzles','pz-all2','#FBF7EE',C.forest,()=>openHelp(1)),ob('Back to game','pz-back2','#FBF7EE',C.forest,()=>pzBack())); o.append(rowB);
      b.appendChild(o); pzEl=o; pzAt=Date.now(); },won?1100:700)); };
  const paintAim=()=>{ const on=!!g&&!done&&!busy&&!!turn&&human(turn), r=on?lowest(g,aim):-1; landP.style.background=turn==2?P2:P1; colHi.style.left=(aim*CS)+'px'; colHi.style.opacity=on?1:0;
    if(on&&r>=0){ landP.style.left=(aim*CS+5)+'px'; landP.style.top=(r*CS+5)+'px'; landP.style.opacity=.4; landP.dataset.rc=r+','+aim; } else landP.style.opacity=0; };
  const aimAt=c=>{aim=Math.max(0,Math.min(K-1,c));ghost.style.left=(L+aim*CS+5)+'px';paintAim();};
  const winAt=(bd,p,r,c)=>{ for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){ const cells=[[r,c]];
      for(const s of[1,-1]){let rr=r+dr*s,cc=c+dc*s;while(rr>=0&&rr<R&&cc>=0&&cc<K&&bd[rr][cc]==p){cells.push([rr,cc]);rr+=dr*s;cc+=dc*s;}}
      if(cells.length>=N)return cells;} return null; };
  const lowest=(bd,c)=>{for(let r=R-1;r>=0;r--)if(!bd[r][c])return r;return -1;};
  const MID=K>>1;
  const evalB=bd=>{ let s=0; for(let r=0;r<R;r++){if(bd[r][MID]==2)s+=3;else if(bd[r][MID]==1)s-=3;}
    const sc=(c2,c1)=>{ if(c1&&c2)return 0; const e=N-c1-c2; if(c2==N-1&&e==1)return 6; if(c2==N-2&&e==2)return 2; if(c1==N-1&&e==1)return -8; if(c1==N-2&&e==2)return -2; return 0; };
    for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]) for(let r=0;r<R;r++)for(let c=0;c<K;c++){ const er=r+dr*(N-1), ec=c+dc*(N-1); if(er>=R||ec<0||ec>=K)continue;
      let c2=0,c1=0; for(let i=0;i<N;i++){const v=bd[r+dr*i][c+dc*i]; if(v==2)c2++;else if(v==1)c1++;} s+=sc(c2,c1); } return s; };
  let nodes=0, deadline=Infinity; const ABORT={};
  const TT=new Map(); // transposition table: remembers positions already searched
  const keyOf=bd=>{ let k=''; for(let r=0;r<R;r++) k+=bd[r].join(''); return k; };
  const nega=(bd,depth,a,be,p)=>{ if(((++nodes)&1023)==0&&performance.now()>deadline)throw ABORT; const vs=order.filter(c=>!bd[0][c]); if(!vs.length)return 0; if(!depth)return (p==2?1:-1)*evalB(bd);
    const key=keyOf(bd)+p, e=TT.get(key), a0=a; let first=-1;
    if(e){ if(e.d>=depth){ if(e.f==0)return e.v; if(e.f==1&&e.v>a)a=e.v; else if(e.f==2&&e.v<be)be=e.v; if(a>=be)return e.v; } first=e.m; }
    // immediate win check first, then best-known move, then centre-out
    for(const c of vs){ const r=lowest(bd,c); bd[r][c]=p; const w=winAt(bd,p,r,c); bd[r][c]=0; if(w)return 100000+depth; }
    const ord=first>=0&&!bd[0][first]?[first,...vs.filter(c=>c!=first)]:vs;
    let best=-1e9, bm=ord[0]; for(const c of ord){ const r=lowest(bd,c); bd[r][c]=p; const v=-nega(bd,depth-1,-be,-a,3-p); bd[r][c]=0;
      if(v>best){best=v;bm=c;} if(v>a)a=v; if(a>=be)break; }
    if(TT.size>400000)TT.clear(); TT.set(key,{d:depth,v:best,f:best<=a0?2:best>=be?1:0,m:bm}); return best; };
  const pickFor=(p,id)=>{ const lv=C4AI[id]||C4AI.normal, bd=g.map(r=>r.map(v=>p==2?v:(v?3-v:0)));
    const run=(d,pref)=>{ let best=-1e9, pick=-1; for(const c of [pref,...order.filter(x=>x!=pref)]){ if(c==null||c<0||bd[0][c])continue; const r=lowest(bd,c); bd[r][c]=2;
        const v=winAt(bd,2,r,c)?1e6:(lv.n? -nega(bd,d,-1e9,1e9,1)+Math.random()*lv.n : -nega(bd,d,-1e9,-best+1,1)); bd[r][c]=0; if(v>best){best=v;pick=c;} } return [pick,best]; };
    TT.clear(); let pick=order.find(c=>!bd[0][c]); deadline=performance.now()+(lv.t||600);
    try{ for(let d=0; d<=lv.d; d++){ const [pk,bv]=run(d,pick); if(pk>=0)pick=pk; if(bv>=99000)break; } }catch(e){ if(e!==ABORT)throw e; }
    deadline=Infinity; return pick; };
  const threatFor=p=>{ const bd=g.map(r=>r.slice()); for(let c=0;c<K;c++){ const r=lowest(bd,c); if(r<0)continue; bd[r][c]=p; const w=winAt(bd,p,r,c); bd[r][c]=0; if(w)return true; } return false; };
  const human=p=>((mode=='play'||mode=='prac')&&p==1)||mode=='two';
  const nameOf=p=>mode=='two'?(p==1?'Lime':'Pink'):human(p)?'You':(C4AI[sides[p]]||C4AI.normal).name;
  const dropDisc=(c,p,cb)=>{ const r=lowest(g,c); if(r<0)return false; g[r][c]=p; busy=true; paintAim(); lastR.style.opacity=0;
    const d=mkDisc(p,c*CS+5); layer.appendChild(d); d.dataset.rc=r+','+c;
    let y=-CS-10, v=0; const ty=r*CS+5; let last=performance.now(), bounces=0;
    const step=now=>{ if(!live)return; const dt=Math.min(.033,(now-last)/1000)*A.speed; last=now; v+=2600*dt; y+=v*dt;
      if(y>=ty){ y=ty; if(bounces<2&&v>260){ v=-v*0.28; bounces++; if(bounces==1)A.tone(220+r*30,.06,'triangle',.07);} else { d.style.transform='translateY('+ty+'px)'; busy=false; lastR.style.left=(c*CS+10)+'px'; lastR.style.top=(r*CS+10)+'px'; lastR.style.opacity=1; cb(r); return; } }
      d.style.transform='translateY('+y+'px)'; raf=requestAnimationFrame(step); };
    d.style.transform='translateY('+y+'px)'; raf=requestAnimationFrame(step); return true; };
  const btn=(t,fn)=>{ const x=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'16px',padding:'12px 22px',borderRadius:'999px',border:'none',background:C.lime,color:C.forest,cursor:'pointer',marginTop:'22px'},t); x.onclick=e=>{e.stopPropagation();fn();}; return x; };
  const bigSplash=(kind,small,label,the)=>{ const blood=kind=='blood';
    const o=el('div',{position:'absolute',inset:0,zIndex:20,background:blood?'rgba(18,0,2,.93)':'rgba(34,10,52,.95)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',padding:'24px',boxSizing:'border-box'}); o.dataset.ov=1;
    const wrap=el('div',{position:'relative',animation:'wlSlam .55s cubic-bezier(.2,.9,.3,1.2) both'});
    if(blood){ wrap.append(el('div',{fontFamily:"'Creepster',"+A.font,fontSize:'78px',lineHeight:.95,color:'#C0001D',textShadow:'0 4px 0 #4a0008, 0 0 24px rgba(192,0,29,.55)',letterSpacing:'.02em'},'DOMINATED'),
        el('div',{fontFamily:"'Creepster',"+A.font,fontSize:the?'54px':'64px',lineHeight:1,color:'#C0001D',textShadow:'0 4px 0 #4a0008, 0 0 24px rgba(192,0,29,.55)'},the?'BY THE TIMMY!!':'BY TIMMY!!'));
      for(let i=0;i<16;i++){ const dw=4+Math.random()*7; const dr=el('div',{position:'absolute',top:'calc(100% - 14px)',left:(4+Math.random()*92)+'%',width:dw+'px',height:0,background:'#C0001D',borderRadius:'0 0 '+dw+'px '+dw+'px',animation:'wlDrip '+(1.4+Math.random()*1.6)+'s ease-in '+(.4+Math.random()*.8)+'s forwards'}); dr.style.setProperty('--h',(18+Math.random()*80)+'px'); wrap.appendChild(dr); }
      A.tone(90,.6,'sawtooth',.12); }
    else { wrap.append((()=>{ const k=el('div',{width:'58px',height:'48px',margin:'0 auto'}); k.dataset.gp='crown'; k.innerHTML=sv('<path d="M3 19V6.5l5 5 4-8.5 4 8.5 5-5V19z" fill="#F9BF01"/><path d="M3 15.5h18" fill="none"/>'); return k; })(),
        el('div',{fontFamily:"'Cinzel Decorative',serif",fontSize:'15px',letterSpacing:'.3em',color:'#E9D9FF',margin:'8px 0 6px'},'BY IMPERIAL DECREE'),
        el('div',{fontFamily:"'Cinzel Decorative',serif",fontWeight:900,fontSize:'38px',lineHeight:1.1,color:C.gold,textShadow:'0 3px 0 #7a5200, 0 0 30px rgba(249,191,1,.4)'},'CONQUERED BY'),
        el('div',{fontFamily:"'Cinzel Decorative',serif",fontWeight:900,fontSize:'30px',lineHeight:1.15,color:C.gold,textShadow:'0 3px 0 #7a5200'},'LORD EMPEROR BAU BAU')); }
    o.appendChild(wrap); const sm=el('div',{color:blood?'#f3c9cf':'#E9D9FF',fontSize:'15px',fontWeight:500,marginTop:blood?'70px':'18px',opacity:0,transition:'opacity .5s'},small); o.appendChild(sm);
    b.appendChild(o); tos.push(setTimeout(()=>{ sm.style.opacity=1; o.appendChild(btn(label,restart)); },1700)); };
  const finish=(who,cells)=>{ done=true; clearDanger(); ghost.style.opacity=0; paintAim(); paintUndo(); paintPips();
    if(cells){ lastR.style.opacity=0; const cs=cells.slice().sort((x,y)=>x[1]-y[1]||x[0]-y[0]);
      cs.forEach(([r,c],i)=>{ tos.push(setTimeout(()=>{ if(!live)return; const w=el('div',{position:'absolute',left:(c*CS+5)+'px',top:(r*CS+5)+'px',width:DS+'px',height:DS+'px',borderRadius:'50%',border:'4px solid #F9BF01',boxShadow:'0 0 0 2px '+INK+', inset 0 0 0 2px '+INK,boxSizing:'border-box'}); w.dataset.gp='win'; fx.appendChild(w); if(i<8)A.tone(440*Math.pow(1.122,i*2),.09,'triangle',.07);
          if(!A.lowFx&&(mode!='play'||who==1)) for(let k=0;k<5;k++){ const a=Math.random()*6.283, dd=CS*(.6+Math.random()*.7), sp=el('div',{position:'absolute',left:(c*CS+CS/2-4)+'px',top:(r*CS+CS/2-4)+'px',width:'8px',height:'8px',borderRadius:k%2?'50%':'2px',background:k%2?'#F9BF01':'#FBF7EE',border:'1.5px solid '+INK,transition:'transform .6s cubic-bezier(.2,.7,.3,1), opacity .6s ease-in'}); sp.dataset.gp='spark';
            fx.appendChild(sp); requestAnimationFrame(()=>{ sp.style.transform='translate('+Math.round(Math.cos(a)*dd)+'px,'+Math.round(Math.sin(a)*dd)+'px) rotate(140deg)'; sp.style.opacity=0; }); setTimeout(()=>sp.remove(),700); } },i*90)); }); }
    if(cells)cells.forEach(([r,c])=>{const d=[...layer.children].find(x=>x.dataset.rc==r+','+c); if(d){d.style.transition='box-shadow .3s';d.style.boxShadow='0 0 0 4px #fff, 0 0 18px 4px rgba(255,255,255,.8)';}});
    sL.textContent=PZ?(who==1?'Solved':'Not this time'):!who?'The board is full':(mode=='play'||mode=='prac')&&who==1?'You win':nameOf(who)+' wins';   // 46v: it used to keep saying 'Your move' or 'is thinking'
    if(PZ)return pzDone(who);
    const wid=who?sides[who]:null, loser=who?sides[3-who]:null;
    if(who&&!human(who))talk(wid,'win'); if(who&&loser&&loser!='human')talk(loser,'lose',human(who)?1:.5);
    let sc=0, label='Rematch', small;
    if(mode=='play'){ if(who==1&&['timmy','baubau','thetimmy'].includes(pinkId)&&api.stat)api.stat('c4Boss',1,'add'); if(who==1){streak++;sc=Math.round((Math.max(100,420-moves*12*42/(R*K))+(streak-1)*50)*(1+(N-4)*.25));A.sfx('win');} else if(who==2){streak=0;A.sfx('over');} else {sc=50;A.sfx('blip');}
      if(who==1)api.perfect&&api.perfect(); api.score(sc); api.over(sc); label='Next round';
      small=who==1?'Won in '+moves+' moves · score '+sc+(streak>1?' · streak '+streak:''):who==2?'Streak reset. Shake it off.':'Dead even.';
      try{ REC.g=(REC.g||0)+1; if(who==1){ REC.w=(REC.w||0)+1; if(streak>(REC.bs||0))REC.bs=streak; REC.beat[pinkId]=(REC.beat[pinkId]||0)+1;
          if(N>=4){ REC.w4=(REC.w4||0)+1; const nl=LOOKS.find(x=>x[2]>0&&x[2]==REC.w4); if(nl)small+=' · New disc: '+nl[1]+' (pick it in How to play)'; }
          if(V.size=='7x6'&&N==4&&(!REC.fast||moves<REC.fast))REC.fast=moves; }
        else if(who==2)REC.l=(REC.l||0)+1; else REC.d=(REC.d||0)+1; saveRec(); paintRec(); if(who==1)medNews(); }catch(e){} }
    else { A.sfx(who?'win':'blip'); small=who?nameOf(who)+' ('+(who==1?'lime':'pink')+') beat '+nameOf(3-who)+'.':'Dead even. Nobody blinks.';
      if(mode=='two'){ c4Two[who?who-1:2]++; c4TwoN++; label='Play again'; small=who?nameOf(who)+' got '+N+' in a row with disc '+moves+'. No score in this mode.':'The board is full. Nobody wins this round.';
        try{ const T=(REC.tp&&typeof REC.tp=='object'&&!Array.isArray(REC.tp))?REC.tp:(REC.tp={}); T.g=(T.g||0)+1; if(who==1)T.a=(T.a||0)+1; else if(who==2)T.b=(T.b||0)+1; else T.d=(T.d||0)+1; if(who&&(!T.fast||moves<T.fast))T.fast=moves; saveRec(); if(T.g==C4TWO_DISC)small+=' New disc: Clover (pick it in How to play).'; }catch(e){} paintRec(); }
      if(mode=='prac'){ label='Practice again'; small=who==1?'You got '+N+' in a row with your disc '+moves+'. No score in Practice.':who==2?nameOf(2)+' got '+N+' in a row. Take back and try another way: nothing is lost in Practice.':'The board is full. Nobody wins this round.';
        try{ const T=(REC.pr&&typeof REC.pr=='object'&&!Array.isArray(REC.pr))?REC.pr:(REC.pr={}); if(!prCnt||who==1){ if(!prCnt)T.g=(T.g>0?T.g:0)+1; prCnt=true; if(who==1)T.w=(T.w>0?T.w:0)+1; saveRec(); } }catch(e){} paintRec(); } }
    tos.push(setTimeout(()=>{ if(mode!='prac'){ if(wid=='timmy'||wid=='thetimmy')return bigSplash('blood',small,label,wid=='thetimmy'); if(wid=='baubau')return bigSplash('royal',small,label); }
      const nm=who?nameOf(who):''; const big=!who?'BOARD FULL':mode!='two'&&human(who)?'FOUR IN A ROW':nm.toUpperCase()+' WINS';
      splash(b,big,small,label,restart); b.lastChild.dataset.ov=1; b.lastChild.dataset.gp='c4-end';
      if(mode=='prac'&&who==2&&histW.indexOf(1)>=0){ const x=el('button',{fontFamily:A.font,fontWeight:700,fontSize:'15px',padding:'10px 20px',borderRadius:'999px',border:'none',background:'#FBF7EE',color:C.forest,cursor:'pointer'},TOUCH?'Take back and try again':'Take back and try again (Z)'); x.dataset.gp='c4-back'; x.onclick=e=>{ e.stopPropagation(); revive(); }; b.lastChild.appendChild(x); } },1100)); };
  const after=(p,r,c)=>{ const w=winAt(g,p,r,c); if(w)return finish(p,w); if(PZ&&p==1&&moves>=PZ[1])return finish(0); if(g[0].every(x=>x))return finish(0); next(3-p); };
  // 49n: in Practice a drawn sign sits in every hole where the rival would win with its next disc
  const clearDanger=()=>{ [...fx.children].forEach(x=>{ if(x.dataset.gp=='danger')x.remove(); }); };
  const paintDanger=()=>{ clearDanger(); if(mode!='prac'||done||!g)return 0; let n=0; for(let c=0;c<K;c++){ const r=lowest(g,c); if(r<0)continue; g[r][c]=2; const w=winAt(g,2,r,c); g[r][c]=0; if(!w)continue; n++;
      const d=el('div',{position:'absolute',left:(c*CS+5)+'px',top:(r*CS+5)+'px',width:DS+'px',height:DS+'px',borderRadius:'50%',border:'3px dashed #C8553D',boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'center'}); d.dataset.gp='danger'; d.dataset.rc=r+','+c;
      const ic=el('div',{width:'58%',height:'58%'}); ic.innerHTML=sv('<path d="M12 2.5L22.5 21h-21z" fill="#F9BF01"/><path d="M12 9v6" fill="none" stroke-width="2.6"/><circle cx="12" cy="18" r=".9" fill="'+INK+'"/>'); d.appendChild(ic); fx.appendChild(d); } return n; };
  const next=p=>{ turn=p; ghost.style.background=p==1?P1:P2; setMark(ghost,p); paintAim(); clearDanger();
    paintUndo(); paintPips(); if(human(p)){ const dg=mode=='prac'?paintDanger():0; sL.textContent=mode=='prac'?(dg?'Your move · the sign marks where the rival would win':'Your move · Practice, no score'):mode=='two'?(p==1?'Lime to move':'Pink to move')+' · take turns':PZ?(PZ[1]-moves>1?'Your move · win in '+(PZ[1]-moves)+' drops':'Your move · one drop to win'):'Your move · you are lime'; return; }
    sL.textContent=PZ?'The rival answers':nameOf(p)+' is thinking…';
    tos.push(setTimeout(()=>{ if(!live||done)return; const cc=pickFor(p,sides[p]); aimAt(cc);
      tos.push(setTimeout(()=>{ if(mode=='prac'){ hist.push(cc); histW.push(p); } dropDisc(cc,p,rr=>{ const w=winAt(g,p,rr,cc); if(!w){ if(threatFor(p))talk(sides[p],'threat',.7); else talk(sides[p],'move',mode=='watch'?.3:.4); } after(p,rr,cc); }); },180/A.speed)); },(mode=='watch'?420:260)/A.speed)); };
  const hintPick=()=>{ const bd=g.map(r=>r.map(v=>v?3-v:0)); let best=-1e9,pick=-1; for(const c of order){ if(bd[0][c])continue; const r=lowest(bd,c); bd[r][c]=2; const v=winAt(bd,2,r,c)?1e6:-nega(bd,4,-1e9,1e9,1); bd[r][c]=0; if(v>best){best=v;pick=c;} } return pick; };
  const hints=A.hinter(api,(quiet)=>{ if(PZ||mode=='two'||busy||done||!human(turn))return false; const c=hintPick(); if(c<0)return false; if(!quiet)aimAt(c);
    const col=el('div',{position:'absolute',left:(L+c*CS)+'px',top:TOP+'px',width:CS+'px',height:H+'px',background:'rgba(249,191,1,.45)',zIndex:3,borderRadius:'10px',pointerEvents:'none',transition:'opacity .6s'}); b.appendChild(col); setTimeout(()=>col.style.opacity=0,1000); setTimeout(()=>col.remove(),1700); });
  const play=()=>{ if(busy||done||!human(turn))return; const c=aim; if(g[0][c]){ A.sfx('bad'); if(!A.lowFx&&ghost.animate)try{ ghost.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:220}); }catch(x){} return; }
    if(mode=='two'){ const p=turn; moves++; hist.push(c); histW.push(p); dropDisc(c,p,r=>after(p,r,c)); return; }
    if(mode=='prac'){ moves++; hist.push(c); histW.push(1); clearDanger(); dropDisc(c,1,r=>after(1,r,c)); return; }
    if(!PZ&&A.learnOn()){ busy=true; quizUp=true; paintAim(); A.quiz(b,'ANSWER TO DROP YOUR DISC',ok=>{ busy=false; quizUp=false; c4Bad=null; try{api.edu&&api.edu(ok);}catch(e){} moves++; if(ok) dropDisc(c,1,r=>after(1,r,c)); else { sL.textContent='Missed it — the CPU takes your turn'; next(2); } }); return; }
    moves++; if(!PZ)c4Bad=null; dropDisc(c,1,r=>after(1,r,c)); };
  // 43e: Take back (two players only): the last disc is lifted out again and its colour moves again
  const liftOut=(r,c)=>{ const d=[...layer.children].find(x=>x.dataset.rc==r+','+c); if(!d)return; d.remove(); if(A.lowFx||!d.animate)return; delete d.dataset.rc; d.dataset.gp='lift'; under.appendChild(d);
    try{ const an=d.animate([{transform:'translateY('+(r*CS+5)+'px)',opacity:1},{transform:'translateY('+(-CS-10)+'px)',opacity:.3}],{duration:260,easing:'ease-in'}); an.onfinish=()=>d.remove(); setTimeout(()=>d.remove(),400); }catch(x){ d.remove(); } };
  // 49n: in Practice, Take back lifts the rival's answer and your last disc, so it is your move again
  const undoPrac=()=>{ if(mode!='prac'||busy||done||turn!=1||!g||histW.indexOf(1)<0)return false; let mine=false;
    while(hist.length&&!mine){ const c=hist.pop(), p=histW.pop(), r=lowest(g,c)+1; if(r>=R||!g[r][c])break; g[r][c]=0; liftOut(r,c); if(p==1){ mine=true; moves=Math.max(0,moves-1); aim=c; } }
    if(hist.length){ const pc=hist[hist.length-1], pr=lowest(g,pc)+1; lastR.style.left=(pc*CS+10)+'px'; lastR.style.top=(pr*CS+10)+'px'; lastR.style.opacity=1; } else lastR.style.opacity=0;
    A.sfx('blip'); A.tone(330,.08,'triangle',.06); ghost.style.left=(L+aim*CS+5)+'px'; next(1); return true; };
  // after a lost practice round the end screen can take the losing move back: the board is as it was before your last disc
  const revive=()=>{ if(mode!='prac'||!done||!b.querySelector('[data-gp=c4-back]'))return false; tos.forEach(clearTimeout); tos=[]; [...b.children].forEach(x=>x.dataset.ov&&x.remove()); [...fx.children].forEach(x=>x!=lastR&&x.remove());
    [...layer.children].forEach(d=>{ d.style.boxShadow='inset 0 -4px 0 rgba(0,0,0,.15)'; }); done=false; busy=false; turn=1; ghost.style.opacity=1; bub.style.opacity=0; return undoPrac(); };
  const undo=()=>{ if(mode=='prac')return undoPrac(); if(mode!='two'||busy||done||!hist.length||!g)return false; const c=hist.pop(), r=lowest(g,c)+1; histW.pop(); if(r>=R||!g[r][c])return false;
    g[r][c]=0; moves=Math.max(0,moves-1); liftOut(r,c);
    if(hist.length){ const pc=hist[hist.length-1], pr=lowest(g,pc)+1; lastR.style.left=(pc*CS+10)+'px'; lastR.style.top=(pr*CS+10)+'px'; lastR.style.opacity=1; } else lastR.style.opacity=0;
    A.sfx('blip'); aim=c; ghost.style.left=(L+aim*CS+5)+'px'; next(3-turn); return true; };
  const start=()=>{ hist=[]; histW=[]; prCnt=false; hints.reset(); [...b.children].forEach(x=>x.dataset.ov&&x.remove()); layer.innerHTML=''; g=[...Array(R)].map(()=>Array(K).fill(0));
    sides={1:mode=='watch'?limeId:'human',2:PZ?'hard':mode=='two'?'human':pinkId}; busy=false; moves=0; done=false; ghost.style.opacity=1; [...fx.children].forEach(x=>x!=lastR&&x.remove()); lastR.style.opacity=0; aimAt(K>>1); if(!PZ)api.score(0); paintCtl(); paintRec(); pzEl=null;
    bub.style.opacity=0; if(PZ){ g=pzBoard(PZ[0]); paintBoard(); next(1); return; }
    if(mode=='watch'){ talk(sides[1],'start'); tos.push(setTimeout(()=>talk(sides[2],'start'),1500)); } else if(mode=='play'||mode=='prac')talk(pinkId,'start');
    if(mode=='watch'){ status.title=''; } next(mode=='watch'?(Math.random()<.5?1:2):mode=='two'?(c4TwoN%2?2:1):(first?1:2));
    // a saved game that waited (another board, Watch AIs, or the puzzles) comes back as soon as this board can show it
    if(mode=='play'&&c4Pend&&fits(c4Pend)){ const S=c4Pend; c4Pend=null; tos.forEach(clearTimeout); tos=[]; g=S.g.map(r=>r.slice()); moves=S.moves||0; streak=Math.max(streak,S.streak||0); paintBoard(); paintRec(); next(S.turn==2?2:1); }
    if(!PZ&&c4Side&&c4Side.mode==mode&&c4Side.K==K&&c4Side.R==R&&c4Side.N==N){ const S=c4Side; c4Side=null; tos.forEach(clearTimeout); tos=[]; g=S.g.map(r=>r.slice()); hist=S.hist.slice(); histW=S.histW.slice(); moves=S.moves||0; paintBoard(); b.dataset.side=1; next(S.turn==2?2:1); } else delete b.dataset.side; };
  const restart=()=>{ tos.forEach(clearTimeout); tos=[]; cancelAnimationFrame(raf); start(); };
  // mouse: move to aim, press to drop (as before). Finger: touch or slide to aim, let go to drop; letting go off the board drops nothing.
  const colAt=e=>{ const bx=hit.getBoundingClientRect(); return Math.max(0,Math.min(K-1,Math.floor((e.clientX-bx.left)/bx.width*K))); };
  let pid=null;
  hit.addEventListener('pointermove',e=>{ if(!human(turn)||done)return; if(e.pointerType!='mouse'&&pid!==e.pointerId)return; const c=colAt(e); if(c!=aim)aimAt(c); });
  hit.addEventListener('pointerdown',e=>{ if(e.pointerType=='mouse'){ if(e.button)return; if(human(turn)&&!done&&!busy)aimAt(colAt(e)); play(); return; }
    if(!human(turn)||done)return; pid=e.pointerId; try{hit.setPointerCapture(pid);}catch(x){} aimAt(colAt(e)); });
  hit.addEventListener('pointerup',e=>{ if(e.pointerId!==pid)return; pid=null; const bx=hit.getBoundingClientRect(); if(e.clientX<bx.left-24||e.clientX>bx.right+24||e.clientY<bx.top-40||e.clientY>bx.bottom+40)return; play(); });
  hit.addEventListener('pointercancel',()=>{ pid=null; });
  const offK=A.keys(e=>{ const k=e.key.length==1?e.key.toLowerCase():e.key;
    // 45e: H opens How to play on the page of what you are in (never over a Learning question)
    if(k=='h'){ const tg=e.target, typing=!!tg&&(/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName||'')||tg.isContentEditable); if(!helpEl&&!quizUp&&!typing&&live&&b.isConnected&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ openHelp(PZ?1:mode=='two'?2:0); kbd=true; } return; }
    if(k=='z'&&mode=='prac'&&done&&!helpEl&&!e.repeat&&!e.ctrlKey&&!e.metaKey){ revive(); return; }
    if(helpEl||!human(turn)||done)return; if(k=='ArrowLeft'||k=='a')aimAt(aim-1); else if(k=='ArrowRight'||k=='d')aimAt(aim+1); else if(k==' '||k=='ArrowDown'||k=='Enter'||k=='s'){ if(!e.repeat)play(); } else if(k=='z'&&(mode=='two'||mode=='prac')&&!e.repeat&&!e.ctrlKey&&!e.metaKey)undo(); });
  // How to play card: Escape, Enter, Space or Got it leave it first
  let helpEl=null, kbd=false;
  const closeHelp=()=>{ if(helpEl){ helpEl.remove(); helpEl=null; } };
  const repaintLime=()=>{ [...layer.children].forEach(d=>{ if(d.dataset.p=='1')setMark(d,1); }); if(turn==1||!turn)setMark(ghost,1); };
  let helpPage=0;
  const openHelp=pg=>{ if(pg!=null)helpPage=pg==3?3:pg==2?2:pg?1:0; if(helpEl)closeHelp();
    helpEl=el('div',{position:'absolute',inset:0,background:'rgba(1,40,30,.55)',zIndex:30,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'inherit'}); helpEl.dataset.gp='card';
    const card=el('div',{background:'#FBF7EE',border:'3px solid '+INK,borderRadius:'16px',padding:'12px 14px',width:'452px',maxHeight:'calc(100% - 20px)',overflowY:'auto',color:C.forest,boxSizing:'border-box',textAlign:'left'});
    if(!document.getElementById('wl-c4-ring')){ const st=document.createElement('style'); st.id='wl-c4-ring'; st.textContent='[data-gp=card] [data-live]:focus-visible{outline:3px solid #C8553D;outline-offset:2px}'; document.head.appendChild(st); }
    card.onclick=e=>e.stopPropagation(); let dn=false; helpEl.addEventListener('pointerdown',e=>{ dn=e.target===helpEl; }); helpEl.onclick=e=>{ if(e.target===helpEl&&dn)closeHelp(); dn=false; };
    const line=(h,t)=>{ const d=el('div',{fontSize:'12.5px',lineHeight:1.3,margin:'0 0 5px'}); d.append(el('b',{},h+' '),document.createTextNode(t)); card.appendChild(d); };
    { const tabs=el('div',{display:'flex',gap:'6px',margin:'0 0 7px'}); [['How to play',0],['Puzzles',1],['Two players',2],['Medals',3]].forEach(([t,i])=>{ const on=helpPage==i, x=el('button',{border:'2px solid '+INK,borderRadius:'999px',padding:'3px 11px',whiteSpace:'nowrap',fontFamily:A.font,fontWeight:700,fontSize:'13px',cursor:'pointer',background:on?C.forest:'#EDE9D8',color:on?'#fff':C.forest},t); x.dataset.gp='c4-tab'+i; x.dataset.on=on?1:0; x.dataset.live=1; x.onclick=e=>{ e.stopPropagation(); if(helpPage!=i){ A.sfx('blip'); openHelp(i); if(!e.detail&&helpEl){ const t=helpEl.querySelector('[data-gp=c4-tab'+i+']'); if(t)try{t.focus();}catch(x){} } } }; tabs.appendChild(x); }); card.appendChild(tabs); }
    const okB=()=>{ const ok=el('button',{display:'block',margin:'9px auto 0',border:'none',borderRadius:'999px',padding:'6px 22px',fontFamily:A.font,fontWeight:700,fontSize:'14px',cursor:'pointer',background:C.forest,color:'#fff'},'Got it'); ok.dataset.gp='ok'; ok.dataset.live=1; ok.onclick=closeHelp; card.appendChild(ok); helpEl.appendChild(card); b.appendChild(helpEl); };
    if(helpPage==1){ card.dataset.gp='c4-pg1';
      line('Leaf Puzzles.','Each board has one drop that works. Find it. The first four are won in 1 drop. After that you get 2 drops: your first one must leave the rival no way out, whatever it answers.');
      line('No score.','Puzzles give no score and no tickets, and the Hint button rests. A game you were in the middle of is kept and waits for you. Stuck? After '+C4PZ_HINT+' tries that did not work you can ask to see the first drop.');
      const open=pzOpen();
      if(!open){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,margin:'2px 0 6px',color:'#A8683A'},'Win '+C4PZ_NEED+' rounds of Connect 4 to open the puzzles ('+(REC.w||0)+' so far).'); lk.dataset.gp='c4-pzlock'; card.appendChild(lk); }
      const pg=el('div',{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'5px',margin:'4px 0 0'});
      C4PZ.forEach((z,i)=>{ const dnn=!!REC.pz[i], cur=PZI==i, x=el('button',{border:(cur?'3px':'1.5px')+' solid '+INK,borderRadius:'10px',background:dnn?'#DDEBC4':'#EDE9D8',padding:'4px 4px',fontFamily:A.font,fontWeight:700,fontSize:'12px',color:C.forest,cursor:open?'pointer':'default',display:'flex',alignItems:'center',gap:'6px',opacity:open?1:.55,textAlign:'left'}); x.dataset.pz=i; x.dataset.open=open?1:0; x.dataset.done=dnn?1:0; if(open)x.dataset.live=1;
        const ic=el('div',{width:'24px',height:'24px',flexShrink:0}); ic.innerHTML=sv(dnn?'<circle cx="12" cy="12" r="9.5" fill="#8FBF5A"/><path d="M7.5 12.5l3 3 6-7" fill="none" stroke-width="2.6"/>':'<circle cx="12" cy="12" r="9.5" fill="#FBF7EE"/><path d="M9 9.5c0-4 6-4 6 0 0 2.2-3 2.3-3 4.6" fill="none"/><circle cx="12" cy="17.6" r=".7" fill="'+INK+'"/>');
        const tx=el('div',{lineHeight:1.15}); tx.append(el('div',{},'Puzzle '+(i+1)),el('div',{fontWeight:500,fontSize:'10.5px',color:'#555'},dnn?'Solved':'Win in '+z[1])); x.append(ic,tx);
        x.onclick=e=>{ e.stopPropagation(); if(!open){ A.sfx('bad'); return; } closeHelp(); pzGo(i); }; pg.appendChild(x); });
      card.appendChild(pg);
      const tot=el('div',{fontSize:'12px',fontWeight:700,margin:'7px 0 0'},'Solved '+pzCount()+' of '+C4PZ.length+' · '+C4PZ_DISC+' solved earn the Mushroom disc'); tot.dataset.gp='c4-pztot'; card.appendChild(tot);
      { // 45e: the Pine Puzzles (won in 3 drops)
        const o3=pz3Open(), all3=pz3Count()>=C4PZ3.length, hd=el('div',{display:'flex',alignItems:'center',gap:'7px',margin:'9px 0 3px',fontSize:'12.5px',lineHeight:1.3}); hd.dataset.gp='c4-pz3head';
        const pi=el('div',{width:'26px',height:'26px',flexShrink:0}); pi.innerHTML=sv(all3?'<circle cx="12" cy="12" r="10.5" fill="#F9BF01"/><path d="M11 19.5v-3h2v3z" fill="#A8683A" stroke-width="1.4"/><path d="M12 9.5l5 7H7z" fill="#2F7D55" stroke-width="1.4"/><path d="M12 4.5l3.6 6H8.4z" fill="#3F8F5F" stroke-width="1.4"/>':MARK.pine); pi.dataset.gp='c4-pz3badge'; pi.dataset.all=all3?1:0;
        const ht=el('div',{}); ht.append(el('b',{},'Pine Puzzles. '),document.createTextNode('Six harder boards. You get 3 drops: again only one first drop works, and your second drop has to keep the rival with no way out.')); hd.append(pi,ht); card.appendChild(hd);
        if(!o3){ const lk=el('div',{fontSize:'12.5px',fontWeight:700,margin:'2px 0 5px',color:'#A8683A'},'Solve '+C4PZ3_NEED+' Leaf Puzzles to open them ('+pzCount()+' so far).'); lk.dataset.gp='c4-pz3lock'; card.appendChild(lk); }
        const g3=el('div',{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:'5px',margin:'4px 0 0'});
        C4PZ3.forEach((z,i)=>{ const dnn=!!REC.pz3[i], cur=PINE&&PJ==i, x=el('button',{border:(cur?'3px':'1.5px')+' solid '+INK,borderRadius:'10px',background:dnn?'#DDEBC4':'#EDE9D8',padding:'4px 2px 3px',fontFamily:A.font,fontWeight:700,fontSize:'12px',color:C.forest,cursor:o3?'pointer':'default',display:'flex',flexDirection:'column',alignItems:'center',gap:'1px',opacity:o3?1:.55}); x.dataset.pz3=i; x.dataset.open=o3?1:0; x.dataset.done=dnn?1:0; if(o3)x.dataset.live=1;
          const ic=el('div',{width:'24px',height:'24px'}); ic.innerHTML=sv(dnn?'<circle cx="12" cy="12" r="9.5" fill="#8FBF5A"/><path d="M7.5 12.5l3 3 6-7" fill="none" stroke-width="2.6"/>':MARK.pine);
          x.append(ic,el('div',{lineHeight:1.1},'Pine '+(i+1)),el('div',{fontWeight:500,fontSize:'10.5px',color:'#555',lineHeight:1.1},dnn?'Solved':'Win in 3'));
          x.onclick=e=>{ e.stopPropagation(); if(!o3){ A.sfx('bad'); return; } closeHelp(); pzGo(C4PZ.length+i); }; g3.appendChild(x); });
        card.appendChild(g3);
        const t3=el('div',{fontSize:'12px',fontWeight:700,margin:'6px 0 0'},'Pine Puzzles solved '+pz3Count()+' of '+C4PZ3.length+(all3?' · the gold pine badge is yours':'')); t3.dataset.gp='c4-pz3tot'; card.appendChild(t3); }
      okB(); return; }
    if(helpPage==3){ card.dataset.gp='c4-pg3';   // 46v: Medals
      line('Medals.','Five rows with three medals each: bronze, silver and gold. They are read from your records on this device, so everything you did before counts.');
      line('No extra score.','Medals pay no tickets and change no score. Wins in Practice, 2 players and Watch AIs do not count for them.');
      if(recBad){ const bd=el('div',{fontSize:'12.5px',fontWeight:700,margin:'2px 0 6px',color:'#A8683A'},'Your records cannot be read just now, so no medals show. The file is left as it is.'); bd.dataset.gp='c4-medbad'; card.appendChild(bd); }
      MED.forEach(e=>{ const lv=medLv(e), v=medVal(e), rw=el('div',{display:'flex',alignItems:'center',gap:'8px',background:'#EDE9D8',border:'1.5px solid '+INK,borderRadius:'10px',padding:'4px 8px',margin:'0 0 4px'}); rw.dataset.med=e.k; rw.dataset.lv=lv; rw.dataset.v=v;
        const tx=el('div',{flex:'1 1 auto',minWidth:0,lineHeight:1.2}); tx.append(el('div',{fontSize:'13px',fontWeight:700},e.n+(lv?' · '+TIER[lv]:'')),el('div',{fontSize:'11px',fontWeight:500,color:'#555'},e.lab+': '+(v?e.say(v):'none yet'))); rw.appendChild(tx);
        e.lim.forEach((x,i)=>{ const got=lv>i, m=el('div',{width:'40px',flexShrink:0,textAlign:'center',opacity:got?1:.6}); m.dataset.tier=i+1; m.dataset.got=got?1:0; const ic=el('div',{width:'26px',height:'26px',margin:'0 auto'}); ic.innerHTML=medalSv(i+1,got);
          m.append(ic,el('div',{fontSize:'10.5px',fontWeight:700,lineHeight:1.1},(e.lo?'in ':'')+x)); rw.appendChild(m); });
        card.appendChild(rw); });
      { const pts=medPts(), pl=el('div',{display:'flex',alignItems:'center',gap:'8px',fontSize:'12.5px',fontWeight:700,margin:'6px 0 0'}); pl.dataset.gp='c4-medpts'; pl.dataset.pts=pts;
        const dv=el('div',{width:'30px',height:'30px',flexShrink:0,borderRadius:'50%',background:P1,border:'2.5px solid '+INK,boxSizing:'border-box',position:'relative',opacity:pts>=C4RIB_NEED?1:.55}), mk=el('div',{position:'absolute',left:'20%',top:'18%',width:'60%',height:'60%'}); mk.innerHTML=sv(MARK.ribbon); dv.appendChild(mk);
        pl.append(dv,el('span',{},'Medal points: '+pts+' of 15 (bronze 1, silver 2, gold 3 for each row). '+(pts>=C4RIB_NEED?'The Ribbon disc is yours: pick it on the How to play page.':C4RIB_NEED+' points earn the Ribbon disc.'))); card.appendChild(pl); }
      okB(); return; }
    if(helpPage==2){ card.dataset.gp='c4-pg2';
      line('Two players.','Two people share this device and take turns: one is lime, the other is pink. Lime drops first in the first round, then the colours take turns to start.');
      line('Take back.','The Take back button under the board (or the Z key) lifts the last disc out again. You can do it as often as you like until the round is over. A round you leave half played waits for this visit.');
      line('No score.','This mode gives no score and no tickets, and the Hint button rests. A game against the rival that you were in the middle of is kept and waits for you in Play.');
      const T=(REC.tp&&typeof REC.tp=='object')?REC.tp:{};
      card.appendChild(el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},'This visit, and all rounds on this device'));
      const tg=el('div',{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'4px',fontSize:'11.5px',fontWeight:700,textAlign:'center'});
      [['Lime wins now',c4Two[0],'a'],['Pink wins now',c4Two[1],'b'],['Full boards now',c4Two[2],'d'],['Rounds played',T.g||0,'g'],['Lime / Pink wins',(T.a||0)+' / '+(T.b||0),'ab'],['Fewest discs to win',T.fast?T.fast:'-','fast']].forEach(([t,v,k])=>{
        const c=el('div',{background:'#EDE9D8',border:'1.5px solid '+INK,borderRadius:'8px',padding:'3px 2px'}); c.dataset.two=k; c.append(el('div',{fontWeight:500,fontSize:'10.5px',color:'#555'},t),el('div',{},String(v))); tg.appendChild(c); });
      card.appendChild(tg);
      { const cl=el('div',{fontSize:'12px',fontWeight:700,margin:'7px 0 0'},twoG()>=C4TWO_DISC?'The Clover disc is yours: pick it on the How to play page.':C4TWO_DISC+' finished rounds earn the Clover disc ('+twoG()+' so far).'); cl.dataset.gp='c4-clover'; card.appendChild(cl); }
      if(PZ){ const n=el('div',{fontSize:'12.5px',fontWeight:700,margin:'8px 0 0',color:'#A8683A'},'Leave the puzzle first (Back to game), then pick 2 players under the board.'); n.dataset.gp='c4-twowait'; card.appendChild(n); }
      else { const go=el('button',{display:'block',margin:'9px auto 0',border:'2px solid '+INK,borderRadius:'999px',padding:'6px 18px',fontFamily:A.font,fontWeight:700,fontSize:'14px',cursor:'pointer',background:'#A8683A',color:'#fff'},mode=='two'?'Back to one player':'Play two players'); go.dataset.gp='c4-twogo'; go.dataset.live=1;
        go.onclick=e=>{ e.stopPropagation(); closeHelp(); const sn=liveSnap(); if(sn)c4Pend=sn; keepSide(); mode=mode=='two'?'play':'two'; store('wl-c4-mode',mode); A.sfx('blip'); remount(); }; card.appendChild(go); }
      okB(); return; }
    line('Goal.','Get '+N+' of your discs in a row: across, up and down, or on a slant. You are lime, the rival is pink. Every disc also has its own mark.');
    line('Drop.',(TOUCH?'Tap a column. You can also slide your finger along the board and let go; let go off the board to drop nothing. Keys work too: Left and Right, then Space.':'Click a column, or aim with Left and Right (or A and D) and press Space. On a touch screen, tap a column.')+' The disc falls to the lowest free hole. The pale disc shows where it will land.');
    line('Rounds.','A quick win scores more, and every win in a row adds 50. A full board scores 50. A white ring marks the last disc played.');
    line('Rival.','Options at the top picks how strong the rival is. Hint lights up a good column. The Medals page shows what your records have earned.');
    line('Under the board.','Board and Connect switch boards; a game you leave waits on its own board. You go picks who starts. 2 players: two people take turns on this device. Watch AIs: two computer players. Both score nothing.'); card.lastChild.dataset.gp='c4-underline';
    line('Practice.','The same rival, no score. Take back (or Z) lifts your disc and its answer. A sign marks a hole where the rival would win next.'); card.lastChild.dataset.gp='c4-pracline';
    if(!TOUCH)line('Keys.','H opens and closes this card. Tab and Shift+Tab walk its buttons, Enter presses the one with the red ring.');
    card.appendChild(el('div',{fontSize:'12.5px',fontWeight:700,margin:'6px 0 4px'},'Your records on this device'));
    const grid=el('div',{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'4px',fontSize:'11.5px',fontWeight:700,textAlign:'center'});
    [['Wins',REC.w||0,'w'],['Losses',REC.l||0,'l'],['Full boards',REC.d||0,'d'],['Best streak',REC.bs||0,'bs'],['Fastest win, 7 x 6',REC.fast?REC.fast+' moves':'-','fast'],['Rivals beaten',Object.keys(REC.beat).filter(k=>C4AI[k]).length+' of '+Object.keys(C4AI).length,'beat']].forEach(([t,v,k])=>{
      const c=el('div',{background:'#EDE9D8',border:'1.5px solid '+INK,borderRadius:'8px',padding:'3px 2px'}); c.dataset.rec=k; c.append(el('div',{fontWeight:500,fontSize:'10.5px',color:'#555'},t),el('div',{},String(v))); grid.appendChild(c); });
    card.appendChild(grid);
    card.appendChild(el('div',{fontSize:'12.5px',fontWeight:700,margin:'7px 0 4px'},'Your disc (earned by wins at Connect 4 or more: '+(REC.w4||0)+' so far)'));
    const lrow=el('div',{display:'grid',gridTemplateColumns:'repeat('+LOOKS.length+',1fr)',gap:'3px'}); card.appendChild(lrow);
    const paintLooks=()=>{ lrow.innerHTML=''; LOOKS.forEach(([id,nm,need,nPz,nTwo,nMed])=>{ const have=lookOk(id), on=myLook()==id;
        const x=el('button',{border:(on?'3px':'1.5px')+' solid '+INK,borderRadius:'10px',background:on?'#F6E3A1':'#EDE9D8',padding:'5px 2px 4px',fontFamily:A.font,fontWeight:700,fontSize:'10.5px',color:C.forest,cursor:have?'pointer':'default',display:'flex',flexDirection:'column',alignItems:'center',gap:'2px',opacity:have?1:.55,minWidth:0}); x.dataset.look=id; x.dataset.have=have?1:0; if(have)x.dataset.live=1;
        const dv=el('div',{width:'30px',height:'30px',borderRadius:'50%',background:P1,border:'2.5px solid '+INK,boxSizing:'border-box',position:'relative'}), mk=el('div',{position:'absolute',left:'20%',top:'18%',width:'60%',height:'60%'}); mk.innerHTML=sv(MARK[id]); dv.appendChild(mk);
        x.append(dv,el('span',{},nm),el('span',{fontWeight:500,fontSize:'10px',color:'#555'},have?(on?'In use':'Tap to use'):nMed?nMed+' medal pts':nTwo?nTwo+' two-player':nPz?C4PZ_DISC+' puzzles':need+' wins')); x.onclick=e=>{ e.stopPropagation(); if(!have){A.sfx('bad');return;} REC.look=id; saveRec(); A.sfx('blip'); repaintLime(); paintLooks(); if(!e.detail){ const t=lrow.querySelector('[data-look='+id+']'); if(t)try{t.focus();}catch(x){} } }; lrow.appendChild(x); }); };
    paintLooks();
    okB(); };
  helpB.onclick=e=>{ e.stopPropagation(); helpB.blur(); openHelp(0); };
  pzB.onclick=e=>{ e.stopPropagation(); pzB.blur(); openHelp(1); };
  const kd=e=>{ if(!helpEl&&pzEl&&pzEl.isConnected){ if(e.key=='Enter'||e.key==' '){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if(!e.repeat&&Date.now()-pzAt>500)pzEl.querySelector('button').click(); } return; }
    if(!helpEl)return; e.stopPropagation(); e.stopImmediatePropagation();
    // 45e: Tab stays inside the card and walks its buttons; H closes the card
    if(e.key=='Tab'){ e.preventDefault(); const Ls=[...helpEl.querySelectorAll('[data-live]')]; if(Ls.length){ let i=Ls.indexOf(document.activeElement); i=i<0?(e.shiftKey?Ls.length-1:0):(i+(e.shiftKey?-1:1)+Ls.length)%Ls.length; kbd=true; try{Ls[i].focus();}catch(x){} } return; }
    if((e.key=='h'||e.key=='H')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); if(!e.repeat)closeHelp(); return; }
    // 43e: Enter or Space on a card button reached with Tab presses that button (it used to close the card)
    if(e.key=='Enter'||e.key==' '){ const fe=document.activeElement; let fv=false; try{ fv=!!fe&&helpEl.contains(fe)&&fe.tagName=='BUTTON'&&fe.matches(':focus-visible'); }catch(x){} if(fv)return; }
    if(e.key=='Escape'||e.key=='Enter'||e.key==' '){ e.preventDefault(); closeHelp(); } };
  window.addEventListener('keydown',kd,true);
  const paintBoard=()=>{ layer.innerHTML=''; g.forEach((row,r)=>row.forEach((p,c)=>{ if(!p)return; const d=mkDisc(p,c*CS+5); d.style.transform='translateY('+(r*CS+5)+'px)'; d.dataset.rc=r+','+c; layer.appendChild(d); })); };
  A._dbg=A._dbg||{}; A._dbg.c4=()=>({K,R,N,g:g.map(r=>r.slice()),turn,busy,done,moves,streak,aim,mode,rival:pinkId,help:!!helpEl,rec:REC,look:myLook(),pz:PZI,pzOpen:pzOpen(),pzCount:pzCount(),pzList:C4PZ,pz3List:C4PZ3,pine:PINE,pz3Count:pz3Count(),pz3Open:pz3Open(),kbd,foc:(document.activeElement&&document.activeElement.dataset&&(document.activeElement.dataset.gp||document.activeElement.dataset.pz||document.activeElement.dataset.look))||'',pend:!!c4Pend,bad:!!c4Bad,keep:!!c4Keep,helpPage,quizUp,snapNow:()=>snapFn(),pzGo:i=>pzGo(i),pzBack:()=>pzBack(),say:id=>talk(id,'start'),helpPg:pg=>openHelp(pg),two:c4Two.slice(),twoN:c4TwoN,twoG:twoG(),hist:hist.slice(),histW:histW.slice(),undo:()=>undo(),canUndo:canUndo(),pracG:pracG(),revive:()=>revive(),side:c4Side?JSON.parse(JSON.stringify(c4Side)):null,danger:[...fx.children].filter(x=>x.dataset.gp=='danger').map(x=>x.dataset.rc),setMode:v=>{ const sn=liveSnap(); if(sn)c4Pend=sn; keepSide(); mode=v; store('wl-c4-mode',v); remount(); },splash:k=>bigSplash(k,'test','Rematch'),med:MED.map(e=>({k:e.k,lv:medLv(e),v:medVal(e),lim:e.lim})),medPts:medPts(),RIB_NEED:C4RIB_NEED,PZ_HINT:C4PZ_HINT,medSaid:medSaid.slice(),fail:Object.assign({},c4Fail),pzSol:()=>pzSol(),pzHint:()=>pzHint(),top:sL.textContent,recBad,
    set:(bd,mv)=>{ tos.forEach(clearTimeout); tos=[]; cancelAnimationFrame(raf); [...b.children].forEach(x=>x.dataset.ov&&x.remove()); [...fx.children].forEach(x=>x!=lastR&&x.remove()); g=bd.map(r=>r.slice()); hist=[]; histW=[]; moves=mv||0; done=false; busy=false; ghost.style.opacity=1; paintBoard(); next(1); }});
  api.snap&&api.snap(snapFn);
  if(!api._c4used){ api._c4used=true; const RS=api.resume; if(RS){ if(okSnap(RS))c4Pend=JSON.parse(JSON.stringify(RS)); else c4Bad=RS; } }
  if(!PZ&&c4Keep){ if(c4Keep.snap)c4Pend=c4Keep.snap; streak=c4Keep.streak||0; c4Keep=null; }
  start();
  return ()=>{ live=false; cancelAnimationFrame(raf); tos.forEach(clearTimeout); clearTimeout(bubT); offK(); window.removeEventListener('keydown',kd,true); if(A._dbg)delete A._dbg.c4; };
};
A.register('connect4',{mount(host,api){ let cur; const remount=()=>{ if(cur)cur(); host.innerHTML=''; cur=c4Mount(host,api,remount); }; remount(); return ()=>{ if(cur)cur(); c4Pz=-1; c4Keep=null; c4Pend=null; c4Bad=null; c4Two=[0,0,0]; c4TwoN=0; c4Fail={}; c4Side=null; }; }});
})();
